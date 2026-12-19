/* ================= v1.114.0 물고기 천지 · 강·호수 낚시 · 새는 새총으로 =================
   지웅님 요청(12/19 통화):
   "바다 생물이 너무 종류가 없고 개수도 많이 없던데. 바다에 들어간 물고기 천지잖아" · "호수나 강가에서도 물고기가 좀 많은 게 좋을 것 같아"
   · "대신 물고기는 좀 더 잡기 어려워야" · "강 같은 데 낚시도 했으면" · "새들은 그물로 말고 새총으로" · "확대해서 조준해서 맞추고".
   1) 물고기 떼: 연못·강·바닷가·깊은 바다에 물고기 떼(한 떼 6~34마리)가 헤엄쳐요. 한 장소에 7~10떼.
      그 지역 물고기(물 위 친구 + 잠수 친구 중 작은 종)로 떼를 만들고, 뜰채·물속 뜰채로 떼에서 한 마리를 떠요.
      뛰어서 다가가면 떼가 휙 흩어져 도망가요(살금살금 다가가야 해요). 물 위 물고기 수도 1.6배.
   2) 새 물고기 12종(그림 없이 입체 모델): 한국 붕어·갈겨니·잉어(낚시)·메기(낚시, 밤),
      바다 멸치·고등어·전갱이·학꽁치·쥐치·쏠배감펭(깊은 곳)·돌돔(낚시)·넙치(낚시).
   3) 잡기 조금 어렵게: 뜰채로 뜰 때 물고기가 5번 중 1번은 더 빠져나가요. ★2 물고기도 '릴 감기'를 해야 잡혀요(설정에서 미니게임 끄면 그대로).
   4) 낚시: 물가에서 깊은 물(3~17m 앞)을 바라보면 '낚싯대 던지기'. 찌가 톡톡(입질)할 땐 기다리고, 쑥 들어가면 1초 안에 '당겨!'
      → 릴 감기. 너무 빨리 당기면 놓치고, 늦으면 미끼만 먹고 가요. 그 지역 물고기(잠수 친구·낚시로만 잡히는 큰 물고기 포함)가 걸려요.
   5) 새는 새총으로만: 그물·그물 발사기로는 새가 안 잡혀요. 새총으로 맞혀 어질어질할 때 다가가서 잡기.
      새총은 모두에게 기본으로 줘요. 도구 버튼을 꾹 누르면 화면이 2.4배 확대되고 조준점이 나와요. 끌어서 맞추고 손을 떼면 발사.
   저장: 새 칸 없음(save.trk.rod1120 낚시 기록·save.home.gad.own.sling 채우기만, 저장 v13 그대로). */
const V1120={err:null,gave:0,stat:{det:0,hard:0,cast:0,early:0,late:0,bite:0,got:0,mg2:0,birdNo:0,slAim:0,slFire:0}};
function err1120(e){if(!V1120.err){V1120.err=String(e&&e.stack||e).slice(0,600);console.warn('v1120',e);}}

/* ---- 1) 새 물고기 12종 ---- */
const NEWF1120=[
  {id:'crucian',reg:'korea',name:'붕어',zones:['pond'],min:10,max:25,n:3,tier:1,school:1,c:{body:0x9a9468,back:0x5e5a3c,belly:0xd8d4b0,fin:0x80784e},speed:0.5,catch:.55,
    fact:'연못과 저수지에 무리 지어 살아요. 아무거나 잘 먹고 추위에도 강해서 우리나라 어디서나 볼 수 있어요.',hint:'연못 (뜰채·낚시)'},
  {id:'darkchub',reg:'korea',name:'갈겨니',zones:['stream'],min:10,max:18,n:3,tier:1,school:1,c:{body:0xbcc4c8,back:0x4a6a70,band:0x34444a,fin:0xd8a060},speed:0.8,catch:.5,
    fact:'피라미와 닮았지만 눈이 더 크고 몸 옆에 검은 띠가 있어요. 맑은 개울에 떼 지어 살아요.',hint:'개울 (뜰채·낚시)'},
  {id:'carp',reg:'korea',name:'잉어',zones:['pond','stream'],min:40,max:80,n:0,tier:3,rod:1,c:{body:0xbc9c52,back:0x6a5a30,belly:0xe0cc90,fin:0xa87a40},speed:0.5,catch:.4,ds:.012,mx:1.0,
    fact:'입가에 수염이 두 쌍 있어요. 오래 사는 물고기라 수십 년을 사는 잉어도 있어요. 힘이 세서 낚싯줄을 세게 당겨요.',hint:'강·연못 낚시 (가끔 걸려요)'},
  {id:'catfish',reg:'korea',name:'메기',zones:['pond','stream'],time:'night',min:30,max:60,n:0,tier:3,rod:1,c:{body:0x5c5248,back:0x3a3430,belly:0xd8d0c0,fin:0x4a4038,long:1},speed:0.4,catch:.42,ds:.014,mx:0.9,
    fact:'긴 수염으로 물 바닥을 더듬어 먹이를 찾아요. 낮에는 숨어 있다가 밤에 활발하게 돌아다녀요.',hint:'강·연못 낚시 (밤에 잘 물어요)'},
  {id:'anchovy',reg:'ocean',name:'멸치',zones:['pond','ocfar'],min:6,max:13,n:2,tier:1,school:1,big:1,c:{body:0xc8d4e0,back:0x5a7a9a,belly:0xf0f4f8,fin:0xb0c0d0,long:1},speed:0.9,catch:.6,
    fact:'아주 큰 떼를 지어 다녀요. 바다의 수많은 생물이 멸치를 먹고 살아서 바다의 쌀이라고도 불러요.',hint:'바닷가·먼 바다 물고기 떼 (뜰채·낚시)'},
  {id:'mackerel',reg:'ocean',name:'고등어',zones:['ocfar','pond'],min:25,max:40,n:2,tier:2,school:1,c:{body:0xd8e0e0,back:0x2a6a7a,band:0x1a3a40,belly:0xf4f4f0,fin:0x8aa0a0},speed:0.9,catch:.45,
    fact:'등에 푸른 물결무늬가 있어요. 쉬지 않고 헤엄치는 빠른 물고기라 떼 지어 먼 바다를 돌아다녀요.',hint:'바다 물고기 떼 (뜰채·낚시)'},
  {id:'jackmack',reg:'ocean',name:'전갱이',zones:['pond','ocfar'],min:15,max:30,n:2,tier:1,school:1,c:{body:0xc8ccc0,back:0x5a7a70,band:0xd8c050,fin:0xc0b070},speed:0.8,catch:.5,
    fact:'몸 옆에 단단한 비늘이 줄지어 있어요. 떼 지어 다니다가 큰 물고기가 오면 한꺼번에 방향을 바꿔요.',hint:'바다 물고기 떼 (뜰채·낚시)'},
  {id:'halfbeak',reg:'ocean',name:'학꽁치',zones:['pond'],min:20,max:35,n:2,tier:1,school:1,c:{body:0xd8e4ec,back:0x3a6a8a,fin:0xc0d0d8,long:1},speed:0.8,catch:.5,
    fact:'아래턱이 바늘처럼 길게 튀어나왔어요. 물 위쪽을 떼 지어 다니다가 가끔 물 위로 튀어 올라요.',hint:'바닷가 물 위쪽 (뜰채·낚시)'},
  {id:'filefish',reg:'ocean',name:'쥐치',zones:['pond'],min:15,max:25,n:2,tier:1,c:{body:0xb8a880,back:0x7a6a48,band:0x5a4a30,fin:0xd8b860,tall:1},speed:0.45,catch:.55,
    fact:'입이 작고 뾰족해서 쥐를 닮았대요. 위험하면 등의 가시를 세워 바위 틈에 몸을 꽉 끼워요.',hint:'바닷가 바위 근처 (뜰채·낚시)'},
  {id:'lionfish',reg:'ocean',name:'쏠배감펭',zones:['ocdeep'],min:20,max:35,n:1,tier:3,c:{body:0xf0d8c0,band:0xc03a2a,back:0xd8a080,fin:0xe0b0a0,tall:1},speed:0.25,catch:.45,
    fact:'부채처럼 펼친 화려한 지느러미가 있어요. 지느러미 가시에 독이 있으니 맨손으로 만지면 절대 안 돼요.',hint:'깊은 바다 바위 (잠수 + 뜰채)'},
  {id:'rockbream',reg:'ocean',name:'돌돔',zones:['pond','ocfar'],min:30,max:60,n:0,tier:3,rod:1,c:{body:0xd8d8c8,band:0x2a2a2a,back:0x6a6a60,fin:0x5a5a50,tall:1},speed:0.5,catch:.35,ds:.016,mx:0.9,
    fact:'흰 몸에 굵은 검은 줄무늬가 일곱 개 있어요. 단단한 이빨로 성게와 소라도 깨 먹는 힘센 물고기예요.',hint:'바다 낚시 (가끔 걸려요)'},
  {id:'flounder',reg:'ocean',name:'넙치',zones:['pond','ocfar'],min:30,max:80,n:0,tier:2,rod:1,c:{body:0x8a7a60,back:0x5a4a38,band:0x3a3020,belly:0xf0f0e8,fin:0x7a6a50},speed:0.3,catch:.42,ds:.014,mx:0.9,
    fact:'어릴 때는 눈이 양쪽에 있다가 크면서 한쪽 눈이 반대편으로 옮겨 가요. 모래에 납작 엎드려 숨어요. 광어라고도 불러요.',hint:'바다 낚시'}];
