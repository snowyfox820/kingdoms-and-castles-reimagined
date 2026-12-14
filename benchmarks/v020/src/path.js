import {footprint} from './catalog.js';
const caches=new WeakMap();
export function path(w,x,z,goal){let cache=caches.get(w);if(!cache||cache.revision!==w.revision){cache={revision:w.revision,routes:new Map(),blocked:new Set(),roads:new Set()};for(const b of w.buildings)for(const [a,c]of footprint(b.type,b.x,b.z,b.rotation)){if(b.type==='road'||b.type==='gate')cache.roads.add(c*48+a);else cache.blocked.add(c*48+a);}caches.set(w,cache);}
const start=Math.round(z)*48+Math.round(x),targets=new Set();if(typeof goal==='number')targets.add(goal);else for(const[a,c]of footprint(goal.type,goal.x,goal.z,goal.rotation))for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=a+dx,nz=c+dz,k=nz*48+nx;if(nx>=0&&nx<48&&nz>=0&&nz<48&&w.tiles[k]?.land&&!cache.blocked.has(k))targets.add(k);}
const key=start+':'+[...targets].join(',');if(cache.routes.has(key))return cache.routes.get(key).map(p=>({...p}));
if(targets.has(start))return [];
const cost=new Map([[start,0]]),prev=new Map(),open=[start],done=new Set();let end=null;while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(cost.get(open[i])<cost.get(open[bi]))bi=i;const k=open.splice(bi,1)[0];if(done.has(k))continue;if(targets.has(k)){end=k;break;}done.add(k);for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=k%48+dx,nz=Math.floor(k/48)+dz,n=nz*48+nx;if(nx<0||nz<0||nx>=48||nz>=48||!w.tiles[n]?.land||cache.blocked.has(n))continue;const c=cost.get(k)+(cache.roads.has(n)?.5:1);if(c<(cost.get(n)??Infinity)){cost.set(n,c);prev.set(n,k);open.push(n);}}}
if(end===null)return null;const result=[];for(let k=end;k!==start;k=prev.get(k))result.unshift({x:k%48,z:Math.floor(k/48)});if(cache.routes.size>1200)cache.routes.clear();cache.routes.set(key,result);return result.map(p=>({...p}));}

