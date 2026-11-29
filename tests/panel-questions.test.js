import test from 'node:test'
import assert from 'node:assert/strict'
import {
  asksWithTimeout,
  createPanelQuestionTool,
  PANEL_QUESTION_TOOL,
  panelAnswerMessage,
  panelQuestionProjection,
  parsePanelAnswer,
} from '../src/panel-questions.js'

const call = (seq, callId) => ({
  type: 'tool/call',
  seq,
  time: 1000 + seq,
  data: {
    turn: 1,
    callId,
    name: PANEL_QUESTION_TOOL,
    arguments: JSON.stringify({
      questions: [{
        id: 'q1',
        question: 'Which rollout?',
        header: 'Rollout',
        options: [{ label: 'All', description: 'Pro: fast.\nCon: wide.' }],
        multi_select: true,
      }],
    }),
  },
})

const result = (seq, callId, value, options = {}) => ({
  type: 'tool/result',
  seq,
  time: 2000 + seq,
  data: {
    message: {
      toolCallId: callId,
      isError: options.isError === true,
      content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }],
    },
    ...(options.error === undefined ? {} : { error: options.error }),
  },
})

const reply = (seq, callId, answers) => ({
  type: 'user/message',
  seq,
  time: 3000 + seq,
  data: {
    source: { kind: 'user-question-reply', callId },
    content: [{ type: 'text', text: JSON.stringify({ answers }) }],
  },
})

function fold(events, inherited = 0) {
  let state = panelQuestionProjection.init({}, inherited)
  for (const event of events) state = panelQuestionProjection.apply(state, event)
  return state
}

const view = (state) => panelQuestionProjection.wire.view(state)

test('a compatibility question stays open, continues after pending, then settles', () => {
  let state = fold([call(1, 'c1')])
  assert.deepEqual(view(state).active[0], {
    callId: 'c1',
    state: 'open',
    questions: [{
      id: 'q1',
      question: 'Which rollout?',
      header: 'Rollout',
      options: [{ label: 'All', description: 'Pro: fast.\nCon: wide.' }],
      multiSelect: true,
    }],
  })

  state = panelQuestionProjection.apply(state, result(2, 'c1', { pending: true, callId: 'c1' }))
  assert.equal(view(state).active[0].state, 'continued')

  state = panelQuestionProjection.apply(state, reply(3, 'c1', [{ id: 'q1', selected: ['All'] }]))
  assert.deepEqual(view(state).active, [])
  assert.deepEqual(view(state).settled, [{ callId: 'c1', answers: [{ id: 'q1', selected: ['All'] }] }])
})

test('an answered result settles the call, and a failed call is dropped', () => {
  let state = fold([call(1, 'c1'), result(2, 'c1', { answers: [{ id: 'q1', selected: ['All'], custom: 'note' }] })])
  assert.deepEqual(view(state).settled, [{ callId: 'c1', answers: [{ id: 'q1', selected: ['All'], custom: 'note' }] }])

  state = fold([call(1, 'c1'), result(2, 'c1', 'failed', { isError: true })])
  assert.deepEqual(view(state).active, [])
  assert.deepEqual(view(state).settled, [])
})

test('the compatibility tool maps arguments onto the timed service', async () => {
  const calls = []
  const ctx = {
    get: (name) => (name === 'userQuestions' ? {
      async askTimed(request, callId, timeoutMs) {
        calls.push({ request, callId, timeoutMs })
        return { pending: true, callId }
      },
    } : undefined),
  }
  const tool = createPanelQuestionTool({ ctx })
  assert.equal(tool.name, 'ask_user_question_panel')
  assert.equal(asksWithTimeout(tool), true)
  const signal = new AbortController().signal
  const value = await tool.execute({
    questions: [{ id: 'q1', question: 'Which?', multi_select: true, options: [{ label: 'A' }] }],
    timeout: 5,
  }, { agent: { id: 'lead' }, signal, callId: 'c1' })
  assert.equal(value.pending, true)
  assert.equal(calls[0].callId, 'c1')
  assert.equal(calls[0].timeoutMs, 5000)
  assert.equal(calls[0].request.agent.id, 'lead')
  assert.deepEqual(calls[0].request.questions, [{ id: 'q1', question: 'Which?', options: [{ label: 'A' }], multiSelect: true }])
})

test('a late panel answer is validated and becomes a user-question-reply message', () => {
  const parsed = parsePanelAnswer({
    rootId: 'session-1',
    callId: 'call-9',
    answers: [{ id: 'q1', selected: ['A'], custom: 'note' }],
  })
  assert.deepEqual(parsed, {
    rootId: 'session-1',
    callId: 'call-9',
    answers: [{ id: 'q1', selected: ['A'], custom: 'note' }],
  })
  assert.equal(parsePanelAnswer({ callId: 'x', answers: [] }).error, 'rootId is required')
  assert.equal(parsePanelAnswer({ rootId: 's', answers: [{ id: 'q', selected: [] }] }).error, 'callId is required')
  assert.equal(parsePanelAnswer({ rootId: 's', callId: 'c', answers: [] }).error, 'answers must be a non-empty array')
  assert.equal(parsePanelAnswer({ rootId: 's', callId: 'c', answers: [{ id: 'q', selected: 'A' }] }).error, 'each answer needs a selected array')

  const message = panelAnswerMessage({
    callId: 'call-9',
    questions: [{ id: 'q1', question: 'Which?' }],
    answers: [{ id: 'q1', selected: ['A'] }],
    id: 'message-1',
  })
  assert.equal(message.role, 'user')
  assert.equal(message.id, 'message-1')
  assert.deepEqual(message.source, { kind: 'user-question-reply', callId: 'call-9' })
  const payload = JSON.parse(message.content[0].text)
  assert.equal(payload.kind, 'answer_to_pending_question')
  assert.equal(payload.callId, 'call-9')
  assert.deepEqual(payload.answers, [{ id: 'q1', selected: ['A'] }])
})

test('an in-time answer comes back in the model-facing shape', async () => {
  const ctx = {
    get: (name) => (name === 'userQuestions' ? {
      async askTimed() {
        return { answers: [{ id: 'q1', selected: ['A'], custom: 'because' }] }
      },
    } : undefined),
  }
  const tool = createPanelQuestionTool({ ctx })
  const value = await tool.execute({ questions: [{ id: 'q1', question: 'Which?' }] }, { callId: 'c1' })
  assert.deepEqual(value, { answers: [{ id: 'q1', selected: ['A'], custom: 'because' }] })
})