for(const d of NEWF1120){if(SPI[d.id])continue;const s=Object.assign({grp:3,mode:'swim',time:'any',model:'fish'},d);s.f1120=1;s.idx=SPECIES.length;s.food=FOOD_BY.fish||'cricket';s._rt=0;
  SPECIES.push(s);SPI[s.id]=s;}
/* 그림이 없는 새 물고기는 미니게임 그림을 입체 모델 사진으로 */
{const _smg=startMG;startMG=function(c){_smg.apply(this,arguments);try{const im=$('#mgImg');im.onerror=()=>{im.onerror=null;im.src=window.__th(c.sp.id);};}catch(e){err1120(e);}};}

/* ---- 그 지역 물고기 목록 ---- */
function deepIds1120(reg){const L=(typeof DEEP_T!=='undefined'&&DEEP_T[reg])||[];return L.map(x=>x[0]);}
function fishPool1120(){const out=[],seen=new Set(),add=s=>{if(!s||seen.has(s.id))return;if(s.grp!==3||s.mode!=='swim'||s.myth||s.rift)return;seen.add(s.id);out.push(s);};
  if(typeof SEA!=='undefined'&&SEA.on){for(const id of['anchovy','jackmack','mackerel','halfbeak','filefish'])add(SPI[id]);return out;}
  const reg=REG&&REG.id;if(!reg)return out;
  for(const s of SPECIES)if(s.reg===reg&&!s.surf&&s.model==='fish')add(s);
  for(const id of deepIds1120(reg)){const s=SPI[id];if(s&&s.model==='fish')add(s);}
  return out;}
const sz1120=sp=>(sp.min+sp.max)/2;
function schoolPool1120(){return fishPool1120().filter(s=>!s.rod&&!s.bot&&sz1120(s)<=45&&(s.tier||1)<=2&&timeOk(s));}

/* ---- 2) 물고기 떼 ---- */
const FS1120={list:[],key:'',t:0,geo:null,mat:null,_m:new T.Matrix4(),_q:new T.Quaternion(),_e:new T.Euler(),_p:new T.Vector3(),_s:new T.Vector3(),_c:new T.Color()};
function fsGeo1120(){if(FS1120.geo)return FS1120.geo;
  const body=new T.SphereGeometry(1,10,7);body.scale(0.13,0.17,0.45);body.translate(0,0,0.02);
  const tail=new T.BufferGeometry();tail.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,-0.36, 0,0.2,-0.6, 0,-0.2,-0.6, 0,0,-0.36, 0,-0.2,-0.6, 0,0.2,-0.6]),3));tail.computeVertexNormals();
  const fin=new T.BufferGeometry();fin.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0.15,0.12, 0,0.3,-0.06, 0,0.15,-0.14, 0,0.15,0.12, 0,0.15,-0.14, 0,0.3,-0.06]),3));fin.computeVertexNormals();
  const parts=[body.toNonIndexed(),tail,fin];let n=0;for(const g of parts)n+=g.attributes.position.count;
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  for(const g of parts){const P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){const y=P.getY(i);pos.set([P.getX(i),y,P.getZ(i)],o*3);nor.set([N.getX(i),N.getY(i),N.getZ(i)],o*3);
      const k=g===parts[0]?clamp(1.15-(y+0.17)/0.34*0.6,0.55,1.15):0.8;col.set([k,k,k],o*3);o++;}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setAttribute('color',new T.BufferAttribute(col,3));
  FS1120.geo=G;FS1120.mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});return G;}
function fsKey1120(){if(typeof HOME!=='undefined'&&HOME.on)return 'home';if(typeof FAIRY!=='undefined'&&FAIRY.on)return 'fairy';if(typeof ANOM!=='undefined'&&ANOM.on)return 'anom';
  return (REG&&REG.id||'')+(typeof SEA!=='undefined'&&SEA.on?':sea':'');}
