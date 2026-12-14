/* ================= v1.54.0 새 지역: 몽골 초원 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 바다·갯벌 다음은 끝없이 넓은 초원이에요.
   1) 열두 번째 지역 '몽골 초원'. 완만한 푸른 초원 언덕, 북쪽의 눈 덮인 알타이 바위산과 낙엽송 숲, 강가 자작나무, 맑은 초원 호수.
   2) 새 친구 14종(그림): 눈표범★5 · 몽골가젤★2 · 타르바가마멋★1 · 몽골늑대★3 · 마눌고양이★4 · 톨라이토끼★1 · 풀무치★1 · 소똥구리★3
      · 거저리(돌) · 표범장지뱀★2 · 붉은점모시나비★3 · 타이멘★4 · 쇠재두루미★3 · 검독수리★4(새총). 잠수 친구 2종: 열목어★3 · 강꼬치고기★2.
   3) 캠프: 하얀 게르 2채(벽에 부딪혀요) + 텐트 + 돌무더기 어워(파란 천) + 말 매는 기둥. 목동 '바트 아저씨', 안내원 '솔롱고 누나'.
   4) 작은 구역 2곳: '고비 모래 언덕'(소똥구리·거저리·톨라이토끼·표범장지뱀·몽골가젤), '알타이 바위산'(눈표범·마눌고양이·검독수리·타르바가마멋·붉은점모시나비).
   지형은 사바나와 같은 초원 규칙을 쓰되, 높이·땅 색·나무·먼 산은 몽골용으로 따로 그려요. 저장: 새 칸 없음(저장 v13 그대로). */
const MG154={larch:0,birch:0,ger:0,ovoo:0,post:0,peaks:0,hills:0,err:null};
function err154(e){if(!MG154.err){MG154.err=String(e&&e.stack||e).slice(0,1200);console.warn('v154',e);}}
Object.assign(FIELD_ART,{snowleopard:2.498,mggazelle:1.14,tarbagan:1.932,mgwolf:1.889,manul:2.535,tolai:1.261,grasshop:0.508,sotdong:0.923,darkling:0.923,mglizard:0.301,apollo:1.566,taimen:0.368,demoiselle:1.538,goldeagle:1.835});
for(const id of['snowleopard','mggazelle','tarbagan','mgwolf','manul','tolai'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'mongolia/flower_a':1.28,'mongolia/flower_b':1.085,'mongolia/key_main':1.778,'mongolia/plant_bush':1.446,'mongolia/plant_pond':1.407,'mongolia/plant_reeds':1.277,'mongolia/plant_scatter':0.742,'mongolia/rock':1.344,'mongolia/sky_day':3.0,'mongolia/sky_night':3.0,'mongolia/tex_dirt':1.0,'mongolia/tex_grass':1.0,'mongolia/tex_riverbed':1.0,'mongolia/tree_a':0.535,'mongolia/tree_b':0.535,'mongolia/tree_bank':1.097,'mongolia/tree_c':1.074,'mongolia/wind_a':1.067,'mongolia/wind_b':1.067,'mongolia/wind_c':0.906});
BUSH127.mongolia=[0x7a8a5a,0x8a9a62,0x6a7a4e];
/* 그림 배치: 가장자리는 낙엽송, 안쪽 나무는 아주 적게, 꽃과 풀포기는 많이 (탁 트인 초원) */
AW.mongolia={trees:[['tree_a',.5],['tree_b',.35],['tree_c',.15]],th:[7,11],tin:3,bh:[4,6],reeds:[1.0,1.6],pond:[0.5,0.8],fl:[0.45,0.75],bush:[0.7,1.1],sc:[0.6,1.0],rock:[1.0,2.2],nf:70,nb:20,ns:80,nr:22,wz:[0.22,0.2,0.18]};

