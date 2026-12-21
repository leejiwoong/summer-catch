/* ================= v1.149 꿀벌 노트 (🐝 꿀벌 8자 춤 이어서, C4) =================
   - v1.148에서 숲·물가 벌통 앞에서 꿀벌 8자 춤을 보고 꽃밭 방향을 맞히게 했지만, 찾은 꽃밭은 알림과 길잡이 n/2로만 잠깐 보였어요.
     어떤 꽃밭을 찾았는지, 아직 못 찾은 꽃밭은 무엇인지, 8자 춤을 어떻게 읽는지 다시 볼 곳이 없었어요(물방개 노트 v1.147과 같은 문제).
   - 도감 맨 끝에 '🐝 꿀벌' 탭(꽃밭을 한 번이라도 찾은 뒤 나타나요): 4칸(토끼풀꽃·유채꽃·해바라기 + 라벤더).
     · 찾은 꽃밭: 옆에서 본 꽃밭(하늘·풀밭·꽃·날아다니는 꿀벌) 그림 + 이름 + 찾은 수 + 꽃 키
     · 아직 못 찾은 칸: 어두운 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 꿀벌 노트 n/4 막대, 찾은 꽃밭 n곳, 오늘 n/2, 지금 상태(근처 벌통 / 밤 / 벌통 없는 지역 / 낮에 숲 땅 살피기),
       근처에 아직 춤을 안 본 벌통이 있으면 '🐝 벌통 찾기' 버튼, 꿀벌 춤 박사 업적 칸, 춤 읽는 법 한 줄과 다시 고른 화살표 수.
   - 카드를 누르면 크게 보기(벌집 안 그림·이야기·이름·찾은 수·처음 찾은 날·이 꽃밭을 알리는 춤 방향).
     '▶ 8자 춤 보기'를 누르면 벌집 안에서 꿀벌이 그 꽃밭 쪽으로 엉덩이를 흔들며 8자 춤을 세 번 춰요(약 8초, 찾은 꽃밭만).
     움직임은 JS 타이머로 그려요(느린 화면에서도 진행).
   - 길잡이 '📖 꿀벌 노트 n/4'(1가지 이상 찾고 다 찾기 전).
   - 저장: 형식 v13 그대로. v1.148의 save.trk.bw1148 {k:처음 찾은 날, c:찾은 수, N, w:틀린 수}를 읽기만 해요. 탭을 열어도 저장 안 해요.
*/
const BN1149={opened:0,big:null,force:false,err:null,playT:0,t0:0,tm:0,pos:null,n:{go:0,open:0,play:0,step:0}};
const BNH1149={clover:'하얀 동그란 꽃 · 풀밭에 낮게 피어요',rape:'노란 꽃 · 꿀이 많은 봄꽃이에요',sun:'키 큰 노란 꽃 · 큰 꽃이 해를 봐요',lav:'아주 가끔 · 보랏빛 향기 나는 꽃밭이에요'};
const BNT1149={clover:'낮게 피는 꽃',rape:'무릎 높이 꽃',sun:'키 큰 꽃',lav:'보랏빛 꽃 이삭'};
/* 노트에서 보여 주는 춤 방향(0~7, 해 쪽에서 시계 방향 45°씩) — 꽃밭마다 하나씩 정해 둬요 */
const BNK1149={clover:2,rape:7,sun:1,lav:5};/* 해 쪽(0)은 벌집 위 해 그림과 겹쳐서 안 써요 */
const BN_CYC1149=3;
function bnErr1149(e){if(!BN1149.err){BN1149.err=String(e&&e.stack||e);console.warn('bn1149',e);}}
function bnRegOk1149(){try{return csRegOk1126();}catch(e){return false;}}
function bnHex1149(c){return '#'+(c>>>0).toString(16).padStart(6,'0');}
/* 읽기만 */
function bnState1149(){const r=bwRec1148()||{};const L=BWK1148.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of BW1148.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=bwPlaceOk1148();}catch(e){}
  return{L,kinds:L.filter(x=>x.known).length,N:bwN1148(),w:+r.w||0,today:bwToday1148(),bonus:bwBonusToday1148(),near,undone,place,regOk:bnRegOk1149(),night:!!isNight,all:L.every(x=>x.known)};}
