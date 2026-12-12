import test from 'node:test'
import assert from 'node:assert/strict'
import { memberIssues, realityCheckText, realityWakeText, WakeLedger } from '../src/reality-check.js'

const progress = { waitingOnAgents: ['se', 'dev', 'qa'] }

test('only assumed teammates that stopped produce issues', () => {
  const members = [
    { name: 'se', status: 'idle' },
    { name: 'dev', status: 'running' },
    { name: 'qa', status: 'idle' },
  ]
  assert.deepEqual(memberIssues(progress, members), [
    { name: 'se', status: 'idle' },
    { name: 'qa', status: 'idle' },
  ])
})

test('a missing member is an issue; an unknown roster row is not', () => {
  assert.deepEqual(memberIssues({ waitingOnAgents: ['ghost'] }, []), [{ name: 'ghost', status: 'missing' }])
  assert.deepEqual(memberIssues({ waitingOnAgents: ['x'] }, [{ name: 'x', status: 'unknown' }]), [])
})

test('no assumed teammates means no issues even when members are idle', () => {
  assert.deepEqual(memberIssues({}, [{ name: 'se', status: 'idle' }]), [])
  assert.deepEqual(memberIssues(null, [{ name: 'se', status: 'idle' }]), [])
})

test('the correction text names the member and forbids waiting', () => {
  const text = realityCheckText([{ name: 'se', status: 'idle' }, { name: 'qa', status: 'missing' }])
  assert.match(text, /se is idle, not running/)
  assert.match(text, /qa is not in the live roster/)
  assert.match(text, /Do not wait for it/)
  assert.match(text, /update_lead_status/)
  assert.match(text, /reconcile project_tasks/)
  assert.match(realityWakeText([{ name: 'se', status: 'idle' }]), /host wake-up/)
  assert.equal(realityCheckText([]), '')
})

test('the wake ledger cools down the same mismatch but allows a new one', () => {
  const ledger = new WakeLedger({ cooldownMs: 1000 })
  const key = 'lead:se=idle'
  assert.equal(ledger.take(key, 1000), true)
  assert.equal(ledger.take(key, 1500), false)
  assert.equal(ledger.take(key, 2000), true)
  assert.equal(ledger.take('lead:se=running', 2000), true)
})
