// Original synthesized wind, water and workshop accents. Starts only by player choice.
let ctx,bus,wind,osc,timer;
export async function ambience(enabled){
 if(!enabled){clearInterval(timer);if(ctx)await ctx.suspend();return}
 if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=.11;bus.connect(ctx.destination);
  const b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=b.getChannelData(0);
  let last=0;for(let i=0;i<data.length;i++){last=.982*last+.045*(Math.random()*2-1);data[i]=last}
  wind=ctx.createBufferSource();wind.buffer=b;wind.loop=true;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=880;wind.connect(lp);lp.connect(bus);wind.start();
  osc=ctx.createOscillator();const depth=ctx.createGain();osc.frequency.value=.15;depth.gain.value=260;osc.connect(depth);depth.connect(lp.frequency);osc.start()}
 await ctx.resume();clearInterval(timer);timer=setInterval(()=>{if(!document.hidden)accent('tap')},3400)
}
export function accent(kind){if(!ctx||ctx.state!=='running')return;const t=ctx.currentTime,notes=kind==='complete'?[392,494,587]:kind==='lift'?[680,840]:[240+Math.random()*100];
 notes.forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),at=t+i*.12;o.type='sine';o.frequency.setValueAtTime(f,at);g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(kind==='tap'?.15:.45,at+.009);g.gain.exponentialRampToValueAtTime(.001,at+.43);o.connect(g);g.connect(bus);o.start(at);o.stop(at+.45)})}
