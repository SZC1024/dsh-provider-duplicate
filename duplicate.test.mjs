import test from 'node:test'
import assert from 'node:assert/strict'
import {
  adaptReasoningEffortsForProtocol,
  buildDuplicatedProfile,
  deriveKeyRef,
  executeDiscoverModels,
  executeDuplicate,
  listDuplicateSources,
  suggestCopyId,
  validateAndNormalizeModels,
  validateApiKey,
  validateRouteId,
} from './duplicate.js'

function createMockHarness({
  piAiProviders = {},
  deepseekConfig = null,
  credentialsMap = {},
  credentialsWritable = true,
  settingsWritable = true,
  failCredentialSet = false,
  revision = 3,
} = {}) {
  const state = {
    revision,
    providers: structuredClone(piAiProviders),
    credentials: { ...credentialsMap },
    discoveredRequests: [],
  }

  const llm = {
    listConfigurableProviders() {
      const list = []
      if (deepseekConfig) {
        list.push({
          provider: 'deepseek-official',
          displayName: 'DeepSeek API',
          settingsNs: 'llm-deepseek',
          settingsPath: [],
          defaultBaseURL: 'https://api.deepseek.com/anthropic',
        })
      }
      for (const [id, profile] of Object.entries(state.providers)) {
        list.push({
          provider: id,
          displayName: profile.displayName ?? id,
          settingsNs: 'llm-pi-ai',
          settingsPath: ['providers', id],
          declared: true,
        })
      }
      // Dormant built-in catalog provider to verify collision checking
      list.push({
        provider: 'openai',
        displayName: 'OpenAI',
        settingsNs: 'llm-pi-ai',
        settingsPath: ['providers', 'openai'],
        defaultBaseURL: 'https://api.openai.com/v1',
      })
      return list
    },
    listProviders() {
      return Object.keys(state.providers).map(id => ({ id, name: state.providers[id].displayName ?? id }))
    },
    async discoverModels(ns, request) {
      state.discoveredRequests.push({ ns, request })
      return [
        { id: 'model-a', name: 'Model A', contextWindow: 128000 },
        { id: 'model-b', inputModalities: ['text', 'image'] },
      ]
    },
  }

  const settings = {
    writable: settingsWritable,
    describe() {
      const result = [
        {
          ns: 'llm-pi-ai',
          revision: state.revision,
          schema: {},
          value: { providers: structuredClone(state.providers) },
          user: { providers: structuredClone(state.providers) },
        },
      ]
      if (deepseekConfig) {
        result.push({
          ns: 'llm-deepseek',
          revision: 1,
          schema: {},
          value: structuredClone(deepseekConfig),
          user: structuredClone(deepseekConfig),
        })
      }
      return result
    },
    async mutate(ns, ops, expectedRevision) {
      if (ns !== 'llm-pi-ai') throw new Error(`unexpected ns ${ns}`)
      if (expectedRevision !== undefined && expectedRevision !== state.revision) {
        const err = new Error('conflict')
        err.code = 'SETTINGS_CONFLICT'
        throw err
      }
      for (const op of ops) {
        if (op.op === 'set' && op.path[0] === 'providers') {
          state.providers[op.path[1]] = structuredClone(op.value)
        } else if (op.op === 'unset' && op.path[0] === 'providers') {
          delete state.providers[op.path[1]]
        }
      }
      state.revision += 1
    },
  }

  const credentials = {
    async describe(ref) {
      const value = state.credentials[ref]
      return {
        configured: typeof value === 'string' && value.length > 0,
        writable: credentialsWritable,
        masked: typeof value === 'string' && value.length > 0 ? `${value.slice(0, 3)}••••` : undefined,
        source: typeof value === 'string' && value.length > 0 ? 'local' : undefined,
      }
    },
    async resolve(ref) {
      const value = state.credentials[ref]
      return typeof value === 'string' && value.length > 0 ? { value, source: 'local' } : undefined
    },
    async set(ref, value) {
      if (failCredentialSet) throw new Error('disk full')
      state.credentials[ref] = value
    },
  }

  return { deps: { llm, settings, credentials }, state }
}

test('suggestCopyId produces unique valid ids', () => {
  assert.equal(suggestCopyId('gemini', new Set(['gemini'])), 'gemini-copy')
  assert.equal(suggestCopyId('gemini', new Set(['gemini', 'gemini-copy'])), 'gemini-copy-2')
  assert.equal(suggestCopyId('v1-chat-completions', new Set(['v1-chat-completions'])), 'v1-chat-completions-copy')
})

