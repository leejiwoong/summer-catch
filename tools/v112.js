/* ================= v1.12 돌 들추기 강화 · 땅 파기 · 땅속 친구 15종 =================
   - 돌 들추기: 흙먼지·쿵 소리·진동, 젖은 흙 자국. 숲·풀밭·길가에도 들출 돌이 생겨요. 돌 밑 음지 친구는 '튀어나와 도망'가니 얼른 잡아요.
     같은 돌은 1분 동안 다시 들춰도 아무것도 없어요(무한 파밍 방지). 비 온 뒤·밤엔 달팽이·지네·딱정벌레가 더 잘 나와요.
   - 땅 파기: 지역마다 흙 둔덕(두더지 흙더미·모래 구덩이)이 있어요. '땅 파기' → 흙 단면 속 굴로 친구가 지나가다 구멍 위로 올라와요.
     맨손 → 모종삽 → 튼튼한 삽 → 황금 삽(빨리·깊이·넓게). 판 자리는 2분 30초 뒤 메워져요. 숨은 구역엔 반짝이는 둔덕, 이상 공간엔 수정 둔덕.
   - 땅속 친구 15종은 SPI에만 등록(현실 도감 126종·미션 기준 그대로), 도감 '⛏️ 땅속' 탭.
   - 저장 v10(채우기만): save.dig={lv,n,flip,found} */
const UNDER_SP=[
  {t:'dung',id:'pillbug',name:'쥐며느리',grp:0,tier:1,min:0.8,max:1.5,speed:0.28,catch:.9,ds:.07,mx:.2,how:'stone',
    fact:'건드리면 몸을 동그랗게 말아 공처럼 변해요. 곤충이 아니라 새우·게와 가까운 친척이에요.',hint:'돌 밑 (돌 들추기) · 사막 빼고 어디서나'},
  {t:'lizard',id:'housecent',name:'그리마',grp:0,tier:1,min:2.5,max:3.5,near:1.4,far:3.5,catch:.6,tailDrop:0,ds:.05,mx:.3,how:'stone',
    fact:'다리가 30개나 되고 아주 빨라요. 바퀴벌레 같은 해충을 잡아먹는 고마운 친구예요.',hint:'한국 숲·풀밭 돌 밑 (밤에 더 많아요)'},
  {t:'lizard',id:'centipede',name:'왕지네',grp:0,tier:2,min:10,max:20,near:1.4,far:3.5,catch:.6,tailDrop:0,ds:.025,mx:.45,how:'stone',
    fact:'몸마디마다 다리가 한 쌍씩 있어요. 독이 있는 큰 턱이 있으니 맨손으로 만지면 안 돼요.',hint:'한국·정글·아웃백 돌 밑 (밤에 많아요)'},
  {t:'dung',id:'carabus',name:'홍단딱정벌레',grp:0,tier:3,min:3,max:4.5,speed:0.6,catch:.8,ds:.06,mx:.3,how:'stone',
    fact:'초록·구리빛으로 번쩍이는 우리나라 딱정벌레예요. 날지 못하는 대신 밤에 빠르게 달리며 달팽이를 사냥해요.',hint:'한국 숲 돌 밑 (밤·비 온 뒤에 더 많아요)'},
  {t:'dung',id:'landsnail',name:'달팽이',grp:0,tier:1,min:1.5,max:3,speed:0.06,catch:.95,ds:.08,mx:.25,how:'stone',
    fact:'촉수 끝에 눈이 있어요. 비가 오면 촉촉한 땅 위로 나와서 풀잎을 갉아 먹어요.',hint:'한국·정글 돌 밑 (비 오는 날 아주 많아요)'},
  {t:'dung',id:'earthworm',name:'지렁이',grp:0,tier:1,min:8,max:20,speed:0.08,catch:.95,ds:.02,mx:.4,how:'dig',
    fact:'흙을 먹고 똥으로 기름진 흙을 만들어요. 비가 오면 숨이 막혀서 땅 위로 올라와요.',hint:'땅 파기 · 사막 빼고 어디서나 (비 오는 날 많아요)'},
  {t:'dung',id:'molecricket',name:'땅강아지',grp:0,tier:2,min:3,max:4.5,speed:0.5,catch:.8,ds:.06,mx:.3,how:'dig',
    fact:'삽처럼 생긴 앞다리로 땅굴을 파요. 땅속에서도 “비이이” 하고 울고, 헤엄도 치고, 날기도 해요.',hint:'땅 파기 · 한국·초원 (밤에 많아요)'},
  {t:'dung',id:'antlion',name:'개미귀신',grp:0,tier:2,min:1,max:1.6,speed:0.12,catch:.9,ds:.12,mx:.22,how:'dig',
    fact:'모래에 깔때기 모양 함정을 파고 바닥에 숨어 있다가, 미끄러진 개미를 큰 턱으로 잡아요. 어른이 되면 명주잠자리가 돼요.',hint:'땅 파기 · 모래땅 (한국 물가·사막·초원)'},
  {t:'dung',id:'mole',name:'두더지',grp:2,tier:3,min:12,max:18,speed:0.45,catch:.75,ds:.022,mx:.45,how:'dig',deep:1,
    fact:'눈은 거의 안 보이지만 코와 수염으로 땅속을 알아봐요. 커다란 앞발로 하루에 수십 미터 굴을 파요.',hint:'땅 파기 · 한국 (삽으로 깊이 파야 해요)'},
  {t:'lizard',id:'sandskink',name:'모래물고기도마뱀',grp:1,tier:2,min:12,max:18,near:1.6,far:4,catch:.6,tailDrop:0,ds:.025,mx:.45,how:'dig',
    fact:'모래 속을 물고기처럼 헤엄쳐 다녀요. 매끈한 비늘과 쐐기 모양 주둥이 덕분이에요.',hint:'땅 파기 · 사막 모래'},
  {t:'dung',id:'molerat',name:'벌거숭이두더지쥐',grp:2,tier:3,min:8,max:12,speed:0.4,catch:.75,ds:.035,mx:.42,how:'dig',deep:1,
    fact:'털이 거의 없고, 30년 넘게 사는 아주 오래 사는 쥐예요. 개미처럼 여왕을 중심으로 무리 지어 살아요.',hint:'땅 파기 · 초원 (삽으로 깊이 파야 해요)'},
  {t:'dung',id:'grub',name:'위체티 애벌레',grp:0,tier:2,min:5,max:9,speed:0.05,catch:.95,ds:.04,mx:.35,how:'dig',
    fact:'호주 나무뿌리 속에 사는 큰 나방 애벌레예요. 원주민들은 옛날부터 귀한 영양 간식으로 먹었대요.',hint:'땅 파기 · 아웃백 (나무 근처 흙)'},
  {t:'dung',id:'caecilian',name:'무족영원',grp:1,tier:3,min:20,max:35,speed:0.15,catch:.8,ds:.016,mx:.5,how:'dig',deep:1,
    fact:'다리가 없어서 지렁이처럼 보이지만 개구리와 친척인 양서류예요. 머리로 흙을 밀며 굴을 파요.',hint:'땅 파기 · 정글 (비 오면 더 많아요, 삽 필요)'},
  {t:'dung',id:'goldmole',name:'황금두더지',grp:2,tier:4,min:8,max:12,speed:0.5,catch:.7,ds:.035,mx:.42,how:'dig',deep:1,
    fact:'털이 무지개빛 금색으로 반짝여요. 눈이 없고, 모래 속에서 소리와 진동으로 먹이를 찾아요.',hint:'땅 파기 · 숨은 구역의 반짝이는 둔덕 (아주 드물어요)'},
  {t:'dung',id:'crystalmole',name:'수정두더지',grp:2,tier:4,min:14,max:20,speed:0.4,catch:.7,ds:.03,mx:.5,how:'dig',deep:1,
    fact:'등에 자수정이 자라는 이상 공간의 두더지예요. 땅속에서 보랏빛을 내며 수정 사이로 굴을 파요.',hint:'땅 파기 · 이상 공간의 수정 둔덕 (아주 드물어요)'}];
