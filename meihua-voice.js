/* Meihua reading adapter: direct reuse of the existing Microsoft voice player. */
(()=>{
 'use strict';
 const root=document.getElementById('meihua-root');if(!root)return;
 const storageKey='goldy-global-learning-settings-v1';
 const paths={
  ready:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
  loading:'<path d="M12 3a9 9 0 1 1-9 9M12 3v4"/>',
  playing:'<rect x="7" y="7" width="10" height="10" rx="1.5"/>'
 };
 const zh=()=>!/^en/i.test(document.documentElement.lang||'zh-CN');
 const t=(a,b)=>zh()?a:b;
 const svg=state=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[state]+'</svg>';
 let player=null,active=null;
 function speed(){
  try{const shared=window.WMGlobalSettings?.getReadingSpeed?.();const current=JSON.parse(localStorage.getItem(storageKey)||'{}').readingSpeed;const legacy=JSON.parse(localStorage.getItem('word-match-home-preview-v1')||'{}').voiceSpeed;const n=Number(shared??current??legacy??1);return Number.isFinite(n)&&n>=.5&&n<=1.5?n:1}catch{return 1}
 }
 function state(button,s){
  if(!button?.isConnected)return;
  button.dataset.voiceState=s;button.innerHTML=svg(s);
  const label=s==='ready'?(button.dataset.voiceScope==='summary'?t('仅朗读总结','Read summary only'):t('朗读完整内容','Read full content')):s==='loading'?t('停止加载','Stop loading'):t('停止朗读','Stop reading');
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
  if(player){player.stop();player.cancelPageWarm?.();}
  if(old)state(old.button,'ready');
 }
 function locale(text){
  const han=(text.match(/[\u3400-\u9fff]/g)||[]).length,latin=(text.match(/[a-z]/gi)||[]).length;
  return han&&(zh()||han>=latin*.24)?'zh-CN':'en-GB';
 }
 function chunks(target){
  const result=[];
  const nodes=Array.from(target.querySelectorAll('h3,h4,p,thead tr,tbody tr,.gl-chain > span,.gl-chips > span,.gb-trend > div,.gb-role,.gb-three > div,.gl-head,.gb-combined .gb-two > div'));
  for(const node of nodes){
   if(node.closest('.mh-ai-entry,[hidden],details:not([open])')||node.querySelector('a'))continue;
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
  if(active?.button===button){stop();return;}
  stop();status(button,'');
  const pieces=chunks(target);if(!pieces.length)return;
  if(!window.WMMicrosoftVoice){status(button,t('语音暂不可用','Voice unavailable'));return;}
  if(!player){const audio=new Audio();audio.playsInline=true;audio.setAttribute('playsinline','');audio.preload='none';player=new window.WMMicrosoftVoice(audio);}
  const session={button,target};active=session;state(button,'loading');
  try{
   for(const p of pieces){
    if(active!==session||!button.isConnected||root.hidden)return;
    await player.play(p.text,p.locale,speed(),()=>{if(active===session)state(button,'playing')});
   }
  }catch(error){
   if(active===session&&error?.name!=='AbortError')status(button,t('朗读失败，请重试','Reading failed. Retry.'));
  }finally{if(active===session){active=null;state(button,'ready')}}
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
  const summary=target.querySelector('[data-gb-summary]');if(summary)install(summary.querySelector('h3'),summary,'summary');
 }
 let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;enhance()})};
 const observer=new MutationObserver(schedule);observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop);
 window.addEventListener('wm-companions-change',stop);
 window.addEventListener('storage',e=>{if(e.key===storageKey&&player?.audio&&!player.audio.paused)player.audio.playbackRate=speed()});
 enhance();
})();

