import {ambience,accent} from './sound.js';
const $=s=>document.getElementById(s);
const key='jewel.nileworkshops.v1';
let saved;try{saved=JSON.parse(localStorage.getItem(key)||'null')}catch{}
const init=()=>({v:1,step:0,repair:false,labels:{},clues:[],published:false,voice:false});
let state=saved?.v===1&&Number.isInteger(saved.step)&&saved.step>=0&&saved.step<=12?{...init(),...saved}:init();
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
const places={worker:'Bead house',merchant:'Stone market',goldsmith:'Goldsmith’s court',harbor:'River landing',potter:'Mold workshop',garden:'Garden pavilion',bead:'Bead mat',stone:'Turquoise tray',mold:'Kiln yard'};
const names={worker:'Iset · Bead worker',merchant:'Hori · Stone merchant',goldsmith:'Baki · Goldsmith',harbor:'Neby · Boat keeper',potter:'Tia · Faience maker',garden:'Mery · Garden steward'};
const tasks=[
 ['worker','Meet the bead worker','Find Iset under the awning and ask about her unfinished strand.'],
 ['bead','Recover the blue bead','Pick up the loose bead by the work mat. Examine its broken edge.'],
 ['worker','String a bracelet','Bring the bead to Iset’s bench and make a wearable practice strand.'],
 ['goldsmith','Take the royal commission','Ask Baki why an inlaid falcon needs two different blue materials.'],
 ['merchant','Inspect the merchant’s stock','Hori has a stone blank for the feather. Find out which one.'],
 ['stone','Lift the turquoise blank','Collect the piece set apart on the merchant’s tray.'],
 ['goldsmith','Fit the royal feather','Shape and seat your turquoise in a practice gold partition.'],
 ['harbor','Board the riverboat','Visit the landing for a river passage and the next chapter.'],
 ['potter','Find the faience maker','Meet Tia in Amarna and inspect how she repeats a flower shape.'],
 ['mold','Collect the floral mold','Pick up the mold by the kiln yard and examine its hollow impression.'],
 ['potter','Make a floral collar','Press repeated floral elements, attach loops and assemble the collar.'],
 ['garden','Deliver the floral collar','Bring the finished piece to the garden pavilion.'],
 ['garden','Curate your exhibition','Compare your three commissions and write a label using visible evidence.']
];
const items=()=>[...(state.step>=3?['bracelet']:[]),...(state.step>=7?['inlay']:[]),...(state.step>=11?['collar']:[])];
const era=()=>state.step>=8?'amarna':'lahun';
let world,craft,gallery,entered=false,near=null,routing=null,busy=false,loading=false,timer;
const shade=$('shade'),sheet=$('sheet');
function toast(t){$('arrival').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('arrival').textContent='',3300)}
function modal(){busy=true;world?.setActive(false);shade.hidden=false;sheet.replaceChildren();sheet.scrollTop=0;sheet.focus({preventScroll:true})}
function close(){window.speechSynthesis?.cancel();shade.hidden=true;busy=false;if(entered){world.setActive(true);refresh()}}
function button(text,fn,primary=false){let b=document.createElement('button');b.textContent=text;if(primary)b.className='primary';b.onclick=fn;return b}
function text(tag,content,cls){const x=document.createElement(tag);x.textContent=content;if(cls)x.className=cls;return x}
function panel(label,title,body,choices){modal();sheet.append(text('div',label,'kicker'),text('h2',title),text('p',body,'words'));const row=document.createElement('div');row.className='choices';choices.forEach(([l,f],i)=>row.append(button(l,f,i===0)));sheet.append(row)}
function clue(t){if(!state.clues.includes(t)){state.clues.push(t);save()}}
function speech(t){if(state.voice&&window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(t))}}
function dialogue(id,title,body,next,label='Continue'){panel(names[id]+'  /  Reconstructed dialogue',title,body,[[label,next],['Leave conversation',close]]);speech(body)}
function advance(){state.step=Math.min(12,state.step+1);routing=null;save();world.setTarget(tasks[state.step][0]);close();refresh()}
function noteReturn(title,body,record){accent('lift');panel('FIELD OBSERVATION',title,body,[['Record observation',()=>{clue(record);advance()}],['Examine later',close]])}
async function work(kind){modal();sheet.append(text('p','Opening the bench…'));try{craft??=(await import('./craft.js')).mountCraft}catch{panel('WORKSHOP','The bench could not open','Try loading the workshop again.',[['Retry',()=>work(kind)],['Return',close]]);return}sheet.replaceChildren();craft(sheet,kind,()=>{accent('complete');if(kind==='repair'){state.repair=true;clue('A repaired strand hangs evenly when its bead spacing matches the intact row.');save();close();toast('Side commission complete');return}clue({bracelet:'The bracelet’s spacing and thread tension determine how it sits on the wrist.',inlay:'Cut pieces fit within separate gold partitions in cloisonné work.',collar:'Repeating flower shapes can be formed in a mold. Added loops allow them to be strung.'}[kind]);advance();if(kind==='inlay')revealPectoral();else toast('Commission added to your satchel')},close)}
function revealPectoral(){
 const entries=[['The falcons','Your practice feather is one cell in a larger bird. The two falcons face inward toward the king’s throne name.'],['The royal name','The jewel was found among Princess Sithathoryunet’s belongings, but the cartouche names King Senwosret II. The wearer and the person named on the jewel are different.'],['The figure below','Below the cartouche, Heh holds palm ribs. This figure expresses immense spans of time for the king.']];
 panel('LAHUN  /  THE FINISHED DESIGN','Read the whole jewel',entries[0][1],[['Return to the landing route',close]]);
 const pic=document.createElement('img');pic.className='revealPhoto';pic.src='../game/assets/artifact/pectoral.webp';pic.alt='Paired falcons flanking the cartouche, above the figure of Heh';sheet.insertBefore(pic,sheet.querySelector('.words'));const row=text('div','','choices');for(const [l,t] of entries)row.append(button(l,()=>{sheet.querySelector('.words').textContent=t;clue(t)}));sheet.insertBefore(row,sheet.querySelector('.words'))
}
function exhibition(){modal();gallery(sheet,items(),close,(kind,label)=>{state.labels[kind]=label;state.published=items().length===3&&items().every(k=>state.labels[k]);save();refresh()},state.labels)}
function optional(id){if(id==='worker'&&state.step>=3&&!state.repair){panel('SIDE COMMISSION · BEAD HOUSE','A broken strand','One row has slipped. Iset shows you its intact partner. Match the spacing and test the hang before returning it.',[['Repair the strand',()=>work('repair')],['Later',close]]);return}
 const lore={worker:['A strand for a wrist','Look at the threads as well as the beads. The surviving faience bracelets of Wah were found in his burial at Thebes. Our Lahun bracelet is a workshop reconstruction.'],merchant:['Two kinds of blue','A bright blue surface can belong to glazed faience. A cut turquoise blank is stone. A polished face alone can hide that distinction.'],goldsmith:['Whose name is it?','The princess owned the pectoral, yet the cartouche bears Senwosret II’s throne name. The falcons and signs for life direct the design toward the king.'],harbor:['A cargo without a biography','The pectoral preserves the stones themselves. Its museum record cannot tell us who carried this particular piece to a workshop.'],potter:['The hole is half the design','Notice the back of the flower. An element can look complete from the front and still need a loop before anyone can wear it.'],garden:['Fresh flowers and fired ones','A faience collar can preserve the appearance of a floral garland long after fresh blossoms would fade.']};
 const entry=lore[id];if(entry){dialogue(id,entry[0],entry[1],()=>{clue(entry[1]);close()},'Remember this detail')}else toast('This station is used during its commission.')}
