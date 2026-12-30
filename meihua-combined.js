/* Progressive integration: consumes existing structured analyses; no re-cast or invented hexagram analysis. */
(function(g){'use strict';
const B=g.GoldyMeihuaBodyUse,F=g.GoldyMeihuaLineFusion;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const local=(pair,lang)=>pair[lang==='en'?1:0];
const stages=[['本卦','Original'],['体互','Body-side mutual'],['用互','Use-side mutual'],['变卦','Changed']];
const pending=['卦辞融合规则尚待定稿，本次综合结果仅依据体用生克与动爻。','Hexagram integration is pending; only body/use and moving line are included.'];
function analyze(q,topic,scene={},lang='zh'){
 const L=p=>local(p,lang),a=B.analyze(q,topic,scene,lang),line=F.analyze(q,topic,scene);
 const resolved=line.rows.filter(r=>r.chosen);
 // A resolved common direction is represented by its linked stage and independent evidence.
 const converged=new Set(resolved.flatMap(r=>r.shared.filter(x=>x.resolved &&
  ((r.concept==='stop'&&line.rest&&x.stage>0&&x.stage<3&&x.relation==='用克体'&&[7,8].includes(x.n))||
   (r.concept==='support'&&['体生用','用生体','比和'].includes(x.relation)&&x.stage!==1&&x.stage!==2)||
   (r.concept==='bond'&&x.key==='温暖亲近'))).map(x=>x.stage)));
 const independent=a.rows.filter(r=>r.resolved&&!converged.has(r.stage));
 const summary=[...new Set(independent.map(r=>r.read))];
 if(resolved.length||!summary.length)summary.push(line.reading);
 else summary.push(L(['动爻独立象意：','Independent line imagery: '])+line.k.core+'。');
 if(a.rows.some(r=>!r.resolved))summary.push(L(['中间或其他阶段的未明确象意仍保留于下方，不强作具体心理归因。','Unresolved imagery remains in the stage analysis below; no psychological attribution is assumed.']));
 const keywords=[...new Set([...a.rows.filter(r=>r.resolved).map(r=>r.key),...resolved.map(r=>r.chosen.action)])];
 const facts=a.s.facts.map(L),tone=a.s.labels.map(L);
 return {a,line,summary,keywords,facts,tone,converged:[...converged],pending:L(pending),hexagrams:[q.original,q.mutual,q.changed].map(h=>lang==='en'?h.en:h.name)};
}
function render(q,topic,scene={},lang='zh'){
 const L=p=>local(p,lang),d=analyze(q,topic,scene,lang),{a,line}=d;
 const section=(n,title,html)=>'<section class="gb-card" data-gc-section="'+n+'"><h3>'+esc(L(title))+'</h3>'+html+'</section>';
 const para=x=>'<p>'+esc(x)+'</p>',pair=(label,value)=>'<div><small>'+esc(label)+'</small><b>'+esc(value||L(['未指定','Unspecified']))+'</b></div>';
 const focus={mind:['心象','Mind image'],love:['感情','Relationship'],career:['事业','Career'],wealth:['财运','Finance'],matter:['具体事宜','Matter']};
 const purpose=a.s.target==='other'?L(['了解对方对本次情景的心象','Interpret the other person’s possible response']):a.s.target==='self'?L(['了解本次自身心象','Interpret own context']):a.s.target==='unclear'?L(['心象对象尚未明确','Mind-image subject not specified']):L(['了解所问事项的象意发展','Interpret the requested matter']);
 return '<div class="gb-body-use gb-combined">'+
 section('overall',['整体解卦总结','Overall reading'],para(d.hexagrams.join(' → '))+d.summary.map(para).join('')+(d.keywords.length?'<h4>'+L(['核心关键词','Key themes'])+'</h4>'+para(d.keywords.join(' · ')):'')+para(d.pending))+
 section('context',['01. 本次情景内容提要','01. Context summary'],'<div class="gb-two">'+pair(L(['测算方向','Direction']),L(focus[a.s.focus]||focus.matter))+pair(L(['情景类型','Context type']),scene.category)+pair(L(['具体情景','Specific context']),scene.option)+pair(L(['测算对象','Subject']),a.subject)+'</div><h4>'+L(['内容提要','Content summary'])+'</h4>'+para(d.facts.length?d.facts.join('；'):L(['未识别到可靠的具体内容提要','No reliable factual summary recognized']))+'<h4>'+L(['整体情景定性','Context tone'])+'</h4>'+para(d.tone.join('、')||L(['未明确','Unresolved']))+'<h4>'+L(['占问目的','Purpose'])+'</h4>'+para(purpose))+
 section('body',['02. 体用生克综合总结','02. Body/use summary'],a.rows.map(r=>'<h4>'+esc(L(stages[r.stage])+' · '+r.relation)+'</h4>'+para(r.read)).join(''))+
 section('line',['03. 爻辞综合总结','03. Line summary'],para(line.k.tag+' · '+line.k.core)+para(line.reading))+
 section('hex',['04. 卦辞综合总结','04. Hexagram summary'],para(d.pending))+
 '<p class="gb-note">'+L(['传统象意推演，并非现实心理事实或概率预测。','Traditional symbolic reading, not verified mental facts or probability.'])+'</p></div>';
}
function rulesHTML(lang='zh'){const L=p=>local(p,lang);return '<details><summary>'+L(['综合解卦规则','Combined rules'])+'</summary><p>'+L(['先确定所问对象和起点。问事不问人，卦随事走（可跨人应验）；问人锁定人，卦随人走（只应此人）。问事中若明确限定人物，不得替换该人物。现状看当前，计划看实施，假设看条件成立，决策看选择当下，进行中的事项看当前进度。本卦看初应，动爻说明变化性质，体互与用互共同解释中程，变卦看最终趋势。结合各阶段的生克、卦理和故事，区分原文与推演。 生克指出作用方向，不预设吉凶；结合卦意、经卦与动爻判断具体含义。比较动爻与变卦的对象、阶段和条件，解释表象冲突，优先有证据的倾向。程序只展示卦理资料，AI情景解卦使用已绑定Gemini结合原始卦例与情景推演。','Identify the subject and start. Follow the matter when no person is specified; different people may be involved. If the question specifies a person, keep that person fixed even when asking about an event. Do not treat a symbolic interpretation as evidence of actual events. Read the moving line with the original, both mutual factors together during development, and the changed hexagram for the outlook. Separate classical sources from interpretation.'])+'</p></details>';}
g.GoldyMeihuaCombined={analyze,render,rulesHTML};
})(window);
