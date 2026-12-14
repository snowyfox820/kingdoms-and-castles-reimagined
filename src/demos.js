import{createWorld,TYPES,RESOURCES,footprint,totals}from'./world.js';
// Explicitly synthetic visual/performance fixtures. They are never a substitute for survival tests.
export function createDemo(name='village'){
 const w=createWorld(1426),occupied=new Set(footprint('keep',23,23).map(([x,z])=>z*48+x));
 function add(type,x,z,rotation=0){const cells=footprint(type,x,z,rotation);if(cells.some(([a,b])=>a<0||b<0||a>=48||b>=48||!w.tiles[b*48+a]?.land||occupied.has(b*48+a)))return false;for(const[a,b]of cells){occupied.add(b*48+a);w.tiles[b*48+a].forest=false;w.tiles[b*48+a].rock=false;}const inv=Object.fromEntries(RESOURCES.map(r=>[r,0]));if(TYPES[type].storage){for(const r of TYPES[type].storage)inv[r]=r==='food'?80:r==='wood'?40:r==='stone'?20:0;}w.buildings.push({id:w.nextId++,type,x,z,rotation,complete:true,progress:TYPES[type].work,level:1,inv,delivered:Object.fromEntries(RESOURCES.map(r=>[r,0])),produced:Object.fromEntries(RESOURCES.map(r=>[r,0])),workers:TYPES[type].workers,mode:'food',blocked:''});return true;}
 if(name==='fortress'){
  for(let a=14;a<=34;a++){add(a===22?'gate':'wall',a,14);add(a===22?'gate':'wall',a,34);add('wall',14,a);add('wall',34,a);}
  for(const[x,z]of [[15,15],[32,15],[15,32],[32,32]])add('tower',x,z);
 }
 const types=name==='village'?['house','hovel','farm','forester','house','quarry','granary','stockpile','house','well','farm','hovel']:['house','manor','hovel','house','farm','orchard','granary','windmill','bakery','market','forester','quarry','ironmine','charcoal','blacksmith','stockpile','well','square','church'];
 let i=0;for(let z=12;z<36;z+=4)for(let x=12;x<36;x+=4){if(name==='village'&&i>=12)break;if(add(types[i%types.length],x,z,i%4))i++;}
 for(let z=11;z<38;z++)add('road',22,z);for(let x=11;x<38;x++)add('road',x,22);
 if(name!=='village')for(const lane of(name==='town'?[18]:[18,26,30])){for(let z=12;z<36;z++)add('road',lane,z);for(let x=12;x<36;x++)add('road',x,lane);}

 const count=name==='village'?40:150,homes=w.buildings.filter(b=>TYPES[b.type].beds),clear=w.tiles.filter(t=>t.land&&!occupied.has(t.z*48+t.x)&&Math.hypot(t.x-24,t.z-24)<12);w.citizens=[];
 for(let n=0;n<count;n++){const tile=clear[n%clear.length];w.citizens.push({id:n+1,name:'Demo citizen '+(n+1),age:25,home:homes[Math.floor(n/4)%homes.length].id,job:null,task:null,x:tile.x,z:tile.z,hunger:0,happiness:75,health:100,capacity:6,carry:null,route:[]});}
 w.nextCitizen=count+1;w.ledger.initial=totals(w);w.revision++;w.terrainRevision++;return w;
}
