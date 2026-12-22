/* ================= v1.159 달팽이 길 노트 (🐌 달팽이 길 따라가기 이어서, C4) =================
   - v1.158에서 반짝이는 은빛 길을 따라 그어 길 끝 달팽이를 찾게 했지만, 찾은 달팽이는 알림과 업적 숫자로만 잠깐 보였어요.
     어떤 달팽이를 몇 번 찾았는지, 아직 못 찾은 달팽이는 무엇인지, 다시 따라가 볼 곳이 없었어요(물속 숨바꼭질 노트 v1.157과 같은 문제).
   - 도감 맨 끝에 '🐌 달팽이' 탭(반짝이는 길 끝에서 달팽이를 한 번이라도 찾은 뒤 나타나요): 5칸(들달팽이·명주달팽이·민달팽이·산민달팽이 + 동양달팽이).
     · 찾은 달팽이: 은빛 길 위 달팽이 그림 + 이름 + 크기 + 찾은 수
     · 아직 못 찾은 칸: 어두운 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 달팽이 길 노트 n/5 막대, 따라간 길 n곳, 오늘 n/2, 지금 상태(근처 길 / 밤 / 숲 없는 지역 / 낮 숲 걷기),
       근처에 아직 안 따라간 길이 있으면 '🐌 반짝이는 길 찾기' 버튼, 달팽이 길 탐정 업적 칸, 가장 자주 찾은 달팽이·길 놓친 수 한 줄.
   - 카드를 누르면 크게 보기(이름·크기·찾은 수·처음 본 날·이야기). 찾은 달팽이면 '🐌 다시 따라가기' 놀이:
     새로 만든 은빛 길(가짜 갈래 포함)을 노란 동그라미부터 손가락으로 따라 그으면 길 끝 잎 아래에서 그 달팽이가 나와요.
     벗어나면 '길을 놓쳤어요', 가짜 갈래는 '말라 버렸어요', 두 번 놓치거나 6초 멈추면 갈 길이 반짝(힌트). 찾으면 '다른 길 따라가기'.
   - 길잡이 '📖 달팽이 길 노트 n/5'(1가지 이상 찾고 다 찾기 전).
   - 저장: 형식 v13 그대로. v1.158의 save.trk.sl1158 {k:처음 본 날, c:찾은 수, N, w}을 읽기만 해요. 탭을 열거나 다시 따라가도 저장 안 해요.
*/
const SK1159={opened:0,big:null,force:false,err:null,tm:0,seq:Math.floor(Math.random()*400),p:null,hintMs:6000,sayK:'',
  n:{go:0,open:0,down:0,start:0,step:0,lost:0,dec:0,find:0,again:0,hint:0,tick:0}};
const SKH1159={deul:'가장 흔해요 · 갈색 껍데기에 진한 줄무늬',myeong:'얇고 연한 노란 껍데기 · 속이 비쳐 보여요',min:'집(껍데기)이 없어요 · 끈적한 몸',
  sanmin:'집이 없는 아주 큰 몸 · 등에 까만 점',dongyang:'아주 가끔 · 크고 진한 갈색 껍데기'};
const SKX1159={deul:'눈은 긴 더듬이 끝에 달려 있어요. 건드리면 더듬이를 쏙 집어넣어요.',
  myeong:'껍데기가 얇아서 햇빛에 비춰 보면 안쪽 몸이 어렴풋이 보여요. 마른 날엔 입구에 얇은 막을 쳐서 몸이 마르지 않게 해요.',
  min:'껍데기가 없어서 좁은 돌 틈에도 쏙 들어가요. 소금에 닿으면 몸의 물이 빠져나가서 아주 위험해요.',
  sanmin:'몸이 길어서 기어간 은빛 길도 넓고 길어요. 비 온 뒤 숲길에서 가끔 만날 수 있어요.',
  dongyang:'껍데기가 클수록 나이가 많아요. 껍데기 입구가 두꺼워지면 다 자란 어른 달팽이예요.'};
