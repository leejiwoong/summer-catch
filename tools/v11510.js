/* ================= v1.151 개구리 노트 (🐸 개구리 알 연못 이어서, C4) =================
   - v1.150에서 숲·물가 연못에서 알 → 올챙이 → 뒷다리 올챙이 → 아기 개구리 순서를 맞히게 했지만, 만난 개구리는 알림과 길잡이 n/2로만 잠깐 보였어요.
     어떤 개구리를 만났는지, 아직 못 만난 개구리는 무엇인지, 개구리가 어떻게 자라는지 다시 볼 곳이 없었어요(꿀벌 노트 v1.149와 같은 문제).
   - 도감 맨 끝에 '🐸 개구리' 탭(한 번이라도 순서를 맞힌 뒤 나타나요): 4칸(참개구리·청개구리·두꺼비 + 금개구리).
     · 만난 개구리: 연잎 위 아기 개구리 그림 + 이름 + 맞힌 수 + 알 모양
     · 아직 못 만난 칸: 어두운 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 개구리 노트 n/4 막대, 맞힌 연못 n곳, 오늘 n/2, 지금 상태(근처 연못 / 밤 / 연못 없는 지역 / 낮에 숲 땅 살피기),
       근처에 아직 순서를 안 맞힌 연못이 있으면 '🐸 연못 찾기' 버튼, 개구리 박사 업적 칸, '탈바꿈' 한 줄과 다시 고른 카드 수.
   - 카드를 누르면 크게 보기(한살이 동그라미: 알 → 올챙이 → 뒷다리 올챙이 → 아기 개구리 → 다시 알, 이야기·이름·맞힌 수·처음 만난 날·알 모양).
     '▶ 자라는 모습 보기'를 누르면 한 단계씩 차례로 불이 켜지고 설명이 바뀌어요(약 7초, 만난 개구리만). 움직임은 JS 타이머로 그려요(느린 화면에서도 진행).
   - 길잡이 '📖 개구리 노트 n/4'(1가지 이상 만나고 다 만나기 전).
   - 저장: 형식 v13 그대로. v1.150의 save.trk.fg1150 {k:처음 만난 날, c:맞힌 수, N, w:틀린 수}를 읽기만 해요. 탭을 열어도 저장 안 해요.
*/
const FN1151={opened:0,big:null,force:false,err:null,playT:0,t0:0,tm:0,step:-1,n:{go:0,open:0,play:0,step:0}};
const FNH1151={cham:'논·연못에 둥근 알 덩어리를 낳아요',cheong:'작은 알 덩어리 · 풀잎에 척 붙어요',toad:'긴 끈 같은 알을 낳아요',gold:'아주 가끔 · 등에 금빛 줄이 있어요'};
const FNE1151={mass:'둥근 알 덩어리',small:'작은 알 덩어리',string:'끈처럼 긴 알'};
const FN_STEP1151=1350,FN_STEPS1151=5;
/* 단계마다 한 줄 설명(4 = 다시 알을 낳아요) */
function fnCap1151(K,i){if(i<0)return '🔁 알 → 올챙이 → 뒷다리 올챙이 → 아기 개구리 차례로 자라요. ▶를 눌러 봐요';if(i===0)return K.egg==='string'?'🥚 끈처럼 이어진 젤리 속에 까만 알이 줄지어 있어요':'🥚 투명한 젤리에 싸인 알이 물속에서 자라요';
  if(i===1)return '🐟 올챙이가 나와요. 꼬리로 헤엄치고 아가미로 숨 쉬어요';
  if(i===2)return '🦵 뒷다리가 먼저 쏙! 나와요';
  if(i===3)return '🐸 앞다리가 나오고 꼬리가 짧아지면 아기 개구리예요. 이제 땅 위로 폴짝!';
  return '🔁 다 자란 개구리가 다시 물에 알을 낳아요. 이렇게 모습이 바뀌며 자라는 걸 \'탈바꿈\'이라고 해요';}
