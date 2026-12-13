/* ================= v1.35 땅속·물속·돌 밑 출현 점검과 보정 (ROADMAP C3 이어서) =================
   - v1.29 출현 점검은 들판 친구(30초 판)만 봤어요. 돌 들추기·땅 파기·잠수는 '한 번 할 때마다 표에서 뽑기'라 표에 없었어요.
     test/balance.mjs가 이번에 이 뽑기 표도 재요(docs/BALANCE.md 5장): 새 플레이어(행운 1배·맑은 낮·모종삽) 기준으로
     희귀(★3)·아주 희귀(★4) 친구를 처음 만나기까지 몇 번 들추고·파고·물속 친구가 나와야 하는지.
   - '오래 못 만난 친구 보정'을 뽑기 표에도 넣어요: 표에 있는 ★3 이상 친구가 이번 뽑기에서 안 나오면
     다음 뽑기에서 그 친구 몫이 10%씩 커져요(최대 4배). 나오면 처음으로 돌아가요. ★1~2와 '꽝'·보물 몫은 그대로예요.
     기다린 횟수는 이 기기에만 둬요(localStorage 'summer-catch-bal2', 게임 기록 아님).
   - 🧭 다음 목표: 지금 지역 들판 도감을 다 모으면, 이 지역 땅속·물속에서 아직 못 만난 친구를 알려 줘요(어디서·무엇이 필요한지).
   - 저장 데이터(SAVE_V14)는 건드리지 않아요.
*/
const PICK1350={on:true,a:0.1,capM:4,minTier:3,miss:{},key:'summer-catch-bal2',dirty:false,draws:0};
(function(){try{const b=JSON.parse(localStorage.getItem(PICK1350.key)||'null');if(b&&b.miss&&typeof b.miss==='object')for(const [k,v] of Object.entries(b.miss))if(SPI[k]&&v>0)PICK1350.miss[k]=Math.min(400,v|0);}catch(e){}})();
setInterval(()=>{if(!PICK1350.dirty)return;PICK1350.dirty=false;try{localStorage.setItem(PICK1350.key,JSON.stringify({miss:PICK1350.miss}));}catch(e){}},5000);
const pickTier1350=id=>{const sp=id&&id!=='$'&&SPI[id];return sp?Math.min(5,Math.max(1,sp.tier|0||1)):0;};
const pickM1350=k=>Math.min(PICK1350.capM,1+PICK1350.a*(k|0));
/* 표 몫에 보정 배수를 곱한 새 표(원래 표는 그대로) */
function pickBoost1350(list){if(!PICK1350.on||!Array.isArray(list))return list;let ch=false;
  const L=list.map(x=>{if(pickTier1350(x[0])>=PICK1350.minTier){const k=PICK1350.miss[x[0]]|0;if(k>0){ch=true;return [x[0],x[1]*pickM1350(k),x[2]];}}return x;});
  return ch?L:list;}
function pickAfter1350(list,id,met){if(!PICK1350.on||!Array.isArray(list))return;PICK1350.draws++;
  for(const x of list){if(pickTier1350(x[0])<PICK1350.minTier)continue;
    if(x[0]===id&&met!==false)delete PICK1350.miss[x[0]];else PICK1350.miss[x[0]]=Math.min(400,(PICK1350.miss[x[0]]|0)+1);}
  PICK1350.dirty=true;}
{const _rollT1350=rollT;rollT=function(list,extra){const id=_rollT1350(pickBoost1350(list),extra);
    try{/* 모종삽 없이 깊이 사는 친구를 뽑으면 실제로는 못 만나요 → 기다림 유지 */
      const met=!(id&&id!=='$'&&SPI[id]&&SPI[id].deep&&SPI[id].under&&typeof shovelLv==='function'&&shovelLv()<1);pickAfter1350(list,id,met);}catch(e){}
    return id;};}
{const _deepRoll1350=deepRoll;deepRoll=function(list){const id=_deepRoll1350(pickBoost1350(list));try{if(id)pickAfter1350(list,id,true);}catch(e){}return id;};}

/* ---- 점검용: 뽑기 표에서 처음 만나기까지 몇 번(몬테카를로) ---- */
const PICKT1350={stone:STONE_LAND,dig:DIG_T,deep:DEEP_T};
function pickBase1350(list,o){o=o||{};const rain=!!o.rain,night=!!o.night,luckV=o.luck||1,deepK=o.kind==='deep',lv=o.lv===undefined?1:o.lv;
  return list.map(x=>{let v=x[1];const id=x[0];
    if(id&&id!=='$'){const sp=SPI[id];if(!sp)return [id,0,x[2]];v*=Math.min(1,tierOf(sp).w*(sp.tier>1?luckV:1));}
    const f=x[2]||'';if(f.includes('n')&&night)v*=deepK?2.2:2;if(!deepK&&f.includes('r')&&rain)v*=f==='r'?3:1.8;
    return [id,v,x[2]];});}
