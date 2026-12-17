/* ================= v1.98 함께 탐험 (🎒 이름 지은 친구와 들판을 같이 다녀요) =================
   - 친구 카드(🃏)에서 '🎒 같이 탐험'을 누르면 그 친구가 들판에 같이 나와요(한 번에 한 친구).
   - 왼쪽 위 날씨 칸 옆에 그 친구 얼굴 칸(#cmp198)이 생기고, 친구가 말풍선으로 말을 걸어요.
     · 친구를 잡으면 "와! ○○ 잡았다!" (★3 이상·반짝이는 친구면 더 크게 기뻐해요)
     · 근처(4~16m)에 ★3 이상이나 반짝이는 친구가 있으면 "쉿! 왼쪽에 뭔가 있어 👀" (방향만, 이름은 안 알려 줘요. 35초에 한 번)
     · 다른 지역으로 가면, 밤·낮이 바뀌면 한마디. 얼굴 칸을 톡 누르면 오늘 같이 잡은 수를 알려 줘요.
   - 같이 다니며 친구를 잡을 때마다 그 친구 호감도 +1(하루 10번까지) → 친구 카드 🥈·🥇로 가는 새 길.
   - 업적 '함께 탐험'(같이 다니며 30마리, 🪙200 ✨4, 칭호 '탐험 단짝'). 다음 목표 길잡이에 '🎒 친구와 같이 탐험하기'.
   - 저장: 형식 v13 그대로. '같이 탐험'을 누르거나 같이 다니며 잡을 때만 save.trk.cmp198 {u,d,n,N}을 써요.
     보기만 할 때(카드·길잡이·얼굴 칸)는 읽기만 해요. 같이 다니던 친구를 놓아주면 얼굴 칸은 저절로 사라져요.
*/
const CMP198={err:null,max:10,say:null,sayT:0,pend:null,cd:0,reg:null,night:null,hi:false,shown:false,last:null,lastSp:null,
  n:{say:0,catch:0,near:0,tap:0,reg:0,night:0,on:0,off:0},near:new WeakSet(),pos:''};
