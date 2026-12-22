/* ================= v1.155 수액 나무 노트 (🔦 밤 수액 나무 손전등 찾기 이어서, C4) =================
   - v1.154에서 밤 수액 나무를 손전등으로 비춰 곤충을 찾게 했지만, 찾은 곤충은 알림과 업적 숫자로만 잠깐 보였어요.
     어떤 곤충을 몇 번 만났는지, 아직 못 찾은 곤충은 무엇인지, 다시 손전등으로 비춰 볼 곳이 없었어요(애벌레 노트 v1.153과 같은 문제).
   - 도감 맨 끝에 '🔦 수액' 탭(수액 나무에서 곤충을 한 번이라도 찾은 뒤 나타나요): 6칸(넓적사슴벌레·장수풍뎅이·톱사슴벌레·흰점박이꽃무지·뒷날개나방 + 왕사슴벌레).
     · 찾은 곤충: 나무껍질 위 곤충 그림 + 이름 + 몸 크기 + 본 수
     · 아직 못 찾은 칸: 어두운 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 수액 나무 노트 n/6 막대, 비춰 본 나무 n그루, 오늘 n/2, 지금 상태(근처 나무 / 낮 / 숲 없는 지역 / 밤 숲 걷기),
       근처에 아직 안 비춘 수액 나무가 있으면 '🔦 수액 나무 찾기' 버튼, 수액 나무 탐정 업적 칸, 가장 자주 온 손님 한 줄.
   - 카드를 누르면 크게 보기(이름·크기·본 수·처음 본 날·이야기). 찾은 곤충이면 '🔦 다시 비춰 보기' 놀이:
     깜깜한 나무 줄기 그림 어딘가에 그 곤충 한 마리가 숨어 있고, 손가락으로 문질러(마우스는 그냥 움직여) 비추면 찾아요.
     6초 동안 못 찾으면 눈이 반짝 빛나요. 찾으면 '또 숨기'로 다른 자리에 다시 숨겨요. 움직임은 실제 시간 JS 타이머(느린 화면에서도 똑같이).
   - 길잡이 '📖 수액 나무 노트 n/6'(1가지 이상 찾고 다 찾기 전).
   - 저장: 형식 v13 그대로. v1.154의 save.trk.sa1154 {k:처음 본 날, c:본 수, N}을 읽기만 해요. 탭을 열거나 다시 비춰 봐도 저장 안 해요.
*/
const SN1155={opened:0,big:null,force:false,err:null,tm:0,t0:0,lit:0,found:false,slot:0,tw:false,lt:{x:150,y:84},litMs:450,hintMs:6000,seq:0,
  n:{go:0,open:0,shine:0,find:0,again:0,hint:0,tick:0}};
const SNH1155={flat:'밤 수액 나무에서 가장 자주 만나요 · 넓적한 까만 몸',rhino:'머리에 큰 뿔이 난 힘센 곤충',saw:'붉은 갈색 몸 · 활처럼 휜 큰 턱',
  chafer:'구릿빛 몸에 하얀 점',moth:'나무껍질 색 날개 · 그 밑에 숨은 주황 날개',oo:'아주 가끔 · 굵은 큰 턱이 안으로 휘어요'};
/* 몸 크기(수컷 기준 대략)·한 줄 더 */
const SNX1155={flat:{len:'수컷 약 3~8cm',more:'낮에는 나무 구멍이나 껍질 틈에 숨어 쉬고, 밤에 나와요.'},
  rhino:{len:'수컷 약 4~8cm(뿔 포함)',more:'암컷은 뿔이 없어요. 애벌레는 썩은 나뭇잎 흙 속에서 자라요.'},
  saw:{len:'수컷 약 3~7cm',more:'몸이 큰 수컷일수록 큰 턱이 더 길고 활처럼 휘어요.'},
  chafer:{len:'약 2~2.5cm',more:'수액뿐 아니라 잘 익은 과일도 좋아해요. 낮에도 잘 날아다녀요.'},
  moth:{len:'날개 편 길이 약 6~8cm',more:'놀라면 앞날개를 펴서 주황 뒷날개를 확 보여 줘요. 깜짝 놀라게 하는 거예요.'},
  oo:{len:'수컷 약 3~7cm',more:'겁이 많아서 낮에는 나무 깊은 구멍 속에 숨어 잘 안 나와요.'}};
