/* Goldy AI Destiny: Google AI (Gemini BYOK) project panel.
 * Keys & models are strictly isolated per Goldy Account UID so switching accounts never shares keys.
 * Reads strictly per-UID history store: goldy.destiny.meihua.history.v2:<uid> (guest uses sessionStorage). */
(function initDestinyAI(){
 'use strict';
 const KEY_PREFIX='goldy.destiny.gemini-api-key.v2:';
 const MODEL_PREFIX='goldy.destiny.gemini-model.v2:';
 const HISTORY_PREFIX='goldy.destiny.meihua.history.v2:';
 const DEFAULT_MODEL='gemini-2.5-flash';
 let lang='zh',mounted=false,loading=false,activeUid=null,reqSeq=0;
 const t=(z,e)=>lang==='zh'?z:e;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function currentUid(){const u=window.GoldyAccount?.state?.();return u?.uid?String(u.uid):null;}
 function keySlot(uid){return KEY_PREFIX+uid;}
 function modelSlot(uid){return MODEL_PREFIX+uid;}
 function readKey(uid){
  if(!uid){try{return sessionStorage.getItem(KEY_PREFIX+'guest')||'';}catch{return '';}}
  try{return localStorage.getItem(keySlot(uid))||'';}catch{return '';}
 }
 function saveKey(uid,v){
  const clean=String(v||'').trim();
  if(!uid){try{if(clean)sessionStorage.setItem(KEY_PREFIX+'guest',clean);else sessionStorage.removeItem(KEY_PREFIX+'guest');}catch{}return;}
  try{if(clean)localStorage.setItem(keySlot(uid),clean);else localStorage.removeItem(keySlot(uid));}catch{}
 }
 function readModel(uid){
  if(!uid){try{return sessionStorage.getItem(MODEL_PREFIX+'guest')||DEFAULT_MODEL;}catch{return DEFAULT_MODEL;}}
  try{return localStorage.getItem(modelSlot(uid))||DEFAULT_MODEL;}catch{return DEFAULT_MODEL;}
 }
 function saveModel(uid,v){
  if(!uid){try{sessionStorage.setItem(MODEL_PREFIX+'guest',v);}catch{}return;}
  try{localStorage.setItem(modelSlot(uid),v);}catch{}
 }
 function readHistory(uid){try{const raw=uid?localStorage.getItem(HISTORY_PREFIX+uid):sessionStorage.getItem(HISTORY_PREFIX+'guest');const a=JSON.parse(raw||'[]');return Array.isArray(a)?a:[];}catch{return [];}}
 function castOf(rec){
  if(rec?.result?.original)return rec.result;
  if(Array.isArray(rec?.values)&&window.GoldyMeihua?.cast){
   try{return window.GoldyMeihua.cast(rec.values,rec.algorithm||'numeric-v1');}catch{return null;}
  }
  return null;
 }
 function buildPrompt(rec,question){
  const parts=[t('你是一位精通《梅花易数》与《周易》传统象数的解读助手。请基于以下真实起卦数据与用户提问，区分传统象意与现实判断边界，给出清晰、克制、实用的情景解读。','You are an assistant grounded in traditional Meihua Yishu and I Ching symbolism. Based on the cast data and question below, provide a clear, balanced contextual reading distinguishing symbolism from real-world facts.')];
  const q=castOf(rec);
  if(q){
   parts.push(`\n【起卦信息】本卦：${q.original?.name||''}（第${q.original?.id||''}卦）｜互卦：${q.mutual?.name||''}｜变卦：${q.changed?.name||''}｜动爻：${q.line||''}（第${q.moving||''}爻）`);
   parts.push(`体用：体${window.GoldyMeihua?.trigrams?.[q.body]?.z||''}${window.GoldyMeihua?.trigrams?.[q.body]?.el||''} / 原用${window.GoldyMeihua?.trigrams?.[q.use]?.z||''}${window.GoldyMeihua?.trigrams?.[q.use]?.el||''}（${q.first||''} → ${q.last||''}）`);
   const lib=window.GoldyMeihuaLibrary?.[q.original?.id+':'+q.moving];
   if(lib){parts.push(`爻辞：${lib.original}\n小象：${lib.image}`);}
   if(rec?.scene?.description)parts.push(`原始情景：${rec.scene.description}`);
   if(rec?.topic)parts.push(`测算方向：${rec.topic}`);
  }
  if(question)parts.push(`\n【用户问题】\n${question}`);
  return parts.join('\n');
 }
 function render(){
  const root=document.getElementById('destiny-ai');if(!root)return;
  const uid=currentUid();
  activeUid=uid;
  const key=readKey(uid),model=readModel(uid),hist=readHistory(uid);
  const options=hist.slice(0,20).map((r,i)=>{
   const q=castOf(r);
   const orig=q?.original?.name||('#'+(i+1));
   const line=q?.line||'';
   const dt=r?.atLocal||r?.at||'';
   return `<option value="${i}">${esc(orig+(line?' '+line:'')+(dt?' · '+dt:''))}</option>`;
  }).join('');
  const scopeNote=uid
   ?t('密钥仅与当前 Goldy Account 独立绑定保存，切换账号不会共享或继承其他账号密钥。','Key is isolated to the current Goldy Account; switching accounts never shares or inherits another account’s key.')
   :t('当前未登录：密钥仅暂存于本次会话（sessionStorage），不会持久化或被其他登录账号继承。建议登录后独立保存。','Signed out: key is kept in this session only (sessionStorage) and will not be shared with any signed-in account.');
  root.innerHTML=`<div class="mh-ai-panel">
   <section class="mh-ai-card">
    <h2>${t('Google AI 智能解卦','Google AI Reading')}</h2>
    <p class="mh-ai-status">${esc(scopeNote)}</p>
   </section>
   <section class="mh-ai-card">
    <h3>${t('1. 连接设置','1. Connection settings')}</h3>
    <label class="mh-ai-status" for="dai-key">${t('Google AI Studio API Key','Google AI Studio API Key')}</label>
    <input id="dai-key" class="mh-ai-input" type="password" autocomplete="off" placeholder="AIza..." value="${esc(key)}">
    <div style="height:8px"></div>
    <label class="mh-ai-status" for="dai-model">${t('模型','Model')}</label>
    <select id="dai-model" class="mh-ai-select">
     <option value="gemini-2.5-flash" ${model==='gemini-2.5-flash'?'selected':''}>gemini-2.5-flash (${t('推荐·快速','Recommended · fast')})</option>
     <option value="gemini-2.5-pro" ${model==='gemini-2.5-pro'?'selected':''}>gemini-2.5-pro (${t('深度推理','Deep reasoning')})</option>
    </select>
    <div class="mh-ai-row" style="margin-top:8px">
     <button type="button" class="mh-ai-btn mh-ai-btn-primary" id="dai-save">${t('保存配置','Save settings')}</button>
     <button type="button" class="mh-ai-btn" id="dai-clear">${t('清除密钥','Clear key')}</button>
     <span class="mh-ai-status" id="dai-cfg-status">${key?(uid?t('已为当前账号保存密钥','Key saved for this account'):t('已暂存至当前会话','Saved for this session only')):t('尚未配置密钥','No key configured')}</span>
    </div>
   </section>
   <section class="mh-ai-card">
    <h3>${t('2. 选择起卦记录与提问','2. Pick a cast & ask')}</h3>
    <label class="mh-ai-status" for="dai-record">${t('附带起卦记录','Attach cast record')}${hist.length?` (${hist.length})`:''}</label>
    <select id="dai-record" class="mh-ai-select">
     <option value="">${hist.length?t('不附带记录（自由提问）','No cast attached (free question)'):t('暂无历史起卦记录','No saved casts yet')}</option>
     ${options}
    </select>
    <div style="height:8px"></div>
    <textarea id="dai-question" class="mh-ai-textarea" placeholder="${t('输入您想结合卦象深入探讨的具体情景或问题……','Enter your situation or question for Google AI...')}"></textarea>
    <div class="mh-ai-row" style="margin-top:8px">
     <button type="button" class="mh-ai-btn mh-ai-btn-primary" id="dai-send" ${loading?'disabled':''}>${t('发送给 Google AI 解卦','Ask Google AI')}</button>
     <span class="mh-ai-status" id="dai-run-status"></span>
    </div>
   </section>
   <section class="mh-ai-card" id="dai-out-card" hidden>
    <h3>${t('Google AI 回复','Google AI Response')}</h3>
    <div class="mh-ai-output" id="dai-output"></div>
   </section>
  </div>`;
  root.querySelector('#dai-save')?.addEventListener('click',()=>{
   const u=currentUid();
   saveKey(u,root.querySelector('#dai-key').value);
   saveModel(u,root.querySelector('#dai-model').value);
   root.querySelector('#dai-cfg-status').textContent=readKey(u)?(u?t('已为当前账号保存','Saved for this account'):t('已暂存至当前会话','Saved for this session only')):t('已清除密钥','Key cleared');
  });
  root.querySelector('#dai-clear')?.addEventListener('click',()=>{
   const u=currentUid();
   saveKey(u,'');root.querySelector('#dai-key').value='';
   root.querySelector('#dai-cfg-status').textContent=t('已清除密钥','Key cleared');
  });
  root.querySelector('#dai-send')?.addEventListener('click',async()=>{
   const u=currentUid();
   const k=root.querySelector('#dai-key').value.trim()||readKey(u);
   const mdl=root.querySelector('#dai-model').value||readModel(u);
   const statusEl=root.querySelector('#dai-run-status');
   const outCard=root.querySelector('#dai-out-card');
   const outEl=root.querySelector('#dai-output');
   const qText=root.querySelector('#dai-question').value.trim();
   const idxStr=root.querySelector('#dai-record').value;
   const rec=idxStr!==''?readHistory(u)[Number(idxStr)]:null;
   if(!k){statusEl.textContent=t('请先填写并保存 Google AI API Key。','Please enter and save your Google AI API Key first.');return;}
   if(!qText&&!rec){statusEl.textContent=t('请选择一条起卦记录或输入问题。','Select a cast record or enter a question.');return;}
   saveKey(u,k);saveModel(u,mdl);
   const mySeq=++reqSeq;
   const btn=root.querySelector('#dai-send');btn.disabled=true;loading=true;
   statusEl.textContent=t('正在请求 Google AI……','Contacting Google AI...');
   try{
    const url=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent?key=${encodeURIComponent(k)}`;
    const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:buildPrompt(rec,qText)}]}]})});
    const data=await res.json();
    if(mySeq!==reqSeq||currentUid()!==u)return;
    if(!res.ok)throw new Error(data?.error?.message||('HTTP '+res.status));
    const reply=data?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||'';
    outEl.textContent=reply||t('未返回有效文本内容。','No text returned.');
    outCard.hidden=false;statusEl.textContent=t('已完成解读','Completed');
   }catch(err){
    if(mySeq!==reqSeq||currentUid()!==u)return;
    statusEl.textContent=t('请求失败：','Request failed: ')+(err?.message||err);
   }finally{
    if(mySeq===reqSeq){loading=false;if(btn?.isConnected)btn.disabled=false;}
   }
  });
 }
 window.addEventListener('goldy:account-state',()=>{
  const nextUid=currentUid();
  if(nextUid!==activeUid){
   reqSeq++;loading=false;activeUid=nextUid;
   if(mounted)render();
  }
 });
 window.GoldyDestinyAI={
  setLanguage(v){lang=v==='en'?'en':'zh';if(mounted)render();},
  setActive(v){if(v){mounted=true;render();}}
 };
})();
