/* ================= v1.35 잘 보이는 친구들 (보이는 친구만 잡히기 · 다가가는 표시 · 손에 든 도구 · 신비한 친구 그림) =================
   - 문제: 화면 가운데 '처음 보는 친구!' 이름표가 떴는데 화면에서는 친구가 안 보였어요. 잡기를 누르면 그냥 잡혔어요.
     · 이름표(9m)와 잡기(3.3m)가 화면 밖(시야 가장자리 밖)이나 언덕 뒤에 있는 친구도 골랐어요.
     · 여치·메뚜기 같은 작은 곤충은 길이 14cm 납작한 그림이라 몇 걸음만 떨어져도 화면에서 몇 픽셀뿐이었어요.
   - 고친 것
     1) 화면 안에 실제로 보이는 친구만 이름표를 달고 잡혀요(화면 안 + 땅에 가리지 않음).
     2) 작은 곤충·개구리·물고기를 화면에서 크게 보여 줘요(작을수록 크게, 최대 2.2배). 잡는 거리·확률은 그대로예요.
     3) 바라보는 친구에게 동그라미 표시: 멀리(9m 안) 흰 동그라미와 ▼, 잡을 수 있는 거리면 노란 동그라미.
     4) 4~18m 안, 화면에 보이는 친구 위로 가끔 ✦ 반짝임 → 찾아서 다가가는 재미. 덤불·굴에 숨은 동물도 가끔 반짝이고 눈이 더 멀리서 보여요.
     5) 왼손 그물 발사기: 물총처럼 보이던 초록 관 → 나무 손잡이·넓은 입·그물 뭉치·밧줄 감개가 있는 발사기.
        장비(기본·투망·연사·끈끈이)마다 색이 달라요. 평소엔 내려 두고, 그물을 쏠 때만 들어 올려요.
     6) 신비한 친구 7종이 들판에서도 도감 그림(지웅 님 Figma 그림)과 같은 모습으로 나와요(예전엔 얼룩말 바탕 3D 모델).
     7) 사육장 '놓아주기'가 갤럭시 폴드 펼친 화면·태블릿에서 안 보이던 문제: 수조 그림 높이를 화면에 맞추고 목록 칸이 0으로 줄지 않게.
   - 저장: 바꾸지 않아요(v13 그대로).
*/
const V135={err:null,boost:0,tg:0,tw:0,seen:0,hot:0,gr:0,gun:null,myth:0};
const st135=()=>{try{return started;}catch(e){return false;}};
const err135=e=>{if(!V135.err){V135.err=String(e&&e.stack||e);console.warn('v135',e);}};

/* ---- 1) 화면 안에 보이는지 ---- */
const _pv135=new T.Vector3();
function onScr135(c,m){_pv135.copy(c.pos);_pv135.y+=(c.h||0.3)*0.45;_pv135.project(camera);
  return _pv135.z<1&&_pv135.z>-1&&Math.abs(_pv135.x)<m&&Math.abs(_pv135.y)<m;}
function los135(c){const a=camera.position,bx=c.pos.x,by=c.pos.y+(c.h||0.3)*0.5,bz=c.pos.z,d=Math.hypot(bx-a.x,bz-a.z);if(d<1.2)return true;
  const n=Math.min(12,Math.ceil(d/0.7));for(let i=1;i<n;i++){const t=i/n,x=a.x+(bx-a.x)*t,z=a.z+(bz-a.z)*t,y=a.y+(by-a.y)*t;if(heightAt(x,z)>y+0.08)return false;}return true;}
function vis135(c){return onScr135(c,0.97)&&los135(c);}
const _ft135=findTarget;findTarget=function(r,d,f){const hid=[];let c=null;camera.updateMatrixWorld();
  try{for(let i=0;i<6;i++){c=_ft135(r,d,f);if(!c||vis135(c))break;hid.push(c);c.mesh.visible=false;c=null;}}
  finally{for(const h of hid)h.mesh.visible=true;}return c;};

