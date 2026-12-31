/* ================= v1.177 디자인 다듬기 5 (출발 자리, next에 쌓는 중, 릴리즈 전) =================
   v1.176.0 뒤에 next에 쌓는 화면·디자인 변경이에요(DESIGN 19장). 기존 함수를 감싸고, 실패하면 원래 모습으로 돌아가요.
   tools/v11760.js(v1.176.0으로 나감)는 고치지 않아요.

   1) 쓰촨 대나무 숲 도착 자리(19장 6번): 대나무 무더기 12곳이 들판 아무 데나 놓여서, 도착해서 바라보는 쪽에는
      대나무가 하나도 안 보이고 보통 활엽수만 보일 때가 많았어요.
      → 도착 방향 ±40° 안 12~24m에 대나무 무더기 2곳(무더기마다 대나무 포기 3~4개)을 더 세워요. 이미 그 안에 대나무가 있으면 안 더해요.
        길·물·비행장·캠프·표지판은 피하고, 모양은 원래 대나무 만드는 식과 같아요(그림 읽기 없음, 메시 1개).
      → 함께 고친 버그: 숲 나무 셈(SC160.forest)을 0으로 안 돌려, 같은 판에서 쓰촨에 다시 오면 산비탈 숲·참나무가 하나도 안 생겼어요.
        지을 때마다 셈을 0으로 돌려요(서해 갯벌 MF152와 같은 문제).
   2) 도착 자리 갈림길 표지판(모든 지역, 19장 6번): 판 1.25×0.31m, 글자가 판 높이의 절반이라 4m 앞에서도 글자가 작고,
      나무 무늬 위 진갈색 글자라 잘 안 읽혔어요.
      → 판 1.6×0.44m, 글자 판 높이의 60%(긴 이름은 줄임), 글자에 밝은 테두리, 판 사이 간격 0.5m, 기둥 2.7m.
        가리키는 곳·방향·부딪힘은 그대로. 못 만들면 예전 표지판.
   __dbg.scAudit1205(), SC1205.set(false)면 다음에 지을 때 예전 모습(숲 셈 버그 고침은 그대로) */
