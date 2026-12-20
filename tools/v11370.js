/* ================= v1.137 개미 행렬 노트 (🐜 개미 행렬 따라가기 이어서, C4) =================
   - v1.135에서 숲 땅 위 개미 행렬을 끝까지 따라가게 했지만, 따라간 행렬은 알림과 길잡이 n/2로만 잠깐 보였어요.
     개미가 무엇을 날랐는지, 아직 못 본 행렬은 무엇인지 다시 볼 곳이 없었어요(거미줄 노트 v1.134와 같은 문제).
   - 도감 맨 끝에 '🐜 개미' 탭(개미 행렬을 한 번이라도 끝까지 따라간 뒤 나타나요): 4칸(과자 부스러기·제비꽃 씨앗·매미 나르기 + 진딧물 목장).
     · 본 행렬: 개미집 → 먹이로 가는 개미 줄 그림(돌아오는 개미는 먹이 조각을 들어요) + 이름 + 따라간 수
     · 아직 못 본 칸: 어두운 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 개미 노트 n/4 막대, 따라간 행렬 n개, 오늘 n/2, 지금 상태(근처 행렬 / 밤 / 개미 없는 지역 / 낮에 숲 땅 살피기),
       근처에 아직 안 따라간 행렬이 있으면 '🐜 개미 행렬 찾기' 버튼, 개미 박사 업적 칸, '개미는 밟지 말고 보기만 해요' 줄.
   - 카드를 누르면 크게 보기(그림·이야기·나르는 먹이·따라간 수·처음 본 날). 크게 보기에서 '▶ 개미 행렬 보기'를 누르면
     그림 속 개미들이 줄지어 움직여요(5초, 본 행렬만).
   - 길잡이 '📖 개미 노트 n/4'(1가지 이상 보고 다 보기 전).
   - 저장: 형식 v13 그대로. v1.135의 save.trk.at1135 {k:처음 본 날, c:따라간 수}를 읽기만 해요. 탭을 열어도 저장 안 해요.
*/
const AN1137={opened:0,big:null,force:false,err:null,anim:0,raf:0,ph:0,n:{go:0,open:0,march:0,frames:0}};
const ANH1137={crumb:'과자 부스러기를 나르는 행렬 · 숲 땅 위에서 흔해요',seed:'씨앗을 나르는 행렬 · 숲 땅 위 꽃 옆을 살펴봐요',
  cicada:'땅에 떨어진 매미를 나르는 행렬 · 숲 땅 위',aphid:'아주 가끔 · 풀줄기로 올라가는 개미 행렬이 있어요'};
const ANN1137=16;
function anErr1137(e){if(!AN1137.err){AN1137.err=String(e&&e.stack||e);console.warn('an1137',e);}}
function anRegOk1137(){try{return csRegOk1126();}catch(e){return false;}}
/* 읽기만 */
function anState1137(){const r=atRec1135()||{};const L=ATK1135.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of AT1135.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=atPlaceOk1135();}catch(e){}
  return{L,kinds:L.filter(x=>x.known).length,N:atN1135(),today:atToday1135(),bonus:atBonusToday1135(),near,undone,place,regOk:anRegOk1137(),night:!!isNight,all:L.every(x=>x.known)};}
function anShow1137(){try{return AN1137.force||atKinds1135()>0;}catch(e){return false;}}
function anTab1137(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="at1137"]')||!anShow1137())return;const s=anState1137();
  tb.insertAdjacentHTML('beforeend',`<button data-r="at1137" class="anT1137${dexReg==='at1137'?' on':''}">🐜 개미<small>${s.kinds}/${ATK1135.length}</small></button>`);}
