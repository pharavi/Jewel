// Imagined courtyards. Architectural references: Meketre's garden (The Met, 20.3.13),
// the Lahun town and pyramid (UCL Digital Egypt), and the Amarna Project's North Palace.
const districts = {
  wah: {
    light: 0xffe3ad, sky: '#518ea1', mist: '#fde4b3', ground: [222, 189, 136],
    plaster: [234, 215, 177], cloth: '#236e6e', accent: '#ac422e', sun: [-.31, .52, -.8],
    maker: [-4.8, 5, 'Linen portico'], find: [6, -3, 'Bead market'], witness: [-5, -11, 'Estate landing']
  },
  royal: {
    light: 0xffd18f, sky: '#729098', mist: '#ffd79a', ground: [216, 163, 101],
    plaster: [209, 163, 109], cloth: '#9b3f29', accent: '#156371', sun: [.55, .42, -.65],
    maker: [5.6, 4.5, 'Goldsmith’s yard'], find: [-5.4, -10, 'Stone landing'], witness: [-6, 1, 'Painted court']
  },
  heart: {
    light: 0xffba81, sky: '#545f89', mist: '#ffc5a0', ground: [206, 152, 119],
    plaster: [215, 179, 151], cloth: '#334c76', accent: '#ab4935', sun: [-.66, .29, -.51],
    maker: [5.3, 2, 'Carver’s court'], find: [-6, 6.1, 'Linen stall'], witness: [-5.2, -8, 'Cliff path']
  },
  flowers: {
    light: 0xfff0cd, sky: '#3388b0', mist: '#fcf0cb', ground: [227, 198, 147],
    plaster: [244, 231, 201], cloth: '#226485', accent: '#c54831', sun: [.33, .85, -.51],
    maker: [-5.6, 2.3, 'Kiln courtyard'], find: [5.5, -8, 'Mold bench'], witness: [5.5, 5, 'Lotus garden']
  }
};