function fsClear1120(){FS1120.clr=(FS1120.clr||0)+1;for(const s of FS1120.list){scene.remove(s.m);s.m.dispose&&s.m.dispose();}FS1120.list.length=0;}
function fsSpots1120(){const Z=W.ZS||{};let a=[];for(const k of['pond','stream','ocfar','ocdeep'])if(Z[k])a=a.concat(Z[k]);return a;}
function fsSpot1120(min,max){let best=null,bs=1e9;for(let k=0;k<3;k++){const a=fsSpot0_1120(min,max);if(!a)break;const s=Math.abs(Math.hypot(a.x-player.x,a.z-player.z)-22)+R(0,6);if(s<bs){bs=s;best=a;}}return best;}
function fsSpot0_1120(min,max){const sea=typeof SEA!=='undefined'&&SEA.on;
  for(let i=0;i<40;i++){let x,z;
    if(sea){const a=R(0,6.283),r=R(min,max);x=player.x+Math.cos(a)*r;z=player.z+Math.sin(a)*r;if(!seaOk(x,z,1.4))continue;}
    else{const L=fsSpots1120();if(!L.length)return null;const q=pick(L);const p=q.p||q;x=p.x;z=p.z;const d=Math.hypot(x-player.x,z-player.z);if(d<min||d>max)continue;if(!isDeep(x,z))continue;}
    return {x,z};}
  return null;}
function fsDepth1120(x,z){const bed=heightAt(x,z),dp=WATER_Y-bed;if(dp<1.2||Math.random()<0.5)return WATER_Y-R(0.18,0.3);return R(Math.max(bed+0.45,WATER_Y-3.2),WATER_Y-0.35);}
function fsMake1120(sp,at){fsGeo1120();const ocean=REG&&REG.id==='ocean'||(typeof SEA!=='undefined'&&SEA.on);
  const L=sz1120(sp),N=Math.round((L<=10?26:L<=20?18:L<=32?11:7)*(sp.big?1.4:1)*R(0.75,1.15)*(ocean?1.2:1));
  const m=new T.InstancedMesh(FS1120.geo,FS1120.mat,N);m.frustumCulled=false;m.renderOrder=2;
  const len=dispLen(sp,L)*1.0,base=new T.Color(sp.c&&sp.c.body!==undefined?sp.c.body:0x9aa0a0),back=new T.Color(sp.c&&sp.c.back!==undefined?sp.c.back:0x5a6060);
  const y=fsDepth1120(at.x,at.z),rad=clamp(0.35+Math.sqrt(N)*len*0.55,0.6,2.4),fish=[];
  for(let i=0;i<N;i++){const a=R(0,6.283),r=Math.sqrt(Math.random())*rad;fish.push({ox:Math.cos(a)*r,oz:Math.sin(a)*r*1.4,oy:R(-0.18,0.18)*Math.min(1,rad),ph:R(0,10),k:R(0.85,1.12),dead:0});
    FS1120._c.copy(base).lerp(back,R(0,0.35)).multiplyScalar(R(0.9,1.1));m.setColorAt(i,FS1120._c);}
  m.instanceColor.needsUpdate=true;scene.add(m);
  FS1120.made=(FS1120.made||0)+1;const s={sp,m,fish,N,alive:N,x:at.x,z:at.z,y,hx:at.x,hz:at.z,tx:at.x,tz:at.z,vx:0,vz:0,yaw:R(0,6.283),len,rad,fl:0,cool:0,t:R(1,4),re:0};FS1120.list.push(s);return s;}
function fsWant1120(){const sea=typeof SEA!=='undefined'&&SEA.on;return sea?10:REG&&REG.id==='ocean'?9:7;}
function fsPickSp1120(pool){const tot=pool.reduce((a,s)=>a+tierOf(s).w,0);let r=Math.random()*tot;for(const s of pool){r-=tierOf(s).w;if(r<0)return s;}return pool[0];}
function fsFill1120(initial){const pool=schoolPool1120();if(!pool.length)return;let guard=0;
  const far=REG&&REG.id==='ocean'&&!(typeof SEA!=='undefined'&&SEA.on)?58:46;while(FS1120.list.length<fsWant1120()&&guard++<20){const at=fsSpot1120(initial?6:9,far);if(!at)break;fsMake1120(fsPickSp1120(pool),at);}}
function fsScare1120(x,z,r){for(const s of FS1120.list){const d=Math.hypot(s.x-x,s.z-z);if(d<r&&s.cool<=0)fsFlee1120(s,x,z);}}
function fsFlee1120(s,fx,fz){const a=Math.atan2(s.x-fx,s.z-fz);for(let i=0;i<8;i++){const aa=a+R(-0.8,0.8),dd=R(6,10),x=s.x+Math.sin(aa)*dd,z=s.z+Math.cos(aa)*dd;
    if(typeof SEA!=='undefined'&&SEA.on?seaOk(x,z,1.2):isDeep(x,z)){s.tx=x;s.tz=z;break;}}s.fl=1.6;s.cool=2.2;s.hx=s.tx;s.hz=s.tz;}
