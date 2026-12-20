/* Host interaction adapter for the latest studio proposal. Media/CLI calls are simulated. */
function studioRouteAsset(id,{view=state.view,keepLibrary=false}={}) {
  const a=state.assets.find(a=>a.id===id),d=a&&dramaById(a.dramaId||a.sourceStudioId);if(!d)return false;
  if(view==='canvas'){
    d.productionStarted=true;
    if(a.kind==='document')enterDramaStudio(d.id,id);else focusStudioAsset(id,{keepLibrary});
    if(keepLibrary){state.assetsOpen=true;syncAssetsPanel();}
  }else if(view==='timeline'){
    state.page='workspace';state.view='timeline';selectProductAsset(id);revealTimelineLibraryAsset(id);
    bindProductMedia();
  }else{selectProductAsset(id,false);setView('preview');}
  return true;
}
function studioGuiForm(html){return html.replace(/id="drama-(brief|script|cast|board)-form"/g,'id="studio-gui-$1-form"');}
function studioEditableScript(d){
  const ep=d.episode||0,s=d.scripts[ep];
  return `<div class="studio-page-heading"><h2>Script</h2><button data-studio-preview="${d.id}-script">Preview document</button></div>${studioEpisodeRail(d)}<form id="studio-script-save-form" class="studio-shot-edit" data-episode="${ep}"><label>Episode title<input name="title" value="${esc(s.title)}" required></label><label>Script<textarea name="body" rows="15" required>${esc(s.body)}</textarea></label><button type="submit">Save script</button></form>`;
}
function studioScriptPage(d){
  if(!d.scripts?.length)return `<div class="studio-page-heading"><h2>Start your short drama</h2><button data-action="attach">Import script or novel</button></div>${d.brief.mode==='idea'?'<div class="studio-story-prompts" aria-label="Story prompts"><span>Try an idea</span><button data-studio-story-prompt="A curious cat discovers a hidden kingdom after midnight.">Fantasy adventure</button><button data-studio-story-prompt="A night-shift worker finds a message from tomorrow and has one night to change it.">Urban mystery</button><button data-studio-story-prompt="Two rivals agree to a fake relationship and slowly uncover a shared past.">Slow-burn romance</button></div>':''}${studioGuiForm(dramaBriefCard())}`;
  if(d.phase>=2)return studioEditableScript(d);
  return `<div class="studio-page-heading"><h2>Script</h2><button data-studio-preview="${d.id}-script">Preview document</button></div><p class="studio-shared-note">The same script document in Assets · edits stay connected to Omni.</p>${studioGuiForm(dramaScriptCard()).replace('Make this script','Prepare cast & scenes').replace('Confirm script','Prepare cast & scenes')}`;
}
function studioGuiProgress(d){
  if(d.generationRequest)return studioGenerationCard(d);
  if(!d.pending)return '';
  const run=state.initialGeneration;
  return `<div class="studio-gui-progress" role="status">${icon('sparkles')}<span>${run?.status==='stopped'?'Paused':'Working'} · ${dramaPhases[d.phase]||'Short drama'}</span>${run?.status==='stopped'?dramaButton('resume','Resume'):''}</div>`;
}
function studioGuiFooter(d){
  if(d.phase!==2||d.pending)return '';
  return `<div class="studio-gui-footer"><button data-studio-build-boards>Confirm cast & scenes</button></div>`;
}
function studioPreviewStoryboard(d,ep){
  const shots=d.boards[ep]||[];if(!shots.length)return;
  const id=d.id+'-previs-'+ep;
  upsertDramaAsset({id,dramaId:d.id,kind:'project',origin:'generated',name:d.brief.title+' · Episode '+(ep+1)+' storyboard preview',file:'Episode '+(ep+1)+' Storyboard.project',image:asset(shots[0].source).image||shots[0].source,shots:shots.map((s,i)=>({id:id+'-'+i,asset:s.source,name:s.name,duration:s.duration,description:s.description,volume:80})),projectSettings:{},duration:shots.reduce((n,s)=>n+s.duration,0),model:'Sample storyboard preview'});
  persistShortDrama();openProductPreview(id);
}
function studioAdoptSkill(){
  const legacy=state.composerChoices.experts.includes('Short Drama Expert');
  state.composerChoices.experts=state.composerChoices.experts.filter(x=>x!=='Short Drama Expert');
  if(legacy&&!state.composerChoices.skills.includes('Short drama'))state.composerChoices.skills.push('Short drama');
}
function studioMissingReferences(d,request){
  const shots=request.scope==='shot'?[d.boards[request.ep]?.[request.index]]:request.scope==='episode'?d.boards[request.ep]||[]:d.boards.flat();
  return [...new Set(shots.filter(Boolean).flatMap(s=>[...(s.characterIds||[]),s.sceneId]).filter(id=>id&&!state.assets.some(a=>a.id===id)))];
}
function studioLogEdit(d,prompt,text,refs){
  if(d.conversationId===mediaConversation)d.turns.push({role:'user',text:prompt,references:structuredClone(refs)},{role:'assistant',text});
  else state.messages.push({prompt,response:text,references:structuredClone(refs)});
}
function studioDeleteAssetDialog(id){
  const a=state.assets.find(x=>x.id===id);if(!a)return;
  const d=dramaById(a.dramaId);if(!d)return;
  const uses=d.boards.flatMap((shots,ep)=>shots.flatMap((s,i)=>[s.boundAssetId,s.generatedAssetId,...(s.characterIds||[]),s.sceneId].includes(id)?[`Episode ${ep+1} · Shot ${i+1}`]:[]));
  modal(`<h2>Delete ${esc(a.name)}?</h2><p>This deletes the same asset from the studio canvas and Agent Assets.${uses.length?` Used by ${uses.map(esc).join(', ')}. These references will need replacement.`:''} Existing timeline edits are preserved; deleted media will be marked unavailable. You can undo this deletion.</p><div class="modal-actions"><button data-action="close-modal">Cancel</button><button class="primary" data-studio-delete-asset="${id}">Delete asset</button></div>`);
}
function studioRestoreAssetUndo(record,reverse){
  const current=state.assets.find(a=>a.id===record.id);
  reverse.push({kind:'studio-asset',id:record.id,asset:current?structuredClone(current):null});
  state.assets=state.assets.filter(a=>a.id!==record.id);if(record.asset)state.assets.push(structuredClone(record.asset));
  persistShortDrama();save();render();toast(record.asset?'Asset restored in canvas and Assets':'Asset deleted from canvas and Assets');
}
function studioContainerSelection(id){
  state.selectedStudioId=id;state.selected='';canvasGroup=[];clearQuickSelection();
  $$('.studio-project-node').forEach(n=>{const selected=n.dataset.studioNode===id;n.classList.toggle('selected',selected);n.setAttribute('aria-selected',String(selected));});
}
function studioContainerReference(id){const d=dramaById(id);if(d)addDraftReference({target:'studio',targetId:id,studioId:id,objectType:'studio',project_id:id,label:d.brief.title,role:'reference'},{consumeMention:false});}
function studioContainerMenu(action){
  const d=dramaById(state.selectedStudioId);if(!d)return;
  if(action==='open')return enterDramaStudio(d.id);
  if(action==='reference')return studioContainerReference(d.id);
  if(action==='delete'){
    const count=state.assets.filter(a=>(a.dramaId||a.sourceStudioId)===d.id).length;
    modal(`<h2>Delete this short drama project?</h2><p>This removes the container and its ${count} assets from the studio and Agent Assets. Existing timeline edits are retained but deleted media will be unavailable. This deletion can be undone.</p><div class="modal-actions"><button data-action="close-modal">Cancel</button><button class="primary" data-studio-delete-container="${d.id}">Delete project</button></div>`);
  }
}
function studioRestoreContainerUndo(record,reverse){
  const d=dramaById(record.id);if(!d)return;
  reverse.push({kind:'studio-container',id:d.id,deleted:!!d.deleted,assets:structuredClone(state.assets.filter(a=>(a.dramaId||a.sourceStudioId)===d.id))});
  d.deleted=record.deleted;state.assets=state.assets.filter(a=>(a.dramaId||a.sourceStudioId)!==d.id);state.assets.push(...structuredClone(record.assets));
  persistShortDrama();save();render();
}
document.addEventListener('pointerdown',e=>{const n=e.target.closest('[data-studio-node]');if(n&&e.button===0&&!e.target.closest('button')){e.stopImmediatePropagation();studioContainerSelection(n.dataset.studioNode);}},true);
document.addEventListener('pointerdown',e=>{if(e.target.closest('[data-node],[data-asset]'))state.selectedStudioId=null;},true);
document.addEventListener('contextmenu',e=>{
  const n=e.target.closest('[data-studio-node]');if(!n)return;e.preventDefault();e.stopImmediatePropagation();studioContainerSelection(n.dataset.studioNode);
  popover({getBoundingClientRect:()=>({left:e.clientX,top:e.clientY,bottom:e.clientY})},[{value:'studio-container-open',label:'Open studio',icon:'canvas'},{value:'studio-container-reference',label:'Add to reference',icon:'quote'},{separator:true},{value:'studio-container-delete',label:'Delete project…',icon:'trash'}]);
},true);
document.addEventListener('click',e=>{
  const idea=e.target.closest('[data-studio-story-prompt]');if(idea){e.preventDefault();const form=$('#studio-gui-brief-form'),d=dramaById(state.studioId);if(form&&d){form.elements.story.value=idea.dataset.studioStoryPrompt;d.brief.story=idea.dataset.studioStoryPrompt;persistShortDrama();}return;}
  const previs=e.target.closest('[data-studio-previs]');if(previs){e.preventDefault();e.stopImmediatePropagation();studioPreviewStoryboard(dramaById(state.studioId),+previs.dataset.studioPrevis);return;}
  const containerDelete=e.target.closest('[data-studio-delete-container]');if(containerDelete){
    e.preventDefault();e.stopImmediatePropagation();const d=dramaById(containerDelete.dataset.studioDeleteContainer);if(!d)return;
    state.undoStack.push({kind:'studio-container',id:d.id,deleted:!!d.deleted,assets:structuredClone(state.assets.filter(a=>(a.dramaId||a.sourceStudioId)===d.id))});state.redoStack=[];
    d.deleted=true;state.assets=state.assets.filter(a=>(a.dramaId||a.sourceStudioId)!==d.id);state.selectedStudioId=null;state.selected='';closeModal();persistShortDrama();save();render();return;
  }
  const transfer=e.target.closest('[data-studio-transfer]'),ref=e.target.closest('[data-studio-container-reference]'),del=e.target.closest('[data-studio-delete-asset]'),boards=e.target.closest('[data-studio-build-boards]');
  if(!(transfer||ref||del||boards))return;e.preventDefault();e.stopImmediatePropagation();
  if(transfer){const d=dramaById(transfer.dataset.studioTransfer);d.productionStarted=true;enterDramaStudio(d.id,transfer.dataset.studioTransferAsset);return;}
  if(ref)return studioContainerReference(ref.dataset.studioContainerReference);
  if(boards){if(currentChatRun())return;const d=dramaById(state.studioId);shortDrama=d;d.turns.push({role:'user',text:'Cast and scenes confirmed. Build the storyboard.'});dramaRun('dramaBoards',()=>finishDramaStep('dramaBoards'));return;}
  if(del){const a=state.assets.find(a=>a.id===del.dataset.studioDeleteAsset);if(!a)return;state.undoStack.push({kind:'studio-asset',id:a.id,asset:structuredClone(a)});state.redoStack=[];state.assets=state.assets.filter(x=>x.id!==a.id);state.selected='';closeModal();persistShortDrama();save();render();toast('Deleted from studio canvas and Agent Assets · Undo available');}
},true);
document.addEventListener('submit',e=>{
  if(e.target.id==='studio-script-save-form'){
    e.preventDefault();e.stopImmediatePropagation();const d=dramaById(state.studioId),f=new FormData(e.target),ep=+e.target.dataset.episode;
    d.scripts[ep]={title:f.get('title').trim(),body:f.get('body').trim()};shortDrama=d;d.scriptNeedsReview=!!d.boards[ep]?.length;
    dramaDoc(d.id+'-script',d.brief.title+' — Script',dramaScriptBlocks());persistShortDrama();render();toast('Script saved · existing storyboards and clips retained');return;
  }
  if(!/^studio-gui-(brief|script|cast|board)-form$/.test(e.target.id))return;e.preventDefault();e.stopImmediatePropagation();
  if(currentChatRun())return toast('Wait for the current task to finish.');
  const original=e.target.id;e.target.id=original.replace('studio-gui-','drama-');
  shortDrama=dramaById(state.studioId);try{dramaAdvance(e.target);}finally{e.target.id=original;}
},true);
document.addEventListener('change',e=>{
  const form=e.target.closest('#studio-gui-brief-form');if(!form||!['mode','source'].includes(e.target.name))return;
  const f=new FormData(form),d=dramaById(state.studioId);for(const key of ['title','story','mode','source','style','ratio','region'])if(f.has(key))d.brief[key]=String(f.get(key));d.brief.episodes=+f.get('episodes');d.brief.length=+f.get('length');
  if(e.target.name==='source'&&d.brief.mode==='script')d.brief.story=state.assets.find(a=>a.id===d.brief.source)?.text||d.brief.story;
  persistShortDrama();render();
});
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select,[contenteditable=true]'))return;
  if(e.key==='Escape'&&state.studioId&&state.view==='canvas'&&!state.canvasFocusOrigin&&!state.assetsOpen&&!$('.modal,.popover')){e.preventDefault();e.stopImmediatePropagation();leaveDramaStudio();}
},true);