const SC1205={err:null,on:true,fb:0,add:0,cl:[],skip:0,reset:0,sign:0,signFb:0};
function sc1205Err(e){SC1205.fb++;if(!SC1205.err){SC1205.err=String(e&&e.stack||e).slice(0,300);console.warn('sc1205',e);}}
SC1205.set=function(b){SC1205.on=!!b;return SC1205.on;};
function sc1205Grove(){
  SC1205.cl=[];SC1205.add=0;SC1205.skip=0;
  if(!REG||REG.id!=='sichuan'||!REG.spawn)return;
  const S=REG.spawn,yaw=S[2],fx=-Math.sin(yaw),fz=-Math.cos(yaw),lx=-Math.cos(yaw),lz=Math.sin(yaw);
  const cl=W.bamboo160||(W.bamboo160=[]),tr=W.trees||[],bo=W.boulders||[];
  const ang=(x,z)=>{const dx=x-S[0],dz=z-S[1],d=Math.hypot(dx,dz)||1;return Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/d)));};
  const dist=(x,z)=>Math.hypot(x-S[0],z-S[1]);
  if(cl.some(c=>dist(c.x,c.z)>=10&&dist(c.x,c.z)<=24&&ang(c.x,c.z)<0.6)){SC1205.skip=1;return;}
  const bad=(x,z)=>Math.abs(x)>86||Math.abs(z)>86||isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||dist(x,z)<9;
  const mb=new MB(),mine=[];
  const culm=(x,z,s)=>{const y=heightAt(x,z),H=R(5.5,8.5)*s,ox=R(-0.6,0.6)*s,oz=R(-0.6,0.6)*s,col=new T.Color().setHSL(R(0.22,0.27),R(0.45,0.6),R(0.32,0.42)),r=R(0.06,0.09)*s;
    const mx=x+ox*0.3,mz=z+oz*0.3,tx=x+ox,tz=z+oz;
    mb.seg('flat',[x,y-0.1,z],[mx,y+H*0.55,mz],r,col);mb.seg('flat',[mx,y+H*0.55,mz],[tx,y+H,tz],r*0.8,col);
    for(let k=1;k<4;k++){const f=k*0.18,px=x+(mx-x)*f/0.55,pz=z+(mz-z)*f/0.55;mb.put('flat',GEO.box,0xd8d8a0,[px,y+H*f,pz],[r*2.6,0.05,r*2.6]);}
    for(let k=0;k<4;k++){const f=0.62+k*0.11,px=x+ox*f+R(-0.5,0.5)*s,pz=z+oz*f+R(-0.5,0.5)*s;
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.24,0.3),R(0.45,0.6),R(0.26,0.36)),[px,y+H*f,pz],[R(0.7,1.1)*s,R(0.22,0.34)*s,R(0.7,1.1)*s],[R(-0.3,0.3),R(0,3),R(-0.3,0.3)]);}};
  const clump=(x,z)=>{const n=Math.round(R(5,8)),s=R(0.9,1.15);for(let k=0;k<n;k++){const a=R(0,6.283),rr=R(0,0.45);culm(x+Math.cos(a)*rr,z+Math.sin(a)*rr,s);}
    W.solids.push({x,z,hx:0.55,hz:0.55,ry:0});cl.push({x,z});mine.push({x,z});SC160.bamboo+=n;};
  /* 무더기 자리: 한쪽은 왼쪽 앞(가까이), 한쪽은 오른쪽 앞(조금 멀리). 못 찾으면 각도를 넓히고, 비행장 쪽이라 막히면 같은 쪽 더 멀리 */
  const groves=[];
  for(const [side,ds] of [[1,[12,14,16,18]],[-1,[15,18,21,24]],[1,[21,24]],[-1,[12]]]){
    if(groves.length>=2)break;let got=null;
    for(const a of [0.32,0.45,0.22,0.58,0.68]){for(const d of ds){const sa=side*a,cx=S[0]+(fx*Math.cos(sa)+lx*Math.sin(sa))*d,cz=S[1]+(fz*Math.cos(sa)+lz*Math.sin(sa))*d;
      if(bad(cx,cz)||!farFrom(cx,cz,tr,2.6)||!farFrom(cx,cz,cl,5)||!farFrom(cx,cz,bo,2.2)||!farFrom(cx,cz,groves,7))continue;got={x:cx,z:cz};break;}if(got)break;}
    if(!got)continue;groves.push(got);
    let n=0;for(let i=0;i<40&&n<4;i++){const a=R(0,6.283),r=i?R(1.6,3.2):0,x=got.x+Math.cos(a)*r,z=got.z+Math.sin(a)*r;
      if(bad(x,z)||!farFrom(x,z,cl,2.0)||!farFrom(x,z,tr,2.2)||!farFrom(x,z,bo,1.6))continue;clump(x,z);n++;}
    if(n){SC160.groves++;SC1205.add+=n;}
  }
  if(!mine.length)return;
  const vm=mb.build();vm.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});vm.userData.sc1205=1;world.add(vm);
  SC1205.cl=mine.map(c=>({x:+c.x.toFixed(1),z:+c.z.toFixed(1),d:+dist(c.x,c.z).toFixed(1),a:+(ang(c.x,c.z)*57.3).toFixed(0)}));
}
{const _st1205=scTrees160;scTrees160=function(){
  try{SC160.forest=0;SC160.oak=0;SC160.bamboo=0;SC160.groves=0;SC1205.reset++;}catch(e){sc1205Err(e);}
  const r=_st1205.apply(this,arguments);
  SC1205.cl=[];SC1205.add=0;
  if(SC1205.on){try{sc1205Grove();}catch(e){sc1205Err(e);}}
  return r;};}
