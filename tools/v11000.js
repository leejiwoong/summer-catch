/* ================= v1.100 세로 폰 수확 칸 (설명 접기·버튼 가로) =================
   - v1.97 세로 폰 사육장에서 수확 줄(🏡 사육장 수확)이 수조 아래로 내려왔는데, 줄 높이가 117px이라
     360×780에서는 아래쪽이 첫 화면 밖으로 잘렸어요. 원인은 두 가지예요.
     · '친구가 많고, 호감도가 높고…' 긴 설명 줄이 3~4줄로 늘어남
     · 받기·🔬 연구소 버튼이 위아래로 쌓여 있음(101px)
   - 세로 폰(#pets.pn197)에서만
     · 설명 줄은 접어 두고, 제목(🏡 사육장 수확 ▾)이나 글을 톡 누르면 펼쳐요(다시 누르면 접힘). 친구가 없을 때 안내 글은 그대로 보여요.
     · 숫자는 '🪙 262 · 🔬 18.7'만 짧게, 가득 찼을 때는 다음 줄에 '가득 찼어요!'
     · 받기·🔬 연구소 버튼은 가로로 나란히(높이 48px)
   - 폰 가로·폴드·태블릿(v1.95)과 세로 태블릿은 그대로예요. 저장도 바뀌지 않아요.
   - __dbg.fm1100()으로 상태를 볼 수 있어요. */
const FM1100={pn:null,open:false,n:0,tog:0,err:null};
document.head.insertAdjacentHTML('beforeend',`<style id="fm1100s">
body #pets.pn197 #pm195{margin-bottom:4px}
body #pets.pn197 #farm{padding:5px 10px;gap:8px;margin-top:0}
body #pets.pn197 #farm .fmt{min-width:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
body #pets.pn197 #farm.fc1100 .fmt{line-height:1.2}
body #pets.pn197 #farm.fc1100 .fmt>b:first-child{display:block}
body #pets.pn197 #farm.fc1100 .fmt>b:first-child::after{content:' ▾';color:#7d8b80;font-size:13px}
body #pets.pn197 #farm.fc1100.fo1100 .fmt>b:first-child::after{content:' ▴'}
body #pets.pn197 #farm.fc1100:not(.fo1100) .fmt small{display:none}
body #pets.pn197 #farm.fc1100 .fmt em{display:block}
body #pets.pn197 #farm .fmb{flex-direction:row;gap:6px;align-items:center}
body #pets.pn197 #farm .fmb button{min-height:48px;padding:6px 11px}
</style>`);
function fmPn1100(){const pe=document.getElementById('pets');return !!(pe&&pe.classList.contains('pn197'));}
const _updFarm1100=updFarm;
updFarm=function(){
  const r=_updFarm1100.apply(this,arguments);
  try{
    const fm=document.getElementById('farm'),el=document.getElementById('fmTxt');if(!fm||!el)return r;
    const pn=fmPn1100(),has=!!(save.pets&&save.pets.length);
    const c=pn&&has;fm.classList.toggle('fc1100',c);fm.classList.toggle('fo1100',c&&FM1100.open);
    if(c){/* 짧은 숫자 줄 */
      const em=el.querySelector('em');if(em)em.textContent='가득 찼어요!';
      for(const t of [...el.childNodes])if(t.nodeType===3&&t.textContent.includes('모였어요'))t.textContent=t.textContent.replace(' 모였어요','');}
    FM1100.n++;
  }catch(e){FM1100.err=String(e&&e.stack||e);}
  return r;
};
const _fit1100=pets135Fit;
pets135Fit=function(){
  const r=_fit1100.apply(this,arguments);
  try{const pn=fmPn1100();if(pn!==FM1100.pn){FM1100.pn=pn;updFarm();}}catch(e){FM1100.err=String(e&&e.stack||e);}
  return r;
};
document.addEventListener('click',e=>{
  const t=e.target&&e.target.closest&&e.target.closest('#farm .fmt');if(!t)return;
  const fm=document.getElementById('farm');if(!fm||!fm.classList.contains('fc1100'))return;
  FM1100.open=!FM1100.open;FM1100.tog++;fm.classList.toggle('fo1100',FM1100.open);
  try{if(typeof sfx==='function')sfx('tap');}catch(_){}
},true);
const _closePets1100=closePets;
closePets=function(){FM1100.open=false;const fm=document.getElementById('farm');if(fm)fm.classList.remove('fo1100');return _closePets1100.apply(this,arguments);};
__dbg.fm1100=function(){const fm=document.getElementById('farm'),R=e=>{if(!e)return null;const q=e.getBoundingClientRect();return {x:Math.round(q.left),y:Math.round(q.top),w:Math.round(q.width),h:Math.round(q.height)};};
  const sm=fm&&fm.querySelector('small'),card=document.querySelector('#pets .card');
  return {pn:fmPn1100(),compact:!!(fm&&fm.classList.contains('fc1100')),open:!!(fm&&fm.classList.contains('fo1100')),err:FM1100.err,n:FM1100.n,tog:FM1100.tog,
    farm:R(fm),fmt:R(fm&&fm.querySelector('.fmt')),harv:R(document.getElementById('bHarv')),lab:R(document.getElementById('bLab')),
    small:sm?getComputedStyle(sm).display:null,txt:fm?fm.querySelector('.fmt').textContent:null,
    cardBot:card?Math.round(card.getBoundingClientRect().bottom):null,vh:innerHeight};};
