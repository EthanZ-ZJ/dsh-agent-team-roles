import test from 'node:test'
import assert from 'node:assert/strict'
import {
  asksUserInChat,
  chatQuestionNudge,
  lastAssistantText,
  newestCompletedTurn,
} from '../src/chat-questions.js'

const assistant = (seq, turn, text) => ({
  type: 'assistant/message',
  seq,
  data: { turn, message: { content: [{ type: 'text', text }] } },
})
const turnEnd = (seq, turn) => ({ type: 'turn/end', seq, data: { turn } })

test('a chat question is text that asks the user something', () => {
  assert.equal(asksUserInChat('唯一卡着的问题：Android 平板型号是什么？'), true)
  assert.equal(asksUserInChat('Which tablet model do you have?'), true)
  assert.equal(asksUserInChat('是否需要我继续？'), true)
  assert.equal(asksUserInChat('Done. Tests pass.'), false)
  assert.equal(asksUserInChat('```\n// what?\n```'), false)
})

test('the newest assistant text and completed turn are read from the window', () => {
  const events = [
    assistant(1, 1, 'first'),
    turnEnd(2, 1),
    assistant(3, 2, 'second'),
    turnEnd(4, 2),
  ]
  assert.equal(lastAssistantText(events), 'second')
  assert.equal(newestCompletedTurn(events), 2)
  assert.equal(lastAssistantText([]), '')
  assert.equal(newestCompletedTurn([]), null)
})

test('the nudge quotes the question and names the replacement tool', () => {
  const text = chatQuestionNudge('Android 平板型号是什么？')
  assert.match(text, /no question card was opened/)
  assert.match(text, /ask_user_question_panel/)
  assert.match(text, /Android 平板型号是什么？/)
})
