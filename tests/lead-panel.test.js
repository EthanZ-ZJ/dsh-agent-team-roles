import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const bundle = readFileSync(new URL('../client.js', import.meta.url), 'utf8')

/** Minimal hook runtime plus in-place function-component rendering. */
function renderer() {
  const instances = new Map()
  let current, index, effects, visited, nodes
  let dirty = true
  const hook = () => current[index++] ??= {}
  const changed = (a, b) => !a || !b || a.length !== b.length || a.some((v, i) => !Object.is(v, b[i]))
  const React = {
    Fragment: Symbol('Fragment'),
    createElement: (type, props, ...children) => ({ type, props: props ?? {}, children: children.flat(Infinity) }),
    useState(initial) {
      const slot = hook()
      if (!('value' in slot)) slot.value = typeof initial === 'function' ? initial() : initial
      return [slot.value, next => {
        const value = typeof next === 'function' ? next(slot.value) : next
        if (!Object.is(value, slot.value)) { slot.value = value; dirty = true }
      }]
    },
    useRef(initial) { return hook().ref ??= { current: initial } },
    useEffect(run, deps) {
      const slot = hook()
      if (changed(slot.deps, deps)) {
        slot.deps = deps
        effects.push(() => { slot.cleanup?.(); slot.cleanup = run() })
      }
    },
  }
  const cleanup = slots => slots.forEach(slot => slot.cleanup?.())
  function render(node, path) {
    if (typeof node !== 'object' || node === null) return
    if (typeof node.type === 'function') {
      let instance = instances.get(path)
      if (instance?.type !== node.type) {
        if (instance) cleanup(instance.slots)
        instance = { type: node.type, slots: [] }
        instances.set(path, instance)
      }
      visited.add(path)
      current = instance.slots; index = 0
      render(node.type(node.props), path + '/render')
    } else {
      nodes.push(node)
      node.children.forEach((child, i) => render(child, path + '/' + (child?.props?.key ?? i)))
    }
  }
  return {
    React,
    get nodes() { return nodes },
    async settle(component, props) {
      for (let n = 0; n < 20; n++) {
        dirty = false; nodes = []; effects = []; visited = new Set()
        render(React.createElement(component, props), 'root')
        for (const [path, instance] of instances) if (!visited.has(path)) {
          cleanup(instance.slots); instances.delete(path)
        }
        effects.forEach(effect => effect())
        await new Promise(resolve => setImmediate(resolve))
        if (!dirty) return
      }
      assert.fail('panel did not settle')
    },
  }
}

function textOf(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  return (node.children ?? []).map(textOf).join('')
}

async function mount({ fetchRoster } = {}) {
  const view = renderer()
  const tabTypes = []
  const bodies = []
  const openTabs = []
  const composers = []
  let english = {}
  let plugin
  const slots = {
    inject: (_owner, run) => run(),
    register: (definition, component) => {
      if (definition.name === 'conversation.input.left') composers.push(component)
      if (definition.name === 'sidebar.right.pane.tab') bodies.push({ definition, component })
      return () => {}
    },
  }
  const ctx = {
    effect: run => run(),
    locale: { bind: () => key => english[key] ?? key, register: (_ns, dict) => { english = dict.en } },
    slots,
    remote: { settings: { describe: async () => ({ ok: true, value: { namespaces: [] } }) }, commands: { execute: async () => ({ ok: true, value: { result: { kind: 'text' } } }) } },
    sessions: { refreshProjections: async () => {} },
    inject: (deps, run) => {
      run({
        slots,
        sidebarRightTabs: { register: definition => { tabTypes.push(definition); return () => {} } },
        remote: ctx.remote,
      })
      return { dispose: () => {} }
    },
    sidebarRight: { openTab: kind => openTabs.push(kind), mounted: { getSnapshot: () => 'root' } },
  }
  let poll
  const window = {
    setInterval: (run, ms) => { if (ms === 3000) poll = run; return 0 },
    setTimeout: () => 0, clearInterval() {}, clearTimeout() {},
    innerHeight: 800, innerWidth: 1200, addEventListener() {}, removeEventListener() {},
    __ModuleLoader__: {
      load({ factory }) { plugin = factory(name => name === 'react' ? view.React : { createPortal: node => node }) },
    },
  }
  const doc = { body: {}, addEventListener() {}, removeEventListener() {} }
  const roster = { members: [] }
  const answerRequests = []
  const fetchStub = async (url, options) => {
    if (typeof url === 'string' && url.startsWith('/agent-team-roles/roster')) {
      if (fetchRoster) return fetchRoster(url)
      return { ok: true, json: async () => ({ ...roster }) }
    }
    if (url === '/agent-team-roles/answer-panel-question') {
      answerRequests.push(JSON.parse(options.body))
      return { ok: true, json: async () => ({ ok: true, queued: true }) }
    }
    return { ok: false, json: async () => ({}) }
  }
  vm.runInNewContext(bundle, { window, document: doc, fetch: fetchStub })
  plugin.apply(ctx)
  return { view, plugin, tabTypes, bodies, openTabs, composers, ctx, roster, poll: () => poll(), answerRequests, english: () => english }
}

