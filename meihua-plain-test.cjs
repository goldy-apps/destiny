const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto').webcrypto;
const root={innerHTML:'',addEventListener(){},querySelector(){return null},querySelectorAll(){return []}};
const storage={getItem(){return null},setItem(){},removeItem(){}};
const c={window:{addEventListener(){}},document:{getElementById:()=>root,addEventListener(){}},localStorage:storage,sessionStorage:storage,crypto,Date,Intl,setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){}};
vm.createContext(c);
for(const f of ['meihua-engine.js','meihua-library.js','meihua-classics.js','meihua-stories.js','meihua-body-use.js','meihua-line-knowledge.js','meihua-plain-knowledge.js','meihua-ui.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),c,{filename:f});
const W=c.window,E=W.GoldyMeihua,P=W.GoldyMeihuaPlain,C=W.GoldyMeihuaClassics,H=W.GoldyMeihuaPlainHex,UI=W.GoldyMeihuaUI;
assert.equal(Object.keys(H).length,64);
const norm=s=>s.replace(/[，。！？]/g,'');
for(const [id,h] of Object.entries(H)){
 assert.equal(norm(h.tuan.map(p=>p.text).join('')),norm(C[id].tuan),'tuan source '+id);
 assert.ok(h.tuan.every(p=>p.plain.length>0)&&h.image.length>5&&h.plain.length>15&&h.core.length>5);
}
let count=0;
for(let u=1;u<=8;u++)for(let l=1;l<=8;l++)for(let n=1;n<=6;n++){
 const q=E.cast([u,l,n]),v=P.reading(q);assert.equal(v.moving.text,C[q.original.id].lines[n-1].text);assert.equal(v.moving.image,C[q.original.id].lines[n-1].image);
 assert.ok(v.moving.core&&v.moving.plain&&v.moving.imagePlain);
 assert.equal(v.relations.length,4);assert.equal(v.relations[0].relation,q.first);assert.equal(v.relations[3].relation,q.last);
 for(let i=0;i<4;i++){const r=v.relations[i];assert.ok(r.arrow&&r.plain&&r.imagery);assert.equal(r.phase,i===0?'即时之应':i===3?'最终之应':'中间之应');}
 const reading=UI.reading('','',true,null,{q,scene:{},chosen:'matter'}),packet=JSON.parse(reading.prompt);
 assert.equal(packet.hex[0].id,q.original.id);assert.equal(packet.hex[1].id,q.mutual.id);assert.equal(packet.hex[2].id,q.changed.id);
 assert.equal(packet.moving.plainReading.text,v.moving.text);
 assert.ok(packet.hex.every(x=>x.plainReading.plain));assert.ok(reading.local.includes(v.moving.core));
 count++;
}
const q=E.cast([5,7,12]),r=P.reading(q);
assert.deepEqual([q.original.id,q.mutual.id,q.changed.id],[53,64,39]);
assert.deepEqual(Array.from(r.relations,x=>x.arrow),['巽木 克 → 艮土','艮土 克 → 坎水','离火 生 → 艮土','艮土 克 → 坎水']);
assert.deepEqual(Array.from(r.relations,x=>x.plain),[
'事情的发展更多取决于对方或外部条件，而不是你的意愿，你暂时处于相对被动的位置。',
'你开始有能力影响事情的发展，并对发展过程中遇到的困难和阻碍发挥一定的控制作用。',
'对方或外部条件开始出现有利于你的变化，为你提供支持和帮助，使事情的发展逐渐向有利于你的方向转变。',
'事情的发展更多受到你的意愿和自身条件的影响，原先制约你的对方或外部因素，反过来受到你的影响，你逐渐掌握了相对的主动权。']);
assert.equal(r.moving.core,'经过一步一步的发展，最终达到较高的境界，并形成具有美好价值、值得珍视和效法的成果。整个发展过程遵循良好的秩序，其成果具有正面的意义，是吉祥之象。');
const source={q,chosen:'mind',scene:{category:'沟通',option:'我发出信息',description:'I wonder if he did it for my own good.'}};
const receipt=UI.reading('','',true,null,source);const intent=JSON.parse(receipt.prompt).intent;
assert.match(intent.target,/收信后的心念/);
const same=E.cast([2,5,5]),o={q:same,chosen:'matter',scene:{category:'计划',option:'准备开始',description:'如果我不再发消息，未来会怎样？'}};
for(const [question,expected] of [['我现在应该继续发消息，还是停止发消息？','选择'],['所以他还喜欢我吗？','感情倾向']]){
 const i=JSON.parse(UI.reading(question,'',true,null,o).prompt).intent;assert.ok(i.target.includes(expected),JSON.stringify(i));
}
for(const [description,type] of [['我现在的工作状态怎么样？',0],['我打算开始学习英语，趋势怎样？',1],['如果我停止发消息，结果怎么样？',2],['我应该继续工作还是换工作？',3],['项目已经开始，后面如何发展？',4]]){
 const i=JSON.parse(UI.reading('','',true,null,{q,chosen:'matter',scene:{description}}).prompt).intent;assert.equal(i.type,type,description+' '+JSON.stringify(i));
}
console.log('PASS: '+count+' casts, 64 source-aligned Tuan, 384 moving-line/Small Image records, all 4 relationships, exact approved sample, full knowledge packet, receipt, all five time anchors and two inherited question regressions.');
const independent=new Set();
for(let id=1;id<=64;id++){
 const h=H[id];assert.ok(h.image.split('\n').length>=3&&h.plain.split('\n').length>=2,id);
 for(let n=1;n<=6;n++){
  if(id===53&&n===6)continue;
  const m=P.line(id,n),old=W.GoldyLineKnowledge[id-1][n-1];
  assert.ok(m.insight&&m.core.includes(m.insight)&&m.insight!==old.plain&&m.insight!==old.core+'。');
  independent.add(m.insight);
 }
}
assert.equal(independent.size,383);
assert.match(r.summary,/调整方法.*协助.*出路/);
assert.ok(r.summary.includes(r.moving.core));
console.log('PASS: 64 expanded images and readings, 383 distinct added explanations, final response in summary.\n'+r.summary);
for(let u=1;u<=8;u++)for(let l=1;l<=8;l++)for(let n=1;n<=6;n++){
 const q=E.cast([u,l,n]),v=P.reading(q),[a,b,c]=v.summary.split('\n');
 const [,i,j]=W.GoldyMeihuaBodyUse.derive(q).records.map(x=>x.relation);
 assert.ok(a.includes('（'+q.first+'）')&&a.includes(v.moving.core));
 assert.ok(b.includes(i===j?'均为'+i:'分别为'+i+'、'+j));
 assert.ok(c.includes(q.first===q.last?'仍为'+q.last:q.first+' → '+q.last));
 if(q.first==='用克体'&&q.last==='体克用')assert.match(c,/被动.*更多主动权/);
}
assert.match(r.summary,/控制遇到的困难.*外部的支持/);
console.log('PASS 384 summary transitions and paired mutual interactions');