/* ---- 2) 작은 친구를 크게 보여 주기 (그림 크기만, 잡는 거리·확률은 그대로) ---- */
function vk135(sp,len){if(!sp||sp.mode==='beast'||sp.mode==='bird')return 1;const sw=sp.mode==='swim';return clamp((sw?0.24:0.33)/Math.max(0.05,len),1,sw?1.5:2.2);}
const _mc135=makeCreature;makeCreature=function(sp,spot){const n0=creatures.length;const r=_mc135(sp,spot);
  const c=r||(creatures.length>n0?creatures[creatures.length-1]:null);
  try{if(c&&c.sp===sp&&!c.gone){const k=vk135(sp,c.len);if(k>1.01){c.vk=k;c.mesh.scale.setScalar(c.len*k);c.h*=k;V135.boost++;}
    if(sp.myth&&c.art){V135.myth++;if(sp.mode!=='beast'&&c.art.u.uBW)c.art.u.uBW.value=0.001;}}}catch(e){err135(e);}
  return r;};

/* ---- 3) 바라보는 친구 동그라미 ---- */
document.head.insertAdjacentHTML('beforeend',`<style>
#tg135{position:fixed;left:0;top:0;width:0;height:0;z-index:2;pointer-events:none;display:none}
#tg135.on{display:block}
#tg135 .r{position:absolute;left:0;top:0;width:var(--s,60px);height:var(--s,60px);transform:translate(-50%,-50%);border-radius:50%;border:3px solid rgba(255,255,255,.92);box-shadow:0 0 0 2px rgba(0,0,0,.28),0 0 14px rgba(255,255,255,.55)}
#tg135.hot .r{border-color:#ffd84a;box-shadow:0 0 0 2px rgba(110,70,0,.4),0 0 18px rgba(255,216,74,.9);animation:tg135p .7s ease-in-out infinite alternate}
#tg135 .a{position:absolute;left:0;top:calc(var(--s,60px)*-0.5 - 6px);transform:translate(-50%,-100%);font:22px/1 'Jua',sans-serif;color:#fff;text-shadow:0 2px 3px #0009;animation:tg135b .6s ease-in-out infinite alternate}
#tg135.hot .a{color:#ffd84a}
@keyframes tg135p{from{transform:translate(-50%,-50%) scale(.9)}to{transform:translate(-50%,-50%) scale(1.06)}}
@keyframes tg135b{from{margin-top:0}to{margin-top:-7px}}
body.bino134 #tg135,body.ovOn118 #tg135{display:none!important}
/* 7) 사육장: 폴드 펼친 화면·태블릿에서 수조 그림이 목록 칸을 0으로 밀어내지 않게 */
#pets #pList{flex:1 1 0;min-height:120px}#pets .card{overflow-y:auto}
#pets .pr>button{min-height:48px;min-width:64px}
#pets #tv{width:min(100%,var(--tvw135,100%))!important;height:auto!important}
</style>`);
const TG135=document.createElement('div');TG135.id='tg135';TG135.innerHTML='<div class="r"></div><div class="a">▼</div>';document.body.appendChild(TG135);
V135.last=null;
function tg135Frame(){let c=null,hot=false;
  if(st135()&&!paused()&&!cine&&!fainted&&!(typeof SW!=='undefined'&&SW.under)&&!(typeof B134!=='undefined'&&B134.on)){
    if(ctxMode==='swing'&&focus&&!focus.gone&&focus.mesh.visible){c=focus;hot=true;}else if(ctxMode!=='plane'){c=findTarget(9,0.86);}}
  if(!c){if(TG135.className)TG135.className='';V135.last=null;return;}
  _pv135.copy(c.pos);_pv135.y+=(c.h||0.3)*0.5;const d=Math.max(0.3,camera.position.distanceTo(_pv135));_pv135.project(camera);
  const x=(_pv135.x+1)/2*innerWidth,y=(1-_pv135.y)/2*innerHeight,rr=Math.max(0.14,c.len*(c.vk||1)*0.6);
  const px=rr/(d*Math.tan(camera.fov*Math.PI/360))*innerHeight/2,s=clamp(px*2,44,170);
  TG135.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;TG135.style.setProperty('--s',s.toFixed(0)+'px');
  const cls='on'+(hot?' hot':'');if(TG135.className!==cls)TG135.className=cls;
  if(V135.last!==c){V135.last=c;V135.seen++;if(hot)V135.hot++;}
  if(!save.tips.tg135)tip('tg135','하얀 동그라미 안에 친구가 있어요! 살금살금 다가가 노란 동그라미가 되면 잡기를 눌러요');}

