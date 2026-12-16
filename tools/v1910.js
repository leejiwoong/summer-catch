/* ================= v1.91 새 친구 이름 바로 짓기 (✏️ 바로가기) =================
   - 잡은 친구를 '사육장에 넣기' 하면, 그리고 사육장에서 아기가 태어나면 화면 위쪽에 작은 '✏️ 이름 지어 주기' 쪽지가 떠요.
     누르면 사육장이 그 친구 종류로 열리고, 그 친구 이름 칸이 바로 열려요(v1.90 이름 칸 그대로).
   - 쪽지는 게임을 멈추지 않아요. 7초 동안 보이다 사라지고(다른 창이 열려 있는 동안은 시간이 가지 않아요), ✕로 닫을 수 있어요.
     잡은 친구 쪽지를 ✕로 닫으면 이번 놀이 동안은 잡은 친구 쪽지를 더 띄우지 않아요(아기 쪽지는 그대로).
   - 아기 이름 추천: 같은 종류 친구 중 이름 있는 친구가 있으면 첫 추천이 '꼬마+그 이름'(예: 꼬마콩이)이에요.
   - 처음 놀이 길잡이(튜토리얼) 중에는 쪽지를 띄우지 않아요.
   - 저장: 바뀌는 것 없음(형식 v13 그대로). 쪽지 상태는 화면에만 있어요.
*/
const NB191={vis:7000,max:60000,cur:null,skipC:false,n:{c:0,b:0,open:0},err:null,last:null};
function nbEsc191(s){return nmEsc190(s);}
function nbHide191(){const el=document.getElementById('nb191');if(el)el.classList.remove('on');NB191.cur=null;}
function nbEl191(){let el=document.getElementById('nb191');if(el)return el;
  el=document.createElement('div');el.id='nb191';el.setAttribute('role','status');
  el.innerHTML='<button class="go" data-nb191="go"><i>✏️</i><span class="tx"></span></button><button class="x" data-nb191="x" aria-label="닫기">✕</button>';
  document.body.appendChild(el);
  el.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('button[data-nb191]');if(!b)return;e.stopPropagation();
    if(b.dataset.nb191==='x'){try{sfx('tap');}catch(_){}if(NB191.cur&&NB191.cur.kind==='c')NB191.skipC=true;nbHide191();return;}
    nbGo191();}catch(err){NB191.err=NB191.err||String(err&&err.stack||err);}});
  ['pointerdown','touchstart','mousedown'].forEach(k=>el.addEventListener(k,e=>e.stopPropagation()));
  return el;}
/* 쪽지 띄우기: kind 'c'(잡은 친구) | 'b'(아기) */
function nbShow191(p,kind,extra){if(!p||p.nm)return false;
  try{if(typeof TUT!=='undefined'&&TUT.on)return false;}catch(e){}
  if(kind==='c'&&NB191.skipC)return false;
  const sp=SPI[p.id];if(!sp)return false;const nm=p.rare&&sp.rare?sp.rare.name:sp.name;
  const el=nbEl191();
  el.querySelector('.tx').innerHTML=kind==='b'?`<b>아기 ${nbEsc191(nm)}${extra>1?` 외 ${extra-1}마리`:''}</b><small>이름 지어 주기</small>`:`<b>${nbEsc191(nm)}</b><small>이름 지어 주기</small>`;
  el.classList.toggle('baby',kind==='b');
  NB191.cur={uid:p.uid,kind,shown:0,at:Date.now(),lt:performance.now()};NB191.n[kind]++;NB191.last={uid:p.uid,kind};
  el.classList.remove('on');void el.offsetWidth;nbTick191();return true;}
/* 보일지·시간 재기: 다른 창(사육장 빼고)이 열려 있으면 숨기고 시간도 멈춰요 */
function nbTick191(){const c=NB191.cur,el=document.getElementById('nb191');if(!c||!el)return;
  const now=performance.now(),dt=Math.min(1000,now-c.lt);c.lt=now;
  const p=nmPet190(c.uid);if(!p||p.nm||Date.now()-c.at>NB191.max){nbHide191();return;}
  const petsOn=$('#pets').classList.contains('on');
  if(petsOn&&NM190.edit===c.uid){nbHide191();return;}
  let pz=false;try{pz=paused()&&!petsOn;}catch(e){}
  try{if(document.body.classList.contains('perfOn')||document.body.classList.contains('cine'))pz=true;}catch(e){}
  el.classList.toggle('on',!pz);if(!pz){c.shown+=dt;if(c.shown>NB191.vis)nbHide191();}}
