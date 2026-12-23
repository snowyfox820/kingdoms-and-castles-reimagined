import * as T from 'three';
import {box} from './model-library.js';

// Low-poly fallback for the quarry. An artist-authored quarry GLB may replace
// this in the model library; the independent construction progression remains.
const SOIL='#927e63',DIRT='#aa9876',WOOD='#795333',WOOD_LIGHT='#a37c4e';
const STONE='#899299',STONE_LIGHT='#aeb4b4',DARK='#252a2c';
const debrisGeometry=new T.IcosahedronGeometry(.055,0);
const debrisMaterials=[STONE_LIGHT,STONE,STONE].map(color=>new T.MeshStandardMaterial({color,roughness:1,flatShading:true}));
const b=(g,x,y,z,w,h,d,color)=>box(g,x,y,z,w,h,d,color);
function timber(g,x,y,z,w,h,d){return b(g,x,y,z,w,h,d,WOOD);}
function looseRock(g,x,z,n){
  for(let i=0;i<n;i++){
    const t=i*2.39996322,r=.13+.09*(i%5)/5;
    const m=new T.Mesh(debrisGeometry,debrisMaterials[i%3]);
    m.position.set(x+Math.cos(t)*r,.03,z+Math.sin(t)*r);m.scale.set(1.4,.52,1);
    m.castShadow=m.receiveShadow=true;g.add(m);
  }
}
function entrance(g){
  // A dark, recessed-looking portal at the rock boundary.
  b(g,0,.315,.494,.51,.61,.022,DARK);
  for(const x of [-.30,.30])timber(g,x,.36,.475,.095,.74,.13);
  timber(g,0,.72,.472,.72,.12,.15);
  timber(g,0,.78,.49,.78,.08,.17);
  b(g,-.33,.14,.488,.11,.26,.18,STONE);
  b(g,.34,.14,.488,.14,.28,.14,STONE_LIGHT);
  b(g,-.29,.68,.49,.15,.16,.17,STONE_LIGHT);
  b(g,.31,.67,.49,.16,.14,.17,STONE);
}
function canopy(g){
  // Roof slopes from the rock face, projecting only ~.26 of a tile.
  // No external side walls: the stone itself is the building.
  for(let i=0;i<6;i++){
    const z=.23+i*.066;
    b(g,0,.79-(i*.008),z,.79,.042,.069,i%3===0?'#8e6842':WOOD_LIGHT);
  }
  for(const x of [-.36,.36])timber(g,x,.69,.26,.085,.55,.09);
  for(const x of [-.33,.33])timber(g,x,.67,.38,.06,.07,.34);
}
function platform(g,side,amount=1){
  const x=side*.49;
  // Low timber scaffold at accessible height, no sky-high towers.
  for(const z of [-.13,.31])b(g,x,.26*amount,z,.045,.50*amount,.045,WOOD_LIGHT);
  b(g,x,.49*amount,.08,.30,.045,.54,WOOD_LIGHT);
  for(const z of [-.05,.12,.28])b(g,x,.507*amount,z,.33,.029,.13,'#bea074');
  // cross braces
  const a=new T.Vector3(x,-.005,-.13),c=new T.Vector3(x,.46*amount,.31),v=c.clone().sub(a);
  const m=b(g,(a.x+c.x)/2,(a.y+c.y)/2,(a.z+c.z)/2,.036,v.length(),.036,'#997249');
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  // Short steps from ground rather than an impractical ladder.
  for(let i=0;i<3;i++)b(g,x,.09+i*.13,-.46+i*.10,.27,.035,.085,'#a98760');
}
function worksite(g){
  b(g,0,.015,-.18,.88,.025,.72,SOIL);
  b(g,0,.027,-.20,.43,.026,.47,DIRT);
  looseRock(g,-.22,-.27,5);
  looseRock(g,.23,-.18,5);
}
export function quarryVisual({phase=0,progress=0,complete=false}={}){
  const g=new T.Group();
  worksite(g);
  const excavated=complete||phase>=2;
  if(excavated){
    b(g,0,.10,.36,.62,.15,.22,'#575b59');
    b(g,0,.20,.40,.56,.25,.10,'#666d6d');
  }
  if(complete||phase>=3)entrance(g);
  if(complete||phase>=4)canopy(g);
  if(!complete&&phase>=1&&phase<=5){
    const amount=phase===1?Math.max(.05,progress):phase===5?Math.max(.01,1-progress):1;
    if(amount>.04){platform(g,-1,amount);platform(g,1,amount);}
  }
  return g;
}
