import {footprint} from './catalog.js';
const caches=new WeakMap();
class Heap{
 constructor(){this.items=[];this.order=0;}
 push(k,p){const v={k,p,order:this.order++};let i=this.items.length;this.items.push(v);while(i){const parent=(i-1)>>1;if(this.less(this.items[parent],v))break;this.items[i]=this.items[parent];i=parent;}this.items[i]=v;}
 less(a,b){return a.p<b.p||(a.p===b.p&&a.order<b.order);}
 pop(){if(!this.items.length)return null;const top=this.items[0],last=this.items.pop();if(this.items.length){let i=0;while(i*2+1<this.items.length){let child=i*2+1;if(child+1<this.items.length&&this.less(this.items[child+1],this.items[child]))child++;if(this.less(last,this.items[child]))break;this.items[i]=this.items[child];i=child;}this.items[i]=last;}return top.k;}
}
export function path(w,x,z,goal){let cache=caches.get(w);if(!cache||cache.revision!==w.revision){cache={revision:w.revision,routes:new Map(),blocked:new Set(),roads:new Set()};for(const b of w.buildings)for(const[a,c]of footprint(b.type,b.x,b.z,b.rotation)){if(b.type==='road'||b.type==='gate')cache.roads.add(c*48+a);else cache.blocked.add(c*48+a);}caches.set(w,cache);}
const start=Math.round(z)*48+Math.round(x),targets=new Set();if(typeof goal==='number'){if(!w.tiles[goal]?.land||cache.blocked.has(goal))return null;targets.add(goal);}else for(const[a,c]of footprint(goal.type,goal.x,goal.z,goal.rotation))for(const[dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=a+dx,nz=c+dz,k=nz*48+nx;if(nx>=0&&nx<48&&nz>=0&&nz<48&&w.tiles[k]?.land&&!cache.blocked.has(k))targets.add(k);}
if(!targets.size)return null;if(targets.has(start))return [];const key=start+':'+[...targets].join(',');if(cache.routes.has(key))return cache.routes.get(key).map(p=>({...p}));
const targetList=[...targets],heuristic=k=>.5*Math.min(...targetList.map(t=>Math.abs(k%48-t%48)+Math.abs(Math.floor(k/48)-Math.floor(t/48))));const cost=new Float64Array(2304);cost.fill(Infinity);cost[start]=0;const prev=new Int32Array(2304);prev.fill(-1);const open=new Heap(),done=new Uint8Array(2304);open.push(start,heuristic(start));let end=null;
while(open.items.length){const k=open.pop();if(done[k])continue;if(targets.has(k)){end=k;break;}done[k]=1;for(const[dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=k%48+dx,nz=Math.floor(k/48)+dz,n=nz*48+nx;if(nx<0||nz<0||nx>=48||nz>=48||!w.tiles[n]?.land||cache.blocked.has(n))continue;const next=cost[k]+(cache.roads.has(n)?.5:1);if(next<cost[n]){cost[n]=next;prev[n]=k;open.push(n,next+heuristic(n));}}}
if(end===null)return null;const result=[];for(let k=end;k!==start;k=prev[k])result.unshift({x:k%48,z:Math.floor(k/48)});if(cache.routes.size>2400)cache.routes.clear();cache.routes.set(key,result);return result.map(p=>({...p}));}
