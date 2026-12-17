/* ================= v1.103.0 바다 지역 · 모래사장 조개 캐기 · 바다 친구 =================
   이산이 아이디어(지웅님 승인): "바다로 날아가서 모래사장에서 조개를 캐고, 산갈치랑 개복치를 잡고 싶어요".
   1) 스물다섯 번째 지역 '바다'(id ocean). 길고 하얀 모래사장, 발목까지 오는 얕은 물, 헤엄치고 잠수하는 깊은 바다,
      밀려왔다 부서지는 파도(하얀 물거품 줄 4개 + 파도 소리), 멀리 펄쩍 뛰는 돌고래, 야자나무·소나무 숲, 갯메꽃·갯부추.
   2) 모래사장 조개 캐기: 젖은 모래의 뽀글뽀글 숨구멍(지도에 하늘색 점, 반짝이 구멍 2곳). '조개 캐기'를 누르면 호미로
      모래를 긁어 조개가 나와요. 조개 6종(바지락★1 · 백합★2 · 대합★3 · 가리비★3 · 뿔소라★4 · 대왕조개★5).
      8번 연속 새 조개가 없으면 못 만난 조개가 꼭 나와요. 빈 구멍에선 가끔 바닷가 보물(바다 유리·성게 껍데기·소라·진주).
   3) 바다 친구 24종: 개복치★4 · 남방큰돌고래★5 · 노무라입깃해파리 · 복섬 · 용치놀래기 · 별불가사리 · 달랑게 · 엽낭게 · 참집게 ·
      붉은바다거북 · 쇠제비갈매기 · 흰물떼새 · 풀게(돌) + 잠수 산갈치★5 · 해마 · 문어 · 노랑가오리 · 감성돔 + 조개 6종.
   4) 🧭 다음 목표: 바다에선 '🐚 모래 구멍을 찾아 조개 캐기 n/6', 다른 곳에선 아직 안 가 본 바다로 가 보기.
   5) 업적 7개(첫 조개 · 조개잡이 달인 · 조개 박사 · 바다의 전설 · 개복치 친구 · 바다 탐험가 · 바다 박사), 캠프 사람 2명.
   저장: 새 칸 없음(저장 v13 그대로). save.trk.clam={n,f,p}, save.trk.ocv 만 채워 써요. */
const OC={waves:[],far:null,dol:null,dolT:12,err:null,trees:0,palms:0,zones:null,surfT:0};
function errOc(e){if(!OC.err){OC.err=String(e&&e.stack||e).slice(0,1200);console.warn('v11030',e);}}
/* ---- 지형: 바닷가 선(ocShore)을 기준으로 바다 쪽은 점점 깊게, 땅 쪽은 모래사장 → 모래 언덕 → 풀밭·소나무 숲 ---- */
function ocShore(x){return -8+3*Math.sin(x*0.045+0.5)+1.2*Math.sin(x*0.13);}
function ocS(x,z){return z-ocShore(x);}
function ocNear(x,z){return ocS(x,z);}
function ocRaw(x,z){const s=ocS(x,z);let h;
  if(s>=0){h=WATER_Y+0.05+s*0.034+0.035*Math.sin(x*0.7+z*0.31)*smooth(2,10,s)*smooth(30,16,s);
    h+=smooth(16,30,s)*(0.7+0.35*Math.sin(x*0.09+1.3)+0.2*Math.sin(x*0.23));
    h+=smooth(32,52,s)*(0.45*Math.sin(x*0.05)*Math.cos(z*0.06)+0.25*Math.sin(x*0.12+z*0.09)+0.35);}
  else{const d=-s;
    if(d<3)h=WATER_Y+0.05-0.17*(d/3);
    else if(d<16)h=WATER_Y-0.12-0.45*((d-3)/13);
    else if(d<26){const k=(d-16)/10;h=WATER_Y-0.57-1.8*k*k*(3-2*k);}
    else h=Math.max(-6.5,WATER_Y-2.37-0.12*(d-26));
    h+=0.05*Math.sin(x*0.5+z*0.2)*smooth(3,8,d);}
  return h;}
function ocH(x,z){let h=ocRaw(x,z);
  if(CAMP){const f=smooth(6,12,Math.hypot(x-CAMP.x,z-CAMP.z));if(f<1)h=h*f+ocRaw(CAMP.x,CAMP.z)*(1-f);}
  if(AIR){const f=smooth(11,19,Math.hypot(x-AIR.x,z-AIR.z));if(f<1)h=h*f+ocRaw(AIR.x,AIR.z)*(1-f);}
  h+=smooth(80,98,Math.max(Math.abs(x),z))*10*smooth(-2,10,ocS(x,z));
  return h;}