function skErr1159(e){if(!SK1159.err){SK1159.err=String(e&&e.stack||e);console.warn('sk1159',e);}}
function skRegOk1159(){try{return csRegOk1126();}catch(e){return false;}}
/* 읽기만 */
function skState1159(){const r=slRec1158()||{};const L=SLK1158.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of SL1158.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=slPlaceOk1158();}catch(e){}
  let top=null;for(const x of L)if(x.known&&x.c>0&&(!top||x.c>top.c))top=x;
  return{L,kinds:L.filter(x=>x.known).length,N:slN1158(),w:+r.w||0,today:slToday1158(),bonus:slBonusToday1158(),near,undone,place,regOk:skRegOk1159(),night:!!isNight,all:L.every(x=>x.known),top};}
function skShow1159(){try{return SK1159.force||slKinds1158()>0;}catch(e){return false;}}
function skTab1159(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="sl1159"]')||!skShow1159())return;const s=skState1159();
  tb.insertAdjacentHTML('beforeend',`<button data-r="sl1159" class="skT1159${dexReg==='sl1159'?' on':''}">🐌 달팽이<small>${s.kinds}/${SLK1158.length}</small></button>`);}
/* ---------- 카드 그림(64×50): 젖은 땅 위 은빛 길과 달팽이 ---------- */
function skDarkK1159(K){const D='#3c4244';return Object.assign({},K,{body:D,edge:D,shell:D,band:D,mant:D});}
function skCardSvg1159(K,known){const bg=known?'#4a3c2a':'#2a2e30',tr=known?'#dfeaf4':'#4a5054';
  let s=`<rect x="0" y="0" width="64" height="50" rx="8" fill="${bg}"/><ellipse cx="12" cy="40" rx="11" ry="5" fill="${known?'#3a2e20':'#33383a'}"/>`;
  s+=`<path d="M2 38 C14 34 18 20 30 24" fill="none" stroke="${tr}" stroke-width="2.2" stroke-linecap="round" opacity="${known?.55:.5}"/>`;
  if(known)s+=`<path d="M2 38 C14 34 18 20 30 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-dasharray=".1 6" stroke-linecap="round" opacity=".8"/><g transform="translate(54 40) rotate(30) scale(.42)"><path d="M0 -12 C8 -6 8 6 0 12 C-8 6 -8 -6 0 -12Z" fill="#5a8a3a" stroke="#3e2e1c" stroke-width=".9"/></g>`;
  s+=`<g transform="translate(40 24) rotate(70) scale(.85)">${slSnailSvg1158(known?K:skDarkK1159(K))}</g>`;
  if(known)s+=`<rect width="64" height="50" rx="8" fill="#c8d4e0" opacity=".08"/>`;
  else s+=`<text x="54" y="18" text-anchor="middle" font-size="15" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
  return `<svg class="skS1159" viewBox="0 0 64 50" aria-hidden="true">${s}</svg>`;}
function skCard1159(x){const K=x.K;
  if(x.known)return `<button class="skC1159 ok${K.rare?' em':''}" data-sk1159="${x.i}">${skCardSvg1159(K,true)}<b>${K.nm}</b><small>📏 ${K.len||''} · ${x.c?`${x.c}번 찾았어요`:'만났어요'}</small></button>`;
  return `<button class="skC1159 no" data-sk1159="${x.i}">${skCardSvg1159(K,false)}<b>❓ 아직 못 찾은 달팽이</b><small>${SKH1159[K.id]||''}</small></button>`;}
function skFmtD1159(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
/* ---------- 다시 따라가기(그림 300×170, v1.158 길 만들기·그림을 그대로 써요. 저장 안 함) ---------- */
function skNew1159(K){SK1159.seq++;const p={id:7001+SK1159.seq*13+SLK1158.indexOf(K)*3,K,st:'look',prog:0,lastProg:performance.now(),drag:false,lx:0,ly:0,pid:-1,lost:0,lostNow:0,decN:0,tw:false,twAt:0,say:null,found:false,_dk:''};
  slTrail1158(p);slDecor1158(p);SK1159.p=p;return p;}
function skBigK1159(){return SK1159.big!=null&&SLK1158[SK1159.big]&&slKnown1158(SLK1158[SK1159.big].id)?SLK1158[SK1159.big]:null;}
function skP1159(){const K=skBigK1159(),p=SK1159.p;return K&&p&&p.K===K?p:null;}
function skBigEl1159(){return document.querySelector('.skBig1159.ok');}
function skCap1159(p){if(!p)return '';if(p.found)return `🎉 ${p.K.nm} 찾았다! ${p.K.fact}`;const [b,s]=slMsg1158(p);return `${b} · ${s}`;}
function skDraw1159(force){try{const b=skBigEl1159(),p=skP1159();if(!b||!p)return;
  slDraw1158(p,b,!!force);
  const V=b.querySelector('.sv'),lf=V&&V.querySelector('.slLf'),fl=V&&V.querySelector('.slFl');if(lf)lf.classList.toggle('up',!!p.found);
  if(fl){const want=p.found?'1':'0';if(fl.dataset.f!==want){fl.dataset.f=want;const E=p.pts[p.pts.length-1],x=E[0],y=E[1];
    fl.innerHTML=p.found?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="24" fill="#f4ffe0" opacity=".22"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${p.L?90:-90})">${slSnailSvg1158(p.K)}</g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="24" fill="none" stroke="#9ee07a" stroke-width="2.4"/><text x="${(x<90?x-24:x>210?x+24:x).toFixed(1)}" y="${(y>110?y-30:y+40).toFixed(1)}" text-anchor="${x<90?'start':x>210?'end':'middle'}" font-size="14" font-family="Jua,system-ui,sans-serif" fill="#f4ffe8" stroke="#10140c" stroke-width="3" paint-order="stroke">${p.K.nm}</text>`:'';}}
  const C=b.querySelector('.skCap1159'),t=skCap1159(p);if(C&&C.textContent!==t)C.textContent=t;b.classList.toggle('got',!!p.found);
  const A=b.querySelector('[data-ska1159]');if(A){const at=p.found?'🔁 다른 길 따라가기':'🐌 처음부터 다시';if(A.textContent!==at)A.textContent=at;}}catch(e){skErr1159(e);}}