function fsTick1120(dt){const key=fsKey1120();
  if(key!==FS1120.key){FS1120.key=key;fsClear1120();FS1120.t=0.6;}
  const off=key==='home'||key==='fairy'||key==='anom'||!started;FS1120.off=off;FS1120.ticks=(FS1120.ticks||0)+1;
  if(off){for(const s of FS1120.list)s.m.visible=false;return;}
  FS1120.t-=dt;if(FS1120.t<0){FS1120.t=1.2;
    for(let i=FS1120.list.length-1;i>=0;i--){const s=FS1120.list[i];const d=Math.hypot(s.x-player.x,s.z-player.z);if(d>68||s.alive<=0||!timeOk(s.sp)){FS1120.rm=(FS1120.rm||0)+1;FS1120.rmw=[d|0,s.alive,timeOk(s.sp)];scene.remove(s.m);s.m.dispose&&s.m.dispose();FS1120.list.splice(i,1);}}
    fsFill1120(FS1120.list.length===0);}
  FS1120.fc=(FS1120.fc||0)+1;const sea=typeof SEA!=='undefined'&&SEA.on,run=!SW.under&&player.speed>2.05,swimFast=SW.on&&player.speed>1.6;
  for(const s of FS1120.list){const d=Math.hypot(s.x-player.x,s.z-player.z);s.cool-=dt;s.fl=Math.max(0,s.fl-dt);
    if(d<(sea||SW.under?3.2:4.6)&&s.cool<=0&&(run||swimFast||(RIDE&&RIDE.on&&d<3.5)))fsFlee1120(s,player.x,player.z);
    s.t-=dt;const td=Math.hypot(s.tx-s.x,s.tz-s.z);
    if(s.fl<=0&&(s.t<0||td<0.6)){s.t=R(3,7);for(let i=0;i<8;i++){const a=R(0,6.283),r=R(1.5,7),x=s.hx+Math.cos(a)*r,z=s.hz+Math.sin(a)*r;if(sea?seaOk(x,z,1.2):isDeep(x,z)){s.tx=x;s.tz=z;break;}}}
    const sp=s.fl>0?3.4:0.55+0.25*Math.sin(now*0.7+s.len),dx=s.tx-s.x,dz=s.tz-s.z,dl=Math.hypot(dx,dz)||1;
    s.vx=lerp(s.vx,dx/dl*sp*Math.min(1,dl),Math.min(1,dt*(s.fl>0?6:1.5)));s.vz=lerp(s.vz,dz/dl*sp*Math.min(1,dl),Math.min(1,dt*(s.fl>0?6:1.5)));
    const nx=s.x+s.vx*dt,nz=s.z+s.vz*dt;if(sea?seaOk(nx,nz,0.9):heightAt(nx,nz)<WATER_Y-0.18){s.x=nx;s.z=nz;}else{s.vx*=-0.3;s.vz*=-0.3;s.t=0;}
    const bed=heightAt(s.x,s.z);s.y=clamp(s.y,bed+0.25,WATER_Y-0.12);
    if(Math.hypot(s.vx,s.vz)>0.05){const ty=Math.atan2(s.vx,s.vz);let da=ty-s.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));s.yaw+=da*Math.min(1,dt*(s.fl>0?8:2.5));}
    const vis=d<60;s.m.visible=vis;if(!vis)continue;
    const cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),spread=s.fl>0?1.5:1;
    for(let i=0;i<s.N;i++){const f=s.fish[i];
      if(f.dead){FS1120._m.makeScale(0,0,0);s.m.setMatrixAt(i,FS1120._m);continue;}
      const w=Math.sin(now*1.3+f.ph)*0.18,ox=(f.ox+w*0.6)*spread,oz=(f.oz+Math.cos(now*0.9+f.ph)*0.15)*spread;
      const px=s.x+ox*cy+oz*sy,pz=s.z-ox*sy+oz*cy;let py=s.y+f.oy+Math.sin(now*1.7+f.ph)*0.04;
      if(f.fb===undefined||((FS1120.fc+i)%6)===0)f.fb=heightAt(px,pz);py=Math.min(Math.max(py,f.fb+0.12),WATER_Y-0.08);
      FS1120._e.set(Math.sin(now*2+f.ph)*0.06,s.yaw+Math.sin(now*(s.fl>0?14:5)+f.ph)*0.12,0);FS1120._q.setFromEuler(FS1120._e);
      FS1120._m.compose(FS1120._p.set(px,py,pz),FS1120._q,FS1120._s.setScalar(s.len*f.k));s.m.setMatrixAt(i,FS1120._m);f.x=px;f.y=py;f.z=pz;}
    s.m.instanceMatrix.needsUpdate=true;}}
/* 떼에서 한 마리를 진짜 친구로 떼어 내요(뜰채로 뜨는 순간) */
function fsDetach1120(test){let best=null,bs=1e9,bf=null;
  for(const s of FS1120.list){if(!s.m.visible||s.alive<=0)continue;for(const f of s.fish){if(f.dead||f.x===undefined)continue;const v=test(f);if(v!==null&&v<bs){bs=v;best=s;bf=f;}}}
  if(!best)return null;bf.dead=1;best.alive--;
  const sp=best.sp,c=makeCreature(sp,{p:new T.Vector3(bf.x,bf.y,bf.z),n:new T.Vector3(0,1,0)});
  if(bf.y<WATER_Y-0.6||(typeof SEA!=='undefined'&&SEA.on)){const bed=heightAt(bf.x,bf.z);c.pos.y=bf.y;c.depth=bf.y;c.surfT=1e9;c.deep13=1;c.dpOff=bf.y-bed;c.c13=0;if(typeof SEA!=='undefined'&&SEA.on)c.sea142=1;DP.list.push(c);}
  c.s1120=1;c.mesh.position.copy(c.pos);V1120.stat.det++;return c;}
function fsNearSurf1120(pt,r){return fsDetach1120(f=>{if(f.y<WATER_Y-0.9)return null;const d=Math.hypot(f.x-pt.x,f.z-pt.z);return d<r?d:null;});}
function fsFront1120(reach){camera.getWorldDirection(camDir);const cp=camera.position,v=new T.Vector3();
  return (test=>fsDetach1120(test))(f=>{v.set(f.x-cp.x,f.y-cp.y,f.z-cp.z);const d=v.length();if(d>reach||d<0.2)return null;const dot=v.dot(camDir)/d;if(dot<0.62)return null;return d*(1.7-dot);});}
function fsSeeFront1120(reach){camera.getWorldDirection(camDir);const cp=camera.position;let best=null,bs=1e9;
  for(const s of FS1120.list){if(!s.m.visible)continue;for(const f of s.fish){if(f.dead||f.x===undefined)continue;const dx=f.x-cp.x,dy=f.y-cp.y,dz=f.z-cp.z,d=Math.hypot(dx,dy,dz);if(d>reach||d<0.2)continue;const dot=(dx*camDir.x+dy*camDir.y+dz*camDir.z)/d;if(dot<0.62)continue;const sc=d*(1.7-dot);if(sc<bs){bs=sc;best=s;}}}
  return best;}
function fsSeeAt1120(pt,r){let best=null;for(const s of FS1120.list){if(!s.m.visible)continue;for(const f of s.fish){if(f.dead||f.x===undefined||f.y<WATER_Y-0.9)continue;if(Math.hypot(f.x-pt.x,f.z-pt.z)<r){best=s;break;}}if(best)break;}return best;}

/* 물 위 물고기 수 1.6배(현실 지역·잠수 친구 제외) */
{const _e=ecoMul;ecoMul=function(sp){let m=_e(sp);try{if(sp.mode==='swim'&&sp.grp===3&&!sp.deep&&!sp.myth&&!sp.rift)m*=1.6;}catch(e){}return m;};}

/* ---- 3) 조금 더 어렵게 ---- */
const HARD1120={miss:0.2};
function hardMiss1120(c,pt){if(!c||c.gone||c.tut||c.stun>0||c.sp.grp!==3||c.sp.mode!=='swim')return false;if(Math.random()>=HARD1120.miss)return false;
  c.cool=0;c.flee=1.3;try{newSwim(c);}catch(e){}V1120.stat.hard++;sfx('miss');
  toast(pick(['쏙~ 빠져나갔어요! 살금살금 다가가 봐요','휙! 물고기가 눈치챘어요','아깝다! 물고기 바로 위를 노려요']),2);
  if(pt)fsScare1120(pt.x,pt.z,5);return true;}
{const _sc=scoop;scoop=function(pt){try{const r=1.5+gearScoopR();let s=swimmerNear(pt,r);
    if(!s){const c=fsNearSurf1120(pt,r+0.2);if(c)s=swimmerNear(pt,r+0.3);}
    if(s&&hardMiss1120(s.c,pt)){splash(pt,0.9);sfx('splash');return;}
    fsScare1120(pt.x,pt.z,3.5);}catch(e){err1120(e);}return _sc.apply(this,arguments);};}
{const _uc=uwCatch;uwCatch=function(c){try{if(c&&!c.gone){camera.getWorldDirection(camDir);_v.copy(c.pos).sub(camera.position);if(_v.length()<=3.2+c.len*0.5&&hardMiss1120(c,c.pos)){for(let i=0;i<4;i++)setTimeout(swBubble,i*90);return;}}}catch(e){err1120(e);}return _uc.apply(this,arguments);};}
/* ★2 물고기도 릴 감기 */
{const _gi=gotIt;gotIt=function(c,how){try{if(!cine&&!MG.on&&UXS.mg!==false&&c&&!c.gone&&!c.tut&&c.sp.mode==='swim'&&c.sp.grp===3&&(c.sp.tier||1)===2&&!c.rare){V1120.stat.mg2++;startMG(c,how);return;}}catch(e){err1120(e);}return _gi.apply(this,arguments);};}

