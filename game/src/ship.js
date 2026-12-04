import { sites, reachAt, inChartedTideway } from './world.js';

export function launchSkiff() {
  return {
    x: -32, y: 56, vx: 0, vy: 0, angle: -0.38, power: 0,
    fuel: 76, distance: 0, burned: 0, current: false, wake: [], dryFor: 0
  };
}

// A helm order aims for a berth outside the limb. The pilot flies the same
// engines as the player, accounting for stopping distance on final approach.
function helmOrder(ship, site) {
  let dx = site.x - ship.x, dy = site.y - ship.y;
  let distance = Math.max(1, Math.hypot(dx, dy));
  let gap = distance - site.r - 34;
  if (gap < 4) return { x: 0, y: 0, brake: true };
  const nx = dx / distance, ny = dy / distance;
  let nearest = distance, detour = null;
  for (const body of sites) {
    if (body === site) continue;
    const ox = body.x - ship.x, oy = body.y - ship.y;
    const along = ox * nx + oy * ny, offset = -ox * ny + oy * nx;
    if (along < 0 || along >= nearest || along > body.r + 175 || Math.abs(offset) > body.r + 38) continue;
    nearest = along;
    const side = offset > 0 ? -1 : 1;
    detour = { x: ox - ny * side * (body.r + 67), y: oy + nx * side * (body.r + 67) };
  }
  if (detour) {
    dx = detour.x; dy = detour.y;
    distance = Math.max(1, Math.hypot(dx, dy)); gap = distance;
  }
  const speed = Math.min(detour ? 118 : 174, Math.sqrt(2 * 140 * gap));
  const correctionX = dx / distance * speed - ship.vx;
  const correctionY = dy / distance * speed - ship.vy;
  const correction = Math.hypot(correctionX, correctionY);
  if (correction < 3) return { x: 0, y: 0, brake: false };
  const scale = 1 / Math.max(36, correction);
  return { x: correctionX * scale, y: correctionY * scale, brake: false };
}

export function flySkiff(state, controls, dt) {
  const s = state.ship;
  const manual = controls.x || controls.y || controls.brake;
  if (manual) state.course = null;
  const helm = state.course === null ? controls : helmOrder(s, sites[state.course]);
  const input = Math.hypot(helm.x, helm.y);
  const power = s.fuel > 0 ? Math.min(1, input) : 0;
  const drag = Math.exp(-dt * (helm.brake ? 5.2 : 0.33));
  const accel = 172 * power / (input || 1);
  s.vx = s.vx * drag + helm.x * accel * dt;
  s.vy = s.vy * drag + helm.y * accel * dt;
  const speed = Math.hypot(s.vx, s.vy);
  if (speed > 198) { s.vx *= 198 / speed; s.vy *= 198 / speed; }
  const oldX = s.x, oldY = s.y;
  s.x = Math.max(-470, Math.min(2260, s.x + s.vx * dt));
  s.y = Math.max(-590, Math.min(630, s.y + s.vy * dt));
  if (s.x === oldX && s.vx) s.vx = 0;
  if (s.y === oldY && s.vy) s.vy = 0;

  // The skiff skims a world's atmosphere instead of passing through its art.
  for (const site of sites) {
    const dx = s.x - site.x, dy = s.y - site.y;
    const d = Math.hypot(dx, dy), edge = site.r + 12;
    if (d < edge && d > 0) {
      const nx = dx / d, ny = dy / d;
      s.x = site.x + nx * edge; s.y = site.y + ny * edge;
      const toward = Math.min(0, s.vx * nx + s.vy * ny);
      s.vx -= toward * nx; s.vy -= toward * ny;
    }
  }
  s.distance += Math.hypot(s.x - oldX, s.y - oldY);
  if (power > 0.05 || speed > 5) {
    const a = speed > 14 ? Math.atan2(s.vy, s.vx) : Math.atan2(helm.y, helm.x);
    const turn = Math.atan2(Math.sin(a - s.angle), Math.cos(a - s.angle));
    s.angle += turn * Math.min(1, dt * 8);
  }
  s.current = inChartedTideway(s, state.decoded);
  const used = Math.min(s.fuel, power * dt * (reachAt(s.x) === 2 ? 4.6 : 3.55) * (s.current ? 0.54 : 1));
  s.fuel -= used;
  s.burned += used;
  s.power += (power - s.power) * Math.min(1, 15 * dt);
  s.dryFor = s.fuel < 0.001 ? s.dryFor + dt : 0;
  const tip = s.wake.at(-1);
  if (!tip || Math.hypot(s.x - tip.x, s.y - tip.y) > 4.2) {
    s.wake.push({ x: s.x, y: s.y, t: state.elapsed });
  }
  while (s.wake.length && state.elapsed - s.wake[0].t > 1.9) s.wake.shift();
}
