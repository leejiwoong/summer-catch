/* ================= v1.64.0 새 지역: 콩고 열대우림 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 이번에는 아프리카 한가운데, 큰 강이 흐르는 어둡고 축축한 숲이에요.
   1) 열아홉 번째 지역 '콩고 열대우림'. 낮고 넓은 땅, 판뿌리가 큰 열대 나무와 야자, 붉은 흙길, 넓게 흐르는 강.
   2) 새 친구 15종(그림): 오카피★5 · 둥근귀코끼리★4 · 봉고★3 · 붉은강돼지★2 · 흰목도리콜로부스★3 · 난쟁이악어★3
      · 골리앗개구리★4 · 가봉북살무사★4 · 아프리카큰제비나비★3 · 아프리카꽃무지★2 · 콩고테트라★1 · 콩고민물게(돌)
      · 회색앵무★4 · 큰파란투라코★3 · 콩고공작★5. 잠수 친구 2종: 비셔★2 · 코끼리주둥이고기★3.
   3) 캠프: 초록 텐트 + 풀 지붕 연구 오두막(부딪혀요) + 통나무 카누 받침대(부딪혀요). 숲 레인저 '음부타 아저씨', 앵무새 박사 '아마니 누나'.
   4) 작은 구역 2곳: '오카피 숲길'(오카피·봉고·콜로부스·회색앵무), '콩고강 모래톱'(난쟁이악어·골리앗개구리·테트라·게).
   저장: 새 칸 없음(저장 v13 그대로). */
const CG164={forest:0,oak:0,hut:0,canoe:0,horizon:0,err:null};
function err164(e){if(!CG164.err){CG164.err=String(e&&e.stack||e).slice(0,1200);console.warn('v164',e);}}
const CG_HILLS=[[-64,-54,22,1.6],[62,-46,18,1.2],[-72,40,16,1.0],[16,-80,20,1.4]];
Object.assign(FIELD_ART,{okapi:1.407,forestele:1.652,bongo:1.369,redhog:1.932,colobus:2.813,dwarfcroc:5.505,goliathfrog:0.702,gaboonviper:0.181,afroswallow:1.566,afrochafer:0.785,congotetra:0.421,congocrab:1.484,greyparrot:1.471,turaco:1.471,congopeafowl:1.476});
for(const id of['okapi','forestele','bongo','redhog','colobus','dwarfcroc'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'congo/flower_a':0.801,'congo/flower_b':1.208,'congo/key_main':1.778,'congo/plant_bush':1.228,'congo/plant_pond':1.515,'congo/plant_reeds':1.191,'congo/plant_scatter':1.373,'congo/rock':1.237,'congo/sky_day':3.0,'congo/sky_night':2.0,'congo/tex_dirt':1.0,'congo/tex_grass':1.0,'congo/tex_riverbed':1.0,'congo/tree_a':1.094,'congo/tree_b':0.871,'congo/tree_bank':1.466,'congo/tree_c':1.094,'congo/wind_a':0.918,'congo/wind_b':1.333,'congo/wind_c':1.153});
BUSH127.congo=[0x2a5a2a,0x3a6a30,0x4a7a3a];
/* 그림 배치: 가장자리에 판뿌리 큰 나무·야자·무화과 그림, 물가엔 덩굴 나무, 풀밭엔 붉은 꽃과 고사리 */
AW.congo={trees:[['tree_a',.4],['tree_b',.3],['tree_c',.3]],th:[8,12],tin:5,bh:[4,6],reeds:[1.0,1.6],pond:[0.5,0.8],fl:[0.45,0.75],bush:[0.9,1.3],sc:[0.6,1.0],rock:[1.0,2.0],nf:50,nb:44,ns:90,nr:24,wz:[0.24,0.2,0.18]};

