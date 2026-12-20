/* ================= v1.134 거미줄 노트 (🕸️ 숲속 거미줄 관찰 이어서, C4) =================
   - v1.133에서 숲 나무 옆 거미줄을 살펴보게 했지만, 본 거미줄은 알림과 길잡이 n/4로만 잠깐 보였어요.
     어떤 그물을 봤는지, 아직 못 본 그물은 무엇인지 다시 볼 곳이 없었어요(허물 상자 v1.127과 같은 문제).
   - 도감 맨 끝에 '🕸️ 거미줄' 탭(거미줄을 한 번이라도 살펴본 뒤 나타나요): 4칸(호랑거미·무당거미·산왕거미 그물 + 그물을 짜는 거미).
     · 본 그물: 그물 그림(호랑거미는 X자 하얀 띠, 무당거미는 크고 촘촘한 금빛, 산왕거미는 가장자리에 숨은 거미) + 이름 + 본 수(v1.134부터 셈)
     · 아직 못 본 칸: 어두운 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 거미줄 노트 n/4 막대, 살펴본 거미줄 n개, 오늘 n/4, 지금 상태(근처 거미줄 / 밤 / 거미 없는 지역 / 낮에 나무 옆 살피기),
       근처에 안 본 거미줄이 있으면 '🕸️ 거미줄 찾기' 버튼, 거미줄 박사 업적 칸, '거미줄은 보기만 해요' 줄.
   - 카드를 누르면 크게 보기(그림·이야기·거미 이름·그물 크기·처음 본 날·본 수). 크게 보기에서 '▶ 그물 짜는 순서'를 누르면
     세로줄(바퀴살) → 가로줄(빙글빙글) 순서로 그물이 그려져요(본 그물만).
   - 길잡이 '📖 거미줄 노트 n/4'(1가지 이상 보고 다 보기 전).
   - 저장: 형식 v13 그대로. save.trk.wb1133에 '본 수' c{종류:n}을 v1.134부터 채워요(처음 본 날은 v1.133의 k에 이미 있어요). 탭을 열어도 저장 안 해요.
*/
const WN1134={opened:0,big:null,force:false,err:null,anim:0,n:{go:0,open:0,draw:0}};
const WNH1134={tiger:'가운데에 하얀 X자 띠가 있는 그물 · 숲 나무 옆에서 흔해요',joro:'아주 크고 촘촘한 금빛 그물 · 숲에서 찾아봐요',
  garden:'거미가 가장자리에 숨어 있는 그물 · 가까이 가면 가운데로 달려와요',spin:'아주 가끔 · 거미가 지금 그물을 짜고 있어요'};
const WNS1134={tiger:'보통',joro:'가장 커요',garden:'조금 작아요',spin:'보통'};
const WNG1134={tiger:{nr:16,tu:7,R:30,silk:'#ffffff',sp:'#f2d02a',band:'#1e1a12'},joro:{nr:26,tu:12,R:37,silk:'#ffe9a0',sp:'#e6c845',band:'#234856'},
  garden:{nr:14,tu:6,R:28,silk:'#ffffff',sp:'#9a6a40',band:'#4a3018'},spin:{nr:16,tu:7,R:30,silk:'#ffffff',sp:'#f2d02a',band:'#1e1a12'}};
function wnErr1134(e){if(!WN1134.err){WN1134.err=String(e&&e.stack||e);console.warn('wn1134',e);}}
/* 본 수: 살펴볼 때만 채움 */
{const _ra1134=wbRecAdd1133;wbRecAdd1133=function(K){const res=_ra1134.apply(this,arguments);
  try{const o=res&&res.o;if(o&&K&&K.id){if(!o.c||typeof o.c!=='object')o.c={};o.c[K.id]=(+o.c[K.id]||0)+1;}}catch(e){wnErr1134(e);}
  return res;};}
function wnRegOk1134(){try{return csRegOk1126();}catch(e){return false;}}
/* 읽기만 */
function wnState1134(){const r=wbRec1133()||{};const L=WBK1133.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,unseen=0;try{for(const s of WB1133.list){near++;if(!s.obs)unseen++;}}catch(e){}
  let place=false;try{place=wbPlaceOk1133();}catch(e){}
  return{L,kinds:L.filter(x=>x.known).length,N:wbN1133(),today:wbToday1133(),bonus:wbBonusToday1133(),near,unseen,place,regOk:wnRegOk1134(),night:!!isNight,all:L.every(x=>x.known)};}
