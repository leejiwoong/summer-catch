/* ================= v1.63.0 새 지역: 코스타리카 구름숲 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 이번에는 중앙아메리카, 늘 안개와 구름이 걸려 있는 높은 산 숲이에요.
   1) 열여덟 번째 지역 '코스타리카 구름숲'. 안개 낀 언덕, 이끼 덮인 큰 나무, 고사리, 맑은 개울과 이끼 연못.
   2) 새 친구 15종(그림): 두발가락나무늘보★3 · 망토고함원숭이★3 · 흰코코아티★2 · 중앙아메리카아구티★2 · 속눈썹살무사★4
      · 빨간눈청개구리★3 · 딸기독화살개구리★3 · 유리날개나비★3 · 코끼리장수풍뎅이★4(밤) · 무지개메뚜기★1 · 재규어과포테★3 · 핼러윈게(돌)
      · 케찰★5 · 파란눈썹모트모트★3 · 보라칼날벌새★2. 잠수 친구 2종: 타폰★4 · 열대가아★2.
   3) 캠프: 초록 텐트 + 비 쉼터(양철 지붕, 부딪혀요) + 벌새 꿀물 기둥(부딪혀요). 구름숲 안내인 '디에고 아저씨', 개구리 박사 '마리아 누나'.
   4) 작은 구역 2곳: '케찰 아보카도 숲'(케찰·모트모트·벌새·나무늘보), '개구리 폭포 개울'(빨간눈청개구리·딸기독화살개구리·과포테·게).
   저장: 새 칸 없음(저장 v13 그대로). */
const CR163={forest:0,oak:0,shelter:0,feeder:0,horizon:0,err:null};
function err163(e){if(!CR163.err){CR163.err=String(e&&e.stack||e).slice(0,1200);console.warn('v163',e);}}
const CR_HILLS=[[-62,-56,26,3.4],[64,-48,22,2.8],[-72,36,18,2.0],[18,-80,22,3.0],[78,10,14,1.6]];
Object.assign(FIELD_ART,{twotoed:0.616,howler:2.813,coati:2.098,agouti:1.855,eyelashviper:0.181,redeyefrog:0.713,strawfrog:0.713,glasswing:1.566,elephantbeetle:0.793,rainbowhopper:0.476,guapote:2.393,crcrab:1.484,quetzal:1.471,motmot:1.528,sabrewing:1.493});
for(const id of['howler','coati','agouti'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'costarica/flower_a':0.953,'costarica/flower_b':1.106,'costarica/key_main':1.778,'costarica/plant_bush':1.228,'costarica/plant_pond':1.515,'costarica/plant_reeds':1.191,'costarica/plant_scatter':1.407,'costarica/rock':1.237,'costarica/sky_day':3.0,'costarica/sky_night':2.0,'costarica/tex_dirt':1.0,'costarica/tex_grass':1.0,'costarica/tex_riverbed':1.0,'costarica/tree_a':1.094,'costarica/tree_b':1.219,'costarica/tree_bank':1.466,'costarica/tree_c':1.094,'costarica/wind_a':0.918,'costarica/wind_b':1.333,'costarica/wind_c':1.153});
BUSH127.costarica=[0x3a6a3a,0x4a7a42,0x5a8a4a];
/* 그림 배치: 가장자리에 이끼 낀 큰 나무와 넓은잎나무, 물가엔 덩굴 나무, 풀밭엔 헬리코니아·분홍 꽃과 고사리 */
AW.costarica={trees:[['tree_a',.4],['tree_b',.3],['tree_c',.3]],th:[8,12],tin:5,bh:[4,6],reeds:[1.0,1.6],pond:[0.5,0.8],fl:[0.5,0.8],bush:[0.8,1.3],sc:[0.6,1.0],rock:[1.0,2.0],nf:60,nb:40,ns:90,nr:30,wz:[0.24,0.2,0.18]};

