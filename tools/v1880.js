/* ================= v1.88 퀴즈 복습 (🔁 다시 도전) =================
   - v1.87 도감 퀴즈는 틀리면 정답을 한 번 보여 주고 끝이었어요. 틀린 친구를 기억해 두었다가 다시 물어봐요.
   - 틀린 친구는 save.trk.qz.miss(최근 8마리)에 모여요. 오늘의 퀴즈·연습 문제에서 가끔 '🔁 다시 도전'으로 다시 나오고,
     맞히면 "기억해 냈어요!"와 함께 목록에서 빠져요. 보상은 v1.87과 같아요(복습이라 더 주지 않아요).
   - 오늘의 퀴즈를 다 푼 화면에 '🔁 다시 볼 친구' 그림 줄: 누르면 그 친구 도감 이야기, '틀린 친구만 다시 풀기'(보상 없는 연습).
   - 저장: save.trk.qz에 miss(종 id 배열)·rv(기억해 낸 수) 두 칸만 더해요(형식 v13 그대로, 기존 값은 건드리지 않음).
*/
const QZ188={max:8,p:0.4,revOnly:false,fact:null,force:0,err:null};
function qzMiss188(){try{const q=save.trk&&save.trk.qz;if(!q||!Array.isArray(q.miss))return[];const ok=new Set(qzPool187().map(s=>s.id));return q.miss.filter(id=>ok.has(id)&&SPI[id]);}catch(e){return[];}}
function qzMissW188(){const q=qzSave187();if(!Array.isArray(q.miss))q.miss=[];if(typeof q.rv!=='number'||!isFinite(q.rv))q.rv=0;return q;}
/* 다음 문제 고르기: 다시 도전 친구가 있으면 가끔(또는 '틀린 친구만' 연습이면 늘) 그 친구로 */
{const _n188=qzNew187;qzNew187=function(){try{
  const miss=qzMiss188(),last=QZ187.cur&&QZ187.cur.id;
  if(QZ188.revOnly&&!miss.length)QZ188.revOnly=false;
  let pick=null;
  if(miss.length&&(QZ188.revOnly||QZ188.force||Math.random()<QZ188.p)){const c=miss.filter(id=>id!==last),from=c.length?c:(QZ188.revOnly||QZ188.force?miss:[]);if(from.length)pick=from[QZ188.force?0:Math.floor(Math.random()*from.length)];}
  QZ188.force=0;
  if(pick){const keep=QZ187.recent.slice();QZ187.recent=qzPool187().map(s=>s.id).filter(id=>id!==pick);
    let c;try{c=_n188.apply(this,arguments);}finally{QZ187.recent=keep.filter(id=>id!==pick);QZ187.recent.push(pick);if(QZ187.recent.length>12)QZ187.recent.shift();}
    if(c&&c.id===pick)c.rev=1;return c;}
  }catch(e){QZ188.err=QZ188.err||String(e&&e.stack||e);}
  return _n188.apply(this,arguments);};}
/* 답을 고르면: 틀린 친구는 기억, 다시 도전을 맞히면 빼요 */
{const _a188=qzAnswer187;qzAnswer187=function(i){const c=_a188.apply(this,arguments);if(!c)return c;try{
  const q=qzMissW188(),at=q.miss.indexOf(c.id);
  if(c.ok){if(at>=0){q.miss.splice(at,1);q.rv++;c.rem=1;}}
  else{if(at>=0)q.miss.splice(at,1);q.miss.unshift(c.id);if(q.miss.length>QZ188.max)q.miss.length=QZ188.max;c.keep=1;}
  persist();
  }catch(e){QZ188.err=QZ188.err||String(e&&e.stack||e);}return c;};}
/* 문제 카드에 '🔁 다시 도전' 표시와 결과 한 줄 */
{const _c188=qzCard187;qzCard187=function(c){let h=_c188.apply(this,arguments);try{if(!c)return h;
  if(c.rev){const k=h.indexOf('<div class="qzQ"><span>'),e=k>=0?h.indexOf('</span>',k):-1;if(e>=0)h=h.slice(0,e+7)+'<span class="qzRev188">🔁 다시 도전</span>'+h.slice(e+7);}
  if(c.pick!=null){const sp=SPI[c.id],nm=sp?sp.name:'';let t='';
    if(c.rem)t=`🔁 이번엔 기억해 냈어요! ${nm}${qzJ187(nm,'을','를')} 다시 만나면 알아볼 수 있겠어요`;
    else if(c.keep)t=`🔁 ${nm}${qzJ187(nm,'은','는')} '다시 볼 친구'에 넣어 둘게요. 다음에 또 물어볼게요`;
    if(t){const k=h.indexOf('<div class="qzR">');if(k>=0){const e=h.indexOf('</b>',k);if(e>=0)h=h.slice(0,e+4)+`<p class="qzRv188">${t}</p>`+h.slice(e+4);}}}
  }catch(e){QZ188.err=QZ188.err||String(e&&e.stack||e);}return h;};}
