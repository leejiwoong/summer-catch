/* ================= v1.32 반짝이 도감 (ROADMAP C1 다음 단계) =================
   - 진행 곡선 점검(docs/PROGRESSION.md): 보통 아이는 약 13일째 현실 도감 126종을 다 모으고, 그 뒤 남는 큰 목표가
     반짝이 색 친구 15종(2달에 9종쯤)이에요. 그런데 반짝이 색은 지역 도감 카드의 작은 노란 띠로만 보여서
     몇 종이 있는지, 어떤 색인지, 어디서 찾는지 알 수 없었어요.
   - 도감 맨 끝에 '✨ 반짝이' 탭: 15종 반짝이 색 그림(못 만난 건 그림자), 이름·사는 곳·만나는 때·잡는 도구,
     원래 친구를 잡을 때 반짝이 색일 확률, 맨 위에 n/15 진행 막대와 1·5·10·15종 보상 칸.
     카드를 누르면 자세히 보기(반짝이 색 그림·원래 색과 비교·찾는 법).
   - 업적 2개 추가: 반짝이 모으미(5종), 무지개 도감 박사(15종 모두, 칭호). 기존 1종·10종 업적은 그대로.
   - 다음 목표 길잡이의 '반짝이 색 친구 n/15' 버튼은 이 탭을 바로 열어요.
   - 플레이 점검에서 찾은 것: 폰 가로(800×360)에서 힘겨루기·릴 감기 미니게임 창이 화면보다 커서
     '지금!/감기!' 버튼이 아래로 잘렸어요(★3 이상·희귀·큰 짐승을 잡을 때마다) → 낮은 화면에서는 그림·여백을 줄여 버튼까지 다 보이게.
   - 저장 데이터(SAVE_V14)는 건드리지 않아요. save.dex[id].rare(이미 있던 값)만 읽어요.
*/
const SH1320=SPECIES.filter(s=>s.rare);
const shinyDex1320=()=>SH1320.filter(s=>save.dex[s.id]&&save.dex[s.id].rare).length;
const SHM1320=[{n:1,a:'rare1'},{n:5,a:'rare5'},{n:10,a:'rare10'},{n:SH1320.length,a:'rareall'}];
A13('rare5',0,'반짝이 모으미','희귀한 색 친구 5종 모으기',()=>shinyDex1320(),5,{c:300,s:8});
A13('rareall',0,'무지개 도감 박사','희귀한 색 친구 '+SH1320.length+'종 모두 모으기',()=>shinyDex1320(),SH1320.length,{c:2000,s:40},'무지개 도감 박사');
document.head.insertAdjacentHTML('beforeend',`<style>
#dTabs button.shT{background:linear-gradient(135deg,#ffb84a,#ff7ab8 55%,#9a7aff);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.25)}#dTabs button.shT.on{outline:3px solid #ffcf5a}
.shHead{grid-column:1/-1;background:linear-gradient(135deg,#5a3aa0,#c04a9a 60%,#e08a3a);color:#fff;border-radius:var(--r-lg,18px);padding:10px 14px;font:16px/1.4 'Jua',sans-serif;margin-bottom:8px}
.shHead small{display:block;font:13px/1.45 'Gowun Dodum',sans-serif;opacity:.95;margin-top:3px}
.shBar{height:12px;border-radius:99px;background:rgba(255,255,255,.28);overflow:hidden;margin:8px 0 6px}.shBar i{display:block;height:100%;background:linear-gradient(90deg,#fff3a0,#ffd24a);border-radius:99px}
.shMs{display:flex;gap:6px;flex-wrap:wrap}.shMs span{flex:1 1 0;min-width:64px;text-align:center;background:rgba(255,255,255,.18);border-radius:var(--r-sm,12px);padding:4px 4px;font:13px/1.3 'Jua',sans-serif}
.shMs span.ok{background:#fff3b8;color:#7a4a00}.shMs span b{display:block;font-size:12px;opacity:.9}
.dc.shc .ph{background:radial-gradient(circle at 50% 40%,#fff8d8,#ffe6f2 60%,#eae2ff)}.dc.shc.has{border-color:#ffc84a;box-shadow:0 0 0 2px #ffe08a inset}
.dc.shc .ph img.sil{filter:brightness(0) opacity(.28)}.dc.shc .sbs{font:12px/1.35 'Gowun Dodum',sans-serif;color:#7a6a5a;margin-top:2px}
.dc.shc .spk{position:absolute;right:4px;top:2px;font-size:18px;animation:shine 1.6s ease-in-out infinite alternate}
body #ddImg.sil1320{background:transparent!important;box-shadow:none!important}
#ddCmp1320{display:none;gap:10px;justify-content:center;margin:6px 0 2px}#ddCmp1320.on{display:flex}#ddCmp1320 figure{margin:0;text-align:center;font:13px 'Jua',sans-serif;color:#6a5a4a}
@media (max-height:440px){body #mg .card{padding:10px 16px 12px}body #mg h2{font-size:22px}body #mgImg{height:70px;margin:2px auto}body #mgMsg{font-size:16px;min-height:22px;line-height:1.3}body #mgBar{margin:6px 0}body #mgHits{margin:2px 0 6px;font-size:22px}body #mgTap{min-height:52px}}
#ddCmp1320 img{width:84px;height:84px;object-fit:contain;background:#f6f1e6;border-radius:var(--r-sm,12px);display:block;margin-bottom:2px}
</style>`);
function shinyTab1320(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="shiny"]'))return;tb.insertAdjacentHTML('beforeend',`<button data-r="shiny" class="shT${dexReg==='shiny'?' on':''}">✨ 반짝이<small>${shinyDex1320()}/${SH1320.length}</small></button>`);}
const _rd1320=renderDex;renderDex=function(){if(dexReg==='shiny'){renderShinyDex1320();return;}_rd1320();shinyTab1320();};
function shPass1320(sp){const r=save.dex[sp.id],got=!!(r&&r.rare);if(dexF==='has'&&!got)return false;if(dexF==='not'&&got)return false;
  const q=(dexQ||'').trim().toLowerCase();if(!q)return true;const hay=((got?sp.rare.name+' ':'')+(r?sp.name+' ':'')+REGIONS[sp.reg].name+' '+sp.hint).toLowerCase();return hay.includes(q);}
