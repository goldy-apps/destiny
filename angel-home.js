(function angelHome(){
 const C=window.WMCompanions,stage=document.querySelector('.v48-world'),dlg=document.getElementById('picker'),list=document.getElementById('picker-content');
 let lang='zh';
 function render(){const scene=C.read().scene;stage.style.backgroundImage='none';parent.postMessage({type:'goldy-destiny-scene',scene},location.origin);C.mount(document.getElementById('home-companions'));}
 function labels(){document.documentElement.lang=lang==='zh'?'zh-Hans':'en';document.getElementById('angel-scene-label').textContent=lang==='zh'?'切换场景':'Change Scene';document.getElementById('angel-character-label').textContent=lang==='zh'?'我的天使':'My Angel';document.getElementById('picker-title').textContent=lang==='zh'?'切换场景':'Change Scene';}
 function openScenes(){list.replaceChildren();C.scenes.forEach(([id,name])=>{const b=document.createElement('button'),img=document.createElement('img'),text=document.createElement('span');b.type='button';img.src=C.sceneFile(id,true);img.alt=name;text.textContent=name;b.append(img,text);b.onclick=()=>{const s=C.read();s.scene=id;C.save(s);dlg.close();};list.append(b);});dlg.showModal();}
 document.getElementById('scenes-button').onclick=openScenes;document.getElementById('close-picker').onclick=()=>dlg.close();
 window.GoldyCalDress.installWardrobe(C);
 window.addEventListener('wm-companions-change',render);
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent)return;if(e.data?.type==='goldy-destiny-scene-request'){parent.postMessage({type:'goldy-destiny-scene',scene:C.read().scene},location.origin);return}if(e.data?.type!=='goldy-destiny-language'||!['zh','en'].includes(e.data.lang))return;lang=e.data.lang;try{localStorage.setItem('goldy.destiny.interface-language',lang);}catch{}labels();window.dispatchEvent(new Event('goldy:languagechange'));});
 labels();render();
})();