/* ---- 4) 반짝임 ✦ (멀리 있는 친구·숨은 동물이 있는 덤불) ---- */
const tw135Tex=canvasTex(64,64,(g,w)=>{g.clearRect(0,0,w,w);const m=w/2;
  const gr=g.createRadialGradient(m,m,0,m,m,m);gr.addColorStop(0,'rgba(255,255,240,1)');gr.addColorStop(0.18,'rgba(255,246,190,.9)');gr.addColorStop(0.45,'rgba(255,230,140,.25)');gr.addColorStop(1,'rgba(255,230,140,0)');
  g.fillStyle=gr;g.fillRect(0,0,w,w);g.fillStyle='rgba(255,255,235,.95)';g.beginPath();
  for(let i=0;i<8;i++){const a=i/8*6.283-1.5708,r=i%2?5:30;g.lineTo(m+Math.cos(a)*r,m+Math.sin(a)*r);}g.closePath();g.fill();});
const TW135=[];
for(let i=0;i<6;i++){const s=new T.Sprite(new T.SpriteMaterial({map:tw135Tex,color:0xfff4c0,transparent:true,depthWrite:false,fog:false,opacity:0}));s.visible=false;s.renderOrder=5;scene.add(s);TW135.push({s,o:null,ph:R(0,6)});}
let tw135T=0;
function tw135Pick(){const L=[],cp=camera.position;camera.updateMatrixWorld();
  for(const c of creatures){if(c.gone||c===V135.last)continue;const H=c.h127;
    if(H&&H.hid){if(!H.den)continue;const d=Math.hypot(H.den.position.x-cp.x,H.den.position.z-cp.z);if(d<5||d>22)continue;L.push({c,d,den:H.den});continue;}
    if(!c.mesh.visible||c.stun>0||c.sp.mode==='beast'&&!c.sp.myth)continue;const d=c.dist||Math.hypot(c.pos.x-cp.x,c.pos.z-cp.z);if(d<4||d>18)continue;
    if(!onScr135(c,0.95)||!los135(c))continue;L.push({c,d});}
  L.sort((a,b)=>a.d-b.d);
  for(let i=0;i<TW135.length;i++){const t=TW135[i],n=L[i]||null;if(!n){t.o=null;continue;}if(!t.o||t.o.c!==n.c){t.o=n;t.ph=R(0,6);}else t.o.d=n.d;}}
function tw135Frame(dt){if(!st135()||paused()||cine||(typeof SW!=='undefined'&&SW.under)){for(const t of TW135)t.s.visible=false;return;}
  tw135T-=dt;if(tw135T<0){tw135T=0.3;tw135Pick();}
  let n=0;for(const t of TW135){const o=t.o;if(!o||o.c.gone){t.s.visible=false;continue;}
    t.ph+=dt*(o.den?1.4:2.2);const ph=t.ph%(o.den?7:5.2),a=ph<0.9?Math.sin(ph/0.9*Math.PI):0;if(a<=0.01){t.s.visible=false;continue;}
    const d=o.d||10,sc=(0.1+d*0.035)*(0.55+0.65*a);
    if(o.den){const g=o.den,r=g.userData.r||1;t.s.position.set(g.position.x,g.position.y+r*1.05+0.15,g.position.z);}
    else{const c=o.c;t.s.position.set(c.pos.x,c.pos.y+(c.h||0.2)+0.12+Math.sin(t.ph*2)*0.03,c.pos.z);}
    t.s.scale.set(sc,sc,1);t.s.material.opacity=a*0.95;t.s.visible=true;n++;}
  V135.tw=n;}
/* 숨은 동물: 덤불이 바스락거릴 때 눈이 18m에서도 보여요(예전 12m) */
{const _h135=hid127Tick;hid127Tick=function(c,dt){const H=c.h127,w0=H?H.wig:0;_h135(c,dt);
  try{if(H&&H.hid&&H.wig>w0&&H.eyeT<=0){const d=Math.hypot(player.x-c.pos.x,player.z-c.pos.z);if(d<18)H.eyeT=1.3;}}catch(e){err135(e);}};}

