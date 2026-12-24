import {
  DEFAULT_PROTOCOLS,
  executeDiscoverModels,
  executeDuplicate,
  listDuplicateSources,
} from './duplicate.js'

export const name = 'provider-duplicate'
export const inject = ['llm', 'settings']

export const SOURCES_PATH = '/api/provider-duplicate/v1/sources'
export const DUPLICATE_PATH = '/api/provider-duplicate/v1/duplicate'
export const DISCOVER_PATH = '/api/provider-duplicate/v1/discover-models'

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

const STRING_OR_NULL = {
  oneOf: [{ type: 'string' }, { type: 'null' }],
}

const TOOL_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['ok', 'action'],
  properties: {
    ok: { type: 'boolean' },
    action: { type: 'string', enum: ['list', 'duplicate'] },
    code: { type: 'string' },
    error: { type: 'string' },
    writable: { type: 'boolean' },
    canCreateCustom: { type: 'boolean' },
    credentialsWritable: { type: 'boolean' },
    protocols: { type: 'array', items: { type: 'string' } },
    sources: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['provider', 'displayName', 'sourceKind', 'api', 'baseURL', 'modelCount', 'credentialConfigured'],
        properties: {
          provider: { type: 'string' },
          displayName: { type: 'string' },
          sourceKind: { type: 'string', enum: ['pi-ai', 'deepseek'] },
          api: { type: 'string' },
          baseURL: { type: 'string' },
          modelCount: { type: 'integer' },
          modelIds: { type: 'array', items: { type: 'string' } },
          credentialRef: STRING_OR_NULL,
          credentialConfigured: { type: 'boolean' },
          preservedFields: { type: 'array', items: { type: 'string' } },
        },
      },
    },
    provider: { type: 'string' },
    displayName: { type: 'string' },
    sourceProvider: { type: 'string' },
    api: { type: 'string' },
    baseURL: { type: 'string' },
    apiKeyEnv: STRING_OR_NULL,
    keyMode: { type: 'string', enum: ['copy', 'share', 'new', 'none'] },
    credentialCopied: { type: 'boolean' },
    modelCount: { type: 'integer' },
    reasoningAdapted: { type: 'boolean' },
    preservedFields: { type: 'array', items: { type: 'string' } },
  },
}

/**
 * Host plugin for `@local/dsh-provider-duplicate`.
 *
 * Exposes authenticated owner-only HTTP endpoints for the Models settings UI
 * and a matching `duplicate_model_provider` tool backed by the same Host logic.
 */