const UNDER_ASP={pillbug:1.542,housecent:2.133,centipede:3.084,carabus:0.648,landsnail:2.349,earthworm:4.876,molecricket:0.787,antlion:0.771,mole:0.635,sandskink:2.599,molerat:2.024,grub:2.498,caecilian:2.56,goldmole:1.528,crystalmole:0.779};
for(const d of UNDER_SP){const T0=SPI[d.t];const s=Object.assign({},T0,d,{reg:'under',under:1,time:'any'});delete s.t;delete s.rare;delete s.idx;delete s.hide;delete s.sting;s._rt=0;
  if(!s.food)s.food=T0.food||FOOD_BY[s.model]||'cricket';SPI[s.id]=s;FIELD_ART[s.id]=UNDER_ASP[s.id];}
const USPL=UNDER_SP.map(d=>SPI[d.id]);
const underDex=()=>USPL.filter(s=>save.dex[s.id]).length;
regMassC.under=USPL.reduce((a,s)=>a+spMass(s),0);
/* ---- 저장 v10 ---- */
(function v112Mig(){let g=save.dig;if(!g||typeof g!=='object'||Array.isArray(g))g=save.dig={};for(const k of['lv','n','flip','found'])if(typeof g[k]!=='number')g[k]=0;if(!save.v||save.v<10)save.v=10;persist();})();
/* ---- 표 ---- */
const STONE_LAND={korea:[['pillbug',30],['housecent',18],['centipede',10,'n'],['carabus',6,'nr'],['landsnail',16,'r'],[null,25]],
  jungle:[['pillbug',20],['centipede',18,'n'],['landsnail',20,'r'],[null,25]],desert:[['sandskink',12],[null,30]],
  savanna:[['pillbug',25],[null,25]],outback:[['pillbug',20],['centipede',12,'n'],[null,25]]};
const DIG_T={korea:[['earthworm',35,'r'],['molecricket',20,'n'],['antlion',10],['mole',12],[null,25],['$',10]],
  jungle:[['earthworm',30,'r'],['caecilian',12,'r'],['centipede',10,'n'],[null,25],['$',10]],
  desert:[['antlion',25],['sandskink',22],['scorp',12,'n'],[null,30],['$',10]],
  savanna:[['earthworm',20,'r'],['antlion',20],['molecricket',15,'n'],['molerat',12],[null,25],['$',10]],
  outback:[['grub',28],['earthworm',15,'r'],[null,25],['$',10]]};
const SHOVEL=[{n:'맨손',i:'✋',t:2.4},{n:'모종삽',i:'🥄',t:1.7,c:200},{n:'튼튼한 삽',i:'⛏️',t:1.3,c:500,p:4},{n:'황금 삽',i:'🏆',t:0.9,c:900,p:6,s:15}];
const shovelLv=()=>clamp(save.dig.lv|0,0,3);
function rollT(list,extra){const rain=['rain','storm'].includes(WX.id)||(WX.rk||0)>0.3;const w=x=>{let v=x[1];if(x[0]&&x[0]!=='$'){const sp=SPI[x[0]];if(sp)v*=Math.min(1,tierOf(sp).w*(sp.tier>1?luck():1));}
    const f=x[2]||'';if(f.includes('n')&&isNight)v*=2;if(f.includes('r')&&rain)v*=f==='r'?3:1.8;if(extra)v=extra(x,v);return v;};
  const tot=list.reduce((a,x)=>a+w(x),0);let r=Math.random()*tot;for(const x of list){r-=w(x);if(r<0)return x[0];}return null;}
