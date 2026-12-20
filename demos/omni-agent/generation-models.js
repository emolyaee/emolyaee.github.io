// Fictional catalog and local task simulation for the product demo.
const mediaLabels = {image:'图片', video:'视频', audio:'音频', voice:'配音', music:'音乐', sfx:'音效'};
const isUnifiedAudioScheme = () => true;
const mediaCatalog = {
  video:[
    ['Seedance 2.5','30s 长镜头，逐秒精准控镜；支持文生、单图、首尾帧及音频生成（4–30s · 最高 1080P）',8,{badge:'NEW',unit:'/s'}],
    ['Seedance 2.0 Fast','指令遵循与音频表现力好，生成更快；支持文生、单图、首尾帧及音频（5/10/12/15s · 最高 1080P）',4,{promo:'限时优惠',unit:'/s'}],
    ['Seedance 2.0','更强指令遵循与音频表现力；PC 端支持 4K 超清输出（5/10/12/15s）',6,{unit:'/s'}],
    ['Minimax H3','原生 2K 输出，指令遵循精准、性价比高；支持音频生成（4–15s · 768P / 2K）',5,{unit:'/s'}],
    ['Veo 3.1','更擅长图生视频，声音生成生动自然；固定 8s · 720P · 16:9 / 9:16',10,{unit:'/s'}],
    ['Sora 2','更擅长文生视频与音频生成（暂不支持真人照片 · 4/8/12s · 720P）',8,{unit:'/s'}]
  ],
  image:[
    ['Seedream 5.0 Pro','更高提示遵循度与文化理解能力 · 支持多图参考（上限 10 张）· 1K / 2K',3,{badge:'NEW',unit:'/张'}],
    ['GPT Image 2','更强世界知识理解，极佳设计排版与分镜能力 · 最高 4K（上限 4 张参考图）',5,{unit:'/张'}],
    ['Seedream 5.0','极强角色一致性与丰富全球知识 · 固定 2K（上限 4 张参考图）',2,{unit:'/张'}],
    ['Nano Banana Pro','精准指令控制与真实画面质感 · 固定 2K（上限 4 张参考图）',4,{unit:'/张'}]
  ],
  audio:[
    ['Seed Audio 1.5','全能通用音频模型 · 支持配音、音乐与音效一体或分轨生成，支持参考视频生音与时间戳控制',5,{badge:'NEW',billing:'按时长计费'}],
    ['Seed Audio 1.0','通用音频模型 · 支持配音、纯音乐与短音效生成，支持音频参考与多人对话',3,{billing:'按时长计费'}]
  ],
  voice:[
    ['Standard','标准音色库 · 直接选音色，系统自动匹配底层语音模型',3,{billing:'按字计费'}],
    ['Seed Audio 1.5','Prompt 驱动生成，支持参考视频配音、视频翻配与时间戳控制',5,{badge:'NEW',billing:'按时长计费'}],
    ['Seed Audio 1.0','Prompt 与参考音频驱动，支持多人对话配音生成',3,{billing:'按时长计费'}]
  ],
  music:[
    ['11labs Music V2.5','支持 Prompt 与参考视频生音乐，生成后支持修改歌词重生成',5,{badge:'推荐',billing:'按时长计费'}],
    ['Seed Audio 1.5','支持参考视频配乐、时间戳控制与音频分轨输出',4,{badge:'NEW',billing:'按时长计费'}],
    ['Seed Audio 1.0','支持纯生成音乐及音频参考',3,{billing:'按时长计费'}],
    ['Seed Music 1.0','轻量文生音乐模型，适合基础纯文本配乐生成',2,{billing:'按时长计费'}]
  ],
  sfx:[
    ['Seed Audio 1.5','支持 Prompt 与参考视频配音效、时间戳控制，也支持人声/音乐/音效一体生成',4,{badge:'NEW',billing:'按时长计费'}],
    ['Seed Audio 1.0','支持 Prompt 生成通用短音效与参考音频生成',2,{billing:'按时长计费'}]
  ]
};
const llmCatalog = [
  ['自动','根据任务复杂度与素材类型，智能匹配最合适的推理模型',{}],
  ['Claude Opus 5.5','深度推理与审美品味俱佳，适合复杂创意导演、长剧本构思与精细剪辑规划',{}],
  ['GPT-6.2 Astra','逻辑严密、多步工具调用稳定，适合结构化分镜拆解与高精度指令执行',{}],
  ['GPT-6.2 Sol','响应快、指令遵循均衡，适合日常剪辑修改、文案润色与高频迭代',{}],
  ['Gemini 4 Neon','原生视听多模态理解突出，擅长直接看懂长素材、精准筛选高光与节奏踩点',{}]
];
const audioTypes = ['voice','music','sfx'];
const voiceCategories = [
  {id:'fav', label:'★', title:'收藏'},
  {id:'Trending', label:'Trending'},
  {id:'NEW', label:'NEW'},
  {id:'TikTok', label:'TikTok'},
  {id:'Female', label:'Female'},
  {id:'Male', label:'Male'},
  {id:'Character', label:'Character'}
];
const standardVoiceCatalog = {
  tts: [
    {id:'male-speaker', name:'Male Speaker', tag:'Narration', pro:false, cats:['Trending','Male'], kind:'mic'},
    {id:'calm-girl', name:'Calm Girl', tag:'Friendly', pro:false, cats:['Trending','Female','TikTok'], avatar:['#5c4a46','#241d1c','#e7cfc7','CG']},
    {id:'adam', name:'Adam', tag:'Friendly', pro:true, cats:['Trending','Male','TikTok'], avatar:['#6b5545','#2a2019','#f0d5be','AD']},
    {id:'bill-jones', name:'Bill Jones', tag:'Caring', pro:true, cats:['Trending','Male','NEW'], avatar:['#4e5361','#1f2229','#dde2ef','BJ']},
    {id:'blake', name:'Blake', tag:'Natural', pro:true, cats:['Trending','Female','NEW'], avatar:['#725e49','#2c241b','#f2dfc6','BL']},
    {id:'cowboy-bob', name:'Cowboy Bob', tag:'Expressive', pro:true, cats:['Trending','Male','Character'], avatar:['#73523c','#2e2017','#f2d4bc','CB']},
    {id:'josh', name:'Josh', tag:'Warm', pro:true, cats:['Trending','Male','TikTok'], avatar:['#465863','#1c252b','#d3e7f2','JS']},
    {id:'myra', name:'Myra', tag:'Crisp', pro:true, cats:['Trending','Female','NEW'], avatar:['#5f485b','#261c25','#ebd3e7','MY']},
    {id:'valentino', name:'Valentino', tag:'Smooth', pro:true, cats:['Trending','Male','Character'], avatar:['#6a474c','#2b1b1e','#f0d0d4','VL']},
    {id:'cn-anchor', name:'知性女声', tag:'中文 · 播音', pro:false, cats:['NEW','Female','TikTok'], avatar:['#3e5c5a','#182726','#cbe8e5','知']},
    {id:'cn-narrator', name:'磁性男播', tag:'中文 · 解说', pro:true, cats:['NEW','Male'], avatar:['#494f66','#1d202b','#d8def2','磁']}
  ],
  custom: [
    {id:'custom-my-voice', name:'My Voice', tag:'个人克隆 · 自然', pro:true, cats:['Trending'], kind:'custom'},
    {id:'custom-brand-host', name:'品牌主理人', tag:'自定义 · 稳重', pro:true, cats:['Trending'], kind:'custom'}
  ]
};
const voiceLibState = {
  mode: 'tts',
  cat: 'Trending',
  query: '',
  favs: new Set(['adam', 'calm-girl'])
};
const typeTab = type => (type === 'audio' || audioTypes.includes(type)) ? 'audio' : type;
let mediaSettings = {};
try { mediaSettings = JSON.parse(localStorage.getItem('omni-media-settings-v2') || '{}') || {}; } catch {}
let mediaConversation = localStorage.getItem('omni-media-conversation') || 'initial';
const llmModels = llmCatalog.map(row => row[0]);
let mediaType = 'llm';
let audioType = 'voice';
let mediaPanelMode = '';
let mediaRecovery = null;
function defaultMediaParameters() {
  return {
    llm:{thinkingEnabled:true,reasoning:'自动'},
    video:{ratio:'自适应',resolution:'720P',durationMode:'智能时长',customDuration:'8s',withMusic:true},
    image:{ratio:'自适应',resolution:'2K'},
    voice:{language:'自动',tone:'自然',voiceId:'adam',voiceName:'Adam',voiceTag:'Friendly',trackMode:'一体输出'},
    music:{duration:'智能',style:'电影感'},
    sfx:{duration:'5s',intensity:'适中'}
  };
}
const mediaParameterState = Object.assign(defaultMediaParameters(),(()=>{try{return JSON.parse(localStorage.getItem('omni-media-parameters')||'{}')}catch{return {}}})());
function applyMediaParameters(nextParams) {
  const defaults = defaultMediaParameters();
  const merged = {};
  for (const key of Object.keys(defaults)) {
    merged[key] = { ...defaults[key], ...(nextParams?.[key] || {}) };
  }
  for (const key of Object.keys(mediaParameterState)) delete mediaParameterState[key];
  Object.assign(mediaParameterState, merged);
  try { localStorage.setItem('omni-media-parameters', JSON.stringify(mediaParameterState)); } catch {}
}
function notifyProjectModelPrefsChanged() {
  if (typeof syncActiveProjectModelPrefs === 'function') syncActiveProjectModelPrefs();
}
const canvasGeneration = {open:false,type:'video',prompt:''};
let mediaTaskId = 0;
function activeMediaSettings() {
  return Object.fromEntries(Object.entries(mediaSettings[mediaConversation] || {})
    .filter(([type,name])=>mediaCatalog[type]?.some(row=>row[0]===name)));
}
const mediaModel = (type, name) => mediaCatalog[type].find(row => row[0] === name)
  || (type === 'voice' && typeof plusVoiceCatalog !== 'undefined' ? plusVoiceCatalog.find(row => row[0] === name) : undefined);

