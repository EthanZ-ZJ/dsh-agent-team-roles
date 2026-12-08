/**
 * The PM's UI demo workspace: two tools, everything else stays read-only.
 *
 * The PM is otherwise read-only on purpose. These tools are the single write
 * surface: UTF-8 text files under `<workspace>/design/demos/` only, with an
 * extension allow-list and design-workbench reserved names rejected, so a UI
 * demo can be produced and previewed in the sidebar design workbench without
 * granting generic filesystem writes or terminal access.
 *
 * The directory layout matches the sidebar design workbench exactly: one HTML
 * per screen, shared tokens.css / app.css, icons.svg, mock.json for prototype
 * data — so the demo folder opens in the workbench as-is.
 */

import { mkdir, readFile, readdir, realpath, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'

export const UI_DEMO_TOOL = 'write_ui_demo'
export const UI_DEMO_LIST_TOOL = 'list_ui_demos'
export const UI_DEMO_EDIT_TOOL = 'edit_ui_demo'
export const UI_DEMO_ROOT_REL = path.join('design', 'demos')
export const UI_DEMO_LIMIT = 2_000_000
/** Release marker for the build-info probe; bump together with package.json. */
export const UI_DEMO_VERSION = '0.2.16'

/** File types the design workbench can serve and a UI demo needs. */
const EXTENSIONS = new Set(['.html', '.htm', '.css', '.js', '.mjs', '.svg', '.json'])

/** Files the design workbench owns; the PM must not touch them. */
const RESERVED = new Set([
  'design.json',
  'page-settings.json',
  'tweaks.json',
  'annotations.json',
  '.dsh-page-settings.json',
])

const EXTENSION_LIST = [...EXTENSIONS].join(' ')
const DEMO_LIST_CAP = 100

/**
 * The demo root's real on-disk location when it is exactly
 * `<real workspace>/design/demos`; undefined when it does not exist or is a
 * symlink pointing somewhere else. `path.resolve` alone would follow links.
 */
async function realDemoRoot(workspaceRoot) {
  const workspaceReal = await realpath(path.resolve(workspaceRoot))
  const rootReal = await realpath(uiDemoRoot(workspaceRoot))
  return rootReal === path.join(workspaceReal, ...UI_DEMO_ROOT_REL.split(path.sep)) ? rootReal : undefined
}

/**
 * Refuse a write whose real target escapes the real demo root.
 * @param workspaceRoot - Team workspace root.
 * @param targetPath - absolute path already validated by uiDemoPath.
 * @returns the real demo root.
 */
async function assertInsideDemoRoot(workspaceRoot, targetPath) {
  const rootReal = await realDemoRoot(workspaceRoot)
  if (rootReal === undefined) {
    throw new Error(`${UI_DEMO_ROOT_REL} is not a real directory of the workspace; refusing to write outside it.`)
  }
  const dirReal = await realpath(path.dirname(targetPath))
  if (dirReal !== rootReal && !dirReal.startsWith(rootReal + path.sep)) {
    throw new Error('path must stay inside design/demos/.')
  }
  return rootReal
}

/** Absolute demo root for one workspace root. */
export function uiDemoRoot(workspaceRoot) {
  return path.join(path.resolve(workspaceRoot), UI_DEMO_ROOT_REL)
}

/**
 * The Team workspace root: the Team root session's cwd, falling back to the
 * member's own. Never the host process directory — when neither session
 * exposes a cwd the caller must not install any write surface.
 */
export function resolveWorkspaceRoot(root, agent) {
  const cwdOf = (candidate) => {
    try {
      const cwd = candidate?.session?.header?.cwd
        ?? candidate?.session?.header?.workingDirectory
        ?? candidate?.header?.cwd
      return typeof cwd === 'string' && cwd !== '' ? cwd : undefined
    } catch {
      return undefined
    }
  }
  return cwdOf(root) ?? cwdOf(agent)
}

/**
 * Resolve one demo-relative path to an absolute path, or return the reason it
 * is rejected. Pure: no filesystem access, so tests cover the whole policy.
 *
 * @param root - absolute demo root.
 * @param rel - caller-provided path relative to the demo root.
 */
export function uiDemoPath(root, rel) {
  if (typeof rel !== 'string' || rel.trim() === '') {
    return { error: 'path must be a non-empty string relative to design/demos/, for example "index.html" or "pages/login.html".' }
  }
  if (path.isAbsolute(rel) || /^[a-zA-Z]:/.test(rel) || rel.startsWith('\\\\') || rel.startsWith('//')) {
    return { error: 'path must be relative to design/demos/; absolute paths, drive letters and UNC paths are not allowed.' }
  }
  const parts = rel.split(/[\\/]/)
  if (parts.some((part) => part === '')) {
    return { error: 'path must use "/" between segments; empty segments are not allowed.' }
  }
  if (parts.some((part) => part === '.' || part === '..')) {
    return { error: 'path must stay inside design/demos/; "." and ".." segments are not allowed.' }
  }
  if (parts.some((part) => part.startsWith('.'))) {
    return { error: 'hidden files and directories (leading dot) are not allowed.' }
  }
  const base = parts[parts.length - 1]
  const ext = path.extname(base).toLowerCase()
  if (!EXTENSIONS.has(ext)) {
    return { error: `extension "${ext || '(none)'}" is not allowed; use one of: ${EXTENSION_LIST}.` }
  }
  if (RESERVED.has(base.toLowerCase())) {
    return { error: `"${base}" is managed by the design workbench and cannot be written.` }
  }
  const resolvedRoot = path.resolve(root)
  const absolute = path.resolve(resolvedRoot, ...parts)
  if (!absolute.startsWith(resolvedRoot + path.sep)) {
    return { error: 'path must stay inside design/demos/.' }
  }
  return { path: absolute, relative: parts.join('/') }
}

/** Demo files under the root, path-sorted; `total` counts beyond the cap. */
async function scanDemos(root) {
  const demos = []
  let total = 0
  async function walk(dir, prefix) {
    let entries
    try {
      entries = await readdir(dir, { withFileTypes: true })
    } catch {
      return // A missing demo root simply lists nothing.
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name
      if (entry.isDirectory()) {
        await walk(path.join(dir, entry.name), relative)
        continue
      }
      if (!entry.isFile() || !EXTENSIONS.has(path.extname(entry.name).toLowerCase())) continue
      total += 1
      if (demos.length >= DEMO_LIST_CAP) continue
      let bytes = 0
      let updated = ''
      try {
        const info = await stat(path.join(dir, entry.name))
        bytes = info.size
        updated = info.mtime.toISOString()
      } catch {
        // A file removed mid-scan simply has no metadata.
      }
      demos.push({ path: relative, bytes, updated })
    }
  }
  await walk(root, '')
  demos.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
  return { demos, total }
}

const WRITE_OUTPUT = {
  type: 'object',
  additionalProperties: false,
  properties: {
    path: { type: 'string' },
    bytes: { type: 'number' },
    total: { type: 'number' },
  },
  required: ['path', 'bytes', 'total'],
}

const EDIT_OUTPUT = {
  type: 'object',
  additionalProperties: false,
  properties: {
    path: { type: 'string' },
    bytes: { type: 'number' },
    replaced: { type: 'number' },
  },
  required: ['path', 'bytes', 'replaced'],
}
const LIST_OUTPUT = {
  type: 'object',
  additionalProperties: false,
  properties: {
    demos: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          path: { type: 'string' },
          bytes: { type: 'number' },
          updated: { type: 'string' },
        },
        required: ['path', 'bytes', 'updated'],
      },
    },
    total: { type: 'number' },
  },
  required: ['demos', 'total'],
}

