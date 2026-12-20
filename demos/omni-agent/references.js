/* Explicit references send a prompt with the selected object. */
const referenceNoteState = { ref:null, anchor:null, mention:null, returnFocus:null, source:null };
const inlineEditWidth = 350;
function inlineEditPrompt({id,label,sendLabel,maxLength,sendHint,value='',placeholder='Tell AI what to change…',showVoice=true}) {
  const description=sendHint?`aria-describedby="${sendHint}"`:'';
  return `<div class="inline-edit-prompt">
    <textarea id="${id}" aria-label="${esc(label)}" ${description} placeholder="${esc(placeholder)}" rows="1"
      ${maxLength?`maxlength="${maxLength}"`:''}>${esc(value)}</textarea>
    ${showVoice?`<button type="button" class="inline-edit-voice" data-inline-edit-voice="${id}" aria-label="语音输入" title="语音输入">${icon('mic')}</button>`:''}
    <button type="submit" class="inline-edit-send" aria-label="${esc(sendLabel)}" ${description}
      ${sendHint?'':`title="${esc(sendLabel)} (Enter)"`}>${icon('up')}</button>
    ${sendHint?`<div class="quick-send-hint" id="${sendHint}" role="tooltip">
      <span><span>添加</span><span class="quick-shortcut"><kbd aria-label="Command">⌘</kbd><kbd aria-label="Enter">↵</kbd></span></span>
      <span><span>发送</span><span class="quick-shortcut"><kbd aria-label="Enter">↵</kbd></span></span>
    </div>`:''}
  </div>`;
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-inline-edit-voice]');
  if (button) voice(button.dataset.inlineEditVoice);
});
function setEditTextHighlight(key, range) {
  if (!window.CSS?.highlights || !window.Highlight) return;
  if (range) CSS.highlights.set(key, new Highlight(range));
  else CSS.highlights.delete(key);
}
function referenceCanSend(){return !!($('#chat-prompt')?.value.trim()||state.chatDraft?.trim()||state.references.some(r=>r.note?.trim()));}
function updateReferenceSend(){const button=$('#chat-form .send-btn');if(button)button.disabled=!currentChatRun()&&!(referenceCanSend()||canSendFrames()||(state.page==='creation'&&state.attachments.length));}
function referenceDraftCards(){return state.references.map(ref=>`<div class="draft-reference ${ref.note?'has-note':''}"><span class="reference-icon">${ref.thumbnail?`<img class="draft-reference-thumbnail" alt="" src="${esc(ref.thumbnail)}">`:icon(referenceIcon(ref))}</span><button type="button" class="reference-note-copy" data-ref-note="${ref.id}" title="修改引用备注" aria-label="修改 ${esc(ref.label)} 的引用备注"><span class="reference-label">${esc(ref.label)}</span>${ref.note?`<span class="reference-note-text">${esc(ref.note)}</span>`:''}</button><button type="button" class="reference-role ${ref.role==='edit'?'edit':''}" data-ref-role="${ref.id}" ${ref.target==='range'?'disabled':''} title="切换引用用途">${ref.role==='edit'?'编辑':'参考'}</button><button type="button" class="reference-remove" data-ref-remove="${ref.id}" aria-label="移除引用 ${esc(ref.label)}">${icon('close')}</button></div>`).join('');}
function isInlineChatAttachment(ref){return ref.target==='asset'&&ref.role!=='edit'&&!ref.note;}
function referenceSentCards(refs,messageIndex,{filter=()=>true}={}){if(!refs?.some(filter))return '';return `<div class="message-references" aria-label="此消息的引用">${refs.map((ref,i)=>!filter(ref)?'':`<button class="message-reference ${ref.target==='quote'?'text-quote-reference':''} ${ref.role==='edit'?'edit':''}" data-message-ref="${messageIndex}:${i}" title="查看发送时的引用：${esc(ref.label)}">${icon(referenceIcon(ref))}<span class="reference-message-copy"><span>${esc(ref.label)}</span>${ref.sourceLabel?`<span class="text-quote-source">${esc(ref.sourceLabel)}</span>`: ''}${ref.note?`<span class="reference-note-text">${esc(ref.note)}</span>`:''}</span><small>${ref.role==='edit'?'编辑':'参考'}</small></button>`).join('')}</div>`;}
function referenceAnchorRect(anchor){if(anchor?.getBoundingClientRect)return anchor.getBoundingClientRect();if(anchor&&Number.isFinite(anchor.left))return anchor;const input=$('#chat-prompt');return input?.getBoundingClientRect()||{left:innerWidth/2,top:innerHeight/2,bottom:innerHeight/2,right:innerWidth/2};}
function openReferenceNote(ref, anchor, {range, source} = {}) {
  if (!ref) return;
  closeReferenceNote();
  const existing = state.references.find(r => r.id === ref.id)
    || state.references.find(r => !ref.quick && !r.quick && ref.target !== 'quote' && r.target === ref.target && r.targetId === ref.targetId
    && r.from === ref.from && r.to === ref.to);
  referenceNoteState.ref = structuredClone(existing || ref);
  referenceNoteState.anchor = referenceAnchorRect(anchor);
  referenceNoteState.mention = referencePicker.mention ? {...referencePicker.mention} : null;
  referenceNoteState.returnFocus = anchor?.focus ? anchor : null;
  referenceNoteState.source = source || anchor?.closest?.('[data-artifact-product],[data-node],[data-asset],[data-seek-shot],[data-track-shot],[data-shot],[data-message-ref],.draft-reference');
  referenceNoteState.source?.classList.add('reference-edit-selected');
  setEditTextHighlight('reference-edit-text',range);
  closePopover();
  closeReferencePicker();

  $('#reference-note-root').innerHTML = `
    <section class="reference-note-popover inline-edit-popover" role="dialog" aria-modal="false" aria-label="AI Edit">
      <form id="reference-note-form">
        ${inlineEditPrompt({id:'reference-note-input',label:`编辑指令：${ref.label}`,sendLabel:'发送指令',maxLength:1000,sendHint:'reference-send-hint'})}
      </form>
    </section>`;

  const input = $('#reference-note-input');
  input.value = referenceNoteState.ref.note || '';
  const submit = $('.reference-note-popover .inline-edit-send');
  submit.disabled = !input.value.trim();
  input.addEventListener('input', () => {
    submit.disabled = !input.value.trim();
    positionReferenceNote();
  });
  positionReferenceNote();
  input.focus({preventScroll:true});
}

