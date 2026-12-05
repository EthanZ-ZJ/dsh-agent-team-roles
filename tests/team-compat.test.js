import assert from 'node:assert/strict'
import { test } from 'node:test'

import { teamApi } from '../src/team-compat.js'

/**
 * The new runtime path: subagents.rootOf throws when a member was woken
 * through a parked inbox and its activation was never restored. Membership
 * must then resolve through the session header so the role surface installs.
 */
function fakeCtx({ lead, member, rootOf }) {
  const agents = [lead, member].filter(Boolean)
  return {
    agents: { list: () => agents },
    get: (name) => (name === 'subagents'
      ? { rootOf, listDescendants: async () => [] }
      : undefined),
  }
}

const leadAgent = {
  id: 'session-lead',
  session: { id: 'session-lead', header: { origin: 'user', agentPreset: 'team-lead' } },
}

const memberAgent = {
  id: 'session-member',
  session: { id: 'session-member', header: { origin: 'subagent', parentSession: 'session-lead' } },
}

test('a member whose rootOf throws resolves membership through the session header', () => {
  const api = teamApi(fakeCtx({
    lead: leadAgent,
    member: memberAgent,
    rootOf: (agent) => {
      if (agent === memberAgent) throw new Error('agent has no active runtime owner')
      return leadAgent
    },
  }))
  const membership = api.tryMembership(memberAgent)
  assert.deepEqual(membership, { role: 'teammate', root: leadAgent, name: 'session-member' })
})

test('a member without a live parent stays without membership', () => {
  const api = teamApi(fakeCtx({
    lead: undefined,
    member: memberAgent,
    rootOf: () => {
      throw new Error('agent has no active runtime owner')
    },
  }))
  assert.equal(api.tryMembership(memberAgent), undefined)
})

test('a nested subagent of a member resolves to that member, not the Lead', () => {
  const nested = {
    id: 'session-nested',
    session: { id: 'session-nested', header: { origin: 'subagent', parentSession: 'session-member' } },
  }
  const ctx = {
    agents: { list: () => [leadAgent, memberAgent, nested] },
    get: (name) => (name === 'subagents'
      ? {
          rootOf: (agent) => {
            if (agent === nested) throw new Error('agent has no active runtime owner')
            return agent === leadAgent ? leadAgent : memberAgent
          },
        }
      : undefined),
  }
  const api = teamApi(ctx)
  const membership = api.tryMembership(nested)
  assert.equal(membership?.root, memberAgent)
  assert.equal(membership?.role, 'teammate')
})

test('the roster name is preferred over the raw agent id', async () => {
  const rosterCtx = {
    agents: { list: () => [leadAgent, memberAgent] },
    get: (name) => (name === 'subagents'
      ? {
          rootOf: (agent) => {
            if (agent === memberAgent) throw new Error('agent has no active runtime owner')
            return leadAgent
          },
          listDescendants: async () => [{ kind: 'child', id: 'session-member', name: 'pm', activity: 'idle' }],
        }
      : undefined),
  }
  const api = teamApi(rosterCtx)
  // Prime the roster cache for the lead root.
  await api.refreshMembers(leadAgent)
  const membership = api.tryMembership(memberAgent)
  assert.equal(membership.name, 'pm')
  assert.equal(membership.role, 'teammate')
})

test('rootOf success keeps the direct resolution', () => {
  const api = teamApi(fakeCtx({
    lead: leadAgent,
    member: memberAgent,
    rootOf: (agent) => (agent === memberAgent ? leadAgent : agent),
  }))
  const membership = api.tryMembership(memberAgent)
  assert.equal(membership.root, leadAgent)
  assert.equal(membership.role, 'teammate')
})
