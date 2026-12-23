/* ================= v1.169 나뭇가지 털기 노트 (🌳 나뭇가지 털어 보기 이어서, C4) =================
   - v1.168에서 작은 나무 가지를 좌우로 흔들어 잎에 숨은 곤충을 흰 우산으로 털었지만, 만난 곤충은 알림과 업적 숫자로만 잠깐 보였어요.
     어떤 곤충을 몇 번 만났는지, 아직 못 만난 곤충은 누구인지, 다시 털어 볼 곳이 없었어요(이끼 돋보기 노트 v1.167과 같은 문제).
   - 도감 맨 끝에 '🌳 털기' 탭(나뭇가지를 한 번이라도 턴 뒤 나타나요):
     5칸(풀색노린재·왕거위벌레·버들잎벌레·자벌레 + 가끔 나오는 대벌레).
     · 만난 곤충: 가지 밑 흰 우산 위 곤충 그림(자벌레는 실에 대롱대롱) + 이름 + 크기 + 만난 수
     · 아직 못 만난 칸: 어두운 우산 위 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 나뭇가지 털기 노트 n/5 막대, 턴 나무 n그루, 오늘 n/2, 지금 상태(근처 털어 볼 나무 / 밤 / 숲 없는 지역 / 낮 풀밭 걷기),
       근처에 아직 안 턴 나무가 있으면 '🌳 털어 볼 나무 찾기' 버튼, 나뭇가지 털기 박사 업적 칸,
       가장 자주 만난 곤충·흔든 수·세게 흔든 수·날아간 곤충 수 한 줄.
   - 카드를 누르면 크게 보기(이름·크기·만난 수·처음 만난 날·몇 번 흔들면 떨어지는지·이야기). 만난 곤충이면 '🫳 다시 털어 보기' 놀이:
     v1.168과 같은 그림·같은 규칙(가지를 잡고 좌우로 흔들기, 너무 세면 '살살!'·세 번 이어 세면 날아감, 자벌레 실,
     7초 가만히 있으면 반짝 힌트·'🫳 톡' 단추). 그 곤충 + 이미 만난 곤충(최대 2마리)이 숨어 있어요(못 만난 곤충은 미리 안 보여요).
     다 떨어지면 '🔁 다시 털어 보기'.
   - 길잡이 '📖 나뭇가지 털기 노트 n/5'(1가지 이상 만나고 다 만나기 전).
   - 저장: 형식 v13 그대로. v1.168의 save.trk.bt1168 {k,c,N,d,n,b,r,s,f}를 읽기만 해요. 탭을 열거나 다시 털어도 저장 안 해요.
*/
const TN1169={opened:0,big:null,force:false,err:null,tm:0,seq:Math.floor(Math.random()*400),p:null,hintMs:7000,sayK:'',pid:null,
  n:{go:0,open:0,down:0,move:0,up:0,close:0,find:0,again:0,hint:0,tick:0}};
const TNX1169={stink:'노린재는 뾰족한 입을 빨대처럼 꽂아서 식물 즙을 빨아 먹어요. 그래서 씹는 입이 없어요.',
  weevil:'돌돌 말린 잎 요람 속에서 깨어난 아기는 그 잎을 먹으며 자라요. 요람이 집이면서 밥이에요.',
  leaf:'버들잎벌레는 위험하면 다리를 접고 툭 떨어져서 죽은 척을 해요. 그래서 가지를 털면 잘 떨어져요.',
  looper:'자벌레가 실을 타고 내려가는 건 새를 피하는 방법이에요. 위험이 지나가면 실을 타고 다시 올라가요.',
  stick:'대벌레는 바람이 불면 몸을 살랑살랑 흔들어요. 바람에 흔들리는 진짜 나뭇가지처럼 보이려고 그래요.'};
