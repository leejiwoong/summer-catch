/* ================= v1.115.0 무지개 이름표가 가운데 이름표를 가리지 않게 =================
   비 갠 뒤 무지개(v1.109) 이름표 #rb1109는 '앞쪽·뒤쪽 하늘' 안내일 때 가운데 동그라미 바로 아래(화면 가운데 +28px)에 떠요.
   그 자리는 조준한 친구 이름표 #tlabel(가운데 +26px, '처음 보는 친구!'·'물고기 떼!'·'낚시하기 좋은 곳' 등)과 같아서
   두 글이 겹쳐 둘 다 읽기 어려웠어요(800×360에서 재현: 무지개 346~454 × 208~254, 친구 이름표 315~485 × 206~246).
   → 친구 이름표에 글이 있고 겹치면 무지개 이름표를 옮겨요.
     · 하늘 방향 안내(edge)일 때: 가운데 동그라미 위(무지개는 하늘에 있으니까). 위에 자리가 없으면 친구 이름표 아래.
     · 무지개를 따라가는 이름표일 때: 친구 이름표 아래. 아래 자리가 없으면 동그라미 위.
   rbTick1109는 setInterval(rbTick1109,200)에 함수 자체로 묶여 있어 다시 감싸도 안 돌아요 → #rb1109 style·class와
   #tlabel 글이 바뀔 때 MutationObserver(그리기 전 microtask)로 바로 고쳐 깜빡이지 않게 해요. 저장 변경 없음. */
const RB1115={n:0,err:null,last:null};
function rbOv1115(a,b){return Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2;}
function rbAvoid1115(){try{const el=document.getElementById('rb1109'),tl=document.getElementById('tlabel');
    if(!el||!tl||!el.classList.contains('on'))return 0;
    if(!tl.textContent.trim())return 0;const cs=getComputedStyle(tl);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)return 0;
    const tr=tl.getBoundingClientRect();if(tr.width<2||tr.height<2)return 0;
    const r=el.getBoundingClientRect();if(!rbOv1115(r,tr))return 0;
    const h=r.height,cr=(document.getElementById('cross')||tl).getBoundingClientRect(),ih=innerHeight;
    const up=Math.min(tr.top,cr.top)-h-6,dn=tr.bottom+6,upOk=up>=4,dnOk=dn+h<=ih-4;
    const edge=el.classList.contains('edge');
    let top=edge?(upOk?up:dnOk?dn:null):(dnOk?dn:upOk?up:null);if(top==null)top=Math.max(4,up);
    top=Math.round(top);if(el.style.top!==top+'px'){el.style.top=top+'px';RB1115.n++;RB1115.last={edge,top,tl:[tr.top,tr.bottom].map(Math.round)};}
    return 1;}catch(e){if(!RB1115.err){RB1115.err=String(e&&e.stack||e).slice(0,400);console.warn('rb1115',e);}return 0;}}
(function(){try{const mo=new MutationObserver(()=>rbAvoid1115());let hooked=0;
  const hook=()=>{const el=document.getElementById('rb1109'),tl=document.getElementById('tlabel');if(hooked||!el||!tl)return;hooked=1;
    mo.observe(el,{attributes:true,attributeFilter:['style','class']});mo.observe(tl,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['style','class']});};
  hook();if(!hooked){const iv=setInterval(()=>{hook();if(hooked)clearInterval(iv);},500);}
  addEventListener('resize',()=>rbAvoid1115());}catch(e){RB1115.err=String(e).slice(0,400);}})();
if(window.__dbg){window.__dbg.RB1115=RB1115;window.__dbg.rbAvoid1115=rbAvoid1115;}
