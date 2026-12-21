/* ================= v1.143 소금쟁이 노트 (💧 소금쟁이 물결 신호 이어서, C4) =================
   - v1.142에서 숲 속 작은 웅덩이에 톡! 물결을 보내 소금쟁이를 모으게 했지만, 모은 소금쟁이는 알림과 길잡이 n/2로만 잠깐 보였어요.
     어떤 소금쟁이를 봤는지, 아직 못 본 소금쟁이는 무엇인지 다시 볼 곳이 없었어요(나비 웅덩이 노트 v1.141과 같은 문제).
   - 도감 맨 끝에 '💧 소금쟁이' 탭(소금쟁이를 한 번이라도 모아 관찰한 뒤 나타나요): 4칸(소금쟁이·애소금쟁이·등빨간소금쟁이 + 왕소금쟁이).
     · 본 소금쟁이: 위에서 본 작은 웅덩이에 소금쟁이들이 다리를 쫙 펴고 떠 있는 그림(다리 끝 물 자국) + 이름 + 모은 수
     · 아직 못 본 칸: 어두운 웅덩이 그림자 + ❓ + 찾는 힌트
     · 맨 위 안내 상자: 소금쟁이 노트 n/4 막대, 관찰한 웅덩이 n곳, 오늘 n/2, 지금 상태(근처 웅덩이 / 밤 / 소금쟁이 없는 지역 / 낮에 숲 땅 살피기),
       근처에 아직 관찰 안 한 웅덩이가 있으면 '💧 소금쟁이 웅덩이 찾기' 버튼, 소금쟁이 박사 업적 칸, 보낸 물결 수(웅덩이 하나에 평균 몇 번) 줄.
   - 카드를 누르면 크게 보기(그림·이야기·이름·모은 수·처음 본 날). 크게 보기에서 '▶ 톡! 물결 보내기'를 누르면
     그림 아래 물가에서 물결 고리가 퍼지고, 그림 속 소금쟁이들이 노를 저어 그쪽으로 미끄러져 왔다가 돌아가요(5초, 본 소금쟁이만).
   - 길잡이 '📖 소금쟁이 노트 n/4'(1가지 이상 보고 다 보기 전).
   - 저장: 형식 v13 그대로. v1.142의 save.trk.ws1142 {k:처음 본 날, c:모은 수, N, r:보낸 물결 수}를 읽기만 해요. 탭을 열어도 저장 안 해요.
*/
const SJ1143={opened:0,big:null,force:false,err:null,ripT:0,tm:0,n:{go:0,open:0,rip:0}};
const SJH1143={strider:'긴 다리로 쭉쭉 · 숲 속 작은 웅덩이에서 흔해요',small:'작은 소금쟁이 여럿이 우르르 · 숲 속 작은 웅덩이',
  redback:'등에 붉은 줄이 있어요 · 숲 속 작은 웅덩이를 살펴봐요',giant:'아주 가끔 · 커다란 소금쟁이가 깨끗한 웅덩이에 와요'};
/* 그림 속 소금쟁이 자리(같은 종류는 늘 같은 모양, 난수 없음): [x,y,돌림] */
const SJP1143=[[31,33,-30],[67,30,38],[50,50,8],[28,57,-62],[72,56,70],[49,22,-6]];
const SJN1143={strider:5,small:6,redback:4,giant:2},SJS1143={strider:0.8,small:0.6,redback:0.76,giant:1.18};
const SJO1143={x:50,y:75};/* 물결이 시작하는 곳(그림 아래 물가 = 내 쪽) */
function sjErr1143(e){if(!SJ1143.err){SJ1143.err=String(e&&e.stack||e);console.warn('sj1143',e);}}
function sjRegOk1143(){try{return csRegOk1126();}catch(e){return false;}}
function sjHex1143(c){return '#'+(c>>>0).toString(16).padStart(6,'0');}
/* 읽기만 */
function sjState1143(){const r=wsRec1142()||{};const L=WSK1142.map((K,i)=>({K,i,known:!!(r.k&&r.k[K.id]),f:r.k&&r.k[K.id]||null,c:r.c&&+r.c[K.id]||0}));
  let near=0,undone=0;try{for(const s of WS1142.list){near++;if(!s.done)undone++;}}catch(e){}
  let place=false;try{place=wsPlaceOk1142();}catch(e){}
  const N=wsN1142(),rip=+r.r||0;
  return{L,kinds:L.filter(x=>x.known).length,N,rip,avg:N&&rip?Math.round(rip/N*10)/10:0,today:wsToday1142(),bonus:wsBonusToday1142(),near,undone,place,regOk:sjRegOk1143(),night:!!isNight,all:L.every(x=>x.known)};}
