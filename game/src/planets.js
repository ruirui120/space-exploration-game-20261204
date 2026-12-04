import { tau, clamp, seededInk, mist, cloud, newSheet, circle } from './pigment.js';

const colors = {
  bands: [[98,39,41],[173,66,42],[218,102,50],[246,147,78],[255,190,117],[255,227,172]],
  ice: [[18,70,94],[37,127,143],[76,178,177],[137,219,204],[192,239,215],[241,248,215]],
  fracture: [[68,38,85],[125,68,128],[179,108,155],[207,150,188],[231,192,214],[252,226,214]],
  delta: [[23,75,81],[33,122,114],[75,151,114],[151,176,107],[201,191,135],[237,222,176]],
  vortex: [[43,37,96],[77,66,143],[117,93,179],[167,137,215],[211,185,234],[244,221,238]],
  fossil: [[92,67,64],[143,104,88],[181,136,102],[215,171,124],[234,204,157],[251,228,193]]
};

function globeTexture(site, seed) {
  const r = Math.ceil(site.r * 1.65), size = r * 2 + 2;
  const sheet = newSheet(size, size), ctx = sheet.getContext('2d');
  const pixels = ctx.createImageData(size, size), data = pixels.data;
  const rand = seededInk(seed * 33 + site.id * 4891);
  const ramp = colors[site.type], key = site.id * 2.73 + (seed % 17) * 0.08;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px - r - 0.5) / r, y = (py - r - 0.5) / r;
      const radial = x*x + y*y;
      if (radial >= 1) continue;
      const z = Math.sqrt(1-radial);
      const u = x * 0.949 - y * 0.314, v = y * 0.949 + x * 0.314;
      const lon = Math.atan2(u, z), lat = Math.asin(clamp(v, -1, 1));
      const a = cloud(u*2.7+key, v*2.7+7, z*2.7);
      const b = cloud(u*8.4 + 6*a, v*8.4 + key, z*8.4-2*a);
      const ripple = mist(44*u+key, 41*v, 42*z);
      let level;
      if (site.type === 'bands') {
        const storm = Math.exp(-((u-.2)**2/.17 + (v-.18)**2/.033));
        const eddy = Math.sin(Math.hypot((u-.2)*2.2,(v-.18)*6.6)*15 - b*6) * storm;
        const stream = lat + 0.19*(a-.5) + 0.07*(b-.5) + eddy*.055;
        level = .53 + .20*Math.sin(stream*13 + .8) + .10*Math.sin(stream*39 + a*5)
          + .07*Math.sin(stream*97 + b*7) + .028*Math.cos(stream*240) + .20*(b-.5) + eddy*.12;
      } else if (site.type === 'ice') {
        const lead = Math.abs(Math.sin(lon*7 + a*19 + b*2));
        level = .44 + .81*(a-.38) + .18*Math.cos(v*16+b*7) + .22*Math.exp(-lead*13);
      } else if (site.type === 'fracture') {
        const fault = Math.abs(Math.sin(lon*5 + lat*9 + a*13));
        level = .22+.62*b+.25*Math.exp(-fault*10) +.13*Math.cos(a*81);
      } else if (site.type === 'delta') {
        const land = a + .28*(b-.5);
        level = land < .51 ? .13 + .52*b : .62 + (b-.5)*.55;
        level += .22 * Math.exp(-Math.abs(land-.51)*83) + .09*Math.cos(lat*32+a*24);
      } else if (site.type === 'vortex') {
        const swirl = Math.atan2(v+.15, u-.08) + Math.hypot(v+.15, u-.08)*8;
        level = .48 + Math.sin(swirl*3+a*8+b*2)*.22 + .08*Math.cos(swirl*13 + 14*b) + .31*(b-.4);
      } else {
        const ridge = Math.sin(lon*15+a*23 + b*2 + lat*13);
        level = .30+.47*a+.28*b + .13*ridge - .19*Math.exp(-Math.abs(ridge)*10);
      }
      const n = clamp(level + (ripple-.5)*.07) * (ramp.length-1);
      const k = Math.min(ramp.length-2, Math.floor(n)), f = n-k;
      const light = -x*.68-y*.53+z*.49;
      const sun = Math.pow(clamp((light+.145)/1.18), .68);
      const shadow = .105 + .96 * sun;
      const rim = Math.pow(1-z, 3.7) * (.33+.67*clamp(.53-.5*x-.32*y));
      const grit = (rand() - .5) * (7+sun*7);
      const index = 4*(py*size+px);
      for (let c=0; c<3; c++) {
        const raw = ramp[k][c] + (ramp[k+1][c]-ramp[k][c])*f;
        const bounce = [6,10,18][c] * (1-sun);
        data[index+c] = Math.min(255, raw*shadow + bounce + [91,108,116][c]*rim + grit);
      }
      data[index+3] = Math.round(255*clamp((1-Math.sqrt(radial))*r));
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return sheet;
}

