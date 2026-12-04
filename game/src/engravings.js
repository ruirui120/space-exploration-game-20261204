import { tau, clamp, seededInk, polygon, circle, glint } from './pigment.js';
import { sites } from './world.js';

// Lettering cut expressly for the expedition's flight case.
const letters = {
  B:[55,'M0 0H43L54 10V25L47 31L55 38V53L45 63H0Z M15 12V25H36L39 22V15L36 12Z M15 37V51H36L40 47V41L36 37Z'],
  R:[60,'M0 0H44L55 11V32L44 42L59 63H40L24 42H15V63H0Z M15 13V29H36L40 25V17L36 13Z'],
  I:[19,'M1 0H18V63H1Z'],
  N:[59,'M0 0H17L43 37V0H58V63H41L15 26V63H0Z'],
  E:[51,'M0 0H50V13H16V25H44V38H16V50H51V63H0Z'],
  W:[81,'M0 0H17L25 41L35 13H47L56 41L64 0H81L66 63H49L40 37L31 63H14Z'],
  A:[62,'M20 0H43L63 63H46L42 49H20L16 63H-1Z M24 36H38L31 13Z'],
  K:[60,'M0 0H16V27L40 0H60L33 30L60 63H39L17 36H16V63H0Z']
};

export function letterpressTitle(canvas) {
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();ctx.scale(2,2);
  function word(line,x,y,width,hue) {
    const natural=[...line].reduce((n,c)=>n+letters[c][0]+4, -4);
    ctx.save();ctx.translate(x,y);ctx.scale(width/natural,1.12);ctx.transform(1,0,-.13,1,0,0);
    ctx.fillStyle=hue;
    for(const char of line){
      ctx.fill(new Path2D(letters[char][1]),'evenodd');ctx.translate(letters[char][0]+4,0);
    }
    ctx.restore();
  }
  word('BRINE',12,4,334,'#f5ebcf');
  word('WAKE',12,83,291,'#a5e0c9');
  for(let i=0;i<3;i++){
    polygon(ctx,[[321+i*10,85],[327+i*10,85],[310+i*10,151],[304+i*10,151]],['#91cbb8','#648e83','#486960'][i]);
  }
  ctx.restore();
}

export function officeSeal(canvas) {
  const c=canvas.getContext('2d');c.scale(2,2);c.translate(17.5,16.5);
  c.strokeStyle='#a4dfc8';c.lineWidth=1.65;
  for(let j=0;j<3;j++){
    c.beginPath();c.moveTo(-15+j*3,5+j*3);c.quadraticCurveTo(-5,7+j*3,0,1+j*3);
    c.quadraticCurveTo(7,-4+j*3,15-j*3,-3+j*3);c.stroke();
  }
  polygon(c,[[-12,2],[0,-13],[11,-4],[5,-3],[0,-8],[-6,0]],'#edcf9f');
  circle(c,9,-11,1.7,'#dd986e');
}

function hair(ctx,points,color,width=1) {
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
}

function tidecomb(c) {
  c.save();c.rotate(-.19);
  for(let i=0;i<63;i++){
    const f=i/62,a=-2.85+f*2.50,r=35+Math.sin(f*Math.PI)*26+Math.sin(i*2.3)*2;
    const x=Math.cos(a)*r*1.14,y=27+Math.sin(a)*r;
    const light=(1+Math.cos(i*1.35))*.5;
    c.beginPath();c.moveTo(-4,28);c.quadraticCurveTo(x*.45,y*.45+3,x,y);
    c.strokeStyle=`rgb(${98+92*light},${74+58*light},${44+36*light})`;c.lineWidth=2.4;c.stroke();
    circle(c,x,y,1.3,'#645e46');
  }
  for(let k=0;k<8;k++){
    const pts=[];
    for(let i=0;i<64;i++){const f=i/63,a=-2.85+f*2.50,r=(35+Math.sin(f*Math.PI)*26)*(k+1)/9;pts.push([Math.cos(a)*r*1.14,27+Math.sin(a)*r]);}
    hair(c,pts,'#5e583c83',.6);
  }c.restore();
}

