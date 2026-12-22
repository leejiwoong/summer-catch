/* ================= v1.167 이끼 돋보기 노트 (🔍 이끼 돋보기 관찰 이어서, C4) =================
   - v1.166에서 이끼 돌을 돋보기로 들여다보며 작은 친구를 찾았지만, 찾은 친구는 알림과 업적 숫자로만 잠깐 보였어요.
     어떤 친구를 몇 번 찾았는지, 아직 못 찾은 친구는 누구인지, 다시 해 볼 곳이 없었어요(물가 구조 노트 v1.165와 같은 문제).
   - 도감 맨 끝에 '🪨 이끼' 탭(이끼 속 친구를 한 번이라도 찾은 뒤 나타나요. '🔍 물속' 탭과 헷갈리지 않게 돌 그림):
     5칸(공벌레·곰개미·깡충거미·톡토기 + 늦반딧불이 애벌레).
     · 찾은 친구: 돋보기 속 이끼 위 친구 그림 + 이름 + 크기 + 찾은 수
     · 아직 못 찾은 칸: 어두운 돋보기 속 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 이끼 돋보기 노트 n/5 막대, 찾은 친구 n마리, 오늘 n/2, 지금 상태(근처 이끼 돌 / 밤 / 숲 없는 지역 / 낮 풀밭 걷기),
       근처에 아직 안 들여다본 이끼 돌이 있으면 '🔍 이끼 돌 찾기' 버튼, 이끼 돋보기 탐험가 업적 칸, 가장 자주 찾은 친구·가장 크게 본 배율 한 줄.
   - 카드를 누르면 크게 보기(이름·크기·찾은 수·처음 찾은 날·찾으려면 몇 배·이야기). 찾은 친구면 '🔍 다시 들여다보기' 놀이:
     v1.166과 같은 그림·같은 규칙(두 손가락 벌리기/모으기, 한 손가락 밀기, 크게 + 가운데 0.9초, 톡토기는 처음 가운데 오면 톡 튐,
     7초 가만히 있으면 반짝 힌트·+/− 단추). 찾으면 스르륵 크게 보여 줘요 → '다시 들여다보기'.
   - 길잡이 '📖 이끼 돋보기 노트 n/5'(1가지 이상 찾고 다 찾기 전).
   - 함께 고침(품질 후보): 예전 노트 13가지(개미·웅덩이·소금쟁이·잠자리·물방개·꿀벌·개구리·애벌레·수액·물속·달팽이·손끝·산책 탭)의 크게 보기도 열 때 위 탭(고정)에 위쪽이 가리지 않게 스크롤해요(v1.165 방식 공통).
   - 저장: 형식 v13 그대로. v1.166의 save.trk.zm1166 {k,c,N,d,n,b,x}를 읽기만 해요. 탭을 열거나 다시 해도 저장 안 해요.
*/
const MN1167={opened:0,big:null,force:false,err:null,tm:0,seq:Math.floor(Math.random()*400),p:null,hintMs:7000,sayK:'',
  n:{go:0,open:0,down:0,move:0,up:0,wheel:0,close:0,find:0,again:0,hint:0,tick:0,fix:0}};
const MNX1167={pill:'공벌레는 다리가 14개예요. 떨어진 낙엽을 먹고 똥을 누어서 흙을 기름지게 만들어 줘요.',
  ant:'개미는 더듬이로 냄새를 맡아서 친구와 길을 알아봐요. 그래서 걸으면서 더듬이를 계속 움직여요.',
  spider:'깡충거미는 뛰기 전에 엉덩이에서 가는 안전줄을 붙여 둬서, 뛰다가 떨어져도 줄을 타고 돌아와요.',
  spring:'톡토기는 흙 한 줌에도 아주 많이 살아요. 곰팡이와 썩은 잎을 먹는 숲속 청소부예요.',
  larva:'애벌레의 빛은 "나는 맛없어, 먹지 마!" 하고 알리는 신호라고 해요.'};
