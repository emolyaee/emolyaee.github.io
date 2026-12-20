/* Multi-project (1:N) and per-project multi-session management for Omni Agent. */

const PROJECT_STORE_KEY = 'omni-agent-projects-v1';
const STATUS_SHOWCASE_KEY = 'omni-agent-status-showcase-v1';

const projectStore = {
  projects: [],
  activeProjectId: null,
  pendingNewProject: true,
  previousProjectId: null,
  searchQuery: '',
  sidebarOpenHome: true,
  sidebarOpenWorkspace: false,
  projectsPageQuery: '',
  sessionSugExpanded: false
};

const capsuleDoneTimers = new Map();
const backgroundProjectTimers = new Map();

function normalizeTaskStatus(status) {
  return ['idle', 'running', 'done', 'failed', 'waiting'].includes(status) ? status : 'idle';
}

function clearCapsuleDoneTimer(projectId) {
  const timer = capsuleDoneTimers.get(projectId);
  if (timer) {
    clearTimeout(timer);
    capsuleDoneTimers.delete(projectId);
  }
}

function scheduleCapsuleDoneAutoClear(projectId) {
  clearCapsuleDoneTimer(projectId);
  const timer = setTimeout(() => {
    capsuleDoneTimers.delete(projectId);
    const proj = projectStore.projects.find(p => p.id === projectId);
    if (!proj || proj.taskStatus !== 'done') return;
    // Only auto-clear after 3s when the user is viewing this project with the minimized capsule visible
    const isActiveMinimized = state.page === 'workspace'
      && !projectStore.pendingNewProject
      && projectStore.activeProjectId === projectId
      && state.chatCollapsed;
    if (isActiveMinimized) {
      proj.taskStatus = 'idle';
      proj.taskStatusDetail = '';
      persistProjectStore();
      syncTaskStatusIndicators();
    }
  }, 3000);
  capsuleDoneTimers.set(projectId, timer);
}

function setProjectTaskStatus(projectId, status, detail = '') {
  const proj = projectStore.projects.find(p => p.id === projectId);
  if (!proj) return;
  const next = normalizeTaskStatus(status);
  clearCapsuleDoneTimer(projectId);
  proj.taskStatus = next;
  proj.taskStatusDetail = detail || '';
  const isCurrentWorkspace = state.page === 'workspace'
    && !projectStore.pendingNewProject
    && projectStore.activeProjectId === projectId;
  // If current project finishes while chat panel is minimized -> show green done for 3s then revert to idle
  if (next === 'done' && isCurrentWorkspace && state.chatCollapsed) {
    scheduleCapsuleDoneAutoClear(projectId);
  }
  persistProjectStore();
  syncTaskStatusIndicators();
}

function clearProjectNotificationStatus(projectId, { allowClearRunning = false } = {}) {
  const proj = projectStore.projects.find(p => p.id === projectId);
  if (!proj) return;
  const cur = normalizeTaskStatus(proj.taskStatus);
  if (cur === 'idle') return;
  if (cur === 'running' && !allowClearRunning) return;
  clearCapsuleDoneTimer(projectId);
  proj.taskStatus = 'idle';
  proj.taskStatusDetail = '';
  persistProjectStore();
}

function getEffectiveCapsuleStatus() {
  const proj = getActiveProject();
  if (!proj || projectStore.pendingNewProject) return 'idle';
  if (typeof currentChatRun === 'function' && currentChatRun()) return 'running';
  if (state.messages?.some(m => m.tasks?.some(t => t.status === 'running'))) return 'running';
  return normalizeTaskStatus(proj.taskStatus);
}

