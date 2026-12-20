const projectVersionDate = new Intl.DateTimeFormat('zh-CN', {
  month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit'
});

const unnamedProjectVersion = '未命名版本';

function appendProjectVersion(id, data, label, kind = 'checkpoint') {
  const versions = state.projectVersions[id] ??= [];
  const number = (versions.at(-1)?.number || 0) + 1;
  versions.push({number, date:Date.now(), label, kind, draft:JSON.parse(data)});
  if (versions.length > 30) versions.shift();
  return versions.at(-1);
}

function keepPreviousProjectDraft(id, data, label) {
  const last = state.projectVersions[id]?.at(-1);
  if (!last || JSON.stringify(last.draft) !== data) appendProjectVersion(id, data, label);
}

function summarizeProjectEdit(before, after) {
  const names = [];
  const oldShots = new Map(before.shots.map(shot => [shot.id, shot]));
  const newShots = new Map(after.shots.map(shot => [shot.id, shot]));
  const removed = before.shots.filter(shot => !newShots.has(shot.id));
  const added = after.shots.filter(shot => !oldShots.has(shot.id));
  const retained = after.shots.filter(shot => oldShots.has(shot.id));
  const oldOrder = before.shots.filter(shot => newShots.has(shot.id)).map(shot => shot.id);
  const newOrder = retained.map(shot => shot.id);
  const orderChanged = oldOrder.some((id, index) => id !== newOrder[index]);
  const scope = (shots, all = false) => all ? '片段' : shots.length === 1 ? ` ${shots[0].name}` : ` ${shots.length} 个分镜`;
  if (removed.length) names.push(`删除${scope(removed)}`);
  if (added.length) names.push(`新增${scope(added)}`);
  if (orderChanged) names.push(oldOrder.every((id, index) => id === newOrder.at(-1 - index)) ? '倒序排列分镜' : '调整分镜顺序');
  const resized = retained.filter(shot => shot.duration !== oldShots.get(shot.id).duration);
  if (resized.length) {
    const changes = resized.map(shot => shot.duration - oldShots.get(shot.id).duration);
    const verb = changes.every(change => change < 0) ? '缩短' : changes.every(change => change > 0) ? '延长' : '调整';
    names.push(verb + scope(resized, resized.length === after.shots.length) + (verb === '调整' ? '时长' : ''));
  }
  const changedColor = retained.filter(shot => shot.effect !== oldShots.get(shot.id).effect);
  if (before.visualEffect !== after.visualEffect || changedColor.length) {
    const effect = before.visualEffect !== after.visualEffect ? after.visualEffect : changedColor[0].effect;
    const treatment = {Warm:'暖色调', Monochrome:'黑白调色', Cinematic:'电影感调色', Dreamy:'梦幻调色'}[effect];
    names.push(treatment ? `应用${treatment}` : '调整调色');
  }
  if(retained.some(shot=>JSON.stringify(shot.quickRegions)!==JSON.stringify(oldShots.get(shot.id).quickRegions))) names.push('调整局部画面');
  if (before.caption !== after.caption || retained.some(shot => shot.caption !== oldShots.get(shot.id).caption)) names.push('更新字幕');
  const differs = key => JSON.stringify(before[key]) !== JSON.stringify(after[key]);
  if (differs('event')) names.push('更新活动信息');
  if (differs('audioClips')) names.push('更新音轨');
  if (differs('overlayClips')) names.push('更新叠加素材');
  if (differs('textClips')) names.push('更新文字轨');
  if (differs('transition')) names.push('调整转场');
  if (!changedColor.length && before.visualEffect === after.visualEffect && differs('colorAdjustments')) names.push('调整画面色彩');
  if (retained.some(shot => shot.asset !== oldShots.get(shot.id).asset)) names.push('替换分镜素材');
  if (retained.some(shot => shot.scale !== oldShots.get(shot.id).scale)) names.push('调整画面缩放');
  if (retained.some(shot => shot.volume !== oldShots.get(shot.id).volume)) names.push('调整片段音量');
  return names.slice(0, 2).join('、') || '更新项目草稿';
}

function recordAgentProjectEdit(id, before) {
  const after = projectEditState();
  if (state.activeProjectId !== id || before === after) return null;
  keepPreviousProjectDraft(id, before, 'Agent 修改前的草稿');
  const previous = state.projectVersions[id].at(-1);
  const next = appendProjectVersion(id, after, summarizeProjectEdit(previous.draft, JSON.parse(after)), 'agent');
  return {projectId:id, before:previous.draft, after:next.draft, title:next.label};
}

function projectVersionTitle(versions, version, index = versions.indexOf(version)) {
  if (!version.number) return '当前草稿';
  if (version.kind) return version.label || unnamedProjectVersion;
  if (!version.label || version.label === '手动保存') return unnamedProjectVersion;
  if (['Agent 修改前的草稿', '恢复前的草稿'].includes(version.label)) return version.label;
  const restored = /^恢复自 V(\d+)$/.exec(version.label);
  if (restored) {
    const source = versions.findIndex((item, i) => i < index && item.number === Number(restored[1]));
    return source < 0 ? '已恢复的草稿' : `恢复：${projectVersionTitle(versions, versions[source], source).replace(/^恢复：/, '')}`;
  }
  return index > 0 ? summarizeProjectEdit(versions[index - 1].draft, version.draft) : version.label;
}