/* ×2.6'으로' / ×1.8'로': 마지막 숫자 소리(영·삼·육은 받침 ㅇ·ㅁ·ㄱ)에 맞춰요 */
function mnRo1167(v){const t=(+v).toFixed(1);return `×${t}${/[036]$/.test(t)?'으로':'로'}`;}
function mnErr1167(e){if(!MN1167.err){MN1167.err=String(e&&e.stack||e);console.warn('mn1167',e);}}
function mnRegOk1167(){try{return csRegOk1126();}catch(e){return false;}}
function mnMs1167(){return performance.now();}
/* 읽기만 */
function mnState1167(){const r=zmRec1166()||{};const L=ZMK1166.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of ZM1166.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=zmPlaceOk1166();}catch(e){}
  let top=null;for(const x of L)if(x.known&&x.c>0&&(!top||x.c>top.c))top=x;
  return{L,kinds:L.filter(x=>x.known).length,N:zmN1166(),x:Math.max(1,+r.x||1),today:zmToday1166(),bonus:zmBonusToday1166(),near,undone,place,regOk:mnRegOk1167(),night:!!isNight,all:L.every(x=>x.known),top};}
function mnShow1167(){try{return MN1167.force||zmKinds1166()>0;}catch(e){return false;}}
function mnTab1167(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="mn1167"]')||!mnShow1167())return;const s=mnState1167();
  tb.insertAdjacentHTML('beforeend',`<button data-r="mn1167" class="mnT1167${dexReg==='mn1167'?' on':''}">🪨 이끼<small>${s.kinds}/${ZMK1166.length}</small></button>`);}