function cmpEsc198(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function cmpRec198(){try{const s=save.trk&&save.trk.cmp198;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function cmpPet198(){const s=cmpRec198();if(!s||s.u==null)return null;try{const p=save.pets.find(q=>q&&q.uid===s.u);return p&&p.nm&&SPI[p.id]?p:null;}catch(e){return null;}}
function cmpDay198(){const s=cmpRec198();return s&&s.d===dstr()?Math.min(CMP198.max,+s.n||0):0;}
function cmpN198(){const s=cmpRec198();return (s&&+s.N)||0;}
/* 같이 다닐 친구 정하기(uid) / 그만 다니기(null) — 이때만 저장해요 */
function cmpSet198(uid){if(!save.trk||typeof save.trk!=='object')save.trk={n:0,sp:{}};
  const s=cmpRec198()||{d:'',n:0,N:0};s.u=uid==null?null:uid;save.trk.cmp198=s;persist();
  CMP198.hi=false;CMP198.say=null;CMP198.pend=null;if(uid==null)CMP198.n.off++;else CMP198.n.on++;cmpChip198(true);return s;}
/* 왼쪽 위 얼굴 칸 */
function cmpEl198(){let el=document.getElementById('cmp198');if(el)return el;const tl=$('#tl');if(!tl)return null;
  el=document.createElement('button');el.id='cmp198';el.className='chip';el.type='button';el.setAttribute('aria-label','같이 탐험하는 친구');
  el.innerHTML='<img alt=""><span class="n"></span><span class="cmpB198" aria-live="polite"></span>';el.style.display='none';tl.appendChild(el);
  el.addEventListener('click',e=>{e.stopPropagation();try{cmpTap198();}catch(err){CMP198.err=CMP198.err||String(err&&err.stack||err);}});return el;}
function cmpChip198(force){const el=cmpEl198();if(!el)return;const p=cmpPet198(),wx=$('#cWx');
  const show=!!p&&!!wx&&wx.offsetWidth>0;
  if(!show){if(el.style.display!=='none'){el.style.display='none';el.classList.remove('say');}CMP198.shown=false;return;}
  if(force||el.dataset.u!==String(p.uid)||el.dataset.nm!==p.nm){el.dataset.u=p.uid;el.dataset.nm=p.nm;let img='';try{img=pcImg192(p);}catch(e){}
    const im=el.querySelector('img');if(im.getAttribute('src')!==img){im.onerror=function(){this.onerror=null;try{this.src=window.__th(p.id);}catch(e){}};im.src=img;}
    el.querySelector('.n').textContent=p.nm;}
  el.style.display='';
  const pos=Math.round(wx.offsetLeft+wx.offsetWidth+12)+','+Math.round(wx.offsetTop+wx.offsetHeight/2-el.offsetHeight/2);
  if(pos!==CMP198.pos){CMP198.pos=pos;const [x,y]=pos.split(',');el.style.left=x+'px';el.style.top=y+'px';}
  CMP198.shown=true;}
/* 말풍선 */
function cmpSay198(t,sec){const el=cmpEl198(),p=cmpPet198();if(!el||!p)return false;cmpChip198();if(!CMP198.shown)return false;
  const b=el.querySelector('.cmpB198');b.textContent=t;
  const r=el.getBoundingClientRect();b.style.maxWidth=Math.max(140,Math.min(260,innerWidth-r.right-22))+'px';
  el.classList.remove('say');void el.offsetWidth;el.classList.add('say');CMP198.say=t;CMP198.sayT=performance.now()+(sec||4.2)*1000;CMP198.n.say++;CMP198.last=t;return true;}
function cmpLater198(t,sec){if(paused()||!CMP198.shown){CMP198.pend={t,sec};return;}cmpSay198(t,sec);}
function cmpPick198(a){return a[Math.floor(Math.random()*a.length)];}
function cmpTap198(){const p=cmpPet198();if(!p)return;CMP198.n.tap++;try{sfx('tap');}catch(e){}const n=cmpDay198(),nm=p.nm;
  cmpSay198(n>=CMP198.max?`${nm}: 오늘 같이 ${n}마리나 잡았어! 최고야 💚`:n>0?`${nm}: 오늘 같이 잡은 친구 ${n}마리! (호감도 +1씩, ${n}/${CMP198.max})`:
    cmpPick198([`${nm}: 같이 다니니까 신나! 친구를 잡으면 나도 기뻐 💚`,`${nm}: 나랑 같이 친구 찾으러 가자! 🎒`]),3.6);}
/* 같이 다니며 잡기: 호감도 +1(하루 10번까지) */
function cmpCatch198(){const p=cmpPet198();if(!p)return false;const s=cmpRec198(),d=dstr();if(s.d!==d){s.d=d;s.n=0;}
  const L=CMP198.lastSp&&performance.now()-CMP198.lastSp.t<120000?CMP198.lastSp:null;let gave=false;
  if((s.n||0)<CMP198.max){s.n=(s.n||0)+1;affAdd(p,1);gave=true;}s.N=(+s.N||0)+1;persist();CMP198.n.catch++;
  const nm=p.nm,sn=L?L.nm:'';let t;
  if(L&&(L.t3||L.rare))t=`${nm}: 우와! ${sn}${L.rare?' (반짝이는 친구)':''}! 정말 귀한 친구야 ✨`;
  else t=sn?cmpPick198([`${nm}: 와! ${sn} 잡았다! 멋져 💚`,`${nm}: 나도 봤어! ${sn}! 💚`,`${nm}: ${sn}다! 우리 잘한다 💚`]):`${nm}: 잡았다! 멋져 💚`;
  if(gave&&s.n>=CMP198.max)t+=` (오늘 호감도 ${CMP198.max}/${CMP198.max} 다 받았어)`;
  cmpLater198(t,4);try{achSoon();}catch(e){}return gave;}
{const _sc198=startCine;startCine=function(o,c,how,at){try{if(o&&o.sp)CMP198.lastSp={t:performance.now(),nm:o.rare&&o.sp.rare?o.sp.rare.name:o.sp.name,rare:!!o.rare,t3:(typeof tier1290==='function'?tier1290(o.sp):(o.sp.tier||1))>=3};}catch(e){}return _sc198.apply(this,arguments);};}
{const _q198=qev;qev=function(k,v){const r=_q198.apply(this,arguments);try{if(k==='catch')cmpCatch198();}catch(e){CMP198.err=CMP198.err||String(e&&e.stack||e);}return r;};}
/* 근처의 귀한 친구 알려 주기(방향만) */
const _cv198=new T.Vector3();
function cmpDir198(c){_cv198.copy(c.pos);_cv198.y+=(c.h||0.2)*0.5;_cv198.project(camera);
  const behind=_cv198.z>1;if(behind)return '뒤쪽';return _cv198.x<-0.34?'왼쪽':_cv198.x>0.34?'오른쪽':'앞쪽';}
function cmpNear198(force){const p=cmpPet198();if(!p)return null;let best=null,bd=1e9;
  for(const c of creatures){if(!c||!c.sp||!c.pos||CMP198.near.has(c)||c.sp.tut)continue;let t=1;try{t=tier1290(c.sp);}catch(e){t=c.sp.tier||1;}
    if(t<3&&!c.rare&&c!==force)continue;const d=Math.hypot(c.pos.x-player.x,c.pos.z-player.z);if(c!==force&&(d<4||d>16))continue;if(d<bd){bd=d;best=c;}}
  if(force)best=force;if(!best)return null;CMP198.near.add(best);CMP198.n.near++;const dir=cmpDir198(best),nm=p.nm;
  const t=`${nm}: 쉿! ${dir}에 ${best.rare?'반짝이는 ':''}뭔가 있어… 👀`;cmpSay198(t,4.6);return{dir,d:Math.round(bd*10)/10,t};}
function cmpTick198(){const el=cmpEl198();cmpChip198();const p=cmpPet198();if(!p||!el)return;
  if(CMP198.say&&performance.now()>CMP198.sayT){el.classList.remove('say');CMP198.say=null;}
  if(paused()||!CMP198.shown)return;const nm=p.nm,now=performance.now();
  if(CMP198.pend){const q=CMP198.pend;CMP198.pend=null;cmpSay198(q.t,q.sec);return;}
  if(!CMP198.hi){CMP198.hi=true;CMP198.reg=REG.id;CMP198.night=isNight;cmpSay198(`${nm}: 같이 탐험하자! 친구를 찾으면 알려 줄게 🎒`,4);CMP198.cd=now+12000;return;}
  if(CMP198.reg!==REG.id){CMP198.reg=REG.id;CMP198.n.reg++;cmpSay198(`${nm}: 여기가 ${REG.name}구나! 같이 와서 신나!`,4);CMP198.cd=Math.max(CMP198.cd,now+8000);return;}
  if(CMP198.night!==isNight){CMP198.night=isNight;CMP198.n.night++;cmpSay198(isNight?`${nm}: 깜깜해졌다… 🌙 밤 친구들이 나올 시간이야!`:`${nm}: 아침이야! ☀️ 낮 친구들을 찾으러 가자!`,4);return;}
  if(now>CMP198.cd&&!CMP198.say){if(cmpNear198())CMP198.cd=now+35000;}}
setInterval(()=>{try{cmpTick198();}catch(e){CMP198.err=CMP198.err||String(e&&e.stack||e);}},500);
addEventListener('resize',()=>{CMP198.pos='';try{cmpChip198();}catch(e){}});

/* ---- 친구 카드: '🎒 같이 탐험' 줄 ---- */
function cmpRow198(p){const on=cmpPet198()===p,n=cmpDay198();
  return `<div class="pcGo198${on?' on':''}"><small>${on?`🎒 지금 같이 탐험 중 · 오늘 같이 잡기 <b>${n}/${CMP198.max}</b>`:'들판에 데려가면 같이 다니며 말을 걸어 줘요 · 같이 잡을 때마다 호감도 +1'}</small>`+
    `<button data-cmp198="${on?'off':'on'}" data-cmpu198="${p.uid}">${on?'🏡 쉬게 하기':'🎒 같이 탐험'}</button></div>`;}
{const _pc198=pcCard192;pcCard192=function(p){const h=_pc198.apply(this,arguments);try{if(p&&p.nm)return h.replace('<div class="pcBt192">',cmpRow198(p)+'<div class="pcBt192">');}catch(e){CMP198.err=CMP198.err||String(e&&e.stack||e);}return h;};}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('button[data-cmp198]');if(!b)return;e.stopPropagation();try{sfx('tap');}catch(_){}
  const u=+b.dataset.cmpu198,on=b.dataset.cmp198==='on',p=save.pets.find(q=>q&&q.uid===u);if(!p)return;
  cmpSet198(on?u:null);toast(on?`🎒 ${p.nm}${josa(p.nm,'이','가')} 같이 탐험해요! 들판에서 말을 걸어 줄 거예요`:`🏡 ${p.nm}${josa(p.nm,'은','는')} 사육장에서 쉬어요`,2.6);
  try{if(PC192.mode==='card'&&PC192.uid===u)pcOpen192(u);}catch(_){} }catch(err){CMP198.err=CMP198.err||String(err&&err.stack||err);}},true);

