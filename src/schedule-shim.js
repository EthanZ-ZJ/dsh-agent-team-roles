/**
 * Compatibility schedule tools for Team Lead sessions created before the
 * `tool-schedule` plugin was mounted in the Team Lead preset.
 *
 * A preset composition is fixed when a session starts, so an older Team Lead
 * session cannot gain the native tools by editing the preset. These thin
 * definitions call the same Host `schedule` service the native plugin uses,
 * register only when the native names are absent, and are gated by the live
 * Team Lead preset check. Delegated members never receive them: the Team Lead
 * is the scheduling owner.
 */

const TARGETS = ['this_session', 'new_once', 'new']

const errorOf = (error) => (error instanceof Error ? error.message : String(error))

function textOutput(value) {
  return [{ type: 'text', text: JSON.stringify(value) }]
}

/** Concise model-facing task shape shared by every shim result. */
function taskView(entry) {
  if (entry === null || typeof entry !== 'object') return entry
  const timing = entry.timing
  const view = {
    id: entry.id,
    title: entry.title,
    status: entry.status,
  }
  if (timing !== null && typeof timing === 'object' && timing.kind === 'rrule' && typeof timing.rrule === 'string') {
    view.rrule = timing.rrule
  }
  const next = entry.nextAt ?? entry.nextOccurrenceAt
  if (typeof next === 'string') view.nextAt = next
  else if (next instanceof Date) view.nextAt = next.toISOString()
  if (entry.target !== null && typeof entry.target === 'object' && typeof entry.target.kind === 'string') {
    view.targetKind = entry.target.kind
  }
  if (typeof entry.updatedAt === 'string') view.updatedAt = entry.updatedAt
  return view
}

/**
 * Build the compatibility definitions.
 *
 * @param options.ctx - plugin host context exposing `schedule` and presets.
 * @param options.agent - the Team Lead root Agent the tools act for.
 * @returns four tool definitions; every `execute` resolves the live service.
 */
export function createScheduleTools({ ctx, agent }) {
  const service = () => {
    const schedule = ctx.get('schedule')
    if (schedule === undefined) throw new Error('The Host schedule service is not available in this deployment.')
    return schedule
  }
  const targetFor = (choice) => {
    if (choice === 'this_session') return { kind: 'session', sessionId: agent.session.id }
    const cwd = agent.session?.header?.cwd
    const agentPreset = ctx.get('agentPresets')?.composedPreset?.(agent.ctx)
    return {
      kind: choice,
      create: {
        ...(cwd === undefined ? {} : { cwd }),
        ...(agentPreset === undefined ? {} : { agentPreset }),
      },
    }
  }

  return [
    {
      name: 'schedule_create',
      description: 'Create one Host scheduled task. The Lead owns automation: confirm the target, the recurrence, and the instruction before creating it. Use this when a member reports a need for periodic checks or timed follow-ups.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Task name of at most 120 characters.' },
          prompt: { type: 'string', description: 'Instruction delivered at each occurrence.' },
          rrule: { type: 'string', description: 'Recurrence in RFC 5545 form: a DTSTART line, a newline, then one RRULE line, for example "DTSTART;TZID=Asia/Shanghai:20261130T090000\\nRRULE:FREQ=DAILY".' },
          target: { type: 'string', enum: TARGETS, description: 'this_session delivers to this session; new_once reuses one new session; new opens a new session every time.' },
        },
        required: ['title', 'prompt', 'rrule', 'target'],
        additionalProperties: false,
      },
      output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => textOutput(value) },
      async execute(args) {
        try {
          const entry = await service().create({
            title: args.title,
            prompt: args.prompt,
            timing: { kind: 'rrule', rrule: args.rrule },
            target: targetFor(args.target),
          }, agent.session.id)
          return { task: taskView(entry) }
        } catch (error) {
          return { error: errorOf(error) }
        }
      },
    },
    {
      name: 'schedule_list',
      description: 'List Host scheduled tasks, active first and ordered by next occurrence.',
      parameters: {
        type: 'object',
        properties: {
          active: { type: 'boolean', description: 'true for active tasks only; false for paused and ended tasks; omit for all.' },
          limit: { type: 'integer', description: 'Page size 1–500; defaults to 100.' },
          offset: { type: 'integer', description: 'Number of tasks to skip; defaults to 0.' },
        },
        required: [],
        additionalProperties: false,
      },
      output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => textOutput(value) },
      async execute(args) {
        try {
          const page = await service().list({
            ...(args.active === undefined ? {} : { active: args.active }),
            ...(args.limit === undefined ? {} : { limit: args.limit }),
            ...(args.offset === undefined ? {} : { offset: args.offset }),
          })
          return { ...page, items: page.items.map(taskView) }
        } catch (error) {
          return { error: errorOf(error) }
        }
      },
    },
    {
      name: 'schedule_view',
      description: 'Read one Host scheduled task by id.',
      parameters: {
        type: 'object',
        properties: { id: { type: 'string', description: 'Task id.' } },
        required: ['id'],
        additionalProperties: false,
      },
      output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => textOutput(value) },
      async execute(args) {
        try {
          const result = await service().view({ id: args.id })
          return 'code' in result ? result : taskView(result)
        } catch (error) {
          return { error: errorOf(error) }
        }
      },
    },
    {
      name: 'schedule_edit',
      description: 'Update, pause, resume or delete one Host scheduled task.',
      parameters: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Task id.' },
          action: { type: 'string', enum: ['update', 'delete'], description: 'update applies the provided fields, at least one; delete removes the task.' },
          title: { type: 'string', description: 'New task name.' },
          prompt: { type: 'string', description: 'New instruction delivered at each occurrence.' },
          rrule: { type: 'string', description: 'New recurrence in the schedule_create rrule format.' },
          target: { type: 'string', enum: TARGETS, description: 'Omit to keep the current destination.' },
          active: { type: 'boolean', description: 'false pauses the task; true resumes a recurrence.' },
          expectedUpdatedAt: { type: 'string', description: 'updatedAt read from the last view; a changed value returns schedule_conflict.' },
        },
        required: ['id', 'action'],
        additionalProperties: false,
      },
      output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => textOutput(value) },
      async execute(args) {
        const patch = {}
        if (args.title !== undefined) patch.title = args.title
        if (args.prompt !== undefined) patch.prompt = args.prompt
        if (args.rrule !== undefined) patch.timing = { kind: 'rrule', rrule: args.rrule }
        if (args.active !== undefined) patch.active = args.active
        if (args.target !== undefined) patch.target = targetFor(args.target)
        try {
          const request = args.action === 'delete'
            ? { id: args.id, action: 'delete', ...(args.expectedUpdatedAt === undefined ? {} : { expectedUpdatedAt: args.expectedUpdatedAt }) }
            : { id: args.id, action: 'update', patch, ...(args.expectedUpdatedAt === undefined ? {} : { expectedUpdatedAt: args.expectedUpdatedAt }) }
          const result = await service().edit(request, agent.session.id)
          return 'code' in result ? result : taskView(result)
        } catch (error) {
          return { error: errorOf(error) }
        }
      },
    },
  ]
}

/** Names this shim owns; used to detect whether the native set is already present. */
export const SCHEDULE_SHIM_NAMES = Object.freeze(['schedule_create', 'schedule_list', 'schedule_view', 'schedule_edit'])