function fnErr1151(e){if(!FN1151.err){FN1151.err=String(e&&e.stack||e);console.warn('fn1151',e);}}
function fnRegOk1151(){try{return csRegOk1126();}catch(e){return false;}}
/* 읽기만 */
function fnState1151(){const r=fgRec1150()||{};const L=FGK1150.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of FG1150.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=fgPlaceOk1150();}catch(e){}
  return{L,kinds:L.filter(x=>x.known).length,N:fgN1150(),w:+r.w||0,today:fgToday1150(),bonus:fgBonusToday1150(),near,undone,place,regOk:fnRegOk1151(),night:!!isNight,all:L.every(x=>x.known)};}
function fnShow1151(){try{return FN1151.force||fgKinds1150()>0;}catch(e){return false;}}
function fnTab1151(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="fg1151"]')||!fnShow1151())return;const s=fnState1151();
  tb.insertAdjacentHTML('beforeend',`<button data-r="fg1151" class="fnT1151${dexReg==='fg1151'?' on':''}">🐸 개구리<small>${s.kinds}/${FGK1150.length}</small></button>`);}
/* 카드 그림: v1.150 아기 개구리 카드(64×50)를 그대로 쓰고, 못 만난 칸은 어두운 그림자로 */
function fnFrogSvg1151(K,known){let s=fgStageSvg1150(K,3);
  if(known)return s.replace('<svg ','<svg class="fnS1151" ');
  const D={...K,frog:0x3c4244,spot:0,stripe:0,id:'x'};s=fgStageSvg1150(D,3).replace('fill="#cfe6ee"','fill="#2a2e30"').replace('fill="#4f8a34"','fill="#30383c"').replace('stroke="#e8f6fa"','stroke="#3a4044"')
    .replace(/fill="#111"/g,'fill="#2a2e30"').replace('</svg>','<text x="46" y="22" text-anchor="middle" font-size="15" fill="#d8d0c8" font-family="Jua,sans-serif">?</text></svg>');
  return s.replace('<svg ','<svg class="fnS1151" ');}
/* 크게 보기: 한살이 동그라미(시계 방향) */
const FNP1151=[[73,2],[142,66],[73,126],[4,66]],FNA1151=['M140 26 Q170 28 172 62','M148 119 Q147 149 140 151','M71 151 Q66 149 66 121','M38 62 Q40 28 71 26'];
function fnCycle1151(K){let g=`<defs><marker id="fnAr1151" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#3a7a2a"/></marker></defs>`;
  g+=`<rect x="0" y="0" width="210" height="196" rx="14" class="fnBg1151"/><ellipse cx="105" cy="98" rx="36" ry="26" class="fnPd1151"/>`;
  g+=`<text x="105" y="94" text-anchor="middle" class="fnMid1151">${K.nm}</text><text x="105" y="110" text-anchor="middle" class="fnMid1151 s">한살이</text>`;
  FNA1151.forEach((d,i)=>{g+=`<path d="${d}" class="fnAw1151" data-a="${i}" marker-end="url(#fnAr1151)"/>`;});
  FNP1151.forEach(([x,y],i)=>{g+=`<g class="fnSt1151" data-g="${i}"><rect x="${x-2}" y="${y-2}" width="68" height="54" rx="9" class="fnRing1151"/>`+
    fgStageSvg1150(K,i).replace('<svg ',`<svg x="${x}" y="${y}" width="64" height="50" `)+`<text x="${x+32}" y="${y+64}" text-anchor="middle" class="fnLb1151">${FG_STN1150[i]}</text></g>`;});
  return `<svg viewBox="0 0 210 196" aria-hidden="true" class="fnS1151 fnCy1151">${g}</svg>`;}
function fnCard1151(x){const K=x.K;
  if(x.known)return `<button class="fnC1151 ok${K.rare?' em':''}" data-fn1151="${x.i}">${fnFrogSvg1151(K,true)}<b>${K.nm}</b><small>${x.c?`${x.c}번 맞힘`:'만났어요'} · ${FNE1151[K.egg]||''}</small></button>`;
  return `<button class="fnC1151 no" data-fn1151="${x.i}">${fnFrogSvg1151(K,false)}<b>❓ 아직 못 만난 개구리</b><small>${FNH1151[K.id]||''}</small></button>`;}
