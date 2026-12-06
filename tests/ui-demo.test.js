import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import {
  resolveWorkspaceRoot,
  UI_DEMO_LIMIT,
  UI_DEMO_LIST_TOOL,
  UI_DEMO_ROOT_REL,
  UI_DEMO_TOOL,
  createUiDemoTools,
  uiDemoPath,
  uiDemoRoot,
} from '../src/ui-demo.js'

async function demoWorkspace() {
  const workspace = await mkdtemp(path.join(tmpdir(), 'dsh-ui-demo-'))
  return { workspace, root: uiDemoRoot(workspace), tools: createUiDemoTools({ workspaceRoot: workspace }) }
}

test('the demo root sits under design/demos in the workspace', () => {
  assert.equal(uiDemoRoot('D:/tmp/team').replace(/\\/g, '/'), 'D:/tmp/team/design/demos')
  assert.equal(UI_DEMO_ROOT_REL.replace(/\\/g, '/'), 'design/demos')
})

test('uiDemoPath accepts relative nested paths and normalizes separators', () => {
  const root = uiDemoRoot('D:/tmp/team')
  assert.equal(uiDemoPath(root, 'index.html').relative, 'index.html')
  assert.equal(uiDemoPath(root, 'pages/login.html').relative, 'pages/login.html')
  assert.equal(uiDemoPath(root, 'pages\\login.html').relative, 'pages/login.html')
  assert.equal(uiDemoPath(root, 'assets/icons.svg').relative, 'assets/icons.svg')
})

test('uiDemoPath rejects escapes, absolute paths, hidden files and bad extensions', () => {
  const root = uiDemoRoot('D:/tmp/team')
  const rejected = [
    '../evil.html',
    '..\\evil.html',
    'a/../../b.html',
    '/etc/passwd.html',
    'D:/evil.html',
    'D:evil.html',
    '\\\\server/share/a.html',
    './x.html',
    '.hidden/a.html',
    'mockup.txt',
    'noext',
  ]
  for (const rel of rejected) {
    assert.ok(uiDemoPath(root, rel).error, `expected rejection: ${rel}`)
  }
})

test('uiDemoPath rejects design-workbench reserved names case-insensitively', () => {
  const root = uiDemoRoot('D:/tmp/team')
  for (const rel of ['design.json', 'DESIGN.JSON', 'tweaks.json', 'annotations.json', 'page-settings.json', 'sub/annotations.json']) {
    assert.ok(uiDemoPath(root, rel).error, `expected rejection: ${rel}`)
  }
  // An allowed json name still passes.
  assert.equal(uiDemoPath(root, 'mock.json').relative, 'mock.json')
})

test('write_ui_demo creates nested directories and overwrites', async () => {
  const { root, tools } = await demoWorkspace()
  const [write] = tools
  assert.equal(write.name, UI_DEMO_TOOL)

  const first = await write.execute({ path: 'pages/login.html', content: '<h1>login</h1>' })
  assert.equal(first.bytes, '<h1>login</h1>'.length)
  assert.equal(first.total, 1)
  assert.equal(await readFile(path.join(root, 'pages', 'login.html'), 'utf8'), '<h1>login</h1>')

  const second = await write.execute({ path: 'pages/login.html', content: '<h1>login v2</h1>' })
  assert.equal(second.total, 1)
  assert.equal(await readFile(path.join(root, 'pages', 'login.html'), 'utf8'), '<h1>login v2</h1>')

  await write.execute({ path: 'index.html', content: '<h1>home</h1>' })
  await write.execute({ path: 'tokens.css', content: ':root{}' })
})

test('write_ui_demo rejects empty content, size overruns and policy violations', async () => {
  const { tools } = await demoWorkspace()
  const [write] = tools
  await assert.rejects(write.execute({ path: 'a.html', content: '   ' }), /non-empty/)
  await assert.rejects(write.execute({ path: 'a.html', content: 'x'.repeat(UI_DEMO_LIMIT + 1) }), /at most/)
  await assert.rejects(write.execute({ path: '../a.html', content: 'x' }), /design\/demos/)
  await assert.rejects(write.execute({ path: 'design.json', content: '{}' }), /workbench/)
  await assert.rejects(write.execute({ path: 'readme.txt', content: 'x' }), /extension/)
  await assert.rejects(write.execute({ content: 'x' }), /non-empty/)
})

test('list_ui_demos sorts by path and reports sizes', async () => {
  const { root, tools } = await demoWorkspace()
  const [write, list] = tools
  assert.equal(list.name, UI_DEMO_LIST_TOOL)
  assert.deepEqual(await list.execute(), { demos: [], total: 0 })

  await write.execute({ path: 'b.html', content: 'bbb' })
  await write.execute({ path: 'a/index.html', content: 'a' })
  await write.execute({ path: 'ignore.bin', content: 'nope' }).catch(() => {})

  const { demos, total } = await list.execute()
  assert.equal(total, 2)
  assert.deepEqual(demos.map((d) => d.path), ['a/index.html', 'b.html'])
  assert.equal(demos[0].bytes, 1)
  assert.match(demos[0].updated, /^\d{4}-\d{2}-\d{2}T/)
  assert.ok(path.isAbsolute(root))
})

