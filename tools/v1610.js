/* ================= v1.61.0 새 지역: 스위스 알프스 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 이번에는 눈 덮인 봉우리와 꽃 풀밭이 있는 유럽 스위스 알프스예요.
   1) 열여섯 번째 지역 '스위스 알프스'. 북쪽과 서쪽에 높이 솟은 산(높은 곳은 바위와 눈), 산비탈 가문비나무 숲,
      꽃이 가득 핀 높은 풀밭, 맑은 빙하 호수와 시냇물. 눈 덮인 높은 곳에는 풀과 꽃이 자라지 않아요.
   2) 새 친구 15종(그림): 알프스아이벡스★4 · 샤무아★3 · 알프스마멋★2 · 붉은여우★3 · 알프스산토끼★2 · 유럽붉은다람쥐★1
      · 알프스도롱뇽★3(밤) · 아폴로모시나비★4 · 알프스초원메뚜기★1 · 로잘리아하늘소★4 · 유럽사슴벌레★3(밤) · 갈색송어★2
      · 유럽가재(돌) · 수염수리★5(새총) · 노랑부리까마귀★2. 잠수 친구 2종: 호수곤들매기★2 · 다뉴브연어★4.
   3) 캠프: 빨간 텐트 + 나무 산장(벽에 부딪혀요) + 우유통·알프호른 단(부딪혀요). 산장지기 '하이디 할머니', 산악 안내인 '루카 아저씨'.
   4) 작은 구역 2곳: '꽃 풀밭 고개'(마멋·아폴로·메뚜기·산토끼), '빙하 골짜기'(아이벡스·샤무아·수염수리·갈색송어).
   저장: 새 칸 없음(저장 v13 그대로). */
const AL161={forest:0,oak:0,chalet:0,milk:0,horizon:0,err:null};
function err161(e){if(!AL161.err){AL161.err=String(e&&e.stack||e).slice(0,1200);console.warn('v161',e);}}
const AL_HILLS=[[64,-8,16,2.4],[-16,36,12,1.4],[-60,-4,14,2.2],[28,64,12,1.2]];
Object.assign(FIELD_ART,{ibex:1.316,chamois:1.369,alpmarmot:1.932,redfox:1.889,mtnhare:1.261,eusquirrel:2.56,alpsal:0.358,alpapollo:1.566,alpgrass:0.476,rosalia:0.839,eustag:0.705,browntrout:0.368,noblecray:0.773,lammer:1.835,chough:1.476});
for(const id of['ibex','chamois','alpmarmot','redfox','mtnhare','eusquirrel'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'alps/flower_a':1.28,'alps/flower_b':1.085,'alps/key_main':1.778,'alps/plant_bush':1.034,'alps/plant_pond':1.407,'alps/plant_reeds':1.277,'alps/plant_scatter':1.407,'alps/rock':1.344,'alps/sky_day':3.0,'alps/sky_night':3.0,'alps/tex_dirt':1.0,'alps/tex_grass':1.0,'alps/tex_riverbed':1.0,'alps/tree_a':0.535,'alps/tree_b':0.461,'alps/tree_bank':1.074,'alps/tree_c':0.688,'alps/wind_a':2.306,'alps/wind_b':1.128,'alps/wind_c':1.506});
BUSH127.alps=[0x4a8a3a,0x5a9a42,0x6aa84a];
/* 그림 배치: 가장자리에 가문비나무·낙엽송 그림, 풀밭에 에델바이스·용담 꽃 */
AW.alps={trees:[['tree_a',.5],['tree_b',.3],['tree_c',.2]],th:[7,11],tin:5,bh:[4,6],reeds:[1.0,1.6],pond:[0.5,0.8],fl:[0.45,0.75],bush:[0.8,1.2],sc:[0.6,1.0],rock:[1.0,2.0],nf:70,nb:26,ns:70,nr:30,wz:[0.24,0.2,0.18]};

