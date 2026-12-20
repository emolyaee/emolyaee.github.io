// One-turn controls. The selected conversation model is a preference, independent of these inputs.
const frameRatios = ['16:9','9:16','1:1','4:3','3:4','21:9'];
const adaptiveVideoRatios = ['自适应','16:9','9:16','1:1','4:3','3:4','21:9'];
const imageRatios = ['16:9','3:2','4:3','5:4','1:1','4:5','3:4','2:3','9:16','21:9'];
const adaptiveImageRatios = ['自适应',...imageRatios];
const videoModes = {text:'纯文本',image:'首帧图',frames:'首尾帧',reference:'全能参考'};
const videoSpecs = {
  'Seedance 2.5': {modes:['text','image','frames','reference'],seconds:Array.from({length:27},(_,i)=>i+4),durationKind:'range',presets:[4,8,15,30],ratios:frameRatios,defaultRatio:'16:9',resolutions:['480P','720P','1080P'],defaultResolution:'720P',supportsMusic:true},
  'Seedance 2.0 Fast': {modes:['text','image','frames'],seconds:[5,10,12,15],durationKind:'enum',presets:[5,10,12,15],ratios:adaptiveVideoRatios,defaultRatio:'自适应',resolutions:['480P','720P','1080P'],defaultResolution:'480P',supportsMusic:true},
  'Seedance 2.0': {modes:['text','image','frames'],seconds:[5,10,12,15],durationKind:'enum',presets:[5,10,12,15],ratios:adaptiveVideoRatios,defaultRatio:'自适应',resolutions:['480P','720P','1080P','4K'],defaultResolution:'720P',supportsMusic:true},
  'Minimax H3': {modes:['text','image','frames'],seconds:Array.from({length:12},(_,i)=>i+4),durationKind:'range',presets:[4,8,12,15],ratios:frameRatios,defaultRatio:'16:9',resolutions:['768P','2K'],defaultResolution:'768P',supportsMusic:true},
  'Veo 3.1': {modes:['text','image','frames'],seconds:[8],durationKind:'fixed',presets:[8],ratios:['16:9','9:16'],defaultRatio:'16:9',resolutions:['720P'],defaultResolution:'720P',supportsMusic:true},
  'Sora 2': {modes:['text','image'],seconds:[4,8,12],durationKind:'enum',presets:[4,8,12],ratios:['16:9','9:16'],defaultRatio:'16:9',resolutions:['720P'],defaultResolution:'720P',supportsMusic:true}
};
const imageSpecs = {
  'Seedream 5.0 Pro': {refs:10,ratios:adaptiveImageRatios,defaultRatio:'自适应',resolutions:['1K','2K'],defaultResolution:'2K'},
  'GPT Image 2': {refs:4,ratios:imageRatios,defaultRatio:'1:1',resolutions:['1K','2K','4K'],defaultResolution:'2K'},
  'Seedream 5.0': {refs:4,ratios:adaptiveImageRatios,defaultRatio:'自适应',resolutions:['2K'],defaultResolution:'2K'},
  'Nano Banana Pro': {refs:4,ratios:adaptiveImageRatios,defaultRatio:'自适应',resolutions:['2K'],defaultResolution:'2K'}
};
let generationIntent = null;
const defaultGenerationMode = {image:'text',video:'text'};

function intentOptions(values, current, labels = {}) {
  return values.map(value=>`<option value="${esc(value)}" ${String(value)===String(current)?'selected':''}>${esc(labels[value] || value)}</option>`).join('');
}

function intentAssetList(kinds) {
  return state.assets.filter(item=>kinds.includes(item.kind));
}

function intentSlot(label, field, id, kinds = ['image']) {
  const candidates = intentAssetList(kinds);
  return `<label class="intent-slot"><span>${label}</span><select data-intent-field="${field}">
    <option value="">选择项目素材</option>${intentOptions(candidates.map(item=>item.id),id,Object.fromEntries(candidates.map(item=>[item.id,item.name])))}</select></label>`;
}