/* 갈림길 표지판: 판을 키우고 글자를 크게·밝은 테두리로 */
function sgTex1205(text,arrow){const W=420,H=116,c=document.createElement('canvas');c.width=W;c.height=H;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  const draw=im=>{const g=c.getContext('2d');g.fillStyle='#c09464';g.fillRect(0,0,W,H);
    if(im&&im.complete&&im.naturalWidth){g.save();g.translate(W/2,H/2);g.rotate(Math.PI/2);g.drawImage(im,-H/2,-W/2,H,W);g.restore();}
    g.fillStyle='rgba(246,226,190,0.28)';g.fillRect(0,0,W,H);
    g.strokeStyle='#4a2c12';g.lineWidth=7;g.strokeRect(3.5,3.5,W-7,H-7);
    const aw=arrow?H*0.5:0;let fs=Math.round(H*0.6);g.font=`${fs}px Jua, sans-serif`;while(g.measureText(text).width>W-aw-34&&fs>20){fs-=2;g.font=`${fs}px Jua, sans-serif`;}
    g.textBaseline='middle';g.textAlign='center';const cx=arrow>0?(W-aw)/2+4:arrow<0?(W+aw)/2-4:W/2,cy=H/2+3;
    g.lineJoin='round';g.lineWidth=Math.max(5,fs*0.14);g.strokeStyle='#fbefd2';g.strokeText(text,cx,cy);g.fillStyle='#2a1606';g.fillText(text,cx,cy);
    if(arrow){g.fillStyle='#2a1606';g.beginPath();const ax=arrow>0?W-16:16,d=arrow>0?-1:1;g.moveTo(ax,H/2);g.lineTo(ax+d*aw*0.75,H/2-H*0.3);g.lineTo(ax+d*aw*0.75,H/2+H*0.3);g.closePath();g.fill();}
    t.needsUpdate=true;};
  const im=new Image();im.onload=()=>draw(im);im.src='art/props/wood_planks.webp';draw(null);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>draw(im));return t;}
{const _sg1205=signPost;signPost=function(x,z,tg){
  if(!SC1205.on)return _sg1205.apply(this,arguments);
  let g=null;
  try{const y=heightAt(x,z);g=new T.Group();g.position.set(x,y,z);g.userData.sg1205=1;
    addM(g,new T.CylinderGeometry(0.08,0.09,2.7,8),MBK(),0,1.35,0);
    tg.forEach((t,i)=>{const dx=t[1]-x,dz=t[2]-z,b=new T.Group();b.position.y=2.32-i*0.5;b.rotation.y=Math.atan2(-dz,dx);g.add(b);
      const side=MWD(),mats=[side,side,side,side,new T.MeshStandardMaterial({map:sgTex1205(t[0],1),roughness:0.85}),new T.MeshStandardMaterial({map:sgTex1205(t[0],-1),roughness:0.85})];
      addM(b,new T.BoxGeometry(1.6,0.44,0.06),mats,0.78,0,0);});
    world.add(g);SC1205.sign++;return;
  }catch(e){sc1205Err(e);SC1205.signFb++;try{if(g&&g.parent)g.parent.remove(g);}catch(_){}}
  return _sg1205.apply(this,arguments);};}
function scAudit1205(){const out={on:SC1205.on,reg:REG&&REG.id,add:SC1205.add,cl:SC1205.cl,skip:SC1205.skip,reset:SC1205.reset,forest:SC160.forest,oak:SC160.oak,bamboo:SC160.bamboo,groves:SC160.groves,sign:SC1205.sign,signFb:SC1205.signFb,err:SC1205.err,fb:SC1205.fb,signs:0,boardH:0};
  try{world.traverse(o=>{if(o.userData&&o.userData.sg1205){out.signs++;o.traverse(m=>{if(m.isMesh&&m.geometry&&m.geometry.parameters&&m.geometry.parameters.depth===0.06)out.boardH=m.geometry.parameters.height;});}});}catch(e){out.err=out.err||String(e);}
  return out;}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{scAudit1205:{value:scAudit1205,configurable:true},SC1205:{get:()=>SC1205,configurable:true}});}catch(e){sc1205Err(e);}}

/* 3) 서해 갯벌 땅 색(19장 10번): 땅 색 식이 큰 물결 무늬(n2>0.55)마다 칠면초 붉은색을 75%까지 칠해서,
      가까이 서면 갯벌 회갈색보다 붉은 진홍 땅이 더 넓게 보였어요(칠면초 무더기 자리와도 상관없이).
      → 무늬의 가운데(n2 0.72~0.9)만 붉은색을 대부분 남기고, 가장자리 넓은 띠는 붉은색의 25%만 남겨 회갈색 갯벌 쪽으로 눌러요.
        멀리서는 군데군데 붉은 칠면초 밭 느낌이 남고, 발밑은 회갈색 갯벌이에요. 다른 지역·땅 높이·길·물가 색은 그대로.
      → groundColor를 감싸서, 갯벌일 때만 그 점을 칠하는 동안 PC.fa·PC.fb(칠면초 색)를 그 자리 갯벌 바탕색 쪽으로 섞었다가 바로 되돌려요.
        미니맵도 같은 식이라 같이 바뀌어요. 지형은 지역에 올 때 한 번 칠하니 늘 도는 비용은 없어요.
   __dbg.mgAudit1209() (지금/예전: red = 붉은 점 비율(빨강 > 초록×1.45), deep = 진홍 점 비율(빨강 > 초록×2), redM = 평균 붉은 정도), MG1209.set(false)면 다음에 지을 때 예전 색 */
