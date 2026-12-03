// Original procedural foley. The distance and side of each performer shape what is heard.
let audio,master,on=false;
export function enablePerformance(v){
 on=v;if(!v){window.speechSynthesis?.cancel();return}
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(!master){master=audio.createGain();master.gain.value=.16;master.connect(audio.destination)}audio.resume().catch(()=>{})}catch{}
}
export function voice(line,character='maker',kind='wah'){
 if(!on||!window.speechSynthesis)return;
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(line);
 const voices=speechSynthesis.getVoices().filter(x=>x.lang.startsWith('en'));
 const ix=['wah','royal','heart','flowers'].indexOf(kind)+(character==='witness'?1:0);
 if(voices.length)u.voice=voices[ix%voices.length];u.rate=character==='witness'?.93:.89;u.pitch=[1.04,.87,.83,1.11][Math.max(0,ix%4)];speechSynthesis.speak(u)
}
export function foley(kind,pan=0,distance=1){
 if(!on||!audio||audio.state!=='running')return;const t=audio.currentTime;
 const amp=audio.createGain();
 const p=audio.createStereoPanner?audio.createStereoPanner():null;
 if(p){p.pan.value=Math.max(-1,Math.min(1,pan));amp.connect(p);p.connect(master)}else amp.connect(master);
 const vol=.42/Math.max(1,Math.min(20,distance)*.23),dur=kind==='stone'?.29:.19;
 amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(vol,t+.009);amp.gain.exponentialRampToValueAtTime(.0001,t+dur);
 let sound;
 if(kind==='stone'||kind==='linen'||kind==='rustle'){
  const b=audio.createBuffer(1,Math.ceil(audio.sampleRate*dur),audio.sampleRate),samples=b.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(.5+.5*Math.sin(i*.24));
  sound=audio.createBufferSource();sound.buffer=b;const filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=kind==='stone'?2300:680;sound.connect(filter);filter.connect(amp)
 }else{sound=audio.createOscillator();sound.frequency.setValueAtTime(({finish:880,metal:1060,bead:1380})[kind]||640,t);sound.frequency.exponentialRampToValueAtTime(kind==='metal'?760:420,t+dur);sound.connect(amp)}
 sound.start();sound.stop(t+dur);sound.onended=()=>{sound.disconnect();amp.disconnect();p?.disconnect()}
}
