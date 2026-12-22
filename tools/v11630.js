/* ================= v1.163 무당벌레 산책 노트 (🐞 무당벌레 손가락 산책 이어서, C4) =================
   - v1.162에서 잎 끝에 손가락을 가만히 대고 무당벌레를 손끝까지 올렸지만, 올라온 무당벌레는 알림과 업적 숫자로만 잠깐 보였어요.
     어떤 무당벌레를 몇 번 올렸는지, 아직 못 만난 무당벌레는 무엇인지, 다시 해 볼 곳이 없었어요(손끝 잠자리 노트 v1.161과 같은 문제).
   - 도감 맨 끝에 '🐞 산책' 탭(무당벌레를 한 번이라도 손끝에 올린 뒤 나타나요):
     5칸(칠성무당벌레·무당벌레·남생이무당벌레·노랑무당벌레 + 홍점박이무당벌레).
     · 올린 무당벌레: 잎 위 무당벌레 그림 + 이름 + 크기 + 올라온 수
     · 아직 못 만난 칸: 어두운 그림자(점 무늬 없이) + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 무당벌레 산책 노트 n/5 막대, 손끝에 올린 무당벌레 n마리, 오늘 n/2, 지금 상태(근처 무당벌레 / 밤 / 숲 없는 지역 / 낮 풀밭 걷기),
       근처에 아직 안 올린 무당벌레가 있으면 '🐞 잎 위 무당벌레 찾기' 버튼, 무당벌레 산책 친구 업적 칸, 가장 자주 올라온 무당벌레·죽은 척한 수 한 줄.
   - 카드를 누르면 크게 보기(이름·크기·올라온 수·처음 본 날·이야기). 올린 무당벌레면 '☝️ 다시 가만히' 놀이:
     v1.162와 같은 그림·같은 규칙(잎 끝 동그라미에 손가락을 대고 움직이지 않고 기다리기, 움직이면 죽은 척, 떼면 멈춤,
     두 번 놀라거나 7초 아무것도 안 하면 반짝 힌트). 손끝까지 올라오면 날개를 펴고 날아가요 → '다시 가만히'.
   - 길잡이 '📖 무당벌레 산책 노트 n/5'(1가지 이상 올리고 다 올리기 전).
   - 저장: 형식 v13 그대로. v1.162의 save.trk.ld1162 {k:처음 본 날, c:올라온 수, N, w}을 읽기만 해요. 탭을 열거나 다시 해도 저장 안 해요.
*/
const LW1163={opened:0,big:null,force:false,err:null,tm:0,seq:Math.floor(Math.random()*400),p:null,hintMs:7000,holdMs:0,sayK:'',
  n:{go:0,open:0,down:0,move:0,where:0,lift:0,scare:0,close:0,find:0,again:0,hint:0,tick:0}};
const LWH1163={chil:'가장 흔해요 · 빨간 날개에 까만 점 7개',asian:'주황 날개 · 점 무늬가 여러 가지',nam:'아주 커요 · 거북 등딱지 같은 무늬',
  yellow:'아주 작아요 · 점 없는 노란 몸',hong:'아주 가끔 · 까만 날개에 빨간 점 두 개'};
const LWX1163={chil:'겨울에는 여러 마리가 돌 밑이나 낙엽 밑에 모여서 함께 겨울잠을 자요.',
  asian:'가을이 되면 따뜻한 곳을 찾아 수백 마리가 한꺼번에 바위나 집 벽으로 모여들기도 해요.',
  nam:'애벌레도 어른벌레처럼 잎벌레 애벌레를 잡아먹으며 쑥쑥 자라요.',
  yellow:'곰팡이를 먹고 사는 무당벌레라서, 잎에 하얀 가루가 핀 곳 근처에서 자주 보여요.',
  hong:'몸이 아주 둥글고 반들반들해서 작은 까만 구슬처럼 보여요.'};
