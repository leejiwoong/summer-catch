/* ================= v1.42.0 깊은 바다 세계: 연못 바닥 소용돌이로 들어가는 넓은 바다 =================
   지웅님 피드백(통화): "물속에서 들어가는 별도의 깊은 바다 세계".
   1) 현실 지역 연못 한가운데 바닥에 파란 소용돌이 문이 있어요. 잠수해서 그 안에 잠깐 머물면 '깊은 바다'로 가요.
   2) 깊은 바다는 온 땅이 바다예요. 모래 언덕·산호 숲·다시마 숲·가라앉은 배·깊은 골짜기, 가운데에는 작은 산호섬.
      바다 요정의 거품 마법으로 숨이 줄지 않아요(숨 게이지 대신 '거품 마법').
   3) 깊은 바다 친구 8종(그림): 보름달물해파리★1 · 나비고기★1 · 꽃게★1(바닥) · 청소새우★2(바닥) · 바닷가재★2(바닥, 밤)
      · 초롱아귀★3(빛, 밤) · 참다랑어★3 · 벨루가★4(아주 드물어요). 잡는 법은 물속 친구와 같아요(잠수 + 뜰채).
   4) 돌아오기: 도착한 곳 옆 빛나는 고리로 들어가거나 위쪽 '🏞️ 연못으로' 버튼.
   5) 도감 '🤿 물속' 탭 아래 '🌊 깊은 바다 친구' 칸, 업적 2개.
   저장: 새 칸 없음(도감은 기존 save.dex, 저장 v13 그대로). 지역 기록(save.region)은 들어간 현실 지역 그대로라 다시 켜면 그 지역이에요. */
const SEA={on:false,go:0,home:null,portal:null,gate:null,vents:[],bub:[],bt:0,st:0,hold:0,cool:0,cap:10,made:0,err:null,tipT:0};
function err142(e){if(!SEA.err){SEA.err=String(e&&e.stack||e).slice(0,600);console.warn('v142',e);}}
const SEA_SP=[
  {id:'moonjelly',name:'보름달물해파리',grp:0,tier:1,min:15,max:30,speed:0.12,catch:.85,ds:.03,mx:.7,glow:0xd8f4ff,glowS:0.9,
    fact:'몸의 대부분이 물이에요. 가운데 네 개의 동그란 무늬가 보름달 같아서 이런 이름이 붙었어요. 독이 아주 약해서 사람은 거의 아프지 않아요.',hint:'깊은 바다 · 물 가운데를 둥둥 (잠수 + 뜰채)'},
  {id:'butterflyfish',name:'나비고기',grp:3,tier:1,min:10,max:20,speed:0.32,catch:.65,ds:.04,mx:.6,
    fact:'납작한 몸에 화려한 줄무늬가 있어요. 산호 사이를 나비처럼 팔랑팔랑 헤엄치고, 좁은 틈에 쏙 숨어요.',hint:'깊은 바다 · 산호 숲 (잠수 + 뜰채)'},
  {id:'bluecrab',name:'꽃게',grp:0,tier:1,min:10,max:20,speed:0.2,catch:.75,ds:.045,mx:.55,bot:1,
    fact:'뒷다리가 노처럼 납작해서 다른 게보다 헤엄을 잘 쳐요. 옆으로 걷고, 단단한 집게로 조개도 깨 먹어요.',hint:'깊은 바다 · 모래 바닥 (잠수 + 뜰채)'},
  {id:'cleanershrimp',name:'청소새우',grp:0,tier:2,min:4,max:7,speed:0.18,catch:.7,ds:.09,mx:.4,bot:1,
    fact:'큰 물고기 몸과 입속에 붙은 작은 벌레를 떼어 먹어요. 물고기들이 줄을 서서 청소를 기다리기도 해요.',hint:'깊은 바다 · 산호 바닥 (잠수 + 뜰채)'},
  {id:'lobster',name:'바닷가재',grp:0,tier:2,min:25,max:50,speed:0.16,catch:.55,ds:.022,mx:.85,bot:1,night:1,
    fact:'두 집게의 생김새가 달라요. 하나는 부수는 집게, 하나는 자르는 집게예요. 껍데기를 벗으며 자라고, 밤에 먹이를 찾아다녀요.',hint:'깊은 바다 · 바위 근처 바닥 (밤에 많아요)'},
  {id:'lanternfish',name:'초롱아귀',grp:3,tier:3,min:15,max:30,speed:0.22,catch:.45,ds:.035,mx:.7,night:1,glow:0x9affff,glowS:1.1,
    fact:'머리 위 작은 낚싯대 끝이 초롱불처럼 빛나요. 깜깜한 깊은 바다에서 그 빛으로 작은 물고기를 불러 모아요.',hint:'깊은 바다 · 깊은 골짜기 (밤에 많아요, 빛나요)'},
  {id:'tuna',name:'참다랑어',grp:3,tier:3,min:100,max:200,speed:0.75,catch:.32,ds:.009,mx:1.6,
    fact:'평생 쉬지 않고 헤엄쳐요. 아주 빠르게 헤엄칠 수 있어서 바다의 로켓이라고 불러요.',hint:'깊은 바다 · 넓은 물 (아주 빨라요)'},
  {id:'beluga',name:'벨루가',grp:2,tier:4,min:300,max:450,speed:0.4,catch:.3,ds:.0065,mx:2.6,
    fact:'온몸이 하얀 고래예요. 이마의 말랑한 혹으로 휘파람 같은 소리를 내서 바다의 카나리아라고 불러요.',hint:'깊은 바다 · 넓은 물 (아주 드물어요)'}];
