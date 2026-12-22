/* Goldy: independent line evidence -> candidate directions -> scoped convergence. No cast/storage/network mutation. */
(function(g){'use strict';
const E=g.GoldyMeihua,C=g.GoldyMeihuaClassics,B=g.GoldyMeihuaBodyUse,K=g.GoldyLineKnowledge;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const taxonomy=[
 ['stop','暂缓／停止',/停止|止于|知止|不宜.*(?:前往|行动|变|再进)|不必追|不追|不冒进|节制前进|没有继续|退驻|不妄进|不可用|暂不施展|不能前进|不宜动/],
 ['wait','等待／时机',/待时|等待|时机|合宜日期|长期|迟延|延迟|缓慢|渐|随后|终能/],
 ['goal','意向／推进',/追逐|目标|前往|进取|求婚|前进|上升|推进|出行|行动|施展|实行/],
 ['limit','条件／阻碍',/条件|没有.*向导|受阻|阻隔|危险|艰难|困|失序|不利|陷入|受限|障碍|窘迫/],
 ['support','支持／滋养',/支持|援助|辅助|助益|共享|供养|帮助|增益|照顾|承托|资源/],
 ['bond','相合／交流',/相合|亲近|结交|相遇|伙伴|诚信相交|联结|沟通|相互信任|分享|回应/],
 ['correct','修正／守正',/守正|正道|谨慎|反省|警惕|修筑|纠正|改|防|节制|警戒/],
 ['release','解困／恢复',/解除|解开|返回|复得|清除|悔消|转机|终吉|恢复|脱出/],
 ['loss','损耗／失去',/失去|剥落|损|伤|荒|破漏|失财|倒入|失所|毁|淤泥/],
 ['tone','情绪／感应',/喜悦|和悦|忧|悲|叹|感应|心念|不快|情绪|惶惶/]
];
const triTags={1:['goal'],2:['bond','tone'],3:['correct'],4:['goal'],5:['wait'],6:['limit'],7:['stop'],8:['support']};
const tags=x=>taxonomy.filter(a=>a[2].test(x)).map(a=>a[0]);
const label=k=>taxonomy.find(x=>x[0]===k)?.[1]||k;
function knowledge(id,n){
 const x=C[id]?.lines[n-1],p=K[id-1]?.[n-1];if(!x||!p||n<1||n>6)throw Error('Invalid line');
 // Editorial source semantics are separate from public paraphrase formatting. Mapping is exact for Tun 3;
 // other lines are annotated as complete source units, avoiding invented clause correspondence.
 const nodes=p.split('；');const source=g.GoldyLineSourceGroups?.[id+':'+n]||[x.text];
 const pairs=source.length===nodes.length?source.map((v,i)=>({source:v,semantic:nodes[i]})):[{source:x.text,semantic:nodes.join(' → ')}];
 const concepts=[...new Set(nodes.flatMap(tags))];
 return {id,n,tag:x.tag,text:x.text,image:x.image,plain:nodes.join('。')+'。',pairs,nodes,concepts,core:x.meaning};
}
const stage=['本卦','体互','用互','变卦'];
function analyze(q,topic,scene={}){
 const k=knowledge(q.original.id,q.moving), prior=B.analyze(q,topic,scene,'zh'),s=prior.s, has=x=>!!s.hits[x];
 const target=s.target==='other'?'对方':s.target==='self'?'你':s.target==='unclear'?'尚未锁定心象对象':prior.subject;
 const raw=String(scene.description||'');
 const ownFatigue=has('tired')&&/(?:我[^。！？\n]{0,30}(?:困|累|睡着|醒来)|(?:\bI\b|\bmy\b)[^.!?\n]{0,50}(?:tired|sleepy|fell asleep|put me to sleep|woke up)|\bI\s+(?:just\s+)?woke up)/i.test(raw);
 const priorEvidence=prior.rows.map(r=>({...r,tags:[...new Set([...(triTags[r.n]||[]),...tags(r.nature),...tags(r.meaning)])]}));
 const rows=k.concepts.map(concept=>{
  const shared=priorEvidence.filter(r=>r.tags.includes(concept));
  const evidence=[], candidates=[];
  const add=(object,action,why,independent)=>candidates.push({object,action,why,independent});
  if(concept==='stop'){
   // A reported interruption/fatigue is independent scene evidence; a body-side stopping trigram
   // controlling body fixes direction. Sender's condition, not receiver's alleged reluctance.
   const stopping=shared.filter(r=>(r.stage===1||r.stage===2)&&r.n===7&&r.relation==='用克体');
   if(ownFatigue&&scene.option==='我发出信息'&&s.target==='other')add('发送者','暂停活动、充分休息','信息明确涉及疲惫或睡眠；'+(stopping.length?'艮止作用于体（发送者）':'尚无体互止的同向依据'),stopping.length>0);
   if((has('pressure')||has('hostile')||has('obstacle'))&&s.target==='other'&&scene.option==='我发出信息')add('交流过程','暂缓沟通推进','信息存在压力、冲突或明确限制；需区分发送方与接收方',shared.some(r=>r.stage===0||r.stage===3));
   if(s.focus==='career'&&has('obstacle'))add('事业事项','暂缓有阻碍的事务','情景包含明确限制',shared.length>0);
   if(s.focus==='wealth'&&has('money')&&has('obstacle'))add('财务事项','暂缓受限的财务安排','语义涉及资金及限制',shared.length>0);
  } else if(concept==='support'&&(has('care')||has('warm'))){
   const rs=shared.filter(r=>r.relation==='体生用'||r.relation==='用生体'||r.relation==='比和');
   if(rs.length&&s.target==='other')add('对方',rs.some(r=>r.relation==='体生用')&&rs.some(r=>r.relation==='用生体')?'接收与回馈关怀的可能':rs.some(r=>r.relation==='体生用')?'感受到关怀的可能':rs.some(r=>r.relation==='用生体')?'给予关怀的可能':'交流互相支持的可能','温暖或照顾语义；相生方向决定接受与给予',true);
  } else if(concept==='bond'&&has('warm')&&!has('hostile')&&!has('pressure')&&s.target==='other'){
   add('双方交流','亲近交流的可能','温暖表达与交流取象',shared.length>0);
  } else if(concept==='limit'&&has('obstacle')){
   add(target,'面对本次所述限制','情景明确表达限制，不能据此判罚发送者',shared.length>0);
  } else if(concept==='goal'&&has('formal')&&s.focus==='career'){
   add('事业事项','推进工作或项目','情景涉及项目或工作事项',shared.length>0);
  } else if(concept==='tone'&&has('sad')&&s.target==='other'){
   add('本次沟通','对所述失落有所感应','情景明确表达失落',shared.length>0);
  } else if(concept==='wait'&&has('obstacle')){
   add(target,'等待条件改善','情景明确存在限制',shared.length>0);
  }
  const viable=candidates.filter(x=>x.independent);
  const chosen=viable.length===1?viable[0]:null;
  return {concept,shared,candidates,chosen,match:chosen?chosen.why:candidates.length?'存在候选，但作用对象或独立依据不足':'未找到充分的同维度情景依据'};
 });
 const rest=rows.find(r=>r.concept==='stop'&&r.chosen?.object==='发送者');
 // Consolidate only an independently resolved common direction. No claim of a verified thought.
 let reading;
 if(rest) reading='综合本次占问情境，'+k.tag+'呈现的'+target+'心象是：'+target+'可能认为你当前的状态宜先暂停勉强进行的活动，让自己充分休息。爻辞的独立止象与'+(rows.find(r=>r.concept==='stop').shared.some(r=>r.stage===1&&r.n===7&&r.relation==='用克体')?'体互':'用互')+'艮止克体方向、信息中所述疲惫相互匹配，两处止象优先指向你当下的活动。';
 else {
  const resolved=rows.filter(r=>r.chosen);
  reading=(s.target==='unclear'?'本次尚未明确心象对象，先保留爻义。':'就'+target+'而言，'+k.tag+'的核心象意是'+k.core+'。')+
   (resolved.length?'结合独立取象和情景，可能指向'+[...new Set(resolved.map(r=>r.chosen.action))].join('、')+'。':'')+
   (rows.some(r=>!r.chosen)?'其他象意仍保留在卦理层，不据此指定具体心理或原因。':'');
 }
 const trend=rest?[...k.nodes,'情景归一：暂停活动／休息']:k.nodes;
 return {k,prior,rows,target,reading,trend,raw,rest:!!rest};
}
function render(q,topic,scene={},lang='zh'){
 const a=analyze(q,topic,scene),{k,prior,rows}=a,en=lang==='en',t=(z,e)=>en?e:z;
 const section=(i,z,e,html)=>'<section class="gb-card gl-step"><h3>'+String(i).padStart(2,'0')+'. '+t(z,e)+'</h3>'+html+'</section>';
 const p=x=>'<p>'+esc(x)+'</p>', chips=a=>'<div class="gl-chips">'+a.map(v=>'<span>'+esc(v)+'</span>').join('')+'</div>';
 const table=(h,rs)=>'<div class="gb-table-wrap"><table><thead><tr>'+h.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rs.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const evidence=prior.rows.filter(r=>r.read).map(r=>[stage[r.stage],r.relation,r.read]);
 return '<div class="gb-body-use gl-reading" lang="zh-CN"><div class="gb-card gl-head"><b>'+esc(q.original.name)+' · '+esc(k.tag)+'</b><small>'+t('测算对象','Focus')+'：'+esc(a.target)+'</small></div>'+
 (en?p('The new editorial line annotations are currently in Chinese; original text is retained.'):'')+
 section(1,'爻辞与小象传','Line and Image','<h4>'+t('原文爻辞','Line')+'</h4>'+p(k.text)+'<h4>'+t('小象传','Image')+'</h4>'+p(k.image))+
 section(2,'通俗理解','Plain meaning',p(k.plain))+
 section(3,'原文核心语义','Core semantics',table([t('原文依据','Source'),t('核心语义','Meaning')],k.pairs.map(r=>[r.source,r.semantic])))+
 section(4,'核心逻辑链','Logic chain','<div class="gl-chain">'+k.nodes.map(v=>'<span>'+esc(v)+'</span>').join('<i aria-hidden="true">↓</i>')+'</div>')+
 section(5,'核心卦意','Core imagery',p(k.core)+chips(k.concepts.map(label)))+
 section(6,'占问情景与前序成果','Context and prior results',p([scene.category,scene.option].filter(Boolean).join(' · '))+ (a.raw?'<details><summary>'+t('查看情景原文','Original context')+'</summary>'+p(a.raw)+'</details>':'')+p(prior.s.labels.map(x=>x[0]).join('、')||t('未识别明确情景语义','No matched context'))+table(['阶段','生克','前序象意'],evidence.length?evidence:prior.rows.map(r=>[stage[r.stage],r.relation,r.nature])))+
 section(7,'爻辞与情景融合分析','Fusion analysis',
 '<div class="gl-chain"><span>独立爻义</span><i>↓</i><span>前序同类象意 × 身份及作用方向 × 情景事实</span><i>↓</i><span>'+esc(a.rest?'统一止象：发送者休息':rows.some(r=>r.chosen)?'有依据的共同指向':'保留独立象意')+'</span></div>'+
 table(['核心卦象','情景匹配','测算对象心象／事项'],rows.length?rows.map(r=>[label(r.concept)+(r.shared.length?' · '+r.shared.map(x=>stage[x.stage]+' '+x.relation).join('、'):''),r.match,r.chosen?r.chosen.action:'保留原义']):[[k.core,'无足够匹配','保留原义']]))+
 section(8,'融入情景后的综合白话','Integrated interpretation',p(a.reading))+
 section(9,'核心情景关键词及趋势','Keywords and trend',chips(a.rest?['活动意向','暂停','休息']:k.concepts.map(label))+'<div class="gl-chain gl-trend">'+a.trend.map(v=>'<span>'+esc(v)+'</span>').join('<i>↓</i>')+'</div>')+
 '<p class="gb-note">传统象意推演，不是已证实的心理事实或概率预测。情景识别采用有限本地语义规则。</p></div>';
}
function rulesHTML(lang='zh'){return '<details><summary>'+(lang==='en'?'Line reading rules':'爻辞解读规则')+'</summary><p>九步体系：原文及小象、通俗理解、原文核心语义、逻辑链、核心卦意、占问情景与前序成果、象意融合、综合白话、关键词与趋势。</p><p>先独立取义，再继承体用生克结果。比较相近象意、测算身份、作用方向及情景独立依据，能归一则归一；无充分依据保留原义，不强行统一，不无故归责，不从局部称呼断定心象。趋势仅为象意，不作虚假分值。</p></details>';}
g.GoldyMeihuaLineFusion={knowledge,analyze,render,rulesHTML};
})(window);