function sjShow1143(){try{return SJ1143.force||wsKinds1142()>0;}catch(e){return false;}}
function sjTab1143(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="ws1143"]')||!sjShow1143())return;const s=sjState1143();
  tb.insertAdjacentHTML('beforeend',`<button data-r="ws1143" class="sjT1143${dexReg==='ws1143'?' on':''}">💧 소금쟁이<small>${s.kinds}/${WSK1142.length}</small></button>`);}
/* 위에서 본 소금쟁이 한 마리(몸 축 = x 0, 머리 = 위). 가운데 긴 다리(노)는 .sjL로 따로 움직여요 */
function sjBug1143(K,known){const bd=known?sjHex1143(K.col):'none',st=known?'#1e1812':'#6a625a',da=known?'':' stroke-dasharray="1.4 1.2"',lw=known?0.55:0.5;
  let front='',hind='',mid='',dim='';
  for(const sx of [1,-1]){
    front+=`<path d="M${0.7*sx} -3.6 L${2.6*sx} -6 L${2.2*sx} -8.4" stroke="${st}" stroke-width="${lw}" fill="none"${da}/>`;
    hind+=`<path d="M${0.7*sx} 1.6 L${5.6*sx} 6.4 L${8.6*sx} 13.6" stroke="${st}" stroke-width="${lw}" fill="none"${da}/>`;
    mid+=`<path d="M${0.9*sx} -1 L${8.8*sx} -3.2 L${14.2*sx} 3.6" stroke="${st}" stroke-width="${lw}" fill="none"${da}/>`;
    if(known)dim+=`<circle cx="${14.2*sx}" cy="3.6" r="1.5" fill="#d6ecf6" opacity=".55" stroke="#ffffff" stroke-width=".3"/><circle cx="${8.6*sx}" cy="13.6" r="1.3" fill="#d6ecf6" opacity=".5" stroke="#ffffff" stroke-width=".3"/><circle cx="${2.2*sx}" cy="-8.4" r="0.8" fill="#d6ecf6" opacity=".45"/>`;}
  let body=`<ellipse cx="0" cy="-0.6" rx="1.25" ry="4.8" fill="${bd}" stroke="${st}" stroke-width="${known?0.3:0.5}"${da}/><ellipse cx="0" cy="-5.9" rx="0.85" ry="1.1" fill="${bd}" stroke="${st}" stroke-width="${known?0.3:0.5}"${da}/>`;
  if(known&&K.stripe)body+=`<path d="M0 -4.4 L0 3.2" stroke="${sjHex1143(K.stripe)}" stroke-width="0.8" stroke-linecap="round"/>`;
  if(known)body+=`<path d="M-0.4 -6.8 L-1.6 -9.6 M0.4 -6.8 L1.6 -9.6" stroke="${st}" stroke-width="0.35" fill="none"/>`;
  return `${dim}${front}${hind}<g class="sjL">${mid}</g>${body}`;}