test('validateRouteId and validateApiKey match DSH rules', () => {
  assert.equal(validateRouteId('my-route-1', new Set(['other'])).ok, true)
  assert.equal(validateRouteId('1bad', new Set()).ok, false)
  assert.equal(validateRouteId('BadCase', new Set()).ok, false)
  assert.equal(validateRouteId('taken', new Set(['taken'])).code, 'route_taken')
  assert.equal(deriveKeyRef('etl-router-anthropic'), 'ETL_ROUTER_ANTHROPIC_API_KEY')

  assert.equal(validateApiKey('sk-abc123').ok, true)
  assert.equal(validateApiKey('  ').ok, false)
  assert.equal(validateApiKey('OPENAI_API_KEY=sk-123').ok, false)
  assert.equal(validateApiKey('"sk-123"').ok, false)
  assert.equal(validateApiKey('sk-with space').ok, false)
})

test('adaptReasoningEffortsForProtocol trims unsupported Gemini levels', () => {
  const { efforts, adapted } = adaptReasoningEffortsForProtocol(
    { off: null, low: 'low', medium: 'med', high: 'high', xhigh: 'xhigh', max: 'max' },
    'google-generative-ai',
  )
  assert.equal(adapted, true)
  assert.deepEqual(efforts, { low: 'low', medium: 'medium', high: 'high', xhigh: 'xhigh' })

  const onlyUnsupported = adaptReasoningEffortsForProtocol({ off: null, max: 'max' }, 'google-generative-ai')
  assert.equal(onlyUnsupported.adapted, true)
  assert.equal(onlyUnsupported.efforts, undefined)
})

test('buildDuplicatedProfile preserves advanced fields and drops compat on protocol switch', () => {
  const source = {
    apiKeyEnv: 'SRC_API_KEY',
    api: 'openai-completions',
    baseURL: 'https://router.example/v1',
    cacheRetention: 'long',
    retryPolicy: { mode: 'always' },
    compat: { thinkingFormat: 'deepseek' },
    modelOverrides: { foo: { maxTokens: 100 } },
    models: [{ id: 'm1', input: ['text', 'image'] }],
  }
  const sameProto = buildDuplicatedProfile({
    sourceProfile: source,
    sourceKind: 'pi-ai',
    sourceApi: 'openai-completions',
    targetProvider: 'dst-openai',
    displayName: '',
    api: 'openai-completions',
    baseURL: 'https://router.example/v1',
    models: [{ id: 'm1', input: ['text', 'image'] }],
    apiKeyEnv: 'DST_OPENAI_API_KEY',
  })
  assert.equal(sameProto.profile.cacheRetention, 'long')
  assert.deepEqual(sameProto.profile.compat, { thinkingFormat: 'deepseek' })
  assert.equal('modelOverrides' in sameProto.profile, false)

  const switchedProto = buildDuplicatedProfile({
    sourceProfile: source,
    sourceKind: 'pi-ai',
    sourceApi: 'openai-completions',
    targetProvider: 'dst-anthropic',
    displayName: 'Dst Anthropic',
    api: 'anthropic-messages',
    baseURL: 'https://router.example',
    models: [{ id: 'm1', input: ['text', 'image'] }],
    apiKeyEnv: 'DST_ANTHROPIC_API_KEY',
  })
  assert.equal(switchedProto.profile.cacheRetention, 'long')
  assert.deepEqual(switchedProto.profile.retryPolicy, { mode: 'always' })
  assert.equal('compat' in switchedProto.profile, false)
  assert.equal(switchedProto.profile.displayName, 'Dst Anthropic')
})