/* ---- 땅에서 튀어나온 친구: 잠깐 도망 다니다 숨어요 ---- */
const UND={list:[],stones:[],spots:[],act:null,view:null,shovel:null,err:null,wet:[]};
function emerge(sp,x,z,sec,how){const y=heightAt(x,z);const c=makeCreature(sp,{p:new T.Vector3(x,y,z),n:new T.Vector3(0,1,0)});c.u112={t:sec,how};c.cool=0;
  if(sp.mode==='walk'){c.fw=R(0.8,1.4);newWalk(c,3,true);c.wp=0;}c.mesh.scale.setScalar(c.len*0.2);c.pop=0;UND.list.push(c);return c;}
function undFrame(dt){for(let i=UND.list.length-1;i>=0;i--){const c=UND.list[i];if(c.gone){UND.list.splice(i,1);continue;}const u=c.u112;
    if(c.pop<1){c.pop=Math.min(1,c.pop+dt*3.5);c.mesh.scale.setScalar(c.len*(0.2+0.8*c.pop));}
    if(c.stun>0||(typeof cine!=='undefined'&&cine))continue;u.t-=dt;
    if(c.sp.mode==='walk'&&u.t>0&&c.fw<=0&&Math.random()<dt*0.8){c.fw=R(0.6,1.2);newWalk(c,3,true);c.wp=0;}
    if(u.t<=0){u.sink=(u.sink||0)+dt;c.mesh.scale.setScalar(c.len*Math.max(0.05,1-u.sink*1.6));if(u.sink>0.6){try{cBurst(REG.terrain==='desert'?'sand':'dust',_cv.set(c.pos.x,c.pos.y,c.pos.z),10,0.5);}catch(e){}
      if(c.dist<12)toast(`${save.dex[c.sp.id]?c.sp.name:'친구'}${save.dex[c.sp.id]?josa(c.sp.name,'이','가'):'가'} 흙 속으로 쏙 숨었어요`,2);removeCreature(c);UND.list.splice(i,1);}}}}
/* ---- 돌 들추기 ---- */
function wetPatch(s){const m=new T.Mesh(new T.CircleGeometry(s.r*1.05,18).rotateX(-Math.PI/2),pmat('wetSoil',()=>new T.MeshStandardMaterial({color:0x2e2418,roughness:.6,transparent:true,opacity:.85,depthWrite:false})));
  m.position.set(s.x,s.y-0.1,s.z);m.renderOrder=1;scene.add(m);UND.wet.push({m,t:0});}
const _sr112=stoneResult;stoneResult=function(s){
  if(now<(s.c112||0)){toast(pick(['방금 들춘 돌이에요. 다들 다른 데로 이사 갔나 봐요','여긴 아까 들춰 봤어요. 다른 돌을 찾아봐요']),2.2);sfx('miss');s.cool=Math.max(s.cool,now+3);return;}
  s.c112=now+60;save.dig.flip++;persist();shake=Math.max(shake,0.14);vib(HAP.stone);
  try{noise(0.5,160,0.22,'lowpass',70);noise(0.25,900,0.08,'bandpass',300,0.08);tone(70,0.02,0.3,'sine',0.12,45);cBurst(REG.terrain==='desert'||REG.terrain==='outback'?'sand':'dust',_cv.set(s.x,s.y,s.z),16,0.9);wetPatch(s);}catch(e){}
  const land=STONE_LAND[REG.id],share=s.land?1:RV?0:0.5;
  if(land&&!ANOM.on&&Math.random()<share){s.cool=now+40;const id=rollT(land);if(!id){toast(pick(['앗, 아무것도 없네!','축축한 흙만 있어요. 다음 돌을 들춰 봐요!','개미만 우르르~']));sfx('miss');achSoon();return;}
    const sp=SPI[id],a=R(0,6.283);const c=emerge(sp,s.x+Math.cos(a)*s.r*0.6,s.z+Math.sin(a)*s.r*0.6,R(5,7),'stone');
    toast(`${save.dex[id]?sp.name+josa(sp.name,'이','가'):'처음 보는 친구가'} 돌 밑에서 튀어나왔어요! 도망가기 전에 얼른 잡아요`,2.8);sfx('hop');achSoon();return;}
  _sr112(s);achSoon();};
/* 숲·풀밭·길가 돌 (강이 있는 지역엔 물 밖 돌이 없어서 새로 놓아요) */
function landStones(){const t=REG.terrain,rng=hRng('st'+REG.id+'.'+(ZN.k||0)),N=RV?16:6;let n=0;
  for(let i=0;i<500&&n<N;i++){const x=(rng()*2-1)*76,z=(rng()*2-1)*76,h=heightAt(x,z);if(h<WATER_Y+0.15||nearWater(x,z)<3||Math.hypot(x-AIR.x,z-AIR.z)<16||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<6)||(VIL&&Math.hypot(x-VIL.x,z-VIL.z)<12))continue;
    if(!farFrom(x,z,W.stones,6)||!farFrom(x,z,W.trees.map(o=>({x:o.x,z:o.z})),1.6))continue;
    const r=0.36+rng()*0.14,mesh=new T.Mesh(rockGeo((rng()*3)|0,false,t==='korea'||t==='jungle'),stoneMat());
    if(t==='outback')mesh.material.color.setHSL(0.03,0.5,0.42);else if(t==='desert')mesh.material.color.setHSL(0.07,0.38,0.5);else mesh.material.color.setHSL(0.1+rng()*0.04,0.08,0.4+rng()*0.1);
    mesh.material.color.lerp(_white3,0.3);mesh.scale.set(r,r*0.55,r*0.85);mesh.rotation.y=rng()*6.28;mesh.position.set(x,h+0.12,z);mesh.castShadow=true;world.add(mesh);W.stones.push({x,z,y:h+0.12,r,mesh,cool:0,lift:0,land:1});n++;}}