function sjSvg1143(K,known,big){
  let g=`<rect x="0" y="0" width="100" height="90" fill="${known?'url(#sjbg1143)':'#2a2e30'}"/>`;
  if(known){g+=`<defs><linearGradient id="sjbg1143" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa856"/><stop offset="1" stop-color="#6a8a48"/></linearGradient>
<radialGradient id="sjw1143" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#9ccbe0"/><stop offset=".7" stop-color="#5e9cba"/><stop offset="1" stop-color="#3e7896"/></radialGradient></defs>`;
    for(const [a,b,h] of [[6,20,7],[94,24,6],[8,80,6],[93,78,7],[20,6,5],[80,6,6]])g+=`<path d="M${a} ${b} l-1.4 -${h} M${a} ${b} l1.5 -${h-1} M${a} ${b} l0 -${h+1}" stroke="#3f7a2a" stroke-width="1" fill="none"/>`;}
  /* 둑 + 물 + 연잎 + 하늘빛 */
  g+=`<ellipse cx="50" cy="45" rx="45" ry="38" fill="${known?'#6a5236':'#3a3632'}"/>`;
  g+=`<ellipse cx="50" cy="45" rx="41" ry="34" fill="${known?'url(#sjw1143)':'#30383c'}"${known?'':' stroke="#566068" stroke-dasharray="3 3"'}/>`;
  if(known){g+=`<ellipse cx="38" cy="30" rx="11" ry="3" fill="#ffffff" opacity=".18"/>`;
    for(const [a,b,r] of [[80,40,5],[17,46,4],[62,71,4.5]])g+=`<path d="M${a} ${b} m${r} 0 a${r} ${r*0.8} 0 1 1 -1.6 -${r*0.5} L${a} ${b} Z" fill="#4e9a3a" stroke="#3a7a2a" stroke-width=".5"/>`;}
  for(const [a,b] of [[10,40],[14,64],[34,82],[66,82],[88,62],[90,34],[72,10],[28,9]])g+=`<ellipse cx="${a}" cy="${b}" rx="3" ry="2" fill="${known?'#8a7e6e':'#48443e'}"/>`;
  /* 물결 고리(톡! 물결 보내기 때만 보여요) */
  if(known&&big)for(let i=0;i<3;i++)g+=`<circle class="sjRg" cx="${SJO1143.x}" cy="${SJO1143.y}" r="4" fill="none" stroke="#ffffff" stroke-width="1" vector-effect="non-scaling-stroke" style="animation-delay:${(i*0.45).toFixed(2)}s"/>`;
  const n=known?SJN1143[K.id]||4:3,sc=SJS1143[K.id]||0.7;
  g+='<g class="sjBs">';for(let i=0;i<n;i++){const [x,y,r]=SJP1143[i];
    const dx=((SJO1143.x-x)*0.5).toFixed(1),dy=((SJO1143.y-6-y)*0.5).toFixed(1);
    g+=`<g class="sjM" style="--dx:${dx}px;--dy:${dy}px;animation-delay:${(0.25+i*0.12).toFixed(2)}s"><g transform="translate(${x} ${y}) rotate(${r}) scale(${sc})"><g class="sjI" style="animation-delay:${(-(i*0.53)%2).toFixed(2)}s">${sjBug1143(K,known)}</g></g></g>`;}
  g+='</g>';
  if(!known)g+=`<text x="50" y="53" text-anchor="middle" font-size="22" fill="#d8d0c8" font-family="Jua,sans-serif">?</text>`;
  return `<svg viewBox="0 0 100 90" aria-hidden="true" class="${big?'sjBigS':''}">${g}</svg>`;}
function sjCard1143(x){const K=x.K;
  if(x.known)return `<button class="sjC1143 ok${K.rare?' em':''}" data-sj1143="${x.i}">${sjSvg1143(K,true)}<b>${K.nm}</b><small>${x.c?`모은 ${x.c}번`:'모았어요'} · 물결 신호</small></button>`;
  return `<button class="sjC1143 no" data-sj1143="${x.i}">${sjSvg1143(K,false)}<b>❓ ${K.rare?'아직 못 본 소금쟁이':'아직 못 본 무리'}</b><small>${SJH1143[K.id]||''}</small></button>`;}