const SEA_ASP={moonjelly:2.016,butterflyfish:0.754,bluecrab:1.414,cleanershrimp:2.107,lobster:1.391,lanternfish:1.422,tuna:2.048,beluga:1.932};
for(const d of SEA_SP){const T0=SPI.piranha;const s=Object.assign({},T0,d,{reg:'sea',sea:1,deep:1,time:'any',mode:'swim',model:'fish',zones:['deep'],n:0});
  delete s.rare;delete s.idx;delete s.surf;delete s.bite;s.bite=0;s.bite13=0;s.shock=0;if(!d.night)delete s.night;if(!d.bot)delete s.bot;s._rt=0;
  s.food=s.grp===0?'leaf':T0.food||'cricket';SPI[s.id]=s;FIELD_ART[s.id]=SEA_ASP[s.id];FA_SIDE.add(s.id);}
const SEA_L=SEA_SP.map(d=>SPI[d.id]);
const SEA_IDS=SEA_SP.map(d=>d.id);
const seaDex=()=>SEA_L.filter(s=>save.dex[s.id]).length;
try{regMassC.sea=SEA_L.reduce((a,s)=>a+spMass(s),0);}catch(e){}
const SEA_T=[['moonjelly',26],['butterflyfish',28],['bluecrab',22],['cleanershrimp',16],['lobster',14,'n'],['lanternfish',9,'n'],['tuna',10],['beluga',4]];
/* ---- 지도 ---- */
const SEA_IS={x:0,z:-14,r:13};
const SEA_DEF={terrain:'sea',fname:'깊은 바다',river:null,pond:{x:320,z:320,r:2},vil:null,camp:null,air:[0,42],spawn:[0,42,0],arrive:[0,42,0],paths:[],
  gate:[7,34],pal:{a:0xe6d3a2,b:0xcdb98a,dirt:0xd8c494,sand:0xf2e2b4,bed:0x6a8a9a,rim:0x4a7a8a,grass:0x7ac080,plaza:0xe6d3a2,deep:0x34587a,reef:0xb89a8a},
  sky:{top:0x3a8ad8,bot:0xc8ecff,fog:0x9ad6ee,near:40,far:160,hs:0xffffff,hg:0x80a0b0},water:{sh:0x5ad6f0,dp:0x0a4a8a}};
const SEA_REEF=[[-30,-40,10,2.6],[36,10,9,2.2],[-44,24,8,2.0],[22,-52,11,2.4],[-10,62,7,1.6],[58,46,8,1.8],[-62,-6,9,2.2]];
function seaH(x,z){let h=-6.6+0.7*Math.sin(x*0.06)*Math.cos(z*0.05)+0.35*Math.sin(x*0.13+z*0.09)+0.18*Math.cos(x*0.27-z*0.21);
  for(const [rx,rz,rr,rh] of SEA_REEF){const d2=((x-rx)**2+(z-rz)**2)/(rr*rr);if(d2<6)h+=rh*Math.exp(-d2);}
  /* 깊은 골짜기(동쪽 남쪽) */
  {const t=smooth(14,4,Math.abs((x-46)+(z+40)*0.35));h-=3.2*t*smooth(-20,-36,z)*smooth(84,70,Math.abs(z));}
  /* 산호섬 */
  {const d=Math.hypot(x-SEA_IS.x,z-SEA_IS.z),f=smooth(SEA_IS.r+9,SEA_IS.r-1,d);h=h*(1-f)+(1.1-0.045*d)*f;}
  /* 도착한 곳은 평평한 모래밭 */
  {const f=smooth(9,3,Math.hypot(x-AIR.x,z-AIR.z));h=h*(1-f)+(-6.2)*f;}
  /* 가장자리는 높은 암초 벽(그래도 물속) */
  h+=smooth(68,88,Math.max(Math.abs(x),Math.abs(z)))*5.2;return Math.min(h,1.6);}
const _sc142=new T.Color();
function seaColor(x,z,h,out){const n=0.5+0.5*Math.sin(x*0.21+Math.cos(z*0.17)*2)*Math.cos(z*0.19+x*0.07);out.copy(PC.a).lerp(PC.b,n);
  out.lerp(_sc142.copy(PC.deep),smooth(-6.5,-9.5,h)*0.75);
  out.lerp(_sc142.copy(PC.reef),smooth(-5.2,-3.6,h)*0.45*(1-smooth(WATER_Y-0.6,WATER_Y,h)));
  out.lerp(PC.sand,smooth(WATER_Y-0.8,WATER_Y+0.2,h)*0.8);
  out.lerp(PC.grass,smooth(WATER_Y+0.5,WATER_Y+0.9,h)*0.8);
  out.lerp(PC.rim,smooth(70,86,Math.max(Math.abs(x),Math.abs(z)))*0.5);return out;}
