/* ================= v1.87 도감 퀴즈 (🧩 오늘의 퀴즈) =================
   - 도감은 모으기만 하고 다시 들여다볼 이유가 적었어요. 도감에 '🧩 퀴즈' 탭을 더해, 내가 잡은 친구로 하루 5문제를 풀어요.
   - 문제 3가지: 🖼️ 그림 보고 이름 맞히기 · 📖 이야기(도감 설명) 듣고 친구 맞히기 · 🗺️ 어디 사는 친구일까?
     보기는 모두 내가 이미 잡은 친구·지역 이름이라, 아직 못 만난 친구 이름이 미리 보이지 않아요.
   - 보상: 오늘의 퀴즈 맞히면 🪙10, 5문제 중 4개 이상 맞히면 🪙30 ✨1 더. 다 푼 뒤에는 보상 없는 연습 문제.
     틀려도 정답과 도감 설명을 보여 줘서 배우고 넘어가요(압박 없는 문구).
   - 친구를 서로 다른 이름 3종 이상 잡아야 열려요. 다음 목표 길잡이에 '🧩 오늘의 퀴즈', 업적 2개(퀴즈 새싹 10·퀴즈 박사 50).
   - 저장: save.trk.qz {day,n,c,bonus,ok,all} 키 하나만 더해요(형식 v13 그대로, 기존 기록은 건드리지 않음).
*/
const QZ187={max:5,need:4,rw:10,bonusC:30,bonusS:1,cur:null,prac:false,recent:[],shown:0,ans:0,okN:0,err:null};
function qzSave187(){if(!save.trk||typeof save.trk!=='object')save.trk={};let q=save.trk.qz;
  if(!q||typeof q!=='object')q=save.trk.qz={day:'',n:0,c:0,bonus:0,ok:0,all:0};
  for(const k of ['n','c','bonus','ok','all'])if(typeof q[k]!=='number'||!isFinite(q[k]))q[k]=0;
  const d=dstr();if(q.day!==d){q.day=d;q.n=0;q.c=0;q.bonus=0;}return q;}
