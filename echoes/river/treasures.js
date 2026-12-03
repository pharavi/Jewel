// Photograph-textured object studies. Depth, drape, and reflected light are
// reconstructions. Orthographic mesh rendering works without a GPU context.
const records = {
  wah: {
    name: 'Bracelet of Wah', time: 'Thebes · c. 1981–1975 BCE', met: 545180,
    prompt: 'Where does the rigid blue surface end and the flexible binding begin?',
    details: [
      ['Glazed tubes', .51, .55, 1.65, 'Narrow tubes of glazed faience lie side by side. Each tube is rigid, but the short sections can bend around a wrist. Centuries later, Amarna artisans used the same material to imitate flowers.'],
      ['Linen ties', .19, .58, 2.15, 'Linen extends beyond the blue beads. Excavators found the bracelet laid over Wah’s lower arm inside the wrappings. Its position helped identify its purpose as a burial ornament.']
    ]
  },
  royal: {
    name: 'Pectoral of Sithathoryunet', time: 'Lahun · c. 1887–1878 BCE', met: 544232,
    prompt: 'Trace the royal name and the figure supporting it. Turn the pendant over to see the goldwork from behind.',
    reverse: 'The back carries the birds and signs in gold. On the front, thin gold partitions separate the colored stone inlays.',
    details: [
      ['Royal cartouche', .49, .22, 1.86, 'Inside the oval is Khakheperre, the throne name of Senwosret II. The jewel was found with Princess Sithathoryunet. Its signs express a wish for the king’s life and power.'],
      ['Kneeling Heh', .49, .71, 1.83, 'Heh holds two palm ribs beneath the king’s name. Together they evoke millions of years. Read the small figure and the cartouche together and the wish becomes one of enduring kingship.']
    ]
  },
  heart: {
    name: 'Heart scarab of Hatnefer', time: 'Thebes · c. 1491–1473 BCE', met: 545146,
    prompt: 'A gold band crosses the beetle. Turn it over to discover whose voice the flat base preserves.',
    reverse: 'The base is covered with lines of writing. Look at the top line for the name of the owner.',
    details: [
      ['Gold harness', .51, .53, 1.4, 'Gold crosses a beetle carved from green serpentinite. A braided gold chain suspended the amulet. Excavators found it on Hatnefer’s body at Thebes.'],
      ['Engraved appeal', .51, .28, 1.68, 'On the underside, Hatnefer asks her heart to remain silent at judgment in the afterlife. This is spell 30A. Her name replaced erased writing in the top line, evidence that the amulet was adapted for her.']
    ]
  },
  flowers: {
    name: 'Floral broad collar', time: 'Egypt · c. 1347–1330 BCE', met: 549199,
    prompt: 'Find a shape borrowed from living plants, then inspect the small connections between rows.',
    details: [
      ['Lotus petals', .47, .94, 2, 'The white outer petals imitate lotus flowers. Colored dates and cornflowers fill the inner rows. Faience made a lasting version of the fresh floral collars worn by banquet guests.'],
      ['Stringing loops', .83, .55, 2.15, 'Small ring beads join the rows. The Met’s collar has modern stringing. Separate finds at Amarna reveal how workshops molded pendants and attached loops at both ends for threading.']
    ]
  }
};
const asset = name => new URL('./assets/treasures/' + name + '.webp', import.meta.url).href;
const clip = (v,min,max) => Math.max(min,Math.min(v,max));
const orbit = a => Math.atan2(Math.sin(a),Math.cos(a));
const el = (tag, cls, text) => {
  const n=document.createElement(tag);
  n.className=cls;
  if(text)n.textContent=text;
  return n;
};
async function loadMap(url) {
  const img=new Image();
  img.src=url;
  await img.decode();
  const c=document.createElement('canvas');
  const w=c.width=img.naturalWidth,h=c.height=img.naturalHeight;
  const ctx=c.getContext('2d');
  ctx.drawImage(img,0,0);
  return {w,h,data:ctx.getImageData(0,0,w,h).data};
}
function pixel(tex,u,v){
  return 4*(clip((u*tex.w)|0,0,tex.w-1)+tex.w*clip((v*tex.h)|0,0,tex.h-1));
}
// The same surface definitions drive the evidence markers and texture mesh.
function surface(kind,u,v,back=false){
  const x=u*2-1,y=1-2*v;
  if (kind==='heart') {
    const t=Math.abs(x/.9)**2.2+Math.abs(y/.94)**2.2;
    const dome=.57*Math.pow(Math.max(0,1-t),.65);
    return [x*.8,y,back?-.29:dome-.04];
  }
  if (kind==='wah') {
    const angle=x*2.14;
    const center=.69-.37*u;
    const rounded=.016*Math.cos(26*(v-center));
    const radius=1+rounded;
    return [radius*Math.sin(angle),(center-v)*.29,radius*Math.cos(angle)];
  }
  if (kind==='royal') return [x,y*.56,back?-.022:.022];
  return [x*.962,y,.54*(1-x*x)-.27+y*.045];
}
// Build a compact indexed relief mesh. Cut edges join the two real photographs
// where there is evidence for both faces. Single-face studies have limited yaw.
function makeMesh(kind,front,back){
  const pos=[],coords=[],faces=[],nx=kind==='royal'?154:92,ny=kind==='wah'?32:90;
  const stride=nx+1,rows=stride*(ny+1),cell=new Uint8Array(nx*ny);
  const tex=[front,back];
  for(let side=0;side<(back?2:1);side++){
    for(let j=0;j<=ny;j++){
      for(let i=0;i<=nx;i++){
        const u=i/nx,v=j/ny,tu=side?1-u:u;
        pos.push(...surface(kind,u,v,!!side));
        coords.push(tu,v);
        if(i<nx&&j<ny){
          const id=j*stride+i+side*rows;
          faces.push(id,id+1,id+stride,side,id+1,id+stride+1,id+stride,side);
          if(!side)cell[j*nx+i]=front.data[pixel(front,u+.5/nx,v+.5/ny)+3]>85;
        }
      }
    }
  }
  if(back){
    function wall(a,b){faces.push(a,a+rows,b,2,a+rows,b+rows,b,2)}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const p=i+j*nx,id=i+j*stride;if(!cell[p])continue;
      if(!i||!cell[p-1])wall(id,id+stride);
      if(!j||!cell[p-nx])wall(id,id+1);
      if(i===nx-1||!cell[p+1])wall(id+1,id+stride+1);
      if(j===ny-1||!cell[p+nx])wall(id+stride,id+stride+1);
    }
  }
  return {tex,pos,coords,faces,verts:new Float32Array(pos.length)};
}
function renderStudy(canvas,ctx,model,view,kind,anchor){
  const W=canvas.width,H=canvas.height;
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const cp=Math.cos(view.pitch),sp=Math.sin(view.pitch);
  const height={wah:1.5,royal:1.13,heart:2,flowers:2}[kind];
  const scale=.84*Math.min(W/(kind==='heart'?1.66:2),H/height)*view.zoom;
  const [ox,oy,oz]=anchor;
  function project(x,y,z,out,index){
    x-=ox;y-=oy;z-=oz;
    const forward=cos*z-sin*x;
    out[index]=W/2+scale*(cos*x+sin*z);
    out[index+1]=H/2-scale*(cp*y-sp*forward);
    out[index+2]=cp*forward+sp*y;
  }
  const {pos,coords,faces,verts,tex}=model;
  for(let p=0;p<pos.length;p+=3)project(pos[p],pos[p+1],pos[p+2],verts,p);
  if(model.depth?.length!==W*H||model.image.width!==W){
    model.depth=new Float32Array(W*H);
    model.image=ctx.createImageData(W,H);
  }
  const depth=model.depth,colors=model.image.data;
  depth.fill(-100);colors.fill(0);
  const embossed=kind==='heart'||kind==='royal';
  for(let i=0;i<faces.length;i+=4) {
    const mode=faces[i+3];
    if(mode===0&&embossed&&cos<-.03&&kind==='royal')continue;
    if(mode===1&&cos>.03)continue;
    const a=faces[i]*3,b=faces[i+1]*3,c=faces[i+2]*3;
    const ax=verts[a],ay=verts[a+1],az=verts[a+2],bx=verts[b],by=verts[b+1],cx=verts[c],cy=verts[c+1];
    const x1=bx-ax,y1=by-ay,z1=verts[b+2]-az,x2=cx-ax,y2=cy-ay,z2=verts[c+2]-az;
    const area=x1*y2-x2*y1;
    if(Math.abs(area)<.015)continue;
    const startX=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));
    const endX=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)));
    const startY=Math.max(0,Math.ceil(Math.min(ay,by,cy)));
    const endY=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));
    const da=faces[i]*2,db=faces[i+1]*2,dc=faces[i+2]*2;
    const u=coords[da],v=coords[da+1],u1=coords[db]-u,v1=coords[db+1]-v,u2=coords[dc]-u,v2=coords[dc+1]-v;
    const sx=y2/area,sy=-x2/area,tx=-y1/area,ty=x1/area;
    const slope=clip(scale*(z1*sx+z2*tx),-1.5,1.5);
    const brightness=clip(.98+slope*.1,.8,1.1);
    const texture=tex[mode];
    for(let y=startY;y<=endY;y++){
      let s=sx*(startX-ax)+sy*(y-ay),t=tx*(startX-ax)+ty*(y-ay);
      for(let x=startX,k=y*W+x;x<=endX;x++,k++,s+=sx,t+=tx){
        if(s<-.00001||t<-.00001||s+t>1.00001)continue;
        const z=az+s*z1+t*z2;
        if(z<depth[k])continue;
        const o=k*4;
        if(texture){
          const idx=pixel(texture,u+s*u1+t*u2,v+s*v1+t*v2);
          if(texture.data[idx+3]<80)continue;
          colors[o]=texture.data[idx]*brightness;
          colors[o+1]=texture.data[idx+1]*brightness;
          colors[o+2]=texture.data[idx+2]*brightness;
        } else {
          // Approximate the light on the gold setting along its thin side.
          const glint=.8+.22*Math.cos((y/H+x/W)*13);
          colors[o]=215*glint;colors[o+1]=163*glint;colors[o+2]=80*glint;
        }
        colors[o+3]=255;depth[k]=z;
      }
    }
  }
  ctx.putImageData(model.image,0,0);
  return point=>{const p=[];project(...point,p,0);return [p[0]/W,p[1]/H]};
}

