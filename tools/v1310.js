/* ================= v1.31 신비한 세계 (시공 균열 너머 판타지 지도 · 신비한 친구 7종) =================
   - 사용자 요청(2026-12-13): 시공간(이상 공간)이 지금 지역을 색만 바꾼 똑같은 지도라서, 균열 너머를 '다른 가상의 세계'로 바꾸고
     드래곤·유니콘 같은 신비한 동물 위주로 나오게 해 달라(우주 공간은 아님).
   - 균열에 들어가면 이제 어느 지역에서 들어가든 따로 된 판타지 지도 '신비한 세계 · 무지개 숲'으로 가요.
       파스텔 언덕과 꽃 들판, 별빛 호수, 무지개 개울과 그 위 무지개 다리, 수정 나무 숲, 커다란 버섯 숲, 수정 탑,
       하늘에 떠 있는 섬들, 멀리 떠 있는 성, 두 개의 달, 빛나는 꽃, 도착 정원(빛 기둥·환영 팻말).
   - 신비한 친구 7종(SPI에만 등록, 현실 도감 126종·미션 기준 그대로): 유니콘·페가수스·그리핀·해태·달토끼·아기 드래곤·불사조.
     그림 대신 3D 모델로 만들었어요(날개 펄럭임, 불사조·달토끼는 은은한 빛). 도감 '🌀 이상' 탭 맨 위 '신비한 친구'에 모여요.
     원래 이상 생물 8종도 계속 나오지만 수를 반으로 줄이고, 현실 친구는 거의 안 나와요 → 신비한 친구가 중심.
   - 머무는 시간 3분 → 4분. 오른쪽 위 시계는 '✨ 신비한 세계 m:ss'.
   - 업적 3개 추가(신비한 첫 만남·신비한 친구 4종·7종 모두).
   - 저장 데이터(SAVE_V14)는 건드리지 않아요. 지역 기록(save.region)은 들어간 현실 지역 그대로예요.
*/
const FAIRY={on:false,stay:240,deco:null,isl:[],seen:0,t:null};
const FAIRY_DEF={terrain:'fairy',fname:'신비한 세계 · 무지개 숲',
  river:{a:9,b:4,c:36,f1:28,f2:10,ph:0.7,w:3.2},pond:{x:-28,z:-6,r:13},vil:null,camp:null,air:[0,62],spawn:[0,54,0],arrive:[0,54,0],
  paths:[[[0,62],[0,34],[-12,14],[-18,8]],[[0,34],[16,12],[26,0]],[[-12,14],[-34,-30],[-52,-56]],[[16,12],[48,-28],[58,-56]]],
  pal:{a:0x8fdcae,b:0xb9e8a0,fa:0xd8aef0,fb:0xf6bcd6,dirt:0xf4dca0,sand:0xf8ecc8,bed:0x6a86d0,rim:0xb09ae8,grass:0xa6f0c4,plaza:0xf6eaff},
  sky:{top:0x6c62e0,bot:0xffd2ec,fog:0xf2d6f2,near:42,far:165,hs:0xfff2ff,hg:0x80a090},water:{sh:0x9cf2ff,dp:0x5a5ae6}};
const FAIRY_HILLS=[[-56,40,13,5.5],[62,40,11,4],[-58,-50,15,6],[58,-54,13,5],[4,-62,16,7]];
/* ---- 지형 ---- */
function fairyH(x,z){let h=0.5*Math.sin(x*0.045)*Math.cos(z*0.05)+0.3*Math.sin(x*0.11+z*0.08)+0.15*Math.cos(x*0.21-z*0.17)+0.4;
  for(const [hx,hz,hr,hh] of FAIRY_HILLS){const d2=((x-hx)**2+(z-hz)**2)/(hr*hr);if(d2<7)h+=hh*Math.exp(-d2);}
  {const f=smooth(11,19,Math.hypot(x-AIR.x,z-AIR.z));h=h*f+0.3*(1-f);}
  h+=smooth(80,98,Math.max(Math.abs(x),Math.abs(z)))*10;return h;}
const _fc2=new T.Color();
function fairyColor(x,z,h,out){
  const n=0.5+0.5*Math.sin(x*0.31+Math.cos(z*0.27)*2)*Math.cos(z*0.23+x*0.05);out.copy(PC.a).lerp(PC.b,n);
  const n2=0.5+0.5*Math.sin(x*0.09+Math.cos(z*0.07)*2.2)*Math.cos(z*0.08-x*0.03);_fc2.copy(PC.fa).lerp(PC.fb,0.5+0.5*Math.sin(x*0.05-z*0.04));out.lerp(_fc2,smooth(0.6,0.9,n2)*0.7);
  out.lerp(PC.grass,smooth(9,3,nearWater(x,z))*0.5);
  out.lerp(PC.rim,smooth(80,96,Math.max(Math.abs(x),Math.abs(z)))*0.7);
  out.lerp(PC.dirt,smooth(2.4,1.0,pathDist(x,z))*0.9);
  out.lerp(PC.plaza,smooth(16,9,Math.hypot(x-AIR.x,z-AIR.z))*0.8);
  out.lerp(PC.sand,smooth(WATER_Y+0.45,WATER_Y+0.05,h));out.lerp(PC.bed,smooth(WATER_Y-0.05,WATER_Y-0.6,h));return out;}
/* ---- 지역 바꾸기: 균열 안이면 판타지 지도(이름표·도감 지역은 들어간 현실 지역 그대로) ---- */
const _sr1310=setRegion;setRegion=function(id){_sr1310(id);FAIRY.on=!!ANOM.on;if(!FAIRY.on)return;
  const B=REGIONS[REG.id]||REG;REG=Object.assign({},B,FAIRY_DEF,{id:B.id,name:B.name,anom:1,fairy:1});
  RV=REG.river;RW=RV?RV.w:0;POND=REG.pond;AIR={x:REG.air[0],z:REG.air[1]};VIL=null;PATHS=REG.paths;CAMP=null;for(const k in REG.pal)PC[k]=C(REG.pal[k]);
  ZN.k=0;ZN.Z=null;ZN.ox=ZN.oz=0;ZN.hills=null;};
