import test from 'node:test';
import assert from 'node:assert/strict';
import {constructionPhase,phaseMaterialsReady} from '../src/construction.js';
test('quarry phases gate timber deliveries without requiring every material up front',()=>{
 const def={work:100,cost:{wood:14}};
 const b={type:'quarry',progress:0,delivered:{wood:0}};
 assert.equal(constructionPhase(b.type,def,0).name,'Preparing rock face');
 assert.equal(phaseMaterialsReady(b,def),true);
 b.progress=13;
 assert.equal(constructionPhase(b.type,def,13).name,'Installing work platforms');
 assert.equal(phaseMaterialsReady(b,def),false);
 b.delivered.wood=5;assert.equal(phaseMaterialsReady(b,def),true);
 b.progress=63;assert.equal(phaseMaterialsReady(b,def),false);
 b.delivered.wood=14;assert.equal(phaseMaterialsReady(b,def),true);
});
test('construction phases remain deterministic across interrupted save/load',()=>{
 const def={work:60,cost:{wood:12,stone:4}};
 const a={type:'hovel',progress:31,delivered:{wood:9,stone:2}};
 assert.deepEqual(constructionPhase(a.type,def,a.progress),constructionPhase(a.type,def,JSON.parse(JSON.stringify(a)).progress));
});
test('zero-work roads still require their materials',()=>{
 const def={work:0,cost:{wood:1}},b={type:'road',progress:0,delivered:{wood:0}};
 assert.equal(phaseMaterialsReady(b,def),false);b.delivered.wood=1;assert.equal(phaseMaterialsReady(b,def),true);
});
