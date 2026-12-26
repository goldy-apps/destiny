(function shell(){
 const nav=document.getElementById('destiny-nav'),old=document.getElementById('destiny-root'),home=document.getElementById('destiny-home'),mh=document.getElementById('meihua-root'),ai=document.getElementById('destiny-ai'),adapter=window.GoldyOnboardingAdapter;
 let lang='zh',tab='meihua';
 const sceneIds=['forest-stairs','coast-stairs','city-stairs','forest','coast','city'];const sceneFrame=home.querySelector('iframe');let scene='forest-stairs',lastPalette='';
 function updateScene(id){if(!sceneIds.includes(id))return;scene=id;document.body.style.setProperty('--destiny-home-scene',`url('/english/v39-scene-${scene}.webp?v=20261214-1713')`);}
 try{updateScene(JSON.parse(localStorage.getItem('goldy.destiny.companions.v1')||'{}').scene||scene)}catch{updateScene(scene)}
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==sceneFrame.contentWindow)return;const d=e.data;if(d?.type==='goldy-shared-home-scene'){updateScene(d.scene);if(d.palette&&d.palette!==lastPalette&&window.GoldyOnboarding?.setTheme){lastPalette=d.palette;window.GoldyOnboarding.setTheme(d.palette)}if(typeof d.image==='string'&&/^\/english\/v39-scene-[a-z-]+\.webp$/.test(d.image))document.body.style.setProperty('--destiny-home-scene',`url('${d.image}')`)}else if(d?.type==='goldy-shared-home-size'&&Number.isFinite(d.height)&&d.height>0&&d.height<10000){const val=Math.ceil(d.height)+'px';if(sceneFrame.style.getPropertyValue('--goldy-shared-home-height')!==val)sceneFrame.style.setProperty('--goldy-shared-home-height',val)}});
 window.addEventListener('storage',e=>{if(e.key==='goldy.destiny.companions.v1'){try{updateScene(JSON.parse(e.newValue||'{}').scene||'forest-stairs')}catch{}}});
 const tabs=[['meihua','梅花易数','Meihua','M4 5h16M4 9h6m4 0h6M4 13h16M4 17h6m4 0h6M4 21h16'],['bazi','八字','Ba Zi','M4 4h16v16H4zM12 4v16M4 12h16'],['ziwei','紫微','Zi Wei','M12 2l2.5 7.5H22l-6 4.5 2.5 7.5-6.5-4.5-6.5 4.5L8 14 2 9.5h7.5z'],['ai','Gem','Gem','M12 3c-3 0-6 7-6 11a6 6 0 0 0 12 0c0-4-3-11-6-11ZM6 12C3 11 2 8 1 6c2 2 4 2 6 3M18 12c3-1 4-4 5-6-2 2-4 2-6 3M2 11c1 3 2 4 4 5m16-5c-1 3-2 4-4 5M12 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z'],['home','我的','Me','M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21v-2a8 8 0 0 1 16 0v2']];
 const t=(z,e)=>lang==='zh'?z:e;
 function drawNav(){nav.innerHTML=tabs.map(([id,z,e,p])=>'<button type="button" data-destiny-tab="'+id+'" '+(tab===id?'aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg><span data-goldy-nav-label>'+t(z,e)+'</span></button>').join('');}
 function render(){document.body.dataset.destinyTab=tab;home.hidden=tab!=='home';mh.hidden=tab!=='meihua';if(ai)ai.hidden=tab!=='ai';old.hidden=!['bazi','ziwei'].includes(tab);drawNav();
 if(!old.hidden){adapter.setMode(tab);old.hidden=false;}
 window.GoldyMeihuaUI?.setActive?.(!mh.hidden);if(!mh.hidden)window.GoldyMeihuaUI?.setLanguage(lang);if(ai){window.GoldyDestinyAI?.setLanguage?.(lang);window.GoldyDestinyAI?.setActive?.(!ai.hidden);}
 const frame=home.querySelector('iframe');if(tab==='ai')showGem();if(tab==='home'){center();if(!frame.hasAttribute('src'))frame.src=frame.dataset.src}frame.title=t('天使换装','Angel wardrobe');if(frame.contentWindow)frame.contentWindow.postMessage({type:'goldy-destiny-language',lang},location.origin);
 }
 function navigate(id){if(tab==="ai"&&frame?.contentWindow?.GoldyGemInput?.canLeave?.()===false)return;if(!tabs.some(r=>r[0]===id)||tab===id)return;tab=id;render();window.scrollTo(0,0);}
 nav.addEventListener('click',e=>{const b=e.target.closest('[data-destiny-tab]');if(b)navigate(b.dataset.destinyTab);});
 sceneFrame.addEventListener('load',()=>{sceneFrame.contentWindow.postMessage({type:'goldy-destiny-language',lang},location.origin);sceneFrame.contentWindow.postMessage({type:'goldy-destiny-scene-request'},location.origin)});
 document.addEventListener('goldy:chrome-ready',()=>{if(lastPalette)return;sceneFrame.contentWindow?.postMessage({type:'goldy-destiny-scene-request'},location.origin);},{once:true});
 const orig=adapter.restore.bind(adapter);
 adapter.restore=v=>{lang=v;orig(v);render();};adapter.set=v=>{adapter.restore(v);return true;};
 const groups=[['records', '我的命理', 'Readings'], ['settings', '设置', 'Settings'], ['account', '账户', 'Account'], ['backup', '备份', 'Backup'], ['ai', 'AI', 'AI'], ['security', '安全', 'Security'], ['angel', '天使之家', 'Angel home']];
 const panel=document.createElement('section');panel.className='panel destiny-center';home.prepend(panel);
 const profileHost=document.createElement('section');profileHost.id='destiny-profile';panel.after(profileHost);
 let profileLoad,profileInstance,profileRoute='me';
 function loadWebsiteProfile(){if(window.GoldyWebsiteProfile)return Promise.resolve();if(!profileLoad){profileLoad=(async()=>{const response=await fetch('/me/index.html',{cache:'no-store'});if(!response.ok)throw Error('Website profile source unavailable');const source=new DOMParser().parseFromString(await response.text(),'text/html'),rev=source.querySelector('script[data-version][data-app="website"]')?.dataset.version||'current';const urls=path=>{const n=[...source.querySelectorAll('link[rel="stylesheet"],script[src]')].find(n=>{try{const u=new URL(n.getAttribute('href')||n.getAttribute('src'),response.url);return u.origin===location.origin&&u.pathname===path}catch{return false}});if(!n)throw Error('Profile dependency missing: '+path);const u=new URL(n.getAttribute('href')||n.getAttribute('src'),response.url);u.searchParams.set('goldy-rev',rev);return u.href};const added=[];const attach=(path,css)=>new Promise((resolve,reject)=>{const n=document.createElement(css?'link':'script');if(css){n.rel='stylesheet';n.href=urls(path)}else{n.src=urls(path);n.async=false}n.onload=resolve;n.onerror=()=>reject(Error('Profile dependency unavailable: '+path));added.push(n);document.head.append(n)});try{await Promise.all([attach('/common-code/profile/current/goldy-personal-center.css',true),attach('/me/website-profile.css',true)]);if(!window.GoldyPersonalCenter)await attach('/common-code/profile/current/goldy-personal-center.js',false);await attach('/me/website-profile-adapter.js',false);if(!window.GoldyWebsiteProfile)throw Error('Profile source unavailable');profileHost.dataset.motherVersion=rev}catch(e){added.forEach(n=>n.remove());throw e}})().catch(e=>{profileLoad=null;throw e})}return profileLoad}
 function profile(route){
  profileRoute=route;
  if(profileInstance){profileInstance.open(route);profileInstance.refresh();return}
  loadWebsiteProfile().then(()=>{
   if(!profileInstance)profileInstance=window.GoldyWebsiteProfile.mount(profileHost,{app:'destiny',lang:()=>lang,user:()=>window.GoldyAccount?.state?.()||null,brand:()=>t('AI命理','Goldy AI Destiny')});
   profileInstance?.open(profileRoute);
  }).catch(()=>{profileHost.textContent=t('通用资料加载失败，请重新打开我的。','Profile unavailable. Reopen Me.')})
 }
 let group='records',frame;
 const button=(z,e,fn)=>{const x=document.createElement('button');x.type='button';x.textContent=t(z,e);x.onclick=fn;return x};
 function showGem(kind){
  if(!frame){frame=document.createElement('iframe');frame.title='Gem';frame.src='gem.html?v=20261227-0845';ai.replaceChildren(frame)}
  const update=()=>{const w=frame.contentWindow;w.GoldyGem?.setLanguage(lang);const name=window.GoldyMeihuaUI.castName();w.document.querySelector('.gem-shell')?.setAttribute('data-cast',name);const status=w.document.querySelector('[data-work-status]');if(status&&name)status.textContent=name;if(kind)w.GoldyDestinyGemHost?.openSettings(w)};
  if(frame.contentWindow.GoldyGem)update();else frame.onload=update
 }
 function center(){
  profile(group==='settings'?'settings':group==='security'?'security':'me');panel.replaceChildren();
  const h=document.createElement('h2');h.textContent=t('AI命理 · 我的','Destiny · Me');panel.append(h);
  const row=document.createElement('div');panel.append(row);
  for(const [id,z,e] of groups){const b=button(z,e,()=>{group=id;center()});b.setAttribute('aria-pressed',id===group);row.append(b)}
  const lower=document.createElement('div');panel.append(lower);
  const add=(...args)=>lower.append(button(...args)),o=window.GoldyOnboarding;
  if(group==='records'){
   add('我的卦例','Readings',()=>{navigate('meihua');window.GoldyMeihuaUI.openRecords()});
   add('八字','Ba Zi',()=>navigate('bazi'));add('紫微','Zi Wei',()=>navigate('ziwei'))
  }else if(group==='settings'){
   add('主题','Theme',()=>o.openTheme());add('语言','Language',()=>o.setLanguage(lang==='zh'?'en':'zh'));
   add('起卦设置','Casting',()=>{navigate('meihua');window.GoldyMeihuaUI.settings()});
   add('指引与安装','Guide & install',()=>o.openGuide())
  }else if(group==='account'){
   add('账户','Account',()=>o.openAccount());add('分享','Share',()=>document.getElementById('goldy-header-share')?.click());add('关于','About',()=>profile('about'))
  }else if(group==='ai'){
   add('Gem','Gem',()=>navigate('ai'));add('密钥与话筒','Key & voice',()=>{navigate('ai');showGem(true)})
  }else if(group==='backup'){
   add('导出我的卦例','Export readings',()=>window.GoldyMeihuaUI.exportRecords())
  }else if(group==='security'){
   const p=document.createElement('p');p.textContent=t('卦例和 Gem 对话保存在本机。仅在选择 Gemini 并确认后发送本次问题和卦例。','Readings and Gem chats stay local. Sharing a reading with Gemini requires your confirmation.');panel.append(p);add('账号安全','Account',()=>o.openAccount())
  }else if(group==='angel'){add('天使换装','Wardrobe',()=>sceneFrame.scrollIntoView())}
 }
 function mine(settings){group=settings?'settings':'records';if(tab==='home')center();else navigate('home');scrollTo(0,0)}
 window.GoldyDestinyCenter={home:()=>mine(false),read:(source,uid,text,prior)=>source===frame?.contentWindow&&tab==='ai'&&(window.GoldyAccount?.state?.()?.uid||null)===uid?window.GoldyMeihuaUI.reading(text,prior):null};
 document.addEventListener('click',e=>{const b=e.target.closest('#goldy-header-settings,#goldy-header-account');if(b){e.preventDefault();e.stopImmediatePropagation();mine(b.id==='goldy-header-settings')}},true);
 adapter.openSettings=()=>mine(true);adapter.openAccount=()=>mine(false);

 window.GoldySharedHomeMenu={rows:tabs.filter(r=>['meihua','bazi','ziwei'].includes(r[0])).map(r=>[r[0],r[1],r[2],'']),lowerRows:tabs.filter(r=>['meihua','bazi','ziwei'].includes(r[0])).map(r=>[r[0],r[1],r[2],'']),icons:Object.fromEntries(tabs.map(r=>[r[0],'<path d="'+r[3]+'"/>'])),open:navigate,messages:{zh:'欢迎来到Goldy AI命理！\n让我陪你探索命理智慧。',en:'Welcome to Goldy AI Destiny!\nExplore traditional destiny studies with me.'},summary:()=>[['梅花易数','Meihua','起卦','Cast'],['八字','Ba Zi','排盘','Chart'],['紫微','Zi Wei','排盘','Chart']]};
 render();
})();