const _bh1310=baseH;baseH=function(x,z){return FAIRY.on?fairyH(x,z):_bh1310(x,z);};
const _gc1310=groundColor;groundColor=function(x,z,h,out){return FAIRY.on?fairyColor(x,z,h,out):_gc1310(x,z,h,out);};
/* ---- 소품 도우미 ---- */
const FCOL=[0xffb0d8,0x9af0d0,0xc8a8ff,0x9ad8ff,0xfff0a0,0xffc8a0];
const fSolid=(x,z,r)=>W.solids.push({x,z,hx:r,hz:r,ry:0});
function fOk(x,z,m){return Math.abs(x)<84&&Math.abs(z)<84&&!isWater(x,z)&&nearWater(x,z)>(m||2.5)&&pathDist(x,z)>2.6&&Math.hypot(x-AIR.x,z-AIR.z)>17;}
function fCrystalTree(mb,x,z,s){const y=heightAt(x,z),H=R(3.2,5.2)*s,col=pick(FCOL);
  mb.seg('body',[x,y-0.2,z],[x,y+H,z],0.16*s,0xeee4ff,0.1*s);
  for(let i=0;i<3;i++){const a=R(0,6.28);mb.seg('body',[x,y+H*R(0.45,0.7),z],[x+Math.cos(a)*1.0*s,y+H*R(0.8,1.0),z+Math.sin(a)*1.0*s],0.06*s,0xeee4ff);}
  mb.put('flat',GEO.ico,col,[x,y+H+0.9*s,z],[1.7*s,1.5*s,1.7*s],[R(0,3),R(0,3),0]);
  for(let i=0;i<4;i++){const a=R(0,6.28);mb.put('flat',GEO.ico,new T.Color(col).offsetHSL(R(-0.04,0.04),0,R(0,0.08)),[x+Math.cos(a)*1.2*s,y+H+R(0.1,1.2)*s,z+Math.sin(a)*1.2*s],[R(0.7,1.0)*s,R(0.6,0.9)*s,R(0.7,1.0)*s],[R(0,3),R(0,3),0]);}
  for(let i=0;i<5;i++){const a=R(0,6.28),r=R(0.8,1.9)*s;mb.put('emit',GEO.sph,0xfff6d8,[x+Math.cos(a)*r,y+H+R(-0.5,0.4)*s,z+Math.sin(a)*r],[0.09,0.09,0.09]);}
  fSolid(x,z,0.32*s);}
function fMushroom(mb,x,z,s){const y=heightAt(x,z),H=R(1.8,3.4)*s,cr=R(1.3,2.0)*s,col=pick([0xff6a8a,0xc070e0,0xff9a5a,0x6ab0ff]);
  mb.seg('body',[x,y-0.2,z],[x+R(-0.3,0.3)*s,y+H,z+R(-0.3,0.3)*s],0.32*s,0xfff2dc,0.24*s);
  mb.put('body',new T.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI/2),col,[x,y+H-0.1*s,z],[cr,cr*0.62,cr]);
  mb.put('body',GEO.circ,0xf6e0c8,[x,y+H-0.08*s,z],[cr*0.96,cr*0.96,1],[Math.PI/2,0,0]);
  for(let i=0;i<7;i++){const a=R(0,6.28),r=R(0.25,0.8)*cr;mb.put('body',GEO.sph,0xffffff,[x+Math.cos(a)*r,y+H-0.1*s+Math.sqrt(Math.max(0,1-(r/cr)**2))*cr*0.62,z+Math.sin(a)*r],[0.16*s,0.07*s,0.16*s]);}
  for(let i=0;i<3;i++){const a=R(0,6.28);mb.put('emit',GEO.sph,0xc8fff0,[x+Math.cos(a)*cr*0.6,y+H-0.3*s,z+Math.sin(a)*cr*0.6],[0.07,0.07,0.07]);}
  fSolid(x,z,0.4*s);}
function fSpire(mb,x,z,s){const y=heightAt(x,z),col=pick([0xc8a8ff,0x9ad8ff,0xffb0d8,0x9af0d0]);
  for(let i=0;i<5;i++){const a=i/5*6.28+R(-0.3,0.3),r=i?R(0.5,1.1)*s:0,h=(i?R(1.6,3.4):R(4.5,7))*s;
    mb.put('gloss',GEO.cone4||GEO.cone,col,[x+Math.cos(a)*r,y+h/2-0.3,z+Math.sin(a)*r],[0.45*s*(i?0.7:1),h,0.45*s*(i?0.7:1)],[R(-0.15,0.15),R(0,3),R(-0.15,0.15)]);}
  mb.put('emit',GEO.sph,0xffffff,[x,y+0.6*s,z],[0.25*s,0.25*s,0.25*s]);fSolid(x,z,0.7*s);}
