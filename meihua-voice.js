/* Meihua reading adapter: direct reuse of the existing Microsoft voice player. */
(()=>{
 'use strict';
 const root=document.getElementById('meihua-root');if(!root)return;
 const storageKey='goldy-global-learning-settings-v1';
 const paths={
  ready:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
  loading:'<path d="M12 3a9 9 0 1 1-9 9M12 3v4"/>',
  playing:'<path d="M9 5v14M15 5v14"/>',
  paused:'<path d="M8 5v14l11-7z"/>'
 };
 const zh=()=>!/^en/i.test(document.documentElement.lang||'zh-CN');
 const t=(a,b)=>zh()?a:b;
 const svg=state=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[state]+'</svg>';
 let player=null,active=null,consentedUid=null,lastUid=window.GoldyAccount?.state?.()?.uid||null;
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
  if(!out&&message){out=document.createElement('span');out.className='mh-voice-status';out.setAttribute('role','status');button.before(out)}
  if(out){if(message)out.textContent=message;else out.remove()}
 }
 function stop(){
  const old=active;active=null;
  if(player)player.stop();
  if(old)state(old.button,'ready');window.GoldyPrivateVoice?.reset?.();
 }
 function locale(text){
  const han=(text.match(/[\u3400-\u9fff]/g)||[]).length,latin=(text.match(/[a-z]/gi)||[]).length;
  return han&&(zh()||han>=latin*.24)?'zh-CN':'en-GB';
 }
 function chunks(target){
  const result=[];
  const nodes=Array.from(target.querySelectorAll('h3,h4,p,thead tr,tbody tr,.gl-chain > span,.gl-chips > span,.gb-trend > div,.gb-role,.gb-three > div,.gl-head,.gb-combined .gb-two > div,.mh-hex-copy,.mh-relation-cards > div,.mh-relation-pair,.mh-formula'));
  for(const node of nodes){
   if(node.closest('.mh-ai-entry,[hidden],details:not([open])')||node.querySelector('a'))continue;
   if(nodes.some(parent=>parent!==node&&parent.contains(node)))continue;
   const clone=node.cloneNode(true);clone.querySelectorAll('button,svg,.mh-voice-status,[aria-hidden="true"]').forEach(x=>x.remove());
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
 async function read(button,target){
  if(active?.button===button){
   if(player.state==='loading'){stop();return;}
   if(player.state==='playing'){player.pause();return;}
   if(player.state==='paused'){status(button,'');await player.resume();return;}
  }
  stop();status(button,'');
  const pieces=chunks(target);if(!pieces.length)return;
  if(!window.GoldyAudio){status(button,t('语音暂不可用','Voice unavailable'));return;}
  const selected=root.querySelector('.mh-result-card-row [aria-pressed=true]')?.dataset.mh;
  const privacy=['result-tab:hex','result-tab:principle','result-tab:story'].includes(selected)?'public':'private';
  if(privacy==='private'){
   const user=window.GoldyAccount?.state?.();lastUid=user?.uid||null;
   if(!user?.uid||!user.emailVerified){status(button,t('请先登录并验证 Goldy Account 邮箱后朗读私人内容。','Sign in and verify your Goldy Account email to read private content.'));return;}
   if(consentedUid!==user.uid&&!window.GoldyPrivateVoice?.hasConsent?.(user.uid)){
    if(!window.confirm(t('首次朗读需由 Microsoft 生成音频，之后优先使用本机为当前账号保存的加密音频，不重复合成。是否继续？','The first reading may use Microsoft speech synthesis. Subsequent readings reuse encrypted audio saved on this device for your account. Continue?')))return;
    window.GoldyPrivateVoice?.allowConsent?.(user.uid);
   }
   consentedUid=user.uid;
  }
  if(!player)player=new window.GoldyAudio({
   privateProvider:window.GoldyPrivateVoice?.getAudio,
   onState:s=>{if(!active)return;state(active.button,s);if(s==='ready'){active=null;window.GoldyPrivateVoice?.reset?.();}},
   onError:e=>{const btn=active?.button||button;status(btn,e.code==='AUTH_REQUIRED'?t('登录失效，请重新登录','Sign in again'):e.status===429?t('已达免费语音额度，请稍后重试','Free voice limit reached'):e.code==='PRIVATE_PROVIDER_REQUIRED'?t('私人情景语音暂不可用','Private narration unavailable'):e.name==='NotAllowedError'?t('再次点击继续朗读','Tap again to resume'):t('朗读失败，请重试','Reading failed. Retry.'));if(player.state==='ready'){state(btn,'ready');active=null;}}
  });
  // The callback below is updated per reading so that errors never affect an old button.
  player.onError=e=>{status(button,e.code==='AUTH_REQUIRED'?t('登录失效，请重新登录','Sign in again'):e.status===429?t('已达免费语音额度，请稍后重试','Free voice limit reached'):e.code==='PRIVATE_PROVIDER_REQUIRED'?t('私人情景语音暂不可用','Private narration unavailable'):e.name==='NotAllowedError'?t('再次点击继续朗读','Tap again to resume'):t('朗读失败，请重试','Reading failed. Retry.'));if(player.state==='ready'){state(button,'ready');active=null;}};
  active={button,target};state(button,'loading');
  // start() resets its own prior media; set active after its synchronous reset.
  player.unlock();
  await player.start(pieces,{privacy,rate:speed(),title:t('Goldy AI命理','Goldy AI Destiny')});
 }
 function install(heading,target,scope='full'){
  if(!heading||!target||heading.querySelector(':scope > .mh-voice-button'))return;
  heading.classList.add('mh-voice-heading');
  const button=document.createElement('button');button.type='button';button.className='mh-voice-button';button.dataset.voiceScope=scope;heading.append(button);state(button,'ready');
  button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();void read(button,target);});
 }
 function enhance(){
  if(active&&(!active.button.isConnected||!active.target.isConnected||root.hidden))stop();
  if(root.hidden)return;
  const content=root.querySelector('.mh-result-detail')||root.querySelector('.mh-result-common');if(!content)return;
  const target=content.querySelector('.gb-reading-active')||content;
  const sections=target.querySelectorAll('.gb-card,.mh-classic,.mh-topic-reading,.mh-summary-line');if(!sections.length)return;
  // Only the whole tab and the explicitly marked body/line summary get narrators.
  install(content.closest('.mh-result')?.querySelector('h2'),target);

 }
 let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;enhance()})};
 const observer=new MutationObserver(schedule);observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 // Visibility changes must not stop native audio; true navigation and explicit cancel still stop.
 window.addEventListener('pagehide',stop);
 window.addEventListener('wm-companions-change',stop);
 window.addEventListener('goldy:account-state',()=>{const uid=window.GoldyAccount?.state?.()?.uid||null;if(uid!==lastUid){stop();consentedUid=null;lastUid=uid;}window.GoldyPrivateVoice?.clear?.(uid);});
 window.addEventListener('storage',e=>{if(e.key===storageKey&&player?.audio&&!player.audio.paused)player.audio.playbackRate=speed()});
 enhance();
})();

