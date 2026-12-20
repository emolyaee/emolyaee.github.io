/* References attach context; local editors act on explicit objects. */
let assetBatch = new Set();
let clipBatch = [];
let referenceDrag = null;
function addObjectReferences(refs) {
  closeReferenceNote();clearQuickSelection();
  for(const ref of refs.filter(Boolean)) addDraftReference({...ref,role:'reference'}, {consumeMention:false});
}
function syncObjectSelection() {
  $$('.asset-item[data-asset]').forEach(el=>el.classList.toggle('batch-selected',assetBatch.has(el.dataset.asset)));
  $$(quickClipSelector).forEach(el=>{
    const ref=quickElementRef(el);
    el.classList.toggle('batch-selected',!!ref&&clipBatch.some(r=>quickKey(r)===quickKey(ref)));
  });
}
function clipReferencesForContext(el) {
  const ref=quickElementRef(el);
  if(!ref)return [];
  if(!clipBatch.some(r=>quickKey(r)===quickKey(ref)))clipBatch=[ref];
  clipBatch=clipBatch.filter(quickReferenceExists);
  syncObjectSelection();
  return clipBatch;
}
function objectDragReferences(el) {
  const clip=el.closest(quickClipSelector);
  if(clip)return clipReferencesForContext(clip);
  const row=el.closest('[data-asset]');
  if(row){
    const ids=assetBatch.has(row.dataset.asset)?[...assetBatch]:[row.dataset.asset];
    return ids.map(captureAssetReference).filter(Boolean);
  }
  return [];
}
function objectLocalEdit(node,shot) {
  closeReferenceNote();closeReferencePicker();hideTextQuoteAction();
  clearQuickSelection();
  if(shot){
    const ref=quickStoryboardRef(node,shot);
    if(ref)openQuickInput([ref],'node');
  } else if(asset(node.dataset.node).kind!=='project') {
    selectCanvasNodes([node.dataset.node],false);
    syncCanvasAssetEditor({reopen:true,mode:'edit',focus:true});
  }
}
document.addEventListener('click',e=>{
  const action=e.target.closest('[data-canvas-edit]');
  if(action){e.preventDefault();e.stopImmediatePropagation();const node=$(`[data-node="${CSS.escape(action.dataset.canvasEdit)}"]`);if(node)objectLocalEdit(node);return;}
  if(e.target.closest('#quick-edit-root,.popover,.reference-note-popover')||state.page!=='workspace')return;
  const row=e.target.closest('.asset-item[data-asset]');
  if(row){
    const id=row.dataset.asset;
    if(e.metaKey||e.ctrlKey||e.shiftKey){
      e.preventDefault();e.stopImmediatePropagation();
      if(!assetBatch.size&&state.selected)assetBatch.add(state.selected);
      if(assetBatch.has(id))assetBatch.delete(id);else assetBatch.add(id);
      syncObjectSelection();return;
    }
    assetBatch=new Set([id]);syncObjectSelection();
  }
  const clip=e.target.closest(quickClipSelector);
  if(clip&&!clip.closest('.canvas-node')&&!e.target.closest(quickControls)) {
    const ref=quickElementRef(clip);if(!ref)return;
    if(e.metaKey||e.ctrlKey||e.shiftKey){
      e.preventDefault();e.stopImmediatePropagation();
      if(!clipBatch.length){const previous=quickTrackRef(ref.track||'v1',state.shotIndex);if(previous)clipBatch.push(previous);}
      clipBatch=clipBatch.some(r=>quickKey(r)===quickKey(ref))?clipBatch.filter(r=>quickKey(r)!==quickKey(ref)):[...clipBatch,ref];
      clearQuickSelection();syncObjectSelection();return;
    }
    clipBatch=[ref];clearQuickSelection();syncObjectSelection();
  }
},true);
// Native asset/clip drag keeps existing track insertion and reordering behavior.
document.addEventListener('dragstart',e=>{
  if(e.target.closest('.asset-item[data-asset]')){e.preventDefault();return;}
  referenceDrag=null;
  const refs=objectDragReferences(e.target);
  if(refs.length)e.dataTransfer.setData('application/x-omni-references',JSON.stringify(refs));
},true);
document.addEventListener('dragover',e=>{
  if(!e.target.closest('#chat-form')||!e.dataTransfer.types.includes('application/x-omni-references'))return;
  e.preventDefault();e.stopImmediatePropagation();e.dataTransfer.dropEffect='copy';$('#chat-form').classList.add('reference-drop-ready');
},true);
document.addEventListener('dragleave',e=>{
  if(!e.relatedTarget?.closest?.('#chat-form'))$('#chat-form')?.classList.remove('reference-drop-ready');
});
document.addEventListener('drop',e=>{
  if(!e.target.closest('#chat-form')||!e.dataTransfer.types.includes('application/x-omni-references'))return;
  e.preventDefault();e.stopImmediatePropagation();$('#chat-form').classList.remove('reference-drop-ready');
  try{const refs=JSON.parse(e.dataTransfer.getData('application/x-omni-references'));if(Array.isArray(refs))addObjectReferences(refs.filter(ref=>state.assets.some(a=>a.id===ref.assetId)));}catch{}
  dragData=null;
},true);
document.addEventListener('dragend',()=>{$('#chat-form')?.classList.remove('reference-drop-ready');});
// Canvas already has pointer-based dragging. Dropping in chat restores its layout
// and attaches the selected assets rather than moving them behind the chat pane.
document.addEventListener('pointermove',e=>{
  if(pointer?.type!=='node')return;
  const form=$('#chat-form');if(!form)return;
  const box=form.getBoundingClientRect();
  form.classList.toggle('reference-drop-ready',e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom);
},true);
document.addEventListener('pointerup',e=>{
  if(pointer?.type!=='node'||!pointer.moved||!e.target.closest('#chat-form'))return;
  const refs=pointer.nodes.map(entry=>captureAssetReference(entry.item.dataset.node)).filter(Boolean);
  for(const entry of pointer.nodes){state.positions[entry.item.dataset.node]=[entry.x,entry.y];entry.item.style.left=entry.x+'px';entry.item.style.top=entry.y+'px';}
  pointer=null;$('#chat-form')?.classList.remove('reference-drop-ready');
  addObjectReferences(refs);positionCanvasProductToolbar();
},true);

