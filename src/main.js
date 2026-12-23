import{View}from'./render.js?v=023a';
import{loadModels,metadata}from'./model-library.js?v=023a';
import{createWorld,place,validate,demolish,step,encode,decode,TYPES,RESOURCES,summary,calendar,warnings,buildingAt,upgrade,markHarvest}from'./world.js?v=023a';
import{createDemo}from'./demos.js?v=023a';
import{constructionState}from'./construction.js';
import{fixture as benchmarkFixture}from'../tools/benchmark-fixtures.mjs';
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),inspect=params.get('inspect'),demo=params.get('demo');
const stress=Number(params.get('stress')||0),stressPopulation={1:8,25:40,100:150,250:400,500:1000}[stress];if(stress&&!stressPopulation)throw Error('Unsupported benchmark size');
let world=stress?benchmarkFixture(stress,stressPopulation):demo?createDemo(demo):createWorld(),tool=null,rotation=0,hover=null,speed=demo||stress?0:1,selected=null,category='Town',last=performance.now(),acc=0,refreshAt=0,renderSyncAt=0,benchmark=null,view,cosmeticTime=0,autoCooldown=0,autoFrames=[];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function notice(s){if($('notice').textContent!==s)$('notice').textContent=s;}
function inventory(inv){return RESOURCES.filter(r=>inv[r]>0).map(r=>`${Math.floor(inv[r])} ${r}`).join(' · ')||'Empty';}
function download(name,content,type='application/json'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function fitHUD(){document.documentElement.style.setProperty('--build-height',$('build').getBoundingClientRect().height+'px');}
window.addEventListener('resize',fitHUD);
function palette(){
 const emblems={Town:'♜',Food:'✿',Industry:'⚒',Defence:'⚔',Harvest:'♣',Demolish:'✕'};
 const categoryButton=(c,title=c,cls='')=>`<button data-category="${c}" class="${cls|| (category===c?'selected':'')}" title="${title}"><span class="category-emblem" aria-hidden="true">${emblems[c]}</span><span>${c==='Harvest'?'Harvest trees':c}</span></button>`;
 $('categories').innerHTML=['Town','Food','Industry','Defence'].map(c=>categoryButton(c)).join('')+categoryButton('Harvest','Mark trees for manual timber harvesting')+categoryButton('Demolish','Cancel construction or demolish a building','demolish');
 $('categories').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.category==='Harvest'){select('harvest');return;}if(b.dataset.category==='Demolish'){select('demolish');return;}category=b.dataset.category;palette();});
 $('tools').innerHTML=Object.entries(TYPES).filter(([t,d])=>d.category===category&&t!=='keep').map(([t,d])=>`<button data-tool="${t}" aria-label="${d.name.replace('Timber ','')} ${inventory(d.cost)}" class="${tool===t?'selected':''}" title="${d.name}: ${inventory(d.cost)}. ${d.recipe?'Produces '+inventory(d.recipe):d.beds?d.beds+' beds':d.storage?'Local storage':d.service?'Town service':'Settlement infrastructure'}"><img src="assets/v021/${t.endsWith('_road')?'road':t}.png?v=023a" alt="" width="78" height="59"><strong>${d.name.replace('Timber ','').replace('Castle ','').replace('Starting ','')}</strong><span class="cost">${Object.entries(d.cost).map(([r,n])=>n+({wood:'w',stone:'s',tools:'t'}[r]||r)).join(' · ')}</span></button>`).join('');
 $('tools').querySelectorAll('button').forEach(b=>b.onclick=()=>select(b.dataset.tool));updateAvailability();requestAnimationFrame(fitHUD);
}
function updateAvailability(){const s=summary(world);document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('unavailable',Object.entries(TYPES[b.dataset.tool].cost).some(([r,n])=>s[r]<n)));}
function select(t){tool=t;selected=null;palette();notice(t==='harvest'?'Mark standing trees. Available workers harvest and haul timber without a forester.':t==='demolish'?'Click a structure to cancel or demolish. Keep is protected.':t?`${TYPES[t].name} · Choose clear land · R rotates`:'Click a building or citizen to inspect.');view.ghost('road',null,false);panel();}
let lastPanel='';
function panel(){if(inspect)return;const b=world.buildings.find(b=>b.id===selected?.building),c=world.citizens.find(c=>c.id===selected?.citizen);let html='';if(!b&&!c){$('intro').hidden=true;lastPanel='';return;}$('intro').hidden=false;
if(b){const d=TYPES[b.type];$('panel-label').textContent=b.complete?'BUILDING INSPECTOR':'CONSTRUCTION SITE';$('panel-title').textContent=d.name;
html=`<img class="building-thumb" alt="${d.name}" src="assets/v021/${b.type}.png?v=023a"><dl><dt>Status</dt><dd>${b.complete?'Operational':'Under construction'}</dd>${d.beds?`<dt>Residents</dt><dd>${world.citizens.filter(c=>c.home===b.id).length} / ${d.beds}</dd>`:''}${d.workers?`<dt>Worker limit</dt><dd>${b.workers}</dd><dt>Active workers</dt><dd>${world.citizens.filter(c=>c.job===b.id).length}</dd>`:''}${b.type==='wall'?`<dt>Wall levels</dt><dd>${b.level} / 4</dd>`:''}</dl>`;
if(!b.complete){const phase=constructionState(b),builders=world.citizens.filter(c=>c.task?.kind==='build'&&c.task.building===b.id).length;
html+=`<div class="construction-phase"><strong>Phase ${phase.index+1} of ${phase.count}: ${esc(phase.name)}</strong><progress max="${phase.work}" value="${b.progress}"></progress><p>${Math.round(phase.overallProgress*100)}% built · ${builders?builders+' builder working':phase.ready?'Waiting for a builder':'Waiting for materials'}</p><p>At site: ${inventory(b.delivered)}<br>Current phase requires: ${inventory(phase.required)}</p>${Object.keys(phase.missing).length?`<p class="construction-waiting">Still needed: ${inventory(phase.missing)}</p>`:''}</div>`;}else{html+=`<div class="inventory">Local inventory<br>${inventory(b.inv)}</div><p>Storage: ${Object.values(b.inv).reduce((a,n)=>a+n,0)} / ${d.capacity}</p>`;if(d.recipe)html+=`<p>Per batch: ${inventory(d.recipe)}<br>${d.inputs?'Consumes: '+inventory(d.inputs)+'<br>':''}${d.period/10} seconds of work, plus walking.<br>Produced so far: ${inventory(b.produced)}</p><button id="work-toggle">${b.workers?'Pause production':'Resume production'}</button>`;if(b.type==='farm')html+=`<button id="crop-toggle">Crop: ${b.mode==='grain'?'grain':'food'} (click to change)</button>`;if(['hovel','house'].includes(b.type))html+='<button id="upgrade">Upgrade housing</button>';if(b.type==='keep')html+=`<p>Annual tax: ${world.tax} gold / person</p><button id="tax-down">Lower tax</button><button id="tax-up">Raise tax</button>`;if(b.blocked)html+=`<p>${esc(b.blocked)}</p>`;}
}else if(c){$('panel-label').textContent='CITIZEN INSPECTOR';$('panel-title').textContent=c.name;html=`<dl><dt>Age</dt><dd>${c.age}</dd><dt>Health</dt><dd>${Math.round(c.health)}%</dd><dt>Hunger</dt><dd>${c.hunger}%</dd><dt>Happiness</dt><dd>${c.happiness}%</dd><dt>Home</dt><dd>${c.home?'#'+c.home:'Homeless'}</dd><dt>Employment</dt><dd>${c.job?'Building #'+c.job:'General worker'}</dd><dt>Task</dt><dd>${c.task?.kind||'Available'}</dd></dl><p>Carrying: ${c.carry?c.carry.qty+' '+c.carry.resource:'Nothing'} (capacity ${c.capacity})</p><p>Happiness reasons: ${Object.entries(c.factors||{}).map(([r,n])=>`${r} ${n>0?'+':''}${n}`).join(', ')}</p>`;
}else{const s=summary(world);$('panel-label').textContent='YOUR FIRST SETTLEMENT';$('panel-title').textContent='Build a place to belong';html=`<p>Eight settlers, an island and a new beginning.</p><ul>${[[world.buildings.some(b=>b.complete&&TYPES[b.type].beds&&b.type!=='keep'),'Build housing'],[world.buildings.filter(b=>b.complete&&TYPES[b.type].recipe?.food).length>=2,'Finish two food producers'],[world.ledger.produced.wood>0,'Harvest timber'],[world.ledger.produced.stone>0,'Quarry stone'],[s.population>8,'Welcome new citizens'],[world.buildings.some(b=>b.complete&&b.type==='wall'),'Build a castle wall']].map(([ok,s])=>`<li>${ok?'✓':'○'} ${s}</li>`).join('')}</ul><p>Click buildings to manage workers. Click citizens to see their needs.</p>`;}
if(html===lastPanel)return;lastPanel=html;$('details').innerHTML=html;
if($('work-toggle'))$('work-toggle').onclick=()=>{b.workers=b.workers?0:TYPES[b.type].workers;notice(b.workers?'Production resumed; waiting workers will take jobs.':'New production paused. Current batches will finish.');panel();};
if($('crop-toggle'))$('crop-toggle').onclick=()=>{b.mode=b.mode==='grain'?'food':'grain';panel();};
if($('upgrade'))$('upgrade').onclick=()=>{notice(upgrade(world,b.id)||'Housing upgrade queued; citizens will deliver materials.');view.buildings(world);panel();};
if($('tax-down'))$('tax-down').onclick=()=>{world.tax=Math.max(0,world.tax-1);panel();};if($('tax-up'))$('tax-up').onclick=()=>{world.tax=Math.min(4,world.tax+1);panel();};
}const resourceIcons={food:'●',wood:'▰',stone:'◆',gold:'◉',iron:'⬡',charcoal:'●',tools:'⚒',grain:'≋',flour:'◇'};
const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
const seasonDetails={
 Spring:'The growing season is active. Farms and orchards can produce when supplied with workers.',
 Summer:'Fields remain productive when staffed. Maintain food supplies before winter.',
 Autumn:'The last growing months. Build up reserves for the winter dormancy.',
 Winter:'Farms and orchards stop starting new production. Stored food remains essential.'
};
let lastMoods='';
function renderMoods(){
 const groups={Peasants:[],Crafters:[],Guards:[]};
 const roles=new Map(world.buildings.map(b=>[b.id,b.type]));
 const peasantTypes=new Set(['farm','orchard','forester','quarry','fishing']);
 for(const c of world.citizens){
  const type=roles.get(c.job);
  const group=type&&TYPES[type]?.category==='Defence'?'Guards':type&&!peasantTypes.has(type)?'Crafters':'Peasants';
  groups[group].push(c);
 }
 const notes={Peasants:'Farmers, gatherers and unassigned settlers.',Crafters:'Artisans and workshop workers.',Guards:'Assigned defenders. No fabricated guard scores.'};
 const html=Object.entries(groups).map(([name,people])=>{
  const score=people.length?Math.round(people.reduce((n,c)=>n+c.happiness,0)/people.length):null;
  const keys=[...new Set(people.flatMap(c=>Object.keys(c.factors||{})))];
  const factors=keys.map(k=>({name:k,value:Math.round(people.reduce((n,c)=>n+(c.factors?.[k]||0),0)/people.length)})).sort((a,b)=>Math.abs(b.value)-Math.abs(a.value));
  const lines=factors.map(f=>`<span class="${f.value>=0?'positive':'negative'}"><em>${esc(f.name)}</em><b>${f.value>=0?'+':''}${f.value}</b></span>`).join('');
  return `<div class="mood-group" tabindex="0" aria-label="${name}: ${score===null?'No residents':score+'% happiness'}"><b>${score===null?'—':score+'%'}</b><small>${name}</small><div class="mood-tip"><strong>${name}: ${score===null?'No residents':score+'%'}</strong><p>${notes[name]} ${people.length} residents.</p>${lines||'<p>Assign residents to this group to see their actual happiness factors.</p>'}</div></div>`;
 }).join('');
 if(html!==lastMoods){$('mood-groups').innerHTML=html;lastMoods=html;}
}
function stats(){if(inspect)return;const s=summary(world),date=calendar(world);
 if(!$('population'))$('resources').innerHTML='<div class="settlement-figures"><span title="Residents and beds"><i class="resource-icon">♟</i><b id="population"></b><small>People / beds</small></span><span title="Overall happiness"><b id="happiness"></b><small>Happy</small></span></div><div id="mood-groups" aria-label="Citizen happiness by group"></div><div id="resource-list">'+RESOURCES.map(r=>`<span id="resource-${r}" title="${r} held in local inventories and carried by workers"><i class="resource-icon">${resourceIcons[r]}</i><b id="${r}"></b><small class="resource-name">${r}</small></span>`).join('')+'</div><b id="count" hidden></b>';
 $('population').textContent=`${s.population} / ${s.beds}`;$('happiness').textContent=s.happy+'%';$('count').textContent=world.buildings.length;
 renderMoods();
 for(const r of RESOURCES){const basic=['food','wood','stone','gold'].includes(r),relevant=s[r]>0||world.buildings.some(b=>TYPES[b.type].recipe?.[r]);$('resource-'+r).hidden=!basic&&!relevant;$(r).textContent=Math.floor(s[r]);}
 $('date').textContent=`Year ${date.year} · ${monthNames[date.month-1]}`;
 $('season-wheel').style.setProperty('--season-angle',(-135+(Math.floor((date.month-1)/3)*90))+'deg');
 $('season-tooltip').innerHTML='<strong>'+date.season+' · '+monthNames[date.month-1]+'</strong>'+seasonDetails[date.season];
 $('intro').style.top='76px';
 const alerts=warnings(world).filter(s=>!s.startsWith('Settlement stable'));const html=alerts.map(s=>`<p>${esc(s)}</p>`).join('');$('alerts').hidden=!alerts.length;if($('warnings').innerHTML!==html)$('warnings').innerHTML=html;$('warning-summary').textContent=alerts.length?alerts[0].split(':')[0]:'Steward’s report';
 const events=world.events.map(e=>`<p>Year ${1+Math.floor(e.tick/2400)} · ${esc(e.text)}</p>`).join('');if($('events').innerHTML!==events)$('events').innerHTML=events;updateAvailability();panel();
}
function setSpeed(n){speed=n;document.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('selected',+b.dataset.speed===n));}
function restore(text){world=decode(text);selected=null;tool=null;acc=0;$('seed').value=world.seed;view.previous.clear();view.world(world);stats();notice('Kingdom restored.');}
function studio(){for(const id of ['intro','resources','build','alerts','time','tutorial','notice'])$(id).hidden=true;$('inspect-panel').hidden=false;
 const entries=Object.keys(metadata.assets),name=t=>TYPES[t]?.name||t.replaceAll('_',' ');$('asset').innerHTML=entries.map(t=>`<option value="${t}">${name(t)}</option>`).join('');$('compare').innerHTML='<option value="">None</option>'+entries.map(t=>`<option value="${t}">${name(t)}</option>`).join('');$('asset').value=metadata.assets[inspect]?inspect:'house';if(params.get('compare'))$('compare').value=params.get('compare');
 function show(){const t=$('asset').value,meta=metadata.assets[t],hidden=$('recognition').checked;$('asset-title').textContent=hidden?'Which building is this?':name(t);$('reveal').hidden=!hidden;
 view.asset(t,{compare:$('compare').value,mode:$('inspection-mode').value,grid:$('footprint').checked,bounds:$('bounds').checked,citizens:$('scale-reference').checked,family:$('asset-family').value});view.setAngle($('angle').value);$('asset-info').textContent=hidden?'Names hidden. No human recognition score is claimed.':`${meta.footprint.join(' × ')} tile plot · ${meta.triangles.toLocaleString()} triangles · ${meta.vertices.toLocaleString()} vertices · ${meta.materials} shared material · ${(meta.bytes/1024).toFixed(1)} KB GLB · ground origin`;
 $('asset').querySelectorAll('option').forEach((o,i)=>o.textContent=hidden?'Asset '+(i+1):name(o.value));}
 for(const id of ['asset','compare','inspection-mode','footprint','bounds','scale-reference','angle','recognition','asset-family'])$(id).onchange=show;$('reveal').onclick=()=>{$('recognition').checked=false;show();};$('studio-capture').onclick=()=>capture();show();
}
function capture(){const a=document.createElement('a');a.href=view.capture();a.download=`${inspect||demo||'settlement'}-v0.2.1.png`;a.click();}
try{
 if(stress)world.version='0.2.1';await loadModels();view=new View($('world'),!!inspect);if(params.has('benchmark')){view.zoom=view.zoomTarget=20;view.pitch=.9;view.updateCamera();}
 palette();if(inspect)studio();else{view.world(world);$('demo-label').hidden=!demo&&!stress;if(demo||stress)$('tutorial').hidden=true;}
 view.onHover=p=>{hover=p;if(tool==='harvest'){view.ghost('road',p,!!world.tiles[(p?.z||0)*48+(p?.x||0)]?.forest);return;}if(!tool||inspect||tool==='demolish'){view.ghost('road',null,false);return;}const error=p?validate(world,tool,p.x,p.z,rotation):'Outside island';view.ghost(tool,p,!error,rotation);notice(error||`${TYPES[tool].name} · Click to build · R rotates`);};
 view.onClick=p=>{if(!p||inspect)return;if(tool==='harvest'){notice(markHarvest(world,p.x,p.z));view.updateFoliage(world);return;}if(!tool){const b=buildingAt(world,p.x,p.z),c=world.citizens.find(c=>Math.hypot(c.x-p.x,c.z-p.z)<.45);selected=b?{building:b.id}:c?{citizen:c.id}:null;$('tutorial').hidden=true;panel();return;}notice(tool==='demolish'?(demolish(world,p.x,p.z)?'Structure removed; unused goods salvaged.':'No removable structure here.'):(place(world,tool,p.x,p.z,rotation)||`${TYPES[tool].name} queued. Workers will deliver materials and build.`));view.buildings(world);stats();};
 document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>setSpeed(+b.dataset.speed));setSpeed(speed);
 $('close-inspector').onclick=()=>{selected=null;panel();};$('dismiss-tutorial').onclick=()=>$('tutorial').hidden=true;
 $('settings').onclick=()=>$('settings-dialog').showModal();$('close-settings').onclick=()=>$('settings-dialog').close();$('close-help').onclick=()=>$('help-dialog').close();$('start-building').onclick=()=>{$('help-dialog').close();$('tutorial').hidden=true;};
 const help=()=>{if($('settings-dialog').open)$('settings-dialog').close();$('help-dialog').showModal();};$('help').onclick=$('show-help').onclick=help;
 $('quality').onchange=()=>{view.setQuality($('quality').value==='Auto'?'High':$('quality').value);view.updateFoliage(world);view.buildings(world);autoCooldown=performance.now()+20000;autoFrames=[];};$('debug').onchange=()=>$('perf').hidden=!$('debug').checked;
 $('save').onclick=()=>{try{localStorage.setItem('kingdoms-reimagined-v021',encode(world));$('save-status').textContent='Kingdom saved in this browser.';notice('Kingdom saved.');}catch{$('save-status').textContent='Browser storage is full or blocked. Use Export save. Existing saves are preserved.';}};
 $('load').onclick=()=>{try{const text=localStorage.getItem('kingdoms-reimagined-v021')||localStorage.getItem('kingdoms-reimagined-v020')||localStorage.getItem('kingdoms-reimagined-v010');if(!text)throw Error('No saved kingdom here');restore(text);$('save-status').textContent='Kingdom restored.';}catch(e){$('save-status').textContent=e.message;}};
 $('export').onclick=()=>download(`kingdom-year-${calendar(world).year}.json`,encode(world));$('import').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>5000000)throw Error('Save exceeds 5 MB limit');restore(await f.text());$('save-status').textContent='Imported kingdom restored.';}catch(e){$('save-status').textContent=e.message;}};
 $('regenerate').onclick=()=>{const seed=Number($('seed').value);if(!Number.isInteger(seed)||Math.abs(seed)>2147483647){$('save-status').textContent='Enter an integer seed between −2147483647 and 2147483647.';return;}world=createWorld(seed);selected=null;tool=null;acc=0;view.previous.clear();view.world(world);stats();notice('A new island. Eight settlers. Build a home.');$('settings-dialog').close();};
 $('capture').onclick=capture;$('benchmark').onclick=()=>{benchmark={start:performance.now(),warmup:5000,samples:[],calls:[],triangles:[],sim:[],render:[]};$('perf').hidden=false;$('benchmark').disabled=true;$('benchmark').textContent='Measuring…';$('settings-dialog').close();};
 window.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||$('settings-dialog').open||$('help-dialog').open)return;if(e.key==='Escape')select(null);if(e.key===' '){e.preventDefault();setSpeed(speed?0:1);}if(e.key.toLowerCase()==='r'){rotation=(rotation+1)%4;view.onHover(hover);}if(e.key==='Home'){view.target.set(inspect?0:24,0,inspect?0:24);view.zoom=view.zoomTarget=inspect?1.55:11.5;view.updateCamera();}});
 document.addEventListener('visibilitychange',()=>{last=performance.now();acc=0;if(document.hidden&&benchmark){benchmark=null;$('benchmark').disabled=false;$('benchmark').textContent='Benchmark';notice('Benchmark cancelled: keep the tab visible.');}});
 function loop(now){const elapsed=(now-last)/1000;last=now;if(!document.hidden){const dt=Math.min(.25,elapsed);cosmeticTime+=dt;acc+=dt*(inspect?0:speed);let steps=0;const start=performance.now();while(acc>=.1&&steps<25){view.snapshot(world);step(world);acc-=.1;steps++;}const simMs=performance.now()-start;
 if(!inspect){view.people(world,Math.min(1,acc/.1));if(now-refreshAt>500){stats();refreshAt=now;}if(now-renderSyncAt>250){view.buildings(world);if(view.season!==Math.floor(world.tick/600)%4)view.world(world);else view.updateFoliage(world);renderSyncAt=now;}}
 const renderStart=performance.now(),info=view.render(dt,cosmeticTime,speed>0),renderMs=performance.now()-renderStart;$('world').dataset.rendered='true';$('world').dataset.rebuilds=JSON.stringify(view.rebuilds);
 if(benchmark){if(now-benchmark.start>benchmark.warmup){benchmark.samples.push(elapsed*1000);benchmark.calls.push(info.calls);benchmark.triangles.push(info.triangles);benchmark.render.push(renderMs);if(steps)benchmark.sim.push(simMs/steps);}if(now-benchmark.start>=35000){const a=benchmark.samples.sort((x,y)=>x-y),q=f=>a[Math.min(a.length-1,Math.floor(a.length*f))],avg=v=>v.reduce((a,b)=>a+b,0)/Math.max(1,v.length),report={version:'0.2.1',duration:30,warmup:5,frames:a.length,fps:1000/avg(a),medianFrameMs:q(.5),p95FrameMs:q(.95),p99FrameMs:q(.99),onePercentLowFPS:1000/avg(a.slice(Math.floor(a.length*.99))),drawCalls:Math.max(...benchmark.calls),triangles:Math.max(...benchmark.triangles),simulationTickMs:avg(benchmark.sim),renderSubmitMs:avg(benchmark.render),heap:performance.memory?.usedJSHeapSize||null,assetLoadMs:metadata.loadMs,pixelRatio:view.renderer.getPixelRatio(),viewport:[innerWidth,innerHeight],population:world.citizens.length,buildings:world.buildings.length,quality:view.quality,speed,rebuilds:view.rebuilds};$('perf').dataset.benchmark=JSON.stringify(report);download('benchmark-v0.2.1.json',JSON.stringify(report,null,2));benchmark=null;$('benchmark').disabled=false;$('benchmark').textContent='Benchmark';}}
 $('perf').textContent=benchmark?`Measuring ${Math.max(0,Math.floor((now-benchmark.start)/1000)-5)} / 30 s`:`${info.calls} draw calls · ${Math.round(info.triangles/1000)}k triangles · ${world.citizens.length} citizens · ${view.quality}\nSim ${simMs.toFixed(1)}ms · submit ${renderMs.toFixed(1)}ms · ${info.geometries} geometries`;
 if($('quality').value==='Auto'&&!benchmark){autoFrames.push(elapsed*1000);if(autoFrames.length>240)autoFrames.shift();if(now>autoCooldown&&autoFrames.length===240){const a=[...autoFrames].sort((a,b)=>a-b),p95=a[228];if(p95>26&&view.quality!=='Low'){view.setQuality(view.quality==='High'?'Medium':'Low');view.buildings(world);view.updateFoliage(world);autoCooldown=now+20000;autoFrames=[];}}}
 }requestAnimationFrame(loop);}
 stats();$('loading').hidden=true;last=performance.now();requestAnimationFrame(loop);
}catch(e){$('loading').innerHTML=`<strong>Unable to raise the kingdom</strong><span>${esc(e.message)}. Check WebGL and network access, then reload.</span>`;console.error(e);}
