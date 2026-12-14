(function angelHome(){
 const C=window.WMCompanions,stage=document.querySelector('.v48-world'),dlg=document.getElementById('picker'),list=document.getElementById('picker-content');
 let lang='zh';
 function render(){stage.style.backgroundImage='url('+C.sceneFile(C.read().scene)+'?v=20261214-1713)';C.mount(document.getElementById('home-companions'));}
 function labels(){document.documentElement.lang=lang==='zh'?'zh-Hans':'en';document.getElementById('angel-scene-label').textContent=lang==='zh'?'切换场景':'Change Scene';document.getElementById('angel-character-label').textContent=lang==='zh'?'我的天使':'My Angel';document.getElementById('picker-title').textContent=lang==='zh'?'切换场景':'Change Scene';}
 function openScenes(){list.replaceChildren();C.scenes.forEach(([id,name])=>{const b=document.createElement('button'),img=document.createElement('img'),text=document.createElement('span');b.type='button';img.src=C.sceneFile(id,true);img.alt=name;text.textContent=name;b.append(img,text);b.onclick=()=>{const s=C.read();s.scene=id;C.save(s);dlg.close();};list.append(b);});dlg.showModal();}
 document.getElementById('scenes-button').onclick=openScenes;document.getElementById('close-picker').onclick=()=>dlg.close();
 window.GoldyCalDress.installWardrobe(C);
 window.addEventListener('wm-companions-change',render);
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='goldy-destiny-language'||!['zh','en'].includes(e.data.lang))return;lang=e.data.lang;try{localStorage.setItem('goldy.destiny.interface-language',lang);}catch{}labels();window.dispatchEvent(new Event('goldy:languagechange'));});
 labels();render();
})();
