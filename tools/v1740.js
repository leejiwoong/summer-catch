/* ================= v1.74.0 새 지역: 홋카이도 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게". 이번에는 일본 북쪽 섬의 시원한 여름이에요.
   1) 스물네 번째 지역 '홋카이도'. 보랏빛 라벤더 밭 언덕, 하얀 자작나무 숲, 가문비나무, 파란 호수, 멀리 눈 덮인 화산.
   2) 새 친구 12종(그림): 에조불곰★5 · 물고기잡이부엉이★5 · 두루미★4 · 미야마사슴벌레★4 · 에조하늘다람쥐★4
      · 에조사슴★3 · 북방여우★3 · 흰머리오목눈이★3 · 왕오색나비★3 · 에조다람쥐★2 · 홋카이도도롱뇽(돌) · 에조산개구리★1.
      잠수 친구 2종: 이토★4 · 각시송어★2.
   3) 캠프: 초록 텐트 + 빨간 지붕 하얀 농장 창고(부딪혀요) + 라벤더 꽃수레(부딪혀요). 농장 '하나 언니', 산 안내인 '켄 아저씨'.
   4) 작은 구역 2곳: '라벤더 언덕'(나비·여우·다람쥐·오목눈이), '자작나무 호숫가'(두루미·부엉이·불곰·도롱뇽).
   5) 새총으로 맞힌 새가 땅속에 묻히지 않게: 어질어질한 새가 땅보다 낮으면 땅 위로 올려요.
   6) 그림: 배경 그림은 다른 지역 그림을 그대로 써서(같은 그림 한 장으로 합침) 앱 크기를 거의 늘리지 않아요.
   저장: 새 칸 없음(저장 v13 그대로). */
const HK174={trees:0,lake:0,oak:0,barn:0,cart:0,peaks:0,horizon:0,lav:0,snap:0,err:null};
function errHk174(e){if(!HK174.err){HK174.err=String(e&&e.stack||e).slice(0,1200);console.warn('v174',e);}}
const HK_HILLS=[[-60,-62,28,2.8],[48,-64,24,2.2],[-74,30,18,1.3],[12,-86,26,2.6],[66,20,16,1.1]];
/* 라벤더 밭: 언덕 두 곳에 보랏빛 줄 */
const HK_LAV=[[-38,-40,30],[50,-30,20]];
function hkLav174(x,z){let m=0;for(const [cx,cz,r] of HK_LAV){const d=Math.hypot(x-cx,z-cz);if(d<r)m=Math.max(m,Math.min(1,(r-d)/6));}return m;}
Object.assign(FIELD_ART,{higuma:1.747,ezosika:1.369,kitakitsune:1.889,ezorisu:2.56,momonga:3.16,shimaenaga:2.056,fishowl:1.889,tancho:1.538,miyamastag:0.679,omurasaki:1.566,ezofrog:0.702,ezosal:0.358});
for(const id of['ezosika','kitakitsune','ezorisu','momonga'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'hokkaido/flower_a':0.801,'hokkaido/flower_b':1.177,'hokkaido/key_main':1.778,'hokkaido/plant_bush':1.034,'hokkaido/plant_pond':1.407,'hokkaido/plant_reeds':1.277,'hokkaido/plant_scatter':1.407,'hokkaido/rock':1.344,'hokkaido/sky_day':3.0,'hokkaido/sky_night':3.0,'hokkaido/tex_dirt':1.0,'hokkaido/tex_grass':1.0,'hokkaido/tex_riverbed':1.0,'hokkaido/tree_a':1.074,'hokkaido/tree_b':0.535,'hokkaido/tree_bank':1.097,'hokkaido/tree_c':1.074,'hokkaido/wind_a':2.306,'hokkaido/wind_b':1.128,'hokkaido/wind_c':1.506});
BUSH127.hokkaido=[0x4a7a3a,0x5a8a42,0x3a6a32];
/* 그림 배치: 하얀 자작나무와 짙은 가문비나무, 호숫가엔 버드나무. 풀밭엔 라벤더 꽃포기 */
AW.hokkaido={trees:[['tree_a',.38],['tree_c',.24],['tree_b',.38]],th:[6,10],tin:5,bh:[3,5],reeds:[1.0,1.5],pond:[0.6,0.9],fl:[0.5,0.8],bush:[0.8,1.3],sc:[0.8,1.2],rock:[1.0,2.4],nf:46,nb:36,ns:140,nr:40,wz:[0.3,0.26,0.22]};

