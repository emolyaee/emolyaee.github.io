/* Type colors are shared by asset cards and both asset browsers. */
function assetTypeIcon(kind,symbol,extra='') {
  const iconsByKind={project:'scissors',video:'video',image:'image',audio:'audio',document:'doc',folder:'assetFolder'};
  return icon(symbol||iconsByKind[kind]||'doc',`asset-type-icon asset-type-${kind} ${extra}`);
}

const workspaceConversations=new Map();
function workspaceConversationTitle(prompt) {
  const title=prompt?.trim().replace(/\s+/g,' ')||'New chat';
  const chars=Array.from(title);
  return chars.length>36?chars.slice(0,36).join('')+'…':title;
}
function activeConversationTitle() {
  const saved=workspaceConversations.get(mediaConversation);
  if(saved?.title) return saved.title;
  if(!state.mediaOnlyChat) return 'Ad creation';
  return workspaceConversationTitle(state.messages[0]?.prompt || (state.initialGeneration ? state.request : ''));
}
function workspaceConversationControls() {
  const title=esc(activeConversationTitle());
  return `<button type="button" class="chat-header-control chat-title" data-action="chat-history"
    title="${title}" aria-label="Project conversations · ${title}" aria-haspopup="menu">
      <span class="chat-header-label">${title}</span>${icon('chevron','chat-header-chevron')}
    </button><button type="button" class="chat-header-control chat-new-button" data-action="new-chat"
      title="New chat" aria-label="New chat">${icon('plus','chat-header-icon')}<span>New</span></button>`;
}
function rememberWorkspaceConversation() {
  persistShortDrama();
  workspaceConversations.set(mediaConversation,{
    title:activeConversationTitle(),page:state.page,request:state.request,requestTime:state.requestTime,
    initialGeneration:state.initialGeneration,
    initialProgress:state.initialProgress,mediaOnlyChat:!!state.mediaOnlyChat,
    messages:state.messages,references:state.references,chatDraft:state.chatDraft,resultDetailsOpen:state.resultDetailsOpen
  });
}
function registerWorkspaceConversation(prompt) {
  const conversation=workspaceConversations.get(mediaConversation);
  if(conversation && state.mediaOnlyChat && state.messages.length===1 && !dramaSessions.has(mediaConversation)) conversation.title=workspaceConversationTitle(prompt);
}
function showWorkspaceConversations(anchor) {
  const rows=new Map([[mediaConversation,activeConversationTitle()]]);
  for(const [id,chat] of [...workspaceConversations].reverse()) if(!rows.has(id)) rows.set(id,chat.title);
  for(const entry of state.history){
    const id=entry.mediaConversation||'legacy-'+entry.date;
    if(!rows.has(id)) rows.set(id,workspaceConversationTitle(entry.prompt));
  }
  popover(anchor,[...rows].map(([id,title])=>({value:'conversation:'+id,label:title,checked:id===mediaConversation})),'Project conversations');
}
function changeWorkspaceConversation(id) {
  if(currentChatRun()||state.messages.some(message=>message.tasks?.some(task=>task.status==='running'))){
    toast('请等待当前任务完成后再切换会话');
    return false;
  }
  rememberWorkspaceConversation();
  clearQuickSelection();
  closePopover();
  closeReferencePicker();
  closeReferenceNote();
  switchMediaConversation(id);
  chatScrollTop=null;
  Object.assign(state,{chatCollapsed:false,initialGeneration:null,initialProgress:null,mediaOnlyChat:true,
    messages:[],references:[],chatDraft:'',resultDetailsOpen:false});
  return true;
}
function newWorkspaceConversation() {
  if(!changeWorkspaceConversation()) return;
  if(state.page==='creation') {
    state.page='home';
    state.prompt='';
    state.request='';
  }
  render();
  ($('#chat-prompt') || $('#home-prompt'))?.focus({preventScroll:true});
}
function openWorkspaceConversation(id) {
  if(id===mediaConversation){if(state.page!=='home')return;}
  else if(!changeWorkspaceConversation(id))return;
  const chat=workspaceConversations.get(id);
  if(chat) {
    const {title,page,...snapshot}=chat;
    Object.assign(state,snapshot,{page:page==='creation'?'creation':'workspace'});
  } else {
    const entry=state.history.find(item=>(item.mediaConversation||'legacy-'+item.date)===id);
    if(entry) {
      state.page='workspace';
      state.request=entry.prompt;
      state.requestTime=Number.isFinite(Date.parse(entry.date))?new Date(entry.date).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'';
      state.mediaOnlyChat=restoreMediaConversation();
    }
  }
  restoreDramaConversationContext();
  render();
  $('#chat-prompt')?.focus({preventScroll:true});
}

