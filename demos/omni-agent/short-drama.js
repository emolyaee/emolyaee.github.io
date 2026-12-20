/* Short Drama Expert integrates with the existing Omni conversation and assets.
   All generation here is a local prototype using the existing sample media. */
let shortDrama = null;
const dramaPhases = ['Brief','Script','Cast & scenes','Storyboard','Episodes'];
const dramaSessions = new Map();
let dramaPendingCompletion = null;
const DRAMA_STORAGE = 'omni-short-drama-v1';
function dramaConversationActive() {
  const session=dramaSessions.get(mediaConversation);
  if(session)shortDrama=session;
  return Boolean(session && state.page !== 'home');
}
function shouldStartShortDrama(prompt) {
  return Boolean(prompt.trim() || state.attachments.length) && (state.composerChoices.skills.includes('Short drama') || state.composerChoices.experts.includes('Short Drama Expert') || /short drama|短剧|微短剧/i.test(prompt));
}
function persistShortDrama() {
  normalizeDramaAssets();
  if (!shortDrama) return;
  dramaSessions.set(shortDrama.conversationId,shortDrama);
  const history=state.history.find(h=>h.mediaConversation===shortDrama.conversationId);
  if(history)history.prompt=shortDrama.brief.title;
  const active=state.assets.find(a=>a.id===state.activeProjectId && a.dramaId);
  if(active){active.shots=structuredClone(state.shots);active.projectSettings=structuredClone(currentProjectSettings());}
  for(const d of dramaSessions.values()){
    if(d.conversationId===mediaConversation){d.messages=state.messages;d.lastAssetId=state.previewAssetId;}
  }
  try { localStorage.setItem(DRAMA_STORAGE,JSON.stringify({sessions:[...dramaSessions.values()],assets:state.assets.filter(a=>a.dramaId||a.sourceStudioId)})); } catch {}
}
function restoreDramaConversationContext() {
  const d=dramaSessions.get(mediaConversation);
  if(state.studioId&&state.studioId!==d?.id){rememberDramaStudioCanvas();state.studioId=null;Object.assign(state,projectCanvasCheckpoint||{canvasInitialized:false,positions:{},selected:''});}
  if(!d)return;
  shortDrama=d;
  const last=state.assets.find(a=>a.id===d.lastAssetId);
  const fallback=d.phase===1?d.id+'-script':d.phase===2?d.characters[0].assetId:d.phase===3?d.id+'-boards':d.projectIds[0];
  const id=last&&(!last.dramaId||last.dramaId===d.id)?last.id:fallback;
  if(id&&state.assets.some(a=>a.id===id))selectProductAsset(id,false);
}
function restoreShortDrama() {
  try {
    const saved=JSON.parse(localStorage.getItem(DRAMA_STORAGE)||'null');
    if(!saved)return;
    dramaProgressTypes();
    for(const a of saved.assets||[])if((a.dramaId||a.sourceStudioId) && typeof a.id==='string' && !state.assets.some(x=>x.id===a.id))state.assets.push(a);
    for(const d of saved.sessions||[]) {
      if(!d.id || !Array.isArray(d.turns))continue;
      dramaSessions.set(d.conversationId,d);shortDrama=d;
      if(!state.history.some(h=>h.mediaConversation===d.conversationId))state.history.unshift({prompt:d.brief.title,date:d.createdAt||new Date(Number(d.id.replace('drama-',''))).toISOString(),mediaConversation:d.conversationId});
      workspaceConversations.set(d.conversationId,{title:d.brief.title,page:d.phase===0&&!d.startedOnCanvas?'creation':'workspace',request:d.brief.story,
        messages:d.messages||[],references:[],chatDraft:'',initialGeneration:d.pending?{type:d.pending,status:'stopped',elapsed:0}:null,initialProgress:null,mediaOnlyChat:true});
    }
  } catch {}
}
function dramaButton(action,label,primary=false,extra='') {
  return `<button type="button" class="drama-button ${primary?'primary':''}" data-drama="${action}" ${extra}>${label}</button>`;
}
function dramaProgressTypes() {
  chatSteps.dramaBrief=[['doc','Reading the story and references'],['bot','Using the Short drama skill'],['chapters','Preparing the creative brief']];
  chatSteps.dramaScript=[['doc','Structuring the story arc'],['text','Writing episode beats and dialogue'],['check','Preparing the script for review']];
  chatSteps.dramaCast=[['image','Extracting recurring characters'],['controls','Defining a consistent visual style'],['check','Preparing character references']];
  chatSteps.dramaBoards=[['chapters','Breaking the script into shots'],['image','Linking character and scene references'],['check','Preparing the episode storyboard']];
  chatSteps.dramaRender=[['video','Preparing sample clips'],['audio','Arranging dialogue and sound'],['scissors','Assembling editable episode drafts']];
  Object.assign(chatPlans,{
    dramaBrief:'I’ll help develop your short drama here in Omni. We’ll confirm the brief, script, characters, and storyboard before assembling episodes.',
    dramaScript:'I’ll develop an opening hook, a conflict, and an ending beat for each episode.',
    dramaCast:'I’ll prepare reusable character references so they can stay consistent across episodes.',
    dramaBoards:'I’ll map each episode to editable shots with timing, dialogue, and character references.',
    dramaRender:'I’ll assemble the approved storyboard into episode drafts in this workspace. This demo uses the existing sample clips.'
  });
}
function startShortDrama(prompt,{onCanvas=false,nodePosition,inConversation=false,scriptOnly=dramaWritingOnly(prompt)}={}) {
  if (!prompt.trim() && !state.attachments.length) return false;
  rememberWorkspaceConversation();
  if(!inConversation)switchMediaConversation();
  const carriedReferences=structuredClone(state.references||[]);
  const source=carriedReferences.map(r=>state.assets.find(a=>a.id===r.assetId)).find(a=>a?.kind==='document')||(onCanvas&&state.assets.find(a=>a.id===state.selected&&a.kind==='document'));
  const id='drama-'+Date.now();
  shortDrama={id,createdAt:new Date().toISOString(),conversationId:mediaConversation,phase:0,episode:0,scriptOnly,productionStarted:onCanvas,ccDraftId:(state.assets.find(a=>a.id===state.activeProjectId)?.dramaId?'project':state.activeProjectId)||'project',startedOnCanvas:onCanvas,nodePosition,turns:[{role:'user',text:prompt||'Create a short drama from my script',references:carriedReferences}],
    brief:{title:onCanvas?'Untitled short drama':'The Midnight Crown',episodes:2,length:15,style:'Cinematic fantasy',ratio:'9:16',story:prompt,mode:'idea',source:state.attachments.find(a=>['document','video'].includes(a.kind))?.id||'',region:'Global'},
    inputs:state.attachments.map(a=>({id:a.id,name:a.name,kind:a.kind,text:a.text||''})),
    characters:[{name:'Mochi',role:'A curious house cat who dreams of a bigger world.',look:'White long-haired cat, amber eyes. Keep face and coat consistent.',image:'city-keyframe'},
      {name:'The Guardian',role:'A mysterious guide who protects the hidden kingdom.',look:'Soft gray-and-white cat with blue eyes and a calm expression.',image:'waterfall'}],
    scenes:[{name:'The quiet home',description:'An intimate home at night. Moonlight, a sofa, and a familiar doorway.',image:'canyon'},
      {name:'The hidden kingdom',description:'A grand throne room. Warm candlelight and a regal silhouette.',image:'leaves'}],
    boards:[],projectIds:[],pending:null};
  dramaSessions.set(mediaConversation,shortDrama);
  state.history=[{prompt:shortDrama.brief.title,date:shortDrama.createdAt,mediaConversation},...state.history].slice(0,10);
  if(shortDrama.inputs.some(a=>a.kind==='document')){shortDrama.brief.mode='script';shortDrama.brief.story=shortDrama.inputs.find(a=>a.kind==='document').text||prompt;}
  if(source){shortDrama.brief.mode='script';shortDrama.brief.source=source.id;shortDrama.brief.story=source.text||source.documentBlocks?.map(b=>b[1]).join('\n\n')||prompt;}
  if(scriptOnly)shortDrama.brief.episodes=1;
  state.attachments=[];
  state.composerChoices.experts=state.composerChoices.experts.filter(x=>x!=='Short Drama Expert');state.composerChoices.skills=[...new Set([...state.composerChoices.skills,'Short drama'])];
  state.request=prompt;if(!inConversation)state.messages=[];state.chatDraft='';if($('#chat-prompt'))$('#chat-prompt').value='';state.references=[];state.mediaOnlyChat=true;
  state.page=onCanvas||inConversation?'workspace':'creation';state.chatCollapsed=false;state.assetsOpen=false;
  if(onCanvas){state.view='canvas';state.selected='';canvasGroup=[];clearQuickSelection();}
  state.initialProgress=null;chatScrollTop=null;
  workspaceConversations.set(mediaConversation,{title:'Short drama',messages:[],request:prompt,mediaOnlyChat:true});
  if(onCanvas){shortDrama.productionStarted=true;shortDrama.workspaceView='script';shortDrama.workspacePhase=0;shortDrama.guiEntry=true;prepareDramaStudioContext(shortDrama.id);state.chatCollapsed=true;persistShortDrama();render();return true;}
  dramaRun(scriptOnly?'dramaScript':'dramaBrief',()=>{if(scriptOnly)finishDramaStep('dramaScript');});
  return true;
}
function dramaRun(type,complete) {
  dramaProgressTypes();
  dramaPendingCompletion=complete;
  const run=makeChatRun(type),d=shortDrama,epoch=state.studioNavigationEpoch||0;
  shortDrama.pending=type;state.initialGeneration=run;render();scrollChat();
  startChatRun(run,()=>{
    state.initialGeneration=null;shortDrama=d;d.pending=null;
    d.suppressReveal=(state.studioNavigationEpoch||0)!==epoch;
    dramaPendingCompletion=null;complete();delete d.suppressReveal;persistShortDrama();render();scrollChat();
  });
}
function upsertDramaAsset(item) {
  const previous=state.assets.find(a=>a.id===item.id);
  if(previous)Object.assign(previous,item,{updatedAt:Date.now()});else addWorkspaceAsset(item);
}
function dramaDoc(id,name,blocks) {
  let a=state.assets.find(a=>a.id===id);
  if(!a){a={id,name,file:name+'.md',kind:'document',origin:'generated',dramaId:shortDrama.id,model:'Written by Omni · Short drama'};addWorkspaceAsset(a);}
  a.name=name;a.file=name+'.md';a.documentBlocks=blocks;a.text=blocks.map(b=>b[1]).join('\n\n');a.updatedAt=Date.now();
  return a;
}
function dramaScriptBlocks() {
  const d=shortDrama,b=d.brief;
  return [['eyebrow','SHORT DRAMA · SCRIPT'],['title',b.title],['intro',b.story],
    ['heading','Creative direction'],['body',`${b.style} · ${b.ratio} · ${b.episodes} episodes · ${b.length}s each`],
    ...d.scripts.flatMap((script,i)=>[['heading',`Episode ${i+1} — ${script.title}`],['body',script.body]])];
}
function dramaShow(id,view='preview') {
  if(shortDrama.suppressReveal)return;
  stop();state.initialGeneration=null;state.assetsOpen=false;
  if(state.studioId===shortDrama.id&&state.view==='canvas'){revealStudioAsset(shortDrama,id);render();return;}
  studioRouteAsset(id,{view});
}
function dramaScriptCard() {
  return `<section class="drama-review" aria-label="Review script"><header><div><strong>Review the script</strong><p>${shortDrama.scriptOnly?'Keep writing here, or use this script to start production.':'Refine the beats before creating the cast.'}</p></div></header>
    <form id="drama-script-form">${shortDrama.scripts.map((s,i)=>`<details class="drama-script-episode" ${i===shortDrama.episode?'open':''}>
      <summary>Episode ${i+1}<span>${esc(s.title)}</span></summary>
      <label>Episode title<input name="title-${i}" value="${esc(s.title)}" required maxlength="100"></label>
      <label>Script<textarea name="body-${i}" required rows="6">${esc(s.body)}</textarea></label>
    </details>`).join('')}
    <footer>${dramaButton('show-script','Open script')}
      <button class="drama-button primary" type="submit">${shortDrama.scriptOnly?'Make this script':'Confirm script'}</button></footer></form></section>`;
}
function dramaBriefCard() {
  const b=shortDrama.brief;
  const sources=state.assets.filter(a=>b.mode==='restyle'?a.kind==='video':a.kind==='document');
  return `<section class="drama-review" aria-label="Short drama brief"><header><div><strong>Let’s shape your short drama</strong><p>One story, one shared workspace. Choose your starting point.</p></div></header>
    <form id="drama-brief-form">
      <label>Start from<select name="mode">${[['idea','An idea'],['script','An existing script'],['restyle','Restyle a video']].map(([key,label])=>`<option value="${key}" ${b.mode===key?'selected':''}>${label}</option>`).join('')}</select></label>
      ${b.mode!=='idea'?`<label>${b.mode==='script'?'Script in Assets':'Reference video in Assets'}<select name="source"><option value="">${b.mode==='script'?'Paste the script below':'Choose a video'}</option>${sources.map(a=>`<option value="${esc(a.id)}" ${b.source===a.id?'selected':''}>${esc(a.file||a.name)}</option>`).join('')}</select></label><p class="drama-demo-note">Use + to import local media into this shared workspace.</p>`:''}
      <label>Series title<input name="title" value="${esc(b.title)}" required maxlength="100"></label>
      <label>${b.mode==='restyle'?'Adaptation direction':b.mode==='script'?'Script':'Story idea'}<textarea name="story" required rows="4" placeholder="Your premise, characters, or existing script…">${esc(b.story)}</textarea></label>
      <div class="drama-fields"><label>Episodes<select name="episodes">${[1,2,3,4].map(n=>`<option ${b.episodes===n?'selected':''}>${n}</option>`).join('')}</select></label>
        <label>Length<select name="length">${[15,30,60].map(n=>`<option value="${n}" ${+b.length===n?'selected':''}>${n} sec / episode</option>`).join('')}</select></label></div>
      <div class="drama-fields"><label>Visual style<select name="style">${['Cinematic fantasy','Live action','3D animation','Anime'].map(v=>`<option ${b.style===v?'selected':''}>${v}</option>`).join('')}</select></label>
        <label>Aspect ratio<select name="ratio"><option ${b.ratio==='9:16'?'selected':''}>9:16</option><option ${b.ratio==='16:9'?'selected':''}>16:9</option></select></label></div>
      ${b.mode==='restyle'?`<label>Target audience<select name="region">${['Global','North America','China'].map(v=>`<option ${b.region===v?'selected':''}>${v}</option>`).join('')}</select></label>`:''}
      <p class="drama-demo-note">Interactive demo · Story, cast, and clip generation are simulated with sample media.</p>
      <footer><button type="submit" class="drama-button primary">${b.mode==='script'?'Break down script':b.mode==='restyle'?'Plan adaptation':'Develop script'}</button></footer>
    </form></section>`;
}
function dramaCastCard() {
  return `<section class="drama-review" aria-label="Review characters"><header><div><strong>Confirm cast & scenes</strong><p>Shared references connect the script, shots, and episodes.</p></div></header>
    <form id="drama-cast-form">${shortDrama.characters.map((c,i)=>`<article class="drama-character"><img src="${esc(img(c.assetId||c.image))}" alt="${esc(c.name)}">
      <div><label>Character name<input name="name-${i}" value="${esc(c.name)}" required maxlength="60"></label>
      <label>Role<input name="role-${i}" value="${esc(c.role)}" required></label></div>
      <label class="drama-character-look">Appearance & continuity<textarea name="look-${i}" rows="2" required>${esc(c.look)}</textarea></label>
    </article>`).join('')}
    <h4>Scenes</h4>${shortDrama.scenes.map((scene,i)=>`<article class="drama-scene"><label>Scene name<input name="scene-name-${i}" value="${esc(scene.name)}" required></label><label>Setting & continuity<textarea name="scene-description-${i}" rows="2" required>${esc(scene.description)}</textarea></label></article>`).join('')}
    <footer>${dramaButton('show-cast','View on canvas')}<button type="submit" class="drama-button primary">Confirm cast & scenes</button></footer></form></section>`;
}
function dramaEpisodeTabs() {
  return `<nav class="drama-episodes" aria-label="Drama episodes">${shortDrama.scripts.map((s,i)=>`<button type="button" data-drama-episode="${i}" aria-pressed="${shortDrama.episode===i}">Ep ${i+1}</button>`).join('')}</nav>`;
}
function dramaBoardCard() {
  const ep=shortDrama.episode;
  return `<section class="drama-review" aria-label="Review storyboard"><header><div><strong>Review the storyboard</strong><p>Confirm all episodes before rendering.</p></div></header>${dramaEpisodeTabs()}
    <form id="drama-board-form"><input type="hidden" name="episode" value="${ep}">
      ${shortDrama.boards[ep].map((shot,i)=>`<article class="drama-board-shot"><img src="${esc(img(shot.source))}" alt="">
        <div><strong>${esc(shot.name)}</strong><span>${shot.duration}s · ${esc(shortDrama.characters[0].name)}</span></div>
        <label>Action & dialogue<textarea name="shot-${i}" rows="2" required>${esc(shot.description)}</textarea></label></article>`).join('')}
      <footer>${dramaButton('show-boards','View on canvas')}
        <button type="submit" class="drama-button primary">Generate ${shortDrama.brief.episodes} episode${shortDrama.brief.episodes>1?'s':''}</button></footer>
    </form></section>`;
}
function dramaReadyCard() {
  const ready=shortDrama.projectIds.filter(Boolean).length,pending=shortDrama.scripts.length-ready;
  return `<section class="drama-review drama-ready" aria-label="Short drama episodes"><header><div><strong>${pending?`${ready} episode drafts ready`:'Your episodes are ready'}</strong><p>${pending?`${pending} episode storyboard${pending>1?'s':''} awaiting clips. Continue in the studio.`:'Continue editing in the same workspace.'}</p></div>${icon('check')}</header>
    ${shortDrama.projectIds.filter(Boolean).map(id=>`<article class="drama-episode-result">${artifactProductCard(id,true,'Omni · sample clips')}</article>`).join('')}
    <footer>${dramaButton('open-studio','Open studio')}${dramaButton('revise-script','Open script')}</footer></section>`;
}
function shortDramaChatMarkup() {
  const d=shortDrama,run=state.initialGeneration;
  const turns=d.turns.map(t=>t.role==='user'?`<div class="extra-message">${chatUserMessage(t.text,t.references||[])}</div>`:`<div class="drama-assistant-turn"><p data-chat-quote>${esc(t.text)}</p>${t.assetId?artifactProductCard(t.assetId,true):''}${(t.assetIds||[]).map(id=>artifactProductCard(id,true)).join('')}</div>`).join('');
  const progress=d.scriptOnly?'':`<div class="drama-stepper" aria-label="Short drama progress">${dramaPhases.map((phase,i)=>`<span class="${i===d.phase?'current':i<d.phase?'done':''}">${i<d.phase?icon('check'):''}${phase}</span>`).join('')}</div>`;
  const review=d.generationRequest?studioGenerationCard(d):run?creationProgress(run)+(run.status==='stopped'?dramaButton('resume','Resume'): ''): d.pending?dramaButton('resume','Resume '+dramaPhases[d.phase]):
    d.phase===0?dramaBriefCard():d.phase===1?dramaScriptCard():d.phase===2?dramaCastCard():d.phase===3?dramaBoardCard():dramaReadyCard();
  const edits=state.messages.map((m,i)=>`<div class="extra-message">${chatUserMessage(m.prompt,m.references,i)}${m.progress?creationProgress(m.progress):''}${m.tasks?m.tasks.map(mediaTaskHTML).join(''):m.pending||m.progress?.status==='stopped'?'':`<p data-chat-quote>${esc(m.response||'')}</p>${m.artifactId?artifactProductCard(m.artifactId):''}${editResultActions(m,i)}`}</div>`).join('');
  return `<div class="drama-conversation"><div class="drama-expert-line">${icon('bot')}<strong>Omni Agent</strong><span>Short drama skill</span></div>${progress}${turns}${state.studioId===d.id&&state.view==='canvas'?'<p class="drama-demo-note">Editing in Short Drama Studio · the same results and changes are available here.</p>':review}${edits}</div>`;
}
function saveDramaBoardFields(form) {
  const ep=+form.elements.episode.value;
  shortDrama.boards[ep].forEach((shot,i)=>{
    const value=form.elements['shot-'+i].value.trim();
    if(value!==shot.description){shot.revision=(shot.revision||0)+1;shot.draftNeedsUpdate=true;if(studioShotAsset(shortDrama,ep,i)){shot.referenceNeedsReview=true;shot.reviewReason='Prompt changed';}shot.description=value;}
  });
  updateDramaBoardsDoc();
  persistShortDrama();
}
function buildDramaBoards() {
  const d=shortDrama;
  const previous=d.boards;
  d.boards=d.scripts.map((script,ep)=>dramaEpisodeBoard(d,script,ep).map((shot,i)=>{
    if(previous[ep]?.[i]&&JSON.stringify(previous[ep][i])!==JSON.stringify(shot)){shot.draftNeedsUpdate=true;shot.referenceNeedsReview=true;shot.reviewReason='Storyboard changed';}
    return shot;
  }));
  updateDramaBoardsDoc();
}
function dramaEpisodeBoard(d,script,ep) {
  return ['Hook','Discovery','Confrontation','Cliffhanger'].map((name,i)=>({
    name:`${name} · Ep ${ep+1}`,duration:d.brief.length/4,source:d.brief.mode==='restyle'&&d.brief.source?d.brief.source:['city','canyon','leaves','ocean'][i],characterIds:d.characters.map(c=>c.assetId),sceneId:d.scenes[i<2?0:1].assetId,
    description:[`Scene: ${d.scenes[0].name}. Open on ${d.characters[0].name}. ${script.title}: establish the situation with a striking close-up.`,
      `${d.characters[0].name} discovers a clue. A slow move reveals a different world.`,
      `Scene: ${d.scenes[1].name}. ${d.characters[1].name} reveals what is at stake. Hold a reaction before the turn.`,
      ep===d.scripts.length-1?'Resolve the choice and end on a memorable final image.':'End on an unanswered question that leads into the next episode.'][i]
  }));
}
function updateDramaBoardsDoc() {
  dramaDoc(shortDrama.id+'-boards',shortDrama.brief.title+' — Storyboard',[
    ['eyebrow','SHORT DRAMA · STORYBOARD'],['title',shortDrama.brief.title],
    ...shortDrama.boards.flatMap((shots,ep)=>[['heading',`Episode ${ep+1} — ${shortDrama.scripts[ep].title}`],...shots.flatMap(s=>[['heading',`${s.name} · ${s.duration}s`],['body',s.description]])])]);
}
function createDramaShot(d,ep,index) {
  const shot=d.boards[ep][index],base=d.id+'-ep-'+ep+'-clip-'+index;
  if(shot.boundAssetId)return asset(shot.boundAssetId);
  const previous=studioShotAsset(d,ep,index);
  if(previous&&!shot.referenceNeedsReview)return previous;
  const version=previous?(previous.version||1)+1:1,id=version===1?base:base+'-v'+version;
  const source=asset(shot.source);
  upsertDramaAsset({...source,id,name:shot.name+(version>1?' · V'+version:''),file:shot.name+(version>1?' V'+version:'')+'.mp4',kind:'video',dramaId:d.id,origin:'generated',version,lineageId:previous?base:undefined,parentAssetId:previous?.id,prompt:[shot.description,...d.characters.filter(c=>shot.characterIds?.includes(c.assetId)).map(c=>c.name+': '+c.look),...d.scenes.filter(c=>c.assetId===shot.sceneId).map(c=>c.name+': '+c.description)].join('\n'),characterIds:shot.characterIds,sceneId:shot.sceneId,scriptId:d.id+'-script',model:'Sample clip · demo',duration:shot.duration});
  asset(id).poster=img(source.id);
  shot.generatedAssetId=id;
  delete shot.referenceNeedsReview;delete shot.reviewReason;
  return asset(id);
}
function createDramaEpisode(d,ep) {
  const id=d.id+'-ep-'+ep;
  const clips=d.boards[ep].map((shot,i)=>{
    const clip=createDramaShot(d,ep,i);
    return {id:clip.id+'-shot',asset:clip.id,studioShotIndex:i,name:shot.name,description:shot.description,duration:shot.duration,volume:80};
  });
  const existing=state.assets.find(a=>a.id===id);
  if(existing&&!d.boards[ep].some(s=>s.draftNeedsUpdate))return existing;
  const project={id,name:`${d.brief.title} · Ep ${ep+1}`,file:`${d.brief.title} · Ep ${ep+1}.project`,kind:'project',origin:'generated',dramaId:d.id,image:'city',shots:clips,duration:clips.reduce((n,s)=>n+s.duration,0),projectSettings:existing?.projectSettings||{},model:'Short Drama Expert'};
  if(existing){
    project.shots=existing.shots.map(old=>{
      const next=clips.find(s=>s.studioShotIndex===old.studioShotIndex&&old.studioShotIndex!==undefined)||clips.find(s=>studioAssetRoot(asset(s.asset))===studioAssetRoot(asset(old.asset)));
      return next?{...old,asset:next.asset,description:next.description,studioShotIndex:next.studioShotIndex,...(d.boards[ep][next.studioShotIndex].draftNeedsUpdate?{duration:next.duration}:{})}:old;
    });
    Object.assign(existing,project);
  }else addWorkspaceAsset(project);
  d.boards[ep].forEach(s=>delete s.draftNeedsUpdate);
  if(state.activeProjectId===id){state.shots=structuredClone(project.shots);applyProductSettings(project);}
  d.projectIds[ep]=id;
  return asset(id);
}
function createDramaEpisodes() {
  const d=shortDrama;
  updateDramaBoardsDoc();
  d.boards.forEach((shots,ep)=>createDramaEpisode(d,ep));
  d.phase=4;d.turns.push({role:'assistant',text:`Assembled ${d.projectIds.filter(Boolean).length} editable episode drafts. The script, character references, and storyboard are available in Assets. You can now refine the cut, add captions, or use Edit with AI.`});
  dramaShow(d.projectIds[0]);save();persistShortDrama();
}
function dramaAdvance(form) {
  const f=new FormData(form),d=shortDrama;
  if(form.id==='drama-brief-form') {
    if(f.get('mode')==='restyle'&&!f.get('source')){toast('Choose a reference video first');return;}
    Object.assign(d.brief,{mode:f.get('mode')||'idea',source:f.get('source')||'',region:f.get('region')||'Global',title:f.get('title').trim(),story:f.get('story').trim(),episodes:+f.get('episodes'),length:+f.get('length'),style:f.get('style'),ratio:f.get('ratio')});
    workspaceConversations.get(mediaConversation).title=d.brief.title;
    if(d.brief.source)d.turns.push({role:'assistant',text:`Using ${asset(d.brief.source).file} as the shared ${d.brief.mode==='restyle'?'video':'script'} reference.`});
    d.turns.push({role:'user',text:`Develop “${d.brief.title}” · ${d.brief.episodes} episodes · ${d.brief.length}s · ${d.brief.style} · ${d.brief.ratio}`});
    dramaRun('dramaScript',()=>finishDramaStep('dramaScript'));
  } else if(form.id==='drama-script-form') {
    d.scripts.forEach((s,i)=>{s.title=f.get('title-'+i).trim();s.body=f.get('body-'+i).trim();});
    dramaDoc(d.id+'-script',d.brief.title+' — Script',dramaScriptBlocks());
    d.scriptOnly=false;d.productionStarted=true;
    d.turns.push({role:'user',text:'Script confirmed. Prepare the recurring characters.'});
    dramaRun('dramaCast',()=>finishDramaStep('dramaCast'));
  } else if(form.id==='drama-cast-form') {
    d.characters.forEach((c,i)=>{c.name=f.get('name-'+i).trim();c.role=f.get('role-'+i).trim();c.look=f.get('look-'+i).trim();Object.assign(asset(c.assetId),{name:c.name+' — Character',file:c.name+' — Character.jpg',prompt:c.look,updatedAt:Date.now()});});
    d.scenes.forEach((scene,i)=>{scene.name=f.get('scene-name-'+i).trim();scene.description=f.get('scene-description-'+i).trim();Object.assign(asset(scene.assetId),{name:scene.name+' — Scene',file:scene.name+'.jpg',prompt:scene.description,updatedAt:Date.now()});});
    updateDramaDesignDoc();
    d.turns.push({role:'user',text:'Cast and scenes confirmed. Build the storyboard.'});
    dramaRun('dramaBoards',()=>finishDramaStep('dramaBoards'));
  } else if(form.id==='drama-board-form') {
    saveDramaBoardFields(form);requestStudioGeneration(d,'all');
  }
  persistShortDrama();
}

