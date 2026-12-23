import * as T from 'three';
import {CameraView} from './camera.js?v=023a';
import {SIZE,footprint,TYPES,buildingAt} from './world.js?v=023a';
import {building,box,material,setInspectionMaterial,metadata} from './model-library.js?v=023a';
import {constructionState} from './construction.js';
import {quarryVisual} from './quarry-visual.js';
import {roadVisual} from './road-visual.js';
import {roadPiece} from './model-library.js?v=023a';
const terrainGeo=new T.BoxGeometry(1,.24,1),terrainMat=new T.MeshStandardMaterial({color:'#ffffff',roughness:1}),waterGeo=new T.PlaneGeometry(170,170),cube=new T.BoxGeometry(1,1,1);
const waterMat=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:'varying vec2 p; void main(){vec4 v=modelMatrix*vec4(position,1.0);p=v.xz;gl_Position=projectionMatrix*viewMatrix*v;}',fragmentShader:'uniform float time;void main(){vec3 c=vec3(.17,.50,.67)+.006*sin(time*.3);gl_FragColor=vec4(c,1.0);}'});
const actorColors=[new T.Color('#647c91'),new T.Color('#a76548')],white=new T.Color('#ffffff');
export class View extends CameraView{
 constructor(canvas,inspect=false){super();this.canvas=canvas;this.inspect=inspect;this.scene=new T.Scene();this.scene.background=new T.Color('#82b7cf');this.renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.0;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.camera=new T.OrthographicCamera();this.target=new T.Vector3(inspect?0:24,0,inspect?0:24);this.yaw=inspect?.66:.72;this.pitch=inspect?.55:.72;this.zoom=inspect?1.55:11.5;this.zoomTarget=this.zoom;
 this.scene.add(new T.HemisphereLight('#edf4ed','#799575',1.5));this.sun=new T.DirectionalLight('#fff3df',1.8);this.sun.position.set(inspect?-6:12,inspect?12:28,inspect?8:34);this.sun.target.position.copy(this.target);this.scene.add(this.sun,this.sun.target);this.sun.castShadow=true;Object.assign(this.sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:.1,far:80});this.sun.shadow.bias=-.0002;this.sun.shadow.normalBias=.015;
 this.terrain=new T.Group();this.foliage=new T.Group();this.structures=new T.Group();this.actors=new T.Group();this.animations=new T.Group();this.preview=new T.Group();this.overlays=new T.Group();this.scene.add(this.terrain,this.foliage,this.structures,this.actors,this.animations,this.preview,this.overlays);this.ray=new T.Raycaster();this.plane=new T.Plane(new T.Vector3(0,1,0),0);this.previous=new Map();this.animateParts=[];this.rockMorphs=new Map();this.rebuilds={terrain:0,foliage:0,buildings:0};this.setQuality('High');this.bind();this.resize();window.addEventListener('resize',()=>this.resize());
 }
 setQuality(q){this.quality=q;const cfg={Low:[.8,false,512],Medium:[1.25,true,1024],High:[1.5,true,2048],Auto:[1.25,true,1024]}[q]||[1.25,true,1024];this.renderer.setPixelRatio(Math.min(devicePixelRatio,cfg[0]));this.renderer.shadowMap.enabled=cfg[1];this.sun.shadow.mapSize.set(cfg[2],cfg[2]);if(this.sun.shadow.map){this.sun.shadow.map.dispose();this.sun.shadow.map=null;}this.renderer.shadowMap.needsUpdate=true;this.structureSignature=null;this.forestSignature=null;this.resize();}
 clear(group){for(const o of [...group.children]){group.remove(o);o.traverse?.(m=>{if(m.isInstancedMesh)m.dispose();if(m.userData.ownedGeometry)m.geometry?.dispose();if(m.userData.inspectionMaterial)m.userData.inspectionMaterial.dispose();if(m.userData.ownedMaterial)m.material?.dispose();});}}

 batch(source,target,chunked=true){source.updateMatrixWorld(true);const batches=new Map();source.traverse(o=>{if(!o.isMesh||!o.visible)return;const p=new T.Vector3().setFromMatrixPosition(o.matrixWorld),chunk=chunked?`${Math.floor(p.x/12)},${Math.floor(p.z/12)}`:'all';const key=o.geometry.uuid+o.material.uuid+chunk;if(!batches.has(key))batches.set(key,{geometry:o.geometry,material:o.material,items:[]});batches.get(key).items.push({matrix:o.matrixWorld.clone(),color:o.userData.tint});});for(const b of batches.values()){const mesh=new T.InstancedMesh(b.geometry,b.material,b.items.length);b.items.forEach((o,i)=>{mesh.setMatrixAt(i,o.matrix);if(o.color)mesh.setColorAt(i,new T.Color(o.color));});mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();target.add(mesh);}}
 world(w){this.state=w;this.structureSignature=null;this.forestSignature=null;this.clear(this.terrain);this.rebuilds.terrain++;const land=w.tiles.filter(t=>t.land),mesh=new T.InstancedMesh(terrainGeo,terrainMat,land.length),d=new T.Object3D();const winter=Math.floor(w.tick/600)%4===3;
 land.forEach((t,i)=>{d.position.set(t.x,-.12,t.z);d.updateMatrix();mesh.setMatrixAt(i,d.matrix);const f=.5+.22*Math.sin(t.x*.17)+.18*Math.cos(t.z*.20)+.08*Math.sin((t.x+t.z)*.23);mesh.setColorAt(i,new T.Color().setRGB((winter?.66:.13)+f*.05,(winter?.73:.32)+f*.10,(winter?.62:.11)+f*.05));});mesh.receiveShadow=true;mesh.computeBoundingSphere();this.terrain.add(mesh);
 const water=new T.Mesh(waterGeo,waterMat);water.rotation.x=-Math.PI/2;water.position.set(24,-.07,24);this.terrain.add(water);const shallows=w.tiles.filter(t=>!t.land&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>w.tiles[(t.z+dz)*48+t.x+dx]?.land)),shore=new T.InstancedMesh(cube,material('#62bfcc'),shallows.length);
 shallows.forEach((t,i)=>{d.position.set(t.x,-.061,t.z);d.scale.set(.99,.008,.99);d.updateMatrix();shore.setMatrixAt(i,d.matrix);});this.terrain.add(shore);this.season=Math.floor(w.tick/600)%4;this.updateFoliage(w);this.buildings(w);
 }
 updateFoliage(w){const growth=w.tiles.filter(t=>t.regrow).map(t=>(t.regrow-w.tick<600?1:0)).join('');const signature=w.terrainRevision+':'+Math.floor(w.tick/600)%4+':'+this.quality+':'+growth;if(signature===this.forestSignature)return;this.forestSignature=signature;this.terrainVersion=w.terrainRevision;this.clear(this.foliage);this.rockMorphs.clear();this.rebuilds.foliage++;const source=new T.Group();const season=Math.floor(w.tick/600)%4;
 for(const t of w.tiles){if(!t.land)continue;let g;if(t.forest){const n=Math.floor(t.tone*100)%3;g=building((t.tone>.35?'broadleaf_':'conifer_')+n);const scale=.8+t.tone*.3;g.scale.setScalar(scale);g.rotation.y=t.tone*Math.PI*2;}else if(t.regrow){g=building(t.regrow-w.tick<600?'sapling':'stump');}else if(t.rock){g=building(t.tone>.5?'stone_deposit':'iron_deposit');g.scale.setScalar(.8+t.tone*.25);}else continue;g.position.set(t.x,0,t.z);if(t.rock&&t.tone>.5&&metadata?.customAssets?.stone_deposit){const meshes=[];g.traverse(o=>{if(o.isMesh&&o.morphTargetInfluences&&o.morphTargetDictionary)meshes.push(o);});if(meshes.length){this.foliage.add(g);this.rockMorphs.set(t.z*48+t.x,{tile:t,meshes});continue;}}if(season>1&&t.forest)g.traverse(o=>{if(o.isMesh)o.userData.tint=season===2?'#d8ae73':'#c8d1c4';});source.add(g);if(t.marked)box(source,t.x,.015,t.z,.88,.025,.88,'#ccbd6d');}
 this.batch(source,this.foliage);
 }
 updateStoneExcavations(w){
  if(!this.rockMorphs?.size)return;
  const sites=new Map();
  for(const b of w.buildings){
   if(b.type!=='quarry')continue;
   const key=b.stoneTile;
   if(!Number.isInteger(key))continue;
   const group=sites.get(key)||[];group.push(b);sites.set(key,group);
  }
  for(const[key,{tile,meshes}]of this.rockMorphs){
   const levels={North:0,East:0,South:0,West:0};
   for(const b of sites.get(key)||[]){
    const phase=b.complete?null:constructionState(b);
    // The rock stays natural until excavation work actually begins.
    const fraction=b.complete?1:phase.index<2?0:phase.index===2?phase.phaseProgress:1;
    let face;
    if(b.x>tile.x)face='East';
    else if(b.x<tile.x)face='West';
    else if(b.z>tile.z)face='South';
    else face='North';
    levels[face]=Math.max(levels[face],fraction);
   }
   for(const mesh of meshes){
    for(const[name,index]of Object.entries(mesh.morphTargetDictionary)){
      const face=/Excavate_(North|East|South|West)/i.exec(name)?.[1];
      if(face)mesh.morphTargetInfluences[index]=levels[face.charAt(0).toUpperCase()+face.slice(1).toLowerCase()];
    }
   }
  }
 }
 wallMask(w,b){let mask=0;for(const[dx,dz,bit]of [[-1,0,1],[1,0,2],[0,1,4],[0,-1,8]]){const n=buildingAt(w,b.x+dx,b.z+dz);if(n&&['wall','gate','tower'].includes(n.type)&&n.complete&&(n.level||1)>=(b.level||1))mask|=bit;}return mask;}
 buildings(w){
 this.updateStoneExcavations(w);
 const jobs=new Map(w.citizens.filter(c=>c.task?.kind==='produce').map(c=>[c.job,c.task]));this.activeJobs=jobs;
 if(this.buildingWorld!==w){this.clear(this.structures);this.clear(this.animations);this.buildingChunks=new Map();this.buildingWorld=w;}
 const chunks=new Map();for(const b of w.buildings){const def=TYPES[b.type],phase=b.complete?null:constructionState(b),stage=b.complete?4:b.progress===0?0:['farm','orchard'].includes(b.type)&&phase.index===2?3:phase.index;const task=jobs.get(b.id),crop=Math.floor(w.tick/600)%4===3?0:task?Math.min(3,1+Math.floor((1-task.remaining/def.period)*3)):b.inv.food||b.inv.grain?4:0;
 const fills=Object.entries(b.inv).filter(([,q])=>q>0).map(([r,q])=>r+Math.min(4,Math.ceil(q/15))).join(','),key=Math.floor(b.x/12)+','+Math.floor(b.z/12);if(!chunks.has(key))chunks.set(key,[]);chunks.get(key).push({b,stage,crop,fills,phase});}
 for(const[key,chunk]of [...this.buildingChunks])if(!chunks.has(key)){this.clear(chunk.static);this.clear(chunk.dynamic);this.structures.remove(chunk.static);this.animations.remove(chunk.dynamic);this.buildingChunks.delete(key);}
 for(const[key,parts]of chunks){const signature=w.revision+':'+this.quality+':'+parts.map(p=>`${p.b.id}/${p.stage}/${p.phase?.index??'done'}/${Math.floor((p.phase?.phaseProgress??1)*4)}/${p.b.level}/${['farm','orchard'].includes(p.b.type)?p.crop:0}/${['stockpile','granary','market','windmill','bakery','blacksmith','forester','quarry','ironmine','charcoal'].includes(p.b.type)?p.fills:''}`).join(';');let chunk=this.buildingChunks.get(key);if(chunk?.signature===signature)continue;
 if(!chunk){chunk={static:new T.Group(),dynamic:new T.Group(),parts:[]};this.structures.add(chunk.static);this.animations.add(chunk.dynamic);this.buildingChunks.set(key,chunk);}this.clear(chunk.static);this.clear(chunk.dynamic);chunk.parts=[];chunk.signature=signature;this.rebuilds.buildings++;const source=new T.Group();
 for(const{b,stage,crop,phase}of parts){const cells=footprint(b.type,b.x,b.z,b.rotation,b.legacySize),cx=cells.reduce((a,p)=>a+p[0],0)/cells.length,cz=cells.reduce((a,p)=>a+p[1],0)/cells.length,count=b.type==='wall'?(b.level||1):1;
 for(let level=0;level<count;level++){let mask;if(b.type==='wall')mask=level===count-1?this.wallMask(w,b):15;if(['road','gravel_road','stone_road'].includes(b.type)){mask=0;for(const[dx,dz,bit]of [[-1,0,1],[1,0,2],[0,1,4],[0,-1,8]]){const n=buildingAt(w,b.x+dx,b.z+dz);if(n&&['road','gravel_road','stone_road','gate'].includes(n.type))mask|=bit;}}
 const useRoadFallback=['gravel_road','stone_road'].includes(b.type)&&!metadata?.customAssets?.[b.type+'_'+roadPiece(mask).kind];
 const g=b.type==='quarry'&&(!b.complete||!metadata?.customAssets?.quarry)?quarryVisual({phase:phase?.index??5,progress:phase?.phaseProgress??1,complete:b.complete}):useRoadFallback?roadVisual(b.type,mask,(b.x*17+b.z*29)%3,stage):building(b.type,{stage,mask,inventory:b.inv,crop,detail:this.quality!=='Low'});g.position.set(cx,.006+level*.78,cz);g.rotation.y=b.rotation*Math.PI/2+(g.userData.roadRotation||0);
// Original v0.2.1 GLBs used larger footprints for several assets. Resize
// only their horizontal extent for new buildings; legacy saves keep theirs.
const sourceSize=g.userData.sourceFootprint||
 (b.type==='large_granary'?[2,2]:
 b.type==='quarry'&&(!b.complete||!metadata?.customAssets?.quarry)?[1,1]:
 metadata?.assets?.[b.type]?.footprint||TYPES[b.type].size);
const desiredSize=b.legacySize||TYPES[b.type].size;
g.scale.x*=desiredSize[0]/sourceSize[0];
g.scale.z*=desiredSize[1]/sourceSize[1];
 for(const child of [...g.children])if(child.userData.part==='sails'||child.userData.part==='boat'){g.remove(child);const holder=new T.Group();holder.position.copy(g.position);holder.rotation.copy(g.rotation);holder.scale.copy(g.scale);holder.add(child);chunk.dynamic.add(holder);chunk.parts.push({id:b.id,mesh:child,kind:child.userData.part,baseY:child.position.y});if(child.userData.part==='boat'){child.position.z+=.52;child.position.y-=.19;}else child.rotation.z=this.sailPhase?.get(b.id)||0;}source.add(g);}
 if(!b.complete&&b.progress>0&&b.type!=='quarry'){const scaffold=new T.Group();const[w,h]=TYPES[b.type].size;for(const x of [-w*.4,w*.4])for(const z of [-h*.4,h*.4])box(scaffold,x,.26,z,.025,.52,.025,'#927348');box(scaffold,0,.27,-h*.4,w*.85,.025,.025,'#927348');const delivered=Object.entries(b.delivered).filter(([,n])=>n>0);delivered.slice(0,3).forEach(([r,n],i)=>box(scaffold,-.25+i*.18,.08,0,.13,Math.min(.20,.04+n*.008),.16,r==='stone'?'#a9ab99':'#9d7751'));scaffold.position.set(cx,.006,cz);source.add(scaffold);}}
 this.batch(source,chunk.static,false);}
 this.animateParts=[...this.buildingChunks.values()].flatMap(c=>c.parts);
 }

 snapshot(w){for(const c of w.citizens){let p=this.previous.get(c.id);if(!p){p={x:c.x,z:c.z};this.previous.set(c.id,p);}p.x=c.x;p.z=c.z;}}
 people(w,alpha=1){const count=w.citizens.length;if(!this.peopleBatch||count>this.peopleCapacity){this.clear(this.actors);this.peopleCapacity=Math.max(1500,count);this.peopleBatch={};for(const[name,color,n]of [['body','#ffffff',1],['head','#d4b389',1],['legs','#493c2e',2],['cargo','#c7ad70',1]]){const m=new T.InstancedMesh(cube,material(color),this.peopleCapacity*n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=this.quality==='High';m.frustumCulled=false;this.actors.add(m);this.peopleBatch[name]=m;}this.actorTransform=new T.Object3D();}
 const p=this.peopleBatch,d=this.actorTransform;let legs=0,cargo=0;
 const draw=(mesh,index,x,y,z,yaw,sx,sy,sz)=>{d.position.set(x,y,z);d.rotation.set(0,yaw,0);d.scale.set(sx,sy,sz);d.updateMatrix();mesh.setMatrixAt(index,d.matrix);};
 for(let i=0;i<count;i++){const c=w.citizens[i],old=this.previous.get(c.id)||c,x=T.MathUtils.lerp(old.x,c.x,alpha),z=T.MathUtils.lerp(old.z,c.z,alpha),goal=c.route[0],yaw=goal?Math.atan2(goal.x-c.x,goal.z-c.z):0;draw(p.body,i,x,.11,z,yaw,.075,.105,.055);p.body.setColorAt(i,actorColors[c.id%2]);draw(p.head,i,x,.19,z,yaw,.045,.045,.045);for(const s of [-1,1])draw(p.legs,legs++,x+s*.019,.035,z,yaw,.025,.06,.03);if(c.carry)draw(p.cargo,cargo++,x+Math.sin(yaw)*.055,.105,z+Math.cos(yaw)*.055,yaw,.065,.07,.065);}
 p.body.count=p.head.count=count;p.legs.count=legs;p.cargo.count=cargo;for(const m of Object.values(p))m.instanceMatrix.needsUpdate=true;if(p.body.instanceColor)p.body.instanceColor.needsUpdate=true;
 }
 ghost(type,p,valid,rotation=0){this.clear(this.preview);if(!p)return;const mat=material(valid?'#a4cc7d':'#cf7157');for(const[x,z]of footprint(type,p.x,p.z,rotation)){const mesh=new T.Mesh(cube,mat);mesh.position.set(x,.025,z);mesh.scale.set(.96,.018,.96);this.preview.add(mesh);}}
 asset(type,options={}){this.clear(this.structures);this.clear(this.terrain);this.clear(this.foliage);this.clear(this.overlays);this.clear(this.actors);this.clear(this.animations);this.animateParts=[];const families={residential:['hovel','house','manor'],industry:['forester','quarry','ironmine','charcoal','blacksmith','stockpile'],food:['farm','orchard','granary','windmill','bakery','market','fishing'],castle:['wall','tower','gate','keep'],vegetation:['broadleaf_0','broadleaf_1','broadleaf_2','conifer_0','conifer_1','conifer_2']};const types=families[options.family]||(options.compare?[type,options.compare]:[type]);types.forEach((name,i)=>{const g=building(name,{mask:0});g.position.x=types.length>2?((i%3)-1)*3.7:types.length>1?(i-.5)*3.4:0;g.position.z=types.length>3?(Math.floor(i/3)-.5)*3.7:0;setInspectionMaterial(g,options.mode||'normal');this.structures.add(g);if(options.bounds){const helper=new T.BoxHelper(g,'#d3a665');helper.userData.ownedGeometry=true;helper.userData.ownedMaterial=true;this.overlays.add(helper);}});const width=types.length>2?13:options.compare?8:5;box(this.terrain,0,-.06,0,width,.12,5,'#91a47a');if(options.grid!==false){const grid=new T.GridHelper(width,width,'#6a805c','#92a47c');grid.position.y=.005;grid.userData.ownedGeometry=true;grid.userData.ownedMaterial=true;this.overlays.add(grid);}if(options.citizens!==false)for(let i=0;i<3;i++){const c=building('citizen');c.position.set(-.55+i*.22,0,1.25);this.overlays.add(c);}this.target.set(0,type==='keep'?1:.4,0);this.zoomTarget=this.zoom=types.length>2?5.2:options.compare?3.3:type==='keep'?2.6:1.55;this.updateCamera();}
 setAngle(angle){const angles={front:[0,.15],rear:[Math.PI,.15],left:[-Math.PI/2,.15],right:[Math.PI/2,.15],top:[0,1.5],isometric:[.66,.55],gameplay:[.72,.72]};[this.yaw,this.pitch]=angles[angle]||angles.isometric;this.updateCamera();}
 capture(){return this.canvas.toDataURL('image/png');}
 render(dt=0,cosmeticTime=0,simulationActive=true){this.updateMotion(dt);waterMat.uniforms.time.value=cosmeticTime;for(const a of this.animateParts){if(a.kind==='sails'&&simulationActive&&this.activeJobs?.has(a.id)){a.mesh.rotation.z+=dt*.6;if(!this.sailPhase)this.sailPhase=new Map();this.sailPhase.set(a.id,a.mesh.rotation.z);}else if(a.kind==='boat'&&simulationActive&&this.activeJobs?.has(a.id))a.mesh.position.y=a.baseY-.19+Math.sin(cosmeticTime*.7)*.009;}this.renderer.render(this.scene,this.camera);return {calls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles,rebuilds:this.rebuilds,geometries:this.renderer.info.memory.geometries,textures:this.renderer.info.memory.textures};}
}
