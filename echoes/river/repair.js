// A fictional workshop problem uses the documented distinction between a threaded
// bead strand and floral pendants with a loop at each end.
const ns='http://www.w3.org/2000/svg';
const motifs=['Cornflower','Dates','Lotus petal'];
const palette=[['#224b74','#66b4cc','#8bd2d3'],['#7b3429','#d4844d','#edac71'],['#897b50','#ddceb0','#f7eacc']];
const defaultRows=[0,1,2];
function rowsFrom(detail){
  const names=Array.isArray(detail)?detail:typeof detail==='string'?detail.match(/Cornflower|Dates|Lotus petal/gi):null;
  if(!names||names.length!==3)return [...defaultRows];
  return names.map((n,i)=>{const j=motifs.findIndex(m=>m.toLowerCase()===String(n).toLowerCase());return j<0?defaultRows[i]:j;});
}
function n(tag,cls,txt){const el=document.createElement(tag);el.className=cls;if(txt)el.textContent=txt;return el;}
function btn(label,action,cl=''){const b=n('button',cl,label);b.type='button';b.onclick=action;return b;}
function addCSS(){
 if(!document.querySelector('link[data-repair-style]')){const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('./repair.css',import.meta.url);link.dataset.repairStyle='';document.head.append(link);}
}
let instance=0;
function makeSvg(alt){const s=document.createElementNS(ns,'svg');s.setAttribute('viewBox','0 0 600 266');s.setAttribute('role','img');s.setAttribute('aria-label',alt);s.classList.add('rr-view');return s;}
function defs(key){return `<defs><radialGradient id="${key}slate"><stop stop-color="#384f47"/><stop offset="1" stop-color="#142523"/></radialGradient><pattern id="${key}fiber" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1h5M1 0v5" stroke="#eee0b5" opacity=".13" stroke-width=".55"/></pattern>
${palette.map(([a,b,c],i)=>`<linearGradient id="${key}p${i}" x2=".85" y2=".3"><stop stop-color="${a}"/><stop offset=".35" stop-color="${b}"/><stop offset=".51" stop-color="${c}"/><stop offset=".74" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>`).join('')}
<linearGradient id="${key}ring" x2=".6" y2="1"><stop stop-color="#b1cbc0"/><stop offset=".4" stop-color="#4c948d"/><stop offset="1" stop-color="#284f50"/></linearGradient>
</defs><rect width="600" height="266" rx="7" fill="url(#${key}slate)"/><rect width="600" height="266" rx="7" fill="url(#${key}fiber)"/>`;}
function piece(kind,x,y,key,scale=1,back=false,rotation=0){
 const fill=back?'#61958a':`url(#${key}p${kind})`;
 const shape=kind===0?'M0 19Q-16 4 -17 -19L-11 -14L-7 -22L-3 -16L2 -24L6 -16L12 -21L13 -13L18 -16Q16 3 0 19Z':kind===1?'M0 -21C-17 -20 -15 10 -1 21C13 13 18 -19 0 -21Z':'M0 21Q-20 4 -14 -20Q0 -26 14 -20Q21 2 0 21Z';
 const loop=(cy)=>`<ellipse cy="${cy}" rx="3" ry="4.9" fill="none" stroke="url(#${key}ring)" stroke-width="2.8"/>`;
 return `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">${loop(-22)}<path d="${shape}" fill="${fill}" stroke="#1b3230" stroke-width="1.2"/>${back?'<path d="M-4 -16v31m8 -31v31" opacity=".65" fill="none" stroke="#b0c5ad" stroke-width="1.5"/>':'<path d="M-6 -13Q-7 -1 -1 10" opacity=".62" fill="none" stroke="#e1ead3" stroke-width="1.1"/>'}${loop(20)}</g>`;
}
function thread(d,accent=false){return `<path d="${d}" fill="none" stroke="#2b231a" stroke-width="4"/><path d="${d}" fill="none" stroke="${accent?'#c59c67':'#c3b38b'}" stroke-width="2.8"/><path d="${d}" fill="none" stroke="#eee0b7" stroke-width=".85" stroke-dasharray="2 3"/>`;}
const sag=t=>40*Math.sin(Math.PI*t);
function garment(rows,key,{fall=false,seams=3,tension=50}={}){
 let art='';
 for(let r=0;r<3;r++){
  const shift=r===2&&fall?25:0, drape=sag(.5)+(tension-50)*-.38;
  const y=38+r*62+shift;
  art+=thread(`M44 ${y-19}Q300 ${y-19+2*drape} 556 ${y-19}`);
  for(let i=0;i<15;i++){
   const t=(i+1)/16,x=44+512*t,cy=y+4*drape*t*(1-t);
   if(r<2&&(r===0||((i<5?1:i<10?2:3)<=seams))){
    art+=`<ellipse cx="${x}" cy="${cy+31}" rx="3.6" ry="9" stroke="url(#${key}ring)" stroke-width="3.2" fill="none"/>`;
   }
   art+=piece(rows[r],x,cy,key,.90,false,(t-.5)*28);
  }
 }
 return art;
}
function target(x,y,id){return `<g data-point="${id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="21" fill="transparent" stroke="#e9ca86" stroke-width="2" stroke-dasharray="4 4"/><circle cx="${x}" cy="${y}" r="25" fill="transparent"/></g>`;}
function needle(x,y){return `<g transform="translate(${x} ${y})" data-needle style="cursor:grab"><rect x="-46" y="-27" width="95" height="54" fill="transparent"/><path d="M-52 -2L38 -1l12 2-12 2-90 2z" fill="#d6c5a3" stroke="#746348"/>${thread('M-49 2Q-67 -13 -81 3t-18 3')}</g>`;}
export function displayCollar(container,detail){
 addCSS();const rows=rowsFrom(detail),key='rrShow'+(++instance),figure=n('figure','rr-figure');
 const svg=makeSvg('Your collar, from inside to outside: '+rows.map(i=>motifs[i]).join(', '));svg.innerHTML=defs(key)+garment(rows,key);
 const caption=n('figcaption','rr-caption',rows.map(i=>motifs[i]).join(' · '));figure.append(svg,caption);container.append(figure);return figure;
}
export function repair(container,{learned=false,knownDesign='',finish,goThebes}={}){
 addCSS();const rows=rowsFrom(knownDesign),key='rrBench'+(++instance);
 const section=n('section','rr-bench'),top=n('div','rr-kicker'),canvas=makeSvg('Amarna collar repair bench'),title=n('h3','rr-title'),desc=n('p','rr-desc'),controls=n('div','rr-tools'),status=n('p','rr-status');
 status.setAttribute('role','status');section.append(top,canvas,title,desc,controls,status);container.append(section);
 let stage=0,tension=50,back=false,advice=false,mode='',done=false,pointer=null;
 const passed=[false,false,false],eye=[[178,150],[301,150],[423,150]];let free=0;
 function show(msg=''){controls.replaceChildren();status.textContent=msg;
  if(stage===0){
   top.textContent='Amarna · Repair commission';title.textContent='A borrowed binding';desc.textContent='After carrying the collar to the feast, a binding has loosened and the outer flowers have come free. Draw the main cord and lift the collar to test whether one strand can support every row.';
   const label=n('label','rr-tension','Main cord tension '),out=n('output','',String(tension)+'%'),s=n('input','');s.type='range';s.min=20;s.max=80;s.value=tension;s.oninput=()=>{tension=Number(s.value);out.textContent=tension+'%';draw();};label.append(out,s);controls.append(label,btn('Lift on the main cord',()=>{stage=1;show('The upper rows rise. The lower row slips onto the cloth.');},'gold'));
  } else if(stage===1){
   top.textContent='Inspect the break';title.textContent=back?'The reverse of the pendant':'A gap between rows';desc.textContent=back?'One loop carries the upper thread. The second loop at the opposite end has no binding.':'Turn a loose pendant over and inspect the underside.';
   controls.append(btn(back?'Show front':'Turn the pendant over',()=>{back=!back;show();},back?'':'gold'));
   if(back){controls.append(btn('Trace the empty loop',()=>{stage=2;show();},'gold'));}
  } else if(stage===2){
   top.textContent='Choose a repair';title.textContent='What carries the lower row?';desc.textContent=advice?'Tia shows you how a short length of linen can pass through a pair of empty loops. Work from one side to the other.':'A cord through the upper loop holds one row. The other row needs its own connection.';
   if(learned)controls.append(btn('Use Wah’s return pass',()=>{mode='return';stage=3;show();},'gold'));
   controls.append(btn('Try individual ties',()=>{mode='ties';stage=3;show();},learned?'':'gold'),btn('Ask Tia to demonstrate',()=>{advice=true;show('Watch the cord curve back through the neighboring loop.');}));
   if(!learned&&goThebes)controls.append(btn('Visit Wah’s bench in Thebes',goThebes));
  } else if(stage===3){
   top.textContent=mode==='return'?'Theban technique · continuous pass':'Amarna workshop · paired ties';
   title.textContent=mode==='return'?'Carry a return cord through the row':'Bind the loop pairs';
   desc.textContent=mode==='return'?'Draw the needle across the three marked eyes in one continuous sweep. Keyboard or touch controls can advance the same cord one eye at a time.':'Take the needle to a marked pair and close a short tie. Join all three groups. You can also select each pair below.';
   if(mode==='return'){
    controls.append(btn('Pass through '+['left','middle','right'][Math.min(free,2)]+' eyes',()=>link(free),'gold'));
   }else{['Left','Middle','Right'].forEach((x,i)=>{const b=btn((passed[i]?'Tied · ':'Tie ')+x.toLowerCase()+' pair',()=>link(i));b.disabled=passed[i];controls.append(b);});}
  }else if(stage===4){
   top.textContent='Load test';title.textContent='Lift the joined collar';desc.textContent='The lower row now has a path to the upper cord. Lift both ends and watch the outer flowers follow.';
   controls.append(btn('Lift both ends',()=>{stage=5;show('All three rows rise together. Your motif order is preserved.');},'gold'));
  }else{
   top.textContent='Repair complete';title.textContent='The rows rise together';desc.textContent=(mode==='return'?'Your continuous return cord':'Your paired ties')+' carries the load through the extra loops. '+rows.map(i=>motifs[i]).join(' · ')+'.';
   controls.append(btn('Keep the repaired collar',()=>{if(done)return;done=true;finish?.(rows.map(i=>motifs[i]).join(' · '));},'gold'));
  }
  draw();
 }
 function link(i){
  if(stage!==3||i<0||i>2||passed[i]||(mode==='return'&&i!==free))return;
  passed[i]=true;free=passed.filter(Boolean).length;if(free===3){stage=4;pointer=null;}show(free===3?'The repair is ready to lift.':free+' of 3 groups joined.');
 }
 function draw(){
  let art=defs(key);
  if(stage===0||stage>=4){art+=garment(rows,key,{tension,seams:stage===0?0:3});}
  else if(stage===1&&!back){art+=garment(rows,key,{fall:true,seams:0,tension})+target(299,221,'flip');}
  else if(stage===1||stage===2){art+=piece(rows[1],235,109,key,3.15,true)+piece(rows[2],392,166,key,1.95,true);
   art+=thread('M75 42Q159 64 235 40Q315 27 359 48')+target(235,172,'loop');
   if(advice)art+=thread('M181 179Q217 191 235 172Q284 161 332 131T392 123',true);
  }else{art+=thread('M90 62Q302 83 516 62');
   eye.forEach(([x,y],i)=>{art+=piece(rows[1],x,y-42,key,1.7,true)+piece(rows[2],x,y+57,key,1.55,true);
    if(passed[i])art+=thread(`M${x} ${y-8}q-15 12 0 30q13 -14 0 -30`,true);
    else art+=target(x,y,i);
   });
   if(mode==='return'&&free>0)art+=thread(`M94 150Q${eye[free-1][0]-46} 138 ${eye[free-1][0]} 150`,true);
   const xy=pointer?[pointer.x,pointer.y]:[free&&mode==='return'?eye[free-1][0]:112,free&&mode==='return'?150:205];art+=needle(...xy);
  }
  canvas.innerHTML=art;
 }
 function pt(e){const p=canvas.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(canvas.getScreenCTM().inverse());}
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0||pointer)return;const hit=e.target.closest('[data-point]')?.dataset.point;
  if(stage===1&&hit==='flip'){back=true;show();return;}if(stage===1&&hit==='loop'){stage=2;show();return;}
  if(stage!==3)return;if(hit!==undefined){link(Number(hit));return;}
  if(e.target.closest('[data-needle]')){const p=pt(e);pointer={id:e.pointerId,x:p.x,y:p.y};canvas.setPointerCapture(e.pointerId);e.preventDefault();}
 });
 canvas.addEventListener('pointermove',e=>{if(pointer?.id!==e.pointerId)return;const p=pt(e);pointer.x=p.x;pointer.y=p.y;
  if(mode==='return'&&free<3&&Math.hypot(p.x-eye[free][0],p.y-150)<30)link(free);draw();
 });
 canvas.addEventListener('pointerup',e=>{if(pointer?.id!==e.pointerId)return;const p=pt(e);pointer=null;
  if(mode==='ties'){const i=eye.findIndex(([x,y])=>Math.hypot(x-p.x,y-p.y)<35);if(i>=0)link(i);else status.textContent='Bring the needle tip to a highlighted pair.';}draw();
 });
 canvas.addEventListener('pointercancel',()=>{pointer=null;draw();});
 show();return section;
}
