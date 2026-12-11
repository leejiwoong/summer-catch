/* ================= v1.18.0 아동 사용성 (Q7: 큰 터치 영역 · 글자 크기 · 쉬는 시간 알림) ================= */
/* 1) 손가락이 작은 아이도 정확히 누르도록 창 안 버튼·닫기·스위치·입력칸의 누르는 영역을 48dp 이상으로 (보이는 모양은 거의 그대로)
   2) 설정 → 아이·보호자: 글자 크기(보통·크게·아주 크게). 창·안내 글자만 키우고, 화면 위 버튼(HUD)은 그대로 둬요
   3) 설정 → 아이·보호자: 쉬는 시간 알림(끔·20·30·45·60분). 이어서 논 시간이 되면 부드럽게 쉬자고 알려 줘요(게임을 막지 않음). 오늘 논 시간 표시
   4) 튜토리얼·도우미 안내 상자가 열린 창의 버튼을 가리던 것: 창이 열려 있는 동안은 안내 상자를 잠시 숨김
   설정은 게임 기록이 아니라 이 기기 설정(localStorage 'sc_ux118')에 따로 둬요. 기록(저장 데이터)은 바뀌지 않아요. */
const UX118_KEY='sc_ux118';
const UX118=Object.assign({fs:0,rest:0,day:'',mins:0},(()=>{try{return JSON.parse(localStorage.getItem(UX118_KEY))||{};}catch(e){return {};}})());
const FS118_K=[1,1.15,1.3],FS118_NAME=['보통','크게','아주 크게'],REST118=[0,20,30,45,60];
const V118={sess:0,hiddenAt:0,nextAt:0,shown:0,applied:1,sheets:0,rules:0};
function ux118Save(){try{localStorage.setItem(UX118_KEY,JSON.stringify(UX118));}catch(e){}}
function day118(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
document.head.insertAdjacentHTML('beforeend',`<style id="st118">
/* 48dp 누르는 영역 */
.ov .x{width:48px!important;height:48px!important}
.ov button:not(.x){min-height:48px!important;min-width:48px}
.ov input:not([type=range]):not([type=checkbox]):not([type=radio]),.ov select{min-height:48px!important}
.ov input[type=range]{height:48px!important}
.tg{position:relative}
.tg::before{content:'';position:absolute;inset:-8px -4px}
#cWx{position:relative}
#cWx::before{content:'';position:absolute;inset:-13px -6px}
#cSkip{min-height:48px!important;min-width:64px;padding:4px 12px!important;top:2px!important;right:4px!important}
/* 창이 열려 있으면 안내 상자를 잠시 숨김(창 버튼을 가리지 않게) */
body.ovOn118 #coach{visibility:hidden}
/* 쉬는 시간 알림 */
#restO .card{width:min(92vw,420px);text-align:center}
#restO .rIc{font-size:54px;line-height:1.1}
#restO h2{font:24px 'Jua',sans-serif;color:var(--leaf2);margin:6px 0}
#restO p{font:16px/1.5 'Gowun Dodum',sans-serif;margin:6px 0 12px}
#restO .rBtns{display:flex;gap:8px;flex-wrap:wrap}
#restO .rBtns button{flex:1 1 140px;font:17px 'Jua',sans-serif;border-radius:14px;padding:10px 12px;background:#eef3ea;color:#3a5244}
#restO .rBtns button.go{background:var(--leaf);color:#fff}
@media (orientation:landscape) and (max-height:560px){#restO .card{padding:12px 16px}#restO .rIc{font-size:34px}#restO h2{font-size:21px;margin:2px 0}#restO p{margin:4px 0 8px}}
/* 낮은 가로 화면(폰 800×360)에서 도감 머리가 커진 만큼 여백을 줄여 친구 카드 자리를 지켜요 */
@media (orientation:landscape) and (max-height:560px){#dex>.card{padding-top:10px;padding-bottom:10px}#dex .dh{margin-bottom:0}#dex .bar{margin-bottom:3px}#dStat{margin-bottom:3px}#dTabs{padding-bottom:4px}#dFilt.seg{padding:0}#dex .dfl{margin-bottom:2px}}
/* 세로 화면: 위쪽 버튼(미션·도감·사육장·메뉴)도 48dp */
#tr .ib{min-width:48px}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="restO" role="dialog" aria-label="쉬는 시간"><div class="card">
<div class="rIc">🌳</div><h2>잠깐 쉬어 갈까요?</h2><p id="restTx"></p>
<div class="rBtns"><button class="go" id="bRestOk">좋아요, 쉴게요</button><button id="bRestMore">조금만 더</button></div></div></div>`);

/* ---- 글자 크기: 스타일 규칙의 글자 크기(px)를 배수로 바꿔요. 원래 값을 기억해서 '보통'이면 그대로 되돌려요 ---- */
const FS118_ORIG=new WeakMap();
const HUD118=/#(tl|tr|bBag|shoot|act|joy|sneak|cross|tlabel|combo|bagP|spd17|swBtns|digB|brB|anomT|guide19|tMark|tArrow|fps|zfade|cineFx|bRide|cWx|cCoin|mini|hurt|vig)\b|\.hud\b|\.ib\b|\.chip\b|^(html|body)$/;
function fsWalk118(rules,k){for(const r of rules){
  if(r.style&&r.selectorText!==undefined){let o=FS118_ORIG.get(r);if(o===undefined){o=r.style.getPropertyValue('font-size')||'';FS118_ORIG.set(r,o);}
    if(o&&/^[\d.]+px$/.test(o)&&!HUD118.test(r.selectorText)){const pri=r.style.getPropertyPriority('font-size');const v=k===1?o:(parseFloat(o)*k).toFixed(1)+'px';if(r.style.getPropertyValue('font-size')!==v){r.style.setProperty('font-size',v,pri);V118.rules++;}}}
  if(r.cssRules&&r.cssRules.length)fsWalk118(r.cssRules,k);}}
function fsApply118(force){const k=FS118_K[UX118.fs|0]||1;const n=document.styleSheets.length;
  if(!force&&k===V118.applied&&n===V118.sheets)return;
  if(k===1&&V118.applied===1&&!force){V118.sheets=n;return;}
  for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules;}catch(e){continue;}if(rs)fsWalk118(rs,k);}
  V118.applied=k;V118.sheets=n;document.documentElement.dataset.fs=String(UX118.fs|0);}

