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
