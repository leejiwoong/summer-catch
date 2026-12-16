/* ================= v1.92 이름 지은 친구 카드 (🃏 친구 카드) =================
   - 이름 지은 사육장 친구마다 🃏 친구 카드가 생겨요. 사육장 목록에서 친구 이름을 누르면 카드가 열려요.
   - 카드 테두리는 호감도로 바뀌어요: Lv.1~2 🌿 풀잎 카드 → Lv.3~4 🥈 은빛 카드 → Lv.5 🥇 금빛 카드.
     카드에 '다음 카드까지 호감도 n 더'와 올리는 방법(수조에서 톡 쓰다듬기·배고플 때 먹이)을 보여 줘요.
   - 사육장 위쪽 '🃏 친구 카드 n장' 버튼으로 모든 이름 지은 친구 카드를 한 번에 봐요(금빛부터).
   - 카드에서 ◀ ▶로 다른 친구, ✏️로 이름 바꾸기, '수조에서 보기'로 그 친구 종류 수조로 가요.
   - 업적 '은빛 친구 카드'(1장)·'금빛 친구 카드'(1장, 칭호 '금빛 단짝'), 길잡이 '🃏 금빛 친구 카드 만들기'.
   - 저장: 아무것도 더하지 않아요(형식 v13 그대로). 카드는 지금 있는 이름·호감도를 읽어서 그려요.
*/
const PC192={uid:null,mode:null,n:{card:0,alb:0},err:null,last:null};
function pcEsc192(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
/* 이름 지은 친구 목록: 호감도 높은 친구부터 */
function pcList192(){try{return save.pets.filter(p=>p&&p.nm&&SPI[p.id]).slice().sort((a,b)=>petLv(b)-petLv(a)||(b.aff||0)-(a.aff||0)||a.uid-b.uid);}catch(e){return [];}}
const PCF192=[{k:'leaf',i:'🌿',n:'풀잎 카드',lv:1},{k:'silver',i:'🥈',n:'은빛 카드',lv:3},{k:'gold',i:'🥇',n:'금빛 카드',lv:5}];
function pcFrame192(p){const l=petLv(p);return l>=5?PCF192[2]:l>=3?PCF192[1]:PCF192[0];}
/* 다음 카드까지 남은 호감도 */
function pcNext192(p){const f=pcFrame192(p);if(f.k==='gold')return null;const nx=f.k==='leaf'?PCF192[1]:PCF192[2],need=AFF_LV[nx.lv-1],a=p.aff||0,
  prev=f.k==='leaf'?0:AFF_LV[f.lv-1];return{f:nx,left:Math.max(1,Math.ceil(need-a)),r:Math.max(0,Math.min(1,(a-prev)/Math.max(1,need-prev)))};}
function pcCnt192(){const L=pcList192();return{n:L.length,silver:L.filter(p=>petLv(p)>=3).length,gold:L.filter(p=>petLv(p)>=5).length};}
function pcImg192(p){const sp=SPI[p.id];let u='';try{u=artURL(sp,!!(p.rare&&sp.rare));}catch(e){}return u;}
function pcSz192(v){return v>=100?(v/100).toFixed(2)+'m':(+v).toFixed(1)+'cm';}
function pcEl192(){let el=document.getElementById('pc192');if(el)return el;
  el=document.createElement('div');el.id='pc192';el.setAttribute('role','dialog');el.setAttribute('aria-label','친구 카드');
  $('#pets').appendChild(el);
  el.addEventListener('click',e=>{try{const t=e.target;if(!t||!t.closest)return;e.stopPropagation();
    if(t===el){pcClose192();return;}
    const b=t.closest('button[data-pc192]');if(!b){const m=t.closest('[data-pcu192]');if(m){try{sfx('tap');}catch(_){}pcOpen192(+m.dataset.pcu192);}return;}
    const k=b.dataset.pc192;try{sfx('tap');}catch(_){}
    if(k==='x')pcClose192();
    else if(k==='prev'||k==='next')pcStep192(k==='next'?1:-1);
    else if(k==='alb')pcAlbum192();
    else if(k==='nm'){const u=PC192.uid;pcClose192();pcTank192(u);nmOpen190(u);}
    else if(k==='tank'){const u=PC192.uid;pcClose192();pcTank192(u);}
  }catch(err){PC192.err=PC192.err||String(err&&err.stack||err);}});
  ['pointerdown','touchstart','mousedown','wheel'].forEach(k=>el.addEventListener(k,e=>e.stopPropagation(),{passive:true}));
  return el;}
/* 수조를 그 친구 종류로 */
function pcTank192(uid){const p=nmPet190(uid);if(!p)return;try{const s=petSpecies().find(x=>x.id===p.id);if(s&&s!==vvSp){vvSp=s;foods=[];renderPets();}}catch(e){}
  setTimeout(()=>{try{const r=$('#pList button[data-u="'+uid+'"]');if(r){const row=r.closest('.pr');row.classList.add('pcHi192');row.scrollIntoView({block:'nearest'});setTimeout(()=>row.classList.remove('pcHi192'),2200);}}catch(e){}},80);}
function pcCard192(p){const sp=SPI[p.id],f=pcFrame192(p),lv=petLv(p),nx=pcNext192(p),L=pcList192(),i=L.indexOf(p),img=pcImg192(p);
  const kind=p.rare&&sp.rare?sp.rare.name:sp.name;let lab='';try{lab=nmLabel190(p);}catch(e){lab=kind;}
  const facts=[`📏 ${pcSz192(p.size)}`];if((p.gen||1)>1)facts.push(`🧬 ${p.gen}세대`);
  facts.push(p.born?'🐣 사육장에서 태어났어요':'🧺 직접 잡아 온 친구');
  if(p.mut&&typeof MUT!=='undefined'&&MUT[p.mut])facts.push(`✨ ${pcEsc192(MUT[p.mut].n)} 변이`);
  if(p.rare&&sp.rare)facts.push('🌈 희귀한 색');
  let st='';try{st=isBaby(p)?'아기':'';}catch(e){}
  return `<div class="pcC192 f-${f.k}" data-pcc192="${p.uid}">`+
   `<div class="pcPic192"><img alt="" src="${pcEsc192(img)}" onerror="this.onerror=null;try{this.src=window.__th('${pcEsc192(p.id)}')}catch(e){}"><span class="pcFr192">${f.i} ${f.n}</span></div>`+
   `<div class="pcInf192"><div class="pcTop192"><b class="pcNm192">${pcEsc192(p.nm)}</b><span class="pcN192">${i+1}/${L.length}</span></div>`+
   `<small class="pcKd192">${pcEsc192(lab)}${st?` · ${st}`:''}</small>`+
   `<div class="pcLv192"><span>호감도 Lv.${lv}</span><span class="h">${heartsTxt(lv)}</span></div>`+
   (nx?`<div class="pcNx192"><div class="bar"><i style="width:${Math.round(nx.r*100)}%"></i></div><small>${nx.f.i} ${nx.f.n}까지 호감도 <b>${nx.left}</b> 더 · 수조에서 톡 쓰다듬거나 배고플 때 먹이를 줘요</small></div>`
       :`<div class="pcNx192 gold"><small>🥇 가장 친한 단짝이에요! 금빛 카드 완성</small></div>`)+
   `<ul class="pcFa192">${facts.map(x=>`<li>${x}</li>`).join('')}</ul>`+
   `<div class="pcBt192"><button data-pc192="prev" aria-label="이전 친구"${L.length<2?' disabled':''}>◀</button><button data-pc192="nm" class="nm">✏️ 이름</button><button data-pc192="tank" class="tk" aria-label="수조에서 보기">🐟 수조</button><button data-pc192="alb" class="al" aria-label="카드 모두 보기">🃏 모두</button><button data-pc192="next" aria-label="다음 친구"${L.length<2?' disabled':''}>▶</button></div>`+
   `</div></div><button data-pc192="x" class="x" aria-label="닫기">✕</button>`;}
function pcOpen192(uid){const p=nmPet190(uid);if(!p||!p.nm)return false;const el=pcEl192();PC192.uid=p.uid;PC192.mode='card';PC192.n.card++;PC192.last={uid:p.uid,f:pcFrame192(p).k};
  el.innerHTML=pcCard192(p);el.classList.add('on');document.body.classList.add('pc192on');return true;}
function pcStep192(d){const L=pcList192();if(!L.length){pcClose192();return;}let i=L.findIndex(p=>p.uid===PC192.uid);i=(i+d+L.length)%L.length;pcOpen192(L[i].uid);}
function pcAlbum192(){const L=pcList192(),el=pcEl192();if(!L.length){pcClose192();return false;}const c=pcCnt192();PC192.mode='alb';PC192.uid=null;PC192.n.alb++;
  el.innerHTML=`<div class="pcA192"><div class="pcAh192"><b>🃏 친구 카드 ${c.n}장</b><small>🥇 금빛 ${c.gold} · 🥈 은빛 ${c.silver-c.gold} · 🌿 풀잎 ${c.n-c.silver}</small></div>`+
   `<div class="pcG192">${L.map(p=>{const f=pcFrame192(p),sp=SPI[p.id];return `<button class="pcM192 f-${f.k}" data-pcu192="${p.uid}"><img alt="" src="${pcEsc192(pcImg192(p))}" onerror="this.onerror=null;try{this.src=window.__th('${pcEsc192(p.id)}')}catch(e){}"><b>${pcEsc192(p.nm)}</b><small>${f.i} ${pcEsc192(p.rare&&sp.rare?sp.rare.name:sp.name)}</small></button>`;}).join('')}</div>`+
   `<small class="pcTip192">카드를 누르면 크게 봐요 · 호감도가 오르면 🌿 → 🥈 → 🥇 카드로 바뀌어요</small>`+
   `</div><button data-pc192="x" class="x" aria-label="닫기">✕</button>`;
  el.classList.add('on');document.body.classList.add('pc192on');return true;}
function pcClose192(){const el=document.getElementById('pc192');if(el){el.classList.remove('on');el.innerHTML='';}PC192.mode=null;PC192.uid=null;document.body.classList.remove('pc192on');}
/* 사육장 목록: 이름을 누르면 카드, 위쪽 '🃏 친구 카드 n장' 버튼 */
function pcRows192(){const L=$('#pList');if(!L)return;
  for(const n of L.querySelectorAll('.pr .nmN190')){const b=n.closest('.pr').querySelector('button[data-u]');if(!b)continue;n.dataset.pcu192=b.dataset.u;n.setAttribute('role','button');n.setAttribute('aria-label','친구 카드 보기');}
  let ab=document.getElementById('pcAlb192');const c=pcCnt192();
  if(!ab){ab=document.createElement('button');ab.id='pcAlb192';ab.type='button';L.parentNode.insertBefore(ab,L);
    ab.addEventListener('click',e=>{e.stopPropagation();try{sfx('tap');}catch(_){}pcAlbum192();});}
  ab.style.display=c.n?'':'none';ab.innerHTML=`<span>🃏 친구 카드 <b>${c.n}</b>장</span><small>${c.gold?`🥇 ${c.gold} `:''}${c.silver-c.gold?`🥈 ${c.silver-c.gold} `:''}이름을 누르면 카드가 열려요</small>`;
  if(PC192.mode==='card'&&PC192.uid!=null){const p=nmPet190(PC192.uid);if(p&&p.nm){const el=document.getElementById('pc192');if(el&&el.querySelector('.pcC192'))el.innerHTML=pcCard192(p);}else pcClose192();}}
{const _rp192=renderPets;renderPets=function(){_rp192.apply(this,arguments);try{pcRows192();}catch(e){PC192.err=PC192.err||String(e&&e.stack||e);}};}
{const _ro192=renderPetsListOnly;renderPetsListOnly=function(){_ro192.apply(this,arguments);try{pcRows192();}catch(e){PC192.err=PC192.err||String(e&&e.stack||e);}};}
$('#pList').addEventListener('click',e=>{try{const t=e.target;if(!t||!t.closest)return;const n=t.closest('.nmN190[data-pcu192]');if(!n)return;
  e.stopPropagation();try{sfx('tap');}catch(_){}pcOpen192(+n.dataset.pcu192);}catch(err){PC192.err=PC192.err||String(err&&err.stack||err);}},true);
{const _cp192=closePets;closePets=function(){pcClose192();return _cp192.apply(this,arguments);};}
window.addEventListener('keydown',e=>{if(PC192.mode&&(e.key==='Escape'||e.key==='Esc')){e.stopPropagation();e.preventDefault();pcClose192();}},true);

/* ---- 업적 ---- */
A13('pc3',2,'은빛 친구 카드','이름 지은 친구를 호감도 Lv.3으로 (🥈 은빛 카드)',()=>pcCnt192().silver,1,{c:100});
A13('pc5',2,'금빛 친구 카드','이름 지은 친구를 호감도 Lv.5로 (🥇 금빛 카드)',()=>pcCnt192().gold,1,{c:300,s:5},'금빛 단짝');

/* ---- 다음 목표 길잡이: 이름 지은 친구가 있고 금빛 카드가 아직 없으면 ---- */
{const _g192=goals1300;goals1300=function(){const G=_g192.apply(this,arguments);try{const L=pcList192();
  if(L.length&&!L.some(p=>petLv(p)>=5)&&!G.some(g=>g.k==='pc192')){const p=L[0],nx=pcNext192(p),a=Math.round(p.aff||0);
    G.push({k:'pc192',t:'🃏 금빛 친구 카드 만들기',sub:`${p.nm} 호감도 ${a}/${AFF_LV[4]} · 수조에서 쓰다듬고 먹이를 주면 올라요${nx?` (${nx.f.n}까지 ${nx.left})`:''}`,r:Math.min(0.99,a/AFF_LV[4]),rw:'🪙300 업적',btn:'카드',go:'pets:card'});G1300.last=G;}}
  catch(e){PC192.err=PC192.err||String(e);}return G;};}
{const _go192=goGo1300;goGo1300=function(go){if(go==='pets:card'){$('#quest').classList.remove('on');G1300.go++;try{openPets();const L=pcList192();if(L.length&&$('#pets').classList.contains('on')){pcTank192(L[0].uid);setTimeout(()=>{try{pcOpen192(L[0].uid);}catch(e){}},140);}}catch(e){}return;}return _go192.apply(this,arguments);};}

try{Object.defineProperties(window.__dbg||{},{PC192:{get:()=>PC192,configurable:true},pcOpen192:{value:pcOpen192,configurable:true},pcAlbum192:{value:pcAlbum192,configurable:true},pcList192:{value:pcList192,configurable:true},pcCnt192:{value:pcCnt192,configurable:true},pcClose192:{value:pcClose192,configurable:true}});}catch(e){}

document.head.insertAdjacentHTML('beforeend',`<style>
#pList .pr .nmN190[data-pcu192]{cursor:pointer;text-decoration:underline dotted #8fc49a;text-underline-offset:4px}
#pList .pr .nmN190[data-pcu192]::after{content:' 🃏';font-size:14px}
#pList .pr.pcHi192{animation:pcHi192 1s ease-in-out 2}
@keyframes pcHi192{50%{background:#fff3c4}}
#pcAlb192{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;margin:6px 0;padding:6px 12px;border:0;border-radius:var(--r-sm,12px);background:#fff6d8;color:#8a5a00;box-shadow:0 2px 0 #e8cf7a;font:16px 'Jua',sans-serif;cursor:pointer;text-align:left}
#pcAlb192 b{font-weight:normal;color:#c05a00}
#pcAlb192 small{font:12px/1.2 'Gowun Dodum',sans-serif;color:#8a6a2a;margin-left:auto;text-align:right}
#pcAlb192:active{translate:0 2px;box-shadow:none}
#pc192{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;padding:10px;background:#1d2b2299}
#pc192.on{display:flex}
#pc192 button.x{position:absolute;top:8px;right:8px;width:48px;height:48px;border:0;border-radius:50%;background:#fff;color:#2f4a36;font:20px 'Jua',sans-serif;box-shadow:0 2px 0 #0003;cursor:pointer}
.pcC192{--fc:#7cc58c;--fb:#eef8ec;--fi:#2f6b3a;display:flex;gap:12px;width:min(600px,100%);max-height:100%;overflow:auto;padding:12px;border:6px solid var(--fc);border-radius:20px;background:var(--fb);box-shadow:0 8px 28px #0005;animation:pcIn192 .28s ease-out}
.pcC192.f-silver{--fc:#a9b8c8;--fb:#f3f6fa;--fi:#3d5068;background:linear-gradient(140deg,#fbfdff,#e6edf5)}
.pcC192.f-gold{--fc:#f0b93a;--fb:#fff8e2;--fi:#8a5a00;background:linear-gradient(140deg,#fffbea,#ffe9a8);box-shadow:0 0 0 3px #fff3, 0 8px 30px #f0b93a88}
@keyframes pcIn192{0%{transform:scale(.9) rotate(-2deg);opacity:0}100%{transform:none;opacity:1}}
.pcPic192{position:relative;flex:0 0 42%;min-height:150px;display:flex;align-items:center;justify-content:center;border-radius:14px;background:#fff;overflow:hidden}
.pcPic192 img{width:100%;height:100%;max-height:230px;object-fit:contain}
.f-gold .pcPic192::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,#fff8 50%,transparent 65%);background-size:250% 100%;animation:pcSh192 2.6s linear infinite;pointer-events:none}
@keyframes pcSh192{0%{background-position:120% 0}100%{background-position:-120% 0}}
.pcFr192{position:absolute;left:6px;top:6px;padding:3px 8px;border-radius:999px;background:var(--fc);color:#fff;font:13px 'Jua',sans-serif;text-shadow:0 1px 0 #0003}
.pcInf192{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px;color:var(--fi)}
.pcTop192{display:flex;align-items:baseline;gap:8px;padding-right:44px}
.pcNm192{font:28px/1.1 'Jua',sans-serif;word-break:keep-all}
.pcN192{margin-left:auto;font:13px 'Jua',sans-serif;opacity:.7}
.pcKd192{font:14px/1.2 'Jua',sans-serif;opacity:.8}
.pcLv192{display:flex;gap:8px;align-items:center;font:16px 'Jua',sans-serif}
.pcLv192 .h{color:#e0577a;letter-spacing:1px}
.pcNx192 .bar{height:10px;border-radius:6px;background:#0001;overflow:hidden}
.pcNx192 .bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#ffb4c6,#e0577a)}
.pcNx192 small{display:block;margin-top:3px;font:13px/1.35 'Gowun Dodum',sans-serif}
.pcNx192 small b{font:15px 'Jua',sans-serif;color:#e0577a}
.pcNx192.gold small{font:15px 'Jua',sans-serif;color:#b07800}
.pcFa192{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:4px 10px;font:13px/1.3 'Gowun Dodum',sans-serif}
.pcBt192{display:flex;gap:6px;margin-top:auto;padding-top:4px}
.pcBt192 button{min-height:48px;min-width:48px;padding:0 10px;border:0;border-radius:var(--r-sm,12px);background:#fff;color:var(--fi);box-shadow:0 2px 0 #0002;font:15px 'Jua',sans-serif;cursor:pointer;white-space:nowrap}
.pcBt192 button.tk{flex:1}
.pcBt192 button.nm{background:#fff4d6;color:#8a5a00}
.pcBt192 button:disabled{opacity:.35}
.pcBt192 button:active{translate:0 2px;box-shadow:none}
.pcA192{width:min(640px,100%);max-height:100%;overflow:auto;padding:12px;border-radius:20px;background:#fdfbf2;box-shadow:0 8px 28px #0005}
.pcAh192{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;padding-right:50px;margin-bottom:8px;color:#5a4a1a}
.pcAh192 b{font:22px 'Jua',sans-serif}.pcAh192 small{font:14px 'Jua',sans-serif;opacity:.8}
.pcG192{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}
.pcM192{--fc:#7cc58c;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;padding:6px 4px;border:4px solid var(--fc);border-radius:14px;background:#fff;cursor:pointer;color:#2f4a36}
.pcM192.f-silver{--fc:#a9b8c8;background:linear-gradient(140deg,#fbfdff,#e6edf5)}
.pcM192.f-gold{--fc:#f0b93a;background:linear-gradient(140deg,#fffbea,#ffe9a8)}
.pcM192 img{width:72px;height:56px;object-fit:contain}
.pcM192 b{font:16px/1.1 'Jua',sans-serif}.pcM192 small{font:12px/1.2 'Jua',sans-serif;opacity:.8;text-align:center}
.pcM192:active{translate:0 2px}
.pcTip192{display:block;margin-top:8px;font:13px 'Gowun Dodum',sans-serif;color:#7a6a3a}
@media (max-height:500px){.pcC192{gap:10px;padding:8px}.pcPic192{flex-basis:36%;min-height:120px}.pcNm192{font-size:24px}.pcFa192{font-size:12px}}
@media (max-width:520px){.pcC192{flex-direction:column;max-height:calc(100% - 56px);margin-top:44px}.pcPic192{flex-basis:auto;height:190px}.pcBt192{flex-wrap:wrap}.pcBt192 button.tk{flex:1 0 100%;order:5}.pcBt192 button.nm{flex:1}}
</style>`);
