/* ================= v1.62.0 새 지역: 인도 정글 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 이번에는 호랑이와 공작이 사는 아시아 인도의 숲이에요.
   1) 열일곱 번째 지역 '인도 정글'. 낮은 언덕과 넓은잎나무 숲, 반얀나무·망고나무 그림, 느릿한 강과 연꽃 연못.
   2) 새 친구 15종(그림): 벵골호랑이★5 · 아시아코끼리★4 · 느림보곰★4(밤) · 회색랑구르★2 · 점박이사슴★2 · 회색몽구스★3
      · 킹코브라★4 · 파란모르몬나비★3 · 인도비단벌레★3 · 인도여치★1 · 골든마시어★3 · 늪악어★4 · 인도민물게(돌)
      · 인도공작★4 · 목도리앵무★2. 잠수 친구 2종: 자이언트구라미★2 · 구치메기★4.
   3) 캠프: 초록 텐트 + 나무 관찰 망루(마천, 부딪혀요) + 나무 수레(부딪혀요). 숲 레인저 '아르준 아저씨', 새 박사 '프리야 누나'.
   4) 작은 구역 2곳: '공작 풀밭'(공작·점박이사슴·몽구스·여치), '호랑이 물웅덩이'(호랑이·늪악어·마시어·코끼리).
   저장: 새 칸 없음(저장 v13 그대로). */
const IN162={forest:0,oak:0,machan:0,cart:0,horizon:0,err:null};
function err162(e){if(!IN162.err){IN162.err=String(e&&e.stack||e).slice(0,1200);console.warn('v162',e);}}
const IN_HILLS=[[-62,-50,22,2.2],[66,-40,18,1.8],[-70,40,16,1.4],[20,-78,20,2.0]];
Object.assign(FIELD_ART,{tiger:2.498,asianele:1.652,slothbear:1.747,langur:2.813,chital:1.369,mongoose:0.617,kingcobra:0.181,bluemormon:1.566,jewel:0.785,indkaty:0.896,mahseer:0.368,mugger:5.505,indcrab:1.484,peacock:1.476,parakeet:1.471});
for(const id of['tiger','asianele','slothbear','langur','chital','mongoose','mugger'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'india/flower_a':1.106,'india/flower_b':1.28,'india/key_main':1.778,'india/plant_bush':1.446,'india/plant_pond':1.515,'india/plant_reeds':1.191,'india/plant_scatter':0.742,'india/rock':0.617,'india/sky_day':3.0,'india/sky_night':2.0,'india/tex_dirt':1.0,'india/tex_grass':1.0,'india/tex_riverbed':1.0,'india/tree_a':1.219,'india/tree_b':1.466,'india/tree_bank':0.59,'india/tree_c':1.73,'india/wind_a':0.824,'india/wind_b':1.333,'india/wind_c':1.153});
BUSH127.india=[0x5a7a2a,0x6a8a32,0x7a9a3a];
/* 그림 배치: 가장자리에 망고나무·반얀나무·아카시아 그림, 물가엔 대나무, 풀밭엔 금잔화·분홍 꽃 */
AW.india={trees:[['tree_a',.45],['tree_b',.3],['tree_c',.25]],th:[7,11],tin:5,bh:[4,6],reeds:[1.0,1.6],pond:[0.5,0.8],fl:[0.45,0.75],bush:[0.8,1.2],sc:[0.6,1.0],rock:[1.0,2.0],nf:60,nb:30,ns:70,nr:26,wz:[0.24,0.2,0.18]};

