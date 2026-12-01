import * as THREE from 'three';
import {SoftwareRenderer} from './software.js';
import {buildWorld} from './world.js';
import {createHuman} from './human.js';
import {mountAtelier,mountMuseum} from './atelier.js';

const $ = id => document.getElementById(id);
const start=$('start'), guide=$('guide'), card=$('card'), canvas=$('world');
const key='jewel.echoes.lahun.1';
const read=()=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}};
const saved=read();
let stage=Number.isInteger(saved?.stage)&&saved.stage>=0&&saved.stage<=5?saved.stage:0;
let traded=!!saved?.traded, sound=false, low=!!saved?.low;
let entered=false, busy=false, moving=false, walking=null, yaw=0,pitch=0,targetYaw=0,targetPitch=0;
const keys=new Set(), people=[], actors={};
const player=new THREE.Vector3(0,1.61,6), up=new THREE.Vector3(0,1,0);
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(59,1,.05,260);
const navRange={x:1.25,minZ:-21,maxZ:6.5};
let renderer,worldUpdate,gem,now=0,activeFocus=null;
const stops=[
 {name:'Speak with the goldsmith',place:'Goldsmith’s workshop',verb:'Meet the goldsmith',x:-2.9,z:-1.55,y:1.55},
 {name:'Find the turquoise',place:'Merchant’s stall',verb:'Speak with the merchant',x:3.05,z:-12.45,y:1.55},
 {name:'Lift the turquoise',place:'Merchant’s tray',verb:'Pick up turquoise',x:3,z:-11,y:1.07},
 {name:'Set the royal inlay',place:'Goldsmith’s bench',verb:'Open the workbench',x:-3,z:0,y:.95},
 {name:'Read the royal jewel',place:'Goldsmith’s workshop',verb:'Inspect the original',x:-2.9,z:-1.55,y:1.55},
 {name:'Apprenticeship complete',place:'Lahun river quarter',verb:'Open field journal',x:0,z:0,y:1}
];
const harbor={name:'Harbor trader',place:'River landing',verb:'Speak with the trader',x:1.9,z:-20,y:1.55};
const save=()=>{try{localStorage.setItem(key,JSON.stringify({v:1,stage,traded,low}))}catch{}};
const note=t=>{ $('say').textContent=t; clearTimeout(note.timer);note.timer=setTimeout(()=>$('say').textContent='',3200)};
const action=(label,fn,primary=false)=>{const b=document.createElement('button');b.textContent=label;b.className=primary?'gold':'';b.onclick=fn;return b};
function openPanel(){busy=true;moving=false;walking=null;keys.clear();$('hud').hidden=true;$('panel').hidden=false;card.replaceChildren();card.scrollTop=0;card.tabIndex=-1;card.focus()}
function closePanel(){busy=false;$('panel').hidden=true;$('hud').hidden=!entered;activeFocus=null;window.speechSynthesis?.cancel();if(entered)canvas.focus({preventScroll:true});refresh()}
function page(kicker,title,body,buttons){openPanel();for(const [tag,txt] of [['div',kicker],['h2',title],['p',body]]){const el=document.createElement(tag);el.textContent=txt;if(tag==='div')el.className='eyebrow';card.append(el)}const a=document.createElement('div');a.className='actions';buttons.forEach(args=>a.append(action(...args)));card.append(a)}
function advance(n){stage=Math.max(n,stage);save();closePanel()}
const lines={
 goldsmith:['I left one cell empty. Come close: the gold partitions already trace the feather. The stone must fit the space between them.','Look toward the market awning. The merchant has a blue-green stone for this cell. Bring it back and try the fit yourself.'],
 merchant:['Tilt this piece toward the daylight. See how the blue runs into green? This is turquoise. The deep blue beside it is lapis lazuli. Both appear in the princess’s pectoral.','Take the turquoise from the tray. I have set it apart for your hand.'],
 trader:['From my boat, the workshop roof is the first thing I see. A small stone can pass through many hands before a goldsmith cuts it.','The surviving jewel tells us which materials were used. It leaves the names of its makers and the journey of this particular stone unknown.']
};
function talk(id,index=0){activeFocus=id;const titles={goldsmith:'The goldsmith',merchant:'The stone merchant',trader:'The harbor trader'};const texts=lines[id];const next=()=>{if(index+1<texts.length)return talk(id,index+1);if(id==='trader'){traded=true;save();closePanel()}else if(id==='goldsmith'&&stage===0)advance(1);else if(id==='merchant'&&stage===1)advance(2);else closePanel()};
 page('LAHUN  /  RECONSTRUCTED DIALOGUE',titles[id],texts[index],[[index===0?'Continue':id==='merchant'?'Examine the tray':id==='goldsmith'?'Return to the lane':'Return to the landing',next,true],['Leave conversation',closePanel]]);
 if(sound&&window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(texts[index]))}}
