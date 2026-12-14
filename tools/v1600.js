/* ================= v1.60.0 새 지역: 쓰촨 대나무 숲 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 이번에는 판다가 사는 중국 쓰촨의 안개 낀 대나무 산골이에요.
   1) 열다섯 번째 지역 '쓰촨 대나무 숲'. 북쪽에 안개 낀 높은 산, 산비탈의 넓은잎나무 숲, 들판 곳곳의 대나무 숲(줄기에 부딪혀요),
      맑은 계곡물과 계곡 연못.
   2) 새 친구 15종(그림): 자이언트판다★5 · 레서판다★3 · 황금들창코원숭이★4 · 타킨★3 · 대나무쥐★2(밤) · 붉은큰날다람쥐★3(밤)
      · 중국장수도롱뇽★4(밤) · 부탄영광나비★4 · 대나무메뚜기★1 · 대나무대벌레★2 · 호프사슴벌레★3(밤) · 중국철갑상어★4 · 털게(돌)
      · 금계★3 · 붉은부리파랑까치★2. 잠수 친구 2종: 야어★2 · 연지어★4.
   3) 캠프: 연구 텐트 + 판다 연구소(벽에 부딪혀요) + 대나무 먹이 단(부딪혀요). 판다 수의사 '린 언니', 산골 안내인 '왕 할아버지'.
   4) 작은 구역 2곳: '판다 계곡'(판다·레서판다·대나무쥐·금계), '안개 산골짜기'(원숭이·타킨·장수도롱뇽·철갑상어·부탄영광나비).
   저장: 새 칸 없음(저장 v13 그대로). */
const SC160={bamboo:0,groves:0,forest:0,oak:0,station:0,platform:0,horizon:0,err:null};
function err160(e){if(!SC160.err){SC160.err=String(e&&e.stack||e).slice(0,1200);console.warn('v160',e);}}
const SC_HILLS=[[62,-12,16,2.2],[-14,34,12,1.4],[-58,-6,14,2.0],[26,62,12,1.2]];
Object.assign(FIELD_ART,{panda:1.747,redpanda:2.098,goldmonkey:2.813,takin:1.316,giantsal:0.358,bamboorat:1.641,redflysq:3.16,bhutan:1.484,bamlocust:0.476,bamstick:0.551,hopei:0.679,sturgeon:0.323,mitten:1.484,goldpheas:1.476,bluemag:1.476});
for(const id of['panda','redpanda','goldmonkey','takin','bamboorat'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'sichuan/flower_a':1.28,'sichuan/flower_b':1.085,'sichuan/key_main':1.778,'sichuan/plant_bush':1.034,'sichuan/plant_pond':1.231,'sichuan/plant_reeds':1.277,'sichuan/plant_scatter':1.407,'sichuan/rock':1.344,'sichuan/sky_day':3.0,'sichuan/sky_night':3.0,'sichuan/tex_dirt':1.0,'sichuan/tex_grass':1.0,'sichuan/tex_riverbed':1.0,'sichuan/tree_a':0.59,'sichuan/tree_b':0.428,'sichuan/tree_bank':1.097,'sichuan/tree_c':1.071,'sichuan/wind_a':1.128,'sichuan/wind_b':2.306,'sichuan/wind_c':1.506});
BUSH127.sichuan=[0x4a8a3a,0x5a9a42,0x3a7a32];
/* 그림 배치: 가장자리에 대나무 그림이 빽빽하고 소나무가 조금 */
AW.sichuan={trees:[['tree_a',.45],['tree_b',.35],['tree_c',.2]],th:[7,11],tin:5,bh:[4,6],reeds:[1.0,1.6],pond:[0.5,0.8],fl:[0.45,0.75],bush:[0.8,1.2],sc:[0.6,1.0],rock:[1.0,2.0],nf:56,nb:30,ns:70,nr:26,wz:[0.24,0.2,0.18]};