function ocColor(x,z,h,out){const s=ocS(x,z),c=ocColor.c||(ocColor.c=new T.Color()),c2=ocColor.c2||(ocColor.c2=new T.Color());
  const n=0.5+0.5*Math.sin(x*0.41+Math.cos(z*0.33)*2),g=smooth(16,32,s+4*Math.sin(x*0.11));
  c.copy(PC.sand).multiplyScalar(0.93+n*0.1);
  const wet=smooth(3.5,0.4,s);if(wet>0)c.lerp(c2.set(0xb8a47e),wet*0.8);
  if(s<0)c.lerp(c2.set(0xcab68c),smooth(0,6,-s)*0.5);
  out.lerp(c,1-g);
  if(s>44)out.lerp(PC.fa,smooth(44,62,s)*0.45);
  if(s>8){const pd=pathDist(x,z);if(pd<2.4)out.lerp(c2.set(0xd2bf98),smooth(2.4,0.9,pd)*0.75);}}
/* ---- 나무: 모래 언덕엔 야자나무, 안쪽엔 소나무 숲 ---- */
function ocTrees(){const tr=W.trees;
  try{const bad=(x,z,r)=>pathDist(x,z)<2.8||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<10)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6||!farFrom(x,z,tr,r);
    for(let i=0;i<5000&&OC.palms<34;i++){const x=R(-84,84),s=R(15,34),z=ocShore(x)+s;if(z>84||bad(x,z,6.5))continue;addTree(x,z,'palm');OC.palms++;}
    for(let i=0;i<8000&&OC.trees<70;i++){const x=R(-86,86),z=R(40,86);if(ocS(x,z)<46||bad(x,z,5.5))continue;addTree(x,z,'n');OC.trees++;}
    const cand=tr.filter(t=>t.kind==='n'&&!t.sap&&pathDist(t.x,t.z)>3).sort((p,q)=>pathDist(p.x,p.z)-pathDist(q.x,q.z)).slice(0,6);
    for(const o of cand){o.kind='oak';o.sap=true;o.s=1.5;o.H=3.2;o.rb=0.42;o.rt=0.3;}
  }catch(e){errOc(e);}}
/* ---- 캠프: 파란 텐트 + 줄무늬 파라솔 + 해변 의자 + 안전요원 망루 ---- */
function ocCamp(mb,x,z){
  try{propTent(x+2,z,0,0x2a8ab0,'ridge');W.solids.push({x:x+2,z,hx:1.6,hz:1.6,ry:0});
    propCrates(x-1.9,z+2);W.solids.push({x:x-1.8,z:z+2,hx:0.6,hz:0.6,ry:0});
    const para=(px,pz,c1,c2)=>{const y=heightAt(px,pz);mb.put('flat',GEO.cyl,0xf2f2f2,[px,y+1.1,pz],[0.05,2.2,0.05]);
      for(let k=0;k<8;k++){const a=k/8*6.283;mb.put('flat',GEO.box,k%2?c1:c2,[px+Math.cos(a)*0.62,y+2.05,pz+Math.sin(a)*0.62],[1.3,0.06,0.5],[0,-a,0.32]);}
      mb.put('flat',GEO.sph,0xffffff,[px,y+2.25,pz],[0.1,0.1,0.1]);W.solids.push({x:px,z:pz,hx:0.12,hz:0.12,ry:0});};
    const chair=(px,pz,ry,col)=>{const y=heightAt(px,pz);mb.put('flat',GEO.box,col,[px,y+0.32,pz],[0.55,0.06,1.2],[0.0,ry,0]);
      mb.put('flat',GEO.box,col,[px+Math.sin(ry)*0.55,y+0.58,pz+Math.cos(ry)*0.55],[0.55,0.06,0.6],[0.7,ry,0]);
      for(const sx of[-0.24,0.24])for(const sz of[-0.5,0.5])mb.put('flat',GEO.box,0xd8d8d8,[px+sx*Math.cos(ry)+sz*Math.sin(ry),y+0.16,pz-sx*Math.sin(ry)+sz*Math.cos(ry)],[0.04,0.32,0.04]);};
    para(x-6,z-7,0xe8402a,0xffffff);chair(x-7.2,z-6,0.3,0x2a8ad8);chair(x-4.8,z-6.2,-0.2,0xf0c030);
    para(x+9,z-18,0x2a8ad8,0xffffff);chair(x+10,z-17,0.1,0xe8402a);
    /* 안전요원 망루 (부딪혀요) */
    {const tx=x+16,tz=z-24,y=heightAt(tx,tz);for(const sx of[-0.7,0.7])for(const sz of[-0.7,0.7])mb.put('flat',GEO.box,0xf2f2f2,[tx+sx,y+1.1,tz+sz],[0.12,2.2,0.12]);
      mb.put('flat',GEO.box,0xe8402a,[tx,y+2.25,tz],[1.8,0.12,1.8]);mb.put('flat',GEO.box,0xffffff,[tx,y+2.6,tz-0.85],[1.8,0.6,0.08]);
      for(const sx of[-0.85,0.85])mb.put('flat',GEO.box,0xffffff,[tx+sx,y+2.6,tz],[0.08,0.6,1.8]);
      for(const sx of[-0.8,0.8])for(const sz of[-0.8,0.8])mb.put('flat',GEO.cyl,0xe8e8e8,[tx+sx,y+3.2,tz+sz],[0.04,1.2,0.04]);
      mb.put('flat',GEO.box,0xe8402a,[tx,y+3.85,tz],[2.2,0.1,2.2]);
      for(let i=0;i<5;i++)mb.put('flat',GEO.box,0xd0d0d0,[tx,y+0.25+i*0.42,tz+1.05+i*0.05],[0.6,0.05,0.12]);
      W.solids.push({x:tx,z:tz,hx:0.95,hz:0.95,ry:0});}
    /* 물가 나무 보트 */
    {const bx=x+2,bz=ocShore(x+2)+3.5,y=heightAt(bx,bz);mb.put('flat',GEO.sph,0x2a6ab0,[bx,y+0.25,bz],[0.9,0.32,2.0]);mb.put('flat',GEO.sph,0x8a5a32,[bx,y+0.36,bz],[0.78,0.18,1.8]);
      W.solids.push({x:bx,z:bz,hx:0.8,hz:1.8,ry:0});}
  }catch(e){errOc(e);}}
