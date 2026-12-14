/* ================= v1.47.0 새 지역: 북극 툰드라 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게".
   1) 일곱 번째 지역 '북극 툰드라'(노르웨이 스발바르). 낮은 언덕, 여름에도 남은 눈, 얼음 조각이 뜬 웅덩이, 이끼와 작은 꽃, 먼 빙하.
   2) 새 친구 13종(그림): 북극곰★4 · 북극여우★2 · 북극토끼★1 · 순록★2 · 사향소★4 · 레밍★1 · 북극늑대거미★1 · 북극노랑나비★1
      · 북극곤들매기★2 · 북극그레일링★2 · 바위뇌조★1 · 흰멧새★1 · 흰올빼미★4(새총).
   3) 툰드라에는 큰 나무가 없어요: 무릎 높이 버들·자작 덤불(바람에 흔들려요), 눈 더미, 이누크슈크 돌무더기.
   4) 베이스캠프: 주황 텐트 + 빨간 극지 연구소(벽에 부딪혀요). 연구원 '한나 박사', 길잡이 '아푸 할아버지'.
   5) 작은 구역 2곳: '빙산 해안'(북극곰·곤들매기·흰멧새), '사향소 언덕'(사향소·순록·흰올빼미·레밍).
   저장: 새 칸 없음(지역 기록·도감은 기존 칸, 저장 v13 그대로). */
const AR147={shrubs:0,snow:0,floes:0,peaks:0,station:0,inuk:0,err:null};
function err147(e){if(!AR147.err){AR147.err=String(e&&e.stack||e).slice(0,1200);console.warn('v147',e);}}
Object.assign(FIELD_ART,{polarbear:1.747,arcticfox:1.889,arctichare:1.261,caribou:1.369,muskox:1.73,lemming:1.641,snowyowl:1.889,ptarmigan:2.236,snowbunting:2.04,arcticchar:0.368,grayling:0.368,arcticsulphur:1.566,wolfspider:0.923});
for(const id of['polarbear','arcticfox','arctichare','caribou','muskox','lemming'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'arctic/flower_a':1.28,'arctic/flower_b':1.085,'arctic/key_main':1.778,'arctic/plant_bush':1.034,'arctic/plant_pond':1.407,'arctic/plant_reeds':1.277,'arctic/plant_scatter':1.407,'arctic/rock':1.344,'arctic/sky_day':2.999,'arctic/sky_night':2.999,'arctic/tex_dirt':1.0,'arctic/tex_grass':1.0,'arctic/tex_riverbed':1.0,'arctic/tree_a':1.293,'arctic/tree_b':1.48,'arctic/tree_bank':1.034,'arctic/tree_c':1.151,'arctic/wind_a':2.306,'arctic/wind_b':1.128,'arctic/wind_c':0.812});

