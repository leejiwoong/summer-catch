/* ================= v1.89 지역 퀴즈 도장 (🗺️ 지역 퀴즈) =================
   - 도감 퀴즈는 모든 지역 친구가 섞여 나와요. 한 지역 친구만으로 3문제를 푸는 '지역 퀴즈'를 더해,
     세 문제를 다 맞히면 그 지역 🏅 도장을 받아요(처음 한 번 🪙20 ✨1). 여행한 지역을 다시 떠올리는 수집 놀이예요.
   - 그 지역에서 이름이 다른 친구를 3종 이상 잡아야 열려요. 문제는 🖼️ 그림 퀴즈·📖 이야기 퀴즈(어디 살까는 빼요),
     보기도 그 지역 친구라 조금 더 어려워요. 오늘의 퀴즈 횟수·보상과는 따로이고 언제든 다시 도전할 수 있어요.
   - 틀린 친구는 v1.88 '다시 볼 친구'에 그대로 들어가요(복습과 이어져요).
   - 퀴즈 탭 아래 '🗺️ 지역 퀴즈 도장 n/m' 줄, 길잡이 '🗺️ 지역 퀴즈 도장', 업적 '지역 퀴즈 박사'(도장 5개).
   - 저장: save.trk.qz.st {지역 id:1} 한 칸만 더해요(형식 v13 그대로, 도장을 받을 때만 만들어요).
*/
const QZ189={n:3,rw:20,rwS:1,reg:null,k:0,c:0,recent:[],last:null,err:null};
function qzRegPool189(rid){const seen=new Set(),a=[];for(const s of SPECIES){if(s.reg!==rid||!save.dex[s.id]||!s.name||seen.has(s.name))continue;seen.add(s.name);a.push(s);}return a;}
function qzSt189(){try{const q=save.trk&&save.trk.qz;return q&&q.st&&typeof q.st==='object'?q.st:{};}catch(e){return{};}}
function qzStN189(){return Object.keys(qzSt189()).filter(r=>REGIONS[r]).length;}
/* 열린 지역(친구 3종+)과 도장 */
function qzRegs189(){const out=[];for(const r of Object.keys(REGIONS)){const n=qzRegPool189(r).length;if(n>=3)out.push({r,name:REGIONS[r].name,n,st:!!qzSt189()[r]});}return out;}
function qzNew189(){const rid=QZ189.reg,pool=qzRegPool189(rid);if(pool.length<3)return null;
  let cand=pool.filter(s=>!QZ189.recent.includes(s.id));if(!cand.length){QZ189.recent=[];cand=pool;}
  /* v1.88 다시 볼 친구 중 이 지역 친구가 있으면 가끔 먼저 */
  let sp=null;try{const miss=qzMiss188().filter(id=>cand.some(s=>s.id===id));if(miss.length&&Math.random()<0.4)sp=SPI[miss[0]];}catch(e){}
  if(!sp)sp=cand[Math.floor(Math.random()*cand.length)];
  QZ189.recent.push(sp.id);if(QZ189.recent.length>Math.min(QZ189.n,pool.length-1))QZ189.recent.shift();
  const kinds=['pic'];if(String(sp.fact||'').length>=12)kinds.push('fact');
  const k=kinds[Math.floor(Math.random()*kinds.length)];
  const same=qzShuf187(pool.filter(s=>s.id!==sp.id&&s.name!==sp.name&&s.grp===sp.grp)),rest=qzShuf187(pool.filter(s=>s.id!==sp.id&&s.name!==sp.name&&s.grp!==sp.grp));
  const opts=qzShuf187([sp,...[...same,...rest].slice(0,2)]).map(s=>({v:s.id,t:s.name,sp:s}));
  let rev=0;try{rev=qzMiss188().includes(sp.id)?1:0;}catch(e){}
  QZ187.cur={k,id:sp.id,ans:sp.id,opts,pick:null,prac:true,reg189:rid,rev,t:Date.now()};QZ187.shown++;return QZ187.cur;}
