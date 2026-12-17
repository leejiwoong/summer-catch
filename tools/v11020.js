/* ================= v1.102 별자리 모으기·유성우 밤 (⭐ 별똥별 소원 이어서) =================
   - 별똥별에 소원을 빌면(선물 받는 하루 10번 안) 별자리 별이 하나씩 켜져요. 소원 이야기 상자 아래에 별자리 그림(켜진 별·이은 선)과 '⭐ 북두칠성 3/7'.
     별자리 5개를 차례로 모아요: 북두칠성(7) → 카시오페이아자리(5) → 백조자리(5) → 거문고자리(5) → 독수리자리(5).
     하나를 다 켜면 🪙100 ✨3 + 그 별자리 이야기(북극성 찾기, 견우·직녀 등). 다 모으면 '별자리 5개를 다 모았어요'.
   - 유성우 밤: 소원을 3번 넘게 빈 아이에게 사흘에 한 번(날짜로 정해짐) '유성우의 밤'이 와요. 그날 밤엔 별똥별이 12~20초마다 지나가요(평소 45~80초).
     하늘이 보이는 밤이 되면 한 번 '🌠 오늘 밤은 유성우가 내리는 밤!' 알림. 선물은 그대로 하루 10번까지.
   - 업적 '별자리 박사'(별자리 5개, 🪙300 ✨5, 칭호 '별자리 박사'). 다음 목표 길잡이에 '⭐ (지금 별자리) 모으기 n/m'(소원을 한 번이라도 빈 뒤, 다 모으기 전까지).
   - 저장: 형식 v13 그대로. 선물 받는 소원을 빌 때만 save.trk.con1102 {i: 지금 별자리 번호, s: 켜진 별 수, N: 켠 별 모두}를 써요. 화면·길잡이는 읽기만.
*/
const CON1102=[
  {id:'dip',nm:'북두칠성',pts:[[6,14],[22,10],[36,16],[48,24],[54,40],[76,44],[82,26]],ln:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]],
    f:'북두칠성은 국자 모양 일곱 별이에요. 국자 끝 두 별을 이어 다섯 배쯤 가면 북극성을 찾을 수 있어요.'},
  {id:'cas',nm:'카시오페이아자리',pts:[[6,16],[24,40],[44,22],[62,42],[82,14]],ln:[[0,1],[1,2],[2,3],[3,4]],
    f:'카시오페이아자리는 W 모양 다섯 별이에요. 북극성을 사이에 두고 북두칠성 반대편에 있어요.'},
  {id:'cyg',nm:'백조자리',pts:[[44,4],[44,22],[44,48],[18,16],[70,30]],ln:[[0,1],[1,2],[3,1],[1,4]],
    f:'백조자리는 여름밤 하늘의 커다란 십자가 모양이에요. 꼬리의 밝은 별 이름은 데네브예요.'},
  {id:'lyr',nm:'거문고자리',pts:[[24,6],[36,20],[30,44],[54,48],[58,24]],ln:[[0,1],[1,2],[2,3],[3,4],[4,1]],
    f:'거문고자리에서 가장 밝은 별은 직녀성(베가)이에요. 칠월칠석 견우와 직녀 이야기의 직녀예요.'},
  {id:'aql',nm:'독수리자리',pts:[[28,10],[42,22],[56,32],[16,38],[76,8]],ln:[[0,1],[1,2],[3,1],[1,4]],
    f:'독수리자리에서 가장 밝은 별은 견우성(알타이르)이에요. 은하수 건너 직녀성과 마주 보고 있어요.'}];