/* ---- 업적 ---- */
A13('cmp30',2,'함께 탐험','이름 지은 친구와 같이 다니며 친구 30마리 잡기',()=>cmpN198(),30,{c:200,s:4},'탐험 단짝');

/* ---- 다음 목표 길잡이 ---- */
{const _g198=goals1300;goals1300=function(){const G=_g198.apply(this,arguments);try{
  if(!cmpPet198()&&pcList192().length&&!G.some(g=>g.k==='cmp198')){G.push({k:'cmp198',t:'🎒 친구와 같이 탐험하기',sub:'친구 카드에서 이름 지은 친구를 데려가면 들판에서 말을 걸어 줘요',r:0,rw:'호감도 +1씩',btn:'카드',go:'pets:cmp'});G1300.last=G;}}
  catch(e){CMP198.err=CMP198.err||String(e);}return G;};}
{const _go198=goGo1300;goGo1300=function(go){if(go==='pets:cmp'){$('#quest').classList.remove('on');G1300.go++;try{const L=pcList192();openPets();
  if(L.length&&$('#pets').classList.contains('on')){pcOpen192(L[0].uid);setTimeout(()=>{try{const r=document.querySelector('.pcGo198 button');if(r){r.classList.remove('pl198');void r.offsetWidth;r.classList.add('pl198');}}catch(e){}},150);}}catch(e){}return;}
  return _go198.apply(this,arguments);};}

