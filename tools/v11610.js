/* ================= v1.161 손끝 잠자리 노트 (🌀 잠자리 손끝 앉히기 이어서, C4) =================
   - v1.160에서 풀대 끝 잠자리 눈앞에서 손가락을 빙글빙글 돌려 손끝에 앉혔지만, 앉힌 잠자리는 알림과 업적 숫자로만 잠깐 보였어요.
     어떤 잠자리를 몇 번 앉혔는지, 아직 못 만난 잠자리는 무엇인지, 다시 돌려 볼 곳이 없었어요(달팽이 길 노트 v1.159와 같은 문제).
   - 도감 맨 끝에 '🌀 손끝' 탭(잠자리를 한 번이라도 손끝에 앉힌 뒤 나타나요. 알 낳기 노트 '🪷 잠자리' 탭과는 다른 탭이에요):
     5칸(고추잠자리·밀잠자리·된장잠자리·실잠자리 + 왕잠자리).
     · 앉힌 잠자리: 풀대 끝 잠자리 그림 + 이름 + 크기 + 앉힌 수
     · 아직 못 만난 칸: 어두운 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 손끝 잠자리 노트 n/5 막대, 앉힌 잠자리 n마리, 오늘 n/2, 지금 상태(근처 잠자리 / 밤 / 숲 없는 지역 / 낮 풀밭 걷기),
       근처에 아직 안 앉힌 잠자리가 있으면 '🌀 풀 끝 잠자리 찾기' 버튼, 잠자리 친구 업적 칸, 가장 자주 앉힌 잠자리·놀라서 날아간 수 한 줄.
   - 카드를 누르면 크게 보기(이름·크기·앉힌 수·처음 본 날·이야기). 앉힌 잠자리면 '🌀 다시 빙글빙글' 놀이:
     v1.160과 같은 그림·같은 규칙(머리 둘레 3바퀴, 너무 가까이·너무 빨리면 놀람, 반대로 돌리면 줄어듦, 두 번 놀라거나 6초 멈추면 점선 힌트).
     손끝에 앉으면 '다시 빙글빙글'.
   - 길잡이 '📖 손끝 잠자리 노트 n/5'(1가지 이상 앉히고 다 앉히기 전).
   - 저장: 형식 v13 그대로. v1.160의 save.trk.dr1160 {k:처음 본 날, c:앉힌 수, N, w}을 읽기만 해요. 탭을 열거나 다시 돌려도 저장 안 해요.
*/
const DN1161={opened:0,big:null,force:false,err:null,tm:0,seq:Math.floor(Math.random()*400),p:null,hintMs:6000,sayK:'',
  n:{go:0,open:0,down:0,move:0,turn:0,close:0,fast:0,rev:0,find:0,again:0,hint:0,tick:0}};
const DNH1161={redfly:'가장 흔해요 · 새빨간 몸',mil:'하늘빛 가루를 뿌린 듯한 배',doen:'누런 된장 빛깔 몸',
  sil:'실처럼 가는 몸 · 날개를 등 위로 접어요',king:'아주 가끔 · 아주 큰 몸, 초록 가슴'};
const DNX1161={redfly:'잠자리는 앞뒤 날개 네 장을 따로따로 움직여서 공중에 멈춰 있거나 뒤로도 날 수 있어요.',
  mil:'암컷은 누런빛이라 수컷과 색이 달라요. 물 위를 톡톡 치며 알을 낳아요.',
  doen:'한 해에 몇 번이나 알을 낳고 자라서, 여름 끝 무렵엔 하늘을 가득 메울 만큼 많아져요.',
  sil:'눈 사이가 멀어서 머리가 망치처럼 보여요. 아주 가볍게 팔랑팔랑 날아요.',
  king:'눈이 아주 커서 머리 대부분이 눈이에요. 날면서 작은 벌레를 잡아먹어요.'};
