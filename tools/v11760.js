/* ================= v1.176 디자인 다듬기 4 (next에 쌓는 중, 릴리즈 전) =================
   v1.175.0 뒤에 next에 쌓는 화면·디자인 변경이에요. 기존 함수를 감싸거나 CSS만 더하고, 실패하면 원래 모습으로 돌아가요.
   tools/v11750.js(v1.175.0으로 나감)는 고치지 않아요. */
const DZ1197={err:null};
function dzErr1197(e){if(!DZ1197.err)DZ1197.err=String(e&&e.message||e);}

/* 1) 튜토리얼 1~2단계 이름표 쉬기 · 하늘 친구 첫 알림 한 문장 (DESIGN 32장)
   전: 새 게임 튜토리얼 1/6 '걸어 볼까요?' 동안 먼 새를 보면 가운데 이름표가 '처음 보는 친구! 너무 높아요 · 내려올 때를 노려요',
       '살금살금 더 가까이 · 그물도 좋아요'처럼 떴어요. v1.175(27장)가 새총 이름표를 쉬게 하자, 그 밑에 깔려 있던 옛 v1.15 이름표
       (새를 그물·그물 발사기로 잡던 때의 안내)가 그대로 보인 것이에요. 지금 새는 그물로 안 잡혀서 틀린 안내였어요.
       튜토리얼이 끝나면 하늘 친구 첫 알림도 옛 '그물 발사기 버튼을 꾹…'(bird15)과 '새는 새총으로…'(bird1120)가 따로 있었어요.
   후: 튜토리얼 걷기·둘러보기(1~2/6, 시작 직후 튜토리얼 전 포함) 동안에는 가운데 이름표를 쉬어요.
       3/6부터는 튜토리얼 친구(그리고 새가 아닌 친구)를 바라볼 때만 이름표가 나오고, 먼 새·물고기 떼·낚시 자리 이름표는 튜토리얼이 끝날 때까지 쉬어요.
       옛 bird15 알림은 띄우지 않고(이미 본 것으로 적음), 하늘 친구 첫 알림은 '곤충은 그물 발사기, 새는 새총' 한 문장으로 바꿔요.
       시작 직후 튜토리얼 전 쉬기는 처음 6초까지만이에요. 튜토리얼 진행·잡기 버튼·새총 규칙·저장 칸은 그대로예요. 실패하면 원래대로 보여요. */
const TL1197={n:0,last:'',msg:'🪨 날아다니는 곤충은 그물 발사기, 새는 새총으로 잡아요! 새총 버튼을 누르면 확대돼요. 걸으면서 새에 맞추고 다시 누르면 발사, 어질어질할 때 다가가서 잡기!'};
/* 시작 직후 튜토리얼이 켜지기 전(save.tut 0)은 처음 6초만 쉬어요. 튜토리얼이 어떤 이유로 안 켜져도 이름표가 계속 숨지 않게요 */
const tlQuiet1197=()=>{try{if(typeof TUT!=='undefined'&&TUT.on)return true;if(!started||save.tut)return false;if(!TL1197.t0)TL1197.t0=performance.now();return performance.now()-TL1197.t0<6000;}catch(_){return false;}};
const tlHide1197=()=>{if(!tlQuiet1197())return false;const st=(typeof TUT!=='undefined'&&TUT.on)?TUT.step:0;
  if(st<=1)return true;
  if(!focus)return true;
  if(focus.tut||(typeof TUT!=='undefined'&&focus===TUT.c))return false;
  return focus.sp&&focus.sp.mode==='bird';};
try{const _uc1197=updContext;updContext=function(){const r=_uc1197.apply(this,arguments);
    try{if(tlHide1197()){const lb=$('#tlabel');if(lb&&lb.innerHTML){TL1197.last=lb.innerText.trim().slice(0,60);lb.innerHTML='';TL1197.n++;}
        const cr=$('#cross');if(cr&&cr.className==='hud near')cr.className='hud';}}catch(e){dzErr1197(e);}
    return r;};}catch(e){dzErr1197(e);}
try{const _tip1197=tip;tip=function(key,msg){try{
      if(key==='bird15'){if(save.tips&&!save.tips.bird15){save.tips.bird15=1;persist();}return;}
      if(key==='bird1120'){msg=TL1197.msg;if(save.tips&&!save.tips.bird1120)TL1197.shown=msg;}}catch(e){dzErr1197(e);}
    return _tip1197.call(this,key,msg);};}catch(e){dzErr1197(e);}
/* 점검: quiet = 지금 튜토리얼 중, hide = 지금 이름표를 쉬는지, n = 쉰 횟수, label = 지금 이름표 글 */
function tlAudit1197(){let hide=false;try{hide=tlHide1197();}catch(e){dzErr1197(e);}
  const lb=document.getElementById('tlabel');
  return {err:DZ1197.err,quiet:tlQuiet1197(),hide,n:TL1197.n,last:TL1197.last,label:lb?lb.innerText.trim():null,step:(typeof TUT!=='undefined'?TUT.step:-1),on:!!(typeof TUT!=='undefined'&&TUT.on),
    b15:!!(save.tips&&save.tips.bird15),b1120:!!(save.tips&&save.tips.bird1120),shown:TL1197.shown||''};}
if(window.__dbg)Object.assign(window.__dbg,{TL1197,tlAudit1197});
