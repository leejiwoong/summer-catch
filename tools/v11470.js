/* ================= v1.147 물방개 노트 (🫧 물방개 숨쉬기 관찰 이어서, C4) =================
   - v1.146에서 숲 속 맑은 연못의 물속 곤충이 물 위로 올라와 숨 쉬는 순간에 톡 하게 했지만, 본 곤충은 알림과 길잡이 n/2로만 잠깐 보였어요.
     어떤 물속 곤충을 봤는지, 아직 못 본 곤충은 무엇인지 다시 볼 곳이 없었어요(잠자리 노트 v1.145와 같은 문제).
   - 도감 맨 끝에 '🫧 물방개' 탭(물속 숨쉬기를 한 번이라도 관찰한 뒤 나타나요): 4칸(물방개·애기물방개·물땡땡이 + 물장군).
     · 본 곤충: 옆에서 본 연못 속(물 위 하늘·물풀·조약돌)에 곤충이 헤엄치는 그림 + 이름 + 본 수 + 숨 쉬는 곳(꽁무니/머리)
     · 아직 못 본 칸: 어두운 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 물방개 노트 n/4 막대, 관찰한 연못 n곳, 오늘 n/2, 지금 상태(근처 연못 / 밤 / 연못 없는 지역 / 낮에 숲 땅 살피기),
       근처에 아직 관찰 안 한 연못이 있으면 '🫧 물방개 연못 찾기' 버튼, 물속 숨쉬기 박사 업적 칸, 맞힌 톡 수(연못 하나에 평균)·틀린 톡 수 줄.
   - 카드를 누르면 크게 보기(그림·이야기·이름·본 수·처음 본 날·한살이 한 줄). 크게 보기에서 '▶ 숨쉬기 보기'를 누르면
     곤충이 물 위로 올라와 꽁무니(물땡땡이는 머리)를 내밀고 '숨!' → 물결이 퍼지고 은빛 공기 방울을 달고 다시 내려가요(5초, 본 곤충만).
   - 길잡이 '📖 물방개 노트 n/4'(1가지 이상 보고 다 보기 전).
   - 저장: 형식 v13 그대로. v1.146의 save.trk.db1146 {k:처음 본 날, c:본 수, N, h:맞힌 톡, m:틀린 톡}을 읽기만 해요. 탭을 열어도 저장 안 해요.
*/
const DBN1147={opened:0,big:null,force:false,err:null,playT:0,tm:0,n:{go:0,open:0,play:0}};
const DBNH1147={gengoro:'까만 몸에 노란 테두리 · 맑은 연못에서 헤엄쳐요',small:'작은 갈색 몸 · 작은 웅덩이에서도 살아요',
  hydro:'까만 몸 · 머리 쪽으로 숨 쉬는 곤충이에요',giant:'아주 가끔 · 아주 커다란 물속 곤충이 연못에 살아요'};
/* 그림 크기·숨 쉬는 끝(로컬 좌표: 머리 = 왼쪽, 꽁무니 = 오른쪽) */
const DBNS1147={gengoro:1,small:0.74,hydro:0.94,giant:1.12};
const DBNX1147=50,DBNY1147=64,DBNW1147=30;/* 곤충 몸 가운데(그림 좌표)와 물 높이 */
const DBNLIFE1147={beetle:[['🥚 알',''],['🐛 애벌레','물속'],['🟤 번데기','물가 흙 속'],['🪲 어른','']],
  giant:[['🥚 알','아빠가 지켜요'],['🐜 애벌레','허물 5번'],['🪲 어른','']]};
function dbnErr1147(e){if(!DBN1147.err){DBN1147.err=String(e&&e.stack||e);console.warn('dbn1147',e);}}
function dbnRegOk1147(){try{return csRegOk1126();}catch(e){return false;}}
function dbnHex1147(c){return '#'+(c>>>0).toString(16).padStart(6,'0');}
function dbnSc1147(K){return 1.6*(DBNS1147[K.id]||1);}
/* 숨 쉬는 끝이 물 위에 닿을 때(기울기 a, --dx/--dy만큼 움직임)의 그림 좌표 */
function dbnTip1147(K){const sc=dbnSc1147(K),head=K.br==='head',tx=head?-15.5:(K.raptor?17.5:13.5),a=(head?28:-28)*Math.PI/180;
  const ly=tx*Math.sin(a),lx=tx*Math.cos(a);return{tx,a:head?28:-28,sc,dy:(DBNW1147-0.6-DBNY1147)/sc-ly,x:DBNX1147+sc*lx};}
