/* ================= v1.113 버섯 노트 (🍄 비 갠 뒤 버섯 관찰 이어서, C4) =================
   - v1.112에서 비 갠 뒤 버섯을 관찰하게 했지만, 본 버섯은 이름표와 토스트로 잠깐만 보였어요(길잡이에 n/6만).
     어떤 버섯을 봤는지, 아직 못 본 버섯은 무엇인지 다시 볼 곳이 없었어요.
   - 도감 맨 끝에 '🍄 버섯' 탭(버섯을 한 번이라도 관찰한 뒤 나타나요): 버섯 6가지를 버섯 카드로 보여 줘요.
     · 본 버섯: 버섯 그림 + 이름 + 자라는 곳(나무 밑동 / 나무 밑·풀밭), 독버섯은 ⚠️ 독버섯 배지
     · 아직 못 본 버섯: 까만 그림자 + ❓ + 찾는 힌트(예: '빨간 갓에 하얀 점')
     · 맨 위 안내 상자: 버섯 노트 n/6 막대, 관찰 n번, 오늘 n/3, 지금 상태(근처 버섯 n군데 / 비 오는 중 / 비 그친 뒤 올라와요),
       근처에 안 본 버섯이 있으면 '🍄 버섯 찾기' 버튼, 버섯 박사 업적 칸, '숲속 버섯은 만지거나 먹지 않아요' 안전 줄.
   - 카드를 누르면 크게 보기(그림·이야기·자라는 곳·처음 본 날). 길잡이 '📖 버섯 노트 n/6'(1가지 이상 봤고 다 모으기 전).
   - 저장: 형식 v13 그대로. save.trk.msh1112에 '처음 본 날' f{종류:날짜}를 새 버섯을 처음 볼 때만 채워요(옛 기록은 그대로, 날짜 칸만 비어요).
     탭을 열어도 저장 안 해요.
*/
const MN1113={opened:0,big:null,force:false,err:null,n:{go:0,open:0}};
const MSH1113={egg:'하얀 달걀 껍질을 깨고 나와요',fly:'빨간 갓에 하얀 점이 콕콕',chan:'노란 깔때기 모양이에요',puff:'동글동글 공처럼 생겼어요',reishi:'나무 밑동에 붙어 자라요',veil:'하얀 그물 치마 · 아주 드물어요'};
function mnErr1113(e){if(!MN1113.err){MN1113.err=String(e&&e.stack||e);console.warn('msn1113',e);}}
function mnHex1113(c){return '#'+(c>>>0).toString(16).padStart(6,'0');}
/* 처음 본 날: 새 버섯을 처음 관찰할 때만 채움 */
{const _ob1113=msObserve1112;msObserve1112=function(s){const was=!!(s&&s.k&&msKnown1112(s.k.id))||!!(s&&s.obs);const o=_ob1113.apply(this,arguments);
  try{if(!was&&s&&s.k){const r=msRec1112();if(r&&r.k&&r.k[s.k.id]){if(!r.f||typeof r.f!=='object')r.f={};if(!r.f[s.k.id]){r.f[s.k.id]=dstr();persist();}}}}catch(e){mnErr1113(e);}return o;};}
/* 읽기만 */
function mnState1113(){const r=msRec1112()||{};const L=MSK1112.map(K=>({K,known:!!(r.k&&r.k[K.id]),f:r.f&&r.f[K.id]||null}));
  let near=0,unobs=0;try{for(const s of MS1112.list){if(s.g<0.6||s.w>0.4)continue;near++;if(!s.obs)unobs++;}}catch(e){}
  let rain=false;try{rain=pdRaining1110();}catch(e){}
  return{L,kinds:L.filter(x=>x.known).length,N:msN1112(),today:msToday1112(),bonus:msBonusToday1112(),near,unobs,rain,all:L.every(x=>x.known)};}
function mnShow1113(){try{return MN1113.force||msN1112()>0;}catch(e){return false;}}
function mnTab1113(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="msh1113"]')||!mnShow1113())return;const s=mnState1113();
  tb.insertAdjacentHTML('beforeend',`<button data-r="msh1113" class="mnT1113${dexReg==='msh1113'?' on':''}">🍄 버섯<small>${s.kinds}/${MSK1112.length}</small></button>`);}
