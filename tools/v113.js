/* ================= v1.13 깊은 물 수영 · 잠수 · 물속 친구 14종 =================
   - 연못 가운데와 강의 '소'(깊은 웅덩이)가 깊어졌어요(2~3m). 들어가면 둥둥 떠서 헤엄쳐요.
   - ⬇️ 잠수 / ⬆️ 위로 버튼(키보드 C / E): 물속 화면(푸른 안개·빛줄기·물방울), 숨 게이지(25초). 숨이 떨어지면 하트 1개를 잃고 물 위로 떠올라요.
   - 물 밖으로 나오면 화면에 물방울이 맺혔다가 흘러내려요.
   - 카누·모터보트를 타고 깊은 물 위에서 '🤿 잠수'를 누르면 배를 세워 두고 바로 뛰어들어요. 배 옆에서 '타기'로 다시 타요.
   - 물속 친구 14종(지역별, 쏘가리·아로와나 같은 기존 물고기도 깊은 곳에 살아요) + 아마존 '물에 잠긴 숲' 비밀 웅덩이(아로와나·어린 안경카이만). 물속에선 뜰채로 바로 잡아요.
   - 물속 친구는 SPI에만 등록(현실 도감 126종·미션 기준 그대로), 도감 '🤿 물속' 탭.
   - 저장 v11(채우기만): save.swim={n:잠수 횟수,t:물속 시간(초),max:가장 깊이(cm),sec:비밀 웅덩이 발견} */
const DEEP_SP=[
  {id:'bullhead',name:'동자개',grp:3,tier:2,min:12,max:25,speed:0.3,catch:.55,ds:.025,mx:.6,r:'korea',night:1,bot:1,
    fact:'수염이 네 쌍이나 있는 노란 메기 친구예요. 잡히면 지느러미 가시를 비벼 “빠각빠각” 소리를 내요. 그래서 빠가사리라고도 불러요.',hint:'잠수 · 한국 강·연못 바닥 (밤에 많아요)'},
  {id:'mussel',name:'말조개',grp:0,tier:1,min:6,max:10,speed:0.01,catch:.95,ds:.05,mx:.4,r:'korea',bot:1,
    fact:'강바닥 모래에 반쯤 묻혀 살며 물을 걸러 먹어요. 물을 깨끗하게 해 주고, 납자루가 이 조개 속에 알을 낳아요.',hint:'잠수 · 한국 강·연못 모래 바닥'},
  {id:'eel',name:'뱀장어',grp:3,tier:2,min:40,max:80,speed:0.35,catch:.4,ds:.012,mx:.9,r:'korea',night:1,
    fact:'바다에서 태어나 강으로 올라와 살아요. 몸이 미끌미끌해서 잡기 어렵고, 밤에 먹이를 찾아다녀요.',hint:'잠수 · 한국 연못·강 바닥 (밤에 많아요)'},
  {id:'wsnail',name:'다슬기',grp:0,tier:1,min:2,max:3.5,speed:0.03,catch:.95,ds:.1,mx:.26,r:'korea',bot:1,
    fact:'맑은 물 돌 위에 붙어 살며 물이끼를 먹어요. 다슬기가 많으면 물이 깨끗하다는 뜻이에요.',hint:'잠수 · 한국 강·연못 바닥 돌'},
  {id:'arapaima',name:'피라루쿠',grp:3,tier:4,min:120,max:250,speed:0.4,catch:.3,ds:.006,mx:1.7,r:'jungle',
    fact:'세계에서 가장 큰 민물고기 중 하나예요. 아가미 말고도 공기를 마시려고 물 위로 올라와요. 꼬리 쪽 비늘이 빨개요.',hint:'잠수 · 아마존 강의 깊은 웅덩이'},
  {id:'discus',name:'디스커스',grp:3,tier:2,min:12,max:20,speed:0.3,catch:.6,ds:.035,mx:.55,r:'jungle',
    fact:'동그란 원반처럼 생겨서 이름이 디스커스예요. 엄마 아빠 몸에서 나오는 끈끈한 물질을 새끼들이 먹고 자라요.',hint:'잠수 · 아마존 강'},
  {id:'eeleel',name:'전기뱀장어',grp:3,tier:3,min:100,max:200,speed:0.3,catch:.35,ds:.007,mx:1.3,r:'jungle',shock:1,
    fact:'몸에서 600볼트가 넘는 전기를 만들어요. 사실 뱀장어가 아니라 메기와 더 가까운 물고기예요.',hint:'잠수 · 아마존 강 바닥 (찌릿! 가까이 가면 조심)'},
  {id:'babycaiman',name:'어린 안경카이만',grp:1,tier:4,min:40,max:70,speed:0.45,catch:.35,ds:.014,mx:.95,r:'jungle',bite:1,secret:1,
    fact:'눈 사이에 안경테 같은 뼈 줄기가 있어서 안경카이만이에요. 어릴 땐 물에 잠긴 나무뿌리 사이에 숨어 살아요.',hint:'잠수 · 아마존 \'물에 잠긴 숲\' 비밀 웅덩이'},
  {id:'devilpup',name:'데블스홀송사리',grp:3,tier:4,min:2,max:3,speed:0.5,catch:.7,ds:.12,mx:.3,r:'desert',
    fact:'사막 한가운데 작은 샘에서만 사는 아주 귀한 물고기예요. 뜨겁고 산소가 적은 물에서도 버텨요.',hint:'잠수 · 사막 오아시스 깊은 곳'},
  {id:'razorback',name:'면도날등서커',grp:3,tier:3,min:40,max:60,speed:0.35,catch:.45,ds:.015,mx:.8,r:'desert',
    fact:'등에 칼날 같은 혹이 솟아 있어 센 물살에서도 몸이 뒤집히지 않아요. 입이 아래를 향해 바닥의 먹이를 빨아 먹어요.',hint:'잠수 · 사막 오아시스'},
  {id:'tigerfish',name:'타이거피시',grp:3,tier:3,min:30,max:60,speed:0.6,catch:.4,ds:.016,mx:.8,r:'savanna',bite:1,
    fact:'뾰족한 이빨이 밖으로 드러난 아프리카의 사냥꾼이에요. 물 위로 날아오르는 제비도 낚아챈대요.',hint:'잠수 · 사바나 물웅덩이 (이빨 조심)'},
  {id:'lungfish',name:'아프리카폐어',grp:3,tier:2,min:40,max:80,speed:0.25,catch:.5,ds:.012,mx:.9,r:'savanna',bot:1,
    fact:'허파로 공기를 마셔요. 물이 마르면 진흙 속에 고치를 만들고 몇 년 동안 잠을 자며 비를 기다려요.',hint:'잠수 · 사바나 물웅덩이 바닥'},
  {id:'murraycod',name:'머리대구',grp:3,tier:3,min:50,max:100,speed:0.35,catch:.4,ds:.01,mx:1.0,r:'outback',
    fact:'호주에서 가장 큰 민물고기예요. 50년 넘게 사는 친구도 있고, 물에 잠긴 통나무 아래를 집으로 삼아요.',hint:'잠수 · 아웃백 물웅덩이'},
  {id:'platypus',name:'오리너구리',grp:2,tier:4,min:40,max:50,speed:0.5,catch:.45,ds:.016,mx:.75,r:'outback',night:1,
    fact:'알을 낳는 포유류예요. 물속에선 눈을 감고, 오리 같은 부리로 먹이의 작은 전기 신호를 느껴서 찾아요.',hint:'잠수 · 아웃백 물웅덩이 (밤·새벽에 많아요)'}];