function statusGlyphSVG(status, size = 'capsule') {
  if (size === 'recent') {
    if (status === 'running') return `<span class="status-spinner is-recent" aria-hidden="true"></span>`;
    if (status === 'waiting') {
      return `<svg class="status-glyph is-waiting is-recent" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.35"/><path d="M8 4.8v3.4l2.2 1.4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    }
    if (status === 'failed') {
      return `<svg class="status-glyph is-failed is-recent" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.35"/><path d="M8 5v3.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="11.1" r="0.85" fill="currentColor" stroke="none"/></svg>`;
    }
  }
  if (status === 'done') {
    return `<svg class="status-glyph is-done is-${size}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#22c57b" stroke="none"/><path d="m7.6 12.2 3 3.1 6-6.2" fill="none" stroke="#141817" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  if (status === 'failed') {
    return `<svg class="status-glyph is-failed is-${size}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#e53e38" stroke="none"/><path d="M12 7.3v5.8" fill="none" stroke="#181212" stroke-width="2.5" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.4" fill="#181212" stroke="none"/></svg>`;
  }
  if (status === 'waiting') {
    return `<svg class="status-glyph is-waiting is-${size}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#27d4e8" stroke="none"/><path d="M12 7.2v5l3.2 2" fill="none" stroke="#102124" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  if (status === 'running') {
    if (size === 'capsule') {
      return `<svg class="status-glyph is-running is-capsule" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="8.5" ry="3.8" stroke="#35e2f2" stroke-width="1.9" fill="none"/><ellipse cx="12" cy="12" rx="3.8" ry="8.5" stroke="#35e2f2" stroke-width="1.9" fill="none"/><circle cx="12" cy="12" r="1.6" fill="#7ff2fc" stroke="none"/></svg>`;
    }
    return `<span class="status-spinner is-${size}" aria-hidden="true"></span>`;
  }
  return `<svg class="status-glyph is-idle is-${size}" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="8.5" ry="3.8" stroke="#35e2f2" stroke-width="1.9" fill="none"/><ellipse cx="12" cy="12" rx="3.8" ry="8.5" stroke="#35e2f2" stroke-width="1.9" fill="none"/><circle cx="12" cy="12" r="1.6" fill="#7ff2fc" stroke="none"/></svg>`;
}

function minimizedCapsuleMarkup() {
  const status = getEffectiveCapsuleStatus();
  const tipMap = {
    idle: 'Chat with AI',
    running: 'Chat with AI',
    done: 'Task done',
    failed: 'Task failed',
    waiting: 'Waiting for response'
  };
  const tip = tipMap[status] || 'Chat with AI';
  return `<button type="button" class="chat-reopen omni-capsule-pill is-${status}" data-action="collapse-chat" data-capsule-status="${status}" data-capsule-tip="${esc(tip)}" aria-label="展开 Omni Agent 对话 · ${esc(tip)}">
    <span class="omni-capsule-icon">${statusGlyphSVG(status, 'capsule')}</span>
    <span class="omni-capsule-label">Omni Agent</span>
  </button>`;
}

function recentStatusIndicatorHTML(proj, isActiveWorkspace) {
  const status = normalizeTaskStatus(proj?.taskStatus);
  if (status === 'idle') return '';
  if (status === 'done' && isActiveWorkspace && !state.chatCollapsed) return '';
  if (status === 'running') {
    return `<span class="recent-status-badge is-running" title="${esc(proj.taskStatusDetail || '任务执行中…')}" aria-label="执行中">${statusGlyphSVG('running', 'recent')}</span>`;
  }
  if (status === 'done') {
    return `<span class="recent-status-badge is-done" title="${esc(proj.taskStatusDetail || '任务已完成，点击查看')}" aria-label="已完成"><i class="recent-done-dot"></i></span>`;
  }
  if (status === 'waiting') {
    return `<span class="recent-status-badge is-waiting" title="${esc(proj.taskStatusDetail || '等待你的确认')}" aria-label="待确认">${statusGlyphSVG('waiting', 'recent')}</span>`;
  }
  if (status === 'failed') {
    return `<span class="recent-status-badge is-failed" title="${esc(proj.taskStatusDetail || '执行失败，点击查看')}" aria-label="执行失败">${statusGlyphSVG('failed', 'recent')}</span>`;
  }
  return '';
}

function projectCardStatusBadgeHTML(proj) {
  const status = normalizeTaskStatus(proj?.taskStatus);
  if (status === 'idle') return '';
  const labels = {
    running: '执行中',
    done: '已完成',
    waiting: '待确认',
    failed: '执行失败'
  };
  return `<span class="project-card-status is-${status}" title="${esc(proj.taskStatusDetail || labels[status])}">
    ${statusGlyphSVG(status, 'card')}
    <span>${labels[status]}</span>
  </span>`;
}

function syncTaskStatusIndicators() {
  // Lightweight refresh of capsule, sidebar recents, or projects grid without losing focus/scroll
  const capsule = $('.workspace > .chat-reopen');
  if (capsule && state.page === 'workspace' && state.chatCollapsed) {
    capsule.outerHTML = minimizedCapsuleMarkup();
  }
  const recentsList = $('.sidebar-recents-list');
  if (recentsList) {
    const sorted = [...projectStore.projects].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    recentsList.innerHTML = sorted.length
      ? sorted.map(p => recentRowMarkup(p)).join('')
      : '<div class="sidebar-recents-empty">暂无最近项目</div>';
  }
  const grid = $('#projects-gallery-grid');
  if (grid && state.page === 'projects') {
    grid.innerHTML = projectsPageCardsMarkup(projectStore.projectsPageQuery);
  }
}

function handoffActiveRunToBackground(proj) {
  if (!proj) return false;
  const run = typeof currentChatRun === 'function' ? currentChatRun() : null;
  if (!run) return false;
  const promptText = run.prompt || state.request || '后台创作任务';
  // Stop foreground interval cleanly while keeping project logically running in background
  if (typeof cancelChatRun === 'function') cancelChatRun();
  const sess = getActiveSession(proj);
  const pendingMsg = sess?.messages?.find(m => m.progress === run || m.pending);
  if (pendingMsg) {
    pendingMsg.pending = false;
    if (pendingMsg.progress) pendingMsg.progress.status = 'done';
  }
  proj.taskStatus = 'running';
  proj.taskStatusDetail = `后台执行中 · ${truncateLabel(promptText, 16, '创作任务')}`;
  proj.updatedAt = Date.now();
  persistProjectStore();

  const existingTimer = backgroundProjectTimers.get(proj.id);
  if (existingTimer) clearTimeout(existingTimer);
  const bgOutcome = /模拟失败|simulate failure/i.test(promptText)
    ? 'failed'
    : /确认|方案|对比/i.test(promptText)
      ? 'waiting'
      : 'done';
  const timer = setTimeout(() => {
    backgroundProjectTimers.delete(proj.id);
    const targetProj = projectStore.projects.find(p => p.id === proj.id);
    if (!targetProj) return;
    const targetSess = getActiveSession(targetProj);
    if (targetSess) {
      const msg = {
        prompt: promptText,
        references: [],
        response: bgOutcome === 'failed'
          ? '后台生成服务暂时超时，未消耗额外积分，请点击重试或切换模型。'
          : bgOutcome === 'waiting'
            ? '已整理好 2 套可执行剪辑方案，请确认要采用「温暖电影感」还是「快节奏卡点」后我立即应用到时间线。'
            : '后台任务已执行完成，最新结果已同步至当前项目的资产与预览草稿。',
        notice: bgOutcome === 'failed'
          ? '执行失败 · 可一键重试'
          : bgOutcome === 'waiting'
            ? '等待确认后继续执行'
            : '后台执行完成 · 结果已同步'
      };
      if (pendingMsg && targetSess.messages.includes(pendingMsg)) {
        Object.assign(pendingMsg, msg);
      } else {
        targetSess.messages.push(msg);
      }
      targetSess.updatedAt = Date.now();
    }
    targetProj.updatedAt = Date.now();
    const isNowActiveOpen = state.page === 'workspace'
      && !projectStore.pendingNewProject
      && projectStore.activeProjectId === targetProj.id
      && !state.chatCollapsed;
    if (isNowActiveOpen) {
      targetProj.taskStatus = 'idle';
      targetProj.taskStatusDetail = '';
      if (targetSess) state.messages = targetSess.messages;
      persistProjectStore();
      render();
      toast(`项目「${targetProj.name}」的任务已完成`);
    } else {
      const detailMap = {
        done: '后台任务已完成，点击查看结果',
        failed: '后台任务执行失败，点击查看并重试',
        waiting: '等待你的确认后继续执行'
      };
      setProjectTaskStatus(targetProj.id, bgOutcome, detailMap[bgOutcome]);
      toast(bgOutcome === 'failed'
        ? `项目「${targetProj.name}」后台执行失败`
        : bgOutcome === 'waiting'
          ? `项目「${targetProj.name}」等待你的确认`
          : `项目「${targetProj.name}」后台任务已完成`);
    }
  }, 4500);
  backgroundProjectTimers.set(proj.id, timer);
  return true;
}

function previewCapsuleStatus(nextStatus) {
  if (state.page !== 'workspace' || projectStore.pendingNewProject) {
    const first = projectStore.projects[0];
    if (!first) return;
    loadProjectIntoState(first, { openWorkspace: true, keepWorkspaceSidebar: canDockWorkspaceSidebar() });
  }
  const proj = getActiveProject();
  if (!proj) return;
  state.chatCollapsed = true;
  if (nextStatus === 'running-demo') {
    setProjectTaskStatus(proj.id, 'running', '正在渲染分镜与配乐…');
    render();
    toast('胶囊已切换为 Loading 态 · 3.5 秒后自动转为成功态（绿勾 3 秒消失）');
    const existing = backgroundProjectTimers.get('capsule-demo-' + proj.id);
    if (existing) clearTimeout(existing);
    const t = setTimeout(() => {
      backgroundProjectTimers.delete('capsule-demo-' + proj.id);
      if (getActiveProject()?.id === proj.id && state.chatCollapsed) {
        setProjectTaskStatus(proj.id, 'done', '任务处理完成');
      }
    }, 3500);
    backgroundProjectTimers.set('capsule-demo-' + proj.id, t);
    return;
  }
  const details = {
    idle: '',
    running: '正在执行 AI 任务…',
    done: '处理成功 · 3 秒后自动恢复默认态',
    failed: '执行失败 · 点击打开对话面板后消失',
    waiting: '等待确认 · 点击打开对话面板后消失'
  };
  setProjectTaskStatus(proj.id, nextStatus, details[nextStatus] || '');
  render();
  if (details[nextStatus]) toast(`最小化胶囊预览：${details[nextStatus]}`);
}

function resetMultiProjectStatusShowcase({ silent = false } = {}) {
  const now = Date.now();
  const ensureDemoProject = ({ id, name, image, status, detail, prompt, response, notice, offsetMin }) => {
    let proj = projectStore.projects.find(p => p.id === id);
    if (!proj) {
      const sessId = makeId('sess');
      const clipId = `${id}-clip`;
      const draftId = `${id}-draft`;
      const shot = {
        id: `${id}-shot-0`,
        asset: clipId,
        name: 'Shot 01 · 主镜头',
        duration: 5,
        description: detail,
        volume: 80
      };
      proj = {
        id,
        name,
        customNamed: true,
        createdAt: now - offsetMin * 60000,
        updatedAt: now - offsetMin * 30000,
        lastView: 'preview',
        lastAgent: 'Omni mode',
        activeDraftId: draftId,
        previewAssetId: draftId,
        selected: draftId,
        filter: 'all',
        sort: 'recent',
        assetsLayout: null,
        canvasScale: 0.55,
        canvasX: 20,
        canvasY: 85,
        positions: {},
        assets: [
          { id: draftId, name, file: `${name}.project`, kind: 'project', origin: 'generated', image, duration: 5, shots: [shot], updatedAt: now - offsetMin * 30000 },
          { id: clipId, name: `${name} · 分镜 1`, file: `${name}.mp4`, kind: 'video', origin: 'generated', image, mediaUrl: `./assets/media/${image}.mp4`, duration: 5, model: 'Seedance 2.5', prompt, updatedAt: now - offsetMin * 30000 }
        ],
        shots: [shot],
        projectSettings: defaultProjectSettingsObj(),
        projectVersions: {},
        llmModel: '自动',
        mediaModelSettings: {},
        mediaParameters: typeof defaultMediaParameters === 'function' ? defaultMediaParameters() : {},
        activeSessionId: sessId,
        sessions: [{
          ...makeBlankSession({ id: sessId, title: truncateLabel(prompt, 24, name), isInitialDemo: false, mediaOnlyChat: true }),
          customNamed: true,
          createdAt: now - offsetMin * 60000,
          updatedAt: now - offsetMin * 30000,
          request: prompt,
          requestTime: '15:20',
          messages: [{ prompt, references: [], response, notice }]
        }]
      };
      projectStore.projects.push(proj);
    }
    clearCapsuleDoneTimer(proj.id);
    proj.taskStatus = status;
    proj.taskStatusDetail = detail;
    return proj;
  };

  // Seed 4 clear distinct background states across Projects & Recents
  const launch = projectStore.projects.find(p => p.id === 'proj-launch');
  if (launch) {
    launch.taskStatus = 'waiting';
    launch.taskStatusDetail = '等待确认 2 套发布会预告剪辑方向';
  }
  ensureDemoProject({
    id: 'proj-status-running',
    name: '夏季冰咖 9:16 广告片',
    image: 'canyon',
    status: 'running',
    detail: '正在生成 3 段产品镜头与转场配乐…',
    prompt: '基于冷萃冰咖商品图生成 15 秒 9:16 竖屏夏日带货广告',
    response: '正在为你生成 3 段冷萃冰咖动态镜头并同步匹配清爽夏日配乐，完成后将自动写入当前草稿。',
    notice: '后台执行中 · 约剩余 10 秒',
    offsetMin: 2
  });
  ensureDemoProject({
    id: 'proj-status-done',
    name: '夜景 Vlog 电影感调色',
    image: 'city',
    status: 'done',
    detail: '调色与节奏精修已完成，点击查看',
    prompt: '给这段夜景 Vlog 应用低饱和青橙电影感调色并缩短冗余停顿',
    response: '已完成全片青橙电影感调色并精简 3 处冗余气口，预览成片已更新，欢迎查看效果。',
    notice: '已完成 · 预览草稿已更新',
    offsetMin: 5
  });
  ensureDemoProject({
    id: 'proj-status-failed',
    name: '新品开箱多语种配音',
    image: 'leaves',
    status: 'failed',
    detail: 'Seed Audio 1.5 生成超时，点击查看并重试',
    prompt: '为开箱视频生成英文与日文双语种配音并自动对齐口型',
    response: '很抱歉，本次配音生成请求超时中断（未扣除积分）。你可以点击重新发送或切换模型后重试。',
    notice: '执行失败 · 未消耗积分',
    offsetMin: 9
  });

  persistProjectStore();
  if (!silent) {
    render();
    toast('已重置多项目状态演示（执行中 / 已完成 / 待确认 / 执行失败）');
  }
}

let pendingRunningGuard = null;

function makeId(prefix) {
  const rand = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

function truncateLabel(text, maxChars = 26, fallback = '新会话') {
  const clean = String(text || '').trim().replace(/\s+/g, ' ');
  if (!clean) return fallback;
  const chars = Array.from(clean);
  return chars.length > maxChars ? chars.slice(0, maxChars).join('') + '…' : clean;
}

function formatRelativeTime(ts) {
  if (!ts) return '刚刚';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return '刚刚';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} 分钟前`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} 小时前`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay === 1) return '昨天';
  if (diffDay < 7) return `${diffDay} 天前`;
  return new Date(ts).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
}

function cloneSerializableAssets(list) {
  return (list || []).map(item => {
    const copy = structuredClone(item);
    if (typeof copy.url === 'string' && copy.url.startsWith('blob:')) delete copy.url;
    if (typeof copy.mediaUrl === 'string' && copy.mediaUrl.startsWith('blob:')) delete copy.mediaUrl;
    return copy;
  });
}

function defaultProjectSettingsObj() {
  return {
    overlayClips: [],
    audioClips: [],
    textClips: [],
    event: null,
    caption: '',
    visualEffect: '',
    transition: '',
    colorAdjustments: {}
  };
}

function makeBlankSession({ id = makeId('sess'), title = '新会话', isInitialDemo = false, mediaOnlyChat = true } = {}) {
  const now = Date.now();
  return {
    id,
    title,
    customNamed: false,
    createdAt: now,
    updatedAt: now,
    isInitialDemo,
    mediaOnlyChat,
    request: '',
    requestTime: '',
    initialProgress: null,
    resultDetailsOpen: false,
    messages: [],
    references: [],
    chatDraft: '',
    attachments: [],
    composerChoices: { experts: [], skills: [] },
    llmModel: '自动',
    mediaModelSettings: {},
    forkedFrom: null
  };
}

function isSessionEmpty(session) {
  if (!session) return true;
  if (session.isInitialDemo) return false;
  const hasMessages = Array.isArray(session.messages) && session.messages.length > 0;
  const hasDraft = Boolean((session.chatDraft || '').trim());
  const hasRefs = Array.isArray(session.references) && session.references.length > 0;
  const hasAtt = Array.isArray(session.attachments) && session.attachments.length > 0;
  return !hasMessages && !hasDraft && !hasRefs && !hasAtt;
}

function isCurrentSessionEmpty() {
  const proj = getActiveProject();
  if (!proj) return true;
  const sess = getActiveSession(proj);
  if (!sess) return true;
  if (sess.isInitialDemo && !state.mediaOnlyChat) return false;
  if (state.initialGeneration) return false;
  const hasMessages = state.messages.length > 0;
  const hasDraft = Boolean((($('#chat-prompt')?.value ?? state.chatDraft) || '').trim());
  const hasRefs = state.references.length > 0;
  const hasAtt = state.attachments.length > 0;
  return !hasMessages && !hasDraft && !hasRefs && !hasAtt;
}

function hasUnsentDraft(session) {
  if (!session) return false;
  return Boolean((session.chatDraft || '').trim())
    || (Array.isArray(session.references) && session.references.length > 0)
    || (Array.isArray(session.attachments) && session.attachments.length > 0);
}

function projectCoverUrl(proj) {
  const assets = proj?.assets || [];
  const primary = assets.find(a => a.id === proj.activeDraftId && (a.poster || a.image))
    || assets.find(a => ['project', 'video', 'image'].includes(a.kind) && (a.poster || a.image || a.url));
  if (!primary) return '';
  if (primary.poster) return primary.poster;
  if (primary.url && !primary.url.startsWith('blob:')) return primary.url;
  if (primary.image) return `./assets/${primary.image}.jpg`;
  return '';
}

function getActiveProject() {
  if (!projectStore.activeProjectId) return null;
  return projectStore.projects.find(p => p.id === projectStore.activeProjectId) || null;
}

function getActiveSession(proj = getActiveProject()) {
  if (!proj) return null;
  return proj.sessions.find(s => s.id === proj.activeSessionId) || proj.sessions[0] || null;
}

function seedDefaultProjects() {
  const now = Date.now();
  const cinematicAssets = cloneSerializableAssets(state.assets);
  cinematicAssets.forEach((a, idx) => {
    if (!a.updatedAt) a.updatedAt = now - idx * 60000;
  });

  const cinematicMainSession = {
    ...makeBlankSession({
      id: 'initial',
      title: 'Ad creation',
      isInitialDemo: true,
      mediaOnlyChat: false
    }),
    customNamed: true,
    createdAt: now - 1000 * 60 * 24,
    updatedAt: now - 1000 * 60 * 3,
    request: 'Cinematic short film',
    requestTime: '14:22'
  };

  const cinematicPacingSession = {
    ...makeBlankSession({
      id: 'sess-cinematic-pacing',
      title: '开场镜头节奏与暖色调优',
      isInitialDemo: false,
      mediaOnlyChat: true
    }),
    customNamed: true,
    createdAt: now - 1000 * 60 * 15,
    updatedAt: now - 1000 * 60 * 12,
    request: '分析当前 4 个分镜节奏并给暖色建议',
    requestTime: '14:10',
    messages: [
      {
        prompt: '帮我分析当前 4 个分镜的节奏，并给出一套暖色开场建议',
        references: [],
        response: '当前 4 个分镜总长 15 秒，每段 3.75 秒节奏较为均匀。建议将 Shot 01 缩短至 2.5 秒加快入戏，并为全片叠加柔和的 Warm 暖色调。你可以直接回复「调暖色」或「缩短片段」让我立刻应用到当前项目。',
        notice: '基于当前项目 4 个分镜分析'
      }
    ]
  };

  const cinematicProject = {
    id: 'proj-cinematic',
    name: 'Cinematic Field Sequence',
    customNamed: true,
    createdAt: now - 1000 * 60 * 40,
    updatedAt: now - 1000 * 60 * 3,
    lastView: 'preview',
    lastAgent: 'Omni mode',
    activeDraftId: 'project',
    previewAssetId: 'project',
    selected: 'project',
    filter: 'all',
    sort: 'recent',
    assetsLayout: null,
    canvasScale: 0.55,
    canvasX: 20,
    canvasY: 85,
    positions: {},
    assets: cinematicAssets,
    shots: structuredClone(initialShots),
    projectSettings: defaultProjectSettingsObj(),
    projectVersions: {},
    activeSessionId: cinematicMainSession.id,
    sessions: [cinematicMainSession, cinematicPacingSession]
  };

  const launchShots = [
    {
      id: 'launch-shot-0',
      asset: 'launch-opener',
      name: 'Shot 01 · 开场空镜',
      duration: 3.75,
      description: '以深邃海面缓慢推镜开场，营造新品亮相前的呼吸感与悬念。',
      volume: 80
    },
    {
      id: 'launch-shot-1',
      asset: 'launch-reveal',
      name: 'Shot 02 · 光影转场',
      duration: 3.75,
      description: '峡谷光影快速切入主视觉，配合低频鼓点引出发布会日期。',
      volume: 85
    }
  ];

  const launchAssets = [
    {
      id: 'launch-draft',
      name: '产品发布会预告片',
      file: 'Product Launch Teaser.project',
      kind: 'project',
      origin: 'generated',
      image: 'ocean',
      duration: 7.5,
      shots: structuredClone(launchShots),
      updatedAt: now - 1000 * 60 * 18
    },
    {
      id: 'launch-opener',
      name: '开场海面空镜',
      file: 'Ocean Opener.mp4',
      kind: 'video',
      origin: 'generated',
      image: 'ocean',
      mediaUrl: './assets/media/ocean.mp4',
      duration: 3.75,
      model: 'Seedance 2.5',
      prompt: 'Slow cinematic camera push over dark blue ocean waves at twilight.',
      updatedAt: now - 1000 * 60 * 20
    },
    {
      id: 'launch-reveal',
      name: '峡谷光影转场',
      file: 'Canyon Reveal.mp4',
      kind: 'video',
      origin: 'generated',
      image: 'canyon',
      mediaUrl: './assets/media/canyon.mp4',
      duration: 3.75,
      model: 'Seedance 2.5',
      prompt: 'Dramatic sunlit canyon reveal with warm golden rim light.',
      updatedAt: now - 1000 * 60 * 21
    },
    {
      id: 'launch-visual',
      name: '发布会主视觉参考',
      file: 'Launch Key Visual.jpeg',
      kind: 'image',
      origin: 'source',
      image: 'sphere',
      updatedAt: now - 1000 * 60 * 25
    },
    {
      id: 'launch-brief',
      name: '发布会脚本大纲',
      file: 'Launch Brief.docx',
      kind: 'document',
      origin: 'generated',
      documentBlocks: [
        ['eyebrow', 'PRODUCT LAUNCH TEASER'],
        ['title', '2026 春季新品发布会 · 15 秒预告脚本'],
        ['intro', '用极简自然光影与克制旁白引出核心产品形态，结尾落版发布会日期。'],
        ['heading', '00:00 – 00:04 · 悬念开场'],
        ['body', '海面低空掠过，画面留白，叠加字幕「当灵感不再被工具限制」。'],
        ['heading', '00:04 – 00:08 · 能量汇聚'],
        ['body', '光影划过峡谷岩壁，音乐渐强，快速切入产品轮廓特写。']
      ],
      updatedAt: now - 1000 * 60 * 22
    },
    {
      id: 'launch-bgm',
      name: '科技感氛围配乐',
      file: 'Launch Pulse.wav',
      kind: 'audio',
      origin: 'generated',
      mediaUrl: './assets/media/atmosphere-score.wav',
      duration: 16,
      model: 'Audio Studio',
      prompt: 'Minimal atmospheric synth pulse for a keynote product reveal.',
      updatedAt: now - 1000 * 60 * 19
    }
  ];

  const launchSession = {
    ...makeBlankSession({
      id: 'sess-launch-main',
      title: '15s 发布会预告初版',
      isInitialDemo: false,
      mediaOnlyChat: true
    }),
    customNamed: true,
    createdAt: now - 1000 * 60 * 30,
    updatedAt: now - 1000 * 60 * 18,
    request: '帮我搭一版产品发布会预告片初版草稿和脚本',
    requestTime: '13:55',
    messages: [
      {
        prompt: '根据主视觉参考，先帮我搭一版产品发布会预告片初版草稿和脚本大纲',
        references: [],
        response: '已为你创建「产品发布会预告片」初版草稿（包含海面开场与峡谷转场 2 个分镜，总长 7.5 秒），并同步整理了脚本大纲与氛围配乐。你可以继续在这里微调分镜，或点击右上角「+ 新会话」单独开启竖版海报/配音工作流。',
        artifactId: 'launch-draft',
        notice: '项目草稿与 6 个资产已就绪'
      }
    ]
  };

  const launchProject = {
    id: 'proj-launch',
    name: '产品发布会预告片',
    customNamed: true,
    createdAt: now - 1000 * 60 * 35,
    updatedAt: now - 1000 * 60 * 18,
    lastView: 'preview',
    lastAgent: 'Omni mode',
    activeDraftId: 'launch-draft',
    previewAssetId: 'launch-draft',
    selected: 'launch-draft',
    filter: 'all',
    sort: 'recent',
    assetsLayout: null,
    canvasScale: 0.55,
    canvasX: 20,
    canvasY: 85,
    positions: {},
    assets: launchAssets,
    shots: structuredClone(launchShots),
    projectSettings: defaultProjectSettingsObj(),
    projectVersions: {},
    activeSessionId: launchSession.id,
    sessions: [launchSession]
  };

  return [cinematicProject, launchProject];
}

function persistProjectStore() {
  try {
    const payload = {
      activeProjectId: projectStore.activeProjectId,
      pendingNewProject: projectStore.pendingNewProject,
      projects: projectStore.projects.map(p => ({
        ...p,
        assets: cloneSerializableAssets(p.assets),
        sessions: p.sessions.map(s => ({
          ...s,
          messages: (s.messages || []).map(m => {
            const { progress, ...rest } = m;
            return {
              ...rest,
              pending: false,
              progress: progress ? { ...progress, status: progress.status === 'running' ? 'stopped' : progress.status } : undefined
            };
          })
        }))
      }))
    };
    localStorage.setItem(PROJECT_STORE_KEY, JSON.stringify(payload));
  } catch {}
}

function syncActiveProjectModelPrefs() {
  const proj = getActiveProject();
  if (!proj || projectStore.pendingNewProject) return;
  proj.llmModel = state.model || '自动';
  if (typeof activeMediaSettings === 'function') {
    proj.mediaModelSettings = { ...activeMediaSettings() };
  }
  if (typeof mediaParameterState !== 'undefined') {
    proj.mediaParameters = structuredClone(mediaParameterState);
  }
  const sess = getActiveSession(proj);
  if (sess) {
    sess.llmModel = proj.llmModel;
    sess.mediaModelSettings = { ...(proj.mediaModelSettings || {}) };
  }
  persistProjectStore();
}

function resetModelPrefsToAuto(tempConvId = makeId('pending')) {
  state.model = '自动';
  if (typeof switchMediaConversation === 'function') switchMediaConversation(tempConvId);
  if (typeof mediaSettings !== 'undefined') {
    mediaSettings[tempConvId] = {};
    try { localStorage.setItem('omni-media-settings-v2', JSON.stringify(mediaSettings)); } catch {}
  }
  if (typeof applyMediaParameters === 'function' && typeof defaultMediaParameters === 'function') {
    applyMediaParameters(defaultMediaParameters());
  }
  if (typeof mediaType !== 'undefined') mediaType = 'llm';
  if (typeof refreshMediaTrigger === 'function') refreshMediaTrigger();
}

function syncActiveSessionToStore(proj = getActiveProject()) {
  if (!proj || projectStore.pendingNewProject) return;
  const sess = getActiveSession(proj);
  if (!sess) return;
  const liveDraft = $('#chat-prompt') ? $('#chat-prompt').value : state.chatDraft;
  sess.messages = state.messages;
  sess.references = structuredClone(state.references || []);
  sess.chatDraft = liveDraft || '';
  sess.attachments = structuredClone(state.attachments || []);
  sess.composerChoices = structuredClone(state.composerChoices || { experts: [], skills: [] });
  sess.request = state.request || '';
  sess.requestTime = state.requestTime || '';
  sess.initialProgress = state.initialProgress || null;
  sess.resultDetailsOpen = Boolean(state.resultDetailsOpen);
  sess.mediaOnlyChat = Boolean(state.mediaOnlyChat);
  sess.llmModel = state.model || '自动';
  if (typeof activeMediaSettings === 'function') {
    sess.mediaModelSettings = { ...activeMediaSettings() };
  }
}

function syncActiveProjectToStore() {
  const proj = getActiveProject();
  if (!proj || projectStore.pendingNewProject) return;
  // Save active draft shots & settings onto the draft asset if present
  const activeDraft = state.assets.find(a => a.id === state.activeProjectId && a.kind === 'project');
  if (activeDraft) {
    activeDraft.shots = structuredClone(state.shots);
    activeDraft.projectSettings = structuredClone(currentProjectSettings());
    activeDraft.duration = duration();
  }
  proj.assets = state.assets;
  proj.shots = structuredClone(state.shots);
  proj.projectSettings = structuredClone(currentProjectSettings());
  proj.projectVersions = structuredClone(state.projectVersions || {});
  proj.activeDraftId = state.activeProjectId || '';
  proj.previewAssetId = state.previewAssetId || '';
  proj.selected = state.selected || '';
  proj.filter = state.filter || 'all';
  proj.sort = state.sort || 'recent';
  proj.assetsLayout = state.assetsLayout ?? null;
  proj.lastView = state.view || 'preview';
  proj.lastAgent = state.agent || 'Omni mode';
  proj.canvasScale = state.canvasScale;
  proj.canvasX = state.canvasX;
  proj.canvasY = state.canvasY;
  proj.positions = structuredClone(state.positions || {});
  proj.llmModel = state.model || '自动';
  if (typeof activeMediaSettings === 'function') {
    proj.mediaModelSettings = { ...activeMediaSettings() };
  }
  if (typeof mediaParameterState !== 'undefined') {
    proj.mediaParameters = structuredClone(mediaParameterState);
  }
  syncActiveSessionToStore(proj);
}

function loadSessionIntoState(sess, proj = getActiveProject()) {
  if (!sess) return;
  if (typeof switchMediaConversation === 'function') {
    switchMediaConversation(sess.id);
  }
  const projMediaModels = proj?.mediaModelSettings ?? sess.mediaModelSettings ?? {};
  if (typeof mediaSettings !== 'undefined') {
    mediaSettings[sess.id] = { ...projMediaModels };
    try { localStorage.setItem('omni-media-settings-v2', JSON.stringify(mediaSettings)); } catch {}
  }
  if (typeof applyMediaParameters === 'function' && typeof defaultMediaParameters === 'function') {
    applyMediaParameters(proj?.mediaParameters || defaultMediaParameters());
  }
  chatScrollTop = null;
  Object.assign(state, {
    chatCollapsed: false,
    initialGeneration: null,
    initialProgress: sess.initialProgress || null,
    mediaOnlyChat: sess.isInitialDemo ? false : Boolean(sess.mediaOnlyChat ?? true),
    request: sess.request || '',
    requestTime: sess.requestTime || '',
    messages: sess.messages || [],
    references: structuredClone(sess.references || []),
    chatDraft: sess.chatDraft || '',
    attachments: structuredClone(sess.attachments || []),
    composerChoices: structuredClone(sess.composerChoices || { experts: [], skills: [] }),
    resultDetailsOpen: Boolean(sess.resultDetailsOpen),
    model: proj?.llmModel || sess.llmModel || '自动',
    forkedFrom: sess.forkedFrom ? structuredClone(sess.forkedFrom) : null
  });
  if (typeof refreshMediaTrigger === 'function') refreshMediaTrigger();
  if (typeof restoreDramaConversationContext === 'function') {
    restoreDramaConversationContext();
  }
}

function loadProjectIntoState(proj, { openWorkspace = true, targetView, keepWorkspaceSidebar = false } = {}) {
  if (!proj) return;
  stop();
  stopAudio();
  clearQuickSelection();
  closePopover();
  closeReferencePicker();
  closeReferenceNote();
  if (typeof closeMediaPanel === 'function') closeMediaPanel();

  projectStore.activeProjectId = proj.id;
  projectStore.pendingNewProject = false;

  state.assets = proj.assets;
  state.shots = structuredClone(proj.shots || []);
  state.activeProjectId = proj.activeDraftId || proj.assets.find(a => a.kind === 'project')?.id || '';
  state.previewAssetId = proj.previewAssetId && proj.assets.some(a => a.id === proj.previewAssetId)
    ? proj.previewAssetId
    : (state.activeProjectId || proj.assets[0]?.id || '');
  state.selected = proj.selected && proj.assets.some(a => a.id === proj.selected)
    ? proj.selected
    : state.previewAssetId;
  state.filter = proj.filter || 'all';
  state.sort = proj.sort || 'recent';
  state.assetsLayout = proj.assetsLayout ?? null;
  state.assetsOpen = false;
  state.assetsQuery = '';
  state.agent = proj.lastAgent || 'Omni mode';
  state.canvasScale = proj.canvasScale ?? 0.55;
  state.canvasX = proj.canvasX ?? 20;
  state.canvasY = proj.canvasY ?? 85;
  state.positions = structuredClone(proj.positions || {});
  state.canvasInitialized = false;
  state.projectVersions = structuredClone(proj.projectVersions || {});
  state.undoStack = [];
  state.redoStack = [];
  state.time = state.shots.length ? 0.01 : 0;
  state.shotIndex = 0;
  state.inspectorSelected = false;
  state.studioId = null;
  applyProductSettings({ projectSettings: proj.projectSettings || defaultProjectSettingsObj() });

  if (!proj.sessions.length) {
    const fresh = makeBlankSession();
    proj.sessions.push(fresh);
    proj.activeSessionId = fresh.id;
  }
  const activeSess = getActiveSession(proj);
  proj.activeSessionId = activeSess.id;
  loadSessionIntoState(activeSess, proj);

  if (openWorkspace) {
    state.page = 'workspace';
    state.view = targetView || proj.lastView || 'preview';
    if (!keepWorkspaceSidebar && !canDockWorkspaceSidebar()) {
      projectStore.sidebarOpenWorkspace = false;
    }
  }
  persistProjectStore();
}

function hasActiveRunningTask() {
  return Boolean(
    currentChatRun()
    || state.messages.some(m => m.tasks?.some(t => t.status === 'running'))
  );
}

function guardRunningTask(actionLabel, onProceed) {
  if ($('#modal-root')?.dataset.exporting === 'true') {
    toast('正在导出视频，请等待完成');
    return false;
  }
  if (!hasActiveRunningTask()) {
    onProceed();
    return true;
  }
  pendingRunningGuard = () => {
    cancelChatRun();
    for (const m of state.messages) {
      for (const t of (m.tasks || [])) {
        if (t.status === 'running') {
          t.status = 'failed';
          t.issue = '已手动停止，可按原参数重试。';
        }
      }
    }
    onProceed();
  };
  modal(`<h2>当前会话有任务正在运行</h2>
    <p>继续执行「${esc(actionLabel)}」将停止当前进行中的任务。已完成的产物与消息记录会自动保留。</p>
    <div class="modal-actions">
      <button type="button" data-action="close-modal">继续等待</button>
      <button type="button" class="primary" data-action="confirm-running-guard">停止任务并继续</button>
    </div>`);
  return false;
}

/* ==================== Project Actions ==================== */

function startNewProject({ skipToBlankWorkspace = false } = {}) {
  if (!skipToBlankWorkspace && state.page === 'home' && projectStore.pendingNewProject) {
    $('#home-prompt')?.focus({ preventScroll: true });
    toast('当前已是新建项目，直接输入想法即可开始');
    return;
  }
  if ($('#modal-root')?.dataset.exporting === 'true') {
    toast('正在导出视频，请等待完成');
    return;
  }
  const leavingProj = getActiveProject();
  const movedToBg = leavingProj && !projectStore.pendingNewProject ? handoffActiveRunToBackground(leavingProj) : false;
  syncActiveProjectToStore();
  persistProjectStore();
  stop();
  stopAudio();
  clearQuickSelection();
  closePopover();
  closeReferencePicker();
  closeReferenceNote();
  if (typeof closeMediaPanel === 'function') closeMediaPanel();

  projectStore.previousProjectId = projectStore.activeProjectId;

  if (skipToBlankWorkspace) {
    const blank = materializeNewProject({ blank: true });
    loadProjectIntoState(blank, { openWorkspace: true, targetView: 'preview' });
    render();
    $('#chat-prompt')?.focus({ preventScroll: true });
    toast(`已创建空白项目「${blank.name}」`);
    return;
  }

  // Lazy creation: open clean Omni Agent Home without polluting project list yet
  projectStore.pendingNewProject = true;
  projectStore.sidebarOpenWorkspace = false;
  resetModelPrefsToAuto(makeId('pending'));
  Object.assign(state, {
    page: 'home',
    agent: 'Omni mode',
    model: '自动',
    prompt: '',
    request: '',
    attachments: [],
    references: [],
    chatDraft: '',
    composerChoices: { experts: [], skills: [] },
    initialGeneration: null,
    initialProgress: null,
    messages: [],
    minimized: false
  });
  persistProjectStore();
  render();
  $('#home-prompt')?.focus({ preventScroll: true });
  toast(movedToBg
    ? `已新建项目 · 原项目「${leavingProj.name}」已在后台继续运行`
    : '已新建项目 · 发送首条想法或导入素材后自动保存');
}

function startNewProjectInView(targetView = 'timeline') {
  const isTimeline = targetView === 'timeline';
  const label = isTimeline ? '新建剪辑项目' : '新建画布项目';
  guardRunningTask(label, () => {
    syncActiveProjectToStore();
    persistProjectStore();
    stop();
    stopAudio();
    clearQuickSelection();
    closePopover();
    closeReferencePicker();
    closeReferenceNote();
    if (typeof closeMediaPanel === 'function') closeMediaPanel();

    projectStore.previousProjectId = projectStore.activeProjectId;
    const created = materializeNewProject({ blank: true });
    created.lastView = targetView;
    loadProjectIntoState(created, { openWorkspace: true, targetView });
    state.chatCollapsed = false;
    persistProjectStore();
    render();
    $('#chat-prompt')?.focus({ preventScroll: true });
    toast(isTimeline
      ? `已新建项目「${created.name}」并进入剪辑多轨道 · Agent 对话已打开`
      : `已新建项目「${created.name}」并进入画布 · Agent 对话已打开`);
  });
}

function nextUntitledProjectName() {
  const existing = new Set(projectStore.projects.map(p => p.name));
  for (let n = 1; n < 999; n++) {
    const candidate = `未命名项目 ${n}`;
    if (!existing.has(candidate)) return candidate;
  }
  return '未命名项目';
}

function makeStarterProjectAssets(projectName, prompt) {
  const now = Date.now();
  const draftId = makeId('draft');
  const treatId = makeId('doc');
  const scoreId = makeId('audio');
  const shots = initialShots.map((s, i) => ({
    ...structuredClone(s),
    id: `${draftId}-shot-${i}`
  }));
  const clipAssets = ['city', 'canyon', 'leaves', 'ocean'].map((id, i) => {
    const base = baseAssets.find(a => a.id === id);
    return {
      ...structuredClone(base),
      mediaUrl: `./assets/media/${id}.mp4`,
      origin: 'generated',
      model: 'Seedance 2.5',
      prompt: `${prompt || projectName} — Shot 0${i + 1}`,
      updatedAt: now - (i + 3) * 1000
    };
  });
  return {
    draftId,
    treatId,
    scoreId,
    shots,
    assets: [
      {
        id: draftId,
        name: projectName,
        file: `${projectName}.project`,
        kind: 'project',
        origin: 'generated',
        image: 'city',
        duration: shots.reduce((n, s) => n + s.duration, 0),
        shots: structuredClone(shots),
        updatedAt: now
      },
      {
        id: treatId,
        name: 'Creative Treatment',
        file: 'Creative Treatment.docx',
        kind: 'document',
        origin: 'generated',
        mediaUrl: './assets/media/creative-treatment.docx',
        documentBlocks: [
          ['eyebrow', 'CREATIVE TREATMENT'],
          ['title', projectName],
          ['intro', prompt || 'A tailored creative direction generated by Omni Agent.'],
          ...PRODUCT_DOC_BLOCKS.slice(3)
        ],
        updatedAt: now - 1000
      },
      {
        id: scoreId,
        name: 'Atmosphere Score',
        file: 'Atmosphere Score.wav',
        kind: 'audio',
        origin: 'generated',
        mediaUrl: './assets/media/atmosphere-score.wav',
        duration: 16,
        model: 'Audio Studio',
        prompt: `Original atmosphere score for ${projectName}.`,
        updatedAt: now - 2000
      },
      ...clipAssets
    ]
  };
}

function materializeNewProject({
  prompt = '',
  blank = false,
  mediaOnly = false,
  attachedAssets = [],
  llmModel = '自动',
  mediaModelSettings = {},
  mediaParameters = null
} = {}) {
  const now = Date.now();
  const projectName = blank ? nextUntitledProjectName() : truncateLabel(prompt, 24, nextUntitledProjectName());
  const sessionTitle = blank ? '新会话' : truncateLabel(prompt, 30, '新会话');
  const sessionId = makeId('sess');

  let assets = [];
  let shots = [];
  let activeDraftId = '';
  let starterMeta = null;

  if (!blank && !mediaOnly) {
    starterMeta = makeStarterProjectAssets(projectName, prompt);
    assets = [...attachedAssets, ...starterMeta.assets];
    shots = starterMeta.shots;
    activeDraftId = starterMeta.draftId;
  } else {
    assets = [...attachedAssets];
    shots = [];
    activeDraftId = '';
  }

  const resolvedLlmModel = blank ? '自动' : (llmModel || '自动');
  const resolvedMediaModels = blank ? {} : { ...(mediaModelSettings || {}) };
  const resolvedMediaParams = blank
    ? (typeof defaultMediaParameters === 'function' ? defaultMediaParameters() : {})
    : (mediaParameters ? structuredClone(mediaParameters) : (typeof defaultMediaParameters === 'function' ? defaultMediaParameters() : {}));

  const firstSession = {
    ...makeBlankSession({
      id: sessionId,
      title: sessionTitle,
      isInitialDemo: !blank && !mediaOnly,
      mediaOnlyChat: blank || mediaOnly
    }),
    request: prompt,
    requestTime: prompt ? new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '',
    llmModel: resolvedLlmModel,
    mediaModelSettings: { ...resolvedMediaModels }
  };

  const proj = {
    id: makeId('proj'),
    name: projectName,
    customNamed: false,
    createdAt: now,
    updatedAt: now,
    lastView: 'preview',
    lastAgent: state.agent || 'Omni mode',
    activeDraftId,
    previewAssetId: activeDraftId || assets[0]?.id || '',
    selected: activeDraftId || assets[0]?.id || '',
    filter: 'all',
    sort: 'recent',
    assetsLayout: null,
    canvasScale: 0.55,
    canvasX: 20,
    canvasY: 85,
    positions: {},
    assets,
    shots,
    projectSettings: defaultProjectSettingsObj(),
    projectVersions: {},
    llmModel: resolvedLlmModel,
    mediaModelSettings: resolvedMediaModels,
    mediaParameters: resolvedMediaParams,
    activeSessionId: sessionId,
    sessions: [firstSession],
    starterIds: starterMeta ? { draftId: starterMeta.draftId, treatId: starterMeta.treatId, scoreId: starterMeta.scoreId } : null
  };

  projectStore.projects.unshift(proj);
  projectStore.activeProjectId = proj.id;
  projectStore.pendingNewProject = false;
  persistProjectStore();
  return proj;
}

function openProjectById(projectId, { targetView } = {}) {
  const target = projectStore.projects.find(p => p.id === projectId);
  if (!target) return;
  if (!projectStore.pendingNewProject && projectStore.activeProjectId === projectId && state.page === 'workspace') {
    closePopover();
    return;
  }
  if ($('#modal-root')?.dataset.exporting === 'true') {
    toast('正在导出视频，请等待完成');
    return;
  }
  const keepSidebar = canDockWorkspaceSidebar();
  const leavingProj = getActiveProject();
  const movedToBg = leavingProj && !projectStore.pendingNewProject && leavingProj.id !== projectId
    ? handoffActiveRunToBackground(leavingProj)
    : false;
  syncActiveProjectToStore();
  // Opening a project directly with chat expanded acknowledges done / failed / waiting notifications
  const prevStatus = normalizeTaskStatus(target.taskStatus);
  loadProjectIntoState(target, { openWorkspace: true, targetView, keepWorkspaceSidebar: keepSidebar });
  if (['done', 'failed', 'waiting'].includes(prevStatus)) {
    clearProjectNotificationStatus(target.id);
  }
  render();
  toast(movedToBg
    ? `已切换至「${target.name}」· 原项目「${leavingProj.name}」已在后台继续运行`
    : `已切换至项目「${target.name}」`);
}

function renameProjectModal(projectId) {
  const proj = projectStore.projects.find(p => p.id === projectId);
  if (!proj) return;
  modal(`<h2>重命名项目</h2>
    <p>为项目设置更清晰的名称，方便在项目列表中快速切换。</p>
    <form id="rename-project-form" data-project-id="${esc(proj.id)}">
      <label for="rename-project-input">项目名称</label>
      <input id="rename-project-input" type="text" value="${esc(proj.name)}" maxlength="48" required autocomplete="off">
      <div class="modal-actions">
        <button type="button" data-action="close-modal">取消</button>
        <button type="submit" class="primary">保存名称</button>
      </div>
    </form>`);
}

function confirmDeleteProject(projectId) {
  const proj = projectStore.projects.find(p => p.id === projectId);
  if (!proj) return;
  modal(`<h2>删除项目</h2>
    <p>确定要删除项目「${esc(proj.name)}」吗？</p>
    <div class="modal-danger-note">删除项目将同时移除该项目下的 <strong>${proj.sessions.length} 条会话</strong>、草稿与画布布局，且不可恢复。已保存至「AI 资产库」的素材不受影响。</div>
    <div class="modal-actions">
      <button type="button" data-action="close-modal">取消</button>
      <button type="button" class="danger-btn" data-confirm-delete-project="${esc(proj.id)}">确认删除项目</button>
    </div>`);
}

function executeDeleteProject(projectId) {
  const idx = projectStore.projects.findIndex(p => p.id === projectId);
  if (idx < 0) return;
  const [removed] = projectStore.projects.splice(idx, 1);
  closeModal();
  if (projectStore.activeProjectId === projectId) {
    if (projectStore.projects.length) {
      const next = [...projectStore.projects].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
      loadProjectIntoState(next, { openWorkspace: true });
    } else {
      projectStore.activeProjectId = null;
      projectStore.pendingNewProject = true;
      state.page = 'home';
      state.assets = [];
      state.shots = [];
      state.messages = [];
    }
  }
  persistProjectStore();
  render();
  toast(`已删除项目「${removed.name}」`);
}

/* ==================== Session Actions (Within Active Project) ==================== */

function activeConversationTitle() {
  const proj = getActiveProject();
  const sess = getActiveSession(proj);
  if (sess?.title) return sess.title;
  if (!state.mediaOnlyChat) return 'Ad creation';
  return truncateLabel(state.messages[0]?.prompt || (state.initialGeneration ? state.request : ''), 30, '新会话');
}

function rememberWorkspaceConversation() {
  if (typeof persistShortDrama === 'function') persistShortDrama();
  syncActiveProjectToStore();
  persistProjectStore();
}

function registerWorkspaceConversation(prompt) {
  const proj = getActiveProject();
  if (!proj) return;
  const sess = getActiveSession(proj);
  const now = Date.now();
  proj.updatedAt = now;
  if (sess) {
    sess.updatedAt = now;
    if (!sess.customNamed && (sess.title === '新会话' || sess.title === 'New chat')) {
      sess.title = truncateLabel(prompt, 28, '新会话');
    }
  }
  if (!proj.customNamed && proj.name.startsWith('未命名项目') && prompt) {
    proj.name = truncateLabel(prompt, 24, proj.name);
  }
  syncActiveProjectToStore();
  persistProjectStore();
}

function pruneUnusedEmptySession(proj, leavingSessionId) {
  if (!proj || proj.sessions.length <= 1) return;
  const leaving = proj.sessions.find(s => s.id === leavingSessionId);
  if (leaving && isSessionEmpty(leaving)) {
    proj.sessions = proj.sessions.filter(s => s.id !== leavingSessionId);
  }
}

function newWorkspaceConversation() {
  const proj = getActiveProject();
  if (!proj || state.page === 'home') {
    toast('请先创建或打开一个项目');
    return;
  }
  if (isCurrentSessionEmpty() && state.page === 'workspace') {
    $('#chat-prompt')?.focus({ preventScroll: true });
    toast('当前已是新会话，直接输入即可开始');
    return;
  }
  guardRunningTask('在当前项目中新建会话', () => {
    syncActiveProjectToStore();
    const fresh = makeBlankSession({ title: '新会话', isInitialDemo: false, mediaOnlyChat: true });
    fresh.llmModel = proj.llmModel || state.model || '自动';
    fresh.mediaModelSettings = { ...(proj.mediaModelSettings || {}) };
    proj.sessions.unshift(fresh);
    proj.activeSessionId = fresh.id;
    proj.updatedAt = Date.now();
    // Inherit project-level model & parameter preferences within the same project
    loadSessionIntoState(fresh, proj);
    if (state.page === 'creation') {
      state.page = 'workspace';
    }
    persistProjectStore();
    render();
    $('#chat-prompt')?.focus({ preventScroll: true });
    toast('已新建会话 · 当前项目资产与时间线已保留');
  });
}

function openWorkspaceConversation(sessionId) {
  const proj = getActiveProject();
  if (!proj) return;
  if (proj.activeSessionId === sessionId && state.page === 'workspace') {
    closePopover();
    return;
  }
  const target = proj.sessions.find(s => s.id === sessionId);
  if (!target) return;

  guardRunningTask(`切换到会话「${target.title}」`, () => {
    const leavingId = proj.activeSessionId;
    syncActiveProjectToStore();
    pruneUnusedEmptySession(proj, leavingId);
    proj.activeSessionId = target.id;
    loadSessionIntoState(target, proj);
    state.page = 'workspace';
    closePopover();
    persistProjectStore();
    render();
    $('#chat-prompt')?.focus({ preventScroll: true });
  });
}

function renameSessionModal(sessionId) {
  const proj = getActiveProject();
  const sess = proj?.sessions.find(s => s.id === sessionId);
  if (!sess) return;
  modal(`<h2>重命名会话</h2>
    <p>仅修改当前项目内的该条会话名称，不影响项目名称与资产。</p>
    <form id="rename-session-form" data-session-id="${esc(sess.id)}">
      <label for="rename-session-input">会话名称</label>
      <input id="rename-session-input" type="text" value="${esc(sess.title)}" maxlength="48" required autocomplete="off">
      <div class="modal-actions">
        <button type="button" data-action="close-modal">取消</button>
        <button type="submit" class="primary">保存名称</button>
      </div>
    </form>`);
}

function confirmDeleteSession(sessionId) {
  const proj = getActiveProject();
  const sess = proj?.sessions.find(s => s.id === sessionId);
  if (!sess) return;
  modal(`<h2>删除会话</h2>
    <p>确定要删除会话「${esc(sess.title)}」吗？</p>
    <div class="modal-safe-note">仅删除该条对话记录，<strong>不会删除</strong>当前项目中已生成的资产、画布内容与时间线草稿。</div>
    <div class="modal-actions">
      <button type="button" data-action="close-modal">取消</button>
      <button type="button" class="danger-btn" data-confirm-delete-session="${esc(sess.id)}">确认删除会话</button>
    </div>`);
}

function nextForkedProjectName(sourceName) {
  const clean = String(sourceName || '未命名项目').trim().replace(/\s*·\s*分支(?:\s*\d+)?$/, '');
  const existing = new Set(projectStore.projects.map(p => p.name));
  const first = `${clean} · 分支`;
  if (!existing.has(first)) return first;
  for (let n = 2; n < 999; n++) {
    const candidate = `${clean} · 分支 ${n}`;
    if (!existing.has(candidate)) return candidate;
  }
  return first;
}

function forkTurnButtonHTML(turnRef) {
  if (state.page !== 'workspace') return '';
  return `<button type="button" class="fork-chat-btn" data-fork-turn="${esc(String(turnRef))}" title="Fork Chat · 复制当前项目并继承截至本轮的对话上下文到新项目" aria-label="Fork Chat 到新项目">${icon('gitBranch')}<span>Fork Chat</span></button>`;
}

function forkOriginDividerHTML(forkedFrom) {
  if (!forkedFrom) return '';
  const originExists = projectStore.projects.some(p => p.id === forkedFrom.projectId);
  return `<div class="fork-origin-divider" role="status">
    <span class="fork-origin-badge">${icon('gitBranch')}<span>已从「${esc(forkedFrom.projectName)}」分叉至此新项目 · 已复制项目资产并继承上下文</span></span>
    ${originExists ? `<button type="button" class="fork-origin-back" data-open-project-id="${esc(forkedFrom.projectId)}" title="切回原项目「${esc(forkedFrom.projectName)}」">返回原项目 ↗</button>` : ''}
  </div>`;
}

function forkConversationToNewProject({ sessionId, turnIndex } = {}) {
  const sourceProj = getActiveProject();
  if (!sourceProj || projectStore.pendingNewProject) {
    toast('请先打开一个项目后再分叉');
    return;
  }
  syncActiveProjectToStore();
  const sourceSess = sessionId
    ? sourceProj.sessions.find(s => s.id === sessionId)
    : getActiveSession(sourceProj);
  if (!sourceSess || isSessionEmpty(sourceSess)) {
    toast('当前会话暂无已完成对话，无法分叉');
    return;
  }

  let clonedMessages = [];
  if (turnIndex === 'initial') {
    clonedMessages = [];
  } else if (typeof turnIndex === 'number' && Number.isInteger(turnIndex)) {
    const targetMsg = sourceSess.messages?.[turnIndex];
    if (!targetMsg || targetMsg.pending || targetMsg.tasks?.some(t => t.status === 'running')) {
      toast('请等待当前回复完成后再分叉');
      return;
    }
    clonedMessages = structuredClone(sourceSess.messages.slice(0, turnIndex + 1));
  } else {
    clonedMessages = structuredClone((sourceSess.messages || []).filter(m => !m.pending));
  }

  // Ensure cloned messages carry no live running timers/statuses
  clonedMessages = clonedMessages.map(m => {
    const copy = { ...m, pending: false };
    if (copy.progress && copy.progress.status === 'running') {
      copy.progress = { ...copy.progress, status: 'done' };
    }
    if (Array.isArray(copy.tasks)) {
      copy.tasks = copy.tasks.filter(t => t.status !== 'running');
    }
    return copy;
  });

  const now = Date.now();
  const newProjectId = makeId('proj');
  const newSessionId = makeId('sess');
  const forkedProjectName = nextForkedProjectName(sourceProj.name);
  const clonedAssets = structuredClone(sourceProj.assets || []);
  const clonedShots = structuredClone(sourceProj.shots || []);
  const clonedSettings = structuredClone(sourceProj.projectSettings || defaultProjectSettingsObj());
  const clonedVersions = structuredClone(sourceProj.projectVersions || {});
  const clonedMediaModels = { ...(sourceProj.mediaModelSettings || {}) };
  const clonedMediaParams = structuredClone(
    sourceProj.mediaParameters || (typeof defaultMediaParameters === 'function' ? defaultMediaParameters() : {})
  );
  const resolvedLlmModel = sourceProj.llmModel || state.model || '自动';

  const forkedSession = {
    ...makeBlankSession({
      id: newSessionId,
      title: sourceSess.title || '分叉会话',
      isInitialDemo: Boolean(sourceSess.isInitialDemo),
      mediaOnlyChat: Boolean(sourceSess.mediaOnlyChat)
    }),
    customNamed: Boolean(sourceSess.customNamed),
    createdAt: now,
    updatedAt: now,
    request: sourceSess.request || '',
    requestTime: sourceSess.requestTime || '',
    initialProgress: sourceSess.initialProgress
      ? { ...structuredClone(sourceSess.initialProgress), status: 'done' }
      : null,
    resultDetailsOpen: Boolean(sourceSess.resultDetailsOpen),
    messages: clonedMessages,
    references: [],
    chatDraft: '',
    attachments: [],
    composerChoices: structuredClone(sourceSess.composerChoices || { experts: [], skills: [] }),
    llmModel: resolvedLlmModel,
    mediaModelSettings: { ...clonedMediaModels },
    forkedFrom: {
      projectId: sourceProj.id,
      projectName: sourceProj.name,
      sessionTitle: sourceSess.title || '原会话',
      forkedMessageCount: clonedMessages.length,
      forkedAt: now
    }
  };

  const forkedProject = {
    id: newProjectId,
    name: forkedProjectName,
    customNamed: false,
    createdAt: now,
    updatedAt: now,
    lastView: sourceProj.lastView || state.view || 'preview',
    lastAgent: sourceProj.lastAgent || state.agent || 'Omni mode',
    activeDraftId: sourceProj.activeDraftId || '',
    previewAssetId: sourceProj.previewAssetId || '',
    selected: sourceProj.selected || '',
    filter: sourceProj.filter || 'all',
    sort: sourceProj.sort || 'recent',
    assetsLayout: sourceProj.assetsLayout ?? null,
    canvasScale: sourceProj.canvasScale ?? 0.55,
    canvasX: sourceProj.canvasX ?? 20,
    canvasY: sourceProj.canvasY ?? 85,
    positions: structuredClone(sourceProj.positions || {}),
    assets: clonedAssets,
    shots: clonedShots,
    projectSettings: clonedSettings,
    projectVersions: clonedVersions,
    llmModel: resolvedLlmModel,
    mediaModelSettings: clonedMediaModels,
    mediaParameters: clonedMediaParams,
    activeSessionId: newSessionId,
    sessions: [forkedSession],
    starterIds: sourceProj.starterIds ? structuredClone(sourceProj.starterIds) : null,
    forkedFromProjectId: sourceProj.id
  };

  projectStore.projects.unshift(forkedProject);
  const keepSidebar = canDockWorkspaceSidebar();
  loadProjectIntoState(forkedProject, {
    openWorkspace: true,
    targetView: forkedProject.lastView,
    keepWorkspaceSidebar: keepSidebar
  });
  closePopover();
  persistProjectStore();
  render();
  if (typeof scrollChat === 'function') scrollChat();
  $('#chat-prompt')?.focus({ preventScroll: true });
  toast(`已 Fork 到新项目「${forkedProject.name}」· 已复制资产并继承上下文`);
}

function executeDeleteSession(sessionId) {
  const proj = getActiveProject();
  if (!proj) return;
  const idx = proj.sessions.findIndex(s => s.id === sessionId);
  if (idx < 0) return;
  const [removed] = proj.sessions.splice(idx, 1);
  closeModal();

  if (!proj.sessions.length) {
    const fresh = makeBlankSession({ title: '新会话', isInitialDemo: false, mediaOnlyChat: true });
    proj.sessions.push(fresh);
    proj.activeSessionId = fresh.id;
    loadSessionIntoState(fresh, proj);
  } else if (proj.activeSessionId === sessionId) {
    const next = [...proj.sessions].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
    proj.activeSessionId = next.id;
    loadSessionIntoState(next, proj);
  }
  persistProjectStore();
  render();
  toast(`已删除会话「${removed.title}」· 项目资产已保留`);
}

/* ==================== UI Renderers ==================== */

const SIDEBAR_PUSH_MIN_WIDTH = 760;

function canDockWorkspaceSidebar() {
  return window.innerWidth >= SIDEBAR_PUSH_MIN_WIDTH;
}

function isSidebarDocked() {
  if (state.page === 'home' || state.page === 'projects' || state.page === 'assets' || state.page === 'creation') {
    return projectStore.sidebarOpenHome;
  }
  return state.page === 'workspace'
    && projectStore.sidebarOpenHome
    && canDockWorkspaceSidebar();
}

function isSidebarOverlayOpen() {
  return state.page === 'workspace'
    && projectStore.sidebarOpenWorkspace
    && !canDockWorkspaceSidebar();
}

let lastWorkspaceDockMode = canDockWorkspaceSidebar();
window.addEventListener('resize', () => {
  const next = canDockWorkspaceSidebar();
  if (next !== lastWorkspaceDockMode) {
    lastWorkspaceDockMode = next;
    if (state.page === 'workspace') {
      if (next) projectStore.sidebarOpenWorkspace = false;
      render();
    }
  }
});

function toggleProjectSidebar() {
  if (state.page === 'workspace' && !canDockWorkspaceSidebar()) {
    projectStore.sidebarOpenWorkspace = !projectStore.sidebarOpenWorkspace;
  } else {
    projectStore.sidebarOpenHome = !projectStore.sidebarOpenHome;
    projectStore.sidebarOpenWorkspace = false;
  }
  closePopover();
  render();
}

function openProjectsPage() {
  if (state.page === 'projects') {
    projectStore.sidebarOpenHome = true;
    render();
    return;
  }
  if ($('#modal-root')?.dataset.exporting === 'true') {
    toast('正在导出视频，请等待完成');
    return;
  }
  const leavingProj = getActiveProject();
  if (leavingProj && !projectStore.pendingNewProject) handoffActiveRunToBackground(leavingProj);
  syncActiveProjectToStore();
  persistProjectStore();
  stop();
  stopAudio();
  closePopover();
  projectStore.sidebarOpenWorkspace = false;
  projectStore.projectsPageQuery = '';
  state.page = 'projects';
  render();
}

function recentRowMarkup(p) {
  const active = !projectStore.pendingNewProject && (state.page === 'workspace' || state.page === 'creation') && p.id === projectStore.activeProjectId;
  const statusHTML = recentStatusIndicatorHTML(p, active);
  const statusLabel = { running: '执行中', done: '已完成', waiting: '待确认', failed: '执行失败' }[normalizeTaskStatus(p.taskStatus)];
  const titleHint = `${p.name}${statusLabel ? ` · ${statusLabel}` : ''} · ${p.assets?.length || 0} 资产 · ${p.sessions?.length || 1} 会话`;
  return `<div class="sidebar-recent-row ${active ? 'active' : ''} ${statusLabel ? 'has-status is-status-' + normalizeTaskStatus(p.taskStatus) : ''}">
    <button type="button" class="sidebar-recent-btn" data-open-project-id="${esc(p.id)}" title="${esc(titleHint)}">
      <span class="sidebar-recent-name">${esc(p.name)}</span>
    </button>
    ${statusHTML}
    <span class="sidebar-recent-actions">
      <button type="button" data-project-rename="${esc(p.id)}" title="重命名项目" aria-label="重命名 ${esc(p.name)}">${icon('text')}</button>
      <button type="button" class="danger" data-project-delete="${esc(p.id)}" title="删除项目" aria-label="删除 ${esc(p.name)}">${icon('trash')}</button>
    </span>
  </div>`;
}

function projectSidebarMarkup({ overlay = false } = {}) {
  const sorted = [...projectStore.projects].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const isNewActive = state.page === 'home';
  const isProjectsActive = state.page === 'projects';
  const isAssetsActive = state.page === 'assets';
  const recentsHTML = sorted.length
    ? sorted.map(p => recentRowMarkup(p)).join('')
    : '<div class="sidebar-recents-empty">暂无最近项目</div>';

  return `<aside class="project-sidebar ${overlay ? 'is-overlay' : 'is-docked'}" aria-label="项目导航栏">
    ${overlay ? '' : `<header class="sidebar-header">
      ${traffic()}
      <button type="button" class="icon-btn sidebar-toggle-btn" data-action="toggle-project-sidebar"
        title="收起项目栏 (⌘\\)" aria-label="收起项目栏">${icon('panel')}</button>
    </header>`}
    <nav class="sidebar-nav" aria-label="主导航">
      <button type="button" class="sidebar-nav-item ${isNewActive ? 'active' : ''}" data-action="new-project"
        title="新建项目 (⌘⇧N)" aria-current="${isNewActive ? 'page' : 'false'}">
        ${icon('compose')}<span>New project</span>
      </button>
      <button type="button" class="sidebar-nav-item ${isProjectsActive ? 'active' : ''}" data-action="open-projects-page"
        title="查看全部项目" aria-current="${isProjectsActive ? 'page' : 'false'}">
        ${icon('assetFolder')}<span>Projects</span><small>${sorted.length}</small>
      </button>
      <button type="button" class="sidebar-nav-item ${isAssetsActive ? 'active' : ''}" data-action="open-assets-page"
        title="打开 Library 资产库" aria-current="${isAssetsActive ? 'page' : 'false'}">
        ${icon('assets')}<span>My Assets</span>
      </button>
    </nav>
    <div class="sidebar-recents-label">Recents</div>
    <div class="sidebar-recents-list" role="list">${recentsHTML}</div>
  </aside>`;
}

function projectsPageCardsMarkup(query = '') {
  const q = query.trim().toLowerCase();
  const sorted = [...projectStore.projects].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const filtered = q ? sorted.filter(p => p.name.toLowerCase().includes(q)) : sorted;
  const createModeStack = q ? '' : `<div class="project-mode-create-stack" aria-label="按模式新建项目">
    <button type="button" class="project-mode-create-card" data-action="new-project-timeline"
      title="新建项目并进入剪辑多轨道，同时展开 Agent 对话">
      ${icon('scissors')}<span>剪辑</span>
    </button>
    <button type="button" class="project-mode-create-card" data-action="new-project-canvas"
      title="新建项目并进入画布页，同时展开 Agent 对话">
      ${icon('canvasFlow')}<span>画布</span>
    </button>
  </div>`;

  if (!filtered.length && q) {
    return `<div class="projects-grid-empty">
      <p>没有找到匹配的项目</p>
      <button type="button" class="pill-btn primary" data-action="new-project">${icon('compose')}<span>New project</span></button>
    </div>`;
  }
  const cards = filtered.map(p => {
    const cover = projectCoverUrl(p);
    const active = !projectStore.pendingNewProject && p.id === projectStore.activeProjectId;
    const status = normalizeTaskStatus(p.taskStatus);
    const statusBadge = projectCardStatusBadgeHTML(p);
    const subline = status !== 'idle' && p.taskStatusDetail
      ? `<small class="project-card-status-note is-${status}">${esc(p.taskStatusDetail)}</small>`
      : `<small>更新于 ${formatRelativeTime(p.updatedAt)}</small>`;
    return `<article class="project-gallery-card ${active ? 'is-current' : ''} ${status !== 'idle' ? 'is-status-' + status : ''}">
      <button type="button" class="project-gallery-open" data-open-project-id="${esc(p.id)}" aria-label="打开项目 ${esc(p.name)}">
        <div class="project-gallery-thumb">
          ${cover ? `<img src="${esc(cover)}" alt="">` : `<span class="project-gallery-placeholder">${icon('omni')}</span>`}
          ${statusBadge}
          <span class="project-gallery-pill">${p.assets?.length || 0} 资产 · ${p.sessions?.length || 1} 会话</span>
        </div>
        <div class="project-gallery-body">
          <strong title="${esc(p.name)}">${esc(p.name)}</strong>
          ${subline}
        </div>
      </button>
      <div class="project-gallery-actions">
        <button type="button" data-project-rename="${esc(p.id)}" title="重命名项目" aria-label="重命名 ${esc(p.name)}">${icon('text')}</button>
        <button type="button" class="danger" data-project-delete="${esc(p.id)}" title="删除项目" aria-label="删除 ${esc(p.name)}">${icon('trash')}</button>
      </div>
    </article>`;
  }).join('');
  return createModeStack + cards;
}

function projectsPageMarkup() {
  return `<main class="projects-page" aria-label="全部项目">
    <div class="projects-page-inner">
      <header class="projects-page-header">
        <div>
          <h1>Projects</h1>
          <p>每个项目拥有独立的资产面板、画布、时间线与多条会话记录。</p>
        </div>
        <div class="projects-page-controls">
          <label class="projects-search">${icon('search')}<input id="projects-page-search" type="search" value="${esc(projectStore.projectsPageQuery)}" placeholder="搜索项目…" autocomplete="off"></label>
          <button type="button" class="pill-btn primary" data-action="new-project">${icon('compose')}<span>New project</span></button>
        </div>
      </header>
      <section class="projects-gallery-grid" id="projects-gallery-grid">${projectsPageCardsMarkup(projectStore.projectsPageQuery)}</section>
    </div>
  </main>`;
}

function titlebarLeftLeading() {
  if (isSidebarDocked()) return '';
  return `${traffic()}<div class="titlebar-sidebar-tools">
    <button type="button" class="icon-btn" data-action="toggle-project-sidebar"
      title="展开项目栏 (⌘\\)" aria-label="展开项目栏" aria-expanded="${isSidebarOverlayOpen()}">${icon('panel')}</button>
  </div>`;
}

function titlebarProjectControls() {
  return '';
}

function homeProjectBannerMarkup() {
  return '';
}

function workspaceConversationControls() {
  const title = esc(activeConversationTitle());
  return `<button type="button" class="chat-header-control chat-title minimal-chat-title" data-action="chat-history"
    title="切换当前项目会话 · ${title}" aria-label="切换当前项目会话 · ${title}" aria-haspopup="dialog">
      <span class="chat-header-label">${title}</span>${icon('chevron', 'chat-header-chevron')}
    </button>`;
}

const SESSION_CAPABILITY_SUGS = {
  grade: {
    id: 'grade',
    title: '一键调色与节奏精修',
    glyph: 'sparkles',
    prompt: '给当前项目整体应用温暖电影感调色，缩短拖沓片段并在分镜间加入自然转场'
  },
  mg: {
    id: 'mg',
    title: '动态字幕与 MG 动效',
    glyph: 'text',
    prompt: '为当前视频设计一套干净高级的动态字幕，并在关键卖点处叠加 MG 动效字卡'
  },
  talkingHead: {
    id: 'talkingHead',
    title: '口播精剪与高光切片',
    glyph: 'scissors',
    prompt: '帮我精剪这段口播视频：去掉停顿气口和重复句，提炼高光切片并匹配紧凑节奏'
  },
  seedance: {
    id: 'seedance',
    title: 'Seedance 2.5 镜头生成',
    glyph: 'video',
    prompt: '使用 Seedance 2.5 生成一段 5 秒电影感开场镜头，缓慢推镜并保持主体一致'
  },
  productAd: {
    id: 'productAd',
    title: '爆款带货 / 产品广告',
    glyph: 'studio',
    prompt: '基于我的商品素材制作一条 15 秒 9:16 竖屏带货广告，包含黄金 3 秒钩子、卖点演示和行动号召'
  },
  shortDrama: {
    id: 'shortDrama',
    title: 'AI 短剧分镜工作室',
    glyph: 'canvas',
    prompt: '帮我策划一部 2 集悬疑治愈系 AI 短剧，保持主角外观一致并输出分镜脚本'
  },
  audio: {
    id: 'audio',
    title: 'AI 配音与氛围配乐',
    glyph: 'audio',
    prompt: '为当前成片生成一段克制有呼吸感的氛围配乐，并搭配自然清晰的旁白解说'
  },
  reframe: {
    id: 'reframe',
    title: '横转竖 9:16 社媒适配',
    glyph: 'fit',
    prompt: '将当前横屏成片智能重构为 9:16 竖屏社媒版本，保持主体始终居中并适配安全区字幕'
  }
};

function sessionEmptyMarkup() {
  const assets = typeof currentWorkspaceAssets === 'function' ? currentWorkspaceAssets() : (state.assets || []);
  const hasAssets = assets.length > 0;
  const order = hasAssets
    ? ['grade', 'mg', 'talkingHead', 'seedance', 'productAd', 'audio', 'reframe', 'shortDrama']
    : ['talkingHead', 'mg', 'seedance', 'productAd', 'shortDrama', 'grade', 'audio', 'reframe'];
  const allItems = order.map(key => SESSION_CAPABILITY_SUGS[key]);
  const visible = projectStore.sessionSugExpanded ? allItems : allItems.slice(0, 5);

  return `<section class="session-empty-hero session-empty-sug-mode" aria-label="新会话引导">
    <h2 class="session-empty-brand"><em>Omni</em> Agent</h2>
    <p class="session-empty-subtitle">Your agent for all creative tasks</p>
    <div class="session-sug-list" role="group" aria-label="推荐创作能力">
      ${visible.map(item => `<button type="button" class="session-sug-row" data-session-suggest="${esc(item.prompt)}">
        <span class="session-sug-icon" aria-hidden="true">${icon(item.glyph)}</span>
        <span class="session-sug-title">${esc(item.title)}</span>
        <span class="session-sug-arrow" aria-hidden="true">→</span>
      </button>`).join('')}
    </div>
    <button type="button" class="session-sug-more" data-toggle-session-sug aria-expanded="${projectStore.sessionSugExpanded}">
      <span>${projectStore.sessionSugExpanded ? '收起' : 'More'}</span>${icon(projectStore.sessionSugExpanded ? 'chevron' : 'right', projectStore.sessionSugExpanded ? 'is-up' : '')}
    </button>
  </section>`;
}

function emptyPreviewStageMarkup() {
  const proj = getActiveProject();
  return `<section class="stage preview-panel product-preview empty-project-preview" aria-label="Preview workspace">
    <header class="player-header">
      <div class="player-nav">${workspaceAssetsTrigger()}<div class="player-heading">${icon('preview')}<h2>${esc(proj?.name || '空白项目')}</h2></div></div>
    </header>
    <div class="empty-workspace-stage">
      <div class="empty-workspace-icon">${icon('omni')}</div>
      <h3>当前项目暂无作品或素材</h3>
      <p>这是一个独立的空白项目，不会影响其他项目的资产与时间线。你可以导入本地文件，或在右侧向 Omni Agent 描述想法开始生成。</p>
      <div class="empty-workspace-actions">
        <button type="button" class="pill-btn primary" data-action="attach">${icon('plus')}<span>导入本地素材</span></button>
        <button type="button" class="pill-btn" data-action="show-ai-library">${icon('folderOpen')}<span>从 AI 资产库选取</span></button>
        <button type="button" class="pill-btn" data-action="focus-chat-input">${icon('sparkles')}<span>向 Omni Agent 提问</span></button>
      </div>
    </div>
  </section>`;
}

function projectRowsMarkup(query = '') {
  const q = query.trim().toLowerCase();
  const sorted = [...projectStore.projects].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const filtered = q ? sorted.filter(p => p.name.toLowerCase().includes(q)) : sorted;
  if (!filtered.length) return '<div class="entity-switcher-empty">没有找到匹配的项目</div>';

  return filtered.map(p => {
    const active = !projectStore.pendingNewProject && p.id === projectStore.activeProjectId && state.page !== 'home';
    const cover = projectCoverUrl(p);
    const assetCount = p.assets?.length || 0;
    const sessCount = p.sessions?.length || 1;
    return `<div class="entity-row ${active ? 'is-active' : ''}">
      <button type="button" class="entity-row-main" data-open-project-id="${esc(p.id)}" title="${esc(p.name)}">
        <span class="entity-row-thumb">${cover ? `<img src="${esc(cover)}" alt="">` : icon('omni')}</span>
        <span class="entity-row-copy">
          <span class="entity-row-title-line"><span class="entity-row-title">${esc(p.name)}</span></span>
          <span class="entity-row-meta">${assetCount} 资产 · ${sessCount} 会话 · ${formatRelativeTime(p.updatedAt)}</span>
        </span>
        ${active ? icon('check', 'entity-row-check') : ''}
      </button>
      <span class="entity-row-actions">
        <button type="button" data-project-rename="${esc(p.id)}" title="重命名项目" aria-label="重命名 ${esc(p.name)}">${icon('text')}</button>
        <button type="button" class="danger" data-project-delete="${esc(p.id)}" title="删除项目" aria-label="删除 ${esc(p.name)}">${icon('trash')}</button>
      </span>
    </div>`;
  }).join('');
}

function showProjectSwitcher(anchor) {
  if ($('.project-switcher-popover')) {
    closePopover();
    return;
  }
  syncActiveProjectToStore();
  closePopover();
  projectStore.searchQuery = '';
  const showSearch = projectStore.projects.length >= 4;
  $('#popover-root').innerHTML = `<section class="popover entity-switcher-popover project-switcher-popover" role="dialog" aria-label="项目列表">
    <header class="entity-switcher-head">
      <h3>项目列表</h3>
      <span>共 ${projectStore.projects.length} 个项目</span>
    </header>
    ${showSearch ? `<label class="entity-switcher-search">${icon('search')}<input id="project-switcher-search" placeholder="搜索项目名称…" autocomplete="off"></label>` : ''}
    <div class="entity-switcher-list" id="project-switcher-list">${projectRowsMarkup('')}</div>
    <footer class="entity-switcher-footer">
      <button type="button" class="entity-switcher-create" data-action="new-project">
        ${icon('plus')}<span>新建项目</span><kbd>⌘⇧N</kbd>
      </button>
    </footer>
  </section>`;
  positionEntityPopover(anchor, $('.project-switcher-popover'));
  anchor?.setAttribute('aria-expanded', 'true');
  ($('#project-switcher-search') || $('.project-switcher-popover .entity-row-main'))?.focus({ preventScroll: true });
}

function showWorkspaceConversations(anchor) {
  if ($('.session-switcher-popover')) {
    closePopover();
    return;
  }
  const proj = getActiveProject();
  if (!proj) return;
  syncActiveProjectToStore();
  closePopover();
  const sorted = [...proj.sessions].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const rows = sorted.map(s => {
    const active = s.id === proj.activeSessionId;
    const msgCount = (s.messages?.length || 0) + (s.isInitialDemo ? 1 : 0);
    const draft = !active && hasUnsentDraft(s);
    const meta = msgCount ? `${msgCount} 轮对话 · ${formatRelativeTime(s.updatedAt)}` : `新会话 · 未发送`;
    return `<div class="entity-row ${active ? 'is-active' : ''}">
      <button type="button" class="entity-row-main" data-open-session-id="${esc(s.id)}" title="${esc(s.title)}">
        <span class="entity-row-icon">${icon('chat')}</span>
        <span class="entity-row-copy">
          <span class="entity-row-title-line">
            <span class="entity-row-title">${esc(s.title)}</span>
            ${draft ? '<span class="entity-row-draft-tag">草稿</span>' : ''}
          </span>
          <span class="entity-row-meta">${meta}</span>
        </span>
        ${active ? icon('check', 'entity-row-check') : ''}
      </button>
      <span class="entity-row-actions">
        ${msgCount ? `<button type="button" data-session-fork="${esc(s.id)}" title="Fork Chat · 分叉到新项目" aria-label="分叉 ${esc(s.title)} 到新项目">${icon('gitBranch')}</button>` : ''}
        <button type="button" data-session-rename="${esc(s.id)}" title="重命名会话" aria-label="重命名 ${esc(s.title)}">${icon('text')}</button>
        <button type="button" class="danger" data-session-delete="${esc(s.id)}" title="删除会话" aria-label="删除 ${esc(s.title)}">${icon('trash')}</button>
      </span>
    </div>`;
  }).join('');

  $('#popover-root').innerHTML = `<section class="popover entity-switcher-popover session-switcher-popover" role="dialog" aria-label="当前项目会话">
    <header class="entity-switcher-head">
      <h3>当前项目会话</h3>
      <span>共 ${sorted.length} 条</span>
    </header>
    <div class="entity-switcher-scope" title="${esc(proj.name)}">所属项目 · ${esc(proj.name)}</div>
    <div class="entity-switcher-list">${rows}</div>
    <footer class="entity-switcher-footer">
      <button type="button" class="entity-switcher-create" data-action="new-chat">
        ${icon('plus')}<span>在当前项目中新建会话</span><kbd>⌘N</kbd>
      </button>
    </footer>
  </section>`;
  positionEntityPopover(anchor, $('.session-switcher-popover'), { alignRight: false });
  anchor?.setAttribute('aria-expanded', 'true');
  $('.session-switcher-popover .entity-row-main')?.focus({ preventScroll: true });
}

function positionEntityPopover(anchor, panel, { alignRight = true } = {}) {
  if (!panel) return;
  const rect = anchor?.getBoundingClientRect() || { left: 40, right: 360, bottom: 44, top: 20 };
  const width = panel.offsetWidth;
  const height = panel.offsetHeight;
  const preferredLeft = alignRight ? rect.right - width : rect.left;
  panel.style.left = Math.max(8, Math.min(preferredLeft, innerWidth - width - 8)) + 'px';
  panel.style.top = Math.max(8, Math.min(rect.bottom + 7, innerHeight - height - 8)) + 'px';
}

/* ==================== CapCut Launcher Integration ==================== */

function launcherProjectCardsMarkup() {
  const sorted = [...projectStore.projects].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const cards = sorted.map(p => {
    const cover = projectCoverUrl(p);
    const assetCount = p.assets?.length || 0;
    const sessCount = p.sessions?.length || 1;
    return `<button type="button" class="launcher-project-card" data-launcher-open-project="${esc(p.id)}" title="打开项目 ${esc(p.name)}">
      <div class="launcher-project-cover">${cover ? `<img src="${esc(cover)}" alt="" width="243" height="132">` : icon('omni')}</div>
      <div class="launcher-project-card-info">
        <strong>${esc(p.name)}</strong>
        <small>${assetCount} 资产 · ${sessCount} 会话 · ${formatRelativeTime(p.updatedAt)}</small>
      </div>
    </button>`;
  });
  cards.push(`<button type="button" class="launcher-project-card is-new" data-launcher-new-project title="新建空白项目">
    <div class="launcher-project-cover">${icon('plus')}</div>
    <div class="launcher-project-card-info">
      <strong>新建项目</strong>
      <small>独立资产与会话</small>
    </div>
  </button>`);
  return cards.join('');
}

/* ==================== Initialization & Global Event Listeners ==================== */

function initProjectSessions() {
  let restored = null;
  try {
    restored = JSON.parse(localStorage.getItem(PROJECT_STORE_KEY) || 'null');
  } catch {}

  if (restored && Array.isArray(restored.projects) && restored.projects.length) {
    projectStore.projects = restored.projects;
    projectStore.activeProjectId = restored.activeProjectId || restored.projects[0].id;
    projectStore.pendingNewProject = false;
    const active = getActiveProject() || projectStore.projects[0];
    // Hydrate active project data into state while keeping initial landing page ('home') at clean Auto model defaults
    loadProjectIntoState(active, { openWorkspace: false });
    projectStore.pendingNewProject = true;
    resetModelPrefsToAuto(makeId('pending'));
  } else {
    projectStore.projects = seedDefaultProjects();
    projectStore.activeProjectId = projectStore.projects[0].id;
    loadProjectIntoState(projectStore.projects[0], { openWorkspace: false });
    projectStore.pendingNewProject = true;
    resetModelPrefsToAuto(makeId('pending'));
    persistProjectStore();
  }
  try {
    if (!localStorage.getItem(STATUS_SHOWCASE_KEY)) {
      resetMultiProjectStatusShowcase({ silent: true });
      localStorage.setItem(STATUS_SHOWCASE_KEY, '1');
    }
  } catch {}
}

document.addEventListener('click', e => {
  const openProj = e.target.closest('[data-open-project-id]');
  if (openProj) {
    e.preventDefault();
    openProjectById(openProj.dataset.openProjectId);
    return;
  }
  const openSess = e.target.closest('[data-open-session-id]');
  if (openSess) {
    e.preventDefault();
    openWorkspaceConversation(openSess.dataset.openSessionId);
    return;
  }
  const renProj = e.target.closest('[data-project-rename]');
  if (renProj) {
    e.preventDefault();
    e.stopPropagation();
    closePopover();
    renameProjectModal(renProj.dataset.projectRename);
    return;
  }
  const delProj = e.target.closest('[data-project-delete]');
  if (delProj) {
    e.preventDefault();
    e.stopPropagation();
    closePopover();
    confirmDeleteProject(delProj.dataset.projectDelete);
    return;
  }
  const forkTurnBtn = e.target.closest('[data-fork-turn]');
  if (forkTurnBtn) {
    e.preventDefault();
    const raw = forkTurnBtn.dataset.forkTurn;
    const turnIndex = raw === 'initial' ? 'initial' : Number(raw);
    forkConversationToNewProject({ turnIndex });
    return;
  }
  const forkSessBtn = e.target.closest('[data-session-fork]');
  if (forkSessBtn) {
    e.preventDefault();
    e.stopPropagation();
    closePopover();
    forkConversationToNewProject({ sessionId: forkSessBtn.dataset.sessionFork });
    return;
  }
  const renSess = e.target.closest('[data-session-rename]');
  if (renSess) {
    e.preventDefault();
    e.stopPropagation();
    closePopover();
    renameSessionModal(renSess.dataset.sessionRename);
    return;
  }
  const delSess = e.target.closest('[data-session-delete]');
  if (delSess) {
    e.preventDefault();
    e.stopPropagation();
    closePopover();
    confirmDeleteSession(delSess.dataset.sessionDelete);
    return;
  }
  const confirmDelProj = e.target.closest('[data-confirm-delete-project]');
  if (confirmDelProj) {
    e.preventDefault();
    executeDeleteProject(confirmDelProj.dataset.confirmDeleteProject);
    return;
  }
  const confirmDelSess = e.target.closest('[data-confirm-delete-session]');
  if (confirmDelSess) {
    e.preventDefault();
    executeDeleteSession(confirmDelSess.dataset.confirmDeleteSession);
    return;
  }
  const suggest = e.target.closest('[data-session-suggest]');
  if (suggest) {
    e.preventDefault();
    const input = $('#chat-prompt');
    if (input) {
      input.value = suggest.dataset.sessionSuggest;
      state.chatDraft = input.value;
      updateReferenceSend();
      input.focus({ preventScroll: true });
    }
    return;
  }
  if (e.target.closest('[data-toggle-session-sug]')) {
    e.preventDefault();
    projectStore.sessionSugExpanded = !projectStore.sessionSugExpanded;
    render();
    return;
  }
  const launcherOpen = e.target.closest('[data-launcher-open-project]');
  if (launcherOpen) {
    e.preventDefault();
    const id = launcherOpen.dataset.launcherOpenProject;
    const target = projectStore.projects.find(p => p.id === id);
    if (target) {
      loadProjectIntoState(target, { openWorkspace: true });
      history.pushState({ fromCapCutHome: true }, '', omniAgentHash);
      syncLauncherRoute();
      render();
    }
    return;
  }
  const launcherNew = e.target.closest('[data-launcher-new-project]');
  if (launcherNew) {
    e.preventDefault();
    history.pushState({ fromCapCutHome: true }, '', omniAgentHash);
    syncLauncherRoute();
    startNewProject();
    return;
  }
});

document.addEventListener('input', e => {
  if (e.target.id === 'project-switcher-search') {
    projectStore.searchQuery = e.target.value;
    const list = $('#project-switcher-list');
    if (list) list.innerHTML = projectRowsMarkup(projectStore.searchQuery);
  }
  if (e.target.id === 'projects-page-search') {
    projectStore.projectsPageQuery = e.target.value;
    const grid = $('#projects-gallery-grid');
    if (grid) grid.innerHTML = projectsPageCardsMarkup(projectStore.projectsPageQuery);
  }
});

document.addEventListener('submit', e => {
  if (e.target.id === 'rename-project-form') {
    e.preventDefault();
    const id = e.target.dataset.projectId;
    const name = $('#rename-project-input')?.value.trim();
    const proj = projectStore.projects.find(p => p.id === id);
    if (!proj || !name) return;
    proj.name = name;
    proj.customNamed = true;
    proj.updatedAt = Date.now();
    // Keep primary draft asset title in sync if it matched
    const draft = proj.assets.find(a => a.id === proj.activeDraftId && a.kind === 'project');
    if (draft) draft.name = name;
    persistProjectStore();
    closeModal();
    render();
    toast(`项目已重命名为「${name}」`);
    return;
  }
  if (e.target.id === 'rename-session-form') {
    e.preventDefault();
    const id = e.target.dataset.sessionId;
    const title = $('#rename-session-input')?.value.trim();
    const proj = getActiveProject();
    const sess = proj?.sessions.find(s => s.id === id);
    if (!sess || !title) return;
    sess.title = title;
    sess.customNamed = true;
    sess.updatedAt = Date.now();
    persistProjectStore();
    closeModal();
    render();
    toast(`会话已重命名为「${title}」`);
    return;
  }
});

document.addEventListener('keydown', e => {
  if (typeof isOmniAgentRoute !== 'function' || !isOmniAgentRoute()) return;
  const mod = e.metaKey || e.ctrlKey;
  if (e.key === 'Escape' && isSidebarOverlayOpen()) {
    e.preventDefault();
    projectStore.sidebarOpenWorkspace = false;
    render();
    return;
  }
  if (mod && e.key === '\\') {
    e.preventDefault();
    toggleProjectSidebar();
    return;
  }
  if ((mod && e.shiftKey && e.key.toLowerCase() === 'n') || (e.altKey && e.shiftKey && e.key.toLowerCase() === 'n')) {
    e.preventDefault();
    startNewProject();
    return;
  }
  if ((mod && !e.shiftKey && e.key.toLowerCase() === 'n') || (e.altKey && !e.shiftKey && e.key.toLowerCase() === 'n')) {
    if (state.page === 'workspace') {
      e.preventDefault();
      newWorkspaceConversation();
    }
  }
});
