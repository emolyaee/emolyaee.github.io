/* Asset products share capability rules across Preview, Canvas and result cards. */
const PRODUCT_DOC_BLOCKS=[['eyebrow','CREATIVE TREATMENT'],['title','Cinematic Field Sequence'],['intro','A cinematic study of scale, light, and the spaces between the natural and the imagined.'],['heading','The visual direction'],['body','Begin in a monumental city by the water. Move through warm desert textures, intimate studies of nature, and an open sea. Four moments, one continuous feeling.'],['heading','Shot 01 — Luminous City'],['body','A quiet opening establishes the world and the visual rhythm.'],['heading','Shot 02 — Desert in Motion'],['body','The camera moves closer as the environment begins to transform.'],['heading','Shot 03 — A Study of Light'],['body','Color, motion, and texture build into the central visual idea.'],['heading','Shot 04 — Sailboat at Night'],['body','The final shot resolves the story with a confident cinematic beat.'],['heading','Sound and rhythm'],['body','A restrained atmospheric score. Slow builds, natural transitions, and space for each frame to breathe.']];
function initializeProducts(){state.previewAssetId='project';state.activeProjectId='project';state.timelineZoom=1;state.timelineExpanded=false;state.savedAssetIds=[];for(const a of state.assets){if(a.kind==='video')a.mediaUrl=`./assets/media/${a.id}.mp4`;if(['video','audio','image'].includes(a.kind)&&a.origin==='generated'){a.prompt=`A cinematic ${a.kind} study of scale, light and atmosphere: ${a.name}.`;a.model=a.kind==='video'?'Seedance 2.5':a.kind==='audio'?'Audio Studio':'Image Studio';}if(a.id==='treatment'){a.file='Creative Treatment.docx';a.mediaUrl='./assets/media/creative-treatment.docx';a.documentBlocks=PRODUCT_DOC_BLOCKS;}if(a.id==='notes'){a.mediaUrl='./assets/media/storyboard-notes.pdf';a.documentBlocks=[['eyebrow','STORYBOARD NOTES'],...PRODUCT_DOC_BLOCKS.slice(1)];}if(a.id==='score'){a.mediaUrl='./assets/media/atmosphere-score.wav';a.duration=16;a.prompt='A restrained, slow atmospheric score with soft harmonic layers and room to breathe.';}if(a.id==='draft'){a.origin='source';a.duration=7.5;a.shots=initialShots.slice(0,2).map((s,i)=>({...s,id:'draft-shot-'+i}));}}
 state.assets.push({id:'city-keyframe',name:'ByteArtist Keyframe',file:'ByteArtist Keyframe.png',kind:'image',origin:'generated',image:'city',mediaUrl:'./assets/media/city-keyframe.png',prompt:'Use the opening frame of the ByteArtist source video as a visual reference.',model:'Image Studio'});try{state.savedAssetIds=JSON.parse(localStorage.getItem('omni-ai-saved-ids')||'[]').filter(id=>typeof id==='string');}catch{} }