const DN_TURNS1161=3;
function dnErr1161(e){if(!DN1161.err){DN1161.err=String(e&&e.stack||e);console.warn('dn1161',e);}}
function dnRegOk1161(){try{return csRegOk1126();}catch(e){return false;}}
function dnMs1161(){return performance.now();}
/* 읽기만 */
function dnState1161(){const r=drRec1160()||{};const L=DRK1160.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of DR1160.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=drPlaceOk1160();}catch(e){}
  let top=null;for(const x of L)if(x.known&&x.c>0&&(!top||x.c>top.c))top=x;
  return{L,kinds:L.filter(x=>x.known).length,N:drN1160(),w:+r.w||0,today:drToday1160(),bonus:drBonusToday1160(),near,undone,place,regOk:dnRegOk1161(),night:!!isNight,all:L.every(x=>x.known),top};}
function dnShow1161(){try{return DN1161.force||drKinds1160()>0;}catch(e){return false;}}
function dnTab1161(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="dr1161"]')||!dnShow1161())return;const s=dnState1161();
  tb.insertAdjacentHTML('beforeend',`<button data-r="dr1161" class="dnT1161${dexReg==='dr1161'?' on':''}">🌀 손끝<small>${s.kinds}/${DRK1160.length}</small></button>`);}
/* ---------- 카드 그림(64×50): 풀대 끝에 앉은 잠자리 ---------- */
function dnDarkK1161(K){const D='#3c4244';return Object.assign({},K,{body:D,thx:D,eye:D});}
function dnCardSvg1161(K,known){const bg=known?'#bfe2f2':'#2a2e30',gr=known?'#7ab05a':'#33383a',rd=known?'#8a9a4a':'#454a4c';
  let s=`<rect x="0" y="0" width="64" height="50" rx="8" fill="${bg}"/>`;
  if(known)s+=`<ellipse cx="14" cy="9" rx="9" ry="3" fill="#fff" opacity=".7"/>`;
  s+=`<path d="M0 44 Q16 39 32 43 T64 41 L64 50 L0 50Z" fill="${gr}"/>`;
  s+=`<path d="M32 51 Q31 44 32 36" stroke="${rd}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  {let f=drFlySvg1160(known?K:dnDarkK1161(K),{dark:!known});if(!known)f=f.replace(/#eef6ff/g,'#555b5e').replace(/#c8d8e8|#d8e4f0/g,'#484e50');
    s+=`<g transform="translate(32 ${K.thin?23:24}) scale(${K.rare?.29:K.thin?.34:.28})">${f}</g>`;}
  if(!known)s+=`<text x="54" y="18" text-anchor="middle" font-size="15" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
  return `<svg class="dnS1161" viewBox="0 0 64 50" aria-hidden="true">${s}</svg>`;}
function dnCard1161(x){const K=x.K;
  if(x.known)return `<button class="dnC1161 ok${K.rare?' em':''}" data-dn1161="${x.i}">${dnCardSvg1161(K,true)}<b>${K.nm}</b><small>📏 ${K.len||''} · ${x.c?`${x.c}번 앉혔어요`:'만났어요'}</small></button>`;
  return `<button class="dnC1161 no" data-dn1161="${x.i}">${dnCardSvg1161(K,false)}<b>❓ 아직 못 만난 잠자리</b><small>${DNH1161[K.id]||''}</small></button>`;}
