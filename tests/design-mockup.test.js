import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  createDesignMockupTool,
  DESIGN_MOCKUP_LIMIT,
  DESIGN_MOCKUP_TOOL,
  designMockupPath,
} from '../src/design-mockup.js'

async function workspace() {
  return await mkdtemp(join(tmpdir(), 'dsh-design-mockup-'))
}

test('the mockup tool writes one fixed file and creates its directory', async () => {
  const root = await workspace()
  try {
    const tool = createDesignMockupTool({ workspaceRoot: root })
    assert.equal(tool.name, DESIGN_MOCKUP_TOOL)
    assert.equal(tool.parameters.properties.file_path, undefined, 'the tool must not accept a path')
    const html = '<!doctype html><html><body><h1>Mockup</h1></body></html>'
    const value = await tool.execute({ html })
    assert.equal(value.path, designMockupPath(root))
    assert.equal(value.bytes, Buffer.byteLength(html))
    assert.equal(await readFile(value.path, 'utf8'), html)
    const info = await stat(value.path)
    assert.ok(info.isFile())
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('the mockup tool overwrites instead of appending and rejects empty or huge html', async () => {
  const root = await workspace()
  try {
    const tool = createDesignMockupTool({ workspaceRoot: root })
    await tool.execute({ html: 'first' })
    await tool.execute({ html: 'second' })
    assert.equal(await readFile(designMockupPath(root), 'utf8'), 'second')
    await assert.rejects(tool.execute({ html: '   ' }), /non-empty/)
    await assert.rejects(tool.execute({ html: 'x'.repeat(DESIGN_MOCKUP_LIMIT + 1) }), /at most/)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