/**
 * The PM's only write tools.
 *
 * @param options.workspaceRoot - Team workspace root captured at install time.
 * @returns one write tool and one list tool.
 */
export function createUiDemoTools({ workspaceRoot }) {
  const root = uiDemoRoot(workspaceRoot)
  const writeTool = {
    name: UI_DEMO_TOOL,
    description: 'Write one UI demo file under the Team design demo folder (design/demos/). '
      + 'The path is relative to that folder; its directory is created as needed and the file is overwritten wholesale. '
      + 'Build demos as one HTML per screen, linked between screens; shared styles in tokens.css/app.css, icons in icons.svg, '
      + 'prototype data in mock.json. Reply to the Lead with the demo folder and page list after writing.',
    parameters: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: `File path relative to design/demos/, for example "index.html", "pages/login.html" or "tokens.css". `
            + `Segments separated by "/"; "..", leading dots, absolute paths and workbench-managed names `
            + `(design.json, tweaks.json, annotations.json, page-settings.json) are rejected. Allowed extensions: ${EXTENSION_LIST}.`,
        },
        content: {
          type: 'string',
          description: `Complete UTF-8 text of the file, overwritten wholesale. At most ${UI_DEMO_LIMIT} characters.`,
        },
      },
      required: ['path', 'content'],
      additionalProperties: false,
    },
    output: { schema: WRITE_OUTPUT, render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }] },
    async execute(args) {
      const content = args?.content
      if (typeof content !== 'string' || content.trim() === '') {
        throw new Error('content must be a non-empty string.')
      }
      if (content.length > UI_DEMO_LIMIT) {
        throw new Error(`content must be at most ${UI_DEMO_LIMIT} characters; split big screens into shared css/json instead of one huge file.`)
      }
      const target = uiDemoPath(root, args?.path)
      if (target.error) throw new Error(target.error)
      try {
        await mkdir(path.dirname(target.path), { recursive: true })
        // Containment: design/demos must be a real directory of the real
        // workspace (a symlink pointing outside refuses the write), and the
        // file's directory must resolve inside that real root.
        const rootReal = await realDemoRoot(workspaceRoot)
        if (rootReal === undefined) {
          throw new Error(`${UI_DEMO_ROOT_REL} is not a real directory of the workspace; refusing to write outside it.`)
        }
        const dirReal = await realpath(path.dirname(target.path))
        if (dirReal !== rootReal && !dirReal.startsWith(rootReal + path.sep)) {
          throw new Error('path must stay inside design/demos/.')
        }
        await writeFile(target.path, content, 'utf8')
      } catch (error) {
        throw new Error(`cannot write the ui demo ${target.path}: ${error instanceof Error ? error.message : String(error)}`)
      }
      const { total } = await scanDemos(root)
      return { path: target.path, bytes: Buffer.byteLength(content, 'utf8'), total }
    },
  }
  // Exact-string editing for an existing demo file. The PM has no generic
  // edit tool (write/edit stay refused for the role), so without this every
  // one-line change would rewrite the whole page and risk dropping content.
  const editTool = {
    name: UI_DEMO_EDIT_TOOL,
    description: 'Replace an exact string inside one existing UI demo file under design/demos/. '
      + 'Use it for small changes instead of rewriting the whole file with write_ui_demo. '
      + 'The path policy is identical to write_ui_demo, and the file must already exist.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        path: {
          type: 'string',
          description: `File path relative to ${UI_DEMO_ROOT_REL}/, for example "index.html" or "pages/login.html". `
            + `Same rules as ${UI_DEMO_TOOL}: "/" separated, no "..", no leading dots, no absolute paths, `
            + `no workbench-managed names. Allowed extensions: ${EXTENSION_LIST}.`,
        },
        old_string: {
          type: 'string',
          description: 'Exact text to replace, copied from the current file. It must occur exactly once unless replace_all is true; include enough surrounding context to be unique.',
        },
        new_string: {
          type: 'string',
          description: 'Replacement text. Use an empty string to delete the matched text.',
        },
        replace_all: {
          type: 'boolean',
          description: 'Replace every occurrence instead of requiring a unique match.',
        },
      },
      required: ['path', 'old_string', 'new_string'],
    },
    output: { schema: EDIT_OUTPUT, render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }] },
    async execute(args) {
      const oldString = args?.old_string
      const newString = args?.new_string
      if (typeof oldString !== 'string' || oldString === '') {
        throw new Error('old_string must be a non-empty string.')
      }
      if (typeof newString !== 'string') {
        throw new Error('new_string must be a string; use "" to delete the match.')
      }
      const target = uiDemoPath(root, args?.path)
      if (target.error) throw new Error(target.error)
      let current
      try {
        current = await readFile(target.path, 'utf8')
      } catch {
        throw new Error(`ui demo ${target.relative} does not exist; create it with ${UI_DEMO_TOOL} first.`)
      }
      const occurrences = current.split(oldString).length - 1
      if (occurrences === 0) {
        throw new Error(`old_string was not found in ${target.relative}; read the file and copy the exact text.`)
      }
      if (occurrences > 1 && args?.replace_all !== true) {
        throw new Error(`old_string occurs ${occurrences} times in ${target.relative}; add more context to make it unique, or pass replace_all: true.`)
      }
      // Both branches keep the replacement literal: a function replacer and
      // split/join never interpret   const listTool = { or $1 inside new_string.
      const next = args?.replace_all === true
        ? current.split(oldString).join(newString)
        : current.replace(oldString, () => newString)
      if (next === current) {
        throw new Error('the replacement produced identical content; nothing was written.')
      }
      if (next.length > UI_DEMO_LIMIT) {
        throw new Error(`the edited file would exceed ${UI_DEMO_LIMIT} characters; split the page instead.`)
      }
      try {
        await assertInsideDemoRoot(workspaceRoot, target.path)
        await writeFile(target.path, next, 'utf8')
      } catch (error) {
        throw new Error(`cannot edit the ui demo ${target.path}: ${error instanceof Error ? error.message : String(error)}`)
      }
      return {
        path: target.path,
        bytes: Buffer.byteLength(next, 'utf8'),
        replaced: args?.replace_all === true ? occurrences : 1,
      }
    },
  }
  const listTool = {
    name: UI_DEMO_LIST_TOOL,
    description: 'List the UI demo files under design/demos/ (path, size, last update). '
      + 'Use it to check your own demo before reporting the folder and page list to the Lead.',
    parameters: { type: 'object' },
    output: { schema: LIST_OUTPUT, render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }] },
    async execute() {
      // A demo root that is not a real workspace directory lists nothing.
      const rootReal = await realDemoRoot(workspaceRoot).catch(() => undefined)
      if (rootReal === undefined) return { demos: [], total: 0 }
      return await scanDemos(rootReal)
    },
  }
  return [writeTool, listTool, editTool]
}