const DEEP_ASP={bullhead:3.2,mussel:2.738,eel:7.211,wsnail:2.943,arapaima:4.376,discus:1.028,eeleel:8.533,babycaiman:4.971,devilpup:2.256,razorback:3.16,tigerfish:2.547,lungfish:4.876,murraycod:3.03,platypus:3.261};
for(const d of DEEP_SP){const T0=SPI.piranha;const s=Object.assign({},T0,d,{reg:'deep',deep:1,time:'any',mode:'swim',model:'fish',zones:['deep']});delete s.rare;delete s.idx;delete s.surf;if(!d.bite)delete s.bite;s.bite=0;s.bite13=d.bite?1:0;s._rt=0;
  s.food=s.grp===0?'leaf':T0.food||'cricket';SPI[s.id]=s;FIELD_ART[s.id]=DEEP_ASP[s.id];FA_SIDE.add(s.id);}
const DSPL=DEEP_SP.map(d=>SPI[d.id]);
const deepDex=()=>DSPL.filter(s=>save.dex[s.id]).length;
regMassC.deep=DSPL.reduce((a,s)=>a+spMass(s),0);
(function v113Mig(){let g=save.swim;if(!g||typeof g!=='object'||Array.isArray(g))g=save.swim={};for(const k of['n','t','max','sec'])if(typeof g[k]!=='number')g[k]=0;if(!save.v||save.v<11)save.v=11;persist();})();
/* ---- 깊은 웅덩이: 지형을 파요(연못 가운데 + 강의 소). 지형을 만들 때 쓰이도록 heightAt을 감싸요 ---- */
const DP={pond:null,rv:null,pools:[],list:[],t:0,secret:null,deco:[]};
function deepPools(){DP.pond=POND;DP.rv=RV;DP.pools.length=0;DP.secret=null;
  DP.pools.push({x:POND.x,z:POND.z,r:POND.r*0.78,d:2.3,pond:1});
  if(RV){const rng=hRng('pool'+REG.id+'.'+(ZN.k||0));const zs=[];for(let i=0;i<60&&zs.length<3;i++){const z=-50+rng()*115;if(zs.every(q=>Math.abs(q-z)>28)&&Math.hypot(riverX(z)-POND.x,z-POND.z)>POND.r+10&&Math.hypot(riverX(z)-AIR.x,z-AIR.z)>20)zs.push(z);}
    for(const z of zs)DP.pools.push({x:riverX(z),z,r:8,d:REG.id==='jungle'?2.4:2.1,river:1});
    if(REG.id==='jungle'&&!(ZN.k>0)&&DP.pools.length>1){let b=null,bd=-1;for(const p of DP.pools)if(p.river){const d=Math.hypot(p.x-26,p.z-31);if(d>bd){bd=d;b=p;}}if(b){b.secret=1;b.d=2.8;DP.secret=b;}}}}
