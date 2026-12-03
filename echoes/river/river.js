import {eras,ids,connections} from './stories.js?v=final1';
import {bench} from './bench.js?v=final1';
import {mountTreasure} from './treasures.js?v=final1';
import {mountExhibition} from './exhibition.js?v=final1';
import {enablePerformance,voice,foley} from './performance.js?v=final1';
import {repair,displayCollar} from './repair.js?v=final1';
import {reveal} from './reveal.js?v=final1';
import {accent,ambience} from '../campaign/sound.js';
const $=id=>document.getElementById(id), key='jewel.river.1';
const empty=()=>({steps:0,details:[],piece:'',label:'',theory:''});
let data={kind:'wah',books:{},links:{},audio:false};
try{const s=JSON.parse(localStorage.getItem(key));if(s&&ids.includes(s.kind)&&s.books&&s.links)data={...data,...s}}catch{}
for(const id of ids)data.books[id]={...empty(),...data.books[id]};
let kind=data.kind,world=null,near=null,dispose=null,loading=false,sceneBusy=false;
const book=()=>data.books[kind],era=()=>eras[kind],save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{}};
function elem(tag,value='',cls=''){const a=document.createElement(tag);a.textContent=value;if(cls)a.className=cls;return a}
function btn(label,fn,cls=''){const b=elem('button',label,cls);b.onclick=fn;return b}
function actions(...pairs){const row=elem('div','','tools');for(const [label,fn,primary] of pairs)row.append(btn(label,fn,primary?'gold':''));return row}
function photo(src,alt,cls){const i=new Image();i.src=src;i.alt=alt;i.className=cls;return i}
function close(){window.speechSynthesis?.cancel();dispose?.();dispose=null;$('veil').hidden=true;sceneBusy=false;world?.setActive(true);update()}
function panel(over,title){
 window.speechSynthesis?.cancel();dispose?.();dispose=null;sceneBusy=true;world?.setActive(false);$('veil').hidden=false;const c=$('content');c.replaceChildren(elem('div',over,'over'),elem('h2',title));$('sheet').scrollTop=0;$('sheet').focus();return c
}
$('exit').onclick=close;addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('veil').hidden)close()});
function eraCard(id,fn){const e=eras[id],b=btn('',fn,'eraCard');b.append(photo('assets/treasures/'+id+'.webp',e.object,''));const t=elem('span');t.append(elem('small','c. '+e.year+' BCE'),elem('b',e.city));b.append(t);return b}
function guide(){const c=panel('FIELD GUIDE','Travel as an apprentice');c.append(elem('p','Choose any stop on the timeline. Walk with WASD or the thumbstick, drag the camera to look, or tap open ground. The gold route button walks you to the current landmark. Speak with a maker, collect materials, make a practice jewel and examine the surviving object.'),
 elem('p','Your journal records what you saw, the interpretation you write and the pieces you connect across time. Progress stays in this browser.'),
 elem('p','The towns, artisans, dialogues, cinematic illustrations and practice pieces are reconstructions. Historical findings are linked to individual museum records. Object studies use museum photography with modeled depth.'),
 actions([data.audio?'Mute workshop audio':'Enable workshop audio',async()=>{try{data.audio=!data.audio;await ambience(data.audio);enablePerformance(data.audio);save();guide()}catch{data.audio=false;save();guide()}}],['Curate an exhibition',gallery],['Return',close,true]));
 const a=elem('a','Asset credits');a.href='credits.html';a.target='_blank';a.rel='noopener';c.append(a)}
$('about').onclick=guide;
function objective(){return ['maker','find','maker','witness',null][book().steps]||null}
function name(id){return {maker:era().maker,find:era().find,witness:era().witness}[id]}
function update(d=0,routing=false){if(!world)return;const step=book().steps,id=objective();
 $('goal').textContent=[ 'Meet '+era().maker,'Collect '+era().find.toLowerCase(),era().craft,'Examine the original','Case recorded'][step];
 $('kicker').textContent=era().dynasty;$('place').textContent=era().city+' · c. '+era().year+' BCE';
 $('distance').textContent=id?name(id)+' · '+(d?d.toFixed(1)+' m':'Find the marked landmark'):'Compare your findings across time.';
 $('act').textContent=!id?'Open timeline':near===id?'Interact with '+name(id):routing?'Following route…':'Walk to '+name(id);
 $('other').hidden=!near||near===id;$('other').textContent=near?'Inspect '+name(near):'';$('pin').textContent=id?'◇ '+name(id):'';
}
function progress(step){book().steps=Math.max(book().steps,step);save();world?.setTarget(objective());world?.collect(book().steps>=2);world?.wear(ids.filter(id=>data.books[id].piece));close()}
function beginCase(id){if(loading)return;const e=eras[id],c=panel(e.dynasty+'   /   c. '+e.year+' BCE',e.title);
 c.append(photo('assets/maker-'+ids.indexOf(id)+'.webp',e.job+' in a fictional workshop reconstruction','portrait'),elem('p',e.premise,'quote'),elem('p',e.setting));
 const label=elem('label','Your first theory (optional)');const input=elem('textarea');input.placeholder='What do you think this jewel was for?';input.value=data.books[id].theory;label.append(input);c.append(label,actions(['Enter '+e.city,()=>{data.books[id].theory=input.value.trim().slice(0,1000);save();enter(id)},true]));}
