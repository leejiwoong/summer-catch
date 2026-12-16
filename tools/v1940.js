/* ================= v1.94 오늘의 친구 부탁 (💭 이름 지은 친구가 하루 한 번 부탁해요) =================
   - 이름 지은 사육장 친구 중 하루에 한 친구가 돌아가며 부탁을 해요(날마다 다른 친구).
     부탁 3가지: 🤚 톡톡 쓰다듬어 줘(수조에서 그 친구를 3번 톡) · 🍚 맛있는 거 줄래?(그 친구 수조에서 먹이 주기)
                 🧺 밖에서 친구 2마리 만나고 와서 얘기해 줘(들판에서 아무 친구나 2마리 잡기)
   - 사육장 위쪽 💭 줄에 오늘 부탁·진행(n/목표)·바로 가기 버튼, 수조 속 그 친구 머리 위에 💭(다 들어주면 🎁).
   - 다 들어주면 '🎁 고마움 받기' → 그 친구 호감도 +8(친구 카드 🥈·🥇로 가는 길), 🪙40 ✨1. 하루 한 번.
   - 들판에서 부탁을 다 들어주면 알림과 사육장 버튼 점. 미션 창 다음 목표 길잡이에 '💭 오늘의 친구 부탁'.
   - 이름 지은 친구가 없으면 💭 줄은 숨어요.
   - 업적 '부탁 들어주기'(10번, 🪙150 ✨3, 칭호 '다정한 친구').
   - 저장: 형식 v13 그대로. 부탁에 무언가를 했을 때만 save.trk.fw {d,u,k,n,got}와 save.trk.fwN(들어준 횟수)을 써요.
     보기만 할 때(사육장·길잡이)는 저장을 읽기만 해요.
*/
const FW194={err:null,force:null,tapT:0,n:{tap:0,feed:0,catch:0,get:0},last:null};
const FWK194={
  pat:{i:'🤚',g:3,w:'톡톡 쓰다듬어 줘!',h:'수조에서 톡 누르기'},
  feed:{i:'🍚',g:1,w:'배고파, 맛있는 거 줄래?',h:'수조에서 먹이 주기'},
  catch:{i:'🧺',g:2,w:'밖에 나가서 친구 2마리 만나고 와서 얘기해 줘!',h:'들판에서 아무 친구나 2마리 잡기'}};
