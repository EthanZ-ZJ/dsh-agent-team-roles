import test from 'node:test'
import assert from 'node:assert/strict'

import {
  ROSTER_PREFIX,
  applyRosterEvent,
  recordKindOf,
  rosterProjection,
} from '../src/roster-projection.js'

/**
 * A projection's wire schemas are parsed by the Host when it builds the client
 * view and when it replays a Session's history. schemastery schemas expose no
 * `parse`; wiring one here made every history load fail with
 * "wire.viewSchema.parse is not a function", so this test pins the contract.
 */
test('projection schemas expose parse, as the host wire contract requires', () => {
  assert.equal(typeof rosterProjection.stateSchema?.parse, 'function')
  assert.equal(typeof rosterProjection.wire?.viewSchema?.parse, 'function')
  const empty = rosterProjection.wire.view(rosterProjection.init())
  assert.deepEqual(rosterProjection.wire.viewSchema.parse(empty), { roles: [], staffed: [], reports: [] })
})

test('roster, staff and report events fold into one state', () => {
  let state = rosterProjection.init()
  state = applyRosterEvent(state, {
    type: `${ROSTER_PREFIX}roster`,
    data: { roles: [{ id: 'pm', name: '产品经理', description: '需求', color: '#f7a86a', reportsTo: 'lead' }], replace: true },
  })
  state = applyRosterEvent(state, { type: `${ROSTER_PREFIX}staff`, data: { roleId: 'pm', name: 'pm', model: 'commandcode/x' } })
  state = applyRosterEvent(state, {
    type: `${ROSTER_PREFIX}report`,
    data: { roleId: 'pm', status: 'done', summary: '需求写完了', evidence: 'docs/prd.md', at: 1700000000000 },
  })

  const parsed = rosterProjection.stateSchema.parse(state)
  assert.equal(parsed.roles.length, 1)
  assert.equal(parsed.staffed[0].name, 'pm')
  assert.equal(parsed.reports[0].status, 'done')
  assert.equal(parsed.reports[0].evidence, 'docs/prd.md')
  // The view the client receives must also survive its own schema.
  assert.doesNotThrow(() => rosterProjection.wire.viewSchema.parse(rosterProjection.wire.view(parsed)))
})

test('removing a role retires its staffing and reports', () => {
  let state = rosterProjection.init()
  state = applyRosterEvent(state, { type: `${ROSTER_PREFIX}roster`, data: { roles: [{ id: 'dev' }, { id: 'tse' }], replace: true } })
  state = applyRosterEvent(state, { type: `${ROSTER_PREFIX}staff`, data: { roleId: 'dev', name: 'dev' } })
  state = applyRosterEvent(state, { type: `${ROSTER_PREFIX}report`, data: { roleId: 'dev', status: 'done', summary: 'x' } })
  state = applyRosterEvent(state, { type: `${ROSTER_PREFIX}roster`, data: { roles: [{ id: 'tse' }], replace: true } })
  assert.deepEqual(state.roles.map((role) => role.id), ['tse'])
  assert.deepEqual(state.staffed, [])
  assert.deepEqual(state.reports, [])
})

test('malformed records do not poison the projection', () => {
  let state = rosterProjection.init()
  state = applyRosterEvent(state, { type: `${ROSTER_PREFIX}roster`, data: { roles: [null, {}, { id: '' }, { id: 'se', name: 'SE' }] } })
  assert.deepEqual(state.roles.map((role) => role.id), ['se'])
  assert.doesNotThrow(() => rosterProjection.stateSchema.parse(state))
  // Unknown event types and junk payloads are ignored, not thrown.
  assert.equal(applyRosterEvent(state, { type: 'session/title', data: {} }), state)
  assert.equal(applyRosterEvent(state, { type: `${ROSTER_PREFIX}report`, data: null }), state)
  assert.equal(recordKindOf('other/event'), '')
  assert.equal(recordKindOf(`${ROSTER_PREFIX}staff`), 'staff')
})

test('reports per role are capped', () => {
  let state = rosterProjection.init()
  for (let index = 0; index < 10; index += 1) {
    state = applyRosterEvent(state, { type: `${ROSTER_PREFIX}report`, data: { roleId: 'dev', status: 'note', summary: `n${index}`, at: index } })
  }
  assert.equal(state.reports.length, 3)
  assert.equal(state.reports.at(-1).summary, 'n9')
})