try{Object.defineProperties(window.__dbg||{},{CMP198:{get:()=>CMP198,configurable:true},cmpPet198:{value:cmpPet198,configurable:true},cmpSet198:{value:cmpSet198,configurable:true},
  cmpSay198:{value:cmpSay198,configurable:true},cmpTick198:{value:cmpTick198,configurable:true},cmpNear198:{value:cmpNear198,configurable:true},cmpCatch198:{value:cmpCatch198,configurable:true},
  cmpN198:{value:cmpN198,configurable:true},cmpDay198:{value:cmpDay198,configurable:true},cmpChip198:{value:cmpChip198,configurable:true},
  goGo198:{value:go=>goGo1300(go),configurable:true},goals198:{value:()=>goals1300(),configurable:true}});}catch(e){}

document.head.insertAdjacentHTML('beforeend',`<style id="cmp198s">
body #cmp198{position:absolute;padding:2px 11px 2px 3px;gap:5px;border:0;color:#2a4a2a;cursor:pointer;max-width:150px;z-index:1;pointer-events:auto}
body #cmp198::before{content:'';position:absolute;inset:-13px -6px}
#cmp198 img{width:26px;height:26px;border-radius:50%;object-fit:contain;background:#eef8ec;flex:none;animation:cmpBob198 2.4s ease-in-out infinite}
#cmp198 .n{overflow:hidden;text-overflow:ellipsis;min-width:0}
#cmp198:active{translate:0 2px}
@keyframes cmpBob198{50%{transform:translateY(-2px) rotate(-4deg)}}
.cmpB198{position:absolute;left:calc(100% + 10px);top:50%;width:max-content;max-width:240px;padding:6px 11px;border-radius:14px;background:#fffdf3;color:#3a3020;box-shadow:0 3px 10px #0003;
  font:14px/1.35 'Gowun Dodum','Jua',sans-serif;white-space:normal;word-break:keep-all;text-align:left;pointer-events:none;opacity:0;transform:translateY(-50%) scale(.8);transform-origin:left center;transition:opacity .2s,transform .2s}
.cmpB198::before{content:'';position:absolute;left:-6px;top:50%;margin-top:-6px;border:6px solid transparent;border-left:0;border-right-color:#fffdf3}
#cmp198.say .cmpB198{opacity:1;transform:translateY(-50%) scale(1)}
#cmp198.say img{animation:cmpHop198 .5s ease-out 2}
@keyframes cmpHop198{40%{transform:translateY(-6px) scale(1.08)}}
.pcGo198{display:flex;align-items:center;gap:8px;margin-top:6px;padding:4px 4px 4px 10px;border-radius:var(--r-sm,12px);background:#eef6ff;color:#2a4a6a}
.pcGo198.on{background:#eef8ec;color:#2f6b3a}
.pcGo198 small{flex:1;min-width:0;font:13px/1.3 'Gowun Dodum',sans-serif;word-break:keep-all}
.pcGo198 small b{font:14px 'Jua',sans-serif;color:#1f6fd0}
.pcGo198 button{flex:none;min-height:48px;min-width:48px;padding:0 12px;border:0;border-radius:var(--r-sm,12px);background:#ffcf4a;color:#6a4300;box-shadow:0 2px 0 #0002;font:15px 'Jua',sans-serif;cursor:pointer;white-space:nowrap}
.pcGo198.on button{background:#fff;color:#2f6b3a}
.pcGo198 button:active{translate:0 2px;box-shadow:none}
.pcGo198 button.pl198{animation:pl198 .7s ease-in-out 3}
@keyframes pl198{50%{transform:scale(1.08)}}
@media (max-width:520px){.cmpB198{top:auto;bottom:-4px;transform:scale(.8);transform-origin:left bottom}#cmp198.say .cmpB198{transform:scale(1)}.cmpB198::before{top:auto;bottom:10px;margin-top:0}}
@media (max-height:420px){.pcGo198{margin-top:4px;padding:2px 2px 2px 8px}.pcGo198 small{font-size:12px}}
</style>`);