function deepCut(x,z){if(DP.pond!==POND||DP.rv!==RV)deepPools();let cut=0;
  for(const p of DP.pools){if(p.pond){const d=Math.hypot(x-p.x,z-p.z);if(d<p.r)cut=Math.max(cut,p.d*smooth(p.r,p.r*0.35,d));}
    else{const dz=Math.abs(z-p.z);if(dz>p.r)continue;const dr=Math.abs(x-riverX(z));if(dr>RW-0.4)continue;cut=Math.max(cut,p.d*smooth(p.r,p.r*0.4,dz)*smooth(RW-0.4,RW*0.35,dr));}}
  if(RV&&REG.id==='jungle'){const dr=Math.abs(x-riverX(z));if(dr<RW*0.6)cut=Math.max(cut,0.9*smooth(RW*0.6,RW*0.2,dr));}
  return cut;}
{const _h113=heightAt;heightAt=function(x,z){const h=_h113(x,z);if((typeof HOME!=='undefined'&&HOME.on)||!POND)return h;return h-deepCut(x,z);};}
const bedAt=(x,z)=>heightAt(x,z);
const depthAt=(x,z)=>WATER_Y-heightAt(x,z);
/* ---- 수영 상태 ---- */
const SURF_Y=WATER_Y+0.22,BR_MAX=25;
const SW={on:false,under:false,d:0,br:BR_MAX,up:0,dn:0,lock:0,wet:0,ctx:null,bub:0,secT:0,tipT:0,y:0,lastUnder:false};
const swSurf=new T.Mesh(new T.PlaneGeometry(400,400).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0x9fe0e8,transparent:true,opacity:0.86,fog:false,depthWrite:false,side:T.FrontSide}));
swSurf.position.y=WATER_Y-0.003;swSurf.visible=false;swSurf.renderOrder=3;scene.add(swSurf);
const _uwC=new T.Color(),_uwS=new T.Color();
const UWCLR={korea:10,jungle:6,desert:13,savanna:7,outback:8.5};
let uwLP=null;
function uwAudio(on){if(!AC||!master)return;try{if(!uwLP){uwLP=AC.createBiquadFilter();uwLP.type='lowpass';uwLP.frequency.value=22000;master.disconnect();master.connect(uwLP);uwLP.connect(AC.destination);}
  uwLP.frequency.setTargetAtTime(on?650:22000,AC.currentTime,0.08);}catch(e){}}
function swUI(){const b=$('#swBtns'),dv=$('#bDive');const showSw=SW.on&&!paused();b.classList.toggle('on',showSw);
  const deepBoat=RIDE.on&&VEH[RIDE.id]&&VEH[RIDE.id].water&&depthAt(player.x,player.z)>1.5;dv.classList.toggle('on',deepBoat&&!paused());
  $('#brB').classList.toggle('on',SW.on&&(SW.under||SW.br<BR_MAX-0.2));}
function swFrame(dt){const P=paused();const deep=!RIDE.on&&!(typeof HOME!=='undefined'&&HOME.on)&&!fainted&&REG&&groundY(player.x,player.z)+EYE<SURF_Y;
  if(deep!==SW.on){SW.on=deep;if(deep){SW.d=Math.max(SW.d,0);sfx('splash');splash({x:player.x,z:player.z},1.1);tip('swim0','깊은 물이에요! 둥둥 떠서 헤엄쳐요. ⬇️ 버튼(키보드 C)으로 잠수하고 ⬆️(E)로 올라와요');}else{SW.d=0;}}
  if(!SW.on){if(SW.under)swUnder(false);SW.br=Math.min(BR_MAX,SW.br+dt*6);swUI();return;}
  if(!P){const up=SW.up||keys.KeyE,dn=SW.dn||keys.KeyC;SW.lock=Math.max(0,SW.lock-dt);
    if(SW.lock>0)SW.d=Math.max(0,SW.d-dt*1.8);else if(dn&&!up)SW.d+=dt*1.3;else if(up)SW.d=Math.max(0,SW.d-dt*1.8);else SW.d=Math.max(0,SW.d-dt*0.12);
    const gy=groundY(player.x,player.z),maxD=Math.max(0,SURF_Y-(gy+0.45));SW.d=Math.min(SW.d,maxD);}
  const gy=groundY(player.x,player.z);let y=SURF_Y-SW.d;y=Math.max(y,gy+0.45);
  if(SW.d<0.02)y+=Math.sin(now*1.6)*0.04;
  SW.y=y;camera.position.y=y;
  const under=y<WATER_Y-0.04;if(under!==SW.under)swUnder(under);
  if(!P){if(under){SW.br-=dt;save.swim.t+=dt;const dcm=Math.round((WATER_Y-y)*100);if(dcm>save.swim.max)save.swim.max=dcm;
      SW.bub-=dt;if(SW.bub<0){SW.bub=R(1.2,2.6);swBubble();}
      if(SW.br<=0){SW.br=7;SW.lock=2.4;hurt(1,'숨이 차요! 얼른 물 위로 올라가요',null);toast('🫧 숨이 다 떨어졌어요. 물 위에서 숨을 쉬면 다시 차요',2.6);}}
    else SW.br=Math.min(BR_MAX,SW.br+dt*7);}
  /* 화면·안개 */
  if(under){const dp=REG.water.dp,sh=REG.water.sh;_uwC.setHex(dp).lerp(_uwS.setHex(sh),0.35);const k=clamp((WATER_Y-y)/3,0,1);_uwC.multiplyScalar((1-0.35*k)*(1-0.6*nf));
    scene.fog.color.copy(_uwC);scene.fog.near=0.2;scene.fog.far=(UWCLR[REG.id]||11)*(1-0.3*k)*(ANOM.on?0.8:1)*(WX.fk>0.3?0.7:1);if(typeof G16!=='undefined')G16.fogC.value.copy(scene.fog.color);
    swSurf.visible=true;swSurf.position.x=camera.position.x;swSurf.position.z=camera.position.z;swSurf.material.color.setHex(sh).lerp(_uwS.setRGB(0.85,0.97,1),0.45*(1-nf)).multiplyScalar(1-0.65*nf);
    const ov=$('#uwO');ov.style.setProperty('--uwc','#'+_uwC.getHexString());ov.style.setProperty('--uwd',(0.25+0.35*k).toFixed(2));}
  else swSurf.visible=false;
  /* 숨 게이지 */
  const bp=Math.max(0,SW.br/BR_MAX);$('#brF').style.width=(bp*100).toFixed(1)+'%';$('#brB').classList.toggle('low',bp<0.3);$('#brT').textContent=Math.ceil(Math.max(0,SW.br))+'초';
  /* 비밀 웅덩이 */
  if(under&&DP.secret&&!SW.secT&&Math.hypot(player.x-DP.secret.x,player.z-DP.secret.z)<DP.secret.r){SW.secT=1;if(!save.swim.sec){save.swim.sec=1;persist();sfx('rare');toast('🌿 비밀 장소 발견! 물에 잠긴 숲이에요. 아로와나와 어린 안경카이만이 숨어 살아요',4);}else toast('🌿 물에 잠긴 숲이에요',2);}
  swUI();}
