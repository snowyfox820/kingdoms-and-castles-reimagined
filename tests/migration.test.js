import test from'node:test';import assert from'node:assert/strict';import{readFileSync}from'node:fs';import{decode,encode}from'../src/world.js';import{LEGACY_SIZES,footprint}from'../src/catalog.js';
test('v0.2 saves migrate into 0.3 without losing inventory, workers or land occupancy',()=>{
 const text=readFileSync(new URL('./fixtures/settlement-year13.json',import.meta.url),'utf8');
 const original=JSON.parse(text),migrated=decode(text);
 assert.equal(migrated.version,'0.3.0');
 assert.equal(original.version,'0.2.0');
 assert.deepEqual(migrated.tiles,original.tiles);
 assert.deepEqual(migrated.citizens,original.citizens);
 for(let i=0;i<original.buildings.length;i++){
  const prev=original.buildings[i],next=migrated.buildings[i];
  assert.deepEqual(next.inv,prev.inv);
  assert.deepEqual(next.delivered,prev.delivered);
  const sourceSize=prev.type==='granary'?[2,2]:LEGACY_SIZES[prev.type];
  const oldCells=footprint(prev.type,prev.x,prev.z,prev.rotation,sourceSize||null);
  const newCells=footprint(next.type,next.x,next.z,next.rotation,next.legacySize||null);
  assert.deepEqual(newCells,oldCells,'Footprint changed for '+prev.type);
 }
 assert.deepEqual(decode(encode(migrated)),migrated,'Migrated save cannot round trip');
});
