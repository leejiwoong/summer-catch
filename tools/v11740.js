/* ================= v1.174 디자인 다듬기 2 (next에 쌓는 중, 릴리즈 전) =================
   2026-12-29부터 매시 회차가 DESIGN.md 19장 백로그를 하나씩 고쳐 이 파일에 더해요. 놀이·코인·저장(v14)·상품 11개·지역 잠금은 그대로.
   1) 가방 창: 바탕이 96% 흰색이라 뒤 풍경·이름표 글자가 비쳐 흐려 보였고, 폰 가로(800×360)에서는 위쪽 알림이 가방 윗줄에 덮여 알림 끝 글자가 잘렸어요.
      → 바탕은 불투명 흰색. 알림이 떠 있는 동안 가방이 알림과 겹치면 가방 위쪽을 알림 아래로 내려요(알림이 사라지면 원래 자리).
        내릴 자리가 모자라면(가방 높이 150px 미만) 알림을 가방 위로 올려 둘 다 읽히게 해요.
   시험: __dbg.dzAudit1174() */
const DZ1174={err:null,bag:{dodge:0,lift:0}};
function dzErr1174(e){if(!DZ1174.err)DZ1174.err=String(e&&e.stack||e).slice(0,600);}

/* ---------- 1) 가방 창 ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
body #bagP{background:#fff;border:1px solid #e3eadf}
body #toast.bt1174{z-index:7}
</style>`);
function bgToastR1174(){const t=document.getElementById('toast');if(!t||!t.classList.contains('on'))return null;
  const cs=getComputedStyle(t);if(cs.display==='none'||cs.visibility==='hidden')return null;   /* 나타나는 움직임(투명도 0→1) 중에도 미리 비켜요 */
  const r=t.getBoundingClientRect();return r.width>2&&r.height>2?r:null;}
function btSet1174(t,on){if(t&&t.classList.contains('bt1174')!==!!on)t.classList.toggle('bt1174',!!on);}
function bagDodge1174(){const p=document.getElementById('bagP'),t=document.getElementById('toast');
  try{if(!p)return;const open=p.classList.contains('open'),tr=open?bgToastR1174():null;
    DZ1174.bag.dodge=0;DZ1174.bag.lift=0;
    if(!tr){btSet1174(t,0);return;}
    const r=p.getBoundingClientRect();
    if(tr.right<=r.left+1||tr.left>=r.right-1||tr.bottom<=r.top+1||tr.top>=r.bottom-1){btSet1174(t,0);return;}
    /* 가방이 쓸 수 있는 아래 끝 = 원래 자리(bagPlace1330)의 top + 최대 높이 */
    const lim=Math.min(innerHeight-10,(parseFloat(p.style.top)||r.top)+(parseFloat(p.style.maxHeight)||r.height));
    const top=Math.ceil(tr.bottom+6),h=Math.floor(lim-top);
    if(tr.top<r.top+8&&h>=150){Object.assign(p.style,{top:top+'px',bottom:'auto',maxHeight:h+'px'});DZ1174.bag.dodge=1;btSet1174(t,0);}
    else{btSet1174(t,1);DZ1174.bag.lift=1;}
  }catch(e){dzErr1174(e);}}
{const _bp1174=bagPlace1330;bagPlace1330=function(){const o=_bp1174.apply(this,arguments);const p=document.getElementById('bagP');if(p&&p.classList.contains('open'))bagDodge1174();else{const t=document.getElementById('toast');btSet1174(t,0);}return o;};}
/* 알림이 뜨고 사라질 때 바로 다시 맞춰요(원래 자리 계산 → 피하기) */
try{const t=document.getElementById('toast');let q=0;if(t)new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;const p=document.getElementById('bagP');if(p&&p.classList.contains('open'))bagPlace1330();else btSet1174(t,0);});}).observe(t,{attributes:true,attributeFilter:['class']});}catch(e){dzErr1174(e);}

function dzAudit1174(){const o={err:DZ1174.err,bag:Object.assign({},DZ1174.bag)};
  try{const p=document.getElementById('bagP'),cs=getComputedStyle(p);o.bag.open=p.classList.contains('open');o.bag.bg=cs.backgroundColor;
    const m=/rgba?\(([^)]+)\)/.exec(cs.backgroundColor);o.bag.alpha=m?(m[1].split(',').length>3?+m[1].split(',')[3]:1):0;
    if(o.bag.open){const r=p.getBoundingClientRect(),tr=bgToastR1174();o.bag.rect=[r.left,r.top,r.right,r.bottom].map(Math.round);o.bag.in=r.top>=-0.5&&r.bottom<=innerHeight+0.5&&r.left>=-0.5&&r.right<=innerWidth+0.5;
      if(tr){o.bag.toast=[tr.left,tr.top,tr.right,tr.bottom].map(Math.round);o.bag.over=!(tr.right<=r.left+1||tr.left>=r.right-1||tr.bottom<=r.top+1||tr.top>=r.bottom-1);
        o.bag.toastTop=getComputedStyle(document.getElementById('toast')).zIndex;}}
  }catch(e){o.err=o.err||String(e&&e.message||e);}
  return o;}
if(window.__dbg)Object.assign(window.__dbg,{DZ1174,dzAudit1174,bagDodge1174});
