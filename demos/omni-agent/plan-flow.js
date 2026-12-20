// Execution scheme: fixed to Scheme A (direct execution); Schemes B & C removed.
const DEMO_CREDIT_BALANCE = 62.08;
let executionScheme = 'direct';
try { localStorage.setItem('omni-execution-scheme', 'direct'); } catch {}

function getExecutionScheme() {
  return 'direct';
}

function setExecutionScheme() {
  executionScheme = 'direct';
}

function schemeSwitcherHTML() {
  return '';
}

let plusGenTab = 'video';
const plusGenTabs = [
  { id: 'video', label: '视频' },
  { id: 'image', label: '图片' },
  { id: 'voice', label: '配音' },
  { id: 'music', label: '音乐' },
  { id: 'sfx', label: '音效' }
];

function plusModelBrandIcon(name) {
  const n = String(name || '').toLowerCase();
  if (n.includes('seed')) {
    return `<svg class="plus-brand-icon" viewBox="0 0 18 18" aria-hidden="true"><rect x="2.5" y="4" width="2.2" height="10" rx="1" fill="currentColor"/><rect x="6.5" y="7" width="2.2" height="7" rx="1" fill="currentColor"/><rect x="10.5" y="3" width="2.2" height="11" rx="1" fill="currentColor"/><rect x="14.2" y="6" width="1.8" height="8" rx="0.9" fill="currentColor" opacity=".7"/></svg>`;
  }
  if (n.includes('minimax')) {
    return `<svg class="plus-brand-icon" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 3.2a5.8 5.8 0 1 0 5.5 7.6 3.5 3.5 0 1 1-4.8-4.4 1.8 1.8 0 1 0 1.4 2.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }
  if (n.includes('gpt') || n.includes('sora')) {
    return `<svg class="plus-brand-icon" viewBox="0 0 18 18" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3.1a2.65 2.65 0 0 1 2.38 1.5l1.36 2.35a2.65 2.65 0 0 1-1.32 3.82"/><path d="M14.1 6.05a2.65 2.65 0 0 1-.09 2.82l-1.36 2.35a2.65 2.65 0 0 1-3.97.76"/><path d="M14.1 11.95a2.65 2.65 0 0 1-2.48 1.33H8.9a2.65 2.65 0 0 1-2.64-3.06"/><path d="M9 14.9a2.65 2.65 0 0 1-2.38-1.5L5.26 11.05a2.65 2.65 0 0 1 1.32-3.82"/><path d="M3.9 11.95a2.65 2.65 0 0 1 .09-2.82l1.36-2.35a2.65 2.65 0 0 1 3.97-.76"/><path d="M3.9 6.05a2.65 2.65 0 0 1 2.48-1.33H9.1a2.65 2.65 0 0 1 2.64 3.06"/></g></svg>`;
  }
  if (n.includes('veo') || n.includes('nano')) {
    return `<svg class="plus-brand-icon" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2.4 10.8 7.2 15.6 9 10.8 10.8 9 15.6 7.2 10.8 2.4 9 7.2 7.2Z" fill="currentColor"/></svg>`;
  }
  if (n.includes('11labs')) {
    return `<svg class="plus-brand-icon" viewBox="0 0 18 18" aria-hidden="true"><rect x="5" y="3.5" width="2.6" height="11" rx="1.1" fill="currentColor"/><rect x="10.4" y="3.5" width="2.6" height="11" rx="1.1" fill="currentColor"/></svg>`;
  }
  return `<svg class="plus-brand-icon" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 3.2a2.2 2.2 0 0 0-2.2 2.2v4.2a2.2 2.2 0 1 0 4.4 0V5.4A2.2 2.2 0 0 0 9 3.2Z" fill="currentColor"/><path d="M5.2 9.4a3.8 3.8 0 0 0 7.6 0M9 13.2v2.1" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
}

function plusModelPhrase(type, modelName, voiceName = '') {
  if (type === 'video') return `使用 ${modelName} 进行视频制作`;
  if (type === 'image') return `使用 ${modelName} 进行图片生成`;
  if (type === 'voice') return `使用 ${modelName}${voiceName ? `（音色 ${voiceName}）` : ' '}进行配音制作`;
  if (type === 'music') return `使用 ${modelName} 进行音乐制作`;
  if (type === 'sfx') return `使用 ${modelName} 进行音效制作`;
  return `使用 ${modelName}`;
}

function insertModelTextIntoComposer(type, modelName, voiceName = '') {
  const phrase = plusModelPhrase(type, modelName, voiceName);
  const input = state.page === 'home' ? $('#home-prompt') : ($('#chat-prompt') || $('#home-prompt'));
  if (!input) return;
  const val = input.value || '';
  const start = Number.isInteger(input.selectionStart) ? input.selectionStart : val.length;
  const end = Number.isInteger(input.selectionEnd) ? input.selectionEnd : val.length;
  const before = val.slice(0, start);
  const after = val.slice(end);
  const needLeadSep = before.trim().length > 0 && !/[\s,，。；;、\n]$/.test(before);
  const inserted = (needLeadSep ? '，' : '') + phrase + '，';
  const nextVal = before + inserted + after;
  input.value = nextVal;
  if (input.id === 'home-prompt') state.prompt = nextVal;
  else state.chatDraft = nextVal;
  closePopover();
  input.focus({ preventScroll: true });
  const caret = before.length + inserted.length;
  try { input.setSelectionRange(caret, caret); } catch {}
  toast(`已插入：${phrase}`);
}

function plusModelSpecChips(tabId, name, meta = {}) {
  const chips = [];
  if (tabId === 'video' && videoSpecs[name]) {
    const s = videoSpecs[name];
    const dur = s.durationKind === 'fixed'
      ? `${s.seconds[0]}s 固定`
      : s.durationKind === 'range'
        ? `${s.seconds[0]}–${s.seconds[s.seconds.length - 1]}s`
        : `${s.seconds.join('/')}s`;
    chips.push(dur, s.resolutions.join(' / '), `${s.ratios.length} 种比例`);
  } else if (tabId === 'image' && imageSpecs[name]) {
    const s = imageSpecs[name];
    chips.push(s.resolutions.join(' / '), `${s.ratios.length} 种比例`);
  }
  if (meta.billing) chips.push(meta.billing);
  return chips;
}

const plusVoiceCatalog = [
  ['Seed TTS 2.0', '端内新一代语音合成模型，自然度与情绪表现力更强，覆盖多语种配音', 3, { badge: 'NEW', billing: '按字计费' }],
  ['Seed TTS 1.0', '轻量稳定的端内 TTS 语音合成模型，适合常规口播与旁白配音', 2, { billing: '按字计费' }]
];

function plusModelListHTML(tabId = plusGenTab) {
  const list = tabId === 'voice' ? plusVoiceCatalog : (mediaCatalog[tabId] || []);
  return list.map(([name, desc, fee, meta = {}]) => {
    const badges = [
      meta.badge ? `<span class="media-badge media-badge-new">${esc(meta.badge)}</span>` : '',
      meta.promo ? `<span class="media-badge media-badge-promo">${esc(meta.promo)}</span>` : ''
    ].join('');
    const creditChip = meta.billing
      ? `<span class="media-credit-chip plus-row-credit">${esc(meta.billing)}</span>`
      : fee
        ? `<span class="media-credit-chip plus-row-credit">✦ ${fee}${esc(meta.unit || '')}</span>`
        : '';
    const chips = plusModelSpecChips(tabId, name, meta).join(' · ');
    return `<button type="button" class="plus-model-row" data-plus-model-type="${esc(tabId)}" data-plus-model-name="${esc(name)}" data-plus-desc="${esc(desc)}" data-plus-specs="${esc(chips)}">
      ${plusModelBrandIcon(name)}
      <span class="plus-model-row-body">
        <span class="plus-model-row-top"><span class="plus-model-row-name">${esc(name)}</span>${badges}</span>
        <span class="plus-model-row-sub">${esc(desc)}</span>
      </span>
      ${creditChip}
    </button>`;
  }).join('');
}

function ensurePlusModelTip() {
  let tip = $('#plus-model-tip');
  if (!tip) {
    tip = document.createElement('div');
    tip.id = 'plus-model-tip';
    tip.className = 'plus-model-tip';
    tip.setAttribute('role', 'tooltip');
    tip.hidden = true;
    document.body.appendChild(tip);
  }
  return tip;
}

function hidePlusModelTip() {
  const tip = $('#plus-model-tip');
  if (tip) tip.hidden = true;
}

function showPlusModelTip(row) {
  if (!row) return;
  const desc = row.dataset.plusDesc || '';
  if (!desc) return;
  const name = row.dataset.plusModelName || '';
  const specs = row.dataset.plusSpecs || '';
  const tip = ensurePlusModelTip();
  tip.innerHTML = `<div class="plus-tip-title">${esc(name)}</div>
    <p class="plus-tip-desc">${esc(desc)}</p>
    ${specs ? `<div class="plus-tip-specs">${esc(specs)}</div>` : ''}`;
  tip.hidden = false;
  const menu = row.closest('.composer-model-submenu') || row;
  const menuRect = menu.getBoundingClientRect();
  const rowRect = row.getBoundingClientRect();
  const tw = tip.offsetWidth;
  const th = tip.offsetHeight;
  const pad = 10;
  const fitsRight = menuRect.right + tw + 8 <= innerWidth - pad;
  const left = fitsRight
    ? menuRect.right + 8
    : Math.max(pad, menuRect.left - tw - 8);
  const top = Math.max(pad, Math.min(rowRect.top - 4, innerHeight - th - pad));
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}

function showPlusModelSubmenu(anchor) {
  const existing = $('.composer-choice-submenu');
  if (existing?.dataset.kind === 'gen-models') return;
  closeComposerSubmenu();
  anchor.setAttribute('aria-expanded', 'true');
  anchor.parentElement.insertAdjacentHTML('afterend', `<section class="popover composer-choice-submenu composer-model-submenu" data-kind="gen-models" aria-label="生成模型">
    <div class="plus-model-header">生成模型</div>
    <nav class="plus-gen-tabs" role="tablist" aria-label="生成模型分类">${plusGenTabs.map(t =>
      `<button type="button" role="tab" data-plus-gen-tab="${t.id}" aria-pressed="${plusGenTab === t.id}">${t.label}</button>`
    ).join('')}</nav>
    <div class="plus-model-options">${plusModelListHTML(plusGenTab)}</div>
  </section>`);
  const menu = $('.composer-choice-submenu');
  const parent = anchor.parentElement.getBoundingClientRect();
  const row = anchor.getBoundingClientRect();
  const width = menu.offsetWidth;
  const height = menu.offsetHeight;
  const fitsRight = parent.right + width + 6 <= innerWidth;
  const fitsLeft = parent.left - width >= 8;
  const left = fitsRight ? parent.right + 4 : fitsLeft ? parent.left - width - 4 : Math.min(parent.left, innerWidth - width - 8);
  const top = Math.max(8, Math.min(row.top - 14, innerHeight - height - 10));
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;
}

function planTaskModelText(task) {
  const voiceSuffix = task.type === 'voice' && task.model === 'Standard' && task.generationParameters?.voiceName
    ? `（音色 ${task.generationParameters.voiceName}）` : '';
  const sourceNote = task.source === '对话设置'
    ? '，你选择的会话偏好'
    : task.source === '本轮点名'
      ? '，本轮指定'
      : '，系统智能推荐';
  return `${task.model || '自动'}${voiceSuffix}${sourceNote}`;
}

function planTaskSpecText(task) {
  const params = task.generationParameters || mediaParameterState[task.type] || {};
  if (task.type === 'video') {
    const ratio = task.ratio || params.ratio || '自适应';
    const ratioLabel = ratio === '9:16' || ratio === '3:4' || ratio === '2:3' ? `竖版 ${ratio}`
      : ratio === '16:9' || ratio === '21:9' || ratio === '4:3' ? `横版 ${ratio}`
        : ratio === '自适应' ? '比例自适应' : ratio;
    const res = (task.resolution || params.resolution || '720P').toLowerCase();
    return `${task.seconds || 5} 秒，${ratioLabel}，${res}`;
  }
  if (task.type === 'image') {
    const ratio = task.ratio || params.ratio || '自适应';
    const res = task.resolution || params.resolution || '2K';
    return `${ratio === '自适应' ? '比例自适应' : ratio}，${res}`;
  }
  if (task.type === 'voice') {
    if (task.model === 'Standard') {
      return params.voiceName ? `音色 ${params.voiceName}${params.voiceTag ? ' · ' + params.voiceTag : ''}` : '标准音色库 · 自动匹配';
    }
    if (task.model === 'Seed Audio 1.5') return `${params.tone || '自然'}，${params.trackMode || '一体输出'}`;
    return `${params.language || '自动'}，${params.tone || '自然'}`;
  }
  if (task.type === 'music' || task.type === 'sfx') return '按所选模型生成';
  return '按默认规格';
}

function estimatePlanCredits(tasks, isFilm) {
  if (isFilm) {
    const raw = tasks.reduce((sum, t) => sum + (Number(t.credits) || 6), 0);
    const low = Math.max(18, Math.round(raw * 0.85));
    const high = Math.max(low + 8, Math.round(raw * 1.25));
    return { low, high, text: `约 ${low} 到 ${high} 积分（估算，具体以实际步数为准）` };
  }
  const single = tasks[0];
  const base = Number(single?.credits) || 4;
  const approx = Math.max(1.5, Number((base * 0.72).toFixed(2)));
  return { approx, text: `约 ${approx} 积分` };
}

function summarizePromptContent(prompt, refs, primaryTask) {
  const clean = (prompt || '').replace(/^(?:帮我|请|麻烦|我想要?|给我)?\s*/, '').trim();
  const refNames = (refs || []).map(r => r.label).filter(Boolean);
  if (refNames.length && primaryTask?.type === 'video') {
    return `以「${refNames[0]}」作为画面参考，${clean || '生成自然连贯的动态镜头'}`;
  }
  if (clean.length >= 6) return clean;
  return {
    video: '根据你的创意生成主体清晰、运动自然的视频片段',
    image: '根据你的描述生成构图完整、质感细腻的高清画面',
    voice: '根据脚本语义与情绪节奏生成自然流畅的配音',
    music: '贴合画面氛围与情绪起伏生成定制配乐',
    sfx: '精准匹配画面动作节点生成环境与动作音效'
  }[primaryTask?.type || 'video'];
}

function isFilmScalePlan(prompt, tasks) {
  if (tasks.length > 1) return true;
  if (/成片|短片|完整|故事|1\s*min|1\s*分钟|一分钟|衍生|做一部|剪辑|分镜|脚本/i.test(prompt || '')) return true;
  return false;
}

function pickModelValidSeconds(modelName) {
  const spec = modelName ? videoSpecs[modelName] : null;
  if (!spec?.seconds?.length) return 5;
  const preferred = [10, 8, 5, 12, 6];
  for (const s of preferred) {
    if (spec.seconds.includes(s)) return s;
  }
  return spec.presets?.[0] ?? spec.seconds[0];
}

function filmClipDurationSummary(modelName) {
  const spec = modelName ? videoSpecs[modelName] : null;
  if (!spec?.seconds?.length) return '5 到 6 段 8 到 12 秒片段';
  if (spec.durationKind === 'fixed') {
    const s = spec.seconds[0];
    const count = Math.max(4, Math.round(60 / s));
    return `${count - 1} 到 ${count} 段 ${s} 秒片段`;
  }
  const opts = (spec.presets?.length ? spec.presets : spec.seconds).filter(s => s >= 5 && s <= 15);
  const lo = opts[0] || spec.seconds[0];
  const hi = opts[opts.length - 1] || spec.seconds[spec.seconds.length - 1];
  const avg = (lo + hi) / 2;
  const count = Math.max(4, Math.round(60 / avg));
  return lo === hi ? `${count - 1} 到 ${count} 段 ${lo} 秒片段` : `${count - 1} 到 ${count} 段 ${lo} 到 ${hi} 秒片段`;
}

function buildChatPlan(prompt, tasks, refs = [], modelSnapshot = {}) {
  const isFilm = isFilmScalePlan(prompt, tasks);
  const activeVideoSpec = modelSnapshot.video ? videoSpecs[modelSnapshot.video] : null;
  const effectiveTasks = tasks.length ? tasks : (() => {
    const chosenRatio = mediaParameterState.video?.ratio;
    const validRatio = activeVideoSpec
      ? (activeVideoSpec.ratios.includes(chosenRatio) ? chosenRatio : (activeVideoSpec.defaultRatio || activeVideoSpec.ratios[0]))
      : ((chosenRatio && chosenRatio !== '自动') ? chosenRatio : '9:16');
    const chosenRes = (mediaParameterState.video?.resolution || '720P').toUpperCase();
    const validRes = activeVideoSpec
      ? (activeVideoSpec.resolutions.find(r => r.toUpperCase() === chosenRes) || activeVideoSpec.defaultResolution || activeVideoSpec.resolutions[0])
      : chosenRes;
    const fallback = {
      id: 'media-' + Date.now() + '-' + (++mediaTaskId),
      type: 'video',
      prompt,
      seconds: pickModelValidSeconds(modelSnapshot.video),
      ratio: validRatio,
      resolution: validRes.toLowerCase(),
      imageCount: (refs || []).filter(r => r.assetKind === 'image').length,
      firstFrame: Boolean((refs || []).some(r => r.assetKind === 'image')),
      sourceVideo: Boolean((refs || []).some(r => r.assetKind === 'video')),
      simulateFailure: /模拟失败|simulate failure/i.test(prompt || '')
    };
    configureMediaTask(fallback, modelSnapshot.video, modelSnapshot.video ? '对话设置' : '自动');
    return [fallback];
  })();

  // For multi-clip film plans, Agent composes the final film using clips of durations the chosen model supports.
  if (isFilm) {
    for (const t of effectiveTasks) {
      if (t.type === 'video' && t.model && videoSpecs[t.model]) {
        const spec = videoSpecs[t.model];
        if (!spec.seconds.includes(t.seconds)) {
          t.seconds = pickModelValidSeconds(t.model);
          configureMediaTask(t, t.model, t.source);
        }
      }
    }
  }

  const primary = effectiveTasks[0];
  const refNames = (refs || []).map(r => r.label).filter(Boolean);
  const credits = estimatePlanCredits(effectiveTasks, isFilm);
  const conflicts = effectiveTasks.filter(t => t.issue).map(t => ({
    taskId: t.id,
    type: t.type,
    model: t.model,
    issue: t.issue
  }));

  if (!isFilm) {
    const intro = refNames.length
      ? `我准备用你选的「${refNames[0]}」做参考，生成一段${mediaLabels[primary.type] || '素材'}。`
      : `我准备按你当前的模型设置，为你生成这段${mediaLabels[primary.type] || '素材'}。`;
    const rows = [
      { key: '内容', value: summarizePromptContent(prompt, refs, primary) },
      { key: '模型', value: planTaskModelText(primary) },
      { key: '规格', value: planTaskSpecText(primary) },
      { key: '预估费用', value: `${credits.text}，你现在有 ${DEMO_CREDIT_BALANCE} 积分` },
      { key: '项目', value: '当前项目' }
    ];
    const notes = [];
    if (refNames.length && primary.type === 'video') {
      notes.push({ title: '画面可能有出入', text: '视频会尽量贴合你提供的参考素材，但人物动作过渡与细节纹理可能和原图略有出入。' });
      notes.push({ title: '可能被拒', text: '含真人脸的参考图有时会被审核拒绝。如果被拒，我会直接告诉你原因，不会反复扣费重试。' });
    } else {
      notes.push({ title: '严格遵循所选模型', text: `本次将直接调用 ${primary.model || '自动推荐模型'} 执行，未经你确认不会静默降级或换模。` });
      notes.push({ title: '透明计费', text: '仅在最终生成成功并入库后扣除积分；如遇异常中断，不会重复扣费。' });
    }
    return {
      kind: 'single',
      status: 'pending',
      prompt,
      refs: structuredClone(refs || []),
      intro,
      rows,
      notes,
      conflicts,
      tasks: effectiveTasks
    };
  }

  // Multi-step / full film conversational plan (matching user's screenshots 2 & 3)
  const settings = { ...activeMediaSettings(), ...(modelSnapshot || {}) };
  const vp = normalizeMediaParams('video');
  const ip = normalizeMediaParams('image');
  const vop = mediaParameterState.voice || {};
  const videoModelDesc = settings.video
    ? `采用你前置选择的 ${settings.video}（${vp.ratio === '自适应' ? '推荐竖版 9:16' : vp.ratio}，${vp.resolution}）`
    : `推荐竖版 9:16、${vp.resolution}（模型自动匹配，要横版 16:9 也可以）`;
  const imageNote = settings.image ? `；定妆/参考图使用 ${settings.image}（${ip.resolution}）` : '';

  const soundParts = [];
  if (settings.voice) {
    soundParts.push(`配音已按你选定的 ${settings.voice}${settings.voice === 'Standard' && vop.voiceName ? ' · ' + vop.voiceName : ''}`);
  }
  if (settings.music) {
    soundParts.push(`配乐使用 ${settings.music}`);
  }
  if (settings.sfx) {
    soundParts.push(`音效使用 ${settings.sfx}`);
  }
  const soundDesc = soundParts.length
    ? `${soundParts.join('，')}。如需调整音色或去掉旁白直接说就行。`
    : '推荐配乐加环境音带情绪，不加旁白；如果要加第一人称旁白，也可以直接选 Standard 音色。';

  const durationHint = /1\s*min|一分钟|1\s*分钟/i.test(prompt) ? '约 1 分钟' : '完整节奏';
  const storyTitle = refNames.length ? `围绕「${refNames[0]}」延伸剧情` : `围绕你的创意展开分镜`;

  return {
    kind: 'film',
    status: 'pending',
    prompt,
    refs: structuredClone(refs || []),
    intro: refNames.length
      ? `可以，我会以「${refNames[0]}」为起点，结合你设定的模型偏好，做一部${durationHint}的完整短片。`
      : `可以，我会按你的想法和前置模型偏好，为你制作一部${durationHint}的完整成片。`,
    workflowSteps: [
      '先定故事和分镜：写好剧本，把每个镜头的时长和动作都排好。',
      `再画分镜与参考图：锁定角色和场景一致性${imageNote}。`,
      '先生成第一段做试片，满意后再批量生成其余片段。',
      '在时间线上剪辑，最后加配音、配乐、音效、字幕和片尾。'
    ],
    workflowTip: '你每一步都能看到结果，也能随时改。视频生成最花积分，所以前面几步我会先用方案和参考定好，尽量不白生成。',
    confirmItems: [
      { title: '故事方向', text: `${storyTitle}：起承转合紧凑，重点镜头放在主体互动与情绪高潮。` },
      { title: '画幅与模型', text: `${videoModelDesc}${imageNote}。` },
      { title: '声音', text: soundDesc },
      { title: '成本', text: `预计需 ${effectiveTasks.length > 1 ? effectiveTasks.length + ' 项多模态生成' : filmClipDurationSummary(settings.video || primary?.model)}，${credits.text}。你现在有 ${DEMO_CREDIT_BALANCE} 积分。` }
    ],
    conflicts,
    tasks: effectiveTasks
  };
}

function buildFallbackSwitchPlan(prompt, tasks, refs = [], modelSnapshot = {}) {
  const switches = [];
  const resolvedTasks = tasks.map(t => {
    const task = structuredClone(t);
    if (task.status !== 'blocked') return task;
    const origModel = task.model || '当前模型';
    const origIssue = task.issue || '暂不支持本次输入或规格';
    const candidates = (mediaCatalog[task.type] || []).filter(row => row[0] !== origModel && row[2]);
    let picked = candidates.find(row => !mediaConflict(task, row));
    if (!picked && task.type === 'video' && candidates.length) {
      picked = candidates[0];
      task.seconds = pickModelValidSeconds(picked[0], task.seconds || 8);
    }
    if (!picked && candidates.length) picked = candidates[0];
    if (picked) {
      configureMediaTask(task, picked[0], '自动替换');
      task.issue = '';
      task.status = 'ready';
      switches.push({
        type: task.type,
        originalModel: origModel,
        reason: origIssue,
        replacementModel: picked[0]
      });
    }
    return task;
  });

  const first = switches[0];
  const intro = switches.length === 1
    ? `当前选择的 ${first.originalModel} 暂不支持本次需求（${first.reason.replace(/。$/, '')}），已为你匹配可用模型 ${first.replacementModel}，确认后即按此开始生成：`
    : `部分已选模型暂不支持本次输入，已自动为你切换为可用替代模型，确认后即可开始生成：`;

  const modelSummary = resolvedTasks.map(t => {
    const sw = switches.find(s => s.type === t.type);
    return sw ? `${sw.originalModel} → ${sw.replacementModel}（本次替换）` : `${t.model || '自动'}`;
  }).join(' + ');

  const rows = [
    { key: '内容', value: summarizePromptContent(prompt, resolvedTasks) },
    { key: '调整后模型', value: modelSummary },
    { key: '规格', value: resolvedTasks.map(t => planTaskSpecText(t)).join(' / ') },
    { key: '生效范围', value: '仅本次任务生效，不改动主面板默认偏好' }
  ];

  return {
    id: 'plan-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    kind: 'model-switch',
    status: 'pending',
    prompt,
    refs,
    modelSnapshot,
    intro,
    switches,
    rows,
    notes: [],
    conflicts: [],
    tasks: resolvedTasks
  };
}

function renderChatPlanHTML(message, messageIndex) {
  const plan = message.plan;
  if (!plan) return '';
  const pending = plan.status === 'pending';
  const conflictHTML = plan.conflicts?.length
    ? `<div class="chat-plan-conflict">
        <strong>发现规格冲突，确认前需先调整：</strong>
        <ul>${plan.conflicts.map(c => `<li>${esc(mediaLabels[c.type] || c.type)}（${esc(c.model)}）：${esc(c.issue)}</li>`).join('')}</ul>
      </div>` : '';

  const actionRow = pending
    ? `<div class="chat-plan-actions">
        <button type="button" class="chat-plan-primary" data-plan-confirm="${messageIndex}">${plan.kind === 'film' ? '按推荐开始' : plan.kind === 'model-switch' ? '确认按此生成' : '确认开始生成'}</button>
      </div>`
    : `<div class="chat-plan-done-note">已按此方案执行${plan.confirmedLabel ? ' · ' + esc(plan.confirmedLabel) : ''}</div>`;

  if (plan.kind === 'single' || plan.kind === 'model-switch') {
    return `<div class="chat-plan-block ${plan.kind === 'model-switch' ? 'is-model-switch' : ''}" data-plan-index="${messageIndex}">
      <p class="chat-plan-intro">${esc(plan.intro)}</p>
      <div class="plan-spec-wrap">
        <table class="plan-spec-table">
          <thead>
            <tr><th>项目</th><th><span>设置</span><button type="button" class="plan-copy-btn" data-plan-copy="${messageIndex}" title="复制规格表" aria-label="复制规格表">${icon('copy')}</button></th></tr>
          </thead>
          <tbody>
            ${plan.rows.map(r => `<tr><td>${esc(r.key)}</td><td>${esc(r.value)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
      ${plan.notes?.length ? `<ul class="chat-plan-notes">${plan.notes.map(n => `<li><strong>${esc(n.title)}：</strong>${esc(n.text)}</li>`).join('')}</ul>` : ''}
      ${conflictHTML}
      <p class="chat-plan-cta-text">${pending ? (plan.kind === 'model-switch' ? '确认换成该模型后我就开始生成，也可以直接回复指定其他模型。' : '确认后我就开始生成，也可以直接回复告诉我修改哪一项。') : '已确认方案并启动生成。'}</p>
      ${actionRow}
    </div>`;
  }

  return `<div class="chat-plan-block is-film" data-plan-index="${messageIndex}">
    <p class="chat-plan-intro">${esc(plan.intro)}</p>
    <h4 class="chat-plan-h4">制作流程</h4>
    <ol class="chat-plan-ol">${plan.workflowSteps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <p class="chat-plan-tip">${esc(plan.workflowTip)}</p>
    <h4 class="chat-plan-h4">想先确认几件事</h4>
    <p class="chat-plan-sub">我先替你想了一个默认方案，你直接说“按推荐”也可以：</p>
    <ol class="chat-plan-ol is-confirm">${plan.confirmItems.map(item => `<li><strong>${esc(item.title)}：</strong>${esc(item.text)}</li>`).join('')}</ol>
    ${conflictHTML}
    <p class="chat-plan-cta-text">${pending ? '你可以直接回复“按推荐”，或者告诉我你想改哪几项。' : '已确认方案并启动制作。'}</p>
    ${actionRow}
  </div>`;
}

function activePendingPlanEntry() {
  for (let i = state.messages.length - 1; i >= 0; i--) {
    if (state.messages[i]?.plan?.status === 'pending') {
      return { message: state.messages[i], index: i };
    }
  }
  return null;
}

function executeConfirmedPlan(messageIndex, confirmedLabel = '已确认') {
  const msg = state.messages[messageIndex];
  const plan = msg?.plan;
  if (!plan || plan.status !== 'pending') return;

  // Refresh any task whose model/params were updated in the picker before confirmation
  const currentSettings = activeMediaSettings();
  for (const task of plan.tasks) {
    if (!['本轮点名','自动替换'].includes(task.source) && currentSettings[task.type] && currentSettings[task.type] !== task.model) {
      configureMediaTask(task, currentSettings[task.type], '对话设置');
    }
    if (task.type === 'voice') task.generationParameters = { ...(mediaParameterState.voice || {}) };
    if (task.type === 'music') task.generationParameters = { ...(mediaParameterState.music || {}) };
    if (task.type === 'sfx') task.generationParameters = { ...(mediaParameterState.sfx || {}) };
  }

  plan.status = 'confirmed';
  plan.confirmedLabel = confirmedLabel;
  const tasksToRun = plan.tasks;

  chatMessage(confirmedLabel, () => {
    const lastAssetId = resolveReadyMediaTasks(tasksToRun);
    if (lastAssetId) {
      setTimeout(() => openProductPreview(lastAssetId), 0);
    }
    return { tasks: tasksToRun, modelSnapshot: { ...activeMediaSettings() } };
  }, [], 'media', {mediaTasks:tasksToRun});
}

function applyPlanRevisionFromText(plan, replyText) {
  const changes = [];
  const lower = replyText.toLowerCase();

  // Check duration change
  const secMatch = replyText.match(/(\d+)\s*(?:秒|s\b)/i);
  if (secMatch) {
    const sec = Number(secMatch[1]);
    plan.tasks.forEach(t => { if (t.type === 'video') t.seconds = sec; });
    mediaParameterState.video.durationMode = '自定义时长';
    mediaParameterState.video.customDuration = `${sec}s`;
    changes.push(`时长调整为 ${sec} 秒`);
  }

  // Check ratio change
  const ratioMatch = replyText.match(/\b(16:9|9:16|1:1|4:3|3:4|21:9|3:2|2:3)\b/);
  if (ratioMatch) {
    const r = ratioMatch[1];
    plan.tasks.forEach(t => { if (['video', 'image'].includes(t.type)) t.ratio = r; });
    mediaParameterState.video.ratio = r;
    mediaParameterState.image.ratio = r;
    changes.push(`画幅调整为 ${r}`);
  } else if (/竖版/.test(replyText)) {
    plan.tasks.forEach(t => { if (['video', 'image'].includes(t.type)) t.ratio = '9:16'; });
    mediaParameterState.video.ratio = '9:16';
    changes.push('画幅调整为竖版 9:16');
  } else if (/横版/.test(replyText)) {
    plan.tasks.forEach(t => { if (['video', 'image'].includes(t.type)) t.ratio = '16:9'; });
    mediaParameterState.video.ratio = '16:9';
    changes.push('画幅调整为横版 16:9');
  }

  // Check resolution change
  const resMatch = replyText.match(/\b(480p|720p|1080p|2k|4k)\b/i);
  if (resMatch) {
    const res = resMatch[1].toUpperCase();
    plan.tasks.forEach(t => { if (['video', 'image'].includes(t.type)) t.resolution = res.toLowerCase(); });
    mediaParameterState.video.resolution = res;
    changes.push(`分辨率调整为 ${res}`);
  }

  // Check explicit model switch across all modalities
  for (const [type, list] of Object.entries(mediaCatalog)) {
    for (const [name] of list) {
      if (lower.includes(name.toLowerCase())) {
        setMediaChoice(type, name);
        plan.tasks.forEach(t => { if (t.type === type) configureMediaTask(t, name, '对话设置'); });
        changes.push(`${mediaLabels[type]}模型切换为 ${name}`);
      }
    }
  }

  // Re-validate tasks
  plan.tasks.forEach(t => {
    t.issue = mediaConflict(t, mediaModel(t.type, t.model));
    t.status = t.issue ? 'blocked' : 'ready';
  });

  if (!changes.length) {
    changes.push(`已记录你的修改要求「${replyText}」`);
  }

  const rebuilt = buildChatPlan(plan.prompt, plan.tasks, plan.refs, activeMediaSettings());
  rebuilt.intro = `好的，已为你更新方案（${changes.join('、')}）：`;
  return rebuilt;
}

function handlePlanChatReply(prompt) {
  const pending = activePendingPlanEntry();
  if (!pending) return false;
  if (getExecutionScheme() !== 'plan' && pending.message.plan.kind !== 'model-switch') return false;

  const trimmed = prompt.trim();
  const isConfirm = /^(?:确认|按推荐|就按推荐|按这个|可以|好的|好|开始|开始生成|生成|没问题|ok|yes|confirm|go)[。！!～~]*$/i.test(trimmed)
    || /确认(?:生成|开始|执行)|按推荐(?:开始|生成|做)/i.test(trimmed);

  if (isConfirm) {
    executeConfirmedPlan(pending.index, trimmed);
    return true;
  }

  // Treat follow-up message while plan is pending as a plan revision
  pending.message.plan.status = 'superseded';
  pending.message.plan.confirmedLabel = '已根据新要求调整';
  const revisedPlan = applyPlanRevisionFromText(pending.message.plan, trimmed);
  chatMessage(trimmed, () => ({ plan: revisedPlan, modelSnapshot: { ...activeMediaSettings() } }), [], 'media');
  return true;
}

document.addEventListener('click', event => {
  const btn = event.target.closest('button');
  if (!btn) return;
  if (btn.dataset.execScheme) {
    setExecutionScheme(btn.dataset.execScheme);
    return;
  }
  if (btn.dataset.plusGenTab) {
    hidePlusModelTip();
    plusGenTab = btn.dataset.plusGenTab;
    const sub = $('.composer-model-submenu');
    if (sub) {
      sub.querySelectorAll('[data-plus-gen-tab]').forEach(el => {
        el.setAttribute('aria-pressed', String(el.dataset.plusGenTab === plusGenTab));
      });
      const list = sub.querySelector('.plus-model-options');
      if (list) list.innerHTML = plusModelListHTML(plusGenTab);
    }
    return;
  }
  if (btn.dataset.plusModelType && btn.dataset.plusModelName) {
    hidePlusModelTip();
    insertModelTextIntoComposer(btn.dataset.plusModelType, btn.dataset.plusModelName);
    return;
  }
  if (btn.dataset.planConfirm !== undefined) {
    const idx = Number(btn.dataset.planConfirm);
    const msg = state.messages[idx];
    const label = msg?.plan?.kind === 'film' ? '按推荐开始' : '确认开始生成';
    executeConfirmedPlan(idx, label);
    return;
  }
  if (btn.dataset.planCopy !== undefined) {
    const idx = Number(btn.dataset.planCopy);
    const plan = state.messages[idx]?.plan;
    if (plan?.rows) {
      const text = plan.rows.map(r => `${r.key}: ${r.value}`).join('\n');
      navigator.clipboard?.writeText(text).catch(() => {});
      toast('已复制规格表');
    }
  }
});

document.addEventListener('mouseover', event => {
  const row = event.target.closest?.('.plus-model-row');
  if (row && (!event.relatedTarget || !row.contains(event.relatedTarget))) {
    showPlusModelTip(row);
  }
});
document.addEventListener('mouseout', event => {
  const row = event.target.closest?.('.plus-model-row');
  if (row && (!event.relatedTarget || !row.contains(event.relatedTarget))) {
    hidePlusModelTip();
  }
});
document.addEventListener('focusin', event => {
  const row = event.target.closest?.('.plus-model-row');
  if (row) showPlusModelTip(row);
});
document.addEventListener('focusout', event => {
  if (event.target.closest?.('.plus-model-row')) hidePlusModelTip();
});
document.addEventListener('click', event => {
  if (!event.target.closest?.('.composer-model-submenu')) hidePlusModelTip();
}, true);

