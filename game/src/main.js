import { openExpedition, advanceVoyage, castOff, plotCourse, dockAtSite, releasePanel, buyFuel, transmitChorus, flash } from './survey.js';
import { sites, surfaceGap } from './world.js';
import { chartRenderer, toSpace } from './render.js';
import { fitInstruments, fitDeck } from './instruments.js';
import { atlasPoint } from './navigation.js';
import { buildHydrophone } from './audio.js';
import { wireHelm } from './input.js';
import { replaySounding } from './replays.js';

const query=new URLSearchParams(location.search);
const seed=Number.parseInt(query.get('seed')??'1',10)||1;
const marker=query.get('shot');
let frozen=['start','play','discovery','complete'].includes(marker);
let voyage=openExpedition(seed);
const canvas=document.getElementById('space'),deck=document.getElementById('deck');
fitDeck();window.addEventListener('resize',fitDeck);
const chart=chartRenderer(canvas,seed),instruments=fitInstruments(chart.sprites),sound=buildHydrophone();
const controls=wireHelm(deck,canvas,act,chartClick,()=>voyage);

function closePanel() {
  const returnTo=voyage.overlay==='plate'&&voyage.plateReturn;
  releasePanel(voyage);
  if(returnTo){voyage.plateReturn=false;voyage.overlay='journal';}
}

function act(action,id) {
  const s=voyage;
  frozen=false;
  if(action!=='audio')sound.arm();
  if(action==='audio'){sound.toggle();}
  else if(action==='restart' && (s.mode==='complete'||s.mode==='lost'||s.overlay==='pause')) {
    voyage=openExpedition(seed);controls.clear();castOff(voyage);
  } else if(action==='listen'){sound.listen(s);}
  else if(action==='launch'){castOff(s);}
  else if(action==='close'){closePanel();}
  else if(action==='back'||action==='pause') {
    if(s.overlay)closePanel();
    else if(s.mode==='flight'){s.overlay='pause';controls.clear();}
  } else if(action==='help') {
    if(s.overlay==='help')closePanel();else {s.overlay='help';controls.clear();}
  } else if(action==='chart'||action==='journal') {
    if(s.mode==='complete'||s.mode==='lost')return;
    const panel=action==='chart'?'atlas':'journal';
    if(s.overlay===panel)closePanel();
    else {s.overlay=panel;s.chartFocus=s.target;s.plateReturn=false;controls.clear();}
  } else if(action==='focus'||action==='cycle') {
    if(s.overlay!=='atlas')return;
    s.chartFocus=action==='focus'?id:(s.chartFocus+id+sites.length)%sites.length;s.revision++;
  } else if(action==='plot'||(action==='confirm'&&s.overlay==='atlas')) {
    if(s.overlay!=='atlas')return;
    if(s.mode==='title')castOff(s);plotCourse(s,s.chartFocus);
  } else if(action==='inspect' && s.voices.has(id)) {
    s.currentPlate=id;s.plateReturn=true;s.overlay='plate';
  } else if(action==='refuel'){buyFuel(s);}
  else if(action==='transmit'){transmitChorus(s);}
  else if(action==='dock'||action==='confirm') {
    if(s.overlay){closePanel();}
    else if(s.mode==='title')castOff(s);
    else if(s.mode==='flight')dockAtSite(s);
  }
  renderNow();
}

function chartClick(x,y) {
  const s=voyage;
  if(s.overlay||s.mode==='complete'||s.mode==='lost')return;
  const p=toSpace(s,x,y);
  const chosen=sites.find(site=>{
    if(surfaceGap(p,site)<19)return true;
    if(site.ring===undefined)return false;
    const dx=p.x-site.x,dy=p.y-site.y,cs=Math.cos(site.ring),sn=Math.sin(site.ring);
    return ((dx*cs+dy*sn)/(site.r*2.13))**2+((-dx*sn+dy*cs)/(site.r*.58))**2<1;
  });
  if(chosen){frozen=false;sound.arm();if(s.mode==='title')castOff(s);plotCourse(s,chosen.id);}
  else if(s.mode==='flight'){
    frozen=false;sound.arm();s.pulse={x:s.ship.x,y:s.ship.y,t:s.elapsed};
    flash(s,'Open water','Click a named world, or press M to plot a distant course.');
  }
  renderNow();
}

document.getElementById('atlas-map').addEventListener('click',event=>{
  const box=event.currentTarget.getBoundingClientRect(),x=(event.clientX-box.left)*620/box.width,y=(event.clientY-box.top)*285/box.height;
  let best=null,min=35;
  for(const place of sites){
    const p=atlasPoint(place.id,620,285,36),d=Math.hypot(p.x-x,p.y-y);
    if(d<min){min=d;best=place.id;}
  }
  if(best!==null)act('focus',best);
});

function renderNow() {
  chart.draw(voyage);
  instruments(voyage,sound.isOn());
}

if(frozen)replaySounding(voyage,marker);
renderNow();
let previous=null, remainder=0, lastPanelPaint=-1;
const step=1/60;
function frame(stamp) {
  const delta=previous===null?0:Math.min(.12,(stamp-previous)/1000);
  previous=stamp;
  if(!frozen){
    remainder+=delta;
    while(remainder>=step){advanceVoyage(voyage,controls.read(),step);remainder-=step;}
    sound.update(voyage);
    if(!voyage.overlay && (voyage.mode==='title'||voyage.mode==='flight'))chart.draw(voyage);
    if(stamp-lastPanelPaint>=50){instruments(voyage,sound.isOn());lastPanelPaint=stamp;}
  }
  window.__shotReady=true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