/* ---- 지역 바꾸기: 깊은 바다면 바다 지도(이름표·도감 지역은 들어간 현실 지역 그대로) ---- */
{const _sr142=setRegion;setRegion=function(id){_sr142(id);if(!SEA.on)return;
  const B=REGIONS[REG.id]||REG;REG=Object.assign({},B,SEA_DEF,{id:B.id,name:B.name,sea:1,pal:Object.assign({},B.pal,SEA_DEF.pal)});
  RV=null;RW=0;POND=REG.pond;AIR={x:REG.air[0],z:REG.air[1]};VIL=null;PATHS=[];CAMP=null;for(const k in REG.pal)PC[k]=C(REG.pal[k]);
  ZN.k=0;ZN.Z=null;ZN.ox=ZN.oz=0;ZN.hills=null;};}
{const _bh142=baseH;baseH=function(x,z){return SEA.on?seaH(x,z):_bh142(x,z);};}
{const _gc142=groundColor;groundColor=function(x,z,h,out){return SEA.on?seaColor(x,z,h,out):_gc142(x,z,h,out);};}
const seaSolid=(x,z,r)=>W.solids.push({x,z,hx:r,hz:r,ry:0});
const seaOk=(x,z,m)=>Math.abs(x)<78&&Math.abs(z)<78&&heightAt(x,z)<WATER_Y-(m||1.6)&&Math.hypot(x-AIR.x,z-AIR.z)>6&&Math.hypot(x-SEA_DEF.gate[0],z-SEA_DEF.gate[1])>4;
const SEA_CC=[0xff7a8a,0xff9a5a,0xc070e0,0xffc04a,0xff6ab0,0x7ad0ff];
function seaBranch(mb,x,z,s){const y=heightAt(x,z),col=pick(SEA_CC);
  for(let i=0;i<6;i++){const a=R(0,6.28),l=R(0.6,1.2)*s,bx=x+Math.cos(a)*0.15*s,bz=z+Math.sin(a)*0.15*s,tx=bx+Math.cos(a)*l*0.5,tz=bz+Math.sin(a)*l*0.5,ty=y+l*R(0.8,1.2);
    mb.seg('body',[bx,y-0.1,bz],[tx,ty,tz],0.07*s,col,0.05*s);
    for(let k=0;k<2;k++){const b=a+R(-0.8,0.8),l2=l*R(0.4,0.7);const ex=tx+Math.cos(b)*l2*0.4,ez=tz+Math.sin(b)*l2*0.4,ey=ty+l2;mb.seg('body',[tx,ty,tz],[ex,ey,ez],0.05*s,col,0.035*s);mb.put('emit',GEO.sph,0xfff0f4,[ex,ey,ez],[0.045*s,0.045*s,0.045*s]);}}}
function seaBrain(mb,x,z,s){const y=heightAt(x,z),col=pick([0xd8b070,0xc89ab8,0x9ac890,0xe0a070]);
  mb.put('body',GEO.sph,col,[x,y+0.15*s,z],[0.9*s,0.55*s,0.85*s],[0,R(0,3),0]);
  for(let i=0;i<5;i++){const a=R(0,6.28);mb.put('body',GEO.sph,new T.Color(col).offsetHSL(0,0,-0.08).getHex(),[x+Math.cos(a)*0.5*s,y+0.42*s,z+Math.sin(a)*0.5*s],[0.22*s,0.12*s,0.22*s]);}
  if(s>1.2)seaSolid(x,z,0.7*s);}
function seaFan(mb,x,z,s){const y=heightAt(x,z),col=pick([0xff5a7a,0xb060e0,0xffa040]),ry=R(0,3.14);
  mb.seg('body',[x,y-0.1,z],[x,y+0.6*s,z],0.06*s,col);mb.put('wing',GEO.circ,col,[x,y+1.1*s,z],[0.9*s,0.75*s,1],[0,ry,0]);}
function seaTube(mb,x,z,s){const y=heightAt(x,z),col=pick([0xe0a040,0xc06ad0,0x60c0a0]);
  for(let i=0;i<4;i++){const a=R(0,6.28),r=R(0,0.35)*s,h=R(0.6,1.5)*s,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;mb.seg('body',[px,y-0.1,pz],[px,y+h,pz],0.14*s,col,0.17*s);mb.put('emit',GEO.circ,0x2a1a10,[px,y+h+0.01,pz],[0.12*s,0.12*s,1],[-Math.PI/2,0,0]);}}
function seaAnemone(mb,x,z,s){const y=heightAt(x,z),col=pick([0xff8ad0,0x9affd8,0xffd080]);mb.put('body',GEO.cyl,0xc0607a,[x,y+0.1*s,z],[0.25*s,0.25*s,0.25*s]);
  for(let i=0;i<14;i++){const a=i/14*6.28,r=0.18*s;mb.seg('emit',[x+Math.cos(a)*r,y+0.2*s,z+Math.sin(a)*r],[x+Math.cos(a)*r*2.2,y+R(0.5,0.75)*s,z+Math.sin(a)*r*2.2],0.025*s,col,0.012*s);}}