function saveMediaConversation(conversation = mediaConversation, turns = state.messages) {
  const messages = turns.filter(message=>message.tasks || message.plan);
  const assetIds = new Set(messages.flatMap(message=>(message.tasks||[]).map(task=>task.assetId).filter(Boolean)));
  const assets = state.assets.filter(asset=>assetIds.has(asset.id));
  try { localStorage.setItem('omni-media-chat:'+conversation,JSON.stringify({messages,assets})); } catch {}
}

function restoreMediaConversation() {
  try {
    const saved = JSON.parse(localStorage.getItem('omni-media-chat:'+mediaConversation) || 'null');
    if (!saved) return false;
    for (const asset of saved.assets) {
      if (!state.assets.some(item => item.id === asset.id)) {
        const legacyTime = Number(asset.id.match(/^demo-media-(\d+)-/)?.[1]);
        if (!asset.updatedAt && Number.isFinite(legacyTime)) asset.updatedAt = legacyTime;
        state.assets.push(asset);
      }
    }
    state.messages = saved.messages;
    for (const message of state.messages) {
      for (const task of (message.tasks || [])) {
        if (task.model==='全能参考 · 演示' && ['quote','blocked'].includes(task.status)) {
          configureMediaTask(task,undefined,'自动');
        }
        if (['running','quote','ready'].includes(task.status)) {
          task.status='failed';
          task.issue='上次生成已中断，可按原参数重试。';
        }
      }
    }
    return Boolean(state.messages.length);
  } catch { return false; }
}

function switchMediaConversation(id = crypto.randomUUID()) {
  clearGenerationIntent();
  mediaConversation = id;
  localStorage.setItem('omni-media-conversation', id);
  closeMediaPanel();
}

function normalizedReasoning() {
  const raw = mediaParameterState.llm?.reasoning;
  return ['自动','低','中','高'].includes(raw) ? raw : '自动';
}

function mediaTriggerText() {
  const name = state.model || '自动';
  const llm = mediaParameterState.llm || {};
  const thinkingOn = llm.thinkingEnabled !== false;
  const reasoning = normalizedReasoning();
  const parts = [name];
  if (!thinkingOn) parts.push('关闭推理');
  if (reasoning !== '自动') parts.push(reasoning);
  return parts.join(' · ');
}

function mediaTrigger() {
  const label = esc(mediaTriggerText());
  return `<button type="button" class="media-model-trigger" data-media-open="picker" aria-expanded="${Boolean(mediaPanelMode)}" aria-controls="media-model-panel" aria-label="模型选择 · ${label}">${icon('chip','media-model-compact-icon')}<span>${label}</span>${icon('chevron','media-chevron')}</button>`;
}

function refreshMediaTrigger() {
  const trigger = $('.media-model-trigger');
  if (trigger) trigger.outerHTML = mediaTrigger();
}

function mediaActiveSpec(type) {
  const chosen = activeMediaSettings()[type];
  if (type === 'video') {
    return (chosen && videoSpecs[chosen]) || {
      ratios: adaptiveVideoRatios,
      defaultRatio: '自适应',
      resolutions: ['480P','720P','1080P'],
      defaultResolution: '720P',
      seconds: Array.from({length:27},(_,i)=>i+4),
      durationKind: 'range',
      presets: [4,8,12,15],
      supportsMusic: true
    };
  }
  if (type === 'image') {
    return (chosen && imageSpecs[chosen]) || {
      ratios: adaptiveImageRatios,
      defaultRatio: '自适应',
      resolutions: ['1K','2K','4K'],
      defaultResolution: '2K'
    };
  }
  return null;
}

function normalizeMediaParams(type) {
  const spec = mediaActiveSpec(type);
  if (!spec) return mediaParameterState[type] || {};
  const params = mediaParameterState[type] ||= {};
  if (params.ratio === '自动') params.ratio = '自适应';
  if (!spec.ratios.includes(params.ratio)) params.ratio = spec.defaultRatio || spec.ratios[0];
  const resUpper = String(params.resolution || '').toUpperCase();
  const matchedRes = spec.resolutions.find(r => r.toUpperCase() === resUpper);
  params.resolution = matchedRes || spec.defaultResolution || spec.resolutions[0];
  if (type === 'video') {
    if (!['智能时长','自定义时长'].includes(params.durationMode)) params.durationMode = '智能时长';
    const curSec = parseInt(String(params.customDuration || ''), 10);
    if (!Number.isFinite(curSec) || curSec < 1) {
      const fallback = spec.presets?.[1] ?? spec.presets?.[0] ?? spec.seconds?.[0] ?? 8;
      params.customDuration = `${fallback}s`;
    } else {
      params.customDuration = `${Math.round(curSec)}s`;
    }
  }
  return params;
}

function mediaHoverRows() {
  const settings = activeMediaSettings();
  const llm = mediaParameterState.llm || {};
  const thinkingOn = llm.thinkingEnabled !== false;
  const reasoning = normalizedReasoning();
  const llmState = `${thinkingOn ? '开启推理' : '关闭推理'} · 深度${reasoning}`;

  const vSpec = mediaActiveSpec('video');
  const vp = normalizeMediaParams('video');
  const vDur = vp.durationMode === '自定义时长'
    ? `目标 ${vp.customDuration}`
    : '智能时长';
  const vModel = settings.video || '自动';
  const vBroken = Boolean(settings.video && !mediaModel('video', settings.video)?.[2]);

  const ip = normalizeMediaParams('image');
  const iModel = settings.image || '自动';
  const iBroken = Boolean(settings.image && !mediaModel('image', settings.image)?.[2]);

  const vop = mediaParameterState.voice || {};
  const voiceModel = settings.voice || '自动';
  const voiceMeta = voiceModel === 'Standard'
    ? (vop.voiceName ? `音色 · ${vop.voiceName}${vop.voiceTag ? '（' + vop.voiceTag + '）' : ''}` : '标准音色库 · 自动匹配音色')
    : voiceModel === 'Seed Audio 1.5'
      ? `${vop.tone || '自然'} · ${vop.trackMode || '一体输出'}`
      : voiceModel === 'Seed Audio 1.0'
        ? `${vop.tone || '自然'}`
        : `${vop.language || '自动'} · ${vop.tone || '自然'}`;

  if (typeof getExecutionScheme === 'function' && getExecutionScheme() === 'plus-text') {
    return [{label:'推理', model:state.model || '自动', meta:llmState, broken:false}];
  }
  const vMusic = vSpec.supportsMusic ? (vp.withMusic !== false ? ' · 含背景音乐' : ' · 无背景音乐') : '';
  if (isUnifiedAudioScheme()) {
    const audioModel = settings.audio || '自动';
    const audioMeta = audioModel === '自动'
      ? '按任务智能匹配配音 / 音乐 / 音效'
      : '通用音频偏好 · 覆盖配音 / 音乐 / 音效';
    return [
      {label:'推理', model:state.model || '自动', meta:llmState, broken:false},
      {label:'视频', model:vModel, meta:`${vp.ratio === '自适应' ? '比例自适应' : vp.ratio} · ${vp.resolution} · ${vDur}${vMusic}`, broken:vBroken},
      {label:'图片', model:iModel, meta:`${ip.ratio === '自适应' ? '比例自适应' : ip.ratio} · ${ip.resolution}`, broken:iBroken},
      {label:'音频', model:audioModel, meta:audioMeta, broken:Boolean(settings.audio && !mediaModel('audio', settings.audio)?.[2])}
    ];
  }
  return [
    {label:'推理', model:state.model || '自动', meta:llmState, broken:false},
    {label:'视频', model:vModel, meta:`${vp.ratio === '自适应' ? '比例自适应' : vp.ratio} · ${vp.resolution} · ${vDur}${vMusic}`, broken:vBroken},
    {label:'图片', model:iModel, meta:`${ip.ratio === '自适应' ? '比例自适应' : ip.ratio} · ${ip.resolution}`, broken:iBroken},
    {label:'配音', model:voiceModel, meta:voiceMeta, broken:Boolean(settings.voice && !mediaModel('voice', settings.voice)?.[2])},
    {label:'音乐', model:settings.music || '自动', meta:'', broken:Boolean(settings.music && !mediaModel('music', settings.music)?.[2])},
    {label:'音效', model:settings.sfx || '自动', meta:'', broken:Boolean(settings.sfx && !mediaModel('sfx', settings.sfx)?.[2])}
  ];
}