const statusView = {
  goal: 'Ship the review panel',
  summary: 'Wired the panel and its tests.',
  next: 'Review the rollout options.',
  updatedAt: 1700000000000,
  updatedTurn: 4,
  currentTurn: 4,
  running: true,
}

const decisionRow = {
  callId: 'call-1',
  state: 'open',
  questions: [{
    id: 'rollout',
    question: 'How should we roll this out?',
    options: [
      { label: 'All users', description: 'Pro: Fast feedback.\nCon: Wider blast radius.' },
      { label: 'Small group', description: '优点：风险更低。\n代价：反馈更慢。' },
    ],
  }],
}

function bodyProps(overrides = {}) {
  const values = { agentTeamLeadStatus: statusView, agentPreset: 'team-lead', userQuestions: { active: [], settled: [] }, inbox: {}, goal: null }
  return {
    sessionId: 'root',
    useProjection: (key, selector) => selector(values[key]),
    useSessions: selector => selector({ byId: { root: { running: true } } }),
    useSessionStatus: selector => selector(new Map([['root', { pendingInteraction: overrides.carrier }]])),
    useAccess: () => true,
    ...overrides.props,
  }
}

test('the bundle registers a Lead-status tab type and its body seat', async () => {
  const panel = await mount()
  assert.equal(panel.tabTypes.length, 1)
  assert.equal(panel.tabTypes[0].id, 'dsh-agent-team-roles/team-lead-status')
  assert.equal(panel.tabTypes[0].kind, 'team-lead-status')
  assert.equal(panel.tabTypes[0].title(), 'Lead status')
  assert.equal(panel.bodies.length, 1)
  assert.equal(panel.tabTypes[0].guide[0].id, 'lead-status')
  assert.equal(typeof panel.tabTypes[0].guide[0].icon, 'function', 'the guide card ships an icon')
  await panel.view.settle(panel.tabTypes[0].guide[0].icon, { size: 20 })
  const glyph = panel.view.nodes.find(node => node.type === 'svg')
  assert.ok(glyph, 'the guide glyph renders an svg')
  assert.equal(glyph.props.stroke, '#8b5cf6')
  assert.ok(panel.view.nodes.some(node => node.type === 'rect'), 'the glyph is a clipboard, not the old gauge')
  assert.equal(panel.bodies[0].definition.key, 'dsh-agent-team-roles/team-lead-status')
})