/* ---- 나무 대신: 수정 나무 숲 · 버섯 숲 · 수정 탑 ---- */
function fairyTrees(){const mb=new MB();let n=0;
  for(let i=0;i<900&&n<26;i++){const x=R(36,84),z=R(-84,-16);if(!fOk(x,z,3)||!farFrom(x,z,W.solids,5))continue;fCrystalTree(mb,x,z,R(0.8,1.25));n++;}
  for(let i=0;i<900&&n<44;i++){const x=R(-84,-46),z=R(4,70);if(!fOk(x,z,3)||!farFrom(x,z,W.solids,5))continue;fCrystalTree(mb,x,z,R(0.8,1.2));n++;}
  for(let i=0;i<600&&n<56;i++){const x=R(-80,80),z=R(-80,80);if(!fOk(x,z,4)||!farFrom(x,z,W.solids,12))continue;fCrystalTree(mb,x,z,R(0.7,1.0));n++;}
  n=0;for(let i=0;i<900&&n<24;i++){const x=R(-84,-34),z=R(-84,-28);if(!fOk(x,z,3)||!farFrom(x,z,W.solids,4.5))continue;fMushroom(mb,x,z,R(0.8,1.5));n++;}
  for(let i=0;i<600&&n<34;i++){const x=R(-80,80),z=R(-80,80);if(!fOk(x,z,3)||!farFrom(x,z,W.solids,10))continue;fMushroom(mb,x,z,R(0.5,0.9));n++;}
  n=0;for(let i=0;i<800&&n<12;i++){const a=R(0,6.28),r=R(60,80),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!fOk(x,z,3)||!farFrom(x,z,W.solids,8))continue;fSpire(mb,x,z,R(0.8,1.4));n++;}
  const g=mb.build();g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});world.add(g);}
/* ---- 건물 대신: 도착 정원(빛 기둥 · 환영 팻말) ---- */
function fairyStruct(){const mb=new MB(),x0=AIR.x,z0=AIR.z;
  for(let i=0;i<8;i++){const a=i/8*6.283+0.2,x=x0+Math.cos(a)*9,z=z0+Math.sin(a)*9,y=heightAt(x,z);
    mb.seg('body',[x,y-0.2,z],[x,y+1.9,z],0.22,0xfaf4ff,0.18);mb.put('body',GEO.cyl,0xe8dcff,[x,y+1.95,z],[0.3,0.12,0.3]);mb.put('emit',GEO.sph,FCOL[i%6],[x,y+2.3,z],[0.26,0.26,0.26]);fSolid(x,z,0.25);}
  for(let i=0;i<26;i++){const a=i/26*6.283,x=x0+Math.cos(a)*4.2,z=z0+Math.sin(a)*4.2,y=heightAt(x,z);mb.put('emit',GEO.sph,FCOL[i%6],[x,y+0.25,z],[0.12,0.12,0.12]);mb.seg('body',[x,y,z],[x,y+0.22,z],0.02,0x6ac08a);}
  const g=mb.build();g.traverse(o=>{if(o.isMesh)o.castShadow=true;});world.add(g);
  {const x=x0-3.2,z=z0-6.5,y=heightAt(x,z),grp=new T.Group();grp.position.set(x,y,z);grp.rotation.y=0.25;
    for(const s of[-1,1])addM(grp,new T.CylinderGeometry(0.09,0.11,2.4,8),vmat(0xe8dcff),s*1.5,1.2,0);
    const tx=new T.MeshStandardMaterial({map:boardTex('✨ 신비한 세계에 온 걸 환영해요',0,640,128),roughness:0.8}),sd=vmat(0xf6eaff);addM(grp,new T.BoxGeometry(3.6,0.72,0.08),[sd,sd,sd,sd,tx,tx],0,2.15,0);world.add(grp);fSolid(x,z,0.4);}
  try{const y=heightAt(x0,z0);lamp.position.set(x0,y+2.6,z0);}catch(e){}}
/* ---- 그림 대신: 하늘 그림 끄고 땅 무늬만 ---- */
function fairyArt(){artSprites.length=0;windP=[];aoHide=null;
  terrU.tGrass.value=artTex('tex_grass',{rep:true});terrU.tDirt.value=artTex('tex_dirt',{rep:true});terrU.tBed.value=artTex('tex_riverbed',{rep:true});
  skyU.panOn.value=0;terrU.uArt.value=1;clouds.visible=false;}