function updateDramaDesignDoc() {
  const d=shortDrama;
  dramaDoc(d.id+'-design',d.brief.title+' — Cast & scenes',[
    ['eyebrow','SHORT DRAMA · DESIGN BIBLE'],['title',d.brief.title],
    ...d.characters.flatMap(c=>[['heading',c.name],['body',c.role+'\n'+c.look]]),
    ...d.scenes.flatMap(scene=>[['heading',scene.name],['body',scene.description]])]);
}
function splitDramaScript(text,count) {
  const sections=text.split(/(?=^\s*(?:Episode\s*\d+|第.{1,4}集))/im).filter(s=>s.trim());
  if(sections.length===count)return sections;
  const paragraphs=text.split(/\n\s*\n/).filter(s=>s.trim());
  if(paragraphs.length>=count)return Array.from({length:count},(_,i)=>paragraphs.slice(Math.floor(i*paragraphs.length/count),Math.floor((i+1)*paragraphs.length/count)).join('\n\n'));
  return Array.from({length:count},(_,i)=>i===0?text:'Continue the preceding episode. Add the next scene here.');
}
function finishDramaStep(type) {
  const d=shortDrama;
  if(type==='dramaScript') {
      d.scripts=Array.from({length:d.brief.episodes},(_,i)=>({title:i===0?'A door after midnight':i===d.brief.episodes-1?'The choice':'The hidden clue',body:d.brief.mode==='script'?splitDramaScript(d.brief.story,d.brief.episodes)[i]:`STORY BRIEF\n${d.brief.story}\n\nOPENING HOOK\n${i===0?'A small sound breaks the quiet. Our protagonist notices something impossible.':'A clue from the previous episode changes what our protagonist believes.'}\n\nCONFLICT\nThe protagonist follows the clue and meets a guardian. The discovery has a cost.\n\nDIALOGUE\n“Some doors open only when you stop being afraid.”\n\nENDING\n${i===d.brief.episodes-1?'The protagonist makes a choice and returns with a new understanding.':'The door opens. Someone on the other side knows their name.'}`}));
      const doc=dramaDoc(d.id+'-script',d.brief.title+' — Script',dramaScriptBlocks());
      d.phase=1;d.turns.push({role:'assistant',assetId:doc.id,text:'Here is a sample episode structure based on your brief. Review or rewrite the script before creating character references.'});
      dramaShow(doc.id);

  } else if(type==='dramaCast') {
      d.characters.forEach((c,i)=>{
        c.assetId=d.id+'-character-'+i;
        const ref=asset(c.image);upsertDramaAsset({id:c.assetId,name:c.name+' — Character',file:c.name+' — Character.jpg',kind:'image',origin:'generated',dramaId:d.id,poster:img(ref.id),prompt:c.look,model:'Character reference · demo'});
      });
      d.scenes.forEach((scene,i)=>{
        scene.assetId=d.id+'-scene-'+i;
        upsertDramaAsset({id:scene.assetId,name:scene.name+' — Scene',file:scene.name+'.jpg',kind:'image',origin:'generated',dramaId:d.id,poster:img(scene.image),prompt:scene.description,model:'Scene reference · demo'});
      });
      updateDramaDesignDoc();
      d.phase=2;d.turns.push({role:'assistant',assetIds:[...d.characters,...d.scenes].map(c=>c.assetId),text:'Review the character names and appearance notes. This demo uses sample character references; the same references are carried into each shot.'});
      dramaShow(d.characters[0].assetId);

  } else if(type==='dramaBoards') {
    buildDramaBoards();d.phase=3;
    d.turns.push({role:'assistant',assetId:d.id+'-boards',text:'The storyboard links each shot to your shared cast and scene references. Review every episode before assembling the drafts.'});
    dramaShow(d.id+'-boards');
  } else if(type==='dramaRender')createDramaEpisodes();
}
function resumeShortDrama() {
  const type=shortDrama.pending||'dramaBrief';
  const completion=dramaPendingCompletion||(()=>finishDramaStep(type));
  state.initialGeneration=null;dramaRun(type,completion);
}

