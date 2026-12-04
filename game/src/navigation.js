import { sites, tideways, lanePoint } from './world.js';
import { circle, polygon, tau } from './pigment.js';

const bounds = { left:-260, right:2070, top:-442, bottom:440 };
const position = (p,w,h,pad) => ({
  x:pad+(p.x-bounds.left)/(bounds.right-bounds.left)*(w-2*pad),
  y:pad+(p.y-bounds.top)/(bounds.bottom-bounds.top)*(h-2*pad)
});

export function atlasPoint(id, w, h, pad) { return position(sites[id],w,h,pad); }

export function drawNavigation(ctx, state, sprites, width, height, full = false) {
  const pad=full ? 36 : 9, point=p=>position(p,width,height,pad);
  ctx.clearRect(0,0,width,height);
  ctx.save();
  ctx.strokeStyle=full?'#76999823':'#76999818';ctx.lineWidth=.7;
  for(let x=pad;x<width-pad;x+=full?42:16) {
    ctx.beginPath();ctx.moveTo(x,5);ctx.lineTo(x,height-5);ctx.stroke();
  }
  for(let y=pad;y<height-pad;y+=full?42:16) {
    ctx.beginPath();ctx.moveTo(5,y);ctx.lineTo(width-5,y);ctx.stroke();
  }
  if(full) {
    ctx.font='10px "Courier New",monospace';
    for(const [i,zone] of ['INLET','PASSAGE','ABYSS'].entries()) {
      const x=point({x:[-155,690,1425][i],y:0}).x;
      ctx.fillStyle='#87a5a5';ctx.fillText('0'+(i+1)+' / '+zone,x,18);
      if(i) {ctx.fillStyle='#a5cebc38';ctx.fillRect(x-12,6,1,height-12);}
    }
  }
  for (const lane of tideways) {
    const active=state.decoded.has(lane[0])||state.decoded.has(lane[1]);
    ctx.strokeStyle=active?'#82cebaaa':'#83929e6e';
    ctx.lineWidth=full?1.4:.9;ctx.setLineDash(active?[]:full?[3,5]:[1.5,3]);
    ctx.beginPath();
    for(let i=0;i<=16;i++){
      const p=point(lanePoint(lane,i/16));
      if(!i)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);
  if (!full) {
    const low=point({x:state.camera.x-615,y:state.camera.y-257});
    const high=point({x:state.camera.x+665,y:state.camera.y+280});
    ctx.fillStyle='#87bba908'; ctx.strokeStyle='#a5d4c752';ctx.lineWidth=.75;
    ctx.fillRect(low.x,low.y,high.x-low.x,high.y-low.y);
    ctx.strokeRect(low.x,low.y,high.x-low.x,high.y-low.y);
  }
  for(const place of sites) {
    const p=point(place), selected=place.id===(full?state.chartFocus:state.target);
    if (full && place.id) {
      const sprite=sprites.get(place.id), scale=(place.id===1?20:16)/place.r;
      ctx.drawImage(sprite.sheet,p.x-sprite.half*scale,p.y-sprite.half*scale,2*sprite.half*scale,2*sprite.half*scale);
    } else if(place.id===0) {
      const r=full?7:3.2;
      polygon(ctx,[[p.x,p.y-r],[p.x+r,p.y],[p.x,p.y+r],[p.x-r,p.y]],'#a7ead4');
    } else circle(ctx,p.x,p.y,selected?3:2.35,place.color);
    if(selected) {
      ctx.strokeStyle='#e8e3c8';ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(p.x,p.y,full?25:5.6,0,tau);ctx.stroke();
    }
    if(full) {
      ctx.font='bold 12px Arial,sans-serif';ctx.textAlign='center';
      ctx.fillStyle=state.voices.has(place.id)?'#a0e8c8':'#edead7';
      ctx.fillText(place.name,p.x,p.y+33);
      if(state.voices.has(place.id)) {
        ctx.font='9px monospace';ctx.fillText('RECORDED',p.x,p.y+46);
      }
    }
  }
  const ship=point(state.ship);
  ctx.translate(ship.x,ship.y);ctx.rotate(state.ship.angle);
  const r=full?7:4.3;
  polygon(ctx,[[r,0],[-r,-r*.65],[-r*.53,0],[-r,r*.65]],'#fff0cd','#0a1920',.8);
  ctx.restore();
}