function seaKelp(mb,x,z,s){const y=heightAt(x,z),top=Math.min(WATER_Y-0.6,y+R(3.5,6.5)*s),n=7,col=pick([0x5a8a2a,0x6a9a34,0x4a7a24]);let px=x,pz=z,py=y-0.1;const a0=R(0,6.28);
  for(let i=1;i<=n;i++){const t=i/n,nx=x+Math.sin(t*3+a0)*0.35,nz=z+Math.cos(t*2.6+a0)*0.35,ny=y+(top-y)*t;mb.seg('flat',[px,py,pz],[nx,ny,nz],0.05,col,0.04);
    if(i<n)mb.put('wing',GEO.sph,0x7aaa3a,[nx+0.18,ny,nz],[0.22,0.05,0.09],[0,R(0,3),R(-0.5,0.5)]);px=nx;py=ny;pz=nz;}}
function seaStar(mb,x,z){const y=heightAt(x,z)+0.04,col=pick([0xff7a40,0xff4a6a,0xb06ae0]),r0=R(0,1.2);for(let i=0;i<5;i++){const a=r0+i/5*6.28;mb.put('body',GEO.sph,col,[x+Math.cos(a)*0.13,y,z+Math.sin(a)*0.13],[0.16,0.035,0.055],[0,-a,0]);}}
function seaRock(mb,x,z,s){const y=heightAt(x,z),col=pick([0x6a7480,0x7a7a70,0x5a6a74]);mb.put('flat',GEO.ico,col,[x,y+0.3*s,z],[1.3*s,0.9*s,1.1*s],[R(0,1),R(0,3),R(0,1)]);
  mb.put('flat',GEO.ico,new T.Color(col).offsetHSL(0,0,0.06).getHex(),[x+0.7*s,y+0.15*s,z+0.3*s],[0.6*s,0.45*s,0.55*s],[R(0,1),R(0,3),0]);seaSolid(x,z,1.05*s);
  try{W.boulders.push({x,z,r:1.1*s,top:y+0.9*s});}catch(e){}}
function seaPalm(mb,x,z,s){const y=heightAt(x,z),lean=R(0,6.28),H=R(3.2,4.4)*s,tx=x+Math.cos(lean)*0.9,tz=z+Math.sin(lean)*0.9;
  mb.line('body',[[x,y-0.2,z],[x+Math.cos(lean)*0.35,y+H*0.5,z+Math.sin(lean)*0.35],[tx,y+H,tz]],0.17*s,0x9a7a50,true);
  for(let i=0;i<7;i++){const a=i/7*6.28;mb.seg('wing',[tx,y+H,tz],[tx+Math.cos(a)*1.7*s,y+H-0.5*s,tz+Math.sin(a)*1.7*s],0.16*s,0x4aa040,0.04*s);}
  for(let i=0;i<3;i++){const a=R(0,6.28);mb.put('body',GEO.sph,0x7a5a30,[tx+Math.cos(a)*0.2,y+H-0.25,tz+Math.sin(a)*0.2],[0.14,0.14,0.14]);}
  seaSolid(x,z,0.3);}
/* ---- 나무 대신: 산호 숲 · 다시마 숲 · 바위 · 불가사리 · 섬 야자나무 ---- */
function seaTrees(){const mb=new MB();let n=0;
  /* 산호 숲(암초 둘레) */
  for(const [rx,rz,rr] of SEA_REEF)for(let i=0;i<260&&n<160;i++){const a=R(0,6.28),r=R(0,rr*1.7),x=rx+Math.cos(a)*r,z=rz+Math.sin(a)*r;if(!seaOk(x,z,1.4))continue;
    const k=Math.random();if(k<0.35)seaBranch(mb,x,z,R(0.8,1.4));else if(k<0.55)seaBrain(mb,x,z,R(0.7,1.6));else if(k<0.72)seaFan(mb,x,z,R(0.8,1.5));else if(k<0.88)seaTube(mb,x,z,R(0.7,1.3));else seaAnemone(mb,x,z,R(0.8,1.4));n++;if(i%9===8)break;}
  for(let i=0;i<900&&n<230;i++){const x=R(-78,78),z=R(-78,78);if(!seaOk(x,z,1.8))continue;const k=Math.random();
    if(k<0.3)seaBranch(mb,x,z,R(0.7,1.2));else if(k<0.5)seaBrain(mb,x,z,R(0.6,1.3));else if(k<0.65)seaFan(mb,x,z,R(0.7,1.2));else if(k<0.8)seaAnemone(mb,x,z,R(0.7,1.2));else seaStar(mb,x,z);n++;}
  /* 다시마 숲(서쪽) */
  n=0;for(let i=0;i<1400&&n<70;i++){const x=R(-80,-34),z=R(-10,70);if(!seaOk(x,z,2.2))continue;seaKelp(mb,x,z,R(0.8,1.15));n++;}
  for(let i=0;i<500&&n<95;i++){const x=R(-78,78),z=R(-78,78);if(!seaOk(x,z,2.6))continue;seaKelp(mb,x,z,R(0.7,1.0));n++;}
  /* 바위 */
  n=0;for(let i=0;i<700&&n<26;i++){const x=R(-78,78),z=R(-78,78);if(!seaOk(x,z,2)||!farFrom(x,z,W.solids,6))continue;seaRock(mb,x,z,R(0.8,1.7));n++;}
  /* 산호섬 야자나무 */
  n=0;for(let i=0;i<200&&n<5;i++){const a=R(0,6.28),r=R(2,SEA_IS.r*0.55),x=SEA_IS.x+Math.cos(a)*r,z=SEA_IS.z+Math.sin(a)*r;if(heightAt(x,z)<WATER_Y+0.4||!farFrom(x,z,W.solids,3))continue;seaPalm(mb,x,z,R(0.9,1.2));n++;}
  const g=mb.build();g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});world.add(g);
  /* 산호·물풀·조개 그림(가까이서 보면 더 풍성해요) */
  try{const mk=(file,N,sz,m)=>{const tx=texL.load('art/decor/'+file+'.webp');tx.colorSpace=T.SRGBColorSpace;const mat=new T.SpriteMaterial({map:tx,transparent:true,alphaTest:0.35});let k=0;
      for(let i=0;i<N*12&&k<N;i++){const x=R(-78,78),z=R(-78,78);if(!seaOk(x,z,m))continue;const s=new T.Sprite(mat),sc=R(sz[0],sz[1]);s.center.set(0.5,0.02);s.scale.set(sc,sc,1);s.position.set(x,heightAt(x,z)-0.05,z);world.add(s);k++;}};
    mk('coral',QL===0?28:46,[1.2,2.4],1.6);mk('waterweed',QL===0?24:40,[1.4,2.8],2);mk('shell',QL===0?14:24,[0.35,0.6],1.4);}catch(e){err142(e);}}
