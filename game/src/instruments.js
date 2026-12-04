import { sites, reaches, reachAt, surfaceGap, nearestHarbor } from './world.js';
import { clockFace } from './log.js';
import { chorusReady } from './survey.js';
import { drawNavigation } from './navigation.js';
import { drawFieldPlate, drawChorusImprint, officeSeal, letterpressTitle } from './engravings.js';

const el=id=>document.getElementById(id);
function label(id,text) {
  const item=el(id),next=String(text);
  if(item.textContent!==next)item.textContent=next;
}
const show=(id,visible)=>{el(id).hidden=!visible;};
const money=n=>Math.round(n).toLocaleString('en-US');

function scopeTrace(canvas,state) {
  const c=canvas.getContext('2d'),p=state.phase;
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,145,27);
  c.strokeStyle='#86aa9a44';c.lineWidth=.7;c.beginPath();c.moveTo(0,14);c.lineTo(145,14);c.stroke();
  const site=sites[state.scan?.id??state.target];
  c.beginPath();
  for(let x=0;x<145;x++){
    const envelope=Math.exp(-((x-45-8*Math.sin(p))**2)/160)+.52*Math.exp(-((x-93)**2)/131)+.07;
    const amp=state.scan?10:7, y=14+Math.sin(x*(site.hz||147)*.0016+p*3.7)*envelope*amp+Math.sin(x*.82-p*1.8)*envelope*amp*.25;
    if(x===0)c.moveTo(x,y);else c.lineTo(x,y);
  }
  c.strokeStyle=state.scan?'#ffd09b':'#9adbc1';c.lineWidth=1.1;c.stroke();
}

function previewLog(s) {
  el('log-lines').innerHTML=s.log.slice(0,2).map((e,i)=>
    '<span class="log-row"><i class="pip '+e.kind+'"></i><b>'+e.title+'</b><time>'+clockFace(e.time)+'</time></span>'+
    (i===0?'<span class="log-detail">'+e.detail+'</span>':'')
  ).join('');
}

function flightFeedback(s) {
  const target=sites[s.target],near=nearestHarbor(s.ship),gap=surfaceGap(s.ship,near);
  let title='',detail='',type='',number='',action='';
  const canDock=gap<=67 && s.decoded.has(near.id) && (!s.voices.has(near.id)||near.vent);
  if(s.scan) {
    const place=sites[s.scan.id];type='HYDROPHONE SWEEP';title='Sounding '+place.name;
    detail='Hold signal range to resolve the voiceprint.';number=Math.floor(s.scan.progress*100)+'%';
  } else if(canDock) {
    const station=near.id===0 || (near.vent && s.voices.has(near.id));
    type='TETHER IN RANGE';title=station?near.name:near.voice;
    detail=station?(chorusReady(s)&&!near.id?'Home carrier ready for transmission.':'Fuel exchange available at this berth.')
      :near.effect+' · '+near.name;
    action=station?'Enter berth':'Dock & record';
  } else if(s.notice) {
    type='FLIGHT COMMS';title=s.notice.title;detail=s.notice.detail;
  } else if(s.course!==null) {
    type='PLOTTED COURSE';title=target.name;number=Math.max(0,Math.round(surfaceGap(s.ship,target)))+' u';
    detail=s.voices.has(target.id)?'Voice already archived.':s.decoded.has(target.id)?'Echo decoded. Approach tether range.':'Hydrophone will sound on approach.';
  } else if(gap<=s.range && !s.decoded.has(near.id)) {
    type='LOCAL SIGNAL';title=near.name;detail='Click the world to send a sounding pulse.';
  }
  show('feedback',Boolean(title));
  if(!title)return;
  label('feedback-type',type);label('feedback-title',title);label('feedback-detail',detail);label('feedback-number',number);
  show('scan-track',Boolean(s.scan));show('field-key',Boolean(action));
  if(s.scan)el('scan-track').firstElementChild.style.width=(s.scan.progress*100)+'%';
  if(action)el('field-key').firstChild.textContent=action+' ';
}

function populateAtlas(s,sprites) {
  const id=s.chartFocus,place=sites[id],gap=Math.max(0,surfaceGap(s.ship,place));
  el('destinations').innerHTML=sites.map(p=>
    '<button data-action="focus" data-id="'+p.id+'" class="'+(p.id===id?'on':'')+'"><i style="background:'+p.color+'"></i>'+p.name+
    '<small>'+(!p.id?'HOME':s.voices.has(p.id)?'✓':('0'+(p.zone+1)))+'</small></button>').join('');
  label('atlas-name',place.name+'  /  '+place.kind);
  const info=!id?'Fuel exchange & chorus uplink':s.decoded.has(id)?place.effect:'Unresolved voiceprint';
  label('atlas-desc',reaches[place.zone]+' · '+Math.round(gap)+' u to surface · '+info);
  el('plot-key').firstChild.textContent=s.mode==='title'?'Launch & plot ↗ ':'Plot course ↗ ';
  drawNavigation(el('atlas-map').getContext('2d'),s,sprites,620,285,true);
}