function dnFmtD1161(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
/* ---------- 다시 빙글빙글(그림 300×170, v1.160 그림·규칙을 그대로 써요. 저장 안 함) ---------- */
function dnNew1161(K){DN1161.seq++;const p={id:9001+DN1161.seq,K,st:'look',t0:dnMs1161(),acc:0,best:0,lastProg:dnMs1161(),drag:false,pid:-1,la:null,lx:0,ly:0,smp:[],ang:-Math.PI/2,
  close:0,fast:0,scare:0,scareNow:0,revAcc:0,tw:false,twAt:0,say:null,found:false,flyT:-1e9,_dk:null};DN1161.p=p;return p;}
function dnBigK1161(){return DN1161.big!=null&&DRK1160[DN1161.big]&&drKnown1160(DRK1160[DN1161.big].id)?DRK1160[DN1161.big]:null;}
function dnP1161(){const K=dnBigK1161(),p=DN1161.p;return K&&p&&p.K===K?p:null;}
function dnBigEl1161(){return document.querySelector('.dnBig1161.ok');}
function dnCap1161(p){if(!p)return '';if(p.found)return `🎉 ${p.K.nm}가 다시 손끝에 앉았어요! 어질어질해서 손가락을 풀대인 줄 알았나 봐요.`;const [b,s]=drMsg1160(p);return `${b} · ${s}`;}
function dnDraw1161(force){try{const b=dnBigEl1161(),p=dnP1161();if(!b||!p)return;
  const V=b.querySelector('.sv'),sv=V&&V.querySelector('svg');
  if(sv){sv.classList.toggle('ok',!!p.found);sv.classList.toggle('tw',!!p.tw&&!p.found);}
  const fl=V&&V.querySelector('.drFl');if(fl){const want=p.found?'1':'0';if(fl.dataset.f!==want){fl.dataset.f=want;
    fl.innerHTML=p.found?`<text x="${DR_HX1160}" y="22" text-anchor="middle" font-size="16" font-family="Jua,system-ui,sans-serif" fill="#fffbe8" stroke="#1a2a10" stroke-width="3.2" paint-order="stroke">${p.K.nm}</text>`:'';}}
  drDraw1160(p,b,!!force);
  const C=b.querySelector('.dnCap1161'),t=dnCap1161(p);if(C&&C.textContent!==t)C.textContent=t;b.classList.toggle('got',!!p.found);
  const A=b.querySelector('[data-dna1161]');if(A){const at=p.found?'🔁 다시 빙글빙글':'🌀 처음부터 다시';if(A.textContent!==at)A.textContent=at;}}catch(e){dnErr1161(e);}}
function dnDown1161(x,y,t){try{const p=dnP1161();if(!p||p.found)return null;DN1161.n.down++;p.drag=true;p.lx=x;p.ly=y;p.la=null;p.smp=[];p.say=null;const r=dnStep1161(p,x,y,t);dnDraw1161(true);return r||'start';}catch(e){dnErr1161(e);return null;}}
function dnMove1161(x,y,t){try{const p=dnP1161();if(!p||!p.drag||p.found)return null;DN1161.n.move++;const dx=x-p.lx,dy=y-p.ly,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/6));let r=null;
  for(let k=1;k<=n;k++){r=dnStep1161(p,p.lx+dx*k/n,p.ly+dy*k/n,t);if(!p.drag||p.found)break;}p.lx=x;p.ly=y;return r;}catch(e){dnErr1161(e);return null;}}
function dnUp1161(){const p=dnP1161();if(p&&p.drag){p.drag=false;p.la=null;p.smp=[];dnDraw1161(true);}}
function dnScare1161(p,why,ms){const lose=why==='close'?Math.PI*2:Math.PI;p.acc=Math.sign(p.acc)*Math.max(0,Math.abs(p.acc)-lose);p.best=Math.abs(p.acc);
  p.scare++;p.scareNow++;p[why]++;DN1161.n[why]++;p.flyT=dnMs1161();p.drag=false;p.la=null;p.smp=[];p.say={m:why,until:(ms||dnMs1161())+2000};try{sfx('miss');}catch(e){}
  if(p.scareNow>=2&&!p.tw)dnHint1161(p);dnDraw1161(true);return why;}
