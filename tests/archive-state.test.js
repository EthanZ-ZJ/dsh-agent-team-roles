import test from 'node:test'
import assert from 'node:assert/strict'
import { isArchivedAgent, archiveIdsOf } from '../src/archive-state.js'

function ctxWith({ archived = [], sessions = new Map() } = {}) {
  return {
    get: (name) => {
      if (name === 'workspaceRegistry') return { archivedSessionIds: archived }
      if (name === 'sessions') return { get: (id) => sessions.get(id) }
      return undefined
    },
  }
}

test('archiveIdsOf reads the durable archive set and tolerates a missing registry', () => {
  assert.deepEqual(archiveIdsOf(ctxWith({ archived: ['session-a'] })), ['session-a'])
  assert.deepEqual(archiveIdsOf({ get: () => undefined }), [])
  assert.deepEqual(archiveIdsOf(undefined), [])
})

test('isArchivedAgent matches the agent, its session id and its header id', () => {
  const ctx = ctxWith({ archived: ['session-a'] })
  assert.equal(isArchivedAgent(ctx, { id: 'session-a', session: { header: { id: 'session-a' } } }), true)
  assert.equal(isArchivedAgent(ctx, { id: 'session-x', session: { id: 'session-a', header: { id: 'session-a' } } }), true)
  assert.equal(isArchivedAgent(ctx, { id: 'session-b', session: { id: 'session-b', header: { id: 'session-b' } } }), false)
})

test('a subagent descendant of an archived Session is archived', () => {
  const sessions = new Map([
    ['session-root', { header: { id: 'session-root' } }],
    ['session-child', { header: { id: 'session-child', origin: 'subagent', parentSession: 'session-root' } }],
  ])
  const ctx = ctxWith({ archived: ['session-root'], sessions })
  assert.equal(isArchivedAgent(ctx, { id: 'session-child', session: { header: { id: 'session-child', origin: 'subagent', parentSession: 'session-root' } } }), true)
  // A fork is an independent conversation, not a descendant.
  assert.equal(isArchivedAgent(ctx, { id: 'session-fork', session: { header: { id: 'session-fork', origin: 'fork', parentSession: 'session-root' } } }), false)
})

test('an archived ancestor whose session object is gone still marks descendants archived', () => {
  const ctx = ctxWith({ archived: ['session-gone'] })
  const child = { id: 'session-child', session: { header: { id: 'session-child', origin: 'subagent', parentSession: 'session-gone' } } }
  assert.equal(isArchivedAgent(ctx, child), true)
})

test('lanes without an archive set never report an agent as archived', () => {
  assert.equal(isArchivedAgent({ get: () => undefined }, { id: 'session-a', session: { header: { id: 'session-a' } } }), false)
})