/* ---- 하늘과 먼 풍경: 두 달 · 무지개 다리 · 떠 있는 섬 · 성 · 빛나는 꽃 ---- */
function fairyDeco(){const D={isl:[],mats:[]};FAIRY.deco=D;
  const far=c=>new T.MeshBasicMaterial({color:c,fog:false});
  for(const [a,e,r,c] of[[-0.6,0.42,26,0xfff2c8],[0.5,0.28,14,0xffc8ec]]){const m=new T.Mesh(new T.SphereGeometry(r,24,16),far(c));m.position.set(Math.sin(a)*420,Math.sin(e)*420,-Math.cos(a)*420);world.add(m);
    for(const [k,o] of[[1.35,0.22],[1.9,0.1]]){const h=new T.Mesh(new T.SphereGeometry(r*k,24,16),new T.MeshBasicMaterial({color:c,fog:false,transparent:true,opacity:o,depthWrite:false}));h.position.copy(m.position);world.add(h);}}
  /* 무지개 다리: 개울 위 */
  {const zc=6,xc=riverX(zc),grp=new T.Group();grp.position.set(xc,WATER_Y-0.3,zc);grp.rotation.y=Math.PI/2+0.25;
    const RB=[0xff6a7a,0xffa850,0xfff070,0x7af08a,0x6ac0ff,0xa080ff];RB.forEach((c,i)=>{const m=new T.Mesh(new T.TorusGeometry(15-i*0.55,0.3,6,48,Math.PI),new T.MeshBasicMaterial({color:c,transparent:true,opacity:0.62,depthWrite:false,side:T.DoubleSide}));grp.add(m);});
    world.add(grp);D.rainbow=grp;}
  /* 떠 있는 섬 */
  const imb=new MB();const isl=[[-40,24,-34],[44,30,22],[-12,36,-70],[66,40,-60],[-70,28,50]];
  for(const [x,y,z] of isl){const s=R(0.8,1.3),g=new MB();
    g.put('flat',new T.ConeGeometry(1,1,7),0x9a7ac0,[0,-2.6*s,0],[4.2*s,5.2*s,4.2*s],[Math.PI,R(0,3),0]);g.put('flat',GEO.cyl,0x8fdcae,[0,0,0],[4.4*s,0.5*s,4.4*s]);
    g.seg('body',[0,0.2,0],[0,2.6*s,0],0.18*s,0xeee4ff,0.12*s);g.put('flat',GEO.ico,pick(FCOL),[0,3.4*s,0],[1.6*s,1.4*s,1.6*s]);
    for(let i=0;i<4;i++){const a=R(0,6.28);g.put('emit',GEO.sph,pick(FCOL),[Math.cos(a)*2.6*s,0.4*s,Math.sin(a)*2.6*s],[0.18,0.18,0.18]);}
    g.put('glass',GEO.cyl,0xbff4ff,[3.6*s,-4*s,0],[0.5*s,8*s,0.25*s]);
    const o=g.build();o.position.set(x,y,z);world.add(o);D.isl.push({o,y,ph:R(0,6.28)});}
  /* 멀리 떠 있는 성 */
  {const g=new MB();g.put('flat',new T.ConeGeometry(1,1,8),0xb0a0d8,[0,-14,0],[34,26,26],[Math.PI,0,0]);g.put('flat',GEO.cyl,0xd8f0e0,[0,0,0],[35,1.2,27]);
    const tw=[[0,0,7,30],[-14,4,4.5,20],[14,4,4.5,20],[-7,-6,3.5,16],[8,-6,3.5,17],[-22,-2,3,13],[22,-2,3,13]];
    for(const [x,z,r,h] of tw){g.put('flat',GEO.cyl,0xf6f0ff,[x,h/2,z],[r,h,r]);g.put('flat',GEO.cone,0xff9ac8,[x,h+r*1.1,z],[r*1.25,r*2.4,r*1.25]);g.put('emit',GEO.sph,0xfff2b0,[x,h*0.7,z+r*0.98],[r*0.18,r*0.28,0.3]);}
    const o=g.build();o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.userData={};m.material.fog=false;D.mats.push(m.material);}});o.position.set(-20,70,-260);o.rotation.y=0.2;world.add(o);}
  /* 빛나는 꽃 */
  {const N=QL===0?160:QL===1?260:360,im=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffffff}),N),m4=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),sc=new T.Vector3(),c=new T.Color();let k=0;
    for(let i=0;i<N*8&&k<N;i++){const x=R(-82,82),z=R(-82,82);if(isWater(x,z)||pathDist(x,z)<1.6||Math.hypot(x-player.x,z-player.z)<3)continue;const y=heightAt(x,z)+R(0.18,0.42);
      v.set(x,y,z);sc.setScalar(R(0.07,0.13));m4.compose(v,q,sc);im.setMatrixAt(k,m4);c.setHex(pick(FCOL)).multiplyScalar(2.2);im.setColorAt(k,c);k++;}
    im.frustumCulled=false;im.count=k;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;world.add(im);D.flowers=im;}
  return D;}
function fairyFrame(dt){const D=FAIRY.deco;if(!FAIRY.on||!D)return;for(const s of D.isl){s.o.position.y=s.y+Math.sin(now*0.35+s.ph)*0.9;s.o.rotation.y+=dt*0.03;}
  const el=$('#mythT');if(el){const P=paused();el.classList.toggle('on',!P);if(!P){const left=Math.max(0,ANOM.until-now),tx=`✨ 신비한 세계 ${Math.floor(left/60)}:${String(Math.floor(left%60)).padStart(2,'0')}${ANOM.slow>0?' · ⏳ 시간 느려짐':''}`;if(el.textContent!==tx)el.textContent=tx;el.classList.toggle('warn',left<30);}}}
const _bt1310=buildTrees;buildTrees=function(){if(FAIRY.on){fairyTrees();return;}_bt1310();};
const _bs1310=buildStructures;buildStructures=function(){if(FAIRY.on){fairyStruct();return;}_bs1310();};
const _ba1310=buildArt;buildArt=function(){if(FAIRY.on){fairyArt();return;}_ba1310();};
const _bz1310=buildZone19;buildZone19=function(){if(FAIRY.on){ZN.gates=[];ZN.secrets=[];ZN.near=null;ZN.camp={x:AIR.x,z:AIR.z};ZN.last=-1;return;}_bz1310();};
const _br1310=buildRegion;buildRegion=function(id,arrive){FAIRY.deco=null;_br1310(id,arrive);document.body.classList.toggle('fairyOn',FAIRY.on);
  if(FAIRY.on){try{fairyDeco();skyU.panOn.value=0;}catch(e){console.warn('fairy',e);}}};
const _uc1310=updChips;updChips=function(){_uc1310();if(FAIRY.on){const e=$('#cReg');if(e)e.textContent='✨ '+FAIRY_DEF.fname;}};
/* ---- 들어가기: 도착 정원에 내려요 ---- */
anomEnter=function(){if(ANOM.on||cine)return;const r=REG.id;if(RIDE.on)rideToggle();ANOM.home={reg:r,zk:ZN.k,x:player.x,z:player.z,yaw:player.yaw};
  try{whoosh();}catch(e){}tone(180,0,1.2,'sine',0.09,720);tone(660,0.3,0.8,'triangle',0.04,1320);
  fadeDo(()=>{riftClose();ANOM.on=true;ANOM.until=now+FAIRY.stay;ANOM.warned=false;ANOM.caught=0;ANOM.slow=0;ANOM.slowT=R(14,22);ZN.next=ANOM.home.zk;ZN.arrive=null;buildRegion(r,false);
    const a=REG.arrive;player.x=a[0];player.z=a[1];player.yaw=a[2];player.pitch=-0.03;manage(true);
    const [ex,ez]=landPt19(player.x+Math.sin(player.yaw)*5,player.z+Math.cos(player.yaw)*5,12);ANOM.exit=riftMesh(ex,ez,true);
    save.rift.enter++;persist();updChips();achSoon();
    toast(save.rift.enter<=1||!mythDex()?'✨ 시공 균열 너머 신비한 세계에 왔어요! 유니콘·아기 드래곤 같은 신비한 친구들을 찾아봐요. 4분 뒤 균열이 닫히면 현실로 돌아가요':`✨ 신비한 세계에 다시 왔어요! 신비한 친구 ${mythDex()}/${MYTH.length}종 · 4분 동안 둘러봐요`,4.6);},'✨ 시공 균열 너머 신비한 세계로…');};
