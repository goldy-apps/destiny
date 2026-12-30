(function shell(){
 const nav=document.getElementById('destiny-nav'),old=document.getElementById('destiny-root'),home=document.getElementById('destiny-home'),mh=document.getElementById('meihua-root'),ai=document.getElementById('destiny-ai'),adapter=window.GoldyOnboardingAdapter;
 let lang='zh',tab='ai';
 const sceneIds=['forest-stairs','coast-stairs','city-stairs','forest','coast','city'];const sceneFrame=home.querySelector('iframe'),sceneHost=document.getElementById('destinyScene'),sceneStatus=document.getElementById('destinyHomeStatus');
 const sceneAsset=id=>'/memory/angel-home/assets/v39-scene-'+id+'.webp';
 let scene='forest-stairs',frameReady=false,lastHeight=0,lastCrop=0,sceneModal=false,frameFailed=false,loadTimer;
 function updateScene(id){if(!sceneIds.includes(id))return;scene=id;document.documentElement.style.setProperty('--destiny-home-scene',`url('${sceneAsset(scene)}')`);}
 try{updateScene(JSON.parse(localStorage.getItem('goldy.destiny.companions.v1')||'{}').scene||scene)}catch{updateScene(scene)}
 function applySceneHeight(){if(!lastHeight)return;sceneHost.style.setProperty('--scene-frame-height',lastHeight+'px');sceneHost.style.setProperty('--scene-height',(sceneModal?lastHeight:lastCrop||lastHeight)+'px')}
 function sendHome(){if(!frameReady)return;const w=sceneFrame.contentWindow;if(!w)return;w.postMessage({type:'goldy-shared-home-language',lang},location.origin);w.postMessage({type:'goldy-shared-home-theme',theme:document.body.dataset.goldyActiveTheme||'purple'},location.origin);w.postMessage({type:'goldy-shared-home-request'},location.origin)}
 function openScene(){if(!sceneFrame.getAttribute('src')||frameFailed){frameFailed=false;frameReady=false;sceneFrame.src=sceneFrame.dataset.src;clearTimeout(loadTimer);sceneStatus.hidden=true;loadTimer=setTimeout(()=>{if(!frameReady){sceneStatus.textContent=t('天使之家加载时间较长，请重新打开我的页面。','Angel home is taking longer to load. Reopen Me to retry.');sceneStatus.hidden=false;frameFailed=true}},15000)}else sendHome()}
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==sceneFrame.contentWindow)return;const d=e.data;
  if(d?.type==='goldy-shared-home-ready'){frameReady=true;frameFailed=false;clearTimeout(loadTimer);sceneStatus.hidden=true;sendHome();center();requestAnimationFrame(refreshMenu);return}
  if(d?.type==='goldy-shared-home-error'){frameReady=false;frameFailed=true;clearTimeout(loadTimer);sceneStatus.textContent=t('天使之家未加载成功，请重新打开我的页面。','Angel home failed to load. Reopen Me to retry.');sceneStatus.hidden=false;return}
  if(d?.type==='goldy-shared-home-scene'){updateScene(d.scene);/* A scene must never overwrite the selected app palette. */}
  if(d?.type==='goldy-shared-home-size'&&Number.isFinite(d.height)&&d.height>0&&d.height<10000){lastHeight=Math.ceil(d.height);lastCrop=Number.isFinite(d.contentHeight)&&d.contentHeight>0&&d.contentHeight<=lastHeight?Math.ceil(d.contentHeight):lastHeight;applySceneHeight()}
  if(d?.type==='goldy-shared-home-modal'){sceneModal=d.open===true;applySceneHeight()}
 });
 window.addEventListener('storage',e=>{if(e.key==='goldy.destiny.companions.v1'){try{updateScene(JSON.parse(e.newValue||'{}').scene||'forest-stairs')}catch{}}});
 window.addEventListener('goldy:themechange',sendHome);new MutationObserver(sendHome).observe(document.body,{attributes:true,attributeFilter:['data-goldy-active-theme']});
 const modalViewport=()=>{const v=window.visualViewport;if(!v||Math.abs(v.scale-1)>.01)return;for(const [k,val] of [['top',v.offsetTop],['left',v.offsetLeft],['width',v.width],['height',v.height]])document.documentElement.style.setProperty('--destiny-vv-'+k,Math.max(0,val)+'px')};window.visualViewport?.addEventListener('resize',modalViewport);window.visualViewport?.addEventListener('scroll',modalViewport);window.addEventListener('resize',modalViewport);modalViewport();
 const tabs=[['ai','Gem','Gem','M12 3c-3 0-6 7-6 11a6 6 0 0 0 12 0c0-4-3-11-6-11ZM6 12C3 11 2 8 1 6c2 2 4 2 6 3M18 12c3-1 4-4 5-6-2 2-4 2-6 3M2 11c1 3 2 4 4 5m16-5c-1 3-2 4-4 5M12 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z'],['meihua','梅花易数','Meihua','M4 5h16M4 9h6m4 0h6M4 13h16M4 17h6m4 0h6M4 21h16'],['bazi','八字','Ba Zi','M4 4h16v16H4zM12 4v16M4 12h16'],['ziwei','紫微','Zi Wei','M12 2l2.5 7.5H22l-6 4.5 2.5 7.5-6.5-4.5-6.5 4.5L8 14 2 9.5h7.5z'],['home','我的','Me','M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21v-2a8 8 0 0 1 16 0v2']];
 const t=(z,e)=>lang==='zh'?z:e;
 function drawNav(){nav.innerHTML=tabs.map(([id,z,e,p])=>'<button type="button" data-destiny-tab="'+id+'" '+(tab===id?'aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg><span data-goldy-nav-label>'+t(z,e)+'</span></button>').join('');}
 function render(){if(tab!=='home')window.GoldyDestinyTone?.stop?.();document.body.dataset.destinyTab=tab;document.documentElement.dataset.destinySurface=tab;home.hidden=tab!=='home';mh.hidden=tab!=='meihua';if(ai)ai.hidden=tab!=='ai';old.hidden=!['bazi','ziwei'].includes(tab);drawNav();
 if(!old.hidden){adapter.setMode(tab);old.hidden=false;}
 window.GoldyMeihuaUI?.setActive?.(!mh.hidden);window.GoldyMeihuaUI?.setLanguage(lang);if(ai){window.GoldyDestinyAI?.setLanguage?.(lang);window.GoldyDestinyAI?.setActive?.(!ai.hidden);}
 document.documentElement.toggleAttribute('data-destiny-gem-active',tab==='ai');if(tab==='ai'){document.body.dataset.goldyPageBg='preserve';showGem();scheduleGemLayout()}else{nav.hidden=false;document.body.removeAttribute('data-destiny-gem-keyboard');}if(tab==='home'){document.body.dataset.goldyPageBg='preserve';center();openScene()}else if(tab!=='ai')delete document.body.dataset.goldyPageBg;
 }
 function navigate(id){if(tab==="ai"&&frame?.contentWindow?.GoldyGemInput?.canLeave?.()===false)return;if(!tabs.some(r=>r[0]===id)||tab===id)return;window.GoldyDestinyTone?.stop();tab=id;render();window.scrollTo(0,0);}
 nav.addEventListener('click',e=>{const b=e.target.closest('[data-destiny-tab]');if(b)navigate(b.dataset.destinyTab);});
 sceneFrame.addEventListener('load',sendHome);
 const orig=adapter.restore.bind(adapter);
 adapter.restore=v=>{lang=v;orig(v);render();if(window.GoldyDestinyPreferences?.isOpen())prefRender();};adapter.set=v=>{adapter.restore(v);return true;};
 // Same My parent menu order, icon vocabulary and secondary card API as AI Memory.
 const groups=[
 ['records','我的命理','My readings',[['readings','我的卦例','Readings'],['meihua','梅花易数','Meihua'],['bazi','八字','Ba Zi'],['ziwei','紫微','Zi Wei']]],
 ['settings','设置','Settings',[['theme','主题','Theme'],['tone','音色','Voice'],['language','语言','Language'],['casting','起卦','Casting'],['guide','指引','Guide'],['install','安装','Install']]],
 ['account','账户','Account',[['identity','账户','Account'],['share','分享','Share'],['about','关于','About'],['contact','联系','Contact'],['rights','产权','IP']]],
 ['backup','备份','Backup',[['targets','备份','Backup'],['drive','云盘','Drive'],['migration','迁移','Migration']]],
 ['ai','AI','AI',[['gemini','密钥','API key'],['gem','Gem','Gem'],['voice','话筒','Microphone'],['local','本地','Local']]],
 ['security','安全','Security',[['privacy','隐私','Privacy'],['lock','锁屏','Lock screen']]],
 ['angel','天使之家','Angel home',[['scene','切换场景','Scenes'],['angel-select','我的天使','My angels'],['dress','装扮','Wardrobe'],['pet','我的宠物','My pets']]]
 ];
 const icons={angel:'<path d="M12 3L3 11v10h18V11zM9 21v-7h6v7"/>',records:'<path d="M4 4h16v16H4zM8 8h8M8 12h8M8 16h5"/>',settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M19 5l-3 3m-8 8-3 3"/>',security:'<path d="M12 3l8 3v7c0 4-4 7-8 9-4-2-8-5-8-9V6z"/>',account:'<circle cx="12" cy="7" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>',backup:'<path d="M5 18a5 5 0 0 1 0-10 7 7 0 0 1 13-1 5.5 5.5 0 0 1 1 11M12 20V10m-4 4 4-4 4 4"/>',ai:'<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',scene:'<path d="M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5"/><circle cx="16" cy="8" r="2"/>',dress:'<path d="M8 3l-6 5 4 5 2-2v10h8V11l2 2 4-5-6-5c0 4-8 4-8 0z"/>',share:'<path d="M12 15V3m-4 4 4-4 4 4M8 10H5v11h14V10h-3"/>',about:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',contact:'<path d="M3 5h18v14H3zM3 5l9 8 9-8"/>',theme:'<circle cx="12" cy="12" r="9"/><path d="M8 9h.01M12 6h.01M16 9h.01M7 14h.01"/>',language:'<path d="M3 5h12M9 3v2M5 5c0 7 6 11 10 12M13 5c0 6-4 10-9 14M14 21l4-10 4 10"/>',guide:'<path d="M3 4h8v16H3zM13 4h8v16h-8z"/>'};
 Object.assign(icons,Object.fromEntries(tabs.map(r=>[r[0],'<path d="'+r[3]+'"/>'])),{identity:icons.account,rights:icons.security,install:icons.share,privacy:icons.security,drive:icons.backup,migration:icons.backup,'angel-select':icons.account,pet:'<path d="M9 10c-6-4-8 1-5 5 2 4 5 2 8 2s6 2 8-2c3-4 1-9-5-5M5 5v2m5-4v3m4-3v3m5-1v2"/>',casting:icons.records,readings:icons.records,gemini:icons.ai,tone:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',voice:'<path d="M9 3h6v12H9zM5 10v3a7 7 0 0 0 14 0v-3M12 20v3"/>',local:icons.ai,lock:icons.security,targets:icons.backup});
 const host=document.getElementById('destinyAngelContent'),node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
 const button=(z,e,fn)=>{const x=node('button','destiny-settings-action',t(z,e));x.type='button';x.onclick=fn;return x};
 let group='angel',sub='scene',frame,profileLoad,profileInstance,profileHost,inlineFrame,inlineKey='';
 const own=()=>{const u=window.GoldyAccount?.state?.();return u?.uid?'uid:'+u.uid:'device'};
 let lastGemOwner=own();
 function clearStaleGemBadge(){const owner=own();if(owner===lastGemOwner)return;lastGemOwner=owner;try{const doc=frame?.contentWindow?.document,s=doc?.querySelector('.gem-shell'),status=doc?.querySelector('[data-work-status]');if(s)s.dataset.cast='';if(status)status.textContent=t('等待指令','Ready')}catch{}}
 const safeProbe=document.createElement('div');safeProbe.id='destiny-gem-inset-probe';safeProbe.setAttribute('aria-hidden','true');document.body.append(safeProbe);
 let layoutFrame=0,stableWidth=0,stableVisibleHeight=0,gemKeyboard=false;
 function scheduleGemLayout(){if(!layoutFrame)layoutFrame=requestAnimationFrame(syncGemLayout)}
 function syncGemLayout(){layoutFrame=0;if(tab!=='ai'||!frame?.isConnected)return;
  const vv=window.visualViewport,unzoomed=vv&&Math.abs(vv.scale-1)<.01,visibleHeight=unzoomed?vv.height:window.innerHeight,visibleTop=unzoomed?Math.max(0,vv.offsetTop):0,width=unzoomed?vv.width:window.innerWidth;
  if(!Number.isFinite(visibleHeight)||visibleHeight<=0)return;
  let editing=false;try{editing=frame.contentDocument?.activeElement?.matches('textarea,input:not([type=button]):not([type=checkbox]):not([type=file]),[contenteditable=true]')||false}catch{}
  if(Math.abs(width-stableWidth)>1){stableWidth=width;stableVisibleHeight=visibleHeight;gemKeyboard=false}
  const layoutHeight=Math.max(window.innerHeight||0,document.documentElement.clientHeight||0);
  // A keyboard can shrink either visual viewport alone or both viewports. Keep the measured
  // pre-edit viewport until the observed shrink ends, including a short blur/retraction interval.
  const shrunk=visibleHeight+visibleTop<layoutHeight-1||visibleHeight<stableVisibleHeight-1;
  gemKeyboard=Boolean(unzoomed&&(editing||gemKeyboard)&&shrunk);
  if(!editing&&!gemKeyboard)stableVisibleHeight=visibleHeight;
  nav.hidden=gemKeyboard;document.body.toggleAttribute('data-destiny-gem-keyboard',gemKeyboard);
  const top=gemKeyboard?visibleTop:0;let bottom=gemKeyboard?visibleTop+visibleHeight:nav.getBoundingClientRect().top;
  if(!gemKeyboard&&(!Number.isFinite(bottom)||bottom<=top))bottom=visibleTop+visibleHeight-(nav.getBoundingClientRect().height||50);
  document.documentElement.style.setProperty('--destiny-gem-top',top+'px');document.documentElement.style.setProperty('--destiny-gem-height',Math.max(1,bottom-top)+'px');
  const safeTop=parseFloat(getComputedStyle(safeProbe).paddingTop)||0;
  try{const inner=frame.contentDocument?.documentElement;if(inner){inner.style.setProperty('--jm-parent-safe-top',Math.max(0,safeTop-top)+'px');inner.style.setProperty('--jm-parent-safe-bottom','0px');inner.toggleAttribute('data-eg-keyboard',gemKeyboard)}}catch{}
 }
 window.visualViewport?.addEventListener('resize',scheduleGemLayout);window.visualViewport?.addEventListener('scroll',scheduleGemLayout);
 for(const e of ['resize','orientationchange','pageshow'])window.addEventListener(e,scheduleGemLayout);
 document.addEventListener('goldy:chrome-ready',scheduleGemLayout);new ResizeObserver(scheduleGemLayout).observe(nav);
 let gemTransferTimer=null;
 function retryGemTransfer(){clearTimeout(gemTransferTimer);gemTransferTimer=null;if(tab!=='ai'||document.hidden||!window.GoldyMeihuaUI?.hasTransfer?.())return;try{frame?.contentWindow?.GoldyDestinyGemHost?.receive?.()}catch{}if(window.GoldyMeihuaUI.hasTransfer())gemTransferTimer=setTimeout(retryGemTransfer,350)}
 window.addEventListener('pagehide',()=>{clearTimeout(gemTransferTimer);gemTransferTimer=null});
 for(const event of ['pageshow','goldy:account-state','goldy:account-settled'])window.addEventListener(event,()=>setTimeout(retryGemTransfer,0));
 document.addEventListener('visibilitychange',retryGemTransfer);
 function showGem(kind){if(!frame){frame=document.createElement('iframe');frame.title='Gem';frame.src='gem.html?v=20261230-2348';ai.replaceChildren(frame)}
  const update=()=>{const w=frame.contentWindow;w.GoldyGem?.setLanguage(lang);const name=window.GoldyMeihuaUI.castName();const gemShell=w.document.querySelector('.gem-shell'),previous=gemShell?.dataset.cast;gemShell?.setAttribute('data-cast',name);const status=w.document.querySelector('[data-work-status]');if(status&&(name||previous))status.textContent=name||t('等待指令','Ready');retryGemTransfer();if(kind)w.GoldyDestinyGemHost?.openSettings(w)};
  if(frame.contentWindow.GoldyGem){update();scheduleGemLayout()}else frame.onload=()=>{update();scheduleGemLayout()};retryGemTransfer()
 }
 function refreshMenu(){try{sceneFrame.contentWindow?.dispatchEvent(new sceneFrame.contentWindow.Event('goldy:destiny-menu'))}catch{}}
 function loadWebsiteProfile(){if(window.GoldyWebsiteProfile)return Promise.resolve();if(!profileLoad){profileLoad=(async()=>{const response=await fetch('/me/index.html',{cache:'no-store'});if(!response.ok)throw Error('Website profile source unavailable');const source=new DOMParser().parseFromString(await response.text(),'text/html'),rev=source.querySelector('script[data-version][data-app="website"]')?.dataset.version||'current';const urls=path=>{const n=[...source.querySelectorAll('link[rel="stylesheet"],script[src]')].find(n=>{try{return new URL(n.getAttribute('href')||n.getAttribute('src'),response.url).pathname===path}catch{return false}});if(!n)throw Error('Profile dependency missing');const u=new URL(n.getAttribute('href')||n.getAttribute('src'),response.url);u.searchParams.set('goldy-rev',rev);return u.href};const attach=(path,css)=>new Promise((resolve,reject)=>{const n=document.createElement(css?'link':'script');if(css){n.rel='stylesheet';n.href=urls(path)}else{n.src=urls(path);n.async=false}n.onload=resolve;n.onerror=reject;document.head.append(n)});await Promise.all([attach('/common-code/profile/current/goldy-personal-center.css',true),attach('/me/website-profile.css',true)]);if(!window.GoldyPersonalCenter)await attach('/common-code/profile/current/goldy-personal-center.js',false);await attach('/me/website-profile-adapter.js',false)})().catch(e=>{profileLoad=null;throw e})}return profileLoad}
 function openPrivacy(container){const selected=own(),status=node('p','',t('正在加载隐私与数据安全…','Loading privacy & data security…'));container.append(status);loadWebsiteProfile().then(()=>{if(!container.isConnected||sub!=='privacy'||own()!==selected)return;profileHost=node('div');container.replaceChildren(profileHost);profileInstance=window.GoldyWebsiteProfile.mount(profileHost,{app:'destiny',lang:()=>lang,user:()=>window.GoldyAccount?.state?.()||null,brand:()=>t('AI命理','Goldy AI Destiny'),actions:{account:()=>window.GoldyOnboarding?.openAccount?.(),theme:()=>mine('settings','theme'),language:()=>mine('settings','language')}});profileInstance.open('security')}).catch(()=>{status.textContent=t('隐私页面暂不可用，请重试。','Privacy page unavailable. Try again.')})}
 function renderThemes(box){const o=window.GoldyOnboarding,p=o?.profile,all=p?.getThemes?.()||[['classic','经典','Classic','#fff','#333','#bdbdbd','#f5f6f7','#e5e7eb'],['gold','香槟流金','Champagne Gold','#D9B36A','#79521E','#D8C08A','#FFF7DF','#ECD29A'],['pink','流金珠光粉','Pearl Pink','#E8A4C0','#934C6C','#E6B8CD','#FFF4F6','#F3CBDC'],['green','流金翡翠绿','Emerald Green','#85BF9B','#286745','#9CC8A5','#F3FFF2','#C5E5C5'],['blue','冰蓝琉璃','Crystal Blue','#9DBCE5','#33568D','#B0C8E3','#F2F7FF','#C6DDF5'],['purple','紫晶流光','Amethyst','#B79AD9','#654280','#CBB1E2','#FAF4FF','#DCC5EF'],['sapphire','深蓝星光','Sapphire Blue','#7298CD','#264D89','#8DAED9','#EDF6FF','#A8BDE8']];const grid=node('div','memory-theme-grid');box.append(grid);
 for(const [key,z,e,base,ink,edge,soft,mid] of all){const card=node('button','memory-theme-choice');card.type='button';card.dataset.theme=key;card.setAttribute('aria-pressed',String((p?.getTheme?.()||document.body.dataset.goldyActiveTheme||'purple')===key));const miniature=node('span','memory-theme-mini');for(const [k,v] of Object.entries({base,ink,edge,soft,mid}))miniature.style.setProperty('--preview-'+k,v);miniature.setAttribute('aria-hidden','true');miniature.append(node('span','mini-top'),node('span','mini-body'),node('span','mini-nav'));const colors=node('span','memory-theme-swatches');colors.setAttribute('aria-hidden','true');for(const color of [base,ink,edge,soft,mid]){const swatch=node('i');swatch.style.backgroundColor=color;colors.append(swatch)}card.append(miniature,colors,node('span','memory-theme-label',t(z,e)));grid.append(card);card.onclick=()=>{o?.setTheme?.(key);for(const b of grid.children)b.setAttribute('aria-pressed',String(b.dataset.theme===key));sendHome()}}
 }
 // Settings and account share the approved compact layout; all actions use existing Destiny providers.
 const prefDialog=node('dialog','destiny-preferences');prefDialog.id='destiny-preferences';prefDialog.setAttribute('aria-labelledby','destiny-pref-title');
 const prefView=node('div','dp-view');prefDialog.append(prefView);document.body.append(prefDialog);
 let prefMode=null,prefAuth='account',prefOwner=null,prefVerified=false,prefEpoch=0,prefAccountMounted=false,keyFrame=null;
 const prefUser=()=>window.GoldyAccount?.state?.();
 const prefIcon=(id)=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','dp-icon');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const paths={key:'<circle cx="8" cy="15" r="5"/><path d="M12 11l9-9m-4 4 3 3m-6 0 3 3"/>',gem:'<path d="M12 2q1 9 10 10-9 1-10 10Q11 13 2 12 11 11 12 2Z"/>',shield:'<path d="M12 2 3 6v6c0 5 5 9 9 10 4-1 9-5 9-10V6Z"/><path d="m8 12 3 3 5-6"/>',device:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',casting:icons.casting,guide:icons.guide||icons.records,install:icons.install};svg.innerHTML=paths[id]||icons[id]||icons.settings;return svg};
 const prefAdd=(n,...kids)=>{n.append(...kids);return n};
 const prefButton=(txt,fn,cls='')=>{const b=node('button',cls,txt);b.type='button';b.onclick=fn;return b};
 const prefPanel=(...kids)=>prefAdd(node('section','dp-panel'),...kids);
 const prefHeading=(id,label)=>prefAdd(node('div','dp-heading'),prefAdd(node('h2'),prefIcon(id),document.createTextNode(label)));
 const prefNote=s=>node('p','dp-note',s);
 function prefClear(){++prefEpoch;keyFrame=null;window.GoldyDestinyTone?.stop?.();if(prefAccountMounted){window.GoldyAccount?.clear?.();prefAccountMounted=false}prefView.replaceChildren()}
 function closePreferences(){if(prefDialog.open)prefDialog.close()}
 prefDialog.onclose=()=>{const was=prefMode;prefMode=null;prefClear();if(was==='settings'&&tab==='home'&&sub==='tone')center()};
 function prefRender(){
  if(!prefMode)return;
  prefClear();const u=prefUser();prefOwner=u?.uid||null;prefVerified=!!u?.emailVerified;
  prefView.dataset.mode=prefMode;
  const title=node('h1','',prefMode==='settings'?t('我的设置','Settings'):prefOwner?t('我的','Me'):t('登录与账户','Account'));title.id='destiny-pref-title';
  const close=prefButton('×',closePreferences,'dp-close');close.setAttribute('aria-label',t('关闭','Close'));
  prefView.append(prefAdd(node('header','dp-header'),prefAdd(node('div'),node('small','',t('GOLDY · AI 命理','GOLDY · AI DESTINY')),title),close));
  if(prefMode==='settings')prefSettings();else prefAccount(u);
 }
 function openPreferences(which='me'){
  // Preserve the existing guard against leaving a voice-recording or unsent Gem workflow.
  if(tab==='ai'&&frame?.contentWindow?.GoldyGemInput?.canLeave?.()===false)return false;
  if(which==='settings')host.querySelector('#destiny-voice-settings')?.remove();
  prefMode=which;prefAuth='account';prefRender();if(!prefDialog.open)prefDialog.showModal();prefDialog.scrollTop=0;return true
 }
 function prefAccount(u){
  const a=window.GoldyAccount;
  if(!a?.mount){prefView.append(prefNote(t('账户服务尚未加载，请刷新。','Account service unavailable.')));return}
  const mount=()=>{a.clear();prefAccountMounted=true;return a.mount({mode:prefAuth,lang,tr:t,node,link:prefButton,
   field:(label,password)=>{const field=node('input');field.type=password?'password':'email';field.placeholder=label;field.setAttribute('aria-label',label);return prefAdd(node('label'),field)},
   go:x=>{prefAuth=x==='back'?'account':x;prefRender()},finish:()=>{prefAuth='account';prefRender()},
   localNoticeZh:'登录使用统一 Goldy Account；命盘资料仍仅保存在本设备。',localNoticeEn:'Sign in with Goldy Account; chart profiles remain on this device.'})};
  if(!u?.emailVerified||!u.uid){
   const form=mount();form.classList.add('dp-signin');
   if(!u&&prefAuth==='account'){const avatar=node('div','dp-avatar','G');avatar.style.margin='4px auto 12px';const heading=node('h2','',t('登录 Goldy Account','Sign in to Goldy Account'));heading.style.textAlign='center';form.prepend(avatar,heading)}
   prefView.append(form);return
  }
  const name=u.displayName||u.email?.split('@')[0]||'Goldy',profile=prefPanel(node('div','dp-avatar',name[0].toUpperCase()),prefAdd(node('div','dp-person'),node('h2','',name),prefNote(u.email||''),prefAdd(node('span','dp-verified'),prefIcon('check'),document.createTextNode(t('邮箱已验证','Email verified')))));
  profile.classList.add('dp-profile');prefView.append(profile);
  const keyHost=node('div','dp-key-host'),owner=u.uid,checkOwner=()=>prefMode==='me'&&prefDialog.open&&prefUser()?.uid===owner&&prefUser()?.emailVerified;
  const key=prefButton(t('绑定 / 管理','Manage'),()=>{
   if(!checkOwner())return;
   if(keyHost.childElementCount){++prefEpoch;keyFrame=null;keyHost.replaceChildren();return}
   const epoch=++prefEpoch,notice=prefNote(t('正在核对账户…','Checking account…')),child=node('iframe','dp-key-frame');child.title=t('Gemini 密钥管理','Gemini key management');child.src='gem.html?v=20261230-2348&inlineSettings=1';child.style.visibility='hidden';keyFrame=child;keyHost.append(notice,child);
   const still=()=>epoch===prefEpoch&&keyFrame===child&&child.isConnected&&checkOwner();
   const unavailable=()=>{if(still()){keyFrame=null;child.remove();if(!notice.isConnected)keyHost.prepend(notice);notice.textContent=t('密钥服务或账号暂未确认，请重试。','Key service or account not confirmed. Retry.')}};
   child.onload=async()=>{if(!still())return;try{
    const w=child.contentWindow,sdk=w.GoldyAccount;await Promise.race([sdk?.whenReady?.(),new Promise(resolve=>setTimeout(resolve,12000))]);
    if(!still())return;
    if(sdk?.diagnostics?.().ready!==true||sdk.state()?.uid!==owner||!sdk.state()?.emailVerified||!w.GoldyDestinyGemHost){unavailable();return}
    w.GoldyGem?.setLanguage(lang);
    if(!w.GoldyDestinyGemHost.openSettings(w,'gemini')){unavailable();return}
    w.addEventListener('goldy:account-state',()=>{if(still()&&(sdk.state()?.uid!==owner||!sdk.state()?.emailVerified)){unavailable()}});
    child.style.visibility='';notice.remove()
   }catch{unavailable()}}
  },'dp-manage');key.setAttribute('aria-label',t('绑定 / 管理 Gemini 密钥','Manage Gemini API key'));
  const item=(id,label,detail,control)=>prefAdd(node('div','dp-item'),prefAdd(node('div','dp-symbol'),prefIcon(id)),prefAdd(node('div','dp-info'),node('h3','',label),node('div','dp-sub',detail)),control);
  prefView.append(prefPanel(prefHeading('key',t('密钥管理','API keys')),item('gem','Gemini API Key',t('查看绑定状态','View binding status'),key),keyHost));
  prefView.append(prefPanel(prefHeading('shield',t('数据安全','Data security')),item('device',t('本机保存','Device'),t('当前设备内的命理资料','Destiny records on this device'),node('span','dp-status',t('本机','Local')))));
  const result=prefNote('');result.classList.add('dp-result');result.setAttribute('role','status');
  const download=prefButton('',()=>{if(!checkOwner()||typeof window.GoldyMeihuaUI?.exportRecords!=='function'){result.textContent=t('账号或资料尚未确认。','Account or records unconfirmed.');return}window.GoldyMeihuaUI.exportRecords()},'dp-primary dp-download');
  download.append(prefIcon('download'),document.createTextNode(t('下载卦例备份','Download readings')));
  const native=mount();native.classList.add('dp-logout');prefView.append(prefAdd(node('div','dp-actions'),native,download),result)
 }
 function prefSettings(){
  const o=window.GoldyOnboarding,voiceHost=prefPanel();prefView.append(voiceHost);
  if(!window.GoldyDestinyTone?.mount?.(voiceHost))voiceHost.append(prefNote(t('音色设置暂不可用，请刷新重试。','Voice settings unavailable. Reload and retry.')));
  else{const tone=voiceHost.querySelector('#destiny-voice-settings'),heading=tone?.querySelector('h3'),select=tone?.querySelector('select');if(heading&&select){const badge=node('span','dp-voice-selected',t('✓ 当前音色','✓ Selected'));badge.setAttribute('aria-label',t('当前选中的朗读音色','Currently selected reading voice'));const line=node('div','dp-heading');heading.before(line);line.append(heading,badge);select.classList.add('dp-selected-voice')}}
  const label=node('span','dp-note'),themes=prefPanel(prefAdd(node('div','dp-heading'),node('h2','',t('主题色','Theme')),label)),swatches=node('div','dp-themes');
  themes.append(swatches);prefView.append(themes);
  const all=o?.profile?.getThemes?.()||[['classic','经典','Classic','#fff','#333','#bdbdbd','#f5f6f7','#e5e7eb'],['gold','香槟流金','Champagne Gold','#D9B36A','#79521E','#D8C08A','#FFF7DF','#ECD29A'],['pink','流金珠光粉','Pearl Pink','#E8A4C0','#934C6C','#E6B8CD','#FFF4F6','#F3CBDC'],['green','流金翡翠绿','Emerald Green','#85BF9B','#286745','#9CC8A5','#F3FFF2','#C5E5C5'],['blue','冰蓝琉璃','Crystal Blue','#9DBCE5','#33568D','#B0C8E3','#F2F7FF','#C6DDF5'],['purple','紫晶流光','Amethyst','#B79AD9','#654280','#CBB1E2','#FAF4FF','#DCC5EF'],['sapphire','深蓝星光','Sapphire Blue','#7298CD','#264D89','#8DAED9','#EDF6FF','#A8BDE8']],current=()=>o?.profile?.getTheme?.()||document.body.dataset.goldyActiveTheme||'purple';
  const paint=()=>{const id=current(),chosen=all.find(x=>x[0]===id);label.textContent=chosen?t(chosen[1],chosen[2]):'';[...swatches.children].forEach(b=>{const on=b.dataset.theme===id;b.setAttribute('aria-pressed',String(on));b.textContent=on?'✓':''})};
  for(const [id,z,e,base,ink] of all){const b=prefButton('',()=>{o?.setTheme?.(id);sendHome();paint()},'dp-swatch');b.dataset.theme=id;b.style.background=ink;b.setAttribute('aria-label',t(z,e));swatches.append(b)}paint();
  if(!all.length)themes.append(prefNote(t('主题服务尚未加载。','Theme service unavailable.')));
  const languages=prefPanel(node('h2','',t('语言','Language'))),languageRow=node('div','dp-row');
  for(const [id,z,e] of [['zh','简体中文','Simplified Chinese'],['en','English','English']]){const b=prefButton(t(z,e),()=>o?.setLanguage?.(id));b.setAttribute('aria-pressed',String(lang===id));languageRow.append(b)}
  languages.append(languageRow);prefView.append(languages);
  const links=prefPanel();links.classList.add('dp-links');
  for(const [id,z,e,fn] of [['casting','起卦设置','Casting settings',()=>{navigate('meihua');window.GoldyMeihuaUI.settings()}],['guide','使用指引','Guide',()=>mine('settings','guide')],['install','安装','Install',()=>mine('settings','install')]]){
   const b=prefButton('',()=>{closePreferences();fn()},'dp-route');b.append(prefAdd(node('span','dp-route-title'),prefIcon(id),document.createTextNode(t(z,e))),node('span','','›'));links.append(b)
  }
  prefView.append(links)
 }
 window.addEventListener('goldy:account-state',()=>{if(prefDialog.open&&prefMode==='me'&&((prefUser()?.uid||null)!==prefOwner||!!prefUser()?.emailVerified!==prefVerified||(!prefAccountMounted&&window.GoldyAccount?.mount))){prefAuth='account';prefRender()}});
 window.addEventListener('pagehide',()=>{if(prefDialog.open)prefDialog.close();prefClear()});

 function center(){
  if(tab!=='home'||(prefDialog.open&&prefMode==='settings'&&sub==='tone'))return;
  const g=groups.find(r=>r[0]===group),row=g?.[3].find(r=>r[0]===sub);if(!row)return;
  const key=[group,sub,lang,own()].join('|');if(inlineFrame?.isConnected&&inlineKey===key)return;
  window.GoldyDestinyTone?.stop();host.replaceChildren();inlineFrame=null;inlineKey='';profileInstance=null;profileHost=null;
  const box=node('section','memory-inline-setting');box.append(node('h3','',t(row[1],row[2])));host.append(box);const add=(z,e,fn)=>box.append(button(z,e,fn)),msg=(z,e)=>box.append(node('p','',t(z,e))),o=window.GoldyOnboarding;
  if(group==='angel'){if(!frameReady||!sceneFrame.contentWindow?.GoldyCalDress?.memoryMountChoices){msg('天使之家加载中…','Loading Angel home…');return}sceneFrame.contentWindow.GoldyCalDress.memoryMountChoices(box,sub,lang,center);return}
  if(group==='records'){add('打开'+row[1],'Open '+row[2],()=>{if(sub==='readings'){navigate('meihua');window.GoldyMeihuaUI.openRecords()}else navigate(sub)});return}
  if(sub==='tone'){if(!window.GoldyDestinyTone?.mount?.(box))msg('音色设置暂不可用，请刷新重试。','Voice settings unavailable. Reload and retry.');return}
  if(sub==='theme'){renderThemes(box);return}
  if(sub==='language'){for(const [v,z,e] of [['zh','简体中文','Simplified Chinese'],['en','English','English']]){const b=button(z,e,()=>o?.setLanguage?.(v));b.setAttribute('aria-pressed',String(lang===v));box.append(b)}return}
  if(sub==='casting'){add('起卦设置','Casting settings',()=>{navigate('meihua');window.GoldyMeihuaUI.settings()});return}
  if(sub==='guide'||sub==='install'){if(!o?.profile?.mountInstall?.(box,()=>mine('settings','theme')))add(sub==='guide'?'查看使用指引':'查看添加到主屏幕指引',sub==='guide'?'Open guide':'Add to Home Screen',()=>o?.openGuide?.());return}
  if(sub==='identity'){const u=window.GoldyAccount?.state?.();const card=node('div','memory-local-account');if(u?.uid){card.append(node('strong','',u.displayName||u.email||'Goldy Account'),node('p','',u.email||''),node('p','',u.emailVerified?t('邮箱已验证','Email verified'):t('邮箱尚未验证','Email not verified')))}else card.append(node('p','',t('尚未登录 Goldy Account','Not signed in to Goldy Account')));box.append(card);add(u?.uid?'管理账户':'登录账户',u?.uid?'Manage account':'Sign in',()=>openPreferences('me'));return}
  if(sub==='share'){const url=new URL('./',location.href).href;msg(url,url);const actions=node('div','memory-binding-actions');box.append(actions);actions.append(button('分享应用','Share app',()=>document.getElementById('goldy-header-share')?.click()),button('复制链接','Copy link',async()=>{try{await navigator.clipboard.writeText(url)}catch{}}));return}
  if(sub==='about'){msg('金耀AI命理 · '+ '20261230-2348','Goldy AI Destiny · 20261230-2348');msg('梅花易数、八字和紫微命理学习及分析。','Study and explore Meihua, Ba Zi and Zi Wei.');return}
  if(sub==='contact'||sub==='rights'){if(sub==='rights')msg('请尊重他人的版权和隐私，仅使用您有权使用的内容。','Respect copyright and privacy. Use only content you have permission to use.');msg('意见建议及问题反馈','Suggestions and issue feedback');msg('goldyyangapps@gmail.com','goldyyangapps@gmail.com');add('复制联系邮箱','Copy email address',()=>navigator.clipboard?.writeText('goldyyangapps@gmail.com'));return}
  if(sub==='targets'||sub==='migration'){msg('卦例资料保存在本机。官方账户和个人云盘备份尚未接通；不会自动上传命理资料。','Readings stay on this device. Official and personal cloud backups are not connected; your records are not uploaded automatically.');add('导出我的卦例','Export readings',()=>window.GoldyMeihuaUI.exportRecords());return}
  if(sub==='drive'){msg('个人云盘备份尚未接通。现有命理资料保持在本机。','Personal cloud backup is not connected. Your readings remain on this device.');return}
  if(sub==='gem'){add('打开 Gem','Open Gem',()=>navigate('ai'));return}
  if(sub==='local'){msg('Gem 使用已有本机命理规则，不自动切换至 Gemini。','Gem uses your existing on-device destiny rules and never switches to Gemini automatically.');add('打开 Gem','Open Gem',()=>navigate('ai'));return}
  if(sub==='gemini'||sub==='voice'){inlineFrame=node('iframe','destiny-inline-gem-settings');inlineFrame.title=t(row[1],row[2]);inlineFrame.src='gem.html?v=20261230-2348&inlineSettings=1';inlineKey=key;box.append(inlineFrame);inlineFrame.onload=()=>{const w=inlineFrame?.contentWindow;if(!w)return;w.GoldyGem?.setLanguage(lang);w.GoldyDestinyGemHost?.openSettings(w,sub==='voice'?'voice':'gemini')};return}
  if(sub==='privacy'){openPrivacy(box);return}
  if(sub==='lock'){msg('AI命理尚未接入独立应用锁屏。请使用设备系统锁屏保护资料。','Destiny has no independent app lock. Use your device lock to protect your data.')}
 }
 function mine(g='angel',s=null){group=groups.some(r=>r[0]===g)?g:'angel';const rows=groups.find(r=>r[0]===group)[3];sub=rows.some(r=>r[0]===s)?s:rows[0][0];if(tab==='home')center();else navigate('home');refreshMenu();scrollTo(0,0)}
  function gemOwner(source,uid){return source===frame?.contentWindow&&tab==='ai'&&window.GoldyAccount?.diagnostics?.().ready===true&&(window.GoldyAccount?.state?.()?.uid||null)===uid}
 window.GoldyDestinyCenter={settings(source){if(source===frame?.contentWindow&&tab==='ai')openPreferences('settings')},receive:(source,uid,thread,protocol)=>protocol===2&&gemOwner(source,uid)?window.GoldyMeihuaUI.receive(uid,thread):null,acknowledge:(source,uid,thread,id)=>gemOwner(source,uid)&&window.GoldyMeihuaUI.acknowledge(uid,thread,id),home:()=>mine(),syncGemViewport(source){if(source===frame?.contentWindow&&tab==='ai')scheduleGemLayout()},read:(source,uid,text,prior,thread)=>gemOwner(source,uid)?window.GoldyMeihuaUI.reading(text,prior,false,thread):null,cast:(source,uid,values,question,thread)=>{if(!gemOwner(source,uid))return null;const result=window.GoldyMeihuaUI.castFromGem(values,question,uid,thread);if(result){try{frame.contentDocument?.querySelector('.gem-shell')?.setAttribute('data-cast',result.name)}catch{}}return result}};
 document.addEventListener('click',e=>{const b=e.target.closest('#goldy-header-settings,#goldy-header-account');if(b){e.preventDefault();e.stopImmediatePropagation();openPreferences(b.id==='goldy-header-settings'?'settings':'me')}},true);
 adapter.openSettings=()=>openPreferences('settings');adapter.openAccount=()=>openPreferences('me');
 window.GoldyDestinyPreferences=Object.freeze({isOpen:()=>prefDialog.open,open:openPreferences});
 window.addEventListener('goldy:account-settled',()=>{clearStaleGemBadge();if(tab==='home'){center();refreshMenu()}});window.addEventListener('goldy:account-state',()=>{clearStaleGemBadge();if(tab==='home'){center();refreshMenu()}});
 window.GoldySharedHomeMenu={rows:groups.map(r=>[...r.slice(0,3),'']),get preferenceOwner(){return own()},get activeGroup(){return group},get lowerRows(){return groups.find(g=>g[0]===group)[3].map(r=>[...r,''])},get selectedSub(){return sub},icons,open(id){const g=groups.find(x=>x[0]===id);if(g){group=id;sub=g[3][0][0]}else if(this.lowerRows.some(r=>r[0]===id))sub=id;center()},messages:{zh:'欢迎来到Goldy AI命理！\n让我陪你探索命理智慧。',en:'Welcome to Goldy AI Destiny!\nExplore traditional destiny studies with me.'}};
 render();
})();
