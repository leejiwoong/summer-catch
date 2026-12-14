/* ================= v1.55.0 새 지역: 제주도 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 여름방학에 많이 가는 우리나라 섬, 제주도를 넣었어요.
   1) 열세 번째 지역 '제주도'. 가운데 높이 솟은 한라산(꼭대기 백록담), 둥근 오름 2개, 까만 현무암 돌담, 노란 유채꽃,
      주황 귤이 달린 귤밭, 바닷가 곰솔, 에메랄드빛 바닷가 물웅덩이, 멀리 성산일출봉과 우도.
   2) 새 친구 13종(그림): 노루★2 · 오소리★3 · 두점박이사슴벌레★4 · 산굴뚝나비★4 · 왕나비★3 · 비바리뱀★4 · 제주도롱뇽(돌)
      · 은어★2 · 애기뿔소똥구리★3 · 팔색조★5 · 긴꼬리딱새★4 · 매★4(새총) · 관박쥐★2. 잠수 친구 2종: 자리돔★1 · 옥돔★3.
   3) 캠프: 탐험 텐트 + 해녀의 집(벽에 부딪혀요) + 돌하르방 한 쌍(부딪혀요) + 귤 상자. 해녀 '순덕 할머니', 귤 농부 '귤밭 삼촌'.
   4) 작은 구역 2곳: '한라산 숲길'(팔색조·두점박이사슴벌레·산굴뚝나비·오소리·긴꼬리딱새), '용암 바닷가'(매·은어·왕나비·관박쥐).
   지형은 갈라파고스와 같은 바닷가 규칙을 쓰되, 높이·땅 색·나무·먼 섬은 제주용으로 따로 그려요. 저장: 새 칸 없음(저장 v13 그대로). */
const JJ155={forest:0,oak:0,pines:0,citrus:0,walls:0,canola:0,house:0,harubang:0,islands:0,err:null};
function err155(e){if(!JJ155.err){JJ155.err=String(e&&e.stack||e).slice(0,1200);console.warn('v155',e);}}
Object.assign(FIELD_ART,{noru:1.369,badger:2.098,pitta:1.528,jflycatcher:1.476,peregrine:1.641,twostag:0.705,sangul:1.566,wangnabi:1.484,bibari:0.156,jsal:0.358,eunieo:0.368,jbat:2.048,aegidung:0.923});
for(const id of['noru','badger'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'jeju/flower_a':1.177,'jeju/flower_b':1.28,'jeju/key_main':1.778,'jeju/plant_bush':1.034,'jeju/plant_pond':1.373,'jeju/plant_reeds':1.277,'jeju/plant_scatter':1.407,'jeju/rock':1.344,'jeju/sky_day':3.0,'jeju/sky_night':3.0,'jeju/tex_dirt':1.0,'jeju/tex_grass':1.0,'jeju/tex_riverbed':1.0,'jeju/tree_a':1.071,'jeju/tree_b':1.5,'jeju/tree_bank':1.5,'jeju/tree_c':1.074,'jeju/wind_a':2.306,'jeju/wind_b':1.506,'jeju/wind_c':0.812});
BUSH127.jeju=[0x4a7a3a,0x5a8a42,0x3e6a32];
/* 그림 배치: 한라산 쪽 숲, 들판엔 유채꽃과 억새, 바위는 까만 현무암 */
AW.jeju={trees:[['tree_a',.4],['tree_b',.35],['tree_c',.25]],th:[6,10],tin:5,bh:[4,6],reeds:[1.0,1.7],pond:[0.5,0.8],fl:[0.5,0.8],bush:[0.8,1.2],sc:[0.6,1.0],rock:[1.0,2.0],nf:60,nb:28,ns:70,nr:24,wz:[0.24,0.22,0.18]};