/* ---- 신비한 친구 7종 3D 모델 ---- */
const RB6=[0xff8aa8,0xffb870,0xfff08a,0x9af0a0,0x8ad0ff,0xc8a0ff];
function wingsFeather(b,s,base,cols,len,up){const k=s<0?'wL|wing':'wR|wing';
  /* 어깨에서 뒤·위로 부채처럼 펼친 깃털 7장: 앞쪽은 위로 짧게, 뒤쪽은 길게 뒤로 */
  for(let i=0;i<7;i++){const t=i/6,th=(up+0.6)*(1-t)+0.12*t,L=len*(0.55+0.5*t),c=cols[Math.min(cols.length-1,Math.round(t*(cols.length-1)))];
    const dx=s*(0.03+t*0.05),cy=Math.sin(th)*L*0.5,cz=-Math.cos(th)*L*0.5;
    b.put(k,GEO.sph,c,[base[0]+dx,base[1]+cy+0.02,base[2]+cz],[0.012,0.045-0.01*t,L*0.5],[th,s*0.28,0]);}
  b.put(k,GEO.sph,cols[0],[base[0]+s*0.02,base[1]+0.03,base[2]-0.03],[0.03,0.06,0.09],[0.5,0,0]);}
Object.assign(K,{
  unicorn(b){K.beast(b,{type:'zebra',tint:{body:0xfaf8ff,belly:0xfff6fb,snout:0xf6d8e8,stripes:0,hmane:0xffa8d8}});
    const by=0.56,hy=0.856,hz=0.404;
    b.put('head|gloss',GEO.cone,0xffe7a0,[0,hy+0.15,hz+0.04],[0.024,0.18,0.024],[0.45,0,0]);
    for(let i=0;i<3;i++)b.put('head|emit',GEO.sph,0xfff6d0,[0,hy+0.1+i*0.04,hz+0.015+i*0.02],[0.026-i*0.005,0.008,0.026-i*0.005],[0.45,0,0]);
    b.put('head|body',GEO.sph,0xffa8d8,[0,hy+0.07,hz-0.03],[0.04,0.03,0.05]);
    RB6.forEach((c,i)=>{const t=(i+0.5)/6;b.put('body',GEO.sph,c,[0,lerp(by+0.154,hy+0.048,t)+0.012,lerp(0.2,0.324,t)-0.018],[0.03,0.05,0.04],[0.5,0,0]);
      b.put('tail|body',GEO.sph,c,[0,0.62-i*0.065,-0.37-i*0.028],[0.04,0.055,0.04]);});
    [[-1,0.2],[1,0.2],[-1,-0.2],[1,-0.2]].forEach((l,i)=>b.put('l'+i+'|gloss',GEO.sph,0xffd860,[l[0]*0.24*0.32,0.03,l[1]+0.02],[0.042,0.03,0.05]));},
  pegasus(b){K.beast(b,{type:'zebra',tint:{body:0xf4f6ff,belly:0xffffff,snout:0xdde4f4,stripes:0,hmane:0x9ad0ff}});
    for(const s of[-1,1])wingsFeather(b,s,[s*0.09,0.69,0.14],[0xffffff,0xf4f8ff,0xe4f0ff,0xcfe6ff,0xb8dcff],0.5,0.55);
    b.pivot('wL',[-0.09,0.69,0.14]).pivot('wR',[0.09,0.69,0.14]);
    for(let i=0;i<4;i++)b.put('tail|body',GEO.sph,0x9ad0ff,[0,0.6-i*0.07,-0.37-i*0.03],[0.035,0.055,0.035]);},
  griffin(b){K.beast(b,{type:'lion',tint:{body:0xf4ecd8,belly:0xf8f0dc,lmane:0xfaf6ee,snout:0xffc838,ear:'pointy'}});
    const by=0.45,H=0.3,hy=0.525,hz=0.38;
    b.put('body',GEO.sph,0xc8984f,[0,by,-0.1],[0.14,H*0.52,0.25]);
    b.put('head|gloss',GEO.cone,0xffb820,[0,hy-0.03,hz+0.17],[0.036,0.1,0.03],[Math.PI/2+0.35,0,0]);
    for(const s of[-1,1])wingsFeather(b,s,[s*0.1,by+0.12,0.12],[0xf2dca0,0xe0b870,0xc8984f,0xa87838,0x8a5a28],0.55,0.5);
    b.pivot('wL',[-0.1,by+0.12,0.12]).pivot('wR',[0.1,by+0.12,0.12]);},
  haetae(b){K.beast(b,{type:'lion',tint:{body:0x5ab8a8,belly:0x9ae0c8,lmane:0x2a6a9a,snout:0x8ad8c0,tail:'bushy'}});
    const by=0.45,hy=0.525,hz=0.38;
    b.put('head|gloss',GEO.cone,0xffd860,[0,hy+0.21,hz+0.02],[0.028,0.14,0.028],[0.25,0,0]);
    for(const s of[-1,1])for(let i=0;i<3;i++)b.put('gloss',GEO.sph,0xffd860,[s*0.13,by+0.04-i*0.03,0.12-i*0.13],[0.02,0.03,0.03]);
    b.put('gloss',GEO.sph,0xffcc40,[0,by-0.06,0.34],[0.04,0.04,0.04]);b.put('body',GEO.sph,0xd84040,[0,by+0.0,0.31],[0.12,0.025,0.04],[0.3,0,0]);},
  moonrabbit(b){K.beast(b,{type:'rabbit',tint:{body:0xf8f6ff,belly:0xffffff}});
    const hy=0.27,hz=0.38;
    for(const sx of[-1,1]){b.put('head|body',GEO.sph,0xfaf8ff,[sx*0.035,hy+0.12,hz-0.03],[0.022,0.1,0.032],[-0.25,0,sx*0.32]);
      b.put('head|emit',GEO.sph,0xffd0e4,[sx*0.037,hy+0.12,hz-0.022],[0.01,0.07,0.016],[-0.25,0,sx*0.32]);}
    b.put('head|emit',GEO.sph,0xffe890,[0,hy+0.06,hz+0.06],[0.026,0.026,0.01]);
    b.put('head|body',GEO.sph,0xfaf8ff,[0.012,hy+0.066,hz+0.066],[0.02,0.02,0.01]);
    b.put('body|emit',GEO.sph,0xfff2b0,[0,0.24,-0.2],[0.06,0.06,0.06]);},
  babydragon(b){const B=0x4ac8a0,L=0xf6e08a,Wg=0x9a7ae8,Hn=0xfff4d8;
    b.put('body',GEO.sph,B,[0,0.32,0],[0.17,0.17,0.22]);b.put('body',GEO.sph,L,[0,0.27,0.06],[0.13,0.13,0.16]);
    b.put('head|body',GEO.sph,B,[0,0.52,0.24],[0.13,0.12,0.13]);b.put('head|body',GEO.sph,B,[0,0.47,0.35],[0.085,0.068,0.085]);
    for(const s of[-1,1]){b.put('head|gloss',GEO.sph,0x111111,[s*0.066,0.55,0.32],[0.036,0.04,0.03]);b.put('head|body',GEO.cone,Hn,[s*0.06,0.64,0.19],[0.024,0.09,0.024],[-0.45,0,s*-0.2]);
      b.put('head|body',GEO.sph,0x2a8a6a,[s*0.03,0.49,0.43],[0.012,0.01,0.008]);
      b.put('body',GEO.sph,B,[s*0.1,0.14,0.1],[0.05,0.08,0.06]);b.put('body',GEO.sph,B,[s*0.1,0.14,-0.1],[0.055,0.085,0.065]);
      b.seg(s<0?'wL|body':'wR|body',[s*0.07,0.44,0.02],[s*0.38,0.66,-0.04],0.02,B);
      const k=s<0?'wL|wing':'wR|wing';b.put(k,GEO.sph,Wg,[s*0.24,0.5,-0.07],[0.19,0.012,0.13],[0,s*0.2,s*0.55]);b.put(k,GEO.sph,Wg,[s*0.34,0.56,-0.15],[0.11,0.012,0.11],[0,s*0.3,s*0.55]);}
    b.pivot('wL',[-0.07,0.45,0]).pivot('wR',[0.07,0.45,0]).pivot('head',[0,0.46,0.18]);
    for(let i=0;i<5;i++)b.put('body',GEO.cone,L,[0,0.49-i*0.02,0.12-i*0.08],[0.022,0.05,0.022],[-0.3,0,0]);
    b.line('tail|body',[[0,0.3,-0.18],[0,0.26,-0.36],[0,0.3,-0.53],[0,0.37,-0.66]],0.075,B,true);b.put('tail|body',GEO.cone,L,[0,0.4,-0.7],[0.04,0.08,0.02],[-0.9,0,0]);b.pivot('tail',[0,0.3,-0.18]);},
  phoenix(b){const Rr=0xff5a2a,O=0xffa030,Y=0xffe060;
    b.put('body',GEO.sph,O,[0,0.3,0],[0.11,0.11,0.2]);b.put('body',GEO.sph,Y,[0,0.27,0.08],[0.09,0.1,0.12]);
    b.put('head|body',GEO.sph,Rr,[0,0.42,0.22],[0.075,0.075,0.08]);b.put('head|gloss',GEO.cone,Y,[0,0.41,0.31],[0.022,0.065,0.022],[Math.PI/2,0,0]);
    for(const s of[-1,1])b.put('head|gloss',GEO.sph,0x111111,[s*0.042,0.44,0.27],[0.017,0.017,0.015]);
    for(let i=0;i<3;i++){b.put('head|body',GEO.cone,i===1?Y:Rr,[0,0.5,0.2-i*0.04],[0.016,0.09,0.016],[-0.7,0,0]);b.put('head|emit',GEO.sph,Y,[0,0.55,0.15-i*0.05],[0.016,0.016,0.016]);}
    for(const s of[-1,1]){const k=s<0?'wL|wing':'wR|wing';for(let i=0;i<5;i++){const a=0.45,r=0.1+i*0.085;
      b.put(k,GEO.sph,i<2?Rr:i<4?O:Y,[s*Math.cos(a)*r,0.34+Math.sin(a)*r,-0.02-i*0.025],[0.07,0.012,0.15-i*0.015],[0,s*0.15,s*a]);}
      b.put(s<0?'wL|emit':'wR|emit',GEO.sph,0xfff2a0,[s*Math.cos(0.45)*0.48,0.34+Math.sin(0.45)*0.48,-0.12],[0.03,0.01,0.05]);}
    b.pivot('wL',[-0.05,0.34,0]).pivot('wR',[0.05,0.34,0]);
    for(const x of[-0.09,0,0.09]){b.line('body',[[0,0.28,-0.16],[x*0.5,0.24,-0.42],[x,0.2,-0.7],[x*1.3,0.25,-0.95]],0.03,x?Rr:O,true);b.put('emit',GEO.sph,Y,[x*1.3,0.25,-0.97],[0.035,0.012,0.05]);}}
});
/* ---- 신비한 친구 7종 ---- */
const MYTH_SP=[
  {t:'zebra',id:'unicorn',name:'유니콘',grp:2,tier:3,n:3,model:'unicorn',c:{},zones:['meadow'],min:150,max:190,ds:.007,mx:1.6,hp:4,food:'fruit',
    fact:'이마의 뿔은 달빛을 모아 반짝여요. 무지개 갈기는 기분이 좋을수록 색이 더 또렷해진대요.',hint:'신비한 세계 · 꽃 들판 (그물로 묶은 뒤 잡아요)'},
  {t:'zebra',id:'pegasus',name:'페가수스',grp:2,tier:3,n:2,model:'pegasus',c:{},zones:['meadow'],min:170,max:210,ds:.0068,mx:1.6,hp:5,food:'leaf',
    fact:'하늘을 나는 하얀 말이에요. 놀라면 날개를 활짝 펴고 바람처럼 달려가요.',hint:'신비한 세계 · 언덕과 들판 (그물로 묶은 뒤 잡아요)'},
  {t:'zebra',id:'griffin',name:'그리핀',grp:2,tier:3,n:2,model:'griffin',c:{},zones:['meadow'],min:160,max:220,ds:.007,mx:1.7,hp:6,food:'meat',
    fact:'독수리 머리와 날개, 사자 몸을 가졌어요. 반짝이는 수정 조각을 둥지에 모으는 걸 좋아해요.',hint:'신비한 세계 · 수정 나무 근처 (그물로 묶은 뒤 잡아요)'},
  {t:'zebra',id:'haetae',name:'해태',grp:2,tier:3,n:2,model:'haetae',c:{},zones:['meadow'],min:120,max:160,ds:.0075,mx:1.4,hp:5,food:'fruit',
    fact:'옛이야기 속 우리나라 수호 동물이에요. 옳고 그름을 가릴 줄 알고, 불을 막아 준다고 해서 궁궐 앞을 지켜요.',hint:'신비한 세계 · 들판 (그물로 묶은 뒤 잡아요)'},
  {t:'jackrabbit',id:'moonrabbit',name:'달토끼',grp:2,tier:2,n:3,model:'moonrabbit',c:{},zones:['meadow'],min:35,max:50,food:'leaf',glow:0xfff2c0,glowS:1.6,
    fact:'달에서 내려온 하얀 토끼예요. 이마에 초승달 무늬가 있고, 몸이 은은하게 빛나요.',hint:'신비한 세계 · 들판 (엄청 빨라요)'},
  {t:'morpho',id:'babydragon',name:'아기 드래곤',grp:1,tier:3,n:4,model:'babydragon',c:{},zones:['meadow','bank'],min:60,max:90,ds:.012,mx:1.1,speed:1.3,perch:0,catch:.45,fh:[1.2,2.8],food:'fruit',
    fact:'아직 불 대신 반짝이는 빛 방울을 뿜어요. 날개가 작아서 파닥파닥 열심히 날아요.',hint:'신비한 세계 · 들판과 물가 위 (잠자리채)'},
  {t:'morpho',id:'phoenix',name:'불사조',grp:4,tier:4,n:1,model:'phoenix',c:{},zones:['meadow'],min:90,max:130,ds:.009,mx:1.3,speed:1.6,perch:0,catch:.3,fh:[1.8,3.2],food:'fruit',glow:0xffa040,glowS:2.2,
    fact:'꼬리깃이 노을처럼 타오르지만 뜨겁지 않아요. 아주 오래 살고, 다시 태어날 때마다 더 밝게 빛난대요.',hint:'신비한 세계 · 하늘 낮은 곳 (아주 드물어요)'}];