function ensureMediaHoverTip() {
  let tip = $('#media-hover-tip');
  if (!tip) {
    tip = document.createElement('div');
    tip.id = 'media-hover-tip';
    tip.className = 'media-hover-tip';
    tip.setAttribute('role', 'tooltip');
    tip.hidden = true;
    document.body.appendChild(tip);
  }
  return tip;
}

function showMediaHoverTip(anchor) {
  if (!anchor || mediaPanelMode) return;
  const tip = ensureMediaHoverTip();
  const rows = mediaHoverRows();
  tip.innerHTML = `<div class="media-hover-head"><strong>当前模型与状态</strong><span>点击调整</span></div>
    <div class="media-hover-list">${rows.map(row =>
      `<div class="media-hover-row ${row.broken ? 'is-broken' : ''}">
        <span class="media-hover-label">${row.label}</span>
        <span class="media-hover-val">
          <span class="media-hover-model">${esc(row.model)}${row.broken ? ' · 暂不可用' : ''}</span>
          ${row.meta ? `<small>${esc(row.meta)}</small>` : ''}
        </span>
      </div>`
    ).join('')}</div>`;
  tip.hidden = false;
  const rect = anchor.getBoundingClientRect();
  const bounds = $('.window')?.getBoundingClientRect() || {left:0,top:0,right:innerWidth,bottom:innerHeight};
  const pad = 12;
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  const left = Math.max(bounds.left + pad, Math.min(bounds.right - tw - pad, rect.right - tw));
  const topAbove = rect.top - th - 8;
  const top = topAbove >= bounds.top + pad ? topAbove : Math.min(bounds.bottom - th - pad, rect.bottom + 8);
  tip.style.left = left + 'px';
  tip.style.top = top + 'px';
}

function hideMediaHoverTip() {
  const tip = $('#media-hover-tip');
  if (tip) tip.hidden = true;
}

function mediaTags() {
  return '';
}

function fitMediaTags() {}

let lastSelectedMediaType = '';

function setMediaChoice(type, name) {
  const selected = {...activeMediaSettings()};
  if (type && name) {
    selected[type] = name;
    if (type !== 'llm') lastSelectedMediaType = type;
  } else if (type) {
    delete selected[type];
    if (lastSelectedMediaType === type) lastSelectedMediaType = '';
  } else {
    lastSelectedMediaType = '';
  }
  mediaSettings[mediaConversation] = type ? selected : {};
  localStorage.setItem('omni-media-settings-v2', JSON.stringify(mediaSettings));
  if (type === 'video' || type === 'image') {
    normalizeMediaParams(type);
    localStorage.setItem('omni-media-parameters', JSON.stringify(mediaParameterState));
  }
  refreshMediaTrigger();
  syncMediaUI();
  syncGenerationIntent();
  notifyProjectModelPrefsChanged();
}

function closeMediaPanel(focus = false) {
  mediaPanelMode = '';
  mediaRecovery = null;
  $('#media-model-root')?.replaceChildren();
  $('.media-model-trigger')?.setAttribute('aria-expanded','false');
  if (focus) ($('#chat-prompt') || $('#home-prompt'))?.focus();
}

function syncMediaUI() {
  fitMediaTags();
  const inherited = $('.canvas-inherited-model');
  if (inherited) inherited.textContent = mediaLabels[canvasGeneration.type] + ' · ' + (activeMediaSettings()[canvasGeneration.type] || '自动');
  if (mediaPanelMode) renderMediaPanel();
}

function mediaRatioGlyph(ratio) {
  const shapes = {
    '自适应': '<rect x="4" y="4" width="14" height="14" rx="2.5" stroke-dasharray="3 2"/><circle cx="11" cy="11" r="2"/>',
    '自动': '<rect x="4" y="4" width="14" height="14" rx="2.5" stroke-dasharray="3 2"/><circle cx="11" cy="11" r="2"/>',
    '16:9': '<rect x="2.5" y="6" width="17" height="10" rx="2"/>',
    '21:9': '<rect x="2" y="7.5" width="18" height="7" rx="1.8"/>',
    '3:2': '<rect x="3" y="5.5" width="16" height="11" rx="2"/>',
    '4:3': '<rect x="3.5" y="5" width="15" height="12" rx="2"/>',
    '5:4': '<rect x="4" y="5" width="14" height="12" rx="2"/>',
    '1:1': '<rect x="4.5" y="4.5" width="13" height="13" rx="2"/>',
    '4:5': '<rect x="5" y="4" width="12" height="14" rx="2"/>',
    '3:4': '<rect x="5" y="3.5" width="12" height="15" rx="2"/>',
    '2:3': '<rect x="5.5" y="3" width="11" height="16" rx="2"/>',
    '9:16': '<rect x="6" y="2.5" width="10" height="17" rx="2"/>'
  };
  return `<svg class="media-ratio-icon" viewBox="0 0 22 22" aria-hidden="true">${shapes[ratio] || shapes['自适应']}</svg>`;
}

function mediaParamSegments(type, field, label, values, current, {disabled = false} = {}) {
  const effective = values.some(v => String(v).toLowerCase() === String(current).toLowerCase()) ? current : values[0];
  return `<div class="media-param-group${disabled?' is-disabled':''}"><span class="media-param-label">${label}</span><div class="media-seg-row">${values.map(value =>
    `<button type="button" class="media-seg-btn" data-media-param-type="${type}" data-media-param-field="${field}" data-media-param-value="${esc(value)}" aria-pressed="${String(effective).toLowerCase()===String(value).toLowerCase()}" ${disabled?'disabled':''}>${esc(value)}</button>`
  ).join('')}</div></div>`;
}

function mediaParamToggle(type, field, label, desc, checked) {
  return `<div class="media-param-group">
    <div class="media-toggle-row">
      <div class="media-toggle-copy"><span class="media-param-label">${label}</span>${desc ? `<small>${esc(desc)}</small>` : ''}</div>
      <button type="button" role="switch" aria-checked="${checked}" aria-label="${esc(label)}" class="media-switch" data-media-toggle-type="${type}" data-media-toggle-field="${field}"><i></i></button>
    </div>
  </div>`;
}

function mediaParamRatios(type, values, current) {
  return `<div class="media-param-group"><span class="media-param-label">画面比例</span><div class="media-ratio-grid">${values.map(value =>
    `<button type="button" class="media-ratio-btn" data-media-param-type="${type}" data-media-param-field="ratio" data-media-param-value="${esc(value)}" aria-pressed="${String(current)===String(value)}">${mediaRatioGlyph(value)}<span>${esc(value)}</span></button>`
  ).join('')}</div></div>`;
}

