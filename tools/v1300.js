/* ================= v1.30 진행 곡선 점검 (ROADMAP C1) =================
   - 진행 데이터 내보내기(디버그 전용 __dbg.prog1300): 장비·강화·탐지·탈것·삽·가구·연구·미션·출석·업적·도감 수를 한 번에 꺼내요.
     test/progress.mjs가 이것으로 '처음 1시간·1주·1달' 목표표 docs/PROGRESSION.md를 만들어요.
   - 다음 목표 길잡이(점검에서 찾은 첫 번째 끊김 채우기): 업적 118개·살 것 85개가 업적·상점·탈것·가방·꾸미기 창에 흩어져 있어
     '다음에 뭘 하지?'가 한눈에 안 보였어요. 미션 창 맨 위에 가장 가까운 목표 3개를 진행 막대로 보여 줘요.
       ① 거의 다 된 업적(친구 방 업적 제외, 받을 보상이 있으면 그것부터) ② 모으는 중인 물건(가장 싼 안 산 장비·강화·탈것·삽·가구, 코인·별가루 진행)
       ③ 새 친구 찾기(지금 지역·시간에 나오는 못 만난 친구 힌트, 다 모았으면 친구가 가장 많이 남은 지역)
       ④ 현실 도감을 다 모으면(점검: 보통 아이 약 2주) 남는 큰 목표인 반짝이 색 친구 진행(n/N)과 지금 지역에서 찾을 친구
     '가기' 버튼으로 해당 창(상점 탭·업적·도감·가방·꾸미기)을 바로 열어요. HUD 미션 버튼 점(dot)은 그대로예요.
   - 저장 데이터(SAVE_V14)는 건드리지 않아요.
*/
function prog1300(){
  const T=x=>typeof x==='undefined'?null:x;
  const ups=UPS.map(u=>({id:u.id,n:u.n,cost:[0,1,2,3,4].map(l=>upCost(u,l))}));
  const veh=Object.entries(VEH).map(([id,v])=>({id,n:v.n,reg:v.reg,c:v.c,s:v.s||0,up:[0,1,2].map(l=>vehCost(id,'s',l))}));
  let gad=null;try{gad=Object.keys(GAD).map(k=>({k,n:GAD[k].n,cost:(()=>{try{const o=save.home.gad.lv[k];return null;}catch(e){return null;}})()}));}catch(e){}
  const ach=ACH.map(a=>({id:a.id,c:a.c,n:a.n,d:a.d,g:a.g,rw:a.rw,ti:a.ti||'',v:(()=>{try{return a.f();}catch(e){return null;}})()}));
  const sp=SPECIES.map(s=>({id:s.id,name:s.name,reg:s.reg,tier:s.tier||1,time:s.time,mode:s.mode,n:s.n,keepN:!!s.keepN,rare:!!s.rare,rareP:s.rare&&s.rare.p||0}));
  const special={};for(const k in SPI){const s=SPI[k];if(!s||SPECIES.includes(s))continue;const r=s.reg||'?';special[r]=(special[r]||0)+1;}
  let ssn=null;try{ssn={list:ssnList().length,goals:ssnGoals(),rw:T(typeof SSN_RW!=='undefined'?SSN_RW:null)};}catch(e){}
  let zones=0,secrets=0;try{for(const r in ZONES19)for(const z of ZONES19[r]){zones++;secrets+=(z.secrets||[]).length;}}catch(e){}
  return {gear:GEAR,ups,items:ITEMS,det:DET,det19:DET19,veh,shovel:SHOVEL,furn:FURN.map(f=>({k:f.k,n:f.n,cost:f.cost})),
    decor:DECOR.filter(d=>!d.coin).map(d=>({k:d.k,n:d.n,cost:d.cost})),gad,res:RES.map(r=>({k:r.k,n:r.n,cost:r.cost})),
    qd:QD.map(q=>({k:q.k,g:q.g,rw:q.rw})),qw:QW.map(q=>({k:q.k,g:q.g,rw:q.rw})),att:ATT,coinT:COIN_T,fest:T(typeof FEST_GOAL!=='undefined'?FEST_GOAL:null),
    ssn,ach,sp,special,rift:T(typeof RIFT!=='undefined'?RIFT.length:null),zones,secrets,tiers:TIERS.map(t=>t&&{w:t.w,n:t.n}),
    farmCapH:farmCapH()};
}

