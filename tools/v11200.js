/* ================= v1.120 세로 폰 줄 정리: 가방 도구 줄 · 미션 목표 줄 (품질·디자인) =================
   - 가방 '🧰 채집 도구'에서 가진 도구(새총 등) 줄은 '장착'과 '강화 🔩3 🪙300' 버튼 두 개가 이름 칸을 밀어서,
     세로 폰(360×640)에서는 이름 칸이 7px만 남아 '새/총/L/v/.1'처럼 한 글자씩 세로로 쌓였어요(폰 가로 800×360도 약 70px).
     → 버튼이 두 개 이상인 가방 줄은 버튼을 이름 아래 한 줄로 내려요(버튼 크기는 48px 그대로, 누르는 동작도 그대로).
   - 미션 창 '다음 목표' 줄은 가운데 보상 글('🪙10씩 · 4개 맞히면 ✨1')이 제목 칸을 밀어서,
     세로 폰에서 '오늘의/퀴즈'처럼 제목이 두 줄로 꺾이고 설명이 71px 폭으로 쌓였어요.
     → 좁은 화면(창 폭 560 이하)에서는 보상 글을 제목·설명 아래로 내리고, 버튼은 오른쪽에 그대로 둬요.
   - 저장: 바꾸는 것 없음(형식 v13 그대로). 화면 배치만 바꿔요.
*/
const LR11200={bag:0,qi:0,err:null};
document.head.insertAdjacentHTML('beforeend',`<style id="lr11200s">
#bagP .bi .tx{min-width:0}
#bagP .bi.bw11200{flex-wrap:wrap;row-gap:6px;align-items:flex-start}
#bagP .bi.bw11200>.tx{flex:1 1 150px}
#bagP .gb11200{flex:1 0 100%;display:flex;gap:6px;justify-content:flex-end;padding-left:40px;box-sizing:border-box}
#bagP .gb11200>button{flex:0 1 auto;min-height:40px;white-space:nowrap}
#quest .qi .qt{min-width:0}
@media (max-width:560px){
 #quest .qi.qw11200{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:10px;row-gap:2px;align-items:center}
 #quest .qi.qw11200>.qt{grid-column:1;grid-row:1}
 #quest .qi.qw11200>.rw{grid-column:1;grid-row:2;justify-self:start;margin:0;text-align:left}
 #quest .qi.qw11200>button{grid-column:2;grid-row:1 / span 2;align-self:center}
}
</style>`);
function bagWrap11200(){try{const p=document.getElementById('bagP');if(!p)return 0;let n=0;
  for(const r of p.querySelectorAll('.bi')){if(r.querySelector(':scope>.gb11200'))continue;
    const bs=[...r.children].filter(c=>c.tagName==='BUTTON');if(bs.length<2)continue;
    const w=document.createElement('div');w.className='gb11200';for(const b of bs)w.appendChild(b);r.appendChild(w);r.classList.add('bw11200');n++;}
  LR11200.bag+=n;return n;}catch(e){LR11200.err=String(e);return 0;}}
if(typeof renderBag==='function'){const _rb11200=renderBag;renderBag=function(){const r=_rb11200.apply(this,arguments);bagWrap11200();return r;};}
function qiWrap11200(){try{const q=document.getElementById('quest');if(!q)return 0;let n=0;
  for(const r of q.querySelectorAll('.qi')){if(r.classList.contains('qw11200'))continue;const ch=[...r.children];
    const qt=ch.filter(c=>c.classList.contains('qt')),rw=ch.filter(c=>c.classList.contains('rw')),bt=ch.filter(c=>c.tagName==='BUTTON');
    if(qt.length!==1||rw.length!==1||bt.length!==1||ch.length!==3)continue;r.classList.add('qw11200');n++;}
  LR11200.qi+=n;return n;}catch(e){LR11200.err=String(e);return 0;}}
(function(){const p=document.getElementById('bagP');if(p)new MutationObserver(()=>bagWrap11200()).observe(p,{childList:true});
  const q=document.getElementById('quest');if(q)new MutationObserver(()=>qiWrap11200()).observe(q,{childList:true,subtree:true});
  bagWrap11200();qiWrap11200();})();
if(window.__dbg)Object.assign(window.__dbg,{LR11200,bagWrap11200,qiWrap11200});
