/* ================= v1.141 나비 웅덩이 노트 (🦋 물웅덩이 나비 이어서, C4) =================
   - v1.138에서 숲 땅 젖은 흙 웅덩이의 나비를 살금살금 다가가 관찰하게 했지만, 본 나비는 알림과 길잡이 n/2로만 잠깐 보였어요.
     어떤 나비를 봤는지, 아직 못 본 나비는 무엇인지 다시 볼 곳이 없었어요(개미 노트 v1.137과 같은 문제).
   - 도감 맨 끝에 '🦋 웅덩이' 탭(물웅덩이 나비를 한 번이라도 관찰한 뒤 나타나요): 4칸(호랑나비·남방노랑나비·부전나비 + 번개오색나비).
     · 본 나비: 젖은 흙 웅덩이에 나비들이 앉아 물 마시는 그림 + 이름 + 관찰한 수
     · 아직 못 본 칸: 어두운 웅덩이 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 나비 웅덩이 노트 n/4 막대, 관찰한 웅덩이 n곳, 오늘 n/2, 놀라 날아간 수, 지금 상태(근처 웅덩이 / 밤 / 나비 없는 지역 / 낮에 숲 땅 살피기),
       근처에 아직 관찰 안 한 웅덩이가 있으면 '🦋 나비 웅덩이 찾기' 버튼, 물웅덩이 나비 박사 업적 칸, '살금살금' 줄.
   - 카드를 누르면 크게 보기(그림·이야기·나비 이름·관찰 수·처음 본 날). 크게 보기에서 '▶ 날개 펴고 접기'를 누르면
     그림 속 나비들이 날개를 접었다 펴고, 몇 마리는 살짝 날아올라요(5초, 본 나비만).
   - 길잡이 '📖 나비 웅덩이 노트 n/4'(1가지 이상 보고 다 보기 전).
   - 저장: 형식 v13 그대로. v1.138의 save.trk.pd1138 {k:처음 본 날, c:관찰 수, N, f}를 읽기만 해요. 탭을 열어도 저장 안 해요.
*/
const PB1141={opened:0,big:null,force:false,err:null,flapT:0,tm:0,n:{go:0,open:0,flap:0}};
const PBH1141={swallow:'큰 노랑·검정 줄무늬 나비 · 숲 땅 젖은 흙에서 흔해요',sulphur:'작은 노랑나비들이 여럿 모여요 · 숲 땅 젖은 흙',
  blue:'작고 파란 나비 · 숲 땅 젖은 흙을 살금살금 살펴봐요',emperor:'아주 가끔 · 보랏빛으로 번쩍이는 나비가 와요'};
/* 그림 속 나비 자리(같은 종류는 늘 같은 모양, 난수 없음): [x,y,돌림] */
const PBP1141=[[40,53,-20],[60,49,25],[50,64,5],[31,63,-35],[70,61,40],[46,43,-8],[61,70,15],[56,56,-30]];
const PBN1141={swallow:4,sulphur:7,blue:6,emperor:3},PBS1141={swallow:0.74,sulphur:0.56,blue:0.5,emperor:0.8};
function pbErr1141(e){if(!PB1141.err){PB1141.err=String(e&&e.stack||e);console.warn('pb1141',e);}}
function pbRegOk1141(){try{return csRegOk1126();}catch(e){return false;}}
function pbHex1141(c){return '#'+(c>>>0).toString(16).padStart(6,'0');}
/* 읽기만 */
function pbState1141(){const r=pdRec1138()||{};const L=PDK1138.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of PD1138.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=pdPlaceOk1138();}catch(e){}
  return{L,kinds:L.filter(x=>x.known).length,N:pdN1138(),today:pdToday1138(),bonus:pdBonusToday1138(),f:+r.f||0,near,undone,place,regOk:pbRegOk1141(),night:!!isNight,all:L.every(x=>x.known)};}
