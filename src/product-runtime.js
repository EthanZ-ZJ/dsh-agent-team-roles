import { productOf, productGuide, guardProjectWrite } from './product.js'
import { ProjectBoard } from './project-board.js'
import { delivery } from './release.js'
import { defineTool, jsonOutput } from './tools.js'

export function boardView(root) {
  try {
    const product = productOf(root)
    if (!product) return {}
    const rows = new ProjectBoard(root.id, product).list()
    const open = rows.filter(row => !['done', 'failed', 'cancelled'].includes(row.state))
    const closed = rows.filter(row => ['done', 'failed', 'cancelled'].includes(row.state)).slice(-6)
    return { product: product.product, tasks: [...open, ...closed].map(row => ({
      id: row.id, project: row.project, member: row.member, feature: row.feature,
      state: row.revision === product.revision ? row.state : 'stale',
      summary: row.summary.slice(0, 200),
    })) }
  } catch {
    return { boardError: true }
  }
}

const required = { type: 'string', required: true }
const blockedTools = new Set(['bash', 'pwsh', 'run_code', 'codex_exec', 'apply_patch', 'subagent', 'subagent_fork'])
const done = ['done', 'failed', 'cancelled']

// Waiting survives a missed Lead status update. Allow a short grace period
// for the first activation and for reports already in flight.
export function projectWaits(root, now = Date.now()) {
  const product = productOf(root)
  if (!product) return []
  return new ProjectBoard(root.id, product).list()
    .filter(row => ['assigned', 'running'].includes(row.state) && now - row.at >= 30_000)
    .map(row => row.member)
}

export function requireCompletedTasks(rows, candidate) {
  const tasks = rows.filter(row => candidate.features.includes(row.feature))
  if (tasks.some(task => !done.includes(task.state))) throw new Error('Resolve active tasks before promotion')
  // A failure is resolved only by a newer success for the same workstream.
  const latest = new Map()
  for (const task of tasks) {
    const key = JSON.stringify([task.feature, task.project, task.role])
    if (task.state !== 'cancelled') latest.set(key, task)
  }
  for (const task of latest.values()) {
    if (task.state !== 'done' || task.revision !== candidate.revision) {
      throw new Error('Failed or stale task: ' + task.id)
    }
  }
  const completed = [...latest.values()].filter(task => task.role === 'dev')
  for (const feature of candidate.features) {
    if (!completed.some(task => task.feature === feature)) throw new Error('Missing DEV task for ' + feature)
  }
  for (const { project } of candidate.components) {
    if (!completed.some(task => task.project === project)) throw new Error('Missing DEV task for ' + project)
  }
}

