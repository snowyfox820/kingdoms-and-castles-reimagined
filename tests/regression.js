import {createWorld,generate,place,validate,demolish,encode,decode,step,footprint} from '../src/world.js';
export function runTests(){const results=[];function test(name,fn){try{fn();results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:e.message})}}function assert(v,m='Assertion failed'){if(!v)throw Error(m)}
test('Seeded terrain is reproducible and different seeds vary',()=>{assert(JSON.stringify(generate(123))===JSON.stringify(generate(123)));assert(JSON.stringify(generate(123))!==JSON.stringify(generate(124)));});
test('Keep exists; island has water, forests and dry centre',()=>{const w=createWorld();assert(w.buildings[0].type==='keep');assert(w.tiles.some(t=>!t.land));assert(w.tiles.some(t=>t.forest));assert(w.tiles[24*48+24].land);});
test('Placement pays once and rejects overlap without charging',()=>{const w=createWorld();assert(!place(w,'house',20,20));assert(w.wood===228&&w.stone===176);assert(place(w,'house',20,20));assert(w.wood===228);});
test('Water, trees, rocks, out-of-bounds and keep overlap rejected',()=>{const w=createWorld();for(const t of w.tiles.filter(t=>!t.land||t.forest||t.rock))assert(validate(w,'road',t.x,t.z));assert(validate(w,'house',-1,20));assert(validate(w,'road',48,20));assert(validate(w,'road',24,24));});
test('Insufficient funds cannot mutate state',()=>{const w=createWorld();w.wood=0;const s=encode(w);assert(place(w,'house',20,20));assert(encode(w)===s);});
test('Demolition frees occupied tiles and protects keep',()=>{const w=createWorld();place(w,'house',20,20);assert(demolish(w,21,21));assert(!validate(w,'house',20,20));assert(!demolish(w,24,24));});
test('Deterministic ticks and lossless save round trip',()=>{const a=createWorld(223),b=createWorld(223);for(let i=0;i<500;i++){step(a);step(b);}assert(encode(a)===encode(b));assert(encode(decode(encode(a)))===encode(a));});
test('Corrupted saves rejected',()=>{for(const s of ['{}','bad',JSON.stringify({...createWorld(),version:'99'})]){let rejected=false;try{decode(s)}catch{rejected=true}assert(rejected);}});
test('Overlapping malicious save rejected',()=>{const w=createWorld();w.buildings.push({type:'house',x:23,z:23,rotation:0});let rejected=false;try{decode(encode(w))}catch{rejected=true}assert(rejected);});
test('Rotation preserves footprint and dimensions',()=>{assert(footprint('house',20,20,1).length===4);});return results;}