function tnErr1169(e){if(!TN1169.err){TN1169.err=String(e&&e.stack||e);console.warn('tn1169',e);}}
function tnRegOk1169(){try{return csRegOk1126();}catch(e){return false;}}
function tnMs1169(){return performance.now();}
/* 읽기만 */
function tnState1169(){const r=btRec1168()||{},rk=r.k&&typeof r.k==='object'?r.k:{},rc=r.c&&typeof r.c==='object'?r.c:{};
  const L=BTK1168.map((K,i)=>({K,i,known:!!rk[K.id],f:rk[K.id]||null,c:+rc[K.id]||0}));
  let near=null;try{near=btNear1168({undone:true});}catch(e){}
  let place=false;try{place=btPlaceOk1168();}catch(e){}
  let top=null;for(const x of L)if(x.known&&x.c>0&&(!top||x.c>top.c))top=x;
  return{L,kinds:L.filter(x=>x.known).length,N:btN1168(),today:btToday1168(),bonus:btBonusToday1168(),undone:!!(near&&near.d<45),place,regOk:tnRegOk1169(),night:!!isNight,
    all:L.every(x=>x.known),top,sh:+r.s||0,rough:+r.r||0,fly:+r.f||0};}
function tnShow1169(){try{return TN1169.force||btKinds1168()>0;}catch(e){return false;}}
function tnTab1169(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="tn1169"]')||!tnShow1169())return;const s=tnState1169();
  tb.insertAdjacentHTML('beforeend',`<button data-r="tn1169" class="tnT1169${dexReg==='tn1169'?' on':''}">🌳 털기<small>${s.kinds}/${BTK1168.length}</small></button>`);}
