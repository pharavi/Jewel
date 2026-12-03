// Museum photograph, with an explicitly reconstructed inlay exercise preceding it.
export function reveal(container,{inspect,leave,speak,sound}={}){
 const make=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
 const frame=make('div');frame.style.cssText='height:340px;overflow:hidden;background:#101714;border-radius:12px;position:relative';
 const photo=make('img');photo.src='assets/treasures/royal.webp';photo.alt='Pectoral of Sithathoryunet: two falcons face the central royal cartouche';photo.style.cssText='width:100%;height:100%;object-fit:contain;transform:scale(2.8);transform-origin:29% 52%';frame.append(photo);
 const text=make('p','Your practice feather belongs to a larger visual language. Pull back to see how the falcons frame the royal name.');text.setAttribute('aria-live','polite');
 const label=make('label','Pull back from the feather '),range=make('input');range.type='range';range.min=0;range.max=100;range.value=0;range.setAttribute('aria-label','Reveal the whole pectoral');label.append(range);
 const controls=make('div');controls.className='tools';const b=(name,fn)=>{const x=make('button',name);x.onclick=fn;controls.append(x);return x};
 function zoom(){photo.style.transform='scale('+(2.8-Number(range.value)*.018)+')';}
 range.oninput=zoom;
 b('Reveal the whole pectoral',()=>{range.value=100;zoom();text.textContent='Two falcons face the throne name of Senwosret II. This royal jewel expresses kingship as well as the identity of its wearer.';speak?.(text.textContent);sound?.('metal')});
 b('Follow the falcons',()=>{range.value=75;zoom();text.textContent='Look from either falcon toward the oval cartouche at the center. Their inward-facing arrangement directs attention to the king’s name.'});
 b('Examine the original',inspect);b('Return to the district',leave);
 container.append(frame,label,text,controls,make('small','The feather exercise is a reconstruction. The complete object shown is The Metropolitan Museum of Art, 16.1.3a, b; public-domain photograph.'));
 return ()=>{};
}