/* ---- 먼 풍경: 끝없는 바다(물 재질 그대로) + 바다 섬 + 뒤쪽 초록 언덕 ---- */
waterMat.userData.shared=true;
function ocHorizon(mb){
  try{for(let i=0;i<34;i++){const a=i/34*6.283+R(-0.05,0.05),r=R(125,165),px=Math.cos(a)*r,pz=Math.sin(a)*r;if(pz<ocShore(px>0?100:-100)+18)continue;
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.26,0.34),0.35,R(0.22,0.32)),[px,-3,pz],[R(24,38),R(8,14),R(20,32)],[0,R(0,3),0]);}
    for(const sx of[-1,1]){const zs=ocShore(sx*100);for(let k=0;k<5;k++){const px=sx*(118+k*30);mb.put('flat',GEO.sph,0xe8dcc0,[px,WATER_Y-0.6,zs+7],[18,1,10]);}}
    const g=new T.Group();
    const strip=(w,d,x,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),waterMat);m.rotation.x=-Math.PI/2;m.position.set(x,WATER_Y,z);m.renderOrder=2;g.add(m);};
    strip(1400,600,0,-400);strip(600,200,400,0);strip(600,200,-400,0);
    const bed=new T.Mesh(new T.PlaneGeometry(1400,800).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:0x1e5a6a}));bed.position.set(0,-7.2,-300);g.add(bed);
    world.add(g);OC.far=g;}catch(e){errOc(e);}}
/* ---- 구역: 젖은 모래(bank) · 얕은 바다(pond) · 먼 바다(ocfar) · 풀밭(meadow) · 소나무 숲(forest) ---- */
function ocZones(ZS){
  try{const V=(x,y,z)=>({p:new T.Vector3(x,y,z)});
    ZS.meadow=ZS.meadow.filter(m=>ocS(m.p.x,m.p.z)>=6);
    ZS.forest=ZS.meadow.filter(m=>ocS(m.p.x,m.p.z)>40);if(ZS.forest.length<40)ZS.forest=ZS.meadow;
    ZS.bank=[];for(let i=0;i<3000&&ZS.bank.length<350;i++){const x=R(-84,84),z=ocShore(x)+R(-1.5,6);if(Math.abs(z)>84)continue;ZS.bank.push(V(x,heightAt(x,z),z));}
    ZS.pond=[];for(let i=0;i<3000&&ZS.pond.length<200;i++){const x=R(-84,84),z=ocShore(x)-R(5,26);if(z<-84||!isDeep(x,z))continue;ZS.pond.push(V(x,WATER_Y,z));}
    ZS.ocfar=[];for(let i=0;i<3000&&ZS.ocfar.length<160;i++){const x=R(-82,82),z=ocShore(x)-R(22,52);if(z<-84||!isDeep(x,z))continue;ZS.ocfar.push(V(x,WATER_Y,z));}
    ZS.stream=[];OC.zones={bank:ZS.bank.length,pond:ZS.pond.length,ocfar:ZS.ocfar.length,meadow:ZS.meadow.length};}catch(e){errOc(e);}}
/* 그림 풀: 물가 풀포기는 마른 모래 위쪽에만, 바다 위에 물풀은 없어요 */
{const _baw=buildArtWorld;buildArtWorld=function(pick,clear){if(!REG||REG.id!=='ocean')return _baw(pick,clear);const zs=W.ZS,kb=zs.bank,kp=zs.pond;
  zs.bank=kb.filter(b=>ocS(b.p.x,b.p.z)>3.5);zs.pond=[];try{return _baw(pick,clear);}finally{zs.bank=kb;zs.pond=kp;}};}
/* 잠수 웅덩이 대신 넓은 바다 전체: 깊은 곳에 격자로 '물속 친구가 나오는 곳'을 깔아요(땅은 파지 않아요) */
{const _dp=deepPools;deepPools=function(){_dp();if(!REG||REG.id!=='ocean'||ZN.k)return;DP.pools.length=0;DP.secret=null;
  for(let x=-78;x<=78;x+=22)for(let z=-88;z<=-14;z+=16){if(WATER_Y-ocRaw(x,z)>1.6)DP.pools.push({x,z,r:14,d:0,sea:1});}};}