/* 콩고 나무: 숲이 아주 빽빽하고, 들판에도 나무가 많아요 + 길가 수액 참나무 10그루 */
function cgTrees164(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    for(let i=0;i<9000&&CG164.forest<95;i++){const x=R(-86,86),z=R(-88,-16);if(bad(x,z)||!farFrom(x,z,tr,4))continue;addTree(x,z,'n');CG164.forest++;}
    for(let i=0;i<5000&&CG164.forest<145;i++){const x=R(-86,86),z=R(-16,86);if(bad(x,z)||!farFrom(x,z,tr,6))continue;addTree(x,z,'n');CG164.forest++;}
    const cand=tr.filter(t=>!t.sap&&pathDist(t.x,t.z)>3).sort((p,q)=>pathDist(p.x,p.z)-pathDist(q.x,q.z)).slice(0,10);
    for(const o of cand){if(o.sap)continue;o.kind='oak';o.sap=true;o.s=1.5;o.H=3.2;o.rb=0.42;o.rt=0.3;CG164.oak++;}
  }catch(e){err164(e);}
}
/* 풀 지붕 연구 오두막: 둥근 흙벽 + 원뿔 풀 지붕 + 문 + 작은 창 (부딪혀요) */
function cgHut164(mb,x,z){
  try{const y=heightAt(x,z),wall=0xa86a42,thatch=0xb8984e,r=1.7;
    mb.put('flat',new T.CylinderGeometry(r,r*1.05,2.0,14),wall,[x,y+0.9,z],[1,1,1]);
    mb.put('flat',new T.ConeGeometry(r*1.45,1.7,14),thatch,[x,y+2.7,z],[1,1,1]);
    mb.put('flat',GEO.box,0x4a2a18,[x,y+0.75,z+r+0.02],[0.8,1.4,0.06]);
    for(const sd of[-1,1])mb.put('flat',GEO.box,0x2a1a10,[x+sd*(r+0.02),y+1.3,z],[0.06,0.4,0.5]);
    mb.put('flat',GEO.box,0x2a6a8a,[x,y+2.0,z+r+0.05],[0.9,0.22,0.04]);
    W.solids.push({x,z,hx:r+0.15,hz:r+0.15,ry:0});CG164.hut++;}catch(e){err164(e);}
}
/* 통나무 카누 받침대: 나무 받침 두 개 위에 통나무 배 + 노 두 개 (부딪혀요) */
function cgCanoe164(mb,x,z){
  try{const y=heightAt(x,z),wood=0x6a4426,dark=0x3a2416;
    for(const sd of[-1,1]){mb.put('flat',GEO.box,dark,[x+sd*1.2,y+0.3,z],[0.12,0.6,1.0]);mb.put('flat',GEO.box,dark,[x+sd*1.2,y+0.62,z],[0.16,0.08,1.1]);}
    mb.put('flat',GEO.sph,wood,[x,y+0.9,z],[2.4,0.35,0.5]);
    mb.put('flat',GEO.sph,0x2a1a10,[x,y+1.05,z],[2.1,0.18,0.38]);
    for(const sd of[-1,1]){mb.seg('flat',[x+sd*0.4,y+0.05,z+0.9],[x+sd*0.9,y+1.6,z+0.75],0.04,wood);mb.put('flat',GEO.box,wood,[x+sd*0.92,y+1.7,z+0.74],[0.16,0.4,0.04],[0,0,sd*0.3]);}
    W.solids.push({x,z,hx:1.5,hz:0.7,ry:0});CG164.canoe++;}catch(e){err164(e);}
}
/* 먼 풍경: 끝없이 이어지는 짙은 초록 숲 언덕과 낮게 깔린 물안개 */
function cgHorizon164(mb){
  try{for(let i=0;i<52;i++){const a=i/52*6.283+R(-0.04,0.04),r=R(125,175),px=Math.cos(a)*r,pz=Math.sin(a)*r;
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.27,0.33),0.32,R(0.2,0.27)),[px,-3,pz],[R(30,46),R(9,18),R(26,40)],[0,R(0,3),0]);
      CG164.horizon++;}
    for(let i=0;i<16;i++){const a=i/16*6.283+R(-0.1,0.1),r=R(110,140);
      mb.put('flat',GEO.sph,0xe4ece6,[Math.cos(a)*r,R(5,9),Math.sin(a)*r],[R(20,32),R(1.5,2.5),R(10,16)],[0,a,0]);}
  }catch(e){err164(e);}
}
/* 작은 구역 */
ZONES19.congo=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-20}]},
  {n:'오카피 숲길',d:'키 큰 나무 아래 어둑한 숲길. 오카피가 조용히 잎을 뜯고, 나무 위에선 콜로부스원숭이와 회색앵무가 쉬어요',ox:160,oz:-120,river:{a:6,b:3,c:-26,f1:18,f2:7,ph:0.3,w:2.2},pond:{x:20,z:-6,r:10},camp:[40,44],air:[56,56],
    hills:[[-40,-30,14,1.2],[44,-20,12,0.9]],boost:{okapi:3,bongo:2.5,colobus:2.5,greyparrot:2,turaco:2,congopeafowl:2,afroswallow:1.6},rare:1.3,
    secrets:[[-52,-52,'오카피 발자국'],[60,-40,'앵무새 모이 나무']],gates:[{to:0,x:60,z:72}]},
  {n:'콩고강 모래톱',d:'넓은 강가의 모래톱. 난쟁이악어가 햇볕을 쬐고, 얕은 물에는 반짝이는 콩고테트라 떼와 커다란 골리앗개구리가 살아요',ox:-140,oz:-90,river:{a:8,b:4,c:10,f1:20,f2:8,ph:0.9,w:3.4},pond:{x:-26,z:30,r:15},camp:[38,40],air:[56,56],
    hills:[[-40,-40,14,1.2],[40,-44,12,1.0]],boost:{dwarfcroc:2.5,goliathfrog:3,congotetra:2.5,congocrab:2.5,forestele:2,redhog:1.8},rare:1.3,
    secrets:[[-56,-56,'코끼리 물 마시는 곳'],[58,-10,'악어 알 둔덕']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'cgranger',reg:'congo',hk:'camp',name:'음부타 아저씨',job:'숲 레인저',em:'🦒',lk:{skin:0x5a3a22,shirt:0x4a6a3a,pants:0x3a3a2a,hair:0x141010,h:1.78,hat:'ranger'},
    when:(n,r)=>n||r?'in':'yard',where:'연구 오두막 · 낮엔 마당, 밤·비엔 텐트 안',
    hi:['잠보! 콩고 열대우림 캠프에 온 걸 환영해. 이 숲은 세상에서 두 번째로 큰 열대우림이야.','오카피는 숲의 유령이라고 불려. 아주 조용하고 숨기를 잘하거든.'],
    tip:['오카피는 다리에만 줄무늬가 있어. 어두운 숲에서 그 줄무늬를 찾아봐!','가봉북살무사는 낙엽이랑 똑같은 무늬라 밟을 뻔해. 땅을 잘 보고 걸어.','둥근귀코끼리는 숲길을 만들어 줘. 코끼리 길을 따라가면 다른 동물도 만나.'],
    req:[{pool:['redhog','bongo'],n:1,say:'붉은강돼지나 봉고가 숲에 잘 있는지 궁금해. 한 마리 보여 줄래?',rw:{c:320,p:2}},{pool:['okapi','forestele'],n:1,say:'오카피나 둥근귀코끼리를 만나면 꼭 데려와 줘. 숲을 지키는 데 중요한 기록이야!',rw:{c:620,s:7,hint:1}}]},
  {id:'cgparrot',reg:'congo',hk:'camp',name:'아마니 누나',job:'앵무새 박사',em:'🦜',lk:{skin:0x6a4428,shirt:0xe0a030,pants:0x2a4a6a,hair:0x141010,h:1.64,hat:'bun'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'통나무 카누 옆 · 날씨 좋은 낮',
    hi:['안녕! 나는 회색앵무를 연구해. 회색앵무는 사람 말을 아주 잘 따라 해.','강가에 가면 콩고테트라가 무지개처럼 반짝여.'],
    tip:['회색앵무는 빨간 꼬리가 표시야. 나무 꼭대기를 올려다봐!','골리앗개구리는 세상에서 제일 큰 개구리야. 강가 바위 근처에 있어.','콩고공작은 아주 드물어. 숲 바닥을 조용히 걸어 다녀.'],
    req:[{pool:['turaco','afroswallow'],n:1,say:'큰파란투라코나 아프리카큰제비나비를 보여 줄래? 날개 색을 그리고 싶어.',rw:{c:320,p:2}},{pool:['greyparrot','congopeafowl'],n:1,say:'회색앵무나 콩고공작을 만나면 데려와 줘. 정말 보기 어려운 새들이야!',rw:{c:600,s:7,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 숲 소리: 낮엔 열대 숲 바람과 매미·꿩 소리, 밤엔 개구리 합창과 소쩍새 */
T145.congo={d:[['tropic',8,18],['cicada',14,28],['pheasant',24,44]],n:[['frogs',6,12],['scops',18,32]]};
if(window.__dbg)Object.assign(window.__dbg,{CG164});
