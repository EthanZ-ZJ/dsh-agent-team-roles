import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

// MemberSnapshots resolves its state directory from DSH_HOME at construction;
// each test points it at a fresh temp home so stores stay isolated.
const { MemberSnapshots, findCopySource } = await import('../src/store.js')

const homes = []
async function newStore() {
  const home = await mkdtemp(path.join(tmpdir(), 'dsh-member-copy-'))
  homes.push(home)
  process.env.DSH_HOME = home
  const snapshots = new MemberSnapshots()
  await snapshots.ready
  return snapshots
}

const frozen = {
  id: 'pm',
  name: '产品经理',
  toolMode: 'custom',
  tools: ['read', 'grep'],
  provider: 'commandcode',
  model: 'deepseek/deepseek-v4.1-flash',
}

test('cloneRoot copies every member snapshot onto the copied root', async () => {
  const snapshots = await newStore()
  await snapshots.record({ rootSessionId: 'session-old', name: 'pm', roleId: 'pm', frozen })
  await snapshots.record({ rootSessionId: 'session-old', name: 'dev', roleId: 'dev', frozen: { ...frozen, id: 'dev' } })

  const cloned = await snapshots.cloneRoot('session-old', 'session-copy')
  assert.equal(cloned, 2)
  const pm = snapshots.get('session-copy', 'pm')
  assert.equal(pm.roleId, 'pm')
  assert.equal(pm.frozen.provider, 'commandcode')
  assert.equal(pm.frozen.tools.length, 2)
  // The source root keeps its own records.
  assert.ok(snapshots.get('session-old', 'pm'))
  // And the file on disk carries the copies.
  const stored = JSON.parse(await readFile(path.join(process.env.DSH_HOME, 'agent-team-roles', 'members.json'), 'utf8'))
  assert.equal(stored.members.filter((m) => m.rootSessionId === 'session-copy').length, 2)
})

test('cloneRoot never overwrites records the copy already owns', async () => {
  const snapshots = await newStore()
  await snapshots.record({ rootSessionId: 'session-old', name: 'pm', roleId: 'pm', frozen })
  await snapshots.record({ rootSessionId: 'session-copy', name: 'pm', roleId: 'pm', frozen: { ...frozen, provider: 'fresh' } })

  const cloned = await snapshots.cloneRoot('session-old', 'session-copy')
  assert.equal(cloned, 0)
  assert.equal(snapshots.get('session-copy', 'pm').frozen.provider, 'fresh')
})

test('cloneRoot ignores a self-clone and an unknown source', async () => {
  const snapshots = await newStore()
  await snapshots.record({ rootSessionId: 'session-old', name: 'pm', roleId: 'pm', frozen })
  assert.equal(await snapshots.cloneRoot('session-old', 'session-old'), 0)
  assert.equal(await snapshots.cloneRoot('session-missing', 'session-copy'), 0)
  assert.equal(snapshots.hasRoot('session-copy'), false)
})

test('hasRoot reports whether a root has any snapshot', async () => {
  const snapshots = await newStore()
  await snapshots.record({ rootSessionId: 'session-old', name: 'pm', roleId: 'pm', frozen })
  assert.equal(snapshots.hasRoot('session-old'), true)
  assert.equal(snapshots.hasRoot('session-copy'), false)
})

test('findCopySource reads the newest session-copy marker', () => {
  const events = [
    { type: 'session', seq: 0, data: {} },
    { type: 'session-copy/origin', seq: 5, time: 1, ignorable: true, data: { sourceSessionId: 'session-a' } },
    { type: 'session-copy/origin', seq: 9, time: 2, ignorable: true, data: { sourceSessionId: 'session-b' } },
  ]
  assert.equal(findCopySource(events), 'session-b')
  assert.equal(findCopySource([{ type: 'session', seq: 0 }]), undefined)
  assert.equal(findCopySource(undefined), undefined)
  // A marker without a usable source is a definitive no.
  assert.equal(findCopySource([{ type: 'session-copy/origin', data: {} }]), undefined)
})

test('cleanup removes the temp homes', async () => {
  for (const home of homes) {
    await rm(home, { recursive: true, force: true })
  }
})