/* ---- 땅 파기 지점 ---- */
const soilCol=()=>ANOM.on?0x8a5ad0:REG.terrain==='desert'?0xd8b47a:REG.terrain==='outback'?0xa8502a:REG.terrain==='savanna'?0x9a7a4a:0x5e4630;
function digSpots(){UND.spots.length=0;const rng=hRng('dig'+REG.id+'.'+(ZN.k||0)+(ANOM.on?'a':'')),N=ZN.k>0?12:14;let n=0;
  const mm=pmat('mound'+soilCol(),()=>mStd({color:soilCol(),roughness:1})),pm=pmat('moundP',()=>mStd({color:0x8a8478,roughness:.9}));
  const cm=pmat('moundC',()=>mStd({color:0xb070f0,emissive:0x6a2ab0,emissiveIntensity:.8,roughness:.3,metalness:.1}));
  for(let i=0;i<700&&n<N;i++){const x=(rng()*2-1)*74,z=(rng()*2-1)*74,h=heightAt(x,z);if(h<WATER_Y+0.2||nearWater(x,z)<2.5||pathDist(x,z)<2||Math.hypot(x-AIR.x,z-AIR.z)<16||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<7)||(VIL&&Math.hypot(x-VIL.x,z-VIL.z)<14))continue;
    if(!farFrom(x,z,UND.spots,9)||!farFrom(x,z,W.stones,2)||W.trees.some(o=>Math.hypot(o.x-x,o.z-z)<(o.rb||0.4)+1)||W.boulders.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+1))continue;
    const special=ANOM.on?n<4:ZN.k>0&&n<3;const g=new T.Group();g.position.set(x,h,z);
    const m=new T.Mesh(new T.SphereGeometry(0.55,14,8,0,6.283,0,Math.PI/2),mm);m.scale.set(1,0.34,0.85);m.rotation.y=rng()*6;g.add(m);
    for(let k=0;k<4;k++){const a=rng()*6.28,p=new T.Mesh(new T.DodecahedronGeometry(0.05+rng()*0.04,0),ANOM.on&&k<2?cm:pm);p.position.set(Math.cos(a)*0.4,0.06,Math.sin(a)*0.35);g.add(p);}
    if(ANOM.on&&special){for(let k=0;k<3;k++){const q=new T.Mesh(new T.OctahedronGeometry(0.09+k*0.03,0),cm);q.position.set((k-1)*0.18,0.22+k*0.04,0.05);q.rotation.set(0.3,k,0.2);g.add(q);}}
    let glint=null;if(special&&!ANOM.on){glint=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffe080,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));glint.position.y=0.35;glint.scale.setScalar(0.5);g.add(glint);}
    g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});world.add(g);
    UND.spots.push({x,z,y:h,g,mound:m,special,glint,cool:0,hole:null,key:REG.id+'.'+(ZN.k||0)+'.'+n});n++;}}
const _br112=buildRegion;buildRegion=function(id,arrive){UND.list.length=0;UND.act=null;digEnd(true);_br112(id,arrive);try{landStones();digSpots();}catch(e){if(!UND.err){UND.err=String(e&&e.stack||e);console.warn('under',e);}}};
/* ---- 파기 ---- */
function holeMesh(s){const g=new T.Group();g.position.set(s.x,s.y+0.01,s.z);
  const d=new T.Mesh(new T.CircleGeometry(0.3,20).rotateX(-Math.PI/2),pmat('holeD',()=>new T.MeshBasicMaterial({color:0x140c06})));d.position.y=0.02;d.renderOrder=2;g.add(d);
  const ring=new T.Mesh(new T.TorusGeometry(0.36,0.09,6,20).rotateX(Math.PI/2),pmat('mound'+soilCol(),()=>mStd({color:soilCol(),roughness:1})));ring.scale.y=0.5;ring.position.y=0.04;g.add(ring);
  for(let k=0;k<5;k++){const a=k/5*6.283+0.3,c=new T.Mesh(new T.DodecahedronGeometry(0.07,0),ring.material);c.position.set(Math.cos(a)*0.65,0.04,Math.sin(a)*0.65);c.scale.y=0.6;g.add(c);}
  world.add(g);return g;}
function digStart(s){if(UND.act||cine)return;const lv=shovelLv();UND.act={s,t:0,dur:SHOVEL[lv].t,hit:0};resetInput&&resetInput();
  tip('dig1',`${SHOVEL[lv].i} ${SHOVEL[lv].n}으로 파고 있어요… 다 팔 때까지 둔덕 옆에 있어요. 가방에서 삽을 강화하면 더 빨리·깊이 파요`);}
