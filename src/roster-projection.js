/**
 * `agentTeamRoster` session projection.
 *
 * The roster the Team panel needs is derived state: which roles are configured,
 * which are staffed, and what each member last reported. Today the panel polls a
 * host route for that, which costs a durable-catalog walk per poll and needs a
 * client cache to hide it. Recording the same facts as plugin events on the
 * Lead's session log makes them a projection: the panel subscribes, the fold is
 * free, and a copied or rewound session carries the roster with it.
 *
 * Event types (all written through appendPluginRecord, so they are ignorable):
 *   plugin:agent-team-roles/roster  { roles, replace }
 *   plugin:agent-team-roles/staff   { roleId, name, model? }
 *   plugin:agent-team-roles/report  { roleId, status, summary, evidence?, blockers?, next? }
 */

import z from '@deepseek-ai/schemastery'

/** Event type prefix this projection owns. */
export const ROSTER_PREFIX = 'plugin:agent-team-roles/'

/** How many reports one role keeps. */
const REPORTS_PER_ROLE = 3

const ROLE_MAX = 32
const TEXT_MAX = 400
const LIST_MAX = 8

const roleSchema = z.object({
  id: z.string(),
  name: z.string().default(''),
  description: z.string().default(''),
  color: z.string().default(''),
  reportsTo: z.string().default('lead'),
})

const staffSchema = z.object({
  roleId: z.string(),
  name: z.string().default(''),
  model: z.string().default(''),
})

const reportSchema = z.object({
  roleId: z.string(),
  status: z.string().default('note'),
  summary: z.string().default(''),
  evidence: z.string().default(''),
  blockers: z.string().default(''),
  next: z.string().default(''),
  at: z.number().default(0),
})

export const rosterState = z.object({
  roles: z.array(roleSchema).default([]),
  staffed: z.array(staffSchema).default([]),
  reports: z.array(reportSchema).default([]),
})

export const rosterView = z.object({
  roles: z.array(roleSchema).default([]),
  staffed: z.array(staffSchema).default([]),
  reports: z.array(reportSchema).default([]),
})

/** Trim one untrusted string field. */
function text(value) {
  return typeof value === 'string' ? value.slice(0, TEXT_MAX) : ''
}

/** Trim one untrusted list of strings. */
function list(value) {
  if (!Array.isArray(value)) return []
  const out = []
  for (const entry of value) {
    if (typeof entry !== 'string' || entry === '') continue
    out.push(entry.slice(0, TEXT_MAX))
    if (out.length >= LIST_MAX) break
  }
  return out
}

/** Map one event type onto the record it carries. */
export function recordKindOf(type) {
  if (typeof type !== 'string' || !type.startsWith(ROSTER_PREFIX)) return ''
  const tail = type.slice(ROSTER_PREFIX.length)
  return tail === 'roster' || tail === 'staff' || tail === 'report' ? tail : ''
}

/**
 * Fold one roster event into the state.
 *
 * Every field is defensive: a hand-edited or third-party log can carry junk, and
 * one bad record must not poison the projection for the whole session.
 */
export function applyRosterEvent(state, event) {
  const kind = recordKindOf(event?.type)
  if (kind === '') return state
  const data = event?.data ?? {}

  if (kind === 'roster') {
    const incoming = Array.isArray(data.roles) ? data.roles : []
    const next = data.replace === true ? [] : state.roles.slice()
    for (const raw of incoming) {
      if (raw === null || typeof raw !== 'object') continue
      const id = text(raw.id).slice(0, ROLE_MAX)
      if (id === '') continue
      const role = {
        id,
        name: text(raw.name) || id,
        description: text(raw.description),
        color: text(raw.color),
        reportsTo: text(raw.reportsTo) || 'lead',
      }
      const index = next.findIndex((entry) => entry.id === id)
      if (index >= 0) next[index] = role
      else if (next.length < 24) next.push(role)
    }
    // A removed role retires its staffing: keeping it would silently reuse a
    // role that no longer exists.
    const kept = new Set(next.map((role) => role.id))
    return {
      ...state,
      roles: next,
      staffed: state.staffed.filter((entry) => kept.has(entry.roleId)),
      reports: state.reports.filter((entry) => kept.has(entry.roleId)),
    }
  }

  if (kind === 'staff') {
    const roleId = text(data.roleId).slice(0, ROLE_MAX)
    if (roleId === '') return state
    const entry = { roleId, name: text(data.name), model: text(data.model) }
    const staffed = state.staffed.filter((row) => row.roleId !== roleId)
    staffed.push(entry)
    return { ...state, staffed }
  }

  // report
  const roleId = text(data.roleId).slice(0, ROLE_MAX)
  if (roleId === '') return state
  const report = {
    roleId,
    status: text(data.status) || 'note',
    summary: text(data.summary),
    evidence: text(data.evidence),
    blockers: text(data.blockers),
    next: text(data.next),
    at: typeof data.at === 'number' ? data.at : 0,
  }
  const forRole = state.reports.filter((row) => row.roleId === roleId)
  forRole.push(report)
  const kept = forRole.slice(-REPORTS_PER_ROLE)
  return {
    ...state,
    reports: [...state.reports.filter((row) => row.roleId !== roleId), ...kept].slice(-200),
  }
}

/** Projection definition for the Team panel. */
export const rosterProjection = {
  key: 'agentTeamRoster',
  stateVersion: 1,
  stateSchema: rosterState,
  init: () => ({ roles: [], staffed: [], reports: [] }),
  apply: applyRosterEvent,
  wire: {
    summary: false,
    viewSchema: rosterView,
    view: (state) => ({
      roles: state.roles,
      staffed: state.staffed,
      reports: state.reports,
    }),
  },
}

/** Build the record an agent writes for one roster change. */
export function rosterRecord(type, data) {
  return [`${ROSTER_PREFIX}${type}`, data]
}

void list