export function buildTown(T, scene, kind) {
  const config = districts[kind];
  if (!config) throw Error('Unknown time period');
  let seed = 578976 + Object.keys(districts).indexOf(kind) * 4001;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const span = (lo, hi) => lo + (hi - lo) * random();
  const pick = choices => choices[Math.floor(choices.length * random())];
  const TAU = Math.PI * 2;
  const vec = (x, y, z) => new T.Vector3(x, y, z);
  const sunlight = vec(...config.sun).normalize();
  const obstacles = [];
  function block(x, z, w, d) {
    obstacles.push({minX:x-w/2, maxX:x+w/2, minZ:z-d/2, maxZ:z+d/2});
  }
  const stations = {};
  for (const id of ['maker', 'find', 'witness']) {
    const [x,z,label] = config[id], side = Math.sign(x);
    stations[id] = {
      x, z, label, yaw:-side*Math.PI/2, y:id === 'find' ? .98 : 0,
      approach:{x:x-side*1.35,z}
    };
  }
  const root = new T.Group();
  scene.add(root);
  const batches = new Map();
  const motions = [];
  function paint(w, h=w) {
    const c = document.createElement('canvas');
    c.width=w;
    c.height=h;
    return c.getContext('2d');
  }
  function mapped(ctx, basic=false) {
    const map = new T.CanvasTexture(ctx.canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.anisotropy = 4;
    const Material = basic ? T.MeshBasicMaterial : T.MeshLambertMaterial;
    return new Material({map, side:T.DoubleSide, toneMapped:!basic});
  }
  function rect(ctx,color,x,y,w,h){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  function poly(ctx,color,points){
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(p=>ctx.lineTo(...p));
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
  }
  function oval(ctx,color,x,y,rx,ry,angle=0){
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,angle,0,TAU);
    ctx.fillStyle=color;
    ctx.fill();
  }
  function grain(ctx, strength=10){
    const {width:w,height:h}=ctx.canvas;
    const image = ctx.getImageData(0,0,w,h);
    const p = image.data;
    for(let i=0;i<p.length;i+=4) {
      const n=span(-strength,strength);
      p[i]+=n;
      p[i+1]+=n;
      p[i+2]+=n;
    }
    ctx.putImageData(image,0,0);
  }
  const cream='#ecd8a7', deep='#2e3632', jade='#3f8278', gold='#d39c48';
  const {cloth,accent}=config;
  function wallTexture(isBrick) {
    const c=paint(256);
    rect(c,'rgb('+(isBrick ? [167,114,76] : config.plaster).join(',')+')',0,0,256,256);
    if(isBrick) {
      for(let i=0;i<8;i++){
        for(let x=i%2 ? -32 : 0;x<256;x+=64){
          rect(c,pick(['#693a2240','#f5ddae20','#8e614511']),x,i*32,64,32);
          rect(c,'#5037226f',x,i*32,63,3);
          rect(c,'#50372266',x,i*32,3,32);
          rect(c,'#ffe7b670',x+3,i*32+3,61,1);
        }
      }
    }
    for(let i=0;i<260;i++)oval(c,pick(['#84462707','#faf0e108']),span(0,256),span(0,256),span(2,42),span(1,24));
    for(let i=0;i<1200;i++)rect(c,pick(['#4a382422','#faf0e155']),span(0,256),span(0,256),span(1,4),1);
    grain(c);
    return mapped(c);
  }
  const plaster=wallTexture(false), brick=wallTexture(true);
  function woven(striped){
    const c=paint(256);
    rect(c,striped ? cloth : cream,0,0,256,256);
    if(striped){
      for(const x of [4,224]) {
        rect(c,cream,x,0,24,256);
        rect(c,accent,x+3,0,6,256);
        rect(c,deep,x+12,0,3,256);
      }
    }
    for(let i=0;i<256;i+=3) {
      rect(c,'#562c172e',0,i,256,1);
      rect(c,'#fffce825',i,0,1,256);
    }
    grain(c,6);
    return mapped(c);
  }
  const linen=woven(false), striped=woven(true);
  const woodPanel=paint(128);
  rect(woodPanel,'#845336',0,0,128,128);
  for(let i=0;i<480;i++)rect(woodPanel,pick(['#31170d38','#f6d99525']),span(0,128),span(-40,128),span(1,2),span(8,60));
  const wood=mapped(woodPanel);
  const colorCache=new Map();
  function solid(color){
    if(!colorCache.has(color))colorCache.set(color,new T.MeshLambertMaterial({color,side:T.DoubleSide}));
    return colorCache.get(color);
  }

  // Original nature frieze painted on lime plaster.
  const painting=paint(512,256);
  rect(painting,'#daba84',0,0,512,256);
  rect(painting,kind==='flowers' ? '#b2cdc0' : '#e9d9ae',0,26,512,203);
  for(let x=6;x<512;x+=21){
    const y=span(83,148),dx=span(-12,12);
    poly(painting,jade,[[x,215],[x+dx,y],[x+dx+2,y],[x+3,215]]);
    poly(painting,'#2c6459',[[x+dx,y+7],[x+dx-16,y-12],[x+dx+16,y-12]]);
    poly(painting,'#729564',[[x+dx,y+5],[x+dx-10,y-12],[x+dx+10,y-12]]);
    poly(painting,jade,[[x+2,211],[x+15,162],[x-4,178]]);
  }
  rect(painting,'#356f80',0,206,512,22);
  for(const x of [100,265,407]){
    const y=x===265?47:72;
    oval(painting,deep,x,y,23,9,-.13);
    oval(painting,'#f1dfae',x+1,y+1,21,7,-.13);
    poly(painting,deep,[[x+6,y+2],[x-26,y-36],[x-10,y]]);
    poly(painting,accent,[[x+3,y+2],[x-22,y-28],[x-8,y]]);
    oval(painting,'#365454',x+24,y-5,16,3,-.1);
    oval(painting,'#223639',x+36,y-7,6,5);
    poly(painting,gold,[[x+40,y-9],[x+56,y-6],[x+40,y-5]]);
  }
  for(const y of [6,231]) {
    rect(painting,deep,0,y,512,17);
    for(let x=0;x<32;x++)rect(painting,[accent,cream,jade,gold][x%4],x*16+1,y+2,14,13);
  }
  grain(painting,9);
  const mural=mapped(painting);

  // Ground uses a single atlas. Project silhouettes onto it so WebGL and
  // compatibility rendering both show the same shadows, without a shadow pass.
  const size=1536, extent=36, px=size/extent;
  const soil=paint(size), shadows=paint(size);
  const coord=v=>(v+extent/2)*px;
  rect(soil,'rgb('+config.ground.join(',')+')',0,0,size,size);
  for(let i=0;i<650;i++)oval(soil,pick(['#77513308','#fedf940d']),span(0,size),span(0,size),span(3,105),span(2,47));
  for(let i=0;i<9500;i++)rect(soil,pick(['#703b1a35','#fff8db50']),span(0,size),span(0,size),span(1,5),span(.5,2));
  for(const point of Object.values(stations)){
    for(let i=0;i<170;i++){
      const along=random();
      oval(soil,'#733f2413',coord(along*point.x+span(-1.4,1.4)),coord(12+along*(point.z-12)),1.6,4.7,span(-.4,.4));
    }
  }
  function ambient(x,z,w,d){
    soil.save();
    soil.translate(coord(x),coord(z));
    soil.scale(w*px,d*px);
    const gradient=soil.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,'#45272096');
    gradient.addColorStop(1,'#4d271603');
    rect(soil,gradient,-1,-1,2,2);
    soil.restore();
  }
  let casting=true;
  const dx=-sunlight.x/sunlight.y,dz=-sunlight.z/sunlight.y;
  function shadowTriangle(a,b,c){
    if(!casting||Math.max(a.y,b.y,c.y)<.09)return;
    shadows.beginPath();
    shadows.moveTo(coord(a.x+a.y*dx),coord(a.z+a.y*dz));
    shadows.lineTo(coord(b.x+b.y*dx),coord(b.z+b.y*dz));
    shadows.lineTo(coord(c.x+c.y*dx),coord(c.z+c.y*dz));
    shadows.closePath();
    shadows.fill();
  }

  // Bake geometry into small material batches, retaining shared vertex indices.
  function add(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(typeof mat==='string')mat=solid(mat);
    if(rx||ry||rz)geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)));
    if(x||y||z)geo.translate(x,y,z);
    let batch=batches.get(mat);
    if(!batch){batch={pos:[],uv:[],normal:[],idx:[]};batches.set(mat,batch)}
    const {position:p,normal:n,uv}=geo.attributes,start=batch.pos.length/3;
    for(let i=0;i<p.count;i++){
      batch.pos.push(p.getX(i),p.getY(i),p.getZ(i));
      batch.uv.push(uv?uv.getX(i):0,uv?uv.getY(i):0);
      batch.normal.push(n.getX(i),n.getY(i),n.getZ(i));
    }
    const corners=[vec(),vec(),vec()];
    for(let i=0;i<(geo.index?.count??p.count);i++){
      const j=geo.index?geo.index.getX(i):i;
      batch.idx.push(start+j);
      if(casting){
        corners[i%3].fromBufferAttribute(p,j);
        if(i%3===2)shadowTriangle(...corners);
      }
    }
    geo.dispose();
  }
  function flush(parent=root){
    for(const [m,b] of batches){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
      geo.setAttribute('normal',new T.Float32BufferAttribute(b.normal,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
      geo.setIndex(b.idx);
      parent.add(new T.Mesh(geo,m));
    }
    batches.clear();
  }
  function box(x,y,z,w,h,d,m){
    const g=new T.BoxGeometry(w,h,d);
    if(m===brick||m===plaster){
      const {position:p,normal:n,uv}=g.attributes;
      for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.8?p.getZ(i):p.getX(i))*.65,(Math.abs(n.getY(i))>.8?p.getZ(i):p.getY(i))*.85);
    }
    add(g,m,x,y,z);
  }
  function rod(a,b,r1,r2,m,n=8){
    const slope=b.clone().sub(a);
    const g=new T.CylinderGeometry(r2,r1,slope.length(),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),slope.normalize()));
    add(g,m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
  }
  function patch(points,m,uv){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(p=>p.toArray()),3));
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));
    const idx=[];
    for(let i=2;i<points.length;i++)idx.push(0,i-1,i);
    g.setIndex(idx);
    g.computeVertexNormals();
    add(g,m);
  }
  function facade(side,z,length,height,front=12.45) {
    const x=side*(front+2.25);
    box(x,height/2,z,4.5,height,length,kind==='royal'?brick:plaster);
    box(x,.28,z,4.67,.57,length+.12,brick);
    box(x,height,z,4.72,.21,length+.25,plaster);
    const line=front*side;
    const panel=(u,y,h,w,d,m)=>box(line-side*d/2,y,z+u,d,h,w,m);
    panel(0,1.05,2.10,1.17,.13,wood);
    for(const u of [-.61,.61])panel(u,1.09,2.18,.14,.24,plaster);
    panel(0,2.17,.14,1.6,.28,wood);
    for(const u of [-length*.3,length*.3]){
      panel(u,2.26,.58,.61,.11,deep);
      panel(u,2.61,.09,.8,.16,wood);
      for(const off of [-.17,0,.17])panel(u+off,2.26,.58,.06,.15,plaster);
    }
    for(let u=-length/2+.29;u<length/2;u+=.76)panel(u,height-.20,.13,.13,.23,wood);
    if(kind==='flowers'||kind==='wah'){
      panel(0,height-.34,.08,length,.04,cloth);
      panel(0,height-.43,.056,length,.04,accent);
    }
  }
  for(const side of [-1,1]){
    let z=-13;
    while(z<17) {
      const length=span(5,8);
      facade(side,z+length/2,length,span(3.18,5.8));
      z+=length+.08;
    }
  }
  // A garden wall and a gateway terminate the south approach.
  for(const side of [-1,1]){
    box(side*7.6,1.35,17,12,2.7,.55,plaster);
    box(side*2.07,2.17,16.95,.95,4.34,1,plaster);
    box(side*2.07,.43,16.95,.97,.85,1.02,brick);
    box(side*2.08,3.97,16.88,1.06,.18,1.22,cloth);
  }
  box(0,4.22,16.95,4.94,.4,.91,plaster);
  box(0,1.99,17,3.2,4,.23,wood);
  box(0,2,16.87,.075,4,.075,deep);

  function column(x,z,h,painted) {
    rod(vec(x,0,z),vec(x,.23,z),.24,.21,plaster);
    rod(vec(x,.23,z),vec(x,h-.34,z),.14,.11,painted?cloth:wood);
    rod(vec(x,h-.36,z),vec(x,h,z),.114,.244,painted?jade:wood);
    for(const y of [.42,h-.46,h-.39])rod(vec(x,y,z),vec(x,y+.045,z),.144,.144,painted?gold:cream);
    block(x,z,.43,.43);
  }
  function vessel(x,y,z,h,glazed=false){
    const points=[[.19,0],[.36,.39],[.35,.58],[.16,.84],[.16,.94],[.20,.95],[.206,1],[.14,1],[.14,.9]];
    const g=new T.LatheGeometry(points.map(([r,l])=>new T.Vector2(h*r,h*l)),12);
    add(g,glazed?cloth:pick(['#b96335','#bd7545','#955131']),x,y,z);
    add(new T.CircleGeometry(h*.142,12),deep,x,y+h*.91,z,-Math.PI/2);
    if(glazed)rod(vec(x,y+.49*h,z),vec(x,y+.54*h,z),.357*h,.355*h,gold,12);
    if(!y)ambient(x,z,h,h);
  }
  function bench(x,z,side,find) {
    box(x,.77,z,1.13,.14,2.36,wood);
    for(const a of [-.45,.45])for(const b of [-1,1])box(x+a,.36,z+b,.09,.72,.11,wood);
    box(x,.846,z,1.16,.01,1.43,striped);
    box(x-side*.57,.62,z,.012,.455,1.43,striped);
    block(x,z,1.16,2.39);
    ambient(x,z,1.2,2);
    for(const b of [-.91,.83])vessel(x+side*.22,.844,z+b,.34,b>0);
    if(find){
      for(const a of [-.45,.45])box(x+a,.876,z,.045,.047,.91,wood);
      for(const a of [-.45,.45])box(x,.876,z+a,.91,.047,.045,wood);
    }else{
      rod(vec(x,.89,z-.52),vec(x+.21,.89,z-.09),.025,.033,wood);
      rod(vec(x+.09,.88,z-.08),vec(x+.29,.88,z-.16),.065,.052,'#635249');
      for(let k=0;k<5;k++)box(x-.21,.86,z+k*.073,.31,.02,.018,gold);
    }
  }
  function awning(side,x,z,h,w,d){
    const start=x-side*w/2;
    for(const u of [start,x+side*w/2])for(const v of [z-d/2,z+d/2]){
      rod(vec(u,0,v),vec(u,h+(u===start?0:.5),v),.083,.065,wood);
      block(u,v,.19,.19);
      ambient(u,v,.5,.5);
    }
    const edge=(t,s)=>vec(start+side*t*w,h+t*.5-.15*Math.sin(Math.PI*t)-.20*Math.sin(Math.PI*s),z+(s-.5)*d);
    const strips=8;
    for(let i=0;i<strips;i++) {
      const s=i/strips,r=(i+1)/strips;
      const m=i%3===0?striped:linen;
      const uv=[[0,0],[1,0],[1,1],[0,1]];
      for(let j=0;j<4;j++){
        const a=j/4,b=(j+1)/4;
        patch([edge(a,s),edge(a,r),edge(b,r),edge(b,s)],m,uv);
      }
      const left=edge(0,s),right=edge(0,r);
      patch([left,right,right.clone().add(vec(0,-.2,0)),left.clone().add(vec(0,-.2,0))],m,uv);
    }
  }
  function court(side,x,z){
    const roof=x+side*1.85;
    box(roof,3.65,z,3.88,.26,5.86,plaster);
    box(roof,3.80,z,3.93,.08,5.96,cloth);
    box(roof,3.91,z,4.03,.14,6.06,plaster);
    for(const k of [-1,1])column(x,z+k*2.57,3.58,true);
    const back=roof+side*1.82;
    box(back,1.78,z,.36,3.55,5.64,plaster);
    block(back,z,.39,5.64);
    add(new T.PlaneGeometry(4.94,2.38),mural,back-side*.191,1.87,z,0,-side*Math.PI/2);
  }
  function decorateStation(id){
    const s=stations[id],side=Math.sign(s.x);
    ambient(s.x,s.z,.67,.56);
    if(id==='find')bench(s.x,s.z,side,true);
    if(id==='maker')bench(s.x+side*.94,s.z,side,false);
    const back=s.x+side*.78;
    const formal=(kind==='flowers'&&id==='witness')||(kind==='wah'&&id==='maker')||(kind==='royal'&&id==='witness');
    if(formal)court(side,back,s.z);
    else if(id!=='witness')awning(side,back+side*.89,s.z,3.5,3.25,5.68);
    const x=s.x+side*2.16;
    block(x,s.z+1.66,1.33,1.4);
    vessel(x,0,s.z+1.32,1.15);
    vessel(x-side*.36,0,s.z+2,.69,kind==='flowers');
    vessel(x+side*.46,0,s.z+1.85,.79);
    if(!formal&&id!=='witness'){
      const rear=x+side*.99;
      box(rear,1.38,s.z,.19,2.8,4.6,brick);
      block(rear,s.z,.25,4.62);
      for(let i=0;i<4;i++){
        const v=s.z-1.59+i*.99;
        add(new T.PlaneGeometry(.86,1.72),i===1?striped:linen,rear-side*.19,1.76,v,0,-side*Math.PI/2);
      }
      box(rear-side*.18,2.615,s.z,.1,.073,4.34,wood);
    }
  }
  Object.keys(stations).forEach(decorateStation);

  // A bent date-palm trunk, arched rachis and serrated leaflets.
  const frondColors=['#667f42','#8d9843','#477147'];
  function palm(x,z,h,far=false){
    if(!far){ambient(x,z,1,1);block(x,z,.46,.46)}
    const tip=vec(x+span(-.65,.65),h,z+span(-.46,.46));
    const half=vec(x,.52*h,z);
    rod(vec(x,0,z),half,.24,.168,wood,7);
    rod(half,tip,.168,.211,wood,7);
    const n=far?9:14;
    for(let k=0;k<n;k++){
      const angle=k*2.4+z;
      const axis=vec(Math.cos(angle),0,Math.sin(angle));
      const cross=vec(-axis.z,0,axis.x);
      const len=span(2.1,3.5)*Math.min(1,h/5);
      const lift=k>n*.67?span(3,4.7):span(1.6,2.9);
      function point(t,offset=0){
        return tip.clone().addScaledVector(axis,len*t)
          .addScaledVector(cross,offset).add(vec(0,lift*t-3.23*t*t-Math.abs(offset)*.38,0));
      }
      const color=frondColors[k%3], count=far?4:6;
      for(let i=0;i<count;i++){
        const u=i/count,v=(i+1)/count;
        const width=Math.sin(Math.PI*(u+.09))*.33+.06;
        const a=point(u),b=point(v);
        for(const sign of [-1,1]){
          patch([a,point(v+.04,width*sign),b],color);
          if(!far)patch([a,point(v-.07,.87*width*sign),point(v+.04,width*sign)],color);
        }
      }
    }
    if(!far)for(const side of [-1,1]) {
      const bunch=new T.IcosahedronGeometry(.21);
      bunch.scale(.94,2,.82);
      add(bunch,'#b6752d',tip.x+side*.24,h-.45,tip.z);
    }
  }
  function reeds(x,z,flowers,y=0){
    for(let j=0;j<17;j++){
      const angle=j*2.4;
      const h=span(.38,1.35),lean=span(.1,.61);
      const u=vec(Math.sin(angle)*lean,0,Math.cos(angle)*lean);
      const c=vec(u.z,0,-u.x).normalize().multiplyScalar(.052);
      const a=vec(x,y,z).addScaledVector(u,.32), b=vec(x,y+h,z).addScaledVector(u,1);
      patch([a.clone().sub(c),a.clone().add(c),b],pick(frondColors));
      if(j%5===0){
        if(flowers){
          add(new T.ConeGeometry(.14,.17,7),j%2?'#c2bee4':'#fff2ce',b.x,b.y,b.z,Math.PI);
          add(new T.ConeGeometry(.077,.07,7),gold,b.x,b.y+.10,b.z);
        }else{
          add(new T.ConeGeometry(.19,.19,5),jade,b.x,b.y,b.z,Math.PI);
        }
      }
    }
  }
  function garden(side,z){
    const x=side*7.3;
    block(x,z,3.8,5.6);ambient(x,z,3.7,4.3);
    box(x,.21,z,3.72,.42,5.5,plaster);
    box(x,.424,z,3.37,.014,5.16,'#3c908a');
    for(let i=0;i<19;i++){
      const u=x+span(-1.2,1.2),v=z+span(-2.25,2.25);
      add(new T.CircleGeometry(span(.12,.22),9),pick(frondColors),u,.44+i*.0006,v,-Math.PI/2);
      if(i%4===0)reeds(u,v,true,.44);
    }
    for(const dir of [-1,1])palm(x-side*2.32,z+dir*2.3,span(5.8,7.9));
    for(let i=-2;i<=2;i++)reeds(x+side*2.4,z+i,true);
  }
  const pools={wah:[1,6],royal:[1,-6.8],heart:[1,-8.2],flowers:[-1,-7.1]};
  garden(...pools[kind]);
  for(const [x,z] of [[-6.8,11.84],[6.97,11.59],[-10.7,-13.02],[10.7,-13.07],[-10.93,4.6],[10.91,-1.6]]){
    palm(x,z,span(6.2,8.85));
  }
  if(kind==='flowers'){
    const x=-8,z=8;
    block(x,z,2.2,2.35);
    rod(vec(x,0,z),vec(x,2.1,z),1.07,.70,brick,16);
    rod(vec(x,2,z),vec(x,2.2,z),.76,.78,plaster,16);
    add(new T.CircleGeometry(.64,16),deep,x,2.21,z,-Math.PI/2);
    box(x+1.04,.38,z,.03,.76,.52,deep);
  }

  for(const x of [-10,-7,7,10]){
    reeds(x,-15.05,false,-.35);
    box(x,.14,-14.87,2.75,.35,.5,plaster);
  }
  for(let i=0;i<5;i++)box(0,-.12-i*.14,-15-i*.38,5.6,.24,.42,plaster);
  for(const x of [-3.8,3.8])rod(vec(x,-1,-15.62),vec(x,.75,-15.62),.17,.14,wood);

  casting=false;
  soil.globalAlpha=.39;
  soil.filter='blur(2px)';
  soil.drawImage(shadows.canvas,0,0);
  soil.filter='none';
  soil.globalAlpha=1;
  grain(soil,7);
  const ground=mapped(soil);
  const floorUv=[[0,0],[1,0],[1,33/36],[0,33/36]];
  patch([vec(-18,0,18),vec(18,0,18),vec(18,0,-15),vec(-18,0,-15)],ground,floorUv);
  box(0,-1.54,5,60,3,40,brick);

  const waterSurface=paint(256);
  rect(waterSurface,kind==='heart'?'#507781':'#378489',0,0,256,256);
  for(let j=0;j<720;j++){
    const x=span(0,256), y=span(0,256), w=span(2,32);
    const color=pick(['#baf5f542','#fff1b83a','#14363931']);
    rect(waterSurface,color,x,y,w,1.2);
    rect(waterSurface,color,x-256,y,w,1.2);
  }
  const water=mapped(waterSurface);
  patch([vec(-110,-.55,-14),vec(110,-.55,-14),vec(110,-.55,-50),vec(-110,-.55,-50)],water,[[0,0],[27,0],[27,6],[0,6]]);
  motions.push(t=>{water.map.offset.x=t*.027;water.map.offset.y=.01*Math.sin(t*.37)});

  const bankZ=kind==='royal'?-39:-48;
  box(0,-1,bankZ-23,190,2,46,plaster);
  for(let i=0;i<25;i++){
    const x=span(-68,68),z=span(bankZ-12,bankZ-3),h=span(1.6,3.5);
    box(x,h/2,z,span(3,7),h,4,plaster);
    box(x,.93,z+2.01,.97,1.9,.03,wood);
    if(i%2===0)palm(x+2,bankZ-.4,span(3.4,6.6),true);
  }

  // A layered escarpment anchors the western Theban horizon.
  const rockCanvas=paint(256);
  rect(rockCanvas,kind==='heart'?'#e3ae91':'#dcc093',0,0,256,256);
  for(let i=0;i<180;i++)rect(rockCanvas,pick(['#fff4ce24','#64472525']),span(-20,210),span(0,256),span(6,165),span(1,5));
  grain(rockCanvas,5);
  const rock=mapped(rockCanvas);
  const tall=kind==='heart'?28:kind==='wah'?21:kind==='flowers'?15:7;
  const strips=[];
  for(let i=0;i<89;i++){
    const x=i*2.5-110;
    const height=tall*(.58+.14*Math.cos(x*.38)+.22*Math.sin(x*.09)+.13*Math.cos(x*.14))+span(0,1.6);
    const edge=bankZ-21+span(-2.3,2.3);
    strips.push([vec(x,-1,edge+12),vec(x,height*.35,edge+1.6),vec(x,height*.89,edge),vec(x,height,edge-1.3),vec(x,height*.98,edge-9)]);
  }
  for(let i=1;i<strips.length;i++)for(let j=0;j<4;j++){
    const pts=[strips[i-1][j],strips[i][j],strips[i][j+1],strips[i-1][j+1]];
    patch(pts,rock,pts.map(p=>[p.x*.1,p.y*.13]));
  }
  if(kind==='royal'){
    const x=-5,z=-91,r=24;
    const corners=[vec(x-r,0,z-r),vec(x+r,0,z-r),vec(x+r,0,z+r),vec(x-r,0,z+r)];
    const apex=vec(x,27,z);
    for(const pt of corners)pt.sub(vec(x,0,z)).applyAxisAngle(vec(0,1,0),.55).add(vec(x,0,z));
    for(let i=0;i<4;i++)patch([corners[i],apex,corners[(i+1)%4]],i===2?'#fae4bd':'#d5b183');
  }

  // Draw a single hemispheric skydome with a low sun and windblown cloud layers.
  const sky=paint(1024,512);
  const gradient=sky.createLinearGradient(0,0,0,258);
  gradient.addColorStop(0,config.sky);
  gradient.addColorStop(.65,config.sky);
  gradient.addColorStop(1,config.mist);
  rect(sky,gradient,0,0,1024,512);
  for(let i=0;i<125;i++)oval(sky,'#ffedc60d',span(0,1024),span(116,241),span(5,75),span(.5,3),span(-.08,.08));
  const u=((Math.atan2(sunlight.z,-sunlight.x)+TAU)%TAU)/TAU;
  const x=u*1024, y=Math.acos(sunlight.y)*512/Math.PI;
  const glow=sky.createRadialGradient(x,y,1,x,y,79);
  glow.addColorStop(0,'#ffffdf');
  glow.addColorStop(.10,'#ffe8aeaa');
  glow.addColorStop(1,'#ffda9b00');
  rect(sky,glow,x-85,y-85,170,170);
  oval(sky,'#fff9dc',x,y,5.5,5);
  const domeGeometry=new T.SphereGeometry(143,32,20);
  // Compatibility mode lights opaque materials using normals.
  const normals=domeGeometry.attributes.normal;
  for(let i=0;i<normals.count;i++)normals.setXYZ(i,0,.84,0);
  const domeMaterial=mapped(sky,true);
  domeMaterial.fog=false;
  domeMaterial.side=T.BackSide;
  const dome=new T.Mesh(domeGeometry,domeMaterial);
  root.add(dome);
  scene.fog=new T.FogExp2(config.mist,kind==='royal'?.007:.01);
  scene.background=new T.Color(config.mist);
  scene.add(new T.HemisphereLight(kind==='heart'?0xffdbce:0xfff0d6,0xc49d82,1.8));
  const light=new T.DirectionalLight(config.light,2.45);
  light.position.copy(sunlight).multiplyScalar(20);
  scene.add(light);
  flush();

  function boat(x,z,scale,sail,drift) {
    const carrier=new T.Group();
    root.add(carrier);
    carrier.scale.setScalar(scale);
    function hull(t){
      const a=Math.abs(t);
      const w=.91*Math.pow(Math.max(0,1-a*a),.71),y=.4+.78*a**4;
      return [vec(t*4.1,y,-w),vec(t*4.1,y-.54,-w*.7),vec(t*4.1,y-.65,0),vec(t*4.1,y-.54,w*.7),vec(t*4.1,y,w)];
    }
    for(let i=0;i<12;i++){
      const a=hull(i/6-1), b=hull((i+1)/6-1);
      for(let k=0;k<4;k++)patch([a[k],a[k+1],b[k+1],b[k]],wood,[[0,0],[0,1],[1,1],[1,0]]);
      for(const k of [0,4])rod(a[k],b[k],.044,.044,cream,5);
    }
    box(0,.22,0,4.9,.13,1.15,wood);
    if(sail){
      const mast=vec(0,6.15,0);
      rod(vec(0,.21,0),mast,.075,.037,wood);
      function point(u,v){
        return vec(u*(3.13+v*.4),1.28+v*4.39+.12*u,u*(3.43+v*.5)+.59*Math.sin(v*Math.PI));
      }
      for(let k=0;k<4;k++){
        const a=k/4,b=(k+1)/4;
        patch([point(-.5,a),point(.5,a),point(.5,b),point(-.5,b)],linen,[[0,a],[1,a],[1,b],[0,b]]);
      }
      for(const v of [0,1])rod(point(-.56,v),point(.56,v),.05,.05,wood);
      for(const d of [-1,1]){
        rod(mast,vec(d*3.69,.72,0),.016,.016,cream,4);
        rod(point(d*.5,0),vec(2.9,.52,0),.016,.016,cream,4);
      }
    }else for(const u of [-1.3,0,1.1])box(u,.4,0,.32,.09,1.48,wood);
    flush(carrier);
    motions.push(t=>{
      carrier.position.set(x+drift*Math.sin(t*.032),-.54+.027*Math.sin(t*.94+x),z);
      carrier.rotation.set(.024*Math.sin(t*1.1+x),.1*Math.sin(x),.01*Math.sin(t*.75+x));
    });
  }
  boat(-5.8,-17,.88,false,0);
  boat(5.7,-20,1.26,true,0);
  boat(-7,-34,1.18,true,15);

  // Birds sail across the water, circling above their own shifting position.
  const flock=new T.Group();
  root.add(flock);
  for(let i=0;i<7;i++){
    const x=span(-2.4,2.4),y=span(-.7,.7),z=span(-3.2,3.2);
    for(const side of [-1,1]){
      patch([vec(x,y,z),vec(x-.13,y+.08,z+side*.22),vec(x-.26,y+.028,z+side*.51),vec(x-.22,y,z)],deep);
    }
  }
  flush(flock);
  motions.push(t=>{
    const a=t*.135;
    flock.position.set(25*Math.sin(a),9+Math.sin(a*2),-23+16*Math.cos(a));
    flock.rotation.y=a;
  });
  function update(t){for(const move of motions)move(t)}
  update(0);
  return {update, stations, obstacles, bounds:{minX:-12,maxX:12,minZ:-14,maxZ:13},spawn:{x:0,y:0,z:12,yaw:0}};
}
