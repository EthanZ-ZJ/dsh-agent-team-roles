import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { TeamTasks, isOpenTask, workspaceRevision } from '../src/team-tasks.js'

function withHome(t) {
  const home = mkdtempSync(path.join(tmpdir(), 'team-tasks-'))
  const previous = process.env.DSH_HOME
  process.env.DSH_HOME = home
  t.after(() => {
    if (previous === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previous
    rmSync(home, { recursive: true, force: true })
  })
  return home
}

test('dispatch records a task and marks an earlier open task superseded', t => {
  withHome(t)
  const tasks = new TeamTasks('root-a', { revisionOf: () => 'rev-1' })
  const first = tasks.assign({ member: 'dev', role: 'dev', prompt: 'first task' })
  assert.equal(first.task.id, 'T-1')
  assert.equal(first.task.state, 'open')
  assert.equal(first.task.assignRevision, 'rev-1')
  assert.deepEqual(first.superseded, [])

  const second = tasks.assign({ member: 'dev', role: 'dev', prompt: 'second task', requestedName: 'dev-api' })
  assert.equal(second.task.id, 'T-2')
  assert.equal(second.task.requestedName, 'dev-api')
  assert.equal(second.superseded.length, 1)
  assert.equal(second.superseded[0].id, 'T-1')
  assert.equal(second.superseded[0].state, 'superseded')
  assert.equal(second.superseded[0].supersededBy, 'T-2')

  const rows = tasks.list()
  assert.deepEqual(rows.map((row) => [row.id, row.state]), [['T-1', 'superseded'], ['T-2', 'open']])
  assert.deepEqual(tasks.waitingMembers(), ['dev'])
  assert.equal(isOpenTask(rows[0]), false)
  assert.equal(isOpenTask(rows[1]), true)
})

test('one ledger is isolated per root Session', t => {
  withHome(t)
  new TeamTasks('root-a').assign({ member: 'dev', role: 'dev', prompt: 'a' })
  new TeamTasks('root-b').assign({ member: 'se', role: 'se', prompt: 'b' })
  assert.deepEqual(new TeamTasks('root-a').list().map((row) => row.member), ['dev'])
  assert.deepEqual(new TeamTasks('root-b').list().map((row) => row.member), ['se'])
})

test('running pins the revision and a report from unchanged code is accepted', t => {
  withHome(t)
  let revision = 'rev-1'
  const tasks = new TeamTasks('root', { revisionOf: () => revision })
  tasks.assign({ member: 'tse', role: 'tse', prompt: 'verify' })
  const running = tasks.markRunning('tse', '/workspace')
  assert.equal(running.state, 'running')
  assert.equal(running.startRevision, 'rev-1')
  assert.ok(running.startedAt > 0)

  const reported = tasks.report('tse', 'PASS 46/46', '/workspace')
  assert.equal(reported.stale, false)
  assert.equal(reported.task.state, 'reported')
  assert.equal(reported.task.summary, 'PASS 46/46')
  assert.equal(reported.task.reportRevision, 'rev-1')
  assert.deepEqual(tasks.waitingMembers(), [])
})

test('a report after code changed during the task is marked stale', t => {
  withHome(t)
  let revision = 'rev-1'
  const tasks = new TeamTasks('root', { revisionOf: () => revision })
  tasks.assign({ member: 'tse', role: 'tse', prompt: 'verify' })
  tasks.markRunning('tse', '/workspace')
  revision = 'rev-2'
  const reported = tasks.report('tse', 'PASS on the old build', '/workspace')
  assert.equal(reported.stale, true)
  assert.equal(reported.task.state, 'stale')
  assert.equal(reported.task.startRevision, 'rev-1')
  assert.equal(reported.task.reportRevision, 'rev-2')
  assert.match(tasks.promptText(), /T-1 \| member=tse \| role=tse \| stale/)
})

test('a failure marks the open task failed and keeps the error', t => {
  withHome(t)
  const tasks = new TeamTasks('root', { revisionOf: () => '' })
  tasks.assign({ member: 'dev', role: 'dev', prompt: 'fix it' })
  const failed = tasks.fail('dev', 'Command Code 请求失败 (HTTP 400)')
  assert.equal(failed.state, 'failed')
  assert.match(failed.error, /HTTP 400/)
  assert.equal(tasks.fail('dev', 'again'), undefined, 'there is no open task left to fail')
})

test('a report without an open task is ignored', t => {
  withHome(t)
  const tasks = new TeamTasks('root', { revisionOf: () => '' })
  assert.equal(tasks.report('dev', 'orphan'), undefined)
})

test('ledger starts empty and the prompt stays empty until a dispatch exists', t => {
  withHome(t)
  const tasks = new TeamTasks('root')
  assert.deepEqual(tasks.list(), [])
  assert.equal(tasks.promptText(), '')
  tasks.assign({ member: 'cr', role: 'cr', prompt: 'review the diff' })
  const text = tasks.promptText()
  assert.match(text, /## Team task ledger/)
  assert.match(text, /T-1 \| member=cr \| role=cr \| open/)
  assert.match(text, /review the diff/)
  assert.match(text, /one member per Team/)
})

test('workspaceRevision changes with tracked workspace edits and is empty outside git', t => {
  withHome(t)
  assert.equal(workspaceRevision(''), '')
  const dir = mkdtempSync(path.join(tmpdir(), 'team-revision-'))
  t.after(() => { try { rmSync(dir, { recursive: true, force: true }) } catch { /* git files can stay locked on Windows */ } })
  try {
    execFileSync('git', ['init', '-q'], { cwd: dir, stdio: 'ignore' })
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir, stdio: 'ignore' })
    execFileSync('git', ['config', 'user.name', 'Tester'], { cwd: dir, stdio: 'ignore' })
    writeFileSync(path.join(dir, 'a.txt'), 'one\n')
    execFileSync('git', ['add', '.'], { cwd: dir, stdio: 'ignore' })
    execFileSync('git', ['commit', '-q', '-m', 'init'], { cwd: dir, stdio: 'ignore' })
    const clean = workspaceRevision(dir)
    assert.notEqual(clean, '')
    writeFileSync(path.join(dir, 'a.txt'), 'two\n')
    assert.notEqual(workspaceRevision(dir), clean, 'a dirty tracked edit changes the revision')
  } catch (error) {
    if (error?.code === 'ENOENT') return // git is optional on this machine
    throw error
  }
})
