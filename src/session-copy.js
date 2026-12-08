/**
 * Session copy and transcript export, folded into this bundle.
 *
 * Previously two separate local bundles: `@local/session-copy` duplicated a
 * Session tree into the workspace, and `@local/session-subagent-copy` listed the
 * descendant catalog so the browser could export Markdown transcripts. Both only
 * needed `connection.fetch` and the session services, both registered a
 * Session-menu action, and both were installed next to this plugin — so they now
 * live here as one host route pair with one menu group.
 *
 * Routes:
 *   POST /api/session.duplicate       { sessionId, titleSuffix? } -> { sessionId, copied }
 *   GET  /api/session.subagent-list   ?sessionId=<id>            -> { sessionId, entries }
 */

import { randomUUID } from 'node:crypto'

/** Copy one Session tree into durable logs owned by the copy. */
export const DUPLICATE_PATH = '/api/session.duplicate'

/** List one Session's durable subagent descendants. */
export const LIST_PATH = '/api/session.subagent-list'

/** Session format generation this module writes. */
const SESSION_FORMAT_VERSION = 4

/**
 * Register both session-surface routes.
 *
 * @param ctx - Host context carrying Connection and the session services.
 * @param options.register - effect registrar supplied by the caller.
 */
export function registerSessionCopyRoutes(ctx, register) {
  const connection = Reflect.get(ctx, 'connection')
  if (connection === undefined || typeof connection.fetch?.register !== 'function') return
  register(connection.fetch.register({
    path: DUPLICATE_PATH,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: (request) => duplicateResponse(ctx, request),
  }))
  register(connection.fetch.register({
    path: LIST_PATH,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: (request) => listDescendantsResponse(ctx, request),
  }))
}

/** Raised when a required Host service is unavailable. */
export class CopyUnavailableError extends Error {
  name = 'CopyUnavailableError'
}

/**
 * Copy one Session tree from one authenticated request.
 * @param ctx - Host context.
 * @param request - POST with a JSON body of `{ sessionId, titleSuffix? }`.
 */
async function duplicateResponse(ctx, request) {
  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: 'invalid JSON body' }, 400)
  }
  const sessionId = body?.sessionId
  const titleSuffix = body?.titleSuffix
  if (typeof sessionId !== 'string' || sessionId.length === 0) {
    return json({ error: 'missing or invalid sessionId' }, 400)
  }
  if (titleSuffix !== undefined && (typeof titleSuffix !== 'string' || titleSuffix.length > 40)) {
    return json({ error: 'invalid titleSuffix' }, 400)
  }
  try {
    const result = await duplicateSessionTree(ctx, {
      sourceSessionId: sessionId,
      ...(titleSuffix === undefined || titleSuffix.length === 0 ? {} : { titleSuffix }),
      signal: request.signal,
    })
    return json(result)
  } catch (error) {
    request.signal.throwIfAborted()
    if (isSessionNotFound(error)) return json({ error: 'session not found' }, 404)
    if (error instanceof CopyUnavailableError) return json({ error: error.message }, 503)
    // Every other failure stays opaque: it may carry absolute host paths.
    return json({ error: 'session copy failed' }, 500)
  }
}

/** List one Session's durable subagent descendants as JSON. */
async function listDescendantsResponse(ctx, request) {
  let sessionIdValue
  try {
    sessionIdValue = new URL(request.url).searchParams.get('sessionId')
  } catch {
    return json({ error: 'invalid request url' }, 400)
  }
  if (sessionIdValue === null || sessionIdValue.length === 0) {
    return json({ error: 'missing or invalid sessionId query parameter' }, 400)
  }
  const subagents = ctx.get('subagents')
  if (subagents === undefined || typeof subagents.listDescendants !== 'function') {
    return json({ error: 'subagent listing is unavailable: missing subagents service' }, 503)
  }
  let rows
  try {
    rows = await subagents.listDescendants(sessionIdValue, request.signal)
  } catch (error) {
    request.signal.throwIfAborted()
    if (isSessionNotFound(error)) return json({ error: 'session not found' }, 404)
    return json({ error: 'subagent listing failed' }, 500)
  }
  request.signal.throwIfAborted()
  const entries = []
  for (const row of rows) {
    if (row.kind !== 'child') continue
    entries.push({
      id: row.id,
      name: typeof row.name === 'string' ? row.name : undefined,
      path: typeof row.path === 'string' ? row.path : undefined,
      label: typeof row.label === 'string' ? row.label : undefined,
      mode: typeof row.mode === 'string' ? row.mode : undefined,
      depth: row.depth,
      parentId: row.parentId,
      activity: row.activity,
      hasChildren: row.hasChildren === true,
    })
  }
  return json({ sessionId: sessionIdValue, entries })
}