/* ---- 4) 낚시 ---- */
const ROD1120={on:false,st:'',t:0,aim:null,from:null,pos:new T.Vector3(),a:new T.Vector3(),nibs:[],sp:null,win:1,rod:null,bob:null,line:null,cool:0};
function rodLv1120(){return 1;}
function rodCan1120(){if(paused()||fainted||cine||MG.on)return false;if(!started)return false;if(SW.on||SW.under||player.inWater)return false;if(typeof RIDE!=='undefined'&&RIDE.on)return false;
  if(typeof HOME!=='undefined'&&HOME.on)return false;if(typeof SEA!=='undefined'&&SEA.on)return false;if(typeof B134!=='undefined'&&B134.on)return false;
  if(typeof UND!=='undefined'&&(UND.act||UND.view))return false;if(typeof FAIRY!=='undefined'&&FAIRY.on)return false;if(typeof ANOM!=='undefined'&&ANOM.on)return false;if(SL1120.aim)return false;return true;}
function rodBuild1120(){if(ROD1120.rod)return;const g=new T.Group(),wd=MWD();
  const pole=new T.Mesh(new T.CylinderGeometry(0.008,0.02,1.15,7),wd);pole.position.y=0.5;g.add(pole);
  const grip=new T.Mesh(new T.CylinderGeometry(0.024,0.024,0.18,8),new T.MeshLambertMaterial({color:0x2a2a2a}));grip.position.y=0.02;g.add(grip);
  const reel=new T.Mesh(new T.CylinderGeometry(0.035,0.035,0.03,10),new T.MeshLambertMaterial({color:0xc0c4c8}));reel.rotation.z=Math.PI/2;reel.position.set(0.035,0.1,0);g.add(reel);
  const tip=new T.Object3D();tip.position.y=1.08;g.add(tip);g.userData.tip=tip;
  g.position.set(0.3,-0.34,-0.55);g.rotation.set(-1.05,0,-0.32);g.visible=false;camera.add(g);ROD1120.rod=g;
  const b=new T.Group(),top=new T.Mesh(new T.SphereGeometry(0.085,10,6,0,6.283,0,Math.PI/2),new T.MeshLambertMaterial({color:0xff3a2a})),bot=new T.Mesh(new T.SphereGeometry(0.085,10,6,0,6.283,Math.PI/2,Math.PI/2),new T.MeshLambertMaterial({color:0xffffff}));
  const st=new T.Mesh(new T.CylinderGeometry(0.008,0.008,0.12,5),new T.MeshLambertMaterial({color:0xffd23a}));st.position.y=0.12;st.scale.set(1.4,1.4,1.4);b.add(top,bot,st);b.visible=false;scene.add(b);ROD1120.bob=b;
  const lg=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));const ln=new T.Line(lg,new T.LineBasicMaterial({color:0xf4f4f4,transparent:true,opacity:0.75}));ln.frustumCulled=false;ln.visible=false;scene.add(ln);ROD1120.line=ln;}
function rodShow1120(on){rodBuild1120();ROD1120.rod.visible=on;ROD1120.bob.visible=on;ROD1120.line.visible=on;try{netRoot.visible=!on&&!cine;gun.visible=!on;}catch(e){}}
function rodPick1120(){const pool=fishPool1120().filter(s=>timeOk(s)||s.night);if(!pool.length)return null;
  const w=s=>tierOf(s).w*((s.tier||1)>1?luck():1)*(s.rod?1.6:1)*((s.night||s.time==='night')&&isNight?1.8:1)*(s.bot?0.7:1);
  const tot=pool.reduce((a,s)=>a+w(s),0);let r=Math.random()*tot;for(const s of pool){r-=w(s);if(r<0)return s;}return pool[0];}
function rodCast1120(){const A=ROD1120.aim;if(!A)return;rodShow1120(true);Object.assign(ROD1120,{on:true,st:'cast',t:0,from:{x:player.x,z:player.z},sp:null});
  ROD1120.rod.userData.tip.getWorldPosition(ROD1120.a);ROD1120.pos.set(A.x,WATER_Y,A.z);
  let wait=R(2.6,6.4);const nearS=FS1120.list.some(s=>Math.hypot(s.x-A.x,s.z-A.z)<7);if(nearS)wait*=0.65;
  ROD1120.bt=wait;ROD1120.nibs=[];const nn=Math.random()<0.35?0:Math.random()<0.6?1:2;for(let i=0;i<nn;i++)ROD1120.nibs.push(R(0.8,wait-0.5));ROD1120.nibs.sort((a,b)=>a-b);
  V1120.stat.cast++;sfx('swing');noise(0.3,1600,0.1,'bandpass',500);vib(10);
  tip('rod1120','🎣 찌가 톡톡 움직이면 기다리고, 쑥 들어가면 바로 \'당겨!\'를 눌러요');}
function rodEnd1120(msg,snd){if(!ROD1120.on)return;ROD1120.on=false;ROD1120.st='';ROD1120.cool=0.6;rodShow1120(false);if(msg)toast(msg,2.4);if(snd)sfx(snd);}
function rodHook1120(){const sp=ROD1120.sp;const p=ROD1120.pos.clone();rodEnd1120(null);if(!sp)return;
  const c=makeCreature(sp,{p:new T.Vector3(p.x,WATER_Y-0.22,p.z),n:new T.Vector3(0,1,0)});c.rod1120=1;c.cool=0;
  splash(p,1.4);sfx('splash');vib([25,40,25]);V1120.stat.got++;
  try{save.trk=save.trk||{};const o=save.trk.rod1120||(save.trk.rod1120={n:0,b:0});o.n=(+o.n||0)+1;persist();}catch(e){}
  if(UXS.mg===false){if(Math.random()<clamp(sp.catch+0.25,0.4,0.92))gotIt(c,'scoop');else{toast('앗! 바늘이 빠졌어요… 다시 던져 봐요',2.4);sfx('miss');c.flee=1.4;newSwim(c);}return;}
  toast(`🎣 걸렸다! ${save.dex[sp.id]?sp.name:'무언가 큰 게'}… 릴을 감아요!`,2.2);startMG(c,'scoop');}
