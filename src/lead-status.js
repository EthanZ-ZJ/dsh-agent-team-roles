import { z } from 'zod'

export const LEAD_STATUS_TOOL = 'update_lead_status'
const STATUS_KIND = 'agent-team-lead-status'
const FIELDS = {
  goal: { limit: 400, description: 'The outcome the user is pursuing in this session, as one sentence the user would recognize (up to 400 characters; longer text is truncated). Keep it stable across turns.' },
  summary: { limit: 1200, description: 'What the latest round changed, verified, or found blocked, with the evidence you actually have (up to 1200 characters; longer text is truncated rather than rejected).' },
  next: { limit: 400, description: 'The single next action YOU will take. Leave empty when nothing is next; never use it as the only record of something the user must decide (up to 400 characters).' },
}
const WAITING = { limit: 8, textLimit: 200 }
const WAITING_AGENTS = { limit: 6, textLimit: 64 }
const memberName = z.string().min(1).max(WAITING_AGENTS.textLimit)
  .regex(/^[a-z][a-z0-9-]{0,63}$/, 'Use a teammate target such as "se" or "dev-2".')
const REQUIRED_FIELDS = ['goal', 'summary']
/**
 * Normalize one text field so a status update never fails on formatting.
 *
 * Newlines and control characters collapse to single spaces, the result is
 * trimmed, and anything past `max` is cut with an ellipsis. The panel renders
 * one line per block, so a hard-wrapped answer is folded rather than rejected.
 */
export function normalizeStatusText(value, max) {
  const flat = String(value ?? '')
    .replace(/[\u0000-\u001F\u007F-\u009F\u2028\u2029]+/gu, ' ')
    .replace(/\s{2,}/gu, ' ')
    .trim()
  if (max <= 0) return flat
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}…`
}

/** Field schema that clamps to `max` characters instead of rejecting. */
const clampedText = (max, min = 0) => z.preprocess(
  (value) => normalizeStatusText(value, max),
  z.string().min(min),
)
const waitingText = clampedText(WAITING.textLimit, 1)
const statusFields = z.strictObject({
  goal: clampedText(FIELDS.goal.limit, 1),
  summary: clampedText(FIELDS.summary.limit, 1),
  next: clampedText(FIELDS.next.limit),
  waitingOn: z.array(waitingText).max(WAITING.limit).optional(),
  waitingOnAgents: z.array(memberName).max(WAITING_AGENTS.limit).optional(),
})
/** Keep the first `limit` entries: an over-long list is trimmed, not rejected. */
const clampList = (limit) => z.preprocess(
  (value) => (Array.isArray(value) ? value.slice(0, limit) : []),
  z.array(z.unknown()),
)

const argsSchema = z.strictObject({
  goal: clampedText(FIELDS.goal.limit, 1),
  summary: clampedText(FIELDS.summary.limit, 1),
  next: clampedText(FIELDS.next.limit),
  waitingOn: z.preprocess(
    (value) => (Array.isArray(value) ? value.slice(0, WAITING.limit) : []),
    z.array(z.preprocess((entry) => normalizeStatusText(entry, WAITING.textLimit), z.string().min(1))),
  ).default([]),
  waitingOnAgents: z.preprocess(
    (value) => (Array.isArray(value) ? value.slice(0, WAITING_AGENTS.limit) : []),
    z.array(memberName),
  ).default([]),
})
const resultSchema = statusFields.extend({ kind: z.literal(STATUS_KIND) })
const position = z.number().int().nonnegative()
const boundary = z.strictObject({ currentTurn: position, running: z.boolean(), currentUserTurn: position.optional() })
const statusView = statusFields.extend({
  ...boundary.shape,
  updatedAt: position,
  updatedTurn: position,
  updatedUserTurn: position.optional(),
})
const statusState = z.strictObject({
  inheritedEventCount: position,
  userTurns: position.optional(),
  progress: z.union([statusView, boundary]),
  lastUpdateCallSeq: position.nullable(),
  pending: z.array(z.strictObject({
    callId: z.string().min(1),
    seq: position,
    step: position,
    fields: statusFields,
  })),
})
const viewOf = (state) => ('goal' in state.progress ? state.progress : null)
const isPosition = (value) => Number.isSafeInteger(value) && value >= 0

/** One-line reminder appended to the prompt while the current user round has no status update yet. */
export function leadStatusReminder(progress) {
  if (progress === null || progress === undefined) return ''
  const currentUserTurn = progress.currentUserTurn
  const updatedUserTurn = progress.updatedUserTurn
  if (Number.isSafeInteger(currentUserTurn) && Number.isSafeInteger(updatedUserTurn)) {
    if (updatedUserTurn >= currentUserTurn) return ''
    return `Panel check: the user's round ${currentUserTurn} has no status update yet (last updated in round ${updatedUserTurn}). Call update_lead_status before you finish this turn.`
  }
  const current = progress.currentTurn
  const updated = progress.updatedTurn
  if (!Number.isSafeInteger(current) || !Number.isSafeInteger(updated)) return ''
  if (updated >= current) return ''
  return `Panel check: turn ${current} has no status update yet (last updated in turn ${updated}). Call update_lead_status before you finish this turn.`
}

