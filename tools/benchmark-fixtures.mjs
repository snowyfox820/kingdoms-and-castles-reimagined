import{createWorld,TYPES,RESOURCES,footprint,totals}from'../src/world.js';
export function fixture(buildingCount,citizenCount){const w=createWorld(1426);w.version='0.2.0';w.citizens=[];for(const t of w.tiles){t.forest=false;t.rock=false;}
 const occupied=new Set(footprint('keep',23,23).map(([x,z])=>z*48+x));let n=1;
 for(let z=8;z<41&&n<buildingCount;z++)for(let x=8;x<41&&n<buildingCount;x++){
  const type=n%9===0?'stockpile':n%7===0?'road':n%11===0?'farm':'hovel',cells=footprint(type,x,z);
  if(cells.some(([a,b])=>a>=48||b>=48||!w.tiles[b*48+a]?.land||occupied.has(b*48+a)))continue;
  cells.forEach(([a,b])=>occupied.add(b*48+a));const inv=Object.fromEntries(RESOURCES.map(r=>[r,0]));w.buildings.push({id:++n,type,x,z,rotation:0,level:1,complete:true,progress:TYPES[type].work,inv,delivered:{...inv},workers:TYPES[type].workers,mode:'food',produced:{...inv},blocked:''});
 }
 if(n!==buildingCount)throw Error('Fixture does not fit');const homes=w.buildings.filter(b=>TYPES[b.type].beds),clear=w.tiles.filter(t=>t.land&&!occupied.has(t.z*48+t.x));
 for(let i=0;i<citizenCount;i++){const t=clear[i%clear.length];w.citizens.push({id:i+1,name:`Fixture citizen ${i+1}`,age:25,home:homes[Math.floor(i/4)%homes.length].id,job:null,task:null,x:t.x,z:t.z,hunger:0,happiness:75,health:100,capacity:6,carry:null,route:[]});}
 w.nextId=n+1;w.nextCitizen=citizenCount+1;w.revision++;w.ledger.initial=totals(w);return w;}