test('the list caps entries at 100 while total keeps counting', async () => {
  const { tools } = await demoWorkspace()
  const [write, list] = tools
  for (let i = 0; i < 103; i += 1) {
    await write.execute({ path: `p${String(i).padStart(3, '0')}.html`, content: 'x' })
  }
  const { demos, total } = await list.execute()
  assert.equal(total, 103)
  assert.equal(demos.length, 100)
})

test('resolveWorkspaceRoot prefers the Team root and never falls back to the process', () => {
  const root = { session: { header: { cwd: 'D:/team/root' } } }
  const agent = { session: { header: { cwd: 'D:/team/member' } } }
  assert.equal(resolveWorkspaceRoot(root, agent), 'D:/team/root')
  assert.equal(resolveWorkspaceRoot(undefined, agent), 'D:/team/member')
  assert.equal(resolveWorkspaceRoot({ session: { header: {} } }, { session: { header: { workingDirectory: 'D:/wd' } } }), 'D:/wd')
  assert.equal(resolveWorkspaceRoot({ session: { header: { cwd: '' } } }, undefined), undefined)
  assert.equal(resolveWorkspaceRoot(undefined, undefined), undefined)
})

test('a symlinked demo root refuses writes and lists nothing', async (t) => {
  const outside = await mkdtemp(path.join(tmpdir(), 'dsh-ui-demo-outside-'))
  const workspace = await mkdtemp(path.join(tmpdir(), 'dsh-ui-demo-ws-'))
  try {
    await symlink(outside, path.join(workspace, 'design'), 'junction')
  } catch (error) {
    await rm(outside, { recursive: true, force: true })
    await rm(workspace, { recursive: true, force: true })
    if (error.code === 'EPERM' || error.code === 'ENOENT') return t.skip('symlinks unavailable on this host')
    throw error
  }
  try {
    const [write, list] = createUiDemoTools({ workspaceRoot: workspace })
    await assert.rejects(write.execute({ path: 'a.html', content: '<p>x</p>' }), /not a real directory/)
    assert.deepEqual(await list.execute(), { demos: [], total: 0 })
  } finally {
    // Remove the link itself first so rm never follows it into `outside`.
    await rm(path.join(workspace, 'design'), { force: true }).catch(() => {})
    await rm(outside, { recursive: true, force: true })
    await rm(workspace, { recursive: true, force: true })
  }
})

test('tool definitions expose schemas for the harness', async () => {
  const { tools } = await demoWorkspace()
  for (const definition of tools) {
    assert.equal(definition.parameters.type, 'object')
    assert.equal(definition.output.schema.type, 'object')
  }
  const [write] = tools
  assert.match(write.parameters.properties.path.description, /design\/demos/)
  assert.match(write.parameters.properties.content.description, /UTF-8/)
})

test('cleanup removes the temp workspace', async () => {
  const { workspace } = await demoWorkspace()
  await rm(workspace, { recursive: true, force: true })
  await assert.rejects(readFile(path.join(workspace, 'x'), 'utf8'))
})

/**
 * The host enforces a JSON Schema subset: `required` must be an array and may
 * not appear inside a property as a boolean. A violation rejects the whole
 * registration, so one bad schema silently removes every plugin tool from the
 * member. Both tools therefore declare `type: 'object'` schemas (not the flat
 * DSL form) and must keep `required` array-shaped.
 */
test('both tools declare schemas the host subset accepts', async () => {
  const { tools } = await demoWorkspace()
  const offenders = []
  const walk = (node, at) => {
    if (node === null || typeof node !== 'object') return
    if (Array.isArray(node)) {
      node.forEach((item, index) => walk(item, `${at}[${index}]`))
      return
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === 'required' && typeof value !== 'object') {
        offenders.push(`${at}.required must be an array, got ${typeof value}`)
      }
      walk(value, `${at}.${key}`)
    }
  }
  for (const tool of tools) {
    walk(tool.parameters, `${tool.name}.parameters`)
    walk(tool.output.schema, `${tool.name}.output`)
    assert.equal(tool.output.schema.type, 'object', `${tool.name} output root is an object`)
  }
  assert.deepEqual(offenders, [], 'no boolean required inside a property')
  // Required fields stay declared for the model and the executor.
  const write = tools.find((tool) => tool.name === UI_DEMO_TOOL)
  assert.deepEqual(write.parameters.required, ['path', 'content'])
  assert.deepEqual(write.output.schema.required, ['path', 'bytes', 'total'])
})