/* 인도 나무: 언덕 쪽 넓은잎나무 숲 + 들판에 띄엄띄엄 + 길가 수액 참나무 10그루 */
function inTrees162(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    for(let i=0;i<9000&&IN162.forest<80;i++){const x=R(-86,86),z=R(-88,-20);if(bad(x,z)||!farFrom(x,z,tr,4.2))continue;addTree(x,z,'n');IN162.forest++;}
    for(let i=0;i<4000&&IN162.forest<120;i++){const x=R(-86,86),z=R(-20,86);if(bad(x,z)||!farFrom(x,z,tr,7))continue;addTree(x,z,'n');IN162.forest++;}
    const cand=tr.filter(t=>!t.sap&&pathDist(t.x,t.z)>3).sort((p,q)=>pathDist(p.x,p.z)-pathDist(q.x,q.z)).slice(0,10);/* 길에서 가까운 나무 10그루를 수액 참나무로 */
    for(const o of cand){if(o.sap)continue;o.kind='oak';o.sap=true;o.s=1.5;o.H=3.2;o.rb=0.42;o.rt=0.3;IN162.oak++;}
  }catch(e){err162(e);}
}
/* 나무 관찰 망루(마천): 기둥 4개 위 넓은 마루 + 난간 + 풀 지붕 + 사다리 (부딪혀요) */
function inMachan162(mb,x,z){
  try{const y=heightAt(x,z),wood=0x7a5a36,dark=0x5a3a22,thatch=0xb89a52,H=2.6,hw=1.5;
    for(const [dx,dz] of[[-1,-1],[1,-1],[-1,1],[1,1]])mb.seg('flat',[x+dx*hw,y-0.2,z+dz*hw],[x+dx*hw,y+H+1.6,z+dz*hw],0.12,dark);
    mb.put('flat',GEO.box,wood,[x,y+H,z],[hw*2+0.4,0.16,hw*2+0.4]);
    for(let k=0;k<7;k++)mb.put('flat',GEO.box,dark,[x-hw+k*hw/3,y+H+0.09,z],[0.04,0.02,hw*2+0.4]);
    for(const sd of[-1,1]){mb.put('flat',GEO.box,wood,[x,y+H+0.6,z+sd*(hw+0.15)],[hw*2+0.4,0.08,0.08]);mb.put('flat',GEO.box,wood,[x+sd*(hw+0.15),y+H+0.6,z],[0.08,0.08,hw*2+0.4]);}
    mb.put('flat',new T.ConeGeometry(1,1,4),thatch,[x,y+H+2.2,z],[hw*1.9,1.2,hw*1.9],[0,0.785,0]);
    mb.seg('flat',[x+0.4,y,z+hw+1.4],[x+0.4,y+H,z+hw+0.1],0.05,wood);mb.seg('flat',[x-0.4,y,z+hw+1.4],[x-0.4,y+H,z+hw+0.1],0.05,wood);
    for(let k=1;k<7;k++){const f=k/7;mb.put('flat',GEO.box,wood,[x,y+H*f,z+hw+1.4-1.3*f],[0.8,0.06,0.08]);}
    mb.put('flat',GEO.box,0xe0a030,[x+hw+0.17,y+H+0.4,z],[0.04,0.5,1.2]);
    W.solids.push({x,z,hx:hw+0.3,hz:hw+0.3,ry:0});IN162.machan++;}catch(e){err162(e);}
}
/* 나무 수레: 큰 바퀴 두 개 + 짐칸 + 짚단 + 바나나 송이 (부딪혀요) */
function inCart162(mb,x,z){
  try{const y=heightAt(x,z),wood=0x8a6236,dark=0x5a3a22;
    mb.put('flat',GEO.box,wood,[x,y+0.9,z],[2.4,0.14,1.4]);
    for(const sd of[-1,1]){mb.put('flat',GEO.box,wood,[x,y+1.15,z+sd*0.68],[2.4,0.36,0.08]);
      mb.put('flat',new T.TorusGeometry(0.7,0.07,6,16),dark,[x,y+0.72,z+sd*0.82],[1,1,1]);
      for(let k=0;k<4;k++)mb.put('flat',GEO.box,dark,[x,y+0.72,z+sd*0.82],[1.4,0.06,0.05],[0,0,k*0.785]);}
    mb.put('flat',GEO.box,wood,[x+1.2,y+1.15,z],[0.08,0.36,1.4]);mb.put('flat',GEO.box,wood,[x-1.2,y+1.15,z],[0.08,0.36,1.4]);
    mb.seg('flat',[x+1.2,y+0.9,z-0.3],[x+2.8,y+0.5,z-0.3],0.06,wood);mb.seg('flat',[x+1.2,y+0.9,z+0.3],[x+2.8,y+0.5,z+0.3],0.06,wood);
    mb.put('flat',GEO.box,0xd8b860,[x-0.4,y+1.3,z],[1.2,0.5,1.1]);
    for(let k=0;k<5;k++)mb.put('flat',GEO.sph,k%2?0xe8c83a:0xd8b830,[x+0.5+R(-0.2,0.2),y+1.15+k*0.08,z+R(-0.3,0.3)],[0.32,0.1,0.1],[0,R(0,3),0.3]);
    W.solids.push({x:x+0.4,z,hx:1.8,hz:0.9,ry:0});IN162.cart++;}catch(e){err162(e);}
}
/* 먼 풍경: 둥글고 낮은 초록 언덕이 이어지고, 북쪽엔 좀 더 높은 푸른 산 */
function inHorizon162(mb){
  try{for(let i=0;i<48;i++){const a=i/48*6.283+R(-0.04,0.04),r=R(125,175),px=Math.cos(a)*r,pz=Math.sin(a)*r,big=pz<-60;
      const hh=big?R(26,44):R(10,22),rr=big?R(30,44):R(30,48);
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.22,0.3),big?0.2:0.32,big?R(0.36,0.42):R(0.3,0.36)),[px,-3,pz],[rr,hh,rr*0.85],[0,R(0,3),0]);
      IN162.horizon++;}
  }catch(e){err162(e);}
}
/* 작은 구역 */
ZONES19.india=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-20}]},
  {n:'공작 풀밭',d:'키 큰 풀과 금잔화가 가득한 넓은 풀밭. 공작이 꼬리를 펼치고, 점박이사슴과 몽구스가 풀 사이를 오가요',ox:160,oz:-120,river:{a:6,b:3,c:-26,f1:18,f2:7,ph:0.3,w:2.2},pond:{x:20,z:-6,r:11},camp:[40,44],air:[56,56],
    hills:[[-40,-30,14,1.4],[44,-20,12,1.0]],boost:{peacock:3,chital:2.5,mongoose:3,indkaty:2,parakeet:2,bluemormon:1.6},rare:1.3,
    secrets:[[-52,-52,'공작 춤 언덕'],[60,-40,'몽구스 굴']],gates:[{to:0,x:60,z:72}]},
  {n:'호랑이 물웅덩이',d:'숲 깊은 곳 커다란 물웅덩이. 더운 낮엔 코끼리가 물을 마시고, 늪악어가 물가에서 쉬어요. 호랑이 발자국도 보여요',ox:-140,oz:-90,river:{a:8,b:4,c:10,f1:20,f2:8,ph:0.9,w:2.8},pond:{x:-26,z:30,r:15},camp:[38,40],air:[56,56],
    hills:[[-40,-40,16,1.8],[40,-44,14,1.6]],boost:{tiger:2.5,mugger:2.5,mahseer:2.5,asianele:2,kingcobra:1.8,indcrab:2},rare:1.3,
    secrets:[[-56,-56,'반얀나무 그늘'],[58,-10,'호랑이 발자국 길']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'inranger',reg:'india',hk:'camp',name:'아르준 아저씨',job:'숲 레인저',em:'🐅',lk:{skin:0xb88058,shirt:0x6a7a3a,pants:0x4a4a32,hair:0x1a1410,h:1.74,hat:'ranger'},
    when:(n,r)=>n||r?'in':'yard',where:'관찰 망루 · 낮엔 마당, 밤·비엔 텐트 안',
    hi:['나마스테! 인도 정글 관찰 캠프에 온 걸 환영해. 나는 이 숲을 지키는 레인저야.','망루에 올라가면 물가로 오는 동물들이 잘 보여.'],
    tip:['랑구르원숭이가 나무 위에서 크게 울면 근처에 호랑이가 있다는 뜻이야. 조심해!','늪악어는 물가에서 가만히 쉬다가 갑자기 움직여. 너무 가까이 가지 마.','밤 숲에서는 느림보곰을 조심해야 해. 흰개미 집 근처를 좋아하거든.'],
    req:[{pool:['chital','langur'],n:1,say:'점박이사슴이나 랑구르가 숲에 잘 있는지 궁금해. 한 마리 보여 줄래?',rw:{c:320,p:2}},{pool:['tiger','slothbear'],n:1,say:'벵골호랑이나 느림보곰을 만나면 꼭 데려와 줘. 숲을 지키는 데 중요한 기록이야!',rw:{c:600,s:7,hint:1}}]},
  {id:'inbird',reg:'india',hk:'camp',name:'프리야 누나',job:'새 박사',em:'🦚',lk:{skin:0xc89068,shirt:0xe05a8a,pants:0x2a3a6a,hair:0x1a1410,h:1.62,hat:'bun'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'나무 수레 옆 · 날씨 좋은 날',
    hi:['안녕! 나는 인도의 새들을 연구해. 오늘은 공작이 꼬리를 펼칠까?','목도리앵무는 시끄러워서 금방 찾을 수 있어.'],
    tip:['인도공작은 땅에 자주 내려와. 풀밭 가장자리를 살펴봐!','꽃밭에 파란모르몬나비가 오면 날개의 파란 무늬가 반짝여.','돌을 들추면 인도민물게가 옆걸음으로 도망가. 빨리 잡아!'],
    req:[{pool:['parakeet','indkaty'],n:1,say:'목도리앵무나 인도여치를 보여 줄래? 노랫소리를 녹음하고 싶어.',rw:{c:300,p:2}},{pool:['peacock','bluemormon'],n:1,say:'인도공작이나 파란모르몬나비를 만나면 데려와 줘. 정말 아름다운 친구들이야!',rw:{c:540,s:6,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 숲 소리: 낮엔 더운 숲 바람과 꿩·매미, 밤엔 개구리와 부엉이 */
T145.india={d:[['tropic',10,20],['pheasant',18,34],['cicada',16,30]],n:[['frogs',8,16],['scops',16,30]]};
if(window.__dbg)Object.assign(window.__dbg,{IN162});