function lwErr1163(e){if(!LW1163.err){LW1163.err=String(e&&e.stack||e);console.warn('lw1163',e);}}
function lwRegOk1163(){try{return csRegOk1126();}catch(e){return false;}}
function lwMs1163(){return performance.now();}
function lwHoldMs1163(){return LW1163.holdMs||LD1162.holdMs||3200;}
/* 읽기만 */
function lwState1163(){const r=ldRec1162()||{};const L=LDK1162.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of LD1162.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=ldPlaceOk1162();}catch(e){}
  let top=null;for(const x of L)if(x.known&&x.c>0&&(!top||x.c>top.c))top=x;
  return{L,kinds:L.filter(x=>x.known).length,N:ldN1162(),w:+r.w||0,today:ldToday1162(),bonus:ldBonusToday1162(),near,undone,place,regOk:lwRegOk1163(),night:!!isNight,all:L.every(x=>x.known),top};}
function lwShow1163(){try{return LW1163.force||ldKinds1162()>0;}catch(e){return false;}}
function lwTab1163(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="lw1163"]')||!lwShow1163())return;const s=lwState1163();
  tb.insertAdjacentHTML('beforeend',`<button data-r="lw1163" class="lwT1163${dexReg==='lw1163'?' on':''}">🐞 산책<small>${s.kinds}/${LDK1162.length}</small></button>`);}