export function apply(ctx) {
  const deps = () => ({
    llm: ctx.llm,
    settings: ctx.settings,
    credentials: ctx.get('credentials'),
  })

  async function handleSources() {
    try {
      const report = await listDuplicateSources(deps())
      return jsonResponse(report, 200)
    } catch (error) {
      return jsonResponse({
        ok: false,
        code: 'internal',
        error: error instanceof Error ? error.message : String(error),
      }, 500)
    }
  }

  async function handleDuplicate(request) {
    try {
      const body = await request.json().catch(() => null)
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return jsonResponse({ ok: false, code: 'invalid_json', error: 'Request body must be a JSON object.' }, 400)
      }
      const outcome = await executeDuplicate(deps(), body)
      if (!outcome.ok) {
        return jsonResponse({ ok: false, code: outcome.code, error: outcome.error }, outcome.status ?? 400)
      }
      return jsonResponse(outcome, 200)
    } catch (error) {
      return jsonResponse({
        ok: false,
        code: 'internal',
        error: error instanceof Error ? error.message : String(error),
      }, 500)
    }
  }

  async function handleDiscover(request) {
    try {
      const body = await request.json().catch(() => null)
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return jsonResponse({ ok: false, code: 'invalid_json', error: 'Request body must be a JSON object.' }, 400)
      }
      const outcome = await executeDiscoverModels(deps(), body, request.signal)
      if (!outcome.ok) {
        return jsonResponse({ ok: false, code: outcome.code, error: outcome.error }, outcome.status ?? 400)
      }
      return jsonResponse(outcome, 200)
    } catch (error) {
      return jsonResponse({
        ok: false,
        code: 'internal',
        error: error instanceof Error ? error.message : String(error),
      }, 500)
    }
  }

  ctx.inject(['connection'], (scope) => {
    scope.effect(() => scope.connection.fetch.register({
      path: SOURCES_PATH,
      methods: ['GET'],
      requestBody: 'buffered',
      fetch: handleSources,
    }), `provider-duplicate: ${SOURCES_PATH}`)

    scope.effect(() => scope.connection.fetch.register({
      path: DUPLICATE_PATH,
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: handleDuplicate,
    }), `provider-duplicate: ${DUPLICATE_PATH}`)

    scope.effect(() => scope.connection.fetch.register({
      path: DISCOVER_PATH,
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: handleDiscover,
    }), `provider-duplicate: ${DISCOVER_PATH}`)
  })

  ctx.inject(['tools'], (scope) => {
    scope.effect(() => scope.tools.register({
      name: 'duplicate_model_provider',
      description: 'List configured model providers or duplicate one into a new custom llm-pi-ai provider while reusing its base URL, Host-managed API key, and advanced settings.',
      parameters: {
        type: 'object',
        additionalProperties: false,
        required: ['action'],
        properties: {
          action: {
            type: 'string',
            enum: ['list', 'duplicate'],
            description: 'list returns configured source providers without secrets; duplicate creates a new custom provider copied from sourceProvider.',
          },
          sourceProvider: {
            type: 'string',
            description: 'Required for duplicate: existing configured provider ID to copy from.',
          },
          targetProvider: {
            type: 'string',
            description: 'Required for duplicate: unique lowercase provider ID starting with a letter (letters, digits, single hyphens).',
          },
          displayName: {
            type: 'string',
            description: 'Optional display name for the new provider.',
          },
          api: {
            type: 'string',
            enum: [...DEFAULT_PROTOCOLS],
            description: 'Optional replacement API protocol; defaults to the source provider protocol.',
          },
          baseURL: {
            type: 'string',
            description: 'Optional replacement HTTP/HTTPS base URL; defaults to the source provider base URL.',
          },
          keyMode: {
            type: 'string',
            enum: ['copy', 'share', 'none'],
            description: 'How to authenticate the duplicate: copy stores an independent Host-side copy under <TARGET>_API_KEY (default when source has a key); share reuses source apiKeyEnv; none omits apiKeyEnv.',
          },
          models: {
            type: 'array',
            description: 'Optional replacement model list; omitted inherits the source models (adapted for protocol rules).',
            items: {
              type: 'object',
              required: ['id'],
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                contextWindow: { type: 'integer' },
                maxTokens: { type: 'integer' },
                input: { type: 'array', items: { type: 'string', enum: ['text', 'image'] } },
              },
            },
          },
        },
      },
      output: {
        schema: TOOL_OUTPUT_SCHEMA,
        render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
      },
      async execute(rawArgs, exec) {
        if (exec?.signal?.aborted) {
          return { ok: false, action: rawArgs?.action === 'duplicate' ? 'duplicate' : 'list', code: 'aborted', error: 'Cancelled.' }
        }
        const action = rawArgs?.action
        if (action === 'list') {
          const report = await listDuplicateSources(deps())
          return {
            ok: true,
            action: 'list',
            writable: report.writable,
            canCreateCustom: report.canCreateCustom,
            credentialsWritable: report.credentialsWritable,
            protocols: report.protocols,
            sources: report.sources.map(src => ({
              provider: src.provider,
              displayName: src.displayName,
              sourceKind: src.sourceKind,
              api: src.api,
              baseURL: src.baseURL,
              modelCount: src.models.length,
              modelIds: src.models.map(m => m.id),
              credentialRef: src.credential.ref,
              credentialConfigured: src.credential.configured,
              preservedFields: src.preservedFields,
            })),
          }
        }
        if (action === 'duplicate') {
          const outcome = await executeDuplicate(deps(), {
            sourceProvider: rawArgs.sourceProvider,
            targetProvider: rawArgs.targetProvider,
            displayName: rawArgs.displayName,
            api: rawArgs.api,
            baseURL: rawArgs.baseURL,
            keyMode: rawArgs.keyMode,
            models: rawArgs.models,
          })
          if (!outcome.ok) {
            return {
              ok: false,
              action: 'duplicate',
              code: outcome.code,
              error: outcome.error,
            }
          }
          return {
            ok: true,
            action: 'duplicate',
            provider: outcome.provider,
            displayName: outcome.displayName,
            sourceProvider: outcome.sourceProvider,
            api: outcome.api,
            baseURL: outcome.baseURL,
            apiKeyEnv: outcome.apiKeyEnv,
            keyMode: outcome.keyMode,
            credentialCopied: outcome.credentialCopied,
            modelCount: outcome.modelCount,
            reasoningAdapted: outcome.reasoningAdapted,
            preservedFields: outcome.preservedFields,
          }
        }
        return {
          ok: false,
          action: 'list',
          code: 'invalid_action',
          error: 'action must be "list" or "duplicate".',
        }
      },
    }), 'provider-duplicate: duplicate_model_provider tool')
  })
}
