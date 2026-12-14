import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
import{decode,step,conservation}from'../src/world.js';
test('Actual Year 13 browser save: full keep storage cannot starve its residents',()=>{const w=decode(readFileSync(new URL('./fixtures/settlement-year13.json',import.meta.url),'utf8')),deaths=w.stats.deaths;for(let i=0;i<6000;i++)step(w);assert.equal(w.stats.deaths,deaths);assert(w.citizens.every(c=>c.hunger===0));assert(Object.values(conservation(w)).every(n=>n===0));});
