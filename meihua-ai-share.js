/* AI contextual reading: share only the selected cast, never account or other records. */
window.GoldyMeihuaShare=(function(){
 function build(q,topic,lang){
  const zh=lang==='zh',t=(a,b)=>zh?a:b,E=window.GoldyMeihua;
  const h=x=>t(x.name+'（第'+x.id+'卦）',x.en+' (No. '+x.id+', '+x.name+')');
  const tr=n=>{const x=E.trigrams[n];return t(x.z+x.el,x.e+' / '+({金:'Metal',木:'Wood',水:'Water',火:'Fire',土:'Earth'})[x.el]);};
  const rel=x=>t(x,({比和:'Same element',体生用:'Body generates use',用生体:'Use generates body',体克用:'Body controls use',用克体:'Use controls body'})[x]);
  return [t('金耀魔法命理｜梅花易数','Goldy Magic Destiny | Meihua Yi Shu'),
   t('起卦数字：','Casting numbers: ')+q.values.join(t('、',', ')),
   t('测算方向：','Topic: ')+topic,
   t('本卦：','Original: ')+h(q.original),t('互卦：','Mutual: ')+h(q.mutual),t('变卦：','Changed: ')+h(q.changed),
   t('动爻：','Moving line: ')+q.line+t('（第',' (line ')+q.moving+t('爻）',')'),
   t('体卦：','Body: ')+tr(q.body),t('用卦：','Use: ')+tr(q.use)+' → '+tr(q.changedUse),
   t('体用生克：','Five-element relationship: ')+rel(q.first)+' → '+rel(q.last),
   t('请根据我所问的具体事宜，结合以上卦象、动爻及体用生克，进行梅花易数情景解卦。若尚未提供具体事宜，请先询问我。','Please interpret this Meihua Yi Shu cast in the context of my specific question, considering the hexagrams, moving line and five-element relationships. If I have not supplied the question yet, please ask me first.')].join('\n');
 }
 function open(q,topic,lang,trigger){
  const zh=lang==='zh',t=(a,b)=>zh?a:b,text=build(q,topic,lang);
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
