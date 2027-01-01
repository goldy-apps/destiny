/* Local number-entry grammar for the existing Meihua numeric-v1 engine.
   Accept bare two/three integers or an explicit casting request; never scan
   incidental dates, times, ages or telephone numbers from arbitrary prose. */
(()=>{'use strict';
const digits={'零':0,'〇':0,'一':1,'二':2,'两':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
const units={'十':10,'百':100,'千':1000};
function small(part){
 if(!part||part.length>16)return null;
 if(!/[十百千]/.test(part)){
  if(![...part].every(c=>Object.hasOwn(digits,c)))return null;
  return Number([...part].map(c=>digits[c]).join(''));
 }
 let total=0,pending=null,lastUnit=10000,zero=false;
 for(let i=0;i<part.length;i++){const c=part[i];
  if(Object.hasOwn(digits,c)){
   if(digits[c]===0){if(pending!==null||zero||i===0||i===part.length-1)return null;zero=true;continue}
   if(pending!==null)return null;pending=digits[c];continue;
  }
  const unit=units[c];if(!unit||unit>=lastUnit)return null;
  if(pending===null){if(i!==0||unit!==10)return null;pending=1}
  if(zero&&unit>=lastUnit/10)return null;
  total+=pending*unit;pending=null;lastUnit=unit;zero=false;
 }
 // e.g. 一百二 is colloquially ambiguous (120 or 102); ask instead.
 if(pending!==null&&lastUnit>10&&!zero)return null;
 return total+(pending??0);
}
function value(token){
 if(/^\d{1,9}$/.test(token))return Number(token);
 if(!/^[零〇一二两三四五六七八九十百千万亿]+$/.test(token))return null;
 if(!/[十百千万亿]/.test(token))return token.length<=9?Number([...token].map(c=>digits[c]).join('')):null;
 let rest=token,total=0;
 for(const [marker,multiply] of [['亿',100000000],['万',10000]]){
  if(!rest.includes(marker))continue;
  const pair=rest.split(marker);if(pair.length!==2||!pair[0])return null;
  const leading=pair[0].replace(/^[零〇]/,'');
  const n=small(leading);if(n===null||n<=0||n>=10000)return null;
  total+=n*multiply;rest=pair[1];
 }
 if(rest){const hasZero=/^[零〇]/.test(rest);const n=small(rest.replace(/^[零〇]/,''));if(n===null||total&&n<10&&!hasZero)return null;total+=n}
 return Number.isSafeInteger(total)&&total>=0&&total<=999999999?total:null;
}
const cue=/^(?:(?:你好[，,。！! ]*)?(?:我(?:给你|现在|想|来)?|请(?:你)?|帮我|给我|你(?:帮我)?)?\s*(?:用|以)?\s*(?:报数(?:起卦)?|报(?:三个|两个)?数(?:字)?|数字(?:是|为)?|起卦(?:数字|数值)?|(?:梅花易数|梅花)?报数起卦|梅花易数起卦)|(?:please\s+)?(?:cast(?:\s+(?:using|with|the numbers))?|(?:my\s+)?numbers?\b))/i;
const token=/^(?:\d+|[零〇一二两三四五六七八九十百千万亿]+)/u;
const separator=/^(?:[\s,，、;；]+|和|与|及|and\b)/iu;
const questionCue=/^(?:(?:我(?:想|要)|想|请|请你|帮我|麻烦你)?(?:问|看看|看一下|测|解读|分析|了解)|问题|具体情景|what\b|who\b|why\b|how\b|will\b|is\b|can\b|about\b|question\b)/iu;
// Explicitly specified new casts override an earlier thread-linked cast.
// Never infer a cast merely from an incidental time, date or number.
const lineValue={'初':1,'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'上':6};
function lineNumber(v){return lineValue[v]??(Number(v)>=1&&Number(v)<=6?Number(v):null)}
function namedCast(s,E){
 if(!E?.all||typeof E.cast!=='function')return null;
 const normalized=s.replace(/上挂/g,'上卦').replace(/下挂/g,'下卦').replace(/起挂/g,'起卦').replace(/摇动/g,'爻动').replace(/动摇/g,'动爻');
 const n='[0-9零〇一二两三四五六七八九十百千万亿]{1,16}';
 const name=E.all.map(h=>h.name).sort((a,b)=>b.length-a.length);
 const combined=new RegExp('(?:本卦[：:\\s]*)?('+name.join('|')+')(?:卦)?[、，,：:\\s]*(初[九六]|[九六][二三四五]|上[九六]|(?:第)?[一二三四五六1-6初上]爻(?:动)?)','u');
 const exact=combined.exec(normalized);
 const bothLabels=/上卦|下卦/.test(normalized);
 const vals=label=>{
   const a=[...normalized.matchAll(new RegExp('('+n+')\\s*'+label,'gu'))].map(m=>value(m[1]));
   const b=[...normalized.matchAll(new RegExp(label+'\\s*(?:是|为|数|[:：])\\s*('+n+')','gu'))].map(m=>value(m[1]));
   return [...a,...b]
 };
 const upper=vals('上卦'),lower=vals('下卦');
 const movePatterns=[
 /(?:动爻|变爻)\s*(?:是|为|第|[:：])?\s*(初[九六]|[九六][二三四五]|上[九六]|[初上一二三四五六1-6])(?:爻)?/gu,
 /(?:第)?(初[九六]|[九六][二三四五]|上[九六]|[初上一二三四五六1-6])(?:爻)?\s*(?:动|变)/gu
 ];
 function lineInfo(x){
  if(/^(?:初[九六]|[九六][二三四五]|上[九六])$/.test(x)){
   return {position:lineValue[x[0]==='初'||x[0]==='上'?x[0]:x[1]],tag:x};
  }
  return {position:lineNumber(x.replace(/^第/,'').replace(/爻(?:动)?$/,''))};
 }
 const moves=movePatterns.flatMap(re=>[...normalized.matchAll(re)].map(m=>lineInfo(m[1])));
 if(exact)moves.push(lineInfo(exact[2]));
 const explicitLabels=upper.length||lower.length||(/起卦|报数|本卦/.test(normalized)&&bothLabels);
 if(!explicitLabels&&!exact){
   if(name.some(h=>normalized.includes(h))&&/新卦|重新起卦|本卦是|本卦为|本卦[:：]|用.{0,10}(?:起卦|来测)/.test(normalized))return {kind:'clarify'};
   if(/\d{3,}[^。！？?]{0,24}(?:上卦|下卦|爻动)/.test(normalized))return {kind:'clarify'};
   return null;
 }
 if(!explicitLabels&&exact&&/例如|比如|引用|前面|刚才|上次|为什么|什么意思|区别|对比|比较/.test(normalized)&&!/重新起卦|新卦|再起卦|用.{0,20}来测/.test(normalized))return null;
 if(moves.length===0||moves.some(m=>!m.position)||new Set(moves.map(m=>m.position)).size!==1)return {kind:'clarify'};
 const position=moves[0].position;
 let a,b;
 if(explicitLabels){
   if(upper.length!==1||lower.length!==1||[...upper,...lower].some(x=>x===null))return {kind:'clarify'};
   [a]=upper;[b]=lower;
 }else{
   const chosen=E.all.find(h=>h.name===exact[1]);if(!chosen)return {kind:'clarify'};
   a=chosen.u;b=chosen.l;
 }
 let values=[a,b,position];
 if(!explicitLabels){
   const tokenSeq='('+n+'(?:(?:\\s*[、,和与及]\\s*|\\s+)'+n+'){1,2})';
   const sequence=new RegExp('(?:^|报数|起卦数字[:：]?)\\s*'+tokenSeq,'u').exec(normalized);
   if(sequence){const reported=basic(sequence[1]);if(reported.kind!=='cast')return {kind:'clarify'};values=reported.values}
 }
 const q=E.cast(values,'numeric-v1');
 if(q.moving!==position)return {kind:'clarify'};
 if((exact&&q.original.name!==exact[1])||moves.some(m=>m.tag&&m.tag!==q.line))return {kind:'clarify'};
 if(explicitLabels){
   const declaredNames=[...new Set(name.filter(h=>normalized.includes(h)))];
   if(declaredNames.length===1&&declaredNames[0]!==q.original.name)return {kind:'clarify'};
 }
 return {kind:'cast',values,question:s,explicit:true,namedOnly:!explicitLabels&&values[0]===a&&values[1]===b&&!/\d+[、,和与及 ]+\d+/.test(normalized)&&!/新卦|重新起卦|再起卦|用.{0,20}来测/.test(normalized)};
}
function parse(input,E){
 const s=String(input??'').normalize('NFKC').trim();
 if(/别起卦|不用起卦|不要.*起卦|不重新|别重起|沿用原卦|不再起卦/.test(s))return {kind:'none'};
 if(/^\d{4}[ ,、]+\d{1,2}[ ,、]+\d{1,2}$/.test(s))return {kind:'clarify'};
 const named=namedCast(s,E);if(named)return named;
 const m=/([0-9零〇一二两三四五六七八九十百千万亿]{1,16}(?:(?:\s*[、,和与及]\s*|\s+)[0-9零〇一二两三四五六七八九十百千万亿]{1,16}){1,2})\s*(?:来测|测一下|起卦|来起卦|帮我测|算一下|来算|测一测)[。!?,\s]*(.*)$/u.exec(s);
 if(m){
   const head=s.slice(0,m.index).trim();
   if(/[\d年月日岁:.+\/-]$/.test(head)||/(?:不要用?|别用?|不用|不是用|不想用)$/.test(head))return {kind:'none'};
   if(/[0-9零一二三四五六七八九十][,、和与及 ]+$/.test(head))return {kind:'clarify'};
   const r=basic(m[1]);
   if(r.kind==='cast')r.question=[head.replace(/(?:请)?(?:帮我|给我)?(?:报数|用|以)?$/,'').replace(/[,。\s]+$/,''),m[2]].filter(Boolean).join(' ');
   return r;
 }
 const embedded=/^(.*?)\b(?:cast|numbers)\s*[:：]?\s*(.+)$/i.exec(s)||/^(.*?)(?:报数|起卦数字)\s*[:：]?\s*(.+)$/u.exec(s);
 if(embedded&&embedded[1]&&!/不要|不用|不是|别/.test(embedded[1])){
  const r=basic(embedded[2]);
  if(r.kind==='cast'){r.question=[embedded[1].trim(),r.question].filter(Boolean).join(' ');return r}
  return {kind:'clarify'};
 }
 if(/^(?:\d{3,}|[零〇一二两三四五六七八九]{3,})\s*(?:起卦|起挂|来测|测一下)[。！!？?]*$/.test(s))return {kind:'clarify'};
 return basic(s);
}
function basic(input){
 let s=String(input??'').normalize('NFKC').trim();if(!s)return {kind:'none'};
 const prefix=cue.exec(s),explicit=!!prefix;
 if(prefix)s=s.slice(prefix[0].length).replace(/^[\s:：,，、。]+/u,'');
 if(!s)return explicit?{kind:'clarify'}:{kind:'none'};
 const tokens=[];let raw=s,question='';
 while(raw){
  const m=token.exec(raw);if(!m)break;tokens.push(m[0]);raw=raw.slice(m[0].length);
  if(!raw)break;
  const sep=separator.exec(raw);if(!sep)break;
  raw=raw.slice(sep[0].length);
  while((raw.startsWith('和')||raw.startsWith('与')||raw.startsWith('及'))&&raw.length>1)raw=raw.slice(1).trimStart();raw=raw.replace(/^and\b\s*/i,'');
 }
 raw=raw.trim();
 const tail=raw.replace(/^[\s。.!！?？;；,，、]+/u,'');
 if(tail){
  const suffix=/^(?:请)?(?:帮我|麻烦你)?(?:起卦(?:并?解卦)?|解卦|解读|告诉我卦象(?:并?解卦)?)[。！!？?\s]*$/.test(tail)||/^please cast[.!\s]*$/i.test(tail);
  if(suffix){/* clear cast request */ }
  else if(questionCue.test(tail)&&tokens.length>=2){question=tail;}
  else return explicit?{kind:'clarify'}:{kind:'none'};
 }
 if(!tokens.length)return explicit?{kind:'clarify'}:{kind:'none'};
 if(tokens.length!==2&&tokens.length!==3)return (explicit||!tail)?{kind:'clarify'}:{kind:'none'};
 const values=tokens.map(value);
 if(values.some(n=>n===null||!Number.isSafeInteger(n)||n<0||n>999999999))return {kind:'clarify'};
 return {kind:'cast',values,question};
}
window.GoldyDestinyNumberInput=Object.freeze({parse});
})();
