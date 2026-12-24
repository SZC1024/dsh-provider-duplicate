/**
 * Core provider duplication, validation, profile cloning, and Host operations
 * shared by the HTTP API routes and the `duplicate_model_provider` agent tool.
 *
 * Security invariant: plaintext credential values are resolved and written only
 * inside the Host process and never returned in API responses or tool results.
 */

export const PI_AI_NS = 'llm-pi-ai'
export const DEEPSEEK_NS = 'llm-deepseek'
export const DEEPSEEK_DEFAULT_BASE_URL = 'https://api.deepseek.com/anthropic'
export const DEEPSEEK_DEFAULT_KEY_ENV = 'DEEPSEEK_API_KEY'

export const ROUTE_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/
export const CREDENTIAL_REF_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/
export const LEGAL_API_KEY = /^[\x21-\x7E]+$/
export const ENV_LINE = /^[A-Z][A-Z0-9_]*=[^=]/

export const GEMINI_PROTOCOL = 'google-generative-ai'
export const GEMINI_LEVELS = Object.freeze(['minimal', 'low', 'medium', 'high', 'xhigh'])
export const DEFAULT_PROTOCOLS = Object.freeze([
  'openai-completions',
  'openai-responses',
  'anthropic-messages',
  'google-generative-ai',
])
export const DEFAULT_REASONING_LEVELS = Object.freeze([
  'off',
  'minimal',
  'low',
  'medium',
  'high',
  'xhigh',
  'max',
])

/** Provider-level pi-ai fields preserved across duplication outside the curated form fields. */
export const PRESERVABLE_PI_AI_FIELDS = Object.freeze([
  'cacheRetention',
  'retryPolicy',
  'headers',
  'compat',
  'defaultContextWindow',
  'defaultMaxTokens',
  'defaultInput',
  'reasoning',
  'thinkingBudgets',
  'transport',
  'timeoutMs',
  'websocketConnectTimeoutMs',
  'streamIdleTimeoutMs',
  'maxRequestImageBytes',
  'maxRequestImages',
  'imageOffloadCountQuantum',
  'requestImageBudgetCount',
  'requestImagePixelBudget',
  'requestImageMaxDimension',
  'requestImageMaxBytes',
])

/** DeepSeek-only model fields omitted when converting a DeepSeek model to a pi-ai model. */
const DEEPSEEK_ONLY_MODEL_FIELDS = new Set([
  'inputModalities',
  'systemPromptUpdate',
  'toolUpdate',
  'imagePixelBudget',
  'imageTargetBytes',
  'description',
])

/** Schemastery default values materialized into `desc.value` by `llm-pi-ai`'s Config schema. */
const PI_AI_SCHEMA_DEFAULTS = Object.freeze({
  defaultContextWindow: 1_000_000,
  defaultMaxTokens: 128_000,
  streamIdleTimeoutMs: 300_000,
  maxRequestImageBytes: 20 * 1024 * 1024,
  maxRequestImages: 50,
  requestImageBudgetCount: 20,
  requestImagePixelBudget: 2048 * 2048,
})

/** Object fields that Schemastery materializes as `{}` when omitted. */
const EMPTY_OBJECT_DEFAULT_FIELDS = new Set(['headers', 'compat', 'thinkingBudgets'])

/** Check whether a preserved-field value is just an empty materialized object or known schema default. */
function isDefaultPiAiField(field, value) {
  if (value === undefined || value === null) return true
  if (EMPTY_OBJECT_DEFAULT_FIELDS.has(field) && isRecord(value) && Object.keys(value).length === 0) return true
  if (field === 'defaultInput' && Array.isArray(value) && value.length === 1 && value[0] === 'text') return true
  if (Object.hasOwn(PI_AI_SCHEMA_DEFAULTS, field) && value === PI_AI_SCHEMA_DEFAULTS[field]) return true
  return false
}

/**
 * Pick the explicit advanced profile fields from the user override layer when available,
 * falling back to the resolved profile with Schemastery defaults stripped so `cordis.patch.yml`
 * never gets bloated with materialized defaults like `headers: {}` or `compat: {}`.
 */
export function extractExplicitProfile(userLayer, resolvedProfile, sourceKind) {
  const hasUser = isRecord(userLayer) && Object.keys(userLayer).length > 0
  if (sourceKind === 'deepseek') {
    return hasUser ? userLayer : (isRecord(resolvedProfile) ? resolvedProfile : {})
  }
  const candidate = hasUser ? userLayer : (isRecord(resolvedProfile) ? resolvedProfile : {})
  const cleaned = {}
  for (const [key, value] of Object.entries(candidate)) {
    if (value === undefined) continue
    if (EMPTY_OBJECT_DEFAULT_FIELDS.has(key) && isRecord(value) && Object.keys(value).length === 0) continue
    if (!hasUser && isDefaultPiAiField(key, value)) continue
    cleaned[key] = value
  }
  return cleaned
}

