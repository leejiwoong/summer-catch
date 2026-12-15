/* ================= v1.79 관찰 기록 도감 탭 (탐험 더하기 C4) =================
   - v1.78에서 쌍안경으로 친구를 살펴보면 '관찰 기록'(save.trk.obs)에 적히게 했지만, 기록은 가방의 쌍안경 줄을
     펼쳐야 이름 글자로만 보였어요. 그림도, 어디 사는지도, 아직 못 잡은 친구인지도 알 수 없었어요.
   - 도감 맨 끝에 '📒 관찰' 탭: 관찰한 친구를 지역별로 그림 카드로 보여 줘요.
     · 관찰만 하고 아직 못 잡은 친구도 그림은 보여요(쌍안경으로 봤으니까요). 이름은 v1.78과 같은 규칙
       (잡았거나 탐험가 쌍안경이면 이름, 아니면 '처음 보는 친구'). 못 잡은 친구는 찾는 법 칩을 붙여 '잡으러 가기' 목표가 돼요.
     · 밤 친구는 🌙 표시. 맨 위 안내 상자에 n종 진행 막대와 보상 칸(관찰 일기 10종·밤의 관찰자 밤 5종·관찰 박사 30종).
     · 도감 고르기(다/잡은/못 잡은)·찾기 칸이 이 탭에서도 돼요. 카드를 누르면 원래 자세히 보기 + '📒 쌍안경으로 관찰했어요' 줄.
   - 가방 관찰 기록 목록에 '📖 도감에서 보기' 버튼, 다음 목표 길잡이에 '📒 관찰 기록' 목표(쌍안경이 있을 때) → 이 탭으로 바로.
   - 업적 1개 추가: 관찰 박사(30종, 칭호).
   - 저장 데이터는 바뀌지 않아요(save.trk.obs를 읽기만 해요).
*/
const OB179={opened:0,err:null,ms:[{n:10,a:'obs10',t:'10종'},{n:5,a:'obsN5',t:'밤 5종',night:1},{n:30,a:'obs30',t:'30종'}]};
A13('obs30',3,'관찰 박사','쌍안경으로 친구 30종 관찰 기록하기',()=>obsN178(),30,{c:1000,s:20},'관찰 박사');
const REGN179=sp=>(REGIONS[sp.reg]&&REGIONS[sp.reg].name)||(typeof REGNAME1230!=='undefined'&&REGNAME1230[sp.reg])||sp.reg;
const obName179=sp=>save.dex[sp.id]||binoLv134()>=2?sp.name:'처음 보는 친구';
document.head.insertAdjacentHTML('beforeend',`<style>
#dTabs button.obT{background:linear-gradient(135deg,#2f6b4f,#4f9a6a);color:#fff}#dTabs button.obT.on{outline:3px solid #9fe0b4}
body .obIntro{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#1f4a3a,#3f8a5a)!important;grid-column:1/-1}
body .obIntro small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.92!important;margin-top:4px!important}
body .obIntro .obBar{height:10px;border-radius:99px;background:rgba(255,255,255,.25);overflow:hidden;margin:8px 0 6px}body .obIntro .obBar i{display:block;height:100%;background:linear-gradient(90deg,#c8ffd8,#7ee0a0);border-radius:99px}
body .obIntro .obMs{display:flex;gap:6px;flex-wrap:wrap}body .obIntro .obMs span{flex:1 1 0;min-width:72px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .obIntro .obMs span.ok{background:#e4ffe9;color:#1f5a36}body .obIntro .obMs span b{display:block;font-size:12px;opacity:.9}
@media (max-height:500px){
body .obIntro{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .obIntro::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-obIntro) .obIntro small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-obIntro) .obIntro .obBar,body:not(.ibo-obIntro) .obIntro .obMs{display:none}
body.ibo-obIntro .obIntro::after{content:'▴'}
}
.dc.ob179 img{filter:none!important}.dc.ob179:not(.has) img{opacity:.88}
.dc.ob179 .obn{position:absolute;right:4px;top:3px;font-size:16px;background:rgba(20,30,60,.72);border-radius:99px;padding:1px 6px}
.dc.ob179 .ph{position:relative}.dc.ob179 .sb{font-size:12.5px}
.dc.ob179 .obNo{display:inline-block;font:12px 'Jua',sans-serif;background:#ffe9d6;color:#8a4a10;border-radius:99px;padding:1px 7px;margin-top:2px}
#dd .obF179{font:14px/1.4 'Gowun Dodum',sans-serif;color:#1f5a36;background:#e9f7ee;border-radius:var(--r-sm,12px);padding:8px 12px;margin-top:8px}
#bagP .obs178l button[data-obs179]{flex-basis:100%;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#2f6b4f;color:#fff;font:15px 'Jua',sans-serif;margin-top:4px}
</style>`);
if(typeof IB1720!=='undefined'&&IB1720.box&&!('obIntro' in IB1720.box))IB1720.box.obIntro=null;  /* 감사(dsAudit1720)가 이 상자도 살펴요 */
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.obIntro'))return;document.body.classList.toggle('ibo-obIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);

