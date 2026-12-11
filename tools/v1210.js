/* ================= v1.21 디자인 시스템 1단계 (ROADMAP D1, docs/DESIGN.md) =================
   - 색·모서리·버튼 역할을 토큰(CSS 변수)으로 정하고, 창마다 조금씩 달랐던 값을 토큰에 맞춰요.
   - 창 제목마다 아이콘을 하나씩(HUD 버튼과 같은 뜻) 붙여 어떤 창인지 바로 알게 해요.
   - 설명 글씨 중 시스템 글꼴로 나오던 곳(구역·이상 공간·집·땅속·잠수 안내, 동네 사람 소개)을 본문 글꼴로 맞춰요.
   - 저장 데이터는 건드리지 않아요(화면 모양만).
*/
const DS1210={
  r:{sm:12,lg:18,pill:999,card:26,seg:11,tile:16},
  /* 창 제목 아이콘: HUD·메뉴 버튼과 같은 뜻으로 */
  ti:{quest:'📋',dex:'📖',pets:'🐸',feed:'📣',achO:'🏆',cardO:'🪪',shop:'🛒',settings:'⚙️'},
  /* 버튼 바탕색으로 쓸 수 있는 색(역할별). 이 밖의 색은 감사에서 '토큰 밖'으로 잡아요 */
  bg:['rgba(0, 0, 0, 0)','rgb(255, 255, 255)',
    'rgb(255, 106, 26)',  /* 주황: 가장 중요한 행동(받기·사기·만들기) */
    'rgb(47, 138, 58)',   /* 풀색: 고른 탭·확인 */
    'rgb(31, 143, 208)',  /* 파랑: 친구 방·함께하기 */
    'rgb(255, 122, 168)', /* 분홍: 짝짓기(특별) */
    'rgb(230, 245, 223)', /* 연한 풀색: 두 번째 행동 */
    'rgb(238, 243, 234)', /* 회녹색: 고르지 않은 탭·보통 버튼 */
    'rgb(227, 239, 253)', /* 연한 파랑: 정보·연구소·측정 */
    'rgb(255, 241, 232)', /* 연한 주황: 문제 알리기 */
    'rgb(217, 223, 214)', /* 회색: 진행 중·장착 중(못 누름) */
    'rgb(246, 250, 243)'  /* 도감 칸 */
  ]
};
document.head.insertAdjacentHTML('beforeend',`<style id="ds1210">
:root{--r-sm:12px;--r-lg:18px;--r-pill:999px;--r-card:26px;
  --c-primary:#ff6a1a;--c-ok:#2f8a3a;--c-ok-bg:#e6f5df;--c-ok-ink:#1f6128;--c-blue:#1f8fd0;
  --c-neutral-bg:#eef3ea;--c-neutral-ink:#3a5244;--c-info-bg:#e3effd;--c-info-ink:#11649a;--c-warn-bg:#fff1e8;--c-warn-ink:#d4540c;--c-off-bg:#d9dfd6;--c-off-ink:#7a8a7e}
/* 설명 글씨: 시스템 글꼴 → 본문 글꼴 */
.zc small,.riftIntro small,.npcT small,.mt small,.homeIntro small,.undIntro small,.dpIntro small{font-family:'Gowun Dodum',system-ui,sans-serif!important}
/* 모서리: 작은 버튼 12 · 큰 버튼 18 · 알약 999 */
#pets .pr>button{border-radius:var(--r-sm)!important}
#restO .rBtns button{border-radius:var(--r-lg)!important}
.ttls button{border-radius:var(--r-pill)!important}
/* 설정의 측정·알리기: 버튼 글꼴(Jua)과 게임 색으로 */
#bPerf,#bBug{font-family:'Jua',sans-serif!important;font-size:15px!important;border-radius:var(--r-sm)!important}
#bPerf{background:var(--c-info-bg)!important;color:var(--c-info-ink)!important}
#bBug{background:var(--c-warn-bg)!important;color:var(--c-warn-ink)!important}
#settings .info14 button{background:var(--c-ok-bg)!important;color:var(--c-ok-ink)!important}
/* 친구 방 버튼: 흰 글씨가 잘 보이는 진한 파랑 */
#bRoomNew,#bRoomIn{background:var(--c-blue)!important}
/* 창 제목 아이콘 */
${Object.entries(DS1210.ti).map(([id,i])=>`#${id} .dh h2::before{content:'${i}';margin-right:6px}`).join('\n')}
</style>`);
/* 감사: 열린 창의 디자인이 토큰 안에 있는지(스모크가 사용). 고칠 게 없으면 bad 빈 배열 */
function dsAudit1210(){
  const ov=[...document.querySelectorAll('.ov.on')].filter(o=>o.id!=='start').pop();if(!ov)return{ov:'HUD',bad:[]};
  const card=ov.firstElementChild,cs=e=>getComputedStyle(e),bad=[];const px=v=>Math.round(parseFloat(v));
  if(px(cs(card).borderTopLeftRadius)!==DS1210.r.card)bad.push('창 모서리 '+cs(card).borderTopLeftRadius);
  const h2=ov.querySelector('.dh h2')||card.querySelector('h2');
  if(h2){if(!/Jua/.test(cs(h2).fontFamily))bad.push('제목 글꼴');
    if(DS1210.ti[ov.id]){const b=getComputedStyle(h2,'::before').content;if(!b||b==='none'||b==='normal')bad.push('제목 아이콘 없음');
      if(/^\p{Extended_Pictographic}/u.test(h2.textContent.trim()))bad.push('제목 아이콘 두 번');}}
  const okR=new Set(Object.values(DS1210.r)),okBg=new Set(DS1210.bg);
  card.querySelectorAll('button').forEach(b=>{if(!b.offsetParent||b.classList.contains('x')||b.classList.contains('tg'))return;const s=cs(b);
    const nm=(b.id?'#'+b.id:'')+(b.textContent.trim().slice(0,8)||b.className);
    const r=px(s.borderTopLeftRadius);if(!okR.has(r)&&!(r>=99))bad.push(nm+' 모서리 '+r);
    if(!b.classList.contains('dc')&&!/Jua/.test(s.fontFamily))bad.push(nm+' 글꼴');
    if(!b.classList.contains('dc')&&s.backgroundImage==='none'&&!okBg.has(s.backgroundColor))bad.push(nm+' 색 '+s.backgroundColor);});
  card.querySelectorAll('small,p,span,div').forEach(e=>{if(!e.offsetParent)return;if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;
    const f=cs(e).fontFamily.split(',')[0].replace(/["']/g,'').trim();if(f==='sans-serif'||f==='system-ui')bad.push('시스템 글꼴 '+e.tagName+'.'+e.className);});
  return{ov:ov.id,bad:[...new Set(bad)].slice(0,12)};
}
if(window.__dbg)Object.assign(window.__dbg,{DS1210,dsAudit1210});