function sjFmtD1143(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
function renderSj1143(base){try{
  sjStop1143();
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('ws1143on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on','sn1132on','wb1134on','at1137on','pd1141on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));sjTab1143();const tb=$('#dTabs').querySelector('[data-r="ws1143"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=sjState1143(),a=typeof ACH_BY!=='undefined'&&ACH_BY.ws4,M=WSK1142.length;
  const now1=!s.regOk?'🌍 이 지역엔 소금쟁이 웅덩이가 안 보여요. 한국·정글 같은 숲 지역에서 찾아봐요.'
    :s.night?'🌙 지금은 밤이에요. 소금쟁이는 낮에 작은 웅덩이 위를 미끄러져요.'
    :s.undone?'💧 지금 근처 작은 웅덩이에 소금쟁이가 있어요! 가까이 가서 톡! 물결을 보내요.'
    :s.place?'🌳 낮에 숲 속 작은 웅덩이를 찾아봐요. 소금쟁이가 물 위를 미끄러져요.':'🌳 숲 땅 위를 걸으며 살펴봐요(집·물속에선 안 보여요).';
  let h=`<div class="sjIntro">💧 소금쟁이 노트 · ${s.kinds}/${M} · 관찰한 웅덩이 ${s.N}곳 · 오늘 ${Math.min(s.today,WS_GOAL1142)}/${WS_GOAL1142}${s.bonus?' ✅':''}<small>${now1}${s.bonus?'':` 하루 ${WS_GOAL1142}곳 관찰하면 🪙${WS_RW1142} ✨1.`}</small>
  <div class="sjBar"><i style="width:${Math.round(s.kinds/M*100)}%"></i></div>
  <div class="sjMs"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 소금쟁이 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.undone&&s.place&&!s.night?'<button data-sj1143go="1">💧 소금쟁이 웅덩이 찾기</button>':''}</div>
  <div class="sjSafe">💧 웅덩이 4.5m 안에 가면 이름표가 '톡! 물결 보내기' 버튼이 돼요.${s.rip?` 지금까지 보낸 물결 ${s.rip}번(웅덩이 하나에 평균 ${s.avg}번).`:''}</div></div>`;
  h+=`<div class="sjG1143">${s.L.map(sjCard1143).join('')}</div>`;
  if(SJ1143.big!=null&&s.L[SJ1143.big]){const x=s.L[SJ1143.big],K=x.K;
    const sub=x.known?[x.c?`모은 ${x.c}번`:'',x.f?`처음 본 날 ${sjFmtD1143(x.f)}`:''].filter(Boolean).join(' · '):`힌트: ${SJH1143[K.id]||''}`;
    h+=`<div class="sjBig1143 ${x.known?'ok':'no'}" data-sjbig="${SJ1143.big}">${sjSvg1143(K,x.known,true)}<div><b>${x.known?'💧 '+K.nm:(K.rare?'❓ 아직 못 본 소금쟁이':'❓ 아직 못 본 무리')}<small>${sub}</small></b>
      <p>${x.known?K.fact:K.rare?'낮에 숲 속 작은 웅덩이를 찾아다니다 보면 아주 가끔 긴 다리를 쫙 편 커다란 소금쟁이가 있어요. 톡톡 물결을 보내 불러 봐요.':'낮에 숲 속 작은 웅덩이를 찾아요. 4.5m 안에 가서 톡! 물결 보내기를 누르면 소금쟁이가 먹이인 줄 알고 모여요.'}</p>
      <div class="sjBtns">${x.known?'<button data-sjr1143="1">▶ 톡! 물결 보내기</button>':''}<button data-sjx1143="1">닫기</button></div></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 소금쟁이 ${s.kinds}/${M} · 관찰한 웅덩이 ${s.N}곳`;
  SJ1143.opened++;}catch(e){sjErr1143(e);}}
{const _rd1143=renderDex;renderDex=function(){document.body.classList.toggle('ws1143on',dexReg==='ws1143');if(dexReg!=='ws1143')sjStop1143();
  if(dexReg==='ws1143'){renderSj1143(_rd1143);return;}
  _rd1143.apply(this,arguments);try{sjTab1143();}catch(e){sjErr1143(e);}};}
/* 톡! 물결 보내기: 크게 보기 그림 아래 물가에서 물결 고리가 퍼지고 소금쟁이들이 그쪽으로 왔다가 돌아가요(5초, CSS 움직임) */
function sjStop1143(){if(SJ1143.tm){clearTimeout(SJ1143.tm);SJ1143.tm=0;}document.querySelectorAll('.sjBig1143.rip').forEach(el=>el.classList.remove('rip'));}
function sjRipple1143(){const b=document.querySelector('.sjBig1143.ok');if(!b)return false;sjStop1143();void b.offsetWidth;SJ1143.n.rip++;SJ1143.ripT=performance.now();b.classList.add('rip');try{sfx('tap');}catch(e){}
  SJ1143.tm=setTimeout(()=>{SJ1143.tm=0;b.classList.remove('rip');},5000);return true;}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='ws1143')return;const t=e.target;try{
  const g=t.closest('button[data-sj1143go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}SJ1143.n.go++;sjStop1143();closeDex();goGo1300('ws1142');return;}
  const m=t.closest('button[data-sjr1143]');if(m){e.stopPropagation();sjRipple1143();return;}
  const x=t.closest('button[data-sjx1143]');if(x){e.stopPropagation();SJ1143.big=null;renderDex();return;}
  const c=t.closest('button[data-sj1143]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.sj1143;SJ1143.big=SJ1143.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.sjBig1143');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){sjErr1143(err);}});
function openSj1143(){try{bagP.classList.remove('open');}catch(e){}SJ1143.big=null;SJ1143.n.open++;dexReg='ws1143';openDex();try{tabShow1350();}catch(e){}}
/* 도감을 닫으면 움직임도 멈춰요 */
{const _cd1143=closeDex;closeDex=function(){sjStop1143();return _cd1143.apply(this,arguments);};}
/* 길잡이 */
{const _gg1143=goGo1300;goGo1300=function(go){if(go==='dex:ws1143'){$('#quest').classList.remove('on');G1300.go++;openSj1143();return;}return _gg1143.apply(this,arguments);};}
{const _g1143=goals1300;goals1300=function(){const G=_g1143.apply(this,arguments);try{const s=sjState1143();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='wsbook1143')){const it={k:'wsbook1143',t:`📖 소금쟁이 노트 ${s.kinds}/${WSK1142.length}`,sub:'모은 소금쟁이 그림과 이야기, 못 본 소금쟁이 힌트를 볼 수 있어요',r:s.kinds/WSK1142.length,rw:'',btn:'노트',go:'dex:ws1143'};
    let j=-1;for(const k of ['ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','csbox1127']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){sjErr1143(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{SJ1143:{get:()=>SJ1143,configurable:true},sjState1143:{value:sjState1143,configurable:true},
  openSj1143:{value:openSj1143,configurable:true},sjRipple1143:{value:sjRipple1143,configurable:true},goals1143:{value:()=>goals1300(),configurable:true},
  goGo1143:{value:g=>goGo1300(g),configurable:true},closeDex1143:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="sj1143s">
#dTabs button.sjT1143{background:linear-gradient(135deg,#1a8aa8,#3a6ad8);color:#fff}#dTabs button.sjT1143.on{outline:3px solid #c8f0ff}
body.ws1143on .dfl,body.ws1143on .fl120,body.ws1143on .sl126{display:none!important}
body .sjIntro{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#1e7a98,#2e5aa8)!important;grid-column:1/-1}
body .sjIntro small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .sjIntro .sjBar{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .sjIntro .sjBar i{display:block;height:100%;background:linear-gradient(90deg,#c8f4ff,#6ad0f0);border-radius:99px}
body .sjIntro .sjMs{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .sjIntro .sjMs span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .sjIntro .sjMs span.ok{background:#e8f8ff;color:#1e4a62}body .sjIntro .sjMs span b{display:block;font-size:12px;opacity:.9}
body .sjIntro .sjMs button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
body .sjIntro .sjSafe{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.18);border-radius:var(--r-sm,12px);padding:4px 8px}
.sjG1143{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.sjC1143{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#f2fbff,#d6ecf6);color:#1e3a52;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer}
.sjC1143 svg,.sjBig1143 svg{width:100%;max-width:120px;height:auto;aspect-ratio:100/90;border-radius:12px}
.sjC1143 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#3a5a72;text-align:center}
.sjC1143.em{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #4ac0e8}
.sjC1143.no{background:linear-gradient(180deg,#4e5254,#34383a);color:#e8eef0}.sjC1143.no small{color:#c8d2d6}
.sjBig1143{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#f2fbff,#cce6f2);color:#1e3a52;margin-top:8px}
.sjBig1143.no{background:linear-gradient(135deg,#46494a,#2a2e30);color:#f0f4f6}
.sjBig1143 svg{flex:0 0 36%;max-width:200px}.sjBig1143>div{flex:1 1 auto;min-width:0}
.sjBig1143 b{font:17px/1.3 'Jua',sans-serif}.sjBig1143 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.sjBig1143 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.sjBig1143 .sjBtns{display:flex;gap:8px;flex-wrap:wrap}
.sjBig1143 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#1e7a98;color:#fff;font:15px 'Jua',sans-serif}
.sjBig1143 button[data-sjr1143]{background:#ffe14d;color:#4a2a10;box-shadow:0 3px 0 #b89a20}
.sjBig1143.rip svg{box-shadow:0 0 0 3px #4ac0e8}
.sjRg{opacity:0;transform-box:fill-box;transform-origin:center}
.sjBig1143.rip .sjRg{animation:sjRing1143 1.5s ease-out 2}
.sjBig1143.rip .sjM{animation:sjCome1143 4.6s ease-in-out both}
.sjBig1143.rip .sjL{animation:sjOar1143 .5s ease-in-out infinite}
@keyframes sjRing1143{0%{opacity:.9;transform:scale(.3)}100%{opacity:0;transform:scale(6)}}
@keyframes sjCome1143{0%,8%{transform:translate(0,0)}55%,78%{transform:translate(var(--dx),var(--dy))}100%{transform:translate(0,0)}}
@keyframes sjOar1143{0%,100%{transform:translateY(0)}50%{transform:translateY(1.8px)}}
@media (prefers-reduced-motion:reduce){.sjBig1143.rip .sjL{animation:none}.sjBig1143.rip .sjRg{animation-duration:3s;animation-iteration-count:1}}
@media (max-height:500px){
body .sjIntro{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .sjIntro::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-sjIntro) .sjIntro small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-sjIntro) .sjIntro .sjSafe{display:none}
body:not(.ibo-sjIntro) .sjIntro .sjBar{display:none}
body.ibo-sjIntro .sjIntro::after{content:'▴'}
.sjG1143{grid-template-columns:repeat(4,minmax(0,1fr))}.sjC1143{padding:6px 4px 8px;font-size:14px}.sjC1143 svg{max-width:84px}.sjC1143 small{font-size:11.5px}
}
@media (max-width:520px){.sjG1143{grid-template-columns:repeat(2,minmax(0,1fr))}.sjBig1143{flex-direction:column;align-items:stretch}.sjBig1143 svg{max-width:none;width:auto;height:180px;max-height:180px;align-self:center}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.sjIntro'))return;document.body.classList.toggle('ibo-sjIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