function journal(){const notes=['The pectoral was found with Princess Sithathoryunet’s jewelry at Lahun.'];if(stage>=1)notes.push('At the bench · Thin gold partitions divide the design into individual cells.');if(stage>=3)notes.push('At the tray · The inlays include turquoise and lapis lazuli.');if(stage>=4)notes.push('At the bench · A carefully fitted inlay sits within its gold cell.');if(stage>=5)notes.push('In the museum · The cartouche encloses the throne name of Senwosret II. The falcons evoke solar power, and Heh’s palm ribs express millions of years.');if(traded)notes.push('At the landing · The individual makers and the route of this stone remain unknown.');
 page('APPRENTICE’S FIELD JOURNAL',stage===5?'A jewel for eternity':'Your evidence',stage===3?'Satchel • One turquoise inlay':stage>=4?'Satchel • Turquoise set in the practice jewel':'Satchel • Empty',[['Return to the quarter',closePanel,true],['Visit the harbor',()=>{closePanel();route(harbor)}],['Settings',settings]]);
 const ul=document.createElement('ul');notes.forEach(t=>{const li=document.createElement('li');li.textContent=t;ul.append(li)});card.insertBefore(ul,card.lastChild);const p=document.createElement('p');p.innerHTML='Reconstructed town, characters and dialogue. Historical evidence from <a target="_blank" rel="noopener" href="https://www.metmuseum.org/art/collection/search/544232">The Met, accession 16.1.3a, b</a>. <a href="credits.html" target="_blank" rel="noopener">Production credits</a>.';card.append(p)}
function settings(){page('FIELD JOURNAL','Settings','Walk with WASD or the directional pad. Drag the view to look around. Tap the lane to walk or use the route button to follow your objective.',[['Dialogue voice '+(sound?'on':'off'),()=>{sound=!sound;settings()}],['Graphics '+(low?'reduced':'standard'),()=>{low=!low;save();resize();settings()}],['Restart chapter',()=>page('LOCAL SAVE','Start again?','Your journal and inlay progress for this chapter will be cleared.',[['Restart',()=>{stage=0;traded=false;save();location.reload()},true],['Keep exploring',journal]])],['Back',journal]])}
function interact(s=stops[stage]){if(busy)return;if(s===harbor){talk('trader');return}
 if(stage===0)talk('goldsmith');if(stage===1)talk('merchant');if(stage===2){gem.visible=false;chime();advance(3);note('Turquoise collected · Return to the workbench')}
 else if(stage===3){openPanel();mountAtelier(card,()=>{chime();advance(4);interact()})}
 else if(stage===4){openPanel();mountMuseum(card,()=>{advance(5);journal()})}else if(stage===5)journal()}