async function enter(id){
 if(loading)return;loading=true;const previous=kind;if(data.audio){enablePerformance(true);ambience(true).catch(()=>{})}
 try{
 const c=panel(eras[id].city,'Crossing the river');c.append(elem('p','Preparing the district, workshop and townspeople…'));$('exit').hidden=true;
 world?.dispose();world=null;near=null;kind=id;const {openWorld}=await import('./walk.js?v=final1');
 world=await openWorld($('world'),kind,{interact,life(text){$('caption').textContent=text},sound(type,pan,gain){foley(type,pan,1/Math.max(.04,gain||.04))},update(n,d,r){near=n;update(d,r)}});
 data.kind=kind;$('caption').textContent='';save();if(kind==='flowers'&&book().piece)world.showPiece(book().piece);world.setTarget(objective());world.collect(book().steps>=2);world.wear(ids.filter(id=>data.books[id].piece));
 $('home').hidden=true;$('hud').hidden=false;close();
 }catch(e){console.error(e);kind=previous;$('home').hidden=false;$('hud').hidden=true;const c=panel('RIVER PASSAGE','The district could not load');c.append(elem('p',e.message),actions(['Retry',()=>enter(id),true],['Return',close]))}
 finally{loading=false;$('exit').hidden=false}
}
function maker(){
 const e=era(),c=panel(e.city+'  /  '+e.job,e.maker);c.append(photo('assets/maker-'+ids.indexOf(kind)+'.webp',e.job,'portrait'));const line=elem('p',e.line,'quote');c.append(line);voice(e.line,'maker',kind);
 const opts=actions(...e.replies.map(([q,a])=>[q,()=>{line.textContent=a;voice(a,'maker',kind)}]));
 c.append(opts,actions([book().steps===0?'Accept commission':'Return to the district',()=>book().steps===0?progress(1):close(),true]))
}
function gallery(){const c=panel('THE CURATOR’S ROOM','Your exhibition');const room=elem('section');c.append(room);dispose=mountExhibition(room,data,save,close)}
$('museum').onclick=gallery;
$('observe').onclick=()=>world?.watch();
function finishedPiece(detail){
 book().piece=detail;progress(3);presentation()
}
function presentation(){
 const next=panel('COMMISSION COMPLETE',era().object);
 if(kind==='royal'){dispose=reveal(next,{inspect:study,leave:()=>{close();world.go('witness')},speak:t=>voice(t,'witness',kind),sound:foley});return}
 if(kind==='flowers'){displayCollar(next,book().piece);world.showPiece(book().piece)}else next.append(photo('assets/treasures/'+kind+'.webp',era().object,'studyImg'));
 next.append(elem('p',era().dramatic,'quote'),actions(['See it in the district',()=>{close();world.watch()},true],['Find '+era().witness,()=>{close();world.go('witness')}]));
 voice(era().dramatic,'witness',kind)
}
function repairStrand(){
 const c=panel('AMARNA  /  GARDEN COMMISSION','A strand at the feast');
 repair(c,{learned:!!data.books.wah.piece,knownDesign:book().piece,goThebes:()=>beginCase('wah'),finish:detail=>{book().repaired=true;book().piece=detail;save();presentation()}})
}
function getMaterial(){const c=panel('MATERIAL STUDY',era().find);c.append(elem('p',era().obtain,'quote'),actions(['Place in satchel',()=>{accent('lift');progress(2)},true]))}
function workshop(){const c=panel(era().city+'  /  Practice reconstruction',era().craft);c.append(elem('p',era().brief));bench(c,kind,detail=>{if(kind==='flowers'){book().piece=detail;progress(3);repairStrand()}else finishedPiece(detail)},foley)}

