import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,validate,place,step,encode,decode,TYPES} from '../src/world.js';
import {constructionPhase} from '../src/construction.js';

function testWorld(){
 const w=createWorld(1426),x=20,z=20;
 const stone=w.tiles[z*48+x];
 stone.rock=true;stone.forest=false;stone.deposit=200;
 for(const [dx,dz] of [[0,-1],[1,0],[0,1],[-1,0]]){
   const tile=w.tiles[(z+dz)*48+x+dx];tile.land=true;tile.forest=false;tile.rock=false;
 }
 return {w,x,z,stone};
}
test('stone remains inexhaustible and quarry workers physically haul it',()=>{
 const {w,x,z,stone}=testWorld();
 assert.equal(validate(w,'quarry',x,z+1),'');
 assert.equal(place(w,'quarry',x,z+1),'');
 const b=w.buildings.at(-1);
 assert.deepEqual(TYPES.quarry.size,[1,1]);
 assert.equal(b.rotation,0);
 b.complete=true;b.progress=TYPES.quarry.work;w.revision++;
 const citizen=w.citizens[0];
 citizen.route=[];citizen.task={kind:'produce',building:b.id,remaining:1,tile:z*48+x};
 const depositBefore=stone.deposit;
 step(w);
 assert.equal(stone.deposit,depositBefore,'mining must never shrink the resource');
 assert.equal(citizen.carry?.resource,'stone','miner should carry extracted material to storage');
 assert.equal(citizen.carry?.qty,5);
 assert.equal(b.inv.stone,0,'quarry should not store output internally');
});
test('four adjacent mines are independently orientable on one deposit',()=>{
 const {w,x,z}=testWorld();
 const sites=[[x,z-1,2],[x+1,z,1],[x,z+1,0],[x-1,z,3]];
 for(const [a,b,rotation] of sites){
   assert.equal(place(w,'quarry',a,b),'');
   assert.equal(w.buildings.at(-1).rotation,rotation);
 }
 const saved=decode(encode(w));
 const mines=saved.buildings.filter(b=>b.type==='quarry');
 assert.equal(mines.length,4);
 mines[0].progress=20;mines[1].progress=60;
 assert.notEqual(constructionPhase(mines[0].type,TYPES.quarry,mines[0].progress).index,
   constructionPhase(mines[1].type,TYPES.quarry,mines[1].progress).index);
});
test('quarry placement requires an immediately adjacent stone tile',()=>{
 const {w}=testWorld();
 assert.match(validate(w,'quarry',23,20),/touch a stone deposit/);
});