function distance(s){return Math.hypot(s.x-player.x,s.z-player.z)}
function face(s){targetYaw=Math.atan2(-(s.x-player.x),-(s.z-player.z));targetPitch=Math.atan2(s.y-player.y,distance(s))}
function route(s){if(stage===5&&s!==harbor){journal();return}const dest=new THREE.Vector3(Math.sign(s.x)*1.16,player.y,s.z+.25);destination=s===harbor?s:null;walking={dest,s};moving=true;refresh()}
let destination=null;
function primary(){if(busy)return;const s=destination||stops[stage];if(stage===5&&!destination)return journal();if(walking){walking=null;moving=false;refresh();return}if(distance(s)<2.45){face(s);interact(s);destination=null}else route(s)}
function refresh(){if(!entered)return;const s=destination||stops[stage];$('objective').textContent=s.name;$('chapter').textContent=s===harbor?'RIVER LANDING':'LAHUN   /   '+(stage<3?'THE COMMISSION':stage<5?'THE INLAY':'FIELD JOURNAL');$('distance').textContent=s.place+(stage<5||destination?' · '+distance(s).toFixed(1)+' m':'');guide.textContent=walking?'Stop walking':stage===5&&!destination?s.verb:distance(s)<2.45?s.verb:'Follow route';$('journal').hidden=false}
guide.onclick=primary;$('journal').onclick=journal;
function chime(){if(!sound)return;try{const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=587;g.gain.setValueAtTime(.07,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.45);o.start();o.stop(c.currentTime+.48);o.onended=()=>c.close()}catch{}}
function resize(){if(!renderer)return;renderer.setPixelRatio(Math.min(devicePixelRatio,low?1:1.65));renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
function step(dx,dz){player.x=THREE.MathUtils.clamp(player.x+dx,-navRange.x,navRange.x);player.z=THREE.MathUtils.clamp(player.z+dz,navRange.minZ,navRange.maxZ)}
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),ground=new THREE.Plane(up,0),hit=new THREE.Vector3();
function tap(e){ndc.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);ray.setFromCamera(ndc,camera);const targets=[...people.map(p=>p.obj),...(gem.visible?[gem]:[])];const picked=ray.intersectObjects(targets,true)[0];if(picked){let obj=picked.object;while(obj&&!obj.userData.role)obj=obj.parent;const id=obj?.userData.role;if(id){const s=id==='trader'?harbor:id==='merchant'?stops[1]:id==='gem'?stops[2]:stops[0];if(distance(s)>2.55){destination=s===harbor?s:null;route(s);return}if(id==='gem'&&stage===2){interact();return}if(id!=='gem'){if(id==='goldsmith'&&stage===4)interact();else talk(id);return}}}
 if(ray.ray.intersectPlane(ground,hit)&&Math.abs(hit.x)<2.4&&hit.z>=-22&&hit.z<7){walking={dest:new THREE.Vector3(THREE.MathUtils.clamp(hit.x,-1.25,1.25),player.y,THREE.MathUtils.clamp(hit.z,-21,6.5))};moving=true;refresh()}}
