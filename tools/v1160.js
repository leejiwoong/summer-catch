/* ================= v1.16.0 첫 실행 경험 (Q6) ================= */
/* 1) 낮은 가로 화면(폰 800×360)에서 잡았다 카드의 '사육장에 넣기/놓아주기' 버튼이 화면 밖으로 밀리던 문제: 오른쪽 정보만 스크롤, 버튼은 항상 보이게
   2) 첫 친구를 잡기 전(새 저장)에는 날씨를 맑게(밤이면 보름달) 고정
   3) 튜토리얼 중에는 다른 안내 토스트를 잠시 모아 두었다가 튜토리얼이 끝난 뒤 차례로 보여 줌(안내가 두 개씩 겹치지 않게)
   4) 첫 친구 도우미: 튜토리얼을 건너뛰었거나 헤매는 새 플레이어(잡은 수 0)에게 35초 뒤 가장 가까운 순한 친구(희귀·미니게임 친구는 뒤로)를 노란 표시로 알려 줌. 첫 친구를 잡으면 끝 */
const V1160={wrap:false,queued:0,replayed:0,fhShown:0};
document.head.insertAdjacentHTML('beforeend',`<style>
@media (orientation:landscape) and (max-height:560px){
#catch .card{--cH:calc(100vh - 112px - var(--safe-area-inset-top,env(safe-area-inset-top,0px)) - var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));overflow:hidden}
#catch .pvw{grid-row:2}
#catch #pv{width:auto;height:var(--cH);max-width:100%;margin:0 auto}
#catch .pvw.d3::after,#catch #cArt{left:50%;right:auto;transform:translateX(-50%);width:auto;height:100%;aspect-ratio:4/3;max-width:100%}
#catch .cR{grid-column:2;grid-row:2;display:flex;flex-direction:column;max-height:var(--cH);min-height:0}
#catch .cInfo{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain}
#catch .cR .row2{flex:none;margin-top:6px}
#catch .card.tut #cSize,#catch .card.tut #cLuck .lk{display:none}
#catch .card.tut #cTut{font-size:13.5px;line-height:1.3;padding:5px 10px;margin:2px 0 0}
}
</style>`);
/* 1) 잡았다 카드: 오른쪽 정보(.cInfo)와 버튼 줄(.row2)을 한 칸(.cR)으로 묶기 */
(function(){const card=$('#catch .card'),row=card&&card.querySelector('.row2');if(!card||!row)return;
  const cR=document.createElement('div');cR.className='cR';const ci=document.createElement('div');ci.className='cInfo';
  for(const el of [...card.children])if(el.tagName!=='H2'&&!el.classList.contains('pvw')&&el!==row)ci.appendChild(el);
  cR.appendChild(ci);cR.appendChild(row);card.appendChild(cR);V1160.wrap=true;})();
const _openCatch1160=openCatch;openCatch=function(o){_openCatch1160(o);const ci=$('#catch .cInfo');if(ci)ci.scrollTop=0;};
/* 2) 첫 친구 전에는 맑은 날 */
const fresh1160=()=>!(save.total>0)&&!Object.keys(save.dex||{}).length;
const _wxPick1160=wxPick;wxPick=function(){if(fresh1160()||TUT.on)return isNight?'moon':'clear';return _wxPick1160();};
/* 3) 튜토리얼 중 토스트 모으기 */
const TQ1160=[];let tqT1160=0;
const _toast1160=toast;toast=function(msg,sec){if(TUT.on&&started){if(!TQ1160.includes(msg)&&TQ1160.length<4){TQ1160.push(msg);V1160.queued++;}return;}return _toast1160(msg,sec);};
function tqTick1160(dt){if(TUT.on||!TQ1160.length)return;if(TUT.end>0||paused()){tqT1160=1.2;return;}tqT1160-=dt;if(tqT1160>0)return;_toast1160(TQ1160.shift(),3.6);V1160.replayed++;tqT1160=4;}
/* 4) 첫 친구 도우미 */
const FH={on:false,off:false,t:0,c:null,delay:35,re:0,done:0,near:false,hid:0};
const FH_OK=c=>c&&!c.gone&&c.sp&&!c.tut&&['perch','hop','walk','run','fly','ground'].includes(c.sp.mode)&&!c.sp.aggro&&!c.sp.dmg&&!(c.sp.hp>0);
function fhPick(){let best=null,bd=1e9;for(const c of creatures){if(!FH_OK(c))continue;const d=Math.hypot(c.pos.x-player.x,c.pos.z-player.z);const w=d+(c.sp.mode==='fly'?12:0)+(c.sp.mode==='run'?6:0)+((c.sp.tier||1)>=3||c.rare?40:0);if(d>=3&&d<=60&&w<bd){bd=w;best=c;}}return best;}
function fhCoach(t,s){$('#cStep').textContent='첫 친구 찾기';$('#cText').innerHTML=`${t}<small>${s}</small>`;$('#cDots').innerHTML='';$('#coach').classList.add('on');}
function fhStop(msg){FH.on=false;FH.c=null;$('#tMark').style.display=$('#tArrow').style.display='none';
  if(msg){fhCoach('첫 친구를 잡았어요! 🎉','도감의 ‘???’ 친구들은 힌트를 보고 찾아요');TUT.end=4;}else if(!TUT.on)$('#coach').classList.remove('on');}