function voiceProDiamond() {
  return `<svg class="voice-pro-icon" viewBox="0 0 16 16" aria-hidden="true"><defs><linearGradient id="vp-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8bf5e6"/><stop offset="55%" stop-color="#87a9ff"/><stop offset="100%" stop-color="#c28bff"/></linearGradient></defs><path d="M4.2 2.5h7.6l2.7 3.6L8 13.8 1.5 6.1l2.7-3.6Z" fill="url(#vp-grad)"/><path d="M5.6 7.8 7.3 9.5 10.6 6" fill="none" stroke="#182228" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function voiceAvatarHTML(item) {
  if (item.kind === 'mic') {
    return `<span class="voice-card-avatar is-mic" aria-hidden="true"><svg viewBox="0 0 28 28"><path d="M14 6.5a2.6 2.6 0 0 0-2.6 2.6v4.8a2.6 2.6 0 0 0 5.2 0V9.1A2.6 2.6 0 0 0 14 6.5Z" fill="#e5e5e5"/><path d="M9.6 13.6a4.4 4.4 0 0 0 8.8 0M14 18v3.2M11.6 21.2h4.8" fill="none" stroke="#e5e5e5" stroke-width="1.5" stroke-linecap="round"/><path d="M5.5 12v4M7.6 10.6v6.8M20.4 10.6v6.8M22.5 12v4" fill="none" stroke="#6c6c6c" stroke-width="1.3" stroke-linecap="round"/></svg></span>`;
  }
  if (item.kind === 'custom') {
    return `<span class="voice-card-avatar is-custom" aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="11" r="3.6" fill="#7be4d9"/><path d="M7.5 21.5c.8-3.4 3.4-5.2 6.5-5.2s5.7 1.8 6.5 5.2" fill="#7be4d9" opacity=".82"/></svg></span>`;
  }
  const [c1, c2, fg] = item.avatar;
  return `<span class="voice-card-avatar" style="background:radial-gradient(circle at 35% 28%,${c1},${c2})" aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="10.8" r="4.1" fill="${fg}" opacity=".9"/><path d="M6.8 23.2c1-4.1 3.7-6.3 7.2-6.3s6.2 2.2 7.2 6.3" fill="${fg}" opacity=".82"/></svg></span>`;
}

function filteredVoiceItems() {
  const list = standardVoiceCatalog[voiceLibState.mode] || [];
  const q = voiceLibState.query.trim().toLowerCase();
  return list.filter(item => {
    if (voiceLibState.mode === 'tts') {
      if (voiceLibState.cat === 'fav' && !voiceLibState.favs.has(item.id)) return false;
      if (voiceLibState.cat !== 'fav' && !q && !item.cats.includes(voiceLibState.cat)) return false;
    }
    if (q) {
      const hay = `${item.name} ${item.tag} ${item.cats.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderVoiceLibListHTML() {
  const params = mediaParameterState.voice || {};
  const selectedId = params.voiceId || '';
  const items = filteredVoiceItems();
  const heading = voiceLibState.mode === 'custom'
    ? 'Custom voices'
    : voiceLibState.query.trim()
      ? `搜索结果（${items.length}）`
      : voiceLibState.cat === 'fav'
        ? '已收藏音色'
        : voiceLibState.cat;
  if (!items.length) {
    return `<div class="voice-lib-heading">${esc(heading)}</div><div class="voice-lib-empty">暂无匹配音色</div>`;
  }
  return `<div class="voice-lib-heading"><span>${esc(heading)}</span></div>
    <div class="voice-lib-grid">${items.map(item => {
      const active = selectedId === item.id;
      const fav = voiceLibState.favs.has(item.id);
      return `<div class="voice-card${active ? ' is-selected' : ''}" role="button" tabindex="0" data-voice-pick="${esc(item.id)}" aria-pressed="${active}">
        ${voiceAvatarHTML(item)}
        <span class="voice-card-meta">
          <span class="voice-card-name"><strong>${esc(item.name)}</strong>${item.pro ? voiceProDiamond() : ''}</span>
          <small>${esc(item.tag)}</small>
        </span>
        <button type="button" class="voice-card-fav${fav ? ' is-fav' : ''}" data-voice-fav="${esc(item.id)}" aria-label="收藏 ${esc(item.name)}" aria-pressed="${fav}">
          <svg viewBox="0 0 16 16"><path d="M8 2.1l1.8 3.6 4 .6-2.9 2.8.7 4L8 11.2 4.4 13.1l.7-4-2.9-2.8 4-.6L8 2.1Z"/></svg>
        </button>
      </div>`;
    }).join('')}</div>`;
}

function renderVoiceLibraryPanel() {
  const isCustom = voiceLibState.mode === 'custom';
  return `<div class="voice-library">
    <div class="voice-lib-mode" role="tablist" aria-label="音色来源">
      <button type="button" role="tab" data-voice-mode="custom" aria-selected="${isCustom}"><span>Custom voices</span>${voiceProDiamond()}</button>
      <button type="button" role="tab" data-voice-mode="tts" aria-selected="${!isCustom}"><span>Text-to-speech</span></button>
    </div>
    <label class="voice-lib-search">
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7.2" cy="7.2" r="4.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.8 10.8 14 14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
      <input type="search" id="voice-lib-search" value="${esc(voiceLibState.query)}" placeholder="People are searching Adam" autocomplete="off" aria-label="搜索音色">
    </label>
    ${!isCustom ? `<div class="voice-lib-cats" role="tablist" aria-label="音色分类">${voiceCategories.map(cat =>
      `<button type="button" class="voice-cat-pill${cat.id==='fav'?' is-star':''}" data-voice-cat="${esc(cat.id)}" aria-pressed="${voiceLibState.cat===cat.id}" ${cat.title?`title="${cat.title}"`:''}>${esc(cat.label)}</button>`
    ).join('')}</div>` : ''}
    <div class="voice-lib-content">${renderVoiceLibListHTML()}</div>
  </div>`;
}

function mediaRightColumn(type) {
  const params = mediaParameterState[type] || {};
  if (type === 'video') {
    const spec = mediaActiveSpec('video');
    const vParams = normalizeMediaParams('video');
    const curSec = parseInt(String(vParams.customDuration || ''), 10) || 8;
    const durationBlock = `${mediaParamSegments('video', 'durationMode', '时长', ['智能时长','自定义时长'], vParams.durationMode)}
      ${vParams.durationMode === '自定义时长' ? `<div class="media-range-box">
          <label class="media-duration-input-row">
            <span>目标成片时长</span>
            <span class="media-duration-input-wrap">
              <input type="number" class="media-duration-input" min="1" step="1" value="${curSec}" inputmode="numeric" data-media-range-type="video" data-media-range-field="customDuration" aria-label="自定义视频时长">
              <em>s</em>
            </span>
          </label>
        </div>` : ''}`;
    const musicOn = vParams.withMusic !== false;
    const musicBlock = spec.supportsMusic
      ? mediaParamToggle('video', 'withMusic', '背景音乐', '', musicOn)
      : '';
    return `${mediaParamRatios('video', spec.ratios, vParams.ratio)}
      ${mediaParamSegments('video', 'resolution', '视频分辨率', spec.resolutions, vParams.resolution)}
      ${durationBlock}
      ${musicBlock}`;
  }
  if (type === 'image') {
    const spec = mediaActiveSpec('image');
    const iParams = normalizeMediaParams('image');
    return `${mediaParamRatios('image', spec.ratios, iParams.ratio)}
      ${mediaParamSegments('image', 'resolution', '图片分辨率', spec.resolutions, iParams.resolution)}`;
  }
  if (type === 'llm') {
    const thinkingOn = params.thinkingEnabled !== false;
    return `${mediaParamToggle('llm', 'thinkingEnabled', '开启推理', '', thinkingOn)}
      ${mediaParamSegments('llm', 'reasoning', '思考深度', ['自动','低','中','高'], normalizedReasoning())}`;
  }
  if (type === 'voice') {
    const chosen = activeMediaSettings().voice || '';
    if (chosen === 'Standard') {
      return renderVoiceLibraryPanel();
    }
    if (chosen === 'Seed Audio 1.5') {
      return `${mediaParamSegments('voice', 'tone', '表达风格', ['自然','活泼','沉稳','讲述感'], params.tone || '自然')}
        ${mediaParamSegments('voice', 'trackMode', '输出方式', ['一体输出','分轨输出'], params.trackMode || '一体输出')}`;
    }
    if (chosen === 'Seed Audio 1.0') {
      return `${mediaParamSegments('voice', 'tone', '表达风格', ['自然','活泼','沉稳','讲述感'], params.tone || '自然')}`;
    }
    return `${mediaParamSegments('voice', 'language', '语种', ['自动','中文','英文'], params.language || '自动')}
      ${mediaParamSegments('voice', 'tone', '表达风格', ['自然','活泼','沉稳','讲述感'], params.tone || '自然')}`;
  }
  if (type === 'audio' || type === 'music' || type === 'sfx') return '';
  return '';
}

function renderMediaPanel() {
  hideMediaHoverTip();
  const root = $('#media-model-root');
  const anchor = mediaRecovery ? $(`[data-task-card="${mediaRecovery.id}"]`) : $('.media-model-trigger');
  if (!anchor) {closeMediaPanel();return;}
  const isPlusTextScheme = !mediaRecovery && typeof getExecutionScheme === 'function' && getExecutionScheme() === 'plus-text';
  let type = mediaRecovery?.type || (isPlusTextScheme ? 'llm' : mediaType);
  if (!mediaRecovery && typeTab(type) === 'audio') {
    type = isUnifiedAudioScheme() ? 'audio' : (audioTypes.includes(type) ? type : audioType);
    mediaType = type;
  }
  const settings = activeMediaSettings();
  const options = (mediaCatalog[type] || []).filter(row => !mediaRecovery || row[2] && !mediaConflict(mediaRecovery,row));
  const tabs = isPlusTextScheme
    ? [['llm','推理模型']]
    : [['llm','推理模型'],['video','视频偏好'],['image','图片偏好'],['audio','音频偏好']];
  const chosen = settings[type] || '';
  const autoDesc = type === 'audio'
    ? '根据任务自动匹配最合适的配音、音乐或音效模型'
    : '智能选择最适合当前任务的模型';

  const renderBadgeRow = (fee, meta = {}) => {
    const parts = [];
    if (meta.badge) parts.push(`<span class="media-badge media-badge-new">${esc(meta.badge)}</span>`);
    if (meta.promo) parts.push(`<span class="media-badge media-badge-promo">${esc(meta.promo)}</span>`);
    if (meta.billing) parts.push(`<span class="media-credit-chip">${esc(meta.billing)}</span>`);
    else if (fee) parts.push(`<span class="media-credit-chip">✦ ${fee}${esc(meta.unit || '')}</span>`);
    return parts.join('');
  };

  const llmItems = llmCatalog.map(([name, desc, meta]) => {
    const active = state.model === name;
    return `<button type="button" class="media-option is-compact" data-llm-model="${esc(name)}" aria-pressed="${active}">
      <span class="media-option-indicator">${active ? icon('check') : ''}</span>
      <span class="media-option-copy">
        <span class="media-option-title"><strong>${esc(name)}</strong>${renderBadgeRow(0, meta)}</span>
        ${desc ? `<span class="media-option-sub-wrap"><small>${esc(desc)}</small></span>` : ''}
      </span>
    </button>`;
  }).join('');

  const option = (name, desc, fee, meta = {}) => {
    const active = !mediaRecovery && chosen === name;
    const displayName = name || '自动';
    return `<button type="button" class="media-option is-compact" data-media-option="${esc(name)}" ${fee===0?'disabled':''} aria-pressed="${active}">
      <span class="media-option-indicator">${active ? icon('check') : ''}</span>
      <span class="media-option-copy">
        <span class="media-option-title"><strong>${esc(displayName)}</strong>${renderBadgeRow(fee, meta)}</span>
        ${desc ? `<span class="media-option-sub-wrap"><small>${esc(desc)}</small></span>` : ''}
      </span>
    </button>`;
  };

  const isVoiceLib = !mediaRecovery && mediaPanelMode !== 'selected' && type === 'voice' && chosen === 'Standard';
  const rightColumn = mediaPanelMode === 'selected' ? '' : mediaRightColumn(type);
  const singleCol = mediaPanelMode === 'selected' || !rightColumn.trim();
  root.innerHTML = `<section class="media-model-panel${isVoiceLib ? ' is-voice-library' : ''}" id="media-model-panel" role="dialog" aria-label="模型与参数选择">
    <header class="media-panel-header">
      ${!mediaRecovery ? `<nav class="media-top-tabs" aria-label="模型分类">${tabs.map(([key,label]) =>
        `<button type="button" data-media-category="${key}" aria-pressed="${typeTab(type)===key}"><span>${label}</span></button>`
      ).join('')}</nav>` : `<strong>为这一步换模型</strong>`}
    </header>
    <div class="media-panel-body ${singleCol?'single-col':''}">
      <div class="media-model-list">
        ${type === 'audio' && !mediaRecovery && mediaPanelMode !== 'selected' ? '' : `<div class="media-section-head">
          <span class="media-section-title">${mediaPanelMode==='selected'?'已选模型偏好':'模型选择'}</span>
        </div>`}
        <div class="media-options">${mediaPanelMode==='selected'
          ? `<div class="media-selected-list">${Object.entries(settings).map(([t,name])=>`<button type="button" data-media-tab-open="${t}">${mediaLabels[t]} · ${esc(name)}</button>`).join('')||'<p class="media-param-note">当前所有模态均为自动选择</p>'}</div>`
          : type==='llm'
            ? llmItems
            : (mediaRecovery?'':option('', autoDesc, undefined, {})) + options.map(([name,desc,fee,meta])=>option(name,desc,fee,meta)).join('') + (options.length?'':'<p class="media-param-note">暂无可用模型</p>')
        }</div>
      </div>
      ${rightColumn.trim() ? `<div class="media-parameter-list">${rightColumn}</div>` : ''}
    </div>
  </section>`;

  const panel = root.firstElementChild;
  const rect = anchor.getBoundingClientRect();
  const bounds = $('.window')?.getBoundingClientRect() || {left:0,top:0,right:innerWidth,bottom:innerHeight,width:innerWidth,height:innerHeight};
  const pad = 14;
  panel.style.maxWidth = Math.max(300, Math.min(isVoiceLib ? 680 : 560, bounds.width - pad * 2)) + 'px';
  const pw = panel.offsetWidth, ph = panel.offsetHeight;
  const left = Math.max(bounds.left + pad, Math.min(bounds.right - pw - pad, rect.right - pw));
  const topAbove = rect.top - ph - 8;
  const top = topAbove >= bounds.top + pad ? topAbove : Math.max(bounds.top + pad, Math.min(rect.bottom + 8, bounds.bottom - ph - pad));
  panel.style.left = left + 'px';
  panel.style.top = top + 'px';
  $('.media-model-trigger')?.setAttribute('aria-expanded','true');
}

function canvasGenerator() {
  return `<div class="canvas-generator-slot">${canvasGeneration.open && state.agent==='Omni mode' ? `<form id="canvas-generation-form">
    <header><strong>生成素材</strong><button type="button" data-canvas-generator="close" aria-label="关闭">×</button></header>
    <select aria-label="生成类型" id="canvas-generation-type">${Object.entries(mediaLabels).map(([type,label])=>`<option value="${type}" ${type===canvasGeneration.type?'selected':''}>${label}</option>`).join('')}</select>
    <span class="canvas-inherited-model"></span>
    <textarea id="canvas-generation-prompt" required placeholder="描述要生成的素材" aria-label="画布生成提示词">${esc(canvasGeneration.prompt)}</textarea>
    <button type="submit" class="media-task-primary">生成</button>
  </form>` : ''}</div>`;
}

function mediaConflict(task, model) {
  if (!model?.[2]) return '所选模型不可用或当前账号无权限。';
  if ((task.type==='video' && videoSpecs[model[0]]) || (task.type==='image' && imageSpecs[model[0]])) return validateGenerationConfig(task,model[0]);
  if (task.type==='video') {
    if (task.firstFrame && !model[4]) return '所选模型不支持首帧图，已保留引用。';
  }
  if (task.type==='sfx' && model[0]==='SFX Studio' && !task.sourceVideo) return '该模型需要源视频。';
  return '';
}

function configureMediaTask(task, name, source) {
  const candidates = mediaCatalog[task.type];
  const model = name ? mediaModel(task.type,name) : candidates.find(row=>!mediaConflict(task,row));
  task.model = model?.[0] || name;
  task.source = source;
  task.issue = mediaConflict(task,model);
  task.status = task.issue ? 'blocked' : 'ready';
  task.credits = task.issue ? 0 : model[2] * (task.type==='video' ? task.seconds : 1);
}

function mediaSteps(prompt, refs, forcedType, intent = null) {
  const patterns = {
    image:/封面|海报|图片|插画|照片|写真|壁纸|头像|立绘|配图|概念图|分镜图|首帧图|绘图|绘制|画一|画个|画幅|画只|生图|出图|生成.{0,8}图|做.{0,8}图|poster|cover|image|photo|picture|illustration|artwork|draw|logo/i,
    video:/视频|短片|成片|动画|广告|宣传片|开场|片头|片尾|片段|镜头|动起来|\bmv\b|\bvlog\b|\btvc\b|video|intro|opening|clip|film|movie|animation|reel|commercial|tiktok/i,
    music:/配乐|音乐|歌曲|一首歌|首歌|单曲|曲子|曲目|旋律|伴奏|纯音乐|主题曲|插曲|背景音|\bbgm\b|soundtrack|music|song|track|beat|melody|jingle/i,
    sfx:/音效|声音效果|环境音|拟音|白噪音|转场音|雨声|风声|雷声|脚步声|爆炸声|鼓掌声|sound effect|\bsfx\b|foley|ambient/i,
    voice:/旁白|配音|朗读|口播|解说|播报|语音|人声|念一段|读一段|配声|voiceover|narration|speech|\btts\b|\bvoice\b/i
  };
  const genVerbRe = /生成|做|制作|创建|创作|写|画|绘|拍|配|加一段|来一段|来一首|来一张|来一版|出一张|出一个|出一首|搞一个|合成|唱|开场用|generate|create|make|render|compose|write|draw|paint|synthesize|\buse\b/i;
  const settings = {...activeMediaSettings()};
  if (intent) {
    const explicit = mediaCatalog[intent.type].find(([name])=>prompt.toLowerCase().includes(name.toLowerCase()));
    const task = {...structuredClone(intent),id:'media-'+Date.now()+'-'+ ++mediaTaskId,
      prompt:intent.mode==='frames' && (!prompt || prompt==='按首尾帧生成视频') ? '保持主体一致，让画面从首帧自然过渡到尾帧。' : prompt,
      mediaMode:intent.mode,assetIds:intentAssetIds(intent),imageCount:intent.references.length,secondsExplicit:true};
    configureMediaTask(task,explicit?.[0] || settings[intent.type],explicit?'本轮点名':settings[intent.type]?'对话设置':'自动');
    return [task];
  }
  const poolForType = type => (type === 'voice' && typeof plusVoiceCatalog !== 'undefined'
    ? [...mediaCatalog[type], ...plusVoiceCatalog]
    : mediaCatalog[type]);
  const namedByType = Object.fromEntries(Object.keys(patterns).map(type => [
    type,
    poolForType(type).filter(([name]) => prompt.toLowerCase().includes(name.toLowerCase()))
  ]));
  const hasNamedModel = Object.values(namedByType).some(list => list.length > 0);
  const selectedTypes = Object.keys(patterns).filter(type => Boolean(settings[type]));
  if (!forcedType && (state.agent === 'Edit Mode' || (!genVerbRe.test(prompt) && !hasNamedModel))) return [];
  const clauses = prompt.split(/[，,。；;、\n]|再(?=做|配|生成|写|画|来)|\band\b/i);
  const steps = [];
  const types = forcedType ? [forcedType] : Object.keys(patterns);
  for (const type of types) {
    let relevant = forcedType ? [prompt] : clauses.filter(clause => {
      if (!patterns[type].test(clause)) return false;
      if (type==='video' && /(?:给|为|参考|基于|from|for).*(?:视频|video)/i.test(clause)
          && audioTypes.some(audio=>patterns[audio].test(clause))) return false;
      return true;
    });
    if (!relevant.length && !forcedType && namedByType[type].length) {
      relevant = [prompt];
    }
    if (!relevant.length) continue;
    const named = namedByType[type];
    const groups = relevant.filter(clause=>/生成|制作|做|写|画|配|来一|出一|开场用|generate|make|create|compose/i.test(clause));
    for (const part of groups.length > 1 ? groups : [relevant.join('，')]) {
      const override = named.find(([name])=>part.toLowerCase().includes(name.toLowerCase())) || (named.length===1 && groups.length<2 ? named[0] : null);
      const secMatch = part.match(/(\d+)\s*(?:秒|s\b|seconds?)/i) || prompt.match(/(\d+)\s*(?:秒|s\b|seconds?)/i);
      const minMatch = !secMatch && (part.match(/(\d+)\s*(?:分钟|分|min(?:s|utes?)?\b)/i) || prompt.match(/(\d+)\s*(?:分钟|分|min(?:s|utes?)?\b)/i));
      const savedPref = (isUnifiedAudioScheme() && audioTypes.includes(type)) ? settings.audio : settings[type];
      const preferred = override?.[0] || savedPref;
      const durations = videoSpecs[preferred]?.seconds;
      const params=mediaParameterState[type]||{};
      const durationStr=params.durationMode==='自定义时长'?(params.customDuration||''):(params.duration||'');
      const customSeconds=Number(durationStr.match(/\d+/)?.[0]);
      const parsedSeconds = secMatch ? Number(secMatch[1]) : minMatch ? Number(minMatch[1]) * 60 : 0;
      const seconds = parsedSeconds || (type==='video'&&customSeconds ? customSeconds : durations?.includes(5)===false?durations[0]:5);
      const refAssets = refs.map(ref=>state.assets.find(a=>a.id===ref.assetId||a.id===ref.id)).filter(Boolean);
      const ratio = ['image','video'].includes(type) ? part.match(/\b\d{1,2}:\d{1,2}\b/)?.[0] || (params.ratio!=='自动'?params.ratio:undefined) : undefined;
      const resolution = type==='video' ? part.match(/\b(?:480p|720p|1080p|4k)\b/i)?.[0].toLowerCase() || (params.resolution!=='自动'?params.resolution.toLowerCase():undefined)
        : type==='image' ? part.match(/\b[124]k\b/i)?.[0].toUpperCase() || (params.resolution!=='自动'?params.resolution:undefined) : undefined;
      const voiceNameInText = type==='voice' ? (part.match(/音色\s*([^）)\s，,。]+)/)?.[1] || prompt.match(/音色\s*([^）)\s，,。]+)/)?.[1]) : '';
      const genParams = ['music','sfx','voice'].includes(type) ? {...params, ...(voiceNameInText ? {voiceName: voiceNameInText} : {})} : undefined;
      const task = {id:'media-'+Date.now()+'-'+ ++mediaTaskId,type,prompt,seconds,ratio,resolution,
        generationParameters:genParams,
        imageCount:refAssets.filter(a=>a.kind==='image').length,
        firstFrame:type==='video' && /首帧|首尾帧|用这张图|first frame/i.test(part),
        sourceVideo:refAssets.some(a=>a.kind==='video'),
        simulateFailure:/模拟失败|simulate failure/i.test(prompt)};
      configureMediaTask(task, override?.[0] || savedPref, override?'本轮点名':savedPref?'对话设置':'自动');
      steps.push(task);
    }
  }
  if (!steps.length && !forcedType && selectedTypes.length && genVerbRe.test(prompt)) {
    const fallbackType = selectedTypes.length === 1
      ? selectedTypes[0]
      : (lastSelectedMediaType && selectedTypes.includes(lastSelectedMediaType) ? lastSelectedMediaType : '');
    if (fallbackType) {
      const type = fallbackType;
      const params = mediaParameterState[type] || {};
      const task = {id:'media-'+Date.now()+'-'+ ++mediaTaskId,type,prompt,seconds:5,
        ratio:['image','video'].includes(type) && params.ratio!=='自动' ? params.ratio : undefined,
        resolution:['image','video'].includes(type) && params.resolution!=='自动' ? params.resolution : undefined,
        generationParameters:['music','sfx','voice'].includes(type) ? {...params} : undefined,
        imageCount:refs.filter(r=>state.assets.find(a=>a.id===r.assetId||a.id===r.id)?.kind==='image').length,
        firstFrame:false, sourceVideo:false,
        simulateFailure:/模拟失败|simulate failure/i.test(prompt)};
      configureMediaTask(task, settings[type], '对话设置');
      steps.push(task);
    }
  }
  return steps;
}

