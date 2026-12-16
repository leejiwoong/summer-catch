/* ================= v1.84 쌍안경 사진첩 (쌍안경으로 본 장면을 찰칵 찍어 모아요) =================
   - v1.78~v1.83에서 쌍안경으로 할 수 있는 일(밤 달빛 렌즈·반짝이는 눈·관찰 기록·탐험 미션)이 늘었지만,
     본 장면은 남지 않았어요. 아이가 '내가 찾은 것'을 다시 보고 자랑할 수 있게 사진첩을 더해요.
   - 쌍안경을 들면 오른쪽에 📷 사진 버튼(72px). 누르면 찰칵(하얀 번쩍임) → 렌즈 모양 그대로 작은 사진을 찍어요.
       가운데 친구가 있으면 그 친구 이름(못 잡은 친구는 '처음 보는 친구', 탐험가 쌍안경이면 이름)·거리·밤 표시를 함께 적어요.
       숨은 곳(덤불·굴)을 찍으면 '숨은 곳', 친구가 없으면 '풍경'.
   - 도감 맨 끝 '📷 사진' 탭(쌍안경이 있거나 사진이 있을 때): 최근 사진부터 카드로 보여요. 누르면 크게 보기,
       '🗑 지우기'는 두 번 눌러야 지워져요(실수 방지). 나중에 그 친구를 잡으면 사진 이름도 진짜 이름으로 바뀌어요.
   - 저장: 게임 기록(save)이 아니라 기기 안 따로 칸 'summer-catch-photo184:<기록 id>'(놀이 통계처럼). 20장까지, 넘으면 가장 오래된 사진부터 빠져요.
       저장 공간이 모자라면(storeFree117) 게임 기록이 먼저예요: 사진을 절반으로 줄여 자리를 내요. 저장 형식 v13 그대로.
*/
const PH184={max:20,shots:0,want:0,err:null,last:null,trim:0,blank:0,full:0,opened:0,view:null,del:0,fail:0};
const phKey184=()=>'summer-catch-photo184:'+((typeof PROF!=='undefined'&&PROF&&PROF.cur)||'p');
function phList184(){try{const a=JSON.parse(localStorage.getItem(phKey184())||'[]');return Array.isArray(a)?a.filter(p=>p&&typeof p.img==='string'):[];}catch(e){return [];}}
function phPut184(a){const k=phKey184();for(let i=0;i<10;i++){try{localStorage.setItem(k,JSON.stringify(a));return true;}catch(e){if(a.length<=1)break;a.splice(0,Math.max(1,Math.floor(a.length/4)));PH184.trim++;}}return false;}
/* 저장 공간이 모자랄 때: 사진을 먼저 절반으로 줄여 게임 기록 자리를 내요 */
{const _sf184=storeFree117;storeFree117=function(){let f=false;try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('summer-catch-photo184:'))ks.push(k);}
    for(const k of ks){try{const a=JSON.parse(localStorage.getItem(k)||'[]');if(Array.isArray(a)&&a.length>1){localStorage.setItem(k,JSON.stringify(a.slice(Math.ceil(a.length/2))));f=true;PH184.trim++;}else if(Array.isArray(a)&&a.length===1){localStorage.removeItem(k);f=true;}}catch(e){}}}catch(e){}
  const g=_sf184.apply(this,arguments);return f||g;};}