function digEnd(cancel){if(UND.shovel)UND.shovel.visible=false;if(cancel){UND.act=null;}}
function digDone(s){UND.act=null;digEnd();s.cool=now+150;s.g.children.forEach(o=>o.visible=false);s.hole=holeMesh(s);save.dig.n++;
  const lv=shovelLv(),list=ANOM.on?[['crystalmole',22],...(DIG_T[REG.id]||[]).map(x=>[x[0],x[1]*0.5,x[2]])]:s.special?[['goldmole',26],...(DIG_T[REG.id]||[])]:(DIG_T[REG.id]||[[null,1]]);
  let id=s.special&&Math.random()<0.3?(ANOM.on?'crystalmole':'goldmole'):ANOM.on&&Math.random()<0.05?'crystalmole':rollT(list.filter(x=>x[0]!=='goldmole'&&x[0]!=='crystalmole'),(x,v)=>(x[0]==='$'?v*(lv>=3?1.6:1):v));let deepMiss=false;if(id&&id!=='$'&&SPI[id]&&SPI[id].deep&&lv<1){deepMiss=true;id=null;}
  let id2=null;if(lv>=2&&id&&id!=='$'&&Math.random()<(lv>=3?0.3:0.2)){id2=rollT((DIG_T[REG.id]||[]).filter(x=>x[0]&&x[0]!=='$'&&!(SPI[x[0]]&&SPI[x[0]].deep)));}
  UND.view={s,t:0,dur:2.4,id:id&&id!=='$'?id:null,loot:id==='$',deepMiss,id2,done:false,lines:digLines()};$('#digV').classList.add('on');
  try{noise(0.4,300,0.2,'lowpass',120);cBurst(REG.terrain==='desert'||REG.terrain==='outback'?'sand':'dust',_cv.set(s.x,s.y+0.1,s.z),24,1.1);}catch(e){}persist();achSoon();}
function digReveal(V){const s=V.s;$('#digV').classList.remove('on');
  if(V.loot){const r=Math.random(),L={};if(r<0.35)L.c=20+((Math.random()*4)|0)*10;else if(r<0.6){L.it='worm';L.n=1;}else if(r<0.85)L.s=1+((Math.random()*2)|0);else L.p=1;
    if(L.it&&(save.items.worm||0)>=itemCap()){L.c=40;delete L.it;}if(L.it){save.items.worm=(save.items.worm||0)+1;$('#bBag').classList.add('dot');}if(L.p)save.home.parts+=L.p;addCur(L.c||0,L.s||0);persist();
    toast(`흙 속에서 ${L.c?'🪙 '+L.c+' 코인':L.it?'🪱 지렁이 미끼':L.s?'✨ 별가루 '+L.s:'🔩 부품'}을(를) 찾았어요!`.replace('코인을(를)','코인을').replace('미끼을(를)','미끼를').replace(/별가루 (\d+)을\(를\)/,'별가루 $1개를').replace('부품을(를)','부품을'),2.8);sfx('ok');return;}
  if(!V.id){toast(V.deepMiss?'깊은 곳에서 뭔가 꿈틀했는데 손이 안 닿아요. 가방에서 삽을 마련하면 더 깊이 팔 수 있어요':pick(['흙만 잔뜩… 아무도 없었어요','빈 굴만 있어요. 다른 둔덕을 파 봐요']),3);sfx('miss');return;}
  const sp=SPI[V.id];save.dig.found++;persist();emerge(sp,s.x+R(-0.15,0.15),s.z+R(-0.15,0.15),sp.speed<0.1?R(9,12):R(6,8),'dig');
  if(V.id2){const a=R(0,6.283);emerge(SPI[V.id2],s.x+Math.cos(a)*0.5,s.z+Math.sin(a)*0.5,R(6,8),'dig');}
  toast(`${save.dex[V.id]?sp.name+josa(sp.name,'이','가'):'처음 보는 친구가'} 구멍에서 올라왔어요!${V.id2?' 한 마리 더!':''} 얼른 잡아요`,2.8);sfx('hop');vib(HAP.stone);}
function digLines(){const W2=380,H=210,L=[];for(let k=0;k<3;k++){const y0=80+k*40+R(-10,10),pts=[];for(let i=0;i<=8;i++)pts.push([i/8*W2,y0+Math.sin(i*0.9+k*2)*14]);L.push(pts);}return L;}
const DIGIMG={};function digImg(sp){const u=artURL(sp,false);let im=DIGIMG[u];if(!im){im=new Image();im.src=u;DIGIMG[u]=im;}return im;}
function digDraw(V){const cv=$('#digC'),g=cv.getContext('2d'),W2=cv.width,H=cv.height,k=Math.min(1,V.t/V.dur),t=REG.terrain,an=ANOM.on;
  const top=an?'#6a3aa0':t==='desert'?'#e0bf86':t==='outback'?'#b45a30':t==='savanna'?'#a8885a':'#5a8a3a',l1=an?'#4a2a7a':t==='desert'?'#c9a26a':t==='outback'?'#8a3e1e':'#6b4a2e',l2=an?'#3a1e62':t==='desert'?'#b08850':t==='outback'?'#6e2e16':'#8a6a44',l3=an?'#2a1448':'#a08060';
  g.fillStyle=l1;g.fillRect(0,0,W2,H);g.fillStyle=l2;g.fillRect(0,H*0.42,W2,H*0.3);g.fillStyle=l3;g.fillRect(0,H*0.72,W2,H*0.28);
  g.fillStyle=top;g.fillRect(0,0,W2,16);g.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<40;i++){const x=(i*97)%W2,y=24+((i*53)%(H-30));g.beginPath();g.arc(x,y,3+(i%4),0,7);g.fill();}
  if(an){g.fillStyle='rgba(200,140,255,.7)';for(let i=0;i<8;i++){const x=(i*131)%W2,y=60+((i*71)%(H-70));g.beginPath();g.moveTo(x,y-9);g.lineTo(x+6,y);g.lineTo(x,y+9);g.lineTo(x-6,y);g.fill();}}
  g.strokeStyle='#24160c';g.lineCap='round';g.lineWidth=16;for(const P of V.lines){g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();}
  const hx=W2/2,hd=16+Math.min(1,k*2)*(V.lines[0][4][1]-16);g.fillStyle='#140c06';g.beginPath();g.moveTo(hx-14,0);g.lineTo(hx+14,0);g.lineTo(hx+10,hd);g.lineTo(hx-10,hd);g.fill();
  if(V.id){const sp=SPI[V.id],im=digImg(sp),P=V.lines[0],u=Math.min(1,k*1.25);let x,y,ang=0;
    if(u<0.75){const q=u/0.75*0.5,f=q*8,i=Math.min(7,Math.floor(f)),r=f-i;x=P[i][0]+(P[i+1][0]-P[i][0])*r;y=P[i][1]+(P[i+1][1]-P[i][1])*r;ang=Math.atan2(P[i+1][1]-P[i][1],P[i+1][0]-P[i][0]);}
    else{const q=(u-0.75)/0.25;x=hx;y=P[4][1]-q*(P[4][1]-14);ang=-Math.PI/2;}
    if(im.complete&&im.naturalWidth){const s=68/Math.max(im.naturalWidth,im.naturalHeight);g.save();g.translate(x,y);g.rotate(ang);g.drawImage(im,-im.naturalWidth*s/2,-im.naturalHeight*s/2,im.naturalWidth*s,im.naturalHeight*s);g.restore();}
    else{g.fillStyle='#e8c8a0';g.beginPath();g.ellipse(x,y,14,8,ang,0,7);g.fill();}}
  else if(V.deepMiss&&k>0.4){g.fillStyle='rgba(255,255,255,.5)';g.font='22px sans-serif';g.fillText('〰️',W2*0.7,H*0.85);}
  g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,H-30,W2,30);g.fillStyle='#fff';g.font="16px Jua, sans-serif";g.textAlign='center';g.textBaseline='middle';
  g.fillText(k<0.5?'흙 속을 들여다보는 중…':V.id?(save.dex[V.id]?SPI[V.id].name+'!':'뭔가 올라와요!'):V.loot?'반짝이는 게 있어요!':V.deepMiss?'더 깊은 곳에 뭔가 있어요':'텅 빈 굴이에요',W2/2,H-15);}
