/* ================= v1.145 잠자리 노트 (🪷 잠자리 알 낳기 관찰 이어서, C4) =================
   - v1.144에서 숲 속 작은 연못 위 잠자리가 꼬리로 물을 몇 번 톡톡 치는지 세어 맞히게 했지만, 본 잠자리는 알림과 길잡이 n/2로만 잠깐 보였어요.
     어떤 잠자리를 봤는지, 아직 못 본 잠자리는 무엇인지 다시 볼 곳이 없었어요(소금쟁이 노트 v1.143과 같은 문제).
   - 도감 맨 끝에 '🪷 잠자리' 탭(잠자리 알 낳기를 한 번이라도 맞힌 뒤 나타나요): 4칸(밀잠자리·고추잠자리·된장잠자리 + 장수잠자리).
     · 본 잠자리: 옆에서 본 연못 위에 잠자리가 날고, 꼬리 끝 아래 물에 작은 물결이 있는 그림 + 이름 + 본 수
     · 아직 못 본 칸: 어두운 잠자리 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 잠자리 노트 n/4 막대, 관찰한 연못 n곳, 오늘 n/2, 지금 상태(근처 연못 / 밤 / 잠자리 없는 지역 / 낮에 숲 땅 살피기),
       근처에 아직 관찰 안 한 연못이 있으면 '🪷 잠자리 연못 찾기' 버튼, 잠자리 알 낳기 박사 업적 칸, 지금까지 센 톡톡 수(연못 하나에 평균 몇 번) 줄.
   - 카드를 누르면 크게 보기(그림·이야기·이름·본 수·처음 본 날·알 → 학배기 → 날개돋이 한 줄). 크게 보기에서 '▶ 톡톡 알 낳기 보기'를 누르면
     잠자리가 꼬리로 물을 세 번 톡·톡·톡 치고, 칠 때마다 물결이 퍼지고 알이 가라앉고 1·2·3 숫자가 나와요(5초, 본 잠자리만).
   - 길잡이 '📖 잠자리 노트 n/4'(1가지 이상 보고 다 보기 전).
   - 저장: 형식 v13 그대로. v1.144의 save.trk.df1144 {k:처음 본 날, c:본 수, N, e:센 톡톡 수, w:틀린 수}를 읽기만 해요. 탭을 열어도 저장 안 해요.
*/
const DN1145={opened:0,big:null,force:false,err:null,playT:0,tm:0,n:{go:0,open:0,play:0}};
const DNH1145={shiokara:'하늘색 몸 · 숲 속 작은 연못에서 흔해요',red:'빨간 몸 · 연못 위를 낮게 날며 알을 낳아요',
  wander:'노란 몸 · 먼 바다를 건너오는 여행 잠자리예요',giant:'아주 가끔 · 아주 커다란 잠자리가 연못에 알을 낳으러 와요'};
const DNX1145=46,DNY1145=40,DNW1145=60;/* 잠자리 몸 가운데(그림 좌표)와 물 높이 */
function dnErr1145(e){if(!DN1145.err){DN1145.err=String(e&&e.stack||e);console.warn('dn1145',e);}}
function dnRegOk1145(){try{return csRegOk1126();}catch(e){return false;}}
function dnHex1145(c){return '#'+(c>>>0).toString(16).padStart(6,'0');}
function dnSc1145(K){return 1.45*(K.sz||1);}
/* 꼬리 끝이 물에 닿을 때(25도 기울고 --dy만큼 내려옴)의 그림 좌표 */
function dnTip1145(K){const sc=dnSc1145(K),a=25*Math.PI/180,tx=17.5*Math.cos(a),ty=17.5*Math.sin(a);return{x:DNX1145+sc*tx,dy:(DNW1145-DNY1145)/sc-ty,sc};}
/* 읽기만 */
function dnState1145(){const r=dfRec1144()||{};const L=DFK1144.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of DF1144.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=dfPlaceOk1144();}catch(e){}
  const N=dfN1144(),e=+r.e||0,w=+r.w||0;
  return{L,kinds:L.filter(x=>x.known).length,N,e,w,avg:N&&e?Math.round(e/N*10)/10:0,today:dfToday1144(),bonus:dfBonusToday1144(),near,undone,place,regOk:dnRegOk1145(),night:!!isNight,all:L.every(x=>x.known)};}
