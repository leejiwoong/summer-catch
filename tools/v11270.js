/* ================= v1.127 허물 상자 (🐛 나무 줄기 매미 허물 찾기 이어서, C4) =================
   - v1.126에서 나무 줄기 매미 허물을 모으게 했지만, 모은 허물은 토스트와 길잡이 n/5로만 잠깐 보였어요.
     어떤 허물을 모았는지, 아직 못 찾은 것은 무엇인지 다시 볼 곳이 없었어요.
   - 도감 맨 끝에 '🐛 허물' 탭(허물을 한 번이라도 모은 뒤 나타나요): 4칸(참매미·말매미·애매미 허물 + 날개돋이 중인 매미).
     · 모은 허물: 허물 그림(크기 차이가 보이게 말매미는 크게·애매미는 작게) + 이름 + 모은 수(v1.127부터 셈)
     · 아직 못 찾은 칸: 까만 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 허물 상자 n/4 막대, 모은 허물 n개, 오늘 n/5, 지금 상태(근처 허물 n개 / 밤 / 매미 없는 지역 / 낮에 나무 살피기),
       근처에 안 주운 허물이 있으면 '🐛 허물 찾기' 버튼, 매미 박사 업적 칸, '허물은 매미가 벗고 떠난 껍질이라 모아도 괜찮아요' 줄.
   - 카드를 누르면 크게 보기(그림·이야기·크기·처음 모은 날·모은 수). 길잡이 '📖 허물 상자 n/4'(1가지 이상 모았고 다 모으기 전).
   - 저장: 형식 v13 그대로. save.trk.cs1126에 '처음 모은 날' f{종류:날짜}와 '모은 수' c{종류:n}을 v1.127부터 채워요(옛 기록은 그대로, 칸만 비어요).
     탭을 열어도 저장 안 해요.
*/
const CB1127={opened:0,big:null,force:false,err:null,n:{go:0,open:0}};
const CBH1127={cham:'“맴맴” 우는 매미의 허물이에요 · 가장 흔해요',mal:'가장 큰 허물이에요 · 굵고 진한 갈색',ae:'작고 날씬한 허물이에요',emerge:'아주 가끔 · 껍질을 벗고 있는 매미'};
const CBS1127={cham:'보통',mal:'가장 커요',ae:'작아요',emerge:'보통'};
function cbErr1127(e){if(!CB1127.err){CB1127.err=String(e&&e.stack||e);console.warn('cb1127',e);}}
/* 처음 모은 날·모은 수: 주울(볼) 때만 채움 */
{const _ra1127=csRecAdd1126;csRecAdd1126=function(K,isGet){const res=_ra1127.apply(this,arguments);
  try{const o=res&&res.o;if(o&&K&&K.id){if(!o.f||typeof o.f!=='object')o.f={};if(!o.f[K.id])o.f[K.id]=dstr();if(!o.c||typeof o.c!=='object')o.c={};o.c[K.id]=(+o.c[K.id]||0)+1;}}catch(e){cbErr1127(e);}
  return res;};}
