/* ================= v1.52.0 새 지역: 서해 갯벌 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 여름방학에 실제로 가 볼 수 있는 우리나라 바닷가를 넣었어요.
   1) 열한 번째 지역 '서해 갯벌'. 회색 갯벌 위 붉은 칠면초 밭, 구불구불한 갯골, 북쪽 모래언덕 솔숲, 갯벌을 가로지르는 나무 데크 길,
      바다 위 초록 섬들과 하얀 등대.
   2) 새 친구 13종(그림): 농게★2 · 칠게★1 · 방게(돌) · 짱뚱어★2 · 소라게★2 · 갯강구★1 · 숭어★2 · 된장잠자리 · 섬서구메뚜기★1
      · 점박이물범★4 · 저어새★4 · 검은머리물떼새★3 · 괭이갈매기★3(새총). 잠수 친구 2종: 꽃게★2 · 조피볼락★3(밤).
   3) 캠프: 갯벌 탐사 텐트 + 갯벌 생태 체험관(벽에 부딪혀요) + 하얀 소금이 쌓인 염전. 해설사 '한 선생님', 어민 '갯벌 할머니'.
   4) 작은 구역 2곳: '갯골 탐험'(짱뚱어·칠게·농게·숭어·저어새), '솔숲 모래언덕'(섬서구메뚜기·된장잠자리·갯강구·괭이갈매기).
   지형은 갈라파고스와 같은 바닷가 규칙을 쓰되, 높이·땅 색·나무·먼 섬은 갯벌용으로 따로 그려요. 저장: 새 칸 없음(저장 v13 그대로). */
const MF152={pines:0,marsh:0,deck:0,house:0,salt:0,islands:0,light:0,err:null};
function err152(e){if(!MF152.err){MF152.err=String(e&&e.stack||e).slice(0,1200);console.warn('v152',e);}}
Object.assign(FIELD_ART,{fiddler:1.484,chilge:1.484,bangge:1.45,mudskipper:0.215,hermit:0.293,sealouse:1.542,mullet:0.368,wanderglider:1.442,seahopper:0.344,spottedseal:3.531,spoonbill:1.538,oystercatcher:1.476,bkgull:1.538});
for(const id of['spottedseal'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'mudflat/flower_a':1.177,'mudflat/flower_b':1.177,'mudflat/key_main':1.778,'mudflat/plant_bush':1.252,'mudflat/plant_pond':1.277,'mudflat/plant_reeds':1.277,'mudflat/plant_scatter':2.306,'mudflat/rock':1.344,'mudflat/sky_day':3.0,'mudflat/sky_night':3.0,'mudflat/tex_dirt':1.0,'mudflat/tex_grass':1.0,'mudflat/tex_riverbed':1.0,'mudflat/tree_a':1.071,'mudflat/tree_b':1.071,'mudflat/tree_bank':1.071,'mudflat/tree_c':1.5,'mudflat/wind_a':2.306,'mudflat/wind_b':1.128,'mudflat/wind_c':0.812});
BUSH127.mudflat=[0x8a3a4a,0x9a4a56,0x7a2e3c];
/* 그림 배치: 가장자리 솔숲(키 큰 소나무), 안쪽 나무는 적게, 칠면초·갈대·해당화 많이 */
AW.mudflat={trees:[['tree_a',.45],['tree_b',.4],['tree_c',.15]],th:[7,11],tin:6,bh:[4,6],reeds:[1.1,1.8],pond:[0.5,0.8],fl:[0.5,0.8],bush:[0.8,1.3],sc:[0.5,0.9],rock:[1.0,2.0],nf:46,nb:34,ns:70,nr:16,wz:[0.24,0.2,0.18]};

