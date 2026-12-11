/* ================= v1.22 HUD 정리 (ROADMAP D2, docs/DESIGN.md 10장) =================
   - HUD 자리 규칙: 왼쪽 위 지도·정보 / 오른쪽 위 미션·도감·사육장·메뉴 / 왼쪽 아래 조이스틱 / 오른쪽 아래 잡기·그물 /
     그 위 세로 줄 탈것·가방 / 세로 줄 왼쪽 상황 버튼(잠수·위로) / 가운데 조준점·이름표는 아무것도 가리지 않아요.
   - 알림(토스트)이 화면 크기마다 다른 고정 자리에 떠서 지도 칩·조준점·이름표를 가리던 것 → 빈자리를 찾아 띄워요
     (위 가운데 빈 띠 → 그 아래 → 위 묶음 아래 → 아래 가운데 빈 띠 순서, 안전 영역 안).
   - hudAudit1220(): 안전 영역 밖·버튼끼리 겹침·버튼과 패널 겹침·알림이 다른 것을 가리는지 검사(스모크 4부가 사용).
   - 저장 데이터는 건드리지 않아요(화면 배치만).
*/
const HUD1220={n:0,pick:null,last:'',on:1,miss:0};
/* 숨 막대(#brB): 세로 폰에서 아래 가운데에 두면 그물·잡기 버튼과 겹쳐서 조이스틱 위로 옮겨요 */
document.head.insertAdjacentHTML('beforeend',`<style id="hud1220">
/* 창 안 탭 줄: 낮은 화면(800×360)에서 상점 탭이 눌려 반쯤 잘리던 것 → 줄 높이를 줄이지 않아요 */
body .ov .tabs,body .ov .seg{flex-shrink:0}
/* 이상 공간에서 땅을 파면 땅속 보기 창이 남은 시간 표시와 겹쳐서, 보기 창이 떠 있는 동안(약 3초)만 시간 표시를 숨겨요 */
body.digOn #anomT{visibility:hidden}
@media (orientation:portrait){body #brB{left:calc(16px + var(--safe-area-inset-left,env(safe-area-inset-left,0px)));transform:none;bottom:calc(166px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))}body #brB .bar{width:80px}
  /* 땅속 보기 창: 세로 화면에서 위에 두면 정보 칸(하트·코인)을 가려서 조준점 아래 빈자리로 */
  body #digV{top:calc(50% + 84px)}
  /* 이상 공간 남은 시간: 세로 화면에서 위 가운데면 지역 칸과 겹쳐서 오른쪽 위 버튼 아래로 */
  body #anomT{left:auto;right:calc(10px + var(--safe-area-inset-right,env(safe-area-inset-right,0px)));transform:none;top:calc(74px + var(--safe-area-inset-top,env(safe-area-inset-top,0px)))}}
</style>`);
function sa1220(){let p=document.getElementById('saProbe1220');
  if(!p){p=document.createElement('div');p.id='saProbe1220';p.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;'+
    ['top','right','bottom','left'].map(k=>`padding-${k}:var(--safe-area-inset-${k},env(safe-area-inset-${k},0px))`).join(';');document.body.appendChild(p);}
  const cs=getComputedStyle(p),f=k=>parseFloat(cs['padding'+k])||0;
  return{l:f('Left'),t:f('Top'),r:innerWidth-f('Right'),b:innerHeight-f('Bottom')};}
function vis1220(e){if(!e||!e.isConnected)return false;
  for(let p=e;p&&p!==document.documentElement;p=p.parentElement){const cs=getComputedStyle(p);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.05)return false;}
  const r=e.getBoundingClientRect();return r.width>=2&&r.height>=2&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight;}
const R1220=e=>{const r=e.getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom};};
const X1220=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t));
/* 화면 위 HUD 요소(창 .ov 밖). 알림·조준점·이름표·전체 화면 막은 뺀다 */
function hudEls1220(){const out=[],W=innerWidth,H=innerHeight;
  const skip=new Set(['toast','cross','tlabel','combo','saProbe1220','sneak']);
  const cands=new Set([...document.body.children,...document.querySelectorAll('.hud,#menuP,#bagP,#swBtns')]);
  for(const e of cands){if(!(e instanceof HTMLElement)||skip.has(e.id)||e.classList.contains('ov')||e.closest('.ov'))continue;
    if(/^(SCRIPT|STYLE|CANVAS|LINK)$/.test(e.tagName)&&e.id!=='mini')continue;
    const cs=getComputedStyle(e);if(cs.position!=='fixed'&&cs.position!=='absolute'&&!e.classList.contains('hud'))continue;
    if(!vis1220(e))continue;
    /* 왼쪽 위 정보 묶음은 칸마다(세로 화면에서 묶음 상자가 실제 칸보다 넓게 잡혀요) */
    if(e.id==='tl'){for(const c of e.querySelectorAll('#mini,.chips>*'))if(vis1220(c)){let r=R1220(c);
      /* 하트·효과 줄은 칸이 열 너비만큼 늘어나서 실제 아이콘들만 재요 */
      if((c.id==='hearts'||c.id==='fxRow')&&c.children.length){const k=[...c.children].map(R1220).filter(q=>q.r>q.l);if(k.length)r={l:Math.min(...k.map(q=>q.l)),t:Math.min(...k.map(q=>q.t)),r:Math.max(...k.map(q=>q.r)),b:Math.max(...k.map(q=>q.b))};}
      out.push({e:c,r,btn:c.matches('button')});}continue;}
    const r=R1220(e);if(r.r-r.l>=W*0.9&&r.b-r.t>=H*0.8)continue;
    out.push({e,r,btn:e.matches('button,[role=button]')});}
  return out;}