function productAsset(){return asset(state.previewAssetId||'project');}
function operationAsset(){return state.view==='canvas'?asset(state.selected):productAsset();}
function productKindLabel(a){return {project:a.origin==='source'?'普通草稿':'生成成片草稿',video:'视频素材',image:'图片素材',audio:'音频素材',document:'文档'}[a.kind]||'素材';}
function productCapabilities(a){if(a.kind==='project')return ['add-track','export'];if(a.kind==='document')return ['download'];if(['image','video','audio'].includes(a.kind))return ['add-track','save-library','download',...(a.origin==='generated'&&!a.demoStem?['reprompt']:[])];return [];}
function productActionButtons(a,{compact=false,omitReprompt=false,referenceClass=''}={}) {
  const saved=state.savedAssetIds.includes(a.id),generating=currentChatRun()?.repromptSourceId===a.id,labels={'add-track':'Add to track','export':'Export','save-library':saved?'Saved':'Save to AI library','download':'Download','reprompt':generating?'Generating…':'Reprompt'},titles={'add-track':'添加至时间线',export:'导出','save-library':saved?'已保存至 AI 资产库':'保存至 AI 资产库',download:'下载',reprompt:'Reprompt'},ic={'add-track':'scissors',export:'export','save-library':saved?'check':'folder',download:'download',reprompt:'sparkles'};
  const actions=productCapabilities(a).filter(op=>!omitReprompt||op!=='reprompt');
  if (referenceClass) {
    const library=actions.indexOf('save-library');
    const output=actions.findIndex(op=>op==='download'||op==='export');
    actions.splice(library>=0?library+1:output>=0?output:actions.length,0,'add-to-chat');
  }
  return actions.map(op=>op==='add-to-chat'?addAssetToChatButton(a,'product-action '+referenceClass):`<button type="button" class="pill-btn product-action ${op==='save-library'?'folder library-save '+(saved?'saved':''):''} ${['export','download'].includes(op)?'primary':''}" data-product-action="${op}" data-product-id="${esc(a.id)}" aria-label="${titles[op]}" title="${op==='save-library'&&saved?'已保存至 AI 资产库，点击查看':op==='reprompt'&&generating?'正在生成新版本':titles[op]}" ${op==='reprompt'&&generating?'disabled aria-busy="true"':''}>${icon(ic[op])}${op==='save-library'&&compact?'':`<span>${labels[op]}</span>`}</button>`).join('');
}
function productMenuItems(a){const labels={'add-track':'添加至时间线',export:'导出','save-library':state.savedAssetIds.includes(a.id)?'已保存至 AI 资产库':'保存至 AI 资产库',download:'下载',reprompt:'Reprompt'},ic={'add-track':'scissors',export:'export','save-library':'folder',download:'download',reprompt:'sparkles'};return productCapabilities(a).map(op=>({value:`product:${op}:${a.id}`,label:labels[op],icon:ic[op]}));}
function runProductAction(op,id){const a=state.assets.find(x=>x.id===id);if(!a||!productCapabilities(a).includes(op)){toast('此素材不支持这项操作');return;}if(op==='add-track'){if(a.dramaId&&insertStudioIntoDraft(a))return;if(a.kind==='project')activateProductProject(a);addTrack(a.id);}if(op==='export'){activateProductProject(a);exportModal();}if(op==='save-library')saveToAILibrary(a);if(op==='download')downloadProduct(a);if(op==='reprompt')repromptProduct(a);}
function applyProductSettings(a) {
  const settings = a.projectSettings || {};
  state.caption = settings.caption || '';
  state.event = settings.event ? structuredClone(settings.event) : null;
  state.visualEffect = settings.visualEffect ?? settings.effect ?? a.look ?? '';
  state.overlayClips = structuredClone(settings.overlayClips || []);
  state.audioClips = structuredClone(settings.audioClips || []);
  state.textClips = structuredClone(settings.textClips || []);
  state.transition = settings.transition || '';
  state.colorAdjustments = structuredClone(settings.colorAdjustments || {});
}
function activateProductProject(a) {
  if (a.kind !== 'project' || state.activeProjectId === a.id) return;
  const previous = state.assets.find(x => x.id === state.activeProjectId);
  if (previous) {
    previous.shots = structuredClone(state.shots);
    previous.projectSettings = structuredClone(currentProjectSettings());
    previous.duration = duration();
  }
  state.shots = structuredClone(a.shots?.length ? a.shots : initialShots.map((s,i)=>({...s,id:a.id+'-shot-'+i})));
  state.activeProjectId = a.id;
  state.time = .01;
  state.shotIndex = 0;
  applyProductSettings(a);
  state.undoStack = [];
  state.redoStack = [];
}
function selectProductAsset(id,rerender=true){const a=state.assets.find(x=>x.id===id);if(!a)return;stop();stopAudio();$$('.asset-native-media').forEach(m=>m.pause());state.selected=id;state.previewAssetId=id;state.inspectorSelected=false;if(a.kind==='project')activateProductProject(a);if(!rerender)return;const title=$('.titlebar-title');if(title)title.innerHTML='<span class="save-indicator"></span>'+esc(dramaById(state.studioId)?.brief.title||asset(state.activeProjectId).name);$$('.asset-item').forEach(n=>n.classList.toggle('selected',n.dataset.asset===id));$$('.canvas-node').forEach(n=>n.classList.toggle('selected',n.dataset.node===id));if(state.view==='preview'){const stage=$('.preview-panel');if(stage)stage.outerHTML=productPreviewStage();}else if(state.view==='timeline'){const player=$('.timeline-product-player');if(player)player.outerHTML=timelineProductPlayer();const details=$('.inspector');if(details)details.outerHTML=productInspector();if(a.kind==='project'){const tracks=$('.multi-timeline');if(tracks)tracks.outerHTML=multiTimeline();}}else refreshCanvasProductToolbar();bindProductMedia();updatePlayhead();syncQuickWorkspace();syncObjectSelection();}
function openProductPreview(id=state.selected){selectProductAsset(id,false);closeModal();setView('preview');}
function refreshCanvasProductToolbar() {
  const toolbar = $('.canvas-floating-actions');
  if (!toolbar) return;
  const product = state.assets.find(item => item.id === state.selected);
  const count = canvasSelection().length;
  if (count > 1) {
    toolbar.innerHTML = `<span class="canvas-selection-count">${count} selected</span>`;
    toolbar.setAttribute('aria-label', count + ' assets selected');
    positionCanvasProductToolbar();
    return;
  }
  toolbar.innerHTML = product ? `
    <button type="button" class="product-action canvas-preview-action" data-open-product="${esc(product.id)}"
      aria-label="Preview" title="在 Preview 中打开 ${esc(product.name)}">
      ${icon('preview')}<span>Preview</span>
    </button>
    ${product.kind!=='project'?`<button type="button" class="product-action" data-canvas-edit="${esc(product.id)}" title="Edit with AI" aria-label="Edit with AI">${icon('sparkles')}</button>`:''}
    ${productActionButtons(product, {compact:true,omitReprompt:true,referenceClass:'canvas-reference-action'})}
    ${state.studioId&&product.dramaId?`<button class="product-action" data-studio-pin="${esc(product.id)}" title="Show on project canvas" aria-label="Show on project canvas">${icon('canvas')}</button>`:''}` : '';
  if (product) toolbar.setAttribute('aria-label', product.name + ' · 素材操作');
  positionCanvasProductToolbar();
}

