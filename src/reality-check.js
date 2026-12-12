/**
 * Reality checks for the Lead's belief about its teammates.
 *
 * A status snapshot can say "waiting on SE" long after SE went idle, and the
 * Lead can then keep waiting on nothing. The host owns the truth: the team
 * roster reports each member's live status. These helpers compare the recorded
 * assumption with that roster, build the correction text, and remember which
 * wake-ups already happened so a mismatch wakes the Lead once, not every sweep.
 */

/** Member target grammar shared with spawn targets. */
export const MEMBER_NAME = /^[a-z][a-z0-9-]{0,63}$/

/** Members whose live status means "not working right now". */
const STOPPED = new Set(['idle', 'inactive', 'done', 'completed', 'error', 'failed'])

/**
 * Compare one Lead status progress with the live roster.
 *
 * @param progress - status projection progress (or null).
 * @param members - roster rows with `{ name, status }`; a member may be absent.
 * @returns one issue per assumed member that is no longer running.
 */
export function memberIssues(progress, members) {
  const names = Array.isArray(progress?.waitingOnAgents) ? progress.waitingOnAgents : []
  if (names.length === 0) return []
  const rows = Array.isArray(members) ? members : []
  const issues = []
  for (const name of names) {
    if (typeof name !== 'string' || name === '') continue
    const member = rows.find((row) => row !== null && typeof row === 'object' && row.name === name)
    if (member === undefined) {
      issues.push({ name, status: 'missing' })
      continue
    }
    const status = typeof member.status === 'string' ? member.status : 'unknown'
    // `unknown` stays optimistic on purpose: a roster that cannot answer must
    // not produce a correction the user has to read.
    if (status === 'unknown') continue
    if (STOPPED.has(status) || status !== 'running') issues.push({ name, status })
  }
  return issues
}

/** One correction paragraph for the Lead prompt, or an empty string. */
export function realityCheckText(issues) {
  if (!Array.isArray(issues) || issues.length === 0) return ''
  const parts = issues.map((issue) => issue.status === 'missing'
    ? `${issue.name} is not in the live roster`
    : `${issue.name} is ${issue.status}, not running`)
  return `Reality check from the host: your status says you are waiting on ${parts.join('; ')}. `
    + 'Do not wait for it or assume it is still working. Check for a report and reconcile project_tasks if available. Resume the same task or close it before assigning a replacement. Clear obsolete waits with update_lead_status.'
}

/** One wake-up message for an idle Lead whose assumption no longer holds. */
export function realityWakeText(issues) {
  const text = realityCheckText(issues)
  if (text === '') return ''
  return `${text} This is a host wake-up, not a user message.`
}

/**
 * Cooldown ledger for reality wake-ups.
 *
 * The same mismatch must not wake the Lead repeatedly; it becomes eligible
 * again only after the cooldown or after the issue set changes.
 */
export class WakeLedger {
  #last = new Map()

  constructor({ cooldownMs = 10 * 60_000 } = {}) {
    this.cooldownMs = cooldownMs
  }

  /** Mark one issue-set as woken, or report that it is still cooling down. */
  take(key, now = Date.now()) {
    const previous = this.#last.get(key)
    if (previous !== undefined && now - previous < this.cooldownMs) return false
    this.#last.set(key, now)
    return true
  }
}
