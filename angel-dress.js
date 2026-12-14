/* Goldy Magic English — CAL 1550 wardrobe integration; no course/account/sync changes. */
(()=>{'use strict';
const V='20261214-1746', ROOT='angel-layers-0822/', KEY='goldy.destiny.cal.outfits.v2', CAL='cal_angel', JACK='jack_angel';
const JACK_NEW='jack_angel_new', JACK_LOOK='goldy.destiny.jack.head.v1';
function jackLook(){try{return localStorage.getItem(JACK_LOOK)===JACK_NEW?JACK_NEW:JACK}catch{return JACK}}
function displayActor(actor){return actor===JACK?jackLook():actor}
const ACTORS=[CAL,JACK], OUTFITS=['white','gold','new'], valid=v=>OUTFITS.includes(v)?v:'white';
function readPrefs(){
 let prefs={},legacy;
 try{prefs=JSON.parse(localStorage.getItem(KEY)||'{}')||{};legacy=localStorage.getItem('goldy.destiny.cal.outfit.v1')}catch{}
 return {[CAL]:valid(prefs[CAL]??(legacy==='ivory'?'new':legacy)),[JACK]:valid(prefs[JACK]??(legacy==='ivory'?'new':'white'))};
}
let prefs=readPrefs();const active=()=>window.WMCompanions?.read()?.slots?.[0]===JACK?JACK:CAL;
const selected=(actor=active())=>valid(prefs[actor===JACK_NEW?JACK:actor]);
const setSelected=(actor,mode)=>{prefs={...readPrefs(),[actor]:valid(mode)};try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}};
const W=1248,H=1520,OX=64, LOGICAL_W=1086, LOGICAL_H=1448;
// 2100: original logical pixels; existing half-resolution assets remain unchanged.
const CAL_HEAD_DY=5, NEW_BODY_EXTRA_W=200, NEW_BODY_DX=20, NEW_SIDE_W=1364, NEW_TOP=48, NEW_SIDE_H=1608;
function newBodyRect(n,w,h){
 const bw=w+20,bh=h+20,scale=(bw+NEW_BODY_EXTRA_W)/bw;
 // Preserve the current collar position, using the corresponding pose anchor.
 const ax=n===3?614:543,ay=n===3?435:n===2?450:420;
 return {x:ax+(-10-ax)*scale+NEW_BODY_DX,y:ay+(-35-ay)*scale,w:bw*scale,h:bh*scale,scale,ax,ay};
}
const S=.5, images=new Map(), loading=new Map(), rendered=new Map();
const file=(n)=>ROOT+n+'?v='+(n.startsWith('jack-angel-')?'20261215-jack-gloss-timing':n.startsWith('cal-head')?'20261214-neck1':V);
const frameNumber=f=>f==='side'?3:f.startsWith('wing2')?2:1;
const headNumber=f=>f==='side'?3:f.endsWith('-blink')?2:1;
// Each entry retains the 0808 transparent canvas and its source rectangle in the atlas.
const sprites={"cal-head-1":["cal-head",543,724,0,207,230,164,44,null],"cal-head-2":["cal-head",543,724,230,69,27,231,123,"cal-head-1"],"cal-head-3":["cal-head-side",543,724,0,179,218,157,35,null],"jack-head-1":["jack-head",543,724,0,147,212,194,54,null],"jack-head-2":["jack-head",543,724,212,156,223,192,54,"jack-head-1"],"jack-head-3":["jack-head-side",543,724,0,155,214,196,55,null],"gold-body-1":["gold-body",338,450,0,329,431,0,16,null],"gold-body-2":["gold-body",338,450,431,333,419,0,16,"gold-body-1"],"gold-body-3":["gold-body-side",543,724,0,513,631,15,72,null],"new-body-1":["new-body",543,724,0,486,531,28,124,null],"new-body-2":["new-body",543,724,531,491,623,23,32,"new-body-1"],"new-body-3":["new-body-side",592,724,0,554,672,27,32,null],"white-body-1":["white-body",543,724,0,543,713,0,10,null],"white-body-2":["white-body",543,724,713,543,713,0,10,"white-body-1"],"white-body-3":["white-body-side",543,724,0,543,724,0,0,null],"gold-halo":["halo",273,95,0,238,91,15,0,null],"white-thumb":["wardrobe-thumbs",543,724,0,524,493,0,47,null],"gold-thumb":["wardrobe-thumbs",543,724,493,538,666,0,4,null],"new-thumb":["wardrobe-thumbs",543,724,1159,543,683,0,0,null]};
// Half-resolution 543 × 724 head layers, registered to the existing Jack eye line and outfit collar.
for(let i=0;i<4;i++)sprites['jack-new-'+(i+1)]=['jack-angel-front',1086,1448,i*412,284,412,396,94,null];
sprites['jack-new-5']=['jack-angel-turn',1086,1448,0,350,402,420,122,null];
const atlases=new Map();
function atlas(name){
 if(!atlases.has(name)){
  const img=new Image();img.src=file(name+'.webp');
  atlases.set(name,img.decode().then(()=>img).catch(error=>{atlases.delete(name);throw error}));
 }
 return atlases.get(name);
}
async function load(name){
 if(images.has(name))return images.get(name);
 if(!loading.has(name)){
  const [sheet,w,h,sy,sw,sh,dx,dy,base]=sprites[name];
  const promise=Promise.all([atlas(sheet),base?load(base):null]).then(async ([source,prior])=>{
   const layer=document.createElement('canvas');layer.width=w;layer.height=h;
   const ctx=layer.getContext('2d');
   if(prior){ctx.drawImage(prior,0,0);ctx.clearRect(dx,dy,sw,sh)}
   ctx.drawImage(source,0,sy,sw,sh,dx,dy,sw,sh);const sprite=new Image();sprite.src=layer.toDataURL();await sprite.decode();images.set(name,sprite);return sprite;
  }).catch(error=>{loading.delete(name);throw error});
  loading.set(name,promise);
 }
 return loading.get(name);
}
const headName=(actor,n)=>(actor===JACK?'jack':'cal')+'-head-'+n;
function frameHead(actor,frame){
 if(actor!==JACK_NEW)return headName(actor,headNumber(frame));
 const expression=frame.split(':')[1]||'1';
 return 'jack-new-'+(frame==='side'?'5':expression);
}
const bodyName=(outfit,n)=>outfit+'-body-'+n;
const blank='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
// Existing white source has its own halo; 0259 source has no halo. Use the separately supplied gold halo for gold/new, with no edit to the source layer.
function paint(frame,mode,actor){const n=frameNumber(frame),side=n===3;
 const outputScale=actor===JACK_NEW?1:S;
 const c=document.createElement('canvas');c.width=(mode==='new'&&side?NEW_SIDE_W:W)*outputScale;c.height=(mode==='new'?(side?NEW_SIDE_H:H+NEW_TOP):H)*outputScale;const x=c.getContext('2d');x.scale(outputScale,outputScale);x.translate(OX,mode==='new'?NEW_TOP:0);x.imageSmoothingQuality='high';
 const h=images.get(frameHead(actor,frame)),b=images.get(bodyName(mode,n));
 if(mode!=='white'){const halo=images.get('gold-halo');x.drawImage(halo,side?330:345,20,365,128)}
 const newSide=actor===JACK_NEW&&side;
 const headX=(newSide&&mode==='gold'?-14:newSide&&mode==='white'?-20:0)+(actor===JACK_NEW?5:0);
 const headY=newSide&&mode==='gold'?-10:actor===CAL?CAL_HEAD_DY:0;
 x.drawImage(h,headX,headY,LOGICAL_W,LOGICAL_H);
 // 衣服整体放大20（中心不动、上下同时长大）；金羽蓝晶身体水平居中对齐头部中线
 if(mode==='gold'){const scale=(LOGICAL_W+50)/LOGICAL_W,ay=side?448:428,dy=side?0:30,gw=LOGICAL_W*scale+20,gh=LOGICAL_H*scale+20,y0=ay*(1-scale)+dy-25;x.drawImage(b,LOGICAL_W/2-gw/2+10-(actor===JACK_NEW?3:0),y0-10,gw,gh)}else if(mode==='new'){const r=newBodyRect(n,b.width/S,b.height/S);x.drawImage(b,r.x,r.y,r.w,r.h)}else{const bw=b.width/S+20,bh=b.height/S+20;x.drawImage(b,-10-(newSide?30:0),-35,bw,bh)}
 return c;
}
// Compose half-resolution independent layers only in memory; all geometry uses the original coordinate system.
const layers=(f,o,a)=>[frameHead(a,f),bodyName(o,frameNumber(f)),...(o==='white'?[]:['gold-halo'])];
function path(frame,mode=selected(),actor=active()){
 mode=valid(mode);if(frame==='thumb')return rendered.get(mode+'-thumb')||'';
 actor=frame==='portrait'?actor:displayActor(actor);
 const key=actor+'|'+mode+'|'+frame;
 if(!layers(frame,mode,actor).every(n=>images.has(n)))return '';
 if(!rendered.has(key))rendered.set(key,paint(frame,mode,actor).toDataURL('image/png'));
 return rendered.get(key);
}
async function pathAsync(frame,mode=selected(),actor=active()){
 mode=valid(mode);if(frame==='thumb'){const key=mode+'-thumb';if(!rendered.has(key))rendered.set(key,(await load(key)).src);return rendered.get(key)}
 actor=frame==='portrait'?actor:displayActor(actor);
 try{await Promise.all(layers(frame,mode,actor).map(load));return path(frame,mode,actor)}
 catch(e){console.error('Goldy wardrobe asset failed',e);return ''}
}
const sessions=new WeakMap();let installed=false;
function clear(img){const prev=sessions.get(img);if(prev){clearTimeout(prev.expressionTimer);clearInterval(prev.wingTimer);clearInterval(prev.blinkTimer);clearTimeout(prev.closeTimer);sessions.delete(img)}}
function setImage(img,action='idle',actor=CAL){
 if(!img)return;actor=displayActor(actor);clear(img);const s={mode:selected(actor),wing:1,closed:false,expression:1};sessions.set(img,s);
 img.dataset.character=actor===JACK_NEW?JACK:actor;img.dataset.goldyCalDress='1';img.dataset.goldyOutfit=s.mode;img.removeAttribute('data-idle-character');img.style.background='';img.style.visibility='visible';img.alt=actor===CAL?'Cal Angel':actor===JACK_NEW?'Jack Angel':'Little Jack';
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let request=0;
 const draw=()=>{if(sessions.get(img)!==s)return;const turn=++request;
  const turning=['hint','cheer_fist','thumbs_up'].includes(action) &&
   (actor!==JACK_NEW || !!document.getElementById('match-game'));
  const frame=turning?'side':'wing'+s.wing+(actor===JACK_NEW?':'+s.expression:s.closed?'-blink':'');
  const show=url=>{if(url&&turn===request&&sessions.get(img)===s&&img.getAttribute('src')!==url)img.src=url};
  const cached=path(frame,s.mode,actor);if(cached)show(cached);else void pathAsync(frame,s.mode,actor).then(show)};
 if(!path(action==='idle'?'wing1':'side',s.mode,actor))img.src=blank;
 img.style.animation=action==='idle'&&!reduced()?'v648AngelFloat 4.1s ease-in-out infinite':'';draw();
 if(action!=='idle'||reduced())return;
 const alive=()=>{if(!img.isConnected||sessions.get(img)!==s){clear(img);return false}return true};
 // Unified idle wing cadence: 900ms x 22 ticks, wing2 only at tick 7 (~19.8s), same as legacy pages.
 let tick=0;s.wingTimer=setInterval(()=>{if(!alive()||document.hidden)return;tick=(tick+1)%22;const next=tick===7?2:1;if(s.wing!==next){s.wing=next;draw()}},900);
 if(actor===JACK_NEW){
  // Neutral 20s; smile 5s; wink and eyes-closed 2s each, then smile with open eyes.
  const expressions=[1,2,3,2,4,2], durations={1:20000,2:5000,3:2000,4:2000};
  let expressionIndex=0;
  const scheduleExpression=(delay)=>{s.expressionTimer=setTimeout(()=>{
   if(!alive())return;
   if(document.hidden){scheduleExpression(250);return}
   expressionIndex=(expressionIndex+1)%expressions.length;
   s.expression=expressions[expressionIndex];draw();
   scheduleExpression(durations[s.expression]);
  },delay)};
  // Preload the alternative head layers without changing the current expression.
  void Promise.allSettled([2,3,4].map(n=>load('jack-new-'+n)));
  scheduleExpression(durations[1]);
  return;
 }
 s.blinkTimer=setInterval(()=>{if(!alive()||document.hidden)return;if(!path('wing'+s.wing+'-blink',s.mode,actor)){void pathAsync('wing'+s.wing+'-blink',s.mode,actor);return}s.closed=true;draw();s.closeTimer=setTimeout(()=>{s.closed=false;draw()},155)},3500);
}
function lang(){try{return localStorage.getItem('goldy.destiny.interface-language')==='en'?'en':'zh'}catch{return 'zh'}}
// Separate angel, wardrobe and pet selectors. Keep original companion ID and unlock state.
function installWardrobe(C){
 const home=document.getElementById('home-stage'),entry=document.getElementById('wardrobe-button'),angel=document.getElementById('characters-button'),tools=entry?.parentElement;
 if(installed||!home||!entry||!angel||!tools)return;installed=true;
 const pet=document.createElement('button');pet.id='goldy-my-pets-button';pet.type='button';pet.className='v48-tool';
 entry.hidden=false;entry.classList.add('v48-tool','goldy-cal-wardrobe-entry');tools.append(entry,pet);
 const style=document.createElement('style');style.textContent=`
 #home-stage #wardrobe-button.goldy-cal-wardrobe-entry,#home-stage #goldy-my-pets-button{display:flex!important;scale:.8;transform-origin:top right}
 #home-stage .v48-tool-en[hidden],#home-stage .v48-tool-zh[hidden]{display:none!important}
 .goldy-cal-wardrobe{box-sizing:border-box;width:min(92vw,420px);max-height:85dvh;overflow:auto;border:2px solid var(--v62-edge,#d9a7e9);border-radius:18px;background:var(--v62-light,#fff9f0);color:var(--v62-deep,#795523);padding:14px;font:inherit;box-shadow:0 10px 30px #0003}
 .goldy-cal-wardrobe::backdrop{background:#0006}.goldy-cal-wardrobe header{position:relative;display:flex;justify-content:center;align-items:center;padding:0 30px;margin:0 0 12px}
 .goldy-cal-wardrobe h2{font-size:16px;line-height:1.3;white-space:nowrap;margin:0}.goldy-cal-wardrobe .goldy-cal-close{position:absolute;right:0;top:-6px;border:0;background:none;color:#c8322e;font-size:26px;width:36px;height:36px;padding:0;line-height:1;cursor:pointer}
 .goldy-cal-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.goldy-cal-choice{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;padding:6px 4px;gap:5px;border:1px solid var(--v62-edge,#d9a7e9);border-radius:10px;background:#fff9;color:inherit;cursor:pointer;font:inherit}
 .goldy-cal-choice[aria-pressed=true]{outline:1px solid #32a35d}.goldy-cal-choice[aria-pressed=true]::after{content:'✓';position:absolute;right:6px;top:6px;width:21px;height:21px;border-radius:50%;display:grid;place-items:center;background:#32a35d;color:#fff;font:700 14px/1 sans-serif;z-index:2}.goldy-cal-choice:disabled{opacity:.6;cursor:default}
 .goldy-portrait{display:flex;align-items:flex-end;justify-content:center;width:100%;height:clamp(110px,37vw,165px);min-width:0}.goldy-portrait img{height:100%;width:auto;max-width:100%;object-fit:contain;object-position:center bottom;display:block}.goldy-portrait[data-kind=angel] img{flex:none;max-width:none}.goldy-cal-choice span{font-size:12px;white-space:nowrap}.goldy-cal-wardrobe p{font-size:12px;margin:9px 0 0;text-align:center}
 `;document.head.append(style);
 const dlg=document.createElement('dialog');dlg.className='goldy-cal-wardrobe';dlg.setAttribute('aria-labelledby','goldy-cal-wardrobe-title');
 const header=document.createElement('header'),title=document.createElement('h2'),x=document.createElement('button');title.id='goldy-cal-wardrobe-title';x.type='button';x.className='goldy-cal-close';x.textContent='×';x.onclick=()=>dlg.close();header.append(title,x);const grid=document.createElement('div');grid.className='goldy-cal-grid';dlg.append(header,grid);document.body.append(dlg);
 const labels={zh:{angel:'我的天使',outfit:'装扮',pet:'我的宠物',close:'关闭',white:'初始素装',gold:'金羽蓝晶',new:'金边圣袍',cal_angel:'卡乐天使',jack_angel:'Little Jack',jack_angel_new:'Jack 天使',magic_egg:'魔法金蛋',ice_cat:'魔法小猫',koala:'考拉',phoenix:'小凤凰',locked:'未解锁'},en:{angel:'My Angel',outfit:'Wardrobe',pet:'My Pets',close:'Close',white:'Simple Outfit',gold:'Golden Feathers',new:'Golden Robe',cal_angel:'Cal Angel',jack_angel:'Little Jack',jack_angel_new:'Jack Angel',magic_egg:'Magic Egg',ice_cat:'Magic Cat',koala:'Koala',phoenix:'Phoenix',locked:'Locked'}};
 const icons={outfit:'<path d="M14 7 8 10 3 18l7 4 3-4v15h14V18l3 4 7-4-5-8-6-3c-1 5-11 5-12 0Z"/>',pet:'<circle cx="12" cy="15" r="4"/><circle cx="28" cy="15" r="4"/><path d="M10 16c-4-12 4-16 10-10 6-6 14-2 10 10"/><ellipse cx="20" cy="23" rx="12" ry="11"/><circle cx="16" cy="22" r="1.4" fill="currentColor" stroke="none"/><circle cx="24" cy="22" r="1.4" fill="currentColor" stroke="none"/><ellipse cx="20" cy="27" rx="3" ry="3.4" fill="currentColor" stroke="none"/>'};
 function tool(b,k,en,zh){const enOn=lang()!=='zh';b.setAttribute('aria-label',enOn?en:zh);const icon='<span class="v48-tool-icon"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg></span>',txt='<span class="v48-tool-text"><span class="v48-tool-en"'+(enOn?'':' hidden')+'>'+en+'</span><small class="v48-tool-zh"'+(enOn?' hidden':'')+'>'+zh+'</small></span>';b.innerHTML=icon+txt}
 function refreshEntry(){tool(entry,'outfit','Wardrobe','装扮');tool(pet,'pet','My Pets','我的宠物')}
 let kind='angel',renderEpoch=0;
 function equalHeight(epoch){if(kind!=='angel'||epoch!==renderEpoch||!dlg.open)return;const boxes=[...grid.querySelectorAll('.goldy-portrait')];if(!boxes.length)return;const imgs=boxes.map(b=>b.querySelector('img'));if(imgs.some(i=>!i.naturalWidth||!i.naturalHeight))return;const H=Math.min(...boxes.map((b,i)=>Math.min(b.clientHeight,b.clientWidth*imgs[i].naturalHeight/imgs[i].naturalWidth)));for(const im of imgs){im.style.setProperty('height',H+'px');im.style.setProperty('width','auto')}}
 function render(){const epoch=++renderEpoch,l=labels[lang()],s=C.read();title.textContent=l[kind];x.setAttribute('aria-label',l.close);grid.replaceChildren();
  const items=kind==='angel'?[...C.catalog.filter(c=>ACTORS.includes(c.id)),{id:JACK_NEW,name:'Jack Angel'}]:kind==='pet'?C.catalog.filter(c=>c.kind==='pet'&&c.id!=='magic_egg'):OUTFITS.map(id=>({id,name:l[id]}));
  for(const item of items){const id=item.id,b=document.createElement('button'),im=document.createElement('img'),box=document.createElement('div'),caption=document.createElement('span');b.type='button';b.className='goldy-cal-choice';b.dataset.choice=id;box.className='goldy-portrait';box.dataset.kind=kind;const sel=kind==='outfit'?id===selected(s.slots[0]===JACK?JACK:CAL):kind==='pet'?s.slots.includes(id):displayActor(s.slots[0])===id;b.setAttribute('aria-pressed',String(sel));caption.textContent=l[id]||item.name;im.alt=caption.textContent;box.append(im);b.append(box,caption);grid.append(b);
   if(kind==='outfit'){void pathAsync('thumb',id).then(url=>{if(im.isConnected)im.src=url});b.dataset.outfit=id}else if(kind==='angel'){im.onload=()=>equalHeight(epoch);void pathAsync('portrait',selected(id),id).then(url=>{if(url&&im.isConnected)im.src=url})}else{C.setImage(im,id)}
   b.onclick=()=>{const state=C.read();if(kind==='outfit'){setSelected(state.slots[0]===JACK?JACK:CAL,id)}else if(kind==='angel'){if(id===JACK||id===JACK_NEW)localStorage.setItem(JACK_LOOK,id);state.slots[0]=id===JACK_NEW?JACK:id}else{const i=state.slots.indexOf(id);if(i>=0){state.slots=state.slots.filter(x=>x!==id)}else{const baby=state.slots.find(k=>C.catalog.find(t=>t.id===k)?.kind==='baby')||'jack_angel';state.slots=[baby,id]}}C.save(state);render()};
  }requestAnimationFrame(()=>equalHeight(epoch));
 }
 function open(k,e){e?.preventDefault();e?.stopImmediatePropagation();kind=k;if(!dlg.open)dlg.showModal();render()}
 angel.addEventListener('click',e=>open('angel',e),true);entry.addEventListener('click',e=>open('outfit',e),true);pet.addEventListener('click',e=>open('pet',e),true);
 dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
 window.addEventListener('goldy:languagechange',()=>{refreshEntry();if(dlg.open)render()});window.addEventListener('resize',()=>equalHeight(renderEpoch));refreshEntry();
}
window.GoldyCalDress={path,pathAsync,setImage,clear,installWardrobe,selected,get ready(){return pathAsync('wing1')},sideWidth:(actor=active())=>selected(actor)==='new'?NEW_SIDE_W:W,geometry:{width:W,height:H,bounds:[OX+4,28,OX+1082,1410],logicalCenter:OX+543},geometryFor:mode=>({width:W,height:H+(mode==='new'?NEW_TOP:0),bounds:[OX+4,28+(mode==='new'?NEW_TOP:0),OX+1082,1410+(mode==='new'?NEW_TOP:0)],logicalCenter:OX+543}),sideHeight:(actor=active())=>selected(actor)==='new'?NEW_SIDE_H:H,gem:(actor=active())=>{const mode=selected(actor);if(mode==='new'){const r=newBodyRect(3,1184,1448);return [OX+r.ax+(1037-r.ax)*r.scale+NEW_BODY_DX,NEW_TOP+r.ay+(197-r.ay)*r.scale]}if(mode==='white')return [OX+982-(displayActor(actor)===JACK_NEW?30:0),171];const sc=(LOGICAL_W+50)/LOGICAL_W;return [OX+491+(970-491)*sc-20-(displayActor(actor)===JACK_NEW?3:0),448+(255-448)*sc]}};
window.addEventListener('storage',e=>{if(e.key!==KEY&&e.key!==JACK_LOOK)return;prefs=readPrefs();window.dispatchEvent(new Event('wm-companions-change'))});
// Ensure both actors use the same outfit engine, even on pages without the v64 loader.
const C=window.WMCompanions;if(C){const prior=C.setImage.bind(C);C.setImage=function(img,id,action='idle'){if(ACTORS.includes(id))return setImage(img,action,id);if(img?.dataset.goldyCalDress==='1'){clear(img);delete img.dataset.goldyCalDress;delete img.dataset.goldyOutfit}return prior(img,id,action)}}
})();