/**
 * Copy a Session and its local subagent Sessions into new durable logs.
 *
 * The root copy joins the source Session's workspace and keeps the source
 * title, optionally marked by `titleSuffix`. Subagent copies keep their tree
 * shape, stay hidden as subagent Sessions, and are not resumed.
 */
export async function duplicateSessionTree(ctx, options) {
  const { sourceSessionId, titleSuffix = '', signal } = options
  const query = ctx.get('sessionQuery')
  const persistence = ctx.get('sessionPersistence')
  if (query === undefined || persistence === undefined) {
    throw new CopyUnavailableError('session copy is unavailable: missing sessionQuery or sessionPersistence')
  }
  signal?.throwIfAborted()
  const root = await query.readSession(sourceSessionId)
  signal?.throwIfAborted()

  const rows = await readDescendants(ctx, sourceSessionId, signal)
  const copyable = rows.filter((row) => row.kind === 'child'
    && (row.mode === 'continuable' || row.mode === 'one-shot'))

  const baseCreatedAt = Date.now()
  const plan = new Map()
  plan.set(sourceSessionId, { id: `session-${randomUUID()}`, createdAt: baseCreatedAt })
  copyable.forEach((row, index) => {
    plan.set(row.id, { id: `session-${randomUUID()}`, createdAt: baseCreatedAt + index + 1 })
  })

  const parentOf = new Map()
  for (const row of copyable) parentOf.set(row.id, row.parentId)

  const rootPlan = plan.get(sourceSessionId)
  const rootHeader = sessionHeaderOf(root, {
    id: rootPlan.id,
    createdAt: rootPlan.createdAt,
    delegationDepth: 0,
  })
  const rewritten = rewriteEvents(root.events, { plan, titleSuffix })
  const origin = originEvent(rewritten, sourceSessionId)
  if (origin !== undefined) rewritten.push(origin)
  await writeSession(persistence, rootHeader, root.inheritedEventCount, rewritten)
  signal?.throwIfAborted()

  const cache = ctx.get('sessionProjectionCache')
  rememberSnapshot(cache, rootHeader, root.inheritedEventCount, rewritten)

  for (const row of copyable) {
    signal?.throwIfAborted()
    const snapshot = await query.readSession(row.id)
    const entry = plan.get(row.id)
    const parentSourceId = parentOf.get(row.id)
    const parentEntry = parentSourceId === undefined ? undefined : plan.get(parentSourceId)
    const newParentId = parentSourceId === sourceSessionId ? rootPlan.id : parentEntry?.id
    if (newParentId === undefined) continue
    const depth = typeof row.depth === 'number' ? row.depth : 1
    const header = sessionHeaderOf(snapshot, {
      id: entry.id,
      createdAt: entry.createdAt,
      delegationDepth: depth,
      parentSession: newParentId,
      isSubagent: true,
    })
    const events = rewriteEvents(snapshot.events, { plan, titleSuffix: '' })
    await writeSession(persistence, header, snapshot.inheritedEventCount, events)
    rememberSnapshot(cache, header, snapshot.inheritedEventCount, events)
  }

  await attachToWorkspace(ctx, rootHeader, rootPlan.id)
  return { sessionId: rootPlan.id, copied: 1 + copyable.length }
}