export const leadStatusPrompt = [
  '### Team Lead status and decision panel',
  '',
  'The user watches a right-sidebar panel in this session. It is driven by `update_lead_status` and the native `ask_user_question`; write both for the user, not for yourself.',
  '',
  '**Every decision must go through the tool, or it never reaches the panel**',
  '- If the user has to decide or approve anything, the ONLY way it appears in their panel is a native `ask_user_question` call. A question written only in your chat reply has no options and no answer path in the panel — treat that as a broken handoff, not as asking.',
  '- Decision sequence, in order: (1) call `update_lead_status` and name the decision in `next`; (2) call `ask_user_question` with the options; (3) when an answer or `pending: true` comes back, call `update_lead_status` again with the new plan. Skipping step 1 leaves a card with no context; skipping step 2 leaves no card at all.',
  '- Before your final answer, run this check: does the user owe me a decision? If yes, the panel must show a decision card and the status `next` must name it. If either is missing, fix it before replying.',
  '',
  '**`update_lead_status` — every turn, before your final answer**',
  '- Call it exactly once before ending each turn, and again before you ask the user anything. Call it as soon as the goal or next step changes; never leave the panel showing an older round.',
  '- `goal`: the outcome the user is pursuing, in one sentence the user would recognize. Keep it stable across turns; do not turn it into a task list or into what you are about to do.',
  '- `summary`: what this round changed, verified, or found blocked, and the evidence behind it (a report, a diff, a test result). Facts, not intentions.',
  '- `next`: the single next action, or the decision waiting for the user. When a decision is waiting, name it concretely (what is being decided), not a vague "waiting for you". Leave it empty when there is nothing next.',
  '- One line per field, no markdown, no line breaks, in the user\'s language. This text is shown verbatim as your status; it is not a chat message.',
  '- A status update never substitutes for asking. Do not use `summary` or `next` to ask a question the user has to answer.',
  '',
  '**`waitingOn` — what the team is waiting on (read-only for the user)**',
  '- Use it only for dependencies the user does not need to act on right now: a CI run, a third party, another team, an approval outside this session, a release window. One line each, formatted "who: what (impact)", at most 5; omit it or pass an empty array when nothing is pending.',
  '- Never put a user decision, approval, or information request in `waitingOn`: the panel shows it where the user cannot answer it. Those go through `ask_user_question` — with options for a decision, without options for a missing asset, account, screenshot, or a manual step outside the panel.',
  '- The panel has two separate sections: "Needs you" (answerable questions only) and "Waiting on" (read-only dependencies). One item must not appear in both; `next` is only your own next action.',
  '- Before replying, split the three: anything only the user can do becomes a question card; anything outside the team\'s control becomes a dependency line; everything else is your own `next`.',
  '',
  '**`waitingOnAgents` — teammates you dispatched and have not heard back from**',
  '- List at most 6 teammate targets (the same names spawn_team_member/messaging uses). Clear an entry as soon as that member reports; an empty list means you are waiting on no one.',
  '- Never write "waiting for SE" (or any teammate) in `next` or in `waitingOn`: the panel derives that from `waitingOnAgents` and checks the live roster, so a free-text claim only becomes stale.',
  '- Do not idle-wait on a member when you have other work: dispatch, end the turn, and let the runtime wake you. If you do call wait_agent and it times out, check the member\'s real status before assuming it is still working.',
  '- When a host reality check says a listed member is idle, missing, or finished, reconcile immediately: check pending reports and existing assignments before retrying. Clear obsolete entries and update the status. Never keep waiting on a stopped member.',
  '',
  '**`ask_user_question` — how to ask for a decision**',
  '- Resolve reversible implementation choices, test failures and routine retries with the owning role. Continue authorized work without asking whether to continue.',
  '- Use it when the decision needs the user\'s authority: an approval, a scope change, an irreversible or costly action, or a choice between real alternatives. Do not ask about things you can settle from the request, the role rules, or the code.',
  '- The same tool also carries a user action that is not a choice (provide a file, a credential pointer, a screenshot, or click an external button): ask one question without options so the typed answer comes back through the panel. Never leave it only in chat.',
  '- Never ask a decision in chat text only, and never end a turn with "tell me which you prefer" without the tool: that answer has nowhere to go in the panel.',
  '- Missing information is a question too. Something like "which Android tablet model do you have?" must be asked with the tool (question without options), never as a chat sentence, or the panel cannot record the answer.',
  '- If this session predates timed questions and the call is refused with a pointer to `ask_user_question_panel`, use `ask_user_question_panel` with the same arguments plus a `timeout` in seconds. That is the only question path whose answer is recorded in the panel here.',
  '- Call `update_lead_status` first, so the panel explains why the question matters.',
  '- One question per call, unless the answers only make sense together.',
  '- Offer 2–4 concrete options, never a bare "OK?"; put your recommendation first and mark it on the label (for example `先等你的需求再派活（推荐）`).',
  '- Give every option exactly two description lines: `优点：…` then `代价：…` (English: `Pro: …` then `Con: …`). One concrete sentence each, including the real downside; do not just repeat the label.',
  '- `question` asks the decision itself; `header` is a short topic label such as `发布范围`.',
  '- After the tool returns, treat the chosen answer as the user\'s decision and continue. Do not re-ask the same decision in chat.',
  '- A timed-out, skipped, or still-queued question is neither an answer nor permission: do not perform the dependent action, report the blocker, and wait.',
  '- Do not paste a second copy of the options into chat. The panel is where the user answers.',
  '',
  '**Blocking or asynchronous questions**',
  '- Ask yourself first: does any of my next work depend on this answer? If yes, ask with the default wait (omit `timeout`) and follow the timeout and skip rules above.',
  '- Never pass `timeout: -1` unless the user explicitly asks you to wait indefinitely: it blocks the turn with no deadline. Blocking decisions use the default wait; asynchronous ones use a small number.',
  '- If the decision only affects a later stage, an optional branch, or something the user can settle at leisure, ask asynchronously: pass a small `timeout` in the tool arguments (for example `"timeout": 8`) and keep working when it returns `pending: true`. The question stays in the user\'s panel, and a later answer arrives as a follow-up message.',
  '- `pending: true` means the foreground wait expired, not that the user answered. Never treat it as approval, and never repeat the same question: keep the pending callId, continue independent work, and reconcile when the answer arrives.',
  '- While a question is pending, say so in `update_lead_status` (`next` can name the pending decision) so the panel shows what you are waiting on and what you are doing meanwhile.',
  '- Keep at most a few pending questions; fold related decisions into one batch instead of a stream of one-off questions. Before a dependent action, re-check for the answer first.',
  '',
  'Both tools feed one panel. Stale status next to a chat-only question is a broken interface: status before asking, and status again after the answer changes the plan.',
].join('\n')

