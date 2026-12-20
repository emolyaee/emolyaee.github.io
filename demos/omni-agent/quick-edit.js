/* Quick Edit uses stable target references, independent of the player's browse selection. */
const quickEdit = {view:null, project:null, targets:[], refs:[], drag:null, anchor:null, composing:false};
let dismissedCanvasEditor;
const quickFrame = t => Math.floor((t + 0.00001) * 24);
const quickKey = ref => ref.target==='region'?ref.id:[ref.target,ref.projectId,ref.targetId,ref.track].join(':');
const sameQuickFrame = (a,b) => ['assetId','nodeId','previewId','shotId','frame'].every(key=>a[key]===b[key]);
const quickRegionLabel = (ref,caption) => ref.element==='caption'
  ? `选区 ${ref.regionNumber} · 字幕 · ${caption}`
  : `选区 ${ref.regionNumber}${ref.assetKind==='image'?'':' · '+referenceTime(ref.time)}`;
const quickAsset = id => state.assets.find(a=>a.id===id);
const quickClipSelector = '[data-seek-shot],[data-shot],[data-track-shot],[data-overlay],[data-quick-text]';
const quickSurface = '.product-viewport,.timeline-player-body';
const quickControls = 'button:not(.chapter-entry):not(.simple-clip),input,textarea,select,.product-media-controls,.preview-history-controls,[data-trim],.pdf-document-toolbar';
const quickVisual = '.preview-image,.asset-preview-image,.product-video,.canvas-node.image > img,.canvas-node.video > img';

