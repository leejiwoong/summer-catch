/* ================= v1.97 세로 폰 사육장 (수조를 폭 가득, 탭 바로 아래로) =================
   - 세로 폰(360×780·390×844·412×915)에서는 사육장 위쪽 줄(💭 부탁·🏡 수확·꾸미기·🃏 친구 카드)이 수조를 밀어내
     수조가 가장 작은 200×125px로 줄어 있었어요. 화면 폭의 절반 정도라 친구를 톡 누르기(쓰다듬기)도 어려웠어요.
   - 세로 폰(사육장 창 안쪽 폭 560px 미만이고 세로가 가로의 1.2배 이상)에서는
     · 줄 순서를 폰 가로·폴드(v1.95)와 같게: 제목 → 진행 막대 → 💭 오늘의 부탁 → 종류 탭 → 수조 → 친구 정보·먹이 주기/짝짓기 → 수확·꾸미기·친구 카드 → 목록.
       (CSS order만 바꿔요. DOM 순서·기능은 그대로예요.)
     · 수조는 창 폭 가득 넓혀요. 다만 먹이 주기·짝짓기 버튼이 첫 화면 안에 남도록 남는 높이만큼만(최소 125px 높이).
   - 넓은 화면(v1.95)과 세로 태블릿(창 안쪽 폭 560px 이상)은 그대로예요. 저장도 바뀌지 않아요.
   - __dbg.pn197()로 상태를 볼 수 있어요(__dbg.pm195()의 wide는 세로 폰에서 false). */
const PN197={on:null,err:null,n:0,tvw:null,avail:null};
document.head.insertAdjacentHTML('beforeend',`<style id="pn197s">
body #pets.pn197>.card>*{order:5}
body #pets.pn197>.card>.dh{order:0}
body #pets.pn197>.card>.pstat{order:1}
body #pets.pn197>.card>#fw194{order:2}
body #pets.pn197>.card>#pTabs,body #pets.pn197>.card>#pEmpty{order:3}
body #pets.pn197>.card>#pm195{order:4}
body #pets.pn197>.card>#pList{order:9}
body #pets.pn197 #pm195{margin:2px 0 8px;flex:none}
body #pets.pn197 #pm195R>.pact{margin-top:8px}
body #pets.pn197 #farm{margin:2px 0 8px}
</style>`);
const _fit197=pets135Fit;
function pnOn197(card){const cs=getComputedStyle(card),iw=card.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0);
  return {on:iw>0&&iw<560&&innerHeight>=innerWidth*1.2,iw};}
pets135Fit=function(){
  const pe=document.getElementById('pets');if(!pe||!pe.classList.contains('on'))return _fit197();
  const tv=document.getElementById('tv'),wr=document.getElementById('pm195'),R=document.getElementById('pm195R'),card=pe.querySelector('.card');
  if(!tv||tv.style.display==='none'||!wr||!R||!card)return _fit197();
  try{
    const {on,iw}=pnOn197(card);
    if(PN197.on!==on){PN197.on=on;pe.classList.toggle('pn197',on);PN197.n++;}
    if(!on)return _fit197();
    if(pe.classList.contains('pw195'))pe.classList.remove('pw195');PM195.wide=false;
    /* 수조 위에 오는 줄(제목·진행 막대·💭·탭) 높이와, 수조 아래 친구 정보·먹이 버튼 높이를 빼고 남는 만큼 */
    let top=0;for(const e of card.children){if(e.matches('.dh,.pstat,#fw194,#pTabs,#pEmpty'))top+=pmH195(e);}
    let rh=0;for(const e of R.children)rh+=pmH195(e);
    const cs=getComputedStyle(card),ws=getComputedStyle(wr);
    const inner=card.clientHeight-(parseFloat(cs.paddingTop)||0)-(parseFloat(cs.paddingBottom)||0);
    const wm=(parseFloat(ws.marginTop)||0)+(parseFloat(ws.marginBottom)||0);
    const avail=inner-top-rh-wm-8;PN197.avail=Math.round(avail);
    const h=Math.max(125,Math.min(iw/1.6,avail));
    let w=Math.max(200,Math.floor(Math.min(iw,h*1.6)));
    /* 글 줄바꿈 등으로 몇 px씩 오가며 크기가 흔들리지 않게 */
    const old=parseFloat(V135.tvw||'0');if(old&&Math.abs(old-w)<8)w=old;
    const v=w+'px';PN197.tvw=v;PM195.tvw=v;if(V135.tvw!==v){V135.tvw=v;pe.style.setProperty('--tvw135',v);}
  }catch(e){PN197.err=String(e&&e.stack||e);try{pe.classList.remove('pn197');PN197.on=false;}catch(_){}return _fit197();}
};
__dbg.pn197=function(){const m=__dbg.pm195();const pe=document.getElementById('pets');
  return Object.assign(m,{pn:PN197.on,pnCls:!!(pe&&pe.classList.contains('pn197')),pnErr:PN197.err,pnN:PN197.n,avail:PN197.avail,
    lc:(()=>{const e=document.getElementById('lcRow');if(!e)return null;const r=e.getBoundingClientRect();return {y:Math.round(r.top),h:Math.round(r.height)};})(),
    list:(()=>{const e=document.getElementById('pList');if(!e)return null;const r=e.getBoundingClientRect();return {y:Math.round(r.top)};})()});};