for(const d of MYTH_SP){const T0=SPI[d.t];const s=Object.assign({},T0,d,{reg:'rift',time:'any',rift:1,myth:1});delete s.t;delete s.rare;delete s.idx;delete s.aggro;delete s.dmg;s._rt=0;
  if(!s.food)s.food=T0.food||'cricket';if(s.mode==='beast'&&s.catch===undefined)s.catch=0.95;SPI[s.id]=s;}
const MYTH=MYTH_SP.map(d=>SPI[d.id]);
const mythDex=()=>MYTH.filter(s=>save.dex[s.id]).length;
regMassC.rift=[...RIFT,...MYTH].reduce((a,s)=>a+spMass(s),0);
for(const sp of RIFT)sp.n=Math.max(1,Math.ceil(sp.n*0.5));/* 원래 이상 생물은 반으로 → 신비한 친구가 중심 */
const FGLOW={};
function mythMake(sp,o){makeCreature(sp,o);const c=creatures[creatures.length-1];if(!c||c.sp!==sp)return null;
  if(sp.glow){const m=FGLOW[sp.id]||(FGLOW[sp.id]=shared(new T.SpriteMaterial({map:glowTex,color:sp.glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0.6})));
    const g=new T.Sprite(m);g.scale.setScalar(sp.glowS||1.6);g.position.set(0,0.3,0);c.mesh.add(g);c.glow=g;}return c;}
