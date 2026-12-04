import { sites, beacon, surfaceGap, nearestHarbor } from './world.js';
import { launchSkiff, flySkiff } from './ship.js';
import { soundLog } from './log.js';

export function openExpedition(seed = 1) {
  const state = {
    seed, mode: 'title', overlay: '', ship: launchSkiff(), credits: 24,
    elapsed: 0, left: 170, phase: 0, target: 1, course: null,
    decoded: new Set([0]), voices: new Set(), range: 194,
    scan: null, pulse: null, currentPlate: null, journalPage: 0,
    chartFocus: 1, log: [], notice: null, revision: 0, events: [],
    camera: { x: 0, y: 0 }, loss: '', fuelStops: 0
  };
  soundLog(state, 'Home carrier locked', 'Bell Buoy · stable return beacon.');
  soundLog(state, 'Six voices detected', 'The Inlet · planetary signals resolved.', 'scan');
  return state;
}

export function castOff(s) {
  if (s.mode !== 'title') return;
  s.mode = 'flight';
  s.events.push({ type: 'launch' });
  flash(s, 'Helm released', 'Click a world to sound it and set a course.');
}

export function flash(s, title, detail) {
  s.notice = { title, detail, until: s.elapsed + 4 };
  s.revision++;
}

export function chorusReady(s) {
  return s.voices.size >= 4 && [...s.voices].some(id => sites[id].zone === 2);
}

function beginScan(s, site) {
  if (!site.id || s.decoded.has(site.id) || s.scan || surfaceGap(s.ship, site) > s.range) return;
  s.scan = { id: site.id, progress: 0, duration: 2.55 + site.zone * 0.33 };
  s.pulse = { x: s.ship.x, y: s.ship.y, t: s.elapsed };
  s.notice = null;
  s.events.push({ type: 'scan', id: site.id });
  s.revision++;
}

export function plotCourse(s, id) {
  if (s.mode !== 'flight' || !sites[id]) return;
  s.overlay = '';
  if (s.scan && s.scan.id !== id) s.scan = null;
  s.target = id; s.course = id;
  s.events.push({ type: 'plot' });
  flash(s, 'Course plotted', sites[id].name + ' · manual thrust takes the helm.');
  beginScan(s, sites[id]);
}

function readEcho(s, dt) {
  if (s.course !== null && !s.scan) beginScan(s, sites[s.course]);
  if (!s.scan) return;
  const scan = s.scan, site = sites[scan.id];
  if (surfaceGap(s.ship, site) > s.range + 52) {
    s.scan = null;
    flash(s, 'Signal lost', 'Close the distance and sound the world again.');
    return;
  }
  scan.progress = Math.min(1, scan.progress + dt / scan.duration);
  if (scan.progress < 1) return;
  s.decoded.add(site.id);
  s.scan = null;
  soundLog(s, site.voice + ' located', site.name + ' · ' + site.effect, 'scan');
  flash(s, 'Echo identified', site.voice + ' · dock to record.');
  s.events.push({ type: 'echo', id: site.id });
}

export function dockAtSite(s) {
  if (s.mode !== 'flight' || s.overlay) return;
  const site = nearestHarbor(s.ship);
  if (surfaceGap(s.ship, site) > 67) {
    flash(s, 'Beyond tether range', 'Approach within 67 u of a world’s surface.');
    return;
  }
  s.target = site.id;
  if (!s.decoded.has(site.id)) {
    beginScan(s, site);
    return;
  }
  s.course = null;
  s.ship.vx = 0; s.ship.vy = 0; s.ship.power = 0;
  if (!site.id || (site.vent && s.voices.has(site.id))) {
    s.overlay = 'harbor';
  } else if (!s.voices.has(site.id)) {
    s.voices.add(site.id);
    s.credits += site.reward;
    s.ship.fuel = Math.min(100, s.ship.fuel + (site.fuel || 0));
    if (s.ship.fuel > 0) s.ship.dryFor = 0;
    s.left += site.time || 0;
    s.range += site.range || 0;
    soundLog(s, site.voice + ' recorded', site.name + ' · +' + site.reward + ' credits.', 'voice');
    s.overlay = 'plate'; s.currentPlate = site.id;
    s.events.push({ type: 'voice', id: site.id });
  } else {
    s.currentPlate = site.id; s.overlay = 'plate';
  }
  s.revision++;
}

export function buyFuel(s) {
  if (s.overlay !== 'harbor') return;
  const units = Math.min(45, 100 - s.ship.fuel);
  const price = Math.ceil(units * 0.26);
  if (units < 0.01 || s.credits < price) return;
  s.ship.fuel += units; s.credits -= price; s.ship.dryFor = 0; s.fuelStops++;
  soundLog(s, 'Fuel transferred', sites[s.target].name + ' · ' + Math.round(units) + ' units for ' + price + ' credits.');
  s.events.push({ type: 'refuel' });
}

export function transmitChorus(s) {
  if (s.overlay !== 'harbor' || s.target !== beacon.id || !chorusReady(s)) return;
  s.mode = 'complete'; s.overlay = ''; s.notice = null;
  soundLog(s, 'Tide song transmitted', s.voices.size + ' planetary voices in the archive.', 'voice');
  s.events.push({ type: 'chorus' });
}

export function releasePanel(s) {
  if (s.overlay === 'plate' && s.currentPlate) {
    const place = sites[s.currentPlate], next = sites[place.clue];
    const hint = chorusReady(s) ? 'Bell Buoy can transmit your chorus.' : 'A tideway leads toward ' + next.name + '.';
    flash(s, 'Voice archived', hint);
  }
  s.overlay = '';
  s.revision++;
}

export const drift = Object.freeze({ x: 0, y: 0, brake: false });

export function advanceVoyage(s, helm = drift, dt = 1 / 60) {
  if (s.overlay) return;
  if (s.mode === 'title') { s.phase += dt; return; }
  if (s.mode !== 'flight') return;
  s.phase += dt; s.elapsed += dt; s.left -= dt;
  flySkiff(s, helm, dt);
  readEcho(s, dt);
  // Let the ship travel a little ahead of centre so drift is legible.
  const aimX = s.ship.x + s.ship.vx * 0.65, aimY = s.ship.y + s.ship.vy * 0.54;
  const ease = 1 - Math.exp(-dt * 2.2);
  s.camera.x += (aimX - s.camera.x) * ease;
  s.camera.y += (aimY - s.camera.y) * ease;
  if (s.notice && s.notice.until <= s.elapsed) s.notice = null;
  const close = nearestHarbor(s.ship);
  const canRecover = surfaceGap(s.ship, close) <= 67 &&
    (close.id === 0 || close.vent || (!s.voices.has(close.id) && close.fuel));
  if (s.left <= 0 || (s.ship.dryFor > 4 && !canRecover && Math.hypot(s.ship.vx, s.ship.vy) < 16)) {
    s.left = Math.max(0, s.left);
    s.loss = s.left <= 0 ? 'The listening window closed.' : 'The skiff exhausted its fuel.';
    s.mode = 'lost'; s.events.push({ type: 'lost' }); s.revision++;
  }
}
