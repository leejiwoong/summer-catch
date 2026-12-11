/* ================= v1.25 보호자 확인·온라인 안전 (ROADMAP S4, 이슈 #10, Google Play 가족 정책) =================
   - 온라인 기능(친구 방 자랑·순위·하트·선물·친구 사육장 방문, 전체 랭킹)은 다른 사람과 연결돼요.
     가족 정책은 아이가 사용자끼리 글·사진을 주고받기 전에 어른의 확인을 받고, 보호자가 그 기능을 켜고 끌 수 있고,
     안전 안내를 보여 주라고 해요. 그래서:
     1) 보호자 확인(태어난 해 + 곱셈 문제)을 통과해야 온라인 기능이 켜져요. 이 기기 전체에 한 번 적용돼요.
     2) 설정 → 아이·보호자 → '온라인 기능'에서 끄고 켤 수 있어요. 켤 때만 보호자 확인, 끌 때는 바로 꺼져요.
     3) 꺼져 있으면 인터넷으로 아무것도 보내지 않아요(친구 방·랭킹·선물 확인 멈춤). 친구 방 코드·랭킹 기록은 지우지 않고 그대로 둬요.
     4) 친구 방·랭킹·자랑 칸에 안전 안내 한 줄. 별명·자랑 제목에서 전화번호·이메일·나쁜 말은 빼고 올려요.
   - 이미 친구 방이나 랭킹을 쓰던 기기(업데이트 전 사용자)는 그대로 켜진 채로 둬요(기능이 갑자기 사라지지 않게). 새로 설치한 기기는 꺼진 채로 시작해요.
   - 기록 백업 코드(클라우드 백업)는 다른 사람과 연결되지 않아서 그대로 써요.
   - 저장 형식은 그대로(v11). 보호자 설정은 저장 기록이 아닌 기기 설정 'summer-catch-guard'에 둬요.
*/
const GUARD_KEY='summer-catch-guard';
const G1250={on:false,gf:0,t:0,fail:0,lockUntil:0,q:null,after:null,shown:0,cleaned:0};
(function(){let g=null;try{g=JSON.parse(localStorage.getItem(GUARD_KEY));}catch(e){}
  if(g&&typeof g==='object'){G1250.on=!!g.on;G1250.gf=g.gf|0;G1250.t=g.t||0;return;}
  /* 처음: 업데이트 전부터 온라인 기능을 쓰던 기기면 켜 둔 채로 */
  let used=!!ROOM;
  if(!used)for(const p of PROF.list){try{const s=p.id===PROF.cur?save:JSON.parse(localStorage.getItem(saveKeyOf(p.id)));if(s&&s.lb&&s.lb.on){used=true;break;}}catch(e){}}
  G1250.on=used;G1250.gf=used?1:0;G1250.t=Date.now();guardSave1250();})();
function guardSave1250(){try{localStorage.setItem(GUARD_KEY,JSON.stringify({on:G1250.on,gf:G1250.gf,t:G1250.t}));}catch(e){}}
const guardOn=()=>G1250.on;

