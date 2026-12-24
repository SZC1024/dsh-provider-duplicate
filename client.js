window.__ModuleLoader__.load({
  id: '@local/dsh-provider-duplicate',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useMemo, useCallback, useRef } = React;

    const NS = 'providerDuplicate';
    const API_SOURCES = 'api/provider-duplicate/v1/sources';
    const API_DUPLICATE = 'api/provider-duplicate/v1/duplicate';
    const API_DISCOVER = 'api/provider-duplicate/v1/discover-models';

    const ROUTE_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
    const LEGAL_API_KEY = /^[\x21-\x7E]+$/;
    const ENV_LINE = /^[A-Z][A-Z0-9_]*=[^=]/;
    const CAPACITY_PATTERN = /^(\d+(?:\.\d+)?)([km])?$/i;
    const GEMINI_PROTOCOL = 'google-generative-ai';
    const GEMINI_LEVELS = ['minimal', 'low', 'medium', 'high', 'xhigh'];
    const DEFAULT_PROTOCOLS = [
      'openai-completions',
      'openai-responses',
      'anthropic-messages',
      'google-generative-ai',
    ];
    const DEFAULT_REASONING_LEVELS = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
    const FOCUSABLE_SELECTOR = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled]):not([type="hidden"])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(',');

    const DICT = {
      zh: {
        duplicateBtn: '复制',
        duplicateBtnAria: '复制模型提供商 {name}',
        duplicateUnavailable: '当前配置不可写入或未加载 llm-pi-ai',
        modelsCount: '{count} 个模型',
        modelsCatalog: '内置目录',
        modalTitle: '复制模型提供商',
        modalSourceBadge: '基于 {name}',
        loadingSource: '正在读取最新提供商配置…',
        sourceMissing: '未找到该提供商，可能已被删除。',
        retry: '重试',
        close: '关闭',
        cancel: '取消',
        createCopy: '创建副本',
        creating: '创建中…',
        providerId: '提供商 ID',
        providerIdHint: '小写字母开头，可含数字与短横线。',
        providerIdRequired: '请填写提供商 ID。',
        providerIdInvalid: '须以小写字母开头，仅支持小写字母、数字和短横线（不可连续或置于首尾）。',
        providerIdTaken: '该提供商 ID 已被占用。',
        displayName: '显示名称',
        displayNamePlaceholder: '留空使用提供商 ID',
        apiProtocol: 'API 协议',
        baseUrl: 'API 地址',
        baseUrlRequired: '请填写 API 地址。',
        baseUrlInvalid: '请输入有效的 HTTP 或 HTTPS 地址。',
        urlHelperToV1Beta: '路径改为 /v1beta',
        urlHelperToV1: '路径改为 /v1',
        urlHelperAppendV1: '末尾追加 /v1',
        urlHelperAppendV1Beta: '末尾追加 /v1beta',
        urlHelperStripV1: '移除末尾 /v1',
        urlHelperStripV1Beta: '移除末尾 /v1beta',
        apiKey: 'API 密钥',
        keyModeCopy: '复制原密钥',
        keyModeShare: '共享原密钥',
        keyModeNew: '输入新密钥',
        keyModeNone: '不使用密钥',
        keyCopyHint: '宿主侧独立复制到 {targetRef}（原密钥 {masked}），后续修改或删除互不影响。',
        keyCopyHintNoMask: '宿主侧独立复制到新凭据 {targetRef}，后续修改或删除互不影响。',
        keyShareHint: '直接共享凭据 {sourceRef}，更新密钥同步生效；删除副本不会删除原密钥。',
        keyNoneHint: '不写入 apiKeyEnv，由提供商使用环境或原生认证。',
        keyPlaceholder: '输入新的 API 密钥',
        keyShow: '显示密钥',
        keyHide: '隐藏密钥',
        keyRequired: 'Gemini API 协议必须配置可用的 API 密钥。',
        keyBlank: '请输入非空的 API 密钥。',
        keyInvalid: 'API 密钥格式无效，请检查是否包含空格、引号或 NAME=VALUE 前缀。',
        keyStoreReadOnly: '凭据存储为只读，请改用「共享原密钥」。',
        modelsHeading: '模型',
        fetchModels: '获取可用模型',
        fetchingModels: '获取中…',
        batchAdd: '批量粘贴',
        clearModels: '清空',
        restoreModels: '恢复原列表',
        addModel: '添加模型',
        modelsEmptyHint: '至少添加一个模型才能创建自定义提供商。',
        modelsEmptyCatalogHint: '源提供商使用内置模型目录，请点击「获取可用模型」勾选或手动添加要保留的模型。',
        modelsRequired: '请至少保留或添加一个模型。',
        modelIdLabel: '模型 ID',
        modelIdPlaceholder: '模型 ID',
        modelNameLabel: '显示名称',
        modelNamePlaceholder: '显示名称（留空使用模型 ID）',
        contextWindowLabel: '上下文窗口',
        maxTokensLabel: '最大输出 Token',
        inputTypesLabel: '输入类型',
        inputText: '文本',
        inputImage: '图片',
        summaryImage: '图片',
        summaryReasoning: '推理 {count} 档',
        optionsBtnAria: '展开或收起模型 {index} 选项',
        removeModelAria: '删除模型 {index}',
        reasoningLabel: '推理等级',
        reasoningGeminiHint: '保存时将按 Gemini API 协议仅保留受支持的推理等级（minimal / low / medium / high / xhigh）。',
        compatOmittedHint: '切换协议后，源配置的协议专属 compat 字段不会复制到新提供商。',
        preservedHint: '同时保留高级配置：{fields}',
        listSep: '、',
        modelIdRequired: '模型 ID 不能为空。',
        modelIdDuplicate: '模型 ID 重复。',
        capacityInvalid: '须为正整数，支持 K/M 后缀（如 256K、1M）。',
        reasoningNeedsLevel: '开启推理等级时，至少选择一个非 off 等级。',
        batchLabel: '批量粘贴模型 ID',
        batchPlaceholder: '每行一个模型 ID（支持逗号分隔），自动继承当前模型的图片与推理等级配置',
        batchApply: '添加到列表',
        batchCancel: '收起',
        batchAddedResult: '已添加 {added} 个模型（跳过 {skipped} 个重复项）。',
        batchAllDuplicate: '粘贴的模型 ID 均已在列表中。',
        pickerTitle: '选择要加入的模型',
        pickerSearchPlaceholder: '搜索模型 ID 或名称…',
        pickerSelectAll: '全选当前',
        pickerDeselectAll: '取消当前',
        pickerAdopt: '应用勾选 ({count})',
        pickerClose: '收起',
        pickerEmpty: '端点未返回任何模型，可手动添加。',
        pickerNoMatch: '没有匹配的模型。',
        createdNotice: '已基于「{source}」创建「{target}」（{count} 个模型）。',
        createdNoticeCopiedKey: '已基于「{source}」创建「{target}」（已独立复制 API 密钥，{count} 个模型）。',
        createdNoticeSharedKey: '已基于「{source}」创建「{target}」（共享凭据 {ref}，{count} 个模型）。',
        dismissNotice: '关闭提示',
        loadError: '无法读取提供商配置，请稍后重试。',
        formInvalidSummary: '请修正标红的字段后再创建。',
        errReadOnly: '当前部署的配置文档为只读，无法创建副本。',
        errPiAiUnavailable: '当前环境未挂载 llm-pi-ai，无法创建自定义提供商。',
        errSourceNotFound: '未找到源提供商配置，请关闭窗口后重试。',
        errApiInvalid: '所选 API 协议不受当前环境支持。',
        errSourceKeyMissing: '源提供商未配置可复制或共享的凭据引用，请选择「输入新密钥」。',
        errSourceKeyUnconfigured: '源提供商的 API 密钥尚未保存，请选择「输入新密钥」或「不使用密钥」。',
        errSourceKeyInvalid: '源提供商的 API 密钥格式无效，无法复制，请选择「输入新密钥」。',
        errCredentialsUnavailable: '当前环境未提供凭据存储服务，无法保存独立密钥。',
        errCredentialsReadOnly: '凭据存储为只读，无法复制或保存新密钥，请改用「共享原密钥」。',
        errConflict: '配置在窗口打开期间被其他地方修改，请关闭后重新打开再试。',
        errCredentialWriteFailed: '写入新 API 密钥失败，已自动回滚提供商配置。',
        protocolOpenAiCompletions: 'OpenAI Chat Completions',
        protocolOpenAiResponses: 'OpenAI Responses',
        protocolAnthropicMessages: 'Anthropic Messages',
        protocolGemini: 'Gemini API',
      },
      en: {
        duplicateBtn: 'Duplicate',
        duplicateBtnAria: 'Duplicate model provider {name}',
        duplicateUnavailable: 'Settings are read-only or llm-pi-ai is unavailable',
        modelsCount: '{count} models',
        modelsCatalog: 'Built-in catalog',
        modalTitle: 'Duplicate model provider',
        modalSourceBadge: 'From {name}',
        loadingSource: 'Loading latest provider configuration…',
        sourceMissing: 'This provider was not found; it may have been removed.',
        retry: 'Retry',
        close: 'Close',
        cancel: 'Cancel',
        createCopy: 'Create copy',
        creating: 'Creating…',
        providerId: 'Provider ID',
        providerIdHint: 'Lowercase letters, digits, and hyphens.',
        providerIdRequired: 'Provider ID is required.',
        providerIdInvalid: 'Start with a lowercase letter; use lowercase letters, digits, and non-consecutive hyphens.',
        providerIdTaken: 'A provider already uses this ID.',
        displayName: 'Display name',
        displayNamePlaceholder: 'Uses Provider ID when empty',
        apiProtocol: 'API protocol',
        baseUrl: 'Base URL',
        baseUrlRequired: 'Base URL is required.',
        baseUrlInvalid: 'Enter a valid HTTP or HTTPS URL.',
        urlHelperToV1Beta: 'Switch path to /v1beta',
        urlHelperToV1: 'Switch path to /v1',
        urlHelperAppendV1: 'Append /v1',
        urlHelperAppendV1Beta: 'Append /v1beta',
        urlHelperStripV1: 'Remove trailing /v1',
        urlHelperStripV1Beta: 'Remove trailing /v1beta',
        apiKey: 'API key',
        keyModeCopy: 'Copy key',
        keyModeShare: 'Share key',
        keyModeNew: 'New key',
        keyModeNone: 'No key',
        keyCopyHint: 'Copied independently on Host to {targetRef} (source {masked}); edits and deletion stay separate.',
        keyCopyHintNoMask: 'Copied independently on Host to {targetRef}; edits and deletion stay separate.',
        keyShareHint: 'Reuses credential reference {sourceRef}; rotating updates both and deleting this copy keeps it.',
        keyNoneHint: 'Omits apiKeyEnv so the provider uses ambient or native authentication.',
        keyPlaceholder: 'Enter a new API key',
        keyShow: 'Show secret',
        keyHide: 'Hide secret',
        keyRequired: 'Gemini API requires a configured API key.',
        keyBlank: 'Enter a non-empty API key.',
        keyInvalid: 'Invalid API key format; remove spaces, quotes, or NAME=VALUE prefix.',
        keyStoreReadOnly: 'Credential store is read-only; choose "Share key" instead.',
        modelsHeading: 'Models',
        fetchModels: 'Fetch models',
        fetchingModels: 'Fetching…',
        batchAdd: 'Batch paste',
        clearModels: 'Clear',
        restoreModels: 'Restore defaults',
        addModel: 'Add model',
        modelsEmptyHint: 'Add at least one model to create a custom provider.',
        modelsEmptyCatalogHint: 'The source uses the built-in catalog. Click "Fetch models" to pick models or add them manually.',
        modelsRequired: 'Keep or add at least one model.',
        modelIdLabel: 'Model ID',
        modelIdPlaceholder: 'Model ID',
        modelNameLabel: 'Display name',
        modelNamePlaceholder: 'Display name (optional)',
        contextWindowLabel: 'Context window',
        maxTokensLabel: 'Max output tokens',
        inputTypesLabel: 'Input types',
        inputText: 'Text',
        inputImage: 'Image',
        summaryImage: 'Image',
        summaryReasoning: 'Reasoning ({count})',
        optionsBtnAria: 'Toggle options for model {index}',
        removeModelAria: 'Remove model {index}',
        reasoningLabel: 'Reasoning levels',
        reasoningGeminiHint: 'When saved, model reasoning levels will keep only Gemini API supported levels (minimal, low, medium, high, xhigh).',
        compatOmittedHint: 'Protocol-specific compat fields from the source are not copied when switching protocols.',
        preservedHint: 'Also preserving advanced fields: {fields}',
        listSep: ', ',
        modelIdRequired: 'Model ID is required.',
        modelIdDuplicate: 'Duplicate model ID.',
        capacityInvalid: 'Must be a positive integer; K/M suffixes allowed (e.g. 256K, 1M).',
        reasoningNeedsLevel: 'Select at least one level besides off.',
        batchLabel: 'Batch paste model IDs',
        batchPlaceholder: 'One model ID per line (or comma-separated). New rows inherit image & reasoning settings.',
        batchApply: 'Add to list',
        batchCancel: 'Close',
        batchAddedResult: 'Added {added} model(s) ({skipped} duplicate(s) skipped).',
        batchAllDuplicate: 'All pasted model IDs are already in the list.',
        pickerTitle: 'Choose models to include',
        pickerSearchPlaceholder: 'Search model ID or name…',
        pickerSelectAll: 'Select visible',
        pickerDeselectAll: 'Deselect visible',
        pickerAdopt: 'Apply selected ({count})',
        pickerClose: 'Close',
        pickerEmpty: 'The endpoint returned no models. Add them manually.',
        pickerNoMatch: 'No matching models.',
        createdNotice: 'Duplicated "{source}" into "{target}" ({count} models).',
        createdNoticeCopiedKey: 'Duplicated "{source}" into "{target}" (API key copied independently, {count} models).',
        createdNoticeSharedKey: 'Duplicated "{source}" into "{target}" (sharing {ref}, {count} models).',
        dismissNotice: 'Dismiss',
        loadError: 'Failed to load provider details. Please try again.',
        formInvalidSummary: 'Please fix the highlighted fields before creating.',
        errReadOnly: 'Settings document is read-only in this deployment.',
        errPiAiUnavailable: 'The llm-pi-ai namespace is not mounted.',
        errSourceNotFound: 'Source provider was not found; close and reopen to retry.',
        errApiInvalid: 'Selected API protocol is not supported by this deployment.',
        errSourceKeyMissing: 'Source provider has no key reference to copy or share; choose "New key".',
        errSourceKeyUnconfigured: 'Source API key is not configured; choose "New key" or "No key".',
        errSourceKeyInvalid: 'Source API key format is invalid; choose "New key".',
        errCredentialsUnavailable: 'Credentials service is unavailable.',
        errCredentialsReadOnly: 'Credential store is read-only; choose "Share key" instead.',
        errConflict: 'Settings changed elsewhere while this dialog was open. Close and reopen to try again.',
        errCredentialWriteFailed: 'Failed to store the new API key; the provider profile was rolled back.',
        protocolOpenAiCompletions: 'OpenAI Chat Completions',
        protocolOpenAiResponses: 'OpenAI Responses',
        protocolAnthropicMessages: 'Anthropic Messages',
        protocolGemini: 'Gemini API',
      },
    };

    const ERROR_CODE_KEYS = {
      read_only: 'errReadOnly',
      pi_ai_unavailable: 'errPiAiUnavailable',
      source_not_found: 'errSourceNotFound',
      route_required: 'providerIdRequired',
      route_invalid: 'providerIdInvalid',
      route_taken: 'providerIdTaken',
      api_invalid: 'errApiInvalid',
      base_url_invalid: 'baseUrlInvalid',
      models_required: 'modelsRequired',
      model_id_required: 'modelIdRequired',
      model_id_duplicate: 'modelIdDuplicate',
      model_context_invalid: 'capacityInvalid',
      model_max_tokens_invalid: 'capacityInvalid',
      model_reasoning_needs_level: 'reasoningNeedsLevel',
      source_key_missing: 'errSourceKeyMissing',
      source_key_unconfigured: 'errSourceKeyUnconfigured',
      source_key_invalid: 'errSourceKeyInvalid',
      credentials_unavailable: 'errCredentialsUnavailable',
      credentials_read_only: 'errCredentialsReadOnly',
      key_required: 'keyRequired',
      key_blank: 'keyBlank',
      key_invalid: 'keyInvalid',
      settings_conflict: 'errConflict',
      credential_write_failed: 'errCredentialWriteFailed',
    };

    const CSS = `
/* ---- Provider card compact subtitle bar (sits natively inside .rowCard) ---- */
.dsh-pd-card-bar {
  margin-top: -10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
  min-height: 24px;
}
.dsh-pd-card-bar:first-child {
  margin-top: 0;
}
.dsh-pd-card-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  flex: 1 1 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  overflow: hidden;
}
.dsh-pd-card-proto {
  flex: none;
  color: var(--dsw-alias-label-secondary);
  white-space: nowrap;
}
.dsh-pd-card-sep {
  flex: none;
  opacity: 0.55;
}
.dsh-pd-card-count {
  flex: none;
  white-space: nowrap;
}
.dsh-pd-card-url {
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: 11.5px;
}
@media (max-width: 440px) {
  .dsh-pd-card-bar {
    flex-wrap: wrap;
    gap: 6px 8px;
  }
  .dsh-pd-card-meta {
    flex: 1 1 100%;
  }
}
/* Borderless ghost action matching host's compact row actions without boxing a second row under Edit/Delete. */
.dsh-pd-copy-btn {
  box-sizing: border-box;
  flex: none;
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 26px;
  padding: 0 10px;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-pd-copy-btn:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
}
.dsh-pd-copy-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

/* Shared focus ring matching DSH primitives */
.dsh-pd-copy-btn:focus-visible,
.dsh-pd-btn-outline:focus-visible,
.dsh-pd-btn-ghost:focus-visible,
.dsh-pd-btn-primary:focus-visible,
.dsh-pd-add-model:focus-visible,
.dsh-pd-text-action:focus-visible,
.dsh-pd-icon-btn:focus-visible,
.dsh-pd-seg-btn:focus-visible,
.dsh-pd-chip-btn:focus-visible,
.dsh-pd-level-chip:focus-visible,
.dsh-pd-modal-close:focus-visible,
.dsh-pd-toast-dismiss:focus-visible,
.dsh-pd-key-eye:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
}

/* ---- Floating creation toast ---- */
.dsh-pd-toast-host {
  pointer-events: none;
  position: fixed;
  inset: auto 16px 24px 16px;
  z-index: 1200;
  display: flex;
  justify-content: center;
}
.dsh-pd-toast {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  max-width: min(560px, 100%);
  padding: 10px 12px 10px 16px;
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-toast-bg, var(--dsw-alias-bg-overlay));
  color: var(--dsw-alias-toast-label, var(--dsw-alias-label-primary));
  box-shadow: var(--dsw-elevation-prominent);
  font-size: 13px;
  line-height: 20px;
}
.dsh-pd-toast-dot {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--dsw-alias-state-success-primary);
}
.dsh-pd-toast-dismiss {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: inherit;
  opacity: 0.75;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-pd-toast-dismiss:hover {
    opacity: 1;
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

/* ---- Modal chrome aligned 1:1 with dsh-client-ui-primitives Modal.module.css ---- */
.dsh-pd-modal-root {
  pointer-events: auto;
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(24px, var(--dsh-frame-overlay-top, 24px)) 24px;
}
.dsh-pd-modal-mask {
  position: absolute;
  inset: var(--dsh-frame-chrome-top, 0px) 0 0;
  backdrop-filter: var(--dsw-mask-blur);
}
.dsh-pd-modal-mask::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--dsw-alias-bg-mask-1);
  animation: dshPdModalEnter var(--ds-transition-duration, 150ms) var(--ds-ease-in-out, ease);
}
.dsh-pd-modal-dialog {
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
  box-sizing: border-box;
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  width: min(640px, 100%);
  max-height: 100%;
  overflow: hidden;
  border: 0;
  border-radius: var(--dsw-radius-panel);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent);
  animation: dshPdModalEnter var(--ds-transition-duration, 150ms) var(--ds-ease-in-out, ease);
}
@keyframes dshPdModalEnter {
  from { opacity: 0; }
  to { opacity: 1; }
}
.dsh-pd-modal-dialog:focus {
  outline: none;
}
.dsh-pd-modal-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 22px 24px 8px;
}
.dsh-pd-modal-title-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.dsh-pd-modal-title {
  margin: 0;
  font-size: 16px;
  line-height: 24px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
/* Matches ModelsSection .rowTag */
.dsh-pd-source-tag {
  flex: none;
  padding: 1px 6px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-xs);
  font-size: 11px;
  line-height: 16px;
  color: var(--dsw-alias-label-secondary);
  max-width: 260px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-pd-modal-close {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-pd-modal-close:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
}
.dsh-pd-modal-body {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 12px 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
}
.dsh-pd-modal-foot {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
  padding: 12px 24px 22px;
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-pd-foot-notes {
  flex: 1 1 200px;
  min-width: 0;
}
.dsh-pd-foot-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

/* ---- Progress bar & chevron motion ---- */
.dsh-pd-progress-track {
  position: relative;
  height: 3px;
  width: 100%;
  border-radius: 999px;
  overflow: hidden;
  background: var(--dsw-alias-border-l1);
}
.dsh-pd-progress-bar {
  position: absolute;
  inset: 0 auto 0 0;
  width: 38%;
  border-radius: 999px;
  background: var(--dsw-alias-brand-primary, var(--dsw-alias-state-business-primary));
  animation: dshPdProgress 1.2s ease-in-out infinite;
}
@keyframes dshPdProgress {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(300%); }
}
.dsh-pd-chevron {
  transition: transform 120ms ease;
}
.dsh-pd-chevron[data-expanded='true'] {
  transform: rotate(90deg);
}
@media (prefers-reduced-motion: reduce) {
  .dsh-pd-modal-mask::after, .dsh-pd-modal-dialog { animation: none; }
  .dsh-pd-progress-bar { animation: none; width: 55%; }
  .dsh-pd-chevron, .dsh-pd-switch-thumb { transition: none; }
}

/* ---- Form layout & inputs matching ModelsSection.module.css ---- */
.dsh-pd-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 12px;
}
.dsh-pd-pair-proto {
  display: grid;
  grid-template-columns: minmax(210px, 232px) minmax(0, 1fr);
  align-items: start;
  gap: 12px;
}
@media (max-width: 560px) {
  .dsh-pd-pair,
  .dsh-pd-pair-proto {
    grid-template-columns: minmax(0, 1fr);
  }
}
.dsh-pd-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.dsh-pd-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  color: var(--dsw-alias-label-secondary);
}
.dsh-pd-sublabel {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-pd-input,
.dsh-pd-select,
.dsh-pd-textarea {
  box-sizing: border-box;
  width: 100%;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
  line-height: 22px;
}
.dsh-pd-input,
.dsh-pd-select {
  height: 32px;
}
.dsh-pd-textarea {
  min-height: 76px;
  padding: 8px 10px;
  resize: vertical;
  font-family: var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: 12.5px;
  line-height: 18px;
}
@media (pointer: coarse) {
  .dsh-pd-input,
  .dsh-pd-select,
  .dsh-pd-textarea {
    font-size: 16px;
  }
}
.dsh-pd-select {
  appearance: none;
  padding-right: 32px;
  cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none'%3E%3Cpath d='M3 4.5L6 7.5L9 4.5' stroke='%2381858C' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 12px 12px;
}
.dsh-pd-input:focus,
.dsh-pd-select:focus,
.dsh-pd-textarea:focus {
  outline: none;
  border-color: var(--dsw-alias-state-business-primary);
}
.dsh-pd-input[aria-invalid='true'],
.dsh-pd-select[aria-invalid='true'] {
  border-color: var(--dsw-alias-state-error-primary);
}
.dsh-pd-input::placeholder,
.dsh-pd-textarea::placeholder {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-pd-input:disabled,
.dsh-pd-select:disabled,
.dsh-pd-textarea:disabled {
  opacity: 0.6;
  cursor: default;
}
.dsh-pd-hint {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-pd-info-note {
  margin: 0;
  padding: 8px 12px;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-module-platform);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-pd-error {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-state-error-primary);
}
.dsh-pd-url-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.dsh-pd-chip-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.dsh-pd-chip-btn {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-link);
  font: inherit;
  font-size: 12px;
  line-height: 16px;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-pd-chip-btn:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

/* ---- SegmentedControl aligned with dsh-client-ui-primitives SegmentedControl.module.css ---- */
.dsh-pd-seg {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 2px;
  padding: 4px;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-interactive-bg-hover);
  width: fit-content;
  max-width: 100%;
}
.dsh-pd-seg-btn {
  box-sizing: border-box;
  height: 28px;
  padding: 0 14px;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-pd-seg-btn[aria-pressed='true'] {
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-soft);
}
@media (hover: hover) {
  .dsh-pd-seg-btn:hover:not(:disabled) {
    color: var(--dsw-alias-label-primary);
  }
}
.dsh-pd-seg-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.dsh-pd-key-wrap {
  position: relative;
}
.dsh-pd-key-wrap .dsh-pd-input {
  padding-right: 36px;
}
.dsh-pd-key-eye {
  position: absolute;
  inset: 1px 1px 1px auto;
  width: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-pd-key-eye:hover:not(:disabled) {
    color: var(--dsw-alias-label-primary);
  }
}

/* ---- Buttons aligned with Button.module.css ---- */
.dsh-pd-btn-outline,
.dsh-pd-btn-ghost,
.dsh-pd-btn-primary {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: none;
  font: inherit;
  cursor: pointer;
}
.dsh-pd-btn-sm {
  height: 28px;
  padding: 0 10px;
  border-radius: var(--dsw-radius-sm);
  font-size: 12px;
  line-height: 18px;
}
.dsh-pd-btn-md {
  height: 36px;
  padding: 0 14px;
  border-radius: var(--dsw-radius-md);
  font-size: 14px;
  line-height: 22px;
}
.dsh-pd-btn-outline {
  border: 0.5px solid transparent;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) var(--dsw-alias-border-l3);
}
.dsh-pd-btn-ghost {
  background: transparent;
  color: var(--dsw-alias-label-secondary);
}
.dsh-pd-btn-primary {
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
}
@media (hover: hover) {
  .dsh-pd-btn-outline:hover:not(:disabled),
  .dsh-pd-btn-ghost:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
  .dsh-pd-btn-primary:hover:not(:disabled) {
    background: var(--dsw-alias-button-primary-hover);
  }
}
.dsh-pd-btn-outline:disabled,
.dsh-pd-btn-ghost:disabled,
.dsh-pd-btn-primary:disabled,
.dsh-pd-add-model:disabled,
.dsh-pd-text-action:disabled {
  opacity: 0.4;
  cursor: default;
}

/* Inline text action matching ModelsSection .textAction */
.dsh-pd-text-action {
  padding: 0 2px;
  border: none;
  border-radius: var(--dsw-radius-xs);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-pd-text-action:hover:not(:disabled) {
    color: var(--dsw-alias-label-primary);
  }
}

/* ---- Models section matching ModelsSection FoldSection + ModelRow ---- */
.dsh-pd-models-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 14px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}
.dsh-pd-models-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  min-height: 28px;
}
.dsh-pd-models-title {
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsh-pd-models-meta {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-pd-models-actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin-left: auto;
}

.dsh-pd-subpanel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-module-platform);
}
.dsh-pd-picker-list {
  max-height: 196px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dsh-pd-picker-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: var(--dsw-radius-md);
  cursor: pointer;
  font-size: 13px;
  line-height: 20px;
}
@media (hover: hover) {
  .dsh-pd-picker-item:hover {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
.dsh-pd-picker-id {
  color: var(--dsw-alias-label-primary);
  font-family: var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: 12.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-pd-picker-name {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-pd-model-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.dsh-pd-model-empty {
  margin: 0;
  padding: 12px;
  border: 1px dashed var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-lg);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}

/* Native DSH ModelRow layout: folded single text row, unfolded 2-col grid */
.dsh-pd-model-entry {
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-lg);
  padding: 6px 6px 6px 12px;
  display: flex;
  flex-direction: column;
  gap: 0;
}
.dsh-pd-model-entry[data-invalid='true'] {
  border-color: var(--dsw-alias-state-error-primary);
}
@media (hover: hover) {
  .dsh-pd-model-entry[data-folded='true']:hover {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
.dsh-pd-model-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 28px 28px;
  align-items: center;
  gap: 6px;
}
.dsh-pd-model-head[data-expanded='true'] {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 28px 28px;
  align-items: start;
}
@media (max-width: 520px) {
  .dsh-pd-model-head[data-expanded='true'] {
    grid-template-columns: minmax(0, 1fr) 28px 28px;
  }
  .dsh-pd-model-head[data-expanded='true'] .dsh-pd-model-name-wrap {
    grid-column: 1 / -1;
    grid-row: 2;
    padding-top: 4px;
  }
}
.dsh-pd-model-summary {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  min-height: 30px;
  padding-left: 2px;
  cursor: pointer;
}
.dsh-pd-model-summary-id {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
}
.dsh-pd-model-summary-id[data-unnamed='true'] {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-pd-model-summary-name {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-pd-model-summary-caps {
  flex: none;
  margin-left: auto;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  white-space: nowrap;
}
.dsh-pd-icon-btn {
  box-sizing: border-box;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}
.dsh-pd-model-head[data-expanded='true'] > .dsh-pd-icon-btn {
  margin-top: 2px;
}
@media (hover: hover) {
  .dsh-pd-icon-btn:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
  .dsh-pd-icon-btn[data-danger='true']:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover-danger);
    color: var(--dsw-alias-state-error-primary);
  }
}
.dsh-pd-icon-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.dsh-pd-model-advanced {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 6px 6px 0;
}
.dsh-pd-check-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  min-height: 28px;
}
.dsh-pd-check-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
}
.dsh-pd-checkbox {
  accent-color: var(--dsw-alias-brand-primary, var(--dsw-alias-button-primary-fill));
  margin: 0;
  cursor: pointer;
}

/* Native DSH Switch (copied from Switch.module.css) */
.dsh-pd-switch {
  box-sizing: border-box;
  position: relative;
  flex: 0 0 auto;
  width: 36px;
  height: 20px;
  padding: 2px;
  border: 0;
  border-radius: 999px;
  corner-shape: round;
  background: var(--dsw-alias-border-l3);
  cursor: pointer;
}
.dsh-pd-switch[aria-checked='true'] {
  background: var(--dsw-alias-brand-primary);
}
.dsh-pd-switch:disabled {
  cursor: default;
  opacity: 0.5;
}
.dsh-pd-switch:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
.dsh-pd-switch-thumb {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--dsw-alias-label-primary-foreground);
  transition: transform 120ms ease;
}
.dsh-pd-switch[aria-checked='false'] .dsh-pd-switch-thumb {
  background: var(--dsw-alias-switch-thumb, var(--dsw-alias-bg-layer-1));
}
.dsh-pd-switch[aria-checked='true'] .dsh-pd-switch-thumb {
  transform: translateX(16px);
}

/* Monochrome reasoning level pills */
.dsh-pd-level-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.dsh-pd-level-chip {
  box-sizing: border-box;
  height: 26px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-pd-level-chip:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
}
.dsh-pd-level-chip[aria-pressed='true'] {
  border-color: transparent;
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
  font-weight: 500;
}
.dsh-pd-level-chip:disabled {
  opacity: 0.4;
  cursor: default;
}

/* Matches ModelsSection .addModelButton */
.dsh-pd-add-model {
  box-sizing: border-box;
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  border: 0.5px solid transparent;
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
  margin-top: 2px;
}
@media (hover: hover) {
  .dsh-pd-add-model:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
`;

    function interpolate(template, params) {
      if (!params) return template;
      return template.replace(/\{(\w+)\}/g, (_, key) => (key in params ? String(params[key]) : `{${key}}`));
    }

    function deriveKeyRef(provider) {
      return `${String(provider || '').toUpperCase().replace(/[^A-Z0-9]+/g, '_')}_API_KEY`;
    }

    function shortenMaskedKey(masked) {
      if (typeof masked !== 'string' || masked.length === 0) return '';
      return masked.replace(/[•*·]{5,}/g, '••••');
    }

    function suggestCopyId(sourceProvider, taken) {
      const takenSet = new Set(taken || []);
      const normalized = String(sourceProvider || 'provider')
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '');
      const base = /^[a-z]/.test(normalized) ? normalized : `p-${normalized || 'provider'}`;
      const first = `${base}-copy`;
      if (!takenSet.has(first)) return first;
      for (let i = 2; i <= 999; i += 1) {
        const candidate = `${base}-copy-${i}`;
        if (!takenSet.has(candidate)) return candidate;
      }
      return `${base}-copy-${Date.now()}`;
    }

    function isHttpUrl(value) {
      if (typeof value !== 'string') return false;
      const trimmed = value.trim();
      if (!trimmed) return false;
      try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    }

    function checkApiKeyDraft(raw) {
      if (raw.length === 0) return 'keyBlank';
      const value = raw.trim();
      if (value.length === 0) return 'keyBlank';
      const first = value[0];
      const quoted = (first === '"' || first === '\'' || first === '`') && value.length > 1 && value.endsWith(first);
      if (ENV_LINE.test(value) || quoted || !LEGAL_API_KEY.test(value)) return 'keyInvalid';
      return null;
    }

    function parseCapacity(text) {
      const trimmed = String(text || '').trim();
      if (trimmed.length === 0) return { valid: true, value: undefined };
      const match = CAPACITY_PATTERN.exec(trimmed);
      if (!match) return { valid: false, value: NaN };
      const suffix = match[2] ? match[2].toLowerCase() : '';
      const scale = suffix === 'm' ? 1_000_000 : suffix === 'k' ? 1_000 : 1;
      const scaled = Number(match[1]) * scale;
      const rounded = Math.round(scaled);
      const exact = Math.abs(scaled - rounded) < 1e-6 ? rounded : scaled;
      if (!Number.isInteger(exact) || exact <= 0) return { valid: false, value: NaN };
      return { valid: true, value: exact };
    }

    function formatCapacity(value) {
      if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) return '';
      if (value % 1_000_000 === 0) return `${value / 1_000_000}M`;
      if (value % 1_000 === 0) return `${value / 1_000}K`;
      return String(value);
    }

    function adaptReasoningForProtocol(efforts, protocol) {
      if (efforts === undefined || efforts === false || typeof efforts !== 'object' || efforts === null) {
        return { efforts, adapted: false };
      }
      if (protocol !== GEMINI_PROTOCOL) {
        return { efforts: { ...efforts }, adapted: false };
      }
      const next = {};
      let adapted = false;
      for (const [level, wire] of Object.entries(efforts)) {
        if (!GEMINI_LEVELS.includes(level)) {
          adapted = true;
          continue;
        }
        if (wire !== level) adapted = true;
        next[level] = level;
      }
      if (Object.keys(next).length === 0) return { efforts: undefined, adapted: true };
      return { efforts: next, adapted };
    }

    function compactUrlDisplay(url) {
      if (!url) return '';
      return url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    }

    function protocolDisplayName(t, api) {
      if (api === 'openai-completions') return t('protocolOpenAiCompletions');
      if (api === 'openai-responses') return t('protocolOpenAiResponses');
      if (api === 'anthropic-messages') return t('protocolAnthropicMessages');
      if (api === 'google-generative-ai') return t('protocolGemini');
      return api || '';
    }

    function baseUrlPlaceholder(api) {
      if (api === 'anthropic-messages') return 'https://gateway.example';
      if (api === 'google-generative-ai') return 'https://gateway.example/v1beta';
      return 'https://gateway.example/v1';
    }

    function urlSuffixHelper(api, url, t) {
      const trimmed = String(url || '').trim();
      if (!trimmed || !isHttpUrl(trimmed)) return null;
      const noSlash = trimmed.replace(/\/+$/, '');
      let pathname = '';
      try { pathname = new URL(noSlash).pathname; } catch { return null; }
      const isBareOrigin = pathname === '' || pathname === '/';

      if (api === GEMINI_PROTOCOL) {
        if (/\/v1$/i.test(noSlash)) {
          return { label: t('urlHelperToV1Beta'), nextUrl: noSlash.replace(/\/v1$/i, '/v1beta') };
        }
        if (isBareOrigin) {
          return { label: t('urlHelperAppendV1Beta'), nextUrl: `${noSlash}/v1beta` };
        }
      }
      if (api === 'anthropic-messages') {
        if (/\/v1beta$/i.test(noSlash)) {
          return { label: t('urlHelperStripV1Beta'), nextUrl: noSlash.replace(/\/v1beta$/i, '') || noSlash };
        }
        if (/\/v1$/i.test(noSlash)) {
          return { label: t('urlHelperStripV1'), nextUrl: noSlash.replace(/\/v1$/i, '') || noSlash };
        }
      }
      if (api === 'openai-completions' || api === 'openai-responses') {
        if (/\/v1beta$/i.test(noSlash)) {
          return { label: t('urlHelperToV1'), nextUrl: noSlash.replace(/\/v1beta$/i, '/v1') };
        }
        if (isBareOrigin) {
          return { label: t('urlHelperAppendV1'), nextUrl: `${noSlash}/v1` };
        }
      }
      return null;
    }

    function resolveApiUrl(route) {
      try {
        return new URL(route, document.baseURI).toString();
      } catch {
        return '/' + route;
      }
    }

    function sendApiRequest(route, init) {
      const transport = typeof window !== 'undefined' ? window.__DSH_TRANSPORT__ : undefined;
      if (transport && typeof transport.fetch === 'function') {
        return transport.fetch(route, { cache: 'no-store', ...init });
      }
      return fetch(resolveApiUrl(route), { cache: 'no-store', credentials: 'same-origin', ...init });
    }

    async function callHostApi(route, init) {
      let res = await sendApiRequest(route, init);
      if (res.status === 404 && !init?.signal?.aborted) {
        await new Promise(resolve => setTimeout(resolve, 180));
        if (!init?.signal?.aborted) res = await sendApiRequest(route, init);
      }
      return res;
    }

    function IconCopy() {
      return h('svg', {
        width: 13, height: 13, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
      },
        h('rect', { x: 5.5, y: 5.5, width: 8, height: 8, rx: 1.8, stroke: 'currentColor', strokeWidth: 1.35 }),
        h('path', {
          d: 'M10.5 5.5V3.8C10.5 2.8 9.7 2 8.7 2H3.8C2.8 2 2 2.8 2 3.8V8.7C2 9.7 2.8 10.5 3.8 10.5H5.5',
          stroke: 'currentColor', strokeWidth: 1.35, strokeLinecap: 'round',
        }),
      );
    }

    function IconPlus() {
      return h('svg', {
        width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
      },
        h('path', {
          d: 'M8 3.2V12.8M3.2 8H12.8',
          stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round',
        }),
      );
    }

    function IconClose() {
      return h('svg', {
        width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
      },
        h('path', {
          d: 'M4 4L12 12M12 4L4 12',
          stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round',
        }),
      );
    }

    function IconTrash() {
      return h('svg', {
        width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
      },
        h('path', {
          d: 'M3 4.5H13M6 4.5V3.2C6 2.8 6.3 2.5 6.7 2.5H9.3C9.7 2.5 10 2.8 10 3.2V4.5M4.5 4.5L5.1 12.6C5.1 13.1 5.5 13.5 6 13.5H10C10.5 13.5 10.9 13.1 10.9 12.6L11.5 4.5',
          stroke: 'currentColor', strokeWidth: 1.35, strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
      );
    }

    function IconEye({ revealed }) {
      return h('svg', {
        width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
      },
        h('path', {
          d: 'M1.8 8C3.2 5.3 5.4 4 8 4C10.6 4 12.8 5.3 14.2 8C12.8 10.7 10.6 12 8 12C5.4 12 3.2 10.7 1.8 8Z',
          stroke: 'currentColor', strokeWidth: 1.35, strokeLinejoin: 'round',
        }),
        h('circle', { cx: 8, cy: 8, r: 2, stroke: 'currentColor', strokeWidth: 1.35 }),
        revealed ? h('path', { d: 'M3 13L13 3', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }) : null,
      );
    }

    function IconChevron({ expanded }) {
      return h('svg', {
        width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
        className: 'dsh-pd-chevron',
        'data-expanded': expanded ? 'true' : undefined,
      },
        h('path', {
          d: 'M6 4L10 8L6 12',
          stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
      );
    }

    function trapTabKey(event, container) {
      if (event.key !== 'Tab' || !container) return;
      const items = [...container.querySelectorAll(FOCUSABLE_SELECTOR)]
        .filter(el => el.offsetParent !== null || el === document.activeElement);
      if (items.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !container.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !container.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }

    function createDuplicateStore() {
      let state = {
        status: 'idle',
        report: null,
        error: null,
        openProviderId: null,
        openSourceLabel: null,
        openNonce: 0,
        opening: false,
        openError: null,
        triggerEl: null,
        notice: null,
      };
      let inflight = null;
      let noticeTimer = null;
      let noticePaused = false;
      let disposed = false;
      const listeners = new Set();

      function emit() {
        for (const fn of [...listeners]) {
          try { fn(); } catch { /* ignore */ }
        }
      }

      function setState(patch) {
        state = { ...state, ...patch };
        emit();
      }

      async function load(force) {
        if (disposed) return null;
        if (!force && state.status === 'ready' && state.report) return state.report;
        if (inflight) return inflight;
        if (!state.report) setState({ status: 'loading', error: null });
        inflight = (async () => {
          try {
            const res = await callHostApi(API_SOURCES, { method: 'GET' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            if (!disposed) {
              setState({ status: 'ready', report: data, error: null });
            }
            return data;
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            if (!disposed) {
              setState({
                status: state.report ? 'ready' : 'error',
                error: msg,
              });
            }
            return null;
          } finally {
            inflight = null;
          }
        })();
        return inflight;
      }

      async function openModal(providerId, displayName, triggerEl) {
        if (noticeTimer) {
          clearTimeout(noticeTimer);
          noticeTimer = null;
        }
        const nonce = state.openNonce + 1;
        setState({
          openProviderId: providerId,
          openSourceLabel: displayName || providerId,
          openNonce: nonce,
          opening: true,
          openError: null,
          triggerEl: triggerEl || null,
          notice: null,
        });
        const data = await load(true);
        if (disposed || state.openNonce !== nonce) return;
        if (!data) {
          setState({ opening: false, openError: state.error || 'load_failed' });
          return;
        }
        setState({ opening: false, openError: null });
      }

      async function retryOpen() {
        if (!state.openProviderId) return;
        const nonce = state.openNonce;
        setState({ opening: true, openError: null });
        const data = await load(true);
        if (disposed || state.openNonce !== nonce) return;
        if (!data) {
          setState({ opening: false, openError: state.error || 'load_failed' });
          return;
        }
        setState({ opening: false, openError: null });
      }

      function closeModal() {
        const returnTo = state.triggerEl;
        setState({
          openProviderId: null,
          openSourceLabel: null,
          opening: false,
          openError: null,
          triggerEl: null,
        });
        if (returnTo && returnTo.isConnected && typeof returnTo.focus === 'function') {
          setTimeout(() => {
            if (!returnTo.isConnected) return;
            try {
              returnTo.setAttribute('data-dsh-automatic-focus', '');
              returnTo.focus();
            } catch { /* ignore */ } finally {
              returnTo.removeAttribute('data-dsh-automatic-focus');
            }
          }, 0);
        }
      }

      function armNoticeTimer() {
        if (noticeTimer) clearTimeout(noticeTimer);
        if (noticePaused || !state.notice) return;
        noticeTimer = setTimeout(() => {
          noticeTimer = null;
          if (!disposed) setState({ notice: null });
        }, 7000);
      }

      function showNotice(notice) {
        noticePaused = false;
        setState({ notice });
        armNoticeTimer();
      }

      function setNoticePaused(paused) {
        noticePaused = Boolean(paused);
        if (noticePaused) {
          if (noticeTimer) {
            clearTimeout(noticeTimer);
            noticeTimer = null;
          }
        } else {
          armNoticeTimer();
        }
      }

      function dismissNotice() {
        if (noticeTimer) {
          clearTimeout(noticeTimer);
          noticeTimer = null;
        }
        noticePaused = false;
        setState({ notice: null });
      }

      return {
        getSnapshot: () => state,
        subscribe(fn) {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
        load,
        openModal,
        retryOpen,
        closeModal,
        showNotice,
        setNoticePaused,
        dismissNotice,
        dispose() {
          disposed = true;
          if (noticeTimer) clearTimeout(noticeTimer);
          listeners.clear();
        },
      };
    }

    function makeModelRow(raw, nextUid) {
      const id = typeof raw?.id === 'string' ? raw.id : '';
      const name = typeof raw?.name === 'string' && raw.name !== id ? raw.name : '';
      const input = Array.isArray(raw?.input) && raw.input.length > 0
        ? [...new Set(raw.input.filter(v => v === 'text' || v === 'image'))]
        : ['text'];
      const extra = {};
      if (raw && typeof raw === 'object') {
        for (const [k, v] of Object.entries(raw)) {
          if (['id', 'name', 'contextWindow', 'maxTokens', 'input', 'reasoningEfforts'].includes(k)) continue;
          extra[k] = v;
        }
      }
      let reasoningEfforts;
      if (raw?.reasoningEfforts === false) {
        reasoningEfforts = false;
      } else if (raw?.reasoningEfforts && typeof raw.reasoningEfforts === 'object') {
        reasoningEfforts = { ...raw.reasoningEfforts };
      }
      return {
        uid: nextUid(),
        id,
        name,
        contextText: formatCapacity(raw?.contextWindow),
        maxTokensText: formatCapacity(raw?.maxTokens),
        input: input.length > 0 ? input : ['text'],
        reasoningEfforts,
        extra,
      };
    }

    function serializeModelRows(rows, api) {
      return rows.map((row) => {
        const out = { ...row.extra, id: row.id.trim() };
        const trimmedName = row.name.trim();
        if (trimmedName.length > 0) out.name = trimmedName;
        const ctxParsed = parseCapacity(row.contextText);
        if (ctxParsed.valid && ctxParsed.value !== undefined) out.contextWindow = ctxParsed.value;
        const maxParsed = parseCapacity(row.maxTokensText);
        if (maxParsed.valid && maxParsed.value !== undefined) out.maxTokens = maxParsed.value;
        if (Array.isArray(row.input) && row.input.length > 0) out.input = [...row.input];
        if (row.reasoningEfforts === false) {
          out.reasoningEfforts = false;
        } else if (row.reasoningEfforts && typeof row.reasoningEfforts === 'object') {
          const adapted = adaptReasoningForProtocol(row.reasoningEfforts, api);
          if (adapted.efforts !== undefined) {
            out.reasoningEfforts = { ...adapted.efforts };
          }
        }
        return out;
      });
    }

    function mountStyle() {
      if (typeof document === 'undefined' || !document.head) return () => {};
      const el = document.createElement('style');
      el.setAttribute('data-dsh-provider-duplicate', '');
      el.textContent = CSS;
      document.head.appendChild(el);
      return () => { el.remove(); };
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(mountStyle, 'provider-duplicate: styles');
        ctx.effect(() => {
          const d1 = ctx.locale.register(NS, 'zh', DICT.zh);
          const d2 = ctx.locale.register(NS, 'en', DICT.en);
          return () => { d1(); d2(); };
        }, 'provider-duplicate: locales');

        const rawT = ctx.locale.bind(NS);
        const t = (key, params) => {
          const text = rawT(key);
          return interpolate(typeof text === 'string' && text !== key ? text : (DICT.en[key] ?? key), params);
        };

        const localizeApiError = (data, status) => {
          const code = data && typeof data.code === 'string' ? data.code : null;
          if (code && Object.hasOwn(ERROR_CODE_KEYS, code)) {
            return t(ERROR_CODE_KEYS[code]);
          }
          if (data && typeof data.error === 'string' && data.error.trim().length > 0) {
            return data.error;
          }
          return `HTTP ${status}`;
        };

        const store = createDuplicateStore();
        ctx.effect(() => () => store.dispose(), 'provider-duplicate: store');

        ctx.effect(() => {
          const refresh = () => {
            if (store.getSnapshot().status !== 'idle') void store.load(true);
          };
          const disposers = [];
          const remote = ctx.get('remote');
          if (remote && typeof remote.$on === 'function') {
            disposers.push(remote.$on('settings/document-updated', refresh));
            disposers.push(remote.$on('credentials/reference-updated', refresh));
            disposers.push(remote.$on('llm/adapters-updated', refresh));
          }
          disposers.push(ctx.on('connection/reset', refresh));
          return () => { for (const d of disposers) d(); };
        }, 'provider-duplicate: invalidations');

        function useLocaleTick() {
          const [, setTick] = useState(0);
          useEffect(() => ctx.locale.subscribe(() => setTick(n => n + 1)), []);
        }

        function useStoreSnapshot() {
          const [snap, setSnap] = useState(() => store.getSnapshot());
          useEffect(() => store.subscribe(() => setSnap(store.getSnapshot())), []);
          useEffect(() => {
            if (store.getSnapshot().status === 'idle') void store.load(false);
          }, []);
          return snap;
        }

        function ProviderCardExtension(props) {
          useLocaleTick();
          const snap = useStoreSnapshot();
          const provider = props.provider;
          if (!props.configured || !provider || provider.provider === 'deepseek-account') {
            return null;
          }

          const report = snap.report;
          const source = report && Array.isArray(report.sources)
            ? report.sources.find(item => item.provider === provider.provider)
            : null;

          const canDuplicate = Boolean(report && report.writable && report.canCreateCustom);
          const protoText = source ? protocolDisplayName(t, source.api) : '';
          const countText = source
            ? (source.modelsInherited ? t('modelsCatalog') : t('modelsCount', { count: source.models.length }))
            : '';
          const urlFull = source ? source.baseURL : '';
          const urlShort = compactUrlDisplay(urlFull);

          return h('div', { className: 'dsh-pd-card-bar' },
            h('div', { className: 'dsh-pd-card-meta', title: urlFull || undefined },
              protoText ? h('span', { className: 'dsh-pd-card-proto' }, protoText) : null,
              protoText && countText ? h('span', { className: 'dsh-pd-card-sep', 'aria-hidden': true }, '·') : null,
              countText ? h('span', { className: 'dsh-pd-card-count' }, countText) : null,
              (protoText || countText) && urlShort ? h('span', { className: 'dsh-pd-card-sep', 'aria-hidden': true }, '·') : null,
              urlShort ? h('span', { className: 'dsh-pd-card-url' }, urlShort) : null,
            ),
            h('button', {
              type: 'button',
              className: 'dsh-pd-copy-btn',
              disabled: report !== null && !canDuplicate,
              title: report !== null && !canDuplicate ? t('duplicateUnavailable') : undefined,
              'aria-label': t('duplicateBtnAria', { name: provider.displayName || provider.provider }),
              onClick: (event) => {
                void store.openModal(provider.provider, provider.displayName || provider.provider, event.currentTarget);
              },
            },
              h(IconCopy),
              t('duplicateBtn'),
            ),
          );
        }

        function DuplicateModalBody({ source, report, onClose, onCreated, onBusyChange, onRegisterEscape, dialogRef }) {
          const [openedAtRevision] = useState(() => report.revision);
          const uidRef = useRef(1);
          const nextUid = useCallback(() => {
            const id = uidRef.current;
            uidRef.current += 1;
            return id;
          }, []);

          const protocols = Array.isArray(report.protocols) && report.protocols.length > 0
            ? report.protocols
            : DEFAULT_PROTOCOLS;
          const allReasoningLevels = Array.isArray(report.reasoningLevels) && report.reasoningLevels.length > 0
            ? report.reasoningLevels
            : DEFAULT_REASONING_LEVELS;
          const takenSet = useMemo(() => new Set(report.taken || []), [report.taken]);

          const [targetProvider, setTargetProvider] = useState(() => suggestCopyId(source.provider, report.taken));
          const [displayName, setDisplayName] = useState('');
          const [api, setApi] = useState(() => (protocols.includes(source.api) ? source.api : protocols[0]));
          const [baseURL, setBaseURL] = useState(() => source.baseURL || '');

          const canCopyKey = Boolean(source.credential?.configured && source.credential?.ref && report.credentialsWritable);
          const canShareKey = Boolean(source.credential?.ref);
          const canShareConfiguredKey = Boolean(source.credential?.ref && source.credential?.configured);
          const initialKeyMode = canCopyKey
            ? 'copy'
            : (api === GEMINI_PROTOCOL
                ? (canShareConfiguredKey ? 'share' : 'new')
                : (canShareKey ? 'share' : 'none'));
          const [keyMode, setKeyMode] = useState(initialKeyMode);
          const [newKey, setNewKey] = useState('');
          const [showKey, setShowKey] = useState(false);

          const [models, setModels] = useState(() => (source.models || []).map(m => makeModelRow(m, nextUid)));
          const [expandedUids, setExpandedUids] = useState(() => new Set());
          const [focusModelUid, setFocusModelUid] = useState(null);
          const [batchOpen, setBatchOpen] = useState(false);
          const [batchText, setBatchText] = useState('');
          const [batchFeedback, setBatchFeedback] = useState(null);

          const [fetching, setFetching] = useState(false);
          const [fetchError, setFetchError] = useState(null);
          const [discovered, setDiscovered] = useState(null);
          const [pickedIds, setPickedIds] = useState(() => new Set());
          const [pickerQuery, setPickerQuery] = useState('');
          const discoverAbortRef = useRef(null);

          const [submitting, setSubmitting] = useState(false);
          const [attempted, setAttempted] = useState(false);
          const [refusedAttempt, setRefusedAttempt] = useState(0);
          const [submitError, setSubmitError] = useState(null);

          const routeInputRef = useRef(null);
          const addModelBtnRef = useRef(null);

          useEffect(() => {
            if (onBusyChange) onBusyChange(submitting);
            return () => { if (onBusyChange) onBusyChange(false); };
          }, [onBusyChange, submitting]);

          useEffect(() => {
            const el = routeInputRef.current;
            if (el) {
              el.focus();
              el.select();
            }
          }, []);

          useEffect(() => {
            if (focusModelUid === null) return;
            const input = dialogRef.current?.querySelector(`#dsh-pd-m-id-${focusModelUid}`);
            if (input && typeof input.focus === 'function') {
              input.scrollIntoView({ block: 'nearest' });
              input.focus();
            }
            setFocusModelUid(null);
          }, [dialogRef, focusModelUid]);

          useEffect(() => () => {
            if (discoverAbortRef.current) {
              discoverAbortRef.current.abort();
              discoverAbortRef.current = null;
            }
          }, []);

          useEffect(() => {
            if (!onRegisterEscape) return undefined;
            onRegisterEscape(() => {
              if (discovered) {
                setDiscovered(null);
                setPickerQuery('');
                return true;
              }
              if (batchOpen) {
                setBatchOpen(false);
                return true;
              }
              return false;
            });
            return () => onRegisterEscape(null);
          }, [batchOpen, discovered, onRegisterEscape]);

          useEffect(() => {
            if (refusedAttempt === 0) return;
            const root = dialogRef.current;
            if (!root) return;
            const firstInvalid = root.querySelector('[aria-invalid="true"]');
            if (firstInvalid && typeof firstInvalid.focus === 'function') {
              firstInvalid.scrollIntoView({ block: 'nearest' });
              firstInvalid.focus();
            } else if (models.length === 0 && addModelBtnRef.current) {
              addModelBtnRef.current.scrollIntoView({ block: 'nearest' });
              addModelBtnRef.current.focus();
            }
          }, [dialogRef, models.length, refusedAttempt]);

          const cancelDiscovery = useCallback(() => {
            if (discoverAbortRef.current) {
              discoverAbortRef.current.abort();
              discoverAbortRef.current = null;
            }
            setFetching(false);
            setDiscovered(null);
            setFetchError(null);
            setPickerQuery('');
          }, []);

          const handleProtocolChange = useCallback((nextApi) => {
            setApi(nextApi);
            setSubmitError(null);
            cancelDiscovery();
            if (nextApi === GEMINI_PROTOCOL) {
              if (keyMode === 'none' || (keyMode === 'share' && !source.credential?.configured)) {
                setKeyMode(canCopyKey ? 'copy' : (canShareConfiguredKey ? 'share' : 'new'));
              }
            }
          }, [canCopyKey, canShareConfiguredKey, cancelDiscovery, keyMode, source.credential?.configured]);

          const handleBaseUrlChange = useCallback((nextUrl) => {
            setBaseURL(nextUrl);
            cancelDiscovery();
          }, [cancelDiscovery]);

          const handleKeyModeChange = useCallback((nextMode) => {
            setKeyMode(nextMode);
            if (discoverAbortRef.current) {
              discoverAbortRef.current.abort();
              discoverAbortRef.current = null;
              setFetching(false);
            }
            setFetchError(null);
          }, []);

          const geminiWouldAdapt = useMemo(() => {
            if (api !== GEMINI_PROTOCOL) return false;
            return models.some(row =>
              row.reasoningEfforts
              && typeof row.reasoningEfforts === 'object'
              && adaptReasoningForProtocol(row.reasoningEfforts, GEMINI_PROTOCOL).adapted,
            );
          }, [api, models]);

          const routeTrimmed = targetProvider.trim();
          const routeError = routeTrimmed.length === 0
            ? (attempted ? t('providerIdRequired') : null)
            : !ROUTE_PATTERN.test(routeTrimmed)
              ? t('providerIdInvalid')
              : takenSet.has(routeTrimmed)
                ? t('providerIdTaken')
                : null;

          const urlTrimmed = baseURL.trim();
          const urlError = urlTrimmed.length === 0
            ? (attempted ? t('baseUrlRequired') : null)
            : !isHttpUrl(urlTrimmed)
              ? t('baseUrlInvalid')
              : null;

          const keyError = useMemo(() => {
            if (keyMode === 'new') {
              if (newKey.length === 0) {
                return attempted ? t(api === GEMINI_PROTOCOL ? 'keyRequired' : 'keyBlank') : null;
              }
              const errKey = checkApiKeyDraft(newKey);
              return errKey ? t(errKey) : null;
            }
            if (keyMode === 'none' && api === GEMINI_PROTOCOL) {
              return t('keyRequired');
            }
            if (keyMode === 'share' && api === GEMINI_PROTOCOL && !source.credential?.configured) {
              return t('keyRequired');
            }
            return null;
          }, [api, attempted, keyMode, newKey, source.credential?.configured]);

          const modelErrors = useMemo(() => {
            const seen = new Set();
            return models.map((row) => {
              const errs = {};
              const trimmed = row.id.trim();
              if (trimmed.length === 0) {
                if (attempted) errs.id = t('modelIdRequired');
              } else if (seen.has(trimmed)) {
                errs.id = t('modelIdDuplicate');
              } else {
                seen.add(trimmed);
              }
              if (row.contextText.trim().length > 0 && !parseCapacity(row.contextText).valid) {
                errs.contextWindow = t('capacityInvalid');
              }
              if (row.maxTokensText.trim().length > 0 && !parseCapacity(row.maxTokensText).valid) {
                errs.maxTokens = t('capacityInvalid');
              }
              if (row.reasoningEfforts && typeof row.reasoningEfforts === 'object') {
                const effective = api === GEMINI_PROTOCOL
                  ? adaptReasoningForProtocol(row.reasoningEfforts, api).efforts
                  : row.reasoningEfforts;
                if (effective && !Object.keys(effective).some(k => k !== 'off')) {
                  errs.reasoning = t('reasoningNeedsLevel');
                }
              }
              return errs;
            });
          }, [api, attempted, models]);

          const hasFormErrors = Boolean(
            routeTrimmed.length === 0 || routeError
            || urlTrimmed.length === 0 || urlError
            || keyError
            || (keyMode === 'new' && checkApiKeyDraft(newKey) !== null)
            || models.length === 0
            || models.some(m => m.id.trim().length === 0)
            || modelErrors.some(e => Object.keys(e).length > 0)
          );

          const templateCapabilities = useCallback(() => {
            const last = models[models.length - 1] || (source.models && source.models[source.models.length - 1]);
            const input = last && Array.isArray(last.input) && last.input.length > 0 ? [...last.input] : ['text'];
            let reasoningEfforts;
            if (last && last.reasoningEfforts && typeof last.reasoningEfforts === 'object') {
              reasoningEfforts = adaptReasoningForProtocol(last.reasoningEfforts, api).efforts;
            }
            return { input, reasoningEfforts };
          }, [api, models, source.models]);

          const addSingleModel = useCallback(() => {
            const caps = templateCapabilities();
            const row = makeModelRow({ id: '', input: caps.input, reasoningEfforts: caps.reasoningEfforts }, nextUid);
            setModels(prev => [...prev, row]);
            setExpandedUids(prev => new Set([...prev, row.uid]));
            setFocusModelUid(row.uid);
            setBatchFeedback(null);
          }, [nextUid, templateCapabilities]);

          const applyBatchPaste = useCallback(() => {
            const ids = batchText
              .split(/[\r\n,]+/)
              .map(s => s.trim())
              .filter(Boolean);
            if (ids.length === 0) {
              setBatchOpen(false);
              return;
            }
            const caps = templateCapabilities();
            const existing = new Set(models.map(r => r.id.trim()).filter(Boolean));
            const addedRows = [];
            let skipped = 0;
            for (const id of ids) {
              if (existing.has(id)) {
                skipped += 1;
                continue;
              }
              existing.add(id);
              addedRows.push(makeModelRow({
                id,
                input: caps.input,
                reasoningEfforts: caps.reasoningEfforts,
              }, nextUid));
            }
            if (addedRows.length > 0) {
              setModels(prev => [...prev.filter(r => r.id.trim().length > 0), ...addedRows]);
              setBatchFeedback(skipped > 0 ? t('batchAddedResult', { added: addedRows.length, skipped }) : null);
            } else {
              setBatchFeedback(t('batchAllDuplicate'));
            }
            setBatchText('');
            setBatchOpen(false);
          }, [batchText, models, nextUid, templateCapabilities]);

          const handleDiscover = useCallback(async () => {
            setFetchError(null);
            setBatchOpen(false);
            setBatchFeedback(null);
            if (!isHttpUrl(baseURL.trim())) {
              setFetchError(t('baseUrlInvalid'));
              return;
            }
            if (keyMode === 'new' && newKey.length > 0 && checkApiKeyDraft(newKey) !== null) {
              setFetchError(t(checkApiKeyDraft(newKey)));
              return;
            }
            if (discoverAbortRef.current) discoverAbortRef.current.abort();
            const controller = new AbortController();
            discoverAbortRef.current = controller;
            setFetching(true);
            try {
              const res = await callHostApi(API_DISCOVER, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                signal: controller.signal,
                body: JSON.stringify({
                  sourceProvider: source.provider,
                  baseURL: baseURL.trim(),
                  api,
                  keyMode,
                  ...(keyMode === 'new' && newKey.trim().length > 0 ? { apiKey: newKey.trim() } : {}),
                }),
              });
              if (controller.signal.aborted) return;
              const data = await res.json().catch(() => null);
              if (controller.signal.aborted) return;
              if (!res.ok || !data || !data.ok) {
                setFetchError(localizeApiError(data, res.status));
                return;
              }
              const list = Array.isArray(data.models) ? data.models : [];
              if (list.length === 0) {
                setFetchError(t('pickerEmpty'));
                return;
              }
              const currentIds = new Set(models.map(m => m.id.trim()).filter(Boolean));
              const initialPicked = new Set();
              for (const item of list) {
                if (currentIds.size === 0 || currentIds.has(item.id)) initialPicked.add(item.id);
              }
              setDiscovered(list);
              setPickedIds(initialPicked);
              setPickerQuery('');
            } catch (err) {
              if (!controller.signal.aborted) {
                setFetchError(err instanceof Error ? err.message : String(err));
              }
            } finally {
              if (discoverAbortRef.current === controller) {
                discoverAbortRef.current = null;
                setFetching(false);
              }
            }
          }, [api, baseURL, keyMode, models, newKey, source.provider]);

          const visibleDiscovered = useMemo(() => {
            if (!discovered) return [];
            const q = pickerQuery.trim().toLowerCase();
            if (!q) return discovered;
            return discovered.filter(item =>
              String(item.id || '').toLowerCase().includes(q)
              || String(item.name || '').toLowerCase().includes(q),
            );
          }, [discovered, pickerQuery]);

          const adoptDiscovered = useCallback(() => {
            if (!discovered) return;
            const caps = templateCapabilities();
            setModels((prev) => {
              const listedSet = new Set(discovered.map(d => d.id));
              const kept = prev.filter((row) => {
                const id = row.id.trim();
                if (id.length === 0) return false;
                return !listedSet.has(id) || pickedIds.has(id);
              });
              const keptIds = new Set(kept.map(r => r.id.trim()));
              const added = discovered
                .filter(item => pickedIds.has(item.id) && !keptIds.has(item.id))
                .map(item => makeModelRow({
                  id: item.id,
                  ...(item.name && item.name !== item.id ? { name: item.name } : {}),
                  contextWindow: item.contextWindow,
                  maxTokens: item.maxTokens,
                  input: Array.isArray(item.inputModalities) && item.inputModalities.length > 0
                    ? item.inputModalities
                    : caps.input,
                  reasoningEfforts: caps.reasoningEfforts,
                }, nextUid));
              return [...kept, ...added];
            });
            setDiscovered(null);
            setPickerQuery('');
          }, [discovered, nextUid, pickedIds, templateCapabilities]);

          const handleSubmit = useCallback(async (event) => {
            if (event && typeof event.preventDefault === 'function') event.preventDefault();
            setAttempted(true);
            setSubmitError(null);
            if (hasFormErrors) {
              const toExpand = new Set(expandedUids);
              models.forEach((row, idx) => {
                const errs = modelErrors[idx] || {};
                if (row.id.trim().length === 0 || Object.keys(errs).length > 0) {
                  toExpand.add(row.uid);
                }
              });
              setExpandedUids(toExpand);
              setSubmitError(t('formInvalidSummary'));
              setRefusedAttempt(n => n + 1);
              return;
            }
            setSubmitting(true);
            try {
              const payload = {
                sourceProvider: source.provider,
                targetProvider: routeTrimmed,
                displayName: displayName.trim(),
                api,
                baseURL: urlTrimmed,
                keyMode,
                ...(keyMode === 'new' ? { apiKey: newKey.trim() } : {}),
                models: serializeModelRows(models, api),
                ...(typeof openedAtRevision === 'number' ? { expectedRevision: openedAtRevision } : {}),
              };
              const res = await callHostApi(API_DUPLICATE, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify(payload),
              });
              const data = await res.json().catch(() => null);
              if (!res.ok || !data || !data.ok) {
                setSubmitError(localizeApiError(data, res.status));
                return;
              }
              onCreated({ ...data, sourceDisplayName: source.displayName || source.provider });
            } catch (err) {
              setSubmitError(err instanceof Error ? err.message : String(err));
            } finally {
              setSubmitting(false);
            }
          }, [
            api, displayName, expandedUids, hasFormErrors, keyMode, modelErrors, models,
            newKey, onCreated, openedAtRevision, routeTrimmed, source.displayName, source.provider, urlTrimmed,
          ]);

          const urlHelper = urlSuffixHelper(api, baseURL, t);
          const targetRefPreview = ROUTE_PATTERN.test(routeTrimmed) ? deriveKeyRef(routeTrimmed) : '<NEW_ID>_API_KEY';
          const shortMask = shortenMaskedKey(source.credential?.masked);
          const protocolChanged = api !== source.api;
          const preservedList = useMemo(() => {
            const list = Array.isArray(source.preservedFields) ? source.preservedFields : [];
            return protocolChanged ? list.filter(f => f !== 'compat') : list;
          }, [protocolChanged, source.preservedFields]);
          const availableLevels = api === GEMINI_PROTOCOL ? GEMINI_LEVELS : allReasoningLevels;

          const modelsModifiedFromSource = useMemo(() => {
            const srcIds = (source.models || []).map(m => m.id).join('\n');
            const curIds = models.map(m => m.id.trim()).join('\n');
            return srcIds !== curIds;
          }, [models, source.models]);

          const visibleAllSelected = visibleDiscovered.length > 0
            && visibleDiscovered.every(item => pickedIds.has(item.id));

          return h('form', {
            ref: dialogRef,
            className: 'dsh-pd-modal-dialog',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': 'dsh-pd-modal-title',
            onSubmit: handleSubmit,
            tabIndex: -1,
          },
            h('div', { className: 'dsh-pd-modal-head' },
              h('div', { className: 'dsh-pd-modal-title-group' },
                h('h2', { id: 'dsh-pd-modal-title', className: 'dsh-pd-modal-title' }, t('modalTitle')),
                h('span', { className: 'dsh-pd-source-tag', title: source.provider },
                  t('modalSourceBadge', { name: source.displayName || source.provider }),
                ),
              ),
              h('button', {
                type: 'button',
                className: 'dsh-pd-modal-close',
                'aria-label': t('close'),
                disabled: submitting,
                onClick: onClose,
              }, h(IconClose)),
            ),

            h('div', { className: 'dsh-pd-modal-body' },
              h('div', { className: 'dsh-pd-pair' },
                h('div', { className: 'dsh-pd-field' },
                  h('label', { className: 'dsh-pd-label', htmlFor: 'dsh-pd-route' }, t('providerId')),
                  h('input', {
                    ref: routeInputRef,
                    id: 'dsh-pd-route',
                    type: 'text',
                    className: 'dsh-pd-input',
                    value: targetProvider,
                    placeholder: 'my-provider-copy',
                    'aria-invalid': Boolean(routeError) || undefined,
                    disabled: submitting,
                    onChange: e => setTargetProvider(e.target.value),
                  }),
                  routeError
                    ? h('p', { className: 'dsh-pd-error' }, routeError)
                    : h('p', { className: 'dsh-pd-hint' }, t('providerIdHint')),
                ),
                h('div', { className: 'dsh-pd-field' },
                  h('label', { className: 'dsh-pd-label', htmlFor: 'dsh-pd-display-name' }, t('displayName')),
                  h('input', {
                    id: 'dsh-pd-display-name',
                    type: 'text',
                    className: 'dsh-pd-input',
                    value: displayName,
                    placeholder: routeTrimmed || t('displayNamePlaceholder'),
                    disabled: submitting,
                    onChange: e => setDisplayName(e.target.value),
                  }),
                ),
              ),

              h('div', { className: 'dsh-pd-pair-proto' },
                h('div', { className: 'dsh-pd-field' },
                  h('label', { className: 'dsh-pd-label', htmlFor: 'dsh-pd-api' }, t('apiProtocol')),
                  h('select', {
                    id: 'dsh-pd-api',
                    className: 'dsh-pd-select',
                    value: api,
                    disabled: submitting,
                    onChange: e => handleProtocolChange(e.target.value),
                  }, protocols.map(choice =>
                    h('option', { key: choice, value: choice }, protocolDisplayName(t, choice)),
                  )),
                ),
                h('div', { className: 'dsh-pd-field' },
                  h('label', { className: 'dsh-pd-label', htmlFor: 'dsh-pd-base-url' }, t('baseUrl')),
                  h('div', { className: 'dsh-pd-url-row' },
                    h('input', {
                      id: 'dsh-pd-base-url',
                      type: 'text',
                      className: 'dsh-pd-input',
                      value: baseURL,
                      placeholder: baseUrlPlaceholder(api),
                      'aria-invalid': Boolean(urlError) || undefined,
                      disabled: submitting,
                      onChange: e => handleBaseUrlChange(e.target.value),
                    }),
                    urlHelper
                      ? h('div', { className: 'dsh-pd-chip-row' },
                          h('button', {
                            type: 'button',
                            className: 'dsh-pd-chip-btn',
                            disabled: submitting,
                            onClick: () => handleBaseUrlChange(urlHelper.nextUrl),
                          }, urlHelper.label),
                        )
                      : null,
                  ),
                  urlError ? h('p', { className: 'dsh-pd-error' }, urlError) : null,
                ),
              ),

              geminiWouldAdapt ? h('p', { className: 'dsh-pd-info-note' }, t('reasoningGeminiHint')) : null,
              protocolChanged && source.hasCompat ? h('p', { className: 'dsh-pd-info-note' }, t('compatOmittedHint')) : null,

              h('div', { className: 'dsh-pd-field' },
                h('span', { className: 'dsh-pd-label' }, t('apiKey')),
                h('div', { className: 'dsh-pd-seg', role: 'group', 'aria-label': t('apiKey') },
                  canCopyKey ? h('button', {
                    type: 'button',
                    className: 'dsh-pd-seg-btn',
                    'aria-pressed': keyMode === 'copy',
                    disabled: submitting,
                    onClick: () => handleKeyModeChange('copy'),
                  }, t('keyModeCopy')) : null,
                  canShareKey ? h('button', {
                    type: 'button',
                    className: 'dsh-pd-seg-btn',
                    'aria-pressed': keyMode === 'share',
                    disabled: submitting,
                    onClick: () => handleKeyModeChange('share'),
                  }, t('keyModeShare')) : null,
                  h('button', {
                    type: 'button',
                    className: 'dsh-pd-seg-btn',
                    'aria-pressed': keyMode === 'new',
                    disabled: submitting || !report.credentialsWritable,
                    title: !report.credentialsWritable ? t('keyStoreReadOnly') : undefined,
                    onClick: () => handleKeyModeChange('new'),
                  }, t('keyModeNew')),
                  api !== GEMINI_PROTOCOL ? h('button', {
                    type: 'button',
                    className: 'dsh-pd-seg-btn',
                    'aria-pressed': keyMode === 'none',
                    disabled: submitting,
                    onClick: () => handleKeyModeChange('none'),
                  }, t('keyModeNone')) : null,
                ),
                keyMode === 'copy'
                  ? h('p', { className: 'dsh-pd-hint' },
                      shortMask
                        ? t('keyCopyHint', { masked: shortMask, targetRef: targetRefPreview })
                        : t('keyCopyHintNoMask', { targetRef: targetRefPreview }),
                    )
                  : null,
                keyMode === 'share'
                  ? h('p', { className: 'dsh-pd-hint' },
                      t('keyShareHint', { sourceRef: source.credential?.ref || '' }),
                    )
                  : null,
                keyMode === 'none'
                  ? h('p', { className: 'dsh-pd-hint' }, t('keyNoneHint'))
                  : null,
                keyMode === 'new'
                  ? h('div', { className: 'dsh-pd-key-wrap' },
                      h('input', {
                        type: showKey ? 'text' : 'password',
                        className: 'dsh-pd-input',
                        autoComplete: 'new-password',
                        value: newKey,
                        placeholder: t('keyPlaceholder'),
                        'aria-label': t('apiKey'),
                        'aria-invalid': Boolean(keyError) || undefined,
                        disabled: submitting,
                        onChange: e => setNewKey(e.target.value),
                      }),
                      newKey.length > 0
                        ? h('button', {
                            type: 'button',
                            className: 'dsh-pd-key-eye',
                            'aria-label': t(showKey ? 'keyHide' : 'keyShow'),
                            disabled: submitting,
                            onClick: () => setShowKey(v => !v),
                          }, h(IconEye, { revealed: showKey }))
                        : null,
                    )
                  : null,
                keyError ? h('p', { className: 'dsh-pd-error' }, keyError) : null,
              ),

              h('div', { className: 'dsh-pd-models-section' },
                h('div', { className: 'dsh-pd-models-head' },
                  h('span', { className: 'dsh-pd-models-title' }, t('modelsHeading')),
                  h('span', { className: 'dsh-pd-models-meta' }, t('modelsCount', { count: models.length })),
                  modelsModifiedFromSource && (source.models || []).length > 0
                    ? h('button', {
                        type: 'button',
                        className: 'dsh-pd-text-action',
                        disabled: submitting,
                        onClick: () => {
                          setModels((source.models || []).map(m => makeModelRow(m, nextUid)));
                          setExpandedUids(new Set());
                          setBatchFeedback(null);
                        },
                      }, t('restoreModels'))
                    : null,
                  models.length > 0
                    ? h('button', {
                        type: 'button',
                        className: 'dsh-pd-text-action',
                        disabled: submitting,
                        onClick: () => {
                          setModels([]);
                          setExpandedUids(new Set());
                          setBatchFeedback(null);
                        },
                      }, t('clearModels'))
                    : null,
                  h('div', { className: 'dsh-pd-models-actions' },
                    h('button', {
                      type: 'button',
                      className: 'dsh-pd-btn-ghost dsh-pd-btn-sm',
                      disabled: submitting,
                      onClick: () => {
                        setBatchOpen((v) => {
                          if (!v) setDiscovered(null);
                          return !v;
                        });
                        setBatchFeedback(null);
                      },
                    }, t('batchAdd')),
                    h('button', {
                      type: 'button',
                      className: 'dsh-pd-btn-outline dsh-pd-btn-sm',
                      disabled: submitting || fetching || !isHttpUrl(urlTrimmed),
                      onClick: handleDiscover,
                    }, t(fetching ? 'fetchingModels' : 'fetchModels')),
                  ),
                ),

                fetching
                  ? h('div', { className: 'dsh-pd-progress-track', role: 'progressbar', 'aria-label': t('fetchingModels') },
                      h('div', { className: 'dsh-pd-progress-bar' }),
                    )
                  : null,
                fetchError ? h('p', { className: 'dsh-pd-error' }, fetchError) : null,
                batchFeedback ? h('p', { className: 'dsh-pd-hint' }, batchFeedback) : null,

                discovered
                  ? h('div', { className: 'dsh-pd-subpanel' },
                      h('div', { className: 'dsh-pd-models-head' },
                        h('span', { className: 'dsh-pd-label' }, t('pickerTitle')),
                        h('div', { className: 'dsh-pd-models-actions' },
                          h('button', {
                            type: 'button',
                            className: 'dsh-pd-btn-ghost dsh-pd-btn-sm',
                            onClick: () => {
                              setPickedIds((prev) => {
                                const next = new Set(prev);
                                for (const item of visibleDiscovered) {
                                  if (visibleAllSelected) next.delete(item.id);
                                  else next.add(item.id);
                                }
                                return next;
                              });
                            },
                          }, t(visibleAllSelected ? 'pickerDeselectAll' : 'pickerSelectAll')),
                          h('button', {
                            type: 'button',
                            className: 'dsh-pd-btn-ghost dsh-pd-btn-sm',
                            onClick: () => { setDiscovered(null); setPickerQuery(''); },
                          }, t('pickerClose')),
                        ),
                      ),
                      h('input', {
                        type: 'search',
                        className: 'dsh-pd-input',
                        value: pickerQuery,
                        placeholder: t('pickerSearchPlaceholder'),
                        'aria-label': t('pickerSearchPlaceholder'),
                        onChange: e => setPickerQuery(e.target.value),
                        onKeyDown: (e) => {
                          if (e.key === 'Enter') e.preventDefault();
                        },
                      }),
                      visibleDiscovered.length === 0
                        ? h('p', { className: 'dsh-pd-hint' }, t('pickerNoMatch'))
                        : h('div', { className: 'dsh-pd-picker-list' },
                            visibleDiscovered.map(item =>
                              h('label', { key: item.id, className: 'dsh-pd-picker-item' },
                                h('input', {
                                  type: 'checkbox',
                                  className: 'dsh-pd-checkbox',
                                  checked: pickedIds.has(item.id),
                                  onChange: () => {
                                    setPickedIds((prev) => {
                                      const next = new Set(prev);
                                      if (next.has(item.id)) next.delete(item.id);
                                      else next.add(item.id);
                                      return next;
                                    });
                                  },
                                }),
                                h('span', { className: 'dsh-pd-picker-id' }, item.id),
                                item.name && item.name !== item.id
                                  ? h('span', { className: 'dsh-pd-picker-name' }, item.name)
                                  : null,
                              ),
                            ),
                          ),
                      h('div', { className: 'dsh-pd-foot-actions' },
                        h('button', {
                          type: 'button',
                          className: 'dsh-pd-btn-outline dsh-pd-btn-sm',
                          disabled: pickedIds.size === 0,
                          onClick: adoptDiscovered,
                        }, t('pickerAdopt', { count: pickedIds.size })),
                      ),
                    )
                  : null,

                batchOpen
                  ? h('div', { className: 'dsh-pd-subpanel' },
                      h('textarea', {
                        className: 'dsh-pd-textarea',
                        value: batchText,
                        'aria-label': t('batchLabel'),
                        placeholder: t('batchPlaceholder'),
                        disabled: submitting,
                        onChange: e => setBatchText(e.target.value),
                      }),
                      h('div', { className: 'dsh-pd-foot-actions' },
                        h('button', {
                          type: 'button',
                          className: 'dsh-pd-btn-ghost dsh-pd-btn-sm',
                          onClick: () => setBatchOpen(false),
                        }, t('batchCancel')),
                        h('button', {
                          type: 'button',
                          className: 'dsh-pd-btn-outline dsh-pd-btn-sm',
                          disabled: batchText.trim().length === 0,
                          onClick: applyBatchPaste,
                        }, t('batchApply')),
                      ),
                    )
                  : null,

                models.length === 0
                  ? h('p', { className: attempted ? 'dsh-pd-error' : 'dsh-pd-model-empty' },
                      t(attempted
                        ? 'modelsRequired'
                        : (source.modelsInherited ? 'modelsEmptyCatalogHint' : 'modelsEmptyHint')),
                    )
                  : h('div', { className: 'dsh-pd-model-list' },
                      models.map((row, idx) => {
                        const errs = modelErrors[idx] || {};
                        const invalid = Object.keys(errs).length > 0;
                        const expanded = expandedUids.has(row.uid);
                        const hasImage = row.input.includes('image');
                        const effectiveReasoning = row.reasoningEfforts && typeof row.reasoningEfforts === 'object'
                          ? (api === GEMINI_PROTOCOL
                              ? adaptReasoningForProtocol(row.reasoningEfforts, api).efforts
                              : row.reasoningEfforts)
                          : undefined;
                        const reasoningKeys = effectiveReasoning ? Object.keys(effectiveReasoning) : [];
                        const idInputId = `dsh-pd-m-id-${row.uid}`;
                        const nameInputId = `dsh-pd-m-name-${row.uid}`;
                        const ctxInputId = `dsh-pd-m-ctx-${row.uid}`;
                        const maxInputId = `dsh-pd-m-max-${row.uid}`;

                        const capParts = [];
                        if (hasImage) capParts.push(t('summaryImage'));
                        if (reasoningKeys.length > 0) capParts.push(t('summaryReasoning', { count: reasoningKeys.length }));
                        const capSummary = capParts.join(' · ');

                        const toggleExpanded = () => {
                          setExpandedUids((prev) => {
                            const next = new Set(prev);
                            if (next.has(row.uid)) next.delete(row.uid);
                            else next.add(row.uid);
                            return next;
                          });
                        };

                        const updateRow = (updater) => {
                          setModels(prev => prev.map((item, at) => (at === idx ? updater(item) : item)));
                        };

                        return h('div', {
                          key: row.uid,
                          className: 'dsh-pd-model-entry',
                          'data-folded': !expanded ? 'true' : undefined,
                          'data-invalid': invalid ? 'true' : undefined,
                        },
                          h('div', {
                            className: 'dsh-pd-model-head',
                            'data-expanded': expanded ? 'true' : undefined,
                          },
                            expanded
                              ? h(React.Fragment, null,
                                  h('div', { className: 'dsh-pd-field' },
                                    h('input', {
                                      id: idInputId,
                                      type: 'text',
                                      className: 'dsh-pd-input',
                                      value: row.id,
                                      placeholder: t('modelIdPlaceholder'),
                                      'aria-label': `${t('modelIdLabel')} ${idx + 1}`,
                                      'aria-invalid': Boolean(errs.id) || undefined,
                                      disabled: submitting,
                                      onChange: e => updateRow(item => ({ ...item, id: e.target.value })),
                                    }),
                                    errs.id ? h('p', { className: 'dsh-pd-error' }, errs.id) : null,
                                  ),
                                  h('div', { className: 'dsh-pd-field dsh-pd-model-name-wrap' },
                                    h('input', {
                                      id: nameInputId,
                                      type: 'text',
                                      className: 'dsh-pd-input',
                                      value: row.name,
                                      placeholder: t('modelNamePlaceholder'),
                                      'aria-label': `${t('modelNameLabel')} ${idx + 1}`,
                                      disabled: submitting,
                                      onChange: e => updateRow(item => ({ ...item, name: e.target.value })),
                                    }),
                                  ),
                                )
                              : h('div', { className: 'dsh-pd-model-summary', onClick: toggleExpanded },
                                  h('span', {
                                    className: 'dsh-pd-model-summary-id',
                                    'data-unnamed': row.id.trim().length === 0 ? 'true' : undefined,
                                  }, row.id.trim() || t('modelIdPlaceholder')),
                                  row.name.trim().length > 0 && row.name.trim() !== row.id.trim()
                                    ? h('span', { className: 'dsh-pd-model-summary-name' }, row.name.trim())
                                    : null,
                                  capSummary
                                    ? h('span', { className: 'dsh-pd-model-summary-caps' }, capSummary)
                                    : null,
                                ),
                            h('button', {
                              type: 'button',
                              className: 'dsh-pd-icon-btn',
                              'aria-expanded': expanded,
                              'aria-label': t('optionsBtnAria', { index: idx + 1 }),
                              disabled: submitting,
                              onClick: toggleExpanded,
                            }, h(IconChevron, { expanded })),
                            h('button', {
                              type: 'button',
                              className: 'dsh-pd-icon-btn',
                              'data-danger': 'true',
                              'aria-label': t('removeModelAria', { index: idx + 1 }),
                              disabled: submitting,
                              onClick: () => {
                                setModels(prev => prev.filter((_, at) => at !== idx));
                                setExpandedUids((prev) => {
                                  const next = new Set(prev);
                                  next.delete(row.uid);
                                  return next;
                                });
                              },
                            }, h(IconTrash)),
                          ),

                          expanded
                            ? h('div', { className: 'dsh-pd-model-advanced' },
                                h('div', { className: 'dsh-pd-pair' },
                                  h('div', { className: 'dsh-pd-field' },
                                    h('label', { className: 'dsh-pd-sublabel', htmlFor: ctxInputId }, t('contextWindowLabel')),
                                    h('input', {
                                      id: ctxInputId,
                                      type: 'text',
                                      inputMode: 'numeric',
                                      className: 'dsh-pd-input',
                                      value: row.contextText,
                                      placeholder: '1M',
                                      'aria-invalid': Boolean(errs.contextWindow) || undefined,
                                      disabled: submitting,
                                      onChange: e => updateRow(item => ({ ...item, contextText: e.target.value })),
                                    }),
                                    errs.contextWindow ? h('p', { className: 'dsh-pd-error' }, errs.contextWindow) : null,
                                  ),
                                  h('div', { className: 'dsh-pd-field' },
                                    h('label', { className: 'dsh-pd-sublabel', htmlFor: maxInputId }, t('maxTokensLabel')),
                                    h('input', {
                                      id: maxInputId,
                                      type: 'text',
                                      inputMode: 'numeric',
                                      className: 'dsh-pd-input',
                                      value: row.maxTokensText,
                                      placeholder: '128K',
                                      'aria-invalid': Boolean(errs.maxTokens) || undefined,
                                      disabled: submitting,
                                      onChange: e => updateRow(item => ({ ...item, maxTokensText: e.target.value })),
                                    }),
                                    errs.maxTokens ? h('p', { className: 'dsh-pd-error' }, errs.maxTokens) : null,
                                  ),
                                ),
                                h('div', { className: 'dsh-pd-field' },
                                  h('span', { className: 'dsh-pd-sublabel' }, t('inputTypesLabel')),
                                  h('div', { className: 'dsh-pd-check-row' },
                                    h('label', { className: 'dsh-pd-check-item' },
                                      h('input', {
                                        type: 'checkbox',
                                        className: 'dsh-pd-checkbox',
                                        checked: row.input.includes('text'),
                                        disabled: submitting || (row.input.length === 1 && row.input[0] === 'text'),
                                        onChange: (e) => {
                                          updateRow((item) => {
                                            const next = e.target.checked
                                              ? [...new Set(['text', ...item.input])]
                                              : item.input.filter(v => v !== 'text');
                                            return { ...item, input: next.length > 0 ? next : ['text'] };
                                          });
                                        },
                                      }),
                                      t('inputText'),
                                    ),
                                    h('label', { className: 'dsh-pd-check-item' },
                                      h('input', {
                                        type: 'checkbox',
                                        className: 'dsh-pd-checkbox',
                                        checked: row.input.includes('image'),
                                        disabled: submitting || (row.input.length === 1 && row.input[0] === 'image'),
                                        onChange: (e) => {
                                          updateRow((item) => {
                                            const next = e.target.checked
                                              ? [...new Set([...item.input, 'image'])]
                                              : item.input.filter(v => v !== 'image');
                                            return { ...item, input: next.length > 0 ? next : ['text'] };
                                          });
                                        },
                                      }),
                                      t('inputImage'),
                                    ),
                                  ),
                                ),
                                h('div', { className: 'dsh-pd-field' },
                                  h('div', { className: 'dsh-pd-models-head' },
                                    h('span', { className: 'dsh-pd-sublabel' }, t('reasoningLabel')),
                                    h('button', {
                                      type: 'button',
                                      role: 'switch',
                                      className: 'dsh-pd-switch',
                                      style: { marginLeft: 'auto' },
                                      'aria-checked': Boolean(row.reasoningEfforts && typeof row.reasoningEfforts === 'object'),
                                      'aria-label': t('reasoningLabel'),
                                      disabled: submitting,
                                      onClick: () => {
                                        const isOn = Boolean(row.reasoningEfforts && typeof row.reasoningEfforts === 'object');
                                        updateRow(item => ({
                                          ...item,
                                          reasoningEfforts: isOn
                                            ? undefined
                                            : { low: 'low', medium: 'medium', high: 'high' },
                                        }));
                                      },
                                    }, h('span', { className: 'dsh-pd-switch-thumb' })),
                                  ),
                                  row.reasoningEfforts && typeof row.reasoningEfforts === 'object'
                                    ? h('div', { className: 'dsh-pd-level-group', role: 'group', 'aria-label': t('reasoningLabel') },
                                        availableLevels.map((level) => {
                                          const active = Object.hasOwn(row.reasoningEfforts, level);
                                          return h('button', {
                                            key: level,
                                            type: 'button',
                                            className: 'dsh-pd-level-chip',
                                            'aria-pressed': active,
                                            disabled: submitting,
                                            onClick: () => {
                                              updateRow((item) => {
                                                const cur = { ...(item.reasoningEfforts || {}) };
                                                if (active) delete cur[level];
                                                else cur[level] = level === 'off' ? null : level;
                                                return { ...item, reasoningEfforts: cur };
                                              });
                                            },
                                          }, level);
                                        }),
                                      )
                                    : null,
                                  errs.reasoning ? h('p', { className: 'dsh-pd-error' }, errs.reasoning) : null,
                                ),
                              )
                            : null,
                        );
                      }),
                    ),

                h('button', {
                  ref: addModelBtnRef,
                  type: 'button',
                  className: 'dsh-pd-add-model',
                  disabled: submitting,
                  onClick: addSingleModel,
                },
                  h(IconPlus),
                  t('addModel'),
                ),
              ),

              preservedList.length > 0
                ? h('p', { className: 'dsh-pd-hint' }, t('preservedHint', { fields: preservedList.join(t('listSep')) }))
                : null,
            ),

            h('div', { className: 'dsh-pd-modal-foot' },
              h('div', { className: 'dsh-pd-foot-notes' },
                submitError ? h('p', { className: 'dsh-pd-error', role: 'alert' }, submitError) : null,
              ),
              h('div', { className: 'dsh-pd-foot-actions' },
                h('button', {
                  type: 'button',
                  className: 'dsh-pd-btn-outline dsh-pd-btn-md',
                  disabled: submitting,
                  onClick: onClose,
                }, t('cancel')),
                h('button', {
                  type: 'submit',
                  className: 'dsh-pd-btn-primary dsh-pd-btn-md',
                  disabled: submitting,
                }, t(submitting ? 'creating' : 'createCopy')),
              ),
            ),
          );
        }

        function FallbackModalDialog({ dialogRef, title, sourceLabel, loading, errorText, onRetry, onClose }) {
          useEffect(() => {
            if (dialogRef.current) dialogRef.current.focus();
          }, [dialogRef]);

          return h('div', {
            ref: dialogRef,
            className: 'dsh-pd-modal-dialog',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': 'dsh-pd-modal-title',
            style: { width: 'min(440px, 100%)' },
            tabIndex: -1,
          },
            h('div', { className: 'dsh-pd-modal-head' },
              h('div', { className: 'dsh-pd-modal-title-group' },
                h('h2', { id: 'dsh-pd-modal-title', className: 'dsh-pd-modal-title' }, title),
                sourceLabel ? h('span', { className: 'dsh-pd-source-tag' }, t('modalSourceBadge', { name: sourceLabel })) : null,
              ),
              h('button', {
                type: 'button',
                className: 'dsh-pd-modal-close',
                'aria-label': t('close'),
                onClick: onClose,
              }, h(IconClose)),
            ),
            h('div', { className: 'dsh-pd-modal-body' },
              loading
                ? h(React.Fragment, null,
                    h('p', { className: 'dsh-pd-hint' }, t('loadingSource')),
                    h('div', { className: 'dsh-pd-progress-track', role: 'progressbar', 'aria-label': t('loadingSource') },
                      h('div', { className: 'dsh-pd-progress-bar' }),
                    ),
                  )
                : h('p', { className: 'dsh-pd-error', role: 'alert' }, errorText),
            ),
            h('div', { className: 'dsh-pd-modal-foot' },
              h('div', { className: 'dsh-pd-foot-actions' },
                onRetry ? h('button', {
                  type: 'button',
                  className: 'dsh-pd-btn-outline dsh-pd-btn-md',
                  onClick: onRetry,
                }, t('retry')) : null,
                h('button', {
                  type: 'button',
                  className: 'dsh-pd-btn-outline dsh-pd-btn-md',
                  onClick: onClose,
                }, t('close')),
              ),
            ),
          );
        }

        function DuplicateModalHost(props) {
          useLocaleTick();
          const snap = useStoreSnapshot();
          const DocumentPortal = props.useDocumentPortal();
          const busyRef = useRef(false);
          const escapeChildRef = useRef(null);
          const dialogRef = useRef(null);
          const setBusy = useCallback((flag) => { busyRef.current = Boolean(flag); }, []);
          const registerEscape = useCallback((fn) => { escapeChildRef.current = fn; }, []);

          const source = useMemo(() => {
            if (!snap.openProviderId || !snap.report || !Array.isArray(snap.report.sources)) return null;
            return snap.report.sources.find(item => item.provider === snap.openProviderId) || null;
          }, [snap.openProviderId, snap.report]);

          const safeClose = useCallback(() => {
            if (busyRef.current) return;
            store.closeModal();
          }, []);

          const handleKeyDownCapture = useCallback((event) => {
            if (!snap.openProviderId) return;
            if (event.key === 'Tab') {
              trapTabKey(event, dialogRef.current);
              return;
            }
            if (event.key !== 'Escape') return;
            if (
              event.defaultPrevented
              || event.isComposing
              || event.keyCode === 229
              || event.repeat
              || event.metaKey
              || event.ctrlKey
              || event.altKey
              || event.shiftKey
            ) {
              return;
            }
            event.preventDefault();
            event.stopPropagation();
            if (escapeChildRef.current && escapeChildRef.current()) return;
            safeClose();
          }, [safeClose, snap.openProviderId]);

          const handleCreated = useCallback((result) => {
            store.closeModal();
            void store.load(true);
            const sourceLabel = result.sourceDisplayName || result.sourceProvider;
            const targetLabel = result.displayName || result.provider;
            const msg = result.credentialCopied
              ? t('createdNoticeCopiedKey', {
                  source: sourceLabel,
                  target: targetLabel,
                  count: result.modelCount,
                })
              : result.keyMode === 'share' && result.apiKeyEnv
                ? t('createdNoticeSharedKey', {
                    source: sourceLabel,
                    target: targetLabel,
                    ref: result.apiKeyEnv,
                    count: result.modelCount,
                  })
                : t('createdNotice', {
                    source: sourceLabel,
                    target: targetLabel,
                    count: result.modelCount,
                  });
            store.showNotice(msg);
          }, []);

          return h(React.Fragment, null,
            snap.notice
              ? h(DocumentPortal, null,
                  h('div', { className: 'dsh-pd-toast-host' },
                    h('div', {
                      className: 'dsh-pd-toast',
                      role: 'status',
                      'aria-live': 'polite',
                      onMouseEnter: () => store.setNoticePaused(true),
                      onMouseLeave: () => store.setNoticePaused(false),
                      onFocus: () => store.setNoticePaused(true),
                      onBlur: () => store.setNoticePaused(false),
                    },
                      h('span', { className: 'dsh-pd-toast-dot', 'aria-hidden': true }),
                      h('span', null, snap.notice),
                      h('button', {
                        type: 'button',
                        className: 'dsh-pd-toast-dismiss',
                        'aria-label': t('dismissNotice'),
                        onClick: () => store.dismissNotice(),
                      }, h(IconClose)),
                    ),
                  ),
                )
              : null,
            snap.openProviderId
              ? h(DocumentPortal, { onKeyDownCapture: handleKeyDownCapture },
                  h('div', { className: 'dsh-pd-modal-root', role: 'presentation' },
                    h('div', {
                      className: 'dsh-pd-modal-mask',
                      'aria-hidden': true,
                      onClick: safeClose,
                    }),
                    !snap.opening && !snap.openError && source && snap.report
                      ? h(DuplicateModalBody, {
                          key: `${source.provider}:${snap.openNonce}`,
                          source,
                          report: snap.report,
                          dialogRef,
                          onClose: safeClose,
                          onCreated: handleCreated,
                          onBusyChange: setBusy,
                          onRegisterEscape: registerEscape,
                        })
                      : h(FallbackModalDialog, {
                          dialogRef,
                          title: t('modalTitle'),
                          sourceLabel: snap.openSourceLabel,
                          loading: snap.opening,
                          errorText: snap.openError ? t('loadError') : t('sourceMissing'),
                          onRetry: snap.openError ? () => { void store.retryOpen(); } : null,
                          onClose: safeClose,
                        }),
                  ),
                )
              : null,
          );
        }

        ctx.slots.inject('settings.models.provider-card', () => ctx.slots.register({
          name: 'settings.models.provider-card',
          key: 'llm-pi-ai',
        }, ProviderCardExtension));

        ctx.slots.inject('settings.models.provider-card', () => ctx.slots.register({
          name: 'settings.models.provider-card',
          key: 'llm-deepseek',
        }, ProviderCardExtension));

        ctx.slots.inject('settings.models.footer', () => ctx.slots.register({
          name: 'settings.models.footer',
          id: 'provider-duplicate-host',
          order: 10,
        }, DuplicateModalHost));
      },
    };
  },
});
