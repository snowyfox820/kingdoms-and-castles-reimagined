// Export the exact original runtime geometry, grouped by material, for Blender inspection.
import * as T from 'three';
import {building} from '../src/assets.js';
import {TYPES} from '../src/catalog.js';
import {mkdir,writeFile} from 'node:fs/promises';
const models={};
for(const type of Object.keys(TYPES)){
 const g=building(type);g.updateMatrixWorld(true);const groups=new Map();
 g.traverse(mesh=>{if(!mesh.isMesh)return;const geo=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry;
 const pos=geo.getAttribute('position'),materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
 const ranges=geo.groups.length?geo.groups:[{start:0,count:pos.count,materialIndex:0}];
 for(const range of ranges){const mat=materials[range.materialIndex]||materials[0],key=mat.color.getHexString();if(!groups.has(key))groups.set(key,{color:[mat.color.r,mat.color.g,mat.color.b],positions:[]});const out=groups.get(key).positions;
 for(let n=range.start;n<range.start+range.count;n++){const v=new T.Vector3().fromBufferAttribute(pos,n).applyMatrix4(mesh.matrixWorld);out.push(+v.x.toFixed(5),+v.y.toFixed(5),+v.z.toFixed(5));}}
 if(mesh.geometry.index)geo.dispose();});models[type]=[...groups.values()];
}
await mkdir('assets',{recursive:true});await writeFile('assets/meshes.json',JSON.stringify(models));console.log(`Exported ${Object.keys(models).length} original models`);