/* ---- 다음 목표 길잡이 ---- */
const G1300={opened:0,go:0,last:null};
function buy1300(){const L=[],own=save.gear&&save.gear.own||{};
  const add=(o)=>{o.s=o.s||0;o.p=o.p||0;L.push(o);};
  for(const t of['net','scoop','gun'])for(const g of GEAR[t])if(g.c&&!own[t+':'+g.id])add({k:'gear',n:g.n,i:g.i,c:g.c,s:g.s,go:'shop:'+t,where:'상점'});
  for(const u of UPS){const l=(save.up&&save.up[u.id])|0;if(l<5){const c=upCost(u,l);add({k:'up',n:`${u.n} Lv.${l+1}`,i:u.i,c:c.c,s:c.s,go:'shop:up',where:'상점 → 강화'});}}
  try{const lv=det19Lv(),nx=DET19[lv+1];if(nx)add({k:'det',n:lv?`감지 지도 Lv.${lv+1}`:'감지 지도',i:'📡',c:nx.c,s:nx.s,go:'shop:item',where:'상점 → 아이템'});}catch(e){}
  try{for(const id of VEH_IDS){const V=VEH[id],o=save.veh.own[id];if(!o)add({k:'veh',n:V.n,i:V.i,c:V.c,s:V.s,go:'shop:veh',where:'상점 → 탈것'});
    else for(const k of['s','q'])if((o[k]|0)<3){add({k:'vup',n:`${V.n} ${VEH_UP[k].n} Lv.${(o[k]|0)+1}`,i:V.i,c:vehCost(id,k,o[k]|0),go:'shop:veh',where:'상점 → 탈것'});}}}catch(e){}
  try{const lv=shovelLv(),N=SHOVEL[lv+1];if(N)add({k:'dig',n:N.n,i:N.i,c:N.c||0,s:N.s,p:N.p,go:'bag',where:'가방 → 땅 파기'});}catch(e){}
  try{for(const f of FURN)if(!save.furn[f.k])add({k:'furn',n:f.n,i:f.e,c:f.cost,go:'deco',where:'사육장 → 꾸미기'});}catch(e){}
  L.sort((a,b)=>a.c-b.c||a.s-b.s);return L;}
function ach1300(){const out=[];for(const a of ACH){if(save.ach[a.id]||a.c===4)continue;let v=0;try{v=a.f();}catch(e){continue;}if(typeof v!=='number'||!isFinite(v))continue;
    if(v>=a.g)continue;out.push({a,v,r:Math.max(0,v)/a.g});}
  out.sort((x,y)=>y.r-x.r||x.a.g-y.a.g);return out;}
function dex1300(){const here=REG&&REGIONS[REG.id]?REG.id:'korea';
  const miss=r=>SPECIES.filter(s=>s.reg===r&&!save.dex[s.id]);
  const L=miss(here);
  if(L.length){const tOk=s=>s.time==='any'||!s.time||(isNight?s.time==='night':s.time!=='night');const pw=s=>(s.n||1)*Math.min(1,(TIERS[s.tier||1]||{w:1}).w);
    const now=L.filter(tOk).sort((a,b)=>pw(b)-pw(a)),sp=now[0]||L.sort((a,b)=>pw(b)-pw(a))[0];
    return {k:'sp',sp,now:!!now[0],reg:here,left:L.length,tot:regSpecies(here).length};}
  let best=null;for(const r of Object.keys(REGIONS)){const n=miss(r).length;if(n&&(!best||n>best.left))best={k:'reg',reg:r,left:n,tot:regSpecies(r).length};}
  if(best)return best;
  const SH=SPECIES.filter(s=>s.rare),got=SH.filter(s=>save.dex[s.id]&&save.dex[s.id].rare).length;if(!SH.length||got>=SH.length)return null;
  const left=SH.filter(s=>!(save.dex[s.id]&&save.dex[s.id].rare)),hereL=left.filter(s=>s.reg===here),pool=hereL.length?hereL:left;
  const sp=pool.slice().sort((a,b)=>(b.rare.p||0)-(a.rare.p||0))[0];
  return {k:'shiny',sp,n:got,N:SH.length};}