function completeMediaTaskAsset(task) {
  const source = asset({image:'city-keyframe',video:'city',audio:'score',voice:'score',music:'score',sfx:'score'}[task.type]);
  const id = 'demo-' + task.id;
  const voiceSuffix = task.type==='voice' && task.model==='Standard' && task.generationParameters?.voiceName
    ? ` (${task.generationParameters.voiceName})` : '';
  const displayModel = (task.model || '自动') + voiceSuffix;
  addWorkspaceAsset({...source,id,name:mediaLabels[task.type]+' · '+displayModel,origin:'generated',
    model:displayModel,version:1,prompt:task.prompt,
    generation:{source:task.source,seconds:task.type==='video'?task.seconds:undefined,
      resolution:task.resolution || videoSpecs[task.model]?.resolutions[0],ratio:task.ratio,mode:task.mediaMode,
      withMusic:task.type==='video' && (videoSpecs[task.model]?.supportsMusic ?? true) ? mediaParameterState.video?.withMusic !== false : undefined}});
  task.assetId = id;
  task.status = 'done';
  return id;
}

function resolveReadyMediaTasks(tasks) {
  let lastAssetId = '';
  for (const task of tasks) {
    if (task.status !== 'ready') continue;
    if (task.simulateFailure) {
      task.simulateFailure = false;
      task.status = 'failed';
      task.issue = '演示：生成服务暂时不可用，可按原参数重试。';
    } else {
      lastAssetId = completeMediaTaskAsset(task);
    }
  }
  return lastAssetId;
}