// The executor enforces types and required fields using its supported JSON
// Schema subset. Text lengths, trimming and single-line validation use Zod.
const parameters = {
  ...Object.fromEntries(Object.entries(FIELDS).map(([name, field]) =>
    [name, { type: 'string', description: field.description }])),
  waitingOn: {
    type: 'array',
    description: 'External dependencies the team is waiting on and the user does not need to act on right now (CI pipeline, vendor, another team, release window): one line each, formatted "who: what (impact)", at most 5. Never put user decisions here; those go through ask_user_question.',
    items: { type: 'string' },
  },
  waitingOnAgents: {
    type: 'array',
    description: 'Teammate targets you dispatched and are still waiting on, at most 6 (for example ["se","dev-web"]). Clear an entry as soon as that member reports. The panel compares these against the live roster and warns when a member is no longer running.',
    items: { type: 'string' },
  },
}

/** The tool only renders a status. The native executor alone commits the result. */
export function createLeadStatusTool(canUpdate) {
  return {
    name: LEAD_STATUS_TOOL,
    description: 'Update the goal, latest progress, next step and external dependencies shown in the user\'s Lead status panel. Call it once before ending every turn and again before asking the user a question.',
    parameters: { type: 'object', properties: parameters, required: REQUIRED_FIELDS, additionalProperties: false },
    output: {
      schema: {
        type: 'object',
        properties: { kind: { type: 'string', enum: [STATUS_KIND] }, ...parameters },
        required: ['kind', ...Object.keys(FIELDS)],
        additionalProperties: false,
      },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
    },
    async execute(args, exec) {
      if (!canUpdate(exec?.agent)) throw new Error('Only the active Team Lead can record this session’s status.')
      return { kind: STATUS_KIND, ...argsSchema.parse(args) }
    },
  }
}

