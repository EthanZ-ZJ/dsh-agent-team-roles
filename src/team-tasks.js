/**
 * Team-wide task ledger.
 *
 * Product mode has a durable task board keyed by a manifest; every other Team
 * relied on the Lead's self-reported `waitingOnAgents`, so a task that was never
 * dispatched (or was silently merged into an existing member) looked like work
 * in flight. This store records every dispatch the host actually observed:
 * who it went to, its prompt, whether the member ever started, and whether its
 * report matches the workspace revision it started from.
 *
 * One file per root Session under the plugin state dir. Writes are synchronous
 * and atomic: dispatch hooks are short and single-process.
 */

import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { z } from 'zod'
import { digest } from './product.js'
import { stateDir } from './store.js'

const taskId = z.string().min(1).max(80)
const taskSchema = z.strictObject({
  id: taskId,
  member: z.string().min(1).max(64),
  role: z.string().max(64).default(''),
  kind: z.enum(['spawn', 'message']).default('spawn'),
  prompt: z.string().max(4000).default(''),
  requestedName: z.string().max(64).default(''),
  state: z.enum(['open', 'running', 'reported', 'stale', 'failed', 'superseded', 'cancelled']),
  createdAt: z.number(),
  updatedAt: z.number(),
  startedAt: z.number().default(0),
  reportedAt: z.number().default(0),
  assignRevision: z.string().max(80).default(''),
  startRevision: z.string().max(80).default(''),
  reportRevision: z.string().max(80).default(''),
  summary: z.string().max(1000).default(''),
  error: z.string().max(500).default(''),
  supersededBy: z.string().max(80).default(''),
  cwd: z.string().max(1000).default(''),
})

const TERMINAL = new Set(['reported', 'stale', 'failed', 'superseded', 'cancelled'])
const PROMPT_LIMIT = 160

/** Whether a task still waits for a report. */
export function isOpenTask(task) {
  return task !== null && typeof task === 'object' && !TERMINAL.has(task.state)
}

/** Flatten untrusted text to one truncated line. */
function oneLine(value, limit) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, limit)
}

/**
 * Digest of the workspace's tracked state: HEAD plus uncommitted modifications.
 * Returns '' outside git (or when git is unavailable), which disables the
 * staleness check rather than producing a false mismatch.
 */
export function workspaceRevision(cwd) {
  if (typeof cwd !== 'string' || cwd === '') return ''
  try {
    const head = execFileSync('git', ['-C', cwd, 'rev-parse', 'HEAD'], {
      timeout: 3000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'],
    }).toString().trim()
    if (head === '') return ''
    const diff = execFileSync('git', ['-C', cwd, 'diff', 'HEAD'], {
      timeout: 5000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 16 * 1024 * 1024,
    }).toString()
    return digest(`${head}\n${diff}`).slice(0, 24)
  } catch {
    return ''
  }
}

/** Durable per-root task ledger. */
export class TeamTasks {
  constructor(rootId, { revisionOf = workspaceRevision } = {}) {
    this.rootId = String(rootId)
    this.revisionOf = revisionOf
    this.file = path.join(stateDir(), 'team-tasks', `${digest(this.rootId)}.json`)
  }

  /** Read every recorded task, tolerating a missing or malformed file. */
  list() {
    try {
      const rows = JSON.parse(fs.readFileSync(this.file, 'utf8'))
      if (!Array.isArray(rows)) return []
      const out = []
      for (const row of rows) {
        try {
          out.push(taskSchema.parse(row))
        } catch {
          // One malformed row must not discard the rest of the ledger.
        }
      }
      return out
    } catch (error) {
      if (error?.code !== 'ENOENT') {
        console.warn(`[agent-team-roles] cannot read team tasks: ${error.message}`)
      }
      return []
    }
  }

