// A loan can be studied directly at the museum. Expedition notebooks remain separate.
import {ids,eras} from './stories.js?v=final1';
import {mountTreasure} from './treasures.js?v=final1';
const evidence={
 wah:['Glazed tubes','Linen ties'],royal:['Royal cartouche','Kneeling Heh'],
 heart:['Gold harness','Engraved appeal'],flowers:['Lotus petals','Stringing loops']
};
const questions=['Who was this jewel meant to protect?','How did makers turn fragile materials into wearable objects?','What could jewelry preserve after a life or a celebration?','My own question'];
const node=(tag,value='',cls='')=>{const e=document.createElement(tag);e.textContent=value;e.className=cls;return e};
const button=(label,act,cls='')=>{const b=node('button',label,cls);b.onclick=act;return b};
const image=(id,pin)=>{const im=new Image();im.src='assets/treasures/'+id+(id==='heart'&&pin==='b'?'-back':'')+'.webp';im.alt=eras[id].object;return im};
export function mountExhibition(root,data,save,returnToGame){
 data.exhibit??={question:questions[0],custom:'',objects:[],pins:{},label:'',shown:false};
 const model=data.exhibit;let cleanup=null;
 function clear(){cleanup?.();cleanup=null;root.replaceChildren()}
 function row(...items){const el=node('div','','tools');el.append(...items);return el}
 function change(){model.shown=false;save()}
 function choose(id){
   if(model.objects.includes(id)){model.objects=model.objects.filter(k=>k!==id);change();edit();return}
   clear();root.append(node('h3',eras[id].object));const box=node('div');root.append(box);
   let pin=model.pins[id];const take=button('Pin this detail',()=>{model.pins[id]=pin;model.objects.push(id);change();edit()},'gold');take.disabled=!pin;
   cleanup=mountTreasure(box,id,code=>{pin=code;take.disabled=false});
   root.append(row(take,button('Back to exhibition',edit)))
 }
 function edit(){
   clear();root.append(node('p','Choose a question, examine two objects, then write the label visitors will read.'));
   const prompt=node('label','Exhibition question'),select=node('select');
   questions.forEach(q=>{const o=node('option',q);o.value=q;o.selected=model.question===q;select.append(o)});prompt.append(select);root.append(prompt);
   select.onchange=()=>{model.question=select.value;change();edit()};
   if(model.question===questions[3]){const custom=node('input');custom.setAttribute('aria-label','Your exhibition question');custom.value=model.custom;custom.maxLength=180;custom.placeholder='Write your question';custom.oninput=()=>{model.custom=custom.value;change();ready()};root.append(custom)}
   const rack=node('div','','xrack');
   ids.forEach(id=>{const chosen=model.objects.includes(id),b=button('',()=>choose(id),'xobject');b.disabled=!chosen&&model.objects.length>=2;
     b.setAttribute('aria-pressed',String(chosen));b.setAttribute('aria-label',(chosen?'Remove ':'Examine ')+eras[id].object);b.append(image(id,model.pins[id]),node('strong',eras[id].object),node('small',chosen?'Pinned · '+evidence[id][model.pins[id]==='b'?1:0]:data.books[id].steps===4?'From your journey':'Museum loan'));rack.append(b)});
   root.append(rack);const label=node('label','Your gallery label'),input=node('textarea');input.placeholder='Connect one visible detail from each object to your question.';input.value=model.label;input.maxLength=1600;label.append(input);root.append(label);
   const show=button('Open my exhibition',()=>{model.shown=true;save();view()},'gold');const status=node('small');
   function ready(){show.disabled=model.objects.length!==2||!model.label.trim()||model.question===questions[3]&&!model.custom.trim();status.textContent=model.objects.length+' / 2 objects pinned'}
   input.oninput=()=>{model.label=input.value;change();ready()};ready();root.append(row(show,status,button('Return to journey',returnToGame)))
 }
 function view(){
   clear();const gallery=node('section','','visitorGallery');
   gallery.append(node('p','STUDENT EXHIBITION','over'),node('h2',model.question===questions[3]?model.custom:model.question));
   const pair=node('div','','displayPair');for(const id of model.objects){const caseEl=node('figure');caseEl.append(image(id,model.pins[id]),node('h3',eras[id].object),node('p','c. '+eras[id].year+' BCE · '+evidence[id][model.pins[id]==='b'?1:0]));const link=node('a','Museum record');link.href='https://www.metmuseum.org/art/collection/search/'+eras[id].met;link.target='_blank';link.rel='noopener';caseEl.append(link);pair.append(caseEl)}
   gallery.append(pair,node('blockquote',model.label));
   root.append(gallery,row(button('Edit my exhibition',edit),button('Print or save PDF',()=>window.print()),button('Return to journey',returnToGame,'gold')))
 }
 if(model.shown)view();else edit();return ()=>cleanup?.()
}