const MG1209={err:null,on:true,fb:0,calls:0,keepLo:0.25,keepHi:0.85,lo:0.72,hi:0.9,dark:0.92};
function mg1209Err(e){MG1209.fb++;if(!MG1209.err){MG1209.err=String(e&&e.stack||e).slice(0,300);console.warn('mg1209',e);}}
MG1209.set=function(b){MG1209.on=!!b;return MG1209.on;};
{const _gc1209=groundColor,fa0=new T.Color(),fb0=new T.Color(),base=new T.Color();
  groundColor=function(x,z,h,out){
    if(!MG1209.on||!REG||REG.id!=='mudflat'||!PC||!PC.fa||!PC.fb)return _gc1209(x,z,h,out);
    let sw=false;
    try{
      const n=0.5+0.5*Math.sin(x*0.31+Math.cos(z*0.27)*2)*Math.cos(z*0.23+x*0.05);
      const n2=0.5+0.5*Math.sin(x*0.11+z*0.08)*Math.cos(x*0.06-z*0.1);
      const keep=MG1209.keepLo+(MG1209.keepHi-MG1209.keepLo)*smooth(MG1209.lo,MG1209.hi,n2);
      base.copy(PC.a).lerp(PC.b,n).multiplyScalar(MG1209.dark);
      fa0.copy(PC.fa);fb0.copy(PC.fb);sw=true;
      PC.fa.lerp(base,1-keep);PC.fb.lerp(base,1-keep);
      MG1209.calls++;
      _gc1209(x,z,h,out);
    }catch(e){mg1209Err(e);if(sw){PC.fa.copy(fa0);PC.fb.copy(fb0);sw=false;}_gc1209(x,z,h,out);}
    finally{if(sw){PC.fa.copy(fa0);PC.fb.copy(fb0);}}
    return out;};}
function mgAudit1209(){const out={on:MG1209.on,reg:REG&&REG.id,calls:MG1209.calls,err:MG1209.err,fb:MG1209.fb,red:null,pts:0};
  try{if(!REG||REG.id!=='mudflat')return out;
    const c=new T.Color(),share=()=>{let r=0,r2=0,m=0,n=0;for(let i=0;i<48;i++)for(let j=0;j<48;j++){const x=-84+i*3.6,z=-30+j*2.4;if(isWater(x,z)||pathDist(x,z)<2.4)continue;const h=heightAt(x,z);if(h>1.0)continue;groundColor(x,z,h,c);n++;if(c.r>c.g*1.45&&c.r>c.b*1.2)r++;if(c.r>c.g*2&&c.r>c.b*1.4)r2++;m+=Math.max(0,c.r-c.g)/(c.r+c.g+c.b+1e-4);}out.pts=n;return n?[+(r/n).toFixed(3),+(r2/n).toFixed(3),+(m/n).toFixed(4)]:[0,0,0];};
    const was=MG1209.on,k=MG1209.calls;MG1209.on=true;const a=share();MG1209.on=false;const b=share();MG1209.on=was;MG1209.calls=k;out.red=[a[0],b[0]];out.deep=[a[1],b[1]];out.redM=[a[2],b[2]];
  }catch(e){out.err=out.err||String(e);}
  return out;}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{mgAudit1209:{value:mgAudit1209,configurable:true},MG1209:{get:()=>MG1209,configurable:true}});}catch(e){mg1209Err(e);}}

/* 4) 지역 도착 자리 상징(19장 6번 이어서): 하와이 화산섬에 도착해서 바라본 쪽(800×360)에는 보통 들판 나무와 풀밭만 보이고,
      설명에 있는 야자수·빨간 오히아 꽃나무·까만 용암 바위는 맵 가장자리(80m 넘게)에만 있어서 '하와이' 느낌이 거의 없었어요
      (화산은 등 뒤 북쪽). 12-31 4시의 쓰촨 대나무와 같은 방식으로,
      → 바라보는 쪽 ±40° 안 8~24m에 그 지역 그림(야자수 무더기 2·오히아 1·용암 바위 3)이 없으면 그 자리에 세워요.
        그림은 원래 지역 그림 그대로(새 그림 없음), 길·물·비행장·캠프·표지판·다른 나무를 피하고, 나무에는 작은 부딪힘을 줘요.
        지역마다 표(AR1213.tbl)에 넣으면 같은 방식이 돌아요. 지금은 하와이만.
      → buildRegion을 감싸서, 나무·바위·구역까지 다 지은 다음 도착 자리에 서 있을 때만 세워요. 못 세우면 예전 그대로.
   __dbg.arAudit1213() (reg, add = 이번에 세운 수, skip = 원래 있어서 건너뛴 종류, view = 바라보는 쪽 그 지역 상징 그림 수), AR1213.set(false)면 다음에 지을 때 예전 그대로 */
