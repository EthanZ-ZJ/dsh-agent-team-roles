import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { z } from 'zod'
import { pathFromArgs } from './gates.js'

const id = z.string().regex(/^[a-z][a-z0-9-]{0,31}$/)
const text = z.string().trim().min(1).max(200)
const files = z.array(text).max(24)
const manifest = z.strictObject({
  product: id,
  invariants: z.array(text).max(16).default([]),
  contracts: files.min(1),
  projects: z.array(z.strictObject({
    id,
    path: text,
    aliases: z.array(text).max(12).default([]),
    dependsOn: z.array(id).max(12).default([]),
    contracts: files.default([]),
    checks: z.array(id).min(1).max(32),
    supportedVersions: z.array(text).max(32).default([]),
  })).min(1).max(16),
})

export const digest = value => createHash('sha256').update(value).digest('hex')

const managed = new WeakSet()
export function productOf(root) {
  const product = loadProduct(root?.session?.header?.cwd)
  if (product) managed.add(root)
  else if (managed.has(root)) throw new Error('Product manifest removed. Restore it before continuing.')
  return product
}

export function projectBucket(teamId, project) {
  return project ? JSON.stringify([teamId, project]) : teamId
}

function inside(root, file) {
  const rel = path.relative(root, file)
  return rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel)
}

// Reject links even on a not-yet-created write target. The host resolves
// relative paths from the session cwd, never from a model-provided cwd.
function contained(root, name) {
  const file = path.resolve(root, name)
  if (!inside(root, file)) throw new Error('Path outside workspace: ' + name)
  for (let p = file; path.relative(root, p) !== ''; p = path.dirname(p)) {
    const stat = fs.lstatSync(p, { throwIfNoEntry: false })
    if (stat?.isSymbolicLink() || (stat?.isFile() && stat.nlink > 1)) throw new Error('Linked path: ' + name)
    if (path.dirname(p) === p) throw new Error('Invalid workspace path')
  }
  return file
}

function read(root, name) {
  const file = contained(root, name)
  const stat = fs.statSync(file)
  if (!stat.isFile() || stat.size > 1024 * 1024) throw new Error('Invalid contract file: ' + name)
  return fs.readFileSync(file, 'utf8')
}

export function loadProduct(cwd) {
  if (!cwd || !path.isAbsolute(cwd)) return undefined
  const file = '.dsh/product.json'
  if (!fs.lstatSync(path.join(cwd, file), { throwIfNoEntry: false })) return undefined
  const root = fs.realpathSync(cwd)
  const data = manifest.parse(JSON.parse(read(root, file)))
  const projects = new Map()
  for (const p of data.projects) {
    const dir = contained(root, p.path)
    if (dir === root || !fs.statSync(dir).isDirectory() || projects.has(p.id)
      || [...projects.values()].some(other => inside(other.dir, dir) || inside(dir, other.dir))) {
      throw new Error('Duplicate or overlapping project: ' + p.id)
    }
    projects.set(p.id, { ...p, dir })
  }
  const visited = new Set()
  function visit(key, stack = []) {
    if (visited.has(key)) return
    const p = projects.get(key)
    if (!p || stack.includes(key)) throw new Error('Unknown or cyclic project dependency: ' + key)
    for (const dep of p.dependsOn) visit(dep, [...stack, key])
    visited.add(key)
  }
  for (const key of projects.keys()) visit(key)
  const contracts = [...new Set([...data.contracts, ...data.projects.flatMap(p => p.contracts)])]
  if (contracts.length > 32) throw new Error('At most 32 contract files per product')
  let bytes = 0
  const hashes = contracts.map(name => {
    const content = read(root, name)
    bytes += Buffer.byteLength(content)
    if (bytes > 2 * 1024 * 1024) throw new Error('Contract files exceed 2 MiB. Use a concise contract index.')
    return [name, digest(content)]
  })
  return { ...data, projects, root, contracts, revision: digest(JSON.stringify([data, hashes])) }
}

export function projectPlan(product, task, explicit) {
  const lower = task.toLowerCase()
  const targets = explicit ?? [...product.projects.values()]
    .filter(p => [p.id, ...p.aliases].some(label => {
      const word = label.toLowerCase()
      if (!/^[a-z0-9-]+$/.test(word)) return lower.includes(word)
      return lower.split(/[^a-z0-9-]+/).includes(word)
    })).map(p => p.id)
  const selected = new Set(targets)
  // A change in a client needs its dependencies. It need not retest all
  // its siblings unless the shared provider also changes.
  const upstream = new Set(targets)
  const downstream = new Set(targets)
  for (const key of upstream) {
    const project = product.projects.get(key)
    if (!project) throw new Error('Unknown project: ' + key)
    for (const dep of project.dependsOn) upstream.add(dep)
  }
  for (const key of downstream) {
    for (const candidate of product.projects.values()) {
      if (candidate.dependsOn.includes(key)) downstream.add(candidate.id)
    }
  }
  return { targets: [...selected], verify: [...new Set([...upstream, ...downstream])] }
}

export function productGuide(product, project) {
  const entries = project ? [product.projects.get(project)] : [...product.projects.values()]
  if (entries.some(p => !p)) throw new Error('Project removed. Reconcile the task before proceeding.')
  return [
    'Product ' + product.product + ' | contract revision ' + product.revision,
    ...product.invariants.map(rule => 'Required invariant: ' + rule),
    ...entries.map(p => p.id + ' → ' + p.path + ' | depends on ' + (p.dependsOn.join(', ') || 'none')
      + ' | checks ' + p.checks.join(', ') + ' | supported ' + p.supportedVersions.join(', ')),
    'Read applicable contracts before work: ' + product.contracts.join(', '),
    'Shared contract changes require SE review. Only edit your own project. Use paths from the team root.',
  ].join('\n')
}

export function guardProjectWrite(product, project, role, exec, cwd) {
  if (!['write', 'edit'].includes(exec.name)) return
  const item = product.projects.get(project)
  const name = pathFromArgs(exec.arguments)
  if (!item || !name || !['dev', 'tse'].includes(role)) return 'A scoped DEV or TSE task is required for writes.'
  const file = contained(product.root, path.resolve(cwd || product.root, name))
  const allowed = role === 'tse' ? path.join(item.dir, 'tests') : item.dir
  if (!inside(allowed, file) || inside(path.join(product.root, '.dsh'), file)
      || product.contracts.some(c => path.relative(path.resolve(product.root, c), file) === '')
      || path.relative(product.root, file).split(path.sep).some(part => part.toLowerCase() === '.git')) {
    return 'Write outside project scope or protected contract: ' + name
  }
}