let pointer;
canvas.onpointerdown=e=>{if(!entered||busy)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:targetYaw,pitch:targetPitch,drag:false};canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(pointer?.id!==e.pointerId)return;let dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;if(Math.hypot(dx,dy)>5)pointer.drag=true;if(pointer.drag){walking=null;moving=false;targetYaw=pointer.yaw-dx*.005;targetPitch=THREE.MathUtils.clamp(pointer.pitch-dy*.004,-.95,.82)}};
canvas.onpointerup=e=>{if(pointer?.id===e.pointerId&&!pointer.drag)tap(e);pointer=null};canvas.onpointercancel=()=>pointer=null;
const control={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
window.addEventListener('keydown',e=>{if(!entered||busy)return;if(control[e.code]){keys.add(control[e.code]);walking=null;e.preventDefault()}if(e.code==='KeyE'&&!e.repeat)primary()});window.addEventListener('keyup',e=>keys.delete(control[e.code]));window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-step]').forEach(b=>{b.onpointerdown=e=>{walking=null;keys.add(b.dataset.step);b.setPointerCapture(e.pointerId);e.preventDefault()};b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys.delete(b.dataset.step)});
function tick(ms){requestAnimationFrame(tick);const t=ms/1000,dt=Math.min(.33,t-now);now=t;if(!entered||(busy&&!activeFocus))return;
 if(!busy&&walking){const delta=walking.dest.clone().sub(player);delta.y=0;const d=delta.length();if(d<.09){const s=walking.s;walking=null;moving=false;if(s){if(s===harbor)destination=s;face(s)}refresh()}else{delta.multiplyScalar(1/d);step(delta.x*Math.min(d,dt*3.4),delta.z*Math.min(d,dt*3.4));targetYaw=Math.atan2(-delta.x,-delta.z);targetPitch=0}}
 if(!busy&&keys.size){const f=Number(keys.has('forward'))-Number(keys.has('back')),r=Number(keys.has('right'))-Number(keys.has('left')),speed=dt*3/Math.max(1,Math.hypot(f,r));step((-Math.sin(yaw)*f+Math.cos(yaw)*r)*speed,(-Math.cos(yaw)*f-Math.sin(yaw)*r)*speed)}
 const smoothing=1-Math.exp(-dt*7);yaw+=Math.atan2(Math.sin(targetYaw-yaw),Math.cos(targetYaw-yaw))*smoothing;pitch+=(targetPitch-pitch)*smoothing;
 camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);camera.position.copy(player);camera.updateMatrixWorld();
 worldUpdate?.(t,dt);for(const p of people)p.obj.userData.animate?.(t,activeFocus===p.id?'gesture':p.id==='goldsmith'?'work':'idle');renderer.render(scene,camera);
 const s=destination||stops[stage],v=new THREE.Vector3(s.x,s.y+.36,s.z).project(camera);const pin=$('pin');pin.hidden=busy||stage===5||Math.abs(v.x)>.95||Math.abs(v.y)>.91||v.z>1||v.z<0;pin.style.left=(v.x+1)*50+'%';pin.style.top=(1-v.y)*50+'%';if(!busy&&Math.floor(t*6)!==Math.floor((t-dt)*6))refresh()}
async function boot(){try{const gl=canvas.getContext('webgl2',{antialias:true})||canvas.getContext('webgl',{antialias:true});renderer=gl?new THREE.WebGLRenderer({canvas,context:gl,antialias:true}):new SoftwareRenderer(THREE,canvas);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;resize();addEventListener('resize',resize);worldUpdate=buildWorld(THREE,scene);
 gem=new THREE.Mesh(new THREE.IcosahedronGeometry(.145,1),new THREE.MeshStandardMaterial({color:0x22d9c5,roughness:.24,emissive:0x0a4b43}));gem.scale.set(1.2,.62,.9);gem.position.set(3,1.06,-11);gem.userData.role='gem';scene.add(gem);gem.visible=stage<3;
 for(const [id,role,x,z,rot] of [['goldsmith','goldsmith',-2.9,-1.55,1.15],['merchant','merchant',3.05,-12.45,-1.15],['trader','trader',1.9,-20,-.85]]){const obj=await createHuman(THREE,role);obj.position.set(x,0,z);obj.rotation.y=rot;obj.userData.role=id;actors[id]=obj;people.push({obj,id});scene.add(obj)}
 window.gameReady=true;start.disabled=false;start.textContent=stage?'Resume apprenticeship':'Enter the workshop';$('load').textContent=stage?'Your journal is saved on this device.':'Chapter I · The turquoise inlay';start.onclick=()=>{entered=true;$('opening').hidden=true;$('journal').hidden=false;closePanel();if(stage===0)note('Drag to look around · Follow route to meet the goldsmith')};requestAnimationFrame(tick)
 }catch(e){console.error(e);$('load').textContent='Workshop could not load: '+e.message;start.disabled=false;start.textContent='Retry loading';start.onclick=()=>location.reload()}}
boot();
