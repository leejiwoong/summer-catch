/* ================= v1.105 세로 폰 사육장 위쪽 얇게 (💭 부탁 줄·돌보는 법 한 줄) =================
   - v1.97·v1.100에서 세로 폰 사육장 수조를 키우고 수확 줄을 얇게 했지만, 수조 위·아래 글 줄이 아직 두꺼웠어요.
     · 💭 오늘의 부탁 줄(85px): 친구가 하는 말("우리 같이 도감 퀴즈 2문제 풀자!")과 할 일이 함께 2~3줄로 늘어남
     · 수조 아래 안내(130px): '💞 수조 속 친구를 톡 누르면 쓰다듬기…' 돌보는 법 설명이 3줄
   - 세로 폰(#pets.pn197)에서만
     · 💭 줄은 할 일과 n/m만 한 줄로 보여 주고, 친구가 하는 말은 접어 둬요. 제목(오늘 ○○의 부탁 ▾)이나 글을 톡 누르면 펼쳐요.
     · 돌보는 법 설명은 한 줄(끝은 …)로 줄이고, 톡 누르면 전부 펼쳐요(다시 누르면 접힘).
     · 펼치거나 접으면 수조 크기를 다시 맞춰요(v1.97 규칙 그대로).
   - 폰 가로·폴드·태블릿(v1.95)과 세로 태블릿은 그대로예요. 저장도 바뀌지 않아요(펼침 상태는 사육장을 닫으면 처음으로).
   - __dbg.pt1105()로 상태를 볼 수 있어요. */
const PT1105={n:0,tq:0,th:0,err:null};
document.head.insertAdjacentHTML('beforeend',`<style id="pt1105s">
body #pets.pn197 #fw194{min-height:48px;margin:4px 0;padding:3px 6px 3px 4px;gap:8px}
body #pets.pn197 #fw194 .fwB194{flex-basis:40px;width:40px;height:40px}
body #pets.pn197 #fw194 .fwB194 img{width:36px;height:36px}
body #pets.pn197 #fw194 .fwB194 i{font-size:17px;right:-7px;top:-7px}
body #pets.pn197 #fw194 .fwT194{gap:1px;cursor:pointer;-webkit-tap-highlight-color:transparent}
body #pets.pn197 #fw194 .fwT194>b{font-size:15px;line-height:1.15}
body #pets.pn197 #fw194.q1105 .fwT194>b::after{content:' ▾';color:#7d8b80;font-size:12px}
body #pets.pn197.fq1105 #fw194.q1105 .fwT194>b::after{content:' ▴'}
body #pets.pn197 #fw194 .fwT194 small{line-height:1.25}
body #pets.pn197 #fw194 .fwQ1105{display:none}
body #pets.pn197.fq1105 #fw194 .fwQ1105{display:inline}
body #pets.pn197 #pInfo{gap:4px 8px;margin-top:6px}
body #pets.pn197 #pInfo .pmh{display:block;position:relative;width:100%;box-sizing:border-box;padding-right:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;-webkit-tap-highlight-color:transparent}
body #pets.pn197 #pInfo .pmh::after{content:'▾';position:absolute;right:2px;top:0;color:#7d8b80;font-size:12px}
body #pets.pn197.ph1105 #pInfo .pmh{white-space:normal;overflow:visible}
body #pets.pn197.ph1105 #pInfo .pmh::after{content:'▴'}
</style>`);
function ptPn1105(){const pe=document.getElementById('pets');return !!(pe&&pe.classList.contains('pn197'));}
/* 친구가 하는 말("…")을 span으로 감싸 세로 폰에서만 접어요. 글자는 그대로라 다른 화면은 똑같이 보여요. */
function ptWrapQ1105(el){const sm=el&&el.querySelector('.fwT194 small');let hit=false;if(!sm)return false;
  for(const t of [...sm.childNodes]){if(t.nodeType!==3)continue;const s=t.textContent,m=/"[^"]*"(\s*·\s*|\s+)?/.exec(s);if(!m)continue;
    const sp=document.createElement('span');sp.className='fwQ1105';sp.textContent=m[0];
    const before=document.createTextNode(s.slice(0,m.index)),after=document.createTextNode(s.slice(m.index+m[0].length));
    sm.insertBefore(before,t);sm.insertBefore(sp,t);sm.insertBefore(after,t);sm.removeChild(t);hit=true;break;}
  return hit;}
{const _r1105=fwRow194;fwRow194=function(){const r=_r1105.apply(this,arguments);
  try{const el=document.getElementById('fw194');if(el&&el.style.display!=='none'){const q=ptWrapQ1105(el)||!!el.querySelector('.fwQ1105');el.classList.toggle('q1105',q);}PT1105.n++;}
  catch(e){PT1105.err=PT1105.err||String(e&&e.stack||e);}
  return r;};}