function polyps(c) {
  for(let i=0;i<7;i++){
    const t=i/6,x=-45+15*i,y=-22+Math.cos(3.4*t)*11+Math.sin(i*7)*6, base=4*Math.sin(i);
    c.strokeStyle=i%2?'#286f70':'#5c9281';c.lineWidth=3;
    c.beginPath();c.moveTo(base,40);c.bezierCurveTo(base+13,23,x-7,y+22,x,y+7);c.stroke();
    c.beginPath();c.moveTo(x-9,y);c.quadraticCurveTo(x,y+30,x+9,y);c.fillStyle='#72aa96';c.fill();c.strokeStyle='#3b746b';c.lineWidth=1;c.stroke();
    c.beginPath();c.ellipse(x,y,9,3.5,-.1,0,tau);c.fillStyle='#e6dcb8';c.fill();c.stroke();
    for(let j=-5;j<=5;j+=2.5)hair(c,[[x+j,y+2],[x+j*.32,y+10]],'#487a69',.65);
  }
}

function violetFan(c) {
  const rand=seededInk(8900);
  function branch(x,y,angle,size,depth) {
    const a=angle+(rand()-.5)*.26;
    const ex=x+Math.cos(a)*size,ey=y+Math.sin(a)*size;
    hair(c,[[x,y],[ex,ey]],['#8a556a','#986779','#a17586','#97657c','#784c64','#563f55'][depth],.52+depth*.45);
    if(!depth){circle(c,ex,ey,.9,'#563f55');return;}
    branch(ex,ey,a-.29-rand()*.14,size*(.70+rand()*.15),depth-1);
    branch(ex,ey,a+.28+rand()*.19,size*(.70+rand()*.15),depth-1);
  }
  for(let i=0;i<8;i++)branch((i-3.5)*.6,36,-Math.PI*.5+(i-3.5)*.22,20,5);
}

function loomFern(c) {
  const stem=[];
  for(let i=0;i<=36;i++){
    const t=i/36,x=-28+50*t+10*Math.sin(t*3.2),y=42-84*t;stem.push([x,y]);
    if(i%2 || i<2)continue;
    for(const sign of [-1,1]){
      const span=(6+31*Math.sin(Math.PI*t)**.74)*(sign===1?.82:1),ey=y-8-9*t;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+sign*span*.7,y-2,x+sign*span,ey);
      c.quadraticCurveTo(x+sign*span*.53,ey-3,x,y);
      c.fillStyle=i%4?'#77915c':'#567954';c.fill();c.strokeStyle='#405e43';c.lineWidth=.7;c.stroke();
      hair(c,[[x,y],[x+sign*span*.9,ey+.5]],'#c4bc87',.65);
    }
  }
  hair(c,stem,'#3e6146',2);
}

function cathedralWhelk(c) {
  c.save();c.rotate(-.36);c.scale(1.25,1);
  const origin=[-5,-2];
  for(let j=0;j<610;j++){
    const a=-Math.PI*3.65+j/609*Math.PI*4.79,r=4.4*Math.exp((a+Math.PI*3.65)*.146);
    const inner=r*.64,outer=r*(1+.028*Math.cos(j*.46));
    const curve=[];const light=.5+.5*Math.sin(j*.68);
    for(let i=0;i<=14;i++){
      const t=i/14,rad=inner+(outer-inner)*t,twist=.22*Math.sin(Math.PI*t);
      curve.push([origin[0]+Math.cos(a+twist)*rad,origin[1]+Math.sin(a+twist)*rad*.92]);
    }
    hair(c,curve,`rgb(${91+light*75},${69+light*64},${88+light*58})`,1.55);
    if(j%4===0)hair(c,curve.slice(8), '#d2b99d',.85);
    if(j%20===0)hair(c,curve,'#5b4a5a',1);
  }
  c.restore();
}

function lanternMedusa(c) {
  for(let i=0;i<11;i++){
    const start=(i-5)*6.4,pts=[];
    for(let j=0;j<=58;j++){const t=j/58;pts.push([start+Math.sin(t*7+i*.8)*(2+6*t)+t*t*12,4+t*(26+18*Math.cos(i*.7)**2)]);}
    hair(c,pts,i%2?'#997858':'#6e8273',i%2?1.05:1.8);
  }
  c.beginPath();c.moveTo(-38,3);c.bezierCurveTo(-38,-46,27,-52,39,-1);c.quadraticCurveTo(0,16,-38,3);
  c.fillStyle='#c6a37a';c.fill();c.strokeStyle='#79654f';c.stroke();
  for(let i=-17;i<=17;i++){
    const t=i/18;c.beginPath();c.moveTo(0,-34);c.bezierCurveTo(t*24,-32,t*30,-20,t*39,6-Math.abs(t)*5);
    c.strokeStyle=i%3===0?'#8b735a':'#e2cb9b';c.lineWidth=.85;c.stroke();
  }
  for(let i=0;i<15;i++)circle(c,-34+i*4.8,3+Math.sin(i/14*Math.PI)*4,1.3,'#f0dca1');
}