function bnShow1149(){try{return BN1149.force||bwKinds1148()>0;}catch(e){return false;}}
function bnTab1149(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="bw1149"]')||!bnShow1149())return;const s=bnState1149();
  tb.insertAdjacentHTML('beforeend',`<button data-r="bw1149" class="bnT1149${dexReg==='bw1149'?' on':''}">🐝 꿀벌<small>${s.kinds}/${BWK1148.length}</small></button>`);}
/* 꽃 한 송이(줄기 아래 끝 = x,y) */
const BNX1149=[9,20,31,42,53,64,75,86,95],BNJ1149=[0.9,1.1,0.8,1.05,0.95,1.15,0.85,1,0.92];
function bnFlower1149(K,known,x,y,j){const st=known?'#4e8a3a':'#48443e',fc=known?bnHex1149(K.col):'#5a5650',c2=known?bnHex1149(K.c2):'#5a5650',
  da=known?'':' stroke-dasharray="1.4 1.2"',ol=known?'':' stroke="#8a8278" stroke-width=".4"';let g='';
  if(K.id==='clover'){const h=9*j;g+=`<path d="M${x} ${y} q1 -${(h/2).toFixed(1)} 0 -${h.toFixed(1)}" stroke="${st}" stroke-width="1" fill="none"${da}/>`;
    if(known)for(const a of [-1,1])g+=`<ellipse cx="${x+a*2.6}" cy="${y-2.4}" rx="2.2" ry="1.4" fill="#5a9a3a"/>`;
    g+=`<circle cx="${x}" cy="${(y-h-2.4).toFixed(1)}" r="3.2" fill="${fc}"${ol}${da}/>`;if(known)g+=`<circle cx="${x+0.8}" cy="${(y-h-1.4).toFixed(1)}" r="1.5" fill="${c2}" opacity=".7"/>`;}
  else if(K.id==='rape'){const h=22*j;g+=`<path d="M${x} ${y} q-1.5 -${(h/2).toFixed(1)} 0 -${h.toFixed(1)}" stroke="${st}" stroke-width="1.1" fill="none"${da}/>`;
    if(known)g+=`<path d="M${x} ${(y-h*0.4).toFixed(1)} q3 -1 4 -4" stroke="#5a9a3a" stroke-width="1.4" fill="none"/>`;
    for(const [dx,dy] of [[0,-1],[-2.4,0.6],[2.4,0.6],[-1.2,2.4],[1.2,2.4]])g+=`<circle cx="${(x+dx).toFixed(1)}" cy="${(y-h-2+dy).toFixed(1)}" r="1.9" fill="${fc}"${ol}${da}/>`;}
  else if(K.id==='sun'){const h=34*j;g+=`<path d="M${x} ${y} V${(y-h).toFixed(1)}" stroke="${st}" stroke-width="1.6"${da}/>`;
    if(known)g+=`<path d="M${x} ${(y-h*0.45).toFixed(1)} q-5 -1 -6 -5 q4 0 6 5" fill="#5a9a3a"/>`;
    const cy=y-h-5;if(known)for(let i=0;i<12;i++){const a=i*Math.PI/6;g+=`<ellipse cx="${(x+Math.cos(a)*5.4).toFixed(1)}" cy="${(cy+Math.sin(a)*5.4).toFixed(1)}" rx="2.6" ry="1.2" fill="${fc}" transform="rotate(${i*30} ${(x+Math.cos(a)*5.4).toFixed(1)} ${(cy+Math.sin(a)*5.4).toFixed(1)})"/>`;}
    else g+=`<circle cx="${x}" cy="${cy.toFixed(1)}" r="7.6" fill="${fc}"${ol}${da}/>`;
    g+=`<circle cx="${x}" cy="${cy.toFixed(1)}" r="3.4" fill="${c2}"${known?'':ol}/>`;}
  else{const h=18*j;g+=`<path d="M${x} ${y} V${(y-h).toFixed(1)}" stroke="${st}" stroke-width="1"${da}/>`;
    for(let i=0;i<5;i++)g+=`<ellipse cx="${x}" cy="${(y-h-i*2.6).toFixed(1)}" rx="${(2-i*0.25).toFixed(2)}" ry="1.6" fill="${i%2?c2:fc}"${ol}${da}/>`;}
  return g;}