/* 퀴즈 탭: 점 줄에 다시 도전 수, 다 푼 화면에 '다시 볼 친구' */
function qzRevBox188(miss){let h=`<div class="qzRb188"><b>🔁 다시 볼 친구 ${miss.length}</b><small>틀렸던 친구예요. 그림을 누르면 도감 이야기를 볼 수 있어요.</small><div class="qzRl188">`;
  for(const id of miss){const sp=SPI[id];if(!sp)continue;h+=`<button data-qz188f="${id}" class="${QZ188.fact===id?'on':''}" aria-label="${sp.name} 이야기">${artImg(sp,false)}<span>${sp.name}</span></button>`;}
  h+='</div>';
  const f=QZ188.fact&&miss.includes(QZ188.fact)?SPI[QZ188.fact]:null;
  if(f)h+=`<p class="qzRf188">📖 ${f.name}${qzRegN187(f.reg)?` · ${qzRegN187(f.reg)}`:''}: ${String(f.fact||'아직 이야기가 없어요').replace(/[<>&]/g,'')}</p>`;
  return h+`<button data-qz188r="1" class="qzRr188">🔁 틀린 친구만 다시 풀기 (${miss.length})</button></div>`;}
{const _r188=renderQz187;renderQz187=function(base){_r188.apply(this,arguments);try{
  const miss=qzMiss188(),g=$('#dGrid');if(!g)return;
  const dots=g.querySelector('.qzDots span');if(dots&&miss.length)dots.insertAdjacentHTML('afterend',`<span class="qzDr188">🔁 다시 도전 ${miss.length}</span>`);
  const done=g.querySelector('.qzDone');if(done&&miss.length)done.insertAdjacentHTML('beforeend',qzRevBox188(miss));
  if(QZ188.revOnly&&QZ187.cur&&QZ187.cur.pick==null){const s=g.querySelector('.qzQ span:not(.qzRev188)');if(s&&!/틀린 친구/.test(s.textContent))s.textContent+=' · 틀린 친구';}
  }catch(e){QZ188.err=QZ188.err||String(e&&e.stack||e);}};}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='qz187')return;const t=e.target;
  const f=t.closest('button[data-qz188f]');if(f){e.stopPropagation();try{sfx('tap');}catch(_){}QZ188.fact=QZ188.fact===f.dataset.qz188f?null:f.dataset.qz188f;renderDex();qzScroll187('.qzRf188,.qzRb188','nearest');return;}
  const r=t.closest('button[data-qz188r]');if(r){e.stopPropagation();try{sfx('tap');}catch(_){}QZ187.prac=true;QZ188.revOnly=true;QZ188.fact=null;QZ187.cur=qzNew187();renderDex();qzScroll187('.qz187','start');}});
/* '다음 문제'·'연습 문제 풀기'는 원래대로 섞어서(틀린 친구만 풀기는 그 버튼으로만) */
document.getElementById('dGrid').addEventListener('click',e=>{try{if(dexReg!=='qz187')return;const t=e.target;if(t.closest&&t.closest('button[data-qz187p]'))QZ188.revOnly=false;}catch(_){}},true);
{const _od188=openDex;openDex=function(){try{if(!QZ187.prac)QZ188.revOnly=false;QZ188.fact=null;}catch(e){}return _od188.apply(this,arguments);};}

document.head.insertAdjacentHTML('beforeend',`<style>
.qzQ span.qzRev188{background:#ffe9c7;color:#9a5a00;margin-left:6px}
.qzDots span.qzDr188{margin-left:auto;padding:1px 8px;border-radius:99px;background:#ffe9c7;color:#9a5a00;font:13px 'Jua',sans-serif}
.qzR p.qzRv188{color:#8a5200;font-family:'Jua',sans-serif}
.qzRb188{margin-top:12px;padding:10px;border-radius:var(--r-sm,12px);background:#fff7ea;text-align:left}
.qzRb188>b{display:block;font:16px 'Jua',sans-serif;color:#8a5200}.qzRb188>small{display:block;font:13px/1.4 'Gowun Dodum',sans-serif;color:#6a5a40;margin-top:2px}
.qzRl188{display:flex;gap:8px;overflow-x:auto;padding:8px 2px 4px;-webkit-overflow-scrolling:touch}
.qzRl188 button{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;width:auto;min-width:78px;max-width:118px;min-height:76px;margin:0!important;padding:4px;border:0;border-radius:var(--r-sm,12px);background:#fff;box-shadow:0 2px 0 #f0d9b0;color:#3a2a10!important;font:13px/1.2 'Jua',sans-serif!important;cursor:pointer;-webkit-tap-highlight-color:transparent}
.qzRl188 button.on{outline:3px solid #f2b450}
.qzRl188 button img{display:block;height:48px;max-width:100%;object-fit:contain}
.qzRl188 button span{word-break:keep-all;overflow-wrap:anywhere;text-align:center}
.qzRf188{margin:6px 0 0;padding:8px 10px;border-radius:10px;background:#fff;font:14px/1.5 'Gowun Dodum',sans-serif;color:#3a3050}
.qzDone .qzRb188 button.qzRr188{background:#d98a1e}
</style>`);
if(window.__dbg){Object.assign(window.__dbg,{QZ188,qzMiss188,qzNew188:()=>qzNew187(),qzRev188:()=>{QZ188.force=1;QZ187.cur=qzNew187();renderDex();return QZ187.cur;}});}
