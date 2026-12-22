/* ================= v1.157 물속 숨바꼭질 노트 (🔍 물속 숨바꼭질 이어서, C4) =================
   - v1.156에서 고인 물웅덩이 속 물속 곤충을 움직임을 보고 찾게 했지만, 찾은 곤충은 알림과 업적 숫자로만 잠깐 보였어요.
     어떤 곤충을 몇 번 찾았는지, 아직 못 찾은 곤충은 무엇인지, 다시 찾아볼 곳이 없었어요(수액 나무 노트 v1.155와 같은 문제).
   - 도감 맨 끝에 '🔍 물속' 탭(물웅덩이에서 곤충을 한 번이라도 찾은 뒤 나타나요): 6칸(장구애비·게아재비·물자라·송장헤엄치개·물벌레 + 메추리장구애비).
     · 찾은 곤충: 물속 그림 + 이름 + 몸 크기 + 찾은 수
     · 아직 못 찾은 칸: 어두운 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 물속 숨바꼭질 노트 n/6 막대, 들여다본 웅덩이 n곳, 오늘 n/2, 지금 상태(근처 웅덩이 / 밤 / 숲 없는 지역 / 낮 숲 걷기),
       근처에 아직 안 본 물웅덩이가 있으면 '🔍 물웅덩이 찾기' 버튼, 물속 숨바꼭질 박사 업적 칸, 가장 자주 찾은 곤충·틀린 톡 수 한 줄.
   - 카드를 누르면 크게 보기(이름·크기·찾은 수·처음 본 날·이야기). 찾은 곤충이면 '🔍 다시 찾기' 놀이:
     물속 그림에 닮은 가짜(낙엽·가지·돌) 5개와 그 곤충 한 마리가 숨어 있고, 가끔 꼼지락하는 걸 톡 누르면 찾아요.
     가짜를 누르면 '그냥 낙엽이에요', 두 번 틀리거나 6초 동안 못 찾으면 노란 동그라미 힌트. 찾으면 '또 숨기'로 다른 자리에 다시 숨겨요.
     움직임은 실제 시간 JS 타이머(느린 화면에서도 똑같이).
   - 길잡이 '📖 물속 숨바꼭질 노트 n/6'(1가지 이상 찾고 다 찾기 전).
   - 저장: 형식 v13 그대로. v1.156의 save.trk.jg1156 {k:처음 본 날, c:찾은 수, N, w}을 읽기만 해요. 탭을 열거나 다시 찾아도 저장 안 해요.
*/
const JN1157={opened:0,big:null,force:false,err:null,tm:0,t0:0,lastFind:0,found:false,tw:false,wrong:0,wrongNow:0,shake:-1,shakeUntil:0,say:null,seq:0,slot:-1,lay:null,hintMs:6000,
  n:{go:0,open:0,tap:0,find:0,wrong:0,miss:0,again:0,hint:0,tick:0,cue:0}};
const JNH1157={jang:'낙엽처럼 납작한 몸 · 꽁무니에 긴 숨관',gea:'나뭇가지처럼 가늘고 긴 몸 · 긴 숨관',mulja:'돌멩이처럼 둥근 몸 · 등에 알이 있을 때도',
  song:'배를 위로 하고 누운 배 모양 몸 · 긴 노 다리',mulb:'작은 돌 같은 몸 · 등에 가는 가로줄',mech:'아주 가끔 · 장구애비보다 작고 둥글어요'};
const JNX1157={jang:'물 밑 낙엽 위에 가만히 엎드려 있으면 정말 낙엽 같아요. 날개가 있어서 밤에 다른 웅덩이로 날아가기도 해요.',
  gea:'숨관까지 합치면 몸보다 훨씬 길어요. 게아재비라는 이름은 앞다리가 게의 집게처럼 생겨서 붙었어요.',
  mulja:'수컷이 알을 업고 가끔 물 위로 올라와 알에 공기를 쐬어 줘요. 알이 다 깨면 등이 가벼워져요.',
  song:'물 위 가장자리에 매달려 쉬다가 떨어진 곤충을 잡아먹어요. 맨손으로 잡으면 따끔하게 찔릴 수 있어요.',
  mulb:'다른 물속 노린재와 달리 남을 찌르지 않고, 앞다리로 진흙 속 작은 먹이를 쓸어 먹어요.',
  mech:'몸이 메추리알처럼 둥글고 얼룩덜룩해서 이런 이름이 붙었어요. 물이 깨끗한 곳이라는 표시예요.'};