function projectVersionRows(id) {
  const versions = state.projectVersions[id] || [];
  const last = versions.at(-1);
  const currentIsSaved = last && JSON.stringify(last.draft) === projectEditState();
  const rows = versions.map((version, index) => ({...version,
    title:projectVersionTitle(versions, version, index), current:!!currentIsSaved && version === last
  })).reverse();
  if (!currentIsSaved) rows.unshift({number:0, current:true});
  return rows;
}

function openProjectVersions(anchor) {
  if ($('.project-version-popover')) {
    closePopover();
    return;
  }
  showProjectVersions(anchor);
}

function showProjectVersions(anchor, focusSave = false) {
  const project = productAsset();
  if (!anchor || project.kind !== 'project' || project.id !== state.activeProjectId) return;
  closePopover();
  const rows = projectVersionRows(project.id);
  const versionDate = row => row.date ? `<time datetime="${new Date(row.date).toISOString()}">${projectVersionDate.format(row.date)}</time>` : '';
  const rowContent = row => `<span class="version-copy">
    <span class="version-name"><strong title="${esc(row.title || '当前草稿')}">${esc(row.title || '当前草稿')}</strong>${row.current && row.number ? '<small class="version-current">当前</small>' : ''}</span>
    ${versionDate(row)}
  </span>`;
  $('#popover-root').innerHTML = `<section class="popover project-version-popover" role="dialog"
    aria-labelledby="project-versions-title" data-project-versions="${esc(project.id)}">
    <h2 id="project-versions-title" tabindex="-1">历史版本</h2>
    <div class="project-version-list" aria-label="项目版本">${rows.map(row => row.current
      ? `<div class="project-version-row is-current" aria-current="true">${rowContent(row)}</div>`
      : `<button type="button" class="project-version-row" data-restore-project-version="${row.number}" aria-label="恢复到：${esc(row.title)}，${projectVersionDate.format(row.date)}">
          ${rowContent(row)}<span class="version-restore" aria-hidden="true">恢复</span></button>`).join('')}
      ${rows.length === 1 && !rows[0].number ? '<p class="version-empty">还没有历史版本。</p>' : ''}
    </div>
    <footer class="project-version-footer"><button type="button" data-save-project-version>${icon('plus')}保存当前版本</button></footer>
  </section>`;
  const panel = $('.project-version-popover');
  const rect = anchor.getBoundingClientRect();
  panel.style.left = Math.max(8, Math.min(rect.left, innerWidth - panel.offsetWidth - 8)) + 'px';
  panel.style.top = Math.max(8, Math.min(rect.bottom + 7, innerHeight - panel.offsetHeight - 8)) + 'px';
  anchor.setAttribute('aria-expanded', 'true');
  $(focusSave ? '[data-save-project-version]' : 'h2', panel)?.focus({preventScroll:true});
}

function nameProjectVersion(button) {
  const id = button.closest('.project-version-popover').dataset.projectVersions;
  if (state.activeProjectId !== id) return;
  modal(`<h2 id="project-version-save-title">保存当前版本</h2>
    <form id="project-version-save-form" data-project-id="${esc(id)}">
      <label for="project-version-name">版本名称（可选）</label>
      <input id="project-version-name" name="name" type="text" maxlength="60" placeholder="${unnamedProjectVersion}" autocomplete="off">
      <div class="modal-actions"><button type="button" data-action="close-modal">取消</button><button type="submit" class="primary">保存</button></div>
    </form>`, 'project-version-save-modal');
  $('.project-version-save-modal').setAttribute('aria-labelledby', 'project-version-save-title');
}

function saveCurrentProjectVersion(form) {
  const id = form.dataset.projectId;
  if (state.activeProjectId !== id) {closeModal();return;}
  const name = form.elements.namedItem('name').value.trim() || unnamedProjectVersion;
  appendProjectVersion(id, projectEditState(), name, 'manual');
  save();
  closeModal();
  toast(`已保存「${name}」`);
}

function projectDraftHasMedia(draft) {
  const media = new Set(state.assets.map(asset => asset.id));
  return [...draft.shots, ...(draft.overlayClips || []), ...(draft.audioClips || [])]
    .every(clip => !clip.asset || media.has(clip.asset));
}

function applyProjectDraft(draft) {
  stop();
  stopAudio();
  state.shots = structuredClone(draft.shots);
  applyProductSettings({projectSettings:draft});
  state.time = Math.max(0, Math.min(state.time, duration() - .01));
  state.shotIndex = shotAt(state.time);
}

function restoreProjectVersion(button) {
  const id = button.closest('.project-version-popover').dataset.projectVersions;
  if (state.activeProjectId !== id) return;
  const target = state.projectVersions[id]?.find(version => version.number === Number(button.dataset.restoreProjectVersion));
  if (!target) return;
  const {draft} = target;
  const name = projectVersionTitle(state.projectVersions[id], target).replace(/^恢复：/, '');
  if (!projectDraftHasMedia(draft)) {
    toast('此版本包含未加载的素材，重新导入后再试');
    return;
  }

  keepPreviousProjectDraft(id, projectEditState(), '恢复前的草稿');
  snapshot();
  applyProjectDraft(draft);
  appendProjectVersion(id, projectEditState(), `恢复：${name}`, 'restore');
  save(true);
  render();
  $('.project-version-trigger')?.focus({preventScroll:true});
  toast(`已恢复「${name}」`);
}
