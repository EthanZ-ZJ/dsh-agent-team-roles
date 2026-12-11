import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createLeadStatusTool,
  LEAD_STATUS_TOOL,
  leadStatusProjection,
  leadStatusPrompt,
  leadStatusReminder,
} from '../src/lead-status.js'

const lead = { id: 'root-session' }

function turnStart(seq, turn) {
  return { type: 'turn/start', seq, time: 1000 + seq, data: { turn } }
}

function turnEnd(seq, turn) {
  return { type: 'turn/end', seq, time: 1000 + seq, data: { turn } }
}

function statusCall(seq, turn, step, callId, args) {
  return {
    type: 'tool/call',
    seq,
    time: 1000 + seq,
    data: { turn, step, callId, name: LEAD_STATUS_TOOL, arguments: JSON.stringify(args) },
  }
}

function statusResult(seq, callSeq, turn, step, callId, value, options = {}) {
  return {
    type: 'tool/result',
    seq,
    time: 2000 + seq,
    sourceEventSeqs: [callSeq],
    data: {
      turn,
      step,
      ...(options.error === undefined ? {} : { error: options.error }),
      message: {
        toolCallId: callId,
        isError: options.isError === true,
        content: typeof value === 'string'
          ? [{ type: 'text', text: value }]
          : [{ type: 'text', text: JSON.stringify(value) }],
      },
    },
  }
}

function view(state) {
  return leadStatusProjection.wire.view(state)
}

function fold(events, inherited = 0) {
  let state = leadStatusProjection.init({}, inherited)
  for (const event of events) state = leadStatusProjection.apply(state, event)
  return state
}

test('the guidance teaches both panel tools and the tradeoff format', () => {
  assert.match(leadStatusPrompt, /update_lead_status/)
  assert.match(leadStatusPrompt, /before ending (each|every) turn/)
  assert.match(leadStatusPrompt, /ask_user_question/)
  assert.match(leadStatusPrompt, /优点：/)
  assert.match(leadStatusPrompt, /代价：/)
  assert.match(leadStatusPrompt, /Pro: /)
  assert.match(leadStatusPrompt, /Con: /)
  assert.match(leadStatusPrompt, /timed-out/)
  assert.match(leadStatusPrompt, /nor permission/)
  assert.match(leadStatusPrompt, /timeout/)
  assert.match(leadStatusPrompt, /pending: true/)
  assert.match(leadStatusPrompt, /asynchronous/i)
  assert.match(leadStatusPrompt, /timeout: -1/)
  assert.match(leadStatusPrompt, /never reaches the panel/)
  assert.match(leadStatusPrompt, /decision card/)
})

function userMessage(seq, turn) {
  return {
    type: 'user/message',
    seq,
    time: 1500 + seq,
    data: { turn, source: { kind: 'user' }, content: [{ type: 'text', text: 'go on' }] },
  }
}

test('internal dispatch turns do not age the status; only user rounds do', () => {
  const args = { goal: 'Ship it', summary: 'Done one round.', next: '' }
  let state = fold([
    turnStart(1, 1),
    userMessage(2, 1),
    statusCall(3, 1, 1, 'call-1', args),
    statusResult(4, 3, 1, 1, 'call-1', { kind: 'agent-team-lead-status', ...args }),
    turnEnd(5, 1),
    turnStart(6, 2),
    turnEnd(7, 2),
    turnStart(8, 3),
    turnEnd(9, 3),
  ])
  assert.equal(view(state).updatedUserTurn, 1)
  assert.equal(view(state).currentUserTurn, 1)
  assert.equal(leadStatusReminder(view(state)), '')

  state = leadStatusProjection.apply(state, userMessage(10, 4))
  assert.equal(view(state).currentUserTurn, 2)
  assert.equal(view(state).updatedUserTurn, 1)
  assert.match(leadStatusReminder(view(state)), /round 2 has no status update yet/)
})