/* ---- 설정 화면: 아이·보호자 묶음 ---- */
function uxUI118(){const sg=$('#sg118');if(!sg)return;
  sg.querySelectorAll('#fs118 button').forEach(b=>b.classList.toggle('on',+b.dataset.v===(UX118.fs|0)));
  sg.querySelectorAll('#rest118 button').forEach(b=>b.classList.toggle('on',+b.dataset.v===(UX118.rest|0)));
  if(UX118.day!==day118()){UX118.day=day118();UX118.mins=0;}
  const m=Math.floor(UX118.mins||0);
  $('#play118').textContent=`오늘 이 기기에서 논 시간: ${m<1?'1분 안':m>=60?Math.floor(m/60)+'시간 '+(m%60)+'분':m+'분'}`+(UX118.rest?` · ${UX118.rest}분마다 쉬자고 알려 줘요 (게임을 막지는 않아요)`:'');}
(function(){const help=[...document.querySelectorAll('#settings .sg')].find(s=>/도움말/.test(s.querySelector('h3')?.textContent||''));
  const html=`<div class="sg" id="sg118"><h3>아이·보호자</h3>
<div class="srow"><span>글자 크기</span><div class="seg" id="fs118">${FS118_NAME.map((n,i)=>`<button data-v="${i}">${n}</button>`).join('')}</div></div>
<div class="srow"><span>쉬는 시간 알림</span><div class="seg" id="rest118">${REST118.map(v=>`<button data-v="${v}">${v?v+'분':'끔'}</button>`).join('')}</div></div>
<p class="sn118" id="play118" style="font:13px/1.4 'Gowun Dodum',sans-serif;color:#56705e;margin:6px 2px 2px"></p></div>`;
  if(help)help.insertAdjacentHTML('beforebegin',html);else $('#settings .card').insertAdjacentHTML('beforeend',html);
  $('#fs118').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;UX118.fs=+b.dataset.v;ux118Save();fsApply118(true);uxUI118();try{sfx&&sfx('tap');}catch(_){}});
  $('#rest118').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;UX118.rest=+b.dataset.v;V118.sess=0;V118.nextAt=0;ux118Save();uxUI118();try{sfx&&sfx('tap');}catch(_){}});
})();

/* ---- 쉬는 시간: 게임 화면이 보이고 모험을 시작한 동안만 셉니다. 5분 넘게 앱을 내려 두면 쉰 것으로 보고 다시 0부터 ---- */
function restShow118(){const m=Math.round(V118.sess/60);
  $('#restTx').innerHTML=`벌써 <b>${m}분</b> 동안 탐험했어요!<br>먼 곳을 바라보고 물 한 잔 마셔요.<br>친구들은 그대로 기다려요 🙂`;
  $('#restO').classList.add('on');V118.shown++;try{resetInput&&resetInput();}catch(e){}try{sfx&&sfx('tap');}catch(e){}}
function restClose118(more){$('#restO').classList.remove('on');V118.sess=0;V118.nextAt=more?10*60:0;}
$('#bRestOk').onclick=()=>restClose118(false);
$('#bRestMore').onclick=()=>restClose118(true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)V118.hiddenAt=Date.now();else{if(V118.hiddenAt&&Date.now()-V118.hiddenAt>5*60*1000){V118.sess=0;V118.nextAt=0;}V118.hiddenAt=0;}});
let tick118Last=Date.now();
function tick118(){const now=Date.now(),dt=Math.min(5,(now-tick118Last)/1000);tick118Last=now;
  const anyOv=document.querySelector('.ov.on:not(#start)');document.body.classList.toggle('ovOn118',!!anyOv);
  fsApply118(false);
  if($('#settings').classList.contains('on'))uxUI118();
  const playing=!document.hidden&&!$('#start').classList.contains('on');
  if(!playing)return;
  if(UX118.day!==day118()){UX118.day=day118();UX118.mins=0;}
  UX118.mins=(UX118.mins||0)+dt/60;V118.sess+=dt;
  if((now/1000|0)%30===0)ux118Save();
  const lim=UX118.rest?(V118.nextAt||UX118.rest*60):0;
  if(lim&&V118.sess>=lim&&!anyOv&&!$('#restO').classList.contains('on'))restShow118();}
setInterval(tick118,500);
addEventListener('pagehide',ux118Save);
fsApply118(true);
if(window.__dbg)Object.assign(window.__dbg,{UX118,V118,fsApply118,restShow118});