/* ---- 건물 대신: 가라앉은 배 · 돌아가는 고리 · 산호섬 팻말 · 거품 구멍 ---- */
const SEA_RING_M=new T.MeshBasicMaterial({color:0x9af0ff});
const SEA_DISC_M=new T.MeshBasicMaterial({color:0x7ae0ff,transparent:true,opacity:0.32,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
function seaGateMesh(x,z,y,label){const g=new T.Group();g.position.set(x,y,z);
  const ring=new T.Mesh(new T.TorusGeometry(1.6,0.14,8,40),SEA_RING_M);g.add(ring);
  const disc=new T.Mesh(new T.CircleGeometry(1.5,32),SEA_DISC_M);g.add(disc);
  const glow=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0x6ae0ff,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0.55}));glow.scale.set(6,6,1);g.add(glow);
  if(label){const tx=new T.MeshBasicMaterial({map:boardTex(label,0,512,112),transparent:true,side:T.DoubleSide});const b=new T.Mesh(new T.PlaneGeometry(3.4,0.74),tx);b.position.y=2.4;g.add(b);g.userData.board=b;}
  world.add(g);return {x,z,y,g,ring,disc};}
function seaStruct(){const mb=new MB();
  /* 가라앉은 배 */
  {const sx=40,sz=-16,y=heightAt(sx,sz),ry=0.6,c=Math.cos(ry),s=Math.sin(ry),P=(dx,dy,dz)=>[sx+dx*c+dz*s,y+dy,sz-dx*s+dz*c];
    const grp=new T.Group();grp.position.set(sx,y+0.5,sz);grp.rotation.set(0,ry,0.32);
    const wood=vmat(0x6a4a30),dark=vmat(0x4a3220);addM(grp,new T.BoxGeometry(3.2,1.7,9),wood,0,0,0);addM(grp,new T.BoxGeometry(2.6,0.2,8.4),dark,0,0.9,0);
    addM(grp,new T.ConeGeometry(1.6,2.4,4),wood,0,0,5.6).rotation.set(Math.PI/2,Math.PI/4,0);
    addM(grp,new T.CylinderGeometry(0.14,0.18,6,8),dark,0,3.8,-0.6);addM(grp,new T.CylinderGeometry(0.1,0.12,3.6,8),dark,0,4.6,-0.6).rotation.z=Math.PI/2;
    world.add(grp);for(let t=-4;t<=4;t+=2){const p=P(0,0,t);seaSolid(p[0],p[2],1.7);}
    /* 보물 상자 */
    const bx=sx-3.2,bz=sz+3.4,by=heightAt(bx,bz);mb.put('flat',GEO.box,0x8a5a2a,[bx,by+0.3,bz],[1.0,0.6,0.7],[0,0.4,0]);mb.put('gloss',GEO.box,0xffc84a,[bx,by+0.62,bz],[1.04,0.08,0.74],[0,0.4,0]);
    for(let i=0;i<6;i++)mb.put('emit',GEO.sph,0xffe080,[bx+R(-0.4,0.4),by+0.7,bz+R(-0.3,0.3)],[0.08,0.06,0.08]);seaSolid(bx,bz,0.6);}
  /* 산호섬 팻말 */
  {const x=SEA_IS.x+2,z=SEA_IS.z+6,y=heightAt(x,z),grp=new T.Group();grp.position.set(x,y,z);grp.rotation.y=0.2;
    for(const s of[-1,1])addM(grp,new T.CylinderGeometry(0.09,0.11,2.4,8),vmat(0xb89a70),s*1.5,1.2,0);
    const tx=new T.MeshStandardMaterial({map:boardTex('🌊 깊은 바다 · 산호섬',0,640,128),roughness:0.8}),sd=vmat(0xf2e2b4);addM(grp,new T.BoxGeometry(3.6,0.72,0.08),[sd,sd,sd,sd,tx,tx],0,2.15,0);world.add(grp);seaSolid(x,z,0.4);
    try{lamp.position.set(SEA_IS.x,heightAt(SEA_IS.x,SEA_IS.z)+2.6,SEA_IS.z);}catch(e){}}
  const g=mb.build();g.traverse(o=>{if(o.isMesh)o.castShadow=true;});world.add(g);
  /* 돌아가는 고리 */
  {const [gx,gz]=SEA_DEF.gate,y=heightAt(gx,gz)+2.2;SEA.gate=seaGateMesh(gx,gz,y,'🏞️ 연못으로 돌아가요');}
  /* 거품 구멍 */
  SEA.vents=[];for(let i=0;i<400&&SEA.vents.length<6;i++){const x=R(-70,70),z=R(-70,70);if(!seaOk(x,z,3))continue;if(SEA.vents.some(v=>Math.hypot(v.x-x,v.z-z)<20))continue;SEA.vents.push({x,z,y:heightAt(x,z)});}}
