/* ================= v1.69.0 새 지역: 뉴질랜드 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 이번에는 남태평양의 섬나라, 날지 못하는 새들의 나라예요.
   1) 스물두 번째 지역 '뉴질랜드'. 초록 언덕, 나무고사리 숲, 키 큰 카우리 나무, 빨간 꽃 포후투카와, 저 멀리 눈 덮인 남알프스와 피오르 호수.
   2) 새 친구 15종(그림): 카카포★5 · 뉴질랜드매★5 · 갈색키위★4 · 투아타라★4 · 자이언트웨타★4 · 타카헤★4 · 케아★3 · 모어포크★3
      · 보석도마뱀붙이★3 · 해밀턴개구리★3 · 푸리리나방★3 · 투이★2 · 뉴질랜드붉은제독나비★2 · 부채꼬리딱새★1 · 코우라(돌).
      잠수 친구 2종: 자이언트코코푸★2 · 긴지느러미뱀장어★3.
   3) 캠프: 주황 텐트 + 빨간 지붕 산장(부딪혀요) + 카약 걸이(부딪혀요). 숲 레인저 '아로하 누나', 키위 박사 '헤미 아저씨'.
   4) 작은 구역 2곳: '고사리 숲'(키위·카카포·모어포크·웨타·투이·부채꼬리), '남알프스 호숫가'(케아·뉴질랜드매·타카헤·코우라·제독나비).
   저장: 새 칸 없음(저장 v13 그대로). */
const NZ167={forest:0,oak:0,hut:0,kayak:0,horizon:0,alps:0,err:null};
function errNz169(e){if(!NZ167.err){NZ167.err=String(e&&e.stack||e).slice(0,1200);console.warn('v169',e);}}
const NZ_HILLS=[[-56,-60,24,2.4],[54,-56,22,2.0],[-70,40,18,1.4],[62,30,16,1.2],[10,-86,26,2.6]];
Object.assign(FIELD_ART,{kiwi:1.695,kakapo:1.022,karearea:1.641,tuatara:0.384,weta:0.648,takahe:1.399,kea:1.471,morepork:1.889,jewelgecko:0.406,hamfrog:0.702,puriri:1.045,tui:1.493,nzadmiral:1.566,fantail:1.476,koura:0.773});
for(const id of['kiwi','kakapo','takahe'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'newzealand/flower_a':1.177,'newzealand/flower_b':1.28,'newzealand/key_main':1.778,'newzealand/plant_bush':1.034,'newzealand/plant_pond':1.373,'newzealand/plant_reeds':1.191,'newzealand/plant_scatter':1.407,'newzealand/rock':1.344,'newzealand/sky_day':3.0,'newzealand/sky_night':3.0,'newzealand/tex_dirt':1.0,'newzealand/tex_grass':1.0,'newzealand/tex_riverbed':1.0,'newzealand/tree_a':0.84,'newzealand/tree_b':1.094,'newzealand/tree_bank':1.074,'newzealand/tree_c':1.5,'newzealand/wind_a':2.306,'newzealand/wind_b':1.506,'newzealand/wind_c':0.812});
BUSH127.newzealand=[0x2a5a2a,0x3a6a2a,0x2a4a22];
/* 그림 배치: 나무고사리가 가장 많고, 카우리·너도밤나무가 섞인 숲. 풀밭엔 은빛 고사리와 아마 덤불 */
AW.newzealand={trees:[['tree_a',.45],['tree_b',.25],['tree_c',.3]],th:[5,9],tin:5,bh:[3,5],reeds:[1.0,1.6],pond:[0.6,0.9],fl:[0.4,0.7],bush:[0.8,1.3],sc:[0.8,1.3],rock:[1.0,2.4],nf:40,nb:50,ns:130,nr:36,wz:[0.3,0.24,0.18]};