function pbShow1141(){try{return PB1141.force||pdKinds1138()>0;}catch(e){return false;}}
function pbTab1141(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="pd1141"]')||!pbShow1141())return;const s=pbState1141();
  tb.insertAdjacentHTML('beforeend',`<button data-r="pd1141" class="pbT1141${dexReg==='pd1141'?' on':''}">🦋 웅덩이<small>${s.kinds}/${PDK1138.length}</small></button>`);}
/* 위에서 본 나비 한 마리(몸 축 = x 0, 머리 = 위) */
function pbFly1141(K,known,i){const c=known?pbHex1141(K.col):'none',e=known?pbHex1141(K.edge):'#6a625a',sw=known?0.9:0.7,da=known?'':' stroke-dasharray="1.6 1.4"';
  const fore='M0 -1 C3 -7 9 -8 10 -3 C10.5 0.5 5 1 0 0 Z',hind='M0 0 C4 0.5 8 3.5 6 7.5 C4 9 1.2 6 0 2 Z';
  let w='';for(const sx of [1,-1]){w+=`<g transform="scale(${sx} 1)"><path d="${fore}" fill="${c}" stroke="${e}" stroke-width="${sw}"${da}/><path d="${hind}" fill="${c}" stroke="${e}" stroke-width="${sw}"${da}/>`;
    if(known&&K.id==='swallow')w+=`<path d="M2 -2.6 L5.4 -6 M4.4 -1.4 L8.2 -4.4" stroke="${e}" stroke-width="0.9"/>`;
    if(known&&K.spot)w+=`<circle cx="${K.id==='emperor'?5.4:4.2}" cy="${K.id==='emperor'?-3.4:4.8}" r="1.3" fill="${pbHex1141(K.spot)}"/>`;
    w+='</g>';}
  const bd=known?'#2a2018':'#5a524a';
  return `<g class="pbW" style="animation-delay:${(-(i*0.37)%1.4).toFixed(2)}s">${w}</g><ellipse cx="0" cy="0.4" rx="0.9" ry="4.4" fill="${bd}"/><path d="M-0.4 -3.8 L-2 -7 M0.4 -3.8 L2 -7" stroke="${bd}" stroke-width="0.45" fill="none"/>`;}