setInterval(()=>{try{nbTick191();}catch(e){NB191.err=NB191.err||String(e&&e.stack||e);}},250);
/* 누르면: 사육장을 그 친구 종류로 열고 이름 칸 열기 */
function nbGo191(){const c=NB191.cur;if(!c)return false;const p=nmPet190(c.uid);if(!p){nbHide191();return false;}
  try{sfx('tap');}catch(e){}
  const petsOn=$('#pets').classList.contains('on');
  if(!petsOn){try{$('#quest').classList.remove('on');}catch(e){}openPets();}
  if(!$('#pets').classList.contains('on')){toast('잠시 뒤에 다시 눌러 봐요',1.8);return false;}
  try{const s=petSpecies().find(x=>x.id===p.id);if(s)vvSp=s;}catch(e){}
  nmOpen190(p.uid);NB191.n.open++;nbHide191();
  setTimeout(()=>{try{const ed=$('#pList .nmEd190');if(ed)ed.scrollIntoView({block:'nearest'});const i=$('#nmI190');if(i&&i.scrollIntoView)i.scrollIntoView({block:'nearest'});}catch(e){}},120);
  return true;}
/* 잡은 친구를 사육장에 넣으면 */
{const _cc191=closeCatch;closeCatch=function(free){const n0=save.pets.length,u0=save.uid;const r=_cc191.apply(this,arguments);
  try{if(!free&&save.pets.length>n0){const p=save.pets.find(q=>q.uid>=u0)||save.pets[save.pets.length-1];setTimeout(()=>{try{nbShow191(p,'c');}catch(e){}},500);}}catch(e){NB191.err=NB191.err||String(e&&e.stack||e);}
  return r;};}
/* 아기가 태어나면 */
{const _ce191=checkEggs;checkEggs=function(){const u0=save.uid;const r=_ce191.apply(this,arguments);
  try{if(save.uid>u0){const born=save.pets.filter(q=>q.uid>=u0&&q.born);if(born.length)setTimeout(()=>{try{nbShow191(born[0],'b',born.length);}catch(e){}},900);}}catch(e){NB191.err=NB191.err||String(e&&e.stack||e);}
  return r;};}
/* 아기 이름 추천: 같은 종류의 이름 있는 친구를 닮은 '꼬마○○' */
function nbKid191(p){if(!p||!p.born)return null;const par=save.pets.find(q=>q!==p&&q.id===p.id&&q.nm&&[...q.nm].length<=4&&!/^꼬마/.test(q.nm));if(!par)return null;
  const k='꼬마'+par.nm;if(save.pets.some(q=>q!==p&&q.nm===k))return null;return k;}
{const _sg191=nmSug190;nmSug190=function(p){const s=_sg191.apply(this,arguments);try{const k=nbKid191(p);if(k&&!s.includes(k)){s.unshift(k);if(s.length>6)s.length=6;}}catch(e){}return s;};}
document.head.insertAdjacentHTML('beforeend',`<style>
#nb191{position:fixed;left:50%;top:calc(170px + var(--safe-area-inset-top,env(safe-area-inset-top)));transform:translate(-50%,-8px);z-index:62;display:flex;gap:6px;align-items:stretch;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s}
#nb191.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#nb191 button{border:0;cursor:pointer;font-family:'Jua',sans-serif;min-height:52px}
#nb191 .go{display:flex;align-items:center;gap:8px;padding:4px 16px 4px 10px;border-radius:999px;background:#fff4d6;color:#6a4a00;box-shadow:0 3px 0 #e8cf7a,0 4px 14px #0003;max-width:min(70vw,360px)}
#nb191.baby .go{background:#ffe9f1;color:#8a2f55;box-shadow:0 3px 0 #f3b9cf,0 4px 14px #0003}
#nb191 .go i{font-style:normal;font-size:24px;line-height:1}
#nb191 .tx{display:flex;flex-direction:column;align-items:flex-start;min-width:0;text-align:left}
#nb191 .tx b{font:16px/1.15 'Jua',sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
#nb191 .tx small{font:14px/1.15 'Jua',sans-serif;opacity:.85;white-space:nowrap}
#nb191 .x{width:52px;border-radius:999px;background:#ffffffe6;color:#55605a;font-size:18px;box-shadow:0 3px 0 #c9d3cc,0 4px 14px #0002}
#nb191 button:active{translate:0 2px;box-shadow:none}
#nb191.on .go{animation:nb191 1.2s ease-in-out 2 .3s}
@keyframes nb191{50%{transform:scale(1.06)}}
@media (orientation:landscape) and (max-height:560px){#nb191{top:calc(62px + var(--safe-area-inset-top,env(safe-area-inset-top)))}#nb191 button{min-height:48px}#nb191 .x{width:48px}#nb191 .tx b{font-size:15px}#nb191 .tx small{font-size:13px}}
@media (max-width:520px){#nb191{top:calc(356px + var(--safe-area-inset-top,env(safe-area-inset-top)))}}
</style>`);
if(window.__dbg){Object.assign(window.__dbg,{NB191,nbShow191,nbGo191,nbHide191,nbTick191,nbKid191,checkEggs191:()=>checkEggs(),closeCatch191:f=>closeCatch(f)});Object.defineProperty(window.__dbg,'vvSp191',{get(){return vvSp?vvSp.id:null;},configurable:true});}