$('#cSkip').addEventListener('click',()=>{if(FH.on){FH.off=true;fhStop();}});
function fhTick(dt){
  if(!started||FH.off||TUT.on||cine){if(FH.on&&TUT.on)fhStop();return;}
  if(paused()){if(FH.on){$('#tMark').style.display=$('#tArrow').style.display='none';$('#coach').classList.remove('on');FH.hid=1;}return;}
  if(!fresh1160()){if(FH.on){FH.done=1;fhStop(true);}return;}
  if(FH.on&&FH.hid){FH.hid=0;$('#coach').classList.add('on');}
  if(!FH.on){FH.t+=dt;if(FH.t<FH.delay)return;const c=fhPick();if(!c){FH.t=FH.delay-3;return;}FH.on=true;FH.c=c;FH.near=false;V1160.fhShown++;
    fhCoach(`저기 ${c.sp.name}${josa(c.sp.name,'이','가')} 있어요!`,UX_PC?'노란 표시를 따라 가서, 동그라미가 주황색이면 스페이스 바!':'노란 표시를 따라 가서, 동그라미가 주황색이면 잡기 버튼을 톡!');}
  if(!FH.c||FH.c.gone){FH.re+=dt;if(FH.re<1.5)return;FH.re=0;const c=fhPick();FH.c=c;if(c)fhCoach(`이번엔 ${c.sp.name}${josa(c.sp.name,'을','를')} 잡아 봐요!`,'노란 표시를 따라 가요');if(!c)return;}
  const c=FH.c,m=$('#tMark'),a=$('#tArrow');
  _tv.copy(c.pos);_tv.y+=(c.h||0.3)+0.2;const d=Math.hypot(c.pos.x-player.x,c.pos.z-player.z);
  const pr=_tv.clone().project(camera),x=(pr.x*0.5+0.5)*innerWidth,y=(-pr.y*0.5+0.5)*innerHeight;
  if(pr.z<1&&x>40&&x<innerWidth-40&&y>60&&y<innerHeight-40){m.style.display='block';a.style.display='none';m.style.transform=`translate(${x}px,${y}px)`;$('#tDist').textContent=d>3.2?Math.round(d)+'m':'';}
  else{m.style.display='none';a.style.display='block';_tv.sub(camera.position).applyQuaternion(_tq.copy(camera.quaternion).invert());let dx=_tv.x,dy=-_tv.y;if(_tv.z>0&&Math.abs(dx)<0.3)dx=dx<0?-1:1;const ang=Math.atan2(dy*0.4,dx),r=Math.min(innerWidth,innerHeight)*0.34;
    a.style.transform=`translate(${innerWidth/2+Math.cos(ang)*r*1.3}px,${innerHeight/2+Math.sin(ang)*r}px) rotate(${ang}rad)`;}
  const near=focus===c;if(near!==FH.near){FH.near=near;if(near)fhCoach('지금이에요!',UX_PC?'스페이스 바를 눌러 잡아요!':'잡기 버튼을 톡!');else fhCoach(`저기 ${c.sp.name}${josa(c.sp.name,'이','가')} 있어요!`,'노란 표시를 따라 가까이 가요');}
  if(near)$('#act').classList.add('hl');else if(!TUT.on)$('#act').classList.remove('hl');
}
/* 도우미가 가리킨 친구는 조금 더 잘 잡혀요(처음 한 번만) */
const _cc1160=catchChance;catchChance=function(c){const p=_cc1160(c);return FH.on&&c===FH.c?Math.max(p,0.9):p;};
const _uxFrame1160=uxFrame;uxFrame=function(dt){_uxFrame1160(dt);tqTick1160(dt);fhTick(dt);};
if(window.__dbg)Object.assign(window.__dbg,{V1160,FH,TQ1160,fhPick,wxPick:()=>wxPick()});