/* ================= v1.179 디자인 다듬기 6 (도착 자리 2~, next에 쌓는 중, 릴리즈 전) =================
   19장 6번 이어서: 뉴질랜드·코스타리카 구름숲은 도착했을 때 둥근 들판 나무만 보여 어느 지역인지 잘 몰랐어요.
      → 하와이(v1.177, AR1213)와 같은 방식으로 표(AR1213.tbl)에 그 지역 원래 그림을 넣어요(새 그림 없음).
        뉴질랜드 = 나무고사리 3·카우리 1·바위 2, 코스타리카 = 덩굴 늘어진 구름숲 나무 2·바위 2.
      → 바라보는 쪽 가운데(±22°) 6~22m의 들판 나무(둥근 잎 덩이 3D 나무)는 그 지역 나무를 다 놓은 직후 시야 밖 같은 쪽 숲으로 옮겨요(나무 수·종류 그대로).
        수액 나무는 길가(길에서 7m 안) 다른 자리로. 못 옮기면 그 자리 그대로.
   __dbg.ar1217Audit() (regs, moved = 지역별 옮긴 수, err, fb), AR1217.set(false)면 다음에 지을 때 나무 옮기기만 꺼요(그림 세우기는 AR1213.set) */
const AR1217={err:null,fb:0,on:true,moved:{},regs:['newzealand','costarica'],
  tbl:{
    /* 나무고사리는 좁고 키 큰 그림이라 가운데 가까이 12~19m에 셋, 카우리는 넓은 그림이라 옆으로 비켜 하나 */
    newzealand:[{k:'tree_a',n:3,h:[6.2,7.8],at:[[-1,[0.1,0.16,0.04,0.22,0.28],[12,13.5,15,16.5,18]],[1,[0.08,0.14,0.2,0.26],[13,14.5,16,17.5,19]],[-1,[0.34,0.4,0.46],[15,17,19]],[1,[0.36,0.44],[16,18]]],solid:0.4},
      {k:'tree_b',n:1,h:[8.0,9.6],at:[[1,[0.56,0.62,0.5,0.68],[17,19,21,23]],[-1,[0.62,0.68,0.56],[18,20,22]]],solid:0.55},
      {k:'rock',n:2,h:[1.2,1.9],at:[[1,[0.12,0.2,0.3],[9,10.5,12]],[-1,[0.28,0.36,0.2],[8.5,10,11.5]],[1,[0.42,0.5],[11,13]]],solid:0}],
    /* 구름숲 나무(덩굴·착생 식물)는 넓은 그림이라 양옆으로 하나씩 */
    costarica:[{k:'tree_a',n:2,h:[8.6,10.4],at:[[-1,[0.2,0.26,0.14,0.32],[14,16,18,20]],[1,[0.22,0.3,0.16,0.36],[15,17,19,21]],[-1,[0.44,0.5],[18,21]],[1,[0.46,0.52],[18,21]]],solid:0.55},
      {k:'rock',n:2,h:[1.1,1.8],at:[[1,[0.1,0.18,0.28],[9,10.5,12]],[-1,[0.06,0.14,0.24],[9.5,11,12.5]],[1,[0.4,0.48],[11,13]]],solid:0}]}};
function ar1217Err(e){AR1217.fb++;if(!AR1217.err){AR1217.err=String(e&&e.stack||e).slice(0,300);console.warn('ar1217',e);}}
AR1217.set=function(b){AR1217.on=!!b;return AR1217.on;};
try{for(const id of AR1217.regs)AR1213.tbl[id]=AR1217.tbl[id];}catch(e){ar1217Err(e);}
/* 바라보는 쪽 가운데 들판 나무 비키기(하와이 hwTrees165 감싸기와 같은 규칙, 숲이 있는 쪽을 지켜요) */
function ar1217Clear(id){
  AR1217.moved[id]=0;
  if(!AR1217.on||!AR1213.on||!REG||REG.id!==id||!REG.spawn)return;
  const S=REG.spawn,fx=-Math.sin(S[2]),fz=-Math.cos(S[2]),tr=W.trees||[];
  const angOf=(x,z)=>{const dx=x-S[0],dz=z-S[1],d=Math.hypot(dx,dz)||1;return Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/d)));};
  const inCone=(x,z)=>{const d=Math.hypot(x-S[0],z-S[1]);return d>=6&&d<=22&&angOf(x,z)<0.38;};
  const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-S[0],z-S[1])<6
    ||(Math.hypot(x-S[0],z-S[1])<34&&angOf(x,z)<0.5);
  for(const t of tr){if(!(t.kind==='n'||t.kind==='oak')||!inCone(t.x,t.z))continue;
    const north=t.z<-16,sp=t.sap?4.5:(north?4:7);
    for(let i=0;i<6000;i++){const x=R(-86,86),z=t.sap?R(-88,86):(north?R(-88,-16):R(-16,86));
      if(bad(x,z)||t.sap&&pathDist(x,z)>7||tr.some(o=>o!==t&&Math.hypot(o.x-x,o.z-z)<sp))continue;
      t.x=x;t.z=z;t.y=heightAt(x,z);AR1217.moved[id]++;break;}}
}
{const _nz1217=nzTrees167;nzTrees167=function(){const r=_nz1217.apply(this,arguments);try{ar1217Clear('newzealand');}catch(e){ar1217Err(e);}return r;};}
{const _cr1217=crTrees163;crTrees163=function(){const r=_cr1217.apply(this,arguments);try{ar1217Clear('costarica');}catch(e){ar1217Err(e);}return r;};}
function ar1217Audit(){return {on:AR1217.on,regs:AR1217.regs.filter(id=>AR1213.tbl[id]===AR1217.tbl[id]),moved:Object.assign({},AR1217.moved),err:AR1217.err,fb:AR1217.fb};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{ar1217Audit:{value:ar1217Audit,configurable:true},AR1217:{get:()=>AR1217,configurable:true}});}catch(e){ar1217Err(e);}}
/* 2) 함께 찾은 버그(01-02 20시): 땅 탈것(자전거·스케이트보드·지프)을 타면 '🤿 잠수' 버튼이 매 프레임 켜졌다 꺼졌다 깜빡였어요.
   swUI의 deepBoat가 VEH[id].water(땅 탈것은 undefined)를 그대로 돌려줘서 classList.toggle('on', undefined) = 뒤집기가 됐어요.
   → swUI 뒤에 참/거짓으로 다시 정해요(물 탈것·깊은 물에서만 켜짐, 나머지는 그대로). 끄기: DV1218.on=false */
