/* ================= v1.50.0 새 지역: 보르네오 정글 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게".
   1) 열 번째 지역 '보르네오 정글'. 하늘까지 닿는 거대한 나무(수액 나무), 넓은 흙빛 강가 니파야자, 북쪽 멀리 키나발루산.
   2) 새 친구 13종(그림): 붉은잎원숭이★3 · 말레이곰★4 · 보르네오구름표범★5(밤) · 보르네오피그미코끼리★5 · 라자브룩비단제비나비★3
      · 아틀라스나방★4(밤) · 아틀라스장수풍뎅이★3(밤·수액) · 월리스날개구리★2(밤) · 물왕도마뱀★3 · 아시아아로와나★4 · 할리퀸라스보라★1
      · 아시아숲전갈(돌) · 코뿔새★4(새총). 잠수 친구 2종: 진주구라미★2 · 점박이메기★3.
   3) 캠프: 초록 텐트 + 기둥 위 긴 나무집(롱하우스, 벽에 부딪혀요). 연구원 '아이샤 박사', 강 뱃사공 '다얀 아저씨'.
   4) 작은 구역 2곳: '키나바탕안 강'(코끼리·원숭이·물왕도마뱀), '수액 나무 숲'(장수풍뎅이·나방·날개구리·구름표범).
   지형은 아마존과 같은 열대 정글 규칙을 써요(풀·고사리·덩굴). 저장: 새 칸 없음(저장 v13 그대로). */
const BN150={trees:0,giant:0,nipa:0,house:0,kina:0,err:null};
function err150(e){if(!BN150.err){BN150.err=String(e&&e.stack||e).slice(0,1200);console.warn('v150',e);}}
Object.assign(FIELD_ART,{redleaf:2.813,sunbear:1.747,cloudleopard:2.498,pygmyele:1.652,hornbill:1.493,birdwing:1.575,atlasmoth:1.575,atlasbeetle:0.697,flyingfrog:0.713,monitor:0.384,redarowana:0.323,rasbora:0.421,forestscorp:0.535});
for(const id of['redleaf','sunbear','cloudleopard','pygmyele'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'borneo/flower_a':0.953,'borneo/flower_b':1.208,'borneo/key_main':1.778,'borneo/plant_bush':1.228,'borneo/plant_pond':1.515,'borneo/plant_reeds':1.191,'borneo/plant_scatter':1.373,'borneo/rock':1.237,'borneo/sky_day':2.999,'borneo/sky_night':2.0,'borneo/tex_dirt':1.0,'borneo/tex_grass':1.0,'borneo/tex_riverbed':1.0,'borneo/tree_a':1.094,'borneo/tree_b':0.871,'borneo/tree_bank':1.466,'borneo/tree_c':1.094,'borneo/wind_a':0.918,'borneo/wind_b':1.333,'borneo/wind_c':1.153});
BUSH127.borneo=BUSH127.jungle;

