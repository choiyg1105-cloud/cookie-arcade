'use strict';
// A playable redraw of the supplied forest screenshot. Coordinates, physics and
// art below are an adaptation, not extracted official stage or animation data.
const forestCourse = [
  {x:-400,end:560,y:265}, {x:480,end:1320,y:390},
  {x:1410,end:1960,y:390}, {x:2010,end:2470,y:330},
  {x:2550,end:3040,y:290}, {x:2960,end:4200,y:390},
  {x:4290,end:5100,y:350,style:'waffle'}
];
const forestHazards = [
  {x:455,y:265,type:'plant'}, {x:820,y:390,type:'hive'},
  {x:925,y:390,type:'hive'}, {x:1130,y:390,type:'plant'},
  {x:1630,y:390,type:'plant'}, {x:1810,y:390,type:'hive'},
  {x:2260,y:330,type:'plant'}, {x:2740,y:290,type:'hive'},
  {x:2850,y:290,type:'hive'}, {x:3300,y:390,type:'plant'},
  {x:3520,y:390,type:'hive'}, {x:3660,y:390,type:'hive'},
  {x:3940,y:390,type:'plant'}, {x:4680,y:350,type:'plant'}
];
const forestBase = {reset,openGame,stop};
let forestPaused=false;
const forestPad=document.createElement('div');forestPad.className='forest-pad';forestPad.hidden=true;
forestPad.innerHTML='<button class="forest-jump" aria-label="점프, 두 번 누르면 2단 점프">Jump</button><button class="forest-slide" aria-label="누르고 있는 동안 슬라이드">Slide</button><button class="forest-pause" aria-label="일시 정지">Ⅱ</button><div class="forest-pause-screen" hidden><strong>PAUSED</strong><button class="forest-resume">계속 달리기 ▶</button></div>';
document.querySelector('.canvas-wrap').append(forestPad);
const forestJump=forestPad.querySelector('.forest-jump'),forestSlide=forestPad.querySelector('.forest-slide'),forestPause=forestPad.querySelector('.forest-pause'),forestPauseScreen=forestPad.querySelector('.forest-pause-screen');
function releaseForestSlide(){state.slide=false;forestSlide.classList.remove('pressed')}
forestJump.addEventListener('pointerdown',e=>{e.preventDefault();if(!forestPaused)jump();forestJump.classList.add('pressed');forestJump.setPointerCapture(e.pointerId)});
forestJump.addEventListener('pointerup',()=>forestJump.classList.remove('pressed'));
forestJump.addEventListener('pointercancel',()=>forestJump.classList.remove('pressed'));
forestJump.onclick=e=>{if(e.detail===0&&!forestPaused)jump()};
forestSlide.addEventListener('pointerdown',e=>{e.preventDefault();if(!running||forestPaused)return;state.slide=true;forestSlide.classList.add('pressed');forestSlide.setPointerCapture(e.pointerId)});
forestSlide.addEventListener('pointerup',releaseForestSlide);forestSlide.addEventListener('pointercancel',releaseForestSlide);forestSlide.addEventListener('lostpointercapture',releaseForestSlide);
forestSlide.onkeydown=e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(running)state.slide=true}};forestSlide.onkeyup=releaseForestSlide;forestSlide.onblur=releaseForestSlide;
function pauseForest(){if(mode!==0||!state.forest)return;if(forestPaused){forestPaused=false;forestPauseScreen.hidden=true;running=true;last=performance.now();frame=requestAnimationFrame(loop);canvas.focus()}else if(running){forestPaused=true;running=false;cancelAnimationFrame(frame);keys.clear();releaseForestSlide();forestPauseScreen.hidden=false}}
forestPause.onclick=pauseForest;forestPad.querySelector('.forest-resume').onclick=pauseForest;
stop=function(){forestBase.stop();forestPaused=false;forestPauseScreen.hidden=true;releaseForestSlide()};
reset=function(){forestBase.reset();if(mode!==0)return;state.forest={foot:265,vy:0,grounded:true,t:.0,hit:0,falls:0,hint:'',hintTime:0};state.y=0;state.jumps=0;state.objects=[];
  for(const p of forestCourse){const from=Math.max(235,p.x+50),to=p.end-30;for(let x=from;x<to;x+=34){const hazard=forestHazards.find(h=>Math.abs(h.x-x)<120&&h.y===p.y);let y=p.y-61;if(hazard?.type==='plant')y-=Math.sin(Math.max(0,1-Math.abs(x-hazard.x)/140)*Math.PI/2)*92;if(hazard?.type==='hive')y=p.y-23;state.objects.push({world:x,x,y,type:'jelly',taken:false})}}
  // Visible jump arcs across each gap, instead of random mid-air scatter.
  for(let i=1;i<forestCourse.length;i++){const a=forestCourse[i-1],b=forestCourse[i];if(b.x<a.end)continue;for(let j=0;j<5;j++){const x=a.end-32+j*(b.x-a.end+64)/4;state.objects.push({world:x,x,y:Math.min(a.y,b.y)-57-Math.sin(j/4*Math.PI)*65,type:'jelly',taken:false})}}
  for(let x=310;x<4900;x+=290){const p=forestCourse.find(p=>x>=p.x&&x<p.end);if(p)state.objects.push({world:x+12,x:x+12,y:p.y-30,type:'coin',taken:false})}
  // The Shorts shows tight clusters of face jellies over waffle tiles.
  for(const x of [4370,4495,4725,4820]){
    for(let row=0;row<2;row++)for(let col=0;col<3;col++){
      const world=x+col*18+(row%2)*9;
      const lift=Math.max(0,80-Math.abs(world-4680));
      state.objects.push({world,x:world,y:302-row*20-lift,type:'jelly',shape:'bear',taken:false});
    }
  }
};
authenticInfo[0].input='용감한 쿠키로 달립니다. Jump / Space / ↑로 2단 점프, Slide / ↓는 꾹 누르기. 발판 사이를 넘고 벌집 아래로 지나가세요.';
authenticInfo[0].scope='제공된 숲 화면을 바탕으로 초록 언덕·꽃·잔디 발판·벌집을 그렸습니다. 코스 후반의 와플 발판과 곰젤리 배열은 떼탈출 영상의 황금빛 구간을 참고했습니다.';
authenticInfo[0].limit='스크린샷 기준의 재구성입니다. 공식 스테이지 좌표·스프라이트 애니메이션·충돌 판정·체력 수치를 추출한 복제는 아닙니다.';
openGame=function(n){forestBase.openGame(n);const yes=mode===0;document.querySelector('#play').classList.toggle('forest-mode',yes);forestPad.hidden=!yes;forestPaused=false;forestPauseScreen.hidden=true;if(yes){scopeInfo.textContent='제공해주신 숲 화면을 참고해 재구성한 코스 · 캐릭터: 용감한 쿠키';$('#ready > span').textContent='JUMP & SLIDE';$('#ready h2').textContent='용감한 쿠키와 숲을 달려요';$('#gameStatus').textContent='짧게 점프, 두 번 눌러 2단 점프 · 벌집 밑에서는 슬라이드를 꾹!';}draw()};
jump=function(){if(!running||mode!==0||forestPaused||!state.forest||state.jumps>=2)return;const f=state.forest;state.slide=false;f.vy=state.jumps===0?-560:-500;f.grounded=false;state.jumps++;state.vy=-f.vy;beep(610+state.jumps*90)};
function forestDamage(reason){if(state.invincible>0)return;state.auth.energy=Math.max(0,state.auth.energy-6);state.invincible=1.1;state.flash=.12;state.forest.hit=.2;state.forest.hint=reason;state.forest.hintTime=1.2;beep(140)}
updateAuthenticRun=function(dt){const f=state.forest,a=state.auth;if(!f)return;const prev=f.foot;f.t+=dt;f.hit=Math.max(0,f.hit-dt);f.hintTime=Math.max(0,f.hintTime-dt);a.distance+=250*dt;a.energy=Math.max(0,a.energy-1.55*dt);const world=160+a.distance;
  f.vy+=1480*dt;f.foot+=f.vy*dt;f.grounded=false;
  if(f.vy>=0)for(const p of forestCourse){if(world+14>p.x&&world-14<p.end&&prev<=p.y+3&&f.foot>=p.y){f.foot=p.y;f.vy=0;f.grounded=true;state.jumps=0;break}}
  const crouch=state.slide&&f.grounded,height=crouch?31:76;
  for(const h of forestHazards){if(Math.abs(h.x-world)>37)continue;const top=h.type==='plant'?h.y-48:90,bottom=h.type==='plant'?h.y:h.y-43;if(f.foot>top+6&&f.foot-height<bottom-5)forestDamage(h.type==='hive'?'벌집 아래에서는 Slide를 꾹!':'장애물은 Jump로 넘어요!')}
  for(const o of state.objects){o.x=o.world-a.distance;if(o.taken)continue;if(Math.abs(o.x-160)<29&&o.y>f.foot-height-15&&o.y<f.foot+9){o.taken=true;if(o.type==='coin')a.coins++;else a.jellies++;burst(o.x,o.y,o.type==='coin'?'#ffe36c':'#9ff5ff',4);if(a.jellies%3===0||o.type==='coin')beep(o.type==='coin'?1050:840)}}
  if(f.foot>515){forestDamage('발판 사이를 점프로 넘어요!');f.falls++;const p=forestCourse.find(p=>world>=p.x-18&&world<p.end-25)||forestCourse.find(p=>p.x>world);if(p){if(world<p.x+22)a.distance=p.x+22-160;f.foot=p.y;f.vy=0;f.grounded=true;state.jumps=0;state.invincible=1.2}}
  if(authPractice&&a.distance>4700){a.distance=0;f.foot=265;f.vy=0;f.grounded=true;state.jumps=0;state.objects.forEach(o=>o.taken=false)}state.y=265-f.foot;state.vy=-f.vy;
};
function forestPath(commands,fill,stroke='#263a22',width=3){ctx.beginPath();commands();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}}
function forestOval(x,y,rx,ry,c,stroke=null,w=3){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function forestFlower(x,y,s=1,alpha=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.globalAlpha=alpha;for(let k=0;k<5;k++){ctx.rotate(Math.PI*2/5);forestOval(0,-13,6,15,'#ffffdc')}forestOval(0,0,5,5,'#fff4aa');ctx.restore()}
function drawWaffleBackdrop(distance){
  const blend=Math.min(1,Math.max(0,(distance-3730)/490));
  ctx.save();ctx.globalAlpha=blend;
  gradient('#ffd36c','#fff0b2');
  const shift=(distance-3730)*.25;
  forestOval(370-shift,176,224,152,'#ef9e43');
  ctx.save();ctx.translate(390-shift,145);ctx.rotate(-.28);
  round(-128,-138,256,276,36,'#ecaa50','#c8782e');
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
    round(-109+col*55,-120+row*61,42,46,8,'#ce8136','#efbc68');
  }
  ctx.restore();
  forestOval(125-shift*.4,357,278,112,'#ffe59a');
  forestOval(748-shift*.5,353,277,163,'#fff0b2');
  ctx.restore();
}
function forestBackdrop(){const d=state.auth.distance;gradient('#7dba8b','#d2e75d');
  // Deep trunks and rounded, sloping leaves match the supplied forest composition.
  ctx.save();ctx.translate(-(d*.16%1100),0);
  for(let k=-1;k<3;k++){const x=k*1100;forestPath(()=>{ctx.moveTo(x-80,0);ctx.lineTo(x+130,0);ctx.bezierCurveTo(x+150,130,x+50,200,x+220,440);ctx.lineTo(x-25,440);ctx.bezierCurveTo(x+50,180,x-40,110,x-80,0)},'#384b33','#283c2a',8);forestPath(()=>{ctx.moveTo(x+570,-30);ctx.lineTo(x+770,-30);ctx.bezierCurveTo(x+710,180,x+850,220,x+1010,335);ctx.lineTo(x+890,410);ctx.bezierCurveTo(x+625,275,x+695,160,x+570,-30)},'#4a5131','#34412a',9);}
  ctx.restore();ctx.save();ctx.translate(-(d*.28%960),0);
  for(let k=-1;k<3;k++){const x=k*960;forestPath(()=>{ctx.moveTo(x-90,190);ctx.bezierCurveTo(x+70,2,x+310,65,x+490,172);ctx.bezierCurveTo(x+680,265,x+690,390,x+1060,414);ctx.lineTo(x+1080,460);ctx.lineTo(x-100,460);ctx.closePath()},'#b7d655',null);forestPath(()=>{ctx.moveTo(x+260,76);ctx.bezierCurveTo(x+440,-80,x+795,20,x+1020,242);ctx.lineTo(x+1050,460);ctx.lineTo(x+950,460);ctx.bezierCurveTo(x+650,152,x+570,205,x+260,76)},'#9dc353','#73964b',3);forestPath(()=>{ctx.moveTo(x-110,150);ctx.bezierCurveTo(x+70,139,x+250,227,x+535,459);ctx.lineTo(x-110,459);ctx.closePath()},'#cde65d',null);
    [[100,112,.8],[232,183,.7],[400,214,.62],[518,140,.52],[685,231,.65],[820,303,.6],[90,350,.9],[300,377,.68],[570,352,.65],[760,70,.46]].forEach(([fx,fy,s])=>forestFlower(x+fx,fy,s,.75));
    ctx.strokeStyle='#a9c849';ctx.lineWidth=6;for(let j=0;j<8;j++){ctx.beginPath();ctx.moveTo(x+j*140,430);ctx.lineTo(x+j*140+22,402);ctx.stroke()}
  }ctx.restore();
  if(d>3730)drawWaffleBackdrop(d);
}
function forestHex(x,y,r,fill){forestPath(()=>{for(let j=0;j<6;j++){const a=Math.PI/3*j-Math.PI/6,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;j?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath()},fill,'#a66b17',2)}
function forestHive(h){const x=h.x-state.auth.distance,b=h.y-43;ctx.save();ctx.translate(x,0);
  forestPath(()=>{ctx.moveTo(-14,52);ctx.lineTo(-21,86);ctx.lineTo(-4,96);ctx.lineTo(4,79);ctx.lineTo(6,51)},'#533617','#251b12',4);
  forestPath(()=>{ctx.moveTo(0,92);ctx.bezierCurveTo(38,106,36,123,32,135);ctx.bezierCurveTo(64,193,48,b-23,42,b);ctx.quadraticCurveTo(0,b+19,-41,b);ctx.bezierCurveTo(-48,b-30,-52,183,-29,137);ctx.quadraticCurveTo(-45,107,0,92)},'#e9b634','#2b2417',4);
  for(let j=0;j<3;j++){const y=b-27-j*48;forestPath(()=>{ctx.moveTo(-40,y-5);ctx.quadraticCurveTo(0,y+13,41,y-5)},null,'#a9721e',3);forestHex(-20,y,18,'#5b3515');forestHex(11,y+3,18,'#402810');forestHex(33,y-10,13,'#6e4214');}
  for(let j=0;j<8;j++)forestOval(-26+(j*17)%59,132+(j*29)%80,2.3,3,'#9a6d1b');
  forestPath(()=>{ctx.moveTo(-3,105);ctx.bezierCurveTo(-61,64,-58,141,-20,153);ctx.quadraticCurveTo(-3,144,-3,105)},'#088341','#133f23',3);
  forestPath(()=>{ctx.moveTo(0,105);ctx.bezierCurveTo(42,73,59,113,28,130);ctx.quadraticCurveTo(9,134,0,105)},'#15984a','#133f23',3);ctx.restore();
}
function forestPlant(h){const x=h.x-state.auth.distance,y=h.y;forestPath(()=>{ctx.moveTo(x-13,y-4);ctx.quadraticCurveTo(x-37,y-22,x-27,y-50);ctx.lineTo(x-6,y-24);ctx.lineTo(x-4,y-63);ctx.quadraticCurveTo(x+2,y-71,x+11,y-69);ctx.lineTo(x+7,y-25);ctx.lineTo(x+28,y-52);ctx.quadraticCurveTo(x+35,y-29,x+18,y-6)},'#78b832','#21331a',3);forestPath(()=>{ctx.moveTo(x-11,y-36);ctx.quadraticCurveTo(x+24,y-70,x+25,y-42);ctx.quadraticCurveTo(x+10,y-10,x-11,y-7)},'#9c3131','#27321c',3);forestPath(()=>{ctx.moveTo(x-9,y-34);ctx.lineTo(x+2,y-36);ctx.lineTo(x-3,y-25);ctx.lineTo(x+12,y-31);ctx.lineTo(x+7,y-16)},'#ffffe2',null)}
function drawWaffleGround(x,y,width){
  ctx.save();
  ctx.beginPath();ctx.rect(x,y,width,440-y);ctx.clip();
  const glaze=ctx.createLinearGradient(0,y,0,y+65);
  glaze.addColorStop(0,'#ffe396');glaze.addColorStop(.2,'#db812f');glaze.addColorStop(1,'#954617');
  ctx.fillStyle=glaze;ctx.fillRect(x,y,width,440-y);
  for(let offset=0;offset<width;offset+=58){
    const center=x+offset+29;
    round(center-28,y+1,56,12,4,'#ffd67e','#7c431e');
    forestHex(center,y+38,23,'#713c24');
    forestHex(center,y+38,17,'#f6c16c');
    forestHex(center,y+36,12,'#ffe5a4');
    forestOval(center-4,y+35,1.5,2,'#743d22');
    forestOval(center+4,y+35,1.5,2,'#743d22');
  }
  ctx.restore();
}
function forestGround(p){const x=p.x-state.auth.distance,w=p.end-p.x;if(x>850||x+w<0)return;if(p.style==='waffle'){drawWaffleGround(x,p.y,w);return}ctx.save();ctx.beginPath();ctx.rect(Math.max(-80,x),p.y,Math.min(w,1000),440-p.y);ctx.clip();
  ctx.fillStyle='#765b28';ctx.fillRect(x,p.y,w,440-p.y);for(let n=0;n<w;n+=55){const xx=x+n;forestPath(()=>{ctx.moveTo(xx,p.y+5);ctx.lineTo(xx+53,p.y+5);ctx.lineTo(xx+48,440);ctx.lineTo(xx+6,440);ctx.closePath()},n/55%2?'#a17e35':'#987130','#493f22',3);forestPath(()=>{ctx.moveTo(xx+10,p.y+30);ctx.lineTo(xx+23,p.y+43);ctx.lineTo(xx+20,p.y+63);ctx.lineTo(xx+35,p.y+74)},null,'#705628',3);}
  ctx.restore();forestPath(()=>{ctx.moveTo(x,p.y+17);ctx.lineTo(x,p.y);ctx.lineTo(x+w,p.y);ctx.lineTo(x+w,p.y+17);ctx.closePath()},'#7fb733','#273a1b',3);
  for(let n=0;n<w;n+=35){forestPath(()=>{ctx.moveTo(x+n,p.y+6);ctx.lineTo(x+n+5,p.y+10);ctx.lineTo(x+n+10,p.y+5);ctx.lineTo(x+n+18,p.y+13);ctx.lineTo(x+n+26,p.y+8);ctx.lineTo(x+n+35,p.y+12)},null,'#c8e27a',3);ctx.strokeStyle='#334520';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x+n,p.y);ctx.lineTo(x+n,p.y+17);ctx.stroke()}
  if(p.y>=350)for(let n=5;n<w;n+=63){const xx=x+n;forestPath(()=>{ctx.moveTo(xx,p.y+4);ctx.lineTo(xx-5,p.y-24);ctx.lineTo(xx+3,p.y-18);ctx.lineTo(xx+6,p.y+3)},'#496b28','#263b21',2);ctx.save();ctx.translate(xx+7,p.y-4);ctx.scale(1,.4);for(let k=0;k<7;k++){ctx.rotate(Math.PI*2/7);forestOval(0,-15,9,17,'#fffce0','#53633a',2)}forestOval(0,0,13,12,'#edbc32','#6c6928',2);ctx.restore()}
}
function forestJelly(o){if(o.type==='coin'){sprite('coin',o.x,o.y+10,22);return}ctx.save();ctx.translate(o.x,o.y);
  if(o.shape==='bear'){
    forestOval(-5,-6,4,4,'#eeb858','#8d5123',1.5);
    forestOval(5,-6,4,4,'#eeb858','#8d5123',1.5);
    forestOval(0,0,8,7,'#f7ce7d','#8d5123',1.5);
    forestOval(0,2,3.7,2.6,'#fff1b4');
    forestOval(-3,-1,1,1.2,'#653a25');forestOval(3,-1,1,1.2,'#653a25');
    forestOval(0,1,1.2,.9,'#653a25');
    ctx.restore();return;
  }
  ctx.rotate(.25);forestPath(()=>{ctx.moveTo(-6,-8);ctx.bezierCurveTo(-6,-16,9,-16,9,-6);ctx.lineTo(8,5);ctx.bezierCurveTo(7,15,-8,15,-8,6);ctx.closePath()},'#11aede','#086689',2);forestOval(-2,-6,2.1,3.7,'#b2f4ff');forestPath(()=>{ctx.moveTo(-4,8);ctx.quadraticCurveTo(1,11,4,6)},null,'#70e5ff',1.5);ctx.restore()}