/* ---- 그림·생물 등록 ---- */
Object.assign(FIELD_ART,{mola:0.863,ipdolphin:0.387,nomura:1.249,grasspuffer:0.574,rainwrasse:0.379,starfish:1.08,dallangge:1.652,sandbubbler:1.736,chamjipge:1.299,loggerhead:1.216,
  oarfish:3.507,seahorse:0.418,octopus:1.365,stingray:1.552,blackbream:1.91,bajirak:1.45,baekhap:1.313,daehap:1.34,scallop:1.231,turban:1.12,giantclam:1.501,pulge:1.542});
for(const id of['mola','nomura','oarfish','seahorse','octopus','blackbream'])FA_SIDE.add(id);
Object.assign(B15_ASP,{littletern:[1.646,2.16],kplover:[1.103,2.09]});
Object.assign(ART_ASP,{'ocean/flower_a':2.127,'ocean/flower_b':0.98,'ocean/key_main':1.778,'ocean/plant_bush':1.277,'ocean/plant_pond':0.98,'ocean/plant_reeds':0.98,'ocean/plant_scatter':2.306,'ocean/rock':1.344,
  'ocean/sky_day':3.0,'ocean/sky_night':3.0,'ocean/tex_dirt':1.0,'ocean/tex_grass':1.0,'ocean/tex_riverbed':1.0,'ocean/tree_a':0.871,'ocean/tree_b':1.071,'ocean/tree_bank':0.871,'ocean/tree_c':1.071,'ocean/wind_a':0.812,'ocean/wind_b':0.812,'ocean/wind_c':0.812});
