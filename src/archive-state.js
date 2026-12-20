/**
 * Archived Sessions stay out of the Team plugin.
 *
 * The host owns the durable archive set (`workspaceRegistry.archivedSessionIds`)
 * and already gates archived Sessions at `agent/pre-step`. The plugin must
 * additionally stop installing or keeping any Team surface for them, and must
 * never wake an archived Lead with a watchdog or panel notice: a Session that
 * was archived while still resident in memory is otherwise still treated as a
 * live Team Lead.
 */

/** Current archived Session ids; [] when the host has no archive registry. */
export function archiveIdsOf(ctx) {
  try {
    const registry = typeof ctx?.get === 'function' ? ctx.get('workspaceRegistry') : ctx?.workspaceRegistry
    const ids = registry?.archivedSessionIds
    return Array.isArray(ids) ? ids : []
  } catch {
    return []
  }
}

/**
 * Whether one Agent's Session (or a Session above it in its subagent lineage)
 * is archived. Mirrors the host's own archived-session gate: only subagent
 * origin is followed; a fork is an independent conversation.
 */
export function isArchivedAgent(ctx, agent) {
  if (agent === undefined || agent === null) return false
  const archived = archiveIdsOf(ctx)
  if (archived.length === 0) return false
  const contains = (id) => typeof id === 'string' && archived.includes(id)
  try {
    const session = agent.session
    if (contains(agent.id) || contains(session?.id) || contains(session?.header?.id)) return true
    let sessions
    try {
      sessions = typeof ctx?.get === 'function' ? ctx.get('sessions') : ctx?.sessions
    } catch {
      sessions = undefined
    }
    let header = session?.header
    const visited = new Set()
    while (header !== undefined && header !== null) {
      const id = header.id
      if (contains(id)) return true
      if (typeof id === 'string') {
        if (visited.has(id)) return false
        visited.add(id)
      }
      if (header.origin !== 'subagent' || typeof header.parentSession !== 'string') return false
      const parent = sessions?.get?.(header.parentSession)
      if (parent === undefined) return contains(header.parentSession)
      header = parent.header
    }
  } catch {
    return false
  }
  return false
}