/* ---- 5) 왼손 그물 발사기 (물총처럼 보이던 모습 → 진짜 그물 발사기) ---- */
const GUN135={basic:{b:0x8a5a32,m:0xe8d6a8,r:0xf4ecd6},cast:{b:0x2f6fb8,m:0xbfe0ff,r:0xffffff},rapid:{b:0xe0a020,m:0xfff0b0,r:0xfff8e0},sticky:{b:0xc04aa8,m:0xffc6ec,r:0xfff0fa}};
function gun135Build(id){const C=GUN135[id]||GUN135.basic,g=new T.Group();g.name='gun135';
  const L=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c},o||{}));
  /* 몸통: 짧고 굵은 통 + 앞쪽이 넓게 벌어진 입 */
  const body=new T.Mesh(new T.CylinderGeometry(0.048,0.052,0.2,14),L(C.b));body.rotation.x=Math.PI/2;body.position.z=0.0;g.add(body);
  const mouth=new T.Mesh(new T.CylinderGeometry(0.088,0.05,0.07,18,1,true),L(C.b,{side:T.DoubleSide}));mouth.rotation.x=-Math.PI/2;mouth.position.z=-0.135;g.add(mouth);
  const rim=new T.Mesh(new T.TorusGeometry(0.088,0.011,8,24),L(C.m));rim.position.z=-0.17;g.add(rim);
  /* 앞쪽 띠 두 줄 */
  for(const z of[0.06,-0.06]){const band=new T.Mesh(new T.TorusGeometry(0.051,0.006,6,18),L(C.m));band.position.z=z;g.add(band);}
  /* 나무 손잡이(아래로) + 손가락 걸이 */
  const grip=new T.Mesh(new T.BoxGeometry(0.038,0.12,0.05),L(0x7a4a26));grip.position.set(0,-0.085,0.05);grip.rotation.x=0.28;g.add(grip);
  const guard=new T.Mesh(new T.TorusGeometry(0.026,0.006,6,14,Math.PI),L(0x5a3a1a));guard.position.set(0,-0.05,0.0);guard.rotation.set(0,Math.PI/2,Math.PI);g.add(guard);
  /* 위쪽 밧줄 감개(그물 줄) */
  const spool=new T.Mesh(new T.CylinderGeometry(0.03,0.03,0.05,14),L(C.r));spool.rotation.z=Math.PI/2;spool.position.set(0,0.07,0.04);g.add(spool);
  for(const x of[-0.028,0.028]){const cap=new T.Mesh(new T.CylinderGeometry(0.038,0.038,0.008,14),L(0x5a3a1a));cap.rotation.z=Math.PI/2;cap.position.set(x,0.07,0.04);g.add(cap);}
  const leg=new T.Mesh(new T.BoxGeometry(0.012,0.03,0.012),L(0x5a3a1a));leg.position.set(0,0.045,0.04);g.add(leg);
  /* 입 안 그물 뭉치가 보이게 */
  const mesh=new T.Mesh(new T.SphereGeometry(0.062,14,10,0,Math.PI*2,0,Math.PI*0.6),new T.MeshBasicMaterial({color:C.r,map:netTex,transparent:true,opacity:0.95,side:T.DoubleSide,depthWrite:false}));
  mesh.rotation.x=-Math.PI/2;mesh.position.z=-0.12;mesh.name='net135';g.add(mesh);
  g.userData.id=id;return g;}
function gun135Sync(){const id=(save.gear&&save.gear.gun)||'basic';if(V135.gun&&V135.gun.userData.id===id)return;
  for(const o of gun.children)if(o.name!=='bundle'&&o!==gun.userData.tip&&o.name!=='gun135')o.visible=false;
  if(V135.gun){gun.remove(V135.gun);V135.gun.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});}
  V135.gun=gun135Build(id);gun.add(V135.gun);
  const bun=gun.userData.bun;if(bun){bun.position.set(0,0,-0.15);bun.scale.setScalar(1.15);}}