test('assumed teammate targets are validated and folded for the roster check', async () => {
  const tool = createLeadStatusTool((caller) => caller === lead)
  const value = await tool.execute({
    goal: 'Ship',
    summary: 'Wiring done.',
    next: 'Wait for reports.',
    waitingOnAgents: ['se', 'dev-2'],
  }, { agent: lead })
  assert.deepEqual(value.waitingOnAgents, ['se', 'dev-2'])
  await assert.rejects(tool.execute({ goal: 'x', summary: 'y', waitingOnAgents: ['SE'] }, { agent: lead }))
  // More than six targets is trimmed rather than refused: losing a status
  // update to a list length is worse than reporting the first six.
  const trimmedAgents = await tool.execute({
    goal: 'x', summary: 'y', waitingOnAgents: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'],
  }, { agent: lead })
  assert.deepEqual(trimmedAgents.waitingOnAgents, ['a', 'b', 'c', 'd', 'e', 'f'])

  const args = { goal: 'Ship it', summary: 'Dispatched.', next: 'Wait for reports.', waitingOnAgents: ['se'] }
  const state = fold([
    turnStart(1, 1),
    statusCall(2, 1, 1, 'call-1', args),
    statusResult(3, 2, 1, 1, 'call-1', { kind: 'agent-team-lead-status', ...args }),
  ])
  assert.deepEqual(view(state).waitingOnAgents, ['se'])
})

test('a stale turn gets a prompt reminder until the status commits', () => {
  assert.match(leadStatusReminder({ currentTurn: 4, updatedTurn: 3 }), /turn 4 has no status update yet/)
  assert.equal(leadStatusReminder({ currentTurn: 4, updatedTurn: 4 }), '')
  assert.equal(leadStatusReminder({ currentTurn: 4 }), '')
  assert.equal(leadStatusReminder(null), '')
})

test('the status tool records a bounded plain-text update for the active Lead', async () => {
  const tool = createLeadStatusTool((caller) => caller === lead)
  assert.equal(tool.name, LEAD_STATUS_TOOL)
  const value = await tool.execute({
    goal: 'Ship the review panel',
    summary: 'Panel wiring is in place.',
    next: 'Ask about the rollout choice.',
  }, { agent: lead })
  assert.equal(value.kind, 'agent-team-lead-status')
  assert.equal(value.goal, 'Ship the review panel')
  assert.equal(value.next, 'Ask about the rollout choice.')
  await assert.rejects(tool.execute({ goal: 'x', summary: 'y', next: '' }, { agent: { id: 'other' } }))
  await assert.rejects(tool.execute({ goal: '', summary: 'y', next: '' }, { agent: lead }))
  // A multi-line goal is folded into one line, not rejected.
  const folded = await tool.execute({ goal: 'x\ny', summary: 'y', next: '' }, { agent: lead })
  assert.equal(folded.goal, 'x y')
})

test('a committed update becomes the session view for the current turn', () => {
  const args = { goal: 'Ship it', summary: 'Wired the panel.', next: 'Review the options.' }
  const state = fold([
    turnStart(1, 2),
    statusCall(2, 2, 3, 'call-1', args),
    statusResult(3, 2, 2, 3, 'call-1', { kind: 'agent-team-lead-status', ...args }),
  ])
  const status = view(state)
  assert.deepEqual({
    goal: status.goal,
    summary: status.summary,
    next: status.next,
    updatedTurn: status.updatedTurn,
    running: status.running,
  }, {
    goal: 'Ship it',
    summary: 'Wired the panel.',
    next: 'Review the options.',
    updatedTurn: 2,
    running: true,
  })
  const ended = leadStatusProjection.apply(state, turnEnd(4, 2))
  assert.equal(view(ended).running, false)
  assert.equal(view(ended).goal, 'Ship it')
})

test('external dependencies are bounded single-line strings', async () => {
  const tool = createLeadStatusTool((caller) => caller === lead)
  const value = await tool.execute({
    goal: 'Ship',
    summary: 'Wiring done.',
    next: 'Ask about rollout.',
    waitingOn: ['CI: pipeline run (blocks release)', 'Vendor: certificate (blocks HTTPS)'],
  }, { agent: lead })
  assert.deepEqual(value.waitingOn, ['CI: pipeline run (blocks release)', 'Vendor: certificate (blocks HTTPS)'])
  // Flattened, not rejected: a wrapped dependency line is normal input.
  const flattened = await tool.execute({ goal: 'x', summary: 'y', waitingOn: ['a\nb'] }, { agent: lead })
  assert.deepEqual(flattened.waitingOn, ['a b'])
  // Eight entries are kept; the ninth is dropped.
  const trimmedWaiting = await tool.execute({
    goal: 'x', summary: 'y', waitingOn: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
  }, { agent: lead })
  assert.equal(trimmedWaiting.waitingOn.length, 8)
})

test('a committed status view carries waitingOn for the panel', () => {
  const args = { goal: 'Ship it', summary: 'Wired the panel.', next: 'Review.', waitingOn: ['CI: pipeline (release blocked)'] }
  const state = fold([
    turnStart(1, 1),
    statusCall(2, 1, 1, 'call-1', args),
    statusResult(3, 2, 1, 1, 'call-1', { kind: 'agent-team-lead-status', ...args }),
  ])
  assert.deepEqual(view(state).waitingOn, ['CI: pipeline (release blocked)'])
})