function wnShow1134(){try{return WN1134.force||wbKinds1133()>0;}catch(e){return false;}}
function wnTab1134(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="wb1134"]')||!wnShow1134())return;const s=wnState1134();
  tb.insertAdjacentHTML('beforeend',`<button data-r="wb1134" class="wnT1134${dexReg==='wb1134'?' on':''}">🕸️ 거미줄<small>${s.kinds}/${WBK1133.length}</small></button>`);}
/* 그물 그림(SVG). 같은 종류는 늘 같은 모양(난수 없음). big=true면 그리는 순서 애니메이션용 class를 붙여요 */
function wnSvg1134(K,known,big){const G=WNG1134[K.id],cx=50,cy=44,nr=G.nr,R0=G.R,silk=known?G.silk:'#6a7a78',spin=K.id==='spin';
  const ang=[],rr=[];for(let i=0;i<nr;i++){ang.push(i/nr*Math.PI*2+Math.sin(i*2.3)*0.05);rr.push(R0*(0.9+0.1*Math.cos(i*1.7)));}
  const P=(a,r)=>`${(cx+Math.cos(a)*r).toFixed(1)} ${(cy+Math.sin(a)*r).toFixed(1)}`;
  let rad='';for(let i=0;i<nr;i++)rad+=`M${P(ang[i],1.5)} L${P(ang[i],rr[i])} `;
  let rim='M'+P(ang[0],rr[0]);for(let i=1;i<=nr;i++)rim+=' L'+P(ang[i%nr],rr[i%nr]);
  const tot=G.tu*nr,upto=spin?Math.floor(tot*0.62):tot;let spi='',ex=cx,ey=cy;
  for(let k=0;k<=upto;k++){const i=k%nr,f=k/tot,r=(0.16+0.76*f)*rr[i],x=cx+Math.cos(ang[i])*r,y=cy+Math.sin(ang[i])*r;spi+=(k?' L':'M')+x.toFixed(1)+' '+y.toFixed(1);ex=x;ey=y;}
  const sw=K.id==='joro'?0.55:0.7;
  let g=`<rect x="0" y="0" width="100" height="90" fill="${known?'url(#wnbg1134)':'#2a302f'}"/>`;
  g+=known?`<defs><linearGradient id="wnbg1134" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f5a3a"/><stop offset="1" stop-color="#183424"/></linearGradient></defs>`
    +`<path d="M4 0 Q8 45 3 90" stroke="#5e432b" stroke-width="6" fill="none"/>`:'';
  /* 매는 실 */
  g+=`<path d="M${P(Math.PI*0.82,rr[0]*0.93)} L6 ${cy-12} M${P(Math.PI*1.18,rr[0]*0.93)} L6 ${cy+10} M${P(Math.PI*1.5,rr[0]*0.93)} L${cx} 88 M${P(Math.PI*0.45,rr[0]*0.9)} L${cx+20} 0" stroke="${silk}" stroke-width="0.5" opacity=".7" fill="none"/>`;
  g+=`<path class="wnRad" d="${rad}${rim}" stroke="${silk}" stroke-width="${sw}" fill="none" opacity="${known?0.95:0.6}" pathLength="100"/>`;
  g+=`<path class="wnSpi" d="${spi}" stroke="${silk}" stroke-width="${sw}" fill="none" opacity="${known?0.9:0.5}" pathLength="100"/>`;
  if(known&&K.id==='tiger'){let z='';for(const a of [Math.PI/4,Math.PI*3/4,Math.PI*5/4,Math.PI*7/4]){const ca=Math.cos(a),sa=Math.sin(a),px=-sa,py=ca;let d='';
      for(let j=0;j<=7;j++){const t=R0*(0.12+0.5*j/7),o=(j%2?1.6:-1.6);d+=(j?' L':'M')+(cx+ca*t+px*o).toFixed(1)+' '+(cy+sa*t+py*o).toFixed(1);}z+=d+' ';}
    g+=`<path class="wnZig" d="${z}" stroke="#ffffff" stroke-width="2.2" fill="none" stroke-linejoin="round"/>`;}
  if(known){/* 이슬 */let dw='';for(let k=0;k<14;k++){const i=(k*7)%nr,r=rr[i]*(0.3+((k*37)%60)/100);dw+=`<circle cx="${(cx+Math.cos(ang[i])*r).toFixed(1)}" cy="${(cy+Math.sin(ang[i])*r+0.6).toFixed(1)}" r="0.9"/>`;}
    g+=`<g class="wnDew" fill="#eefcff" opacity=".85">${dw}</g>`;
    /* 거미: 머리 아래·배 위 */
    let sx=cx,sy=cy,rot=0;if(K.id==='garden'){const a=Math.PI*1.25;sx=cx+Math.cos(a)*rr[0]*0.86;sy=cy+Math.sin(a)*rr[0]*0.86;rot=-45;}else if(spin){sx=ex;sy=ey;rot=Math.atan2(ey-cy,ex-cx)*180/Math.PI+90;}
    const big1=K.id==='joro'?1.25:1,ay=K.id==='joro'?5.2:3.6,ax=K.id==='joro'?2.2:K.id==='garden'?3.4:2.8,ll=K.id==='joro'?9:K.id==='garden'?5:6.5;
    let legs='';for(const s of [-1,1])for(const dg of [-72,-38,14,52]){const f=dg*Math.PI/180,l=ll*(dg===-72?1.15:dg===52?1.05:0.85);legs+=`M0 1.6 L${(Math.cos(f)*s*l*0.6).toFixed(1)} ${(1.6+Math.sin(f)*l*0.6).toFixed(1)} L${(Math.cos(f)*s*l).toFixed(1)} ${(1.6+Math.sin(f)*l+2).toFixed(1)} `;}
    g+=`<g class="wnSp" transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${big1})"><path d="${legs}" stroke="${G.band}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`
      +`<ellipse cx="0" cy="-${(ay*0.55).toFixed(1)}" rx="${ax}" ry="${ay}" fill="${G.sp}"/>`
      +(K.id!=='garden'?`<path d="M-${(ax*0.9).toFixed(1)} -${(ay*0.7).toFixed(1)} H${(ax*0.9).toFixed(1)} M-${ax} -${(ay*0.25).toFixed(1)} H${ax} M-${(ax*0.8).toFixed(1)} ${(ay*0.2).toFixed(1)} H${(ax*0.8).toFixed(1)}" stroke="${G.band}" stroke-width="0.9"/>`:`<path d="M0 -${(ay*1.2).toFixed(1)} L0 0" stroke="#e8d0a0" stroke-width="0.8"/>`)
      +`<ellipse cx="0" cy="1.8" rx="1.6" ry="1.9" fill="${G.band}"/></g>`;}
  else g+=`<text x="50" y="52" text-anchor="middle" font-size="22" fill="#cfd8d4" font-family="Jua,sans-serif">?</text>`;
  return `<svg viewBox="0 0 100 90" aria-hidden="true" class="${big?'wnBigS':''}">${g}</svg>`;}
