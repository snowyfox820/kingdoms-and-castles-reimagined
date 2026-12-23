import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export {box,material} from './assets.js'; // Visual fallback and overlays.
const models=new Map();
export let metadata=null;
const roadKinds=new Set(['road','gravel_road','stone_road']);
function rotated(mask){
  // WEST(1) -> SOUTH(4), EAST(2) -> NORTH(8),
  // SOUTH(4) -> EAST(2), NORTH(8) -> WEST(1)
  return ((mask&1)?4:0)|((mask&2)?8:0)|((mask&4)?2:0)|((mask&8)?1:0);
}
export function roadPiece(mask){
  if(mask===0)return {kind:'solo',turns:0};
  const n=[1,2,4,8].filter(bit=>mask&bit).length;
  const kind=['solo','dead',null,'t','cross'][n]||'straight';
  const base=n===1?4:n===2?((mask===3||mask===12)?12:6):n===3?7:15;
  const piece=n===2?((mask===3||mask===12)?'straight':'corner'):kind;
  let value=base;
  for(let turns=0;turns<4;turns++,value=rotated(value))
    if(value===mask)return {kind:piece,turns};
  return {kind:piece,turns:0};
}
function prepModel(root){
  root.traverse(o=>{if(!o.isMesh)return;
    o.castShadow=true;o.receiveShadow=true;
    if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];
      for(const m of mats){m.roughness=1;m.metalness=0;}
    }
  });
}
async function loadCustomModels(){
  const manifestUrl=new URL('../assets/custom/manifest.json?v=023a',import.meta.url);
  let response;
  try{response=await fetch(manifestUrl);}catch{return;}
  if(!response.ok)return;
  const manifest=await response.json();
  if(manifest.version!==1||!manifest.models||typeof manifest.models!=='object')throw Error('Bad custom asset manifest');
  const loader=new GLTFLoader();
  const loaded={};
  for(const[name,entry]of Object.entries(manifest.models)){
    if(!/^[a-z0-9_]+$/.test(name)||!entry.file||!/^[a-z0-9_\-]+\.glb$/i.test(entry.file))continue;
    try{
      const url=new URL('../assets/custom/'+entry.file+'?v=023a',import.meta.url);
      const gltf=await loader.loadAsync(url.href),scene=gltf.scene;
      prepModel(scene);
      const box=new T.Box3().setFromObject(scene),dim=new T.Vector3();box.getSize(dim);
      if(!Number.isFinite(dim.x)||dim.x<=.001||dim.z<=.001)throw Error('Empty or degenerate bounds');
      const footprint=entry.footprint||[1,1];
      const scale=Math.min(Math.max(.01,(footprint[0]-.08)/dim.x),Math.max(.01,(footprint[1]-.08)/dim.z));
      const center=new T.Vector3();box.getCenter(center);
      scene.scale.multiplyScalar(scale);
      scene.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
      const root=new T.Group();root.name=name;root.add(scene);root.userData.custom=true;root.userData.sourceFootprint=footprint;
      if(name==='granary')models.set('_new_granary',root);
   models.set(name,root);loaded[name]=true;
    }catch(error){console.warn('Custom asset skipped:',name,error);}
  }
  metadata.customAssets=loaded;
}
export async function loadModels(){
 const started=performance.now();
 const loader=new GLTFLoader();
 const [gltf,meta]=await Promise.all([
   loader.loadAsync(new URL('../assets/v021/catalogue.glb?v=021e',import.meta.url).href),
   fetch(new URL('../assets/v021/metadata.json?v=021e',import.meta.url)).then(r=>{if(!r.ok)throw Error('Asset metadata unavailable');return r.json();})
 ]);
 metadata=meta;
 for(const name of Object.keys(meta.assets)){
   const root=gltf.scene.getObjectByName(name);
   if(!root)throw Error('Missing exported asset: '+name);
   prepModel(root);
   root.traverse(o=>{
     if(o.isMesh&&o.name.includes('__sails')){
       o.geometry=o.geometry.clone();
       o.geometry.translate(0,-.91,.49);
       o.position.set(0,.91,-.49);
     }
   });
   models.set(name,root);
   if(name==='granary')models.set('_legacy_granary',root);
 }
 await loadCustomModels();
 metadata.loadMs=performance.now()-started;
 return metadata;
}
export function building(type,state={}){
 let key=type==='large_granary'?(models.has('large_granary')?'large_granary':'_legacy_granary'):
   roadKinds.has(type)&&state.mask!==undefined?type+'_'+state.mask:type;
 let rotation=0;
 if(roadKinds.has(type)&&state.mask!==undefined){
   const p=roadPiece(state.mask),candidate=type+'_'+p.kind;
   if(models.has(candidate)){key=candidate;rotation=p.turns*Math.PI/2;}
   else if(!models.has(key)&&type!=='road')key='road_'+state.mask;
 }
 const template=models.get(key)||models.get(type)||models.get('road');
 if(!template)throw Error('Unloaded Blender asset '+key);
 const root=template.clone(true);
 if(type==='large_granary'&&!root.userData.sourceFootprint)root.userData.sourceFootprint=[2,2];
 root.position.set(0,0,0);root.rotation.set(0,0,0);
 root.scale.set(1,1,1);
 root.userData.roadRotation=rotation;
 const stage=state.stage??4;
 const meshes=[];root.traverse(o=>{if(o.isMesh)meshes.push(o);});
 for(const mesh of meshes){
   const part=mesh.name.split('__')[1]||mesh.userData.part||(
     /foundation|base|floor/i.test(mesh.name)?'foundation':
     /roof|tile|sail/i.test(mesh.name)?'roof':
     /wall|beam|frame|column|door/i.test(mesh.name)?'structure':'detail'
   );
   let visible=part==='foundation'||stage>=({
     structure:1,roof:2,detail:3,parapet:3,sails:3,
     crop:3,fruit:3,boat:3
   }[part]??3);
   if(part.startsWith('stock_')&&state.inventory){
     const r=part.slice(6);
     visible=stage>=3&&(state.inventory[r]||0)>0;
     if(visible)mesh.scale.y=.5+Math.min(1,(state.inventory[r]||0)/30)*.5;
   }
   if(part==='crop'&&state.crop!==undefined){
     visible=visible&&state.crop>0;
     mesh.scale.y=[0,.28,.60,1,.15][state.crop];
     mesh.userData.tint=state.crop<3?'#89bd61':'#ffffff';
   }
   if(part==='fruit'&&state.crop!==undefined)visible=visible&&state.crop===3;
   if(state.detail===false&&['detail','fruit'].includes(part))visible=false;
   if(!visible)mesh.parent.remove(mesh);
   else mesh.userData.part=part;
 }
 return root;
}
export function setInspectionMaterial(root,mode){
 root.traverse(o=>{
   if(!o.isMesh)return;
   if(!o.userData.originalMaterial)o.userData.originalMaterial=o.material;
   if(mode==='normal'){o.material=o.userData.originalMaterial;return;}
   const old=o.userData.inspectionMaterial;if(old)old.dispose();
   o.material=mode==='silhouette'?
     new T.MeshBasicMaterial({color:'#202c2b'}):
     mode==='wireframe'?
     new T.MeshBasicMaterial({color:'#4f7665',wireframe:true}):
     new T.MeshStandardMaterial({color:'#c8c8c0',roughness:1});
   o.userData.inspectionMaterial=o.material;
 });
}