function positionReferenceNote() {
  const panel = $('.reference-note-popover');
  if (!panel) return;
  const anchor = referenceNoteState.anchor;
  const width = Math.min(inlineEditWidth, innerWidth - 24);
  panel.style.width = width + 'px';
  const height = panel.offsetHeight;
  const above = anchor.top - height - 8;
  const below = Math.min(innerHeight - height - 12, (anchor.bottom ?? anchor.top) + 8);
  panel.style.left = Math.max(12, Math.min(innerWidth - width - 12, anchor.left)) + 'px';
  const top = (anchor.bottom ?? anchor.top) + 8 + height <= innerHeight - 12
    ? below : Math.max(12, above >= 12 ? above : below);
  panel.style.top = top + 'px';
  const hint = $('#reference-send-hint');
  hint.classList.toggle('opens-below', top < hint.offsetHeight + 19);
}
function closeReferenceNote(restoreFocus=false){
  const source=referenceNoteState.returnFocus;
  $('#reference-note-root')?.replaceChildren();
  referenceNoteState.source?.classList.remove('reference-edit-selected');
  setEditTextHighlight('reference-edit-text',null);
  Object.assign(referenceNoteState,{ref:null,anchor:null,mention:null,returnFocus:null,source:null});
  if(restoreFocus&&source?.isConnected)source.focus();
}
function commitReferenceNote(toDraft = false) {
  if (!referenceNoteState.ref) return;
  const prompt = $('#reference-note-input').value.trim();
  if (!prompt) return;
  const {note, ...reference} = referenceNoteState.ref;
  if (toDraft) {
    const composer = $('#chat-prompt');
    if (!composer) return;
    state.chatDraft = [composer.value.trimEnd(), prompt].filter(Boolean).join('\n\n');
    composer.value = state.chatDraft;
    closeReferenceNote();
    addDraftReference({...reference,note:''}, {consumeMention:false});
    const draft = $('#chat-prompt');
    draft?.setSelectionRange(draft.value.length,draft.value.length);
    return;
  }
  sendChat({direct: {prompt, references: [reference]}});
}
function handleReferenceNoteKey(e) {
  if (!referenceNoteState.ref || e.isComposing) return false;
  if (e.key === 'Escape') {
    e.preventDefault();e.stopPropagation();closeReferenceNote(true);return true;
  }
  if (e.key === 'Enter' && !e.shiftKey && e.target.matches('#reference-note-input, #reference-note-form .inline-edit-send')) {
    e.preventDefault();commitReferenceNote(e.metaKey);return true;
  }
  return false;
}
document.addEventListener('click', e => {
  if (e.metaKey && e.target.closest('#reference-note-form .inline-edit-send')) {
    e.preventDefault();
    commitReferenceNote(true);
  }
});
document.addEventListener('click',e=>{if(referenceNoteState.ref&&!e.target.closest('.reference-note-popover'))closeReferenceNote();},{capture:true});
window.addEventListener('resize',positionReferenceNote);

/* The same selection action is used by chat messages and document previews. */
function hideTextQuoteAction() {
  $('#text-quote-root')?.replaceChildren();
}