const DV1218={on:true,err:null,fix:0};
try{const _sw1218=swUI;swUI=function(){const r=_sw1218.apply(this,arguments);
    try{if(DV1218.on){const dv=document.getElementById('bDive');if(dv){const V=RIDE.on&&VEH[RIDE.id];const want=!!(V&&V.water&&depthAt(player.x,player.z)>1.5&&!paused());
      if(dv.classList.contains('on')!==want){dv.classList.toggle('on',want);DV1218.fix++;}}}}catch(e){if(!DV1218.err)DV1218.err=String(e&&e.stack||e).slice(0,400);}
    return r;};}
catch(e){DV1218.err=String(e&&e.stack||e).slice(0,400);}
try{if(window.__dbg)Object.assign(window.__dbg,{DV1218});}catch(e){}
/* 3) 19장 6번 이어서(01-03 2시): 콩고 열대우림·인도 정글도 도착했을 때 둥근 들판 나무만 보여 어느 지역인지 잘 몰랐어요.
      → 같은 방식(AR1213.tbl)으로 그 지역 원래 그림을 세워요(새 그림 없음).
        콩고 = 판뿌리 큰 나무 2·기름야자 무더기 2, 인도 = 공기뿌리가 늘어진 반얀나무 2·망고나무 1.
      → 가운데(±22°) 6~22m 들판 나무는 ar1217Clear로 같은 쪽 숲으로 옮겨요(나무 수·종류 그대로).
   __dbg.ar1221Audit() (regs, moved, err, fb). 끄기는 AR1213.set(false)(그림)·AR1217.set(false)(옮기기) 그대로 */
const AR1221={err:null,fb:0,regs:['congo','india'],
  tbl:{
    /* 판뿌리 큰 나무는 키 크고 좁은 그림이라 가운데 가까이, 기름야자 무더기는 양옆 앞쪽에 */
    congo:[{k:'tree_a',n:2,h:[10.5,12.5],at:[[-1,[0.08,0.14,0.02,0.2,0.26],[15,16.5,18,19.5,21]],[1,[0.12,0.18,0.24,0.3],[16,17.5,19,21]],[-1,[0.36,0.42],[18,21]],[1,[0.4,0.46],[18,21]]],solid:0.55},
      {k:'tree_b',n:2,h:[6.6,7.8],at:[[1,[0.34,0.4,0.28,0.46],[11,12.5,14,15.5]],[-1,[0.38,0.44,0.32,0.5],[11.5,13,14.5,16]],[1,[0.54,0.6],[13,15]],[-1,[0.56,0.62],[13,15]]],solid:0.4},
      {k:'rock',n:1,h:[1.1,1.7],at:[[1,[0.08,0.16,0.24],[9,10.5,12]],[-1,[0.14,0.22],[9.5,11]]],solid:0}],
    /* 반얀나무는 넓은 그림이라 양옆으로 하나씩, 망고나무는 그 사이 조금 뒤에 */
    india:[{k:'tree_b',n:2,h:[7.6,9.0],at:[[-1,[0.24,0.3,0.18,0.36],[15,16.5,18,20]],[1,[0.26,0.32,0.2,0.38],[15.5,17,18.5,20.5]],[-1,[0.46,0.52],[18,21]],[1,[0.48,0.54],[18,21]]],solid:0.6},
      {k:'tree_a',n:1,h:[6.0,7.0],at:[[1,[0.02,0.06,0.1],[21,23,19]],[-1,[0.04,0.08],[21,23]]],solid:0.45},
      {k:'rock',n:2,h:[1.1,1.7],at:[[1,[0.1,0.18,0.28],[9,10.5,12]],[-1,[0.12,0.2,0.3],[8.5,10,11.5]],[1,[0.4,0.48],[11,13]]],solid:0}]}};
function ar1221Err(e){AR1221.fb++;if(!AR1221.err){AR1221.err=String(e&&e.stack||e).slice(0,300);console.warn('ar1221',e);}}
try{for(const id of AR1221.regs)AR1213.tbl[id]=AR1221.tbl[id];}catch(e){ar1221Err(e);}
try{const _cg1221=cgTrees164;cgTrees164=function(){const r=_cg1221.apply(this,arguments);try{ar1217Clear('congo');}catch(e){ar1221Err(e);}return r;};}catch(e){ar1221Err(e);}
try{const _in1221=inTrees162;inTrees162=function(){const r=_in1221.apply(this,arguments);try{ar1217Clear('india');}catch(e){ar1221Err(e);}return r;};}catch(e){ar1221Err(e);}
function ar1221Audit(){return {regs:AR1221.regs.filter(id=>AR1213.tbl[id]===AR1221.tbl[id]),moved:{congo:AR1217.moved.congo||0,india:AR1217.moved.india||0},err:AR1221.err,fb:AR1221.fb};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{ar1221Audit:{value:ar1221Audit,configurable:true},AR1221:{get:()=>AR1221,configurable:true}});}catch(e){ar1221Err(e);}}