/* ---- 그림 대신: 모래 무늬 ---- */
function seaArt(){artSprites.length=0;windP=[];aoHide=null;
  const ld=n=>{const t=texL.load('art/korea/env/'+n+'.webp');t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;};
  terrU.tGrass.value=ld('tex_sand');terrU.tDirt.value=ld('tex_sand');terrU.tBed.value=ld('tex_riverbed');skyU.panOn.value=0;terrU.uArt.value=1;}
{const _bt142=buildTrees;buildTrees=function(){if(SEA.on){seaTrees();return;}_bt142();};}
{const _bs142=buildStructures;buildStructures=function(){if(SEA.on){seaStruct();return;}_bs142();};}
{const _ba142=buildArt;buildArt=function(){if(SEA.on){seaArt();return;}_ba142();};}
{const _bz142=buildZone19;buildZone19=function(){if(SEA.on){ZN.gates=[];ZN.secrets=[];ZN.near=null;ZN.camp={x:AIR.x,z:AIR.z};ZN.last=-1;return;}_bz142();};}
{const _uc142=updChips;updChips=function(){_uc142();if(SEA.on){const e=$('#cReg');if(e)e.textContent='🌊 '+SEA_DEF.fname;}};}
/* 깊은 바다에서는 땅 친구가 안 나오고 바다 친구만 */
{const _man142=manage;manage=function(initial){if(!SEA.on)return _man142(initial);
  for(const c of[...creatures])if(!c.sea142)removeCreature(c);
  if(initial)for(let i=0;i<6;i++)seaSpawn(true);};}
{const _ro142=riftOpen;riftOpen=function(f){if(SEA.on)return false;return _ro142(f);};}
/* ---- 바다 친구 나타나기 ---- */
function seaSpawn(init){for(let i=0;i<18;i++){const a=R(0,6.283),r=R(init?5:7,22),x=player.x+Math.cos(a)*r,z=player.z+Math.sin(a)*r;
    if(Math.abs(x)>80||Math.abs(z)>80)continue;const bed=heightAt(x,z);if(WATER_Y-bed<1.6)continue;
    const id=deepRoll(SEA_T);const sp=id&&SPI[id];if(!sp)return null;
    const top=Math.min(WATER_Y-0.6,bed+5.5),y=sp.bot?bed+0.04:bed+0.5+Math.random()*Math.max(0.1,top-(bed+0.5));
    const c=makeCreature(sp,{p:new T.Vector3(x,y,z),n:new T.Vector3(0,1,0)})||creatures[creatures.length-1];if(!c||c.sp!==sp)return null;
    c.pos.y=y;c.depth=y;c.surfT=1e9;c.deep13=1;c.sea142=1;c.dpOff=y-bed;c.c13=0;DP.list.push(c);SEA.made++;try{fw141Glow(c);}catch(e){}return c;}
  return null;}
{const _ds142=deepSpawn;deepSpawn=function(){if(SEA.on){seaSpawn();return;}_ds142();};}
/* ---- 들어가기 · 나오기 ---- */
function seaEnter(){if(SEA.on||ANOM.on||cine||(typeof HOME!=='undefined'&&HOME.on))return;const r=REG.id;if(RIDE.on)rideToggle();SEA.home={reg:r,zk:ZN.k||0};
  try{whoosh();}catch(e){}tone(220,0,1.0,'sine',0.08,520);tone(520,0.25,0.8,'triangle',0.04,980);
  fadeDo(()=>{SEA.go=1;ZN.next=SEA.home.zk;ZN.arrive=null;buildRegion(r,false);
    const a=SEA_DEF.arrive;player.x=a[0];player.z=a[1];player.yaw=a[2];player.pitch=-0.12;SW.on=true;SW.d=5;SW.br=BR_MAX;SEA.cool=3;manage(true);updChips();achSoon();
    toast(!save.tips.sea142b?'🌊 깊은 바다에 왔어요! 바다 요정의 거품 마법 덕분에 여기서는 숨이 줄지 않아요. 바다 친구 8종을 찾아봐요':`🌊 깊은 바다에 다시 왔어요! 바다 친구 ${seaDex()}/${SEA_L.length}종`,4.6);
    if(!save.tips.sea142b){save.tips.sea142b=1;persist();}},'🌊 깊은 바다로…');}