function qzPeek187(){const q=save.trk&&save.trk.qz;if(!q||typeof q!=='object'||q.day!==dstr())return{n:0,c:0,bonus:0,ok:q&&+q.ok||0};return q;}
function qzOkN187(){try{const q=save.trk&&save.trk.qz;return q&&typeof q.ok==='number'?q.ok:0;}catch(e){return 0;}}
/* 문제에 쓸 친구: 잡은 친구 중 이름이 서로 다른 것 */
function qzPool187(){const seen=new Set(),a=[];for(const s of SPECIES){if(!save.dex[s.id]||!s.name||seen.has(s.name))continue;seen.add(s.name);a.push(s);}return a;}
function qzOpen187ok(){return qzPool187().length>=3;}
function qzJ187(w,a,b){const c=String(w||'').trim().slice(-1).charCodeAt(0);return (c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?a:b;}
function qzRegN187(id){const r=REGIONS[id];return r?r.name:null;}
function qzShuf187(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function qzMask187(sp){let f=String(sp.fact||'');const nm=sp.name;if(nm)f=f.split(nm).join('○○');
  /* '황금 고추잠자리' 같은 희귀 이름도 가려요 */
  if(sp.rare&&sp.rare.name)f=f.split(sp.rare.name).join('○○');return f;}
function qzNew187(){const pool=qzPool187();if(pool.length<3)return null;
  let cand=pool.filter(s=>!QZ187.recent.includes(s.id));if(!cand.length){QZ187.recent=[];cand=pool;}
  const sp=cand[Math.floor(Math.random()*cand.length)];QZ187.recent.push(sp.id);if(QZ187.recent.length>Math.min(12,pool.length-1))QZ187.recent.shift();
  const kinds=['pic'];if(String(sp.fact||'').length>=12)kinds.push('fact');
  if(qzRegN187(sp.reg)&&Object.keys(REGIONS).length>=3)kinds.push('where');
  const k=kinds[Math.floor(Math.random()*kinds.length)];
  let opts;
  if(k==='where'){const others=qzShuf187(Object.keys(REGIONS).filter(r=>r!==sp.reg&&qzRegN187(r)&&qzRegN187(r)!==qzRegN187(sp.reg)));
    opts=qzShuf187([sp.reg,...others.slice(0,2)]).map(r=>({v:r,t:qzRegN187(r)}));}
  else{const same=qzShuf187(pool.filter(s=>s.id!==sp.id&&s.name!==sp.name&&s.grp===sp.grp)),rest=qzShuf187(pool.filter(s=>s.id!==sp.id&&s.name!==sp.name&&s.grp!==sp.grp));
    const wr=[...same,...rest].slice(0,2);opts=qzShuf187([sp,...wr]).map(s=>({v:s.id,t:s.name,sp:s}));}
  QZ187.cur={k,id:sp.id,ans:k==='where'?sp.reg:sp.id,opts,pick:null,prac:QZ187.prac,t:Date.now()};QZ187.shown++;return QZ187.cur;}
function qzAnswer187(i){const c=QZ187.cur;if(!c||c.pick!=null)return null;const o=c.opts[i];if(!o)return null;
  c.pick=i;c.ok=o.v===c.ans;QZ187.ans++;if(c.ok)QZ187.okN++;
  const q=qzSave187();c.gain=null;
  if(!c.prac&&q.n<QZ187.max){q.n++;q.all++;if(c.ok){q.c++;q.ok++;addCur(QZ187.rw,0);c.gain={c:QZ187.rw};}
    if(q.n>=QZ187.max&&q.c>=QZ187.need&&!q.bonus){q.bonus=1;addCur(QZ187.bonusC,QZ187.bonusS);c.bonus=1;toast(`🧩 오늘의 퀴즈 ${q.c}/${QZ187.max}개 정답! 🪙${QZ187.bonusC} ✨${QZ187.bonusS} 더 받았어요`,2.6);}
    persist();try{achCheck();}catch(e){}try{achSoon();}catch(e){}}
  try{sfx(c.ok?'ok':'miss');}catch(e){}
  return c;}

/* ---- 도감 '🧩 퀴즈' 탭 ---- */
function qzTab187(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="qz187"]'))return;const q=qzPeek187();
  tb.insertAdjacentHTML('beforeend',`<button data-r="qz187" class="qzT${dexReg==='qz187'?' on':''}">🧩 퀴즈<small>${q.n}/${QZ187.max}</small></button>`);}
{const _rd187=renderDex;renderDex=function(){document.body.classList.toggle('qz187on',dexReg==='qz187');if(dexReg==='qz187'){renderQz187(_rd187);return;}_rd187.apply(this,arguments);try{qzTab187();}catch(e){QZ187.err=QZ187.err||String(e&&e.stack||e);}};}
const QZK187={pic:['🖼️ 그림 퀴즈','이 친구 이름은 무엇일까요?'],fact:['📖 이야기 퀴즈','도감 이야기 속 ○○는 누구일까요?'],where:['🗺️ 어디 살까?','이 친구는 어디에서 만날 수 있을까요?']};
function renderQz187(base){try{
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;document.body.classList.add('qz187on');document.body.classList.remove('ph184on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));qzTab187();const tb=$('#dTabs').querySelector('[data-r="qz187"]');if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const q=qzPeek187(),pool=qzPool187(),done=q.n>=QZ187.max;
  let h=`<div class="qzIntro">🧩 오늘의 퀴즈 ${q.n}/${QZ187.max}문제 · 정답 ${q.c}개<small>내가 잡은 친구로 문제가 나와요. 맞히면 🪙${QZ187.rw}, ${QZ187.max}문제 중 ${QZ187.need}개 이상 맞히면 🪙${QZ187.bonusC} ✨${QZ187.bonusS} 더! 틀려도 괜찮아요, 정답과 도감 이야기를 알려 줘요.</small></div>`;
  h+=`<div class="qzDots" aria-label="오늘 푼 문제">${Array.from({length:QZ187.max},(_,i)=>`<i class="${i<q.n?'on':''}"></i>`).join('')}<span>${q.bonus?'✨ 오늘 보너스 받음':'모은 정답 '+q.ok+'개'}</span></div>`;
  if(pool.length<3){h+=`<div class="dempty">친구를 3종 이상 잡으면 퀴즈가 열려요 (지금 ${pool.length}/3종)</div>`;QZ187.cur=null;}
  else{let c=QZ187.cur;
    if(!c&&(!done||QZ187.prac))c=qzNew187();
    if(!c){h+=`<div class="qzDone"><b>🎉 오늘의 퀴즈를 다 풀었어요!</b><p>${q.c}/${QZ187.max}개 맞혔어요. 내일 새 문제가 나와요. 연습 문제는 보상 없이 더 풀 수 있어요.</p><button data-qz187p="1">🔁 연습 문제 풀기</button></div>`;}
    else h+=qzCard187(c);}
  $('#dGrid').innerHTML=h;
  const st=$('#dStat');if(st)st.textContent=`🧩 오늘 ${q.n}/${QZ187.max}문제 · 모은 정답 ${q.ok}개`;
  }catch(e){QZ187.err=QZ187.err||String(e&&e.stack||e);}}
function qzCard187(c){const sp=SPI[c.id];if(!sp)return '';const K=QZK187[c.k],ans=c.pick!=null;
  let h=`<div class="qz187${ans?(c.ok?' ok':' no'):''}" data-k="${c.k}"><div class="qzQ"><span>${K[0]}${c.prac?' · 연습':''}</span><b>${K[1]}</b></div>`;
  if(c.k==='fact')h+=`<p class="qzFact">“${qzMask187(sp).replace(/[<>&]/g,'')}”</p>`;
  else h+=`<div class="qzPic">${artImg(sp,false)}${c.k==='where'?`<b>${sp.name}</b>`:''}</div>`;
  h+=`<div class="qzO${c.k==='fact'?' pics':''}">`;
  c.opts.forEach((o,i)=>{const cls=ans?(o.v===c.ans?' right':(i===c.pick?' wrong':' dim')):'';
    h+=`<button data-qz187="${i}" class="qzB${cls}"${ans?' aria-disabled="true"':''}>${c.k==='fact'&&o.sp?`<span class="qi">${artImg(o.sp,false)}</span>`:''}<span class="qt">${o.t}</span>${ans&&o.v===c.ans?'<em>⭕</em>':ans&&i===c.pick?'<em>❌</em>':''}</button>`;});
  h+='</div>';
  if(ans){const q=qzPeek187(),last=!c.prac&&q.n>=QZ187.max;
    h+=`<div class="qzR"><b>${c.ok?'⭕ 맞았어요!'+(c.gain?` 🪙${c.gain.c}`:''):(w=>`아쉬워요! 정답은 '${w}'${qzJ187(w,'이에요','예요')}`)(c.k==='where'?qzRegN187(c.ans):sp.name)}</b>`;
    if(c.k!=='fact'&&sp.fact)h+=`<p>📖 ${sp.name}: ${String(sp.fact).replace(/[<>&]/g,'')}</p>`;else if(c.k==='fact')h+=`<p>📖 ○○는 ${sp.name}${qzJ187(sp.name,'이었어요','였어요')}${qzRegN187(sp.reg)?` · ${qzRegN187(sp.reg)}`:''}</p>`;
    if(c.bonus)h+=`<p class="qzBon">🎉 오늘 ${QZ187.need}개 이상 맞혀서 🪙${QZ187.bonusC} ✨${QZ187.bonusS} 더 받았어요!</p>`;
    h+=`<button data-qz187n="1">${last?'🎉 오늘의 퀴즈 끝':'다음 문제 ▶'}</button></div>`;}
  return h+'</div>';}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='qz187')return;const t=e.target;
  const b=t.closest('button[data-qz187]');if(b){e.stopPropagation();const c=qzAnswer187(+b.dataset.qz187);if(c){renderDex();qzScroll187('.qzR','nearest');}return;}
  const n=t.closest('button[data-qz187n]');if(n){e.stopPropagation();try{sfx('tap');}catch(_){ }const q=qzPeek187();
    if(!QZ187.prac&&q.n>=QZ187.max)QZ187.cur=null;else QZ187.cur=QZ187.prac||q.n<QZ187.max?qzNew187():null;renderDex();qzScroll187('.qz187,.qzDone','start');return;}
  const p=t.closest('button[data-qz187p]');if(p){e.stopPropagation();try{sfx('tap');}catch(_){ }QZ187.prac=true;QZ187.cur=qzNew187();renderDex();qzScroll187('.qz187','start');}});
