import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { digest, productOf } from './product.js'
import { ProjectBoard } from './project-board.js'
import { stateDir } from './store.js'
import { teamApi } from './team-compat.js'
import { TeamTasks } from './team-tasks.js'

const controls = new WeakMap()
export function assertDispatchAllowed(ctx, root, name) {
  const control = controls.get(ctx)
  if (control?.held(root, name)) throw Error('Stopped by user. Do not retry or replace this member. Wait for a new user instruction.')
}

const idOf = agent => agent?.session?.id ?? agent?.id
const empty = () => ({ all: false, quiet: false, members: [], at: 0 })
const safe = name => String(name).replace(/[^a-zA-Z0-9_.-]/g, '_').slice(0, 100)

// Only the user-facing command and native turn/end events create stop holds.
// A watchdog or a settlement can never clear one.
export function createTeamStop(ctx, { active, delay = 1800 }) {
  const states = new Map()
  const pending = new Map()
  const api = teamApi(ctx)
  const file = root => path.join(stateDir(), 'stops-v1', digest(root) + '.json')
  const warn = error => ctx.logger?.warn?.('[team-stop] ' + error.message)
  function get(root) {
    if (!states.has(root)) {
      let state = empty()
      try {
        const stored = JSON.parse(fs.readFileSync(file(root), 'utf8'))
        if (Array.isArray(stored.members)) state = stored
      } catch (error) {
        if (error.code !== 'ENOENT') warn(error)
      }
      states.set(root, state)
    }
    return states.get(root)
  }
  function save(root) {
    const target = file(root)
    const tmp = target + '.' + randomUUID() + '.tmp'
    try {
      fs.mkdirSync(path.dirname(target), { recursive: true })
      fs.writeFileSync(tmp, JSON.stringify(get(root)), { flag: 'wx' })
      fs.renameSync(tmp, target)
    } catch (error) { warn(error) }
  }
  function held(root, name) {
    const state = get(root)
    return state.all || (!!name && state.members.some(row => row.name === name))
  }
  function quiet(root) {
    const state = get(root)
    return state.all || state.quiet
  }
  function suppressWait(root, name, updatedAt) {
    const state = get(root)
    return held(root, name) || (state.at > 0 && (updatedAt ?? 0) <= state.at)
  }
  function view(root) {
    const s = get(root)
    return { all: s.all, members: s.members.map(row => row.name), at: s.at }
  }
  function clearPending(root) {
    for (const [key, row] of pending) if (row.root === root) {
      clearTimeout(row.timer)
      pending.delete(key)
    }
  }
  function quietLead(root) {
    const state = get(root)
    state.quiet = true
    state.at = Date.now()
    clearPending(root)
    save(root)
  }
  function cancelWork(lead, name, reason, expected) {
    const ledger = new TeamTasks(lead.id)
    const task = ledger.openFor(name)
    if (expected && task && task.id !== expected) return
    if (task) ledger.cancel(name, reason)
    const product = productOf(lead)
    if (product) {
      const board = new ProjectBoard(lead.id, product)
      const current = board.current(name)
      if (current) {
        board.transition(current.id, null, 'cancelled', reason)
        return current.id
      }
    }
    return task?.id ?? expected
  }
  const keyOf = (root, id) => JSON.stringify([root, id])
  function notice(row) {
    return {
      id: randomUUID(), role: 'user', source: { kind: 'agent-team-member-watchdog' },
      content: [{ type: 'text', text: '[team-watchdog] User manually stopped ' + safe(row.name)
        + (row.task ? ' (task ' + safe(row.task) + ')' : '')
        + '. Remove it from waitingOnAgents. Report the interruption once. Preserve partial work. Do not reassign, retry, or wake the stopped member until the user asks. Other members can continue.' }],
    }
  }
  function memberStopped(lead, id, name, expected) {
    const root = lead.id
    if (!name || !active(lead) || held(root, name)) return
    const state = get(root)
    const ledger = new TeamTasks(root)
    const task = ledger.openFor(name)
    if (expected && task && expected !== task.id) return
    const row = { name, id, task: task?.id ?? expected }
    state.members.push(row)
    try { row.task = cancelWork(lead, name, 'Stopped manually by user. Check partial work before resuming.', expected) }
    catch (error) { warn(error) }
    save(root)
    if (quiet(root)) return
    // Prefer the wake the host already sends on subagent settlement. Older
    // hosts and caller-only activations may send none, so arm one fallback.
    const key = keyOf(root, id)
    const timer = setTimeout(() => {
      if (!pending.delete(key) || !active(lead) || quiet(root) || !held(root, name)) return
      try { lead.followup(notice(row)) } catch (error) { warn(error) }
    }, delay)
    timer.unref?.()
    pending.set(key, { root, timer })
  }
  function beforeStep(agent, messages) {
    const membership = api.tryMembership(agent)
    if (!membership || !active(membership.root)) return messages
    const root = membership.root.id
    if (membership.role !== 'lead') return held(root, membership.name) ? null : messages
    const state = get(root)
    if (messages.some(m => m?.role === 'user' && m.source?.kind === 'user')) {
      if (state.all || state.quiet || state.members.length) {
        clearPending(root)
        states.set(root, { ...empty(), at: Date.now() })
        save(root)
      }
      return messages
    }
    if (state.all) return null
    if (!state.members.length) return messages
    const result = []
    for (const message of messages) {
      const source = message?.source
      const row = source?.kind === 'subagent-settled' && source.stopReason === 'aborted'
        ? state.members.find(x => x.id === source.senderSessionId) : undefined
      if (!row) { result.push(message); continue }
      const key = keyOf(root, row.id)
      const item = pending.get(key)
      if (!item || quiet(root)) continue
      pending.delete(key)
      clearTimeout(item.timer)
      result.push(notice(row))
    }
    if (messages.length && !result.length) return null
    if (messages.length === result.length && result.every((v, i) => v === messages[i])) return messages
    return result
  }

  // Use host membership only. A name from the sidebar is never a session id
  // to cancel directly, and an unrelated resident cannot be targeted.
  function residents(lead) {
    const agents = ctx.agents.list()
    const entries = []
    const owners = new Set([idOf(lead), lead.id])
    for (let added = true; added;) {
      added = false
      for (const agent of agents) {
        if (agent === lead || owners.has(idOf(agent))) continue
        const header = agent.session?.header
        const parent = header?.origin === 'subagent' && owners.has(header.parentSession)
        const m = api.tryMembership(agent)
        if (!(m?.role === 'teammate' && m.root.id === lead.id) && !parent) continue
        entries.push({ agent, name: m?.name ?? idOf(agent), id: idOf(agent) })
        owners.add(idOf(agent))
        added = true
      }
    }
    return entries
  }
  async function stop(lead, name, expectedId) {
    if (!active(lead)) throw Error('Requires a live Team Lead')
    const root = lead.id
    const all = !name
    const errors = []
    const sent = new Set()
    const state = get(root)
    if (all) {
      state.all = true
      quietLead(root)
    }
    const cancel = (entry) => {
      if (sent.has(entry.id)) return
      try {
        if (entry.agent?.cancel) entry.agent.cancel({ kind: 'user' }, { keepInbox: true })
        else {
          const service = ctx.subagents ?? ctx.get?.('subagents')
          if (!entry.id || typeof service?.interrupt !== 'function') throw Error('No interrupt interface')
          service.interrupt(entry.id, { kind: 'ancestor', agent: lead })
        }
        sent.add(entry.id)
        if (!all) memberStopped(lead, entry.id, entry.name)
      } catch (error) { warn(error); errors.push(entry.name) }
    }
    if (all) {
      cancel({ agent: lead, id: idOf(lead), name: 'Lead' })
      for (const item of residents(lead)) if (item.agent.status === 'running' || item.agent.inbox?.hasPending) cancel(item)
    }
    let rows = []
    try { rows = await api.refreshMembers(lead, { strict: true, timeout: 2000 }) }
    catch (error) { warn(error); errors.push('roster') }
    if (state !== get(root) || !active(lead)) throw Error('Team state changed. Check the current session.')
    const live = residents(lead)
    const targets = live.filter(r => r.agent.status === 'running' || r.agent.inbox?.hasPending)
    for (const row of rows) {
      if (row.role !== 'teammate' || row.status !== 'running' || row.id === idOf(lead)) continue
      if (!row.id) {
        if (all && !live.some(r => r.name === row.name)) errors.push(row.name)
        continue
      }
      if (!live.some(item => item.id === row.id || item.agent.id === row.id)) targets.push(row)
    }
    if (!all) {
      const found = targets.filter(item => item.name === name && (!expectedId || item.id === expectedId))
      if (found.length !== 1) throw Error('Member is idle, ambiguous or no longer in this team.')
      if (state.all) throw Error('Team already stopped')
      if (state.quiet) state.quiet = false
      cancel(found[0])
    } else {
      for (const item of targets) cancel(item)
      try {
        const reason = 'User stopped the entire team. Check partial work before resuming.'
        const tasks = new TeamTasks(root)
        for (const task of tasks.pending()) if (!errors.includes(task.member)) tasks.cancel(task.member, reason)
        const product = productOf(lead)
        if (product) {
          const board = new ProjectBoard(root, product)
          for (const task of board.list()) {
            if (!['done','failed','cancelled'].includes(task.state) && !errors.includes(task.member)) board.transition(task.id, null, 'cancelled', reason)
          }
        }
      } catch (error) { warn(error); errors.push('ledger') }
    }
    if (errors.length) throw Error('Stop incomplete. Check: ' + errors.join(', '))
    return { sent: sent.size, all }
  }
  const control = { held, quiet, view, suppressWait, stop, memberStopped, quietLead, beforeStep,
    dispose() {
      for (const row of pending.values()) clearTimeout(row.timer)
      pending.clear()
      if (controls.get(ctx) === control) {
        api.setDeliveryGuard(undefined)
        controls.delete(ctx)
      }
    } }
  controls.set(ctx, control)
  api.setDeliveryGuard((caller, target) => assertDispatchAllowed(ctx, caller.id, target))
  return control
}