function addMediaMessage(prompt, refs, forcedType, intent) {
  const tasks = mediaSteps(prompt, refs, forcedType, intent);
  if (!tasks.length) return false;
  if (intent) clearGenerationIntent();
  const modelSnapshot = {...activeMediaSettings()};
  closeMediaPanel();
  const usePlan = typeof getExecutionScheme==='function' && getExecutionScheme()==='plan' && !forcedType;
  const needsSwitchPlan = !usePlan && tasks.some(t => t.status === 'blocked') && typeof buildFallbackSwitchPlan === 'function';
  chatMessage(prompt, () => {
    if (!state.history.some(entry=>entry.mediaConversation===mediaConversation)) {
      state.history = [{prompt,date:new Date().toISOString(),mediaConversation},...state.history].slice(0,10);
    }
    if (usePlan) {
      const plan = buildChatPlan(prompt, tasks, refs, modelSnapshot);
      return {plan,modelSnapshot};
    }
    if (needsSwitchPlan) {
      const plan = buildFallbackSwitchPlan(prompt, tasks, refs, modelSnapshot);
      return {plan,modelSnapshot};
    }
    const lastAssetId = resolveReadyMediaTasks(tasks);
    if (lastAssetId && state.page === 'creation') {
      setTimeout(() => openProductPreview(lastAssetId), 0);
    }
    return {tasks,modelSnapshot};
  },refs,'media', (usePlan || needsSwitchPlan) ? undefined : {mediaTasks:tasks});
  return true;
}

