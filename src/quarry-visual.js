// Lightweight quarry construction that is local to each neighbouring rock face.
// Rock stays permanently intact (infinite stone); four entrances may exist at once.
// Local forward is -Z. The simulation supplies per-building quarter-turn rotation.
import * as T from 'three';
import {box,material} from './model-library.js';
const dark=material('#262b2a');
function beam(g,a,b,width=.055,color='#876140'){
 const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);
 const mesh=box(g,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,width,v.length(),width,color);
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
 return mesh;
}
function batteredStone(g,x,y,z,s){
 const m=box(g,x,y,z,s,.12,s*.72,Math.abs(x)>.3?'#8b9699':'#b0b8b6');m.rotation.y=x*.37;
}
function workingPlatform(g,x){
 const wood='#b99364',brace='#9a7049';
 // Work-height platform, not a free-standing tower. Clear centre aisle.
 for(const z of [-.49,-.10])beam(g,[x,.03,z],[x,.47,z],.045,brace);
 for(let i=0;i<4;i++)box(g,x,.46,-.40+i*.087,.20,.035,.078,i%2?'#c4a477':wood);
 beam(g,[x,.09,-.49],[x,.43,-.10],.035,brace);
 beam(g,[x,.43,-.49],[x,.09,-.10],.035,brace);
 const dir=x<0?-1:1;
 for(let i=0;i<3;i++){
   const y=.08+i*.105;
   box(g,x+dir*(.12+i*.095),y,-.07,.18,.029,.095,wood);
 }
 beam(g,[x+dir*.18,.035,-.04],[x,.46,-.10],.035,brace);
 beam(g,[x,.50,-.49],[x,.50,-.10],.025,wood);
}
export function quarryEntrance(phase,completed=false){
 const g=new T.Group(),stage=completed?5:phase.index;
 // The mining area comes toward the rock, rather than creating a detached shed.
 if(stage>=0){
   for(const [x,z] of [[-.34,-.12],[.34,-.08],[-.26,.07],[.29,.17]]){
     const m=box(g,x,.012,z,.13,.025,.11,'#9d947f');m.rotation.y=x*.3;
   }
 }
 if(stage>=2||completed){
   // Recess illusion, placed immediately in front of the resource face.
   const cave=new T.Mesh(new T.PlaneGeometry(.57,.65),dark);
   cave.position.set(0,.37,-.506);g.add(cave);
   for(const x of [-.34,.34]){batteredStone(g,x,.20,-.489,.17);batteredStone(g,x,.36,-.49,.15);}
   for(let i=0;i<3;i++)batteredStone(g,-.2+i*.19,.73,-.49,.20);
 }
 if(stage>=3||completed){
   const post='#765131',edge='#9d744b';
   for(const x of [-.32,.32]){
     beam(g,[x,.02,-.39],[x,.79,-.39],.088,post);
     beam(g,[x,.03,-.38],[x,.51,-.15],.054,edge);
   }
   beam(g,[-.39,.78,-.38],[.39,.78,-.38],.105,post);
   beam(g,[-.36,.75,-.12],[.36,.75,-.12],.075,post);
   for(let i=0;i<6;i++){
     const x=-.32+i*.125;
     const plank=box(g,x,.81,-.25,.117,.035,.38,i%3===0?'#9b724b':'#ac8458');plank.rotation.z=(i%2?-.008:.012);
   }
   // Timber shelter projects only a short distance beyond the entrance.
   for(let i=0;i<4;i++)box(g,-.31+i*.205,.14,-.07,.175,.034,.09,i%2?'#96734e':'#b08c60');
   for(let i=0;i<5;i++){
     const x=(i%2?-.40:.39)+((i%3)-1)*.04,z=.12+Math.floor(i/2)*.09;
     const pebble=box(g,x,.035,z,.065,.045,.09,i%2?'#869094':'#a5abad');pebble.rotation.y=i*.61;
   }
 }
 if(!completed&&stage>=1&&stage<=3){
   workingPlatform(g,-.52);
   workingPlatform(g,.52);
 }
 return g;
}
