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
 if(!mh.hidden)window.GoldyMeihuaUI.setLanguage(lang);
 if(!me.hidden){me.innerHTML='<section class="panel"><h2>'+t('个人中心','Personal centre')+'</h2><p>'+t('当前命盘资料仅保存在本设备。','Chart profiles are stored on this device.')+'</p></section>';const b=document.createElement('button');b.type='button';b.textContent=t('Goldy Account 账号','Goldy Account');b.onclick=()=>adapter.openAccount?.();me.firstElementChild.append(b);const lab=document.createElement('iframe');lab.id='destiny-angel-lab';lab.title=t('专属天使独立测试','My Angel independent test');lab.src='/destiny/angel-lab.html?v=20261217-2347&lang='+encodeURIComponent(lang);lab.style.cssText='display:block;width:100%;height:950px;border:0;margin:12px 0 0;background:transparent';me.append(lab)}else{me.querySelector('#destiny-angel-lab')?.remove()}
 const frame=home.querySelector('iframe');frame.title=t('天使换装','Angel wardrobe');if(frame.contentWindow)frame.contentWindow.postMessage({type:'goldy-destiny-language',lang},location.origin);
 }
 window.addEventListener('message',e=>{const lab=me.querySelector('#destiny-angel-lab');if(!lab||e.origin!==location.origin||e.source!==lab.contentWindow)return;const d=e.data;if(d?.type==='goldy-destiny-angel-lab-size'&&Number.isFinite(d.height)&&d.height>100&&d.height<12000){const h=Math.ceil(d.height)+'px';if(lab.style.height!==h)lab.style.height=h}});
 nav.addEventListener('click',e=>{const b=e.target.closest('[data-destiny-tab]');if(b){tab=b.dataset.destinyTab;render();}});
 sceneFrame.addEventListener('load',()=>{sceneFrame.contentWindow.postMessage({type:'goldy-destiny-language',lang},location.origin);sceneFrame.contentWindow.postMessage({type:'goldy-destiny-scene-request'},location.origin)});
 const orig=adapter.restore.bind(adapter);
 adapter.restore=v=>{lang=v;orig(v);render();};adapter.set=v=>{adapter.restore(v);return true;};
 adapter.openSettings=()=>window.GoldyOnboarding?.openTheme?.();
 window.GoldySharedHomeMenu={rows:tabs.filter(r=>['meihua','bazi','ziwei'].includes(r[0])).map(r=>[r[0],r[1],r[2],'']),lowerRows:tabs.filter(r=>['meihua','bazi','ziwei','me'].includes(r[0])).map(r=>[r[0],r[1],r[2],'']),icons:Object.fromEntries(tabs.map(r=>[r[0],'<path d="'+r[3]+'"/>'])),open:id=>{if(!tabs.some(r=>r[0]===id))return;tab=id;render()},messages:{zh:'欢迎来到魔法命理！\n让我陪你探索命理智慧。',en:'Welcome to Magic Destiny!\nExplore traditional destiny studies with me.'},summary:()=>[['梅花易数','Meihua','起卦','Cast'],['八字','Ba Zi','排盘','Chart'],['紫微','Zi Wei','排盘','Chart']]};
 render();sceneFrame.src=sceneFrame.dataset.src;
})();