/* 알프스 나무: 로키 산맥처럼 뾰족한 가문비나무 숲(북쪽·서쪽 산비탈에 빽빽, 높은 곳 나무엔 눈 모자) + 길가 수액 참나무 10그루 */
function alTrees161(){
  const tr=W.trees;
  try{
    rkTrees143();AL161.forest=tr.filter(o=>o.kind==='spruce').length;
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<3||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6||heightAt(x,z)>4;
    for(let i=0;i<6000&&AL161.oak<10;i++){const x=R(-80,80),z=R(-30,80);if(bad(x,z)||pathDist(x,z)>14||!farFrom(x,z,tr,5))continue;addTree(x,z,'oak');AL161.oak++;}
  }catch(e){err161(e);}
}
/* 나무 산장: 하얀 돌 아랫단 + 통나무 벽 + 넓은 박공지붕 + 발코니 + 빨간 제라늄 꽃 상자 (부딪혀요) */
function alChalet161(mb,x,z){
  try{const y=heightAt(x,z),W2=2.5,D2=2.0,Hb=0.9,Hw=2.0,wood=0x7a4a26,dark=0x4a2a16,base=0xe8e4da,roof=0x5a3a22;
    mb.put('flat',GEO.box,base,[x,y+Hb/2,z],[W2*2,Hb,D2*2]);
    mb.put('flat',GEO.box,wood,[x,y+Hb+Hw/2,z-D2+0.08],[W2*2,Hw,0.16]);mb.put('flat',GEO.box,wood,[x-W2+0.08,y+Hb+Hw/2,z],[0.16,Hw,D2*2]);mb.put('flat',GEO.box,wood,[x+W2-0.08,y+Hb+Hw/2,z],[0.16,Hw,D2*2]);
    mb.put('flat',GEO.box,wood,[x-W2*0.6,y+Hb+Hw/2,z+D2-0.08],[W2*0.8,Hw,0.16]);mb.put('flat',GEO.box,wood,[x+W2*0.6,y+Hb+Hw/2,z+D2-0.08],[W2*0.8,Hw,0.16]);mb.put('flat',GEO.box,wood,[x,y+Hb+Hw-0.3,z+D2-0.08],[W2*0.4,0.6,0.16]);
    for(let k=0;k<6;k++)mb.put('flat',GEO.box,dark,[x,y+Hb+0.15+k*0.34,z+D2+0.01],[W2*2+0.04,0.04,0.04]);
    mb.put('flat',GEO.box,0x5a2a14,[x,y+Hb*0.5+0.6,z+D2+0.02],[0.9,1.6,0.06]);
    for(const dx of[-1,1]){mb.put('emit',GEO.box,0xfff0c0,[x+dx*W2*0.6,y+Hb+1.0,z+D2+0.02],[0.62,0.55,0.04]);
      mb.put('flat',GEO.box,0x2a6a2a,[x+dx*W2*0.6-dx*0.45,y+Hb+1.0,z+D2+0.04],[0.22,0.6,0.03]);
      mb.put('flat',GEO.box,dark,[x+dx*W2*0.6,y+Hb+0.66,z+D2+0.16],[0.8,0.16,0.22]);
      for(let k=0;k<4;k++)mb.put('flat',GEO.sph,k%2?0xe02a2a:0xf04a5a,[x+dx*W2*0.6-0.3+k*0.2,y+Hb+0.8,z+D2+0.18],[0.1,0.09,0.1]);}
    const ry=y+Hb+Hw,ov=0.6,pitch=0.6,half=W2+ov,rl=half/Math.cos(pitch);
    for(const sd of[-1,1])mb.put('flat',GEO.box,roof,[x+sd*half/2,ry+Math.tan(pitch)*half/2,z],[rl,0.14,D2*2+ov*2],[0,0,-sd*pitch]);
    mb.put('flat',GEO.box,base,[x,ry+0.5,z+D2-0.08],[W2*1.4,0.9,0.14]);
    mb.put('flat',GEO.box,wood,[x,ry-0.05,z+D2+0.6],[W2*1.6,0.1,1.0]);
    for(let k=0;k<9;k++)mb.put('flat',GEO.box,dark,[x-W2*0.78+k*W2*0.195,ry+0.3,z+D2+1.08],[0.06,0.6,0.06]);
    mb.put('flat',GEO.box,dark,[x,ry+0.6,z+D2+1.08],[W2*1.6,0.08,0.08]);
    for(let k=0;k<7;k++)mb.put('flat',GEO.sph,k%2?0xe02a2a:0xf06a2a,[x-W2*0.7+k*W2*0.23,ry+0.68,z+D2+1.08],[0.14,0.1,0.12]);
    mb.seg('flat',[x+W2-0.6,ry+0.4,z-D2+0.6],[x+W2-0.6,ry+1.6,z-D2+0.6],0.22,0xa8a29a);
    W.solids.push({x,z,hx:W2+0.3,hz:D2+0.3,ry:0});AL161.chalet++;}catch(e){err161(e);}
}
/* 우유통·알프호른 단: 나무 받침 위 은색 우유통 + 길쭉한 알프호른 + 소방울 (부딪혀요) */
function alMilk161(mb,x,z){
  try{const y=heightAt(x,z),wood=0x8a6a42;
    mb.put('flat',GEO.box,wood,[x,y+0.25,z],[2.4,0.12,1.4]);
    for(const [dx,dz] of[[-1,-0.55],[1,-0.55],[-1,0.55],[1,0.55]])mb.seg('flat',[x+dx*1.1,y-0.1,z+dz],[x+dx*1.1,y+0.25,z+dz],0.06,wood);
    for(let k=0;k<3;k++){const cx=x-0.7+k*0.55;mb.put('flat',new T.CylinderGeometry(0.2,0.24,0.62,12),0xc8ccd0,[cx,y+0.62,z-0.2],[1,1,1]);
      mb.put('flat',new T.CylinderGeometry(0.12,0.2,0.14,12),0xb0b4b8,[cx,y+1.0,z-0.2],[1,1,1]);}
    mb.seg('flat',[x+0.9,y+0.31,z+0.3],[x-1.9,y+0.31,z+0.9],0.05,0x9a6a3a);
    mb.put('flat',new T.CylinderGeometry(0.06,0.24,0.5,12),0x9a6a3a,[x+1.05,y+0.5,z+0.27],[1,1,1]);
    mb.seg('flat',[x-0.3,y+0.3,z+0.5],[x-0.3,y+1.4,z+0.5],0.04,wood);
    mb.put('flat',new T.CylinderGeometry(0.1,0.18,0.3,10),0xd8b040,[x-0.3,y+1.2,z+0.6],[1,1,1]);
    mb.put('flat',GEO.box,0xc83a2a,[x-0.3,y+1.4,z+0.55],[0.36,0.06,0.04]);
    W.solids.push({x,z,hx:1.3,hz:0.8,ry:0});AL161.milk++;}catch(e){err161(e);}
}
/* 먼 풍경: 북쪽과 서쪽엔 눈 덮인 뾰족한 봉우리, 다른 쪽엔 낮은 초록 산 */
function alHorizon161(mb){
  try{for(let i=0;i<52;i++){const a=i/52*6.283+R(-0.04,0.04),r=R(125,175),px=Math.cos(a)*r,pz=Math.sin(a)*r,big=pz<-30||px<-60;
      const hh=big?R(50,95):R(14,30),rr=big?R(20,34):R(26,44),ry=R(0,3);
      mb.put('flat',new T.ConeGeometry(1,1,6),new T.Color().setHSL(big?0.6:R(0.28,0.34),big?0.08:0.3,big?R(0.4,0.5):R(0.3,0.38)),[px,hh/2-4,pz],[rr,hh,rr*0.85],[0,ry,0]);
      if(big){const f=R(0.32,0.42);mb.put('flat',new T.ConeGeometry(1,1,6),0xf4f6fa,[px,hh*(1-f/2)-4+0.3,pz],[rr*f+0.4,hh*f,rr*0.85*f+0.4],[0,ry,0]);}
      AL161.horizon++;}
  }catch(e){err161(e);}
}
/* 작은 구역 */
ZONES19.alps=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-20}]},
  {n:'꽃 풀밭 고개',d:'에델바이스와 용담이 가득 핀 높은 풀밭 고개. 바위마다 마멋이 휘파람을 불고, 아폴로모시나비가 꽃 사이를 날아요',ox:160,oz:-120,river:{a:6,b:3,c:-26,f1:18,f2:7,ph:0.3,w:2.2},pond:{x:20,z:-6,r:11},camp:[40,44],air:[56,56],
    hills:[[-40,-30,14,1.6],[44,-20,12,1.2]],boost:{alpmarmot:3,alpapollo:3,alpgrass:2,mtnhare:2.5,chough:2,eusquirrel:1.6},rare:1.3,
    secrets:[[-52,-52,'에델바이스 언덕'],[60,-40,'마멋 휘파람 바위']],gates:[{to:0,x:60,z:72}]},
  {n:'빙하 골짜기',d:'빙하가 녹은 물이 흐르는 깊은 골짜기. 절벽 위엔 아이벡스와 샤무아, 하늘엔 수염수리가 날고 물속엔 갈색송어가 살아요',ox:-140,oz:-90,river:{a:8,b:4,c:10,f1:20,f2:8,ph:0.9,w:2.8},pond:{x:-26,z:30,r:14},camp:[38,40],air:[56,56],
    hills:[[-40,-40,16,2.2],[40,-44,14,1.8]],boost:{ibex:3,chamois:3,lammer:2.5,browntrout:2.5,alpsal:2,noblecray:2},rare:1.3,
    secrets:[[-56,-56,'빙하 동굴 입구'],[58,-10,'아이벡스 절벽']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'alhut',reg:'alps',hk:'camp',name:'하이디 할머니',job:'산장지기',em:'🧀',lk:{skin:0xf0d0b0,shirt:0xc83a3a,pants:0x2a3a5a,hair:0xe8e0d0,h:1.6,hat:'scarf'},
    when:(n,r)=>n||r?'in':'yard',where:'나무 산장 · 낮엔 마당, 밤·비엔 산장 안',
    hi:['그뤼에치! 알프스 산장에 온 걸 환영해. 따뜻한 우유 한 잔 줄까?','여름이면 소들을 데리고 이 높은 풀밭까지 올라온단다.'],
    tip:['마멋은 위험하면 "삐익!" 휘파람을 불어. 소리가 들리면 근처 바위를 살펴봐.','아폴로모시나비는 꽃밭에서 천천히 날아. 빨간 동그라미 무늬를 찾아봐!','밤에 참나무 수액을 살펴보면 유럽사슴벌레가 있을지도 몰라.'],
    req:[{pool:['alpmarmot','eusquirrel'],n:1,say:'마멋이나 다람쥐가 산장 둘레를 돌아다닌단다. 한 마리 보여 주련?',rw:{c:300,p:2}},{pool:['alpapollo','rosalia'],n:1,say:'아폴로모시나비나 로잘리아하늘소를 만나면 꼭 보여 다오. 아주 귀한 친구들이야.',rw:{c:560,s:7,hint:1}}]},
  {id:'alguide',reg:'alps',hk:'camp',name:'루카 아저씨',job:'산악 안내인',em:'🧗',lk:{skin:0xe0b890,shirt:0x2a6a4a,pants:0x4a3a2a,hair:0x6a4a2a,h:1.76,hat:'beanie'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'우유통 단 옆 · 날씨 좋은 날',
    hi:['안녕! 나는 이 산을 안내하는 산악 안내인이야. 저 하얀 봉우리는 여름에도 눈이 안 녹아.','산에서는 날씨가 금방 바뀌니까 하늘을 자주 봐야 해.'],
    tip:['아이벡스는 바위 위를 좋아해. 뿔이 뒤로 크게 휘어 있으면 아이벡스야.','수염수리는 하늘 높이 날아서 새총으로만 잡을 수 있어.','돌을 들추면 유럽가재가 숨어 있을 거야. 집게발 아래가 빨개!'],
    req:[{pool:['noblecray','alpgrass'],n:1,say:'시냇물이 얼마나 깨끗한지 궁금해. 유럽가재나 초원메뚜기를 보여 줄래?',rw:{c:300,p:2}},{pool:['ibex','lammer'],n:1,say:'알프스아이벡스나 수염수리를 만나면 데려와 줘. 산의 왕들이야!',rw:{c:520,s:6,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 산 소리: 낮엔 바람과 뻐꾸기·새소리, 밤엔 부엉이와 개구리 */
T145.alps={d:[['forestwind',10,20],['cuckoo',20,40],['dove',26,48]],n:[['scops',14,28],['frogs',12,24]]};
if(window.__dbg)Object.assign(window.__dbg,{AL161});