function mediaTaskHTML(task) {
  if (task.status === 'done') return artifactProductCard(task.assetId, true);

  const videoSpec = videoSpecs[task.model];
  const nearest = videoSpec?.seconds.reduce((a,b)=>Math.abs(a-task.seconds)<=Math.abs(b-task.seconds)?a:b);
  const compatible = nearest!==undefined && nearest!==task.seconds
    && !mediaConflict({...task,seconds:nearest},mediaModel(task.type,task.model));
  const controls = {
    blocked:`<button type="button" data-task-action="change">换模型</button>${compatible?`<button type="button" data-task-action="duration" data-duration="${nearest}">改为 ${nearest} 秒</button>`:''}${task.type==='video' && task.firstFrame ? '<button type="button" data-task-action="text-only">改用纯文本</button>' : ''}${task.type==='video' && task.seconds>(mediaModel(task.type,task.model)?.[3]||Infinity)?`<button type="button" data-task-action="shorten">改为 ${mediaModel(task.type,task.model)[3]} 秒</button>`:''}`,
    failed:'<button type="button" data-task-action="retry">重试</button><button type="button" data-task-action="change">换模型</button>'
  };
  const generating = task.status === 'running' || task.status === 'ready';
  const progress = Math.max(5, task.runPercent || 5);
  if (generating && typeof generationTailItemHTML === 'function') {
    const zh = /[\u4e00-\u9fa5]/.test(task.prompt || '');
    return `<section class="gen-tail-block is-standalone" data-task-card="${task.id}">${generationTailItemHTML(task, progress, zh)}</section>`;
  }
  const labels = {blocked:'需要调整',ready:'启动中…',running:`生成中 · ${progress}%`,failed:'生成失败'};
  return `<section class="media-task-card" data-task-card="${task.id}"><header><strong>${mediaLabels[task.type]}</strong><small ${generating?'data-media-progress-text':''}>${labels[task.status]}</small></header>
    <p>${esc(task.model || '自动')}${task.type==='voice'&&task.model==='Standard'&&task.generationParameters?.voiceName?' · 音色 '+esc(task.generationParameters.voiceName):''} · ${task.source}${task.type==='video'?' · '+task.seconds+' 秒':''}${task.mediaMode && task.type==='video'?' · '+esc(videoModes[task.mediaMode]):''}${task.ratio?' · '+esc(task.ratio):''}${task.resolution?' · '+esc(task.resolution):''}</p>
    ${generating?`<progress max="100" value="${progress}" aria-label="生成进度"></progress>`:''}
    ${task.assetIds?.length?`<p>${task.assetIds.map(id=>esc(asset(id).name)).join(' · ')}</p>`:''}
    ${task.issue?`<p class="media-task-issue">${esc(task.issue)}</p>`:''}
    ${controls[task.status]?`<div class="media-task-actions">${controls[task.status]}</div>`:''}</section>`;
}