function swUnder(on){SW.under=on;$('#uwO').classList.toggle('on',on);document.body.classList.toggle('uwOn',on);uwAudio(on);
  if(on){save.swim.n++;persist();sfx('splash');noise(0.5,400,0.18,'lowpass',150);tip('swim1','물속이에요! 숨 게이지가 다 떨어지기 전에 올라와요. 물고기 가까이에서 \'잡기\'를 누르면 뜰채로 떠요');achSoon();}
  else{const w=$('#wetO');w.classList.remove('on');void w.offsetWidth;w.classList.add('on');clearTimeout(SW.wetT);SW.wetT=setTimeout(()=>w.classList.remove('on'),2600);sfx('splash');tone(320,0,0.12,'sine',0.08,520);
    if(!scene.fog)return;}}
function swBubble(){const o=$('#uwO');const b=document.createElement('i');b.className='bub';b.style.left=(42+Math.random()*16)+'%';b.style.setProperty('--s',(6+Math.random()*10).toFixed(0)+'px');o.appendChild(b);setTimeout(()=>b.remove(),2200);try{tone(R(500,800),0,0.06,'sine',0.04,R(900,1300));}catch(e){}}
/* ---- 배에서 뛰어들기 ---- */
function boatDive(){if(!RIDE.on||cine)return;const V=VEH[RIDE.id];if(!V||!V.water)return;if(depthAt(player.x,player.z)<1.5){toast('여긴 얕아요. 더 깊은 곳(물빛이 진한 곳)에서 뛰어들어요',2.4);return;}
  const h=RIDE.h,ox=Math.cos(h)*1.4,oz=-Math.sin(h)*1.4;let tx=player.x+ox,tz=player.z+oz;if(depthAt(tx,tz)<1.2){tx=player.x-ox;tz=player.z-oz;}
  RIDE.on=false;RIDE.park={x:player.x,z:player.z,h:RIDE.h,id:RIDE.id};RIDE.tw=1;RIDE.twDir=-1;RIDE.from=[player.x,player.z];RIDE.to=[tx,tz];player.x=tx;player.z=tz;RIDE.v=0;
  try{engineSet(0);}catch(e){}rideBtn();SW.on=true;SW.d=1.1;sfx('splash');splash({x:tx,z:tz},1.6);splash({x:tx,z:tz},2.4);vib([30,40,20]);shake=Math.max(shake,0.2);
  toast('첨벙! 🤿 잠수! 배는 그 자리에 있어요. 배 옆에서 \'타기\'를 누르면 다시 타요',3);persist();}
/* ---- 물속 친구 나타나기 ---- */
const DEEP_T={korea:[['mandarin',18],['eel',18,'n'],['bullhead',20,'n'],['mussel',22],['wsnail',26],['beodeul',10]],
  jungle:[['arapaima',12],['discus',30],['eeleel',14],['angel',18]],
  desert:[['devilpup',12],['razorback',24],['pupfish',14]],savanna:[['tigerfish',22],['lungfish',22],['tilapia',14]],outback:[['murraycod',24],['platypus',14,'n'],['barra',14]]};
