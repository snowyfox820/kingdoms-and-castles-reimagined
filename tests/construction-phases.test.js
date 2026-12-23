import test from 'node:test';
import assert from 'node:assert/strict';
import {constructionState,phasesFor} from '../src/construction.js';
import {createWorld,place,validate,quarryFacing,step,conservation} from '../src/world.js';

test('construction is divided into physical material gates',()=>{
 const building={type:'quarry',complete:false,progress:0,delivered:{wood:0}};
 let state=constructionState(building);
 assert.equal(state.name,'Prepare excavation');
 assert.equal(state.ready,true);
 building.progress=Math.ceil(60*.12);
 state=constructionState(building);
 assert.equal(state.name,'Build temporary scaffolding');
 assert.equal(state.ready,false);
 assert(state.missing.wood>0);
 building.delivered.wood=14;
 assert.equal(constructionState(building).ready,true);
 assert.equal(phasesFor('quarry').length,6);
});
test('every phase has monotonically increasing material requirements',()=>{
 for(const kind of ['hovel','house','manor','farm','orchard','forester','quarry','granary','windmill','road']){
  let last={};
  for(const p of phasesFor(kind)){
   const b={type:kind,complete:false,progress:0,delivered:{}};
   // Locate an actual progress tick in this phase.
   const work=Math.max(1,(awaitWork(kind)));
   b.progress=Math.max(0,Math.ceil(work*(phasesFor(kind).indexOf(p)?phasesFor(kind)[phasesFor(kind).indexOf(p)-1].end:0)));
   const r=constructionState(b).required;
   for(const [k,n] of Object.entries(r)){assert(n>=(last[k]||0));last[k]=n;}
  }
 }
});
function awaitWork(type){const table={quarry:60,road:0,farm:40};return table[type]||60;}
test('new quarry requires immediately adjacent permanent stone',()=>{
 const w=createWorld(1426);
 const candidates=[];
 for(const rock of w.tiles.filter(t=>t.rock&&t.tone>.5))
  for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
   const x=rock.x-dx,z=rock.z-dz;
   if(!validate(w,'quarry',x,z))candidates.push({x,z,rock});
  }
 assert(candidates.length>0,'No placeable quarry found for the seed');
 const {x,z,rock}=candidates[0];
 const direction=quarryFacing(w,x,z);
 assert(direction?.tile.rock);
 assert.equal(place(w,'quarry',x,z),'');
 const b=w.buildings.at(-1);
 assert.equal(b.stoneTile,direction.tile.z*48+direction.tile.x);
 assert.equal(b.rotation,direction.rotation);
 const initial=rock.deposit;
 for(let i=0;i<6000;i++)step(w);
 assert.equal(rock.deposit,initial,'stone must not deplete');
 assert(Object.values(conservation(w)).every(n=>Math.abs(n)<1e-6));
});


test('roads upgrade in place and still connect to pathfinding',()=>{
 const w=createWorld();
 assert.equal(place(w,'road',20,20),'');
 for(let i=0;i<700;i++)step(w);
 assert.equal(w.buildings.filter(b=>b.x===20&&b.z===20).length,1);
 assert.equal(place(w,'gravel_road',20,20),'');
 assert.equal(w.buildings.filter(b=>b.x===20&&b.z===20).length,1);
 assert.equal(w.buildings.find(b=>b.x===20&&b.z===20)?.type,'gravel_road');
 for(let i=0;i<1200;i++)step(w);
 assert.equal(place(w,'stone_road',20,20),'');
 assert.equal(w.buildings.filter(b=>b.x===20&&b.z===20).length,1);
 assert.equal(w.buildings.find(b=>b.x===20&&b.z===20)?.type,'stone_road');
 assert(Object.values(conservation(w)).every(n=>Math.abs(n)<1e-6));
});
test('construction does not advance without arriving builders',()=>{
 const w=createWorld();
 assert.equal(place(w,'hovel',20,20),'');
 const site=w.buildings.at(-1),citizens=w.citizens;
 w.citizens=[];
 for(let i=0;i<100;i++)step(w);
 assert.equal(site.progress,0,'construction advanced without workers');
 w.citizens=citizens;
 for(let i=0;i<800;i++)step(w);
 assert(site.progress>0,'builders never resumed after returning');
 assert(Object.values(conservation(w)).every(n=>Math.abs(n)<1e-6));
});


test('mining does not deplete stone or store output inside the quarry',()=>{
 const w=createWorld(1426);
 let quarrySite=null;
 for(const tile of w.tiles.filter(t=>t.rock&&t.tone>.5)){
  for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
   if(!validate(w,'quarry',tile.x+dx,tile.z+dz)){
    quarrySite={x:tile.x+dx,z:tile.z+dz};break;
   }
  }
  if(quarrySite)break;
 }
 assert(quarrySite,'No accessible rock');
 assert.equal(place(w,'quarry',quarrySite.x,quarrySite.z),'');
 const quarry=w.buildings.at(-1);
 quarry.complete=true;quarry.progress=60;
 const stone=w.tiles[quarry.stoneTile],originalDeposit=stone.deposit;
 const site=w.tiles.find(t=>t.land&&!t.forest&&!t.rock
   &&Math.abs(t.x-24)<=5&&Math.abs(t.z-24)<=5
   &&!validate(w,'stockpile',t.x,t.z));
 assert(site,'No stockpile plot');
 assert.equal(place(w,'stockpile',site.x,site.z),'');
 const stockpile=w.buildings.at(-1);
 stockpile.complete=true;stockpile.progress=60;
 w.revision++;
 for(let i=0;i<3000;i++)step(w);
 assert(w.ledger.produced.stone>0,'Quarry produced no stone');
 assert(stockpile.inv.stone>0,'Worker did not deliver stone to stockpile');
 assert.equal(quarry.inv.stone,0,'Quarry has forbidden internal stone storage');
 assert.equal(stone.deposit,originalDeposit,'Deposit was depleted');
 assert(Object.values(conservation(w)).every(n=>Math.abs(n)<1e-6));
});
