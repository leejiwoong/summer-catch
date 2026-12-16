/* ================= v1.82 탐험 미션 (일일 미션 ↔ 쌍안경·밤 눈빛) =================
   - v1.78~v1.81에서 쌍안경 밤 관찰·눈빛·눈빛 따라가기를 만들었지만, 매일 하는 '일일 미션'과는 이어지지 않아서
     쌍안경을 산 뒤에는 따로 꺼내 쓸 까닭이 적었어요.
   - 쌍안경이 있으면 일일 미션 3개 중 1개가 '탐험 미션'이에요(나머지 2개는 예전과 같은 방식으로 골라요).
       🔭 쌍안경으로 친구 3~4마리 살펴보기 (🪙50)
       🌙 밤에 쌍안경으로 친구 2~3마리 살펴보기 (🪙70 ✨2)
       👀 반짝이는 눈을 따라가 친구 만나기 (🪙80 ✨3)
     쌍안경이 없으면 일일 미션은 예전과 똑같이 골라요(같은 날·같은 친구 방이면 같은 미션).
   - 미션 창에서 탐험 미션의 '진행 중' 자리에 바로가기 버튼: 낮에 밤 미션이면 '🌙 밤 되기'(밤으로 바꾸고 쌍안경을 들어요),
     그 밖에는 '🔭 쌍안경'. 밤으로 바꿨을 때 할 탐험 미션이 남아 있으면 한 번 알려 줘요.
   - 미션 갱신은 다음 날(자정)부터예요. 이미 만들어진 오늘 미션은 바꾸지 않아요.
   - 저장: 새 칸 없음. 일일 미션 목록(save.q.list)에 새 종류 이름('bino'·'nbino'·'eyeF')이 들어갈 수 있을 뿐이에요(저장 형식 v13 그대로).
     저장 파일에 이름을 모르는 미션이 들어와도 미션 창이 오류로 안 열리는 일이 없게 건너뛰는 안전망을 둠요(아래 qdef 안전망).
*/
const QX182=[
  {k:'bino',g:[3,4],t:g=>`🔭 쌍안경으로 친구 ${g}마리 살펴보기`,rw:{c:50},night:false},
  {k:'nbino',g:[2,3],t:g=>`🌙 밤에 쌍안경으로 친구 ${g}마리 살펴보기`,rw:{c:70,s:2},night:true},
  {k:'eyeF',g:[1],t:g=>`👀 반짝이는 눈을 따라가 친구 ${g}번 만나기`,rw:{c:80,s:3},night:true}];
const QX182K=new Set(QX182.map(m=>m.k));
const QB182=QD.slice();   // 예전 일일 미션 11종(이 순서 그대로 골라야 쌍안경 없는 아이는 예전과 같은 미션)
QD.push(...QX182);        // qdef(k)가 새 미션 글·보상을 찾게
const X182={pick:0,go:0,night:0,ev:{bino:0,nbino:0,eyeF:0},err:null};
const _qEnsure0182=qEnsure; // 비교용(스모크: 쌍안경 없는 아이는 예전과 같은 미션)
qEnsure=function(){const q=save.q,d=dstr(),w=wstr();
  if(q.day!==d){const rnd=seeded('q'+d+PROF.cur),pool=QB182.slice(),list=[],own=binoLv134()>0,want=own?2:3;
    while(list.length<want&&pool.length){const m=pool.splice(Math.floor(rnd()*pool.length),1)[0];if(m.k==='new'&&dexCount()>=SPECIES.length)continue;list.push({k:m.k,g:m.g[Math.floor(rnd()*m.g.length)],n:0,c:false});}
    if(own){const m=QX182[Math.floor(rnd()*QX182.length)];list.push({k:m.k,g:m.g[Math.floor(rnd()*m.g.length)],n:0,c:false});X182.pick++;}
    q.day=d;q.list=list;q.bonus=false;}
  if(q.week!==w){q.week=w;q.wl=QW.map(m=>({k:m.k,g:m.g,n:0,c:false}));}};
/* 쌍안경으로 친구를 살펴봤을 때(한 마리에 한 번): 가운데에 1.2초 맞추기(관찰 기록과 같은 기준) 또는 덤불 속 숨은 동물 찾기 */
const look182=new WeakSet();
function look182ev(c){if(!c||c.tut||look182.has(c))return false;look182.add(c);X182.ev.bino++;qev('bino',1);if(isNight){X182.ev.nbino++;qev('nbino',1);}return true;}
{const _bs182=binoSpot134;binoSpot134=function(c,d){const H=c&&c.h127,was=!!(H&&H.b134);const r=_bs182.apply(this,arguments);
  try{if(H&&!was&&H.b134)look182ev(c);}catch(e){X182.err=X182.err||String(e);}return r;};}
{const _rr182=renderer.render.bind(renderer);renderer.render=function(s,c){const r=_rr182(s,c);
  if(s===scene&&c===camera&&B134.on){try{const lk=B134.lk;if(lk&&!lk.den&&lk.c&&!lk.c.gone&&B134.lt>1.2)look182ev(lk.c);}catch(e){X182.err=X182.err||String(e);}}return r;};}