function dnShow1145(){try{return DN1145.force||dfKinds1144()>0;}catch(e){return false;}}
function dnTab1145(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="df1145"]')||!dnShow1145())return;const s=dnState1145();
  tb.insertAdjacentHTML('beforeend',`<button data-r="df1145" class="dnT1145${dexReg==='df1145'?' on':''}">🪷 잠자리<small>${s.kinds}/${DFK1144.length}</small></button>`);}
/* 옆에서 본 잠자리 한 마리(머리 = 왼쪽, 몸 이음매 = 0,0, 꼬리 끝 = x 17.5) */
function dnFly1145(K,known){const ab=known?dnHex1145(K.ab):'none',th=known?dnHex1145(K.th):'none',ey=known?dnHex1145(K.eye):'none',st=known?'#1e1812':'#8a8278',
  da=known?'':' stroke-dasharray="1.4 1.2"',sw=known?0.35:0.5,wf=known?'#e6f2ff':'none',wo=known?' fill-opacity=".62"':'',ws=known?'#8fb0c4':'#8a8278';
  let g=`<g class="dnW1145"><ellipse cx="-2.2" cy="-6.6" rx="6.4" ry="1.8" transform="rotate(-48 -2.2 -6.6)" fill="${wf}"${wo} stroke="${ws}" stroke-width=".3"${da}/>`+
    `<ellipse cx="0.2" cy="-4.9" rx="6.6" ry="2.2" transform="rotate(-32 0.2 -4.9)" fill="${wf}"${wo} stroke="${ws}" stroke-width=".3"${da}/></g>`;
  if(known)g+=`<path d="M-7 2 L-9 5.2 M-6 2.4 L-6.6 5.6 M-5 2.2 L-3.6 5.2" stroke="${st}" stroke-width=".35" fill="none"/>`;
  g+=`<rect x="-2.5" y="-0.9" width="20" height="1.8" rx="0.9" fill="${ab}" stroke="${st}" stroke-width="${sw}"${da}/>`;
  if(known){if(K.id==='shiokara')g+=`<rect x="13" y="-0.9" width="4.5" height="1.8" rx="0.9" fill="#2a2a26"/>`;
    if(K.stripe)for(let i=0;i<6;i++)g+=`<rect x="${(-0.6+i*3).toFixed(1)}" y="-0.9" width="1" height="1.8" fill="${dnHex1145(K.stripe)}"/>`;
    for(let i=1;i<8;i++)g+=`<path d="M${(-2.5+i*2.5).toFixed(1)} -0.9 v1.8" stroke="${st}" stroke-width=".2" opacity=".45"/>`;
    g+=`<path d="M17.3 0 l1.4 -0.6 M17.3 0 l1.4 0.6" stroke="${st}" stroke-width=".3"/>`;}
  g+=`<ellipse cx="-6" cy="0.2" rx="3.8" ry="2.6" fill="${th}" stroke="${st}" stroke-width="${sw}"${da}/>`;
  g+=`<circle cx="-11" cy="-0.4" r="2.4" fill="${ey}" stroke="${st}" stroke-width="${sw}"${da}/>`;
  if(known)g+=`<circle cx="-11.8" cy="-1.3" r=".7" fill="#ffffff" opacity=".55"/>`;
  return g;}
