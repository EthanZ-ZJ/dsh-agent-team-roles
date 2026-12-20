import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createLeadRecovery, recoveryHours } from '../src/lead-recovery.js'
import { Config } from '../src/plugin.js'

function mount(t) {
  const directory = mkdtempSync(join(tmpdir(), 'team-recovery-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  const events = new Map()
  const notices = []
  const session = { id: 'root', isOwnSeq: seq => events.has(seq), readEvents: async seq => [events.get(seq)] }
  const agent = { id: 'root', session, status: 'idle', inbox: { nextTurn: [], nextStep: [] }, followup: message => notices.push(message) }
  const boundary = { lastTurn: 0, openTurnStartSeq: null }
  const state = { directory, notices, agent, session, boundary, events, live: agent, mode: 'lead', config: {}, now: 1797715339374 }
  const ctx = {
    agents: { get: id => id === 'root' ? state.live : undefined, turnBoundaryOf: () => boundary },
    get: key => key === 'sessionController' ? state.controller : undefined,
  }
  state.restart = () => {
    state.service?.dispose()
    state.service = createLeadRecovery(ctx, { config: state.config, mode: () => state.mode,
      archived: () => state.archived, quiet: () => state.quiet, now: () => state.now, directory })
  }
  state.end = (turn, code = 'TRANSPORT', extra = {}) => {
    const reason = typeof code === 'string' ? { kind: 'error', error: { code, ...extra } } : code
    const event = { seq: turn * 10, time: state.now, type: 'turn/end', data: { turn, reason } }
    events.set(event.seq, event)
    boundary.lastTurn = turn
    state.service.observe(session, event)
    return event
  }
  state.advance = async minutes => { state.now += minutes * 60_000; await state.service.tick() }
  state.view = () => state.service.view('root')
  state.restart()
  return state
}

test('05:22 / 05:25 outage: injected settlements do not prevent a wake, no replay on restart', async t => {
  const s = mount(t)
  const first = s.end(698)
  s.agent.inbox.nextStep.push({ source: { kind: 'subagent-settled' } })
  await s.advance(0.99)
  assert.equal(s.notices.length, 0)
  s.restart()
  await s.advance(0.01)
  assert.equal(s.view().phase, 'sent')
  s.service.observe(s.session, first)
  s.restart()
  assert.equal(s.view().phase, 'uncertain')
  await s.advance(2)
  assert.equal(s.notices.length, 1)
  assert.equal(s.notices[0].source.kind, 'agent-team-lead-recovery')
  assert.match(s.notices[0].content[0].text, /uncertain operations/)
  s.end(699)
  assert.equal(s.view().attempts, 1)
  assert.equal(s.view().nextAt, s.now + 180_000)
  assert.equal(s.view().until, first.time + 12 * 3600_000)
  await s.advance(3)
  assert.equal(s.notices.length, 2)
  s.end(700, { kind: 'completed' })
  s.restart()
  await s.advance(31)
  assert.equal(s.view(), undefined)
  assert.deepEqual(readdirSync(s.directory), [])
  assert.equal(s.notices.length, 2)
})

test('fixed incident deadline, capped backoff, provider retry-after, zero disables', async t => {
  const s = mount(t)
  assert.equal(recoveryHours(Config({})), 12)
  assert.equal(recoveryHours(Config({ leadRecoveryHours: 0 })), 0)
  for (const [i, delay] of [1, 3, 5, 10, 15, 30, 30].entries()) {
    s.end(i + 1, i % 2 ? 'SERVER' : 'TIMEOUT')
    assert.equal(s.view().nextAt - s.now, delay * 60_000)
    await s.advance(delay)
    assert.equal(s.notices.length, i + 1)
  }
  s.end(8, 'SERVER', { status: 503, providerRetryAfterMs: 3600_000 })
  assert.equal(s.view().nextAt, s.now + 3600_000)
  await s.advance(630)
  assert.equal(s.notices.length, 7)
  assert.equal(s.view().phase, 'expired')
  s.config.leadRecoveryHours = 0
  await s.advance(1)
  assert.equal(s.view(), undefined)
  s.end(9)
  assert.deepEqual(readdirSync(s.directory), [])
})

test('only lead transport, timeout and server failures qualify; no auth, quota or tool errors', async t => {
  const s = mount(t)
  for (const mode of ['none', 'member', 'defer']) {
    s.mode = mode
    s.end(1)
    assert.equal(s.view(), undefined)
  }
  s.mode = 'lead'
  for (const code of ['UNKNOWN', 'AUTH', 'QUOTA', 'INVALID_TOOL_ARGUMENTS', 'RATE_LIMIT', 'EMPTY_RESPONSE']) {
    s.end(2, code, { message: 'ECONNRESET' })
    assert.equal(s.view(), undefined)
  }
  s.end(3, 'SERVER', { status: 403 })
  assert.equal(s.view(), undefined)
  s.end(4)
  s.end(5, { kind: 'aborted', reason: { kind: 'user' } })
  await s.advance(1)
  assert.equal(s.notices.length, 0)
})

test('do not wake over new user input, another turn, a stop, archive or changed preset', async t => {
  for (const change of [s => { s.agent.status = 'running' }, s => { s.quiet = true }, s => { s.archived = true },
    s => { s.mode = 'none' }, s => { s.boundary.lastTurn++ }, s => { s.events.clear() },
    s => s.agent.inbox.nextStep.push({ source: { kind: 'user' } }), s => s.agent.inbox.nextTurn.push({}),
    s => s.service.observe(s.session, { type: 'user/message', data: { source: { kind: 'user' } } }),
    s => s.service.cancel('root')]) {
    const s = mount(t)
    s.end(1)
    change(s)
    await s.advance(2)
    assert.equal(s.notices.length, 0, String(change))
  }
})

test('cold resolution is single-flight and rechecks disposal, cancel and late user activity', async t => {
  for (const change of ['none','cancel','dispose','running','archive','queued']) {
    const s = mount(t)
    s.end(1)
    s.live = undefined
    s.restart()
    let release, calls = 0
    s.controller = { resolveAgent: id => {
      assert.equal(id, 'root')
      calls++
      return new Promise(resolve => { release = () => resolve({ agent: s.agent }) })
    } }
    const tick = s.advance(1)
    const second = s.advance(1)
    assert.equal(calls, 1)
    if (change === 'cancel') s.service.cancel('root')
    if (change === 'dispose') s.service.dispose()
    if (change === 'running') s.agent.status = 'running'
    if (change === 'archive') s.archived = true
    if (change === 'queued') s.agent.inbox.nextTurn.push({})
    s.live = s.agent
    release()
    await Promise.all([tick, second])
    assert.equal(s.notices.length, Number(change === 'none'), change)
  }
})

test('archive and manual input during history validation invalidate an in-flight wake', async t => {
  for (const what of ['archive', 'user']) {
    const s = mount(t)
    const end = s.end(698)
    s.session.readEvents = async () => {
      if (what === 'archive') s.archived = true
      else s.service.observe(s.session, { type: 'user/message', data: { source: { kind: 'user' } } })
      return [end]
    }
    await s.advance(1)
    assert.equal(s.notices.length, 0)
  }
})

test('failed handoff reports uncertainty and is never automatically replayed', async t => {
  const s = mount(t)
  let calls = 0
  s.agent.followup = () => { calls++; throw Error('delivery unknown') }
  s.end(7)
  s.agent.status = 'running'
  await s.advance(1)
  assert.equal(s.view().phase, 'pending')
  s.agent.status = 'idle'
  await s.advance(1)
  assert.equal(s.view().phase, 'uncertain')
  s.restart()
  await s.advance(718)
  assert.equal(s.view().phase, 'expired')
  assert.equal(calls, 1)
})

test('a damaged marker never authorizes a new turn', async t => {
  const s = mount(t)
  s.end(4)
  writeFileSync(join(s.directory, readdirSync(s.directory)[0]), '{')
  s.restart()
  await s.advance(3)
  assert.equal(s.notices.length, 0)
})