/* 손가락을 대요: 지금까지 그은 끝(노란 동그라미) 근처에서만 시작 */
function skDown1159(x,y){try{const p=skP1159();if(!p||p.found)return null;SK1159.n.down++;const P=p.pts;let bd=1e9;
  for(let j=Math.max(0,p.prog-6);j<=Math.min(P.length-1,p.prog+3);j++)bd=Math.min(bd,Math.hypot(P[j][0]-x,P[j][1]-y));
  if(bd<SL_GO1158){p.drag=true;p.lx=x;p.ly=y;p.say=null;SK1159.n.start++;skStep1159(p,x,y);skDraw1159(true);return 'start';}
  let ahead=false;for(let j=p.prog+4;j<P.length;j++)if(Math.hypot(P[j][0]-x,P[j][1]-y)<SL_TOL1158){ahead=true;break;}
  p.say={m:ahead?'jump':'start',until:performance.now()+1800};skDraw1159(true);return ahead?'jump':'away';}catch(e){skErr1159(e);return null;}}
function skMove1159(x,y){try{const p=skP1159();if(!p||!p.drag||p.found)return null;const dx=x-p.lx,dy=y-p.ly,st=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));let r=null;
  for(let k=1;k<=st;k++){r=skStep1159(p,p.lx+dx*k/st,p.ly+dy*k/st);if(!p.drag||p.found)break;}p.lx=x;p.ly=y;return r;}catch(e){skErr1159(e);return null;}}
function skUp1159(){const p=skP1159();if(p&&p.drag){p.drag=false;skDraw1159(true);}}
function skStep1159(p,x,y){const P=p.pts,n=P.length;let bj=-1,bd=1e9;
  for(let j=Math.max(0,p.prog-6);j<=Math.min(n-1,p.prog+12);j++){const d=Math.hypot(P[j][0]-x,P[j][1]-y);if(d<bd){bd=d;bj=j;}}
  if(bd<SL_TOL1158){if(bj>p.prog){p.prog=bj;p.lastProg=performance.now();SK1159.n.step++;if(p.tw&&p.prog>(p.twAt||0)+14)p.tw=false;}if(p.prog>=n-3)skFind1159(p);return 'ok';}
  if(bd>SL_LOST1158){p.drag=false;p.lost++;p.lostNow++;SK1159.n.lost++;let dec=false;if(p.decoy)for(let k=4;k<p.decoy.pts.length;k++){const q=p.decoy.pts[k];if(Math.hypot(q[0]-x,q[1]-y)<16){dec=true;break;}}
    if(dec){p.decN++;SK1159.n.dec++;}p.say={m:dec?'dec':'lost',until:performance.now()+(dec?2200:1800)};try{sfx('miss');}catch(e){}
    if(p.lostNow>=2&&!p.tw)skHint1159(p);skDraw1159(true);return dec?'dec':'lost';}
  return 'near';}
