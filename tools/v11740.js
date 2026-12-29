/* ================= v1.174 디자인 다듬기 2 (next에 쌓는 중, 릴리즈 전) =================
   2026-12-29부터 매시 회차가 DESIGN.md 19장 백로그를 하나씩 고쳐 이 파일에 더해요. 놀이·코인·저장(v14)·상품 11개·지역 잠금은 그대로.
   1) 가방 창: 바탕이 96% 흰색이라 뒤 풍경·이름표 글자가 비쳐 흐려 보였고, 폰 가로(800×360)에서는 위쪽 알림이 가방 윗줄에 덮여 알림 끝 글자가 잘렸어요.
      → 바탕은 불투명 흰색. 알림이 떠 있는 동안 가방이 알림과 겹치면 가방 위쪽을 알림 아래로 내려요(알림이 사라지면 원래 자리).
        내릴 자리가 모자라면(가방 높이 150px 미만) 알림을 가방 위로 올려 둘 다 읽히게 해요.
   2) 알림 자리: 폰 가로 640×360에서 가방이 열려 있으면 알림 자리 후보가 모두 가방과 겹쳐서, 긴 알림이 오른쪽 위로 가 '타기' 버튼 위쪽 절반을 덮었어요.
      → 알림 자리를 고른 뒤에도 무언가와 겹치면, 위 정보 줄 아래에서 오른쪽 세로 줄 버튼(타기·가방) 앞까지만 쓰는 자리를 하나 더 재 보고 덜 겹치면 그리로 옮겨요.
   3) 사육장 창: 버튼 색이 7가지(주황 둘·크림·노랑 …)라 어지러웠어요. → DESIGN 6장 버튼 역할대로: 주황은 '먹이 주기' 하나, 친구 줄은 보통 + 두 번째 행동 두 가지.
   시험: __dbg.dzAudit1174(), __dbg.pbAudit1176() */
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
/* ---------- 2) 알림 자리: 오른쪽 세로 줄 버튼 앞 자리 ---------- */
DZ1174.tp={n:0,pick:null};
function tpCost1175(r,obs,S){const W=innerWidth,H=innerHeight,mid={l:W/2-120,r:W/2+120,t:H/2-26,b:H/2+78};
  let c=0;if(r.l<S.l-1||r.r>S.r+1||r.t<S.t-1||r.b>S.b+1)c+=1e6;for(const o of obs)c+=X1220(r,o.r)*(o.btn?4:1);return c+X1220(r,mid)*3;}
function tpFix1175(){const el=document.getElementById('toast');
  if(!HUD1220.on||!el||!el.classList.contains('on')||document.body.classList.contains('perfOn'))return;
  const W=innerWidth,H=innerHeight,S=sa1220(),m=10,obs=hudEls1220();
  const c0=tpCost1175(R1220(el),obs,S);if(c0===0)return;
  const tlc=obs.filter(o=>o.e.closest&&o.e.closest('#tl')).map(o=>o.r);
  const tlR=tlc.length?Math.max(...tlc.map(r=>r.r)):S.l;
  const te=document.getElementById('tr'),tr=te&&vis1220(te)?R1220(te):{l:S.r,t:S.t,r:S.r,b:S.t};
  /* 위 정보 줄 아래, 화면 오른쪽에 세로로 선 버튼(타기·가방 등)의 왼쪽 끝(알림이 놓일 높이 100px 안에 걸리는 것만) */
  const col=obs.filter(o=>!(o.e.closest&&o.e.closest('#tl'))&&o.e.id!=='tr'&&o.e.id!=='bagP'&&o.r.l>W*0.6&&o.r.b>tr.b+2&&o.r.t<tr.b+8+100).reduce((a,o)=>Math.min(a,o.r.l),S.r);
  const L=tlR+m,Rr=col-m;if(Rr-L<160)return;
  const keep={maxWidth:el.style.maxWidth,left:el.style.left,top:el.style.top,transform:el.style.transform};
  el.style.maxWidth=(Rr-L)+'px';const w=el.offsetWidth,h=el.offsetHeight,cx=(L+Rr)/2,top=tr.b+8;
  const c1=tpCost1175({l:cx-w/2,r:cx+w/2,t:top,b:top+h},obs,S);
  if(c1<c0){Object.assign(el.style,{left:cx+'px',top:top+'px',transform:'translateX(-50%)'});HUD1220.pick='버튼 앞';DZ1174.tp.n++;DZ1174.tp.pick='버튼 앞';}
  else Object.assign(el.style,keep);}
{const _pl1175=place1220;place1220=function(){const o=_pl1175.apply(this,arguments);try{tpFix1175();}catch(e){dzErr1174(e);}return o;};}
/* ---------- 3) 사육장 창 버튼 역할 (DESIGN 2·6장) ----------
   전: 한 창에 주황 버튼이 둘(먹이 주기·곤충 한살이 관찰), 특별 먹이는 크림색, 친구 줄의 이름 짓기는 노란색이라 버튼 색이 7가지.
   후: 주황은 '먹이 주기' 하나, 특별 먹이는 먹이 주기의 연한 주황(같은 행동의 보조), 한살이 관찰은 연구소와 같은 정보 파랑,
       친구 줄은 이름 짓기 = 보통(회녹색) · 놓아주기 = 두 번째 행동(연한 풀색) 두 가지만. 못 누를 때 회색·'정말 보낼까요?' 분홍은 그대로. */
document.head.insertAdjacentHTML('beforeend',`<style>
body #lcRow #bLc{background:var(--c-info-bg,#e3effd);color:var(--c-info-ink,#11649a);box-shadow:0 5px 0 #b7d2f0}
body #bFeedSp1171{background:var(--c-warn-bg,#fff1e8);color:var(--orange2,#c94a08);box-shadow:0 4px 0 #ffcfae}
body #pList .pr button.nmB190,body #pList .pr button.nmB190.has{background:var(--c-neutral-bg,#eef3ea);color:var(--c-neutral-ink,#3a5244);box-shadow:0 2px 0 #cbd9c4}
</style>`);
/* 시험: 보이는 사육장 버튼의 바탕색 — 주황(받기 제외) 수, 친구 줄 하나의 버튼 색 수 */
function pbAudit1176(){const o={err:DZ1174.err,orange:0,colors:0,row:[]};
  try{const vis=b=>{const r=b.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(b).visibility!=='hidden';};
    const bs=[...document.querySelectorAll('#pets button')].filter(vis),bg=b=>getComputedStyle(b).backgroundColor;
    o.orange=bs.filter(b=>b.id!=='bHarv'&&!b.closest('#pTabs')&&bg(b)==='rgb(255, 106, 26)').length;
    o.colors=new Set(bs.filter(b=>!b.closest('#pTabs')&&!b.disabled).map(bg)).size;
    const row=document.querySelector('#pList .pr');if(row)o.row=[...new Set([...row.querySelectorAll('button')].filter(vis).map(bg))];
  }catch(e){o.err=o.err||String(e&&e.message||e);}
  return o;}
if(window.__dbg)Object.assign(window.__dbg,{DZ1174,dzAudit1174,bagDodge1174,tpFix1175,place1220,pbAudit1176});