/* ---------- 카드 그림(64×50): 찾은 친구 = 돋보기 속 이끼 위, 못 찾은 친구 = 어두운 돋보기 속 그림자 ---------- */
function mnCardSvg1167(K,known){const bg=known?'#4a7a32':'#2a2e30';
  let s=`<rect x="0" y="0" width="64" height="50" rx="8" fill="${bg}"/>`;
  if(known){for(const [x,y,r,c] of [[6,8,7,'#5d9440'],[58,10,8,'#679c48'],[8,44,8,'#3f7a2c'],[56,42,7,'#5d9440'],[60,26,5,'#8a8478']])s+=`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r*0.8).toFixed(1)}" fill="${c}"/>`;
    s+=`<path d="M16 39 L6 50" stroke="#8a5a2a" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="24" r="20" fill="#3e6a2c"/>`;
    s+=`<g opacity=".9"><circle cx="22" cy="16" r="3.4" fill="#5d9440"/><circle cx="39" cy="33" r="4" fill="#679c48"/><circle cx="38" cy="13" r="2.2" fill="#cfeaff" opacity=".8"/><path d="M20 32 l2 -3 M24 34 l1 -3 M40 18 l2 -2" stroke="#86c056" stroke-width="1" stroke-linecap="round"/></g>`;
    s+=`<g transform="translate(30 24) rotate(-24) scale(${(0.55*(K.L>=10?1:K.L>=6.5?0.95:0.85)).toFixed(2)})">${zmBugSvg1166(K)}</g>`;
    s+=`<circle cx="30" cy="24" r="20" fill="none" stroke="#d8b060" stroke-width="3"/><path d="M17 15 A15 15 0 0 1 27 8" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".3"/>`;}
  else{s+=`<path d="M16 39 L6 50" stroke="#3a3e40" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="24" r="20" fill="#24282a"/>`;
    s+=`<g transform="translate(30 24) rotate(-24) scale(.55)" opacity=".9">${zmBugSvg1166(K,{dark:true}).replace(/fill="#eef4ff"/g,'fill="#4a5256"').replace(/fill="#3c4244"/g,'fill="#59626a"')}</g>`;
    s+=`<circle cx="30" cy="24" r="20" fill="none" stroke="#4a5256" stroke-width="3"/><text x="55" y="44" text-anchor="middle" font-size="15" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;}
  return `<svg class="mnS1167" viewBox="0 0 64 50" aria-hidden="true">${s}</svg>`;}
function mnCard1167(x){const K=x.K;
  if(x.known)return `<button class="mnC1167 ok${K.rare?' em':''}" data-mn1167="${x.i}">${mnCardSvg1167(K,true)}<b>${K.nm}</b><small>📏 ${String(K.len||'').replace('몸 ','')} · ${x.c?`${x.c}번 찾았어요`:'찾았어요'}</small></button>`;
  return `<button class="mnC1167 no" data-mn1167="${x.i}">${mnCardSvg1167(K,false)}<b>❓ 아직 못 찾은 친구</b><small>${K.hint||''}</small></button>`;}
function mnFmtD1167(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
/* ---------- 다시 들여다보기(그림 300×170, v1.166 그림·규칙·함수를 그대로 써요. 저장 안 함) ---------- */
function mnNew1167(K){MN1167.seq++;const t=mnMs1167(),rnd=zmRnd1166(MN1167.seq*7919+Math.floor(Math.random()*1e6));
  const qa0=rnd()*6.28,qr0=36+rnd()*24;
  const p={id:9001+MN1167.seq,mn1167:1,P:{x:0,y:0,z:0},R:0.5,K,H:0.3,grp:null,dot:null,done:false,born:now,st:'look',untilMs:0,t0:t,p:0,seed:Math.floor(rnd()*1e9),
    fx:150,fy:85,z:1,qx:150+Math.cos(qa0)*qr0,qy:85+Math.sin(qa0)*qr0*0.85,qa:rnd()*6.28,hopT:0,hop:null,jmp:null,jumped:false,ptrs:new Map(),g:null,acc:0,evT:t,cen:false,big:false,inL:false,
    lastProg:t,lt:t,tw:false,say:null,found:false,foundT:0,doneT:0,dmin:0,zx:1,used:{pinch:0,wheel:0,btn:0,pan:0}};
  MN1167.p=p;return p;}
/* 다시 들여다보기에서 찾으면 기록·보상(zmDone1166) 없이 그림만 성공으로 */
{const _dn1167=zmDone1166;zmDone1166=function(s){if(s&&s.mn1167){if(!s.done){s.done=true;MN1167.n.find++;}try{mnDraw1167(true);}catch(e){}return;}return _dn1167.apply(this,arguments);};}
function mnBigK1167(){return MN1167.big!=null&&ZMK1166[MN1167.big]&&zmKnown1166(ZMK1166[MN1167.big].id)?ZMK1166[MN1167.big]:null;}
function mnP1167(){const K=mnBigK1167(),p=MN1167.p;return K&&p&&p.K===K?p:null;}
function mnBigEl1167(){return document.querySelector('.mnBig1167.ok');}
function mnCap1167(p){if(!p)return '';if(p.found)return `🎉 ${p.K.nm}${p.K.eul} 다시 찾았어요! ${mnRo1167(p.z)} 크게 보니 ${p.K.id==='pill'?'놀라서 동그랗게 몸을 말았다가 다시 펴요':p.K.id==='spring'?'더듬이를 까딱까딱해요':p.K.id==='larva'?'꽁무니가 반짝반짝해요':p.K.id==='spider'?'큰 눈 두 개가 반짝여요':'더듬이를 흔들어요'}.`;
  const [b,s]=zmMsg1166(p);return `${b} · ${s}`;}
function mnDraw1167(force){try{const b=mnBigEl1167(),p=mnP1167();if(!b||!p)return;const pl=b.querySelector('.mnPl1167');if(!pl)return;
  const fl=pl.querySelector('.zmFl');if(fl){const want=p.found?'1':'0';if(fl.dataset.f!==want){fl.dataset.f=want;
    fl.innerHTML=p.found?`<text x="${ZM_CX1166}" y="22" text-anchor="middle" font-size="16" font-family="Jua,system-ui,sans-serif" fill="#fffbe8" stroke="#1a2a1a" stroke-width="3.2" paint-order="stroke">${p.K.nm}</text>`:'';}}
  zmDraw1166(p,pl);
  const C=b.querySelector('.mnCap1167'),t=mnCap1167(p);if(C&&C.textContent!==t)C.textContent=t;b.classList.toggle('got',!!p.found);
  const A=b.querySelector('[data-mna1167]');if(A){const at=p.found?'🔁 다시 들여다보기':'🔍 처음부터 다시';if(A.textContent!==at)A.textContent=at;}}catch(e){mnErr1167(e);}}
function mnPlayHtml1167(p){return `<div class="mnPl1167"><div class="sv">${zmSvg1166(p)}</div><div class="pg"><i></i></div></div>`;}
function mnAgain1167(){const K=mnBigK1167();if(!K)return false;MN1167.n.again++;const p=mnNew1167(K);const b=mnBigEl1167(),pl=b&&b.querySelector('.mnPl1167');
  if(pl)pl.outerHTML=mnPlayHtml1167(p);mnDraw1167(true);mnStart1167();return true;}
function mnTick1167(){try{const b=mnBigEl1167();if(!b||!b.isConnected||dexReg!=='mn1167'||!$('#dex.on')){mnStop1167();return;}
  const p=mnP1167();if(!p)return;const t=mnMs1167(),dt=Math.min(0.2,Math.max(0,(t-(p.lt||t))/1000));p.lt=t;MN1167.n.tick++;
  if(p.st==='look'){zmMoveQ1166(p,dt);zmEval1166(p);if(!p.tw&&!p.ptrs.size&&!p.found&&t-p.lastProg>MN1167.hintMs){zmHint1166(p);MN1167.n.hint++;}}
  if(p.found&&p.zA){const A=p.zA,u=Math.min(1,(t-A.t0)/700),e=u*(2-u);p.z=A.z0+(A.z1-A.z0)*e;p.fx=A.fx0+(p.qx-A.fx0)*e;p.fy=A.fy0+(p.qy-A.fy0)*e;if(u>=1)p.zA=null;}
  const pl=b.querySelector('.mnPl1167');if(pl)zmDraw1166(p,pl);
  const k=mnCap1167(p)+'|'+p.found;if(k!==MN1167.sayK){MN1167.sayK=k;mnDraw1167(false);}}catch(e){mnErr1167(e);mnStop1167();}}
function mnStart1167(){if(MN1167.tm)return;const p=MN1167.p;if(p)p.lt=mnMs1167();MN1167.tm=setInterval(mnTick1167,60);}
function mnStop1167(){if(MN1167.tm){clearInterval(MN1167.tm);MN1167.tm=0;}const p=MN1167.p;if(p&&p.ptrs){p.ptrs.clear();p.g=null;}}
/* 크게 보기는 그림을 위에 붙여요(설명 글이 바뀌어도 손가락 아래 그림이 움직이지 않게) */
function mnBig1167(x){const K=x.K;
  const sub=x.known?[`📏 ${K.len||''}`,x.c?`${x.c}번 찾았어요`:'',x.f?`처음 찾은 날 ${mnFmtD1167(x.f)}`:'',`${mnRo1167(K.need)} 보면 찾아요`].filter(Boolean).join(' · '):`힌트: ${K.hint||''}`;
  if(!x.known)return `<div class="mnBig1167 no" data-mnbig="${x.i}">${mnCardSvg1167(K,false)}<div><b>❓ 아직 못 찾은 친구<small>${sub}</small></b>
    <p>${K.rare?'이끼 돌을 자꾸 들여다보다 보면, 아주 가끔 꽁무니가 반짝이는 친구가 숨어 있어요.':`낮에 숲·물가 풀밭에서 이끼 덮인 돌을 찾아봐요. 가까이 가서 '돋보기로 들여다보기'를 누르고, 두 손가락을 쫙 벌려 크게 봐요.${K.need>=2.5?' 아주 작아서 아주 크게 봐야 해요.':''}`}</p>
    <div class="mnBtns1167"><button data-mnx1167="1">닫기</button></div></div></div>`;
  const p=mnP1167()||mnNew1167(K);
  return `<div class="mnBig1167 ok${p.found?' got':''}" data-mnbig="${x.i}">${mnPlayHtml1167(p)}<div><b>🔍 ${K.nm}<small>${sub}</small></b>
    <p>${K.fact} ${MNX1167[K.id]||''}</p><div class="mnCap1167">${mnCap1167(p)}</div>
    <div class="mnBtns1167"><button data-mna1167="1">${p.found?'🔁 다시 들여다보기':'🔍 처음부터 다시'}</button><button data-mnx1167="1">닫기</button></div></div></div>`;}
function renderMn1167(base){try{
  mnStop1167();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('mn1167on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on','df1145on','db1147on','bw1149on','fg1151on','cp1153on','sa1155on','jg1157on','sl1159on','dr1161on','lw1163on','rn1165on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));mnTab1167();const tb=$('#dTabs').querySelector('[data-r="mn1167"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=mnState1167(),a=typeof ACH_BY!=='undefined'&&ACH_BY.zm5,M=ZMK1166.length;
  const now1=!s.regOk?'🌍 이 지역엔 이끼 돌이 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 작은 친구들도 이끼 밑에서 쉬어요. 낮에 이끼 돌을 찾아봐요.'
    :s.undone?'🌿 지금 근처 이끼 돌에 작은 친구가 꼬물꼬물해요! 가까이 가서 돋보기로 들여다봐요.'
    :s.place?'🌿 낮에 숲·물가 풀밭을 걸으면 이끼 덮인 돌이 보이곤 해요.':'🌿 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="mnIntro1167">🪨 이끼 돋보기 노트 · ${s.kinds}/${M} · 찾은 친구 ${s.N}마리 · 오늘 ${Math.min(s.today,ZM_GOAL1166)}/${ZM_GOAL1166}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 ${ZM_GOAL1166}마리를 찾으면 🪙${ZM_RW1166} ✨1.`}</small>
  <div class="mnBar1167"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="mnMs1167"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 이끼 돋보기 탐험가<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-mn1167go="1">🔍 이끼 돌 찾기</button>':''}</div>
  <div class="mnSafe1167">🔎 가장 자주 찾은 친구: ${s.top?`${s.top.K.nm}(${s.top.c}번)`:'아직 없어요'} · 가장 크게 본 배율 ×${s.x.toFixed(1)}. 카드를 누르면 다시 들여다볼 수 있어요.</div></div>`;
  h+=`<div class="mnG1167">${s.L.map(mnCard1167).join('')}</div>`;
  if(MN1167.big!=null&&s.L[MN1167.big])h+=mnBig1167(s.L[MN1167.big]);
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 이끼 돋보기 ${s.kinds}/${M} · 찾은 친구 ${s.N}마리`;
  if(mnP1167()){MN1167.sayK='';mnDraw1167(true);mnStart1167();}
  MN1167.opened++;}catch(e){mnErr1167(e);}}
{const _rd1167=renderDex;renderDex=function(){document.body.classList.toggle('mn1167on',dexReg==='mn1167');if(dexReg!=='mn1167')mnStop1167();
  if(dexReg==='mn1167'){renderMn1167(_rd1167);return;}
  _rd1167.apply(this,arguments);try{mnTab1167();}catch(e){mnErr1167(e);}};}