function selectedTextQuote() {
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return null;
  const range = selection.getRangeAt(0);
  const container = node => (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement)
    ?.closest('[data-chat-quote], .product-document-paper, .pdf-text-layer, .canvas-node.text-node');
  const source = container(range.startContainer);
  if (!source || source !== container(range.endContainer)) return null;
  const doc = source.closest('[data-document-quote]');
  const node=source.closest('.canvas-node.text-node');
  if (!doc && !node && !source.closest('.chat-messages')) return null;
  const text = selection.toString().trim();
  if (!text) return null;
  const viewport = (doc || node?.closest('.canvas-viewport') || source.closest('.chat-body')).getBoundingClientRect();
  const bounds = [...range.getClientRects()].find(rect => rect.width && rect.bottom > viewport.top && rect.top < viewport.bottom);
  if (!bounds) return null;
  const page = source.dataset.pdfPage;
  const parent = node => node.nodeType===Node.ELEMENT_NODE?node:node.parentElement;
  const from=parent(range.startContainer).closest('[data-doc-block]');
  const to=parent(range.endContainer).closest('[data-doc-block]');
  let blockIndex, offset;
  if(from && from===to){
    const lead=range.cloneRange();
    lead.selectNodeContents(from);lead.setEnd(range.startContainer,range.startOffset);
    blockIndex=+from.dataset.docBlock;offset=lead.toString().length+selection.toString().length-selection.toString().trimStart().length;
  }
  return {bounds, viewport, range:range.cloneRange(), source, ref:{
    id:'quote-'+crypto.randomUUID(), target:'quote', role:'edit', label:text,
    assetId:doc?state.previewAssetId:undefined,nodeId:node?.dataset.node,blockIndex,offset,
    sourceLabel:doc ? doc.dataset.documentQuote + (page ? ' · 第 '+page+' 页' : '') : node?'画布文字':'对话引用'
  }};
}

let quotePointerDown = false;
let quoteFrame;
function scheduleTextQuoteAction() {
  cancelAnimationFrame(quoteFrame);
  quoteFrame = requestAnimationFrame(() => {
    if (quotePointerDown || referenceNoteState.ref || !$('#chat-form') || state.initialGeneration) return;
    const quote = selectedTextQuote();
    if (!quote || (quickActive() && ((quote.ref.assetId && state.view==='preview') || quote.ref.nodeId))) {hideTextQuoteAction();return;}
    const root = $('#text-quote-root');
    const button = root.firstElementChild || document.createElement('div');
    if (!button.isConnected) {
      button.className = 'text-quote-action text-selection-tools';
      button.setAttribute('role','toolbar');
      button.setAttribute('aria-label','Selected text actions');
      button.innerHTML = `<button type="button" data-text-edit>${icon('sparkles')}<span>Edit with AI</span></button><button type="button" data-text-reference title="Add to reference" aria-label="Add to reference">${icon('quote')}</button>`;
      button.addEventListener('mousedown', event => event.preventDefault());
      button.addEventListener('click', event => {
        const selected = selectedTextQuote();
        if (!selected) {hideTextQuoteAction();return;}
        const rect = selected.range.getBoundingClientRect();
        hideTextQuoteAction();
        window.getSelection().removeAllRanges();
        if(event.target.closest('[data-text-reference]'))addObjectReferences([selected.ref]);
        else openReferenceNote(selected.ref,rect,{range:selected.range,source:selected.source});
      });
      root.append(button);
    }
    const {bounds,viewport} = quote;
    const top = Math.max(bounds.top, viewport.top) - button.offsetHeight - 6;
    button.style.left = Math.max(8,Math.min(bounds.left,innerWidth-button.offsetWidth-8)) + 'px';
    button.style.top = (top >= 8 ? top : Math.min(bounds.bottom+6,innerHeight-button.offsetHeight-8)) + 'px';
  });
}
document.addEventListener('selectionchange', scheduleTextQuoteAction);
document.addEventListener('pointerdown', event => {
  if (event.target.closest('.text-quote-action')) return;
  quotePointerDown = true;
  hideTextQuoteAction();
});
for (const type of ['pointerup','pointercancel']) {
  document.addEventListener(type, () => {
    if (!quotePointerDown) return;
    quotePointerDown = false;
    scheduleTextQuoteAction();
  });
}
document.addEventListener('scroll', hideTextQuoteAction, {capture:true,passive:true});
window.addEventListener('resize', hideTextQuoteAction);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !$('.text-quote-action')) return;
  hideTextQuoteAction();
  window.getSelection()?.removeAllRanges();
  event.stopImmediatePropagation();
}, {capture:true});

function editTextQuote(prompt, quote) {
  const replacement = prompt.match(/^(?:请\s*)?(?:改写为|改写成|改成|改为|替换成|替换为|rewrite as|change to)\s*[:：]?\s*([\s\S]+)$/i)?.[1]?.trim();
  if (replacement) return {response:replacement.replace(/^[“"「](.+)[”"」]$/s,'$1'), notice:'选中文字的替换建议'};
  if (/精简|简短|缩短|shorten|concise/i.test(prompt)) {
    const firstSentence = quote.label.match(/^.+?[。！？.!?](?=\s|[\p{Script=Han}]|$)/u)?.[0];
    if (firstSentence && firstSentence.length < quote.label.length) {
      return {response:firstSentence, notice:'精简建议 · 保留首句'};
    }
  }
  return {response:'已收到这段原文和修改要求。此演示可试「改为：你的新文案」，选中多句话时也可试「精简」。'};
}