function pbSvg1141(K,known,big){
  let g=`<rect x="0" y="0" width="100" height="90" fill="${known?'url(#pbbg1141)':'#2e2a26'}"/>`;
  if(known){g+=`<defs><linearGradient id="pbbg1141" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86ad58"/><stop offset=".5" stop-color="#9a8a56"/><stop offset="1" stop-color="#8a6e46"/></linearGradient></defs>`;
    for(const [a,b,h] of [[8,26,6],[22,10,5],[80,12,7],[94,30,6],[10,84,5],[92,82,6],[50,8,5]])g+=`<path d="M${a} ${b} l-1.2 -${h} M${a} ${b} l1.4 -${h-1} M${a} ${b} l0 -${h+1}" stroke="#4f8a34" stroke-width="0.9" fill="none"/>`;}
  /* 젖은 흙 웅덩이 + 물기 + 돌 */
  g+=`<ellipse cx="50" cy="57" rx="34" ry="19" fill="${known?'#4a3220':'#3c3632'}"${known?'':' stroke="#5a524a" stroke-dasharray="3 3"'}/>`;
  if(known)g+=`<ellipse cx="47" cy="55" rx="15" ry="7" fill="#9ec2d6" opacity=".5"/><ellipse cx="44" cy="53" rx="5" ry="1.6" fill="#e8f4fa" opacity=".55"/>`;
  for(const [a,b] of [[18,52],[24,70],[45,76],[70,75],[83,62],[80,46],[60,39],[30,41]])g+=`<ellipse cx="${a}" cy="${b}" rx="2.6" ry="1.7" fill="${known?'#8a7a66':'#4a443e'}"/>`;
  const n=known?PBN1141[K.id]||4:3,sc=PBS1141[K.id]||0.5;
  g+='<g class="pbBs">';for(let i=0;i<n;i++){const [x,y,r]=PBP1141[i];
    g+=`<g transform="translate(${x} ${y}) rotate(${r}) scale(${sc})"><g class="pbH${i%3===1?' hp':''}" style="animation-delay:${(i*0.5).toFixed(1)}s">${pbFly1141(K,known,i)}</g></g>`;}
  g+='</g>';
  if(!known)g+=`<text x="50" y="64" text-anchor="middle" font-size="22" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
  return `<svg viewBox="0 0 100 90" aria-hidden="true" class="${big?'pbBigS':''}">${g}</svg>`;}
function pbCard1141(x){const K=x.K;
  if(x.known)return `<button class="pbC1141 ok${K.rare?' em':''}" data-pb1141="${x.i}">${pbSvg1141(K,true)}<b>${K.bf}</b><small>${x.c?`관찰 ${x.c}번`:'관찰했어요'} · 물 마시기</small></button>`;
  return `<button class="pbC1141 no" data-pb1141="${x.i}">${pbSvg1141(K,false)}<b>❓ ${K.rare?'아직 못 본 나비':'아직 못 본 웅덩이'}</b><small>${PBH1141[K.id]||''}</small></button>`;}
function pbFmtD1141(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
function renderPb1141(base){try{
  pbStop1141();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('pd1141on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));pbTab1141();const tb=$('#dTabs').querySelector('[data-r="pd1141"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=pbState1141(),a=typeof ACH_BY!=='undefined'&&ACH_BY.pd4,M=PDK1138.length;
  const now1=!s.regOk?'🌍 이 지역엔 나비 웅덩이가 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 나비들은 낮에 젖은 흙에 모여 물을 마셔요.'
    :s.undone?'🦋 지금 근처 젖은 흙에 나비들이 모여 있어요! 살금살금 다가가 지켜봐요.'
    :s.place?'🌳 낮에 숲 땅바닥의 젖은 흙을 잘 살펴봐요. 나비들이 물을 마시러 모여요.':'🌳 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="pbIntro">🦋 나비 웅덩이 노트 · ${s.kinds}/${M} · 관찰한 웅덩이 ${s.N}곳 · 오늘 ${Math.min(s.today,PD_GOAL1138)}/${PD_GOAL1138}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 ${PD_GOAL1138}곳 관찰하면 🪙${PD_RW1138} ✨1.`}</small>
  <div class="pbBar"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="pbMs"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 물웅덩이 나비 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-pb1141go="1">🦋 나비 웅덩이 찾기</button>':''}</div>
  <div class="pbSafe">🤫 나비는 발소리에 쉽게 놀라요. 조이스틱을 살짝만 밀어(키보드는 Shift) 살금살금 다가가요.${s.f?` 지금까지 놀라 날아간 적 ${s.f}번.`:''}</div></div>`;
  h+=`<div class="pbG1141">${s.L.map(pbCard1141).join('')}</div>`;
  if(PB1141.big!=null&&s.L[PB1141.big]){const x=s.L[PB1141.big],K=x.K;
    const sub=x.known?[`나비: ${K.bf}`,x.c?`관찰 ${x.c}번`:'',x.f?`처음 본 날 ${pbFmtD1141(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${PBH1141[K.id]||''}`;
    h+=`<div class="pbBig1141 ${x.known?'ok':'no'}" data-pbbig="${PB1141.big}">${pbSvg1141(K,x.known,true)}<div><b>${x.known?'🦋 '+K.nm:(K.rare?'❓ 아직 못 본 나비':'❓ 아직 못 본 웅덩이')}<small>${sub}</small></b>
      <p>${x.known?K.fact:K.rare?'낮에 숲 땅 젖은 흙을 찾아다니다 보면 아주 가끔 보랏빛으로 번쩍이는 나비가 와 있어요. 살금살금 다가가 봐요.':'낮에 숲 땅바닥의 젖은 흙을 살펴보세요. 나비들이 모여 있으면 뛰지 말고 살금살금 다가가 2~3걸음 앞에서 잠깐 멈춰 지켜봐요.'}</p>
      <div class="pbBtns">${x.known?'<button data-pbf1141="1">▶ 날개 펴고 접기</button>':''}<button data-pbx1141="1">닫기</button></div></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 물웅덩이 나비 ${s.kinds}/${M} · 관찰한 웅덩이 ${s.N}곳`;
  PB1141.opened++;}catch(e){pbErr1141(e);}}
{const _rd1141=renderDex;renderDex=function(){document.body.classList.toggle('pd1141on',dexReg==='pd1141');if(dexReg!=='pd1141')pbStop1141();
  if(dexReg==='pd1141'){renderPb1141(_rd1141);return;}
  _rd1141.apply(this,arguments);try{pbTab1141();}catch(e){pbErr1141(e);}};}
/* 날개 펴고 접기: 크게 보기 그림 속 나비들이 5초 동안 날개를 접었다 펴요(CSS 움직임) */
function pbStop1141(){if(PB1141.tm){clearTimeout(PB1141.tm);PB1141.tm=0;}document.querySelectorAll('.pbBig1141.flap').forEach(el=>el.classList.remove('flap'));}
function pbFlap1141(){const b=document.querySelector('.pbBig1141.ok');if(!b)return false;pbStop1141();void b.offsetWidth;PB1141.n.flap++;PB1141.flapT=performance.now();b.classList.add('flap');try{sfx('tap');}catch(e){}
  PB1141.tm=setTimeout(()=>{PB1141.tm=0;b.classList.remove('flap');},5000);return true;}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='pd1141')return;const t=e.target;try{
  const g=t.closest('button[data-pb1141go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}PB1141.n.go++;pbStop1141();closeDex();goGo1300('pd1138');return;}
  const m=t.closest('button[data-pbf1141]');if(m){e.stopPropagation();pbFlap1141();return;}
  const x=t.closest('button[data-pbx1141]');if(x){e.stopPropagation();PB1141.big=null;renderDex();return;}
  const c=t.closest('button[data-pb1141]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.pb1141;PB1141.big=PB1141.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.pbBig1141');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){pbErr1141(err);}});
function openPb1141(){try{bagP.classList.remove('open');}catch(e){}PB1141.big=null;PB1141.n.open++;dexReg='pd1141';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 움직임도 멈춰요 */
{const _cd1141=closeDex;closeDex=function(){pbStop1141();return _cd1141.apply(this,arguments);};}
/* 길잡이 */
{const _gg1141=goGo1300;goGo1300=function(go){if(go==='dex:pd1141'){$('#quest').classList.remove('on');G1300.go++;openPb1141();return;}return _gg1141.apply(this,arguments);};}
{const _g1141=goals1300;goals1300=function(){const G=_g1141.apply(this,arguments);try{const s=pbState1141();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='pdbook1141')){const it={k:'pdbook1141',t:`📖 나비 웅덩이 노트 ${s.kinds}/${PDK1138.length}`,sub:'관찰한 나비 그림과 이야기, 못 본 나비 힌트를 볼 수 있어요',r:s.kinds/PDK1138.length,rw:'',btn:'노트',go:'dex:pd1141'};
    let j=-1;for(const k of ['pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){pbErr1141(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{PB1141:{get:()=>PB1141,configurable:true},pbState1141:{value:pbState1141,configurable:true},
  openPb1141:{value:openPb1141,configurable:true},pbFlap1141:{value:pbFlap1141,configurable:true},goals1141:{value:()=>goals1300(),configurable:true},
  goGo1141:{value:g=>goGo1300(g),configurable:true},closeDex1141:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="pb1141s">
#dTabs button.pbT1141{background:linear-gradient(135deg,#3a6ad8,#8a6ad8);color:#fff}#dTabs button.pbT1141.on{outline:3px solid #cfe0ff}
body.pd1141on .dfl,body.pd1141on .fl120,body.pd1141on .sl126{display:none!important}
body .pbIntro{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#3e5aa8,#7a5ab8)!important;grid-column:1/-1}
body .pbIntro small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .pbIntro .pbBar{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .pbIntro .pbBar i{display:block;height:100%;background:linear-gradient(90deg,#fff6b8,#f7d64a);border-radius:99px}
body .pbIntro .pbMs{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .pbIntro .pbMs span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .pbIntro .pbMs span.ok{background:#eef2ff;color:#2c3a72}body .pbIntro .pbMs span b{display:block;font-size:12px;opacity:.9}
body .pbIntro .pbMs button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .pbIntro .pbSafe{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.18);border-radius:var(--r-sm,12px);padding:4px 8px}
.pbG1141{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.pbC1141{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#f6f8ff,#dfe6f8);color:#2c3a62;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.pbC1141 svg,.pbBig1141 svg{width:100%;max-width:120px;height:auto;aspect-ratio:100/90;border-radius:12px}
.pbC1141 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#4a5a82;text-align:center}
.pbC1141.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #b48af0}
.pbC1141.no{background:linear-gradient(180deg,#54504a,#3a3632);color:#eee6dc}.pbC1141.no small{color:#d4cabe}
.pbBig1141{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#f6f8ff,#d8e2f8);color:#2c3a62;margin-top:8px}
.pbBig1141.no{background:linear-gradient(135deg,#4a4640,#2e2a26);color:#f6f0e8}
.pbBig1141 svg{flex:0 0 36%;max-width:200px}.pbBig1141>div{flex:1 1 auto;min-width:0}
.pbBig1141 b{font:17px/1.3 'Jua',sans-serif}.pbBig1141 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.pbBig1141 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.pbBig1141 .pbBtns{display:flex;gap:8px;flex-wrap:wrap}
.pbBig1141 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#3e5aa8;color:#fff;font:15px 'Jua',sans-serif}
.pbBig1141 button[data-pbf1141]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.pbBig1141.flap svg{box-shadow:0 0 0 3px #b48af0}
.pbW,.pbH{transform-box:fill-box;transform-origin:center}
.pbBig1141.flap .pbW{animation:pbFlap1141 1.4s ease-in-out infinite}
.pbBig1141.flap .pbH.hp{animation:pbHop1141 2.5s ease-in-out infinite}
@keyframes pbFlap1141{0%,100%{transform:scaleX(1)}45%,55%{transform:scaleX(.14)}}
@keyframes pbHop1141{0%,60%,100%{transform:translateY(0)}75%{transform:translateY(-9px) rotate(12deg)}}
@media (prefers-reduced-motion:reduce){.pbBig1141.flap .pbW{animation-duration:3.2s}.pbBig1141.flap .pbH.hp{animation:none}}
@media (max-height:500px){
body .pbIntro{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .pbIntro::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-pbIntro) .pbIntro small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-pbIntro) .pbIntro .pbSafe{display:none}
body:not(.ibo-pbIntro) .pbIntro .pbBar{display:none}
body.ibo-pbIntro .pbIntro::after{content:'▴'}
.pbG1141{grid-template-columns:repeat(4,minmax(0,1fr))}.pbC1141{padding:6px 4px 8px;font-size:14px}.pbC1141 svg{max-width:84px}.pbC1141 small{font-size:11.5px}
}
@media (max-width:520px){.pbG1141{grid-template-columns:repeat(2,minmax(0,1fr))}.pbBig1141{flex-direction:column;align-items:stretch}.pbBig1141 svg{max-width:none;width:auto;height:180px;max-height:180px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.pbIntro'))return;document.body.classList.toggle('ibo-pbIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
