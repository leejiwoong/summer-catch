/* ================= v1.67.0 새 지역 북적이게 (출현 밀도 맞추기) =================
   플레이 점검(800×360, 21개 지역)에서 찾은 문제: v1.43 이후 새 지역은 ★3~★5 친구가 많아서 한 화면에 보이는 친구가 적었어요.
   같은 시간 평균: 사바나 43마리·15종 / 하와이 12마리·7종 / 파타고니아 21마리 / 제주 21마리. 처음 간 아이에게는 '텅 빈 지역'처럼 보여요.
   1) 지역마다 '기대 출현 수'(친구 수 n × 희귀도 몫, 지금 시간대에 나오는 친구만)를 재서,
      처음 다섯 지역(아마존·사막·사바나·아웃백 평균)의 80%보다 적은 새 지역은 ★1~★3 친구만 더 자주 나오게 해요(최대 3배).
   2) ★4·★5(아주 희귀·전설)는 그대로라서 희귀한 친구의 귀함은 바뀌지 않아요.
   3) 한국·처음 다섯 지역, 이상 공간·신비한 세계·깊은 바다·집 안은 바꾸지 않아요.
   4) 확인용 __dbg.crowd167() 표(지역별 전·후 기대 수와 배수), docs/BALANCE.md 5장.
   저장: 새 칸 없음(저장 v13 그대로). */
const CR167={on:true,ref:{},mul:{},err:null,base:['jungle','desert','savanna','outback'],orig:new Set(['korea','jungle','desert','savanna','outback'])};
function err167(e){if(!CR167.err){CR167.err=String(e&&e.stack||e).slice(0,1200);console.warn('v167',e);}}
/* 기대 출현 수: manage()와 같은 식(n × 희귀도 몫)으로, 지금 시간대에 나오는 들판 친구만 */
function eReg167(id,maxTier){let e=0;for(const s of SPECIES){if(s.reg!==id||s.mode==='stone'||s.deep||!timeOk(s))continue;if(maxTier&&(s.tier||1)>maxTier)continue;e+=(s.n||0)*(s.keepN?1:tierOf(s).w);}return e;}
function ref167(){const k=isNight?'n':'d';if(CR167.ref[k]===undefined){const L=CR167.base.map(i=>eReg167(i));CR167.ref[k]=L.reduce((a,b)=>a+b,0)/L.length;}return CR167.ref[k];}
function crowdMul167(id){const k=id+(isNight?':n':':d');if(CR167.mul[k]!==undefined)return CR167.mul[k];
  let m=1;
  try{if(!CR167.orig.has(id)&&SPECIES.some(s=>s.reg===id)){const tgt=ref167()*0.8,E=eReg167(id),C=eReg167(id,3);
      if(E<tgt&&C>0)m=Math.min(3,Math.max(1,(tgt-(E-C))/C));}}catch(e){err167(e);}
  CR167.mul[k]=Math.round(m*100)/100;return CR167.mul[k];}
const _eco1670=ecoMul;ecoMul=function(sp){let m=_eco1670(sp);
  try{if(CR167.on&&REG&&sp.reg===REG.id&&(sp.tier||1)<=3&&sp.mode!=='stone'&&!sp.deep&&!ANOM.on&&!FAIRY.on&&!SEA.on&&!HOME.on)m*=crowdMul167(sp.reg);}catch(e){err167(e);}
  return m;};
/* 확인용 표: 지역별 기대 출현 수(전·후)와 ★1~3 배수 */
function crowd167(){const ids=[...new Set(SPECIES.filter(s=>s.reg&&s.reg!=='rift'&&!s.deep&&s.mode!=='stone').map(s=>s.reg))];
  return ids.map(id=>{const E=eReg167(id),C=eReg167(id,3),m=crowdMul167(id);return{id,before:+E.toFixed(1),mul:m,after:+(E-C+C*m).toFixed(1)};});}
if(window.__dbg)Object.assign(window.__dbg,{CR167,crowd167,crowdMul167,eReg167});
