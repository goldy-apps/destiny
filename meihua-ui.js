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
 function beginTransfer(data){if(!data?.recordId)return false;pending={...data,thread:null,launchId:crypto.randomUUID()};rememberTransfer();return true}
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
   const requestText=String(scene.description||'').trim()||[t('情景解卦','Interpret this cast'),topicName(chosen),scene.category,scene.option].filter(Boolean).join(' · ');
   return {id:recordId,launchId:pending.launchId||null,requestText,contextKey:r.contextKey};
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
  const {q,chosen,scene={}}=data;
  const info=interpret(q,chosen,scene,question,prior);
  const name=hName(q.original)+' · '+q.line+' → '+hName(q.changed);
  const contextKey=JSON.stringify([q.values,q.algorithm,scene,chosen,data.key??resultStamp]);
  const unclear=!general&&!info.hasContext;
  const ask=t('这卦具体想看谁或哪件事？','Which person or matter should this reading focus on?');
  const castAt=gemThread?Date.parse(records.find(r=>r.id===data.recordId&&r.gemThreadId===gemThread)?.at||''):NaN;
  return {name,contextKey,castAt:Number.isFinite(castAt)?castAt:null,unclear,ask,summary:info.summary,prompt:JSON.stringify(info.packet),
   local:name+'\n'+(unclear?ask:info.reply)};
 }
 // Goldy editorial rules. Intent is separate from the body/use calculation.
 function sceneIntent(scene,chosen,question,prior){
  const rows=[scene.description,prior,question].filter(Boolean).join('\n').split(/\n|换个情景|换个问题|前面说错了|改问|我问的是/).map(x=>x.trim()).filter(x=>x&&!/^(请)?(帮我)?(解卦|情景解卦|分析|解读|继续|接着说|再说说|详细一点|为什么|然后呢|Interpret this cast|continue|why)[？?。！ ]*$/i.test(x));
  // A choice about a course of action outranks time words. A descriptive "还是" alone is insufficient.
  const choice=x=>/(?:应(?:该|当)|该|要|选择|继续|维持|保留|放弃|停止|暂停|换|先)[^。！？?]*还是(?:应该|该|要|继续|维持|保留|放弃|停止|暂停|换|先|不|等|去|留|走|辞|另|改|再|直接)|(?:应该|应当|选择|我该)[^。！？?]*还是[^。！？?]+|该不该|应不应该|要不要|是否应该|如何选择|should i|which option/i.test(x);
  const substantive=rows.filter(x=>choice(x)||!(/爻辞|动爻|体用|生克|互卦|本卦|变卦|典故|依据|什么意思|怎么理解|moving line/i.test(x)&&!/如果|假如|计划|正在|是否|要不要/.test(x)));
  const receiptMind=x=>/(?:收到|收信|看完|读完|看到|听完|发出|发给).*(?:心念|心境|心态|意念|内心|心理|情绪|心情|想法|感受|怎么想|印象)|(?:心念|心境|心态|意念|内心|心理|情绪|心情|想法|感受).*(?:收到|看完|读完|收信)/i.test(x);
  const receiptHyp=x=>/(?:^|[。！？?；;，,])\s*(?:如果|假如|假设|一旦|倘若|若)[^。！？?；;]{0,20}(?:我(?:还没|尚未|现在|再|不?再|准备|要)?发|(?:他|她|对方)(?:还没|尚未|将|会|能)?收到)/.test(x);
  const anchor=x=>choice(x)||receiptMind(x)||/如果|假如|假设|一旦|要不要|应不应该|是否应该|打算|计划|现在|目前|正在|已经|之后|以后|不再|停止|what if|should i|currently|plan to/i.test(x);
  const baseScene=String(scene.description||'').trim();
  const questionRows=String(question||'').split(/\n|换个情景|换个问题|前面说错了|改问|我问的是/).map(x=>x.trim()).filter(Boolean);
  const freshQuestion=questionRows.filter(x=>substantive.includes(x)&&x!==baseScene).at(-1);
  const selectedMind=chosen==='mind';
  const initialMindScene=selectedMind&&!freshQuestion&&!!baseScene&&!!scene.option&&scene.option!=='其他';
  const selectedReceipt=selectedMind&&scene.category==='沟通'&&scene.option==='我发出信息';
  const currentAnchor=freshQuestion&&anchor(freshQuestion)?freshQuestion:'';
  const root=currentAnchor||((initialMindScene||receiptMind(baseScene)||selectedReceipt)?baseScene:substantive.filter(anchor).at(-1)||substantive[0]||'');
  const option=[scene.category,scene.option].filter(x=>x&&x!=='其他').join(' ');
  const sceneText=root||option;
  const stop=!receiptMind(sceneText)&&!initialMindScene&&/不再|不主动|不发|停止|停发|断联|不联系|暂停联系|stop (?:texting|sending|messaging)|no longer/i.test(sceneText)&&/消息|信息|联系|发|断联|text|messag/i.test(sceneText);
  function classify(x){
   if(choice(x)||/该不该|应不应该|要不要|是否(应该|继续|行动|放弃)|如何选择|选择|该选|should i|which option/i.test(x))return 3;
   if(/如果|假如|假设|一旦|倘若|若我|\bif\b|suppose/i.test(x))return 2;
   if(/正在|已开始|已经|进行中|进展|等待结果|underway|in progress|already/i.test(x))return 4;
   if(/现在|目前|此刻|当下|currently|right now|\bnow\b/i.test(x))return 0;
   if(/计划|打算|准备|启动|实施|即将|plan to|planning/i.test(x))return 1;
   return -1;
  }
  const receipt=(receiptMind(root)||(selectedReceipt&&!currentAnchor))&&!choice(root);
  let type=receipt?(receiptHyp(root.replace(/“[^”]*”|「[^」]*」/g,''))?2:/已经|已发|刚刚发/.test(root)?4:/准备发送|打算发送|准备发出/.test(root)?1:0):initialMindScene?0:classify(root);
  if(type<0)type=classify(option);if(type<0)type=stop?2:0;
  const start=receipt?t(type===2?'假设 · 从对方收到消息时起':'从对方收到消息时起',type===2?'Conditional · from receipt':'From receipt'):t(['现状 · 当前状态','计划 · 从实施时起','假设 · 从条件成立时起','决策 · 从面临选择时起','进行 · 从目前进度起'][type],['Present state','Plan · from implementation','Conditional · after the condition holds','Decision · at the choice','Ongoing · from current progress'][type]);
  const last=freshQuestion||((initialMindScene||receiptMind(baseScene))&&!currentAnchor?baseScene:substantive.at(-1))||root;
  const focus=/还是我|指的是|哪一种|是不是说我/.test(last)&&last!==root?root:last;
  const text=[root,focus,option].join(' ');
  let target=t('所问事项','the matter');
  const who=/他|她|对方|客户|老板|同事|对手|朋友|伴侣|\bhe\b|\bshe\b/i;
  const person=who.test(focus);
  const categories=[
   [/^(?:我想问)?(?:我自己|我本人|我)(?:现在|目前)?的?(?:心念|心态|情绪|心境|心情|内心|心理|想法)/,'自身心念','one’s own thoughts'],
   [/我能否坚持|我能不能坚持|我能坚持|我是否能坚持|我自己|我的执行|(?<!对)我的态度|我能否做到|我能不能做到|我能忍住|我能否忍住|can i keep/i,'自身执行与状态','personal follow-through'],
   [/要不要|是否应该|该不该|应不应该|如何选择|should i/i,'选择的影响','the decision'],
   [/喜欢我|爱不爱|对我的感情|love me|like me/i,'对方的感情倾向','the other person’s feelings'],
   [/(?:收到|看完|读完|看到|听完|发出|发给|发消息|发信息|收信).*(?:心念|心境|心态|意念|内心|心理|情绪|心情|想法|感受|怎么想|印象)|(?:心念|心境|心态|意念|内心|心理|情绪|心情|想法|感受).*(?:收到|看完|读完|收信)|(?:receive[ds]?|read|saw).*(?:thought|feeling|feel|emotion)/i,'对方收信后的心念','the other person’s thoughts after receiving the message'],
   [/收到.{0,20}反应|读完.{0,12}反应/,'收信后的反应','response after receipt'],
   [/对方态度|(?:他|她|对方).*(?:心念|心境|心态|意念|内心|心理|想法|感受|心情|情绪|怎么想|态度)|心念|心境|how .*feel/i,'对方的心念与态度','the other person’s thoughts and attitude'],
   [/(?:他|她|对方|客户).{0,12}主动(?:找我|联系|回复|发消息)|会不会找我|会来找我|会回我|回消息|reach out/i,'对方的联系意愿与行动','the other person’s initiative'],
   [/关系|我们之间|感情|双方|复合|相处|relationship/i,'双方关系','the relationship'],
   [/项目|工作|事业|面试|升职|求职|团队|入职|创业|project|career|job/i,'事业进展','work progress'],
   [/财运|收入|回款|盈利|收益|资金|income|revenue/i,'收支与回报','financial outlook'],
   [/考试|学习|课程|备考|exam|study/i,'学习进度','study progress'],
   [/合作|合同|签约|谈判|客户|partner/i,'合作进展','cooperation'],
   [/消息|信息|回复|沟通|联络|message/i,'沟通进展','communication']
  ];
  const direct=categories.find(([re])=>re.test(focus));
  const explicit=direct&&!['双方关系','沟通进展'].includes(direct[1]);
  const match=direct||categories.find(([re])=>re.test(text));
  if(initialMindScene&&selectedReceipt)target=t('对方收信后的心念','the other person’s thoughts after receiving the message');
  else if(initialMindScene&&scene.option==='我的态度')target=t('自身心念','one’s own thoughts');
  else if(initialMindScene&&!receiptMind(focus)&&!choice(focus))target=t('所问对象的心念','the subject’s thoughts');
  else if(choice(focus))target=t('选择的影响','the decision');
  else if(match)target=t(match[1],match[2]);
  else if(type===3)target=t('选择的影响','the decision');
  else if(person)target=t('所问对象的表现','the other person');
  else if(chosen)target=chosen==='mind'?t('所问对象的心念','the subject’s thoughts'):topicName(chosen);
  if(stop&&!explicit&&type!==3&&!/坚持|能否做到|能不能做到|忍住|我自己|他会|她会|对方会|他是否|她是否|对方是否|对方的想法|他主动|她主动|对方主动|对方的态度|他怎么想|她怎么想/.test(focus))target=t('停止主动联系后的关系走势','relationship after contact stops');
  if(!stop&&!explicit&&!choice(focus)&&/我.*(打算|计划|决定|准备|如果).*主动联系/.test(root)&&!person)target=t('沟通进展','communication');
  const condition=stop&&type!==3?t('停止主动发消息后','After messaging stops'):'';
  return {root,focus,start,target,condition,stop,type,receipt,hasContext:!!(substantive.length||scene.option&&scene.option!=='其他'&&!/准备开始|正在进行|未来发展/.test(scene.option))};
 }
 function interpret(q,chosen,scene={},question='',prior=''){
  const intent=sceneIntent(scene,chosen,question,prior),{target,start,condition,stop,type}=intent;
  const H=[q.original,q.mutual,q.changed],k=window.GoldyLineKnowledge[H[0].id-1][q.moving-1];
  const rec=window.GoldyMeihuaBodyUse.derive(q).records;
  const roles=['本用','体互','用互','变用'];
  const relations=rec.map((r,i)=>({role:roles[i],trigram:tri(r.n),relation:r.relation}));
  const story=(h,n)=>{const s=window.GoldyMeihuaStories[h.id+':'+n];return s&&{kind:s.kind,title:s.title,source:s.source,body:s.body,meaning:s.meaning}};
  const hex=H.map((h,i)=>{const {judgment,tuan,image,meaning}=C[h.id];return {role:['本卦','互卦','变卦'][i],id:h.id,name:h.name,upper:tri(h.u),lower:tri(h.l),judgment,tuan,image,meaning,story:story(h,0)}});
  const moving={...C[H[0].id].lines[q.moving-1],position:q.moving,side:q.moving>3?'上卦':'下卦',plain:k.plain,core:k.core,story:story(H[0],q.moving)};
  const expanded=window.GoldyMeihuaPlain.reading(q);
  hex.forEach((h,i)=>{h.plainReading=expanded.hex[i]});
  moving.plainReading=expanded.moving;
  relations.forEach((r,i)=>Object.assign(r,expanded.relations[i]));
  const packet={algorithm:q.algorithm,values:q.values,topic:topicName(chosen),scene,intent,body:tri(q.body),relations,hex,moving,scopeRule:'问事不问人，卦随事走（可跨人应验）；问人锁定人，卦随人走（只应此人）。问事中若明确限定人物，不得替换该人物。'};
  const meanings={'比和':['较易协调','coordination is easier'],'用克体':['受到外部条件制约','external constraints matter'],'体克用':['体方对用方形成制约','the body constrains the use'],'体生用':['需要主体持续投入','effort is needed'],'用生体':['有外部助力','support is available']};
  const effect=i=>t(...meanings[rec[i].relation]);
  const middle=[...new Set([effect(1),effect(2)])].join(t('，同时',' and '));
  const direction=q.first===q.last?t('前后作用方向相同，重点看过程中条件怎样变化','The initial and final interactions have the same direction'):t('由“'+effect(0)+'”转向“'+effect(3)+'”','The trend shifts from '+effect(0)+' to '+effect(3));
  const subject=condition&&!target.includes('停止')&&!target.includes('after contact')?condition+t('，',', ')+target:target;
  const variants=[
   [/心念|态度|感情倾向|收信/,['体用关系呈协调之象','用方对体方形成制约','体方对用方具有制约作用','体方向用方输出或投入','用方向体方提供助力']],
   [/关系|沟通|感情|联系|所问对象/,['双方较容易接续彼此的话题','互动节奏更多取决于外部回应','体方对所问互动形成制约','往来需要发起方持续投入','外部回应有助于延续交流']],
   [/事业|工作|合作/,['分工较容易衔接','进度受到外部安排牵制','体方对项目条件形成制约','项目需要持续投入人力或资源','外部协作有助于推进']],
   [/收支|财运/,['收支节奏较易协调','回款受外部条件影响','体方对收支条件形成制约','投入可能增加','外部条件有助于回款']],
   [/自身执行|学习/,['执行节奏容易适应现有条件','外部干扰可能打断执行','体方对执行中的所问事项形成制约','坚持下去需要投入精力','外部支持有助于坚持']],
   [/选择/,['选择与现有条件较合拍','外部条件限制选择空间','体方对所问选择形成制约','落实选择需要额外投入','有利条件支持行动']]
  ];
  const domain=lang==='zh'&&variants.find(([re])=>re.test(target))?.[1];
  const specific=i=>domain?domain[['比和','用克体','体克用','体生用','用生体'].indexOf(rec[i].relation)]:effect(i);
  const current=type===0&&/现在|目前|此刻|当下|right now/i.test(intent.root)&&!/以后|未来|后续|趋势|发展|之后/.test(intent.root);
  const contrast=q.first===q.last?'前后都呈现这一特点':specific(3);
  const risk=/难久|难以持久|不可持久|短期|短暂|不保证|未必|表面|不足以/.test(k.core);
  const outreach=/意愿与行动/.test(target),mental=/心念|态度|感情倾向|收信/.test(target);
  const interaction=/双方关系|关系走势|沟通/.test(target);
  const testPoint=risk&&interaction?'一次回应只能说明当时有互动，能否持续还要看之后是否有来有往。':
   risk&&/事业|合作/.test(target)?'单次交付不能代表流程已稳定，还要看后续是否需要反复补救。':
   risk&&/自身执行/.test(target)?'短时间做到与形成习惯需要分开判断。':'';
  const direct=outreach?(q.last==='用生体'?'有外部回应的象意，但不能据此确定对方会主动发起联系。':q.last==='比和'?'较有利于双方接续交流，单凭比和难以判断谁先开口。':'卦象不足以断定对方一定主动联系。'):'';
  const inference=mental?(current?'初应取象为“'+hex[0].meaning+'”，变化关键为“'+k.core+'”。':'初应取象为“'+hex[0].meaning+'”，中间呈现“'+hex[1].meaning+'”，变化关键为“'+k.core+'”，最终趋向“'+hex[2].meaning+'”。'):direct+(current?specific(0)+'。就当前而言，'+hex[0].meaning+'。'+k.core+'。':('起初'+specific(0)+'，随后'+contrast+'。'+hex[2].meaning+'。'+k.core+'。'));
  let summary=t(subject+'：'+inference,subject+': '+direction+'. '+hex[2].meaning+' · '+k.core);
  const headings=[t('本卦 · 初始阶段','Original · Starting point'),t('动爻 · 变化关键','Moving line · Key change'),t('互卦 · 中间发展','Mutual · Development'),t('变卦 · 最终趋势','Changed · Outlook')];
  const titles=headings.map((s,i)=>s+'　'+(i===1?q.line:hName(H[i===0?0:i-1])));
  const storyList=[hex[0].story,moving.story,hex[1].story,hex[2].story];
  const texts=[
   start+'。'+hex[0].meaning+'，'+specific(0)+'（'+rel(q.first)+'）。',
   k.plain+' '+k.core+'。',
   t('体互','Body mutual')+tri(rec[1].n)+'、'+t('用互','Use mutual')+tri(rec[2].n)+'。'+hex[1].meaning+'，'+middle+'。',
   hex[2].meaning+'，'+specific(3)+'（'+rel(q.last)+'）。'
  ];
  const cases=[
   [/自身执行/,['先看能否开始执行。','这里考察行为能否维持。','留意遇到阻力时能否继续。','以持续做到的次数检验。']],
   [/心念|态度|感情倾向|收信/,[]],
   [/意愿与行动|所问对象/,['先看对方的行动受到什么影响。','爻意提示变化性质。','看对方后续意愿与行动是否一致。','不能凭卦象单独确定具体行动。']],
   [/联系后|关系|沟通|感情/,['先看互动所处的状态。','这条提示针对往来的性质。','结合所问事项理解互动的发展。','观察所问互动是否能持续。']],
   [/事业|合作|工作/,['先看分工和资源能否落实。','把这条提醒放到实际交付上看。','分别检查内部执行和外部配合。','以能否按约完成交付来检验。']],
   [/收支|财运/,['先看投入和回款条件。','区分账面预期与实际到账。','同时观察成本变化和回款进度。','不能据此保证收益。']],
   [/学习/,['先看准备情况。','留意薄弱环节。','用阶段练习检查进度。','以实际测评结果为准。']],
   [/选择/,['比较行动和维持现状各自的条件。','这是取舍时要核实的关键。','检查选择带来的后续成本。','只能判断当前选择的趋势，不能替未占的方案断言结果。']]
  ];
  const cues=cases.find(([re])=>re.test(target))?.[1]||[];
  if(lang==='en'){
   texts[0]=start+'. '+effect(0)+' ('+rel(q.first)+'). '+hex[0].meaning;
   texts[2]='Body mutual: '+tri(rec[1].n)+' · '+effect(1)+'. Use mutual: '+tri(rec[2].n)+' · '+effect(2)+'. '+hex[1].meaning;
   texts[3]=effect(3)+' ('+rel(q.last)+'). '+hex[2].meaning;
  }
  if(lang==='zh')texts.forEach((v,i)=>texts[i]=v+(cues[i]||''));
  if(current&&lang==='zh')texts[3]='作为当前判断的参考，'+texts[3];
  if(lang==='zh'&&testPoint)texts[1]=k.plain+' '+testPoint;
  if(lang==='zh'){
   summary=expanded.summary;
   const r=expanded.relations,h=expanded.hex,m=expanded.moving;
   const say=x=>(x.role==='体互'||x.role==='用互'?x.role+' · ':'')+x.label+' · '+x.arrow+' · '+x.phase+'\n'+x.trigram+'：'+x.imagery+'。\n'+x.plain;
   const explain=x=>'一、彖辞逐句理解\n'+x.tuan.map(p=>p.text+'\n'+p.plain).join('\n\n')+'\n\n二、象辞理解\n'+x.image+'\n'+x.imagePlain+'\n\n三、通用白话解卦\n'+x.plain+'\n\n'+x.core;
   const exp=i=>explain({...h[i],image:hex[i].image,imagePlain:h[i].image});
   texts[0]=start+'。\n'+say(r[0])+'\n\n'+exp(0);
   texts[1]=m.text+'\n'+m.plain+'\n\n'+m.image+'\n'+m.imagePlain+'\n\n'+m.core;
   texts[2]=say(r[1])+'\n\n'+say(r[2])+'\n\n'+exp(1);
   texts[3]=say(r[3])+'\n\n'+exp(2);
  }
  const segments=titles.map((title,i)=>({title,text:texts[i],story:storyList[i]}));
  const part=i=>titles[i]+'\n'+texts[i]+(storyList[i]?'（'+storyList[i].kind+'《'+storyList[i].title+'》：'+storyList[i].meaning+'）':'');
  let reply=(current?[summary,part(1),part(2)]:[summary,...segments.map((_,i)=>part(i))]).join('\n\n');
  if(lang==='zh')reply='所问对象：'+target+'。'+start+'。以下为通用卦理与象征性趋势，本地程序不能确认所问人物的真实心念。\n\n'+reply;
  if(stop&&/指的是|说的是|指我|说我|还是我|哪一种/.test(question)&&!/我能否坚持|我自己能不能/.test(question)&&/关系|联系|对方/.test(target))reply='你设定的是停止主动联系，所问的是之后的互动。因此“'+k.core+'”优先用于解释互动变化。它不能单凭动爻位置确定谁先联系，也不能推出你无法坚持。';
  else if(/体用|生克|体互|用互|elements/i.test(question))reply=target+' · '+direction+'\n'+relations.map((r,i)=>r.role+' '+r.trigram+' · '+rel(r.relation)+' · '+(lang==='zh'?r.arrow+'\n'+r.plain:effect(i))).join('\n');
  else if(/动爻|爻辞|哪一爻|指谁|说谁|应在|moving line/i.test(question))reply=target+' · '+moving.text+'\n'+part(1)+'\n'+t('动爻在本卦'+moving.side+'，用方发生变化不能单独证明是谁先行动。','The moving line alone does not identify who acts.');
  else if(/为什么|依据|why/i.test(question))reply=summary+'\n'+hex.map(h=>h.name+' · '+h.judgment+' '+h.meaning).join('\n')+'\n'+part(1);
  else if(/互卦|中间阶段|中途/.test(question))reply=target+'\n'+part(2);
  else if(/最终|变卦|后来呢/.test(question))reply=summary+'\n'+part(3);
  else if(/典故|故事/.test(question))reply=storyList.filter(Boolean).map(s=>s.kind+' · '+s.title+'（'+s.source+'）\n'+s.body).join('\n');
  return {packet,summary,segments,reply,hasContext:intent.hasContext};
 }
 function readingSections(q,chosen,scene,tab){
  const {summary,segments,packet}=interpret(q,chosen,scene);
  const paras=body=>String(body).split(/\n+/).filter(Boolean).map(v=>/^[一二三]、/.test(v)?'<h4>'+escapeHTML(v)+'</h4>':'<p>'+escapeHTML(v)+'</p>').join('');
  const block=(label,body)=>'<section class="mh-classic"><h3>'+escapeHTML(label)+'</h3>'+paras(body)+'</section>';
  if(tab==='basis'){
   const roles=[t('本卦','Original'),t('互卦','Mutual'),t('变卦','Changed')];
   const coreJudgment=h=>h.judgment.match(/^[^；。！？]+[；。！？]?/u)?.[0]||h.judgment;
   const [a,b,c,d]=packet.relations;
   const overview=[
    t('动爻','Moving line')+' · '+packet.moving.tag+'：'+packet.moving.text,
    ...packet.hex.map((h,i)=>roles[i]+' · '+hName([q.original,q.mutual,q.changed][i])+'：'+coreJudgment(h)),
    t('生克','Body/use')+'：'+rel(a.relation)+' → '+rel(b.relation)+'／'+rel(c.relation)+' → '+rel(d.relation)
   ].join('\n');
   return block(t('原文提要','Original text overview'),overview)+
    '<h3>'+t('一　生克','1　Body and use')+'</h3>'+window.GoldyMeihuaBodyUse.render(q,'',{},lang)+
    '<h3>'+t('二　爻辞','2　Moving line')+'</h3>'+window.GoldyMeihuaLineFusion.render(q,'',{},lang)+
    '<h3>'+t('三　卦辞','3　Judgments')+'</h3>'+[q.original,q.mutual,q.changed].map((h,i)=>block(packet.hex[i].role+' · '+hName(h),C[h.id].judgment+'　'+C[h.id].meaning)).join('');
  }
  const stage=i=>{const {title,text,story}=segments[i];return '<h3>'+escapeHTML(title)+'</h3>'+paras(text)+(story?'<p class="small">'+escapeHTML(story.kind+' · '+story.title+'　'+story.source)+'</p><p>'+escapeHTML(story.body)+'</p><p class="small">'+escapeHTML(t('故事寓意：','Story meaning: ')+story.meaning)+'</p>':'')};
  const arrow='<div class="mh-stage-arrow" aria-hidden="true">↓</div>';
  function compactOverview(){
   const [a,b,c,d]=packet.relations;
   // The three-part overview describes the symbolic body/use relation; never
   // introduce a person into a matter, financial, work, or own-state question.
   const target=packet.intent.target;
   const personal=!/自身|选择|事业|收支|财运|学习|合作/.test(target)&&(/对方|双方|关系|沟通|收信|心念|感情/.test(target)||chosen==='love'||chosen==='mind');
   const subject=personal?'对方':'所问事项';
   const actions=personal?{比和:'双方相互协调',体生用:'你给予对方',用生体:'对方给予你支持',体克用:'你制约对方',用克体:'对方制约你'}:{比和:'体用相互协调',体生用:'你对所问事项有所付出',用生体:'所问事项给你带来助益',体克用:'你对所问事项形成制约',用克体:'你受到所问事项制约'};
   const middle=personal?{比和:'相互协调',体生用:'你对对方的付出',用生体:'来自对方的支持',体克用:'你对对方的制约',用克体:'来自对方的制约'}:{比和:'相互协调',体生用:'你的付出',用生体:'对你的助益',体克用:'你对所问事项的制约',用克体:'所问事项对你的制约'};
   const x=middle[b.relation],y=middle[c.relation],same=a.relation===d.relation;
   const mid=x===y?'以'+x+'为主':'既有'+x+'，也有'+y;
   const flow='起初是'+actions[a.relation]+'，中间'+mid+'，最终'+(same?'仍然是':'转为')+actions[d.relation]+(same?'，生克方向没有改变。':'。');
   const sense=['','刚健进取','柔顺承接','起步艰难','蒙昧待启','等待时机','争执分歧','聚众行动','亲近相助','小有积蓄','谨慎前行','上下相通',(personal?'出现阻隔，双方难以相通':'出现阻隔、闭塞不通'),'同心协力','丰盛充足','谦逊自持','和乐振奋','顺势相随','整治积弊','逐渐临近','观察审视','清除障碍','修饰外表','逐渐剥落','回转复归','自然无妄','积蓄力量','滋养培育','负担过重','险阻重重','依附相明','相互感应','持久延续','退避收敛','力量壮大','向前进展','光明受损','家人各守其位','彼此相异','前行受阻','困境缓解','减损节制','增益助长','决断去除','意外相遇','聚合、靠拢','逐步上升','身处困境','井水养人','革旧更新','鼎新养贤','震动惊惧','适时停止','循序渐进、逐步发展','婚嫁归属','盛大丰盈','在外旅居','柔顺深入','和悦交流','涣散分解','节制有度','诚信相感','小有过越','事情已成','尚未完成'];
   const [first,process,last]=packet.hex.map(h=>sense[h.id]);
   const m=packet.moving.plainReading;
   const plain=packet.hex[0].id===45&&q.moving===6?'因未能聚合而叹息、流泪，内心忧伤不安，但没有过错。':m.plain.trim().replace(/([^。！？])$/,'$1。');
   return [
    a.label+' → '+b.label+'、'+c.label+' → '+d.label,flow,
    q.line+'动：'+m.text,plain+'动爻在用卦，主要指向'+subject+'。',
    packet.hex.map(h=>h.name).join(' → '),'起初有'+first+'之象，中间'+process+'，最终'+last+'。'
   ].join('\n');
  }
  return block(t('解卦摘要','Reading overview'),lang==='zh'?compactOverview():summary)+'<h3>'+t('发展趋势','Development')+'</h3><section class="mh-classic">'+stage(0)+'<div class="mh-change">'+stage(1)+'</div></section>'+[2,3].map(i=>arrow+'<section class="mh-classic">'+stage(i)+'</section>').join('');
 }
 function resultHTML(q=result,label=used,history=false,chosen=resultTopic,scene={},historyMeta=''){
  if(!q)return '';
  const item=L[q.original.id+':'+q.moving],f=(n,m)=>n+' ÷ '+m+t(' 余 ',' remainder ')+(n%m)+(n%m===0?t('（取',' (use ')+m+')':'');
  const tabs=[['combined',t('解卦','Reading')],['basis',t('卦象','Hexagram')],['principle',t('卦理','Theory')],['story',t('典故','Stories')]];
  const line=C[q.original.id]?.lines?.[q.moving-1];
  const judgmentRow=(h,role,moving=0)=>{const x=C[h.id];return '<section class="mh-hex-row"><div class="mh-hex-symbol"><div class="mh-lines" aria-label="'+hName(h)+'">'+h.lines.map((v,i)=>'<span class="mh-line '+(v?'yang':'yin')+(moving===i+1?' moving':'')+'"><i></i><i></i></span>').reverse().join('')+'</div><small>'+t('第','No. ')+h.id+t('卦','')+'</small></div><div class="mh-hex-copy"><h3><span>'+role+'</span> '+hName(h)+'</h3><p><b>'+t('卦辞','Judgment')+'：</b>'+x.judgment+'</p></div></section>';};
  const pattern='<p class="mh-formula">'+t('起卦数字：','Casting numbers: ')+q.values.join(' · ')+'</p><div class="mh-overview"><section class="mh-summary-line mh-moving-summary"><h3>'+t('动爻','Moving line')+' · '+(line?.tag||q.line)+'</h3><p>'+(line?.text||'')+'</p></section><div class="mh-hex-rows">'+judgmentRow(q.original,t('本卦','Original'),q.moving)+judgmentRow(q.mutual,t('互卦','Mutual'))+judgmentRow(q.changed,t('变卦','Changed'),q.moving)+'</div>'+'<section class="mh-summary-line mh-relation-summary"><h3>'+t('体用生克','Body/use relationship')+'</h3><div class="mh-relation-cards"><div><small>'+t('体卦','Body')+'</small><strong>'+tri(q.body)+'</strong></div><div><small>'+t('本卦用卦','Original use')+'</small><strong>'+tri(q.use)+'</strong></div><div><small>'+t('变卦用卦','Changed use')+'</small><strong>'+tri(q.changedUse)+'</strong></div></div><div class="mh-relation-flow"><div class="mh-relation-pair"><span>'+t('初始关系','Initial relation')+'</span><b>'+rel(q.first)+'</b></div><span class="mh-relation-arrow" aria-hidden="true">→</span><div class="mh-relation-pair"><span>'+t('变化关系','Changed relation')+'</span><b>'+rel(q.last)+'</b></div></div></section></div>';
  const selected=tabs.find(([k])=>k===resultTab),isDetail=Boolean(selected);
  const back=isDetail?b('result-tab:pattern',t('返回卦象','Back')):history?b('history-back',t('‹ 返回记录列表','‹ Back to records')):b('view:cast',t('‹ 返回起卦','‹ Back to casting'));
  const card=([k,n])=>'<button class="go-card" type="button" data-mh="result-tab:'+k+'" aria-pressed="'+(resultTab===k)+'"><span class="go-label">'+n+'</span></button>';
  const nav='<div class="mh-return mh-result-rail goldy-home-card-host" aria-label="'+t('起卦结果栏目','Casting result sections')+'"><div class="go-menu mh-result-card-row">'+back+card(tabs[0])+'<div class="mh-result-scroll">'+tabs.slice(1).map(card).join('')+'</div></div></div>';
  const privacy=['principle','story'].includes(resultTab)?'public':'private';
  if(isDetail){
   const principle=()=>classicLine(q.original,q.moving,false)+classicHex(q.original,t('本卦','Original'),false)+classicHex(q.mutual,t('互卦','Mutual'),false)+classicHex(q.changed,t('变卦','Changed'),false);
   const detail=resultTab==='principle'?principle():resultTab==='story'?resultStory(q):readingSections(q,chosen,scene,resultTab);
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
 root.addEventListener('click',e=>{const el=e.target.closest('[data-mh]');if(!el)return;const [k,v]=el.dataset.mh.split(':');if(view==='result'&&!(k==='view'&&v==='cast'))castLocked=false;if(view==='cast'&&['family','method','count','now','random-start','random-stop','topic','scene-category','scene-option','direction','object-category','object-item','object-confirm'].includes(k))castLocked=false;if(k==='settings'){settings();return;}if(k==='claim-legacy'){claimLegacy();return;}if(k==='catalog'&&['library','stories','rules'].includes(v)){catalogMode=v;libraryLine=0;expanded=null;render();return;}if(k==='random-start'){startRandom();return;}if(k==='random-stop'){stopRandom();render();return;}if(k==='ai-share'){if(beginTransfer(activeCast())){document.querySelector('[data-destiny-tab="ai"]').click();}else{view='history';render()}return;}error='';if(k==='view'){stopRandom();clearNow();view=v;selectedRecord=null;resultTab='pattern';if(v==='library'){catalogMode='library';libraryTab='pattern';}}else if(k==='library-tab'&&['pattern','text','relation'].includes(v)){libraryTab=v;}else if(k==='result-tab'&&['pattern','combined','basis','principle','story'].includes(v)){if(view==='result'||(view==='history'&&selectedRecord!==null)){resultRailLeft=root.querySelector('.mh-result-scroll')?.scrollLeft||0;resultTab=v;render();window.scrollTo?.(0,0);}return;}else if(k==='record'){selectedRecord=Number(v);view='history';resultTab='combined';resultRailLeft=0;}else if(k==='history-back'){selectedRecord=null;resultTab='pattern';window.scrollTo?.(0,0);}else if(k==='topic'&&topics.includes(v)){topic=topic===v?'':v;}else if(k==='scene-category'&&Object.hasOwn(sceneGroups,v)){sceneCategory=v;sceneOption='';}else if(k==='scene-option'){sceneOption=v;}else if(k==='family'&&['numeric','object'].includes(v)){stopRandom();clearNow();family=v;result=null;}else if(k==='direction'&&Object.hasOwn(E.directions,v)){direction=v;}else if(k==='compass'){startCompass();return;}else if(k==='object-category'&&Object.hasOwn(objectGroups,v)){objectCategory=v;thing='';customObject=false;confirmedObject=null;clarify=false;}else if(k==='object-item'){if(v==='其他'){thing='';customObject=true;}else{thing=v;customObject=false;objectCategory=objectCategory||objectCategoryFor(v);confirmedObject=null;clarify=false;}}else if(k==='object-confirm'&&E.objects.some(x=>x[0]===Number(v))){confirmedObject=Number(v);clarify=false;}else if(k==='method'){stopRandom();clearNow();method=v;result=null;}else if(k==='count'){stopRandom();count=Number(v);randomValues=[];result=null;}else if(k==='now'){lockNow();}else if(k==='hex'){libraryLine=0;expanded=expanded===Number(v)?null:Number(v);libraryTab='pattern';}else if(k==='read-result'){libraryLine=activeCast()?.q.moving||0;catalogMode='library';view='library';expanded=Number(v);libraryTab='pattern';render();root.querySelector('.mh-article')?.scrollIntoView({block:'start'});return;}else if(k==='cast'){try{const created=new Date();let ns,rule=algorithm;if(family==='object'){if(!thing.trim()||!direction){error=t('请填写看到的事物并选择方向。','Enter the object and select its direction.');render();return;}const upper=confirmedObject||E.resolveObject(thing);if(!upper){clarify=true;render();return;}ns=E.objectNumbers(upper,direction,created);rule='object-v1';used=methodName('object')+' · '+objectLabel(thing.trim(),direction);}else if(['time','calendar'].includes(method)){if(!lockedTime)lockedTime=created;const x=timeRule();ns=x.ns;used=(method==='calendar'?dateValue(x.d)+' ':'')+pad(x.d.getHours())+':'+pad(x.d.getMinutes());if(method==='calendar')rule='calendar-v1';}else if(method==='random'){if(rolling){stopRandom();ns=[...randomValues];used=t('随机数字','Random numbers');}else if(randomValues.length!==count){startRandom();return;}else{ns=[...randomValues];used=t('随机数字','Random numbers');}}else{if(manual.slice(0,count).some(v=>!v||!/^\d{1,9}$/.test(v)))throw Error('invalid');ns=manual.slice(0,count).map(Number);used=t('手动输入','Manual entry');}result=E.cast(ns,rule);resultGemThread=null;resultStamp++;resultTab='combined';resultRailLeft=0;resultTopic=safeTopic(topic);saveRecord(result,created);resultScene={category:sceneCategory,option:sceneOption,description:sceneDescription};castLocked=true;clearNow();view='result';window.scrollTo?.(0,0);}catch{error=t('请输入有效数字或日期时间。','Enter valid numbers or date/time.');}}render();});
 let clockTimer=null,active=false;
 function syncClock(){if(!nowSelected()&&nowUntil)clearNow();if(!active||document.hidden||root.hidden||lockedTime)return;const x=document.getElementById('mh-clock'),d=document.getElementById('mh-date');if(x&&document.activeElement!==x&&document.activeElement!==d){const n=new Date(),value=pad(n.getHours())+':'+pad(n.getMinutes());if(x.value!==value)x.value=value;if(d&&d.value!==dateValue(n))d.value=dateValue(n);updatePreview();}}
 function syncTimers(){clearInterval(clockTimer);clockTimer=null;if(active&&!document.hidden){syncClock();clockTimer=setInterval(syncClock,1000);}else if(rolling){stopRandom();if(active)render();}}
 function setActive(v){active=Boolean(v);if(!active){clearNow();clearCastLock();}syncTimers();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearNow();clearCastLock();}syncTimers();});
 window.addEventListener('pagehide',()=>{clearNow();clearCastLock();clearInterval(clockTimer);clockTimer=null;if(rolling)stopRandom();});
 window.addEventListener('pageshow',()=>{syncTimers();if(active)render();});
 return {render,setActive,reading,receive,acknowledge,hasTransfer,castFromGem,castName(){const q=activeCast()?.q;return q?hName(q.original)+' · '+q.line:''},exportRecords(){if(activeUid!==currentUid())return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(records)],{type:'application/json'}));a.download='Goldy-Destiny.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)},openRecords(){view="history";selectedRecord=null;render()},settings,setLanguage(v){lang=v;render();}};
})();

