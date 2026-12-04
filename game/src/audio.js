import { sites } from './world.js';

export function buildHydrophone() {
  let ac, master, engine, engineVoice, enabled=true, nextPhrase=0;
  function arm() {
    if(!ac) {
      const Audio=window.AudioContext || window.webkitAudioContext;
      if(!Audio)return;
      ac=new Audio();
      master=ac.createGain(); master.gain.value=enabled?.39:0; master.connect(ac.destination);
      engine=ac.createGain();engine.gain.value=0;engine.connect(master);
      const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=195;filter.Q.value=.55;
      engineVoice=ac.createOscillator();engineVoice.type='sawtooth';engineVoice.frequency.value=47;
      engineVoice.connect(filter);filter.connect(engine);engineVoice.start();
    }
    if(ac.state==='suspended')ac.resume().catch(()=>{});
  }
  function tone(frequency, at, length, amplitude=.14, type='sine', bend=1) {
    if(!ac || !enabled)return;
    const carrier=ac.createOscillator(),gain=ac.createGain();
    carrier.type=type;carrier.frequency.setValueAtTime(frequency,at);
    carrier.frequency.exponentialRampToValueAtTime(frequency*bend,at+length);
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(amplitude,at+Math.min(.038,length*.24));
    gain.gain.exponentialRampToValueAtTime(.0001,at+length);
    carrier.connect(gain);gain.connect(master);carrier.start(at);carrier.stop(at+length+.02);
    carrier.onended=()=>{carrier.disconnect();gain.disconnect();};
  }
  function chime(hz,at,length=.78,vol=.16) {
    tone(hz,at,length,vol);tone(hz*2.004,at+.018,length*.73,vol*.32);
    tone(hz*2.99,at+.022,length*.48,vol*.19);
  }
  function listen(s) {
    if(!ac || !enabled)return;
    const notes=[...s.voices].sort((a,b)=>a-b).map(id=>sites[id].hz);
    const at=ac.currentTime+.03;
    notes.forEach((f,i)=>{chime(f,at+i*.26,1.8,.19);tone(f/2,at+notes.length*.26,2,.043);});
  }
  function play(event,s) {
    if(!ac||!enabled)return;
    const t=ac.currentTime+.01, f=sites[event.id]?.hz||196;
    if(event.type==='launch'){[98,147,196].forEach((n,i)=>chime(n,t+i*.16,1.3,.13));nextPhrase=s.elapsed+5;}
    if(event.type==='plot')tone(560,t,.075,.06,'triangle',.75);
    if(event.type==='scan'){tone(96,t,.85,.18,'sine',2.7);tone(585,t+.09,.75,.07,'sine',.70);}
    if(event.type==='echo') {chime(f*2,t,.54);chime(f*1.5,t+.17,1.1,.12);}
    if(event.type==='voice'){[1,1.5,2,2.5].forEach((ratio,i)=>chime(f*ratio,t+i*.12,1.25,.13));}
    if(event.type==='refuel')tone(104,t,.38,.09,'triangle',2);
    if(event.type==='chorus')listen(s);
    if(event.type==='lost'){chime(123,t,1.5,.15);chime(82,t+.4,2,.16);}
  }
  function update(s) {
    for(const event of s.events.splice(0))play(event,s);
    if(!ac)return;
    const flying=s.mode==='flight'&&!s.overlay;
    engine.gain.setTargetAtTime(flying?s.ship.power*.044:0,ac.currentTime,.14);
    engineVoice.frequency.setTargetAtTime(44+s.ship.power*18,ac.currentTime,.20);
    if(flying&&s.elapsed>=nextPhrase){
      const sequence=[0,1,3,2,4,1,5,3],beat=Math.floor(s.elapsed/5.7);
      const catalog=[98,...[...s.voices].sort((a,b)=>a-b).map(id=>sites[id].hz/2)];
      const n=catalog[sequence[beat%sequence.length]%catalog.length];
      chime(n,ac.currentTime+.03,2.8,.045);chime(n*1.5,ac.currentTime+.83,2,.022);
      nextPhrase=s.elapsed+5.7;
    }
  }
  function toggle() {
    arm();enabled=!enabled;
    if(master)master.gain.setTargetAtTime(enabled?.39:0,ac.currentTime,.05);
    return enabled;
  }
  return {arm,toggle,listen,update,isOn:()=>enabled};
}
