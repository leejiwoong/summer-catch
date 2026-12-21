/* ================= v1.153 애벌레 노트 (🐛 애벌레 먹이 맞히기 이어서, C4) =================
   - v1.152에서 숲·물가의 배고픈 애벌레에게 맞는 잎을 주게 했지만, 먹인 애벌레는 알림과 길잡이 n/2로만 잠깐 보였어요.
     어떤 애벌레가 무슨 잎을 먹는지, 아직 못 만난 애벌레는 무엇인지, 애벌레가 커서 무엇이 되는지 다시 볼 곳이 없었어요(개구리 노트 v1.151과 같은 문제).
   - 도감 맨 끝에 '🐛 애벌레' 탭(한 번이라도 맞는 잎을 준 뒤 나타나요): 4칸(배추흰나비·호랑나비·산호랑나비 + 꼬리명주나비).
     · 만난 애벌레: 먹는 잎 위 애벌레 그림 + 이름 + '🍃 먹는 잎' + 먹인 수
     · 아직 못 만난 칸: 어두운 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 애벌레 노트 n/4 막대, 먹인 애벌레 n마리, 오늘 n/2, 지금 상태(근처 줄기 / 밤 / 줄기 없는 지역 / 낮에 숲 땅 살피기),
       근처에 아직 안 먹인 애벌레가 있으면 '🐛 애벌레 찾기' 버튼, 애벌레 박사 업적 칸, 알아낸 먹이 짝(나비 → 잎) 한 줄과 다시 고른 카드 수.
   - 카드를 누르면 크게 보기(한살이 동그라미: 알 → 애벌레 → 번데기 → 나비 → 다시 알, 이야기·이름·먹는 잎·먹인 수·처음 먹인 날).
     '▶ 나비가 되는 모습 보기'를 누르면 한 단계씩 차례로 불이 켜지고 설명이 바뀌어요(약 7초, 만난 애벌레만). 움직임은 JS 타이머로 그려요(느린 화면에서도 진행).
   - 길잡이 '📖 애벌레 노트 n/4'(1가지 이상 만나고 다 만나기 전).
   - 저장: 형식 v13 그대로. v1.152의 save.trk.cp1152 {k:처음 먹인 날, c:먹인 수, N, w:틀린 수}를 읽기만 해요. 탭을 열어도 저장 안 해요.
*/
const CN1153={opened:0,big:null,force:false,err:null,playT:0,t0:0,tm:0,step:-1,n:{go:0,open:0,play:0,step:0}};
const CNH1153={cabw:'배추·무밭 근처 · 잎 색과 똑같은 연두색',swal:'귤나무 근처 · 눈알 같은 무늬가 있어요',yswal:'당근·미나리 근처 · 까만 줄에 주황 점',tail:'아주 가끔 · 까만 몸에 주황 가시'};
const CN_STEP1153=1350,CN_STEPS1153=5,CN_STN1153=['알','애벌레','번데기','나비'];
/* 나비·번데기 색 */
const CNB1153={cabw:{w:'#f6f4ea',e:'#8a8a80',tip:'#2a2a2a',dot:'#2a2a2a',pu:'#b8d48a',pl:'#8ab05a',egg:'spindle',ec:'#f2d23a'},
  swal:{w:'#f4d860',e:'#1e1e1e',st:'#1e1e1e',tl:1,hs:'#e8762a',hb:'#4a7ad8',pu:'#9ccc5a',pl:'#6a9a3a',egg:'round',ec:'#f6e070'},
  yswal:{w:'#f8e47a',e:'#1e1e1e',base:'#1e1e1e',tl:1,hs:'#e8562a',hb:'#5a8ae0',pu:'#b4a46a',pl:'#8a7a4a',egg:'round',ec:'#f0e8b0'},
  tail:{w:'#f2eee2',e:'#2a2a2a',st:'#2a2a2a',tl:2,hs:'#d8302a',pu:'#a07a4a',pl:'#6a4a2a',egg:'many',ec:'#e88a2a'}};
