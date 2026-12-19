const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const scope={window:{},Date,Intl};vm.createContext(scope);vm.runInContext(fs.readFileSync(__dirname+'/meihua-engine.js','utf8'),scope);const E=scope.window.GoldyMeihua;
const json=x=>JSON.parse(JSON.stringify(x));
for(let h=0;h<24;h++)for(let u=1;u<=8;u++)for(const [dir,d] of Object.entries(E.directions)){
 const date=new Date(2026,11,19,h,51),v=E.objectNumbers(u,dir,date),q=E.cast(v,'object-v1');
 assert.deepEqual(json(v),[u,d[0],Math.floor((h+1)/2)%12+1]);assert.equal(q.u,u);assert.equal(q.l,d[0]);assert.equal(q.moving,(v[0]+v[1]+v[2])%6||6);
 assert.equal(q.original.lines.filter((x,i)=>x!==q.changed.lines[i]).length,1);
}
assert.equal(E.resolveObject('马'),1);assert.equal(E.resolveObject('Horse'),1);assert.equal(E.resolveObject('陌生物品'),null);assert.equal(E.resolveObject('猫狗'),null);
assert.throws(()=>E.cast([1,9,3],'object-v1'));assert.throws(()=>E.objectNumbers(1,'constructor',new Date()));
assert.equal(E.cast([8,5,1],'numeric-v1').moving,1);assert.equal(E.cast([8,5,1],'numeric-sum-v1').moving,2);assert.equal(E.cast([8,5,1],'numeric-combined-v1').l,6);assert.equal(E.cast([8,51]).moving,5);
console.log('1536 object combinations, numeric settings, unknown object and input validation passed');