/** Check whether a value is a non-null, non-array plain object. */
export function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Read a non-empty trimmed string property from an object, or undefined. */
export function stringAt(source, key) {
  if (!isRecord(source)) return undefined
  const value = source[key]
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined
}

/** Walk a nested object by path segments, returning undefined on missing segments. */
export function getPath(root, path) {
  let cursor = root
  for (const segment of path) {
    if (!isRecord(cursor) || !Object.hasOwn(cursor, segment)) return undefined
    cursor = cursor[segment]
  }
  return cursor
}

/** Derive the conventional `<ROUTE>_API_KEY` credential reference from a provider route ID. */
export function deriveKeyRef(provider) {
  return `${provider.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}_API_KEY`
}

/** Return whether the given wire protocol requires an API key in pi-ai. */
export function protocolNeedsKey(protocol) {
  return protocol === GEMINI_PROTOCOL
}

/** Validate a HTTP/HTTPS base URL. */
export function isHttpUrl(value) {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (trimmed.length === 0) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

/** Validate a route ID against DSH's provider ID grammar and taken routes. */
export function validateRouteId(raw, takenSet) {
  if (typeof raw !== 'string') {
    return { ok: false, code: 'route_required', message: 'Provider ID is required.' }
  }
  const value = raw.trim()
  if (value.length === 0) {
    return { ok: false, code: 'route_required', message: 'Provider ID is required.' }
  }
  if (!ROUTE_PATTERN.test(value)) {
    return {
      ok: false,
      code: 'route_invalid',
      message: 'Provider ID must start with a lowercase letter and use only lowercase letters, digits, and single hyphens.',
    }
  }
  if (takenSet && takenSet.has(value)) {
    return { ok: false, code: 'route_taken', message: `Provider "${value}" already exists.` }
  }
  return { ok: true, value }
}

/** Validate a typed raw API key using the same rules as `dsh-credentials` and `ModelsSection`. */
export function validateApiKey(raw) {
  if (typeof raw !== 'string') {
    return { ok: false, code: 'key_blank', message: 'API key must be a non-empty string.' }
  }
  const value = raw.trim()
  if (value.length === 0) {
    return { ok: false, code: 'key_blank', message: 'API key cannot be blank.' }
  }
  const first = value[0]
  const quoted = (first === '"' || first === '\'' || first === '`') && value.length > 1 && value.endsWith(first)
  if (ENV_LINE.test(value) || quoted || !LEGAL_API_KEY.test(value)) {
    return { ok: false, code: 'key_invalid', message: 'API key contains illegal characters or wrapper syntax.' }
  }
  return { ok: true, value }
}

/** Generate a unique, valid suggested copy route ID from a source provider ID. */
export function suggestCopyId(sourceProvider, takenSet) {
  const taken = takenSet instanceof Set ? takenSet : new Set(takenSet ?? [])
  const normalized = String(sourceProvider ?? 'provider')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
  const base = /^[a-z]/.test(normalized) ? normalized : `p-${normalized || 'provider'}`
  const first = `${base}-copy`
  if (!taken.has(first)) return first
  for (let i = 2; i <= 999; i += 1) {
    const candidate = `${base}-copy-${i}`
    if (!taken.has(candidate)) return candidate
  }
  return `${base}-copy-${Date.now()}`
}

/**
 * Adapt a model's `reasoningEfforts` map to satisfy protocol constraints.
 * Returns `{ efforts, adapted }` where `efforts` is the normalized object or
 * `undefined` if no valid levels remain after adaptation.
 */
export function adaptReasoningEffortsForProtocol(efforts, protocol) {
  if (efforts === undefined || efforts === false) {
    return { efforts, adapted: false }
  }
  if (!isRecord(efforts)) {
    return { efforts: undefined, adapted: true }
  }
  if (protocol !== GEMINI_PROTOCOL) {
    return { efforts: structuredClone(efforts), adapted: false }
  }
  const allowed = new Set(GEMINI_LEVELS)
  const next = {}
  let adapted = false
  for (const [level, wire] of Object.entries(efforts)) {
    if (!allowed.has(level)) {
      adapted = true
      continue
    }
    if (wire !== level) {
      adapted = true
    }
    next[level] = level
  }
  if (Object.keys(next).length === 0) {
    return { efforts: undefined, adapted: true }
  }
  return { efforts: next, adapted }
}

/** Normalize one model object from either a pi-ai profile or a DeepSeek profile into pi-ai shape. */
export function normalizeSourceModel(raw, sourceKind) {
  if (!isRecord(raw)) return null
  const id = typeof raw.id === 'string' ? raw.id.trim() : ''
  if (id.length === 0) return null
  const out = {}
  for (const [key, value] of Object.entries(raw)) {
    if (value === undefined) continue
    if (sourceKind === 'deepseek' && DEEPSEEK_ONLY_MODEL_FIELDS.has(key)) continue
    if (key === 'compat' && isRecord(value) && Object.keys(value).length === 0) continue
    out[key] = structuredClone(value)
  }
  out.id = id
  if (typeof out.name === 'string') {
    const trimmedName = out.name.trim()
    if (trimmedName.length > 0) out.name = trimmedName
    else delete out.name
  } else {
    delete out.name
  }
  if (sourceKind === 'deepseek') {
    const modalities = Array.isArray(raw.inputModalities)
      ? raw.inputModalities.filter(item => item === 'text' || item === 'image')
      : []
    if (modalities.length > 0) {
      out.input = [...new Set(modalities)]
    }
  } else if (Array.isArray(out.input)) {
    const cleanInput = [...new Set(out.input.filter(item => item === 'text' || item === 'image'))]
    if (cleanInput.length > 0) out.input = cleanInput
    else delete out.input
  }
  return out
}

/** Validate and normalize a model list for saving into `llm-pi-ai.providers.<route>.models`. */
export function validateAndNormalizeModels(rawModels, protocol, { stripCompat = false } = {}) {
  if (!Array.isArray(rawModels) || rawModels.length === 0) {
    return { ok: false, code: 'models_required', message: 'At least one model is required.' }
  }
  const seen = new Set()
  const normalized = []
  let reasoningAdapted = false

  for (let i = 0; i < rawModels.length; i += 1) {
    const entry = rawModels[i]
    if (!isRecord(entry)) {
      return { ok: false, code: 'model_invalid', message: `Model ${i + 1} must be an object.` }
    }
    const id = typeof entry.id === 'string' ? entry.id.trim() : ''
    if (id.length === 0) {
      return { ok: false, code: 'model_id_required', message: `Model ${i + 1}: Model ID is required.` }
    }
    if (seen.has(id)) {
      return { ok: false, code: 'model_id_duplicate', message: `Model ${i + 1}: Duplicate model ID "${id}".` }
    }
    seen.add(id)

    const model = {}
    for (const [key, value] of Object.entries(entry)) {
      if (value === undefined) continue
      if (key === 'compat' && (stripCompat || (isRecord(value) && Object.keys(value).length === 0))) continue
      if (DEEPSEEK_ONLY_MODEL_FIELDS.has(key)) continue
      model[key] = structuredClone(value)
    }
    model.id = id

    if ('name' in model) {
      if (typeof model.name !== 'string') {
        return { ok: false, code: 'model_name_invalid', message: `Model ${i + 1}: Display name must be a string.` }
      }
      const trimmedName = model.name.trim()
      if (trimmedName.length === 0) delete model.name
      else model.name = trimmedName
    }

    for (const capField of ['contextWindow', 'maxTokens']) {
      if (capField in model) {
        const val = model[capField]
        if (val === null || val === '') {
          delete model[capField]
        } else if (typeof val !== 'number' || !Number.isInteger(val) || val <= 0) {
          return {
            ok: false,
            code: capField === 'contextWindow' ? 'model_context_invalid' : 'model_max_tokens_invalid',
            message: `Model ${i + 1}: ${capField} must be a positive integer.`,
          }
        }
      }
    }

    if ('input' in model) {
      if (!Array.isArray(model.input)) {
        return { ok: false, code: 'model_input_invalid', message: `Model ${i + 1}: Input types must be an array.` }
      }
      const cleanInput = [...new Set(model.input.filter(item => item === 'text' || item === 'image'))]
      if (cleanInput.length === 0) {
        return { ok: false, code: 'model_input_invalid', message: `Model ${i + 1}: Select at least one input type.` }
      }
      model.input = cleanInput
    }

    if ('reasoningEfforts' in model) {
      const rawEfforts = model.reasoningEfforts
      if (rawEfforts === undefined) {
        delete model.reasoningEfforts
      } else if (rawEfforts !== false) {
        if (!isRecord(rawEfforts)) {
          return {
            ok: false,
            code: 'model_reasoning_invalid',
            message: `Model ${i + 1}: reasoningEfforts must be an object or false.`,
          }
        }
        const { efforts, adapted } = adaptReasoningEffortsForProtocol(rawEfforts, protocol)
        if (adapted) reasoningAdapted = true
        if (efforts === undefined) {
          delete model.reasoningEfforts
        } else {
          const entries = Object.entries(efforts)
          const hasThinking = entries.some(([level]) => level !== 'off')
          const invalidValue = entries.some(([level, wire]) =>
            typeof wire === 'string' ? wire.trim().length === 0 : !(wire === null && level === 'off'),
          )
          if (!hasThinking) {
            return {
              ok: false,
              code: 'model_reasoning_needs_level',
              message: `Model ${i + 1}: Add at least one reasoning level besides off.`,
            }
          }
          if (invalidValue) {
            return {
              ok: false,
              code: 'model_reasoning_value_required',
              message: `Model ${i + 1}: Every reasoning level besides off requires a non-empty API value.`,
            }
          }
          model.reasoningEfforts = Object.fromEntries(
            entries.map(([level, wire]) => [level, typeof wire === 'string' ? wire.trim() : wire]),
          )
        }
      }
    }

    normalized.push(model)
  }

  return { ok: true, models: normalized, reasoningAdapted }
}

/** Extract protocol enum values from a serialized Schemastery `llm-pi-ai` schema, falling back to defaults. */
export function extractProtocolsFromSchema(schema) {
  try {
    const providers = schema?.dict?.providers
    const profileNode = providers?.inner ?? providers?.dict?.['\u0000probe']
    const apiNode = profileNode?.dict?.api
    const list = apiNode?.type === 'union' && Array.isArray(apiNode.list) ? apiNode.list : null
    if (list) {
      const found = list.map(item => item?.value).filter(v => typeof v === 'string' && v.length > 0)
      if (found.length > 0) return found
    }
  } catch {
    // fall through to defaults
  }
  return [...DEFAULT_PROTOCOLS]
}

/** Extract reasoning level keys from a serialized Schemastery `llm-pi-ai` schema, falling back to defaults. */
export function extractReasoningLevelsFromSchema(schema) {
  try {
    const providers = schema?.dict?.providers
    const profileNode = providers?.inner ?? providers?.dict?.['\u0000probe']
    const modelsNode = profileNode?.dict?.models
    const itemNode = modelsNode?.inner
    const effortsNode = itemNode?.dict?.reasoningEfforts
    const candidates = effortsNode?.type === 'union' && Array.isArray(effortsNode.list)
      ? effortsNode.list
      : effortsNode ? [effortsNode] : []
    for (const branch of candidates) {
      const sKey = branch?.sKey
      if (sKey?.type === 'union' && Array.isArray(sKey.list)) {
        const found = sKey.list.map(item => item?.value).filter(v => typeof v === 'string' && v.length > 0)
        if (found.length > 0) return found
      }
    }
  } catch {
    // fall through to defaults
  }
  return [...DEFAULT_REASONING_LEVELS]
}

/** Infer a default protocol for a source provider when its profile does not specify one explicitly. */
export function inferSourceProtocol(sourceKind, providerId, profile) {
  const explicit = stringAt(profile, 'api')
  if (explicit) return explicit
  if (sourceKind === 'deepseek') return 'anthropic-messages'
  const lower = String(providerId ?? '').toLowerCase()
  if (lower.includes('anthropic') || lower.includes('claude')) return 'anthropic-messages'
  if (lower.includes('google') || lower.includes('gemini')) return 'google-generative-ai'
  return 'openai-completions'
}

/** List extra advanced keys present on a source profile that will survive duplication. */
export function detectPreservedFields(sourceProfile, sourceKind, protocolChanged = false) {
  if (!isRecord(sourceProfile)) return []
  if (sourceKind === 'deepseek') {
    const carried = []
    if (sourceProfile.retryPolicy !== undefined) carried.push('retryPolicy')
    if (sourceProfile.streamIdleTimeoutMs !== undefined) carried.push('streamIdleTimeoutMs')
    return carried
  }
  return PRESERVABLE_PI_AI_FIELDS.filter((field) => {
    if (field === 'compat' && protocolChanged) return false
    const value = sourceProfile[field]
    if (value === undefined) return false
    if (EMPTY_OBJECT_DEFAULT_FIELDS.has(field) && isRecord(value) && Object.keys(value).length === 0) return false
    return true
  })
}

/**
 * Build the complete target `llm-pi-ai` profile from a source profile and caller overrides.
 * Preserves advanced settings outside the curated editor while cleaning protocol-incompatible fields.
 */
export function buildDuplicatedProfile({
  sourceProfile,
  sourceKind,
  sourceApi,
  targetProvider,
  displayName,
  api,
  baseURL,
  models,
  apiKeyEnv,
}) {
  const protocolChanged = sourceApi !== undefined && api !== sourceApi
  const profile = {}

  if (isRecord(sourceProfile)) {
    if (sourceKind === 'deepseek') {
      if (sourceProfile.retryPolicy !== undefined) {
        profile.retryPolicy = structuredClone(sourceProfile.retryPolicy)
      }
      if (sourceProfile.streamIdleTimeoutMs !== undefined) {
        profile.streamIdleTimeoutMs = sourceProfile.streamIdleTimeoutMs
      }
    } else {
      for (const field of PRESERVABLE_PI_AI_FIELDS) {
        if (field === 'compat' && protocolChanged) continue
        const val = sourceProfile[field]
        if (val === undefined) continue
        if (EMPTY_OBJECT_DEFAULT_FIELDS.has(field) && isRecord(val) && Object.keys(val).length === 0) continue
        profile[field] = structuredClone(val)
      }
    }
  }

  const trimmedDisplay = typeof displayName === 'string' ? displayName.trim() : ''
  if (trimmedDisplay.length > 0 && trimmedDisplay !== targetProvider) {
    profile.displayName = trimmedDisplay
  }
  if (apiKeyEnv !== undefined && apiKeyEnv.length > 0) {
    profile.apiKeyEnv = apiKeyEnv
  }
  profile.api = api
  profile.baseURL = baseURL.trim()
  profile.models = models

  return {
    profile,
    preservedFields: detectPreservedFields(sourceProfile, sourceKind, protocolChanged),
  }
}

/**
 * Collect every configured source provider and current `llm-pi-ai` capabilities from Host services.
 * Never returns plaintext secrets.
 */
export async function listDuplicateSources({ llm, settings, credentials }) {
  const configurable = llm.listConfigurableProviders()
  const registered = llm.listProviders()
  const descriptors = settings.describe({ redactSecrets: true })
  const byNs = new Map(descriptors.map(desc => [desc.ns, desc]))
  const piAiDesc = byNs.get(PI_AI_NS)
  const protocols = extractProtocolsFromSchema(piAiDesc?.schema)
  const reasoningLevels = extractReasoningLevelsFromSchema(piAiDesc?.schema)

  const takenSet = new Set()
  for (const entry of configurable) takenSet.add(entry.provider)
  for (const reg of registered) takenSet.add(reg.id)
  if (isRecord(piAiDesc?.value?.providers)) {
    for (const route of Object.keys(piAiDesc.value.providers)) takenSet.add(route)
  }

  const sources = []
  for (const entry of configurable) {
    if (entry.provider === 'deepseek-account') continue
    const desc = byNs.get(entry.settingsNs)
    if (!desc) continue

    const resolved = entry.settingsPath.length === 0
      ? desc.value
      : getPath(desc.value, entry.settingsPath)
    const userLayer = entry.settingsPath.length === 0
      ? desc.user
      : getPath(desc.user, entry.settingsPath)

    const configured = entry.settingsPath.length === 0
      ? isRecord(resolved)
      : resolved !== undefined
    if (!configured) continue

    const sourceKind = entry.settingsNs === DEEPSEEK_NS ? 'deepseek' : 'pi-ai'
    const profileObj = isRecord(resolved) ? resolved : {}
    const explicitProfile = extractExplicitProfile(userLayer, profileObj, sourceKind)

    const api = inferSourceProtocol(sourceKind, entry.provider, profileObj)
    const baseURL = stringAt(profileObj, 'baseURL')
      ?? (typeof entry.defaultBaseURL === 'string' ? entry.defaultBaseURL : '')
      ?? (sourceKind === 'deepseek' ? DEEPSEEK_DEFAULT_BASE_URL : '')
    const effectiveBaseURL = baseURL || (sourceKind === 'deepseek' ? DEEPSEEK_DEFAULT_BASE_URL : '')

    const apiKeyEnv = stringAt(profileObj, 'apiKeyEnv')
      ?? (sourceKind === 'deepseek' ? DEEPSEEK_DEFAULT_KEY_ENV : undefined)

    let credential = {
      ref: apiKeyEnv ?? null,
      configured: false,
      writable: false,
      masked: null,
      source: null,
    }
    if (apiKeyEnv && credentials && CREDENTIAL_REF_PATTERN.test(apiKeyEnv)) {
      try {
        const info = await credentials.describe(apiKeyEnv)
        credential = {
          ref: apiKeyEnv,
          configured: info?.configured === true,
          writable: info?.writable === true,
          masked: typeof info?.masked === 'string' ? info.masked : null,
          source: typeof info?.source === 'string' ? info.source : null,
        }
      } catch {
        // leave unconfigured fallback
      }
    }

    const rawModels = Array.isArray(explicitProfile.models)
      ? explicitProfile.models
      : (Array.isArray(profileObj.models) ? profileObj.models : [])
    const models = rawModels
      .map(item => normalizeSourceModel(item, sourceKind))
      .filter(Boolean)

    const preservedFields = detectPreservedFields(explicitProfile, sourceKind, false)

    sources.push({
      provider: entry.provider,
      displayName: entry.displayName,
      settingsNs: entry.settingsNs,
      settingsPath: [...entry.settingsPath],
      sourceKind,
      declared: entry.declared === true,
      api,
      explicitApi: stringAt(profileObj, 'api') ?? null,
      baseURL: effectiveBaseURL,
      models,
      modelsInherited: rawModels.length === 0,
      credential,
      preservedFields,
      hasCompat: sourceKind === 'pi-ai' && isRecord(explicitProfile.compat) && Object.keys(explicitProfile.compat).length > 0,
    })
  }

  // Check whether the credential store accepts writes for new conventional refs.
  let credentialsWritable = false
  if (credentials) {
    try {
      const probe = await credentials.describe('DSH_PROVIDER_DUPLICATE_PROBE_API_KEY')
      credentialsWritable = probe?.writable === true
    } catch {
      credentialsWritable = false
    }
  }

  return {
    writable: settings.writable === true,
    canCreateCustom: piAiDesc !== undefined && protocols.length > 0,
    credentialsWritable,
    revision: piAiDesc?.revision ?? null,
    protocols,
    reasoningLevels,
    taken: [...takenSet],
    sources,
  }
}

/**
 * Look up one source provider's raw profile object on the Host (used internally for cloning & key resolution).
 */
function findSourceProfile(deps, sourceProvider) {
  const configurable = deps.llm.listConfigurableProviders()
  const entry = configurable.find(item => item.provider === sourceProvider && item.provider !== 'deepseek-account')
  if (!entry) return null
  const descriptors = deps.settings.describe({ redactSecrets: true })
  const desc = descriptors.find(item => item.ns === entry.settingsNs)
  if (!desc) return null
  const resolved = entry.settingsPath.length === 0 ? desc.value : getPath(desc.value, entry.settingsPath)
  const userLayer = entry.settingsPath.length === 0 ? desc.user : getPath(desc.user, entry.settingsPath)
  if (entry.settingsPath.length > 0 && resolved === undefined) return null
  if (entry.settingsPath.length === 0 && !isRecord(resolved)) return null

  const sourceKind = entry.settingsNs === DEEPSEEK_NS ? 'deepseek' : 'pi-ai'
  const profileObj = isRecord(resolved) ? resolved : {}
  const explicitProfile = extractExplicitProfile(userLayer, profileObj, sourceKind)
  const api = inferSourceProtocol(sourceKind, entry.provider, profileObj)
  const baseURL = stringAt(profileObj, 'baseURL')
    ?? (typeof entry.defaultBaseURL === 'string' && entry.defaultBaseURL.length > 0 ? entry.defaultBaseURL : undefined)
    ?? (sourceKind === 'deepseek' ? DEEPSEEK_DEFAULT_BASE_URL : '')
  const apiKeyEnv = stringAt(profileObj, 'apiKeyEnv')
    ?? (sourceKind === 'deepseek' ? DEEPSEEK_DEFAULT_KEY_ENV : undefined)

  return {
    entry,
    sourceKind,
    profile: explicitProfile,
    resolvedProfile: profileObj,
    api,
    baseURL,
    apiKeyEnv,
    piAiDesc: descriptors.find(item => item.ns === PI_AI_NS),
  }
}

/**
 * Execute provider duplication on the Host.
 * Single source of truth invoked by both HTTP API and Agent tool.
 */
export async function executeDuplicate(deps, rawRequest) {
  const { llm, settings, credentials } = deps
  if (!isRecord(rawRequest)) {
    return { ok: false, status: 400, code: 'invalid_request', error: 'Request payload must be an object.' }
  }
  if (settings.writable !== true) {
    return { ok: false, status: 403, code: 'read_only', error: 'Settings document is read-only in this deployment.' }
  }

  const sourceProvider = typeof rawRequest.sourceProvider === 'string' ? rawRequest.sourceProvider.trim() : ''
  if (sourceProvider.length === 0) {
    return { ok: false, status: 400, code: 'source_required', error: 'Source provider ID is required.' }
  }

  const found = findSourceProfile(deps, sourceProvider)
  if (!found) {
    return { ok: false, status: 404, code: 'source_not_found', error: `Configured provider "${sourceProvider}" was not found.` }
  }
  if (!found.piAiDesc) {
    return { ok: false, status: 400, code: 'pi_ai_unavailable', error: 'The llm-pi-ai settings namespace is not mounted.' }
  }

  const protocols = extractProtocolsFromSchema(found.piAiDesc.schema)
  const takenSet = new Set()
  for (const item of llm.listConfigurableProviders()) takenSet.add(item.provider)
  for (const item of llm.listProviders()) takenSet.add(item.id)
  if (isRecord(found.piAiDesc.value?.providers)) {
    for (const route of Object.keys(found.piAiDesc.value.providers)) takenSet.add(route)
  }

  const routeCheck = validateRouteId(rawRequest.targetProvider, takenSet)
  if (!routeCheck.ok) {
    return { ok: false, status: 400, code: routeCheck.code, error: routeCheck.message }
  }
  const targetProvider = routeCheck.value

  const api = typeof rawRequest.api === 'string' && rawRequest.api.trim().length > 0
    ? rawRequest.api.trim()
    : found.api
  if (!protocols.includes(api)) {
    return {
      ok: false,
      status: 400,
      code: 'api_invalid',
      error: `Unsupported API protocol "${api}". Expected one of: ${protocols.join(', ')}.`,
    }
  }

  const baseURL = typeof rawRequest.baseURL === 'string'
    ? rawRequest.baseURL.trim()
    : found.baseURL
  if (!isHttpUrl(baseURL)) {
    return { ok: false, status: 400, code: 'base_url_invalid', error: 'Base URL must be a valid HTTP or HTTPS URL.' }
  }

  const displayName = typeof rawRequest.displayName === 'string' ? rawRequest.displayName.trim() : ''

  // Determine source models unless overridden explicitly by the caller.
  let rawModels
  if (Array.isArray(rawRequest.models)) {
    rawModels = rawRequest.models
  } else {
    const sourceModels = Array.isArray(found.profile.models)
      ? found.profile.models
      : (Array.isArray(found.resolvedProfile.models) ? found.resolvedProfile.models : [])
    rawModels = sourceModels
      .map(item => normalizeSourceModel(item, found.sourceKind))
      .filter(Boolean)
  }

  const protocolChanged = api !== found.api
  const modelCheck = validateAndNormalizeModels(rawModels, api, { stripCompat: protocolChanged })
  if (!modelCheck.ok) {
    return { ok: false, status: 400, code: modelCheck.code, error: modelCheck.message }
  }

  // Resolve key mode: 'copy' | 'share' | 'new' | 'none'.
  const requestedKeyMode = typeof rawRequest.keyMode === 'string' ? rawRequest.keyMode : undefined
  const keyMode = requestedKeyMode ?? (found.apiKeyEnv ? 'copy' : 'none')
  if (!['copy', 'share', 'new', 'none'].includes(keyMode)) {
    return {
      ok: false,
      status: 400,
      code: 'key_mode_invalid',
      error: 'keyMode must be one of: copy, share, new, none.',
    }
  }

  let targetApiKeyEnv
  let secretToStore
  let credentialCopied = false

  if (keyMode === 'copy') {
    if (!found.apiKeyEnv || !CREDENTIAL_REF_PATTERN.test(found.apiKeyEnv)) {
      return {
        ok: false,
        status: 400,
        code: 'source_key_missing',
        error: `Source provider "${sourceProvider}" does not name an API key reference to copy.`,
      }
    }
    if (!credentials) {
      return {
        ok: false,
        status: 500,
        code: 'credentials_unavailable',
        error: 'Credentials service is unavailable; cannot copy API key.',
      }
    }
    const targetRef = deriveKeyRef(targetProvider)
    const targetInfo = await credentials.describe(targetRef)
    if (targetInfo?.writable !== true) {
      return {
        ok: false,
        status: 403,
        code: 'credentials_read_only',
        error: 'Credential store is read-only; choose "Share key reference" instead.',
      }
    }
    const resolved = await credentials.resolve(found.apiKeyEnv)
    if (!resolved || typeof resolved.value !== 'string' || resolved.value.trim().length === 0) {
      return {
        ok: false,
        status: 400,
        code: 'source_key_unconfigured',
        error: `Source API key (${found.apiKeyEnv}) is not configured; enter a new key or choose another key mode.`,
      }
    }
    const checked = validateApiKey(resolved.value)
    if (!checked.ok) {
      return {
        ok: false,
        status: 400,
        code: 'source_key_invalid',
        error: `Source API key (${found.apiKeyEnv}) has an invalid format and cannot be copied.`,
      }
    }
    targetApiKeyEnv = targetRef
    secretToStore = checked.value
  } else if (keyMode === 'share') {
    if (!found.apiKeyEnv || !CREDENTIAL_REF_PATTERN.test(found.apiKeyEnv)) {
      return {
        ok: false,
        status: 400,
        code: 'source_key_missing',
        error: `Source provider "${sourceProvider}" has no credential reference to share.`,
      }
    }
    if (protocolNeedsKey(api) && credentials) {
      const info = await credentials.describe(found.apiKeyEnv)
      if (info?.configured !== true) {
        return {
          ok: false,
          status: 400,
          code: 'key_required',
          error: `Gemini API requires a configured API key, but ${found.apiKeyEnv} is not set.`,
        }
      }
    }
    targetApiKeyEnv = found.apiKeyEnv
  } else if (keyMode === 'new') {
    const keyCheck = validateApiKey(rawRequest.apiKey)
    if (!keyCheck.ok) {
      return { ok: false, status: 400, code: keyCheck.code, error: keyCheck.message }
    }
    if (!credentials) {
      return {
        ok: false,
        status: 500,
        code: 'credentials_unavailable',
        error: 'Credentials service is unavailable; cannot save a new API key.',
      }
    }
    const targetRef = deriveKeyRef(targetProvider)
    const targetInfo = await credentials.describe(targetRef)
    if (targetInfo?.writable !== true) {
      return {
        ok: false,
        status: 403,
        code: 'credentials_read_only',
        error: 'Credential store is read-only.',
      }
    }
    targetApiKeyEnv = targetRef
    secretToStore = keyCheck.value
  } else {
    // keyMode === 'none'
    if (protocolNeedsKey(api)) {
      return {
        ok: false,
        status: 400,
        code: 'key_required',
        error: 'Gemini API requires an API key.',
      }
    }
    targetApiKeyEnv = undefined
  }

  const { profile, preservedFields } = buildDuplicatedProfile({
    sourceProfile: found.profile,
    sourceKind: found.sourceKind,
    sourceApi: found.api,
    targetProvider,
    displayName,
    api,
    baseURL,
    models: modelCheck.models,
    apiKeyEnv: targetApiKeyEnv,
  })

  const expectedRevision = typeof rawRequest.expectedRevision === 'number' && Number.isInteger(rawRequest.expectedRevision)
    ? rawRequest.expectedRevision
    : undefined

  try {
    await settings.mutate(
      PI_AI_NS,
      [{ op: 'set', path: ['providers', targetProvider], value: profile }],
      expectedRevision,
    )
  } catch (error) {
    const code = error?.code === 'SETTINGS_CONFLICT' ? 'settings_conflict' : 'settings_rejected'
    const status = code === 'settings_conflict' ? 409 : 400
    return {
      ok: false,
      status,
      code,
      error: error instanceof Error ? error.message : String(error),
    }
  }

  if (secretToStore !== undefined && targetApiKeyEnv !== undefined) {
    try {
      await credentials.set(targetApiKeyEnv, secretToStore)
      credentialCopied = keyMode === 'copy'
    } catch (error) {
      // Roll back the newly added provider profile so no broken half-created route remains.
      try {
        await settings.mutate(PI_AI_NS, [{ op: 'unset', path: ['providers', targetProvider] }])
      } catch {
        // best-effort rollback
      }
      return {
        ok: false,
        status: 500,
        code: 'credential_write_failed',
        error: `Failed to store credential "${targetApiKeyEnv}": ${error instanceof Error ? error.message : String(error)}`,
      }
    }
  }

  return {
    ok: true,
    provider: targetProvider,
    displayName: profile.displayName ?? targetProvider,
    sourceProvider,
    api,
    baseURL,
    apiKeyEnv: targetApiKeyEnv ?? null,
    keyMode,
    credentialCopied,
    modelCount: modelCheck.models.length,
    reasoningAdapted: modelCheck.reasoningAdapted,
    preservedFields,
  }
}

/**
 * Discover available models from a draft endpoint using Host-side credentials when
 * copying or sharing a source provider's key (so secrets never leave the Host).
 */
export async function executeDiscoverModels(deps, rawRequest, signal) {
  const { llm, credentials } = deps
  if (!isRecord(rawRequest)) {
    return { ok: false, status: 400, code: 'invalid_request', error: 'Request payload must be an object.' }
  }
  const baseURL = typeof rawRequest.baseURL === 'string' ? rawRequest.baseURL.trim() : ''
  const api = typeof rawRequest.api === 'string' ? rawRequest.api.trim() : ''
  if (!isHttpUrl(baseURL)) {
    return { ok: false, status: 400, code: 'base_url_invalid', error: 'Enter a valid HTTP or HTTPS base URL first.' }
  }
  if (api.length === 0) {
    return { ok: false, status: 400, code: 'api_required', error: 'Select an API protocol first.' }
  }

  const keyMode = typeof rawRequest.keyMode === 'string' ? rawRequest.keyMode : 'copy'
  let resolvedApiKey

  if (keyMode === 'new') {
    const rawKey = typeof rawRequest.apiKey === 'string' ? rawRequest.apiKey : ''
    if (rawKey.length > 0) {
      const checked = validateApiKey(rawKey)
      if (!checked.ok) {
        return { ok: false, status: 400, code: checked.code, error: checked.message }
      }
      resolvedApiKey = checked.value
    }
  } else if (keyMode === 'copy' || keyMode === 'share') {
    const sourceProvider = typeof rawRequest.sourceProvider === 'string' ? rawRequest.sourceProvider.trim() : ''
    if (sourceProvider.length > 0) {
      const found = findSourceProfile(deps, sourceProvider)
      if (found?.apiKeyEnv && credentials && CREDENTIAL_REF_PATTERN.test(found.apiKeyEnv)) {
        const hit = await credentials.resolve(found.apiKeyEnv)
        if (hit && typeof hit.value === 'string' && hit.value.trim().length > 0) {
          resolvedApiKey = hit.value.trim()
        }
      }
    }
  }

  if (protocolNeedsKey(api) && !resolvedApiKey) {
    return { ok: false, status: 400, code: 'key_required', error: 'Gemini API requires an API key to fetch models.' }
  }

  try {
    const discoveryRequest = {
      baseURL,
      api,
      ...(resolvedApiKey ? { apiKey: resolvedApiKey } : {}),
    }
    const models = await llm.discoverModels(PI_AI_NS, discoveryRequest, signal)
    return { ok: true, models: Array.isArray(models) ? models : [] }
  } catch (error) {
    return {
      ok: false,
      status: 400,
      code: 'discovery_failed',
      error: error instanceof Error ? error.message : String(error),
    }
  }
}
