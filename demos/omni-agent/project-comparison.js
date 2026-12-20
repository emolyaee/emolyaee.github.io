let projectComparison = null;
let comparisonFrame;

function agentEditUndoState(message) {
  const edit = message.comparison;
  if (state.activeProjectId !== edit.projectId) return {reason:'切回此项目后可撤销'};
  const current = projectEditState();
  if (current === JSON.stringify(edit.after)) {
    return currentChatRun() ? {reason:'请等待当前任务完成'} : {available:true, current};
  }
  if (message.undoApplied || current === JSON.stringify(edit.before)) return {undone:true};
  return {reason:'草稿已有后续改动，请先撤销后续编辑'};
}

function editResultActions(message, index) {
  const edit = message.comparison;
  if (!edit) return message.notice
    ? `<div class="generation-steps">${icon('check')}<span>${esc(message.notice)}</span></div>` : '';
  const undo = agentEditUndoState(message);
  const project = state.assets.find(item => item.id === edit.projectId);
  const title = esc(edit.title);
  const projectName = esc(project?.name || '项目草稿');
  return `<div class="edit-result-card">
    <div class="edit-result-summary">
      <span class="edit-result-icon">${icon('doc')}</span>
      <div class="edit-result-copy"><strong title="${title}">${title}</strong><small title="${projectName}">${projectName}</small></div>
    </div>
    <div class="edit-result-actions">
      ${undo.undone ? '<span class="edit-result-undone">已撤销</span>'
        : `<button type="button" class="chat-undo-edit" data-undo-agent-edit="${index}" aria-disabled="${!undo.available}" title="${esc(undo.reason || '撤销本次修改')}">${icon('undo')}<span>撤销</span></button>`}
      <button type="button" class="chat-compare-edit" data-compare-edit="${index}" aria-haspopup="dialog">查看变更</button>
    </div>
  </div>`;
}

function undoAgentEdit(button) {
  const index = Number(button.dataset.undoAgentEdit);
  const message = state.messages[index];
  if (!message?.comparison) return;
  const undo = agentEditUndoState(message);
  if (!undo.available) {
    if (undo.reason) toast(undo.reason);
    return;
  }
  const edit = message.comparison;
  if (!projectDraftHasMedia(edit.before)) {
    toast('修改前的版本包含未加载的素材，重新导入后再试');
    return;
  }

  const before = JSON.stringify(edit.before);
  keepPreviousProjectDraft(edit.projectId, undo.current, edit.title);
  if (state.undoStack.at(-1) === before) {
    state.undoStack.pop();
    state.redoStack.push(undo.current);
  } else {
    snapshot();
  }
  applyProjectDraft(edit.before);
  appendProjectVersion(edit.projectId, projectEditState(), `撤销：${edit.title}`, 'restore');
  message.undoApplied = true;
  const restoreFocus = document.activeElement === button;
  save(true);
  render();
  if (restoreFocus) {
    $(`[data-compare-edit="${index}"]`)?.focus({preventScroll:true});
  }
  toast(`已撤销「${edit.title}」`);
}

function comparisonDuration(draft) {
  return draft.shots.reduce((total, shot) => total + shot.duration, 0);
}

function comparisonShot(draft, time) {
  let start = 0;
  for (const shot of draft.shots) {
    if (time < start + shot.duration || shot === draft.shots.at(-1)) return {shot, offset:Math.max(0,Math.min(time - start, shot.duration))};
    start += shot.duration;
  }
  return {shot:null, offset:0};
}

function firstComparisonChange({before, after}) {
  if (['caption','visualEffect','event','colorAdjustments'].some(key => JSON.stringify(before[key]) !== JSON.stringify(after[key]))) return 0;
  let time = 0;
  const visualFields = ['id','asset','duration','caption','effect','scale'];
  for (let i=0; i<Math.min(before.shots.length, after.shots.length); i++) {
    const previous = before.shots[i], next = after.shots[i];
    if (visualFields.some(key => previous[key] !== next[key])) return time;
    if(JSON.stringify(previous.quickRegions)!==JSON.stringify(next.quickRegions)){
      const delta=(next.quickRegions||[]).find(region=>!(previous.quickRegions||[]).some(item=>JSON.stringify(item)===JSON.stringify(region)));
      return time+(delta?delta.frame/24:0);
    }
    time += previous.duration;
  }
  return before.shots.length !== after.shots.length ? time : 0;
}

