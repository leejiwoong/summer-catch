/* ================= v1.56.0 새 지역: 에버글레이즈 습지 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 이번에는 물과 풀이 끝없이 이어진 미국 플로리다의 큰 습지예요.
   1) 열네 번째 지역 '에버글레이즈 습지'. 납작하고 넓은 톱풀 습지, 둥근 사이프러스 숲 섬(회색 이끼가 늘어진 나무), 넓은 습지 호수와
      물가 맹그로브, 사발야자, 습지를 가로지르는 나무 데크 길.
   2) 새 친구 14종(그림): 아메리카앨리게이터★3 · 플로리다퓨마★5(밤) · 미국너구리★2(밤) · 흰꼬리사슴★2 · 노란배거북★2 · 그린아놀★1
      · 팔라메데스호랑나비★1 · 동부루버메뚜기★2 · 황소개구리★2 · 플로리다가아★2 · 붉은가재(돌) · 붉은저어새★3 · 큰청왜가리★2 · 물수리★4(새총).
      잠수 친구 2종: 블루길★1 · 큰입배스★3.
   3) 캠프: 레인저 텐트 + 레인저 사무소(벽에 부딪혀요) + 커다란 선풍기가 달린 에어보트(부딪혀요). 레인저 '마야 누나', 에어보트 선장 '잭 아저씨'.
   4) 작은 구역 2곳: '사이프러스 늪'(너구리·거북·황소개구리·아놀·퓨마), '맹그로브 바닷가'(붉은저어새·물수리·가아·앨리게이터·붉은가재).
   지형은 갈라파고스와 같은 물가 규칙을 쓰되, 높이·땅 색·나무·먼 숲은 습지용으로 따로 그려요. 저장: 새 칸 없음(저장 v13 그대로). */
const GL156={cypress:0,domes:0,mangrove:0,palm:0,deck:0,station:0,boat:0,horizon:0,err:null};
function err156(e){if(!GL156.err){GL156.err=String(e&&e.stack||e).slice(0,1200);console.warn('v156',e);}}
const GL_DOMES=[[-62,-40,13],[34,-58,12],[58,34,12],[-20,62,10],[70,-10,10],[-66,10,9]];
Object.assign(FIELD_ART,{gator:5.505,evpuma:2.535,raccoon:2.098,wtdeer:1.369,roseate:1.538,gbheron:1.538,osprey:1.641,slider:0.64,anole:0.301,palamedes:1.484,lubber:0.508,bullfrog:0.702,gar:0.323,swampcray:0.773});
for(const id of['gator','evpuma','raccoon','wtdeer'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'glades/flower_a':1.28,'glades/flower_b':1.208,'glades/key_main':1.778,'glades/plant_bush':1.228,'glades/plant_pond':1.231,'glades/plant_reeds':1.277,'glades/plant_scatter':1.407,'glades/rock':1.344,'glades/sky_day':3.0,'glades/sky_night':3.0,'glades/tex_dirt':1.0,'glades/tex_grass':1.0,'glades/tex_riverbed':1.0,'glades/tree_a':1.094,'glades/tree_b':0.871,'glades/tree_bank':1.466,'glades/tree_c':1.466,'glades/wind_a':2.306,'glades/wind_b':1.128,'glades/wind_c':0.812});
BUSH127.glades=[0x6a7a3a,0x7a8a42,0x5a6a32];
/* 그림 배치: 숲 섬 둘레에만 나무, 들판은 톱풀(억새 그림)과 물풀이 가득 */
AW.glades={trees:[['tree_a',.45],['tree_c',.35],['tree_b',.2]],th:[7,11],tin:4,bh:[4,6],reeds:[1.2,2.0],pond:[0.6,0.9],fl:[0.45,0.75],bush:[0.8,1.2],sc:[0.6,1.0],rock:[0.8,1.6],nf:40,nb:24,ns:60,nr:44,wz:[0.24,0.22,0.16]};

/* 습지 나무: 사이프러스 숲 섬(곧은 줄기 + 밑동이 넓게 퍼진 뿌리 + 납작한 잎 + 늘어진 회색 이끼, 줄기에 부딪혀요)
   + 호숫가 맹그로브(문어 다리 같은 버팀뿌리) + 사발야자 + 캠프에서 호수까지 나무 데크 길 */
