const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto').webcrypto;
const data=new Map(),events={},preview={textContent:'',title:''};let html='';
const root={hidden:false,get innerHTML(){return html},set innerHTML(v){html=v},addEventListener(k,f,capture){if(!capture)events[k]=f},querySelector(s){return s==='.mh-cast-preview'?preview:null},querySelectorAll(){return []}};
const context={window:{addEventListener(){}},document:{getElementById(id){return id==='meihua-root'?root:null},addEventListener(){},hidden:false},localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},crypto,Date,Intl,setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{}};
vm.createContext(context);
for(const path of ['meihua-engine.js','meihua-library.js','meihua-classics.js','meihua-stories.js','meihua-ui.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+path,'utf8'),context);
const {GoldyMeihuaUI:UI,GoldyMeihua:E,GoldyMeihuaClassics:C,GoldyMeihuaStories:S}=context.window;
const click=k=>events.click({target:{closest:()=>({dataset:{mh:k}})}}),keys=()=>Array.from(html.matchAll(/data-story-key="([^"]+)"/g),m=>m[1]);
const titles=new Set(),bodies=new Set();assert.equal(Object.keys(S).length,450);
for(const [key,s] of Object.entries(S)){
 const [id,n]=key.split(':').map(Number),x=n?C[id].lines[n-1]:C[id];
 assert.equal(s.original,n?x.text:x.judgment);
 assert.ok(s.title&&s.body.length>=25&&s.meaning&&s.kind&&s.source&&/^https:\/\//.test(s.url));
 assert.ok(!titles.has(s.title));assert.ok(!bodies.has(s.body));titles.add(s.title);bodies.add(s.body);
 assert.doesNotMatch(s.body,/以“.*为故事主线|现代白话演绎，并非独立|以上为经典意象与爻义/);
}
UI.render();click('view:library');click('catalog:stories');let count=0;
for(let id=1;id<=64;id++){click('hex:'+id);const expected=Array.from({length:id<3?8:7},(_,i)=>id+':'+i);assert.deepEqual(keys(),expected);count+=expected.length;for(const key of expected){const s=S[key];assert.ok(html.includes(s.title),key);assert.ok(html.includes(s.body),key);assert.ok(html.includes(s.original),key);assert.ok(html.includes(s.meaning),key);}}
assert.equal(count,450);assert.match(S['1:7'].original,/群龙无首/);assert.match(S['2:7'].original,/利永贞/);
click('view:cast');click('method:manual');click('count:2');function input(i,value){events.input({target:{id:'',value,hasAttribute:()=>true,dataset:{mhInput:i}}})};
input(0,'14');input(1,'4');click('cast');const q=E.cast([14,4]);const key='goldy.destiny.meihua.history.v1',history=data.get(key);
assert.match(html,/卦理.*典故.*解卦.*mh-result-common/);assert.doesNotMatch(html,/data-mh="result-tab:pattern"/);click('result-tab:story');const expected=[q.original.id+':0',q.original.id+':'+q.moving,q.mutual.id+':0',q.changed.id+':0'];assert.deepEqual(keys(),expected);
for(const k of expected){assert.ok(html.includes(S[k].title));assert.ok(html.includes(S[k].body));}
for(const tab of ['principle','reading','story'])click('result-tab:'+tab);
assert.equal(data.get(key),history);UI.setLanguage('en');assert.match(html,/Principles.*Stories.*Reading/);assert.deepEqual(keys(),expected);assert.equal(data.get(key),history);
click('view:history');click('record:0');click('result-tab:story');assert.deepEqual(keys(),expected);assert.equal(data.get(key),history);
const css=fs.readFileSync(__dirname+'/destiny-new.css','utf8');
assert.match(css,/#meihua-root \.mh-result-nav\{display:grid;grid-template-columns:minmax\(0,1.35fr\) repeat\(3,minmax\(0,1fr\)\)/);

assert.match(css,/#meihua-root \.mh-result-nav>button\{[^}]*height:38px!important[^}]*white-space:nowrap/);
const index=fs.readFileSync(__dirname+'/index.html','utf8');assert.ok(index.indexOf('meihua-classics.js?')<index.indexOf('meihua-stories.js?')&&index.indexOf('meihua-stories.js?')<index.indexOf('meihua-ui.js?'));
console.log('PASS: 450 distinct entries and originals; all 64 catalog expansions; special lines; result/history shared data, three exclusive detail pages + separate overview and CSS selectors; history unchanged; load order (DOM stub, not visual).');