const CON1102RW={c:100,s:3};
const SH1102={force:null,shownD:'',iv:[12,20],n:{fast:0,show:0},err:null};
function conErr1102(e){if(!SH1102.err){SH1102.err=String(e&&e.stack||e);console.warn('con1102',e);}}
function conRec1102(){try{const s=save.trk&&save.trk.con1102;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
/* 읽기만: 지금 별자리 번호·켜진 별·다 모은 수 */
function conNow1102(){const s=conRec1102()||{i:0,s:0,N:0};const i=Math.max(0,Math.min(CON1102.length,+s.i||0));
  const c=CON1102[i]||null;return{i,c,s:c?Math.max(0,Math.min(c.pts.length,+s.s||0)):0,N:+s.N||0,done:i};}
function conDone1102(){return conNow1102().done;}
/* 별 하나 켜기(선물 받는 소원일 때만) */
function conAdd1102(){if(!save.trk||typeof save.trk!=='object')save.trk={n:0,sp:{}};
  const s=conRec1102()||{i:0,s:0,N:0};let i=Math.max(0,Math.min(CON1102.length,+s.i||0));
  if(i>=CON1102.length){s.N=(+s.N||0)+1;save.trk.con1102=s;persist();return{all:true,i};}
  const c=CON1102[i];s.s=Math.min(c.pts.length,(+s.s||0)+1);s.N=(+s.N||0)+1;let fin=null;
  if(s.s>=c.pts.length){fin=c;s.i=i+1;s.s=0;}save.trk.con1102=s;
  if(fin)addCur(CON1102RW.c,CON1102RW.s);else persist();return{fin,i,lit:fin?fin.pts.length:s.s,c};}
/* 별자리 그림(SVG) */
function conSvg1102(c,lit){const P=c.pts;let h=`<svg viewBox="0 0 90 52" width="90" height="52" aria-hidden="true">`;
  for(const [a,b] of c.ln){const on=a<lit&&b<lit;h+=`<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" class="${on?'on':''}"/>`;}
  P.forEach((p,k)=>{h+=`<circle cx="${p[0]}" cy="${p[1]}" r="${k<lit?3.6:2.4}" class="${k<lit?'on':''}${k===lit-1?' nw':''}"/>`;});return h+'</svg>';}
function conBox1102(r){const b=document.getElementById('wish1101');if(!b)return null;let el=b.querySelector('.con1102');
  if(!el){el=document.createElement('span');el.className='con1102';b.appendChild(el);}
  const n=conNow1102();let c,lit,lb;
  if(r&&r.fin){c=r.fin;lit=c.pts.length;lb=`🎉 ${c.nm} 완성!`;}
  else if(!n.c){c=CON1102[CON1102.length-1];lit=c.pts.length;lb=`🌟 별자리 ${CON1102.length}개를 다 모았어요!`;}
  else{c=n.c;lit=n.s;lb=`⭐ ${c.nm} ${lit}/${c.pts.length}`+(r&&r.gave===false?' (오늘 별은 다 켰어요)':'');}
  el.innerHTML=conSvg1102(c,lit)+`<b>${lb}</b>`;el.classList.toggle('fin',!!(r&&r.fin));return{c:c.id,lit,lb};}
/* 소원 빌기 감싸기 */
{const _w1102=metWish1101;metWish1101=function(){const r=_w1102.apply(this,arguments);if(!r)return r;try{
  let a=null;if(r.gave)a=conAdd1102();const info=conBox1102(a?{fin:a.fin}:{gave:false});r.con=info;r.fin=!!(a&&a.fin);
  if(a&&a.fin){const b=document.getElementById('wish1101');b.querySelector('.f').textContent='💫 '+a.fin.f;MET1101.factUntil=performance.now()+8000;
    toast(`🎉 ${a.fin.nm} 별자리를 완성했어요! 🪙${CON1102RW.c} ✨${CON1102RW.s}`,3.2);try{sfx('rare');}catch(e){}
    try{const p=typeof cmpPet198==='function'&&cmpPet198();if(p)cmpLater198(`${p.nm}: 와! ${a.fin.nm}이 반짝반짝해! ⭐`,4);}catch(e){}try{achSoon();}catch(e){}}
  else MET1101.factUntil=performance.now()+6200;}catch(e){conErr1102(e);}return r;};}
/* 유성우 밤: 소원 3번+ · 날짜 해시 사흘에 한 번 */
function shHash1102(d){let h=7;for(const ch of d)h=(h*31+ch.charCodeAt(0))>>>0;return h;}
function shToday1102(){if(SH1102.force!=null)return !!SH1102.force;try{return metN1101()>=3&&shHash1102(dstr())%3===0;}catch(e){return false;}}
function shTick1102(){if(!isNight||!shToday1102())return;if(!metSky1101())return;const d=dstr();
  if(SH1102.shownD!==d){SH1102.shownD=d;SH1102.n.show++;toast('🌠 오늘 밤은 유성우가 내리는 밤! 별똥별이 자주 지나가요',3.4);
    if(MET1101.next==null||MET1101.next>6)MET1101.next=R(4,7);}
  if(MET1101.next!=null&&MET1101.next>SH1102.iv[1]+0.5){MET1101.next=R(SH1102.iv[0],SH1102.iv[1]);SH1102.n.fast++;}}
setInterval(()=>{try{shTick1102();}catch(e){conErr1102(e);}},500);

/* ---- 업적 ---- */
A13('con5',2,'별자리 박사',`별똥별 소원으로 별자리 ${CON1102.length}개 모두 켜기`,()=>conDone1102(),CON1102.length,{c:300,s:5},'별자리 박사');

/* ---- 다음 목표 길잡이 ---- */
{const _g1102=goals1300;goals1300=function(){const G=_g1102.apply(this,arguments);try{const n=conNow1102();
  if(metN1101()>0&&n.c&&!G.some(g=>g.k==='con1102')){const sh=shToday1102();
    G.push({k:'con1102',t:`⭐ ${n.c.nm} 별자리 모으기 ${n.s}/${n.c.pts.length}`,sub:(sh?'오늘 밤은 유성우! ':'')+'별똥별에 소원을 빌 때마다 별이 하나씩 켜져요',
      r:n.s/n.c.pts.length,rw:`🪙${CON1102RW.c} ✨${CON1102RW.s}`,btn:isNight?'하늘 보기':'밤으로',go:'night1101'});G1300.last=G;}}
  catch(e){conErr1102(e);}return G;};}

try{Object.defineProperties(window.__dbg||{},{CON1102:{get:()=>CON1102,configurable:true},SH1102:{get:()=>SH1102,configurable:true},
  conNow1102:{value:conNow1102,configurable:true},conAdd1102:{value:conAdd1102,configurable:true},metWish1102:{value:()=>metWish1101(),configurable:true},
  shToday1102:{value:shToday1102,configurable:true},shTick1102:{value:shTick1102,configurable:true},goals1102:{value:()=>goals1300(),configurable:true}});}catch(e){}

document.head.insertAdjacentHTML('beforeend',`<style id="con1102s">
#wish1101 .con1102{display:none}
#wish1101.fact .con1102{display:flex;align-items:center;gap:8px;margin-top:6px;font:14px/1.25 'Jua',sans-serif;color:#fff2a0}
#wish1101 .con1102 svg{flex:0 0 auto;width:90px;height:52px;background:#0d1040aa;border-radius:8px;overflow:visible}
#wish1101 .con1102 line{stroke:#6f78c8;stroke-width:1;stroke-dasharray:2 2}
#wish1101 .con1102 line.on{stroke:#ffe9a0;stroke-width:1.6;stroke-dasharray:none}
#wish1101 .con1102 circle{fill:#5a6098}
#wish1101 .con1102 circle.on{fill:#fff6c8;filter:drop-shadow(0 0 2px #ffe680)}
#wish1101 .con1102 circle.nw{animation:con1102n 1s ease-in-out 3}
#wish1101 .con1102.fin b{color:#ffe14d}
@keyframes con1102n{50%{r:5px}}
@media (max-width:520px){#wish1101.fact .con1102{font-size:13px}#wish1101 .con1102 svg{width:72px;height:42px}}
</style>`);