function intentConfigMarkup() {
  const draft = generationIntent;
  if (!draft || state.agent!=='Omni mode') return '<div class="generation-intent-slot"></div>';
  const video = draft.type==='video';
  const model = activeMediaSettings()[draft.type];
  const spec = (video ? videoSpecs : imageSpecs)[model];
  const modes = spec?.modes || Object.keys(videoModes);
  // Keep a draft's explicit intent when switching model. Validation is shown inline.
  const offeredModes = modes.includes(draft.mode) ? modes : [...modes,draft.mode];
  const durations = spec?.seconds || Array.from({length:27},(_,i)=>i+4);
  const ratios = video ? spec?.ratios || frameRatios : imageRatios;
  const resolutions = spec?.resolutions || (video ? ['720p','480p','1080p'] : ['2K','1K','4K']);
  const withCurrent = (values,current) => values.includes(current) ? values : [...values,current];
  const specSelect = (field,label,values,current) => `<label class="intent-param"><span>${label}</span><select data-intent-field="${field}">${intentOptions(withCurrent(values,current),current)}</select></label>`;
  const task = {...draft,mediaMode:draft.mode,assetIds:intentAssetIds(draft),imageCount:draft.references.length};
  const issue = model ? validateGenerationConfig(task,model) : generationInputIssue(task);
  const assets = draft.references.map(id=>`<button type="button" data-intent-remove="${esc(id)}" title="移除参考素材">${esc(asset(id).name)} ×</button>`).join('');
  const references = `<div class="intent-reference-list">${assets}</div>${intentSlot('添加参考','reference','',video?['image','video','audio']:['image'])}`;
  let inputs = '';
  if (video && (draft.mode==='image' || draft.mode==='frames')) {
    inputs = `<div class="intent-slots">${intentSlot('首帧','first',draft.first)}${draft.mode==='frames'?intentSlot('尾帧','last',draft.last):''}</div>`;
  } else if (!video || draft.mode==='reference') inputs = references;
  return `<div class="generation-intent-slot"><section class="generation-intent" aria-label="本次生成设置">
    <header><strong>本次${mediaLabels[draft.type]}</strong><span>${esc(model || '自动选模型')}</span><button type="button" data-intent-close aria-label="关闭本次设置">×</button></header>
    <div class="intent-params">${video?`<label class="intent-param"><span>输入方式</span><select data-intent-field="mode">${intentOptions(offeredModes,draft.mode,videoModes)}</select></label>`:''}
      ${video?specSelect('seconds','时长',durations,draft.seconds):''}${specSelect('ratio','比例',ratios,draft.ratio)}${specSelect('resolution','清晰度',resolutions,draft.resolution)}</div>
    ${inputs}
    <p class="intent-hint ${issue?'intent-warning':''}">${esc(issue || (draft.mode==='frames'?'可补充两帧之间的动作，留空时由 Agent 补全。':'设置仅用于下一条生成请求。'))}</p>
  </section></div>`;
}

function intentAssetIds(draft) {
  if (draft.type==='image' || draft.mode==='reference') return [...draft.references];
  if (draft.mode==='frames') return [draft.first,draft.last].filter(Boolean);
  if (draft.mode==='image') return [draft.first].filter(Boolean);
  return [];
}

function generationInputIssue(task) {
  if (task.mediaMode==='frames' && (!task.first || !task.last)) return '添加首帧和尾帧后即可生成。';
  if (task.mediaMode==='frames' && task.first===task.last) return '请选择两张不同的图片作为首尾帧。';
  if (task.mediaMode==='image' && !task.first) return '请添加一张首帧图。';
  if (task.mediaMode==='reference' && !task.assetIds.length) return '添加图片、视频或音频参考。';
  return '';
}

