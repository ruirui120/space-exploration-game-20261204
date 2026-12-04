export const tau = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function seededInk(seed) {
  let n = (seed >>> 0) || 1;
  return () => {
    n ^= n << 13;
    n ^= n >>> 17;
    n ^= n << 5;
    return (n >>> 0) / 4294967296;
  };
}

const ink = seededInk(651011);
const lattice = Float32Array.from({ length: 32768 }, () => ink());
const sample = (x, y, z) => lattice[((x & 31) << 10) | ((y & 31) << 5) | (z & 31)];
const smooth = v => v * v * (3 - 2 * v);
const mix = (a, b, f) => a + (b - a) * f;

// Smooth pigment on a 3D lattice gives every globe a continuous surface.
export function mist(x, y, z = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const u = smooth(x - ix), v = smooth(y - iy), w = smooth(z - iz);
  const a = mix(sample(ix, iy, iz), sample(ix + 1, iy, iz), u);
  const b = mix(sample(ix, iy + 1, iz), sample(ix + 1, iy + 1, iz), u);
  const c = mix(sample(ix, iy, iz + 1), sample(ix + 1, iy, iz + 1), u);
  const d = mix(sample(ix, iy + 1, iz + 1), sample(ix + 1, iy + 1, iz + 1), u);
  return mix(mix(a, b, v), mix(c, d, v), w);
}

export function cloud(x, y, z) {
  return mist(x, y, z) * 0.53 + mist(2.14 * x + 3, 2.14 * y, 2.14 * z) * 0.28
    + mist(4.53 * x, 4.53 * y - 7, 4.53 * z) * 0.13 + mist(9.1 * x, 9.1 * y, 9.1 * z + 4) * 0.06;
}

export function newSheet(width, height) {
  const panel = document.createElement('canvas');
  panel.width = Math.ceil(width); panel.height = Math.ceil(height);
  return panel;
}

export function polygon(ctx, points, fill, stroke, weight = 1) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = weight; ctx.stroke(); }
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, tau); ctx.fillStyle = color; ctx.fill();
}

export function glint(ctx, x, y, radius, color) {
  polygon(ctx, [[x, y-radius], [x+radius*.18, y-radius*.19], [x+radius*.8, y],
    [x+radius*.17, y+radius*.18], [x, y+radius], [x-radius*.17, y+radius*.18],
    [x-radius*.8, y], [x-radius*.18, y-radius*.19]], color);
}
