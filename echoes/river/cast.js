// Characters share the CC0 MakeHuman skin and rig. All silhouettes and regalia are
// reconstructions. See assets/cast/CREDITS.md for the two added face morphs.
import {createHuman} from '../game/human.js';

const palettes = {
  wah:     [0x246882, 0x58b9b0, 0xa0462c],
  royal:   [0x173967, 0x2a9a8d, 0xba4c29],
  heart:   [0x66372b, 0xb46930, 0x226183],
  flowers: [0x286961, 0xd16a54, 0x295797]
};
const gold = 0xe9b95e, light = 0xffecc0;
const textureCache = new Map();
let morphData;
function getMorphs() {
  return morphData ??= fetch(new URL('./assets/cast/faces.bin', import.meta.url))
    .then(response => {
      if (!response.ok) throw new Error('Missing character data');
      return response.arrayBuffer();
    }).then(bytes => new Int16Array(bytes))
    .catch(error => { morphData = undefined; throw error; });
}

// Paint thread, braided strands or individually shaded inlaid beads. Caching
// by palette means everyone in the same district can use the same textures.
function surface(T, type, palette, color) {
  const key = type + ':' + palette[0] + ':' + color;
  if (textureCache.has(key)) return textureCache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 128;
  const g = canvas.getContext('2d');
  const image = g.createImageData(512, 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 512; x++) {
      let tint = color;
      let value = 1;
      if (type === 'braid') {
        const u = x % 8 / 8;
        value = .61 + .75 * Math.sin(Math.PI * u);
        value += .16 * Math.cos((Math.abs(u - .5) * 8 + y) * 1.67);
      } else if (type === 'cloth') {
        value = .92 + .046 * Math.sin(x * Math.PI / 8) + .019 * ((x + y) % 2);
        if (y < 3 || y > 124) tint = gold;
        if (y >= 3 && y < 8) tint = palette[0];
        if (y===117 || y===121) tint=gold;
        if (y>117 && y<121) tint=palette[0];
      } else {
        const row = Math.floor(y / 32);
        const edge = Math.min(y % 32, 31 - (y % 32));
        const bead = Math.floor(x / 8);
        tint = [palette[0], palette[1], palette[0], palette[2]][row];
        if (bead % 8 === 0 || (row === 2 && bead % 4 === 0)) tint = gold;
        if (edge < 3) tint = edge === 1 ? light : gold;
        value = .7 + .35 * Math.sin(Math.PI * (x % 8) / 8);
        if (edge === 6) value += .18;
      }
      const i = (x + 512 * y) * 4;
      value += .018 * Math.cos(x * 2.003 + y * .37);
      image.data[i] = (tint >> 16) * value;
      image.data[i+1] = ((tint >> 8) & 255) * value;
      image.data[i+2] = (tint & 255) * value;
      image.data[i+3] = 255;
    }
  }
  g.putImageData(image, 0, 0);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const result = new T.MeshStandardMaterial({
    map, roughness: type === 'beads' ? .38 : .83, side: T.DoubleSide
  });
  textureCache.set(key, result);
  return result;
}

const pose = {
  Chest: [0, 1.166, -.0181], Head: [0, 1.6129, .0438], Hips: [0, .946, .0078]
};
const tau = 2 * Math.PI;

function makeWardrobe(T,person) {
  const anchors = new Map();
  function attach(part,geometry,material) {
    if (!anchors.has(part)) {
      const pivot = new T.Group();
      if (pose[part]) pivot.position.fromArray(pose[part]).multiplyScalar(-1);
      person.getObjectByName(part).add(pivot);
      anchors.set(part,pivot);
    }
    const mesh = new T.Mesh(geometry,material);
    mesh.castShadow = true; mesh.receiveShadow = true;
    anchors.get(part).add(mesh);
    return mesh;
  }
  // Loft around elliptical sections on the human frame. A row can narrow,
  // open at the face or rise over the shoulder independently of the others.
  function loft(part,rows,material,segments=40) {
    const pos=[],uv=[],index=[];
    rows.forEach(([y,width,depth,center,open=0,rise=0,ridge=0],r)=>{
      for(let i=0;i<=segments;i++){
        const t=i/segments;
        const angle=open+(tau-2*open)*t;
        const fold=1+ridge*(i%2);
        pos.push(Math.sin(angle)*width*fold,
                 y+rise*Math.sin(angle)**2,
                 Math.cos(angle)*depth*fold+center);
        uv.push(angle/tau,1-r/(rows.length-1));
        if(i && r){
          const d=r*(segments+1)+i;
          index.push(d-segments-2,d-1,d,d-segments-2,d,d-segments-1);
        }
      }
    });
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setIndex(index); geometry.computeVertexNormals();
    return attach(part,geometry,material);
  }
  function gem(part,x,y,z,rx,ry,rz,material){
    const g=new T.SphereGeometry(1,14,9);
    g.scale(rx,ry,rz);g.translate(x,y,z);
    return attach(part,g,material);
  }
  return {attach,loft,gem};
}

