/* ================= v1.78 쌍안경 밤 관찰 (탐험 더하기) =================
   - v1.34 쌍안경은 밤이 되면 화면이 어두워서 멀리 있는 친구가 거의 안 보였어요. 그리고 친구를 가만히 살펴봐도
     이름표만 잠깐 뜨고 남는 게 없었어요(숨은 동물 찾기만 기록).
   - 밤 관찰: 밤에 쌍안경을 들면 '달빛 렌즈'로 화면이 밝아져요(쌍안경 ×1.7, 탐험가 쌍안경 ×2.1).
     렌즈 둘레가 초록빛으로 바뀌고 배율 글에 🌙가 붙어요. 쌍안경을 내리면 원래 밝기로 돌아와요(그리는 순간에만 바꿈).
   - 관찰 기록: 쌍안경 가운데에 친구를 1.2초 동안 맞춰 두면 '📒 관찰 기록'에 적혀요(종마다 한 번, 처음 적으면 🪙20).
     밤에만 나오는 친구(🌙)는 따로 세요. 이름표에 '📒 관찰 중…' → '📒 기록함'이 보여요.
     가방의 쌍안경 줄에 '관찰 기록 n종 · 🌙 n종'과 '📒' 버튼(누르면 적은 친구 목록이 펼쳐짐).
   - 업적 2개: 관찰 일기(10종), 밤의 관찰자(밤 친구 5종).
   - 저장: save.trk.obs = {종 id: 1}(없으면 빈 칸). 새 칸을 채우기만 해서 저장 형식 v13 그대로예요.
*/
const B178={exp:1,lastK:1,rec:0,err:null,open:false};
const obsMap178=()=>{save.trk=save.trk||{n:0,sp:{}};if(!save.trk.obs||typeof save.trk.obs!=='object')save.trk.obs={};return save.trk.obs;};
const obsIds178=()=>Object.keys((save.trk&&save.trk.obs)||{}).filter(id=>SPI[id]);
const nightSp178=sp=>!!sp&&sp.time==='night';
const obsN178=()=>obsIds178().length;
const obsNightN178=()=>obsIds178().filter(id=>nightSp178(SPI[id])).length;
A13('obs10',3,'관찰 일기','쌍안경으로 친구 10종 관찰 기록하기',()=>obsN178(),10,{c:300,s:6});
A13('obsN5',3,'밤의 관찰자','쌍안경으로 밤 친구 5종 관찰 기록하기',()=>obsNightN178(),5,{c:500,s:10});

document.head.insertAdjacentHTML('beforeend',`<style>
body.bino134.bn178 #binoO .hole{box-shadow:0 0 0 200vmax rgba(3,10,14,.9),inset 0 0 40px 20px rgba(28,84,58,.6)}
body.bino134.bn178 #binoO .hole::before{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(ellipse at center,rgba(120,255,170,.07),rgba(60,180,120,.12))}
body.bino134.bn178 #binoO .zt{color:#c8ffd8;background:rgba(3,10,14,.6)}
body.bino134 #tlabel .ob178{color:#b8f5c8}
#bagP .obs178l{display:none;flex-wrap:wrap;gap:5px;padding:2px 6px 8px 46px}
#bagP .obs178l.on{display:flex}
#bagP .obs178l span{font:12px/1.2 'Gowun Dodum',sans-serif;background:#eef6ef;color:#2c4a36;border-radius:99px;padding:4px 9px}
#bagP .obs178l span.n{background:#e3e8f7;color:#2b3560}
#bagP .obs178l em{font:12px 'Gowun Dodum',sans-serif;color:#56705e;font-style:normal}
#bagP .bino134 button[data-obs178]{background:#2f6b4f;margin-left:4px;min-width:48px;min-height:48px;font-size:18px}
</style>`);

/* ---- 관찰 기록 ---- */
function obsRec178(c){const sp=c&&c.sp;if(!sp||!SPI[sp.id]||c.tut)return false;const m=obsMap178();if(m[sp.id])return false;
  m[sp.id]=1;save.coins+=20;persist();updCoins();B178.rec++;try{achSoon();}catch(e){}
  const lv=binoLv134(),known=!!save.dex[sp.id],nm=known||lv>=2?sp.name:'처음 보는 친구',nt=nightSp178(sp);
  toast(`📒 관찰 기록: ${nt?'🌙 ':''}${nm} (${obsN178()}종째) +🪙20`,2.6);sfx('ok');vib(10);return true;}