const FWKS194=['pat','feed','catch'];
function fwEsc194(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fwHash194(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
/* 이름 지은 친구(uid 순서: 날마다 차례로 돌아가요) */
function fwNamed194(){try{return save.pets.filter(p=>p&&p.nm&&SPI[p.id]).slice().sort((a,b)=>a.uid-b.uid);}catch(e){return [];}}
function fwN194(){try{return (save.trk&&+save.trk.fwN)||0;}catch(e){return 0;}}
/* 오늘 부탁: 저장된 오늘 부탁이 있으면 그것, 없으면 날짜로 정해요(저장 안 함) */
function fwToday194(){const d=dstr(),L=fwNamed194();let s=null;try{s=save.trk&&save.trk.fw;}catch(e){}
  if(s&&typeof s==='object'&&s.d===d&&FWK194[s.k]){const p=save.pets.find(q=>q.uid===s.u);
    if(s.got||(p&&p.nm))return{d,u:s.u,k:s.k,n:Math.min(FWK194[s.k].g,s.n||0),g:FWK194[s.k].g,got:!!s.got,p:p||null,saved:true};}
  if(!L.length)return null;
  if(FW194.force){const p=L.find(q=>q.uid===FW194.force.u)||L[0];return{d,u:p.uid,k:FW194.force.k,n:0,g:FWK194[FW194.force.k].g,got:false,p,saved:false};}
  const h=fwHash194(d),p=L[h%L.length],k=FWKS194[((h>>>5)+p.uid)%3];
  return{d,u:p.uid,k,n:0,g:FWK194[k].g,got:false,p,saved:false};}
function fwWrite194(w){if(!save.trk||typeof save.trk!=='object')save.trk={n:0,sp:{}};save.trk.fw={d:w.d,u:w.u,k:w.k,n:w.n,got:w.got?1:0};}
/* 부탁 진행: 그 날 부탁 종류와 같은 일을 했을 때만 */
function fwProg194(k,v,uid){const w=fwToday194();if(!w||w.got||w.k!==k||w.n>=w.g)return false;if(uid!=null&&uid!==w.u)return false;if(!w.p||!w.p.nm)return false;
  w.n=Math.min(w.g,w.n+(v||1));fwWrite194(w);persist();FW194.n[k==='pat'?'tap':k]++;FW194.last={k,n:w.n,g:w.g};
  const pOn=$('#pets').classList.contains('on');
  if(w.n>=w.g){try{sfx('ok');}catch(e){}toast(`💭 ${w.p.nm}의 부탁을 다 들어줬어요! 사육장에서 🎁 고마움 받기`,3.2);if(!pOn)$('#bPet').classList.add('dot');}
  if(pOn)fwRow194();return true;}
/* 고마움 받기 */
function fwGet194(){const w=fwToday194();if(!w||w.got||w.n<w.g||!w.p)return false;const p=w.p,a0=p.aff||0;
  w.got=true;fwWrite194(w);save.trk.fwN=fwN194()+1;affAdd(p,8);addCur(40,1);persist();FW194.n.get++;FW194.last={get:p.uid,aff:[a0,p.aff]};
  try{sfx('love');}catch(e){}
  try{for(const a of actors)if(a.p===p)for(let i=0;i<3;i++)setTimeout(()=>{try{hearts.push({x:a.x+R(-2,2),y:a.y-(a.w*0.5),t:0});}catch(e){}},i*180);}catch(e){}
  toast(`${p.nm}: 고마워! 💚 호감도 +8 · 🪙40 ✨1`,3);try{achSoon();}catch(e){}
  if($('#pets').classList.contains('on'))renderPetsListOnly();fwRow194();return true;}
/* 사육장 💭 줄: 진행 막대 바로 아래(폰 가로에서도 처음 화면에 보이게) */
function fwRow194(){const ps=$('#pets .pstat');if(!ps)return;let el=document.getElementById('fw194');
  if(!el){el=document.createElement('div');el.id='fw194';ps.parentNode.insertBefore(el,ps.nextSibling);
    el.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('button[data-fw194]');if(!b)return;e.stopPropagation();try{sfx('tap');}catch(_){}
      const k=b.dataset.fw194,w=fwToday194();if(k==='get')fwGet194();
      else if(k==='go'&&w){if(w.k==='catch'){closePets();toast('🧺 들판에서 친구 2마리를 잡고 와요!',2.4);}else{pcTank192(w.u);const f=$('#bFeed');if(w.k==='feed'){f.classList.remove('fwP194');void f.offsetWidth;f.classList.add('fwP194');}setTimeout(()=>{try{(w.k==='feed'?f:$('#tv')).scrollIntoView({block:'center',behavior:'smooth'});}catch(e){}},140);}}
      else if(k==='nm'){const u=fwNamed194().length?null:(save.pets[0]&&save.pets[0].uid);if(u!=null){pcTank192(u);nmOpen190(u);}}
    }catch(err){FW194.err=FW194.err||String(err&&err.stack||err);}});}
  const w=fwToday194();
  /* 이름 지은 친구가 없으면 줄을 숨겨요(폴드·태블릿에서 첫 친구 놓아주기 버튼이 스크롤 없이 보이게 — v1.36 점검) */
  if(!w){el.style.display='none';return;}
  const K=FWK194[w.k],nm=w.p?w.p.nm:'친구',ready=!w.got&&w.n>=w.g;el.style.display='';el.className='k-'+w.k+(w.got?' got':ready?' ready':'');
  let img='';try{img=w.p?pcImg192(w.p):'';}catch(e){}
  const same=w.p&&vvSp&&vvSp.id===w.p.id;
  const btn=w.got?'':ready?`<button data-fw194="get" class="get">🎁 고마움 받기</button>`:
    w.k==='catch'?`<button data-fw194="go">🧺 채집하러</button>`:`<button data-fw194="go">${same&&w.k==='feed'?'🍚 먹이 주기 ↓':same?'🐟 수조 보기':'🐟 '+fwEsc194(nm)+' 수조'}</button>`;
  el.innerHTML=`<span class="fwB194">${img?`<img alt="" src="${fwEsc194(img)}">`:''}<i>${w.got?'💚':ready?'🎁':'💭'}</i></span>`+
   `<div class="fwT194"><b>${w.got?`오늘 ${fwEsc194(nm)}의 부탁을 들어줬어요`:`오늘 ${fwEsc194(nm)}의 부탁`}</b>`+
   `<small>${w.got?'내일은 다른 친구가 부탁할지도 몰라요':ready?`"${fwEsc194(K.w)}" 다 했어요! 고마움을 받아요 (호감도 +8 · 🪙40 ✨1)`:`${K.i} "${fwEsc194(K.w)}" · ${K.h} <b>${w.n}/${w.g}</b>`}</small></div>`+btn;}
{const _rp194=renderPets;renderPets=function(){_rp194.apply(this,arguments);try{fwRow194();}catch(e){FW194.err=FW194.err||String(e&&e.stack||e);}};}
{const _ro194=renderPetsListOnly;renderPetsListOnly=function(){_ro194.apply(this,arguments);try{fwRow194();}catch(e){FW194.err=FW194.err||String(e&&e.stack||e);}};}
/* 쓰다듬기: 수조를 손가락으로 눌렀을 때만 셈(먹이 먹기·짝짓기 하트는 안 셈) */
$('#pets').addEventListener('pointerdown',e=>{if(e.target===tvC)FW194.tapT=performance.now();},true);
{const _ph194=popHeart;popHeart=function(a){_ph194.apply(this,arguments);try{if(FW194.tapT&&performance.now()-FW194.tapT<80&&a&&a.p){FW194.tapT=0;fwProg194('pat',1,a.p.uid);}}catch(e){FW194.err=FW194.err||String(e&&e.stack||e);}};}
/* 먹이: 그 친구 수조에서 먹이 주기 */
$('#bFeed').addEventListener('click',()=>{try{const w=fwToday194();if(w&&w.k==='feed'&&w.p&&vvSp&&vvSp.id===w.p.id){fwProg194('feed',1,w.u);$('#bFeed').classList.remove('fwP194');}}catch(e){FW194.err=FW194.err||String(e&&e.stack||e);}});
/* 들판에서 잡기 */
{const _q194=qev;qev=function(k,v){const r=_q194.apply(this,arguments);try{if(k==='catch')fwProg194('catch',1);}catch(e){FW194.err=FW194.err||String(e&&e.stack||e);}return r;};}
/* 수조 속 그 친구 머리 위 💭 / 🎁 */
{const _da194=tvDrawActor;tvDrawActor=function(g,a,W,H,time){_da194.apply(this,arguments);try{const w=FW194.cache;if(!w||w.got||!a.p||a.p.uid!==w.u)return;
  const fs=Math.round(W*0.05),x=a.x/100*W,b=Math.sin(time*3)*W*0.006;let y=a.y/100*H-a.w/100*W*0.95-W*0.02;/* 물 위 친구(소금쟁이 등)는 머리 위가 수조 밖이라 아래쪽에 */if(y<fs*0.7)y=a.y/100*H+fs*1.1;y+=b;
  g.save();g.font=fs+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.globalAlpha=0.95;g.fillText(w.n>=w.g?'🎁':'💭',x,y);g.restore();}catch(e){}};}
