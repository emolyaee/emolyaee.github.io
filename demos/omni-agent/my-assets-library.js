/* Library ("My Assets") full-page panel matching CapCut Library structure: Generated assets & Elements. */

const LIBRARY_ELEMENTS_KEY = 'omni-library-elements-v1';
const LIBRARY_FAVORITES_KEY = 'omni-library-favorites-v1';

const libraryState = {
  tab: 'elements', // 'generated' | 'elements'
  elementCategory: 'All',
  generatedCategory: 'All',
  favoritesOnly: false,
  layout: 'grid', // 'grid' | 'list'
  sort: 'recent', // 'recent' | 'name'
  searchOpen: false,
  query: '',
  elements: [],
  favoriteAssetIds: new Set()
};

const ELEMENT_CATEGORIES = ['All', 'Characters', 'Locations', 'Props', 'Styles', 'Others'];
const GENERATED_CATEGORIES = ['All', 'Videos', 'Images', 'Audio', 'Drafts'];
const ELEMENT_COVER_PRESETS = [
  { id: 'cat', label: 'White Cat', src: './assets/cat.jpg' },
  { id: 'city', label: 'Coastal City', src: './assets/city.jpg' },
  { id: 'canyon', label: 'Red Canyon', src: './assets/canyon.jpg' },
  { id: 'leaves', label: 'Warm Leaves', src: './assets/leaves.jpg' },
  { id: 'ocean', label: 'Twilight Ocean', src: './assets/ocean.jpg' },
  { id: 'sphere', label: 'Studio Sphere', src: './assets/sphere.jpg' }
];

function seedLibraryElements() {
  const now = Date.now();
  return [
    {
      id: 'elem-cat',
      name: 'Curious White Cat',
      category: 'Characters',
      cover: './assets/cat.jpg',
      description: 'Fluffy white long-haired cat with expressive amber eyes, consistent character reference.',
      favorite: true,
      createdAt: now - 1000 * 60 * 60 * 3
    },
    {
      id: 'elem-city',
      name: 'Luminous Coastal City',
      category: 'Locations',
      cover: './assets/city.jpg',
      description: 'Monumental waterfront cityscape at twilight with soft reflections.',
      favorite: false,
      createdAt: now - 1000 * 60 * 60 * 6
    },
    {
      id: 'elem-canyon',
      name: 'Sunlit Red Canyon',
      category: 'Locations',
      cover: './assets/canyon.jpg',
      description: 'Warm desert canyon textures with golden rim lighting.',
      favorite: false,
      createdAt: now - 1000 * 60 * 60 * 12
    },
    {
      id: 'elem-prop',
      name: 'Royal Studio Props',
      category: 'Props',
      cover: './assets/leaves.jpg',
      description: 'Warm editorial foliage and dramatic spotlight props.',
      favorite: false,
      createdAt: now - 1000 * 60 * 60 * 18
    },
    {
      id: 'elem-style',
      name: 'Cinematic Teal & Amber',
      category: 'Styles',
      cover: './assets/ocean.jpg',
      description: 'Restrained filmic color palette with deep shadows and gentle highlights.',
      favorite: true,
      createdAt: now - 1000 * 60 * 60 * 24
    }
  ];
}

function initLibraryState() {
  try {
    const saved = JSON.parse(localStorage.getItem(LIBRARY_ELEMENTS_KEY) || 'null');
    libraryState.elements = Array.isArray(saved) && saved.length ? saved : seedLibraryElements();
  } catch {
    libraryState.elements = seedLibraryElements();
  }
  try {
    const favs = JSON.parse(localStorage.getItem(LIBRARY_FAVORITES_KEY) || '[]');
    libraryState.favoriteAssetIds = new Set(Array.isArray(favs) ? favs : []);
  } catch {
    libraryState.favoriteAssetIds = new Set();
  }
}

function persistLibraryState() {
  try {
    localStorage.setItem(LIBRARY_ELEMENTS_KEY, JSON.stringify(libraryState.elements));
    localStorage.setItem(LIBRARY_FAVORITES_KEY, JSON.stringify([...libraryState.favoriteAssetIds]));
  } catch {}
}