test('the launcher renders only for Team Lead sessions and opens the tab', async () => {
  const panel = await mount()
  assert.equal(panel.composers.length, 1)
  const props = { sessionId: 'root', useSessions: select => select({ byId: { root: { projectionValues: { agentPreset: 'team-lead' } } } }) }
  await panel.view.settle(panel.composers[0], props)
  const launcher = panel.view.nodes.find(node => node.type === 'button' && textOf(node) === 'Lead status')
  assert.ok(launcher, 'Lead status launcher is rendered')
  await launcher.props.onClick({})
  assert.deepEqual(panel.openTabs, ['team-lead-status'])
  const standard = { sessionId: 'root', useSessions: select => select({ byId: { root: { projectionValues: { agentPreset: 'standard' } } } }) }
  await panel.view.settle(panel.composers[0], standard)
  assert.equal(panel.view.nodes.some(node => textOf(node) === 'Lead status'), false)
})

test('the panel shows the current goal and progress', async () => {
  const panel = await mount()
  const Body = panel.bodies[0].component
  await panel.view.settle(Body, bodyProps())
  const text = panel.view.nodes.map(textOf).join(' ')
  assert.match(text, /Ship the review panel/)
  assert.match(text, /Wired the panel and its tests\./)
  assert.match(text, /Review the rollout options\./)
  assert.match(text, /Updated this turn/)
  assert.match(text, /Nothing needs you right now\./)
  const style = panel.view.nodes.find(node => node.type === 'style')
  assert.ok(style, 'panel ships its own style block')
  assert.match(textOf(style), /overflow-y:auto/)
  assert.match(textOf(style), /height:100%/)
  assert.doesNotMatch(textOf(style), /\\n\s*\.atr-tm-/, 'member rules must be separated by actual newlines')
  assert.match(textOf(style), /\n\.atr-tm-list\s*\{\s*display:grid/)
  assert.match(textOf(style), /@container lead-pane/)
})

test('a decision keeps its tradeoff and sends the reviewed batch through the native carrier', async () => {
  const panel = await mount()
  const Body = panel.bodies[0].component
  const answered = []
  const carrier = {
    kind: 'question',
    sessionId: 'root',
    callId: 'call-1',
    snapshot: () => ({ state: 'open', waitState: 'counting', channel: 'waterfall', closed: false }),
    answer: async batch => { answered.push(batch) },
  }
  const props = bodyProps({ carrier })
  props.useProjection = (key, selector) => selector(key === 'userQuestions' ? { active: [decisionRow], settled: [] } : { goal: null, agentPreset: 'team-lead', inbox: {} }[key])
  await panel.view.settle(Body, props)
  let text = panel.view.nodes.map(textOf).join(' ')
  assert.match(text, /How should we roll this out\?/)
  assert.match(text, /All users/)
  assert.match(text, /Fast feedback\./)
  assert.match(text, /Wider blast radius\./)
  assert.match(text, /风险更低/)

  const button = matcher => panel.view.nodes.find(node => node.type === 'button' && matcher.test(textOf(node)))
  const option = button(/All users/)
  await option.props.onClick({})
  await panel.view.settle(Body, props)
  const review = button(/Review answers/)
  assert.equal(review.props.disabled, false)
  await review.props.onClick({})
  await panel.view.settle(Body, props)
  const confirm = button(/Confirm and send/)
  assert.ok(confirm, 'confirm step is shown')
  await confirm.props.onClick({})
  await panel.view.settle(Body, props)
  assert.deepEqual(JSON.parse(JSON.stringify(answered)), [{ answers: [{ id: 'rollout', selected: ['All users'] }] }])
  text = panel.view.nodes.map(textOf).join(' ')
  assert.match(text, /Answer sent/)
})

test('an explicit skip and a custom answer reach the carrier unchanged', async () => {
  const panel = await mount()
  const Body = panel.bodies[0].component
  const answered = []
  const carrier = {
    kind: 'question',
    sessionId: 'root',
    callId: 'call-1',
    snapshot: () => ({ state: 'open', waitState: 'counting', channel: 'waterfall', closed: false }),
    answer: async batch => { answered.push(batch) },
  }
  const props = bodyProps({ carrier })
  props.useProjection = (key, selector) => selector(key === 'userQuestions' ? { active: [decisionRow], settled: [] } : { goal: null, agentPreset: 'team-lead', inbox: {} }[key])
  await panel.view.settle(Body, props)
  const button = matcher => panel.view.nodes.find(node => node.type === 'button' && matcher.test(textOf(node)))
  await button(/Skip this question/).props.onClick({})
  await panel.view.settle(Body, props)
  assert.match(panel.view.nodes.map(textOf).join(' '), /Marked as skipped/)
  const marked = panel.view.nodes.find(node => node.type === 'button' && textOf(node) === 'Marked as skipped')
  assert.equal(marked.props['aria-pressed'], true)
  await button(/Review answers/).props.onClick({})
  await panel.view.settle(Body, props)
  await button(/Confirm and send/).props.onClick({})
  await panel.view.settle(Body, props)
  assert.deepEqual(JSON.parse(JSON.stringify(answered)), [{ answers: [{ id: 'rollout', selected: [] }] }])
})

test('the custom answer opens a focused field and previews what will be sent', async () => {
  const panel = await mount()
  const Body = panel.bodies[0].component
  const answered = []
  const carrier = {
    kind: 'question',
    sessionId: 'root',
    callId: 'call-1',
    snapshot: () => ({ state: 'open', waitState: 'counting', channel: 'waterfall', closed: false }),
    answer: async batch => { answered.push(batch) },
  }
  const props = bodyProps({ carrier })
  props.useProjection = (key, selector) => selector(key === 'userQuestions' ? { active: [decisionRow], settled: [] } : { goal: null, agentPreset: 'team-lead', inbox: {} }[key])
  await panel.view.settle(Body, props)
  const button = matcher => panel.view.nodes.find(node => node.type === 'button' && matcher.test(textOf(node)))
  await button(/Write my own answer/).props.onClick({})
  await panel.view.settle(Body, props)
  const field = panel.view.nodes.find(node => node.type === 'textarea')
  assert.ok(field, 'custom field is rendered')
  assert.equal(field.props.autoFocus, true)
  field.props.onChange({ target: { value: 'Roll out to the pilot store' } })
  await panel.view.settle(Body, props)
  assert.match(panel.view.nodes.map(textOf).join(' '), /Selected: Roll out to the pilot store/)
  await button(/Review answers/).props.onClick({})
  await panel.view.settle(Body, props)
  await button(/Confirm and send/).props.onClick({})
  await panel.view.settle(Body, props)
  assert.deepEqual(JSON.parse(JSON.stringify(answered)), [{ answers: [{ id: 'rollout', selected: [], custom: 'Roll out to the pilot store' }] }])
})

test('a continued question answers through the Remote and reports stale state', async () => {
  const panel = await mount()
  const Body = panel.bodies[0].component
  const calls = []
  let result = true
  panel.ctx.remote.userQuestions = {
    answer: async (...args) => { calls.push(args); return result ? { ok: true, value: true } : { ok: true, value: false } },
  }
  const props = bodyProps({ carrier: undefined })
  props.useProjection = (key, selector) => selector(key === 'userQuestions' ? { active: [{ ...decisionRow, state: 'continued' }], settled: [] } : { goal: null, agentPreset: 'team-lead', inbox: {} }[key])
  await panel.view.settle(Body, props)
  assert.match(panel.view.nodes.map(textOf).join(' '), /Answer anytime/)
  assert.match(panel.view.nodes.map(textOf).join(' '), /no need to decide now/)
  const button = matcher => panel.view.nodes.find(node => node.type === 'button' && matcher.test(textOf(node)))
  await button(/Small group/).props.onClick({})
  await panel.view.settle(Body, props)
  await button(/Review answers/).props.onClick({})
  await panel.view.settle(Body, props)
  await button(/Confirm and send follow-up/).props.onClick({})
  await panel.view.settle(Body, props)
  assert.equal(calls.length, 1)
  assert.equal(calls[0][0], 'root')
  assert.equal(calls[0][1], 'call-1')
  assert.deepEqual(JSON.parse(JSON.stringify(calls[0][2])), { answers: [{ id: 'rollout', selected: ['Small group'] }] })

  result = false
  await panel.view.settle(Body, props)
  await button(/Small group/).props.onClick({})
  await panel.view.settle(Body, props)
  await button(/Review answers/).props.onClick({})
  await panel.view.settle(Body, props)
  await button(/Confirm and send follow-up/).props.onClick({})
  await panel.view.settle(Body, props)
  assert.equal(calls.length, 2)
  assert.match(panel.view.nodes.map(textOf).join(' '), /no longer take this answer/)
})

test('internal turns between user rounds do not mark the panel stale', async () => {
  const panel = await mount()
  const Body = panel.bodies[0].component
  const props = bodyProps()
  props.useProjection = (key, selector) => selector(key === 'agentTeamLeadStatus'
    ? { ...statusView, updatedTurn: 3, currentTurn: 6, updatedUserTurn: 2, currentUserTurn: 2, running: false }
    : { goal: null, agentPreset: 'team-lead', userQuestions: { timed: true, questions: { active: [], settled: [] } }, inbox: {} }[key])
  props.useSessions = selector => selector({ byId: { root: { running: false } } })
  await panel.view.settle(Body, props)
  const text = panel.view.nodes.map(textOf).join(' ')
  assert.doesNotMatch(text, /behind/)
  assert.doesNotMatch(text, /without refreshing the panel/)
})

test('the panel marks a status that a finished turn never refreshed', async () => {
  const panel = await mount()
  const Body = panel.bodies[0].component
  const props = bodyProps()
  props.useProjection = (key, selector) => selector(key === 'agentTeamLeadStatus'
    ? { ...statusView, updatedTurn: 3, currentTurn: 5, running: false }
    : { goal: null, agentPreset: 'team-lead', userQuestions: { timed: true, questions: { active: [], settled: [] } }, inbox: {} }[key])
  props.useSessions = selector => selector({ byId: { root: { running: false } } })
  await panel.view.settle(Body, props)
  const text = panel.view.nodes.map(textOf).join(' ')
  assert.match(text, /behind 2/)
  assert.match(text, /without refreshing the panel/)
  assert.match(text, /turn 3 content/)
  const stale = panel.view.nodes.find(node => node.type === 'p' && node.props.className === 'atr-lp__hint atr-lp__hint--stale')
  assert.ok(stale, 'stale note is rendered')
})

test('project tasks show acknowledgement separately from roster activity', async () => {
  const panel = await mount()
  panel.roster.product = 'shop'
  panel.roster.members = [{ name: 'dev-web', status: 'idle' }]
  panel.roster.tasks = [{ id: 'F1-web', feature: 'F1', member: 'dev-web', project: 'web', state: 'assigned', summary: '' }]
  await panel.view.settle(panel.bodies[0].component, bodyProps())
  const text = panel.view.nodes.map(textOf).join(' ')
  assert.match(text, /Project tasks/)
  assert.match(text, /F1 · dev-web · Awaiting acknowledgement/)
})

test('the panel cross-checks assumed teammates against the live roster', async () => {
  const panel = await mount()
  panel.roster.members = [
    { name: 'se', status: 'idle' },
    { name: 'dev', status: 'running' },
  ]
  const Body = panel.bodies[0].component
  const props = bodyProps()
  props.useProjection = (key, selector) => selector(key === 'agentTeamLeadStatus'
    ? { ...statusView, waitingOnAgents: ['se', 'dev', 'qa'] }
    : { goal: null, agentPreset: 'team-lead', userQuestions: { timed: true, questions: { active: [], settled: [] } }, inbox: {} }[key])
  await panel.view.settle(Body, props)
  const text = panel.view.nodes.map(textOf).join(' ')
  assert.match(text, /Waiting on teammates/)
  assert.match(text, /se · idle · wait may be stale/)
  assert.match(text, /dev · running/)
  assert.match(text, /qa · member not found/)
})

test('a compatibility question answers through the panel host route, not the native remote', async () => {
  const panel = await mount()
  const Body = panel.bodies[0].component
  const row = { ...decisionRow, state: 'continued' }
  const props = bodyProps()
  props.useProjection = (key, selector) => selector({
    agentTeamLeadStatus: statusView,
    agentPreset: 'team-lead',
    userQuestions: { timed: false, questions: { active: [], settled: [] } },
    agentTeamPanelQuestions: { active: [row], settled: [] },
    inbox: {},
    goal: null,
  }[key])
  await panel.view.settle(Body, props)
  const button = matcher => panel.view.nodes.find(node => node.type === 'button' && matcher.test(textOf(node)))
  await button(/All users/).props.onClick({})
  await panel.view.settle(Body, props)
  await button(/Review answers/).props.onClick({})
  await panel.view.settle(Body, props)
  await button(/Confirm and send/).props.onClick({})
  await panel.view.settle(Body, props)
  assert.deepEqual(panel.answerRequests, [{ rootId: 'root', callId: 'call-1', answers: [{ id: 'rollout', selected: ['All users'] }] }])
  const text = panel.view.nodes.map(textOf).join(' ')
  assert.match(text, /Answer queued/)
})

test('the waiting-on section lists external dependencies without an answer path', async () => {
  const panel = await mount()
  const Body = panel.bodies[0].component
  const props = bodyProps()
  props.useProjection = (key, selector) => selector(key === 'agentTeamLeadStatus'
    ? { ...statusView, waitingOn: ['CI: production pipeline run (blocks release)', '第三方证书签发（阻断 HTTPS 上线）'] }
    : { goal: null, agentPreset: 'team-lead', userQuestions: { timed: true, questions: { active: [], settled: [] } }, inbox: {} }[key])
  await panel.view.settle(Body, props)
  const text = panel.view.nodes.map(textOf).join(' ')
  assert.match(text, /Waiting on/)
  assert.match(text, /External, no action from you/)
  assert.match(text, /production pipeline run/)
  assert.match(text, /第三方证书签发/)
  assert.equal(panel.view.nodes.some(node => node.type === 'button' && /pipeline/.test(textOf(node))), false)
})

test('a compatibility question renders even though the session uses the legacy mode', async () => {
  const panel = await mount()
  const Body = panel.bodies[0].component
  const props = bodyProps()
  props.useProjection = (key, selector) => selector({
    agentTeamLeadStatus: { ...statusView, waitingOnAgents: [] },
    agentPreset: 'team-lead',
    userQuestions: { timed: false, questions: { active: [], settled: [] } },
    agentTeamPanelQuestions: { active: [decisionRow], settled: [] },
    inbox: {},
    goal: null,
  }[key])
  await panel.view.settle(Body, props)
  const text = panel.view.nodes.map(textOf).join(' ')
  assert.match(text, /How should we roll this out\?/)
  assert.match(text, /All users/)
  assert.doesNotMatch(text, /older question mode/)
})

test('a session with the legacy question mode explains why no cards appear', async () => {
  const panel = await mount()
  const Body = panel.bodies[0].component
  const props = bodyProps()
  props.useProjection = (key, selector) => selector(key === 'userQuestions'
    ? { timed: false, questions: { active: [], settled: [] } }
    : { goal: null, agentPreset: 'team-lead', inbox: {} }[key])
  await panel.view.settle(Body, props)
  assert.match(panel.view.nodes.map(textOf).join(' '), /older question mode/)
})

test('an incomplete batch cannot be reviewed or confirmed', async () => {
  const panel = await mount()
  const Body = panel.bodies[0].component
  const props = bodyProps({ carrier: undefined })
  props.useProjection = (key, selector) => selector(key === 'userQuestions' ? { active: [decisionRow], settled: [] } : { goal: null, agentPreset: 'team-lead', inbox: {} }[key])
  await panel.view.settle(Body, props)
  const review = panel.view.nodes.find(node => node.type === 'button' && textOf(node) === 'Review answers')
  assert.equal(review.props.disabled, true)
})

test('the panel lists every teammate and opens a report on demand', async () => {
  const panel = await mount()
  panel.roster.members = [
    { name: 'se', status: 'idle' },
    { name: 'dev', status: 'running' },
    { name: 'pm', status: 'idle' },
  ]
  const Body = panel.bodies[0].component
  const props = bodyProps()
  props.useProjection = (key, selector) => selector({
    agentTeamLeadStatus: { ...statusView, waitingOnAgents: ['dev'] },
    agentTeamRoster: {
      roles: [
        { id: 'se', name: 'SE', description: '', color: '', reportsTo: 'lead' },
        { id: 'dev', name: 'DEV', description: '', color: '', reportsTo: 'lead' },
        { id: 'pm', name: '产品经理', description: '', color: '', reportsTo: 'lead' },
      ],
      staffed: [],
      reports: [{ roleId: 'dev', status: 'in_progress', summary: '正在改结算页', evidence: '', blockers: '', next: '', at: Date.now() }],
    },
    agentPreset: 'team-lead',
    userQuestions: { timed: true, questions: { active: [], settled: [] } },
    inbox: {},
    goal: null,
  }[key])
  await panel.view.settle(Body, props)
  const collapsed = panel.view.nodes.map(textOf).join(' ')

  // Every role renders as a compact row, including one the Lead never recorded.
  assert.match(collapsed, /Team members/)
  assert.match(collapsed, /1\/3/)
  assert.match(collapsed, /产品经理/)
  assert.match(collapsed, /SE/)
  // Detail stays hidden until the row is opened: the panel is a dense list.
  assert.doesNotMatch(collapsed, /正在改结算页/)

  // Opening the dev row reveals its report.
  const rows = panel.view.nodes.filter((node) => node.type === 'button'
    && typeof node.props?.className === 'string'
    && node.props.className.indexOf('atr-tm-row') >= 0)
  assert.equal(rows.length, 3, 'one openable row per member: ' + JSON.stringify(
    panel.view.nodes.filter((node) => node.type === 'button').map((node) => node.props?.className ?? ''),
  ))
  const devRow = rows.find((node) => /dev/i.test(textOf(node)))
  assert.ok(devRow, 'the dev row is present')
  await devRow.props.onClick({})
  await panel.view.settle(Body, props)
  const expanded = panel.view.nodes.map(textOf).join(' ')
  assert.match(expanded, /正在改结算页/)
})

test('the team section can switch between the list and the reporting graph', async () => {
  const panel = await mount()
  panel.roster.members = [
    { name: 'dev', status: 'running' },
    { name: 'tse', status: 'idle' },
  ]
  const Body = panel.bodies[0].component
  const props = bodyProps()
  props.useProjection = (key, selector) => selector({
    agentTeamLeadStatus: { ...statusView, waitingOnAgents: [] },
    agentTeamRoster: {
      roles: [
        { id: 'dev', name: 'DEV', description: '', color: '', reportsTo: 'lead' },
        { id: 'tse', name: 'TSE', description: '', color: '', reportsTo: 'dev' },
      ],
      staffed: [],
      reports: [],
    },
    agentPreset: 'team-lead',
    userQuestions: { timed: true, questions: { active: [], settled: [] } },
    inbox: {},
    goal: null,
  }[key])
  await panel.view.settle(Body, props)

  const graphButton = panel.view.nodes.find((node) => node.type === 'button' && /graph/i.test(textOf(node)))
  assert.ok(graphButton, 'the graph switch exists')
  assert.equal(graphButton.props['aria-pressed'], 'false')
  await graphButton.props.onClick({})
  await panel.view.settle(Body, props)

  const nodes = panel.view.nodes.map(textOf).join(' ')
  assert.match(nodes, /Lead/)
  // The nested role draws a node and an edge, so the drawing follows reportsTo.
  const circles = panel.view.nodes.filter((node) => node.type === 'circle')
  assert.ok(circles.length >= 2, 'one node per role')
  const lines = panel.view.nodes.filter((node) => node.type === 'line')
  assert.ok(lines.length >= 2, 'one edge per role')
  assert.equal(panel.view.nodes.find(node => node.type === 'button' && /graph/i.test(textOf(node))).props['aria-pressed'], 'true')
  const findTse = () => panel.view.nodes.find(node => node.type === 'button' && /TSE/.test(textOf(node)))
  assert.equal(findTse().props['aria-expanded'], 'false')
  findTse().props.onClick()
  await panel.view.settle(Body, props)
  assert.match(textOf(panel.view.nodes[0]), /no report yet/)
  panel.view.nodes.find(node => node.type === 'button' && /list/i.test(textOf(node))).props.onClick()
  await panel.view.settle(Body, props)
  assert.equal(findTse().props['aria-expanded'], 'true')
})

test('live activity overrides old progress and failures stay distinct from idle', async () => {
  const panel = await mount()
  panel.roster.members = [{ name: 'dev-web', status: 'idle' }, { name: 'tse', status: 'failed' }]
  const props = bodyProps()
  const projection = props.useProjection
  props.useProjection = (key, select) => key === 'agentTeamRoster'
    ? select({ reports: [{ roleId: 'dev-web', status: 'in_progress' }] })
    : projection(key, select)
  await panel.view.settle(panel.bodies[0].component, props)
  const rows = panel.view.nodes.filter(node => node.props?.className === 'atr-tm-item')
  assert.deepEqual(rows.map(row => row.props['data-state']), ['idle', 'failed'])
  assert.match(textOf(rows[0]), /dev-web/)
  assert.match(textOf(rows[1]), /Failed/)
})

test('a failed refresh preserves member details without leaking live status across sessions', async () => {
  let ok = true
  const panel = await mount({ fetchRoster: async () => ({
    ok, json: async () => ({ members: [{ name: 'dev-web', status: 'running' }] }),
  }) })
  const props = bodyProps()
  const render = () => panel.view.settle(panel.bodies[0].component, props)
  const row = () => panel.view.nodes.find(node => node.props?.className === 'atr-tm-row')
  await render()
  assert.match(textOf(row()), /running/)
  row().props.onClick()
  ok = false
  await panel.poll()
  await render()
  assert.match(textOf(row()), /status unknown/)
  assert.match(textOf(panel.view.nodes[0]), /Retrying/)
  assert.equal(row().props['aria-expanded'], 'true')
  ok = true
  await panel.poll()
  await render()
  assert.match(textOf(row()), /running/)
  assert.doesNotMatch(textOf(panel.view.nodes[0]), /Retrying/)
  props.sessionId = 'other'
  ok = false
  await render()
  assert.equal(row(), undefined)
})





test('Lead recovery shows the wake count and schedule, then disappears on stop', async () => {
  const panel = await mount()
  const props = bodyProps()
  panel.roster.recovery = { phase: 'waiting', attempts: 2, code: 'TRANSPORT', nextAt: 1797715339374 }
  const render = async () => {
    await panel.view.settle(panel.bodies[0].component, props)
    return panel.view.nodes.map(textOf).join(' ')
  }
  assert.match(await render(), /TRANSPORT · Attempts: 2/)
  assert.match(await render(), /Next attempt:/)
  panel.roster.stopState = { all: true }
  await panel.poll()
  assert.doesNotMatch(await render(), /Next attempt:/)
})
