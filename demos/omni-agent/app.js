/* Omni Agent interaction prototype. No remote generation or uploads are performed. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
 quickEdit:'<path d="M11 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6" stroke-dasharray="1.15 3"/><path d="m12 12 9.4 4.2-4.5 1.1-1.3 4.5L12 12Z"/>',
 launcherHome:'<path d="M3 10 12 3l9 7v10h-6v-6H9v6H3z"/>',
 launcherCloud:'<path d="M7 18h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.7 1A3.5 3.5 0 0 0 7 18z"/>',
 launcherSend:'<path d="m3 11 18-8-5 18-5-7-8-3zm8 3 10-11"/>',
 omni:'<ellipse cx="12" cy="12" rx="9" ry="4"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="m5 5 2 2m10 10 2 2"/>',
 scissors:'<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="m8.2 15.8 11-13M4.8 2.8l11 13M12 11l-2 2"/>',
 canvas:'<path d="M5 3v18M19 3v18M3 5h18M3 19h18M18 2v4M16 4h4"/>',
 preview:'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M12 8v8m-4-4h8"/>',
 studio:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 5v15m8-15v15M4 10h16M15 2v6m-3-3h6"/>',
 plus:'<path d="M12 4v16M4 12h16"/>', chevron:'<path d="m7 10 5 5 5-5"/>',right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',
 stopSquare:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
 up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',minus:'<path d="M5 12h14"/>',
 down:'<path d="M12 3v18m-7-7 7 7 7-7"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-3 0h6"/>',
 hand:'<path d="M8 12V5a1.5 1.5 0 0 1 3 0v7-9a1.5 1.5 0 0 1 3 0v9-7a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8a8 8 0 0 1-14 5L2 14a1.7 1.7 0 0 1 2.5-2L8 15"/>',
 export:'<path d="M12 16V2m-5 5 5-5 5 5M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/>',
 folder:'<path d="M20 11V7a2 2 0 0 0-2-2h-6l-2-3H4a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h8M2 9h18m-2 6v8m-4-4h8"/>',
 assetFolder:'<path d="M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 folderOpen:'<path d="M3 7V4h7l3 3h8v4M3 7v13h16l3-10H7l-4 10"/>',
 play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 assets:'<rect x="3" y="6" width="15" height="15" rx="2.5"/><path d="M7 3h12a2 2 0 0 1 2 2v12M3 17l5-5 4 4 2-2 4 4"/><circle cx="13.5" cy="10.5" r="1"/>',
 chapters:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
 closeRight:'<path d="M3 12h13m-5-5 5 5-5 5M21 3v18"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4" rx=".5"/><path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/>',
 chat:'<path d="M19 17H9l-5 4v-4a2 2 0 0 1-1-1.7V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2ZM12 7v6m-3-3h6"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 4H5a1 1 0 0 0-1 1v11"/>',
 doc:'<path d="M14 2H5v20h14V7zM14 2v6h5M8 12h8M8 16h8"/>',
 video:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
 audio:'<path d="M3 10v4m4-7v10m5-15v20m5-17v14m4-10v6"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="16" cy="8" r="1"/><path d="m3 17 6-6 12 9"/>',
 book:'<path d="M12 5c-3-3-7-3-10-1v16c4-2 7-2 10 1 3-3 6-3 10-1V4c-3-2-7-2-10 1zm0 0v16"/>',
 bot:'<rect x="3" y="6" width="18" height="16" rx="3"/><path d="M12 2v4M1 12v5m22-5v5M8 12v3m8-3v3"/>',
 undo:'<path d="m8 4-5 5 5 5M3 9h12a6 6 0 0 1 0 12h-3"/>', redo:'<path d="m16 4 5 5-5 5m5-5H9a6 6 0 0 0 0 12h3"/>',
 sort:'<path d="M3 5h10M3 10h7M3 15h5m9-12v18m-4-4 4 4 4-4"/>',
 filter:'<path d="M2 3h20l-8 9v7l-4 3V12zM17 15h5m-5 4h3"/>',
 panel:'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M8 3v18"/>',
 zoomIn:'<circle cx="10" cy="10" r="7"/><path d="m16 16 6 6M10 7v6m-3-3h6"/>',
 zoomOut:'<circle cx="10" cy="10" r="7"/><path d="m16 16 6 6m-9-12H7"/>',
 like:'<path d="M8 21H3V10h5m0 11h10a2 2 0 0 0 2-2l2-9H15l1-6c0-3-3-3-3-1l-5 7z"/>',
 dislike:'<g transform="translate(24 24) rotate(180)"><path d="M8 21H3V10h5m0 11h10a2 2 0 0 0 2-2l2-9H15l1-6c0-3-3-3-3-1l-5 7z"/></g>',
 turn:'<path d="M5 3v10h15m-5-5 5 5-5 5"/>',
 grip:'<circle cx="7" cy="4" r="1"/><circle cx="15" cy="4" r="1"/><circle cx="7" cy="11" r="1"/><circle cx="15" cy="11" r="1"/><circle cx="7" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
 wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
 panelClose:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16m-6-12 4 4-4 4"/>',panelOpen:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16m-4-12-4 4 4 4"/>',controls:'<rect x="4" y="3" width="16" height="7" rx="3.5"/><rect x="4" y="14" width="16" height="7" rx="3.5"/><circle cx="8" cy="6.5" r="1.3"/><circle cx="16" cy="17.5" r="1.3"/>',
 check:'<path d="m5 12 4 4L19 6"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
 text:'<path d="M4 7V3h16v4M12 3v18m-4 0h8"/>',
 star:'<path d="m12 2 3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1z"/>',
 sticker:'<path d="M21 13V4H3v17h10zm0 0h-8v8M7 8h1m7 0h1M8 12c2 2 4 2 6 0"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 5v7l5 3"/>',
 compare:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14m-3-9-2 2 2 2m6-4 2 2-2 2"/>',
 history:'<path d="M3 12a9 9 0 1 1 2.6 6.4M3 6v6h6m3-5v5l4 2"/>',
 download:'<path d="M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 8a3 3 0 0 1 6 0c0 2-3 2-3 5m0 4h.01"/>',
 lock:'<rect x="5" y="10" width="14" height="12" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 6v2"/>',
 sparkles:'<path d="m13 2 2.5 7.5L23 12l-7.5 2.5L13 22l-2.5-7.5L3 12l7.5-2.5zM4 2v4M2 4h4"/>',
 link:'<path d="m10 8 4-4a5 5 0 0 1 7 7l-4 4M7 9l-4 4a5 5 0 0 0 7 7l4-4m-6-1 8-8"/>',
 quote:'<path d="M4 6h6v6l-3 5H5l2-5H4zM14 6h6v6l-3 5h-2l2-5h-3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="miter"/>',
 fit:'<path d="M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5"/>',
 split:'<path d="M12 2v20M3 6h5v12H3zm13 0h5v12h-5z"/>',
 volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 compose:'<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.4 2.6a2.1 2.1 0 1 1 3 3L12 15l-4 1 1-4Z"/>',
 canvasFlow:'<rect x="3" y="9" width="5" height="6" rx="1.2" fill="currentColor" stroke="none"/><rect x="15" y="4" width="6" height="5" rx="1.2" fill="currentColor" stroke="none"/><rect x="15" y="15" width="6" height="5" rx="1.2" fill="currentColor" stroke="none"/><path d="M8 12h3.5V6.5H15M11.5 12v5.5H15" stroke-width="1.8"/>',
 gitBranch:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M6 8.5v7M18 8.5c0 4.5-3.5 5-12 5"/>'
};
const icon = (name, cls='') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.doc}</svg>`;
const ib = (name, action, title, extra='') => `<button class="icon-btn ${extra}" data-action="${action}" title="${esc(title)}" aria-label="${esc(title)}">${icon(name)}</button>`;
const descriptions = [
 'A quiet opening establishes the world and the visual rhythm.',
 'The camera moves closer as the environment begins to transform.',
 'Color, motion, and texture build into the central visual idea.',
 'The final shot resolves the story with a confident cinematic beat.'
];
const initialShots = ['city','canyon','leaves','ocean'].map((asset,i)=>({id:'shot-'+i,asset,name:`Shot 0${i+1}`,duration:3.75,description:descriptions[i],volume:80}));
const baseAssets = [
 {id:'project',name:'Cinematic Field Sequence',file:'Cinematic Field Sequence.project',kind:'project',image:'city',duration:15},
 {id:'treatment',name:'Creative Treatment',file:'Creative Treatment.doc',kind:'document'},
 {id:'score',name:'Atmosphere Score',file:'Atmosphere Score.wav',kind:'audio'},
 {id:'draft',name:'Draft',file:'Draft.project',kind:'project',image:'city',duration:15},
 {id:'city',name:'ByteArtist · Part 1',file:'ByteArtist · Part 1.mp4',kind:'video',image:'city',duration:3.75},
 {id:'camper',name:'Jay',file:'20250711-173240.jpeg',kind:'image',image:'camper'},
 {id:'notes',name:'Storyboard Notes',file:'Storyboard Notes.pdf',kind:'document'},
 {id:'ocean',name:'ByteArtist · Part 4',file:'ByteArtist · Part 4.mp4',kind:'video',image:'ocean',duration:3.75},
 {id:'courtyard',name:'ByteArtist · Original',file:'2026-03-09_21-38-47_ByteArtist_1.mp4',kind:'video',image:'courtyard',duration:15.07},
 {id:'waterfall',name:'Cat on the Rug',file:'20250925-164817.jpeg',kind:'image',image:'waterfall'},
 {id:'sphere',name:'November’s Chopin',file:'20250711-174149.jpeg',kind:'image',image:'sphere'},
 {id:'poster',name:'Fantasy',file:'20250711-173245.jpeg',kind:'image',image:'poster'},
 {id:'landscape',name:'Cat by the Window',file:'20250925-164821.jpeg',kind:'image',image:'landscape'},
 {id:'canyon',name:'ByteArtist · Part 2',file:'ByteArtist · Part 2.mp4',kind:'video',image:'canyon',duration:3.75},
 {id:'leaves',name:'ByteArtist · Part 3',file:'ByteArtist · Part 3.mp4',kind:'video',image:'leaves',duration:3.75}
];
const sourceAssetIds=new Set(['camper','notes','courtyard','waterfall','sphere','poster','landscape']);
baseAssets.forEach(a=>a.origin=sourceAssetIds.has(a.id)?'source':'generated');
const state = {
 page:'home',view:'preview',agent:'Omni mode',model:'自动',permission:'Ask every time',chatMode:'Auto',prompt:'',
 selected:'project',shotIndex:0,time:1,playing:false,assets:[...baseAssets],shots:structuredClone(initialShots),
 assetsOpen:false,assetsQuery:'',assetsLayout:null,chatDraft:'',messages:[],history:[],agents:[],composerChoices:{experts:[],skills:[]},attachments:[],filter:'all',sort:'recent',chatCollapsed:false,
 trackAdded:false,overlayClips:[],audioClips:[],textClips:[],libraryTab:'Media',libraryFolder:'Assets',libraryAssetPath:[],resultDetailsOpen:false,
 canvasFocusOrigin:null,canvasScale:.55,canvasX:20,canvasY:85,positions:{},fullscreen:false,minimized:false,initialGeneration:null,
 referenceContextTarget:null,liked:null,references:[],caption:'',event:null,visualEffect:'',inspectorSelected:false,undoStack:[],redoStack:[],projectVersions:{}
};
try {const saved=JSON.parse(localStorage.getItem('omni-agent-demo-v1')||'null');if(saved){state.history=Array.isArray(saved.history)?saved.history.slice(0,10):[];state.agents=Array.isArray(saved.agents)?saved.agents.filter(a=>typeof a.name==='string').slice(0,8):[];if(Array.isArray(saved.shots)&&saved.shots.length&&saved.shots.length<40&&saved.shots.every(s=>typeof s.asset==='string'&&baseAssets.some(a=>a.id===s.asset)&&s.duration>0&&s.duration<=60))state.shots=saved.shots;}}
catch{}
const img = id => {const a=state.assets.find(a=>a.id===id);if(a?.kind==='audio'||a?.kind==='document')return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="#3a3a3a"/><text x="80" y="92" text-anchor="middle" fill="#aaa" font-family="sans-serif" font-size="42">${a.kind==='audio'?'♫':'≡'}</text></svg>`);return a?.poster || a?.url || `./assets/${a?.image||id}.jpg`;};
const asset = id => state.assets.find(a=>a.id===id) || baseAssets[0];
const duration = () => state.shots.reduce((n,s)=>n+s.duration,0);
const fmt = (n,full=false) => `${full?'00:':''}${String(Math.floor(n/60)).padStart(2,'0')}:${String(Math.floor(n%60)).padStart(2,'0')}`;
const shotAt = t => {let n=0;for(let i=0;i<state.shots.length;i++){n+=state.shots[i].duration;if(t<n)return i;}return Math.max(0,state.shots.length-1);};
const shotStart = i => state.shots.slice(0,i).reduce((n,s)=>n+s.duration,0);
const currentShot = () => state.shots[shotAt(state.time)] || initialShots[0];
function markAssetUpdated(id, updatedAt = Date.now()) {
  const item = state.assets.find(asset => asset.id === id);
  if (item) item.updatedAt = updatedAt;
}
function addWorkspaceAsset(item) {
  item.updatedAt = Date.now();
  state.assets.push(item);
}
const save = (projectEdited = false) => {
  if (projectEdited) markAssetUpdated(state.activeProjectId);
  try {
    const active = state.assets.find(a => a.id === state.activeProjectId);
    if (active) active.duration = duration();
    const projects = state.assets.filter(a => a.kind === 'project');
    const assetUpdateTimes = Object.fromEntries(state.assets.filter(a => a.updatedAt).map(a => [a.id,a.updatedAt]));
    const projectSnapshots = Object.fromEntries(projects.map(a => [a.id,a === active ? state.shots : a.shots || []]));
    const projectSettings = Object.fromEntries(projects.map(a => [a.id,a === active ? currentProjectSettings() : a.projectSettings]));
    localStorage.setItem('omni-agent-demo-v1',JSON.stringify({
      history:state.history, agents:state.agents,
      shots:state.shots.filter(s => baseAssets.some(a => a.id === s.asset)),
      activeProjectId:state.activeProjectId, projectSnapshots, projectSettings,
      assetUpdateTimes, projectVersions:state.projectVersions,
      quickAssetEdits:Object.fromEntries(state.assets.filter(a=>baseAssets.some(item=>item.id===a.id)||a.id==='city-keyframe').flatMap(a=>{
        const edit={previewFilter:a.previewFilter,quickRegions:a.quickRegions,quickVolume:a.quickVolume,trim:a.trim,colorLook:a.colorLook};
        if(a.id==='treatment'&&a.documentBlocks!==PRODUCT_DOC_BLOCKS)edit.documentBlocks=a.documentBlocks;
        return Object.values(edit).some(v=>v!==undefined)?[[a.id,edit]]:[];
      }))
    }));
  } catch {}
  persistShortDrama();
  if (typeof syncActiveProjectToStore === 'function') {
    syncActiveProjectToStore();
    persistProjectStore();
  }
};
let toastTimer, playTimer, speech, audioContext, audioNodes=[],recording=false;
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2900);}
function currentProjectSettings() {
  return {
    overlayClips:state.overlayClips, audioClips:state.audioClips, textClips:state.textClips,
    event:state.event, caption:state.caption, visualEffect:state.visualEffect,
    transition:state.transition || '', colorAdjustments:state.colorAdjustments || {}
  };
}
function projectEditState() {
  return JSON.stringify({shots:state.shots,...currentProjectSettings()});
}
function snapshot(){state.undoStack.push(projectEditState());if(state.undoStack.length>30)state.undoStack.shift();state.redoStack=[];}
function undo(redo=false){const studioFrom=redo?state.redoStack:state.undoStack;if(studioFrom.at(-1)?.kind==='studio-container'){studioRestoreContainerUndo(studioFrom.pop(),redo?state.undoStack:state.redoStack);return;}if(studioFrom.at(-1)?.kind==='studio-asset'){studioRestoreAssetUndo(studioFrom.pop(),redo?state.undoStack:state.redoStack);return;}const from=redo?state.redoStack:state.undoStack,to=redo?state.undoStack:state.redoStack;if(!from.length){toast(redo?'没有可重做的操作':'没有可撤销的操作');return;}to.push(projectEditState());Object.assign(state,JSON.parse(from.pop()));state.time=Math.min(state.time,duration()-.01);save(true);render();toast(redo?'已重做':'已撤销');}
function waveform(seed=0){return `<div class="waveform" aria-label="Audio waveform">${Array.from({length:25},(_,i)=>`<i style="height:${14+Math.abs(Math.sin(i*.4+seed))*40+Math.abs(Math.cos(i*.75))*26}%"></i>`).join('')}</div>`;}
const documentText='Cinematic Field Sequence — Creative Treatment. A cinematic study of scale, light, and the spaces between the natural and the imagined. Four moments, one continuous feeling.';
function documentThumb(a){const text=esc(a?.text||documentText);return `<div class="document-preview"><div class="doc-paper">${text}</div></div>`;}
function traffic(){return `<div class="traffic"><button data-action="home" data-symbol="×" title="返回首页" aria-label="返回首页"></button><button data-action="minimize" data-symbol="−" title="最小化 / 恢复" aria-label="最小化 / 恢复"></button><button data-action="maximize" data-symbol="+" title="最大化 / 恢复" aria-label="最大化 / 恢复"></button></div>`;}
function menu(){return `<div class="menubar"><svg class="apple-mark" viewBox="0 0 20 24" aria-hidden="true"><path d="M14 4c1-1 2-2.5 1.8-4-1.4.1-3 .9-4 2-.9 1-1.7 2.5-1.5 4C12 6.1 13.1 5.1 14 4ZM17 13c0-3 2.4-4.5 2.5-4.6C18.1 6.3 16 6 15.3 6c-1.8-.2-3.5 1.1-4.4 1.1C10 7.1 8.6 6 7.1 6 5 6 3.1 7.2 2 9c-2.2 3.9-.6 9.5 1.6 12.6 1.1 1.5 2.3 3 3.9 2.9 1.6-.1 2.2-1 4.2-1 1.9 0 2.5 1 4.2.9 1.8 0 2.8-1.5 3.8-3 .8-1.1 1.4-2.3 1.8-3.6C21.4 17.8 17 16.5 17 13Z" transform="scale(.85)"/></svg><button class="brand launcher-return" type="button" data-action="launcher-home" aria-label="返回 CapCut 首页" title="返回 CapCut 首页">${icon('left')}CapCut</button>${['File','Edit','View','Item','Window','Help'].map(x=>`<button class="menu-label ${['Item','Window'].includes(x)?'optional':''}" data-menu="${x}">${x}</button>`).join('')}<button class="scheme" data-action="home">Current scheme</button><button class="scheme history" data-action="history">History schemes ${icon('chevron')}</button>${typeof schemeSwitcherHTML==='function'?schemeSwitcherHTML():''}<div class="menu-spacer"></div><div class="system">${icon('wifi')}${icon('search')}${icon('controls')}<span>Wed Apr 1</span><span>9:41 AM</span></div></div>`;}
function titlebar(){const leading=typeof titlebarLeftLeading==='function'?titlebarLeftLeading():traffic();return `<header class="titlebar">${leading}${state.page==='workspace'?`<nav class="view-switch" aria-label="工作区视图">${[['preview','preview','Preview'],['canvas','canvas','Canvas'],['timeline','scissors','Timeline']].map(([v,i,n])=>`<button class="${state.view===v?'active':''}" data-view="${v}" title="${n} (${v==='preview'?'1':v==='canvas'?'2':'3'})" aria-pressed="${state.view===v}">${icon(i)}<span>${n}</span></button>`).join('')}</nav>${typeof titlebarProjectControls==='function'?titlebarProjectControls():`<div class="titlebar-title"><span class="save-indicator"></span>${esc(dramaById(state.studioId)?.brief.title||asset(state.activeProjectId||'project').name)}</div>`}${dramaStudioReturnControl()}${state.view==='timeline'?`<div class="timeline-window-actions"><button data-action="share-project">${icon('export')}<span>Share</span></button><button class="timeline-export" data-product-action="export" data-product-id="${state.activeProjectId}">${icon('export')}<span>Export</span></button></div>`:''}`:`${typeof titlebarProjectControls==='function'?titlebarProjectControls():`<div class="titlebar-title">${icon('lock')}Your creative space</div>`}`}</header>`;}
const referencePicker={open:false,tab:'all',query:'',active:0,mention:null};
function referenceTime(t){const n=Math.round(t*10)/10;return fmt(n)+(n%1?'.'+Math.round((n%1)*10):'');}
function referenceKind(ref){return ref.target==='shot'?'分镜':ref.target==='range'?'时间范围':ref.assetKind==='project'?'项目':'素材';}
function referenceIcon(ref){return ref.target==='region'?'quickEdit':ref.target==='quote'?'quote':ref.target==='range'?'clock':ref.target==='shot'?'video':({image:'image',video:'video',audio:'audio',document:'doc',project:'scissors'}[ref.assetKind]||'doc');}
function draftReferencesHTML(){return referenceDraftCards();}
function syncDraftReferences(){const el=$('#draft-references');if(el)el.innerHTML=draftReferencesHTML();updateReferenceSend();}
function messageReferencesHTML(refs,messageIndex,options){return referenceSentCards(refs,messageIndex,options);}
function captureAssetReference(id){const a=state.assets.find(a=>a.id===id);if(!a)return null;return {id:'ref-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),target:'asset',targetId:id,assetId:id,assetKind:a.kind,projectId:a.kind==='project'?a.id:undefined,label:a.name,filename:a.file,previewUrl:img(id),role:'reference'};}
function captureShotReference(id){const i=state.shots.findIndex(s=>s.id===id);if(i<0)return null;const shot=state.shots[i];return {id:'ref-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),target:'shot',targetId:id,projectId:state.activeProjectId,assetId:shot.asset,assetKind:'video',label:`${shot.name} · ${referenceTime(shotStart(i))}–${referenceTime(shotStart(i)+shot.duration)}`,name:shot.name,from:shotStart(i),to:shotStart(i)+shot.duration,previewUrl:img(shot.asset),role:'edit'};}
function addDraftReference(ref, {consumeMention = true} = {}) {
  if (!ref) return;
  const existing = state.references.find(item => item.id === ref.id || (!item.quick && !ref.quick && ref.target !== 'quote'
    && item.target === ref.target && item.targetId === ref.targetId && item.from === ref.from && item.to === ref.to));
  if (!existing) state.references.push(ref);
  else Object.assign(existing,ref,{id:existing.id});

  const input = $('#chat-prompt');
  if (input && consumeMention && referencePicker.mention) {
    const {start, end} = referencePicker.mention;
    input.setRangeText('', start, end, 'end');
    state.chatDraft = input.value;
  }
  closeReferencePicker();
  const wasCollapsed = state.chatCollapsed;
  state.chatCollapsed = false;
  if (!input || wasCollapsed) render();
  else syncDraftReferences();
  $('#chat-prompt')?.focus({preventScroll:true});
}
function referenceSelectedAsset(){addDraftReference(captureAssetReference(state.selected));if(state.assetsOpen){state.assetsOpen=false;syncAssetsPanel();}}
function referenceOptions(){const groups=[],q=referencePicker.query.trim().toLowerCase(),matches=(...values)=>!q||values.join(' ').toLowerCase().includes(q);if(referencePicker.tab==='all'||referencePicker.tab==='shots'){groups.push({label:'分镜 · 添加为参考',options:state.shots.map((s,i)=>({key:'shot:'+s.id,icon:'video',label:s.name,detail:`${referenceTime(shotStart(i))}–${referenceTime(shotStart(i)+s.duration)} · ${asset(s.asset).name}`,keywords:s.description+' 分镜 '+(i+1)})).filter(o=>matches(o.label,o.detail,o.keywords))});}if(referencePicker.tab==='all'||referencePicker.tab==='assets'){for(const origin of ['source','generated'])groups.push({label:origin==='source'?'Source 来源素材 · 默认作为参考':'Generated 生成素材 · 默认作为参考',options:state.assets.filter(a=>(a.origin||'generated')===origin).map(a=>({key:'asset:'+a.id,icon:({image:'image',video:'video',audio:'audio',document:'doc',project:'scissors'}[a.kind]),label:a.name,detail:a.file})).filter(o=>matches(o.label,o.detail))});}return groups.filter(g=>g.options.length);}
function referenceOptionsHTML(){let index=0;const groups=referenceOptions();return groups.length?groups.map(g=>`<section class="reference-option-group"><h3>${esc(g.label)}</h3>${g.options.map(o=>`<button type="button" class="reference-option ${referencePicker.active===index?'active':''}" data-reference-pick="${esc(o.key)}" data-reference-index="${index++}">${icon(o.icon)}<span><strong>${esc(o.label)}</strong><small>${esc(o.detail)}</small></span>${icon('quote')}</button>`).join('')}</section>`).join(''):'<div class="reference-empty">没有找到匹配的素材或分镜</div>';}
function positionReferencePicker(){const panel=$('.reference-picker'),input=$('#chat-prompt');if(!panel||!input)return;const r=input.getBoundingClientRect();const width=Math.min(365,innerWidth-20);panel.style.width=width+'px';panel.style.maxHeight=Math.min(440,innerHeight-24)+'px';const h=panel.offsetHeight;panel.style.left=Math.max(10,Math.min(innerWidth-width-10,r.right-width))+'px';panel.style.top=Math.max(12,r.top-h-10)+'px';}
function renderReferencePicker(focusSearch=false){const root=$('#reference-root');if(!root)return;if(!referencePicker.open){root.innerHTML='';return;}const start=shotStart(state.shotIndex),end=Math.min(duration(),start+(state.shots[state.shotIndex]?.duration||4));root.innerHTML=`<section class="reference-picker" role="dialog" aria-modal="false" aria-label="Add to reference"><header><div><strong>Add to reference</strong></div>${ib('close','close-reference-picker','关闭引用选择器')}</header><label class="reference-search">${icon('search')}<input id="reference-search" value="${esc(referencePicker.query)}" placeholder="搜索素材或分镜…" aria-label="搜索引用"></label><nav class="reference-tabs" aria-label="引用类型">${[['all','全部'],['shots','分镜'],['assets','素材'],['range','时间范围']].map(([key,label])=>`<button type="button" data-reference-tab="${key}" class="${referencePicker.tab===key?'active':''}">${label}</button>`).join('')}</nav>${referencePicker.tab==='range'?`<div class="reference-range"><p>引用当前项目的一段时间，作为本条消息的参考。</p><div><label>开始（秒）<input id="reference-from" type="number" min="0" max="${duration()}" step=".1" value="${start}"></label><label>结束（秒）<input id="reference-to" type="number" min="0" max="${duration()}" step=".1" value="${end}"></label></div><button type="button" data-action="add-range-reference">添加时间范围</button></div>`:`<div class="reference-options">${referenceOptionsHTML()}</div>`}<footer><span>↑ ↓ 选择 · Enter 添加 · Esc 关闭</span><span>仅用于本条消息</span></footer></section>`;positionReferencePicker();if(focusSearch)$('#reference-search')?.focus();}
function openReferencePicker(){referencePicker.open=true;referencePicker.tab='all';referencePicker.query='';referencePicker.active=0;referencePicker.mention=null;closePopover();renderReferencePicker(true);}
function closeReferencePicker(){referencePicker.open=false;referencePicker.mention=null;const root=$('#reference-root');if(root)root.innerHTML='';}
function updateMentionPicker(input){const caret=input.selectionStart??input.value.length,match=input.value.slice(0,caret).match(/(?:^|\s)@([^@\n]*)$/);if(!match){if(referencePicker.open&&referencePicker.mention)closeReferencePicker();return;}const start=caret-match[1].length-1;referencePicker.open=true;referencePicker.tab='all';referencePicker.query=match[1];referencePicker.active=0;referencePicker.mention={start,end:caret};renderReferencePicker(false);}
function chooseReference(key) {
  const [kind, id] = key.split(':', 2);
  const ref = kind === 'shot' ? captureShotReference(id)
    : kind === 'asset' ? captureAssetReference(id) : null;
  if (!ref) return;
  ref.role='reference';
  if (referencePicker.mention) {
    const {start} = referencePicker.mention;
    const existing = state.references.find(item => item.target === ref.target && item.targetId === ref.targetId);
    addDraftReference(existing || ref);
    $('#chat-prompt')?.setSelectionRange(start, start);
    return;
  }
  addDraftReference(ref);
}
function handleReferenceKey(e){if(!referencePicker.open||!['chat-prompt','reference-search'].includes(e.target.id))return false;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeReferencePicker();$('#chat-prompt')?.focus();return true;}const count=$$('.reference-option').length;if((e.key==='ArrowDown'||e.key==='ArrowUp')&&count){e.preventDefault();referencePicker.active=(referencePicker.active+(e.key==='ArrowDown'?1:-1)+count)%count;$$('.reference-option').forEach((el,i)=>el.classList.toggle('active',i===referencePicker.active));$(`.reference-option[data-reference-index="${referencePicker.active}"]`)?.scrollIntoView({block:'nearest'});return true;}if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();const option=$(`.reference-option[data-reference-index="${referencePicker.active}"]`);if(option)chooseReference(option.dataset.referencePick);return true;}return false;}
function addRangeReference(){const from=Number($('#reference-from')?.value),to=Number($('#reference-to')?.value);if(!Number.isFinite(from)||!Number.isFinite(to)||from<0||to>duration()||to<=from){toast('请选择项目时长内有效的起止时间');return;}addDraftReference({id:'ref-'+Date.now(),target:'range',targetId:state.activeProjectId,projectId:state.activeProjectId,assetId:state.activeProjectId,assetKind:'project',from,to,label:`时间范围 · ${referenceTime(from)}–${referenceTime(to)}`,role:'reference'});}
function inspectMessageReference(messageIndex,refIndex,anchor){const ref=state.messages[messageIndex]?.references?.[refIndex];if(!ref)return;if(ref.studioId&&Number.isInteger(ref.studioShot)){const d=dramaById(ref.studioId);if(d){d.episode=ref.episode;d.detailShot=ref.studioShot;d.workspaceView='episodes';d.workspacePhase=d.phase;enterDramaStudio(d.id);}return;}if(ref.quick&&['region','clip'].includes(ref.target)){if(ref.target==='clip'&&ref.track==='text'){if(ref.nodeId)setView('canvas');else setView('timeline');return;}if(ref.target==='region'&&ref.projectId&&quickAsset(ref.projectId)){openAsset(ref.projectId);seek(ref.time);return;}if(quickAsset(ref.assetId)){openAsset(ref.assetId);if(ref.target==='region'){const media=$('.product-video');if(media) media.currentTime=ref.time;}return;}}if(ref.target==='quote'){openReferenceNote(ref,anchor);return;}if(ref.target==='shot'){if(ref.projectId&&state.assets.some(a=>a.id===ref.projectId&&a.kind==='project'))activateProductProject(asset(ref.projectId));const i=state.shots.findIndex(s=>s.id===ref.targetId);if(i<0){toast('该分镜已不在时间线中，发送时的引用记录仍保留');return;}setView('preview');selectShot(i);return;}if(ref.target==='range'){if(ref.projectId)activateProductProject(asset(ref.projectId));state.previewAssetId=state.activeProjectId;setView('preview');seek(ref.from);return;}if(state.assets.some(a=>a.id===ref.assetId)){openAsset(ref.assetId);}else toast('素材已从工作区移除，引用记录仍保留');}
function resolveReferenceTargets(refs){const edits=refs.filter(r=>r.role==='edit');if(!edits.length)return null;const ids=new Set();for(const r of edits){if(r.projectId&&r.projectId!==state.activeProjectId)continue;if(r.target==='shot'){if(state.shots.some(s=>s.id===r.targetId))ids.add(r.targetId);}else if(r.target==='asset'){for(const shot of state.shots)if(r.assetKind==='project'||shot.asset===r.assetId)ids.add(shot.id);}}return [...ids];}

function permissionControl() {
  const permissionIcon = {'Ask every time':'hand','Auto approve':'check','Plan first':'doc'}[state.permission] || 'hand';
  return `<button type="button" class="text-btn muted composer-permission" data-action="permission-menu" aria-label="${esc(state.permission)}" title="权限模式: ${esc(state.permission)}">${icon(permissionIcon,'composer-permission-'+permissionIcon)}<span>${esc(state.permission)}</span></button>`;
}

function composerControls(chat) {
  const running = chat && Boolean(currentChatRun());
  const send = running
    ? `<button type="button" class="send-btn stop-task" data-action="stop-chat-task" title="Stop task" aria-label="Stop task">${icon('stopSquare')}</button>`
    : `<button class="send-btn" ${chat?'type="submit" disabled':'type="button" data-action="generate"'} title="${chat?'发送 (Enter)':'开始创作 (Enter)'}" aria-label="${chat?'发送消息':'开始创作'}">${icon('up')}</button>`;
  return `<div class="composer-tools shared-composer-tools">
    ${ib('plus','composer-add-menu','添加素材')}
    ${mediaTrigger()}
    ${ib('mic','voice',recording?'结束语音输入':'语音输入',recording?'recording':'')}
    ${send}
  </div>`;
}

function composerMarkup(chat = false) {
  return `<div class="prompt-composer-surface ${chat?'':'home-composer'}">
    <div class="attachment-list">${attachmentHTML()}</div>
    <div class="composer-input">
      ${chat ? `<div id="draft-references" class="draft-references">${draftReferencesHTML()}</div>` : ''}
      ${composerChoiceChips()}${mediaTags()}${intentConfigMarkup()}
      <textarea id="${chat?'chat-prompt':'home-prompt'}"
        aria-label="${chat?'Chat with your creative agent':'Describe your creative idea'}"
        ${chat?'aria-description="Type @ to reference an asset"':''}
        placeholder="${chat && state.page==='workspace' ? 'Tell AI what to change — @mention assets or past projects' : 'Describe your video idea, or upload media and tell me how to edit it'}">${esc(chat?state.chatDraft:state.prompt)}</textarea>
    </div>
    ${composerControls(chat)}
  </div>
  <div class="composer-footer">${permissionControl()}</div>`;
}

const homeModes = [
  ['Omni mode','omni','Omni'],['Edit Mode','scissors','Edit'],['Generation mode','studio','Generate']
];
const omniSuggestions = [
  ['inspiration','Find Inspiration'],['video','Video from a Prompt'],
  ['edit','Make a Rough Cut'],['explainer','Explain a Topic'],['short-drama','Generate Short Drama']
];
const homeSuggestionsByMode = {
  'Edit Mode': [['edit','Make a Rough Cut'],['captions','Add Captions'],['vertical','Reframe for Social'],['pacing','Improve Pacing']],
  'Generation mode': [['video','Video from a Prompt'],['image-video','Animate an Image'],['product','Create a Product Video'],['story','Tell a Short Story'],['short-drama','Generate Short Drama']]
};
const homeSuggestionTypeByMode = new Map();
const homeSuggestionExamples = {
  'short-drama': [
    ['A midnight adventure','Create a 2-episode short drama about a curious cat who discovers a hidden kingdom.','canyon'],
    ['From a script to a series','Turn my script into a short drama with consistent characters and a cliffhanger in every episode.','leaves'],
    ['A playful mystery','Create a short mystery series about two cats and a missing crown.','ocean']
  ],
  inspiration: [
    ['Find three angles for a pet story','Suggest three different story angles for a short film about a curious cat.'],
    ['Brainstorm a product launch','Brainstorm three creative directions for a product launch and outline the story for each.'],
    ['Find a stronger opening hook','Suggest five opening hooks for a short explainer.']
  ],
  explainer: [
    ['Outline a 30-second explainer','Outline a 30-second explainer with a hook, one concrete example and a takeaway.'],
    ['Turn a process into three steps','Break a complex process into three steps that would be easy to illustrate.'],
    ['Write a clear voiceover script','Write a short voiceover script with one idea per sentence.']
  ],
  video: [
    ['A 5-second opening','Generate a 5-second opening video with a slow camera push toward a curious cat.','city'],
    ['A moonlit short','Generate a short video of a cat exploring a quiet room in blue moonlight.','canyon'],
    ['A royal portrait in motion','Generate a video of a royal cat portrait coming to life with a slow camera move.','leaves'],
    ['A playful pet story','Generate a short pet story with a quiet setup and a playful reveal.','ocean']
  ],
  'image-video': [
    ['A subtle camera push','Animate my reference image with a subtle camera push and keep the subject consistent.','city'],
    ['Bring a portrait to life','Animate this portrait with a small head turn and a natural blink.','leaves']
  ],
  product: [
    ['A product reveal','Generate a short product reveal with a slow camera move and a clean end frame.','ocean'],
    ['A social teaser','Create a vertical video teaser with a close-up opening and a clear product reveal.','canyon']
  ],
  story: [
    ['A quiet discovery','Create a short story video about a curious cat discovering a moonlit room.','canyon'],
    ['A royal surprise','Create a three-shot short film that ends with a playful royal reveal.','leaves']
  ],
  edit: [
    ['Trim a rough cut','Shorten the clips and remove pauses to make a tight rough cut.','city'],
    ['Reorder the shots','Reverse the shot order to test a different opening.','ocean']
  ],
  captions: [
    ['Add readable captions','Add subtitles to the selected clip and keep each line short and readable.','city'],
    ['Add an opening title','Add an opening title: “A curious cat”.','leaves']
  ],
  vertical: [
    ['Reframe a close-up','Reframe this footage to 9:16 and keep the main subject in view.','city'],
    ['Adapt for a vertical feed','Make a vertical cut for social and keep the subject centered across shots.','ocean']
  ],
  pacing: [
    ['Tighten the intro','Shorten the opening and get to the action sooner.','canyon'],
    ['Slow down the reveal','Slow down the reveal so the final shot has time to land.','leaves']
  ]
};

function home() {
  const categories = homeSuggestionsByMode[state.agent] || omniSuggestions;
  const category = homeSuggestionTypeByMode.get(state.agent) || categories[0][0];
  const examples = homeSuggestionExamples[category];
  const cards = Boolean(examples[0][2]);
  return `<main class="home"><div class="home-inner">
    ${typeof homeProjectBannerMarkup==='function'?homeProjectBannerMarkup():''}
    <header class="hero">
      <h1><em>Omni</em> Agent</h1>
      <div class="home-task-switch" role="group" aria-label="创作模式">
        ${homeModes.map(([mode,glyph,label])=>`<button type="button" class="home-task-option" data-agent="${mode}" aria-pressed="${state.agent===mode}">
          ${icon(glyph)}<span>${label}</span>
        </button>`).join('')}
      </div>
    </header>
    <section class="home-create" aria-label="创作输入">
      <div class="home-quick-prompts" aria-label="创作类型">
        ${category==='short-drama'?studioHomeResume():''}${categories.map(([type,label])=>`<button type="button" class="prompt-chip" data-home-suggestion-type="${type}" aria-pressed="${category===type}">${esc(label)}</button>`).join('')}
      </div>
      <div class="composer-shell home-composer-shell">${composerMarkup()}</div>
    </section>
    <div class="home-examples ${cards?'home-example-cards':''}" aria-label="创作示例">
      ${examples.map(([label,prompt,cover])=>`<button type="button" data-prompt="${esc(prompt)}" title="${esc(label)}">
        ${cover?`<img src="./assets/${cover}.jpg" alt="" width="320" height="180">`:''}
        <span>${esc(label)}</span>${cover?'':'<span aria-hidden="true">↗</span>'}
      </button>`).join('')}
    </div>
  </div></main>`;
}
function attachmentHTML(){return state.attachments.map(a=>`<div class="attachment">${icon(a.kind==='image'?'image':'doc')}<span>${esc(a.name)}</span><button data-remove-attachment="${esc(a.id)}" aria-label="移除 ${esc(a.name)}">${icon('close')}</button></div>`).join('');}
function assetHTML(a){return `<button aria-label="${esc(a.name)}" class="asset-item ${state.selected===a.id?'selected':''}" data-asset="${esc(a.id)}" draggable="true" title="${esc(a.file)} · 双击预览"><div class="asset-thumb">${a.kind==='audio'?waveform():a.kind==='document'?documentThumb(a):`<img src="${esc(img(a.id))}" alt="${esc(a.name)}" loading="lazy" style="filter:${esc(a.previewFilter||'none')}">`}<span class="asset-kind">${assetTypeIcon(a.kind)}${a.kind==='video'?`${a.duration||4}s`:['project','document','audio'].includes(a.kind)?a.kind:''}</span></div><div class="asset-name">${esc(a.name)}</div></button>`;}
function filteredAssets(filter=state.filter) {
  return currentWorkspaceAssets().filter(a => filter === 'all' || a.kind === filter)
    .sort(state.sort === 'name'
      ? (a, b) => a.name.localeCompare(b.name)
      : (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

const assetsLayout = () => state.assetsLayout ?? (state.view === 'timeline' ? 'grid' : 'list');

function assetsToolbar() {
  const isGrid = assetsLayout() === 'grid';
  return `<div class="assets-toolbar" role="group" aria-label="素材工具">
    ${ib('plus','assets-import','上传文件')}
    ${ib(isGrid ? 'grid' : 'chapters','toggle-asset-layout',isGrid ? '切换到列表视图' : '切换到宫格视图')}
    ${ib('sort','sort-menu','排序')}
    ${ib('filter','filter-menu','筛选素材',state.filter === 'all' ? '' : 'assets-filter-active')}
  </div>`;
}

function applyAssetsDisplay(key, value) {
  state[key] = value;
  const timeline = $('.library-assets');
  if (timeline) timeline.outerHTML = libraryMediaGrid();
  const panel = $('#workspace-assets-panel');
  if (panel) {
    $('.assets-toolbar', panel).outerHTML = assetsToolbar();
    $('.floating-assets-content', panel).innerHTML = floatingAssetsList();
  }
  const action = {assetsLayout:'toggle-asset-layout',sort:'sort-menu',filter:'filter-menu'}[key];
  $(`.assets-toolbar [data-action="${action}"]`)?.focus({preventScroll:true});
}
function actionButtons(){return productActionButtons(productAsset());}
function previewArt(){const s=currentShot();return `<div class="preview-art ${state.playing?'playing':''}" data-action="play" title="点击播放 / 暂停"><img class="preview-image" src="${esc(img(s.asset))}" alt="${esc(asset(s.asset).name)}" style="filter:${esc(effectCSS())}"><span class="play-overlay">${icon(state.playing?'pause':'play')}</span>${state.event?`<div class="event-detail"><strong>${esc(state.event.title)}</strong>${esc(state.event.date)}<br>${esc(state.event.ticket)}</div>`:''}${(s.caption||state.caption)?`<div class="event-detail shot-caption">${esc(s.caption||state.caption)}</div>`:''}</div>`;}
function effectCSS(shot=currentShot(), draft=state){const base= {Cinematic:'contrast(1.12) saturate(.8)',Warm:'sepia(.25) saturate(1.2)',Monochrome:'grayscale(1)',Dreamy:'saturate(.75) brightness(1.15)'}[shot?.effect||draft.visualEffect]||(shot?.effect||draft.visualEffect?quickFilter(shot?.effect||draft.visualEffect):'');const a=draft.colorAdjustments||{};return `${base} brightness(${a.brightness||1}) contrast(${a.contrast||1}) saturate(${a.saturate||1})`.trim();}
function previewTimeline(){return `<section class="preview-timeline"><div class="playback">${ib(state.playing?'pause':'play','play','播放 / 暂停 (Space)')}<div class="time-display">${fmt(state.time)} <span>/ ${fmt(duration())}</span></div><input class="progress-range" type="range" aria-label="播放进度" min="0" max="${duration()}" step=".05" value="${state.time}" style="--progress:${state.time/duration()*100}%"><span class="zoom-icon">${icon('zoomOut')}</span><input class="zoom-range" type="range" aria-label="时间线缩放" min="1" max="3" value="1" step=".1"><span class="zoom-icon">${icon('zoomIn')}</span></div><div class="simple-ruler">${Array.from({length:9},(_,i)=>`<span>${fmt(duration()*i/8)}</span>`).join('')}</div><div class="simple-clips">${state.shots.map((s,i)=>`<button class="simple-clip ${state.shotIndex===i?'selected':''}" style="background-image:url('${esc(img(s.asset))}');flex:${s.duration}" data-seek-shot="${i}" draggable="true" title="${esc(s.name)} · ${s.duration}s"></button>`).join('')}<div class="playhead" style="left:${state.time/duration()*100}%"></div></div></section>`;}
function assetListRow(a, {floating = false} = {}) {
  const ext = a.file.split('.').at(-1).toUpperCase();
  const studio=a.dramaId&&studioAssetInfo(a);
  const source = a.origin === 'source' ? (a.id.startsWith('upload-') ? '本地导入' : '参考素材') : 'Omni Agent';
  return `<div class="asset-list-wrap">
    <button class="asset-item asset-list-row ${floating?'floating-asset-row ':''}${state.selected===a.id?'selected':''}"
      data-asset="${esc(a.id)}" draggable="true" aria-label="${esc(a.name)}" title="${esc(a.file)}">
      <span class="floating-asset-thumb" data-asset-kind="${a.kind}">${['audio','document'].includes(a.kind)?assetTypeIcon(a.kind):`<img draggable="false" src="${esc(img(a.id))}" alt=""><i class="asset-thumb-badge">${assetTypeIcon(a.kind)}</i>`}</span>
      <span class="floating-asset-copy"><strong>${esc(studio&&studio.category!=='script'?studio.label:a.file)}</strong><small>${studio&&studio.category!=='script'?esc(studio.detail):`${esc(ext)}${a.duration?` · ${a.duration}s`:''} · ${source}`}</small></span>
    </button>
    ${floating ? `<button type="button" class="asset-row-preview" data-open-asset="${esc(a.id)}"
      title="预览 ${esc(a.name)}" aria-label="预览 ${esc(a.name)}">${icon('preview')}</button>`
      : timelineAssetControls(a)}
    ${addAssetToChatButton(a, 'asset-row-reference')}${floating&&studio?.category!=='script'&&studio?'':dramaAssetLocationControl(a)}
  </div>`;
}
const expandedAssetFolders = new Set();

function workspaceAssetFolderPath(asset) {
  const directories = (asset.relativePath || '').split('/').slice(0, -1).filter(Boolean);
  return directories.map((name, index) => ({
    name,
    id: JSON.stringify([asset.folderImportId || '', ...directories.slice(0, index + 1)])
  }));
}

function workspaceAssetEntries(assets,{studioStructure=false}={}) {
  const root = {entries: [], folders: new Map()};
  for (const asset of assets) {
    let parent = root;
    for (const {id, name} of workspaceAssetFolderPath(asset)) {
      if (!parent.folders.has(id)) {
        const folder = {id, name, entries: [], folders: new Map(), count: 0};
        parent.folders.set(id, folder);
        parent.entries.push({folder});
      }
      parent = parent.folders.get(id);
      parent.count++;
    }
    parent.entries.push({asset});
  }
  if(studioStructure){
    const d=dramaById(state.studioId)||projectDramaStudio();
    if(d){
      const names=['Characters','Scenes',...(d.scripts||[]).map((s,i)=>'Episode '+(i+1))];
      for(const name of names){
        let parent=root;
        for(const {id,name:label}of studioFolderPath(d,['Short Drama Studio',name])){
          if(!parent.folders.has(id)){const folder={id,name:label,entries:[],folders:new Map(),count:0};parent.folders.set(id,folder);parent.entries.push({folder});}
          parent=parent.folders.get(id);
        }
      }
    }
  }
  const order=['Characters','Scenes'];
  function orderStudio(folder){
    if(folder.id?.includes('short-drama-studios'))folder.entries.sort((a,b)=>{
      if(a.folder&&b.folder){const x=order.indexOf(a.folder.name),y=order.indexOf(b.folder.name);return (x<0?(a.folder.name.startsWith('Episode ')?2:3):x)-(y<0?(b.folder.name.startsWith('Episode ')?2:3):y)||a.folder.name.localeCompare(b.folder.name,undefined,{numeric:true});}
      if(a.asset&&b.asset)return (a.asset.version||1)-(b.asset.version||1);
      return a.folder?-1:1;
    });
    folder.entries.forEach(e=>{if(e.folder)orderStudio(e.folder);});
  }
  orderStudio(root);
  return root.entries;
}

function workspaceAssetRow(entry, searching, depth = 0) {
  if (entry.asset) return assetListRow(entry.asset, {floating:true});
  const {folder} = entry;
  const open = searching || expandedAssetFolders.has(folder.id);
  return `<div class="asset-folder" style="--folder-indent:${Math.min(depth * 12, 72)}px">
    <button type="button" class="asset-folder-row" data-asset-folder="${esc(folder.id)}" aria-expanded="${open}" title="${esc(folder.name)}">
      ${icon('chevron', 'asset-folder-chevron')}${assetTypeIcon('folder',open?'folderOpen':'assetFolder','asset-folder-icon')}
      <span>${esc(folder.name)}</span><small>${folder.count}</small>
    </button>
    <div class="asset-folder-files" ${open ? '' : 'hidden'}>${folder.entries.length?folder.entries.map(child => workspaceAssetRow(child, searching, depth + 1)).join(''):'<div class="assets-empty">暂无素材</div>'}</div>
  </div>`;
}

function floatingAssetsList() {
  const query = state.assetsQuery.trim().toLowerCase();
  const items = filteredAssets()
    .filter(asset => {
      const info=asset.dramaId&&studioAssetInfo(asset);
      return !query || [asset.name,asset.file,asset.relativePath,info?.label,info?.detail].some(value=>value?.toLowerCase().includes(query));
    });
  const entries = workspaceAssetEntries(items,{studioStructure:!query&&state.filter==='all'});
  return `<div class="floating-asset-list ${assetsLayout() === 'grid' ? 'floating-asset-grid' : ''}">${entries.length
    ? entries.map(entry => workspaceAssetRow(entry, !!query)).join('')
    : `<div class="assets-empty">${query || state.filter !== 'all' ? '没有找到匹配素材' : '暂无素材，点击 + 导入'}</div>`}</div>`;
}

function floatingAssetsPanel() {
  if (!state.assetsOpen || state.view === 'timeline') return '';
  return `<aside id="workspace-assets-panel" class="floating-assets" aria-label="Assets 素材摘要">
    <header class="floating-assets-header">
      <h2>Assets</h2>
      ${assetsToolbar()}
    </header>
    <div class="assets-search-row">
      <label class="assets-search">${icon('search')}<input id="assets-search" placeholder="搜索素材名称…" aria-label="搜索素材" value="${esc(state.assetsQuery)}"></label>
      ${ib('folderOpen','show-ai-library','AI 资产库')}
    </div>
    <div class="floating-assets-content">${floatingAssetsList()}</div>
  </aside>`;
}
function workspaceAssetsTrigger() {
  return `<button type="button" class="assets-trigger workspace-assets-trigger ${state.assetsOpen?'active':''}"
    data-action="toggle-assets" aria-expanded="${state.assetsOpen}" aria-controls="workspace-assets-panel"
    aria-label="Assets 素材摘要" title="打开项目素材">
    ${icon('assets')}<span>Assets</span><small>${currentWorkspaceAssets().length}</small>${icon('chevron','assets-trigger-chevron')}
  </button>`;
}

function positionAssetsPanel() {
  const panel = $('#workspace-assets-panel');
  const trigger = $('.workspace-assets-trigger');
  if (!panel || !trigger) return;
  const frame = panel.parentElement.getBoundingClientRect();
  const anchor = trigger.getBoundingClientRect();
  const top = anchor.bottom - frame.top + 7;
  const left = Math.min(anchor.left - frame.left, frame.width - panel.offsetWidth - 8);
  panel.style.top = top + 'px';
  panel.style.left = Math.max(8, left) + 'px';
  panel.style.maxHeight = Math.max(0, frame.height - top - 8) + 'px';
}

function syncAssetsPanel() {
  const trigger = $('.workspace-assets-trigger');
  if (!trigger) return;
  $('#workspace-assets-panel')?.remove();
  if (state.assetsOpen) trigger.closest('.window').insertAdjacentHTML('beforeend', floatingAssetsPanel());
  trigger.classList.toggle('active', state.assetsOpen);
  trigger.setAttribute('aria-expanded', String(state.assetsOpen));
  positionAssetsPanel();
  if(state.assetsOpen&&state.studioId){const node=$('.canvas-world .canvas-node.selected');if(node)focusCanvasNode(node);}
}

function chooseWorkspaceAsset(id) {
  if(studioRouteAsset(id,{keepLibrary:state.assetsOpen}))return;
  if(state.view==='canvas'&&state.assets.some(a=>a.id===id&&a.dramaId)){focusStudioAsset(id);return;}
  if (quickEdit.targets.length) clearQuickSelection();
  if (state.view === 'canvas') {
    const item=asset(id);
    if(item.dramaId&&item.id===item.dramaId+'-script'){showDramaProjectScript(dramaById(item.dramaId));return;}
    if(item.dramaId&&item.dramaId!==state.studioId){enterDramaStudio(item.dramaId,id);return;}
    const node = $(`.canvas-world [data-node="${CSS.escape(id)}"]`);
    if (node) {
      state.assetsOpen = false;
      syncAssetsPanel();
      focusCanvasNode(node);
      return;
    }
  }
  const closeDrawer = quickActive() && state.assetsOpen;
  if (closeDrawer) state.assetsOpen = false;
  selectAsset(id);
  if (closeDrawer) syncAssetsPanel();
}

function revealTimelineLibraryAsset(id) {
  const item = state.assets.find(asset => asset.id === id);
  if (!item) return;
  const selector = `.library-assets [data-asset="${CSS.escape(id)}"]`;
  state.selected = id;
  state.libraryTab = 'Media';
  state.libraryFolder = 'Assets';
  state.libraryAssetPath = workspaceAssetFolderPath(item).map(folder => folder.id);
  if (!libraryVisibleProducts().some(item => item.id === id)) state.filter = 'all';
  $('.library-panel').outerHTML = productLibraryPanel();
  $(selector)?.scrollIntoView({block:'center', inline:'nearest'});
}

function locateTimelineAsset(id) {
  const primary = state.shots.findIndex(shot => shot.asset === id);
  const overlay = state.overlayClips.findIndex(clip => clip.asset === id);
  const audio = state.audioClips.findIndex(clip => clip.asset === id);
  if (primary < 0 && overlay < 0 && audio < 0 && asset(id).kind !== 'project') return false;

  stop();
  let selector;
  if (primary >= 0) {
    selectAsset(state.activeProjectId);
    state.selected = id;
    state.inspectorSelected = true;
    seek(shotStart(primary) + .01);
    const details = $('.inspector');
    if (details) details.outerHTML = productInspector();
    $$('.library-assets [data-asset]').forEach(item => {
      item.classList.toggle('selected', item.dataset.asset === id);
    });
    selector = `[data-track="v1"] [data-track-shot="${primary}"]`;
  } else {
    selectAsset(id);
    const clips = overlay >= 0 ? state.overlayClips : state.audioClips;
    const index = Math.max(0, overlay >= 0 ? overlay : audio);
    seek(clips.slice(0, index).reduce((sum, clip) => sum + clip.duration, 0));
    selector = overlay >= 0 ? `[data-track="v2"] [data-overlay="${overlay}"]`
      : audio >= 0 ? `[data-track="a2"] [data-track-shot="${audio}"]`
      : '[data-track="v1"] [data-track-shot="0"]';
  }
  $$('.timeline-clip.asset-located').forEach(item => item.classList.remove('asset-located'));
  const clip = $(selector);
  if (clip) {
    clip.classList.add('asset-located');
    clip.scrollIntoView({block:'nearest', inline:'nearest'});
  }
  return true;
}
function playerChapters() {
  const chapters = state.shots.map((shot, index) => {
    const start = shotStart(index);
    const current = index === state.shotIndex;
    const clip = state.assets.find(item => item.id === shot.asset);
    const clipTitle = asset(state.activeProjectId)?.dramaId ? shot.name : clip?.name || clip?.file || shot.name;
    const canReprompt = clip && productCapabilities(clip).includes('reprompt');
    return `<div class="chapter-row">
      <button type="button" class="shot-card chapter-entry ${current?'selected':''}${canReprompt?' has-reprompt':''}"
        data-shot="${index}" draggable="true" aria-current="${current}"
        aria-labelledby="chapter-title-${index}" aria-describedby="chapter-note-${index}">
        <span class="chapter-line"><time>${fmt(start)}</time><strong id="chapter-title-${index}">${esc(clipTitle)}</strong></span>
        <span class="chapter-note" id="chapter-note-${index}">${esc(shot.description)}</span>
      </button>
      ${canReprompt?`<button type="button" class="chapter-reprompt" data-action="chapter-reprompt"
        data-clip-id="${esc(clip.id)}" title="Reprompt" aria-label="Reprompt ${esc(clipTitle)}">${icon('sparkles')}</button>`:''}
    </div>`;
  });
  return `<nav class="player-details player-chapters" aria-labelledby="chapter-heading">
    <header class="chapter-heading">${icon('chapters')}<h2 id="chapter-heading">Chapters</h2><small>${state.shots.length}</small></header>
    <div class="shot-list">${chapters.join('')}</div>
  </nav>`;
}

function repromptChapter(button) {
  const clip = state.assets.find(item => item.id === button.dataset.clipId);
  if (!clip || !productCapabilities(clip).includes('reprompt')) return;
  if (currentChatRun()?.repromptSourceId===clip.id) {
    toast('该素材的新版本正在生成中');
    return;
  }
  stop();
  state.selected = clip.id;
  setView('canvas');
  const node = $(`.canvas-world [data-node="${CSS.escape(clip.id)}"]`);
  if (node) focusCanvasNode(node, false);
  repromptProduct(clip);
}

function revealPlayerChapter(index) {
  const list = $('.player-chapters .shot-list');
  const item = list?.querySelector(`[data-shot="${index}"]`);
  if (!item) return;
  const area = list.getBoundingClientRect();
  const chapter = item.parentElement.getBoundingClientRect();
  if (chapter.top < area.top) list.scrollTop += chapter.top - area.top;
  else if (chapter.bottom > area.bottom) list.scrollTop += chapter.bottom - area.bottom;
  if (chapter.left < area.left) list.scrollLeft += chapter.left - area.left;
  else if (chapter.right > area.right) list.scrollLeft += chapter.right - area.right;
}
function previewStage(){return productPreviewStage();}
const canvasModuleSpecs = {
  text: {label:'Text', glyph:'doc', columns:3, cardHeight:92},
  image: {label:'Images', glyph:'image', columns:3, cardHeight:133},
  video: {label:'Video', glyph:'video', columns:3, cardHeight:125},
  project: {label:'Finished drafts', glyph:'scissors', columns:2, cardHeight:254},
  audio: {label:'Audio', glyph:'audio', columns:3, cardHeight:92}
};

function canvasNode(a, [x,y], width, height) {
  const placement = `left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
  const selected = canvasSelection().includes(a.id) ? 'selected' : '';
  if (a.kind === 'text') {
    return `<article class="canvas-node text-node ${selected}" data-node="${esc(a.id)}"
      style="${placement}" tabindex="0" aria-label="${esc(a.text)}">${esc(a.text)}</article>`;
  }
  const project = a.kind === 'project';
  const shots = a.id === state.activeProjectId ? state.shots : (a.shots || initialShots);
  let content;
  if (project) {
    content = `<div class="storyboard">${shots.slice(0,4).map((s,i)=>`<div class="storyboard-shot" data-canvas-shot="${i}">
      <img src="${esc(img(s.asset))}" alt="${esc(s.name)}">
      <div class="storyboard-copy"><strong>${esc(s.name)}<span>${String(s.duration).padStart(2,'0')}s</span></strong>
      <p>${esc(s.description)}</p></div></div>`).join('')}</div>`;
  } else if (a.kind === 'document') {
    content = documentThumb(a);
  } else if (a.kind === 'audio') {
    content = waveform();
  } else {
    content = `<img src="${esc(img(a.id))}" alt="${esc(a.name)}" loading="lazy" style="filter:${esc(a.previewFilter||'none')}">`;
  }
  return `<article class="canvas-node ${a.kind} ${selected}" data-node="${esc(a.id)}" style="${placement}" tabindex="0" aria-label="${esc(a.file)}">
    <div class="node-label" title="${esc(a.file)}">${esc(a.file)}${project?`<small>Storyboard · ${shots.length} clips</small>`:''}</div>
    ${content}
  </article>`;
}

function canvasModules() {
  const groups = {text:[], image:[], video:[], project:[], audio:[]};
  for (const asset of currentWorkspaceAssets().filter(a=>!a.dramaId || a.showOnProjectCanvas)) groups[asset.kind === 'document' ? 'text' : asset.kind]?.push(asset);
  for (const clip of state.textClips) groups.text.push({...clip,kind:'text'});

  const width = 608, gap = 22, inset = 16, cardGap = 12, headingHeight = 46;
  const right = width + gap;
  const modules = [];
  function place(kind, x, y) {
    const assets = groups[kind];
    if (!assets.length) return 0;
    const {label,glyph,columns,cardHeight} = canvasModuleSpecs[kind];
    const rows = Math.ceil(assets.length / columns);
    const height = headingHeight + rows * cardHeight + (rows - 1) * cardGap + inset;
    const cardWidth = (width - 2 * inset - (columns - 1) * cardGap) / columns;
    modules.push(`<section class="canvas-module" data-canvas-module="${kind}"
      style="left:${x}px;top:${y}px;width:${width}px;height:${height}px">
      <h2>${icon(glyph)}${label}</h2></section>`);
    assets.forEach((a,i) => {
      const position = state.positions[a.id] || [
        x + inset + (i % columns) * (cardWidth + cardGap),
        y + headingHeight + Math.floor(i / columns) * (cardHeight + cardGap)
      ];
      modules.push(canvasNode(a, position, cardWidth, cardHeight));
    });
    return height + gap;
  }

  const textEnd = place('text', 0, 0);
  const imageEnd = place('image', right, 0);
  const audioEnd = textEnd + place('audio', 0, textEnd);
  const topRowEnd = Math.max(audioEnd, imageEnd);
  const secondRow = topRowEnd ? topRowEnd + 56 : 0;
  place('video', 0, secondRow);
  place('project', right, secondRow);
  return modules.join('') + dramaStudioNodes();
}
function canvasStage(){if(state.studioId)return dramaStudioStage();const isEmpty=!currentWorkspaceAssets().length&&!state.textClips.length;return `<section class="stage canvas-stage" aria-label="Canvas workspace"><header class="project-canvas-header">${workspaceAssetsTrigger()}</header><div class="canvas-viewport"><div class="canvas-world" style="transform:translate(${state.canvasX}px,${state.canvasY}px) scale(${state.canvasScale})">${canvasModules()}</div>${isEmpty?`<div class="canvas-empty-hint"><strong>空白项目画布</strong><span>使用下方工具导入或生成素材，或在右侧与 Omni Agent 对话，产物将自动铺开在画布上。</span></div>`:''}</div><div class="canvas-floating-actions" role="group" aria-label="素材操作" hidden></div><div class="canvas-bottom-tools" role="group" aria-label="添加画布素材">${ib('export','attach','导入素材')}<span class="tool-divider"></span>${ib('image','add-image','导入图片')}${ib('video','add-video','导入视频')}${ib('audio','add-audio','导入音频')}${ib('text','add-text','添加文字')}${state.agent==='Omni mode'?'<button type="button" class="icon-btn" data-canvas-generator="open" aria-label="生成素材" title="生成素材">'+icon('sparkles')+'</button>':''}</div>${canvasGenerator()}<div class="canvas-zoom"><button data-action="zoom-out" title="缩小" aria-label="缩小">${icon('minus')}</button><button data-action="fit-canvas" title="适应画布">${Math.round(state.canvasScale*100)}%</button><button data-action="zoom-in" title="放大" aria-label="放大">${icon('plus')}</button></div></section>`;}
const chatSteps = {
  create: [['doc','Reading the brief'],['canvas','Building the storyboard'],['scissors','Assembling the first cut'],['assets','Preparing the draft, treatment, and soundtrack']],
  quote: [['doc','Reading the selected text'],['text','Checking the requested wording'],['check','Preparing a reply']],
  edit: [['doc','Reading the edit request'],['preview','Checking the project and references'],['scissors','Preparing the project update']],
  asset: [['assets','Reading the selected asset'],['controls','Applying the selected tool'],['check','Preparing the result']],
  media: [['doc','Reading the generation request'],['chip','Checking model and media settings'],['controls','Generating the result']]
};
const chatPlans = {
  create: 'I’ll turn your brief into a storyboard, assemble a first cut, and prepare a creative treatment and soundtrack.',
  quote: 'I’ll review the selected text and your edit request.',
  edit: 'I’ll check which shots your request applies to, then prepare the changes in your project.',
  asset: 'I’ll apply the selected tool to this asset and show the result here.',
  media: 'I’ll review your request and references, then generate with the model you selected.'
};

function makeChatRun(type) {
  const {experts,skills} = state.composerChoices;
  return {type, experts:[...experts], skills:[...skills], status:'running', started:Date.now(), elapsed:0, step:0};
}

function currentChatRun() {
  return state.initialGeneration?.status === 'running' ? state.initialGeneration
    : state.messages.find(message => message.pending)?.progress;
}

function chatProgressRows(run) {
  return chatSteps[run.type].slice(0, run.status==='done'?undefined:run.step+1).map(([symbol,label],i) => {
    const done = i < run.step || run.status === 'done';
    return `<li class="${done?'complete':run.status}">
      ${done?icon('check'):run.status==='stopped'?icon('stopSquare'):icon(symbol)}
      <span>${label}</span>${done?'':run.status==='running'?'<i class="chat-step-spinner" aria-hidden="true"></i>':''}
    </li>`;
  }).join('');
}

function chatCurrentStep(run) {
  const [symbol,label] = chatSteps[run.type][run.step];
  return `${icon(symbol)}<span>${label}</span>`;
}

function runnableMediaTasks(run) {
  return (run.mediaTasks || []).filter(task => task.status === 'ready' || task.status === 'running');
}

function generationTailPercents(run, tasks) {
  const steps = chatSteps[run.type] || [];
  const onLast = run.step >= steps.length - 1;
  if (!onLast || !tasks.length) return null;
  const start = run.type === 'media' ? 750 : 1800;
  const duration = run.type === 'media' ? 5800 : 4250;
  const span = Math.max(1, duration - start);
  const t = Math.min(1, Math.max(0, ((run.elapsed || 0) - start) / span));
  // Ease-out curve so progress feels responsive at first and settles smoothly
  const eased = 1 - Math.pow(1 - t, 1.45);
  const base = Math.min(98, Math.max(5, Math.round(5 + eased * 93)));
  return tasks.map((_, index) => Math.min(98, Math.max(3, base - index * 9)));
}

function generationTailPlaceholderHTML(type) {
  if (type === 'image') {
    return `<div class="gen-tail-grid is-image" aria-hidden="true">${'<span class="gen-tail-tile"></span>'.repeat(4)}</div>`;
  }
  if (type === 'video') {
    return `<div class="gen-tail-grid is-video" aria-hidden="true">${'<span class="gen-tail-tile"></span>'.repeat(3)}</div>`;
  }
  const bars = [26, 44, 68, 52, 84, 62, 38, 74, 92, 58, 42, 78, 64, 48, 86, 54, 34, 60];
  return `<div class="gen-tail-audio" aria-hidden="true">${bars.map((h, i) => `<i style="--h:${h}%;--d:${(i * 0.06).toFixed(2)}s"></i>`).join('')}</div>`;
}

function generationTailItemHTML(task, percent, zh = true) {
  const typeIcons = {video:'video', image:'image', voice:'audio', music:'audio', sfx:'audio'};
  const zhVerbs = {video:'正在生成视频', image:'正在调整画面', voice:'正在合成配音', music:'正在创作音乐', sfx:'正在生成音效'};
  const enVerbs = {video:'Rendering the video', image:'Adjusting the visual', voice:'Synthesizing voiceover', music:'Composing soundtrack', sfx:'Generating sound effect'};
  const verb = (zh ? zhVerbs : enVerbs)[task.type] || (zh ? '正在生成' : 'Generating');
  const mark = typeof plusModelBrandIcon === 'function' ? plusModelBrandIcon(task.model) : icon('chip');
  const voiceName = task.type === 'voice' && task.model === 'Standard' && task.generationParameters?.voiceName
    ? ` · ${task.generationParameters.voiceName}` : '';
  const modelLabel = (task.model || (zh ? '自动' : 'Auto')) + voiceName;
  return `<div class="gen-tail-item" data-gen-type="${task.type}">
    <div class="gen-tail-row">
      <span class="gen-tail-type-icon" aria-hidden="true">${icon(typeIcons[task.type] || 'sparkles')}</span>
      <span class="gen-tail-status">${verb}...<span class="gen-tail-pct" data-gen-tail-pct>${percent}%</span></span>
      <span class="gen-tail-sep" aria-hidden="true"></span>
      <span class="gen-model-tail" title="${esc(modelLabel)}">${mark}<span>${esc(modelLabel)}</span></span>
    </div>
    ${generationTailPlaceholderHTML(task.type)}
  </div>`;
}

function generationTailHTML(run) {
  const tasks = runnableMediaTasks(run);
  const percents = generationTailPercents(run, tasks);
  if (!percents) return '';
  const zh = /[\u4e00-\u9fa5]/.test(run.prompt || state.request || '');
  return `<div class="gen-tail-block">${tasks.map((task, i) => generationTailItemHTML(task, percents[i], zh)).join('')}</div>`;
}

function syncGenerationTail(panel, run) {
  if (!panel) return;
  const tasks = runnableMediaTasks(run);
  const percents = generationTailPercents(run, tasks);
  const step = panel.querySelector('.chat-active-step');
  let block = panel.querySelector('.gen-tail-block');
  if (!percents) {
    block?.remove();
    if (step) step.hidden = false;
    return;
  }
  if (step) step.hidden = true;
  if (!block) {
    panel.insertAdjacentHTML('beforeend', generationTailHTML(run));
    return;
  }
  block.querySelectorAll('[data-gen-tail-pct]').forEach((node, index) => {
    node.textContent = `${percents[index] ?? percents[percents.length - 1]}%`;
  });
}

function chatDraftPlaceholders() {
  return `<div class="chat-draft-placeholders" aria-hidden="true">${['scissors','doc','audio'].map(symbol=>`<span>${icon(symbol)}</span>`).join('')}</div>`;
}

function creationProgress(run) {
  const elapsed = `<span data-chat-elapsed>${Math.floor(run.elapsed/1000)}s</span>`;
  const participants = (run.experts || (run.expert ? [run.expert] : [])).join(' · ');
  const context = [participants, ...(run.skills || [])].filter(Boolean).join(' · ');
  const isZhMedia = run.type === 'media' && /[\u4e00-\u9fa5]/.test(run.prompt || state.request || '');
  const planText = isZhMedia
    ? (runnableMediaTasks(run).length
      ? '我将先理解你的画面与素材要求，再调用对应生成模型完成制作并同步到工作区。'
      : '我将先解析你的创作需求与参数设置，再为你整理执行方案。')
    : chatPlans[run.type];
  const logLabel = isZhMedia ? '执行步骤' : 'Activity';
  const plan = `<p class="chat-run-plan">${planText}</p>
    ${context?`<p class="chat-run-context">${esc(context)}</p>`:''}`;
  const rows = `<ol class="chat-progress-steps">${chatProgressRows(run)}</ol>`;
  if (run.status==='done') {
    return `<details class="chat-progress-summary"><summary>${icon('omni')}<span>Worked for ${elapsed}</span>${icon('chevron','chat-run-chevron')}</summary>
      <div class="chat-run-detail">${plan}${rows}</div></details>`;
  }
  const hasTail = Boolean(generationTailPercents(run, runnableMediaTasks(run)));
  return `<section class="creation-progress" data-status="${run.status}" tabindex="-1" aria-label="Task progress">
    <header>${icon('omni')}<span>${run.status==='stopped'?'Stopped after':'Working for'} ${elapsed}</span></header>
    ${plan}
    <details class="chat-run-log"><summary>${icon('chapters')}<span>${logLabel}</span>${icon('right','chat-run-arrow')}</summary>${rows}</details>
    ${run.status==='running'?`<div class="chat-active-step" role="status" ${hasTail?'hidden':''}>${chatCurrentStep(run)}</div>
      ${generationTailHTML(run)}
      ${run.type==='create'?`<div class="chat-draft-slot">${run.step>=2?chatDraftPlaceholders():''}</div>`:''}`:''}
  </section>`;
}

function startChatRun(run, complete) {
  const generating = run.type==='media' && runnableMediaTasks(run).length;
  const stepTimes = run.type==='create'?[0,1400,3000,4650]: generating?[0,350,750]:[0,1300,2850];
  const duration = run.type==='create'?6200: generating?5800:4250;
  const timer = setInterval(() => {
    if (currentChatRun() !== run) {
      clearInterval(timer);
      return;
    }
    run.elapsed = Date.now() - run.started;
    if (run.elapsed >= duration) {
      clearInterval(timer);
      run.status = 'done';
      run.step = stepTimes.length-1;
      complete();
      return;
    }
    const panel = $('.creation-progress[data-status=running]');
    const elapsed = panel?.querySelector('[data-chat-elapsed]');
    if (elapsed) {
      const time = `${Math.floor(run.elapsed/1000)}s`;
      if (elapsed.textContent !== time) elapsed.textContent = time;
    }
    const step = stepTimes.findLastIndex(time => run.elapsed >= time);
    if (run.step !== step) {
      run.step = step;
      if (panel) {
        panel.querySelector('.chat-progress-steps').innerHTML = chatProgressRows(run);
        panel.querySelector('.chat-active-step').innerHTML = chatCurrentStep(run);
        if (run.type==='create' && step===2) panel.querySelector('.chat-draft-slot').innerHTML = chatDraftPlaceholders();
      }
    }
    syncGenerationTail(panel, run);
  }, 80);
}

function cancelChatRun() {
  const run = currentChatRun();
  if (!run) return;
  run.status = 'stopped';
  const message = state.messages.find(message => message.progress === run);
  if (message) message.pending = false;
}

function stopChatTask() {
  cancelChatRun();
  render();
  $('#chat-prompt')?.focus({preventScroll:true});
}

function chatComposer() {
  return `<form class="composer-shell chat-composer" id="chat-form">${composerMarkup(true)}</form>`;
}

function resultDetailsMarkup() {
  const project = asset(state.activeProjectId || 'project');
  const shots = state.activeProjectId === project.id ? state.shots : (project.shots || initialShots);
  const seconds = Math.round(shots.reduce((total, shot) => total + shot.duration, 0) * 10) / 10;
  const steps = [
    ['Creative direction', 'Developed the brief and planned the shots'],
    ['Storyboard', `${shots.length} shots · ${seconds}s`],
    ['Project assets', `${state.assets.length} assets available`]
  ];
  return `<div class="assistant-completion">
    <button type="button" class="assistant-status" data-action="generation-details"
      aria-expanded="${state.resultDetailsOpen}" aria-controls="assistant-result-details">
      Done. Your result is ready. ${icon('chevron')}
    </button>
    <ul id="assistant-result-details" class="assistant-result-details" ${state.resultDetailsOpen?'':'hidden'}>
      ${steps.map(([label, description]) => `<li>${icon('check')}<div><strong>${label}</strong><span>${description}</span></div></li>`).join('')}
    </ul>
  </div>`;
}

function chatUserMessage(prompt, references = [], messageIndex) {
  const attachments = references.map((ref,i) => {
    if (messageIndex !== undefined && !isInlineChatAttachment(ref) && !ref.quick) return '';
    const a = state.assets.find(item => item.id===ref.assetId);
    const poster = ref.thumbnail || (a?.kind==='video' ? a.poster || (a.image && `./assets/${a.image}.jpg`)
      : a && ['image','project'].includes(a.kind) ? img(a.id) : '');
    const thumb = poster ? `<img alt="" src="${esc(poster)}">` : icon(referenceIcon(ref));
    const label = esc(ref.filename || ref.label);
    const content = `${a&&!poster?assetTypeIcon(a.kind):thumb}<span>${label}</span>`;
    if (messageIndex !== undefined) {
      return `<button type="button" class="chat-request-attachment" data-message-ref="${messageIndex}:${i}" title="${label}">${content}</button>`;
    }
    return `<span class="chat-request-attachment" title="${label}">${content}</span>`;
  }).join('');
  return `<div class="user-message">${attachments?`<div class="chat-request-attachments">${attachments}</div>`:''}<span data-chat-quote>${esc(prompt)}</span></div>`;
}

function chatPanel() {
  const run = state.initialGeneration;
  const creation = state.page==='creation';
  const header = `<header class="chat-header minimal-chat-header">
    ${workspaceConversationControls()}
    <div class="chat-header-actions">
      ${ib('plus','new-chat','在当前项目中新建会话 (⌘N)','chat-header-control chat-new-icon-btn')}
      ${creation ? '' : ib('closeRight','collapse-chat','收起聊天','chat-header-control chat-collapse-button')}
    </div>
  </header>`;
  const request = dramaConversationActive() || (!run && state.mediaOnlyChat) ? '' : `<div class="initial-chat-request">
    ${chatUserMessage(state.request||'Cinematic short film',(run || state.initialProgress)?.references)}
    <div class="message-meta">${esc(state.requestTime||'14:22')} ${ib('copy','copy-prompt','复制提示词')}</div>
  </div>`;
  const starter = typeof getActiveProject === 'function' ? getActiveProject()?.starterIds : null;
  const starterDraftId = starter?.draftId || (state.assets.some(a => a.id === 'project') ? 'project' : state.activeProjectId);
  const starterTreatId = starter?.treatId || (state.assets.some(a => a.id === 'treatment') ? 'treatment' : '');
  const starterScoreId = starter?.scoreId || (state.assets.some(a => a.id === 'score') ? 'score' : '');
  const reply = dramaConversationActive() ? shortDramaChatMarkup() : run
    ? creationProgress(run)
    : `${state.mediaOnlyChat?(state.messages.length?'':(typeof sessionEmptyMarkup==='function'?sessionEmptyMarkup():`<div class="conversation-empty">Start a conversation about this project.</div>`)):`<div class="assistant-message">
      <div class="assistant-result" tabindex="-1">
        ${state.initialProgress?creationProgress(state.initialProgress):resultDetailsMarkup()}
        <p data-chat-quote>I assembled the first cut, wrote the creative treatment, and added a soundtrack.</p>
        <div class="artifact-result-group">
          ${starterDraftId ? artifactProductCard(starterDraftId, false, 'Clips: ' + (activeMediaSettings().video || 'Seedance 2.5')) : ''}
          ${starterTreatId ? artifactProductCard(starterTreatId, true, 'Written by Omni Agent') : ''}
          ${starterScoreId ? artifactProductCard(starterScoreId, true, activeMediaSettings().music || asset(starterScoreId).model) : ''}
        </div>
        <div class="result-actions" role="group" aria-label="结果操作">
          ${ib('export','share-project','导出 / 分享项目')}
          ${ib('like','like','喜欢',state.liked==='like'?'active':'')}
          ${ib('dislike','dislike','不喜欢',state.liked==='dislike'?'active':'')}
          ${typeof forkTurnButtonHTML==='function'?forkTurnButtonHTML('initial'):''}
        </div>
      </div>
      <div class="suggestions">
        <button class="suggestion" data-action="direction">${icon('turn')}Try a different direction</button>
        <button class="suggestion" data-action="variations">${icon('turn')}Generate 3 variations</button>
        <button class="suggestion" data-action="event-details">${icon('turn')}Add event details (date · ticket)</button>
      </div>
    </div>`}${typeof forkOriginDividerHTML==='function' && state.forkedFrom?.forkedMessageCount === 0 ? forkOriginDividerHTML(state.forkedFrom) : ''}${state.messages.map((m,mi)=>{const doneTurn = !m.pending && m.progress?.status!=='stopped' && !m.tasks?.some(t=>t.status==='running');const forkBtn = doneTurn && typeof forkTurnButtonHTML==='function' ? `<div class="turn-footer-actions" role="group" aria-label="本轮操作">${forkTurnButtonHTML(mi)}</div>` : '';const dividerAfter = typeof forkOriginDividerHTML==='function' && state.forkedFrom && state.forkedFrom.forkedMessageCount === mi + 1 ? forkOriginDividerHTML(state.forkedFrom) : '';return `<div class="extra-message">${chatUserMessage(m.prompt,m.references,mi)}${messageReferencesHTML(m.references,mi,{filter:ref=>!isInlineChatAttachment(ref)&&!ref.quick})}${m.progress?creationProgress(m.progress):''}${m.plan?renderChatPlanHTML(m,mi):m.tasks?m.tasks.map(mediaTaskHTML).join(''):m.pending||m.progress?.status==='stopped'?'':`<p data-chat-quote>${esc(m.response)}</p>${m.artifactId?artifactProductCard(m.artifactId):''}${editResultActions(m,mi)}`}${forkBtn}</div>${dividerAfter}`;}).join('')}`;
  return `<aside class="chat-panel panel ${creation?'creation-chat':''}" aria-label="Omni Agent conversation">
    ${header}${dramaStudioChatContext()}
    <div class="chat-feed">
      <div class="chat-body" id="chat-messages"><div class="chat-messages">${request}${reply}</div></div>
      <button type="button" class="chat-jump-latest" data-action="jump-chat-latest" title="跳到最新消息"
        aria-label="跳到最新消息" aria-controls="chat-messages" hidden>${icon('down')}</button>
    </div>
    ${chatComposer()}
  </aside>`;
}
function libraryPanel(){return productLibraryPanel();}
function libraryPresets(){const presets={Audio:['Atmosphere Score','Soft ambient','Cinematic pulse','Ocean breeze'],Text:['Add heading','Add body text','Title card','End credits'],Stickers:['✦','↗','◯','♥'],Effects:['Cinematic','Warm','Monochrome','Dreamy'],Transitions:['Dissolve','Fade to black','Wipe','Cross zoom'],Captions:['Auto captions','Clean subtitle','Bold caption','Minimal']};return `<div class="preset-grid">${(presets[state.libraryTab]||[]).map((p,i)=>`<button data-preset="${esc(p)}" title="应用 ${esc(p)}"><div class="library-preset" style="${state.libraryTab==='Effects'?`background:linear-gradient(${i*70}deg,#${['252f39','5e4438','3b3b3b','535670'][i]},#232323)` :''}">${state.libraryTab==='Audio'?icon('audio'):state.libraryTab==='Effects'?icon('sparkles'):esc(state.libraryTab==='Stickers'?p:p.split(' ')[0])}</div><small>${esc(p)}</small></button>`).join('')}</div>`;}
function inspector(){return productInspector();}
function trackClip(s,i,type='video'){return `<div class="timeline-clip ${type==='audio'?'audio-clip':''} ${state.shotIndex===i&&type==='video'?'selected':''}" data-track-shot="${i}" data-track-type="${type}" draggable="true" style="width:${s.duration/timelineSpan()*100}%" title="${esc(s.name)} · ${s.duration}s">${type==='audio'?waveform(i):`<div class="clip-label">${icon(asset(s.asset).origin==='generated'?'sparkles':'video')}<span>${esc(asset(s.asset).file)}</span><small>${fmt(s.duration)}</small></div><div class="clip-filmstrip">${Array.from({length:Math.max(2,Math.ceil(s.duration/2))},()=>`<img src="${esc(img(s.asset))}" alt="" style="filter:${esc(effectCSS(s))}">`).join('')}</div><div class="clip-audio-strip">${waveform(i)}</div><div class="clip-trim right" data-trim="${i}" title="拖拽调整时长"></div>`}</div>`;}
function multiTimeline(){return `<section class="multi-timeline panel"><header class="multi-header"><span class="timeline-toolbar-group">${ib('plus','attach','导入素材')}${ib('undo','undo','撤销')}${ib('redo','redo','重做')}${ib('split','split-clip','在播放头处分割')}${ib('trash','delete-selected','删除选中片段')}</span><span class="timeline-toolbar-spacer"></span>${ib(state.playing?'pause':'play','play','播放 / 暂停')}${ib('zoomOut','timeline-zoom-out','缩小时间线')}<input id="timeline-zoom" type="range" min="1" max="3" step=".1" value="${state.timelineZoom}" aria-label="时间线缩放">${ib('zoomIn','timeline-zoom-in','放大时间线')}${ib('fit','timeline-expand','展开 / 恢复时间线')}</header><div class="timeline-ruler-viewport"><div class="multi-ruler" style="width:calc(${state.timelineZoom*100}% - 72px)" title="点击定位播放头">${Array.from({length:Math.floor(timelineSpan()/5)+1},(_,i)=>i*5).map(n=>`<span>${fmt(n)}</span>`).join('')}</div></div><div class="multi-tracks"><div class="tracks-content" style="width:${state.timelineZoom*100}%"><div class="multi-playhead" style="--head:${state.time/timelineSpan()*100}%"></div>${[['V2','Video','v2'],['V1','Video','v1'],['A1','Audio','a1'],['A2','Audio','a2']].map(([id,type,key])=>`<div class="track-row"><div class="track-label"><b>${id}</b>${type}</div><div class="track-lane" data-track="${key}">${key==='v1'?state.shots.map((s,i)=>trackClip(s,i)).join(''):key==='a1'?state.shots.map((s,i)=>trackClip(s,i,'audio')).join(''):key==='v2'?state.overlayClips.map((a,i)=>`<div class="timeline-clip" style="background-image:url('${esc(img(a.asset))}');width:${a.duration/timelineSpan()*100}%" data-overlay="${i}" title="双击移除"><span>${esc(asset(a.asset).name)}</span></div>`).join('')+state.textClips.map((t,i)=>`<div class="timeline-clip timeline-text" data-quick-text="${i}" style="width:${8/timelineSpan()*100}%"><span>${esc(t.text)}</span></div>`).join(''):state.audioClips.map((s,i)=>trackClip(s,i,'audio')).join('')}${(key==='v1'&&!state.shots.length)||(key==='a1'&&!state.shots.length)||(key==='v2'&&!state.overlayClips.length&&!state.textClips.length)||(key==='a2'&&!state.audioClips.length)?`<span class="empty-track">Drop ${type==='Video'?'video or image':'audio'} here</span>`:''}</div></div>`).join('')}</div></div></section>`;}
function timelineMain(){return timelineStudio();}
function render() {
  studioAdoptSkill();
  rememberDramaStudioCanvas();
  normalizeDramaAssets();
  hideTextQuoteAction();
  if (projectComparison && (!isOmniAgentRoute() || state.page !== 'workspace' || state.view !== projectComparison.view)) closeProjectComparison(false);
  if ($('.project-version-popover,.preview-edit-menu')) closePopover();
  closeReferenceNote();
  closeReferencePicker();
  const previousInput = $('#chat-prompt');
  const caret = previousInput && previousInput === document.activeElement
    ? [previousInput.selectionStart, previousInput.selectionEnd]
    : null;
  if (previousInput) state.chatDraft = previousInput.value;
  if (!isOmniAgentRoute()) {
    syncQuickWorkspace();
  syncObjectSelection();
    chatResizeObserver.disconnect();
    document.title = 'CapCut — Home';
    $('#app').innerHTML = capCutLauncher();
    return;
  }
  document.title = 'Omni Agent — Creative workspace';
  const workspace = state.page === 'workspace';
  const creation = state.page === 'creation';
  const projectsPage = state.page === 'projects';
  const assetsPage = state.page === 'assets';
  const dockedSidebar = typeof isSidebarDocked === 'function' && isSidebarDocked();
  const overlaySidebar = typeof isSidebarOverlayOpen === 'function' && isSidebarOverlayOpen();
  const layout = state.view === 'timeline' ? 'timeline-layout'
    : state.view === 'preview' ? 'preview-layout' : 'canvas-layout';
  const content = workspace
    ? `<div class="workspace ${layout} ${state.chatCollapsed?'chat-collapsed':''} ${state.timelineExpanded?'timeline-expanded':''}">
        ${state.view==='timeline'?timelineMain():state.view==='preview'?previewStage():canvasStage()}
        ${chatPanel()}
        ${state.chatCollapsed?(typeof minimizedCapsuleMarkup==='function'?minimizedCapsuleMarkup():`<button type="button" class="chat-reopen" data-action="collapse-chat" aria-label="展开 Omni Agent 对话">${icon('sparkles')}<span>Omni Agent</span></button>`):''}
      </div>`
    : creation ? chatPanel()
    : projectsPage && typeof projectsPageMarkup === 'function' ? projectsPageMarkup()
    : assetsPage && typeof assetsLibraryPageMarkup === 'function' ? assetsLibraryPageMarkup()
    : home();
  const innerWindow = dockedSidebar && typeof projectSidebarMarkup === 'function'
    ? `<div class="window-with-sidebar">${projectSidebarMarkup({overlay:false})}<div class="window-main-column">${titlebar()}${content}</div></div>`
    : `${titlebar()}${content}`;
  const overlayHTML = overlaySidebar && typeof projectSidebarMarkup === 'function'
    ? `<div class="sidebar-overlay-backdrop" data-action="close-sidebar-overlay"></div>${projectSidebarMarkup({overlay:true})}`
    : '';
  $('#app').innerHTML = `<div class="desktop">${menu()}<section class="window ${state.fullscreen?'fullscreen':''} ${state.minimized?'minimized':''} ${creation?'creation-window':''}">
    ${innerWindow}${workspace?floatingAssetsPanel():''}${overlayHTML}
  </section>${workspace?`<button class="floating-pet" data-action="pet" title="Your little creative companion"><img src="./assets/cat.jpg" alt="白色小猫"><div></div></button>`:''}</div>`;
  const input = $('#chat-prompt');
  if (input) {
    input.value = state.chatDraft;
    updateReferenceSend();
    if (caret) {
      input.focus({preventScroll:true});
      input.setSelectionRange(...caret);
    }
  }
  $$('#chat-form button:not([type])').forEach(button => button.type = 'button');
  syncMediaUI();
  bindProductMedia();
  refreshCanvasProductToolbar();
  positionAssetsPanel();
  updatePlayhead();
  bindChatScroll();
  if (!state.canvasInitialized && $('.canvas-viewport')?.clientHeight) {
    fitCanvas();
    state.canvasInitialized = true;
  }
  syncQuickWorkspace();
  syncObjectSelection();
}

function setView(v){if(state.initialGeneration&&!dramaSessions.get(mediaConversation)?.pending)return;state.studioNavigationEpoch=(state.studioNavigationEpoch||0)+1;if(v!==state.view){canvasGroup=[];if(quickEdit.targets.length)clearQuickSelection();}const previous=state.view;if(v==='canvas'&&previous!=='canvas'&&state.studioId){const d=dramaById(state.studioId);if(d){d.workspaceView='canvas';d.workspacePhase=d.phase;state.selected='';state.canvasInitialized=false;}}$$('.asset-native-media').forEach(m=>m.pause());if(v==='timeline'&&previous!=='timeline'){state.assetsOpen=false;state.previewAssetId=state.activeProjectId||'project';state.inspectorSelected=false;}if(v==='preview'&&previous==='canvas')state.previewAssetId=state.assets.some(a=>a.id===state.selected)?state.selected:state.previewAssetId||state.activeProjectId;state.view=v;state.page='workspace';state.minimized=false;closePopover();render();}
function canvasFocusArea() {
  const vp=$('.canvas-viewport');if(!vp)return {left:0,width:0};
  const panel=state.studioId&&state.assetsOpen&&$('#workspace-assets-panel');
  const left=panel?Math.max(0,Math.min(vp.clientWidth-160,panel.getBoundingClientRect().right-vp.getBoundingClientRect().left+12)):0;
  return {left,width:vp.clientWidth-left};
}
function focusCanvasNode(node, zoom = true){
  canvasGroup=[];const vp=$('.canvas-viewport');if(!vp||!node)return;
  if(!state.canvasFocusOrigin)state.canvasFocusOrigin={scale:state.canvasScale,x:state.canvasX,y:state.canvasY};
  state.selected=node.dataset.node;refreshCanvasProductToolbar();
  const area=canvasFocusArea(),width=node.offsetWidth,height=node.offsetHeight,padding=area.width<350?14:38,availableHeight=Math.max(80,vp.clientHeight-210);
  if(zoom)state.canvasScale=Math.max(.15,Math.min(state.studioId?1:1.8,(area.width-padding*2)/width,availableHeight/height));
  state.canvasX=area.left+(area.width-width*state.canvasScale)/2-node.offsetLeft*state.canvasScale;
  state.canvasY=(zoom?78+(availableHeight-height*state.canvasScale)/2:(vp.clientHeight-height*state.canvasScale)/2)-node.offsetTop*state.canvasScale;
  $$('.canvas-node').forEach(n=>n.classList.toggle('selected',n===node));
  $$('.asset-item').forEach(n=>n.classList.toggle('selected',n.dataset.asset===state.selected));
  syncCanvasAssetEditor({reopen:true});syncStudioAssetSelection();
  const world=$('.canvas-world');world?.classList.add('focus-transition');updateCanvas();
  setTimeout(()=>{world?.classList.remove('focus-transition');queueQuickPosition();},320);
}
function restoreCanvasFocus(){const origin=state.canvasFocusOrigin;if(!origin)return;state.canvasScale=origin.scale;state.canvasX=origin.x;state.canvasY=origin.y;state.canvasFocusOrigin=null;const world=$('.canvas-world');world?.classList.add('focus-transition');updateCanvas();setTimeout(()=>{world?.classList.remove('focus-transition');queueQuickPosition();},320);}
function fitCanvas() {
  const area = $('.canvas-viewport');
  const items = $$('.canvas-module, .canvas-node');
  if (!area?.clientHeight || !items.length) return;
  const left = Math.min(...items.map(item => item.offsetLeft));
  const top = Math.min(...items.map(item => item.offsetTop));
  const right = Math.max(...items.map(item => item.offsetLeft + item.offsetWidth));
  const bottom = Math.max(...items.map(item => item.offsetTop + item.offsetHeight));
  const width = right - left, height = bottom - top;
  const availableHeight = Math.max(1, area.clientHeight - 136);
  state.canvasFocusOrigin = null;
  state.canvasScale = Math.min(.85, Math.max(1, area.clientWidth - 40) / width, availableHeight / height);
  state.canvasX = (area.clientWidth - width * state.canvasScale) / 2 - left * state.canvasScale;
  state.canvasY = 60 + (availableHeight - height * state.canvasScale) / 2 - top * state.canvasScale;
  updateCanvas();
}
function updateCanvas(){const w=$('.canvas-world');if(w)w.style.transform=`translate(${state.canvasX}px,${state.canvasY}px) scale(${state.canvasScale})`;const zoom=$('[data-action="fit-canvas"]');if(zoom)zoom.textContent=`${Math.round(state.canvasScale*100)}%`;const back=$('.canvas-focus-back');if(w&&state.canvasFocusOrigin&&state.view==='canvas'&&!back)$('.canvas-stage')?.insertAdjacentHTML('beforeend',`<button class="canvas-focus-back" data-action="restore-canvas-focus">${icon('left')}返回画布 <kbd>Esc</kbd></button>`);if(!w||!state.canvasFocusOrigin)back?.remove();positionCanvasProductToolbar();queueQuickPosition();syncStudioCanvasVisibility();}
function updatePlayhead(){const d=duration();if(d<=0)return;$$('.time-display').forEach(e=>{const full=e.closest('.timeline-player-footer');e.innerHTML=`${fmt(state.time,!!full)} <span>${full?'|':'/'} ${fmt(d,!!full)}</span>`;});const range=$('.progress-range');if(range){range.value=state.time;range.style.setProperty('--progress',`${state.time/d*100}%`);}$$('.playhead').forEach(e=>e.style.left=`${state.time/d*100}%`);const head=$('.multi-playhead');if(head){const lane=$('.track-lane');head.style.left=`${lane?lane.offsetLeft:72}px`;head.style.transform=`translateX(${state.time/timelineSpan()*(lane?.clientWidth||300)}px)`;}const s=currentShot();$$('.preview-art').forEach(art=>{let caption=art.querySelector('.shot-caption');const text=s.caption||state.caption;if(text){if(!caption){caption=document.createElement('div');caption.className='event-detail shot-caption';art.append(caption);}caption.textContent=text;}else caption?.remove();});$$('.preview-image').forEach(e=>{const target=img(s.asset);e.style.filter=effectCSS(s);e.style.transform=`scale(${(s.scale||100)/100})`;if(e.getAttribute('src')!==target){e.setAttribute('src',target);e.alt=asset(s.asset).name;if(state.transition&&e.animate)e.animate(state.transition==='Wipe'?[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}]:state.transition==='Cross zoom'?[{opacity:.2,transform:'scale(1.1)'},{opacity:1,transform:'scale(1)'}]:[{opacity:0},{opacity:1}],{duration:500,easing:'ease-out'});}});const i=shotAt(state.time);$$('.simple-clip').forEach((e,j)=>e.classList.toggle('selected',i===j));$$('.shot-card').forEach(e=>{
  const current = i === Number(e.dataset.shot);
  e.classList.toggle('selected', current);
  if (e.classList.contains('chapter-entry')) e.setAttribute('aria-current', String(current));
});$$('.timeline-clip[data-track-type="video"]').forEach((e,j)=>e.classList.toggle('selected',i===j));if(i!==state.shotIndex)revealPlayerChapter(i);state.shotIndex=i;syncQuickButtons();syncQuickRegion();renderQuickVisualEffects();}
function seek(t){state.time=Math.max(0,Math.min(duration()-.01,t));state.shotIndex=shotAt(state.time);updatePlayhead();}
function play(){const a=productAsset(),media=$('.asset-native-media');if(state.view!=='canvas'&&a.kind!=='project'){if(media){const control=media.closest('[data-media-player]')?.querySelector('[data-media-play]');if(control)control.click();else if(media.paused)media.play().catch(()=>toast('请点击播放器内的播放按钮'));else media.pause();}return;}if(state.playing){state.playing=false;clearInterval(playTimer);}else{if(state.time>=duration()-.1)state.time=0;state.playing=true;let last=performance.now();playTimer=setInterval(()=>{const now=performance.now();state.time+=(now-last)/1000;last=now;if(state.time>=duration()){state.time=duration();state.playing=false;clearInterval(playTimer);render();}else updatePlayhead();},50);}render();}
function stop(){state.playing=false;clearInterval(playTimer);}
function selectAsset(id,rerender=true){selectProductAsset(id,rerender);}
function selectShot(index) {
  const shot = state.shots[index];
  if (!shot) return;
  const list = $('.player-chapters .shot-list');
  const focusedChapter = document.activeElement?.classList.contains('chapter-entry');
  const scroll = list ? [list.scrollLeft, list.scrollTop] : null;
  state.inspectorSelected = true;
  state.selected = shot.asset;
  state.previewAssetId = state.activeProjectId || 'project';
  seek(shotStart(index) + .01);
  render();
  const nextList = $('.player-chapters .shot-list');
  if (nextList && scroll) nextList.scrollTo(...scroll);
  revealPlayerChapter(index);
  if (focusedChapter) nextList?.querySelector(`[data-shot="${index}"]`)?.focus({preventScroll:true});
}
function generate({submittedPrompt} = {}) {
  const retrying = state.page==='creation' && state.initialGeneration?.status==='stopped';
  if (state.page !== 'home' && !retrying) return;
  const input = $(retrying?'#chat-prompt':'#home-prompt');
  const prompt = (submittedPrompt ?? input?.value ?? state.prompt).trim();
  if (shouldStartShortDrama(prompt)) return startShortDrama(prompt);
  const intent = currentGenerationIntent();
  if (!validateIntentBeforeSend(intent,prompt)) return;
  if (!prompt && !state.attachments.length && !canSendFrames() && !(retrying && state.references.length)) {
    input?.focus();
    toast('先输入一个创作想法');
    return;
  }

  const view = state.agent === 'Edit Mode' ? 'timeline'
    : state.agent === 'Generation mode' ? 'canvas' : 'preview';
  const selectedRefs = intentReferences(intent);
  const initialRefs = [...state.attachments.map(item => captureAssetReference(item.id)).filter(Boolean),
    ...(retrying ? state.references : []), ...selectedRefs];
  const tasks = mediaSteps(prompt,initialRefs,undefined,intent);
  const usePlanFlow = typeof getExecutionScheme==='function' && getExecutionScheme()==='plan' && state.agent==='Omni mode';
  const needsSwitchPlan = !usePlanFlow && tasks.some(t => t.status === 'blocked') && typeof buildFallbackSwitchPlan === 'function';
  clearGenerationIntent();
  const run = {...makeChatRun(tasks.length || usePlanFlow?'media':state.agent==='Edit Mode'?'edit':'create'),prompt,references:initialRefs,mediaTasks:tasks.length && !usePlanFlow && !needsSwitchPlan ? tasks : undefined};
  const modelSnapshot = {...activeMediaSettings()};
  const llmModelSnapshot = state.model || '自动';
  const paramSnapshot = typeof mediaParameterState !== 'undefined' ? structuredClone(mediaParameterState) : undefined;
  const attachedCopies = structuredClone(state.attachments || []);
  if (!retrying && typeof materializeNewProject === 'function') {
    if (typeof syncActiveProjectToStore === 'function') syncActiveProjectToStore();
    const createdProject = materializeNewProject({
      prompt: prompt || (intent ? '按首尾帧生成视频' : 'Create from my assets'),
      blank: false,
      mediaOnly: Boolean(tasks.length || usePlanFlow),
      attachedAssets: attachedCopies,
      llmModel: llmModelSnapshot,
      mediaModelSettings: modelSnapshot,
      mediaParameters: paramSnapshot
    });
    loadProjectIntoState(createdProject, { openWorkspace: false });
  } else if(!retrying && (workspaceConversations.has(mediaConversation)||state.history.some(entry=>entry.mediaConversation===mediaConversation))){
    if(state.request||state.messages.length) rememberWorkspaceConversation();
    const id=mediaConversation;
    switchMediaConversation();
    mediaSettings[mediaConversation]={...(mediaSettings[id]||{})};
  }
  state.mediaOnlyChat = Boolean(tasks.length || usePlanFlow);
  closeMediaPanel();
  state.prompt = prompt;
  state.request = prompt || (intent ? '按首尾帧生成视频' : 'Create from my assets');
  state.requestTime = new Date().toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'});
  state.initialGeneration = run;
  state.resultDetailsOpen = false;
  state.initialProgress = null;
  state.page = 'creation';
  state.chatCollapsed = false;
  state.assetsOpen = false;
  state.messages = [];
  chatScrollTop = null;
  state.references = [];
  state.attachments = [];
  state.chatDraft = '';
  if (retrying) input.value = '';
  closeReferencePicker();
  closePopover();
  const genProjId = typeof getActiveProject === 'function' ? getActiveProject()?.id : null;
  if (genProjId && typeof setProjectTaskStatus === 'function') {
    setProjectTaskStatus(genProjId, 'running', `正在生成 · ${state.request.slice(0, 16)}`);
  }
  render();
  $('.creation-progress')?.focus({preventScroll:true});

  startChatRun(run, () => {
    const focusResult = document.activeElement === $('.creation-progress') || document.activeElement?.classList.contains('stop-task');
    state.initialGeneration = null;
    state.initialProgress = run;
    let lastMediaAssetId = '';
    if (usePlanFlow) {
      const plan = buildChatPlan(state.request, tasks, run.references, modelSnapshot);
      state.messages.push({prompt:state.request,references:run.references,plan,modelSnapshot,progress:run});
      saveMediaConversation();
    } else if (needsSwitchPlan) {
      const plan = buildFallbackSwitchPlan(state.request, tasks, run.references, modelSnapshot);
      state.messages.push({prompt:state.request,references:run.references,plan,modelSnapshot,progress:run});
      saveMediaConversation();
    } else if (tasks.length) {
      lastMediaAssetId = resolveReadyMediaTasks(tasks);
      state.messages.push({prompt:state.request,references:run.references,tasks,modelSnapshot,progress:run});
      saveMediaConversation();
    }
    if (genProjId && typeof setProjectTaskStatus === 'function') {
      const hasFailed = Boolean(tasks.some(t => t.status === 'failed'));
      const hasWaiting = Boolean(usePlanFlow || needsSwitchPlan);
      setProjectTaskStatus(genProjId, hasFailed ? 'failed' : hasWaiting ? 'waiting' : 'idle', '');
    }
    state.history = [
      {prompt:state.request, date:new Date().toISOString(), mediaConversation},
      ...state.history.filter(item => item.mediaConversation !== mediaConversation)
    ].slice(0, 10);
    state.canvasInitialized = false;
    const starter = typeof getActiveProject === 'function' ? getActiveProject()?.starterIds : null;
    if (!tasks.length && !usePlanFlow) {
      const completedAt = Date.now();
      [starter?.draftId || 'project', starter?.treatId || 'treatment', starter?.scoreId || 'score'].forEach(id => markAssetUpdated(id, completedAt));
    }
    save();
    if (usePlanFlow) {
      state.page = 'workspace';
      render();
    } else if (tasks.length) {
      if (lastMediaAssetId) openProductPreview(lastMediaAssetId);
      else {
        state.page = 'workspace';
        render();
      }
    } else {
      selectProductAsset(starter?.draftId || state.activeProjectId || 'project', false);
      // The first result opens in a narrower chat pane. Start at the top of that turn.
      if (chatScrollTop === null) chatScrollTop = 0;
      setView(view);
    }
    if (focusResult) ($('.assistant-result') || $('#chat-prompt'))?.focus({preventScroll:true});
  });
  return true;
}

function closePopover() {
  if ($('.project-version-popover')) $('.project-version-trigger')?.setAttribute('aria-expanded','false');
  $('.preview-edit-trigger[aria-expanded="true"]')?.setAttribute('aria-expanded','false');
  $('.project-switcher-btn[aria-expanded="true"]')?.setAttribute('aria-expanded','false');
  $('.chat-title[aria-expanded="true"]')?.setAttribute('aria-expanded','false');
  $('#popover-root').innerHTML = '';
}
function popoverItem(item) {
  if (item.separator) return '<div class="popover-separator"></div>';
  return `<button type="button" role="menuitem" data-pop="${esc(item.value)}" ${item.disabled?'disabled':''} ${item.submenu?'aria-haspopup="true" aria-expanded="false"':''}>${icon(item.icon||'omni')}<span>${esc(item.label)}${item.description?`<small>${esc(item.description)}</small>`:''}</span>${item.checked?icon('check','check'):item.submenu?icon('right','popover-arrow'):''}</button>`;
}
function popover(anchor,items,label='',{above=false,alignRight=false}={}) {
  const rect = anchor?.getBoundingClientRect() || {left:40,right:40,bottom:44,top:20};
  closePopover();
  $('#popover-root').innerHTML = `<div class="popover" role="menu">${label?`<div class="popover-label">${esc(label)}</div>`:''}${items.map(popoverItem).join('')}</div>`;
  const panel = $('.popover');
  const width = panel.offsetWidth, height = panel.offsetHeight;
  const left = alignRight ? rect.right-width : rect.left;
  const fitsAbove = rect.top-height-7 >= 8;
  const fitsBelow = rect.bottom+height+7 <= innerHeight-8;
  panel.style.left = Math.max(8,Math.min(left,innerWidth-width-8))+'px';
  panel.style.top = ((above && fitsAbove) || !fitsBelow ? Math.max(8,rect.top-height-7) : rect.bottom+7)+'px';
}
function modal(html,cls=''){$('#modal-root').innerHTML=`<div class="modal-backdrop"><section class="modal ${cls}" role="dialog" aria-modal="true">${ib('close','close-modal','关闭')}${html}</section></div>`;closePopover();setTimeout(()=>$('.modal input,.modal select,.modal textarea,.modal .primary')?.focus(),30);}
function closeModal(){if($('#modal-root').dataset.exporting==='true'){toast('正在导出，请等待完成');return;}const returnToHistory=!!$('#project-version-save-form');$('#modal-root').innerHTML='';stopAudio();if(returnToHistory)showProjectVersions($('.project-version-trigger'), true);}
function createAgent(){modal(`<h2>Create an expert</h2><form id="agent-form"><label for="agent-name">Expert name</label><input id="agent-name" placeholder="e.g. Story Director" maxlength="30" required><label for="agent-description">What does it do?</label><textarea id="agent-description" placeholder="Describe your agent’s creative specialty…" required maxlength="200"></textarea><div class="modal-actions"><button type="button" data-action="close-modal">Cancel</button><button class="primary" type="submit">Create expert</button></div></form>`);}
function openAsset(id=state.selected){openProductPreview(id);}
function newFolder(){modal(`<h2>New collection</h2><p>Keep related assets together in your creative workspace.</p><form id="collection-form"><label for="collection-name">Collection name</label><input id="collection-name" value="Cinematic references" maxlength="50" required><div class="modal-actions"><button type="button" data-action="close-modal">Cancel</button><button class="primary">Create collection</button></div></form>`);}
function addTrack(id=state.selected, target, {appendProject = false} = {}) {
  const a = asset(id);
  if (a.kind === 'document') {
    toast('文档可以在画布查看，不能加入视频轨道');
    return;
  }
  snapshot();
  if (a.kind === 'audio') {
    state.audioClips.push({id:crypto.randomUUID(),name:a.name,asset:a.id,duration:a.duration || duration()});
  } else if (a.kind === 'project' && appendProject) {
    const shots = a.id === state.activeProjectId ? state.shots : (a.shots?.length ? a.shots : initialShots);
    state.shots.push(...structuredClone(shots).map(shot => ({...shot,id:crypto.randomUUID()})));
    state.audioClips.push(...structuredClone(a.projectSettings?.audioClips||[]).map(clip=>({...clip,id:crypto.randomUUID()})));
  } else if (a.kind !== 'project') {
    if (target === 'v2') state.overlayClips.push({id:crypto.randomUUID(),asset:a.id,duration:a.trim ? a.duration : 4,...(a.trim?{sourceIn:a.trim.start,sourceOut:a.trim.end}:{})});
    else state.shots.push({id:crypto.randomUUID(),asset:a.id,name:`Shot ${String(state.shots.length+1).padStart(2,'0')}`,
      duration:a.duration||4,...(a.trim?{sourceIn:a.trim.start,sourceOut:a.trim.end}:{}),description:'A new visual moment added to your sequence.',volume:80});
  }
  state.trackAdded = true;
  closeModal();
  setView('timeline');
  save(true);
  toast(a.kind==='project' && !appendProject ? '项目分镜已加入 V1，配乐已加入 A1'
    : `已添加 ${a.name} 到${a.kind==='audio'?'音频':'视频'}轨道`);
}
function addText(){modal(`<h2>Add text</h2><p>Place a title on your canvas and video track.</p><form id="text-form"><label for="title-text">Your text</label><textarea id="title-text" placeholder="A story worth telling…" required maxlength="120"></textarea><div class="modal-actions"><button type="button" data-action="close-modal">Cancel</button><button class="primary">Add text</button></div></form>`);}
function eventDetails(){modal(`<h2>Add event details</h2><p>Give your cinematic invitation a time and a place.</p><form id="event-form"><label for="event-title">Event title</label><input id="event-title" value="${esc(state.event?.title||'A Night in Motion')}" required maxlength="60"><label for="event-date">Date</label><input id="event-date" type="date" value="${esc(state.event?.rawDate||'2026-12-12')}" required><label for="event-ticket">Ticket / venue</label><input id="event-ticket" value="${esc(state.event?.ticket||'Reserve your seat · Studio 01')}" maxlength="100"><div class="modal-actions"><button type="button" data-action="close-modal">Cancel</button><button class="primary">Apply to video</button></div></form>`);}
function direction(){modal(`<h2>A different direction</h2><p>Choose a visual tone for your sequence. The preview updates immediately.</p><div class="preset-grid">${['Cinematic','Warm','Monochrome','Dreamy'].map((p,i)=>`<button data-direction="${p}"><div class="library-preset" style="background:linear-gradient(${i*60}deg,#${['263746','6a4b31','343434','575b7d'][i]},#202020)">${icon('sparkles')}</div><small>${p}</small></button>`).join('')}</div>`);}
function variations(){if(state.messages.some(m=>m.pending))return;chatMessage('Generate 3 variations',()=>{snapshot();['Warm','Monochrome','Dreamy'].forEach((look,i)=>{const id='variation-'+Date.now()+'-'+i;addWorkspaceAsset({id,name:`${look} · Variation ${i+1}`,file:`Cinematic ${look}.project`,kind:'project',origin:'generated',image:'city',look,duration:duration(),shots:state.shots.map((s,j)=>({...s,id:id+'-shot-'+j})),projectSettings:{caption:state.caption,event:state.event,effect:look}});});state.view='canvas';state.canvasInitialized=false;return {response:'I created three storyboard variations: Warm, Monochrome, and Dreamy. They’re ready to explore on your canvas.',notice:'3 storyboard variations added to Assets'};});}
function chatMessage(prompt,makeResponse,references=[],type='edit',progressDetails) {
  const progress = Object.assign(makeChatRun(type),{prompt},progressDetails);
  const message = {prompt,pending:true,references:structuredClone(references),progress};
  state.messages.push(message);
  registerWorkspaceConversation(prompt);
  const activeProjId = typeof getActiveProject === 'function' ? getActiveProject()?.id : null;
  if (activeProjId && typeof setProjectTaskStatus === 'function') {
    setProjectTaskStatus(activeProjId, 'running', `正在执行 · ${prompt.slice(0, 16)}`);
  }
  render();
  scrollChat();
  startChatRun(progress, () => {
    const stopFocused = document.activeElement?.classList.contains('stop-task');
    const projectId = state.activeProjectId;
    const previousProject = projectEditState();
    const result = makeResponse();
    message.pending = false;
    if (activeProjId && typeof setProjectTaskStatus === 'function') {
      const hasFailed = Boolean(result?.tasks?.some(t => t.status === 'failed'));
      const hasWaiting = Boolean(result?.plan);
      if (hasFailed) {
        setProjectTaskStatus(activeProjId, 'failed', '执行失败，请打开对话查看并重试');
      } else if (hasWaiting) {
        setProjectTaskStatus(activeProjId, 'waiting', '等待你的确认后继续执行');
      } else if (state.chatCollapsed) {
        setProjectTaskStatus(activeProjId, 'done', '任务处理完成');
      } else {
        setProjectTaskStatus(activeProjId, 'idle', '');
      }
    }
    Object.assign(message,result);
    if (message.tasks) saveMediaConversation();
    message.comparison = recordAgentProjectEdit(projectId, previousProject);
    save(!!message.comparison);
    render();
    if (state.view==='canvas') {
      const node = message.artifactId === state.selected && $(`[data-node="${CSS.escape(state.selected)}"]`);
      if (node) focusCanvasNode(node,!message.preserveCanvasZoom);
      else updateCanvas();
    }
    if (stopFocused) $('#chat-prompt')?.focus({preventScroll:true});
  });
}

// A null position follows new messages. A number preserves the history being read.
let chatScrollTop = null;
const chatNearBottom = body => body.scrollHeight - body.clientHeight - body.scrollTop <= 24;

function syncChatJumpButton(body) {
  $('.chat-jump-latest', body.parentElement).hidden = chatNearBottom(body);
}

const chatResizeObserver = new ResizeObserver(() => {
  const body = $('.chat-body');
  if (!body?.clientHeight) return;
  if (chatScrollTop === null) body.scrollTop = body.scrollHeight;
  syncChatJumpButton(body);
});

function bindChatScroll() {
  chatResizeObserver.disconnect();
  const body = $('.chat-body');
  if (!body) return;
  body.scrollTop = chatScrollTop ?? body.scrollHeight;
  syncChatJumpButton(body);
  body.addEventListener('scroll', () => {
    if (!body.clientHeight) return;
    chatScrollTop = chatNearBottom(body) ? null : body.scrollTop;
    syncChatJumpButton(body);
  }, {passive:true});
  chatResizeObserver.observe(body);
  chatResizeObserver.observe($('.chat-messages', body));
}

function scrollChat() {
  chatScrollTop = null;
  const body = $('.chat-body');
  if (!body?.clientHeight) return;
  body.scrollTop = body.scrollHeight;
  syncChatJumpButton(body);
}
function sendChat({direct} = {}) {
  const input = $('#chat-prompt');
  if (state.initialGeneration?.status==='stopped' && !direct) {
    if(dramaConversationActive())resumeShortDrama();else generate();
    return;
  }
  if (!input || state.initialGeneration || currentChatRun()) {
    if (direct || currentChatRun()) toast('正在处理上一条指令，请稍候');
    return;
  }
  const draftReferences = direct?.references ?? state.references;
  const quick = draftReferences.some(isQuickEditTarget);
  const intent = direct || quick ? null : currentGenerationIntent();
  if (!validateIntentBeforeSend(intent,input.value.trim())) return;
  const prompt = direct?.prompt ?? (input.value.trim() || (canSendFrames() ? '按首尾帧生成视频' : '')
    || (state.references.some(reference => reference.note?.trim()) ? '请按引用备注进行处理。' : ''));
  if (!prompt) return;
  if (!direct && handleShortDramaMessage(prompt)) return;
  const references = structuredClone([...draftReferences,...intentReferences(intent)]);
  if (direct) {
    closeReferenceNote();
    state.chatCollapsed = false;
  } else {
    state.references = [];
    state.chatDraft = '';
    input.value = '';
  }
  closeReferencePicker();
  closeMediaPanel();
  if (quick) {
    runQuickEdit(prompt,references);
    return;
  }
  const quote = references.find(ref=>ref.target==='quote');
  if (quote) {
    chatMessage(prompt,()=>editTextQuote(prompt,quote),references,'quote');
    return;
  }
  if (typeof handlePlanChatReply === 'function' && handlePlanChatReply(prompt)) return;
  if (addMediaMessage(prompt,references,undefined,intent)) return;
  const targetIds = resolveReferenceTargets(references);
  const projectId = state.activeProjectId;
  chatMessage(prompt,()=>{if(state.activeProjectId!==projectId)return {response:'当前已切换到另一个项目。请回到原项目后重新发送编辑指令。'};const p=[prompt,...references.map(r=>r.note||'')].join('\n').toLowerCase(),targets=targetIds===null?state.shots:state.shots.filter(s=>targetIds.includes(s.id)),scope=targetIds===null?'当前项目':references.filter(r=>r.role==='edit').map(r=>r.label).join('、');if(targetIds!==null&&!targets.length)return {response:'引用记录已保留，但当前没有可编辑的对应分镜。请引用一个仍在时间线中的分镜作为编辑对象。',notice:'未修改其他分镜'};const note=references.filter(r=>r.role==='reference').length?'参考素材已随本条消息保留。':'';snapshot();if(/warm|暖|温暖|black|monochrome|黑白/.test(p)){const effect=/black|monochrome|黑白/.test(p)?'Monochrome':'Warm';if(targetIds===null){state.visualEffect=effect;state.shots.forEach(s=>delete s.effect);}else targets.forEach(s=>s.effect=effect);return {response:`已为${scope}应用${effect==='Warm'?'暖色':'黑白'}调色。${note}`,notice:`${effect} color treatment applied · ${targetIds===null?'整个项目':targets.length+' 个分镜'}`};}if(/reverse|倒序|反转/.test(p)){if(targetIds===null)state.shots.reverse();else if(targets.length>1){const reversed=[...targets].reverse();state.shots=state.shots.map(s=>targetIds.includes(s.id)?reversed.shift():s);}else{state.undoStack.pop();return {response:'倒序需要至少两个编辑对象。请再引用一个分镜，或以当前项目为范围。',notice:'分镜顺序未改变'};}state.time=.01;return {response:`已调整${scope}的分镜顺序。${note}`,notice:'分镜顺序已更新'};}if(/short|fast|短|快|long|slow|长|慢/.test(p)){const delta=/long|slow|长|慢/.test(p)?1:-1;targets.forEach(s=>s.duration=Math.max(1,Math.min(20,s.duration+delta)));state.time=Math.min(state.time,duration()-.01);return {response:`已${delta>0?'延长':'缩短'}${scope}中的片段。${note}`,notice:`${targetIds===null?'项目':targets.length+' 个编辑对象'}时长已更新 · 总时长 ${duration()}s`};}if(/caption|subtitle|字幕|标题/.test(p)){let caption=prompt.replace(/.*[：“"「]/,'').replace(/[”"」]$/,'');if(caption===prompt)caption='A story in motion';if(targetIds===null)state.caption=caption;else targets.forEach(s=>s.caption=caption);return {response:`已为${scope}添加字幕。${note}`,notice:'字幕已应用至明确指定的范围'};}if(/remove|delete|删除|移除/.test(p)){if(targetIds===null){state.undoStack.pop();return {response:'请用 @ 引用要删除的分镜，并将用途设为「编辑」。浏览时选中的素材不会自动成为删除目标。',notice:'请明确删除对象'};}if(targets.length>=state.shots.length){state.undoStack.pop();return {response:'请至少保留一个分镜。引用记录已保留，本次未执行删除。'};}state.shots=state.shots.filter(s=>!targetIds.includes(s.id));state.time=.01;return {response:`已删除${scope}，并闭合时间线间隙。`,notice:'仅删除本条消息明确指定的分镜'};}state.undoStack.pop();return {response:`已记录你的创作说明。${references.length?'本条引用已固定保存，不会随画布选中项变化。':''}在此交互演示中，可尝试“调暖色”“缩短片段”“倒序”或“添加字幕”。`,notice:references.length?'引用已随消息保存':'基于当前项目理解指令'};},references);}
function attach(accept){const f=$('#file-input');f.accept=accept||'image/*,video/*,audio/*,.pdf,.txt,.md,.docx,.doc';f.click();}
const defaultExperts = [
  {name:'Video Director',description:'Plan and generate a video',icon:'studio'},
  {name:'Editing Specialist',description:'Refine pacing, cuts, and captions',icon:'scissors'},
  {name:'Storyboard Specialist',description:'Develop a shot-by-shot plan',icon:'canvas'}
];
const expertList = () => [...defaultExperts,...state.agents];

const skills = [
  {name:'Short drama',description:'Develop scripts, characters, scenes and episodes in Omni',icon:'studio'},
  {name:'Script outline',description:'Structure a video script',icon:'doc'},
  {name:'Shot list',description:'Plan shots and camera angles',icon:'chapters'},
  {name:'Caption polish',description:'Improve caption wording and readability',icon:'text'}
];
const composerMenus = {
  skills:{label:'Skill',search:'Search skills',icon:'sparkles',items:()=>skills},
  experts:{label:'Experts',search:'Search experts',icon:'bot',items:expertList}
};

function composerChoiceChips() {
  const chips = Object.entries(state.composerChoices).flatMap(([kind,names]) => names.map(name =>
    `<div class="composer-choice"><span>${icon(composerMenus[kind].icon)}${esc(name)}</span>
      <button type="button" data-remove-choice="${kind}" data-choice-name="${esc(name)}" aria-label="Remove ${esc(name)}">${icon('close')}</button></div>`
  ));
  return `<div class="composer-choice-list">${chips.join('')}</div>`;
}

function toggleComposerChoice(kind, name) {
  const choices = state.composerChoices[kind];
  const selected = !choices.includes(name);
  state.composerChoices[kind] = selected ? [...choices,name] : choices.filter(choice=>choice!==name);
  const list = $('.composer-choice-list');
  if (list) list.outerHTML = composerChoiceChips();
  return selected;
}

function showComposerAddMenu(anchor) {
  if ($('.composer-add-popover')) {
    closePopover();
    return;
  }
  const items = [
    {value:'attach',label:'上传文件',icon:'image'},
    {value:'attach-folder',label:'导入文件夹',icon:'folderOpen'}
  ];
  if (anchor.closest('.chat-composer') && state.page==='workspace') {
    items.push({value:'open-reference-picker',label:'Add to reference',icon:'quote'});
  }
  if (typeof getExecutionScheme==='function' && getExecutionScheme()==='plus-text') {
    items.push({separator:true},
      {value:'composer-gen-models',label:'生成模型',icon:'chip',submenu:true});
  }
  items.push({separator:true},
    {value:'composer-skills',label:'Skill',icon:'sparkles',submenu:true},
    {value:'composer-experts',label:'Experts',icon:'bot',submenu:true});
  popover(anchor,items);
  const menu = $('.popover');
  menu.classList.add('composer-add-popover');
  menu.querySelector('button')?.focus({preventScroll:true});
}

function composerMenuOptions(kind, query='') {
  const needle = query.trim().toLowerCase();
  const matches = composerMenus[kind].items().filter(item => item.name.toLowerCase().includes(needle));
  return matches.length ? matches.map(item => `<button type="button" data-composer-choice="${kind}" data-choice-name="${esc(item.name)}"
    aria-pressed="${state.composerChoices[kind].includes(item.name)}" title="${esc(item.description)}">
    ${icon(item.icon||'bot')}<span>${esc(item.name)}</span><span class="choice-check" aria-hidden="true">${icon('check')}</span></button>`).join('')
    : '<p class="composer-choice-empty">No matches</p>';
}

function closeComposerSubmenu() {
  const menu = $('.composer-choice-submenu');
  if (!menu) return null;
  const anchor = $(`[data-pop="composer-${menu.dataset.kind}"]`);
  menu.remove();
  anchor?.setAttribute('aria-expanded','false');
  return anchor;
}

function showComposerSubmenu(anchor, kind, focus = false) {
  const existing = $('.composer-choice-submenu');
  if (existing?.dataset.kind === kind) {
    if (focus) $('#composer-choice-search')?.focus({preventScroll:true});
    return;
  }
  closeComposerSubmenu();
  const {label,search} = composerMenus[kind];
  anchor.setAttribute('aria-expanded','true');
  anchor.parentElement.insertAdjacentHTML('afterend',`<section class="popover composer-choice-submenu" data-kind="${kind}" aria-label="${label}">
    <label class="composer-choice-search">${icon('search')}<input id="composer-choice-search" aria-label="${search}" placeholder="${search}"></label>
    <div class="composer-choice-options">${composerMenuOptions(kind)}</div>
    ${kind==='experts'?`<div class="popover-separator"></div>
      <button type="button" data-pop="create-agent">${icon('plus')}<span>Create expert</span></button>`:''}
  </section>`);
  const menu = $('.composer-choice-submenu');
  const parent = anchor.parentElement.getBoundingClientRect();
  const row = anchor.getBoundingClientRect();
  const width = menu.offsetWidth;
  const fitsRight = parent.right+width+5<=innerWidth;
  const fitsLeft = parent.left-width>=8;
  const left = fitsRight ? parent.right-3 : fitsLeft ? parent.left-width+3 : Math.min(parent.left,innerWidth-width-8);
  const top = fitsRight || fitsLeft ? row.top : (parent.bottom+menu.offsetHeight+5<=innerHeight ? parent.bottom+4 : parent.top-menu.offsetHeight-4);
  menu.style.left = `${Math.max(8,left)}px`;
  menu.style.top = `${Math.max(8,Math.min(top,innerHeight-menu.offsetHeight-8))}px`;
  if (focus) $('#composer-choice-search')?.focus({preventScroll:true});
}

function composerSubmenuKind(button) {
  const action = button?.dataset.pop;
  if (action==='composer-experts') return 'experts';
  if (action==='composer-skills') return 'skills';
  if (action==='composer-gen-models') return 'gen-models';
  return null;
}

document.addEventListener('pointerover', event => {
  if (event.pointerType!=='mouse') return;
  const item = event.target.closest('.composer-add-popover [data-pop]');
  const kind = composerSubmenuKind(item);
  if (!kind) return;
  if (kind==='gen-models') showPlusModelSubmenu(item);
  else showComposerSubmenu(item,kind);
});

function localAssetKind(file) {
  if (/\.(pdf|txt|md|docx|doc)$/i.test(file.name)) return 'document';
  const kind = file.type.split('/')[0];
  if (['image','video','audio'].includes(kind)) return kind;
  if (/\.(jpg|jpeg|png|gif|webp|avif|bmp|svg)$/i.test(file.name)) return 'image';
  if (/\.(mp4|mov|webm|m4v|ogv)$/i.test(file.name)) return 'video';
  if (/\.(mp3|wav|m4a|aac|flac|ogg|opus)$/i.test(file.name)) return 'audio';
  return null;
}

const maxLocalAssetSize = 100 * 1024 * 1024;

let folderPickerTrigger = '[data-action="composer-add-menu"]';

function openFolderPicker(action = 'composer-add-menu') {
  folderPickerTrigger = `[data-action="${action}"]`;
  $('#folder-input').click();
}

function reviewFolderFiles(files) {
  const trigger = folderPickerTrigger;
  const candidates = files.filter(file => localAssetKind(file) && file.size <= maxLocalAssetSize);
  if (!candidates.length) {
    toast('此文件夹没有可导入的素材');
    return;
  }
  const root = $('#popover-root');
  const anchor = $(trigger);
  const rect = anchor?.getBoundingClientRect();
  const folder = files[0].webkitRelativePath.split('/')[0];
  const skipped = files.length - candidates.length;
  const relativePath = file => file.webkitRelativePath.split('/').slice(1).join('/') || file.name;
  root.innerHTML = `<div class="popover folder-import-popover" role="dialog" aria-labelledby="folder-import-title">
    <form id="folder-import-form">
      <h2 id="folder-import-title" title="${esc(folder)}">${esc(folder || '导入素材')}</h2>
      <label class="folder-import-all"><input type="checkbox" checked>全选</label>
      <div class="folder-import-files">${candidates.map((file,i) => `<label title="${esc(relativePath(file))}"><input type="checkbox" value="${i}" checked><span>${esc(relativePath(file))}</span></label>`).join('')}</div>
      ${skipped ? `<p>${skipped} 个文件格式不支持或超过 100 MB</p>` : ''}
      <footer><button type="button">取消</button><button type="submit">导入 ${candidates.length} 个文件</button></footer>
    </form></div>`;
  const form = $('#folder-import-form');
  const panel = form.parentElement;
  const all = form.querySelector('.folder-import-all input');
  const rows = [...form.querySelectorAll('.folder-import-files input')];
  const submit = form.querySelector('[type="submit"]');
  const dismiss = () => {
    closePopover();
    $(trigger)?.focus({preventScroll:true});
  };
  form.addEventListener('change', e => {
    if (e.target === all) rows.forEach(row => { row.checked = all.checked; });
    const count = rows.filter(row => row.checked).length;
    all.checked = count === rows.length;
    all.indeterminate = count > 0 && count < rows.length;
    submit.textContent = count ? `导入 ${count} 个文件` : '导入';
    submit.disabled = !count;
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const selected = rows.filter(row => row.checked).map(row => candidates[Number(row.value)]);
    if (!selected.length) return;
    closePopover();
    if (anchor?.closest('.library-assets')) {
      state.libraryTab = 'Media';
      state.libraryFolder = 'Assets';
      state.libraryAssetPath = [];
      state.filter = 'all';
    }
    importFiles(selected);
    $(trigger)?.focus({preventScroll:true});
  });
  form.querySelector('[type="button"]').addEventListener('click', dismiss);
  panel.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    dismiss();
  });
  const below = rect ? innerHeight - rect.bottom - 16 : 0;
  const above = rect ? rect.top - 16 : 0;
  const openBelow = below >= panel.offsetHeight || below >= above;
  panel.style.left = `${Math.max(8,Math.min(rect?.left ?? 8,innerWidth-panel.offsetWidth-8))}px`;
  panel.style.top = `${Math.max(8,Math.min(openBelow ? (rect?.bottom ?? 8) + 7 : rect.top-panel.offsetHeight-7,innerHeight-panel.offsetHeight-8))}px`;
  all.focus({preventScroll:true});
}

async function importDroppedFiles(transfer) {
  const files = [...transfer.files];
  const entries = [...transfer.items]
    .filter(item=>item.kind==='file')
    .map(item=>({entry:item.webkitGetAsEntry?.(),file:item.getAsFile()}));
  if (!entries.some(({entry})=>entry?.isDirectory)) {
    importFiles(files);
    return;
  }

  const droppedFiles = [];
  const paths = new Map();
  let unreadable = 0;
  async function readEntry(entry) {
    try {
      if (entry.isFile) {
        const file = await new Promise((resolve,reject)=>entry.file(resolve,reject));
        droppedFiles.push(file);
        paths.set(file,entry.fullPath.replace(/^\//,''));
        return;
      }
      const reader = entry.createReader();
      while (true) {
        const batch = await new Promise((resolve,reject)=>reader.readEntries(resolve,reject));
        if (!batch.length) break;
        for (const child of batch) await readEntry(child);
      }
    } catch {
      unreadable++;
    }
  }
  for (const {entry,file} of entries) {
    if (entry) await readEntry(entry);
    else if (file) droppedFiles.push(file);
  }
  importFiles(droppedFiles,paths,unreadable);
  if (!droppedFiles.length && !unreadable) toast('文件夹中没有文件');
}

function importFiles(files, paths = new Map(), unreadable = 0, onImport = a=>state.attachments.push(a)) {
  let imported = 0, unsupported = 0, oversized = 0;
  let folderImportId;
  for (const file of files) {
    const kind = localAssetKind(file);
    if (!kind) {unsupported++;continue;}
    if (file.size > maxLocalAssetSize) {oversized++;continue;}
    const a = {origin:'source',id:'upload-'+crypto.randomUUID(),
      name:file.name.replace(/\.[^.]+$/,''),file:file.name,kind,
      url:URL.createObjectURL(file),duration:4};
    const path = paths.get(file) || file.webkitRelativePath;
    if (path) {
      a.relativePath = path;
      a.folderImportId = folderImportId ??= crypto.randomUUID();
    }
    if (kind==='video') {
      a.poster='data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="320" height="240"%3E%3Crect width="320" height="240" fill="%23313131"/%3E%3Cpath d="m140 90 50 30-50 30z" fill="%23d4d4d4"/%3E%3C/svg%3E';
      const video = document.createElement('video');
      video.muted = true;
      video.preload = 'auto';
      video.onloadeddata = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 320;
          canvas.height = 320*video.videoHeight/video.videoWidth;
          canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
          a.poster = canvas.toDataURL('image/jpeg',.85);
          a.duration = Math.min(20,Math.round(video.duration)||4);
          render();
        } catch {}
      };
      video.src = a.url;
    }
    if (kind==='document' && /\.doc$/i.test(file.name)) {
      a.previewError = '此格式暂不支持正文预览，请下载原文件查看，或导入 DOCX / PDF。';
    }
    const readText = /\.(txt|md)$/i.test(file.name) ? file.text() : /\.docx$/i.test(file.name) ? extractDocxText(file) : null;
    if (readText) readText.then(content=>{a.text=content;}).catch(()=>{
      a.previewError = '当前浏览器无法解析此文档，请下载原文件查看。';
    }).finally(()=>{if(state.previewAssetId===a.id)refreshProductPreview();});
    addWorkspaceAsset(a);
    if (!state.previewAssetId && state.page === 'workspace') {
      state.previewAssetId = a.id;
      state.selected = a.id;
    }
    onImport(a);
    imported++;
  }
  if (imported) { save(); render(); }
  if (imported || unsupported || oversized || unreadable) {
    const summary = [imported ? `已导入 ${imported} 个素材` : '没有可导入的素材'];
    if (unsupported) summary.push(`${unsupported} 个格式不支持`);
    if (oversized) summary.push(`${oversized} 个超过 100 MB`);
    if (unreadable) summary.push(`${unreadable} 项无法读取`);
    toast(summary.join(' · '));
  }
}
async function voice(overrideTarget) {
  const buttons = () => $$('[data-action="voice"],[data-inline-edit-voice]');
  if (recording) {
    speech?.stop();
    recording = false;
    buttons().forEach(button => button.classList.remove('recording'));
    return;
  }
  const targetId = overrideTarget || (state.page === 'home' ? 'home-prompt' : 'chat-prompt');
  const target = document.getElementById(targetId);
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    toast('当前浏览器不支持语音输入，请直接输入文字');
    target?.focus();
    return;
  }
  const prefix = target?.value.trim() || '';
  try {
    speech = new Recognition();
    speech.lang = 'zh-CN';
    speech.interimResults = true;
    speech.onresult = event => {
      const transcript = [...event.results].map(result => result[0].transcript).join('');
      const value = prefix ? prefix + ' ' + transcript : transcript;
      if (targetId === 'chat-prompt') state.chatDraft = value;
      else if (targetId === 'home-prompt') state.prompt = value;
      const input = overrideTarget ? target : document.getElementById(targetId);
      if (input?.isConnected) input.value = value;
      if (overrideTarget && input?.isConnected) input.dispatchEvent(new Event('input', {bubbles:true}));
      if (targetId === 'chat-prompt') updateReferenceSend();
    };
    speech.onend = () => {
      recording = false;
      buttons().forEach(button => button.classList.remove('recording'));
    };
    speech.onerror = () => toast('未能使用麦克风，请检查浏览器麦克风权限');
    speech.start();
    recording = true;
    buttons().forEach(button => button.classList.add('recording'));
    toast('正在聆听，再次点击麦克风结束');
  } catch {
    toast('语音输入暂不可用，请直接输入文字');
  }
}
function stopAudio(){audioNodes.forEach(n=>{try{n.stop();}catch{}});audioNodes=[];if(audioContext){audioContext.close();audioContext=null;}}
function audioPreview(){if(audioContext){stopAudio();const b=$('.audio-play');if(b)b.innerHTML=icon('play');return;}try{audioContext=new(window.AudioContext||window.webkitAudioContext)();const gain=audioContext.createGain();gain.gain.value=.035;gain.connect(audioContext.destination);[130.81,196,261.63].forEach((hz,i)=>{const osc=audioContext.createOscillator();osc.type='sine';osc.frequency.value=hz;osc.detune.value=i*3;osc.connect(gain);osc.start();audioNodes.push(osc);});$('.audio-play').innerHTML=icon('pause');}catch{toast('当前浏览器不支持音频试听');}}
function download(name,content,type='application/json'){const blob=content instanceof Blob?content:new Blob([content],{type});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);}
function exportModal(){stop();if(!state.shots.length){toast('当前项目还没有可导出的视频片段');return;}modal(`<h2>Export your creation</h2><p>One idea. Ready for its next chapter.</p><div class="export-summary"><img src="./assets/city.jpg" alt=""><div><strong>${esc(asset(state.activeProjectId||'project').name)}</strong><small>${state.shots.length} shots · ${duration()}s · 3:4 portrait</small></div></div><label for="export-format">Format</label><select id="export-format"><option value="webm">Preview video (.webm)</option><option value="json">Editable project (.json)</option><option value="html">Storyboard & notes (.html)</option></select><label for="export-quality">Resolution</label><select id="export-quality"><option value="720">720 × 960</option><option value="1080">1080 × 1440</option></select><div class="export-type-note" id="export-note">将当前静态分镜合成为可播放的视频预览，包含缓慢运镜与当前调色。视频在浏览器本地生成。</div><div class="modal-actions"><button data-action="close-modal">Cancel</button><button class="primary" data-action="start-export">Export</button></div>`);}
function projectJSON(){return {name:asset(state.activeProjectId||'project').name,version:1,type:'omni-agent-interaction-demo',aspectRatio:'3:4',duration:duration(),shots:state.shots,assets:state.assets.map(({url,...a})=>a),event:state.event,caption:state.caption,effect:state.visualEffect,transition:state.transition||'',overlayClips:state.overlayClips,audioClips:state.audioClips,textClips:state.textClips};}
async function startExport(){const format=$('#export-format').value,width=Number($('#export-quality').value);if(format==='json'){download(asset(state.activeProjectId||'project').name+'.json',JSON.stringify(projectJSON(),null,2));exportDone('Editable project downloaded','项目数据已下载，可用于查看分镜、时长和素材配置。');return;}if(format==='html'){const images=await Promise.all(state.shots.map(async s=>{try{const r=await fetch(img(s.asset));const b=await r.blob();return await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b);});}catch{return img(s.asset);}}));download(asset(state.activeProjectId||'project').name+'-Storyboard.html',`<!doctype html><html><meta charset="utf-8"><title>${esc(asset(state.activeProjectId).name)}</title><style>body{font:15px system-ui;background:#1d1d1d;color:#ddd;margin:5vw}h1{font-weight:500}main{display:grid;grid-template-columns:repeat(2,1fr);gap:20px}article{background:#292929;border:1px solid #444;border-radius:14px;overflow:hidden}img{width:100%;height:240px;object-fit:cover}section{padding:20px}p{color:#aaa;line-height:1.6}</style><h1>${esc(asset(state.activeProjectId).name)}</h1><p>${duration()} seconds · ${state.shots.length} shots · ${esc(state.request)}</p><main>${state.shots.map((s,i)=>`<article><img src="${images[i]}" alt="${esc(s.name)}"><section><h2>${esc(s.name)} · ${s.duration}s</h2><p>${esc(s.description)}</p></section></article>`).join('')}</main></html>`,'text/html');exportDone('Storyboard downloaded','包含图片与分镜说明的独立 HTML 文件已下载。');return;}if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){toast('当前浏览器不支持视频导出，可选择项目 JSON 或分镜 HTML');return;}$('#modal-root').dataset.exporting='true';const canvas=document.createElement('canvas');canvas.width=width;canvas.height=width*4/3;const ctx=canvas.getContext('2d');const images=await Promise.all(state.shots.map(s=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=img(s.asset);})));const stream=canvas.captureStream(24);const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));if(!mime){$('#modal-root').dataset.exporting='false';toast('当前浏览器不支持 WebM，请选择其他导出格式');return;}const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:width===1080?6000000:3000000}),chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=()=>{stream.getTracks().forEach(t=>t.stop());$('#modal-root').dataset.exporting='false';download(asset(state.activeProjectId||'project').name+'.webm',new Blob(chunks,{type:'video/webm'}));exportDone('Your preview is ready','可播放的 WebM 视频已下载，包含全部分镜与缓慢运镜。');};$('.modal').innerHTML=`<h2>Creating your preview</h2><p>Rendering locally in your browser. Keep this window open.</p><div class="export-progress"><i style="width:0%"></i></div><p id="render-progress">0% · ${duration()} seconds</p><div class="onboarding">${icon('lock')}Your media stays in your browser</div>`;recorder.start();const started=performance.now();const tick=setInterval(()=>{const elapsed=(performance.now()-started)/1000;const i=shotAt(elapsed),im=images[i];ctx.fillStyle='#1b1b1b';ctx.fillRect(0,0,canvas.width,canvas.height);if(im){ctx.save();ctx.filter=effectCSS(state.shots[i]);const scale=Math.max(canvas.width/im.width,canvas.height/im.height)*(1+(elapsed-shotStart(i))/Math.max(1,state.shots[i].duration)*.055);const w=im.width*scale,h=im.height*scale;ctx.drawImage(im,(canvas.width-w)/2,(canvas.height-h)/2,w,h);ctx.restore();}if(state.event||state.shots[i].caption||state.caption){ctx.fillStyle='white';ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=12;ctx.font=`${width/28}px sans-serif`;ctx.fillText(state.event?.title||state.shots[i].caption||state.caption,width/2,canvas.height*.86);if(state.event){ctx.font=`${width/48}px sans-serif`;ctx.fillText(`${state.event.date} · ${state.event.ticket}`,width/2,canvas.height*.91,width*.85);}ctx.shadowBlur=0;}const pct=Math.min(100,Math.round(elapsed/duration()*100));const bar=$('.export-progress i'),label=$('#render-progress');if(bar)bar.style.width=pct+'%';if(label)label.textContent=`${pct}% · ${fmt(elapsed)} / ${fmt(duration())}`;if(elapsed>=duration()){clearInterval(tick);recorder.stop();}},1000/24);}
function exportDone(title,desc){$('#modal-root').dataset.exporting='false';modal(`<div class="export-success">${icon('check')}<h2>${esc(title)}</h2><p>${esc(desc)}</p></div><div class="modal-actions"><button data-action="export">Export another format</button><button class="primary" data-action="close-modal">Done</button></div>`);}
function splitClip(){const i=shotAt(state.time),s=state.shots[i],offset=Math.round((state.time-shotStart(i))*10)/10;if(!s||offset<.5||s.duration-offset<.5){toast('请将播放头移到片段中间再分割');return;}snapshot();state.shots.splice(i,1,{...s,duration:offset},{...s,id:'shot-'+Date.now(),name:s.name+' B',duration:Math.round((s.duration-offset)*10)/10});save(true);render();toast('已在播放头处分割片段');}
function deleteSelected(){if(studioDeleteSelection())return;if(state.view==='canvas'&&canvasSelection().length>1)return;if(state.view==='canvas'&&!['project','draft'].includes(state.selected)){snapshot();const idx=state.assets.findIndex(a=>a.id===state.selected);if(idx>=0){state.assets.splice(idx,1);state.selected='project';render();toast('素材已从当前工作区移除');}return;}if(state.shots.length<2){toast('请至少保留一个分镜');return;}snapshot();state.shots.splice(state.shotIndex,1);state.time=.01;save(true);render();toast('选中分镜已删除');}
const actions={
 'launcher-home':returnToCapCutHome,
 'timeline-ai-edit':toggleTimelineAIEdit,
 'show-ai-library':showAILibrary,'product-action-menu':e=>popover(e,productMenuItems(productAsset()),productAsset().name),
 'timeline-zoom-in':()=>changeTimelineZoom((state.timelineZoom||1)+.25),'timeline-zoom-out':()=>changeTimelineZoom((state.timelineZoom||1)-.25),'timeline-expand':()=>{state.timelineExpanded=!state.timelineExpanded;$('.workspace')?.classList.toggle('timeline-expanded',state.timelineExpanded);updatePlayhead();},
 'reset-adjustments':()=>{state.colorAdjustments={brightness:1,contrast:1,saturate:1};render();},
 'reference-context-target':()=>{
   const target=state.referenceContextTarget;
   if(!target)return;
   if(target.kind==='canvas-clip'){if(target.anchor.isConnected)objectLocalEdit(target.anchor.closest('[data-node]'),target.anchor);return;}
   if(target.kind==='canvas'){
     if(state.view!=='canvas'||!target.anchor.isConnected||!quickNodeRef(target.anchor)) return;
     closeReferenceNote();
     closeReferencePicker();
     hideTextQuoteAction();
     selectCanvasNodes([target.id],false);
     syncCanvasAssetEditor({reopen:true,mode:'edit',focus:true});
     return;
   }
   if(target.kind==='player'){
     if(state.view!==target.view||target.previewId!==state.previewAssetId||!target.source.isConnected||!quickReferenceExists(target.reference))return;
     quickPause(target.source);
     clearQuickSelection();
     const r=target.source.getBoundingClientRect();
     openQuickInput([{...target.reference,previewId:state.previewAssetId}],'surface',{point:{x:target.anchor.left-r.left,y:target.anchor.top-r.top}});
     return;
   }
   if(target.kind==='shot'){openQuickInput(target.references||[target.reference],'clip',{source:target.anchor});return;}
   openReferenceNote(target.kind==='asset'?quickAssetRef(target.id):target.reference,target.anchor,{source:target.source});
 },
 'context-add-reference':()=>{const target=state.referenceContextTarget;if(target)addObjectReferences(target.references||[target.reference||captureAssetReference(target.id)]);},
 'close-reference-note':()=>closeReferenceNote(true),
 'open-reference-picker':openReferencePicker,'close-reference-picker':closeReferencePicker,'add-range-reference':addRangeReference,'reference-selected':referenceSelectedAsset,
 'composer-add-menu':showComposerAddMenu,
 'restore-canvas-focus':restoreCanvasFocus,
 'project-versions':openProjectVersions,
 'toggle-assets':()=>{state.assetsOpen=!state.assetsOpen;syncAssetsPanel();},
 home:()=>{stop();cancelChatRun();state.page='home';state.initialGeneration=null;state.minimized=false;render();},minimize:()=>{state.minimized=!state.minimized;render();},maximize:()=>{state.fullscreen=!state.fullscreen;state.minimized=false;render();if(state.view==='canvas')fitCanvas();},
 generate,'stop-chat-task':stopChatTask,play,undo:()=>undo(),redo:()=>undo(true),attach:()=>attach(),'attach-folder':()=>openFolderPicker(),'assets-import':()=>attach(),'add-image':()=>attach('image/*'),'add-video':()=>attach('video/*'),'add-audio':()=>attach('audio/*'),
 'create-agent':createAgent,'new-folder':newFolder,'add-track':()=>addTrack(),'add-audio-track':()=>addTrack('score'),'selected-preview':()=>openAsset(),'open-project':()=>openProductPreview('project'),'add-text':addText,'studio-open-or-create':openOrCreateDramaStudio,'studio-container-open':()=>studioContainerMenu('open'),'studio-container-delete':()=>studioContainerMenu('delete'),'studio-container-reference':()=>studioContainerMenu('reference'),'studio-delete-selected':()=>studioDeleteAssetDialog(state.selected),
 'close-modal':closeModal,'event-details':eventDetails,direction,variations,export:exportModal,'share-project':exportModal,'start-export':startExport,'audio-preview':audioPreview,
 'collapse-chat':button=>{
   const restoreFocus = button.matches(':focus-visible');
   const willExpand = state.chatCollapsed;
   state.chatCollapsed = !state.chatCollapsed;
   const activeProj = typeof getActiveProject === 'function' ? getActiveProject() : null;
   if (willExpand && activeProj && typeof clearProjectNotificationStatus === 'function') {
     clearProjectNotificationStatus(activeProj.id);
   }
   render();
   if (restoreFocus) $(state.chatCollapsed ? '.chat-reopen' : '.chat-collapse-button')?.focus({preventScroll:true});
 },
 'jump-chat-latest':button=>{
   if (button.matches(':focus-visible')) $('#chat-prompt')?.focus({preventScroll:true});
   scrollChat();
 },
 like:()=>{state.liked=state.liked==='like'?null:'like';render();toast(state.liked?'反馈已记录 · 喜欢这个结果':'已取消反馈');},dislike:()=>{state.liked=state.liked==='dislike'?null:'dislike';render();toast(state.liked?'反馈已记录，可以试试其他创作方向':'已取消反馈');},
 'copy-prompt':async()=>{try{await navigator.clipboard.writeText(state.request||state.prompt);toast('提示词已复制');}catch{toast('当前浏览器无法访问剪贴板');}},
 'generation-details':button=>{
   state.resultDetailsOpen = !state.resultDetailsOpen;
   button.setAttribute('aria-expanded', String(state.resultDetailsOpen));
   $('#assistant-result-details').hidden = !state.resultDetailsOpen;
 },
 'prompt-library':e=>popover(e,[{value:'prompt:Make the colors warmer',label:'Make the colors warmer',icon:'sparkles'},{value:'prompt:Shorten the sequence',label:'Shorten the sequence',icon:'scissors'},{value:'prompt:Reverse the shot order',label:'Reverse the shot order',icon:'redo'},{value:'prompt:Add captions',label:'Add captions',icon:'text'}],'Creative prompts'),

 'permission-menu':e=>popover(e,['Ask every time','Auto approve','Plan first'].map(label=>({value:'permission:'+label,label,icon:label==='Ask every time'?'hand':label==='Auto approve'?'check':'doc',checked:state.permission===label})),'Agent permissions · demo setting'),
 'chat-mode':e=>popover(e,['Auto','Plan','Create'].map(label=>({value:'chatmode:'+label,label,icon:label==='Auto'?'bot':label==='Plan'?'doc':'sparkles',checked:state.chatMode===label})),'Working mode'),
 'toggle-asset-layout':()=>{
   closePopover();
   applyAssetsDisplay('assetsLayout', assetsLayout() === 'grid' ? 'list' : 'grid');
 },
 'sort-menu':e=>popover(e,[['recent','最近更新','clock'],['name','名称 A–Z','sort']].map(([v,label,ic])=>({value:'sort:'+v,label,icon:ic,checked:state.sort===v})),'排序'),
 'filter-menu':e=>popover(e,[['all','All assets','folderOpen'],['project','Projects','scissors'],['video','Videos','video'],['image','Images','image'],['audio','Audio','audio'],['document','Documents','doc']].map(([v,label,ic])=>({value:'filter:'+v,label,icon:ic,checked:state.filter===v})),'Filter assets'),
 history:e=>popover(e,state.history.length?state.history.map((h,i)=>({value:'history:'+i,label:h.prompt.slice(0,35),description:new Date(h.date).toLocaleDateString('zh-CN'),icon:'clock'})):[{value:'home',label:'Start your first creation',icon:'plus'}],'Recent creations'),
 'preview-edit-menu':showPreviewEditMenu,
 'chapter-reprompt':repromptChapter,
 'chat-history':showWorkspaceConversations,
 'new-chat':newWorkspaceConversation,
 'project-switcher':e=>typeof showProjectSwitcher==='function'&&showProjectSwitcher(e),
 'new-project':()=>typeof startNewProject==='function'&&startNewProject(),
 'enter-blank-project':()=>typeof startNewProject==='function'&&startNewProject({skipToBlankWorkspace:true}),
 'new-project-timeline':()=>typeof startNewProjectInView==='function'&&startNewProjectInView('timeline'),
 'new-project-canvas':()=>typeof startNewProjectInView==='function'&&startNewProjectInView('canvas'),
 'toggle-project-sidebar':()=>typeof toggleProjectSidebar==='function'&&toggleProjectSidebar(),
 'open-projects-page':()=>typeof openProjectsPage==='function'&&openProjectsPage(),
 'open-assets-page':()=>typeof openAssetsPage==='function'&&openAssetsPage(),
 'create-library-element':()=>typeof openCreateElementModal==='function'&&openCreateElementModal(),
 'refresh-library':()=>{render();toast('资产库已同步最新内容');},
 'close-sidebar-overlay':()=>{if(typeof projectStore!=='undefined'){projectStore.sidebarOpenWorkspace=false;render();}},
 'confirm-running-guard':()=>{const fn=typeof pendingRunningGuard!=='undefined'?pendingRunningGuard:null;if(typeof pendingRunningGuard!=='undefined')pendingRunningGuard=null;closeModal();fn?.();},
 'focus-chat-input':()=>{state.chatCollapsed=false;render();$('#chat-prompt')?.focus({preventScroll:true});},
 voice,'zoom-in':()=>{state.canvasScale=Math.min(1.8,state.canvasScale*1.2);updateCanvas();},'zoom-out':()=>{state.canvasScale=Math.max(Math.min(.15,state.canvasScale),state.canvasScale/1.2);updateCanvas();},'fit-canvas':fitCanvas,
 'split-clip':splitClip,'delete-selected':deleteSelected,
 'download-document':()=>download('Storyboard-Notes.txt',state.shots.map(s=>`${s.name} · ${s.duration}s\n${s.description}`).join('\n\n'),'text/plain'),
 pet:()=>toast(['每个好故事，都从一个小小的想法开始。','喵，别忘了保存你的灵感。','试试把素材拖到画布或时间线上。'][Math.floor(Math.random()*3)]),
 help:()=>modal(`<h2>A space for every idea</h2><p>Explore the complete creation flow, from your first prompt to the final sequence.</p><div class="help-shortcuts"><span>新建项目</span><kbd>⌘ ⇧ N / ⌥ ⇧ N</kbd><span>在当前项目中新建会话</span><kbd>⌘ N / ⌥ N</kbd><span>Preview / Canvas / Timeline</span><kbd>1 / 2 / 3</kbd><span>Play / pause</span><kbd>Space</kbd><span>Undo / redo</span><kbd>⌘ Z / ⌘ ⇧ Z</kbd><span>Delete selected shot</span><kbd>⌫</kbd><span>Close a dialog</span><kbd>Esc</kbd><span>Send a message</span><kbd>Enter</kbd></div><p style="margin-top:20px;margin-bottom:0;font-size:10px">交互原型：素材与 AI 创作过程为演示；支持本地导入和真实文件导出。</p>`)
};
document.addEventListener('click',e=>{
 const undoEdit=e.target.closest('[data-undo-agent-edit]');
 if(undoEdit){undoAgentEdit(undoEdit);return;}
 const compare=e.target.closest('[data-compare-edit]');
 if(compare){openProjectComparison(compare);return;}
 if ($('.project-version-popover') && !e.target.closest('.project-version-popover,.project-version-trigger')) closePopover();
 const restoreVersion=e.target.closest('[data-restore-project-version]');
 if (restoreVersion) {restoreProjectVersion(restoreVersion);return;}
 const saveVersion=e.target.closest('[data-save-project-version]');
 if (saveVersion) {nameProjectVersion(saveVersion);return;}
 if ($('.preview-edit-menu') && !e.target.closest('.preview-edit-menu,.preview-edit-trigger')) closePopover();
 const productAction=e.target.closest('[data-product-action]');if(productAction){e.preventDefault();runProductAction(productAction.dataset.productAction,productAction.dataset.productId);return;}
 const artifactCard=e.target.closest('[data-open-artifact]');
 if(artifactCard){
   const id=artifactCard.dataset.openArtifact;
   if(studioRouteAsset(id))return;
   if (quickEdit.targets.length) clearQuickSelection();
   if(state.view==='canvas'){
     const node=$(`.canvas-world [data-node="${CSS.escape(id)}"]`);
     if(node)focusCanvasNode(node,false);
     else if(asset(id).dramaId)enterDramaStudio(asset(id).dramaId,id);
   }else if(state.view==='timeline') revealTimelineLibraryAsset(id);
   else openProductPreview(id);
   return;
 }
 const openProduct=e.target.closest('[data-open-product]');
 if(openProduct){
   const id=openProduct.dataset.openProduct;
   if (quickEdit.targets.length) clearQuickSelection();
   openProductPreview(id);
   return;
 }
 const productOperations=e.target.closest('[data-artifact-operations]');if(productOperations){artifactActionsMenu(productOperations,productOperations.dataset.artifactOperations);return;}
 const draftAsset = e.target.closest('[data-draft-asset]');
 if (draftAsset) {
   closePopover();
   addDraftReference(captureAssetReference(draftAsset.dataset.draftAsset), {consumeMention:false});
   return;
 }
 const savedProduct=e.target.closest('[data-library-product]');if(savedProduct){openLibraryProduct(savedProduct.dataset.libraryProduct);return;}
 const editNote=e.target.closest('[data-ref-note]');if(editNote){openReferenceNote(state.references.find(r=>r.id===editNote.dataset.refNote),editNote);return;}
 const refPick=e.target.closest('[data-reference-pick]');if(refPick){chooseReference(refPick.dataset.referencePick);return;}
 const refTab=e.target.closest('[data-reference-tab]');if(refTab){referencePicker.tab=refTab.dataset.referenceTab;referencePicker.active=0;renderReferencePicker(false);return;}
 const removeRef=e.target.closest('[data-ref-remove]');if(removeRef){state.references=state.references.filter(r=>r.id!==removeRef.dataset.refRemove);syncDraftReferences();return;}
 const roleRef=e.target.closest('[data-ref-role]');if(roleRef){const r=state.references.find(r=>r.id===roleRef.dataset.refRole);if(r&&r.target!=='range')r.role=r.role==='edit'?'reference':'edit';syncDraftReferences();return;}
 const shotRef=e.target.closest('[data-reference-shot]');if(shotRef){const s=state.shots[+shotRef.dataset.referenceShot];if(s)openReferenceNote(captureShotReference(s.id),shotRef);return;}
 const sentRef=e.target.closest('[data-message-ref]');if(sentRef){const [m,i]=sentRef.dataset.messageRef.split(':').map(Number);inspectMessageReference(m,i,sentRef);return;}
 const folderButton = e.target.closest('[data-asset-folder]');
 if (folderButton) {
   const id = folderButton.dataset.assetFolder;
   const open = folderButton.getAttribute('aria-expanded') !== 'true';
   if (open) expandedAssetFolders.add(id);
   else expandedAssetFolders.delete(id);
   folderButton.setAttribute('aria-expanded', String(open));
   folderButton.nextElementSibling.hidden = !open;
   folderButton.querySelector('.asset-folder-icon').outerHTML = icon(open ? 'folderOpen' : 'assetFolder', 'asset-folder-icon');
   return;
 }
 const openAssetButton=e.target.closest('[data-open-asset]');if(openAssetButton){state.assetsOpen=false;openAsset(openAssetButton.dataset.openAsset);return;}
 const audioButton=e.target.closest('[data-timeline-audio]');
 if(audioButton){toggleTimelineAudio(audioButton.dataset.timelineAudio);return;}
 const trackButton=e.target.closest('[data-timeline-insert]');
 if(trackButton){insertTimelineAsset(trackButton);return;}
 const choice = e.target.closest('[data-composer-choice]');
 if (choice) {
   const selected = toggleComposerChoice(choice.dataset.composerChoice,choice.dataset.choiceName);
   choice.setAttribute('aria-pressed',String(selected));
   return;
 }
 const removeChoice = e.target.closest('[data-remove-choice]');
 if (removeChoice) {
   closePopover();
   toggleComposerChoice(removeChoice.dataset.removeChoice,removeChoice.dataset.choiceName);
   ($('[data-remove-choice]') || $('[data-action="composer-add-menu"]'))?.focus({preventScroll:true});
   return;
 }
 const pop=e.target.closest('[data-pop]');if(pop){const val=pop.dataset.pop;const kind=composerSubmenuKind(pop);if(kind){if(kind==='gen-models')showPlusModelSubmenu(pop);else showComposerSubmenu(pop,kind,true);return;}const split=val.indexOf(':'),key=split<0?val:val.slice(0,split),v=split<0?'':val.slice(split+1);closePopover();if(key==='preview-edit'){openPreviewEdit(v,productAsset().id);}else if(key==='product'){const colon=v.indexOf(':');runProductAction(v.slice(0,colon),v.slice(colon+1));}else if(key==='artifact'){const colon=v.indexOf(':'),view=v.slice(0,colon),id=v.slice(colon+1);if(view==='canvas'&&asset(id).dramaId){enterDramaStudio(asset(id).dramaId,id);}else{selectProductAsset(id,false);setView(view);if(view==='canvas'){const node=$(`[data-node="${CSS.escape(id)}"]`);if(node)focusCanvasNode(node);}}}else if(key==='permission'){state.permission=v;render();}else if(key==='chatmode'){state.chatMode=v;render();}else if(key==='sort'||key==='filter'){applyAssetsDisplay(key,v);}else if(key==='prompt'){$('#chat-prompt').value=v;$('#chat-prompt').focus();updateReferenceSend();}else if(key==='history'&&v!==''){const h=state.history[+v];if(dramaSessions.has(h.mediaConversation)){openWorkspaceConversation(h.mediaConversation);return;}switchMediaConversation(h.mediaConversation||'legacy-'+h.date);chatScrollTop=null;state.mediaOnlyChat=false;state.request=h.prompt;state.initialGeneration=null;state.initialProgress=null;state.page='workspace';state.view='preview';state.messages=[];state.mediaOnlyChat=restoreMediaConversation();render();}else if(key==='conversation'){openWorkspaceConversation(v);}else if(key==='new-chat'){newWorkspaceConversation();}else if(key==='studio-transfer'){const a=asset(v),d=dramaById(a.dramaId);if(d){d.productionStarted=true;enterDramaStudio(d.id,v);}}else if(key==='view')setView(v);else if(key==='capsule-demo'&&typeof previewCapsuleStatus==='function')previewCapsuleStatus(v);else if(key==='reset-status-demo'&&typeof resetMultiProjectStatusShowcase==='function')resetMultiProjectStatusShowcase();else if(key==='download-project')download('Omni-Project.json',JSON.stringify(projectJSON(),null,2));else actions[key]?.(pop);return;}
 const act=e.target.closest('[data-action]');if(act){e.preventDefault();actions[act.dataset.action]?.(act);return;}
 const menu=e.target.closest('[data-menu]');if(menu){const items={File:[{value:'new-project',label:'新建项目 (⌘⇧N)',icon:'folder'},{value:'new-chat',label:'新建会话 (⌘N)',icon:'chat',disabled:state.page!=='workspace'},{separator:true},{value:'attach',label:'Import media…',icon:'folderOpen'},{value:'download-project',label:'Save project data',icon:'download'},{value:'export',label:'Export…',icon:'export'}],Edit:[{value:'undo',label:'Undo',icon:'undo'},{value:'redo',label:'Redo',icon:'redo'},{separator:true},{value:'delete-selected',label:'Delete selected shot',icon:'trash'}],View:[{value:'view:preview',label:'Preview',icon:'preview'},{value:'view:canvas',label:'Canvas',icon:'canvas'},{value:'view:timeline',label:'Timeline',icon:'scissors'},{separator:true},{value:'capsule-demo:idle',label:'最小化胶囊 · 默认态',icon:'omni'},{value:'capsule-demo:running-demo',label:'最小化胶囊 · Loading → 成功(3s)',icon:'clock'},{value:'capsule-demo:done',label:'最小化胶囊 · 成功态 (3s消失)',icon:'check'},{value:'capsule-demo:failed',label:'最小化胶囊 · 失败态',icon:'close'},{value:'capsule-demo:waiting',label:'最小化胶囊 · 待确认态',icon:'clock'},{separator:true},{value:'reset-status-demo',label:'重置多项目状态演示 (Recents/Projects)',icon:'history'}],Item:[{value:'add-text',label:'Add text',icon:'text'},{value:'new-folder',label:'New collection',icon:'folder'},{value:'split-clip',label:'Split selected clip',icon:'split'}],Window:[{value:'minimize',label:'Minimize',icon:'minus'},{value:'maximize',label:'Maximize / restore',icon:'fit'}],Help:[{value:'help',label:'Prototype guide & shortcuts',icon:'help'}]};popover(menu,items[menu.dataset.menu],menu.dataset.menu);return;}
 const agent=e.target.closest('[data-agent]');if(agent){closeMediaPanel();state.agent=agent.dataset.agent;render();$(`.home-task-option[data-agent="${state.agent}"]`)?.focus({preventScroll:true});return;}
 const suggestionType=e.target.closest('[data-home-suggestion-type]');
 if(suggestionType){
   const type=suggestionType.dataset.homeSuggestionType;
   homeSuggestionTypeByMode.set(state.agent,type);
   if(type==='short-drama'&&!state.composerChoices.skills.includes('Short drama')) state.composerChoices.skills.push('Short drama');
   render();
   $(`[data-home-suggestion-type="${type}"]`)?.focus({preventScroll:true});
   return;
 }
 const prompt=e.target.closest('[data-prompt]');if(prompt){state.prompt=prompt.dataset.prompt;$('#home-prompt').value=state.prompt;$('#home-prompt').focus();return;}
 const view=e.target.closest('[data-view]');if(view){setView(view.dataset.view);return;}
 const a=e.target.closest('[data-asset]');
 if(a){
   const id = a.dataset.asset;
   if (a.classList.contains('floating-asset-row')) chooseWorkspaceAsset(id);
   else {
     if (quickEdit.targets.length) clearQuickSelection();
     if (state.view !== 'timeline' || state.libraryFolder !== 'Assets' || !locateTimelineAsset(id)) selectAsset(id);
   }
   return;
 }
 const shot=e.target.closest('[data-shot]');if(shot){selectShot(+shot.dataset.shot);return;}
 const seekShot=e.target.closest('[data-seek-shot]');if(seekShot){selectShot(+seekShot.dataset.seekShot);return;}
 const trackShot=e.target.closest('[data-track-shot]');if(trackShot){selectShot(+trackShot.dataset.trackShot);return;}
 const tab=e.target.closest('[data-library-tab]');if(tab){state.libraryTab=tab.dataset.libraryTab;render();return;}
 const directory=e.target.closest('[data-library-directory]');
 if (directory) {
   const id = directory.dataset.libraryDirectory;
   const {trail} = libraryDirectoryContents(workspaceAssetEntries(libraryVisibleProducts('all')));
   const path = trail.map(folder => folder.id);
   const index = path.indexOf(id);
   state.libraryAssetPath = directory.hasAttribute('data-library-up')
     ? path.slice(0, -1)
     : index >= 0 ? path.slice(0, index + 1) : [...path, id];
   $('.library-assets').outerHTML = libraryMediaGrid();
   $('.library-breadcrumb button, .library-assets .asset-grid button')?.focus({preventScroll:true});
   return;
 }
 const folder=e.target.closest('[data-library-folder]');
 if (folder) {
   const name = folder.dataset.libraryFolder;
   if (name === 'Import') {attach();return;}
   state.libraryFolder = name;
   state.libraryAssetPath = [];
   state.filter = 'all';
   render();
   return;
 }
 const preset=e.target.closest('[data-preset]');if(preset){applyPreset(preset.dataset.preset);return;}
 const dir=e.target.closest('[data-direction]');if(dir){const before=projectEditState();snapshot();state.visualEffect=dir.dataset.direction;const comparison=recordAgentProjectEdit(state.activeProjectId,before);save(!!comparison);closeModal();state.messages.push({comparison,prompt:'Try a '+state.visualEffect.toLowerCase()+' direction',response:`I applied a ${state.visualEffect.toLowerCase()} visual treatment across the sequence. Your preview is updated.`,notice:state.visualEffect+' treatment applied'});setView('preview');scrollChat();return;}
 const remove=e.target.closest('[data-remove-attachment]');if(remove){state.attachments=state.attachments.filter(a=>a.id!==remove.dataset.removeAttachment);render();return;}
 if(e.target.classList.contains('modal-backdrop')){closeModal();return;}if(!e.target.closest('.popover'))closePopover();
});
function applyPreset(p){const tab=state.libraryTab;if(tab==='Text'){addText();return;}if(tab==='Audio'){addTrack('score');return;}snapshot();if(tab==='Effects'||tab==='Filters'){state.visualEffect=p;toast(`${p} 调色已应用`);}else if(tab==='Captions'){state.caption='A story in motion';toast('字幕样式已应用至预览');}else if(tab==='Transitions'){state.transition=p;toast(`${p} 转场已添加到分镜之间`);}else if(tab==='Stickers'){state.caption=p;toast('贴纸已添加至画面');}save(true);render();}
document.addEventListener('input',e=>{if(e.target.id==='timeline-zoom'){changeTimelineZoom(+e.target.value);return;}if(e.target.dataset.colorAdjust){state.colorAdjustments={...(state.colorAdjustments||{}),[e.target.dataset.colorAdjust]:+e.target.value/100};markAssetUpdated(state.activeProjectId);updatePlayhead();return;}if(e.target.id==='reference-search'){referencePicker.query=e.target.value;referencePicker.active=0;const options=$('.reference-options');if(options)options.innerHTML=referenceOptionsHTML();positionReferencePicker();return;}if(e.target.id==='assets-search'){state.assetsQuery=e.target.value;const content=$('.floating-assets-content');if(content)content.innerHTML=floatingAssetsList();return;}if(e.target.id==='composer-choice-search'){const menu=e.target.closest('.composer-choice-submenu');$('.composer-choice-options',menu).innerHTML=composerMenuOptions(menu.dataset.kind,e.target.value);return;}if(e.target.id==='home-prompt')state.prompt=e.target.value;if(e.target.id==='chat-prompt'){state.chatDraft=e.target.value;updateReferenceSend();updateMentionPicker(e.target);}if(e.target.matches('.progress-range'))seek(+e.target.value);if(e.target.matches('.zoom-range')){const clips=$('.simple-clips');clips.style.transform=`scaleX(${e.target.value})`;clips.style.transformOrigin='left center';clips.parentElement.style.overflow='hidden';}if(e.target.id==='clip-scale'){const s=state.shots[state.shotIndex];if(s)s.scale=+e.target.value;$('#scale-value').textContent=e.target.value+'%';updatePlayhead();save(true);}if(e.target.id==='clip-volume'){const s=state.shots[state.shotIndex];if(s)s.volume=+e.target.value;$('#volume-value').textContent=e.target.value+'%';save(true);}});
document.addEventListener('change',e=>{if(e.target.matches('#file-input,#folder-input')){const files=Array.from(e.target.files);e.target.value='';if(files.length){if(e.target.id==='folder-input')reviewFolderFiles(files);else importFiles(files);}}if(e.target.id==='export-format'){const val=e.target.value;$('#export-note').textContent=val==='webm'?'将静态分镜合成为可播放的视频预览，包含缓慢运镜与当前调色。视频在浏览器本地生成。':val==='json'?'导出完整分镜、时长、素材和画面配置，便于后续开发或还原交互。':'导出包含内嵌素材图片与分镜说明的独立 HTML 文件，可离线浏览。';$('#export-quality').disabled=val!=='webm';}});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='workspace-edit-form'){submitPreviewEdit(e.target);return;}if(e.target.id==='project-version-save-form'){saveCurrentProjectVersion(e.target);return;}if(e.target.id==='reference-note-form'){commitReferenceNote();return;}if(e.target.id==='reprompt-form'){submitProductReprompt(e.target);return;}if(e.target.id==='chat-form'){sendChat();return;}if(e.target.id==='agent-form'){const name=$('#agent-name').value.trim(),description=$('#agent-description').value.trim();if(!name||!description)return;if(expertList().some(a=>a.name.toLowerCase()===name.toLowerCase())||['Omni mode','Edit Mode','Generation mode'].includes(name)){toast('这个 Agent 名称已存在');return;}state.agents.push({name,description});state.composerChoices.experts.push(name);save();closeModal();render();$(state.page==='home'?'#home-prompt':'#chat-prompt')?.focus({preventScroll:true});toast(`已创建 ${name}`);}if(e.target.id==='collection-form'){const name=$('#collection-name').value.trim();if(!name)return;const id='collection-'+Date.now();addWorkspaceAsset({id,name,file:name+'.collection',kind:'project',origin:'source',image:'city',duration:duration(),shots:state.shots.map((s,j)=>({...s,id:id+'-shot-'+j})),projectSettings:{caption:state.caption,event:state.event,effect:state.visualEffect}});state.selected=id;closeModal();setView('canvas');toast('素材集合已创建，可在画布中拖动');}if(e.target.id==='text-form'){const text=$('#title-text').value.trim();if(!text)return;snapshot();state.textClips.push({id:'text-'+Date.now(),text});state.caption=text;save(true);closeModal();render();toast('文字已添加到画布与视频预览');}if(e.target.id==='event-form'){const before=projectEditState();snapshot();const rawDate=$('#event-date').value;state.event={title:$('#event-title').value.trim(),rawDate,date:new Date(rawDate+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}),ticket:$('#event-ticket').value.trim()};const comparison=recordAgentProjectEdit(state.activeProjectId,before);state.messages.push({comparison,prompt:'Add event details',response:'Your event title, date, and ticket details are now on the video.',notice:'Event details applied to preview'});save(!!comparison);closeModal();setView('preview');scrollChat();}});
document.addEventListener('keydown',e=>{if(!isOmniAgentRoute())return;if(handleReferenceNoteKey(e)||handleReferenceKey(e))return;if(e.target.matches('video,audio'))return;if(e.target.closest('button')&&(e.key==='Enter'||e.key===' '))return;const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);if(e.key==='Escape'){if($('.preview-edit-menu')){e.preventDefault();closePopover();$('.preview-edit-trigger')?.focus();return;}if($('.project-version-popover')){closePopover();$('.project-version-trigger')?.focus();return;}const submenuAnchor=closeComposerSubmenu();if(submenuAnchor){e.preventDefault();submenuAnchor.focus();return;}if($('.composer-add-popover')){e.preventDefault();closePopover();$('[data-action="composer-add-menu"]')?.focus();return;}if(state.assetsOpen&&!$('.modal')){closePopover();state.assetsOpen=false;syncAssetsPanel();$('.workspace-assets-trigger')?.focus();return;}if(state.view==='canvas'&&state.canvasFocusOrigin&&!$('.modal')){restoreCanvasFocus();return;}if(state.view==='canvas'&&canvasSelection().length>1&&!$('.modal')){selectCanvasNodes([]);return;}closePopover();closeModal();return;}if(typing){if(e.key==='Enter'&&!e.shiftKey&&e.target.id==='home-prompt'){e.preventDefault();generate();}if(e.key==='Enter'&&!e.shiftKey&&e.target.id==='chat-prompt'){e.preventDefault();sendChat();}return;}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo(e.shiftKey);return;}if(state.page!=='workspace')return;if(e.key===' '){e.preventDefault();play();}if(['1','2','3'].includes(e.key))setView({1:'preview',2:'canvas',3:'timeline'}[e.key]);if(['Delete','Backspace'].includes(e.key)){e.preventDefault();deleteSelected();}if(e.key==='ArrowRight'){e.preventDefault();seek(state.time+.5);}if(e.key==='ArrowLeft'){e.preventDefault();seek(state.time-.5);}});
document.addEventListener('dblclick', e => {
  const node = e.target.closest('[data-node]');
  const assetRow = e.target.closest('[data-asset]');
  if (state.view === 'canvas' && (node || assetRow)) {
    const target = node || $(`[data-node="${CSS.escape(assetRow.dataset.asset)}"]`);
    if (target) {
      if (state.assetsOpen) {
        state.assetsOpen = false;
        syncAssetsPanel();
      }
      focusCanvasNode(target);
      return;
    }
  }
  if (assetRow) {
    openAsset(assetRow.dataset.asset);
    return;
  }
  const overlay = e.target.closest('[data-overlay]');
  if (overlay) {
    snapshot();
    state.overlayClips.splice(+overlay.dataset.overlay, 1);
    save(true);
    render();
    toast('叠加素材已移除');
  }
});
let dragData=null;
document.addEventListener('dragstart',e=>{const s=e.target.closest('[data-shot],[data-seek-shot],[data-track-shot]'),a=e.target.closest('[data-asset]');if(s){dragData={type:'shot',index:+(s.dataset.shot??s.dataset.seekShot??s.dataset.trackShot)};}else if(a){dragData={type:'asset',id:a.dataset.asset};}if(dragData){e.dataTransfer.setData('application/json',JSON.stringify(dragData));e.dataTransfer.effectAllowed='copyMove';}});
document.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')&&e.target.closest('.home-composer,.chat-composer')){e.preventDefault();e.dataTransfer.dropEffect='copy';return;}if(e.target.closest('.track-lane,.shot-card,.stage')){e.preventDefault();e.dataTransfer.dropEffect=dragData?.type==='shot'?'move':'copy';e.target.closest('.track-lane,.shot-card')?.classList.add('drop-active','drag-over');}});
document.addEventListener('dragleave',e=>{e.target.closest('.track-lane,.shot-card')?.classList.remove('drop-active','drag-over');});
document.addEventListener('dragend',()=>{$$('.drop-active,.drag-over').forEach(e=>e.classList.remove('drop-active','drag-over'));dragData=null;});
document.addEventListener('drop',e=>{e.preventDefault();$$('.drop-active,.drag-over').forEach(e=>e.classList.remove('drop-active','drag-over'));if(e.dataTransfer.types.includes('Files')){void importDroppedFiles(e.dataTransfer);return;}let d=dragData;try{d=JSON.parse(e.dataTransfer.getData('application/json'));}catch{}if(!d)return;const target=e.target.closest('[data-shot],[data-track-shot],[data-seek-shot]'),track=e.target.closest('[data-track]');if(d.type==='shot'&&target){const j=+(target.dataset.shot??target.dataset.trackShot??target.dataset.seekShot);if(d.index!==j){snapshot();const [s]=state.shots.splice(d.index,1);state.shots.splice(j,0,s);seek(shotStart(j));save(true);render();toast('分镜顺序已更新，三种视图已同步');}}else if(d.type==='asset'&&track){const a=asset(d.id);if(track.dataset.track.startsWith('a')&&a.kind!=='audio'){toast('请把音频素材拖到音轨');return;}if(track.dataset.track.startsWith('v')&&a.kind==='audio'){toast('请把音频素材拖到音轨');return;}addTrack(d.id,track.dataset.track);}else if(d.type==='asset'&&e.target.closest('.preview-timeline')){state.assetsOpen=false;addTrack(d.id,'v1');}else if(d.type==='asset'&&e.target.closest('.canvas-viewport')){state.selected=d.id;const vp=$('.canvas-viewport').getBoundingClientRect();state.positions[d.id]=[(e.clientX-vp.left-state.canvasX)/state.canvasScale,(e.clientY-vp.top-state.canvasY)/state.canvasScale];render();toast('素材已放到画布');}dragData=null;});
let pointer=null,ignoreAssetClickUntil=0;
document.addEventListener('pointerdown',e=>{if(e.button!==0&&!(e.button===1&&e.target.closest('.canvas-viewport')))return;const trim=e.target.closest('[data-trim]');if(trim){e.preventDefault();e.stopPropagation();const i=+trim.dataset.trim;pointer={type:'trim',i,x:e.clientX,initial:state.shots[i].duration,changed:false};return;}const ruler=e.target.closest('.multi-ruler');if(ruler){const r=ruler.getBoundingClientRect();seek((e.clientX-r.left)/r.width*timelineSpan());return;}beginCanvasGesture(e);
});

let canvasGroup = [];
function canvasSelection() {
  return canvasGroup.includes(state.selected) ? canvasGroup : state.selected ? [state.selected] : [];
}

function selectCanvasNodes(ids, updateEditor = true) {
  canvasGroup = ids;
  state.selected = ids.at(-1) || '';
  $$('.canvas-node').forEach(node => node.classList.toggle('selected', ids.includes(node.dataset.node)));
  $$('.asset-item').forEach(item => item.classList.toggle('selected', ids.includes(item.dataset.asset)));
  refreshCanvasProductToolbar();
  syncStudioAssetSelection();
  if (updateEditor) syncCanvasAssetEditor();
}

document.addEventListener('click', event => {
  const node=event.target.closest('.canvas-world [data-node]');
  if(node && event.button===0 && !event.shiftKey && !event.metaKey && !event.ctrlKey && !event.altKey) {
    if(event.detail===0) selectCanvasNodes([node.dataset.node]);
    syncCanvasAssetEditor({reopen:true});
  }
});
document.addEventListener('keydown', event => {
  if(event.key!=='Enter'||!event.target.matches('.canvas-world [data-node]')) return;
  event.preventDefault();
  selectCanvasNodes([event.target.dataset.node]);
  syncCanvasAssetEditor({reopen:true,focus:true});
});

function beginCanvasGesture(event) {
  const viewport = event.target.closest('.canvas-viewport');
  if (!viewport) return;
  if (event.target.closest('button,input,textarea,select,a')) return;
  event.preventDefault();
  const {clientX: x, clientY: y} = event;
  const node = event.target.closest('[data-node]');
  const additive = event.shiftKey || event.metaKey || event.ctrlKey;
  if (event.altKey || event.button === 1) {
    pointer = {type:'pan', x, y, initial:[state.canvasX, state.canvasY]};
    viewport.classList.add('panning');
    return;
  }
  if (!node) {
    pointer = {type:'marquee', x, y, viewport, initial:canvasSelection(), additive};
    return;
  }
  const id = node.dataset.node;
  const selected = canvasSelection();
  if (additive) {
    selectCanvasNodes(selected.includes(id) ? selected.filter(item => item !== id) : [...selected, id]);
    return;
  }
  const keepGroup = selected.includes(id) && selected.length > 1;
  if (!keepGroup) selectCanvasNodes([id]);
  const nodes = $$('.canvas-node').filter(item => canvasSelection().includes(item.dataset.node));
  pointer = {
    type:'node', id, x, y, moved:false, keepGroup,
    nodes:nodes.map(item => ({item, x:parseFloat(item.style.left), y:parseFloat(item.style.top)}))
  };
}

function updateCanvasMarquee(gesture, event) {
  if (!gesture.box && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 4) return;
  if (!gesture.box) {
    gesture.box = document.createElement('div');
    gesture.box.className = 'canvas-marquee';
    gesture.viewport.append(gesture.box);
  }
  const viewport = gesture.viewport.getBoundingClientRect();
  const x = Math.max(viewport.left, Math.min(viewport.right, event.clientX));
  const y = Math.max(viewport.top, Math.min(viewport.bottom, event.clientY));
  const left = Math.min(x, gesture.x), right = Math.max(x, gesture.x);
  const top = Math.min(y, gesture.y), bottom = Math.max(y, gesture.y);
  Object.assign(gesture.box.style, {
    left:left - viewport.left + 'px', top:top - viewport.top + 'px',
    width:right - left + 'px', height:bottom - top + 'px'
  });
  const hits = $$('.canvas-node').filter(node => {
    const rect = node.getBoundingClientRect();
    return rect.left < right && rect.right > left && rect.top < bottom && rect.bottom > top;
  }).map(node => node.dataset.node);
  selectCanvasNodes(gesture.additive ? [...new Set([...gesture.initial, ...hits])] : hits,false);
}

document.addEventListener('pointermove',e=>{if(!pointer)return;const p=pointer;if(p.type==='floating-asset'){p.moved=p.moved||Math.hypot(e.clientX-p.x,e.clientY-p.y)>7;if(p.moved){let ghost=$('.floating-drag-ghost');if(!ghost){document.body.insertAdjacentHTML('beforeend',`<div class="floating-drag-ghost">${icon('plus')}${esc(asset(p.id).name)}</div>`);ghost=$('.floating-drag-ghost');}ghost.style.left=e.clientX+13+'px';ghost.style.top=e.clientY+13+'px';$('.preview-timeline')?.classList.add('asset-drop-target');}return;}if(p.type==='pan'){state.canvasX=p.initial[0]+e.clientX-p.x;state.canvasY=p.initial[1]+e.clientY-p.y;updateCanvas();}if(p.type==='marquee'){updateCanvasMarquee(p,e);return;}if(p.type==='node'){
  const dx=(e.clientX-p.x)/state.canvasScale,dy=(e.clientY-p.y)/state.canvasScale;
  p.moved ||= Math.hypot(e.clientX-p.x,e.clientY-p.y)>3;
  if(!p.moved)return;
  for(const entry of p.nodes){
    const x=entry.x+dx,y=entry.y+dy;
    state.positions[entry.item.dataset.node]=[x,y];
    entry.item.style.left=x+'px';
    entry.item.style.top=y+'px';
  }
  positionCanvasProductToolbar();queueQuickPosition();
}if(p.type==='trim'){if(!p.changed){snapshot();p.changed=true;}const lane=$('.track-lane'),sec=(e.clientX-p.x)/(lane?.clientWidth||500)*timelineSpan();state.shots[p.i].duration=Math.max(1,Math.min(20,Math.round((p.initial+sec)*2)/2));$$(`[data-track-shot="${p.i}"]`).forEach(n=>n.style.width=state.shots[p.i].duration/timelineSpan()*100+'%');}});
document.addEventListener('pointerup',e=>{if(pointer?.type==='marquee'){
  if(!pointer.box&&!pointer.additive)selectCanvasNodes([]);
  pointer.box?.remove();
  syncCanvasAssetEditor();
}
if(pointer?.type==='node'&&pointer.keepGroup&&!pointer.moved)selectCanvasNodes([pointer.id]);
if(pointer?.type==='floating-asset'){const p=pointer;pointer=null;$('.floating-drag-ghost')?.remove();$('.preview-timeline')?.classList.remove('asset-drop-target');if(p.moved){ignoreAssetClickUntil=Date.now()+250;if(document.elementFromPoint(e.clientX,e.clientY)?.closest('.preview-timeline')){state.assetsOpen=false;addTrack(p.id,'v1');}else toast('将素材拖到下方分镜条以加入序列');}return;}if(pointer?.type==='trim'){save(true);render();toast(`片段时长已调整为 ${state.shots[pointer.i].duration}s`);}pointer=null;$('.canvas-viewport')?.classList.remove('panning');});
document.addEventListener('wheel',e=>{if(!e.target.closest('.canvas-viewport'))return;e.preventDefault();if(e.ctrlKey||e.metaKey){const rect=$('.canvas-viewport').getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top,old=state.canvasScale;state.canvasScale=Math.max(Math.min(.15,old),Math.min(1.8,old*(e.deltaY>0?.94:1.06)));state.canvasX=x-(x-state.canvasX)*state.canvasScale/old;state.canvasY=y-(y-state.canvasY)*state.canvasScale/old;}else{state.canvasX-=e.deltaX;state.canvasY-=e.deltaY;}updateCanvas();},{passive:false});
document.addEventListener('contextmenu', event => {
  if (playerContextMenu(event)) return;
  const viewport=event.target.closest('.canvas-viewport');
  if(viewport&&!state.studioId&&!event.target.closest('[data-node],[data-studio-node],button,input,textarea')){
    event.preventDefault();
    const bounds=viewport.getBoundingClientRect();
    state.pendingStudioNodePosition=[(event.clientX-bounds.left-state.canvasX)/state.canvasScale,(event.clientY-bounds.top-state.canvasY)/state.canvasScale];
    popover({getBoundingClientRect:()=>({left:event.clientX,top:event.clientY,bottom:event.clientY})},[
      {value:'add-image',label:'Image',icon:'image'},
      {value:'add-video',label:'Video',icon:'video'},
      {value:'add-audio',label:'Audio',icon:'audio'},
      {value:'add-text',label:'Text',icon:'text'},
      {separator:true},
      {value:'studio-open-or-create',label:dramaSessions.get(mediaConversation)&&!dramaSessions.get(mediaConversation).deleted?'Open Short Drama Studio':'New Short Drama Studio',icon:'canvas'}
    ],'Add node');
    return;
  }
  const storyboard=event.target.closest('[data-canvas-shot]');
  if(storyboard){event.preventDefault();state.referenceContextTarget={kind:'canvas-clip',anchor:storyboard,reference:quickStoryboardRef(storyboard.closest('[data-node]'),storyboard)};popover({getBoundingClientRect:()=>({left:event.clientX,top:event.clientY,bottom:event.clientY})},[{value:'reference-context-target',label:'Edit with AI',icon:'sparkles'},{value:'context-add-reference',label:'Add to reference',icon:'quote'}]);return;}
  const canvasNode = event.target.closest('.canvas-world [data-node]');
  const shotItem = canvasNode ? null : event.target.closest(quickClipSelector);
  const item = canvasNode || event.target.closest('[data-asset],[data-node]');
  const anchor = shotItem || item;
  if (!anchor) return;
  event.preventDefault();

  const rect = anchor.getBoundingClientRect();
  const x = event.clientX || rect.left + Math.min(rect.width / 2, 80);
  const y = event.clientY || rect.top + Math.min(rect.height / 2, 30);
  const menuAnchor = {getBoundingClientRect: () => ({left:x, top:y, bottom:y})};
  const editItem = {value:'reference-context-target', label:'Edit with AI', icon:'sparkles'};

  if (shotItem) {
    const refs=clipReferencesForContext(shotItem);
    if(!refs.length)return;
    const ref=quickElementRef(shotItem);
    state.referenceContextTarget = {kind:'shot', reference:ref, references:refs, anchor:shotItem};
    popover(menuAnchor, [editItem,{value:'context-add-reference',label:'Add to reference',icon:'quote'}], refs.length>1?`${refs.length} clips selected`:ref.label);
    return;
  }

  const id = item.dataset.asset || item.dataset.node;
  state.selected = id;
  if (state.view === 'canvas' && !canvasSelection().includes(id)) selectCanvasNodes([id],!!canvasNode);
  state.referenceContextTarget = canvasNode ? {kind:'canvas',id,anchor} : {kind:'asset',id,reference:captureAssetReference(id),anchor};
  popover(menuAnchor, [
    ...(canvasNode&&canvasSelection().length===1&&asset(id).kind!=='project'?[editItem]:[]),
    {value:'context-add-reference',label:'Add to reference',icon:'quote'},
    {value:'selected-preview', label:'Preview', icon:'preview'},
    {separator:true},
    ...productMenuItems(asset(id)),
    ...(asset(id).dramaId?[{separator:true},{value:'studio-delete-selected',label:'Delete asset…',icon:'trash'}]:[])
  ]);
});
window.addEventListener('resize',()=>{if($('.preview-edit-menu'))closePopover();if(state.view==='canvas')updateCanvas();positionAssetsPanel();updatePlayhead();});
initializeProducts();
restoreShortDrama();
restoreProductProjects();
if (typeof initProjectSessions === 'function') initProjectSessions();
render();

document.addEventListener('click',e=>{if(Date.now()<ignoreAssetClickUntil){e.preventDefault();e.stopImmediatePropagation();return;}if(state.assetsOpen&&!(state.studioId&&e.target.closest('.canvas-viewport,.canvas-floating-actions,#quick-edit-root,.studio-workspace-nav'))&&!e.target.closest('.floating-assets,.assets-trigger,.view-switch,.popover,.modal-backdrop,#file-input,#folder-input,.reference-picker')){state.assetsOpen=false;syncAssetsPanel();}},{capture:true});

document.addEventListener('pointercancel',()=>{if(pointer?.type==='marquee'){pointer.box?.remove();selectCanvasNodes(pointer.initial);pointer=null;}if(pointer?.type==='floating-asset'){pointer=null;$('.floating-drag-ghost')?.remove();$('.preview-timeline')?.classList.remove('asset-drop-target');}});

document.addEventListener('click',e=>{if(referencePicker.open&&!e.target.closest('.reference-picker,[data-action="open-reference-picker"],.popover'))closeReferencePicker();},{capture:true});
window.addEventListener('resize',()=>{if(referencePicker.open)positionReferencePicker();});

document.addEventListener('scroll',e=>{if(e.target.matches?.('.multi-tracks')){const ruler=$('.multi-ruler');if(ruler)ruler.style.transform=`translateX(${-e.target.scrollLeft}px)`;}},{capture:true});