function qzStart189(rid){if(!REGIONS[rid]||qzRegPool189(rid).length<3)return false;QZ189.reg=rid;QZ189.k=0;QZ189.c=0;QZ189.recent=[];QZ189.last=null;
  QZ187.prac=true;try{QZ188.revOnly=false;QZ188.fact=null;}catch(e){}QZ187.cur=qzNew189();return true;}
function qzStop189(){QZ189.reg=null;QZ189.last=null;QZ187.cur=null;QZ187.prac=false;}
/* 지역 퀴즈 중엔 다음 문제도 그 지역에서, 세 문제가 끝나면 결과 화면 */
{const _n189=qzNew187;qzNew187=function(){if(QZ189.reg){try{return QZ189.k>=QZ189.n?null:qzNew189();}catch(e){QZ189.err=QZ189.err||String(e&&e.stack||e);return null;}}return _n189.apply(this,arguments);};}
{const _a189=qzAnswer187;qzAnswer187=function(i){const c=_a189.apply(this,arguments);if(!c||!c.reg189||!QZ189.reg)return c;try{
  QZ189.k++;if(c.ok)QZ189.c++;
  if(QZ189.k>=QZ189.n){const rid=QZ189.reg,all=QZ189.c>=QZ189.n,had=!!qzSt189()[rid];QZ189.last={rid,c:QZ189.c,all,first:false};
    if(all&&!had){const q=qzSave187();if(!q.st||typeof q.st!=='object')q.st={};q.st[rid]=1;addCur(QZ189.rw,QZ189.rwS);QZ189.last.first=true;c.st189=1;
      persist();toast(`🏅 ${REGIONS[rid].name} 지역 퀴즈 도장! 🪙${QZ189.rw} ✨${QZ189.rwS}`,2.6);try{achCheck();}catch(e){}try{achSoon();}catch(e){}}}
  }catch(e){QZ189.err=QZ189.err||String(e&&e.stack||e);}return c;};}
/* 문제 카드: 지역 이름과 몇 번째 문제인지, 마지막 문제면 '결과 보기' */
{const _c189=qzCard187;qzCard187=function(c){let h=_c189.apply(this,arguments);try{if(!c||!c.reg189)return h;
  const nm=REGIONS[c.reg189]?REGIONS[c.reg189].name:'';const no=c.pick!=null?QZ189.k:QZ189.k+1;
  h=h.replace(/(<div class="qzQ"><span>)([^<]*?)( · 연습)?(<\/span>)/,(m,a,b,_p,d)=>`${a}${b} · 🗺️ ${nm} ${no}/${QZ189.n}${d}`);
  if(c.pick!=null&&QZ189.k>=QZ189.n)h=h.replace(/(<button data-qz187n="1">)[^<]*(<\/button>)/,'$1🏅 결과 보기$2');
  }catch(e){QZ189.err=QZ189.err||String(e&&e.stack||e);}return h;};}
function qzRegBox189(){const rs=qzRegs189(),st=rs.filter(x=>x.st).length,tot=Object.keys(REGIONS).length;
  let h=`<div class="qzRg189"><b>🗺️ 지역 퀴즈 도장 ${qzStN189()}/${tot}</b><small>한 지역 친구로 3문제! 다 맞히면 그 지역 🏅 도장(처음 한 번 🪙${QZ189.rw} ✨${QZ189.rwS}). 그 지역 친구를 3종 이상 잡으면 열려요.</small>`;
  if(!rs.length)return h+`<p class="qzRgE189">아직 친구를 3종 이상 잡은 지역이 없어요.</p></div>`;
  h+='<div class="qzRgl189">';
  for(const x of rs)h+=`<button data-qz189="${x.r}" class="${x.st?'st':''}" aria-label="${x.name} 지역 퀴즈${x.st?' 도장 받음':''}"><i>${x.st?'🏅':'🗺️'}</i><span>${x.name}</span><small>${x.st?'도장 받음':'친구 '+x.n+'종'}</small></button>`;
  const lock=tot-rs.length;if(lock>0)h+=`<span class="qzRgL189">🔒 ${lock}곳 더</span>`;
  return h+`</div></div>`;}