try{gun135Sync();}catch(e){err135(e);}
{const _np135=netPose;netPose=function(dt){_np135(dt);try{gun135Sync();
  const want=aimHold||gunKick>0.05||(typeof aimTarget!=='undefined'&&aimTarget)?1:0;V135.gr=want?Math.min(1,V135.gr+dt*7):Math.max(0,V135.gr-dt*2.2);
  const k=1-V135.gr;gun.position.y-=k*0.34;gun.position.x-=k*0.06;gun.rotation.x+=k*0.7;}catch(e){err135(e);}};}
/* 쌍안경을 내리면 v1.34가 gun.visible=true로 돌려요 → 위에서 다시 내려 둔 상태로 맞춰요 */

/* ---- 6) 신비한 친구 7종: 들판에서도 도감 그림 모습 ---- */
{const M=[['unicorn',512/502,0],['pegasus',512/489,0],['griffin',512/424,0],['haetae',512/453,0],['moonrabbit',333/512,0],['babydragon',512/334,1],['phoenix',512/346,1]];
  for(const[id,asp]of M){FIELD_ART[id]=+asp.toFixed(3);FA_SIDE.add(id);}}

/* ---- 7) 새총으로 새 잡기: 맞으면 어질어질 사뿐히 내려앉고, 그동안 다가가서 잡아요 ---- */
GAD.sling.d='나무 위 벌레·날아다니는 새를 맞혀 어질어질하게 해요. 그때 가까이 가서 잡아요';
V135.sl={hit:0,last:null,t:0,m:null};
/* 새는 작고 빨라서 조준을 조금 넉넉하게 도와줘요 (화면 안·가려지지 않은 새만) */
{const _fs135=fireSling;fireSling=function(){_fs135();try{V135.sl.t=0.6;const P=G111.pebbles[G111.pebbles.length-1];if(!P||P.c)return;
  const l=gadLv('sling'),range=14+l*4;camera.getWorldDirection(camDir);let best=null,bs=1e9;
  for(const c of creatures){if(c.gone||c.stun>0||!c.sp.b||!c.mesh.visible)continue;_v.copy(c.pos);_v.y+=c.h*0.45;_v.sub(camera.position);const d=_v.length();if(d>range+4||d<0.5)continue;
    const dot=_v.dot(camDir)/d,need=Math.cos(Math.max(0.07,Math.atan2(Math.max(0.5,c.len),d)*1.6));if(dot<need)continue;if(!vis135(c))continue;const s=d*(1.02-dot);if(s<bs){bs=s;best=c;}}
  if(best){P.c=best;P.b=best.pos.clone().setY(best.pos.y+best.h*0.45);P.d=Math.max(0.12,P.a.distanceTo(P.b)/34);}}catch(e){err135(e);}};}
{const _ph135=pebbleHit;pebbleHit=function(P){const c=P.c;
  if(!c||c.gone||!c.sp.b)return _ph135(P);
  try{cBurst('dust',P.b,6,0.3);}catch(e){}
  const l=gadLv('sling'),sec=(c.sp.b.big?7:6)+l*1.5;
  stunC(c,sec);c.sl135=1;c.vy=Math.min(c.vy||0,0);sfx('hitw');V135.sl.hit++;V135.sl.last=c.sp.id;
  const who=save.dex[c.sp.id]?c.sp.name+josa(c.sp.name,'이','가'):'처음 보는 새가';
  toast(`🪨 맞혔다! ${who} 어질어질 내려앉았어요. 얼른 다가가서 잡아요!`,2.8);
  tip('sling135','🪨 새총으로 새를 맞히면 잠깐 어질어질해요. 별이 빙글빙글 도는 동안 다가가서 잡기 버튼을 눌러요!');};}
/* 맞은 새는 툭 떨어지지 않고 나풀나풀 천천히 내려와요 */
{const _bs135=b15Stun;b15Stun=function(c,dt,time){if(c.sl135){if(c.vy<-1.8)c.vy=-1.8;const r=_bs135(c,dt,time);if(c.vy<-1.8)c.vy=-1.8;if(c.stun<=0)c.sl135=0;return r;}return _bs135(c,dt,time);};}
/* 새총을 장착하면 쏠 때 오른손에 Y자 새총이 보여요 */
function sl135Build(){const g=new T.Group(),wd=MWD(),rub=new T.MeshBasicMaterial({color:0xc0503a});
  const h=new T.Mesh(new T.CylinderGeometry(0.016,0.02,0.16,8),wd);h.position.y=-0.08;g.add(h);
  for(const s of[-1,1]){const a=new T.Mesh(new T.CylinderGeometry(0.012,0.015,0.12,8),wd);a.position.set(s*0.035,0.045,0);a.rotation.z=-s*0.5;g.add(a);}
  const band=new T.Mesh(new T.BoxGeometry(0.15,0.008,0.008),rub);band.position.set(0,0.1,0.02);band.name='band';g.add(band);
  g.position.set(0.3,-0.3,-0.6);g.rotation.x=0.1;g.name='sl135';camera.add(g);return g;}
