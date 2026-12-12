import { z } from 'zod'
import { digest, projectPlan } from './product.js'

const text = z.string().trim().min(1).max(200)
const sha = z.string().regex(/^[0-9a-f]{64}$/)
const component = z.strictObject({
  project: text, commit: z.string().regex(/^[0-9a-f]{40}(?:[0-9a-f]{24})?$/),
  version: text, artifactSha256: sha,
})
const candidate = z.strictObject({
  product: text, releaseId: text, environment: z.literal('production'),
  features: z.array(text).min(1).max(100),
  revision: sha, policyVersion: text, rollbackId: text,
  components: z.array(component).min(1).max(16),
})
const evidence = z.strictObject({
  check: text, digest: sha, jobId: text, result: z.literal('passed'),
  completedAt: z.number().int(), executed: z.number().int().positive(), skipped: z.literal(0),
})
const approval = z.strictObject({
  digest: sha, approver: text, approvedAt: z.number().int(), expiresAt: z.number().int(),
})
const bundle = z.strictObject({ candidate, evidence: z.array(evidence).max(2048), approval })

export function releaseDigest(input) {
  return digest(JSON.stringify(candidate.parse(input)))
}

// The adapter supplies the candidate, independent evidence and human approval.
// Model text, gate keys and workspace JSON are never accepted as approvals.
export function checkRelease(product, releaseId, input, now = Date.now()) {
  const parsed = bundle.safeParse(input)
  if (!parsed.success) return { ready: false, missing: ['Invalid or incomplete delivery record'] }
  const { candidate: c, evidence: reports, approval: sign } = parsed.data
  const hash = releaseDigest(c)
  const missing = []
  const targets = c.components.map(item => item.project)
  if (c.product !== product.product || c.releaseId !== releaseId || c.revision !== product.revision
      || new Set(targets).size !== targets.length || targets.some(id => !product.projects.has(id))) {
    return { ready: false, missing: ['Product, release, revision or project mismatch'] }
  }
  const required = new Set(['integration', 'rollback', 'business-invariants', 'architecture'])
  for (const id of projectPlan(product, '', targets).verify) {
    const p = product.projects.get(id)
    for (const check of ['cr', 'tse', 'contract', ...p.checks]) required.add(id + ':' + check)
    for (const version of p.supportedVersions) required.add(id + ':compat:' + version)
  }
  if (reports.length !== new Set(reports.map(r => r.check)).size) missing.push('Duplicate results')
  for (const key of required) {
    const report = reports.find(r => r.check === key)
    if (!report || report.digest !== hash || report.completedAt > sign.approvedAt
        || report.completedAt < now - 4 * 3600_000) missing.push(key)
  }
  if (sign.digest !== hash || sign.approvedAt > now || sign.expiresAt <= now) missing.push('Current production approval')
  return { ready: !missing.length, missing, digest: hash, candidate: c }
}

export async function delivery(adapter, product, releaseId, action, expectedDigest, beforePromote) {
  if (!adapter?.inspect) return { ready: false, missing: ['No trusted teamDelivery adapter installed'] }
  const request = { product: product.product, releaseId, environment: 'production', revision: product.revision }
  if (action === 'status') {
    if (!expectedDigest || !adapter.status) throw new Error('A release digest and status adapter are required')
    const status = await adapter.status({ ...request, digest: expectedDigest })
    if (status?.digest !== expectedDigest || status?.releaseId !== releaseId) throw new Error('Mismatched deployment status')
    return { releaseId, digest: expectedDigest, status: status.state, runId: status.runId,
      verified: status.state === 'deployed' && status.runningDigest === expectedDigest && status.healthy === true }
  }
  const decision = checkRelease(product, releaseId, await adapter.inspect(request))
  if (!decision.ready || action === 'inspect') return decision
  if (action !== 'promote' || !adapter.promote || expectedDigest !== decision.digest) {
    return { ready: false, missing: ['Inspect the exact candidate and verify the delivery adapter first'] }
  }
  // The protected service must atomically revalidate, lock the environment,
  // and deduplicate on this digest before starting an actual rollout.
  beforePromote?.(decision.candidate)
  const receipt = await adapter.promote({ ...request, digest: decision.digest, idempotencyKey: decision.digest })
  if (!receipt?.runId || receipt.digest !== decision.digest) throw new Error('Delivery status unknown. Reconcile before retrying.')
  return { ...decision, runId: receipt.runId, status: 'submitted' }
}