function rodPress1120(){if(ROD1120.cool>0)return;
  if(!ROD1120.on){if(rodCan1120()&&ROD1120.aim)rodCast1120();return;}
  const st=ROD1120.st;
  if(st==='cast')return;
  if(st==='bite'){rodHook1120();return;}
  if(st==='nib'){V1120.stat.early++;rodEnd1120('앗, 너무 빨리 당겼어요! 찌가 쑥 들어갈 때 당겨요','miss');return;}
  rodEnd1120('낚싯대를 거뒀어요','tap');}
function rodTick1120(dt){ROD1120.cool=Math.max(0,ROD1120.cool-dt);if(!ROD1120.on)return;
  if(!rodCan1120()&&!paused()){rodEnd1120(null);return;}if(paused())return;
  if(Math.hypot(player.x-ROD1120.from.x,player.z-ROD1120.from.z)>1.6){rodEnd1120('움직여서 낚싯대를 거뒀어요','tap');return;}
  const R1=ROD1120,b=R1.bob,tipW=_v.set(0,0,0);R1.rod.userData.tip.getWorldPosition(tipW);R1.t+=dt;
  let bx=R1.pos.x,bz=R1.pos.z,by=WATER_Y+0.01+Math.sin(now*2.2)*0.012;
  if(R1.st==='cast'){const k=Math.min(1,R1.t/0.6);bx=lerp(R1.a.x,R1.pos.x,k);bz=lerp(R1.a.z,R1.pos.z,k);by=lerp(R1.a.y,WATER_Y,k)+Math.sin(k*Math.PI)*1.6;
    if(k>=1){R1.st='wait';R1.t=0;splash(R1.pos,0.6);sfx('splash');fsScare1120(R1.pos.x,R1.pos.z,2.5);}}
  else if(R1.st==='wait'||R1.st==='nib'){
    if(R1.st==='nib'){by-=0.035*Math.abs(Math.sin(R1.t*18));if(R1.t-R1.n0>0.38)R1.st='wait';}
    else if(R1.nibs.length&&R1.t>=R1.nibs[0]){R1.nibs.shift();R1.st='nib';R1.n0=R1.t;sfx('tap');vib(6);splash(R1.pos,0.3);}
    if(R1.st==='wait'&&R1.t>=R1.bt){R1.sp=rodPick1120();if(!R1.sp){rodEnd1120('여기는 물고기가 없나 봐요. 다른 곳에 던져 봐요');return;}
      R1.st='bite';R1.t0=R1.t;R1.win=(R1.sp.tier||1)>=4?0.85:(R1.sp.tier||1)>=3?0.95:1.05;V1120.stat.bite++;splash(R1.pos,1.1);sfx('splash');vib([30,30,30]);}}
  else if(R1.st==='bite'){by=WATER_Y-0.05+Math.sin(R1.t*30)*0.03;R1.sp2=(R1.sp2||0)-dt;if(R1.sp2<0){R1.sp2=0.25;splash(R1.pos,0.7);}if(R1.t-R1.t0>R1.win){V1120.stat.late++;rodEnd1120('미끼만 쏙 먹고 갔어요! 찌가 쑥 들어가면 바로 당겨요','miss');return;}}
  b.position.set(bx,by,bz);
  const pa=R1.line.geometry.attributes.position,mx=(tipW.x+bx)/2,mz=(tipW.z+bz)/2,my=Math.min(tipW.y,by)+(R1.st==='bite'?0.05:-0.25);
  pa.setXYZ(0,tipW.x,tipW.y,tipW.z);pa.setXYZ(1,mx,my,mz);pa.setXYZ(2,bx,by+0.05,bz);pa.needsUpdate=true;
  R1.rod.position.x=0.1+0.2*clamp((camera.aspect-0.5)/1.3,0,1);R1.rod.rotation.x=-1.05+(R1.st==='bite'?Math.sin(now*40)*0.06+0.12:R1.st==='nib'?0.04:0);}
function rodCtx1120(){const act=$('#act'),lb=$('#tlabel'),cr=$('#cross');ROD1120.aim=null;
  if(ROD1120.on){ctxMode='rod';netScoop.visible=false;netFly.visible=false;const st=ROD1120.st;act.className='hud rod1120'+(st==='bite'?' hot bite1120':'');
    act.innerHTML=st==='bite'?'당겨!':st==='cast'?'휙~':'거두기';
    lb.innerHTML=st==='bite'?'🎣 쑥! 지금 당겨요!':st==='nib'?'🎣 톡톡… 아직 기다려요':'🎣 찌를 잘 봐요<small>쑥 들어가면 당겨요</small>';cr.className=st==='bite'?'hud on':'hud';return;}
  if(ctxMode!=='swing'||focus||!rodCan1120())return;
  camera.getWorldDirection(camDir);if(camDir.y>-0.03)return;const t=(WATER_Y-camera.position.y)/camDir.y;if(!(t>0))return;
  const x=camera.position.x+camDir.x*t,z=camera.position.z+camDir.z*t,d=Math.hypot(x-player.x,z-player.z);if(d<3||d>17||!isDeep(x,z))return;
  ROD1120.aim={x,z};ctxMode='rod';act.className='hud rod1120';act.innerHTML='낚싯대<br>던지기';
  if(!lb.innerHTML){lb.innerHTML='🎣 낚시하기 좋은 곳<small>버튼을 눌러 찌를 던져요</small>';}
  tip('rod1120a','🎣 물가에서 깊은 물을 바라보면 낚싯대를 던질 수 있어요!');}

/* ---- 5) 새는 새총으로 ---- */
const SL1120={aim:false,id:null,t0:0,fov:72,fix:0,y0:0,p0:0};
function slGive1120(){try{const g=save.home&&save.home.gad;if(!g)return;let ch=0;
    if(!g.own.sling){g.own.sling=1;g.lv.sling=g.lv.sling||1;ch=1;V1120.gave=1;}
    /* 장착 칸(eq)이 비어 있으면 저장은 그대로 두고 새총을 쓰는 것으로 봐요(기록 그대로) */
    for(const k of['bird15','skyaim'])if(!save.tips[k]){save.tips[k]=1;ch=1;}
    if(ch){persist();try{updBag111();}catch(e){}}
    if(V1120.gave===1&&started){V1120.gave=2;setTimeout(()=>toast('🪨 새총을 받았어요! 새는 새총으로 맞혀서 어질어질할 때 잡아요. 도구 버튼을 꾹 누르면 확대해서 조준해요',4.2),1800);}}catch(e){err1120(e);}}