/* 홋카이도 나무: 라벤더 밭을 비켜 숲을 만들고, 호숫가에도 몇 그루 + 길가 수액 나무 10그루 */
function hkTrees174(){
  const tr=W.trees;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.4||pathDist(x,z)<2.6||hkLav174(x,z)>0||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<6;
    for(let i=0;i<9000&&HK174.trees<62;i++){const x=R(-86,86),z=R(-88,86);if(bad(x,z)||!farFrom(x,z,tr,7.5))continue;addTree(x,z,'n');HK174.trees++;}
    for(let i=0;i<6000&&HK174.lake<18;i++){const x=R(-86,86),z=R(-88,86),w=nearWater(x,z);if(isWater(x,z)||w<2.4||w>8||pathDist(x,z)<2.6||hkLav174(x,z)>0||!farFrom(x,z,tr,5))continue;
      if(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)continue;addTree(x,z,'n');HK174.lake++;}
    const cand=tr.filter(t=>!t.sap&&pathDist(t.x,t.z)>3).sort((p,q)=>pathDist(p.x,p.z)-pathDist(q.x,q.z)).slice(0,10);
    for(const o of cand){if(o.sap)continue;o.kind='oak';o.sap=true;o.s=1.5;o.H=3.2;o.rb=0.42;o.rt=0.3;HK174.oak++;}
  }catch(e){errHk174(e);}
}
/* 농장 창고: 하얀 벽 + 빨간 세모 지붕 + 큰 문 (부딪혀요) */
function hkBarn174(mb,x,z){
  try{const y=heightAt(x,z),Wd=4.2,Dp=3.2,H=2.4,wall=0xf2efe6,roof=0xb8322a,trim=0x7a4a2a;
    mb.put('flat',GEO.box,wall,[x,y+H/2,z],[Wd,H,Dp]);
    for(const sd of[-1,1])mb.put('flat',GEO.box,roof,[x+sd*Wd*0.26,y+H+0.55,z],[Wd*0.6,0.16,Dp+0.4],[0,0,sd*-0.62]);
    mb.put('flat',GEO.box,wall,[x,y+H+0.4,z+Dp/2-0.02],[Wd*0.7,0.8,0.05]);
    mb.put('flat',GEO.box,trim,[x,y+0.95,z+Dp/2+0.03],[1.5,1.9,0.05]);
    mb.put('flat',GEO.box,0xf2efe6,[x,y+0.95,z+Dp/2+0.06],[0.08,1.9,0.03]);
    mb.put('flat',GEO.box,trim,[x-1.5,y+1.6,z+Dp/2+0.03],[0.6,0.5,0.04]);
    W.solids.push({x,z,hx:Wd/2+0.1,hz:Dp/2+0.1,ry:0});HK174.barn++;}catch(e){errHk174(e);}
}
/* 라벤더 꽃수레: 나무 수레에 보랏빛 꽃다발 (부딪혀요) */
function hkCart174(mb,x,z){
  try{const y=heightAt(x,z),wood=0x9a6a3a;
    mb.put('flat',GEO.box,wood,[x,y+0.62,z],[1.9,0.12,1.0]);
    for(const sd of[-1,1]){mb.put('flat',GEO.box,wood,[x,y+0.82,z+sd*0.48],[1.9,0.3,0.06]);mb.put('flat',GEO.box,wood,[x+sd*0.92,y+0.82,z],[0.06,0.3,1.0]);}
    for(const sd of[-1,1])mb.put('flat',GEO.cyl,0x5a3a1a,[x-0.3,y+0.36,z+sd*0.56],[0.36,0.06,0.36],[Math.PI/2,0,0]);
    mb.put('flat',GEO.box,wood,[x+1.4,y+0.6,z],[1.0,0.06,0.08]);
    for(let i=0;i<14;i++)mb.put('flat',GEO.sph,i%3?0x8a6ac8:0xa88ae0,[x+R(-0.8,0.8),y+0.95+R(0,0.15),z+R(-0.4,0.4)],[0.14,0.22,0.14]);
    W.solids.push({x,z,hx:1.1,hz:0.6,ry:0});HK174.cart++;}catch(e){errHk174(e);}
}
/* 먼 풍경: 눈 덮인 화산 봉우리 + 짙은 숲 언덕 */
function hkHorizon174(mb){
  try{for(let i=0;i<8;i++){const a=-2.6+i*0.32+R(-0.06,0.06),r=R(150,175),px=Math.cos(a)*r,pz=Math.sin(a)*r,h=R(40,62),w=R(30,44);
      mb.put('flat',new T.ConeGeometry(w,h,14,1,true),new T.Color().setHSL(0.62,0.1,R(0.38,0.46)),[px,h/2-6,pz],[1,1,1],[0,R(0,3),0]);
      mb.put('flat',new T.ConeGeometry(w*0.32,h*0.32,14,1,true),0xeef2f8,[px,h-6-h*0.16+0.4,pz],[1.02,1,1.02],[0,R(0,3),0]);HK174.peaks++;}
    for(let i=0;i<30;i++){const a=i/30*6.283+R(-0.05,0.05),r=R(128,168),px=Math.cos(a)*r,pz=Math.sin(a)*r;
      mb.put('flat',GEO.sph,new T.Color().setHSL(R(0.28,0.36),0.35,R(0.22,0.32)),[px,-3,pz],[R(24,38),R(7,12),R(20,32)],[0,R(0,3),0]);HK174.horizon++;}
  }catch(e){errHk174(e);}
}
/* 작은 구역 */
ZONES19.hokkaido=[{gates:[{to:1,x:-60,z:72},{to:2,x:72,z:-20}]},
  {n:'라벤더 언덕',d:'보랏빛 라벤더 줄이 언덕을 따라 길게 이어진 곳. 향기를 따라 나비가 날아오고, 북방여우가 풀숲에서 쥐를 노려요',ox:150,oz:-130,river:{a:5,b:3,c:-24,f1:20,f2:8,ph:0.4,w:1.6},pond:{x:16,z:-6,r:8},camp:[40,44],air:[56,56],
    hills:[[-40,-30,18,1.6],[44,-24,14,1.1]],boost:{omurasaki:2.5,kitakitsune:2.5,ezorisu:2.5,shimaenaga:2,ezosika:2,miyamastag:2},rare:1.3,
    secrets:[[-52,-52,'라벤더 꼭대기'],[60,-40,'여우 굴']],gates:[{to:0,x:60,z:72}]},
  {n:'자작나무 호숫가',d:'하얀 자작나무가 둘러싼 파란 호수. 두루미가 얕은 물을 걷고, 밤에는 물고기잡이부엉이가 물고기를 노려요',ox:-150,oz:-100,river:{a:8,b:4,c:12,f1:20,f2:8,ph:1.0,w:3.0},pond:{x:-24,z:28,r:17},camp:[38,40],air:[56,56],
    hills:[[-40,-40,14,1.2],[40,-44,14,1.0]],boost:{tancho:3,fishowl:2,higuma:2,ezosal:3,ezofrog:2.5,momonga:2},rare:1.3,
    secrets:[[-56,-56,'푸른 연못'],[58,-10,'곰 발자국 길']],gates:[{to:0,x:-72,z:24}]}];