function positionCanvasProductToolbar() {
  const toolbar = $('.canvas-floating-actions');
  if (!toolbar) return;
  const viewport = $('.canvas-viewport');
  const nodes = [...(viewport?.querySelectorAll('.canvas-node.selected') || [])];
  if (!nodes.length || !toolbar.childElementCount) {
    toolbar.hidden = true;
    return;
  }

  const scale = state.canvasScale;
  const minX = Math.min(...nodes.map(node => node.offsetLeft));
  const minY = Math.min(...nodes.map(node => node.offsetTop));
  const left = state.canvasX + minX * scale;
  const top = state.canvasY + minY * scale;
  const width = (Math.max(...nodes.map(node => node.offsetLeft + node.offsetWidth)) - minX) * scale;
  const height = (Math.max(...nodes.map(node => node.offsetTop + node.offsetHeight)) - minY) * scale;
  const visible = left < viewport.clientWidth && left + width > 0
    && top < viewport.clientHeight && top + height > 0;
  toolbar.hidden = !visible;
  if (!visible) return;

  const inset = 6;
  const halfWidth = toolbar.offsetWidth / 2;
  const area=canvasFocusArea();
  const x = Math.max(area.left + halfWidth + inset, Math.min(left + width / 2, viewport.clientWidth - halfWidth - inset));
  let y = Math.max(inset, top - toolbar.offsetHeight - 7);
  for (const heading of $$('.canvas-module h2', viewport)) {
    const module = heading.parentElement;
    const headingX = state.canvasX + (module.offsetLeft + heading.offsetLeft) * scale;
    const headingY = state.canvasY + (module.offsetTop + heading.offsetTop) * scale;
    if (x + halfWidth > headingX && x - halfWidth < headingX + heading.offsetWidth * scale
      && y < headingY + heading.offsetHeight * scale && y + toolbar.offsetHeight > headingY) {
      y = Math.max(inset, headingY - toolbar.offsetHeight - 5);
    }
  }
  toolbar.style.left = x + 'px';
  toolbar.style.top = (y + (state.studioId?viewport.offsetTop:0)) + 'px';
}
function productDocument(a){if(/\.pdf$/i.test(a.file)&&(a.mediaUrl||a.url))return pdfPreviewMarkup(a);if(a.documentBlocks)return `<article class="product-document-paper">${a.documentBlocks.map(([kind,text],i)=>kind==='title'?`<h1 data-doc-block="${i}">${esc(text)}</h1>`:kind==='heading'?`<h2 data-doc-block="${i}">${esc(text)}</h2>`:`<p class="doc-${kind}" data-doc-block="${i}">${esc(text)}</p>`).join('')}</article>`;if(a.text)return `<article class="product-document-paper"><h1>${esc(a.name)}</h1>${a.text.split(/\n\s*\n/).map(t=>`<p>${esc(t)}</p>`).join('')}</article>`;if(/\.pdf$/i.test(a.file)&&a.url)return pdfPreviewMarkup(a);return `<article class="product-document-paper"><h1>${esc(a.name)}</h1><p>${esc(a.previewError||'正在读取文档内容…')}</p><p class="doc-footnote">原文件可通过右上角下载。</p></article>`;}
function productMediaControls(video, editTrigger) {
  return `<div class="product-media-controls" role="group" aria-label="媒体播放控件">
    <div class="product-media-toolbar">
      <button type="button" data-media-play aria-label="播放" title="播放">${icon('play')}</button>
      <span class="product-media-time">00:00 / 00:00</span>
      <span class="product-media-spacer"></span>
      <button type="button" data-media-mute aria-label="静音" title="静音">${icon('volume')}</button>
      <input type="range" data-media-volume min="0" max="1" step=".05" value="1" aria-label="音量">
      ${editTrigger}
      ${video?`<button type="button" data-media-fullscreen aria-label="全屏播放" title="全屏播放">${icon('fit')}</button>`:''}
    </div>
    <input type="range" data-media-seek min="0" max="0" step=".01" value="0" disabled aria-label="素材播放进度">
  </div>`;
}
function productContent(a, editTrigger = '') {
  if (a.kind==='project') return previewArt();
  if (a.kind==='document') return `<div class="product-document-scroll" data-document-quote="${esc(a.name)}">${productDocument(a)}</div>`;
  if (a.kind==='image') return `<img class="asset-preview-image" src="${esc(a.mediaUrl||img(a.id))}" alt="${esc(a.name)}" style="filter:${esc(a.previewFilter||'none')}">`;
  const url = esc(a.mediaUrl||a.url||'');
  if (a.kind==='video') return `<div class="product-video-player" data-media-player>
    <video class="asset-native-media product-video" playsinline preload="metadata" poster="${esc(img(a.id))}" src="${url}" style="filter:${esc(a.previewFilter||'none')}" aria-label="${esc(a.name)} 视频预览"></video>
    ${productMediaControls(true, editTrigger)}</div>`;
  if (a.kind==='audio') return `<div class="product-audio-card" data-media-player>
    <div class="audio-product-icon">${assetTypeIcon('audio')}</div><h2>${esc(a.name)}</h2>
    <p>${esc(a.file)} · ${a.demoStem?'Demo audio':a.origin==='generated'?'AI generated audio':'Source audio'}</p>${waveform()}
    <audio class="asset-native-media product-audio" preload="metadata" src="${url}" aria-label="${esc(a.name)} 音频预览"></audio>
    ${productMediaControls(false, editTrigger)}</div>`;
  return '';
}
function bindProductMediaControls(media) {
  const player = media.closest('[data-media-player]');
  if (!player) return;
  const playButton = $('[data-media-play]',player);
  const muteButton = $('[data-media-mute]',player);
  const volume = $('[data-media-volume]',player);
  const seek = $('[data-media-seek]',player);
  const trim=media.matches('video')?state.assets.find(a=>a.id===state.previewAssetId)?.trim:null;
  const range=()=>{
    const total=Number.isFinite(media.duration)?media.duration:0;
    return trim && trim.start<total && trim.end<=total ? trim : {start:0,end:total};
  };
  const syncTime = () => {
    const {start,end}=range(), total=end-start;
    if(total&&media.currentTime<start) media.currentTime=start;
    if(trim&&total&&media.currentTime>=end&&!media.paused){media.pause();media.currentTime=end;}
    const elapsed=Math.max(0,Math.min(total,media.currentTime-start));
    seek.disabled = !total;
    seek.max = total;
    seek.value = elapsed;
    seek.style.setProperty('--media-progress', `${total ? elapsed/total*100 : 0}%`);
    $('.product-media-time',player).textContent = `${fmt(elapsed+.0001)} / ${fmt(total+.0001)}`;
  };
  const syncPlay = () => {
    const playing = !media.paused && !media.ended;
    playButton.innerHTML = icon(playing?'pause':'play');
    const label = playing?'暂停':'播放';
    playButton.setAttribute('aria-label',label);
    playButton.title = label;
  };
  const syncVolume = () => {
    const silent = media.muted || media.volume===0;
    muteButton.classList.toggle('muted',silent);
    const label = silent?'取消静音':'静音';
    muteButton.setAttribute('aria-label',label);
    muteButton.title = label;
    volume.value = media.volume;
  };
  const toggle = () => {
    if (media.paused || media.ended) {
      const {start,end}=range();
      if(trim&&(media.currentTime<start||media.currentTime>=end-.01)) media.currentTime=start;
      media.play().catch(error=>{if(error.name!=='AbortError')toast('素材暂时无法播放');});
    } else media.pause();
  };
  playButton.addEventListener('click',toggle);
  if (media.matches('video')) media.addEventListener('click',toggle);
  muteButton.addEventListener('click',()=>{
    if (media.volume===0) {media.volume = 1;media.muted = false;}
    else media.muted = !media.muted;
  });
  volume.addEventListener('input',()=>{media.volume = Number(volume.value);media.muted = false;});
  seek.addEventListener('input',()=>{media.currentTime = range().start + Number(seek.value);syncTime();});
  $('[data-media-fullscreen]',player)?.addEventListener('click',async()=>{
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await player.requestFullscreen();
    } catch {toast('当前环境暂不支持全屏播放');}
  });
  for (const event of ['loadedmetadata','durationchange','timeupdate','emptied']) media.addEventListener(event,syncTime);
  for (const event of ['play','pause','ended']) media.addEventListener(event,syncPlay);
  media.addEventListener('volumechange',syncVolume);
  syncTime();syncPlay();syncVolume();
}
function addAssetToChatButton(a, className) {
  return `<button type="button" class="${className}" data-draft-asset="${esc(a.id)}"
    title="Add to reference" aria-label="Add to reference: ${esc(a.name)}">
    ${icon('quote')}
  </button>`;
}
function previewProductActions(a) {
  return productActionButtons(a,{omitReprompt:true});
}
function productPreviewStage() {
  if (!currentWorkspaceAssets().length && typeof emptyPreviewStageMarkup === 'function') {
    return emptyPreviewStageMarkup();
  }
  const a = productAsset();
  const project = a.kind === 'project';
  const editTrigger = previewEditTrigger(a);
  const media = a.kind === 'audio' || a.kind === 'video';
  const viewportControls = !media && (editTrigger || project) ? `<div class="preview-history-controls"
    role="group" aria-label="Preview editing controls">
    ${editTrigger}
    ${project ? `${ib('undo','undo','撤销 (⌘Z)')}${ib('redo','redo','重做 (⌘⇧Z)')}` : ''}
  </div>` : '';
  return `<section class="stage preview-panel product-preview kind-${a.kind}" aria-label="Preview workspace" data-preview-product="${esc(a.id)}">
    <header class="player-header">
      <div class="player-nav">${workspaceAssetsTrigger()}<div class="player-heading" title="${esc(a.name)}">${assetTypeIcon(a.kind)}<h2>${esc(a.name)}</h2></div>
        ${project?`<button type="button" class="icon-btn project-version-trigger" data-action="project-versions"
          title="历史版本" aria-label="历史版本" aria-haspopup="dialog" aria-expanded="false">${icon('history')}</button>`:''}
      </div>
      <div class="stage-actions" aria-label="素材操作">${previewProductActions(a)}</div>
    </header>
    <div class="preview-body">
      ${project ? playerChapters() : ''}
      <div class="player-viewport product-viewport">
        ${productContent(a, media ? editTrigger : '')}
        ${viewportControls}
      </div>
    </div>
    ${project ? previewTimeline() : ''}
  </section>`;
}
function bindProductMedia() {
  bindPdfPreviews();
  $$('.asset-native-media').forEach(media => {
    if (media.dataset.bound) return;
    media.dataset.bound = 'true';
    bindProductMediaControls(media);
    const assetId = state.previewAssetId;
    const level=quickAsset(assetId)?.quickVolume;
    if(Number.isFinite(level))media.volume=level/100;
    media.addEventListener('loadedmetadata', () => {
      const asset = state.assets.find(item => item.id === assetId);
      if (asset && !asset.trim && Number.isFinite(media.duration)) asset.duration = Math.round(media.duration * 10) / 10;
    });
    if (media.matches('audio')) {
      const syncPlayback = () => {
        media.closest('.product-audio-card')?.classList.toggle('playing', !media.paused && !media.ended);
        syncTimelineAudioButtons();
      };
      ['play','pause','ended'].forEach(event => media.addEventListener(event, syncPlayback));
    }
  });
  syncTimelineAudioButtons();
}
async function downloadProduct(a){try{const url=a.mediaUrl||a.url||(a.kind==='image'?img(a.id):null);if(!url){toast('原文件不可用，请重新导入');return;}const response=await fetch(url);if(!response.ok)throw Error('download');const blob=await response.blob();download(a.file,blob);toast('已下载 '+a.file);}catch{toast('下载未完成，请重试或重新导入原文件');}}
function productDB(){return new Promise((resolve,reject)=>{const request=indexedDB.open('omni-ai-library',1);request.onupgradeneeded=()=>request.result.createObjectStore('assets',{keyPath:'id'});request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
async function persistLibraryRecord(record){const db=await productDB();await new Promise((resolve,reject)=>{const tx=db.transaction('assets','readwrite');tx.objectStore('assets').put(record);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();}
async function readLibraryRecords(){const db=await productDB();const records=await new Promise((resolve,reject)=>{const request=db.transaction('assets').objectStore('assets').getAll();request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});db.close();return records;}
async function saveToAILibrary(a){if(state.savedAssetIds.includes(a.id)){showAILibrary();return;}try{const url=a.mediaUrl||a.url||(a.kind==='image'?img(a.id):null),record={...a,savedAt:new Date().toISOString()};if(url?.startsWith('blob:')){record.blob=await(await fetch(url)).blob();delete record.url;delete record.mediaUrl;}await persistLibraryRecord(record);state.savedAssetIds.push(a.id);localStorage.setItem('omni-ai-saved-ids',JSON.stringify(state.savedAssetIds));refreshProductActions();toast('已保存至 AI 资产库');}catch{toast('无法保存，请检查浏览器的本地存储空间');}}
function refreshProductActions(){const bar=$('.preview-panel .stage-actions');if(bar)bar.innerHTML=previewProductActions(productAsset());refreshCanvasProductToolbar();}
async function showAILibrary(){try{const records=await readLibraryRecords();modal(`<h2>AI 资产库</h2><p>已保存的素材可在此重新打开。此演示的资产库保存在当前浏览器中。</p><div class="ai-library-list">${records.length?records.map(a=>`<button data-library-product="${esc(a.id)}">${assetTypeIcon(a.kind)}<span><strong>${esc(a.name)}</strong><small>${productKindLabel(a)} · ${esc(a.file)}</small></span>${icon('right')}</button>`).join(''):'<div class="assets-empty">尚未保存素材</div>'}</div>`);state.libraryRecords=records;}catch{toast('暂时无法读取资产库');}}
async function openLibraryProduct(id){let a=state.assets.find(x=>x.id===id);if(!a){const record=state.libraryRecords?.find(x=>x.id===id);if(!record)return;const {blob,...metadata}=record;a={...metadata};if(blob)a.url=URL.createObjectURL(blob);addWorkspaceAsset(a);}closeModal();openProductPreview(a.id);}
function canvasRepromptForm(asset) {
  return `<form id="reprompt-form" data-source-asset="${esc(asset.id)}" hidden>
    <div class="canvas-reprompt-title">Reprompt</div>
    ${inlineEditPrompt({id:'reprompt-text',label:'Reprompt',sendLabel:'Generate new version',value:asset.prompt||'',
      placeholder:'Describe the new version…',maxLength:3000,showVoice:false})}
    ${asset.model?`<div class="canvas-reprompt-model">${esc(asset.model)}</div>`:repromptModelChoice(asset)}
  </form>`;
}
function repromptProduct(a) {
  if (!productCapabilities(a).includes('reprompt')) return;
  if (currentChatRun()?.repromptSourceId===a.id) {
    toast('该素材的新版本正在生成中');
    return;
  }
  clearQuickSelection();
  const node = state.view==='canvas' && $(`.canvas-world [data-node="${CSS.escape(a.id)}"]`);
  if (node) {
    focusCanvasNode(node,false);
    switchCanvasAssetEditor('reprompt');
    return;
  }
  modal(`<h2>Reprompt</h2><p>基于原素材的提示词创建新版本，保留原产物。</p>
    <div class="reprompt-source">${icon(a.kind)}<span>${esc(a.name)}</span><small>${esc(a.model||'模型信息不可用')}</small></div>
    <form id="reprompt-form" data-source-asset="${esc(a.id)}">
      <label for="reprompt-text">Prompt</label><textarea id="reprompt-text" rows="3" required maxlength="3000">${esc(a.prompt||'')}</textarea>
      ${a.model?'':repromptModelChoice(a)}
      <p class="reprompt-note">交互演示：创建新版本，不调用真实生成服务。</p>
      <div class="modal-actions"><button type="button" data-action="close-modal">Cancel</button>
        <button class="primary" type="submit">Generate new version</button></div>
    </form>`);
}
function submitProductReprompt(form) {
  const source=quickAsset(form.dataset.sourceAsset);
  const prompt=$('#reprompt-text',form).value.trim();
  if(!source||!prompt) return;
  if(currentChatRun()) {toast('上一条指令处理中');return;}
  const model=$('#reprompt-model',form)?.value || aModelForReprompt(source);
  const requestedDuration=Number($('#reprompt-duration',form)?.value||source.duration||4);
  const sourceId=source.id,lineageId=source.lineageId||sourceId;
  const messages=state.messages;
  const fromCanvas=form.closest('.canvas-asset-editor');
  if(fromCanvas) {
    dismissCanvasAssetEditor();
    state.chatCollapsed=false;
  }
  closeModal();
  chatMessage('Reprompt: '+prompt,()=>{
    const original=quickAsset(sourceId)||source;
    const version=Math.max(original.version||1,...state.assets.filter(a=>(a.lineageId||a.id)===lineageId).map(a=>a.version||1))+1;
    const id='generated-'+crypto.randomUUID();
    const next={...original,id,lineageId,parentAssetId:sourceId,
      name:original.name.replace(/ · V\d+$/,'')+' · V'+version,
      file:original.file.replace(/(?:-v\d+)?(\.[^.]+)$/,'-v'+version+'$1'),
      origin:'generated',version,prompt,requestedDuration,model,
      previewFilter:/warm|暖/i.test(prompt)?'sepia(.2) saturate(1.15)':/monochrome|黑白/i.test(prompt)?'grayscale(1)':'none'};
    addWorkspaceAsset(next);
    if(state.page==='workspace'&&state.messages===messages) {
      if(fromCanvas&&state.view==='canvas'&&state.selected===sourceId) state.selected=id;
      if(state.view==='preview'&&state.previewAssetId===sourceId) state.selected=state.previewAssetId=id;
    }
    return {response:'新版本已生成，可对比、下载或保存到 AI 资产库。原素材已保留。',
      notice:'Reprompt · V'+version+' · '+model+' · 演示产物',artifactId:id,preserveCanvasZoom:!!fromCanvas};
  },[captureAssetReference(sourceId)],'edit',{repromptSourceId:sourceId});
}
function artifactProductCard(id, compact = false, provenance = '') {
  const a = state.assets.find(item => item.id === id);
  if (!a) return '';
  const thumb = ['project','video','image'].includes(a.kind)
    ? `<img src="${esc(img(a.id))}" alt="">`
    : assetTypeIcon(a.kind);
  const metadata = productKindLabel(a) + (a.duration ? ' · '+a.duration+'s' : '');
  return `<article class="artifact-product-card ${compact?'compact':''}" data-artifact-product="${esc(a.id)}">
    <button class="artifact-open-main" data-open-artifact="${esc(a.id)}" aria-label="${state.view==='canvas'?'在画布中定位':state.view==='timeline'?'在素材库中定位':'打开'} ${esc(a.name)}">
      <span class="artifact-thumb" data-asset-kind="${a.kind}">${thumb}${['project','video','image'].includes(a.kind)?`<i class="asset-thumb-badge">${assetTypeIcon(a.kind)}</i>`:''}</span>
      <span class="artifact-copy"><strong>${esc(a.name)}</strong><small>${metadata}</small>${provenance ? `<span class="artifact-provenance">${esc(provenance)}</span>` : ''}</span>
    </button>
    <div class="artifact-operations">
      ${addAssetToChatButton(a, 'artifact-reference')}
      <button type="button" class="artifact-more" data-artifact-operations="${esc(a.id)}" aria-haspopup="menu"
        title="打开方式和产物操作" aria-label="${esc(a.name)} 产物操作">${icon('more')}</button>
    </div>
  </article>`;
}
function artifactActionsMenu(anchor, id) {
  const a = asset(id);
  const views = [['preview','Preview','preview'], ['canvas','Canvas','canvas']];
  if (a.kind === 'project') views.push(['timeline','Timeline','scissors']);
  state.referenceContextTarget = {kind:'asset', id, anchor};
  popover(anchor, [
    ...views.map(([view, name, icon]) => ({value:'artifact:'+view+':'+id, label:'在 '+name+' 中打开', icon})),
    ...(a.dramaId?[{value:'studio-transfer:'+id,label:'Edit in Short Drama Studio',icon:'canvas'}]:[]),
    {separator:true},
    {value:'reference-context-target', label:'Edit with AI', icon:'sparkles'},
    ...productMenuItems(a)
  ], a.name);
}
function timelineSpan() {
  const audioDuration = state.audioClips.reduce((sum, clip) => sum + clip.duration, 0);
  return Math.max(20, Math.ceil(Math.max(duration(), audioDuration) / 5) * 5);
}

function timelineAssetControls(a) {
  const label = '添加 ' + a.name + ' 至轨道';
  const add = productCapabilities(a).includes('add-track') ? `
    <button type="button" class="timeline-asset-insert" data-timeline-insert="${esc(a.id)}"
      title="${esc(label)}" aria-label="${esc(label)}">${icon('plus')}</button>` : '';
  if (a.kind !== 'audio' || !(a.mediaUrl || a.url)) return add;
  const playing = timelineAudioPlaying(a.id);
  const playLabel = (playing ? '暂停 ' : '播放 ') + a.name;
  return `${add}<button type="button" class="timeline-asset-audition" data-timeline-audio="${esc(a.id)}"
    title="${esc(playLabel)}" aria-label="${esc(playLabel)}" data-playing="${playing}">
    ${icon('audio','audition-wave')}${icon('play','audition-play')}${icon('pause','audition-pause')}
  </button>`;
}

function timelineAudioPlaying(id) {
  const audio = $('.timeline-product-player .product-audio');
  return Boolean(state.previewAssetId === id && audio && !audio.paused && !audio.ended);
}

function syncTimelineAudioButtons() {
  $$('[data-timeline-audio]').forEach(button => {
    const id = button.dataset.timelineAudio;
    const playing = timelineAudioPlaying(id);
    const label = (playing ? '暂停 ' : '播放 ') + asset(id).name;
    button.dataset.playing = String(playing);
    button.title = label;
    button.setAttribute('aria-label', label);
  });
}

function toggleTimelineAudio(id) {
  if (state.previewAssetId !== id) selectAsset(id);
  const audio = $('.timeline-product-player .product-audio');
  if (!audio) return;
  if (audio.paused || audio.ended) {
    audio.play().catch(error => {
      if (error.name !== 'AbortError') toast('音频暂时无法播放');
    });
  } else {
    audio.pause();
  }
}

function insertTimelineAsset(button) {
  const id = button.dataset.timelineInsert;
  const item = state.assets.find(a => a.id === id);
  if (!item || !productCapabilities(item).includes('add-track')) return;
  const scrollTop = $('.library-assets .asset-grid').scrollTop;
  const restoreFocus = button.matches(':focus-visible');
  if(!item.dramaId||!insertStudioIntoDraft(item))addTrack(id, item.kind === 'audio' ? 'a2' : 'v1', {appendProject:true});
  $('.library-assets .asset-grid').scrollTop = scrollTop;
  if (restoreFocus) $(`[data-timeline-insert="${CSS.escape(id)}"]`)?.focus({preventScroll:true});
}
function timelineProductPlayer(){
  if (!currentWorkspaceAssets().length) {
    return `<section class="player-panel panel timeline-product-player"><header class="small-panel-heading"><span>Previewing — empty project</span></header><div class="timeline-player-body standalone-product"><div class="timeline-empty-player">${icon('scissors')}<span>时间线为空 · 导入素材或与右侧 Omni Agent 对话生成分镜</span></div></div><footer class="timeline-player-footer"><div class="time-display">00:00:00 <span>/ 00:00:00</span></div><span class="timeline-fit-badge">Fit · 3:4</span></footer></section>`;
  }
  const a=productAsset(),project=a.kind==='project',editTrigger=previewEditTrigger(a),media=['audio','video'].includes(a.kind);return `<section class="player-panel panel timeline-product-player"><header class="small-panel-heading"><span>Previewing — ${project?'project':a.kind==='document'?'document':a.kind}</span>${ib('controls','product-action-menu','素材操作')}</header><div class="timeline-player-body ${project?'':'standalone-product'}">${productContent(a,media?editTrigger:'')}${!media&&editTrigger?`<div class="preview-history-controls" role="group" aria-label="Player editing controls">${editTrigger}</div>`:''}</div><footer class="timeline-player-footer">${project?`<div class="time-display">${fmt(state.time,true)} <span>/ ${fmt(duration(),true)}</span></div>${ib(state.playing?'pause':'play','play','播放 / 暂停')}<span class="timeline-fit-badge">Fit · 3:4</span>`:`<span class="timeline-asset-name">${esc(a.name)}</span><small>${productKindLabel(a)}</small>`}</footer></section>`;
}
function productInspector(){
  if (!currentWorkspaceAssets().length) {
    const proj = typeof getActiveProject === 'function' ? getActiveProject() : null;
    return `<section class="inspector panel"><header class="small-panel-heading">Details</header><div class="inspector-content"><div class="inspector-row"><span>Project</span><strong>${esc(proj?.name || '空白项目')}</strong></div><div class="inspector-row"><span>Assets</span><strong>0</strong></div><div class="inspector-row"><span>Clips</span><strong>0</strong></div></div><footer class="inspector-footer">Empty project workspace</footer></section>`;
  }
  const a=productAsset(),shot=state.shots[state.shotIndex],clip=state.inspectorSelected;const rows=clip?[['Name',shot?.name||a.name],['Asset',asset(shot?.asset).name],['Duration',(shot?.duration||0)+'s'],['Position',fmt(shotStart(state.shotIndex),true)],['Resolution','1080 × 1440']]:[['Name',a.name],['Path','Workspace / '+a.file],['Color space',['document','audio'].includes(a.kind)?'—':'Rec. 709 SDR'],['Floating-point','Turned off'],['Imported media',a.origin==='source'?'Stay in original location':'Generated in workspace'],['Arrange layers','Turned on'],['Proxy','Turned off'],['Aspect ratio',a.kind==='document'||a.kind==='audio'?'—':'Original'],['Resolution',a.kind==='document'||a.kind==='audio'?'—':'Adapted'],['Frame rate',a.kind==='project'||a.kind==='video'?'24.00fps':'—']];return `<section class="inspector panel"><header class="small-panel-heading">Details</header><div class="inspector-content">${rows.map(([key,value],i)=>`<div class="inspector-row ${i===7?'inspector-section-start':''}"><span>${key}</span><strong>${esc(value)}</strong></div>`).join('')}${clip?`<div class="inspector-field"><label>Scale <span id="scale-value">${shot?.scale||100}%</span></label><input type="range" id="clip-scale" min="80" max="150" value="${shot?.scale||100}" aria-label="画面缩放"></div><div class="inspector-field"><label>Volume <span id="volume-value">${shot?.volume??80}%</span></label><input type="range" id="clip-volume" min="0" max="100" value="${shot?.volume??80}" aria-label="片段音量"></div>`:''}</div><footer class="inspector-footer">${clip?'Selected clip':'Project / asset information'}</footer></section>`;
}
function timelineStudio(){return `<div class="timeline-visuals">${libraryPanel()}${timelineProductPlayer()}</div>${productInspector()}${multiTimeline()}`;}
async function extractDocxText(file){const buffer=await file.arrayBuffer(),data=new DataView(buffer),bytes=new Uint8Array(buffer);let eocd=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--){if(data.getUint32(i,true)===0x06054b50){eocd=i;break;}}if(eocd<0)throw Error('Invalid DOCX');let cursor=data.getUint32(eocd+16,true);const count=data.getUint16(eocd+10,true);for(let i=0;i<count;i++){if(data.getUint32(cursor,true)!==0x02014b50)break;const method=data.getUint16(cursor+10,true),size=data.getUint32(cursor+20,true),nameLength=data.getUint16(cursor+28,true),extraLength=data.getUint16(cursor+30,true),commentLength=data.getUint16(cursor+32,true),offset=data.getUint32(cursor+42,true),name=new TextDecoder().decode(bytes.slice(cursor+46,cursor+46+nameLength));if(name==='word/document.xml'){const start=offset+30+data.getUint16(offset+26,true)+data.getUint16(offset+28,true);let content=bytes.slice(start,start+size);if(method===8){const stream=new Blob([content]).stream().pipeThrough(new DecompressionStream('deflate-raw'));content=new Uint8Array(await new Response(stream).arrayBuffer());}else if(method!==0)throw Error('Unsupported ZIP');const xml=new DOMParser().parseFromString(new TextDecoder().decode(content),'application/xml');return [...xml.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].map(t=>t.textContent).join('')).filter(Boolean).join('\n\n');}cursor+=46+nameLength+extraLength+commentLength;}throw Error('Document content not found');}
function refreshProductPreview(){if(state.view==='preview'){const stage=$('.preview-panel');if(stage)stage.outerHTML=productPreviewStage();bindProductMedia();updatePlayhead();syncQuickWorkspace();syncObjectSelection();}}
function restoreProductProjects() {
  try {
    const saved = JSON.parse(localStorage.getItem('omni-agent-demo-v1') || 'null');
    if (!saved) return;
    for (const [id,time] of Object.entries(saved.assetUpdateTimes || {})) {
      if (Number.isFinite(time)) markAssetUpdated(id,time);
    }
    for(const a of state.assets) {
      const edit=saved.quickAssetEdits?.[a.id];
      if(!edit)continue;
      if(['none',...Object.values(previewColorLooks),...['Warm','Monochrome','Bright','Dark','Blur'].map(quickFilter)].includes(edit.previewFilter))a.previewFilter=edit.previewFilter;
      if(edit.colorLook==='Original'||Object.hasOwn(previewColorLooks,edit.colorLook))a.colorLook=edit.colorLook;
      if(a.kind==='video'&&Number.isFinite(edit.trim?.start)&&Number.isFinite(edit.trim.end)&&edit.trim.start>=0&&edit.trim.end>edit.trim.start){
        a.trim=edit.trim;a.duration=Math.round((a.trim.end-a.trim.start)*100)/100;
      }
      if(Number.isFinite(edit.quickVolume)&&edit.quickVolume>=0&&edit.quickVolume<=100)a.quickVolume=edit.quickVolume;
      if(Array.isArray(edit.quickRegions))a.quickRegions=edit.quickRegions.filter(r=>r&&['x','y','w','h','frame'].every(k=>Number.isFinite(r[k]))).slice(-100);
      if(a.id==='treatment'&&Array.isArray(edit.documentBlocks)&&edit.documentBlocks.every(b=>Array.isArray(b)&&typeof b[0]==='string'&&typeof b[1]==='string'&&/^[a-z]+$/.test(b[0])))a.documentBlocks=edit.documentBlocks;
    }
    for (const a of state.assets.filter(item => item.kind === 'project')) {
      const shots = saved.projectSnapshots?.[a.id];
      if (Array.isArray(shots) && shots.length && shots.every(s => state.assets.some(x => x.id === s.asset) && s.duration>0 && s.duration<=60)) {
        a.shots = shots;
        a.duration = shots.reduce((total,shot)=>total+shot.duration,0);
      }
      if (saved.projectSettings?.[a.id]) a.projectSettings = saved.projectSettings[a.id];
      const versions = saved.projectVersions?.[a.id];
      if (Array.isArray(versions)) {
        state.projectVersions[a.id] = versions.filter(entry => Number.isInteger(entry?.number) &&
          Number.isFinite(entry.date) && Array.isArray(entry.draft?.shots)).slice(-30);
      }
    }
    const active = state.assets.find(a => a.id === saved.activeProjectId && a.kind === 'project');
    if (active) {
      state.activeProjectId = active.id;
      if (active.shots?.length) state.shots = structuredClone(active.shots);
      applyProductSettings(active);
      state.previewAssetId = active.id;
      state.selected = active.id;
    }
  } catch {}
}
function changeTimelineZoom(value){state.timelineZoom=Math.max(1,Math.min(3,value));const content=$('.tracks-content'),ruler=$('.multi-ruler'),input=$('#timeline-zoom');if(content)content.style.width=state.timelineZoom*100+'%';if(ruler)ruler.style.width=`calc(${state.timelineZoom*100}% - 72px)`;if(input)input.value=state.timelineZoom;const out=$('[data-action="timeline-zoom-out"]');if(out)out.disabled=state.timelineZoom<=1;updatePlayhead();}
function libraryVisibleProducts(filter = state.filter) {
  let items = filteredAssets(filter);
  if (state.libraryFolder === 'Yours') items = items.filter(asset => asset.origin === 'source');
  if (state.libraryFolder === 'Generate') items = items.filter(asset => asset.origin === 'generated');
  if (state.libraryFolder === 'Spaces') items = items.filter(asset => asset.kind === 'project');
  if (state.libraryFolder === 'Library') items = items.filter(asset => state.savedAssetIds.includes(asset.id));
  return items;
}

function libraryDirectoryContents(entries) {
  const trail = [];
  for (const id of state.libraryAssetPath) {
    const match = entries.find(entry => entry.folder?.id === id)?.folder;
    if (!match) break;
    trail.push(match);
    entries = match.entries;
  }
  return {entries, trail};
}

function libraryFolderCard(folder, list) {
  if (list) return `<button type="button" class="asset-folder-row" data-library-directory="${esc(folder.id)}"
    aria-label="打开文件夹 ${esc(folder.name)}" title="${esc(folder.name)} · ${folder.count} 项">
    ${icon('chevron','asset-folder-chevron')}${assetTypeIcon('folder',null,'asset-folder-icon')}
    <span>${esc(folder.name)}</span><small>${folder.count}</small>
  </button>`;
  return `<button type="button" class="asset-item library-folder-card" data-library-directory="${esc(folder.id)}"
    aria-label="打开文件夹 ${esc(folder.name)}" title="${esc(folder.name)} · ${folder.count} 项">
    <div class="asset-thumb">${assetTypeIcon('folder')}<span class="asset-kind">${folder.count}</span></div>
    <div class="asset-name">${esc(folder.name)}</div>
  </button>`;
}

function libraryMediaGrid() {
  const all = workspaceAssetEntries(libraryVisibleProducts('all'),{studioStructure:state.libraryFolder==='Assets'});
  const {trail} = libraryDirectoryContents(all);
  state.libraryAssetPath=trail.map(folder=>folder.id);
  const filtered = state.filter === 'all' ? all : workspaceAssetEntries(libraryVisibleProducts());
  const visible = libraryDirectoryContents(filtered);
  const entries = visible.trail.length === trail.length ? visible.entries : [];
  const list = assetsLayout() === 'list';
  return `<div class="library-assets">
    <div class="panel-header">
      <h2>${state.libraryFolder==='Library'?'AI library':'All'}</h2>
      ${assetsToolbar()}
    </div>
    ${trail.length ? `<nav class="library-breadcrumb" aria-label="文件夹路径">
      <button type="button" data-library-directory="" data-library-up aria-label="返回上一级">${icon('left')}</button>
      ${trail.map((folder,index) => index === trail.length - 1
        ? `<span title="${esc(folder.name)}" aria-current="location">${esc(folder.name)}</span>`
        : `<button type="button" data-library-directory="${esc(folder.id)}" title="${esc(folder.name)}">${esc(folder.name)}</button>${icon('right')}`).join('')}
    </nav>` : ''}
    <div class="asset-grid ${list ? 'list-view' : 'grid-view'}">
      ${entries.map(({folder, asset}) => folder ? libraryFolderCard(folder, list)
        : list ? assetListRow(asset)
          : `<div class="timeline-asset-card">${assetHTML(asset)}${timelineAssetControls(asset)}
            ${addAssetToChatButton(asset, 'asset-row-reference')}</div>`).join('')}
      ${entries.length ? '' : '<div class="empty-library">没有可显示的素材</div>'}
    </div>
  </div>`;
}

function productLibraryPanel() {
  const tabs = [
    ['Media','play'], ['Audio','audio'], ['Text','text'], ['Stickers','sticker'],
    ['Effects','star'], ['Transitions','scissors'], ['Captions','doc'],
    ['Filters','canvas'], ['Adjustment','controls']
  ];
  let content;
  if (state.libraryTab === 'Media') {
    content = libraryMediaGrid();
  } else if (state.libraryTab === 'Filters') {
    content = `<div class="preset-grid">${['Cinematic','Warm','Monochrome','Dreamy'].map(preset =>
      `<button data-preset="${preset}"><div class="library-preset">${icon('sparkles')}</div><small>${preset}</small></button>`
    ).join('')}</div>`;
  } else if (state.libraryTab === 'Adjustment') {
    const adjustments = [['brightness','Brightness'], ['contrast','Contrast'], ['saturate','Saturation']];
    content = `<div class="timeline-adjustments"><h3>Project adjustment</h3>
      ${adjustments.map(([key,label]) => `<label>${label}<input type="range" data-color-adjust="${key}"
        min="50" max="150" value="${Math.round((state.colorAdjustments?.[key]||1)*100)}" aria-label="${label}"></label>`).join('')}
      <button data-action="reset-adjustments">Reset</button>
    </div>`;
  } else {
    content = libraryPresets();
  }
  return `<section class="library-panel panel">
    <nav class="library-tabs" aria-label="素材类别">
      ${tabs.map(([label,glyph]) => `<button class="${state.libraryTab===label?'active':''}" data-library-tab="${label}" title="${label}">
        ${icon(glyph)}<span>${label}</span></button>`).join('')}
    </nav>
    <div class="library-content">
      <nav class="library-nav">
        ${['Import','Yours','Generate','Spaces','Library','Assets'].map(label =>
          `<button class="${state.libraryFolder===label?'active':''}" data-library-folder="${label}">
            <span>${label}</span>${label!=='Assets'?icon('chevron'):''}${label==='Generate'?'<small>AI</small>':''}
          </button>`).join('')}
      </nav>
      ${state.libraryTab === 'Media' ? content : `<div class="library-assets">${content}</div>`}
    </div>
  </section>`;
}

function projectExportFilename(extension){const base=asset(state.activeProjectId||'project').name.replace(/[\\/:*?"<>|]/g,'-').trim()||'Omni-project';return base+'.'+extension;}