const DEEP_SEC=[['arowana',28],['babycaiman',70],['arapaima',30],['discus',14]];
function deepRoll(list){const w=x=>{const sp=SPI[x[0]];if(!sp)return 0;let v=x[1]*Math.min(1,tierOf(sp).w*(sp.tier>1?luck():1));if((x[2]||'').includes('n')&&isNight)v*=2.2;return v;};
  const tot=list.reduce((a,x)=>a+w(x),0);if(tot<=0)return null;let r=Math.random()*tot;for(const x of list){r-=w(x);if(r<0)return x[0];}return null;}
function deepSpawn(){const near=DP.pools.filter(p=>Math.hypot(p.x-player.x,p.z-player.z)<p.r+22);if(!near.length)return;const inP=near.find(p=>Math.hypot(p.x-player.x,p.z-player.z)<p.r+2);
  for(let i=0;i<14;i++){const p=inP&&Math.random()<0.85?inP:near[(Math.random()*near.length)|0];const a=R(0,6.283),r=Math.sqrt(Math.random())*p.r,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;
    const dpt=depthAt(x,z),dd=Math.hypot(x-player.x,z-player.z);if(dpt<1.3||dd<4||dd>20)continue;
    const id=deepRoll(p.secret?DEEP_SEC:(DEEP_T[REG.id]||[]));const sp=id&&SPI[id];if(!sp)return;
    const bed=heightAt(x,z),y=sp.bot?bed+0.04:bed+0.35+Math.random()*Math.max(0.1,(WATER_Y-0.6)-(bed+0.35));
    const c=makeCreature(sp,{p:new T.Vector3(x,y,z),n:new T.Vector3(0,1,0)});c.pos.y=y;c.depth=y;c.surfT=1e9;c.deep13=1;c.dpOff=y-bed;c.c13=0;DP.list.push(c);return;}}
function deepFrame(dt){if(paused())return;DP.t-=dt;
  const active=SW.on||(RIDE.on&&VEH[RIDE.id]&&VEH[RIDE.id].water);
  if(DP.t<0){DP.t=1.1;for(let i=DP.list.length-1;i>=0;i--){const c=DP.list[i];if(c.gone){DP.list.splice(i,1);continue;}if(c.dist>42||(!active&&c.dist>18)){removeCreature(c);DP.list.splice(i,1);}}
    if(active&&DP.list.length>=6){const inP=DP.pools.find(p=>Math.hypot(p.x-player.x,p.z-player.z)<p.r+2);if(inP){let far=null;for(const c of DP.list)if(!c.gone&&c.dist>14&&(!far||c.dist>far.dist))far=c;if(far){removeCreature(far);DP.list.splice(DP.list.indexOf(far),1);}}}
    if(active&&DP.list.length<6)deepSpawn();}
  for(const c of DP.list){if(c.gone)continue;const p=c.pos,bed=heightAt(p.x,p.z);let ty=c.sp.bot?bed+0.04:clamp(bed+c.dpOff,bed+0.2,WATER_Y-0.35);
    if(c.stun>0)ty=Math.max(bed+0.05,p.y-dt*0.3);p.y=lerp(p.y,ty,Math.min(1,dt*2));c.mesh.position.y=p.y;
    c.c13=Math.max(0,c.c13-dt);
    if((c.sp.bite13||c.sp.shock)&&SW.under&&c.dist<1.35&&c.c13<=0&&c.stun<=0&&!fainted){c.c13=4.5;c.flee=1.2;newSwim(c);
      if(c.sp.shock){hurt(1,'찌릿! 전기뱀장어가 전기를 뿜었어요!',p);const f=$('#uwO');f.classList.remove('zap');void f.offsetWidth;f.classList.add('zap');}
      else hurt(1,`${c.sp.name}${josa(c.sp.name,'이','가')} 콱! 이빨을 조심해요`,p);}}}
/* 비밀 웅덩이 꾸미기: 물에 잠긴 나무와 뿌리 */
function deepDeco(){for(const o of DP.deco){world.remove(o);o.traverse(m=>{if(m.geometry)m.geometry.dispose();});}DP.deco.length=0;const S=DP.secret;if(!S)return;
  const rng=hRng('sec'+REG.id),g=new T.Group();const wm=MWD();
  for(let i=0;i<7;i++){const a=rng()*6.28,r=rng()*S.r*0.7,x=S.x+Math.cos(a)*r*0.4,z=S.z+Math.sin(a)*r,bed=heightAt(x,z);
    const L=2+rng()*3,t=new T.Mesh(new T.CylinderGeometry(0.12+rng()*0.1,0.2+rng()*0.12,L,7),wm);t.position.set(x,bed+L*0.35,z);t.rotation.set(rng()*1.2-0.6,rng()*6,rng()*1.4-0.7);g.add(t);}
  const lm=pmat('lilyPad',()=>mStd({color:0x2f6a2a,roughness:.7,side:T.DoubleSide}));
  for(let i=0;i<10;i++){const a=rng()*6.28,r=S.r*(0.55+rng()*0.45),x=S.x+Math.cos(a)*r*0.4,z=S.z+Math.sin(a)*r;const p=new T.Mesh(new T.CircleGeometry(0.18+rng()*0.14,10,0.3,5.8).rotateX(-Math.PI/2),lm);p.position.set(x,WATER_Y+0.012,z);g.add(p);}
  world.add(g);DP.deco.push(g);}