function handleShortDramaMessage(prompt) {
  if(state.references.some(isQuickEditTarget))return false;
  return handleStudioMessage(prompt);
}
document.addEventListener('submit',e=>{
  if(!['drama-brief-form','drama-script-form','drama-cast-form','drama-board-form'].includes(e.target.id))return;
  e.preventDefault();e.stopImmediatePropagation();if(!state.initialGeneration)dramaAdvance(e.target);
},true);
document.addEventListener('click',e=>{
  const ep=e.target.closest('[data-drama-episode]');
  if(ep){const form=$('#drama-board-form');if(form)saveDramaBoardFields(form);shortDrama.episode=+ep.dataset.dramaEpisode;persistShortDrama();const card=$('.drama-review');if(card)card.outerHTML=dramaBoardCard();return;}
  const button=e.target.closest('[data-drama]');if(!button||!shortDrama)return;
  const d=shortDrama,action=button.dataset.drama;
  if(action==='open-studio')resumeStudio(d);
  if(action==='confirm-generation')confirmStudioGeneration(d);
  if(action==='cancel-generation'){delete d.generationRequest;persistShortDrama();render();}
  if(action==='show-script')dramaShow(d.id+'-script');
  if(action==='show-cast')dramaShow(d.characters[0].assetId,'canvas');
  if(action==='show-boards')dramaShow(d.id+'-boards');
  if(action==='preview-episode')dramaShow(button.dataset.episodeId);
  if(action==='edit-episode')dramaShow(button.dataset.episodeId,'timeline');
  if(action==='all-assets'){state.assetsOpen=true;render();}
  
  if(action==='revise-script'){if(!d.boards.length)d.phase=1;else d.turns.push({role:'assistant',text:'The current script is open. Specify an episode and use “script change to: …” in this conversation. Existing storyboards and clips are preserved.'});persistShortDrama();dramaShow(d.id+'-script');scrollChat();}
  if(action==='resume')resumeShortDrama();
});

