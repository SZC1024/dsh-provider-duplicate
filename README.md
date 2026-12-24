# Duplicate model providers (`@local/dsh-provider-duplicate`)

Duplicate configured model providers directly from DeepSeek Harness **Settings → Models** without re-entering base URLs, API keys, model capabilities, or advanced YAML settings.

## Features

- **Per-card summary & Duplicate action**: Every configured provider card under **Settings → Models** (`DeepSeek API` and `llm-pi-ai` routes) displays its protocol, model count, and endpoint host/path alongside a **Duplicate** (`复制`) button.
- **Keep URL & API key securely**:
  - **Copy key (independent)** *(default)*: Resolves the source key on the Host and stores a separate copy under `<NEW_ID>_API_KEY`, so future edits or deletion of the clone never affect the original provider. Plaintext keys never leave the Host.
  - **Share key**: Reuses the source's `apiKeyEnv` reference directly so rotating one key updates both routes; deleting the clone leaves the shared key intact.
  - **New key** / **No key**: Supported when you want a different credential or ambient authentication.
- **Fast protocol & model editing**:
  - Switch between `OpenAI Chat Completions`, `OpenAI Responses`, `Anthropic Messages`, and `Gemini API`.
  - Non-destructively adapts `reasoningEfforts` on save when using Gemini API (`minimal`/`low`/`medium`/`high`/`xhigh` only) and omits protocol-incompatible `compat` fields when the protocol changes.
  - Offers a one-click URL suffix helper (`/v1` ↔ `/v1beta` / root) without silently modifying your URL.
  - Edit copied models in native folded rows, add models inheriting the previous row's input modalities and reasoning levels, batch-paste model IDs, or fetch available models from the live endpoint using the Host-side credential.
- **Preserves advanced settings**: Carries over explicit fields outside the basic editor such as `cacheRetention`, `retryPolicy`, `headers`, timeouts, and image budgets (skipping Schemastery materialized defaults).
- **Agent tool**: Exposes `duplicate_model_provider` backed by the exact same Host operation (no secret values enter or leave the tool).

## Install

A plain-JavaScript DSH bundle with no build step and no runtime dependencies.

From GitHub, in **Plugins → Add plugin**:

```
github:SZC1024/dsh-provider-duplicate
```

Pin a tag to keep reinstalls reproducible:

```
github:SZC1024/dsh-provider-duplicate#v1.0.1
```

From a local checkout, enter the absolute directory path. Requires DSH `>=0.3.0-rc.1 <0.4.0-0` (`engines.dsh`).

## Limitations

- Duplicated routes are created as custom `llm-pi-ai` providers under `llm-pi-ai.providers.<targetProvider>`.
- Copying a stored key requires a writable credential store on the Host; read-only stores can still share the source's `apiKeyEnv` reference.
- Disabling or removing this plugin leaves previously created providers and credentials untouched.
