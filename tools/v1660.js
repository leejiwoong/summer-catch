/* ================= v1.66.0 새 지역: 파타고니아 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 이번에는 남아메리카 맨 아래, 바람이 아주 센 넓은 초원과 뾰족한 화강암 봉우리예요.
   1) 스물한 번째 지역 '파타고니아'. 금빛 초원, 바람에 기운 나무, 가을빛 너도밤나무 숲, 청록 빙하 호수, 저 멀리 눈 덮인 뾰족 봉우리들.
   2) 새 친구 15종(그림): 안데스콘도르★5 · 안데스고양이★5 · 푸두★4 · 다윈사슴벌레★4 · 과나코★3 · 다윈레아★3 · 파타고니아마라★3
      · 남방카라카라★3 · 굴올빼미★3 · 다윈코개구리★3 · 칠레홍학★2 · 남미회색여우★2 · 파타고니아주황나비★2 · 파타고니아도마뱀★1 · 에글라게(돌).
      잠수 친구 2종: 파타고니아농어★2 · 푸옌★1.
   3) 캠프: 주황 텐트 + 빨간 지붕 양털 헛간(부딪혀요) + 말 매는 기둥과 안장 걸이(부딪혀요). 가우초 '호세 아저씨', 콘도르 박사 '카밀라 누나'.
   4) 작은 구역 2곳: '바람 부는 초원'(과나코·레아·마라·카라카라·굴올빼미), '빙하 호숫가'(홍학·코개구리·에글라게·푸두).
   저장: 새 칸 없음(저장 v13 그대로). */
const PT166={forest:0,oak:0,shed:0,rail:0,horizon:0,peaks:0,err:null};
function err166(e){if(!PT166.err){PT166.err=String(e&&e.stack||e).slice(0,1200);console.warn('v166',e);}}
const PT_HILLS=[[-60,-58,26,2.2],[58,-52,20,1.6],[-74,36,16,1.0],[18,-84,24,2.0]];
Object.assign(FIELD_ART,{guanaco:1.369,rhea:1.085,condor:2.056,mara:1.261,pudu:1.369,grayfox:1.889,andeancat:2.535,darwinfrog:0.713,chflamingo:1.51,chstag:0.705,caracara:1.835,burowl:1.889,liolaemus:0.301,patbutter:1.566,aegla:1.484});
for(const id of['guanaco','mara','pudu','grayfox','andeancat'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'patagonia/flower_a':1.28,'patagonia/flower_b':1.28,'patagonia/key_main':1.778,'patagonia/plant_bush':1.446,'patagonia/plant_pond':1.407,'patagonia/plant_reeds':1.277,'patagonia/plant_scatter':0.742,'patagonia/rock':1.344,'patagonia/sky_day':3.0,'patagonia/sky_night':3.0,'patagonia/tex_dirt':1.0,'patagonia/tex_grass':1.0,'patagonia/tex_riverbed':1.0,'patagonia/tree_a':1.074,'patagonia/tree_b':1.074,'patagonia/tree_bank':1.074,'patagonia/tree_c':1.071,'patagonia/wind_a':1.067,'patagonia/wind_b':1.067,'patagonia/wind_c':0.906});
BUSH127.patagonia=[0x5a6a2a,0x6a7a34,0x4a5a2a];
/* 그림 배치: 북쪽엔 초록·가을빛 너도밤나무 숲, 남쪽 초원엔 바람에 기운 나무가 드문드문, 풀밭엔 칼라파테 덤불과 금빛 풀 */
AW.patagonia={trees:[['tree_a',.4],['tree_b',.35],['tree_c',.25]],th:[6,10],tin:5,bh:[3,5],reeds:[1.0,1.5],pond:[0.5,0.8],fl:[0.4,0.7],bush:[0.8,1.2],sc:[0.7,1.1],rock:[1.2,2.6],nf:40,nb:40,ns:110,nr:40,wz:[0.36,0.28,0.2]};