test('executeDuplicate copies key independently without exposing secret and adapts Gemini reasoning', async () => {
  const { deps, state } = createMockHarness({
    piAiProviders: {
      'etl-router': {
        apiKeyEnv: 'ETL_ROUTER_API_KEY',
        api: 'openai-completions',
        baseURL: 'http://router.local/v1',
        cacheRetention: 'long',
        models: [
          {
            id: 'gemini-4-neon',
            name: 'gemini-4-neon',
            input: ['text', 'image'],
            reasoningEfforts: { low: 'low', medium: 'medium', high: 'high', xhigh: 'xhigh', max: 'max' },
          },
        ],
      },
    },
    credentialsMap: { ETL_ROUTER_API_KEY: 'sk-super-secret-value' },
  })

  const listing = await listDuplicateSources(deps)
  assert.equal(listing.sources.length, 1)
  assert.equal(listing.sources[0].credential.masked, 'sk-••••')
  assert.equal(JSON.stringify(listing).includes('sk-super-secret-value'), false)

  const result = await executeDuplicate(deps, {
    sourceProvider: 'etl-router',
    targetProvider: 'etl-gemini',
    api: 'google-generative-ai',
    baseURL: 'http://router.local/v1beta',
    keyMode: 'copy',
    expectedRevision: 3,
  })

  assert.equal(result.ok, true)
  assert.equal(result.provider, 'etl-gemini')
  assert.equal(result.apiKeyEnv, 'ETL_GEMINI_API_KEY')
  assert.equal(result.credentialCopied, true)
  assert.equal(result.reasoningAdapted, true)
  assert.equal(JSON.stringify(result).includes('sk-super-secret-value'), false)
  assert.equal(state.credentials.ETL_GEMINI_API_KEY, 'sk-super-secret-value')
  assert.equal(state.providers['etl-gemini'].cacheRetention, 'long')
  assert.deepEqual(state.providers['etl-gemini'].models[0].reasoningEfforts, {
    low: 'low',
    medium: 'medium',
    high: 'high',
    xhigh: 'xhigh',
  })
})

test('executeDuplicate rolls back profile if credential write fails', async () => {
  const { deps, state } = createMockHarness({
    piAiProviders: {
      src: {
        apiKeyEnv: 'SRC_API_KEY',
        api: 'openai-completions',
        baseURL: 'https://router.example/v1',
        models: [{ id: 'm1' }],
      },
    },
    credentialsMap: { SRC_API_KEY: 'sk-12345' },
    failCredentialSet: true,
  })

  const res = await executeDuplicate(deps, {
    sourceProvider: 'src',
    targetProvider: 'dst',
    keyMode: 'copy',
  })
  assert.equal(res.ok, false)
  assert.equal(res.code, 'credential_write_failed')
  assert.equal(state.providers.dst, undefined)
})

test('executeDuplicate supports sharing apiKeyEnv and converting DeepSeek API source', async () => {
  const { deps, state } = createMockHarness({
    deepseekConfig: {
      baseURL: 'https://api.foreign-router.top/',
      retryPolicy: { mode: 'always' },
      models: [
        {
          id: 'deepseek-v4',
          name: 'deepseek-v4',
          contextWindow: 1000000,
          systemPromptUpdate: 'in-history',
          inputModalities: ['text', 'image'],
        },
      ],
    },
    credentialsMap: { DEEPSEEK_API_KEY: 'sk-deepseek-key' },
  })

  const res = await executeDuplicate(deps, {
    sourceProvider: 'deepseek-official',
    targetProvider: 'deepseek-anthropic-clone',
    api: 'anthropic-messages',
    keyMode: 'share',
  })
  assert.equal(res.ok, true)
  assert.equal(res.apiKeyEnv, 'DEEPSEEK_API_KEY')
  assert.equal(res.credentialCopied, false)
  assert.deepEqual(state.providers['deepseek-anthropic-clone'].models, [
    { id: 'deepseek-v4', name: 'deepseek-v4', contextWindow: 1000000, input: ['text', 'image'] },
  ])
  assert.deepEqual(state.providers['deepseek-anthropic-clone'].retryPolicy, { mode: 'always' })
})

test('executeDuplicate rejects catalog collision and stale revision', async () => {
  const { deps } = createMockHarness({
    piAiProviders: {
      src: {
        apiKeyEnv: 'SRC_API_KEY',
        api: 'openai-completions',
        baseURL: 'https://router.example/v1',
        models: [{ id: 'm1' }],
      },
    },
    credentialsMap: { SRC_API_KEY: 'sk-12345' },
    revision: 7,
  })

  const collision = await executeDuplicate(deps, {
    sourceProvider: 'src',
    targetProvider: 'openai',
    keyMode: 'share',
  })
  assert.equal(collision.ok, false)
  assert.equal(collision.code, 'route_taken')

  const stale = await executeDuplicate(deps, {
    sourceProvider: 'src',
    targetProvider: 'src-2',
    keyMode: 'share',
    expectedRevision: 2,
  })
  assert.equal(stale.ok, false)
  assert.equal(stale.code, 'settings_conflict')
})

