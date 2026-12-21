import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9b8b6d);
scene.fog = new THREE.FogExp2(0x9b8b6d, 0.0105);
const camera = new THREE.PerspectiveCamera(38, innerWidth/innerHeight, .1, 500);
camera.position.set(17, 22, 23);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
mount.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xd8c9a8, 0x4a4536, 2.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffdfad, 2.4); sun.position.set(-25,38,18); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-55; sun.shadow.camera.right=55; sun.shadow.camera.top=55; sun.shadow.camera.bottom=-55; scene.add(sun);

const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(0x8c7957), rockMat=mat(0x655b49), rockLight=mat(0x82745a), deadWood=mat(0x4c4030);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220,1,1),groundMat); ground.rotation.x=-Math.PI/2; ground.position.y=-.12; ground.receiveShadow=true; scene.add(ground);

let seed=9917; const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function terrainHeight(x,z){return Math.sin(x*.075)*.42+Math.cos(z*.09)*.34+Math.sin((x+z)*.045)*.35;}
function addRock(x,z,s=1){const g=new THREE.DodecahedronGeometry(s,0);const m=new THREE.Mesh(g,rand()>.5?rockMat:rockLight);const o=new THREE.Mesh(g,m);o.position.set(x,terrainHeight(x,z)+s*.45,z);o.scale.set(.8+rand()*.7,.5+rand()*.8,.7+rand()*.7);o.rotation.set(rand(),rand()*Math.PI,rand());o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function addShrub(x,z){const group=new THREE.Group();for(let i=0;i<5;i++){const twig=new THREE.Mesh(new THREE.ConeGeometry(.12+rand()*.09,.5+rand()*.4,4),deadWood);twig.position.set((rand()-.5)*.45,.2,(rand()-.5)*.45);twig.rotation.z=(rand()-.5)*.8;twig.castShadow=true;group.add(twig)}group.position.set(x,terrainHeight(x,z),z);scene.add(group)}
// Scattered, hand-composed-looking wasteland formations.
for(let i=0;i<235;i++){let x=(rand()-.5)*170,z=(rand()-.5)*170;if(Math.hypot(x,z)<9)continue;const n=rand();if(n<.65)addRock(x,z,.35+rand()*1.25);else addShrub(x,z)}
// Distant ridges
for(let i=0;i<24;i++){let x=(rand()-.5)*180,z=-72-rand()*28;const ridge=new THREE.Mesh(new THREE.ConeGeometry(5+rand()*9,5+rand()*10,5),rockMat);ridge.position.set(x,1,z);ridge.rotation.z=(rand()-.5)*.25;ridge.castShadow=true;scene.add(ridge)}

function makePerson(tunic=0x625b48,skin=0xb08a68){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.29,.72,4,7),mat(tunic));body.position.y=1.05;body.castShadow=true;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),mat(skin));head.position.y=1.68;head.castShadow=true;g.add(head);const pack=new THREE.Mesh(new THREE.BoxGeometry(.42,.52,.25),mat(0x403b30));pack.position.set(0,1.08,-.29);pack.castShadow=true;g.add(pack);for(const x of [-.14,.14]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.085,.11,.62,6),mat(0x393a32));leg.position.set(x,.35,0);leg.castShadow=true;g.add(leg)}return g}
const player=makePerson(0x77705a,0xb18a6b);player.position.set(0,terrainHeight(0,0),0);scene.add(player);
const npcs=[];
function makeNpc(x,z,name){const npc=makePerson(0x55584c,0x9b795d);npc.position.set(x,terrainHeight(x,z),z);npc.rotation.y=rand()*6.28;scene.add(npc);npcs.push({mesh:npc,name,x,z,homeX:x,homeZ:z,phase:rand()*8});}
makeNpc(10,-8,'Путник');makeNpc(-16,11,'Сборщик');makeNpc(22,18,'Наёмник');
// Ruined outpost: broken wall, watch post, firepit.
const ruin=new THREE.Group();ruin.position.set(-11,terrainHeight(-11,-15),-15);scene.add(ruin);
function block(x,y,z,sx,sy,sz,material){const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;ruin.add(o);return o}
block(0,1.2,-2,7,2.4,.7,rockMat).rotation.y=.12;block(-3.2,.7,1, .7,1.4,5,rockMat);block(2.5,.9,1.2,.8,1.8,4,rockLight);
const fire=new THREE.Group();fire.position.set(-10,terrainHeight(-10,-13),-13);scene.add(fire);const flame=new THREE.Mesh(new THREE.ConeGeometry(.23,.8,6),new THREE.MeshBasicMaterial({color:0xc56b32}));flame.position.y=.45;fire.add(flame);const ember=new THREE.PointLight(0xff8a42,1.3,8);ember.position.y=1;fire.add(ember);
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,.45,6),mat(0x55452f));beacon.position.set(7,terrainHeight(7,5)+.2,5);beacon.castShadow=true;scene.add(beacon);

