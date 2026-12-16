/* ================= v1.83 쌍안경 알아보기 (쌍안경이 없는 아이에게 쌍안경을 알려 주는 길) =================
   - v1.78~v1.82에서 쌍안경으로 할 수 있는 일(밤 달빛 렌즈·반짝이는 눈·눈빛 따라가기·탐험 미션)이 많이 늘었지만,
     쌍안경이 없는 아이는 장비점 아이템 탭 맨 아래 줄을 직접 찾아야 알 수 있었어요. 알려 주는 곳은
     '코인 600개 이상 + 숨은 동물 흔적을 찾았을 때' 한 번 뜨는 안내뿐이었어요.
   - 미션 창(쌍안경이 없을 때만): 일일 미션 아래에 '🔭 쌍안경이 생기면 탐험 미션이 열려요' 줄.
       모은 코인 n/600(다 모았으면 '살 수 있어요'), '🛒 보러 가기' → 장비점 아이템 탭을 열고 쌍안경 줄로 가서 잠깐 반짝여요.
       재촉하는 말·시간 제한 없음. 사면 줄이 사라지고, 다음 날부터 일일 미션 하나가 탐험 미션이에요(v1.82).
   - 장비점 쌍안경 줄 설명에 밤 달빛 렌즈·반짝이는 눈·탐험 미션을 덧붙여요(쌍안경이 없을 때만).
   - 쌍안경이 없을 때 한 번씩만 알려 줘요(안내는 save.tips에 한 번 기록, 예전 안내와 같은 방식):
       · 처음 밤이 됐을 때: 밤에는 쌍안경 달빛 렌즈로 멀리 있는 친구 눈이 반짝여요
       · 덤불이 처음 바스락거릴 때: 쌍안경이 있으면 숨은 동물을 멀리서 찾을 수 있어요
   - 저장: 새 칸 없음(안내 기록 save.tips만). 저장 형식 v13 그대로.
*/
const B183={card:0,go:0,focus:0,tipN:0,tipD:0,err:null};
const BINO183C=()=>(BINO134[1]&&BINO134[1].c)||600;
function binoCard183(){const c=BINO183C(),have=Math.max(0,save.coins|0),got=have>=c,k=Math.min(1,have/c);
  const sm=got?`🪙 ${c.toLocaleString()} 모았어요! 장비점에서 살 수 있어요`:`🪙 ${have.toLocaleString()} / ${c.toLocaleString()} 모았어요`;
  return `<div class="qi qb183"><div class="qt">🔭 쌍안경이 생기면 탐험 미션이 열려요<small>멀리 보기 · 밤 달빛 렌즈 · 반짝이는 눈. ${sm}</small><span class="bar183"><i style="width:${(k*100).toFixed(0)}%"></i></span></div><button data-b183="1" class="go183">🛒 보러 가기</button></div>`;}
{const _rq183=renderQuest;renderQuest=function(){_rq183.apply(this,arguments);try{if(binoLv134())return;const bd=$('#qBody');if(!bd||bd.querySelector('.qb183'))return;
    const bon=bd.querySelector('button[data-q="bonus"]'),row=bon&&bon.closest('.qi');
    if(row)row.insertAdjacentHTML('beforebegin',binoCard183());else{const last=[...bd.querySelectorAll('button[data-q^="d"],button[data-q182]')].pop();const r2=last&&last.closest('.qi');if(r2)r2.insertAdjacentHTML('afterend',binoCard183());}
    B183.card++;}catch(e){B183.err=B183.err||String(e&&e.stack||e);}};}
