export const RESOURCES=['wood','stone','food','gold','charcoal','iron','tools','grain','flour'];
const type=(name,category,size,cost={},extra={})=>({name,category,size,cost,work:60,capacity:40,workers:0,...extra});
export const TYPES={
 keep:type('Starting Keep','Town',[3,3],{},{capacity:600,beds:8,work:0}),
 hovel:type('Hovel','Town',[1,1],{wood:8},{beds:4,work:30}),
 house:type('Timber Cottage','Town',[2,2],{wood:16,stone:4},{beds:8,work:60}),
 manor:type('Manor','Town',[3,2],{wood:36,stone:28,tools:2},{beds:16,work:120}),
 road:type('Dirt Road','Town',[1,1],{wood:1},{work:0}),
 gravel_road:type('Gravel Path','Town',[1,1],{wood:1,stone:2},{work:24}),
 stone_road:type('Stone Road','Town',[1,1],{stone:4},{work:36}),
 well:type('Well','Town',[1,1],{wood:4,stone:8},{service:'water',radius:8}),
 square:type('Town Square','Town',[2,2],{wood:4,stone:12},{service:'leisure',radius:8}),
 church:type('Church','Town',[2,3],{wood:22,stone:32},{service:'faith',radius:12}),
 farm:type('Farm','Food',[3,3],{wood:10},{workers:1,recipe:{food:6},period:100,work:40}),
 orchard:type('Orchard','Food',[2,2],{wood:16},{workers:1,recipe:{food:8},period:150}),
 granary:type('Granary','Food',[1,2],{wood:12,stone:3},{capacity:200,storage:['food','grain','flour']}),
 large_granary:type('Large Granary','Food',[2,2],{wood:18,stone:4},{capacity:350,storage:['food','grain','flour']}),
 windmill:type('Windmill','Food',[1,1],{wood:22,stone:10},{workers:1,recipe:{flour:5},inputs:{grain:4},period:90}),
 bakery:type('Bakery','Food',[2,2],{wood:18,stone:14},{workers:1,recipe:{food:10},inputs:{flour:4,charcoal:1},period:90}),
 market:type('Market','Food',[2,2],{wood:16},{capacity:180,storage:['food'],service:'market',radius:12}),
 fishing:type('Fishing Hut','Food',[2,2],{wood:14},{workers:1,recipe:{food:5},period:100,coastal:true}),
 forester:type('Forester','Industry',[1,1],{wood:12},{workers:1,recipe:{wood:6},period:75,resource:'forest'}),
 quarry:type('Quarry','Industry',[1,1],{wood:14},{workers:1,recipe:{stone:5},period:100,resource:'rock'}),
 ironmine:type('Iron Mine','Industry',[2,2],{wood:22,stone:8},{workers:1,recipe:{iron:4},period:120,resource:'rock'}),
 charcoal:type('Charcoal Maker','Industry',[2,2],{wood:12,stone:4},{workers:1,recipe:{charcoal:4},inputs:{wood:3},period:80}),
 blacksmith:type('Blacksmith','Industry',[2,2],{wood:20,stone:16},{workers:1,recipe:{tools:3},inputs:{iron:3,charcoal:2},period:120}),
 stockpile:type('Stockpile','Industry',[2,2],{wood:8},{capacity:500,storage:['wood','stone','iron','charcoal','tools']}),
 wall:type('Castle Wall','Defence',[1,1],{stone:5},{work:25,stack:true}),
 tower:type('Watchtower','Defence',[2,2],{wood:5,stone:18},{work:80}),
 gate:type('Gatehouse','Defence',[1,1],{wood:8,stone:12},{work:60}),
};
export const LEGACY_SIZES={forester:[2,2],windmill:[2,2],orchard:[3,3],quarry:[2,2]};
export function footprint(type,x,z,rotation=0,override=null){let [w,h]=override||TYPES[type].size;if(rotation%2)[w,h]=[h,w];return Array.from({length:w*h},(_,i)=>[x+i%w,z+Math.floor(i/w)]);}
export const empty=()=>Object.fromEntries(RESOURCES.map(r=>[r,0]));
