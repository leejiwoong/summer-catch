/* ================= v1.123 세로 폰 다듬기 4: 겹친 창의 ✕ 하나만 · 문제 알리기 버튼 (품질·디자인) =================
   - 창 위에 창이 열리면(사육장 → 친구 카드·카드 모두 보기·자랑 게시판·한살이 상자, 설정 → 보호자 확인 등)
     뒤 창의 ✕가 반투명 배경 너머로 그대로 보였어요. 세로 폰(360×640)에서는 친구 카드 ✕ 바로 아래에 사육장 ✕가
     겹쳐 보였고, 폰 가로(800×360)에서는 한살이 상자 ✕ 옆에 사육장 ✕가 하나 더 보였어요.
     뒤 ✕는 앞 창에 가려 눌리지도 않아서, 아이가 어느 ✕를 눌러야 할지 헷갈려요.
     → 열린 창의 ✕ 가운데 다른 열린 창에 가려 눌리지 않는 ✕는 숨겨요(자리는 그대로, visibility만).
       앞 창을 닫으면 뒤 창 ✕가 다시 보여요. 창 열고 닫는 동작·Esc·뒤로 가기는 그대로예요.
   - 문제 알리기: 세로 폰에서 '📊 성능도 재기' 버튼 글이 두 줄로 꺾였어요 → 좁은 화면에서는 글자를 조금 줄여 한 줄로.
   - 저장: 바꾸는 것 없음(형식 v13 그대로). 화면 표시만 바꿔요.
*/
const XU11230={n:0,hid:0,err:null,last:[]};
document.head.insertAdjacentHTML('beforeend',`<style id="lr11230s">
.xu11230{visibility:hidden!important}
@media (max-width:480px){
 #bugO .perfBtns .big{white-space:nowrap;font-size:clamp(14px,4.4vw,18px);padding-left:8px;padding-right:8px}
}
</style>`);
function xuOpen11230(){return [...document.querySelectorAll('.ov.on, #pc192.on')].filter(o=>o.id!=='start');}
function xuBtns11230(o){return [...o.querySelectorAll('button')].filter(b=>b.classList.contains('x')||b.getAttribute('aria-label')==='닫기'||/^\s*✕\s*$/.test(b.textContent||''));}
function xuRun11230(){try{XU11230.n++;
  document.querySelectorAll('.xu11230').forEach(b=>b.classList.remove('xu11230'));
  const O=xuOpen11230();if(O.length<2){XU11230.hid=0;XU11230.last=[];return 0;}
  const hid=[];
  for(const o of O)for(const b of xuBtns11230(o)){const r=b.getBoundingClientRect();if(r.width<4||r.height<4)continue;
    const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!t||b.contains(t))continue;
    const top=t.closest('.ov, #pc192');if(!top||top===o||top.contains(b)||!O.includes(top))continue;
    b.classList.add('xu11230');hid.push((b.id||b.className||'x').toString().replace(' xu11230',''));}
  XU11230.hid=hid.length;XU11230.last=hid;return hid.length;}catch(e){XU11230.err=XU11230.err||String(e&&e.stack||e);return -1;}}
let xuPend11230=0;
function xuSoon11230(){if(xuPend11230)return;xuPend11230=1;requestAnimationFrame(()=>{xuPend11230=0;xuRun11230();setTimeout(xuRun11230,260);});}
const xuMO11230=new MutationObserver(ms=>{for(const m of ms){const t=m.target;
  if(m.type==='attributes'){if(t.classList&&(t.classList.contains('ov')||t.id==='pc192')){xuSoon11230();return;}}
  else{for(const n of m.addedNodes)if(n.nodeType===1&&(n.classList.contains('ov')||n.id==='pc192')){xuObs11230(n);xuSoon11230();}}}});
const xuSeen11230=new WeakSet();
function xuObs11230(el){if(xuSeen11230.has(el))return;xuSeen11230.add(el);xuMO11230.observe(el,{attributes:true,attributeFilter:['class'],childList:el.classList.contains('ov')});}
document.querySelectorAll('.ov, #pc192').forEach(xuObs11230);
xuMO11230.observe(document.body,{childList:true});
addEventListener('resize',xuSoon11230);
if(window.__dbg)Object.assign(window.__dbg,{XU11230,xuRun11230});
