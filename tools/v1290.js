/* ================= v1.29 밸런스 1단계 (ROADMAP C3) =================
   - 출현 점검(test/balance.mjs, docs/BALANCE.md): 새 플레이어(행운 1배) 기준으로 아주 희귀(★4)·전설(★5) 친구를
     처음 만나기까지 평균 6분·25분, 운이 나쁜 10%는 14분·57분 넘게 걸렸어요(그 친구가 나오는 시간대에 그 지역에서 놀 때).
     쉬는 시간 알림(20~60분)을 쓰는 아이는 전설을 한 번도 못 볼 수 있어요.
     → '오래 못 만난 친구 보정': 아주 희귀·전설 친구가 30초마다 나올지 정하는 판에서 못 나오면 다음 판 확률이 처음의 5%씩 올라가요
       (최대 50%). 나타나면 처음으로 돌아가요. 평균 기다림 전설 25분 → 13분, 운 나쁜 10% 57분 → 26분, 아주 희귀 6분 → 5분(10%: 14분 → 10분).
       흔함~희귀(★1~3)는 그대로예요. 기다린 판 수는 이 기기에만 둬요(localStorage 'summer-catch-bal', 게임 기록 아님).
   - 기기 안 놀이 통계(C3 측정): 나타난 친구·잡은 친구(등급별), 채집채·뜰채로 노린 횟수와 잡은 횟수, 잡은 방법, 코인·별가루 들어옴/씀,
     놀이 시간(지역별)을 이 기기에 모아요(localStorage 'summer-catch-stats', 게임 기록 아님). 설정 → 📈 놀이 통계에서 보고 복사,
     🐞 문제 알리기에도 한 줄로 붙어요. 폰에서 모은 숫자로 다음 단계(포획률·코인 흐름 조정)를 해요.
   - 저장 데이터(SAVE_V14)는 건드리지 않아요.
*/
const BAL1290={on:true,a:0.05,cap:0.5,minTier:4,miss:{},key:'summer-catch-bal',dirty:false,log:[]};
const STAT1290_KEY='summer-catch-stats';
let STAT1290=null;
function stat1290New(){return {v:1,since:Date.now(),play:0,seen:[0,0,0,0,0,0],got:[0,0,0,0,0,0],rare:0,how:{},tries:0,hits:0,coinIn:0,coinOut:0,dustIn:0,dustOut:0,reg:{}};}
(function(){
  try{const o=JSON.parse(localStorage.getItem(STAT1290_KEY)||'null');
    if(o&&o.v===1&&Array.isArray(o.seen)&&o.seen.length===6&&Array.isArray(o.got)&&o.got.length===6){STAT1290=Object.assign(stat1290New(),o);}}catch(e){}
  if(!STAT1290)STAT1290=stat1290New();
  try{const b=JSON.parse(localStorage.getItem(BAL1290.key)||'null');if(b&&b.miss&&typeof b.miss==='object')for(const [k,v] of Object.entries(b.miss))if(SPI[k]&&v>0)BAL1290.miss[k]=Math.min(400,v|0);}catch(e){}
})();
function stat1290Save(){try{localStorage.setItem(STAT1290_KEY,JSON.stringify(STAT1290));}catch(e){}
  if(BAL1290.dirty){try{localStorage.setItem(BAL1290.key,JSON.stringify({miss:BAL1290.miss}));BAL1290.dirty=false;}catch(e){}}}
const tier1290=sp=>Math.min(5,Math.max(1,(sp&&sp.tier)|0||1));

/* ---- 오래 못 만난 친구 보정 ---- */
function bal1290Pe(fr,k){return Math.max(fr,Math.min(BAL1290.cap,fr*(1+BAL1290.a*(k|0))));}
/* 30초 판 기준 기다림(분): 평균·절반·90% */
function bal1290Expect(p0,a,cap){a=a===undefined?BAL1290.a:a;cap=cap===undefined?BAL1290.cap:cap;let S=1,E=0,n=0,p50=null,p90=null;
  while(n<6000){E+=S;const p=Math.max(p0,Math.min(cap,p0*(1+a*n)));S*=1-p;n++;if(p50===null&&S<=0.5)p50=n;if(p90===null&&S<=0.1)p90=n;if(S<1e-6)break;}
  return {mean:+(E/2).toFixed(1),p50:(p50||n)/2,p90:(p90||n)/2};}
