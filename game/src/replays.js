import { sites, surfaceGap } from './world.js';
import { advanceVoyage, castOff, plotCourse, dockAtSite, releasePanel, buyFuel, transmitChorus, drift } from './survey.js';

// The four capture points are stops on a flight tape. Navigation, fuel,
// decoding, field plates and transmission all use the player's flight rules.
function flyLeg(s, id, captureScan = false) {
  plotCourse(s,id);
  for (let frame=0; frame<3600; frame++) {
    advanceVoyage(s,drift);
    if (s.mode!=='flight') throw new Error('Flight tape ended before '+sites[id].name);
    if (captureScan && s.scan?.id===id && s.scan.progress>=.52) return;
    if (!captureScan && surfaceGap(s.ship,sites[id])<45 && s.decoded.has(id)) {
      dockAtSite(s);
      return;
    }
  }
  throw new Error('No berth on flight tape at '+sites[id].name);
}

export function replaySounding(s, marker) {
  if (marker==='start') return;
  castOff(s);
  const route=marker==='play'?[1,2,3]:marker==='discovery'?[1,2,4,5]:[1,2,4,5,6,3,0];
  for (const [index,id] of route.entries()) {
    const final=index===route.length-1;
    flyLeg(s,id,marker==='play'&&final);
    if(final) {
      if(marker==='complete') transmitChorus(s);
      break;
    }
    releasePanel(s);
    if(id===4 && s.ship.fuel<85) {
      dockAtSite(s); buyFuel(s); releasePanel(s);
    }
  }
  s.events.length=0;
}