function study(){
 const e=era(),b=book(),c=panel(e.station+'  /  '+e.witness,e.title);
 const box=elem('div');c.append(box);const finish=btn(b.steps>=4?'Read your field note':'Interpret the object',interpret,'gold');finish.disabled=b.details.length<2;
 dispose=mountTreasure(box,kind,id=>{if(!b.details.includes(id)){b.details.push(id);save()}finish.disabled=b.details.length<2});c.append(finish)
}
function interpret(){const b=book(),e=era(),c=panel('MUSEUM FIELD NOTES',e.object);c.append(elem('p',e.evidence,'quote'),elem('p',e.uncertainty));
 if(b.theory)c.append(elem('p','Your opening theory: '+b.theory));
 const label=elem('label',e.question),input=elem('textarea');input.value=b.label;input.placeholder='Use a detail you examined to explain your interpretation.';label.append(input);c.append(label,actions(['Record in field journal',()=>{b.label=input.value.trim().slice(0,1500);progress(4);timeline()},true]));
 const a=elem('a','View the museum record');a.href='https://www.metmuseum.org/art/collection/search/'+e.met;a.target='_blank';a.rel='noopener';c.append(a)
}
function interact(id){if(sceneBusy||!world)return;
 if(id==='maker'){if(book().steps===2)workshop();else if(book().piece&&kind==='flowers')repairStrand();else if(book().piece&&kind==='royal')presentation();else maker()}
 if(id==='find'){if(book().steps===1)getMaterial();else{const c=panel('MATERIAL TRAY',era().material);c.append(elem('p',book().steps===0?'The maker can show you which materials belong to this commission.':era().obtain),actions(['Return',close,true]))}}
 if(id==='witness'){if(kind==='flowers'&&book().steps===3&&!book().repaired)repairStrand();else if(book().steps>=3)study();else{const c=panel(era().station,era().witness);c.append(elem('p',era().dramatic,'quote'),actions(['Return',close,true]))}}}
function activate(){const id=objective();if(!id)return timeline();if(near===id)return interact(id);world.go(id)}
$('act').onclick=activate;$('pin').onclick=activate;$('other').onclick=()=>interact(near);
function timeline(){const c=panel('THE RIVER OF TIME','Choose a chapter');const list=elem('div','','journeyList');
 ids.forEach(id=>list.append(eraCard(id,()=>beginCase(id))));c.append(list,elem('p','The first two objects belong to Dynasty XII. About four centuries separate the Lahun pectoral and Hatnefer’s scarab. The floral collar follows in the same dynasty as the scarab.'),
 actions(['Curate an exhibition',gallery,true],['Compare objects',journal],['Field guide',guide],['Return',close]))}
function journal(){const c=panel('FIELD JOURNAL','Connect two lives');const done=ids.filter(id=>data.books[id].steps>=4);
 c.append(elem('p',done.length+' of 4 cases recorded. Choose two completed objects to investigate a link between them.'));
 const select=[],row=elem('div','','tools'),report=elem('div');c.append(row,report);
 function exhibit(a,b){const code=ids.filter(i=>i===a||i===b).join('-'),[title,fact]=connections[code];report.replaceChildren();
 const images=elem('div','','pair');[a,b].forEach(i=>images.append(photo('assets/treasures/'+i+'.webp',eras[i].object,'')));
 report.append(images,elem('h3',title),elem('p',fact));
 const lab=elem('label','What changed across these two objects? What stayed familiar?');const input=elem('textarea');input.value=data.links[code]||'';lab.append(input);report.append(lab,actions(['Save comparison',()=>{data.links[code]=input.value.trim().slice(0,1800)||fact;save();journal()},true]))}
 done.forEach(i=>{const b=btn(eras[i].object,()=>{if(select.length===2){select.splice(0);row.querySelectorAll('button').forEach(x=>x.classList.remove('gold'))}if(select.includes(i))return;select.push(i);b.classList.add('gold');if(select.length===2)exhibit(...select)});row.append(b)});
 for(const id of ids){const b=data.books[id];if(!b.piece)continue;c.append(elem('h3',eras[id].object,'rule'),elem('p',b.piece));if(b.label)c.append(elem('p',b.label))}
 for(const [pair,note] of Object.entries(data.links)){c.append(elem('h3',connections[pair][0],'rule'),elem('p',note))}
 c.append(actions(['Curate an exhibition',gallery,true],['Explore timeline',timeline],['Return',close]))}
$('atlas').onclick=timeline;$('journal').onclick=journal;$('start').textContent=book().steps?'Resume journey':'Begin journey';$('start').onclick=()=>beginCase(kind);
ids.forEach(id=>$('destinations').append(eraCard(id,()=>beginCase(id))))
