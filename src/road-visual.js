import * as T from 'three';

// Lightweight procedural fallback for the gravel and flagstone road assets.
// Once the player's Blender GLBs are exported into assets/custom, the runtime
// prefers the artist models. Templates are cached for instancing.
const cache=new Map();
const pebbleGeo=new T.IcosahedronGeometry(1,0);
const slabGeo=new T.BoxGeometry(1,1,1);
const palettes={
 gravel_road:{
  base:['#989793','#a3a09a','#8f8e87'],side:'#77766f',
  stones:['#b6b6b1','#828783','#ccc6b9','#989b9b','#747d7d'],
 },
 stone_road:{
  base:['#585f60','#62696b','#51595d'],side:'#40484b',
  stones:['#b7bfc0','#8e9c9f','#d3d5cf','#9aa9ac','#cad1d1'],
 }
};
const sharedMats={};
for(const[type,palette]of Object.entries(palettes)){
 sharedMats[type]={
  base:new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:1,flatShading:true,side:T.DoubleSide}),
  side:new T.MeshStandardMaterial({color:palette.side,roughness:1,flatShading:true,side:T.DoubleSide}),
  stones:palette.stones.map(color=>new T.MeshStandardMaterial({color,roughness:1,flatShading:true})),
 };
}
function rnd(seed){
 return ()=>{
  seed|=0;seed=seed+0x6D2B79F5|0;
  let t=Math.imul(seed^seed>>>15,1|seed);
  t=t+Math.imul(t^t>>>7,61|t)^t;
  return((t^t>>>14)>>>0)/4294967296;
 };
}
function distanceToSegment(x,z,ax,az,bx,bz){
 const dx=bx-ax,dz=bz-az,den=dx*dx+dz*dz;
 const t=den?Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/den)):0;
 return Math.hypot(x-ax-t*dx,z-az-t*dz);
}
function distanceField(x,z,mask,variant){
 let distance=Math.hypot(x,z);
 if(mask&1)distance=Math.min(distance,distanceToSegment(x,z,0,0,-.52,0));
 if(mask&2)distance=Math.min(distance,distanceToSegment(x,z,0,0,.52,0));
 if(mask&4)distance=Math.min(distance,distanceToSegment(x,z,0,0,0,.52));
 if(mask&8)distance=Math.min(distance,distanceToSegment(x,z,0,0,0,-.52));
 const edgeFade=Math.max(0,Math.min(1,(.5-Math.max(Math.abs(x),Math.abs(z)))*15));
 const noise=(Math.sin(x*27.8+z*18.1+variant*3.4)+.5*Math.sin(x*54.2-z*31.7))*edgeFade*.009;
 return distance-(mask? .224:.215)-noise;
}
function clip(points){
 const out=[];
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length];
  const insideA=a.d<=0,insideB=b.d<=0;
  if(insideA)out.push(a);
  if(insideA!==insideB){
   const t=a.d/(a.d-b.d);
   out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,d:0});
  }
 }
 return out;
}
function surface(type,mask,variant){
 const N=14,top=[],colors=[],sides=[];
 const pal=palettes[type],cList=pal.base.map(c=>new T.Color(c));
 const add=(positions,a,b,c,y)=>{positions.push(a.x,y,a.z,b.x,y,b.z,c.x,y,c.z);};
 const topY=type==='stone_road'?.052:.039,bottomY=.005;
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){
  const minx=x/N-.5,minz=z/N-.5,maxx=(x+1)/N-.5,maxz=(z+1)/N-.5;
  const poly=clip([[minx,minz],[maxx,minz],[maxx,maxz],[minx,maxz]]
    .map(([a,b])=>({x:a,z:b,d:distanceField(a,b,mask,variant)})));
  if(poly.length<3)continue;
  const color=cList[(x*7+z*13+variant)%3];
  const faceColor=(u,v,w)=>{for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b)};
  for(let k=1;k<poly.length-1;k++){add(top,poly[0],poly[k],poly[k+1],topY);faceColor();}
  for(let k=0;k<poly.length;k++){
   const a=poly[k],b=poly[(k+1)%poly.length];
   const onContour=Math.abs(a.d)<1e-6&&Math.abs(b.d)<1e-6;
   const onTileEdge=Math.abs(a.x)>.49999&&Math.abs(b.x)>.49999||
     Math.abs(a.z)>.49999&&Math.abs(b.z)>.49999;
   const joined=onTileEdge&&((Math.abs(a.x+.5)<1e-5&&Math.abs(b.x+.5)<1e-5&&(mask&1))||
    (Math.abs(a.x-.5)<1e-5&&Math.abs(b.x-.5)<1e-5&&(mask&2))||
    (Math.abs(a.z-.5)<1e-5&&Math.abs(b.z-.5)<1e-5&&(mask&4))||
    (Math.abs(a.z+.5)<1e-5&&Math.abs(b.z+.5)<1e-5&&(mask&8)));
   if((!onContour&&!onTileEdge)||joined)continue;
   sides.push(a.x,bottomY,a.z,b.x,bottomY,b.z,b.x,topY,b.z);
   sides.push(a.x,bottomY,a.z,b.x,topY,b.z,a.x,topY,a.z);
  }
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(top,3));
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geom.computeVertexNormals();
 const sideGeom=new T.BufferGeometry();
 sideGeom.setAttribute('position',new T.Float32BufferAttribute(sides,3));
 sideGeom.computeVertexNormals();
 const group=new T.Group();
 const road=new T.Mesh(geom,sharedMats[type].base);
 road.receiveShadow=true;group.add(road);
 const edge=new T.Mesh(sideGeom,sharedMats[type].side);
 edge.castShadow=true;edge.receiveShadow=true;group.add(edge);
 return{group,topY};
}
function decorateGravel(root,mask,variant,topY){
 const random=rnd(3007+variant*1051+mask*17);
 for(let i=0;i<135;i++){
  const x=(random()-.5)*1.02,z=(random()-.5)*1.02;
  if(distanceField(x,z,mask,variant)>-.020||random()<.48)continue;
  const long=.023+random()*.041,wide=.022+random()*.037;
  const pebble=new T.Mesh(pebbleGeo,sharedMats.gravel_road.stones[Math.floor(random()*5)]);
  pebble.position.set(x,topY+.004+random()*.003,z);
  pebble.scale.set(long,.008+random()*.012,wide);
  pebble.rotation.y=random()*Math.PI;
  pebble.castShadow=pebble.receiveShadow=true;
  root.add(pebble);
 }
}
function decorateStone(root,mask,variant,topY){
 const random=rnd(6989+variant*773+mask*91);
 // Two staggered passes, with varied rectangular flagstones and dark mortar.
 for(let i=0;i<10;i++)for(let j=0;j<11;j++){
  const x=-.46+i*.104+(j%2)*.048,z=-.47+j*.097;
  const jitterx=(random()-.5)*.025,jitterz=(random()-.5)*.021;
  const px=x+jitterx,pz=z+jitterz;
  if(distanceField(px,pz,mask,variant)>-.045)continue;
  const w=.082+random()*.031,d=.075+random()*.025;
  if([[-w/2,-d/2],[w/2,d/2],[-w/2,d/2],[w/2,-d/2]]
    .some(([dx,dz])=>distanceField(px+dx,pz+dz,mask,variant)>-.008))continue;
  const slab=new T.Mesh(slabGeo,sharedMats.stone_road.stones[Math.floor(random()*5)]);
  slab.position.set(px,topY+.009+random()*.004,pz);
  slab.scale.set(w,.013+random()*.008,d);
  slab.rotation.y=(random()-.5)*.035;
  slab.castShadow=slab.receiveShadow=true;
  root.add(slab);
 }
}
export function roadVisual(type,mask=0,variant=0,stage=4){
 const state=stage>=2?'complete':'underway';
 const key=[type,mask,variant,state].join(':');
 if(!cache.has(key)){
  const {group,topY}=surface(type,mask,variant);
  if(state==='complete'){
   if(type==='gravel_road')decorateGravel(group,mask,variant,topY);
   else decorateStone(group,mask,variant,topY);
  }
  cache.set(key,group);
 }
 return cache.get(key).clone(true);
}
