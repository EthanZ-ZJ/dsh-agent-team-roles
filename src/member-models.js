/**
 * Live member-model view: which model each teammate in a Team is actually using.
 *
 * Sources, in order of authority:
 *   1. the live Agent selection (`agent.model.current()`), exact while alive;
 *   2. the Lead- or auto-written route override (applies on next activation);
 *   3. the role's frozen route snapshot (the route that will be applied).
 *
 * Pure: every dependency arrives through arguments so the view can be tested.
 */

import { roleFallbacks } from './config.js'

/** Build a model selection without an effort override when the model default is wanted. */
export function modelSelection({ provider, model, reasoningEffort }) {
  return { provider, model, ...(reasoningEffort ? { reasoningEffort } : {}) }
}

/** Whether two route descriptors name the same provider/model pair. */
function sameRoute(left, right) {
  return left.provider === right.provider && left.model === right.model
}

/**
 * The routes a manual switch may pick for one role: its primary plus its
 * configured fallback chain, in order. A blank entry offers nothing.
 */
/** Resolve one switchable route by provider and model, or undefined. */
export function configuredRoute(role, provider, model) {
  return memberSwitchRoutes(role).find((route) => route.provider === provider && route.model === model)
}

export function memberSwitchRoutes(role) {
  const primary = {
    provider: role?.provider ?? '',
    model: role?.model ?? '',
    reasoningEffort: role?.reasoningEffort ?? '',
  }
  return [
    ...(primary.provider === '' || primary.model === '' ? [] : [{ ...primary, kind: 'primary', index: -1 }]),
    ...roleFallbacks(role)
      .map((entry, index) => ({
        provider: entry.provider,
        model: entry.model,
        reasoningEffort: entry.reasoningEffort ?? '',
        kind: 'fallback',
        index,
      }))
      .filter((entry) => entry.provider !== '' && entry.model !== ''),
  ]
}

/**
 * Describe one member's effective model route.
 *
 * @param input - { name, status, role, live?, override?, hasAgent }
 *   live: agent.model.current() result when the Agent is alive.
 *   override: { provider, model, reasoningEffort?, route, via, at } from a route switch.
 * @returns a serializable member view with a stable `source` label.
 */
export function describeMember({ name, status, role, live, override, hasAgent = false }) {
  const primary = {
    provider: role?.provider ?? '',
    model: role?.model ?? '',
    reasoningEffort: role?.reasoningEffort ?? '',
  }
  const chain = roleFallbacks(role)
  const fallback = chain[0] ?? { provider: '', model: '', reasoningEffort: '' }
  const overrideSource = override?.route === 'primary'
    ? 'primary'
    : override?.route === 'manual'
      ? 'manual'
      : override?.via === 'auto' ? 'fallback-auto' : 'fallback-manual'
  const fromOverride = override === undefined
    ? undefined
    : {
        provider: override.provider ?? '',
        model: override.model ?? '',
        reasoningEffort: override.reasoningEffort ?? '',
        source: overrideSource,
        at: typeof override.at === 'number' ? override.at : 0,
      }
  let route
  let source
  let fallbackIndex = -1
  let pending = false
  if (live !== undefined && live !== null) {
    route = {
      provider: live.provider ?? '',
      model: live.model ?? '',
      reasoningEffort: live.reasoningEffort ?? '',
    }
    const matchesPrimary = route.provider !== '' && sameRoute(route, primary)
    const chainIndex = route.provider === '' ? -1 : chain.findIndex((entry) => sameRoute(route, entry))
    const matchesFallback = chainIndex >= 0
    if (fromOverride && sameRoute(route, fromOverride) && route.reasoningEffort === fromOverride.reasoningEffort) {
      source = fromOverride.source
      fallbackIndex = fromOverride.fallbackIndex ?? (chainIndex >= 0 ? chainIndex : 0)
    } else if (matchesFallback && !(matchesPrimary && chainIndex === -1)) {
      source = 'fallback-manual'
      fallbackIndex = chainIndex
    } else source = matchesPrimary ? 'primary' : 'session'
  } else if (fromOverride !== undefined) {
    route = fromOverride
    source = fromOverride.source
    pending = true
  } else {
    route = primary
    source = primary.provider === '' ? 'session' : 'primary'
    pending = !hasAgent
  }
  return {
    name,
    status: status ?? '',
    roleId: role?.id ?? '',
    roleName: role?.name ?? '',
    provider: route.provider ?? '',
    model: route.model ?? '',
    reasoningEffort: route.reasoningEffort ?? '',
    source,
    // A manual switch may only pick from the role's configured routes, so the
    // view carries that list instead of the whole host catalog.
    routes: memberSwitchRoutes(role),
    ...(source.startsWith('fallback') && fallbackIndex >= 0 ? { fallbackIndex } : {}),
    pending,
    ...(fromOverride?.at ? { changedAt: fromOverride.at } : {}),
  }
}

/**
 * Build one Team's view: the Lead's own route plus every teammate's.
 *
 * @param input - { rootId, leadSelection, roster, roleOf, liveOf, overrideOf }
 *   roster: [{ name, status }] teammates.
 *   roleOf(name): role definition or undefined.
 *   liveOf(name): ModelSelection | undefined from the live Agent.
 *   overrideOf(name): route override or undefined.
 */
export function buildRootView({ rootId, leadSelection, roster, roleOf, liveOf, overrideOf }) {
  const members = (Array.isArray(roster) ? roster : []).map((member) => describeMember({
    name: member.name,
    status: member.status,
    role: roleOf(member.name),
    live: liveOf(member.name),
    override: overrideOf(member.name),
    hasAgent: liveOf(member.name) !== undefined,
  }))
  return {
    rootId,
    lead: {
      provider: leadSelection?.provider ?? '',
      model: leadSelection?.model ?? '',
      reasoningEffort: leadSelection?.reasoningEffort ?? '',
    },
    members,
  }
}

/** Prefix route serving the live member-model view for every known Team. */
export function memberModelsRoute(listRoots) {
  return {
    kind: 'prefix',
    path: '/agent-team-roles/member-models',
    resource: async (request) => {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response(JSON.stringify({ error: 'method not allowed' }), {
          status: 405,
          headers: { 'content-type': 'application/json; charset=utf-8', allow: 'GET, HEAD' },
        })
      }
      const rootId = new URL(request.url).searchParams.get('rootId')
      let roots = []
      try {
        roots = await listRoots(rootId ?? undefined)
        if (rootId !== null) roots = roots.filter(root => root.rootId === rootId)
      } catch {
        if (rootId !== null) return Response.json({ error: 'Member roster unavailable' }, { status: 503 })
        roots = []
      }
      return new Response(JSON.stringify({ roots }), {
        status: 200,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
      })
    },
  }
}
