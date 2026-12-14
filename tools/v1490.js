/* ================= v1.49.0 새 지역: 마다가스카르 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게".
   1) 아홉 번째 지역 '마다가스카르'. 빨간 흙길 양옆으로 늘어선 바오바브 길, 북쪽 숲, 남쪽 가시나무 숲, 먼 회색 돌 칼날 봉우리(칭기).
   2) 새 친구 13종(그림): 호랑꼬리여우원숭이★2 · 베로시파카★3 · 포사★4 · 줄무늬텐렉★1 · 방사거북★3 · 표범카멜레온★2 · 토마토개구리★2
      · 기린목바구미★3 · 혜성나방★4(밤) · 사탄잎꼬리도마뱀붙이(돌) · 마다가스카르무지개고기★1 · 붉은포디★1 · 마다가스카르물수리★5(새총).
      잠수 친구 2종: 마다가스카르시클리드★2 · 무태장어★3.
   3) 캠프: 초록 텐트 + 나무 기둥 위 연구 오두막(벽에 부딪혀요). 연구원 '라나 박사', 마을 길잡이 '페노 아저씨'.
   4) 작은 구역 2곳: '바오바브 길'(바오바브·방사거북·포디), '비 오는 숲'(시파카·카멜레온·토마토개구리·혜성나방).
   저장: 새 칸 없음(저장 v13 그대로). */
const MG149={baobab:0,forest:0,palm:0,spiny:0,tsingy:0,station:0,err:null};
function err149(e){if(!MG149.err){MG149.err=String(e&&e.stack||e).slice(0,1200);console.warn('v149',e);}}
Object.assign(FIELD_ART,{ringtail:2.813,sifaka:2.813,fossa:2.535,tenrec:1.932,radtortoise:0.64,pchameleon:0.309,tomatofrog:0.713,giraffeweevil:0.839,cometmoth:1.575,leaftail:0.406,fody:1.467,fisheagle:1.835,bedotia:0.421});
for(const id of['ringtail','sifaka','fossa','tenrec'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'madagascar/flower_a':0.801,'madagascar/flower_b':1.106,'madagascar/key_main':1.778,'madagascar/plant_bush':1.446,'madagascar/plant_pond':1.438,'madagascar/plant_reeds':0.824,'madagascar/plant_scatter':0.742,'madagascar/rock':0.617,'madagascar/sky_day':2.999,'madagascar/sky_night':2.25,'madagascar/tex_dirt':1.0,'madagascar/tex_grass':1.0,'madagascar/tex_riverbed':1.0,'madagascar/tree_a':1.73,'madagascar/tree_b':1.357,'madagascar/tree_bank':1.381,'madagascar/tree_c':1.219,'madagascar/wind_a':0.824,'madagascar/wind_b':1.067,'madagascar/wind_c':0.906});