const _br113=buildRegion;buildRegion=function(id,arrive){DP.list.length=0;SW.on=false;if(SW.under)swUnder(false);SW.d=0;SW.secT=0;_br113(id,arrive);try{deepPools();deepDeco();}catch(e){console.warn('deep',e);}};
/* 깊은 곳 친구는 물 위에서 뜰채로 못 떠요(물속에서 잡아요) */
{const _sn113=swimmerNear;swimmerNear=function(pt,r){let best=null,bd=r;for(const c of creatures){if(c.sp.mode!=='swim'||c.gone)continue;if(c.deep13&&!SW.under&&c.pos.y<WATER_Y-0.9)continue;const d=Math.hypot(c.pos.x-pt.x,c.pos.z-pt.z);if(d<bd){bd=d;best=c;}}return best?{c:best,d:bd}:null;};}
/* ---- 물속에서 잡기 ---- */
function uwTarget(){camera.getWorldDirection(camDir);let best=null,bs=1e9;for(const c of creatures){if(c.gone||!c.mesh.visible||c.sp.mode!=='swim')continue;
  _v.copy(c.pos);_v.y+=c.h*0.3;_v.sub(camera.position);const d=_v.length();if(d>2.7+c.len*0.5)continue;const dot=_v.dot(camDir)/d;if(dot<0.62)continue;const s=d*(1.7-dot);if(s<bs){bs=s;best=c;}}return best;}
function uwCatch(c){if(!c||c.gone)return;camera.getWorldDirection(camDir);_v.copy(c.pos).sub(camera.position);const d=_v.length();if(d>3.2+c.len*0.5){toast('조금 더 가까이!');sfx('miss');return;}
  const ch=c.stun>0?0.97:c.sp.catch*gearScoopMul()*(d<1.4?1.15:0.85);
  if(Math.random()<ch){gotIt(c,'scoop');}else{c.flee=1.4;c.cool=0;newSwim(c);sfx('miss');toast(pick(['쏙~ 빠져나갔어요!','휙! 물속에선 더 빨라요','놓쳤다! 뒤에서 살금살금 다가가요']));}
  for(let i=0;i<4;i++)setTimeout(swBubble,i*90);}
const _uc113=updContext;updContext=function(){_uc113();SW.ctx=null;if(!SW.under)return;
  const c=uwTarget();const act=$('#act'),lb=$('#tlabel'),cr=$('#cross');SW.ctx=c;ctxMode='uw';netScoop.visible=true;netFly.visible=false;
  act.className='hud scoop'+(c?' hot':'');act.innerHTML=c?'뜰채로<br>잡기':'뜰채';
  if(c){lb.innerHTML=(save.dex[c.sp.id]?c.sp.name:'처음 보는 친구!')+'<small>'+(c.sp.shock?'찌릿! 너무 가까이 가지 마요':c.sp.bite13?'이빨 조심! 뒤에서 잡아요':'지금 떠 봐요')+'</small>';cr.className='hud on';}
  else{lb.innerHTML='';cr.className='hud';}};
