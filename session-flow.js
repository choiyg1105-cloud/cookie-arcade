// Session timing is separate from the reference games: their maps and rules stay intact.
const sessionBase={open:openGame,begin:beginAuthentic,stop,finish,readout:currentReadout};
const ENDING_SECONDS=2,MIN_PLAY_SECONDS=30;
let sessionEnding=false,endingFrame=0,endingStarted=0,roundEndedAt=null,sessionRound=1,sessionTotals={};
const endingPanel=document.createElement('div');
endingPanel.className='session-ending';endingPanel.hidden=true;
endingPanel.innerHTML='<div class="ending-card"><small>THANK YOU FOR PLAYING</small><h2 id="endingTitle"></h2><p id="endingRecord"></p><span>이야기는 원작에서 계속됩니다</span><button id="skipEnding">원작 바로 보기 →</button></div>';
document.querySelector('.canvas-wrap').append(endingPanel);
const sessionExit=document.createElement('button');sessionExit.className='back session-exit';sessionExit.hidden=true;scopeInfo.after(sessionExit);
function sessionBudget(n=mode){return [2,7,8].includes(n)?60:45}
function sessionLabels(){
 const budget=sessionBudget();
 $('#start').textContent=assetsReady?(budget===60?'최대 1분':'약 45초')+' 체험 시작 →':'이미지를 불러오는 중…';
 if(!running&&!sessionEnding){$('#time').textContent=String(budget);$('#progress').style.width='100%'}
 $('#ready > span').textContent=`${budget} SECOND PLAY · 짧은 엔딩 포함`;
 scopeInfo.textContent=scopeInfo.textContent.replaceAll('15초',`${budget}초`);
 sourceList.innerHTML=sourceList.innerHTML.replaceAll('15초',`${budget}초`);
}
function sessionClock(){
 $('#time').textContent=authPractice?'∞':String(Math.ceil(Math.max(0,sessionBudget()-elapsed)));
 $('#progress').style.width=authPractice?'100%':Math.max(0,100*(1-elapsed/sessionBudget()))+'%';
 sessionExit.hidden=authPractice;sessionExit.disabled=elapsed<MIN_PLAY_SECONDS;
 sessionExit.textContent=elapsed<MIN_PLAY_SECONDS?'30초 플레이 후 엔딩 보기':'짧은 엔딩 보기 →';
}
openGame=function(n){sessionBase.open(n);sessionRound=1;sessionTotals={};roundEndedAt=null;sessionExit.hidden=true;sessionLabels()};
stop=function(){cancelAnimationFrame(endingFrame);sessionEnding=false;endingPanel.hidden=true;sessionExit.hidden=true;sessionBase.stop()};
beginAuthentic=function(practiceMode=false){
 if(!assetsReady)return;
 sessionRound=1;sessionTotals={};roundEndedAt=null;sessionBase.begin(practiceMode);sessionClock();
};
function sessionTerminal(){
 if(mode===0)return state.auth.energy<=0;
 if(mode===1){const s=state.witch;return !s.pending&&!s.falling&&(s.movesLeft<=0||(s.cakes>=s.cakeGoal&&s.pumpkins>=s.pumpkinGoal))}
 if(mode===3)return state.tower.won||state.tower.playerHp<=0;
 if(mode===6)return !state.smash.player.alive||state.smash.enemies.every(e=>!e.alive);
 if(mode===7)return state.crumble.won;
 if(mode===8)return state.won;
 if(mode===9)return state.auth.lever&&state.monsters.every(m=>m.hp<=0);
 return false;
}
function bankSessionRound(){
 if(mode===0){sessionTotals.jellies=(sessionTotals.jellies||0)+state.auth.jellies;sessionTotals.coins=(sessionTotals.coins||0)+state.auth.coins}
 sessionTotals.score=(sessionTotals.score||0)+score;
}
function nextSessionRound(){
 bankSessionRound();const clock=elapsed;reset();elapsed=clock;roundEndedAt=null;sessionRound++;
 $('#gameStatus').textContent=`${sessionRound}번째 판 · 같은 조작으로 계속 플레이하세요.`;
}
currentReadout=function(){const value=sessionBase.readout();if(mode===0&&sessionRound>1)return `전체 젤리 ${(sessionTotals.jellies||0)+state.auth.jellies} · 코인 ${(sessionTotals.coins||0)+state.auth.coins} · ${sessionRound}번째 질주`;return sessionRound>1?`${sessionRound}번째 판 · ${value}`:value};
loop=function(now){
 if(!running||sessionEnding)return;
 const raw=Math.max(0,(now-last)/1000);last=now;
 const activeLimit=sessionBudget()-ENDING_SECONDS;
 const delta=authPractice?raw:Math.min(raw,Math.max(0,activeLimit-elapsed));elapsed+=delta;
 const total=Math.min(delta,1.2),steps=Math.max(1,Math.ceil(total/.02));
 for(let i=0;i<steps;i++)update(total/steps);
 sessionClock();draw();
 if(!authPractice){
  if(elapsed>=activeLimit){finish();return}
  const terminal=sessionTerminal();
  if(terminal&&elapsed>=MIN_PLAY_SECONDS){finish();return}
  if(terminal&&mode!==7){if(roundEndedAt===null)roundEndedAt=elapsed;if(elapsed-roundEndedAt>=.9)nextSessionRound()}
  else roundEndedAt=null;
  // Repeat the supplied course before its final platform runs out.
  if(mode===0&&state.auth.distance>4700)nextSessionRound();
 }else if(mode===0&&state.auth.energy<=0){finish();return}
 frame=requestAnimationFrame(loop);
};
function completeSessionEnding(){
 if(!sessionEnding)return;
 cancelAnimationFrame(endingFrame);sessionEnding=false;endingPanel.hidden=true;
 running=true;sessionBase.finish();
}
function tickSessionEnding(now){
 if(!sessionEnding)return;
 const left=Math.max(0,ENDING_SECONDS-(now-endingStarted)/1000);
 if(!authPractice){$('#time').textContent=String(Math.ceil(left));$('#progress').style.width=(100*left/sessionBudget())+'%'}
 if(left===0){completeSessionEnding();return}
 endingFrame=requestAnimationFrame(tickSessionEnding);
}
finish=function(){
 if(!running||sessionEnding)return;
 const record=currentReadout();sessionBase.stop();sessionExit.hidden=true;sessionEnding=true;endingStarted=performance.now();
 const titles={0:'달콤한 질주, 여기까지!',1:'팡! 한 판 수고했어요.',2:'나의 작은 왕국이 완성되어 가요.',3:'다음 모험에서 다시 만나요.',5:'달콤한 퍼즐, 다음 판도 함께!',6:'다음 배틀에서 또 만나요.',7:'쿠키 군단의 행진은 계속!',8:'한 턴의 선택이 만든 한 판.',9:'다음 방의 이야기는 원작에서!'};
 $('#endingTitle').textContent=titles[mode];$('#endingRecord').textContent=record;endingPanel.hidden=false;
 if(!authPractice)$('#time').textContent='2';
 endingFrame=requestAnimationFrame(tickSessionEnding);
};
$('#skipEnding').onclick=completeSessionEnding;
sessionExit.onclick=()=>{if(running&&!authPractice&&elapsed>=MIN_PLAY_SECONDS)finish()};
document.querySelector('.intro').innerHTML='설치는 잠깐 뒤로. 일단 한 판 놀아볼까요?<br>원작의 기본 조작을 <b>30초~1분, 짧은 엔딩까지.</b>';
document.querySelectorAll('.screen-label').forEach((el,i)=>{const g=cabinets[i];if(g)el.textContent=`${g.genre} · ${sessionBudget(g.modes[0])===60?'최대 1분':'약 45초'} 체험${g.modes.length>1?' · 통합 게임기':''}`});
document.querySelectorAll('.floor-note span').forEach(el=>{if(el.textContent.includes('15초'))el.textContent='✦ 한 판 30초~1분 · 짧은 엔딩'});
assetPromise.then(()=>{if(!running)sessionLabels()});
