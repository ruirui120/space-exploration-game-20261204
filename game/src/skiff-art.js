import { polygon, circle, tau, glint } from './pigment.js';

function nacelle(ctx, y) {
  polygon(ctx,[[-25,y-3],[-12,y-5],[8,y-3],[14,y],[3,y+4],[-24,y+4]],'#647679','#14272f',1.2);
  polygon(ctx,[[-20,y-3],[-9,y-4],[5,y-2],[9,y],[-17,y+1]],'#e5d8b7');
  ctx.fillStyle='#bd6945'; ctx.fillRect(-15,y-3.5,5,5);
  ctx.fillStyle='#344d52'; ctx.fillRect(-23,y-3,4,6);
  ctx.fillStyle='#acf3d8'; ctx.fillRect(-25,y-2.4,2.3,5);
}

export function drawSkiff(ctx, x, y, angle, power, phase, scale=1) {
  ctx.save(); ctx.translate(x,y); ctx.rotate(angle); ctx.scale(scale,scale);
  for (const side of [-1,1]) {
    const sy=side*13, length=13+power*(43+6*Math.sin(phase*41+side));
    const flame=ctx.createLinearGradient(-25-length,0,-23,0);
    flame.addColorStop(0,'rgba(87,228,211,0)'); flame.addColorStop(.63,'rgba(90,222,210,.43)');
    flame.addColorStop(1,'rgba(208,255,226,.96)');
    polygon(ctx,[[-23,sy-3.3],[-37,sy-2.5],[-25-length,sy+Math.sin(phase*25+side)*.9],[-37,sy+2.8],[-23,sy+3.3]],flame);
    polygon(ctx,[[-25,sy-1.7],[-26-length*.65,sy],[-25,sy+1.8]],'#d9ffe7bd');
  }
  // Two bifurcated swept hydrofoils surround the long pressure capsule.
  for (const sign of [-1,1]) {
    ctx.save(); ctx.scale(1,sign);
    polygon(ctx,[[15,-2],[1,-12],[-6,-20],[-26,-26],[-19,-14],[-25,-8],[-6,-4]],'#d9d7bc','#192d32',1.5);
    polygon(ctx,[[-3,-12],[-8,-19],[-24,-25],[-18,-16]],'#ef8456');
    polygon(ctx,[[-16,-15],[-10,-13],[-5,-9],[-18,-11]],'#596c6e');
    polygon(ctx,[[-8,-17],[-6,-16],[-14,-24],[-18,-25]],'#729497');
    ctx.strokeStyle='#57696b'; ctx.lineWidth=.75;
    ctx.beginPath(); ctx.moveTo(-14,-21); ctx.lineTo(-7,-14); ctx.lineTo(3,-9); ctx.stroke();
    nacelle(ctx,-12.4);
    ctx.restore();
  }
  polygon(ctx,[[-24,-4],[-17,-7],[4,-8],[19,-5],[32,-1.5],[42,0],[31,2.3],[14,6],[0,8],[-17,6],[-24,3]],'#e9dec4','#25383c',1.2);
  polygon(ctx,[[-18,1],[30,-1],[18,4],[0,7],[-16,5]],'#91968a');
  polygon(ctx,[[5,-6],[17,-4.7],[26,-1],[17,2],[5,2]],'#d5764e');
  polygon(ctx,[[0,-5],[9,-5],[18,-2],[10,1.6],[1,2],[-3,-1]],'#234a53','#fbdbab',.85);
  polygon(ctx,[[1,-4],[9,-3.9],[13,-2.5],[3,-1]],'#85d3ca');
  ctx.fillStyle='#4d6262';
  for (let i=0;i<4;i++) ctx.fillRect(-16+i*3.4,-4,1.6,6);
  ctx.fillStyle='#f9bf79'; ctx.fillRect(-21,-3,3,6);
  ctx.strokeStyle='#c1d5bf'; ctx.lineWidth=.95;
  ctx.beginPath(); ctx.moveTo(29,-1); ctx.lineTo(45,-1); ctx.moveTo(-8,-6); ctx.lineTo(-16,-14); ctx.stroke();
  circle(ctx,-15,-22,1.5,'#ffab73'); circle(ctx,-15,22,1.5,'#a0f8d1');
  ctx.restore();
}

export function drawListeningPost(ctx,x,y,phase) {
  ctx.save(); ctx.translate(x,y);
  const light=ctx.createRadialGradient(0,0,2,0,0,45);
  light.addColorStop(0,'#93f4d838'); light.addColorStop(1,'#6de7d500');
  ctx.fillStyle=light; ctx.fillRect(-45,-45,90,90);
  ctx.rotate(-.34);
  for (let i=0;i<3;i++) {
    ctx.save(); ctx.rotate(tau*i/3);
    polygon(ctx,[[-3,-6],[-3,-24],[-9,-31],[-5,-34],[4,-29],[4,-8]],'#91aca4','#253e48',1.3);
    polygon(ctx,[[-2,-26],[-7,-31],[-5,-32],[4,-28],[4,-24]],'#e7ac7e');
    ctx.fillStyle='#233e4a'; ctx.fillRect(-10,-25,20,5);
    for(let j=-8;j<=8;j+=4){ctx.fillStyle='#84a7a5';ctx.fillRect(j,-24,2.7,3);}
    ctx.restore();
  }
  ctx.strokeStyle='#c6cbb3'; ctx.lineWidth=2.7;
  ctx.beginPath();ctx.ellipse(0,0,19,16,.15,0,tau);ctx.stroke();
  circle(ctx,0,0,10,'#395459');circle(ctx,-1,-2,6.4,'#e1bd88');circle(ctx,0,-1,3.4,'#8ee9ce');
  glint(ctx,0,-1,5.4+Math.sin(phase*2),'#d1ffdf');
  ctx.restore();
}