test('executeDiscoverModels uses Host-resolved source key without exposing secret', async () => {
  const { deps, state } = createMockHarness({
    piAiProviders: {
      src: {
        apiKeyEnv: 'SRC_API_KEY',
        api: 'openai-completions',
        baseURL: 'https://router.example/v1',
        models: [{ id: 'm1' }],
      },
    },
    credentialsMap: { SRC_API_KEY: 'sk-hidden' },
  })

  const res = await executeDiscoverModels(deps, {
    sourceProvider: 'src',
    baseURL: 'https://router.example/v1beta',
    api: 'google-generative-ai',
    keyMode: 'copy',
  })
  assert.equal(res.ok, true)
  assert.equal(res.models.length, 2)
  assert.equal(state.discoveredRequests.length, 1)
  assert.equal(state.discoveredRequests[0].request.apiKey, 'sk-hidden')
  assert.equal(JSON.stringify(res).includes('sk-hidden'), false)
})

test('validateAndNormalizeModels catches duplicate ids and bad capacities', () => {
  const dup = validateAndNormalizeModels([{ id: 'a' }, { id: 'a' }], 'openai-completions')
  assert.equal(dup.ok, false)
  assert.equal(dup.code, 'model_id_duplicate')

  const badCap = validateAndNormalizeModels([{ id: 'a', contextWindow: -10 }], 'openai-completions')
  assert.equal(badCap.ok, false)
  assert.equal(badCap.code, 'model_context_invalid')
})

test('listDuplicateSources and executeDuplicate ignore Schemastery materialized defaults', async () => {
  const userProviders = {
    'v1-chat': {
      apiKeyEnv: 'V1_CHAT_API_KEY',
      api: 'openai-completions',
      baseURL: 'https://router.example/v1',
      cacheRetention: 'long',
      models: [{ id: 'm1', input: ['text', 'image'] }],
    },
  }
  const valueProviders = {
    'v1-chat': {
      ...userProviders['v1-chat'],
      headers: {},
      compat: {},
      thinkingBudgets: {},
      defaultContextWindow: 1_000_000,
      defaultMaxTokens: 128_000,
      defaultInput: ['text'],
      streamIdleTimeoutMs: 300_000,
      maxRequestImageBytes: 20 * 1024 * 1024,
      maxRequestImages: 50,
      requestImageBudgetCount: 20,
      requestImagePixelBudget: 2048 * 2048,
      models: [{ id: 'm1', input: ['text', 'image'], compat: {} }],
    },
  }
  const saved = {}
  const deps = {
    llm: {
      listConfigurableProviders: () => [
        { provider: 'v1-chat', displayName: 'v1-chat', settingsNs: 'llm-pi-ai', settingsPath: ['providers', 'v1-chat'], declared: true },
      ],
      listProviders: () => [{ id: 'v1-chat', name: 'v1-chat' }],
    },
    settings: {
      writable: true,
      describe: () => [{ ns: 'llm-pi-ai', revision: 1, schema: {}, value: { providers: valueProviders }, user: { providers: userProviders } }],
      mutate: async (_ns, ops) => {
        for (const op of ops) {
          if (op.op === 'set') saved[op.path[1]] = op.value
        }
      },
    },
    credentials: {
      describe: async () => ({ configured: true, writable: true, masked: 'sk-••' }),
      resolve: async () => ({ value: 'sk-secret', source: 'local' }),
      set: async () => {},
    },
  }

  const listing = await listDuplicateSources(deps)
  assert.deepEqual(listing.sources[0].preservedFields, ['cacheRetention'])
  assert.equal(listing.sources[0].hasCompat, false)

  const res = await executeDuplicate(deps, {
    sourceProvider: 'v1-chat',
    targetProvider: 'v1-chat-copy',
    keyMode: 'share',
  })
  assert.equal(res.ok, true)
  assert.deepEqual(res.preservedFields, ['cacheRetention'])
  assert.equal('headers' in saved['v1-chat-copy'], false)
  assert.equal('compat' in saved['v1-chat-copy'], false)
  assert.equal('defaultContextWindow' in saved['v1-chat-copy'], false)
  assert.equal(saved['v1-chat-copy'].cacheRetention, 'long')
  assert.equal('compat' in saved['v1-chat-copy'].models[0], false)
})