function runMediaTask(task) {
  const conversation = mediaConversation;
  const turns = state.messages;
  task.status = 'running';
  task.runPercent = 0;
  task.issue = '';
  saveMediaConversation();
  render();
  const started = Date.now();
  const duration = 3000;
  const progressTimer = setInterval(() => {
    task.runPercent = Math.min(99, Math.round((Date.now() - started) / duration * 100));
    if (conversation !== mediaConversation) return;
    const card = $(`[data-task-card="${CSS.escape(task.id)}"]`);
    const pctNode = card?.querySelector('[data-gen-tail-pct]');
    if (pctNode) {
      pctNode.textContent = `${Math.max(5, task.runPercent)}%`;
    } else {
      const progressText = card?.querySelector('[data-media-progress-text]');
      if (progressText) {
        progressText.textContent = `生成中 · ${task.runPercent}%`;
        const bar = card.querySelector('progress');
        if (bar) bar.value = task.runPercent;
      }
    }
  }, 150);
  setTimeout(() => {
    clearInterval(progressTimer);
    delete task.runPercent;
    if (task.simulateFailure) {
      task.simulateFailure = false;
      task.status = 'failed';
      task.issue = '演示：生成服务暂时不可用，可按原参数重试。';
    } else {
      completeMediaTaskAsset(task);
    }
    saveMediaConversation(conversation,turns);
    if (conversation===mediaConversation) {
      if (turns!==state.messages) restoreMediaConversation();
      if (task.status==='done' && state.page==='creation' && turns===state.messages) {
        openProductPreview(task.assetId);
      } else {
        render();
      }
    }
  },duration);
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  const data = button?.dataset || {};
  if (data.mediaOpen || data.mediaTabOpen) {
    if (data.mediaOpen==='picker' && mediaPanelMode==='picker' && !mediaRecovery) {
      closeMediaPanel(true);
      return;
    }
    if (data.mediaTabOpen) mediaType = data.mediaTabOpen;
    mediaPanelMode = data.mediaOpen === 'selected' ? 'selected' : 'picker';
    mediaRecovery = null;
    renderMediaPanel();
    $('.media-option:not(:disabled)')?.focus({preventScroll:true});
  } else if (data.mediaCategory) {
    mediaType = data.mediaCategory === 'audio' ? 'audio' : data.mediaCategory;
    if (audioTypes.includes(mediaType)) audioType = mediaType;
    mediaPanelMode = 'picker';
    renderMediaPanel();
    $('.media-option:not(:disabled)')?.focus({preventScroll:true});
  } else if (data.llmModel) {
    state.model = data.llmModel;
    refreshMediaTrigger();
    notifyProjectModelPrefsChanged();
    renderMediaPanel();
    $$('.media-option').find(item=>item.dataset.llmModel===state.model)?.focus({preventScroll:true});
  } else if ('mediaOption' in data) {
    if (mediaRecovery) {
      const targetTask = mediaRecovery;
      configureMediaTask(targetTask,data.mediaOption,'任务内改选');
      saveMediaConversation();
      closeMediaPanel();
      if (targetTask.status === 'ready') runMediaTask(targetTask);
      else render();
    } else {
      setMediaChoice(mediaType,data.mediaOption);
      $$('.media-option').find(item=>item.dataset.mediaOption===data.mediaOption)?.focus({preventScroll:true});
    }
  } else if (data.mediaToggleField) {
    const paramType = data.mediaToggleType || mediaType;
    mediaParameterState[paramType] ||= {};
    const current = mediaParameterState[paramType][data.mediaToggleField] !== false;
    mediaParameterState[paramType][data.mediaToggleField] = !current;
    localStorage.setItem('omni-media-parameters', JSON.stringify(mediaParameterState));
    refreshMediaTrigger();
    notifyProjectModelPrefsChanged();
    renderMediaPanel();
  } else if (data.mediaParamField) {
    const paramType = data.mediaParamType || mediaType;
    mediaParameterState[paramType] ||= {};
    mediaParameterState[paramType][data.mediaParamField] = data.mediaParamValue;
    localStorage.setItem('omni-media-parameters', JSON.stringify(mediaParameterState));
    refreshMediaTrigger();
    notifyProjectModelPrefsChanged();
    renderMediaPanel();
  } else if (data.voiceMode) {
    voiceLibState.mode = data.voiceMode;
    renderMediaPanel();
  } else if (data.voiceCat) {
    voiceLibState.cat = data.voiceCat;
    renderMediaPanel();
  } else if (data.voiceFav) {
    const id = data.voiceFav;
    if (voiceLibState.favs.has(id)) voiceLibState.favs.delete(id);
    else voiceLibState.favs.add(id);
    const content = $('.voice-lib-content');
    if (content) content.innerHTML = renderVoiceLibListHTML();
  } else if (event.target.closest('[data-voice-pick]')) {
    const card = event.target.closest('[data-voice-pick]');
    const id = card.dataset.voicePick;
    const allVoices = [...standardVoiceCatalog.tts, ...standardVoiceCatalog.custom];
    const picked = allVoices.find(v => v.id === id);
    if (picked) {
      mediaParameterState.voice ||= {};
      if (mediaParameterState.voice.voiceId === id) {
        mediaParameterState.voice.voiceId = '';
        mediaParameterState.voice.voiceName = '';
        mediaParameterState.voice.voiceTag = '';
      } else {
        mediaParameterState.voice.voiceId = picked.id;
        mediaParameterState.voice.voiceName = picked.name;
        mediaParameterState.voice.voiceTag = picked.tag;
      }
      localStorage.setItem('omni-media-parameters', JSON.stringify(mediaParameterState));
      const content = $('.voice-lib-content');
      if (content) content.innerHTML = renderVoiceLibListHTML();
    }
  } else if (data.mediaRemove) setMediaChoice(data.mediaRemove);
  else if ('mediaClose' in data) closeMediaPanel(true);
  else if (data.canvasGenerator) {
    canvasGeneration.open = data.canvasGenerator==='open';
    const slot = $('.canvas-generator-slot');
    if (slot) slot.outerHTML = canvasGenerator();
    syncMediaUI();
    $('#canvas-generation-prompt')?.focus();
  } else if (data.taskAction) {
    const id = button.closest('[data-task-card]').dataset.taskCard;
    const task = state.messages.flatMap(m=>m.tasks || []).find(item=>item.id===id);
    if (!task) return;
    if (data.taskAction==='change') {
      mediaRecovery = task;
      mediaPanelMode = 'picker';
      renderMediaPanel();
      $('.media-option')?.focus({preventScroll:true});
    } else if (['confirm','retry'].includes(data.taskAction)) runMediaTask(task);
    else {
      if (data.taskAction==='duration') task.seconds = Number(data.duration);
      if (data.taskAction==='shorten') task.seconds = mediaModel(task.type,task.model)[3];
      if (data.taskAction==='text-only') task.firstFrame = false;
      configureMediaTask(task,mediaModel(task.type,task.model) ? task.model : undefined,task.source);
      saveMediaConversation();
      if (task.status === 'ready') runMediaTask(task);
      else render();
    }
  } else if (mediaPanelMode && !event.target.closest('#media-model-panel')) closeMediaPanel();
});

document.addEventListener('change',event=>{
  const field=event.target.dataset.mediaParam;
  if(!field)return;
  mediaParameterState[mediaType] ||= {};
  mediaParameterState[mediaType][field]=event.target.value;
  localStorage.setItem('omni-media-parameters',JSON.stringify(mediaParameterState));
  notifyProjectModelPrefsChanged();
});

document.addEventListener('keydown', event => {
  if (event.key==='Escape' && mediaPanelMode) {
    event.preventDefault();
    event.stopImmediatePropagation();
    closeMediaPanel(true);
  }
},true);
document.addEventListener('input', event => {
  if (event.target.id==='canvas-generation-prompt') canvasGeneration.prompt = event.target.value;
  if (event.target.id==='voice-lib-search') {
    voiceLibState.query = event.target.value;
    const content = $('.voice-lib-content');
    if (content) content.innerHTML = renderVoiceLibListHTML();
  }
});
document.addEventListener('change', event => {
  if (event.target.id==='canvas-generation-type') {
    canvasGeneration.type = event.target.value;
    syncMediaUI();
  }
});
document.addEventListener('submit', event => {
  if (event.target.id!=='canvas-generation-form') return;
  event.preventDefault();
  const prompt = canvasGeneration.prompt.trim();
  if (!prompt) return;
  if (currentChatRun()) {
    toast('正在处理上一条指令，请稍候');
    return;
  }
  canvasGeneration.prompt = '';
  canvasGeneration.open = false;
  state.chatCollapsed = false;
  addMediaMessage(prompt,[],canvasGeneration.type);
});
document.addEventListener('mouseover', event => {
  const trigger = event.target.closest?.('.media-model-trigger');
  if (trigger && (!event.relatedTarget || !trigger.contains(event.relatedTarget))) {
    showMediaHoverTip(trigger);
  }
});
document.addEventListener('mouseout', event => {
  const trigger = event.target.closest?.('.media-model-trigger');
  if (trigger && (!event.relatedTarget || !trigger.contains(event.relatedTarget))) {
    hideMediaHoverTip();
  }
});
document.addEventListener('focusin', event => {
  const trigger = event.target.closest?.('.media-model-trigger');
  if (trigger) showMediaHoverTip(trigger);
});
document.addEventListener('focusout', event => {
  if (event.target.closest?.('.media-model-trigger')) hideMediaHoverTip();
});
function commitCustomDurationInput(input, {clamp = false} = {}) {
  if (!input?.dataset?.mediaRangeField) return;
  const paramType = input.dataset.mediaRangeType || mediaType;
  const min = 1;
  let secNum = parseInt(String(input.value || ''), 10);
  if (!Number.isFinite(secNum)) {
    if (!clamp) return;
    secNum = parseInt(String(mediaParameterState[paramType]?.[input.dataset.mediaRangeField] || ''), 10) || 8;
  }
  if (clamp) secNum = Math.max(min, Math.round(secNum));
  else if (secNum < min) return;
  else secNum = Math.round(secNum);
  const sec = `${secNum}s`;
  if (String(input.value) !== String(secNum)) input.value = String(secNum);
  mediaParameterState[paramType] ||= {};
  mediaParameterState[paramType][input.dataset.mediaRangeField] = sec;
  localStorage.setItem('omni-media-parameters', JSON.stringify(mediaParameterState));
  refreshMediaTrigger();
  notifyProjectModelPrefsChanged();
}

document.addEventListener('input', event => {
  const input = event.target;
  if (input?.dataset?.mediaRangeField) commitCustomDurationInput(input);
});
document.addEventListener('change', event => {
  const input = event.target;
  if (input?.dataset?.mediaRangeField) commitCustomDurationInput(input, {clamp: true});
});
document.addEventListener('keydown', event => {
  const input = event.target;
  if (input?.dataset?.mediaRangeField && event.key === 'Enter') {
    event.preventDefault();
    commitCustomDurationInput(input, {clamp: true});
    input.blur();
  }
});
window.addEventListener('resize', () => { hideMediaHoverTip(); syncMediaUI(); });

function aModelForReprompt(asset) {
  return asset.model || mediaCatalog[asset.kind==='audio'?'music':asset.kind][0][0];
}

function repromptModelChoice(asset) {
  const type = asset.kind==='audio'?'music':asset.kind;
  return `<label for="reprompt-model">历史模型信息不可用，请重新选择</label>
    <select id="reprompt-model"><option value="">自动</option>${mediaCatalog[type].filter(row=>row[2]).map(([name])=>`<option>${esc(name)}</option>`).join('')}</select>`;
}