function seaExit(){if(!SEA.on)return;const H=SEA.home||{reg:REG.id,zk:0};
  fadeDo(()=>{ZN.next=H.zk;ZN.arrive=null;buildRegion(H.reg,false);
    const p=DP.pools.find(q=>q.pond)||{x:POND.x,z:POND.z,r:POND.r*0.78};const [x,z]=landPt19(p.x+p.r/0.78+3,p.z,20);player.x=x;player.z=z;player.yaw=Math.atan2(-(p.x-x),-(p.z-z));player.pitch=-0.05;
    SEA.cool=6;manage(true);updChips();toast(`🏞️ 연못으로 돌아왔어요. 깊은 바다 친구 ${seaDex()}/${SEA_L.length}종`,3.4);},'🏞️ 연못으로…');}
/* ---- 현실 연못 바닥의 소용돌이 문 ---- */
const SEA_SWIRL=canvasTex(128,128,(g,w)=>{g.clearRect(0,0,w,w);g.translate(w/2,w/2);for(let k=0;k<3;k++){g.beginPath();for(let t=0;t<1;t+=0.01){const a=t*9+k*2.094,r=t*w*0.48;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.strokeStyle='rgba(200,250,255,0.9)';g.lineWidth=6;g.stroke();}});
function seaPortalBuild(){SEA.portal=null;if(SEA.on||ANOM.on)return;const p=DP.pools.find(q=>q.pond);if(!p)return;if(WATER_Y-heightAt(p.x,p.z)<1.4)return;
  const y=heightAt(p.x,p.z)+0.06,g=new T.Group();g.position.set(p.x,y,p.z);
  const ring=new T.Mesh(new T.TorusGeometry(1.45,0.12,8,40),SEA_RING_M);ring.rotation.x=Math.PI/2;g.add(ring);
  const disc=new T.Mesh(new T.CircleGeometry(1.4,32),new T.MeshBasicMaterial({map:SEA_SWIRL,color:0x7ae0ff,transparent:true,opacity:0.85,depthWrite:false,blending:T.AdditiveBlending}));disc.rotation.x=-Math.PI/2;disc.position.y=0.02;g.add(disc);
  const glow=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0x4ad0ff,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0.6}));glow.scale.set(5,5,1);glow.position.y=0.4;g.add(glow);
  world.add(g);SEA.portal={x:p.x,z:p.z,y,g,disc};}
/* ---- 매 프레임 ---- */
function seaFrame(dt){const P=paused();SEA.cool=Math.max(0,SEA.cool-dt);
  const bt=$('#seaBack');if(bt)bt.classList.toggle('on',SEA.on&&!P);
  if(SEA.portal){const o=SEA.portal;o.disc.rotation.z+=dt*1.6;
    if(!SEA.on&&!P&&SW.under&&!fainted){const d=Math.hypot(player.x-o.x,player.z-o.z);
      if(d<o.y*0+6&&!SEA.tipT){SEA.tipT=1;tip('sea142a','🌀 연못 바닥에 파란 소용돌이가 있어요! 그 안까지 ⬇️ 잠수하면 깊은 바다로 가요');}
      if(d<1.7&&camera.position.y<o.y+1.9&&SEA.cool<=0){SEA.hold+=dt;if(SEA.hold>0.7){SEA.hold=0;seaEnter();}}else SEA.hold=0;}}
  if(!SEA.on)return;
  /* 거품 마법: 숨이 줄지 않아요 */
  SW.br=BR_MAX;const bt2=$('#brT');if(bt2&&SW.under)bt2.textContent='거품 마법';
  if(SEA.gate){const o=SEA.gate;o.disc.lookAt(camera.position.x,o.y,camera.position.z);o.ring.quaternion.copy(o.disc.quaternion);if(o.g.userData.board)o.g.userData.board.quaternion.copy(o.disc.quaternion);
    if(!P&&SEA.cool<=0&&Math.hypot(player.x-o.x,player.z-o.z)<1.9&&Math.abs(camera.position.y-o.y)<2.2)seaExit();}
  if(P)return;
  /* 친구 채우기 */
  SEA.st-=dt;if(SEA.st<0){SEA.st=0.9;if(SW.on&&DP.list.filter(c=>!c.gone).length<SEA.cap)seaSpawn();}
  /* 거품 구멍 */
  SEA.bt-=dt;if(SEA.bt<=0){SEA.bt=0.25;for(const v of SEA.vents){if(Math.hypot(v.x-player.x,v.z-player.z)>40||SEA.bub.length>60)continue;
      const m=new T.Mesh(FW141_BG,FW141_BM);m.position.set(v.x+R(-0.3,0.3),v.y+0.2,v.z+R(-0.3,0.3));m.scale.setScalar(R(0.8,2));world.add(m);SEA.bub.push({m,v:R(0.7,1.3)});}}
  for(let i=SEA.bub.length-1;i>=0;i--){const b=SEA.bub[i];b.m.position.y+=b.v*dt;b.m.position.x+=Math.sin(now*3+i)*0.06*dt;if(b.m.position.y>=WATER_Y){world.remove(b.m);SEA.bub.splice(i,1);}}
  if(!save.tips.sea142c&&SW.under){tip('sea142c','🐠 산호 숲과 바위 근처를 둘러봐요. 바다 친구 가까이에서 뜰채로 떠요! 돌아갈 땐 빛나는 고리나 위쪽 \'🏞️ 연못으로\' 버튼');}}
{const _ux142=uxFrame;uxFrame=function(dt){_ux142(dt);if(!REG||!started)return;try{seaFrame(dt);}catch(e){err142(e);}};}
/* 깊은 바다는 물이 맑아서 더 멀리 보여요 */
{const _sw142=swFrame;swFrame=function(dt){if(SEA.on)SW.br=BR_MAX;_sw142(dt);if(SEA.on&&SW.under&&scene.fog){scene.fog.far=isNight?18:28;}};}
{const _br142=buildRegion;buildRegion=function(id,arrive){SEA.on=!!SEA.go;SEA.go=0;SEA.portal=null;SEA.gate=null;SEA.vents=[];SEA.bub.length=0;SEA.hold=0;SEA.tipT=0;
  const r=_br142(id,arrive);document.body.classList.toggle('seaOn',SEA.on);try{if(!SEA.on)seaPortalBuild();}catch(e){err142(e);}return r;};}