/* 쓰촨 나무: 북쪽 산비탈 넓은잎나무 숲(+수액 참나무) + 들판 곳곳의 대나무 숲(초록 줄기 + 마디 + 잎 뭉치, 덤불마다 부딪혀요) */
function scTrees160(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    for(let i=0;i<9000&&SC160.forest<90;i++){const x=R(-86,86),z=R(-88,-30);if(bad(x,z)||!farFrom(x,z,tr,3.8))continue;addTree(x,z,'n');SC160.forest++;}
    for(let i=0;i<3000&&SC160.forest<120;i++){const x=R(-86,86),z=R(-30,86);if(bad(x,z)||!farFrom(x,z,tr,7))continue;addTree(x,z,'n');SC160.forest++;}
    const cand=tr.filter(t=>!t.sap&&pathDist(t.x,t.z)>3).sort((p,q)=>pathDist(p.x,p.z)-pathDist(q.x,q.z)).slice(0,10);/* 길에서 가까운 나무 10그루를 수액 참나무로 */
    for(const o of cand){if(o.sap)continue;o.kind='oak';o.sap=true;o.s=1.5;o.H=3.2;o.rb=0.42;o.rt=0.3;SC160.oak++;}
    const mb=new MB(),cl=[];
    const culm=(x,z,s)=>{const y=heightAt(x,z),H=R(5.5,8.5)*s,lx=R(-0.6,0.6)*s,lz=R(-0.6,0.6)*s,col=new T.Color().setHSL(R(0.22,0.27),R(0.45,0.6),R(0.32,0.42)),r=R(0.06,0.09)*s;
      const mx=x+lx*0.3,mz=z+lz*0.3,tx=x+lx,tz=z+lz;
      mb.seg('flat',[x,y-0.1,z],[mx,y+H*0.55,mz],r,col);mb.seg('flat',[mx,y+H*0.55,mz],[tx,y+H,tz],r*0.8,col);
      for(let k=1;k<4;k++){const f=k*0.18,px=x+(mx-x)*f/0.55,pz=z+(mz-z)*f/0.55;mb.put('flat',GEO.box,0xd8d8a0,[px,y+H*f,pz],[r*2.6,0.05,r*2.6]);}
      for(let k=0;k<4;k++){const f=0.62+k*0.11,px=x+lx*f+R(-0.5,0.5)*s,pz=z+lz*f+R(-0.5,0.5)*s;
        mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.24,0.3),R(0.45,0.6),R(0.26,0.36)),[px,y+H*f,pz],[R(0.7,1.1)*s,R(0.22,0.34)*s,R(0.7,1.1)*s],[R(-0.3,0.3),R(0,3),R(-0.3,0.3)]);}
      SC160.bamboo++;};
    const clump=(x,z)=>{const n=Math.round(R(5,8)),s=R(0.85,1.15);for(let k=0;k<n;k++){const a=R(0,6.283),rr=R(0,0.45);culm(x+Math.cos(a)*rr,z+Math.sin(a)*rr,s);}
      W.solids.push({x,z,hx:0.55,hz:0.55,ry:0});cl.push({x,z});};
    for(let g=0,tries=0;g<12&&tries<400;tries++){const gx=R(-78,78),gz=R(-40,80);if(bad(gx,gz)||!farFrom(gx,gz,cl,14))continue;
      let n=0;for(let i=0;i<60&&n<7;i++){const a=R(0,6.283),r=Math.sqrt(Math.random())*7,x=gx+Math.cos(a)*r,z=gz+Math.sin(a)*r;
        if(Math.abs(x)>86||Math.abs(z)>86||bad(x,z)||!farFrom(x,z,cl,2.4)||!farFrom(x,z,tr,2.4))continue;clump(x,z);n++;}
      if(n)SC160.groves++;g++;}
    const vm=mb.build();vm.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});world.add(vm);W.bamboo160=cl;
  }catch(e){err160(e);}
}
/* 판다 연구소: 하얀 벽 + 회색 기와지붕(끝이 살짝 들린) + 빨간 문 + 둥근 판다 간판 (부딪혀요) */
function scStation160(mb,x,z){
  try{const y=heightAt(x,z),W2=2.4,D2=1.9,Hw=2.3,wall=0xf2efe6,post=0x8a2a22;
    mb.put('flat',GEO.box,0x8a8a82,[x,y+0.1,z],[W2*2+0.4,0.3,D2*2+0.4]);
    mb.put('flat',GEO.box,wall,[x,y+Hw/2+0.2,z-D2],[W2*2,Hw,0.16]);mb.put('flat',GEO.box,wall,[x-W2,y+Hw/2+0.2,z],[0.16,Hw,D2*2]);mb.put('flat',GEO.box,wall,[x+W2,y+Hw/2+0.2,z],[0.16,Hw,D2*2]);
    mb.put('flat',GEO.box,wall,[x-W2*0.62,y+Hw/2+0.2,z+D2],[W2*0.76,Hw,0.16]);mb.put('flat',GEO.box,wall,[x+W2*0.62,y+Hw/2+0.2,z+D2],[W2*0.76,Hw,0.16]);mb.put('flat',GEO.box,wall,[x,y+Hw-0.1,z+D2],[W2*0.5,0.6,0.16]);
    mb.put('flat',GEO.box,0xb02a22,[x,y+0.95,z+D2+0.02],[0.95,1.5,0.06]);
    for(const dx of[-W2,W2])for(const dz of[-D2,D2])mb.seg('flat',[x+dx,y+0.2,z+dz],[x+dx,y+Hw+0.2,z+dz],0.11,post);
    mb.put('emit',GEO.box,0xffe8b0,[x-W2*0.62,y+1.5,z+D2+0.1],[0.7,0.45,0.04]);mb.put('emit',GEO.box,0xffe8b0,[x+W2*0.62,y+1.5,z+D2+0.1],[0.7,0.45,0.04]);
    mb.put('flat',new T.CylinderGeometry(0.02,1,1,4,1),0x4a4e54,[x,y+Hw+0.75,z],[W2*1.95,1.1,D2*1.95],[0,0.785,0]);
    for(const [dx,dz] of[[-1,-1],[1,-1],[-1,1],[1,1]])mb.put('flat',GEO.box,0x4a4e54,[x+dx*(W2+0.45),y+Hw+0.42,z+dz*(D2+0.45)],[0.5,0.08,0.18],[0,Math.atan2(dx,dz),0.35*dx]);
    const sx=x+W2+0.7,sz=z+D2+0.7;mb.seg('flat',[sx,y,sz],[sx,y+1.6,sz],0.05,0x6a4a32);
    mb.put('flat',new T.CylinderGeometry(1,1,1,16),0xffffff,[sx,y+1.85,sz],[0.42,0.05,0.42],[Math.PI/2,0,0]);
    for(const ex of[-0.14,0.14])mb.put('flat',GEO.sph,0x1a1a1a,[sx+ex,y+1.9,sz+0.04],[0.08,0.1,0.03]);
    for(const ex of[-0.3,0.3])mb.put('flat',GEO.sph,0x1a1a1a,[sx+ex,y+2.18,sz],[0.12,0.12,0.05]);
    W.solids.push({x,z,hx:W2+0.3,hz:D2+0.3,ry:0});SC160.station++;}catch(e){err160(e);}
}
/* 대나무 먹이 단: 기둥 넷 위 나무판 + 대나무 다발 + 사다리 (부딪혀요) */
function scPlatform160(mb,x,z){
  try{const y=heightAt(x,z),h=1.2,wood=0x8a6a42,bam=0x7aa64a;
    for(const [dx,dz] of[[-1,-1],[1,-1],[-1,1],[1,1]])mb.seg('flat',[x+dx*1.1,y-0.2,z+dz*1.1],[x+dx*1.1,y+h,z+dz*1.1],0.08,bam);
    mb.put('flat',GEO.box,wood,[x,y+h,z],[2.5,0.12,2.5]);
    for(let k=0;k<9;k++){const a=k*0.18-0.7;mb.seg('flat',[x-1.0,y+h+0.12+(k%3)*0.1,z+a],[x+1.0,y+h+0.12+(k%3)*0.1,z+a+0.1],0.05,k%2?bam:0x9ab85a);}
    for(let k=0;k<4;k++)mb.put('flat',GEO.sph,0x5a9a3a,[x+R(-0.8,0.8),y+h+0.45,z+R(-0.6,0.6)],[0.45,0.18,0.35]);
    for(const sd of[-0.3,0.3])mb.seg('flat',[x+sd,y,z+1.8],[x+sd,y+h,z+1.2],0.04,bam);
    for(let k=1;k<4;k++)mb.seg('flat',[x-0.3,y+k*0.3,z+1.8-k*0.15],[x+0.3,y+k*0.3,z+1.8-k*0.15],0.03,bam);
    W.solids.push({x,z,hx:1.3,hz:1.3,ry:0});SC160.platform++;}catch(e){err160(e);}
}
/* 먼 풍경: 북쪽으로 안개 낀 뾰족한 산이 겹겹이, 둘레에는 낮은 초록 산 */
function scHorizon160(mb){
  try{for(let i=0;i<48;i++){const a=i/48*6.283+R(-0.04,0.04),r=R(125,175),px=Math.cos(a)*r,pz=Math.sin(a)*r,north=pz<-40;
      const hh=north?R(40,80):R(14,30),rr=north?R(22,36):R(26,44);
      mb.put('flat',new T.ConeGeometry(1,1,7),new T.Color().setHSL(R(0.3,0.38),north?0.16:0.28,north?R(0.42,0.52):R(0.3,0.38)),[px,hh/2-4,pz],[rr,hh,rr*R(0.7,1)],[0,R(0,3),0]);SC160.horizon++;}
  }catch(e){err160(e);}
}
/* 작은 구역 */
ZONES19.sichuan=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-24}]},
  {n:'판다 계곡',d:'대나무가 빽빽한 조용한 골짜기. 운이 좋으면 대나무를 오독오독 씹는 자이언트판다를 만날 수 있어요',ox:160,oz:-120,river:{a:6,b:3,c:-28,f1:18,f2:7,ph:0.3,w:2.4},pond:{x:22,z:-6,r:12},camp:[40,44],air:[56,56],
    hills:[[-40,-30,14,1.4],[44,-20,12,1.0]],boost:{panda:3,redpanda:3,bamboorat:2.5,goldpheas:2.5,bamlocust:1.6,bamstick:2},rare:1.3,
    secrets:[[-52,-52,'판다 낮잠 바위'],[60,-40,'가장 굵은 대나무']],gates:[{to:0,x:60,z:72}]},
  {n:'안개 산골짜기',d:'안개가 자욱한 계곡을 따라 맑은 물이 흘러요. 황금들창코원숭이 무리와 타킨이 살고, 물속엔 장수도롱뇽이 숨어 있어요',ox:-140,oz:-90,river:{a:8,b:4,c:10,f1:20,f2:8,ph:0.9,w:3.0},pond:{x:-26,z:30,r:14},camp:[38,40],air:[56,56],
    hills:[[-40,-40,14,1.6],[40,-44,12,1.2]],boost:{goldmonkey:3,takin:3,giantsal:3,sturgeon:2.5,bhutan:2.5,redflysq:2},rare:1.3,
    secrets:[[-56,-56,'구름 폭포'],[58,-10,'원숭이 쉼터 나무']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'scvet',reg:'sichuan',hk:'camp',name:'린 언니',job:'판다 수의사',em:'🐼',lk:{skin:0xe8c4a0,shirt:0xf2f2f2,pants:0x3a4a5a,hair:0x1a1410,h:1.64,hat:'bun'},
    when:(n,r)=>n||r?'in':'yard',where:'판다 연구소 · 낮엔 마당, 밤·비엔 연구소 안',
    hi:['니하오! 여기는 판다의 고향 쓰촨이야. 나는 판다가 건강한지 돌보는 수의사야.','판다는 하루에 대나무를 엄청 많이 먹어. 그래서 대나무 숲이 꼭 있어야 해.'],
    tip:['자이언트판다는 대나무 숲 근처에서 아주 드물게 나타나. 조용히 다가가 봐!','레서판다는 이름은 판다지만 너구리랑 더 닮았어. 꼬리 줄무늬를 세어 봐.','밤에 참나무 수액을 살펴보면 호프사슴벌레가 있을지도 몰라.'],
    req:[{pool:['redpanda','bamboorat'],n:1,say:'건강 검사를 하고 있어. 레서판다나 대나무쥐를 데려와 줄래?',rw:{c:300,p:2}},{pool:['panda','goldmonkey'],n:1,say:'자이언트판다나 황금들창코원숭이를 만나면 꼭 보여 줘! 아주 귀한 친구들이야.',rw:{c:560,s:7,hint:1}}]},
  {id:'scguide',reg:'sichuan',hk:'camp',name:'왕 할아버지',job:'산골 안내인',em:'⛰️',lk:{skin:0xd8b088,shirt:0x2a4a6a,pants:0x2a2a30,hair:0xd8d8d0,h:1.7,hat:'straw'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'대나무 먹이 단 옆 · 날씨 좋은 날',
    hi:['어서 오너라. 이 산에서 칠십 년을 살았단다. 안개 낀 날엔 길을 잘 봐야 해.','저 위 높은 산에는 눈이 녹지 않는 봉우리도 있지.'],
    tip:['장수도롱뇽은 밤에 계곡 물가로 나온단다. 발소리를 죽이렴.','금계는 날기보다 뛰어다니길 좋아해. 숲 가장자리 풀밭을 보렴.','돌을 들추면 털게가 숨어 있을 게다. 집게발 털이 복슬복슬하지.'],
    req:[{pool:['mitten','bamlocust'],n:1,say:'오늘 계곡에 누가 사는지 궁금하구나. 털게나 대나무메뚜기를 보여 주련?',rw:{c:300,p:2}},{pool:['giantsal','takin'],n:1,say:'중국장수도롱뇽이나 타킨을 만나면 데려오렴. 옛날이야기 하나 들려주마.',rw:{c:500,s:6,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 산골 소리: 낮엔 바람과 꿩·뻐꾸기, 밤엔 소쩍새와 개구리 */
T145.sichuan={d:[['forestwind',10,20],['pheasant',18,34],['cuckoo',24,44]],n:[['scops',14,28],['frogs',10,20]]};
if(window.__dbg)Object.assign(window.__dbg,{SC160});
