/* Structured views inside the studio node; all references use shared asset IDs. */
const studioViews=[['script','Script'],['cast','Cast & scenes'],['episodes','Episodes'],['canvas','Canvas']];
function studioWorkspaceView(d) {
  const fallback=d.phase>=3?'episodes':'cast';
  if(d.phase<2){d.workspaceView='script';d.workspacePhase=d.phase;}
  if(d.workspacePhase!==d.phase){d.workspaceView=d.workspaceView==='canvas'?'canvas':fallback;d.workspacePhase=d.phase;d.detailShot=null;}
  if(!studioViews.some(([key])=>key===d.workspaceView))d.workspaceView=fallback;
  return d.workspaceView;
}
function revealStudioAsset(d,id) {
  let view=id===d.id+'-script'?'script':'canvas';
  if(id===d.id+'-design'||[...d.characters,...d.scenes].some(c=>c.assetId===id))view='cast';
  else if(id===d.id+'-boards')view='episodes';
  else {
    const ep=d.projectIds.indexOf(id);
    if(ep>=0){view='episodes';d.episode=ep;d.detailShot=null;}
    else for(let e=0;e<d.boards.length;e++)for(let i=0;i<d.boards[e].length;i++)if(studioShotAsset(d,e,i)?.id===id){view='episodes';d.episode=e;d.detailShot=i;}
  }
  d.workspaceView=view;d.workspacePhase=d.phase;
}
function studioWorkspaceNavigation(d) {
  return `<nav class="studio-workspace-nav" aria-label="Studio sections">${studioViews.map(([key,label])=>`<button data-studio-view="${key}" aria-pressed="${studioWorkspaceView(d)===key}">${key==='canvas'?icon('canvas'):''}${label}</button>`).join('')}</nav>`;
}
function studioWorkspaceContent(d) {
  const view=studioWorkspaceView(d);
  const content=view==='script'?studioScriptPage(d):view==='cast'?studioCastPage(d):studioEpisodesPage(d);
  return `<div class="studio-content" data-studio-section="${view}">${studioGuiProgress(d)}${content}${view==='cast'?studioGuiFooter(d):''}<p class="studio-shared-note">${icon('assets')}Shared with project Assets · Generation uses sample media in this demo.</p></div>`;
}
function studioEmpty(title,description) {
  return `<section class="studio-page-empty">${icon('doc')}<h2>${title}</h2><p>${description}</p><button data-studio-work="review">Continue in chat</button></section>`;
}
function studioEpisodeRail(d) {
  return `<nav class="studio-episode-tabs" aria-label="Studio episodes">${(d.scripts||[]).map((s,i)=>`<button data-studio-select-episode="${i}" aria-pressed="${(d.episode||0)===i}"><small>EPISODE ${i+1}</small><strong>${esc(s.title)}</strong></button>`).join('')}</nav>`;
}
function studioCastPage(d) {
  const groups=[['character','Characters',d.characters],['scene','Scenes',d.scenes]];
  if(!d.characters.some(c=>c.assetId))return studioEmpty('Cast & scenes come next','Confirm the script in chat to create reusable character and scene references.');
  return groups.map(([kind,label,items])=>`<section class="studio-entity-group"><div class="studio-page-heading"><h2>${label} <small>${items.length}</small></h2><button data-studio-add="${kind}">${icon('plus')}Add ${kind}</button></div><div class="studio-entity-grid">${items.filter(c=>c.assetId&&state.assets.some(a=>a.id===c.assetId)).map(c=>{const i=items.indexOf(c),a=asset(c.assetId);return `<article class="studio-reference-card"><button class="studio-reference-image" data-studio-select-asset="${c.assetId}" aria-label="Locate ${esc(c.name)} on canvas"><img src="${esc(img(c.assetId))}" alt="${esc(c.name)}"></button><div><strong>${esc(c.name)}</strong><p>${esc(kind==='character'?c.role:c.description)}</p>${kind==='character'?`<small>${esc(c.look)}</small>`:''}<footer><button data-studio-entity="${kind}:${i}">${icon('controls')}Edit ${kind}</button>${addAssetToChatButton(a,'studio-reference-quote')}</footer></div></article>`;}).join('')}</div></section>`).join('');
}
function studioShotAsset(d,ep,index) {
  const shot=d.boards[ep]?.[index];return state.assets.find(a=>a.id===(shot?.boundAssetId||shot?.generatedAssetId||d.id+'-ep-'+ep+'-clip-'+index));
}
function studioReferenceChips(d,shot) {
  return [...d.characters.filter(c=>shot.characterIds?.includes(c.assetId)),...d.scenes.filter(s=>s.assetId===shot.sceneId)].map(c=>`<button class="studio-reference-chip" data-studio-preview="${c.assetId}" title="Preview ${esc(c.name)}"><img src="${esc(img(c.assetId))}" alt=""><span>${esc(c.name)}</span></button>`).join('');
}
function studioEpisodesPage(d) {
  if(!d.scripts?.length)return studioEmpty('Your episodes will appear here','Develop the script, then confirm cast and scenes to create the linked storyboard.');
  const ep=Math.min(d.episode||0,d.scripts.length-1),shots=d.boards[ep]||[],project=state.assets.find(a=>a.id===d.projectIds[ep]);
  const detail=Number.isInteger(d.detailShot)&&shots[d.detailShot];
  return `<div class="studio-page-heading"><div><span class="studio-eyebrow">EPISODES & STORYBOARD</span><h2>${detail?'Shot details':'Explore your episodes'}</h2></div>${project?`<button data-studio-preview="${project.id}">${icon('play')}Preview episode</button>`:''}</div>${studioEpisodeRail(d)}${d.phase>=3?'<button data-studio-work="add-episode">'+icon('plus')+'Add episode</button>':''}
    <div class="studio-episode-summary"><strong>${esc(d.scripts[ep].title)}</strong><span>${shots.length} shots · ${shots.reduce((n,s)=>n+s.duration,0)||d.brief.length}s · ${project?'Draft ready':shots.length?shots.filter((s,i)=>studioShotAsset(d,ep,i)).length+'/'+shots.length+' clips tried':'Awaiting storyboard'}</span>${shots.length?`<button data-studio-previs="${ep}">Preview storyboard</button>`:''}${project?`<button data-product-action="add-track" data-product-id="${project.id}">Add to current Timeline</button>`:''}${shots.length&&(!project||shots.some(s=>s.referenceNeedsReview||s.draftNeedsUpdate))?'<button data-studio-work="generate-episode">'+(project?(shots.some(s=>s.referenceNeedsReview)?'Regenerate affected shots':'Update episode draft'):'Generate remaining & assemble')+'</button>':''}</div>
    ${!shots.length?studioEmpty('Build this episode’s storyboard','Review and confirm cast & scenes in chat. The resulting shots will link back to these shared references.'):detail?studioShotDetail(d,ep,d.detailShot):`<div class="studio-shot-grid">${shots.map((shot,i)=>`<article class="studio-shot-card"><button data-studio-open-shot="${i}" aria-label="Open ${esc(shot.name)} details"><img src="${esc(img(studioShotAsset(d,ep,i)?.id||shot.source))}" alt="${esc(shot.name)}"><span>${i+1}</span></button><div><strong>${esc(shot.name)}<small>${shot.duration}s</small></strong><span class="studio-shot-status">${shot.referenceNeedsReview?(shot.reviewReason||'References changed')+' · regenerate':studioShotAsset(d,ep,i)?'Sample clip ready':'Storyboard reference'}</span><p>${esc(shot.description)}</p><div class="studio-chip-list">${studioReferenceChips(d,shot)}</div><button data-studio-open-shot="${i}">View shot details</button></div></article>`).join('')}</div>`}`;
}
function studioShotDetail(d,ep,index) {
  const shot=d.boards[ep][index],a=studioShotAsset(d,ep,index),previewId=a?.id||shot.source;
  return `<section class="studio-shot-detail"><button class="studio-back-link" data-studio-work="shots">${icon('left')}All shots</button><div class="studio-detail-layout"><article><span class="studio-eyebrow">EPISODE ${ep+1} · SHOT ${index+1} · ${shot.duration}s</span><h2>${esc(shot.name)}</h2><h3>Cast & scene references</h3><div class="studio-chip-list">${studioReferenceChips(d,shot)}</div><h3>Action, dialogue & generation prompt</h3>${studioShotEditForm(d,ep,index)}<button data-studio-work="discuss-shot">Discuss this shot</button>${!a||shot.referenceNeedsReview?`<p class="studio-shot-status">${shot.referenceNeedsReview?(shot.reviewReason||'References changed')+'. Review this shot before replacing its sample clip.':'Try this key shot before generating the rest of the episode.'}</p><button data-studio-work="generate-shot">${a?'Regenerate sample shot':'Generate sample shot'}</button>`:''}</article><aside><img src="${esc(img(previewId))}" alt="${esc(shot.name)}"><span>${a?'Generated sample clip':'Sample storyboard reference'}</span><button data-studio-preview="${previewId}">${icon('play')}Open in Preview</button>${a?`${addAssetToChatButton(a,'studio-detail-quote')}<button data-product-action="reprompt" data-product-id="${a.id}">${icon('sparkles')}Reprompt</button>`:''}</aside></div><nav class="studio-shot-strip" aria-label="Episode shots">${d.boards[ep].map((s,i)=>`<button data-studio-open-shot="${i}" aria-pressed="${i===index}" title="${esc(s.name)}"><img src="${esc(img(studioShotAsset(d,ep,i)?.id||s.source))}" alt="${esc(s.name)}"><span>Shot ${i+1} · ${s.duration}s</span></button>`).join('')}</nav></section>`;
}
function reviewStudioInChat() {
  state.chatCollapsed=false;render();
  const review=$('.drama-review')||$('.creation-progress');
  if(review)review.scrollIntoView({block:'start',behavior:'smooth'});else scrollChat();
  const input=$('input,textarea,select',review||$('#chat-form'));input?.focus({preventScroll:true});
}
function studioCanvasHasVisibleContent() {
  const vp=$('.drama-studio-stage .canvas-viewport');if(!vp)return true;
  const r=vp.getBoundingClientRect();
  return $$('.drama-studio-stage .canvas-module,.drama-studio-stage .canvas-node').some(node=>{const b=node.getBoundingClientRect();return b.right>r.left+20&&b.left<r.right-20&&b.bottom>r.top+20&&b.top<r.bottom-20;});
}
function syncStudioCanvasVisibility() {
  const recovery=$('.studio-canvas-recovery');if(recovery)recovery.hidden=studioCanvasHasVisibleContent();
}
function ensureStudioCanvasVisible() {
  if($('.drama-studio-stage .canvas-viewport')&&!studioCanvasHasVisibleContent())fitCanvas();
  syncStudioCanvasVisibility();
}
document.addEventListener('click',e=>{
  const control=e.target.closest('[data-studio-view],[data-studio-select-episode],[data-studio-open-shot],[data-studio-work]');
  if(!control)return;e.preventDefault();e.stopImmediatePropagation();
  const d=dramaById(state.studioId);if(!d)return;
  rememberDramaStudioCanvas();
  if(control.dataset.studioView){d.workspaceView=control.dataset.studioView;d.workspacePhase=d.phase;d.detailShot=null;state.selected='';canvasGroup=[];clearQuickSelection();}
  if(control.dataset.studioSelectEpisode!==undefined){d.episode=+control.dataset.studioSelectEpisode;d.detailShot=null;}
  if(control.dataset.studioOpenShot!==undefined)d.detailShot=+control.dataset.studioOpenShot;
  const action=control.dataset.studioWork;
  if(action==='review'){reviewStudioInChat();return;}
  if(action==='add-episode'){studioNewEpisodeDialog(d);return;}
  if(action==='generate-shot'||action==='generate-episode'){
    if(currentChatRun()){toast('Wait for the current task to finish.');return;}
    requestStudioGeneration(d,action==='generate-shot'?'shot':'episode');return;
  }
  if(action==='discuss-shot'){
    const ep=d.episode||0,shot=d.boards[ep]?.[d.detailShot],a=studioShotAsset(d,ep,d.detailShot);
    addObjectReferences([studioShotReference(d,ep,d.detailShot)]);
    $('#chat-prompt')?.focus({preventScroll:true});return;
  }
  if(action==='shots')d.detailShot=null;
  if(action==='assets'){state.assetsOpen=true;syncAssetsPanel();return;}
  if(action==='fit'){fitCanvas();rememberDramaStudioCanvas();persistShortDrama();return;}
  persistShortDrama();render();ensureStudioCanvasVisible();
},true);