/* 개미 줄 길(그림 좌표): 개미집(왼쪽 아래) → 먹이(오른쪽). 같은 종류는 늘 같은 모양(난수 없음) */
const ANP1137={n:[20,70],c:[46,18],f:[80,56]};
function anPt1137(t){const a=(1-t)*(1-t),b=2*t*(1-t),c=t*t,P=ANP1137;
  const x=a*P.n[0]+b*P.c[0]+c*P.f[0],y=a*P.n[1]+b*P.c[1]+c*P.f[1];
  const dx=2*(1-t)*(P.c[0]-P.n[0])+2*t*(P.f[0]-P.c[0]),dy=2*(1-t)*(P.c[1]-P.n[1])+2*t*(P.f[1]-P.c[1]),l=Math.hypot(dx,dy)||1;
  return [x,y,dx/l,dy/l];}
/* i번째 개미 자리(ph = 0~1 움직임). 가는 줄은 바깥쪽, 돌아오는 줄은 안쪽 */
function anAnt1137(i,ph){let u=(i/ANN1137+ph)%1;if(u<0)u+=1;const q=u*2,back=q>=1,t=back?2-q:q;
  const p=anPt1137(0.04+t*0.9),lane=back?-2.4:2.4,x=p[0]-p[3]*lane,y=p[1]+p[2]*lane;
  let ang=Math.atan2(p[3],p[2])*180/Math.PI;if(back)ang+=180;return {x,y,ang,back};}
function anAntTf1137(a){return `translate(${a.x.toFixed(2)} ${a.y.toFixed(2)}) rotate(${a.ang.toFixed(1)})`;}
function anAntsSvg1137(K,ph){let g='';const col=K.col!=null?'#'+K.col.toString(16).padStart(6,'0'):'#f3dc9a';
  for(let i=0;i<ANN1137;i++){const a=anAnt1137(i,ph);
    g+=`<g class="anA" data-i="${i}" transform="${anAntTf1137(a)}"><path d="M-0.6 -1.6 L0.4 -2.6 M0.6 -1.6 L1.6 -2.4 M-0.6 1.6 L0.4 2.6 M0.6 1.6 L1.6 2.4 M-1.8 -1.4 L-2.6 -2.4 M-1.8 1.4 L-2.6 2.4" stroke="#2a1a10" stroke-width="0.45" fill="none"/>`
      +`<ellipse cx="-2" cy="0" rx="1.5" ry="1.15" fill="#2a1a10"/><ellipse cx="0.1" cy="0" rx="0.9" ry="0.7" fill="#3a2414"/><circle cx="1.7" cy="0" r="0.85" fill="#2a1a10"/>`
      +`<rect class="anCarry" x="2.2" y="-0.9" width="1.8" height="1.8" rx="0.5" fill="${col}" stroke="#5a3a1a" stroke-width="0.25" style="display:${a.back?'inline':'none'}"/></g>`;}
  return g;}