document.addEventListener('change',e=>{
  const form=e.target.closest('#drama-brief-form');
  if(!form || !['mode','source'].includes(e.target.name))return;
  const f=new FormData(form),d=shortDrama;
  for(const key of ['title','story','style','ratio','mode','source','region'])if(f.has(key))d.brief[key]=f.get(key);
  d.brief.episodes=+f.get('episodes');d.brief.length=+f.get('length');
  if(e.target.name==='source'&&d.brief.mode==='script') {
    const source=state.assets.find(a=>a.id===d.brief.source);
    if(source?.text)d.brief.story=source.text;
  }
  persistShortDrama();$('.drama-review').outerHTML=dramaBriefCard();
});

// Keep in-progress reviews in the same context when the user opens an asset or changes views.
document.addEventListener('input',e=>{
  const form=e.target.closest('#drama-brief-form,#drama-script-form,#drama-cast-form,#drama-board-form');
  if(!form||!shortDrama)return;
  const d=shortDrama,f=new FormData(form);
  if(form.id==='drama-brief-form'){
    for(const key of ['title','story','style','ratio','mode','source','region'])if(f.has(key))d.brief[key]=String(f.get(key));
    d.brief.episodes=+f.get('episodes');d.brief.length=+f.get('length');
  }else if(form.id==='drama-script-form'){
    d.scripts.forEach((script,i)=>{script.title=f.get('title-'+i);script.body=f.get('body-'+i);});
    dramaDoc(d.id+'-script',d.brief.title+' — Script',dramaScriptBlocks());
  }else if(form.id==='drama-cast-form'){
    d.characters.forEach((c,i)=>{c.name=f.get('name-'+i);c.role=f.get('role-'+i);c.look=f.get('look-'+i);});
    d.scenes.forEach((scene,i)=>{scene.name=f.get('scene-name-'+i);scene.description=f.get('scene-description-'+i);});
  }else saveDramaBoardFields(form);
  persistShortDrama();
});