/* 구름숲 나무: 언덕 쪽 빽빽한 숲 + 들판에도 꽤 많이 + 길가 수액 참나무 10그루 */
function crTrees163(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    for(let i=0;i<9000&&CR163.forest<90;i++){const x=R(-86,86),z=R(-88,-16);if(bad(x,z)||!farFrom(x,z,tr,4))continue;addTree(x,z,'n');CR163.forest++;}
    for(let i=0;i<5000&&CR163.forest<140;i++){const x=R(-86,86),z=R(-16,86);if(bad(x,z)||!farFrom(x,z,tr,6))continue;addTree(x,z,'n');CR163.forest++;}
    const cand=tr.filter(t=>!t.sap&&pathDist(t.x,t.z)>3).sort((p,q)=>pathDist(p.x,p.z)-pathDist(q.x,q.z)).slice(0,10);
    for(const o of cand){if(o.sap)continue;o.kind='oak';o.sap=true;o.s=1.5;o.H=3.2;o.rb=0.42;o.rt=0.3;CR163.oak++;}
  }catch(e){err163(e);}
}
/* 비 쉼터: 나무 기둥 4개 + 기울어진 양철 지붕 + 긴 의자 (부딪혀요) */
function crShelter163(mb,x,z){
  try{const y=heightAt(x,z),wood=0x6a4a2a,tin=0x8a9aa0,hw=1.6,hd=1.2;
    for(const [dx,dz,hh] of[[-1,-1,2.6],[1,-1,2.6],[-1,1,2.2],[1,1,2.2]])mb.seg('flat',[x+dx*hw,y-0.2,z+dz*hd],[x+dx*hw,y+hh,z+dz*hd],0.1,wood);
    mb.put('flat',GEO.box,tin,[x,y+2.45,z],[hw*2+0.6,0.06,hd*2+0.7],[0.17,0,0]);
    for(let k=0;k<6;k++)mb.put('flat',GEO.box,0x7a8a90,[x-hw+k*hw*0.4,y+2.5,z],[0.04,0.03,hd*2+0.7],[0.17,0,0]);
    mb.put('flat',GEO.box,wood,[x,y+0.48,z-hd+0.3],[hw*2-0.3,0.08,0.4]);
    for(const sd of[-1,1])mb.put('flat',GEO.box,wood,[x+sd*(hw-0.4),y+0.24,z-hd+0.3],[0.08,0.48,0.36]);
    mb.put('flat',GEO.box,0x2a8a5a,[x+hw+0.12,y+1.5,z],[0.04,0.5,1.0]);
    W.solids.push({x,z,hx:hw+0.2,hz:hd+0.2,ry:0});CR163.shelter++;}catch(e){err163(e);}
}
/* 벌새 꿀물 기둥: 나무 기둥 + 빨간 꿀물 통 두 개 + 작은 꽃 화분 (부딪혀요) */
function crFeeder163(mb,x,z){
  try{const y=heightAt(x,z),wood=0x6a4a2a;
    mb.seg('flat',[x,y-0.2,z],[x,y+2.4,z],0.08,wood);
    mb.seg('flat',[x-0.7,y+2.2,z],[x+0.7,y+2.2,z],0.04,wood);
    for(const sd of[-1,1]){mb.seg('flat',[x+sd*0.6,y+2.2,z],[x+sd*0.6,y+1.9,z],0.01,0x333333);
      mb.put('flat',GEO.sph,0xd83a3a,[x+sd*0.6,y+1.75,z],[0.16,0.24,0.16]);
      mb.put('flat',GEO.sph,0xf0c030,[x+sd*0.6,y+1.56,z],[0.2,0.05,0.2]);}
    mb.put('flat',GEO.box,0x9a5a3a,[x,y+0.2,z+0.5],[0.5,0.4,0.5]);
    for(let k=0;k<5;k++)mb.put('flat',GEO.sph,k%2?0xe83a6a:0xf8a020,[x+R(-0.18,0.18),y+0.5,z+0.5+R(-0.18,0.18)],[0.1,0.1,0.1]);
    W.solids.push({x,z:z+0.25,hx:0.4,hz:0.5,ry:0});CR163.feeder++;}catch(e){err163(e);}
}
/* 먼 풍경: 높고 푸른 산이 둘러싸고, 산허리에 하얀 구름띠가 걸려요 */
function crHorizon163(mb){
  try{for(let i=0;i<46;i++){const a=i/46*6.283+R(-0.04,0.04),r=R(125,175),px=Math.cos(a)*r,pz=Math.sin(a)*r;
      const hh=R(28,52),rr=R(28,42);
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.3,0.38),0.22,R(0.3,0.36)),[px,-3,pz],[rr,hh,rr*0.85],[0,R(0,3),0]);
      CR163.horizon++;}
    for(let i=0;i<22;i++){const a=i/22*6.283+R(-0.1,0.1),r=R(115,150);
      mb.put('flat',GEO.sph,0xeef2f0,[Math.cos(a)*r,R(14,24),Math.sin(a)*r],[R(18,30),R(2.5,4),R(10,16)],[0,a,0]);}
  }catch(e){err163(e);}
}
/* 작은 구역 */
ZONES19.costarica=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-20}]},
  {n:'케찰 아보카도 숲',d:'야생 아보카도 나무가 모여 자라는 안개 숲. 케찰이 열매를 먹으러 오고, 벌새와 모트모트가 나뭇가지 사이를 날아요',ox:160,oz:-120,river:{a:6,b:3,c:-26,f1:18,f2:7,ph:0.3,w:2.2},pond:{x:20,z:-6,r:11},camp:[40,44],air:[56,56],
    hills:[[-40,-30,16,2.0],[44,-20,12,1.4]],boost:{quetzal:3,motmot:2.5,sabrewing:2.5,twotoed:2,howler:2,glasswing:1.6},rare:1.3,
    secrets:[[-52,-52,'케찰 둥지 나무'],[60,-40,'고함원숭이 언덕']],gates:[{to:0,x:60,z:72}]},
  {n:'개구리 폭포 개울',d:'이끼 덮인 바위 사이로 맑은 개울이 흘러요. 밤이면 빨간눈청개구리가 잎 위에서 울고, 물속엔 과포테가 헤엄쳐요',ox:-140,oz:-90,river:{a:8,b:4,c:10,f1:20,f2:8,ph:0.9,w:2.6},pond:{x:-26,z:30,r:14},camp:[38,40],air:[56,56],
    hills:[[-40,-40,18,2.4],[40,-44,14,1.8]],boost:{redeyefrog:3,strawfrog:2.5,guapote:2.5,crcrab:2.5,eyelashviper:1.8,coati:1.6},rare:1.3,
    secrets:[[-56,-56,'이끼 폭포'],[58,-10,'게 굴 모래톱']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'crguide',reg:'costarica',hk:'camp',name:'디에고 아저씨',job:'구름숲 안내인',em:'🦥',lk:{skin:0xb88060,shirt:0x3a6a4a,pants:0x3a3a30,hair:0x2a1a10,h:1.72,hat:'ranger'},
    when:(n,r)=>n||r?'in':'yard',where:'비 쉼터 · 낮엔 마당, 밤·비엔 텐트 안',
    hi:['푸라 비다! 코스타리카 구름숲 캠프에 온 걸 환영해. 여기선 "좋은 하루"를 이렇게 인사해.','구름숲은 늘 안개가 끼어 있어. 그 덕분에 나무마다 이끼와 난초가 자라지.'],
    tip:['나무늘보는 나무 줄기에 꼭 붙어 있어서 잘 안 보여. 천천히 위를 올려다봐.','"우우우" 하는 큰 소리가 들리면 고함원숭이야. 몇 킬로미터 밖까지 들린대.','노란 속눈썹살무사는 꽃이나 잎 사이에 숨어 있어. 가까이 가지 마!'],
    req:[{pool:['coati','agouti'],n:1,say:'코코아티나 아구티가 캠프 근처를 자주 지나가. 한 마리 보여 줄래?',rw:{c:320,p:2}},{pool:['twotoed','howler'],n:1,say:'나무늘보나 고함원숭이를 만나면 데려와 줘. 숲 기록에 꼭 필요해!',rw:{c:560,s:6,hint:1}}]},
  {id:'crfrog',reg:'costarica',hk:'camp',name:'마리아 누나',job:'개구리 박사',em:'🐸',lk:{skin:0xc89070,shirt:0xe07a2a,pants:0x2a4a6a,hair:0x1a1410,h:1.62,hat:'bun'},
    when:(n,r)=>WX.id==='storm'?null:'yard',where:'벌새 꿀물 기둥 옆 · 비 오는 날에도 나와요',
    hi:['안녕! 나는 구름숲 개구리를 연구해. 비 오는 밤이 개구리 찾기 제일 좋은 때야.','꿀물 기둥에 벌새가 오면 날갯소리가 윙윙 들려.'],
    tip:['빨간눈청개구리는 낮엔 눈을 감고 잎 뒤에서 자. 밤이 되면 빨간 눈을 번쩍 떠!','딸기독화살개구리는 빨간 몸에 파란 다리야. 화려한 색은 "날 먹지 마!"라는 뜻이래.','케찰은 아보카도 같은 열매를 통째로 삼켜. 열매 나무 근처를 살펴봐.'],
    req:[{pool:['redeyefrog','strawfrog'],n:1,say:'빨간눈청개구리나 딸기독화살개구리를 보여 줄래? 몸 색을 기록하고 싶어.',rw:{c:320,p:2}},{pool:['quetzal','glasswing'],n:1,say:'케찰이나 유리날개나비를 만나면 데려와 줘. 정말 보기 어려운 친구들이야!',rw:{c:600,s:7,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 숲 소리: 낮엔 열대 숲 바람과 새소리·매미, 밤엔 개구리 합창과 부엉이 */
T145.costarica={d:[['tropic',10,20],['cicada',16,30],['pheasant',22,40]],n:[['frogs',6,12],['scops',16,30]]};
if(window.__dbg)Object.assign(window.__dbg,{CR163});
