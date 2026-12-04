export const reaches = ['The Inlet', 'Silt Passage', 'The Abyss'];
export const beacon = {
  id: 0, name: 'Bell Buoy', kind: 'Listening post', x: -112, y: 152,
  r: 27, zone: 0, color: '#8ce4cd', type: 'station'
};

export const sites = [beacon, {
  id: 1, name: 'Orris Shoal', kind: 'Ringed tide giant', x: 266, y: -46, r: 112,
  zone: 0, color: '#ffac73', type: 'bands', ring: -0.32, moon: true,
  voice: 'Amber Tidecomb', family: 'Resonant colony', hz: 196, reward: 16, fuel: 24,
  note: 'Thousands of hollow teeth strain fuel from the rings. Each tooth hums the same low G.',
  effect: 'Harvest 24 fuel', clue: 3
}, {
  id: 2, name: 'Luma Fen', kind: 'Glacial ocean', x: 542, y: -183, r: 49,
  zone: 0, color: '#95ead1', type: 'ice', moon: false,
  voice: 'Mirror Polyp', family: 'Acoustic lens', hz: 220, reward: 23, range: 68,
  note: 'Its transparent cups turn distant echoes inward. Fitted to the hydrophone, it hears across wider gulfs.',
  effect: 'Scan range +68 u', clue: 4
}, {
  id: 3, name: 'Ravel Spire', kind: 'Fractured choir moon', x: 876, y: 210, r: 75,
  zone: 1, color: '#d89be3', type: 'fracture', moon: true,
  voice: 'Violet Fan', family: 'Phase coral', hz: 247, reward: 32, time: 32,
  note: 'The fan releases yesterday’s hum a fraction late. The relay can hold its listening window open longer.',
  effect: 'Tide window +32 s', clue: 6
}, {
  id: 4, name: 'Silt Loom', kind: 'Estuary world', x: 1096, y: -244, r: 81,
  zone: 1, color: '#add67c', type: 'delta', moon: false,
  voice: 'Loom Fern', family: 'Pelagic frond', hz: 294, reward: 30, fuel: 38,
  note: 'Gas collects between its paired leaves. A live stand marks a vent that can refill a passing skiff.',
  effect: 'Harvest 38 fuel · opens fuel vent', clue: 5, vent: true
}, {
  id: 5, name: 'Hadal Bell', kind: 'Abyssal resonator', x: 1680, y: -144, r: 108,
  zone: 2, color: '#b79bfb', type: 'vortex', ring: 0.29, moon: true,
  voice: 'Cathedral Whelk', family: 'Abyssal gastropod', hz: 330, reward: 76,
  note: 'A folded sea sleeps inside this shell. The long return from its last chamber is the missing high voice.',
  effect: 'Abyssal voice · 76 credits', clue: 6
}, {
  id: 6, name: 'Pale Ossuary', kind: 'Fossil sea', x: 1864, y: 248, r: 87,
  zone: 2, color: '#f2c699', type: 'fossil', moon: false,
  voice: 'Lantern Medusa', family: 'Abyssal drifter', hz: 392, reward: 84, time: 18,
  note: 'Its mantle still glows above a sea of fossil bone. Six ribbon feelers beat time against the dark.',
  effect: 'Abyssal voice · tide window +18 s', clue: 3
}];

export const tideways = [
  [0, 1, 60], [1, 2, -35], [1, 3, 83], [2, 4, -56],
  [3, 4, 48], [3, 6, 110], [4, 5, -82], [5, 6, -54]
];

export function lanePoint([a, b, bow], t) {
  const start = sites[a], end = sites[b];
  const dx = end.x - start.x, dy = end.y - start.y;
  const wave = Math.sin(t * Math.PI) * bow / Math.hypot(dx, dy);
  return { x: start.x + dx * t - dy * wave, y: start.y + dy * t + dx * wave };
}

const laneSamples = tideways.map(lane => Array.from({ length: 25 }, (_, i) => lanePoint(lane, i / 24)));

export function inChartedTideway(ship, decoded) {
  return tideways.some(([a, b], index) =>
    (decoded.has(a) || decoded.has(b)) && laneSamples[index].some(p => Math.hypot(p.x - ship.x, p.y - ship.y) < 56)
  );
}

export function reachAt(x) {
  return x < 655 ? 0 : x < 1390 ? 1 : 2;
}

export function surfaceGap(ship, site) {
  return Math.hypot(site.x - ship.x, site.y - ship.y) - site.r;
}

export function nearestHarbor(ship) {
  return sites.reduce((best, site) => surfaceGap(ship, site) < surfaceGap(ship, best) ? site : best);
}
