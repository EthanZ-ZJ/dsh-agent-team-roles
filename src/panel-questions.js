/**
 * Panel-native questions for Team Lead sessions created before the preset
 * switched `ask_user_question` to its timed form.
 *
 * Those sessions keep the blocking legacy tool forever: its calls never enter
 * the `userQuestions` projection, so the sidebar cannot show or answer them.
 * This module adds a compatible tool over the same live question service, a
 * detail-only projection that tracks its calls, and the guard that sends the
 * Lead to it instead of the legacy tool.
 */

import { z } from 'zod'

export const PANEL_QUESTION_TOOL = 'ask_user_question_panel'
export const PANEL_QUESTION_PROJECTION = 'agentTeamPanelQuestions'
const TIMED_WAIT_PARAMETER = 'timeout'
const MAX_TIMEOUT_SECONDS = 2_147_483

const questionViewSchema = z.strictObject({
  id: z.string(),
  question: z.string(),
  header: z.string().optional(),
  options: z.array(z.strictObject({
    label: z.string(),
    description: z.string().optional(),
  })).optional(),
  multiSelect: z.boolean().optional(),
})
const answerViewSchema = z.strictObject({
  id: z.string(),
  selected: z.array(z.string()),
  custom: z.string().optional(),
})
const viewSchema = z.strictObject({
  active: z.array(z.strictObject({
    callId: z.string().min(1),
    questions: z.array(questionViewSchema).min(1),
    state: z.enum(['open', 'continued']),
  })),
  settled: z.array(z.strictObject({
    callId: z.string().min(1),
    answers: z.array(answerViewSchema),
  })),
})
const stateSchema = z.strictObject({
  inheritedEventCount: z.number().int().nonnegative(),
  questions: viewSchema,
})

/** The pending payload read back from a recorded result. */
function pendingOf(content) {
  if (!Array.isArray(content)) return false
  const text = content.find((block) => block?.type === 'text')
  if (text === undefined) return false
  try {
    const parsed = JSON.parse(text.text)
    return parsed !== null && typeof parsed === 'object' && parsed.pending === true
  } catch {
    return false
  }
}

/** The answer batch read back from a result or a late reply, or null. */
function answersOf(content) {
  if (!Array.isArray(content)) return null
  const text = content.find((block) => block?.type === 'text')
  if (text === undefined) return null
  try {
    const parsed = JSON.parse(text.text)
    if (parsed === null || typeof parsed !== 'object' || !Array.isArray(parsed.answers)) return null
    return parsed.answers.filter((answer) => answer !== null && typeof answer === 'object'
      && typeof answer.id === 'string' && Array.isArray(answer.selected))
      .map((answer) => ({
        id: answer.id,
        selected: answer.selected.filter((label) => typeof label === 'string'),
        ...(typeof answer.custom === 'string' ? { custom: answer.custom } : {}),
      }))
  } catch {
    return null
  }
}

/** Read the model's question batch into the service vocabulary. */
function questionsOf(text) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    return null
  }
  if (parsed === null || typeof parsed !== 'object' || !Array.isArray(parsed.questions) || parsed.questions.length === 0) return null
  const questions = []
  for (const question of parsed.questions) {
    if (question === null || typeof question !== 'object') return null
    if (typeof question.id !== 'string' || question.id === '' || typeof question.question !== 'string') return null
    questions.push({
      id: question.id,
      question: question.question,
      ...(typeof question.header === 'string' ? { header: question.header } : {}),
      ...(Array.isArray(question.options)
        ? {
          options: question.options
            .filter((option) => option !== null && typeof option === 'object' && typeof option.label === 'string')
            .map((option) => ({
              label: option.label,
              ...(typeof option.description === 'string' ? { description: option.description } : {}),
            })),
        }
        : {}),
      ...(question.multi_select === true ? { multiSelect: true } : {}),
    })
  }
  return questions
}

function settle(view, callId, answers) {
  const question = view.active.find((item) => item.callId === callId)
  if (question === undefined) return view
  return {
    active: view.active.filter((item) => item.callId !== callId),
    settled: [...view.settled, { callId: question.callId, answers }],
  }
}

/**
 * Detail-only projection for panel-native questions.
 *
 * One call stays answerable through three states: open while the tool waits,
 * continued after a pending result, then settled by an answer batch or a late
 * reply. A failed call leaves nothing behind.
 */
