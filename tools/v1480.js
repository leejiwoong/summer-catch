/* ================= v1.48.0 새 지역: 갈라파고스 제도 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게".
   1) 여덟 번째 지역 '갈라파고스 제도'(에콰도르). 검은 용암 들판, 하얀 모래 석호, 선인장 나무, 큰 화산, 먼 섬들.
   2) 새 친구 13종(그림): 갈라파고스땅거북★4 · 바다이구아나★2 · 육지이구아나★2 · 바다사자★3 · 용암도마뱀★1 · 샐리라이트풋게(돌)
      · 무지개메뚜기★1 · 왕엔젤피시★2 · 푸른발부비새★2 · 다윈핀치★1 · 카리브홍학★2 · 큰군함조★3(새총) · 갈라파고스매★4(새총).
      잠수 친구 2종: 푸른바다거북★3 · 노랑꼬리쥐돔★1.
   3) 나무: 부채선인장 나무, 하얀 팔로산토, 석호 가의 맹그로브(모두 부딪혀요).
   4) 캠프: 파란 텐트 + 하얀 섬 연구소(벽에 부딪혀요) + 땅거북 울타리. 연구원 '루시아 박사', 공원 지킴이 '마테오 아저씨'.
   5) 작은 구역 2곳: '용암 해안'(바다이구아나·라이트풋게·부비새), '거북 고지대'(땅거북·핀치·매).
   저장: 새 칸 없음(저장 v13 그대로). */
const GP148={cactus:0,palo:0,mangrove:0,islands:0,station:0,pen:0,err:null};
function err148(e){if(!GP148.err){GP148.err=String(e&&e.stack||e).slice(0,1200);console.warn('v148',e);}}
Object.assign(FIELD_ART,{gtortoise:0.707,mariguana:0.384,landiguana:0.384,sealion:3.531,booby:1.538,frigate:1.835,finch:2.098,lavalizard:0.346,lightfoot:1.484,amflamingo:1.51,galhawk:1.835,paintlocust:0.508,kingangel:0.522});
for(const id of['sealion'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'galapagos/flower_a':1.096,'galapagos/flower_b':1.177,'galapagos/key_main':1.778,'galapagos/plant_bush':1.252,'galapagos/plant_pond':1.373,'galapagos/plant_reeds':1.277,'galapagos/plant_scatter':0.996,'galapagos/rock':1.344,'galapagos/sky_day':2.999,'galapagos/sky_night':2.999,'galapagos/tex_dirt':1.0,'galapagos/tex_grass':1.0,'galapagos/tex_riverbed':1.0,'galapagos/tree_a':0.584,'galapagos/tree_b':1.379,'galapagos/tree_bank':1.466,'galapagos/tree_c':1.5,'galapagos/wind_a':2.306,'galapagos/wind_b':1.128,'galapagos/wind_c':0.812});

