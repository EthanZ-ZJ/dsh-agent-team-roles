import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { digest } from './product.js'
import { stateDir } from './store.js'
import { readConfig } from './config.js'

const MINUTE = 60_000
const DELAYS = [1, 3, 5, 10, 15, 30]
const SOURCE = 'agent-team-lead-recovery'
const transient = new Set(['TRANSPORT', 'TIMEOUT', 'SERVER'])
const retryable = reason => reason?.kind === 'error' && transient.has(reason.error?.code)
  && (reason.error.status == null || reason.error.status === 408 || (reason.error.status >= 500 && reason.error.status < 600))

export function recoveryHours(config) {
  const hours = readConfig(config, 'leadRecoveryHours') ?? 12
  return Number.isInteger(hours) && hours >= 0 && hours <= 72 ? hours : 0
}

// Mark only failures observed live. Never infer consent to wake an old session
// merely because its log ends in an error, or copy a marker to a fork.
export function createLeadRecovery(ctx, { config, mode, quiet, archived, now = Date.now,
  directory = path.join(stateDir(), 'lead-recovery-v1', digest(ctx.get?.('profileContext')?.dir ?? process.env.DSH_PROFILE ?? 'default')) }) {
  const rows = new Map()
  const resolving = new Set()
  const submitted = new WeakSet()
  const resolveAfter = new WeakMap()
  const file = id => path.join(directory, digest(id) + '.json')
  const warn = error => ctx.logger?.warn?.('[lead-recovery] ' + error.message)
  let disposed = false

  function save(row) {
    const target = file(row.id)
    const tmp = target + '.' + randomUUID() + '.tmp'
    try {
      fs.mkdirSync(directory, { recursive: true })
      fs.writeFileSync(tmp, JSON.stringify(row), { flag: 'wx' })
      fs.renameSync(tmp, target)
      rows.set(row.id, row)
    } finally { fs.rmSync(tmp, { force: true }) }
  }
  function cancel(id) {
    if (!rows.delete(id)) return
    try { fs.rmSync(file(id), { force: true }) } catch (error) { warn(error) }
  }
  function restore() {
    let files
    try { files = fs.readdirSync(directory) } catch (error) {
      if (error.code !== 'ENOENT') warn(error)
      return
    }
    for (const name of files) {
      if (!/^[a-f0-9]{64}\.json$/.test(name)) continue
      try {
        const row = JSON.parse(fs.readFileSync(path.join(directory, name), 'utf8'))
        if (typeof row?.id !== 'string' || path.basename(file(row.id)) !== name || !transient.has(row.code)
          || ![row.turn, row.seq, row.startedAt, row.failedAt, row.nextAt, row.attempts].every(n => Number.isSafeInteger(n) && n >= 0)
          || row.failedAt < row.startedAt || row.nextAt < row.failedAt || typeof row.claimed !== 'boolean') continue
        rows.set(row.id, row)
      } catch (error) { warn(error) }
    }
  }
  const deadline = row => row.startedAt + recoveryHours(config) * 60 * MINUTE
  function observe(session, event) {
    if (disposed || !session?.id) return
    const id = session.id
    const prior = rows.get(id)
    if (event.type === 'user/message' && event.data?.source?.kind === 'user') return cancel(id)
    if (event.type !== 'turn/end' || (prior && event.seq <= prior.seq)) return
    const { turn, reason } = event.data
    if (!retryable(reason) || !recoveryHours(config)) return cancel(id)
    const lead = ctx.agents.get(id)
    if (!lead || mode(lead) !== 'lead' || quiet(id) || archived(id)) return cancel(id)
    const attempts = prior?.attempts ?? 0
    const delay = DELAYS[Math.min(attempts, DELAYS.length - 1)] * MINUTE
    const retryAfter = reason.error.providerRetryAfterMs
    save({ id, turn, seq: event.seq, code: reason.error.code, attempts, claimed: false,
      startedAt: prior?.startedAt ?? event.time, failedAt: event.time,
      nextAt: event.time + Math.max(delay, Number.isSafeInteger(retryAfter) ? retryAfter : 0) })
  }
  function view(id) {
    const row = rows.get(id)
    if (!row || quiet(id) || !recoveryHours(config)) return undefined
    const until = deadline(row)
    let phase = now() < row.nextAt ? 'waiting' : 'pending'
    if (row.claimed) phase = submitted.has(row) ? 'sent' : 'uncertain'
    if (now() >= until || row.nextAt >= until) phase = 'expired'
    return { phase, code: row.code, attempts: row.attempts, nextAt: row.nextAt, until }
  }
  async function wake(row) {
    const { id } = row
    let agent = ctx.agents.get(id)
    if (!agent) {
      // Use the same activation path as the host's Session controller; never
      // construct an unmanaged agent or take ownership of an already live one.
      const controller = ctx.get('sessionController')
      if (!controller?.resolveAgent) return
      if (now() < (resolveAfter.get(row) ?? 0)) return
      resolveAfter.set(row, now() + MINUTE)
      const result = await controller.resolveAgent(id)
      if (disposed || rows.get(id) !== row) return
      if (result.error?.code === 'session/not-found') return cancel(id)
      if (!result.agent) return
      agent = ctx.agents.get(id)
    }
    if (disposed || rows.get(id) !== row || !agent || agent.status !== 'idle') return
    const session = agent.session
    if (session.id !== id || !session.isOwnSeq(row.seq)) return cancel(id)
    const [end] = await session.readEvents(row.seq, row.seq + 1)
    // A stop, new turn or session replacement may have raced either await.
    if (disposed || rows.get(id) !== row || ctx.agents.get(id)?.session !== session) return
    if (quiet(id) || archived(id) || now() >= deadline(row)) return cancel(id)
    if (agent.status !== 'idle') return
    const role = mode(agent)
    if (role === 'defer') return
    if (role !== 'lead') return cancel(id)
    const boundary = ctx.agents.turnBoundaryOf(session)
    if (boundary.lastTurn !== row.turn || boundary.openTurnStartSeq != null || end?.type !== 'turn/end'
      || end.time !== row.failedAt || end.data.turn !== row.turn || !retryable(end.data.reason)
      || end.data.reason.error.code !== row.code) return cancel(id)
    // A settlement injected into nextStep will NOT wake the driver. It is
    // precisely the input the recovery turn must collect, unlike a queued turn.
    const inbox = agent.inbox
    if (!inbox || inbox.nextTurn.length || inbox.nextStep.some(m => m.source?.kind !== 'subagent-settled')) return
    // Claim before sending. A crash in the handoff must never replay a possibly
    // delivered followup. Only another committed transient turn/end can rearm.
    const claimed = { ...row, attempts: row.attempts + 1, claimed: true }
    save(claimed)
    agent.followup({ id: randomUUID(), role: 'user', source: { kind: SOURCE }, content: [{ type: 'text',
      text: `[team-recovery] Model connection failed in Lead turn ${row.turn} (${row.code}). Automatic recovery ${claimed.attempts}. Continue the last authorized task only. First check the latest messages, team status, task receipts, workspace changes and running jobs. Preserve partial work. Never repeat completed or uncertain operations, duplicate dispatches, override stops or bypass approvals. If delivery is unclear, ask before retrying. If already complete, report and stop.` }] })
    submitted.add(claimed)
  }
  function tick() {
    if (disposed) return
    const jobs = []
    for (const [id, row] of rows) {
      try {
        if (!recoveryHours(config) || quiet(id) || archived(id)) { cancel(id); continue }
        if (now() >= deadline(row)) {
          if (!ctx.agents.get(id) || now() >= deadline(row) + 60 * MINUTE) cancel(id)
          continue
        }
        if (row.claimed || row.nextAt > now() || resolving.has(id)) continue
        resolving.add(id)
        jobs.push(wake(row).catch(warn).finally(() => resolving.delete(id)))
      } catch (error) { warn(error) }
    }
    return Promise.all(jobs)
  }
  restore()
  return { observe, tick, cancel, view, dispose() { disposed = true; rows.clear() } }
}