/* 툰드라 덤불(무릎 높이 버들·자작) + 눈 더미 + 웅덩이 얼음 조각 */
function arTrees147(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<1.8||pathDist(x,z)<2.2||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<10)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    for(let i=0;i<9000&&tr.length<70;i++){const x=R(-86,86),z=R(-86,86);if(bad(x,z)||!farFrom(x,z,tr,4))continue;
      const s=R(0.7,1.25);tr.push({x,z,y:heightAt(x,z),s,H:0.55*s,kind:'shrub',rb:0.12,rt:0.05,sap:false,tx:0,tz:0});}
    const sh=tr.filter(o=>o.kind==='shrub');AR147.shrubs=sh.length;
    const m=new T.Matrix4(),c=new T.Color();
    if(sh.length){const g=new T.IcosahedronGeometry(1,1);{const p=g.attributes.position,cc=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=0.7+0.3*(p.getY(i)+1)/2;cc[i*3]=k;cc[i*3+1]=k;cc[i*3+2]=k*0.92;}g.setAttribute('color',new T.BufferAttribute(cc,3));}
      const L=3,leaf=IM(g,new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:3}),sh.length*L);let li=0;
      sh.forEach(o=>{const red=Math.random()<0.35,hue=red?R(0.02,0.07):R(0.18,0.26),sat=red?R(0.45,0.62):R(0.35,0.5),lit=red?R(0.3,0.38):R(0.26,0.34);
        for(let j=0;j<L;j++){const a=j/L*6.28+R(-0.4,0.4),r=j?0.45*o.s:0,w=R(0.55,0.8)*o.s;m.compose(_p.set(o.x+Math.cos(a)*r,o.y+0.18*o.s,o.z+Math.sin(a)*r),_q.setFromEuler(_e.set(0,R(0,6.28),0)),_s.set(w,R(0.28,0.42)*o.s,w*R(0.8,1.1)));
          leaf.setMatrixAt(li,m);leaf.setColorAt(li++,c.setHSL(hue,sat,lit+R(-0.03,0.03)));}});
      leaf.castShadow=true;leaf.receiveShadow=true;leaf.instanceColor.needsUpdate=true;leaf.instanceMatrix.needsUpdate=true;world.add(leaf);}
    // 눈 더미: 북쪽 언덕과 높은 곳에 납작한 흰 언덕
    const sn=[];for(let i=0;i<5000&&sn.length<34;i++){const x=R(-88,88),z=R(-88,60),h=heightAt(x,z);if(isWater(x,z)||nearWater(x,z)<2||pathDist(x,z)<2.5||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<10)||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<18))continue;
      if(!(z<-36||h>1.9)&&Math.random()>0.18)continue;if(!farFrom(x,z,sn,7))continue;sn.push({x,z,y:h});}
    if(sn.length){const snow=IM(new T.SphereGeometry(1,12,6,0,6.283,0,1.4),new T.MeshLambertMaterial({color:0xf6f9fc}),sn.length);
      sn.forEach((o,i)=>{const w=R(1.6,3.6);m.compose(_p.set(o.x,o.y-0.25,o.z),_q.setFromEuler(_e.set(0,R(0,6.28),0)),_s.set(w,R(0.35,0.6),w*R(0.5,0.9)));snow.setMatrixAt(i,m);});
      snow.receiveShadow=true;snow.instanceMatrix.needsUpdate=true;world.add(snow);}AR147.snow=sn.length;
    // 웅덩이 얼음 조각: 물 위에 뜬 납작한 흰 판, 천천히 흔들려요
    const fl=[];for(let i=0;i<600&&fl.length<16;i++){const a=R(0,6.283),r=R(1.5,POND.r-1.5),x=POND.x+Math.cos(a)*r,z=POND.z+Math.sin(a)*r;if(!isDeep(x,z)||!farFrom(x,z,fl,2.6))continue;fl.push({x,z,w:R(0.6,1.5),ph:R(0,6.28)});}
    if(fl.length){const g=new T.CylinderGeometry(1,1,1,7);const ice=IM(g,new T.MeshLambertMaterial({color:0xeaf6fc}),fl.length);
      const set=t=>{fl.forEach((o,i)=>{m.compose(_p.set(o.x+Math.sin(t*0.13+o.ph)*0.25,WATER_Y+0.04+Math.sin(t*0.9+o.ph)*0.02,o.z+Math.cos(t*0.11+o.ph)*0.25),_q.setFromEuler(_e.set(0,o.ph+t*0.02,0)),_s.set(o.w,0.16,o.w*0.75));ice.setMatrixAt(i,m);});ice.instanceMatrix.needsUpdate=true;};
      set(0);ice.receiveShadow=true;world.add(ice);PROPA.push((dt,t)=>set(t));}AR147.floes=fl.length;
    // 들판 이누크슈크 몇 개
    {const mb2=new MB();let n=0;for(let i=0;i<800&&n<5;i++){const x=R(-78,78),z=R(-78,78);if(bad(x,z)||heightAt(x,z)<0.8)continue;if(!farFrom(x,z,tr,3))continue;arInuk147(mb2,x,z);W.solids.push({x,z,hx:0.5,hz:0.35,ry:0});n++;}
      const vm=mb2.build();vm.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});world.add(vm);}
  }catch(e){err147(e);}
}
/* 이누크슈크: 사람 모양 돌무더기 (길잡이 표시) */
function arInuk147(mb,x,z){
  try{const y=heightAt(x,z),g=0x8a8a86,d=0x6e6e6a;
    mb.put('flat',GEO.box,g,[x-0.28,y+0.35,z],[0.32,0.7,0.36]);mb.put('flat',GEO.box,d,[x+0.28,y+0.35,z],[0.32,0.7,0.36]);
    mb.put('flat',GEO.box,g,[x,y+0.82,z],[1.0,0.26,0.42]);mb.put('flat',GEO.box,d,[x,y+1.12,z],[0.46,0.36,0.4]);
    mb.put('flat',GEO.box,g,[x,y+1.42,z],[1.5,0.2,0.36]);mb.put('flat',GEO.box,d,[x,y+1.72,z],[0.4,0.38,0.38]);
    AR147.inuk++;}catch(e){err147(e);}
}
/* 극지 연구소: 빨간 오두막 + 안테나 + 풍향계 */
function arStation147(mb,x,z){
  try{const y=heightAt(x,z),W2=2.2,D2=1.7,Hw=2.3,red=0xc8322a;
    mb.put('flat',GEO.box,0x5a5a5e,[x,y+0.25,z],[W2*2+0.4,0.5,D2*2+0.4]);
    mb.put('flat',GEO.box,red,[x,y+0.5+Hw/2,z-D2],[W2*2,Hw,0.18]);mb.put('flat',GEO.box,red,[x-W2,y+0.5+Hw/2,z],[0.18,Hw,D2*2]);mb.put('flat',GEO.box,red,[x+W2,y+0.5+Hw/2,z],[0.18,Hw,D2*2]);
    mb.put('flat',GEO.box,red,[x-W2*0.6,y+0.5+Hw/2,z+D2],[W2*0.8,Hw,0.18]);mb.put('flat',GEO.box,red,[x+W2*0.6,y+0.5+Hw/2,z+D2],[W2*0.8,Hw,0.18]);mb.put('flat',GEO.box,red,[x,y+0.5+Hw-0.35,z+D2],[W2*0.45,0.7,0.18]);
    mb.put('flat',GEO.box,0xf2f2f0,[x,y+0.5+0.8,z+D2+0.02],[0.9,1.6,0.06]);
    mb.put('emit',GEO.box,0xffe0a0,[x-W2*0.6,y+1.7,z+D2+0.11],[0.7,0.5,0.04]);mb.put('emit',GEO.box,0xffe0a0,[x+W2*0.6,y+1.7,z+D2+0.11],[0.7,0.5,0.04]);
    mb.put('flat',GEO.box,0x3a3a42,[x,y+0.5+Hw+0.12,z],[W2*2+0.5,0.24,D2*2+0.5]);mb.put('flat',GEO.box,0xf6f9fc,[x,y+0.5+Hw+0.27,z],[W2*2+0.3,0.08,D2*2+0.3]);
    mb.seg('flat',[x+W2*0.6,y+0.5+Hw+0.2,z-0.6],[x+W2*0.6,y+0.5+Hw+3.4,z-0.6],0.05,0xb0b0b0);
    mb.put('flat',GEO.box,0xd0d0d0,[x+W2*0.6,y+0.5+Hw+2.6,z-0.6],[0.9,0.06,0.06]);mb.put('flat',GEO.box,0xd0d0d0,[x+W2*0.6,y+0.5+Hw+3.0,z-0.6],[0.6,0.06,0.06]);
    mb.put('emit',GEO.sph,0xff3a3a,[x+W2*0.6,y+0.5+Hw+3.45,z-0.6],[0.1,0.1,0.1]);
    AR147.station++;}catch(e){err147(e);}
}
/* 먼 빙하: 넓고 낮은 흰·파란 언덕 + 짙은 바위 봉우리 */
function arPeaks147(mb){
  try{let n=0;for(let i=0;i<24;i++){const a=i/24*6.283+R(-0.08,0.08),north=Math.sin(a)<0.2;const r=R(130,175),px=Math.cos(a)*r,pz=Math.sin(a)*r;
    if(!north&&Math.random()<0.45)continue;
    if(Math.random()<0.55){const hh=R(18,34),rr=R(30,48);mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.55,0.58),R(0.25,0.4),R(0.86,0.93)),[px,-6,pz],[rr,hh,rr*R(0.6,0.9)],[0,R(0,3),0]);}
    else{const hh=R(30,58),rr=hh*R(0.7,0.95);mb.put('flat',new T.ConeGeometry(1,1,6),new T.Color().setHSL(0.6,0.05,R(0.28,0.36)),[px,hh/2-6,pz],[rr,hh,rr],[0,R(0,3),0]);
      mb.put('flat',new T.ConeGeometry(1,1,6),0xf4f8fc,[px,hh*0.72-6,pz],[rr*0.62,hh*0.56,rr*0.62],[0,R(0,3),0]);}
    n++;}AR147.peaks=n;}catch(e){err147(e);}
}
/* 작은 구역 */
ZONES19.arctic=[{gates:[{to:1,x:60,z:-72},{to:2,x:-72,z:-20}]},
  {n:'빙산 해안',d:'바다로 이어지는 얕은 물가. 얼음 조각 사이로 북극곰이 헤엄쳐요',ox:150,oz:-140,river:{a:6,b:3,c:10,f1:20,f2:8,ph:0.4,w:2.6},pond:{x:-10,z:-14,r:24},camp:[40,44],air:[-48,52],
    hills:[[-50,30,16,3],[46,-40,14,2.5]],boost:{polarbear:3,arcticchar:3,grayling:2,snowbunting:2,arcticfox:1.8},rare:1.3,
    secrets:[[-46,-52,'푸른 빙산'],[50,10,'고래 뼈 해변']],gates:[{to:0,x:60,z:72}]},
  {n:'사향소 언덕',d:'이끼와 꽃이 덮인 둥근 언덕. 사향소와 순록 무리가 풀을 뜯어요',ox:-150,oz:-30,river:null,pond:{x:30,z:40,r:9},camp:[-20,40],air:[46,52],
    hills:[[-30,-20,18,4],[20,-40,16,3.5],[-50,20,12,3],[50,0,12,2.5]],boost:{muskox:3,caribou:2.5,snowyowl:2.5,lemming:2.5,ptarmigan:2,arcticsulphur:1.6,arctichare:1.6},rare:1.3,
    secrets:[[-10,-62,'사향소 털 덤불'],[56,-50,'흰올빼미 둥지 바위']],gates:[{to:0,x:72,z:-20}]}];