function bal1290Live(){return BAL1290.on&&typeof REG!=='undefined'&&REG&&!(typeof HOME!=='undefined'&&HOME.on)&&!(typeof ANOM!=='undefined'&&ANOM.on);}
function bal1290Pre(){
  if(!bal1290Live())return;
  for(const sp of SPECIES){
    if(sp.reg!==REG.id||sp.mode==='stone'||sp.keepN||tier1290(sp)<BAL1290.minTier||!timeOk(sp))continue;
    if(sp._rt&&now<=sp._rt)continue;
    const tgt=sp.n*Math.min(1,tierOf(sp).w*luck())*ecoMul(sp),base=Math.floor(tgt),fr=tgt-base;if(fr<=0)continue;
    const have=creatures.filter(c=>c.sp===sp).length>base,k=BAL1290.miss[sp.id]|0;
    sp._rt=now+30;sp._extra=Math.random()<(have?fr:bal1290Pe(fr,k));
    if(!have&&!sp._extra){BAL1290.miss[sp.id]=k+1;BAL1290.dirty=true;}
  }
}
function bal1290Post(){
  if(!bal1290Live())return;
  for(const id in BAL1290.miss){const sp=SPI[id];if(!sp||sp.reg!==REG.id)continue;
    if(creatures.some(c=>c.sp===sp)){BAL1290.log.push({id,k:BAL1290.miss[id],t:Date.now()});if(BAL1290.log.length>20)BAL1290.log.shift();delete BAL1290.miss[id];BAL1290.dirty=true;}}
}
{const _man1290=manage;manage=function(initial){try{bal1290Pre();}catch(e){}const r=_man1290(initial);try{bal1290Post();}catch(e){}return r;};}

/* ---- 놀이 통계 모으기 ---- */
{const _mk1290=makeCreature;makeCreature=function(sp,spot){const c=_mk1290(sp,spot);try{if(c&&sp)STAT1290.seen[tier1290(sp)]++;}catch(e){}return c;};}
{const _sc1290=startCine;startCine=function(o,c,how,at){try{if(o&&o.sp){STAT1290.got[tier1290(o.sp)]++;if(o.rare)STAT1290.rare++;const h=how||'swing';STAT1290.how[h]=(STAT1290.how[h]||0)+1;}}catch(e){}return _sc1290(o,c,how,at);};}
{const _sw1290=swingHit;swingHit=function(){let t=null,g0=0;try{camera.getWorldDirection(camDir);t=findTarget(3.3,0.7);g0=STAT1290.got.reduce((a,b)=>a+b,0);}catch(e){}
  const r=_sw1290.apply(this,arguments);
  try{if(t){STAT1290.tries++;if(STAT1290.got.reduce((a,b)=>a+b,0)>g0||(typeof pendingCatch!=='undefined'&&pendingCatch.includes(t)))STAT1290.hits++;}}catch(e){}return r;};}
{const _scp1290=scoop;scoop=function(pt){let s=null,g0=0;try{s=swimmerNear(pt,1.5+gearScoopR());g0=STAT1290.got.reduce((a,b)=>a+b,0);}catch(e){}
  const r=_scp1290.apply(this,arguments);
  try{if(s){STAT1290.tries++;if(STAT1290.got.reduce((a,b)=>a+b,0)>g0||(typeof pendingCatch!=='undefined'&&pendingCatch.includes(s.c)))STAT1290.hits++;}}catch(e){}return r;};}