function quickEditUnavailable() {
  if (state.view==='timeline' && ![state.shots,state.overlayClips,state.audioClips,state.textClips].some(a=>a.length)) return '时间线没有片段';
  if (state.view==='canvas' && !state.assets.length && !state.textClips.length) return '画布没有素材';
  if (state.view==='preview' && !quickAsset(state.previewAssetId)) return '请先打开一个素材';
  return '';
}
// A local editing session belongs to one object, never to the whole workspace.
function quickActive() {
  return state.page==='workspace' && isOmniAgentRoute() && quickEdit.targets.length>0
    && (!isCanvasAssetEditor() || $('.canvas-asset-editor').dataset.mode==='edit');
}
function quickClipMatchesPlayer() {
  const [ref]=quickEdit.targets;
  return quickEdit.trigger==='clip' && quickEdit.targets.length===1
    && ref.target==='shot' && (ref.track||'v1')==='v1'
    && productAsset().kind==='project' && ref.projectId===state.previewAssetId
    && ref.targetId===currentShot()?.id;
}
function syncQuickButtons() {
  $$('.quick-region-source').forEach(el=>el.classList.remove('quick-region-source'));
  if(quickActive() && (['surface','region','canvas-selection'].includes(quickEdit.trigger) || quickClipMatchesPlayer())) {
    for(const ref of quickEdit.targets) quickRegionSource(ref)?.classList.add('quick-region-source');
  }
  const player=$('.timeline-player-body'),active=!!player?.querySelector('.quick-region-source');
  $('.timeline-ai-edit-trigger')?.setAttribute('aria-pressed',String(active));
  let hint=player?.querySelector('.quick-draw-hint');
  if(active && !hint) {
    hint=document.createElement('span');hint.className='quick-draw-hint';hint.setAttribute('role','status');
    hint.textContent='Drag to select an area · Esc to exit';player.append(hint);
  }
  if(hint) hint.hidden=!active || quickEdit.trigger==='region';
}
function clearQuickSelection({canvas = false}={}) {
  quickEdit.targets=[];quickEdit.refs=[];quickEdit.anchor=null;quickEdit.trigger=null;quickMentionResults=[];
  quickEdit.drag?.box.remove();quickEdit.drag=null;
  const editorRoot=$('#quick-edit-root');
  editorRoot?.classList.remove('adding-region');
  editorRoot?.replaceChildren();
  $('#quick-region-root')?.replaceChildren();
  if(canvas && state.view==='canvas') selectCanvasNodes([]);
  syncQuickButtons();syncQuickSelection();
}
function syncQuickWorkspace() {
  const inProject=state.page==='workspace' && isOmniAgentRoute();
  if(!inProject || state.view!=='canvas') dismissedCanvasEditor=undefined;
  if(!inProject) {
    clearQuickSelection();
  } else if(quickEdit.view!==state.view || quickEdit.project!==state.activeProjectId) clearQuickSelection();
  else if (quickEdit.targets.some(ref=>!quickReferenceExists(ref) || (ref.previewId && ref.previewId!==state.previewAssetId))) clearQuickSelection();
  quickEdit.view=inProject?state.view:null;
  quickEdit.project=inProject?state.activeProjectId:null;
  syncCanvasAssetEditor();
  syncQuickButtons();
  syncQuickSelection();
  syncQuickInput();
  renderQuickVisualEffects();
  positionQuickInput();
}
function quickTipSeen(key){try{const seen=localStorage.getItem(key);if(!seen)localStorage.setItem(key,'1');return !!seen;}catch{return false;}}
function quickAssetRef(id) {
  const a=quickAsset(id);
  if(!a) return null;
  return {...captureAssetReference(id),label:a.name,role:'edit',quick:true,version:a.updatedAt||0,
    projectId:a.kind==='project'?a.id:undefined};
}
function quickTrackList(track) {
  return {v1:state.shots,a1:state.shots,v2:state.overlayClips,a2:state.audioClips,text:state.textClips}[track];
}
function quickTrackRef(track,index) {
  const list=quickTrackList(track), clip=list?.[index];
  if(!clip) return null;
  if (track==='v1') {
    const ref=captureShotReference(clip.id);
    const title=quickAsset(clip.asset)?.name || ref.name;
    return {...ref,name:title,label:`${title} · ${referenceTime(ref.from)}–${referenceTime(ref.to)}`,quick:true,track,
      version:quickAsset(state.activeProjectId)?.updatedAt||0};
  }
  const a=quickAsset(clip.asset);
  const id=clip.id || `${clip.asset}:${index}`;
  const from=list.slice(0,index).reduce((sum,item)=>sum+(item.duration||0),0);
  const duration=clip.duration||0;
  return {id:'quick-'+crypto.randomUUID(),target:'clip',targetId:id,track,index,quick:true,
    projectId:state.activeProjectId,assetId:clip.asset,assetKind:track==='text'?'text':track.startsWith('a')?'audio':a?.kind||'video',
    label:track==='text'?clip.text:(clip.name||a?.name||'片段')+(track==='a1'?' · 音频':''),
    from,to:from+duration,version:quickAsset(state.activeProjectId)?.updatedAt||0,role:'edit'};
}
function quickStoryboardRef(node, shotEl) {
  const a=quickAsset(node.dataset.node), i=+shotEl.dataset.canvasShot;
  if(!a) return null;
  const shots=a.id===state.activeProjectId?state.shots:a.shots||[];
  const shot=shots[i];
  if(!shot) return null;
  const from=shots.slice(0,i).reduce((sum,s)=>sum+s.duration,0);
  return {id:'quick-'+crypto.randomUUID(),target:'shot',targetId:shot.id,projectId:a.id,version:a.updatedAt||0,
    assetId:shot.asset,assetKind:'video',label:shot.name,from,to:from+shot.duration,shotNumber:i+1,
    nodeId:a.id,role:'edit',quick:true};
}
function quickNodeRef(node) {
  const id=node.dataset.node;
  if (node.classList.contains('text-node')) {
    const ref=quickTrackRef('text',state.textClips.findIndex(t=>t.id===id));
    return ref && {...ref,nodeId:id};
  }
  const ref=quickAssetRef(id);
  return ref && {...ref,nodeId:id};
}
function quickElementRef(el) {
  if(el.matches('[data-quick-text]')) return quickTrackRef('text',+el.dataset.quickText);
  if(el.matches('[data-overlay]')) return quickTrackRef('v2',+el.dataset.overlay);
  const track=el.closest('[data-track]')?.dataset.track||'v1';
  const index=+(el.dataset.trackShot??el.dataset.seekShot??el.dataset.shot);
  return quickTrackRef(track,index);
}
function quickResolveClip(ref) {
  if(ref.projectId!==state.activeProjectId) return null;
  const list=quickTrackList(ref.track);
  if(!list) return null;
  return list.find(c=>c.id===ref.targetId) || (list[ref.index]?.asset && `${list[ref.index].asset}:${ref.index}`===ref.targetId ? list[ref.index] : null);
}
function quickReferenceExists(ref) {
  if(ref.target==='asset') return !!quickAsset(ref.targetId);
  if(ref.target==='clip') return !!quickResolveClip(ref);
  if(ref.target==='shot') return !!quickFindShot(ref);
  if(ref.target==='quote') return ref.nodeId ? state.textClips.some(t=>t.id===ref.nodeId) : !!quickAsset(ref.assetId);
  if(ref.target==='region') return !!quickAsset(ref.assetId) && (!ref.shotId || state.shots.some(s=>s.id===ref.shotId));
  return false;
}
function quickFindShot(ref) {
  return (ref.projectId===state.activeProjectId ? state.shots : quickAsset(ref.projectId)?.shots)?.find(s=>s.id===ref.targetId);
}
function syncQuickSelection() {
  const active=quickActive();
  setEditTextHighlight('quick-edit-text',active&&quickEdit.trigger==='text'?quickEdit.anchor?.range:null);
  const workspace=$('.workspace');
  if(!workspace) return;
  const pending=currentChatRun()?.quickTargets||[];
  const highlightTargets=isCanvasAssetEditor() ? $('.canvas-asset-editor').dataset.mode==='edit' : active;
  const selected=highlightTargets?quickEdit.targets:[];
  const clipMatch=(el,ref)=>{
    const track=el.matches('[data-quick-text]')?'text':el.closest('[data-track]')?.dataset.track||'v1';
    if((ref.track||'v1')!==track || ref.projectId!==state.activeProjectId) return false;
    const i=+(el.dataset.trackShot??el.dataset.seekShot??el.dataset.shot??el.dataset.overlay??el.dataset.quickText);
    const clip=quickTrackList(ref.track||'v1')?.[i];
    return !!clip && (clip.id||`${clip.asset}:${i}`)===ref.targetId;
  };
  const matches=(el,ref)=>{
    const node=el.closest('[data-node]');
    if(el.matches('[data-canvas-shot]')) {
      if(ref.target!=='shot' || node?.dataset.node!==ref.projectId) return false;
      const a=quickAsset(ref.projectId);
      return (a?.id===state.activeProjectId?state.shots:a?.shots)?.[+el.dataset.canvasShot]?.id===ref.targetId;
    }
    if(node) return !['region','quote'].includes(ref.target) && (ref.target!=='shot'||!ref.nodeId) && (ref.nodeId||ref.assetId)===node.dataset.node;
    if(el.matches('.library-assets [data-asset]')) return ref.target==='asset'&&el.dataset.asset===ref.targetId;
    if(el.matches(quickClipSelector)) return ['shot','clip'].includes(ref.target)&&clipMatch(el,ref);
    return ref.view===state.view && ref.previewId===state.previewAssetId && ['asset','shot'].includes(ref.target);
  };
  for(const el of workspace.querySelectorAll(`[data-node],[data-canvas-shot],.library-assets [data-asset],${quickClipSelector},${quickSurface}`)){
    el.classList.toggle('quick-selected',selected.some(ref=>matches(el,ref)));
    el.classList.toggle('reference-source-active',active&&quickEdit.refs.some(ref=>matches(el,ref)));
    el.classList.toggle('quick-pending',pending.some(ref=>matches(el,ref)));
  }
}
function isCanvasAssetEditor() {
  return quickEdit.trigger==='canvas-selection' && !!$('.canvas-asset-editor');
}
function defaultCanvasEditorMode(ref) {
  const a=ref&&quickAsset(ref.assetId);
  return a && productCapabilities(a).includes('reprompt') ? 'reprompt' : null;
}
function syncCanvasAssetEditor({reopen=false,mode=null,focus=false}={}) {
  if(state.page!=='workspace'||state.view!=='canvas'||!isOmniAgentRoute()) return;
  const ids=canvasSelection();
  const id=ids.length===1?ids[0]:undefined;
  if(reopen||dismissedCanvasEditor!==id) dismissedCanvasEditor=undefined;
  if(quickEdit.targets.some(ref=>ref.nodeId && ref.nodeId!==id)) clearQuickSelection();
  if(!id||dismissedCanvasEditor===id) return;
  const node=$('.canvas-world [data-node="'+CSS.escape(id)+'"]');
  const ref=node&&quickNodeRef(node);
  if(!ref) return;
  const editorOpen=isCanvasAssetEditor();
  if(editorOpen && !reopen && !mode && !focus) return;
  const nextMode=mode||defaultCanvasEditorMode(ref);
  if(!nextMode) {
    if(editorOpen) clearQuickSelection();
    return;
  }
  if(!editorOpen) {
    if(quickEdit.targets.length && !reopen) return;
    if(quickEdit.targets.length) clearQuickSelection();
    openQuickInput([ref],'canvas-selection',null,nextMode);
    if(!focus) return;
  }
  switchCanvasAssetEditor(nextMode,focus);
}
function dismissCanvasAssetEditor() {
  dismissedCanvasEditor=quickEdit.targets[0]?.nodeId;
  clearQuickSelection();
}
function switchCanvasAssetEditor(mode, focus = true) {
  const panel=$('.canvas-asset-editor');
  if(!panel || (mode==='reprompt'&&!$('#reprompt-form',panel))) return;
  panel.dataset.mode=mode;
  panel.setAttribute('aria-label', mode==='reprompt'?'Reprompt':'AI Edit');
  $('#quick-edit-form',panel).hidden=mode==='reprompt';
  const reprompt=$('#reprompt-form',panel);
  if(reprompt) reprompt.hidden=mode!=='reprompt';
  syncQuickButtons();syncQuickInput();
  syncQuickSelection();
  positionQuickInput();
  if(focus && panel.style.visibility!=='hidden') $(mode==='reprompt'?'#reprompt-text':'#quick-edit-input',panel)?.focus({preventScroll:true});
}
function openQuickInput(refs, trigger, anchor = null, canvasMode = null) {
  if(!refs.length) {clearQuickSelection();return;}
  // A single visual clip editor also owns its paused frame in the player.
  // Audio and multi-clip edits keep their track-scoped editing behavior.
  const clip=refs.length===1 && refs[0];
  if(trigger==='clip' && state.view==='timeline' && clip?.target==='shot' && (clip.track||'v1')==='v1') {
    const project=quickAsset(clip.projectId);
    if(project?.kind==='project') {
      quickPause($(quickSurface));
      if(state.previewAssetId!==project.id) selectProductAsset(project.id);
      if(currentShot()?.id!==clip.targetId) seek(clip.from+.01);
    }
  }
  const canvasEditor=trigger==='canvas-selection';
  if(!canvasEditor) {
    closeReferenceNote();closeReferencePicker();hideTextQuoteAction();closePopover();
  }
  if(!canvasEditor && isCanvasAssetEditor()) clearQuickSelection();
  quickEdit.view=state.view;quickEdit.project=state.activeProjectId;
  quickEdit.targets=refs.map(ref=>({...ref,view:state.view}));
  quickEdit.trigger=trigger;
  quickEdit.anchor=anchor;
  if(trigger==='text') window.getSelection()?.removeAllRanges();
  const existing=$('#quick-edit-input');
  if(!existing) {
    const form=`<form class="${canvasEditor?'':'quick-editor inline-edit-popover'}" id="quick-edit-form" ${canvasEditor?'':'role="dialog" aria-label="快捷编辑指令"'}>
      <div class="quick-region-refs" role="group" aria-label="画面选区引用" hidden></div>
      ${inlineEditPrompt({id:'quick-edit-input',label:'快捷编辑指令',sendLabel:'发送快捷编辑指令',sendHint:'quick-send-hint'})}
      <div class="quick-mentions" hidden></div>
      <span class="quick-status" role="status" hidden></span>
    </form>`;
    const asset=canvasEditor&&quickAsset(refs[0].assetId);
    const reprompt=asset&&productCapabilities(asset).includes('reprompt');
    $('#quick-edit-root').innerHTML=canvasEditor?`<section class="canvas-asset-editor quick-editor inline-edit-popover" role="group">
      ${form}${reprompt?canvasRepromptForm(asset):''}
    </section>`:form;
  }
  if(canvasEditor) switchCanvasAssetEditor(canvasMode||'edit',false);
  syncQuickButtons();syncQuickInput();
  syncQuickSelection();
  syncQuickRegion();
  positionQuickInput();
  if (!canvasEditor && $('#quick-edit-form')?.style.visibility==='') $('#quick-edit-input').focus({preventScroll:true});
}
function syncQuickInput() {
  const input=$('#quick-edit-input');
  if(!input) return;
  const targets=quickEdit.targets;
  input.setAttribute('aria-label', `快捷编辑指令：${targets.length===1?targets[0].label:`已选中 ${targets.length} 项`}`);
  const strip = $('.quick-region-refs');
  const regions = targets.filter(ref => ref.target === 'region');
  const html = regions.map(ref => `
    <span class="quick-region-ref" title="${esc(ref.label)}">
      <span class="quick-region-ref-thumb">
        ${ref.thumbnail?`<img alt="" src="${esc(ref.thumbnail)}">`:icon('image')}
      </span>
      <span>选区 ${ref.regionNumber}${ref.element==='caption'?' · 字幕':''}</span>
      <button type="button" data-quick-remove="${ref.id}" aria-label="移除选区 ${ref.regionNumber}">${icon('close')}</button>
    </span>`).join('');
  if (html !== strip.dataset.markup) {
    const appended = regions.length > strip.children.length;
    strip.innerHTML = html;
    strip.dataset.markup = html;
    strip.hidden = !regions.length;
    if (appended) strip.scrollLeft = strip.scrollWidth;
  }
  const pending=!!currentChatRun();
  $('#quick-edit-form .inline-edit-send').disabled=pending||!input.value.trim()||!targets.length;
  const status = $('.quick-status');
  status.hidden = !pending;
  status.textContent = pending ? '上一条指令处理中' : '';
  const reprompt=$('.canvas-asset-editor #reprompt-form');
  if(reprompt) {
    $('.inline-edit-send',reprompt).disabled=pending||!$('#reprompt-text',reprompt).value.trim();
  }
}
function quickIntersect(rect, clip) {
  if(!rect || !clip) return null;
  const left=Math.max(rect.left,clip.left),right=Math.min(rect.right,clip.right);
  const top=Math.max(rect.top,clip.top),bottom=Math.min(rect.bottom,clip.bottom);
  return right>left && bottom>top ? new DOMRect(left,top,right-left,bottom-top) : null;
}
function quickSelectionBounds(rects, clip) {
  const visible=Array.from(rects,rect=>quickIntersect(rect,clip)).filter(Boolean);
  if(!visible.length) return null;
  const left=Math.min(...visible.map(r=>r.left)),right=Math.max(...visible.map(r=>r.right));
  const top=Math.min(...visible.map(r=>r.top)),bottom=Math.max(...visible.map(r=>r.bottom));
  return new DOMRect(left,top,right-left,bottom-top);
}
function quickBounds() {
  const workspace=$('.workspace')?.getBoundingClientRect();
  const canvas=$('.canvas-viewport')?.getBoundingClientRect();
  const surface=$(quickSurface);
  const trackArea=$('.multi-timeline')?.getBoundingClientRect();
  const workbench=state.view==='canvas' ? canvas : state.view==='preview'
    ? $('.preview-panel')?.getBoundingClientRect()
    : workspace && trackArea && new DOMRect(trackArea.left,workspace.top,trackArea.width,workspace.height);
  const limit=quickIntersect(workbench,new DOMRect(0,0,innerWidth,innerHeight));
  if(!limit) return null;
  const {trigger,targets,anchor}=quickEdit;
  let rect,avoid;
  if(trigger==='region') {
    avoid=targets.map(ref=>quickIntersect(quickRegionBounds(ref),limit)).filter(Boolean);
    rect=avoid.at(-1);
  } else if(trigger==='text') {
    if(!anchor?.source.isConnected || !anchor.source.contains(anchor.range.commonAncestorContainer)) return null;
    const textViewport=anchor.source.closest('.product-document-scroll,.canvas-viewport')?.getBoundingClientRect();
    rect=quickSelectionBounds(anchor.range.getClientRects(),quickIntersect(textViewport,limit));
  } else if(trigger==='clip') {
    const track=state.view==='timeline' ? $('.multi-tracks') : $(anchor?.chapter || anchor?.source?.closest('.player-chapters') ? '.player-chapters .shot-list' : '.simple-clips');
    if(track) rect=quickSelectionBounds(
      [...track.querySelectorAll('.quick-selected')].map(el=>el.getBoundingClientRect()),
      quickIntersect(track.getBoundingClientRect(),limit)
    );
  } else if(state.view==='canvas') {
    const boxes=targets.map(r=>{
      const node=r.nodeId && $(`[data-node="${CSS.escape(r.nodeId)}"]`);
      return (node?.querySelector('[data-canvas-shot].quick-selected')||node)?.getBoundingClientRect();
    });
    rect=quickSelectionBounds(boxes,limit);
  } else if(surface) {
    const bounds = surface.getBoundingClientRect();
    if (anchor?.point) rect = quickIntersect(new DOMRect(bounds.left+anchor.point.x,bounds.top+anchor.point.y,1,1),bounds);
  }
  rect=quickIntersect(rect,limit);
  return rect?{limit,rect,avoid:avoid||[rect]}:null;
}
function positionQuickInput() {
  const canvasEditor=$('.canvas-asset-editor');
  const panel=canvasEditor||$('#quick-edit-form');
  if(!panel) return;
  const bounds=quickBounds();
  if(!bounds) {panel.style.visibility='hidden';return;}
  const {limit,rect,avoid}=bounds;
  if (canvasEditor) {
    for(const el of $$('.canvas-floating-actions:not([hidden]),.canvas-bottom-tools,.canvas-zoom,.canvas-focus-back,#workspace-assets-panel')) {
      avoid.push(el.getBoundingClientRect());
    }
  }
  const gap=8, width=Math.min(canvasEditor?Math.max(inlineEditWidth,Math.min(rect.width,560)):inlineEditWidth,limit.width-2*gap);
  if(width<=0) {panel.style.visibility='hidden';return;}
  panel.style.visibility='';
  panel.style.width=width+'px';
  const height=panel.offsetHeight;
  const centerX=(rect.left+rect.right-width)/2,centerY=(rect.top+rect.bottom-height)/2;
  const candidates=[
    [centerX,rect.bottom+gap],
    [centerX,rect.top-height-gap],
    [rect.right+gap,centerY],
    [rect.left-width-gap,centerY]
  ];
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  let best,leastOverlap=Infinity;
  for(const [x,y] of candidates) {
    const left=clamp(x,limit.left+gap,limit.right-width-gap);
    const top=clamp(y,limit.top+gap,limit.bottom-height-gap);
    const panelRect=new DOMRect(left,top,width,height);
    const area=avoid.reduce((sum,region)=>{
      const overlap=quickIntersect(region,panelRect);
      return sum+(overlap?overlap.width*overlap.height:0);
    },0);
    if(area<leastOverlap) {best={left,top};leastOverlap=area;}
    if(!area) break;
  }
  panel.style.left=best.left+'px';
  panel.style.top=best.top+'px';
  const hint=$('#quick-send-hint');
  hint.classList.toggle('opens-below',best.top-limit.top<hint.offsetHeight+8);
  positionQuickMentions(panel,limit);
}
function positionQuickMentions(panel, limit) {
  const menu=panel.querySelector('.quick-mentions');
  if(!menu||menu.hidden) return;
  const bounds=panel.getBoundingClientRect();
  const above=bounds.top-limit.top-12,below=limit.bottom-bounds.bottom-12;
  const opensBelow=above<Math.min(200,menu.scrollHeight)&&below>above;
  menu.classList.toggle('opens-below',opensBelow);
  menu.style.maxHeight=Math.max(32,Math.min(200,opensBelow?below:above))+'px';
}
function quickMentionChoices() {
  const refs=state.view==='timeline'
    ? ['v1','v2','a1','a2','text'].flatMap(track=>quickTrackList(track).map((_,i)=>quickTrackRef(track,i)))
    : state.view==='canvas' ? $$('.canvas-node').map(quickNodeRef) : state.assets.map(a=>quickAssetRef(a.id));
  return [...quickEdit.targets,...refs].filter((r,i,list)=>r && list.findIndex(x=>x&&quickKey(x)===quickKey(r))===i);
}
let quickMentionResults=[];
function showQuickMentions() {
  const input=$('#quick-edit-input'),menu=$('.quick-mentions');
  if(!input||!menu) return;
  const match=input.value.slice(0,input.selectionStart).match(/(?:^|\s)@([^@\n]*)$/);
  if(!match) {menu.hidden=true;return;}
  const query=match[1].toLowerCase();
  quickMentionResults=quickMentionChoices().filter(ref=>!quickEdit.targets.some(r=>quickKey(r)===quickKey(ref))&&ref.label.toLowerCase().includes(query)).slice(0,12);
  menu.innerHTML=quickMentionResults.length?quickMentionResults.map((ref,i)=>{
    const added=quickEdit.refs.some(r=>quickKey(r)===quickKey(ref));
    return `<button type="button" data-quick-mention-index="${i}" aria-pressed="${added}">${icon(referenceIcon(ref))}<span>${esc(ref.label)}</span><small>${added?'移除参考':'添加参考'}</small></button>`;
  }).join(''):'<span>没有匹配的素材</span>';
  menu.hidden=false;
  positionQuickInput();
}
function chooseQuickMention(index) {
  const ref=quickMentionResults[index], input=$('#quick-edit-input');
  if(!ref||!input) return;
  const added=quickEdit.refs.findIndex(r=>quickKey(r)===quickKey(ref));
  if(added<0) quickEdit.refs.push({...ref,role:'reference'});
  else quickEdit.refs.splice(added,1);
  const end=input.selectionStart, prefix=input.value.slice(0,end);
  const match=prefix.match(/(?:^|\s)@[^@\n]*$/);
  if(match){const start=prefix.lastIndexOf('@');input.setRangeText('',start,end,'end');}
  $('.quick-mentions').hidden=true;
  syncQuickInput();syncQuickSelection();positionQuickInput();
  input.focus({preventScroll:true});
}
function quickVisualBox(el) {
  const r=el.getBoundingClientRect();
  const w=el.naturalWidth||el.videoWidth, h=el.naturalHeight||el.videoHeight;
  const fit=getComputedStyle(el).objectFit;
  if(!w||!h||fit!=='contain') return r;
  const scale=Math.min(r.width/w,r.height/h),width=w*scale,height=h*scale;
  return new DOMRect(r.left+(r.width-width)/2,r.top+(r.height-height)/2,width,height);
}
function quickNewBox(className) {
  const box=document.createElement('div');box.className=className;box.setAttribute('aria-hidden','true');
  $('#quick-selection-root').append(box);return box;
}
function quickPlaceBox(box,r) {
  Object.assign(box.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
}
function quickDragRect(d,x,y) {
  const r=d.bounds;
  x=Math.max(r.left,Math.min(r.right,x));y=Math.max(r.top,Math.min(r.bottom,y));
  return new DOMRect(Math.min(x,d.x),Math.min(y,d.y),Math.abs(x-d.x),Math.abs(y-d.y));
}
function quickThumbnail(el,region,bounds) {
  try {
    const canvas=document.createElement('canvas');
    canvas.width=108;canvas.height=Math.max(14,Math.min(90,Math.round(108*bounds.height*region.h/(bounds.width*region.w))));
    const ctx=canvas.getContext('2d');
    const w=el.naturalWidth||el.videoWidth,h=el.naturalHeight||el.videoHeight;
    const box=el.getBoundingClientRect(), scale=getComputedStyle(el).objectFit==='cover'?Math.max(box.width/w,box.height/h):bounds.width/w;
    const left=getComputedStyle(el).objectFit==='cover'?(w-box.width/scale)/2:0, top=getComputedStyle(el).objectFit==='cover'?(h-box.height/scale)/2:0;
    ctx.drawImage(el,left+region.x*bounds.width/scale,top+region.y*bounds.height/scale,region.w*bounds.width/scale,region.h*bounds.height/scale,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/jpeg',.7);
  } catch {return '';}
}
function quickRegionRef(d,r) {
  const node=d.el.closest('[data-node]'), a=quickAsset(node?.dataset.node||state.previewAssetId);
  if(!a) return null;
  const b=d.bounds, region={x:(r.left-b.left)/b.width,y:(r.top-b.top)/b.height,w:r.width/b.width,h:r.height/b.height};
  const time=a.kind==='project'?state.time:a.kind==='video'&&d.el.matches('video')?d.el.currentTime:0;
  const frameTime=a.kind==='project'?Math.max(0,time-shotStart(state.shotIndex)):time;
  const shot=a.kind==='project'?currentShot():null;
  const selectedCaption=shot && $('.shot-caption',d.el.parentElement);
  const cr=selectedCaption?.getBoundingClientRect();
  const hitsCaption=cr && r.left<cr.right&&r.right>cr.left&&r.top<cr.bottom&&r.bottom>cr.top;
  return {id:'quick-'+crypto.randomUUID(),quick:true,target:'region',targetId:a.id,assetId:a.id,assetKind:a.kind,
    role:'edit',version:a.updatedAt||0,nodeId:node?.dataset.node,previewId:node?null:a.id,
    projectId:shot?a.id:undefined,shotId:shot?.id,frame:quickFrame(frameTime),time,region,
    element:hitsCaption?'caption':'image',hasCaption:!!hitsCaption,
    caption:selectedCaption?.textContent,
    thumbnail:quickThumbnail(d.el,region,b)};
}
function selectQuickRegion(ref) {
  const retained=quickEdit.targets.filter(target=>target.target==='region'&&sameQuickFrame(target,ref));
  ref.regionNumber=Math.max(0,...retained.map(target=>target.regionNumber))+1;
  ref.label=quickRegionLabel(ref,ref.caption);
  openQuickInput([...retained,ref],'region');
}
function quickRegionSource(ref) {
  if(ref.nodeId) return $(`[data-node="${CSS.escape(ref.nodeId)}"] > img`);
  return $(quickSurface)?.querySelector(quickVisual);
}
function quickRegionBounds(ref, source = ref && quickRegionSource(ref)) {
  if(!source || (ref.previewId && ref.previewId!==state.previewAssetId)) return null;
  const r=quickVisualBox(source), {x,y,w,h}=ref.region;
  return quickIntersect(
    new DOMRect(r.left+r.width*x,r.top+r.height*y,r.width*w,r.height*h),
    source.closest('.canvas-viewport,.product-viewport,.timeline-player-body')?.getBoundingClientRect()
  );
}
function syncQuickRegion() {
  const root=$('#quick-region-root');
  if(!root) return;
  const targets=quickEdit.targets.filter(ref=>ref.target==='region'), target=targets[0];
  if(!target||!quickActive()) {root.replaceChildren();return;}
  const source=quickRegionSource(target);
  if(!source || target.previewId && target.previewId!==state.previewAssetId) {root.replaceChildren();return;}
  const t=source.matches('video')?source.currentTime:target.shotId?Math.max(0,state.time-shotStart(state.shotIndex)):target.time;
  if(quickFrame(t)!==target.frame || (target.shotId && currentShot().id!==target.shotId)) {clearQuickSelection();toast('画面已切换，请重新框选');return;}
  const boxes=new Map([...root.children].map(box=>[box.dataset.regionId,box]));
  for(const ref of targets){
    const rect=quickRegionBounds(ref,source);
    if(!rect) continue;
    let box=boxes.get(ref.id);
    if(!box){
      box=document.createElement('div');box.className='quick-region-box';
      box.dataset.regionId=ref.id;
      box.innerHTML=`<span class="quick-region-number" aria-hidden="true">${ref.regionNumber}</span><div class="quick-region-tools">${ref.hasCaption?`<select data-quick-region-kind="${ref.id}" aria-label="选区 ${ref.regionNumber} 修改目标"><option value="caption" ${ref.element==='caption'?'selected':''}>字幕</option><option value="image" ${ref.element==='image'?'selected':''}>画面</option></select>`:''}<button type="button" data-quick-remove="${ref.id}" aria-label="从画面移除选区 ${ref.regionNumber}">${icon('close')}</button></div>`;
      root.append(box);
    }
    quickPlaceBox(box,rect);
    boxes.delete(ref.id);
  }
  for(const box of boxes.values()) box.remove();
}
function renderQuickVisualEffects() {
  for(const node of $$('.canvas-node:is(.image,.video)')){
    const a=quickAsset(node.dataset.node), source=$('img',node);
    if(a&&source) drawQuickVisualEffects(node,source,a.quickRegions||[],0,a.kind==='image');
  }
  const a=quickAsset(state.previewAssetId), art=$('.preview-art'), native=$('.asset-preview-image,.product-video');
  const host=art||native?.parentElement, source=art?.querySelector('.preview-image')||native;
  if(!host||!source||!a)return;
  drawQuickVisualEffects(host,source,art?currentShot().quickRegions||[]:a.quickRegions||[],art?Math.max(0,state.time-shotStart(state.shotIndex)):native?.currentTime||0,a.kind==='image');
}
function drawQuickVisualEffects(host,source,entries,t,allFrames) {
  let layer=$('.quick-effect-layer',host);
  if(!entries.length){layer?.remove();return;}
  if(!layer){layer=document.createElement('div');layer.className='quick-effect-layer';host.append(layer);}
  const r=quickVisualBox(source),hr=host.getBoundingClientRect();
  const visible=entries.filter(p=>allFrames||p.frame===quickFrame(t));
  const scale=host.closest('.canvas-world')?state.canvasScale:1;
  const bounds=[(r.left-hr.left)/scale-host.clientLeft,(r.top-hr.top)/scale-host.clientTop,r.width/scale,r.height/scale];
  const key=JSON.stringify([visible,bounds]);
  if(key===layer.dataset.renderKey)return;
  layer.dataset.renderKey=key;
  Object.assign(layer.style,{left:bounds[0]+'px',top:bounds[1]+'px',width:bounds[2]+'px',height:bounds[3]+'px'});
  layer.innerHTML=visible.map(p=>`<i style="left:${p.x*100}%;top:${p.y*100}%;width:${p.w*100}%;height:${p.h*100}%;backdrop-filter:${quickFilter(p.effect)}"></i>`).join('');
}
const quickFilter=effect=>({Warm:'sepia(.42) saturate(1.3)',Monochrome:'grayscale(1)',Bright:'brightness(1.3)',Dark:'brightness(.72)',Blur:'blur(9px)'})[effect]||'none';
function toggleTimelineAIEdit() {
  const surface=$('.timeline-player-body');
  if(!surface?.querySelector(quickVisual)) return;
  if(surface.querySelector('.quick-region-source')) {clearQuickSelection();return;}
  quickPause(surface);
  const ref=playerQuickReference();
  if(!ref) return;
  const bounds=surface.getBoundingClientRect();
  openQuickInput([{...ref,previewId:state.previewAssetId}],'surface',{point:{x:bounds.width/2,y:bounds.height*.75}});
}
function quickPause(target) {
  if(state.playing){stop();updatePlayhead();}
  target?.closest(quickSurface)?.querySelector('video,audio')?.pause();
}
function playerQuickReference() {
  return state.view==='timeline'&&productAsset().kind==='project'
    ? quickTrackRef('v1',state.shotIndex)
    : quickAssetRef(state.previewAssetId);
}
function playerContextMenu(event) {
  if (!['preview','timeline'].includes(state.view) || state.page!=='workspace' || !isOmniAgentRoute()
    || quickEditUnavailable() || $('.modal,.project-comparison-modal')) return false;
  const surface=event.target.closest(quickSurface);
  if (!surface || event.target.closest(quickControls)) return false;
  const visual=event.target.closest(quickVisual) || event.target.closest('.preview-art')?.querySelector('.preview-image');
  if (!visual) return false;
  const box=quickVisualBox(visual);
  const x=event.clientX || box.left+box.width/2, y=event.clientY || box.top+box.height/2;
  if (x<box.left || x>box.right || y<box.top || y>box.bottom) return false;
  const reference=playerQuickReference();
  if (!reference) return false;

  event.preventDefault();
  quickPause(surface);
  const point=new DOMRect(x,y,0,0);
  state.referenceContextTarget={kind:'player',view:state.view,previewId:state.previewAssetId,
    reference,anchor:point,source:surface};
  popover({getBoundingClientRect:()=>point},[{value:'reference-context-target',label:'Edit with AI',icon:'sparkles'}]);
  $('.popover [role="menuitem"]')?.focus({preventScroll:true});
  return true;
}
let quickSuppressClick=false, quickPointer=null;
function showQuickRegionGesture(adding, point = quickPointer) {
  const root=$('#quick-edit-root');
  if(!root) return;
  const ref=adding&&point&&quickActive()&&quickEdit.trigger==='region'&&quickEdit.targets.at(-1);
  const source=ref&&quickRegionSource(ref);
  const r=source&&quickIntersect(quickVisualBox(source),source.closest('.canvas-viewport,.product-viewport,.timeline-player-body')?.getBoundingClientRect());
  root.classList.toggle('adding-region',!!r&&point.x>=r.left&&point.x<=r.right&&point.y>=r.top&&point.y<=r.bottom);
}
document.addEventListener('pointerdown',e=>{
  if(!quickActive()||e.button!==0||e.altKey||e.target.closest(quickControls)||$('.modal,.project-comparison-modal'))return;
  const canvasNode=e.target.closest('.canvas-node');
  if(canvasNode?.matches('.text-node')) {e.stopPropagation();return;}
  const visual=e.target.closest(quickVisual)||e.target.closest('.preview-art')?.querySelector('.preview-image');
  const addingToNode=e.shiftKey && quickEdit.trigger==='region' && quickEdit.targets.some(ref=>ref.nodeId===canvasNode?.dataset.node);
  if(!visual?.classList.contains('quick-region-source') || (canvasNode && (canvasSelection().length!==1 || !canvasSelection().includes(canvasNode.dataset.node) || (e.shiftKey&&!addingToNode)||e.metaKey||e.ctrlKey)))return;
  if(!canvasNode && !visual.closest(quickSurface))return;
  const bounds=quickVisualBox(visual);
  if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)return;
  quickPause(visual);
  e.preventDefault();e.stopPropagation();
  quickEdit.drag={el:visual,bounds,x:e.clientX,y:e.clientY,box:quickNewBox('quick-region-box')};
},true);
document.addEventListener('pointermove',e=>{
  if(!quickActive()) return;
  quickPointer={x:e.clientX,y:e.clientY};
  const d=quickEdit.drag;
  if(!d){showQuickRegionGesture(e.shiftKey);return;}
  const r=quickDragRect(d,e.clientX,e.clientY);
  if(r.width<4||r.height<4){d.box.hidden=true;return;}
  d.box.hidden=false;quickPlaceBox(d.box,r);
  $('#quick-edit-root')?.classList.add('adding-region');
});
function endQuickRegionGesture() {
  quickEdit.drag?.box.remove();quickEdit.drag=null;
  $('#quick-edit-root')?.classList.remove('adding-region');
}
document.addEventListener('pointercancel',endQuickRegionGesture);
document.addEventListener('keydown',e=>{
  if(e.key==='Shift'&&!quickEdit.drag) showQuickRegionGesture(true);
});
document.addEventListener('keyup',e=>{
  if(e.key==='Shift'&&!quickEdit.drag) showQuickRegionGesture(false);
});
window.addEventListener('blur',endQuickRegionGesture);
document.addEventListener('pointerup',e=>{
  if(!quickActive()) return;
  const d=quickEdit.drag;
  if(!d && e.target.closest('#quick-edit-root,.quick-region-tools,.reference-note-popover')) return;
  if(d){
    endQuickRegionGesture();
    const r=quickDragRect(d,e.clientX,e.clientY);
    if(r.width>=5&&r.height>=5){
      const ref=quickRegionRef(d,r);
      if(ref) {
        selectQuickRegion(ref);
        if(ref.nodeId && !quickTipSeen('omni-quick-canvas-tip')) {
          toast('拖动节点边框可移动素材');
        }
      }
      quickSuppressClick=true;setTimeout(()=>quickSuppressClick=false,0);
      return;
    }
  }
  const quote=selectedTextQuote();
  if((quote?.ref.assetId && state.view==='preview') || quote?.ref.nodeId) {
    const ref={...quote.ref,quick:true,role:'edit',version:quickAsset(quote.ref.assetId)?.updatedAt||0,previewId:quote.ref.nodeId?null:state.previewAssetId};
    openQuickInput([ref],'text',{range:quote.range,source:quote.source});
    quickSuppressClick=true;setTimeout(()=>quickSuppressClick=false,0);
    return;
  }
},true);
document.addEventListener('click',e=>{
  if(!quickActive()||e.button!==0||e.altKey||e.target.closest('#quick-edit-root,.popover,.modal-backdrop,.floating-assets'))return;
  if(quickSuppressClick){e.preventDefault();e.stopImmediatePropagation();return;}
  // Plain selection and navigation never open a second editor.
  if(e.target.closest(quickClipSelector) || (e.target.closest('.canvas-node') && !e.target.closest('.quick-region-source'))) return;
  const visual=e.target.closest('.quick-region-source');
  if(!visual || e.target.closest(quickControls))return;
  quickPause(visual);
  e.preventDefault();e.stopImmediatePropagation();
  // Clicking an object in its local session only repositions the editor.
  if(quickEdit.trigger==='region')return;
  const surface=visual.closest(quickSurface)||visual.closest('.canvas-node');
  const bounds=surface.getBoundingClientRect();
  quickEdit.anchor={point:{x:e.clientX-bounds.left,y:e.clientY-bounds.top}};
  positionQuickInput();
},true);

document.addEventListener('dblclick',e=>{
  if(quickActive() && e.target.closest('.canvas-node,.multi-tracks [data-overlay]'))e.stopImmediatePropagation();
},true);
document.addEventListener('keydown',e=>{
  if(state.page!=='workspace'||!isOmniAgentRoute()||e.isComposing||$('.modal,.popover'))return;
  if(e.key==='Escape'&&isCanvasAssetEditor()&&e.target.closest('.canvas-asset-editor')&&!referenceNoteState.ref){
    e.preventDefault();e.stopImmediatePropagation();
    if($('.quick-mentions:not([hidden])')){$('.quick-mentions').hidden=true;return;}
    const id=quickEdit.targets[0]?.nodeId;
    dismissCanvasAssetEditor();
    if(id)$('[data-node="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});
    return;
  }
  if(e.key==='Escape'&&quickActive()&&!referenceNoteState.ref){
    e.preventDefault();e.stopImmediatePropagation();
    if($('.quick-mentions:not([hidden])')){$('.quick-mentions').hidden=true;return;}
    clearQuickSelection();syncQuickButtons();
    return;
  }
  if(e.key==='Enter'&&!e.shiftKey&&e.target.matches('.canvas-asset-editor #reprompt-text')) {
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.metaKey&&!e.ctrlKey) e.target.form.requestSubmit();
    return;
  }
  if(e.target.id!=='quick-edit-input' && !e.target.matches('#quick-edit-form .inline-edit-send'))return;
  if(e.key==='Enter'&&!e.shiftKey){
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.metaKey&&e.target.id==='quick-edit-input'&&!$('.quick-mentions').hidden&&quickMentionResults.length){chooseQuickMention(0);return;}
    submitQuickEdit(e.metaKey);
  }
},true);
document.addEventListener('input',e=>{
  if(e.target.id==='quick-edit-input'){
    syncQuickInput();showQuickMentions();
    positionQuickInput();
  }
  if(e.target.matches('.canvas-asset-editor #reprompt-text')){
    syncQuickInput();
    positionQuickInput();
  }
});
document.addEventListener('click',e=>{
  if(e.metaKey&&e.target.closest('#quick-edit-form .inline-edit-send')){
    e.preventDefault();
    submitQuickEdit(true);
    return;
  }
  const remove=e.target.closest('[data-quick-remove]');
  if(remove){
    quickEdit.targets=quickEdit.targets.filter(ref=>ref.id!==remove.dataset.quickRemove);
    if(!quickEdit.targets.length) clearQuickSelection();
    syncQuickInput();syncQuickSelection();syncQuickRegion();positionQuickInput();
    const nextInput=$('#quick-edit-input') || $('#chat-prompt');
    nextInput?.focus({preventScroll:true});
  }
  const option=e.target.closest('[data-quick-mention-index]');
  if(option)chooseQuickMention(+option.dataset.quickMentionIndex);
});
document.addEventListener('change',e=>{
  if(e.target.matches('[data-quick-region-kind]')){
    const ref=quickEdit.targets.find(ref=>ref.id===e.target.dataset.quickRegionKind);
    if(ref?.hasCaption){
      ref.element=e.target.value;ref.label=quickRegionLabel(ref,ref.caption);
      syncQuickInput();syncQuickSelection();positionQuickInput();
    }
  }
});
document.addEventListener('submit',e=>{
  if(e.target.id==='quick-edit-form'){e.preventDefault();e.stopImmediatePropagation();submitQuickEdit();}
},true);
let quickPositionFrame;
function queueQuickPosition() {
  cancelAnimationFrame(quickPositionFrame);
  quickPositionFrame=requestAnimationFrame(()=>{syncQuickRegion();positionQuickInput();renderQuickVisualEffects();});
}
document.addEventListener('scroll',queueQuickPosition,{capture:true,passive:true});
window.addEventListener('resize',queueQuickPosition);
document.addEventListener('timeupdate',e=>{
  if(e.target.matches('.product-video')) {syncQuickRegion();renderQuickVisualEffects();}
},true);
document.addEventListener('loadeddata',e=>{
  if(e.target.matches('.product-video'))queueQuickPosition();
},true);
function submitQuickEdit(toDraft=false) {
  const prompt=$('#quick-edit-input')?.value.trim();
  if(!prompt||currentChatRun()||(!quickActive()&&!isCanvasAssetEditor())||$('.canvas-asset-editor[data-mode="reprompt"]')||!quickEdit.targets.length)return;
  const references=structuredClone([...quickEdit.targets,...quickEdit.refs]);
  const wasCollapsed=state.chatCollapsed;
  state.chatCollapsed=false;
  closeReferencePicker();
  if(isCanvasAssetEditor()) dismissCanvasAssetEditor();
  else clearQuickSelection({canvas:true});
  window.getSelection()?.removeAllRanges();
  if(!toDraft){
    runQuickEdit(prompt,references);
    return;
  }

  const input=$('#chat-prompt');
  for(const ref of references){
    const index=state.references.findIndex(existing=>existing.quick&&existing.role===ref.role&&quickKey(existing)===quickKey(ref));
    if(index<0) state.references.push(ref);
    else state.references[index]=ref;
  }
  state.chatDraft=[input.value.trimEnd(),prompt].filter(Boolean).join('\n\n');
  input.value=state.chatDraft;
  if(wasCollapsed) render();
  else syncDraftReferences();
  const composer=$('#chat-prompt');
  composer.focus({preventScroll:true});
  composer.setSelectionRange(composer.value.length,composer.value.length);
}