BUSH127.ocean=[0x6a8a4a,0x7a9a52,0x5a7a3a];
AW.ocean={trees:[['tree_a',.7],['tree_c',.3]],th:[6,9],tin:6,bh:[5,7],reeds:[0.6,0.9],pond:[0.5,0.8],fl:[0.45,0.7],bush:[0.8,1.2],sc:[0.6,1.0],rock:[0.9,1.8],nf:60,nb:22,ns:50,nr:16,wz:[0.18,0.16,0.16]};
ZONES19.ocean=[{gates:[]}];
T145.ocean={d:[['surf',4,8],['gull',8,16]],n:[['surf',5,9]]};
const CLAM_IDS=['bajirak','baekhap','daehap','scallop','turban','giantclam'];
const OCEAN_IDS=()=>SPECIES.filter(s=>s.reg==='ocean').map(s=>s.id);
const ocDex=()=>SPECIES.filter(s=>s.reg==='ocean'&&save.dex[s.id]).length;
const clamDex=()=>CLAM_IDS.filter(id=>save.dex[id]).length;
function clamTrk(){if(!save.trk||typeof save.trk!=='object'||Array.isArray(save.trk))save.trk={};let c=save.trk.clam;if(!c||typeof c!=='object'||Array.isArray(c))c=save.trk.clam={};for(const k of['n','f','p'])if(typeof c[k]!=='number')c[k]=0;return c;}
/* ---- 캠프 사람들 ---- */
{const add=[
  {id:'ochaenyeo',reg:'ocean',hk:'camp',name:'순덕 할머니',job:'해녀',em:'🤿',lk:{skin:0xc89a72,shirt:0x2a2a32,pants:0x2a2a32,hair:0xd8d8d8,h:1.52,hat:'cap'},
    when:(n,r)=>n||r?'in':'yard',where:'바닷가 캠프 · 낮엔 마당, 밤·비엔 텐트 안',
    hi:['어서 와라! 할머니는 숨 한 번 참고 바다 밑까지 들어가 전복이랑 소라를 따는 해녀란다.','바다는 넓고 깊어. 숨이 차기 전에 꼭 올라와야 한다.'],
    tip:['젖은 모래에 뽀글뽀글 작은 구멍이 보이지? 그 밑에 조개가 숨을 쉬고 있단다.','반짝이는 구멍엔 귀한 조개가 있을지도 몰라. 대왕조개는 할머니도 딱 한 번 봤어.','산갈치는 깊은 바다에 사는 아주 긴 은빛 물고기야. 밤에 잠수하면 만날지도 몰라.'],
    req:[{pool:['bajirak','baekhap'],n:1,say:'바지락이나 백합 하나만 캐다 줄래? 오늘 저녁 조개 미역국을 끓일 거야.',rw:{c:300,p:2}},{pool:['octopus','turban'],n:1,say:'문어나 뿔소라를 만나면 보여 주렴. 할머니가 젊을 때 많이 잡던 친구들이야!',rw:{c:620,s:7,hint:1}}]},
  {id:'oclifeguard',reg:'ocean',hk:'camp',name:'파도 형',job:'해변 안전요원',em:'🛟',lk:{skin:0xd8a880,shirt:0xe8402a,pants:0xf0c030,hair:0x1a1210,h:1.78,hat:'cap'},
    when:(n,r)=>n||r?null:'yard',where:'빨간 망루 옆 · 날씨 좋은 낮',
    hi:['안녕! 나는 이 바닷가를 지키는 안전요원이야. 빨간 망루에서 바다를 지켜봐.','헤엄칠 땐 숨 게이지를 꼭 봐! 숨이 다 떨어지기 전에 위로 올라와.'],
    tip:['개복치는 먼 바다 물 위에 둥둥 떠 있어. 아주 크지만 순해서 뜰채로 잡기 쉬워.','노무라입깃해파리는 촉수에 독이 있어. 뜰채로 조심조심 떠야 해.','돌고래는 아주 빨라. 물 위로 펄쩍 뛰는 걸 보면 그쪽으로 헤엄쳐 가 봐.'],
    req:[{pool:['dallangge','starfish'],n:1,say:'달랑게나 별불가사리를 보여 줄래? 아이들한테 바닷가 친구를 소개하고 싶어.',rw:{c:320,p:2}},{pool:['mola','loggerhead'],n:1,say:'개복치나 붉은바다거북을 만나면 꼭 데려와 줘. 정말 보고 싶어!',rw:{c:680,s:7,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* ---- 파도: 바다 쪽에서 밀려와 모래 위에서 부서지는 하얀 물거품 줄 4개 ---- */
const OCW_N=96;
function ocWavesBuild(){OC.waves.length=0;if(!REG||REG.id!=='ocean')return;
  try{for(let i=0;i<4;i++){const g=new T.BufferGeometry(),P=new Float32Array((OCW_N+1)*2*3),idx=[];
      for(let j=0;j<OCW_N;j++){const a=j*2,b=a+1,c=a+2,d=a+3;idx.push(a,c,b,b,c,d);}
      g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(idx);
      const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,fog:true,side:T.DoubleSide}));m.frustumCulled=false;m.renderOrder=3;world.add(m);
      OC.waves.push({m,ph:i/4,hit:false});}}catch(e){errOc(e);}}
function ocWaves(dt){if(!OC.waves.length)return;const P=player,s0=ocS(P.x,P.z),hide=SW.under||(typeof HOME!=='undefined'&&HOME.on)||s0>70;
  for(const w of OC.waves){w.m.visible=!hide;if(hide)continue;const p=(now/7.5+w.ph)%1,e=p*p*(3-2*p),d=lerp(16,-1.2,e),wd=0.9+1.8*(1-p);
    const pos=w.m.geometry.attributes.position,A=pos.array,x0=P.x-48;
    for(let j=0;j<=OCW_N;j++){const x=x0+j*(96/OCW_N),zs=ocShore(x)-d+0.35*Math.sin(x*0.3+w.ph*9),z1=zs-wd;
      const y0=Math.max(ocRaw(x,zs),WATER_Y)+0.03,y1=Math.max(ocRaw(x,z1),WATER_Y)+0.03,k=j*6;
      A[k]=x;A[k+1]=y0;A[k+2]=zs;A[k+3]=x;A[k+4]=y1;A[k+5]=z1;}
    pos.needsUpdate=true;w.m.material.opacity=Math.pow(Math.sin(p*Math.PI),0.6)*(p>0.85?(1-p)/0.15:1)*0.9*(1-0.5*nf);
    if(p>0.8&&!w.hit){w.hit=true;if(w.ph===0&&s0<30&&now>OC.surfT){OC.surfT=now+6;try{S145.surf();}catch(e){}}}else if(p<0.5)w.hit=false;}}
/* ---- 먼 바다에서 펄쩍 뛰는 돌고래(구경거리) ---- */
function ocDolphin(dt){if(!REG||REG.id!=='ocean'||SW.under||nf>0.6)return;
  if(!OC.dol){const tx=new T.TextureLoader().load('art/ocean/sp/ipdolphin.webp');tx.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:true}));sp.visible=false;scene.add(sp);OC.dol={sp,t:-1,x:0,z:0,dir:1};}
  const D=OC.dol;if(D.t<0){OC.dolT-=dt;if(OC.dolT>0)return;OC.dolT=R(14,30);D.t=0;D.dir=Math.random()<0.5?-1:1;D.x=player.x+R(-30,30);D.z=ocShore(D.x)-R(38,70);return;}
  D.t+=dt;const k=D.t/1.5;if(k>=1){D.sp.visible=false;D.t=-1;try{splash({x:D.x+D.dir*2.4,z:D.z},2.2);}catch(e){}return;}
  const x=D.x+D.dir*(k-0.5)*4.8,y=WATER_Y+Math.sin(k*Math.PI)*2.4;D.sp.visible=true;D.sp.position.set(x,y,D.z);D.sp.scale.set(3.0,3.0/2.381,1);
  D.sp.material.rotation=D.dir*(0.7-k*1.4);D.sp.material.map.repeat.x=D.dir>0?1:-1;D.sp.material.map.offset.x=D.dir>0?0:1;
  if(D.t<dt*1.5)try{splash({x:D.x-D.dir*2.4,z:D.z},2.2);}catch(e){}}