/* 뉴질랜드 나무: 북쪽 비탈은 빽빽한 고사리 숲, 남쪽 언덕은 드문드문 + 길가 수액 나무 10그루 */
function nzTrees167(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    for(let i=0;i<9000&&NZ167.forest<80;i++){const x=R(-86,86),z=R(-88,-18);if(bad(x,z)||!farFrom(x,z,tr,4))continue;addTree(x,z,'n');NZ167.forest++;}
    for(let i=0;i<5000&&NZ167.forest<100;i++){const x=R(-86,86),z=R(-18,86);if(bad(x,z)||!farFrom(x,z,tr,8))continue;addTree(x,z,'n');NZ167.forest++;}
    const cand=tr.filter(t=>!t.sap&&pathDist(t.x,t.z)>3).sort((p,q)=>pathDist(p.x,p.z)-pathDist(q.x,q.z)).slice(0,10);
    for(const o of cand){if(o.sap)continue;o.kind='oak';o.sap=true;o.s=1.5;o.H=3.2;o.rb=0.42;o.rt=0.3;NZ167.oak++;}
  }catch(e){errNz169(e);}
}
/* 빨간 지붕 산장: 초록 나무 벽 + 빨간 함석 지붕 + 굴뚝 + 툇마루 (부딪혀요) */
function nzHut167(mb,x,z){
  try{const y=heightAt(x,z),wall=0x5a7a4a,roof=0xc8402a,Wd=3.6,Dp=2.8,H=2.1;
    mb.put('flat',GEO.box,wall,[x,y+H/2,z],[Wd,H,Dp]);
    for(const sd of[-1,1])mb.put('flat',GEO.box,roof,[x+sd*Wd*0.27,y+H+0.4,z],[Wd*0.6,0.1,Dp+0.5],[0,0,sd*-0.45]);
    mb.put('flat',new T.CylinderGeometry(0.02,Wd/2,0.85,4),wall,[x,y+H+0.42,z+Dp/2-0.02],[1,1,0.04]);
    mb.put('flat',new T.CylinderGeometry(0.02,Wd/2,0.85,4),wall,[x,y+H+0.42,z-Dp/2+0.02],[1,1,0.04]);
    mb.put('flat',GEO.box,0x8a8a8a,[x+Wd*0.3,y+H+0.75,z-0.4],[0.3,0.9,0.3]);
    mb.put('flat',GEO.box,0x6a4a2a,[x,y+0.9,z+Dp/2+0.03],[0.9,1.8,0.05]);
    mb.put('flat',GEO.box,0xdce8f0,[x-1.1,y+1.2,z+Dp/2+0.03],[0.7,0.6,0.04]);
    mb.put('flat',GEO.box,0x8a6a4a,[x,y+0.08,z+Dp/2+0.45],[Wd,0.12,0.8]);
    W.solids.push({x,z,hx:Wd/2+0.1,hz:Dp/2+0.1,ry:0});NZ167.hut++;}catch(e){errNz169(e);}
}
/* 카약 걸이: 나무 틀 + 빨강·노랑 카약 두 척 + 노 (부딪혀요) */
function nzKayak167(mb,x,z){
  try{const y=heightAt(x,z),wood=0x7a5a3a;
    for(const sd of[-1,1])for(const sz of[-1,1])mb.put('flat',GEO.box,wood,[x+sd*1.2,y+0.6,z+sz*0.3],[0.12,1.2,0.12]);
    for(const hh of[0.5,1.05])mb.put('flat',GEO.box,wood,[x,y+hh,z],[2.6,0.08,0.7]);
    mb.put('flat',GEO.sph,0xd83a2a,[x,y+0.66,z],[1.6,0.16,0.3]);
    mb.put('flat',GEO.sph,0xf0c030,[x,y+1.21,z],[1.6,0.16,0.3]);
    mb.put('flat',GEO.box,0x2a2a2a,[x+0.2,y+0.3,z+0.42],[1.8,0.05,0.05],[0,0,0.3]);
    W.solids.push({x,z,hx:1.6,hz:0.45,ry:0});NZ167.kayak++;}catch(e){errNz169(e);}
}
/* 먼 풍경: 북쪽에 눈 덮인 남알프스(둥근 봉우리 줄) + 초록 언덕 */
function nzHorizon167(mb){
  try{const alps=[[-60,-172,34,54],[-24,-180,30,66],[10,-176,32,72],[46,-170,30,58],[80,-160,34,46],[-96,-150,36,40],[110,-140,36,36],[-130,-120,34,30]];
    for(const [px,pz,r,hh] of alps){
      mb.put('flat',new T.ConeGeometry(r,hh,11,1,true),0x6a7488,[px,hh/2-4,pz],[1,1,1],[0,R(0,3),0]);
      mb.put('flat',new T.ConeGeometry(r*0.42,hh*0.42,11,1,true),0xf2f6fb,[px,hh*0.79-4,pz],[1,1,1],[0,R(0,3),0]);NZ167.alps++;}
    for(let i=0;i<36;i++){const a=i/36*6.283+R(-0.05,0.05),r=R(128,172),px=Math.cos(a)*r,pz=Math.sin(a)*r;if(pz<-110&&Math.abs(px)<140)continue;
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.26,0.32),0.4,R(0.28,0.38)),[px,-3,pz],[R(26,40),R(7,13),R(22,34)],[0,R(0,3),0]);NZ167.horizon++;}
  }catch(e){errNz169(e);}
}
/* 작은 구역 */
ZONES19.newzealand=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-20}]},
  {n:'고사리 숲',d:'나무고사리가 우산처럼 하늘을 가린 축축한 숲. 밤이 되면 키위가 긴 부리로 땅을 콕콕 찌르고, 모어포크 부엉이가 "모어포크!" 하고 울어요',ox:150,oz:-130,river:{a:5,b:3,c:-24,f1:20,f2:8,ph:0.4,w:1.8},pond:{x:16,z:-6,r:9},camp:[40,44],air:[56,56],
    hills:[[-40,-30,16,1.4],[44,-24,14,1.0]],boost:{kiwi:3,kakapo:1.8,morepork:2.5,weta:2.5,tui:2.5,fantail:2.5,puriri:2,hamfrog:2,jewelgecko:2},rare:1.3,
    secrets:[[-52,-52,'키위 굴'],[60,-40,'카카포 둥지']],gates:[{to:0,x:60,z:72}]},
  {n:'남알프스 호숫가',d:'눈 덮인 산 아래 깊고 차가운 호수. 장난꾸러기 앵무새 케아가 바위 위에서 놀고, 파란 타카헤가 물가 풀을 뜯어요',ox:-150,oz:-100,river:{a:8,b:4,c:12,f1:20,f2:8,ph:1.0,w:3.0},pond:{x:-24,z:28,r:17},camp:[38,40],air:[56,56],
    hills:[[-40,-40,16,1.8],[40,-44,14,1.4]],boost:{kea:3,karearea:1.8,takahe:2.5,koura:3,nzadmiral:2,tuatara:2},rare:1.3,
    secrets:[[-56,-56,'케아 놀이터'],[58,-10,'타카헤 풀밭']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'nzranger',reg:'newzealand',hk:'camp',name:'아로하 누나',job:'숲 레인저',em:'🌿',lk:{skin:0xb88a62,shirt:0x3a6a3a,pants:0x4a4a3a,hair:0x1a1210,h:1.68,hat:'ranger'},
    when:(n,r)=>n||r?'in':'yard',where:'빨간 지붕 산장 · 낮엔 마당, 밤·비엔 텐트 안',
    hi:['키아 오라! 뉴질랜드 캠프에 온 걸 환영해. "키아 오라"는 마오리 말로 안녕이라는 뜻이야.','뉴질랜드엔 원래 땅에 사는 짐승이 거의 없었어. 그래서 날지 않는 새들이 많아.'],
    tip:['케아는 아주 똑똑한 앵무새야. 가방 지퍼도 열 수 있으니까 조심해!','투이는 목에 하얀 털뭉치가 달려 있어. 노래를 정말 잘해.','자이언트웨타는 세상에서 가장 무거운 곤충 중 하나야. 밤에 나무 위를 찾아봐.'],
    req:[{pool:['fantail','nzadmiral'],n:1,say:'부채꼬리딱새나 붉은제독나비를 보여 줄래? 숲 친구들이 잘 있는지 궁금해.',rw:{c:320,p:2}},{pool:['kea','takahe'],n:1,say:'케아나 타카헤를 데려와 줘. 산과 호숫가 친구들을 기록하고 싶어!',rw:{c:600,s:7,hint:1}}]},
  {id:'nzkiwi',reg:'newzealand',hk:'camp',name:'헤미 아저씨',job:'키위 박사',em:'🥝',lk:{skin:0xc89a72,shirt:0xe0a030,pants:0x2a3a4a,hair:0x2a1a10,h:1.8,hat:'cap'},
    when:(n,r)=>r?null:'yard',where:'카약 걸이 옆 · 비 안 오는 날, 밤에도 나와요',
    hi:['안녕! 나는 키위를 지키는 박사야. 키위는 밤에만 나와서 우리도 밤에 일해.','키위는 부리 끝에 콧구멍이 있어. 냄새로 땅속 벌레를 찾아.'],
    tip:['갈색키위는 밤에 숲 바닥을 찾아봐. 긴 부리로 땅을 콕콕 찌르고 있을 거야.','카카포는 세상에서 가장 무거운 앵무새야. 아주 드물어서 만나면 정말 행운이야.','투아타라는 공룡 시대부터 살아온 파충류야. 머리 위에 세 번째 눈 자국이 있어!'],
    req:[{pool:['morepork','weta'],n:1,say:'모어포크나 자이언트웨타를 보여 줄래? 밤 숲 친구들을 그리고 싶어.',rw:{c:340,p:2}},{pool:['kiwi','kakapo'],n:1,say:'갈색키위나 카카포를 만나면 꼭 데려와 줘. 건강한지 살펴보고 싶어!',rw:{c:660,s:7,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 숲 소리: 낮엔 숲 바람과 새소리, 바닷가 파도, 밤엔 부엉이와 개구리 */
T145.newzealand={d:[['forestwind',10,20],['cuckoo',20,40],['surf',18,36]],n:[['scops',12,24],['frogs',14,28]]};
if(window.__dbg)Object.assign(window.__dbg,{NZ167});
