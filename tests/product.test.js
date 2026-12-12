import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Config, statusCheckEnabled } from '../src/plugin.js'
import { teamApi } from '../src/team-compat.js'
import { createTools } from '../src/tools.js'
import { routeTask } from '../src/router.js'
import { MemberSnapshots } from '../src/store.js'
import { loadProduct, projectBucket, projectPlan } from '../src/product.js'
import { ProjectBoard } from '../src/project-board.js'
import { boardView, installProduct, projectWaits, requireCompletedTasks } from '../src/product-runtime.js'
import { GateLedger } from '../src/ledger.js'
import { evaluateGates, commandSuccessEvent } from '../src/gates.js'
import { asksUserInChat } from '../src/chat-questions.js'
import { spawnRoleMember } from '../src/spawn.js'
import { checkRelease, delivery, releaseDigest } from '../src/release.js'

const template = JSON.parse(fs.readFileSync(new URL('../templates/software-dev/template.json', import.meta.url)))
const ids = ['backend', 'web', 'mini', 'app']

async function setup(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-product-'))
  const home = process.env.DSH_HOME
  process.env.DSH_HOME = path.join(cwd, 'state')
  t.after(() => {
    if (home === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = home
    fs.rmSync(cwd, { recursive: true, force: true })
  })
  for (const id of [...ids, '.dsh']) fs.mkdirSync(path.join(cwd, id))
  const manifest = {
    product: 'shop', contracts: ['api.md'],
    projects: ids.map(id => ({
      id, path: id, aliases: id === 'web' ? ['SaaS'] : id === 'mini' ? ['小程序'] : [],
      dependsOn: id === 'backend' ? [] : ['backend'], checks: ['build'],
      supportedVersions: id === 'app' ? ['2.0'] : [],
    })),
  }
  const write = () => fs.writeFileSync(path.join(cwd, '.dsh/product.json'), JSON.stringify(manifest))
  write()
  fs.writeFileSync(path.join(cwd, 'api.md'), 'v1')
  const root = { id: 'root', session: { header: { cwd } } }
  const members = []
  const ctx = {
    get: () => undefined,
    agentTeams: {
      listMembers: () => members,
      tryMembership: agent => agent === root ? { root, role: 'lead', name: 'lead' } : { root, role: 'teammate', name: agent.id },
      spawnTeammate: async (_, { name }) => {
        const member = { name, role: 'teammate', status: 'running' }
        members.push(member)
        return { member }
      },
      sendMessage: async () => {},
    },
  }
  const snapshots = new MemberSnapshots()
  await snapshots.ready
  const ledger = new GateLedger()
  const tools = createTools({
    ctx, config: {}, snapshots, ledger, roles: { read: () => template.roles },
    router: { route: routeTask, policy: () => ({ mode: 'rules' }) },
  })
  const invoke = (name, args, agent = root) => [...tools.lead, ...tools.member].find(tool => tool.name === name).execute(args, { agent })
  const assign = (project, taskId, extra) => invoke('spawn_team_member', { role: 'dev', project, taskId, feature: 'F42', prompt: 'refund', ...extra })
  function mount(name) {
    const agent = name ? { id: name, session: root.session } : root
    const registered = new Map()
    let guard, prompt
    const scoped = {
      tools: { guard: fn => { guard = fn }, register: tool => { registered.set(tool.name, tool) } },
      systemPrompt: { section: s => { prompt = s.text }, getSectionOrder: () => 1 },
    }
    installProduct({ ctx, membership: ctx.agentTeams.tryMembership(agent), agent, snapshots, scoped,
      register: () => {}, presetMatches: () => true, teamToolNames: new Set() })
    return {
      guard, prompt,
      call: async (key, args) => JSON.parse((await registered.get(key).execute(args, { agent })).result),
    }
  }
  return { root, ctx, cwd, ledger, snapshots, members, manifest, write, mount, assign, invoke, product: loadProduct(cwd) }
}

test('三端并发派发、各端独立复用、任务恢复与契约过期', async t => {
  const { root, cwd, assign, invoke, mount, snapshots, product } = await setup(t)
  const plan = await invoke('route_task', { task: '同时开发 SaaS 网站、小程序、App 的订单退款页面' })
  assert.deepEqual(plan.targets, ['web', 'mini', 'app'])
  assert.deepEqual(plan.verify, ['web', 'mini', 'app', 'backend'])
  const results = await Promise.all(plan.targets.map(id => assign(id, 'F42-' + id)))
  assert.deepEqual(results.map(r => r.member.target), ['dev-web', 'dev-mini', 'dev-app'])
  assert.equal(snapshots.get('root', 'dev-mini').roleId, 'dev')
  const restored = new MemberSnapshots()
  await restored.ready
  assert.equal(restored.get('root', 'dev-mini').project, 'mini')
  assert.equal(boardView(root).tasks.length, 3)
  assert.deepEqual(projectWaits(root, Date.now() + 31_000).sort(), ['dev-app', 'dev-mini', 'dev-web'])
  assert.match(mount().prompt(), /F42-mini/)
  const web = mount('dev-web')
  assert.match(web.prompt(), /api.md/)
  assert.doesNotMatch(web.prompt(), /F42-mini/)
  const write = file => web.guard({ name: 'write', arguments: { file_path: file } })
  assert.ok(write('web/page.js'))
  const report = state => web.call('report_project_task', { taskId: 'F42-web', state, summary: 'updated' })
  await assert.rejects(report('done'), /Invalid transition/)
  await report('running')
  await assert.rejects(web.call('run_project_check', { check: 'build' }), /No trusted check/)
  await assert.rejects(web.call('run_project_check', { check: 'unlisted' }), /configured/)
  assert.equal(write('web/page.js'), undefined)
  assert.ok(write('web/../app/page.js'))
  fs.symlinkSync(path.join(cwd, 'app'), path.join(cwd, 'web', 'linked'), 'junction')
  assert.ok(write('web/linked/page.js'))
  assert.ok(web.guard({ name: 'pwsh' }))
  await assert.rejects(assign('web', 'F42-new'), /active task/)
  await assert.rejects(assign('web', 'F42-review', { role: 'cr', dependsOn: ['F42-web'] }), /dependency/)
  await report('done')
  assert.deepEqual(projectWaits(root, Date.now() + 31_000).sort(), ['dev-app', 'dev-mini'])
  await assign('web', 'F42-review', { role: 'cr', dependsOn: ['F42-web'] })
  assert.equal((await assign('web', 'F43-web')).member.reused, true)
  const board = new ProjectBoard('root', product)
  assert.throws(() => board.transition('F43-web', 'dev-app', 'running', 'start'), /owner/)
  board.transition('F43-web', 'dev-web', 'running', 'start')
  assert.equal(write('web/new.js'), undefined)
  fs.writeFileSync(path.join(cwd, 'api.md'), 'v2')
  assert.ok(write('web/new.js'))
  assert.match(mount('dev-web').prompt(), /STALE/)
  await mount().call('project_tasks', { taskId: 'F43-web', reason: 'revise' })
  await assert.rejects(assign('web', 'F43-web'), /already recorded/)
  await assert.rejects(assign('web', 'F44-web', { backend: 'codex' }), /native/)
  await assert.rejects(assign(undefined, 'F45-web'), /Choose a project/)
})

test('同一需求一端失败时禁止发布，独立需求及同端修复后可继续', () => {
  const candidate = { features: ['F42'], revision: 'v1', components: [{ project: 'app' }] }
  const app = { role: 'dev', project: 'app', state: 'done', feature: 'F42', revision: 'v1' }
  const mini = { ...app, project: 'mini', state: 'failed' }
  assert.throws(() => requireCompletedTasks([app, mini], candidate), /Failed/)
  assert.throws(() => requireCompletedTasks([{ ...app, project: 'mini' }], candidate), /Missing DEV/)
  assert.doesNotThrow(() => requireCompletedTasks([app, { ...mini, feature: 'F43' }], candidate))
  assert.doesNotThrow(() => requireCompletedTasks([app, mini, { ...mini, state: 'done' }], candidate))
})

test('跨项目审批不互认，命令型门禁严格过期', async t => {
  const { assign, invoke, ledger } = await setup(t)
  await assign('app', 'a', { role: 'cr' })
  await invoke('report_gate_event', { event: 'review-approved' }, { id: 'cr-app' })
  const evaluate = (project, gate, now) => evaluateGates({ gates: [gate], ledger, teamId: projectBucket('root', project),
    role: 'dev', tool: 'pwsh', args: { command: 'git commit' }, now })
  assert.equal(evaluate('app', template.gates[0]), undefined)
  assert.equal(evaluate('mini', template.gates[0]).kind, 'deny')
  const gate = template.gates[1]
  ledger.record(projectBucket('root', 'app'), commandSuccessEvent(gate.id), 'tse', 0)
  assert.equal(evaluate('app', gate, 14400000), undefined)
  assert.equal(evaluate('app', gate, 14400001).kind, 'deny')
})

test('验证目录、依赖与未知端', async t => {
  const { manifest, product, cwd, write } = await setup(t)
  assert.throws(() => projectPlan(product, '', ['missing']), /Unknown project/)
  assert.deepEqual(projectPlan(product, 'web').verify, ['web', 'backend'])
  manifest.projects[0].dependsOn = ['app']
  write()
  assert.throws(() => loadProduct(cwd), /cyclic/)
  manifest.projects[0].dependsOn = []
  manifest.projects[1].path = 'app'
  write()
  assert.throws(() => loadProduct(cwd), /overlapping/)
  manifest.projects[1].path = '../'
  write()
  assert.throws(() => loadProduct(cwd), /outside/)
})

test('发布必须绑定当前制品、全端验证、旧 App 兼容及真实审批', async t => {
  const { product, mount, ctx, assign } = await setup(t)
  const now = Date.now()
  const candidate = {
    product: 'shop', releaseId: 'R1', features: ['F42'], environment: 'production', revision: product.revision,
    policyVersion: 'v1', rollbackId: 'R0',
    components: [{ project: 'backend', commit: 'a'.repeat(40), version: '3', artifactSha256: 'b'.repeat(64) }],
  }
  const hash = releaseDigest(candidate)
  const checks = ['architecture', 'integration', 'rollback', 'business-invariants', 'app:compat:2.0',
    ...ids.flatMap(id => ['cr', 'tse', 'build', 'contract'].map(key => id + ':' + key))]
  const record = {
    candidate,
    evidence: checks.map(check => ({ check, digest: hash, jobId: check, result: 'passed', completedAt: now, executed: 1, skipped: 0 })),
    approval: { approver: 'owner', digest: hash, approvedAt: now, expiresAt: now + 60000 },
  }
  const lead = mount()
  const inspect = { releaseId: 'R1', action: 'inspect' }
  assert.equal((await lead.call('project_release', inspect)).ready, false)
  assert.equal(checkRelease(product, 'R1', record, now).ready, true)
  for (const change of [
    r => { delete r.approval }, r => { r.approval.expiresAt = now },
    r => { r.candidate.components[0].artifactSha256 = 'c'.repeat(64) },
    r => { r.evidence[0].executed = 0 }, r => { r.evidence[0].skipped = 1 },
    r => { r.evidence[0].completedAt -= 14400001 }, r => { r.candidate.environment = 'staging' },
    r => { r.evidence.splice(4, 1) }, r => { r.evidence = [] },
  ]) {
    const broken = structuredClone(record)
    change(broken)
    assert.equal(checkRelease(product, 'R1', broken, now).ready, false)
  }
  let count = 0
  const adapter = { inspect: async () => record, promote: async request => {
    assert.equal(request.idempotencyKey, hash)
    count++
    return { runId: 'ci-1', digest: hash }
  } }
  ctx.get = () => adapter
  assert.equal((await lead.call('project_release', inspect)).digest, hash)
  assert.equal((await delivery(adapter, product, 'R1', 'promote', 'wrong')).ready, false)
  assert.equal(count, 0)
  await assign('backend', 'F42-backend')
  await assert.rejects(lead.call('project_release', { ...inspect, action: 'promote', digest: hash }), /active tasks/)
  const worker = mount('dev-backend')
  for (const state of ['running', 'done']) {
    await worker.call('report_project_task', { taskId: 'F42-backend', state, summary: 'result' })
  }
  const result = await lead.call('project_release', { ...inspect, action: 'promote', digest: hash })
  assert.equal(result.status, 'submitted')
  assert.equal(count, 1)
  const status = { ...inspect, action: 'status', digest: hash }
  adapter.status = async () => ({ releaseId: 'R1', digest: hash, runningDigest: 'wrong', state: 'deployed', healthy: true })
  assert.equal((await lead.call('project_release', status)).verified, false)
  adapter.status = async () => ({ releaseId: 'R1', digest: hash, runningDigest: hash, state: 'deployed', healthy: true })
  assert.equal((await lead.call('project_release', status)).verified, true)
})

test('Lead 使用真实配置和已刷新的名册，避免复述疑问句', async () => {
  assert.equal(statusCheckEnabled(Config({ teamStatusCheck: true })), true)
  assert.equal(statusCheckEnabled(Config({ teamStatusCheck: false })), false)
  assert.equal(asksUserInChat('测试用例「你是否确认删除？」已通过。'), false)
  assert.equal(asksUserInChat('是否需要改数据库？已确认不需要。'), false)
  const root = { id: 'root', session: { id: 'root' } }
  let fail = false
  const api = teamApi({ subagents: { rootOf: () => root, listDescendants: async () => {
    if (fail) throw new Error('offline')
    return [{ kind: 'child', name: 'dev', activity: 'running' }]
  } } })
  assert.equal(api.verifiedMembers(root), undefined)
  assert.equal((await api.refreshMembers(root, { strict: true }))[0].status, 'running')
  fail = true
  await assert.rejects(api.refreshMembers(root, { strict: true }), /offline/)
  assert.equal(api.verifiedMembers(root), undefined)
})

test('三个同角色并发请求只创建一个成员', async t => {
  const { root, ctx, snapshots, members } = await setup(t)
  ctx.agentTeams.spawnTeammate = async (_, { name }) => {
    await new Promise(resolve => setTimeout(resolve, 15))
    const member = { name, role: 'teammate', status: 'running' }
    members.push(member)
    return { member }
  }
  const options = { ctx, config: {}, caller: root, snapshots, roles: template.roles,
    roleId: 'dev', project: 'web', prompt: '[[TEAM_HANDSHAKE]]' }
  await Promise.all([1, 2, 3].map(() => spawnRoleMember(options)))
  assert.equal(members.length, 1)
})