function openProjectComparison(button) {
  const edit = state.messages[Number(button.dataset.compareEdit)]?.comparison;
  if (!edit || state.page !== 'workspace' || projectComparison) return;
  const wasPlaying = state.playing;
  stop();
  stopAudio();
  $$('.asset-native-media').forEach(media => media.pause());
  closePopover();
  closeReferencePicker();
  closeReferenceNote();
  if (wasPlaying) render();

  projectComparison = {...edit, view:state.view, time:firstComparisonChange(edit), index:button.dataset.compareEdit,
    length:Math.max(comparisonDuration(edit.before), comparisonDuration(edit.after)), playing:false};
  mountProjectComparison();
}

function closeProjectComparison(restoreFocus = true) {
  if (!projectComparison) return;
  const {index} = projectComparison;
  projectComparison = null;
  cancelAnimationFrame(comparisonFrame);
  const dialog = $('.project-comparison');
  if (dialog) {
    $$('video', dialog).forEach(video => video.pause());
    dialog.close();
    dialog.remove();
  }
  if (restoreFocus) $(`[data-compare-edit="${index}"]`)?.focus({preventScroll:true});
}

function mountProjectComparison() {
  const dialog = document.createElement('dialog');
  dialog.className = 'project-comparison';
  dialog.setAttribute('aria-labelledby', 'compare-project-title');
  dialog.innerHTML = `
    <header class="comparison-header"><div><h2 id="compare-project-title">对比修改前后</h2><p>${esc(projectComparison.title)}</p></div>
      <button type="button" class="icon-btn" data-close-compare title="关闭对比" aria-label="关闭对比" autofocus>${icon('close')}</button></header>
    <div class="comparison-panes">${[['before','修改前'],['after','修改后']].map(([side, label])=>`<div class="comparison-pane" data-compare-side="${side}">
      <div class="comparison-pane-head"><strong>${label}</strong><span>${fmt(comparisonDuration(projectComparison[side]))}</span></div>
      <div class="comparison-frame"><div class="comparison-picture"><div class="comparison-media"></div><div class="comparison-caption" hidden></div><div class="comparison-event" hidden></div></div></div>
      <div class="comparison-shot"></div></div>`).join('')}</div>
    <div class="comparison-controls"><button type="button" class="icon-btn" data-play-compare aria-label="播放对比" title="播放对比">${icon('play')}</button>
      <span class="comparison-time"></span><input type="range" min="0" max="${projectComparison.length}" step="0.01" aria-label="对比播放进度" value="${projectComparison.time}"></div>
  `;
  $('#modal-root').append(dialog);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeProjectComparison();
  });
  let pressedBackdrop = false;
  const isBackdrop = event => {
    if (event.target !== dialog) return false;
    const bounds = dialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom;
  };
  dialog.addEventListener('pointerdown', event => { pressedBackdrop = isBackdrop(event); });
  dialog.addEventListener('click', event => {
    if (pressedBackdrop && isBackdrop(event)) closeProjectComparison();
    event.stopPropagation();
  });
  dialog.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.key === ' ' && !event.target.closest('input,button')) {
      event.preventDefault();
      toggleComparisonPlayback();
    }
  });
  $('[data-close-compare]',dialog).addEventListener('click', () => closeProjectComparison());
  $('[data-play-compare]',dialog).addEventListener('click', toggleComparisonPlayback);
  $('input',dialog).addEventListener('input', event => {
    projectComparison.time = Number(event.target.value);
    updateComparisonPlayer(true);
  });
  updateComparisonPlayer(true);
  dialog.showModal();
}

