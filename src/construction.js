import {TYPES} from './catalog.js';

// Construction is driven by the simulation, never by animation playback.
// Fractions are cumulative. A builder can work only while the current
// phase's materials have physically arrived at the site.
const DEFAULT_PHASES = Object.freeze([
  {name:'Foundations',end:.16,materialFraction:.20},
  {name:'Structure',end:.51,materialFraction:.70},
  {name:'Roof',end:.86,materialFraction:1},
  {name:'Finishing',end:1,materialFraction:1},
]);
const QUARRY_PHASES = Object.freeze([
  {name:'Prepare excavation',end:.12,materialFraction:0},
  {name:'Build temporary scaffolding',end:.30,materialFraction:.30},
  {name:'Cut into the stone',end:.54,materialFraction:.30},
  {name:'Install timber supports',end:.79,materialFraction:.78},
  {name:'Fit the short roof',end:.92,materialFraction:1},
  {name:'Remove scaffolding',end:1,materialFraction:1},
]);
const ROAD_PHASES = Object.freeze([
  {name:'Prepare path',end:.4,materialFraction:0},
  {name:'Lay road surface',end:1,materialFraction:1},
]);
const FIELD_PHASES = Object.freeze([
  {name:'Prepare soil',end:.25,materialFraction:.25},
  {name:'Construct edges',end:.60,materialFraction:1},
  {name:'Plant',end:1,materialFraction:1},
]);

export function phasesFor(type){
  if(type==='quarry')return QUARRY_PHASES;
  if(type==='road')return ROAD_PHASES;
  if(type==='farm'||type==='orchard')return FIELD_PHASES;
  return DEFAULT_PHASES;
}
export function constructionState(building){
  const def=TYPES[building.type];
  if(!def)throw Error('Unknown construction type '+building.type);
  const phases=phasesFor(building.type),work=Math.max(1,def.work);
  const completed=!!building.complete;
  let index=completed?phases.length-1:phases.findIndex(p=>building.progress<Math.max(1,Math.ceil(work*p.end)));
  if(index<0)index=phases.length-1;
  const phase=phases[index],start=index?Math.max(1,Math.ceil(work*phases[index-1].end)):0;
  const end=Math.max(start+1,Math.ceil(work*phase.end));
  const fraction=phase.materialFraction;
  const required=Object.fromEntries(Object.entries(def.cost).map(([resource,total])=>[resource,Math.min(total,Math.ceil(total*fraction-1e-9))]));
  const delivered=building.delivered||{};
  const missing=Object.fromEntries(Object.entries(required).map(([r,n])=>[r,Math.max(0,n-(delivered[r]||0))]).filter(([,n])=>n>0));
  return {
    index,name:phase.name,count:phases.length,required,missing,
    ready:!Object.keys(missing).length,complete:completed,
    phaseProgress:completed?1:Math.max(0,Math.min(1,(building.progress-start)/(end-start))),
    overallProgress:completed?1:Math.max(0,Math.min(1,building.progress/work)),
    phaseEnd:end,work,
  };
}
export function resourceGate(building){
  return constructionState(building).ready;
}
