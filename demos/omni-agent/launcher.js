const launcherTools = [
  ['video', 'AI video', 'Set ideas into motion'],
  ['image', 'AI image', 'Turn ideas into imagery', 'GPT Image 2'],
  ['split', 'Extend video', 'Seamlessly extend any clip'],
  ['scissors', 'AI edit', 'Edit clips by describing it']
];

const launcherSuite = [
  ['video-studio', 'Video Studio', 'Make 30-second videos with Seedance 2.5'],
  ['design-studio', 'Design Studio', 'Bring your imagination to life in the easiest way.'],
  ['ad-maker', 'AI ad maker', 'Create winning ads, scale fast with variants.'],
  ['long-to-shorts', 'Long video to shorts', 'Turn long videos into polished shorts.']
];

const omniAgentHash = '#omni-agent';
const isOmniAgentRoute = () => location.hash === omniAgentHash;
let showingOmniAgent = isOmniAgentRoute();

function launcherNavItem(glyph, label, active = false) {
  return `<div class="launcher-nav-item${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''}>${icon(glyph)}<span>${label}</span></div>`;
}

function capCutLauncher() {
  return `<div class="capcut-launcher" lang="en" aria-label="CapCut Home">
    <header class="launcher-titlebar">
      <div class="launcher-window-lights" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="launcher-title-tools" aria-hidden="true">${icon('link')}${icon('export')}${icon('chat')}${icon('controls')}</div>
    </header>
    <aside class="launcher-sidebar" aria-label="CapCut navigation">
      <div class="launcher-account">
        <div class="launcher-account-profile"><span class="launcher-avatar" aria-hidden="true"></span><div><strong>Creator</strong><span>Personal workspace</span></div></div>
        <div class="launcher-plan"><strong><span aria-hidden="true">◆</span> Pro</strong><p>Explore more with CapCut Pro</p><span class="launcher-teams">Create with Teams</span></div>
      </div>
      <div class="launcher-nav">
        <div class="launcher-nav-group">${launcherNavItem('launcherHome', 'Home', true)}${launcherNavItem('panel', 'Templates')}</div>
        <div class="launcher-nav-group"><p>Create with AI</p>${launcherNavItem('studio', 'Video Studio')}${launcherNavItem('image', 'Design Studio')}</div>
        <div class="launcher-nav-group"><p>Management</p>${launcherNavItem('assetFolder', 'Library')}${launcherNavItem('launcherCloud', 'Spaces')}</div>
      </div>
      <div class="launcher-sidebar-bottom">
        <div class="launcher-invite">${icon('launcherSend')}Invite friends <span>New</span></div>
        <div class="launcher-seedance"><strong>Try Seedance 2.5</strong><span>Generate 4K videos</span></div>
      </div>
    </aside>
    <main class="launcher-main">
      <button type="button" class="launcher-create-banner" data-launcher-new-project aria-label="Create new project"><span>${icon('plus')}</span><h1>Create project</h1></button>
      <div class="launcher-tools">
        <article class="launcher-omni" aria-label="Omni Agent">
          <a class="launcher-omni-link" href="${omniAgentHash}" aria-label="Omni Agent">
            <span>${icon('omni')}Omni Agent</span>
            <strong>Create and edit in one flow</strong>
          </a>
          <form id="launcher-prompt-form" class="launcher-prompt-form">
            <input name="prompt" type="text" aria-label="Describe your idea or task" placeholder="Describe your idea or task" autocomplete="off">
            <button type="submit" aria-label="Send to Omni Agent">${icon('up')}</button>
          </form>
        </article>
        ${launcherTools.map(([glyph, title, description, badge]) => `<article class="launcher-tool">
          <span class="launcher-tool-glyph">${icon(glyph)}</span>${badge ? `<span class="launcher-tool-badge">${badge}</span>` : ''}
          <div><h2>${title}</h2><p>${description}</p></div>
        </article>`).join('')}
      </div>
      <section class="launcher-suite" aria-labelledby="launcher-suite-title">
        <h2 id="launcher-suite-title">AI-powered creative suite</h2>
        <div class="launcher-suite-grid">${launcherSuite.map(([cover, title, description]) => `<article class="launcher-suite-card">
          <img src="./assets/launcher/${cover}.jpg" alt="" width="540" height="235">
          <div><h3>${title}</h3><p>${description}</p></div>
        </article>`).join('')}</div>
      </section>
      <section class="launcher-projects" aria-labelledby="launcher-projects-title">
        <header><h2 id="launcher-projects-title">Projects</h2><div class="launcher-project-controls" aria-hidden="true">
          <span>${icon('search')}</span><span>${icon('grid')}${icon('chevron')}</span><span>${icon('trash')}Trash</span><span>${icon('launcherCloud')}Project sync</span>
        </div></header>
        <div class="launcher-project-grid">${typeof launcherProjectCardsMarkup === 'function' ? launcherProjectCardsMarkup() : Array.from({length:8}, (_, index) => `<div class="launcher-project-cover" aria-hidden="true">
          ${index % 4 === 0 ? '<img src="./assets/launcher/project.jpg" alt="" width="243" height="132">' : icon('omni')}
        </div>`).join('')}</div>
      </section>
    </main>
  </div>`;
}

function syncLauncherRoute({submittedPrompt} = {}) {
  const opening = isOmniAgentRoute();
  if (opening === showingOmniAgent) return;
  showingOmniAgent = opening;
  if (!opening) {
    stop();
    $$('.asset-native-media').forEach(media => media.pause());
    closeModal();
    closeMediaPanel();
    closePopover();
  }
  if (opening && submittedPrompt && generate({submittedPrompt})) return;
  render();
  (opening ? $('#home-prompt') : $('.launcher-omni-link'))?.focus({preventScroll:true});
}

function openOmniAgent(prompt = '') {
  if (prompt) {
    state.prompt = prompt;
    if (state.page !== 'home') actions.home();
  }
  history.pushState({fromCapCutHome:true}, '', omniAgentHash);
  syncLauncherRoute({submittedPrompt:prompt});
}

function returnToCapCutHome() {
  if (history.state?.fromCapCutHome) {
    history.back();
    return;
  }
  const url = new URL(location.href);
  url.hash = '';
  history.replaceState(history.state, '', url);
  syncLauncherRoute();
}

window.addEventListener('popstate', syncLauncherRoute);
window.addEventListener('hashchange', syncLauncherRoute);

document.addEventListener('click', event => {
  if (!event.target.closest('.launcher-omni-link') || event.defaultPrevented ||
      event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  openOmniAgent();
});

document.addEventListener('submit', event => {
  if (event.target.id !== 'launcher-prompt-form') return;
  event.preventDefault();
  openOmniAgent(event.target.elements.namedItem('prompt').value.trim());
});
