/* Assets show the current workspace; history retains its own original objects. */
function currentWorkspaceAssets() {
  const d=dramaById(state.studioId)||projectDramaStudio();
  return state.assets.filter(a=>!(a.dramaId||a.sourceStudioId)||(a.dramaId||a.sourceStudioId)===d?.id);
}
function studioFolderPath(d,names) {
  return names.map((name,index)=>({name,id:JSON.stringify(['short-drama-studios:'+d.id,...names.slice(0,index+1)])}));
}
/* Story-aware assets: one object and one ID in the library, canvas and Preview. */
function studioAssetRoot(a) {
  const seen=new Set();let current=a;
  while(current&&!seen.has(current.id)){
    seen.add(current.id);
    const parent=state.assets.find(x=>x.id===(current.lineageId||current.parentAssetId));
    if(!parent)return current.id;current=parent;
  }
  return a.id;
}
function studioAssetInfo(a,d=dramaById(a.dramaId)) {
  if(!d)return null;
  const root=studioAssetRoot(a),version=a.version||1;
  if(root===d.id+'-script')return {category:'script',path:[],label:a.name,detail:'Project script'};
  for(const [kind,list]of [['Characters',d.characters],['Scenes',d.scenes]]){
    const entity=list.find(c=>c.assetId===root);
    if(entity){
      const episodes=d.boards.map((shots,ep)=>shots.some(s=>s.characterIds?.includes(a.id)||s.sceneId===a.id)?ep+1:null).filter(Boolean);
      return {category:kind,path:[kind,entity.name],entity,root,label:version>1?'Variant '+version:kind==='Characters'?'Base appearance':'Scene reference',detail:episodes.length?'Episode '+episodes.join(', '):version>1?'Not used in shots':'Series reference'};
    }
  }
  for(let ep=0;ep<d.boards.length;ep++)for(let i=0;i<d.boards[ep].length;i++){
    if(root===d.id+'-ep-'+ep+'-clip-'+i)return {category:'Episodes',path:['Episode '+(ep+1)],ep,shot:d.boards[ep][i],root,label:d.boards[ep][i].name+(version>1?' · V'+version:''),detail:`${a.duration||d.boards[ep][i].duration}s · Episode ${ep+1}`};
  }
  const preview=root.match(new RegExp('^'+d.id+'-previs-(\\d+)$'));if(preview)return {category:'Episodes',path:['Episode '+(+preview[1]+1)],ep:+preview[1],root,label:'Storyboard preview',detail:'Uses current shot order and timing'};
  const ep=d.projectIds.indexOf(root);
  if(ep>=0)return {category:'Episodes',path:['Episode '+(ep+1)],ep,root,label:'Episode draft',detail:(a.shots?.length||0)+' clips · '+(a.duration||d.brief.length)+'s'};
  return {category:'Other assets',path:['Other assets'],root,label:a.name,detail:a.kind==='document'?'Production notes':a.kind};
}
function studioAssetFamily(d,id){return state.assets.filter(a=>a.dramaId===d.id&&studioAssetRoot(a)===id).sort((a,b)=>(a.version||1)-(b.version||1));}
function studioMediaNode(a,position,width=272,height=338) {
  if(dramaById(a.dramaId)?.hiddenCanvasAssets?.includes(a.id))return '';
  const info=studioAssetInfo(a),[x,y]=state.positions[a.id]||position,selected=canvasSelection().includes(a.id);
  const media=a.kind==='document'?documentThumb(a):a.kind==='audio'?waveform():`<img src="${esc(img(a.id))}" alt="${esc(a.name)}" draggable="false" style="filter:${esc(a.previewFilter||'none')}">`;
  return `<article class="canvas-node studio-media-node ${a.kind} ${selected?'selected':''}" data-node="${esc(a.id)}" tabindex="0" aria-label="${esc(a.name)}" aria-selected="${selected}" style="left:${x}px;top:${y}px;width:${width}px;height:${height}px"><div class="studio-media-head">${assetTypeIcon(a.kind)}<span>${esc(info?.entity?.name||a.name)}</span><small>${a.version>1?'V'+a.version:a.kind==='video'?(a.duration||4)+'s':''}</small></div><div class="studio-media-art">${media}<button type="button" data-studio-preview="${esc(a.id)}" aria-label="Preview ${esc(a.name)}" title="Preview">${icon('preview')}</button></div><footer><strong>${esc(info?.label||a.name)}</strong><small>${esc(info?.detail||a.kind)}</small>${info?.shot?.referenceNeedsReview?'<span class="studio-media-status">Changes to review</span>':''}</footer></article>`;
}
function studioProductionWorld(d) {
  let out='',y=0;
  for(const [kind,list,glyph]of [['character',d.characters,'bot'],['scene',d.scenes,'image']]){
    let x=0,rowHeight=0;
    for(const c of list){
      const family=studioAssetFamily(d,c.assetId);if(!family.length)continue;
      const width=Math.min(3,family.length)*292+12,height=60+Math.ceil(family.length/3)*358;
      if(x&&x+width>1250){x=0;y+=rowHeight+36;rowHeight=0;}
      out+=studioSection(c.name,glyph,x,y,width,height,'',`<button data-studio-entity="${kind}:${list.indexOf(c)}" aria-label="Edit ${esc(c.name)}">${icon('controls')}</button>`);
      family.forEach((a,i)=>{out+=studioMediaNode(a,[x+16+(i%3)*292,y+54+Math.floor(i/3)*358]);});
      x+=width+28;rowHeight=Math.max(rowHeight,height);
    }
    y+=rowHeight+52;
  }
  d.boards.forEach((shots,ep)=>{
    const project=state.assets.find(a=>a.id===d.projectIds[ep]);
    const entries=shots.flatMap((s,i)=>{const family=studioAssetFamily(d,d.id+'-ep-'+ep+'-clip-'+i);return family.length?family:[{placeholder:true,shot:s,index:i}];});
    if(project)entries.push(project);
    out+=studioSection(`Episode ${ep+1} · ${d.scripts[ep]?.title||''}`,'video',0,y,Math.max(920,entries.length*292+12),410,'',`<button data-studio-episode="${ep}" aria-label="Review Episode ${ep+1}">${icon('controls')}</button>`);
    entries.forEach((a,i)=>{out+=a.placeholder?`<div class="studio-shot-placeholder" style="left:${16+i*292}px;top:${y+54}px;width:272px;height:338px"><img src="${esc(img(a.shot.source))}" alt="${esc(a.shot.name)}"><strong>${esc(a.shot.name)}</strong><span>Storyboard · ${a.shot.duration}s</span><button data-studio-shot-target="${ep}:${a.index}">Review shot</button></div>`:studioMediaNode(a,[16+i*292,y+54]);});
    y+=454;
  });
  const other=state.assets.filter(a=>a.dramaId===d.id&&![d.id+'-design',d.id+'-boards'].includes(a.id)&&studioAssetInfo(a,d)?.category==='Other assets');
  if(other.length){out+=studioSection('Other assets','assets',0,y,Math.max(920,other.length*292+12),410,'');other.forEach((a,i)=>{out+=studioMediaNode(a,[16+i*292,y+54]);});}
  return out||studioSection('Studio assets','assets',0,0,920,180,`<div class="studio-empty">Confirm the script in chat to prepare linked characters and scenes.</div>`);
}
function focusStudioAsset(id,{keepLibrary=state.assetsOpen}={}) {
  const a=state.assets.find(x=>x.id===id),d=a&&dramaById(a.dramaId);if(!d)return;
  if(studioAssetInfo(a,d)?.category==='script'){enterDramaStudio(d.id,id);if(keepLibrary){state.assetsOpen=true;syncAssetsPanel();}return;}
  if(currentChatRun()&&d.conversationId!==mediaConversation){toast('Wait for the current task to finish.');return;}
  if(d.hiddenCanvasAssets?.includes(id))d.hiddenCanvasAssets=d.hiddenCanvasAssets.filter(x=>x!==id);
  const existing=state.studioId===d.id&&state.view==='canvas'&&studioWorkspaceView(d)==='canvas'&&$(`.canvas-world [data-node="${CSS.escape(id)}"]`);
  if(existing){focusCanvasNode(existing);persistShortDrama();return;}
  const scroll=$('.floating-assets-content')?.scrollTop||0,query=state.assetsQuery;
  if(d.conversationId!==mediaConversation)openWorkspaceConversation(d.conversationId);
  prepareDramaStudioContext(d.id);shortDrama=d;d.workspaceView='canvas';d.workspacePhase=d.phase;
  state.page='workspace';state.view='canvas';state.selected=id;state.assetsOpen=keepLibrary;state.assetsQuery=query;
  canvasGroup=[];clearQuickSelection();render();
  const content=$('.floating-assets-content');if(content)content.scrollTop=scroll;
  const node=$(`.canvas-world [data-node="${CSS.escape(id)}"]`);if(node)focusCanvasNode(node);
  persistShortDrama();
}
function syncStudioAssetSelection() {
  if(!state.studioId)return;
  $$('.studio-media-node').forEach(n=>n.setAttribute('aria-selected',String(canvasSelection().includes(n.dataset.node))));
  const a=state.assets.find(x=>x.id===state.selected);
  if(a?.dramaId)workspaceAssetFolderPath(a).forEach(f=>expandedAssetFolders.add(f.id));
  $$('.asset-item').forEach(n=>n.classList.toggle('selected',canvasSelection().includes(n.dataset.asset)));
  $$('#workspace-assets-panel [data-asset-folder]').forEach(n=>{
    if(expandedAssetFolders.has(n.dataset.assetFolder)){
      n.setAttribute('aria-expanded','true');n.nextElementSibling.hidden=false;
      const glyph=$('.asset-folder-icon',n);if(glyph)glyph.outerHTML=icon('folderOpen','asset-folder-icon');
    }
  });
  const content=$('.floating-assets-content'),selected=content&&$('.asset-item.selected',content);
  if(selected){const r=selected.getBoundingClientRect(),bounds=content.getBoundingClientRect();if(r.top<bounds.top||r.bottom>bounds.bottom)content.scrollTop+=r.top-bounds.top-(content.clientHeight-r.height)/2;}
}
let studioLastAssetClick=null;
document.addEventListener('click',e=>{
  const row=e.target.closest('[data-asset]');
  if(row&&state.assets.some(a=>a.id===row.dataset.asset&&a.dramaId)){
    const now=Date.now(),id=row.dataset.asset;
    if(studioLastAssetClick?.id===id&&now-studioLastAssetClick.time<350){studioLastAssetClick=null;e.preventDefault();e.stopImmediatePropagation();state.assetsOpen=false;openProductPreview(id);return;}
    studioLastAssetClick={id,time:now};
  }
  const select=e.target.closest('[data-studio-select-asset]'),shot=e.target.closest('[data-studio-shot-target]');
  if(select){e.preventDefault();e.stopImmediatePropagation();focusStudioAsset(select.dataset.studioSelectAsset);return;}
  if(shot){e.preventDefault();e.stopImmediatePropagation();const d=dramaById(state.studioId),[ep,index]=shot.dataset.studioShotTarget.split(':').map(Number);d.episode=ep;d.detailShot=index;d.workspaceView='episodes';d.workspacePhase=d.phase;persistShortDrama();render();}
},true);
document.addEventListener('dblclick',e=>{
  const el=e.target.closest('.canvas-world [data-node],[data-asset]'),id=el?.dataset.node||el?.dataset.asset,a=state.assets.find(x=>x.id===id);
  if(!a?.dramaId||e.target.closest('button:not([data-asset])'))return;
  e.preventDefault();e.stopImmediatePropagation();state.assetsOpen=false;openProductPreview(id);
},true);