async function voyage(){panel('RIVER PASSAGE','From Lahun to Amarna','The crossing ends your Middle Kingdom apprenticeship. The next chapter opens centuries later with a different artisan in Dynasty XVIII.',[['Begin passage',async()=>{close();busy=true;$('mission').hidden=true;$('map').disabled=$('bag').disabled=true;try{await world.voyage();world.setEra('amarna');advance();toast('Amarna · New Kingdom')}catch(e){busy=false;toast('The river passage was interrupted. Board again.')}finally{$('mission').hidden=false;$('map').disabled=$('bag').disabled=false}}],['Stay in Lahun',close]])}
function interact(id){if(busy||!entered||!id)return;routing=null;if(id!==tasks[state.step][0])return optional(id);
 switch(state.step){
 case 0:dialogue(id,'A bead in the dust','See the blue bead beside my mat? Bring it into the light. Look closely at its edge before you decide what it is.',advance,'Look for the bead');break;
 case 1:noteReturn('Inspect the broken edge','The surface is glossy blue. Inside, the bead is pale and granular. This is a glazed faience bead. Slip it into your satchel and take it to the bench.','The broken glazed bead has a pale interior. Blue color alone cannot identify turquoise.');break;
 case 2:work('bracelet');break;
 case 3:dialogue(id,'A feather for a king’s name','One feather is still open. My gold strips define its shape, but I need a blue-green stone to fill the cell. Hori keeps a cut blank in the market.',advance,'Accept the commission');break;
 case 4:dialogue(id,'Read the tray','Your bracelet bead was glazed. This blank is turquoise, a blue-green stone. Turn toward the low tray and take the piece for the goldsmith.',advance,'Inspect the tray');break;
 case 5:noteReturn('The turquoise blank','Lift the blue-green blank. It must be shaped to the small feather cell before it can sit flush with the gold.','Turquoise is one of several stones in Sithathoryunet’s pectoral.');break;
 case 6:work('inlay');break;
 case 7:voyage();break;
 case 8:dialogue(id,'A flower that repeats','The garden wants rows of flowers. Look at their matching edges. Carry my floral mold from the kiln yard and I will show you how the repeated forms are made.',advance,'Find the mold');break;
 case 9:noteReturn('The flower in reverse','Run a finger across the hollow. Pressing material into this negative shape produces a raised flower. The stringing loops still have to be added.','Excavated Amarna floral elements preserve evidence of molding and added stringing loops.');break;
 case 10:work('collar');break;
 case 11:dialogue(id,'Flowers for the garden','From a distance the rows recall a garland. Close up, the repeated shapes and stringing loops reveal the hand of the maker. Put this commission beside the bracelet and pectoral study in your exhibition.',advance,'Deliver the collar');break;
 case 12:exhibition();break}}