/* 이름표에 관찰 진행을 붙여요 */
{const _bl178=binoLabel134;binoLabel134=function(p){_bl178.apply(this,arguments);try{if(!p||p.den)return;const sp=p.c.sp,lb=$('#tlabel'),sm=lb.querySelector('small');if(!sm)return;
  const done=!!((save.trk&&save.trk.obs)||{})[sp.id],nt=nightSp178(sp)?'🌙 ':'';
  if(done)sm.insertAdjacentHTML('beforeend',` · <span class="ob178">${nt}📒 기록함</span>`);
  else if(B134.lk&&B134.lk.c===p.c&&B134.lt>0.3)sm.insertAdjacentHTML('beforeend',` · <span class="ob178">${nt}📒 관찰 중…</span>`);}catch(e){B178.err=String(e&&e.stack||e);}};}

/* ---- 그릴 때: 밤이면 달빛 렌즈로 밝게, 그린 뒤 관찰 시간 확인 ---- */
{const _rr178=renderer.render.bind(renderer);renderer.render=function(s,c){
  if(!(s===scene&&c===camera))return _rr178(s,c);
  const nightOn=B134.on&&isNight;document.body.classList.toggle('bn178',nightOn);
  if(!nightOn){B178.lastK=1;const r=_rr178(s,c);try{post178();}catch(e){}return r;}
  const e0=renderer.toneMappingExposure,k=binoLv134()>=2?2.1:1.7;B178.exp=e0;B178.lastK=k;renderer.toneMappingExposure=e0*k;
  let r;try{r=_rr178(s,c);}finally{renderer.toneMappingExposure=e0;}
  try{post178();}catch(e){}return r;};}
function post178(){try{
  if(!B134.on)return;const t=$('#binoT');if(t){const nt=isNight;const has=/🌙/.test(t.textContent);if(nt&&!has)t.textContent='🌙 '+t.textContent;else if(!nt&&has)t.textContent=t.textContent.replace('🌙 ','');}
  const lk=B134.lk;if(lk&&!lk.den&&lk.c&&!lk.c.gone&&B134.lt>1.2)obsRec178(lk.c);}catch(e){if(!B178.err)B178.err=String(e&&e.stack||e);}}
/* 배율을 바꾸면 배율 글이 새로 써지니 🌙를 다시 붙여요 */
{const _bz178=binoZ134;binoZ134=function(){_bz178.apply(this,arguments);try{if(B134.on&&isNight)$('#binoT').textContent='🌙 '+$('#binoT').textContent.replace('🌙 ','');}catch(e){}};}

/* ---- 가방: 관찰 기록 줄 ---- */
function obsList178(){const ids=obsIds178(),lv=binoLv134();if(!ids.length)return '<em>쌍안경 가운데에 친구를 맞추고 잠깐 기다리면 여기에 적혀요</em>';
  return ids.map(id=>{const sp=SPI[id],nm=save.dex[id]||lv>=2?sp.name:'처음 보는 친구',nt=nightSp178(sp);return `<span class="${nt?'n':''}">${nt?'🌙 ':''}${nm}</span>`;}).join('');}
{const _rb178=renderBag;renderBag=function(){_rb178.apply(this,arguments);try{const row=bagP.querySelector('.bi.bino134');if(!row)return;
  const sm=row.querySelector('.tx small');if(sm)sm.insertAdjacentHTML('beforeend',` · 관찰 기록 ${obsN178()}종 · 🌙 ${obsNightN178()}종`);
  const bt=row.querySelector('button[data-bino134]');if(bt)bt.insertAdjacentHTML('afterend','<button data-obs178="1" aria-label="관찰 기록 보기">📒</button>');
  row.insertAdjacentHTML('afterend',`<div class="obs178l${B178.open?' on':''}">${obsList178()}</div>`);}catch(e){B178.err=String(e&&e.stack||e);}};}
bagP.addEventListener('click',e=>{const b=e.target.closest('button[data-obs178]');if(!b)return;e.stopImmediatePropagation();B178.open=!B178.open;const l=bagP.querySelector('.obs178l');if(l)l.classList.toggle('on',B178.open);sfx('tap');},true);

/* 밤에 쌍안경이 있으면 한 번 알려 줘요 */
setInterval(()=>{try{if(!binoLv134()||!started||paused()||!isNight||save.tips.bino178night)return;tip('bino178night','🌙 밤에는 쌍안경이 달빛 렌즈로 밝게 보여요! 가운데에 친구를 맞춰 두면 관찰 기록에 적혀요');}catch(e){}},5000);

if(window.__dbg){Object.assign(window.__dbg,{B178,obsRec178,obsN178,obsNightN178,obsIds178,toggleNight:()=>toggleNight()});
  try{Object.defineProperty(window.__dbg,'night178',{get(){return isNight;},configurable:true});}catch(e){}}