const _da113=doAction;doAction=function(){if(ctxMode==='uw'){if(paused()||netAnim||fainted)return;const c=SW.ctx;netAnim={type:'scoop',t:0,dur:0.6*gearScoopDur(),hitAt:0.28*gearScoopDur(),onHit:()=>{if(c)uwCatch(c);else{toast('물만 휘휘~ 친구 가까이에서 떠 봐요');sfx('miss');}}};sfx('swing');return;}_da113();};
/* ---- 화면 ---- */
{const st=document.createElement('style');st.textContent=`#swBtns{position:fixed;right:calc(92px + var(--safe-area-inset-right,env(safe-area-inset-right)));bottom:calc(146px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));z-index:5;display:none;flex-direction:column-reverse;gap:10px;pointer-events:none}
#swBtns.on{display:flex}#swBtns button{pointer-events:auto;width:58px;height:56px;border-radius:18px;background:#e6f6ff;color:#0a4a6a;box-shadow:0 4px 0 #8ac0dc,0 6px 12px #0003;font:13px/1.05 'Jua',sans-serif;display:grid;place-items:center;touch-action:none;user-select:none;-webkit-user-select:none}
#swBtns button b{font-size:22px;display:block}#swBtns button.on{transform:translateY(3px);box-shadow:0 1px 0 #8ac0dc;background:#bfe6ff}
#bDive{position:fixed;right:calc(92px + var(--safe-area-inset-right,env(safe-area-inset-right)));bottom:calc(212px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));z-index:5;display:none;width:62px;height:60px;border-radius:18px;background:#0a7ac0;color:#fff;box-shadow:0 4px 0 #075a8a,0 6px 12px #0003;font:13px/1.05 'Jua',sans-serif;pointer-events:auto}
#bDive.on{display:grid;place-items:center}#bDive b{font-size:24px;display:block}
@media (max-height:440px){#swBtns{gap:8px}#swBtns button{width:54px;height:52px}#bDive{bottom:calc(206px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)))}}
#brB{position:fixed;left:50%;bottom:calc(16px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));transform:translateX(-50%);z-index:5;display:none;align-items:center;gap:8px;background:#0a3a5acc;border-radius:16px;padding:6px 12px;pointer-events:none;color:#fff;font:14px 'Jua',sans-serif}
#brB.on{display:flex}#brB .bar{width:min(200px,30vw);height:12px;border-radius:7px;background:#ffffff33;overflow:hidden}#brF{height:100%;width:100%;background:linear-gradient(90deg,#7fe0ff,#e6fbff);transition:width .15s linear}
#brB.low #brF{background:linear-gradient(90deg,#ff6a5a,#ffb0a0)}#brB.low{animation:brBlink .6s infinite alternate}@keyframes brBlink{to{background:#8a1a1acc}}
#uwO{position:fixed;inset:0;z-index:1;pointer-events:none;display:none;overflow:hidden;--uwc:#1f6f8c;--uwd:.3}
#uwO.on{display:block;background:color-mix(in srgb,var(--uwc) 30%,transparent)}
#uwO::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,transparent 35%,rgba(0,20,40,var(--uwd)) 100%),linear-gradient(180deg,rgba(180,240,255,.18),transparent 40%);}
#uwO::after{content:'';position:absolute;inset:-20% -10%;background:repeating-linear-gradient(105deg,rgba(220,250,255,0) 0,rgba(220,250,255,.07) 45px,rgba(220,250,255,0) 95px,rgba(220,250,255,0) 210px);animation:uwRay 7s linear infinite;-webkit-mask-image:linear-gradient(180deg,#000 0%,transparent 70%);mask-image:linear-gradient(180deg,#000 0%,transparent 70%)}
@keyframes uwRay{from{transform:translateX(-6%)}to{transform:translateX(6%)}}
#uwO .bub{position:absolute;bottom:12%;width:var(--s);height:var(--s);border-radius:50%;border:2px solid rgba(255,255,255,.7);background:radial-gradient(circle at 35% 35%,rgba(255,255,255,.7),rgba(255,255,255,.05) 60%);animation:bubUp 2.1s ease-in forwards}
@keyframes bubUp{to{transform:translate(calc(var(--s) * 2),-70vh);opacity:0}}
#uwO.zap{animation:zap .5s}@keyframes zap{0%,40%{background:rgba(255,255,160,.45)}20%,60%{background:rgba(255,255,255,0)}50%{background:rgba(255,255,160,.35)}100%{background:transparent}}
#wetO{position:fixed;inset:0;z-index:2;pointer-events:none;opacity:0;background:
radial-gradient(circle at 12% 22%,rgba(255,255,255,.35) 0 14px,rgba(255,255,255,.08) 15px 18px,transparent 19px),radial-gradient(circle at 78% 15%,rgba(255,255,255,.3) 0 20px,rgba(255,255,255,.08) 21px 25px,transparent 26px),
radial-gradient(circle at 63% 70%,rgba(255,255,255,.3) 0 11px,rgba(255,255,255,.08) 12px 15px,transparent 16px),radial-gradient(circle at 30% 64%,rgba(255,255,255,.28) 0 24px,rgba(255,255,255,.07) 25px 29px,transparent 30px),
radial-gradient(circle at 88% 55%,rgba(255,255,255,.3) 0 9px,transparent 12px),radial-gradient(circle at 45% 30%,rgba(255,255,255,.25) 0 7px,transparent 10px),radial-gradient(circle at 5% 80%,rgba(255,255,255,.3) 0 16px,transparent 20px),
linear-gradient(180deg,rgba(170,220,255,.28),rgba(170,220,255,.08))}
#wetO.on{animation:wetF 2.5s ease-out forwards}@keyframes wetF{0%{opacity:1;transform:translateY(0)}60%{opacity:.7}100%{opacity:0;transform:translateY(5vh)}}
body.uwOn #sneak{display:none}
#dTabs button.dpT{background:linear-gradient(135deg,#0a5a8a,#2aa0d0);color:#fff}#dTabs button.dpT.on{outline:3px solid #ffcf5a}
.dpIntro{grid-column:1/-1;background:linear-gradient(135deg,#0a4a7a,#2a90c0);color:#fff;border-radius:16px;padding:10px 14px;font:14px/1.45 'Jua',sans-serif;margin-bottom:8px}.dpIntro small{display:block;font:12px/1.4 sans-serif;opacity:.92;margin-top:4px}`;document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend','<div id="uwO"></div><div id="wetO"></div><div id="swBtns"><button id="swD" aria-label="잠수"><b>⬇️</b>잠수</button><button id="swU" aria-label="위로"><b>⬆️</b>위로</button></div><button id="bDive" aria-label="잠수하기"><b>🤿</b>잠수</button><div id="brB"><span>🫧</span><div class="bar"><div id="brF"></div></div><span id="brT">25초</span></div>');
  const hold=(el,k)=>{const on=e=>{e.preventDefault();e.stopPropagation();SW[k]=1;el.classList.add('on');try{el.setPointerCapture(e.pointerId);}catch(_){}},off=e=>{SW[k]=0;el.classList.remove('on');};
    el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('lostpointercapture',off);};
  hold($('#swU'),'up');hold($('#swD'),'dn');$('#bDive').addEventListener('click',e=>{e.stopPropagation();boatDive();});}