function pickSim1350(list,o){o=o||{};const runs=o.runs||2000,maxN=o.maxN||3000,boost=o.boost!==false,lv=o.lv===undefined?1:o.lv;
  const base=pickBase1350(list,o),ids=base.filter(x=>x[0]&&x[0]!=='$'&&x[1]>0).map(x=>x[0]);
  const hit={};ids.forEach(id=>hit[id]=[]);
  for(let r=0;r<runs;r++){const miss={},first={};let left=ids.length;
    for(let n=1;n<=maxN&&left>0;n++){let tot=0;const w=base.map(x=>{let v=x[1];if(boost&&pickTier1350(x[0])>=PICK1350.minTier&&miss[x[0]])v*=pickM1350(miss[x[0]]);tot+=v;return v;});
      let q=Math.random()*tot,id=null;for(let i=0;i<base.length;i++){q-=w[i];if(q<0){id=base[i][0];break;}}
      const met=!(id&&id!=='$'&&SPI[id]&&SPI[id].deep&&SPI[id].under&&lv<1);
      for(const x of base){if(!x[0]||x[0]==='$'||pickTier1350(x[0])<PICK1350.minTier)continue;if(x[0]===id&&met)miss[x[0]]=0;else miss[x[0]]=(miss[x[0]]||0)+1;}
      if(id&&id!=='$'&&met&&first[id]===undefined&&hit[id]){first[id]=n;left--;}}
    for(const id of ids)hit[id].push(first[id]===undefined?maxN:first[id]);}
  const out={};for(const id of ids){const a=hit[id].sort((p,q)=>p-q),m=a.reduce((s,v)=>s+v,0)/a.length;
    out[id]={mean:Math.round(m*10)/10,p50:a[Math.floor(a.length*0.5)],p90:a[Math.floor(a.length*0.9)]};}
  return out;}
function pickReport1350(o){o=o||{};const R=[];
  for(const kind of['stone','dig','deep'])for(const reg of Object.keys(PICKT1350[kind])){const list=PICKT1350[kind][reg];
    const base=pickBase1350(list,{kind,lv:1}),tot=base.reduce((s,x)=>s+x[1],0);
    const before=pickSim1350(list,{kind,boost:false,runs:o.runs}),after=pickSim1350(list,{kind,boost:true,runs:o.runs});
    for(const x of base){if(!x[0]||x[0]==='$')continue;const sp=SPI[x[0]];if(!sp)continue;
      R.push({kind,reg,id:x[0],name:sp.name,tier:sp.tier|0||1,flag:x[2]||'',p:Math.round(x[1]/tot*1000)/10,deep:!!(sp.deep&&sp.under),before:before[x[0]],after:after[x[0]]});}}
  return R;}

/* ---- 🧭 다음 목표: 들판 도감을 다 모은 지역의 땅속·물속 친구 ---- */
function hidMiss1350(reg){const set=new Map();
  const add=(id,how)=>{const sp=SPI[id];if(!sp||!(sp.reg==='under'||sp.reg==='deep')||save.dex[id]||set.has(id))return;set.set(id,{sp,how});};
  for(const x of(STONE_LAND[reg]||[]))if(x[0])add(x[0],'stone');
  for(const x of(DIG_T[reg]||[]))if(x[0]&&x[0]!=='$')add(x[0],'dig');
  for(const x of(DEEP_T[reg]||[]))if(x[0])add(x[0],'deep');
  return [...set.values()];}
function hidGoal1350(){if(!REG||!REGIONS[REG.id])return null;const reg=REG.id;
  if(SPECIES.some(s=>s.reg===reg&&!save.dex[s.id]))return null;
  const L=hidMiss1350(reg);if(!L.length)return null;
  L.sort((a,b)=>(a.sp.tier||1)-(b.sp.tier||1));const g=L[0],sp=g.sp;
  const isU=sp.reg==='under',all=isU?USPL:DSPL,got=all.filter(s=>save.dex[s.id]).length;
  const need=g.how==='dig'&&sp.deep&&shovelLv()<1?' · 모종삽이 있어야 깊이 파요':g.how==='deep'&&!(save.swim&&save.swim.n>0)?' · 깊은 물에서 잠수 버튼':'';
  const ic=isU?'⛏️':'🤿',what=g.how==='stone'?'돌 들추기':g.how==='dig'?'흙 둔덕 파기':'잠수';
  return {k:'hid',t:`${ic} ${isU?'땅속':'물속'} 친구 찾기: ??? ${'★'.repeat(sp.tier||1)}`,sub:`${REGIONS[reg].name} ${what} · ${isU?'땅속':'물속'} 도감 ${got}/${all.length}종${need}`,r:got/all.length,rw:'',btn:'도감',go:isU?'dex:under':'dex:deep',sp:sp.id};}
{const _gg1350=goGo1300;goGo1300=function(go){if(go==='dex:under'||go==='dex:deep'){$('#quest').classList.remove('on');G1300.go++;dexReg=go.slice(4);openDex();tabShow1350();return;}const r=_gg1350(go);if(go&&go.startsWith('dex'))tabShow1350();return r;};}
/* 도감을 길잡이로 열면 고른 탭이 탭 줄 오른쪽 밖에 있어 안 보였어요(반짝이·땅속·물속) → 보이게 굴려요 */
function tabShow1350(){const f=()=>{try{const b=document.querySelector('#dTabs button.on');if(b&&b.offsetParent)b.scrollIntoView({block:'nearest',inline:'center'});}catch(e){}};f();requestAnimationFrame(f);setTimeout(f,350);}
{const _g1350=goals1300;goals1300=function(){const G=_g1350.apply(this,arguments);try{const h=hidGoal1350();if(h){const i=G.findIndex(g=>g.k==='dex');if(i>=0)G.splice(i,0,h);else G.push(h);G1300.last=G;}}catch(e){console.warn('goal1350',e);}return G;};}

if(window.__dbg)Object.assign(window.__dbg,{PICK1350,pickBoost1350,pickSim1350,pickReport1350,hidGoal1350,hidMiss1350,
  rollT:(l,e)=>rollT(l,e),deepRoll:l=>deepRoll(l),PICKT1350});