/* ---- 화면: 돌아가기 버튼 ---- */
{const st=document.createElement('style');st.textContent=`#seaBack{position:fixed;left:50%;transform:translateX(-50%);top:calc(104px + var(--safe-area-inset-top,env(safe-area-inset-top)));z-index:6;display:none;background:linear-gradient(135deg,#0a6aa8,#2ab0d8);color:#fff;border-radius:16px;padding:6px 14px;font:14px 'Jua',sans-serif;box-shadow:0 3px 0 #06507e;pointer-events:auto}
#seaBack.on{display:block}
.seaHead{grid-column:1/-1;font:15px 'Jua',sans-serif;color:#0a5a8a;margin:10px 2px 2px}`;document.head.appendChild(st);
  const b=document.createElement('button');b.id='seaBack';b.textContent='🏞️ 연못으로';b.addEventListener('click',e=>{e.stopPropagation();seaExit();});document.body.appendChild(b);}
/* ---- 도감: 물속 탭 아래 깊은 바다 친구 ---- */
deepTab=function(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="deep"]'))return;tb.insertAdjacentHTML('beforeend',`<button data-r="deep" class="dpT${dexReg==='deep'?' on':''}">🤿 물속<small>${deepDex()+seaDex()}/${DSPL.length+SEA_L.length}</small></button>`);};
{const _rdd142=renderDeepDex;renderDeepDex=function(){_rdd142();try{const grid=$('#dGrid .grid');if(!grid)return;
  const list=SEA_L.filter(sp=>typeof dexPass!=='function'||dexPass(sp));if(!list.length)return;
  let h=`<div class="seaHead">🌊 깊은 바다 친구 ${seaDex()}/${SEA_L.length} <small>· 연못 바닥 파란 소용돌이로 가요</small></div>`;
  for(const sp of list){const r=save.dex[sp.id];h+=`<button class="dc${r?' has':''}" data-s="${sp.id}"><div class="ph" style="--tc:${tierOf(sp).col}">${artImg(sp,false)}${tierBadge(sp,1)}${r?'':'<span class="q">?</span>'}</div><div class="nm">${r?sp.name:'???'}</div>${r?`<div class="sb">${r.n}마리 · 최고 ${r.best>=100?(r.best/100).toFixed(2)+'m':r.best.toFixed(1)+'cm'}</div>`:hintChips(sp)}</button>`;}
  grid.insertAdjacentHTML('beforeend',h);const st=$('#dStat');if(st)st.textContent+=` · 깊은 바다 ${seaDex()}/${SEA_L.length}종`;}catch(e){err142(e);}};}
/* ---- 업적 ---- */
A13('sea1',3,'깊은 바다 첫 만남','깊은 바다 친구 1종 만나기',()=>seaDex(),1,{c:300,s:8});
A13('seaall',3,'바다 박사','깊은 바다 친구 '+SEA_L.length+'종 모두 만나기',()=>seaDex(),SEA_L.length,{c:2400,s:45},'바다 박사');
if(window.__dbg)Object.assign(window.__dbg,{SEA,SEA_L,SEA_IDS,SEA_T,seaDex,seaEnter,seaExit,seaSpawn,seaH});