function place1220(force){const el=document.getElementById('toast');if(!HUD1220.on||!el||!el.classList.contains('on')||document.body.classList.contains('perfOn'))return;
  const W=innerWidth,H=innerHeight,key=W+'x'+H+'|'+el.textContent+'|'+document.body.className;
  const S=sa1220(),m=10,obs=hudEls1220();
  const box=id=>{const e=document.getElementById(id);return e&&vis1220(e)?R1220(e):null;};
  const tlc=obs.filter(o=>o.e.closest&&o.e.closest('#tl')).map(o=>o.r);
  const tl=tlc.length?{l:Math.min(...tlc.map(r=>r.l)),t:Math.min(...tlc.map(r=>r.t)),r:Math.max(...tlc.map(r=>r.r)),b:Math.max(...tlc.map(r=>r.b))}:{l:S.l,t:S.t,r:S.l,b:S.t},tr=box('tr')||{l:S.r,t:S.t,r:S.r,b:S.t},joy=box('joy')||{l:S.l,t:S.b,r:S.l,b:S.b};
  const mid={l:W/2-120,r:W/2+120,t:H/2-26,b:H/2+78};/* 조준점·이름표 자리 */
  const cands=[];
  {const L=tl.r+m,Rr=tr.l-m;if(Rr-L>=220){cands.push({n:'위 가운데',cx:(L+Rr)/2,top:S.t+12,mw:Math.min(420,Rr-L)});
    const below=obs.filter(o=>o.r.r>L&&o.r.l<Rr&&o.r.t<H*0.45&&!o.e.closest('#tl')&&o.e.id!=='tr').reduce((a,o)=>Math.max(a,o.r.b),0);
    if(below>0)cands.push({n:'위 가운데 아래',cx:(L+Rr)/2,top:below+8,mw:Math.min(420,Rr-L)});}}
  cands.push({n:'위 묶음 아래',cx:(S.l+S.r)/2,top:Math.max(tl.b,tr.b)+8,mw:Math.min(460,S.r-S.l-24)});
  {const rb=obs.filter(o=>o.r.b>H*0.55&&o.r.l>W*0.4&&o.e.id!=='joy').reduce((a,o)=>Math.min(a,o.r.l),S.r);const L=joy.r+m,Rr=rb-m;
    if(Rr-L>=200){cands.push({n:'아래 가운데',cx:(L+Rr)/2,bottom:S.b-12,mw:Math.min(420,Rr-L)});
      const above=obs.filter(o=>o.r.r>L&&o.r.l<Rr&&o.r.t>H/2&&o.e.id!=='joy').reduce((a,o)=>Math.min(a,o.r.t),S.b);
      if(above<S.b)cands.push({n:'아래 가운데 위',cx:(L+Rr)/2,bottom:above-8,mw:Math.min(420,Rr-L)});}}
  {const L=tl.r+m,Rr=S.r-m;if(Rr-L>=160)cands.push({n:'정보 옆',cx:(L+Rr)/2,top:tr.b+8,mw:Rr-L});}
  let best=null;
  for(const c of cands){el.style.maxWidth=Math.max(140,c.mw)+'px';const w=el.offsetWidth,h=el.offsetHeight;
    const top=c.bottom!=null?c.bottom-h:c.top,r={l:c.cx-w/2,r:c.cx+w/2,t:top,b:top+h};
    let cost=0;if(r.l<S.l-1||r.r>S.r+1||r.t<S.t-1||r.b>S.b+1)cost+=1e6;
    for(const o of obs)cost+=X1220(r,o.r)*(o.btn?4:1);cost+=X1220(r,mid)*3;
    if(!best||cost<best.cost)best={c,r,cost,top,mw:Math.max(140,c.mw)};if(cost===0)break;}
  if(!best)return;
  el.style.maxWidth=best.mw+'px';el.style.left=best.c.cx+'px';el.style.top=best.top+'px';el.style.transform='translateX(-50%)';
  HUD1220.n++;HUD1220.pick=best.c.n;if(best.cost>0)HUD1220.miss++;HUD1220.last=key;}
{const el=document.getElementById('toast');
  if(el){new MutationObserver(()=>place1220()).observe(el,{attributes:true,attributeFilter:['class'],childList:true,characterData:true,subtree:true});
    /* 버튼이 나타나거나(잠수·탈것) 화면이 돌아가면 다시 자리 잡기 */
    setInterval(()=>{if(el.classList.contains('on'))place1220();},300);addEventListener('resize',()=>place1220(true));}}
