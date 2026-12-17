/* ================= v1.96 친구 부탁 늘리기 (📷 사진 찍어 줘 · 🧩 퀴즈 같이 풀자) =================
   - v1.94 오늘의 친구 부탁에 부탁 2가지를 더해요. 할 수 있는 아이에게만 나와요.
     📷 "나 대신 들판 친구 사진 한 장 찍어 줄래?": 쌍안경이 있으면. 쌍안경 📷로 들판 친구를 찍어요(v1.85 사진 미션과 같은 기준: 같은 친구를 또 찍으면 안 셈).
     🧩 "우리 같이 도감 퀴즈 2문제 풀자!": 도감 퀴즈를 열 수 있으면(이름 다른 친구 3종+). 오늘의 퀴즈든 연습이든 2문제를 풀면 돼요(틀려도 괜찮아요).
   - 오늘 부탁 고르기: 할 수 있는 부탁 목록(쓰다듬기·먹이·들판 + 📷 + 🧩)에서 날짜로 골라요.
     📷·🧩를 할 수 없는 아이는 v1.94와 똑같은 부탁이 나와요. 이미 시작한 오늘 부탁(저장된 것)은 그대로예요.
   - 💭 줄·미션 창 길잡이의 바로 가기: 📷 사진 찍으러(사육장을 닫고 쌍안경을 들어요) · 🧩 퀴즈 풀기(도감 퀴즈를 열어요).
   - 업적 '부탁 박사': 부탁 5가지를 모두 한 번씩 들어주기(🪙120 ✨2, 칭호 '부탁 박사').
   - 저장: 형식 v13 그대로. 고마움을 받을 때만 save.trk.fwK {종류:1}를 더 써요(읽기만 할 때는 안 써요).
*/
const FW196={err:null,n:{photo:0,quiz:0},go:0,last:null};
FWK194.photo={i:'📷',g:1,w:'나 대신 들판 친구 사진 한 장 찍어 줄래?',h:'쌍안경 📷로 친구 찍기'};
FWK194.quiz={i:'🧩',g:2,w:'우리 같이 도감 퀴즈 2문제 풀자!',h:'도감 퀴즈 2문제 풀기'};
FW194.n.photo=0;FW194.n.quiz=0;
const FWG196={photo:'📷 사진 찍으러',quiz:'🧩 퀴즈 풀기'};
function fwErr196(e){FW196.err=FW196.err||String(e&&e.stack||e);}
/* 할 수 있는 부탁 목록(앞 세 개는 v1.94 순서 그대로라, 📷·🧩가 없으면 고르는 결과가 v1.94와 같아요) */
function fwKinds196(){const A=['pat','feed','catch'];try{if(binoLv134()>0)A.push('photo');}catch(e){}try{if(qzOpen187ok())A.push('quiz');}catch(e){}return A;}
function fwKDone196(){try{const o=save.trk&&save.trk.fwK;return o&&typeof o==='object'?Object.keys(o).filter(k=>FWK194[k]).length:0;}catch(e){return 0;}}
{const _t196=fwToday194;fwToday194=function(){const w=_t196.apply(this,arguments);try{if(!w||w.saved||FW194.force||!w.p)return w;
  const A=fwKinds196();if(A.length<=3)return w;const h=fwHash194(w.d),k=A[((h>>>5)+w.p.uid)%A.length];if(k!==w.k){w.k=k;w.g=FWK194[k].g;}}catch(e){fwErr196(e);}return w;};}