const _eco1310=ecoMul;ecoMul=function(sp){const m=_eco1310(sp);return FAIRY.on&&!sp.rift?m*0.1:m;};
const _man1310=manage;manage=function(initial){_man1310(initial);if(!FAIRY.on)return;
  for(const sp of MYTH){let tgt=sp.n;if(sp.tier>=4){if(!sp._rt||now>sp._rt){sp._rt=now+30;sp._extra=Math.random()<0.5*luck();}tgt=sp._extra?1:0;}
    let need=tgt-creatures.filter(c=>c.sp===sp).length;if(need<=0)continue;const sp0=spotsFor(sp);if(!sp0.length)continue;
    for(let i=0;i<need;i++){const o=pick(sp0);if(!initial&&Math.hypot(o.p.x-player.x,o.p.z-player.z)<14)continue;try{mythMake(sp,o);}catch(e){if(!FAIRY.err){FAIRY.err=String(e&&e.stack||e);console.warn('myth',e);}}}}};
const _ucr1310=updCreature;updCreature=function(c,dt,t){_ucr1310(c,dt,t);const sp=c.sp;if(!sp.myth||c.gone)return;
  if(sp.mode==='beast'&&c.piv&&c.piv.wL){const mv=c.flee>0||c.moving;const a=mv?0.35+Math.sin(t*10+c.phase)*0.55:0.06+Math.sin(t*1.6+c.phase)*0.05;c.piv.wL.rotation.z=-a;c.piv.wR.rotation.z=a;}
  if(c.glow)c.glow.material.opacity=0.5+0.2*Math.sin(t*3+c.phase);};