function openAssetsPage(tab) {
  if (tab && ['generated', 'elements'].includes(tab)) libraryState.tab = tab;
  if (state.page === 'assets') {
    projectStore.sidebarOpenHome = true;
    render();
    return;
  }
  guardRunningTask('查看 My Assets 资产库', () => {
    syncActiveProjectToStore();
    persistProjectStore();
    stop();
    stopAudio();
    closePopover();
    projectStore.sidebarOpenWorkspace = false;
    state.page = 'assets';
    render();
  });
}

function collectGeneratedAssets() {
  const seen = new Set();
  const rows = [];
  for (const proj of (projectStore.projects || [])) {
    for (const a of (proj.assets || [])) {
      if (a.origin !== 'generated') continue;
      const key = `${proj.id}::${a.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const cover = a.poster || (a.url && !a.url.startsWith('blob:') ? a.url : (a.image ? `./assets/${a.image}.jpg` : ''));
      rows.push({
        key,
        assetId: a.id,
        projectId: proj.id,
        projectName: proj.name,
        name: a.name,
        file: a.file,
        kind: a.kind,
        model: a.model || (a.kind === 'project' ? 'Omni Agent' : ''),
        duration: a.duration,
        cover,
        updatedAt: a.updatedAt || proj.updatedAt || 0,
        favorite: libraryState.favoriteAssetIds.has(key)
      });
    }
  }
  return rows;
}

function libraryElementsGridMarkup() {
  const q = libraryState.query.trim().toLowerCase();
  let items = [...libraryState.elements];
  if (libraryState.elementCategory !== 'All') {
    items = items.filter(el => el.category === libraryState.elementCategory);
  }
  if (libraryState.favoritesOnly) {
    items = items.filter(el => el.favorite);
  }
  if (q) {
    items = items.filter(el =>
      el.name.toLowerCase().includes(q)
      || el.category.toLowerCase().includes(q)
      || (el.description || '').toLowerCase().includes(q)
    );
  }
  items.sort(libraryState.sort === 'name'
    ? (a, b) => a.name.localeCompare(b.name)
    : (a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const createCard = !q ? `<button type="button" class="library-create-card" data-action="create-library-element" aria-label="Create new element">
    <span class="library-create-box"><span class="library-create-plus">${icon('plus')}</span></span>
    <span class="library-card-title">Create new</span>
  </button>` : '';

  const cards = items.map(el => `<article class="library-item-card ${libraryState.layout === 'list' ? 'is-list' : ''}">
    <div class="library-item-media" data-use-element="${esc(el.id)}" role="button" tabindex="0" title="在新项目中使用 ${esc(el.name)}">
      <img src="${esc(el.cover)}" alt="${esc(el.name)}" loading="lazy">
      <span class="library-item-badge">${esc(el.category)}</span>
      <button type="button" class="library-fav-btn ${el.favorite ? 'is-fav' : ''}" data-toggle-element-fav="${esc(el.id)}"
        title="${el.favorite ? '取消收藏' : '收藏元素'}" aria-label="${el.favorite ? '取消收藏' : '收藏'} ${esc(el.name)}">${icon('star')}</button>
      <div class="library-item-hover-bar">
        <button type="button" class="library-use-btn" data-use-element="${esc(el.id)}">Use in project</button>
        ${el.custom ? `<button type="button" class="library-del-btn" data-delete-element="${esc(el.id)}" title="删除元素" aria-label="删除 ${esc(el.name)}">${icon('trash')}</button>` : ''}
      </div>
    </div>
    <div class="library-item-meta">
      <strong title="${esc(el.name)}">${esc(el.name)}</strong>
      <small>${esc(el.category)}${libraryState.layout === 'list' && el.description ? ` · ${esc(el.description)}` : ''}</small>
    </div>
  </article>`).join('');

  if (!cards && (q || libraryState.favoritesOnly)) {
    return `${createCard}<div class="library-empty-state">没有找到匹配的元素</div>`;
  }
  return createCard + cards;
}

function libraryGeneratedGridMarkup() {
  const q = libraryState.query.trim().toLowerCase();
  const kindMap = { Videos: 'video', Images: 'image', Audio: 'audio', Drafts: 'project' };
  let items = collectGeneratedAssets();
  if (libraryState.generatedCategory !== 'All') {
    const targetKind = kindMap[libraryState.generatedCategory];
    items = items.filter(item => item.kind === targetKind);
  }
  if (libraryState.favoritesOnly) {
    items = items.filter(item => item.favorite);
  }
  if (q) {
    items = items.filter(item =>
      item.name.toLowerCase().includes(q)
      || item.projectName.toLowerCase().includes(q)
      || (item.model || '').toLowerCase().includes(q)
    );
  }
  items.sort(libraryState.sort === 'name'
    ? (a, b) => a.name.localeCompare(b.name)
    : (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  if (!items.length) {
    return `<div class="library-empty-state">暂无匹配的生成资产</div>`;
  }

  return items.map(item => `<article class="library-item-card ${libraryState.layout === 'list' ? 'is-list' : ''}">
    <div class="library-item-media" data-open-library-asset="${esc(item.key)}" role="button" tabindex="0" title="在项目「${esc(item.projectName)}」中打开">
      ${item.cover
        ? `<img src="${esc(item.cover)}" alt="${esc(item.name)}" loading="lazy">`
        : `<div class="library-item-fallback">${assetTypeIcon(item.kind)}</div>`}
      <span class="library-item-badge">${esc(item.kind === 'project' ? 'Draft' : item.kind)}${item.duration ? ` · ${item.duration}s` : ''}</span>
      <button type="button" class="library-fav-btn ${item.favorite ? 'is-fav' : ''}" data-toggle-asset-fav="${esc(item.key)}"
        title="${item.favorite ? '取消收藏' : '收藏资产'}" aria-label="${item.favorite ? '取消收藏' : '收藏'} ${esc(item.name)}">${icon('star')}</button>
      <div class="library-item-hover-bar">
        <button type="button" class="library-use-btn" data-open-library-asset="${esc(item.key)}">Open in project</button>
      </div>
    </div>
    <div class="library-item-meta">
      <strong title="${esc(item.name)}">${esc(item.name)}</strong>
      <small>${esc(item.projectName)}${item.model ? ` · ${esc(item.model)}` : ''}</small>
    </div>
  </article>`).join('');
}

function assetsLibraryPageMarkup() {
  const isElements = libraryState.tab === 'elements';
  const categories = isElements ? ELEMENT_CATEGORIES : GENERATED_CATEGORIES;
  const activeCat = isElements ? libraryState.elementCategory : libraryState.generatedCategory;

  return `<main class="library-page" aria-label="Library 资产库">
    <div class="library-page-inner">
      <header class="library-page-head">
        <h1>Library</h1>
        <nav class="library-tabs-bar" role="tablist" aria-label="资产库分类">
          <button type="button" role="tab" aria-selected="${!isElements}" class="library-tab-btn ${!isElements ? 'active' : ''}" data-lib-tab="generated">Generated assets</button>
          <button type="button" role="tab" aria-selected="${isElements}" class="library-tab-btn ${isElements ? 'active' : ''}" data-lib-tab="elements">Elements</button>
        </nav>
      </header>

      <div class="library-toolbar">
        <div class="library-filter-pills" role="group" aria-label="类别筛选">
          ${categories.map(cat => `<button type="button" class="library-pill ${activeCat === cat ? 'active' : ''}" data-lib-cat="${esc(cat)}">${esc(cat)}</button>`).join('')}
        </div>
        <div class="library-tool-actions">
          ${libraryState.searchOpen
            ? `<label class="library-inline-search">${icon('search')}<input id="library-search-input" type="search" value="${esc(libraryState.query)}" placeholder="Search…" autocomplete="off"><button type="button" data-lib-search-close aria-label="关闭搜索">${icon('close')}</button></label>`
            : `<button type="button" class="library-tool-btn icon-only" data-lib-search-open title="搜索" aria-label="搜索">${icon('search')}</button>`}
          <button type="button" class="library-tool-btn ${libraryState.favoritesOnly ? 'active' : ''}" data-lib-favorites aria-pressed="${libraryState.favoritesOnly}" title="仅看收藏">
            ${icon('star')}<span>Favorites</span>
          </button>
          <button type="button" class="library-tool-btn" data-lib-layout title="切换网格 / 列表视图">
            ${icon(libraryState.layout === 'grid' ? 'grid' : 'chapters')}<span>${libraryState.layout === 'grid' ? 'Grid' : 'List'}</span>${icon('chevron', 'lib-caret')}
          </button>
          <button type="button" class="library-tool-btn" data-lib-sort title="切换排序方式">
            ${icon('sort')}<span>${libraryState.sort === 'recent' ? 'Sort' : 'A–Z'}</span>${icon('chevron', 'lib-caret')}
          </button>
          <button type="button" class="library-tool-btn icon-only" data-action="refresh-library" title="刷新同步" aria-label="刷新同步">
            ${icon('history')}
          </button>
        </div>
      </div>

      <div class="library-notice-banner">
        <span class="library-notice-icon" aria-hidden="true">${icon('sparkles')}</span>
        <span>${isElements
          ? 'Create once, reuse anytime! Your elements sync across CapCut web and desktop.'
          : 'All AI-generated videos, images, audio, and drafts across your projects appear here for one-click reuse.'}</span>
      </div>

      <section class="library-items-grid ${libraryState.layout === 'list' ? 'is-list-layout' : ''}" id="library-items-grid">
        ${isElements ? libraryElementsGridMarkup() : libraryGeneratedGridMarkup()}
      </section>
    </div>
  </main>`;
}

function openCreateElementModal() {
  const defaultCat = libraryState.elementCategory !== 'All' ? libraryState.elementCategory : 'Characters';
  modal(`<h2>Create new element</h2>
    <p>Create once, reuse anytime across your Omni Agent projects.</p>
    <form id="create-element-form">
      <label for="element-name-input">Element name</label>
      <input id="element-name-input" type="text" placeholder="e.g. Cyberpunk Detective / Minimalist Studio" maxlength="40" required autocomplete="off">
      <label for="element-category-select">Category</label>
      <select id="element-category-select">
        ${ELEMENT_CATEGORIES.filter(c => c !== 'All').map(c => `<option value="${esc(c)}" ${c === defaultCat ? 'selected' : ''}>${esc(c)}</option>`).join('')}
      </select>
      <label for="element-cover-select">Reference image</label>
      <select id="element-cover-select">
        ${ELEMENT_COVER_PRESETS.map(p => `<option value="${esc(p.src)}">${esc(p.label)}</option>`).join('')}
      </select>
      <label for="element-desc-input">Description (optional)</label>
      <textarea id="element-desc-input" placeholder="Visual traits, lighting, or consistency notes…" maxlength="180"></textarea>
      <div class="modal-actions">
        <button type="button" data-action="close-modal">Cancel</button>
        <button type="submit" class="primary">Create element</button>
      </div>
    </form>`);
}

function useLibraryElementInProject(elementId) {
  const el = libraryState.elements.find(item => item.id === elementId);
  if (!el) return;
  startNewProject();
  const promptText = `使用我的元素「${el.name}」（${el.category}）创作一段新视频：`;
  state.prompt = promptText;
  const input = $('#home-prompt');
  if (input) {
    input.value = promptText;
    input.focus({ preventScroll: true });
  }
  toast(`已带入元素「${el.name}」到新项目`);
}

function openLibraryAssetInProject(key) {
  const [projectId, assetId] = key.split('::');
  const proj = projectStore.projects.find(p => p.id === projectId);
  if (!proj) return;
  loadProjectIntoState(proj, { openWorkspace: true, targetView: 'preview' });
  if (proj.assets.some(a => a.id === assetId)) {
    selectProductAsset(assetId, false);
  }
  render();
  toast(`已在项目「${proj.name}」中打开资产`);
}

initLibraryState();

document.addEventListener('click', e => {
  const tab = e.target.closest('[data-lib-tab]');
  if (tab) {
    libraryState.tab = tab.dataset.libTab;
    render();
    return;
  }
  const cat = e.target.closest('[data-lib-cat]');
  if (cat) {
    if (libraryState.tab === 'elements') libraryState.elementCategory = cat.dataset.libCat;
    else libraryState.generatedCategory = cat.dataset.libCat;
    render();
    return;
  }
  if (e.target.closest('[data-lib-search-open]')) {
    libraryState.searchOpen = true;
    render();
    $('#library-search-input')?.focus({ preventScroll: true });
    return;
  }
  if (e.target.closest('[data-lib-search-close]')) {
    libraryState.searchOpen = false;
    libraryState.query = '';
    render();
    return;
  }
  if (e.target.closest('[data-lib-favorites]')) {
    libraryState.favoritesOnly = !libraryState.favoritesOnly;
    render();
    return;
  }
  if (e.target.closest('[data-lib-layout]')) {
    libraryState.layout = libraryState.layout === 'grid' ? 'list' : 'grid';
    render();
    return;
  }
  if (e.target.closest('[data-lib-sort]')) {
    libraryState.sort = libraryState.sort === 'recent' ? 'name' : 'recent';
    toast(libraryState.sort === 'recent' ? '已按最近更新排序' : '已按名称 A–Z 排序');
    render();
    return;
  }
  const favEl = e.target.closest('[data-toggle-element-fav]');
  if (favEl) {
    e.stopPropagation();
    const el = libraryState.elements.find(item => item.id === favEl.dataset.toggleElementFav);
    if (el) {
      el.favorite = !el.favorite;
      persistLibraryState();
      render();
    }
    return;
  }
  const favAsset = e.target.closest('[data-toggle-asset-fav]');
  if (favAsset) {
    e.stopPropagation();
    const key = favAsset.dataset.toggleAssetFav;
    if (libraryState.favoriteAssetIds.has(key)) libraryState.favoriteAssetIds.delete(key);
    else libraryState.favoriteAssetIds.add(key);
    persistLibraryState();
    render();
    return;
  }
  const delEl = e.target.closest('[data-delete-element]');
  if (delEl) {
    e.stopPropagation();
    const id = delEl.dataset.deleteElement;
    libraryState.elements = libraryState.elements.filter(item => item.id !== id);
    persistLibraryState();
    render();
    toast('已删除自定义元素');
    return;
  }
  const useEl = e.target.closest('[data-use-element]');
  if (useEl) {
    useLibraryElementInProject(useEl.dataset.useElement);
    return;
  }
  const openAssetBtn = e.target.closest('[data-open-library-asset]');
  if (openAssetBtn) {
    openLibraryAssetInProject(openAssetBtn.dataset.openLibraryAsset);
    return;
  }
});

document.addEventListener('input', e => {
  if (e.target.id === 'library-search-input') {
    libraryState.query = e.target.value;
    const grid = $('#library-items-grid');
    if (grid) {
      grid.innerHTML = libraryState.tab === 'elements'
        ? libraryElementsGridMarkup()
        : libraryGeneratedGridMarkup();
    }
  }
});

document.addEventListener('submit', e => {
  if (e.target.id === 'create-element-form') {
    e.preventDefault();
    const name = $('#element-name-input')?.value.trim();
    const category = $('#element-category-select')?.value || 'Characters';
    const cover = $('#element-cover-select')?.value || './assets/cat.jpg';
    const description = $('#element-desc-input')?.value.trim() || '';
    if (!name) return;
    libraryState.elements.unshift({
      id: makeId('elem'),
      name,
      category,
      cover,
      description,
      favorite: false,
      custom: true,
      createdAt: Date.now()
    });
    libraryState.tab = 'elements';
    if (libraryState.elementCategory !== 'All' && libraryState.elementCategory !== category) {
      libraryState.elementCategory = 'All';
    }
    persistLibraryState();
    closeModal();
    render();
    toast(`已创建元素「${name}」`);
  }
});
