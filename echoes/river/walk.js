import * as T from 'three';
import {makeLife} from './life.js?v=final1';
import {buildTown} from './town.js?v=final1';
import {createActor} from './cast.js?v=final1';
import {SoftwareRenderer} from '../game/software.js';
const clamp=T.MathUtils.clamp;
export async function openWorld(canvas,kind,events){
 const gl=canvas.getContext('webgl2',{antialias:true})||canvas.getContext('webgl',{antialias:true});
 const renderer=gl?new T.WebGLRenderer({canvas,context:gl}):new SoftwareRenderer(T,canvas);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.1,180),town=buildTown(T,scene,kind);
 const actors=await Promise.all(['player','maker','witness','townie'].map(role=>createActor(T,role,kind)));
 const [player,maker,witness,townie]=actors, p=player.position;
 scene.add(...actors);p.set(0,0,12);
 for(const [name,actor] of [['maker',maker],['witness',witness]]){const s=town.stations[name];actor.position.set(s.x,0,s.z);actor.rotation.y=s.yaw}
 const life=makeLife(T,scene,kind,town,{maker,witness,townie},events);
 const find=town.stations.find,pickup=new T.Group(),mat=new T.MeshStandardMaterial({color:['heart','royal'].includes(kind)?0xe2ac4b:0x45c4b5,roughness:.32});
 for(let i=0;i<3;i++){
   const geom=kind==='heart'||kind==='wah'?new T.TorusGeometry(.1,.032,8,14):kind==='royal'?new T.IcosahedronGeometry(.12,0):new T.CylinderGeometry(.12,.11,.075,7);
   const m=new T.Mesh(geom,mat);m.position.set((i-1)*.19,0,i%2*.13);m.rotation.x=1.05;pickup.add(m)
 }
 pickup.position.set(find.x,find.y,find.z);scene.add(pickup);
 const keys=new Set(),stick=document.querySelector('#stick'),thumb=stick.firstElementChild,pin=document.querySelector('#pin');
 let joy=[0,0],active=false,route=[],target='maker',yaw=0,tilt=.09,last=0,frame,near=null,drag=null,drawAt=0,bob=0;
 const goal=new T.Vector3(),look=new T.Vector3(),proj=new T.Vector3(),ray=new T.Raycaster();
 function resize(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(gl?Math.min(devicePixelRatio,1.5):1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 resize();window.addEventListener('resize',resize);
 function blocked(x,z){return town.obstacles.some(b=>x>b.minX-.17&&x<b.maxX+.17&&z>b.minZ-.17&&z<b.maxZ+.17)}
 function move(dx,dz){const x=clamp(p.x+dx,-12,12),z=clamp(p.z+dz,-14,13);if(!blocked(x,p.z))p.x=x;if(!blocked(p.x,z))p.z=z}
 // Find a collision-free path across the shared courtyard on a half-meter grid.
 function pathTo(x,z){
   const snap=v=>Math.round(v*2),key=(a,b)=>a+','+b;
   const start=[snap(p.x),snap(p.z)],end=[snap(x),snap(z)],queue=[start],parent=new Map([[key(...start),null]]);
   let found=start,min=Infinity;
   for(let i=0;i<queue.length;i++){
     const cur=queue[i],d=Math.hypot(cur[0]-end[0],cur[1]-end[1]);
     if(d<min){min=d;found=cur}if(!d)break;
     for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
       const a=cur[0]+dx,b=cur[1]+dz,k=key(a,b);
       if(parent.has(k)||a< -24||a>24||b< -28||b>26||blocked(a/2,b/2))continue;
       parent.set(k,cur);queue.push([a,b])
     }
   }
   const chain=[];for(let c=found;c&&parent.get(key(...c));c=parent.get(key(...c)))chain.push([c[0]/2,c[1]/2]);
   route=chain.reverse();
 }
 function go(id){life.release();const a=town.stations[id].approach;pathTo(a.x,a.z)}
 function keyDown(e){if(!active||e.target.matches('textarea,input'))return;
   if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft'].includes(e.code)){life.release();keys.add(e.code);route=[];e.preventDefault()}
   if(e.code==='KeyE'&&near&&!e.repeat)events.interact(near)
 }
 function keyUp(e){keys.delete(e.code)}
 function stickMove(e){life.release();const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,len=Math.max(27,Math.hypot(x,y));joy=[x/len,y/len];thumb.style.transform='translate('+joy[0]*23+'px,'+joy[1]*23+'px)';route=[]}
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stickMove(e)};stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))stickMove(e)};stick.onlostpointercapture=()=>{joy=[0,0];thumb.style.transform=''};
 canvas.onpointerdown=e=>{if(!active)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,tilt,moved:false}};
 canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6){life.release();drag.moved=true;yaw=drag.yaw-dx*.006;tilt=clamp(drag.tilt+dy*.003,-.15,.48)}};
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerup=e=>{if(!active||!drag)return;if(!drag.moved){life.release();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
   const h=ray.intersectObjects([maker,witness,...(pickup.visible?[pickup]:[])],true)[0];
   if(h){let o=h.object;while(o&&!([maker,witness,pickup].includes(o)))o=o.parent;const id=o===maker?'maker':o===witness?'witness':'find';if(distance(id)<2.8)events.interact(id);else go(id)}
   else{const hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());if(hit&&Math.abs(hit.x)<12&&hit.z>-14&&hit.z<13)pathTo(hit.x,hit.z)}
 }drag=null};
 const distance=id=>Math.hypot(p.x-town.stations[id].x,p.z-town.stations[id].z);
 function setActive(v){if(!v)life.release();active=v;keys.clear();joy=[0,0];route=[];drag=null;if(!v)pin.hidden=true}
 function loop(ms){
   frame=requestAnimationFrame(loop);const t=ms/1000,dt=clamp(t-last,0,.28);last=t;if(!active)return;
   const prev=p.clone();let dx=0,dz=0;
   if(route.length){
     let budget=dt*5;
     while(route.length&&budget>.001){
       const [x,z]=route[0],d=Math.hypot(x-p.x,z-p.z);
       if(d<.04){route.shift();continue}
       const used=Math.min(d,budget),ox=p.x,oz=p.z;move((x-p.x)*used/d,(z-p.z)*used/d);
       if(Math.hypot(p.x-ox,p.z-oz)<.0001){route=[];break}
       budget-=used;
     }
     if(p.distanceTo(prev)>.02){const towards=Math.atan2(prev.x-p.x,prev.z-p.z);yaw+=Math.atan2(Math.sin(towards-yaw),Math.cos(towards-yaw))*Math.min(1,dt*4)}
   }
   else{dx=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)+joy[0];dz=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+joy[1];
     yaw+=dt*1.8*((keys.has('ArrowLeft')?1:0)-(keys.has('ArrowRight')?1:0));const k=dt*(keys.has('ShiftLeft')?6:3.7)/Math.max(1,Math.hypot(dx,dz));move((Math.cos(yaw)*dx+Math.sin(yaw)*dz)*k,(-Math.sin(yaw)*dx+Math.cos(yaw)*dz)*k)}
   const walk=p.distanceTo(prev)>.005;
   if(walk)player.rotation.y=Math.atan2(p.x-prev.x,p.z-prev.z);bob+=walk?dt*6:0;
   player.userData.animate(t,walk?'walk':'idle');
   const observer=['heart','flowers'].includes(kind)?maker:witness;observer.userData.animate(t,'idle');life.update(t,dt,p);
   pickup.rotation.y=.15*Math.sin(t*.8);town.update(t,dt);
   const visible=['maker','find','witness'].filter(id=>id!=='find'||pickup.visible);
   near=visible.filter(id=>distance(id)<2.65).sort((a,b)=>a===target?-1:b===target?1:distance(a)-distance(b))[0]||null;
   goal.set(p.x+3.15*Math.sin(yaw),2.22+tilt*3,p.z+3.15*Math.cos(yaw));if(life.watching)goal.copy(life.cameraAt);camera.position.lerp(goal,1-Math.exp(-dt*(life.watching?4:11)));
   look.set(p.x-Math.sin(yaw),1.18,p.z-Math.cos(yaw));if(life.watching)look.copy(life.focus);camera.lookAt(look);camera.updateMatrixWorld();
   if(target&&!life.watching){const s=town.stations[target];proj.set(s.x,s.y+(target==='find'?.35:1.97),s.z).project(camera);pin.hidden=proj.z>1||proj.z<0||Math.abs(proj.x)>.94||Math.abs(proj.y)>.88;pin.style.left=(proj.x+1)*50+'%';pin.style.top=(1-proj.y)*50+'%'}else pin.hidden=true;
   events.update(near,target?distance(target):0,route.length>0);
   if(gl||t-drawAt>.085){renderer.render(scene,camera);drawAt=t}
 }
 camera.position.set(0,2.4,15);player.rotation.y=Math.PI;window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);
 frame=requestAnimationFrame(loop);
 return {go,setActive,watch(){route=[];keys.clear();joy=[0,0];return life.watch()},showPiece:life.showPiece,setTarget(id){target=id},collect(v){pickup.visible=!v},wear(v){player.userData.wear(v)},dispose(){cancelAnimationFrame(frame);window.removeEventListener('resize',resize);window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);scene.traverse(o=>o.geometry?.dispose());renderer.dispose?.();pin.hidden=true}}
}