/* 나무: 흙길 양옆 바오바브 길 + 북쪽 숲 + 연못가 야자 + 남쪽 가시나무 숲(MB, 부딪혀요) */
function mgTrees149(){
  const tr=W.trees;
  try{
    const bad=(x,z,d)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<(d||2.6)||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<10)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<7;
    // 바오바브 길: 길 양쪽 6~7m 옆에 줄지어
    for(const p of PATHS)for(let k=0;k<p.length-1;k++){const a=p[k],b=p[k+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
      for(let d=6;d<L;d+=13){for(const sd of[-1,1]){const off=R(6,7.2)*sd,x=a[0]+ux*d-uz*off,z=a[1]+uz*d+ux*off;if(bad(x,z,4.5)||!farFrom(x,z,tr,8))continue;addTree(x,z,'baobab');MG149.baobab++;}}}
    for(let i=0;i<3000&&MG149.baobab<22;i++){const x=R(-80,80),z=R(-80,80);if(bad(x,z,5)||!farFrom(x,z,tr,12))continue;addTree(x,z,'baobab');MG149.baobab++;}
    // 북쪽 비 오는 숲
    for(let i=0;i<9000&&MG149.forest<90;i++){const x=R(-88,88),z=R(-90,-32);if(bad(x,z)||!farFrom(x,z,tr,3.6))continue;addTree(x,z,Math.random()<0.3?'n':'jt');MG149.forest++;}
    // 연못가 야자(여행자나무 느낌)
    for(let i=0;i<500&&MG149.palm<10;i++){const a=R(0,6.283),r=R(POND.r+1.5,POND.r+7),x=POND.x+Math.cos(a)*r,z=POND.z+Math.sin(a)*r;if(isWater(x,z)||!farFrom(x,z,tr,3.5))continue;addTree(x,z,'palm');MG149.palm++;}
    // 남쪽 가시나무 숲(알루아우디아): 가늘고 긴 회녹색 줄기 + 가시
    const mb=new MB(),sp=[];
    for(let i=0;i<5000&&sp.length<26;i++){const x=R(-86,86),z=R(36,88);if(bad(x,z)||!farFrom(x,z,tr,4)||!farFrom(x,z,sp,4))continue;sp.push({x,z});}
    sp.forEach(o=>{const y=heightAt(o.x,o.z),n=3+((Math.random()*3)|0);
      for(let k=0;k<n;k++){const a=R(0,6.283),lean=R(0.1,0.35),H=R(3.2,6),tx=o.x+Math.cos(a)*lean*H*0.3,tz=o.z+Math.sin(a)*lean*H*0.3;
        mb.seg('flat',[o.x+Math.cos(a)*0.15,y-0.1,o.z+Math.sin(a)*0.15],[tx,y+H,tz],0.09,new T.Color().setHSL(R(0.22,0.28),0.18,R(0.38,0.46)));
        for(let q=0;q<6;q++){const t=R(0.2,0.95),px=o.x+(tx-o.x)*t,pz=o.z+(tz-o.z)*t,py=y+H*t;mb.put('flat',GEO.sph,new T.Color().setHSL(0.27,0.5,0.3),[px,py,pz],[0.16,0.1,0.16]);}}
      W.solids.push({x:o.x,z:o.z,hx:0.35,hz:0.35,ry:0});});
    MG149.spiny=sp.length;
    const vm=mb.build();vm.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});world.add(vm);
  }catch(e){err149(e);}
}
/* 연구 오두막: 나무 기둥 위 갈색 집 + 풀 지붕 */
function mgStation149(mb,x,z){
  try{const y=heightAt(x,z),W2=2.1,D2=1.6,Hw=2.0,fy=y+0.9,wd=0x8a5a32,dk=0x5a3a22;
    for(const sx of[-1,1])for(const sz of[-1,1])mb.seg('flat',[x+sx*W2,y-0.1,z+sz*D2],[x+sx*W2,fy,z+sz*D2],0.12,dk);
    mb.put('flat',GEO.box,dk,[x,fy,z],[W2*2+0.4,0.18,D2*2+0.6]);
    mb.put('flat',GEO.box,wd,[x,fy+Hw/2,z-D2],[W2*2,Hw,0.16]);mb.put('flat',GEO.box,wd,[x-W2,fy+Hw/2,z],[0.16,Hw,D2*2]);mb.put('flat',GEO.box,wd,[x+W2,fy+Hw/2,z],[0.16,Hw,D2*2]);
    mb.put('flat',GEO.box,wd,[x-W2*0.6,fy+Hw/2,z+D2],[W2*0.8,Hw,0.16]);mb.put('flat',GEO.box,wd,[x+W2*0.6,fy+Hw/2,z+D2],[W2*0.8,Hw,0.16]);mb.put('flat',GEO.box,wd,[x,fy+Hw-0.3,z+D2],[W2*0.45,0.6,0.16]);
    mb.put('emit',GEO.box,0xffe0a0,[x-W2*0.6,fy+1.2,z+D2+0.1],[0.6,0.45,0.04]);mb.put('emit',GEO.box,0xffe0a0,[x+W2*0.6,fy+1.2,z+D2+0.1],[0.6,0.45,0.04]);
    mb.put('flat',new T.ConeGeometry(1,1,4),0xc8a860,[x,fy+Hw+0.7,z],[W2*1.9,1.5,D2*2.3],[0,0.785,0]);
    for(let k=0;k<4;k++)mb.put('flat',GEO.box,dk,[x,y+0.15+k*0.22,z+D2+0.6+(3-k)*0.25],[0.9,0.06,0.28]);
    MG149.station++;}catch(e){err149(e);}
}
/* 먼 칭기: 회색 돌 칼날 봉우리 무리 */
function mgTsingy149(mb){
  try{let n=0;for(let i=0;i<20;i++){const a=i/20*6.283+R(-0.1,0.1),north=Math.sin(a)<0.1;if(!north&&Math.random()<0.5)continue;const r=R(125,165),cx=Math.cos(a)*r,cz=Math.sin(a)*r;
    for(let k=0;k<6;k++){const hh=R(10,26),rr=hh*R(0.18,0.3);mb.put('flat',new T.ConeGeometry(1,1,5),new T.Color().setHSL(0.08,0.06,R(0.45,0.58)),[cx+R(-12,12),hh/2-6,cz+R(-12,12)],[rr,hh,rr],[0,R(0,3),0]);}
    mb.put('flat',GEO.sph,new T.Color().setHSL(0.28,0.4,0.28),[cx,-5,cz],[24,9,18]);n++;}MG149.tsingy=n;}catch(e){err149(e);}
}
/* 작은 구역 */
ZONES19.madagascar=[{gates:[{to:1,x:60,z:-72},{to:2,x:-72,z:-20}]},
  {n:'바오바브 길',d:'해 질 녘이면 하늘이 주황색으로 물드는 바오바브 나무 길. 방사거북이 느릿느릿 길을 건너요',ox:150,oz:-140,river:null,pond:{x:-10,z:-14,r:10},camp:[40,44],air:[-48,52],
    hills:[[-50,30,14,2],[46,-40,12,1.8]],boost:{radtortoise:3,fody:2.5,ringtail:2,tenrec:2,fisheagle:1.6},rare:1.3,
    secrets:[[-46,-52,'사랑하는 바오바브(두 그루가 꼬인 나무)'],[50,10,'천 살 바오바브']],gates:[{to:0,x:60,z:72}]},
  {n:'비 오는 숲',d:'안개 낀 초록 숲. 시파카가 나무 사이를 날듯이 뛰고, 카멜레온이 가지에 붙어 있어요',ox:-150,oz:-30,river:{a:5,b:3,c:8,f1:20,f2:8,ph:0.7,w:2.2},pond:{x:30,z:40,r:9},camp:[-20,40],air:[46,52],
    hills:[[-30,-20,18,3],[20,-40,16,3],[-50,20,12,2.5]],boost:{sifaka:3,pchameleon:3,tomatofrog:2.5,cometmoth:2.5,giraffeweevil:2,fossa:1.6},rare:1.3,
    secrets:[[-10,-62,'폭포 뒤 이끼 바위'],[56,-50,'혜성나방 고치 나무']],gates:[{to:0,x:72,z:-20}]}];
