/**
 * One fixed design-mockup file for the PM role.
 *
 * The PM is otherwise read-only on purpose. This tool is the single exception:
 * it accepts HTML only (no path) and always overwrites the same file inside the
 * Team workspace, so a design mockup can be produced without granting general
 * filesystem writes or terminal access.
 */

import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

export const DESIGN_MOCKUP_TOOL = 'write_design_mockup'
export const DESIGN_MOCKUP_RELATIVE = path.join('design', 'mockup.html')
export const DESIGN_MOCKUP_LIMIT = 2_000_000

/** Absolute mockup path for one workspace root. */
export function designMockupPath(workspaceRoot) {
  return path.join(path.resolve(workspaceRoot), DESIGN_MOCKUP_RELATIVE)
}

/**
 * The PM's only write tool.
 *
 * @param options.workspaceRoot - Team workspace root captured at install time.
 * @returns one tool definition writing {@link designMockupPath}.
 */
export function createDesignMockupTool({ workspaceRoot }) {
  const filePath = designMockupPath(workspaceRoot)
  return {
    name: DESIGN_MOCKUP_TOOL,
    description: 'Write the Team design mockup HTML. This tool takes no path: it always overwrites the one design mockup file '
      + 'for this workspace and creates its directory. Use it for static style mockups only; production code, scripts and '
      + 'other files belong to DEV. Reply to the Lead with the mockup path after writing.',
    parameters: {
      type: 'object',
      properties: {
        html: {
          type: 'string',
          description: `Complete static HTML document (self-contained; reference design tokens or inline styles). At most ${DESIGN_MOCKUP_LIMIT} characters.`,
        },
      },
      required: ['html'],
      additionalProperties: false,
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
    },
    async execute(args) {
      const html = args?.html
      if (typeof html !== 'string' || html.trim() === '') {
        throw new Error('html must be a non-empty string.')
      }
      if (html.length > DESIGN_MOCKUP_LIMIT) {
        throw new Error(`html must be at most ${DESIGN_MOCKUP_LIMIT} characters; split the mockup into sections instead of one huge document.`)
      }
      try {
        await mkdir(path.dirname(filePath), { recursive: true })
        await writeFile(filePath, html, 'utf8')
      } catch (error) {
        throw new Error(`cannot write the design mockup ${filePath}: ${error instanceof Error ? error.message : String(error)}`)
      }
      return {
        path: filePath,
        bytes: Buffer.byteLength(html, 'utf8'),
        note: 'Design mockup written. This is the only file this role can write; hand implementation to DEV.',
      }
    },
  }
}

/** Persona addendum for the PM: where the one writable file lives and its limits. */
export const PM_DESIGN_GUIDANCE = [
  '### 设计样式稿（PM 唯一的写文件权限）',
  `你只能通过 ${DESIGN_MOCKUP_TOOL} 写一个文件：工作区的 ${DESIGN_MOCKUP_RELATIVE}。该工具不接受路径，不会也不能写其他文件；目录会自动创建，整文件覆盖。`,
  '用途仅限静态样式展示：真实尺寸的页面结构、配色、排版、组件与空/加载/错误/长文本状态、可点的交互示意、占位数据与标注。不要写生产代码、构建脚本、后端逻辑或测试；这些交 DEV/TSE。',
  '你没有终端和浏览器工具，无法自己截图或按设备尺寸验收；写完后把文件路径与页面清单报给 Lead，由 Lead 安排 TSE/DEV 在浏览器里按真实尺寸检查并给回执。',
  '样式稿确认后，实现由 DEV 接手；你的职责是评审实现是否符合设计规格，而不是自己改生产代码。',
].join('\n')
