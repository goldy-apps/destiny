(function shell(){
 const nav=document.getElementById('destiny-nav'),old=document.getElementById('destiny-root'),home=document.getElementById('destiny-home'),mh=document.getElementById('meihua-root'),me=document.getElementById('destiny-me'),adapter=window.GoldyOnboardingAdapter;
 let lang='zh',tab='home';
 const sceneIds=['forest-stairs','coast-stairs','city-stairs','forest','coast','city'];const sceneFrame=home.querySelector('iframe');let scene='forest-stairs',lastPalette='';
 function updateScene(id){if(!sceneIds.includes(id))return;scene=id;document.body.style.setProperty('--destiny-home-scene',`url('/english/v39-scene-${scene}.webp?v=20261214-1713')`);}
 try{updateScene(JSON.parse(localStorage.getItem('goldy.destiny.companions.v1')||'{}').scene||scene)}catch{updateScene(scene)}
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==sceneFrame.contentWindow)return;const d=e.data;if(d?.type==='goldy-shared-home-scene'){updateScene(d.scene);if(d.palette&&d.palette!==lastPalette&&window.GoldyOnboarding?.setTheme){lastPalette=d.palette;window.GoldyOnboarding.setTheme(d.palette)}if(typeof d.image==='string'&&/^\/english\/v39-scene-[a-z-]+\.webp$/.test(d.image))document.body.style.setProperty('--destiny-home-scene',`url('${d.image}')`)}else if(d?.type==='goldy-shared-home-size'&&Number.isFinite(d.height)&&d.height>0&&d.height<10000){const val=Math.ceil(d.height)+'px';if(sceneFrame.style.getPropertyValue('--goldy-shared-home-height')!==val)sceneFrame.style.setProperty('--goldy-shared-home-height',val)}});
 window.addEventListener('storage',e=>{if(e.key==='goldy.destiny.companions.v1'){try{updateScene(JSON.parse(e.newValue||'{}').scene||'forest-stairs')}catch{}}});
 const tabs=[['home','首页','Home','M3 11 12 3 21 11 M5 10v11h14V10 M10 21v-7h4v7'],['meihua','梅花易数','Meihua','M4 5h16M4 9h6m4 0h6M4 13h16M4 17h6m4 0h6M4 21h16'],['bazi','八字','Ba Zi','M4 4h16v16H4zM12 4v16M4 12h16'],['ziwei','紫微','Zi Wei','M12 2l2.5 7.5H22l-6 4.5 2.5 7.5-6.5-4.5-6.5 4.5L8 14 2 9.5h7.5z'],['me','个人中心','Me','M5 21v-2a7 7 0 0 1 14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0']];
 const t=(z,e)=>lang==='zh'?z:e;
 function drawNav(){nav.innerHTML=tabs.map(([id,z,e,p])=>'<button type="button" data-destiny-tab="'+id+'" '+(tab===id?'aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg><span data-goldy-nav-label>'+t(z,e)+'</span></button>').join('');}
 function render(){document.body.dataset.destinyTab=tab;home.hidden=tab!=='home';mh.hidden=tab!=='meihua';old.hidden=!['bazi','ziwei'].includes(tab);me.hidden=tab!=='me';drawNav();
 if(!old.hidden){adapter.setMode(tab);old.hidden=false;}
 window.GoldyMeihuaUI?.setActive?.(!mh.hidden);if(!mh.hidden)window.GoldyMeihuaUI?.setLanguage(lang);
 if(!me.hidden){let lab=me.querySelector('#destiny-angel-lab');if(!lab||lab.dataset.lang!==lang){me.replaceChildren();lab=document.createElement('iframe');lab.id='destiny-angel-lab';lab.title=t('个人中心','Personal centre');lab.dataset.lang=lang;lab.src='/destiny/angel-lab.html?v=20261218-0719&lang='+encodeURIComponent(lang);lab.style.cssText='display:block;width:100%;height:950px;border:0;margin:0;background:transparent';me.append(lab)}}else{me.querySelector('#destiny-angel-lab')?.remove()}
 const frame=home.querySelector('iframe');frame.title=t('天使换装','Angel wardrobe');if(frame.contentWindow)frame.contentWindow.postMessage({type:'goldy-destiny-language',lang},location.origin);
 }
 function openPersonalModule(id){
 const onboarding=window.GoldyOnboarding;
 if(id==='account'){if(adapter.openAccount)adapter.openAccount();else onboarding?.openAccount?.();return}
 if(id==='theme'){onboarding?.openTheme?.();return}
 if(id==='language'){onboarding?.chooseLanguage?.();return}
 if(id==='share'){document.getElementById('goldy-header-share')?.click();return}
 if(id==='install'){onboarding?.openGuide?.();return}
 if(!['profile','settings','security','cache','about'].includes(id))return;
 me.querySelector('#destiny-personal-content')?.remove();
 const panel=document.createElement('section');panel.id='destiny-personal-content';panel.className='panel';panel.style.cssText='margin:12px;padding:14px;border-radius:14px;background:var(--goldy-page-bg,#fff);color:var(--gh-ink,#654280)';me.append(panel);
 const close=document.createElement('button');close.type='button';close.textContent=t('‹ 返回个人中心','‹ Back to personal centre');close.onclick=()=>{panel.remove();me.querySelector('#destiny-angel-lab')?.scrollIntoView({block:'start'})};panel.append(close);
 const content=document.createElement('div');panel.append(content);
 if(id==='profile'){
  const h=document.createElement('h2');h.textContent=t('个人资料','My Profile');content.append(h);
  const user=window.GoldyAccount?.state?.();for(const [label,value] of [[t('姓名','Name'),user?.displayName],[t('邮箱','Email'),user?.email]]){const p=document.createElement('p');p.textContent=label+'：'+(value||t('未填写','Not provided'));content.append(p)}
  const p=document.createElement('p');p.textContent=user?t('已登录 Goldy Account','Signed in to Goldy Account'):t('尚未登录 Goldy Account','Not signed in to Goldy Account');content.append(p);
  const b=document.createElement('button');b.type='button';b.textContent=t('管理我的账号','Manage my account');b.onclick=()=>openPersonalModule('account');content.append(b);
 }else if(window.GoldyPersonalCenter){
  const instance=window.GoldyPersonalCenter.mount(content,{app:'destiny',lang:()=>lang,user:()=>window.GoldyAccount?.state?.(),brand:()=>t('金耀魔法命理','Goldy Magic Destiny'),actions:Object.fromEntries(['account','theme','language','share','install'].map(key=>[key,()=>openPersonalModule(key)]))});instance.open(id==='settings'?'me':id);
 }else{const p=document.createElement('p');p.textContent=t('个人中心组件暂未加载，请刷新。','Personal centre component unavailable. Please refresh.');content.append(p)}
 panel.scrollIntoView({block:'start'});
 }
 window.addEventListener('message',e=>{const lab=me.querySelector('#destiny-angel-lab');if(!lab||e.origin!==location.origin||e.source!==lab.contentWindow)return;const d=e.data;if(d?.type==='goldy-destiny-angel-lab-size'&&Number.isFinite(d.height)&&d.height>100&&d.height<12000){const h=Math.ceil(d.height)+'px';if(lab.style.height!==h)lab.style.height=h}else if(d?.type==='goldy-destiny-angel-lab-module'){openPersonalModule(d.id)}else if(d?.type==='goldy-destiny-angel-lab-scene'&&typeof d.image==='string'&&/^\/english\/v39-scene-[a-z-]+\.webp$/.test(d.image)){document.body.style.setProperty('--destiny-lab-scene',`url('${d.image}')`)}});
 function navigate(id){if(!tabs.some(r=>r[0]===id)||tab===id)return;tab=id;render();window.scrollTo(0,0);}
 nav.addEventListener('click',e=>{const b=e.target.closest('[data-destiny-tab]');if(b)navigate(b.dataset.destinyTab);});
 sceneFrame.addEventListener('load',()=>{sceneFrame.contentWindow.postMessage({type:'goldy-destiny-language',lang},location.origin);sceneFrame.contentWindow.postMessage({type:'goldy-destiny-scene-request'},location.origin)});
 document.addEventListener('goldy:chrome-ready',()=>{if(lastPalette)return;sceneFrame.contentWindow?.postMessage({type:'goldy-destiny-scene-request'},location.origin);},{once:true});
 const orig=adapter.restore.bind(adapter);
 adapter.restore=v=>{lang=v;orig(v);render();};adapter.set=v=>{adapter.restore(v);return true;};
 adapter.openSettings=()=>window.GoldyOnboarding?.openTheme?.();
 window.GoldySharedHomeMenu={rows:tabs.filter(r=>['meihua','bazi','ziwei'].includes(r[0])).map(r=>[r[0],r[1],r[2],'']),lowerRows:tabs.filter(r=>['meihua','bazi','ziwei','me'].includes(r[0])).map(r=>[r[0],r[1],r[2],'']),icons:Object.fromEntries(tabs.map(r=>[r[0],'<path d="'+r[3]+'"/>'])),open:navigate,messages:{zh:'欢迎来到魔法命理！\n让我陪你探索命理智慧。',en:'Welcome to Magic Destiny!\nExplore traditional destiny studies with me.'},summary:()=>[['梅花易数','Meihua','起卦','Cast'],['八字','Ba Zi','排盘','Chart'],['紫微','Zi Wei','排盘','Chart']]};
 render();sceneFrame.src=sceneFrame.dataset.src;
})();