const studies=[null,tidecomb,polyps,violetFan,loomFern,cathedralWhelk,lanternMedusa];
export function drawFieldPlate(canvas,site) {
  const c=canvas.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,320,125);
  c.save();c.strokeStyle='#596e5830';c.lineWidth=.55;
  for(let x=7;x<319;x+=12){c.beginPath();c.moveTo(x,4);c.lineTo(x,117);c.stroke();}
  for(let y=9;y<120;y+=12){c.beginPath();c.moveTo(4,y);c.lineTo(316,y);c.stroke();}
  c.strokeStyle='#435c4c80';c.lineWidth=.8;
  for(const x of [7,312])for(const y of [8,115]){
    hair(c,[[x-3,y],[x+3,y]],'#516656',.7);hair(c,[[x,y-3],[x,y+3]],'#516656',.7);
  }
  c.save();c.translate(151,64);c.scale(1.3,1.15);studies[site.id](c);c.restore();
  c.fillStyle='#486256';c.font='8px monospace';c.fillText('FIG. 0'+site.id,14,20);
  c.fillText(site.hz+' Hz',253,31);c.fillText('10 mm',259,103);
  hair(c,[[251,34],[238,34],[211,51]],'#5e70618c',.8);hair(c,[[260,109],[292,109]],'#536b5a',1);
  for(let i=0;i<5;i++)hair(c,[[260+i*8,106],[260+i*8,110]],'#536b5a',.7);
  c.restore();
}

export function drawChorusImprint(canvas,state) {
  const c=canvas.getContext('2d'),cx=290,cy=209;
  c.clearRect(0,0,580,440);c.save();c.translate(cx,cy);
  const ids=[...state.voices].sort((a,b)=>a-b), won=state.mode==='complete';
  const halo=c.createRadialGradient(0,0,0,0,0,190);
  halo.addColorStop(0,'#44716050');halo.addColorStop(.7,'#366a5b2b');halo.addColorStop(1,'#17342e00');
  c.fillStyle=halo;c.fillRect(-200,-200,400,400);
  function ring(r,color,width=1) {c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(0,0,r,0,tau);c.stroke();}
  ring(153,'#b5cdb944');ring(145,'#a9bdaa91',.8);ring(43,'#b0cab869');
  for(let i=0;i<120;i++){
    const a=tau*i/120,r=i%10===0?159:i%5===0?155:151;
    hair(c,[[Math.cos(a)*148,Math.sin(a)*148],[Math.cos(a)*r,Math.sin(a)*r]],i%5===0?'#aec6b4':'#6c928774',.8);
  }
  for(let voice=1;voice<=6;voice++){
    const place=sites[voice],has=state.voices.has(voice),base=43+voice*14.2;
    for(let k=0;k<5;k++){
      const pts=[];
      for(let j=0;j<=780;j++){
        const a=j/780*tau,env=.28+.72*(.5+.5*Math.sin(3*a+voice))**2;
        const r=base+k*1.4+(has?1:0)*env*(4*Math.sin(a*(voice+2)+k*.35)+3.5*Math.sin(a*(voice+9)-k*.12)+3*Math.sin(a*(21+voice*3)));
        pts.push([r*Math.cos(a),r*Math.sin(a)]);
      }
      hair(c,pts,has?place.color+['9a','8e','b7','8e','60'][k]:'#5e71612f',.85);
    }
    const a=-Math.PI/2+(voice-1)*tau/6,side=Math.cos(a)>=0?1:-1;
    const x=Math.cos(a)*163,y=Math.sin(a)*163;
    circle(c,x,y,2.4,has?place.color:'#78938a');
    c.fillStyle=has?place.color:'#80958c';c.font='10px monospace';
    c.textAlign=Math.abs(Math.cos(a))<.1?'center':side>0?'left':'right';
    c.fillText(has?place.hz+' Hz':'—',x+(Math.abs(Math.cos(a))<.1?0:8*side),y+(a<0?-7:12));
  }
  glint(c,0,-10,10,won?'#edc792':'#83a394');c.fillStyle='#f0e5c8';c.font='bold 15px monospace';c.textAlign='center';
  c.fillText(ids.length+' / 6',0,17);
  c.font='10px monospace';c.fillStyle='#97b9a9';c.letterSpacing='2px';c.fillText('CHORUS IMPRINT',0,203);c.letterSpacing='0px';
  c.restore();
}
