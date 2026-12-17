window.__ModuleLoader__.load({
  id: '@local/dsh-orchestrator-presets',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const {
      useCallback,
      useEffect,
      useId,
      useLayoutEffect,
      useMemo,
      useRef,
      useState,
      useSyncExternalStore,
    } = React;

    const NS = 'orchestratorWorkerModel';
    const FORM_NS = 'subagent-model-selection-settings';
    const INHERIT_KEY = '__inherit__';

    const zh = {
      trigger: '执行者',
      title: '执行者模型',
      aria: '执行者模型：{model}',
      tooltip: '新建执行者子代理使用的模型。已启动的执行者保持当前模型。',
      hint: '新建执行者子代理的默认模型（整个配置共用）。已启动的执行者保持当前模型。',
      inherit: '与编排器相同',
      inheritHint: '不单独指定模型，执行者沿用编排器的模型。',
      loading: '正在加载模型…',
      loadError: '无法加载模型：{message}',
      retry: '重试',
      empty: '没有可用模型。请在“设置 → 模型”中添加提供方。',
      saveError: '无法保存：{message}',
      saveRefused: '主机拒绝了此更改。',
      contextFree: '剩余 {percent}%',
      contextLine: '{name}：剩余 {percent}%（约 {free} / {window} tokens）',
      tokensThousand: '{value}K',
      tokensMillion: '{value}M',
      saving: '正在保存…',
      unavailable: '不可用',
      notWritable: '此设置不可写。',
      modeLabel: '编排器委派',
      modeReuse: '复用执行者',
      modeFresh: '每步新建执行者',
      modeAriaReuse: '编排器委派：复用执行者',
      modeAriaFresh: '编排器委派：每步新建执行者',
      modeReuseTitle: '当前为新逻辑：相关步骤和后续消息复用同一执行者；仅转到无关任务或上下文将满时新建。',
      modeFreshTitle: '当前为旧逻辑：验证一步后新建执行者；编排器可自行只读检查，并可使用 todo_write。',
      modeSaveError: '无法更改逻辑：{message}',
    };

    const en = {
      trigger: 'Worker',
      title: 'Worker model',
      aria: 'Worker model: {model}',
      tooltip: 'Model for new worker subagents. Existing workers keep their current model.',
      hint: 'Default model for new worker subagents (profile-wide). Existing workers keep their current model.',
      inherit: 'Same as orchestrator',
      inheritHint: 'Do not set a worker model; the worker inherits the orchestrator model.',
      loading: 'Loading models…',
      loadError: 'Could not load models: {message}',
      retry: 'Retry',
      empty: 'No models available. Add a provider in Settings → Models.',
      saveError: 'Could not save: {message}',
      saveRefused: 'The Host refused this change.',
      contextFree: '{percent}% free',
      contextLine: '{name}: {percent}% free (~{free} of {window} tokens)',
      tokensThousand: '{value}K',
      tokensMillion: '{value}M',
      saving: 'Saving…',
      unavailable: 'Unavailable',
      notWritable: 'This setting is not writable.',
      modeLabel: 'Orchestrator delegation',
      modeReuse: 'Reuse worker',
      modeFresh: 'Fresh worker per step',
      modeAriaReuse: 'Orchestrator delegation: reuse worker',
      modeAriaFresh: 'Orchestrator delegation: fresh worker per step',
      modeReuseTitle: 'Latest policy: reuse the same worker via send_message for related steps and follow-ups; spawn a new worker only for unrelated work or when its context is nearly full.',
      modeFreshTitle: 'Previous policy: start a fresh worker after each verified step; the orchestrator may inspect files read-only and use todo_write.',
      modeSaveError: 'Could not change delegation mode: {message}',
    };

    const ru = {
      trigger: 'Исполнитель',
      title: 'Модель исполнителя',
      aria: 'Модель исполнителя: {model}',
      tooltip: 'Модель новых субагентов-исполнителей. Уже запущенные исполнители сохраняют текущую модель.',
      hint: 'Модель новых субагентов-исполнителей (общая настройка профиля). Уже запущенные исполнители сохраняют текущую модель.',
      inherit: 'Как у оркестратора',
      inheritHint: 'Не задавать отдельную модель — исполнитель использует модель оркестратора.',
      loading: 'Загрузка моделей…',
      loadError: 'Не удалось загрузить модели: {message}',
      retry: 'Повторить',
      empty: 'Нет доступных моделей. Добавьте провайдера в «Настройки → Модели».',
      saveError: 'Не удалось сохранить: {message}',
      saveRefused: 'Хост отклонил это изменение.',
      contextFree: '{percent}% свободно',
      contextLine: '{name}: {percent}% свободно (~{free} из {window} токенов)',
      tokensThousand: '{value} тыс.',
      tokensMillion: '{value} млн',
      saving: 'Сохранение…',
      unavailable: 'Недоступно',
      notWritable: 'Эта настройка недоступна для записи.',
      modeLabel: 'Логика оркестратора',
      modeReuse: 'Переиспользовать воркера',
      modeFresh: 'Новый воркер на шаг',
      modeAriaReuse: 'Логика оркестратора: переиспользовать воркера',
      modeAriaFresh: 'Логика оркестратора: новый воркер на каждый шаг',
      modeReuseTitle: 'Новая логика: связанные шаги и уточнения идут через send_message одному воркеру; новый воркер — только для другой задачи или при почти полном контексте.',
      modeFreshTitle: 'Прежняя логика: после проверки шага запускается новый воркер; оркестратор может сам читать файлы и использовать todo_write.',
      modeSaveError: 'Не удалось изменить логику: {message}',
    };

    const CSS = `
      .owm-root { position: relative; display: inline-flex; align-items: center; min-width: 0; flex: 0 1 auto; }
      .owm-trigger {
        display: flex; align-items: center; gap: 4px; min-width: 0; max-width: 200px; height: 28px;
        padding: 0 4px 0 8px; border: none; border-radius: var(--dsw-radius-sm, 6px); background: transparent;
        color: var(--dsw-alias-label-secondary, #555); font: inherit; font-size: 13px; line-height: 20px;
        cursor: pointer;
      }
      @media (hover: hover) {
        .owm-trigger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12)); }
      }
      .owm-trigger:focus-visible {
        outline: none; box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary, #4c6ef5));
      }
      .owm-trigger:disabled { color: var(--dsw-alias-label-dimmed, #999); cursor: default; }
      .owm-trigger-icon { flex: 0 0 auto; color: var(--dsw-alias-label-caption, #777); display: block; }
      .owm-trigger-label { flex: 0 0 auto; color: var(--dsw-alias-label-caption, #777); font-size: 12px; }
      .owm-trigger-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .owm-chevron {
        flex: 0 0 auto; color: var(--dsw-alias-label-caption, #777); display: block; transition: transform 120ms ease;
      }
      .owm-chevron[data-open] { transform: rotate(180deg); }
      /* The stretched trigger lets its model name ellipsize; drop its label
         first on narrow rows so the name keeps the room and the orchestrator's
         model seat never has to collapse. The tooltip and menu still name the
         worker model when the trigger runs out of text space. */
      @container (max-width: 760px) { .owm-trigger-label { display: none; } }
      /* The composer row pins its controls to the right and leaves a gap after
         the access chip. While this seat is mounted, the plugin marks the row
         and lets its trailing group grow, so the Worker selector stretches over
         that gap and yields text before the main model seat does. The marker
         classes of the core are CSS-module hashes, so the DOM attributes are
         the stable seam. */
      @media (min-width: 640px) { [data-owm-row] { flex-wrap: nowrap; } }
      [data-owm-row] > [data-owm-trailing] { flex: 1 1 auto; min-width: 0; margin-left: 0; }
      [data-owm-row] [data-owm-controls] { flex: 1 1 auto; min-width: 0; }
      [data-owm-row] [data-owm-controls] .owm-root { flex: 1 1 auto; min-width: 0; }
      [data-owm-row] [data-owm-controls] .owm-trigger { flex: 1 1 auto; min-width: 0; max-width: none; }
      [data-owm-row] [data-owm-controls] .owm-chevron { margin-left: auto; }
      [data-owm-row] [data-owm-controls] > [data-slot="conversation.input.model"] > * { flex: 0 0 auto; }
      .owm-menu {
        box-sizing: border-box; position: fixed; z-index: 1100; width: min(280px, calc(100vw - 24px));
        overflow-y: auto; padding: 4px; border: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.24));
        border-radius: var(--dsw-radius-md, 10px); background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1, #fff));
        box-shadow: var(--dsw-elevation-prominent, 0 8px 30px rgba(0, 0, 0, 0.18));
        color: var(--dsw-alias-label-primary, #111);
      }
      .owm-header { padding: 6px 8px 4px; }
      .owm-title { font-size: 12px; font-weight: 600; line-height: 18px; }
      .owm-hint { margin-top: 2px; color: var(--dsw-alias-label-secondary, #666); font-size: 11px; line-height: 16px; }
      .owm-divider { height: 1px; margin: 4px 0; background: var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.24)); }
      .owm-group {
        padding: 6px 8px 2px; color: var(--dsw-alias-label-secondary, #666); font-size: 11px; line-height: 16px;
      }
      .owm-option {
        display: flex; width: 100%; align-items: flex-start; justify-content: space-between; gap: 8px;
        padding: 6px 8px; border: none; border-radius: var(--dsw-radius-sm, 6px); background: transparent;
        color: inherit; text-align: left; font: inherit; font-size: 13px; line-height: 20px; cursor: pointer;
      }
      .owm-option:hover:not(:disabled), .owm-option:focus-visible {
        background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12)); outline: none;
      }
      .owm-option:disabled { opacity: 0.6; cursor: default; }
      .owm-option-copy { display: flex; min-width: 0; flex-direction: column; }
      .owm-option-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .owm-option-sub {
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        color: var(--dsw-alias-label-secondary, #666); font-size: 11px; line-height: 16px;
      }
      .owm-check { flex: 0 0 auto; color: var(--dsw-alias-brand-primary, #4c6ef5); }
      .owm-note { padding: 8px; color: var(--dsw-alias-label-secondary, #666); font-size: 12px; line-height: 18px; }
      .owm-error {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 6px; margin: 3px 0;
        padding: 6px 8px; border-radius: var(--dsw-radius-md, 10px);
        background: var(--dsw-alias-interactive-bg-hover-danger, rgba(220, 38, 38, 0.08));
        color: var(--dsw-alias-state-error-primary, #c92a2a); font-size: 11px; line-height: 16px;
      }
      .owm-retry {
        flex: 0 0 auto; padding: 0; border: none; background: transparent; color: inherit;
        font: inherit; font-weight: 600; cursor: pointer;
      }
      .owm-context {
        display: inline-flex; flex: 0 0 auto; align-items: center; gap: 3px; padding: 0 2px;
        color: var(--dsw-alias-label-secondary, #666); font-size: 12px; line-height: 20px; white-space: nowrap;
      }
      .owm-context[data-low] { color: var(--dsw-alias-state-warn-primary, #b7791f); }
      .owm-context[data-critical] { color: var(--dsw-alias-state-error-primary, #c92a2a); }
      .owm-context-ring { display: block; flex: 0 0 auto; }
      .owm-context-ring-track { fill: none; stroke: var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.35)); }
      .owm-context-ring-fill { fill: none; stroke: currentColor; transition: stroke-dasharray 200ms ease; }
      .owm-context-text { white-space: nowrap; }
      @media (max-width: 760px) { .owm-context-text { display: none; } }
    `;

    const MODE_CSS = `
      .owm-mode {
        box-sizing: border-box; display: flex; width: 100%; align-items: center; justify-content: space-between;
        gap: 10px; min-height: 40px; margin-top: 4px; padding: 6px 8px; border: none;
        border-radius: var(--dsw-radius-md, 10px); background: transparent; color: var(--dsw-alias-label-primary, #111);
        font: inherit; text-align: left; cursor: pointer;
      }
      @media (hover: hover) {
        .owm-mode:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12)); }
      }
      .owm-mode:focus-visible {
        outline: none; background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12));
        box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary, #4c6ef5));
      }
      .owm-mode:disabled { opacity: 0.55; cursor: default; }
      .owm-mode-copy { display: flex; min-width: 0; flex: 1 1 auto; flex-direction: column; }
      .owm-mode-label { font-size: 13px; line-height: 18px; }
      .owm-mode-value {
        overflow: hidden; color: var(--dsw-alias-label-secondary, #666); font-size: 11px; line-height: 16px;
        text-overflow: ellipsis; white-space: nowrap;
      }
      .owm-mode-track {
        position: relative; flex: 0 0 auto; width: 28px; height: 16px; border-radius: 999px;
        background: var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.4)); transition: background 120ms ease;
      }
      .owm-mode-track[data-checked] { background: var(--dsw-alias-brand-primary, #4c6ef5); }
      .owm-mode-thumb {
        position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%;
        background: var(--dsw-alias-bg-layer-1, #fff); transition: transform 120ms ease;
      }
      .owm-mode-track[data-checked] .owm-mode-thumb { transform: translateX(12px); }
    `;

    function useFormSnapshot(form) {
      return useSyncExternalStore(
        useCallback((listener) => form.subscribe(listener), [form]),
        useCallback(() => form.getSnapshot(), [form]),
      );
    }

    function routeKey(provider, model) {
      return `${provider}\u0000${model}`;
    }

    const CONTEXT_RADIUS = 5.5;
    const CONTEXT_CIRCUMFERENCE = 2 * Math.PI * CONTEXT_RADIUS;

    function formatTokens(value, t) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '?';
      const abs = Math.abs(value);
      if (abs < 1000) return String(Math.round(value));
      if (abs < 1_000_000) {
        const scaled = abs < 100_000 ? Math.round(value / 100) / 10 : Math.round(value / 1000);
        return t('tokensThousand', { value: scaled });
      }
      const scaled = abs < 10_000_000 ? Math.round(value / 100_000) / 10 : Math.round(value / 1_000_000);
      return t('tokensMillion', { value: scaled });
    }

    function workerDisplayName(entry) {
      if (entry && typeof entry.name === 'string' && entry.name.length > 0) return entry.name;
      return entry && typeof entry.id === 'string' ? entry.id : '';
    }

    function WorkerIcon() {
      return h('svg', {
        width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
        className: 'owm-trigger-icon',
      },
      h('path', { d: 'M8 2.5v3', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }),
      h('path', {
        d: 'M8 5.5L4.5 8v2M8 5.5l3.5 2.5v2', stroke: 'currentColor', strokeWidth: 1.4,
        strokeLinecap: 'round', strokeLinejoin: 'round',
      }),
      h('circle', { cx: 8, cy: 2.5, r: 1.5, fill: 'currentColor' }),
      h('circle', { cx: 4.5, cy: 11, r: 1.5, fill: 'currentColor' }),
      h('circle', { cx: 11.5, cy: 11, r: 1.5, fill: 'currentColor' }));
    }

    function ChevronIcon({ open }) {
      return h('svg', {
        width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
        className: 'owm-chevron', 'data-open': open ? '' : undefined,
      },
      h('path', {
        d: 'M4 6l4 4 4-4', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
      }));
    }

    function CheckIcon() {
      return h('svg', {
        width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
        style: { display: 'block' },
      },
      h('path', {
        d: 'M3.5 8.5l3 3 6-7', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
      }));
    }

    function ContextRing({ percent }) {
      const value = Math.max(0, Math.min(100, percent));
      return h('svg', {
        width: 14, height: 14, viewBox: '0 0 14 14', 'aria-hidden': true, className: 'owm-context-ring',
      },
      h('circle', {
        className: 'owm-context-ring-track', cx: 7, cy: 7, r: CONTEXT_RADIUS, strokeWidth: 2,
      }),
      h('circle', {
        className: 'owm-context-ring-fill', cx: 7, cy: 7, r: CONTEXT_RADIUS, strokeWidth: 2,
        strokeLinecap: 'round',
        strokeDasharray: `${CONTEXT_CIRCUMFERENCE * value / 100} ${CONTEXT_CIRCUMFERENCE}`,
        transform: 'rotate(-90 7 7)',
      }));
    }

    function WorkerModelSeat({
      t, form, loadModels, sessionId, useSession, useSessions, useDocumentPortal, refreshWorkerProjection,
    }) {
      const subagent = typeof useSession === 'function' ? useSession(snapshot => snapshot.subagent) : null;
      const sessionList = typeof useSessions === 'function' ? useSessions(state => state) : undefined;
      const presetValues = sessionList?.byId?.[sessionId]?.projectionValues;
      const preset = typeof presetValues?.agentPreset === 'string' ? presetValues.agentPreset : undefined;
      // The worker model is only meaningful where there are two roles to
      // configure: the Orchestrator preset. Standard, Chat, Minimal, and the
      // Worker preset itself show the single main model selector only.
      const hidden = (subagent !== null && subagent !== undefined)
        || preset !== 'orchestrator';
      const formState = useFormSnapshot(form);
      const [groups, setGroups] = useState([]);
      const [loadStatus, setLoadStatus] = useState('idle');
      const [loadError, setLoadError] = useState('');
      const [open, setOpen] = useState(false);
      const [menuStyle, setMenuStyle] = useState(null);
      const [saving, setSaving] = useState(false);
      const [saveError, setSaveError] = useState('');
      const rootRef = useRef(null);
      const triggerRef = useRef(null);
      const menuRef = useRef(null);
      const itemRefs = useRef([]);
      const focusOnOpen = useRef(false);
      const menuId = useId();
      const Portal = useDocumentPortal();

      // Mark the composer ancestors while the Worker seat is visible, so the
      // selector can stretch over the empty space after the access chip. The
      // core row owns the layout; the attributes only give the stylesheet a
      // stable seam on class names that are CSS-module hashes.
      useLayoutEffect(() => {
        if (hidden) return;
        const root = rootRef.current;
        const card = root?.closest('[data-composer-card]') ?? null;
        if (!root || !card) return;
        const chain = [];
        for (let node = root; node && node !== card; node = node.parentElement) chain.push(node);
        const row = chain[chain.length - 1];
        const trailing = chain[chain.length - 2];
        const controls = chain[chain.length - 3];
        if (!row || !trailing || !controls) return;
        row.setAttribute('data-owm-row', '');
        trailing.setAttribute('data-owm-trailing', '');
        controls.setAttribute('data-owm-controls', '');
        return () => {
          row.removeAttribute('data-owm-row');
          trailing.removeAttribute('data-owm-trailing');
          controls.removeAttribute('data-owm-controls');
        };
      }, [hidden]);

      const ready = formState?.status === 'ready';
      const writable = ready && formState.writable !== false;
      const value = ready ? formState.value : undefined;
      const defaultProvider = value?.defaultModel?.provider;
      const defaultModelId = value?.defaultModel?.model;
      const hasDefault = typeof defaultProvider === 'string' && typeof defaultModelId === 'string';
      const defaultKey = hasDefault ? routeKey(defaultProvider, defaultModelId) : INHERIT_KEY;

      const load = useCallback(async () => {
        setLoadStatus('loading');
        setLoadError('');
        try {
          const response = await loadModels();
          if (response && response.ok) {
            setGroups(Array.isArray(response.value?.groups) ? response.value.groups : []);
            setLoadStatus('ready');
          } else {
            setLoadStatus('error');
            setLoadError(response?.error?.message ?? '');
          }
        } catch (error) {
          setLoadStatus('error');
          setLoadError(error instanceof Error ? error.message : String(error));
        }
      }, [loadModels]);

      useEffect(() => {
        if (!hidden) void load();
      }, [hidden, load]);

      const workerCatalog = sessionList?.projectionsBySession?.[sessionId]?.values?.subagentCatalog;
      const workerEntries = useMemo(() => {
        if (!Array.isArray(workerCatalog)) return [];
        return workerCatalog.filter(entry => entry
          && typeof entry.id === 'string'
          && entry.mode !== 'external');
      }, [workerCatalog]);

      useEffect(() => {
        if (hidden || typeof refreshWorkerProjection !== 'function') return;
        for (const entry of workerEntries) {
          void refreshWorkerProjection(entry.id).catch(() => {});
        }
      }, [hidden, workerEntries, refreshWorkerProjection]);

      const workerContexts = useMemo(() => {
        const result = [];
        for (const entry of workerEntries) {
          const pressure = sessionList?.projectionsBySession?.[entry.id]?.values?.contextPressure;
          const used = pressure?.projectedTokens ?? pressure?.pressureTokens;
          const contextWindow = pressure?.contextWindow;
          if (typeof used !== 'number' || typeof contextWindow !== 'number' || contextWindow <= 0) continue;
          const usedPercent = Math.min(100, Math.max(0, Math.round(used / contextWindow * 100)));
          result.push({
            id: entry.id,
            name: workerDisplayName(entry),
            freePercent: 100 - usedPercent,
            remaining: Math.max(0, contextWindow - used),
            contextWindow,
            running: sessionList?.byId?.[entry.id]?.running === true,
          });
        }
        return result;
      }, [workerEntries, sessionList]);

      let selectedContext = null;
      for (let index = workerContexts.length - 1; index >= 0; index -= 1) {
        if (workerContexts[index].running) {
          selectedContext = workerContexts[index];
          break;
        }
      }
      if (selectedContext === null) selectedContext = workerContexts[workerContexts.length - 1] ?? null;

      const providerGroups = useMemo(() => {
        const result = [];
        for (const group of groups) {
          const models = Array.isArray(group.models) ? group.models : [];
          if (models.length === 0) continue;
          result.push({ ...group, models });
        }
        return result;
      }, [groups]);

      const selectedModel = useMemo(() => {
        if (!hasDefault) return undefined;
        for (const group of providerGroups) {
          if (group.id !== defaultProvider) continue;
          for (const model of group.models) {
            if (model.id === defaultModelId) return model;
          }
        }
        return undefined;
      }, [hasDefault, defaultProvider, defaultModelId, providerGroups]);

      const currentLabel = hasDefault
        ? selectedModel?.name || selectedModel?.id || defaultModelId
        : t('inherit');

      const contextTitle = selectedContext === null
        ? ''
        : workerContexts.map(worker => t('contextLine', {
          name: worker.name || worker.id,
          percent: worker.freePercent,
          free: formatTokens(worker.remaining, t),
          window: formatTokens(worker.contextWindow, t),
        })).join('\n');

      const close = useCallback((focusTrigger) => {
        focusOnOpen.current = false;
        setOpen(false);
        if (focusTrigger) requestAnimationFrame(() => triggerRef.current?.focus());
      }, []);

      const placeMenu = useCallback(() => {
        const trigger = triggerRef.current;
        if (!trigger) return;
        const rect = trigger.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const width = Math.min(280, Math.max(200, viewportWidth - 24));
        const left = Math.min(
          Math.max(12, rect.right - width),
          Math.max(12, viewportWidth - width - 12),
        );
        const above = rect.top - 12;
        const below = viewportHeight - rect.bottom - 12;
        if (above >= 180 || below < 180) {
          setMenuStyle({
            left: `${left}px`,
            bottom: `${Math.max(12, viewportHeight - rect.top + 8)}px`,
            maxHeight: `${Math.max(120, Math.min(360, above))}px`,
          });
        } else {
          setMenuStyle({
            left: `${left}px`,
            top: `${rect.bottom + 8}px`,
            maxHeight: `${Math.max(120, Math.min(360, below))}px`,
          });
        }
      }, []);

      useLayoutEffect(() => {
        if (!open) return;
        placeMenu();
        window.addEventListener('resize', placeMenu);
        document.addEventListener('scroll', placeMenu, true);
        return () => {
          window.removeEventListener('resize', placeMenu);
          document.removeEventListener('scroll', placeMenu, true);
        };
      }, [open, placeMenu]);

      useEffect(() => {
        if (!open) return;
        const closeOutside = (event) => {
          if (rootRef.current?.contains(event.target)) return;
          if (menuRef.current?.contains(event.target)) return;
          setOpen(false);
          focusOnOpen.current = false;
        };
        document.addEventListener('pointerdown', closeOutside);
        document.addEventListener('mousedown', closeOutside);
        return () => {
          document.removeEventListener('pointerdown', closeOutside);
          document.removeEventListener('mousedown', closeOutside);
        };
      }, [open]);

      useEffect(() => {
        if (!open || !focusOnOpen.current) return;
        const options = itemRefs.current.filter(Boolean);
        const selected = options.find(option => option.getAttribute('aria-checked') === 'true');
        const target = selected ?? options[0] ?? menuRef.current;
        if (target) {
          target.focus();
          focusOnOpen.current = false;
        }
      }, [open]);

      const openMenu = () => {
        if (!writable) return;
        setSaveError('');
        setOpen(true);
        focusOnOpen.current = true;
        void load();
      };

      const choose = async (choice) => {
        if (saving) return;
        const snapshot = form.getSnapshot();
        if (snapshot?.status !== 'ready' || snapshot.writable === false) return;
        if (choice.kind === 'inherit' && !hasDefault) {
          close(true);
          return;
        }
        if (choice.kind === 'model' && hasDefault
          && defaultProvider === choice.provider && defaultModelId === choice.model) {
          close(true);
          return;
        }
        setSaving(true);
        setSaveError('');
        try {
          const ops = choice.kind === 'inherit'
            ? [{ op: 'unset', path: ['defaultModel'] }]
            : [{ op: 'set', path: ['defaultModel'], value: { provider: choice.provider, model: choice.model } }];
          const accepted = await form.mutate(ops, snapshot.revision);
          if (accepted) close(true);
          else setSaveError(t('saveRefused'));
        } catch (error) {
          setSaveError(error instanceof Error ? error.message : String(error));
        } finally {
          setSaving(false);
        }
      };

      const onMenuKeyDown = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          close(true);
          return;
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp'
          && event.key !== 'Home' && event.key !== 'End') return;
        const options = Array.from(menuRef.current?.querySelectorAll('button.owm-option:not(:disabled)') ?? []);
        if (options.length === 0) return;
        const current = options.indexOf(document.activeElement);
        let next = current;
        if (event.key === 'ArrowDown') next = current < 0 ? 0 : (current + 1) % options.length;
        if (event.key === 'ArrowUp') next = current < 0 ? options.length - 1 : (current - 1 + options.length) % options.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = options.length - 1;
        event.preventDefault();
        options[next]?.focus();
      };

      const onTriggerKeyDown = (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          if (!open) openMenu();
        } else if (event.key === 'Escape' && open) {
          event.preventDefault();
          close(true);
        }
      };

      if (hidden) return null;

      itemRefs.current = [];
      const disabled = !writable || saving;
      const triggerTitle = writable ? t('aria', { model: currentLabel }) : t('notWritable');
      let menu = null;

      if (open && Portal) {
        let optionIndex = 0;
        const content = [];
        const renderOption = (choice, index) => {
          const selected = choice.key === defaultKey;
          return h('button', {
            key: choice.key,
            ref: (element) => { itemRefs.current[index] = element; },
            type: 'button',
            role: 'menuitemradio',
            className: 'owm-option',
            'aria-checked': selected,
            disabled,
            onClick: () => { void choose(choice); },
          },
          h('span', { className: 'owm-option-copy' },
            h('span', { className: 'owm-option-name' }, choice.label),
            choice.hint ? h('span', { className: 'owm-option-sub' }, choice.hint) : null),
          selected ? h('span', { className: 'owm-check' }, h(CheckIcon)) : null);
        };

        content.push(h('div', { key: 'header', className: 'owm-header' },
          h('div', { className: 'owm-title' }, t('title')),
          h('div', { className: 'owm-hint' }, t('hint'))));

        if (saveError) {
          content.push(h('div', { key: 'save-error', className: 'owm-error', role: 'alert' },
            h('span', null, t('saveError', { message: saveError }))));
        }

        if (loadError) {
          content.push(h('div', { key: 'load-error', className: 'owm-error', role: 'alert' },
            h('span', null, t('loadError', { message: loadError || t('unavailable') })),
            h('button', {
              type: 'button', className: 'owm-retry', onClick: () => { void load(); },
            }, t('retry'))));
        }

        content.push(renderOption({
          key: INHERIT_KEY,
          kind: 'inherit',
          label: t('inherit'),
          hint: t('inheritHint'),
        }, optionIndex++));

        if (providerGroups.length > 0) {
          content.push(h('div', { key: 'divider', className: 'owm-divider', role: 'presentation' }));
        }

        for (const group of providerGroups) {
          content.push(h('div', {
            key: `provider:${group.id}`,
            className: 'owm-group',
            role: 'presentation',
          }, group.name || group.id));
          for (const model of group.models) {
            const key = routeKey(group.id, model.id);
            const index = optionIndex++;
            content.push(renderOption({
              key,
              kind: 'model',
              provider: group.id,
              model: model.id,
              label: model.name || model.id,
              hint: model.name && model.name !== model.id ? model.id : '',
            }, index));
          }
        }

        if (loadStatus === 'loading' && providerGroups.length === 0) {
          content.push(h('div', { key: 'loading', className: 'owm-note', role: 'status' }, t('loading')));
        }
        if (loadStatus === 'ready' && providerGroups.length === 0) {
          content.push(h('div', { key: 'empty', className: 'owm-note', role: 'status' }, t('empty')));
        }

        menu = h(Portal, null, h('div', {
          ref: menuRef,
          id: menuId,
          className: 'owm-menu',
          style: menuStyle ?? undefined,
          role: 'menu',
          'aria-label': t('title'),
          tabIndex: -1,
          onKeyDown: onMenuKeyDown,
        }, content));
      }

      const contextChip = selectedContext === null ? null : h('span', {
        className: 'owm-context',
        title: contextTitle,
        'aria-label': contextTitle,
        'data-low': selectedContext.freePercent < 40 && selectedContext.freePercent >= 20 ? '' : undefined,
        'data-critical': selectedContext.freePercent < 20 ? '' : undefined,
      },
      h(ContextRing, { percent: selectedContext.freePercent }),
      h('span', { className: 'owm-context-text' }, t('contextFree', { percent: selectedContext.freePercent })));

      const children = [
        h('style', { key: 'style' }, CSS),
        h('span', { key: 'root', ref: rootRef, className: 'owm-root' },
          h('button', {
            ref: triggerRef,
            type: 'button',
            className: 'owm-trigger',
            title: triggerTitle,
            'aria-label': triggerTitle,
            'aria-haspopup': 'menu',
            'aria-expanded': open,
            'aria-controls': open ? menuId : undefined,
            'aria-busy': saving ? 'true' : undefined,
            disabled,
            onClick: () => {
              if (open) close(false);
              else openMenu();
            },
            onKeyDown: onTriggerKeyDown,
          },
          h(WorkerIcon),
          h('span', { className: 'owm-trigger-label' }, t('trigger')),
          h('span', { className: 'owm-trigger-name' }, currentLabel),
          h(ChevronIcon, { open })),
          contextChip),
      ];
      if (menu) children.push(menu);
      return h(React.Fragment, null, children);
    }

    function OrchestratorModeOption({
      t, modeForm, sessionId, useSession, useSessions, locked, reportFailure,
    }) {
      const subagent = typeof useSession === 'function' ? useSession(snapshot => snapshot.subagent) : null;
      const sessionList = typeof useSessions === 'function' ? useSessions(state => state) : undefined;
      const presetValues = sessionList?.byId?.[sessionId]?.projectionValues;
      const preset = typeof presetValues?.agentPreset === 'string' ? presetValues.agentPreset : undefined;
      const hidden = (subagent !== null && subagent !== undefined) || preset !== 'orchestrator';
      const formState = useFormSnapshot(modeForm);
      const [saving, setSaving] = useState(false);
      if (hidden || formState?.status !== 'ready') return null;

      const reuse = formState.value?.mode !== 'fresh';
      const writable = formState.writable !== false;
      const disabled = locked || saving || !writable;
      const toggle = async () => {
        if (disabled) return;
        setSaving(true);
        try {
          const accepted = await modeForm.set('mode', reuse ? 'fresh' : 'reuse');
          if (!accepted) reportFailure(t('saveRefused'));
        } catch (error) {
          reportFailure(t('modeSaveError', { message: error instanceof Error ? error.message : String(error) }));
        } finally {
          setSaving(false);
        }
      };
      const aria = reuse ? t('modeAriaReuse') : t('modeAriaFresh');

      return h(React.Fragment, null,
        h('style', null, MODE_CSS),
        h('button', {
          type: 'button',
          role: 'switch',
          className: 'owm-mode',
          'aria-checked': reuse,
          'aria-label': aria,
          'aria-busy': saving ? 'true' : undefined,
          title: reuse ? t('modeReuseTitle') : t('modeFreshTitle'),
          disabled,
          onClick: () => { void toggle(); },
        },
        h('span', { className: 'owm-mode-copy' },
          h('span', { className: 'owm-mode-label' }, t('modeLabel')),
          h('span', { className: 'owm-mode-value' }, t(reuse ? 'modeReuse' : 'modeFresh'))),
        h('span', {
          className: 'owm-mode-track',
          'data-checked': reuse ? '' : undefined,
          'aria-hidden': true,
        }, h('span', { className: 'owm-mode-thumb' }))));
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.models', 'configForms', 'sessions'],
      apply(ctx) {
        const t = ctx.locale.bind(NS);
        ctx.effect(
          () => ctx.locale.register(NS, { zh, en, ru }),
          'orchestrator-presets: worker model copy',
        );
        const form = ctx.configForms.get(FORM_NS);
        const modeForm = ctx.configForms.get('orchestrator-presets-ui');
        const loadModels = () => ctx.remote.models.catalog();
        const refreshWorkerProjection = workerId => ctx.sessions.refreshProjections(workerId);
        ctx.effect(
          () => ctx.configForms.whileServed([FORM_NS], () => ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
            name: 'conversation.input.right',
            id: 'orchestrator-worker-model',
            order: 0,
            label: () => t('title'),
            locale: NS,
            inject: () => ({ form, loadModels, refreshWorkerProjection }),
          }, WorkerModelSeat))),
          'orchestrator-presets: composer worker model selector',
        );
        ctx.effect(
          () => ctx.configForms.whileServed(['orchestrator-presets-ui'], () => ctx.slots.inject('conversation.input.model.options', () => ctx.slots.register({
            name: 'conversation.input.model.options',
            id: 'orchestrator-presets-mode',
            order: -10,
            label: () => t('modeLabel'),
            locale: NS,
            inject: () => ({ modeForm }),
          }, OrchestratorModeOption))),
          'orchestrator-presets: delegation mode switch',
        );
      },
    };
  },
});