/* ---------- 카드 그림(64×50): 만난 곤충 = 가지 밑 흰 우산 위, 못 만난 곤충 = 어두운 우산 위 그림자 ---------- */
function tnCardSvg1169(K,known){const bg=known?'#2e4a36':'#2a2e30',wd=known?'#6a4a2a':'#3a3e40',lf=known?['#4f8f3a','#5d9c44']:['#3a4042','#444a4c'],um=known?'#ece8dc':'#4a5052',umL=known?'#b8b2a0':'#3a3e40';
  const sc=Math.min(0.95,Math.max(0.7,K.L/30*0.85));
  let s=`<rect x="0" y="0" width="64" height="50" rx="8" fill="${bg}"/>`;
  s+=`<path d="M-2 9 Q30 4 66 6" stroke="${wd}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  for(const [x,y,a] of [[6,9,30],[22,6,-35],[40,6,40],[54,7,-30]])s+=`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0 Q5 -3.4 10 0 Q5 3.4 0 0 Z" fill="${lf[(x/16|0)%2]}"/></g>`;
  s+=`<path d="M8 36 Q32 54 56 36 Z" fill="${um}" stroke="${umL}" stroke-width=".8"/><ellipse cx="32" cy="36" rx="24" ry="3" fill="${um}" stroke="${umL}" stroke-width=".8"/>`;
  if(K.thread){const y=known?27:28;s+=`<path d="M32 6 L32 ${y-K.L*sc*0.42}" stroke="${known?'#eef4ff':'#5a6266'}" stroke-width=".7"/>`;
    s+=`<g transform="translate(32 ${y}) rotate(90) scale(${sc.toFixed(2)})">${known?btBugSvg1168(K):btBugSvg1168(K,{dark:true}).replace(/fill="#3c4244"/g,'fill="#59626a"')}</g>`;}
  else{s+=`<g transform="translate(32 35) rotate(-16) scale(${sc.toFixed(2)})">${known?btBugSvg1168(K):btBugSvg1168(K,{dark:true}).replace(/fill="#3c4244"/g,'fill="#59626a"')}</g>`;}
  if(!known)s+=`<text x="56" y="25" text-anchor="middle" font-size="15" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
  return `<svg class="tnS1169" viewBox="0 0 64 50" aria-hidden="true">${s}</svg>`;}
function tnCard1169(x){const K=x.K;
  if(x.known)return `<button class="tnC1169 ok${K.rare?' em':''}" data-tn1169="${x.i}">${tnCardSvg1169(K,true)}<b>${K.nm}</b><small>📏 ${String(K.len||'').replace('몸 ','')} · ${x.c?`${x.c}번 만났어요`:'만났어요'}</small></button>`;
  return `<button class="tnC1169 no" data-tn1169="${x.i}">${tnCardSvg1169(K,false)}<b>❓ 아직 못 만난 곤충</b><small>${K.hint||''}</small></button>`;}
function tnFmtD1169(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
/* ---------- 다시 털어 보기(그림 300×170, v1.168 그림·규칙·함수를 그대로 써요. 저장 안 함) ---------- */
function tnNew1169(K){TN1169.seq++;const t=tnMs1169(),rnd=btRnd1168(TN1169.seq*7919+Math.floor(Math.random()*1e6));
  /* 함께 숨는 곤충: 이미 만난 다른 곤충(최대 2마리). 못 만난 곤충은 미리 보여 주지 않아요 */
  const oth=BTK1168.filter(k=>k.id!==K.id&&btKnown1168(k.id));for(let i=oth.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[oth[i],oth[j]]=[oth[j],oth[i]];}
  const kinds=oth.slice(0,2).concat([K]),slots=BT_SLOT1168.map((q,i)=>i);for(let i=slots.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]];}
  const B=kinds.map((k,i)=>{const q=BT_SLOT1168[slots[i]];return {K:k,i,sl:{x:q.x,y:q.y,a:q.a},st:'on',t0:0,x:q.x,y:q.y,a:q.a,rx:Math.max(66,Math.min(206,q.x+(rnd()-0.5)*26)),ry:139+(rnd()-0.5)*7,ra:(rnd()-0.5)*60,h:rnd()*6.28};});
  const p={id:9001+TN1169.seq,tn1169:1,P:{x:0,y:0,z:0},R:0.6,K,H:1.4,grp:null,lf:null,done:false,born:now,st:'look',untilMs:0,t0:t,p:0,seed:Math.floor(rnd()*1e9),
    B,q:B.slice(),nextAt:B[0].K.hold,sh:0,rough:0,roughRun:0,smallN:0,fly:0,ox:0,ov:0,wob:null,g:null,lastProg:t,lt:t,tw:false,say:null,found:false,foundT:0,doneT:0,dmin:0,rust:0,used:{drag:0,btn:0}};
  TN1169.p=p;TN1169.pid=null;return p;}
/* 다시 털어 보기에서 다 떨어지면 기록·보상(btDone1168) 없이 그림만 성공으로 */
{const _dn1169=btDone1168;btDone1168=function(s){if(s&&s.tn1169){if(!s.done){s.done=true;TN1169.n.find++;}try{tnDraw1169(true);}catch(e){}return;}return _dn1169.apply(this,arguments);};}
function tnBigK1169(){return TN1169.big!=null&&BTK1168[TN1169.big]&&btKnown1168(BTK1168[TN1169.big].id)?BTK1168[TN1169.big]:null;}
function tnP1169(){const K=tnBigK1169(),p=TN1169.p;return K&&p&&p.K===K?p:null;}
function tnBigEl1169(){return document.querySelector('.tnBig1169.ok');}
function tnCap1169(p){if(!p)return '';const K=p.K,N=p.B.length;
  if(p.found)return `🎉 다시 털었어요! ${N}마리가 우산에 툭! ${K.nm}${K.i} ${K.thread?'실에 대롱대롱 매달려 있어요':K.slow?'나뭇가지인 척 가만히 있어요':'우산 위에서 꼼지락꼼지락해요'}.`;
  const [b,s]=btMsg1168(p);return `${b} · ${s}`;}
function tnDraw1169(force){try{const b=tnBigEl1169(),p=tnP1169();if(!b||!p)return;const pl=b.querySelector('.tnPl1169');if(!pl)return;
  btDraw1168(p,pl);
  const C=b.querySelector('.tnCap1169'),t=tnCap1169(p);if(C&&C.textContent!==t)C.textContent=t;b.classList.toggle('got',!!p.found);
  const A=b.querySelector('[data-tna1169]');if(A){const at=p.found?'🔁 다시 털어 보기':'🫳 처음부터 다시';if(A.textContent!==at)A.textContent=at;}}catch(e){tnErr1169(e);}}
function tnPlayHtml1169(p){return `<div class="tnPl1169"><div class="sv">${btSvg1168(p)}</div><div class="pg"><i></i></div></div>`;}
function tnAgain1169(){const K=tnBigK1169();if(!K)return false;TN1169.n.again++;const p=tnNew1169(K);const b=tnBigEl1169(),pl=b&&b.querySelector('.tnPl1169');
  if(pl)pl.outerHTML=tnPlayHtml1169(p);TN1169.sayK='';tnDraw1169(true);tnStart1169();return true;}
/* v1.168 창의 btTick1168과 같은 움직임(손을 떼면 가지가 제자리로 출렁, 다 떨어지면 성공, 7초 가만히 = 반짝 힌트·톡 단추) */
function tnTick1169(){try{const b=tnBigEl1169();if(!b||!b.isConnected||dexReg!=='tn1169'||!$('#dex.on')){tnStop1169();return;}
  const p=tnP1169();if(!p)return;const t=tnMs1169(),dt=Math.min(0.2,Math.max(0,(t-(p.lt||t))/1000));p.lt=t;TN1169.n.tick++;
  if(!p.g){if(p.wob){const u=t-p.wob.t0;p.ox=p.wob.d*30*Math.sin(u/70)*Math.exp(-u/260);if(u>1100){p.wob=null;p.ox=0;}}
    else{p.ov+=(-p.ox*90-p.ov*11)*dt;p.ox+=p.ov*dt;if(Math.abs(p.ox)<0.05&&Math.abs(p.ov)<0.5){p.ox=0;p.ov=0;}}}
  if(p.st==='look'){if(!p.q.length&&!p.found&&p.B.every(q=>q.st==='cloth'||q.st==='hang')&&p.B.every(q=>t-q.t0>350))btFound1168(p);
    if(!p.tw&&!p.g&&!p.found&&t-p.lastProg>TN1169.hintMs){btHint1168(p);TN1169.n.hint++;}}
  const pl=b.querySelector('.tnPl1169');if(pl)btDraw1168(p,pl);
  const k=tnCap1169(p)+'|'+p.found+'|'+p.tw;if(k!==TN1169.sayK){TN1169.sayK=k;tnDraw1169(false);}}catch(e){tnErr1169(e);tnStop1169();}}
function tnStart1169(){if(TN1169.tm)return;const p=TN1169.p;if(p)p.lt=tnMs1169();TN1169.tm=setInterval(tnTick1169,60);}
function tnStop1169(){if(TN1169.tm){clearInterval(TN1169.tm);TN1169.tm=0;}const p=TN1169.p;if(p&&p.g){p.g=null;}TN1169.pid=null;}
/* 크게 보기는 그림을 위에 붙여요(설명 글이 바뀌어도 손가락 아래 그림이 움직이지 않게) */
function tnBig1169(x){const K=x.K;
  const sub=x.known?[`📏 ${K.len||''}`,x.c?`${x.c}번 만났어요`:'',x.f?`처음 만난 날 ${tnFmtD1169(x.f)}`:'',`${K.hold}번 흔들면 떨어져요`].filter(Boolean).join(' · '):`힌트: ${K.hint||''}`;
  if(!x.known)return `<div class="tnBig1169 no" data-tnbig="${x.i}">${tnCardSvg1169(K,false)}<div><b>❓ 아직 못 만난 곤충<small>${sub}</small></b>
    <p>${K.rare?'흰 우산 나무를 자꾸 털다 보면, 아주 가끔 나뭇가지를 꼭 닮은 친구가 천천히 떨어져요.':'낮에 숲·물가 풀밭에서 흰 우산이 놓인 작은 나무를 찾아봐요. 가지를 잡고 왼쪽·오른쪽으로 살살 흔들면 잎에 숨은 곤충이 떨어져요.'}</p>
    <div class="tnBtns1169"><button data-tnx1169="1">닫기</button></div></div></div>`;
  const p=tnP1169()||tnNew1169(K);
  return `<div class="tnBig1169 ok${p.found?' got':''}" data-tnbig="${x.i}">${tnPlayHtml1169(p)}<div><b>🌳 ${K.nm}<small>${sub}</small></b>
    <p>${K.fact} ${TNX1169[K.id]||''}</p><div class="tnCap1169">${tnCap1169(p)}</div>
    <div class="tnBtns1169"><button data-tna1169="1">${p.found?'🔁 다시 털어 보기':'🫳 처음부터 다시'}</button><button data-tnx1169="1">닫기</button></div></div></div>`;}
function renderTn1169(base){try{
  tnStop1169();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('tn1169on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on','df1145on','db1147on','bw1149on','fg1151on','cp1153on','sa1155on','jg1157on','sl1159on','dr1161on','lw1163on','rn1165on','mn1167on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));tnTab1169();const tb=$('#dTabs').querySelector('[data-r="tn1169"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=tnState1169(),a=typeof ACH_BY!=='undefined'&&ACH_BY.bt5,M=BTK1168.length;
  const now1=!s.regOk?'🌍 이 지역엔 털어 볼 나무가 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 곤충들도 잎 뒤에서 자요. 낮에 흰 우산이 놓인 나무를 찾아봐요.'
    :s.undone?'🌳 근처 작은 나무 잎이 바스락거려요! 가까이 가서 가지를 살살 털어 봐요.'
    :s.place?'🌳 낮에 숲·물가 풀밭을 걸으면 흰 우산이 놓인 작은 나무가 보이곤 해요.':'🌳 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="tnIntro1169">🌳 나뭇가지 털기 노트 · ${s.kinds}/${M} · 턴 나무 ${s.N}그루 · 오늘 ${Math.min(s.today,BT_GOAL1168)}/${BT_GOAL1168}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 ${BT_GOAL1168}그루를 털면 🪙${BT_RW1168} ✨1.`}</small>
  <div class="tnBar1169"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="tnMs1169"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 나뭇가지 털기 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-tn1169go="1">🌳 털어 볼 나무 찾기</button>':''}</div>
  <div class="tnSafe1169">🔎 가장 자주 만난 곤충: ${s.top?`${s.top.K.nm}(${s.top.c}번)`:'아직 없어요'} · 흔든 수 ${s.sh}번 · 세게 흔든 수 ${s.rough}번 · 날아간 곤충 ${s.fly}마리. 카드를 누르면 다시 털어 볼 수 있어요.</div></div>`;
  h+=`<div class="tnG1169">${s.L.map(tnCard1169).join('')}</div>`;
  if(TN1169.big!=null&&s.L[TN1169.big])h+=tnBig1169(s.L[TN1169.big]);
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 나뭇가지 털기 ${s.kinds}/${M} · 턴 나무 ${s.N}그루`;
  if(tnP1169()){TN1169.sayK='';tnDraw1169(true);tnStart1169();}
  TN1169.opened++;}catch(e){tnErr1169(e);}}
{const _rd1169=renderDex;renderDex=function(){document.body.classList.toggle('tn1169on',dexReg==='tn1169');if(dexReg!=='tn1169')tnStop1169();
  if(dexReg==='tn1169'){renderTn1169(_rd1169);return;}
  _rd1169.apply(this,arguments);try{tnTab1169();}catch(e){tnErr1169(e);}};}