/* 섬 나무: 부채선인장 나무 · 팔로산토 · 맹그로브 (모두 줄기에 부딪혀요) */
function gpTrees148(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||pathDist(x,z)<2.4||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    const mb=new MB();
    const lag=(x,z)=>Math.hypot(x-POND.x,z-POND.z)-POND.r;
    // 맹그로브: 석호 가장자리
    for(let i=0;i<3000&&GP148.mangrove<14;i++){const a=R(0,6.283),r=POND.r+R(0.6,3.2),x=POND.x+Math.cos(a)*r,z=POND.z+Math.sin(a)*r;if(isWater(x,z)||bad(x,z)||!farFrom(x,z,tr,3.4))continue;
      const y=heightAt(x,z),s=R(0.8,1.15),H=2.6*s;
      for(let k=0;k<5;k++){const b=k/5*6.283+R(-0.3,0.3);mb.seg('flat',[x+Math.cos(b)*0.9*s,y-0.1,z+Math.sin(b)*0.9*s],[x,y+0.9*s,z],0.06*s,0x5a4a3a);}
      mb.seg('flat',[x,y+0.9*s,z],[x,y+H*0.8,z],0.12*s,0x5a4a3a);
      for(let k=0;k<4;k++){const b=k/4*6.283+R(-0.4,0.4),rr=R(0.5,0.9)*s;mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.27,0.32),R(0.4,0.55),R(0.2,0.27)),[x+Math.cos(b)*rr,y+H*R(0.8,0.95),z+Math.sin(b)*rr],[R(0.9,1.3)*s,R(0.55,0.75)*s,R(0.9,1.3)*s]);}
      tr.push({x,z,y,s,H,kind:'mangrove',rb:0.25,rt:0.12,sap:false,tx:0,tz:0});GP148.mangrove++;}
    // 부채선인장 나무: 들판 곳곳
    for(let i=0;i<9000&&GP148.cactus<38;i++){const x=R(-86,86),z=R(-86,86);if(bad(x,z)||lag(x,z)<4||!farFrom(x,z,tr,4.2))continue;
      const y=heightAt(x,z),s=R(0.8,1.3),H=3.2*s,bark=0x8a6a4a;
      mb.seg('flat',[x,y-0.1,z],[x,y+H*0.55,z],0.16*s,bark);
      const pads=[];for(let k=0;k<7;k++){const b=R(0,6.283),rr=R(0.2,0.75)*s,py=y+H*R(0.55,1.0);pads.push([x+Math.cos(b)*rr,py,z+Math.sin(b)*rr,b]);}
      pads.forEach(p=>{mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.24,0.3),R(0.35,0.5),R(0.3,0.4)),[p[0],p[1],p[2]],[0.42*s,0.55*s,0.12*s],[R(-0.4,0.4),p[3],R(-0.3,0.3)]);
        if(Math.random()<0.35)mb.put('flat',GEO.sph,0xf2d23a,[p[0],p[1]+0.5*s,p[2]],[0.09*s,0.09*s,0.09*s]);});
      tr.push({x,z,y,s,H,kind:'cactus',rb:0.2,rt:0.12,sap:false,tx:0,tz:0});GP148.cactus++;}
    // 팔로산토: 하얀 줄기, 잎이 적은 가지 나무
    for(let i=0;i<9000&&GP148.palo<26;i++){const x=R(-86,86),z=R(-86,86);if(bad(x,z)||lag(x,z)<5||!farFrom(x,z,tr,4.5))continue;
      const y=heightAt(x,z),s=R(0.85,1.25),H=3.6*s,wb=0xd8d4c8;
      mb.seg('flat',[x,y-0.1,z],[x,y+H*0.5,z],0.13*s,wb);
      for(let k=0;k<4;k++){const b=k/4*6.283+R(-0.5,0.5),ex=x+Math.cos(b)*R(0.8,1.4)*s,ez=z+Math.sin(b)*R(0.8,1.4)*s,ey=y+H*R(0.85,1.05);
        mb.seg('flat',[x,y+H*0.5,z],[ex,ey,ez],0.07*s,wb);
        if(Math.random()<0.6)mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.2,0.26),R(0.3,0.45),R(0.38,0.48)),[ex,ey+0.15,ez],[0.45*s,0.3*s,0.45*s]);}
      tr.push({x,z,y,s,H,kind:'palo',rb:0.16,rt:0.08,sap:false,tx:0,tz:0});GP148.palo++;}
    const vm=mb.build();vm.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});world.add(vm);
  }catch(e){err148(e);}
}
/* 섬 연구소: 하얀 벽, 파란 지붕, 태양광 판 */
function gpStation148(mb,x,z){
  try{const y=heightAt(x,z),W2=2.2,D2=1.7,Hw=2.2,wall=0xf2f0ea;
    mb.put('flat',GEO.box,0x6a625a,[x,y+0.2,z],[W2*2+0.4,0.4,D2*2+0.4]);
    mb.put('flat',GEO.box,wall,[x,y+0.4+Hw/2,z-D2],[W2*2,Hw,0.18]);mb.put('flat',GEO.box,wall,[x-W2,y+0.4+Hw/2,z],[0.18,Hw,D2*2]);mb.put('flat',GEO.box,wall,[x+W2,y+0.4+Hw/2,z],[0.18,Hw,D2*2]);
    mb.put('flat',GEO.box,wall,[x-W2*0.6,y+0.4+Hw/2,z+D2],[W2*0.8,Hw,0.18]);mb.put('flat',GEO.box,wall,[x+W2*0.6,y+0.4+Hw/2,z+D2],[W2*0.8,Hw,0.18]);mb.put('flat',GEO.box,wall,[x,y+0.4+Hw-0.35,z+D2],[W2*0.45,0.7,0.18]);
    mb.put('flat',GEO.box,0x2a6a9a,[x,y+0.4+0.8,z+D2+0.02],[0.9,1.6,0.06]);
    mb.put('emit',GEO.box,0xffe8b0,[x-W2*0.6,y+1.6,z+D2+0.11],[0.7,0.5,0.04]);mb.put('emit',GEO.box,0xffe8b0,[x+W2*0.6,y+1.6,z+D2+0.11],[0.7,0.5,0.04]);
    mb.put('flat',GEO.box,0x2a7ab0,[x,y+0.4+Hw+0.12,z],[W2*2+0.6,0.24,D2*2+0.6]);
    mb.put('flat',GEO.box,0x1a2a4a,[x-0.8,y+0.4+Hw+0.4,z-0.4],[1.4,0.06,1.0],[0.3,0,0]);mb.put('flat',GEO.box,0x1a2a4a,[x+0.8,y+0.4+Hw+0.4,z-0.4],[1.4,0.06,1.0],[0.3,0,0]);
    mb.seg('flat',[x+W2+0.6,y,z+D2+0.6],[x+W2+0.6,y+1.4,z+D2+0.6],0.05,0x6a4a32);mb.put('flat',GEO.box,0xe8dcc0,[x+W2+0.6,y+1.5,z+D2+0.6],[0.9,0.5,0.06]);
    GP148.station++;}catch(e){err148(e);}
}
/* 땅거북 울타리: 낮은 돌담 동그라미 + 물그릇 */
function gpPen148(mb,x,z){
  try{const n=16;for(let i=0;i<n;i++){if(i===0||i===1)continue;const a=i/n*6.283,px=x+Math.cos(a)*3.2,pz=z+Math.sin(a)*3.2,py=heightAt(px,pz);
      mb.put('flat',GEO.box,i%2?0x3a3634:0x4a4442,[px,py+0.25,pz],[1.3,0.5,0.45],[0,-a+1.571,0]);W.solids.push({x:px,z:pz,hx:0.6,hz:0.3,ry:-a+1.571});}
    const y=heightAt(x,z);mb.put('flat',new T.CylinderGeometry(1,1,1,10),0x8a8a86,[x,y+0.12,z],[0.7,0.24,0.7]);mb.put('flat',new T.CylinderGeometry(1,1,1,10),0x5ad8d0,[x,y+0.25,z],[0.58,0.02,0.58]);
    GP148.pen++;}catch(e){err148(e);}
}
/* 먼 섬들: 바다 위 검은 화산섬, 꼭대기에 초록 */
function gpIslands148(mb){
  try{let n=0;for(let i=0;i<16;i++){const a=i/16*6.283+R(-0.12,0.12),r=R(130,175),px=Math.cos(a)*r,pz=Math.sin(a)*r;if(Math.random()<0.25)continue;
    const hh=R(16,40),rr=hh*R(1.1,1.6);mb.put('flat',new T.ConeGeometry(1,1,8),new T.Color().setHSL(0.06,0.08,R(0.18,0.26)),[px,hh/2-6,pz],[rr,hh,rr],[0,R(0,3),0]);
    mb.put('flat',new T.ConeGeometry(1,1,8),new T.Color().setHSL(0.24,0.35,R(0.3,0.36)),[px,hh*0.62-6,pz],[rr*0.55,hh*0.6,rr*0.55],[0,R(0,3),0]);n++;}GP148.islands=n;}catch(e){err148(e);}
}
/* 작은 구역 */
ZONES19.galapagos=[{gates:[{to:1,x:60,z:-72},{to:2,x:-72,z:-20}]},
  {n:'용암 해안',d:'검은 용암이 바다까지 흘러내린 해안. 바다이구아나가 햇볕을 쬐고 빨간 게가 바위 위를 달려요',ox:150,oz:-140,river:{a:6,b:3,c:10,f1:20,f2:8,ph:0.4,w:2.6},pond:{x:-10,z:-14,r:24},camp:[40,44],air:[-48,52],
    hills:[[-50,30,16,2.5],[46,-40,14,2]],boost:{mariguana:3,lightfoot:3,booby:2.5,sealion:2,kingangel:2,frigate:1.6},rare:1.3,
    secrets:[[-46,-52,'용암 터널 입구'],[50,10,'바다사자 낮잠 해변']],gates:[{to:0,x:60,z:72}]},
  {n:'거북 고지대',d:'안개가 자주 끼는 초록 고지대. 커다란 땅거북이 진흙 웅덩이에서 쉬어요',ox:-150,oz:-30,river:null,pond:{x:30,z:40,r:9},camp:[-20,40],air:[46,52],
    hills:[[-30,-20,18,4],[20,-40,16,3.5],[-50,20,12,3],[50,0,12,2.5]],boost:{gtortoise:3,finch:2.5,galhawk:2.5,landiguana:2,paintlocust:1.8,lavalizard:1.6},rare:1.3,
    secrets:[[-10,-62,'백 살 거북의 쉼터'],[56,-50,'핀치 부리 바위']],gates:[{to:0,x:72,z:-20}]}];