/* ---- 화면: 시계 ---- */
{const st=document.createElement('style');st.textContent=`body.fairyOn #anomT{display:none!important}
#mythT{position:fixed;left:50%;transform:translateX(-50%);top:calc(104px + var(--safe-area-inset-top,env(safe-area-inset-top)));z-index:6;display:none;background:linear-gradient(135deg,#7a5ae0dd,#e070b8dd);color:#fff;border-radius:16px;padding:5px 12px;font:14px 'Jua',sans-serif;pointer-events:none}
body.fairyOn #mythT.on{display:block}#mythT.warn{background:#c0306add}
.mythHead{grid-column:1/-1;font:15px 'Jua',sans-serif;color:#5a3aa0;margin:6px 2px 2px}`;document.head.appendChild(st);
  const t=document.createElement('div');t.id='mythT';document.body.appendChild(t);}
const _ux1310=uxFrame;uxFrame=function(dt){_ux1310(dt);try{fairyFrame(dt);}catch(e){if(!FAIRY.err){FAIRY.err=String(e&&e.stack||e);console.warn('fairy',e);}}};
/* ---- 도감 '🌀 이상' 탭: 신비한 친구를 맨 위에 ---- */
riftTab=function(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="rift"]'))return;tb.insertAdjacentHTML('beforeend',`<button data-r="rift" class="anom${dexReg==='rift'?' on':''}">🌀 이상<small>${riftDex()+mythDex()}/${RIFT.length+MYTH.length}</small></button>`);};
renderRiftDex=function(){const keep=dexReg;dexReg=REG&&REGIONS[REG.id]&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';_rd110();dexReg=keep;
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));riftTab();$('#dTabs').querySelector('[data-r="rift"]').classList.add('on');
  const pass=sp=>typeof dexPass!=='function'||dexPass(sp);
  const card=sp=>{const r=save.dex[sp.id];return `<button class="dc${r?' has':''}" data-s="${sp.id}"><div class="ph" style="--tc:${tierOf(sp).col}">${artImg(sp,false)}${tierBadge(sp,1)}${r?'':'<span class="q">?</span>'}</div><div class="nm">${r?sp.name:'???'}</div>${r?`<div class="sb">${r.n}마리 · 최고 ${r.best>=100?(r.best/100).toFixed(2)+'m':r.best.toFixed(1)+'cm'}</div>`:hintChips(sp)}</button>`;};
  const lm=MYTH.filter(pass),lr=RIFT.filter(pass);
  let h=`<div class="riftIntro">✨ 시공 균열 너머 '신비한 세계'에서만 만나는 친구들<small>도감을 10종 넘게 모으면 현실 지역 어딘가에 가끔 시공 균열이 열려요. 밤·안개·비·달밤과 숨은 구역에서 더 자주 열리고, 미니맵에 🌀로 보여요. 균열 너머 무지개 숲에는 유니콘·아기 드래곤 같은 신비한 친구들이 살아요. 사육장에는 ${RIFT_PET_MAX}마리까지 함께 지낼 수 있고, 시간이 달라서 알은 낳지 않아요.</small></div><div class="grid">`;
  if(lm.length)h+=`<div class="mythHead">🐉 신비한 친구 ${mythDex()}/${MYTH.length}</div>`+lm.map(card).join('');
  if(lr.length)h+=`<div class="mythHead">🌀 이상 생물 ${riftDex()}/${RIFT.length}</div>`+lr.map(card).join('');
  h+='</div>';if(!lm.length&&!lr.length)h=`<div class="dempty">조건에 맞는 친구가 없어요</div>`;$('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 신비한 친구 ${mythDex()}/${MYTH.length}종 · 이상 생물 ${riftDex()}/${RIFT.length}종 · 시공 균열 ${save.rift.seen}번 발견 · ${save.rift.enter}번 들어감`;};
/* ---- 업적 ---- */
A13('myth1',3,'신비한 첫 만남','신비한 세계에서 신비한 친구 처음 만나기',()=>mythDex(),1,{c:300,s:10});
A13('myth4',3,'전설 수집가','신비한 친구 4종 만나기',()=>mythDex(),4,{c:800,s:20});
A13('mythall',3,'신화 탐험가','신비한 친구 7종 모두 만나기',()=>mythDex(),MYTH.length,{c:3000,s:60},'신화 탐험가');
if(window.__dbg)Object.assign(window.__dbg,{anomEnter:()=>anomEnter(),anomExit:a=>anomExit(a),FAIRY,MYTH,mythDex,fairyH,mythSpawn:(id)=>{const sp=SPI[id];if(!sp||!FAIRY.on)return null;const s0=spotsFor(sp);if(!s0.length)return null;
  let best=s0[0],bd=1e9;for(const o of s0){const d=Math.abs(Math.hypot(o.p.x-player.x,o.p.z-player.z)-8);if(d<bd){bd=d;best=o;}}const c=mythMake(sp,best);return c?{x:c.pos.x,z:c.pos.z}:null;}});
/* v1.31 신비한 세계: 야영지가 없는 세계에서 바위·풀 배치가 CAMP를 읽다 멈추지 않게 먼 가상 지점을 잠시 빌려 준다 */
{const _far={x:1e4,z:1e4};
 const wrapCamp=f=>function(){if(!FAIRY.on||CAMP)return f.apply(this,arguments);CAMP=_far;try{return f.apply(this,arguments);}finally{CAMP=null;}};
 buildRocks=wrapCamp(buildRocks);buildPlants=wrapCamp(buildPlants);}