function skHint1159(p){if(!p||p.found)return false;p.tw=true;p.twAt=p.prog;SK1159.n.hint++;skDraw1159(true);return true;}
function skFind1159(p){if(!p||p.found)return null;p.found=true;p.drag=false;p.prog=p.pts.length-1;p.st='ok';p.say=null;p.tw=false;SK1159.n.find++;try{sfx(p.K.rare?'rare':'ok');}catch(e){}skDraw1159(true);return p.K;}
function skPlayHtml1159(p){return `<div class="skPl1159"><div class="sv">${slSvg1158(p)}</div><div class="pg"><i></i></div></div>`;}
function skAgain1159(){const K=skBigK1159();if(!K)return false;SK1159.n.again++;const p=skNew1159(K);const b=skBigEl1159(),pl=b&&b.querySelector('.skPl1159');
  if(pl)pl.outerHTML=skPlayHtml1159(p);skDraw1159(true);skStart1159();return true;}
function skTick1159(){try{const b=skBigEl1159();if(!b||!b.isConnected||dexReg!=='sl1159'||!$('#dex.on')){skStop1159();return;}
  const p=skP1159();if(!p)return;const t=performance.now();SK1159.n.tick++;
  if(!p.found&&!p.tw&&!p.drag&&t-p.lastProg>SK1159.hintMs)skHint1159(p);
  const k=skCap1159(p);if(k!==SK1159.sayK){SK1159.sayK=k;skDraw1159(false);}}catch(e){skErr1159(e);skStop1159();}}