const birdOK1120=c=>c&&c.sp&&c.sp.mode==='bird'&&!c.tut&&c.stun>0;
{const _cc=catchChance;catchChance=function(c){if(c&&c.sp&&c.sp.mode==='bird'&&!c.tut&&!(c.stun>0))return 0;return _cc(c);};}
{const _sw=swingHit;swingHit=function(){try{camera.getWorldDirection(camDir);const c=findTarget(3.3,0.7);
    if(c&&c.sp.mode==='bird'&&!c.tut&&!(c.stun>0)){sfx('miss');V1120.stat.birdNo++;toast('🪨 새는 새총으로 먼저 맞혀요! 어질어질할 때 잡아요',2.4);try{b15Flush(c,true);}catch(e){}return;}}catch(e){err1120(e);}
  return _sw.apply(this,arguments);};}
{const _nc=netCatch;netCatch=function(c,net){if(c&&c.sp&&c.sp.mode==='bird'&&!c.tut&&!(c.stun>0)){if(net){try{scene.remove(net.g);}catch(e){}net.state='done';}
    V1120.stat.birdNo++;sfx('miss');toast('🐦 새는 그물로 안 잡혀요. 새총으로 맞혀요!',2.4);try{b15Flush(c,true);}catch(e){}return;}return _nc.apply(this,arguments);};}
{const _ua=updAim;updAim=function(dt){_ua(dt);if(b15Lock){b15Lock=null;b15Ret.visible=false;arcLine.visible=false;$('#netLbl').textContent='그물';tip('bird1120n','🐦 새는 그물로 안 잡혀요. 도구 버튼(새총)을 꾹 눌러 확대해서 맞혀요!');}};}
{const _to=toolOf;toolOf=function(sp){if(sp&&sp.mode==='bird')return {i:'🪨',t:'새총'};return _to(sp);};}
/* 새총 확대 조준: 도구 버튼을 꾹 누르면 확대, 손을 떼면 발사 */
const slEq1120=()=>{const g=save.home&&save.home.gad;return g?(g.eq||(g.own.sling?'sling':'')):'';};
{const _ub=updBag111;updBag111=function(){_ub.apply(this,arguments);try{const g=save.home.gad;if(!g.eq&&g.own.sling){const b=$('#bGad');b.classList.add('on');$('#gadI').textContent=GAD.sling.i;$('#gadL').textContent=GAD.sling.n;b.classList.toggle('cd',G111.cd>0);}}catch(e){err1120(e);}};}
function slCan1120(){const g=save.home&&save.home.gad;return g&&slEq1120()==='sling'&&g.own.sling&&!paused()&&!fainted&&!cine&&!MG.on&&!(typeof B134!=='undefined'&&B134.on)&&!SW.under;}
function slStart1120(id){SL1120.aim=true;SL1120.id=id;SL1120.t0=performance.now();V1120.stat.slAim++;document.body.classList.add('slAim1120');
  if(ROD1120.on)rodEnd1120(null);try{resetInput();}catch(e){}V135.sl.t=0.6;}
function slEnd1120(fire){if(!SL1120.aim)return;const held=performance.now()-SL1120.t0;SL1120.aim=false;SL1120.id=null;document.body.classList.remove('slAim1120');SL1120.fix=0.6;
  if(!fire)return;if(G111.cd>0){toast('🪨 돌을 다시 끼우는 중이에요',1.4);return;}V1120.stat.slFire++;fireSling();}
$('#bGad').addEventListener('pointerdown',e=>{try{if(!slCan1120())return;e.preventDefault();e.stopImmediatePropagation();$('#bGad').classList.remove('new');
    if(G111.cd>0){toast('🪨 돌을 다시 끼우는 중이에요',1.2);return;}slStart1120(e.pointerId);try{$('#bGad').setPointerCapture(e.pointerId);}catch(_){}}catch(er){err1120(er);}},true);
addEventListener('pointerup',e=>{if(SL1120.aim&&e.pointerId===SL1120.id)slEnd1120(true);},true);
addEventListener('pointercancel',e=>{if(SL1120.aim&&e.pointerId===SL1120.id)slEnd1120(false);},true);
/* 컴퓨터: G 키를 누르고 있으면 확대, 떼면 발사 */
addEventListener('keydown',e=>{if(e.code!=='KeyG'||e.repeat||SL1120.aim)return;if(!slCan1120())return;if(G111.cd>0)return;slStart1120('key');});
addEventListener('keyup',e=>{if(e.code==='KeyG'&&SL1120.aim&&SL1120.id==='key')slEnd1120(true);});
/* 확대 중에는 손가락으로 돌리는 양을 줄여요 */
touchEl.addEventListener('pointermove',e=>{SL1120.y0=player.yaw;SL1120.p0=player.pitch;},true);
touchEl.addEventListener('pointermove',e=>{if(!SL1120.aim||e.pointerId!==look.id)return;const k=Math.max(0.2,camera.fov/72);player.yaw=SL1120.y0+(player.yaw-SL1120.y0)*k;player.pitch=SL1120.p0+(player.pitch-SL1120.p0)*k;});
function slTick1120(dt){
  if(SL1120.aim){if(!slCan1120()){slEnd1120(false);return;}const z=30;SL1120.fov=lerp(camera.fov,z,Math.min(1,dt*9));if(Math.abs(SL1120.fov-z)<0.05)SL1120.fov=z;setFov(SL1120.fov);V135.sl.t=0.6;
    try{netRoot.visible=false;gun.visible=false;}catch(e){}if(V135.sl.m){const m=V135.sl.m;m.visible=true;m.position.set(0.0,-0.15,-0.6);m.scale.setScalar(0.42);m.rotation.set(0.15,0,0);const band=m.getObjectByName('band');if(band)band.position.z=0.08;}
    let best=null,bd=1e9;camera.getWorldDirection(camDir);for(const c of creatures){if(c.gone||!c.mesh.visible||c.sp.mode!=='bird')continue;_v.copy(c.pos);_v.y+=c.h*0.45;_v.sub(camera.position);const d=_v.length();if(d>46)continue;const dot=_v.dot(camDir)/d;if(dot<0.995)continue;if(d<bd){bd=d;best=c;}}
    const lb=$('#tlabel'),l=gadLv('sling'),range=14+l*4;$('#slT1120').textContent=best?(bd<=range+4?`🎯 ${nm(best.sp)} ${Math.round(bd)}m · 놓으면 발사!`:`${nm(best.sp)} ${Math.round(bd)}m · 너무 멀어요`):'놓으면 발사!';$('#slO1120').classList.toggle('on1120',!!best&&bd<=range+4);if(lb)lb.innerHTML='';return;}
  if(SL1120.fix>0){SL1120.fix-=dt;if(!cine&&!(typeof B134!=='undefined'&&B134.on)&&!(typeof RIDE!=='undefined'&&RIDE.on)){const f=lerp(camera.fov,72,Math.min(1,dt*10));setFov(SL1120.fix<=0?72:f);}
    if(V135.sl.m){V135.sl.m.position.set(0.3,-0.3,-0.6);V135.sl.m.scale.setScalar(1);V135.sl.m.rotation.set(0.1,0,0);const band=V135.sl.m.getObjectByName('band');if(band)band.position.z=0.02;}if(SL1120.fix<=0&&!cine&&!ROD1120.on){try{netRoot.visible=true;gun.visible=true;}catch(e){}}}}