/* 읽기만 */
function dbnState1147(){const r=dbRec1146()||{};const L=DBK1146.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of DB1146.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=dbPlaceOk1146();}catch(e){}
  const N=dbN1146(),h=+r.h||0,m=+r.m||0;
  return{L,kinds:L.filter(x=>x.known).length,N,h,m,avg:N&&h?Math.round(h/N*10)/10:0,today:dbToday1146(),bonus:dbBonusToday1146(),near,undone,place,regOk:dbnRegOk1147(),night:!!isNight,all:L.every(x=>x.known)};}
function dbnShow1147(){try{return DBN1147.force||dbKinds1146()>0;}catch(e){return false;}}
function dbnTab1147(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="db1147"]')||!dbnShow1147())return;const s=dbnState1147();
  tb.insertAdjacentHTML('beforeend',`<button data-r="db1147" class="dbnT1147${dexReg==='db1147'?' on':''}">🫧 물방개<small>${s.kinds}/${DBK1146.length}</small></button>`);}
/* 옆에서 본 물속 곤충 한 마리(머리 = 왼쪽, 몸 가운데 = 0,0) */
function dbnBug1147(K,known){const bd=known?dbnHex1147(K.body):'none',rm=known?dbnHex1147(K.rim):'none',hd=known?dbnHex1147(K.head):'none',st=known?'#14160f':'#8a8278',
  da=known?'':' stroke-dasharray="1.4 1.2"',sw=known?0.35:0.5,lg=known?dbnHex1147(K.head):'#8a8278',big=!!K.raptor,rx=big?13.5:12,ry=big?3.6:4.6;
  let g='';
  /* 노 젓는 뒷다리(털 달린 노) */
  g+=`<g class="dbnOar1147"><path d="M4 2 L15 7.5" stroke="${lg}" stroke-width="${known?1.2:0.6}" stroke-linecap="round"${da}/>`;
  if(known)for(let i=0;i<4;i++){const x=7+i*2.2,y=3.5+i*1.1;g+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} l1.2 2.2" stroke="${lg}" stroke-width=".35" opacity=".8"/>`;}
  g+=`</g>`;
  g+=`<path d="M-1 2.5 L-5 6.8 M-5 2.2 L-9.5 5.2" stroke="${lg}" stroke-width="${known?0.7:0.5}" fill="none" stroke-linecap="round"${da}/>`;
  if(big&&known)g+=`<path d="M-9 1.5 q-6 -0.5 -8.5 3.5 l1.6 0.9 q1.8 -2.6 6.6 -2.4" fill="${hd}" stroke="${st}" stroke-width=".35"/>`;
  if(K.raptor)g+=`<rect x="12.5" y="-0.6" width="5" height="1.2" rx=".6" fill="${hd}" stroke="${st}" stroke-width="${sw}"${da}/>`;
  if(known&&K.br==='head')g+=`<ellipse cx="1" cy="3.6" rx="9" ry="1.5" fill="#e4f2fc" opacity=".85"/>`;
  g+=`<ellipse cx="1" cy="0" rx="${rx+0.6}" ry="${ry+0.5}" fill="${rm}" stroke="${st}" stroke-width="${sw}"${da}/>`;
  g+=`<ellipse cx="1" cy="-0.3" rx="${rx-0.4}" ry="${ry-0.2}" fill="${bd}"${known?'':' stroke="none"'}/>`;
  if(known){g+=`<path d="M${(1-rx*0.85).toFixed(1)} -0.6 H${(1+rx*0.9).toFixed(1)}" stroke="${st}" stroke-width=".3" opacity=".5"/>`;
    g+=`<ellipse cx="-1" cy="${(-ry*0.5).toFixed(1)}" rx="${(rx*0.5).toFixed(1)}" ry="1.1" fill="#ffffff" opacity=".32"/>`;}
  g+=`<ellipse cx="${(-rx-0.2).toFixed(1)}" cy=".6" rx="3.3" ry="${big?2.2:2.7}" fill="${hd}" stroke="${st}" stroke-width="${sw}"${da}/>`;
  if(known){g+=`<circle cx="${(-rx-1.6).toFixed(1)}" cy="-.3" r=".85" fill="#d8c880"/>`;
    if(K.br==='head')g+=`<path d="M${(-rx-2.8).toFixed(1)} -0.8 l-2.6 -1.8" stroke="${st}" stroke-width=".4"/>`;
    else g+=`<path d="M${(-rx-2.8).toFixed(1)} 0 l-3 -0.6" stroke="${st}" stroke-width=".35"/>`;}
  return g;}
