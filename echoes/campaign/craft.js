/* Original bench reconstructions. Photo references are credited in the exhibition. */
const NS='http://www.w3.org/2000/svg';
const settings={
 bracelet:['Iset’s bead house','String the wrist strand','A glazed bead, a doubled linen cord and a final knot.','Faience and linen'],
 inlay:['Goldsmith’s bench','Set the falcon feather','Fit a cut turquoise blank to a single gold partition.','Turquoise and gold'],
 collar:['Amarna · mold bench','Build the floral collar','Mold three blossoms, fit their stringing loops and hang the finished row.','Glazed floral elements'],
 repair:['Iset’s bead house','Repair the slipped row','Match the intact strand, then test the drape of the repair.','Faience and linen']
};
const gold='url(#jcGold)',blue='url(#jcBlue)',turq='url(#jcTurq)',red='url(#jcRed)';
const defs=`<defs>
<linearGradient id="jcGold" x2=".25" y2="1"><stop stop-color="#77501e"/><stop offset=".16" stop-color="#ffe4a0"/><stop offset=".39" stop-color="#cb9749"/><stop offset=".62" stop-color="#a16a24"/><stop offset=".87" stop-color="#ffe2a0"/><stop offset="1" stop-color="#795019"/></linearGradient>
<radialGradient id="jcBlue" cx=".32" cy=".25" r=".85"><stop stop-color="#a6ccc9"/><stop offset=".13" stop-color="#689bb3"/><stop offset=".45" stop-color="#376383"/><stop offset="1" stop-color="#152a48"/></radialGradient>
<radialGradient id="jcTurq" cx=".32" cy=".25" r=".9"><stop stop-color="#d2f1d5"/><stop offset=".17" stop-color="#85cabb"/><stop offset=".62" stop-color="#389088"/><stop offset="1" stop-color="#1a5959"/></radialGradient>
<radialGradient id="jcRed" cx=".32" cy=".2" r=".85"><stop stop-color="#edaf73"/><stop offset=".26" stop-color="#c67747"/><stop offset=".8" stop-color="#984b31"/><stop offset="1" stop-color="#5c2c25"/></radialGradient>
<radialGradient id="jcCloth" cx=".45" cy=".25" r=".85"><stop stop-color="#3a5148"/><stop offset="1" stop-color="#152a28"/></radialGradient>
<pattern id="jcWeft" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 .5h6M0 3.5h6M1 0v6M4 0v6" stroke="#ead8ae" opacity=".11" stroke-width=".5"/></pattern>
<pattern id="jcVein" width="24" height="17" patternUnits="userSpaceOnUse"><path d="M-2 3l6 3 3-2 5 3 8 1 5 4m-12-6 4-4" stroke="#675e41" fill="none" stroke-width=".6" opacity=".52"/></pattern>
<filter id="jcShadow" x="-40%" y="-60%" width="190%" height="240%"><feDropShadow dx="1" dy="3" stdDeviation="2" flood-color="#081511" flood-opacity=".85"/></filter></defs>`;
const board=defs+`<rect width="600" height="266" fill="url(#jcCloth)"/><rect width="600" height="266" fill="url(#jcWeft)"/><path d="M0 241C100 234 160 252 271 245S480 237 600 244M0 245C100 238 160 256 271 249S480 241 600 248" fill="none" stroke="#a38b5a" opacity=".4"/>`;
function node(tag,cls,txt){const el=document.createElement(tag);el.className=cls;if(txt)el.textContent=txt;return el;}
function action(label,fn,primary=false){const b=node('button',primary?'jc-primary':'jc-button',label);b.type='button';b.onclick=fn;return b;}
const bead=(x,y,rx=13,ry=17,fill=turq)=>`<g transform="translate(${x} ${y})"><ellipse rx="${rx}" ry="${ry}" fill="${fill}" stroke="#183b36" stroke-width="1"/><path d="M${-rx*.68} ${-ry*.45} q3 -5 8 -5" stroke="#d4e5c7" opacity=".65" fill="none"/><ellipse cx="${rx*.88}" cy="1" rx="2.1" ry="4" fill="#223e34"/></g>`;
const petal='M-33 11Q-17 -17 34 -14Q18 10 -33 11Z';
const feather=(x,y,r,fill)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="${petal}" fill="${fill}" stroke="${gold}" stroke-width="3.2"/><path d="${petal}" fill="url(#jcVein)"/></g>`;
function target(x,y,rx,ry){return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="#ffdfa2" stroke-width="2.3" stroke-dasharray="4 6"/>`;}
function movable(x,y,mark){return `<g data-hand transform="translate(${x} ${y})" style="cursor:grab"><rect x="-47" y="-40" width="94" height="80" fill="transparent"/>${mark}</g>`;}
function flower(x,y,fill=blue){
 let leaves='';for(let k=-2;k<=2;k++){leaves+=`<path d="M0 15Q-17 -5 -2 -24Q10 -5 0 15Z" transform="rotate(${k*20} 0 15)" fill="${k%2===0?fill:turq}" stroke="#163f40" stroke-width="1.2"/>`;}
 return `<g transform="translate(${x} ${y})">${leaves}<path d="M-10 12Q0 18 10 12L5 20H-5Z" fill="${gold}"/></g>`;
}
function cord(x1,y1,x2,y2,sag=0){const d=`M${x1} ${y1}Q${(x1+x2)/2} ${(y1+y2)/2+sag} ${x2} ${y2}`;return `<path d="${d}" stroke="#9b8050" stroke-width="3.7" fill="none"/><path d="${d}" stroke="#dfcba4" stroke-width="1.4" stroke-dasharray="3 2" fill="none"/>`;}
function bracelet(stage,v){
 const sag=stage===0?27:(60-v)*.62+13;
 let row=cord(52,138,502,138,sag);
 for(let i=0;i<13;i++){const t=(.13+i*.055);row+=bead(52+t*450,138+2*(1-t)*t*sag,10,15,i%4===1?blue:turq);}
 if(stage===0){row+=target(426,146,23,23)+movable(466,74,bead(0,0,14,19));}
 else {row+=bead(426,138+2*.83*.17*sag,14,19)+cord(502,138,554,157,-18);}
 if(stage>=3){row+='<path d="M488 139q13 -15 20 -4t-12 5q-11 -6 6 -11" fill="none" stroke="#d5bd8b" stroke-width="4"/>';}
 if(stage===2){row+=movable(516,154,'<path d="M-15 -8q20 0 32 17" fill="none" stroke="#e4c890" stroke-width="4"/>')+target(495,137,18,17);}
 return row;
}
function inlay(stage,angle){
 let row=`<g filter="url(#jcShadow)"><path d="M103 201Q103 106 198 47Q244 48 304 86Q351 123 339 171Q329 214 261 225Q173 229 103 201Z" fill="#906c37" stroke="${gold}" stroke-width="7"/>`;
 [[152,134,-51],[188,118,-36],[224,112,-18],[258,122,-4],[278,147,12],[277,173,19],[260,194,21],[205,199,23],[163,185,0]].forEach(([x,y,a],i)=>{row+=feather(x,y,a,i===4&&stage<2?'#253430':i%2?blue:turq);});row+='</g>';
 if(stage<2){row+=target(278,147,37,19)+movable(453,122,`<g transform="rotate(${angle})"><path d="${petal}" fill="${turq}" stroke="#a6d8b9" stroke-width="2"/><path d="${petal}" fill="url(#jcVein)"/></g>`);}
 if(stage===2){row+=movable(426,66,'<g transform="rotate(-31)"><path d="M-38 -3q-8 3 0 6h36v-6z" fill="url(#jcGold)"/><path d="M-7 -5h46q5 5 0 10H-7z" fill="#be8c5c" stroke="#705436"/></g>')+target(282,146,44,18);}
 return row;
}
function collar(stage,count){
 let row=cord(64,83,531,83,65);
 const X=[133,194,259,327,395,459];
 X.forEach((x,i)=>{const t=(x-64)/467,y=83+2*t*(1-t)*65;
 let visible=i%2===0||stage>=1||i/2<count;
 if(!visible){row+=target(x,y+25,20,24);return;}
 row+=flower(x,y+(stage>=2?33:23),i%3===0?red:blue);
 if(stage>=2||i%2===0||(stage===1&&i/2<count)){row+=`<ellipse cx="${x}" cy="${y+5}" rx="4" ry="9" fill="none" stroke="${gold}" stroke-width="3"/>`;}
 });
 if(stage===2){row+=target(460,118,23,17)+movable(107,173,'<path d="M-36 4Q-17 -11 34 0" fill="none" stroke="#e4c890" stroke-width="4"/>');}
 if(stage===0){row+=`<g transform="translate(486 191)"><path d="M-44 -18Q-30 -32 27 -29Q45 -25 48 -3L40 21Q2 33 -41 20Z" fill="#986449" stroke="#614834" stroke-width="4"/><path d="M-3 17Q-31 -8 -21 -10Q-16 -11 -5 -1Q-18 -30 -7 -24L1 -7Q9 -31 15 -23L10 -4Q28 -20 30 -10Q26 3 3 17Z" fill="#683f2b" stroke="#be8b69" stroke-width="2"/></g>`;}
 return row;
}
function repair(v,test){
 let row=cord(68,88,530,88,44)+cord(68,145,530,145,test?43:54);
 for(let i=0;i<14;i++){const t=.11+i*.059;const x=68+t*462;
 row+=bead(x,88+2*t*(1-t)*44,10,14,i%3===0?blue:turq);
 const q=i<7?t:t+(i-6)*(v-50)*.00024;
 row+=bead(68+q*462,145+2*q*(1-q)*(test?43:54),10,14,i%3===0?blue:turq);
 }
 return row;
}
const parts={
 bracelet:['Thread the bead','Draw the cord','Tie the closure'],
 inlay:['Orient the blank','Seat the turquoise','Burnish the rim'],
 collar:['Press the mold','Attach the loops','String the flowers'],
 repair:['Space the beads','Test the hang']
};
const hints={
 bracelet:['Slide the loose bead onto the exposed end of the cord.','Draw the free end until the slack lifts without pinching the beads. Aim for the marked middle band.','Draw the loose cord end into the marked loop to tie the closure.'],
 inlay:['Rotate the cut blank until its long edge follows the empty feather cell. Aim for 12 degrees.','Drag your blank into the outlined cell. Its edges should sit inside the gold wall.','Bring the burnisher’s handle to the highlighted rim to secure the fitted stone.'],
 collar:['Press material into the blossom mold three times to form the missing elements.','Fit a stringing loop to each newly made flower.','Pull the loose cord across the flowers to the outlined last loop.'],
 repair:['Spread the lower beads until their centers sit beneath the partners above.','Lift the repaired strand and check that both rows hang evenly.']
};
export function mountCraft(container,kind,done,cancel){
 if(!settings[kind])throw new Error('Unknown commission');
 const [bench,title,summary,material]=settings[kind],steps=parts[kind];
 const root=node('section','jc-craft'),head=node('div','jc-head'),name=node('span','jc-bench',bench),exit=action('Leave bench',()=>end(false));
 const heading=node('h2','jc-title',title),intro=node('p','jc-intro',summary),stageName=node('p','jc-stage'),hint=node('p','jc-hint'),controls=node('div','jc-controls'),feedback=node('p','jc-feedback');
 head.append(name,exit);const scene=document.createElementNS(NS,'svg');scene.classList.add('jc-stageview');scene.setAttribute('viewBox','0 0 600 266');scene.setAttribute('aria-label',material+' on the workbench');scene.setAttribute('role','img');
 const strip=node('div','jc-strip'),mat=node('span','',material),index=node('span','');strip.append(mat,index);
 feedback.setAttribute('role','status');root.append(head,heading,intro,strip,scene,stageName,hint,controls,feedback);container.replaceChildren(root);
 let stage=0,value=kind==='inlay'?-42:kind==='repair'?80:15,count=0,closed=false,drag=null;
 function end(success){if(closed)return;closed=true;(success?done:cancel)?.();}
 function progress(){stage++;count=0;feedback.textContent='';render();if(stage<steps.length){stageName.tabIndex=-1;stageName.focus({preventScroll:true});}}
 function draw(){const view={bracelet:()=>bracelet(stage,value),inlay:()=>inlay(stage,value),collar:()=>collar(stage,count),repair:()=>repair(value,stage>=2)};scene.innerHTML=board+view[kind]();}
 function check(min,max,miss){if(value>=min&&value<=max){progress();}else{feedback.textContent=miss;}}
 function slider(label,min,max,unit,band){
 const box=node('label','jc-slider'),line=node('span','jc-slider-head',label),output=node('output','','');line.append(output);const input=document.createElement('input');input.type='range';input.min=min;input.max=max;input.value=value;
 const low=(band[0]-min)/(max-min)*100,high=(band[1]-min)/(max-min)*100;input.style.setProperty('--lo',low+'%');input.style.setProperty('--hi',high+'%');
 function update(){value=Number(input.value);output.textContent=value+unit;draw();}
 input.addEventListener('input',update);box.append(line,input);controls.append(box);update();}
 function repeat(label,after){const b=action(label+' · '+count+'/3',()=>{count++;if(count===3){after();return;}b.textContent=label+' · '+count+'/3';feedback.textContent=count+' of 3 complete.';draw();pulse();},true);controls.append(b);}
 function pulse(){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)scene.animate([{opacity:.72},{opacity:1}],{duration:180});}
 function direct(label){controls.append(action(label,progress,true));}
 function render(){
  const finished=stage===steps.length;draw();controls.replaceChildren();drag=null;
  index.textContent=finished?'Complete':(stage+1)+' / '+steps.length;
  if(finished){stageName.textContent='Commission complete';hint.textContent={bracelet:'The knot holds the bead spacing around the wrist.',inlay:'The fitted stone lies flush within its gold partition.',collar:'The molded flowers now hang as a single wearable row.',repair:'The repaired row follows the curve of its partner.'}[kind];controls.append(action(kind==='repair'?'Return the strand':'Collect finished work',()=>end(true),true));return;}
  stageName.textContent=steps[stage];hint.textContent=hints[kind][stage];
  if(kind==='bracelet'&&stage===1){slider('Cord tension',0,100,'%', [43,59]);controls.append(action('Test tension',()=>check(43,59,value<43?'The strand still sags. Draw a little more cord.':'The beads bunch together. Ease the tension.'),true));}
  else if(kind==='inlay'&&stage===0){slider('Blank rotation',-60,60,'°',[7,17]);controls.append(action('Check the fit',()=>check(7,17,'The edges cross the gold wall. Turn the blank toward 12°.'),true));}
  else if(kind==='repair'&&stage===0){slider('Bead spacing',10,90,'%', [46,54]);controls.append(action('Check alignment',()=>check(46,54,'Compare the paired beads at the right end. Adjust the lower strand toward the middle band.'),true));}
  else if(kind==='collar'&&stage<2){repeat(stage===0?'Press blossom':'Fit stringing loop',progress);}
  else {const labels={bracelet:['Thread bead',null,'Tie the knot'],inlay:[null,'Seat turquoise','Burnish the edge'],collar:[null,null,'Draw through loops'],repair:[null,'Lift both strands']};direct(labels[kind][stage]);}
 }
 function coords(e){const p=scene.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(scene.getScreenCTM().inverse());}
 scene.addEventListener('pointerdown',e=>{
  if(closed||e.button!==0||drag)return;
  const hand=e.target.closest('[data-hand]'),eligible=kind==='bracelet'&&stage===0||kind==='inlay'&&stage===1;
  const pickup=eligible?(kind==='bracelet'?[466,74,426,146]:[453,122,278,147]):stage===2?{bracelet:[516,154,495,137],inlay:[426,66,282,146],collar:[107,173,460,118]}[kind]:null;
  if(pickup&&hand){const p=coords(e),[x,y,tx,ty]=pickup;drag={id:e.pointerId,hand,dx:x-p.x,dy:y-p.y,tx,ty,originX:p.x,originY:p.y};scene.setPointerCapture(e.pointerId);e.preventDefault();return;}
  if(kind==='collar'&&stage<2){const p=coords(e);if(stage===0&&p.x>430&&p.x<550&&p.y>150&&p.y<230||stage===1&&p.y>90&&p.y<180&&p.x>100&&p.x<495)controls.querySelector('button')?.click();}
 });
 scene.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const p=coords(e);drag.hand.setAttribute('transform','translate('+(p.x+drag.dx)+' '+(p.y+drag.dy)+')');});
 scene.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;const p=coords(e),d=drag;drag=null;const [x,y]=[d.tx,d.ty];if(Math.hypot(p.x-d.originX,p.y-d.originY)>6&&Math.hypot(p.x+d.dx-x,p.y+d.dy-y)<40){progress();}else{draw();feedback.textContent='The piece is back on the tray. Bring its center into the outlined opening.';}});
 scene.addEventListener('pointercancel',()=>{drag=null;draw();});
 render();
}