/* 감사: HUD가 안전 영역 안에 있고 서로 겹치지 않는지, 알림이 다른 것을 가리지 않는지(스모크 4부) */
function hudAudit1220(){const W=innerWidth,H=innerHeight,S=sa1220(),bad=[];
  const nm=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+(e.className||'').toString().split(' ')[0])+'「'+((e.getAttribute('aria-label')||e.textContent||'').trim().replace(/\s+/g,' ').slice(0,6))+'」';
  /* 메뉴·가방은 열리는 애니메이션 중 투명도가 0일 수 있어서 '펼쳐져 있는지'로만 봐요 */
  const pop=['menuP','bagP'].map(i=>document.getElementById(i)).filter(e=>e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>2);
  const els=hudEls1220().filter(o=>!pop.some(p=>p.contains(o.e)));
  const btns=[];for(const b of document.querySelectorAll('button,[role=button]')){if(b.closest('.ov')||pop.some(p=>p.contains(b))||!vis1220(b))continue;
    if(getComputedStyle(b).pointerEvents==='none')continue;btns.push({e:b,r:R1220(b),btn:true});}
  for(const b of btns){const r=b.r;if(r.l<S.l-1||r.t<S.t-1||r.r>S.r+1||r.b>S.b+1)bad.push('안전 영역 밖 '+nm(b.e));
    const cx=(r.l+r.r)/2,cy=(r.t+r.b)/2,hit=(x,y)=>{const h=document.elementFromPoint(Math.min(W-1,Math.max(0,x)),Math.min(H-1,Math.max(0,y)));return !!h&&(h===b.e||b.e.contains(h)||pop.some(p=>p.contains(h)));};
    if(!pop.some(p=>X1220(r,R1220(p))>0)&&hit(cx,cy)&&!(hit(cx,cy-23.5)&&hit(cx,cy+23.5)&&hit(cx-23.5,cy)&&hit(cx+23.5,cy)))bad.push('작음 '+nm(b.e)+Math.round(r.r-r.l)+'x'+Math.round(r.b-r.t));}
  const all=[...btns,...els.filter(o=>!o.btn)];
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const A=all[i],B=all[j];if(!A.btn&&!B.btn)continue;if(A.e.contains(B.e)||B.e.contains(A.e))continue;
    const a=A.r,b=B.r,ix=Math.min(a.r,b.r)-Math.max(a.l,b.l),iy=Math.min(a.b,b.b)-Math.max(a.t,b.t);if(ix>2&&iy>2)bad.push('겹침 '+nm(A.e)+'×'+nm(B.e));}
  /* 잠깐 뜨는 패널(땅속 보기·숨 막대·파기 막대·이상 공간 시간·안내 상자)도 정보 칸·버튼을 가리면 안 돼요 */
  const PAN=new Set(['digV','digB','brB','anomT','coach']);
  for(const A of els)if(PAN.has(A.e.id))for(const B of all){if(B===A||A.e.contains(B.e)||B.e.contains(A.e))continue;if(X1220(A.r,B.r)>16)bad.push('패널 겹침 '+nm(A.e)+'×'+nm(B.e));}
  const t=document.getElementById('toast');let tr=null;
  if(t&&t.classList.contains('on')&&!document.body.classList.contains('cine')){tr=R1220(t);const mid={l:W/2-120,r:W/2+120,t:H/2-26,b:H/2+78};
    if(tr.l<S.l-1||tr.r>S.r+1||tr.t<S.t-1||tr.b>S.b+1)bad.push('알림 안전 영역 밖');
    for(const o of all)if(X1220(tr,o.r)>16)bad.push('알림이 가림 '+nm(o.e));
    if(X1220(tr,mid)>16)bad.push('알림이 조준점·이름표를 가림');}
  return{n:all.length,bad:[...new Set(bad)],toast:tr&&{x:Math.round(tr.l),y:Math.round(tr.t),w:Math.round(tr.r-tr.l),h:Math.round(tr.b-tr.t),at:HUD1220.pick}};}
if(window.__dbg)Object.assign(window.__dbg,{HUD1220,place1220,hudAudit1220,toast});
