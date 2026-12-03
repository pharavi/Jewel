// Reconstructed demonstrations. Carry props at rig hand positions and keep the
// actors inside the unobstructed approach lane of their respective station.
const descriptions = {
  wah: [
    'A messenger brings linen cord and blue beads to the bead worker.',
    'Iset holds the strand at each end. Individual tubes can turn around the cord.',
    'She passes the flexible strand back to the messenger.',
    'The messenger carries it away. The surviving bracelet of Wah was found in his burial wrappings.'
  ],
  royal: [
    'A carrier approaches the goldsmith with a practice feather on a small board.',
    'Baki lifts the inlay into the light. The gold boundary follows the cut edge of the stone.',
    'The carrier receives the work. A single feather will form part of the falcon.',
    'In the royal pectoral, both falcons face the king’s throne name.'
  ],
  heart: [
    'An assistant brings a scarab to the household attendant.',
    'The carved back faces up. Nefru turns the scarab to reveal the writing underneath.',
    'She returns the amulet inscription-side up. The words address the wearer’s heart.',
    'The assistant carries the scarab carefully. Hatnefer’s own name appears in the ancient inscription.'
  ],
  flowers: [
    'A gardener carries yesterday’s cut garland into the courtyard.',
    'Hori lifts its drooping flowers beside a collar of fired faience.',
    'As the stems bend, the molded elements keep their shape. Small loops hold the rows together.',
    'The gardener leaves with the cut flowers. A fired garland could preserve their appearance.'
  ]
};
const phaseTimes=[0,5.5,9,13.15];
const length=18.5;

