// Campaign exploration uses the locally bundled CC0 MakeHuman cast and Three.js.
import * as T from 'three';
import {buildWorld} from '../game/world.js';
import {createHuman} from '../game/human.js';
import {SoftwareRenderer} from '../game/software.js';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const labels={worker:'Workshop worker',merchant:'Stone merchant',goldsmith:'Goldsmith',harbor:'The landing',potter:'Faience maker',garden:'Garden steward',bead:'Loose bead',stone:'Turquoise',mold:'Clay mould'};
const positions={
  lahun:{worker:[-2.3,3.7],goldsmith:[-2.65,-1.52],merchant:[2.75,-12.6],harbor:[1.35,-21.8],potter:[-2.85,-15.4],garden:[2,-5.9],bead:[-2.22,2.05],stone:[3,-11],mold:[-2.73,-14.2]},
  amarna:{worker:[-2.35,-4.6],goldsmith:[-2.75,-12.15],merchant:[2.9,2.4],harbor:[1.35,-21.8],potter:[2.4,-8.7],garden:[-2.15,1.0],bead:[-2.35,2.25],stone:[-2.75,-11.1],mold:[2.75,-7.42]}
};
const clamp=T.MathUtils.clamp;
const pickIds=['bead','stone','mold'];
const cast=['worker','merchant','goldsmith','potter','harbor','garden'];
const role={worker:'apprentice',merchant:'merchant',goldsmith:'goldsmith',potter:'potter',harbor:'harbor trader',garden:'garden steward'};
const surface=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.83,side:T.DoubleSide,...opts});
function mesh(group,geometry,material,x,y,z){
  const o=new T.Mesh(geometry,material);o.position.set(x,y,z);group.add(o);return o;
}
function box(group,x,y,z,w,h,d,m){return mesh(group,new T.BoxGeometry(w,h,d),m,x,y,z)}
function cylinder(group,x,y,z,top,base,h,m,sides=16){
  return mesh(group,new T.CylinderGeometry(top,base,h,sides),m,x,y,z);
}
function rod(group,a,b,r,m){
  const o=cylinder(group,0,0,0,r,r,a.distanceTo(b),m,8);o.position.copy(a).lerp(b,.5);
  o.quaternion.setFromUnitVectors(V(0,1),b.clone().sub(a).normalize());return o;
}
function mapTexture(canvas){
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
}
// Original decorative painting: reeds, flowers and water birds, inspired by the
// natural subjects of Amarna palace decoration. No ancient inscription is simulated.
function gardenPainting() {
  const c=document.createElement('canvas');c.width=640;c.height=256;
  const g=c.getContext('2d');g.fillStyle='#ded1aa';g.fillRect(0,0,640,256);
  g.fillStyle='#739288';g.fillRect(0,125,640,131);
  function line(x,y,a,b,color,width){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
  for(let i=0;i<44;i++){
    const x=i*16+8*Math.sin(i*3.4),top=28+80*(.5+.5*Math.sin(i*4.35));
    line(x-12,225,x,top,'#506851',2.5);
    for(const s of [-1,1]){g.fillStyle=i%4?'#6c805c':'#899875';g.beginPath();g.moveTo(x,top+27);g.quadraticCurveTo(x+s*24,top-17,x+s*13,top-19);g.quadraticCurveTo(x+s*9,top+14,x,top+27);g.fill()}
    g.fillStyle=i%3?'#528a98':'#a66645';g.beginPath();g.moveTo(x,top+3);g.lineTo(x-8,top-7);g.lineTo(x-4,top-5);g.lineTo(x,top-13);g.lineTo(x+4,top-5);g.lineTo(x+8,top-7);g.closePath();g.fill();
  }
  for(let i=0;i<5;i++){
    const x=40+i*118,y=49+16*Math.sin(i*1.8);g.fillStyle='#3d5154';g.beginPath();g.moveTo(x-23,y+7);g.quadraticCurveTo(x-10,y-16,x+1,y+2);g.quadraticCurveTo(x+9,y-7,x+23,y-4);g.quadraticCurveTo(x+9,y-3,x+2,y+7);g.closePath();g.fill();
  }
  for(let j=0;j<5;j++)line(0,228+j*4,640,228+j*4,['#b27341','#e8dcb6','#475a63','#cba05c','#935948'][j],3.5);
  // Fine chips and pigment variance are deterministic so landmarks persist between loads.
  for(let i=1;i<16000;i++){const x=(i*32749)%640,y=((i*911+i*i)%13031)%256;g.fillStyle=i%3?'rgba(224,211,178,.11)':'rgba(86,64,45,.08)';g.fillRect(x,y,i%5?1:2,1);}
  return surface(0xffffff,{map:mapTexture(c)});
}
function makeEraScenery(){
  const group=new T.Group(),lahun=new T.Group(),amarna=new T.Group();group.add(lahun,amarna);
  const cream=surface(0xe0c498),clay=surface(0xac6649),green=surface(0x537963),blue=surface(0x386f86),gold=surface(0xc39554),ivory=surface(0xe8dabb),wine=surface(0x9e483e),dark=surface(0x43352a),garden=gardenPainting();
  function table(parent,x,z,w=1.2,d=1.5,top=.8){
    box(parent,x,top-.07,z,w,.14,d,dark);
    for(const a of [-1,1])for(const b of [-1,1])box(parent,x+a*(w/2-.12),top/2,z+b*(d/2-.12),.085,top,.085,dark);
    box(parent,x,top+.005,z,w*.74,.02,d*.76,cream);
  }
  function kiln(parent,x,z){
    const points=[[0,0],[.74,0],[.80,.20],[.79,.68],[.71,1.02],[.57,1.39],[.38,1.64],[.38,1.71],[.26,1.71],[.26,1.53]];
    mesh(parent,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),28),clay,x,0,z);
    const opening=mesh(parent,new T.CircleGeometry(.3,24),dark,x-.76,.47,z);opening.rotation.y=-Math.PI/2;opening.scale.y=1.3;
    for(let i=0;i<5;i++){const a=.4+i*.41;box(parent,x-.70,.44+Math.sin(a)*.46,z+Math.cos(a)*.40,.15,.18,.16,cream);}
    for(let i=0;i<3;i++)cylinder(parent,x-1+i*.3,.10,z+.67,.16,.11,.18,clay);
  }
  kiln(lahun,-4.15,-15.8);table(lahun,-2.57,2.1,.87,.94);table(lahun,-2.75,-14.2,.85,1.2);
  table(amarna,-2.77,-11.1,1.15,1.63);table(amarna,2.75,-7.42,.95,1.53);table(amarna,-2.55,2.25,.83,.9);
  kiln(amarna,4.6,-7.8);kiln(amarna,5.5,-9.45);
  // The Amarna chapter occupies a plastered courtyard alongside the older town scenery.
  for(const side of [-1,1]){
    for(const [z,d,h] of [[5.5,6,3.45],[-3.1,7.2,3.78],[-12.6,7,3.23]]){
      const x=side*7.7;box(amarna,x,h/2,z,3.45,h,d,cream);box(amarna,x,h,z,3.64,.20,d+.22,ivory);
      const face=x-side*1.75;
      box(amarna,face,h*.31,z,.07,h*.62,1.12,dark);box(amarna,face-side*.045,h*.64,z,.15,.18,1.38,gold);
      for(const q of [-1,1]){
        box(amarna,face-side*.025,.48,z+q*d*.325,.07,.7,d*.29,wine);
        box(amarna,face-side*.05,.89,z+q*d*.325,.08,.09,d*.29,blue);
      }
    }
  }
  // Painted garden portico on the west and open, sunlit altar court at the waterfront.
  for(const z of [-.7,1.15,3]){
    cylinder(amarna,-3.75,1.12,z,.14,.19,2.24,ivory);cylinder(amarna,-3.75,2.22,z,.34,.15,.35,blue);
    cylinder(amarna,-3.75,.11,z,.28,.32,.22,cream);for(const y of [.37,.47,2.0])cylinder(amarna,-3.75,y,z,.172,.176,.055,gold);
  }
  box(amarna,-4.86,2.58,1.13,2.89,.16,4.16,ivory);
  const mural=mesh(amarna,new T.PlaneGeometry(4.45,1.80),garden,-5.81,1.37,1.14);mural.rotation.y=Math.PI/2;
  const lhGarden=mesh(lahun,new T.PlaneGeometry(2.16,1.07),garden,4.74,1.40,-5.65);lhGarden.rotation.y=-Math.PI/2;
  box(amarna,-4.78,.16,1.0,1.37,.23,3.43,cream);box(amarna,-4.78,.294,1.0,1.20,.05,3.26,blue);
  for(let i=0;i<17;i++){const x=-4.76+.5*Math.sin(i*6.87),z=-.36+i*.165;cylinder(amarna,x,.34,z,.067,.078,.027,green,9);}
  for(const x of [-7.8,7.8]) {
    box(amarna,x,.45,-19,4.0,.9,3.1,cream);box(amarna,x,1,-19,2.9,.33,2.20,ivory);
    box(amarna,x,1.29,-19,1.98,.30,1.43,cream);
    for(const dx of [-1,1])cylinder(amarna,x+dx*1.48,1.58,-19,.20,.16,1.36,clay);
  }
  for(const x of [-11,11]){
    box(amarna,x,2.5,-21.6,5,5,3.1,cream);box(amarna,x,5.05,-21.6,5.2,.16,3.28,gold);
    for(const dx of [-.8,.8])rod(amarna,V(x+dx,0,-19.80),V(x+dx,6.25,-19.80),.055,dark);
    const flag=mesh(amarna,new T.PlaneGeometry(.85,.55),wine,x+.38,5.92,-19.8);flag.rotation.y=.28;
  }
  const hull=new T.Group();group.add(hull);hull.visible=false;
  const section=[];const indices=[];
  for(let j=0;j<=18;j++){const u=j/18,half=Math.pow(Math.sin(Math.PI*u),.64)*.89,z=(u-.5)*5.65,h=.31+.56*Math.pow(Math.abs(u-.5)*2,3);
    section.push(-half,h,z,-half*.66,-.07,z,0,-.25,z,half*.66,-.07,z,half,h,z);
    if(j)for(let k=0;k<4;k++){const a=(j-1)*5+k;indices.push(a,a+5,a+1,a+1,a+5,a+6);}
  }
  const boatGeo=new T.BufferGeometry();boatGeo.setAttribute('position',new T.Float32BufferAttribute(section,3));boatGeo.setIndex(indices);boatGeo.computeVertexNormals();mesh(hull,boatGeo,clay,0,0,0);
  box(hull,0,.18,0,1.03,.08,2.8,dark);for(const z of [-1,0,1])box(hull,0,.31,z,1.30,.09,.18,cream);
  rod(hull,V(-.53,.22,.5),V(-.53,2.65,.5),.035,dark);rod(hull,V(-.53,2.56,.5),V(.70,2.34,.5),.03,dark);
  const standard=mesh(hull,new T.PlaneGeometry(1.18,.7),wine,.06,2.10,.5);standard.rotation.z=-.13;
  return {group,lahun,amarna,hull};
}