function cnCap1153(K,i){const L=CPLI1152[K.leaf]||{nm:'잎'};if(i<0)return '🔁 알 → 애벌레 → 번데기 → 나비 차례로 자라요. ▶를 눌러 봐요';
  if(i===0)return `🥚 엄마 ${K.bf}가 ${L.nm} 뒤에 알을 낳아요${K.id==='tail'?'(한꺼번에 여러 개)':''}`;
  if(i===1)return `🐛 알에서 나온 애벌레는 ${L.nm}만 먹으며 허물을 벗고 쑥쑥 커요`;
  if(i===2)return '💤 다 자란 애벌레가 실로 몸을 묶고 번데기가 돼요. 번데기 속에서 몸이 바뀌어요';
  if(i===3)return `🦋 번데기를 뚫고 ${K.bf}가 나와요! 날개를 말리고 훨훨 날아요`;
  return `🔁 ${K.bf}는 다시 ${L.nm}을 찾아 알을 낳아요. 이렇게 모습이 완전히 바뀌는 걸 '완전 탈바꿈'이라고 해요`;}
function cnErr1153(e){if(!CN1153.err){CN1153.err=String(e&&e.stack||e);console.warn('cn1153',e);}}
function cnRegOk1153(){try{return csRegOk1126();}catch(e){return false;}}
/* 읽기만 */
function cnState1153(){const r=cpRec1152()||{};const L=CPK1152.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of CP1152.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=cpPlaceOk1152();}catch(e){}
  return{L,kinds:L.filter(x=>x.known).length,N:cpN1152(),w:+r.w||0,today:cpToday1152(),bonus:cpBonusToday1152(),near,undone,place,regOk:cnRegOk1153(),night:!!isNight,all:L.every(x=>x.known)};}
function cnShow1153(){try{return CN1153.force||cpKinds1152()>0;}catch(e){return false;}}
function cnTab1153(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="cp1153"]')||!cnShow1153())return;const s=cnState1153();
  tb.insertAdjacentHTML('beforeend',`<button data-r="cp1153" class="cnT1153${dexReg==='cp1153'?' on':''}">🐛 애벌레<small>${s.kinds}/${CPK1152.length}</small></button>`);}
/* ---------- 단계 그림(64×50): 0 알 · 1 애벌레 · 2 번데기 · 3 나비 ---------- */
function cnLeafIn1153(id){const s=cpLeafSvg1152(id);return s.slice(s.indexOf('>')+1,s.lastIndexOf('</svg>')).replace(/<rect x="0" y="0" width="64" height="50" rx="8" fill="#eef6e4"\/>/,'');}
function cnWing1153(B){let f=`<path d="M31 24 C25 10 12 5 5 10 C2 18 12 26 31 27 Z" fill="${B.w}" stroke="${B.e}" stroke-width="1.2"/>`,h=`<path d="M31 28 C21 28 11 33 12 41 C17 46 26 41 31 31 Z" fill="${B.w}" stroke="${B.e}" stroke-width="1.2"/>`;
  if(B.tl)h+=`<path d="M14 42 L${B.tl>1?7:10} ${B.tl>1?49:47}" stroke="${B.e}" stroke-width="${B.tl>1?1.6:2}" stroke-linecap="round"/>`;
  if(B.base)f+=`<path d="M31 24 C27 17 22 14 18 14 C19 20 24 25 31 27 Z" fill="${B.base}"/>`;
  if(B.tip)f+=`<path d="M5 10 C9 6 15 6 18 8 C14 11 9 13 6 15 Z" fill="${B.tip}"/><circle cx="17" cy="17" r="2" fill="${B.dot}"/>`;
  if(B.st)f+=`<path d="M11 12 L13 19 M16.5 10 L19 21 M22.5 12 L24 23" stroke="${B.st}" stroke-width="1.9" stroke-linecap="round"/>`;
  if(B.hs)h+=`<circle cx="15" cy="39" r="1.8" fill="${B.hs}"/>`;if(B.hb)h+=`<circle cx="19" cy="41" r="1.4" fill="${B.hb}"/>`;
  return f+h;}