/* ---------- 카드 그림(64×50): 잎 위 무당벌레 ---------- */
function lwCardSvg1163(K,known){const bg=known?'#cfe8a8':'#2a2e30',lf=known?'#5fae3c':'#3a3f40',ln=known?'#3e7a26':'#2e3234',rb=known?'#a6d47a':'#454a4c';
  let s=`<rect x="0" y="0" width="64" height="50" rx="8" fill="${bg}"/>`;
  if(known)s+=`<ellipse cx="52" cy="40" rx="9" ry="4" fill="#7fb35a" opacity=".6"/><ellipse cx="10" cy="10" rx="8" ry="3" fill="#7fb35a" opacity=".5"/>`;
  s+=`<path d="M6 46 C12 24 36 6 60 12 C52 28 30 48 6 46Z" fill="${lf}" stroke="${ln}" stroke-width="1"/>`;
  s+=`<path d="M6 46 Q30 34 60 12" stroke="${rb}" stroke-width="1" fill="none"/>`;
  {const KK=known?K:Object.assign({},K,{sp:[]});s+=`<g transform="translate(33 28) rotate(-38) scale(${(0.82*(K.sz||1)).toFixed(2)})">${ldBugSvg1162(KK,{dark:!known})}</g>`;}
  if(!known)s+=`<text x="54" y="44" text-anchor="middle" font-size="15" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
  return `<svg class="lwS1163" viewBox="0 0 64 50" aria-hidden="true">${s}</svg>`;}
function lwCard1163(x){const K=x.K;
  if(x.known)return `<button class="lwC1163 ok${K.rare?' em':''}" data-lw1163="${x.i}">${lwCardSvg1163(K,true)}<b>${K.nm}</b><small>📏 ${K.len||''} · ${x.c?`${x.c}번 올라왔어요`:'만났어요'}</small></button>`;
  return `<button class="lwC1163 no" data-lw1163="${x.i}">${lwCardSvg1163(K,false)}<b>❓ 아직 못 만난 무당벌레</b><small>${LWH1163[K.id]||''}</small></button>`;}
function lwFmtD1163(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
/* ---------- 다시 가만히(그림 300×170, v1.162 그림·규칙을 그대로 써요. 저장 안 함) ---------- */
function lwNew1163(K){LW1163.seq++;const t=lwMs1163();const p={id:9001+LW1163.seq,K,st:'look',p:0,hold:false,pid:-1,ax:0,ay:0,lt:t,lastProg:t,dead:false,deadUntil:0,
  scare:0,scareNow:0,lift:0,tw:false,say:null,found:false,foundT:0,_dk:null};LW1163.p=p;return p;}
function lwBigK1163(){return LW1163.big!=null&&LDK1162[LW1163.big]&&ldKnown1162(LDK1162[LW1163.big].id)?LDK1162[LW1163.big]:null;}
function lwP1163(){const K=lwBigK1163(),p=LW1163.p;return K&&p&&p.K===K?p:null;}
function lwBigEl1163(){return document.querySelector('.lwBig1163.ok');}
function lwCap1163(p){if(!p)return '';if(p.found)return `🎉 ${p.K.nm}가 다시 손끝까지 올라와서 날개를 펴고 날아갔어요!`;const [b,s]=ldMsg1162(p);return `${b} · ${s}`;}
function lwDraw1163(force){try{const b=lwBigEl1163(),p=lwP1163();if(!b||!p)return;
  const V=b.querySelector('.sv');
  const fl=V&&V.querySelector('.ldFl');if(fl){const want=p.found?'1':'0';if(fl.dataset.f!==want){fl.dataset.f=want;
    fl.innerHTML=p.found?`<text x="${LD_W1162/2}" y="24" text-anchor="middle" font-size="16" font-family="Jua,system-ui,sans-serif" fill="#fffbe8" stroke="#1a2a10" stroke-width="3.2" paint-order="stroke">${p.K.nm}</text>`:'';}}
  ldDraw1162(p,b,!!force);
  const C=b.querySelector('.lwCap1163'),t=lwCap1163(p);if(C&&C.textContent!==t)C.textContent=t;b.classList.toggle('got',!!p.found);
  const A=b.querySelector('[data-lwa1163]');if(A){const at=p.found?'🔁 다시 가만히':'☝️ 처음부터 다시';if(A.textContent!==at)A.textContent=at;}}catch(e){lwErr1163(e);}}
function lwDown1163(x,y){try{const p=lwP1163();if(!p||p.found)return null;LW1163.n.down++;const ms=lwMs1163();
  if(!ldInT1162(x,y)){LW1163.n.where++;p.say={m:'where',until:ms+1800};lwDraw1163(true);return 'where';}
  p.hold=true;p.ax=x;p.ay=y;p.lt=ms;if(p.say&&p.say.m!=='move')p.say=null;lwDraw1163(true);return p.dead?'dead':'hold';}catch(e){lwErr1163(e);return null;}}
function lwMove1163(x,y){try{const p=lwP1163();if(!p||!p.hold||p.found)return null;LW1163.n.move++;
  if(p.dead){p.ax=x;p.ay=y;return 'dead';}
  if(Math.hypot(x-p.ax,y-p.ay)>LD1162.tol)return lwScare1163(p);return 'still';}catch(e){lwErr1163(e);return null;}}
function lwUp1163(){try{const p=lwP1163();if(!p||!p.hold)return null;p.hold=false;if(p.found){lwDraw1163(true);return 'end';}
  if(p.p>0.02&&!p.dead){p.lift++;LW1163.n.lift++;if(p.p>LD_ON1162-0.04)p.p=LD_ON1162-0.04;p.say={m:'lift',until:lwMs1163()+1800};}lwDraw1163(true);return 'lift';}catch(e){lwErr1163(e);return null;}}
/* 깜짝 놀라 죽은 척: 멈추고 조금 물러나요(이 놀이 안에서만) */
function lwScare1163(p){const ms=lwMs1163();p.hold=false;p.dead=true;p.deadUntil=ms+LD1162.deadMs;p.p=Math.max(0,Math.min(p.p,LD_ON1162-0.04)-0.12);
  p.scare++;p.scareNow++;LW1163.n.scare++;p.say={m:'move',until:ms+2200};try{sfx('miss');}catch(e){}
  if(p.scareNow>=2&&!p.tw)lwHint1163(p);lwDraw1163(true);return 'scare';}
function lwHint1163(p){if(!p||p.found)return false;p.tw=true;LW1163.n.hint++;lwDraw1163(true);return true;}
function lwFind1163(p){if(!p||p.found)return null;p.found=true;p.p=1;p.hold=false;p.st='ok';p.foundT=lwMs1163();p.say=null;p.tw=false;LW1163.n.find++;
  try{sfx(p.K.rare?'rare':'ok');}catch(e){}lwDraw1163(true);return p.K;}
/* 크게 보기는 그림을 위에 붙여요(align-items:flex-start): 설명 글 줄 수가 바뀌어도 누르고 있는 손가락 아래 그림이 움직이지 않게. 설명 칸은 3줄 높이로 두고, 스크롤 고정(overflow-anchor)에서도 빼요(v1.163.1) */
function lwPlayHtml1163(p){return `<div class="lwPl1163"><div class="sv">${ldSvg1162(p)}</div><div class="pg"><i></i><s></s></div></div>`;}
function lwAgain1163(){const K=lwBigK1163();if(!K)return false;LW1163.n.again++;const p=lwNew1163(K);const b=lwBigEl1163(),pl=b&&b.querySelector('.lwPl1163');
  if(pl)pl.outerHTML=lwPlayHtml1163(p);lwDraw1163(true);lwStart1163();return true;}
function lwTick1163(){try{const b=lwBigEl1163();if(!b||!b.isConnected||dexReg!=='lw1163'||!$('#dex.on')){lwStop1163();return;}
  const p=lwP1163();if(!p)return;const t=lwMs1163(),dt=Math.min(250,Math.max(0,t-(p.lt||t)));p.lt=t;LW1163.n.tick++;
  if(!p.found){
    if(p.dead&&t>=p.deadUntil){p.dead=false;lwDraw1163(true);}
    if(p.hold&&!p.dead){p.p+=dt/lwHoldMs1163();p.lastProg=t;if(p.p>=1){lwFind1163(p);return;}}
    if(!p.tw&&!p.hold&&t-p.lastProg>LW1163.hintMs)lwHint1163(p);}
  ldDraw1162(p,b,false);
  const k=lwCap1163(p);if(k!==LW1163.sayK){LW1163.sayK=k;lwDraw1163(false);}}catch(e){lwErr1163(e);lwStop1163();}}
function lwStart1163(){if(LW1163.tm)return;const p=LW1163.p;if(p)p.lt=lwMs1163();LW1163.tm=setInterval(lwTick1163,60);}
function lwStop1163(){if(LW1163.tm){clearInterval(LW1163.tm);LW1163.tm=0;}const p=LW1163.p;if(p&&p.hold){p.hold=false;}}
function lwBig1163(x){const K=x.K;
  const sub=x.known?[`📏 ${K.len||''}`,x.c?`${x.c}번 올라왔어요`:'',x.f?`처음 본 날 ${lwFmtD1163(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${LWH1163[K.id]||''}`;
  if(!x.known)return `<div class="lwBig1163 no" data-lwbig="${x.i}">${lwCardSvg1163(K,false)}<div><b>❓ 아직 못 만난 무당벌레<small>${sub}</small></b>
    <p>${K.rare?'잎 위 무당벌레를 자꾸 손끝에 올리다 보면, 아주 가끔 까만 홍점박이무당벌레가 찾아와요.':`낮에 숲·물가 풀밭에서 낮은 풀포기를 살펴봐요. 가까이 가서 '손가락 가만히 대 보기'를 누르고, 잎 끝에 손가락을 대고 꾹 기다려 봐요.`}</p>
    <div class="lwBtns1163"><button data-lwx1163="1">닫기</button></div></div></div>`;
  const p=lwP1163()||lwNew1163(K);
  return `<div class="lwBig1163 ok${p.found?' got':''}" data-lwbig="${x.i}">${lwPlayHtml1163(p)}<div><b>🐞 ${K.nm}<small>${sub}</small></b>
    <p>${K.fact} ${LWX1163[K.id]||''}</p><div class="lwCap1163">${lwCap1163(p)}</div>
    <div class="lwBtns1163"><button data-lwa1163="1">${p.found?'🔁 다시 가만히':'☝️ 처음부터 다시'}</button><button data-lwx1163="1">닫기</button></div></div></div>`;}
function renderLw1163(base){try{
  lwStop1163();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('lw1163on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on','df1145on','db1147on','bw1149on','fg1151on','cp1153on','sa1155on','jg1157on','sl1159on','dr1161on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));lwTab1163();const tb=$('#dTabs').querySelector('[data-r="lw1163"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=lwState1163(),a=typeof ACH_BY!=='undefined'&&ACH_BY.ld5,M=LDK1162.length;
  const now1=!s.regOk?'🌍 이 지역엔 잎 위 무당벌레가 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 무당벌레도 잎 뒤에 숨어 쉬고 있어요. 낮에 풀밭을 찾아봐요.'
    :s.undone?'🐞 지금 근처 잎 위를 무당벌레가 걷고 있어요! 가까이 가서 손가락을 가만히 대 봐요.'
    :s.place?'🌿 낮에 숲·물가 풀밭을 걸으면 낮은 풀포기 잎 위를 무당벌레가 걸어 다녀요.':'🌿 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="lwIntro1163">🐞 무당벌레 산책 노트 · ${s.kinds}/${M} · 손끝에 올린 무당벌레 ${s.N}마리 · 오늘 ${Math.min(s.today,LD_GOAL1162)}/${LD_GOAL1162}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 무당벌레 ${LD_GOAL1162}마리를 손끝에 올리면 🪙${LD_RW1162} ✨1.`}</small>
  <div class="lwBar1163"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="lwMs1163"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 무당벌레 산책 친구<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-lw1163go="1">🐞 잎 위 무당벌레 찾기</button>':''}</div>
  <div class="lwSafe1163">🔎 가장 자주 올라온 무당벌레: ${s.top?`${s.top.K.nm}(${s.top.c}번)`:'아직 없어요'} · 죽은 척한 수 ${s.w}번. 카드를 누르면 다시 가만히 손가락을 대 볼 수 있어요.</div></div>`;
  h+=`<div class="lwG1163">${s.L.map(lwCard1163).join('')}</div>`;
  if(LW1163.big!=null&&s.L[LW1163.big])h+=lwBig1163(s.L[LW1163.big]);
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 무당벌레 산책 ${s.kinds}/${M} · 손끝에 올린 무당벌레 ${s.N}마리`;
  if(lwP1163()){LW1163.sayK='';lwDraw1163(true);lwStart1163();}
  LW1163.opened++;}catch(e){lwErr1163(e);}}
{const _rd1163=renderDex;renderDex=function(){document.body.classList.toggle('lw1163on',dexReg==='lw1163');if(dexReg!=='lw1163')lwStop1163();
  if(dexReg==='lw1163'){renderLw1163(_rd1163);return;}
  _rd1163.apply(this,arguments);try{lwTab1163();}catch(e){lwErr1163(e);}};}