/* ================= 모래사장 조개 캐기 ================= */
const CLM={spots:[],act:null,ctx:null,tipT:0,squirt:0,last:null,err:null};
const CLAM_T=[['bajirak',34],['baekhap',22],['daehap',13],['scallop',11],['turban',6],['giantclam',2],[null,12]];
const OCTR=[['seaglass',40],['sanddollar',30],['conch',18],['pearl',6]];
function clamSpots(){for(const s of CLM.spots){try{world.remove(s.g);}catch(e){}}CLM.spots.length=0;if(!REG||REG.id!=='ocean'||ZN.k)return;
  try{const rng=hRng('clam'+REG.id),N=18;let n=0;
    const holeM=pmat('clamHole',()=>new T.MeshBasicMaterial({color:0x2a1e12})),markM=pmat('clamMark',()=>new T.MeshBasicMaterial({color:0x9a8460,transparent:true,opacity:0.45,depthWrite:false}));
    for(let i=0;i<900&&n<N;i++){const x=(rng()*2-1)*80,s=-3.2+rng()*10,z=ocShore(x)+s;
      if(Math.abs(z)>82||pathDist(x,z)<1.5||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<6)||!farFrom(x,z,CLM.spots,7)||W.trees.some(o=>Math.hypot(o.x-x,o.z-z)<1.5)||W.boulders.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+1))continue;
      const y=heightAt(x,z),gold=n<2,g=new T.Group();g.position.set(x,y,z);
      const mk=new T.Mesh(new T.CircleGeometry(0.34,16).rotateX(-Math.PI/2),markM);mk.position.y=0.012;mk.renderOrder=1;g.add(mk);
      const hs=[];for(let k=0;k<3;k++){const a=rng()*6.28,r=k?0.1+rng()*0.12:0,h=new T.Mesh(new T.CircleGeometry(0.035+rng()*0.025,10).rotateX(-Math.PI/2),holeM);h.position.set(Math.cos(a)*r,0.016,Math.sin(a)*r);h.renderOrder=2;g.add(h);hs.push(h);}
      let glint=null;if(gold){glint=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffe080,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));glint.position.y=0.25;glint.scale.setScalar(0.55);g.add(glint);}
      world.add(g);CLM.spots.push({x,z,y,g,gold,glint,cool:0,pit:null,sq:R(1,4)});n++;}}catch(e){errClm(e);}}
function errClm(e){if(!CLM.err){CLM.err=String(e&&e.stack||e).slice(0,1200);console.warn('clam',e);}}
function clamNear(){camera.getWorldDirection(camDir);const fx=camDir.x,fz=camDir.z,fl=Math.hypot(fx,fz)||1;let best=null,bd=1.9;
  for(const s of CLM.spots){if(now<s.cool)continue;const dx=s.x-player.x,dz=s.z-player.z,d=Math.hypot(dx,dz);if(d<bd&&(d<0.8||(dx*fx+dz*fz)/(d*fl)>0.35)){bd=d;best=s;}}return best;}
function clamStart(s){if(CLM.act||cine)return;CLM.act={s,t:0,dur:1.1,hit:0};try{resetInput();}catch(e){}
  tip('clam1','호미로 모래를 슥슥 긁고 있어요… 구멍 옆에 가만히 있으면 조개가 나와요');}
function clamRoll(s){const c=clamTrk(),miss=CLAM_IDS.filter(id=>!save.dex[id]);
  if(miss.length&&c.p>=8){c.p=0;return {id:miss.sort((a,b)=>SPI[a].tier-SPI[b].tier)[0],pity:1};}
  const w=x=>{let v=x[1];if(s.gold){if(!x[0])v*=0.25;else if(SPI[x[0]].tier>=3)v*=3;}if(x[0]&&!save.dex[x[0]])v*=1.3;return v;};
  const tot=CLAM_T.reduce((a,x)=>a+w(x),0);let r=Math.random()*tot,id=null;for(const x of CLAM_T){r-=w(x);if(r<0){id=x[0];break;}}
  if(id&&!save.dex[id])c.p=0;else if(miss.length)c.p++;return {id,pity:0};}