function cnStageSvg1153(K,g,dark){const B=CNB1153[K.id]||CNB1153.cabw,bg=dark?'#2a2e30':'#eef6e4';let s=`<rect x="0" y="0" width="64" height="50" rx="8" fill="${bg}"/>`;
  if(dark){/* 그림자: 애벌레 모양만 */s+=`<path d="M6 40 L58 40" stroke="#3a4044" stroke-width="2.4" stroke-linecap="round"/>`;
    for(let i=CP_SEG1152-1;i>=0;i--){const x=13+i*5,r=i===0?4:4.6-Math.max(0,i/(CP_SEG1152-1)-0.6)*3.4;s+=`<circle cx="${x}" cy="${(39.5-r).toFixed(1)}" r="${r.toFixed(1)}" fill="#3c4244"/>`;}
    s+=`<text x="34" y="22" text-anchor="middle" font-size="15" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
    return `<svg viewBox="0 0 64 50" aria-hidden="true">${s}</svg>`;}
  if(g===0){s+=`<g opacity=".95">${cnLeafIn1153(K.leaf)}</g>`;
    if(B.egg==='many'){for(const [x,y] of [[29,26],[33,25],[37,26],[31,29],[35,29],[33,32]])s+=`<circle cx="${x}" cy="${y}" r="2.1" fill="${B.ec}" stroke="#a85a1a" stroke-width=".6"/>`;}
    else if(B.egg==='spindle')s+=`<ellipse cx="38" cy="27" rx="1.7" ry="3.6" fill="${B.ec}" stroke="#a88a1a" stroke-width=".6"/><path d="M36.6 25 L39.4 25 M36.4 27.5 L39.6 27.5" stroke="#d8b22a" stroke-width=".5"/>`;
    else s+=`<circle cx="38" cy="27" r="2.8" fill="${B.ec}" stroke="#b8a04a" stroke-width=".7"/><circle cx="37.2" cy="26" r=".8" fill="#fff" opacity=".8"/>`;}
  else if(g===1){s+=`<g opacity=".5">${cnLeafIn1153(K.leaf)}</g><svg x="1" y="20" width="62" height="18" viewBox="0 0 120 34">${cpBugSvg1152(K).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')}</svg>`;}
  else if(g===2){s+=`<path d="M20 48 Q22 26 18 3" stroke="#7a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>`+
    `<path d="M24 44 C18 36 20 20 30 9 C33 13 34 16 35 19 C38 28 36 38 29 45 Z" fill="${B.pu}" stroke="${B.pl}" stroke-width="1.2"/>`+
    `<path d="M27 40 C25 32 27 22 31 14" stroke="${B.pl}" stroke-width="1" fill="none"/><path d="M20 28 Q26 24 34 26" stroke="#e8e4d8" stroke-width=".9" fill="none"/>`;
    if(K.id==='tail')s+=`<circle cx="31" cy="22" r="1.2" fill="#e88a2a"/><circle cx="32" cy="30" r="1.2" fill="#e88a2a"/>`;}
  else{s+=`<g>${cnWing1153(B)}</g><g transform="translate(64 0) scale(-1 1)">${cnWing1153(B)}</g>`+
    `<ellipse cx="32" cy="27" rx="1.8" ry="9" fill="#2a2a24"/><circle cx="32" cy="17" r="2" fill="#2a2a24"/><path d="M31 16 Q28 10 26 8 M33 16 Q36 10 38 8" stroke="#2a2a24" stroke-width=".8" fill="none"/>`;}
  return `<svg viewBox="0 0 64 50" aria-hidden="true">${s}</svg>`;}
/* 카드 그림: 먹는 잎 위의 애벌레 */
function cnCardSvg1153(K,known){return cnStageSvg1153(K,1,!known).replace('<svg ','<svg class="cnS1153" ');}
/* 크게 보기: 한살이 동그라미(시계 방향) */
const CNP1153=[[73,2],[142,66],[73,126],[4,66]],CNA1153=['M140 26 Q170 28 172 62','M148 119 Q147 149 140 151','M71 151 Q66 149 66 121','M38 62 Q40 28 71 26'];
function cnCycle1153(K){let g=`<defs><marker id="cnAr1153" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#3a7a2a"/></marker></defs>`;
  g+=`<rect x="0" y="0" width="210" height="196" rx="14" class="cnBg1153"/><ellipse cx="105" cy="98" rx="38" ry="26" class="cnPd1153"/>`;
  g+=`<text x="105" y="94" text-anchor="middle" class="cnMid1153">${K.bf}</text><text x="105" y="110" text-anchor="middle" class="cnMid1153 s">한살이</text>`;
  CNA1153.forEach((d,i)=>{g+=`<path d="${d}" class="cnAw1153" data-a="${i}" marker-end="url(#cnAr1153)"/>`;});
  CNP1153.forEach(([x,y],i)=>{g+=`<g class="cnSt1153" data-g="${i}"><rect x="${x-2}" y="${y-2}" width="68" height="54" rx="9" class="cnRing1153"/>`+
    cnStageSvg1153(K,i).replace('<svg ',`<svg x="${x}" y="${y}" width="64" height="50" `)+`<text x="${x+32}" y="${y+64}" text-anchor="middle" class="cnLb1153">${CN_STN1153[i]}</text></g>`;});
  return `<svg viewBox="0 0 210 196" aria-hidden="true" class="cnS1153 cnCy1153">${g}</svg>`;}
function cnCard1153(x){const K=x.K,L=CPLI1152[K.leaf]||{nm:''};
  if(x.known)return `<button class="cnC1153 ok${K.rare?' em':''}" data-cn1153="${x.i}">${cnCardSvg1153(K,true)}<b>${K.bf}</b><small>🍃 ${L.nm} · ${x.c?`${x.c}번 먹임`:'만났어요'}</small></button>`;
  return `<button class="cnC1153 no" data-cn1153="${x.i}">${cnCardSvg1153(K,false)}<b>❓ 아직 못 만난 애벌레</b><small>${CNH1153[K.id]||''}</small></button>`;}
function cnFmtD1153(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
function renderCn1153(base){try{
  cnStop1153();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('cp1153on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on','df1145on','db1147on','bw1149on','fg1151on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));cnTab1153();const tb=$('#dTabs').querySelector('[data-r="cp1153"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=cnState1153(),a=typeof ACH_BY!=='undefined'&&ACH_BY.cp4,M=CPK1152.length;
  const now1=!s.regOk?'🌍 이 지역엔 애벌레 줄기가 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 애벌레는 낮에 찾아봐요.'
    :s.undone?'🐛 지금 근처에 배고픈 애벌레가 있어요! 가까이 가서 맞는 잎을 줘요.'
    :s.place?'🌳 낮에 숲·물가에서 잎이 다 먹힌 줄기를 찾아봐요. 그 위에 배고픈 애벌레가 있어요.':'🌳 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  const pairs=s.L.filter(x=>x.known).map(x=>`${x.K.bf}-${((CPLI1152[x.K.leaf]||{}).nm||'').replace(/ 잎$/,'')}`).join(', ');
  let h=`<div class="cnIntro1153">🐛 애벌레 노트 · ${s.kinds}/${M} · 먹인 애벌레 ${s.N}마리 · 오늘 ${Math.min(s.today,CP_GOAL1152)}/${CP_GOAL1152}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 애벌레 ${CP_GOAL1152}마리를 먹이면 🪙${CP_RW1152} ✨1.`}</small>
  <div class="cnBar1153"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="cnMs1153"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 애벌레 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-cn1153go="1">🐛 애벌레 찾기</button>':''}</div>
  <div class="cnSafe1153">🍃 알아낸 먹이 짝: ${pairs||'아직 없어요'}.${s.w?` 다시 고른 카드 ${s.w}번.`:''}</div></div>`;
  h+=`<div class="cnG1153">${s.L.map(cnCard1153).join('')}</div>`;
  if(CN1153.big!=null&&s.L[CN1153.big]){const x=s.L[CN1153.big],K=x.K,L=CPLI1152[K.leaf]||{nm:''};
    const sub=x.known?[`🍃 ${L.nm}`,x.c?`${x.c}번 먹임`:'',x.f?`처음 먹인 날 ${cnFmtD1153(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${CNH1153[K.id]||''}`;
    h+=`<div class="cnBig1153 ${x.known?'ok':'no'}" data-cnbig="${CN1153.big}">${x.known?cnCycle1153(K):cnCardSvg1153(K,false)}<div><b>${x.known?'🐛 '+K.nm:'❓ 아직 못 만난 애벌레'}<small>${sub}</small></b>
      <p>${x.known?K.fact:K.rare?'낮에 숲·물가에서 애벌레에게 잎을 자꾸 주다 보면, 아주 가끔 까만 몸에 주황 가시가 난 애벌레를 만나요.':`낮에 숲·물가에서 잎이 다 먹힌 줄기를 찾아요. ${CP_NEAR1152}m 안에서 '애벌레에게 잎 주기'를 눌러 맞는 잎을 골라요.`}</p>
      ${x.known?`<div class="cnCap1153">${cnCap1153(K,-1)}</div>`:''}
      <div class="cnBtns1153">${x.known?'<button data-cnp1153="1">▶ 나비가 되는 모습 보기</button>':''}<button data-cnx1153="1">닫기</button></div></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 애벌레 ${s.kinds}/${M} · 먹인 애벌레 ${s.N}마리`;
  CN1153.opened++;}catch(e){cnErr1153(e);}}
{const _rd1153=renderDex;renderDex=function(){document.body.classList.toggle('cp1153on',dexReg==='cp1153');if(dexReg!=='cp1153')cnStop1153();
  if(dexReg==='cp1153'){renderCn1153(_rd1153);return;}
  _rd1153.apply(this,arguments);try{cnTab1153();}catch(e){cnErr1153(e);}};}
/* 나비가 되는 모습 보기: 0 알 → 1 애벌레 → 2 번데기 → 3 나비 → 4 다시 알(화살표), JS 타이머 */
function cnPose1153(b,i){const big=CN1153.big!=null?CPK1152[CN1153.big]:null;if(!b||!big)return null;
  b.querySelectorAll('.cnSt1153').forEach(g=>{const k=+g.dataset.g;g.classList.toggle('on',i>=0&&(k===i||(i===4&&k===0)));g.classList.toggle('past',i>=0&&i<4&&k<i);});
  b.querySelectorAll('.cnAw1153').forEach(p=>{const k=+p.dataset.a;p.classList.toggle('on',i>=1&&(k===i-1));});
  const C=b.querySelector('.cnCap1153');if(C)C.textContent=cnCap1153(big,i);
  CN1153.step=i;return {i,on:[...b.querySelectorAll('.cnSt1153.on')].map(g=>+g.dataset.g),cap:C?C.textContent:''};}
function cnStop1153(){if(CN1153.tm){clearInterval(CN1153.tm);CN1153.tm=0;}CN1153.step=-1;document.querySelectorAll('.cnBig1153.lay').forEach(el=>{el.classList.remove('lay');try{cnPose1153(el,-1);}catch(e){}});}
function cnPlay1153(){const b=document.querySelector('.cnBig1153.ok');if(!b)return false;cnStop1153();CN1153.n.play++;CN1153.playT=CN1153.t0=performance.now();b.classList.add('lay');try{sfx('tap');}catch(e){}
  let last=0;const end=CN_STEPS1153*CN_STEP1153;
  CN1153.tm=setInterval(()=>{try{if(!b.isConnected){cnStop1153();return;}const ms=performance.now()-CN1153.t0;
    if(ms>=end){cnStop1153();return;}const i=Math.min(CN_STEPS1153-1,Math.floor(ms/CN_STEP1153));if(i!==last){last=i;CN1153.n.step++;cnPose1153(b,i);try{sfx(i===3?'rare':'tap');}catch(e){}}}catch(e){cnErr1153(e);cnStop1153();}},60);
  cnPose1153(b,0);return true;}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='cp1153')return;const t=e.target;try{
  const g=t.closest('button[data-cn1153go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}CN1153.n.go++;cnStop1153();closeDex();goGo1300('cp1152');return;}
  const m=t.closest('button[data-cnp1153]');if(m){e.stopPropagation();cnPlay1153();return;}
  const x=t.closest('button[data-cnx1153]');if(x){e.stopPropagation();CN1153.big=null;renderDex();return;}
  const c=t.closest('button[data-cn1153]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.cn1153;CN1153.big=CN1153.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.cnBig1153');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){cnErr1153(err);}});
function openCn1153(){try{bagP.classList.remove('open');}catch(e){}CN1153.big=null;CN1153.n.open++;dexReg='cp1153';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 움직임도 멈춰요 */
{const _cd1153=closeDex;closeDex=function(){cnStop1153();return _cd1153.apply(this,arguments);};}
/* 길잡이 */
{const _gg1153=goGo1300;goGo1300=function(go){if(go==='dex:cp1153'){$('#quest').classList.remove('on');G1300.go++;openCn1153();return;}return _gg1153.apply(this,arguments);};}
{const _g1153=goals1300;goals1300=function(){const G=_g1153.apply(this,arguments);try{const s=cnState1153();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='cpbook1153')){const it={k:'cpbook1153',t:`📖 애벌레 노트 ${s.kinds}/${CPK1152.length}`,sub:'만난 애벌레와 먹는 잎, 나비가 되는 순서를 볼 수 있어요',r:s.kinds/CPK1152.length,rw:'',btn:'노트',go:'dex:cp1153'};
    let j=-1;for(const k of ['cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){cnErr1153(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{CN1153:{get:()=>CN1153,configurable:true},cnState1153:{value:cnState1153,configurable:true},
  openCn1153:{value:openCn1153,configurable:true},cnPlay1153:{value:cnPlay1153,configurable:true},cnStop1153:{value:cnStop1153,configurable:true},cnStageSvg1153:{value:cnStageSvg1153,configurable:true},
  cnAt1153:{value:i=>{const b=document.querySelector('.cnBig1153.ok');return b?cnPose1153(b,i):null;},configurable:true},
  goals1153:{value:()=>goals1300(),configurable:true},goGo1153:{value:g=>goGo1300(g),configurable:true},closeDex1153:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="cn1153s">
#dTabs button.cnT1153{background:linear-gradient(135deg,#7aa83a,#c0862a);color:#fff}#dTabs button.cnT1153.on{outline:3px solid #f0ffc8}
body.cp1153on .dfl,body.cp1153on .fl120,body.cp1153on .sl126{display:none!important}
body .cnIntro1153{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#5a8a2a,#8a6a2a)!important;grid-column:1/-1}
body .cnIntro1153 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .cnIntro1153 .cnBar1153{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .cnIntro1153 .cnBar1153 i{display:block;height:100%;background:linear-gradient(90deg,#f8ffd0,#b8e05a);border-radius:99px}
body .cnIntro1153 .cnMs1153{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .cnIntro1153 .cnMs1153 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .cnIntro1153 .cnMs1153 span.ok{background:#f0ffe0;color:#2a4a10}body .cnIntro1153 .cnMs1153 span b{display:block;font-size:12px;opacity:.9}
body .cnIntro1153 .cnMs1153 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .cnIntro1153 .cnSafe1153{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.18);border-radius:var(--r-sm,12px);padding:4px 8px}
.cnG1153{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.cnC1153{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#fbfff0,#e4eec4);color:#3a4418;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.cnC1153>svg,.cnBig1153>svg{width:100%;max-width:120px;height:auto;aspect-ratio:64/50;border-radius:12px}
.cnBig1153>svg.cnCy1153{aspect-ratio:210/196}
.cnC1153 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#4a602a;text-align:center}
.cnC1153.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e8c23a}
.cnC1153.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.cnC1153.no small{color:#c8d2d6}
.cnBig1153{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#fbfff0,#e0eabc);color:#3a4418;margin-top:8px}
.cnBig1153.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.cnBig1153>svg{flex:0 0 40%;max-width:230px}.cnBig1153>div{flex:1 1 auto;min-width:0}
.cnBig1153 b{font:17px/1.3 'Jua',sans-serif}.cnBig1153 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.cnBig1153 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.cnBig1153 .cnCap1153{margin:0 0 8px;background:rgba(255,255,255,.75);border-radius:10px;padding:4px 8px;font:13.5px/1.4 'Gowun Dodum',sans-serif;min-height:2.8em}
.cnBig1153.lay .cnCap1153{background:#fff8c8;font-family:'Jua',sans-serif}
.cnBig1153 .cnBtns1153{display:flex;gap:8px;flex-wrap:wrap}
.cnBig1153 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#4a6a2a;color:#fff;font:15px 'Jua',sans-serif}
.cnBig1153 button[data-cnp1153]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.cnBig1153.lay>svg{box-shadow:0 0 0 3px #b8e05a}
.cnS1153 .cnBg1153{fill:#eef4d8}.cnS1153 .cnPd1153{fill:#d8ecb0;stroke:#a8c878;stroke-width:1}
.cnS1153 .cnMid1153{font:12px 'Jua',system-ui,sans-serif;fill:#3a5a1a}.cnS1153 .cnMid1153.s{font-size:11px;fill:#5a7a3a}
.cnS1153 .cnAw1153{fill:none;stroke:#3a7a2a;stroke-width:2.4;stroke-linecap:round;opacity:.45}
.cnS1153 .cnAw1153.on{opacity:1;stroke-width:3.4;stroke:#e07a1a}
.cnS1153 .cnRing1153{fill:none;stroke:transparent;stroke-width:3}
.cnS1153 .cnLb1153{font:11px 'Jua',system-ui,sans-serif;fill:#3a4418}
.cnBig1153.lay .cnSt1153{opacity:.45}.cnBig1153.lay .cnSt1153.past{opacity:.75}
.cnBig1153.lay .cnSt1153.on{opacity:1}.cnBig1153.lay .cnSt1153.on .cnRing1153{stroke:#ffb020}.cnBig1153.lay .cnSt1153.on .cnLb1153{fill:#c05a00}
@media (max-height:500px){
body .cnIntro1153{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .cnIntro1153::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-cnIntro) .cnIntro1153 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-cnIntro) .cnIntro1153 .cnSafe1153{display:none}
body:not(.ibo-cnIntro) .cnIntro1153 .cnBar1153{display:none}
body.ibo-cnIntro .cnIntro1153::after{content:'▴'}
.cnG1153{grid-template-columns:repeat(4,minmax(0,1fr))}.cnC1153{padding:6px 4px 8px;font-size:14px}.cnC1153>svg{max-width:84px}.cnC1153 small{font-size:11.5px}
.cnBig1153>svg{max-width:190px}
}
@media (max-width:520px){.cnG1153{grid-template-columns:repeat(2,minmax(0,1fr))}.cnBig1153{flex-direction:column;align-items:stretch}.cnBig1153>svg{max-width:none;width:auto;height:200px;max-height:200px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.cnIntro1153'))return;document.body.classList.toggle('ibo-cnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