function dbnSvg1147(K,known,big){const T1=dbnTip1147(K),tx=T1.x.toFixed(1),W=DBNW1147;
  let g='';
  if(known)g+=`<defs><linearGradient id="dbnsk1147" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfeaf6"/><stop offset="1" stop-color="#eef8e8"/></linearGradient>
<linearGradient id="dbnwt1147" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc8d8"/><stop offset="1" stop-color="#3e7a74"/></linearGradient></defs>`;
  g+=`<rect x="0" y="0" width="100" height="${W}" fill="${known?'url(#dbnsk1147)':'#2a2e30'}"/>`;
  g+=`<rect x="0" y="${W}" width="100" height="${90-W}" fill="${known?'url(#dbnwt1147)':'#30383c'}"/>`;
  g+=`<path d="M0 ${W} H100" stroke="${known?'#f2fbff':'#566068'}" stroke-width=".8"${known?' opacity=".8"':' stroke-dasharray="3 3"'}/>`;
  /* 물풀·조약돌(바닥) */
  const wc=known?'#4e8a3a':'#48443e',pc=known?'#a89a7c':'#48443e';
  for(const [x,h,l] of [[7,44,2],[12,34,-2],[90,40,-2],[95,30,1.5]])g+=`<path d="M${x} 90 q${l*2} -${h/2} ${l} -${h}" stroke="${wc}" stroke-width="1.3" fill="none"/>`;
  for(const [x,r] of [[24,3.2],[31,2.2],[70,3.6],[78,2.4]])g+=`<ellipse cx="${x}" cy="89" rx="${r}" ry="${(r*0.6).toFixed(1)}" fill="${pc}"/>`;
  if(known){for(const [x,y,r] of [[64,50,0.9],[67,44,0.7],[65,39,0.5]])g+=`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ffffff" stroke-width=".35" opacity=".7"/>`;}
  /* 숨쉬기 보기 때만: 물결 고리·'숨!' 글자 */
  if(known&&big){for(let i=0;i<2;i++)g+=`<ellipse class="dbnRg1147" cx="${tx}" cy="${W}" rx="3" ry="1" fill="none" stroke="#ffffff" stroke-width="1" vector-effect="non-scaling-stroke" style="animation-delay:${(1.6+i*0.5).toFixed(1)}s"/>`;
    g+=`<text class="dbnTx1147" x="${Math.max(14,Math.min(86,T1.x)).toFixed(1)}" y="${W-8}" text-anchor="middle" font-size="9" fill="#ffffff" stroke="#1e4a62" stroke-width=".7" paint-order="stroke" font-family="Jua,sans-serif">숨!</text>`;}
  const sc=T1.sc.toFixed(2),bx=(T1.tx+(T1.tx>0?1.6:-1.6)).toFixed(1);
  g+=`<g transform="translate(${DBNX1147} ${DBNY1147}) scale(${sc})"><g class="dbnM1147" style="--dy:${T1.dy.toFixed(1)}px;--a:${T1.a}deg">${dbnBug1147(K,known)}`+
    (known?`<ellipse class="dbnBb1147${big?'':' st'}" cx="${bx}" cy=".6" rx="2.2" ry="1.7" fill="#eef8ff" stroke="#9ac0d8" stroke-width=".3"/>`:'')+`</g></g>`;
  if(!known)g+=`<text x="50" y="22" text-anchor="middle" font-size="18" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
  return `<svg viewBox="0 0 100 90" aria-hidden="true" class="${big?'dbnBigS1147':''}">${g}</svg>`;}
function dbnPart1147(K){return K.br==='head'?'머리로 숨':'꽁무니로 숨';}
function dbnCard1147(x){const K=x.K;
  if(x.known)return `<button class="dbnC1147 ok${K.rare?' em':''}" data-dbn1147="${x.i}">${dbnSvg1147(K,true)}<b>${K.nm}</b><small>${x.c?`${x.c}번 관찰`:'관찰했어요'} · ${dbnPart1147(K)}</small></button>`;
  return `<button class="dbnC1147 no" data-dbn1147="${x.i}">${dbnSvg1147(K,false)}<b>❓ 아직 못 본 물속 곤충</b><small>${DBNH1147[K.id]||''}</small></button>`;}
function dbnFmtD1147(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
function dbnLife1147(K){const L=K.raptor?DBNLIFE1147.giant:DBNLIFE1147.beetle;
  return `<div class="dbnLife1147">${L.map(([a,b])=>`<span>${a}${b?`<small>${b}</small>`:''}</span>`).join('<i>→</i>')}</div>`;}
function renderDbn1147(base){try{
  dbnStop1147();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('db1147on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on','ws1143on','df1145on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));dbnTab1147();const tb=$('#dTabs').querySelector('[data-r="db1147"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=dbnState1147(),a=typeof ACH_BY!=='undefined'&&ACH_BY.db4,M=DBK1146.length;
  const now1=!s.regOk?'🌍 이 지역엔 맑은 연못이 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 낮에 맑은 연못을 들여다봐요.'
    :s.undone?'🫧 지금 근처 맑은 연못에 물속 곤충이 있어요! 가까이 가서 숨 쉬러 올라오는 순간을 지켜봐요.'
    :s.place?'🌳 낮에 숲 속 맑은 연못을 찾아봐요. 물방개가 가끔 숨 쉬러 올라와요.':'🌳 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="dbnIntro1147">🫧 물방개 노트 · ${s.kinds}/${M} · 관찰한 연못 ${s.N}곳 · 오늘 ${Math.min(s.today,DB_GOAL1146)}/${DB_GOAL1146}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 ${DB_GOAL1146}곳 관찰하면 🪙${DB_RW1146} ✨1.`}</small>
  <div class="dbnBar1147"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="dbnMs1147"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 물속 숨쉬기 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-dbn1147go="1">🫧 물방개 연못 찾기</button>':''}</div>
  <div class="dbnSafe1147">🫧 연못 ${DB_NEAR1146}m 안에 가면 이름표가 '숨쉬기 지켜보기' 버튼이 돼요.${s.h?` 지금까지 맞힌 톡 ${s.h}번(연못 하나에 평균 ${s.avg}번).`:''}${s.m?` 물속일 때 누른 톡 ${s.m}번.`:''}</div></div>`;
  h+=`<div class="dbnG1147">${s.L.map(dbnCard1147).join('')}</div>`;
  if(DBN1147.big!=null&&s.L[DBN1147.big]){const x=s.L[DBN1147.big],K=x.K;
    const sub=x.known?[x.c?`${x.c}번 관찰`:'',x.f?`처음 본 날 ${dbnFmtD1147(x.f)}`:'',dbnPart1147(K)].filter(Boolean).join(' · '):`힌트: ${DBNH1147[K.id]||''}`;
    h+=`<div class="dbnBig1147 ${x.known?'ok':'no'}" data-dbnbig="${DBN1147.big}">${dbnSvg1147(K,x.known,true)}<div><b>${x.known?'🫧 '+K.nm:'❓ 아직 못 본 물속 곤충'}<small>${sub}</small></b>
      <p>${x.known?K.fact:K.rare?'낮에 숲 속 맑은 연못을 찾아다니다 보면 아주 가끔 커다란 물속 곤충이 숨 쉬러 올라와요. 올라온 순간에 톡 해 봐요.':`낮에 숲 속 맑은 연못을 찾아요. ${DB_NEAR1146}m 안에 가서 숨쉬기 지켜보기를 누르고, 물 위로 올라온 순간에 세 번 톡 해요.`}</p>
      ${x.known?dbnLife1147(K):''}
      <div class="dbnBtns1147">${x.known?'<button data-dbnp1147="1">▶ 숨쉬기 보기</button>':''}<button data-dbnx1147="1">닫기</button></div></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 물속 곤충 ${s.kinds}/${M} · 관찰한 연못 ${s.N}곳`;
  DBN1147.opened++;}catch(e){dbnErr1147(e);}}
{const _rd1147=renderDex;renderDex=function(){document.body.classList.toggle('db1147on',dexReg==='db1147');if(dexReg!=='db1147')dbnStop1147();
  if(dexReg==='db1147'){renderDbn1147(_rd1147);return;}
  _rd1147.apply(this,arguments);try{dbnTab1147();}catch(e){dbnErr1147(e);}};}
/* 숨쉬기 보기: 물 위로 올라와 꽁무니(머리)를 내밀고 '숨!' → 물결 → 공기 방울 달고 내려가요, 5초 CSS 움직임 */
function dbnStop1147(){if(DBN1147.tm){clearTimeout(DBN1147.tm);DBN1147.tm=0;}document.querySelectorAll('.dbnBig1147.lay').forEach(el=>el.classList.remove('lay'));}
function dbnPlay1147(){const b=document.querySelector('.dbnBig1147.ok');if(!b)return false;dbnStop1147();void b.offsetWidth;DBN1147.n.play++;DBN1147.playT=performance.now();b.classList.add('lay');try{sfx('tap');}catch(e){}
  DBN1147.tm=setTimeout(()=>{DBN1147.tm=0;b.classList.remove('lay');},5400);return true;}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='db1147')return;const t=e.target;try{
  const g=t.closest('button[data-dbn1147go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}DBN1147.n.go++;dbnStop1147();closeDex();goGo1300('db1146');return;}
  const m=t.closest('button[data-dbnp1147]');if(m){e.stopPropagation();dbnPlay1147();return;}
  const x=t.closest('button[data-dbnx1147]');if(x){e.stopPropagation();DBN1147.big=null;renderDex();return;}
  const c=t.closest('button[data-dbn1147]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.dbn1147;DBN1147.big=DBN1147.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.dbnBig1147');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){dbnErr1147(err);}});
function openDbn1147(){try{bagP.classList.remove('open');}catch(e){}DBN1147.big=null;DBN1147.n.open++;dexReg='db1147';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 움직임도 멈춰요 */
{const _cd1147=closeDex;closeDex=function(){dbnStop1147();return _cd1147.apply(this,arguments);};}
/* 길잡이 */
{const _gg1147=goGo1300;goGo1300=function(go){if(go==='dex:db1147'){$('#quest').classList.remove('on');G1300.go++;openDbn1147();return;}return _gg1147.apply(this,arguments);};}
{const _g1147=goals1300;goals1300=function(){const G=_g1147.apply(this,arguments);try{const s=dbnState1147();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='dbbook1147')){const it={k:'dbbook1147',t:`📖 물방개 노트 ${s.kinds}/${DBK1146.length}`,sub:'본 물속 곤충 그림과 이야기, 못 본 곤충 힌트를 볼 수 있어요',r:s.kinds/DBK1146.length,rw:'',btn:'노트',go:'dex:db1147'};
    let j=-1;for(const k of ['db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){dbnErr1147(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{DBN1147:{get:()=>DBN1147,configurable:true},dbnState1147:{value:dbnState1147,configurable:true},
  openDbn1147:{value:openDbn1147,configurable:true},dbnPlay1147:{value:dbnPlay1147,configurable:true},dbnTip1147:{value:dbnTip1147,configurable:true},goals1147:{value:()=>goals1300(),configurable:true},
  goGo1147:{value:g=>goGo1300(g),configurable:true},closeDex1147:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="dbn1147s">
#dTabs button.dbnT1147{background:linear-gradient(135deg,#2a6a8a,#5a8a2a);color:#fff}#dTabs button.dbnT1147.on{outline:3px solid #d8f0ff}
body.db1147on .dfl,body.db1147on .fl120,body.db1147on .sl126{display:none!important}
body .dbnIntro1147{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#2a6a8a,#2e7a5a)!important;grid-column:1/-1}
body .dbnIntro1147 small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .dbnIntro1147 .dbnBar1147{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .dbnIntro1147 .dbnBar1147 i{display:block;height:100%;background:linear-gradient(90deg,#d8f4ff,#6ac0e8);border-radius:99px}
body .dbnIntro1147 .dbnMs1147{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .dbnIntro1147 .dbnMs1147 span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .dbnIntro1147 .dbnMs1147 span.ok{background:#e8fff2;color:#1e4a3a}body .dbnIntro1147 .dbnMs1147 span b{display:block;font-size:12px;opacity:.9}
body .dbnIntro1147 .dbnMs1147 button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .dbnIntro1147 .dbnSafe1147{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.18);border-radius:var(--r-sm,12px);padding:4px 8px}
.dbnG1147{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.dbnC1147{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#f2f9fc,#d6ebf0);color:#1e3a44;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.dbnC1147 svg,.dbnBig1147 svg{width:100%;max-width:120px;height:auto;aspect-ratio:100/90;border-radius:12px}
.dbnC1147 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#3a5a62;text-align:center}
.dbnC1147.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #e6c228}
.dbnC1147.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.dbnC1147.no small{color:#c8d2d6}
.dbnBig1147{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#f2f9fc,#cfe6ee);color:#1e3a44;margin-top:8px}
.dbnBig1147.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.dbnBig1147 svg{flex:0 0 36%;max-width:200px}.dbnBig1147>div{flex:1 1 auto;min-width:0}
.dbnBig1147 b{font:17px/1.3 'Jua',sans-serif}.dbnBig1147 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.dbnBig1147 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.dbnLife1147{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:0 0 8px}
.dbnLife1147 span{background:rgba(255,255,255,.7);border-radius:10px;padding:3px 7px;font:13px/1.25 'Jua',sans-serif;text-align:center}
.dbnLife1147 span small{display:block;font:11px 'Gowun Dodum',sans-serif;opacity:.8}.dbnLife1147 i{font-style:normal;opacity:.6}
.dbnBig1147 .dbnBtns1147{display:flex;gap:8px;flex-wrap:wrap}
.dbnBig1147 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#2a6a8a;color:#fff;font:15px 'Jua',sans-serif}
.dbnBig1147 button[data-dbnp1147]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.dbnBig1147.lay svg{box-shadow:0 0 0 3px #6ac0e8}
.dbnBigS1147 .dbnOar1147{transform-origin:4px 2px;animation:dbnOarA1147 .5s ease-in-out infinite}
.dbnRg1147,.dbnTx1147{opacity:0}.dbnRg1147{transform-box:fill-box;transform-origin:center}
.dbnBb1147{opacity:0}.dbnBb1147.st{opacity:.9}
.dbnBig1147.lay .dbnM1147{animation:dbnRise1147 5s ease-in-out both}
.dbnBig1147.lay .dbnRg1147{animation:dbnRing1147 1.4s ease-out}
.dbnBig1147.lay .dbnTx1147{animation:dbnTxA1147 5s linear both}
.dbnBig1147.lay .dbnBb1147{animation:dbnBub1147 5s linear both}
@keyframes dbnOarA1147{0%,100%{transform:rotate(0)}50%{transform:rotate(-18deg)}}
@keyframes dbnRise1147{0%,8%{transform:translate(0,0) rotate(0)}30%,54%{transform:translate(0,var(--dy)) rotate(var(--a))}80%,100%{transform:translate(0,0) rotate(0)}}
@keyframes dbnRing1147{0%{opacity:.95;transform:scale(.3)}100%{opacity:0;transform:scale(3.4)}}
@keyframes dbnTxA1147{0%,31%{opacity:0}34%,54%{opacity:1}58%,100%{opacity:0}}
@keyframes dbnBub1147{0%,40%{opacity:0}48%,92%{opacity:.95}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.dbnBigS1147 .dbnOar1147{animation:none}}
@media (max-height:500px){
body .dbnIntro1147{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .dbnIntro1147::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-dbnIntro) .dbnIntro1147 small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-dbnIntro) .dbnIntro1147 .dbnSafe1147{display:none}
body:not(.ibo-dbnIntro) .dbnIntro1147 .dbnBar1147{display:none}
body.ibo-dbnIntro .dbnIntro1147::after{content:'▴'}
.dbnG1147{grid-template-columns:repeat(4,minmax(0,1fr))}.dbnC1147{padding:6px 4px 8px;font-size:14px}.dbnC1147 svg{max-width:84px}.dbnC1147 small{font-size:11.5px}
}
@media (max-width:520px){.dbnG1147{grid-template-columns:repeat(2,minmax(0,1fr))}.dbnBig1147{flex-direction:column;align-items:stretch}.dbnBig1147 svg{max-width:none;width:auto;height:180px;max-height:180px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.dbnIntro1147'))return;document.body.classList.toggle('ibo-dbnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