function clamDone(s){CLM.act=null;const c=clamTrk();c.n++;s.cool=now+100;s.g.visible=false;
  try{const pit=new T.Mesh(new T.CircleGeometry(0.42,16).rotateX(-Math.PI/2),pmat('clamPit',()=>new T.MeshBasicMaterial({color:0x8a7450,transparent:true,opacity:0.7,depthWrite:false})));pit.position.set(s.x,s.y+0.014,s.z);pit.renderOrder=1;world.add(pit);s.pit=pit;}catch(e){}
  try{noise(0.35,900,0.16,'lowpass',200);cBurst('sand',_cv.set(s.x,s.y+0.1,s.z),20,0.9);if(s.y<WATER_Y)splash({x:s.x,z:s.z},0.8);}catch(e){}
  const {id,pity}=clamRoll(s);CLM.last={id,pity,gold:s.gold};
  if(id){const sp=SPI[id];c.f++;persist();
    startCine({sp,rare:false,size:rollSize(sp)},null,'stone',{x:s.x,y:s.y,z:s.z});
    if(pity)setTimeout(()=>{try{toast('🐚 오래 기다렸지요? 아직 못 만난 조개가 나왔어요!',2.6);}catch(e){}},2200);achSoon();return;}
  if(Math.random()<0.35){const g=save.dig;if(!g.tr||typeof g.tr!=='object')g.tr={};const tot=OCTR.reduce((a,x)=>a+x[1]*(s.gold&&x[0]!=='seaglass'?2:1),0);let r=Math.random()*tot,tid=OCTR[0][0];
    for(const x of OCTR){r-=x[1]*(s.gold&&x[0]!=='seaglass'?2:1);if(r<0){tid=x[0];break;}}
    const it=TRI137[tid],had=g.tr[tid]|0;g.tr[tid]=had+1;if(had)addCur(it.t*10,0);persist();sfx(had?'ok':'rare');
    toast(had?`${it.i} ${it.n}${josa(it.n,'을','를')} 또 찾았어요! 🪙${it.t*10}`:`🎁 바닷가 보물 발견! ${it.i} ${it.n} · 가방 보물 상자에 넣었어요`,3);persist();achSoon();return;}
  persist();sfx('miss');toast(pick(['조개가 벌써 이사 갔나 봐요. 다른 숨구멍을 찾아봐요','모래만 잔뜩! 뽀글뽀글 구멍을 또 찾아봐요','빈 구멍이에요. 반짝이는 구멍엔 귀한 조개가 있대요']),2.6);achSoon();}
function clamFrame(dt){if(!CLM.spots.length&&!CLM.act)return;const P=paused();
  for(const s of CLM.spots){if(s.cool>0&&now>=s.cool){s.cool=0;s.g.visible=true;if(s.pit){world.remove(s.pit);s.pit.geometry.dispose();s.pit=null;}}
    if(s.glint)s.glint.material.opacity=0.5+0.5*Math.sin(now*3+s.x);
    if(!P&&!s.cool&&s.g.visible){s.sq-=dt;if(s.sq<0){s.sq=R(2.5,5.5);if(Math.hypot(s.x-player.x,s.z-player.z)<16)try{cBurst('water',_cv.set(s.x,Math.max(s.y,WATER_Y)+0.05,s.z),5,0.3);}catch(e){}}}}
  if(P)return;const A=CLM.act;
  if(A){const s=A.s;if(Math.hypot(s.x-player.x,s.z-player.z)>2.4||fainted){CLM.act=null;$('#digB').classList.remove('on');toast('캐다가 멈췄어요. 숨구멍 가까이에서 다시 눌러요',2.2);return;}
    A.t+=dt;const beat=Math.floor(A.t/0.28);if(beat>A.hit){A.hit=beat;try{noise(0.12,1500,0.16,'lowpass',300);vib(10);cBurst('sand',_cv.set(s.x,s.y+0.08,s.z),6,0.5);}catch(e){}}
    $('#digP').style.width=(Math.min(1,A.t/A.dur)*100).toFixed(0)+'%';$('#digB').classList.add('on');
    if(A.t>=A.dur){$('#digB').classList.remove('on');clamDone(s);}}
  if(!CLM.tipT&&CLM.spots.some(s=>!s.cool&&Math.hypot(s.x-player.x,s.z-player.z)<8)){CLM.tipT=1;tip('clam0','모래 구멍을 찾아봐요! 젖은 모래에 뽀글뽀글 숨구멍이 있으면 가까이 가서 “조개 캐기”를 눌러요. 지도에 하늘색 점으로 보여요');}}