/* v1.160 drStep1160과 같은 규칙(놀람·바퀴 수는 이 놀이 안에서만) */
function dnStep1161(p,x,y,t){const q=drPolar1160(x,y),ms=t>0?t:dnMs1161();p.ang=q.a;
  if(q.r<DR_RIN1160)return dnScare1161(p,'close',ms);
  if(q.r>DR_ROUT1160){p.la=null;p.smp=[];if(!(p.say&&ms<p.say.until))p.say={m:'far',until:ms+1500};return 'far';}
  if(p.la==null){p.la=q.a;p.smp=[[ms,p.acc]];return 'in';}
  let d=q.a-p.la;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;p.la=q.a;if(Math.abs(d)>1.3)return 'jump';
  const before=Math.abs(p.acc);p.acc+=d;
  if(Math.abs(p.acc)<before-1e-6){p.revAcc+=before-Math.abs(p.acc);if(p.revAcc>0.9){p.revAcc=0;DN1161.n.rev++;p.say={m:'rev',until:ms+1800};}}else if(Math.abs(p.acc)>before)p.revAcc=Math.max(0,p.revAcc-Math.abs(d)*0.5);
  p.smp.push([ms,p.acc]);while(p.smp.length>2&&ms-p.smp[0][0]>400)p.smp.shift();
  const span=ms-p.smp[0][0];if(span>=150){const rps=Math.abs(p.acc-p.smp[0][1])/(Math.PI*2)/(span/1000);if(rps>DR1160.fastRps)return dnScare1161(p,'fast',ms);}
  if(Math.abs(p.acc)>p.best+0.2){p.best=Math.abs(p.acc);p.lastProg=dnMs1161();DN1161.n.turn++;if(p.tw&&drTurns1160(p)>(p.twAt||0)+0.8)p.tw=false;}
  if(drTurns1160(p)>=DN_TURNS1161)dnFind1161(p);return 'ok';}
function dnHint1161(p){if(!p||p.found)return false;p.tw=true;p.twAt=drTurns1160(p);DN1161.n.hint++;dnDraw1161(true);return true;}
function dnFind1161(p){if(!p||p.found)return null;p.found=true;p.drag=false;p.st='ok';p.say=null;p.tw=false;DN1161.n.find++;try{sfx(p.K.rare?'rare':'ok');}catch(e){}dnDraw1161(true);return p.K;}
function dnPlayHtml1161(p){return `<div class="dnPl1161"><div class="sv">${drSvg1160(p)}</div><div class="pg"><i></i><s></s><s></s></div></div>`;}
function dnAgain1161(){const K=dnBigK1161();if(!K)return false;DN1161.n.again++;const p=dnNew1161(K);const b=dnBigEl1161(),pl=b&&b.querySelector('.dnPl1161');
  if(pl)pl.outerHTML=dnPlayHtml1161(p);dnDraw1161(true);dnStart1161();return true;}
function dnTick1161(){try{const b=dnBigEl1161();if(!b||!b.isConnected||dexReg!=='dr1161'||!$('#dex.on')){dnStop1161();return;}
  const p=dnP1161();if(!p)return;const t=dnMs1161();DN1161.n.tick++;
  if(!p.found&&!p.tw&&!p.drag&&t-p.lastProg>DN1161.hintMs)dnHint1161(p);
  drDraw1160(p,b,false);
  const k=dnCap1161(p);if(k!==DN1161.sayK){DN1161.sayK=k;dnDraw1161(false);}}catch(e){dnErr1161(e);dnStop1161();}}