/* 버섯 그림(SVG). 못 본 버섯은 그림자 */
function mnSvg1113(K,known){const c=known?mnHex1113(K.cap):'#3d3a36',st=known?mnHex1113(K.stem!=null?K.stem:0xefe6cf):'#4a4640',wh=known?'#fbf8ef':'#4a4640',dk='#2e2a26';
  let g='';const gr=`<ellipse cx="50" cy="74" rx="34" ry="4" fill="${known?'#7fb069':'#2c2a27'}" opacity=".55"/>`;
  if(K.shape==='dome'){g+=`<rect x="44" y="40" width="12" height="34" rx="5" fill="${st}"/>`;if(K.volva)g+=`<ellipse cx="50" cy="71" rx="11" ry="6" fill="${wh}"/>`;
    g+=`<path d="M22 44 Q22 14 50 14 Q78 14 78 44 Z" fill="${c}"/>`;
    if(K.dots&&known)g+=[[38,26,4],[52,21,3.5],[63,30,4],[45,36,3],[30,38,3],[68,40,2.6]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${wh}"/>`).join('');}
  else if(K.shape==='funnel'){g+=`<rect x="44" y="38" width="12" height="36" rx="5" fill="${st}"/><path d="M20 22 Q50 30 80 22 L58 44 Q50 48 42 44 Z" fill="${c}"/>`;
    if(known)g+=`<path d="M20 22 Q50 30 80 22" stroke="#c98a10" stroke-width="2" fill="none"/>`;}
  else if(K.shape==='ball'){g+=`<ellipse cx="50" cy="52" rx="22" ry="21" fill="${c}"/>`;if(known)g+=`<ellipse cx="50" cy="32" rx="4" ry="2" fill="#b8a888"/><circle cx="42" cy="46" r="2" fill="#fff" opacity=".7"/>`;}
  else if(K.shape==='shelf'){g+=`<rect x="10" y="4" width="22" height="72" rx="4" fill="${known?'#6b4a2e':dk}"/>`;
    g+=`<path d="M30 52 Q66 44 76 54 Q62 62 30 60 Z" fill="${c}"/><path d="M30 34 Q58 28 66 37 Q55 44 30 42 Z" fill="${c}"/>`;
    if(known)g+=`<path d="M30 59 Q62 61 76 54" stroke="#d8a24a" stroke-width="2.4" fill="none"/><path d="M30 41 Q55 43 66 37" stroke="#d8a24a" stroke-width="2" fill="none"/>`;}
  else if(K.shape==='veil'){g+=`<rect x="45" y="26" width="10" height="48" rx="4" fill="${st}"/>`;
    g+=known?`<path d="M45 34 L30 70 L70 70 L55 34 Z" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M45 34 L38 70 M55 34 L62 70 M50 34 L50 70 M41 46 L59 46 M36 58 L64 58" stroke="#fff" stroke-width="1.4"/>`
      :`<path d="M45 34 L30 70 L70 70 L55 34 Z" fill="${dk}"/>`;
    g+=`<path d="M40 30 Q50 6 60 30 Z" fill="${c}"/>`;}
  if(!known)g+=`<text x="50" y="50" text-anchor="middle" font-size="22" fill="#cfc6b8" font-family="Jua,sans-serif">?</text>`;
  return `<svg viewBox="0 0 100 80" aria-hidden="true">${gr}${g}</svg>`;}
function mnWhere1113(K){return K.tree?'나무 밑동에 붙어요':'나무 밑·풀밭';}
function mnCard1113(x,i){const K=x.K;
  if(x.known)return `<button class="mnC1113 ok${K.poison?' po':''}" data-mn1113="${i}">${mnSvg1113(K,true)}<b>${K.nm}</b><small>${K.poison?'<em>⚠️ 독버섯</em> · ':''}${mnWhere1113(K)}</small></button>`;
  return `<button class="mnC1113 no" data-mn1113="${i}">${mnSvg1113(K,false)}<b>❓ 아직 못 본 버섯</b><small>${MSH1113[K.id]||''}</small></button>`;}
function mnFmtD1113(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
function renderMn1113(base){try{
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('msh1113on');document.body.classList.remove('qz187on','ph184on','con1104on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));mnTab1113();const tb=$('#dTabs').querySelector('[data-r="msh1113"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=mnState1113(),a=typeof ACH_BY!=='undefined'&&ACH_BY.msh6,M=MSK1112.length;
  const now1=s.unobs?`🍄 지금 근처에 안 본 버섯이 ${s.unobs}군데 있어요! 시들기 전에 가 봐요.`:s.near?'🍄 근처 버섯은 다 관찰했어요. 다음 비를 기다려요.'
    :s.rain?'☔ 지금 비가 와요. 비가 그치면 나무 밑·풀밭에 버섯이 올라와요.':'비가 한동안 오다 그치면 나무 밑·풀밭에 버섯이 올라와요(4~5분 뒤 시들어요).';
  let h=`<div class="mnIntro">🍄 버섯 노트 · 본 버섯 ${s.kinds}/${M} · 관찰 ${s.N}번 · 오늘 ${Math.min(s.today,MS_GOAL1112)}/${MS_GOAL1112}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 ${MS_GOAL1112}군데 관찰하면 🪙${MS_RW1112} ✨1.`}</small>
  <div class="mnBar"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="mnMs"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 버섯 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.unobs?'<button data-mn1113go="1">🍄 버섯 찾기</button>':''}</div>
  <div class="mnSafe">✋ 숲속 버섯은 독이 있을 수 있어요. 만지거나 먹지 말고 눈으로만 봐요.</div></div>`;
  h+=`<div class="mnG1113">${s.L.map(mnCard1113).join('')}</div>`;
  if(MN1113.big!=null&&s.L[MN1113.big]){const x=s.L[MN1113.big],K=x.K;
    h+=`<div class="mnBig1113 ${x.known?'ok':'no'}" data-mnbig="${MN1113.big}">${mnSvg1113(K,x.known)}<div><b>${x.known?'🍄 '+K.nm:'❓ 아직 못 본 버섯'}${x.known&&K.poison?' <em>⚠️ 독버섯</em>':''}<small>${x.known?`자라는 곳: ${mnWhere1113(K)}${K.w<=1?' · 아주 드물어요':''}${x.f?` · 처음 본 날 ${mnFmtD1113(x.f)}`:''}`:`힌트: ${MSH1113[K.id]||''}`}</small></b>
      <p>${x.known?K.fact:'비가 그친 뒤 나무 밑과 풀밭을 둘러보세요. 가까이(2걸음쯤) 가면 관찰돼요.'}</p>
      <button data-mnx1113="1">닫기</button></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 버섯 ${s.kinds}/${M} · 관찰 ${s.N}번`;
  MN1113.opened++;}catch(e){mnErr1113(e);}}
{const _rd1113=renderDex;renderDex=function(){document.body.classList.toggle('msh1113on',dexReg==='msh1113');if(dexReg==='msh1113'){renderMn1113(_rd1113);return;}
  _rd1113.apply(this,arguments);try{mnTab1113();}catch(e){mnErr1113(e);}};}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='msh1113')return;const t=e.target;try{
  const g=t.closest('button[data-mn1113go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}MN1113.n.go++;closeDex();goGo1300('msh1112');return;}
  const x=t.closest('button[data-mnx1113]');if(x){e.stopPropagation();MN1113.big=null;renderDex();return;}
  const c=t.closest('button[data-mn1113]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.mn1113;MN1113.big=MN1113.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.mnBig1113');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){mnErr1113(err);}});
function openMn1113(){try{bagP.classList.remove('open');}catch(e){}MN1113.big=null;MN1113.n.open++;dexReg='msh1113';openDex();try{tabShow1350();}catch(e){}}
/* 길잡이 */
{const _gg1113=goGo1300;goGo1300=function(go){if(go==='dex:msh1113'){$('#quest').classList.remove('on');G1300.go++;openMn1113();return;}return _gg1113.apply(this,arguments);};}
{const _g1113=goals1300;goals1300=function(){const G=_g1113.apply(this,arguments);try{const s=mnState1113();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='msbook1113')){const it={k:'msbook1113',t:`📖 버섯 노트 ${s.kinds}/${MSK1112.length}`,sub:'본 버섯 그림과 이야기, 못 본 버섯 힌트를 볼 수 있어요',r:s.kinds/MSK1112.length,rw:'',btn:'노트',go:'dex:msh1113'};
    const j=G.findIndex(g=>g.k==='msh1112');if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){mnErr1113(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{MN1113:{get:()=>MN1113,configurable:true},mnState1113:{value:mnState1113,configurable:true},
  openMn1113:{value:openMn1113,configurable:true},renderDex1113:{value:()=>renderDex(),configurable:true},goals1113:{value:()=>goals1300(),configurable:true},
  goGo1113:{value:g=>goGo1300(g),configurable:true},closeDex1113:{value:()=>closeDex(),configurable:true},msObserve1113:{value:s=>msObserve1112(s),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="mn1113s">
#dTabs button.mnT1113{background:linear-gradient(135deg,#7a3e1c,#c2702e);color:#fff6e0}#dTabs button.mnT1113.on{outline:3px solid #ffd59a}
body.msh1113on .dfl,body.msh1113on .fl120,body.msh1113on .sl126{display:none!important}
body .mnIntro{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#4a3018,#8a5a2a)!important;grid-column:1/-1}
body .mnIntro small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .mnIntro .mnBar{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .mnIntro .mnBar i{display:block;height:100%;background:linear-gradient(90deg,#ffe9b0,#ffb347);border-radius:99px}
body .mnIntro .mnMs{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .mnIntro .mnMs span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .mnIntro .mnMs span.ok{background:#fff3d0;color:#5a3a10}body .mnIntro .mnMs span b{display:block;font-size:12px;opacity:.9}
body .mnIntro .mnMs button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .mnIntro .mnSafe{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.18);border-radius:var(--r-sm,12px);padding:4px 8px}
.mnG1113{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.mnC1113{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#fff8e8,#f3e2c0);color:#5a3414;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.mnC1113 svg,.mnBig1113 svg{width:100%;max-width:120px;height:auto;aspect-ratio:100/80}
.mnC1113 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#7a5634;text-align:center}
.mnC1113 em,.mnBig1113 em{font-style:normal;color:#c0281c;font-family:'Jua',sans-serif}
.mnC1113.po{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e6a19a}
.mnC1113.no{background:linear-gradient(180deg,#5a5248,#3e3832);color:#e8dccb}.mnC1113.no small{color:#cfc3b0}
.mnBig1113{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#fff8e8,#f0d9ad);color:#4a2a10;margin-top:8px}
.mnBig1113.no{background:linear-gradient(135deg,#4a4239,#2e2924);color:#f3e8d6}
.mnBig1113 svg{flex:0 0 36%;max-width:200px}.mnBig1113>div{flex:1 1 auto;min-width:0}
.mnBig1113 b{font:17px/1.3 'Jua',sans-serif}.mnBig1113 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.mnBig1113 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.mnBig1113 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#8a5a2a;color:#fff6e0;font:15px 'Jua',sans-serif}
@media (max-height:500px){
body .mnIntro{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .mnIntro::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-mnIntro) .mnIntro small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-mnIntro) .mnIntro .mnSafe{display:none}
body:not(.ibo-mnIntro) .mnIntro .mnBar{display:none}
body.ibo-mnIntro .mnIntro::after{content:'▴'}
.mnG1113{grid-template-columns:repeat(6,minmax(0,1fr))}.mnC1113{padding:6px 4px 8px;font-size:14px}.mnC1113 svg{max-width:84px}.mnC1113 small{font-size:11.5px}
}
@media (max-width:520px){.mnG1113{grid-template-columns:repeat(2,minmax(0,1fr))}.mnBig1113{flex-direction:column;align-items:stretch}.mnBig1113 svg{max-width:none;max-height:180px}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.mnIntro'))return;document.body.classList.toggle('ibo-mnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
