/* Goldy Destiny: independent body/use interpretation. No storage, network or cast mutation. */
(function(g){
'use strict';
const E=g.GoldyMeihua;
const elements=['木','火','土','金','水'];
const colors=['#399568','#d35e51','#b28a43','#9399a4','#5489cb'];
const enElements=['Wood','Fire','Earth','Metal','Water'];
const lex=[
null,
[['刚健、主动、创造、主导','Strength, initiative, leadership'],['主动推进','initiative']],
[['喜悦、交流、言语、和悦','Joy, speech, communication'],['交流和悦','harmonious communication']],
[['光明、依附、显现、明辨','Clarity, attachment, visibility'],['显现与理解','clarity and understanding']],
[['行动、发动、变化、惊动','Movement, activity, change'],['行动与变化','movement and change']],
[['顺入、柔顺、渐进','Gentleness, penetration, gradual progress'],['渐进与顺应','gradual adaptation']],
[['险阻、陷入、流动','Obstacles, danger, flow'],['阻碍与流动','obstacles and flow']],
[['停止、界限、阻隔、静止','Stopping, boundaries, restraint'],['停止或限制','stopping or restraint']],
[['柔顺、承载、接纳、顺应','Receptivity, support, adaptation'],['承载或顺应','receptivity or adaptation']]
];
const relationNames={
'体生用':['体生用','Body generates use'], '用生体':['用生体','Use generates body'], '体克用':['体克用','Body controls use'], '用克体':['用克体','Use controls body'], '比和':['比和','Same element']};
const relMeaning={
'体生用':[['给予滋养（传统亦有泄气之象）','Gives nourishment (traditionally also expenditure)'],['获得滋养','Receives nourishment']],
'用生体':[['获得滋养','Receives nourishment'],['给予滋养','Gives nourishment']],
'体克用':[['形成制约','Exerts restraint'],['受到制约','Receives restraint']],
'用克体':[['受到制约','Receives restraint'],['形成制约','Exerts restraint']],
'比和':[['同类协同','Coordination'],['同类协同','Coordination']]};
const stages=[['本卦','Original'],['体互','Body-side mutual'],['用互','Use-side mutual'],['变卦','Changed']];
const t=(pair,lang)=>pair[lang==='en'?1:0];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tri=(n,lang)=>lang==='en'?E.trigrams[n].e+' / '+enElements[elements.indexOf(E.trigrams[n].el)]:E.trigrams[n].z+E.trigrams[n].el;
function derive(q){
 const top=q.moving<=3, body=q.body;
 const records=[q.use,top?q.mutual.u:q.mutual.l,top?q.mutual.l:q.mutual.u,q.changedUse].map((n,i)=>({stage:i,n,body,relation:E.relation(E.trigrams[body].el,E.trigrams[n].el),element:E.trigrams[n].el}));
 return {body,bodyElement:E.trigrams[body].el,records};
}
// Local, bounded bilingual semantic classification. Evidence is text span + negation-aware category,
// not a claim to unrestricted translation or understanding.
const features=[
 ['warm',/温暖|温柔|甜蜜|亲爱|小宝宝|想你|爱你|拥抱|照顾|baby\b|darling\b|sweet\b|love\b|miss you|tuck me|🥰|❤️/giu],
 ['share',/昨天|今天|刚刚|分享|醒来|睡着|电脑|工作|yesterday|today|just woke|sharing|computer|\bMac\b|work|fell asleep/giu],
 ['tired',/疲惫|疲劳|太累|好累|困了|睡着|忘记关灯|sleepy|tired|exhausted|fell asleep|put me to sleep|forgot to turn off the light/giu],
 ['care',/照顾|关心|休息|盖好被|take care|tuck me|turn off the light|rest\b/giu],
 ['pressure',/必须|否则|不许|逼迫|威胁|强迫|must\b|or else|you have to|threaten/giu],
 ['hostile',/滚开|讨厌你|恨你|侮辱|shut up|hate you|idiot|stupid/giu],
 ['formal',/会议|合同|报价|项目|meeting|contract|proposal|project/giu],
 ['question',/[?？]|是否|能否|怎么|如何|\bwould\b|\bcould\b/giu],
 ['sad',/难过|伤心|失望|委屈|sad\b|upset|disappointed/giu],
 ['money',/收入|支出|资金|预算|收益|income|budget|revenue|funding/giu],
 ['intention',/期待|希望|计划|打算|想要|\bhope\b|\bplan\b|\bwant to\b|look forward/giu],
 ['obstacle',/阻碍|限制|无法|困难|delay|blocked|cannot|can't|obstacle/giu]
];
const contextNames={share:['日常分享','Daily sharing'],warm:['温暖表达','Warm expression'],question:['询问','Question'],formal:['事务沟通','Formal communication'],intention:['期待或计划','Expectation or plan'],obstacle:['所述限制','Reported constraint'],sad:['失落表达','Sadness'],care:['照顾或陪伴','Care or companionship']};
const factRules=[
 [/(?:包裹|快递|邮寄|parcel|package|delivery|postage)/iu,['涉及包裹或寄送','Parcel or delivery']],
 [/(?:零食|食物|奶粉|snacks?|food|milk powder)/iu,['涉及食物或零食','Food or snacks']],
 [/(?:小猫|猫咪|宠物|\bcat(?:s)?\b|kitten|pet\b)/iu,['涉及宠物','Pets']],
 [/(?:见面|相见|meet(?:ing)? (?:you|up)|see you)/iu,['涉及见面期待或安排','Meeting or arrangements']],
 [/(?:电脑|工作|computer|\bMac\b|\bwork\b)/iu,['涉及电脑或工作','Computer or work']],
 [/(?:睡着|困了|醒来|睡眠|fell asleep|sleepy|woke up|put me to sleep)/iu,['涉及睡眠或疲惫','Sleep or tiredness']],
 [/(?:照顾|关心|take care|tuck me|look after)/iu,['涉及照顾或关心','Care or concern']],
 [/(?:礼物|gift|present\b)/iu,['涉及礼物','Gifts']],
 [/(?:资金|预算|budget|funding)/iu,['涉及资金或预算','Funding or budget']],
 [/(?:合同|项目|contract|project)/iu,['涉及合同或项目','Contracts or projects']]
];
function sceneData(scene={},topic=''){
 const source=String(scene.description||''), hits={};
 for(const [key,re] of features){
  const m=[...source.matchAll(re)].filter(v=>!/(?:不|没有|并非|not\s+|never\s+|no\s+)$/i.test(source.slice(Math.max(0,v.index-8),v.index)));
  if(m.length)hits[key]=m.map(x=>x[0]);
 }
 const has=k=>Boolean(hits[k]);
 const explicitMind=/对方.{0,8}(?:想法|心念|心象|感受|怎么想)|what (?:does|did) (?:he|she|they) think/i.test(source);
 const focus=topic==='mind'||(!topic&&explicitMind)?'mind':topic==='love'?'love':topic==='career'?'career':topic==='wealth'?'wealth':'matter';
 const option=scene.option||'';
 const other=/对方态度|我发出信息|等待回复/.test(option)||/对方|他怎么|她怎么|what (?:does|did) (?:he|she|they) think/i.test(source);
 const self=option==='我的态度';
 const person=focus==='mind'&&(other||option==='我收到信息')&&!self;
 const target=person?'other':focus==='mind'&&self?'self':focus==='mind'?'unclear':'event';
 const labels=[];
 if(has('hostile'))labels.push(['存在明显冲突性措辞','Conflict-related wording']);
 if(has('pressure'))labels.push(['带有要求或施压措辞','Demand or pressure wording']);
 if(has('warm')&&!has('hostile')&&!has('pressure'))labels.push(['温暖、自然','Warm and natural']);
 if(has('share'))labels.push(['日常生活分享','Daily-life sharing']);
 if(has('tired'))labels.push(['透露疲惫状态','Reports tiredness']);
 if(has('care'))labels.push(['涉及陪伴或照顾','Care or companionship']);
 if(has('formal'))labels.push(['涉及正式事务','Formal matters']);
 if(has('sad'))labels.push(['涉及失落情绪','Sadness or disappointment']);
 if(has('money'))labels.push(['涉及财务条件','Financial conditions']);
 if(has('obstacle'))labels.push(['涉及明确限制','Reported constraint']);
 if(!labels.length&&has('question'))labels.push(['询问或请求','Question or request']);
 const facts=factRules.filter(([re])=>re.test(source)).map(([,pair])=>pair);
 return {target,focus,hits,labels,facts,source,language:/[\u3400-\u9fff]/.test(source)?'zh':/[a-z]/i.test(source)?'en':'other',scope:focus==='mind'?['即时心象','Immediate mind image']:['本次占问事项','This specific matter']};
}
const domains={love:['双方关系','the relationship'],career:['事业事项','the career matter'],wealth:['财务事项','the financial matter'],matter:['所问事项','the matter'],mind:['所问心象','the mind image']};
function analyze(q,topic,scene={},lang='zh'){
 const d=derive(q),s=sceneData(scene,topic),L=p=>t(p,lang),other=s.target==='other',self=s.target==='self';
 const body=other||self?L(['你','You']):L(['占问主体','Subject']);
 const use=other||self?L(['对方','Other person']):L(domains[s.focus]);
 const has=k=>Boolean(s.hits[k]);
 const ownFatigue=scene.option==='我发出信息'&&has('tired')&&/(?:我[^。！？\n]{0,30}(?:困|累|睡着|醒来)|(?:\bI\b|\bmy\b)[^.!?\n]{0,55}(?:tired|sleepy|fell asleep|put me to sleep|woke up)|\bI\s+(?:just\s+)?woke up)/i.test(s.source);
 const subject=other?L(['对方','The other person']):self?L(['你','You']):L(domains[s.focus]);
 const rows=d.records.map(r=>{
  const mutual=r.stage===1||r.stage===2, side=mutual||!other?0:1, meaning=L(relMeaning[r.relation][side]);
  const nature=L(lex[r.n][1]);
  const base=mutual?(lang==='en'?meaning+' · '+nature:'体方'+meaning+'（'+nature+'）'):(lang==='en'?meaning:(other?'用方':'体方')+meaning);
  let match='',read='',key='',partial=false;
  // Apply evidence-backed semantic rules; no assumed cause, no guessed action or score.
  if(other&&!mutual&&r.relation==='体生用'&&has('warm')&&!has('pressure')&&!has('hostile')){
   match=L(['温暖、自然的亲密生活分享','Warm, natural personal sharing']);read=L(['对方可能从这次温暖的生活分享中感受到情感上的滋养与亲近。','The other person may experience warmth and closeness from this personal sharing.']);key=L(['温暖亲近','Warmth and closeness']);
  }else if(other&&!mutual&&r.relation==='体克用'&&ownFatigue){
   match=L(['分享中透露的疲惫状态','Reported tiredness']);read=L(['对方的心绪可能受到你所分享的疲惫状态牵动，产生关切、心疼与挂念。','The other person may be emotionally affected by your reported tiredness, perhaps feeling concern.']);key=L(['情感牵动','Emotional concern']);
  }else if(other&&mutual&&r.relation==='用克体'&&ownFatigue&&r.n===7){
   match=L(['疲惫与活动停止','Tiredness and interruption']);read=L(['对方可能认为，你目前的生活状态需要适当停下来，不宜继续勉强工作。','The other person may think you need to pause rather than push yourself.']);key=L(['希望你休息','Wish for rest']);
  }else if(other&&mutual&&r.relation==='用克体'&&ownFatigue&&r.n===8){
   match=L(['顺应身体的休息需要','Responding to the need for rest']);read=L(['对方可能希望你顺应身体的需要，让自己得到充分的休息。','The other person may wish you to respond to your need for rest.']);key=L(['顺应休息需要','Respond to rest needs']);
  }else if(other&&!mutual&&r.relation==='体生用'&&has('care')&&!has('hostile')&&!has('pressure')){
   match=L(['陪伴或照顾的表达','Expression of care or companionship']);read=L(['对方可能感受到这份陪伴期待所传递的情感支持。','The other person may experience emotional support in the expression of companionship.']);key=L(['情感支持','Emotional support']);
  }else if(other&&!mutual&&r.relation==='用生体'&&has('care')){
   match=L(['涉及陪伴或照顾','Care or companionship']);read=L(['卦意指向对方给予关怀或支持的可能性，具体行为仍需现实互动确认。','The imagery suggests possible care or support from the other person, not a verified action.']);key=L(['关怀回馈','Support']);
  }else if(!other&&s.target!=='unclear'&&(has('formal')||has('money')||has('obstacle'))){
   match=L(s.labels.find(x=>x[0].includes('事务')||x[0].includes('财务')||x[0].includes('限制'))||s.labels[0]);
   read=lang==='en'?subject+': the symbolic relation is '+meaning.toLowerCase()+(mutual?' through '+nature:'')+'.':subject+'在这一阶段呈现'+meaning+'之象'+(mutual?'，作用性质偏向'+nature:'')+'。';key=meaning;
  }
  if(!read&&!mutual&&other&&s.labels.length){
   const context=s.labels[0];match=L(context);
   const toneZh=s.labels.map(x=>x[0]).join('、')||'本次沟通';
   const factZh=s.facts.length?s.facts.map(x=>x[0].replace(/^涉及/,'')).join('、'):'';
   const scopeZh=factZh?'围绕“'+factZh+'”的'+toneZh:toneZh;
   const alternatives={
    '体生用':['在'+scopeZh+'中，你传递出的情绪或心意可能被对方接收，但主动付出与消耗也相对明显','in this context, what you expressed may be received by the other person, with noticeable emotional effort on your side'],
    '用生体':['在'+scopeZh+'中，对方可能带有愿意回应、接住或提供支持的心象','in this context, the other person may be open to responding or offering support'],
    '体克用':['在'+scopeZh+'中，你的表达对对方当前的节奏或想法形成了直接牵动，对方需要时间消化或权衡','in this context, your message may directly weigh on the other person’s pacing or thoughts, requiring time to process'],
    '用克体':['在'+scopeZh+'中，对方可能表现出克制、保留或保持距离的姿态，沟通推进易受节制','in this context, the other person may show restraint, caution or distance, slowing the exchange'],
    '比和':['在'+scopeZh+'中，双方的状态与步调相对接近，容易彼此理解并协调沟通','in this context, both sides are relatively aligned in tone and pacing, favoring mutual understanding']};
   const keyMap={
    '体生用':['心意传递与付出','Expression and effort'],
    '用生体':['回应与支持倾向','Openness and support'],
    '体克用':['牵动对方权衡','Weighing and pacing'],
    '用克体':['克制与保持距离','Restraint and distance'],
    '比和':['步调协调相近','Aligned pacing']};
   read=L(['结合本次情景，'+alternatives[r.relation][0]+'。','In this context, '+alternatives[r.relation][1]+'.']);key=L(keyMap[r.relation]);
  }
  if(!read&&s.target==='event'&&s.labels.length){
   match=L(s.labels[0]);read=lang==='en'?subject+': '+meaning.toLowerCase()+(mutual?', with imagery of '+nature:'')+' as a symbolic tendency.':subject+'在这一阶段呈现'+meaning+'之象'+(mutual?'，作用性质偏向'+nature:'')+'。';key=meaning;
  }
  if(!read&&mutual&&s.target!=='unclear'){
   const classMap={1:['formal','intention'],2:['share','warm','question'],3:['share','question','formal'],4:['share','intention'],5:['obstacle','intention'],6:['obstacle','sad'],7:['obstacle'],8:['care','warm']};
   const grounded=(classMap[r.n]||[]).filter(has);
   if(grounded.length){
    match=L(['情景相关语义：','Related context: '])+grounded.map(k=>L(contextNames[k])).join('、');
    read=L(['发展过程中，'+nature+'与上述情景有象意上的对应。体方'+relMeaning[r.relation][0][0]+'，互卦因素'+relMeaning[r.relation][1][0]+'。具体影响对象及表现仍不能据此认定。','In the intermediate stage, '+nature+' relates symbolically to the context. Body: '+relMeaning[r.relation][0][1]+'; mutual factor: '+relMeaning[r.relation][1][1]+'. Its specific effect remains uncertain.']);
    key=nature;partial=true;
   }
  }
  if(!read){
   match=L(['具体情景指向尚未确定','Specific contextual referent unresolved']);
   read=L(['基础象意：体方'+relMeaning[r.relation][0][0]+'，'+(mutual?'互卦因素':'用方')+relMeaning[r.relation][1][0]+'；取象为'+nature+'。尚无充分依据确定具体心理或事件。','Symbolic basis: body '+relMeaning[r.relation][0][1]+', other factor '+relMeaning[r.relation][1][1]+'; imagery: '+nature+'. Specific implications remain unresolved.']);
   key=L(['卦理 · '+nature,'Symbolism · '+nature]);
   return {...r,meaning,base,nature,match,read,key,resolved:false};
  }
  return {...r,meaning,base,nature,match,read,key,resolved:!partial,partial};
 });
 return {...d,s,bodyName:body,useName:use,rows,subject};
}
function diagram(h,lang,color){
 return '<svg viewBox="0 0 100 108" width="78" aria-hidden="true">'+h.lines.slice().reverse().map((v,i)=>v?'<rect x="5" y="'+(4+i*17)+'" width="90" height="9" rx="1" fill="'+color(i)+'"/>':'<rect x="5" y="'+(4+i*17)+'" width="39" height="9" rx="1" fill="'+color(i)+'"/><rect x="56" y="'+(4+i*17)+'" width="39" height="9" rx="1" fill="'+color(i)+'"/>').join('')+'</svg>';
}
const source2='https://zh.wikisource.org/wiki/梅花易數/卷二', source3='https://zh.wikisource.org/wiki/梅花易數/卷三';
const classics=[
['最切看互卦变卦，互变亦用也。','Mutual and changed trigrams also act as use.'],
['用为占之即应，互为中间之应，变为事占之终应。','Use represents the immediate response, mutual the intermediate response, and changed the final response.'],
['体互最紧，用互次之。','The body-side mutual takes precedence over the use-side mutual.']];
const rules=[
['统一朗读','顶栏唯一喇叭朗读完整当前标签，原六节保留。','Unified narration','The single top speaker reads the current tab; retain all six sections.'],
['完整四项与双方作用','图后先展示总结，原六节保留。本用、体互、用互、变用四项均进入基础关系及情景匹配表，分别说明体方与对应作用方，三个阶段均进入白话与趋势。','Complete stages and roles','Summary follows diagrams; retain six sections, four relationship rows, separate roles, and three stages.'],
['传统卦理依据','以《梅花易数》卷二、卷三体用互变为基础。','Classical basis','Use the body/use and mutual/change principles of Meihua Yishu, volumes 2–3.'],
['五行作用关系','区分用生体、体生用、体用比和、体克用、用克体。生克方向固定，按占问对象转换视角。','Five relations','Preserve the five-element direction; interpret from the requested subject.'],
['本互变与互卦取象','本用为即时之应，互卦为中间之应，变用为最终之应。体互优先，分别提取两个互卦的性质。','Stages and mutual imagery','Original, mutual and changed stages; distinguish both mutual trigrams.'],
['身份定位','根据占问目的与具体情景锁定身份；白话使用实际人物或事件称谓。','Identity','Identify roles before contextual interpretation.'],
['整体情景识别','综合表达基调、情感内容、行为意图及关键事实；局部称呼不决定整体语义。允许识别不足。','Context','Assess the whole message; allow unknowns.'],
['情景匹配','先独立取义，再以同维度匹配情景；不擅自改变原始卦意。','Matching','Keep traditional symbolism independent before contextual matching.'],
['吉凶范围','区分即时与长期、局部与整体；相克不等于严重危险，相生不等于现实成功。','Scope','Do not turn local or immediate symbolism into lasting outcomes.'],
['归因规则','有依据才归因，无明确过错不制造过错，不暗示用户应增加付出。','Attribution','No unsupported blame or pressure to give more.'],
['有效信息展示','减少重复，有依据才展示强度或指数；不生成虚假概率。','Display','Do not invent scores or repeat information.'],
['语言与独立解卦','保留原文；本地程序独立于外部AI解卦，当前规则识别支持中英文常见语义，未匹配内容不强译。','Language','Preserve input; local bounded Chinese/English classification, no fabricated translation.']
];
function knowledge(lang,initial){
 const L=p=>t(p,lang);
 return '<div class="gb-knowledge-inner" data-gb-knowledge-panel hidden><label>'+L(['选择体卦五行','Choose body element'])+' <select data-gb-element>'+elements.map((e,i)=>'<option value="'+i+'" '+(i===initial?'selected':'')+'>'+L([e,enElements[i]])+'</option>').join('')+'</select></label><div data-gb-knowledge>'+knowledgeRows(initial,lang)+'</div></div>';
}
function knowledgeRows(i,lang){const L=p=>t(p,lang),name=n=>L([elements[n],enElements[n]]);return [[(i+4)%5,'用生体',name((i+4)%5)+' → '+name(i)],[(i+1)%5,'体生用',name(i)+' → '+name((i+1)%5)],[i,'比和',name(i)+' = '+name(i)],[(i+2)%5,'体克用',name(i)+' × '+name((i+2)%5)],[(i+3)%5,'用克体',name((i+3)%5)+' × '+name(i)]].map(([n,k,r])=>'<div class="gb-krow"><b style="color:'+colors[n]+'">'+name(n)+'</b><span>'+L(relationNames[k])+' · '+L(relMeaning[k][0])+'</span><small>'+r+'</small></div>').join('');}
function disk(d,lang){
 const positions=[[170,40],[290,128],[244,270],[96,270],[50,128]], bi=elements.indexOf(d.bodyElement),active=new Set(), used=new Set([bi]);
 for(const r of d.records){const j=elements.indexOf(r.element);used.add(j);if(r.relation==='比和')continue;active.add((r.relation==='体生用'||r.relation==='体克用')?bi+':'+j:j+':'+bi);}
 let x='<svg viewBox="0 0 340 315" class="gb-disk" role="img" aria-label="'+t(['五行生克关系图','Five-element relationship diagram'],lang)+'"><defs><marker id="gb-s" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#399568"/></marker><marker id="gb-k" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#d35e51"/></marker></defs><circle cx="170" cy="165" r="125" fill="none" stroke="currentColor" opacity=".09"/>';
 positions.forEach((p,i)=>positions.forEach((q,j)=>{const s=j===(i+1)%5;if(!s&&j!==(i+2)%5)return;const n=Math.hypot(q[0]-p[0],q[1]-p[1]),a=active.has(i+':'+j);x+='<line x1="'+(p[0]+(q[0]-p[0])*34/n)+'" y1="'+(p[1]+(q[1]-p[1])*34/n)+'" x2="'+(q[0]-(q[0]-p[0])*39/n)+'" y2="'+(q[1]-(q[1]-p[1])*39/n)+'" stroke="'+(s?'#399568':'#d35e51')+'" stroke-width="'+(a?3.5:1.2)+'" opacity="'+(a?1:.12)+'" stroke-dasharray="'+(s?'none':'6 4')+'" marker-end="url(#gb-'+(s?'s':'k')+')" />';}));
 positions.forEach(([x0,y],i)=>{const tags=[...(i===bi?[t(['体','Body'],lang)]:[]),...d.records.filter(r=>r.element===elements[i]).map(r=>t(stages[r.stage],lang))];x+='<circle cx="'+x0+'" cy="'+y+'" r="32" fill="'+colors[i]+'" fill-opacity="'+(used.has(i)?.16:.04)+'" stroke="'+colors[i]+'" stroke-width="'+(i===bi?3:1.5)+'"/><text x="'+x0+'" y="'+(y-1)+'" font-size="22" font-weight="700" text-anchor="middle" fill="'+colors[i]+'">'+t([elements[i],enElements[i]],lang)+'</text><text x="'+x0+'" y="'+(y+15)+'" font-size="'+(lang==='en'?7:9)+'" text-anchor="middle" fill="'+colors[i]+'">'+esc(tags.join('·'))+'</text>';});
 if(d.records.some(r=>r.relation==='比和'))x+='<text x="170" y="164" text-anchor="middle" font-size="13" fill="currentColor">'+t(['比和','Same element'],lang)+'</text>';
 return x+'</svg>';
}
function render(q,topic,scene,lang='zh'){
 const L=p=>t(p,lang),d=analyze(q,topic,scene,lang),h=[q.original,q.mutual,q.changed],rec=d.rows,triName=n=>tri(n,lang),section=(title,html)=>'<section class="gb-card"><h3>'+title+'</h3>'+html+'</section>',table=(heads,rows,cls='')=>'<div class="gb-table-wrap"><table'+(cls?' class="'+cls+'"':'')+'>'+(cls==='gl-col-rel'?'<colgroup><col><col><col></colgroup>':cls==='gl-col-4'?'<colgroup><col><col><col><col></colgroup>':'')+'<thead><tr>'+heads.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const relName=r=>L(relationNames[r.relation]), stage=r=>L(stages[r.stage]);
 const opposite=r=>r.stage===1?L(['体互因素','Body-side mutual factor']):r.stage===2?L(['用互因素','Use-side mutual factor']):d.useName;
 const stageLabel=[['即时之应','Immediate'],['中间之应','Intermediate'],['最终之应','Final']];
 const relationText=r=>{const a=triName(d.body),b=triName(r.n);return r.relation==='比和'?a+' = '+b:r.relation==='体生用'?a+L([' 生 → ',' generates → '])+b:r.relation==='体克用'?a+L([' 克 → ',' controls → '])+b:r.relation==='用生体'?b+L([' 生 → ',' generates → '])+a:b+L([' 克 → ',' controls → '])+a;};
 const theme=['#41946b','#c66c62','#b39762'];
 const overview='<div class="gb-card gb-three">'+h.map((v,i)=>{const rs=i===1?[rec[1],rec[2]]:[rec[i===0?0:3]],names=rs.map(relName);return '<div><small>'+L([['本卦','互卦','变卦'][i],['Original','Mutual','Changed'][i]])+'</small><b>'+esc(lang==='en'?v.en:v.name)+'</b>'+diagram(v,lang,j=>i!==1&&((q.moving<=3&&j<3)||(q.moving>3&&j>=3))?'#5489cb':theme[i])+'<strong style="color:'+theme[i]+'">'+esc(i===1&&rs.every(r=>r.relation==='用克体')?L(['互克体','Mutual controls body']):[...new Set(names)].join(' / '))+'</strong><small>'+rs.map(relationText).map(esc).join('<br>')+'</small><small>'+L(stageLabel[i])+'</small></div>';}).join('')+'</div>';
 const k=knowledge(lang,elements.indexOf(d.bodyElement));
 const panel='<div class="gb-card gb-wheel gb-knowledge" data-gb-lang="'+lang+'"><button type="button" class="gb-knowledge-title" data-gb-toggle aria-expanded="false">'+L(['五行体用生克关系','Five-element body/use relations'])+' ▾</button>'+disk(d,lang)+'<div class="gb-legend"><span style="color:#399568">━━ '+L(['相生','Generation'])+'</span><span style="color:#d35e51">┄┄ '+L(['相克','Control'])+'</span></div>'+k+'</div>';
 const original=section(L(['01. 传统卦理与基础生克含义','01. Classical basis and meanings']),'<small>《梅花易数》· <a href="'+source2+'" target="_blank" rel="noopener">'+L(['卷二','Volume 2'])+'</a> · <a href="'+source3+'" target="_blank" rel="noopener">'+L(['卷三','Volume 3'])+'</a></small><h4>'+L(['原文','Original text'])+'</h4>'+classics.map(p=>'<p>'+esc(p[0])+(lang==='en'?'<br>'+esc(p[1]):'')+'</p>').join('')+'<h4>'+L(['通俗理解','Plain explanation'])+'</h4><p>'+L(['本用反映当前作用，互卦反映发展过程，变用反映最终趋势。互卦的两个经卦分别与原体卦、原用卦的位置对应；两者均与体卦比较，体互优先，用互其次。','Original use represents the immediate stage; mutual the process; changed use the final stage. Both mutual trigrams are compared with the original body; the body-side mutual takes priority.'])+'</p>'+table([L(['生克关系','Relation']),L(['体方（','Body ('])+d.bodyName+')',L(['用方／互卦因素','Use / mutual factor'])],rec.map(r=>[stage(r)+' · '+relName(r),d.bodyName+'：'+L(relMeaning[r.relation][0]),opposite(r)+'：'+L(relMeaning[r.relation][1])]),'gl-col-rel'));
 const mutual=section(L(['02. 互卦作用性质分析','02. Mutual imagery']),'<div class="gb-two">'+rec.slice(1,3).map(r=>'<div class="gb-inner"><div class="gb-center">'+diagram({lines:E.trigrams[r.n].a},lang,()=> '#b39762').replace('viewBox="0 0 100 108"','viewBox="0 0 100 53"')+'<b>'+stage(r)+' · '+triName(r.n)+'</b><small>'+L(r.stage===1?['优先取象','Primary imagery']:['辅助取象','Secondary imagery'])+'</small></div><h4>'+L(['核心取象','Imagery'])+'</h4><p>'+L(lex[r.n][0])+'</p><h4>'+L(['五行作用','Element relation'])+'</h4><p>'+esc(relationText(r))+'</p><h4>'+L(['综合卦意','Combined meaning'])+'</h4><p>'+esc(r.base)+'</p></div>').join('')+'</div>');
 const identity=section(L(['03. 占问情景与身份定位','03. Context and identity']),'<div class="gb-two"><div><small>'+L(['测算对象','Focus'])+'</small><b>'+esc(d.subject)+'</b></div><div><small>'+L(['时间范围','Scope'])+'</small><b>'+L(d.s.scope)+'</b></div><div class="gb-role" style="border-color:#5489cb66"><small>'+L(['体卦','Body'])+' · '+triName(d.body)+'</small><b>'+esc(d.bodyName)+'</b></div><div class="gb-role" style="border-color:#39956866"><small>'+L(['用卦','Use'])+' · '+triName(q.use)+'</small><b>'+esc(d.useName)+'</b></div></div>'+(d.s.labels.length?'<h4>'+L(['整体情景定性','Context summary'])+'</h4><p>'+d.s.labels.map(L).map(esc).join('、')+'。</p>':'')+(d.s.target==='unclear'?'<p>'+L(['请明确心象测自己还是对方：可在起卦页选择具体情景或补充占问对象。','Specify whose mind image is sought in the casting scene.'])+'</p>':''));
 const matches=rec.filter(r=>r.match&&r.read),matching=matches.length?section(L(['04. 生克关系与情景匹配','04. Context matching']),table([L(['生克关系','Relation']),L(['基础卦意','Meaning']),L(['情景匹配','Context']),L(['测算对象心象','Subject interpretation'])],matches.map(r=>[stage(r)+'·'+relName(r),r.base,r.match,r.key]),'gl-col-4')):'';
 const groups=[[rec[0]],[rec[1],rec[2]],[rec[3]]];
 const stageTitles=[['本卦 · 即时感受','Original · Immediate'],['互卦 · 内在过程','Mutual · Process'],['变卦 · 心象变化','Changed · Outlook']];
 const stageNames=[['本卦','Original'],['互卦','Mutual'],['变卦','Changed']];
 const readingData=groups.map((rs,i)=>({title:L(stageTitles[i]),name:L(stageNames[i]),text:rs.filter(r=>r.read).map(r=>r.read).join(' '),keys:[...new Set(rs.filter(r=>r.key&&!String(r.key).startsWith('卦理 ·')).map(r=>r.key))],fallbackKeys:[...new Set(rs.filter(r=>r.key).map(r=>r.key))]}));
 const readingBody=readingData.map(g=>g.text?'<div class="gb-stage"><h4>'+esc(g.title)+'</h4><p>'+esc(g.text)+'</p></div>':'').join('');
 const reading=matches.length?section(L(['05. 综合白话解读','05. Plain reading']),readingBody):'';
 // Section 06 extracts actual contextual trend keywords from completed Section 05 analysis first.
 const trend=matches.length?section(L(['06. 核心情景发展趋势','06. Contextual trend']),'<div class="gb-three gb-trend">'+readingData.map(g=>{const ks=g.keys.length?g.keys:g.fallbackKeys;return ks.length?'<div><b>'+esc(ks.join(' · '))+'</b><small>'+esc(g.name)+'</small></div>':'';}).join('')+'</div>'):'';
 // Top summary directly references the exact same Section 05 data (no separate summary rewrite).
 const topSummary='<section class="gb-card gb-summary" data-gb-summary><h3>'+L(['综合白话总结','Summary'])+'</h3>'+readingData.map(g=>g.text?'<p><b>'+esc(g.name)+'：</b>'+esc(g.text)+'</p>':'').join('')+'<p class="gb-note">'+L(['以上内容直接引用第 05 板块综合白话解读；传统象意推演，不代表已证实的心理或事件。','Directly references Section 05 plain reading; symbolic interpretation only.'])+'</p></section>';
 return '<div class="gb-body-use" lang="'+(lang==='en'?'en':'zh-CN')+'">'+overview+panel+topSummary+original+mutual+identity+matching+reading+trend+'<p class="gb-note">'+L(['以上为传统卦理的象征性推演，不代表已证实的心理或事件。','Symbolic interpretation, not verified thoughts or events.'])+'</p></div>';
}
function rulesHTML(lang='zh'){const L=p=>t(p,lang);return '<section class="panel gb-rules"><h2>'+L(['梅花易数解卦规则','Meihua reading rules'])+'</h2><p>'+L(['点击起卦后，将进入完整的解卦页面。','After casting, the result page opens.'])+'</p><details open><summary>'+L(['体用生克规则','Body/use rules'])+'</summary>'+rules.map(r=>'<h4>'+esc(lang==='en'?r[2]:r[0])+'</h4><p>'+esc(lang==='en'?r[3]:r[1])+'</p>').join('')+'</details>'+[['爻辞解读规则','Line rules'],['卦辞解读规则','Hexagram rules'],['综合解卦规则','Combined rules'],['综合吉凶规则','Fortune rules']].map(p=>'<details><summary>'+L(p)+'</summary><p>'+L(['本次更新未修改此分类。','This category is unchanged in this update.'])+'</p></details>').join('')+'</section>';}
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-gb-toggle]');if(!el)return;const p=el.closest('.gb-knowledge').querySelector('[data-gb-knowledge-panel]');p.hidden=!p.hidden;el.setAttribute('aria-expanded',String(!p.hidden));});
document.addEventListener('change',e=>{if(!e.target.matches?.('[data-gb-element]'))return;const root=e.target.closest('.gb-knowledge'),i=Number(e.target.value);if(Number.isInteger(i)&&i>=0&&i<5)root.querySelector('[data-gb-knowledge]').innerHTML=knowledgeRows(i,root.dataset.gbLang);});
g.GoldyMeihuaBodyUse={derive,sceneData,analyze,render,rulesHTML,knowledgeRows};
})(window);
