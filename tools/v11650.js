/* ================= v1.165 물가 구조 노트 (🛟 물에 빠진 곤충 구해 주기 이어서, C4) =================
   - v1.164에서 물웅덩이에 빠진 곤충을 나뭇잎으로 끌어다 구했지만, 구한 곤충은 알림과 업적 숫자로만 잠깐 보였어요.
     어떤 곤충을 몇 번 구했는지, 아직 못 구한 곤충은 무엇인지, 다시 해 볼 곳이 없었어요(무당벌레 산책 노트 v1.163과 같은 문제).
   - 도감 맨 끝에 '🛟 구조' 탭(물에 빠진 곤충을 한 번이라도 구한 뒤 나타나요):
     5칸(꿀벌·일본왕개미·콩풍뎅이·벼메뚜기 + 흰점박이꽃무지).
     · 구한 곤충: 나뭇잎 위 곤충 그림 + 이름 + 크기 + 구한 수
     · 아직 못 구한 칸: 물속 어두운 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 물가 구조 노트 n/5 막대, 구한 곤충 n마리, 오늘 n/2, 지금 상태(근처 웅덩이 / 밤 / 숲 없는 지역 / 낮 풀밭 걷기),
       근처에 아직 안 구한 곤충이 있으면 '🛟 물에 빠진 곤충 찾기' 버튼, 물가 구조대 업적 칸, 가장 자주 구한 곤충·다시 빠뜨린 수 한 줄.
   - 카드를 누르면 크게 보기(이름·크기·구한 수·처음 구한 날·이야기). 구한 곤충이면 '🛟 다시 구해 주기' 놀이:
     v1.164와 같은 그림·같은 규칙(나뭇잎을 끌어다 곤충 옆 점선 동그라미에 놓으면 올라타요, 풀밭까지 천천히 옮기기,
     빨리 끌면 흔들흔들하다 풍덩, 두 번 빠지면 조금 더 빨라도 괜찮게 + 반짝 힌트, 7초 아무것도 안 하면 반짝 힌트).
     풀밭에 닿으면 몸을 털고 날아가거나 걸어가요 → '다시 구해 주기'.
   - 길잡이 '📖 물가 구조 노트 n/5'(1가지 이상 구하고 다 구하기 전).
   - 저장: 형식 v13 그대로. v1.164의 save.trk.rs1164 {k:처음 구한 날, c:구한 수, N, w}을 읽기만 해요. 탭을 열거나 다시 해도 저장 안 해요.
*/
const RN1165={opened:0,big:null,force:false,err:null,tm:0,seq:Math.floor(Math.random()*400),p:null,hintMs:7000,sayK:'',
  n:{go:0,open:0,down:0,move:0,up:0,close:0,find:0,again:0,hint:0,tick:0}};
const RNH1165={bee:'물을 길으러 왔다가 빠져요 · 노란 몸에 까만 줄무늬',ant:'아주 작고 까매요 · 물 위에 동동 떠요',beetle:'초록빛 머리 · 반짝이는 갈색 날개',
  hopper:'몸이 길쭉해요 · 논과 물가 풀밭에 많아요',flower:'아주 가끔 · 구릿빛 등에 흰 점'};
const RNX1165={bee:'꿀벌 한 마리는 하루에 물을 수십 번이나 길어 나르기도 해요.',
  ant:'개미는 냄새 길을 따라 다녀서, 물에 빠졌다 나오면 더듬이를 열심히 닦고 다시 길을 찾아요.',
  beetle:'몸이 작고 단단해서 손바닥에 올려 두면 다리를 오므리고 가만히 죽은 척하기도 해요.',
  hopper:'메뚜기는 배에 있는 작은 숨구멍으로 숨을 쉬어서, 물에 빠지면 숨쉬기도 힘들어요.',
  flower:'잘 익은 과일이나 나무 수액을 좋아해서 과수원 근처에서 자주 보여요.'};