/* 나무: 빽빽한 열대우림 + 길가·숲속 거대한 수액 나무 + 강가 니파야자 */
function bnTrees150(){
  const tr=W.trees;
  try{
    const bad=(x,z,d)=>isWater(x,z)||nearWater(x,z)<2.2||pathDist(x,z)<(d||2.4)||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<22)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<11)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<7;
    for(let i=0;i<9000&&tr.length<230;i++){const x=R(-88,88),z=R(-88,88);if(bad(x,z)||!farFrom(x,z,tr,3.4))continue;addTree(x,z,Math.random()<0.12?'palm':'jt');}
    const cand=shuffle(tr.filter(t=>t.kind==='jt'&&pathDist(t.x,t.z)<16&&pathDist(t.x,t.z)>4)).slice(0,10).concat(shuffle(tr.filter(t=>t.kind==='jt')).slice(0,6));
    for(const o of cand){if(o.giant)continue;o.kind='oak';o.sap=true;o.s=R(2.1,2.5);o.H=R(7.5,9.5);o.rb=0.7;o.rt=0.45;o.giant=true;BN150.giant++;}
    // 강가 니파야자: 물가 바로 옆에 낮게
    for(let i=0;i<4000&&BN150.nipa<22;i++){const x=R(-86,86),z=R(-86,86),nw=nearWater(x,z);if(isWater(x,z)||nw<1.2||nw>3.4||pathDist(x,z)<2.4||!farFrom(x,z,tr,3))continue;const t=addTree(x,z,'palm');t.H=R(2.6,3.6);BN150.nipa++;}
    BN150.trees=tr.length;
  }catch(e){err150(e);}
}
/* 롱하우스: 기둥 위 긴 나무집 + 앞 베란다 + 나뭇잎 지붕 */
function bnHouse150(mb,x,z){
  try{const y=heightAt(x,z),W2=3.4,D2=1.5,Hw=1.9,fy=y+1.1,wd=0x8a6236,dk=0x4a3220,roof=0x9a8a4a;
    for(let k=-3;k<=3;k++)for(const sz of[-1,1])mb.seg('flat',[x+k*W2/3,y-0.1,z+sz*D2],[x+k*W2/3,fy,z+sz*D2],0.11,dk);
    for(let k=-3;k<=3;k++)mb.seg('flat',[x+k*W2/3,y-0.1,z+D2+1.3],[x+k*W2/3,fy,z+D2+1.3],0.09,dk);
    mb.put('flat',GEO.box,dk,[x,fy,z+0.65],[W2*2+0.4,0.16,D2*2+1.6]);
    mb.put('flat',GEO.box,wd,[x,fy+Hw/2,z-D2],[W2*2,Hw,0.14]);mb.put('flat',GEO.box,wd,[x-W2,fy+Hw/2,z],[0.14,Hw,D2*2]);mb.put('flat',GEO.box,wd,[x+W2,fy+Hw/2,z],[0.14,Hw,D2*2]);
    for(const k of[-2,0,2]){mb.put('flat',GEO.box,wd,[x+k*W2/3-0.55,fy+Hw/2,z+D2],[0.7,Hw,0.14]);mb.put('flat',GEO.box,wd,[x+k*W2/3+0.55,fy+Hw/2,z+D2],[0.7,Hw,0.14]);
      mb.put('emit',GEO.box,0xffe0a0,[x+k*W2/3,fy+1.15,z+D2+0.08],[0.36,0.4,0.03]);}
    mb.put('flat',GEO.box,wd,[x,fy+0.5,z+D2+1.3],[W2*2,0.08,0.08]);
    mb.put('flat',new T.CylinderGeometry(0.02,1,1,4,1),roof,[x,fy+Hw+0.55,z],[W2*1.55,1.2,D2*1.9],[0,0.785,0]);
    for(let k=0;k<5;k++)mb.put('flat',GEO.box,dk,[x+W2-0.6,y+0.15+k*0.22,z+D2+1.9+(4-k)*0.22],[0.8,0.06,0.24]);
    BN150.house++;}catch(e){err150(e);}
}
/* 먼 키나발루산: 북쪽 하늘가의 높은 회색 바위산 + 구름 띠 */
function bnKinabalu150(mb){
  try{const cx=-40,cz=-165;
    mb.put('flat',new T.ConeGeometry(1,1,7),new T.Color().setHSL(0.3,0.35,0.26),[cx,8,cz],[70,34,46]);
    for(let k=0;k<7;k++){const hh=R(14,26);mb.put('flat',new T.ConeGeometry(1,1,5),new T.Color().setHSL(0.6,0.05,R(0.42,0.52)),[cx+R(-16,16),26+hh/2,cz+R(-8,8)],[R(4,7),hh,R(4,7)],[0,R(0,3),0]);}
    for(let k=0;k<5;k++)mb.put('flat',GEO.sph,0xf4f8f8,[cx+R(-40,40),R(28,34),cz+R(18,30)],[R(10,16),2.2,R(5,8)]);
    for(let i=0;i<14;i++){const a=R(0,6.283),r=R(130,170);if(Math.sin(a)<-0.6&&Math.abs(Math.cos(a))<0.5)continue;mb.put('flat',GEO.sph,new T.Color().setHSL(0.3,0.4,R(0.2,0.28)),[Math.cos(a)*r,-4,Math.sin(a)*r],[R(20,30),R(10,16),R(16,24)]);}
    BN150.kina=1;}catch(e){err150(e);}
}
/* 작은 구역 */
ZONES19.borneo=[{gates:[{to:1,x:-72,z:60},{to:2,x:70,z:30}]},
  {n:'키나바탕안 강',d:'넓은 흙빛 강이 굽이굽이 흐르는 곳. 아침마다 피그미코끼리 가족이 강가로 물을 마시러 와요',ox:150,oz:140,river:{a:9,b:5,c:-4,f1:24,f2:9,ph:1.2,w:5.2},pond:{x:30,z:-36,r:10},camp:[-40,-36],air:[48,-52],
    hills:[[-46,30,14,2.4],[40,40,12,2]],boost:{pygmyele:3,redleaf:2.5,monitor:2.5,redarowana:2,birdwing:2,hornbill:1.6},rare:1.3,
    secrets:[[-50,50,'강가의 코끼리 발자국'],[52,-10,'물에 잠긴 고목']],gates:[{to:0,x:-72,z:-60}]},
  {n:'수액 나무 숲',d:'밤이면 거대한 나무 수액에 장수풍뎅이가 모이고, 아틀라스나방이 불빛처럼 날아다녀요',ox:-150,oz:140,river:null,pond:{x:-20,z:30,r:9},camp:[30,-40],air:[-48,-52],
    hills:[[-30,-20,18,3],[30,20,16,3.2],[-50,40,12,2.4]],boost:{atlasbeetle:3,atlasmoth:2.6,flyingfrog:2.5,cloudleopard:1.8,sunbear:1.6,forestscorp:1.5},rare:1.3,
    secrets:[[-10,-60,'수액이 가장 많이 흐르는 나무'],[56,50,'빛나는 버섯 통나무']],gates:[{to:0,x:72,z:-30}]}];