/* 다시 가만히 입력: 그림 속 잎 끝에 손가락을 대고 기다려요 */
{const G=$('#dGrid');
  const pt=(e,sv)=>{const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*LD_W1162,y:(e.clientY-r.top)/r.height*LD_H1162};};
  const svOf=()=>{const b=lwBigEl1163();return b&&b.querySelector('.sv svg');};
  G.addEventListener('pointerdown',e=>{try{if(dexReg!=='lw1163'||!e.target.closest)return;const sv=e.target.closest('.lwBig1163.ok .sv svg');if(!sv)return;const p=lwP1163();if(!p||p.found)return;
    e.preventDefault();const q=pt(e,sv);if(!q)return;const r=lwDown1163(q.x,q.y);if(p.hold){p.pid=e.pointerId;try{sv.setPointerCapture(e.pointerId);}catch(x){}}return r;}catch(x){lwErr1163(x);}});
  G.addEventListener('pointermove',e=>{try{if(dexReg!=='lw1163')return;const p=lwP1163();if(!p||!p.hold||e.pointerId!==p.pid)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){lwUp1163();return;}
    const sv=svOf();if(!sv)return;e.preventDefault();const q=pt(e,sv);if(q)lwMove1163(q.x,q.y);}catch(x){lwErr1163(x);}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])G.addEventListener(k,e=>{if(dexReg!=='lw1163')return;const p=lwP1163();if(p&&p.hold&&e.pointerId===p.pid)lwUp1163();});
  G.addEventListener('contextmenu',e=>{try{if(dexReg==='lw1163'&&e.target.closest&&e.target.closest('.lwBig1163 .sv'))e.preventDefault();}catch(x){}});}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='lw1163')return;const t=e.target;try{
  const g=t.closest('button[data-lw1163go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}LW1163.n.go++;lwStop1163();closeDex();goGo1300('ld1162');return;}
  const a=t.closest('button[data-lwa1163]');if(a){e.stopPropagation();try{sfx('tap');}catch(_){}lwAgain1163();return;}
  const x=t.closest('button[data-lwx1163]');if(x){e.stopPropagation();LW1163.big=null;LW1163.n.close++;lwStop1163();renderDex();return;}
  const c=t.closest('button[data-lw1163]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.lw1163;
    if(LW1163.big===k)LW1163.big=null;else{LW1163.big=k;const K=LDK1162[k];if(K&&ldKnown1162(K.id))lwNew1163(K);}
    renderDex();
    const sc=()=>{try{const b=document.querySelector('.lwBig1163');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){lwErr1163(err);}});
function openLw1163(){try{bagP.classList.remove('open');}catch(e){}LW1163.big=null;LW1163.n.open++;dexReg='lw1163';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 타이머도 멈춰요 */
{const _cd1163=closeDex;closeDex=function(){lwStop1163();return _cd1163.apply(this,arguments);};}
/* 길잡이 */
{const _gg1163=goGo1300;goGo1300=function(go){if(go==='dex:lw1163'){$('#quest').classList.remove('on');G1300.go++;openLw1163();return;}return _gg1163.apply(this,arguments);};}
{const _g1163=goals1300;goals1300=function(){const G=_g1163.apply(this,arguments);try{const s=lwState1163();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='lwbook1163')){const it={k:'lwbook1163',t:`📖 무당벌레 산책 노트 ${s.kinds}/${LDK1162.length}`,sub:'손끝에 올린 무당벌레를 보고, 다시 가만히 손가락을 대 볼 수 있어요',r:s.kinds/LDK1162.length,rw:'',btn:'노트',go:'dex:lw1163'};
    let j=-1;for(const k of ['ld1162','drbook1161','dr1160','slbook1159','sl1158','jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){lwErr1163(e);}return G;};}
/* 점검용: 다시 가만히 그림 속 잎 끝 동그라미(+dx,dy svg 단위)의 화면 좌표 */
function lwScrT1163(dx,dy){const b=lwBigEl1163();if(!b)return null;const sv=b.querySelector('.sv svg');if(!sv)return null;const R=sv.getBoundingClientRect();
  return [R.left+(LD_TX1162+(dx||0))/LD_W1162*R.width,R.top+(LD_TY1162+(dy||0))/LD_H1162*R.height];}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{LW1163:{get:()=>LW1163,configurable:true},lwState1163:{value:lwState1163,configurable:true},
  openLw1163:{value:openLw1163,configurable:true},lwDown1163:{value:lwDown1163,configurable:true},lwMove1163:{value:lwMove1163,configurable:true},lwUp1163:{value:lwUp1163,configurable:true},
  lwAgain1163:{value:lwAgain1163,configurable:true},lwTick1163:{value:lwTick1163,configurable:true},lwCardSvg1163:{value:lwCardSvg1163,configurable:true},lwP1163:{value:()=>lwP1163(),configurable:true},
  lwScrT1163:{value:lwScrT1163,configurable:true},goals1163:{value:()=>goals1300(),configurable:true},goGo1163:{value:g=>goGo1300(g),configurable:true},closeDex1163:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="lw1163s">
#dTabs button.lwT1163{background:linear-gradient(135deg,#d8221a,#4f9a34);color:#fff}#dTabs button.lwT1163.on{outline:3px solid #ffe9a0}
body.lw1163on .dfl,body.lw1163on .fl120,body.lw1163on .sl126{display:none!important}
body .lwIntro1163{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#7a2a20,#3e7a26)!important;grid-column:1/-1}
body .lwIntro1163 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .lwIntro1163 .lwBar1163{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .lwIntro1163 .lwBar1163 i{display:block;height:100%;background:linear-gradient(90deg,#ff8a70,#e8302a);border-radius:99px}
body .lwIntro1163 .lwMs1163{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .lwIntro1163 .lwMs1163 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .lwIntro1163 .lwMs1163 span.ok{background:#f0ffd8;color:#2a4a10}body .lwIntro1163 .lwMs1163 span b{display:block;font-size:12px;opacity:.9}
body .lwIntro1163 .lwMs1163 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .lwIntro1163 .lwSafe1163{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.2);border-radius:var(--r-sm,12px);padding:4px 8px}
.lwG1163{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.lwC1163{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#f0f8f0,#d4e6d0);color:#2a3e20;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.lwC1163>svg{width:100%;max-width:120px;height:auto;aspect-ratio:64/50;border-radius:12px}
.lwC1163 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#3e5a2a;text-align:center}
.lwC1163.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e8c23a}
.lwC1163.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.lwC1163.no small{color:#c8d2d6}
.lwBig1163{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#f0f8f0,#cce0c8);color:#2a3e20;margin-top:8px}
.lwBig1163.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.lwBig1163.no>svg{flex:0 0 30%;max-width:160px;width:100%;height:auto;aspect-ratio:64/50}
.lwBig1163 .lwPl1163{flex:0 0 48%;max-width:340px;width:100%;display:flex;flex-direction:column}
.lwBig1163 .sv{border-radius:12px;overflow:hidden;touch-action:none;cursor:pointer;background:#9cc878;box-shadow:0 0 0 3px #e8604a;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.lwBig1163.got .sv{box-shadow:0 0 0 3px #9ee07a}
.lwBig1163.ok{align-items:flex-start}
.lwBig1163,.lwBig1163 *{overflow-anchor:none}
.lwBig1163 .sv svg{display:block;width:100%;height:auto;touch-action:none}
.lwBig1163 .pg{position:relative;width:100%;height:6px;border-radius:4px;background:rgba(0,0,0,.15);margin-top:5px;overflow:hidden}.lwBig1163 .pg i{display:block;height:100%;width:0;background:#ff8a70;border-radius:4px;transition:none}
.lwBig1163 .pg s{position:absolute;top:0;width:2px;height:100%;background:rgba(0,0,0,.3);left:70%}
.lwBig1163.got .pg i{background:#6ac04a}
.lwBig1163>div:last-child{flex:1 1 auto;min-width:0}
.lwBig1163 b{font:17px/1.3 'Jua',sans-serif}.lwBig1163 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.lwBig1163 p{margin:6px 0;font:14px/1.5 'Gowun Dodum',sans-serif}
.lwBig1163 .lwCap1163{margin:0 0 8px;background:rgba(255,255,255,.75);border-radius:10px;padding:4px 8px;font:13.5px/1.4 'Gowun Dodum',sans-serif;min-height:4.2em;box-sizing:border-box}
.lwBig1163.got .lwCap1163{background:#eaffd8;font-family:'Jua',sans-serif}
.lwBig1163 .lwBtns1163{display:flex;gap:8px;flex-wrap:wrap}
.lwBig1163 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#2e4a2a;color:#fff;font:15px 'Jua',sans-serif}
.lwBig1163 button[data-lwa1163]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.lwPl1163 .ldTg{transition:opacity .3s}.lwPl1163 svg.hd .ldTg{opacity:.3}
.lwPl1163 .ldTgC{animation:ld1162r 1.4s linear infinite}
.lwPl1163 .ldTgP{transform-box:fill-box;transform-origin:center}
.lwPl1163 .ldHand{opacity:0;transition:opacity .3s}
.lwPl1163 svg.tw .ldHand{opacity:1;animation:ld1162h 1.1s ease-in-out infinite}
.lwPl1163 svg.tw .ldTgC{stroke:#ffe060;stroke-width:3.4;animation-duration:.7s}
.lwPl1163 svg.tw .ldTgP{fill:#ffe060;animation:ld1162b 1.1s ease-in-out infinite}
.lwPl1163 svg.hd .ldHand{opacity:0}
.lwPl1163 .ldFg{transform:translateX(150px);transition:transform .35s ease-out}
.lwPl1163 svg.hd .ldFg{transform:translateX(0)}
.lwPl1163 .ldLg{transform-box:fill-box;transform-origin:center}
.lwPl1163 svg.wk .ldLg{animation:ld1162l .22s steps(2) infinite}
.lwPl1163 svg.dead .ldLg{opacity:.15;transform:scale(.6)}
.lwPl1163 svg.dead .ldDrop{opacity:1;transition:opacity .3s}
.lwPl1163 svg.op .ldHw{animation:ld1162w .07s linear infinite}
@media (max-height:500px){
body .lwIntro1163{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .lwIntro1163::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-lwIntro) .lwIntro1163 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-lwIntro) .lwIntro1163 .lwSafe1163{display:none}
body:not(.ibo-lwIntro) .lwIntro1163 .lwBar1163{display:none}
body.ibo-lwIntro .lwIntro1163::after{content:'▴'}
.lwG1163{grid-template-columns:repeat(5,minmax(0,1fr))}.lwC1163{padding:6px 3px 8px;font-size:13px}.lwC1163>svg{max-width:76px}.lwC1163 small{font-size:11px}
.lwBig1163 .lwPl1163{max-width:300px}.lwBig1163 p{font-size:13px;margin:4px 0}
}
@media (max-width:520px){.lwG1163{grid-template-columns:repeat(2,minmax(0,1fr))}.lwBig1163{flex-direction:column;align-items:stretch}.lwBig1163 .lwPl1163{max-width:none;flex:0 0 auto}.lwBig1163.no>svg{width:auto;height:120px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.lwIntro1163'))return;document.body.classList.toggle('ibo-lwIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