/* 파타고니아 나무: 북쪽 비탈엔 숲, 남쪽 초원은 아주 드문드문 + 길가 수액 나무 10그루 */
function ptTrees166(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    for(let i=0;i<9000&&PT166.forest<64;i++){const x=R(-86,86),z=R(-88,-22);if(bad(x,z)||!farFrom(x,z,tr,4.5))continue;addTree(x,z,'n');PT166.forest++;}
    for(let i=0;i<5000&&PT166.forest<84;i++){const x=R(-86,86),z=R(-22,86);if(bad(x,z)||!farFrom(x,z,tr,9))continue;addTree(x,z,'n');PT166.forest++;}
    const cand=tr.filter(t=>!t.sap&&pathDist(t.x,t.z)>3).sort((p,q)=>pathDist(p.x,p.z)-pathDist(q.x,q.z)).slice(0,10);
    for(const o of cand){if(o.sap)continue;o.kind='oak';o.sap=true;o.s=1.5;o.H=3.2;o.rb=0.42;o.rt=0.3;PT166.oak++;}
  }catch(e){err166(e);}
}
/* 빨간 지붕 양털 헛간: 하얀 나무 벽 + 빨간 박공지붕 + 큰 미닫이문 (부딪혀요) */
function ptShed166(mb,x,z){
  try{const y=heightAt(x,z),wall=0xeae4d6,roof=0xb83a2a,Wd=3.4,Dp=2.6,H=2.0;
    mb.put('flat',GEO.box,wall,[x,y+H/2,z],[Wd,H,Dp]);
    for(const sd of[-1,1])mb.put('flat',GEO.box,roof,[x+sd*Wd*0.27,y+H+0.42,z],[Wd*0.6,0.12,Dp+0.4],[0,0,sd*-0.5]);
    mb.put('flat',new T.CylinderGeometry(0.02,Wd/2,0.95,4),wall,[x,y+H+0.47,z+Dp/2-0.02],[1,1,0.04]);
    mb.put('flat',new T.CylinderGeometry(0.02,Wd/2,0.95,4),wall,[x,y+H+0.47,z-Dp/2+0.02],[1,1,0.04]);
    mb.put('flat',GEO.box,0x8a2a1e,[x,y+0.8,z+Dp/2+0.03],[1.3,1.6,0.05]);
    mb.put('flat',GEO.box,0xffffff,[x,y+0.8,z+Dp/2+0.06],[0.06,1.6,0.02],[0,0,0.68]);
    mb.put('flat',GEO.box,0xffffff,[x,y+0.8,z+Dp/2+0.06],[0.06,1.6,0.02],[0,0,-0.68]);
    W.solids.push({x,z,hx:Wd/2+0.1,hz:Dp/2+0.1,ry:0});PT166.shed++;}catch(e){err166(e);}
}
/* 말 매는 기둥과 안장 걸이: 기둥 셋 + 가로대 + 가죽 안장 두 개 + 담요 (부딪혀요) */
function ptRail166(mb,x,z){
  try{const y=heightAt(x,z),wood=0x6a4a2a;
    for(const sd of[-1,0,1])mb.put('flat',GEO.box,wood,[x+sd*1.3,y+0.6,z],[0.14,1.2,0.14]);
    mb.put('flat',GEO.box,wood,[x,y+1.15,z],[2.9,0.12,0.12]);
    for(const sd of[-1,1]){mb.put('flat',GEO.sph,0x7a3a1a,[x+sd*0.65,y+1.25,z],[0.32,0.16,0.4]);mb.put('flat',GEO.box,0x3a5a8a,[x+sd*0.65,y+0.95,z],[0.5,0.5,0.03]);}
    W.solids.push({x,z,hx:1.55,hz:0.35,ry:0});PT166.rail++;}catch(e){err166(e);}
}
/* 먼 풍경: 북쪽에 눈 덮인 뾰족한 화강암 봉우리들 + 낮은 금빛 언덕 */
function ptHorizon166(mb){
  try{const peaks=[[-40,-170,26,70],[-12,-178,22,86],[14,-172,20,76],[40,-165,26,62],[-70,-160,30,52],[70,-158,30,50],[-100,-140,34,42],[100,-142,34,40]];
    for(const [px,pz,r,hh] of peaks){
      mb.put('flat',new T.ConeGeometry(r,hh,7,1,true),0x6e6a72,[px,hh/2-4,pz],[1,1,1],[0,R(0,3),0]);
      mb.put('flat',new T.ConeGeometry(r*0.3,hh*0.3,7,1,true),0xf0f4fa,[px,hh*0.85-4,pz],[1,1,1],[0,R(0,3),0]);PT166.peaks++;}
    for(let i=0;i<36;i++){const a=i/36*6.283+R(-0.05,0.05),r=R(128,172),px=Math.cos(a)*r,pz=Math.sin(a)*r;if(pz<-120&&Math.abs(px)<120)continue;
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.13,0.18),0.32,R(0.38,0.48)),[px,-3,pz],[R(28,42),R(5,10),R(22,34)],[0,R(0,3),0]);PT166.horizon++;}
  }catch(e){err166(e);}
}
/* 작은 구역 */
ZONES19.patagonia=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-20}]},
  {n:'바람 부는 초원',d:'끝없이 펼쳐진 금빛 초원. 바람이 세게 불고, 과나코와 레아가 무리 지어 다니며, 땅굴 앞에는 굴올빼미가 서 있어요',ox:150,oz:-130,river:{a:5,b:3,c:-28,f1:20,f2:8,ph:0.4,w:1.8},pond:{x:18,z:-8,r:9},camp:[40,44],air:[56,56],
    hills:[[-40,-30,18,1.2],[44,-24,14,0.9]],boost:{guanaco:3,rhea:2.5,mara:2.5,caracara:2,burowl:2.5,liolaemus:2,grayfox:2,andeancat:1.6},rare:1.3,
    secrets:[[-52,-52,'과나코 모래 목욕터'],[60,-40,'굴올빼미 땅굴']],gates:[{to:0,x:60,z:72}]},
  {n:'빙하 호숫가',d:'빙하가 녹아 생긴 청록색 호수. 물가에는 칠레홍학이 서 있고, 너도밤나무 숲 그늘에는 작은 사슴 푸두와 다윈코개구리가 숨어 있어요',ox:-150,oz:-100,river:{a:8,b:4,c:12,f1:20,f2:8,ph:1.0,w:3.0},pond:{x:-24,z:28,r:17},camp:[38,40],air:[56,56],
    hills:[[-40,-40,14,1.4],[40,-44,12,1.0]],boost:{chflamingo:3,darwinfrog:3,aegla:2.5,pudu:2.5,chstag:2,patbutter:2},rare:1.3,
    secrets:[[-56,-56,'빙하 얼음 조각'],[58,-10,'푸두 쉼터']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'ptgaucho',reg:'patagonia',hk:'camp',name:'호세 아저씨',job:'가우초 목동',em:'🐎',lk:{skin:0xc89a72,shirt:0x2a3a5a,pants:0x3a3a3a,hair:0x2a1a10,h:1.78,hat:'cowboy'},
    when:(n,r)=>n||r?'in':'yard',where:'양털 헛간 · 낮엔 마당, 밤·비엔 텐트 안',
    hi:['올라! 파타고니아 캠프에 온 걸 환영해. 나는 말을 타고 양을 돌보는 가우초야.','여기는 바람이 아주 세. 그래서 나무들이 한쪽으로 기울어서 자라.'],
    tip:['과나코는 낙타의 친척이야. 화나면 침을 뱉으니까 너무 가까이 가지 마!','다윈레아는 날지 못하지만 말만큼 빨리 달려.','남방카라카라는 겁이 없어. 캠프 근처까지 걸어와.'],
    req:[{pool:['mara','liolaemus'],n:1,say:'파타고니아마라나 파타고니아도마뱀을 보여 줄래? 초원 친구들이 잘 있는지 궁금해.',rw:{c:320,p:2}},{pool:['guanaco','rhea'],n:1,say:'과나코나 다윈레아를 데려와 줘. 양 떼와 같이 잘 지내는지 기록하고 싶어!',rw:{c:600,s:7,hint:1}}]},
  {id:'ptcondor',reg:'patagonia',hk:'camp',name:'카밀라 누나',job:'콘도르 박사',em:'🦅',lk:{skin:0xd0a080,shirt:0xe0702a,pants:0x2a4a3a,hair:0x3a2414,h:1.66,hat:'beanie'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'말 매는 기둥 옆 · 날씨 좋은 낮',
    hi:['안녕! 나는 안데스콘도르를 연구해. 날개를 펴면 3미터나 돼.','콘도르는 날갯짓을 거의 안 해. 바람을 타고 몇 시간이나 떠 있어.'],
    tip:['안데스콘도르는 하늘 높이 날아. 새총으로만 잡을 수 있어.','다윈사슴벌레는 턱이 몸보다 길어. 너도밤나무 숲 수액 나무를 살펴봐.','푸두는 세상에서 제일 작은 사슴이야. 호숫가 숲 그늘에 숨어 있어.'],
    req:[{pool:['caracara','burowl'],n:1,say:'남방카라카라나 굴올빼미를 보여 줄래? 새 그림을 그리고 싶어.',rw:{c:320,p:2}},{pool:['condor','andeancat'],n:1,say:'안데스콘도르나 안데스고양이를 만나면 꼭 데려와 줘. 아주 귀한 친구들이야!',rw:{c:640,s:7,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 초원 소리: 낮엔 센 바람과 말 울음, 갈매기, 밤엔 바람과 부엉이 */
T145.patagonia={d:[['sandwind',8,16],['horse',24,44],['gull',20,40]],n:[['sandwind',12,24],['scops',20,36]]};
if(window.__dbg)Object.assign(window.__dbg,{PT166});
