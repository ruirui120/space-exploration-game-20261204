import { seededInk, cloud, mist, newSheet, glint, circle, clamp } from './pigment.js';

// A wide painted dust bank moves more slowly than the chart and its planets.
export function exposeStarfield(seed) {
  const width = 1630, height = 850, sky = newSheet(width, height);
  const ctx = sky.getContext('2d'), clouds = newSheet(722, 380);
  const small = clouds.getContext('2d'), pixels = small.createImageData(clouds.width, clouds.height);
  const rnd = seededInk(709021 + (seed >>> 0));
  for (let j=0; j<clouds.height; j++) {
    for (let i=0; i<clouds.width; i++) {
      const x = i/clouds.width, y = j/clouds.height;
      const billow = cloud(x*5+9,y*5+7,3.7);
      const filaments = cloud(x*13+billow*3, y*13-billow*4, 8.2);
      const vein = y - (.90 - .77*x + .10*Math.sin(x*11+1) + .37*(billow-.5));
      const belt = Math.exp(-vein*vein/.026);
      const dust = belt * clamp((billow*.58+filaments*.42-.27)*2.15);
      const tendril = Math.exp(-Math.abs(vein + (filaments-.47)*.19)*36) * billow;
      const warm = Math.exp(-((x-.87)**2/.08 + (y-.3)**2/.075))*filaments;
      const corner = clamp(1-.45*Math.hypot(x-.60,y-.46));
      const p=4*(j*clouds.width+i), grain=(rnd()-.5)*3.0;
      pixels.data[p] = (8+7*billow+11*dust+9*tendril+17*warm)*corner+grain;
      pixels.data[p+1] = (15+10*billow+36*dust+15*tendril+5*warm)*corner+grain;
      pixels.data[p+2] = (25+12*billow+38*dust+15*tendril+8*warm)*corner+grain;
      pixels.data[p+3] = 255;
    }
  }
  small.putImageData(pixels,0,0);
  ctx.drawImage(clouds,0,0,width,height);
  // In this survey atlas interstellar currents leave bathymetric contour lines.
  for (let family=0; family<3; family++) {
    const cx=[1240,465,1440][family], cy=[510,680,85][family];
    for (let j=0; j<25; j++) {
      ctx.beginPath();
      for (let k=0; k<=165; k++) {
        const a=k/165*Math.PI*2, span=j*4.6+52;
        const flow=1+.21*Math.cos(a*3+.7)+.09*Math.sin(a*6+j*.026)+.11*Math.sin(a*4-j*.019);
        const x=cx+Math.cos(a)*span*flow*1.8+Math.sin(a)*span*.57+j*1.26;
        const y=cy+Math.sin(a)*span*flow*.71+j*.37;
        if (!k) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.strokeStyle=j%5===0 ? 'rgba(117,189,179,.17)' : 'rgba(109,175,174,.085)';
      ctx.lineWidth=j%5===0?.9:.65; ctx.stroke();
    }
  }
  for (let i=0; i<2450; i++) {
    const x=rnd()*width,y=rnd()*height;
    const intensity=Math.pow(rnd(),3.8), size=.26+intensity*1.15;
    const warm=rnd()<.16;
    const color=warm ? `rgba(255,204,160,${.12+intensity*.74})` : `rgba(186,221,228,${.15+intensity*.73})`;
    if (size>1.34 && i%3===0) {
      const r=3.4+rnd()*3.5, glow=ctx.createRadialGradient(x,y,0,x,y,r*1.7);
      glow.addColorStop(0,'rgba(170,224,224,.25)'); glow.addColorStop(1,'rgba(120,197,220,0)');
      ctx.fillStyle=glow; ctx.fillRect(x-r*2,y-r*2,4*r,4*r);
      glint(ctx,x,y,r,color);
    } else circle(ctx,x,y,size,color);
  }
  for (let i=0; i<440; i++) {
    const t=rnd(), x=300+t*1190+(rnd()-.5)*80;
    const y=height*(.86-.68*t)+68*Math.sin(t*10)+(rnd()-.5)*66;
    circle(ctx,x,y,.28+rnd()*.7,`rgba(168,206,208,${.1+mist(t*5,1)*.34})`);
  }
  return sky;
}