function sl135Frame(dt){const on=save.home&&save.home.gad&&save.home.gad.eq==='sling'&&save.home.gad.own.sling&&!cine;
  V135.sl.t=Math.max(0,V135.sl.t-dt);if(!on||V135.sl.t<=0){if(V135.sl.m)V135.sl.m.visible=false;return;}
  if(!V135.sl.m)V135.sl.m=sl135Build();const m=V135.sl.m,k=V135.sl.t/0.6;m.visible=true;m.position.z=-0.6+Math.sin(k*Math.PI)*0.05;m.rotation.z=-0.1*k;}

/* ---- 사육장: 미리 보기 화면이 목록(놓아주기 버튼)을 밀어내지 않게, 남는 높이에 맞춰 줄여요 ---- */
function pets135Fit(){const pe=document.getElementById('pets');if(!pe||!pe.classList.contains('on'))return;const tv=document.getElementById('tv');if(!tv||tv.style.display==='none')return;
  const card=tv.parentElement,cs=getComputedStyle(card);let other=0;
  for(const e of card.children){if(e===tv||e.id==='pList')continue;const st=getComputedStyle(e);if(st.display==='none'||st.position==='absolute'||st.position==='fixed')continue;other+=e.offsetHeight+(parseFloat(st.marginTop)||0)+(parseFloat(st.marginBottom)||0);}
  const pl=document.getElementById('pList'),plm=pl?(parseFloat(getComputedStyle(pl).marginTop)||0):0;
  const inner=card.clientHeight-(parseFloat(cs.paddingTop)||0)-(parseFloat(cs.paddingBottom)||0),avail=inner-other-plm-150;
  const w=Math.max(200,Math.floor(avail*1.6)),v=w+'px';if(V135.tvw!==v){V135.tvw=v;pe.style.setProperty('--tvw135',v);}}
{const _ut135=updTank;updTank=function(dt){_ut135(dt);try{pets135Fit();}catch(e){err135(e);}};}

/* ---- 매 프레임 ---- */
{const _rr135=renderer.render.bind(renderer);let t135=performance.now();renderer.render=function(s,c){if(s===scene&&c===camera){const t=performance.now(),dt=Math.min(0.1,(t-t135)/1000);t135=t;
  try{tg135Frame();tw135Frame(dt);sl135Frame(dt);}catch(e){err135(e);TG135.className='';}}return _rr135(s,c);};}

/* ---- 점검 도구 (스모크 4부) ---- */
function audit135(){const out={boost:V135.boost,myth:V135.myth,err:V135.err,small:[],gun:null};
  for(const c of creatures){if(c.gone||c.sp.mode==='beast'||c.sp.mode==='bird')continue;const vis=c.len*(c.vk||1);if(vis<0.3&&!(c.sp.mode==='swim'&&vis>=0.22))out.small.push(c.sp.id+':'+vis.toFixed(2));}
  const g=V135.gun;out.gun=g?{id:g.userData.id,want:(save.gear&&save.gear.gun)||'basic',old:gun.children.filter(o=>o.visible&&o.name!=='gun135'&&o.name!=='bundle'&&o!==gun.userData.tip).length}:null;
  return out;}
if(window.__dbg)Object.assign(window.__dbg,{V135,vis135,onScr135,los135,audit135,tg135:()=>({cls:TG135.className,s:TG135.style.getPropertyValue('--s'),last:V135.last?V135.last.sp.id:null}),
  findTarget:(r,d,f)=>findTarget(r,d,f),focusNow:()=>focus,fireSling:()=>fireSling(),G111});
