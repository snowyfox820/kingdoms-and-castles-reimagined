// Construction work is driven by actual builder labour, never by the render clock.
// Save-compatible: b.progress remains total work ticks and b.delivered tracks physical goods.
// A phase cannot start before its own cumulative supplies have arrived.
const generic=[
  {name:'Preparing ground',until:.12,materials:{wood:0,stone:0,tools:0}},
  {name:'Raising scaffolding',until:.28,materials:{wood:.3,stone:0,tools:0}},
  {name:'Building structure',until:.68,materials:{wood:.75,stone:.8,tools:.6}},
  {name:'Building roof and finishes',until:.90,materials:{wood:1,stone:1,tools:1}},
  {name:'Removing scaffolding',until:1,materials:{wood:1,stone:1,tools:1}}
];
const quarry=[
  {name:'Preparing rock face',until:.12,materials:{wood:0,stone:0,tools:0}},
  {name:'Installing work platforms',until:.30,materials:{wood:.4,stone:0,tools:0}},
  {name:'Excavating entrance',until:.62,materials:{wood:.4,stone:0,tools:0}},
  {name:'Installing timber supports and roof',until:.86,materials:{wood:1,stone:1,tools:1}},
  {name:'Clearing work platforms',until:1,materials:{wood:1,stone:1,tools:1}}
];
const road=[
  {name:'Preparing the route',until:.45,materials:{wood:0,stone:0,tools:0}},
  {name:'Laying the surface',until:1,materials:{wood:1,stone:1,tools:1}}
];
export function phasePlan(type,def){
 if(!def||def.work<=0)return [{name:'Installing materials',until:1,materials:{wood:1,stone:1,tools:1}}];
 if(['road','gravel_road','stone_road'].includes(type))return road;
 return type==='quarry'?quarry:generic;
}
export function constructionPhase(type,def,progress=0){
 const plan=phasePlan(type,def),work=Math.max(0,def.work);
 const ratio=work?Math.max(0,Math.min(1,progress/work)):0;
 const index=progress>=work&&work>0?plan.length-1:
   Math.max(0,plan.findIndex(p=>ratio<p.until));
 const item=plan[index],start=index?plan[index-1].until:0;
 const local=Math.max(0,Math.min(1,(ratio-start)/Math.max(.001,item.until-start)));
 const required={};
 for(const [resource,quantity] of Object.entries(def.cost||{})){
   const fraction=item.materials[resource]??item.materials.wood??1;
   required[resource]=Math.min(quantity,Math.floor(quantity*fraction+1e-9));
 }
 return {
   index,count:plan.length,name:item.name,progress:local,
   required,overall:ratio,visualStage:index===0?0:index===1?1:index===2?1:index===3?2:3,
   scaffolding:index>=1&&index<plan.length-1,
   finish:work?Math.ceil(item.until*work):0
 };
}
export function phaseMaterialsReady(building,def){
 const phase=constructionPhase(building.type,def,building.progress);
 return Object.entries(phase.required).every(([resource,quantity])=>(building.delivered[resource]||0)>=quantity);
}
export function constructionLabel(building,def,workers=0){
 if(building.complete)return 'Operational';
 const phase=constructionPhase(building.type,def,building.progress);
 if(!phaseMaterialsReady(building,def))return phase.name+' · awaiting deliveries';
 return workers?phase.name+' · builders at work':phase.name+' · awaiting builder';
}