function digFrame(dt){const P=paused();document.body.classList.toggle('anomOn',!!ANOM.on);document.body.classList.toggle('digOn',!!UND.view);
  for(let i=UND.wet.length-1;i>=0;i--){const w=UND.wet[i];w.t+=dt;w.m.material.opacity=0.85*Math.max(0,Math.min(1,(3-w.t)/1));if(w.t>3){scene.remove(w.m);w.m.geometry.dispose();UND.wet.splice(i,1);}}
  if(P)return;
  for(const s of UND.spots){if(s.glint)s.glint.material.opacity=0.5+0.5*Math.sin(now*3+s.x);
    if(s.hole){const left=s.cool-now;if(left<30)s.hole.scale.setScalar(Math.max(0.05,left/30));if(left<=0){world.remove(s.hole);s.hole.traverse(o=>{if(o.geometry)o.geometry.dispose();});s.hole=null;s.g.children.forEach(o=>o.visible=true);s.mound.scale.y=0.05;}}
    else if(s.mound.scale.y<0.34){s.mound.scale.y=Math.min(0.34,s.mound.scale.y+dt*0.2);}}
  const A=UND.act;if(A){const s=A.s;if(Math.hypot(s.x-player.x,s.z-player.z)>2.4||fainted){UND.act=null;digEnd();toast('파다가 멈췄어요. 둔덕 가까이에서 다시 눌러요',2.2);}
    else{A.t+=dt;const k=A.t/A.dur;const beat=Math.floor(A.t/0.42);if(beat>A.hit){A.hit=beat;noise(0.15,REG.terrain==='desert'?1400:500,0.2,'lowpass',200);tone(95,0,0.08,'sine',0.1,60);vib(12);try{cBurst(REG.terrain==='desert'||REG.terrain==='outback'?'sand':'dust',_cv.set(s.x,s.y+0.15,s.z),6,0.6);}catch(e){}}
      if(!UND.shovel){const g=new T.Group();const h=new T.Mesh(new T.CylinderGeometry(0.012,0.014,0.42,8).translate(0,0.21,0),MWD());g.add(h);const gr=new T.Mesh(new T.BoxGeometry(0.07,0.02,0.02).translate(0,0.42,0),MWD());g.add(gr);const b=new T.Mesh(new T.SphereGeometry(0.075,12,8,0,Math.PI*2,0,Math.PI/2).scale(1,1.6,0.35).rotateX(Math.PI),pmat('shovelB',()=>mStd({color:0x9aa0a8,metalness:.7,roughness:.35})));g.add(b);g.traverse(o=>{o.renderOrder=5;});camera.add(g);UND.shovel=g;}
      UND.shovel.visible=true;const ph=(A.t%0.42)/0.42;const sw=Math.sin(ph*Math.PI);if(!UND.shQ){UND.shD=new T.Vector3(0.3,-0.45,0.6).normalize();UND.shQ=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),UND.shD);}UND.shovel.quaternion.copy(UND.shQ);UND.shovel.rotateX(-sw*0.35);UND.shovel.position.set(0.02,-0.18,-0.8).addScaledVector(UND.shD,0.1-sw*0.1);
      $('#digP').style.width=(Math.min(1,k)*100).toFixed(0)+'%';$('#digB').classList.add('on');
      if(k>=1){$('#digB').classList.remove('on');digDone(s);}}}
  else $('#digB').classList.remove('on');
  const V=UND.view;if(V){V.t+=dt;digDraw(V);if(V.t>=V.dur+0.3){UND.view=null;digReveal(V);}}
  undFrame(dt);}
/* ---- 행동 버튼 ---- */
function digNear(){camera.getWorldDirection(camDir);const fx=camDir.x,fz=camDir.z,fl=Math.hypot(fx,fz)||1;let best=null,bd=1.9;
  for(const s of UND.spots){if(s.hole||now<s.cool)continue;const dx=s.x-player.x,dz=s.z-player.z,d=Math.hypot(dx,dz);if(d<bd&&(d<0.7||(dx*fx+dz*fz)/(d*fl)>0.4)){bd=d;best=s;}}return best;}