function dnSvg1145(K,known,big){const T1=dnTip1145(K),tx=T1.x.toFixed(1);
  let g='';
  if(known)g+=`<defs><linearGradient id="dnsk1145" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe2f4"/><stop offset="1" stop-color="#eaf6e4"/></linearGradient>
<linearGradient id="dnwt1145" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ab4cc"/><stop offset="1" stop-color="#3e7896"/></linearGradient></defs>`;
  g+=`<rect x="0" y="0" width="100" height="${DNW1145}" fill="${known?'url(#dnsk1145)':'#2a2e30'}"/>`;
  g+=`<rect x="0" y="${DNW1145}" width="100" height="${90-DNW1145}" fill="${known?'url(#dnwt1145)':'#30383c'}"/>`;
  g+=`<path d="M0 ${DNW1145} H100" stroke="${known?'#e8f6fb':'#566068'}" stroke-width=".8"${known?' opacity=".7"':' stroke-dasharray="3 3"'}/>`;
  /* 갈대(양쪽 물가) + 부들 이삭 */
  const rc=known?'#6a8a3a':'#48443e',hc=known?'#7a4a26':'#48443e';
  for(const [x,h,l] of [[5,40,-2],[9,46,1.5],[13,34,-1],[88,38,1],[92,46,-1.5],[96,32,2]]){g+=`<path d="M${x} ${DNW1145+2} q${l} -${h/2} ${l*1.6} -${h}" stroke="${rc}" stroke-width="1.1" fill="none"/>`;
    if(h>36)g+=`<ellipse cx="${(x+l*1.6).toFixed(1)}" cy="${DNW1145+2-h+3}" rx="1.3" ry="3.4" fill="${hc}"/>`;}
  if(known){for(const [a,r] of [[30,5],[58,4]])g+=`<ellipse cx="${a}" cy="${DNW1145+3}" rx="${r}" ry="1.3" fill="#4e9a3a" stroke="#3a7a2a" stroke-width=".4"/>`;
    g+=`<ellipse cx="${tx}" cy="${DNW1145+0.6}" rx="3.4" ry="1" fill="none" stroke="#ffffff" stroke-width=".5" opacity=".55"/><ellipse cx="${tx}" cy="${DNW1145+0.6}" rx="6.4" ry="1.8" fill="none" stroke="#ffffff" stroke-width=".4" opacity=".3"/>`;}
  /* 톡톡 보기 때만: 물결 고리·가라앉는 알·1 2 3 숫자 */
  if(known&&big){for(let i=0;i<3;i++){const d=(0.9+i*1.4).toFixed(1);
      g+=`<ellipse class="dnRg1145" cx="${tx}" cy="${DNW1145+0.6}" rx="3" ry="1" fill="none" stroke="#ffffff" stroke-width="1" vector-effect="non-scaling-stroke" style="animation-delay:${d}s"/>`;
      g+=`<circle class="dnEg1145" cx="${(T1.x+(i-1)*1.2).toFixed(1)}" cy="${DNW1145+1.5}" r=".9" fill="#f4ecc8" stroke="#9a8a5a" stroke-width=".25" style="animation-delay:${d}s"/>`;
      g+=`<text class="dnNo1145 n${i+1}" x="${30+i*10}" y="84" text-anchor="middle" font-size="8" fill="#ffffff" stroke="#1e4a62" stroke-width=".6" paint-order="stroke" font-family="Jua,sans-serif">${i+1}</text>`;}}
  const sc=T1.sc.toFixed(2);
  g+=`<g transform="translate(${DNX1145} ${DNY1145}) scale(${sc})"><g class="dnM1145" style="--dy:${T1.dy.toFixed(1)}px">${dnFly1145(K,known)}</g></g>`;
  if(!known)g+=`<text x="50" y="80" text-anchor="middle" font-size="18" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
  return `<svg viewBox="0 0 100 90" aria-hidden="true" class="${big?'dnBigS1145':''}">${g}</svg>`;}
function dnCard1145(x){const K=x.K;
  if(x.known)return `<button class="dnC1145 ok${K.rare?' em':''}" data-dn1145="${x.i}">${dnSvg1145(K,true)}<b>${K.nm}</b><small>${x.c?`${x.c}번 관찰`:'관찰했어요'} · 꼬리 톡톡</small></button>`;
  return `<button class="dnC1145 no" data-dn1145="${x.i}">${dnSvg1145(K,false)}<b>❓ 아직 못 본 잠자리</b><small>${DNH1145[K.id]||''}</small></button>`;}
function dnFmtD1145(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
function renderDn1145(base){try{
  dnStop1145();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('df1145on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));dnTab1145();const tb=$('#dTabs').querySelector('[data-r="df1145"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=dnState1145(),a=typeof ACH_BY!=='undefined'&&ACH_BY.df4,M=DFK1144.length;
  const now1=!s.regOk?'🌍 이 지역엔 잠자리 연못이 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 잠자리는 낮에 연못 위를 날며 알을 낳아요.'
    :s.undone?'🪷 지금 근처 작은 연못에 잠자리가 있어요! 가까이 가서 꼬리로 몇 번 톡톡 치는지 세어 봐요.'
    :s.place?'🌳 낮에 숲 속 작은 연못을 찾아봐요. 잠자리가 꼬리로 톡톡 알을 낳아요.':'🌳 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="dnIntro1145">🪷 잠자리 노트 · ${s.kinds}/${M} · 관찰한 연못 ${s.N}곳 · 오늘 ${Math.min(s.today,DF_GOAL1144)}/${DF_GOAL1144}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 ${DF_GOAL1144}곳 관찰하면 🪙${DF_RW1144} ✨1.`}</small>
  <div class="dnBar1145"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="dnMs1145"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 잠자리 알 낳기 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-dn1145go="1">🪷 잠자리 연못 찾기</button>':''}</div>
  <div class="dnSafe1145">🪷 연못 ${DF_NEAR1144}m 안에 가면 이름표가 '알 낳기 지켜보기' 버튼이 돼요.${s.e?` 지금까지 센 톡톡 ${s.e}번(연못 하나에 평균 ${s.avg}번).`:''}${s.w?` 다시 세어 본 적 ${s.w}번.`:''}</div></div>`;
  h+=`<div class="dnG1145">${s.L.map(dnCard1145).join('')}</div>`;
  if(DN1145.big!=null&&s.L[DN1145.big]){const x=s.L[DN1145.big],K=x.K;
    const sub=x.known?[x.c?`${x.c}번 관찰`:'',x.f?`처음 본 날 ${dnFmtD1145(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${DNH1145[K.id]||''}`;
    h+=`<div class="dnBig1145 ${x.known?'ok':'no'}" data-dnbig="${DN1145.big}">${dnSvg1145(K,x.known,true)}<div><b>${x.known?'🪷 '+K.nm:'❓ 아직 못 본 잠자리'}<small>${sub}</small></b>
      <p>${x.known?K.fact:K.rare?'낮에 숲 속 작은 연못을 찾아다니다 보면 아주 가끔 커다란 잠자리가 알을 낳으러 와요. 꼬리로 몇 번 콕콕 하는지 세어 봐요.':`낮에 숲 속 작은 연못을 찾아요. ${DF_NEAR1144}m 안에 가서 알 낳기 지켜보기를 누르고, 꼬리로 몇 번 톡톡 치는지 세어 맞혀요.`}</p>
      ${x.known?'<div class="dnLife1145"><span>🥚 알</span><i>→</i><span>🐛 학배기<small>물속 1년</small></span><i>→</i><span>🪽 날개돋이</span><i>→</i><span>🪷 잠자리</span></div>':''}
      <div class="dnBtns1145">${x.known?'<button data-dnp1145="1">▶ 톡톡 알 낳기 보기</button>':''}<button data-dnx1145="1">닫기</button></div></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 잠자리 ${s.kinds}/${M} · 관찰한 연못 ${s.N}곳`;
  DN1145.opened++;}catch(e){dnErr1145(e);}}
{const _rd1145=renderDex;renderDex=function(){document.body.classList.toggle('df1145on',dexReg==='df1145');if(dexReg!=='df1145')dnStop1145();
  if(dexReg==='df1145'){renderDn1145(_rd1145);return;}
  _rd1145.apply(this,arguments);try{dnTab1145();}catch(e){dnErr1145(e);}};}
/* 톡톡 알 낳기 보기: 잠자리가 꼬리로 세 번 톡·톡·톡(물결·알·1 2 3), 5초 CSS 움직임 */
function dnStop1145(){if(DN1145.tm){clearTimeout(DN1145.tm);DN1145.tm=0;}document.querySelectorAll('.dnBig1145.lay').forEach(el=>el.classList.remove('lay'));}
function dnPlay1145(){const b=document.querySelector('.dnBig1145.ok');if(!b)return false;dnStop1145();void b.offsetWidth;DN1145.n.play++;DN1145.playT=performance.now();b.classList.add('lay');try{sfx('tap');}catch(e){}
  DN1145.tm=setTimeout(()=>{DN1145.tm=0;b.classList.remove('lay');},5400);return true;}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='df1145')return;const t=e.target;try{
  const g=t.closest('button[data-dn1145go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}DN1145.n.go++;dnStop1145();closeDex();goGo1300('df1144');return;}
  const m=t.closest('button[data-dnp1145]');if(m){e.stopPropagation();dnPlay1145();return;}
  const x=t.closest('button[data-dnx1145]');if(x){e.stopPropagation();DN1145.big=null;renderDex();return;}
  const c=t.closest('button[data-dn1145]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.dn1145;DN1145.big=DN1145.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.dnBig1145');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){dnErr1145(err);}});
function openDn1145(){try{bagP.classList.remove('open');}catch(e){}DN1145.big=null;DN1145.n.open++;dexReg='df1145';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 움직임도 멈춰요 */
{const _cd1145=closeDex;closeDex=function(){dnStop1145();return _cd1145.apply(this,arguments);};}
/* 길잡이 */
{const _gg1145=goGo1300;goGo1300=function(go){if(go==='dex:df1145'){$('#quest').classList.remove('on');G1300.go++;openDn1145();return;}return _gg1145.apply(this,arguments);};}
{const _g1145=goals1300;goals1300=function(){const G=_g1145.apply(this,arguments);try{const s=dnState1145();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='dfbook1145')){const it={k:'dfbook1145',t:`📖 잠자리 노트 ${s.kinds}/${DFK1144.length}`,sub:'본 잠자리 그림과 이야기, 못 본 잠자리 힌트를 볼 수 있어요',r:s.kinds/DFK1144.length,rw:'',btn:'노트',go:'dex:df1145'};
    let j=-1;for(const k of ['df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){dnErr1145(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{DN1145:{get:()=>DN1145,configurable:true},dnState1145:{value:dnState1145,configurable:true},
  openDn1145:{value:openDn1145,configurable:true},dnPlay1145:{value:dnPlay1145,configurable:true},goals1145:{value:()=>goals1300(),configurable:true},
  goGo1145:{value:g=>goGo1300(g),configurable:true},closeDex1145:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="dn1145s">
#dTabs button.dnT1145{background:linear-gradient(135deg,#d2541f,#3a8a5a);color:#fff}#dTabs button.dnT1145.on{outline:3px solid #ffe0c8}
body.df1145on .dfl,body.df1145on .fl120,body.df1145on .sl126{display:none!important}
body .dnIntro1145{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#2e7a5a,#2e6aa0)!important;grid-column:1/-1}
body .dnIntro1145 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .dnIntro1145 .dnBar1145{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .dnIntro1145 .dnBar1145 i{display:block;height:100%;background:linear-gradient(90deg,#ffd9b8,#f08a5a);border-radius:99px}
body .dnIntro1145 .dnMs1145{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .dnIntro1145 .dnMs1145 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .dnIntro1145 .dnMs1145 span.ok{background:#e8fff2;color:#1e4a3a}body .dnIntro1145 .dnMs1145 span b{display:block;font-size:12px;opacity:.9}
body .dnIntro1145 .dnMs1145 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .dnIntro1145 .dnSafe1145{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.18);border-radius:var(--r-sm,12px);padding:4px 8px}
.dnG1145{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.dnC1145{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#f4fbf2,#d8eedc);color:#1e3a2e;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.dnC1145 svg,.dnBig1145 svg{width:100%;max-width:120px;height:auto;aspect-ratio:100/90;border-radius:12px}
.dnC1145 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#3a5a48;text-align:center}
.dnC1145.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e6c228}
.dnC1145.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.dnC1145.no small{color:#c8d2d6}
.dnBig1145{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#f4fbf2,#cfe8d6);color:#1e3a2e;margin-top:8px}
.dnBig1145.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.dnBig1145 svg{flex:0 0 36%;max-width:200px}.dnBig1145>div{flex:1 1 auto;min-width:0}
.dnBig1145 b{font:17px/1.3 'Jua',sans-serif}.dnBig1145 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.dnBig1145 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.dnLife1145{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:0 0 8px}
.dnLife1145 span{background:rgba(255,255,255,.7);border-radius:10px;padding:3px 7px;font:13px/1.25 'Jua',sans-serif;text-align:center}
.dnLife1145 span small{display:block;font:11px 'Gowun Dodum',sans-serif;opacity:.8}.dnLife1145 i{font-style:normal;opacity:.6}
.dnBig1145 .dnBtns1145{display:flex;gap:8px;flex-wrap:wrap}
.dnBig1145 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#2e7a5a;color:#fff;font:15px 'Jua',sans-serif}
.dnBig1145 button[data-dnp1145]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.dnBig1145.lay svg{box-shadow:0 0 0 3px #f0a05a}
.dnBigS1145 .dnW1145{transform-origin:-6px -2px;animation:dnFlap1145 .2s ease-in-out infinite}
.dnRg1145,.dnEg1145,.dnNo1145{opacity:0}.dnRg1145{transform-box:fill-box;transform-origin:center}
.dnBig1145.lay .dnM1145{animation:dnDip1145 5s ease-in-out both}
.dnBig1145.lay .dnRg1145{animation:dnRing1145 1.4s ease-out}
.dnBig1145.lay .dnEg1145{animation:dnEgg1145 1.6s ease-in}
.dnBig1145.lay .dnNo1145.n1{animation:dnNoA1145 5s linear both}.dnBig1145.lay .dnNo1145.n2{animation:dnNoB1145 5s linear both}.dnBig1145.lay .dnNo1145.n3{animation:dnNoC1145 5s linear both}
@keyframes dnFlap1145{0%,100%{transform:rotate(0)}50%{transform:rotate(12deg)}}
@keyframes dnDip1145{0%,10%,26%,38%,54%,66%,82%,100%{transform:translate(0,0) rotate(0)}18%,46%,74%{transform:translate(0,var(--dy)) rotate(25deg)}}
@keyframes dnRing1145{0%{opacity:.95;transform:scale(.3)}100%{opacity:0;transform:scale(3.4)}}
@keyframes dnEgg1145{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(16px)}}
@keyframes dnNoA1145{0%,17%{opacity:0}19%,94%{opacity:1}100%{opacity:0}}
@keyframes dnNoB1145{0%,45%{opacity:0}47%,94%{opacity:1}100%{opacity:0}}
@keyframes dnNoC1145{0%,73%{opacity:0}75%,94%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.dnBigS1145 .dnW1145{animation:none}}
@media (max-height:500px){
body .dnIntro1145{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .dnIntro1145::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-dnIntro) .dnIntro1145 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-dnIntro) .dnIntro1145 .dnSafe1145{display:none}
body:not(.ibo-dnIntro) .dnIntro1145 .dnBar1145{display:none}
body.ibo-dnIntro .dnIntro1145::after{content:'▴'}
.dnG1145{grid-template-columns:repeat(4,minmax(0,1fr))}.dnC1145{padding:6px 4px 8px;font-size:14px}.dnC1145 svg{max-width:84px}.dnC1145 small{font-size:11.5px}
}
@media (max-width:520px){.dnG1145{grid-template-columns:repeat(2,minmax(0,1fr))}.dnBig1145{flex-direction:column;align-items:stretch}.dnBig1145 svg{max-width:none;width:auto;height:180px;max-height:180px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.dnIntro1145'))return;document.body.classList.toggle('ibo-dnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
