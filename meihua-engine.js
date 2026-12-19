window.GoldyMeihua=(function makeMeihua(){
 const trigrams=[null,{z:'乾',e:'Heaven',el:'金',a:[1,1,1]},{z:'兑',e:'Lake',el:'金',a:[1,1,0]},{z:'离',e:'Fire',el:'火',a:[1,0,1]},{z:'震',e:'Thunder',el:'木',a:[1,0,0]},{z:'巽',e:'Wind',el:'木',a:[0,1,1]},{z:'坎',e:'Water',el:'水',a:[0,1,0]},{z:'艮',e:'Mountain',el:'土',a:[0,0,1]},{z:'坤',e:'Earth',el:'土',a:[0,0,0]}];
 const names=[[],['乾为天','天泽履','天火同人','天雷无妄','天风姤','天水讼','天山遁','天地否'],['泽天夬','兑为泽','泽火革','泽雷随','泽风大过','泽水困','泽山咸','泽地萃'],['火天大有','火泽睽','离为火','火雷噬嗑','火风鼎','火水未济','火山旅','火地晋'],['雷天大壮','雷泽归妹','雷火丰','震为雷','雷风恒','雷水解','雷山小过','雷地豫'],['风天小畜','风泽中孚','风火家人','风雷益','巽为风','风水涣','风山渐','风地观'],['水天需','水泽节','水火既济','水雷屯','水风井','坎为水','水山蹇','水地比'],['山天大畜','山泽损','山火贲','山雷颐','山风蛊','山水蒙','艮为山','山地剥'],['地天泰','地泽临','地火明夷','地雷复','地风升','地水师','地山谦','坤为地']];
 const ids=[[],[1,10,13,25,44,6,33,12],[43,58,49,17,28,47,31,45],[14,38,30,21,50,64,56,35],[34,54,55,51,32,40,62,16],[9,61,37,42,57,59,53,20],[5,60,63,3,48,29,39,8],[26,41,22,27,18,4,52,23],[11,19,36,24,46,7,15,2]];
 const enNames=['','The Creative','The Receptive','Difficulty at the Beginning','Youthful Folly','Waiting','Conflict','The Army','Holding Together','Small Taming','Treading','Peace','Standstill','Fellowship','Great Possession','Modesty','Enthusiasm','Following','Work on the Decayed','Approach','Contemplation','Biting Through','Grace','Splitting Apart','Return','Innocence','Great Taming','Nourishment','Great Preponderance','The Abysmal','The Clinging','Influence','Duration','Retreat','Great Power','Progress','Darkening of the Light','The Family','Opposition','Obstruction','Deliverance','Decrease','Increase','Breakthrough','Coming to Meet','Gathering Together','Pushing Upward','Oppression','The Well','Revolution','The Cauldron','The Arousing','Keeping Still','Development','The Marrying Maiden','Abundance','The Wanderer','The Gentle','The Joyous','Dispersion','Limitation','Inner Truth','Small Preponderance','After Completion','Before Completion'];
 const identify=a=>trigrams.findIndex(t=>t&&t.a.join('')===a.join(''));
 const hex=(u,l)=>({u,l,id:ids[u][l-1],name:names[u][l-1],en:enNames[ids[u][l-1]],lines:[...trigrams[l].a,...trigrams[u].a]});
 const byLines=a=>hex(identify(a.slice(3)),identify(a.slice(0,3)));
 const remainder=(n,m)=>n%m||m;
 const generates={木:'火',火:'土',土:'金',金:'水',水:'木'}, controls={木:'土',土:'水',水:'火',火:'金',金:'木'};
 const relation=(a,b)=>a===b?'比和':generates[a]===b?'体生用':generates[b]===a?'用生体':controls[a]===b?'体克用':'用克体';
 const lineName=(n,y)=>n===1?(y?'初九':'初六'):n===6?(y?'上九':'上六'):(y?'九':'六')+'一二三四五六'[n-1];
 function cast(values,algorithm='numeric-v1'){
  const calendar=algorithm==='calendar-v1',object=algorithm==='object-v1';
  if(!Array.isArray(values)||(calendar?values.length!==4:![2,3].includes(values.length))||values.some(v=>!Number.isSafeInteger(v)||v<0||v>999999999))throw Error('Invalid numbers');
  const [a,b,c,h]=values;
  if(calendar&&(a<1||a>12||b<1||b>12||c<1||c>30||h<1||h>12))throw Error('Invalid calendar numbers');
  if(object&&(values.length!==3||a<1||a>8||b<1||b>8||c<1||c>12))throw Error('Invalid object numbers');
  const upper=calendar?a+b+c:a,lower=calendar?upper+h:values.length===3&&algorithm==='numeric-combined-v1'?b+c:b,move=calendar?lower:values.length===2?a+b:algorithm==='numeric-v1'?c:a+b+c;
  const u=remainder(upper,8),l=remainder(lower,8),moving=remainder(move,6),original=hex(u,l),x=original.lines,mutual=byLines(x.slice(1,4).concat(x.slice(2,5))),changed=byLines(x.map((v,i)=>i===moving-1?1-v:v));
  const body=moving<=3?u:l,use=moving<=3?l:u,changedUse=moving<=3?changed.l:changed.u;
  return {values,algorithm,formula:[upper,lower,move],u,l,moving,line:lineName(moving,x[moving-1]),original,mutual,changed,body,use,changedUse,first:relation(trigrams[body].el,trigrams[use].el),last:relation(trigrams[body].el,trigrams[changedUse].el)};
 }
 function timeNumbers(h,m,wanted){if(!Number.isInteger(h)||h<0||h>23||!Number.isInteger(m)||m<0||m>59)throw Error('Invalid time');if(wanted===2)return [h,m,h+m];if(wanted===3){const digits=(String(h).padStart(2,'0')+String(m).padStart(2,'0')).split('').map(Number).filter(n=>n!==0);if(digits.length!==3)throw Error('Three nonzero digits required');return digits;}throw Error('Invalid count');}
 function calendarNumbers(d){if(!(d instanceof Date)||!Number.isFinite(+d))throw Error('Invalid date');
 const p=new Intl.DateTimeFormat('en-u-ca-chinese',{year:'numeric',month:'numeric',day:'numeric',timeZone:'UTC'}).formatToParts(new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),12)));const get=k=>p.find(x=>x.type===k)?.value;const y=Number(get('relatedYear')),m=parseInt(get('month'),10),day=parseInt(get('day'),10);if(!y||!m||!day)throw Error('Lunar calendar unavailable');return [((y-4)%12+12)%12+1,m,day,Math.floor((d.getHours()+1)/2)%12+1];}
 // Traditional object/direction method; exact aliases only, ambiguous descriptions require confirmation.
 const objects=[
  [1,'天空、马、父亲、圆形物','Sky, horse, father, round object',['天','天空','马','一匹马','父亲','爸爸','老人','镜子','圆形物','sky','horse','father','mirror']],
  [2,'湖泽、羊、少女、开口容器','Lake, sheep, young woman, open vessel',['湖','湖泊','沼泽','羊','山羊','少女','杯子','lake','sheep','goat','cup']],
  [3,'火、太阳、灯光、电、花','Fire, sun, light, electricity, flower',['火','火焰','太阳','灯','灯光','电','闪电','花','龟','螃蟹','fire','sun','lamp','light','electricity','flower','turtle','crab']],
  [4,'雷、树木、竹、蛇','Thunder, tree, bamboo, snake',['雷','雷声','树','树木','大树','竹','竹子','蛇','龙','乐器','thunder','tree','bamboo','snake','dragon']],
  [5,'风、鸟、鸡、羽毛','Wind, bird, chicken, feather',['风','鸟','小鸟','鸡','公鸡','母鸡','羽毛','扇子','wind','bird','chicken','feather','fan']],
  [6,'水、雨、雪、鱼、月亮','Water, rain, snow, fish, moon',['水','雨','下雨','雪','鱼','小鱼','月亮','猪','water','rain','snow','fish','moon','pig']],
  [7,'山、狗、门、石头','Mountain, dog, door, stone',['山','大山','狗','小狗','门','门口','石头','老虎','老鼠','mountain','dog','door','stone','tiger','mouse']],
  [8,'大地、牛、母亲、布、米','Earth, cow, mother, cloth, rice',['地','大地','牛','母亲','妈妈','布','布料','米','大米','书','汽车','车','earth','cow','mother','cloth','rice','book','car','vehicle']]
 ];
 const directions={E:[4,'东','East'],S:[3,'南','South'],W:[2,'西','West'],N:[6,'北','North'],SE:[5,'东南','Southeast'],NE:[7,'东北','Northeast'],SW:[8,'西南','Southwest'],NW:[1,'西北','Northwest']};
 function resolveObject(value){const v=String(value).normalize('NFKC').trim().toLowerCase();return objects.find(x=>x[3].includes(v))?.[0]||null;}
 function objectNumbers(upper,direction,d){if(!Number.isInteger(upper)||upper<1||upper>8||!Object.hasOwn(directions,direction)||!(d instanceof Date)||!Number.isFinite(+d))throw Error('Invalid object cast');return [upper,directions[direction][0],Math.floor((d.getHours()+1)/2)%12+1];}
 const all=[];for(let u=1;u<=8;u++)for(let l=1;l<=8;l++)all.push(hex(u,l));all.sort((a,b)=>a.id-b.id);
 return {trigrams,cast,timeNumbers,calendarNumbers,objectNumbers,resolveObject,objects,directions,all,hex,relation};
})();