const state={x:0,z:0,health:100,hunger:92,stamina:100,day:1,minutes:480,inventory:[{name:'Потрёпанная одежда',desc:'Единственное, что осталось.'},{name:'Пустая фляга',desc:'Воды почти не осталось.'}],journal:['Вы очнулись посреди пепельной равнины. Ни карты, ни припасов.'],selected:null};
let keys={},move={x:0,z:0},running=false,paused=false,drag=false,lastPointer={x:0,y:0};
const clockEl=document.querySelector('#clock');
function toast(s){const el=document.querySelector('#toast');el.textContent=s;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2300)}
function updateHud(){document.querySelector('#healthText').textContent=`${state.health} / 100`;document.querySelector('#hungerText').textContent=Math.round(state.hunger)+'%';document.querySelector('#staminaText').textContent=Math.round(state.stamina)+'%';document.querySelector('#healthBar').style.width=state.health+'%';}
function openPanel(type){const panel=document.querySelector('#sidePanel'),title=document.querySelector('#panelTitle'),kick=document.querySelector('#panelKicker'),content=document.querySelector('#panelContent');panel.classList.add('open');document.querySelectorAll('.dock-btn').forEach(b=>b.classList.toggle('active',b.dataset.panel===type));
const views={
character:['SURVIVOR','Персонаж',`<div class="stat-row"><span>Состояние</span><b>Истощён, но жив</b></div><div class="stat-row"><span>Сила</span><b>Низкая</b></div><div class="stat-row"><span>Выносливость</span><b>Обычная</b></div><div class="stat-row"><span>Навыки боя</span><b>Не обучен</b></div><div class="item"><b>Без прошлого</b><small>У этого человека нет имени, известности и долгов. Только дорога впереди.</small></div>`],
inventory:['BELONGINGS','Инвентарь',state.inventory.map(i=>`<div class="item"><b>${i.name}</b><small>${i.desc}</small></div>`).join('')||'<p class="empty">Пусто. В пустоши каждая вещь имеет значение.</p>'],
map:['WORLD MAP','Карта','<p class="empty">Карта пока не найдена. Окружающая местность неизвестна. Исследуйте мир, чтобы понять, где вы оказались.</p><div class="item"><b>Пепельная равнина</b><small>Текущая область · Южные пустоши</small></div>'],
squad:['FOLLOWERS','Отряд','<p class="empty">Вы путешествуете в одиночку. Попутчики могут появиться позже — если переживёте встречу.</p>'],
journal:['FIELD NOTES','Журнал',state.journal.slice().reverse().map(x=>`<div class="item"><small>${x}</small></div>`).join('')]
};[kick.textContent,title.textContent,content.innerHTML]=views[type]||views.character;}
document.querySelectorAll('.dock-btn').forEach(b=>b.addEventListener('click',()=>openPanel(b.dataset.panel)));
document.querySelector('#closePanel').onclick=()=>document.querySelector('#sidePanel').classList.remove('open');
document.querySelector('#menuBtn').onclick=()=>{paused=true;document.querySelector('#menu').classList.remove('hidden')};
document.querySelector('#resumeBtn').onclick=()=>{paused=false;document.querySelector('#menu').classList.add('hidden')};
document.querySelector('#saveBtn').onclick=()=>{localStorage.setItem('ashland-save',JSON.stringify(state));toast('Игра сохранена на этом устройстве')};
document.querySelector('#loadBtn').onclick=()=>{const s=localStorage.getItem('ashland-save');if(!s){toast('Сохранение не найдено');return}Object.assign(state,JSON.parse(s));player.position.set(state.x,terrainHeight(state.x,state.z),state.z);updateHud();toast('Сохранение загружено');document.querySelector('#menu').classList.add('hidden');paused=false};
document.querySelector('#interactBtn').onclick=interact;
document.querySelector('#runBtn').onpointerdown=()=>running=true;document.querySelector('#runBtn').onpointerup=()=>running=false;
function interact(){let nearest=null,dist=4;for(const n of npcs){const d=Math.hypot(n.x-state.x,n.z-state.z);if(d<dist){dist=d;nearest=n}}if(nearest){toast(`${nearest.name}: «Не задерживайся здесь.»`);state.journal.push(`Вы встретили: ${nearest.name}.`);return}if(Math.hypot(state.x+10,state.z+13)<5){toast('Старый костёр. Здесь давно никто не живёт.');state.journal.push('У заброшенного костра не осталось припасов.');return}toast('Поблизости ничего полезного.');}
const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2();
function groundClick(e){const rect=renderer.domElement.getBoundingClientRect();mouse.x=((e.clientX-rect.left)/rect.width)*2-1;mouse.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(mouse,camera);const hit=raycaster.intersectObject(ground)[0];if(hit){state.target={x:hit.point.x,z:hit.point.z};toast('Маршрут проложен');}}
renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0){groundClick(e);drag=true;lastPointer={x:e.clientX,y:e.clientY}}});
renderer.domElement.addEventListener('pointerup',()=>drag=false);
renderer.domElement.addEventListener('pointermove',e=>{if(drag&&e.buttons===2){camera.position.x-=(e.clientX-lastPointer.x)*.04;camera.position.z+=(e.clientY-lastPointer.y)*.04;lastPointer={x:e.clientX,y:e.clientY}}});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
renderer.domElement.addEventListener('wheel',e=>{camera.position.multiplyScalar(e.deltaY>0?1.07:.93);camera.position.y=Math.max(9,Math.min(55,camera.position.y));e.preventDefault()},{passive:false});
window.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key==='Escape'){paused=!paused;document.querySelector('#menu').classList.toggle('hidden',!paused)}if(e.key.toLowerCase()==='e')interact()});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const stick=document.querySelector('#stick'),nub=document.querySelector('#stickNub');let stickId=null;
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);updateStick(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)updateStick(e)});
stick.addEventListener('pointerup',e=>{if(e.pointerId===stickId){stickId=null;move.x=move.z=0;nub.style.transform='translate(0,0)'}});
function updateStick(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const len=Math.hypot(dx,dy),max=34;if(len>max){dx=dx/len*max;dy=dy/len*max}nub.style.transform=`translate(${dx}px,${dy}px)`;move.x=dx/max;move.z=dy/max}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}window.addEventListener('resize',resize);
let last=performance.now(),saveTick=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;if(!paused){
let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+move.x,mz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+move.z;
if(state.target){const dx=state.target.x-state.x,dz=state.target.z-state.z,d=Math.hypot(dx,dz);if(d>.5){mx+=dx/d;mz+=dz/d}else state.target=null}
const l=Math.hypot(mx,mz);if(l>0){mx/=l;mz/=l;const speed=running&&state.stamina>2?7.3:4.2;state.x+=mx*speed*dt;state.z+=mz*speed*dt;player.rotation.y=Math.atan2(mx,mz);if(running)state.stamina=Math.max(0,state.stamina-13*dt);else state.stamina=Math.min(100,state.stamina+8*dt)}
else state.stamina=Math.min(100,state.stamina+12*dt);
player.position.set(state.x,terrainHeight(state.x,state.z),state.z);
npcs.forEach(n=>{n.phase+=dt*.35;n.mesh.position.x=n.homeX+Math.sin(n.phase)*.7;n.mesh.position.z=n.homeZ+Math.cos(n.phase*.7)*.7;n.mesh.position.y=terrainHeight(n.mesh.position.x,n.mesh.position.z)});
state.minutes+=dt*1.6;state.hunger=Math.max(0,state.hunger-dt*.012);if(state.hunger<15)state.health=Math.max(0,state.health-dt*.08);
const hh=Math.floor(state.minutes/60)%24,mm=Math.floor(state.minutes%60);clockEl.textContent=`DAY ${state.day} · ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;updateHud();
if(++saveTick>600){saveTick=0;state.x=player.position.x;state.z=player.position.z;}
}
const target=new THREE.Vector3(state.x,0,state.z);const offset=new THREE.Vector3(17,22,23);camera.position.lerp(target.clone().add(offset),.045);camera.lookAt(target);
const daylight=(Math.sin((state.minutes/1440)*Math.PI*2-Math.PI/2)+1)/2;sun.intensity=.55+daylight*2.1;hemi.intensity=.7+daylight*1.3;scene.fog.color.setHex(daylight>.25?0x9b8b6d:0x343b3c);scene.background.copy(scene.fog.color);
flame.scale.y=1+Math.sin(now*.012)*.13;ember.intensity=1.1+Math.sin(now*.01)*.25;
renderer.render(scene,camera)}
requestAnimationFrame(animate);
openPanel('character');