/* 몽골 나무: 북쪽 바위산 비탈의 낙엽송 숲(줄기에 부딪혀요) + 강가 자작나무 몇 그루 */
function mgTrees154(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.5||pathDist(x,z)<2.6||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    const mb=new MB();
    // 낙엽송: 곧은 갈색 줄기 + 연두빛 원뿔 층
    for(let i=0;i<9000&&MG154.larch<60;i++){const x=R(-86,86),z=R(-88,-42);if(bad(x,z)||!farFrom(x,z,tr,3.6))continue;
      const y=heightAt(x,z);if(y>6.4)continue;
      const s=R(0.85,1.3),H=R(5,7)*s,bark=0x6a4a34;
      mb.seg('flat',[x,y-0.1,z],[x,y+H,z],0.14*s,bark);
      const lc=new T.Color().setHSL(R(0.24,0.29),R(0.4,0.55),R(0.3,0.4));
      for(let k=0;k<4;k++){const f=0.3+k*0.17,rr=(1.45-k*0.3)*s;mb.put('flat',new T.ConeGeometry(1,1,7),lc,[x,y+H*f+0.6*s,z],[rr,1.4*s,rr],[0,R(0,3),0]);}
      tr.push({x,z,y,s,H,kind:'pine',rb:0.2*s,rt:0.1,sap:false,tx:0,tz:0});MG154.larch++;}
    // 자작나무: 하얀 줄기 + 둥근 노란빛 연두 잎
    for(let i=0;i<4000&&MG154.birch<10;i++){const zz=R(-40,80),x=riverX(zz)+(Math.random()<0.5?-1:1)*R(RW+3,RW+9),z=zz;if(bad(x,z)||!farFrom(x,z,tr,5))continue;
      const y=heightAt(x,z),s=R(0.85,1.15),H=R(4,5.5)*s;
      mb.seg('flat',[x,y-0.1,z],[x+R(-0.2,0.2),y+H,z+R(-0.2,0.2)],0.12*s,0xf0eee6);
      for(let k=0;k<4;k++)mb.put('flat',GEO.box,0x2a2a26,[x,y+0.6+k*0.9*s,z],[0.25*s,0.05,0.25*s]);
      const lc=new T.Color().setHSL(R(0.2,0.25),R(0.45,0.6),R(0.42,0.5));
      for(let k=0;k<3;k++)mb.put('flat',GEO.sph,lc,[x+R(-0.7,0.7),y+H*R(0.75,0.95),z+R(-0.7,0.7)],[R(1.1,1.5)*s,R(1.0,1.3)*s,R(1.1,1.5)*s]);
      tr.push({x,z,y,s,H,kind:'pine',rb:0.16*s,rt:0.1,sap:false,tx:0,tz:0});MG154.birch++;}
    const vm=mb.build();vm.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});world.add(vm);
  }catch(e){err154(e);}
}
/* 게르: 둥근 하얀 펠트 벽 + 파란 띠 + 낮은 원뿔 지붕 + 주황 나무 문 (벽에 부딪혀요) */
function mgGer154(mb,x,z,s){
  try{const y=heightAt(x,z),r=2.2*s,Hw=1.5*s;
    mb.put('flat',new T.CylinderGeometry(1,1,1,16),0x7a6a54,[x,y+0.08,z],[r+0.25,0.16,r+0.25]);
    mb.put('flat',new T.CylinderGeometry(1,1,1,16),0xf2eee2,[x,y+Hw/2+0.1,z],[r,Hw,r]);
    for(const hy of[0.35,Hw-0.1])mb.put('flat',new T.CylinderGeometry(1,1,1,16),0x2a5ab0,[x,y+hy+0.1,z],[r+0.03,0.16*s,r+0.03]);
    mb.put('flat',new T.ConeGeometry(1,1,16),0xeae6da,[x,y+Hw+0.1+0.55*s,z],[r*1.08,1.1*s,r*1.08]);
    mb.put('flat',new T.CylinderGeometry(1,1,1,10),0xd04a2a,[x,y+Hw+0.1+1.12*s,z],[0.35*s,0.12*s,0.35*s]);
    mb.seg('flat',[x+0.5*s,y+Hw+0.9*s,z-0.3*s],[x+0.5*s,y+Hw+2.0*s,z-0.3*s],0.07*s,0x5a5a5a);
    mb.put('flat',GEO.box,0xe07a1a,[x,y+0.1+0.65*s,z+r+0.02],[0.85*s,1.3*s,0.1]);
    mb.put('flat',GEO.box,0xf0b030,[x,y+0.1+0.65*s,z+r+0.07],[0.6*s,1.05*s,0.04]);
    mb.put('flat',GEO.box,0xc0302a,[x,y+0.1+0.65*s,z+r+0.1],[0.12*s,0.6*s,0.02]);
    W.solids.push({x,z,hx:r*0.85,hz:r*0.85,ry:0});MG154.ger++;}catch(e){err154(e);}
}
/* 어워: 길손이 돌을 하나씩 쌓아 올린 돌무더기 + 파란 하닥 천을 감은 나무 기둥 (부딪혀요) */
function mgOvoo154(mb,x,z){
  try{const y=heightAt(x,z);
    for(let k=0;k<26;k++){const a=R(0,6.283),rr=R(0,1.5)*(1-k/34),hy=k*0.06;mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.08,0.12),R(0.05,0.15),R(0.4,0.56)),[x+Math.cos(a)*rr,y+0.2+hy,z+Math.sin(a)*rr],[R(0.3,0.5),R(0.22,0.35),R(0.3,0.5)]);}
    mb.seg('flat',[x,y,z],[x,y+3.4,z],0.08,0x7a5a3a);
    for(let k=0;k<7;k++){const a=k/7*6.283;mb.seg('flat',[x,y+3.1,z],[x+Math.cos(a)*1.6,y+1.0,z+Math.sin(a)*1.6],0.03,k%3?0x3a7ad8:0xf0f0f0);}
    W.solids.push({x,z,hx:1.2,hz:1.2,ry:0});MG154.ovoo++;}catch(e){err154(e);}
}
/* 말 매는 기둥: 두 기둥 사이 밧줄 + 안장 */
function mgPost154(mb,x,z){
  try{const y=heightAt(x,z);
    for(const k of[-1.5,1.5])mb.seg('flat',[x+k,y-0.1,z],[x+k,y+1.2,z],0.08,0x6a4a32);
    mb.seg('flat',[x-1.5,y+1.05,z],[x+1.5,y+1.05,z],0.025,0xd8c8a0);
    mb.put('flat',GEO.box,0x8a3a22,[x+0.3,y+1.18,z],[0.6,0.18,0.45]);mb.put('flat',GEO.box,0xd8a030,[x+0.3,y+1.29,z],[0.5,0.05,0.4]);
    MG154.post++;}catch(e){err154(e);}
}
/* 먼 산: 북쪽은 눈 덮인 알타이 바위산, 남쪽은 낮고 둥근 초원 언덕 */
function mgPeaks154(mb){
  try{for(let i=0;i<30;i++){const a=i/30*6.283+R(-0.06,0.06),r=R(128,172),px=Math.cos(a)*r,pz=Math.sin(a)*r;
      if(pz<-20){const hh=R(46,82),rr=hh*R(0.8,1.1);
        mb.put('flat',new T.ConeGeometry(1,1,7),new T.Color().setHSL(R(0.08,0.12),R(0.06,0.12),R(0.38,0.48)),[px,hh/2-6,pz],[rr,hh,rr],[0,R(0,3),0]);
        const ch=hh*0.36;mb.put('flat',new T.ConeGeometry(1,1,7),0xf4f8fc,[px,hh-6-ch/2+0.6,pz],[rr*0.38,ch,rr*0.38],[0,R(0,3),0]);MG154.peaks++;}
      else{const hh=R(10,24),rr=hh*R(2.6,3.6);mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.17,0.24),R(0.25,0.38),R(0.34,0.44)),[px,-4,pz],[rr,hh,rr*R(0.7,1)]);MG154.hills++;}}
  }catch(e){err154(e);}
}
/* 작은 구역 */
ZONES19.mongolia=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-24}]},
  {n:'고비 모래 언덕',d:'초원이 끝나고 모래 언덕이 시작되는 곳. 소똥구리가 공을 굴리고 톨라이토끼가 모래빛 털로 숨어요',ox:150,oz:140,river:null,pond:{x:24,z:-30,r:7},camp:[-40,44],air:[48,52],
    hills:[[-40,-30,16,2.6],[30,10,14,2.2],[-10,40,12,1.8],[50,-50,14,2.4]],boost:{sotdong:3,darkling:3,tolai:2.5,mglizard:2.5,mggazelle:2,grasshop:1.6},rare:1.3,
    secrets:[[-50,-60,'공룡 발자국 바위'],[56,-10,'모래바람 언덕']],gates:[{to:0,x:-60,z:-72}]},
  {n:'알타이 바위산',d:'눈 덮인 봉우리 아래 바위 비탈. 눈표범과 마눌고양이가 숨어 살고 검독수리가 하늘을 돌아요',ox:-150,oz:30,river:{a:6,b:3,c:20,f1:16,f2:7,ph:0.4,w:2.6},pond:{x:-30,z:40,r:8},camp:[30,40],air:[-46,52],
    hills:[[-30,-30,18,4],[24,-46,16,3.6],[-56,10,14,3],[52,-6,12,2.6]],boost:{snowleopard:3,manul:2.5,goldeagle:2,tarbagan:2.5,apollo:2.5,mgwolf:1.6},rare:1.3,
    secrets:[[-12,-64,'눈표범 바위'],[58,-52,'검독수리 둥지']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'mgherder',reg:'mongolia',hk:'camp',name:'바트 아저씨',job:'초원 목동',em:'🐎',lk:{skin:0xc8946a,shirt:0x2a4ab0,pants:0x3a3a42,hair:0x1a1410,h:1.72,hat:'beanie'},
    when:(n,r)=>n||r?'in':'yard',where:'초원 게르 캠프 · 낮엔 마당, 밤·비엔 게르 안',
    hi:['어서 와요! 몽골 초원에 온 걸 환영해요. 여기는 하늘이 정말 넓지요?','우리 가족은 계절마다 게르를 걷어서 풀이 많은 곳으로 옮겨 다녀요.'],
    tip:['타르바가마멋은 굴 앞에 서서 망을 봐요. 천천히 다가가요.','가젤은 아주 빨라요. 바람을 등지고 살금살금 다가가 봐요.','검독수리는 높이 날아서 새총으로 맞혀야 해요.'],
    req:[{pool:['mggazelle','tarbagan'],n:1,say:'초원 친구들이 잘 지내는지 보고 싶어요. 몽골가젤이나 타르바가마멋을 데려와 줄래요?',rw:{c:320,p:2}},{pool:['snowleopard','goldeagle'],n:1,say:'알타이 바위산의 귀한 친구를 본 적 있나요? 눈표범이나 검독수리를 찾아봐요!',rw:{c:500,s:7,hint:1}}]},
  {id:'mnguide',reg:'mongolia',hk:'camp',name:'솔롱고 누나',job:'게르 캠프 안내원',em:'🌈',lk:{skin:0xd8a880,shirt:0xc83a5a,pants:0x4a3a5a,hair:0x1a1410,h:1.6,hat:'scarf'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'초원 게르 캠프 마당 · 날씨 좋은 날',
    hi:['안녕! 내 이름 솔롱고는 몽골 말로 "무지개"라는 뜻이야. 한국을 부르는 말이기도 해.','게르 안은 둥글고 따뜻해. 문은 늘 남쪽을 보게 지어.'],
    tip:['돌무더기 어워를 지날 때는 시계 방향으로 세 바퀴 돌며 돌을 하나 올려놓아.','소똥구리는 소와 말이 지나간 풀밭에 많아.','바위 밑을 들추면 까만 거저리가 숨어 있어.'],
    req:[{pool:['sotdong','apollo'],n:1,say:'한국에서는 사라졌거나 아주 귀한 친구가 몽골에는 살고 있어. 소똥구리나 붉은점모시나비를 찾아볼래?',rw:{c:340,p:2}},{pool:['demoiselle','taimen'],n:1,say:'쇠재두루미나 타이멘을 보여 주면 게르에서 맛있는 우유차를 대접할게!',rw:{c:460,s:6,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 초원 소리: 바람 + 멀리서 말 울음, 밤에는 늑대 */
S145.horse=()=>{const p=P145(),k=D145();v145([700,1300,1150,950,700,520],1.4,{v:0.024*k,pan:p,type:'sawtooth',lp:1900,vib:[14,40],a:0.05,r:0.3});return true;};
T145.mongolia={d:[['sandwind',10,20],['horse',22,40]],n:[['wolf',22,40],['sandwind',16,30]]};
if(window.__dbg)Object.assign(window.__dbg,{MG154});
