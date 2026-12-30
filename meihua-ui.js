window.GoldyMeihuaUI=(function mountMeihua(){
 const E=window.GoldyMeihua,L=window.GoldyMeihuaLibrary,C=window.GoldyMeihuaClassics,root=document.getElementById('meihua-root');
 let resultStamp=0,libraryLine=0,lang='zh',method='time',count=3,manual=['','',''],view='cast',result=null,used='',error='',expanded=null,lockedTime=null,selectedRecord=null,historyStatus='',records=[],topic='',resultTopic='',libraryTab='pattern',resultTab='pattern',catalogMode='library';
 let family='numeric',thing='',direction='',confirmedObject=null,clarify=false,objectCategory='',customObject=false,compassHeading=null,compassListening=false,compassFallback=false,randomConfirm=false;
 let nowUntil=0,nowTimer=null,castLocked=false,resultScene={},resultGemThread=null,resultRecordId=null;
 let sceneCategory='',sceneOption='',sceneDescription='',resultRailLeft=0;
 const topics=['love','career','wealth','mind','matter'];
 const algorithms=['numeric-v1','numeric-sum-v1','numeric-combined-v1'];let algorithm='numeric-v1',randomValues=[],rolling=false,randomTimer=null;const settingKey='goldy.destiny.meihua.algorithm.v1';try{const a=localStorage.getItem(settingKey);if(algorithms.includes(a))algorithm=a;}catch{}
 const topicLabels={love:['感情','Relationships'],career:['事业','Career'],wealth:['财运','Finances'],mind:['心象','Mind image'],matter:['测事','General matters']};
 const safeTopic=v=>topics.includes(v)?v:'';
 const legacyHistoryKey='goldy.destiny.meihua.history.v1';
 const historyPrefix='goldy.destiny.meihua.history.v2:';
 const legacyClaimKey='goldy.destiny.meihua.history.legacy-claimed-by.v1';
 const currentUid=()=>{const u=window.GoldyAccount?.state?.();return u?.uid?String(u.uid):null;};
 let activeUid=currentUid();
 let pendingRecords=[];
 const readStore=(uid)=>{const raw=JSON.parse((uid?localStorage.getItem(historyPrefix+uid):sessionStorage.getItem(historyPrefix+'guest'))??'[]');if(!Array.isArray(raw))throw Error('Invalid history storage');return raw;};
 const writeStore=(uid,arr)=>{const data=JSON.stringify(arr);if(uid)localStorage.setItem(historyPrefix+uid,data);else sessionStorage.setItem(historyPrefix+'guest',data);};
 const readLegacy=()=>{try{const raw=JSON.parse(localStorage.getItem(legacyHistoryKey)??'[]');return Array.isArray(raw)?raw:[];}catch{return [];}};
 const legacyClaimedBy=()=>{try{return localStorage.getItem(legacyClaimKey)||'';}catch{return '';}};
 const unclaimedLegacyCount=()=>{if(!currentUid()||legacyClaimedBy())return 0;return readLegacy().filter(validRecord).length;};
 const validRecord=x=>{try{if(!x||typeof x.id!=='string'||!['time','random','manual','calendar','object'].includes(x.method)||typeof x.at!=='string'||!Number.isFinite(Date.parse(x.at))||!Array.isArray(x.values)||(x.method==='calendar'?x.values.length!==4:![2,3].includes(x.values.length)))return false;E.cast(x.values,x.algorithm||'numeric-v1');return true}catch{return false}};
 function loadAccountHistory(uid){historyStatus='';pendingRecords=[];try{const raw=readStore(uid);records=raw.filter(validRecord);if(records.length!==raw.length)historyStatus='read-error';}catch{records=[];historyStatus='read-error';}}
 function claimLegacy(){const uid=currentUid();if(!uid||legacyClaimedBy())return;try{const legacy=readLegacy().filter(validRecord);if(!legacy.length)return;const existing=readStore(uid);const ids=new Set(existing.map(r=>r&&r.id));const merged=[...existing,...legacy.filter(r=>!ids.has(r.id))];writeStore(uid,merged);localStorage.setItem(legacyClaimKey,uid);loadAccountHistory(uid);render();}catch{historyStatus='save-error';render();}}
 loadAccountHistory(activeUid);
 window.addEventListener('goldy:account-state',()=>{
  const next=currentUid();
  if(next===activeUid)return;
  links.clear();pending=null;clearTransferIfDifferent(next);activeUid=next;
  try{stopRandom();}catch{}
  try{clearNow();}catch{}
  try{clearCastLock();}catch{}
  if(compassListening){compassListening=false;try{window.removeEventListener('deviceorientation',onOrientation,true);}catch{}}
  result=null;used='';error='';lockedTime=null;selectedRecord=null;expanded=null;
  resultTopic='';resultScene={};resultGemThread=null;resultRecordId=null;resultTab='pattern';resultRailLeft=0;
  topic='';sceneCategory='';sceneOption='';sceneDescription='';
  manual=['','',''];randomValues=[];
  thing='';direction='';confirmedObject=null;clarify=false;objectCategory='';customObject=false;
  view='cast';
  document.querySelectorAll('dialog.mh-ai-dialog').forEach(d=>{try{if(d.open)d.close();else d.remove();}catch{try{d.remove();}catch{}}});
  loadAccountHistory(activeUid);
  if(active){render();window.scrollTo?.(0,0);}
 });
 const t=(z,e)=>lang==='zh'?z:e,rel=r=>t(r,({'比和':'Same element','体生用':'Body generates use','用生体':'Use generates body','体克用':'Body controls use','用克体':'Use controls body'})[r]),hName=h=>t(h.name,h.en),tri=n=>t(E.trigrams[n].z+E.trigrams[n].el,E.trigrams[n].e+' / '+({'金':'Metal','木':'Wood','水':'Water','火':'Fire','土':'Earth'})[E.trigrams[n].el]);
 const b=(act,label,sel=false)=>'<button type="button" data-mh="'+act+'" aria-pressed="'+sel+'">'+label+'</button>';
 const topicIcons={"love":"M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z","career":"M3 7h18v13H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2","wealth":"M20 8c0 2-3.58 4-8 4s-8-2-8-4 3.58-4 8-4 8 2 8 4ZM4 8v4c0 2 3.58 4 8 4s8-2 8-4V8M4 12v4c0 2 3.58 4 8 4s8-2 8-4v-4","mind":"M20 10a8 8 0 0 1-8 8H9l-5 3v-6a8 8 0 1 1 16-5zM8 10h.1M12 10h.1M16 10h.1","matter":"M6 3h12v18H6zM9 8h6M9 12h6M9 16h4"};
 const topicIcon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+topicIcons[k]+'"/></svg>';
 const topicName=v=>safeTopic(v)?t(...topicLabels[v]):t('未指定','Unspecified');
 const topicSection=(item,k)=>{const a=item.topics?.[k]||(k==='mind'?['心象','Mind image','结合卦爻象征反思想法、情绪、意愿与行为的区别；不能凭卦确认他人的真实心理。','Reflect on thoughts, emotions, intentions and actions; a cast cannot establish another person’s actual mental state.']:null);return a?'<section class="mh-topic-reading" data-topic-reading="'+k+'"><h3>'+t(a[0],a[1])+'</h3><p>'+t(a[2],a[3])+'</p></section>':'<p class="small">'+t('该方向的解读尚未收录。','This topic interpretation is not yet available.')+'</p>';};
 const objectGroups={动物:['鸟','马','牛','羊','鸡','狗','猪','鱼','猫','蛇'],植物:['树木','花朵','竹子','青草','果实'],人物:['老人','成年男性','成年女性','少年','少女','儿童'],自然:['太阳','月亮','雷电','风','雨','山','河流','火'],物品:['手机','汽车','镜子','钟表','杯子','刀具','书本'],建筑:['房屋','大门','桥梁','高楼','道路']};
 const objectCategoryFor=v=>Object.keys(objectGroups).find(k=>objectGroups[k].some(x=>v.includes(x)))||'';
 const sceneGroups={沟通:['我发出信息','我收到信息','当面交流','电话沟通','等待回复','其他'],事件:['已经发生','正在发生','即将发生','突发事件','其他'],关系:['我的态度','对方态度','双方关系','第三方影响','其他'],选择:['是否行动','如何选择','是否继续','是否放弃','其他'],计划:['准备开始','正在进行','等待结果','未来发展','其他'],其他:[]};
 const sceneFocus={沟通:['主动方、接收方、沟通态度与回应趋势','sender, receiver, communication attitude and response trend'],事件:['当前状态、阻碍、发展与结果','current state, obstacles, development and outcome'],关系:['双方状态、互动关系与边界','both sides’ state, interaction and boundaries'],选择:['有利条件、不利条件与行动时机','advantages, risks and timing'],计划:['可行性、执行阻碍与发展趋势','feasibility, execution obstacles and outlook'],其他:['情景背景与问题重点','context and the core question']};
 const article=(item,selected=null)=>'<article class="panel mh-article"><h2>'+t(item.title,item.enTitle)+'</h2><p><b>'+t('爻辞','Line text')+'：</b>'+item.original+'</p><p><b>'+t('象传','Image')+'：</b>'+item.image+'</p>'+item.sections.filter((s,n)=>selected===null||!selected||n!==2).map(s=>'<h3>'+t(s[0],s[2])+'</h3><p>'+t(s[1],s[3])+'</p>').join('')+(selected===null?topics.map(k=>topicSection(item,k)).join(''):selected?topicSection(item,selected):'')+'<p class="small"><a target="_blank" rel="noopener" href="'+item.source+'">周易正义</a> · <a target="_blank" rel="noopener" href="'+item.source2+'">周易传义附录</a></p></article>';
 const escapeHTML=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const directionName=k=>Object.hasOwn(E.directions,k)?t(E.directions[k][1],E.directions[k][2]):'';
 const pad=x=>String(x).padStart(2,'0');
 function nowSelected(){return Date.now()<nowUntil;}
 function clearNow(){if(nowTimer!==null){clearTimeout(nowTimer);nowTimer=null;}nowUntil=0;root.querySelector('[data-mh="now"]')?.setAttribute('aria-pressed','false');}
 function clearCastLock(){castLocked=false;root.querySelector('[data-mh=cast]')?.setAttribute('aria-pressed',String(rolling));}
 function lockNow(){clearNow();lockedTime=new Date();nowUntil=Math.min(+lockedTime+30000,Math.floor(+lockedTime/60000)*60000+60000);nowTimer=setTimeout(clearNow,Math.max(0,nowUntil-Date.now()));}
 function timeRule(){const d=lockedTime||new Date(),ns=method==='calendar'?E.calendarNumbers(d):E.timeNumbers(d.getHours(),d.getMinutes(),count);return {d,ns};}
 function timeHint(){const {d}=timeRule();return pad(d.getHours())+':'+pad(d.getMinutes());}
 function numberHint(){const {ns}=timeRule();return ns.join(' · ');}
 function modeHint(){return '';}
 function diagram(h,label,moving=0){return '<div class="mh-hex"><b>'+label+'</b><div class="mh-lines" aria-label="'+hName(h)+'">'+h.lines.map((v,i)=>'<span class="mh-line '+(v?'yang':'yin')+(moving===i+1?' moving':'')+'"><i></i><i></i></span>').reverse().join('')+'</div><strong>'+hName(h)+'</strong><small>'+t('第','No. ')+h.id+t('卦','')+'</small></div>';}

 function libraryDetail(item){
  const p=item.pattern;if(!p)return article(item);
  const q=E.cast([p.upper,p.lower,p.moving]);
  const tabs=[['pattern',t('卦象','Hexagrams')],['text',t('卦辞','Texts')],['relation',t('体用生克','Five elements')]];
  const para=(rows)=>rows.map(s=>'<h3>'+t(s[0],s[2])+'</h3><p>'+t(s[1],s[3])+'</p>').join('');
  const pattern='<div class="mh-hexes">'+diagram(q.original,t('本卦','Original'),q.moving)+diagram(q.mutual,t('互卦','Mutual'))+diagram(q.changed,t('变卦','Changed'))+'</div><p class="small">'+t('动爻：','Moving line: ')+q.line+'</p>'+para(item.patternMeaning||[]);
  const relations='<p>'+t('体卦：','Body: ')+tri(q.body)+'　'+t('本卦用卦：','Original use: ')+tri(q.use)+'　'+t('变卦用卦：','Changed use: ')+tri(q.changedUse)+'</p><p><strong>'+rel(q.first)+' → '+rel(q.last)+'</strong></p>'+para(item.relationMeaning||[]);
  const texts='<p><b>'+t('卦辞','Hexagram judgment')+'：</b>'+item.judgment+'</p><p>'+t(...item.judgmentMeaning)+'</p><p><b>'+t('爻辞','Line text')+'：</b>'+item.original+'</p><p><b>'+t('象传','Image')+'：</b>'+item.image+'</p>'+para(item.sections)+topics.map(k=>topicSection(item,k)).join('')+'<p class="small"><a target="_blank" rel="noopener" href="'+item.source+'">周易正义</a> · <a target="_blank" rel="noopener" href="'+item.source2+'">周易传义附录</a></p>';
  return '<article class="panel mh-article mh-library-detail"><h2>'+t(item.title,item.enTitle)+'</h2><div class="mh-library-tabs" aria-label="'+t('卦爻详情','Hexagram detail')+'">'+tabs.map(([k,n])=>b('library-tab:'+k,n,libraryTab===k)).join('')+'</div>'+(libraryTab==='text'?texts:libraryTab==='relation'?relations:pattern)+'</article>';
 }
 const ruleNames=[['第三数定动爻（默认）','Third number (default)'],['三数总和定动爻','Sum of three'],['后两数合卦法','Combined lower trigram']];
 const ruleDescriptions=[['第一数除8取上卦，第二数除8取下卦，第三数除6取动爻。742：山雷颐，六二动，变山泽损。','First and second numbers determine upper/lower trigrams; third determines moving line.'],['前两数分别定上下卦，三数相加除6取动爻。742：山雷颐，初九动，变山地剥。','First and second determine trigrams; sum of three determines moving line.'],['第一数定上卦，后两数相加定下卦，三数总和定动爻。742：山水蒙，初六动，变山泽损。此为可选算法，不称为独立历史流派。','First determines upper; sum of last two determines lower; sum of all determines moving line. Optional variant.']];
 const ruleHTML=()=>'<div class="mh-rule-options">'+algorithms.map((a,i)=>'<label><input type="radio" name="mh-rule" value="'+a+'" '+(algorithm===a?'checked':'')+'>'+t(...ruleNames[i])+'</label>').join('')+'</div><h3>'+t('起卦方式说明','Casting rules')+'</h3>'+ruleDescriptions.map((d,i)=>'<p><b>'+t(...ruleNames[i])+'</b><br>'+t(...d)+'</p>').join('')+'<p>'+t('两数：前两数分别取上下卦，两数之和定动爻。年月日时：农历年支序数＋农历月＋日定上卦，再加时辰定下卦与动爻；闰月按对应农历月序数，子时按所选公历日期换算。余0时八卦取8、动爻取6。','Two-number method: sum determines moving line. Calendar: lunar year branch + month + day for upper; add hour branch for lower and line. Leap month uses the same month number; midnight uses selected civil date. Zero remainder takes 8 or 6.')+'</p>';
 function classicHex(h,label,includeJudgment=true){const x=C[h.id];return '<section class="mh-classic"><h3>'+label+' · '+hName(h)+'</h3>'+(includeJudgment?'<p><b>'+t('卦辞','Judgment')+'：</b>'+x.judgment+'</p>':'')+'<p><b>'+t('彖辞','Tuan commentary')+'：</b>'+x.tuan+'</p><p><b>'+t('象辞','Great Image')+'：</b>'+x.image+'</p><p><b>'+t('卦意','Symbolic meaning')+'：</b>'+x.meaning+'</p></section>';}
 function classicLine(h,n,includeLine=true){const x=C[h.id].lines[n-1];return '<section class="mh-classic"><h3>'+t('动爻','Moving line')+' · '+x.tag+'</h3>'+(includeLine?'<p><b>'+t('爻辞','Line text')+'：</b>'+x.text+'</p>':'')+'<p><b>'+t('小象辞','Line Image')+'：</b>'+x.image+'</p><p><b>'+t('爻意','Symbolic meaning')+'：</b>'+x.meaning+'</p></section>';}
 function plainReading(q,chosen,scene={}){
  const a=C[q.original.id],m=C[q.mutual.id],z=C[q.changed.id],line=a.lines[q.moving-1];
  const relations={
   '比和':['双方力量或条件较为相近，适合协调配合','Conditions are relatively balanced; coordination may help.'],
   '体生用':['可能需要自己付出更多精力或资源，宜留意消耗','You may need to contribute more effort or resources; watch the cost.'],
   '用生体':['可关注外部支持或有利条件，主动利用合适的帮助','Look for external support and use suitable opportunities.'],
   '体克用':['可能有主动调整局面的空间，但不宜强行推进','There may be room to take initiative without forcing progress.'],
   '用克体':['外部条件可能形成压力，宜先确认限制并调整方法','External conditions may create pressure; identify constraints and adapt.']
  };
  const contexts={
   love:['感情关系','relationships','留意双方实际沟通、行动与界限，不把卦象当作对方心意的证据。','Observe actual communication, actions and boundaries rather than assuming another person’s feelings.'],
   career:['工作或事业','work or career','结合工作进度、合作条件和可用资源，先落实可执行的下一步。','Review progress, cooperation and available resources, then choose a practical next step.'],
   wealth:['财务或求财','finances','先核实收支、风险及实际条件，不把卦象当作投资收益的依据。','Verify income, expenses and risks; do not treat a cast as evidence of investment returns.'],
   mind:['心象或意愿','mind images or intentions','区分想法、意愿和实际行动；不能据此确认他人的真实心理。','Distinguish mind images, intentions and actions; a cast cannot verify another person’s mind.'],
   matter:['所问事情','the matter at hand','核实目前的条件与变化，再决定下一步如何行动。','Check present conditions and changes before deciding what to do next.'],
   general:['当前事情','the situation','结合真实情况，先采取可执行、可调整的小步骤。','Use real-world information and take manageable, reversible steps.']
  };
  const c=contexts[safeTopic(chosen)||'general'],r1=relations[q.first]||relations['比和'],r2=relations[q.last]||relations['比和'];
  const parts=[
   [t('当前状况','Current situation'),t('本卦'+hName(q.original)+'提示可以从“'+a.meaning+'”理解眼前局面。'+r1[0]+'。','For '+c[1]+', '+hName(q.original)+' frames the present situation. Its traditional theme is “'+a.meaning+'”. '+r1[1])],
   [t('发展过程','Developing situation'),t('互卦'+hName(q.mutual)+'提示过程中应关注“'+m.meaning+'”。'+line.tag+'动，重点在于“'+line.meaning+'”，可据此反思当前需要调整的地方。','The mutual hexagram '+hName(q.mutual)+' highlights “'+m.meaning+'”. The moving line emphasizes “'+line.meaning+'”; consider what needs adjustment.')],
   [t('未来趋势','Possible outlook'),t('变卦'+hName(q.changed)+'提示后续可从“'+z.meaning+'”观察变化。'+r2[0]+'。这是一种可能的情境提示，并非确定的结果。','The changed hexagram '+hName(q.changed)+' suggests reflecting on “'+z.meaning+'”. '+r2[1]+' This is a symbolic possibility, not a certain outcome.')],
   [t('行动建议','Practical advice'),t('可把“'+line.meaning+'”作为反思重点。'+c[2], 'Use the moving line as a point for reflection. '+c[3])]
  ];
  const item=L[q.original.id+':'+q.moving],sk=scene.category||'',so=scene.option||'',sd=scene.description||'';
  const contextText=sk||so||sd?'<section class="mh-classic mh-scene-reading"><h3>'+t('情景重点','Scene focus')+'</h3><p>'+t('情景类型：'+(sk||'未指定')+(so?'；具体情景：'+so:'')+(sd?'。描述：'+escapeHTML(sd):'')+'。程序优先围绕'+(sceneFocus[sk]?.[0]||sceneFocus.其他[0])+'进行分析。','Scene: '+(sk||'Unspecified')+(so?'; option: '+so:'')+(sd?'. Description: '+escapeHTML(sd):'')+'. The program focuses on '+(sceneFocus[sk]?.[1]||sceneFocus.其他[1])+'.')+'</p></section>':'';
  return contextText+parts.map(([title,body])=>'<section class="mh-classic"><h3>'+title+'</h3><p>'+body+'</p></section>').join('')+(item&&safeTopic(chosen)?topicSection(item,chosen):'');
 }

 function storyCard(h,n,role='',includeOriginal=true){
 const x=n?C[h.id]?.lines?.[n-1]:C[h.id];
 if(!x)return '';
 const key=h.id+':'+n,item=window.GoldyMeihuaStories?.[key];
 const heading=(role||t(n?'爻象典故':'卦象典故',n?'Line story':'Hexagram story'))+' · '+hName(h)+(n?' · '+x.tag:'');
 if(!item)return '<section class="mh-classic mh-story"><h3>'+escapeHTML(heading)+'</h3><p>'+t('故事暂未收录。','Story unavailable.')+'</p>'+(includeOriginal?'<p>'+escapeHTML(n?x.text:x.judgment)+'</p>':'')+'</section>';
 const src=escapeHTML(item.source),url=escapeHTML(item.url),source=/^https:\/\//.test(item.url)?'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+src+'</a>':src;
 return '<section class="mh-classic mh-story" data-story-key="'+key+'"><h3>'+escapeHTML(heading)+'</h3><p lang="zh-CN"><strong>'+escapeHTML(item.title)+'</strong></p><p class="small" lang="zh-CN">'+escapeHTML(item.kind)+' · '+source+'</p><p lang="zh-CN">'+escapeHTML(item.body)+'</p>'+(includeOriginal?'<p><b>'+t(n?'爻辞':'卦辞',n?'Line text':'Judgment')+'：</b><span lang="zh-CN">'+escapeHTML(n?x.text:x.judgment)+'</span></p>':'')+'<p><b>'+t('故事寓意','Symbolic meaning')+'：</b><span lang="zh-CN">'+escapeHTML(item.meaning)+'</span></p></section>';
 }
 function storyHex(h,role='',includeOriginal=true){return storyCard(h,0,role,includeOriginal);}
 function storyLine(h,n,role='',includeOriginal=true){return storyCard(h,n,role,includeOriginal);}
 function resultStory(q){return storyLine(q.original,q.moving,t('动爻','Moving line'),false)+storyHex(q.original,t('本卦','Original'),false)+storyHex(q.mutual,t('互卦','Mutual'),false)+storyHex(q.changed,t('变卦','Changed'),false)}
 function combinedReading(q,chosen,scene){
  const analysis=window.GoldyMeihuaCombined.analyze(q,chosen,scene,lang),rows=analysis.a.rows;
  // Existing rules only: juxtapose the initial and changed stage evidence with the moving line;
  // no new score or invented final fortune classification before the rule book is approved.
  const fortune='<h4>'+t('综合吉凶','Combined fortune')+'</h4><p>'+t('当前：','Initial: ')+escapeHTML(rows[0].base)+'</p><p>'+t('变化：','Changed: ')+escapeHTML(rows[rows.length-1].base)+'</p><p>'+t('动爻：','Moving line: ')+escapeHTML(analysis.line.reading)+'</p><p class="gb-note">'+t('以上为现有规则可支持的趋势依据；卦辞融合、综合吉凶定级及专项指数仍待规则确认。','Evidence uses confirmed rules only; contextual hexagram integration, overall grade and indices await rule approval.')+'</p>';
  return window.GoldyMeihuaCombined.render(q,chosen,scene,lang).replace('</section>',fortune+'</section>');
 }
 function activeCast(){
  if(currentUid()!==activeUid)return null;if(view==='result'&&result)return {q:result,chosen:resultTopic,scene:resultScene||{},recordId:resultRecordId};
  const rec=view==='history'&&selectedRecord!==null&&records[selectedRecord];
  if(rec)return {q:E.cast(rec.values,rec.algorithm||'numeric-v1'),chosen:rec.topic,scene:rec.scene||{},recordId:rec.id};
 }
 const links=new Map();
 let pending=null,sequence=0;
 const transferKey='goldy.destiny.meihua.pending-transfer.v1';
 const ownerStore=uid=>uid?localStorage:sessionStorage;
 const linkKey=(uid,thread)=>'goldy.destiny.meihua.thread-link.v1:'+encodeURIComponent(uid||'guest')+':'+encodeURIComponent(thread);
 function transferRef(){try{return JSON.parse(sessionStorage.getItem(transferKey)||'null')}catch{return null}}
 function clearTransfer(){pending=null;try{sessionStorage.removeItem(transferKey)}catch{}}
 function clearTransferIfDifferent(uid){const ref=transferRef();if(ref&&ref.uid!==uid)clearTransfer()}
 function fromRecord(id){const rec=records.find(r=>r.id===id);return rec?{q:E.cast(rec.values,rec.algorithm||'numeric-v1'),chosen:safeTopic(rec.topic),scene:rec.scene||{},recordId:rec.id}:null}
 function rememberTransfer(){try{if(pending?.recordId)sessionStorage.setItem(transferKey,JSON.stringify({uid:activeUid,id:pending.recordId,thread:pending.thread||null}))}catch{}}
 function restoreTransfer(){if(!pending&&window.GoldyAccount?.diagnostics?.().ready===true){const ref=transferRef();if(ref?.uid===activeUid){const data=fromRecord(ref.id);if(data)pending={...data,thread:ref.thread||null};else clearTransfer()}else if(ref)clearTransfer()}return pending}
 function hasTransfer(){return !!restoreTransfer()}
 function beginTransfer(data){if(!data?.recordId)return false;pending={...data,thread:null};rememberTransfer();return true}
 function bindCast(thread,data){
   links.set(thread,{...data,key:data.recordId||++sequence});
   if(links.size>100)links.delete(links.keys().next().value);
   if(data.recordId)try{ownerStore(activeUid).setItem(linkKey(activeUid,thread),data.recordId)}catch{}
 }
 function receive(uid,thread){
   if(!thread||uid!==activeUid||uid!==currentUid()||!restoreTransfer())return null;
   if(pending.thread&&pending.thread!==thread)return null;
   pending.thread=thread;rememberTransfer();
   const {q,chosen,scene,recordId}=pending,r=reading('','',false,null,pending);
   if(!r)return null;
   const summary=window.GoldyMeihuaCombined.analyze(q,chosen,scene,lang).summary.join(' ');
   const text=window.GoldyMeihuaShare.build(q,topicName(chosen),lang,scene,summary)+'\n\n'+(r.unclear?r.ask:t('Gem 本地解读','Gem local reading')+'\n'+r.local+'\n\n'+t('本次卦例已带入，可以直接继续提问。','This cast is now available. Continue with your question.'));
   return {id:recordId,text,castText:window.GoldyMeihuaShare.build(q,topicName(chosen),lang,scene,summary)};
 }
 function acknowledge(uid,thread,id){
   if(uid!==activeUid||uid!==currentUid()||!pending||pending.recordId!==id||pending.thread!==thread)return false;
   bindCast(thread,pending);clearTransfer();return true;
 }
 function reading(question='',prior='',general=false,gemThread=null,source=null){
  if(activeUid!==currentUid())return null;
  let data=source||(gemThread?links.get(gemThread):activeCast());
  if(gemThread&&!data){
   let ref=null;try{ref=ownerStore(activeUid).getItem(linkKey(activeUid,gemThread))}catch{}
   const saved=fromRecord(ref);
   if(saved){bindCast(gemThread,saved);data=links.get(gemThread)}
   else {const rec=records.find(r=>r.gemThreadId===gemThread);
    if(rec){bindCast(gemThread,{q:E.cast(rec.values,rec.algorithm||'numeric-v1'),chosen:safeTopic(rec.topic),scene:rec.scene||{},recordId:rec.id});data=links.get(gemThread)}}
  }
  if(!data)return null;
  const {q,chosen,scene}=data, detail={...scene,description:[scene.description,prior,question].filter(Boolean).join('\n')};
  const x=window.GoldyMeihuaCombined.analyze(q,chosen,detail,lang),k=x.line.k;
  const stages=[t('本卦','Original'),t('体互','Body mutual'),t('用互','Use mutual'),t('变卦','Changed')];
  const parts=x.a.rows.map((r,i)=>stages[i]+' · '+rel(r.relation)+'　'+r.base+(r.resolved?' '+r.read:''));
  const hex=[q.original,q.mutual,q.changed].map(h=>hName(h)+'　'+C[h.id].judgment+'　'+C[h.id].meaning);
  const name=hName(q.original)+' · '+q.line+' → '+hName(q.changed);
  const line=[k.text,k.image,k.plain,k.core].join('　');
  const prompt=window.GoldyMeihuaShare.build(q,topicName(chosen),lang,scene,x.summary.join(' '))+'\n'+[...parts,line,...hex,...[q.original,q.mutual,q.changed].map(h=>C[h.id].image)].join('\n');
  const ask=t('你想问谁、发生了什么、最想弄清哪一点？','Who is involved, what happened and what would you like to understand?');
  const unclear=!general&&!prior&&!scene.description&&!scene.option&&(!question||/^(请)?(帮我)?(解卦|情景解卦|分析|解读|继续)[。！ ]*$/.test(question));
  const contextKey=JSON.stringify([q.values,q.algorithm,scene,chosen,data.key??resultStamp]);
  const next=t('现实中可以先核实','Check in practice')+'　'+(/感情|他|她|回复|消息/.test(detail.description)?t('对方实际说了什么、后续行动是否一致。仅凭卦象无法确认内心。','Look for consistency between words and actions. Thoughts cannot be verified from a reading.'):t('观察是否出现与“'+C[q.changed.id].meaning+'”相符的变化，再决定下一步。','Compare real changes with the changed hexagram before acting.'));
  const focus=/爻辞|动爻|moving line/i.test(question)?line:/生克|体用|elements/i.test(question)?parts.join('\n'):'';
  const stageKeys=[t('当前','Now'),t('发展','Process'),t('走向','Outlook')];
  const flow=hex.map((h,i)=>stageKeys[i]+' · '+h);
  const local=unclear?name+'\n'+ask:[name,focus||x.summary.join(' '),t('占问','Question')+'　'+([scene.category,scene.option,detail.description].filter(Boolean).join(' · ')||t('未指定具体占问，以下为一般卦象。','No specific question was given; this is a general symbolic reading.')),...(focus===line?parts:focus?[]:parts),...(focus===line?[]:[t('动爻','Moving line')+'　'+line]),...flow,next,t('以上为本地规则的象征性推演。','Symbolic interpretation by local rules.')].join('\n\n');
  const card=name+' · '+t('互卦','Mutual')+hName(q.mutual)+'\n'+t('体','Body ')+tri(q.body)+' · '+t('用','Use ')+tri(q.use)+' → '+tri(q.changedUse)+' · '+rel(q.first)+' → '+rel(q.last);
  let reply=local;
  if(!question)reply=card+'\n'+k.text+'\n'+(unclear?ask:local);
  if(lang==='zh'){
    const answer=dialogue({question,scene,prior,q,k,parts,flow,summary:x.summary,ask});
    if(answer)reply=question?answer:card+'\n'+k.text+'\n'+answer;
  }
  return {name,local:reply,prompt,unclear,ask,contextKey};
 }
 function dialogue({question,scene,prior,q,k,parts,flow,summary,ask}){
   const turn=question.trim(), all=[scene.description,scene.option,prior,turn].filter(Boolean).join('\n');
   const context=all.split(/换个情景|换个问题|前面说错了/).pop();
   const focus=turn||context;
   if(/^(换个问题|换个情景|前面说错了)$/.test(turn))return ask;
   if(/^(谢谢|好的|明白了|懂了)[。！!]*$/.test(turn))return '不客气。这一卦还在，可以接着问。';
   if(/^(你好|在吗|嗨)[？?！!]*$/.test(turn))return '我在。我们可以接着看'+flow[0]+'。你想聊哪一点？';
   if(/体用|生克|用卦|体卦/.test(focus))return parts.join('\n');
   const five=Number(q.original.id)===23&&/贯鱼|宮人|宫人/.test(k.text);
   const tease=/调侃|玩笑|打趣|逗他|逗她|反话|撒娇|teas|jok|(?:每周|每星期|every week).*(?:女孩|姑娘|girl)|girl.*every week/i.test(context);
   const line=five?'“贯鱼”描绘鱼依次串起，“以宫人宠”借宫中依次受宠来讲次序。“无不利”要结合前面的分寸来读。':[k.plain,k.core].filter(Boolean).join(' ');
   if(/爻辞|动爻|贯鱼|宫人宠|工人宠/.test(focus))return k.text+'\n'+line+(five&&tease?' 放进你的玩笑里，可以理解为给对方留个接话的余地。爻里的宫人不能用来推算现实中有几位女孩。':'');
   if(/卦辞|本卦|互卦|变卦|走向/.test(focus))return flow[/互卦/.test(focus)?1:/变卦|走向/.test(focus)?2:0];
   if(!context||/^(继续|解卦|分析|帮我解卦)$/.test(context))return ask;
   const target=/心情|情绪|想法|怎么想|感受|会怎么|反应|收到后|怎么理解|feel|think/i;
   const message=/发给|转发|信息|消息|收到|短剧|视频|短信|留言|message/i.test(context)||tease;
   const tones=context.match(/没(?:有)?开玩笑|不是(?:在)?(?:开玩笑|调侃)|很认真|严肃|开玩笑|调侃|其实是玩笑|逗他|逗她/g)||[];
   const serious=/^(没|不是|很认真|严肃)/.test(tones.at(-1)||'');
   if(message&&/真的有|真有|到底有没有|是不是骗子|出轨|劈腿/.test(focus)&&!target.test(focus))return '这卦无法核实对方的私生活。'+(five?'“贯鱼”用的是次序的意象，不能当成人数证据。':'')+'你有看到具体行为，还是只想知道对方怎样理解这句话？';
   if(message&&/怎么回|怎么说|怎么办|怎么接/.test(focus))return tease&&!serious?'可以轻轻补一句“刚才看到那段就想逗逗你，你看完第一反应是什么呀？”这样对方可以说自己的感受。':'可以直接问“你看到那句话时是怎么理解的？”先听对方怎么说。';
   if(message&&tease&&!serious){
     if(!target.test(context)&&!/为什么|然后呢|接着|继续/.test(turn))return '这句话听起来有亲昵的调侃，也可能让人听出试探。你想看对方收到时的心情，还是想知道怎么接着聊？';
     const reason=five?'剥卦可以借来理解话里的两层意思。六五说“贯鱼，以宫人宠”，放在这里看的是回应的分寸。体用从比和转为用克体，可以理解为原本轻松的交流多了一点压力。变卦为观，可以引申为先看你接下来的语气，再决定怎么回。':line+' '+flow[2];
     if(/为什么|依据|怎么看出/.test(turn))return '因为亲昵的称呼和带怀疑的内容传递了两种信号。'+reason+' 这是象征性解读，无法确认真实心理。';
     return '对方可能先觉得你在逗人，随后又琢磨“这话里有几分认真？”如果平时常这样打趣，可能会顺着开玩笑。如果对方介意被怀疑，也可能急着解释。\n'+reason+'\n现实里可以看对方是接梗、反问还是认真澄清。仅凭卦象无法确认对方的心情。';
   }
   if(message&&serious)return '明白，你是认真说的。对方可能会先判断你希望得到解释，还是希望对方表态。'+line+' 要区分这两种理解，可以看对方先解释事实还是先回应你的感受。';
   if(target.test(context)&&!message&&!scene.option&&!/见面|吵架|争执|表白|分手|合作|交谈/.test(context))return '你想了解对方的感受。之前发生了什么，或者你给对方说了哪句话？';
   if(message&&target.test(context))return '你问的是对方收到消息时的反应。'+summary.join(' ')+'\n'+line+'\n'+(/发给|转发|短剧|视频|“/.test(context)?'可以对照对方回复里最先谈到的内容。卦象无法证实真实想法。':'能说说消息原文吗？这样可以结合语气再看。');
   if(/为什么|依据/.test(turn))return [parts[0],k.text,line,parts.at(-1)].join('\n');
   if(/继续|然后呢|接着说/.test(turn))return [flow[1],flow[2],parts.at(-1)].join('\n');
   return '';
 }

 function readingSections(q,chosen,scene,tab){
  if(tab==='body')return window.GoldyMeihuaBodyUse.render(q,'',{},lang)+basicFortune(q,'',{});
  if(tab==='line')return window.GoldyMeihuaLineFusion.render(q,'',{},lang);
  const roles=[t('本卦','Original'),t('互卦','Mutual'),t('变卦','Changed')],hs=[q.original,q.mutual,q.changed];
  const block=(label,text)=>'<section class="mh-classic"><h3>'+label+'</h3><p>'+escapeHTML(text)+'</p></section>';
  if(tab==='hex')return hs.map((h,i)=>block(roles[i]+' · '+hName(h),C[h.id].judgment+'　'+C[h.id].meaning)).join('');
  const k=window.GoldyMeihuaLineFusion.analyze(q,'',{}).k;
  return block(t('解卦摘要','Overview'),C[q.original.id].meaning+' → '+C[q.mutual.id].meaning+' → '+C[q.changed.id].meaning+'。'+k.core)+
   block(t('生克','Elements'),rel(q.first)+' → '+rel(q.last)+'。'+window.GoldyMeihuaBodyUse.analyze(q,'',{},lang).rows.map(r=>r.base).join(' '))+
   block(t('爻辞','Moving line')+' · '+q.line,k.text+'　'+k.plain)+
   block(t('卦辞','Judgments'),hs.map((h,i)=>roles[i]+' · '+hName(h)+'　'+C[h.id].judgment).join('\n'))+
   block(t('卦理','Principles'),hs.map(h=>hName(h)+'　'+C[h.id].image).join('\n'));
 }
 function basicFortune(q,chosen,scene){
  const rows=window.GoldyMeihuaBodyUse.analyze(q,chosen,scene,lang).rows;
  const labels=[t('本卦','Original'),t('体互','Body-side mutual'),t('用互','Use-side mutual'),t('变卦','Changed')];
  return '<section class="gb-card"><h3>'+t('基础吉凶','Basic fortune')+'</h3>'+rows.map((r,i)=>'<h4>'+labels[i]+' · '+rel(r.relation)+'</h4><p>'+escapeHTML(r.base)+'</p>').join('')+'<p class="gb-note">'+t('区分即时与长期、局部与整体；相克不等于严重危险，相生不等于现实成功。','Distinguish immediate from lasting and local from overall; control does not mean serious danger and generation does not guarantee success.')+'</p></section>';
 }
 function resultHTML(q=result,label=used,history=false,chosen=resultTopic,scene={},historyMeta=''){
  if(!q)return '';
  const item=L[q.original.id+':'+q.moving],f=(n,m)=>n+' ÷ '+m+t(' 余 ',' remainder ')+(n%m)+(n%m===0?t('（取',' (use ')+m+')':'');
  const tabs=[['combined',t('解卦','Reading')],['body',t('生克','Elements')],['line',t('爻辞','Line')],['hex',t('卦辞','Texts')],['principle',t('卦理','Theory')],['story',t('典故','Stories')]];
  const line=C[q.original.id]?.lines?.[q.moving-1];
  const judgmentRow=(h,role,moving=0)=>{const x=C[h.id];return '<section class="mh-hex-row"><div class="mh-hex-symbol"><div class="mh-lines" aria-label="'+hName(h)+'">'+h.lines.map((v,i)=>'<span class="mh-line '+(v?'yang':'yin')+(moving===i+1?' moving':'')+'"><i></i><i></i></span>').reverse().join('')+'</div><small>'+t('第','No. ')+h.id+t('卦','')+'</small></div><div class="mh-hex-copy"><h3><span>'+role+'</span> '+hName(h)+'</h3><p><b>'+t('卦辞','Judgment')+'：</b>'+x.judgment+'</p></div></section>';};
  const pattern='<p class="mh-formula">'+t('起卦数字：','Casting numbers: ')+q.values.join(' · ')+'</p><div class="mh-overview"><section class="mh-summary-line mh-moving-summary"><h3>'+t('动爻','Moving line')+' · '+(line?.tag||q.line)+'</h3><p>'+(line?.text||'')+'</p></section><div class="mh-hex-rows">'+judgmentRow(q.original,t('本卦','Original'),q.moving)+judgmentRow(q.mutual,t('互卦','Mutual'))+judgmentRow(q.changed,t('变卦','Changed'),q.moving)+'</div>'+'<section class="mh-summary-line mh-relation-summary"><h3>'+t('体用生克','Body/use relationship')+'</h3><div class="mh-relation-cards"><div><small>'+t('体卦','Body')+'</small><strong>'+tri(q.body)+'</strong></div><div><small>'+t('本卦用卦','Original use')+'</small><strong>'+tri(q.use)+'</strong></div><div><small>'+t('变卦用卦','Changed use')+'</small><strong>'+tri(q.changedUse)+'</strong></div></div><div class="mh-relation-flow"><div class="mh-relation-pair"><span>'+t('当前关系','Current relation')+'</span><b>'+rel(q.first)+'</b></div><span class="mh-relation-arrow" aria-hidden="true">→</span><div class="mh-relation-pair"><span>'+t('变化关系','Changed relation')+'</span><b>'+rel(q.last)+'</b></div></div></section></div>';
  const principle=classicHex(q.original,t('本卦','Original'),false)+classicHex(q.mutual,t('互卦','Mutual'),false)+classicHex(q.changed,t('变卦','Changed'),false)+classicLine(q.original,q.moving,false);
  const selected=tabs.find(([k])=>k===resultTab),isDetail=Boolean(selected);
  const back=isDetail?b('result-tab:pattern',t('返回卦象','Back')):history?b('history-back',t('‹ 返回记录列表','‹ Back to records')):b('view:cast',t('‹ 返回起卦','‹ Back to casting'));
  const card=([k,n])=>'<button class="go-card" type="button" data-mh="result-tab:'+k+'" aria-pressed="'+(resultTab===k)+'"><span class="go-label">'+n+'</span></button>';
  const nav='<div class="mh-return mh-result-rail goldy-home-card-host" aria-label="'+t('起卦结果栏目','Casting result sections')+'"><div class="go-menu mh-result-card-row">'+back+card(tabs[0])+'<div class="mh-result-scroll">'+tabs.slice(1).map(card).join('')+'</div></div></div>';
  // A context-free Line reading renders canonical text and deterministic editorial analysis only.
  // Never treat any selected topic, scene category/option or free description as public.
  const lineIsPublic=resultTab==='line'&&!chosen&&!['category','option','description'].some(k=>String(scene?.[k]??'').trim());
  const privacy=['hex','principle','story'].includes(resultTab)||lineIsPublic?'public':'private';
  if(isDetail){
   const detail=resultTab==='principle'?principle:resultTab==='story'?resultStory(q):readingSections(q,chosen,scene,resultTab);
   return nav+'<section class="panel mh-result mh-result-detail-page" data-audio-privacy="'+privacy+'"><h2>'+selected[1]+(resultTab==='principle'&&item?b('read-result:'+q.original.id,t('查看本爻宝库解读','Line library')):'')+'</h2><div class="mh-result-content mh-result-detail">'+detail+'</div></section>';
  }
  return nav+'<section class="panel mh-result mh-result-overview-page" data-audio-privacy="'+privacy+'"><h2>'+t('起卦结果','Casting result')+'</h2>'+historyMeta+'<p class="mh-result-meta">'+label+'</p>'+(safeTopic(chosen)?'<p class="small">'+t('测算方向：','Topic: ')+topicName(chosen)+'</p>':'')+'<div class="mh-result-content mh-result-common">'+pattern+'</div></section>';
 }

 const methodName=m=>({object:t('万物起卦','Object casting'),calendar:t('年月日时起卦','Calendar'),time:t('时间起卦','Time'),random:t('随机起卦','Random'),manual:t('手动起卦','Manual')})[m];
 const objectLabel=(value,dir)=>escapeHTML(value)+' · '+directionName(dir);
 const validLocal=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s);
 function localStamp(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds());}
 function displayStamp(x,field){const local=x[field+'Local'];if(validLocal(local))return local;const d=new Date(x[field]);return Number.isFinite(+d)?localStamp(d):'—';}
 function saveRecord(q,created,gemThread=null){clearTransfer();const uid=currentUid(),actualMethod=family==='object'?'object':method;const rec={id:crypto.randomUUID(),ownerUid:uid||null,at:created.toISOString(),atLocal:localStamp(created),method:actualMethod,...(gemThread?{gemThreadId:gemThread}:{}),...(actualMethod==='object'?{objectText:thing.trim(),direction,objectTrigram:q.u}:{}),topic:safeTopic(resultTopic),scene:{category:sceneCategory,option:sceneOption,description:sceneDescription},values:[...q.values],lockedAt:['time','calendar'].includes(actualMethod)?lockedTime.toISOString():null,lockedAtLocal:['time','calendar'].includes(actualMethod)?localStamp(lockedTime):null,algorithm:q.algorithm,result:q};resultRecordId=rec.id;records=[rec,...records];pendingRecords=[rec,...pendingRecords];try{const existing=readStore(uid),ids=new Set(pendingRecords.map(r=>r.id)),merged=[...pendingRecords,...existing.filter(r=>!r||!ids.has(r.id))];writeStore(uid,merged);pendingRecords=[];records=merged.filter(validRecord);historyStatus=records.length===merged.length?'':'read-error';}catch{historyStatus='save-error';}}
 function castFromGem(values,question,uid,thread){
  if(currentUid()!==uid||activeUid!==uid||typeof thread!=='string'||!thread||thread.length>200)return null;
  const q=E.cast(values,'numeric-v1'),description=typeof question==='string'?question.trim().slice(0,4000):'';
  if(currentUid()!==uid||activeUid!==uid)return null;
  stopRandom();clearNow();clearCastLock();family='numeric';method='manual';count=values.length;manual=values.map(String);while(manual.length<3)manual.push('');
  lockedTime=null;error='';topic='';sceneCategory='';sceneOption='';sceneDescription=description;resultTopic='';resultScene={category:'',option:'',description};result=q;resultGemThread=thread;used=t('Gem 报数','Gem number casting');resultStamp++;resultTab='combined';resultRailLeft=0;selectedRecord=null;view='result';castLocked=true;
  saveRecord(q,new Date(),thread);if(active)render();
  bindCast(thread,activeCast());const r=reading('','',false,thread);if(!r)return null;
  const labels=[t('起卦数字','Casting numbers')+'：'+q.values.join('、'),t('起卦规则','Casting rule')+'：numeric-v1',t('本卦','Original')+'：'+hName(q.original)+' ('+q.original.id+')',t('互卦','Mutual')+'：'+hName(q.mutual)+' ('+q.mutual.id+')',t('变卦','Changed')+'：'+hName(q.changed)+' ('+q.changed.id+')',t('动爻','Moving line')+'：'+q.line,t('体卦','Body')+'：'+tri(q.body),t('用卦','Use')+'：'+tri(q.use)+' → '+tri(q.changedUse),t('体用生克','Body/use relations')+'：'+rel(q.first)+' → '+rel(q.last)];
  if(historyStatus==='save-error')labels.push(t('本次卦例暂存在当前页面；本机保存未确认。','This reading is in the current session; device saving is unconfirmed.'));
  return {name:hName(q.original)+' · '+q.line,contextKey:r.contextKey,text:labels[0]+' · numeric-v1\n'+(historyStatus==='save-error'?labels.at(-1)+'\n':'')+r.local};
 }
 function historyNotice(){return historyStatus==='save-error'?'<p class="error" role="alert">'+t('本次记录暂存在当前页面，设备保存失败。','Record is available in this session; device storage failed.')+'</p>':historyStatus==='read-error'?'<p class="error" role="alert">'+t('部分或全部原有记录无法读取，原始数据仍保留。','Some or all existing records could not be read; original data is preserved.')+'</p>':'';}
 function bottomLinks(){return '<div class="mh-bottom-links'+(view==='cast'?' mh-cast-bottom-links':'')+'">'+b('settings',t('起卦设置','Settings'))+b('view:library',t('梅花宝库','Meihua Library'),view==='library')+b('view:history',t('我的记录','My Records'),view==='history')+ (view==='cast'?b('view:rules',t('解卦规则','Reading rules')):b('ai-share',t('AI情景解卦','AI Contextual Reading')) )+'</div>';}
 function recordPage(){const rec=selectedRecord===null?null:records[selectedRecord];if(rec){const meta='<p class="small">'+displayStamp(rec,'at')+' · '+methodName(rec.method)+'</p>'+(['time','calendar'].includes(rec.method)&&rec.lockedAt?'<p class="small">'+t('锁定时间：','Locked time: ')+displayStamp(rec,'lockedAt')+'</p>':'');return historyNotice()+resultHTML(E.cast(rec.values,rec.algorithm||'numeric-v1'),rec.method==='object'?methodName(rec.method)+' · '+objectLabel(rec.objectText||'',rec.direction):methodName(rec.method),true,safeTopic(rec.topic),rec.scene||{},meta);}return '<section class="panel mh-history"><h2>'+t('我的记录','My Records')+'</h2>'+historyNotice()+'<p class="small">'+t('历史起卦记录按当前 Goldy Account 独立保存在本设备，切换账号不会互通，最新记录在前。','Past casts are isolated per Goldy Account on this device, newest first.')+'</p>'+(unclaimedLegacyCount()?'<div class="mh-legacy-claim" role="region" style="margin:8px 0;padding:8px 10px;border:1px solid var(--gh-border,#ddcbe9);border-radius:8px;background:var(--gh-soft,#faf4ff)"><p class="small" style="margin:0 0 6px">'+t('检测到 '+unclaimedLegacyCount()+' 条旧版未归属起卦记录（已保留，不会自动分配给新账号）。如您是原主人，可确认归入当前账号。','Found '+unclaimedLegacyCount()+' unclaimed legacy casts (preserved, never auto-assigned). Confirm to move them into this account.')+'</p><button type="button" data-mh="claim-legacy">'+t('确认归入当前账号','Claim into this account')+'</button></div>':'')+(records.length?'<div class="mh-history-list">'+records.map((x,n)=>{const q=E.cast(x.values,x.algorithm||'numeric-v1');return '<button type="button" data-mh="record:'+n+'"><span><strong>'+hName(q.original)+' → '+hName(q.changed)+'</strong><small>'+q.values.join('、')+' · '+q.line+' · '+methodName(x.method)+' · '+topicName(x.topic)+'</small><small>'+displayStamp(x,'at')+'</small></span><span aria-hidden="true">›</span></button>';}).join('')+'</div>':'<p class="small mh-empty">'+t('还没有起卦记录。完成第一次起卦后，会自动保存到这里。','No casts yet. Your first completed cast will be saved here.')+'</p>')+'</section>';}
 const dateValue=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 function randomize(){const n=new Uint32Array(count);crypto.getRandomValues(n);return Array.from(n,x=>x%(count===2?100:10));}
 function stopRandom(){clearInterval(randomTimer);randomTimer=null;rolling=false;randomConfirm=false;}
 function startRandom(){if(rolling)return;randomValues=randomize();rolling=true;randomConfirm=true;render();randomTimer=setInterval(()=>{randomValues=randomize();if(!active||document.hidden||root.hidden){stopRandom();return;}root.querySelectorAll('.mh-ball').forEach((b,i)=>b.textContent=randomValues[i]);updatePreview();},90);}
 function ballsHTML(){return '<div class="mh-balls" aria-live="off">'+Array.from({length:count},(_,i)=>'<span class="mh-ball'+(rolling?' rolling':'')+'">'+(randomValues[i]??'–')+'</span>').join('')+'</div>';}
 function previewText(){if(family==='object')return [thing.trim(),directionName(direction)].filter(Boolean).join(' · ')||'—';if(method==='random')return randomValues.length===count?randomValues.join(' · '):Array(count).fill('–').join(' · ');if(method==='manual')return manual.slice(0,count).map(v=>v||'–').join(' · ');try{return numberHint();}catch{return '—';}}
 function updatePreview(){const p=root.querySelector('.mh-cast-preview');if(p){p.textContent=previewText();p.title=p.textContent;}}
 function compassHTML(){const rotation=Number.isFinite(compassHeading)?compassHeading:135;return '<button type="button" class="mh-compass" data-mh="compass" aria-pressed="'+Boolean(compassListening)+'" title="'+t('自动识别方位','Detect direction')+'"><svg class="mh-compass-icon" viewBox="0 0 100 100" aria-hidden="true" style="--mh-heading:'+rotation+'deg"><circle class="mh-compass-ring" cx="50" cy="50" r="42"/><circle class="mh-compass-ring mh-compass-ring-inner" cx="50" cy="50" r="34"/><path class="mh-compass-ticks" d="M50 4v7M50 89v7M4 50h7M89 50h7M17.5 17.5l5 5M77.5 77.5l5 5M82.5 17.5l-5 5M22.5 77.5l-5 5"/><g class="mh-compass-needle"><path class="mh-compass-needle-light" d="M50 16 59 50 50 84 41 50Z"/><path class="mh-compass-needle-deep" d="M50 16 59 50 50 50 41 50Z"/><circle cx="50" cy="50" r="4"/></g></svg><strong>'+(direction?directionName(direction):t('自动识别','Auto'))+'</strong></button>';}
 function compassDirection(deg){const keys=['N','NE','E','SE','S','SW','W','NW'];return keys[Math.round((((deg%360)+360)%360)/45)%8];}
 async function startCompass(){if(compassListening){compassListening=false;window.removeEventListener('deviceorientation',onOrientation,true);render();return;}try{if(typeof DeviceOrientationEvent==='undefined'){compassFallback=true;render();return;}if(typeof DeviceOrientationEvent.requestPermission==='function'){const p=await DeviceOrientationEvent.requestPermission();if(p!=='granted'){compassFallback=true;render();return;}}compassListening=true;compassFallback=false;window.addEventListener('deviceorientation',onOrientation,true);render();}catch{compassFallback=true;render();} }
 function onOrientation(e){const deg=Number(e.webkitCompassHeading??(e.alpha==null?NaN:360-e.alpha));if(!Number.isFinite(deg))return;compassHeading=deg;const needle=root.querySelector('.mh-compass-icon');if(needle)needle.style.setProperty('--mh-heading',deg+'deg');const d=compassDirection(deg);if(d!==direction){direction=d;updatePreview();const c=root.querySelector('.mh-compass strong');if(c)c.textContent=directionName(d);}}
 const objectIcons={动物:'M5 17c1-7 5-11 11-11 1 0 2 .2 3 1-2 1-3 3-3 5 0 4-3 7-7 7H5c-2 0-3-1-3-3 1 1 2 1 3 0zm9-8 2 2m-7 8v3m4-3v3',植物:'M12 21V10m0 4c-4 0-6-2-6-5 3 0 5 1 6 3m0-2c0-4 2-6 5-6 1 3 0 5-3 7m-2-3C9 8 8 6 9 3c3 1 4 3 3 5',人物:'M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 21c0-4 2-7 5-7s5 3 5 7m-1 0c0-4 2-7 5-7 2 0 4 2 4 7',自然:'M3 20 9 7l4 8 3-5 5 10H3z',物品:'M12 3 21 8v9l-9 5-9-5V8l9-5zm0 0v10m9-5-9 5-9-5m9 5v9',建筑:'M3 11 12 3l9 8v10h-6v-7H9v7H3V11z'};
 function objectControls(){const cat=objectCategory||objectCategoryFor(thing);const items=cat?objectGroups[cat]:[];return '<label class="mh-object-label" for="mh-object">'+t('你看到了什么东西？','What did you see?')+'</label><div class="mh-object-categories">'+Object.keys(objectGroups).map(k=>'<button type="button" data-mh="object-category:'+k+'" aria-pressed="'+(cat===k)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+objectIcons[k]+'"/></svg><span>'+k+'</span></button>').join('')+'</div>'+(cat?'<div class="mh-object-items">'+items.map(x=>b('object-item:'+x,x,thing===x)).join('')+b('object-item:其他',t('其他','Other'),customObject)+'</div>':'')+(customObject?'<input id="mh-object" class="mh-object-custom" type="text" maxlength="80" autocomplete="off" value="'+escapeHTML(thing)+'">':'')+'<h3 class="mh-rule-title">'+t('它在哪个方向？','Which direction was it in?')+'</h3>'+'<div class="mh-object-directions" '+(compassFallback?'':'hidden')+'>'+Object.keys(E.directions).map(k=>b('direction:'+k,directionName(k),direction===k)).join('')+'</div>'+(clarify?'<div class="mh-object-clarify"><h3>'+t('它最接近下面哪一类事物？','Which of these descriptions fits best?')+'</h3>'+E.objects.map(x=>b('object-confirm:'+x[0],escapeHTML(t(x[1],x[2])),confirmedObject===x[0])).join('')+'</div>':'');}
 const sceneIcons={沟通:'M4 5h16v11H8l-4 4z',事件:'M6 3h12v18H6zM9 8h6M9 12h6',关系:'M8 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8 1a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M3 20c0-3 2-5 5-5s5 2 5 5m2-4c3 0 5 1.5 5 4',选择:'M5 19V5m0 0 5 5m-5-5 5-5M19 5v14m0 0-5-5m5 5 5-5',计划:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',其他:'M5 12h.1M12 12h.1M19 12h.1'};
 function sceneControls(){const opts=sceneCategory?sceneGroups[sceneCategory]||[]:[];return '<section class="mh-scene"><h3>'+t('情景描述','Scene description')+'</h3><div class="mh-scene-categories">'+Object.keys(sceneGroups).map(k=>'<button type="button" data-mh="scene-category:'+k+'" aria-pressed="'+(sceneCategory===k)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+sceneIcons[k]+'"/></svg><span>'+k+'</span></button>').join('')+'</div>'+(sceneCategory&&opts.length?'<div class="mh-scene-options">'+opts.map(x=>b('scene-option:'+x,x,sceneOption===x)).join('')+'</div>':'')+'<textarea id="mh-scene-description" rows="4" placeholder="'+t('补充具体情景或想问的问题……','Add the situation or question...')+'">'+escapeHTML(sceneDescription)+'</textarea></section>';}
 function restoreRail(){const rail=root.querySelector('.mh-result-scroll');if(rail)rail.scrollLeft=resultRailLeft;}
 function render(){root.innerHTML='';if(view!=='cast'&&view!=='result'&&!(view==='history'&&selectedRecord!==null&&records[selectedRecord]))root.innerHTML+='<div class="mh-return'+(view==='library'?' mh-library-topnav':'')+'">'+b('view:cast',t('‹ 返回起卦','‹ Back to casting'))+(view==='library'?b('catalog:library',t('梅花宝库','Meihua Library'),catalogMode==='library')+b('catalog:stories',t('卦象典故','Hexagram Stories'),catalogMode==='stories')+b('catalog:rules',t('起卦规则','Rules'),catalogMode==='rules'):'')+'</div>';if(view==='result'){root.innerHTML+=historyNotice()+resultHTML(result,used,false,resultTopic,resultScene)+bottomLinks();restoreRail();return;}if(view==='history'){root.innerHTML+=recordPage()+bottomLinks();restoreRail();return;}
 if(view==='rules'){root.innerHTML+=window.GoldyMeihuaBodyUse.rulesHTML(lang).replace(/<details><summary>(?:爻辞解读规则|Line rules)<\/summary>.*?<\/details>/,window.GoldyMeihuaLineFusion.rulesHTML(lang)).replace(/<details><summary>(?:综合解卦规则|Combined rules)<\/summary>.*?<\/details>/,window.GoldyMeihuaCombined.rulesHTML(lang));return;}
 if(view==='library'&&catalogMode==='rules'){root.innerHTML+='<section class="panel"><h2>'+t('起卦规则','Casting rules')+'</h2>'+ruleDescriptions.map((d,i)=>'<p><b>'+t(...ruleNames[i])+'</b><br>'+t(...d)+'</p>').join('')+ '</section>'+bottomLinks();return}
 if(view==='library'){root.innerHTML+='<section class="panel"><h2>'+(catalogMode==='stories'?t('卦象典故','Hexagram Stories'):t('梅花宝库','Meihua Library'))+'</h2><p class="small">'+t('六十四卦 · 384爻 · 用九、用六 · 经典原文与基础取象','64 hexagrams · 384 lines · two special lines · classical texts and symbolic meanings')+'</p>'+'<div class="mh-catalog">'+E.all.map(h=>'<button type="button" data-mh="hex:'+h.id+'" aria-expanded="'+(expanded===h.id)+'"><span>'+h.id+'. '+hName(h)+'</span><small>›</small></button>'+(expanded===h.id?'<div>'+(catalogMode==='stories'?storyHex(h)+C[h.id].lines.map((y,i)=>storyLine(h,i+1)).join(''):classicHex(h,t('本卦','Hexagram'))+C[h.id].lines.map(y=>'<section class="mh-classic"><h3>'+y.tag+'</h3><p>'+y.text+'</p><p><b>'+t('小象辞','Line Image')+'：</b>'+y.image+'</p><p><b>'+t('爻意','Meaning')+'：</b>'+y.meaning+'</p></section>').join('')+(libraryLine&&L[h.id+':'+libraryLine]?libraryDetail(L[h.id+':'+libraryLine]):''))+'</div>':'')).join('')+'</div></section>'+bottomLinks();return;}

 const d=lockedTime||new Date(),counts=b('count:2',t('两数','Two'),count===2)+b('count:3',t('三数','Three'),count===3);
 const time='<input id="mh-clock" type="time" class="mh-compact-field" aria-label="'+t('选择时间','Choose time')+'" value="'+pad(d.getHours())+':'+pad(d.getMinutes())+'">';
 const now=b('now',t('现在','Now'),nowSelected());
 const castButton='<button type="button" class="mh-cast-action" aria-pressed="'+(castLocked||rolling)+'" data-mh="cast">'+t(method==='random'&&rolling?'确认数字':'开始起卦',method==='random'&&rolling?'Confirm numbers':'Cast')+'</button>';
 const castPreview='<output class="mh-cast-preview" title="'+escapeHTML(previewText())+'">'+escapeHTML(previewText())+'</output>';
 const topicControls='<div class="mh-topic-select"><h3>'+t('测算方向','Topic')+'</h3><div class="mh-topic-buttons">'+topics.map(k=>b('topic:'+k,topicIcon(k)+'<span>'+topicName(k)+'</span>',topic===k)).join('')+'</div></div>';
 const methodControls='<h2>'+t('起卦方式','Casting method')+'</h2><div class="mh-compact-row mh-method" style="--mh-cols:6">'+b('method:calendar',t('年月日时','Calendar'),method==='calendar')+b('method:time',t('时间','Time'),method==='time')+b('method:random',t('随机','Random'),method==='random')+b('method:manual',t('手动','Manual'),method==='manual')+counts+'</div>';
 const ruleControls=method==='time'?'<div class="mh-rule-inline">'+time+now+'</div>':method==='calendar'?'<div class="mh-compact-row" style="--mh-cols:3"><input id="mh-date" type="date" class="mh-compact-field" aria-label="'+t('选择日期','Choose date')+'" value="'+dateValue(d)+'">'+time+now+'</div>':method==='manual'?'<div class="mh-compact-row" style="--mh-cols:'+count+'">'+Array.from({length:count},(_,i)=>'<input type="text" class="mh-compact-field" inputmode="numeric" maxlength="9" aria-label="'+t('数字','Number ')+(i+1)+'" data-mh-input="'+i+'" value="'+manual[i]+'">').join('')+'</div>':'<div class="mh-compact-row" style="--mh-cols:2"><button type="button" data-mh="random-start" '+(rolling?'disabled':'')+'>'+t('开始','Start')+'</button><button type="button" data-mh="random-stop" '+(!rolling?'disabled':'')+'>'+t('停止','Stop')+'</button></div>'+ballsHTML();
 const castRow='<div class="mh-cast-row">'+castPreview+castButton+'</div>';
 const objectSection=objectControls()+'<div class="mh-object-compass-row">'+compassHTML()+'</div>'+topicControls+sceneControls();
 root.innerHTML+='<div class="mh-compact-row mh-family" style="--mh-cols:2">'+b('family:numeric',t('数字起卦','Number casting'),family==='numeric')+b('family:object',t('万物起卦','Object casting'),family==='object')+'</div><section class="panel mh-controls '+(family==='numeric'?'mh-numeric-layout':'')+'">'+(family==='object'?objectSection:methodControls+ruleControls+topicControls+sceneControls())+castRow+'<p role="alert" class="error">'+error+'</p></section>'+historyNotice()+bottomLinks();
 }
 function settings(){const d=document.createElement('dialog');d.className='mh-ai-dialog mh-settings';d.innerHTML='<h2>'+t('我的起卦方式设置','My casting settings')+'</h2>'+ruleHTML()+'<div class="mh-ai-actions"><button type="button" data-mh-close>'+t('完成','Done')+'</button></div>';document.body.append(d);d.addEventListener('change',e=>{if(e.target.name==='mh-rule'&&algorithms.includes(e.target.value)){algorithm=e.target.value;try{localStorage.setItem(settingKey,algorithm)}catch{}}});d.querySelector('[data-mh-close]').onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();}
 root.addEventListener('change',e=>{if(!['mh-clock','mh-date'].includes(e.target.id))return;const d=new Date(lockedTime||new Date());if(e.target.id==='mh-clock'&&/^\d{2}:\d{2}$/.test(e.target.value)){const [h,m]=e.target.value.split(':').map(Number);d.setHours(h,m,0,0);}else if(e.target.id==='mh-date'&&/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)){const [y,m,day]=e.target.value.split('-').map(Number);d.setFullYear(y,m-1,day);}else return;lockedTime=d;clearNow();clearCastLock();updatePreview();});
 root.addEventListener('input',e=>{if(e.target.id==='mh-scene-description'){clearCastLock();sceneDescription=e.target.value;return;}if(e.target.id==='mh-object'){clearCastLock();thing=e.target.value;customObject=true;objectCategory=objectCategory||objectCategoryFor(thing);confirmedObject=null;clarify=false;root.querySelector('.mh-object-clarify')?.remove();const alert=root.querySelector('.error');if(alert)alert.textContent='';updatePreview();return;}if(e.target.hasAttribute('data-mh-input')){clearCastLock();e.target.value=e.target.value.replace(/\D/g,'').slice(0,9);manual[Number(e.target.dataset.mhInput)]=e.target.value;updatePreview();}});
 root.addEventListener('click',e=>{if(view==='result'&&e.target.closest('.mh-result button,.mh-result summary,.mh-result a'))castLocked=false;},true);
 root.addEventListener('click',e=>{const el=e.target.closest('[data-mh]');if(!el)return;const [k,v]=el.dataset.mh.split(':');if(view==='result'&&!(k==='view'&&v==='cast'))castLocked=false;if(view==='cast'&&['family','method','count','now','random-start','random-stop','topic','scene-category','scene-option','direction','object-category','object-item','object-confirm'].includes(k))castLocked=false;if(k==='settings'){settings();return;}if(k==='claim-legacy'){claimLegacy();return;}if(k==='catalog'&&['library','stories','rules'].includes(v)){catalogMode=v;libraryLine=0;expanded=null;render();return;}if(k==='random-start'){startRandom();return;}if(k==='random-stop'){stopRandom();render();return;}if(k==='ai-share'){if(beginTransfer(activeCast())){document.querySelector('[data-destiny-tab="ai"]').click();}else{view='history';render()}return;}error='';if(k==='view'){stopRandom();clearNow();view=v;selectedRecord=null;resultTab='pattern';if(v==='library'){catalogMode='library';libraryTab='pattern';}}else if(k==='library-tab'&&['pattern','text','relation'].includes(v)){libraryTab=v;}else if(k==='result-tab'&&['pattern','combined','body','line','hex','principle','story'].includes(v)){if(view==='result'||(view==='history'&&selectedRecord!==null)){resultRailLeft=root.querySelector('.mh-result-scroll')?.scrollLeft||0;resultTab=v;render();window.scrollTo?.(0,0);}return;}else if(k==='record'){selectedRecord=Number(v);view='history';resultTab='combined';resultRailLeft=0;}else if(k==='history-back'){selectedRecord=null;resultTab='pattern';window.scrollTo?.(0,0);}else if(k==='topic'&&topics.includes(v)){topic=topic===v?'':v;}else if(k==='scene-category'&&Object.hasOwn(sceneGroups,v)){sceneCategory=v;sceneOption='';}else if(k==='scene-option'){sceneOption=v;}else if(k==='family'&&['numeric','object'].includes(v)){stopRandom();clearNow();family=v;result=null;}else if(k==='direction'&&Object.hasOwn(E.directions,v)){direction=v;}else if(k==='compass'){startCompass();return;}else if(k==='object-category'&&Object.hasOwn(objectGroups,v)){objectCategory=v;thing='';customObject=false;confirmedObject=null;clarify=false;}else if(k==='object-item'){if(v==='其他'){thing='';customObject=true;}else{thing=v;customObject=false;objectCategory=objectCategory||objectCategoryFor(v);confirmedObject=null;clarify=false;}}else if(k==='object-confirm'&&E.objects.some(x=>x[0]===Number(v))){confirmedObject=Number(v);clarify=false;}else if(k==='method'){stopRandom();clearNow();method=v;result=null;}else if(k==='count'){stopRandom();count=Number(v);randomValues=[];result=null;}else if(k==='now'){lockNow();}else if(k==='hex'){libraryLine=0;expanded=expanded===Number(v)?null:Number(v);libraryTab='pattern';}else if(k==='read-result'){libraryLine=activeCast()?.q.moving||0;catalogMode='library';view='library';expanded=Number(v);libraryTab='pattern';render();root.querySelector('.mh-article')?.scrollIntoView({block:'start'});return;}else if(k==='cast'){try{const created=new Date();let ns,rule=algorithm;if(family==='object'){if(!thing.trim()||!direction){error=t('请填写看到的事物并选择方向。','Enter the object and select its direction.');render();return;}const upper=confirmedObject||E.resolveObject(thing);if(!upper){clarify=true;render();return;}ns=E.objectNumbers(upper,direction,created);rule='object-v1';used=methodName('object')+' · '+objectLabel(thing.trim(),direction);}else if(['time','calendar'].includes(method)){if(!lockedTime)lockedTime=created;const x=timeRule();ns=x.ns;used=(method==='calendar'?dateValue(x.d)+' ':'')+pad(x.d.getHours())+':'+pad(x.d.getMinutes());if(method==='calendar')rule='calendar-v1';}else if(method==='random'){if(rolling){stopRandom();ns=[...randomValues];used=t('随机数字','Random numbers');}else if(randomValues.length!==count){startRandom();return;}else{ns=[...randomValues];used=t('随机数字','Random numbers');}}else{if(manual.slice(0,count).some(v=>!v||!/^\d{1,9}$/.test(v)))throw Error('invalid');ns=manual.slice(0,count).map(Number);used=t('手动输入','Manual entry');}result=E.cast(ns,rule);resultGemThread=null;resultStamp++;resultTab='combined';resultRailLeft=0;resultTopic=safeTopic(topic);saveRecord(result,created);resultScene={category:sceneCategory,option:sceneOption,description:sceneDescription};castLocked=true;clearNow();view='result';window.scrollTo?.(0,0);}catch{error=t('请输入有效数字或日期时间。','Enter valid numbers or date/time.');}}render();});
 let clockTimer=null,active=false;
 function syncClock(){if(!nowSelected()&&nowUntil)clearNow();if(!active||document.hidden||root.hidden||lockedTime)return;const x=document.getElementById('mh-clock'),d=document.getElementById('mh-date');if(x&&document.activeElement!==x&&document.activeElement!==d){const n=new Date(),value=pad(n.getHours())+':'+pad(n.getMinutes());if(x.value!==value)x.value=value;if(d&&d.value!==dateValue(n))d.value=dateValue(n);updatePreview();}}
 function syncTimers(){clearInterval(clockTimer);clockTimer=null;if(active&&!document.hidden){syncClock();clockTimer=setInterval(syncClock,1000);}else if(rolling){stopRandom();if(active)render();}}
 function setActive(v){active=Boolean(v);if(!active){clearNow();clearCastLock();}syncTimers();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearNow();clearCastLock();}syncTimers();});
 window.addEventListener('pagehide',()=>{clearNow();clearCastLock();clearInterval(clockTimer);clockTimer=null;if(rolling)stopRandom();});
 window.addEventListener('pageshow',()=>{syncTimers();if(active)render();});
 return {render,setActive,reading,receive,acknowledge,hasTransfer,castFromGem,castName(){const q=activeCast()?.q;return q?hName(q.original)+' · '+q.line:''},exportRecords(){if(activeUid!==currentUid())return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(records)],{type:'application/json'}));a.download='Goldy-Destiny.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)},openRecords(){view="history";selectedRecord=null;render()},settings,setLanguage(v){lang=v;render();}};
})();