/* 다시 들여다보기 입력: 두 손가락 벌리기/모으기, 한 손가락 밀기, 마우스 휠 */
{const G=$('#dGrid');
  const svOf=()=>{const b=mnBigEl1167();return b&&b.querySelector('.mnPl1167 .sv svg');};
  const pt=(e,sv)=>{const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*ZM_W1166,y:(e.clientY-r.top)/r.height*ZM_H1166};};
  G.addEventListener('pointerdown',e=>{try{if(dexReg!=='mn1167'||!e.target.closest)return;const sv=e.target.closest('.mnBig1167.ok .mnPl1167 .sv svg');if(!sv)return;const p=mnP1167();if(!p||p.found)return;
    e.preventDefault();const q=pt(e,sv);if(!q)return;MN1167.n.down++;const r=zmDown1166(p,e.pointerId,q.x,q.y);if(p.ptrs.has(e.pointerId)){try{sv.setPointerCapture(e.pointerId);}catch(x){}}mnDraw1167(true);return r;}catch(x){mnErr1167(x);}});
  G.addEventListener('pointermove',e=>{try{if(dexReg!=='mn1167')return;const p=mnP1167();if(!p||!p.ptrs.has(e.pointerId))return;if(e.pointerType==='mouse'&&!(e.buttons&1)){zmUp1166(p,e.pointerId);return;}
    const sv=svOf();if(!sv)return;e.preventDefault();const q=pt(e,sv);if(!q)return;MN1167.n.move++;zmMove1166(p,e.pointerId,q.x,q.y);if(p.found)mnDraw1167(true);}catch(x){mnErr1167(x);}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])G.addEventListener(k,e=>{try{if(dexReg!=='mn1167')return;const p=mnP1167();if(p&&p.ptrs.has(e.pointerId)){MN1167.n.up++;zmUp1166(p,e.pointerId);}}catch(x){mnErr1167(x);}});
  G.addEventListener('wheel',e=>{try{if(dexReg!=='mn1167'||!e.target.closest)return;const sv=e.target.closest('.mnBig1167.ok .mnPl1167 .sv svg');if(!sv)return;const p=mnP1167();if(!p||p.found)return;
    e.preventDefault();const q=pt(e,sv);if(!q)return;MN1167.n.wheel++;zmWheel1166(p,e.deltaY,q.x,q.y);}catch(x){mnErr1167(x);}},{passive:false});
  G.addEventListener('contextmenu',e=>{try{if(dexReg==='mn1167'&&e.target.closest&&e.target.closest('.mnBig1167 .sv'))e.preventDefault();}catch(x){}});
  for(const k of ['gesturestart','gesturechange'])G.addEventListener(k,e=>{try{if(dexReg==='mn1167'&&e.target.closest&&e.target.closest('.mnBig1167 .sv'))e.preventDefault();}catch(x){}});}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='mn1167')return;const t=e.target;try{
  const g=t.closest('button[data-mn1167go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}MN1167.n.go++;mnStop1167();closeDex();goGo1300('zm1166');return;}
  const a=t.closest('button[data-mna1167]');if(a){e.stopPropagation();try{sfx('tap');}catch(_){}mnAgain1167();return;}
  const x=t.closest('button[data-mnx1167]');if(x){e.stopPropagation();MN1167.big=null;MN1167.n.close++;mnStop1167();renderDex();return;}
  const c=t.closest('button[data-mn1167]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.mn1167;
    if(MN1167.big===k)MN1167.big=null;else{MN1167.big=k;const K=ZMK1166[k];if(K&&zmKnown1166(K.id))mnNew1167(K);}
    renderDex();
    const sc=()=>{try{npScroll1167(document.querySelector('.mnBig1167'),'.mnPl1167','.mnCap1167');}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){mnErr1167(err);}});
/* 크게 보기를 열면 그림 전체가 위 탭(고정) 아래·화면 안에 오게 스크롤(v1.165 rnScrollPlay1165를 공통으로).
   b = 크게 보기, pl = 놀이 그림(없으면 b 전체), cap = 그림 바로 아래 설명(들어가면 같이 보이게) */
function npScroll1167(b,pl,cap){if(!b)return 0;const t=(pl&&b.querySelector(pl))||b;let C=b.parentElement;while(C&&!(/(auto|scroll)/.test(getComputedStyle(C).overflowY)&&C.scrollHeight>C.clientHeight+1))C=C.parentElement;if(!C){b.scrollIntoView({block:'nearest'});return 0;}
  const cr=C.getBoundingClientRect(),tb=$('#dTabs'),top0=Math.max(cr.top,tb?tb.getBoundingClientRect().bottom:0)+6,bot0=cr.bottom-6;let r=t.getBoundingClientRect();
  if(cap&&b.classList.contains('ok')){const cp=b.querySelector(cap);if(cp){const k=cp.getBoundingClientRect();if(k.top>=r.bottom-2&&k.bottom-r.top<=bot0-top0)r={top:r.top,bottom:k.bottom};}}
  let d=0;if(r.bottom>bot0)d=r.bottom-bot0;if(r.top-d<top0)d=r.top-top0;if(Math.abs(d)>0.5)C.scrollTop+=d;return Math.round(d);}
/* 예전 노트 13가지: 카드를 눌러 크게 보기가 열리면(그 노트의 scrollIntoView 다음에) 위가 고정 탭에 가리지 않게 다시 맞춰요 */
const NP_OLD1167=['.anBig1137','.pbBig1141','.sjBig1143','.dnBig1145','.dbnBig1147','.bnBig1149','.fnBig1151','.cnBig1153','.snBig1155','.jnBig1157','.skBig1159','.dnBig1161','.lwBig1163'];
function npOldBig1167(){for(const q of NP_OLD1167){const b=document.querySelector('#dGrid '+q);if(b)return b;}return null;}
function npOldFix1167(){const b=npOldBig1167();if(!b)return null;const d=npScroll1167(b,null,null);if(Math.abs(d)>0.5)MN1167.n.fix++;return d;}
{const G=$('#dGrid');let card=false;
  G.addEventListener('click',e=>{card=false;try{const t=e.target;if(!t||!t.closest)return;const btn=t.closest('button');if(!btn)return;if(NP_OLD1167.some(q=>btn.closest(q)))return;card=true;}catch(_){}},true);
  G.addEventListener('click',()=>{try{if(!card)return;card=false;if(!npOldBig1167())return;const f=()=>{try{npOldFix1167();}catch(_){}};requestAnimationFrame(f);setTimeout(f,340);}catch(_){}});}
function openMn1167(){try{bagP.classList.remove('open');}catch(e){}MN1167.big=null;MN1167.n.open++;dexReg='mn1167';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 타이머도 멈춰요 */
{const _cd1167=closeDex;closeDex=function(){mnStop1167();return _cd1167.apply(this,arguments);};}
/* 길잡이 */
{const _gg1167=goGo1300;goGo1300=function(go){if(go==='dex:mn1167'){$('#quest').classList.remove('on');G1300.go++;openMn1167();return;}return _gg1167.apply(this,arguments);};}
{const _g1167=goals1300;goals1300=function(){const G=_g1167.apply(this,arguments);try{const s=mnState1167();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='mnbook1167')){const it={k:'mnbook1167',t:`📖 이끼 돋보기 노트 ${s.kinds}/${ZMK1166.length}`,sub:'찾은 작은 친구를 보고, 다시 돋보기로 들여다볼 수 있어요',r:s.kinds/ZMK1166.length,rw:'',btn:'노트',go:'dex:mn1167'};
    let j=-1;for(const k of ['zm1166','rnbook1165','rs1164','lwbook1163','ld1162','drbook1161','dr1160','slbook1159','sl1158','jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){mnErr1167(e);}return G;};}
/* 점검용: 다시 들여다보기 그림 좌표(x,y)의 화면 좌표 + 한 칸 크기, 작은 친구의 그림 좌표 */
function mnScrP1167(x,y){const b=mnBigEl1167();if(!b)return null;const sv=b.querySelector('.mnPl1167 .sv svg');if(!sv)return null;const R=sv.getBoundingClientRect();
  return [R.left+x/ZM_W1166*R.width,R.top+y/ZM_H1166*R.height,R.width/ZM_W1166];}
function mnQ1167(){const p=mnP1167();if(!p)return null;const [x,y]=zmScrOf1166(p,p.qx,p.qy);return {x,y,z:p.z,need:zmNeed1166(p),found:p.found,jumped:p.jumped};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{MN1167:{get:()=>MN1167,configurable:true},mnState1167:{value:mnState1167,configurable:true},
  openMn1167:{value:openMn1167,configurable:true},mnAgain1167:{value:mnAgain1167,configurable:true},mnTick1167:{value:mnTick1167,configurable:true},mnCardSvg1167:{value:mnCardSvg1167,configurable:true},
  mnP1167:{value:()=>mnP1167(),configurable:true},mnScrP1167:{value:mnScrP1167,configurable:true},mnQ1167:{value:mnQ1167,configurable:true},mnRo1167:{value:mnRo1167,configurable:true},npScroll1167:{value:npScroll1167,configurable:true},npOldFix1167:{value:npOldFix1167,configurable:true},
  goals1167:{value:()=>goals1300(),configurable:true},goGo1167:{value:g=>goGo1300(g),configurable:true},closeDex1167:{value:()=>closeDex(),configurable:true},zmFound1167:{value:s=>zmFound1166(s),configurable:true}});}catch(e){}}

/* 그림 속 움직임(고리 돌기·손가락 안내·+/− 단추·공벌레 말기 등)은 v1.166 창의 규칙을 그대로 복사해 노트 안 그림에도 써요 */
{let css='';try{const src=(document.getElementById('zm1166s')||{}).textContent||'';for(const ln of src.split('\n'))if(/^#zm1166p (svg|\.zm)/.test(ln))css+=ln.replace(/#zm1166p /g,'.mnPl1167 ')+'\n';}catch(e){mnErr1167(e);}
  document.head.insertAdjacentHTML('beforeend',`<style id="mn1167c">${css}</style>`);}
document.head.insertAdjacentHTML('beforeend',`<style id="mn1167s">
#dTabs button.mnT1167{background:linear-gradient(135deg,#3e6a2c,#7a8a3a);color:#fff}#dTabs button.mnT1167.on{outline:3px solid #ffe9a0}
body.mn1167on .dfl,body.mn1167on .fl120,body.mn1167on .sl126{display:none!important}
.mnS1167 .zmRl{display:none}
body .mnIntro1167{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#2c5a24,#5a7a2a)!important;grid-column:1/-1}
body .mnIntro1167 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .mnIntro1167 .mnBar1167{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .mnIntro1167 .mnBar1167 i{display:block;height:100%;background:linear-gradient(90deg,#c8f08a,#6ac04a);border-radius:99px}
body .mnIntro1167 .mnMs1167{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .mnIntro1167 .mnMs1167 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .mnIntro1167 .mnMs1167 span.ok{background:#f0ffd8;color:#2a4a10}body .mnIntro1167 .mnMs1167 span b{display:block;font-size:12px;opacity:.9}
body .mnIntro1167 .mnMs1167 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .mnIntro1167 .mnSafe1167{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.2);border-radius:var(--r-sm,12px);padding:4px 8px}
.mnG1167{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.mnC1167{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#f0f8e8,#d4e6c4);color:#24401a;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.mnC1167>svg{width:100%;max-width:120px;height:auto;aspect-ratio:64/50;border-radius:12px}
.mnC1167 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#3a5a2a;text-align:center}
.mnC1167.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e8c23a}
.mnC1167.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.mnC1167.no small{color:#c8d2d6}
.mnBig1167{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#f0f8e8,#cde0bc);color:#24401a;margin-top:8px}
.mnBig1167.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.mnBig1167.no>svg{flex:0 0 30%;max-width:160px;width:100%;height:auto;aspect-ratio:64/50}
.mnBig1167 .mnPl1167{flex:0 0 48%;max-width:340px;width:100%;display:flex;flex-direction:column}
.mnBig1167 .sv{border-radius:12px;overflow:hidden;touch-action:none;cursor:grab;background:#22362a;box-shadow:0 0 0 3px #7cc45a;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.mnBig1167.got .sv{box-shadow:0 0 0 3px #9ee07a}
.mnBig1167.ok{align-items:flex-start}
.mnBig1167,.mnBig1167 *{overflow-anchor:none}
.mnBig1167 .sv svg{display:block;width:100%;height:auto;touch-action:none}
.mnBig1167 .pg{position:relative;width:100%;height:6px;border-radius:4px;background:rgba(0,0,0,.15);margin-top:5px;overflow:hidden}.mnBig1167 .pg i{display:block;height:100%;width:0;background:#e0b030;border-radius:4px;transition:none}
.mnBig1167.got .pg i{background:#6ac04a}
.mnBig1167>div:last-child{flex:1 1 auto;min-width:0}
.mnBig1167 b{font:17px/1.3 'Jua',sans-serif}.mnBig1167 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.mnBig1167 p{margin:6px 0;font:14px/1.5 'Gowun Dodum',sans-serif}
.mnBig1167 .mnCap1167{margin:0 0 8px;background:rgba(255,255,255,.75);border-radius:10px;padding:4px 8px;font:13.5px/1.4 'Gowun Dodum',sans-serif;min-height:4.2em;box-sizing:border-box}
.mnBig1167.got .mnCap1167{background:#eaffd8;font-family:'Jua',sans-serif}
.mnBig1167 .mnBtns1167{display:flex;gap:8px;flex-wrap:wrap}
.mnBig1167 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#24401a;color:#fff;font:15px 'Jua',sans-serif}
.mnBig1167 button[data-mna1167]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
@media (max-height:500px){
body .mnIntro1167{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .mnIntro1167::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-mnIntro) .mnIntro1167 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-mnIntro) .mnIntro1167 .mnSafe1167{display:none}
body:not(.ibo-mnIntro) .mnIntro1167 .mnBar1167{display:none}
body.ibo-mnIntro .mnIntro1167::after{content:'▴'}
.mnG1167{grid-template-columns:repeat(5,minmax(0,1fr))}.mnC1167{padding:6px 3px 8px;font-size:13px}.mnC1167>svg{max-width:76px}.mnC1167 small{font-size:11px}
.mnBig1167 .mnPl1167{max-width:300px}.mnBig1167 p{font-size:13px;margin:4px 0}
}
@media (max-width:520px){.mnBig1167.ok>div:last-child{display:flex;flex-direction:column}.mnBig1167.ok .mnCap1167{order:-1;margin:0 0 6px}.mnG1167{grid-template-columns:repeat(2,minmax(0,1fr))}.mnBig1167{flex-direction:column;align-items:stretch}.mnBig1167 .mnPl1167{max-width:none;flex:0 0 auto}.mnBig1167.no>svg{width:auto;height:120px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.mnIntro1167'))return;document.body.classList.toggle('ibo-mnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