/* 답을 고르면 결과 줄이, 다음 문제면 문제 카드가 화면에 들어오게 (폰 가로는 창 전체가 스크롤돼요) */
function qzScroll187(sel,bl){try{const e=document.querySelector('#dGrid '+sel.split(',').join(',#dGrid '));if(e&&e.scrollIntoView)e.scrollIntoView({block:bl,inline:'nearest'});}catch(_){ }}
/* 오늘 문제를 다 풀기 전에는 연습이 아니에요 (날짜가 바뀌면 다시 오늘의 퀴즈) */
{const _od187=openDex;openDex=function(){try{const q=qzPeek187();if(q.n<QZ187.max&&QZ187.prac){QZ187.prac=false;if(QZ187.cur&&QZ187.cur.prac)QZ187.cur=null;}}catch(e){}return _od187.apply(this,arguments);};}
function openQz187(){try{bagP.classList.remove('open');}catch(e){}dexReg='qz187';openDex();try{tabShow1350();}catch(e){}}

/* ---- 업적 2개 ---- */
A13('quiz10',0,'퀴즈 새싹','오늘의 퀴즈 정답 10개 모으기',()=>qzOkN187(),10,{c:100,s:2});
A13('quiz50',0,'퀴즈 박사','오늘의 퀴즈 정답 50개 모으기',()=>qzOkN187(),50,{c:500,s:10},'퀴즈 박사');