  /** Replace the ledger atomically. */
  save(rows) {
    fs.mkdirSync(path.dirname(this.file), { recursive: true })
    const tmp = `${this.file}.${process.pid}.${Date.now()}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(rows, null, 2) + '\n', { flag: 'wx', encoding: 'utf8' })
    fs.renameSync(tmp, this.file)
  }

  /** Next free `T-<n>` id. */
  nextId(rows) {
    let max = 0
    for (const row of rows) {
      const match = /^T-(\d+)$/.exec(row.id)
      if (match !== null) max = Math.max(max, Number(match[1]))
    }
    return `T-${max + 1}`
  }

  /**
   * Record one dispatch. A previous open task for the same member is marked
   * superseded instead of silently accompanied by a second one.
   */
  assign({ member, role = '', prompt = '', kind = 'spawn', requestedName = '', cwd = '', taskId: wanted = '' }) {
    const now = Date.now()
    const rows = this.list()
    const id = typeof wanted === 'string' && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/.test(wanted)
      && !rows.some((row) => row.id === wanted)
      ? wanted
      : this.nextId(rows)
    const superseded = []
    for (const row of rows) {
      if (row.member !== member || !isOpenTask(row)) continue
      row.state = 'superseded'
      row.supersededBy = id
      row.updatedAt = now
      superseded.push({ ...row })
    }
    const task = taskSchema.parse({
      id,
      member,
      role,
      kind: kind === 'message' ? 'message' : 'spawn',
      prompt: oneLine(prompt, 4000),
      requestedName: oneLine(requestedName, 64),
      state: 'open',
      createdAt: now,
      updatedAt: now,
      assignRevision: this.revisionOf(cwd),
      cwd: typeof cwd === 'string' ? cwd.slice(0, 1000) : '',
    })
    rows.push(task)
    this.save(rows)
    return { task, superseded }
  }

  /** Latest still-open task for one member, if any. */
  openFor(member) {
    const rows = this.list().filter((row) => row.member === member && isOpenTask(row))
    return rows.length === 0 ? undefined : rows.reduce((best, row) => (row.createdAt >= best.createdAt ? row : best))
  }

  /** Mark the member's open task as running and pin the workspace revision. */
  markRunning(member, cwd = '') {
    const rows = this.list()
    let touched
    for (const row of rows) {
      if (row.member !== member || !isOpenTask(row)) continue
      if (row.state === 'open') {
        row.state = 'running'
        row.startedAt = Date.now()
        touched = row
      }
      if (row.startRevision === '') {
        row.startRevision = this.revisionOf(cwd || row.cwd)
        touched = row
      }
      row.updatedAt = Date.now()
    }
    if (touched !== undefined) this.save(rows)
    return touched
  }

  /**
   * Record a member report. If the workspace revision moved since the task
   * started, the report is bound to stale code and marked `stale`.
   */
  report(member, summary, cwd = '', { delivery = false } = {}) {
    const rows = this.list()
    let target
    for (const row of rows) {
      if (row.member !== member || !isOpenTask(row)) continue
      if (target === undefined || row.createdAt >= target.createdAt) target = row
    }
    if (target === undefined) return undefined
    const baseline = target.startRevision || target.assignRevision
    const current = this.revisionOf(cwd || target.cwd)
    // A writer delivers the resulting snapshot. This is never verification:
    // independent review/test tasks retain strict drift checks.
    const writer = delivery && ['dev', 'pm', 'se'].includes(target.role)
    const drift = baseline !== current || !baseline || !current
    const stale = delivery ? (!writer && drift) : baseline !== '' && current !== '' && baseline !== current
    const now = Date.now()
    target.state = stale ? 'stale' : 'reported'
    const prefix = writer && drift ? 'Changed or unverified workspace. Verify this delivery before acceptance. ' : ''
    target.summary = oneLine(prefix + summary, 1000)
    target.reportedAt = now
    target.updatedAt = now
    target.reportRevision = current
    this.save(rows)
    return { task: { ...target }, stale }
  }

  /** Mark the member's open task as failed. */
  fail(member, error = '') {
    const rows = this.list()
    let target
    for (const row of rows) {
      if (row.member !== member || !isOpenTask(row)) continue
      if (target === undefined || row.createdAt >= target.createdAt) target = row
    }
    if (target === undefined) return undefined
    const now = Date.now()
    target.state = 'failed'
    target.error = oneLine(error, 500)
    target.updatedAt = now
    this.save(rows)
    return { ...target }
  }

  /** Cancel every task still open for one member. */
  cancel(member, reason = '') {
    const rows = this.list()
    const now = Date.now()
    let changed = false
    for (const row of rows) {
      if (row.member !== member || !isOpenTask(row)) continue
      row.state = 'cancelled'
      row.error = oneLine(reason, 500)
      row.updatedAt = now
      changed = true
    }
    if (changed) this.save(rows)
  }

  /** Open tasks, oldest first. */
  pending() {
    return this.list().filter(isOpenTask)
  }

  /**
   * Timestamp of one member's most recent recorded outcome (report, stale
   * report, failure or cancellation). The watchdog uses it to notice that the
   * Lead already received this member's result right after writing its status.
   */
  settledFor(member) {
    let latest = 0
    for (const row of this.list()) {
      if (row.member !== member) continue
      for (const key of ['reportedAt', 'updatedAt']) {
        const value = row[key]
        if (typeof value === 'number' && value > latest) latest = value
      }
    }
    return latest
  }

  /** Member names with an open task. */
  waitingMembers() {
    return [...new Set(this.pending().map((row) => row.member))]
  }

  /**
   * Model-facing ledger section. Empty until at least one dispatch is recorded,
   * so teams that never dispatch keep the prompt unchanged.
   */
  promptText() {
    const rows = this.list()
    if (rows.length === 0) return ''
    const open = rows.filter(isOpenTask)
    const recent = rows.filter((row) => !isOpenTask(row)).slice(-6)
    const shown = [...recent, ...open]
    const lines = [
      '## Team task ledger',
      '',
      'Every dispatch the host recorded for this Team. A task is only in flight if it is listed below as open or running; do not wait on a task that is not listed.',
      '',
    ]
    for (const row of shown) {
      const status = row.state === 'running' && row.startedAt > 0
        ? `running since ${new Date(row.startedAt).toISOString().slice(11, 19)}Z`
        : row.state
      const detail = row.summary !== '' ? row.summary : row.error !== '' ? row.error : ''
      lines.push(`- ${row.id} | member=${row.member} | role=${row.role} | ${status}`
        + `${row.reportedAt > 0 ? ` at ${new Date(row.reportedAt).toISOString().slice(11, 19)}Z` : ''}`
        + ` | prompt: ${oneLine(row.prompt, PROMPT_LIMIT)}`
        + (detail === '' ? '' : ` | ${oneLine(detail, 120)}`))
    }
    lines.push('', 'One open task per member: dispatching to a member with an open task supersedes the old one. To run things in parallel, use different roles (each role has one member per Team/project).')
    return lines.join('\n')
  }
}
