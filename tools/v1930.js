/* ================= v1.93 지역 도장 바로 가기 (🗺️ 도장 n/m) =================
   - 폰 가로(800×360)에서는 퀴즈 탭의 '🗺️ 지역 퀴즈 도장' 줄이 오늘의 퀴즈 카드 아래(화면 1.5장 아래)에 있어서
     아이가 내려 보지 않으면 지역 퀴즈가 있는 줄 몰라요. 퀴즈 진행 점 줄 오른쪽에 '🗺️ 도장 n/m ▾' 버튼을 두어
     누르면 도장 줄로 바로 내려가고 잠깐 반짝여요.
   - 도장 줄에서는 지금 있는 지역 버튼을 맨 앞으로 옮기고 '📍 지금 여기'를 붙여요(그 지역 친구를 막 잡았을 때 바로 풀기 좋게).
   - 지역 퀴즈 중(그만하기 버튼이 있는 줄)에는 버튼을 넣지 않아요. 열린 지역이 없으면 버튼도 없어요.
   - 저장은 읽기만 해요(형식 v13 그대로).
*/
const QJ193={n:0,last:null,err:null};
function qzJump193(){try{const b=document.querySelector('#dGrid .qzRg189');if(!b)return false;
  qzScroll187('.qzRg189','start');b.classList.remove('pl193');void b.offsetWidth;b.classList.add('pl193');
  clearTimeout(QJ193.t);QJ193.t=setTimeout(()=>{try{b.classList.remove('pl193');}catch(_){}},1800);
  QJ193.n++;QJ193.last=Date.now();return true;}catch(e){QJ193.err=QJ193.err||String(e&&e.stack||e);return false;}}
{const _r193=renderQz187;renderQz187=function(){_r193.apply(this,arguments);try{
  if(dexReg!=='qz187'||QZ189.reg)return;const g=$('#dGrid');if(!g)return;
  const box=g.querySelector('.qzRg189');if(!box||!box.querySelector('button[data-qz189]'))return;
  /* 지금 있는 지역을 맨 앞으로 */
  const rid=REG&&REG.id,l=box.querySelector('.qzRgl189');
  if(rid&&l){const me=l.querySelector(`button[data-qz189="${rid}"]`);if(me){l.prepend(me);me.classList.add('here193');me.insertAdjacentHTML('afterbegin','<em>📍 지금 여기</em>');}}
  const tot=Object.keys(REGIONS).length,n=qzStN189();
  const btn=`<button class="qzRj193" data-qz193="1" aria-label="지역 퀴즈 도장 ${n}개, 도장 줄로 가기">🗺️ 도장 ${n}/${tot} ▾</button>`;
  const dots=g.querySelector('.qzDots:not(.qzRdots189)');
  if(dots)dots.insertAdjacentHTML('beforeend',btn);else g.insertAdjacentHTML('afterbegin',`<div class="qzDots qzRjw193">${btn}</div>`);
  }catch(e){QJ193.err=QJ193.err||String(e&&e.stack||e);}};}
document.getElementById('dGrid').addEventListener('click',e=>{try{if(dexReg!=='qz187')return;const t=e.target;if(!t.closest)return;
  const b=t.closest('button[data-qz193]');if(!b)return;e.stopPropagation();try{sfx('tap');}catch(_){}qzJump193();
  }catch(err){QJ193.err=QJ193.err||String(err&&err.stack||err);}},true);

document.head.insertAdjacentHTML('beforeend',`<style>
body .qzDots{flex-wrap:wrap;row-gap:4px}
body .qzDots button.qzRj193{margin-left:auto;min-height:48px;min-width:96px;padding:0 12px;border:0;border-radius:var(--r-sm,12px);background:#e3f1ed;box-shadow:0 2px 0 #b5d8ce;color:#1f5a4c;font:15px 'Jua',sans-serif;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}
body .qzDots .qzDr188~button.qzRj193{margin-left:8px}
body .qzDots button.qzRj193:active{translate:0 2px;box-shadow:0 0 0 #b5d8ce}
.qzRjw193{justify-content:flex-end}
.qzRg189{scroll-margin-top:8px}
@media (max-height:500px){.qzRg189{scroll-margin-top:var(--qzTop187,104px)}}
.qzRg189.pl193{animation:pl193 .6s ease-in-out 3}
@keyframes pl193{0%,100%{box-shadow:0 0 0 0 #3aa08a00}50%{box-shadow:0 0 0 5px #3aa08a88}}
.qzRgl189 button.here193{box-shadow:0 0 0 3px #3aa08a,0 2px 0 #b5d8ce}
.qzRgl189 button.here193.st{box-shadow:0 0 0 3px #e0b93a,0 2px 0 #e8cf7a}
.qzRgl189 button em{font:11px 'Jua',sans-serif;font-style:normal;color:#1f6a5a;background:#d6efe7;border-radius:99px;padding:0 6px;margin-bottom:1px}
</style>`);
if(window.__dbg){Object.assign(window.__dbg,{QJ193,qzJump193});}