/* 다시 털어 보기 입력: 가지를 잡고 좌우로 흔들기(손가락·마우스), 힌트 뒤 '🫳 톡' 단추 */
{const G=$('#dGrid');
  const svOf=()=>{const b=tnBigEl1169();return b&&b.querySelector('.tnPl1169 .sv svg');};
  const pt=(e,sv)=>{const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*BT_W1168,y:(e.clientY-r.top)/r.height*BT_H1168};};
  G.addEventListener('pointerdown',e=>{try{if(dexReg!=='tn1169'||!e.target.closest)return;const sv=e.target.closest('.tnBig1169.ok .tnPl1169 .sv svg');if(!sv)return;const p=tnP1169();if(!p||p.found)return;
    e.preventDefault();if(p.g&&TN1169.pid!==e.pointerId)return;const q=pt(e,sv);if(!q)return;TN1169.n.down++;const r=btDown1168(p,q.x,q.y,e.timeStamp);
    if(p.g){TN1169.pid=e.pointerId;try{sv.setPointerCapture(e.pointerId);}catch(x){}}tnDraw1169(true);return r;}catch(x){tnErr1169(x);}});
  G.addEventListener('pointermove',e=>{try{if(dexReg!=='tn1169')return;const p=tnP1169();if(!p||!p.g||e.pointerId!==TN1169.pid)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){btUp1168(p,e.timeStamp);TN1169.pid=null;return;}
    const sv=svOf();if(!sv)return;e.preventDefault();const q=pt(e,sv);if(!q)return;TN1169.n.move++;btMove1168(p,q.x,q.y,e.timeStamp);}catch(x){tnErr1169(x);}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])G.addEventListener(k,e=>{try{if(dexReg!=='tn1169')return;const p=tnP1169();if(p&&p.g&&e.pointerId===TN1169.pid){TN1169.n.up++;btUp1168(p,e.timeStamp);TN1169.pid=null;}}catch(x){tnErr1169(x);}});
  G.addEventListener('contextmenu',e=>{try{if(dexReg==='tn1169'&&e.target.closest&&e.target.closest('.tnBig1169 .sv'))e.preventDefault();}catch(x){}});}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='tn1169')return;const t=e.target;try{
  const g=t.closest('button[data-tn1169go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}TN1169.n.go++;tnStop1169();closeDex();goGo1300('bt1168');return;}
  const a=t.closest('button[data-tna1169]');if(a){e.stopPropagation();try{sfx('tap');}catch(_){}tnAgain1169();return;}
  const x=t.closest('button[data-tnx1169]');if(x){e.stopPropagation();TN1169.big=null;TN1169.n.close++;tnStop1169();renderDex();return;}
  const c=t.closest('button[data-tn1169]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.tn1169;
    if(TN1169.big===k)TN1169.big=null;else{TN1169.big=k;const K=BTK1168[k];if(K&&btKnown1168(K.id))tnNew1169(K);}
    renderDex();
    const sc=()=>{try{npScroll1167(document.querySelector('.tnBig1169'),'.tnPl1169','.tnCap1169');}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){tnErr1169(err);}});
function openTn1169(){try{bagP.classList.remove('open');}catch(e){}TN1169.big=null;TN1169.n.open++;dexReg='tn1169';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 타이머도 멈춰요 */
{const _cd1169=closeDex;closeDex=function(){tnStop1169();return _cd1169.apply(this,arguments);};}
/* 길잡이 */
{const _gg1169=goGo1300;goGo1300=function(go){if(go==='dex:tn1169'){$('#quest').classList.remove('on');G1300.go++;openTn1169();return;}return _gg1169.apply(this,arguments);};}
{const _g1169=goals1300;goals1300=function(){const G=_g1169.apply(this,arguments);try{const s=tnState1169();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='tnbook1169')){const it={k:'tnbook1169',t:`📖 나뭇가지 털기 노트 ${s.kinds}/${BTK1168.length}`,sub:'만난 곤충을 보고, 다시 가지를 털어 볼 수 있어요',r:s.kinds/BTK1168.length,rw:'',btn:'노트',go:'dex:tn1169'};
    let j=-1;for(const k of ['bt1168','mnbook1167','zm1166','rnbook1165','rs1164','lwbook1163','ld1162','drbook1161','dr1160','slbook1159','sl1158','jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){tnErr1169(e);}return G;};}
/* 점검용: 다시 털어 보기 그림 좌표(x,y)의 화면 좌표 + 한 칸 크기 */
function tnScrP1169(x,y){const b=tnBigEl1169();if(!b)return null;const sv=b.querySelector('.tnPl1169 .sv svg');if(!sv)return null;const R=sv.getBoundingClientRect();
  return [R.left+x/BT_W1168*R.width,R.top+y/BT_H1168*R.height,R.width/BT_W1168];}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{TN1169:{get:()=>TN1169,configurable:true},tnState1169:{value:tnState1169,configurable:true},
  openTn1169:{value:openTn1169,configurable:true},tnAgain1169:{value:tnAgain1169,configurable:true},tnTick1169:{value:tnTick1169,configurable:true},tnCardSvg1169:{value:tnCardSvg1169,configurable:true},
  tnP1169:{value:()=>tnP1169(),configurable:true},tnScrP1169:{value:tnScrP1169,configurable:true},
  goals1169:{value:()=>goals1300(),configurable:true},goGo1169:{value:g=>goGo1300(g),configurable:true},closeDex1169:{value:()=>closeDex(),configurable:true}});}catch(e){}}

/* 그림 속 움직임(손 안내·톡 단추·다리 꼼지락 등)은 v1.168 창의 규칙을 그대로 복사해 노트 안 그림에도 써요 */
{let css='';try{const src=(document.getElementById('bt1168s')||{}).textContent||'';for(const ln of src.split('\n'))if(/^#bt1168p (svg|\.bt)/.test(ln))css+=ln.replace(/#bt1168p /g,'.tnPl1169 ')+'\n';}catch(e){tnErr1169(e);}
  document.head.insertAdjacentHTML('beforeend',`<style id="tn1169c">${css}</style>`);}
document.head.insertAdjacentHTML('beforeend',`<style id="tn1169s">
#dTabs button.tnT1169{background:linear-gradient(135deg,#3e6a2c,#8a6a3a);color:#fff}#dTabs button.tnT1169.on{outline:3px solid #ffe9a0}
body.tn1169on .dfl,body.tn1169on .fl120,body.tn1169on .sl126{display:none!important}
body .tnIntro1169{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#2c5a24,#6a5a2a)!important;grid-column:1/-1}
body .tnIntro1169 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .tnIntro1169 .tnBar1169{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .tnIntro1169 .tnBar1169 i{display:block;height:100%;background:linear-gradient(90deg,#c8f08a,#6ac04a);border-radius:99px}
body .tnIntro1169 .tnMs1169{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .tnIntro1169 .tnMs1169 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .tnIntro1169 .tnMs1169 span.ok{background:#f0ffd8;color:#2a4a10}body .tnIntro1169 .tnMs1169 span b{display:block;font-size:12px;opacity:.9}
body .tnIntro1169 .tnMs1169 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .tnIntro1169 .tnSafe1169{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.2);border-radius:var(--r-sm,12px);padding:4px 8px}
.tnG1169{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.tnC1169{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#f0f8e8,#d4e6c4);color:#24401a;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.tnC1169>svg{width:100%;max-width:120px;height:auto;aspect-ratio:64/50;border-radius:12px}
.tnC1169 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#3a5a2a;text-align:center}
.tnC1169.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e8c23a}
.tnC1169.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.tnC1169.no small{color:#c8d2d6}
.tnBig1169{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#f0f8e8,#cde0bc);color:#24401a;margin-top:8px}
.tnBig1169.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.tnBig1169.no>svg{flex:0 0 30%;max-width:160px;width:100%;height:auto;aspect-ratio:64/50}
.tnBig1169 .tnPl1169{flex:0 0 48%;max-width:340px;width:100%;display:flex;flex-direction:column}
.tnBig1169 .sv{border-radius:12px;overflow:hidden;touch-action:none;cursor:grab;background:#22362a;box-shadow:0 0 0 3px #7cc45a;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.tnBig1169.got .sv{box-shadow:0 0 0 3px #9ee07a}
.tnBig1169.ok{align-items:flex-start}
.tnBig1169,.tnBig1169 *{overflow-anchor:none}
.tnBig1169 .sv svg{display:block;width:100%;height:auto;touch-action:none}
.tnBig1169 .pg{position:relative;width:100%;height:6px;border-radius:4px;background:rgba(0,0,0,.15);margin-top:5px;overflow:hidden}.tnBig1169 .pg i{display:block;height:100%;width:0;background:#e0b030;border-radius:4px;transition:width .2s}
.tnBig1169.got .pg i{background:#6ac04a}
.tnBig1169>div:last-child{flex:1 1 auto;min-width:0}
.tnBig1169 b{font:17px/1.3 'Jua',sans-serif}.tnBig1169 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.tnBig1169 p{margin:6px 0;font:14px/1.5 'Gowun Dodum',sans-serif}
.tnBig1169 .tnCap1169{margin:0 0 8px;background:rgba(255,255,255,.75);border-radius:10px;padding:4px 8px;font:13.5px/1.4 'Gowun Dodum',sans-serif;min-height:4.2em;box-sizing:border-box}
.tnBig1169.got .tnCap1169{background:#eaffd8;font-family:'Jua',sans-serif}
.tnBig1169 .tnBtns1169{display:flex;gap:8px;flex-wrap:wrap}
.tnBig1169 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#24401a;color:#fff;font:15px 'Jua',sans-serif}
.tnBig1169 button[data-tna1169]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
@media (max-height:500px){
body .tnIntro1169{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .tnIntro1169::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-tnIntro) .tnIntro1169 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-tnIntro) .tnIntro1169 .tnSafe1169{display:none}
body:not(.ibo-tnIntro) .tnIntro1169 .tnBar1169{display:none}
body.ibo-tnIntro .tnIntro1169::after{content:'▴'}
.tnG1169{grid-template-columns:repeat(5,minmax(0,1fr))}.tnC1169{padding:6px 3px 8px;font-size:13px}.tnC1169>svg{max-width:76px}.tnC1169 small{font-size:11px}
.tnBig1169 .tnPl1169{max-width:300px}.tnBig1169 p{font-size:13px;margin:4px 0}
}
@media (max-width:520px){.tnBig1169.ok>div:last-child{display:flex;flex-direction:column}.tnBig1169.ok .tnCap1169{order:-1;margin:0 0 6px}.tnG1169{grid-template-columns:repeat(2,minmax(0,1fr))}.tnBig1169{flex-direction:column;align-items:stretch}.tnBig1169 .tnPl1169{max-width:none;flex:0 0 auto}.tnBig1169.no>svg{width:auto;height:120px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.tnIntro1169'))return;document.body.classList.toggle('ibo-tnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