// Pointer-based asset dragging works consistently in embedded browsers too.
document.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button:not(.asset-item),input,textarea')&&!e.target.closest('.asset-item'))return;
  const row=e.target.closest('.asset-item[data-asset]');
  if(row)referenceDrag={x:e.clientX,y:e.clientY,refs:objectDragReferences(row),moved:false};
},true);
document.addEventListener('pointermove',e=>{
  if(!referenceDrag)return;
  referenceDrag.moved ||= Math.hypot(e.clientX-referenceDrag.x,e.clientY-referenceDrag.y)>6;
  if(referenceDrag.moved){
    let ghost=$('.floating-drag-ghost');
    if(!ghost){ghost=document.createElement('div');ghost.className='floating-drag-ghost';ghost.textContent=referenceDrag.refs.length>1?`${referenceDrag.refs.length} assets`:referenceDrag.refs[0]?.label;document.body.append(ghost);}
    ghost.style.left=e.clientX+13+'px';ghost.style.top=e.clientY+13+'px';
  }
  const form=$('#chat-form'),box=form?.getBoundingClientRect();
  form?.classList.toggle('reference-drop-ready',referenceDrag.moved&&!!box&&e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom);
},true);
document.addEventListener('pointerup',e=>{
  const pending=referenceDrag;referenceDrag=null;
  $('.floating-drag-ghost')?.remove();
  $('#chat-form')?.classList.remove('reference-drop-ready');
  if(!pending?.moved)return;
  e.preventDefault();e.stopImmediatePropagation();ignoreAssetClickUntil=Date.now()+250;
  const target=document.elementFromPoint(e.clientX,e.clientY);
  if(target?.closest('#chat-form'))addObjectReferences(pending.refs);
  else {
    const track=target?.closest('[data-track]');
    if(track||target?.closest('.preview-timeline')){
      const lane=track?.dataset.track||'v1';
      const compatible=pending.refs.filter(ref=>productCapabilities(asset(ref.assetId)).includes('add-track')&&(lane.startsWith('a')?ref.assetKind==='audio':ref.assetKind!=='audio'));
      for(const ref of compatible)addTrack(ref.assetId,lane);
      if(!compatible.length)toast('这些素材不适用于此轨道');
    } else if(target?.closest('.canvas-viewport')){
      const vp=$('.canvas-viewport').getBoundingClientRect();
      pending.refs.forEach((ref,i)=>{state.positions[ref.assetId]=[(e.clientX-vp.left-state.canvasX)/state.canvasScale+i*28,(e.clientY-vp.top-state.canvasY)/state.canvasScale+i*28];});
      render();
    }
  }
  dragData=null;
},true);
document.addEventListener('pointercancel',()=>{referenceDrag=null;$('.floating-drag-ghost')?.remove();$('#chat-form')?.classList.remove('reference-drop-ready');});