function refresh(){if(!entered)return;$('localAction').hidden=!near||near===tasks[state.step][0]||!names[near];$('localAction').textContent=names[near]?'Talk to '+names[near].split(' · ')[0]:'';const [id,title,tip]=tasks[state.step];$('location').textContent=era()==='lahun'?'Lahun · Dynasty XII':'Amarna · Dynasty XVIII';$('chapter').textContent=state.step<3?'I  /  THE BEAD HOUSE':state.step<8?'II  /  THE ROYAL FEATHER':'III  /  FLOWERS OF AMARNA';$('task').textContent=state.published?'Exhibition complete':title;$('tip').textContent=tip;$('guide').textContent=state.step===12?'Open exhibition':near===id?'Interact · '+places[id]:routing===id?'Following route…':'Walk to '+places[id];for(const [station,n] of [['bead',2],['stone',6],['mold',10]])world?.setCollected(station,state.step>=n)}
function navigate(id){close();routing=id;world.travel(id);refresh()}
$('localAction').onclick=()=>interact(near);
$('guide').onclick=()=>{const id=tasks[state.step][0];if(state.step===12)return exhibition();if(near===id)return interact(id);navigate(id)};
function map(){const lahun=era()==='lahun';const list=lahun?[['harbor',75,12],['merchant',74,43],['goldsmith',23,68],['worker',24,86]]:[['harbor',74,12],['potter',74,52],['garden',24,79]];
 panel('DISTRICT MAP',lahun?'The Lahun river quarter':'The Amarna river quarter','Select a landmark to walk there. The river landing is at the top of this district plan.',[['Walk to current objective',()=>navigate(tasks[state.step][0])],['Close map',close]]);
 const plan=text('div','','district');plan.setAttribute('aria-label','Interactive district plan');plan.append(text('span','NILE','riverLabel'));
 list.forEach(([id,x,y])=>{const b=button(places[id],()=>navigate(id),id===tasks[state.step][0]);b.style.left=x+'%';b.style.top=y+'%';plan.append(b)});sheet.insertBefore(plan,sheet.querySelector('.choices'))}