const _uc112=updContext;updContext=function(){_uc112();UND.ctx=null;if(focus||ctxMode==='home'||ctxMode==='plane'||!REG||(typeof HOME!=='undefined'&&HOME.on))return;
  if(UND.act){const act=$('#act');act.className='hud dig';act.innerHTML='파는<br>중…';return;}
  const s=digNear();if(s){UND.ctx=s;ctxMode='dig';const act=$('#act');act.className='hud dig hot';act.innerHTML='땅<br>파기';
    $('#tlabel').innerHTML=s.special?(ANOM.on?'💎 수정 둔덕<small>이상 공간 땅속엔 뭐가 있을까?</small>':'✨ 반짝이는 흙 둔덕<small>귀한 친구가 숨어 있을지도!</small>'):`흙 둔덕<small>${SHOVEL[shovelLv()].i} ${SHOVEL[shovelLv()].n}으로 파 봐요</small>`;$('#cross').className='hud on';return;}
  /* 방금 들춘 돌도 다시 고를 수 있어요(아무것도 없다고 알려 줘요) */
  if(ctxMode!=='stone'){let bd=2.3,st=null;for(const s of W.stones){if(s.lift>0||!(now<(s.c112||0)))continue;const dx=s.x-player.x,dz=s.z-player.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*camDir.x+dz*camDir.z)/(d||1)/Math.hypot(camDir.x,camDir.z)>0.6){bd=d;st=s;}}
    if(st&&ctxMode==='swing'&&!aimOk){stoneT=st;ctxMode='stone';const act=$('#act');act.className='hud stone';act.innerHTML='돌<br>들추기';$('#tlabel').innerHTML='돌<small>방금 들춘 돌이에요</small>';}}};
const _da112=doAction;doAction=function(){if(ctxMode==='dig'){if(paused()||netAnim||fainted||UND.act)return;if(UND.ctx){sfx('tap');digStart(UND.ctx);}return;}_da112();};
/* ---- 가방: 삽 ---- */
const _rb112=renderBag;renderBag=function(){_rb112();try{const lv=shovelLv(),S=SHOVEL[lv],N=SHOVEL[lv+1];
  const h=`<div class="bgH">⛏️ 땅 파기 <span>판 횟수 ${save.dig.n} · 들춘 돌 ${save.dig.flip}</span></div><div class="bi"><span class="ic">${S.i}</span><div class="tx">${S.n}${lv?' Lv.'+lv:''}<small>한 번 파는 데 ${S.t}초${lv>=1?' · 깊이 파기':' · 얕게만 파요'}${lv>=2?' · 한 번에 넓게(두 마리)':''}${lv>=3?' · 보물 더 자주':''}</small></div></div>${N?`<button class="digUp" data-dig="1" ${save.home.parts>=(N.p||0)&&canPay(N.c||0,N.s||0)?'':'disabled'}>${N.i} ${N.n}${josaRo(N.n)} 바꾸기 · ${N.p?'🔩'+N.p+' ':''}🪙${N.c}${N.s?' ✨'+N.s:''}</button>`:''}`;
  bagP.querySelector('.bagShop').insertAdjacentHTML('beforebegin',h);}catch(e){console.warn('bag112',e);}};
bagP.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled||!b.dataset.dig)return;const lv=shovelLv(),N=SHOVEL[lv+1];if(!N||save.home.parts<(N.p||0)||!canPay(N.c||0,N.s||0))return;
  save.home.parts-=N.p||0;pay(N.c||0,N.s||0);save.dig.lv=lv+1;persist();updCoins();sfx('rare');renderBag();toast(`${N.i} ${N.n}${josa(N.n,'을','를')} 마련했어요! ${lv+1===1?'이제 깊은 곳 친구(두더지 등)도 만나요':lv+1===2?'더 빨리 파고, 가끔 두 마리가 나와요':'아주 빨리 파고 보물도 더 자주 나와요'}`,3.2);});