function glTrees156(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||pathDist(x,z)<2.4||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    const mb=new MB();
    const cypress=(x,z,s)=>{const y=heightAt(x,z),H=R(6.5,9)*s,bark=0x8a6a52;
      mb.put('flat',new T.ConeGeometry(1,1,8),bark,[x,y+0.45*s,z],[0.62*s,1.0*s,0.62*s]);
      mb.seg('flat',[x,y,z],[x,y+H,z],0.17*s,bark);
      for(let k=0;k<4;k++){const f=0.55+k*0.13,b=R(0,6.283),rr=R(0.6,1.1)*s,px=x+Math.cos(b)*rr,pz=z+Math.sin(b)*rr,py=y+H*f;
        mb.seg('flat',[x,py-0.3,z],[px,py,pz],0.05*s,bark);
        mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.2,0.25),R(0.38,0.5),R(0.3,0.38)),[px,py+0.15,pz],[R(1.1,1.6)*s,R(0.35,0.5)*s,R(1.1,1.6)*s]);
        for(let m=0;m<3;m++){const mx=px+R(-0.8,0.8)*s,mz=pz+R(-0.8,0.8)*s;mb.seg('flat',[mx,py,mz],[mx+R(-0.1,0.1),py-R(0.8,1.6)*s,mz+R(-0.1,0.1)],0.035,0x9aa090);}}
      mb.put('flat',GEO.sph,new T.Color().setHSL(0.22,0.42,0.32),[x,y+H+0.2,z],[1.0*s,0.4*s,1.0*s]);
      tr.push({x,z,y,s,H,kind:'pine',rb:0.2*s,rt:0.1,sap:false,tx:0,tz:0});GL156.cypress++;};
    for(const [ox,oz,orr] of GL_DOMES){let n=0;
      for(let i=0;i<400&&n<Math.round(orr*1.1);i++){const a=R(0,6.283),r=Math.sqrt(Math.random())*orr*0.85,x=ox+Math.cos(a)*r,z=oz+Math.sin(a)*r;
        if(Math.abs(x)>86||Math.abs(z)>86||bad(x,z)||!farFrom(x,z,tr,2.8))continue;cypress(x,z,R(0.8,1.15)*(1.15-r/orr*0.4));n++;}
      if(n)GL156.domes++;}
    // 맹그로브: 호숫가를 따라
    for(let i=0;i<3000&&GL156.mangrove<18;i++){const a=R(0,6.283),r=POND.r+R(1.2,3.5),x=POND.x+Math.cos(a)*r,z=POND.z+Math.sin(a)*r;
      if(isWater(x,z)||pathDist(x,z)<2.2||!farFrom(x,z,tr,4))continue;
      const y=heightAt(x,z),s=R(0.8,1.1),H=2.6*s;
      for(let k=0;k<7;k++){const b=k/7*6.283+R(-0.2,0.2),rr=R(0.9,1.5)*s;mb.seg('flat',[x,y+H*0.5,z],[x+Math.cos(b)*rr*0.6,y+0.8*s,z+Math.sin(b)*rr*0.6],0.06*s,0x6a5a46);mb.seg('flat',[x+Math.cos(b)*rr*0.6,y+0.8*s,z+Math.sin(b)*rr*0.6],[x+Math.cos(b)*rr,y-0.1,z+Math.sin(b)*rr],0.05*s,0x6a5a46);}
      mb.seg('flat',[x,y+H*0.5,z],[x,y+H,z],0.12*s,0x6a5a46);
      for(let k=0;k<4;k++)mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.28,0.33),R(0.4,0.55),R(0.2,0.27)),[x+R(-0.9,0.9)*s,y+H+R(0.1,0.6)*s,z+R(-0.9,0.9)*s],[R(1.1,1.5)*s,R(0.6,0.85)*s,R(1.1,1.5)*s]);
      tr.push({x,z,y,s,H,kind:'pine',rb:0.35*s,rt:0.1,sap:false,tx:0,tz:0});GL156.mangrove++;}
    // 사발야자: 들판 곳곳
    for(let i=0;i<4000&&GL156.palm<16;i++){const x=R(-84,84),z=R(-84,84);if(bad(x,z)||nearWater(x,z)<2.5||!farFrom(x,z,tr,6))continue;
      const y=heightAt(x,z),s=R(0.85,1.15),H=R(3.5,5)*s,tx=x+R(-0.3,0.3),tz=z+R(-0.3,0.3);
      mb.seg('flat',[x,y-0.1,z],[tx,y+H,tz],0.16*s,0x8a7a62);
      for(let k=0;k<11;k++){const b=k/11*6.283,dr=R(-0.15,0.35);mb.seg('flat',[tx,y+H,tz],[tx+Math.cos(b)*1.5*s,y+H+dr*s,tz+Math.sin(b)*1.5*s],0.07*s,new T.Color().setHSL(R(0.25,0.3),0.45,R(0.28,0.36)));}
      tr.push({x,z,y,s,H,kind:'pine',rb:0.16*s,rt:0.1,sap:false,tx:0,tz:0});GL156.palm++;}
    // 나무 데크 길: 길을 따라 물 위로도 이어져요
    const P=REG.paths&&REG.paths[0];
    if(P)for(let k=0;k<P.length-1;k++){const [ax,az]=P[k],[bx,bz]=P[k+1],L=Math.hypot(bx-ax,bz-az),ang=Math.atan2(bx-ax,bz-az);
      for(let d=0;d<L;d+=0.55){const x=ax+(bx-ax)*d/L,z=az+(bz-az)*d/L;if(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<5)continue;const y=Math.max(heightAt(x,z),WATER_Y)+0.12;
        mb.put('flat',GEO.box,(Math.floor(d/0.55)%3)?0x9a7a56:0x8a6a48,[x,y,z],[1.7,0.07,0.48],[0,ang,0]);GL156.deck++;
        if(Math.floor(d/0.55)%8===0)for(const sd of[-1,1]){const ox=Math.cos(ang)*0.85*sd,oz=-Math.sin(ang)*0.85*sd;mb.seg('flat',[x+ox,y-0.4,z+oz],[x+ox,y+0.8,z+oz],0.05,0x6a4a32);}}}
    const vm=mb.build();vm.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});world.add(vm);
  }catch(e){err156(e);}
}
/* 레인저 사무소: 기둥 위 나무집 + 초록 지붕 + 앞 계단 (부딪혀요) */
function glStation156(mb,x,z){
  try{const y=heightAt(x,z),W2=2.3,D2=1.8,Hw=2.0,Ly=0.7,wall=0xd8c8a4,wood=0x7a5a3a;
    for(const [dx,dz] of[[-W2,-D2],[W2,-D2],[-W2,D2],[W2,D2]])mb.seg('flat',[x+dx,y-0.2,z+dz],[x+dx,y+Ly,z+dz],0.1,wood);
    mb.put('flat',GEO.box,wood,[x,y+Ly,z],[W2*2+0.3,0.16,D2*2+0.3]);
    mb.put('flat',GEO.box,wall,[x,y+Ly+Hw/2,z-D2],[W2*2,Hw,0.16]);mb.put('flat',GEO.box,wall,[x-W2,y+Ly+Hw/2,z],[0.16,Hw,D2*2]);mb.put('flat',GEO.box,wall,[x+W2,y+Ly+Hw/2,z],[0.16,Hw,D2*2]);
    mb.put('flat',GEO.box,wall,[x-W2*0.6,y+Ly+Hw/2,z+D2],[W2*0.8,Hw,0.16]);mb.put('flat',GEO.box,wall,[x+W2*0.6,y+Ly+Hw/2,z+D2],[W2*0.8,Hw,0.16]);mb.put('flat',GEO.box,wall,[x,y+Ly+Hw-0.3,z+D2],[W2*0.45,0.6,0.16]);
    mb.put('flat',GEO.box,0x5a3a22,[x,y+Ly+0.75,z+D2+0.02],[0.9,1.5,0.06]);
    mb.put('emit',GEO.box,0xffe8b0,[x-W2*0.6,y+Ly+1.2,z+D2+0.1],[0.7,0.45,0.04]);mb.put('emit',GEO.box,0xffe8b0,[x+W2*0.6,y+Ly+1.2,z+D2+0.1],[0.7,0.45,0.04]);
    mb.put('flat',new T.CylinderGeometry(0.02,1,1,4,1),0x2a5a3a,[x,y+Ly+Hw+0.5,z],[W2*1.8,1.0,D2*1.8],[0,0.785,0]);
    for(let k=0;k<3;k++)mb.put('flat',GEO.box,wood,[x,y+Ly-0.2-k*0.22,z+D2+0.35+k*0.3],[1.0,0.08,0.3]);
    mb.seg('flat',[x+W2+0.6,y,z+D2+0.6],[x+W2+0.6,y+1.5,z+D2+0.6],0.05,0x6a4a32);mb.put('flat',GEO.box,0x3a6a3a,[x+W2+0.6,y+1.6,z+D2+0.6],[1.1,0.5,0.06]);
    W.solids.push({x,z,hx:W2+0.2,hz:D2+0.2,ry:0});GL156.station++;}catch(e){err156(e);}
}
/* 에어보트: 납작한 배 + 높은 의자 + 뒤쪽 철망 속 커다란 선풍기 (부딪혀요) */
function glAirboat156(mb,x,z){
  try{const y=Math.max(heightAt(x,z),WATER_Y)+0.1,ry=0.5,c=Math.cos(ry),sn=Math.sin(ry);
    const at=(dx,dz)=>[x+dx*c+dz*sn,z-dx*sn+dz*c];
    let [px,pz]=at(0,0);mb.put('flat',GEO.box,0xe8e4dc,[px,y+0.25,pz],[1.8,0.4,3.8],[0,ry,0]);
    mb.put('flat',GEO.box,0x2a6ab0,[px,y+0.47,pz],[1.85,0.06,3.85],[0,ry,0]);
    [px,pz]=at(0,1.3);mb.put('flat',GEO.box,0xe8e4dc,[px,y+0.3,pz],[1.6,0.3,0.6],[0,ry,0]);
    [px,pz]=at(0,-0.4);mb.put('flat',GEO.box,0x3a3a3a,[px,y+1.0,pz],[0.6,0.08,0.5],[0,ry,0]);for(const k of[-0.25,0.25]){const [qx,qz]=at(k,-0.4);mb.seg('flat',[qx,y+0.45,qz],[qx,y+1.0,qz],0.04,0x8a8a8a);}
    [px,pz]=at(0,-1.6);mb.put('flat',new T.CylinderGeometry(1,1,1,16),0x9a9a9a,[px,y+1.4,pz],[1.15,0.12,1.15],[Math.PI/2,ry,0]);
    for(let k=0;k<2;k++)mb.put('flat',GEO.box,0x5a4a3a,[px,y+1.4,pz],[0.14,1.9,0.04],[0,ry,k*1.5708]);
    mb.put('flat',GEO.box,0x3a3a3a,[px,y+0.85,pz],[0.4,0.6,0.4],[0,ry,0]);
    W.solids.push({x,z,hx:1.0,hz:2.0,ry});GL156.boat++;}catch(e){err156(e);}
}
/* 먼 풍경: 평평한 지평선을 따라 낮고 둥근 숲 섬 */
function glHorizon156(mb){
  try{for(let i=0;i<40;i++){const a=i/40*6.283+R(-0.05,0.05),r=R(122,168),px=Math.cos(a)*r,pz=Math.sin(a)*r;if(Math.random()<0.2)continue;
      const hh=R(4,9),rr=R(10,22);mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.22,0.3),R(0.3,0.42),R(0.24,0.32)),[px,-1.5,pz],[rr,hh,rr*R(0.6,1)]);GL156.horizon++;}
  }catch(e){err156(e);}
}
/* 작은 구역 */
ZONES19.glades=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-24}]},
  {n:'사이프러스 늪',d:'회색 이끼가 늘어진 사이프러스 나무 사이로 검은 물이 고인 늪. 너구리와 거북, 황소개구리가 살아요',ox:150,oz:140,river:{a:7,b:3,c:-6,f1:18,f2:7,ph:0.6,w:2.8},pond:{x:20,z:-28,r:14},camp:[-40,44],air:[48,52],
    hills:[[-46,-40,12,0.8],[40,20,10,0.6]],boost:{raccoon:3,slider:3,bullfrog:2.5,anole:2.5,evpuma:2,palamedes:1.6},rare:1.3,
    secrets:[[-50,-56,'이끼 커튼 나무'],[56,-12,'거북 일광욕 통나무']],gates:[{to:0,x:-60,z:-72}]},
  {n:'맹그로브 바닷가',d:'바닷물과 민물이 만나는 맹그로브 숲 가장자리. 붉은저어새가 물을 휘젓고 물수리가 하늘을 돌아요',ox:-150,oz:30,river:{a:9,b:4,c:16,f1:20,f2:8,ph:0.2,w:3.4},pond:{x:-24,z:36,r:16},camp:[30,40],air:[-46,52],
    hills:[[-30,-36,12,0.8],[30,-40,10,0.6]],boost:{roseate:3,osprey:2.5,gar:3,gator:2,swampcray:2,gbheron:1.6},rare:1.3,
    secrets:[[-50,-50,'맹그로브 터널'],[58,-20,'물수리 둥지 기둥']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'glranger',reg:'glades',hk:'camp',name:'마야 누나',job:'습지 국립공원 레인저',em:'🐊',lk:{skin:0xc89468,shirt:0x6a7a4a,pants:0x5a4a32,hair:0x3a2414,h:1.66,hat:'safari'},
    when:(n,r)=>n||r?'in':'yard',where:'레인저 사무소 · 낮엔 마당, 밤·비엔 사무소 안',
    hi:['어서 와! 여기는 "풀의 강"이라고 불리는 에버글레이즈야. 물이 아주 천천히 바다로 흘러가.','앨리게이터를 보면 꼭 멀리 떨어져야 해. 사진은 멀리서!'],
    tip:['붉은저어새는 물가 얕은 물에서 부리를 휘휘 저어 먹이를 찾아.','그린아놀은 몸 색이 바뀌어. 갈색이어도 놀라지 마.','숲 섬 근처 밤길에서 아주 드물게 플로리다퓨마를 볼 수 있대.'],
    req:[{pool:['slider','bullfrog'],n:1,say:'습지 친구들 건강 검사를 하고 있어. 노란배거북이나 황소개구리를 데려와 줄래?',rw:{c:300,p:2}},{pool:['roseate','evpuma'],n:1,say:'붉은저어새나 플로리다퓨마를 찾으면 꼭 알려 줘! 귀한 친구들이야.',rw:{c:520,s:7,hint:1}}]},
  {id:'glboat',reg:'glades',hk:'camp',name:'잭 아저씨',job:'에어보트 선장',em:'🛥️',lk:{skin:0xe0b090,shirt:0x2a6ab0,pants:0x3a3a42,hair:0x8a6a4a,h:1.8,hat:'cap'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'캠프 옆 에어보트 · 날씨 좋은 날',
    hi:['안녕! 내 배 봤니? 뒤에 달린 커다란 선풍기로 얕은 물 위를 쌩쌩 달려.','이 습지는 물이 무릎보다 얕은 곳이 많아서 보통 배는 못 다녀.'],
    tip:['플로리다가아는 공기를 마시러 물 위로 주둥이를 내밀어. 그때를 노려!','돌 밑을 들추면 새빨간 붉은가재가 숨어 있어.','물수리는 높이 날아서 새총으로 맞혀야 해.'],
    req:[{pool:['gar','swampcray'],n:1,say:'오늘 물길에 누가 사는지 궁금해. 플로리다가아나 붉은가재를 보여 줄래?',rw:{c:320,p:2}},{pool:['gator','osprey'],n:1,say:'앨리게이터나 물수리를 잡아 오면 에어보트 태워 줄게! (조심해야 해)',rw:{c:480,s:6,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 습지 소리: 낮엔 새소리와 비둘기, 밤엔 개구리 합창 */
T145.glades={d:[['tropic',10,20],['dove',16,30],['gull',24,44]],n:[['frogs',6,12],['treefrog',8,16]]};
if(window.__dbg)Object.assign(window.__dbg,{GL156});
/* 사육장을 열자마자(그리고 화면을 돌리거나 접고 펴면 바로) 미리 보기 크기를 맞춰요.
   예전엔 수조 그림이 한 박자 늦게 줄어서, 폴드 펼친 가로 화면에서 잠깐 놓아주기 버튼이 화면 밖에 있었어요. */
try{const _op156=openPets;openPets=function(){_op156();try{pets135Fit();requestAnimationFrame(()=>{try{pets135Fit();}catch(e){}});}catch(e){err156(e);}};
  addEventListener('resize',()=>{try{pets135Fit();}catch(e){}});}catch(e){err156(e);}