const ST1290={c:null,d:null,n:0};
function stat1290Tick(){
  try{const c=save.coins|0,d=save.dust|0;
    if(ST1290.c!==null){const dc=c-ST1290.c,dd=d-ST1290.d;
      if(Math.abs(dc)<100000){if(dc>0)STAT1290.coinIn+=dc;else STAT1290.coinOut-=dc;}
      if(Math.abs(dd)<10000){if(dd>0)STAT1290.dustIn+=dd;else STAT1290.dustOut-=dd;}}
    ST1290.c=c;ST1290.d=d;
    let run=document.visibilityState==='visible';try{if(typeof paused==='function'&&paused())run=false;}catch(e){}
    if(run){STAT1290.play++;const k=(typeof HOME!=='undefined'&&HOME.on)?'home':(typeof ANOM!=='undefined'&&ANOM.on)?'rift':(typeof SW!=='undefined'&&SW.under)?'deep':(REG&&REG.id)||'?';STAT1290.reg[k]=(STAT1290.reg[k]||0)+1;}
    if(++ST1290.n%10===0)stat1290Save();
  }catch(e){}
}
setInterval(stat1290Tick,1000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')stat1290Save();});
addEventListener('pagehide',stat1290Save);

/* ---- 보여 주기 ---- */
const REG1290={korea:'한국 시골',jungle:'아마존',desert:'사막',savanna:'사바나',outback:'아웃백',home:'집 안',rift:'이상 공간',deep:'물속'};
const HOW1290={swing:'채집채',net:'그물',scoop:'뜰채',stone:'돌 들추기',beast:'큰 동물 그물',dig:'땅 파기'};
function fmtMin1290(s){s=s|0;const h=Math.floor(s/3600),m=Math.round((s%3600)/60);return h?`${h}시간 ${m}분`:`${m}분`;}
function stat1290Rate(){return STAT1290.tries?Math.round(STAT1290.hits/STAT1290.tries*100):null;}
function stat1290Text(){const S=STAT1290,r=stat1290Rate(),since=new Date(S.since+9*3600e3).toISOString().slice(0,10);
  const how=Object.entries(S.how).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${HOW1290[k]||k} ${v}`).join(', ')||'없음';
  const reg=Object.entries(S.reg).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>`${REG1290[k]||k} ${fmtMin1290(v)}`).join(', ')||'없음';
  const wait=Object.keys(BAL1290.miss).length;
  return [`[여름방학 채집왕 ${typeof APP_VER!=='undefined'?APP_VER:''} 놀이 통계] ${since}부터 · 놀이 ${fmtMin1290(S.play)}`,
    `나타난 친구(★1~5): ${S.seen.slice(1).join('/')}`,
    `잡은 친구(★1~5): ${S.got.slice(1).join('/')} · 희귀 변이 ${S.rare}`,
    `채집채·뜰채로 노림 ${S.tries}번 → 잡음 ${S.hits}번${r!==null?` (${r}%)`:''}`,
    `잡은 방법: ${how}`,
    `코인: 들어옴 ${S.coinIn} · 씀 ${S.coinOut} · 별가루: 들어옴 ${S.dustIn} · 씀 ${S.dustOut}`,
    `지역별 시간: ${reg}`,
    `오래 못 만난 친구 보정: 기다리는 친구 ${wait}종`].join('\n');}
function stat1290Line(){const S=STAT1290,r=stat1290Rate();return `놀이 통계: ${fmtMin1290(S.play)} · 나타남 ${S.seen.slice(1).join('/')} · 잡음 ${S.got.slice(1).join('/')} · 노림 ${S.tries}→${S.hits}${r!==null?`(${r}%)`:''} · 코인 +${S.coinIn}/-${S.coinOut} · 보정 대기 ${Object.keys(BAL1290.miss).length}종`;}
if(typeof bugText==='function'){const _bt1290=bugText;bugText=function(){let t=_bt1290();try{t+='\n'+stat1290Line();}catch(e){}return t;};}
document.head.insertAdjacentHTML('beforeend',`<style>
#bStat1290{border:0;padding:8px 14px;font-weight:700;font-family:'Jua',sans-serif!important;font-size:15px!important;border-radius:var(--r-sm)!important;background:var(--c-info-bg)!important;color:var(--c-info-ink)!important}
#statO .card{max-width:520px;max-height:calc(100vh - 16px);overflow-y:auto}
#statO .st1290T{width:100%;border-collapse:collapse;margin:6px 0 10px;font-size:15px}
#statO .st1290T th,#statO .st1290T td{padding:7px 8px;border-bottom:1px solid #e6edf2;text-align:right}
#statO .st1290T th:first-child,#statO .st1290T td:first-child{text-align:center}
#statO .st1290T thead th{color:#5b6b78;font-weight:700;font-size:13px}
#statO .st1290K{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:4px 0 8px}
#statO .st1290K div{background:#f4f8fb;border-radius:var(--r-sm,12px);padding:9px 10px;font-size:13px;color:#5b6b78}
#statO .st1290K b{display:block;font-size:19px;color:#23323d;margin-top:2px}
#statO .st1290S{font-size:13px;color:#5b6b78;line-height:1.55;margin:4px 0}
#statO .perfBtns{display:flex;gap:8px;flex-wrap:wrap}
#statO .perfBtns button{min-height:48px;flex:1}
</style>`);
function stat1290Open(){stat1290Tick();let o=$('#statO');
  if(!o){document.body.insertAdjacentHTML('beforeend','<div class="ov" id="statO"><div class="card"><div class="dh"><h2>📈 놀이 통계</h2><button class="x" id="statX" aria-label="닫기">✕</button></div><div id="statBody"></div><div class="perfBtns"><button class="big b-or" id="statCopy">📋 복사하기</button></div><p class="sn" id="statMsg">이 기기에서 모은 숫자예요. 복사해서 Slack에 보내 주시면 친구가 나오는 정도와 코인을 맞출게요. 개인 정보는 없어요.</p></div></div>');
    o=$('#statO');$('#statX').onclick=()=>o.classList.remove('on');
    $('#statCopy').onclick=()=>{const t=stat1290Text(),msg=$('#statMsg'),ok=()=>{msg.textContent='복사했어요! Slack에 붙여 넣어 주세요.';try{sfx&&sfx('tap');}catch(e){}};
      const fb=()=>{try{const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;left:-9999px';document.body.appendChild(ta);ta.select();const r=document.execCommand('copy');ta.remove();if(r)ok();else throw 0;}catch(e){msg.textContent='복사가 안 돼요. 화면을 캡처해 보내 주세요.';}};
      try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb();}catch(e){fb();}};}
  const S=STAT1290,r=stat1290Rate(),tn=['','흔함','보통','희귀','아주 희귀','전설'];
  let rows='';for(let t=1;t<=5;t++)rows+=`<tr><td>${'★'.repeat(t)} ${tn[t]}</td><td>${S.seen[t]}</td><td>${S.got[t]}</td></tr>`;
  const how=Object.entries(S.how).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${HOW1290[k]||k} ${v}`).join(' · ')||'아직 없어요';
  const reg=Object.entries(S.reg).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>`${REG1290[k]||k} ${fmtMin1290(v)}`).join(' · ')||'아직 없어요';
  $('#statBody').innerHTML=`<div class="st1290K"><div>놀이 시간<b>${fmtMin1290(S.play)}</b></div><div>노린 횟수 → 잡음<b>${S.tries} → ${S.hits}${r!==null?` (${r}%)`:''}</b></div><div>코인 들어옴 / 씀<b>🪙${S.coinIn} / ${S.coinOut}</b></div><div>별가루 들어옴 / 씀<b>✨${S.dustIn} / ${S.dustOut}</b></div></div>
<table class="st1290T"><thead><tr><th>등급</th><th>나타난 친구</th><th>잡은 친구</th></tr></thead><tbody>${rows}</tbody></table>
<p class="st1290S">잡은 방법: ${how}</p><p class="st1290S">지역별 시간: ${reg}</p><p class="st1290S">아주 희귀·전설 친구를 오래 못 만나면 조금씩 더 잘 나타나요. ${new Date(S.since+9*3600e3).toISOString().slice(0,10)}부터 모았어요.</p>`;
  document.querySelectorAll('.ov.on').forEach(x=>{if(x.id!=='start'&&x.id!=='statO')x.classList.remove('on');});
  $('#statMsg').textContent='이 기기에서 모은 숫자예요. 복사해서 Slack에 보내 주시면 친구가 나오는 정도와 코인을 맞출게요. 개인 정보는 없어요.';o.classList.add('on');}
(function(){const pr=$('#bPerf')&&$('#bPerf').closest('.srow');
  const html='<div class="srow"><span>놀이 통계 (이 기기에서 만난·잡은 친구, 코인)</span><button id="bStat1290">📈 통계</button></div>';
  if(pr)pr.insertAdjacentHTML('afterend',html);else{const c=$('#settings .card');if(c)c.insertAdjacentHTML('beforeend',html);}
  const b=$('#bStat1290');if(b)b.onclick=()=>{try{sfx&&sfx('tap');}catch(e){}stat1290Open();};})();
if(window.__dbg){Object.defineProperties(window.__dbg,{STAT1290:{get:()=>STAT1290,configurable:true,enumerable:true},creaturesNow:{get:()=>creatures,configurable:true,enumerable:true},REG:{get:()=>REG,configurable:true,enumerable:true}});
Object.assign(window.__dbg,{BAL1290,bal1290Pe,bal1290Expect,bal1290Pre,bal1290Post,stat1290Tick,stat1290Text,stat1290Open,stat1290Save,SPECIES,TIERS,luck,spotsFor,removeCreature,bugText:()=>bugText(),manage:(i)=>manage(i)});}