/* 캠프 사람들 */
{const add=[
  {id:'bnscience',reg:'borneo',hk:'camp',name:'아이샤 박사',job:'열대우림 연구원',em:'🦧',lk:{skin:0x9a6a42,shirt:0x2a7a5a,pants:0xc8b890,hair:0x1a1210,h:1.62,hat:'safari'},
    when:(n,r)=>n||r?'in':'yard',where:'열대우림 연구 캠프 · 낮엔 마당, 밤·비엔 롱하우스 안',
    hi:['보르네오에 온 걸 환영해요! 이 숲은 1억 년도 넘은 세상에서 가장 오래된 숲이에요.','숲 꼭대기에는 땅에 한 번도 내려오지 않는 동물도 살아요.'],
    tip:['장수풍뎅이는 밤에 거대한 나무 수액에 모여요.','월리스날개구리는 비 오는 밤에 강가 나무에서 미끄러져 날아요.','구름표범은 밤에만 나와요. 가까이 가면 위험해요!'],
    req:[{pool:['redleaf','rasbora'],n:1,say:'강가 친구들을 세고 있어요. 붉은잎원숭이나 라스보라 한 마리!',rw:{c:320,p:2}},{pool:['atlasbeetle','atlasmoth'],n:1,say:'밤 숲의 거인들, 아틀라스장수풍뎅이나 아틀라스나방을 기록하고 싶어요!',rw:{c:480,s:6,hint:1}}]},
  {id:'bnboat',reg:'borneo',hk:'camp',name:'다얀 아저씨',job:'강 뱃사공',em:'🛶',lk:{skin:0x7a4a2a,shirt:0xd84a3a,pants:0x3a3a2a,hair:0x1a1a1a,h:1.7,hat:'straw'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'열대우림 연구 캠프 마당 · 날씨 좋은 날',
    hi:['슬라맛 다탕! 우리 말로 "어서 와"란다.','이 강을 배로 따라가면 코끼리 가족을 만날 수 있지.'],
    tip:['물왕도마뱀은 강가 바위에서 해바라기를 해.','코뿔새는 높이 날아. 새총으로 맞혀야 한단다.','아로와나는 강 깊은 곳에 사는 귀한 물고기야.'],
    req:[{pool:['monitor','birdwing'],n:1,say:'강가에서 물왕도마뱀이나 초록 나비를 데려와 주렴.',rw:{c:340,p:2}},{pool:['pygmyele','hornbill'],n:1,say:'숲에서 가장 멋진 친구, 코끼리나 코뿔새를 보고 싶구나.',rw:{c:520,s:8,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
if(window.__dbg)Object.assign(window.__dbg,{BN150});
