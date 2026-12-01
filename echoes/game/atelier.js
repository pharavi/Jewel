// The workpiece is a fictional teaching study of a single inlaid feather.
const museumURL = 'https://www.metmuseum.org/art/collection/search/544232';
const commonsImage = 'https://upload.wikimedia.org/wikipedia/commons/6/65/Pectoral_and_Necklace_of_Sithathoryunet_with_the_Name_of_Senwosret_II_MET_16.1.3_front_detail.jpg';
const stylesheet = new URL('./assets/artifact/atelier.css', import.meta.url);
export const pectoralImage = new URL('./assets/artifact/pectoral.webp', import.meta.url).href;

function element(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text) el.textContent = text;
  return el;
}
function button(label, className, action) {
  const el = element('button', className, label);
  el.type = 'button';
  if (action) el.addEventListener('click', action);
  return el;
}
function frame(container, label, title, instruction) {
  if (!document.querySelector('link[data-jewel-atelier]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = stylesheet.href;
    css.dataset.jewelAtelier = '';
    document.head.append(css);
  }
  const root = element('section', 'jw-study');
  const heading = element('div', 'jw-head');
  heading.append(element('span','jw-kicker',label),element('h2','jw-title',title));
  const note = element('p','jw-note',instruction);
  note.setAttribute('aria-live','polite');
  const controls = element('div','jw-controls');
  container.replaceChildren(root);
  root.append(heading,note,controls);
  return {root, note, controls};
}
const NS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs) {
  const el = document.createElementNS(NS,tag);
  for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
  return el;
}
const petal = 'M-40 23 Q-20 -16 39 -26 Q22 11 -40 23Z';
const feather = [[151,128,-62],[197,126,-42],[237,135,-22],[266,158,-10],[278,189,0],[268,223,12],[243,250,28]];
function renderFeather() {
  const svg = svgEl('svg',{viewBox:'0 0 480 320',class:'jw-work',role:'group','aria-label':'Workshop board with gold feather practice setting and a loose turquoise inlay'});
  svg.innerHTML = `<defs>
   <linearGradient id="jw-gold" x1="0" y1="0" x2=".68" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fff0a5"/><stop offset=".24" stop-color="#b77b2b"/><stop offset=".5" stop-color="#ffd886"/><stop offset=".76" stop-color="#c6933f"/><stop offset="1" stop-color="#82551f"/></linearGradient>
   <linearGradient id="jw-lapis" x2="1" y2="1"><stop stop-color="#446991"/><stop offset=".37" stop-color="#213e62"/><stop offset=".6" stop-color="#516e91"/><stop offset="1" stop-color="#162e4b"/></linearGradient>
   <linearGradient id="jw-turq" x2="1" y2="1"><stop stop-color="#9bdfcf"/><stop offset=".35" stop-color="#479a92"/><stop offset=".69" stop-color="#61c4b5"/><stop offset="1" stop-color="#235c58"/></linearGradient>
   <radialGradient id="jw-surface"><stop stop-color="#3b392d"/><stop offset="1" stop-color="#151e1b"/></radialGradient>
   <pattern id="jw-weave" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0H6M0 3H6M1 0V6M4 0V6" opacity=".12" stroke="#bca789" stroke-width=".55"/></pattern>
   <pattern id="jw-vein" width="31" height="25" patternUnits="userSpaceOnUse"><path d="M-4 2l9 3 2 3 5 -1 5 4 11 1 7 8M14 8l3 -5 8 -4" fill="none" stroke="#5d5139" opacity=".32" stroke-width=".9"/></pattern>
   </defs><rect width="480" height="320" fill="url(#jw-surface)"/><rect width="480" height="320" fill="url(#jw-weave)"/>
   <g fill="none" stroke-linejoin="round"><path d="M90 278Q85 178 143 66Q210 52 290 97Q336 134 331 206Q317 268 221 291Q150 304 90 278Z" fill="#171a15" stroke="#111912" stroke-width="15"/>
   <path d="M90 271Q85 171 143 59Q210 45 290 90Q336 127 331 199Q317 261 221 284Q150 297 90 271Z" fill="#755025" stroke="url(#jw-gold)" stroke-width="8"/>
   <path d="M100 266Q126 182 230 89Q149 156 108 259" stroke="url(#jw-gold)" stroke-width="4"/></g>`;
  let socket;
  feather.forEach(([x,y,rot],i)=>{
    const cell = svgEl('g',{transform:'translate('+x+' '+y+') rotate('+rot+')'});
    const form = svgEl('path',{d:petal,fill:i===4?'#242820':i%2?'url(#jw-lapis)':'url(#jw-turq)',stroke:'url(#jw-gold)','stroke-width':'4'});
    cell.append(form);
    if (i!==4) cell.append(svgEl('path',{d:petal,fill:'url(#jw-vein)'}));
    else {
      cell.classList.add('jw-socket');
      cell.setAttribute('aria-label','Empty gold cell');
      cell.append(svgEl('ellipse',{rx:47,ry:33,fill:'transparent',stroke:'#f6de99','stroke-dasharray':'3 6'}));
      socket=cell;
    }
    svg.append(cell);
  });
  const gem = svgEl('g',{class:'jw-stone',transform:'translate(401 193)','aria-label':'Loose turquoise'});
  gem.append(svgEl('circle',{r:46,fill:'transparent'}),svgEl('path',{d:petal,fill:'url(#jw-turq)',stroke:'#b2e1c8','stroke-width':2}),svgEl('path',{d:petal,fill:'url(#jw-vein)'}));
  svg.append(gem);
  return {svg, socket, gem};
}
export function mountAtelier(container,onComplete) {
  const {root,note,controls} = frame(container,'Goldsmith’s bench','Set the turquoise','Drag your turquoise into the outlined gold cell, or select the stone and then the cell.');
  const {svg, socket, gem} = renderFeather();
  root.insertBefore(svg,note);
  const select = button('Select turquoise','jw-action',choose);
  const place = button('Set in gold cell','jw-action',()=>{if(selected) finish();});
  const done = button('Inspect the original','jw-action jw-primary',()=>{if(!closed){closed=true;onComplete();}});
  done.hidden = true;
  place.disabled = true;
  controls.append(select,place,done);
  let selected=false, fitted=false, closed=false, drag=null;
  function choose(){
    if (fitted) return;
    selected=true; place.disabled=false; select.setAttribute('aria-pressed','true');
    svg.classList.add('jw-selected');
    note.textContent='The open gold cell follows the cut of the stone. Set the two edges together.';
  }
  function finish(){
    if(fitted)return;
    fitted=true; selected=false; gem.setAttribute('transform','translate(278 189)');
    svg.classList.add('jw-fitted'); place.hidden=true;select.hidden=true;done.hidden=false;
    note.textContent='The turquoise sits flush. These thin gold partitions hold separate pieces of cut stone in a technique called cloisonné.';
    done.focus({preventScroll:true});
  }
  function point(e) {
    const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());
  }
  socket.addEventListener('click',()=>{if(selected)finish();});
  gem.addEventListener('pointerdown',e=>{
    if(fitted||drag||e.button!==0)return;
    const p=point(e);drag={id:e.pointerId,dx:401-p.x,dy:193-p.y,x:e.clientX,y:e.clientY};
    gem.setPointerCapture(e.pointerId);choose();e.preventDefault();
  });
  gem.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const p=point(e);gem.setAttribute('transform','translate('+(p.x+drag.dx)+' '+(p.y+drag.dy)+')');
  });
  gem.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const p=point(e),d=drag;drag=null;
    if(Math.hypot(p.x+d.dx-278,p.y+d.dy-189)<38){finish();return;}
    gem.setAttribute('transform','translate(401 193)');
    if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>5)note.textContent='The stone has returned to the tray. Aim its center at the outlined cell, or use Set in gold cell.';
  });
  gem.addEventListener('pointercancel',()=>{drag=null;if(!fitted)gem.setAttribute('transform','translate(401 193)');});
}
const evidence = [
 ['Falcons','The paired falcons represent the sun god. Each grips a ring sign that expresses the reach of solar power.',24,34],
 ['Royal name','The central cartouche encloses the throne name of Senwosret II. The pectoral belonged to Princess Sithathoryunet.',50,32],
 ['Heh','Beneath the cartouche, the kneeling god Heh holds palm ribs. They evoke millions of years for the king.',50,68]
];
export function mountMuseum(container,onComplete) {
  const {root,note,controls}=frame(container,'The Met · Egyptian Art','Read the pectoral','Inspect each detail to record the evidence in your journal.');
  const exhibit=element('div','jw-exhibit');
  const img=element('img','jw-photo');
  img.alt='Front detail of Sithathoryunet’s pectoral, with two inlaid falcons facing the central royal name above the god Heh.';
  img.src=pectoralImage;
  const credit=element('div','jw-credit','The Metropolitan Museum of Art · 16.1.3a, b · Public domain');
  const fail=element('div','jw-fail','Photograph unavailable. The labeled details below can still be inspected.');
  fail.hidden=true;
  let retry=false;
  img.onerror=()=>{if(!retry){retry=true;img.src=commonsImage;}else{img.hidden=true;fail.hidden=false;}};
  exhibit.append(img,fail);
  const nav=element('div','jw-detail-list');
  const seen=new Set(),markers=[],labels=[];
  const title=element('strong','jw-detail-heading','Object study');
  const facts=element('span','','Found in 1914 at Lahun. Dynasty 12, about 1887–1878 BCE.');
  note.replaceChildren(title,facts);
  const done=button('Record evidence · 0/3','jw-action jw-primary',()=>{if(seen.size===3&&!done.disabled){done.disabled=true;onComplete([...seen].map(i=>evidence[i][0]));}});
  done.disabled=true;
  function inspect(i){
    seen.add(i);
    title.textContent=evidence[i][0];facts.textContent=evidence[i][1];
    for (let j=0;j<markers.length;j++) {
      for(const b of [labels[j],markers[j]]){
        b.setAttribute('aria-pressed',String(j===i));b.classList.toggle('jw-seen',seen.has(j));
      }
    }
    done.disabled=seen.size!==3;done.textContent=seen.size===3?'Record evidence':'Record evidence · '+seen.size+'/3';
  }
  evidence.forEach(([name,,x,y],i)=>{
    const marker=button(String(i+1),'jw-marker',()=>inspect(i));
    marker.setAttribute('aria-label','Inspect '+name);
    marker.style.left=x+'%';marker.style.top=y+'%';exhibit.append(marker);markers.push(marker);
    const label=button((i+1)+' · '+name,'jw-action',()=>inspect(i));nav.append(label);labels.push(label);
  });
  const link=element('a','jw-source','Museum record');link.href=museumURL;link.target='_blank';link.rel='noopener';
  root.insertBefore(exhibit,note);root.insertBefore(credit,note);root.insertBefore(nav,note);
  controls.append(done,link);
}