function skStart1159(){if(SK1159.tm)return;SK1159.tm=setInterval(skTick1159,60);}
function skStop1159(){if(SK1159.tm){clearInterval(SK1159.tm);SK1159.tm=0;}const p=SK1159.p;if(p)p.drag=false;}
function skBig1159(x){const K=x.K;
  const sub=x.known?[`📏 ${K.len||''}`,x.c?`${x.c}번 찾았어요`:'',x.f?`처음 본 날 ${skFmtD1159(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${SKH1159[K.id]||''}`;
  if(!x.known)return `<div class="skBig1159 no" data-skbig="${x.i}">${skCardSvg1159(K,false)}<div><b>❓ 아직 못 찾은 달팽이<small>${sub}</small></b>
    <p>${K.rare?'반짝이는 길을 자꾸 따라가다 보면, 아주 가끔 커다란 귀한 달팽이가 길 끝에 숨어 있어요.':`낮에 숲·물가를 걸으며 땅에 은빛으로 반짝이는 길을 찾아요. 가까이 가서 '반짝이는 길 따라가기'를 누르고 길 끝까지 그어 봐요.`}</p>
    <div class="skBtns1159"><button data-skx1159="1">닫기</button></div></div></div>`;
  const p=skP1159()||skNew1159(K);
  return `<div class="skBig1159 ok${p.found?' got':''}" data-skbig="${x.i}">${skPlayHtml1159(p)}<div><b>🐌 ${K.nm}<small>${sub}</small></b>
    <p>${K.fact} ${SKX1159[K.id]||''}</p><div class="skCap1159">${skCap1159(p)}</div>
    <div class="skBtns1159"><button data-ska1159="1">${p.found?'🔁 다른 길 따라가기':'🐌 처음부터 다시'}</button><button data-skx1159="1">닫기</button></div></div></div>`;}
function renderSk1159(base){try{
  skStop1159();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('sl1159on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on','df1145on','db1147on','bw1149on','fg1151on','cp1153on','sa1155on','jg1157on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));skTab1159();const tb=$('#dTabs').querySelector('[data-r="sl1159"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=skState1159(),a=typeof ACH_BY!=='undefined'&&ACH_BY.sl5,M=SLK1158.length;
  const now1=!s.regOk?'🌍 이 지역엔 반짝이는 달팽이 길이 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 깜깜해서 은빛 길이 안 보여요. 낮에 숲·물가 축축한 땅을 찾아봐요.'
    :s.undone?'🐌 지금 근처에 반짝이는 길이 있어요! 가까이 가서 길 끝까지 따라가 봐요.'
    :s.place?'🌿 낮에 숲·물가를 걸으면 축축한 땅에 은빛으로 반짝이는 길이 나타나요.':'🌿 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="skIntro1159">🐌 달팽이 길 노트 · ${s.kinds}/${M} · 따라간 길 ${s.N}곳 · 오늘 ${Math.min(s.today,SL_GOAL1158)}/${SL_GOAL1158}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 반짝이는 길 ${SL_GOAL1158}곳을 끝까지 따라가면 🪙${SL_RW1158} ✨1.`}</small>
  <div class="skBar1159"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="skMs1159"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 달팽이 길 탐정<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-sk1159go="1">🐌 반짝이는 길 찾기</button>':''}</div>
  <div class="skSafe1159">🔎 가장 자주 찾은 달팽이: ${s.top?`${s.top.K.nm}(${s.top.c}번)`:'아직 없어요'} · 길 놓친 수 ${s.w}번. 카드를 누르면 길을 다시 따라가 볼 수 있어요.</div></div>`;
  h+=`<div class="skG1159">${s.L.map(skCard1159).join('')}</div>`;
  if(SK1159.big!=null&&s.L[SK1159.big])h+=skBig1159(s.L[SK1159.big]);
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 달팽이 ${s.kinds}/${M} · 따라간 길 ${s.N}곳`;
  if(skP1159()){skDraw1159(true);skStart1159();}
  SK1159.opened++;}catch(e){skErr1159(e);}}
{const _rd1159=renderDex;renderDex=function(){document.body.classList.toggle('sl1159on',dexReg==='sl1159');if(dexReg!=='sl1159')skStop1159();
  if(dexReg==='sl1159'){renderSk1159(_rd1159);return;}
  _rd1159.apply(this,arguments);try{skTab1159();}catch(e){skErr1159(e);}};}
/* 다시 따라가기 입력: 그림 안을 손가락으로 그어요 */
{const G=$('#dGrid');
  const pt=(e,sv)=>{const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*SL_W1158,y:(e.clientY-r.top)/r.height*SL_H1158};};
  const svOf=()=>{const b=skBigEl1159();return b&&b.querySelector('.sv svg');};
  G.addEventListener('pointerdown',e=>{try{if(dexReg!=='sl1159'||!e.target.closest)return;const sv=e.target.closest('.skBig1159.ok .sv svg');if(!sv)return;const p=skP1159();if(!p||p.found)return;
    e.preventDefault();const q=pt(e,sv);if(!q)return;const r=skDown1159(q.x,q.y);if(r==='start'){p.pid=e.pointerId;try{sv.setPointerCapture(e.pointerId);}catch(x){}}}catch(x){skErr1159(x);}});
  G.addEventListener('pointermove',e=>{try{if(dexReg!=='sl1159')return;const p=skP1159();if(!p||!p.drag||e.pointerId!==p.pid)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){skUp1159();return;}
    const sv=svOf();if(!sv)return;e.preventDefault();const list=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const ce of (list.length?list:[e])){const q=pt(ce,sv);if(q)skMove1159(q.x,q.y);if(!p.drag)break;}}catch(x){skErr1159(x);}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])G.addEventListener(k,e=>{if(dexReg!=='sl1159')return;const p=skP1159();if(p&&e.pointerId===p.pid)skUp1159();});}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='sl1159')return;const t=e.target;try{
  const g=t.closest('button[data-sk1159go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}SK1159.n.go++;skStop1159();closeDex();goGo1300('sl1158');return;}
  const a=t.closest('button[data-ska1159]');if(a){e.stopPropagation();try{sfx('tap');}catch(_){}skAgain1159();return;}
  const x=t.closest('button[data-skx1159]');if(x){e.stopPropagation();SK1159.big=null;skStop1159();renderDex();return;}
  const c=t.closest('button[data-sk1159]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.sk1159;
    if(SK1159.big===k)SK1159.big=null;else{SK1159.big=k;const K=SLK1158[k];if(K&&slKnown1158(K.id))skNew1159(K);}
    renderDex();
    const sc=()=>{try{const b=document.querySelector('.skBig1159');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){skErr1159(err);}});
function openSk1159(){try{bagP.classList.remove('open');}catch(e){}SK1159.big=null;SK1159.n.open++;dexReg='sl1159';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 타이머도 멈춰요 */
{const _cd1159=closeDex;closeDex=function(){skStop1159();return _cd1159.apply(this,arguments);};}
/* 길잡이 */
{const _gg1159=goGo1300;goGo1300=function(go){if(go==='dex:sl1159'){$('#quest').classList.remove('on');G1300.go++;openSk1159();return;}return _gg1159.apply(this,arguments);};}
{const _g1159=goals1300;goals1300=function(){const G=_g1159.apply(this,arguments);try{const s=skState1159();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='slbook1159')){const it={k:'slbook1159',t:`📖 달팽이 길 노트 ${s.kinds}/${SLK1158.length}`,sub:'찾은 달팽이와 크기를 보고, 길을 다시 따라가 볼 수 있어요',r:s.kinds/SLK1158.length,rw:'',btn:'노트',go:'dex:sl1159'};
    let j=-1;for(const k of ['sl1158','jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){skErr1159(e);}return G;};}
/* 점검용: 다시 따라가기 길 점들의 화면 좌표 */
function skScrPts1159(from,step){const b=skBigEl1159(),p=skP1159();if(!b||!p)return null;const sv=b.querySelector('.sv svg');if(!sv)return null;const r=sv.getBoundingClientRect(),out=[];
  for(let j=(from==null?p.prog:from);j<p.pts.length;j+=(step||2))out.push([r.left+p.pts[j][0]/SL_W1158*r.width,r.top+p.pts[j][1]/SL_H1158*r.height]);
  const L=p.pts[p.pts.length-1];out.push([r.left+L[0]/SL_W1158*r.width,r.top+L[1]/SL_H1158*r.height]);return out;}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{SK1159:{get:()=>SK1159,configurable:true},skState1159:{value:skState1159,configurable:true},
  openSk1159:{value:openSk1159,configurable:true},skDown1159:{value:skDown1159,configurable:true},skMove1159:{value:skMove1159,configurable:true},skUp1159:{value:skUp1159,configurable:true},
  skAgain1159:{value:skAgain1159,configurable:true},skTick1159:{value:skTick1159,configurable:true},skCardSvg1159:{value:skCardSvg1159,configurable:true},skP1159:{value:()=>skP1159(),configurable:true},
  skScrPts1159:{value:skScrPts1159,configurable:true},goals1159:{value:()=>goals1300(),configurable:true},goGo1159:{value:g=>goGo1300(g),configurable:true},closeDex1159:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="sk1159s">
#dTabs button.skT1159{background:linear-gradient(135deg,#5a4a32,#7a8aa0);color:#fff}#dTabs button.skT1159.on{outline:3px solid #ffe9a0}
body.sl1159on .dfl,body.sl1159on .fl120,body.sl1159on .sl126{display:none!important}
body .skIntro1159{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#3e3222,#5a6a7e)!important;grid-column:1/-1}
body .skIntro1159 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .skIntro1159 .skBar1159{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .skIntro1159 .skBar1159 i{display:block;height:100%;background:linear-gradient(90deg,#f4f8ff,#c8d8ec);border-radius:99px}
body .skIntro1159 .skMs1159{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .skIntro1159 .skMs1159 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .skIntro1159 .skMs1159 span.ok{background:#f0ffd8;color:#2a4a10}body .skIntro1159 .skMs1159 span b{display:block;font-size:12px;opacity:.9}
body .skIntro1159 .skMs1159 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .skIntro1159 .skSafe1159{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.2);border-radius:var(--r-sm,12px);padding:4px 8px}
.skG1159{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.skC1159{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#f6f2ea,#e0d6c4);color:#3e3018;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.skC1159>svg{width:100%;max-width:120px;height:auto;aspect-ratio:64/50;border-radius:12px}
.skC1159 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#5a4a2a;text-align:center}
.skC1159.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e8c23a}
.skC1159.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.skC1159.no small{color:#c8d2d6}
.skBig1159{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#f6f2ea,#d8ccb4);color:#3e3018;margin-top:8px}
.skBig1159.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.skBig1159.no>svg{flex:0 0 30%;max-width:160px;width:100%;height:auto;aspect-ratio:64/50}
.skBig1159 .skPl1159{flex:0 0 48%;max-width:340px;width:100%;display:flex;flex-direction:column}
.skBig1159 .sv{border-radius:12px;overflow:hidden;touch-action:none;cursor:crosshair;background:#3e3222;box-shadow:0 0 0 3px #5a4a32}
.skBig1159.got .sv{box-shadow:0 0 0 3px #9ee07a}
.skBig1159 .sv svg{display:block;width:100%;height:auto;touch-action:none}
.skBig1159 .pg{width:100%;height:6px;border-radius:4px;background:rgba(0,0,0,.15);margin-top:5px;overflow:hidden}.skBig1159 .pg i{display:block;height:100%;width:0;background:#e8b820;border-radius:4px;transition:width .15s}
.skBig1159.got .pg i{background:#6ac04a}
.skBig1159>div:last-child{flex:1 1 auto;min-width:0}
.skBig1159 b{font:17px/1.3 'Jua',sans-serif}.skBig1159 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.skBig1159 p{margin:6px 0;font:14px/1.5 'Gowun Dodum',sans-serif}
.skBig1159 .skCap1159{margin:0 0 8px;background:rgba(255,255,255,.75);border-radius:10px;padding:4px 8px;font:13.5px/1.4 'Gowun Dodum',sans-serif;min-height:2.8em}
.skBig1159.got .skCap1159{background:#eaffd8;font-family:'Jua',sans-serif}
.skBig1159 .skBtns1159{display:flex;gap:8px;flex-wrap:wrap}
.skBig1159 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#4a3a22;color:#fff;font:15px 'Jua',sans-serif}
.skBig1159 button[data-ska1159]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.skPl1159 .slTr path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.skPl1159 .slT0{stroke:#241c12;stroke-width:7;opacity:.45}
.skPl1159 .slT1{stroke:#dfeaf4;stroke-width:2.4;opacity:.42}
.skPl1159 .slT2{stroke:#fff;stroke-width:2.2;stroke-dasharray:.1 9;opacity:.8;animation:sk1159s 1.6s linear infinite}
.skPl1159 .slDn{fill:none;stroke:#fff1a0;stroke-width:4.4;stroke-linecap:round;stroke-linejoin:round}
.skPl1159 .slGo,.skPl1159 .slLfI,.skPl1159 .slHt circle{transform-box:fill-box;transform-origin:center}
.skPl1159 .slGo{animation:sk1159g 1.1s ease-in-out infinite}
.skPl1159 .slHt circle{animation:sk1159h .9s ease-in-out infinite}
.skPl1159 .slLfI{transition:transform .6s ease-out,opacity .6s}
.skPl1159 .slLf.up .slLfI{transform:translate(20px,-16px) rotate(30deg);opacity:.5}
@keyframes sk1159s{to{stroke-dashoffset:-18}}
@keyframes sk1159g{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.35);opacity:.55}}
@keyframes sk1159h{0%,100%{opacity:.25}50%{opacity:1}}
@media (max-height:500px){
body .skIntro1159{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .skIntro1159::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-skIntro) .skIntro1159 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-skIntro) .skIntro1159 .skSafe1159{display:none}
body:not(.ibo-skIntro) .skIntro1159 .skBar1159{display:none}
body.ibo-skIntro .skIntro1159::after{content:'▴'}
.skG1159{grid-template-columns:repeat(5,minmax(0,1fr))}.skC1159{padding:6px 3px 8px;font-size:13px}.skC1159>svg{max-width:76px}.skC1159 small{font-size:11px}
.skBig1159 .skPl1159{max-width:300px}.skBig1159 p{font-size:13px;margin:4px 0}
}
@media (max-width:520px){.skG1159{grid-template-columns:repeat(2,minmax(0,1fr))}.skBig1159{flex-direction:column;align-items:stretch}.skBig1159 .skPl1159{max-width:none;flex:0 0 auto}.skBig1159.no>svg{width:auto;height:120px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.skIntro1159'))return;document.body.classList.toggle('ibo-skIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
