import test from 'node:test'
import assert from 'node:assert/strict'
import { createScheduleTools, SCHEDULE_SHIM_NAMES } from '../src/schedule-shim.js'

function harness() {
  const calls = []
  const schedule = {
    async create(request, actor) {
      calls.push(['create', request, actor])
      return { id: 'schedule-1', title: request.title, status: 'active', timing: request.timing, target: { kind: request.target.kind }, updatedAt: '2026-11-30T00:00:00.000Z', nextAt: '2026-11-30T01:00:00.000Z' }
    },
    async list(request) {
      calls.push(['list', request])
      return { items: [{ id: 'schedule-1', title: 'Check', status: 'active', timing: { kind: 'rrule', rrule: 'RRULE:FREQ=DAILY' }, target: { kind: 'session' }, updatedAt: 't' }], shown: 1, total: 1, limit: 100, offset: 0 }
    },
    async view(request) {
      calls.push(['view', request])
      return request.id === 'missing' ? { id: request.id, code: 'schedule_not_found' } : { id: request.id, title: 'Check', status: 'active', timing: { kind: 'rrule', rrule: 'RRULE:FREQ=DAILY' }, target: { kind: 'session' }, updatedAt: 't' }
    },
    async edit(request, actor) {
      calls.push(['edit', request, actor])
      return request.action === 'delete' ? { id: request.id, deleted: true } : { id: request.id, title: 'New', status: 'active', timing: { kind: 'rrule', rrule: 'RRULE:FREQ=DAILY' }, target: { kind: 'session' }, updatedAt: 't2' }
    },
  }
  const ctx = {
    get: (name) => (name === 'schedule' ? schedule : name === 'agentPresets' ? { composedPreset: () => 'team-lead' } : undefined),
  }
  const agent = { session: { id: 'session-root', header: { cwd: 'C:\\project' } }, ctx: {} }
  const definitions = createScheduleTools({ ctx, agent })
  const byName = Object.fromEntries(definitions.map((definition) => [definition.name, definition]))
  return { calls, agent, byName }
}

test('the compatibility shim owns the four native schedule names', () => {
  assert.deepEqual([...SCHEDULE_SHIM_NAMES].sort(), ['schedule_create', 'schedule_edit', 'schedule_list', 'schedule_view'])
})

test('schedule_create targets this session or a preset-derived new session', async () => {
  const { calls, byName, agent } = harness()
  const created = await byName.schedule_create.execute({
    title: 'Daily check',
    prompt: 'Check the deployment',
    rrule: 'DTSTART;TZID=Asia/Shanghai:20261130T090000\nRRULE:FREQ=DAILY',
    target: 'this_session',
  }, { agent })
  assert.equal(calls[0][0], 'create')
  assert.deepEqual(calls[0][1].timing, { kind: 'rrule', rrule: 'DTSTART;TZID=Asia/Shanghai:20261130T090000\nRRULE:FREQ=DAILY' })
  assert.deepEqual(calls[0][1].target, { kind: 'session', sessionId: 'session-root' })
  assert.equal(calls[0][2], 'session-root')
  assert.equal(created.task.id, 'schedule-1')
  assert.equal(created.task.nextAt, '2026-11-30T01:00:00.000Z')

  await byName.schedule_create.execute({ title: 't', prompt: 'p', rrule: 'RRULE:FREQ=DAILY', target: 'new_once' }, { agent })
  assert.deepEqual(calls[1][1].target, { kind: 'new_once', create: { cwd: 'C:\\project', agentPreset: 'team-lead' } })
})

test('schedule_list and schedule_view return model-facing task shapes', async () => {
  const { byName, agent } = harness()
  const page = await byName.schedule_list.execute({ active: true, limit: 10 }, { agent })
  assert.equal(page.total, 1)
  assert.deepEqual(page.items[0], { id: 'schedule-1', title: 'Check', status: 'active', rrule: 'RRULE:FREQ=DAILY', targetKind: 'session', updatedAt: 't' })
  const missing = await byName.schedule_view.execute({ id: 'missing' }, { agent })
  assert.deepEqual(missing, { id: 'missing', code: 'schedule_not_found' })
})

test('schedule_edit builds an update patch or a delete request', async () => {
  const { calls, byName, agent } = harness()
  await byName.schedule_edit.execute({
    id: 'schedule-1',
    action: 'update',
    rrule: 'RRULE:FREQ=WEEKLY',
    active: false,
    expectedUpdatedAt: 't',
  }, { agent })
  assert.deepEqual(calls[0][1], {
    id: 'schedule-1',
    action: 'update',
    patch: { timing: { kind: 'rrule', rrule: 'RRULE:FREQ=WEEKLY' }, active: false },
    expectedUpdatedAt: 't',
  })

  await byName.schedule_edit.execute({ id: 'schedule-1', action: 'delete' }, { agent })
  assert.deepEqual(calls[1][1], { id: 'schedule-1', action: 'delete' })
})

test('task views stay lossless JSON even when fields are absent', async () => {
  const ctx = {
    get: (name) => (name === 'schedule' ? {
      async create() {
        return { id: 's1', title: 'Once', status: 'active', timing: { kind: 'once', at: '2026-11-30T00:00:00.000Z' }, target: {}, updatedAt: 't' }
      },
    } : undefined),
  }
  const [create] = createScheduleTools({ ctx, agent: { session: { id: 'root', header: {} }, ctx: {} } })
  const result = await create.execute({ title: 'Once', prompt: 'p', rrule: 'RRULE:FREQ=DAILY', target: 'this_session' }, {})
  const task = result.task
  assert.deepEqual(JSON.parse(JSON.stringify(task)), task, 'no undefined or non-JSON values')
  assert.equal(task.rrule, undefined)
  assert.equal('nextAt' in task, false)
  assert.equal('targetKind' in task, false)
})

test('a service failure comes back as a model-facing error, not a thrown tool', async () => {
  const ctx = {
    get: (name) => (name === 'schedule' ? { async create() { throw new Error('invalid_rule') } } : undefined),
  }
  const [create] = createScheduleTools({ ctx, agent: { session: { id: 's', header: {} }, ctx: {} } })
  const result = await create.execute({ title: 't', prompt: 'p', rrule: 'bad', target: 'this_session' }, {})
  assert.deepEqual(result, { error: 'invalid_rule' })
})