/* ---- 연결: 지역 만들기 · 행동 버튼 · 프레임 · 지도 · 도구 ---- */
{const _br=buildRegion;buildRegion=function(id,arrive){CLM.act=null;OC.palms=OC.trees=0;if(OC.dol)OC.dol.sp.visible=false;_br(id,arrive);
  try{if(REG.id==='ocean'){clamTrk();if(!save.trk.ocv){save.trk.ocv=1;persist();}}ocWavesBuild();clamSpots();}catch(e){errOc(e);}};}
{const _uc=updContext;updContext=function(){_uc();CLM.ctx=null;if(!REG||REG.id!=='ocean'||focus||cine||SW.under||['home','plane','dig','uw'].includes(ctxMode)||(typeof HOME!=='undefined'&&HOME.on))return;
  const act=$('#act');if(CLM.act){act.className='hud clam';act.innerHTML='캐는<br>중…';return;}
  const s=clamNear();if(!s)return;CLM.ctx=s;ctxMode='clam';act.className='hud clam hot';act.innerHTML='조개<br>캐기';
  $('#tlabel').innerHTML=s.gold?'✨ 반짝이는 숨구멍<small>귀한 조개가 숨어 있을지도!</small>':'뽀글뽀글 숨구멍<small>모래 속에 조개가 숨 쉬고 있어요</small>';$('#cross').className='hud on';};}
{const _da=doAction;doAction=function(){if(ctxMode==='clam'){if(paused()||netAnim||fainted||CLM.act)return;if(CLM.ctx){sfx('tap');clamStart(CLM.ctx);}return;}_da();};}
{const _ux=uxFrame;uxFrame=function(dt){_ux(dt);if(!REG||!started)return;try{const big=REG.id==='ocean'&&SW.under;if(swSurf.scale.x!==(big?12:1))swSurf.scale.set(big?12:1,1,big?12:1);}catch(e){}if(REG.id!=='ocean')return;try{clamFrame(dt);ocWaves(dt);ocDolphin(dt);}catch(e){errOc(e);}};}
{const _dm=drawMini;drawMini=function(){_dm();if(!CLM.spots.length||(typeof HOME!=='undefined'&&HOME.on))return;try{const Wd=mini.width,S=2.2,cx=Wd/2,lim=Wd/2-6;mctx.save();mctx.beginPath();mctx.arc(cx,cx,Wd/2,0,7);mctx.clip();
  for(const s of CLM.spots){if(s.cool)continue;const px=(s.x-player.x)*S,pz=(s.z-player.z)*S;if(Math.hypot(px,pz)>lim)continue;mctx.fillStyle=s.gold?'#ffd84a':'#7fd8ff';mctx.strokeStyle='#0006';mctx.lineWidth=1;mctx.beginPath();mctx.arc(cx+px,cx+pz,s.gold?4:3.2,0,7);mctx.fill();mctx.stroke();}mctx.restore();}catch(e){}};}
{const _to=toolOf;toolOf=function(sp){if(sp&&sp.clam)return {i:'🐚',t:'조개 캐기'};return _to(sp);};}
if(typeof homeEnter==='function'){const _he=homeEnter;homeEnter=function(rec){CLM.act=null;return _he(rec);};}
document.head.insertAdjacentHTML('beforeend',`<style>#act.clam{background:#2a9ad0;box-shadow:0 7px 0 #1a6a98,0 10px 18px #0004}</style>`);
/* ---- 🧭 다음 목표 ---- */
{const _g=goals1300;goals1300=function(){const G=_g.apply(this,arguments);
  try{if(REG&&REG.id==='ocean'){const n=clamDex();if(n<CLAM_IDS.length){G.splice(Math.min(1,G.length),0,{k:'clam',t:`🐚 모래 구멍을 찾아 조개 캐기 ${n}/${CLAM_IDS.length}`,sub:'젖은 모래의 뽀글뽀글 숨구멍 · 지도에 하늘색 점 · 반짝이는 구멍엔 귀한 조개',r:n/CLAM_IDS.length,rw:'',btn:'도감',go:'dex:ocean'});G1300.last=G;}}
    else if(!(save.trk&&save.trk.ocv)&&REG&&REGIONS[REG.id]){G.push({k:'ocean',t:'🌊 새 지역 바다에 가 봐요',sub:'비행장에서 바다로 날아가 모래사장에서 조개를 캐고, 개복치와 산갈치를 찾아봐요',r:0,rw:'',btn:'도감',go:'dex:ocean'});G1300.last=G;}}catch(e){errOc(e);}
  return G;};}
{const _gg=goGo1300;goGo1300=function(go){if(go==='dex:ocean'){$('#quest').classList.remove('on');G1300.go++;dexReg='ocean';openDex();try{tabShow1350();}catch(e){}return;}return _gg(go);};}
/* ---- 업적 ---- */
A13('clam1',3,'첫 조개','모래 구멍에서 조개 처음 캐기',()=>clamTrk().f,1,{c:150,s:3});
A13('clam20',3,'조개잡이 달인','조개 20번 캐기',()=>clamTrk().f,20,{c:600,s:15},'조개잡이 달인');
A13('clamall',3,'조개 박사','조개 6종 모두 만나기',()=>clamDex(),CLAM_IDS.length,{c:1500,s:30},'조개 박사');
A13('oarfish',3,'바다의 전설','깊은 바다에서 산갈치 만나기',()=>save.dex.oarfish?1:0,1,{c:1200,s:25},'바다의 전설');
A13('mola1',3,'개복치 친구','먼 바다에서 개복치 만나기',()=>save.dex.mola?1:0,1,{c:500,s:10});
A13('ocean10',3,'바다 탐험가','바다 친구 10종 만나기',()=>ocDex(),10,{c:800,s:15});
A13('oceanall',3,'바다 박사','바다 친구 모두 만나기',()=>ocDex(),OCEAN_IDS().length,{c:3000,s:60},'바다 박사');
try{if(ACH_BY.trav)ACH_BY.trav.d=`${Object.keys(REGIONS).length}개 지역에서 친구 잡기`;}catch(e){}
if(window.__dbg)Object.assign(window.__dbg,{OC,CLM,clamSpots,clamDone,clamRoll,clamTrk,ocH,ocRaw,ocS,ocShore,CLAM_IDS,OCEAN_IDS});
