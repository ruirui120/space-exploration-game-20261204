import { sites, tideways, lanePoint, reachAt } from './world.js';
import { exposeStarfield } from './starfield.js';
import { paintPlanetAtlas } from './planets.js';
import { circle, glint, polygon, tau, seededInk, clamp } from './pigment.js';
import { drawSkiff, drawListeningPost } from './skiff-art.js';

const center={x:615,y:318};
export const toScreen=(s,p)=>({x:p.x-s.camera.x+center.x,y:p.y-s.camera.y+center.y});
export const toSpace=(s,x,y)=>({x:x+s.camera.x-center.x,y:y+s.camera.y-center.y});

function arc(ctx,x,y,rx,ry,tilt,a,b,color,width=1) {
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,tilt,a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}

function siteLegend(ctx,p,site,s) {
  const station=!site.id, ring=site.ring!==undefined, recorded=s.voices.has(site.id);
  const x=station?p.x+41:p.x-(ring?51:32);
  const y=station?p.y+4:p.y+site.r+(ring?43:27);
  ctx.save();
  ctx.strokeStyle=site.color+'a0';ctx.lineWidth=.8;
  ctx.beginPath();ctx.moveTo(station?p.x+21:p.x-5,station?p.y-6:y-29);
  ctx.lineTo(x-8,y-6);ctx.lineTo(x-2,y-6);ctx.stroke();
  ctx.shadowColor='#08131b';ctx.shadowBlur=4;
  ctx.font=(ring?'bold 18px':'bold 14px')+' Arial,sans-serif';
  ctx.fillStyle='#f2e9d3';ctx.letterSpacing=ring?'1.8px':'1.2px';
  ctx.fillText(site.name.toUpperCase(),x+5,y);
  ctx.font='10px "Courier New",monospace';ctx.letterSpacing='.7px';
  ctx.fillStyle=site.color;
  ctx.fillText((recorded?'✓ RECORDED':station?'⌂ HOME BEACON':('0'+site.id+' / '+site.kind.toUpperCase())),x+5,y+16);
  ctx.restore();
}

function orbitalMarks(ctx,p,site,s) {
  const r=site.r;
  if(site.ring!==undefined) {
    arc(ctx,p.x,p.y,r*2.43,r*.74,site.ring,-2.85,2.42,'#e0c39936',.85);
    arc(ctx,p.x,p.y,r*2.70,r*1.44,site.ring*.6,3.3,6.05,'#afc1af33',.8);
    for(let i=0;i<8;i++) {
      const a=3.35+i*.33,cos=Math.cos(site.ring*.6),sin=Math.sin(site.ring*.6);
      const x=Math.cos(a)*r*2.70,y=Math.sin(a)*r*1.44;
      circle(ctx,p.x+cos*x-sin*y,p.y+sin*x+cos*y,i%3===0?1.8:.8,'#c2cfbb7d');
    }
  }
  if(s.target!==site.id || !site.id) return;
  for(let k=0;k<4;k++) {
    const a=.25+k*Math.PI/2;
    arc(ctx,p.x,p.y,r+14,r+14,0,a,a+.19,site.color+'a6',1.3);
  }
}

function drawMoon(ctx,p,site,phase) {
  if(!site.moon) return;
  const a=phase*.033+site.id*2.7+1.04, r=site.r;
  const mx=p.x+Math.cos(a)*r*1.95, my=p.y+Math.sin(a)*r*.88;
  const size=r*.115;
  const g=ctx.createRadialGradient(mx-size*.45,my-size*.52,0,mx+size*.2,my+size*.1,size*1.13);
  g.addColorStop(0,'#e0d5ba');g.addColorStop(.41,'#b3ab96');g.addColorStop(.70,'#6a6869');g.addColorStop(1,'#1b2632');
  circle(ctx,mx,my,size,g);
  const rng=seededInk(210+site.id);
  for(let i=0;i<12;i++) {
    const angle=rng()*tau, dist=rng()*size*.8;
    circle(ctx,mx+Math.cos(angle)*dist,my+Math.sin(angle)*dist,rng()*size*.16+.4,'#3740484a');
  }
}

function chartLanes(ctx,s) {
  for(const lane of tideways) {
    const begin=toScreen(s,sites[lane[0]]),end=toScreen(s,sites[lane[1]]);
    if(Math.max(begin.x,end.x)<-130||Math.min(begin.x,end.x)>1410)continue;
    const lit = s.decoded.has(lane[0])||s.decoded.has(lane[1]);
    ctx.strokeStyle=lit?'#81d3b94a':'#97bbb332';ctx.lineWidth=lit?1.1:.85;
    ctx.setLineDash(lit?[5,7]:[2,8]);ctx.lineDashOffset=lit?-s.phase*3:0;
    ctx.beginPath();
    for(let i=0;i<=30;i++) {
      const p=toScreen(s,lanePoint(lane,i/30));
      if(!i)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);
    }
    ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;
    if(lit) {
      for(const t of [.30,.62,.78]) {
        const p=toScreen(s,lanePoint(lane,t)),q=toScreen(s,lanePoint(lane,t+.01));
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(q.y-p.y,q.x-p.x));
        ctx.strokeStyle='#91c8b580';ctx.beginPath();ctx.moveTo(-3,-2.3);ctx.lineTo(1,0);ctx.lineTo(-3,2.3);ctx.stroke();ctx.restore();
      }
    }
  }
}