const JN_W1157=300,JN_H1157=170,JN_HIT1157=26;
/* 숨을 자리 6곳(3×2) */
const JNS1157=[];for(let r=0;r<2;r++)for(let c=0;c<3;c++)JNS1157.push([55+c*95,45+r*80]);
function jnErr1157(e){if(!JN1157.err){JN1157.err=String(e&&e.stack||e);console.warn('jn1157',e);}}
function jnRegOk1157(){try{return csRegOk1126();}catch(e){return false;}}
/* 읽기만 */
function jnState1157(){const r=jgRec1156()||{};const L=JGK1156.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of JG1156.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=jgPlaceOk1156();}catch(e){}
  let top=null;for(const x of L)if(x.known&&x.c>0&&(!top||x.c>top.c))top=x;
  return{L,kinds:L.filter(x=>x.known).length,N:jgN1156(),w:+r.w||0,today:jgToday1156(),bonus:jgBonusToday1156(),near,undone,place,regOk:jnRegOk1157(),night:!!isNight,all:L.every(x=>x.known),top};}
function jnShow1157(){try{return JN1157.force||jgKinds1156()>0;}catch(e){return false;}}
function jnTab1157(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="jg1157"]')||!jnShow1157())return;const s=jnState1157();
  tb.insertAdjacentHTML('beforeend',`<button data-r="jg1157" class="jnT1157${dexReg==='jg1157'?' on':''}">🔍 물속<small>${s.kinds}/${JGK1156.length}</small></button>`);}