/* 캠프 사람들 */
{const add=[
  {id:'arscience',reg:'arctic',hk:'camp',name:'한나 박사',job:'극지 연구원',em:'🧊',lk:{skin:0xf0d0b8,shirt:0xd84a2a,pants:0x3a3a4a,hair:0xe8d8a0,h:1.72,hat:'beanie'},
    when:(n,r)=>n||r?'in':'yard',where:'북극 베이스캠프 · 낮엔 마당, 밤·비엔 연구소 안',
    hi:['북극에 온 걸 환영해요! 여기는 여름에도 쌀쌀해요.','지금은 해가 지지 않는 계절이에요. 밤에도 밝지요?'],
    tip:['북극곰은 물가를 좋아해요. 절대 가까이 가지 말아요.','레밍이 많은 해에는 흰올빼미도 많아져요.','순록은 무리로 다녀서 한 마리를 보면 근처에 더 있어요.'],
    req:[{pool:['lemming','arctichare'],n:1,say:'툰드라의 작은 친구들을 세고 있어요. 레밍이나 북극토끼 한 마리!',rw:{c:260,p:2}},{pool:['caribou','muskox'],n:1,say:'털이 두꺼운 큰 친구를 기록하고 싶어요. 순록이나 사향소를 보여 줘요!',rw:{c:420,s:6,hint:1}}]},
  {id:'arguide',reg:'arctic',hk:'camp',name:'아푸 할아버지',job:'툰드라 길잡이',em:'🪨',lk:{skin:0xc89a78,shirt:0x6a4a32,pants:0x3a3226,hair:0x2a2a2a,h:1.68,hat:'beanie'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'북극 베이스캠프 마당 · 날씨 좋은 날',
    hi:['어서 오너라. 바람이 차니 단단히 입으렴.','저기 돌로 쌓은 사람 모양이 보이니? 길을 알려 주는 표시란다.'],
    tip:['이누크슈크는 "여기로 가면 안전하다"는 표시야. 길을 잃으면 찾아보렴.','북극곤들매기는 차가운 웅덩이 깊은 곳에 있단다.','바위뇌조는 날기보다 걷기를 좋아해. 살금살금 다가가렴.'],
    req:[{pool:['arcticchar'],n:1,say:'배가 빨간 북극곤들매기를 손주에게 보여 주고 싶구나.',rw:{c:280,p:2}},{pool:['snowyowl','ptarmigan'],n:1,say:'하얀 깃털 친구를 보고 싶구나. 흰올빼미나 바위뇌조를 데려오렴.',rw:{c:440,s:6,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
if(window.__dbg)Object.assign(window.__dbg,{AR147});
