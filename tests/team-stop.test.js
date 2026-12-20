import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createTeamStop, assertDispatchAllowed } from '../src/team-stop.js'
import { TeamTasks } from '../src/team-tasks.js'

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'team-stop-test-'))
process.env.DSH_HOME = dir
test.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }))
const wait = () => new Promise(resolve => setTimeout(resolve, 45))
function setup(id) {
  const calls = [], notices = []
  const agent = name => ({
    id: id + '-' + name, status: 'running', session: { id: id + '-' + name, header: {} },
    cancel(reason, options) { calls.push(name); this.status = 'idle'; assert.equal(reason.kind, 'user'); assert.ok(options.keepInbox) },
  })
  const lead = agent('lead'), dev = agent('dev'), tse = agent('tse'), unrelated = agent('elsewhere'), nested = agent('nested')
  lead.followup = m => notices.push(m)
  const members = new Map([[lead, { role: 'lead', root: lead, name:'lead' }], [unrelated, { role:'lead', root:unrelated, name:'lead' }]])
  for (const [name, a, root] of [['dev',dev,lead],['tse',tse,lead],['nested',nested,tse]]) {
    a.session.header = { origin: 'subagent', parentSession: root.id }
    members.set(a, { role:'teammate', root, name })
  }
  const ctx = {
    agents: { list: () => [unrelated, nested, lead, dev, tse] },
    agentTeams: {
      tryMembership: a => members.get(a),
      listMembers: () => [dev, tse].map(a => ({ id:a.id, name:members.get(a).name, role:'teammate', status:a.status })),
    },
  }
  const start = () => createTeamStop(ctx, { active: a => a === lead, delay: 12 })
  const control = start()
  const ledger = new TeamTasks(lead.id)
  for (const member of ['dev','tse']) ledger.assign({ member, role:member, prompt:'work' })
  const settlement = { role:'user', source:{ kind:'subagent-settled', senderSessionId:tse.id, stopReason:'aborted' } }
  return { ctx, lead, dev, tse, nested, unrelated, control, ledger, calls, notices, settlement, start }
}

test('one click stops the Lead and its descendants only, blocks late settlements, and survives reload', async () => {
  const h = setup('all')
  await h.control.stop(h.lead)
  assert.deepEqual(h.calls.sort(), ['dev','lead','nested','tse'])
  assert.equal(h.unrelated.status, 'running')
  assert.ok(h.ledger.list().every(t => t.state === 'cancelled'))
  assert.equal(h.control.beforeStep(h.lead,[h.settlement]), null)
  assert.equal(h.control.beforeStep(h.tse,[]), null)
  assert.throws(() => assertDispatchAllowed(h.ctx,h.lead.id,'tse'), /Stopped/)
  h.control.dispose()
  const control = h.start()
  assert.equal(control.beforeStep(h.lead,[h.settlement]), null)
  const user = [{role:'user',source:{kind:'user'}}]
  assert.deepEqual(control.beforeStep(h.lead,user), user)
  assert.equal(control.held(h.lead.id),false)
  assert.deepEqual(h.ledger.pending(),[])
  assert.deepEqual(h.notices,[])
  control.dispose()
})

test('a single stop leaves other members running and converts native settlement into one watchdog notice', async () => {
  const h = setup('one')
  await h.control.stop(h.lead,'tse',h.tse.id)
  h.control.memberStopped(h.lead,h.tse.id,'tse')
  assert.deepEqual(h.calls,['tse'])
  assert.ok(h.ledger.openFor('dev'))
  assert.equal(h.ledger.openFor('tse'),undefined)
  const messages = h.control.beforeStep(h.lead,[h.settlement])
  assert.equal(messages.length,1)
  assert.equal(messages[0].source.kind,'agent-team-member-watchdog')
  assert.match(messages[0].content[0].text,/tse .*T-2/)
  assert.equal(h.control.beforeStep(h.lead,[h.settlement]),null)
  assert.equal(h.control.suppressWait(h.lead.id,'tse',Date.now()-200000),true)
  assert.equal(h.control.suppressWait(h.lead.id,'dev',Date.now()-200000),false)
  assert.throws(() => assertDispatchAllowed(h.ctx,h.lead.id,'tse'),/Stopped/)
  assert.doesNotThrow(() => assertDispatchAllowed(h.ctx,h.lead.id,'dev'))
  await wait()
  assert.equal(h.notices.length,0)
  h.control.dispose()
})