$('map').onclick=map;
function satchel(){panel('APPRENTICE’S SATCHEL','Your collection',items().length+' of 3 commissions completed. '+(state.repair?'The broken strand has also been repaired.':''),[['Return to the quarter',close],['View exhibition',exhibition],['Settings',settings]]);const material=state.step===2?'Loose faience bead':state.step===6?'Turquoise blank':state.step===10?'Floral mold':null;if(material)sheet.append(text('p','Carrying · '+material,'entry'));state.clues.forEach(c=>sheet.append(text('p',c,'entry')))}
$('bag').onclick=satchel;
function settings(){panel('WORKSHOP SETTINGS','Play controls','Use WASD to walk and drag to turn the camera. On touch screens use the movement control and drag the open scene to look. The route button can guide you to each commission.',[['Back to satchel',satchel],['Workshop sound '+(state.sound?'on':'off'),async()=>{try{await ambience(!state.sound);state.sound=!state.sound;save();settings()}catch{toast('Audio unavailable on this browser')}}],['Dialogue voice '+(state.voice?'on':'off'),()=>{state.voice=!state.voice;save();settings()}],['Restart campaign',()=>panel('THIS DEVICE','Start a new apprenticeship?','This clears the three commissions, evidence and exhibition labels saved on this browser.',[['Keep my progress',satchel],['Start again',()=>{state=init();save();location.reload()}]])]])}
$('how').onclick=()=>panel('HOW TO PLAY','Walk, handle, make','Drag the scene to turn. Walk with WASD or the on-screen movement control. Choose a destination on the map or follow the current objective. At a station, use the contextual action. Each workshop has its own tools. Your commissions and exhibition labels are saved in this browser.',[['Return',close]]);
if(state.step||state.clues.length)$('enter').firstChild.textContent='Resume apprenticeship ';
$('enter').onclick=async()=>{if(loading)return;loading=true;if(state.sound)ambience(true).catch(()=>{});$('enter').disabled=true;$('loading').textContent='Opening the river quarter…';try{const [e,g]=await Promise.all([import('./explore.js'),import('./gallery.js')]);gallery=g.mountGallery;world=await e.createExplore($('world'),{onProgress:t=>$('loading').textContent=t,onNear:id=>{near=id;if(routing===id)routing=null;refresh()},onInteract:interact});world.setEra(era());world.setTarget(tasks[state.step][0]);entered=true;$('cover').hidden=true;$('play').hidden=false;close();refresh();}catch(e){console.error(e);$('loading').textContent='The workshop could not open. '+e.message;$('enter').disabled=false;$('enter').firstChild.textContent='Retry loading ';loading=false}};
const specimens={bracelet:['assets/bracelet.webp','Faience bracelet of Wah from Thebes'],inlay:['../game/assets/artifact/pectoral.webp','Pectoral from the jewelry of Sithathoryunet'],collar:['assets/collar.webp','Broad collar with repeating floral elements']};
document.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>{const [url,alt]=specimens[b.dataset.photo];$('heroImg').src=url;$('heroImg').alt=alt;$('heroImg').classList.toggle('is-study',b.dataset.photo!=='inlay');document.querySelectorAll('[data-photo]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)))});