function anFoodSvg1137(K){const [x,y]=ANP1137.f;
  if(K.id==='crumb')return `<circle cx="${x}" cy="${y}" r="6.5" fill="#d9a45a" stroke="#a8743a" stroke-width="0.6"/><circle cx="${x-2}" cy="${y-1.5}" r="0.9" fill="#8a5a2a"/><circle cx="${x+2.2}" cy="${y+1}" r="0.8" fill="#8a5a2a"/><circle cx="${x+0.5}" cy="${y+3}" r="0.7" fill="#8a5a2a"/>`
    +[[-9,3],[8,-4],[6,7],[-6,-6]].map(([a,b])=>`<rect x="${x+a}" y="${y+b}" width="2.2" height="1.6" fill="#f3dc9a" transform="rotate(${a*5} ${x+a} ${y+b})"/>`).join('');
  if(K.id==='seed'){let p='';for(let i=0;i<5;i++){const a=i/5*Math.PI*2-Math.PI/2;p+=`<ellipse cx="${(x+Math.cos(a)*3).toFixed(1)}" cy="${(y-12+Math.sin(a)*3).toFixed(1)}" rx="2.6" ry="1.5" fill="#8a5ad8" transform="rotate(${(a*180/Math.PI).toFixed(0)} ${(x+Math.cos(a)*3).toFixed(1)} ${(y-12+Math.sin(a)*3).toFixed(1)})"/>`;}
    return `<path d="M${x} ${y+2} L${x} ${y-12}" stroke="#4f9a3a" stroke-width="1.1"/><ellipse cx="${x-4}" cy="${y-2}" rx="4" ry="1.6" fill="#5fae46"/><ellipse cx="${x+4}" cy="${y-4}" rx="3.6" ry="1.5" fill="#5fae46"/>${p}<circle cx="${x}" cy="${y-12}" r="1.2" fill="#ffe060"/>`
      +[[-5,4],[3,5],[7,1],[-2,7]].map(([a,b])=>`<ellipse cx="${x+a}" cy="${y+b}" rx="1.4" ry="1" fill="#6b4a2a"/><circle cx="${x+a+1.1}" cy="${y+b}" r="0.55" fill="#fff6e0"/>`).join('');}
  if(K.id==='cicada')return `<ellipse cx="${x-4}" cy="${y-2}" rx="7" ry="2.4" fill="#dfe8ee" opacity=".75" transform="rotate(-18 ${x-4} ${y-2})"/><ellipse cx="${x+4}" cy="${y-2}" rx="7" ry="2.4" fill="#dfe8ee" opacity=".75" transform="rotate(18 ${x+4} ${y-2})"/>`
    +`<ellipse cx="${x}" cy="${y+1}" rx="3.2" ry="5.6" fill="#5a4024"/><ellipse cx="${x}" cy="${y-4.6}" rx="2.8" ry="1.8" fill="#3a2a18"/><circle cx="${x-2.2}" cy="${y-5}" r="0.7" fill="#c8b070"/><circle cx="${x+2.2}" cy="${y-5}" r="0.7" fill="#c8b070"/>`;
  let ap='';for(let i=0;i<6;i++)ap+=`<ellipse cx="${(x+(i%2?1.4:-1.4)).toFixed(1)}" cy="${(y-3-i*2.6).toFixed(1)}" rx="1.1" ry="0.8" fill="#9be06a"/>`;
  return `<path d="M${x} ${y+3} L${x} ${y-22}" stroke="#4f9a3a" stroke-width="1.4"/><ellipse cx="${x+4}" cy="${y-8}" rx="4" ry="1.4" fill="#5fae46" transform="rotate(-25 ${x+4} ${y-8})"/>${ap}`
    +`<g transform="translate(${x-5} ${y-19})"><circle r="2.2" fill="#d83a2a"/><circle cx="-0.8" cy="-0.4" r="0.45" fill="#1a1a1a"/><circle cx="0.9" cy="0.6" r="0.45" fill="#1a1a1a"/><path d="M0 -2.2 L0 2.2" stroke="#1a1a1a" stroke-width="0.3"/></g>`;}