function dress(T,actor,role,kind,look){
  const {attach,loft,gem}=makeWardrobe(T,actor);
  const {woman,style,palette,dressColor}=look;
  const solid=(color,metalness=.15)=>new T.MeshStandardMaterial({color,metalness,roughness:.42,side:T.DoubleSide});
  const metal=solid(gold,.35),jade=solid(palette[1]),lapis=solid(palette[0]);
  const cloth=surface(T,'cloth',palette,dressColor);
  const bands=surface(T,'beads',palette,gold);
  const locks=surface(T,'braid',palette,look.age>.55?0x38302c:0x221d21);
  const wearable={wah:[],royal:[],heart:[],flowers:[]};

  // Fitted sleeveless linen to the waist. Its hem overlaps the sash on the hip bone.
  if (woman || role==='witness' || kind==='flowers') {
    loft('Chest',[
      [1.466,.093,.085,.02],[1.405,.147,.11,.017],
      [1.352,.178,.136,.024],[1.304,.183,.148,.038],
      [1.236,.164,.124,.039],[1.132,.145,.114,.041],
      [1.057,.155,.113,.04],[.940,.171,.121,.031]
    ],cloth,48);
  }
  if (role==='player' || role==='witness' || woman) {
    const edge=role==='player' ? .181 : .155;
    loft('Chest',[
      [1.508,.072,.073,.03,0,.010],
      [1.459,edge*.69,.112,.023,0,.044],
      [1.408,edge*.88,.129,.023,0,.075],
      [1.353,edge,.143,.032,0,.112]
    ],bands,56);
  }
  loft('Hips',[
    [1.01,.190,.143,.027],[.952,.192,.144,.025]
  ],bands);
  if(style!=='crop'){
    loft('Head',[
      [1.786,0,0,.047],[1.775,.041,.058,.047],[1.752,.071,.091,.047],
      [1.717,.087,.113,.047],[1.681,.093,.119,.046]
    ],locks,64);
    const bottom=style==='bob'?1.467:style==='braids'?1.375:1.533;
    loft('Head',[
      [1.684,.093,.119,.046,.81],[1.646,.099,.121,.042,.84,0,.013],
      [1.567,.109,.125,.027,.90,0,.025],
      [bottom,.115,.140,style==='braids'?-.018:.019,1.01,0,.045]
    ],locks,64);
    if(style==='braids'){
      loft('Head',[
        [1.392,.116,.150,-.01,1.03],[1.379,.116,.148,-.01,1.03]
      ],bands);
    }
    if(style==='bun')gem('Head',0,1.691,-.077,.058,.062,.041,locks);
    loft('Head',[[1.711,.091,.117,.045],[1.694,.095,.122,.044]],bands);
  }
  if(!woman && look.age>.5){
    loft('Head',[[1.713,.079,.109,.046],[1.679,.081,.112,.052]],cloth);
  }
  if(role==='player'){
    // Earned training pieces. These sit on the moving bones so they remain
    // visible on the player during free exploration and close-ups.
    const wrist=attach('RForearm',new T.CylinderGeometry(.043,.044,.054,32,1,true),bands);
    wrist.position.set(-.117,-.113,.170);
    wrist.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-.139,-.134,.202).normalize());
    wearable.wah.push(wrist);
    const pendant=attach('Chest',new T.BoxGeometry(.086,.052,.009),bands);
    pendant.position.set(0,1.34,.18);
    wearable.royal.push(pendant,gem('Chest',0,1.345,.187,.016,.02,.004,metal));
    wearable.heart.push(gem('Chest',0,1.392,.169,.019,.022,.01,metal),
                         gem('Chest',0,1.392,.177,.014,.018,.009,jade));
    for(let i=-3;i<=3;i++){
      wearable.flowers.push(gem('Chest',i*.028,1.351+i*i*.005,.176-i*i*.002,.012,.017,.007,i%2?jade:lapis));
    }
  }
  actor.userData.wear = (kinds=[]) => {
    const equipped=new Set(kinds);
    Object.entries(wearable).forEach(([id,pieces])=>{
      for (const piece of pieces) piece.visible=equipped.has(id);
    });
  };
  actor.userData.wear();
}

