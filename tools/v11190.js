/* ================= v1.119 힘겨루기 난이도 바로잡기 (v1.117 릴 감기 고침 이어서, 품질) =================
   - 땅 친구 힘겨루기(바늘이 초록 칸에 올 때 톡, 3번 맞히면 잡고 3번 빗나가면 놓침)를 흉내 내기로 재 봤어요.
     손 타이밍 오차(표준편차) 60ms 기준 승률: ★3 79%, ★4 54%, ★5 29%(희귀 변이는 모두 ★4 이상).
     초록 칸을 지나는 시간이 ★5는 76ms → 61ms → 49ms로 줄어서, 아이 손으로는 희귀 친구를 거의 못 잡았어요.
   - 고침(땅 힘겨루기에서 ★4·★5만): 바늘 속도·초록 칸 폭을 ★(3 + (★-3)×0.7) 기준으로 맞추고, 하트를 하나 더(4개) 줘요.
     → 60ms 기준 ★4 54→76%, ★5 29→59%(★3 79%는 그대로). 잘 맞히는 손(40ms)은 ★5 59→87%.
     ★ 순서(★3 ≥ ★4 > ★5)는 그대로 유지. ★1~3은 하나도 안 바뀌어요.
   - 힘센 친구일 때 안내: '힘센 친구예요! 하트를 하나 더 줄게요.'
   - 저장: 바꾸는 것 없음(형식 v13 그대로).
*/
const MGL1119={n:0,last:null,K:0.7};
function mgLandP1119(tier){const t=+tier||1;if(t<=3)return null;const te=3+(t-3)*MGL1119.K;
  return {t0:t,te:+te.toFixed(2),spd:0.8+te*0.22,zw:Math.max(0.13,0.32-te*0.035),lives:4};}
{const _sm1119=startMG;startMG=function(c,how){const o=_sm1119.apply(this,arguments);try{if(MG.on&&!MG.water){
  const p=mgLandP1119(MG.tier);MGL1119.last={t0:MG.tier,te:MG.tier,lives:3};
  if(p){MG.tier0=p.t0;MG.spd=p.spd;MG.zw=p.zw;MG.miss=-1;MG.l1119=1;MGL1119.n++;MGL1119.last={t0:p.t0,te:p.te,lives:4,spd:+p.spd.toFixed(3),zw:+p.zw.toFixed(3)};
    $('#mgMsg').textContent='힘센 친구예요! 하트를 하나 더 줄게요. 바늘이 초록 칸에 오면 톡!';}
  mgDraw();}}catch(e){MGL1119.err=String(e&&e.message||e);}return o;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{MGL1119:{get:()=>MGL1119,configurable:true},MG1119:{get:()=>MG,configurable:true},
  mgLandP1119:{value:mgLandP1119,configurable:true},startMG1119:{value:(c,h)=>startMG(c,h),configurable:true},mgTap1119:{value:()=>mgTap(),configurable:true},
  endMG1119:{value:ok=>endMG(ok),configurable:true}});}catch(e){}}