/* 캠프 사람들 */
{const add=[
  {id:'mgscience',reg:'madagascar',hk:'camp',name:'라나 박사',job:'여우원숭이 연구원',em:'🐒',lk:{skin:0x8a5a3a,shirt:0x4a8a3a,pants:0xc8b890,hair:0x1a1210,h:1.64,hat:'safari'},
    when:(n,r)=>n||r?'in':'yard',where:'숲 연구 캠프 · 낮엔 마당, 밤·비엔 오두막 안',
    hi:['마다가스카르에 온 걸 환영해요! 여기 동물들은 거의 다 이 섬에만 살아요.','여우원숭이는 해가 뜨면 배를 내밀고 해바라기를 한답니다.'],
    tip:['카멜레온은 나무줄기에 붙어 있어요. 색이 바뀌어서 잘 안 보여요!','혜성나방은 밤에만 나와요. 꽃밭 근처를 살펴봐요.','포사는 겁이 많지만 너무 가까이 가면 할퀼 수 있어요.'],
    req:[{pool:['ringtail','tenrec'],n:1,say:'숲 친구들을 세고 있어요. 여우원숭이나 텐렉 한 마리!',rw:{c:300,p:2}},{pool:['sifaka','pchameleon'],n:1,say:'춤추는 시파카나 색이 바뀌는 카멜레온을 기록하고 싶어요!',rw:{c:460,s:6,hint:1}}]},
  {id:'mgguide',reg:'madagascar',hk:'camp',name:'페노 아저씨',job:'마을 길잡이',em:'🌳',lk:{skin:0x7a4a2a,shirt:0xd8a040,pants:0x4a3a2a,hair:0x1a1a1a,h:1.72,hat:'straw'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'숲 연구 캠프 마당 · 날씨 좋은 날',
    hi:['살라마! 우리 섬 말로 "안녕"이란다.','바오바브 나무는 몸통에 물을 가득 담고 있어서 "거꾸로 심은 나무"라고 부르지.'],
    tip:['방사거북은 바오바브 길 옆 풀밭을 천천히 걸어 다닌단다.','빨간 포디 새는 풀씨를 좋아해서 무리로 날아와.','물수리는 아주 높이 날아. 새총으로 맞혀야 해.'],
    req:[{pool:['radtortoise','fody'],n:1,say:'별무늬 거북이나 빨간 새를 보여 주렴. 손주가 좋아한단다.',rw:{c:320,p:2}},{pool:['fisheagle','fossa'],n:1,say:'섬에서 가장 센 친구를 보고 싶구나. 물수리나 포사를 데려오렴.',rw:{c:500,s:8,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
if(window.__dbg)Object.assign(window.__dbg,{MG149});
