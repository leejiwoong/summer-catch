/* ================= v1.65.0 새 지역: 하와이 화산섬 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 이번에는 태평양 한가운데, 불을 뿜는 화산이 보이는 따뜻한 섬이에요.
   1) 스무 번째 지역 '하와이 화산섬'. 저 멀리 연기 나는 큰 화산, 까만 용암 바위와 검은 모래, 야자수와 빨간 오히아 꽃나무.
   2) 새 친구 15종(그림): 하와이매★5 · 푸른바다거북 호누★5 · 이이위★4 · 하와이쇠부엉이★4 · 하와이회색박쥐★4 · 나무달팽이 카후리★4
      · 스마일거미★4 · 하와이장다리물떼새★3 · 카메하메하나비★3 · 잭슨카멜레온★3 · 하와이왕잠자리★3 · 오오푸 망둑어★3
      · 황금가루낮도마뱀붙이★2 · 코아노린재★2 · 유령게(돌). 잠수 친구 2종: 옐로탱★1 · 후무후무★3.
   3) 캠프: 노란 텐트 + 풀 지붕 하레 오두막(부딪혀요) + 서핑보드 거치대(부딪혀요). 국립공원 레인저 '카이 아저씨', 바다거북 박사 '레일라니 누나'.
   4) 작은 구역 2곳: '오히아 숲길'(이이위·부엉이·하와이매·카후리), '검은 모래 해변'(호누·유령게·장다리물떼새·오오푸).
   저장: 새 칸 없음(저장 v13 그대로). */
const HW165={forest:0,oak:0,hale:0,rack:0,horizon:0,volcano:0,err:null};
function err165(e){if(!HW165.err){HW165.err=String(e&&e.stack||e).slice(0,1200);console.warn('v165',e);}}
const HW_HILLS=[[-62,-56,24,2.0],[60,-50,18,1.4],[-70,38,14,0.9],[20,-82,22,1.8]];
Object.assign(FIELD_ART,{hawaiistilt:1.538,kahuli:0.293,pueo:1.889,iiwi:1.493,hawaiihawk:1.835,hoarybat:2.048,kamehameha:1.566,happyface:0.923,jchameleon:0.309,daygecko:0.406,koabug:0.785,ghostcrab:1.484,pinao:1.434,oopu:0.215,honu:0.64});
Object.assign(ART_ASP,{'hawaii/flower_a':0.953,'hawaii/flower_b':1.106,'hawaii/key_main':1.778,'hawaii/plant_bush':1.228,'hawaii/plant_pond':1.373,'hawaii/plant_reeds':1.277,'hawaii/plant_scatter':1.407,'hawaii/rock':1.344,'hawaii/sky_day':3.0,'hawaii/sky_night':3.0,'hawaii/tex_dirt':1.0,'hawaii/tex_grass':1.0,'hawaii/tex_riverbed':1.0,'hawaii/tree_a':0.871,'hawaii/tree_b':1.074,'hawaii/tree_bank':1.466,'hawaii/tree_c':1.5,'hawaii/wind_a':2.306,'hawaii/wind_b':1.506,'hawaii/wind_c':0.812});
BUSH127.hawaii=[0x3a7a2a,0x4a8a34,0x2a6a2a];
/* 그림 배치: 가장자리에 야자·빨간 오히아 꽃나무·몽키포드 나무, 물가엔 반얀나무, 풀밭엔 히비스커스와 고사리 */
AW.hawaii={trees:[['tree_a',.4],['tree_b',.35],['tree_c',.25]],th:[7,11],tin:5,bh:[4,6],reeds:[1.0,1.5],pond:[0.5,0.8],fl:[0.5,0.8],bush:[0.9,1.3],sc:[0.6,1.0],rock:[1.2,2.4],nf:56,nb:36,ns:80,nr:34,wz:[0.3,0.22,0.16]};