/* ---- 글 안전: 전화번호·이메일·나쁜 말 빼기 ---- */
const BAD1250=['씨발','시발','씨팔','ㅅㅂ','ㅆㅂ','병신','ㅂㅅ','븅신','개새끼','개새기','지랄','ㅈㄹ','좆','존나','졸라','닥쳐','꺼져','미친놈','미친년','등신','fuck','shit','bitch','섹스'];
function safeText1250(s){let t=String(s||''),cut=false;
  const t0=t;
  t=t.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,'');                          // 이메일
  t=t.replace(/(?:\+?\d[\s.\-]?){8,}/g,'');                                 // 전화번호처럼 긴 숫자
  t=t.replace(/0\s*1\s*0[\s.\-]*\d{3,4}[\s.\-]*\d{4}/g,'');
  for(const w of BAD1250){const re=new RegExp(w.split('').map(c=>c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[\\s._-]*'),'gi');t=t.replace(re,'♡');}
  t=t.replace(/\s{2,}/g,' ').trim();cut=t!==t0.trim();
  return {t,cut};}
function cleanInput1250(sel){const el=$(sel);if(!el)return false;const r=safeText1250(el.value);if(r.cut){el.value=r.t;G1250.cleaned++;toast('전화번호·이메일·나쁜 말은 올릴 수 없어서 뺐어요',3);}return r.cut;}
/* 온라인으로 나가는 자랑 글은 한 번 더 걸러요(예전에 만든 플레이어 이름 포함) */
{const _post=Online.post.bind(Online);Online.post=function(p){p=Object.assign({},p,{title:safeText1250(p.title).t||'자랑',author:safeText1250(p.author).t||'친구'});return _post(p);};}

/* ---- 보호자 확인 창 ---- */
document.head.insertAdjacentHTML('beforeend',`<style>
#guardO{z-index:40}
#guardO .card{width:min(94vw,440px);text-align:center;max-height:calc(100% - 8px);overflow:auto}
#guardO h2{font:24px var(--f-title,'Jua'),sans-serif;color:var(--leaf2,#2f6b3a);margin:2px 0 4px}
#guardO .gIc{font-size:44px;line-height:1.1}
#guardO p{font:15px/1.5 var(--f-body,'Gowun Dodum'),sans-serif;margin:4px 0 8px;color:#3d5545}
#guardO .gq{display:flex;align-items:center;justify-content:center;gap:8px;margin:8px 0;font:17px var(--f-body,'Gowun Dodum'),sans-serif;flex-wrap:wrap}
#guardO .gq input{width:120px;min-height:48px;font:20px var(--f-body,'Gowun Dodum'),sans-serif;text-align:center;border:2px solid #d6e6cc;border-radius:14px;box-sizing:border-box;user-select:text;-webkit-user-select:text}
#guardO .gerr{color:#c0392b;min-height:1.4em;font:14px var(--f-body,'Gowun Dodum'),sans-serif;margin:2px 0}
#guardO .gBtns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:6px}
#guardO .gBtns button{flex:1 1 140px;min-height:48px;font:17px var(--f-title,'Jua'),sans-serif;border-radius:var(--r-lg,14px);padding:10px 12px;background:#eef3ea;color:#3a5244}#guardO .gBtns button.go{background:var(--leaf);color:#fff}
#guardO .card{position:relative}#guardO .gh{position:absolute;top:10px;right:10px}
.safe1250{font:13px/1.45 var(--f-body,'Gowun Dodum'),sans-serif;color:#4c6b55;background:#f1f8ea;border-radius:12px;padding:6px 10px;margin:6px 0}
.room.lock1250{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.room.lock1250 button,.lbjoin #bGuardLb{min-height:48px}
#bGuardFeed{background:var(--c-blue)!important;color:#fff}
#sg118 .seg#on1250 button{min-width:64px}
@media (orientation:landscape) and (max-height:560px){#guardO .card{width:min(94vw,640px)}#guardO .gIc{display:none}#guardO h2{font-size:21px;margin:0 0 2px}#guardO p{font-size:14px;margin:2px 0 4px}#guardO .gqs{display:flex;justify-content:center;gap:14px;flex-wrap:wrap}#guardO .gq{margin:4px 0}#guardO .safe1250{margin:4px 0}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="guardO" role="dialog" aria-label="보호자 확인"><div class="card">
<div class="gh"><button class="x" id="bGuardX" aria-label="닫기">✕</button></div>
<div class="gIc">🔒</div><h2>보호자 확인</h2>
<p>친구 방·전체 순위·하트와 선물은 인터넷으로 다른 사람과 연결돼요.<br>보호자가 확인한 뒤에 켤 수 있어요.</p>
<div class="gqs"><div class="gq"><label for="gYear">보호자 태어난 해</label><input id="gYear" inputmode="numeric" maxlength="4" placeholder="예: 1985" autocomplete="off"></div>
<div class="gq"><label for="gAns" id="gQ"></label><input id="gAns" inputmode="numeric" maxlength="4" autocomplete="off"></div></div>
<div class="gerr" id="gErr" aria-live="polite"></div>
<div class="safe1250">🛡️ 켜면: 친구 방 코드를 아는 친구와 사육장 자랑·하트·선물을 주고받고, 전체 순위에 별명이 올라가요. 진짜 이름·학교·사는 곳·전화번호는 적지 않도록 아이와 함께 약속해 주세요. 설정 → 아이·보호자에서 언제든 끌 수 있어요.</div>
<div class="gBtns"><button class="go" id="bGuardOk">확인하고 켜기</button><button id="bGuardNo">나중에</button></div></div></div>`);
function guardNewQ1250(){const a=12+((Math.random()*8)|0),b=6+((Math.random()*4)|0);G1250.q={a,b,ans:a*b};$('#gQ').textContent=`${a} × ${b} =`;$('#gAns').value='';}
function guardOpen1250(after){if(G1250.on){after&&after();return;}
  G1250.after=after||null;guardNewQ1250();$('#gYear').value='';$('#gErr').textContent=G1250.lockUntil>Date.now()?'잠시 뒤에 다시 해 주세요':'';
  $('#guardO').classList.add('on');G1250.shown++;try{resetInput&&resetInput();}catch(e){}try{sfx&&sfx('tap');}catch(e){}}
function guardClose1250(){$('#guardO').classList.remove('on');G1250.after=null;}
function guardSet1250(on){G1250.on=!!on;G1250.t=Date.now();guardSave1250();
  if(!on){feedMode='local';}
  try{uxUI118();}catch(e){}guardUI1250();
  if($('#feed').classList.contains('on'))renderFeed();if($('#lbO').classList.contains('on'))renderLb();}
$('#bGuardX').onclick=guardClose1250;$('#bGuardNo').onclick=guardClose1250;
$('#bGuardOk').onclick=()=>{
  if(G1250.lockUntil>Date.now()){$('#gErr').textContent='잠시 뒤에 다시 해 주세요';return;}
  const y=parseInt(($('#gYear').value||'').replace(/\D/g,''),10),now=new Date().getFullYear(),ans=parseInt(($('#gAns').value||'').replace(/\D/g,''),10);
  const adult=y>=1900&&now-y>=19&&now-y<=110;
  if(!adult||ans!==G1250.q.ans){G1250.fail++;
    if(G1250.fail>=3){G1250.fail=0;G1250.lockUntil=Date.now()+60e3;$('#gErr').textContent='세 번 틀렸어요. 1분 뒤에 다시 해 주세요';}
    else $('#gErr').textContent=!adult?'보호자의 태어난 해를 4자리로 적어 주세요':'계산이 맞지 않아요. 새 문제로 다시 해 주세요';
    guardNewQ1250();try{sfx&&sfx('tap');}catch(e){}return;}
  G1250.fail=0;const after=G1250.after;guardClose1250();guardSet1250(true);
  toast('온라인 기능을 켰어요. 설정 → 아이·보호자에서 언제든 끌 수 있어요',3.4);try{sfx&&sfx('rare');}catch(e){}
  if(after)after();};
['#gYear','#gAns'].forEach(s=>$(s).addEventListener('keydown',e=>{if(e.key==='Enter')$('#bGuardOk').click();}));

/* ---- 꺼져 있으면 인터넷으로 보내지 않기 ---- */
Object.defineProperty(FeedStore,'online',{configurable:true,get(){return guardOn()&&feedMode==='room'&&!!ROOM;}});
{const _lbs=lbSync;lbSync=async function(){if(!guardOn())return false;return _lbs();};}
{const _gc=giftCheck;giftCheck=async function(){if(!guardOn())return;return _gc();};}
const SAFE_LINE1250='🛡️ 진짜 이름·학교·사는 곳·전화번호는 적지 않아요. 이상한 글을 보면 어른에게 알려요.';
{const _rb=roomBarHTML;roomBarHTML=function(){
  if(!guardOn())return `<div class="room lock1250"><span>🔒 친구 방·하트·선물은 보호자 확인 뒤에 켤 수 있어요${ROOM?` (방 코드 ${ROOM} 기억해 둠)`:''}</span><button id="bGuardFeed">보호자 확인</button></div>`;
  return _rb()+`<div class="safe1250">${SAFE_LINE1250}</div>`;};}
{const _rl=renderLb;renderLb=async function(){
  if(!guardOn()){$('#lbBody').innerHTML=`<div class="lbjoin"><b>🔒 전체 순위는 보호자 확인 뒤에 볼 수 있어요</b><p>전 세계 친구들과 별명·칭호·도감 수·행운 점수를 겨뤄요. 인터넷으로 다른 사람과 연결되는 기능이라 보호자가 먼저 확인해요.${save.lb&&save.lb.on?' 참여 기록은 그대로 있어요.':''}</p><button class="big b-or" id="bGuardLb">보호자 확인</button></div>`;return;}
  await _rl();const j=$('#lbBody .lbjoin');if(j&&!j.querySelector('.safe1250'))j.querySelector('p')?.insertAdjacentHTML('afterend',`<div class="safe1250">${SAFE_LINE1250}</div>`);};}
/* 꺼져 있을 때 누르면 보호자 확인부터, 올리기 전 글 거르기 (다른 처리보다 먼저 실행) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(b.id==='bGuardFeed'||b.id==='bGuardLb'){e.stopImmediatePropagation();guardOpen1250(()=>{if(ROOM)feedMode='room';});return;}
  if(!guardOn()&&['bRoomNew','bRoomIn','bLbJoin','bZH','bZG'].includes(b.id)){e.stopImmediatePropagation();e.preventDefault();guardOpen1250();return;}
  if(b.id==='bLbJoin')cleanInput1250('#lbName');
  if(b.id==='bPost'&&FeedStore.online)cleanInput1250('#postTitle');},true);

/* ---- 자랑하기 칸: 친구 방에 올릴 때 안내 한 줄 ---- */
function guardUI1250(){const d=$('#deco .dpost');if(!d)return;let s=d.parentElement.querySelector('.safe1250.dp');
  const show=guardOn()&&!!ROOM&&feedMode==='room';
  if(show&&!s){d.insertAdjacentHTML('beforebegin',`<div class="safe1250 dp">${SAFE_LINE1250}</div>`);}
  else if(!show&&s)s.remove();}
{const _rf=renderFeed;renderFeed=async function(){const r=await _rf.apply(this,arguments);guardUI1250();return r;};}
{const _ou=typeof openDeco==='function'?openDeco:null;if(_ou){openDeco=function(){const r=_ou.apply(this,arguments);guardUI1250();return r;};}}

/* ---- 설정 → 아이·보호자: 온라인 기능 켜기·끄기 ---- */
(function(){const sg=$('#sg118');if(!sg)return;const p=$('#play118');
  const html=`<div class="srow"><span>온라인 기능<br><small style="font-size:12px;color:#56705e">친구 방·전체 순위·선물</small></span><div class="seg" id="on1250"><button data-v="0">끔</button><button data-v="1">켬</button></div></div>
<p class="sn118" id="on1250n" style="font:13px/1.4 'Gowun Dodum',sans-serif;color:#56705e;margin:2px 2px 4px"></p>`;
  if(p)p.insertAdjacentHTML('beforebegin',html);else sg.insertAdjacentHTML('beforeend',html);
  $('#on1250').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(+b.dataset.v===1){if(!guardOn())guardOpen1250();return;}
    if(guardOn()){guardSet1250(false);toast('온라인 기능을 껐어요. 친구 방 코드와 기록은 그대로 있어요',3.2);try{sfx&&sfx('tap');}catch(e){}}});})();
{const _ux=uxUI118;uxUI118=function(){_ux();const s=$('#on1250');if(!s)return;
  s.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.v===(guardOn()?1:0)));
  const n=$('#on1250n');if(n)n.textContent=guardOn()?'켜져 있어요. 친구 방 코드를 아는 친구와 자랑·하트·선물을 주고받고, 전체 순위에 별명이 올라가요.':'꺼져 있어요. 인터넷으로 다른 사람과 연결되지 않아요. 켤 때 보호자 확인을 해요.';};}
try{uxUI118();}catch(e){}

if(window.__dbg)Object.assign(window.__dbg,{G1250,guardOn,guardSet1250,guardOpen1250,safeText1250,feedOnline:()=>FeedStore.online});

/* ---- 개인정보 처리방침(앱 안): 보호자 확인 반영 ---- */
INFO14.privacy=INFO14.privacy
  .replace(/시행일: 2026년 12월 9일/,'시행일: 2026년 12월 12일')
  .replace(/<h4>7\. 어린이 이용자<\/h4><p>[^<]*<\/p>/,'<h4>7. 어린이 이용자</h4><p>어린이도 즐길 수 있게 만들었어요. 친구 방·전체 랭킹·하트·선물 같은 온라인 기능은 처음에 꺼져 있고, 보호자 확인(보호자 태어난 해와 계산 문제)을 거쳐야 켜져요. 보호자는 설정 → 아이·보호자 → 온라인 기능에서 언제든 끌 수 있고, 끄면 이 기능들은 서버로 아무것도 보내지 않아요. 별명과 자랑 제목에 적은 전화번호·이메일·나쁜 말은 올리기 전에 빼요. 보호자는 위 방법으로 언제든 정보를 지울 수 있어요.</p>');
