/* Meihua reading adapter: direct reuse of the existing Microsoft voice player and shared cache.
 * Replaces blocking browser confirm() with a one-time inline explicit consent bar per verified account;
 * after the first approval, subsequent clicks go straight into reading with isolated encrypted cache. */
(()=>{
 'use strict';
 const root=document.getElementById('meihua-root');if(!root)return;
 const storageKey='goldy-global-learning-settings-v1';
 const voiceKey='goldy.audio.multilingual.voice.v1:destiny';
 const multilingualVoices=[['zh-CN-XiaoxiaoMultilingualNeural','晓晓','Xiaoxiao'],['zh-CN-XiaoyouMultilingualNeural','晓悠','Xiaoyou'],['zh-CN-YunyiMultilingualNeural','云逸','Yunyi'],['zh-CN-YunfanMultilingualNeural','云帆','Yunfan']];
 const legacyVoices=[['zh-CN-XiaoxiaoNeural','晓晓 · 原普通话','Xiaoxiao · Mandarin'],['zh-CN-YunxiNeural','云希 · 原普通话','Yunxi · Mandarin'],['en-GB-SoniaNeural','Sonia · 原英式英语','Sonia · British English'],['en-GB-RyanNeural','Ryan · 原英式英语','Ryan · British English']];
 const validVoice=v=>multilingualVoices.some(x=>x[0]===v)||legacyVoices.some(x=>x[0]===v);
 function selectedVoice(){try{const v=localStorage.getItem(voiceKey);return validVoice(v)?v:''}catch{return ''}}
 function chosenLocale(l){return window.WMMicrosoftVoice?.effectiveLocale?.(l)||l}
 let previewPlayer=null,previewButton=null;
 function stopPreview(){const old=previewPlayer,btn=previewButton;previewPlayer=null;previewButton=null;if(btn){btn.textContent=btn.dataset.previewLabel||btn.textContent;btn.setAttribute('aria-pressed','false')}if(old?.destroy)old.destroy();else old?.stop()}
 function setVoice(v){if(v!==''&&!validVoice(v))return false;try{if(!window.WMMicrosoftVoice?.setVoiceSelection)return false;window.WMMicrosoftVoice.setVoiceSelection(v);if(selectedVoice()!==v)return false}catch{return false}stop();stopPreview();return true}

 const paths={
  ready:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
  loading:'<path d="M12 3a9 9 0 1 1-9 9M12 3v4"/>',
  playing:'<path d="M9 5v14M15 5v14"/>',
  paused:'<path d="M8 5v14l11-7z"/>'
 };
 const zh=()=>!/^en/i.test(document.documentElement.lang||'zh-CN');
 const t=(a,b)=>zh()?a:b;
 const svg=state=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[state]+'</svg>';
 let player=null,active=null,lastUid=window.GoldyAccount?.state?.()?.uid||null;
 function speed(){
  try{const shared=window.WMGlobalSettings?.getReadingSpeed?.();const current=JSON.parse(localStorage.getItem(storageKey)||'{}').readingSpeed;const legacy=JSON.parse(localStorage.getItem('word-match-home-preview-v1')||'{}').voiceSpeed;const n=Number(shared??current??legacy??1);return Number.isFinite(n)&&n>=.5&&n<=1.5?n:1}catch{return 1}
 }
 function state(button,s){
  if(!button?.isConnected)return;
  button.dataset.voiceState=s;button.innerHTML=svg(s);
  const label=s==='ready'?(button.dataset.voiceScope==='summary'?t('仅朗读总结','Read summary only'):t('朗读完整内容','Read full content')):s==='loading'?t('停止加载','Stop loading'):s==='paused'?t('继续朗读','Resume reading'):t('暂停朗读','Pause reading');
  button.setAttribute('aria-label',label);button.setAttribute('title',label);button.setAttribute('aria-pressed',String(s!=='ready'));
 }
 function status(button,message){
  if(!button?.isConnected)return;
  let out=button.parentElement.querySelector(':scope > .mh-voice-status');
  if(!out&&message){out=document.createElement('span');out.className='mh-voice-status';out.setAttribute('role','status');const copy=button.previousElementSibling;((copy?.classList.contains('mh-copy-button')?copy:button)).before(out)}
  if(out){if(message)out.textContent=message;else out.remove()}
 }
 function clearConsentBar(){
  root.querySelectorAll('.mh-voice-consent').forEach(el=>el.remove());
 }
 function showOneTimeConsent(button,target,uid){
  clearConsentBar();
  const host=button.closest('h2,h3')||button.parentElement;
  if(!host)return;
  const bar=document.createElement('div');
  bar.className='mh-voice-consent';
  bar.setAttribute('role','region');
  bar.setAttribute('aria-label',t('私人语音首次授权','Private voice first-time consent'));
  bar.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 0;padding:8px 10px;border:1px solid var(--gh-border,#ddcbe9);border-radius:8px;background:var(--gh-soft,#faf4ff);font-size:12px;line-height:1.45;font-weight:400;width:100%;box-sizing:border-box;';
  const msg=document.createElement('span');
  msg.style.cssText='flex:1 1 180px;color:var(--gh-ink,#654280);';
  msg.textContent=t('首次朗读私人内容需经 Microsoft 语音合成，之后优先复用本机当前账号加密缓存，不重复授权。','First private reading uses Microsoft speech synthesis; future readings reuse encrypted local cache for your account with no repeated prompt.');
  const allow=document.createElement('button');
  allow.type='button';
  allow.className='mh-ai-btn mh-ai-btn-primary';
  allow.textContent=t('同意并朗读','Allow & read');
  const cancel=document.createElement('button');
  cancel.type='button';
  cancel.className='mh-ai-btn';
  cancel.textContent=t('取消','Cancel');
  allow.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();
   const cur=window.GoldyAccount?.state?.();
   if(!cur?.uid||cur.uid!==uid||!cur.emailVerified){clearConsentBar();status(button,t('账号状态已变更，请重新点击朗读。','Account changed. Please tap again.'));return;}
   window.GoldyPrivateVoice?.allowConsent?.(uid);
   clearConsentBar();
   void read(button,target);
  });
  cancel.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();
   clearConsentBar();
  });
  bar.append(msg,allow,cancel);
  host.after(bar);
 }
 function stop(){
  clearConsentBar();
  const old=active;active=null;
  if(player)player.stop();
  if(old)state(old.button,'ready');window.GoldyPrivateVoice?.reset?.();
 }
 function locale(text){
  const han=(text.match(/[\u3400-\u9fff]/g)||[]).length,latin=(text.match(/[a-z]/gi)||[]).length;
  return chosenLocale(han&&(zh()||han>=latin*.24)?'zh-CN':'en-GB');
 }
 function chunks(target){
  const result=[];
  const nodes=Array.from(target.querySelectorAll('h3,h4,p,thead tr,tbody tr,.gl-chain > span,.gl-chips > span,.gb-trend > div,.gb-role,.gb-three > div,.gl-head,.gb-combined .gb-two > div,.mh-hex-copy,.mh-relation-cards > div,.mh-relation-pair,.mh-formula'));
  for(const node of nodes){
   if(node.closest('.mh-ai-entry,.mh-voice-consent,[hidden],details:not([open])')||node.querySelector('a'))continue;
   if(nodes.some(parent=>parent!==node&&parent.contains(node)))continue;
   const clone=node.cloneNode(true);clone.querySelectorAll('button,svg,.mh-voice-status,.mh-voice-consent,[aria-hidden="true"]').forEach(x=>x.remove());
   const value=(node.matches('tr')?Array.from(clone.querySelectorAll('th,td')).map(x=>x.textContent.trim()).join('；'):clone.innerText||clone.textContent).replace(/\s+/g,' ').trim();if(!value)continue;
   const l=locale(value);
   // Stay below the existing cloud service's 1500-character request limit.
   const sentences=value.match(/[^。！？；.!?;]+[。！？；.!?;]*|[。！？；.!?;]+/g)||[value];
   for(const sentence of sentences)for(let i=0;i<sentence.length;i+=1100){
    const text=sentence.slice(i,i+1100).trim();if(!text)continue;
    const last=result[result.length-1];if(last&&last.locale===l&&last.text.length+text.length+1<=1200)last.text+=' '+text;else result.push({text,locale:l});
   }
  }
  return result;
 }
 function formatVoiceError(e){
  if(e?.code==='AUTH_REQUIRED')return t('登录失效，请重新登录','Sign in again');
  if(e?.status===429)return t('已达免费语音额度，请稍后重试','Free voice limit reached');
  if(e?.status===404||e?.status===503||e?.code==='PRIVATE_PROVIDER_REQUIRED')return t('私人情景语音暂不可用，请核验共享语音服务状态','Private narration unavailable');
  if(e?.name==='NotAllowedError')return t('再次点击继续朗读','Tap again to resume');
  return t('朗读失败，请重试','Reading failed. Retry.');
 }
 async function read(button,target){
  stopPreview();
  if(active?.button===button){
   if(player.state==='loading'){stop();return;}
   if(player.state==='playing'){player.pause();return;}
   if(player.state==='paused'){status(button,'');await player.resume();return;}
  }
  stop();status(button,'');
  const pieces=chunks(target);if(!pieces.length)return;
  if(!window.GoldyAudio){status(button,t('语音暂不可用','Voice unavailable'));return;}
  const selected=target.closest('[data-audio-privacy]')?.dataset.audioPrivacy;
  const privacy=selected==='public'?'public':'private'; // Explicit renderer metadata also governs context-free summaries.
  if(privacy==='private'){
   const user=window.GoldyAccount?.state?.();lastUid=user?.uid||null;
   if(!user?.uid||!user.emailVerified){status(button,t('请先登录并验证 Goldy Account 邮箱后朗读私人内容。','Sign in and verify your Goldy Account email to read private content.'));return;}
   // Explicit one-time consent per verified account; once granted, reused automatically without prompts.
   if(!window.GoldyPrivateVoice?.getAudio){status(button,formatVoiceError({code:'PRIVATE_PROVIDER_REQUIRED'}));return;}
   if(!window.GoldyPrivateVoice.hasConsent(user.uid)){
    showOneTimeConsent(button,target,user.uid);
    return;
   }
  }
  if(!player)player=new window.GoldyAudio({
   privateProvider:window.GoldyPrivateVoice?.getAudio,
   onState:s=>{if(!active)return;state(active.button,s);if(s==='ready'){active=null;window.GoldyPrivateVoice?.reset?.();}},
   onError:e=>{const btn=active?.button||button;status(btn,formatVoiceError(e));if(player.state==='ready'){state(btn,'ready');active=null;}}
  });
  player.onError=e=>{status(button,formatVoiceError(e));if(player.state==='ready'){state(button,'ready');active=null;}};
  active={button,target,privacy};state(button,'loading');
  player.unlock();
  try{await player.start(pieces,{privacy,rate:speed(),title:t('Goldy AI命理','Goldy AI Destiny')});}catch(e){if(active?.button===button){stop();status(button,formatVoiceError(e));}}
 }
 // Copy the displayed text only; keep order, paragraphs, table cells and inline citations.
 // Scope is the very same target assigned to the existing speaker.
 function copyText(target){
  const skip='button,svg,input,select,textarea,.mh-ai-entry,.mh-voice-consent,.mh-voice-status,[hidden],[aria-hidden="true"],details:not([open])';
  const block=/^(?:block|flex|grid|table|table-row|table-row-group|table-header-group|list-item)$/;
  function walk(node){
   if(node.nodeType===3)return (node.nodeValue||'').replace(/\s+/g,' ');
   if(node.nodeType!==1||node.matches(skip))return '';
   const style=getComputedStyle(node);if(style.display==='none'||style.visibility==='hidden')return '';
   if(node.matches('br'))return '\n';
   if(node.matches('tr'))return '\n'+Array.from(node.cells).map(cell=>walk(cell).trim().replace(/\n+/g,' ')).join(' | ')+'\n';
   const value=Array.from(node.childNodes,walk).join('');
   return block.test(style.display)||node.matches('.gl-chain > span,.gl-chips > span,.gb-legend > span')?'\n'+value+'\n':value;
  }
  return walk(target).split('\n').map(line=>line.replace(/[\t ]+/g,' ').trim()).filter(Boolean).join('\n');
 }
 const copyIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2"/></svg>';
 const copyDone='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
 const copyFailed='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
 function legacyCopy(text){
  const field=document.createElement('textarea'),focus=document.activeElement,selection=window.getSelection(),ranges=[];
  if(selection)for(let i=0;i<selection.rangeCount;i++)ranges.push(selection.getRangeAt(i).cloneRange());
  field.value=text;field.readOnly=true;field.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none';
  document.body.append(field);
  try{field.focus({preventScroll:true});field.select();field.setSelectionRange(0,text.length);return document.execCommand('copy')===true}
  catch{return false}
  finally{field.remove();focus?.focus?.({preventScroll:true});if(selection){selection.removeAllRanges();ranges.forEach(range=>selection.addRange(range))}}
 }
 async function copyContent(heading,target,button,scope){
  if(!target.isConnected||root.hidden)return;
  const body=copyText(target),text=scope==='full'?[copyText(heading),body].filter(Boolean).join('\n'):body;
  if(!text)return;
  let ok=false;
  try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);ok=true}else ok=legacyCopy(text)}
  catch{ok=legacyCopy(text)}
  if(!button.isConnected)return;
  button.innerHTML=ok?copyDone:copyFailed;
  const label=ok?t('已复制','Copied'):t('复制失败，请重试','Copy failed. Retry.');
  button.setAttribute('aria-label',label);button.title=label;
  clearTimeout(button.copyReset);button.copyReset=setTimeout(()=>{if(!button.isConnected)return;button.innerHTML=copyIcon;const original=scope==='summary'?t('仅复制总结','Copy summary only'):t('复制完整内容','Copy full content');button.setAttribute('aria-label',original);button.title=original},1200);
 }
 function install(heading,target,scope='full'){
  if(!heading||!target||heading.querySelector(':scope > .mh-voice-button'))return;
  heading.classList.add('mh-voice-heading');
  if(heading.closest('.mh-result-detail-page')){
   const copy=document.createElement('button');copy.type='button';copy.className='mh-copy-button';copy.innerHTML=copyIcon;
   const label=scope==='summary'?t('仅复制总结','Copy summary only'):t('复制完整内容','Copy full content');copy.setAttribute('aria-label',label);copy.title=label;heading.append(copy);
   copy.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();void copyContent(heading,target,copy,scope)});
  }
  const button=document.createElement('button');button.type='button';button.className='mh-voice-button';button.dataset.voiceScope=scope;heading.append(button);state(button,'ready');
  button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();void read(button,target);});
 }
 function enhance(){
  if(active&&(!active.button.isConnected||!active.target.isConnected||root.hidden))stop();
  if(root.hidden)return;
  const content=root.querySelector('.mh-result-detail')||root.querySelector('.mh-result-common');if(!content)return;
  const target=content.querySelector('.gb-reading-active')||content;
  const sections=target.querySelectorAll('.gb-card,.mh-classic,.mh-topic-reading,.mh-summary-line');if(!sections.length)return;
  // Top full-tab speaker
  install(content.closest('.mh-result')?.querySelector('h2'),target,'full');
  // Independent summary speaker on body/line top summaries (reads the exact same summary node).
  target.querySelectorAll('.gb-summary[data-gb-summary]').forEach(summaryEl=>{
   install(summaryEl.querySelector(':scope > h3'),summaryEl,'summary');
  });
 }

 // Render only in the actual Destiny My > Settings inline host.
 // Preview is always explicitly clicked; shell owns mount/unmount.
 const samples={zh:'你好，欢迎使用金耀智能。',en:'Hello, welcome to Goldy AI.'};
 function preview(btn,l,statusEl){
  if(previewButton===btn){if(previewPlayer?.state==='paused'){void previewPlayer.resume();return}stopPreview();return}
  stop();stopPreview();statusEl.textContent='';
  if(!window.WMMicrosoftVoice?.multilingualVoice||!window.GoldyAudio){statusEl.textContent=t('语音服务暂不可用，请稍后重试。','Voice service unavailable. Please try again.');return}
  const original=btn.dataset.previewLabel||btn.textContent,locale=chosenLocale(l==='zh'?'zh-CN':'en-GB');btn.dataset.previewLabel=original;
  const current=new window.GoldyAudio({onState:s=>{if(previewPlayer!==current)return;btn.textContent=s==='ready'?original:s==='paused'?t('继续试听','Resume preview'):t('停止试听','Stop preview');btn.setAttribute('aria-pressed',String(s!=='ready'));if(s==='ready')previewButton=null},onError:e=>{if(previewPlayer!==current)return;statusEl.textContent=formatVoiceError(e);if(current.state!=='paused'){btn.textContent=original;btn.setAttribute('aria-pressed','false');previewButton=null}}});
  previewPlayer=current;previewButton=btn;current.unlock();btn.textContent=t('停止试听','Stop preview');btn.setAttribute('aria-pressed','true');
  void current.start([{text:samples[l],locale}],{privacy:'public',rate:speed(),title:t('Goldy AI命理','Goldy AI Destiny')}).catch(e=>{if(previewPlayer===current){statusEl.textContent=formatVoiceError(e);stopPreview()}});
 }
 window.GoldyDestinyTone=Object.freeze({speed,stop:stopPreview,mount(host){
  if(previewButton&&!previewButton.isConnected)stopPreview();
  if(!host?.isConnected||!host.closest('#destinyAngelContent,#destiny-preferences')||host.querySelector('#destiny-voice-settings'))return false;
  const section=document.createElement('section');section.id='destiny-voice-settings';section.className='mkt-custom destiny-voice-settings';
  const heading=document.createElement('h3');heading.textContent=t('朗读音色','Reading voice');
  const select=document.createElement('select');select.id='destiny-reading-voice';select.setAttribute('aria-label',heading.textContent);
  const choices=[['',t('原有音色（默认）','Existing voice (default)')],...multilingualVoices.map(([id,z,e])=>[id,t(z+' · 中英双语',e+' · bilingual')]),...legacyVoices.map(([id,z,e])=>[id,t(z,e)])];
  for(const [id,label] of choices){const opt=document.createElement('option');opt.value=id;opt.textContent=label;select.append(opt)}select.value=selectedVoice();
  const note=document.createElement('p');note.className='destiny-voice-note';note.textContent=t('双语音色使用同一声音；原单语音色只在对应语言使用，另一语言沿用原自动配音。','Bilingual voices use one voice; original single-language voices use the original automatic voice for the other language.');
  const buttons=document.createElement('div');buttons.className='destiny-voice-previews';const statusEl=document.createElement('p');statusEl.className='destiny-voice-note';statusEl.setAttribute('role','status');
  for(const [l,z,e] of [['zh','试听中文','Preview Chinese'],['en','试听英文','Preview English']]){const btn=document.createElement('button');btn.type='button';btn.textContent=t(z,e);btn.setAttribute('aria-pressed','false');btn.addEventListener('click',()=>preview(btn,l,statusEl));buttons.append(btn)}
  select.addEventListener('change',()=>{if(!setVoice(select.value)){select.value=selectedVoice();statusEl.textContent=t('音色设置未保存，请重试。','Voice selection not saved. Retry.')}else statusEl.textContent=''});
  section.append(heading,select,note,buttons,statusEl);host.append(section);return true;
 }});
 window.addEventListener('storage',e=>{if(e.key!==voiceKey)return;stop();stopPreview();const select=document.getElementById('destiny-reading-voice');if(select)select.value=selectedVoice()});
 let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;enhance()})};
 const observer=new MutationObserver(schedule);observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 window.addEventListener('pagehide',()=>{stopPreview();stop()});
 window.addEventListener('wm-companions-change',stop);
 window.addEventListener('goldy:account-state',()=>{const uid=window.GoldyAccount?.state?.()?.uid||null;if(uid!==lastUid||!window.GoldyAccount?.state?.()?.emailVerified&&active?.privacy==='private'){stop();lastUid=uid;}window.GoldyPrivateVoice?.clear?.(uid);});
 window.addEventListener('storage',e=>{if(e.key===storageKey&&player?.audio&&!player.audio.paused)player.audio.playbackRate=speed()});
 enhance();
})();
