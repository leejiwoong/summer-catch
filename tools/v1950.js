/* ================= v1.95 사육장 한눈에 (넓은 화면은 수조 옆에 먹이·짝짓기) =================
   - 사육장 위쪽에 줄(💭 오늘의 부탁·🏡 수확·꾸미기·🃏 친구 카드)이 늘면서, 수조는 가장 작은 200px로 줄고
     폴드·태블릿에서는 이름 지은 친구가 있으면 첫 친구 '놓아주기'가 화면 밖으로 밀렸어요.
     폰 가로(800×360)에서는 사육장을 열면 수조가 첫 화면에 아예 안 보였어요.
   - 넓은 화면(사육장 창 안쪽 폭 560px 이상이고 가로가 세로의 0.75배 이상: 폰 가로·폴드·태블릿 가로)에서는
     · 수조 왼쪽, 오른쪽에 친구 정보·알·먹이 주기/짝짓기 버튼을 나란히 놓아요(#pm195 · #pm195R).
     · 줄 순서를 제목 → 진행 막대 → 💭 오늘의 부탁 → 종류 탭 → 수조 순서로 올리고, 수확·꾸미기·친구 카드는 그 아래로 내려요(CSS order만, DOM 순서는 그대로).
     · 🏡 수확 칸의 받기·연구소 버튼을 가로로 놓아 높이를 줄여요.
     · 수조 크기는 오른쪽 칸 높이와 남는 높이 중 큰 쪽에 맞춰요(목록 첫 줄 80px은 남기는 v1.35 규칙 그대로).
   - 좁은 화면(세로 폰·세로 태블릿)은 예전 그대로예요(#pm195·#pm195R는 그냥 위아래로 쌓는 상자).
   - 저장은 바뀌지 않아요. __dbg.pm195()로 상태를 볼 수 있어요. */
const PM195={wide:null,err:null,tvw:null,n:0};
document.head.insertAdjacentHTML('beforeend',`<style id="pm195s">
#pm195,#pm195R{display:block}
body #pets.pw195>.card>*{order:5}
body #pets.pw195>.card>.dh{order:0}
body #pets.pw195>.card>.pstat{order:1}
body #pets.pw195>.card>#fw194{order:2}
body #pets.pw195>.card>#pTabs,body #pets.pw195>.card>#pEmpty{order:3}
body #pets.pw195>.card>#pm195{order:4}
body #pets.pw195>.card>#pList{order:9}
body #pets.pw195 #pm195{display:flex!important;align-items:center;justify-content:center;gap:12px;margin:2px 0 8px;flex:none}
body #pets.pw195 #pm195>#tv{margin:0!important;flex:none}
body #pets.pw195 #pm195R{display:flex!important;flex-direction:column;justify-content:center;flex:1 1 0;min-width:300px}
body #pets.pw195 #pm195R>.pact{margin-top:8px}
body #pets.pw195 #pm195R>#pEgg{margin-top:6px}
body #pets.pw195 #farm{margin:2px 0 8px}
body #pets.pw195 #farm .fmb{flex-direction:row}
</style>`);
(function(){try{const tv=document.getElementById('tv'),pa=document.querySelector('#pets .pact');if(!tv||!pa||document.getElementById('pm195'))return;
  const w=document.createElement('div');w.id='pm195';tv.parentNode.insertBefore(w,tv);const r=document.createElement('div');r.id='pm195R';
  w.appendChild(tv);w.appendChild(r);for(const e of [document.getElementById('pInfo'),document.getElementById('pEgg'),pa])if(e)r.appendChild(e);}catch(e){PM195.err=String(e&&e.stack||e);}})();
function pmWide195(card){const cs=getComputedStyle(card),iw=card.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0);
  return iw>=560&&innerWidth>=innerHeight*0.75;}
function pmH195(e){const st=getComputedStyle(e);if(st.display==='none'||st.position==='absolute'||st.position==='fixed')return 0;
  return e.offsetHeight+(parseFloat(st.marginTop)||0)+(parseFloat(st.marginBottom)||0);}
pets135Fit=function(){const pe=document.getElementById('pets');if(!pe||!pe.classList.contains('on'))return;const tv=document.getElementById('tv');if(!tv||tv.style.display==='none')return;
  const wr=document.getElementById('pm195'),R=document.getElementById('pm195R'),card=pe.querySelector('.card');if(!card)return;
  const wide=!!(wr&&R&&pmWide195(card));if(PM195.wide!==wide){PM195.wide=wide;pe.classList.toggle('pw195',wide);PM195.n++;}
  const cs=getComputedStyle(card);let other=0;
  for(const e of card.children){if(e===tv||e===wr||e.id==='pList')continue;other+=pmH195(e);}
  const pl=document.getElementById('pList'),plm=pl?(parseFloat(getComputedStyle(pl).marginTop)||0):0;
  const inner=card.clientHeight-(parseFloat(cs.paddingTop)||0)-(parseFloat(cs.paddingBottom)||0);
  let w;
  if(!wide){if(R)for(const e of R.children)other+=pmH195(e);
    w=Math.max(200,Math.floor((inner-other-plm-80)*1.6));}
  else{const ws=getComputedStyle(wr),wm=(parseFloat(ws.marginTop)||0)+(parseFloat(ws.marginBottom)||0);
    /* 수조 높이는 오른쪽 칸 높이와 상관없이 정해요(오른쪽 칸은 남는 폭을 다 쓰고, 수조가 커지면 글이 줄바꿈되어 칸이 길어지는 되먹임을 막아요).
       남는 높이가 125px 이상이면 그 높이에 맞추고(목록 첫 줄이 보이게), 모자라면(폰 가로: 어차피 스크롤) 170px. 오른쪽 칸은 최소 300px. */
    const avail=inner-other-plm-80-wm,h=avail>=125?avail:170;
    const colW=wr.clientWidth-12-300;
    w=Math.max(200,Math.floor(Math.min(colW,h*1.6)));
    /* 오른쪽 글이 줄바꿈되며 높이가 조금씩 바뀌어 크기가 왔다 갔다 하지 않게 */
    const old=parseFloat(V135.tvw||'0');if(old&&Math.abs(old-w)<8)w=old;}
  const v=w+'px';PM195.tvw=v;if(V135.tvw!==v){V135.tvw=v;pe.style.setProperty('--tvw135',v);}};
__dbg.pm195=function(){const pe=document.getElementById('pets'),tv=document.getElementById('tv'),q=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height)};};
  return {wide:PM195.wide,cls:!!(pe&&pe.classList.contains('pw195')),tvw:PM195.tvw,err:PM195.err,n:PM195.n,tv:q(tv),feed:q(document.getElementById('bFeed')),breed:q(document.getElementById('bBreed')),info:q(document.getElementById('pInfo')),
    tabs:q(document.getElementById('pTabs')),fw:q(document.getElementById('fw194')),farm:q(document.getElementById('farm')),deco:q(document.getElementById('bDeco')),alb:q(document.getElementById('pcAlb192')),
    rel:q(document.querySelector('#pList .pr button[data-u]')),vh:innerHeight,vw:innerWidth};};