function appearance(role,kind){
  const officer=role==='witness';
  const woman=role==='player' || (role==='maker' && ['wah','flowers'].includes(kind))
    || (officer && ['royal','heart'].includes(kind));
  const age=role==='maker' ? {wah:.23,royal:.89,heart:.68,flowers:.33}[kind] : officer?.26:0;
  const style=role==='player'?'braids':woman?(officer?'bob':'bun'):role==='maker'?'crop':kind==='flowers'?'bob':'crop';
  const palette=palettes[kind];
  return {woman,age,style,palette,
    width:woman?(officer?.9:.87):role==='maker'?1.04:.97,
    height:role==='player'?.955:woman?.94:officer?1.03:.98,
    warmth:role==='player'?1.38:woman?1.12:officer?1.48:1.02,
    dressColor:role==='maker'?0xe5cfad:role==='player'?0xfff6df:0xeee2c5};
}

export async function createActor(T,role='player',kind='wah'){
  const [actor,deltas]=await Promise.all([createHuman(T,'apprentice'),getMorphs()]);
  const look=appearance(role,kind);
  actor.name=kind+' '+role;
  actor.traverse(part=>{
    if(!part.isMesh)return;
    const material=part.material;
    if(material.name==='Eye ivory')material.color.setHex(0x978c79);
    if(material.name==='Woven sash')material.color.setHex(look.palette[0]);
    if(material.name==='Pleated linen'){
      material.color.setHex(look.dressColor);
      const a=part.geometry.attributes;
      if(look.woman){
        part.material=surface(T,'cloth',look.palette,look.dressColor);
        const left=part.skeleton.bones.findIndex(b=>b.name==='LThigh');
        const right=part.skeleton.bones.findIndex(b=>b.name==='RThigh');
        for(let i=0;i<a.position.count;i++){
          const x=a.position.getX(i),y=a.position.getY(i),z=a.position.getZ(i);
          const fall=Math.min(1,Math.max(0,(.93-y)/.33));
          const newY=y-fall*.32;
          a.position.setXYZ(i,x*(1+.26*fall),newY,z*(1+.6*fall));
          a.uv.setXY(i,a.uv.getX(i)/10,(newY-.274)/.72);
          // Carry linen with the legs to let a long skirt part through a stride.
          const leg=Math.tanh(x/.045),weight=Math.min(1,fall*2.5);
          a.skinIndex.setXYZW(i,0,left,right,0);
          a.skinWeight.setXYZW(i,1-weight,weight*(.5+.5*leg),weight*(.5-.5*leg),0);
        }
        part.geometry.computeVertexNormals();
      }
    }
    if(material.name==='Skin'){
      const p=part.geometry.attributes.position;
      const count=3*p.count;
      if (deltas.length!==count*2)throw new Error('Character and face versions differ');
      const female=look.woman?1:0, warmth=look.warmth;
      for(let i=0;i<count;i++){
        p.array[i]+=(deltas[i]*female+deltas[count+i]*look.age)*.00001;
      }
      if(look.woman || role==='witness' || kind==='flowers'){
        // Pull only concealed torso vertices inwards. Keeps the curved robe
        // continuous even during the goldsmith's leaning work animation.
        for(let i=0;i<p.count;i++){
          const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
          if(Math.abs(x)>.178 || y<.92 || y>1.38)continue;
          const factor=1-.24*Math.min(1,(1.38-y)*16);
          p.setXYZ(i,x*factor,y,(z-.031)*factor+.031);
        }
      }
      part.geometry.computeVertexNormals();p.needsUpdate=true;
      material.color.setRGB(warmth,warmth*.98,warmth*.94);
    }
  });
  dress(T,actor,role,kind,look);
  actor.scale.set(look.width,look.height,look.woman?.93:1);
  return actor;
}