/* 캠프 사람들 */
{const add=[
  {id:'gpscience',reg:'galapagos',hk:'camp',name:'루시아 박사',job:'섬 생물학자',em:'🐢',lk:{skin:0xd8a880,shirt:0x2a7ab0,pants:0xc8b890,hair:0x2a1a12,h:1.66,hat:'cap'},
    when:(n,r)=>n||r?'in':'yard',where:'섬 연구 캠프 · 낮엔 마당, 밤·비엔 연구소 안',
    hi:['갈라파고스에 온 걸 환영해요! 여기 동물들은 사람을 별로 무서워하지 않아요.','다윈 아저씨도 이 섬에서 핀치를 관찰했대요.'],
    tip:['땅거북은 아주 느리지만 힘이 세요. 울타리 안 거북에게 물을 갈아 줘요.','바다이구아나는 아침에 검은 바위에서 몸을 데워요.','하늘 높이 나는 군함조와 매는 새총으로 맞혀야 잡을 수 있어요.'],
    req:[{pool:['finch','lavalizard'],n:1,say:'섬의 작은 친구를 세고 있어요. 다윈핀치나 용암도마뱀 한 마리!',rw:{c:280,p:2}},{pool:['gtortoise','mariguana'],n:1,say:'갈라파고스의 대표 친구를 기록하고 싶어요. 땅거북이나 바다이구아나를 보여 줘요!',rw:{c:440,s:6,hint:1}}]},
  {id:'gpranger',reg:'galapagos',hk:'camp',name:'마테오 아저씨',job:'국립공원 지킴이',em:'🌋',lk:{skin:0xb88a68,shirt:0x6a7a3a,pants:0x4a4232,hair:0x1a1a1a,h:1.74,hat:'ranger'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'섬 연구 캠프 마당 · 날씨 좋은 날',
    hi:['안녕! 이 섬은 화산이 만든 땅이란다.','동물을 만지지 말고 눈으로 먼저 보렴. 그게 섬의 약속이야.'],
    tip:['파란 발을 가진 새를 보면 춤추는 걸 기다려 보렴.','석호 깊은 곳에는 푸른바다거북이 헤엄친단다. 잠수해서 찾아보렴.','샐리라이트풋게는 물가 바위 밑에 숨어 있어.'],
    req:[{pool:['lightfoot','booby'],n:1,say:'빨간 게나 파란 발 새를 보여 주렴. 해안 조사 중이란다.',rw:{c:300,p:2}},{pool:['frigate','galhawk'],n:1,say:'하늘의 큰 새를 기록하고 싶구나. 새총으로 군함조나 매를 맞혀 보렴.',rw:{c:460,s:6,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
if(window.__dbg)Object.assign(window.__dbg,{GP148});