// Keep reading views current while the shared conversation form is edited.
document.addEventListener('input',e=>{
  if(!e.target.closest('#drama-brief-form,#drama-script-form,#drama-cast-form,#drama-board-form'))return;
  const stage=$('.drama-studio-stage'),content=$('.studio-content');
  if(!stage||!content)return;
  const top=content.scrollTop;stage.outerHTML=dramaStudioStage();
  $('.studio-content').scrollTop=top;
});

function studioNewEpisodeDialog(d) {
  const root=$('#modal-root');
  root.innerHTML=`<div class="modal-backdrop"><section class="modal studio-entity-modal" role="dialog" aria-modal="true" aria-label="Add episode"><header><h2>Add episode</h2><button data-studio-action="close-modal" aria-label="Close">${icon('close')}</button></header><form id="studio-new-episode-form"><p>Continues this series with the same cast, scenes, style and aspect ratio.</p><label>Episode title<input name="title" required maxlength="100" value="Episode ${d.scripts.length+1}"></label><label>Script or story beats<textarea name="body" required rows="6" placeholder="Paste the next episode’s script or describe what happens next."></textarea></label><button class="drama-button primary" type="submit">Create storyboard</button></form></section></div>`;
  $('input',root).focus();
}
document.addEventListener('submit',e=>{
  if(e.target.id!=='studio-new-episode-form')return;
  e.preventDefault();e.stopImmediatePropagation();
  const d=dramaById(state.studioId),f=new FormData(e.target),ep=d.scripts.length;
  if(currentChatRun()){toast('Wait for the current task to finish.');return;}
  const script={title:f.get('title').trim(),body:f.get('body').trim()};if(!script.title||!script.body)return;
  shortDrama=d;d.scripts.push(script);d.brief.episodes=d.scripts.length;
  const board=dramaEpisodeBoard(d,script,ep);board[0].description+='\nEpisode direction: '+script.body;d.boards.push(board);
  dramaDoc(d.id+'-script',d.brief.title+' — Script',dramaScriptBlocks());updateDramaBoardsDoc();
  d.episode=ep;d.detailShot=null;d.workspaceView='episodes';d.workspacePhase=d.phase;
  d.turns.push({role:'assistant',text:`Added Episode ${ep+1}: ${script.title}. It uses the series’ existing cast and scene references. Review the sample storyboard before generating clips.`});
  closeModal();persistShortDrama();render();
},true);