/* 갯벌 나무와 풀: 북쪽 모래언덕 곰솔 숲(줄기에 부딪혀요) + 붉은 칠면초 밭 + 나무 데크 길 */
function mfTrees152(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||pathDist(x,z)<2.4||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    const mb=new MB();
    // 곰솔: 붉은 갈색 굽은 줄기 + 납작한 짙은 초록 잎 뭉치 여러 층
    for(let i=0;i<9000&&MF152.pines<46;i++){const x=R(-86,86),z=R(-88,-30)+(Math.random()<0.25?R(0,70):0);if(bad(x,z)||!farFrom(x,z,tr,4))continue;
      const y=heightAt(x,z),s=R(0.85,1.25),H=R(4.2,5.8)*s,lean=R(-0.6,0.6),lz=R(-0.4,0.4),bark=0x7a4a32;
      const mx=x+lean*0.5,mz=z+lz*0.5,tx=x+lean,tz=z+lz;
      mb.seg('flat',[x,y-0.1,z],[mx,y+H*0.5,mz],0.18*s,bark);mb.seg('flat',[mx,y+H*0.5,mz],[tx,y+H,tz],0.12*s,bark);
      for(let k=0;k<5;k++){const f=0.45+k*0.14,b=R(0,6.283),rr=R(0.5,1.2)*s*(1.1-k*0.12),px=x+(tx-x)*f+Math.cos(b)*rr,pz=z+(tz-z)*f+Math.sin(b)*rr,py=y+H*f+0.3;
        mb.seg('flat',[x+(tx-x)*f,y+H*f,z+(tz-z)*f],[px,py,pz],0.05*s,bark);
        mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.3,0.36),R(0.35,0.5),R(0.17,0.24)),[px,py+0.12,pz],[R(1.0,1.5)*s,R(0.28,0.4)*s,R(1.0,1.5)*s]);}
      mb.put('flat',GEO.sph,new T.Color().setHSL(0.33,0.45,0.2),[tx,y+H+0.3,tz],[1.1*s,0.45*s,1.1*s]);
      tr.push({x,z,y,s,H,kind:'pine',rb:0.24*s,rt:0.12,sap:false,tx:0,tz:0});MF152.pines++;}
    // 칠면초 밭: 갯벌 위 붉은 보랏빛 낮은 풀 무더기
    for(let i=0;i<4000&&MF152.marsh<150;i++){const x=R(-84,84),z=R(-30,84);if(isWater(x,z)||pathDist(x,z)<1.6||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<9)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<5)continue;
      const y=heightAt(x,z),r=R(0.6,1.6);
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.94,0.99),R(0.45,0.6),R(0.3,0.38)),[x,y+0.05,z],[r,R(0.12,0.22),r*R(0.7,1.2)],[0,R(0,3),0]);MF152.marsh++;}
    // 나무 데크 길: 캠프에서 갯벌 가운데까지 길을 따라 널빤지
    const P=REG.paths&&REG.paths[0];
    if(P)for(let k=0;k<P.length-1;k++){const [ax,az]=P[k],[bx,bz]=P[k+1],L=Math.hypot(bx-ax,bz-az),ang=Math.atan2(bx-ax,bz-az);
      for(let d=0;d<L;d+=0.55){const x=ax+(bx-ax)*d/L,z=az+(bz-az)*d/L;if(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<5)continue;const y=Math.max(heightAt(x,z),WATER_Y)+0.08;
        mb.put('flat',GEO.box,(Math.floor(d/0.55)%3)?0x9a7a56:0x8a6a48,[x,y,z],[1.7,0.07,0.48],[0,ang,0]);MF152.deck++;
        if(Math.floor(d/0.55)%8===0)for(const sd of[-1,1]){const ox=Math.cos(ang)*0.85*sd,oz=-Math.sin(ang)*0.85*sd;mb.seg('flat',[x+ox,y-0.4,z+oz],[x+ox,y+0.7,z+oz],0.05,0x6a4a32);}}}
    const vm=mb.build();vm.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});world.add(vm);
  }catch(e){err152(e);}
}
/* 갯벌 생태 체험관: 나무 벽, 남색 기와 지붕, 앞 간판 */
function mfHouse152(mb,x,z){
  try{const y=heightAt(x,z),W2=2.2,D2=1.7,Hw=2.2,wall=0xe8dcc4,wood=0x8a6a48;
    mb.put('flat',GEO.box,0x6a625a,[x,y+0.2,z],[W2*2+0.4,0.4,D2*2+0.4]);
    mb.put('flat',GEO.box,wall,[x,y+0.4+Hw/2,z-D2],[W2*2,Hw,0.18]);mb.put('flat',GEO.box,wall,[x-W2,y+0.4+Hw/2,z],[0.18,Hw,D2*2]);mb.put('flat',GEO.box,wall,[x+W2,y+0.4+Hw/2,z],[0.18,Hw,D2*2]);
    mb.put('flat',GEO.box,wall,[x-W2*0.6,y+0.4+Hw/2,z+D2],[W2*0.8,Hw,0.18]);mb.put('flat',GEO.box,wall,[x+W2*0.6,y+0.4+Hw/2,z+D2],[W2*0.8,Hw,0.18]);mb.put('flat',GEO.box,wall,[x,y+0.4+Hw-0.35,z+D2],[W2*0.45,0.7,0.18]);
    for(const k of[-1,1])mb.put('flat',GEO.box,wood,[x+k*W2,y+0.4+Hw/2,z+D2+0.02],[0.16,Hw,0.16]);
    mb.put('flat',GEO.box,0x6a4a32,[x,y+0.4+0.8,z+D2+0.02],[0.9,1.6,0.06]);
    mb.put('emit',GEO.box,0xffe8b0,[x-W2*0.6,y+1.6,z+D2+0.11],[0.7,0.5,0.04]);mb.put('emit',GEO.box,0xffe8b0,[x+W2*0.6,y+1.6,z+D2+0.11],[0.7,0.5,0.04]);
    mb.put('flat',new T.CylinderGeometry(0.02,1,1,4,1),0x2a3a5a,[x,y+0.4+Hw+0.55,z],[W2*1.75,1.1,D2*1.75],[0,0.785,0]);
    mb.seg('flat',[x+W2+0.6,y,z+D2+0.6],[x+W2+0.6,y+1.4,z+D2+0.6],0.05,0x6a4a32);mb.put('flat',GEO.box,0x3a7a9a,[x+W2+0.6,y+1.5,z+D2+0.6],[1.0,0.5,0.06]);
    mb.put('flat',GEO.box,0xf8f4e8,[x+W2+0.6,y+1.5,z+D2+0.64],[0.8,0.12,0.02]);
    MF152.house++;}catch(e){err152(e);}
}
/* 염전: 얕은 물이 고인 네모 칸 + 하얀 소금 더미(부딪혀요) + 소금 창고 */
function mfSalt152(mb,x,z){
  try{const y=heightAt(x,z);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){const px=x+(i-1)*2.6,pz=z+(j-0.5)*2.6;
      mb.put('flat',GEO.box,0x5a4a3a,[px,y+0.06,pz],[2.5,0.12,2.5]);mb.put('flat',GEO.box,j?0xdfe8ee:0xc8d8e2,[px,y+0.13,pz],[2.2,0.02,2.2]);}
    for(const [ox,oz] of[[4.6,-1],[4.6,1.2]]){const px=x+ox,pz=z+oz,py=heightAt(px,pz);mb.put('flat',new T.ConeGeometry(1,1,10),0xf8f8f4,[px,py+0.45,pz],[0.8,0.9,0.8]);W.solids.push({x:px,z:pz,hx:0.6,hz:0.6,ry:0});}
    const sx=x-5,sz=z,sy=heightAt(sx,sz);mb.put('flat',GEO.box,0x8a6a48,[sx,sy+0.8,sz],[1.6,1.6,2.0]);mb.put('flat',new T.CylinderGeometry(0.02,1,1,4,1),0x5a4a3a,[sx,sy+1.9,sz],[1.4,0.7,1.6],[0,0.785,0]);
    W.solids.push({x:sx,z:sz,hx:0.85,hz:1.05,ry:0});
    MF152.salt++;}catch(e){err152(e);}
}
/* 먼 섬들: 바다 위 둥근 초록 섬 + 하얀 등대 */
function mfIslands152(mb){
  try{let n=0;for(let i=0;i<16;i++){const a=i/16*6.283+R(-0.12,0.12),r=R(125,170),px=Math.cos(a)*r,pz=Math.sin(a)*r;if(Math.random()<0.25)continue;
      const hh=R(8,22),rr=hh*R(1.6,2.4);mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.26,0.32),R(0.3,0.42),R(0.22,0.3)),[px,-3,pz],[rr,hh,rr*R(0.7,1)]);n++;}
    MF152.islands=n;
    const lx=-118,lz=104;mb.put('flat',GEO.sph,new T.Color().setHSL(0.3,0.35,0.28),[lx,-3,lz],[14,7,10]);
    mb.put('flat',new T.CylinderGeometry(0.75,1,1,10),0xf4f4f0,[lx,7,lz],[1.6,8,1.6]);mb.put('flat',new T.CylinderGeometry(1,1,1,10),0xd83a2a,[lx,11.6,lz],[1.4,1.2,1.4]);
    mb.put('emit',GEO.sph,0xfff2b0,[lx,12.5,lz],[0.9,0.6,0.9]);MF152.light=1;}catch(e){err152(e);}
}
/* 작은 구역 */
ZONES19.mudflat=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-24}]},
  {n:'갯골 탐험',d:'바닷물이 드나드는 구불구불한 갯골. 짱뚱어가 통통 뛰고 칠게가 구멍 밖을 살펴봐요',ox:150,oz:140,river:{a:9,b:4,c:-8,f1:18,f2:7,ph:0.7,w:3.4},pond:{x:20,z:-30,r:14},camp:[-40,44],air:[48,52],
    hills:[[-50,-40,14,1.4],[46,30,12,1.2]],boost:{mudskipper:3,chilge:3,fiddler:2.5,mullet:2,spoonbill:2,oystercatcher:1.6},rare:1.3,
    secrets:[[-46,-56,'짱뚱어 뜀뛰기 마당'],[52,-8,'저어새 쉼터']],gates:[{to:0,x:-60,z:-72}]},
  {n:'솔숲 모래언덕',d:'바닷바람을 막아 주는 곰솔 숲과 하얀 모래언덕. 해당화가 피고 메뚜기가 많아요',ox:-150,oz:30,river:null,pond:{x:-30,z:40,r:8},camp:[30,40],air:[-46,52],
    hills:[[-30,-20,16,3],[20,-40,14,2.6],[-50,20,12,2.2],[50,0,12,2]],boost:{seahopper:3,wanderglider:2.5,sealouse:2.5,bkgull:2,hermit:2,spottedseal:1.6},rare:1.3,
    secrets:[[-10,-62,'해당화 언덕'],[56,-50,'바다가 보이는 소나무']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'mfguide',reg:'mudflat',hk:'camp',name:'한 선생님',job:'갯벌 생태 해설사',em:'🦀',lk:{skin:0xe0b890,shirt:0x2a8a7a,pants:0x4a4a52,hair:0x1a1410,h:1.64,hat:'cap'},
    when:(n,r)=>n||r?'in':'yard',where:'갯벌 탐사 캠프 · 낮엔 마당, 밤·비엔 체험관 안',
    hi:['서해 갯벌에 온 걸 환영해요! 이 갯벌은 세계 자연 유산이에요.','바닷물이 하루에 두 번 들어왔다 나가요. 물이 빠지면 갯벌 친구들이 나와요.'],
    tip:['갯벌 구멍 앞에서 가만히 기다리면 칠게가 눈을 쏙 내밀어요.','짱뚱어는 물가에서 통통 뛰어요. 뜰채보다 손그물이 좋아요.','저어새는 아주 귀한 새예요. 살금살금 다가가요.'],
    req:[{pool:['chilge','fiddler'],n:1,say:'갯벌 게를 조사하고 있어요. 칠게나 농게 한 마리를 보여 줄래요?',rw:{c:300,p:2}},{pool:['spoonbill','spottedseal'],n:1,say:'서해의 귀한 친구를 기록하고 싶어요. 저어새나 점박이물범을 찾아봐요!',rw:{c:480,s:7,hint:1}}]},
  {id:'mfgrandma',reg:'mudflat',hk:'camp',name:'갯벌 할머니',job:'갯벌 어민',em:'🐚',lk:{skin:0xd8a880,shirt:0xd86a4a,pants:0x4a4a62,hair:0xc8c8c8,h:1.52,hat:'straw'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'갯벌 탐사 캠프 마당 · 날씨 좋은 날',
    hi:['아이고, 귀한 손님이 왔네! 할머니는 평생 이 갯벌에서 조개를 캤단다.','갯벌은 바다의 논밭이야. 잘 아껴 줘야 해.'],
    tip:['염전에서는 햇볕과 바람으로 바닷물을 말려 소금을 만든단다.','바위 밑을 들추면 방게가 후다닥 도망가지.','갈매기는 높이 날아서 새총으로 맞혀야 해.'],
    req:[{pool:['mudskipper','hermit'],n:1,say:'짱뚱어나 소라게를 데려와 보렴. 할머니가 어릴 때 자주 놀던 친구란다.',rw:{c:320,p:2}},{pool:['bkgull','oystercatcher'],n:1,say:'바닷새를 보고 싶구나. 괭이갈매기나 검은머리물떼새를 찾아 주렴.',rw:{c:460,s:6,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 바닷가 소리: 파도 + 괭이갈매기 "냐아옹" */
S145.gull=()=>{const p=P145(),k=D145(),n=1+((Math.random()*3)|0);for(let i=0;i<n;i++)v145([820,1250,980,700],0.5,{v:0.024*k,pan:p,type:'sawtooth',lp:1800,t0:i*0.62,vib:[7,18]});return true;};
T145.mudflat={d:[['surf',8,16],['gull',10,22]],n:[['surf',9,18]]};
if(window.__dbg)Object.assign(window.__dbg,{MF152});