/* ---- 도감 탭 ---- */
const _rd113=renderDex;renderDex=function(){if(dexReg==='deep'){renderDeepDex();return;}_rd113();deepTab();};
function deepTab(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="deep"]'))return;tb.insertAdjacentHTML('beforeend',`<button data-r="deep" class="dpT${dexReg==='deep'?' on':''}">🤿 물속<small>${deepDex()}/${DSPL.length}</small></button>`);}
function renderDeepDex(){const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';_rd113();dexReg=keep;
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));deepTab();{const db=$('#dTabs').querySelector('[data-r="deep"]');db.classList.add('on');try{db.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}}
  const list=DSPL.filter(sp=>typeof dexPass!=='function'||dexPass(sp));let h=`<div class="dpIntro">🤿 깊은 물속에 사는 친구들<small>연못 가운데나 강의 깊은 웅덩이(물빛이 진한 곳)에 들어가 ⬇️ 잠수해 보세요. 숨 게이지가 다 떨어지기 전에 올라와야 해요. 아마존에서는 배를 타고 가다 '🤿 잠수'로 바로 뛰어들 수 있고, 어딘가에 '물에 잠긴 숲' 비밀 웅덩이가 있어요.</small></div><div class="grid">`;
  for(const sp of list){const r=save.dex[sp.id];h+=`<button class="dc${r?' has':''}" data-s="${sp.id}"><div class="ph" style="--tc:${tierOf(sp).col}">${artImg(sp,false)}${tierBadge(sp,1)}${r?'':'<span class="q">?</span>'}</div><div class="nm">${r?sp.name:'???'}</div>${r?`<div class="sb">${r.n}마리 · 최고 ${r.best>=100?(r.best/100).toFixed(2)+'m':r.best.toFixed(1)+'cm'}</div>`:hintChips(sp)}</button>`;}
  h+='</div>';if(!list.length)h=`<div class="dempty">조건에 맞는 친구가 없어요</div>`;$('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 물속 도감 ${deepDex()}/${DSPL.length}종 · 잠수 ${save.swim.n}번 · 물속 ${Math.round(save.swim.t)}초 · 가장 깊이 ${(save.swim.max/100).toFixed(1)}m`;}
const _tool113=toolOf;toolOf=function(sp){if(sp&&sp.deep)return {i:'🤿',t:'잠수 + 뜰채'};return _tool113(sp);};
/* 미니맵: 깊은 웅덩이 */
const _dm113=drawMini;drawMini=function(){_dm113();if(!DP.pools.length||(typeof HOME!=='undefined'&&HOME.on))return;try{const Wd=mini.width,S=2.2,cx=Wd/2;mctx.save();mctx.beginPath();mctx.arc(cx,cx,Wd/2,0,7);mctx.clip();
  for(const p of DP.pools){const px=(p.x-player.x)*S,pz=(p.z-player.z)*S;mctx.strokeStyle=p.secret&&save.swim.sec?'#7aff9a':'#0a4a8a';mctx.lineWidth=2;mctx.setLineDash([3,3]);mctx.beginPath();mctx.arc(cx+px,cx+pz,Math.max(4,p.r*S*0.55),0,7);mctx.stroke();}mctx.restore();}catch(e){}};
const _ux113=uxFrame;uxFrame=function(dt){_ux113(dt);if(!REG||!started)return;try{swFrame(dt);deepFrame(dt);if(!SW.tipT&&DP.pools.some(p=>Math.hypot(p.x-player.x,p.z-player.z)<p.r+3)){SW.tipT=1;tip('swim00','진한 파란색 물은 깊은 웅덩이예요. 들어가면 헤엄치고 잠수할 수 있어요!');}}catch(e){if(!SW.err){SW.err=String(e&&e.stack||e);console.warn('swim',e);}}};
if(typeof homeEnter==='function'){const _he113=homeEnter;homeEnter=function(rec){if(SW.under)swUnder(false);SW.on=false;SW.d=0;return _he113(rec);};}
/* ---- 업적 ---- */
A13('dive1',3,'첫 잠수','물속에 처음 들어가 보기',()=>save.swim.n,1,{c:150,s:3});
A13('dive3m',3,'깊은 곳까지','2.5m 깊이까지 잠수하기',()=>save.swim.max,250,{c:400,s:10});
A13('deep5',3,'물속 탐험가','물속 친구 5종 만나기',()=>deepDex(),5,{c:500,s:12});
A13('deepall',3,'물속 박사',`물속 친구 ${DEEP_SP.length}종 모두 만나기`,()=>deepDex(),DSPL.length,{c:2200,s:45},'물속 박사');
A13('secret113',3,'물에 잠긴 숲','아마존 비밀 웅덩이 찾기',()=>save.swim.sec,1,{c:500,s:12});
if(window.__dbg)Object.assign(window.__dbg,{scene,SW,DP,DSPL,boatDive,deepSpawn,depthAt,swUnder,uwTarget});