function populateJournal(s) {
  el('entries').innerHTML=s.log.map(e=>{
    const p=e.kind==='voice'?sites.find(site=>e.title===site.voice+' recorded'):null;
    const tag=p?'button':'div';
    return '<'+tag+' class="entry" '+(p?'data-action="inspect" data-id="'+p.id+'"':'')+'><time>'+clockFace(e.time)+'</time><span><strong>'+
      e.title+'</strong>'+e.detail+'</span><em>'+(p?'FIELD PLATE ↗':e.kind.toUpperCase())+'</em></'+tag+'>';
  }).join('');
  label('journal-count',s.log.length+' ENTRIES');
}

function consoleDialog(s) {
  let title='',over='',body='',actions='';
  if(s.overlay==='help'){
    over='WREN–09 / PILOT NOTES';title='Flight guide';
    body='<p>Record four voices and include one from the Abyss. Dock at Bell Buoy and transmit. All six voices unlock the full chorus.</p>'+
      [['WASD / arrows','Thrust in map directions'],['Click a world','Set course and sound on approach'],['E','Dock inside 67 u of a decoded site'],['Space','Cancel the course and brake'],['M / J','Open the chart or discovery log'],['P / V','Pause or toggle audio']].map(([k,v])=>'<div class="guide-row"><kbd>'+k+'</kbd><span>'+v+'</span></div>').join('')+
      '<p>Coast to save fuel. A decoded world lights its tideways, where thrust costs 46% less. Bell Buoy sells fuel. The tide clock holds while reading a panel.</p>';
    actions='<button data-action="close">Close guide</button>';
  } else if(s.overlay==='pause'){
    over='HELM HELD';title='Flight paused';
    body='<p>Your position and tide window are held. Resume when you’re ready to fly.</p>';
    actions='<button data-action="close">Resume flight</button><button data-action="restart">New expedition</button>';
  } else {
    const place=sites[s.target],units=Math.min(45,100-s.ship.fuel),price=Math.ceil(units*.26);
    over='TETHER SECURE / '+(place.id?'FUEL VENT':'HOME BEACON');title=place.name;
    body='<p>'+(!place.id?(chorusReady(s)?'The carrier is clear. Transmit these '+s.voices.size+' voices to complete the expedition, or cast off to search for more.':
      'The archive needs four voices, with at least one from the Abyss. The depot can replenish the skiff.'):'The living fern bed is venting propellant. Refill here for the journey across the Abyss.')+'</p>'+
      '<div class="guide-row"><span>Fuel reserve</span><b>'+Math.round(s.ship.fuel)+' / 100</b></div><div class="guide-row"><span>Balance</span><b>'+s.credits+' cr</b></div>';
    if(!place.id&&chorusReady(s))actions+='<button data-action="transmit">Transmit chorus ↗</button>';
    actions+='<button data-action="refuel" '+(units<.01||s.credits<price?'disabled':'')+'>'+(units<.01?'Tank full':'Buy '+Math.round(units)+' fuel · '+price+' cr')+'</button><button data-action="close">Cast off</button>';
  }
  label('dialog-overline',over);label('dialog-title',title);el('dialog-body').innerHTML=body;el('dialog-actions').innerHTML=actions;
}

function specimenCard(s) {
  const p=sites[s.currentPlate];
  label('plate-no','FIELD PLATE / 0'+p.id);
  label('plate-origin',p.name+'  /  '+p.family);
  label('plate-title',p.voice);label('plate-note',p.note);
  label('plate-effect',p.effect+(p.effect.includes('credits')?'':' · +'+p.reward+' cr'));
  label('plate-no','PLATE 0'+p.id+' / 06');
  el('plate').querySelector('.paper-action').firstChild.textContent=s.plateReturn?'Return to log ':'Return to flight ';
  drawFieldPlate(el('specimen'),p);
}

