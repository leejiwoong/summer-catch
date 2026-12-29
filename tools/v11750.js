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