function anSvg1137(K,known,big){
  const P=ANP1137,d=`M${P.n[0]} ${P.n[1]} Q${P.c[0]} ${P.c[1]} ${P.f[0]} ${P.f[1]}`;
  let g=`<rect x="0" y="0" width="100" height="90" fill="${known?'url(#anbg1137)':'#2e2a26'}"/>`;
  if(known){g+=`<defs><linearGradient id="anbg1137" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7aa04e"/><stop offset=".45" stop-color="#9a8452"/><stop offset="1" stop-color="#8a6a42"/></linearGradient></defs>`;
    for(const [a,b,h] of [[8,30,6],[30,8,5],[64,14,7],[92,34,6],[54,84,5],[94,80,6],[6,50,5]])g+=`<path d="M${a} ${b} l-1.2 -${h} M${a} ${b} l1.4 -${h-1} M${a} ${b} l0 -${h+1}" stroke="#4f8a34" stroke-width="0.9" fill="none"/>`;}
  g+=`<path d="${d}" stroke="${known?'#5a3c22':'#4a4440'}" stroke-width="7" fill="none" opacity="${known?0.28:0.6}" stroke-linecap="round"${known?'':' stroke-dasharray="3 3"'}/>`;
  /* 개미집 둔덕 */
  g+=`<ellipse cx="${P.n[0]-2}" cy="${P.n[1]+3}" rx="13" ry="6.5" fill="${known?'#9a744a':'#4a423c'}"/><ellipse cx="${P.n[0]-2}" cy="${P.n[1]+1}" rx="3.2" ry="1.7" fill="${known?'#1e140a':'#2a2420'}"/>`;
  if(known){g+=anFoodSvg1137(K)+`<g class="anAnts">${anAntsSvg1137(K,0)}</g>`;}
  else g+=`<text x="${P.f[0]-6}" y="${P.f[1]+4}" text-anchor="middle" font-size="22" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
  return `<svg viewBox="0 0 100 90" aria-hidden="true" class="${big?'anBigS':''}">${g}</svg>`;}
function anCard1137(x){const K=x.K;
  if(x.known)return `<button class="anC1137 ok${K.rare?' em':''}" data-an1137="${x.i}">${anSvg1137(K,true)}<b>${K.nm}</b><small>${x.c?`따라간 수 ${x.c}번`:'따라갔어요'} · ${K.carry}</small></button>`;
  return `<button class="anC1137 no" data-an1137="${x.i}">${anSvg1137(K,false)}<b>❓ ${K.rare?'아직 못 본 장면':'아직 못 본 행렬'}</b><small>${ANH1137[K.id]||''}</small></button>`;}
function anFmtD1137(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
function renderAn1137(base){try{
  anStop1137();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('at1137on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));anTab1137();const tb=$('#dTabs').querySelector('[data-r="at1137"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=anState1137(),a=typeof ACH_BY!=='undefined'&&ACH_BY.at4,M=ATK1135.length;
  const now1=!s.regOk?'🌍 이 지역엔 개미 행렬이 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 개미 행렬은 낮에 숲 땅 위에서 볼 수 있어요.'
    :s.undone?'🐜 지금 근처 땅 위에 개미 행렬이 있어요! 끝까지 따라가 봐요.'
    :s.place?'🌳 낮에 숲 땅바닥을 잘 살펴봐요. 흙길을 따라 줄지어 가는 개미가 있어요.':'🌳 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="anIntro">🐜 개미 노트 · ${s.kinds}/${M} · 따라간 행렬 ${s.N}개 · 오늘 ${Math.min(s.today,AT_GOAL1135)}/${AT_GOAL1135}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 ${AT_GOAL1135}개 따라가면 🪙${AT_RW1135} ✨1.`}</small>
  <div class="anBar"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="anMs"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 개미 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-an1137go="1">🐜 개미 행렬 찾기</button>':''}</div>
  <div class="anSafe">🌿 개미는 숲을 깨끗하게 치우는 일꾼이에요. 밟지 말고 옆에서 따라가며 보기만 해요.</div></div>`;
  h+=`<div class="anG1137">${s.L.map(anCard1137).join('')}</div>`;
  if(AN1137.big!=null&&s.L[AN1137.big]){const x=s.L[AN1137.big],K=x.K;
    const sub=x.known?[`나르는 것: ${K.carry}`,x.c?`따라간 수 ${x.c}번`:'',x.f?`처음 본 날 ${anFmtD1137(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${ANH1137[K.id]||''}`;
    h+=`<div class="anBig1137 ${x.known?'ok':'no'}" data-anbig="${AN1137.big}">${anSvg1137(K,x.known,true)}<div><b>${x.known?'🐜 '+K.nm:(K.rare?'❓ 아직 못 본 장면':'❓ 아직 못 본 행렬')}<small>${sub}</small></b>
      <p>${x.known?K.fact:K.rare?'낮에 숲 땅 위 개미 행렬을 따라가다 보면 아주 가끔 풀줄기로 올라가는 줄이 있어요. 끝에 무엇이 있는지 따라가 봐요.':'낮에 숲 땅 위를 살펴보세요. 흙길을 따라 줄지어 가는 개미를 만나면 개미집과 먹이, 두 끝까지 따라가 봐요.'}</p>
      <div class="anBtns">${x.known?'<button data-anm1137="1">▶ 개미 행렬 보기</button>':''}<button data-anx1137="1">닫기</button></div></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 개미 행렬 ${s.kinds}/${M} · 따라간 행렬 ${s.N}개`;
  AN1137.opened++;}catch(e){anErr1137(e);}}
{const _rd1137=renderDex;renderDex=function(){document.body.classList.toggle('at1137on',dexReg==='at1137');if(dexReg!=='at1137')anStop1137();
  if(dexReg==='at1137'){renderAn1137(_rd1137);return;}
  _rd1137.apply(this,arguments);try{anTab1137();}catch(e){anErr1137(e);}};}
/* 개미 행렬 보기: 크게 보기 그림 속 개미들이 5초 동안 줄지어 움직여요 */
function anStop1137(){if(AN1137.raf){cancelAnimationFrame(AN1137.raf);AN1137.raf=0;}document.querySelectorAll('.anBig1137.march').forEach(el=>el.classList.remove('march'));}
function anMarch1137(){const b=document.querySelector('.anBig1137.ok');if(!b)return false;anStop1137();AN1137.n.march++;AN1137.anim=performance.now();AN1137.ph=0;b.classList.add('march');try{sfx('tap');}catch(e){}
  const ants=[...b.querySelectorAll('.anA')],reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;let last=performance.now();
  const step=t=>{try{if(!b.isConnected){AN1137.raf=0;return;}const dt=Math.min(0.1,(t-last)/1000);last=t;AN1137.ph=(AN1137.ph+dt*(reduce?0.04:0.11))%1;AN1137.n.frames++;
      for(const el of ants){const a=anAnt1137(+el.dataset.i,AN1137.ph);el.setAttribute('transform',anAntTf1137(a));const c=el.querySelector('.anCarry');if(c)c.style.display=a.back?'inline':'none';}
      if(t-AN1137.anim<5000)AN1137.raf=requestAnimationFrame(step);else{AN1137.raf=0;b.classList.remove('march');}}catch(e){AN1137.raf=0;anErr1137(e);}};
  AN1137.raf=requestAnimationFrame(step);return true;}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='at1137')return;const t=e.target;try{
  const g=t.closest('button[data-an1137go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}AN1137.n.go++;anStop1137();closeDex();goGo1300('at1135');return;}
  const m=t.closest('button[data-anm1137]');if(m){e.stopPropagation();anMarch1137();return;}
  const x=t.closest('button[data-anx1137]');if(x){e.stopPropagation();AN1137.big=null;renderDex();return;}
  const c=t.closest('button[data-an1137]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.an1137;AN1137.big=AN1137.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.anBig1137');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){anErr1137(err);}});
function openAn1137(){try{bagP.classList.remove('open');}catch(e){}AN1137.big=null;AN1137.n.open++;dexReg='at1137';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 움직임도 멈춰요 */
{const _cd1137=closeDex;closeDex=function(){anStop1137();return _cd1137.apply(this,arguments);};}
/* 길잡이 */
{const _gg1137=goGo1300;goGo1300=function(go){if(go==='dex:at1137'){$('#quest').classList.remove('on');G1300.go++;openAn1137();return;}return _gg1137.apply(this,arguments);};}
{const _g1137=goals1300;goals1300=function(){const G=_g1137.apply(this,arguments);try{const s=anState1137();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='atbook1137')){const it={k:'atbook1137',t:`📖 개미 노트 ${s.kinds}/${ATK1135.length}`,sub:'따라간 개미 행렬 그림과 이야기, 못 본 행렬 힌트를 볼 수 있어요',r:s.kinds/ATK1135.length,rw:'',btn:'노트',go:'dex:at1137'};
    let j=-1;for(const k of ['at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){anErr1137(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{AN1137:{get:()=>AN1137,configurable:true},anState1137:{value:anState1137,configurable:true},
  openAn1137:{value:openAn1137,configurable:true},anMarch1137:{value:anMarch1137,configurable:true},goals1137:{value:()=>goals1300(),configurable:true},
  goGo1137:{value:g=>goGo1300(g),configurable:true},closeDex1137:{value:()=>closeDex(),configurable:true},anAnt1137:{value:anAnt1137,configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="an1137s">
#dTabs button.anT1137{background:linear-gradient(135deg,#6a4a2a,#a8743a);color:#fff8ec}#dTabs button.anT1137.on{outline:3px solid #f2d8a8}
body.at1137on .dfl,body.at1137on .fl120,body.at1137on .sl126{display:none!important}
body .anIntro{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#6a4a2a,#9a7a3e)!important;grid-column:1/-1}
body .anIntro small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .anIntro .anBar{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .anIntro .anBar i{display:block;height:100%;background:linear-gradient(90deg,#fff3d8,#f2c46a);border-radius:99px}
body .anIntro .anMs{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .anIntro .anMs span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .anIntro .anMs span.ok{background:#fff3dc;color:#5a3a1a}body .anIntro .anMs span b{display:block;font-size:12px;opacity:.9}
body .anIntro .anMs button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .anIntro .anSafe{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.18);border-radius:var(--r-sm,12px);padding:4px 8px}
.anG1137{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.anC1137{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#fff8ec,#f0dcbc);color:#4a3018;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.anC1137 svg,.anBig1137 svg{width:100%;max-width:120px;height:auto;aspect-ratio:100/90;border-radius:12px}
.anC1137 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#6a4a2a;text-align:center}
.anC1137.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #f2c46a}
.anC1137.no{background:linear-gradient(180deg,#54504a,#3a3632);color:#eee6dc}.anC1137.no small{color:#d4cabe}
.anBig1137{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#fff8ec,#ecd4ae);color:#4a3018;margin-top:8px}
.anBig1137.no{background:linear-gradient(135deg,#4a4640,#2e2a26);color:#f6f0e8}
.anBig1137 svg{flex:0 0 36%;max-width:200px}.anBig1137>div{flex:1 1 auto;min-width:0}
.anBig1137 b{font:17px/1.3 'Jua',sans-serif}.anBig1137 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.anBig1137 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.anBig1137 .anBtns{display:flex;gap:8px;flex-wrap:wrap}
.anBig1137 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#7a5230;color:#fff8ec;font:15px 'Jua',sans-serif}
.anBig1137 button[data-anm1137]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.anBig1137.march svg{box-shadow:0 0 0 3px #f2c46a}
@media (max-height:500px){
body .anIntro{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .anIntro::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-anIntro) .anIntro small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-anIntro) .anIntro .anSafe{display:none}
body:not(.ibo-anIntro) .anIntro .anBar{display:none}
body.ibo-anIntro .anIntro::after{content:'▴'}
.anG1137{grid-template-columns:repeat(4,minmax(0,1fr))}.anC1137{padding:6px 4px 8px;font-size:14px}.anC1137 svg{max-width:84px}.anC1137 small{font-size:11.5px}
}
@media (max-width:520px){.anG1137{grid-template-columns:repeat(2,minmax(0,1fr))}.anBig1137{flex-direction:column;align-items:stretch}.anBig1137 svg{max-width:none;width:auto;height:180px;max-height:180px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.anIntro'))return;document.body.classList.toggle('ibo-anIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