function dustRings(ctx, place, near) {
  const r = place.r, violet = place.type === 'vortex';
  const start = near ? 0 : Math.PI, end = start + Math.PI;
  ctx.save(); ctx.rotate(place.ring);
  const rand = seededInk(489 + place.id);
  for (let i=0; i<202; i++) {
    const d=1.23+i*.0043, stratum=.5+.5*Math.sin(i*.147+Math.sin(i*.18)*1.7);
    const alpha = (.14+.64*stratum) * (i>103&&i<113 || i>163&&i<173 ? .18 : 1);
    const shade = rand() * 34 + (near ? 18 : -5);
    ctx.strokeStyle = violet ? `rgba(${145+shade},${141+shade},${194+shade},${alpha})`
      : `rgba(${197+shade},${148+shade},${105+shade},${alpha})`;
    ctx.lineWidth = i%7===0 ? 1.05 : .60;
    ctx.beginPath(); ctx.ellipse(0, 0, r*d, r*d*.258, 0, start, end); ctx.stroke();
  }
  for (let i=0; i<270; i++) {
    const angle=start+rand()*Math.PI, d=(1.17+rand()*1.02)*r;
    circle(ctx, Math.cos(angle)*d, Math.sin(angle)*d*.258, rand()*.58+.22,
      violet ? 'rgba(223,207,249,.63)' : 'rgba(242,205,154,.66)');
  }
  ctx.restore();
}

export function paintPlanetAtlas(seed, worlds) {
  const sprites = new Map();
  for (const site of worlds.filter(p => p.id)) {
    const r=site.r, outer=r*(site.ring!==undefined?2.27:1.42);
    const scale=1.65, side=Math.ceil(outer*2*scale);
    const sheet=newSheet(side,side), ctx=sheet.getContext('2d');
    ctx.translate(side/2,side/2); ctx.scale(scale,scale);
    const halo=ctx.createRadialGradient(0,0,r*.88,0,0,r*1.41);
    halo.addColorStop(0,site.color+'54'); halo.addColorStop(.32, site.color+'17'); halo.addColorStop(1, site.color+'00');
    ctx.fillStyle=halo; ctx.fillRect(-outer,-outer,outer*2,outer*2);
    if (site.ring!==undefined) dustRings(ctx,site,false);
    ctx.drawImage(globeTexture(site,seed),-r,-r,2*r,2*r);
    ctx.save();
    ctx.beginPath(); ctx.arc(0,0,r-.55,0,tau); ctx.clip();
    if (site.ring!==undefined) {
      ctx.rotate(site.ring); ctx.strokeStyle='rgba(41,28,38,.28)'; ctx.lineWidth=r*.10;
      ctx.beginPath(); ctx.ellipse(3,6,r*1.47,r*.40,0,.15,Math.PI-.16); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle=site.color+'a0'; ctx.lineWidth=1.05;
    ctx.beginPath(); ctx.arc(0,0,r-.65,2.95,5.58); ctx.stroke();
    if (site.ring!==undefined) dustRings(ctx,site,true);
    sprites.set(site.id, { sheet, half:side/(2*scale) });
  }
  return sprites;
}