export const panelQuestionProjection = {
  key: PANEL_QUESTION_PROJECTION,
  stateVersion: 1,
  stateSchema,
  init: (_header, inheritedEventCount) => ({
    inheritedEventCount,
    questions: { active: [], settled: [] },
  }),
  apply(state, event) {
    if (event.seq < state.inheritedEventCount) return state
    const view = state.questions
    switch (event.type) {
      case 'tool/call': {
        if (event.data?.name !== PANEL_QUESTION_TOOL) return state
        const callId = event.data.callId
        const questions = questionsOf(event.data.arguments)
        if (typeof callId !== 'string' || callId === '' || questions === null) return state
        if (view.active.some((item) => item.callId === callId)) return state
        return {
          ...state,
          questions: { ...view, active: [...view.active, { callId, questions, state: 'open' }] },
        }
      }
      case 'tool/result': {
        const callId = event.data?.message?.toolCallId
        const active = view.active.find((item) => item.callId === callId)
        if (active === undefined) return state
        if (event.data?.error !== undefined || event.data?.message?.isError === true) {
          return { ...state, questions: { ...view, active: view.active.filter((item) => item.callId !== callId) } }
        }
        const content = event.data.message.content
        if (pendingOf(content)) {
          if (active.state === 'continued') return state
          return {
            ...state,
            questions: {
              ...view,
              active: view.active.map((item) => (item.callId === callId ? { ...item, state: 'continued' } : item)),
            },
          }
        }
        const answers = answersOf(content)
        if (answers === null) {
          return { ...state, questions: { ...view, active: view.active.filter((item) => item.callId !== callId) } }
        }
        return { ...state, questions: settle(view, callId, answers) }
      }
      case 'user/message': {
        const source = event.data?.source
        if (source?.kind !== 'user-question-reply' || typeof source.callId !== 'string') return state
        const answers = answersOf(event.data.content)
        if (answers === null) return state
        return { ...state, questions: settle(view, source.callId, answers) }
      }
      default:
        return state
    }
  },
  wire: { summary: false, viewSchema: viewSchema.nullable(), view: (state) => state.questions },
}

const QUESTION_PARAMETERS = {
  type: 'array',
  items: {
    type: 'object',
    additionalProperties: true,
    properties: {
      id: { type: 'string', required: true },
      question: { type: 'string', required: true },
      header: { type: 'string' },
      options: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: true,
          properties: {
            label: { type: 'string', required: true },
            description: { type: 'string' },
          },
        },
      },
      multi_select: { type: 'boolean' },
    },
  },
}

const PENDING_NOTICE = 'No answer batch arrived before the timeout. This is pending, not a skipped answer. '
  + 'Continue useful independent work. The user can still answer from the panel; their reply will be a '
  + 'user message identified as answer_to_pending_question with this callId. Do not treat this as permission.'

/**
 * Compatibility ask tool over the same live question service.
 *
 * @param options.ctx - plugin host context with `userQuestions` and the caller.
 * @returns one tool definition; `execute` refuses when the service is absent.
 */
export function createPanelQuestionTool({ ctx }) {
  return {
    name: PANEL_QUESTION_TOOL,
    description: 'Ask the user a question that appears in the Lead status panel. Use it in this session instead of ask_user_question: the same arguments plus a `timeout` in seconds. Decisions use options; information or a manual step uses a question without options.',
    parameters: {
      type: 'object',
      properties: {
        questions: { ...QUESTION_PARAMETERS, description: 'Questions to ask the user.' },
        [TIMED_WAIT_PARAMETER]: {
          type: 'integer',
          description: 'Foreground wait in seconds (default 120). A short value (for example 5) makes the question asynchronous: the tool returns pending and the user answers later in the panel.',
        },
      },
      required: ['questions'],
      additionalProperties: false,
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }] },
    async execute(args, exec) {
      const service = ctx.get('userQuestions')
      if (service === undefined || typeof service.askTimed !== 'function') {
        throw new Error('The user-question service is not available in this deployment.')
      }
      const questions = questionsOf(JSON.stringify({ questions: args.questions }))
      if (questions === null) throw new Error('questions must be a non-empty array of {id, question} items.')
      const raw = args.timeout
      const timeout = raw === undefined ? 120 : Number(raw)
      if (!Number.isInteger(timeout) || timeout < 1 || timeout > MAX_TIMEOUT_SECONDS) {
        throw new Error(`timeout must be a positive integer up to ${MAX_TIMEOUT_SECONDS} seconds.`)
      }
      const result = await service.askTimed({
        questions,
        ...(exec.agent === undefined ? {} : { agent: exec.agent }),
        signal: exec.signal,
      }, exec.callId, timeout * 1000)
      if (result?.pending === true) {
        return { pending: true, callId: result.callId ?? exec.callId, message: PENDING_NOTICE }
      }
      return {
        answers: (finding(result?.answers) ?? []).map((answer) => ({
          id: answer.id,
          selected: [...answer.selected],
          ...(answer.custom === undefined ? {} : { custom: answer.custom }),
        })),
      }
    },
  }
}