export function installProduct({ ctx, membership, agent, snapshots, scoped, register, presetMatches, teamToolNames }) {
  const { root, name } = membership
  const lead = membership.role === 'lead'
  const snapshot = lead ? undefined : snapshots.get(root.id, name)
  let product
  let problem
  try {
    product = productOf(root)
    if (!product && !snapshot?.project) return
    if (!product) problem = 'This member requires a product manifest.'
  } catch (error) {
    problem = error.message
  }
  const current = () => {
    if (problem) throw new Error(problem)
    const live = productOf(root)
    if (!live || live.product !== product.product || live.root !== product.root) throw new Error('Product changed. Open a new Team session.')
    return { live, board: new ProjectBoard(root.id, live) }
  }

  register(scoped.tools.guard(exec => {
    if (!presetMatches()) return
    if (blockedTools.has(exec.name) || exec.name.startsWith('mcp__agent-desktop__')) {
      return 'Product mode: direct execution is disabled. Use run_project_check or the protected delivery service.'
    }
    if (!['write', 'edit'].includes(exec.name)) return
    try {
      const { live, board } = current()
      const task = board.current(name)
      if (lead || task?.state !== 'running' || task.revision !== live.revision
          || task.project !== snapshot?.project || task.role !== snapshot?.roleId) {
        return 'A running project task at the current contract revision is required.'
      }
      return guardProjectWrite(live, task.project, task.role, exec, agent.session?.header?.cwd)
    } catch (error) {
      return 'Project write refused: ' + error.message
    }
  }))

  register(scoped.systemPrompt.section({
    name: 'agent-team-roles:product',
    order: scoped.systemPrompt.getSectionOrder('TEAM_POLICY') + 18,
    text: () => {
      try {
        const { live, board } = current()
        return [
          productGuide(live, snapshot?.project),
          lead
            ? 'Route each change. For every target of route_task use spawn_team_member with project, feature, unique taskId and optional dependsOn. Keep the dev/cr/tse role ids. Use verify for compatibility testing, not extra edits. For shared changes get SE review first. Use project_tasks for recovery. Assigned is not running. Reserve send_message for coordination. Delegate routine technical choices. Ask only for user-only information, scope, irreversible actions or production approval.'
            : snapshot?.project
              ? 'Call report_project_task with running before work. Read the contracts, use run_project_check for named checks and report done, failed or blocked with evidence. Notify Lead. New tasks require a new task id.'
              : 'Coordinate across projects. Delegate changes to scoped workers.',
          'Product mode overrides generic build and publishing instructions. No raw shell or desktop. Use protected checks. Only verified production approval at the delivery service counts.',
          board.prompt(lead ? undefined : name),
        ].join('\n')
      } catch (error) {
        return 'Product configuration error. Stop changes and report: ' + error.message
      }
    },
  }))

  function tool(id, description, parameters, run) {
    teamToolNames.add(id)
    register(scoped.tools.register(defineTool({
      name: id, description, parameters,
      output: jsonOutput({ type: 'object', additionalProperties: false, properties: { result: required } }),
      async execute(args, exec) {
        if (exec.agent !== agent || !presetMatches()) throw new Error('Inactive product scope')
        const { live, board } = current()
        const result = await run(args, live, board)
        return { result: JSON.stringify(result) }
      },
    })))
  }
  if (lead) {
    tool('project_tasks', 'Inspect tasks, or cancel one with taskId and reason. Use a new id to reassign.', {
      taskId: { type: 'string' }, reason: { type: 'string' }, feature: { type: 'string' },
    }, ({ taskId, reason, feature }, live, board) => {
      if (reason !== undefined) return board.transition(taskId, null, 'cancelled', reason)
      const rows = board.list().filter(row => (!taskId || row.id === taskId) && (!feature || row.feature === feature))
      return { revision: live.revision, count: rows.length, tasks: rows.slice(-50) }
    })
    tool('project_release', 'Inspect the trusted production candidate. Promote only the exact approved digest. Submission is not deployment success.', {
      releaseId: required, action: { ...required, enum: ['inspect', 'promote', 'status'] }, digest: { type: 'string' },
    }, (args, live, board) => delivery(ctx.get('teamDelivery'), live, args.releaseId, args.action, args.digest, candidate => {
      if (current().live.revision !== live.revision) throw new Error('Contracts changed during inspection')
      requireCompletedTasks(board.list(), candidate)
    }))
  } else if (snapshot?.project) {
    tool('report_project_task', 'Acknowledge your task, report a blocker or close it. A task report is not release evidence.', {
      taskId: required, state: { ...required, enum: ['running', 'blocked', 'failed', 'done'] }, summary: required,
    }, (args, live, board) => board.transition(args.taskId, name, args.state, args.summary))
    tool('run_project_check', 'Request one named project check from the trusted CI adapter. No arbitrary commands.', {
      check: required,
    }, ({ check }, live, board) => {
      const task = board.current(name)
      if (task?.state !== 'running' || task.revision !== live.revision || !live.projects.get(snapshot.project)?.checks.includes(check)) {
        throw new Error('Requires a running task and a configured project check')
      }
      const adapter = ctx.get('teamDelivery')
      if (!adapter?.check) throw new Error('No trusted check adapter. Report blocked, never report pass.')
      return adapter.check({ product: live.product, project: snapshot.project, taskId: task.id, revision: live.revision, check })
    })
  }
}
