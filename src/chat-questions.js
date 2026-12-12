/**
 * Detect a Lead reply that asks the user something in chat instead of through
 * the question tool.
 *
 * A chat question has no card, so the answer cannot be recorded in the panel.
 * The host watches for that shape and asks the Lead once per turn to re-ask it
 * with `ask_user_question_panel`, which turns the same sentence into an
 * answerable card.
 */

const FENCE = /```[\s\S]*?```/g

/** Text blocks of one assistant message event. */
function messageText(event) {
  // `assistant/message` carries the assembled message under data.message.
  const content = event?.data?.message?.content ?? event?.data?.content
  if (!Array.isArray(content)) return ''
  return content
    .filter((block) => block?.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text)
    .join('\n')
}

/** The most recent assistant text in one session event window, or ''. */
export function lastAssistantText(events) {
  if (!Array.isArray(events)) return ''
  for (let index = events.length - 1; index >= 0; index -= 1) {
    const event = events[index]
    if (event?.type === 'assistant/message') {
      const text = messageText(event)
      if (text.trim() !== '') return text
    }
  }
  return ''
}

/** Whether that text asks the user a question outside code fences. */
export function asksUserInChat(text) {
  if (typeof text !== 'string') return false
  const plain = text.replace(FENCE, ' ').replace(/`[^`]*`|「[^」]*」|“[^”]*”/gu, ' ').trim().split(/[。！!\n]/u).at(-1)
  if (!/[?？]$/u.test(plain)) return false
  return /(你|您|请|是否|哪|什么|多少|要不要|需不需要|确认|which|what|you|confirm|need)/iu.test(plain)
}

/** Turn number of the newest completed turn in one event window, or null. */
export function newestCompletedTurn(events) {
  if (!Array.isArray(events)) return null
  for (let index = events.length - 1; index >= 0; index -= 1) {
    const event = events[index]
    if (event?.type === 'turn/end') {
      const turn = event.data?.turn
      if (Number.isSafeInteger(turn) && turn >= 0) return turn
    }
  }
  return null
}

/**
 * The correction sent to a Lead that asked in chat without a card.
 *
 * @param text - the offending assistant text.
 * @returns one short host-note message.
 */
export function chatQuestionNudge(text) {
  const quoted = String(text).replace(/\s+/g, ' ').trim().slice(0, 240)
  return 'Host note: your last reply asked the user a question in chat text '
    + `("${quoted}"), but no question card was opened, so the panel cannot record the answer. `
    + 'Re-ask that question now with ask_user_question_panel: use options when it is a decision, '
    + 'and a question without options when it is missing information (for example a device model). '
    + 'Then end your turn and wait for the answer.'
}