test('an older committed result without waitingOn still parses', () => {
  const args = { goal: 'Ship it', summary: 'Wired the panel.', next: '' }
  const state = fold([
    turnStart(1, 1),
    statusCall(2, 1, 1, 'call-1', args),
    statusResult(3, 2, 1, 1, 'call-1', { kind: 'agent-team-lead-status', ...args }),
  ])
  assert.deepEqual(view(state).waitingOn, [])
})

test('a fabricated or mismatched result never becomes the view', () => {
  const args = { goal: 'Ship it', summary: 'Wired the panel.', next: '' }
  const forged = fold([
    turnStart(1, 1),
    statusCall(2, 1, 1, 'call-1', args),
    statusResult(3, 2, 1, 1, 'call-1', { kind: 'agent-team-lead-status', goal: 'Other', summary: 'x', next: '' }),
  ])
  assert.equal(view(forged), null)
  const failed = fold([
    turnStart(1, 1),
    statusCall(2, 1, 1, 'call-1', args),
    statusResult(3, 2, 1, 1, 'call-1', { kind: 'agent-team-lead-status', ...args }, { isError: true }),
  ])
  assert.equal(view(failed), null)
  const plain = fold([
    turnStart(1, 1),
    statusCall(2, 1, 1, 'call-1', args),
    statusResult(3, 2, 1, 1, 'call-1', 'not json'),
  ])
  assert.equal(view(plain), null)
})

test('an older call cannot overwrite a newer committed status', () => {
  const first = { goal: 'First', summary: 'One.', next: '' }
  const second = { goal: 'Second', summary: 'Two.', next: '' }
  const state = fold([
    turnStart(1, 1),
    statusCall(2, 1, 1, 'call-1', first),
    statusResult(3, 2, 1, 1, 'call-1', { kind: 'agent-team-lead-status', ...first }),
    statusCall(4, 1, 2, 'call-2', second),
    statusResult(5, 4, 1, 2, 'call-2', { kind: 'agent-team-lead-status', ...second }),
  ])
  const stale = leadStatusProjection.apply(state, statusResult(6, 2, 1, 1, 'call-1', { kind: 'agent-team-lead-status', ...first }))
  assert.equal(view(stale).goal, 'Second')
})

test('fork-inherited events and other turns do not seed or update the view', () => {
  const inherited = fold([
    turnStart(1, 1),
    statusCall(2, 1, 1, 'call-1', { goal: 'Parent', summary: 'Parent.', next: '' }),
    statusResult(3, 2, 1, 1, 'call-1', { kind: 'agent-team-lead-status', goal: 'Parent', summary: 'Parent.', next: '' }),
  ], 4)
  assert.equal(view(inherited), null)
  const otherTurn = fold([
    statusCall(1, 1, 1, 'call-1', { goal: 'x', summary: 'y', next: '' }),
    statusResult(2, 1, 1, 1, 'call-1', { kind: 'agent-team-lead-status', goal: 'x', summary: 'y', next: '' }),
  ])
  assert.equal(view(otherTurn), null)
})

test('over-long text is clamped instead of failing the call', async () => {
  const lead = { id: 'lead' }
  const tool = createLeadStatusTool((caller) => caller === lead)
  const value = await tool.execute({
    goal: 'g'.repeat(2000),
    summary: 'x'.repeat(5000),
    next: 'n'.repeat(2000),
  }, { agent: lead })
  assert.equal(value.goal.length, 400, 'goal clamps to its limit')
  assert.equal(value.summary.length, 1200, 'summary clamps to its limit')
  assert.equal(value.next.length, 400, 'next clamps to its limit')
  assert.ok(value.summary.endsWith('…'), 'a clamped value is marked with an ellipsis')
})

test('a realistic 400-character report is stored whole', async () => {
  const lead = { id: 'lead' }
  const tool = createLeadStatusTool((caller) => caller === lead)
  const report = 'PH 完成 demo 侧 B1+B2 与按钮规格统一，并加规格注释禁止并存；已派 TSE 复跑并逐项核验；DEV 正在收尾。'
  const value = await tool.execute({ goal: 'Ship the demo', summary: report, next: 'Wait for TSE' }, { agent: lead })
  assert.equal(value.summary, report, 'a report under the limit is untouched')
  assert.equal(value.summary.endsWith('…'), false)
})