/* ---- 화면·지도·도감 ---- */
{const st=document.createElement('style');st.textContent=`#act.dig{background:#9a6a3a;box-shadow:0 7px 0 #6a4422,0 10px 18px #0004}
#digV{position:fixed;left:50%;top:calc(70px + var(--safe-area-inset-top,env(safe-area-inset-top)));transform:translateX(-50%);z-index:7;display:none;pointer-events:none;border-radius:18px;overflow:hidden;box-shadow:0 8px 24px #0006;border:3px solid #fff8}
#digV.on{display:block}#digC{display:block;width:min(380px,56vw);height:auto}
#digB{position:fixed;left:50%;bottom:calc(150px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));transform:translateX(-50%);z-index:6;display:none;width:min(240px,40vw);height:14px;border-radius:8px;background:#0006;overflow:hidden;pointer-events:none}
#digB.on{display:block}#digP{height:100%;width:0;background:linear-gradient(90deg,#c08a4a,#ffd27a)}
body.digOn #toast{top:calc(292px + var(--safe-area-inset-top,env(safe-area-inset-top)))}
@media (max-height:440px){#digV{top:calc(56px + var(--safe-area-inset-top,env(safe-area-inset-top)))}#digC{width:min(240px,34vw)}body.digOn #toast{top:calc(196px + var(--safe-area-inset-top,env(safe-area-inset-top)))}#digB{bottom:calc(120px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)))}}
.digUp{width:100%;margin:2px 0 6px;font:14px 'Jua',sans-serif;background:#f3e2c8;color:#6a4422;border-radius:12px;padding:7px;min-height:38px}.digUp:disabled{opacity:.5}
body.anomOn #toast{top:calc(146px + var(--safe-area-inset-top,env(safe-area-inset-top)))}@media (orientation:landscape) and (max-height:560px){body.anomOn #toast{top:calc(12px + var(--safe-area-inset-top,env(safe-area-inset-top)))}}@media (max-width:520px){body.anomOn #toast{top:calc(300px + var(--safe-area-inset-top,env(safe-area-inset-top)))}}
#dTabs button.undT{background:linear-gradient(135deg,#6a4422,#b08040);color:#fff}#dTabs button.undT.on{outline:3px solid #ffcf5a}
.undIntro{grid-column:1/-1;background:linear-gradient(135deg,#5a3a1a,#9a6a3a);color:#fff;border-radius:16px;padding:10px 14px;font:14px/1.45 'Jua',sans-serif;margin-bottom:8px}.undIntro small{display:block;font:12px/1.4 sans-serif;opacity:.9;margin-top:4px}`;document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend','<div id="digV"><canvas id="digC" width="380" height="210"></canvas></div><div id="digB"><div id="digP"></div></div>');}
const _rd112=renderDex;renderDex=function(){if(dexReg==='under'){renderUnderDex();return;}_rd112();underTab();};
function underTab(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="under"]'))return;tb.insertAdjacentHTML('beforeend',`<button data-r="under" class="undT${dexReg==='under'?' on':''}">⛏️ 땅속<small>${underDex()}/${USPL.length}</small></button>`);}
function renderUnderDex(){const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';_rd112();dexReg=keep;
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));underTab();{const ub=$('#dTabs').querySelector('[data-r="under"]');ub.classList.add('on');try{ub.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}}
  const list=USPL.filter(sp=>typeof dexPass!=='function'||dexPass(sp));let h=`<div class="undIntro">⛏️ 돌 밑과 땅속에 사는 친구들<small>숲·풀밭·물가의 돌을 들추거나, 흙 둔덕을 파 보세요. 비 온 뒤와 밤에 더 많이 나와요. 두더지처럼 깊이 사는 친구는 삽이 있어야 만나요(가방에서 마련). 숨은 구역의 반짝이는 둔덕, 이상 공간의 수정 둔덕엔 귀한 친구가 있어요.</small></div><div class="grid">`;
  for(const sp of list){const r=save.dex[sp.id];h+=`<button class="dc${r?' has':''}" data-s="${sp.id}"><div class="ph" style="--tc:${tierOf(sp).col}">${artImg(sp,false)}${tierBadge(sp,1)}${r?'':'<span class="q">?</span>'}</div><div class="nm">${r?sp.name:'???'}</div>${r?`<div class="sb">${r.n}마리 · 최고 ${r.best>=100?(r.best/100).toFixed(2)+'m':r.best.toFixed(1)+'cm'}</div>`:hintChips(sp)}</button>`;}
  h+='</div>';if(!list.length)h=`<div class="dempty">조건에 맞는 친구가 없어요</div>`;$('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 땅속 도감 ${underDex()}/${USPL.length}종 · 땅 ${save.dig.n}번 팜 · 돌 ${save.dig.flip}번 들춤 · 땅속 친구 ${save.dig.found}마리 만남`;}
const _tool112=toolOf;toolOf=function(sp){if(sp&&sp.under)return sp.how==='dig'?{i:'⛏️',t:'땅 파기'}:{i:'🪨',t:'돌 들추기'};return _tool112(sp);};
const _dm112=drawMini;drawMini=function(){_dm112();if(!UND.spots.length||(typeof HOME!=='undefined'&&HOME.on))return;try{const Wd=mini.width,S=2.2,cx=Wd/2,lim=Wd/2-6;mctx.save();mctx.beginPath();mctx.arc(cx,cx,Wd/2,0,7);mctx.clip();
  for(const s of UND.spots){if(s.hole)continue;const px=(s.x-player.x)*S,pz=(s.z-player.z)*S;if(Math.hypot(px,pz)>lim)continue;mctx.fillStyle=s.special?'#ffd84a':'#8a5a2a';mctx.beginPath();mctx.arc(cx+px,cx+pz,s.special?4:3,0,7);mctx.fill();}mctx.restore();}catch(e){}};
const _ux112=uxFrame;uxFrame=function(dt){_ux112(dt);if(!REG||!started)return;try{digFrame(dt);if(!UND.tipT&&UND.spots.some(s=>Math.hypot(s.x-player.x,s.z-player.z)<8)){UND.tipT=1;tip('dig0','흙 둔덕이에요! 가까이 가서 \'땅 파기\'를 눌러 봐요. 지도에 갈색 점으로 보여요');}}catch(e){if(!UND.err){UND.err=String(e&&e.stack||e);console.warn('under',e);}}};
/* 실내에선 땅 파기 없음, 들어갈 때 하던 일 멈춤 */
if(typeof homeEnter==='function'){const _he112=homeEnter;homeEnter=function(rec){UND.act=null;digEnd();return _he112(rec);};}
/* ---- 업적 ---- */
A13('dig1',3,'첫 삽','땅을 처음 파 보기',()=>save.dig.n,1,{c:150,s:3});
A13('dig30',3,'땅파기 달인','땅 30번 파기',()=>save.dig.n,30,{c:600,s:15},'땅파기 달인');
A13('flip30',3,'돌 뒤집기 선수','돌 30번 들추기',()=>save.dig.flip,30,{c:400,s:10});
A13('under5',3,'땅속 탐험가','땅속 친구 5종 만나기',()=>underDex(),5,{c:400,s:10});
A13('underall',3,'땅속 박사','땅속 친구 15종 모두 만나기',()=>underDex(),USPL.length,{c:2000,s:40},'땅속 박사');
if(window.__dbg)Object.assign(window.__dbg,{UND,USPL,digStart,digNear,W,shovelLv,emerge,stoneResult:s=>stoneResult(s),SHOVEL,setWX:id=>{WX.id=id;}});