function voyageReport(s) {
  const success=s.mode==='complete';
  label('report-id',success?'RECEIVED / BELL BUOY':'END OF CARRIER');
  label('report-kind',success?(s.voices.size===6?'Full chorus recovered':'Chorus recovered'):'Signal lost');
  label('result-title',success?'Survey complete.':'Carrier lost.');
  label('result-text',success?(s.voices.size===6?'For the first time in a century, all six worlds sing back to Bell Buoy.':
    'Bell Buoy is carrying your chorus across the dark. The lost tide has a voice again.'):s.loss+' The log holds your last sounding.');
  el('report-stats').innerHTML=[['Voices recorded',s.voices.size+' / 6'],['Distance flown',money(s.ship.distance)+' u'],['Flight time',clockFace(s.elapsed)],['Credits returned',s.credits+' cr']]
    .map(([k,v])=>'<div class="report-stat"><span>'+k+'</span><b>'+v+'</b></div>').join('');
  show('listen',s.voices.size>0);drawChorusImprint(el('imprint'),s);
}

export function fitDeck() {
  document.documentElement.style.setProperty('--fit',String(Math.min(innerWidth/1280,innerHeight/720)));
}

export function fitInstruments(sprites) {
  officeSeal(el('seal'));letterpressTitle(el('wordmark'));
  const bars=el('fuel-bars'),slots=el('voice-slots');
  bars.innerHTML='<i></i>'.repeat(15);slots.innerHTML='<i></i>'.repeat(6);
  sites.slice(1).forEach((site,i)=>slots.children[i].style.setProperty('--tone',site.color));
  let lastVersion='',lastState=null;
  return function refresh(s, soundOn) {
    const key=s.mode+'/'+s.overlay+'/'+s.revision, changed=lastVersion!==key || s!==lastState;
    lastVersion=key;lastState=s;
    const end=s.mode==='complete'||s.mode==='lost', modal=['atlas','journal','harbor','pause','help'].includes(s.overlay);
    if(changed){
      el('deck').dataset.mode=s.mode;el('deck').dataset.overlay=s.overlay;
      show('intro',s.mode==='title'&&!s.overlay);show('mission',s.mode==='flight'&&!s.overlay);
      show('plate',s.overlay==='plate');show('atlas',s.overlay==='atlas');show('journal',s.overlay==='journal');
      show('console-dialog',['harbor','pause','help'].includes(s.overlay));show('veil',modal);
      show('results',end&&!s.overlay);show('log-preview',!end);show('small-chart',!end);
      if(s.overlay==='atlas')populateAtlas(s,sprites);
      if(s.overlay==='journal')populateJournal(s);
      if(s.overlay==='plate')specimenCard(s);
      if(['harbor','pause','help'].includes(s.overlay))consoleDialog(s);
      if(end)voyageReport(s);
      previewLog(s);
      label('voices',s.voices.size);label('credits',s.credits);
      Array.from(slots.children).forEach((slot,i)=>slot.classList.toggle('lit',s.voices.has(i+1)));
      const deep=[...s.voices].some(id=>sites[id].zone===2);
      label('objective-title',chorusReady(s)?'Bring the song home':'Recover the tide song');
      label('objective-text',chorusReady(s)?'Transmit at Bell Buoy, or keep flying for all six voices.':
        Math.min(4,s.voices.size)+' / 4 voices recorded · '+(deep?'Abyssal voice secured':'Find one in the Abyss.'));
      const announce=s.overlay==='plate'?sites[s.currentPlate].voice+' recorded':s.scan?'Sounding '+sites[s.scan.id].name:
        end?el('result-title').textContent:s.notice?.title??s.log[0].title;
      label('announce',announce);
    }
    if(s.mode==='flight'&&!s.overlay)flightFeedback(s);else show('feedback',false);
    const fuel=Math.round(s.ship.fuel),zone=reachAt(s.ship.x);
    label('fuel',fuel);label('tide',clockFace(s.left,true));label('sector','SECTOR 0'+(zone+1)+'  /  '+reaches[zone].toUpperCase());
    Array.from(bars.children).forEach((bar,i)=>bar.classList.toggle('lit',i<Math.ceil(fuel*.15)));bars.classList.toggle('low',fuel<24);
    label('helm-label',s.overlay?'HELM HELD':end?'ARCHIVE CLOSED':s.mode==='title'?'PREFLIGHT':s.course!==null?'COURSE LOCKED':s.ship.current?'TIDEWAY · ECO THRUST':'MANUAL HELM');
    label('audio-label',soundOn?'Audio':'Muted');el('audio').setAttribute('aria-pressed',String(soundOn));
    scopeTrace(el('scope'),s);
    if(!end&&!modal){
      const ctx=el('mini').getContext('2d');ctx.setTransform(2,0,0,2,0,0);drawNavigation(ctx,s,sprites,211,68);
    }
  };
}
