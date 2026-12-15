/* ================= v1.73.0 새 지역: 코모도 섬 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 이번에는 세상에서 가장 큰 도마뱀이 사는 인도네시아의 섬이에요.
   1) 스물세 번째 지역 '코모도 섬'. 금빛 풀 언덕, 론타르 야자, 바닷가 맹그로브, 분홍빛 모래 해변, 바다 건너 작은 섬들.
   2) 새 친구 12종(그림): 코모도왕도마뱀★5 · 흰배바다수리★5 · 기라파톱사슴벌레★4 · 티모르비단뱀★4 · 우아한팔색조★4
      · 티모르사슴★3 · 날도마뱀★3 · 큰박쥐★3 · 게잡이원숭이★2 · 흰목물총새★2 · 주황흰나비★2 · 자주육지소라게(돌).
      잠수 친구 2종: 흰동가리★2 · 혹등놀래기★3.
   3) 캠프: 청록 텐트 + 기둥 위 레인저 초소(부딪혀요) + 나무 고깃배(부딪혀요). 레인저 '푸트리 누나', 어부 '와유 아저씨'.
   4) 작은 구역 2곳: '금빛 풀 언덕'(코모도왕도마뱀·티모르사슴·날도마뱀·팔색조), '맹그로브 바닷가'(물총새·원숭이·소라게·바다수리).
   5) 그림: 배경 그림은 다른 지역 그림을 그대로 써서(같은 그림 한 장으로 합침) 앱 크기를 거의 늘리지 않아요.
   저장: 새 칸 없음(저장 v13 그대로). */
const KM173={trees:0,palm:0,oak:0,station:0,boat:0,isles:0,horizon:0,err:null};
function errKm173(e){if(!KM173.err){KM173.err=String(e&&e.stack||e).slice(0,1200);console.warn('v173',e);}}
const KM_HILLS=[[-58,-58,26,2.6],[52,-60,22,2.0],[-72,36,18,1.2],[10,-84,26,2.4],[64,24,16,1.0]];
Object.assign(FIELD_ART,{komodo:0.287,timordeer:1.369,macaque:2.813,timorpython:0.191,flyingfox:2.048,seaeagle:1.835,collaredkf:1.528,draco:0.346,elegantpitta:1.528,appias:1.566,giraffastag:0.705,landhermit:0.293});
for(const id of['timordeer','macaque'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'komodo/flower_a':0.801,'komodo/flower_b':1.106,'komodo/key_main':1.778,'komodo/plant_bush':1.446,'komodo/plant_pond':1.438,'komodo/plant_reeds':1.053,'komodo/plant_scatter':1.293,'komodo/rock':1.344,'komodo/sky_day':3.0,'komodo/sky_night':2.249,'komodo/tex_dirt':1.0,'komodo/tex_grass':1.0,'komodo/tex_riverbed':1.0,'komodo/tree_a':0.871,'komodo/tree_b':1.219,'komodo/tree_bank':1.466,'komodo/tree_c':1.5,'komodo/wind_a':0.824,'komodo/wind_b':1.067,'komodo/wind_c':0.906});
BUSH127.komodo=[0x7a7a3a,0x8a8a42,0x6a6a32];
/* 그림 배치: 드문드문 선 열매 나무와 마른 나무, 물가엔 론타르 야자와 맹그로브. 풀밭엔 마른 풀포기 */
AW.komodo={trees:[['tree_b',.45],['tree_c',.35],['tree_a',.2]],th:[5,8.5],tin:5,bh:[3,5],reeds:[1.0,1.5],pond:[0.6,0.9],fl:[0.4,0.7],bush:[0.8,1.3],sc:[0.8,1.2],rock:[1.0,2.6],nf:34,nb:40,ns:150,nr:44,wz:[0.34,0.26,0.2]};