function quickCommand(prompt) {
  const replacement=prompt.match(/^(?:请\s*)?(?:改写为|改写成|改成|改为|替换成|替换为|rewrite as|change to)\s*[:：]?\s*([\s\S]+)$/i)?.[1]?.trim();
  if(replacement)return {type:'replace',value:replacement.replace(/^[“"「](.+)[”"」]$/s,'$1'),label:'改写文字'};
  const effect=[
    [/黑白|monochrome|black and white|grayscale/i,'Monochrome','转为黑白'],
    [/调暖|暖色|warm/i,'Warm','应用暖色调'],
    [/提亮|调亮|brighten/i,'Bright','提亮画面'],
    [/压暗|调暗|darken/i,'Dark','压暗画面'],
    [/模糊|blur/i,'Blur','模糊画面']
  ].find(([match])=>match.test(prompt));
  if(/背景音乐|配乐|音量|静音|soundtrack|background music|volume|\bmute\b/i.test(prompt)) {
    if(/更换|换掉|替换|replace|change/i.test(prompt))return {type:'unsupported',label:'替换配乐'};
    return {type:'volume',value:/静音|\bmute\b/i.test(prompt)?0:Math.max(0,Math.min(100,Number(prompt.match(/(\d+)\s*%/)?.[1]||(/提高|调高|increase/i.test(prompt)?100:40)))),label:'调整音量'};
  }
  if(effect)return {type:'color',value:effect[1],label:effect[2]};
  if(/缩短|变快|shorten|speed up|trim/i.test(prompt))return {type:'duration',value:-1,label:'缩短片段'};
  if(/延长|变慢|lengthen|slow down|extend/i.test(prompt))return {type:'duration',value:1,label:'延长片段'};
  if(/精简|简短|concise/i.test(prompt))return {type:'shortText',label:'精简文字'};
  if(/字幕|caption|subtitle/i.test(prompt))return {type:'caption',value:prompt.match(/[:：“「"]\s*(.+?)[”」"]?$/)?.[1]||'A story in motion',label:'更新字幕'};
  return {type:'unsupported',label:'修改'};
}
function quickWriteDocument(ref,value) {
  const a=quickAsset(ref.assetId);
  if(!a||/\.pdf$/i.test(a.file))return false;
  if(a.documentBlocks) {
    const blocks=a.documentBlocks, text=blocks.map(b=>b[1]).join('\n'), start=text.indexOf(ref.label);
    const blockIndex=ref.blockIndex;
    if(Number.isInteger(blockIndex)&&blocks[blockIndex]?.[1].slice(ref.offset,ref.offset+ref.label.length)===ref.label){
      const block=blocks[blockIndex];
      a.documentBlocks=blocks.map((b,i)=>i===blockIndex?[b[0],b[1].slice(0,ref.offset)+value+b[1].slice(ref.offset+ref.label.length)]:b);
    } else if(start>=0&&text.indexOf(ref.label,start+ref.label.length)<0) {
      const from=start,to=start+ref.label.length;
      let offset=0,inserted=false;
      a.documentBlocks=blocks.map(([kind,part])=>{
        const end=offset+part.length,left=Math.max(0,from-offset),right=Math.min(part.length,to-offset);
        const next=right>left?part.slice(0,left)+(inserted?'':value)+part.slice(right):part;
        if(right>left)inserted=true;
        offset=end+1;return [kind,next];
      });
    } else return false;
  } else if(a.text?.includes(ref.label)){
    if(a.text.indexOf(ref.label)!==a.text.lastIndexOf(ref.label))return false;
    a.text=a.text.replace(ref.label,value);
  } else return false;
  return true;
}
function quickApply(prompt,refs,projectId) {
  const command=quickCommand(prompt), success=[],skipped=[],changedAssets=new Set();
  const fail=(ref,why)=>{skipped.push(ref.label+'（'+why+'）');return false;};
  let captured=false;
  const capture=()=>{if(!captured){snapshot();captured=true;}};
  const setShot=(shot,key,value,active)=>{
    if(shot[key]===value)return false;
    if(active)capture();
    shot[key]=value;
    return true;
  };
  for(const ref of refs) {
    const a=quickAsset(ref.assetId), active=ref.projectId===projectId && projectId===state.activeProjectId;
    if(ref.shotId && !active){fail(ref,'已切换项目，请回到原项目重新框选');continue;}
    if(!quickReferenceExists(ref)){fail(ref,'对象已移除或所属时间线已切换');continue;}
    const versionedId=ref.projectId||ref.assetId;
    if(versionedId && Number.isFinite(ref.version) && (quickAsset(versionedId)?.updatedAt||0)!==ref.version){
      fail(ref,'对象版本已变化，请重新选中');continue;
    }
    let changed=false;
    if(ref.target==='region') {
      const shot=ref.shotId&&state.shots.find(s=>s.id===ref.shotId);
      if(ref.element==='caption'&&shot) {
        if(command.type==='replace'||command.type==='caption')changed=setShot(shot,'caption',command.value,true);
        else {fail(ref,'当前目标是字幕；可改写文字，或切换为画面');continue;}
      } else if(command.type==='color') {
        const item=shot||a, list=item.quickRegions||[];
        const region={...ref.region,frame:ref.frame,effect:command.value};
        if(!list.some(p=>JSON.stringify(p)===JSON.stringify(region))){
          if(shot) capture();
          item.quickRegions=[...list,region];
          changed=true;
        }
      } else {fail(ref,'画面选区仅支持调色、提亮或模糊');continue;}
    } else if(ref.target==='quote') {
      const value=command.type==='replace'?command.value:command.type==='shortText'?ref.label.match(/^.+?[。！？.!?](?=\s|[\p{Script=Han}]|$)/u)?.[0]:null;
      if(!value){fail(ref,'选中文字后可试「改为：新文案」');continue;}
      if(ref.nodeId) {
        const item=state.textClips.find(t=>t.id===ref.nodeId);
        if(item?.text.includes(ref.label) && item.text.indexOf(ref.label)===item.text.lastIndexOf(ref.label)){capture();item.text=item.text.replace(ref.label,value);changed=true;}
      } else {
        changed=quickWriteDocument(ref,value);
        if(!changed) {skipped.push(ref.label+'（当前原文不可直接改写，建议替换为：'+value+'）');continue;}
      }
    } else if(ref.target==='shot'||ref.target==='clip'||ref.assetKind==='project') {
      const clip=ref.target==='clip'?quickResolveClip(ref):null;
      const shots=ref.target==='shot'?[quickFindShot(ref)]:
        ref.assetKind==='project'?(active?state.shots:a?.shots||[]):clip?[clip]:[];
      for(const item of shots) {
        if(!item)continue;
        const kind=ref.assetKind;
        if(command.type==='volume' && (kind==='audio'||kind==='video'||kind==='project'))changed=setShot(item,'volume',command.value,active)||changed;
        if(command.type==='duration' && ref.track!=='a1' && ['video','image','audio','project'].includes(kind))changed=setShot(item,'duration',Math.max(1,Math.min(20,(item.duration||4)+command.value)),active)||changed;
        if(command.type==='color'&&['video','image','project'].includes(kind))changed=setShot(item,'effect',command.value,active)||changed;
        if(command.type==='caption'&&['video','project'].includes(kind))changed=setShot(item,'caption',command.value,active)||changed;
        if(command.type==='replace'&&kind==='text')changed=setShot(item,'text',command.value,active)||changed;
      }
    } else if(a) {
      if(command.type==='color'&&['video','image'].includes(a.kind)) {
        const value=quickFilter(command.value);
        if(a.previewFilter!==value){a.previewFilter=value;changed=true;}
      }
      if(command.type==='volume'&&['video','audio'].includes(a.kind)&&a.quickVolume!==command.value) {
        a.quickVolume=command.value;changed=true;
      }
    }
    if(changed){success.push(ref.label);if(!active&&a)changedAssets.add(ref.projectId||a.id);}
    else fail(ref,'素材类型不支持这项操作，或已是该效果');
  }
  for(const id of changedAssets)markAssetUpdated(id);
  if(captured) state.time=Math.max(0,Math.min(state.time,duration()-.01));
  const skippedLine=skipped.length?'未修改：'+skipped.join('；')+'。':'';
  if(!success.length)return {response:skippedLine+' 请确认选择的对象和要修改的效果。'};
  return {response:`已${command.label}：${success.join('、')}。${skippedLine}`,notice:`快捷编辑 · ${success.length} 个对象`};
}
function isQuickEditTarget(ref) {
  return ref.quick&&ref.role==='edit';
}
function runQuickEdit(prompt,references) {
  const edits=references.filter(ref=>ref.role==='edit');
  const targets=edits.filter(ref=>ref.quick||!edits.some(quick=>isQuickEditTarget(quick)&&quick.target===ref.target&&quick.targetId===ref.targetId));
  const projectId=state.activeProjectId;
  chatMessage(prompt,()=>quickApply(prompt,targets,projectId),references,'edit',{quickTargets:targets});
}