const AR1213={err:null,on:true,fb:0,add:0,skip:[],pos:[],
  /* 자리 = [쪽(1 왼쪽, -1 오른쪽), 각도 후보(rad), 거리 후보(m)]. 야자수는 가운데 가까이 12~18m(뒤쪽 들판 나무보다 앞에 서게), 오히아는 넓은 그림이라 옆으로 비켜 야자수를 안 가리게 */
  tbl:{hawaii:[{k:'tree_a',n:2,h:[7.0,8.4],at:[[-1,[0.1,0.16,0.04,0.22,0.3],[13,14.5,16,17.5,19]],[1,[0.06,0.12,0.18,0.26],[15,16.5,18,20,22]],[-1,[0.36,0.42],[18,21]]],solid:0.5},{k:'tree_b',n:1,h:[5.8,6.8],at:[[-1,[0.64,0.7,0.58],[14,16,12,18]],[1,[0.66,0.6],[15,18]]],solid:0.45},{k:'rock',n:3,h:[1.2,1.9],at:[[1,[0.12,0.2,0.3],[9,10.5,12]],[-1,[0.3,0.38,0.22],[8.5,10,11.5]],[1,[0.42,0.5],[11,13]],[-1,[0.05,0.12],[12,14]]],solid:0}]}};
function ar1213Err(e){AR1213.fb++;if(!AR1213.err){AR1213.err=String(e&&e.stack||e).slice(0,300);console.warn('ar1213',e);}}
AR1213.set=function(b){AR1213.on=!!b;return AR1213.on;};
function ar1213Place(){
  AR1213.add=0;AR1213.skip=[];AR1213.pos=[];
  const tb=REG&&AR1213.tbl[REG.id];if(!AR1213.on||!tb||!REG.spawn)return;
  const S=REG.spawn,yaw=S[2],fx=-Math.sin(yaw),fz=-Math.cos(yaw),lx=-Math.cos(yaw),lz=Math.sin(yaw);
  const dist=(x,z)=>Math.hypot(x-S[0],z-S[1]);
  const ang=(x,z)=>{const dx=x-S[0],dz=z-S[1],d=Math.hypot(dx,dz)||1;return Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/d)));};
  const tr=W.trees||[],taken=[],h0=heightAt(S[0],S[1]);
  const why=AR1213.why={};const W1=k=>{why[k]=(why[k]||0)+1;return true;};
  const bad=(x,z,r)=>(Math.abs(x)>86||Math.abs(z)>86)&&W1('edge')||(isWater(x,z)||nearWater(x,z)<2.4)&&W1('water')||pathDist(x,z)<2.4+r&&W1('path')||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20||CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12||dist(x,z)<7.5)&&W1('air')
    ||tr.some(t=>Math.hypot(t.x-x,t.z-z)<3.2+r)&&W1('tree')||(W.solids||[]).some(o=>Math.abs(o.x-x)<(o.hx||0.5)+r+0.6&&Math.abs(o.z-z)<(o.hz||0.5)+r+0.6)&&W1('solid')||taken.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+r+1.2)&&W1('taken')
    ||artSprites.some(sp=>sp.parent&&sp.userData&&/^tree/.test(sp.userData.k1213||'')&&Math.hypot(sp.position.x-x,sp.position.z-z)<2.6+r)&&W1('art')
    ||Math.abs(heightAt(x,z)-h0)>3.5&&W1('high');
  for(const it of tb){
    /* 바위는 원래 바위가 바라보는 쪽 가운데(±20°) 8~24m에 이미 있으면 건너뛰어요(나무는 원래 것이 가운데 있어도 작거나 가려져 있어 늘 세워요) */
    const has=it.k==='rock'&&artSprites.some(sp=>sp.userData&&!sp.userData.ar1213&&sp.userData.k1213===it.k&&dist(sp.position.x,sp.position.z)>=8&&dist(sp.position.x,sp.position.z)<=24&&ang(sp.position.x,sp.position.z)<0.36);
    if(has){AR1213.skip.push(it.k);continue;}
    let got=0;const r=it.solid||0.4;
    for(const [side,as,ds] of it.at){if(got>=it.n)break;let ok=null;
      for(const a of as){for(const d of ds){const sa=side*a,x=S[0]+(fx*Math.cos(sa)+lx*Math.sin(sa))*d,z=S[1]+(fz*Math.cos(sa)+lz*Math.sin(sa))*d;if(!bad(x,z,r)){ok={x,z};break;}}if(ok)break;}
      if(!ok)continue;
      const h=R(it.h[0],it.h[1]),sp=artSprite(it.k,h,ok.x,heightAt(ok.x,ok.z)-(it.k==='rock'?0.15:0.3),ok.z);sp.userData.ar1213=1;sp.userData.k1213=it.k;
      if(it.solid)W.solids.push({x:ok.x,z:ok.z,hx:it.solid,hz:it.solid,ry:0});
      taken.push({x:ok.x,z:ok.z,r:it.k==='rock'?h*0.6:r});AR1213.pos.push([it.k,+ok.x.toFixed(1),+ok.z.toFixed(1),+h.toFixed(2)]);AR1213.add++;got++;}
  }
}
/* 하와이는 들판 나무(둥근 잎 덩이 3D 나무)가 도착 시야 한가운데 10~20m에 서 있어 세운 야자수가 그 뒤에 묻혀요.
   → 하와이 나무를 다 놓은 직후(그리기 전) 바라보는 쪽 ±22° 6~22m 안의 들판 나무를 같은 규칙으로 시야 밖 다른 자리로 옮겨요(수액 나무는 길에서 7m 안 다른 길가로). 나무 수·종류는 그대로 */