/** Read the durable subagent catalog below one Session. */
async function readDescendants(ctx, sessionId, signal) {
  const subagents = ctx.get('subagents')
  if (subagents === undefined || typeof subagents.listDescendants !== 'function') return []
  try {
    return await subagents.listDescendants(sessionId, signal)
  } catch {
    signal?.throwIfAborted()
    return []
  }
}

/** Build one copied Session header from its source snapshot. */
function sessionHeaderOf(snapshot, fields) {
  const source = snapshot.session
  return {
    version: SESSION_FORMAT_VERSION,
    id: fields.id,
    createdAt: fields.createdAt,
    ...(typeof source.cwd === 'string' ? { cwd: source.cwd } : {}),
    ...(fields.parentSession === undefined ? {} : { parentSession: fields.parentSession }),
    isSeeded: source.isSeeded === true,
    ...(fields.isSubagent ? { origin: 'subagent' } : {}),
    delegationDepth: fields.delegationDepth,
    ...(typeof source.agentPreset === 'string' ? { agentPreset: source.agentPreset } : {}),
  }
}

/**
 * Provenance marker appended to a copied root log.
 *
 * `ignorable` lets the Host keep the record without interpreting it; plugins
 * that key state per root Session read it and rebind onto the copy.
 */
function originEvent(events, sourceSessionId) {
  if (typeof sourceSessionId !== 'string' || sourceSessionId.length === 0) return undefined
  const last = events.length > 0 ? events[events.length - 1] : undefined
  const seq = typeof last?.seq === 'number' ? last.seq + 1 : events.length
  const now = Date.now()
  return { type: 'session-copy/origin', seq, time: now, ignorable: true, data: { sourceSessionId, copiedAt: now } }
}

/** Rewrite the durable cross-Session links inside one copied log. */
export function rewriteEvents(events, context) {
  const { plan, titleSuffix = '' } = context
  return events.map((event) => {
    if (event.type === 'subagent/catalog') {
      const child = plan.get(event.data?.childId)
      if (child === undefined) return event
      return { ...event, data: { ...event.data, childId: child.id, childCreatedAt: child.createdAt } }
    }
    if (event.type === 'user/message') {
      const sender = event.data?.source?.senderSessionId
      const mapped = typeof sender === 'string' ? plan.get(sender) : undefined
      if (mapped === undefined) return event
      return { ...event, data: { ...event.data, source: { ...event.data.source, senderSessionId: mapped.id } } }
    }
    if (event.type === 'session/title' && titleSuffix.length > 0
      && typeof event.data?.title === 'string') {
      return { ...event, data: { ...event.data, title: `${event.data.title}${titleSuffix}` } }
    }
    return event
  })
}

/** Store one copied Session and wait for its durable materialization. */
async function writeSession(persistence, header, inheritedEventCount, events) {
  const handle = await persistence.create(header, { inheritedEventCount: inheritedEventCount ?? 0 })
  try {
    await handle.append(events)
    await handle.flush()
  } finally {
    await handle.close()
  }
}

/** Feed the derived session list cache without reading the new log back. */
function rememberSnapshot(cache, header, inheritedEventCount, events) {
  if (cache === undefined || typeof cache.coldSnapshot !== 'function') return
  try {
    cache.coldSnapshot(header, inheritedEventCount ?? 0, events)
  } catch {
    // A cache miss only costs a later read.
  }
}

/** Attach the copied root to the workspace that owns its directory. */
async function attachToWorkspace(ctx, header, sessionId) {
  const registry = ctx.get('workspaceRegistry')
  if (registry === undefined || typeof registry.resolveByPath !== 'function'
    || typeof header.cwd !== 'string') return
  try {
    const workspace = await registry.resolveByPath(header.cwd)
    if (workspace !== undefined) await workspace.attachSession(sessionId)
  } catch {
    // An unattached copy still exists; it simply shows outside a workspace.
  }
}

/** Whether the error reports a missing Session. */
function isSessionNotFound(error) {
  return error instanceof Error
    && 'code' in error
    && error.code === 'SESSION_QUERY_SESSION_NOT_FOUND'
}

/** Build one JSON response. */
function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}