/* 📷: 쌍안경 사진 미션과 같은 순간(새 친구 사진)에 셈 */
{const _q196=qev;qev=function(k,v){const r=_q196.apply(this,arguments);try{if(k==='photo'&&fwProg194('photo',1))FW196.n.photo++;}catch(e){fwErr196(e);}return r;};}
/* 🧩: 퀴즈에 답할 때마다(맞든 틀리든) */
{const _a196=qzAnswer187;qzAnswer187=function(i){const c=_a196.apply(this,arguments);try{if(c&&c.pick===i&&fwProg194('quiz',1))FW196.n.quiz++;}catch(e){fwErr196(e);}return c;};}
/* 고마움 받을 때 들어준 부탁 종류 기록(업적 '부탁 박사') */
{const _g196=fwGet194;fwGet194=function(){const w=fwToday194(),ok=_g196.apply(this,arguments);try{if(ok&&w&&FWK194[w.k]){if(!save.trk.fwK||typeof save.trk.fwK!=='object')save.trk.fwK={};
  if(!save.trk.fwK[w.k]){save.trk.fwK[w.k]=1;persist();try{achSoon();}catch(e){}}}}catch(e){fwErr196(e);}return ok;};}
/* 바로 가기 */
function fwGo196(k){FW196.go++;FW196.last=k;try{if($('#pets').classList.contains('on'))closePets();}catch(e){}
  if(k==='photo'){setTimeout(()=>{try{if(binoLv134()<1){toast('🔭 상점에서 쌍안경을 사면 친구 사진을 찍을 수 있어요',2.6);return;}
      if(B134.on||binoOn134())toast('📷 가운데 동그라미에 친구를 맞추고 📷 버튼을 눌러요',2.8);}catch(e){fwErr196(e);}},250);}
  else if(k==='quiz'){let t=0;const f=()=>{try{if($('#dex').classList.contains('on')&&dexReg==='qz187')return;openQz187();if(!$('#dex').classList.contains('on')&&++t<10)setTimeout(f,200);}catch(e){fwErr196(e);}};setTimeout(f,150);}}
/* 💭 줄: 📷·🧩 부탁이면 바로 가기 버튼을 바꿔요 */
{const _r196=fwRow194;fwRow194=function(){_r196.apply(this,arguments);try{const el=document.getElementById('fw194');if(!el)return;
  if(!el._fw196){el._fw196=1;el.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('button[data-fw196]');if(!b)return;e.stopPropagation();try{sfx('tap');}catch(_){}fwGo196(b.dataset.fw196);}catch(err){fwErr196(err);}});}
  if(el.style.display==='none')return;const w=fwToday194();if(!w||w.got||w.n>=w.g||!FWG196[w.k])return;
  const b=el.querySelector('button[data-fw194="go"]');if(b){b.removeAttribute('data-fw194');b.dataset.fw196=w.k;b.textContent=FWG196[w.k];}}catch(e){fwErr196(e);}};}
/* 미션 창 길잡이 '💭 오늘의 친구 부탁' → 📷·🧩는 바로 그 놀이로 */
{const _gg196=goGo1300;goGo1300=function(go){if(go==='pets:fw'){try{const w=fwToday194();if(w&&!w.got&&w.n<w.g&&FWG196[w.k]){$('#quest').classList.remove('on');G1300.go++;fwGo196(w.k);return;}}catch(e){fwErr196(e);}}
  return _gg196.apply(this,arguments);};}
{const _gl196=goals1300;goals1300=function(){const G=_gl196.apply(this,arguments);try{const w=fwToday194(),g=G.find(x=>x.k==='fw194');if(g&&w&&!w.got&&w.n<w.g&&FWG196[w.k])g.btn=w.k==='photo'?'찍으러':'퀴즈';}catch(e){fwErr196(e);}return G;};}

/* ---- 업적 ---- */
A13('fwk5',2,'부탁 박사','친구 부탁 5가지를 모두 한 번씩 들어주기',()=>fwKDone196(),5,{c:120,s:2},'부탁 박사');

try{Object.defineProperties(window.__dbg||{},{FW196:{get:()=>FW196,configurable:true},fwKinds196:{value:fwKinds196,configurable:true},fwGo196:{value:fwGo196,configurable:true},fwKDone196:{value:fwKDone196,configurable:true},
  fwToday196:{value:()=>fwToday194(),configurable:true},fwGet196:{value:()=>fwGet194(),configurable:true},qzAnswer196:{value:i=>qzAnswer187(i),configurable:true},goals196:{value:()=>goals1300(),configurable:true},goGo196:{value:g=>goGo1300(g),configurable:true}});}catch(e){}
