/**
 * Team runtime compatibility.
 *
 * Two Team runtimes exist in the supported range:
 *
 * - DSH before the subagent-based Team rework exposes
 *   `ctx.agentTeams.{tryMembership,listMembers,spawnTeammate,sendMessage}` and
 *   owns roster, spawning and messaging itself.
 * - Current DSH (the `dsh-agent-team` package) keeps only the task board on
 *   `ctx.agentTeams` and moves membership, spawning and messaging to
 *   `@deepseek-ai/dsh-subagent`: `rootOf()`, `namesOf()`, `startActivation()`,
 *   `resolveName()` and `sendMessage()`.
 *
 * This module keeps the plugin's call sites on the original shape and maps
 * them onto whichever runtime the deployment provides. `tryMembership` is the
 * only capability probe: the legacy runtime is used when it still answers it.
 */

const APIS = new WeakMap()

/** One compatibility instance per plugin context. */
export function teamApi(ctx) {
  let api = APIS.get(ctx)
  if (api === undefined) {
    api = createTeamApi(ctx)
    APIS.set(ctx, api)
  }
  return api
}

/** Seconds a cached roster may be reused before it is refreshed in the background. */
const ROSTER_TTL_MS = 1000

function createTeamApi(ctx) {
  /** root session id -> { rows, at, pending } */
  const rosters = new Map()
  let guardDelivery
  function setDeliveryGuard(check) { guardDelivery = check }

  const serviceOf = (name) => {
    const direct = ctx?.[name]
    if (direct !== undefined && direct !== null) return direct
    return typeof ctx?.get === 'function' ? ctx.get(name) : undefined
  }

  const oldTeams = () => {
    const teams = serviceOf('agentTeams')
    if (teams === undefined || teams === null) return undefined
    return typeof teams.tryMembership === 'function'
      || typeof teams.listMembers === 'function'
      || typeof teams.spawnTeammate === 'function'
      || typeof teams.sendMessage === 'function'
      ? teams
      : undefined
  }

  const subagents = () => {
    const service = serviceOf('subagents')
    if (service === undefined || service === null) return undefined
    return typeof service.rootOf === 'function'
      || typeof service.startActivation === 'function'
      || typeof service.listDescendants === 'function'
      ? service
      : undefined
  }

  function tryMembership(agent) {
    const old = oldTeams()
    if (typeof old?.tryMembership === 'function') return old.tryMembership(agent)
    const service = subagents()
    if (service === undefined || typeof service.rootOf !== 'function' || agent === undefined || agent === null) return undefined
    let root
    try {
      root = service.rootOf(agent)
    } catch {
      root = undefined
    }
    if (root === undefined || root === null) {
      // Fallback: a member woken through a parked inbox can run its whole
      // turn while the runtime owner registry never restores its activation,
      // so rootOf throws "no active runtime owner" and the role surface is
      // never installed. Resolve the root through the session header instead:
      // a subagent of a live agent belongs to that agent's subagent tree.
      root = headerRootOf(agent)
      if (root === undefined) return undefined
    }
    let names
    try {
      names = service.namesOf?.(agent)
    } catch {
      names = undefined
    }
    let self = typeof names?.self === 'string' && names.self !== ''
      ? names.self
      : (root.id === agent.id ? 'lead' : String(agent.id))
    if (self === String(agent.id)) {
      // The durable roster knows the member's real name; prefer it over the
      // raw id so personas and routing address the member the same way the
      // Lead does.
      const rows = rosterOf(root).rows
      const hit = rows.find((row) => row.id === agent.session?.id || row.id === agent.id)
      if (hit !== undefined && typeof hit.name === 'string' && hit.name !== '') self = hit.name
    }
    return { role: root.id === agent.id ? 'lead' : 'teammate', root, name: self }
  }

  /** Root through the session header: a live parent of a subagent agent. */
  function headerRootOf(agent) {
    try {
      const header = agent?.session?.header
      if (header?.origin !== 'subagent' || typeof header?.parentSession !== 'string' || header.parentSession === '') return undefined
      const list = typeof ctx?.agents?.list === 'function' ? ctx.agents.list() : []
      const parent = list.find((candidate) => candidate?.id === header.parentSession
        || candidate?.session?.id === header.parentSession)
      if (parent === undefined || parent === agent || typeof parent.id !== 'string') return undefined
      return parent
    } catch {
      return undefined
    }
  }

  function rosterOf(root) {
    let entry = rosters.get(root.id)
    if (entry === undefined) {
      entry = { rows: [], at: 0, pending: undefined }
      rosters.set(root.id, entry)
    }
    return entry
  }

  /** Read the durable child catalog and cache it on the root entry. */
  function refresh(root) {
    const service = subagents()
    if (service === undefined) return Promise.resolve([])
    const entry = rosterOf(root)
    if (entry.pending !== undefined) return entry.pending
    const rootSessionId = root.session?.id
    if (rootSessionId === undefined) return Promise.resolve(entry.rows)
    entry.pending = Promise.resolve()
      .then(() => service.listDescendants(rootSessionId))
      .then((list) => {
        if (!Array.isArray(list)) throw new Error('Member catalog unavailable')
        const rows = []
        for (const item of Array.isArray(list) ? list : []) {
          if (item?.kind !== 'child') continue
          const name = typeof item.name === 'string' && item.name !== '' ? item.name : String(item.id)
          rows.push({
            name,
            id: item.id,
            role: 'teammate',
            // The catalog reports residency, not a durable outcome: "running"
            // vs "inactive". The plugin only distinguishes failed members.
            status: item.activity === 'running' ? 'running' : ['inactive', 'idle'].includes(item.activity) ? 'idle' : 'unknown',
            context: 'fresh',
          })
        }
        entry.rows = rows
        entry.error = undefined
        entry.at = Date.now()
        return rows
      })
      .catch(error => {
        entry.error = error
        return entry.rows
      })
      .finally(() => {
        entry.pending = undefined
        entry.at = Date.now()
      })
    return entry.pending
  }

  function listMembers(agent) {
    const old = oldTeams()
    if (typeof old?.listMembers === 'function') return old.listMembers(agent)
    const membership = tryMembership(agent)
    if (membership === undefined) return []
    const entry = rosterOf(membership.root)
    if (Date.now() - entry.at > ROSTER_TTL_MS) void refresh(membership.root)
    return entry.rows
  }

  /** Await a fresh roster; spawning uses this so reuse does not race the cache. */
  async function refreshMembers(agent, { strict = false, timeout = 5000 } = {}) {
    if (!strict) return fetchMembers(agent, false)
    let timer
    try {
      return await Promise.race([fetchMembers(agent, true), new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Member refresh timed out')), timeout)
        timer.unref?.()
      })])
    } finally {
      clearTimeout(timer)
    }
  }

  async function fetchMembers(agent, strict) {
    const old = oldTeams()
    if (typeof old?.listMembers === 'function') {
      const rows = await old.listMembers(agent)
      if (strict && !Array.isArray(rows)) throw new Error('Member catalog unavailable')
      return rows
    }
    const membership = tryMembership(agent)
    if (strict && !membership?.root?.session?.id) throw new Error('Cannot verify team membership')
    if (membership === undefined) return []
    const rows = await refresh(membership.root)
    if (strict && rosterOf(membership.root).error) throw rosterOf(membership.root).error
    return rows
  }

  function verifiedMembers(agent) {
    const old = oldTeams()
    if (typeof old?.listMembers === 'function') {
      try {
        return old.listMembers(agent)
      } catch {
        return undefined
      }
    }
    const membership = tryMembership(agent)
    if (!membership) return undefined
    const entry = rosterOf(membership.root)
    if (entry.error || !entry.at || Date.now() - entry.at > ROSTER_TTL_MS) {
      void refresh(membership.root)
      return undefined
    }
    return entry.rows
  }

  /**
   * Legacy runtime spawn. The old `spawnTeammate` drives `subagents.startActivation`
   * internally, so keep the composition overrides on that inner call and put the
   * service back afterwards.
   */
  // The legacy runtime temporarily overrides a shared service. Serialize only
  // the activation handshake so concurrent project launches restore it in order.
  let legacyQueue = Promise.resolve()
  async function spawnLegacy(old, caller, options) {
    const service = subagents()
    const original = service?.startActivation
    const blocks = Array.isArray(options?.prompt)
      ? options.prompt
      : [{ type: 'text', text: String(options?.prompt ?? '') }]
    const handshake = blocks.some((block) => block?.type === 'text'
      && typeof block.text === 'string'
      && block.text.includes('[[TEAM_HANDSHAKE]]'))
    let restore = false
    if (typeof original === 'function') {
      try {
        service.startActivation = async (spec) => original.call(service, {
          ...spec,
          ...(handshake ? { delivery: 'caller' } : {}),
          request: { ...(spec.request ?? {}), agentPreset: 'standard' },
        })
        restore = true
      } catch {
        // A non-writable service keeps the previous behaviour.
      }
    }
    try {
      return await old.spawnTeammate(caller, options)
    } finally {
      if (restore) {
        try {
          service.startActivation = original
        } catch {
          // The service will be recreated with the plugin scope.
        }
      }
    }
  }

  async function spawnTeammate(caller, options = {}) {
    const old = oldTeams()
    if (typeof old?.spawnTeammate === 'function') {
      if (!subagents()?.startActivation) return old.spawnTeammate(caller, options)
      const pending = legacyQueue.then(() => spawnLegacy(old, caller, options))
      legacyQueue = pending.catch(() => undefined)
      return pending
    }
    const service = subagents()
    if (service === undefined || typeof service.startActivation !== 'function') {
      throw new Error('this deployment provides no subagent service; Agent Teams cannot spawn members')
    }
    const { name, description, prompt, context, provider, signal } = options
    const kind = context === 'fork' ? 'fork' : 'fresh'
    const blocks = Array.isArray(prompt) ? prompt : [{ type: 'text', text: String(prompt ?? '') }]
    const handshake = blocks.some((block) => block?.type === 'text'
      && typeof block.text === 'string'
      && block.text.includes('[[TEAM_HANDSHAKE]]'))
    const activation = await service.startActivation({
      provider: typeof provider === 'string' && provider !== '' ? provider : (kind === 'fork' ? 'fork' : 'spawn'),
      label: typeof description === 'string' && description !== ''
        ? description
        : (typeof name === 'string' && name !== '' ? name : 'teammate'),
      ...(typeof name === 'string' && name !== '' ? { name } : {}),
      prompt: blocks,
      parent: caller,
      signal: signal ?? new AbortController().signal,
      delivery: handshake ? 'caller' : 'parent',
      // A fresh child must not inherit the Lead-only composition. Fork
      // providers reject an independent preset, so only spawn asks for it.
      ...(kind === 'fresh' ? { agentPreset: 'standard' } : {}),
    })
    const membership = tryMembership(caller)
    const memberName = typeof activation?.name === 'string' && activation.name !== ''
      ? activation.name
      : (typeof name === 'string' ? name : 'teammate')
    if (membership !== undefined) {
      const entry = rosterOf(membership.root)
      entry.rows = [
        ...entry.rows.filter((row) => row.name !== memberName),
        { name: memberName, id: activation?.childId, role: 'teammate', status: 'running', context: kind },
      ]
      entry.at = Date.now()
      void refresh(membership.root)
    }
    return { member: { name: memberName, status: 'running', context: kind }, activation }
  }

  async function sendMessage(caller, options = {}) {
    guardDelivery?.(caller, options.target)
    const old = oldTeams()
    if (typeof old?.sendMessage === 'function') return old.sendMessage(caller, options)
    const service = subagents()
    if (service === undefined || typeof service.sendMessage !== 'function') {
      throw new Error('this deployment provides no subagent messaging; Agent Teams cannot reach members')
    }
    const { target, content, signal } = options
    const abort = signal ?? new AbortController().signal
    const targetId = await service.resolveName(caller, String(target), abort)
    guardDelivery?.(caller, target)
    const blocks = Array.isArray(content) ? content : [{ type: 'text', text: String(content ?? '') }]
    return service.sendMessage(caller, targetId, blocks, { signal: abort })
  }

  return { tryMembership, listMembers, refreshMembers, verifiedMembers, spawnTeammate, sendMessage, setDeliveryGuard }
}