const previewEditCatalog={
  captions:['Add captions','text'], polish:['Smart polish','sparkles'],
  trim:['Trim','scissors'], color:['Color','sparkles'],
  reprompt:['Reprompt','turn'], isolate:['Vocal isolation','mic'],
  'edit-text':['Edit text','text']
};
function previewEditActions(a) {
  const generated=productCapabilities(a).includes('reprompt')?['reprompt']:[];
  if(a.kind==='project') return ['captions','polish'];
  if(a.kind==='audio') return [...generated,...(a.demoStem?[]:['isolate'])];
  if(a.kind==='video') return ['trim',...generated];
  if(a.kind==='image') return ['color',...generated];
  if(a.kind==='document'&&(a.documentBlocks||a.text)&&!/\.pdf$/i.test(a.file)) return ['edit-text'];
  return [];
}
function previewEditTrigger(a) {
  if (!previewEditActions(a).length && !['image','video','project'].includes(a.kind)) return '';
  if(state.view==='timeline' && ['image','video','project'].includes(a.kind)) return `<button type="button" class="icon-btn preview-edit-trigger timeline-ai-edit-trigger" data-action="timeline-ai-edit" aria-label="Edit with AI" title="Edit with AI" aria-pressed="false">${icon('sparkles')}</button>`;
  return `<button type="button" class="icon-btn preview-edit-trigger" data-action="preview-edit-menu"
    aria-label="Edit tools" title="Edit tools" aria-haspopup="menu" aria-expanded="false">
    ${icon('sparkles')}
  </button>`;
}
function showPreviewEditMenu(anchor) {
  if ($('.preview-edit-menu')) {
    closePopover();
    return;
  }
  const asset = productAsset();
  const items = previewEditActions(asset).map(action => {
    const [label, symbol] = previewEditCatalog[action];
    const pending = action === 'reprompt' && currentChatRun()?.repromptSourceId===asset.id;
    return {value:'preview-edit:' + action, label:pending?'Generating…':label, icon:symbol, disabled:pending};
  });
  if(['image','video','project'].includes(asset.kind)){
    const surface=$('.product-viewport,.timeline-player-body');
    quickPause(surface);
    state.referenceContextTarget={kind:'player',view:state.view,previewId:state.previewAssetId,reference:playerQuickReference(),anchor:anchor.getBoundingClientRect(),source:surface};
    items.unshift({value:'reference-context-target',label:'Edit with AI',icon:'quickEdit'},{separator:true});
  }
  if (!items.length) return;
  popover(anchor,items,'',{above:true,alignRight:true});
  const menu = $('.popover');
  menu.classList.add('preview-edit-menu');
  menu.setAttribute('aria-label','Edit tools');
  anchor.setAttribute('aria-expanded','true');
  if (anchor.matches(':focus-visible')) $('button:not(:disabled)',menu)?.focus({preventScroll:true});
}
const previewColorLooks={Cinematic:'contrast(1.12) saturate(.8)',Warm:'sepia(.25) saturate(1.2)',Monochrome:'grayscale(1)'};
function workspaceEditDialog(a,action,content,cta='Apply') {
  modal(`<h2>${previewEditCatalog[action][0]}</h2>
    <p class="workspace-edit-source">${assetTypeIcon(a.kind)}<span>${esc(a.name)}</span></p>
    <form id="workspace-edit-form" data-edit-action="${action}" data-asset-id="${esc(a.id)}">${content}
      <div class="modal-actions"><button type="button" data-action="close-modal">Cancel</button>
      <button class="primary" type="submit">${cta}</button></div>
    </form>`);
}
function openPreviewEdit(action,id) {
  const a=state.assets.find(item=>item.id===id);
  if(!a||!previewEditActions(a).includes(action)) return;
  if(currentChatRun()) {toast('请等待当前任务完成');return;}
  if(action==='reprompt') {repromptProduct(a);return;}
  clearQuickSelection();
  if(action==='captions') workspaceEditDialog(a,action,
    `<label for="workspace-edit-value">Caption</label><textarea id="workspace-edit-value" placeholder="Enter a caption for the draft" required maxlength="160">${esc(state.caption)}</textarea>`);
  if(action==='polish') workspaceEditDialog(a,action,
    `<label for="workspace-edit-value">Style</label><select id="workspace-edit-value">
      <option value="Cinematic">Cinematic · contrast and crossfade</option>
      <option value="Warm">Warm · warmer tones and crossfade</option></select>`);
  if(action==='trim') {
    const length=Number($('.product-video')?.duration)||a.trim?.sourceDuration||a.duration;
    if(!Number.isFinite(length)||length<=.05) {toast('视频时长不可用');return;}
    workspaceEditDialog(a,action,`<div class="workspace-edit-fields">
      <div><label for="workspace-trim-start">Start (seconds)</label><input id="workspace-trim-start" type="number" min="0" max="${length}" step="any" value="${a.trim?.start??0}" required></div>
      <div><label for="workspace-trim-end">End (seconds)</label><input id="workspace-trim-end" type="number" min="0" max="${length}" step="any" value="${a.trim?.end??length}" required></div>
      </div><p class="reprompt-note">Sets the preview range and clip length when added to the timeline. Download keeps the original video.</p>`,'Save trim');
  }
  if(action==='color') workspaceEditDialog(a,action,
    `<label for="workspace-edit-value">Look</label><select id="workspace-edit-value">${['Original',...Object.keys(previewColorLooks)].map(look=>`<option ${(a.colorLook||'Original')===look?'selected':''}>${look}</option>`).join('')}</select>`);
  if(action==='edit-text') workspaceEditDialog(a,action,
    `<label for="workspace-edit-value">Document text</label><textarea id="workspace-edit-value" class="workspace-document-text" required>${esc(a.documentBlocks?.map(block=>block[1]).join('\n\n')||a.text)}</textarea>`,'Save a text copy');
  if(action==='isolate') workspaceEditDialog(a,action,
    `<label for="workspace-edit-value">Output</label><select id="workspace-edit-value"><option value="vocals">Vocals</option><option value="instrumental">Instrumental</option></select>
      <p class="reprompt-note">Try the interaction with a bundled sample. The output uses demo audio, and your source stays unchanged.</p>`,'Try with sample');
}
function submitPreviewEdit(form) {
  const a=state.assets.find(item=>item.id===form.dataset.assetId),action=form.dataset.editAction;
  if(!a||!previewEditActions(a).includes(action)||currentChatRun()) return;
  const value=$('#workspace-edit-value')?.value.trim();
  const start=$('#workspace-trim-start')?.valueAsNumber,end=$('#workspace-trim-end')?.valueAsNumber;
  const sourceDuration=$('#workspace-trim-end')?.max;
  if(action==='trim'&&!(start>=0&&end<=Number(sourceDuration)&&end-start>=.05)){
    const field=$('#workspace-trim-end');
    field.setCustomValidity('End must be at least 0.05 seconds after start.');
    field.reportValidity();
    return;
  }
  if(['captions','edit-text'].includes(action)&&!value) return;
  if(a.kind==='project'&&state.activeProjectId!==a.id) return;
  const label=previewEditCatalog[action][0];
  const ref={...captureAssetReference(a.id),role:'edit',quick:true};
  const projectVersion=a.updatedAt;
  closeModal();
  state.chatCollapsed=false;
  chatMessage(`${label} · ${a.name}`,()=>{
    if(!state.assets.includes(a)||(a.kind==='project'&&(state.activeProjectId!==a.id||a.updatedAt!==projectVersion))){
      return {response:'The target changed while this was running. Open it again to apply the edit.'};
    }
    if(action==='captions'){
      snapshot();state.caption=value;
      for(const shot of state.shots) delete shot.caption;
      return {response:'Added the caption across this draft.'};
    }
    if(action==='polish'){
      snapshot();state.visualEffect=value;state.transition='Dissolve';
      for(const shot of state.shots) delete shot.effect;
      return {response:`Applied ${value.toLowerCase()} color and a crossfade between shots.`};
    }
    if(action==='trim'){
      a.trim={start,end,sourceDuration:Number(sourceDuration)};a.duration=Math.round((end-start)*100)/100;markAssetUpdated(a.id);
      return {response:`Saved the preview range from ${start.toFixed(2)}s to ${end.toFixed(2)}s. The original file is unchanged.`};
    }
    if(action==='color'){
      a.colorLook=value;a.previewFilter=previewColorLooks[value]||'none';markAssetUpdated(a.id);
      return {response:`Updated the image preview to ${value.toLowerCase()}. The original file is unchanged.`};
    }
    if(action==='edit-text'){
      const id='document-edit-'+crypto.randomUUID(),name=a.name+' · Edited',file=name+'.txt';
      addWorkspaceAsset({id,name,file,kind:'document',origin:'generated',text:value,
        mediaUrl:URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}))});
      if(state.view==='preview'&&state.previewAssetId===a.id) state.selected=state.previewAssetId=id;
      return {response:'Saved an editable text copy. The original document is unchanged.',artifactId:id};
    }
    const vocals=value==='vocals',id='stem-'+crypto.randomUUID(),name=vocals?'Sample · Vocals':'Sample · Instrumental';
    addWorkspaceAsset({id,name,file:vocals?'demo-vocals.wav':'atmosphere-score.wav',kind:'audio',origin:'generated',demoStem:true,duration:vocals?3.84:16,
      mediaUrl:vocals?'./assets/media/demo-vocals.wav':'./assets/media/atmosphere-score.wav'});
    return {response:`Added a playable ${vocals?'vocal':'instrumental'} demo stem to Assets. The original audio is unchanged.`,artifactId:id};
  },[ref],a.kind==='project'?'edit':'asset');
}
document.addEventListener('input',e=>{if(e.target.id==='workspace-trim-end')e.target.setCustomValidity('');});