/* ---- 다음 목표 길잡이 ---- */
{const _g1870=goals1300;goals1300=function(){const G=_g1870.apply(this,arguments);try{if(qzOpen187ok()){const q=qzPeek187();
  if(q.n<QZ187.max){G.push({k:'quiz',t:'🧩 오늘의 퀴즈',sub:`도감 친구 퀴즈 · ${q.n}/${QZ187.max}문제`,r:q.n/QZ187.max,rw:`🪙${QZ187.rw}씩 · ${QZ187.need}개 맞히면 ✨${QZ187.bonusS}`,btn:'도감',go:'dex:qz187'});G1300.last=G;}}}catch(e){QZ187.err=QZ187.err||String(e);}return G;};
 const _gg1870=goGo1300;goGo1300=function(go){if(go==='dex:qz187'){$('#quest').classList.remove('on');G1300.go++;openQz187();return;}return _gg1870(go);};}

document.head.insertAdjacentHTML('beforeend',`<style>
#dTabs button.qzT{background:linear-gradient(135deg,#7a4a9a,#b07ad0);color:#fff}#dTabs button.qzT.on{outline:3px solid #e6cfff}
body .qzIntro{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#5a2f7a,#9a62c0)!important;grid-column:1/-1}
body .qzIntro small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.92!important;margin-top:4px!important}
@media (max-height:500px){
body .qzIntro{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .qzIntro::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-qzIntro) .qzIntro small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body.ibo-qzIntro .qzIntro::after{content:'▴'}
}
.qzDots{display:flex;align-items:center;gap:6px;margin:0 2px 8px;font:13px 'Gowun Dodum',sans-serif;color:#5a4a70}
.qzDots i{width:14px;height:14px;border-radius:50%;background:#e4dcef;box-shadow:inset 0 1px 0 #0001}.qzDots i.on{background:#9a62c0}
.qzDots span{margin-left:6px}
.qz187{background:#fff;border-radius:var(--r-md,14px);box-shadow:0 2px 0 #e2d8ee,0 3px 8px #0001;padding:12px;color:#2a2440}
.qzQ span{display:inline-block;padding:2px 10px;border-radius:99px;background:#f1e8fa;color:#6a3a8a;font:13px 'Jua',sans-serif}
.qzQ b{display:block;margin-top:6px;font:18px/1.35 'Jua',sans-serif}
.qzPic{display:flex;flex-direction:column;align-items:center;gap:4px;margin:8px 0}
.qzPic img{display:block;height:150px;max-width:100%;object-fit:contain;filter:drop-shadow(0 3px 4px #0002)}
.qzPic b{font:17px 'Jua',sans-serif;color:#3a2a5a}
.qzFact{margin:10px 0;padding:10px 12px;border-radius:var(--r-sm,12px);background:#f7f2fc;font:15px/1.55 'Gowun Dodum',sans-serif;color:#3a3050}
.qzO{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:6px}
.qzO .qzB{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;border:0;border-radius:var(--r-sm,12px);background:#efe6f8;box-shadow:0 3px 0 #c9b4e0;color:#2a2440;font:17px/1.25 'Jua',sans-serif;padding:6px 10px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.qzO .qzB:active{translate:0 2px;box-shadow:0 1px 0 #c9b4e0}
.qzO.pics .qzB{flex-direction:column;gap:2px;min-height:96px}
.qzO .qzB .qi img{display:block;height:58px;max-width:100%;object-fit:contain}
.qzO .qzB em{position:absolute;right:8px;top:6px;font-style:normal;font-size:16px}
.qzO .qzB.right{background:#dff3df;box-shadow:0 3px 0 #9fd09f}.qzO .qzB.wrong{background:#fbe1dd;box-shadow:0 3px 0 #e8aaa0}.qzO .qzB.dim{opacity:.55}
.qzO .qzB[aria-disabled]{cursor:default}
.qzR{margin-top:10px;padding:10px 12px;border-radius:var(--r-sm,12px);background:#f5f0fb;font:15px/1.5 'Gowun Dodum',sans-serif}
.qz187.ok .qzR{background:#ecf8ec}.qzR>b{display:block;font:17px 'Jua',sans-serif}.qzR p{margin:4px 0 0}.qzR .qzBon{color:#7a3aa0;font-family:'Jua',sans-serif}
.qzR button,.qzDone button{display:block;width:100%;margin-top:8px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#7a4a9a;color:#fff;font:16px 'Jua',sans-serif;cursor:pointer}
.qzDone{background:#fff;border-radius:var(--r-md,14px);box-shadow:0 2px 0 #e2d8ee;padding:14px;text-align:center;color:#2a2440}.qzDone b{font:19px 'Jua',sans-serif}.qzDone p{font:15px/1.5 'Gowun Dodum',sans-serif;margin:6px 0 0}
@media (max-width:500px){.qzO{grid-template-columns:repeat(3,minmax(0,1fr))}.qzO .qzB{font-size:15px;padding:6px 4px;word-break:keep-all}}
@media (max-height:500px){.qz187,.qzDone{scroll-margin-top:var(--qzTop187,104px)}.qzPic img{height:104px}.qzO.pics .qzB{min-height:84px}.qzO .qzB .qi img{height:46px}}
body.qz187on .dfl,body.qz187on .fl120,body.qz187on .sl126{display:none!important}
</style>`);
if(typeof IB1720!=='undefined'&&IB1720.box&&!('qzIntro' in IB1720.box))IB1720.box.qzIntro=null;  /* 감사(dsAudit1720)가 이 상자도 살펴요 */
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.qzIntro'))return;document.body.classList.toggle('ibo-qzIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);

if(window.__dbg){Object.assign(window.__dbg,{QZ187,qzSave187,qzPool187,qzNew187,qzAnswer187,openQz187,qzMask187});}