/* 그리기마다 날짜 계산을 안 하도록 0.5초마다 오늘 부탁을 기억 */
setInterval(()=>{try{FW194.cache=$('#pets').classList.contains('on')?fwToday194():null;}catch(e){}},500);
/* 게임 시작 뒤 오늘 부탁이 남아 있으면 사육장 버튼에 점 */
setTimeout(()=>{try{const w=fwToday194();if(w&&!w.got&&!$('#pets').classList.contains('on'))$('#bPet').classList.add('dot');}catch(e){}},4000);

/* ---- 업적 ---- */
A13('fw10',2,'부탁 들어주기','이름 지은 친구의 부탁을 10번 들어주기',()=>fwN194(),10,{c:150,s:3},'다정한 친구');

/* ---- 다음 목표 길잡이 ---- */
{const _g194=goals1300;goals1300=function(){const G=_g194.apply(this,arguments);try{const w=fwToday194();
  if(w&&!w.got&&w.p&&!G.some(g=>g.k==='fw194')){const K=FWK194[w.k],ready=w.n>=w.g;
    G.push({k:'fw194',t:'💭 오늘의 친구 부탁',sub:ready?`${w.p.nm}의 부탁을 다 들어줬어요! 사육장에서 고마움 받기`:`${w.p.nm}: "${K.w}" (${w.n}/${w.g})`,r:Math.min(0.99,w.n/w.g),rw:'호감도 +8 🪙40',btn:ready?'받기':'사육장',go:'pets:fw'});G1300.last=G;}}
  catch(e){FW194.err=FW194.err||String(e);}return G;};}
{const _go194=goGo1300;goGo1300=function(go){if(go==='pets:fw'){$('#quest').classList.remove('on');G1300.go++;try{const w=fwToday194();if(w&&w.k==='catch'&&w.n<w.g){toast('🧺 들판에서 친구 2마리를 잡고 와요!',2.4);return;}
  openPets();if(w&&$('#pets').classList.contains('on')){pcTank192(w.u);setTimeout(()=>{try{const r=document.getElementById('fw194');if(r){r.scrollIntoView({block:'nearest'});r.classList.remove('pl194');void r.offsetWidth;r.classList.add('pl194');}}catch(e){}},120);}}catch(e){}return;}
  return _go194.apply(this,arguments);};}