function renderShinyDex1320(){const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';_rd1320();dexReg=keep;
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));shinyTab1320();$('#dTabs').querySelector('[data-r="shiny"]').classList.add('on');
  {const on=$('#dTabs [data-r="shiny"]');requestAnimationFrame(()=>{try{on.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const n=shinyDex1320(),N=SH1320.length,nx=SHM1320.find(m=>n<m.n);
  let h=`<div class="shHead">✨ 반짝이 색 친구 ${n}/${N}<small>친구를 잡을 때 아주 가끔 반짝이 색으로 나와요. 행운 부적을 쓰면 더 자주 나와요.${nx?` 다음 보상까지 ${nx.n-n}종!`:' 모두 모았어요. 무지개 도감 박사!'}</small>
  <div class="shBar"><i style="width:${Math.round(n/N*100)}%"></i></div><div class="shMs">${SHM1320.map(m=>{const a=ACH_BY[m.a],ok=n>=m.n;return `<span class="${ok?'ok':''}">${ok?'✅':'🎁'} ${m.n}종<b>${a?(a.rw.c?'🪙'+a.rw.c:'')+(a.rw.s?' ✨'+a.rw.s:''):''}${a&&a.ti?' · 칭호':''}</b></span>`;}).join('')}</div></div><div class="grid">`;
  const list=SH1320.filter(shPass1320).sort((a,b)=>Object.keys(REGIONS).indexOf(a.reg)-Object.keys(REGIONS).indexOf(b.reg)||(b.rare.p-a.rare.p));
  for(const sp of list){const r=save.dex[sp.id],got=!!(r&&r.rare);const pct=Math.max(0.1,Math.round(sp.rare.p*1000)/10);
    h+=`<button class="dc shc${got?' has':''}" data-sh="${sp.id}"><div class="ph" style="--tc:${tierOf(sp).col}"><img alt="" class="${got?'':'sil'}" src="${artURL(sp,true)}" onerror="this.onerror=null;this.src=window.__th('${sp.id}')">${got?'<span class="spk">✨</span>':'<span class="q">?</span>'}</div><div class="nm">${got?sp.rare.name:'???'}</div><div class="sbs">${r?sp.name:'???'}의 반짝이 색 · ${REGIONS[sp.reg].name}<br>잡을 때 ${pct}%</div>${got?'':hintChips(sp)}</button>`;}
  h+='</div>';if(!list.length)h=`<div class="dempty">조건에 맞는 반짝이 색 친구가 없어요</div>`;$('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 반짝이 색 친구 ${n}/${N}종 · 현실 도감 ${dexCount()}/${SPECIES.length}종 · ${save.total}마리 채집`;}
function shinyDetail1320(sp){const r=save.dex[sp.id],got=!!(r&&r.rare);
  $('#ddName').textContent=got?'✨ '+sp.rare.name:'✨ ??? (아직 못 만났어요)';
  {const im=$('#ddImg');im.onerror=()=>{im.onerror=null;im.src=thumb(sp);};im.src=artURL(sp,true);im.style.filter=got?'':'brightness(0) opacity(.3)';im.classList.toggle('sil1320',!got);}
  let cmp=$('#ddCmp1320');if(!cmp){cmp=document.createElement('div');cmp.id='ddCmp1320';$('#ddImg').insertAdjacentElement('afterend',cmp);}
  if(got){cmp.innerHTML=`<figure><img alt="" src="${artURL(sp,false)}">원래 색</figure><figure><img alt="" src="${artURL(sp,true)}">반짝이 색</figure>`;cmp.classList.add('on');}else{cmp.innerHTML='';cmp.classList.remove('on');}
  const tl=toolOf(sp),pct=Math.max(0.1,Math.round(sp.rare.p*1000)/10);
  $('#ddRow').innerHTML=`<div>원래 친구<b style="font-size:15px">${r?sp.name:'???'}</b></div><div>잡을 때 반짝이 색<b>${pct}%</b></div><div>사는 곳<b>${REGIONS[sp.reg].name}</b></div><div>잡는 도구<b style="font-size:15px">${tl.t}</b></div><div>나오는 때<b style="font-size:15px">${sp.time==='night'?'밤':sp.time==='day'?'낮':'낮·밤 언제나'}</b></div><div>찾는 법<b style="font-size:15px">${sp.hint}</b></div><div>잡은 원래 친구<b>${r?r.n:0}마리</b></div>`;
  $('#ddFact').textContent=got?`${sp.name} ${Math.round(1/sp.rare.p)}마리 중 1마리쯤 이런 색으로 태어나요. 반짝이 색 친구는 사육장에서도 반짝이 색 그대로예요.`:`${r?sp.name:'이 친구'}를 많이 잡다 보면 언젠가 반짝이 색이 나와요. 행운 부적을 쓰면 더 잘 나와요!`;
  $('#dd').classList.add('on');$('#dd').scrollTop=0;}
$('#dGrid').addEventListener('click',e=>{const b=e.target.closest('.dc[data-sh]');if(!b)return;e.stopImmediatePropagation();e.stopPropagation();const sp=SPI[b.dataset.sh];if(!sp)return;try{sfx('tap');}catch(_){ }shinyDetail1320(sp);},true);
/* 일반 도감 자세히 보기로 돌아가면 비교 칸을 숨겨요 */
$('#dGrid').addEventListener('click',e=>{if(e.target.closest('.dc[data-s]')){const c=$('#ddCmp1320');if(c)c.classList.remove('on');$('#ddImg').classList.remove('sil1320');}},true);
/* 다음 목표 길잡이: 반짝이 버튼 → 반짝이 탭 */
{const _g1320=goals1300;goals1300=function(){const G=_g1320();for(const g of G)if(g&&g.go==='dex'&&/^✨ 반짝이/.test(g.t||''))g.go='dex:shiny';return G;};
 const _gg1320=goGo1300;goGo1300=function(go){if(go==='dex:shiny'){$('#quest').classList.remove('on');G1300.go++;dexReg='shiny';openDex();return;}return _gg1320(go);};}
if(window.__dbg)Object.assign(window.__dbg,{SH1320,shinyDex1320,renderShinyDex1320,shinyDetail1320,openDexShiny:()=>{dexReg='shiny';openDex();}});