/* ---------- 카드 그림(64×50): 물속 바닥 위 곤충(위에서 본 모습) ---------- */
function jnDarkBug1157(K){const D='#3c4244',k=Object.assign({},K,{body:D,edge:D,egg:D});return jgBugSvg1156(k).replace(/#7a3020/g,D);}
function jnCardSvg1157(K,known){const bg=known?'#4c5e3e':'#2a2e30',ln=known?'#5e7a58':'#33383a';
  let s=`<rect x="0" y="0" width="64" height="50" rx="8" fill="${bg}"/><ellipse cx="14" cy="38" rx="12" ry="6" fill="${ln}" opacity=".8"/><ellipse cx="52" cy="12" rx="11" ry="5" fill="${ln}" opacity=".8"/>`;
  if(known)s+=`<g transform="translate(52 40) rotate(40) scale(.42)">${jgDecSvg1156({t:'leaf',c:1,sc:1})}</g>`;
  s+=`<g transform="translate(30 22) scale(.6)">${known?jgBugSvg1156(K):jnDarkBug1157(K)}</g>`;
  if(known)s+=`<rect width="64" height="50" rx="8" fill="#7a9a7a" opacity=".18"/>`;
  else s+=`<text x="52" y="22" text-anchor="middle" font-size="15" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
  return `<svg class="jnS1157" viewBox="0 0 64 50" aria-hidden="true">${s}</svg>`;}
function jnCard1157(x){const K=x.K;
  if(x.known)return `<button class="jnC1157 ok${K.rare?' em':''}" data-jn1157="${x.i}">${jnCardSvg1157(K,true)}<b>${K.nm}</b><small>📏 ${K.len||''} · ${x.c?`${x.c}번 찾았어요`:'만났어요'}</small></button>`;
  return `<button class="jnC1157 no" data-jn1157="${x.i}">${jnCardSvg1157(K,false)}<b>❓ 아직 못 찾은 곤충</b><small>${JNH1157[K.id]||''}</small></button>`;}
function jnFmtD1157(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
/* ---------- 다시 찾기(300×170, 곤충 한 마리 + 닮은 가짜 5개) ---------- */
function jnLayout1157(K){const rnd=jgRnd1156(JN1157.seq*131+17),n=JNS1157.length;let bi=Math.floor(Math.random()*n);if(bi===JN1157.slot)bi=(bi+1+Math.floor(Math.random()*(n-1)))%n;JN1157.slot=bi;
  const others=['leaf','twig','pebble'].filter(t=>t!==K.look),dec=[];let bug=null,di=0;
  for(let i=0;i<n;i++){const [x0,y0]=JNS1157[i],x=x0+(rnd()-0.5)*22,y=y0+(rnd()-0.5)*14,a=Math.round((rnd()-0.5)*120);
    if(i===bi)bug={x,y,a};else{dec.push({x,y,a,t:di<3?K.look:others[(di+Math.floor(rnd()*2))%others.length],c:Math.floor(rnd()*3),sc:0.85+rnd()*0.3});di++;}}
  for(let i=dec.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));const t=dec[i].t;dec[i].t=dec[j].t;dec[j].t=t;}
  JN1157.lay={bug,dec};return JN1157.lay;}
function jnPlaySvg1157(K){const L=JN1157.lay||jnLayout1157(K);let dec='';
  L.dec.forEach((d,i)=>{dec+=`<g class="jnD1157" data-i="${i}" transform="translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${d.a})"><g class="jnW1157">${jgDecSvg1156(d)}</g></g>`;});
  const b=L.bug,ry=jgTube1156(K)?31*K.sz*1.05:2;
  const bug=`<g class="jnB1157" transform="translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.a})"><g class="jnW1157">${jgBugSvg1156(K)}</g><circle class="jnRp1157" cx="0" cy="${ry.toFixed(1)}" r="7" fill="none" stroke="#f4fff0" stroke-width="1.6"/></g>`;
  return `<svg class="jnP1157" viewBox="0 0 ${JN_W1157} ${JN_H1157}" aria-hidden="true">${jgBed1156({id:JN1157.seq+3})}<g>${dec}</g>${bug}${jgWaterTop1156()}<g class="jnTw"></g><g class="jnOk"></g></svg>`;}
function jnCap1157(K){if(JN1157.found)return `🎉 ${K.nm} 찾았다! ${K.fact}`;const sy=JN1157.say&&performance.now()<JN1157.say.until?JN1157.say:null;
  if(sy){const d=JN1157.lay&&JN1157.lay.dec[sy.w];return `${JG_LOOKN1156[d&&d.t]||'그냥 낙엽이에요'} · ${JN1157.tw?'노란 동그라미 안을 잘 봐요':'가만히 지켜봐요. 진짜 곤충은 가끔 꼼지락해요'}`;}
  if(JN1157.tw)return '✨ 노란 동그라미 안에서 꼼지락하는 걸 톡 눌러 봐요';
  return `🔍 물속 어딘가에 ${K.nm}가 숨어 있어요. 꼼지락 움직이는 걸 톡!`;}
function jnBigK1157(){return JN1157.big!=null&&JGK1156[JN1157.big]&&jgKnown1156(JGK1156[JN1157.big].id)?JGK1156[JN1157.big]:null;}
function jnDraw1157(){const b=document.querySelector('.jnBig1157.ok');const K=jnBigK1157();if(!b||!K||!JN1157.lay)return;const p=JN1157.lay.bug;
  const tw=b.querySelector('.jnTw');if(tw)tw.innerHTML=JN1157.tw&&!JN1157.found?`<circle class="jnHt1157" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="29" fill="none" stroke="#ffe066" stroke-width="2.6" stroke-dasharray="6 4"/>`:'';
  const ok=b.querySelector('.jnOk'),x=p.x,y=p.y;if(ok)ok.innerHTML=JN1157.found?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="25" fill="#f4ffe0" opacity=".28"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${p.a})">${jgBugSvg1156(K)}</g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="24" fill="none" stroke="#9ee07a" stroke-width="2.6"/><text x="${(x<80?x-22:x>220?x+22:x).toFixed(1)}" y="${(y>100?y-30:y+40).toFixed(1)}" text-anchor="${x<80?'start':x>220?'end':'middle'}" font-size="15" font-family="Jua,system-ui,sans-serif" fill="#f4ffe8" stroke="#10140c" stroke-width="3" paint-order="stroke">${K.nm}</text>`:'';
  const C=b.querySelector('.jnCap1157');if(C)C.textContent=jnCap1157(K);b.classList.toggle('got',JN1157.found);
  const A=b.querySelector('[data-jna1157]');if(A)A.textContent=JN1157.found?'🔁 또 숨기':'🔍 처음부터 다시';}
function jnReset1157(K){JN1157.seq++;JN1157.found=false;JN1157.tw=false;JN1157.wrongNow=0;JN1157.shake=-1;JN1157.say=null;JN1157.t0=JN1157.lastFind=performance.now();jnLayout1157(K);}
/* 그림 좌표(x,y)를 톡 */
function jnTap1157(x,y){try{const K=jnBigK1157();if(!K||!JN1157.lay||JN1157.found)return null;JN1157.n.tap++;const L=JN1157.lay;
  if(Math.hypot(L.bug.x-x,L.bug.y-y)<JN_HIT1157){JN1157.found=true;JN1157.tw=false;JN1157.say=null;JN1157.n.find++;try{sfx('ok');}catch(e){}jnDraw1157();return 'find';}
  let di=-1,dd=1e9;for(let i=0;i<L.dec.length;i++){const p=L.dec[i],d=Math.hypot(p.x-x,p.y-y);if(d<dd){dd=d;di=i;}}
  if(di>=0&&dd<JN_HIT1157){JN1157.wrong++;JN1157.wrongNow++;JN1157.n.wrong++;JN1157.shake=di;JN1157.shakeUntil=performance.now()+650;JN1157.say={w:di,until:performance.now()+1800};try{sfx('miss');}catch(e){}
    if(JN1157.wrongNow>=2&&!JN1157.tw){JN1157.tw=true;JN1157.n.hint++;}jnDraw1157();return 'wrong';}
  JN1157.n.miss++;return 'miss';}catch(e){jnErr1157(e);return null;}}
function jnAgain1157(){const K=jnBigK1157();if(!K)return false;JN1157.n.again++;jnReset1157(K);
  const sv=document.querySelector('.jnBig1157.ok svg.jnP1157');if(sv)sv.outerHTML=jnPlaySvg1157(K);jnDraw1157();jnStart1157();return true;}
function jnCueOn1157(t){if(JN1157.found)return false;const per=JN1157.tw?1100:1900;return ((t-JN1157.t0+500)%per)<700;}
let jnSayK1157='';
function jnTick1157(){try{const b=document.querySelector('.jnBig1157.ok');if(!b||!b.isConnected||dexReg!=='jg1157'||!$('#dex.on')){jnStop1157();return;}
  const t=performance.now();JN1157.n.tick++;
  const g=b.querySelector('.jnB1157');if(g){const on=jnCueOn1157(t);if(on!==g.classList.contains('mv')){g.classList.toggle('mv',on);if(on)JN1157.n.cue++;}}
  for(const d of b.querySelectorAll('.jnD1157')){const on=+d.dataset.i===JN1157.shake&&t<JN1157.shakeUntil;if(on!==d.classList.contains('no'))d.classList.toggle('no',on);}
  if(JN1157.found)return;
  if(!JN1157.tw&&t-JN1157.lastFind>JN1157.hintMs){JN1157.tw=true;JN1157.n.hint++;jnDraw1157();}
  const sk=JN1157.say&&t<JN1157.say.until?'w'+JN1157.say.w:'';if(sk!==jnSayK1157){jnSayK1157=sk;jnDraw1157();}}catch(e){jnErr1157(e);jnStop1157();}}
function jnStart1157(){if(JN1157.tm)return;JN1157.tm=setInterval(jnTick1157,60);}
function jnStop1157(){if(JN1157.tm){clearInterval(JN1157.tm);JN1157.tm=0;}}
function jnBig1157(x){const K=x.K;
  const sub=x.known?[`📏 ${K.len||''}`,x.c?`${x.c}번 찾았어요`:'',x.f?`처음 본 날 ${jnFmtD1157(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${JNH1157[K.id]||''}`;
  if(!x.known)return `<div class="jnBig1157 no" data-jnbig="${x.i}">${jnCardSvg1157(K,false)}<div><b>❓ 아직 못 찾은 곤충<small>${sub}</small></b>
    <p>${K.rare?'물웅덩이를 자꾸 들여다보다 보면, 아주 가끔 작고 둥근 귀한 장구애비가 숨어 있어요.':`낮에 숲·물가에서 낙엽이 가라앉은 고인 물웅덩이를 찾아요. 가까이 가서 '물속 자세히 보기'를 누르고 꼼지락 움직이는 걸 찾아봐요.`}</p>
    <div class="jnBtns1157"><button data-jnx1157="1">닫기</button></div></div></div>`;
  return `<div class="jnBig1157 ok${JN1157.found?' got':''}" data-jnbig="${x.i}">${jnPlaySvg1157(K)}<div><b>🔍 ${K.nm}<small>${sub}</small></b>
    <p>${K.fact} ${JNX1157[K.id]||''}</p><div class="jnCap1157">${jnCap1157(K)}</div>
    <div class="jnBtns1157"><button data-jna1157="1">${JN1157.found?'🔁 또 숨기':'🔍 처음부터 다시'}</button><button data-jnx1157="1">닫기</button></div></div></div>`;}
function renderJn1157(base){try{
  jnStop1157();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('jg1157on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on','df1145on','db1147on','bw1149on','fg1151on','cp1153on','sa1155on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));jnTab1157();const tb=$('#dTabs').querySelector('[data-r="jg1157"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=jnState1157(),a=typeof ACH_BY!=='undefined'&&ACH_BY.jg6,M=JGK1156.length;
  const now1=!s.regOk?'🌍 이 지역엔 물웅덩이 곤충이 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 물속이 깜깜해서 안 보여요. 낮에 숲·물가에서 낙엽이 가라앉은 물웅덩이를 찾아봐요.'
    :s.undone?'🔍 지금 근처에 물웅덩이가 있어요! 가까이 가서 물속을 자세히 봐요.'
    :s.place?'🌿 낮에 숲·물가를 걸으면 낙엽이 가라앉은 고인 물웅덩이가 나타나요.':'🌿 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="jnIntro1157">🔍 물속 숨바꼭질 노트 · ${s.kinds}/${M} · 들여다본 웅덩이 ${s.N}곳 · 오늘 ${Math.min(s.today,JG_GOAL1156)}/${JG_GOAL1156}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 물웅덩이 ${JG_GOAL1156}곳에서 다 찾으면 🪙${JG_RW1156} ✨1.`}</small>
  <div class="jnBar1157"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="jnMs1157"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 물속 숨바꼭질 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-jn1157go="1">🔍 물웅덩이 찾기</button>':''}</div>
  <div class="jnSafe1157">🔎 가장 자주 찾은 곤충: ${s.top?`${s.top.K.nm}(${s.top.c}번)`:'아직 없어요'} · 틀린 톡 ${s.w}번. 카드를 누르면 다시 찾아볼 수 있어요.</div></div>`;
  h+=`<div class="jnG1157">${s.L.map(jnCard1157).join('')}</div>`;
  if(JN1157.big!=null&&s.L[JN1157.big])h+=jnBig1157(s.L[JN1157.big]);
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 물속 곤충 ${s.kinds}/${M} · 들여다본 웅덩이 ${s.N}곳`;
  if(jnBigK1157())jnStart1157();
  JN1157.opened++;}catch(e){jnErr1157(e);}}
{const _rd1157=renderDex;renderDex=function(){document.body.classList.toggle('jg1157on',dexReg==='jg1157');if(dexReg!=='jg1157')jnStop1157();
  if(dexReg==='jg1157'){renderJn1157(_rd1157);return;}
  _rd1157.apply(this,arguments);try{jnTab1157();}catch(e){jnErr1157(e);}};}
/* 다시 찾기 입력: 그림 안을 톡 */
$('#dGrid').addEventListener('pointerdown',e=>{try{if(dexReg!=='jg1157'||JN1157.found||!e.target.closest)return;const sv=e.target.closest('.jnBig1157.ok svg.jnP1157');if(!sv)return;
  const r=sv.getBoundingClientRect();if(r.width<2)return;e.preventDefault();jnTap1157((e.clientX-r.left)/r.width*JN_W1157,(e.clientY-r.top)/r.height*JN_H1157);}catch(x){jnErr1157(x);}});
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='jg1157')return;const t=e.target;try{
  const g=t.closest('button[data-jn1157go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}JN1157.n.go++;jnStop1157();closeDex();goGo1300('jg1156');return;}
  const a=t.closest('button[data-jna1157]');if(a){e.stopPropagation();try{sfx('tap');}catch(_){}jnAgain1157();return;}
  const x=t.closest('button[data-jnx1157]');if(x){e.stopPropagation();JN1157.big=null;jnStop1157();renderDex();return;}
  const c=t.closest('button[data-jn1157]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.jn1157;
    if(JN1157.big===k)JN1157.big=null;else{JN1157.big=k;const K=JGK1156[k];if(K)jnReset1157(K);}
    renderDex();
    const sc=()=>{try{const b=document.querySelector('.jnBig1157');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){jnErr1157(err);}});
function openJn1157(){try{bagP.classList.remove('open');}catch(e){}JN1157.big=null;JN1157.n.open++;dexReg='jg1157';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 타이머도 멈춰요 */
{const _cd1157=closeDex;closeDex=function(){jnStop1157();return _cd1157.apply(this,arguments);};}
/* 길잡이 */
{const _gg1157=goGo1300;goGo1300=function(go){if(go==='dex:jg1157'){$('#quest').classList.remove('on');G1300.go++;openJn1157();return;}return _gg1157.apply(this,arguments);};}
{const _g1157=goals1300;goals1300=function(){const G=_g1157.apply(this,arguments);try{const s=jnState1157();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='jgbook1157')){const it={k:'jgbook1157',t:`📖 물속 숨바꼭질 노트 ${s.kinds}/${JGK1156.length}`,sub:'찾은 물속 곤충과 크기를 보고, 다시 숨바꼭질할 수 있어요',r:s.kinds/JGK1156.length,rw:'',btn:'노트',go:'dex:jg1157'};
    let j=-1;for(const k of ['jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){jnErr1157(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{JN1157:{get:()=>JN1157,configurable:true},jnState1157:{value:jnState1157,configurable:true},
  openJn1157:{value:openJn1157,configurable:true},jnTap1157:{value:jnTap1157,configurable:true},jnAgain1157:{value:jnAgain1157,configurable:true},jnTick1157:{value:jnTick1157,configurable:true},
  jnCardSvg1157:{value:jnCardSvg1157,configurable:true},jnSpot1157:{value:()=>JN1157.lay&&JN1157.lay.bug,configurable:true},jnDec1157:{value:()=>JN1157.lay&&JN1157.lay.dec,configurable:true},
  goals1157:{value:()=>goals1300(),configurable:true},goGo1157:{value:g=>goGo1300(g),configurable:true},closeDex1157:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="jn1157s">
#dTabs button.jnT1157{background:linear-gradient(135deg,#2a5a4a,#6a7a3a);color:#fff}#dTabs button.jnT1157.on{outline:3px solid #ffe9a0}
body.jg1157on .dfl,body.jg1157on .fl120,body.jg1157on .sl126{display:none!important}
body .jnIntro1157{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#1e4a3e,#5a6a2a)!important;grid-column:1/-1}
body .jnIntro1157 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .jnIntro1157 .jnBar1157{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .jnIntro1157 .jnBar1157 i{display:block;height:100%;background:linear-gradient(90deg,#e8ffd8,#9ee07a);border-radius:99px}
body .jnIntro1157 .jnMs1157{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .jnIntro1157 .jnMs1157 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .jnIntro1157 .jnMs1157 span.ok{background:#f0ffd8;color:#2a4a10}body .jnIntro1157 .jnMs1157 span b{display:block;font-size:12px;opacity:.9}
body .jnIntro1157 .jnMs1157 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .jnIntro1157 .jnSafe1157{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.2);border-radius:var(--r-sm,12px);padding:4px 8px}
.jnG1157{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.jnC1157{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#f4fbec,#d8e8c4);color:#2e4418;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.jnC1157>svg{width:100%;max-width:120px;height:auto;aspect-ratio:64/50;border-radius:12px}
.jnC1157 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#4a5a2a;text-align:center}
.jnC1157.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e8c23a}
.jnC1157.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.jnC1157.no small{color:#c8d2d6}
.jnBig1157{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#f4fbec,#cfe2b8);color:#2e4418;margin-top:8px}
.jnBig1157.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.jnBig1157>svg{flex:0 0 48%;max-width:340px;width:100%;height:auto;aspect-ratio:300/170;border-radius:12px;touch-action:none;cursor:pointer;box-shadow:0 0 0 3px #2a5a4a}
.jnBig1157.no>svg{flex:0 0 30%;max-width:160px;aspect-ratio:64/50;box-shadow:none;cursor:default}
.jnBig1157.got>svg{box-shadow:0 0 0 3px #9ee07a}
.jnBig1157>div{flex:1 1 auto;min-width:0}
.jnBig1157 b{font:17px/1.3 'Jua',sans-serif}.jnBig1157 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.jnBig1157 p{margin:6px 0;font:14px/1.5 'Gowun Dodum',sans-serif}
.jnBig1157 .jnCap1157{margin:0 0 8px;background:rgba(255,255,255,.75);border-radius:10px;padding:4px 8px;font:13.5px/1.4 'Gowun Dodum',sans-serif;min-height:2.8em}
.jnBig1157.got .jnCap1157{background:#eaffd8;font-family:'Jua',sans-serif}
.jnBig1157 .jnBtns1157{display:flex;gap:8px;flex-wrap:wrap}
.jnBig1157 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#2a4a2a;color:#fff;font:15px 'Jua',sans-serif}
.jnBig1157 button[data-jna1157]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.jnP1157 .jnW1157,.jnP1157 .jnRp1157{transform-box:fill-box;transform-origin:center}
.jnP1157 .jnRp1157{opacity:0}
.jnP1157 .jnB1157.mv .jnW1157{animation:jn1157w .7s ease-in-out}
.jnP1157 .jnB1157.mv .jnRp1157{animation:jn1157r .7s ease-out}
.jnP1157 .jnD1157.no .jnW1157{animation:jn1157n .6s ease-in-out}
.jnP1157 .jnHt1157{animation:jn1157h 1s ease-in-out infinite}
@keyframes jn1157w{0%,100%{transform:none}30%{transform:rotate(9deg) translate(1px,-2px)}65%{transform:rotate(-7deg) translate(-1px,1px)}}
@keyframes jn1157r{0%{opacity:.95;transform:scale(.3)}100%{opacity:0;transform:scale(1.9)}}
@keyframes jn1157n{0%,100%{transform:none}25%{transform:translateX(-3px)}50%{transform:translateX(3px)}75%{transform:translateX(-2px)}}
@keyframes jn1157h{0%,100%{opacity:.35}50%{opacity:1}}
@media (max-height:500px){
body .jnIntro1157{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .jnIntro1157::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-jnIntro) .jnIntro1157 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-jnIntro) .jnIntro1157 .jnSafe1157{display:none}
body:not(.ibo-jnIntro) .jnIntro1157 .jnBar1157{display:none}
body.ibo-jnIntro .jnIntro1157::after{content:'▴'}
.jnG1157{grid-template-columns:repeat(6,minmax(0,1fr))}.jnC1157{padding:6px 3px 8px;font-size:13px}.jnC1157>svg{max-width:76px}.jnC1157 small{font-size:11px}
.jnBig1157>svg{max-width:300px}.jnBig1157 p{font-size:13px;margin:4px 0}
}
@media (max-width:520px){.jnG1157{grid-template-columns:repeat(2,minmax(0,1fr))}.jnBig1157{flex-direction:column;align-items:stretch}.jnBig1157>svg{max-width:none;flex:0 0 auto}.jnBig1157.no>svg{width:auto;height:120px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.jnIntro1157'))return;document.body.classList.toggle('ibo-jnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