try{Object.defineProperties(window.__dbg||{},{FW194:{get:()=>FW194,configurable:true},fwToday194:{value:fwToday194,configurable:true},fwProg194:{value:fwProg194,configurable:true},fwGet194:{value:fwGet194,configurable:true},fwN194:{value:fwN194,configurable:true},
  qev194:{value:(k,v)=>qev(k,v),configurable:true},
  /* 점검용: 그 친구가 지금 있는 수조 자리를 실제 손가락처럼 누르기 */
  fwTapAt194:{value:uid=>{const a=actors.find(x=>x.p&&x.p.uid===uid);if(!a)return null;const r=tvC.getBoundingClientRect(),hh=a.w*1.6*0.6;
    const cx=r.left+a.x/100*r.width,cy=r.top+(a.y-hh/2)/100*r.height,o={clientX:cx,clientY:cy,bubbles:true,pointerId:1,isPrimary:true};tvC.dispatchEvent(new PointerEvent('pointerdown',o));tvC.dispatchEvent(new PointerEvent('pointerup',o));return [Math.round(cx),Math.round(cy)];},configurable:true}});}catch(e){}

document.head.insertAdjacentHTML('beforeend',`<style>
#fw194{flex:none;display:flex;align-items:center;gap:10px;min-height:56px;margin:6px 0;padding:6px 8px 6px 6px;border-radius:var(--r-sm,12px);background:#eef6ff;color:#2a4a6a;box-shadow:0 2px 0 #c9dcf0}
#fw194.ready{background:#fff4d6;color:#7a5200;box-shadow:0 2px 0 #ecd18a}
#fw194.got{background:#eef8ec;color:#2f6b3a;box-shadow:0 2px 0 #cfe6c8}
#fw194.pl194{animation:pl194 .7s ease-in-out 3}
@keyframes pl194{50%{transform:scale(1.02);background:#fff3c4}}
.fwB194{position:relative;flex:0 0 48px;width:48px;height:48px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;overflow:visible}
.fwB194 img{width:42px;height:42px;object-fit:contain}
.fwB194 i{position:absolute;right:-8px;top:-8px;font:20px/1 sans-serif;font-style:normal;animation:fwBob194 1.6s ease-in-out infinite}
#fw194.nm .fwB194{font:24px/1 sans-serif}
@keyframes fwBob194{50%{transform:translateY(-3px)}}
.fwT194{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.fwT194 b{font:16px/1.2 'Jua',sans-serif;font-weight:normal;word-break:keep-all}
.fwT194 small{font:13px/1.35 'Gowun Dodum',sans-serif;word-break:keep-all}
.fwT194 small b{font:15px 'Jua',sans-serif;color:#1f6fd0}
#fw194 button{flex:0 0 auto;min-height:48px;min-width:48px;max-width:46%;padding:0 12px;border:0;border-radius:var(--r-sm,12px);background:#fff;color:#1f5f9a;box-shadow:0 2px 0 #0002;font:15px 'Jua',sans-serif;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#fw194 button.get{background:#ffcf4a;color:#6a4300;animation:fwGet194 1.2s ease-in-out infinite}
@keyframes fwGet194{50%{transform:scale(1.06)}}
#fw194 button:active{translate:0 2px;box-shadow:none}
#bFeed.fwP194{animation:fwGet194 .8s ease-in-out 4}
@media (max-height:720px){#fw194{min-height:48px;margin:4px 0;padding:3px 6px 3px 4px}.fwB194{flex-basis:40px;width:40px;height:40px}.fwB194 img{width:36px;height:36px}.fwT194 b{font-size:15px}}
@media (max-width:520px){#fw194 button{max-width:38%;padding:0 8px;font-size:14px}.fwT194 small{font-size:12px}}
</style>`);