/* 읽기만 */
function cbState1127(){const r=csRec1126()||{};const L=CSK1126.map(K=>({K,known:!!(r.k&&r.k[K.id]),f:r.f&&r.f[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,unseen=0;try{for(const s of CS1126.list){if(s.got||s.fly>=0)continue;near++;if(!s.obs)unseen++;}}catch(e){}
  let place=false,regOk=false;try{place=csPlaceOk1126();regOk=csRegOk1126();}catch(e){}
  return{L,kinds:L.filter(x=>x.known).length,N:csN1126(),today:csToday1126(),bonus:csBonusToday1126(),near,unseen,place,regOk,night:!!isNight,all:L.every(x=>x.known)};}
function cbShow1127(){try{return CB1127.force||csKinds1126()>0;}catch(e){return false;}}
function cbTab1127(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="cs1127"]')||!cbShow1127())return;const s=cbState1127();
  tb.insertAdjacentHTML('beforeend',`<button data-r="cs1127" class="cbT1127${dexReg==='cs1127'?' on':''}">🐛 허물<small>${s.kinds}/${CSK1126.length}</small></button>`);}
function cbHex1127(c){return '#'+(c>>>0).toString(16).padStart(6,'0');}
/* 허물 그림(SVG, 등 쪽에서 본 모습). 크기 차이가 보이게 len으로 키움. 못 찾은 칸은 그림자 */
function cbSvg1127(K,known){const em=K.id==='emerge',sc=Math.max(0.72,Math.min(1.25,K.len)),c=known?cbHex1127(K.col):'#3d3a36',dk=known?(em?'#3f7a3f':'#4a2a10'):'#2e2a26',hi=known?(em?'#e8ffe0':'#e9c48a'):'#4a4640';
  const bark=`<rect x="0" y="0" width="100" height="90" fill="${known?'#7a5a3c':'#2c2a27'}"/>`+(known?`<path d="M12 0 Q16 45 10 90 M34 0 Q30 40 36 90 M70 0 Q74 50 68 90 M88 0 Q84 45 90 90" stroke="#5e432b" stroke-width="3" fill="none" opacity=".7"/>`:'');
  let g='';
  /* 다리 6개 */
  for(const sx of [-1,1])for(let i=0;i<3;i++){const y=34+i*13,x1=50+sx*12,x2=50+sx*(26+i*2),y2=y+(i===0?-8:i===1?2:12);g+=`<path d="M${x1} ${y} L${x2} ${y2} L${x2+sx*4} ${y2+5}" stroke="${dk}" stroke-width="3" fill="none" stroke-linecap="round"/>`;}
  if(em&&known){/* 날개 */g+=`<path d="M46 34 Q20 40 26 76 Q38 70 48 44 Z" fill="#f4fff0" opacity=".82" stroke="#bfe0b8" stroke-width="1.2"/><path d="M54 34 Q80 40 74 76 Q62 70 52 44 Z" fill="#f4fff0" opacity=".82" stroke="#bfe0b8" stroke-width="1.2"/>`;}
  /* 배(마디) */
  g+=`<ellipse cx="50" cy="52" rx="13" ry="22" fill="${c}"/>`;
  if(known)for(let i=0;i<4;i++)g+=`<path d="M${39+i} ${52+i*6} Q50 ${56+i*6} ${61-i} ${52+i*6}" stroke="${dk}" stroke-width="1.6" fill="none" opacity=".75"/>`;
  /* 가슴·머리·눈 */
  g+=`<ellipse cx="50" cy="31" rx="14" ry="10" fill="${c}"/><ellipse cx="50" cy="20" rx="12" ry="6" fill="${c}"/>`;
  g+=`<circle cx="39" cy="19" r="3.6" fill="${dk}"/><circle cx="61" cy="19" r="3.6" fill="${dk}"/>`;
  if(known&&!em)g+=`<path d="M50 23 L50 42" stroke="${dk}" stroke-width="2.4"/><path d="M45 26 Q50 24 55 26" stroke="${hi}" stroke-width="1.4" fill="none"/>`;
  if(known)g+=`<ellipse cx="44" cy="44" rx="3" ry="7" fill="${hi}" opacity=".45"/>`;
  if(!known)g+=`<text x="50" y="58" text-anchor="middle" font-size="22" fill="#cfc6b8" font-family="Jua,sans-serif">?</text>`;
  const k=sc.toFixed(3);
  return `<svg viewBox="0 0 100 90" aria-hidden="true">${bark}<g transform="translate(50 46) scale(${k}) translate(-50 -46)">${g}</g></svg>`;}
function cbCard1127(x,i){const K=x.K;
  if(x.known)return `<button class="cbC1127 ok${K.rare?' em':''}" data-cb1127="${i}">${cbSvg1127(K,true)}<b>${K.nm}</b><small>${K.rare?(x.c?`본 횟수 ${x.c}번`:'봤어요'):(x.c?`모은 수 ${x.c}개`:'모았어요')} · ${CBS1127[K.id]}</small></button>`;
  return `<button class="cbC1127 no" data-cb1127="${i}">${cbSvg1127(K,false)}<b>❓ ${K.rare?'아직 못 본 장면':'아직 못 찾은 허물'}</b><small>${CBH1127[K.id]||''}</small></button>`;}
function cbFmtD1127(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
function renderCb1127(base){try{
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('cs1127on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));cbTab1127();const tb=$('#dTabs').querySelector('[data-r="cs1127"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=cbState1127(),a=typeof ACH_BY!=='undefined'&&ACH_BY.cs4,M=CSK1126.length;
  const now1=!s.regOk?'🌍 이 지역엔 매미가 없어요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 허물은 낮에 나무 줄기에서 찾아요.'
    :s.unseen?`🐛 지금 근처 나무 줄기에 허물이 ${s.unseen}개 붙어 있어요!`
    :s.place?'🌳 낮에 둘레 나무 줄기(내 키쯤)를 잘 살펴봐요. 하나둘 붙어 있어요.':'🌳 숲 땅 위에서 나무 줄기를 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="cbIntro">🐛 허물 상자 · ${s.kinds}/${M} · 모은 허물 ${s.N}개 · 오늘 ${Math.min(s.today,CS_GOAL1126)}/${CS_GOAL1126}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 ${CS_GOAL1126}개 모으면 🪙${CS_RW1126} ✨1.`}</small>
  <div class="cbBar"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="cbMs"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 매미 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.unseen&&s.place&&!s.night?'<button data-cb1127go="1">🐛 허물 찾기</button>':''}</div>
  <div class="cbSafe">🌿 허물은 매미가 벗고 떠난 껍질이라 모아도 괜찮아요. 날개돋이 중인 매미는 만지지 말고 보기만 해요.</div></div>`;
  h+=`<div class="cbG1127">${s.L.map(cbCard1127).join('')}</div>`;
  if(CB1127.big!=null&&s.L[CB1127.big]){const x=s.L[CB1127.big],K=x.K;
    const sub=x.known?[`크기: ${CBS1127[K.id]}`,x.c?(K.rare?`본 횟수 ${x.c}번`:`모은 수 ${x.c}개`):'',x.f?`처음 ${K.rare?'본':'모은'} 날 ${cbFmtD1127(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${CBH1127[K.id]||''}`;
    h+=`<div class="cbBig1127 ${x.known?'ok':'no'}" data-cbbig="${CB1127.big}">${cbSvg1127(K,x.known)}<div><b>${x.known?(K.rare?'🦗 ':'🐛 ')+K.nm:(K.rare?'❓ 아직 못 본 장면':'❓ 아직 못 찾은 허물')}<small>${sub}</small></b>
      <p>${x.known?K.fact:K.rare?'낮에 나무 줄기를 살피다 보면 아주 가끔 껍질을 벗고 있는 매미를 만나요. 살금살금 다가가 보기만 해요.':'낮에 숲 나무 줄기를 살펴보세요. 가까이(2걸음쯤) 가면 살살 떼어 모아요.'}</p>
      <button data-cbx1127="1">닫기</button></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 허물 ${s.kinds}/${M} · 모은 허물 ${s.N}개`;
  CB1127.opened++;}catch(e){cbErr1127(e);}}
{const _rd1127=renderDex;renderDex=function(){document.body.classList.toggle('cs1127on',dexReg==='cs1127');if(dexReg==='cs1127'){renderCb1127(_rd1127);return;}
  _rd1127.apply(this,arguments);try{cbTab1127();}catch(e){cbErr1127(e);}};}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='cs1127')return;const t=e.target;try{
  const g=t.closest('button[data-cb1127go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}CB1127.n.go++;closeDex();goGo1300('cs1126');return;}
  const x=t.closest('button[data-cbx1127]');if(x){e.stopPropagation();CB1127.big=null;renderDex();return;}
  const c=t.closest('button[data-cb1127]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.cb1127;CB1127.big=CB1127.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.cbBig1127');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){cbErr1127(err);}});
function openCb1127(){try{bagP.classList.remove('open');}catch(e){}CB1127.big=null;CB1127.n.open++;dexReg='cs1127';openDex();try{tabShow1350();}catch(e){}}
/* 길잡이 */
{const _gg1127=goGo1300;goGo1300=function(go){if(go==='dex:cs1127'){$('#quest').classList.remove('on');G1300.go++;openCb1127();return;}return _gg1127.apply(this,arguments);};}
{const _g1127=goals1300;goals1300=function(){const G=_g1127.apply(this,arguments);try{const s=cbState1127();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='csbox1127')){const it={k:'csbox1127',t:`📖 허물 상자 ${s.kinds}/${CSK1126.length}`,sub:'모은 허물 그림과 이야기, 못 찾은 허물 힌트를 볼 수 있어요',r:s.kinds/CSK1126.length,rw:'',btn:'상자',go:'dex:cs1127'};
    let j=-1;for(const k of ['cs1126','msbook1113','msh1112']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){cbErr1127(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{CB1127:{get:()=>CB1127,configurable:true},cbState1127:{value:cbState1127,configurable:true},
  openCb1127:{value:openCb1127,configurable:true},renderDex1127:{value:()=>renderDex(),configurable:true},goals1127:{value:()=>goals1300(),configurable:true},
  goGo1127:{value:g=>goGo1300(g),configurable:true},closeDex1127:{value:()=>closeDex(),configurable:true},csRecAdd1127:{value:(k,g)=>csRecAdd1126(CSI1126[k],g),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="cb1127s">
#dTabs button.cbT1127{background:linear-gradient(135deg,#5a3a14,#a8682a);color:#fff6e0}#dTabs button.cbT1127.on{outline:3px solid #ffd59a}
body.cs1127on .dfl,body.cs1127on .fl120,body.cs1127on .sl126{display:none!important}
body .cbIntro{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#3e5a22,#7a8a2a)!important;grid-column:1/-1}
body .cbIntro small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .cbIntro .cbBar{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .cbIntro .cbBar i{display:block;height:100%;background:linear-gradient(90deg,#fff1b0,#e0a040);border-radius:99px}
body .cbIntro .cbMs{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .cbIntro .cbMs span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .cbIntro .cbMs span.ok{background:#fff3d0;color:#5a3a10}body .cbIntro .cbMs span b{display:block;font-size:12px;opacity:.9}
body .cbIntro .cbMs button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .cbIntro .cbSafe{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.18);border-radius:var(--r-sm,12px);padding:4px 8px}
.cbG1127{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.cbC1127{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#fff8e8,#f3e2c0);color:#5a3414;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.cbC1127 svg,.cbBig1127 svg{width:100%;max-width:120px;height:auto;aspect-ratio:100/90;border-radius:12px}
.cbC1127 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#7a5634;text-align:center}
.cbC1127.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #9fd890}
.cbC1127.no{background:linear-gradient(180deg,#5a5248,#3e3832);color:#e8dccb}.cbC1127.no small{color:#cfc3b0}
.cbBig1127{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#fff8e8,#f0d9ad);color:#4a2a10;margin-top:8px}
.cbBig1127.no{background:linear-gradient(135deg,#4a4239,#2e2924);color:#f3e8d6}
.cbBig1127 svg{flex:0 0 36%;max-width:200px}.cbBig1127>div{flex:1 1 auto;min-width:0}
.cbBig1127 b{font:17px/1.3 'Jua',sans-serif}.cbBig1127 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.cbBig1127 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.cbBig1127 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#7a5a2a;color:#fff6e0;font:15px 'Jua',sans-serif}
@media (max-height:500px){
body .cbIntro{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .cbIntro::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-cbIntro) .cbIntro small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-cbIntro) .cbIntro .cbSafe{display:none}
body:not(.ibo-cbIntro) .cbIntro .cbBar{display:none}
body.ibo-cbIntro .cbIntro::after{content:'▴'}
.cbG1127{grid-template-columns:repeat(4,minmax(0,1fr))}.cbC1127{padding:6px 4px 8px;font-size:14px}.cbC1127 svg{max-width:84px}.cbC1127 small{font-size:11.5px}
}
@media (max-width:520px){.cbG1127{grid-template-columns:repeat(2,minmax(0,1fr))}.cbBig1127{flex-direction:column;align-items:stretch}.cbBig1127 svg{max-width:none;max-height:180px}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.cbIntro'))return;document.body.classList.toggle('ibo-cbIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