export function mountTreasure(container,kind,onTrace) {
  if(!document.querySelector('link[data-jewel-studies]')){
    const link=document.createElement('link');
    link.rel='stylesheet';link.dataset.jewelStudies='';
    link.href=new URL('./treasures.css',import.meta.url);document.head.append(link);
  }
  const record=records[kind];
  const reversible=!!record.reverse;
  const root=el('article','jt-root');
  const header=el('div','jt-head');
  header.append(el('strong','',record.name),el('span','',record.time));
  const board=el('div','jt-board');
  const canvas=el('canvas','jt-canvas');
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','Rotate '+record.name+' by dragging or using arrow keys. Plus and minus zoom.');
  const ctx=canvas.getContext('2d');
  const status=el('div','jt-loader','Preparing the object…');
  board.append(canvas,status);
  const tools=el('div','jt-tools');
  const targets=el('div','jt-targets');
  const note=el('p','jt-caption',record.prompt);
  note.setAttribute('aria-live','polite');
  const credit=el('div','jt-credit','Modeled depth · ');
  function source(id,title){
    const a=el('a','',title);
    a.href='https://www.metmuseum.org/art/collection/search/'+id;
    a.target='_blank';a.rel='noopener';return a;
  }
  credit.append(source(record.met,'The Met · Object record'));
  if(kind==='flowers') credit.append(' · ',source(549198,'Amarna finds'));
  root.append(header,board,tools,targets,note,credit);
  container.append(root);
  let view,anchor,model,raf,disposed=false,selected=-1;
  const seen=new Set(),pins=[],labels=[],fingers=new Map();
  function btn(row,label,fn,cls=''){
    const b=el('button',cls,label);
    b.type='button';b.onclick=fn;row.append(b);return b;
  }
  function back(){return reversible&&Math.cos(view.yaw)<0}
  function invalidate(){
    if(!disposed&&!raf)raf=requestAnimationFrame(draw);
  }
  function reset(reverse=false){
    selected=-1;
    view={yaw:reverse?Math.PI:0,pitch:kind==='wah'?.63:0,zoom:1};
    anchor=[0,0,kind==='wah'?.15:0];
    note.textContent=reverse?record.reverse:record.prompt;
    invalidate();
  }
  function detail(i){
    const [title,u,v,zoom,copy]=record.details[i];
    const reverse=kind==='heart'&&i===1;
    reset(reverse);selected=i;
    if(kind==='wah'){view.yaw=-(2*u-1)*2.14;view.pitch=.22}
    view.zoom=zoom;
    anchor=surface(kind,reverse?1-u:u,v,reverse);
    note.replaceChildren(el('strong','',title+'  ·  '),copy);
    if(!seen.has(i)){seen.add(i);onTrace(i?'b':'a')}
    invalidate();
  }
  function draw(){
    raf=0;if(disposed)return;
    if(flip)flip.textContent=back()?'Show front':'Turn over';
    labels.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===selected));
      b.textContent=(seen.has(i)?'✓ ':'')+record.details[i][0];
    });
    if(!model)return;
    const ratio=Math.min(1.9,1250/Math.max(1,board.clientWidth));
    const w=Math.max(2,Math.round(board.clientWidth*ratio));
    const h=Math.max(2,Math.round(board.clientHeight*ratio));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const trace=renderStudy(canvas,ctx,model,view,kind,anchor);
    pins.forEach((b,i)=>{
      const [,u,v]=record.details[i];
      const reverse=kind==='heart'&&i===1;
      const [x,y]=trace(surface(kind,reverse?1-u:u,v,reverse));
      b.hidden=back()!==reverse||selected!==-1||x<0||x>1||y<0||y>1;
      b.style.left=100*x+'%';b.style.top=100*y+'%';
      b.classList.toggle('seen',seen.has(i));
    });
  }
  function zoom(factor){
    view.zoom=clip(view.zoom*factor,.68,3);invalidate();
  }
  function rotate(dx,dy){
    const before=back();
    view.yaw=reversible?orbit(view.yaw+dx):clip(view.yaw+dx,-1.36,1.36);
    view.pitch=clip(view.pitch+dy,-.85,.85);
    if(before!==back()){
      selected=-1;anchor=[0,0,0];view.zoom=1;
      note.textContent=back()?record.reverse:record.prompt;
    }
    invalidate();
  }
  btn(tools,'−',()=>zoom(.79)).setAttribute('aria-label','Zoom out');
  btn(tools,'+',()=>zoom(1.26)).setAttribute('aria-label','Zoom in');
  btn(tools,'Whole view',()=>reset());
  const flip=reversible?btn(tools,'Turn over',()=>reset(!back())):null;
  tools.append(el('small','','Drag to rotate'));
  record.details.forEach(([title],i)=>{
    labels.push(btn(targets,title,()=>detail(i)));
    const pin=btn(board,'',()=>detail(i),'jt-pin');pin.hidden=true;
    pin.setAttribute('aria-label','Trace '+title);pins.push(pin);
  });
  reset();
  function pinch(){
    const [p,q]=fingers.values();
    return Math.hypot(p.x-q.x,p.y-q.y);
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||fingers.size>=2)return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    const last=fingers.get(e.pointerId);if(!last)return;
    const span=fingers.size===2?pinch():0;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(span>1)zoom(pinch()/span);
    else rotate((e.clientX-last.x)*.011,(e.clientY-last.y)*.008);
  };
  canvas.onlostpointercapture=e=>fingers.delete(e.pointerId);
  canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.93:1.08)};
  canvas.onkeydown=e=>{
    const moves={ArrowRight:[.17,0],ArrowLeft:[-.17,0],ArrowUp:[0,-.11],ArrowDown:[0,.11]};
    if(moves[e.key])rotate(...moves[e.key]);
    else if(e.key==='Home')reset();
    else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?.79:1.26);
    else return;
    e.preventDefault();e.stopPropagation();
  };
  const observer=new ResizeObserver(invalidate);
  observer.observe(board);
  Promise.all([loadMap(asset(kind)),reversible?loadMap(asset(kind+'-back')):null]).then(([f,b])=>{
    if(disposed)return;
    model=makeMesh(kind,f,b);status.hidden=true;invalidate();
  }).catch(()=>{
    if(disposed)return;
    status.textContent='Object image unavailable. Select each named detail to explore the evidence.';
  });
  return function dispose(){
    disposed=true;observer.disconnect();cancelAnimationFrame(raf);
    model=null;root.remove();
  };
}
