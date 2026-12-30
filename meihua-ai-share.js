/* AI contextual reading: share only the selected cast, never account or other records. */
window.GoldyMeihuaShare=(function(){
 function build(q,topic,lang,scene={},localReading=''){
  const zh=lang==='zh',t=(a,b)=>zh?a:b,E=window.GoldyMeihua;
  const h=x=>t(x.name+'（第'+x.id+'卦）',x.en+' (No. '+x.id+', '+x.name+')');
  const tr=n=>{const x=E.trigrams[n];return t(x.z+x.el,x.e+' / '+({金:'Metal',木:'Wood',水:'Water',火:'Fire',土:'Earth'})[x.el]);};
  const rel=x=>t(x,({比和:'Same element',体生用:'Body generates use',用生体:'Use generates body',体克用:'Body controls use',用克体:'Use controls body'})[x]);
  return [t('Goldy AI命理｜梅花易数','Goldy AI Destiny | Meihua Yi Shu'),
   t('起卦数字：','Casting numbers: ')+q.values.join(t('、',', ')),
   t('起卦规则：','Casting rule: ')+(q.algorithm||'numeric-v1'),
   t('测算方向：','Topic: ')+topic,
   t('情景类型：','Scene type: ')+(scene.category||t('未指定','Unspecified')),
   t('具体情景：','Scene option: ')+(scene.option||t('未指定','Unspecified')),
   scene.description?t('情景描述：','Scene description: ')+scene.description:'',
   t('本卦：','Original: ')+h(q.original),t('互卦：','Mutual: ')+h(q.mutual),t('变卦：','Changed: ')+h(q.changed),
   t('动爻：','Moving line: ')+q.line+t('（第',' (line ')+q.moving+t('爻）',')'),
   t('体卦：','Body: ')+tr(q.body),t('用卦：','Use: ')+tr(q.use)+' → '+tr(q.changedUse),
   t('体用生克：','Five-element relationship: ')+rel(q.first)+' → '+rel(q.last),
   t('请以以上起卦结果为依据，不重新起卦。结合具体情景和传统梅花易数卦理，围绕所问对象：问事不问人，卦随事走（可跨人应验）；问人锁定人，卦随人走（只应此人）。问事中若明确限定人物，不得替换该人物。先答问题，再按本卦初应、动爻变化、互卦中程和变卦趋势解读。假设从条件成立时起，体互与用互同属中程；区分用户提供的事实和象征性推演，不将推演当成已证实事实。','Use the cast above without recasting. Combine the scene and traditional Meihua principles to address the subject from the requested starting point, Follow the matter when no person is specified; different people may be involved. If the question specifies a person, keep that person fixed even when asking about an event. Do not treat a symbolic interpretation as evidence of actual events. reading the moving line with the original, then both mutual factors together and the outcome. Distinguish facts from symbolic interpretation and do not present symbolism as proven fact.'),
   t('若尚未提供具体事宜且无法明确问题，请先询问我。','If no concrete matter or clear question is provided, ask me first.')].filter(Boolean).join('\n');
 }
 function open(q,topic,lang,trigger,scene={},localReading=''){
  const zh=lang==='zh',t=(a,b)=>zh?a:b,text=build(q,topic,lang,scene,localReading);
  const old=document.querySelector('.mh-ai-dialog');if(old)old.close();
  const dialog=document.createElement('dialog');dialog.className='mh-ai-dialog';
  dialog.setAttribute('aria-labelledby','mh-ai-title');
  dialog.innerHTML='<h2 id="mh-ai-title">'+t('AI情景解卦','AI Contextual Reading')+'</h2><p>'+t('分享给您常用的AI，让AI根据您所问的具体事宜，为您进行情景解卦。','Share with your preferred AI so it can interpret the cast in the context of your specific question.')+'</p><div class="mh-ai-actions"><button type="button" data-action="cancel" autofocus>'+t('取消','Cancel')+'</button><button type="button" class="primary" data-action="share">'+t('分享','Share')+'</button></div><p class="small mh-ai-status" role="status" hidden></p>';
  document.body.append(dialog);
  const share=dialog.querySelector('[data-action="share"]'),status=dialog.querySelector('.mh-ai-status');
  const finish=()=>{if(dialog.open)dialog.close();};
  dialog.addEventListener('close',()=>{dialog.remove();if(trigger?.isConnected)trigger.focus();},{once:true});
  dialog.querySelector('[data-action="cancel"]').addEventListener('click',finish);
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)finish();}});
  async function copy(){
   try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(text);if(!dialog.open)return;status.hidden=false;status.textContent=t('已复制，可粘贴到您常用的AI。','Copied. Paste into your preferred AI.');}
   catch{if(!dialog.open)return;let area=dialog.querySelector('textarea');if(!area){area=document.createElement('textarea');area.readOnly=true;area.rows=6;area.value=text;area.setAttribute('aria-label',t('分享内容','Share content'));dialog.append(area);}status.hidden=false;status.textContent=t('请手动复制以下内容。','Please copy the text below.');area.focus();area.select();}
  }
  share.addEventListener('click',async()=>{
   if(share.disabled)return;share.disabled=true;
   try{
    const data={text};
    if(typeof navigator.share==='function'&&(!navigator.canShare||navigator.canShare(data))){
     try{await navigator.share(data);finish();}
     catch(e){if(e?.name==='AbortError')finish();else await copy();}
    }else await copy();
   }finally{share.disabled=false;}
  });
  dialog.showModal();
 }
 return {build,open};
})();