/* 제주 나무와 돌담: 한라산 숲(보통 나무 + 수액 나오는 참나무, 줄기에 부딪혀요) + 바닷가 곰솔 + 귤밭 + 현무암 돌담 + 유채꽃밭 */
function jjTrees155(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    // 한라산 숲: 산 아래 비탈에 나무를 둥글게 (꼭대기는 비워요)
    for(let i=0;i<9000&&JJ155.forest<110;i++){const a=R(0,6.283),r=R(12,44),x=-50+Math.cos(a)*r,z=-64+Math.sin(a)*r;
      if(Math.abs(x)>88||Math.abs(z)>88||bad(x,z)||!farFrom(x,z,tr,3.6))continue;if(heightAt(x,z)>7.4)continue;addTree(x,z,'n');JJ155.forest++;}
    for(let i=0;i<4000&&JJ155.forest<150;i++){const x=R(-86,86),z=R(-88,-40);if(bad(x,z)||!farFrom(x,z,tr,4.2))continue;if(heightAt(x,z)>7.4)continue;addTree(x,z,'n');JJ155.forest++;}
    const cand=tr.filter(t=>!t.sap&&pathDist(t.x,t.z)>3).sort((p,q)=>pathDist(p.x,p.z)-pathDist(q.x,q.z)).slice(0,12);/* 길에서 가까운 숲 나무 12그루를 수액 참나무로 */
    for(const o of cand){if(o.sap)continue;o.kind='oak';o.sap=true;o.s=1.5;o.H=3.2;o.rb=0.42;o.rt=0.3;JJ155.oak++;}
    addTree(-28,24,'big');
    const mb=new MB();
    // 바닷가 곰솔: 남쪽 바닷가를 따라 굽은 소나무 (줄기에 부딪혀요)
    for(let i=0;i<6000&&JJ155.pines<26;i++){const x=R(-86,86),z=R(56,86);if(bad(x,z)||!farFrom(x,z,tr,4))continue;
      const y=heightAt(x,z),s=R(0.85,1.2),H=R(4,5.5)*s,lean=R(-0.7,0.7),bark=0x7a4a32,tx=x+lean,tz=z+R(-0.3,0.3);
      mb.seg('flat',[x,y-0.1,z],[(x+tx)/2,y+H*0.5,(z+tz)/2],0.17*s,bark);mb.seg('flat',[(x+tx)/2,y+H*0.5,(z+tz)/2],[tx,y+H,tz],0.11*s,bark);
      for(let k=0;k<4;k++){const f=0.5+k*0.15,b=R(0,6.283),rr=R(0.5,1.1)*s,px=x+(tx-x)*f+Math.cos(b)*rr,pz=z+(tz-z)*f+Math.sin(b)*rr,py=y+H*f+0.3;
        mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.3,0.36),R(0.35,0.5),R(0.17,0.24)),[px,py,pz],[R(1.0,1.4)*s,R(0.28,0.4)*s,R(1.0,1.4)*s]);}
      W.solids.push({x,z,hx:0.3*s,hz:0.3*s,ry:0});JJ155.pines++;}
    // 귤밭: 동쪽 들판에 줄지어 선 둥근 귤나무 (초록 잎 + 주황 귤), 둘레에 돌담
    const ox=48,oz=8;
    for(let gx=0;gx<5;gx++)for(let gz=0;gz<4;gz++){const x=ox+gx*4.2+R(-0.3,0.3),z=oz+gz*4.2+R(-0.3,0.3);if(isWater(x,z)||pathDist(x,z)<2)continue;
      const y=heightAt(x,z),s=R(0.85,1.1);mb.seg('flat',[x,y-0.1,z],[x,y+0.9*s,z],0.1*s,0x6a4a30);
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.27,0.31),R(0.5,0.62),R(0.22,0.28)),[x,y+1.5*s,z],[1.25*s,1.05*s,1.25*s]);
      for(let k=0;k<9;k++){const a=R(0,6.283),b=R(-0.6,0.9),rr=1.15*s;mb.put('flat',GEO.sph,0xf08a12,[x+Math.cos(a)*rr*Math.cos(b),y+1.5*s+Math.sin(b)*1.0*s,z+Math.sin(a)*rr*Math.cos(b)],[0.14,0.14,0.14]);}
      W.solids.push({x,z,hx:0.35,hz:0.35,ry:0});JJ155.citrus++;}
    const wall=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),ang=Math.atan2(bx-ax,bz-az);let n=0;
      for(let d=0.4;d<L;d+=0.55){const x=ax+(bx-ax)*d/L,z=az+(bz-az)*d/L;if(isWater(x,z)||pathDist(x,z)<1.8){continue;}const y=heightAt(x,z);
        for(const hy of[0.25,0.7])mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.05,0.1),R(0.04,0.1),R(0.12,0.2)),[x+R(-0.08,0.08),y+hy,z+R(-0.08,0.08)],[R(0.3,0.42),R(0.24,0.32),R(0.3,0.42)],[R(0,3),R(0,3),0]);n++;}
      const cx=(ax+bx)/2,cz=(az+bz)/2;W.solids.push({x:cx,z:cz,hx:0.35,hz:L/2,ry:ang});JJ155.walls++;return n;};
    wall(ox-3,oz-3,ox+20,oz-3);wall(ox-3,oz+16,ox+20,oz+16);wall(ox+20,oz-3,ox+20,oz+16);wall(ox-3,oz-3,ox-3,oz+5);
    // 들판 돌담 몇 줄 (밭 경계)
    for(const [ax,az,bx,bz] of[[-10,30,10,40],[20,-20,36,-8],[-70,6,-56,20],[10,70,30,64]])wall(ax,az,bx,bz);
    // 유채꽃밭: 노란 꽃 무더기
    for(let i=0;i<5000&&JJ155.canola<170;i++){const cx0=i%2?-6:16,cz0=i%2?52:-30,x=cx0+R(-16,16),z=cz0+R(-10,10);
      if(isWater(x,z)||pathDist(x,z)<1.6||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<9)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<5)continue;
      const y=heightAt(x,z),r=R(0.35,0.7);mb.seg('flat',[x,y,z],[x,y+0.55,z],0.03,0x5a8a32);
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.13,0.15),R(0.85,0.95),R(0.52,0.6)),[x,y+0.6,z],[r,R(0.22,0.32),r],[0,R(0,3),0]);JJ155.canola++;}
    const vm=mb.build();vm.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});world.add(vm);
  }catch(e){err155(e);}
}
/* 해녀의 집: 까만 현무암 벽 + 주황 지붕 + 앞에 주황 테왁(부딪혀요) */
function jjHouse155(mb,x,z){
  try{const y=heightAt(x,z),W2=2.4,D2=1.8,Hw=2.1,wall=0x2e2c2a,wood=0x7a5a3a;
    mb.put('flat',GEO.box,0x4a4642,[x,y+0.15,z],[W2*2+0.4,0.3,D2*2+0.4]);
    mb.put('flat',GEO.box,wall,[x,y+0.3+Hw/2,z-D2],[W2*2,Hw,0.24]);mb.put('flat',GEO.box,wall,[x-W2,y+0.3+Hw/2,z],[0.24,Hw,D2*2]);mb.put('flat',GEO.box,wall,[x+W2,y+0.3+Hw/2,z],[0.24,Hw,D2*2]);
    mb.put('flat',GEO.box,wall,[x-W2*0.62,y+0.3+Hw/2,z+D2],[W2*0.76,Hw,0.24]);mb.put('flat',GEO.box,wall,[x+W2*0.62,y+0.3+Hw/2,z+D2],[W2*0.76,Hw,0.24]);mb.put('flat',GEO.box,wall,[x,y+0.3+Hw-0.3,z+D2],[W2*0.5,0.6,0.24]);
    mb.put('flat',GEO.box,0x3a6aa0,[x,y+0.3+0.75,z+D2+0.02],[0.95,1.5,0.06]);
    mb.put('emit',GEO.box,0xffe8b0,[x-W2*0.62,y+1.5,z+D2+0.13],[0.65,0.45,0.04]);mb.put('emit',GEO.box,0xffe8b0,[x+W2*0.62,y+1.5,z+D2+0.13],[0.65,0.45,0.04]);
    mb.put('flat',new T.CylinderGeometry(0.02,1,1,4,1),0xd8702a,[x,y+0.3+Hw+0.5,z],[W2*1.75,1.0,D2*1.75],[0,0.785,0]);
    for(const k of[-1,1])mb.put('flat',GEO.box,wood,[x+k*W2,y+0.3+Hw/2,z+D2+0.04],[0.16,Hw,0.16]);
    // 테왁(주황 공 모양 뜨개) + 그물
    for(const [dx,dz] of[[W2+0.8,D2+0.4],[W2+1.4,D2-0.2]]){mb.put('flat',GEO.sph,0xf07a1a,[x+dx,y+0.35,z+dz],[0.35,0.32,0.35]);mb.put('flat',GEO.box,0x3a5a3a,[x+dx,y+0.08,z+dz],[0.5,0.12,0.5]);}
    W.solids.push({x,z,hx:W2+0.1,hz:D2+0.1,ry:0});JJ155.house++;}catch(e){err155(e);}
}
/* 돌하르방: 까만 현무암 할아버지 석상 (모자 + 큰 코 + 배에 얹은 두 손, 부딪혀요) */
function jjHarubang155(mb,x,z,ry){
  try{const y=heightAt(x,z),c=0x3a3836,dk=0x242220,s=1.0;
    mb.put('flat',new T.CylinderGeometry(1,1,1,10),dk,[x,y+0.1,z],[0.55,0.2,0.55]);
    mb.put('flat',new T.CylinderGeometry(0.85,1,1,12),c,[x,y+0.2+0.8*s,z],[0.48*s,1.6*s,0.42*s],[0,ry,0]);
    mb.put('flat',GEO.sph,c,[x,y+0.2+1.95*s,z],[0.45*s,0.55*s,0.45*s]);
    mb.put('flat',new T.CylinderGeometry(0.7,1,1,12),dk,[x,y+0.2+2.45*s,z],[0.4*s,0.42*s,0.4*s]);
    const fx=Math.sin(ry),fz=Math.cos(ry);
    mb.put('flat',GEO.sph,dk,[x+fx*0.42*s,y+0.2+1.88*s,z+fz*0.42*s],[0.14,0.2,0.14]);
    for(const sd of[-1,1]){const px=Math.cos(ry)*0.17*sd,pz=-Math.sin(ry)*0.17*sd;mb.put('flat',GEO.sph,0x141210,[x+fx*0.36+px,y+0.2+2.05*s,z+fz*0.36+pz],[0.09,0.07,0.06]);
      mb.put('flat',GEO.box,dk,[x+fx*0.44+px*1.2,y+0.2+(sd<0?1.15:0.95)*s,z+fz*0.44+pz*1.2],[0.3,0.14,0.12],[0,ry,0]);}
    W.solids.push({x,z,hx:0.55,hz:0.55,ry:0});JJ155.harubang++;}catch(e){err155(e);}
}
/* 먼 바다: 성산일출봉(왕관 모양 분화구 섬) + 우도(소가 누운 모양) + 작은 섬들 */
function jjIslands155(mb){
  try{let n=0;
    const sx=132,sz=40;mb.put('flat',new T.CylinderGeometry(0.72,1,1,14),new T.Color().setHSL(0.27,0.32,0.28),[sx,6,sz],[20,22,18]);
    for(let k=0;k<14;k++){const a=k/14*6.283;mb.put('flat',new T.ConeGeometry(1,1,5),new T.Color().setHSL(0.08,0.12,R(0.3,0.38)),[sx+Math.cos(a)*13,18,sz+Math.sin(a)*12],[3,R(4,7),3]);}
    mb.put('flat',GEO.sph,new T.Color().setHSL(0.28,0.35,0.3),[sx-14,-2,sz+20],[18,6,10]);n++;
    mb.put('flat',GEO.sph,new T.Color().setHSL(0.24,0.38,0.34),[118,-3,-78],[22,9,12]);mb.put('flat',GEO.sph,new T.Color().setHSL(0.24,0.38,0.34),[104,-2,-86],[10,8,8]);n++;
    for(let i=0;i<10;i++){const a=i/10*6.283+R(-0.15,0.15),r=R(135,172),px=Math.cos(a)*r,pz=Math.sin(a)*r;if(px>90||Math.random()<0.3)continue;
      const hh=R(6,16),rr=hh*R(1.6,2.4);mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.26,0.32),R(0.3,0.42),R(0.22,0.3)),[px,-3,pz],[rr,hh,rr*R(0.7,1)]);n++;}
    JJ155.islands=n;}catch(e){err155(e);}
}
/* 작은 구역 */
ZONES19.jeju=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-24}]},
  {n:'한라산 숲길',d:'한라산 중턱의 짙은 숲길. 팔색조가 땅 위를 걷고 두점박이사슴벌레가 참나무 수액을 먹어요',ox:150,oz:140,river:{a:6,b:3,c:-10,f1:16,f2:7,ph:0.5,w:2.2},pond:{x:22,z:-30,r:8},camp:[-40,44],air:[48,52],
    hills:[[-30,-40,18,4],[30,-46,16,3.4],[-56,0,14,2.6],[50,10,12,2.2]],boost:{pitta:3,twostag:3,sangul:2.5,badger:2.5,jflycatcher:2.5,noru:1.6},rare:1.3,
    secrets:[[-46,-58,'백록담 오솔길'],[56,-30,'사슴벌레 참나무']],gates:[{to:0,x:-60,z:-72}]},
  {n:'용암 바닷가',d:'용암이 굳어 생긴 까만 바위 바닷가. 매가 절벽 위를 돌고 맑은 용천수 개울에는 은어가 헤엄쳐요',ox:-150,oz:30,river:{a:7,b:3,c:16,f1:16,f2:7,ph:0.2,w:2.4},pond:{x:-26,z:38,r:12},camp:[30,40],air:[-46,52],
    hills:[[-30,-36,14,2.4],[30,-40,12,2.0],[56,0,10,1.6]],boost:{peregrine:3,eunieo:3,wangnabi:2.5,jbat:2.5,jsal:2,aegidung:1.6},rare:1.3,
    secrets:[[-50,-50,'용암 동굴 입구'],[58,-20,'매 둥지 절벽']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'jjhaenyeo',reg:'jeju',hk:'camp',name:'순덕 할머니',job:'제주 해녀',em:'🤿',lk:{skin:0xb8845a,shirt:0x1a1a22,pants:0x1a1a22,hair:0x8a8a8a,h:1.55,hat:'scarf'},
    when:(n,r)=>n||r?'in':'yard',where:'해녀의 집 · 낮엔 마당, 밤·비엔 집 안',
    hi:['어서 오라! 제주에 온 걸 반가워. 할머니는 오십 년 넘게 바다에 들어간 해녀란다.','해녀는 숨을 꾹 참고 바다 밑까지 들어가서 소라랑 전복을 따.'],
    tip:['바닷가 물웅덩이에 잠수하면 까만 자리돔이 떼 지어 다녀.','옥돔은 모래 바닥에 숨어 살아. 바닥 가까이 내려가 봐.','물속에서는 욕심내지 말고 숨이 차기 전에 올라와야 해.'],
    req:[{pool:['jaridom','okdom'],n:1,say:'요즘 바다 친구들이 잘 지내는지 궁금하구나. 자리돔이나 옥돔을 데려와 줄래?',rw:{c:320,p:2}},{pool:['peregrine','eunieo'],n:1,say:'바닷가 절벽의 매나 맑은 개울의 은어를 본 적 있니? 찾으면 할머니한테 보여 줘!',rw:{c:460,s:6,hint:1}}]},
  {id:'jjfarmer',reg:'jeju',hk:'camp',name:'귤밭 삼촌',job:'귤 농부',em:'🍊',lk:{skin:0xc89468,shirt:0xe08a2a,pants:0x3a4a5a,hair:0x1a1410,h:1.74,hat:'cap'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'캠프 옆 귤밭 · 날씨 좋은 날',
    hi:['안녕! 제주에서는 동네 어른을 다 "삼촌"이라고 불러. 나도 귤밭 삼촌이야.','저기 동쪽 돌담 안이 우리 귤밭이야. 돌담은 바람이 세서 쌓은 거야.'],
    tip:['돌담 옆 풀밭에는 비바리뱀이 숨어 있을지도 몰라. 아주 귀한 뱀이야.','말이 지나간 풀밭에서 애기뿔소똥구리를 찾아봐.','노루는 겁이 많아. 하얀 엉덩이가 보이면 이미 들킨 거야!'],
    req:[{pool:['noru','aegidung'],n:1,say:'귤밭에 놀러 오는 친구들이 있어. 노루나 애기뿔소똥구리를 데려와 줄래?',rw:{c:300,p:2}},{pool:['pitta','twostag'],n:1,say:'한라산 숲에 사는 팔색조나 두점박이사슴벌레를 찾으면 귤 한 상자 줄게!',rw:{c:520,s:7,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 제주 소리: 파도 + 바닷새, 밤에는 귀뚜라미와 파도 */
T145.jeju={d:[['surf',8,16],['gull',14,28],['cuckoo',22,40]],n:[['surf',9,18],['scops',18,34]]};
if(window.__dbg)Object.assign(window.__dbg,{JJ155});