/** Persona addendum for the PM: where the demo lives and how it flows to the Team. */
export const PM_DESIGN_GUIDANCE = [
  '### UI demo（PM 唯一的写文件权限）',
  `写新文件用 ${UI_DEMO_TOOL}；改已有文件用 ${UI_DEMO_EDIT_TOOL}，按精确文本替换（`
    + `old_string → new_string，可用 replace_all），不必为改一行而整页重写；用 ${UI_DEMO_LIST_TOOL} 查看已有文件。`
    + `三者都只能写 ${UI_DEMO_ROOT_REL}/ 下的文本文件（html/htm/css/js/mjs/svg/json，单文件最多 ${UI_DEMO_LIMIT} 字符），`
    + `目录自动创建；设计工作台管理的文件（design.json、tweaks.json 等）写不了，其余路径都写不了。`,
  '按「一屏一个 HTML」组织 demo：入口 index.html，多屏写同一目录并用真链接互串（返回箭头用 data-back）；'
    + '共享样式放 tokens.css 与 app.css，图标画进 icons.svg，可点原型的数据放 mock.json（不要写脚本）；'
    + '不引用外网图片和字体，图片用 data URI 内联。这套目录就是右侧「设计工作台」的设计目录格式，写完可直接打开预览。',
  '改一处就只改那一处：old_string 要带足上下文保证唯一；出现多次时先扩上下文，或明确用 replace_all。',
  '你没有终端和浏览器工具，无法自己截图或按设备尺寸验收；写完把 demo 目录与页面清单报给 Lead，'
    + '由 Lead 安排 TSE/DEV 在浏览器里按真实尺寸检查并给回执。',
  'demo 确认后，实现由 DEV 接手；你的职责是评审实现是否符合设计规格，而不是自己改生产代码。',
].join('\n')
