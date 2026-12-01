// Original reconstruction informed by the Middle Kingdom Meketre models, The Met.
// Porch and Garden (544256), Travelling Boat (544214), Model Sailboat (577298).
// Architecture, layout, surface artwork and plant meshes are original to this game.
export function buildWorld(T, scene) {
  let seed = 1832;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const range=(a,b)=>a+(b-a)*rnd(), V=(x,y,z)=>new T.Vector3(x,y,z);
  const group = new T.Group(); scene.add(group);
  // Batch transformed geometry by material. The palm leaflets, reed bundles and masonry all
  // share the same handful of GPU submissions as their more distant counterparts.
  const batches = new Map();
  function add(geo, mat, x=0,y=0,z=0, rx=0,ry=0,rz=0) {
    const matrix = new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)), V(1,1,1));
    geo.applyMatrix4(matrix);
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.attributes.normal) g.computeVertexNormals();
    const b=batches.get(mat)||{p:[],n:[],uv:[]}; batches.set(mat,b);
    for (const [k,name] of [['p','position'],['n','normal'],['uv','uv']]) {
      const attr=g.attributes[name];
      if(attr) for(let i=0;i<attr.array.length;i++) b[k].push(attr.array[i]);
      else for(let i=0;i<g.attributes.position.count*2;i++) b[k].push(0);
    }
    if(g!==geo)g.dispose(); geo.dispose();
  }
  function surface(type) {
    const c=document.createElement('canvas');c.width=c.height=256;
    const ctx=c.getContext('2d'), im=ctx.createImageData(256,256);
    const base={brick:[194,151,108],plaster:[218,193,153],wood:[122,81,47],linen:[233,217,172],ochre:[176,86,52],sand:[205,177,135],water:[74,136,139],reed:[157,130,77]}[type];
    for(let y=0;y<256;y++)for(let x=0;x<256;x++){
      const row=Math.floor(y/32), brickX=(x+(row%2)*32)%64, by=y%32;
      let f=range(-9,9)+3*Math.sin(x*.08)*Math.sin(y*.13);
      if(type==='brick')f+= (brickX<2||by<2?-20:0)+(by===3?9:0)+5*Math.sin(Math.floor((x+(row%2)*32)/64)*8+row*14);
      if(type==='wood')f+=8*Math.sin(x*.48+3*Math.sin(y*.035))+6*Math.cos(x*.22+2*Math.sin(y*.051));
      if(type==='linen'||type==='ochre')f+= (x%4===0?-15:0)+(y%4===0?-10:0)+(x%4===1?8:0);
      if(type==='reed')f+=(x%12<2?-35:4)+(y%48<3?-35:0);
      if(type==='water')f+=4*Math.sin(y*.61+Math.sin(x*.04)*2);
      const o=(y*256+x)*4; for(let k=0;k<3;k++)im.data[o+k]=base[k]+f;im.data[o+3]=255;
    }ctx.putImageData(im,0,0);
    if(type==='sand'||type==='brick'||type==='plaster'){
      for(let i=0;i<600;i++){const x=rnd()*256,y=rnd()*256;ctx.strokeStyle=rnd()<.5?'rgba(71,51,34,.16)':'rgba(255,241,208,.31)';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+range(1,4),y+range(-1,2));ctx.stroke();}
    }
    const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
    return new T.MeshStandardMaterial({map:tex,roughness:.96,side:T.DoubleSide});
  }
  const material=(color)=>new T.MeshStandardMaterial({color,roughness:.94,side:T.DoubleSide});
  const brick=surface('brick'), plaster=surface('plaster'), wood=surface('wood'), linen=surface('linen'), ochre=surface('ochre'), sand=surface('sand'), reed=surface('reed');
  const red=material(0x93482f), gold=material(0xc48a41), teal=material(0x397e7d), ink=material(0x413127), clay=material(0xb87850), pale=material(0xcf9b72), copper=material(0xab633b), green=[material(0x546c43),material(0x708353),material(0x8d985e)];
  function box(x,y,z,w,h,d,m,ry=0) {
    const geo=new T.BoxGeometry(w,h,d),uv=geo.attributes.uv, p=geo.attributes.position,n=geo.attributes.normal;
    for(let i=0;i<p.count;i++){let u,v;
      if(Math.abs(n.getY(i))>.9){u=p.getX(i);v=p.getZ(i);}
      else if(Math.abs(n.getX(i))>.9){u=p.getZ(i);v=p.getY(i);}
      else {u=p.getX(i);v=p.getY(i);}
      const scale=m===sand?.45:1;uv.setXY(i,u*scale,v*scale);
    }add(geo,m,x,y,z,0,ry);
  }
  function rod(a,b,r1,r2,m,seg=8) {
    const d=b.clone().sub(a), g=new T.CylinderGeometry(r2,r1,d.length(),seg);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
    const p=a.clone().lerp(b,.5);add(g,m,p.x,p.y,p.z);
  }
  function sheet(points,faces,m,uv) {
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(p=>p.toArray()),3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv||points.flatMap(p=>[p.x+p.z*.7,p.y+p.z*.35]),2));g.setIndex(faces);g.computeVertexNormals();add(g,m);
  }
  const sc=document.createElement('canvas');sc.width=sc.height=64;
  const sx=sc.getContext('2d'),gradient=sx.createRadialGradient(32,32,0,32,32,31);gradient.addColorStop(0,'rgba(63,40,23,.44)');gradient.addColorStop(.6,'rgba(78,49,29,.27)');gradient.addColorStop(1,'rgba(89,56,28,0)');sx.fillStyle=gradient;sx.fillRect(0,0,64,64);
  const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  function soft(x,z,w,d){const g=new T.PlaneGeometry(w,d);add(g,shadow,x,.017,z,-Math.PI/2);}
  box(0,-.42,24,210,.8,95,sand);
  // Broken stretches of pale plaster reveal brick. Roof beam ends and reed matting
  // make the backs of the workshop stalls legible even from the water.
  function house(x,z,w,d,h) {
    box(x,h*.5,z,w,h,d,brick);
    box(x,h+.055,z,w+.16,.19,d+.16,plaster);
    const sign=Math.sign(x),face=x-sign*(w/2+.013);
    for(const q of [-1,1]){
      box(face,h*.55,z+q*d*.325,.035,h*.83,d*.33,plaster);
      box(face-sign*.025,.35,z+q*d*.325,.06,.20,d*.33,red);
      box(face-sign*.028,.54,z+q*d*.325,.07,.07,d*.33,teal);
    }
    box(face-sign*.015,h*.35,z,.04,h*.70,Math.min(1.13,d*.23),ink);
    box(face-sign*.065,h*.72,z,.18,.17,Math.min(1.42,d*.32),wood);
    for(let i=0;i<d;i+=.53)rod(V(face,h-.12,z-d/2+i),V(face-sign*.21,h-.12,z-d/2+i),.065,.062,wood);
    if(h>3){box(face-sign*.02,h*.78,z+d*.28,.05,.37,.50,ink);for(let s=-.17;s<.21;s+=.12)box(face-sign*.06,h*.78,z+d*.28+s,.05,.39,.035,wood);}
    soft(x,z,w+2,d+2);
  }
  [[-8,0,6,6.3,3.65],[-8,-7.2,6.2,5.6,3.18],[-8.4,-14.4,7,6,3.9],[-6.5,8,4,6,3.12],[8,-11.4,6.3,6.8,3.25],[8,-3,5.7,6,4.35],[7.7,6.2,5.7,6.1,3.32],[12,-17,5.5,4,3.02],[-15,-16,5,7,4.1]].forEach(a=>house(...a));
  function canopy(x,z,w,d,h,m){
    const sx=Math.sign(x),outer=x-sx*w*.5,inner=x+sx*w*.5;
    for(const end of [-1,1]){
      const ze=z+end*d/2;
      rod(V(outer,0,ze),V(outer+.04,h+.18,ze),.075,.048,wood);
      rod(V(inner,0,ze),V(inner,h+.46,ze),.09,.058,wood);
      rod(V(outer,h-.04,ze),V(inner,h+.29,ze),.055,.048,wood);
      rod(V(outer,h-.55,ze),V(outer+sx*.42,h+.015,ze),.035,.029,wood);
    }
    rod(V(outer,h+.03,z-d/2-.14),V(outer,h+.03,z+d/2+.14),.064,.06,wood);
    const strips=12,runs=8;
    for(let j=0;j<strips;j++){
      const points=[],faces=[];
      for(let i=0;i<=runs;i++)for(let k=0;k<=1;k++){
        const u=i/runs,v=(j+k)/strips;points.push(V(inner+(outer-inner)*u,h+.32*(1-u)-.25*Math.sin(u*Math.PI)-.12*Math.sin(v*Math.PI)+.04*Math.cos(v*20),z+(v-.5)*d));
      }
      for(let i=0;i<runs;i++){const n=i*2;faces.push(n,n+1,n+2,n+1,n+3,n+2);}
      const cloth=(j===1||j===10)?(m===linen?ochre:linen):m;sheet(points,faces,cloth);
      const a=points[points.length-2],b=points[points.length-1];
      sheet([a,b,b.clone().add(V(-sx*.03,-.15,0)),a.clone().add(V(-sx*.03,-.19,0))],[0,1,2,0,2,3],cloth);
    }
    soft(x,z,w+.8,d+.8);
  }
  canopy(-3.9,0,3.4,4.8,2.65,linen);canopy(4.1,-11,3.6,5.3,2.75,ochre);
  canopy(-5.1,-14.4,2.5,3.9,2.75,reed);
  function table(x,z,w,d,top){
    for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w/2-.10),top*.48,z+b*(d/2-.10),.105,top*.96,.105,wood);
    box(x,top-.065,z,w,.13,d,wood);soft(x,z,w*1.5,d*1.7);
  }
  table(-3,0,1.12,2.25,.87);table(3,-11,1.28,2.55,.84);
  box(3,.90,-11,.82,.09,1.36,reed);
  for(const s of [-1,1]){box(3+s*.41,.96,-11,.038,.085,1.39,wood);box(3,.96,-11+s*.68,.85,.085,.038,wood);}
  function jar(x,y,z,r,h,m,kind=0){
    const profile=kind===1?[[0,0],[.7,.02],[1,.46],[.85,.83],[.95,.90],[.88,.99],[.72,1],[.68,.91]]:[[0,0],[.49,.02],[.75,.14],[1,.48],[.92,.67],[.46,.84],[.39,.92],[.53,.95],[.51,.99],[.34,1],[.33,.91]];
    add(new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a*r,b*h)),18),m,x,y,z);
    add(new T.CircleGeometry(r*(kind===1?.70:.34),18),ink,x,y+h*.908,z,-Math.PI/2);
    if(!y)soft(x,z,r*3.1,r*3.1);
  }
  for(const [x,z,s] of [[-4.55,2.3,1],[-4.82,1.7,.82],[-4.25,2.6,.53],[3.95,-13.1,.97],[3.48,-13.46,.71],[4.34,-9.1,1],[-5.2,-9.4,.75],[5.1,.4,.93],[-5.4,6.2,.84],[-5.0,6.55,.61],[4.7,-15.5,.85],[5.15,-15.8,.74]]){
    jar(x,0,z,.32*s,.91*s,rnd()<.5?clay:pale);
  }
  for(const [x,z] of [[3,-10.07],[3.17,-11.99],[-3.1,.76],[-3.17,-.74]])jar(x,x>0?.84:.87,z,.17,.15,x>0?pale:copper,1);
  box(-3,.92,.3,.34,.09,.32,plaster);
  for(let i=0;i<3;i++)rod(V(-3.3+i*.12,.9,-.24),V(-3.28+i*.12,.9,-.56),.017,.011,copper);
  // Raised bank and plank quay, ending before the river surface.
  for(let i=0;i<22;i++)box(-3.8+i*.36,.05,-22.4,.35,.12,2.1,wood);
  for(const x of [-4,-.25,3.7])rod(V(x,-.35,-23.35),V(x,.70,-23.35),.135,.105,wood);
  const water=surface('water');water.roughness=.47;water.map.repeat.set(1,1);
  box(0,-.83,-56,220,.68,65.6,water);box(0,-.55,-110,250,1.1,55,sand);
  function boat(x,z,length,angle){
    const beam=length*.22,coords=[],faces=[],segments=22;
    function world(u,v,y){return V(x+u*Math.cos(angle)-v*Math.sin(angle),y,z+u*Math.sin(angle)+v*Math.cos(angle));}
    for(let i=0;i<=segments;i++){
      const t=i/segments,u=(t-.5)*length,wide=Math.pow(Math.sin(t*Math.PI),.67)*beam/2,tip=Math.pow(Math.abs(t-.5)*2,3);
      coords.push(world(u,-wide,.02+tip*.70),world(u,-wide*.66,-.36+tip*.68),world(u,0,-.46+tip*.63),world(u,wide*.66,-.36+tip*.68),world(u,wide,.02+tip*.70));
      if(i){for(let k=0;k<4;k++){const a=(i-1)*5+k;faces.push(a,a+1,a+5,a+1,a+6,a+5);}}
    }sheet(coords,faces,wood);
    for(let i=3;i<segments-2;i+=2){const a=coords[i*5],b=coords[i*5+4];rod(a,b,.068,.068,wood);}
    const mast=world(.1,0,0),top=world(.1,0,length*.67);rod(mast,top,.075,.04,wood);
    const ay=length*.6,by=length*.25,s=length*.21;
    const a=world(.1,-s,ay+.23),b=world(.1,s,ay-.23),c=world(.22,s*.83,by-.18),d=world(.22,-s*.83,by+.18),mid=world(.64,0,(ay+by)/2);
    sheet([a,b,c,d,mid],[0,1,4,1,2,4,2,3,4,3,0,4],linen);rod(a,b,.045,.039,wood);rod(c,d,.035,.035,wood);
    for(const u of [-.46,.46])rod(top,world(length*u,0,.35),.012,.012,reed,5);
  }
  boat(-6,-28,7.8,-.5);boat(10,-38,10,.34);boat(-24,-47,7.2,.72);
  function palm(x,z,h,tilt){
    let p=V(x,0,z),c;for(let k=1;k<=11;k++){
      const t=k/11;c=V(x+tilt*t*t,h*t,z+.35*t*t);rod(p,c,.24*(1-.48*t),.187*(1-.45*t),wood,9);p=c;
    }
    const span=h*.48;
    for(let f=0;f<13;f++){
      const ang=f*2.4+range(-.12,.12),dir=V(Math.cos(ang),0,Math.sin(ang)),side=V(-dir.z,0,dir.x);
      const lift=f%3===0?.38:.20,len=span*range(.78,1.08),tips=[],faces=[];
      function along(t){return c.clone().addScaledVector(dir,len*t).add(V(0,len*(Math.sin(t*Math.PI)*lift-.30*t*t),0));}
      for(let j=0;j<5;j++)rod(along(j/5),along((j+1)/5),.04*(1-j/6),.028*(1-j/6),green[f%3],4);
      for(let j=1;j<=17;j++)for(const s of [-1,1]){
        const t=j/19,q=along(t),blade=len*(.05+.20*Math.sin(t*Math.PI)),end=q.clone().addScaledVector(side,s*blade).addScaledVector(dir,blade*.66).add(V(0,-blade*.49,0)),n=tips.length;
        tips.push(q,along(t+.045),end);faces.push(n,n+1,n+2);
      }sheet(tips,faces,green[f%3]);
    }soft(x,z,1.2,1.2);
  }
  [[-5.2,-4.8,6.2,-.48],[5.45,-6.8,6.7,.28],[5.5,-17.6,6.4,.6],[-7,-20,7.9,-.7],[12,-20.3,7.4,.5],[-11,6,7.2,-.8],[-19,-21,6.8,1],[17,0,8,.4]].forEach(a=>palm(...a));
  for(let i=0;i<40;i++){
    const x=range(-43,43);if(Math.abs(x)<4.8)continue;const z=range(-23.4,-21.7);
    for(let j=0;j<7;j++){const a=V(x+range(-.22,.22),0,z+range(-.2,.2)),b=a.clone().add(V(range(-.2,.2),range(.4,1.25),range(-.2,.2)));rod(a,b,.023,.012,green[j%3],4);
      if(j%2===0)rod(b,b.clone().add(V(.03,.16,0)),.047,.033,reed,5);}
  }
  const bluff=material(0xb29878);
  for(let i=0;i<12;i++){
    const x=-101+i*18,z=range(-114,-95),h=range(6,17),w=range(16,32);
    const positions=[V(x-w,-1,z),V(x+w,-1,z),V(x+w*.54,h*.77,z-6),V(x+w*.25,h,z-7),V(x-w*.36,h*.85,z-4)];
    sheet(positions,[0,1,2,0,2,3,0,3,4],bluff);
  }
  for(const [mat,b] of batches){
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=mesh.castShadow=mat!==shadow&&mat!==water;group.add(mesh);
  }
  // Gradient sky keeps a warm low horizon and blue-green upper atmosphere.
  const sky=new T.Mesh(new T.SphereGeometry(175,32,18), new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{low:{value:new T.Color(0xf9d5a0)},high:{value:new T.Color(0x78abbd)}},
    vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 ray;uniform vec3 low;uniform vec3 high;void main(){vec3 r=normalize(ray);float t=smoothstep(-.08,.74,r.y);float sun=max(dot(r,normalize(vec3(-.58,.36,-.74))),0.);gl_FragColor=vec4(mix(low,high,t)+vec3(1.,.70,.30)*(.10*pow(sun,13.)+.65*smoothstep(.9984,.9992,sun)),1.);\n#include <colorspace_fragment>\n}'
  }));sky.renderOrder=-100;group.add(sky);
  scene.fog=new T.FogExp2(0xe6c798,.011);
  scene.add(new T.HemisphereLight(0xffefd4,0xc6a17a,1.65));
  const sun=new T.DirectionalLight(0xffe1ac,2.35);sun.position.set(-16,22,-12);scene.add(sun);
  return function update(time){water.map.offset.set(Math.sin(time*.09)*.04,time*.014);};
}