function hydrophonePulse(ctx,s) {
  if(!s.scan)return;
  const scan=s.scan,ship=toScreen(s,s.ship), target=toScreen(s,sites[scan.id]);
  const max=Math.hypot(ship.x-target.x,ship.y-target.y)+sites[scan.id].r;
  for(let i=0;i<3;i++){
    const t=(scan.progress*2.3+i/3)%1;
    const alpha=(1-t)*.6;
    arc(ctx,ship.x,ship.y,max*t+.1,max*t+.1,0,0,tau,`rgba(117,241,216,${alpha})`,i===0?1.8:1);
  }
  const bearing=Math.atan2(target.y-ship.y,target.x-ship.x);
  const wedge=ctx.createRadialGradient(ship.x,ship.y,2,ship.x,ship.y,Math.max(4,max));
  wedge.addColorStop(0,'#97f4cd05');wedge.addColorStop(.85,'#9dffe229');wedge.addColorStop(1,'#9dffe200');
  ctx.beginPath();ctx.moveTo(ship.x,ship.y);ctx.arc(ship.x,ship.y,max,bearing-.13,bearing+.13);ctx.closePath();ctx.fillStyle=wedge;ctx.fill();
  const r=sites[scan.id].r+21;
  arc(ctx,target.x,target.y,r,r,0,-Math.PI/2,-Math.PI/2+tau*scan.progress,'#a7f2d3',2.7);
}

function helmTrail(ctx,s) {
  const ship=s.ship;
  if(ship.wake.length<2)return;
  ctx.lineCap='round';
  for(let i=1;i<ship.wake.length;i++){
    const p=toScreen(s,ship.wake[i-1]),q=toScreen(s,ship.wake[i]);
    const life=clamp(1-(s.elapsed-ship.wake[i].t)/1.9);
    ctx.lineWidth=.6+life*2;ctx.strokeStyle=`rgba(112,216,203,${life*.45})`;
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
    if(i%3===0)circle(ctx,p.x,p.y,1,'#93ddc68c');
  }
  ctx.lineCap='butt';
}

function distantBearing(ctx,s) {
  if(s.mode!=='flight' || s.overlay)return;
  const site=sites[s.target],p=toScreen(s,site);
  if(p.x>53&&p.x<1228&&p.y>90&&p.y<565)return;
  const dx=p.x-center.x,dy=p.y-center.y;
  const t=Math.min(552/(Math.abs(dx)||1),(dy<0?221:207)/(Math.abs(dy)||1),1);
  const x=center.x+dx*t,y=center.y+dy*t;
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
  polygon(ctx,[[8,0],[-3,-4],[-1,0],[-3,4]],site.color);ctx.restore();
  ctx.font='bold 11px monospace';ctx.textAlign=dx>0?'right':'left';ctx.fillStyle='#eedfc7';
  ctx.fillText(site.name+' · '+Math.round(Math.hypot(dx,dy))+' u',x+(dx>0?-12:12),y+4);ctx.textAlign='left';
}

export function chartRenderer(canvas,seed) {
  const art=paintPlanetAtlas(seed,sites),sky=exposeStarfield(seed),ctx=canvas.getContext('2d',{alpha:false});
  const ratio=Math.min(2,window.devicePixelRatio||1);
  canvas.width=1280*ratio;canvas.height=720*ratio;
  function draw(s) {
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.fillStyle='#0a141e';ctx.fillRect(0,0,1280,720);
    ctx.drawImage(sky,-46-s.camera.x*.118,-65-s.camera.y*.105);
    // Fiducials are fixed to chart coordinates and move with the sounding grid.
    const ox=((center.x-s.camera.x)%160+160)%160,oy=((center.y-s.camera.y)%136+136)%136;
    ctx.strokeStyle='#9cb6b734';ctx.lineWidth=.7;ctx.beginPath();
    for(let x=ox;x<1280;x+=160)for(let y=oy;y<660;y+=136){
      ctx.moveTo(x-3.2,y);ctx.lineTo(x+3.2,y);ctx.moveTo(x,y-3.2);ctx.lineTo(x,y+3.2);
    }
    ctx.stroke();
    chartLanes(ctx,s);
    for(const site of sites){
      const p=toScreen(s,site);
      if(p.x<-270||p.x>1550||p.y<-180||p.y>820)continue;
      if(site.id) {
        orbitalMarks(ctx,p,site,s);
        const {sheet,half}=art.get(site.id);
        ctx.drawImage(sheet,p.x-half,p.y-half,2*half,2*half);
        drawMoon(ctx,p,site,s.phase);
      } else {
        arc(ctx,p.x,p.y,45,45,0,-1.6,3.7,'#84bead65',1);
        drawListeningPost(ctx,p.x,p.y,s.phase);
      }
      siteLegend(ctx,p,site,s);
    }
    hydrophonePulse(ctx,s);helmTrail(ctx,s);
    const p=toScreen(s,s.ship),title=s.mode==='title';
    drawSkiff(ctx,p.x,p.y,s.ship.angle,title?.76:s.ship.power,s.phase,title?1.23:1.13);
    if(title || (!s.overlay && !s.scan)) {
      ctx.strokeStyle='#9bc8b779';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(p.x+10,p.y+18);
      ctx.lineTo(p.x+21,p.y+33);ctx.lineTo(p.x+31,p.y+33);ctx.stroke();
      ctx.fillStyle='#a2d0c1';ctx.font='10px "Courier New",monospace';ctx.fillText('WREN–09',p.x+36,p.y+36);
    }
    if(s.mode==='flight'&&reachAt(s.ship.x)===2) {
      glint(ctx,1195-s.camera.x*.02,97,5,'#e0b7df9c');
    }
    distantBearing(ctx,s);
  }
  return { draw, sprites:art };
}