function finding(answers) {
  return Array.isArray(answers) ? answers.filter((answer) => answer !== null && typeof answer === 'object'
    && typeof answer.id === 'string' && Array.isArray(answer.selected)) : undefined
}

/** Whether a tool definition declares the timed wait parameter. */
export function asksWithTimeout(definition) {
  const parameters = definition?.parameters
  if (parameters === null || typeof parameters !== 'object') return false
  const properties = parameters.type === 'object' && parameters.properties !== null && typeof parameters.properties === 'object'
    ? parameters.properties
    : parameters
  return Object.prototype.hasOwnProperty.call(properties, TIMED_WAIT_PARAMETER)
}

const MAX_ANSWERS = 20
const MAX_SELECTED = 20
const MAX_CUSTOM = 5000
const MAX_CALL_ID = 200
const MAX_SESSION_ID = 200

/**
 * Validate one late-answer request from the sidebar.
 *
 * @param body - parsed JSON body.
 * @returns `{ rootId, callId, answers }`, or `{ error }` for a 400 response.
 */
export function parsePanelAnswer(body) {
  if (body === null || typeof body !== 'object') return { error: 'expected a JSON object' }
  const { rootId, callId, answers } = body
  if (typeof rootId !== 'string' || rootId === '' || rootId.length > MAX_SESSION_ID) return { error: 'rootId is required' }
  if (typeof callId !== 'string' || callId === '' || callId.length > MAX_CALL_ID) return { error: 'callId is required' }
  if (!Array.isArray(answers) || answers.length === 0 || answers.length > MAX_ANSWERS) return { error: 'answers must be a non-empty array' }
  const normalized = []
  for (const answer of answers) {
    if (answer === null || typeof answer !== 'object') return { error: 'each answer must be an object' }
    if (typeof answer.id !== 'string' || answer.id === '') return { error: 'each answer needs an id' }
    if (!Array.isArray(answer.selected) || answer.selected.length > MAX_SELECTED) return { error: 'each answer needs a selected array' }
    const selected = []
    for (const label of answer.selected) {
      if (typeof label !== 'string') return { error: 'selected labels must be strings' }
      selected.push(label)
    }
    const custom = answer.custom
    if (custom !== undefined && (typeof custom !== 'string' || custom.length > MAX_CUSTOM)) return { error: 'custom must be a short string' }
    normalized.push({
      id: answer.id,
      selected,
      ...(typeof custom === 'string' && custom !== '' ? { custom } : {}),
    })
  }
  return { rootId, callId, answers: normalized }
}

/**
 * Build the model-facing follow-up message that carries a late panel answer.
 *
 * The native service only accepts late answers for questions in its own
 * projection; compatibility questions live in ours, so the answer is delivered
 * as the same `user-question-reply` user message the native path would produce.
 *
 * @param options.callId - question being answered.
 * @param options.questions - original question batch.
 * @param options.answers - validated answer items.
 * @param options.id - stable message id from the caller.
 * @returns one user message value.
 */
export function panelAnswerMessage({ callId, questions, answers, id }) {
  const payload = {
    kind: 'answer_to_pending_question',
    tool: PANEL_QUESTION_TOOL,
    callId,
    questions,
    answers,
  }
  return {
    id,
    role: 'user',
    content: [{ type: 'text', text: JSON.stringify(payload) }],
    source: { kind: 'user-question-reply', callId },
  }
}