function dnStart1161(){if(DN1161.tm)return;DN1161.tm=setInterval(dnTick1161,60);}
function dnStop1161(){if(DN1161.tm){clearInterval(DN1161.tm);DN1161.tm=0;}const p=DN1161.p;if(p){p.drag=false;p.la=null;}}
function dnBig1161(x){const K=x.K;
  const sub=x.known?[`📏 ${K.len||''}`,x.c?`${x.c}번 앉혔어요`:'',x.f?`처음 본 날 ${dnFmtD1161(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${DNH1161[K.id]||''}`;
  if(!x.known)return `<div class="dnBig1161 no" data-dnbig="${x.i}">${dnCardSvg1161(K,false)}<div><b>❓ 아직 못 만난 잠자리<small>${sub}</small></b>
    <p>${K.rare?'풀 끝 잠자리를 자꾸 손끝에 앉히다 보면, 아주 가끔 커다란 왕잠자리가 풀대에 쉬러 와요.':`낮에 숲·물가 풀밭을 걸으며 키 큰 풀대 끝을 살펴봐요. 가까이 가서 '손가락 빙글빙글 돌려 보기'를 누르고 잠자리 눈앞에서 3바퀴 돌려 봐요.`}</p>
    <div class="dnBtns1161"><button data-dnx1161="1">닫기</button></div></div></div>`;
  const p=dnP1161()||dnNew1161(K);
  return `<div class="dnBig1161 ok${p.found?' got':''}" data-dnbig="${x.i}">${dnPlayHtml1161(p)}<div><b>🌀 ${K.nm}<small>${sub}</small></b>
    <p>${K.fact} ${DNX1161[K.id]||''}</p><div class="dnCap1161">${dnCap1161(p)}</div>
    <div class="dnBtns1161"><button data-dna1161="1">${p.found?'🔁 다시 빙글빙글':'🌀 처음부터 다시'}</button><button data-dnx1161="1">닫기</button></div></div></div>`;}
function renderDn1161(base){try{
  dnStop1161();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('dr1161on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on','df1145on','db1147on','bw1149on','fg1151on','cp1153on','sa1155on','jg1157on','sl1159on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));dnTab1161();const tb=$('#dTabs').querySelector('[data-r="dr1161"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=dnState1161(),a=typeof ACH_BY!=='undefined'&&ACH_BY.dr5,M=DRK1160.length;
  const now1=!s.regOk?'🌍 이 지역엔 풀 끝 잠자리가 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 잠자리도 풀숲에서 쉬고 있어요. 낮에 풀밭을 찾아봐요.'
    :s.undone?'🌀 지금 근처 풀 끝에 잠자리가 앉아 있어요! 살금살금 가서 빙글빙글 돌려 봐요.'
    :s.place?'🌾 낮에 숲·물가 풀밭을 걸으면 키 큰 풀대 끝에 잠자리가 앉아 있어요.':'🌾 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="dnIntro1161">🌀 손끝 잠자리 노트 · ${s.kinds}/${M} · 앉힌 잠자리 ${s.N}마리 · 오늘 ${Math.min(s.today,DR_GOAL1160)}/${DR_GOAL1160}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 잠자리 ${DR_GOAL1160}마리를 손끝에 앉히면 🪙${DR_RW1160} ✨1.`}</small>
  <div class="dnBar1161"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="dnMs1161"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 잠자리 친구<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-dn1161go="1">🌀 풀 끝 잠자리 찾기</button>':''}</div>
  <div class="dnSafe1161">🔎 가장 자주 앉힌 잠자리: ${s.top?`${s.top.K.nm}(${s.top.c}번)`:'아직 없어요'} · 놀라서 날아간 수 ${s.w}번. 카드를 누르면 다시 빙글빙글 돌려 볼 수 있어요.</div></div>`;
  h+=`<div class="dnG1161">${s.L.map(dnCard1161).join('')}</div>`;
  if(DN1161.big!=null&&s.L[DN1161.big])h+=dnBig1161(s.L[DN1161.big]);
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 손끝 잠자리 ${s.kinds}/${M} · 앉힌 잠자리 ${s.N}마리`;
  if(dnP1161()){dnDraw1161(true);dnStart1161();}
  DN1161.opened++;}catch(e){dnErr1161(e);}}
{const _rd1161=renderDex;renderDex=function(){document.body.classList.toggle('dr1161on',dexReg==='dr1161');if(dexReg!=='dr1161')dnStop1161();
  if(dexReg==='dr1161'){renderDn1161(_rd1161);return;}
  _rd1161.apply(this,arguments);try{dnTab1161();}catch(e){dnErr1161(e);}};}
/* 다시 빙글빙글 입력: 그림 안에서 손가락을 돌려요 */
{const G=$('#dGrid');
  const pt=(e,sv)=>{const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*DR_W1160,y:(e.clientY-r.top)/r.height*DR_H1160};};
  const svOf=()=>{const b=dnBigEl1161();return b&&b.querySelector('.sv svg');};
  G.addEventListener('pointerdown',e=>{try{if(dexReg!=='dr1161'||!e.target.closest)return;const sv=e.target.closest('.dnBig1161.ok .sv svg');if(!sv)return;const p=dnP1161();if(!p||p.found)return;
    e.preventDefault();const q=pt(e,sv);if(!q)return;p.pid=e.pointerId;try{sv.setPointerCapture(e.pointerId);}catch(x){}dnDown1161(q.x,q.y,e.timeStamp);}catch(x){dnErr1161(x);}});
  G.addEventListener('pointermove',e=>{try{if(dexReg!=='dr1161')return;const p=dnP1161();if(!p||!p.drag||e.pointerId!==p.pid)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){dnUp1161();return;}
    const sv=svOf();if(!sv)return;e.preventDefault();const list=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const ce of (list.length?list:[e])){const q=pt(ce,sv);if(q)dnMove1161(q.x,q.y,ce.timeStamp);if(!p.drag)break;}}catch(x){dnErr1161(x);}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])G.addEventListener(k,e=>{if(dexReg!=='dr1161')return;const p=dnP1161();if(p&&e.pointerId===p.pid)dnUp1161();});}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='dr1161')return;const t=e.target;try{
  const g=t.closest('button[data-dn1161go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}DN1161.n.go++;dnStop1161();closeDex();goGo1300('dr1160');return;}
  const a=t.closest('button[data-dna1161]');if(a){e.stopPropagation();try{sfx('tap');}catch(_){}dnAgain1161();return;}
  const x=t.closest('button[data-dnx1161]');if(x){e.stopPropagation();DN1161.big=null;dnStop1161();renderDex();return;}
  const c=t.closest('button[data-dn1161]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.dn1161;
    if(DN1161.big===k)DN1161.big=null;else{DN1161.big=k;const K=DRK1160[k];if(K&&drKnown1160(K.id))dnNew1161(K);}
    renderDex();
    const sc=()=>{try{const b=document.querySelector('.dnBig1161');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){dnErr1161(err);}});
function openDn1161(){try{bagP.classList.remove('open');}catch(e){}DN1161.big=null;DN1161.n.open++;dexReg='dr1161';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 타이머도 멈춰요 */
{const _cd1161=closeDex;closeDex=function(){dnStop1161();return _cd1161.apply(this,arguments);};}
/* 길잡이 */
{const _gg1161=goGo1300;goGo1300=function(go){if(go==='dex:dr1161'){$('#quest').classList.remove('on');G1300.go++;openDn1161();return;}return _gg1161.apply(this,arguments);};}
{const _g1161=goals1300;goals1300=function(){const G=_g1161.apply(this,arguments);try{const s=dnState1161();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='drbook1161')){const it={k:'drbook1161',t:`📖 손끝 잠자리 노트 ${s.kinds}/${DRK1160.length}`,sub:'앉힌 잠자리와 크기를 보고, 다시 빙글빙글 돌려 볼 수 있어요',r:s.kinds/DRK1160.length,rw:'',btn:'노트',go:'dex:dr1161'};
    let j=-1;for(const k of ['dr1160','slbook1159','sl1158','jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){dnErr1161(e);}return G;};}
/* 점검용: 다시 빙글빙글 그림 속 머리 둘레 동그라미의 화면 좌표 */
function dnScrRing1161(r,turns,n,a0,dir){const b=dnBigEl1161();if(!b)return null;const sv=b.querySelector('.sv svg');if(!sv)return null;const R=sv.getBoundingClientRect(),out=[],N=Math.ceil((turns||1)*(n||36));
  for(let i=0;i<=N;i++){const a=(a0||0)+(dir||1)*i/(n||36)*Math.PI*2,x=DR_HX1160+Math.cos(a)*(r||DR_GR1160),y=DR_HY1160+Math.sin(a)*(r||DR_GR1160);out.push([R.left+x/DR_W1160*R.width,R.top+y/DR_H1160*R.height]);}return out;}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{DN1161:{get:()=>DN1161,configurable:true},dnState1161:{value:dnState1161,configurable:true},
  openDn1161:{value:openDn1161,configurable:true},dnDown1161:{value:dnDown1161,configurable:true},dnMove1161:{value:dnMove1161,configurable:true},dnUp1161:{value:dnUp1161,configurable:true},
  dnAgain1161:{value:dnAgain1161,configurable:true},dnTick1161:{value:dnTick1161,configurable:true},dnCardSvg1161:{value:dnCardSvg1161,configurable:true},dnP1161:{value:()=>dnP1161(),configurable:true},
  dnScrRing1161:{value:dnScrRing1161,configurable:true},goals1161:{value:()=>goals1300(),configurable:true},goGo1161:{value:g=>goGo1300(g),configurable:true},closeDex1161:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="dn1161s">
#dTabs button.dnT1161{background:linear-gradient(135deg,#d0503a,#5aa0d0);color:#fff}#dTabs button.dnT1161.on{outline:3px solid #ffe9a0}
body.dr1161on .dfl,body.dr1161on .fl120,body.dr1161on .sl126{display:none!important}
body .dnIntro1161{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#2e5a3a,#4a86b0)!important;grid-column:1/-1}
body .dnIntro1161 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .dnIntro1161 .dnBar1161{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .dnIntro1161 .dnBar1161 i{display:block;height:100%;background:linear-gradient(90deg,#ffb070,#ff7050);border-radius:99px}
body .dnIntro1161 .dnMs1161{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .dnIntro1161 .dnMs1161 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .dnIntro1161 .dnMs1161 span.ok{background:#f0ffd8;color:#2a4a10}body .dnIntro1161 .dnMs1161 span b{display:block;font-size:12px;opacity:.9}
body .dnIntro1161 .dnMs1161 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .dnIntro1161 .dnSafe1161{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.2);border-radius:var(--r-sm,12px);padding:4px 8px}
.dnG1161{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.dnC1161{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#f0f8f0,#d4e6d0);color:#2a3e20;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.dnC1161>svg{width:100%;max-width:120px;height:auto;aspect-ratio:64/50;border-radius:12px}
.dnC1161 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#3e5a2a;text-align:center}
.dnC1161.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e8c23a}
.dnC1161.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.dnC1161.no small{color:#c8d2d6}
.dnBig1161{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#f0f8f0,#cce0c8);color:#2a3e20;margin-top:8px}
.dnBig1161.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.dnBig1161.no>svg{flex:0 0 30%;max-width:160px;width:100%;height:auto;aspect-ratio:64/50}
.dnBig1161 .dnPl1161{flex:0 0 48%;max-width:340px;width:100%;display:flex;flex-direction:column}
.dnBig1161 .sv{border-radius:12px;overflow:hidden;touch-action:none;cursor:crosshair;background:#a8d8f0;box-shadow:0 0 0 3px #f0a060}
.dnBig1161.got .sv{box-shadow:0 0 0 3px #9ee07a}
.dnBig1161 .sv svg{display:block;width:100%;height:auto;touch-action:none}
.dnBig1161 .pg{position:relative;width:100%;height:6px;border-radius:4px;background:rgba(0,0,0,.15);margin-top:5px;overflow:hidden}.dnBig1161 .pg i{display:block;height:100%;width:0;background:#ff9a50;border-radius:4px;transition:width .15s}
.dnBig1161 .pg s{position:absolute;top:0;width:2px;height:100%;background:rgba(0,0,0,.3)}.dnBig1161 .pg s:nth-of-type(1){left:33.3%}.dnBig1161 .pg s:nth-of-type(2){left:66.6%}
.dnBig1161.got .pg i{background:#6ac04a}
.dnBig1161>div:last-child{flex:1 1 auto;min-width:0}
.dnBig1161 b{font:17px/1.3 'Jua',sans-serif}.dnBig1161 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.dnBig1161 p{margin:6px 0;font:14px/1.5 'Gowun Dodum',sans-serif}
.dnBig1161 .dnCap1161{margin:0 0 8px;background:rgba(255,255,255,.75);border-radius:10px;padding:4px 8px;font:13.5px/1.4 'Gowun Dodum',sans-serif;min-height:2.8em}
.dnBig1161.got .dnCap1161{background:#eaffd8;font-family:'Jua',sans-serif}
.dnBig1161 .dnBtns1161{display:flex;gap:8px;flex-wrap:wrap}
.dnBig1161 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#2e4a2a;color:#fff;font:15px 'Jua',sans-serif}
.dnBig1161 button[data-dna1161]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.dnPl1161 .drTr{fill:none}
.dnPl1161 .drRing{opacity:0;transition:opacity .4s}.dnPl1161 svg.tw .drRing{opacity:1}
.dnPl1161 .drRing circle{animation:dr1160r 1.2s linear infinite}
.dnPl1161 .drAr{transform-box:view-box;transform-origin:${DR_HX1160}px ${DR_HY1160}px;animation:dr1160a 2.4s linear infinite}
.dnPl1161 .drFly{transition:transform .5s ease-out}
.dnPl1161 svg.fly .drFly{animation:dr1160f .9s ease-out}
.dnPl1161 svg.dz .drSp{animation:dr1160z 1.1s linear infinite}
.dnPl1161 svg.ok .drSp{animation-duration:.6s}
.dnPl1161 .drWg{transform-box:view-box;transform-origin:0 18px}
.dnPl1161 svg.fly .drWg{animation:dr1160w .08s linear infinite}
.dnPl1161 .drFg{transform:translateX(170px);transition:transform .7s ease-out}
.dnPl1161 svg.ok .drFg{transform:translateX(0)}
.dnPl1161 .drRd{transform-box:view-box;transform-origin:150px 170px;transition:transform .7s ease-out}
.dnPl1161 svg.ok .drRd{transform:rotate(-24deg)}
.dnPl1161 svg.ok .drFly{transform:translate(28px,-4px)}
@media (max-height:500px){
body .dnIntro1161{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .dnIntro1161::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-dnIntro) .dnIntro1161 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-dnIntro) .dnIntro1161 .dnSafe1161{display:none}
body:not(.ibo-dnIntro) .dnIntro1161 .dnBar1161{display:none}
body.ibo-dnIntro .dnIntro1161::after{content:'▴'}
.dnG1161{grid-template-columns:repeat(5,minmax(0,1fr))}.dnC1161{padding:6px 3px 8px;font-size:13px}.dnC1161>svg{max-width:76px}.dnC1161 small{font-size:11px}
.dnBig1161 .dnPl1161{max-width:300px}.dnBig1161 p{font-size:13px;margin:4px 0}
}
@media (max-width:520px){.dnG1161{grid-template-columns:repeat(2,minmax(0,1fr))}.dnBig1161{flex-direction:column;align-items:stretch}.dnBig1161 .dnPl1161{max-width:none;flex:0 0 auto}.dnBig1161.no>svg{width:auto;height:120px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.dnIntro1161'))return;document.body.classList.toggle('ibo-dnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