function fnFmtD1151(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
function renderFn1151(base){try{
  fnStop1151();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('fg1151on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on','df1145on','db1147on','bw1149on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));fnTab1151();const tb=$('#dTabs').querySelector('[data-r="fg1151"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=fnState1151(),a=typeof ACH_BY!=='undefined'&&ACH_BY.fg4,M=FGK1150.length;
  const now1=!s.regOk?'🌍 이 지역엔 개구리 연못이 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 연못은 낮에 찾아봐요.'
    :s.undone?'🐸 지금 근처에 개구리 알 연못이 있어요! 가까이 가서 자라는 순서를 맞혀요.'
    :s.place?'🌳 낮에 숲·물가에서 작은 연못을 찾아봐요. 연잎 위에 아기 개구리가 앉아 있어요.':'🌳 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="fnIntro1151">🐸 개구리 노트 · ${s.kinds}/${M} · 맞힌 연못 ${s.N}곳 · 오늘 ${Math.min(s.today,FG_GOAL1150)}/${FG_GOAL1150}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 연못 ${FG_GOAL1150}곳에서 순서를 맞히면 🪙${FG_RW1150} ✨1.`}</small>
  <div class="fnBar1151"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="fnMs1151"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 개구리 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-fn1151go="1">🐸 연못 찾기</button>':''}</div>
  <div class="fnSafe1151">🐸 탈바꿈: 알 → 올챙이 → 뒷다리 → 앞다리·꼬리 짧아짐 → 개구리.${s.w?` 다시 고른 카드 ${s.w}번.`:''}</div></div>`;
  h+=`<div class="fnG1151">${s.L.map(fnCard1151).join('')}</div>`;
  if(FN1151.big!=null&&s.L[FN1151.big]){const x=s.L[FN1151.big],K=x.K;
    const sub=x.known?[x.c?`${x.c}번 맞힘`:'',x.f?`처음 만난 날 ${fnFmtD1151(x.f)}`:'',FNE1151[K.egg]||''].filter(Boolean).join(' · '):`힌트: ${FNH1151[K.id]||''}`;
    h+=`<div class="fnBig1151 ${x.known?'ok':'no'}" data-fnbig="${FN1151.big}">${x.known?fnCycle1151(K):fnFrogSvg1151(K,false)}<div><b>${x.known?'🐸 '+K.nm:'❓ 아직 못 만난 개구리'}<small>${sub}</small></b>
      <p>${x.known?K.fact:K.rare?'낮에 숲·물가 연못에서 순서를 자꾸 맞히다 보면, 아주 가끔 등에 금빛 줄이 있는 개구리를 만나요.':`낮에 숲·물가에서 작은 연못을 찾아요. ${FG_NEAR1150}m 안에서 '자라는 순서 맞히기'를 눌러 알부터 차례로 골라요.`}</p>
      ${x.known?`<div class="fnCap1151">${fnCap1151(K,-1)}</div>`:''}
      <div class="fnBtns1151">${x.known?'<button data-fnp1151="1">▶ 자라는 모습 보기</button>':''}<button data-fnx1151="1">닫기</button></div></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 개구리 ${s.kinds}/${M} · 맞힌 연못 ${s.N}곳`;
  FN1151.opened++;}catch(e){fnErr1151(e);}}
{const _rd1151=renderDex;renderDex=function(){document.body.classList.toggle('fg1151on',dexReg==='fg1151');if(dexReg!=='fg1151')fnStop1151();
  if(dexReg==='fg1151'){renderFn1151(_rd1151);return;}
  _rd1151.apply(this,arguments);try{fnTab1151();}catch(e){fnErr1151(e);}};}
/* 자라는 모습 보기: 0 알 → 1 올챙이 → 2 뒷다리 → 3 아기 개구리 → 4 다시 알(화살표), JS 타이머 */
function fnPose1151(b,i){const big=FN1151.big!=null?FGK1150[FN1151.big]:null;if(!b||!big)return null;
  b.querySelectorAll('.fnSt1151').forEach(g=>{const k=+g.dataset.g;g.classList.toggle('on',i>=0&&(k===i||(i===4&&k===0)));g.classList.toggle('past',i>=0&&i<4&&k<i);});
  b.querySelectorAll('.fnAw1151').forEach(p=>{const k=+p.dataset.a;p.classList.toggle('on',i>=1&&(k===i-1));});
  const C=b.querySelector('.fnCap1151');if(C)C.textContent=fnCap1151(big,i);
  FN1151.step=i;return {i,on:[...b.querySelectorAll('.fnSt1151.on')].map(g=>+g.dataset.g),cap:C?C.textContent:''};}
function fnStop1151(){if(FN1151.tm){clearInterval(FN1151.tm);FN1151.tm=0;}FN1151.step=-1;document.querySelectorAll('.fnBig1151.lay').forEach(el=>{el.classList.remove('lay');try{fnPose1151(el,-1);}catch(e){}});}
function fnPlay1151(){const b=document.querySelector('.fnBig1151.ok');if(!b)return false;fnStop1151();FN1151.n.play++;FN1151.playT=FN1151.t0=performance.now();b.classList.add('lay');try{sfx('tap');}catch(e){}
  let last=0;const end=FN_STEPS1151*FN_STEP1151;
  FN1151.tm=setInterval(()=>{try{if(!b.isConnected){fnStop1151();return;}const ms=performance.now()-FN1151.t0;
    if(ms>=end){fnStop1151();return;}const i=Math.min(FN_STEPS1151-1,Math.floor(ms/FN_STEP1151));if(i!==last){last=i;FN1151.n.step++;fnPose1151(b,i);try{sfx(i===3?'hop':'tap');}catch(e){}}}catch(e){fnErr1151(e);fnStop1151();}},60);
  fnPose1151(b,0);return true;}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='fg1151')return;const t=e.target;try{
  const g=t.closest('button[data-fn1151go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}FN1151.n.go++;fnStop1151();closeDex();goGo1300('fg1150');return;}
  const m=t.closest('button[data-fnp1151]');if(m){e.stopPropagation();fnPlay1151();return;}
  const x=t.closest('button[data-fnx1151]');if(x){e.stopPropagation();FN1151.big=null;renderDex();return;}
  const c=t.closest('button[data-fn1151]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.fn1151;FN1151.big=FN1151.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.fnBig1151');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){fnErr1151(err);}});
function openFn1151(){try{bagP.classList.remove('open');}catch(e){}FN1151.big=null;FN1151.n.open++;dexReg='fg1151';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 움직임도 멈춰요 */
{const _cd1151=closeDex;closeDex=function(){fnStop1151();return _cd1151.apply(this,arguments);};}
/* 길잡이 */
{const _gg1151=goGo1300;goGo1300=function(go){if(go==='dex:fg1151'){$('#quest').classList.remove('on');G1300.go++;openFn1151();return;}return _gg1151.apply(this,arguments);};}
{const _g1151=goals1300;goals1300=function(){const G=_g1151.apply(this,arguments);try{const s=fnState1151();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='fgbook1151')){const it={k:'fgbook1151',t:`📖 개구리 노트 ${s.kinds}/${FGK1150.length}`,sub:'만난 개구리와 자라는 순서, 못 만난 개구리 힌트를 볼 수 있어요',r:s.kinds/FGK1150.length,rw:'',btn:'노트',go:'dex:fg1151'};
    let j=-1;for(const k of ['fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){fnErr1151(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{FN1151:{get:()=>FN1151,configurable:true},fnState1151:{value:fnState1151,configurable:true},
  openFn1151:{value:openFn1151,configurable:true},fnPlay1151:{value:fnPlay1151,configurable:true},fnStop1151:{value:fnStop1151,configurable:true},
  fnAt1151:{value:i=>{const b=document.querySelector('.fnBig1151.ok');return b?fnPose1151(b,i):null;},configurable:true},
  goals1151:{value:()=>goals1300(),configurable:true},goGo1151:{value:g=>goGo1300(g),configurable:true},closeDex1151:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="fn1151s">
#dTabs button.fnT1151{background:linear-gradient(135deg,#3a9a5a,#2a6a8a);color:#fff}#dTabs button.fnT1151.on{outline:3px solid #d8ffc8}
body.fg1151on .dfl,body.fg1151on .fl120,body.fg1151on .sl126{display:none!important}
body .fnIntro1151{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#3a8a4a,#2a6a7a)!important;grid-column:1/-1}
body .fnIntro1151 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .fnIntro1151 .fnBar1151{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .fnIntro1151 .fnBar1151 i{display:block;height:100%;background:linear-gradient(90deg,#e8ffd0,#8ee05a);border-radius:99px}
body .fnIntro1151 .fnMs1151{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .fnIntro1151 .fnMs1151 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .fnIntro1151 .fnMs1151 span.ok{background:#f0ffe0;color:#2a4a10}body .fnIntro1151 .fnMs1151 span b{display:block;font-size:12px;opacity:.9}
body .fnIntro1151 .fnMs1151 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .fnIntro1151 .fnSafe1151{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.18);border-radius:var(--r-sm,12px);padding:4px 8px}
.fnG1151{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.fnC1151{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#f6fff0,#d8ecc4);color:#2a4418;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.fnC1151>svg,.fnBig1151>svg{width:100%;max-width:120px;height:auto;aspect-ratio:64/50;border-radius:12px}
.fnBig1151>svg.fnCy1151{aspect-ratio:210/196}
.fnC1151 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#40602a;text-align:center}
.fnC1151.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e8c23a}
.fnC1151.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.fnC1151.no small{color:#c8d2d6}
.fnBig1151{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#f6fff0,#d4eabc);color:#2a4418;margin-top:8px}
.fnBig1151.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.fnBig1151>svg{flex:0 0 40%;max-width:230px}.fnBig1151>div{flex:1 1 auto;min-width:0}
.fnBig1151 b{font:17px/1.3 'Jua',sans-serif}.fnBig1151 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.fnBig1151 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.fnBig1151 .fnCap1151{margin:0 0 8px;background:rgba(255,255,255,.75);border-radius:10px;padding:4px 8px;font:13.5px/1.4 'Gowun Dodum',sans-serif;min-height:2.8em}
.fnBig1151.lay .fnCap1151{background:#fff8c8;font-family:'Jua',sans-serif}
.fnBig1151 .fnBtns1151{display:flex;gap:8px;flex-wrap:wrap}
.fnBig1151 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#3a6a2a;color:#fff;font:15px 'Jua',sans-serif}
.fnBig1151 button[data-fnp1151]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.fnBig1151.lay>svg{box-shadow:0 0 0 3px #8ee05a}
.fnS1151 .fnBg1151{fill:#e4f2d8}.fnS1151 .fnPd1151{fill:#bfe0ea;stroke:#8ec0d0;stroke-width:1}
.fnS1151 .fnMid1151{font:13px 'Jua',system-ui,sans-serif;fill:#2a5a3a}.fnS1151 .fnMid1151.s{font-size:11px;fill:#4a7a5a}
.fnS1151 .fnAw1151{fill:none;stroke:#3a7a2a;stroke-width:2.4;stroke-linecap:round;opacity:.45}
.fnS1151 .fnAw1151.on{opacity:1;stroke-width:3.4;stroke:#e07a1a}
.fnS1151 .fnRing1151{fill:none;stroke:transparent;stroke-width:3}
.fnS1151 .fnLb1151{font:11px 'Jua',system-ui,sans-serif;fill:#2a4418}
.fnBig1151.lay .fnSt1151{opacity:.45}.fnBig1151.lay .fnSt1151.past{opacity:.75}
.fnBig1151.lay .fnSt1151.on{opacity:1}.fnBig1151.lay .fnSt1151.on .fnRing1151{stroke:#ffb020}.fnBig1151.lay .fnSt1151.on .fnLb1151{fill:#c05a00}
@media (max-height:500px){
body .fnIntro1151{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .fnIntro1151::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-fnIntro) .fnIntro1151 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-fnIntro) .fnIntro1151 .fnSafe1151{display:none}
body:not(.ibo-fnIntro) .fnIntro1151 .fnBar1151{display:none}
body.ibo-fnIntro .fnIntro1151::after{content:'▴'}
.fnG1151{grid-template-columns:repeat(4,minmax(0,1fr))}.fnC1151{padding:6px 4px 8px;font-size:14px}.fnC1151>svg{max-width:84px}.fnC1151 small{font-size:11.5px}
.fnBig1151>svg{max-width:190px}
}
@media (max-width:520px){.fnG1151{grid-template-columns:repeat(2,minmax(0,1fr))}.fnBig1151{flex-direction:column;align-items:stretch}.fnBig1151>svg{max-width:none;width:auto;height:200px;max-height:200px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.fnIntro1151'))return;document.body.classList.toggle('ibo-fnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