function qzRegDone189(){const L=QZ189.last,nm=REGIONS[L.rid]?REGIONS[L.rid].name:'';
  return `<div class="qzDone qzRd189"><b>${L.all?`🏅 ${nm} 도장!`:`🗺️ ${nm} 지역 퀴즈 ${L.c}/${QZ189.n}`}</b>`+
   `<p>${L.all?(L.first?`세 문제를 다 맞혔어요! 🪙${QZ189.rw} ✨${QZ189.rwS} 받았어요.`:'이번에도 다 맞혔어요! 도장은 이미 받았어요.'):'조금만 더! 다 맞히면 도장을 받아요. 틀린 친구는 \'다시 볼 친구\'에 넣어 뒀어요.'}</p>`+
   `<button data-qz189a="${L.rid}">🔁 ${nm} 다시 풀기</button><button data-qz189b="1" class="qzRbk189">◀ 퀴즈 처음으로</button></div>`;}
{const _r189=renderQz187;renderQz187=function(base){_r189.apply(this,arguments);try{
  const g=$('#dGrid');if(!g)return;
  if(QZ189.reg){const nm=REGIONS[QZ189.reg]?REGIONS[QZ189.reg].name:'';
    const top=`<div class="qzIntro qzRi189">🗺️ ${nm} 지역 퀴즈 ${Math.min(QZ189.k,QZ189.n)}/${QZ189.n}문제 · 정답 ${QZ189.c}개<small>이 지역 친구만 나와요. 세 문제를 다 맞히면 🏅 도장! 오늘의 퀴즈 횟수와는 따로예요.</small></div>`;
    const dots=`<div class="qzDots qzRdots189">${Array.from({length:QZ189.n},(_,i)=>`<i class="${i<QZ189.k?'on':''}"></i>`).join('')}<button data-qz189b="1" class="qzRx189">◀ 그만하기</button></div>`;
    const body=QZ189.k>=QZ189.n&&QZ189.last&&!(QZ187.cur&&QZ187.cur.reg189&&QZ187.cur.pick!=null)?qzRegDone189():(QZ187.cur&&QZ187.cur.reg189?qzCard187(QZ187.cur):qzRegDone189());
    g.innerHTML=top+dots+body;const st=$('#dStat');if(st)st.textContent=`🗺️ ${nm} ${Math.min(QZ189.k,QZ189.n)}/${QZ189.n} · 도장 ${qzStN189()}개`;return;}
  if(qzOpen187ok())g.insertAdjacentHTML('beforeend',qzRegBox189());
  }catch(e){QZ189.err=QZ189.err||String(e&&e.stack||e);}};}
/* 세 문제를 다 풀고 '결과 보기'를 누르면 결과 화면으로 (v1.87 다음 문제 처리보다 먼저) */
document.getElementById('dGrid').addEventListener('click',e=>{try{if(dexReg!=='qz187')return;const t=e.target;if(!t.closest)return;
  const s=t.closest('button[data-qz189],button[data-qz189a]');if(s){e.stopPropagation();try{sfx('tap');}catch(_){}if(qzStart189(s.dataset.qz189||s.dataset.qz189a)){renderDex();qzScroll187('.qz187','start');}return;}
  const b=t.closest('button[data-qz189b]');if(b){e.stopPropagation();try{sfx('tap');}catch(_){}qzStop189();renderDex();try{$('#dGrid').scrollTop=0;const r=$('#dGrid').closest('.ov');if(r)r.scrollTop=0;}catch(_){}return;}
  const n=t.closest('button[data-qz187n]');if(n&&QZ189.reg&&QZ189.k>=QZ189.n){e.stopPropagation();try{sfx('tap');}catch(_){}QZ187.cur=null;renderDex();qzScroll187('.qzRd189','start');}
  }catch(err){QZ189.err=QZ189.err||String(err&&err.stack||err);}},true);
{const _od189=openDex;openDex=function(){try{if(QZ189.reg){QZ189.reg=null;QZ189.last=null;QZ187.cur=null;QZ187.prac=false;}}catch(e){}return _od189.apply(this,arguments);};}
/* 다른 도감 탭으로 가면 지역 퀴즈는 끝 */
{const _rd189=renderDex;renderDex=function(){try{if(dexReg!=='qz187'&&QZ189.reg){QZ189.reg=null;QZ189.last=null;QZ187.cur=null;QZ187.prac=false;}}catch(e){}return _rd189.apply(this,arguments);};}