function goals1300(){const G=[];
  const cl=typeof achClaimable==='function'?achClaimable():0;
  if(cl>0)G.push({k:'claim',t:`🏆 받을 업적 보상 ${cl}개`,sub:'업적 창에서 받아요',r:1,rw:'',btn:'받기',go:'ach'});
  else{const a=ach1300()[0];if(a)G.push({k:'ach',t:`🏆 ${a.a.n}`,sub:`${a.a.d} · ${Math.min(a.v,a.a.g).toLocaleString()}/${a.a.g.toLocaleString()}`,r:a.r,rw:rwTxt(a.a.rw||{}),btn:'보기',go:'ach'});}
  const b=buy1300()[0];
  if(b){const parts=save.home&&save.home.parts||0,okC=save.coins>=b.c,okS=save.dust>=b.s,okP=parts>=b.p,ok=okC&&okS&&okP;
    const need=[];if(!okC)need.push(`🪙${(b.c-save.coins).toLocaleString()}`);if(!okS)need.push(`✨${b.s-save.dust}`);if(!okP)need.push(`🔩${b.p-parts}`);
    const r=Math.min(1,(b.c?save.coins/b.c:1)*0.7+(b.s?Math.min(1,save.dust/b.s):1)*0.2+(b.p?Math.min(1,parts/b.p):1)*0.1);
    G.push({k:'buy',t:`🎯 ${ok?'살 수 있어요':'모으는 중'}: ${b.i} ${b.n}`,sub:ok?`${b.where}에서 사요`:`${need.join(' · ')} 더 모으면 돼요 · ${b.where}`,r:ok?1:Math.min(0.99,r),rw:price(b.c,b.s)+(b.p?` 🔩${b.p}`:''),btn:ok?'사러 가기':'보기',go:b.go,buy:b});}
  const d=dex1300();
  if(d&&d.k==='sp'){const sp=d.sp,kn=false;G.push({k:'dex',t:`🔍 새 친구 찾기: ??? ${'★'.repeat(sp.tier||1)}`,sub:`${REGIONS[d.reg].name} ${d.tot-d.left}/${d.tot}종 · ${d.now?'지금':sp.time==='night'?'밤에':'낮에'} · ${hintPlace(sp)}`,r:(d.tot-d.left)/d.tot,rw:'',btn:'도감',go:'dex',sp:sp.id});}
  else if(d&&d.k==='reg')G.push({k:'dex',t:`✈️ ${REGIONS[d.reg].name}에 못 만난 친구 ${d.left}종`,sub:`이 지역 도감은 다 모았어요! 비행장에서 ${REGIONS[d.reg].name}(으)로 가 봐요`,r:(d.tot-d.left)/d.tot,rw:'',btn:'도감',go:'dex',reg:d.reg});
  else if(d&&d.k==='shiny'){const sp=d.sp;G.push({k:'dex',t:`✨ 반짝이 색 친구 ${d.n}/${d.N}`,sub:`${sp.name}의 반짝이 색${sp.rare.name?`(${sp.rare.name})`:''} · ${REGIONS[sp.reg].name} · 잡을 때 가끔(${Math.max(0.1,Math.round((sp.rare.p||0)*1000)/10)}%)`,r:d.n/d.N,rw:'',btn:'도감',go:'dex',sp:sp.id});}
  G1300.last=G;return G;}
function goalHTML1300(){const G=goals1300();if(!G.length)return '';
  return `<div id="g1300"><div class="qsec">🧭 다음 목표<small>가까운 목표부터 보여 줘요</small></div>`+G.map((g,i)=>`<div class="qi g1300 g1300-${g.k}"><div class="qt">${g.t}<small>${g.sub}</small><div class="qb2"><i style="width:${Math.round(g.r*100)}%"></i></div></div>${g.rw?`<span class="rw">${g.rw}</span>`:''}<button data-g1300="${i}">${g.btn}</button></div>`).join('')+'</div>';}
{const _rq1300=renderQuest;renderQuest=function(){_rq1300.apply(this,arguments);try{const qb=$('#qBody');if(!qb||qb.querySelector('#g1300'))return;const h=goalHTML1300();if(!h)return;
    qb.insertAdjacentHTML('afterbegin',h);qb.scrollTop=0;G1300.opened++;}catch(e){console.warn('goal1300',e);}};}
function goGo1300(go){$('#quest').classList.remove('on');G1300.go++;
  if(go&&go.startsWith('shop:')){shopTab=go.slice(5);openShop();return;}
  if(go==='ach'){openAch();return;}
  if(go==='dex'){openDex();return;}
  if(go==='bag'){try{renderBag();$('#bagP').classList.add('open');}catch(e){}return;}
  if(go==='deco'){openDeco();return;}}
$('#qBody').addEventListener('click',e=>{const b=e.target.closest('button[data-g1300]');if(!b)return;e.stopPropagation();const g=G1300.last&&G1300.last[+b.dataset.g1300];if(!g)return;try{sfx('tap');}catch(_){ }goGo1300(g.go);});
document.head.insertAdjacentHTML('beforeend',`<style>
#g1300 .g1300{background:var(--c-info-bg,#eef5ff)}
#g1300 .g1300 .qt small{overflow-wrap:anywhere}
#g1300 .g1300 .rw{font:13px 'Jua',sans-serif;color:#56705e;white-space:nowrap}
#g1300 .g1300 button{min-height:48px;min-width:64px}
</style>`);
if(window.__dbg)Object.assign(window.__dbg,{prog1300,goal1300:{G:G1300,goals:goals1300,buy:buy1300,ach:ach1300,dex:dex1300,html:goalHTML1300,go:goGo1300,defs:()=>null}});
