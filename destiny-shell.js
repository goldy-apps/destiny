(function shell(){
 const nav=document.getElementById('destiny-nav'),old=document.getElementById('destiny-root'),home=document.getElementById('destiny-home'),mh=document.getElementById('meihua-root'),me=document.getElementById('destiny-me'),time=document.getElementById('destiny-time'),adapter=window.GoldyOnboardingAdapter;
 let lang='zh',tab='home',date=GoldyTime.local(new Date()),period='day';
 const tabs=[['home','首页','Home','M3 11 12 3 21 11 M5 10v11h14V10 M10 21v-7h4v7'],['meihua','梅花易数','Meihua','M4 5h16M4 9h6m4 0h6M4 13h16M4 17h6m4 0h6M4 21h16'],['bazi','八字','Ba Zi','M4 4h16v16H4zM12 4v16M4 12h16'],['ziwei','紫微','Zi Wei','M12 2l2.5 7.5H22l-6 4.5 2.5 7.5-6.5-4.5-6.5 4.5L8 14 2 9.5h7.5z'],['me','个人中心','Me','M5 21v-2a7 7 0 0 1 14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0']];
 const t=(z,e)=>lang==='zh'?z:e;
 function drawTime(){time.innerHTML=GoldyTime.markup({value:date,period,lang,theme:'green'});}
 function drawNav(){nav.innerHTML=tabs.map(([id,z,e,p])=>'<button type="button" data-destiny-tab="'+id+'" '+(tab===id?'aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg><span data-goldy-nav-label>'+t(z,e)+'</span></button>').join('');}
 function render(){home.hidden=tab!=='home';mh.hidden=tab!=='meihua';old.hidden=!['bazi','ziwei'].includes(tab);me.hidden=tab!=='me';drawNav();drawTime();
 if(!old.hidden){adapter.setMode(tab);old.hidden=false;}
 if(!mh.hidden)window.GoldyMeihuaUI.setLanguage(lang);
 if(!me.hidden)me.innerHTML='<section class="panel"><h2>'+t('个人中心','Personal centre')+'</h2><p>'+t('当前命盘资料仅保存在本设备。','Chart profiles are stored on this device.')+'</p><p class="small">'+t('统一账号尚未开放。','Goldy Account is not enabled yet.')+'</p></section>';
 const frame=home.querySelector('iframe');frame.title=t('天使换装','Angel wardrobe');if(frame.contentWindow)frame.contentWindow.postMessage({type:'goldy-destiny-language',lang},location.origin);
 }
 nav.addEventListener('click',e=>{const b=e.target.closest('[data-destiny-tab]');if(b){tab=b.dataset.destinyTab;render();}});
 time.addEventListener('goldy:timechange',e=>{date=e.detail.value;period=e.detail.period;drawTime();});
 home.querySelector('iframe').addEventListener('load',()=>home.querySelector('iframe').contentWindow.postMessage({type:'goldy-destiny-language',lang},location.origin));
 const orig=adapter.restore.bind(adapter);
 adapter.restore=v=>{lang=v;orig(v);render();};adapter.set=v=>{adapter.restore(v);return true;};
 adapter.openSettings=()=>window.GoldyOnboarding?.openTheme?.();
 render();
})();