function validateGenerationConfig(task, name) {
  const spec = task.type==='video' ? videoSpecs[name] : imageSpecs[name];
  if (!spec) return task.mediaMode || task.resolution || task.ratio ? '该模型没有这组输入参数的演示能力。' : '';
  if (task.type==='video') {
    const mode = task.mediaMode || (task.firstFrame?'image':'text');
    if (!spec.modes.includes(mode)) return `${name} 不支持${videoModes[mode]}，请选择支持该输入方式的模型。`;
    // Target duration may exceed a single clip; Agent composes model-valid segments into the final film.
    if (task.ratio && !spec.ratios.includes(task.ratio)) return `${name} 不支持 ${task.ratio} 画幅。`;
  } else if (task.ratio && !(spec.ratios || imageRatios).includes(task.ratio)) return `${name} 不支持 ${task.ratio} 画幅。`;
  else if (task.imageCount > spec.refs) return `${name} 最多支持 ${spec.refs} 张参考图。`;
  if (task.resolution && !spec.resolutions.map(r=>r.toUpperCase()).includes(String(task.resolution).toUpperCase())) return `${name} 不支持 ${task.resolution}。`;
  return task.mediaMode ? generationInputIssue(task) : '';
}

function openGenerationIntent(type) {
  if (generationIntent?.type!==type) {
    const model = activeMediaSettings()[type];
    const spec = (type==='video' ? videoSpecs : imageSpecs)[model];
    generationIntent = {
      type,mode:spec?.modes?.includes('text')===false?spec.modes[0]:defaultGenerationMode[type],
      seconds:spec?.seconds?.includes(5)===false?spec.seconds[0]:5,
      ratio:spec?.ratios?.[0] || (type==='video'?'16:9':'1:1'),
      resolution:spec?.resolutions[0] || (type==='video'?'720p':'2K'),
      first:'',last:'',references:[]
    };
  }
  closeMediaPanel();
  syncGenerationIntent();
  ($('#chat-prompt') || $('#home-prompt'))?.focus();
}

function syncGenerationIntent() {
  const slot = $('.generation-intent-slot');
  if (slot) slot.outerHTML = intentConfigMarkup();
  if ($('#chat-prompt')) updateReferenceSend();
}

function canSendFrames() {
  return state.agent==='Omni mode' && generationIntent?.mode==='frames'
    && Boolean(generationIntent.first && generationIntent.last && generationIntent.first!==generationIntent.last);
}

function currentGenerationIntent() {
  return state.agent==='Omni mode' ? generationIntent : null;
}

function clearGenerationIntent() { generationIntent = null; }

function intentReferences(draft) {
  if (!draft) return [];
  return intentAssetIds(draft).map(id=>captureAssetReference(id)).filter(Boolean);
}

document.addEventListener('change', event => {
  const field = event.target.dataset.intentField;
  if (!field || !generationIntent) return;
  const value = event.target.value;
  if (field==='reference') {
    if (value && !generationIntent.references.includes(value)) generationIntent.references.push(value);
  } else generationIntent[field] = field==='seconds' ? Number(value) : value;
  syncGenerationIntent();
  $$('.generation-intent select').find(select=>select.dataset.intentField===field)?.focus({preventScroll:true});
});

document.addEventListener('click', event => {
  const data = event.target.closest('button')?.dataset;
  if (!data) return;
  if (data.intentOpen) openGenerationIntent(data.intentOpen);
  else if ('intentClose' in data) {clearGenerationIntent();syncGenerationIntent();}
  else if (data.intentRemove && generationIntent) {
    generationIntent.references = generationIntent.references.filter(id=>id!==data.intentRemove);
    syncGenerationIntent();
  }
});

function validateIntentBeforeSend(draft, prompt) {
  if (!draft) return true;
  const task = {...draft,mediaMode:draft.mode,assetIds:intentAssetIds(draft)};
  const issue = generationInputIssue(task) || (!prompt && draft.mode!=='frames' ? '请描述这次要生成的内容。' : '');
  if (issue) toast(issue);
  return !issue;
}
