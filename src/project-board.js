import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { stateDir } from './store.js'
import { digest } from './product.js'

const taskId = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/)
const taskSchema = z.strictObject({
  id: taskId,
  feature: taskId,
  project: z.string(),
  role: z.string(),
  member: z.string(),
  goal: z.string().trim().min(1).max(4000),
  dependsOn: z.array(taskId).max(32),
  revision: z.string(),
  state: z.enum(['assigned', 'running', 'blocked', 'done', 'failed', 'cancelled']),
  summary: z.string().max(1000),
  at: z.number(),
})
const terminal = task => ['done', 'failed', 'cancelled'].includes(task.state)

// Single host writer, one file per team + canonical workspace. Re-read before
// every transition so a restored agent never relies on the conversation.
export class ProjectBoard {
  constructor(rootId, product) {
    this.file = path.join(stateDir(), 'boards', digest(JSON.stringify([rootId, product.root, product.product])) + '.json')
    this.revision = product.revision
  }

  list() {
    try {
      return z.array(taskSchema).parse(JSON.parse(fs.readFileSync(this.file, 'utf8')))
    } catch (error) {
      if (error.code === 'ENOENT') return []
      throw error
    }
  }

  save(rows) {
    fs.mkdirSync(path.dirname(this.file), { recursive: true })
    const tmp = this.file + '.' + randomUUID() + '.tmp'
    fs.writeFileSync(tmp, JSON.stringify(rows), { flag: 'wx' })
    fs.renameSync(tmp, this.file)
  }

  assign({ id, feature, project, role, member, goal, dependsOn = [] }) {
    const rows = this.list()
    const task = taskSchema.parse({ id, feature, project, role, member, goal, dependsOn,
      revision: this.revision, state: 'assigned', summary: '', at: Date.now() })
    if (rows.some(row => row.id === id)) throw new Error('Task already recorded. Inspect project_tasks before retrying: ' + id)
    const busy = rows.find(row => !terminal(row) && (row.member === member || (row.project === project && row.role === role)))
    if (busy) throw new Error('Finish or cancel active task ' + busy.id + ' before reassigning.')
    for (const dep of dependsOn) {
      if (!rows.some(row => row.id === dep && row.state === 'done' && row.revision === this.revision)) {
        throw new Error('Unfinished or stale dependency: ' + dep)
      }
    }
    this.save([...rows, task])
    return task
  }

  current(member) {
    return this.list().find(row => !terminal(row) && row.member === member)
  }

  transition(id, member, state, summary) {
    const rows = this.list()
    const row = rows.find(task => task.id === id)
    if (!row || terminal(row)) throw new Error('Unknown or closed task: ' + id)
    if (member === null) {
      if (state !== 'cancelled') throw new Error('Lead can only cancel a task')
    } else {
      if (member !== row.member) throw new Error('Wrong task owner')
      if (this.revision !== row.revision) throw new Error('Contracts changed. Lead must cancel and reassign.')
      const next = {
        assigned: ['running', 'blocked', 'failed'],
        running: ['done', 'blocked', 'failed'],
        blocked: ['running', 'failed'],
      }
      if (!next[row.state].includes(state)) throw new Error('Invalid transition: ' + row.state + ' -> ' + state)
    }
    if (!summary?.trim()) throw new Error('Report what happened and any evidence or blockers.')
    Object.assign(row, taskSchema.parse({ ...row, summary, state, at: Date.now() }))
    this.save(rows)
    return row
  }

  prompt(member) {
    const rows = this.list().filter(row => !member || row.member === member)
    const visible = [...rows.filter(terminal).slice(-4), ...rows.filter(row => !terminal(row))]
    return visible.map(row => [
      row.id, row.feature, row.project, row.member, row.state,
      row.revision !== this.revision ? 'STALE: stop and reassign' : '',
      row.goal.slice(0, member ? 4000 : 160), row.summary.slice(0, 200),
    ].filter(Boolean).join(' | ')).join('\n')
  }
}