/* 새 이름표: 새총 안내 */
function birdLabel1120(){const lb=$('#tlabel');if(!lb)return;const g=save.home&&save.home.gad,eq=g&&g.eq==='sling';
  const hint=c=>c.stun>0?'어질어질! 가까이 가서 잡기':(eq||slEq1120()==='sling')?'새총 버튼을 꾹! 확대해서 맞혀요':'가방에서 새총을 장착해요';
  if(focus&&focus.sp.mode==='bird'){lb.innerHTML=nm(focus.sp)+'<small>'+hint(focus)+'</small>';return;}
  if(focus||ctxMode==='plane'||ctxMode==='rod')return;camera.getWorldDirection(camDir);
  let best=null,bd=1e9;for(const c of creatures){if(c.sp.mode!=='bird'||c.gone||!c.mesh.visible)continue;_v.copy(c.pos).sub(camera.position);const d=_v.length();if(d>46)continue;if(_v.dot(camDir)/d<0.93)continue;if(d<bd){bd=d;best=c;}}
  if(!best)return;const near=findTarget(9,0.86);if(near&&near.sp.mode!=='bird')return;lb.innerHTML=nm(best.sp)+'<small>'+hint(best)+'</small>';
  if(bd<30)tip('bird1120','🪨 새는 새총으로 잡아요! 도구 버튼을 꾹 누르면 확대돼요. 새에 맞추고 손을 떼면 발사, 어질어질할 때 다가가서 잡기!');}

/* ---- 화면 ---- */
document.head.insertAdjacentHTML('beforeend',`<style>
#act.rod1120{background:#2f9e8f;box-shadow:0 7px 0 #1f6e63,0 10px 18px #0004}
body #act.rod1120{--hb:#2f9e8f;--hl:#1f6e63}
body #act.rod1120.bite1120{--hb:#ff6a3a;--hl:#c0401a}
#act.rod1120.bite1120{background:#ff6a3a;box-shadow:0 7px 0 #c0401a,0 0 22px #ff8a4a;animation:bite1120 .35s ease-in-out infinite alternate}
@keyframes bite1120{from{transform:scale(1)}to{transform:scale(1.08)}}
#slO1120{position:fixed;inset:0;z-index:4;pointer-events:none;display:none;background:radial-gradient(circle at 50% 50%,transparent 0 30vmin,rgba(10,20,14,.45) 31vmin)}
body.slAim1120 #slO1120{display:block}
#slO1120 .ring{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px #0005}
#slO1120 .ring::before,#slO1120 .ring::after{content:'';position:absolute;background:#fff;box-shadow:0 0 0 1px #0005}
#slO1120 .ring::before{left:50%;top:-12px;bottom:-12px;width:2px;margin-left:-1px}#slO1120 .ring::after{top:50%;left:-12px;right:-12px;height:2px;margin-top:-1px}
#slO1120.on1120 .ring{border-color:#ffb02a}
#slT1120{position:absolute;left:50%;top:calc(50% + 46px);transform:translateX(-50%);white-space:nowrap;font:15px/1.2 'Jua',sans-serif;color:#fff;background:#0007;padding:5px 12px;border-radius:14px}
body.slAim1120 #act,body.slAim1120 #shoot,body.slAim1120 #bRide,body.slAim1120 #bBag,body.slAim1120 #tlabel,body.slAim1120 #cross{visibility:hidden}
body.slAim1120 #bGad{background:#ffcf5a}
body.digAct1120 #bGad,body.wish1120 #bGad{display:none!important}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="slO1120"><div class="ring"></div><div id="slT1120">놓으면 발사!</div></div>');

/* ---- 연결 ---- */
{const _u=updContext;updContext=function(){_u.apply(this,arguments);try{if(!SL1120.aim){birdLabel1120();rodCtx1120();if(SW.under&&!SW.ctx){const s=fsSeeFront1120(2.8);if(s){const act=$('#act'),lb=$('#tlabel'),cr=$('#cross');act.className='hud scoop hot';act.innerHTML='뜰채로<br>잡기';lb.innerHTML=(save.dex[s.sp.id]?s.sp.name:'처음 보는 친구!')+' 떼<small>살금살금… 지금 떠 봐요</small>';cr.className='hud on';}}
      else if(ctxMode==='scoop'&&!SW.on){const lb=$('#tlabel');if(!swimmerNear(aimPt,1.4)){const s=fsSeeAt1120(aimPt,1.6+gearScoopR());if(s){lb.innerHTML=(save.dex[s.sp.id]?s.sp.name:'물고기')+' 떼!<small>살금살금 다가가 떠 봐요</small>';$('#act').classList.add('hot');$('#cross').className='hud on';}}}}}catch(e){err1120(e);}};}
{const _d=doAction;doAction=function(){try{if(SL1120.aim)return;if(ctxMode==='rod'||ROD1120.on){if(paused()||fainted||netAnim)return;rodPress1120();return;}
    if(ctxMode==='uw'&&!SW.ctx&&!netAnim){const c=fsFront1120(2.9);if(c)SW.ctx=c;}}catch(e){err1120(e);}return _d.apply(this,arguments);};}
{const _rr=renderer.render.bind(renderer);let t0=performance.now();renderer.render=function(s,c){if(s===scene&&c===camera){const t=performance.now(),dt=Math.min(0.1,(t-t0)/1000);t0=t;
    try{if(started&&V1120.gave<2)slGive1120();document.body.classList.toggle('digAct1120',typeof UND!=='undefined'&&!!(UND.act||UND.view));
      V1120.wt=(V1120.wt||0)-dt;if(V1120.wt<0){V1120.wt=0.25;const w=document.getElementById('wish1101');document.body.classList.toggle('wish1120',!!(w&&w.getClientRects().length&&getComputedStyle(w).visibility!=='hidden'&&getComputedStyle(w).display!=='none'));}}catch(e){err1120(e);}
    try{fsTick1120(dt);}catch(e){err1120(e);}try{rodTick1120(dt);}catch(e){err1120(e);try{rodEnd1120(null);}catch(_){}}try{slTick1120(dt);}catch(e){err1120(e);}}return _rr(s,c);};}

if(window.__dbg)Object.assign(window.__dbg,{V1120,FS1120,ROD1120,SL1120,HARD1120,NEWF1120,fishPool1120,schoolPool1120,fsFill1120,fsDetach1120,rodCast1120,rodPress1120,rodPick1120,rodCtx1120,slStart1120,slEnd1120,slGive1120,
  rodAim1120:(x,z)=>{ROD1120.aim={x,z};return true;},fsFlee1120,catchChance:c=>catchChance(c),netCatch:(c,n)=>netCatch(c,n),scoop:pt=>scoop(pt),MG});
