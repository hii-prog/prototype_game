import {test} from 'node:test';
import assert from 'node:assert/strict';
import {levels,rankOf,contacts} from '../scripts/rules.js';

const blob=(r,player=false)=>({x:0,z:0,radius:r,effectiveRadius:r,alive:true,isPlayer:player,pullTimer:0,invulnTimer:0});
const eat=(_,victim)=>{victim.alive=false};
for(const enemies of [1,2,3]){
  test('one grace timer for '+enemies+' rivals',()=>{
    const p=blob(1,true);
    const all=[p,...Array.from({length:enemies},()=>blob(2))];
    for(let n=0;n<25;n++)contacts(all,1/60,true,1.28,.42,eat);
    assert.equal(p.alive,true);
    contacts(all,1/60,true,1.28,.42,eat);
    assert.equal(p.alive,false);
  });
}
test('grace, respawn shield, escape and assist',()=>{
  const p=blob(1,true),c=blob(2),all=[p,c];
  contacts(all,1,false,1.28,.42,eat);
  assert.equal(p.pullTimer,0);
  p.invulnTimer=1;
  contacts(all,1,true,1.28,.42,eat);
  assert.equal(p.pullTimer,0);
  p.invulnTimer=0;
  contacts(all,.5,true,1.28,.65,eat);
  assert.equal(p.alive,true);
  c.x=10;
  contacts(all,.25,true,1.28,.65,eat);
  assert.equal(p.pullTimer,0);
});
test('defeated slime cannot eat within same tick',()=>{
  const p=blob(3,true),enemy=blob(5),prey=blob(1);
  enemy.x=-2;prey.x=2;
  contacts([p,enemy,prey],.43,true,1.28,.42,eat);
  assert.equal(p.alive,false);
  assert.equal(prey.alive,true);
});
test('equal sizes share rank regardless of temporary inflation',()=>{
  const all=[blob(3),blob(3),blob(2)];
  all[1].effectiveRadius=4;
  assert.deepEqual(all.map(x=>rankOf(x,all)),[0,0,2]);
});
test('easy mirrors original suction and harder levels have smaller reach',()=>{
  assert.deepEqual(levels.Easy,{reach:1,magnet:1.85,capture:1.25,duration:6});
  for(const key of Object.keys(levels.Easy)){
    assert.ok(levels.Easy[key]>levels.Normal[key] && levels.Normal[key]>levels.Hard[key]);
  }
});
test('slimes on different elevation tiers do not contact across floors',()=>{
  const upper=blob(1,true),lower=blob(2);
  upper.y=2.8;lower.y=0;
  for(let n=0;n<30;n++)contacts([upper,lower],1/60,true,1.28,.42,eat);
  assert.equal(upper.alive,true);
  assert.equal(upper.pullTimer,0);
  lower.y=2.4;
  for(let n=0;n<26;n++)contacts([upper,lower],1/60,true,1.28,.42,eat);
  assert.equal(upper.alive,false);
});
