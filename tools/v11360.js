/* ================= v1.136 새총 조준 토글·조준하면서 걷기 (지웅님 요청) =================
   지웅님 말: "새총 조준이 기능이 없어", "이동도 가능해야지".
   v1.114 새총은 🪨 버튼을 꾹 누른 채 다른 손가락으로 화면을 끌어 조준하고, 손을 떼면 발사했어요.
   - 버튼을 톡 누르면 확대도 되기 전에 바로 발사돼서 '조준'이 없는 것처럼 느껴졌어요.
   - 오른손 엄지가 버튼에 묶여 폰에서 걷기(왼손)와 조준(오른손)을 같이 할 수 없었어요.
   - slStart1120()이 resetInput()을 불러 왼쪽 조이스틱(joy)까지 0으로 만들어, 조준을 시작하면 걷던 게 멈췄어요.
   → ① 🪨 새총 버튼을 톡 누르면 '조준 모드'(SL1120.aim, SL1136.tog)가 켜져요. 확대된 채로 왼손 조이스틱(·WASD)으로 걷고,
        오른손으로 화면을 끌어 조준해요. 큰 🎯 발사 버튼(잡기 버튼 자리)이나 🪨 새총 버튼을 한 번 더 누르면 발사,
        작은 ✕ 버튼(·Esc)은 쏘지 않고 그만둬요. 돌을 다시 끼우는 중(G111.cd)에 발사를 누르면 조준 모드는 그대로예요.
     ② 꾹 누르기(0.45초 넘게 누른 뒤 떼기)는 예전처럼 확대 → 떼면 발사(익숙한 손맛·기존 점검 그대로).
        컴퓨터 G 키도 예전처럼 누르는 동안 확대, 떼면 발사(그동안 WASD로 걷기). 조준 모드에서는 Space도 발사.
     ③ 조준을 시작해도 조이스틱·둘러보기 손가락은 그대로 두고 그물 겨누기만 정리해요(resetInput 안 부름).
     ④ 안내 글의 '꾹 누르면'을 '누르면 확대 조준, 다시 누르면 발사'로 바꿔요.
   slStart1120·slEnd1120·slTick1120·birdLabel1120는 v1.114 리스너·렌더 감싸기가 이름으로 부르므로 다시 정의하면 그대로 돌아요.
   🪨 버튼 누름은 window 캡처 단계에서 먼저 받아 v1.114(꾹 누르기)·v1.111(바로 쓰기) 리스너까지 가지 않게 해요. 저장 변경 없음. */
const SL1136={HOLD:450,tog:false,n:{tog:0,fire:0,cancel:0,hold:0,key:0,cdKeep:0},err:null,last:null};
function slErr1136(e){if(!SL1136.err){SL1136.err=String(e&&e.stack||e).slice(0,400);console.warn('sl1136',e);}}
/* 조준 시작: 조이스틱(joy)·둘러보기(look)는 그대로, 그물 겨누기·낚싯대만 정리 */
slStart1120=function(id){SL1120.aim=true;SL1120.id=id;SL1120.t0=performance.now();SL1136.tog=false;V1120.stat.slAim++;
  document.body.classList.add('slAim1120');document.body.classList.remove('slTog1136');
  if(ROD1120.on)rodEnd1120(null);
  try{aimHold=false;$('#netLbl').textContent='그물';$('#shoot').classList.remove('aim');}catch(e){slErr1136(e);}
  if(id==='key')SL1136.n.key++;V135.sl.t=0.6;};
function slTogOn1136(){SL1120.id='tog';SL1136.tog=true;SL1136.n.tog++;document.body.classList.add('slTog1136');
  tip('sl1136','🎯 조준 모드! 왼손으로 걷고 오른손으로 화면을 끌어 맞춘 뒤 발사를 눌러요. ✕를 누르면 그만둬요');}
/* 조준 끝: 손가락을 톡(0.45초 안) 떼면 조준 모드로 남고, 꾹 누른 뒤 떼면·발사 버튼·G 키를 떼면 발사 */
slEnd1120=function(fire){if(!SL1120.aim)return;const held=performance.now()-SL1120.t0;
  if(fire&&typeof SL1120.id==='number'&&held<SL1136.HOLD){slTogOn1136();return;}
  if(fire&&SL1136.tog&&G111.cd>0){SL1136.n.cdKeep++;toast('🪨 돌을 다시 끼우는 중이에요',1.2);return;}
  const tog=SL1136.tog,hold=typeof SL1120.id==='number';
  SL1120.aim=false;SL1120.id=null;SL1136.tog=false;document.body.classList.remove('slAim1120','slTog1136');SL1120.fix=0.6;
  SL1136.last={fire:!!fire,tog,hold,held:Math.round(held)};
  if(!fire){if(tog)SL1136.n.cancel++;return;}
  if(G111.cd>0){toast('🪨 돌을 다시 끼우는 중이에요',1.4);return;}
  V1120.stat.slFire++;if(tog)SL1136.n.fire++;else if(hold)SL1136.n.hold++;fireSling();};
function slFire1136(){if(!SL1120.aim)return false;if(!SL1136.tog&&SL1120.id!=='tog')return false;slEnd1120(true);return true;}
function slCancel1136(){if(!SL1120.aim)return false;slEnd1120(false);return true;}
/* 🪨 버튼: 조준 중이면 발사(조준 모드) / 아니면 조준 시작(톡 = 조준 모드, 꾹 = 떼면 발사) */
addEventListener('pointerdown',e=>{try{const b=document.getElementById('bGad');if(!b||!e.target||!b.contains(e.target))return;
    if(SL1120.aim){e.preventDefault();e.stopImmediatePropagation();if(SL1136.tog)slFire1136();return;}
    if(!slCan1120())return;
    e.preventDefault();e.stopImmediatePropagation();b.classList.remove('new');
    slStart1120(e.pointerId);try{b.setPointerCapture(e.pointerId);}catch(_){}}catch(er){slErr1136(er);}},true);