/* 장비점 아이템 탭을 열고 쌍안경 줄로 가서 반짝여요 */
/* 느린 기기에서는 화면 그리기(rAF)가 늦을 수 있어 바로 찾고, 잠시 뒤·장비점을 다시 그릴 때(4초 안) 한 번 더 맞춰요 */
function binoFocus183(again){const r=$('#sBody')&&$('#sBody').querySelector('.bino134');if(!r)return false;
  try{r.scrollIntoView({block:'center'});}catch(e){}if(again&&r.classList.contains('pulse183'))return true;
  r.classList.remove('pulse183');void r.offsetWidth;r.classList.add('pulse183');B183.focus++;
  clearTimeout(B183.pt);B183.pt=setTimeout(()=>{try{const r2=$('#sBody').querySelector('.bino134');if(r2)r2.classList.remove('pulse183');}catch(e){}},2900);return true;}
function binoShop183(){$('#quest').classList.remove('on');B183.go++;shopTab='item';openShop();B183.want=performance.now();
  binoFocus183();setTimeout(()=>binoFocus183(true),180);}
{const _rs183=renderShop;renderShop=function(){const r=_rs183.apply(this,arguments);try{if(B183.want&&shopTab==='item'&&performance.now()-B183.want<4000)binoFocus183(true);}catch(e){}return r;};}
$('#qBody').addEventListener('click',e=>{const b=e.target.closest('button[data-b183]');if(!b)return;e.stopPropagation();try{sfx('tap');}catch(_){ }binoShop183();},true);
/* 장비점 쌍안경 줄 설명(쌍안경이 없을 때만 덧붙여요) */
{const _br183=binoRow134;binoRow134=function(){const h=_br183.apply(this,arguments);try{if(binoLv134())return h;
    return h.replace('(한 번 사면 계속 써요)','· 밤에는 달빛 렌즈로 반짝이는 눈을 찾고, 다음 날부터 일일 탐험 미션도 생겨요 (한 번 사면 계속 써요)');}catch(e){return h;}};}
/* 쌍안경이 없을 때 한 번씩 알려 줘요 */
{const _tn183=toggleNight;toggleNight=function(){const r=_tn183.apply(this,arguments);
  try{if(isNight&&!binoLv134()&&!save.tips.bino183n){B183.tipN++;setTimeout(()=>{try{if(isNight&&!binoLv134())tip('bino183n','🌙 밤에는 쌍안경 달빛 렌즈로 보면 멀리 있는 친구 눈이 반짝여요. 쌍안경은 장비점 아이템 탭에 있어요');}catch(e){}},4200);}}
  catch(e){B183.err=B183.err||String(e);}return r;};}
{const _ht183=hid127Tick;hid127Tick=function(c,dt){const H=c&&c.h127,was=!!(H&&H.near);const r=_ht183.apply(this,arguments);
  try{if(H&&!was&&H.near&&H.hid&&!binoLv134()&&!save.tips.bino183d&&!save.tips.bino134buy){B183.tipD++;setTimeout(()=>{try{if(!binoLv134())tip('bino183d','🔭 쌍안경이 있으면 덤불·굴에 숨은 동물을 멀리서 찾을 수 있어요. 장비점 아이템 탭에 있어요');}catch(e){}},3000);}}
  catch(e){B183.err=B183.err||String(e);}return r;};}
document.head.insertAdjacentHTML('beforeend',`<style>
body .qi button.go183{background:var(--c-info-bg,#e3effd);color:var(--c-info-ink,#11649a);min-height:48px;min-width:64px}
body .qi.qb183{box-shadow:inset 4px 0 0 #9cc9a4}
.qb183 .bar183{display:block;height:6px;border-radius:99px;background:#e6eee8;margin-top:5px;overflow:hidden;max-width:220px}
.qb183 .bar183 i{display:block;height:100%;border-radius:99px;background:#5aa977}
@keyframes pl183{0%,100%{box-shadow:0 0 0 0 rgba(90,169,119,0)}50%{box-shadow:0 0 0 4px rgba(90,169,119,.85)}}
body .gi.bino134.pulse183{animation:pl183 .95s ease-in-out 3}
</style>`);
if(window.__dbg){Object.assign(window.__dbg,{B183,binoShop183,binoFocus183,binoCard183});}