/* 캠프 사람들 */
{const add=[
  {id:'hkfarmer',reg:'hokkaido',hk:'camp',name:'하나 언니',job:'라벤더 농부',em:'💜',lk:{skin:0xf0d0b0,shirt:0x8a6ac8,pants:0x3a4a6a,hair:0x1a1210,h:1.6,hat:'straw'},
    when:(n,r)=>n||r?'in':'yard',where:'농장 창고 · 낮엔 마당, 밤·비엔 텐트 안',
    hi:['곤니치와! 홋카이도에 온 걸 환영해. 일본 말로 "안녕"이라는 뜻이야.','여름이 되면 이 언덕이 온통 보랏빛 라벤더로 물들어. 향기가 정말 좋지?'],
    tip:['왕오색나비는 일본의 나라 나비야. 보랏빛 날개가 반짝반짝해서 꽃밭에서 금방 보여.','흰머리오목눈이는 솜뭉치처럼 하얗고 작은 새야. 겨울엔 "눈의 요정"이라고 불러.','북방여우는 라벤더 언덕 가장자리를 좋아해. 살금살금 다가가 봐.'],
    req:[{pool:['omurasaki','ezorisu'],n:1,say:'왕오색나비나 에조다람쥐를 보여 줄래? 농장 친구들이 잘 지내는지 궁금해.',rw:{c:320,p:2}},{pool:['kitakitsune','shimaenaga'],n:1,say:'북방여우나 흰머리오목눈이를 데려와 줘. 그림엽서로 그리고 싶어!',rw:{c:600,s:7,hint:1}}]},
  {id:'hkguide',reg:'hokkaido',hk:'camp',name:'켄 아저씨',job:'산 안내인',em:'🏔️',lk:{skin:0xe8c8a0,shirt:0x3a6a4a,pants:0x4a3a2a,hair:0x2a2018,h:1.76,hat:'cap'},
    when:(n,r)=>r?null:'yard',where:'라벤더 꽃수레 옆 · 비 안 오는 날, 밤에도 나와요',
    hi:['안녕! 나는 저 화산까지 가는 길을 안내해. 꼭대기엔 여름에도 눈이 남아 있어.','숲에는 에조불곰이 살아. 그래서 나는 늘 방울을 달고 다녀.'],
    tip:['에조불곰은 아주 힘이 세. 꼭 조금 떨어져서 그물을 던져야 해.','물고기잡이부엉이는 밤에 호숫가에서 물고기를 잡아. 새총으로만 잡을 수 있어.','잠수하면 호수 깊은 곳에서 커다란 이토를 만날 수 있어. 정말 드문 물고기야.'],
    req:[{pool:['ezosika','ezofrog'],n:1,say:'에조사슴이나 에조산개구리를 보여 줄래? 숲 친구들을 기록하고 싶어.',rw:{c:340,p:2}},{pool:['tancho','higuma'],n:1,say:'두루미나 에조불곰을 만나면 꼭 데려와 줘. 정말 보고 싶어!',rw:{c:660,s:7,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
/* 소리: 낮엔 숲 바람과 뻐꾸기, 시냇물, 밤엔 개구리와 부엉이 */
T145.hokkaido={d:[['forestwind',14,28],['cuckoo',20,40],['pheasant',18,36]],n:[['frogs',12,24],['scops',16,30]]};
/* 새총으로 맞힌 새가 땅보다 낮은 곳에 있으면 땅 위로 올려요(언덕에서 새가 땅속에 묻혀 안 보이던 것) */
{const _bs174=b15Stun;b15Stun=function(c,dt,time){const r=_bs174(c,dt,time);
  try{const p=c.pos;if(!c.gone&&c.sp&&c.sp.mode!=='swim'){const g=Math.max(heightAt(p.x,p.z),WATER_Y-0.02);if(p.y<g-0.3){p.y=g;c.vy=0;HK174.snap++;if(c.mesh&&c.mesh.position)c.mesh.position.y=p.y;}}}catch(e){errHk174(e);}
  return r;};}
if(window.__dbg)Object.assign(window.__dbg,{HK174});