/* 컴퓨터: 조준 모드에서 Space = 발사, Esc = 그만두기 */
addEventListener('keydown',e=>{try{if(!SL1120.aim||e.repeat)return;
    if(e.code==='Escape'){slCancel1136();return;}
    if(e.code==='Space'&&SL1136.tog){e.preventDefault();e.stopImmediatePropagation();slFire1136();}}catch(er){slErr1136(er);}},true);
/* 발사·취소 버튼 */
document.body.insertAdjacentHTML('beforeend','<button id="slF1136" class="hud" type="button" aria-label="새총 발사"><b>🎯</b><span>발사</span></button><button id="slX1136" class="hud" type="button" aria-label="조준 그만두기">✕</button>');
{const f=document.getElementById('slF1136'),x=document.getElementById('slX1136');
  const on=(el,fn)=>el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{fn();}catch(er){slErr1136(er);}});
  on(f,()=>{if(!slFire1136())return;try{vib(12);}catch(_){}});on(x,()=>{if(slCancel1136())try{sfx('tap');}catch(_){}});}
{const st=document.createElement('style');st.textContent=`
#slF1136,#slX1136{display:none;pointer-events:auto;border:0;padding:0;margin:0;font-family:'Jua',sans-serif;touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;z-index:6;transition:translate .06s}
body.slAim1120.slTog1136 #slF1136,body.slAim1120.slTog1136 #slX1136{display:grid}
#slF1136{right:calc(18px + var(--safe-area-inset-right,env(safe-area-inset-right)));bottom:calc(24px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));width:108px;height:108px;border-radius:50%;
  background:var(--hud-aim,#ff8a1a);color:#fff;box-shadow:0 7px 0 var(--hud-aim-lip,#c0401a),0 10px 18px #0004;place-items:center;align-content:center;font-size:21px;line-height:1.1;text-shadow:0 1px 0 #0003}
#slF1136 b{display:block;font-size:30px;line-height:1}#slF1136 span{display:block;margin-top:2px}
#slF1136:active{translate:0 5px;box-shadow:0 2px 0 var(--hud-aim-lip,#c0401a),0 5px 10px #0004}
#slF1136.cd1136{opacity:.62}
#slX1136{right:calc(48px + var(--safe-area-inset-right,env(safe-area-inset-right)));bottom:calc(150px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));width:48px;height:48px;border-radius:50%;
  background:var(--hud-soft,#fff6e6);color:var(--hud-soft-ink,#7a4f1a);box-shadow:0 4px 0 var(--hud-soft-lip,#d9b98a),0 6px 12px #0003;place-items:center;font-size:22px;line-height:1}
#slX1136:active{translate:0 3px;box-shadow:0 1px 0 var(--hud-soft-lip,#d9b98a),0 4px 8px #0003}
@media (max-width:400px){#slF1136{width:96px;height:96px;font-size:19px}#slF1136 b{font-size:27px}}
body.slTog1136 #gadL{font-size:0!important}body.slTog1136 #gadL::after{content:'발사';font-size:12px}
`;document.head.appendChild(st);}
/* 조준 모드 안내 글: '놓으면 발사!' 대신 '발사를 눌러요', 돌 끼우는 중엔 발사 버튼을 흐리게 */
{const _st=slTick1120;slTick1120=function(dt){const r=_st.apply(this,arguments);
    try{if(SL1120.aim&&SL1136.tog){const el=document.getElementById('slT1120');if(el){const t=el.textContent;if(t.includes('놓으면 발사!'))el.textContent=t.replace('놓으면 발사!','발사를 눌러요');}
        const f=document.getElementById('slF1136');if(f)f.classList.toggle('cd1136',G111.cd>0);}}catch(e){slErr1136(e);}return r;};}
/* 안내 글: '꾹 누르면' → '누르면 확대 조준, 다시 누르면 발사' */
const SLTX1136=[['도구 버튼을 꾹 누르면 확대해서 조준해요','새총 버튼을 누르면 확대 조준, 걸으면서 맞추고 다시 누르면 발사해요'],
  ['도구 버튼(새총)을 꾹 눌러 확대해서 맞혀요!','새총 버튼을 눌러 확대해서 맞혀요!'],
  ['도구 버튼을 꾹 누르면 확대돼요. 새에 맞추고 손을 떼면 발사','새총 버튼을 누르면 확대돼요. 걸으면서 새에 맞추고 발사']];
{const _t=toast;toast=function(msg,sec){try{if(typeof msg==='string')for(const [a,b] of SLTX1136)if(msg.includes(a))msg=msg.replace(a,b);}catch(e){slErr1136(e);}return _t.call(this,msg,sec);};}
{const _bl=birdLabel1120;birdLabel1120=function(){const r=_bl.apply(this,arguments);
    try{const lb=document.getElementById('tlabel');if(lb&&lb.innerHTML.includes('새총 버튼을 꾹! 확대해서 맞혀요'))lb.innerHTML=lb.innerHTML.replace('새총 버튼을 꾹! 확대해서 맞혀요','새총 버튼을 눌러 확대해서 맞혀요');}catch(e){slErr1136(e);}return r;};}
if(window.__dbg)Object.assign(window.__dbg,{SL1136,slStart1120,slEnd1120,slFire1136,slCancel1136,slTogOn1136,joy1136:()=>({id:joy.id,x:+joy.x.toFixed(2),y:+joy.y.toFixed(2)})});