function forestLabel(value,x,y,size,fill='#fff',align='center'){ctx.save();ctx.font=`900 ${size}px CookieRun, sans-serif`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.lineJoin='round';ctx.strokeStyle='#192519';ctx.lineWidth=4;ctx.strokeText(value,x,y);ctx.fillStyle=fill;ctx.fillText(value,x,y);ctx.restore()}
function forestHud(){const a=state.auth;ctx.save();const bar=ctx.createLinearGradient(0,18,0,45);bar.addColorStop(0,'#ffdd36');bar.addColorStop(.45,'#ff9e10');bar.addColorStop(1,'#ff6914');round(195,13,509,25,3,'#273b2b90','#677455');ctx.save();ctx.shadowColor='#ffffc4';ctx.shadowBlur=7;round(198,16,Math.max(0,503*a.energy/100),19,2,bar);ctx.restore();ctx.strokeStyle='#ffffce';ctx.lineWidth=2;ctx.strokeRect(198,16,503*a.energy/100,19);forestOval(193,27,16,18,'#c7a549','#383d29',2);forestOval(193,27,12,14,'#fbcd34','#91611c',2);forestLabel('♥',193,34,21,'#f85630');round(188,3,11,6,2,'#5cd4f2','#3f5b58');sprite('coin',18,76,24);forestLabel(a.coins.toLocaleString(),37,73,22,'#fff','left');
  forestJelly({x:333,y:64,type:'jelly'});forestLabel(a.jellies.toLocaleString(),352,74,25,'#fff','left');forestLabel('용감한 쿠키',15,30,19,'#f6f5d2','left');ctx.restore();
}
// The official challenge video shows a raised candy cane and alternating bent knees.
function drawBraveStride(x, foot, phase, opacity){
  const stride=Math.sin(phase);
  const dough='#cd8745', edge='#774322', icing='#fff6dc';
  ctx.save();
  ctx.translate(x,foot);
  ctx.globalAlpha=opacity;
  function limb(points,color,width){
    const path=()=>{ctx.moveTo(...points[0]);for(const point of points.slice(1))ctx.lineTo(...point)};
    forestPath(path,null,edge,width+4);
    forestPath(path,null,color,width);
  }
  const hips=-25-Math.abs(stride)*2;
  for(const [direction,color] of [[-1,'#b36b34'],[1,dough]]){
    const reach=direction*stride;
    const lift=Math.max(0,reach)*12;
    const knee=reach*15+4;
    const toe=reach*19-4;
    limb([[0,hips],[knee,-14-lift*.55],[toe,-7-lift],[toe+6,-7-lift]],color,11);
  }
  forestOval(0,hips-11,13,21,dough,edge,2.5);
  limb([[6,-44],[18-stride*6,-39],[24-stride*8,-44]],dough,9);
  const caneX=-19+stride*4;
  limb([[-7,-43],[caneX+2,-51]],dough,9);
  ctx.save();ctx.translate(caneX,-46);ctx.rotate(.27+stride*.09);
  const cane=()=>{ctx.moveTo(0,17);ctx.lineTo(0,-19);ctx.quadraticCurveTo(0,-31,9,-29);ctx.quadraticCurveTo(15,-28,15,-21)};
  forestPath(cane,null,edge,7);forestPath(cane,null,icing,5);
  for(let y=-19;y<16;y+=10){
    forestPath(()=>{ctx.moveTo(-2,y);ctx.lineTo(2,y+3)},null,'#bb3d32',2.2);
  }
  ctx.restore();
  forestOval(4,-63,21,21,'#e3a15d',edge,2.5);
  forestPath(()=>{ctx.moveTo(-14,-72);ctx.quadraticCurveTo(-5,-82,10,-77);ctx.lineTo(1,-73);ctx.quadraticCurveTo(9,-71,15,-75)},null,icing,2.5);
  for(const eye of [3,16]){
    forestOval(eye,-64,4.4,5.9,icing);
    forestOval(eye+1.1,-63,2.4,3.2,'#258ab7');
  }
  forestPath(()=>{ctx.moveTo(2,-54);ctx.quadraticCurveTo(10,-49,17,-55);ctx.quadraticCurveTo(12,-43,2,-54);ctx.closePath()},'#a94730',edge,1);
  forestOval(3,-38,2.6,2.6,icing);forestOval(2,-30,2.6,2.6,icing);
  ctx.restore();
}
drawAuthenticRun=function(){if(!state.forest)return;forestBackdrop();for(const p of forestCourse)forestGround(p);for(const h of forestHazards){const x=h.x-state.auth.distance;if(x<-80||x>880)continue;h.type==='hive'?forestHive(h):forestPlant(h)}for(const o of state.objects)if(!o.taken&&o.x>-25&&o.x<825)forestJelly(o);
  const f=state.forest,crouch=state.slide&&f.grounded;forestOval(160,f.foot+2,29,5,'#28391c44');ctx.save();if(state.invincible>0&&Math.floor(state.invincible*13)%2)ctx.globalAlpha=.45;
  if(crouch){ctx.translate(160,f.foot-2);ctx.scale(1.14,.46);sprite('brave',0,0,82,-.25)}
  else if(f.grounded){drawBraveStride(160,f.foot,f.t*29,ctx.globalAlpha)}
  else{sprite('brave',160,f.foot,87,-.12)}ctx.restore();
  if(f.grounded&&!crouch&&running)for(let i=0;i<3;i++)forestOval(123-i*13-(f.t*43%12),f.foot-2-i*2,5-i,3-i*.4,'#f0ebbb88');
  forestHud();if(f.hintTime>0){round(227,100,350,32,12,'#273b2bd9');text(f.hint,402,122,15,'#fff8d9')}if(!running&&!forestPaused){forestLabel('JUMP  ·  SLIDE',400,194,22,'#faffd9')}
};
// Keep the shared cabinet and the original-title reveal. Only its preview changes.
const forestPreview=document.querySelector('[data-cabinet="run"] .mini-scene');
assetPromise.then(()=>{if(!forestPreview||running||mode!==0)return;reset();state.auth.distance=200;state.objects.forEach(o=>o.x=o.world-200);drawAuthenticRun();
  forestOval(74,383,66,42,'#e7edbd66','#f5f4d9',2);forestLabel('Jump',74,398,28);
  forestOval(725,383,66,42,'#e7edbd66','#f5f4d9',2);forestLabel('Slide',725,398,28);
  const thumb=document.createElement('canvas');thumb.width=800;thumb.height=440;thumb.className='forest-thumbnail';thumb.setAttribute('role','img');thumb.setAttribute('aria-label','용감한 쿠키 숲 러닝 체험 화면');thumb.getContext('2d').drawImage(canvas,0,0);forestPreview.replaceChildren(thumb);reset();draw();
});