/* ---- 업적 ---- */
A13('qzst5',0,'지역 퀴즈 박사','지역 퀴즈 도장 5개 모으기',()=>qzStN189(),5,{c:300,s:5},'지역 박사');

/* ---- 다음 목표 길잡이: 오늘의 퀴즈를 다 풀었고 도장 안 받은 지역이 있으면 ---- */
{const _g189=goals1300;goals1300=function(){const G=_g189.apply(this,arguments);try{if(qzOpen187ok()){const q=qzPeek187();
  if(q.n>=QZ187.max){const rs=qzRegs189(),left=rs.filter(x=>!x.st);
    if(left.length){const here=REG&&left.find(x=>x.r===REG.id)||left[0];G.push({k:'qzreg',t:'🗺️ 지역 퀴즈 도장',sub:`${here.name} 친구로 3문제 · 도장 ${qzStN189()}/${Object.keys(REGIONS).length}`,r:rs.length?(rs.length-left.length)/rs.length:0,rw:`🏅 도장 · 🪙${QZ189.rw} ✨${QZ189.rwS}`,btn:'도감',go:'dex:qz187'});G1300.last=G;}}}}catch(e){QZ189.err=QZ189.err||String(e);}return G;};}

document.head.insertAdjacentHTML('beforeend',`<style>
body .qzIntro.qzRi189{background:linear-gradient(135deg,#1f6a5a,#3aa08a)!important}
.qzRdots189 i.on{background:#3aa08a}
.qzDots button.qzRx189{margin-left:auto;min-height:48px;min-width:96px;padding:0 12px;border:0;border-radius:var(--r-sm,12px);background:#e3f1ed;box-shadow:0 2px 0 #b5d8ce;color:#1f5a4c;font:14px 'Jua',sans-serif;cursor:pointer}
.qzRg189{margin-top:12px;padding:10px;border-radius:var(--r-sm,12px);background:#eaf6f2;text-align:left;color:#1f3a34}
.qzRg189>b{display:block;font:16px 'Jua',sans-serif;color:#1f6a5a}.qzRg189>small{display:block;font:13px/1.4 'Gowun Dodum',sans-serif;color:#3a5a52;margin-top:2px}
.qzRgE189{margin:6px 0 0;font:14px 'Gowun Dodum',sans-serif}
.qzRgl189{display:flex;gap:8px;overflow-x:auto;align-items:stretch;padding:8px 2px 4px;-webkit-overflow-scrolling:touch}
.qzRgl189 button{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:88px;max-width:128px;min-height:72px;margin:0!important;padding:4px 8px;border:0;border-radius:var(--r-sm,12px);background:#fff;box-shadow:0 2px 0 #b5d8ce;color:#1f3a34!important;font:14px/1.2 'Jua',sans-serif!important;cursor:pointer;-webkit-tap-highlight-color:transparent}
.qzRgl189 button:active{translate:0 2px;box-shadow:0 0 0 #b5d8ce}
.qzRgl189 button i{font-style:normal;font-size:20px}.qzRgl189 button span{word-break:keep-all;text-align:center}
.qzRgl189 button small{font:12px 'Gowun Dodum',sans-serif;color:#5a7a72}
.qzRgl189 button.st{background:#fff6d8;box-shadow:0 2px 0 #e8cf7a}.qzRgl189 button.st small{color:#8a6a00}
.qzRgL189{flex:0 0 auto;align-self:center;padding:0 6px;font:13px 'Gowun Dodum',sans-serif;color:#5a7a72}
.qzRd189 button{margin-top:8px}.qzDone button.qzRbk189{background:#e3f1ed;color:#1f5a4c}
.qzRd189>b{color:#1f6a5a}
</style>`);
if(typeof IB1720!=='undefined'&&IB1720.box&&!('qzRi189' in IB1720.box))IB1720.box.qzRi189=null;
if(window.__dbg){Object.assign(window.__dbg,{QZ189,qzRegs189,qzRegPool189,qzStart189,qzStop189,qzNew189,qzStN189});}