test('the fallback wakes the Leader exactly once when host settlement is missing', async () => {
  const h=setup('fallback')
  h.control.memberStopped(h.lead,h.tse.id,'tse')
  h.control.memberStopped(h.lead,h.tse.id,'tse')
  await wait()
  assert.equal(h.notices.length,1)
  assert.equal(h.control.beforeStep(h.lead,[h.settlement]),null)
  h.control.dispose()
})

test('stopping all while a watchdog notification is pending suppresses it',async () => {
  const h=setup('both')
  await h.control.stop(h.lead,'tse')
  await h.control.stop(h.lead)
  await wait()
  assert.equal(h.notices.length,0)
  assert.equal(h.control.beforeStep(h.lead,[{role:'user',source:{kind:'agent-team-member-watchdog'}}]),null)
  h.control.dispose()
})

test('refuses stale or foreign member ids and reports partial cancellation',async () => {
  const h=setup('isolation')
  await assert.rejects(h.control.stop(h.lead,'tse',h.unrelated.id), /idle|ambiguous/)
  await assert.rejects(h.control.stop(h.unrelated), /live Team Lead/)
  assert.deepEqual(h.calls,[])
  h.dev.cancel = () => { throw Error('busy') }
  await assert.rejects(h.control.stop(h.lead), /incomplete.*dev/)
  assert.equal(h.ledger.openFor('dev').state,'open')
  assert.equal(h.ledger.openFor('tse'),undefined)
  assert.ok(h.control.held(h.lead.id))
  h.control.dispose()
})

test('service-managed nonresident members require an exact ancestor capability',async () => {
  const h=setup('remote')
  let request
  h.ctx.agentTeams.listMembers=()=>[{id:'external', role:'teammate', name:'pm', status:'running'}]
  h.ctx.subagents={interrupt(id, authority){request=[id,authority.kind,authority.agent.id]}}
  await h.control.stop(h.lead,'pm','external')
  assert.deepEqual(request,['external','ancestor',h.lead.id])
  assert.equal(h.control.held(h.lead.id,'pm'),true)
  h.control.dispose()
})

test('stop between name resolution and message delivery prevents a late wake-up', async () => {
  const { teamApi } = await import('../src/team-compat.js')
  const h = setup('race')
  let resolve
  const resolving = new Promise(r => { resolve = r })
  let sent = 0
  h.ctx.subagents = {
    rootOf: () => h.lead,
    resolveName: () => resolving,
    sendMessage: () => { sent++ },
  }
  const delivery = teamApi(h.ctx).sendMessage(h.lead,{ target:'tse',content:'late' })
  await h.control.stop(h.lead, 'tse')
  resolve(h.tse.id)
  await assert.rejects(delivery,/Stopped/)
  assert.equal(sent,0)
  h.control.dispose()
})

test('a manual stop of the Lead cancels the pending member notice and suppresses old waits after a new user turn', async () => {
  const h = setup('pause-lead')
  const previous = Date.now()-120000
  h.control.memberStopped(h.lead,h.tse.id,'tse')
  h.control.quietLead(h.lead.id)
  await wait()
  assert.equal(h.notices.length,0)
  assert.equal(h.control.beforeStep(h.lead,[h.settlement]), null)
  h.control.beforeStep(h.lead,[{ role:'user',source:{kind:'user'} }])
  assert.equal(h.control.suppressWait(h.lead.id,'tse',previous),true)
  assert.equal(h.control.suppressWait(h.lead.id,'tse',Date.now()+1),false)
  h.control.dispose()
})