AR1213.moved=0;
{const _hw1213=hwTrees165;
  hwTrees165=function(){const r=_hw1213.apply(this,arguments);AR1213.moved=0;
    try{if(!AR1213.on||!REG||REG.id!=='hawaii'||!REG.spawn)return r;
      const S=REG.spawn,fx=-Math.sin(S[2]),fz=-Math.cos(S[2]),tr=W.trees;
      const inCone=(x,z)=>{const dx=x-S[0],dz=z-S[1],d=Math.hypot(dx,dz);if(d<6||d>22)return false;return Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/d)))<0.38;};
      const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-S[0],z-S[1])<6||inCone(x,z)
        ||(function(){const dx=x-S[0],dz=z-S[1],d=Math.hypot(dx,dz);return d<34&&Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/(d||1))))<0.5;})();
      for(const t of tr){if(!(t.kind==='n'||t.kind==='oak')||!inCone(t.x,t.z))continue;
        /* 수액 나무(oak)는 길가 나무라 길에서 3~7m 자리로, 보통 나무는 남쪽 들판 아무 데로 */
        for(let i=0;i<6000;i++){const x=R(-86,86),z=t.sap?R(-88,86):R(-16,86);if(bad(x,z)||t.sap&&pathDist(x,z)>7||tr.some(o=>o!==t&&Math.hypot(o.x-x,o.z-z)<(t.sap?4.5:7)))continue;t.x=x;t.z=z;t.y=heightAt(x,z);AR1213.moved++;break;}}
    }catch(e){ar1213Err(e);}
    return r;};}{const _ab1213=artSprite;
  /* 지역 그림에 어떤 그림인지 표시만 붙여요(건너뛰기 판단용). 나머지는 원래 그대로 */
  artSprite=function(name,h,x,y,z){const sp=_ab1213.apply(this,arguments);try{if(sp&&sp.userData)sp.userData.k1213=name;}catch(e){}return sp;};}
/* 함께 고친 버그: 15개 지역의 나무 놓기 함수가 'XX.forest<70'처럼 셈으로 멈추는데 그 셈을 0으로 돌리지 않아서,
   한 번 켠 판에서 그 지역에 다시 오면 숲·야자수·맹그로브 등이 하나도(또는 거의) 안 생겼어요(하와이는 다시 오면 나무 105 → 0).
   서해 갯벌(MF152, 12-30)·쓰촨(SC160, 12-31)과 같은 문제 → 지역을 지을 때마다 그 셈만 0부터. 다른 값은 그대로 */