/* 하와이 나무: 북쪽 비탈엔 숲, 남쪽 바닷가 쪽은 드문드문 + 길가 수액 나무 10그루 */
function hwTrees165(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    for(let i=0;i<9000&&HW165.forest<70;i++){const x=R(-86,86),z=R(-88,-16);if(bad(x,z)||!farFrom(x,z,tr,4.5))continue;addTree(x,z,'n');HW165.forest++;}
    for(let i=0;i<5000&&HW165.forest<105;i++){const x=R(-86,86),z=R(-16,86);if(bad(x,z)||!farFrom(x,z,tr,7))continue;addTree(x,z,'n');HW165.forest++;}
    const cand=tr.filter(t=>!t.sap&&pathDist(t.x,t.z)>3).sort((p,q)=>pathDist(p.x,p.z)-pathDist(q.x,q.z)).slice(0,10);
    for(const o of cand){if(o.sap)continue;o.kind='oak';o.sap=true;o.s=1.5;o.H=3.2;o.rb=0.42;o.rt=0.3;HW165.oak++;}
  }catch(e){err165(e);}
}
/* 풀 지붕 하레 오두막: 바닥까지 내려오는 세모 풀 지붕 + 앞쪽 나무 벽과 문 (부딪혀요) */
function hwHale165(mb,x,z){
  try{const y=heightAt(x,z),thatch=0xc8a85a,wood=0x7a5232,L=3.4,hw=1.6,H=2.8,ang=Math.atan2(H,hw),sl=Math.hypot(H,hw);
    for(const sd of[-1,1])mb.put('flat',GEO.box,thatch,[x+sd*hw/2,y+H/2,z],[0.18,sl,L],[0,0,sd*(Math.PI/2-ang)]);
    mb.put('flat',GEO.box,0xa88a44,[x,y+H+0.05,z],[0.3,0.2,L+0.2]);
    for(const sz of[-1,1]){mb.put('flat',new T.CylinderGeometry(0.02,hw,H,4),wood,[x,y+H/2,z+sz*L/2],[1,1,0.08]);}
    mb.put('flat',GEO.box,0x3a2414,[x,y+0.7,z+L/2+0.05],[0.7,1.4,0.05]);
    mb.put('flat',GEO.box,0xe84a6a,[x,y+1.6,z+L/2+0.06],[0.9,0.12,0.03]);
    W.solids.push({x,z,hx:hw+0.15,hz:L/2+0.15,ry:0});HW165.hale++;}catch(e){err165(e);}
}
/* 서핑보드 거치대: 기둥 두 개 + 가로대 + 알록달록 보드 세 개 (부딪혀요) */
function hwRack165(mb,x,z){
  try{const y=heightAt(x,z),wood=0x8a6a42,cols=[0xf8d040,0x3ac0d8,0xe85a3a];
    for(const sd of[-1,1])mb.put('flat',GEO.box,wood,[x+sd*1.2,y+0.8,z],[0.14,1.6,0.14]);
    mb.put('flat',GEO.box,wood,[x,y+1.45,z],[2.6,0.12,0.14]);
    cols.forEach((c,i)=>{const bx=x+(i-1)*0.75;mb.put('flat',GEO.sph,c,[bx,y+1.0,z+0.25],[0.28,1.05,0.06],[-0.25,0,0]);mb.put('flat',GEO.box,0xffffff,[bx,y+1.0,z+0.29],[0.04,1.6,0.02],[-0.25,0,0]);});
    W.solids.push({x,z,hx:1.45,hz:0.55,ry:0});HW165.rack++;}catch(e){err165(e);}
}
/* 먼 풍경: 북쪽에 연기 나는 큰 화산 하나 + 초록 언덕 + 바다 쪽 작은 섬 */
function hwHorizon165(mb){
  try{const vx=-20,vz=-165;
    mb.put('flat',new T.ConeGeometry(80,62,28,1,true),0x5a4a44,[vx,24,vz],[1,1,1]);
    mb.put('flat',new T.ConeGeometry(30,10,20,1,true),0x3a2e2a,[vx,58,vz],[1,1,1]);
    mb.put('flat',GEO.sph,0xf08a2a,[vx,60,vz],[6,1.2,6]);
    for(let i=0;i<10;i++)mb.put('flat',GEO.sph,0xe8e8ec,[vx+i*5+R(-2,2),64+i*5,vz+i*1.5],[7+i*1.6,4+i*0.8,7+i*1.6]);
    HW165.volcano=1;
    for(let i=0;i<40;i++){const a=i/40*6.283+R(-0.05,0.05),r=R(130,175),px=Math.cos(a)*r,pz=Math.sin(a)*r;if(Math.hypot(px-vx,pz-vz)<70)continue;
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.26,0.32),0.35,R(0.24,0.32)),[px,-3,pz],[R(26,40),R(7,14),R(22,34)],[0,R(0,3),0]);HW165.horizon++;}
  }catch(e){err165(e);}
}
/* 작은 구역 */
ZONES19.hawaii=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-20}]},
  {n:'오히아 숲길',d:'빨간 오히아 꽃이 핀 화산 비탈의 숲길. 꽃 앞에서 이이위가 꿀을 빨고, 하늘에선 하와이매가 빙빙 돌아요',ox:150,oz:-130,river:{a:6,b:3,c:-24,f1:18,f2:7,ph:0.4,w:2.0},pond:{x:18,z:-8,r:9},camp:[40,44],air:[56,56],
    hills:[[-40,-30,16,1.6],[44,-24,12,1.0]],boost:{iiwi:3,pueo:2.5,hawaiihawk:2,kahuli:3,kamehameha:2,happyface:2.5,jchameleon:2},rare:1.3,
    secrets:[[-52,-52,'용암 동굴 입구'],[60,-40,'오히아 꽃나무']],gates:[{to:0,x:60,z:72}]},
  {n:'검은 모래 해변',d:'용암이 부서져 생긴 까만 모래 해변. 푸른바다거북 호누가 햇볕을 쬐고, 모래 위로 유령게가 쏜살같이 달려요',ox:-150,oz:-100,river:{a:8,b:4,c:12,f1:20,f2:8,ph:1.0,w:3.0},pond:{x:-24,z:28,r:16},camp:[38,40],air:[56,56],
    hills:[[-40,-40,12,1.0],[40,-44,12,0.9]],boost:{honu:3,ghostcrab:2.5,hawaiistilt:2.5,oopu:2.5,pinao:2,hoarybat:1.6},rare:1.3,
    secrets:[[-56,-56,'거북이 쉬는 바위'],[58,-10,'초록 모래 웅덩이']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'hwranger',reg:'hawaii',hk:'camp',name:'카이 아저씨',job:'국립공원 레인저',em:'🌋',lk:{skin:0x9a6a44,shirt:0x3a6a4a,pants:0x4a4a3a,hair:0x141010,h:1.8,hat:'ranger'},
    when:(n,r)=>n||r?'in':'yard',where:'하레 오두막 · 낮엔 마당, 밤·비엔 텐트 안',
    hi:['알로하! 하와이 화산섬 캠프에 온 걸 환영해. 저 멀리 연기 나는 산이 지금도 살아 있는 화산이야.','하와이 섬은 바다 밑 화산이 터져서 생긴 섬이야. 그래서 바위랑 모래가 까매.'],
    tip:['하와이매는 하와이에만 사는 매야. 하늘 높이 날아서 새총으로만 잡을 수 있어.','하와이쇠부엉이는 낮에도 날아다니는 부엉이야. 풀밭 위를 잘 봐!','나무달팽이 카후리는 아주 귀해. 숲속 나무 근처를 천천히 살펴봐.'],
    req:[{pool:['daygecko','koabug'],n:1,say:'황금가루낮도마뱀붙이나 코아노린재를 보여 줄래? 숲이 건강한지 알고 싶어.',rw:{c:320,p:2}},{pool:['hawaiihawk','kahuli'],n:1,say:'하와이매나 나무달팽이 카후리를 만나면 꼭 데려와 줘. 지켜야 할 아주 귀한 친구들이야!',rw:{c:620,s:7,hint:1}}]},
  {id:'hwturtle',reg:'hawaii',hk:'camp',name:'레일라니 누나',job:'바다거북 박사',em:'🐢',lk:{skin:0x8a5a3a,shirt:0xe85a8a,pants:0x2a5a7a,hair:0x141010,h:1.64,hat:'bun'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'서핑보드 거치대 옆 · 날씨 좋은 낮',
    hi:['알로하! 나는 바다거북을 연구해. 하와이 말로 바다거북은 호누라고 불러.','이이위는 새빨간 깃털에 굽은 부리로 꽃꿀을 빨아. 정말 예뻐.'],
    tip:['호누는 해변 바위 위에서 햇볕을 쬐어. 물가를 천천히 걸어 봐!','유령게는 모래 색이라 잘 안 보여. 돌을 들춰 봐.','오오푸 망둑어는 폭포도 기어 올라가. 개울가를 살펴봐.'],
    req:[{pool:['ghostcrab','oopu'],n:1,say:'유령게나 오오푸 망둑어를 보여 줄래? 바닷가 친구들을 그리고 싶어.',rw:{c:320,p:2}},{pool:['honu','iiwi'],n:1,say:'호누나 이이위를 만나면 데려와 줘. 정말 보기 어려운 친구들이야!',rw:{c:600,s:7,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 섬 소리: 낮엔 파도와 갈매기, 열대 바람, 밤엔 파도와 부엉이 */
T145.hawaii={d:[['surf',8,16],['gull',14,28],['tropic',18,34]],n:[['surf',9,18],['scops',18,34]]};
if(window.__dbg)Object.assign(window.__dbg,{HW165});