function wnCard1134(x){const K=x.K;
  if(x.known)return `<button class="wnC1134 ok${K.rare?' em':''}" data-wn1134="${x.i}">${wnSvg1134(K,true)}<b>${K.nm}</b><small>${x.c?`본 수 ${x.c}번`:'봤어요'} · ${K.sp}</small></button>`;
  return `<button class="wnC1134 no" data-wn1134="${x.i}">${wnSvg1134(K,false)}<b>❓ ${K.rare?'아직 못 본 장면':'아직 못 본 그물'}</b><small>${WNH1134[K.id]||''}</small></button>`;}
function wnFmtD1134(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
function renderWn1134(base){try{
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('wb1134on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));wnTab1134();const tb=$('#dTabs').querySelector('[data-r="wb1134"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=wnState1134(),a=typeof ACH_BY!=='undefined'&&ACH_BY.wb4,M=WBK1133.length;
  const now1=!s.regOk?'🌍 이 지역엔 거미줄이 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 거미줄은 낮에 이슬이 반짝일 때 잘 보여요.'
    :s.unseen?`🕸️ 지금 근처 나무 옆에 거미줄이 ${s.unseen}개 있어요!`
    :s.place?'🌳 낮에 둘레 나무 옆을 잘 살펴봐요. 이슬이 반짝이는 곳에 거미줄이 있어요.':'🌳 숲 땅 위에서 나무 옆을 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="wnIntro">🕸️ 거미줄 노트 · ${s.kinds}/${M} · 살펴본 거미줄 ${s.N}개 · 오늘 ${Math.min(s.today,WB_GOAL1133)}/${WB_GOAL1133}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 ${WB_GOAL1133}개 살펴보면 🪙${WB_RW1133} ✨1.`}</small>
  <div class="wnBar"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="wnMs"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 거미줄 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.unseen&&s.place&&!s.night?'<button data-wn1134go="1">🕸️ 거미줄 찾기</button>':''}</div>
  <div class="wnSafe">🌿 거미는 해충을 잡아 주는 고마운 친구예요. 거미줄은 망가뜨리지 말고 보기만 해요.</div></div>`;
  h+=`<div class="wnG1134">${s.L.map(wnCard1134).join('')}</div>`;
  if(WN1134.big!=null&&s.L[WN1134.big]){const x=s.L[WN1134.big],K=x.K;
    const sub=x.known?[`거미: ${K.sp}`,`그물 크기: ${WNS1134[K.id]}`,x.c?`본 수 ${x.c}번`:'',x.f?`처음 본 날 ${wnFmtD1134(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${WNH1134[K.id]||''}`;
    h+=`<div class="wnBig1134 ${x.known?'ok':'no'}" data-wnbig="${WN1134.big}">${wnSvg1134(K,x.known,true)}<div><b>${x.known?'🕸️ '+K.nm:(K.rare?'❓ 아직 못 본 장면':'❓ 아직 못 본 그물')}<small>${sub}</small></b>
      <p>${x.known?K.fact:K.rare?'낮에 숲 나무 옆을 살피다 보면 아주 가끔 거미가 그물을 짜고 있어요. 바퀴살부터 빙글빙글 짜는 모습을 지켜봐요.':'낮에 숲 나무 옆을 살펴보세요. 이슬이 반짝이는 곳에 가까이(3걸음쯤) 가면 살펴볼 수 있어요.'}</p>
      <div class="wnBtns">${x.known?'<button data-wnd1134="1">▶ 그물 짜는 순서</button>':''}<button data-wnx1134="1">닫기</button></div></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 거미줄 ${s.kinds}/${M} · 살펴본 거미줄 ${s.N}개`;
  WN1134.opened++;}catch(e){wnErr1134(e);}}
{const _rd1134=renderDex;renderDex=function(){document.body.classList.toggle('wb1134on',dexReg==='wb1134');if(dexReg==='wb1134'){renderWn1134(_rd1134);return;}
  _rd1134.apply(this,arguments);try{wnTab1134();}catch(e){wnErr1134(e);}};}
/* 그물 짜는 순서: 세로줄(바퀴살) 1.6초 → 가로줄(나선) 2.6초 */
function wnDraw1134(){const b=document.querySelector('.wnBig1134.ok');if(!b)return false;WN1134.n.draw++;WN1134.anim=performance.now();
  b.classList.remove('draw');void b.offsetWidth;b.classList.add('draw');try{sfx('tap');}catch(e){}
  setTimeout(()=>{try{if(performance.now()-WN1134.anim>=4300)document.querySelectorAll('.wnBig1134.draw').forEach(el=>el.classList.remove('draw'));}catch(e){}},4400);return true;}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='wb1134')return;const t=e.target;try{
  const g=t.closest('button[data-wn1134go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}WN1134.n.go++;closeDex();goGo1300('wb1133');return;}
  const d=t.closest('button[data-wnd1134]');if(d){e.stopPropagation();wnDraw1134();return;}
  const x=t.closest('button[data-wnx1134]');if(x){e.stopPropagation();WN1134.big=null;renderDex();return;}
  const c=t.closest('button[data-wn1134]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.wn1134;WN1134.big=WN1134.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.wnBig1134');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){wnErr1134(err);}});
function openWn1134(){try{bagP.classList.remove('open');}catch(e){}WN1134.big=null;WN1134.n.open++;dexReg='wb1134';openDex();try{tabShow1350();}catch(e){}}
/* 길잡이 */
{const _gg1134=goGo1300;goGo1300=function(go){if(go==='dex:wb1134'){$('#quest').classList.remove('on');G1300.go++;openWn1134();return;}return _gg1134.apply(this,arguments);};}
{const _g1134=goals1300;goals1300=function(){const G=_g1134.apply(this,arguments);try{const s=wnState1134();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='wnbook1134')){const it={k:'wnbook1134',t:`📖 거미줄 노트 ${s.kinds}/${WBK1133.length}`,sub:'본 거미줄 그림과 이야기, 못 본 그물 힌트를 볼 수 있어요',r:s.kinds/WBK1133.length,rw:'',btn:'노트',go:'dex:wb1134'};
    let j=-1;for(const k of ['wb1133','csbox1127','cs1126']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){wnErr1134(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{WN1134:{get:()=>WN1134,configurable:true},wnState1134:{value:wnState1134,configurable:true},
  openWn1134:{value:openWn1134,configurable:true},wnDraw1134:{value:wnDraw1134,configurable:true},goals1134:{value:()=>goals1300(),configurable:true},
  goGo1134:{value:g=>goGo1300(g),configurable:true},closeDex1134:{value:()=>closeDex(),configurable:true},wbRecAdd1134:{value:k=>wbRecAdd1133(WBI1133[k]),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="wn1134s">
#dTabs button.wnT1134{background:linear-gradient(135deg,#1f4a3a,#3f7a8a);color:#effcff}#dTabs button.wnT1134.on{outline:3px solid #bfe8f2}
body.wb1134on .dfl,body.wb1134on .fl120,body.wb1134on .sl126{display:none!important}
body .wnIntro{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#1f4a3a,#3a7a86)!important;grid-column:1/-1}
body .wnIntro small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .wnIntro .wnBar{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .wnIntro .wnBar i{display:block;height:100%;background:linear-gradient(90deg,#e8fbff,#8fd4e8);border-radius:99px}
body .wnIntro .wnMs{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .wnIntro .wnMs span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .wnIntro .wnMs span.ok{background:#e6f8ff;color:#1f4a3a}body .wnIntro .wnMs span b{display:block;font-size:12px;opacity:.9}
body .wnIntro .wnMs button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .wnIntro .wnSafe{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.18);border-radius:var(--r-sm,12px);padding:4px 8px}
.wnG1134{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.wnC1134{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#f2fbf6,#d6ece2);color:#1f4034;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.wnC1134 svg,.wnBig1134 svg{width:100%;max-width:120px;height:auto;aspect-ratio:100/90;border-radius:12px}
.wnC1134 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#3e6456;text-align:center}
.wnC1134.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #8fd4e8}
.wnC1134.no{background:linear-gradient(180deg,#4a5452,#323a38);color:#e2ecea}.wnC1134.no small{color:#c4d2ce}
.wnBig1134{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#f2fbf6,#cfe8dc);color:#1f4034;margin-top:8px}
.wnBig1134.no{background:linear-gradient(135deg,#3e4846,#262e2c);color:#eef6f4}
.wnBig1134 svg{flex:0 0 36%;max-width:200px}.wnBig1134>div{flex:1 1 auto;min-width:0}
.wnBig1134 b{font:17px/1.3 'Jua',sans-serif}.wnBig1134 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.wnBig1134 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.wnBig1134 .wnBtns{display:flex;gap:8px;flex-wrap:wrap}
.wnBig1134 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#2f6a5a;color:#f0fff8;font:15px 'Jua',sans-serif}
.wnBig1134 button[data-wnd1134]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.wnBig1134.draw .wnRad{stroke-dasharray:100;stroke-dashoffset:100;animation:wnRad1134 1.6s ease-out forwards}
.wnBig1134.draw .wnSpi{stroke-dasharray:100;stroke-dashoffset:100;animation:wnSpi1134 2.6s 1.6s linear forwards}
.wnBig1134.draw .wnZig,.wnBig1134.draw .wnDew{opacity:0;animation:wnFade1134 .4s 4.2s forwards}
.wnBig1134.draw .wnSp{opacity:.35}
@keyframes wnRad1134{to{stroke-dashoffset:0}}@keyframes wnSpi1134{to{stroke-dashoffset:0}}@keyframes wnFade1134{to{opacity:.9}}
@media (max-height:500px){
body .wnIntro{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .wnIntro::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-wnIntro) .wnIntro small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-wnIntro) .wnIntro .wnSafe{display:none}
body:not(.ibo-wnIntro) .wnIntro .wnBar{display:none}
body.ibo-wnIntro .wnIntro::after{content:'▴'}
.wnG1134{grid-template-columns:repeat(4,minmax(0,1fr))}.wnC1134{padding:6px 4px 8px;font-size:14px}.wnC1134 svg{max-width:84px}.wnC1134 small{font-size:11.5px}
}
@media (max-width:520px){.wnG1134{grid-template-columns:repeat(2,minmax(0,1fr))}.wnBig1134{flex-direction:column;align-items:stretch}.wnBig1134 svg{max-width:none;max-height:180px}}
@media (prefers-reduced-motion:reduce){.wnBig1134.draw .wnRad,.wnBig1134.draw .wnSpi{animation-duration:.01s;animation-delay:0s}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.wnIntro'))return;document.body.classList.toggle('ibo-wnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