/* 눈빛을 따라가 만났을 때(같은 개체는 한 번) */
{const _ew182=eyeWin181;eyeWin181=function(c){const n0=eyeN181();const r=_ew182.apply(this,arguments);
  try{if(eyeN181()>n0){X182.ev.eyeF++;qev('eyeF',1);}}catch(e){X182.err=X182.err||String(e);}return r;};}
/* 미션 창: 탐험 미션 '진행 중' 자리에 바로가기 */
function qGoLbl182(m){const x=QX182.find(o=>o.k===m.k);if(!x)return '';return x.night&&!isNight?'🌙 밤 되기':'🔭 쌍안경';}
{const _rq182=renderQuest;renderQuest=function(){_rq182.apply(this,arguments);try{const q=save.q;if(!q.list||!binoLv134())return;
    q.list.forEach((m,i)=>{if(!QX182K.has(m.k)||m.c||m.n>=m.g)return;const b=document.querySelector(`#qBody button[data-q="d${i}"]`);if(!b)return;
      b.disabled=false;b.removeAttribute('data-q');b.dataset.q182=i;b.classList.add('go182');b.textContent=qGoLbl182(m);
      const row=b.closest('.qi');if(row)row.classList.add('qx182');});}catch(e){X182.err=X182.err||String(e);}};}
function qGo182(i){const m=save.q.list&&save.q.list[i];if(!m)return;const x=QX182.find(o=>o.k===m.k);if(!x)return;
  $('#quest').classList.remove('on');X182.go++;
  if(x.night&&!isNight){toggleNight();}
  setTimeout(()=>{try{binoOn134();}catch(e){}},60);}
$('#qBody').addEventListener('click',e=>{const b=e.target.closest('button[data-q182]');if(!b)return;e.stopPropagation();try{sfx('tap');}catch(_){ }qGo182(+b.dataset.q182);},true);
/* 밤으로 바꿨을 때 남은 탐험 미션 알려 주기(밤마다 한 번) */
function qNightLeft182(){qEnsure();return (save.q.list||[]).filter(m=>QX182K.has(m.k)&&m.k!=='bino'&&!m.c&&m.n<m.g);}
{const _tn182=toggleNight;toggleNight=function(){const r=_tn182.apply(this,arguments);
  try{if(isNight&&binoLv134()){const L=qNightLeft182();if(L.length){const m=L[0];X182.night++;X182.lastNight=qdef(m.k).t(m.g);
      setTimeout(()=>{try{toast(`🧭 오늘의 탐험 미션: ${qdef(m.k).t(m.g)} (${m.n}/${m.g})`,3);}catch(e){}},1400);}}}catch(e){X182.err=X182.err||String(e);}return r;};}
/* 안전망: 모르는 미션 이름은 미션 창에서 건너뛰어요(오류로 창이 안 열리는 일 막기) */
{const _qe182=qEnsure;qEnsure=function(){_qe182.apply(this,arguments);try{const q=save.q;if(q&&Array.isArray(q.list)&&q.list.some(m=>!m||!qdef(m.k)))q.list=q.list.filter(m=>m&&qdef(m.k));}catch(e){}};}
document.head.insertAdjacentHTML('beforeend',`<style>
body .qi button.go182{background:var(--c-info-bg,#e3effd);color:var(--c-info-ink,#11649a);min-height:48px;min-width:64px}
body .qi.qx182{box-shadow:inset 4px 0 0 #7fb2e8}
</style>`);
if(window.__dbg){Object.assign(window.__dbg,{X182,QX182,qEnsure:()=>qEnsure(),qev:(k,v)=>qev(k,v),renderQuest:()=>renderQuest(),qGo182,qNightLeft182,
  binoSpot134:(c,d)=>binoSpot134(c,d),eyeWin181:c=>eyeWin181(c),look182ev:c=>look182ev(c),
  qPick182:(own,orig)=>{const s=save,keep={day:s.q.day,list:s.q.list,bonus:s.q.bonus,week:s.q.week},o=s.gear.own.bino;try{if(own)s.gear.own.bino=1;else delete s.gear.own.bino;s.q.day='x';
      if(orig)QD.length=QB182.length;(orig?_qEnsure0182:qEnsure)();return s.q.list.map(m=>m.k+':'+m.g);}finally{if(QD.length===QB182.length)QD.push(...QX182);s.q.week=keep.week;s.q.day=keep.day;s.q.list=keep.list;s.q.bonus=keep.bonus;if(o)s.gear.own.bino=o;else delete s.gear.own.bino;}}});}
