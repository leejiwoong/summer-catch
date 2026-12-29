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