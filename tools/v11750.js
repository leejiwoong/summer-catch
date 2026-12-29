/* ================= v1.175 디자인 다듬기 3 (next에 쌓는 중, 릴리즈 전) =================
   v1.174.0 뒤에 next에 쌓는 변경이에요. 기존 함수를 감싸거나 CSS만 더하고, 실패하면 원래 모습으로 돌아가요.
   tools/v11740.js(v1.174.0으로 나감)는 고치지 않아요. */
const DZ1179={err:null,css:false};
function dzErr1179(e){if(!DZ1179.err)DZ1179.err=String(e&&e.message||e);}

/* 1) 미션 창 줄 버튼 역할·폭 (DESIGN 25장)
   전: '다음 목표' 줄의 길 안내 버튼(보기·사러 가기·지역 보기·도감)이 모두 주황이라 창 한 화면에 주황 버튼이 4~5개,
       버튼 폭이 글자 길이대로 48~74px로 들쭉날쭉하고 '사러 가기'·'지역 보기'는 글자가 버튼에 꽉 차 보였어요.
   후: 길 안내 버튼은 정보 역할(진한 파랑 글씨). 줄 바탕이 이미 연한 파랑이라 버튼은 흰 바탕 + 파랑 테두리로 구분해요. 주황은 보상을 받는 '받기'만(6장 버튼 역할).
       줄 오른쪽 버튼은 최소 폭 78px·양옆 여백 14px로 한 열에 맞춰요. 높이 48px, 글자 크기·문구는 그대로. CSS만 더해요. */
try{const st=document.createElement('style');st.id='qb1179';
  st.textContent=`#quest .qi>button{min-width:78px;min-height:48px;padding-left:14px;padding-right:14px;box-sizing:border-box}
#quest .qi.g1300:not(.g1300-claim)>button:not(:disabled){background:#fff;color:var(--c-info-ink,#11649a);box-shadow:inset 0 0 0 1.5px #a9cdf2}`;
  document.head.appendChild(st);DZ1179.css=true;}catch(e){dzErr1179(e);}

/* 미션 창 점검: orange = 받기가 아닌데 주황인 버튼 수, w = 줄 버튼 폭(최소·최대), gap = 글자 양옆 여백 가장 작은 값, small = 48px 아래 수, ovf = 글자가 넘친 수 */
function qbAudit1179(){const o={err:DZ1179.err,css:DZ1179.css,n:0,orange:0,claim:0,wMin:0,wMax:0,gap:99,small:0,ovf:0};
  try{const bs=[...document.querySelectorAll('#quest .qi>button')].filter(b=>b.offsetParent);o.n=bs.length;const ws=[];
    for(const b of bs){const r=b.getBoundingClientRect(),cs=getComputedStyle(b),rg=document.createRange();rg.selectNodeContents(b);const tw=rg.getBoundingClientRect().width;
      ws.push(Math.round(r.width));o.gap=Math.min(o.gap,Math.round((r.width-tw)/2));if(r.height<47.5||r.width<47.5)o.small++;if(b.scrollWidth>b.clientWidth+1)o.ovf++;
      const orng=/^rgb\(255, 106, 26\)/.test(cs.backgroundColor),cl=b.innerText.trim()==='받기';if(orng&&cl)o.claim++;else if(orng&&!b.disabled)o.orange++;}
    o.wMin=ws.length?Math.min(...ws):0;o.wMax=ws.length?Math.max(...ws):0;}catch(e){o.err=o.err||String(e&&e.message||e);}
  return o;}

if(window.__dbg)Object.assign(window.__dbg,{DZ1179,qbAudit1179});

/* 2) 폰 세로 도감 위쪽 줄이기 (DESIGN 26장)
   전: 폰 세로(360×640)에서 진행 막대 12px, 진행 글 2줄, 축제·계절 안내가 각각 2줄로 쌓여 친구 칸이 창 위에서 448px에 시작했어요(첫 줄 친구 이름이 화면 밖).
   후: 폰 가로(14장)처럼 진행 글·안내를 12.5px 한 줄로 접고(누르면 모두 펼침, 같은 body.dso1750), 막대 6px·제목 줄 아래 여백 4px. 글자·버튼 크기·탭·고르기 줄은 그대로.
   높이 500px 이하(14장 규칙이 이미 있음)와 폭 521px 이상(태블릿·PC)에는 걸지 않아요. CSS + 누르기 하나, 실패하면 원래 모습. */
const DX1180={maxW:520,minH:501,css:false};
try{const st=document.createElement('style');st.id='dx1180';
  st.textContent=`@media (max-width:${DX1180.maxW}px) and (min-height:${DX1180.minH}px){
html body #dex>.card>.dh{margin-bottom:4px!important}
html body #dex>.card>.bar{height:6px!important;margin:2px 0 6px!important}
html body #dex #dStat,html body #dex .fl120,html body #dex .sl126{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;font-size:12.5px!important;line-height:18px!important;margin:0 0 2px!important;cursor:pointer;-webkit-tap-highlight-color:transparent}
html body.dso1750 #dex #dStat,html body.dso1750 #dex .fl120,html body.dso1750 #dex .sl126{white-space:normal!important}
}`;
  document.head.appendChild(st);DX1180.css=true;}catch(e){dzErr1179(e);}