const RV1213={fields:{GP148:['mangrove','cactus','palo'],MG149:['baobab','forest','palm'],BN150:['nipa'],MG154:['larch','birch'],JJ155:['forest','pines','canola'],GL156:['mangrove','palm'],AL161:['oak'],IN162:['forest'],CR163:['forest'],CG164:['forest'],HW165:['forest','oak'],PT166:['forest'],NZ167:['forest'],KM173:['trees','palm'],HK174:['trees','lake']},reset:0,miss:[],on:true};
RV1213.set=function(b){RV1213.on=!!b;return RV1213.on;};
function rv1213Objs(){const o={};try{o.GP148=GP148;}catch(e){}try{o.MG149=MG149;}catch(e){}try{o.BN150=BN150;}catch(e){}try{o.MG154=MG154;}catch(e){}try{o.JJ155=JJ155;}catch(e){}try{o.GL156=GL156;}catch(e){}try{o.AL161=AL161;}catch(e){}
  try{o.IN162=IN162;}catch(e){}try{o.CR163=CR163;}catch(e){}try{o.CG164=CG164;}catch(e){}try{o.HW165=HW165;}catch(e){}try{o.PT166=PT166;}catch(e){}try{o.NZ167=NZ167;}catch(e){}try{o.KM173=KM173;}catch(e){}try{o.HK174=HK174;}catch(e){}return o;}
RV1213.miss=Object.keys(RV1213.fields).filter(k=>!rv1213Objs()[k]);
function rv1213Reset(){if(!RV1213.on)return;const o=rv1213Objs();for(const k in RV1213.fields){const t=o[k];if(!t)continue;for(const f of RV1213.fields[k])if(typeof t[f]==='number')t[f]=0;}RV1213.reset++;}
function rvAudit1213(){const o=rv1213Objs(),out={reset:RV1213.reset,miss:RV1213.miss,v:{}};for(const k in RV1213.fields){const t=o[k];if(!t)continue;out.v[k]=RV1213.fields[k].map(f=>t[f]);}return out;}{const _br1213=buildRegion;
  /* 지역을 다 지은 다음(나무·바위·구역까지), 도착 자리에 서 있을 때만 세워요(작은 구역에서 돌아올 때는 그대로) */
  buildRegion=function(id,arrive){try{rv1213Reset();}catch(e){ar1213Err(e);}_br1213(id,arrive);
    AR1213.add=0;AR1213.skip=[];AR1213.pos=[];AR1213.ran=0;
    try{if(REG&&AR1213.tbl[REG.id]&&REG.spawn&&Math.hypot(player.x-REG.spawn[0],player.z-REG.spawn[1])<4){AR1213.ran=1;ar1213Place();}}
    catch(e){ar1213Err(e);try{for(let i=artSprites.length-1;i>=0;i--){const sp=artSprites[i];if(sp.userData&&sp.userData.ar1213){if(sp.parent)sp.parent.remove(sp);artSprites.splice(i,1);}}}catch(_){}}};}
function arAudit1213(){const out={on:AR1213.on,reg:REG&&REG.id,ran:AR1213.ran,moved:AR1213.moved,why:AR1213.why,add:AR1213.add,skip:AR1213.skip,pos:AR1213.pos,err:AR1213.err,fb:AR1213.fb,view:{},mine:0};
  try{if(!REG||!REG.spawn)return out;const S=REG.spawn,fx=-Math.sin(S[2]),fz=-Math.cos(S[2]);const tb=AR1213.tbl[REG.id]||[];
    for(const sp of artSprites){if(!sp.parent)continue;const k=sp.userData&&sp.userData.k1213;if(sp.userData&&sp.userData.ar1213)out.mine++;if(!tb.some(t=>t.k===k))continue;
      const dx=sp.position.x-S[0],dz=sp.position.z-S[1],d=Math.hypot(dx,dz);if(d<8||d>24)continue;if(Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/(d||1))))>0.7)continue;out.view[k]=(out.view[k]||0)+1;}
  }catch(e){out.err=out.err||String(e);}
  return out;}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{arAudit1213:{value:arAudit1213,configurable:true},rvAudit1213:{value:rvAudit1213,configurable:true},RV1213:{get:()=>RV1213,configurable:true},AR1213:{get:()=>AR1213,configurable:true}});}catch(e){ar1213Err(e);}}