function explorationControls(canvas) {
  const shell=document.createElement('div');shell.className='jewel-explore-controls';
  const style=document.createElement('style');
  style.textContent=`
  .jewel-explore-controls{position:fixed;inset:0;pointer-events:none;z-index:3;font:600 14px/1.2 system-ui,sans-serif;color:#fff5d4}
  .jewel-explore-controls[hidden],.jewel-explore-controls [hidden]{display:none!important}
  .jewel-stick{position:absolute;bottom:max(24px,env(safe-area-inset-bottom));left:max(18px,env(safe-area-inset-left));width:84px;height:84px;touch-action:none;pointer-events:auto;border-radius:50%;border:1px solid #efe1b684;background:#1c282167;box-shadow:inset 0 0 0 8px #eee0b016;align-items:center;justify-content:center;display:none}
  .jewel-thumb{width:34px;height:34px;display:block;border:1px solid #f2dfae99;border-radius:50%;background:#d9c79855}
  @media(pointer:coarse),(max-width:720px){.jewel-stick{display:flex}}
  @media(orientation:landscape){.jewel-stick{left:auto;right:max(20px,env(safe-area-inset-right))}}
  .jewel-worldpin{position:absolute;transform:translate(-50%,-100%);color:#fff1c6;letter-spacing:.06em;background:#18231de8;border-radius:5px;border:1px solid #d5bc76b3;padding:5px 9px;white-space:nowrap;font:600 12px/1.2 system-ui,sans-serif;pointer-events:auto}
  .jewel-worldpin:after{content:'';position:absolute;left:50%;top:100%;width:7px;height:7px;background:#cfb776;transform:translate(-50%,-50%) rotate(45deg)}
  `;
  shell.append(style);
  const stick=document.createElement('div'),thumb=document.createElement('i');
  stick.className='jewel-stick';thumb.className='jewel-thumb';stick.append(thumb);stick.setAttribute('aria-label','Movement joystick');
  const pin=document.createElement('button');pin.type='button';pin.className='jewel-worldpin';pin.hidden=true;shell.append(stick,pin);
  document.body.append(shell);canvas.style.touchAction='none';
  return {shell,stick,thumb,pin};
}
export async function createExplore(canvas,{onNear=()=>{},onInteract=()=>{},onProgress=()=>{}}={}){
  onProgress('Opening the river quarter…');
  const gl=canvas.getContext('webgl2',{antialias:true})||canvas.getContext('webgl',{antialias:true});
  const renderer=gl?new T.WebGLRenderer({canvas,context:gl,antialias:true}):new SoftwareRenderer(T,canvas);
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.09,220);
  const sceneryParent=new T.Group();scene.add(sceneryParent);
  const worldUpdate=buildWorld(T,sceneryParent);scene.fog=new T.FogExp2(0xe7cfa9,.010);
  const scenery=makeEraScenery();scene.add(scenery.group);
  const entities={},base={},collect=new Set();
  onProgress('Preparing the apprentice and townspeople…');
  const individuals=await Promise.all(['player',...cast].map(id=>createHuman(T,role[id]||'apprentice')));
  const avatar=individuals[0];scene.add(avatar);
  const colors={player:[0x4b8791,0xe9d6ab],garden:[0x367466,0xddd2a6],worker:[0xa26546,0xc3b795],potter:[0x80543c,0xcfaa85],goldsmith:[0x695946,0xf6e6b9],harbor:[0x5e6766,0xc6b39a],merchant:[0xa06644,0xd2bc9c]};
  function dress(model,id){
    model.traverse(obj=>{if(!obj.isMesh)return;
      if(obj.material.name==='Woven sash')obj.material.color.setHex(colors[id][0]);
      if(obj.material.name==='Pleated linen')obj.material.color.setHex(colors[id][1]);
    });
  }
  dress(avatar,'player');
  for(let i=0;i<cast.length;i++){
    const id=cast[i],obj=individuals[i+1];obj.userData.destination=id;entities[id]=obj;scene.add(obj);dress(obj,id);
    if(id==='potter')obj.scale.multiplyScalar(.92);if(id==='worker')obj.scale.multiplyScalar(1.03);
  }
  const jade=surface(0x47bcb1,{metalness:.12,roughness:.29}),beadMat=surface(0x357baf,{roughness:.26}),moldMat=surface(0xb77152);
  const items={stone:new T.Mesh(new T.IcosahedronGeometry(.153,1),jade),bead:new T.Mesh(new T.TorusGeometry(.116,.061,12,22),beadMat),mold:new T.Group()};
  items.stone.scale.set(1.32,.56,.85);
  box(items.mold,0,0,0,.29,.10,.22,moldMat);const inset=mesh(items.mold,new T.CircleGeometry(.065,20),surface(0x6f4938),0,.052,0);inset.rotation.x=-Math.PI/2;
  for(const [id,obj] of Object.entries(items)){obj.userData.destination=id;scene.add(obj);entities[id]=obj}
  const glow=surface(0xe6bc62,{emissive:0x4e2d08});const halo=new T.Mesh(new T.TorusGeometry(.26,.015,6,36),glow);halo.rotation.x=Math.PI/2;scene.add(halo);
  const ui=explorationControls(canvas),keys=new Set(),pos=V(),joy={x:0,y:0};
  let era='lahun',target=null,near=null,active=true,route=null,heading=0,tilt=.12,followLook=0;
  let clock=0,last=0,lastDraw=-1,fly=null,dirtyCamera=true,width=1,height=1;
  const ray=new T.Raycaster(),floor=new T.Plane(V(0,1),0),hit=V(),ndc=new T.Vector2(),screen=V();
  const aim=V(),camGoal=V(),look=V(),viewPlane=V();
  const allIds=Object.keys(labels);
  function available(id){return !!entities[id]&&(!pickIds.includes(id)||!collect.has(id))}
  function dest(id){
    const p=base[id];
    // Stop at the edge of the station, leaving the actual artifact and person in view.
    return V(clamp(p.x,-1.53,1.53),0,clamp(p.z+.49,-22.15,7));
  }
  function distance(id){const p=entities[id].position;return Math.hypot(p.x-pos.x,p.z-pos.z)}
  function detect(force=false){
    const candidates=allIds.filter(id=>available(id)&&distance(id)<(pickIds.includes(id)?2.15:2.35));
    const next=candidates.includes(target)?target:candidates.sort((a,b)=>distance(a)-distance(b))[0]||null;
    if(force||next!==near){near=next;onNear(near)}
  }
  function clearInput(){route=null;keys.clear();joy.x=joy.y=0;ui.thumb.style.transform='';}
  function setEra(next){
    if(!positions[next])return;era=next;clearInput();
    scenery.lahun.visible=era==='lahun';scenery.amarna.visible=era==='amarna';
    sceneryParent.position.x=era==='lahun'?0:17;
    sceneryParent.rotation.y=0;
    for(const id of allIds){
      const [x,z]=positions[era][id];base[id]=V(x,0,z);const obj=entities[id];
      obj.position.set(x,pickIds.includes(id)?(id==='stone'&&era==='lahun'?1.045:.918):0,z);
      obj.rotation.y=cast.includes(id)?Math.sign(x)*-1.18:0;
      if(id==='bead')obj.rotation.x=-.84;if(pickIds.includes(id))obj.visible=available(id);
    }
    pos.set(0,0,era==='lahun'?6.3:-20);heading=era==='lahun'?0:Math.PI;tilt=.12;followLook=heading;
    avatar.position.copy(pos);avatar.rotation.y=heading+Math.PI;dirtyCamera=true;detect(true);
  }
  function setCollected(id,flag=true){
    if(!pickIds.includes(id))return;if(flag)collect.add(id);else collect.delete(id);
    items[id].visible=!flag;detect();
  }
  function setTarget(id){target=entities[id]?id:null;detect(true)}
  function travel(id){
    if(fly||!available(id))return false;
    const d=dest(id);
    // First follow the central lane, then approach the station. Walks short enough
    // to share a stall can go straight there.
    const waypoints=Math.abs(pos.z-d.z)>2.5?[V(0,0,pos.z),V(0,0,d.z),d]:[d];
    route={id,waypoints};return true;
  }
  function action(id=near){
    if(!active||!available(id))return;
    if(distance(id)>2.4){travel(id);return}
    clearInput();const obj=entities[id].position;
    avatar.rotation.y=Math.atan2(obj.x-pos.x,obj.z-pos.z);onInteract(id);
  }
  function setActive(value){
    active=!!value;ui.shell.hidden=!active;clearInput();
    if(active){dirtyCamera=true;detect(true)}
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();width=Math.max(1,rect.width||innerWidth);height=Math.max(1,rect.height||innerHeight);
    renderer.setPixelRatio(gl?Math.min(devicePixelRatio||1,1.5):1);renderer.setSize(width,height,false);
    camera.aspect=width/height;camera.updateProjectionMatrix();dirtyCamera=true;
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();setEra('lahun');
  let finger=null;
  function pointerDown(e){if(!active||fly||e.button!==0)return;finger={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,h:heading,t:tilt};canvas.setPointerCapture(e.pointerId)}
  function pointerMove(e){
    if(finger?.id!==e.pointerId)return;const dx=e.clientX-finger.x,dy=e.clientY-finger.y;
    if(Math.hypot(dx,dy)>6)finger.moved=true;
    if(finger.moved){heading=finger.h-dx*.005;tilt=clamp(finger.t+dy*.003,-.17,.60);route=null;followLook=heading;}
  }
  function pointerUp(e){
    if(finger?.id!==e.pointerId)return;const tap=!finger.moved;finger=null;if(!tap||!active||fly)return;
    const r=canvas.getBoundingClientRect();ndc.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
    ray.setFromCamera(ndc,camera);
    const found=ray.intersectObjects([...cast,...pickIds].filter(id=>available(id)&&entities[id].visible).map(id=>entities[id]),true)[0];
    if(found){let obj=found.object;while(obj&&!obj.userData.destination)obj=obj.parent;if(obj){action(obj.userData.destination);return}}
    if(ray.ray.intersectPlane(floor,hit)&&Math.abs(hit.x)<2.75&&hit.z>=-23&&hit.z<8){
      route={id:null,waypoints:[V(clamp(hit.x,-1.53,1.53),0,clamp(hit.z,-22.15,7))]};
    }
  }
  canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',()=>{finger=null});
  const codes=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyQ','KeyE','ShiftLeft','ShiftRight']);
  function keydown(e){
    if(!active||fly||!codes.has(e.code)||e.altKey||e.ctrlKey||e.metaKey||e.target?.matches('input,textarea,select'))return;
    if(e.code==='KeyE'){if(!e.repeat)action();}else{keys.add(e.code);route=null;}e.preventDefault();
  }
  const keyup=e=>keys.delete(e.code);
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',clearInput);
  let stickId=null;
  function updateStick(e){if(e.pointerId!==stickId)return;const rect=ui.stick.getBoundingClientRect();
    const dx=(e.clientX-rect.left-rect.width/2)/26,dy=(e.clientY-rect.top-rect.height/2)/26,len=Math.max(1,Math.hypot(dx,dy));
    joy.x=dx/len;joy.y=dy/len;ui.thumb.style.transform='translate('+joy.x*24+'px,'+joy.y*24+'px)';route=null;
  }
  ui.stick.onpointerdown=e=>{stickId=e.pointerId;ui.stick.setPointerCapture(e.pointerId);updateStick(e);e.preventDefault()};
  ui.stick.onpointermove=updateStick;
  ui.stick.onpointerup=ui.stick.onpointercancel=ui.stick.onlostpointercapture=()=>{stickId=null;joy.x=joy.y=0;ui.thumb.style.transform=''};
  ui.pin.onclick=()=>action(available(target)?target:near);
  function updatePin(){
    const id=available(target)?target:near;if(!id||fly){ui.pin.hidden=true;halo.visible=false;return}
    const obj=entities[id];screen.copy(obj.position);screen.y+=cast.includes(id)?2.03:id==='garden'?1.30:.38;screen.project(camera);
    ui.pin.hidden=screen.z<0||screen.z>1||Math.abs(screen.x)>.90||Math.abs(screen.y)>.88;
    if(!ui.pin.hidden){const rect=canvas.getBoundingClientRect();ui.pin.style.left=(rect.left+(screen.x+1)*width/2)+'px';ui.pin.style.top=(rect.top+(1-screen.y)*height/2)+'px';ui.pin.textContent=labels[id];}
    halo.visible=pickIds.includes(id);if(halo.visible){halo.position.copy(obj.position);halo.position.y-=.045;halo.scale.setScalar(1+.09*Math.sin(clock*3));}
  }
  function turn(amount){heading+=amount;followLook=heading;}
  function move(x,z){if(!active||fly)return;const h=heading;pos.x=clamp(pos.x+Math.cos(h)*x-Math.sin(h)*z,-1.57,1.57);pos.z=clamp(pos.z-Math.sin(h)*x-Math.cos(h)*z,-22.15,7);}
  function signedAngle(from,to){return Math.atan2(Math.sin(to-from),Math.cos(to-from))}
  function updateCamera(dt){
    const offset=width/height<.8?3.48:3.02;
    // Confine the camera to the lane to avoid clipping through walls and canopies.
    camGoal.set(clamp(pos.x+Math.sin(heading)*offset,-2.24,2.24),2.03+tilt*2.4,clamp(pos.z+Math.cos(heading)*offset,-23.1,10.9));
    aim.set(pos.x-.37*Math.cos(heading)-.81*Math.sin(heading),1.17+tilt*.12,pos.z+.37*Math.sin(heading)-.81*Math.cos(heading));
    if(dirtyCamera){camera.position.copy(camGoal);look.copy(aim);dirtyCamera=false}else{const k=1-Math.exp(-dt*9);camera.position.lerp(camGoal,k);look.lerp(aim,k)}
    camera.lookAt(look);camera.updateMatrixWorld();
  }
  function voyage(){
    if(fly)return fly.promise;
    clearInput();ui.shell.hidden=true;halo.visible=false;scenery.hull.visible=true;
    let resolve;const promise=new Promise(r=>resolve=r);fly={elapsed:0,resolve,promise};
    onProgress('Casting off from the landing…');return promise;
  }
  function sail(dt){
    fly.elapsed+=dt;const phase=clamp(fly.elapsed/(matchMedia('(prefers-reduced-motion: reduce)').matches?1.5:6),0,1);
    const t=phase*phase*(3-2*phase),boat=scenery.hull;
    boat.position.set(-.6-12*t,-.35+.04*Math.sin(clock*2),-24.4-13.6*t);boat.rotation.set(0,.72,.018*Math.sin(clock*1.8));
    avatar.position.copy(boat.position);avatar.position.y+=.29;avatar.rotation.y=3.74;
    camera.position.set(boat.position.x+3.72*Math.cos(t*1.42),boat.position.y+2.12+t*1.58,boat.position.z+4.6-.85*t);
    camera.lookAt(boat.position.x-.40,boat.position.y+1.18,boat.position.z-.6);camera.updateMatrixWorld();
    if(phase>=1){const {resolve}=fly;fly=null;boat.visible=false;setEra('amarna');ui.shell.hidden=!active;updateCamera(0);resolve();}
  }
  let frame;
  function animate(timestamp){
    frame=requestAnimationFrame(animate);const sec=timestamp/1000,dt=Math.min(.22,Math.max(0,sec-last));last=sec;
    if(!active&&!fly)return;clock+=dt;worldUpdate(clock,dt);
    let moving=false;
    if(fly){sail(dt)}else{
      const prevX=pos.x,prevZ=pos.z;
      if(route){
        const waypoint=route.waypoints[0];viewPlane.copy(waypoint).sub(pos);const len=viewPlane.length();
        if(len<=.08){route.waypoints.shift();if(!route.waypoints.length){
          const id=route.id;route=null;if(id){const o=entities[id].position;followLook=Math.atan2(pos.x-o.x,pos.z-o.z);avatar.rotation.y=Math.atan2(o.x-pos.x,o.z-pos.z);}
        }}else{const speed=Math.min(dt*4.1,len);pos.addScaledVector(viewPlane,speed/len);
          if(Math.abs(viewPlane.z)>1.2)followLook=Math.atan2(-viewPlane.x,-viewPlane.z);
        }
      }else{
        const forward=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))-joy.y;
        const side=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+joy.x,norm=Math.max(1,Math.hypot(forward,side));
        if(keys.has('ArrowLeft')||keys.has('KeyQ'))turn(dt*1.8);if(keys.has('ArrowRight'))turn(-dt*1.8);
        const speed=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?4.4:3.12);move(side*speed/norm,forward*speed/norm);
      }
      heading+=signedAngle(heading,followLook)*(1-Math.exp(-dt*3.4));
      moving=Math.hypot(pos.x-prevX,pos.z-prevZ)>.001;
      if(moving)avatar.rotation.y+=signedAngle(avatar.rotation.y,Math.atan2(pos.x-prevX,pos.z-prevZ))*(1-Math.exp(-dt*15));
      avatar.position.copy(pos);updateCamera(dt);
    }
    avatar.userData.animate(clock,moving?'walk':'idle');
    for(let i=0;i<cast.length;i++){
      const id=cast[i],obj=entities[id],home=base[id];const d=distance(id),isWalker=id==='worker'||id==='harbor';
      if(isWalker){
        const phase=clock*.31+i*2,delta=id==='worker'?.57:.30;
        obj.position.z=home.z+Math.sin(phase)*delta;
        if(d>3.1)obj.rotation.y=Math.cos(phase)>0?0:Math.PI;
      }
      if(d<3.1)obj.rotation.y+=signedAngle(obj.rotation.y,Math.atan2(pos.x-obj.position.x,pos.z-obj.position.z))*(1-Math.exp(-dt*3));
      obj.visible=!!gl||d<11;obj.userData.animate(clock,d<2.5?'gesture':isWalker?'walk':id==='potter'||id==='goldsmith'?'work':'idle');
    }
    detect();updatePin();if(fly)ui.pin.hidden=true;
    if(gl||sec-lastDraw>=.075){renderer.render(scene,camera);lastDraw=sec}
  }
  frame=requestAnimationFrame(animate);onProgress(gl?'River quarter ready.':'River quarter ready in compatibility graphics.');
  return {setEra,setTarget,travel,setActive,turn,move,setCollected,voyage,interact:action,
    dispose(){cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',clearInput);
      canvas.removeEventListener('pointerdown',pointerDown);canvas.removeEventListener('pointermove',pointerMove);canvas.removeEventListener('pointerup',pointerUp);ui.shell.remove();renderer.dispose?.();}
  };
}
