/* Host integration for the local demo: one conversation, shared objects and current draft. */
function dramaWritingOnly(prompt) {
  return /写|编写|write|draft|剧本|script/i.test(prompt) && !/生成视频|制作|做成|拍成|produce|generate.+video|make.+(?:video|series)/i.test(prompt);
}
function studioWorkspaceSwitch() {
  if(!state.studioId)return '';
  const d=dramaById(state.studioId);
  if(!d)return '';
  return `<nav class="studio-location-breadcrumb" aria-label="Canvas location"><button data-studio-action="exit" title="Back to project canvas">Project canvas</button><span class="studio-location-separator" aria-hidden="true">${icon('right')}</span><span aria-current="page">Short Drama Studio</span></nav>`;
}
function studioResumeControl() {
  if(state.view==='canvas')return '';
  const d=dramaSessions.get(mediaConversation);
  if(!d||d.scriptOnly&&!d.productionStarted)return '';
  return `<button class="studio-return-control" data-studio-resume="${d.id}" aria-label="Resume Short Drama Studio">${icon('canvas')}Short Drama Studio</button>`;
}
function resumeStudio(d) {
  if(!d)return;
  if(!d.productionStarted)d.productionStarted=true;
  enterDramaStudio(d.id);
}
function startStudioProduction(d) {
  shortDrama=d;d.scriptOnly=false;d.productionStarted=true;
  d.ccDraftId ||= (state.assets.find(a=>a.id===state.activeProjectId)?.dramaId?'project':state.activeProjectId)||'project';
  if(d.phase===1){d.turns.push({role:'user',text:'Make this script. Keep the current story, references and settings.'});dramaRun('dramaCast',()=>finishDramaStep('dramaCast'));}
  else resumeStudio(d);
  persistShortDrama();
}
function studioShotRevision(shot){return shot.revision||0;}
function applyStudioShotEdit(d,ep,index,{description,duration,source},expected) {
  const shot=d.boards[ep]?.[index];if(!shot)return false;
  if(expected!==undefined&&studioShotRevision(shot)!==expected){toast('This shot changed. Reopen it to review the latest version.');return false;}
  const changed=description!==shot.description||duration!==shot.duration||source!==shot.source;
  if(!changed)return true;
  const prior=studioShotAsset(d,ep,index);
  shot.description=description;shot.duration=duration;
  if(source!==shot.source){shot.source=source;const a=state.assets.find(a=>a.id===source);if(a?.kind==='video'){shot.boundAssetId=a.id;delete shot.referenceNeedsReview;delete shot.reviewReason;}else delete shot.boundAssetId;}
  shot.revision=studioShotRevision(shot)+1;shot.draftNeedsUpdate=true;
  if(prior&&!shot.boundAssetId){shot.referenceNeedsReview=true;shot.reviewReason='Shot edited';}
  shortDrama=d;updateDramaBoardsDoc();persistShortDrama();return true;
}
function studioShotEditForm(d,ep,index) {
  const s=d.boards[ep][index];
  const sources=currentWorkspaceAssets().filter(a=>['image','video'].includes(a.kind));
  return `<form class="studio-shot-edit" id="studio-shot-edit-form" data-episode="${ep}" data-studio-shot-index="${index}" data-revision="${studioShotRevision(s)}"><label>Action & dialogue<textarea name="description" rows="5" required>${esc(s.description)}</textarea></label><div class="drama-fields"><label>Duration (seconds)<input name="duration" type="number" min="1" max="60" step=".25" value="${s.duration}" required></label><label>Use project asset<select name="source">${sources.map(a=>`<option value="${esc(a.id)}" ${s.source===a.id?'selected':''}>${esc(a.name)}</option>`).join('')}</select></label></div><button type="submit">Save shot</button></form>`;
}
function studioShotReference(d,ep,index) {
  const shot=d.boards[ep][index],a=studioShotAsset(d,ep,index);
  return {...captureAssetReference(a?.id||d.id+'-boards'),studioId:d.id,episode:ep,studioShot:index,revision:studioShotRevision(shot),target:'studio-shot',targetId:d.id+':'+ep+':'+index,objectType:'shot',project_id:d.id,episode_id:d.id+':episode:'+ep,shot_id:d.id+':'+ep+':'+index,label:`Episode ${ep+1} · Shot ${index+1}`,filename:undefined,note:shot.description,role:'edit'};
}
function studioGenerationSignature(d,request) {
  const pairs=request.scope==='shot'?[[request.ep,request.index]]:request.scope==='episode'?(d.boards[request.ep]||[]).map((_,i)=>[request.ep,i]):d.boards.flatMap((shots,ep)=>shots.map((_,i)=>[ep,i]));
  return JSON.stringify(pairs.map(([ep,i])=>[ep,i,d.boards[ep][i],d.characters,d.scenes]));
}
function requestStudioGeneration(d,scope,ep=d.episode||0,index=d.detailShot) {
  const request={scope,ep,index};const missing=studioMissingReferences(d,request);if(missing.length){toast('Replace deleted cast or scene references before generating.');return;}request.signature=studioGenerationSignature(d,request);
  d.generationRequest=request;shortDrama=d;if(!(state.studioId===d.id&&state.view==='canvas'))state.chatCollapsed=false;persistShortDrama();render();scrollChat();
}
function studioGenerationCard(d) {
  const r=d.generationRequest;
  const shots=r.scope==='shot'?[d.boards[r.ep][r.index]]:r.scope==='episode'?d.boards[r.ep]:d.boards.flat();
  const count=shots.filter(s=>!studioShotAsset(d,d.boards.findIndex(list=>list.includes(s)),d.boards.find(list=>list.includes(s)).indexOf(s))||s.referenceNeedsReview).length;
  const label=r.scope==='shot'?`Episode ${r.ep+1} · Shot ${r.index+1}`:r.scope==='episode'?`Episode ${r.ep+1}`:`${d.scripts.length} episodes`;
  return `<section class="drama-review" aria-label="Confirm short drama generation"><header><div><strong>${count?'Generate clips':'Assemble episode draft'}</strong><p>${label} · ${count} new clips · ${d.brief.ratio} · ${esc(d.brief.style)}</p></div></header><p class="drama-demo-note">Approved clips are reused. Sample generation · no credits charged.</p><footer>${dramaButton('cancel-generation','Cancel')}${dramaButton('confirm-generation','Confirm generation',true)}</footer></section>`;
}
function confirmStudioGeneration(d) {
  const r=d.generationRequest;if(!r)return;
  if(r.signature!==studioGenerationSignature(d,r)){r.signature=studioGenerationSignature(d,r);persistShortDrama();render();toast('Shots changed. Review the updated scope before confirming.');return;}
  delete d.generationRequest;shortDrama=d;
  dramaRun('dramaRender',()=>{
    if(r.scope==='shot'){
      const a=createDramaShot(d,r.ep,r.index);d.turns.push({role:'assistant',text:`Episode ${r.ep+1} · Shot ${r.index+1} is ready. Existing timeline clips keep their original version.`,assetId:a.id});dramaShow(a.id);
    } else {
      const episodes=r.scope==='episode'?[r.ep]:d.boards.map((_,ep)=>ep);episodes.forEach(ep=>createDramaEpisode(d,ep));
      if(d.projectIds.filter(Boolean).length===d.scripts.length)d.phase=4;
      d.turns.push({role:'assistant',text:`${episodes.length} episode draft${episodes.length>1?'s are':' is'} ready. Add to the current Timeline to continue editing.`,assetId:d.projectIds[episodes[0]]});
      dramaShow(d.projectIds[episodes[0]]);
    }
    save();
  });
}
function insertStudioIntoDraft(a) {
  const d=dramaById(a.dramaId);if(!d)return false;
  const draft=state.assets.find(x=>x.id===d.ccDraftId&&x.kind==='project'&&!x.dramaId)||state.assets.find(x=>x.id==='project');
  if(!draft||draft.id===a.id)return false;
  if(state.studioId)leaveDramaStudio();
  activateProductProject(draft);
  addTrack(a.id,undefined,{appendProject:true});
  persistShortDrama();return true;
}
function handleStudioMessage(prompt) {
  const targetRef=state.references.find(r=>r.studioId);
  const d=(targetRef&&dramaById(targetRef.studioId))||dramaSessions.get(mediaConversation);
  if(!d){
    if(/短剧|short drama/i.test(prompt))return startShortDrama(prompt,{inConversation:true,scriptOnly:dramaWritingOnly(prompt)});
    return false;
  }
  if(/预告|trailer/i.test(prompt)){
    const match=prompt.match(/(?:第\s*(\d+)\s*集|episode\s*(\d+))/i),ep=/第一集/.test(prompt)?0:match?Number(match[1]||match[2])-1:d.episode||0;
    const source=state.assets.find(a=>a.id===d.projectIds[ep]);
    if(!source)return false;
    const refs=[...state.references,captureAssetReference(source.id)];state.references=[];state.chatDraft='';$('#chat-prompt').value='';
    const sourceShots=structuredClone(state.activeProjectId===source.id?state.shots:source.shots);
    chatMessage(prompt,()=>{
      const id='trailer-'+Date.now(),shots=sourceShots.slice(0,3).map((s,i)=>({...s,id:id+'-'+i,duration:Math.min(s.duration,2.5)}));
      addWorkspaceAsset({id,name:d.brief.title+' — Trailer',file:d.brief.title+' Trailer.project',kind:'project',origin:'generated',image:source.image,shots,duration:shots.reduce((n,s)=>n+s.duration,0),sourceProjectId:source.id,sourceStudioId:d.id,projectSettings:{},model:'Omni editing'});
      return {response:`Created a sample trailer from Episode ${ep+1} using its existing clips. The episode and current cut are preserved.`,artifactId:id};
    },refs);return true;
  }
  const refs=state.references;
  if(refs.filter(r=>r.studioId===d.id&&Number.isInteger(r.studioShot)).length>1){studioLogEdit(d,prompt,'Reference one shot for this exact edit. No shots were changed.',refs);state.chatDraft='';$('#chat-prompt').value='';persistShortDrama();render();return true;}
  const ref=refs.find(r=>r.studioId===d.id&&Number.isInteger(r.studioShot));
  if(ref){
    const shot=d.boards[ref.episode]?.[ref.studioShot];
    const replacement=prompt.match(/(?:改为|改成|替换为|change to|rewrite as)\s*[:：]?\s*([\s\S]+)/i)?.[1]?.trim();
    let text;
    if(!shot||studioShotRevision(shot)!==ref.revision)text='This shot has changed since it was referenced. Reference the latest version and try again.';
    else if(!replacement)text='This demo supports exact shot edits with “Change to: …”. The shot and existing clips are unchanged.';
    else {applyStudioShotEdit(d,ref.episode,ref.studioShot,{description:replacement,duration:shot.duration,source:shot.source},ref.revision);text=`Updated Episode ${ref.episode+1} · Shot ${ref.studioShot+1}. Other shots and existing timeline clips are unchanged.`;}
    studioLogEdit(d,prompt,text,refs);
    state.references=[];state.chatDraft='';$('#chat-prompt').value='';persistShortDrama();render();scrollChat();return true;
  }
  if(d.scripts?.length&&/按这个制作|开始制作|转入制作|做成视频|start production|make this script/i.test(prompt)){
    state.chatDraft='';$('#chat-prompt').value='';startStudioProduction(d);return true;
  }
  if(d.scripts?.length&&/剧本|剧情|台词|script|dialogue/i.test(prompt)){
    const replacement=prompt.match(/(?:改为|改成|替换为|change to|rewrite as)\s*[:：]?\s*([\s\S]+)/i)?.[1]?.trim();
    const match=prompt.match(/(?:第\s*(\d+)\s*集|episode\s*(\d+))/i),ep=match?Number(match[1]||match[2])-1:d.episode||0;
    let text='Reference a shot to edit it, or use “Episode 1 script change to: …”. No production changes were made.';
    if(replacement&&d.scripts[ep]){
      d.scripts[ep].body=replacement;shortDrama=d;dramaDoc(d.id+'-script',d.brief.title+' — Script',dramaScriptBlocks());
      if(d.boards[ep]?.length){d.scriptNeedsReview=true;text=`Episode ${ep+1} script updated. Its existing storyboard and clips are preserved; review the affected shots before generating.`;}
      else text=`Episode ${ep+1} script updated. Start production when you are ready.`;
    }
    studioLogEdit(d,prompt,text,refs);state.references=[];state.chatDraft='';$('#chat-prompt').value='';persistShortDrama();render();scrollChat();return true;
  }
  return false;
}
function studioDeleteSelection() {
  if(state.view!=='canvas')return false;
  if(state.selectedStudioId&&!state.studioId){studioContainerMenu('delete');return true;}
  const a=state.assets.find(a=>a.id===state.selected);if(!a?.dramaId)return false;
  studioDeleteAssetDialog(a.id);return true;
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-studio-resume],[data-studio-hide]');if(!button)return;e.preventDefault();e.stopImmediatePropagation();
  if(button.dataset.studioResume)resumeStudio(dramaById(button.dataset.studioResume));
  if(button.dataset.studioHide){const d=dramaById(state.studioId);d.hiddenCanvasAssets=[...new Set([...(d.hiddenCanvasAssets||[]),button.dataset.studioHide])];state.selected='';closeModal();persistShortDrama();render();}
},true);
document.addEventListener('submit',e=>{
  if(e.target.id!=='studio-shot-edit-form')return;e.preventDefault();e.stopImmediatePropagation();
  const form=e.target,d=dramaById(state.studioId),f=new FormData(form);
  if(applyStudioShotEdit(d,+form.dataset.episode,+form.dataset.studioShotIndex,{description:f.get('description').trim(),duration:Math.min(60,Math.max(1,+f.get('duration'))),source:f.get('source')},+form.dataset.revision)){render();toast('Shot saved · available to Omni');}
},true);

function studioHomeResume() {
  const d=projectDramaStudio();
  return d?`<button type="button" class="prompt-chip" data-studio-resume="${d.id}">Continue ${esc(d.brief.title)}</button>`:'';
}