const phRegN184=id=>(REGIONS[id]&&REGIONS[id].name)||(typeof REGNAME1230!=='undefined'&&REGNAME1230[id])||'';
function phName184(p){if(p.sp&&SPI[p.sp]){const sp=SPI[p.sp];return save.dex[p.sp]||binoLv134()>=2?sp.name:'처음 보는 친구';}return p.den?'숨은 곳':'풍경';}
function phDate184(t){const d=new Date(t);return `${d.getMonth()+1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;}

/* ---- 쌍안경 화면: 📷 사진 버튼 ---- */
document.head.insertAdjacentHTML('beforeend',`<style>
body #binoP{position:fixed;pointer-events:auto;right:calc(30px + var(--safe-area-inset-right,env(safe-area-inset-right,0px)));bottom:calc(134px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));width:72px;height:72px;display:none;place-items:center;align-content:center;border:0;padding:0;font:14px/1.1 'Jua',sans-serif;
 --hb:var(--hud-leaf,#e8f5e9);--hl:var(--hud-leaf-lip,#9cc9a4);--hi:var(--hud-leaf-ink,#1d4433);--hlip:var(--hud-lip-m,6px);--hdrop:var(--hud-drop-m,0 9px 16px #0004);
 background:var(--hb)!important;color:var(--hi)!important;box-shadow:0 var(--hlip) 0 var(--hl),var(--hdrop)!important;border-radius:var(--hud-r-round,50%)!important;transition:background .2s,translate .06s;-webkit-tap-highlight-color:transparent}
body #binoP b{display:block;font-size:24px;line-height:1.05}
body #binoP:active,body #binoP.pr170{translate:0 calc(var(--hlip) - 2px);box-shadow:0 2px 0 var(--hl),0 3px 6px #0003!important}
body.bino134 #binoP{display:grid}
@media (max-width:400px){body #binoP{bottom:calc(124px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));width:64px;height:64px}}
#phF184{position:fixed;inset:0;z-index:4;pointer-events:none;background:#fff;opacity:0}
#phF184.on{animation:phf184 .32s ease-out}
@keyframes phf184{0%{opacity:.85}100%{opacity:0}}
#dTabs button.phT{background:linear-gradient(135deg,#3a5a8a,#5a86c0);color:#fff}#dTabs button.phT.on{outline:3px solid #b9d6ff}
body .phIntro{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#2a4670,#4f7fb8)!important;grid-column:1/-1}
body .phIntro small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.92!important;margin-top:4px!important}
@media (max-height:500px){
body .phIntro{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .phIntro::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-phIntro) .phIntro small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body.ibo-phIntro .phIntro::after{content:'▴'}
}
.phG184{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.phG184 button.ph184c{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:3px;border:0;border-radius:var(--r-md,14px);background:#fff;box-shadow:0 2px 0 #d8e2ee,0 3px 8px #0001;padding:6px;min-height:48px;text-align:left;font:14px/1.25 'Jua',sans-serif;color:#24324a;cursor:pointer}
.phG184 button.ph184c img{display:block;width:100%;aspect-ratio:7/4;object-fit:cover;border-radius:99px;background:#0b1a12}
.phG184 .pn{padding:0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.phG184 .pm{padding:0 4px 2px;font:12px/1.3 'Gowun Dodum',sans-serif;color:#5a6b80;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.phG184 .pr{position:absolute;left:12px;top:10px;font-size:14px;background:rgba(20,30,60,.7);color:#ffe27a;border-radius:99px;padding:1px 7px}
#phV184{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;background:rgba(8,14,24,.95);padding:12px;box-sizing:border-box}
#phV184.on{display:flex}
#phV184 .pv{display:flex;flex-direction:column;align-items:center;gap:8px;max-width:min(96vw,720px);max-height:100%}
#phV184 img{display:block;width:min(90vw,640px,calc((100vh - 140px)*1.75));height:auto;border-radius:999px;background:#0b1a12;box-shadow:0 0 0 4px #ffffff22}
#phV184 .pside{background:rgba(255,255,255,.08);border-radius:var(--r-md,16px);padding:10px 12px;display:flex;flex-direction:column;gap:8px;align-items:center}#phV184 .pc{color:#fff;font:16px/1.35 'Jua',sans-serif;text-align:center}#phV184 .pc small{display:block;font:13px/1.4 'Gowun Dodum',sans-serif;opacity:.85}
#phV184 .pb{display:flex;gap:10px}
#phV184 .pb button{min-height:48px;min-width:150px;white-space:nowrap;border:0;border-radius:var(--r-sm,12px);font:16px 'Jua',sans-serif;padding:0 16px;cursor:pointer}
#phV184 .pb .bk{background:var(--c-info-bg,#e3effd);color:var(--c-info-ink,#11649a)}
#phV184 .pb .dl{background:#fbe3e0;color:#9a2a1a}#phV184 .pb .dl.sure{background:#d9483a;color:#fff}
@media (max-height:500px){#phV184 .pv{flex-direction:row;flex-wrap:nowrap;justify-content:center;max-width:100%}#phV184 img{width:min(64vw,calc(100vw - 230px),calc((100vh - 36px)*1.75))}#phV184 .pb{flex-direction:column;width:100%}#phV184 .pside{width:190px;box-sizing:border-box}#phV184 .pb button{min-width:0;width:100%}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<button class="hud" id="binoP" aria-label="사진 찍기"><b>📷</b>사진</button><div id="phF184"></div><div id="phV184" role="dialog" aria-label="사진 크게 보기"></div>');
if(typeof HB1700!=='undefined'){for(const k of ['ids','round'])if(!HB1700[k].includes('binoP'))HB1700[k].push('binoP');}  /* HUD 버튼 모양 점검이 이 버튼도 살펴요 */
if(typeof IB1720!=='undefined'&&IB1720.box&&!('phIntro' in IB1720.box))IB1720.box.phIntro=null;
$('#binoP').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const b=e.currentTarget;b.classList.add('pr170');setTimeout(()=>b.classList.remove('pr170'),160);phShoot184();});
$('#binoP').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});

function phShoot184(){if(!B134.on)return false;if(PH184.want&&performance.now()-PH184.want<15000)return false;PH184.want=performance.now();PH184.pick=null;
  try{const p=binoPick134();if(p&&p.c&&!p.c.gone)PH184.pick={c:p.c,d:p.d,den:!!p.den};}catch(e){}
  const f=$('#phF184');f.classList.remove('on');void f.offsetWidth;f.classList.add('on');try{sfx('tap');vib(12);}catch(e){}
  return true;}
/* 그린 바로 뒤에 그림판을 읽어야 사진이 비지 않아요(preserveDrawingBuffer 없음). 느린 기기는 다음 화면이 몇 초 뒤에 그려져도 그때 찍어요 */
{const _rr184=renderer.render.bind(renderer);renderer.render=function(s,c){const r=_rr184(s,c);
  if(PH184.want&&s===scene&&c===camera){try{if(B134.on)phGrab184();else PH184.fail++;}catch(e){PH184.err=PH184.err||String(e&&e.stack||e);}PH184.want=0;PH184.pick=null;}return r;};}
function phGrab184(){const cv=renderer.domElement,h=document.querySelector('#binoO .hole');if(!h)return;
  const R=h.getBoundingClientRect(),C=cv.getBoundingClientRect();if(R.width<10||C.width<10)return;
  const kx=cv.width/C.width,ky=cv.height/C.height;
  let sx=(R.left-C.left)*kx,sy=(R.top-C.top)*ky,sw=R.width*kx,sh=R.height*ky;
  if(sx<0){sw+=sx;sx=0;}if(sy<0){sh+=sy;sy=0;}sw=Math.min(sw,cv.width-sx);sh=Math.min(sh,cv.height-sy);
  const W=360,H=Math.max(140,Math.min(280,Math.round(W*sh/sw))),o=document.createElement('canvas');o.width=W;o.height=H;
  const g=o.getContext('2d');g.fillStyle='#0b1a12';g.fillRect(0,0,W,H);
  const rr=Math.min(H/2,W/2);g.save();g.beginPath();g.moveTo(rr,0);g.lineTo(W-rr,0);g.arc(W-rr,H/2,rr,-Math.PI/2,Math.PI/2);g.lineTo(rr,H);g.arc(rr,H/2,rr,Math.PI/2,Math.PI*1.5);g.closePath();g.clip();
  g.drawImage(cv,sx,sy,sw,sh,0,0,W,H);g.restore();
  /* 빈 사진(검은 화면)이면 넣지 않아요 */
  const px=g.getImageData(Math.round(W*.2),Math.round(H*.2),Math.round(W*.6),Math.round(H*.6)).data;let s1=0,s2=0,n=0;
  for(let i=0;i<px.length;i+=4*23){const v=px[i]*.3+px[i+1]*.59+px[i+2]*.11;s1+=v;s2+=v*v;n++;}
  const sd=Math.sqrt(Math.max(0,s2/n-(s1/n)*(s1/n)));
  if(sd<1.5){PH184.blank++;toast('📷 사진이 잘 안 찍혔어요. 한 번 더 눌러 볼까요?',2.2);return;}
  const pk=PH184.pick,c=pk&&pk.c,sp=c&&c.sp;
  const rec={t:Date.now(),reg:REG&&REG.id||'',rn:REG&&REG.name||'',night:!!isNight,img:o.toDataURL('image/jpeg',0.72)};
  if(sp&&SPI[sp.id]&&!c.tut&&!pk.den){rec.sp=sp.id;rec.d=Math.round(pk.d||0);if(c.rare)rec.rare=1;}else if(pk&&pk.den)rec.den=1;
  const a=phList184();a.push(rec);let out=0;while(a.length>PH184.max){a.shift();out++;}
  if(!phPut184(a)){PH184.fail++;toast('📷 기기 저장 공간이 모자라 사진을 넣지 못했어요',2.6);return;}
  PH184.shots++;PH184.last={sp:rec.sp||null,den:!!rec.den,len:rec.img.length,sd:Math.round(sd)};if(out)PH184.full++;
  const nm=phName184(rec);
  toast(`📷 찰칵! ${rec.night?'🌙 ':''}${nm} (${a.length}/${PH184.max})${out?' · 가장 오래된 사진은 뺐어요':''} · 도감 📷 사진 탭에 모여요`,2.4);}

/* 처음 쌍안경을 들면 한 번 알려 줘요 */
{const _bo184=binoOn134;binoOn134=function(){const r=_bo184.apply(this,arguments);try{if(r&&!save.tips.bino184&&save.tips.bino134)setTimeout(()=>{try{if(B134.on)tip('bino184','📷 오른쪽 사진 버튼을 누르면 렌즈에 보이는 장면을 찍어요. 사진은 도감 📷 사진 탭에 모여요');}catch(e){}},3800);}catch(e){}return r;};}

/* ---- 도감 '📷 사진' 탭 ---- */
function phTab184(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="ph184"]'))return;const n=phList184().length;if(!n&&!binoLv134())return;
  tb.insertAdjacentHTML('beforeend',`<button data-r="ph184" class="phT${dexReg==='ph184'?' on':''}">📷 사진<small>${n}장</small></button>`);}
{const _rd184=renderDex;renderDex=function(){document.body.classList.toggle('ph184on',dexReg==='ph184');if(dexReg==='ph184'){renderPh184(_rd184);return;}_rd184.apply(this,arguments);try{phTab184();}catch(e){PH184.err=PH184.err||String(e);}};}
function renderPh184(base){try{
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));phTab184();const tb=$('#dTabs').querySelector('[data-r="ph184"]');if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const a=phList184().slice().reverse(),lv=binoLv134();
  let h=`<div class="phIntro">📷 쌍안경 사진첩 ${a.length}/${PH184.max}장<small>${lv?'쌍안경을 들고 오른쪽 📷 사진 버튼을 누르면 렌즈에 보이는 장면이 여기에 모여요.':'장비점에서 쌍안경을 사면 멀리 있는 친구 사진을 찍을 수 있어요.'} 사진은 이 기기에만 저장되고, ${PH184.max}장이 넘으면 가장 오래된 사진부터 빠져요.</small></div>`;
  if(a.length){h+='<div class="phG184">';for(const p of a){const nm=phName184(p),rn=p.rn||phRegN184(p.reg);
      h+=`<button class="ph184c" data-ph="${p.t}" aria-label="${nm} 사진 크게 보기"><img src="${p.img}" alt="">${p.rare?'<span class="pr">✨</span>':''}<span class="pn">${p.night?'🌙 ':''}${nm}${p.d?` <small>${p.d}m</small>`:''}</span><span class="pm">${rn?rn+' · ':''}${phDate184(p.t)}</span></button>`;}
    h+='</div>';}
  else h+=`<div class="dempty">${lv?'아직 사진이 없어요. 가방에서 쌍안경을 들고 📷 사진 버튼을 눌러 보세요!':'아직 사진이 없어요. 쌍안경을 마련해 보세요!'}</div>`;
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 사진 ${a.length}장 · 친구 사진 ${a.filter(p=>p.sp).length}장 · 🌙 밤 사진 ${a.filter(p=>p.night).length}장`;
  PH184.opened++;}catch(e){PH184.err=PH184.err||String(e&&e.stack||e);console.warn('ph184',e);}}
$('#dGrid').addEventListener('click',e=>{const b=e.target.closest('button.ph184c');if(!b)return;e.stopPropagation();try{sfx('tap');}catch(_){ }phView184(+b.dataset.ph);},true);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.phIntro'))return;document.body.classList.toggle('ibo-phIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);

/* ---- 크게 보기 · 지우기(두 번 눌러야 지워져요) ---- */
function phView184(t){const p=phList184().find(x=>x.t===t),v=$('#phV184');if(!p){v.classList.remove('on');PH184.view=null;return;}
  PH184.view=t;const nm=phName184(p),rn=p.rn||phRegN184(p.reg);
  v.innerHTML=`<div class="pv"><img src="${p.img}" alt="${nm} 사진"><div class="pside"><div class="pc">${p.rare?'✨ ':''}${p.night?'🌙 ':''}${nm}<small>${rn?rn+' · ':''}${phDate184(p.t)}${p.d?` · ${p.d}m 앞`:''}${p.sp&&!save.dex[p.sp]?' · 아직 못 잡았어요':''}</small></div>
  <div class="pb"><button class="bk" data-pv="back">← 사진 목록</button><button class="dl" data-pv="del">🗑 지우기</button></div></div></div>`;
  v.classList.add('on');}
function phClose184(){$('#phV184').classList.remove('on');PH184.view=null;}
$('#phV184').addEventListener('click',e=>{const b=e.target.closest('button[data-pv]');
  if(!b){if(e.target.id==='phV184')phClose184();return;}e.stopPropagation();try{sfx('tap');}catch(_){ }
  if(b.dataset.pv==='back'){phClose184();return;}
  if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='🗑 정말 지우기';return;}
  const a=phList184().filter(x=>x.t!==PH184.view);phPut184(a);PH184.del++;phClose184();toast('🗑 사진을 지웠어요',1.6);
  if(dexReg==='ph184'&&$('#dex').classList.contains('on'))renderDex();});
/* 도감이 닫히면 크게 보기도 닫아요 */
setInterval(()=>{try{if(PH184.view&&!$('#dex').classList.contains('on'))phClose184();}catch(e){}},700);
function openPh184(){try{bagP.classList.remove('open');}catch(e){}dexReg='ph184';openDex();try{tabShow1350();}catch(e){}}

/* 가방 쌍안경 줄에도 사진 수를 보여 줘요 */
{const _rb184=renderBag;renderBag=function(){_rb184.apply(this,arguments);try{const l=bagP.querySelector('.obs178l');if(l&&!l.querySelector('[data-ph184]'))l.insertAdjacentHTML('beforeend',`<button data-ph184="1">📷 사진첩 보기 (${phList184().length}장)</button>`);}catch(e){PH184.err=PH184.err||String(e);}};}
bagP.addEventListener('click',e=>{const b=e.target.closest('button[data-ph184]');if(!b)return;e.stopImmediatePropagation();try{sfx('tap');}catch(_){ }openPh184();},true);
document.head.insertAdjacentHTML('beforeend',`<style>#bagP .obs178l button[data-ph184]{flex-basis:100%;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#3a5a8a;color:#fff;font:15px 'Jua',sans-serif;margin-top:4px}
body.ph184on .dfl,body.ph184on .fl120,body.ph184on .sl126{display:none!important}</style>`);

if(window.__dbg){Object.assign(window.__dbg,{PH184,phShoot184,phList184,phPut184,phKey184,openPh184,phView184,phClose184,storeFree117:()=>storeFree117(),renderDex:()=>renderDex()});if(!window.__dbg.SPI)window.__dbg.SPI=SPI;}