function obTab179(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="obs"]'))return;tb.insertAdjacentHTML('beforeend',`<button data-r="obs" class="obT${dexReg==='obs'?' on':''}">📒 관찰<small>${obsN178()}종</small></button>`);}
const _rd1790=renderDex;renderDex=function(){if(dexReg==='obs'){renderObsDex179();return;}_rd1790();obTab179();};
function obPass179(sp){const got=!!save.dex[sp.id];if(dexF==='has'&&!got)return false;if(dexF==='not'&&got)return false;
  const q=(dexQ||'').trim().toLowerCase();if(!q)return true;return (obName179(sp)+' '+REGN179(sp)+(sp.time==='night'?' 밤':'')).toLowerCase().includes(q);}
function renderObsDex179(){try{
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';_rd1790();dexReg=keep;
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));obTab179();const ob=$('#dTabs').querySelector('[data-r="obs"]');ob.classList.add('on');
  requestAnimationFrame(()=>{try{ob.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});
  const ids=obsIds178(),n=ids.length,nn=obsNightN178(),lv=binoLv134();
  const nx=OB179.ms.filter(m=>!m.night).find(m=>n<m.n)||{n:Math.max(n,30)};
  const how=lv?`쌍안경 가운데에 친구를 맞추고 잠깐 기다리면 적혀요. 처음 적으면 🪙20. 밤에는 달빛 렌즈로 밝게 보여요.`:`상점(🏪 장비점)에서 쌍안경을 사면 멀리 있는 친구를 살펴보고 여기에 적을 수 있어요.`;
  let h=`<div class="obIntro">📒 관찰 기록 ${n}종 · 🌙 밤 친구 ${nn}종<small>${how}</small>
  <div class="obBar"><i style="width:${Math.min(100,Math.round(n/nx.n*100))}%"></i></div><div class="obMs">${OB179.ms.map(m=>{const a=ACH_BY[m.a],v=m.night?nn:n,ok=v>=m.n;return `<span class="${ok?'ok':''}">${ok?'✅':'🎁'} ${m.t}<b>${a?(a.rw.c?'🪙'+a.rw.c:'')+(a.rw.s?' ✨'+a.rw.s:''):''}${a&&a.ti?' · 칭호':''}</b></span>`;}).join('')}</div></div>`;
  const order=Object.keys(REGIONS),list=ids.map(id=>SPI[id]).filter(obPass179);
  const grp={};for(const sp of list)(grp[sp.reg]=grp[sp.reg]||[]).push(sp);
  const regs=Object.keys(grp).sort((a,b)=>{const ia=order.indexOf(a),ib=order.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib);});
  for(const rg of regs){const L=grp[rg];h+=`<h3>${REGN179(L[0])}<small>${L.length}종</small></h3><div class="grid">`;
    for(const sp of L){const r=save.dex[sp.id],nt=nightSp178(sp);
      h+=`<button class="dc ob179${r?' has':''}" data-s="${sp.id}"><div class="ph" style="--tc:${tierOf(sp).col}">${artImg(sp,false)}${tierBadge(sp,1)}${nt?'<span class="obn">🌙</span>':''}</div><div class="nm">${obName179(sp)}</div>${r?`<div class="sb">📒 관찰 · 잡았어요 ${r.n}마리</div>`:`<span class="obNo">아직 못 잡았어요</span>${hintChips(sp)}`}</button>`;}
    h+='</div>';}
  if(!list.length)h+=`<div class="dempty">${n?(dexQ?`“${String(dexQ).replace(/[<>&"]/g,'')}”에 맞는 관찰 기록이 없어요`:dexF==='has'?'관찰한 친구 중 아직 잡은 친구가 없어요':dexF==='not'?'관찰한 친구를 모두 잡았어요!':'조건에 맞는 관찰 기록이 없어요'):(lv?'아직 관찰 기록이 없어요. 가방에서 쌍안경을 들고 친구를 가운데에 맞춰 보세요!':'아직 관찰 기록이 없어요. 쌍안경을 마련해 보세요!')}</div>`;
  $('#dGrid').innerHTML=h;
  const notGot=ids.filter(id=>!save.dex[id]).length;
  $('#dStat').textContent=`${curProfile().name} · 관찰 기록 ${n}종 · 🌙 밤 친구 ${nn}종 · 아직 못 잡은 친구 ${notGot}종 · ${lv>=2?'탐험가 쌍안경':lv?'쌍안경':'쌍안경 없음'}`;
  OB179.opened++;}catch(e){OB179.err=String(e&&e.stack||e);console.warn('obs179',e);}}
/* 자세히 보기: 관찰한 친구면 한 줄 더 */
$('#dGrid').addEventListener('click',e=>{const b=e.target.closest('.dc[data-s]');document.querySelectorAll('#dd .obF179').forEach(x=>x.remove());if(!b)return;try{
  const sp=SPI[b.dataset.s];if(!sp||!((save.trk&&save.trk.obs)||{})[sp.id])return;const f=$('#ddFact');if(!f)return;
  /* 관찰만 한 친구: 쌍안경으로 봤으니 그림은 보이고, 이름은 관찰 카드와 같은 규칙 */
  if(!save.dex[sp.id]){$('#ddImg').style.filter='';$('#ddImg').classList.remove('sil1320');$('#ddName').textContent='📒 '+obName179(sp)+' (관찰만 했어요)';}
  f.insertAdjacentHTML('afterend',`<div class="obF179">📒 쌍안경으로 관찰했어요${nightSp178(sp)?' · 🌙 밤 친구':''}${save.dex[sp.id]?'':' · 아직 못 잡았어요. 찾는 법을 보고 잡으러 가 봐요!'}</div>`);}catch(err){OB179.err=String(err);}});
/* 가방 관찰 기록 목록 → 도감 관찰 탭 */
function openObsDex179(){try{bagP.classList.remove('open');}catch(e){}dexReg='obs';openDex();try{tabShow1350();}catch(e){}}
{const _rb179=renderBag;renderBag=function(){_rb179.apply(this,arguments);try{const l=bagP.querySelector('.obs178l');if(l&&!l.querySelector('[data-obs179]'))l.insertAdjacentHTML('beforeend','<button data-obs179="1">📖 도감에서 그림으로 보기</button>');}catch(e){OB179.err=String(e);}};}
bagP.addEventListener('click',e=>{const b=e.target.closest('button[data-obs179]');if(!b)return;e.stopImmediatePropagation();sfx('tap');openObsDex179();},true);
/* 다음 목표 길잡이: 쌍안경이 있으면 관찰 기록 목표 */
{const _g1790=goals1300;goals1300=function(){const G=_g1790.apply(this,arguments);try{if(binoLv134()){const n=obsN178(),m=OB179.ms.filter(x=>!x.night).find(x=>n<x.n);
  if(m){const a=ACH_BY[m.a];G.push({k:'obs',t:'📒 관찰 기록',sub:`쌍안경으로 친구 살펴보기 · ${n}/${m.n}종`,r:n/m.n,rw:a?rwTxt(a.rw||{}):'',btn:'도감',go:'dex:obs'});G1300.last=G;}}}catch(e){OB179.err=String(e);}return G;};
 const _gg1790=goGo1300;goGo1300=function(go){if(go==='dex:obs'){$('#quest').classList.remove('on');G1300.go++;openObsDex179();return;}return _gg1790(go);};}
/* 감사(스모크 3부): 관찰 탭이 열린 상태에서 부름 */
function obsAudit179(){const bad=[],info={};try{
  const tab=document.querySelector('#dTabs [data-r="obs"]');info.tab=tab?tab.textContent.replace(/\s+/g,' '):null;if(!tab)bad.push('관찰 탭 없음');
  info.on=!!(tab&&tab.classList.contains('on'));const cards=[...document.querySelectorAll('#dGrid .dc.ob179')];info.cards=cards.length;info.n=obsN178();
  info.heads=document.querySelectorAll('#dGrid h3').length;info.intro=!!document.querySelector('#dGrid .obIntro');
  if(dexF==='all'&&!dexQ&&cards.length!==info.n)bad.push(`카드 ${cards.length}≠기록 ${info.n}`);
  for(const c of cards){if(c.offsetWidth<48||c.offsetHeight<48)bad.push('작은 카드 '+c.dataset.s);const im=c.querySelector('img');if(im&&getComputedStyle(im).filter!=='none')bad.push('그림자 그림 '+c.dataset.s);}
  if(OB179.err)bad.push('오류 '+OB179.err.slice(0,120));}catch(e){bad.push(String(e));}return{bad,info};}
if(window.__dbg)Object.assign(window.__dbg,{OB179,renderObsDex179,obsAudit179,openObsDex179});