function rnErr1165(e){if(!RN1165.err){RN1165.err=String(e&&e.stack||e);console.warn('rn1165',e);}}
function rnRegOk1165(){try{return csRegOk1126();}catch(e){return false;}}
function rnMs1165(){return performance.now();}
/* 읽기만 */
function rnState1165(){const r=rsRec1164()||{};const L=RSK1164.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of RS1164.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=rsPlaceOk1164();}catch(e){}
  let top=null;for(const x of L)if(x.known&&x.c>0&&(!top||x.c>top.c))top=x;
  return{L,kinds:L.filter(x=>x.known).length,N:rsN1164(),w:+r.w||0,today:rsToday1164(),bonus:rsBonusToday1164(),near,undone,place,regOk:rnRegOk1165(),night:!!isNight,all:L.every(x=>x.known),top};}
function rnShow1165(){try{return RN1165.force||rsKinds1164()>0;}catch(e){return false;}}
function rnTab1165(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="rn1165"]')||!rnShow1165())return;const s=rnState1165();
  tb.insertAdjacentHTML('beforeend',`<button data-r="rn1165" class="rnT1165${dexReg==='rn1165'?' on':''}">🛟 구조<small>${s.kinds}/${RSK1164.length}</small></button>`);}
/* ---------- 카드 그림(64×50): 구한 곤충 = 나뭇잎 위, 못 구한 곤충 = 물속 그림자 ---------- */
function rnCardSvg1165(K,known){const bg=known?'#8cc46a':'#2a2e30',bk=known?'#7a5a36':'#24282a',wt=known?'#5aa0c8':'#363c3f';
  let s=`<rect x="0" y="0" width="64" height="50" rx="8" fill="${bg}"/><ellipse cx="27" cy="26" rx="26" ry="21" fill="${bk}"/><ellipse cx="27" cy="26" rx="23" ry="18" fill="${wt}"/>`;
  if(known){s+=`<ellipse cx="19" cy="16" rx="9" ry="3" fill="#e4f4fc" opacity=".3" transform="rotate(-12 19 16)"/>`;
    s+=`<path d="M52 0 C56 14 50 30 53 50 L64 50 L64 0Z" fill="#86c45e"/><path d="M57 12 l-1 -5 M60 20 l1 -6 M57 34 l-2 -5 M61 42 l1 -5" stroke="#5a9a38" stroke-width="1.2" stroke-linecap="round"/>`;
    s+=`<g transform="translate(40 31) rotate(-18) scale(.6)">${rsLeafSvg1164()}</g>`;
    s+=`<g transform="translate(41 29) rotate(-24) scale(${(0.62*(K.sz||1)).toFixed(2)})">${rsBugSvg1164(K)}</g>`;}
  else{s+=`<circle cx="27" cy="26" r="13" fill="none" stroke="#4a5256" stroke-width="1.2"/><circle cx="27" cy="26" r="18" fill="none" stroke="#40474a" stroke-width="1"/>`;
    s+=`<g transform="translate(27 26) rotate(-90) scale(${(0.7*(K.sz||1)).toFixed(2)})" opacity=".9">${rsBugSvg1164(K,{dark:true}).replace(/fill="#eef4ff"/g,'fill="#4a5256"').replace(/stroke="#b8c4d8"/g,'stroke="#3a4042"')}</g>`;
    s+=`<text x="55" y="44" text-anchor="middle" font-size="15" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;}
  return `<svg class="rnS1165" viewBox="0 0 64 50" aria-hidden="true">${s}</svg>`;}
function rnCard1165(x){const K=x.K;
  if(x.known)return `<button class="rnC1165 ok${K.rare?' em':''}" data-rn1165="${x.i}">${rnCardSvg1165(K,true)}<b>${K.nm}</b><small>📏 ${String(K.len||'').replace('몸 ','')} · ${x.c?`${x.c}번 구했어요`:'구했어요'}</small></button>`;
  return `<button class="rnC1165 no" data-rn1165="${x.i}">${rnCardSvg1165(K,false)}<b>❓ 아직 못 구한 곤충</b><small>${RNH1165[K.id]||''}</small></button>`;}
function rnFmtD1165(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
/* ---------- 다시 구해 주기(그림 300×170, v1.164 그림·규칙·함수를 그대로 써요. 저장 안 함) ---------- */
function rnNew1165(K){RN1165.seq++;const t=rnMs1165(),b0=RS_BUGAT1164[RN1165.seq%RS_BUGAT1164.length];
  const p={id:9001+RN1165.seq,rn1165:1,K,st:'look',p:0,hold:false,pid:-1,lx:RS_LX1164,ly:RS_LY1164,bx:b0[0],by:b0[1],on:false,climbT:-1e9,fallT:-1e9,gx:0,gy:0,v:0,lastT:t,k:1,
    wob:false,drop:0,dropNow:0,lt:t,lastProg:t,tw:false,say:null,found:false,foundT:0,bx0:0,done:false};RN1165.p=p;return p;}
/* 다시 구해 주기에서 풀밭에 닿으면 기록·보상(rsDone1164) 없이 그림만 성공으로 */
function rnFind1165(p){if(!p||p.found)return false;p.found=true;p.p=1;p.hold=false;p.wob=false;p.st='ok';p.foundT=rnMs1165();p.say=null;p.tw=false;RN1165.n.find++;
  try{sfx(p.K.rare?'rare':'ok');}catch(e){}rnDraw1165(true);return true;}
{const _sv1165=rsSave1164;rsSave1164=function(s){if(s&&s.rn1165)return rnFind1165(s);return _sv1165.apply(this,arguments);};}
function rnBigK1165(){return RN1165.big!=null&&RSK1164[RN1165.big]&&rsKnown1164(RSK1164[RN1165.big].id)?RSK1164[RN1165.big]:null;}
function rnP1165(){const K=rnBigK1165(),p=RN1165.p;return K&&p&&p.K===K?p:null;}
function rnBigEl1165(){return document.querySelector('.rnBig1165.ok');}
function rnCap1165(p){if(!p)return '';if(p.found)return `🎉 ${p.K.nm}${p.K.eul} 다시 풀밭까지 구해 줬어요! 젖은 몸을 털고 ${p.K.fly?'날아가요':'걸어가요'}.`;const [b,s]=rsMsg1164(p);return `${b} · ${s}`;}
function rnDraw1165(force){try{const b=rnBigEl1165(),p=rnP1165();if(!b||!p)return;
  const V=b.querySelector('.sv');
  const fl=V&&V.querySelector('.rsFl');if(fl){const want=p.found?'1':'0';if(fl.dataset.f!==want){fl.dataset.f=want;
    fl.innerHTML=p.found?`<text x="${RS_W1164/2}" y="24" text-anchor="middle" font-size="16" font-family="Jua,system-ui,sans-serif" fill="#fffbe8" stroke="#1a2a3a" stroke-width="3.2" paint-order="stroke">${p.K.nm}</text>`:'';}}
  rsDraw1164(p,b);
  const C=b.querySelector('.rnCap1165'),t=rnCap1165(p);if(C&&C.textContent!==t)C.textContent=t;b.classList.toggle('got',!!p.found);
  const A=b.querySelector('[data-rna1165]');if(A){const at=p.found?'🔁 다시 구해 주기':'🛟 처음부터 다시';if(A.textContent!==at)A.textContent=at;}}catch(e){rnErr1165(e);}}
function rnPlayHtml1165(p){return `<div class="rnPl1165"><div class="sv">${rsSvg1164(p)}</div><div class="pg"><i></i><s></s></div></div>`;}
function rnAgain1165(){const K=rnBigK1165();if(!K)return false;RN1165.n.again++;const p=rnNew1165(K);const b=rnBigEl1165(),pl=b&&b.querySelector('.rnPl1165');
  if(pl)pl.outerHTML=rnPlayHtml1165(p);rnDraw1165(true);rnStart1165();return true;}
function rnTick1165(){try{const b=rnBigEl1165();if(!b||!b.isConnected||dexReg!=='rn1165'||!$('#dex.on')){rnStop1165();return;}
  const p=rnP1165();if(!p)return;const t=rnMs1165();p.lt=t;RN1165.n.tick++;
  if(!p.found&&!p.tw&&!p.hold&&t-p.lastProg>RN1165.hintMs){rsHint1164(p);RN1165.n.hint++;}
  rsDraw1164(p,b);
  const k=rnCap1165(p);if(k!==RN1165.sayK){RN1165.sayK=k;rnDraw1165(false);}}catch(e){rnErr1165(e);rnStop1165();}}
function rnStart1165(){if(RN1165.tm)return;const p=RN1165.p;if(p)p.lt=rnMs1165();RN1165.tm=setInterval(rnTick1165,60);}
function rnStop1165(){if(RN1165.tm){clearInterval(RN1165.tm);RN1165.tm=0;}const p=RN1165.p;if(p&&p.hold){p.hold=false;p.wob=false;}}
/* 크게 보기는 그림을 위에 붙여요(v1.163.1과 같은 이유: 설명 글이 바뀌어도 끌고 있는 손가락 아래 그림이 움직이지 않게) */
function rnBig1165(x){const K=x.K;
  const sub=x.known?[`📏 ${K.len||''}`,x.c?`${x.c}번 구했어요`:'',x.f?`처음 구한 날 ${rnFmtD1165(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${RNH1165[K.id]||''}`;
  if(!x.known)return `<div class="rnBig1165 no" data-rnbig="${x.i}">${rnCardSvg1165(K,false)}<div><b>❓ 아직 못 구한 곤충<small>${sub}</small></b>
    <p>${K.rare?'물에 빠진 곤충을 자꾸 구해 주다 보면, 아주 가끔 구릿빛 흰점박이꽃무지가 빠져 있어요.':`낮에 숲·물가 풀밭에서 작은 물웅덩이를 살펴봐요. 가까이 가서 '나뭇잎으로 구해 주기'를 누르고, 나뭇잎을 끌어다 곤충 옆에 놓아 줘요.`}</p>
    <div class="rnBtns1165"><button data-rnx1165="1">닫기</button></div></div></div>`;
  const p=rnP1165()||rnNew1165(K);
  return `<div class="rnBig1165 ok${p.found?' got':''}" data-rnbig="${x.i}">${rnPlayHtml1165(p)}<div><b>🛟 ${K.nm}<small>${sub}</small></b>
    <p>${K.fact} ${RNX1165[K.id]||''}</p><div class="rnCap1165">${rnCap1165(p)}</div>
    <div class="rnBtns1165"><button data-rna1165="1">${p.found?'🔁 다시 구해 주기':'🛟 처음부터 다시'}</button><button data-rnx1165="1">닫기</button></div></div></div>`;}
function renderRn1165(base){try{
  rnStop1165();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('rn1165on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on','df1145on','db1147on','bw1149on','fg1151on','cp1153on','sa1155on','jg1157on','sl1159on','dr1161on','lw1163on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));rnTab1165();const tb=$('#dTabs').querySelector('[data-r="rn1165"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=rnState1165(),a=typeof ACH_BY!=='undefined'&&ACH_BY.rs5,M=RSK1164.length;
  const now1=!s.regOk?'🌍 이 지역엔 물에 빠진 곤충이 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 곤충들도 풀숲에서 쉬고 있어요. 낮에 물웅덩이를 찾아봐요.'
    :s.undone?'💧 지금 근처 물웅덩이에 곤충이 빠져 있어요! 가까이 가서 나뭇잎으로 구해 줘요.'
    :s.place?'🌿 낮에 숲·물가 풀밭을 걸으면 작은 물웅덩이에 곤충이 빠져 있곤 해요.':'🌿 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="rnIntro1165">🛟 물가 구조 노트 · ${s.kinds}/${M} · 구한 곤충 ${s.N}마리 · 오늘 ${Math.min(s.today,RS_GOAL1164)}/${RS_GOAL1164}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 ${RS_GOAL1164}마리를 구하면 🪙${RS_RW1164} ✨1.`}</small>
  <div class="rnBar1165"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="rnMs1165"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 물가 구조대<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-rn1165go="1">🛟 물에 빠진 곤충 찾기</button>':''}</div>
  <div class="rnSafe1165">🔎 가장 자주 구한 곤충: ${s.top?`${s.top.K.nm}(${s.top.c}번)`:'아직 없어요'} · 다시 빠뜨린 수 ${s.w}번. 카드를 누르면 다시 구해 줄 수 있어요.</div></div>`;
  h+=`<div class="rnG1165">${s.L.map(rnCard1165).join('')}</div>`;
  if(RN1165.big!=null&&s.L[RN1165.big])h+=rnBig1165(s.L[RN1165.big]);
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 물가 구조 ${s.kinds}/${M} · 구한 곤충 ${s.N}마리`;
  if(rnP1165()){RN1165.sayK='';rnDraw1165(true);rnStart1165();}
  RN1165.opened++;}catch(e){rnErr1165(e);}}
{const _rd1165=renderDex;renderDex=function(){document.body.classList.toggle('rn1165on',dexReg==='rn1165');if(dexReg!=='rn1165')rnStop1165();
  if(dexReg==='rn1165'){renderRn1165(_rd1165);return;}
  _rd1165.apply(this,arguments);try{rnTab1165();}catch(e){rnErr1165(e);}};}
/* 다시 구해 주기 입력: 그림 속 나뭇잎을 잡아 끌어요 */
{const G=$('#dGrid');
  const pt=(e,sv)=>{const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*RS_W1164,y:(e.clientY-r.top)/r.height*RS_H1164,k:r.width/RS_W1164};};
  const svOf=()=>{const b=rnBigEl1165();return b&&b.querySelector('.sv svg');};
  G.addEventListener('pointerdown',e=>{try{if(dexReg!=='rn1165'||!e.target.closest)return;const sv=e.target.closest('.rnBig1165.ok .sv svg');if(!sv)return;const p=rnP1165();if(!p||p.found)return;
    e.preventDefault();const q=pt(e,sv);if(!q)return;RN1165.n.down++;const r=rsDown1164(p,q.x,q.y,e.timeStamp,q.k);if(p.hold){p.pid=e.pointerId;try{sv.setPointerCapture(e.pointerId);}catch(x){}}rnDraw1165(true);return r;}catch(x){rnErr1165(x);}});
  G.addEventListener('pointermove',e=>{try{if(dexReg!=='rn1165')return;const p=rnP1165();if(!p||!p.hold||e.pointerId!==p.pid)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){rsUp1164(p);rnDraw1165(true);return;}
    const sv=svOf();if(!sv)return;e.preventDefault();const q=pt(e,sv);if(!q)return;RN1165.n.move++;const was=p.on;rsMove1164(p,q.x,q.y,e.timeStamp,q.k);if(was!==p.on||p.found)rnDraw1165(true);}catch(x){rnErr1165(x);}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])G.addEventListener(k,e=>{try{if(dexReg!=='rn1165')return;const p=rnP1165();if(p&&p.hold&&e.pointerId===p.pid){RN1165.n.up++;rsUp1164(p);rnDraw1165(true);}}catch(x){rnErr1165(x);}});
  G.addEventListener('contextmenu',e=>{try{if(dexReg==='rn1165'&&e.target.closest&&e.target.closest('.rnBig1165 .sv'))e.preventDefault();}catch(x){}});}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='rn1165')return;const t=e.target;try{
  const g=t.closest('button[data-rn1165go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}RN1165.n.go++;rnStop1165();closeDex();goGo1300('rs1164');return;}
  const a=t.closest('button[data-rna1165]');if(a){e.stopPropagation();try{sfx('tap');}catch(_){}rnAgain1165();return;}
  const x=t.closest('button[data-rnx1165]');if(x){e.stopPropagation();RN1165.big=null;RN1165.n.close++;rnStop1165();renderDex();return;}
  const c=t.closest('button[data-rn1165]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.rn1165;
    if(RN1165.big===k)RN1165.big=null;else{RN1165.big=k;const K=RSK1164[k];if(K&&rsKnown1164(K.id))rnNew1165(K);}
    renderDex();
    const sc=()=>{try{rnScrollPlay1165();}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){rnErr1165(err);}});
/* 크게 보기를 열면 놀이 그림 전체가 위 탭(고정) 아래·화면 안에 오게 스크롤해요(그냥 scrollIntoView는 고정 탭 밑에 그림 위쪽이 가려졌어요) */
function rnScrollPlay1165(){const b=document.querySelector('.rnBig1165');if(!b)return 0;const t=b.querySelector('.rnPl1165')||b;let C=b.parentElement;while(C&&!(/(auto|scroll)/.test(getComputedStyle(C).overflowY)&&C.scrollHeight>C.clientHeight+1))C=C.parentElement;if(!C){b.scrollIntoView({block:'nearest'});return 0;}
  const cr=C.getBoundingClientRect(),tb=$('#dTabs'),top0=Math.max(cr.top,tb?tb.getBoundingClientRect().bottom:0)+6,bot0=cr.bottom-6;let r=t.getBoundingClientRect();
  {const cp=b.querySelector('.rnCap1165');if(cp&&b.classList.contains('ok')){const k=cp.getBoundingClientRect();if(k.top>=r.bottom-2&&k.bottom-r.top<=bot0-top0)r={top:r.top,bottom:k.bottom};}}
  let d=0;if(r.bottom>bot0)d=r.bottom-bot0;if(r.top-d<top0)d=r.top-top0;if(Math.abs(d)>0.5)C.scrollTop+=d;return Math.round(d);}
function openRn1165(){try{bagP.classList.remove('open');}catch(e){}RN1165.big=null;RN1165.n.open++;dexReg='rn1165';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 타이머도 멈춰요 */
{const _cd1165=closeDex;closeDex=function(){rnStop1165();return _cd1165.apply(this,arguments);};}
/* 길잡이 */
{const _gg1165=goGo1300;goGo1300=function(go){if(go==='dex:rn1165'){$('#quest').classList.remove('on');G1300.go++;openRn1165();return;}return _gg1165.apply(this,arguments);};}
{const _g1165=goals1300;goals1300=function(){const G=_g1165.apply(this,arguments);try{const s=rnState1165();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='rnbook1165')){const it={k:'rnbook1165',t:`📖 물가 구조 노트 ${s.kinds}/${RSK1164.length}`,sub:'구해 준 곤충을 보고, 다시 나뭇잎으로 구해 줄 수 있어요',r:s.kinds/RSK1164.length,rw:'',btn:'노트',go:'dex:rn1165'};
    let j=-1;for(const k of ['rs1164','lwbook1163','ld1162','drbook1161','dr1160','slbook1159','sl1158','jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){rnErr1165(e);}return G;};}
/* 점검용: 다시 구해 주기 그림 좌표(x,y)의 화면 좌표 + 한 칸 크기 */
function rnScrP1165(x,y){const b=rnBigEl1165();if(!b)return null;const sv=b.querySelector('.sv svg');if(!sv)return null;const R=sv.getBoundingClientRect();
  return [R.left+x/RS_W1164*R.width,R.top+y/RS_H1164*R.height,R.width/RS_W1164];}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{RN1165:{get:()=>RN1165,configurable:true},rnState1165:{value:rnState1165,configurable:true},
  openRn1165:{value:openRn1165,configurable:true},rnAgain1165:{value:rnAgain1165,configurable:true},rnTick1165:{value:rnTick1165,configurable:true},rnCardSvg1165:{value:rnCardSvg1165,configurable:true},
  rnP1165:{value:()=>rnP1165(),configurable:true},rnScrP1165:{value:rnScrP1165,configurable:true},rnScrollPlay1165:{value:rnScrollPlay1165,configurable:true},goals1165:{value:()=>goals1300(),configurable:true},goGo1165:{value:g=>goGo1300(g),configurable:true},
  closeDex1165:{value:()=>closeDex(),configurable:true},rsSave1165:{value:s=>rsSave1164(s),configurable:true}});}catch(e){}}

/* 그림 속 움직임(나뭇잎 반짝·물결·손가락 힌트 등)은 v1.164 창의 규칙을 그대로 복사해 노트 안 그림에도 써요 */
{let css='';try{const src=(document.getElementById('rs1164s')||{}).textContent||'';for(const ln of src.split('\n'))if(/^#rs1164p (svg|\.rs)/.test(ln))css+=ln.replace(/#rs1164p /g,'.rnPl1165 ')+'\n';}catch(e){rnErr1165(e);}
  document.head.insertAdjacentHTML('beforeend',`<style id="rn1165c">${css}</style>`);}
document.head.insertAdjacentHTML('beforeend',`<style id="rn1165s">
#dTabs button.rnT1165{background:linear-gradient(135deg,#2a7ab0,#4f9a34);color:#fff}#dTabs button.rnT1165.on{outline:3px solid #ffe9a0}
body.rn1165on .dfl,body.rn1165on .fl120,body.rn1165on .sl126{display:none!important}
body .rnIntro1165{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#1f5a80,#3e7a26)!important;grid-column:1/-1}
body .rnIntro1165 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .rnIntro1165 .rnBar1165{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .rnIntro1165 .rnBar1165 i{display:block;height:100%;background:linear-gradient(90deg,#8ad8ff,#3a9ae0);border-radius:99px}
body .rnIntro1165 .rnMs1165{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .rnIntro1165 .rnMs1165 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .rnIntro1165 .rnMs1165 span.ok{background:#f0ffd8;color:#2a4a10}body .rnIntro1165 .rnMs1165 span b{display:block;font-size:12px;opacity:.9}
body .rnIntro1165 .rnMs1165 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .rnIntro1165 .rnSafe1165{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.2);border-radius:var(--r-sm,12px);padding:4px 8px}
.rnG1165{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.rnC1165{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#eef8fc,#cfe4ec);color:#1e3a4a;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.rnC1165>svg{width:100%;max-width:120px;height:auto;aspect-ratio:64/50;border-radius:12px}
.rnC1165 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#2e5266;text-align:center}
.rnC1165.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e8c23a}
.rnC1165.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.rnC1165.no small{color:#c8d2d6}
.rnBig1165{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#eef8fc,#c8e0e8);color:#1e3a4a;margin-top:8px}
.rnBig1165.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.rnBig1165.no>svg{flex:0 0 30%;max-width:160px;width:100%;height:auto;aspect-ratio:64/50}
.rnBig1165 .rnPl1165{flex:0 0 48%;max-width:340px;width:100%;display:flex;flex-direction:column}
.rnBig1165 .sv{border-radius:12px;overflow:hidden;touch-action:none;cursor:grab;background:#8cc46a;box-shadow:0 0 0 3px #5ab4e0;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.rnBig1165.got .sv{box-shadow:0 0 0 3px #9ee07a}
.rnBig1165.ok{align-items:flex-start}
.rnBig1165,.rnBig1165 *{overflow-anchor:none}
.rnBig1165 .sv svg{display:block;width:100%;height:auto;touch-action:none}
.rnBig1165 .pg{position:relative;width:100%;height:6px;border-radius:4px;background:rgba(0,0,0,.15);margin-top:5px;overflow:hidden}.rnBig1165 .pg i{display:block;height:100%;width:0;background:#3a9ae0;border-radius:4px;transition:none}
.rnBig1165 .pg s{position:absolute;top:0;width:2px;height:100%;background:rgba(0,0,0,.3);left:40%}
.rnBig1165.got .pg i{background:#6ac04a}
.rnBig1165>div:last-child{flex:1 1 auto;min-width:0}
.rnBig1165 b{font:17px/1.3 'Jua',sans-serif}.rnBig1165 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.rnBig1165 p{margin:6px 0;font:14px/1.5 'Gowun Dodum',sans-serif}
.rnBig1165 .rnCap1165{margin:0 0 8px;background:rgba(255,255,255,.75);border-radius:10px;padding:4px 8px;font:13.5px/1.4 'Gowun Dodum',sans-serif;min-height:4.2em;box-sizing:border-box}
.rnBig1165.got .rnCap1165{background:#eaffd8;font-family:'Jua',sans-serif}
.rnBig1165 .rnBtns1165{display:flex;gap:8px;flex-wrap:wrap}
.rnBig1165 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#1e3a4a;color:#fff;font:15px 'Jua',sans-serif}
.rnBig1165 button[data-rna1165]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
@media (max-height:500px){
body .rnIntro1165{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .rnIntro1165::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-rnIntro) .rnIntro1165 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-rnIntro) .rnIntro1165 .rnSafe1165{display:none}
body:not(.ibo-rnIntro) .rnIntro1165 .rnBar1165{display:none}
body.ibo-rnIntro .rnIntro1165::after{content:'▴'}
.rnG1165{grid-template-columns:repeat(5,minmax(0,1fr))}.rnC1165{padding:6px 3px 8px;font-size:13px}.rnC1165>svg{max-width:76px}.rnC1165 small{font-size:11px}
.rnBig1165 .rnPl1165{max-width:300px}.rnBig1165 p{font-size:13px;margin:4px 0}
}
@media (max-width:520px){.rnBig1165.ok>div:last-child{display:flex;flex-direction:column}.rnBig1165.ok .rnCap1165{order:-1;margin:0 0 6px}.rnG1165{grid-template-columns:repeat(2,minmax(0,1fr))}.rnBig1165{flex-direction:column;align-items:stretch}.rnBig1165 .rnPl1165{max-width:none;flex:0 0 auto}.rnBig1165.no>svg{width:auto;height:120px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.rnIntro1165'))return;document.body.classList.toggle('ibo-rnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