/* 코모도 섬 나무: 북쪽 언덕은 드문드문, 물가와 남쪽은 야자 + 길가 수액 나무 10그루 */
function kmTrees173(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    for(let i=0;i<8000&&KM173.trees<56;i++){const x=R(-86,86),z=R(-88,86);if(bad(x,z)||!farFrom(x,z,tr,9))continue;addTree(x,z,'n');KM173.trees++;}
    for(let i=0;i<6000&&KM173.palm<24;i++){const x=R(-86,86),z=R(-88,86),w=nearWater(x,z);if(isWater(x,z)||w<2.4||w>9||pathDist(x,z)<2.6||!farFrom(x,z,tr,5))continue;
      if(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)continue;addTree(x,z,'n');KM173.palm++;}
    const cand=tr.filter(t=>!t.sap&&pathDist(t.x,t.z)>3).sort((p,q)=>pathDist(p.x,p.z)-pathDist(q.x,q.z)).slice(0,10);
    for(const o of cand){if(o.sap)continue;o.kind='oak';o.sap=true;o.s=1.5;o.H=3.2;o.rb=0.42;o.rt=0.3;KM173.oak++;}
  }catch(e){errKm173(e);}
}
/* 레인저 초소: 기둥 위 나무집 + 초가 지붕 + 계단 (부딪혀요) */
function kmStation173(mb,x,z){
  try{const y=heightAt(x,z),wood=0x8a6a42,wall=0xc8a872,roof=0x9a7a3a,Wd=3.9,Dp=3.1,L=1.0,H=1.9;
    for(const sx of[-1,1])for(const sz of[-1,1])mb.put('flat',GEO.box,wood,[x+sx*(Wd/2-0.2),y+L/2,z+sz*(Dp/2-0.2)],[0.22,L,0.22]);
    mb.put('flat',GEO.box,wood,[x,y+L+0.05,z],[Wd+0.3,0.12,Dp+0.3]);
    mb.put('flat',GEO.box,wall,[x,y+L+H/2,z],[Wd,H,Dp]);
    for(const sd of[-1,1])mb.put('flat',GEO.box,roof,[x+sd*Wd*0.27,y+L+H+0.42,z],[Wd*0.62,0.14,Dp+0.6],[0,0,sd*-0.5]);
    mb.put('flat',GEO.box,0x5a3a1a,[x,y+L+0.85,z+Dp/2+0.03],[0.9,1.6,0.05]);
    mb.put('flat',GEO.box,0x3a2a1a,[x-1.2,y+L+1.2,z+Dp/2+0.03],[0.7,0.6,0.04]);
    for(let k=0;k<4;k++)mb.put('flat',GEO.box,wood,[x,y+0.12+k*0.25,z+Dp/2+0.5+(3-k)*0.25],[0.9,0.06,0.28]);
    W.solids.push({x,z,hx:Wd/2+0.1,hz:Dp/2+0.1,ry:0});KM173.station++;}catch(e){errKm173(e);}
}
/* 나무 고깃배: 뭍에 올려 둔 하얀·파란 배 + 양쪽 대나무 날개 (부딪혀요) */
function kmBoat173(mb,x,z){
  try{const y=heightAt(x,z);
    mb.put('flat',GEO.sph,0xf2f2ea,[x,y+0.3,z],[1.7,0.32,0.42]);
    mb.put('flat',GEO.box,0x2a6ab8,[x,y+0.42,z],[3.0,0.08,0.7]);
    for(const sd of[-1,1]){mb.put('flat',GEO.box,0xc8b070,[x,y+0.5,z+sd*0.9],[0.08,0.06,1.2]);mb.put('flat',GEO.box,0xc8b070,[x,y+0.3,z+sd*1.4],[2.4,0.1,0.1]);}
    mb.put('flat',GEO.box,0x7a5a3a,[x+0.4,y+1.1,z],[0.08,1.5,0.08]);
    W.solids.push({x,z,hx:1.75,hz:0.55,ry:0});KM173.boat++;}catch(e){errKm173(e);}
}
/* 먼 풍경: 바다 건너 금빛·초록 섬들 */
function kmHorizon173(mb){
  try{for(let i=0;i<10;i++){const a=i/10*6.283+R(-0.15,0.15),r=R(150,180),px=Math.cos(a)*r,pz=Math.sin(a)*r;
      mb.put('flat',new T.ConeGeometry(R(22,36),R(26,46),12,1,true),new T.Color().setHSL(R(0.12,0.2),0.35,R(0.36,0.46)),[px,6,pz],[1,1,1],[0,R(0,3),0]);KM173.isles++;}
    for(let i=0;i<30;i++){const a=i/30*6.283+R(-0.05,0.05),r=R(128,170),px=Math.cos(a)*r,pz=Math.sin(a)*r;
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.13,0.22),0.4,R(0.34,0.44)),[px,-3,pz],[R(24,38),R(6,11),R(20,32)],[0,R(0,3),0]);KM173.horizon++;}
  }catch(e){errKm173(e);}
}
/* 작은 구역 */
ZONES19.komodo=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-20}]},
  {n:'금빛 풀 언덕',d:'마른 풀이 바람에 사각사각 흔들리는 언덕. 코모도왕도마뱀이 햇볕을 쬐고, 티모르사슴 무리가 풀을 뜯어요',ox:150,oz:-130,river:{a:5,b:3,c:-24,f1:20,f2:8,ph:0.4,w:1.6},pond:{x:16,z:-6,r:8},camp:[40,44],air:[56,56],
    hills:[[-40,-30,18,1.6],[44,-24,14,1.1]],boost:{komodo:2.5,timordeer:2.5,draco:2.5,elegantpitta:2,timorpython:2,giraffastag:2,appias:2},rare:1.3,
    secrets:[[-52,-52,'코모도 굴'],[60,-40,'사슴 물웅덩이']],gates:[{to:0,x:60,z:72}]},
  {n:'맹그로브 바닷가',d:'바닷물에 뿌리를 내린 맹그로브 숲과 분홍 모래 해변. 물총새가 게를 노리고, 원숭이가 갯바위를 돌아다녀요',ox:-150,oz:-100,river:{a:8,b:4,c:12,f1:20,f2:8,ph:1.0,w:3.0},pond:{x:-24,z:28,r:17},camp:[38,40],air:[56,56],
    hills:[[-40,-40,14,1.2],[40,-44,14,1.0]],boost:{collaredkf:3,macaque:2.5,landhermit:3,seaeagle:1.8,flyingfox:2},rare:1.3,
    secrets:[[-56,-56,'분홍 해변'],[58,-10,'박쥐 나무']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'kmranger',reg:'komodo',hk:'camp',name:'푸트리 누나',job:'코모도 레인저',em:'🦎',lk:{skin:0xa87a52,shirt:0x6a7a3a,pants:0x3a3a2a,hair:0x1a1210,h:1.62,hat:'ranger'},
    when:(n,r)=>n||r?'in':'yard',where:'레인저 초소 · 낮엔 마당, 밤·비엔 텐트 안',
    hi:['슬라맛 다탕! 코모도 섬에 온 걸 환영해. 인도네시아 말로 "어서 와"라는 뜻이야.','나는 코모도왕도마뱀을 지키는 레인저야. 끝이 갈라진 긴 막대기를 늘 들고 다녀.'],
    tip:['코모도왕도마뱀은 아주 빠르고 힘이 세. 꼭 조금 떨어져서 그물을 던져야 해.','날도마뱀은 나무 줄기에 붙어 있다가 옆구리 날개막을 펴고 날아가. 줄기를 잘 봐.','흰목물총새는 바닷가 바위에 앉아 있다가 물로 쏙 들어가.'],
    req:[{pool:['appias','macaque'],n:1,say:'주황흰나비나 게잡이원숭이를 보여 줄래? 섬 친구들이 잘 지내는지 궁금해.',rw:{c:320,p:2}},{pool:['timordeer','draco'],n:1,say:'티모르사슴이나 날도마뱀을 데려와 줘. 언덕 친구들을 기록하고 싶어!',rw:{c:600,s:7,hint:1}}]},
  {id:'kmfisher',reg:'komodo',hk:'camp',name:'와유 아저씨',job:'섬 어부',em:'🚣',lk:{skin:0x9a6a42,shirt:0xe8e0c8,pants:0x2a4a6a,hair:0x1a1210,h:1.74,hat:'cap'},
    when:(n,r)=>r?null:'yard',where:'나무 고깃배 옆 · 비 안 오는 날, 밤에도 나와요',
    hi:['안녕! 나는 이 섬에서 물고기를 잡아. 바다가 맑아서 산호랑 물고기가 다 보여.','밤에는 커다란 큰박쥐들이 과일나무로 날아가. 날개가 내 팔보다 길어!'],
    tip:['잠수하면 말미잘 사이에서 흰동가리를 찾을 수 있어. 주황 몸에 하얀 띠가 있어.','혹등놀래기는 사람보다 커질 수 있는 물고기야. 깊은 곳에서 천천히 헤엄쳐.','기라파톱사슴벌레는 밤에 수액 나오는 나무에 와. 턱이 정말 길어!'],
    req:[{pool:['collaredkf','flyingfox'],n:1,say:'흰목물총새나 큰박쥐를 보여 줄래? 바닷가 친구들을 그리고 싶어.',rw:{c:340,p:2}},{pool:['komodo','giraffastag'],n:1,say:'코모도왕도마뱀이나 기라파톱사슴벌레를 만나면 꼭 데려와 줘. 정말 보고 싶어!',rw:{c:660,s:7,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 섬 소리: 낮엔 파도와 풀벌레, 새소리, 밤엔 개구리와 부엉이 */
T145.komodo={d:[['surf',10,20],['cuckoo',22,44],['forestwind',18,36]],n:[['frogs',12,24],['scops',16,30]]};
if(window.__dbg)Object.assign(window.__dbg,{KM173});