const dxOn1180=()=>{try{return matchMedia(`(max-width:${DX1180.maxW}px) and (min-height:${DX1180.minH}px)`).matches;}catch(_){return false;}};
try{document.addEventListener('click',e=>{try{if(!dxOn1180())return;const t=e.target;if(!t||!t.closest)return;if(t.closest('#dex #dStat,#dex .fl120,#dex .sl126')){document.body.classList.toggle('dso1750');if(typeof sfx==='function')try{sfx('tap')}catch(_){}}}catch(_){}},false);}catch(e){dzErr1179(e);}

/* 도감 점검(도감이 열린 상태에서): on = 세로 규칙이 걸리는 화면, first = 첫 친구 칸이 창 위에서 몇 px, lines = 진행 글·안내 높이, bar = 막대 높이, small = 48px 아래 탭·고르기 버튼 수 */
function dxAudit1180(){const o={err:DZ1179.err,css:DX1180.css,on:dxOn1180(),first:null,lines:[],bar:null,small:0,open:false};
  try{const ov=document.getElementById('dex'),c=document.querySelector('#dex>.card');o.open=!!(ov&&ov.classList.contains('on'));if(!o.open||!c)return o;
    const st=c.scrollTop;c.scrollTop=0;const cr=c.getBoundingClientRect(),fc=document.querySelector('#dGrid .dc');if(fc)o.first=Math.round(fc.getBoundingClientRect().top-cr.top);
    for(const e of c.querySelectorAll('#dStat,.fl120,.sl126'))if(e.offsetHeight)o.lines.push(e.offsetHeight);
    const bar=c.querySelector(':scope>.bar');if(bar)o.bar=bar.offsetHeight;
    for(const b of c.querySelectorAll('#dTabs button,#dFilt button')){if(!b.offsetParent)continue;const r=b.getBoundingClientRect();if(r.height<47.5)o.small++;}
    c.scrollTop=st;}catch(e){o.err=o.err||String(e&&e.message||e);}
  return o;}
if(window.__dbg)Object.assign(window.__dbg,{DX1180,dxAudit1180});
/* 3) 새 게임 첫 안내: 튜토리얼 동안 새총 안내 쉬기 (DESIGN 27장)
   전: 새 게임을 시작하면 튜토리얼 1/6 '걸어 볼까요? WASD 키로 걸어요'와 함께 먼 새를 보고
       '🪨 새는 새총으로 잡아요! 새총 버튼을 누르면 확대돼요…' 긴 알림(3줄)과 '처음 보는 친구! 새총 버튼을 눌러 확대해서 맞혀요' 이름표가 같이 떴어요.
       걷기를 배우는 첫 화면에서 새총 이야기가 먼저 나와 무엇을 해야 할지 헷갈렸어요.
   후: 튜토리얼이 켜져 있거나 시작 직후 아직 튜토리얼 전인 동안(save.tut 0)에는 새 이름표·새총 첫 알림을 쉬어요.
       첫 알림(tip 'bird1120')은 쓰지 않고 남겨 두었다가, 튜토리얼을 끝내거나 건너뛴 뒤 새가 30m 안에 보이면 한 번 떠요.
       새총 지급·새총 버튼·새 잡기 규칙은 그대로. 실패하면 원래대로 안내해요. */
const TQ1181={n:0,err:null};
const tqOn1181=()=>{try{return !!((typeof TUT!=='undefined'&&TUT.on)||(started&&!save.tut));}catch(_){return false;}};
try{const _bl1181=birdLabel1120;birdLabel1120=function(){try{if(tqOn1181()){TQ1181.n++;return;}}catch(e){if(!TQ1181.err)TQ1181.err=String(e&&e.message||e);}return _bl1181.apply(this,arguments);};}catch(e){dzErr1179(e);}
/* 튜토리얼 중 알림은 v1.160(TQ1160)이 이미 모아 두었다가 끝나면 보여 줘요. 그런데 시작 버튼을 누른 뒤 튜토리얼이 켜지기 전 0.7초 사이에 뜬 알림
   (새총 첫 알림·큰 동물 안내·계절 안내)은 그대로 떠서 튜토리얼 1/6 카드와 함께 보였어요. 그 사이(최대 5초)에 뜬 알림도 같은 줄에 넣어요. */
const tqGap1181=()=>{try{if(!started||TUT.on||save.tut)return false;if(!TQ1181.t0)TQ1181.t0=performance.now();return performance.now()-TQ1181.t0<5000;}catch(_){return false;}};
TQ1181.gap=0;
try{const _to1181=toast;toast=function(msg,sec){try{if(tqGap1181()&&typeof TQ1160!=='undefined'){if(!TQ1160.includes(msg)&&TQ1160.length<4)TQ1160.push(msg);TQ1181.gap++;return;}}catch(e){if(!TQ1181.err)TQ1181.err=String(e&&e.message||e);}return _to1181.apply(this,arguments);};}catch(e){dzErr1179(e);}
try{const _tt1181=tqTick1160;tqTick1160=function(dt){try{if(tqGap1181())return;}catch(_){}return _tt1181.apply(this,arguments);};}catch(e){dzErr1179(e);}
/* 점검: quiet = 지금 쉬는 중, n = 쉰 횟수, tip = 첫 알림을 이미 보여 줬는지 */
function tqAudit1181(){return {err:TQ1181.err||DZ1179.err,quiet:tqOn1181(),n:TQ1181.n,tip:!!(save.tips&&save.tips.bird1120),gap:TQ1181.gap,q:(typeof TQ1160!=='undefined'?TQ1160.length:-1),tut:save.tut,on:!!(typeof TUT!=='undefined'&&TUT.on)};}
if(window.__dbg)Object.assign(window.__dbg,{TQ1181,tqAudit1181});
