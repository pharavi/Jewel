// Each practice piece exposes its mechanical constraint. Coordinates remain in
// workbench space while the backing canvas scales to the player's screen.
export function bench(root,id,onFinish,chime) {
 const canvas=document.createElement('canvas');
 canvas.width=1280; canvas.height=600; canvas.className='bench';
 const g=canvas.getContext('2d');g.scale(2,2);
 const hint=document.createElement('p'),controls=document.createElement('div');
 controls.className='tools';hint.setAttribute('aria-live','polite');
 root.append(canvas,hint,controls);
 function button(label,click,primary=false){
   const b=document.createElement('button');b.textContent=label;b.onclick=click;
   if(primary)b.className='gold';controls.append(b);return b;
 }
 let seed=471;
 function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const weave=document.createElement('canvas');weave.width=weave.height=128;
 const ctx=weave.getContext('2d');
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const a=(x%3===0||y%4===0?.08:.01)+random()*.09;
   ctx.fillStyle='rgba(238,190,144,'+a+')';ctx.fillRect(x,y,1,1);
 }
 function gradient(x,y,X,Y,stops){
   const grd=g.createLinearGradient(x,y,X,Y);
   stops.forEach((c,i)=>grd.addColorStop(i/(stops.length-1),c));return grd
 }
 const gold=['#775120','#d7a04d','#ffedb0','#b87b37','#efc561','#80502b'];
 const pale='#f9e5b7',mint='#72efe0';
 function oval(x,y,rx,ry,color,stroke=null,weight=1){
   g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);
   if(color){g.fillStyle=color;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=weight;g.stroke()}
 }
 function line(x,y,X,Y,color,width=2){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=width;g.stroke()}
 function tag(x,y,s){g.font='600 16px system-ui';g.fillStyle=pale;g.textAlign='center';g.fillText(s,x,y)}
 function shadow(){g.shadowColor='#05070b99';g.shadowBlur=14;g.shadowOffsetY=8}
 function background(){
   g.fillStyle=gradient(0,0,620,280,['#47362e','#2e2323','#4b3322']);g.fillRect(0,0,640,300);
   g.fillStyle=g.createPattern(weave,'repeat');g.fillRect(0,0,640,300);
   g.strokeStyle='#b7945366';g.lineWidth=1;g.strokeRect(7,7,626,286);
 }
 let dragging=null,complete=false,draw=()=>{},down=()=>{},move=()=>{},up=()=>{};
 function coords(e){const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*640/b.width,(e.clientY-b.top)*300/b.height]}
 canvas.onpointerdown=e=>{if(complete||dragging!=null)return;dragging=e.pointerId;canvas.setPointerCapture(dragging);down(...coords(e));draw()};
 canvas.onpointermove=e=>{if(dragging===e.pointerId&&!complete){move(...coords(e));draw()}};
 canvas.onpointerup=e=>{if(dragging===e.pointerId){dragging=null;if(!complete)up(...coords(e));draw()}};
 canvas.onpointercancel=()=>{dragging=null;up(-200,-200);draw()};
 function finish(msg,detail){
   complete=true;draw();hint.textContent=msg;controls.replaceChildren();
   chime('finish');button('Keep practice piece',()=>onFinish(detail),true)
 }
 if(id==='wah'){
   let n=0,tension=12;
   const nBeads=7;
   function point(i){
     const column=i<nBeads?i:2*nBeads-i-1;
     return [140+column*(62-tension*.2),75+(i<nBeads?0:105)+Math.sin(column*Math.PI/6)*(10+Math.max(0,42-tension)*.95)]
   }
   draw=()=>{
     background();
     for(let i=1;i<14;i++)line(...point(i-1),...point(i),i<n?pale:'#e5d2a230',4);
     for(let i=0;i<14;i++){
       const [x,y]=point(i);g.save();shadow();
       g.fillStyle=gradient(x,y-17,x,y+17,i<n?['#194059','#80e1dd','#238fbd','#073552']:['#113145','#547986','#225376','#132f34']);
       g.beginPath();g.roundRect(x-22,y-17,44,34,6);g.fill();g.restore();
       oval(x+18,y,4,13,'#194a65');oval(x+19,y,2,5,'#091d2f');
       if(i===n)oval(x,y,30,25,null,mint,3);
     }
     line(68,75,120,75,pale,3);
     if(n===14)line(68,180,119,180,pale,3);
     tag(320,266,n<14?n+' / 14  THREADED':tension<39?'SLACK':tension>66?'BUNCHED':'EVEN DRAPE');
   };
   const instruct=()=>{hint.textContent=n<7?'Draw your finger along the top row from left to right. Follow the bright ring.':'Turn the cord and thread the lower row from right to left.'};
   function thread(){
     if(n===14)return;n++;chime('bead');draw();instruct();
     if(n===14){
       controls.replaceChildren();hint.textContent='Pull the cord until both rows curve evenly. Too tight and the rigid tubes bunch together.';
       const b=document.createElement('input');b.type='range';b.min=0;b.max=100;b.value=tension;b.setAttribute('aria-label','Pull the linen cord');b.oninput=()=>{tension=+b.value;draw()};controls.append(b);
       button('Test the drape',()=>{if(tension>=39&&tension<=66)finish('The thread flexes between the blue tubes. Your bracelet holds its curve.','Two rows of faience on flexible linen.');
       else hint.textContent=tension<39?'The middle dips. Pull the cord a little tighter.':'The tubes collide. Ease the cord.'},true)
     }
   }
   instruct();button('Thread next bead',thread);
   down=move=(x,y)=>{if(n>=14)return;const p=point(n);if(Math.hypot(x-p[0],y-p[1])<39)thread()};
 }
 if(id==='royal'){
   const rubbed=Array(8).fill(false);
   let fitted=false,placing=false,offset=null,cx=174,cy=145;
   const edge=i=>[174+100*Math.cos(i*Math.PI/4),145+57*Math.sin(i*Math.PI/4)];
   function feather(x,y){
     g.beginPath();g.moveTo(x-104,y+34);g.quadraticCurveTo(x-5,y-64,x+104,y-34);g.quadraticCurveTo(x+5,y+64,x-104,y+34);g.closePath()
   }
   function drawStone(x,y){
     g.save();shadow();feather(x,y);g.fillStyle=gradient(x,y-48,x+12,y+50,['#1a817d','#4edbcc','#149893','#075e67']);g.fill();g.restore();
     g.save();feather(x,y);g.clip();seed=480;
     for(let i=0;i<70;i++){oval(x+random()*208-104,y+random()*90-45,random()*13+.5,random()*7+.5,'#b6f4cb18')}
     line(x+11,y-31,x+4,y+2,'#18362566',1.4);line(x+4,y+2,x+16,y+42,'#18362566',1.4);g.restore()
   }
   draw=()=>{background();feather(466,145);g.fillStyle='#211912';g.fill();g.lineWidth=13;g.strokeStyle=gradient(420,98,428,190,gold);g.stroke();
     if(!placing){for(let i=0;i<8;i++)if(!rubbed[i]){const [x,y]=edge(i);oval(x,y,39,33,'#236c72');oval(x,y,11,11,null,mint,2)}}
     drawStone(cx,cy);
     tag(174,258,placing?'SHAPED TURQUOISE':'RUB THE MARKED EDGES');tag(466,258,'GOLD CELL')
   };
   function seat(){cx=466;cy=145;fitted=true;finish('A flush setting. Every sliver of the falcon’s wing fits a separate gold partition.','Turquoise feather shaped to its own gold cell.')}
   function rub(i){
     if(placing||rubbed[i])return;rubbed[i]=true;chime('stone');draw();
     if(rubbed.every(Boolean)){
       placing=true;hint.textContent='Try the fit. Drag the shaped feather into its matching cell.';
       controls.replaceChildren();button('Seat in matching cell',seat);draw()
     }
   }
   hint.textContent='Work around the rough turquoise blank. Rub or tap the eight marked edges to expose the feather shape.';
   button('Polish next edge',()=>rub(rubbed.indexOf(false)));
   move=(x,y)=>{if(offset){cx=x+offset[0];cy=y+offset[1]}else if(!placing)rubbed.forEach((_,i)=>{const p=edge(i);if(Math.hypot(x-p[0],y-p[1])<40)rub(i)})};
   down=(x,y)=>{if(placing&&Math.abs(x-cx)<105&&Math.abs(y-cy)<55)offset=[cx-x,cy-y];else move(x,y)};
   up=(x,y)=>{if(offset&&!fitted){offset=null;if(x>0&&Math.hypot(cx-466,cy-145)<49)seat();else{cx=174;cy=145;hint.textContent='The gold edge catches. Bring the center of the stone onto the center of the cell.'}}};
 }
 if(id==='heart'){
   const turns=[false,false,true,true,false,false];let hanging=false,broken=-1;
   const photo=new Image();photo.onload=()=>draw();photo.src='assets/treasures/heart.webp';
   hint.textContent='Try pulling the chain. Rotate links until broad and edge-on loops alternate. This practice strand isolates one linking principle of the much finer four-link plait.';
   draw=()=>{background();turns.forEach((turned,i)=>{
       const x=111+i*83+(broken>=0&&i>broken?20:0),y=117+(broken>=0&&i>broken?38:0);
       g.save();shadow();oval(x,y,52,turned?10:31,null,'#593109',13);g.restore();
       oval(x,y,52,turned?10:31,null,gradient(x,y-35,x,y+35,gold),10);
       if(broken===i)oval(x+52,y,19,19,null,mint,3);
       tag(x,62,String(i+1));
     });
     if(hanging&&photo.naturalWidth){const k=Math.min(125/photo.naturalWidth,132/photo.naturalHeight);g.drawImage(photo,320-photo.naturalWidth*k/2,151,photo.naturalWidth*k,photo.naturalHeight*k)}
     else tag(320,245,broken<0?'TURN THE LINKS':'THE CHAIN OPENS HERE');
   };
   const flip=i=>{if(!hanging){turns[i]=!turns[i];broken=-1;chime('bead');draw()}};
   down=(x,y)=>{let i=Math.round((x-111)/83);if(i>=0&&i<6&&y>=40&&y<198)flip(i)};
   turns.forEach((_,i)=>{const b=button(String(i+1),()=>flip(i));b.setAttribute('aria-label','Turn link '+(i+1))});
   button('Pull chain',()=>{
     broken=turns.findIndex((v,i)=>v===turns[i+1]);draw();
     if(broken>=0){hint.textContent='Links '+(broken+1)+' and '+(broken+2)+' share the same plane. Turn one so it passes through its neighbor.';return}
     hanging=true;finish('The practice chain holds. The engraved face of the scarab turns inward as it hangs.','A linked practice strand suspends the scarab.')
   },true)
 }
 if(id==='flowers'){
   const motifs=['Cornflower','Dates','Lotus petal'],colors=[['#2478af','#7accee'],['#993e1f','#e29050'],['#b9a465','#fff6d3']];
   const rows=[null,null,null],loops=[false,false];let mold=0,joining=false,test=false;
   function element(t,x,y){
     const [lo,hi]=colors[t];g.save();g.translate(x,y);shadow();
     const color=gradient(-12,0,12,3,[lo,hi,lo]);
     if(t===1){oval(0,0,10,20,color)}
     else{g.beginPath();g.moveTo(0,22);g.quadraticCurveTo(-19,6,-13,-17);
       if(t===0){for(let n=0;n<7;n++)g.lineTo(n*4-12,n%2?-11:-20)}
       else g.quadraticCurveTo(0,-24,13,-17);
       g.quadraticCurveTo(18,4,0,22);g.fillStyle=color;g.fill()}
     g.restore()
   }
   draw=()=>{background();rows.forEach((t,r)=>{
     for(let i=0;i<15;i++){
       const x=94+i*32,y=38+r*68+42*(1-Math.pow((i-7)/7,2))+(test&&r>loops.indexOf(false)&&loops.includes(false)?27:0);
       if(t!==null)element(t,x,y);else oval(x,y,10,18,null,'#eddfad55');
       if(loops[r]){for(let j=0;j<3;j++)oval(x,y+27+j*9,4,4,null,'#6bc9d4',3)}
     }
   });if(joining&&!complete){for(let i=0;i<2;i++)if(!loops[i])oval(320,114+i*68,13,13,null,mint,3)}
   tag(320,278,joining?'CONNECT THE ROWS':'YOUR WORKSHOP DESIGN')};
   const press=r=>{rows[r]=mold;chime('bead');draw();show()};
   const loop=i=>{loops[i]=!loops[i];test=false;chime('bead');draw();show()};
   function show(){controls.replaceChildren();
     if(!joining){
       hint.textContent='Choose a mold. Tap a row to press a run of matching forms. Try your own arrangement. Your design will be recorded.';
       motifs.forEach((m,i)=>button(m,()=>{mold=i;show()},mold===i));
       button('Press next row',()=>press(Math.max(0,rows.indexOf(null))));
       if(!rows.includes(null))button('String rows',()=>{joining=true;show();draw()},true);
     }else{
       hint.textContent='Lift the collar to test it. Tap a seam to attach or remove the small rings between rows.';
       loops.forEach((v,i)=>button((v?'Remove':'Add')+(i?' lower rings':' upper rings'),()=>loop(i)));
       button('Lift collar',()=>{test=true;draw();if(loops.includes(false)){hint.textContent='A row slipped free. Join both seams before lifting the collar.';return}
         finish('It holds. Tiny rings join repeated molded elements into a durable garland.',rows.map(t=>motifs[t]).join(' · '))},true)
     }
   }
   down=(x,y)=>{if(x<64||x>574||y>260)return;const base=38+42*(1-Math.pow((x-318)/224,2));
     if(joining)loop(y<base+68?0:1);else press(Math.max(0,Math.min(2,Math.round((y-base)/68))))};
   show()
 }
 draw()
}