const SN_LR1155=36;
function snErr1155(e){if(!SN1155.err){SN1155.err=String(e&&e.stack||e);console.warn('sn1155',e);}}
function snRegOk1155(){try{return csRegOk1126();}catch(e){return false;}}
/* 읽기만 */
function snState1155(){const r=saRec1154()||{};const L=SAK1154.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of SA1154.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=saPlaceOk1154();}catch(e){}
  let top=null;for(const x of L)if(x.known&&x.c>0&&(!top||x.c>top.c))top=x;
  return{L,kinds:L.filter(x=>x.known).length,N:saN1154(),today:saToday1154(),bonus:saBonusToday1154(),near,undone,place,regOk:snRegOk1155(),night:!!isNight,all:L.every(x=>x.known),top};}
function snShow1155(){try{return SN1155.force||saKinds1154()>0;}catch(e){return false;}}
function snTab1155(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="sa1155"]')||!snShow1155())return;const s=snState1155();
  tb.insertAdjacentHTML('beforeend',`<button data-r="sa1155" class="snT1155${dexReg==='sa1155'?' on':''}">🔦 수액<small>${s.kinds}/${SAK1154.length}</small></button>`);}
/* ---------- 카드 그림(64×50): 나무껍질 위 곤충(위에서 본 모습) ---------- */
function snDarkBug1155(K){const D='#3c4244',k=Object.assign({},K,{body:D,jaw:D,spot:D,hind:D});return saBugSvg1154(k).replace(/#fff|#000|#3a2e22|#4a3c2c/g,D);}
function snCardSvg1155(K,known){const bg=known?'#5a4030':'#2a2e30',ln=known?'#4a3424':'#33383a';let s=`<rect x="0" y="0" width="64" height="50" rx="8" fill="${bg}"/>`;
  for(let i=0;i<5;i++){const x=6+i*13;s+=`<path d="M${x} 0 C${x-3} 16 ${x+4} 32 ${x-1} 50" stroke="${ln}" stroke-width="2" fill="none"/>`;}
  if(known)s+=`<ellipse cx="54" cy="40" rx="4" ry="6" fill="#a8600e" opacity=".85"/><path d="M53 36 L53 43" stroke="#f0b048" stroke-width="1.2" stroke-linecap="round"/>`;
  s+=`<g transform="translate(30 27) scale(.62)">${known?saBugSvg1154(K):snDarkBug1155(K)}</g>`;
  if(!known)s+=`<text x="50" y="20" text-anchor="middle" font-size="15" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
  return `<svg class="snS1155" viewBox="0 0 64 50" aria-hidden="true">${s}</svg>`;}
function snCard1155(x){const K=x.K,X=SNX1155[K.id]||{};
  if(x.known)return `<button class="snC1155 ok${K.rare?' em':''}" data-sn1155="${x.i}">${snCardSvg1155(K,true)}<b>${K.nm}</b><small>📏 ${X.len||''} · ${x.c?`${x.c}번 봤어요`:'만났어요'}</small></button>`;
  return `<button class="snC1155 no" data-sn1155="${x.i}">${snCardSvg1155(K,false)}<b>❓ 아직 못 찾은 곤충</b><small>${SNH1155[K.id]||''}</small></button>`;}
function snFmtD1155(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
/* ---------- 다시 비춰 보기(300×170, 곤충 한 마리) ---------- */
function snSlot1155(){/* 수액 가운데(150,84)에서 65 이상 떨어진 v1.154 숨는 자리 중 하나, 지난번과 다른 곳 */
  const n=SAS1154.length;let i=Math.floor(Math.random()*n);if(i===SN1155.slot)i=(i+1+Math.floor(Math.random()*(n-1)))%n;return i;}
function snPlaySvg1155(K){const [x,y]=SAS1154[SN1155.slot],a=((SN1155.seq*53)%60)-30;
  return `<svg class="snP1155" viewBox="0 0 ${SA_W1154} ${SA_H1154}" aria-hidden="true"><defs><radialGradient id="snG1155"><stop offset="0" stop-color="#000"/><stop offset=".6" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>`+
    `<mask id="snM1155" maskUnits="userSpaceOnUse" x="0" y="0" width="${SA_W1154}" height="${SA_H1154}"><rect width="${SA_W1154}" height="${SA_H1154}" fill="#fff"/><circle class="snMc" cx="${SN1155.lt.x}" cy="${SN1155.lt.y}" r="${SN_LR1155}" fill="url(#snG1155)"/></mask></defs>`+
    `${saBark1154()}<g class="snBug" transform="translate(${x} ${y}) rotate(${a})">${saBugSvg1154(K)}</g>`+
    `<rect class="snDk" width="${SA_W1154}" height="${SA_H1154}" fill="#05070e" opacity="${SN1155.found?'.4':'.92'}" mask="url(#snM1155)"/>`+
    `<circle class="snLr" cx="${SN1155.lt.x}" cy="${SN1155.lt.y}" r="${SN_LR1155}" fill="none" stroke="#ffe9a0" stroke-opacity=".4" stroke-width="2"${SN1155.found?' display="none"':''}/>`+
    `<g class="snTw"></g><g class="snOk"></g></svg>`;}
function snCap1155(K){if(SN1155.found)return `🎉 ${K.nm} 찾았다! ${K.fact}`;if(SN1155.tw)return '✨ 어딘가 눈이 반짝했어요. 반짝이는 곳을 비춰 봐요';
  return `🔦 깜깜한 나무 어딘가에 ${K.nm}가 숨어 있어요. 손가락으로 문질러 비춰 봐요`;}
function snBigK1155(){return SN1155.big!=null&&SAK1154[SN1155.big]&&saKnown1154(SAK1154[SN1155.big].id)?SAK1154[SN1155.big]:null;}
function snDraw1155(){const b=document.querySelector('.snBig1155.ok');const K=snBigK1155();if(!b||!K)return;
  const L=SN1155.lt;for(const c of b.querySelectorAll('.snMc,.snLr')){c.setAttribute('cx',L.x.toFixed(1));c.setAttribute('cy',L.y.toFixed(1));}
  const dk=b.querySelector('.snDk');if(dk)dk.setAttribute('opacity',SN1155.found?'.4':'.92');const lr=b.querySelector('.snLr');if(lr){if(SN1155.found)lr.setAttribute('display','none');else lr.removeAttribute('display');}
  const [x,y]=SAS1154[SN1155.slot];const tw=b.querySelector('.snTw');if(tw)tw.innerHTML=SN1155.tw&&!SN1155.found?`<g class="snStar" transform="translate(${x-4} ${y-12})"><path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6Z" fill="#fff6c0"/></g><g class="snStar" transform="translate(${x+5} ${y-12})"><path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6Z" fill="#fff6c0"/></g>`:'';
  const ok=b.querySelector('.snOk'),a=((SN1155.seq*53)%60)-30;if(ok)ok.innerHTML=SN1155.found?`<circle cx="${x}" cy="${y}" r="25" fill="#ffe9a0" opacity=".28"/><g transform="translate(${x} ${y}) rotate(${a})">${saBugSvg1154(K)}</g><circle cx="${x}" cy="${y}" r="24" fill="none" stroke="#9ee07a" stroke-width="2.6"/><text x="${x<80?x-22:x>220?x+22:x}" y="${y>110?y-28:y+38}" text-anchor="${x<80?'start':x>220?'end':'middle'}" font-size="15" font-family="Jua,system-ui,sans-serif" fill="#f4ffe8" stroke="#10140c" stroke-width="3" paint-order="stroke">${K.nm}</text>`:'';
  const C=b.querySelector('.snCap1155');if(C)C.textContent=snCap1155(K);b.classList.toggle('got',SN1155.found);
  const A=b.querySelector('[data-sna1155]');if(A)A.textContent=SN1155.found?'🔁 또 숨기':'🔦 처음부터 다시';}
function snShine1155(x,y){SN1155.lt={x:Math.max(0,Math.min(SA_W1154,+x||0)),y:Math.max(0,Math.min(SA_H1154,+y||0))};SN1155.n.shine++;snDraw1155();}
function snAgain1155(){const K=snBigK1155();if(!K)return false;SN1155.n.again++;SN1155.seq++;SN1155.slot=snSlot1155();SN1155.found=false;SN1155.tw=false;SN1155.lit=0;SN1155.t0=performance.now();SN1155.lt={x:150,y:84};
  const sv=document.querySelector('.snBig1155.ok .snP1155');if(sv)sv.outerHTML=snPlaySvg1155(K);snDraw1155();snStart1155();return true;}
let snT01155=0;
function snTick1155(){try{const b=document.querySelector('.snBig1155.ok');if(!b||!b.isConnected||dexReg!=='sa1155'||!$('#dex.on')){snStop1155();return;}
  const t=performance.now(),dt=snT01155?Math.min(200,t-snT01155):0;snT01155=t;if(SN1155.found)return;SN1155.n.tick++;
  const [x,y]=SAS1154[SN1155.slot],on=Math.hypot(SN1155.lt.x-x,SN1155.lt.y-y)<SN_LR1155*0.65;SN1155.lit=on?SN1155.lit+dt:Math.max(0,SN1155.lit-dt*0.5);
  if(SN1155.lit>=SN1155.litMs){SN1155.found=true;SN1155.tw=false;SN1155.n.find++;try{sfx('ok');}catch(e){}snDraw1155();return;}
  if(!SN1155.tw&&t-SN1155.t0>SN1155.hintMs){SN1155.tw=true;SN1155.n.hint++;snDraw1155();}}catch(e){snErr1155(e);snStop1155();}}
function snStart1155(){if(SN1155.tm)return;snT01155=0;SN1155.tm=setInterval(snTick1155,60);}
function snStop1155(){if(SN1155.tm){clearInterval(SN1155.tm);SN1155.tm=0;}}
function snBig1155(x){const K=x.K,X=SNX1155[K.id]||{};
  const sub=x.known?[`📏 ${X.len||''}`,x.c?`${x.c}번 봤어요`:'',x.f?`처음 본 날 ${snFmtD1155(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${SNH1155[K.id]||''}`;
  if(!x.known)return `<div class="snBig1155 no" data-snbig="${x.i}">${snCardSvg1155(K,false)}<div><b>❓ 아직 못 찾은 곤충<small>${sub}</small></b>
    <p>${K.rare?'밤 수액 나무를 자꾸 비춰 보다 보면, 아주 가끔 굵은 큰 턱을 가진 귀한 사슴벌레가 와 있어요.':`밤에 숲·물가에서 수액이 반짝이는 참나무를 찾아요. ${SA_NEAR1154}m 안에서 '손전등으로 비춰 보기'를 누르고 깜깜한 줄기를 문질러 봐요.`}</p>
    <div class="snBtns1155"><button data-snx1155="1">닫기</button></div></div></div>`;
  return `<div class="snBig1155 ok${SN1155.found?' got':''}" data-snbig="${x.i}">${snPlaySvg1155(K)}<div><b>🔦 ${K.nm}<small>${sub}</small></b>
    <p>${K.fact} ${X.more||''}</p><div class="snCap1155">${snCap1155(K)}</div>
    <div class="snBtns1155"><button data-sna1155="1">${SN1155.found?'🔁 또 숨기':'🔦 처음부터 다시'}</button><button data-snx1155="1">닫기</button></div></div></div>`;}
function renderSn1155(base){try{
  snStop1155();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('sa1155on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on','df1145on','db1147on','bw1149on','fg1151on','cp1153on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));snTab1155();const tb=$('#dTabs').querySelector('[data-r="sa1155"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=snState1155(),a=typeof ACH_BY!=='undefined'&&ACH_BY.sa6,M=SAK1154.length;
  const now1=!s.regOk?'🌍 이 지역엔 수액 나무가 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :!s.night?'☀️ 지금은 낮이에요. 수액 나무 손님은 밤에 모여요. 밤이 되면 숲·물가에서 반짝이는 나무를 찾아봐요.'
    :s.undone?'🔦 지금 근처에 수액 나무가 있어요! 가까이 가서 손전등으로 비춰 봐요.'
    :s.place?'🌳 밤 숲·물가를 걸으면 수액이 반짝이는 참나무가 나타나요.':'🌳 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="snIntro1155">🔦 수액 나무 노트 · ${s.kinds}/${M} · 비춰 본 나무 ${s.N}그루 · 오늘 ${Math.min(s.today,SA_GOAL1154)}/${SA_GOAL1154}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 수액 나무 ${SA_GOAL1154}그루를 비춰 보면 🪙${SA_RW1154} ✨1.`}</small>
  <div class="snBar1155"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="snMs1155"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 수액 나무 탐정<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&s.night?'<button data-sn1155go="1">🔦 수액 나무 찾기</button>':''}</div>
  <div class="snSafe1155">🌙 가장 자주 온 손님: ${s.top?`${s.top.K.nm}(${s.top.c}번)`:'아직 없어요'}. 카드를 누르면 손전등으로 다시 비춰 볼 수 있어요.</div></div>`;
  h+=`<div class="snG1155">${s.L.map(snCard1155).join('')}</div>`;
  if(SN1155.big!=null&&s.L[SN1155.big])h+=snBig1155(s.L[SN1155.big]);
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 수액 나무 곤충 ${s.kinds}/${M} · 비춰 본 나무 ${s.N}그루`;
  if(snBigK1155()&&!SN1155.found)snStart1155();
  SN1155.opened++;}catch(e){snErr1155(e);}}
{const _rd1155=renderDex;renderDex=function(){document.body.classList.toggle('sa1155on',dexReg==='sa1155');if(dexReg!=='sa1155')snStop1155();
  if(dexReg==='sa1155'){renderSn1155(_rd1155);return;}
  _rd1155.apply(this,arguments);try{snTab1155();}catch(e){snErr1155(e);}};}
/* 다시 비춰 보기 입력: 손가락은 누른 채로 끌기, 마우스는 그냥 움직여도 */
{let down=false;const g=$('#dGrid');
  const pt=(e)=>{const sv=e.target&&e.target.closest?e.target.closest('.snBig1155.ok svg.snP1155'):null;const el=sv||document.querySelector('.snBig1155.ok svg.snP1155');if(!el)return null;const r=el.getBoundingClientRect();if(r.width<2)return null;
    return {x:(e.clientX-r.left)/r.width*SA_W1154,y:(e.clientY-r.top)/r.height*SA_H1154,in:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};};
  g.addEventListener('pointerdown',e=>{try{if(dexReg!=='sa1155'||SN1155.found||!e.target.closest||!e.target.closest('svg.snP1155'))return;const p=pt(e);if(!p||!p.in)return;e.preventDefault();down=true;try{e.target.closest('svg.snP1155').setPointerCapture(e.pointerId);}catch(x){}snShine1155(p.x,p.y);snStart1155();}catch(x){snErr1155(x);}});
  g.addEventListener('pointermove',e=>{try{if(dexReg!=='sa1155'||SN1155.found)return;if(!down&&e.pointerType!=='mouse')return;const p=pt(e);if(!p)return;if(!down&&!p.in)return;snShine1155(p.x,p.y);}catch(x){snErr1155(x);}});
  const up=()=>{down=false;};g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up);}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='sa1155')return;const t=e.target;try{
  const g=t.closest('button[data-sn1155go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}SN1155.n.go++;snStop1155();closeDex();goGo1300('sa1154');return;}
  const a=t.closest('button[data-sna1155]');if(a){e.stopPropagation();try{sfx('tap');}catch(_){}snAgain1155();return;}
  const x=t.closest('button[data-snx1155]');if(x){e.stopPropagation();SN1155.big=null;snStop1155();renderDex();return;}
  const c=t.closest('button[data-sn1155]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.sn1155;
    if(SN1155.big===k)SN1155.big=null;else{SN1155.big=k;SN1155.seq++;SN1155.slot=snSlot1155();SN1155.found=false;SN1155.tw=false;SN1155.lit=0;SN1155.t0=performance.now();SN1155.lt={x:150,y:84};}
    renderDex();
    const sc=()=>{try{const b=document.querySelector('.snBig1155');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){snErr1155(err);}});
function openSn1155(){try{bagP.classList.remove('open');}catch(e){}SN1155.big=null;SN1155.n.open++;dexReg='sa1155';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 타이머도 멈춰요 */
{const _cd1155=closeDex;closeDex=function(){snStop1155();return _cd1155.apply(this,arguments);};}
/* 길잡이 */
{const _gg1155=goGo1300;goGo1300=function(go){if(go==='dex:sa1155'){$('#quest').classList.remove('on');G1300.go++;openSn1155();return;}return _gg1155.apply(this,arguments);};}
{const _g1155=goals1300;goals1300=function(){const G=_g1155.apply(this,arguments);try{const s=snState1155();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='sabook1155')){const it={k:'sabook1155',t:`📖 수액 나무 노트 ${s.kinds}/${SAK1154.length}`,sub:'찾은 곤충과 크기를 보고, 손전등으로 다시 비춰 볼 수 있어요',r:s.kinds/SAK1154.length,rw:'',btn:'노트',go:'dex:sa1155'};
    let j=-1;for(const k of ['sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){snErr1155(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{SN1155:{get:()=>SN1155,configurable:true},snState1155:{value:snState1155,configurable:true},
  openSn1155:{value:openSn1155,configurable:true},snShine1155:{value:snShine1155,configurable:true},snAgain1155:{value:snAgain1155,configurable:true},snTick1155:{value:snTick1155,configurable:true},
  snCardSvg1155:{value:snCardSvg1155,configurable:true},snSpot1155:{value:()=>SAS1154[SN1155.slot],configurable:true},
  goals1155:{value:()=>goals1300(),configurable:true},goGo1155:{value:g=>goGo1300(g),configurable:true},closeDex1155:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="sn1155s">
#dTabs button.snT1155{background:linear-gradient(135deg,#2a3a6a,#a8600e);color:#fff}#dTabs button.snT1155.on{outline:3px solid #ffe9a0}
body.sa1155on .dfl,body.sa1155on .fl120,body.sa1155on .sl126{display:none!important}
body .snIntro1155{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#1e2a52,#6a4a22)!important;grid-column:1/-1}
body .snIntro1155 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .snIntro1155 .snBar1155{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .snIntro1155 .snBar1155 i{display:block;height:100%;background:linear-gradient(90deg,#fff3c0,#f0b048);border-radius:99px}
body .snIntro1155 .snMs1155{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .snIntro1155 .snMs1155 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .snIntro1155 .snMs1155 span.ok{background:#fff6d8;color:#4a3010}body .snIntro1155 .snMs1155 span b{display:block;font-size:12px;opacity:.9}
body .snIntro1155 .snMs1155 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .snIntro1155 .snSafe1155{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.2);border-radius:var(--r-sm,12px);padding:4px 8px}
.snG1155{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.snC1155{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#fff8ec,#ecdcc0);color:#4a3418;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.snC1155>svg{width:100%;max-width:120px;height:auto;aspect-ratio:64/50;border-radius:12px}
.snC1155 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#6a4a2a;text-align:center}
.snC1155.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e8c23a}
.snC1155.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.snC1155.no small{color:#c8d2d6}
.snBig1155{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#fff8ec,#e8d4b0);color:#4a3418;margin-top:8px}
.snBig1155.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.snBig1155>svg{flex:0 0 48%;max-width:340px;width:100%;height:auto;aspect-ratio:300/170;border-radius:12px;touch-action:none;cursor:crosshair;box-shadow:0 0 0 3px #2a3a6a}
.snBig1155.no>svg{flex:0 0 30%;max-width:160px;aspect-ratio:64/50;box-shadow:none;cursor:default}
.snBig1155.got>svg{box-shadow:0 0 0 3px #9ee07a}
.snBig1155>div{flex:1 1 auto;min-width:0}
.snBig1155 b{font:17px/1.3 'Jua',sans-serif}.snBig1155 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.snBig1155 p{margin:6px 0;font:14px/1.5 'Gowun Dodum',sans-serif}
.snBig1155 .snCap1155{margin:0 0 8px;background:rgba(255,255,255,.75);border-radius:10px;padding:4px 8px;font:13.5px/1.4 'Gowun Dodum',sans-serif;min-height:2.8em}
.snBig1155.got .snCap1155{background:#eaffd8;font-family:'Jua',sans-serif}
.snBig1155 .snBtns1155{display:flex;gap:8px;flex-wrap:wrap}
.snBig1155 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#5a3a1a;color:#fff;font:15px 'Jua',sans-serif}
.snBig1155 button[data-sna1155]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.snP1155 .snStar{animation:snTw1155 .7s ease-in-out infinite alternate}@keyframes snTw1155{from{opacity:.25}to{opacity:1}}
@media (max-height:500px){
body .snIntro1155{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .snIntro1155::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-snIntro) .snIntro1155 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-snIntro) .snIntro1155 .snSafe1155{display:none}
body:not(.ibo-snIntro) .snIntro1155 .snBar1155{display:none}
body.ibo-snIntro .snIntro1155::after{content:'▴'}
.snG1155{grid-template-columns:repeat(6,minmax(0,1fr))}.snC1155{padding:6px 3px 8px;font-size:13px}.snC1155>svg{max-width:76px}.snC1155 small{font-size:11px}
.snBig1155>svg{max-width:300px}.snBig1155 p{font-size:13px;margin:4px 0}
}
@media (max-width:520px){.snG1155{grid-template-columns:repeat(2,minmax(0,1fr))}.snBig1155{flex-direction:column;align-items:stretch}.snBig1155>svg{max-width:none;flex:0 0 auto}.snBig1155.no>svg{width:auto;height:120px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.snIntro1155'))return;document.body.classList.toggle('ibo-snIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