export function makeLife(T,scene,kind,town,actors,events){
  const host=['heart','flowers'].includes(kind)?actors.witness:actors.maker;
  const home=town.stations[host===actors.witness?'witness':'maker'];
  const carrier=actors.townie;
  const side=Math.sign(home.x),v=()=>new T.Vector3();
  const initial=new T.Vector3(0,0,home.z+1.55),at=new T.Vector3(home.x-side*.87,0,home.z+.16);
  const focus=new T.Vector3(home.x-side*.41,1.22,home.z+.12);
  const cameraAt=new T.Vector3(home.x-side*1.98,1.78,home.z+2.5);
  const holder=new T.Group(),garland=new T.Group();
  scene.add(holder);
  const materials=new Map();
  function place(parent,geometry,color,x,y,z) {
    let material=materials.get(color);
    if(!material){material=new T.MeshStandardMaterial({color,metalness:color===0xd0a052?.24:.02,roughness:.48});materials.set(color,material)}
    const mesh=new T.Mesh(geometry,material);
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function oval(parent,x,y,z,sx,sy,sz,color){
    const o=place(parent,new T.SphereGeometry(1,9,6),color,x,y,z);
    o.scale.set(sx,sy,sz);return o;
  }
  const jade=0x30968e,gold=0xd0a052,indigo=0x244b7b,bone=0xefddbb;
  if(kind==='wah'){
    const line=place(holder,new T.TorusGeometry(.105,.005,6,22),bone,0,0,0);
    line.scale.set(1,.71,1);
    for(let i=0;i<15;i++){
      const a=i/14*Math.PI*1.68+.32;
      const bead=place(holder,new T.CylinderGeometry(.012,.012,.03,7),i%4===0?0x74b5b0:jade,.105*Math.cos(a),.075*Math.sin(a),0);
      bead.rotation.z=a;
    }
  }
  if(kind==='royal'){
    const board=place(holder,new T.BoxGeometry(.22,.025,.16),0x75482b,0,0,0);
    board.rotation.x=.34;
    for(let i=0;i<4;i++) {
      const x=(i-1.4)*.04,z=.008*i;
      const cell=oval(holder,x,.021,z,.015,.011,.062,gold);
      cell.rotation.y=.58;
      const fill=oval(holder,x,.028,z,.011,.011,.054,i%2?jade:indigo);
      fill.rotation.y=.58;
    }
  }
  if(kind==='heart'){
    oval(holder,0,0,0,.066,.03,.095,gold);
    oval(holder,0,.023,0,.06,.032,.083,0x315c48);
    oval(holder,0,.032,.067,.041,.023,.033,0x466f55);
    place(holder,new T.BoxGeometry(.005,.006,.112),0x254132,0,.055,-.006);
    for(let i=0;i<6;i++)for(let j=-1;j<=1;j++){
      const sign=place(holder,new T.BoxGeometry(.018,.003,.004),0x54402c,j*.026,-.030,(i-2.5)*.018);
      sign.rotation.y=(i+j)%3*.33;
    }
  }
  const leaves=[];
  function bloom(parent,x,y,z,color){
    for(let k=0;k<4;k++){
      const a=k*Math.PI/2;
      const petal=oval(parent,x+Math.sin(a)*.019,y+.008,z+Math.cos(a)*.019,.014,.012,.021,color);
      petal.rotation.y=a;
    }
    oval(parent,x,y+.019,z,.013,.008,.013,gold);
  }
  if(kind==='flowers'){
    holder.add(garland);
    for(let i=-3;i<=3;i++){
      const branch=new T.Group();
      branch.position.set(i*.029,-.008*Math.abs(i),0);
      garland.add(branch);
      const stem=place(branch,new T.CylinderGeometry(.005,.004,.081,6),0x618345,0,.027,0);
      stem.rotation.z=i*.07;
      bloom(branch,0,.07,.002,i%2===0?0xb65a65:0x8496bb);
      leaves.push(branch);
    }
  }
  const collar=new T.Group();
  (host.getObjectByName('Chest')||host).add(collar);
  collar.position.set(0,.21,.21);
  let piece='';
  function showPiece(detail=''){
    if(kind!=='flowers')return;
    const pattern=String(detail||'Cornflower · Dates · Lotus petal');
    if(piece===pattern)return;
    for(const obj of [...collar.children]){obj.geometry.dispose();collar.remove(obj)}
    piece=pattern;
    const rows=pattern.toLowerCase().split(/\s*·\s*|\s*,\s*/);
    for(let r=0;r<3;r++){
      for(let i=-4;i<=4;i++){
        const bend=Math.abs(i/4),x=i*.03,y=-r*.036-.063*(1-bend*bend),z=-.073*bend*bend;
        const motif=rows[r]||'cornflower';
        if(motif.includes('date'))oval(collar,x,y,z,.012,.021,.008,0xab5730);
        else if(motif.includes('lotus'))oval(collar,x,y,z,.013,.023,.007,0xe9dcad);
        else {
          const petal=place(collar,new T.ConeGeometry(.017,.041,6),0x297ba6,x,y,z);
          petal.rotation.z=Math.PI;
        }
        if(r<2)place(collar,new T.TorusGeometry(.0056,.002,4,6),jade,x,y-.019,z+.001);
      }
    }
  }
  showPiece();
  const give=carrier.getObjectByName('LHand')||carrier;
  const receive=host.getObjectByName('RHand')||host;
  const hands=[v(),v()];
  let t=0,watching=false,lastPhase=-1;
  function watch(){watching=true;t=0;lastPhase=-1;return true}
  function release(){if(watching)events.life?.('');watching=false}
  function smooth(f){f=Math.min(1,Math.max(0,f));return f*f*(3-2*f)}
  function face(actor,to,dt){
    const target=Math.atan2(to.x-actor.position.x,to.z-actor.position.z);
    const delta=target-actor.rotation.y;
    actor.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-7*dt));
  }
  function update(now,dt,listener){
    t+=dt;
    if(t>=length){if(watching)release();t%=length;lastPhase=-1}
    const approach=smooth(t/4.7),away=smooth((t-13.2)/5);
    carrier.position.lerpVectors(initial,at,approach*(1-away));
    const walk=t<4.55||t>13.2;
    face(carrier,t>13.2?initial:host.position,dt);
    face(host,carrier.position,dt);
    const holding=t>=5.45&&t<10.7;
    host.userData.animate(now,holding?'work':'gesture');
    carrier.userData.animate(now,walk?'walk':'gesture');
    give.getWorldPosition(hands[0]);receive.getWorldPosition(hands[1]);
    const exchange=smooth((t-4.78)/.8)*(1-smooth((t-10.5)/.8));
    holder.position.lerpVectors(hands[0],hands[1],exchange);
    holder.position.y+=.035;
    holder.rotation.y=host.rotation.y+Math.sin(t*.7)*.3;
    holder.rotation.x=kind==='heart'?Math.PI*smooth((t-6.7)/1.5):kind==='wah'?.20*Math.sin(t*1.8):0;
    for(let i=0;i<leaves.length;i++){
      leaves[i].rotation.z=(i-3)*(.24+.19*exchange);
      leaves[i].rotation.x=.87+.67*exchange+.07*Math.sin(t*1.7+i);
    }
    const phase=t<phaseTimes[1]?0:t<phaseTimes[2]?1:t<phaseTimes[3]?2:3;
    if(phase!==lastPhase){
      lastPhase=phase;
      if(watching)events.life?.(descriptions[kind][phase]);
      const dist=holder.position.distanceTo(listener);
      const level=watching?.85:Math.max(0,1-dist/10);
      if(level>.04)events.sound?.(phase===1?'lift':'tap',Math.max(-1,Math.min(1,(holder.position.x-listener.x)/7)),level);
    }
  }
  return {watch,release,update,showPiece,focus,cameraAt,get watching(){return watching}};
}