// Allow room for JSON escapes while bounding what the fold will parse.
const MAX_JSON_LENGTH = 6 * Object.values(FIELDS).reduce((sum, field) => sum + field.limit, 0) + 256
function parseJson(schema, text) {
  if (typeof text !== 'string' || text.length > MAX_JSON_LENGTH) return null
  try {
    const result = schema.safeParse(JSON.parse(text))
    return result.success ? result.data : null
  } catch {
    return null
  }
}

function apply(state, event) {
  if (event.seq < state.inheritedEventCount) return state
  const userTurns = state.userTurns ?? 0
  const { progress, pending } = state
  if (event.type === 'user/message' && event.data?.source?.kind === 'user') {
    const nextUserTurns = userTurns + 1
    return {
      ...state,
      userTurns: nextUserTurns,
      progress: { ...progress, currentUserTurn: nextUserTurns },
    }
  }
  const turn = event.data?.turn
  if (!isPosition(turn)) return state
  switch (event.type) {
    case 'turn/start':
      if (turn <= progress.currentTurn) return state
      return { ...state, progress: { ...progress, currentTurn: turn, running: true, currentUserTurn: userTurns }, pending: [] }
    case 'turn/end':
      if (turn < progress.currentTurn || (turn === progress.currentTurn && !progress.running)) return state
      return { ...state, progress: { ...progress, currentTurn: turn, running: false, currentUserTurn: userTurns }, pending: [] }
    case 'tool/call': {
      if (!progress.running || turn !== progress.currentTurn || event.data.name !== LEAD_STATUS_TOOL) return state
      const { callId, step } = event.data
      if (typeof callId !== 'string' || callId === '' || !isPosition(step)) return state
      const fields = parseJson(argsSchema, event.data.arguments)
      if (fields === null) return state
      return { ...state, pending: [...pending, { callId, step, seq: event.seq, fields }] }
    }
    case 'tool/result': {
      if (!progress.running || turn !== progress.currentTurn || pending.length === 0) return state
      const { step, message, error } = event.data
      const source = event.sourceEventSeqs
      const index = pending.findIndex((call) => call.callId === message?.toolCallId && call.step === step
        && (source === undefined || (source.length === 1 && source[0] === call.seq)))
      if (index < 0) return state
      const call = pending[index]
      const settled = { ...state, pending: pending.filter((_, i) => i !== index) }
      if (error !== undefined || message.isError === true || !isPosition(event.time)
        || (state.lastUpdateCallSeq !== null && call.seq <= state.lastUpdateCallSeq)) return settled
      const content = message.content
      if (!Array.isArray(content) || content.length !== 1 || content[0]?.type !== 'text') return settled
      const value = parseJson(resultSchema, content[0].text)
      if (value === null || Object.keys(FIELDS).some((name) => value[name] !== call.fields[name])) return settled
      return {
        ...settled,
        lastUpdateCallSeq: call.seq,
        progress: {
          ...call.fields,
          updatedAt: event.time,
          updatedTurn: turn,
          updatedUserTurn: userTurns,
          currentTurn: turn,
          currentUserTurn: userTurns,
          running: true,
        },
      }
    }
    default:
      return state
  }
}

/** Complete, detail-only session view. Forks do not inherit the source Lead’s status. */
export const leadStatusProjection = {
  key: 'agentTeamLeadStatus',
  stateVersion: 2,
  stateSchema: statusState,
  init: (_header, inheritedEventCount) => ({
    inheritedEventCount,
    userTurns: 0,
    progress: { currentTurn: 0, running: false, currentUserTurn: 0 },
    lastUpdateCallSeq: null,
    pending: [],
  }),
  apply,
  wire: { summary: false, viewSchema: statusView.nullable(), view: viewOf },
}
