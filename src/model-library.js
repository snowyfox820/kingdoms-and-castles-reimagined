import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export {box,material} from './assets.js'; // Simple editor/terrain overlays; architecture originates in Blender.
const models=new Map();export let metadata=null;
export async function loadModels(){
 const started=performance.now();const [gltf,meta]=await Promise.all([new GLTFLoader().loadAsync(new URL('../assets/v021/catalogue.glb?v=021d',import.meta.url).href),fetch(new URL('../assets/v021/metadata.json?v=021d',import.meta.url)).then(r=>{if(!r.ok)throw Error('Asset metadata unavailable');return r.json();})]);
 metadata=meta;
 for(const name of Object.keys(meta.assets)){const root=gltf.scene.getObjectByName(name);if(!root)throw Error(`Missing exported asset: ${name}`);root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.material.roughness=1;o.material.flatShading=true;o.material.metalness=0;if(o.name.includes('__sails')){o.geometry=o.geometry.clone();o.geometry.translate(0,-.91,.49);o.position.set(0,.91,-.49);}}});models.set(name,root);}
 metadata.loadMs=performance.now()-started;return metadata;
}
export function building(type,state={}){
 const key=['wall','road'].includes(type)&&state.mask!==undefined?type+'_'+state.mask:type,template=models.get(key)||models.get(type);if(!template)throw Error(`Unloaded Blender asset ${key}`);
 const root=template.clone(true);root.position.set(0,0,0);root.rotation.set(0,0,0);root.scale.set(1,1,1);
 const stage=state.stage??4;
 for(const mesh of [...root.children]){const part=mesh.name.split('__')[1]||'detail';let visible=part==='foundation'||stage>=({structure:1,roof:2,detail:3,parapet:3,sails:3,crop:3,fruit:3,boat:3}[part]??3);
 if(part.startsWith('stock_')&&state.inventory){const r=part.slice(6);visible=stage>=3&&(state.inventory[r]||0)>0;if(visible)mesh.scale.y=.5+Math.min(1,(state.inventory[r]||0)/30)*.5;}
 if(part==='crop'&&state.crop!==undefined){visible=visible&&state.crop>0;mesh.scale.y=[0,.28,.60,1,.15][state.crop];mesh.userData.tint=state.crop<3?'#89bd61':'#ffffff';}
 if(part==='fruit'&&state.crop!==undefined)visible=visible&&state.crop===3;
 if(state.detail===false&&['detail','fruit'].includes(part))visible=false;
 if(!visible)root.remove(mesh);else mesh.userData.part=part;
 }
 return root;
}
export function setInspectionMaterial(root,mode){root.traverse(o=>{if(!o.isMesh)return;if(!o.userData.originalMaterial)o.userData.originalMaterial=o.material;
 if(mode==='normal'){o.material=o.userData.originalMaterial;return;}
 const old=o.userData.inspectionMaterial;if(old)old.dispose();
 o.material=mode==='silhouette'?new T.MeshBasicMaterial({color:'#202c2b'}):mode==='wireframe'?new T.MeshBasicMaterial({color:'#4f7665',wireframe:true}):new T.MeshStandardMaterial({color:'#c8c8c0',roughness:1});o.userData.inspectionMaterial=o.material;});}