function ptRefit1105(){try{pets135Fit();}catch(e){PT1105.err=PT1105.err||String(e&&e.stack||e);}}
document.addEventListener('click',e=>{
  try{const t=e.target;if(!t||!t.closest||!ptPn1105())return;const pe=document.getElementById('pets');
    if(t.closest('button'))return;
    if(t.closest('#fw194 .fwT194')){const el=document.getElementById('fw194');if(!el||!el.classList.contains('q1105'))return;
      pe.classList.toggle('fq1105');PT1105.tq++;try{if(typeof sfx==='function')sfx('tap');}catch(_){}ptRefit1105();return;}
    if(t.closest('#pInfo .pmh')){pe.classList.toggle('ph1105');PT1105.th++;try{if(typeof sfx==='function')sfx('tap');}catch(_){}ptRefit1105();}
  }catch(err){PT1105.err=PT1105.err||String(err&&err.stack||err);}
},true);
/* 닫기(✕)는 예전 closePets를 바로 부르는 곳도 있어서, 창이 닫히는 순간(class 'on'이 빠질 때)을 지켜보고 접어요. */
{const pe=document.getElementById('pets');if(pe){new MutationObserver(()=>{if(!pe.classList.contains('on')&&(pe.classList.contains('fq1105')||pe.classList.contains('ph1105')))pe.classList.remove('fq1105','ph1105');}).observe(pe,{attributes:true,attributeFilter:['class']});}}
if(window.__dbg){window.__dbg.PT1105=PT1105;window.__dbg.ptWrapQ1105=ptWrapQ1105;}
if(window.__dbg)window.__dbg.pt1105=function(){const R=e=>{if(!e||!e.offsetParent)return null;const q=e.getBoundingClientRect();return {x:Math.round(q.left),y:Math.round(q.top),w:Math.round(q.width),h:Math.round(q.height),b:Math.round(q.bottom)};};
  const pe=document.getElementById('pets'),fw=document.getElementById('fw194'),qs=fw&&fw.querySelector('.fwQ1105'),mh=document.querySelector('#pInfo .pmh'),tv=document.getElementById('tv');
  const rel=[...document.querySelectorAll('#pList button')].find(b=>/놓아/.test(b.textContent)),card=document.querySelector('#pets .card');
  return {pn:ptPn1105(),fq:!!(pe&&pe.classList.contains('fq1105')),ph:!!(pe&&pe.classList.contains('ph1105')),err:PT1105.err,n:PT1105.n,tq:PT1105.tq,th:PT1105.th,
    fw:R(fw),q:!!qs,qVis:!!(qs&&getComputedStyle(qs).display!=='none'),qT:qs?qs.textContent:'',fwT:fw?fw.innerText.replace(/\n/g,' '):'',fwBtn:R(fw&&fw.querySelector('button')),
    info:R(document.getElementById('pInfo')),pmh:R(mh),pmhWrap:mh?getComputedStyle(mh).whiteSpace:null,tv:R(tv),rel:R(rel),alb:R(document.getElementById('pcAlb192')),farm:R(document.getElementById('farm')),
    cardBot:card?Math.round(card.getBoundingClientRect().bottom):null,vh:innerHeight,vw:innerWidth};};