function updateComparisonPlayer(forceSeek = false) {
  const comparison = projectComparison;
  const player = $('.project-comparison');
  if (!comparison || !player) return;
  const {time, playing, length} = comparison;
  $('.comparison-time', player).textContent = `${fmt(time)} / ${fmt(length)}`;
  const slider = $('input', player);
  slider.value = time;
  slider.style.setProperty('--comparison-progress', `${length ? time / length * 100 : 0}%`);
  for (const pane of $$('[data-compare-side]', player)) {
    const draft = comparison[pane.dataset.compareSide];
    const ended = time >= comparisonDuration(draft);
    const {shot, offset} = comparisonShot(draft, time);
    const media = $('.comparison-media', pane);
    const source = state.assets.find(item => item.id === shot?.asset);
    const key = shot ? `${shot.id}:${source?.id}` : '';
    if (media.dataset.clip !== key) {
      $('video', media)?.pause();
      media.dataset.clip = key;
      const url = source?.mediaUrl || source?.url;
      const filter = effectCSS(shot, draft);
      const style = `filter:${esc(filter)};transform:scale(${(Number(shot?.scale) || 100) / 100})`;
      media.innerHTML = !source ? '<span>素材不可用</span>' : source.kind === 'video' && url
        ? `<video muted playsinline preload="auto" src="${esc(url)}" poster="${esc(img(source.id))}" style="${style}"></video>`
        : `<img src="${esc(img(source.id))}" alt="${esc(source.name)}" style="${style}">`;
      const video = $('video', media);
      if (video) {
        video.addEventListener('loadedmetadata', () => updateComparisonPlayer(true), {once:true});
        video.addEventListener('error', () => {media.innerHTML = `<img src="${esc(img(source.id))}" alt="${esc(source.name)}" style="${style}">`;}, {once:true});
      }
    }
    const video = $('video', media);
    if (video && video.readyState >= 1) {
      const videoTime = Math.min(offset, Math.max(0, video.duration - .04));
      if (Number.isFinite(videoTime) && (forceSeek || Math.abs(video.currentTime - videoTime) > .25)) video.currentTime = videoTime;
      if (playing && !ended && offset < video.duration && video.paused && !video.dataset.playPending) {
        video.dataset.playPending = 'true';
        video.play().catch(()=>{}).finally(()=>delete video.dataset.playPending);
      } else if ((!playing || ended || offset >= video.duration) && !video.paused) video.pause();
    }
    const picture=$('.comparison-picture',pane), frame=video||$('img',media);
    if(frame)drawQuickVisualEffects(picture,frame,shot?.quickRegions||[],offset,false);
    const caption = $('.comparison-caption', pane);
    caption.textContent = shot?.caption || draft.caption || '';
    caption.hidden = !caption.textContent;
    const event = $('.comparison-event', pane);
    event.textContent = draft.event ? [draft.event.title, draft.event.date, draft.event.ticket].filter(Boolean).join(' · ') : '';
    event.hidden = !event.textContent;
    $('.comparison-shot', pane).textContent = [shot?.name, ended ? '已结束' : ''].filter(Boolean).join(' · ');
  }
}

function toggleComparisonPlayback() {
  const comparison = projectComparison;
  const button = $('[data-play-compare]');
  if (!comparison || !button) return;
  if (comparison.playing) {
    comparison.playing = false;
    cancelAnimationFrame(comparisonFrame);
  } else {
    if (comparison.time >= comparison.length) comparison.time = 0;
    comparison.playing = true;
    let last = performance.now();
    const tick = now => {
      if (projectComparison !== comparison || !comparison.playing) return;
      comparison.time = Math.min(comparison.length, comparison.time + (now - last) / 1000);
      last = now;
      if (comparison.time >= comparison.length) {toggleComparisonPlayback();return;}
      updateComparisonPlayer();
      comparisonFrame = requestAnimationFrame(tick);
    };
    comparisonFrame = requestAnimationFrame(tick);
  }
  const label = comparison.playing ? '暂停对比' : '播放对比';
  button.setAttribute('aria-label', label);
  button.title = label;
  button.innerHTML = icon(comparison.playing ? 'pause' : 'play');
  updateComparisonPlayer(true);
}