function bnBees1149(){return [[30,22,40],[70,30,-30]].map(([x,y,a])=>bwBeeSvg1148('bnFb1149',`translate(${x} ${y}) rotate(${a}) scale(.5)`)).join('');}
/* 옆에서 본 꽃밭 */
function bnPatch1149(K,known){let g='';
  if(known)g+=`<defs><linearGradient id="bnsk1149" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfeaf6"/><stop offset="1" stop-color="#f4f8e4"/></linearGradient>
<linearGradient id="bngr1149" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc46a"/><stop offset="1" stop-color="#5a8a3a"/></linearGradient></defs>`;
  g+=`<rect x="0" y="0" width="100" height="62" fill="${known?'url(#bnsk1149)':'#2a2e30'}"/>`;
  if(known)g+=`<circle cx="88" cy="11" r="5" fill="#ffdf5a" stroke="#e8a83a" stroke-width=".8"/>`;
  g+=`<path d="M0 62 Q25 58 50 61 T100 60 V90 H0 Z" fill="${known?'url(#bngr1149)':'#30383c'}"/>`;
  const big=K.id==='sun',xs=big?BNX1149.filter((_,i)=>i%2===0):BNX1149;
  xs.forEach((x,i)=>{const back=i%2===1&&!big,y=back?72:82;g+=bnFlower1149(K,known,x,y,BNJ1149[(i*3)%BNJ1149.length]*(back?0.85:1));});
  if(known)g+=bnBees1149();else g+=`<text x="50" y="26" text-anchor="middle" font-size="18" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
  return `<svg viewBox="0 0 100 90" aria-hidden="true" class="bnS1149">${g}</svg>`;}
/* 벌집 안(크게 보기): 위 = 해 쪽, 흔들며 가는 쪽 끝에 그 꽃 */
function bnHive1149(K){const k=BNK1149[K.id]||0,th=k*Math.PI/4,ux=Math.sin(th),uy=-Math.cos(th),fx=(ux*49).toFixed(1),fy=(uy*49).toFixed(1);
  const fc=bnHex1149(K.col),c2=bnHex1149(K.c2);
  return `<svg viewBox="-62 -62 124 124" aria-hidden="true" class="bnS1149 bnHv1149"><rect x="-62" y="-62" width="124" height="124" rx="12" class="bwBg"/><g class="bwHx">${bwHex1148()}</g>`+
    `<g class="bwSun" transform="translate(0 -52)"><circle r="5.5"/><path d="M0 -9V-7.4M0 7.4V9M-9 0H-7.4M7.4 0H9M-6.4 -6.4L-5.2 -5.2M5.2 5.2L6.4 6.4M-6.4 6.4L-5.2 5.2M5.2 -5.2L6.4 -6.4"/></g>`+
    `<text class="bwUp" x="0" y="-40" text-anchor="middle">위 = 해 쪽</text>`+
    `<line class="bnTr1149" x1="${(-22*ux).toFixed(1)}" y1="${(-22*uy).toFixed(1)}" x2="${(40*ux).toFixed(1)}" y2="${(40*uy).toFixed(1)}"/>`+
    `<g class="bnFw1149" transform="translate(${fx} ${fy})"><circle r="7" fill="#5a9a3a" stroke="#fff8e0" stroke-width="1"/>${[0,1,2,3,4].map(i=>{const a=i*Math.PI*2/5;return `<circle cx="${(Math.cos(a)*3).toFixed(1)}" cy="${(Math.sin(a)*3).toFixed(1)}" r="2.3" fill="${fc}"/>`;}).join('')}<circle r="1.6" fill="${c2}"/></g>`+
    [[-44,30,70],[44,34,-110],[-40,-14,120]].map(([x,y,a])=>bwBeeSvg1148('bwF',`translate(${x} ${y}) rotate(${a})`)).join('')+
    bwBeeSvg1148('bwD bnD1149',`translate(0 0) rotate(${k*45})`)+`</svg>`;}
function bnCard1149(x){const K=x.K;
  if(x.known)return `<button class="bnC1149 ok${K.rare?' em':''}" data-bn1149="${x.i}">${bnPatch1149(K,true)}<b>${K.nm}밭</b><small>${x.c?`${x.c}번 찾음`:'찾았어요'} · ${BNT1149[K.id]||''}</small></button>`;
  return `<button class="bnC1149 no" data-bn1149="${x.i}">${bnPatch1149(K,false)}<b>❓ 아직 못 찾은 꽃밭</b><small>${BNH1149[K.id]||''}</small></button>`;}
function bnFmtD1149(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
function renderBn1149(base){try{
  bnStop1149();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('bw1149on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on','df1145on','db1147on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));bnTab1149();const tb=$('#dTabs').querySelector('[data-r="bw1149"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=bnState1149(),a=typeof ACH_BY!=='undefined'&&ACH_BY.bw4,M=BWK1148.length;
  const now1=!s.regOk?'🌍 이 지역엔 벌통이 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 꿀벌은 낮에 꽃밭을 오가요.'
    :s.undone?'🐝 지금 근처에 벌통이 있어요! 가까이 가서 꿀벌 8자 춤을 봐요.'
    :s.place?'🌳 낮에 숲·물가에서 나무 벌통을 찾아봐요. 꿀벌이 붕붕 날아다녀요.':'🌳 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="bnIntro1149">🐝 꿀벌 노트 · ${s.kinds}/${M} · 찾은 꽃밭 ${s.N}곳 · 오늘 ${Math.min(s.today,BW_GOAL1148)}/${BW_GOAL1148}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 벌통 ${BW_GOAL1148}곳에서 꽃밭을 찾으면 🪙${BW_RW1148} ✨1.`}</small>
  <div class="bnBar1149"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="bnMs1149"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 꿀벌 춤 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-bn1149go="1">🐝 벌통 찾기</button>':''}</div>
  <div class="bnSafe1149">🐝 춤 읽는 법: 벌집 위쪽 = 해 쪽, 엉덩이를 흔들며 똑바로 가는 쪽 = 꽃밭이에요.${s.w?` 다시 고른 화살표 ${s.w}번.`:''}</div></div>`;
  h+=`<div class="bnG1149">${s.L.map(bnCard1149).join('')}</div>`;
  if(BN1149.big!=null&&s.L[BN1149.big]){const x=s.L[BN1149.big],K=x.K,k=BNK1149[K.id]||0;
    const sub=x.known?[x.c?`${x.c}번 찾음`:'',x.f?`처음 찾은 날 ${bnFmtD1149(x.f)}`:'',BNT1149[K.id]||''].filter(Boolean).join(' · '):`힌트: ${BNH1149[K.id]||''}`;
    h+=`<div class="bnBig1149 ${x.known?'ok':'no'}" data-bnbig="${BN1149.big}" data-k="${k}">${x.known?bnHive1149(K):bnPatch1149(K,false)}<div><b>${x.known?'🌼 '+K.nm+'밭':'❓ 아직 못 찾은 꽃밭'}<small>${sub}</small></b>
      <p>${x.known?K.fact:K.rare?'낮에 숲·물가 벌통에서 꿀벌 춤을 자꾸 보다 보면, 아주 가끔 꿀벌이 보랏빛 꽃밭을 알려 줘요.':`낮에 숲·물가에서 나무 벌통을 찾아요. ${BW_NEAR1148}m 안에서 꿀벌 춤을 보고, 엉덩이를 흔들며 간 쪽 화살표를 골라요.`}</p>
      ${x.known?`<div class="bnDir1149">🧭 이 춤은 <b>${BW_DIR1148[k]}</b>에 ${K.nm}밭이 있다는 뜻이에요</div>`:''}
      <div class="bnBtns1149">${x.known?'<button data-bnp1149="1">▶ 8자 춤 보기</button>':''}<button data-bnx1149="1">닫기</button></div></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 꽃밭 ${s.kinds}/${M} · 찾은 꽃밭 ${s.N}곳`;
  BN1149.opened++;}catch(e){bnErr1149(e);}}
{const _rd1149=renderDex;renderDex=function(){document.body.classList.toggle('bw1149on',dexReg==='bw1149');if(dexReg!=='bw1149')bnStop1149();
  if(dexReg==='bw1149'){renderBn1149(_rd1149);return;}
  _rd1149.apply(this,arguments);try{bnTab1149();}catch(e){bnErr1149(e);}};}
/* 8자 춤 보기: v1.148 춤 자리 계산(bwDancePos1148)을 그대로 써서 세 바퀴, JS 타이머로 그려요 */
function bnPose1149(b,ms){const k=+b.dataset.k||0,D=b.querySelector('.bnD1149'),Tr=b.querySelector('.bnTr1149');if(!D)return null;
  const q=ms<0?{x:0,y:0,a:k*45,wag:0}:bwDancePos1148(k,ms);D.setAttribute('transform',`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${q.a.toFixed(0)})`);
  if(Tr)Tr.style.opacity=q.wag?'0.9':'0.35';b.classList.toggle('wag',!!q.wag);BN1149.pos={k,x:+q.x.toFixed(1),y:+q.y.toFixed(1),wag:q.wag,ms:Math.round(ms)};return BN1149.pos;}
function bnStop1149(){if(BN1149.tm){clearInterval(BN1149.tm);BN1149.tm=0;}document.querySelectorAll('.bnBig1149.lay').forEach(el=>{el.classList.remove('lay','wag');try{bnPose1149(el,-1);}catch(e){}});}
function bnPlay1149(){const b=document.querySelector('.bnBig1149.ok');if(!b)return false;bnStop1149();BN1149.n.play++;BN1149.playT=BN1149.t0=performance.now();b.classList.add('lay');try{sfx('tap');}catch(e){}
  const end=BN_CYC1149*BW_CYC1148;
  BN1149.tm=setInterval(()=>{try{if(!b.isConnected){bnStop1149();return;}const ms=performance.now()-BN1149.t0;BN1149.n.step++;
    if(ms>=end){bnStop1149();return;}bnPose1149(b,ms);}catch(e){bnErr1149(e);bnStop1149();}},40);
  bnPose1149(b,0);return true;}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='bw1149')return;const t=e.target;try{
  const g=t.closest('button[data-bn1149go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}BN1149.n.go++;bnStop1149();closeDex();goGo1300('bw1148');return;}
  const m=t.closest('button[data-bnp1149]');if(m){e.stopPropagation();bnPlay1149();return;}
  const x=t.closest('button[data-bnx1149]');if(x){e.stopPropagation();BN1149.big=null;renderDex();return;}
  const c=t.closest('button[data-bn1149]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.bn1149;BN1149.big=BN1149.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.bnBig1149');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){bnErr1149(err);}});
function openBn1149(){try{bagP.classList.remove('open');}catch(e){}BN1149.big=null;BN1149.n.open++;dexReg='bw1149';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 움직임도 멈춰요 */
{const _cd1149=closeDex;closeDex=function(){bnStop1149();return _cd1149.apply(this,arguments);};}
/* 길잡이 */
{const _gg1149=goGo1300;goGo1300=function(go){if(go==='dex:bw1149'){$('#quest').classList.remove('on');G1300.go++;openBn1149();return;}return _gg1149.apply(this,arguments);};}
{const _g1149=goals1300;goals1300=function(){const G=_g1149.apply(this,arguments);try{const s=bnState1149();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='bwbook1149')){const it={k:'bwbook1149',t:`📖 꿀벌 노트 ${s.kinds}/${BWK1148.length}`,sub:'찾은 꽃밭 그림과 8자 춤, 못 찾은 꽃밭 힌트를 볼 수 있어요',r:s.kinds/BWK1148.length,rw:'',btn:'노트',go:'dex:bw1149'};
    let j=-1;for(const k of ['bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){bnErr1149(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{BN1149:{get:()=>BN1149,configurable:true},bnState1149:{value:bnState1149,configurable:true},
  openBn1149:{value:openBn1149,configurable:true},bnPlay1149:{value:bnPlay1149,configurable:true},bnStop1149:{value:bnStop1149,configurable:true},
  bnAt1149:{value:ms=>{const b=document.querySelector('.bnBig1149.ok');return b?bnPose1149(b,ms):null;},configurable:true},BNK1149:{value:BNK1149,configurable:true},
  goals1149:{value:()=>goals1300(),configurable:true},goGo1149:{value:g=>goGo1300(g),configurable:true},closeDex1149:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="bn1149s">
#dTabs button.bnT1149{background:linear-gradient(135deg,#d89a1a,#6a9a2a);color:#fff}#dTabs button.bnT1149.on{outline:3px solid #fff2b8}
body.bw1149on .dfl,body.bw1149on .fl120,body.bw1149on .sl126{display:none!important}
body .bnIntro1149{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#b8781a,#5a8a2a)!important;grid-column:1/-1}
body .bnIntro1149 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .bnIntro1149 .bnBar1149{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .bnIntro1149 .bnBar1149 i{display:block;height:100%;background:linear-gradient(90deg,#fff2b8,#ffc83a);border-radius:99px}
body .bnIntro1149 .bnMs1149{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .bnIntro1149 .bnMs1149 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .bnIntro1149 .bnMs1149 span.ok{background:#fff8e0;color:#5a3a10}body .bnIntro1149 .bnMs1149 span b{display:block;font-size:12px;opacity:.9}
body .bnIntro1149 .bnMs1149 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .bnIntro1149 .bnSafe1149{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.18);border-radius:var(--r-sm,12px);padding:4px 8px}
.bnG1149{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.bnC1149{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#fffaf0,#f2e2bc);color:#4a3418;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.bnC1149 svg,.bnBig1149 svg{width:100%;max-width:120px;height:auto;aspect-ratio:100/90;border-radius:12px}
.bnBig1149 svg.bnHv1149{aspect-ratio:1/1}
.bnC1149 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#6a5030;text-align:center}
.bnC1149.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #9a74d4}
.bnC1149.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.bnC1149.no small{color:#c8d2d6}
.bnBig1149{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#fffaf0,#f0dcae);color:#4a3418;margin-top:8px}
.bnBig1149.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.bnBig1149 svg{flex:0 0 36%;max-width:190px}.bnBig1149>div{flex:1 1 auto;min-width:0}
.bnBig1149 b{font:17px/1.3 'Jua',sans-serif}.bnBig1149 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.bnBig1149 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.bnBig1149 .bnDir1149{margin:0 0 8px;background:rgba(255,255,255,.7);border-radius:10px;padding:4px 8px;font:13.5px/1.4 'Gowun Dodum',sans-serif}.bnBig1149 .bnDir1149 b{font:14px 'Jua',sans-serif}
.bnBig1149 .bnBtns1149{display:flex;gap:8px;flex-wrap:wrap}
.bnBig1149 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#8a5a1a;color:#fff;font:15px 'Jua',sans-serif}
.bnBig1149 button[data-bnp1149]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.bnBig1149.lay svg{box-shadow:0 0 0 3px #ffc83a}
.bnS1149 .bwBg{fill:#e2a93a}.bnS1149 .bwHx polygon{fill:#f2c75a;stroke:#c98f22;stroke-width:.8}
.bnS1149 .bwSun circle{fill:#ffdf5a;stroke:#e07a1a;stroke-width:1.4}.bnS1149 .bwSun path{stroke:#e07a1a;stroke-width:1.6;stroke-linecap:round}
.bnS1149 .bwUp{font:7px 'Gowun Dodum',system-ui,sans-serif;fill:#6a4410}
.bnS1149 .bnTr1149{stroke:#fff;stroke-width:2.4;stroke-dasharray:3 3;stroke-linecap:round;opacity:.35}
.bnS1149 .bwWg ellipse{fill:#fff;opacity:.75;stroke:#a8b8c8;stroke-width:.5}.bnS1149 .bwBd{fill:#f0c02c;stroke:#3a2a10;stroke-width:.7}.bnS1149 .bwSt{fill:#2a1e10}.bnS1149 .bwHd{fill:#2a1e10}
.bnS1149 .bwF{opacity:.78}.bnS1149 .bwD .bwBd{fill:#ffd23a;stroke-width:1}
.bnBig1149.wag .bnFw1149{filter:drop-shadow(0 0 3px #fff)}
@media (max-height:500px){
body .bnIntro1149{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .bnIntro1149::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-bnIntro) .bnIntro1149 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-bnIntro) .bnIntro1149 .bnSafe1149{display:none}
body:not(.ibo-bnIntro) .bnIntro1149 .bnBar1149{display:none}
body.ibo-bnIntro .bnIntro1149::after{content:'▴'}
.bnG1149{grid-template-columns:repeat(4,minmax(0,1fr))}.bnC1149{padding:6px 4px 8px;font-size:14px}.bnC1149 svg{max-width:84px}.bnC1149 small{font-size:11.5px}
.bnBig1149 svg{max-width:150px}
}
@media (max-width:520px){.bnG1149{grid-template-columns:repeat(2,minmax(0,1fr))}.bnBig1149{flex-direction:column;align-items:stretch}.bnBig1149 svg{max-width:none;width:auto;height:180px;max-height:180px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.bnIntro1149'))return;document.body.classList.toggle('ibo-bnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
