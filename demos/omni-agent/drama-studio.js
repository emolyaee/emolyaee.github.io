/* Professional workbench in the same host; shared assets, independent layout. */
let projectCanvasCheckpoint = null;
function dramaById(id) { return [...dramaSessions.values()].find(d=>d.id===id); }
function normalizeDramaAssets() {
  for(const d of dramaSessions.values()) for(const a of state.assets.filter(a=>(a.dramaId||a.sourceStudioId)===d.id)) {
    const info=studioAssetInfo(a,d);
    a.relativePath=['Short Drama Studio',...info.path,a.file].join('/');
    a.folderImportId='short-drama-studios:'+d.id;
  }
}
function studioCanvasCheckpoint() {
  return {canvasScale:state.canvasScale,canvasX:state.canvasX,canvasY:state.canvasY,positions:structuredClone(state.positions),selected:state.selected,canvasInitialized:state.canvasInitialized,canvasFocusOrigin:state.canvasFocusOrigin};
}
function rememberDramaStudioCanvas() {
  if(!state.studioId || !$('.drama-studio-stage .canvas-viewport') || $('.drama-studio-stage')?.dataset.studioId!==state.studioId)return;
  const d=dramaById(state.studioId);if(d)d.canvasState=studioCanvasCheckpoint();
}
function prepareDramaStudioContext(id) {
  if(state.studioId===id)return;
  rememberDramaStudioCanvas();
  if(!state.studioId)projectCanvasCheckpoint=studioCanvasCheckpoint();
  state.studioId=id;
  Object.assign(state,dramaById(id)?.canvasState||{canvasScale:.6,canvasX:0,canvasY:0,positions:{},selected:'',canvasInitialized:false,canvasFocusOrigin:null});
}
function showDramaProjectScript(d,view='preview') {
  const id=d.id+'-script';if(!state.assets.some(a=>a.id===id))return;
  if(currentChatRun()&&d.conversationId!==mediaConversation){toast('Wait for the current task to finish.');return;}
  if(d.conversationId!==mediaConversation)openWorkspaceConversation(d.conversationId);
  if(state.studioId)leaveDramaStudio();
  shortDrama=d;state.page='workspace';state.assetsOpen=false;
  selectProductAsset(id,false);setView(view);
  if(view==='canvas'){const node=$(`[data-node="${CSS.escape(id)}"]`);if(node)focusCanvasNode(node,false);}
  persistShortDrama();
}
function enterDramaStudio(id,assetId) {
  const d=dramaById(id);if(!d||d.deleted)return;
  if(currentChatRun() && d.conversationId!==mediaConversation){toast('Wait for the current task to finish.');return;}
  // Reopen its existing conversation, never create a second assistant thread.
  if(d.conversationId!==mediaConversation)openWorkspaceConversation(d.conversationId);
  state.studioNavigationEpoch=(state.studioNavigationEpoch||0)+1;
  prepareDramaStudioContext(id);shortDrama=d;state.assetsOpen=false;state.page='workspace';state.view='canvas';
  canvasGroup=[];clearQuickSelection();
  const reference=assetId&&studioAssetInfo(asset(assetId),d)?.entity;
  if(assetId){state.selected=assetId;revealStudioAsset(d,assetId);if(reference){d.workspaceView='canvas';d.workspacePhase=d.phase;state.selected='';state.canvasInitialized=false;}}
  render();
  if(assetId&&!reference){const node=$(`[data-node="${CSS.escape(assetId)}"]`);if(node)focusCanvasNode(node,false);}
  ensureStudioCanvasVisible();
  persistShortDrama();
}
function leaveDramaStudio() {
  state.studioNavigationEpoch=(state.studioNavigationEpoch||0)+1;
  rememberDramaStudioCanvas();persistShortDrama();state.studioId=null;
  Object.assign(state,projectCanvasCheckpoint||{canvasInitialized:false,positions:{},selected:'',canvasFocusOrigin:null});
  state.view='canvas';state.page='workspace';canvasGroup=[];clearQuickSelection();render();
}
function dramaStudioReturnControl() {return studioResumeControl();}
function dramaStudioChatContext() {
  const d=dramaById(state.studioId);if(!d)return '';
  return `<div class="studio-chat-context">${icon('canvas')}<span title="${esc(d.brief.title)}">${esc(d.brief.title)}</span><button data-studio-action="exit" title="Return to project canvas" aria-label="Return to project canvas">${icon('close')}</button></div>`;
}
function projectDramaStudio() {
  // History belongs in the conversation picker, not as repeated canvas nodes.
  return dramaSessions.get(mediaConversation)||[...dramaSessions.values()].at(-1);
}
function openOrCreateDramaStudio() {
  const d=dramaSessions.get(mediaConversation);
  if(d&&!d.deleted){d.productionStarted=true;resumeStudio(d);return;}
  if(d?.deleted){startShortDrama('Create a short drama',{onCanvas:true,scriptOnly:false,nodePosition:state.pendingStudioNodePosition});return;}
  startShortDrama('Create a short drama',{onCanvas:true,inConversation:true,scriptOnly:false,nodePosition:state.pendingStudioNodePosition});
}
function dramaStudioNodes() {
  const d=projectDramaStudio();
  if(!d||d.deleted||d.scriptOnly&&!d.productionStarted)return '';
  return [d].map(d=>{
    const items=state.assets.filter(a=>(a.dramaId||a.sourceStudioId)===d.id),portraits=items.filter(a=>a.kind==='image').slice(0,3);
    const [x,y]=d.nodePosition||[1300,0];
    return `<article class="canvas-module studio-project-node" style="left:${x}px;top:${y}px;width:440px;height:292px" data-studio-node="${d.id}" tabindex="0" aria-label="Short Drama Studio: ${esc(d.brief.title)}">
      <header>${icon('canvas')}<span>Short Drama Studio</span><button data-studio-container-reference="${d.id}" title="Add to reference" aria-label="Reference short drama project">${icon('quote')}</button>${icon('right')}</header><h3>${esc(d.brief.title)}</h3>
      <div class="studio-node-art">${portraits.length?portraits.map(a=>`<img src="${esc(img(a.id))}" alt="${esc(a.name)}">`).join(''):`${icon('video')}${icon('image')}${icon('doc')}`}</div>
      <footer><span>${d.brief.episodes} episodes · ${items.length} assets</span><button data-studio-enter="${d.id}">Open studio ${icon('right')}</button></footer>
    </article>`;
  }).join('');
}
function studioSection(label,glyph,x,y,w,h,body,action='') {
  return `<section class="canvas-module studio-section" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><h2>${icon(glyph)}${label}${action}</h2>${body}</section>`;
}
function dramaStudioWorld(d) { return studioProductionWorld(d); }
function dramaStudioStage() {
  const d=dramaById(state.studioId);if(!d){state.studioId=null;return canvasStage();}
  const canvas=studioWorkspaceView(d)==='canvas';
  return `<section class="stage canvas-stage drama-studio-stage" data-studio-id="${d.id}" aria-label="Short Drama Studio canvas">
    <header class="studio-header">${workspaceAssetsTrigger()}${studioWorkspaceSwitch()}<strong class="studio-project-title">${esc(d.brief.title)}</strong></header>
    ${studioWorkspaceNavigation(d)}
    ${canvas?`<div class="canvas-viewport"><div class="canvas-world" style="transform:translate(${state.canvasX}px,${state.canvasY}px) scale(${state.canvasScale})">${dramaStudioWorld(d)}</div></div>
    <div class="canvas-floating-actions" role="group" aria-label="Asset actions" hidden></div>
    <div class="studio-canvas-recovery" hidden><strong>Your content is outside the view</strong><button data-studio-work="fit">Show all content</button></div>
    <div class="studio-bottom-label">Drag to select · Option + drag to pan</div>
    <div class="canvas-zoom"><button data-studio-work="fit">Fit canvas</button><button data-action="zoom-out" aria-label="Zoom out">${icon('minus')}</button><button data-action="fit-canvas">${Math.round(state.canvasScale*100)}%</button><button data-action="zoom-in" aria-label="Zoom in">${icon('plus')}</button></div>`:studioWorkspaceContent(d)}
  </section>`;
}
function dramaAssetLocationControl(a) {
  const location=a.id===a.dramaId+'-script'?'preview':'studio';
  return a.dramaId?`<button class="studio-asset-location" data-studio-locate="${esc(a.id)}" aria-label="Locate ${esc(a.name)} in ${location}" title="Locate in ${location}">${icon('canvas')}</button>`:'';
}
function studioEntityEditor(kind,index) {
  const d=dramaById(state.studioId),c=(kind==='character'?d.characters:d.scenes)[index];
  if(!c)return;
  const root=$('#modal-root');
  root.innerHTML=`<div class="modal-backdrop"><section class="modal studio-entity-modal" role="dialog" aria-modal="true" aria-label="Edit ${kind}"><header><h2>Edit ${kind}</h2><button type="button" data-studio-action="close-modal" aria-label="Close">${icon('close')}</button></header><form id="studio-entity-form" data-kind="${kind}" data-index="${index}"><label>Name<input name="name" value="${esc(c.name)}" required maxlength="80"></label><label>${kind==='character'?'Role':'Scene description'}<textarea name="description" required>${esc(kind==='character'?c.role:c.description)}</textarea></label>${kind==='character'?`<label>Appearance<textarea name="look">${esc(c.look)}</textarea></label>`:''}<div class="studio-impact-review" aria-live="polite"></div><button type="submit" class="drama-button primary">Review changes</button></form></section></div>`;
  $('input',root).focus();
}
// Studio controls use the same render, media preview, chat and asset actions as Omni.
document.addEventListener('click',e=>{
  const control=e.target.closest('[data-studio-enter],[data-studio-action],[data-studio-locate],[data-studio-entity],[data-studio-add],[data-studio-preview],[data-studio-episode],[data-studio-pin]');
  if(!control)return;e.preventDefault();e.stopImmediatePropagation();
  if(control.dataset.studioEnter){enterDramaStudio(control.dataset.studioEnter);return;}
  if(control.dataset.studioLocate){focusStudioAsset(control.dataset.studioLocate);return;}
  if(control.dataset.studioPreview){openProductPreview(control.dataset.studioPreview);return;}
  if(control.dataset.studioEntity){studioEntityEditor(...control.dataset.studioEntity.split(':'));return;}
  if(control.dataset.studioAdd){
    const d=dramaById(state.studioId),kind=control.dataset.studioAdd,list=kind==='character'?d.characters:d.scenes;
    const id=d.id+'-'+kind+'-'+Date.now(),name=`New ${kind}`;
    const c=kind==='character'?{name,role:'Define their role in the story.',look:'Describe a consistent appearance.',image:'city-keyframe',assetId:id}:{name,description:'Describe the setting and lighting.',image:'canyon',assetId:id};
    list.push(c);upsertDramaAsset({id,name,file:name+'.png',kind:'image',origin:'generated',dramaId:d.id,poster:img(c.image),model:'Sample reference · demo'});
    state.canvasInitialized=false;persistShortDrama();render();studioEntityEditor(kind,list.length-1);return;
  }
  if(control.dataset.studioEpisode!==undefined){shortDrama.episode=+control.dataset.studioEpisode;persistShortDrama();render();scrollChat();return;}
  if(control.dataset.studioPin){const a=asset(control.dataset.studioPin);a.showOnProjectCanvas=true;persistShortDrama();leaveDramaStudio();toast('Shown on project canvas · same asset');return;}
  const action=control.dataset.studioAction;
  if(action==='exit')leaveDramaStudio();
  if(action==='return')resumeStudio(dramaById(state.studioId)||dramaSessions.get(mediaConversation));
  if(action==='close-modal')closeModal();
  if(action==='review')reviewStudioInChat();
  if(action==='create')openOrCreateDramaStudio();
},true);
document.addEventListener('dblclick',e=>{const node=e.target.closest('[data-studio-node]');if(node){e.preventDefault();e.stopImmediatePropagation();enterDramaStudio(node.dataset.studioNode);}},true);
document.addEventListener('keydown',e=>{const n=e.target.closest('[data-studio-node]');if(n&&e.key==='Enter'){e.preventDefault();enterDramaStudio(n.dataset.studioNode);}},true);
document.addEventListener('submit',e=>{
  if(e.target.id!=='studio-entity-form')return;e.preventDefault();e.stopImmediatePropagation();
  const f=e.target,d=dramaById(state.studioId),c=(f.dataset.kind==='character'?d.characters:d.scenes)[+f.dataset.index],data=new FormData(f);
  const next={name:data.get('name').trim(),description:data.get('description').trim(),look:String(data.get('look')||'').trim()};
  if(!next.name||!next.description)return;
  const changed=next.name!==c.name||next.description!==(f.dataset.kind==='character'?c.role:c.description)||(f.dataset.kind==='character'&&next.look!==c.look);
  if(!changed){closeModal();return;}
  const affected=d.boards.flatMap((shots,ep)=>shots.filter(s=>s.characterIds?.includes(c.assetId)||s.sceneId===c.assetId).map(shot=>({shot,ep})));
  const signature=JSON.stringify(next);
  if(f.dataset.reviewed!==signature){
    f.dataset.reviewed=signature;
    const episodes=[...new Set(affected.map(x=>x.ep+1))];
    $('.studio-impact-review',f).innerHTML=`<strong>${affected.length?`${affected.length} linked shots · ${episodes.length} episodes`:'No linked shots yet'}</strong><p>${affected.length?`Applies to Episode ${episodes.join(', ')}. Linked references and storyboard text will update. Existing clips stay available and will be marked for review.`:'Updates this shared reference for future shots.'}</p>`;
    $('button[type="submit"]',f).textContent='Apply changes';return;
  }
  const oldName=c.name;c.name=next.name;
  if(f.dataset.kind==='character'){c.role=next.description;c.look=next.look;}else c.description=next.description;
  affected.forEach(({shot,ep})=>{
    if(oldName&&oldName!==c.name)shot.description=shot.description.split(oldName).join(c.name);
    if(studioShotAsset(d,ep,d.boards[ep].indexOf(shot)))shot.referenceNeedsReview=true;
    shot.draftNeedsUpdate=true;
  });
  const a=asset(c.assetId);a.name=c.name;a.file=c.name+'.png';a.prompt=c.look||c.description;markAssetUpdated(a.id);
  shortDrama=d;updateDramaDesignDoc();if(d.boards.length)updateDramaBoardsDoc();
  closeModal();persistShortDrama();render();toast('Reference updated · linked clips marked for review');
},true);
document.addEventListener('pointerup',()=>{rememberDramaStudioCanvas();if(state.studioId)persistShortDrama();});

function syncStudioEntityPositions() {
  if(!state.studioId)return;
  $$('.studio-entity-detail').forEach(detail=>{const n=$(`[data-node="${CSS.escape(detail.dataset.studioDetail)}"]`);if(n){detail.style.left=n.style.left;detail.style.top=(parseFloat(n.style.top)+180)+'px';}});
}
document.addEventListener('pointermove',syncStudioEntityPositions);

document.addEventListener('input',e=>{
  const f=e.target.closest('#studio-entity-form');if(!f)return;
  delete f.dataset.reviewed;$('.studio-impact-review',f).innerHTML='';$('button[type="submit"]',f).textContent='Review changes';
});
