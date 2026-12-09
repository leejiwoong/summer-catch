/* ================= v1.7 지역별 탈것: 자전거 · 카누 · 모터보트 · 오프로드 지프 · 사파리 지프 · 스케이트보드 =================
   - 저장 v6(채우기만): save.veh={own:{id:{s:속도Lv,q:조용히Lv}},sel:{지역:id},dist:달린 거리m}. 예전 기록은 건드리지 않아요.
   - 탑승 중에도 채집채·뜰채·그물 발사기를 그대로 써요. 느리게 가면 동물이 덜 놀라요(살금살금과 같아요). */
const VEH={
  bike:{n:'자전거',i:'🚲',reg:'korea',land:1,v:7.2,acc:1.8,turn:2.4,eye:1.42,seat:[0,0.22],c:400,shake:0.5,col:0xa47a4a,d:'시골길을 쌩쌩! 걷기보다 1.6배 빨라요'},
  canoe:{n:'카누',i:'🛶',reg:'jungle',water:1,v:4.8,acc:1.1,turn:1.6,eye:0.95,seat:[0,0.55],c:450,d:'노를 저어 강과 연못을 건너요. 물고기를 바로 위에서 떠요'},
  motorboat:{n:'모터보트',i:'🚤',reg:'jungle',water:1,v:10.5,acc:1.2,turn:1.35,eye:1.22,seat:[0,0.75],c:1100,s:15,engine:1,d:'부릉! 아마존 강을 빠르게 가로질러요'},
  dunejeep:{n:'오프로드 지프',i:'🚙',reg:'desert',land:1,v:11,acc:1.3,turn:1.6,eye:1.95,seat:[-0.38,0.45],c:1300,s:20,engine:1,shake:0.9,col:0xd8c49a,d:'모래 언덕도 거뜬! 사막을 가로질러요'},
  safarijeep:{n:'사파리 지프',i:'🛻',reg:'savanna',land:1,v:10,acc:1.25,turn:1.55,eye:2.0,seat:[-0.38,0.45],c:1300,s:20,engine:1,shake:0.7,col:0xc9a46a,d:'높은 자리에서 초원 동물을 내려다봐요'},
  skate:{n:'스케이트보드',i:'🛹',reg:'outback',land:1,v:6.8,acc:1.5,turn:2.6,eye:1.45,seat:[0,0],c:450,shake:0.6,col:0xc2643a,d:'붉은 흙길을 미끄러지듯 달려요'}};
const VEH_IDS=Object.keys(VEH),VEH_UP={s:{n:'속도',i:'⚡',d:l=>`최고 속도 +${l*12}%`},q:{n:'조용히',i:'🤫',d:l=>`동물이 덜 놀라요 -${l*15}%`}};
const vehCost=(id,k,l)=>Math.round(VEH[id].c*0.35*(l+1)/10)*10;
const vehOf=r=>VEH_IDS.filter(id=>VEH[id].reg===r);
/* ---- 저장 v6 마이그레이션: 빈 칸만 채워요 ---- */
(function v17Mig(){let v=save.veh;if(!v||typeof v!=='object'||Array.isArray(v))v=save.veh={own:{},sel:{},dist:0};
  if(!v.own||typeof v.own!=='object'||Array.isArray(v.own))v.own={};if(!v.sel||typeof v.sel!=='object'||Array.isArray(v.sel))v.sel={};if(typeof v.dist!=='number')v.dist=0;
  for(const k of Object.keys(v.own)){if(!VEH[k]){continue;}const o=v.own[k];if(!o||typeof o!=='object')v.own[k]={s:0,q:0};else{if(typeof o.s!=='number')o.s=0;if(typeof o.q!=='number')o.q=0;}}
  if(!save.v||save.v<6)save.v=6;persist();})();
const vehOwn=id=>!!save.veh.own[id];
function vehPick(r){const ids=vehOf(r).filter(vehOwn);if(!ids.length)return null;const s=save.veh.sel[r];return ids.includes(s)?s:ids[ids.length-1];}
/* ---- 3D 모델 (앞쪽 = -Z) ---- */
const vm17={};const vmat=c=>vm17[c]||(vm17[c]=shared(new T.MeshLambertMaterial({color:c})));
function vbox(g,w,h,d,c,x,y,z,rx=0,ry=0,rz=0){const m=new T.Mesh(new T.BoxGeometry(w,h,d),vmat(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;g.add(m);return m;}
function vcyl(g,r1,r2,h,c,x,y,z,rx=0,ry=0,rz=0,seg=12){const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,seg),vmat(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;g.add(m);return m;}
function vwheel(g,r,w,x,y,z,c=0x2a2a2a,hub=0xbfc4c8){const t=new T.Mesh(new T.TorusGeometry(r,w,8,18),vmat(c));t.position.set(x,y,z);t.rotation.y=Math.PI/2;t.castShadow=true;g.add(t);
  const h=vcyl(g,r*0.35,r*0.35,w*1.6,hub,x,y,z,0,0,Math.PI/2,10);g.userData.wheels=(g.userData.wheels||[]);g.userData.wheels.push(t,h);return t;}
function vehModel(id){const g=new T.Group();g.userData.wheels=[];
  if(id==='bike'){const F=0x3fb6a8;vwheel(g,0.33,0.035,0,0.34,-0.52);vwheel(g,0.33,0.035,0,0.34,0.52);
    vcyl(g,0.025,0.025,0.95,F,0,0.62,0,Math.PI/2.6,0,0);vcyl(g,0.025,0.025,0.62,F,0,0.6,0.25,-0.5,0,0);vcyl(g,0.025,0.025,0.6,F,0,0.68,-0.42,0.35,0,0);
    vcyl(g,0.02,0.02,0.62,0x333333,0,1.0,-0.5,0,0,Math.PI/2);vcyl(g,0.032,0.032,0.12,0xe07a4a,0.3,1.0,-0.5,0,0,Math.PI/2);vcyl(g,0.032,0.032,0.12,0xe07a4a,-0.3,1.0,-0.5,0,0,Math.PI/2);
    vbox(g,0.18,0.05,0.26,0x5a3a22,0,0.92,0.2);vbox(g,0.26,0.12,0.2,0xc79a5a,0,0.72,-0.74);vcyl(g,0.03,0.03,0.04,0xffd84a,0.12,1.02,-0.52,Math.PI/2,0,0);}
  else if(id==='skate'){const d=vbox(g,0.24,0.035,0.86,0xc2643a,0,0.11,0);vbox(g,0.2,0.012,0.8,0x2b2b2b,0,0.13,0);
    for(const z of[-0.3,0.3])for(const x of[-0.09,0.09]){vcyl(g,0.04,0.04,0.035,0xf2e6c8,x,0.045,z,0,0,Math.PI/2,10);}vbox(g,0.2,0.03,0.05,0x9aa0a6,0,0.075,-0.3);vbox(g,0.2,0.03,0.05,0x9aa0a6,0,0.075,0.3);}
  else if(id==='canoe'||id==='motorboat'){const L=id==='canoe'?3.3:3.8,Wd=id==='canoe'?0.78:1.45,col=id==='canoe'?0xb5733d:0xf4f4f0;
    const hull=new T.Mesh(new T.SphereGeometry(1,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2),shared(new T.MeshLambertMaterial({color:col,side:T.DoubleSide})));hull.scale.set(Wd/2,id==='canoe'?0.42:0.6,L/2);hull.position.y=id==='canoe'?0.32:0.48;hull.castShadow=true;g.add(hull);
    const rim=new T.Mesh(new T.TorusGeometry(1,0.035,6,28),vmat(id==='canoe'?0x7a4a22:0xd24a3a));rim.scale.set(Wd/2,L/2,1);rim.rotation.x=Math.PI/2;rim.position.y=hull.position.y;g.add(rim);
    vbox(g,id==='canoe'?0.5:1.1,0.03,id==='canoe'?2.4:2.8,id==='canoe'?0x9a6234:0xdcd6c4,0,id==='canoe'?0.08:0.22,0);
    if(id==='canoe'){vbox(g,0.62,0.04,0.2,0x7a4a22,0,0.22,0.55);vbox(g,0.62,0.04,0.2,0x7a4a22,0,0.22,-0.7);const pad=new T.Group();vcyl(pad,0.022,0.022,1.3,0x8a5a2a,0,0,0);vbox(pad,0.15,0.38,0.03,0xc98a4a,0,-0.75,0);pad.position.set(0.5,0.62,-0.2);pad.rotation.set(0,0,0.5);g.add(pad);g.userData.paddle=pad;}
    else{vbox(g,1.2,0.06,1.6,0xe9e2d0,0,0.5,0.6);vbox(g,1.15,0.38,0.05,0xaee4ff,0,0.82,-0.3,-0.35,0,0).material=shared(new T.MeshLambertMaterial({color:0xaee4ff,transparent:true,opacity:0.45}));
      vbox(g,1.35,0.05,0.05,0x3a3a3a,0,1.0,-0.38);vbox(g,0.45,0.35,0.4,0x3a3a3a,0,0.62,1.75);vcyl(g,0.05,0.05,0.5,0x2a2a2a,0,0.3,1.95);vbox(g,0.5,0.1,0.5,0x2e7fd0,0,0.58,0.75);{const sw=new T.Mesh(new T.TorusGeometry(0.11,0.018,6,16),vmat(0x222222));sw.position.set(-0.3,0.8,-0.12);sw.rotation.x=-1.1;g.add(sw);}}}
  else{const safari=id==='safarijeep',B=safari?0xc9a46a:0xe8742a,D=0x3a3a3a;
    vbox(g,1.75,0.55,3.6,B,0,0.95,0);vbox(g,1.65,0.12,1.2,B,0,1.27,-1.15);vbox(g,1.6,0.06,0.04,D,0,1.0,-1.82);vbox(g,1.6,0.22,0.12,D,0,1.33,-0.5);
    for(const [x,z] of[[-0.86,-1.15],[0.86,-1.15],[-0.86,1.15],[0.86,1.15]])vwheel(g,0.42,0.16,x,0.45,z,0x222222,0x8a8f94);
    vbox(g,1.6,0.04,0.05,D,0,2.05,-0.55);vbox(g,0.05,0.85,0.05,D,-0.78,1.62,-0.55);vbox(g,0.05,0.85,0.05,D,0.78,1.62,-0.55);
    for(const x of[-0.38,0.38]){vbox(g,0.62,0.14,0.55,0x6a4a2a,x,1.3,0.55);vbox(g,0.62,0.6,0.12,0x6a4a2a,x,1.62,0.9);}
    const sw=new T.Mesh(new T.TorusGeometry(0.16,0.022,6,18),vmat(0x222222));sw.position.set(-0.38,1.42,-0.36);sw.rotation.x=-1.05;g.add(sw);g.userData.wheel=sw;vcyl(g,0.022,0.022,0.3,0x222222,-0.38,1.36,-0.45,-1.05,0,0);
    vcyl(g,0.4,0.4,0.2,0x222222,0,1.25,1.88,Math.PI/2,0,0,16);
    const hl=shared(new T.MeshBasicMaterial({color:0xfff2c0}));for(const x of[-0.6,0.6]){const m=new T.Mesh(new T.CircleGeometry(0.1,12),hl);m.position.set(x,1.05,-1.83);m.rotation.y=Math.PI;g.add(m);}
    if(safari){vbox(g,1.7,0.04,1.9,0xe8dcb0,0,2.5,0.75);for(const [x,z] of[[-0.8,-0.2],[0.8,-0.2],[-0.8,1.65],[0.8,1.65]])vbox(g,0.05,1.25,0.05,D,x,1.88,z);vbox(g,0.55,0.25,0.4,0x8a6a3a,0.4,2.65,1.2);}
    else{vbox(g,0.05,0.8,0.05,D,-0.78,1.55,0.9);vbox(g,0.05,0.8,0.05,D,0.78,1.55,0.9);vbox(g,1.6,0.05,0.05,D,0,1.95,0.9);vbox(g,0.3,0.3,0.3,0x2e8b57,0.55,1.4,1.5);}}
  g.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});return g;}
/* ---- 탑승 상태 ---- */
const RIDE={on:false,id:null,v:0,h:0,mesh:null,park:null,tw:0,twDir:0,eye:EYE,fov:72,px:0,pz:0,fxT:0,snd:null,warnT:0,dAcc:0,bob:0};
const dustTex17=glowTex;const DUSTN=36,dust17=[];
function dustCol(){return REG.terrain==='desert'?0xe7cf9a:REG.terrain==='outback'?0xd58a5a:REG.terrain==='savanna'?0xd9c08a:0xc9b08a;}
function dustEmit(x,y,z,s){let p=dust17.find(d=>!d.on);if(!p){if(dust17.length>=DUSTN)return;const m=new T.Sprite(new T.SpriteMaterial({map:dustTex17,transparent:true,depthWrite:false,opacity:0}));scene.add(m);p={m,on:false};dust17.push(p);}
  p.on=true;p.t=0;p.life=0.9+Math.random()*0.5;p.s=s;p.m.position.set(x,y,z);p.m.material.color.setHex(dustCol());p.vx=(Math.random()-0.5)*0.6;p.vz=(Math.random()-0.5)*0.6;p.m.visible=true;}
function dustUpd(dt){for(const p of dust17){if(!p.on)continue;p.t+=dt;const k=p.t/p.life;if(k>=1){p.on=false;p.m.visible=false;continue;}
  p.m.position.x+=p.vx*dt;p.m.position.z+=p.vz*dt;p.m.position.y+=dt*0.35;const sc=p.s*(0.6+k*1.6);p.m.scale.set(sc,sc,1);p.m.material.opacity=(1-k)*0.55*(1-nf*0.6);}}
/* 속도선(화면 가장자리 바람결) */
{const st=document.createElement('style');st.textContent=`#spd17{position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity .2s;
  background:repeating-conic-gradient(from 0deg at 50% 46%,#fff0 0deg 5deg,#ffffff55 5deg 5.5deg);-webkit-mask:radial-gradient(ellipse at 50% 46%,#0000 42%,#000 88%);mask:radial-gradient(ellipse at 50% 46%,#0000 42%,#000 88%)}
  #bRide{right:calc(22px + var(--safe-area-inset-right,env(safe-area-inset-right)));bottom:calc(212px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));width:60px;height:60px;border-radius:50%;background:#fff6e6;box-shadow:0 4px 0 #d9b98a,0 6px 12px #0003;pointer-events:auto;display:grid;place-items:center;border:0;font:13px/1 'Jua',sans-serif;color:#7a4f1a;padding:0}
  #bRide b{font-size:25px;line-height:1;display:block;margin-top:2px}#bRide.on{background:#ffcf5a;box-shadow:0 4px 0 #c99a2a,0 6px 12px #0003}#bRide.lock b{filter:grayscale(1);opacity:.55}
  #bRide span{display:block;margin-top:1px}@media (max-height:440px){#bRide{bottom:calc(206px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));width:54px;height:54px}#bRide b{font-size:22px}}
  .vreg{margin:10px 2px 4px;font:15px 'Jua',sans-serif;color:#2c5a2e}.vst{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.vst button{font-size:13px!important;padding:6px 10px!important}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='spd17';document.body.appendChild(d);
  const b=document.createElement('button');b.id='bRide';b.className='hud';b.setAttribute('aria-label','탈것');b.innerHTML='<div><b>🚲</b><span>탈것</span></div>';document.body.appendChild(b);
  b.addEventListener('click',()=>{if(paused()&&!RIDE.on)return;rideToggle();});
  const tb=document.createElement('button');tb.dataset.t='veh';tb.textContent='탈것';$('#sTabs').appendChild(tb);}
function rideBtn(){const b=$('#bRide');if(!b||!REG)return;const ids=vehOf(REG.id),id=RIDE.on?RIDE.id:vehPick(REG.id)||ids[0];if(!id){b.style.display='none';return;}b.style.display='';
  const own=vehOwn(id);b.classList.toggle('on',RIDE.on);b.classList.toggle('lock',!own);b.querySelector('b').textContent=VEH[id].i;b.querySelector('span').textContent=RIDE.on?'내리기':own?'타기':'탈것';}
function vehStats(id){const o=save.veh.own[id]||{s:0,q:0},V=VEH[id];return {vmax:V.v*(1+0.12*o.s),quiet:1-0.15*o.q};}
const deepAt=(x,z,d)=>heightAt(x,z)<WATER_Y-d;
function nearWaterPt(x,z,maxR,depth){for(let r=0;r<=maxR;r+=0.75){const n=Math.max(1,Math.round(r*4));for(let i=0;i<n;i++){const a=i/n*6.283,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(Math.abs(px)<83&&Math.abs(pz)<83&&deepAt(px,pz,depth))return [px,pz];}}return null;}
function nearLandPt(x,z,maxR){for(let r=0.5;r<=maxR;r+=0.5){const n=Math.max(4,Math.round(r*5));for(let i=0;i<n;i++){const a=i/n*6.283,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(Math.abs(px)<83&&Math.abs(pz)<83&&heightAt(px,pz)>WATER_Y+0.05)return [px,pz];}}return null;}
const vmSet=()=>new Set(Object.values(vm17));
/* 탈것 몸체(앞·가운데·뒤 점)가 기둥·동물에 박히지 않게 밀어내요 */
function vehPush(cx,cz,m){const L=RIDE.id.includes('jeep')?1.25:RIDE.id==='motorboat'?1.2:RIDE.id==='canoe'?1.05:0;const sh=Math.sin(RIDE.h),ch=Math.cos(RIDE.h);let hit=false;
  for(const o of L?[0,L,-L]:[0]){const px=player.x-sh*o,pz=player.z-ch*o,dx=px-cx,dz=pz-cz,d=Math.hypot(dx,dz);if(d<m&&d>0.001){player.x+=dx/d*(m-d);player.z+=dz/d*(m-d);hit=true;}}return hit;}
function vehDrop(){if(RIDE.mesh){scene.remove(RIDE.mesh);const keep=vmSet();RIDE.mesh.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(!keep.has(o.material))o.material.dispose();}});RIDE.mesh=null;}RIDE.park=null;}
function rideToggle(){const r=REG.id;
  if(RIDE.on){const V=VEH[RIDE.id];let tx=player.x,tz=player.z;
    if(V.water){const p=nearLandPt(player.x,player.z,6);if(!p){toast('물가 가까이 가서 내려요',2.2);sfx('miss');return;}[tx,tz]=p;}
    else{const h=RIDE.h,ox=-Math.cos(h)*1.3,oz=Math.sin(h)*1.3;tx=player.x+ox;tz=player.z+oz;if(heightAt(tx,tz)<WATER_Y-0.1){tx=player.x;tz=player.z;}}
    RIDE.on=false;RIDE.park={x:player.x,z:player.z,h:RIDE.h,id:RIDE.id};RIDE.tw=1;RIDE.twDir=-1;RIDE.from=[player.x,player.z];RIDE.to=[tx,tz];
    player.x=tx;player.z=tz;RIDE.v=0;sfx('tap');vib(15);engineSet(0);rideBtn();persist();return;}
  const id=vehPick(r);if(!id){shopTab='veh';openShop();toast(`${VEH[vehOf(r)[0]].i} 이 지역 탈것은 장비점 '탈것'에서 살 수 있어요`,3);return;}
  if(cine||(typeof MG!=='undefined'&&MG.on))return;
  const V=VEH[id];let px=player.x,pz=player.z;
  if(V.water){const p=nearWaterPt(player.x,player.z,7,0.3);if(!p){toast(`${V.i} ${V.n}는 강이나 연못 가까이에서 탈 수 있어요`,2.6);sfx('miss');return;}[px,pz]=p;}
  else if(heightAt(px,pz)<WATER_Y-0.2){toast('물 밖으로 나와서 타요',2.2);return;}
  if(!RIDE.mesh||RIDE.mesh.userData.id!==id){vehDrop();RIDE.mesh=vehModel(id);RIDE.mesh.userData.id=id;scene.add(RIDE.mesh);RIDE.pop=0;}
  const near=RIDE.park&&RIDE.park.id===id&&Math.hypot(RIDE.park.x-px,RIDE.park.z-pz)<4;
  RIDE.h=near?RIDE.park.h:player.yaw;if(!near){RIDE.pop=0;for(let i=0;i<8;i++)dustEmit(px+R(-0.8,0.8),groundY(px,pz)+0.3,pz+R(-0.8,0.8),0.9);}
  RIDE.from=[player.x,player.z];RIDE.to=[px,pz];player.x=px;player.z=pz;RIDE.px=px;RIDE.pz=pz;
  RIDE.on=true;RIDE.id=id;RIDE.v=0;RIDE.tw=0;RIDE.twDir=1;RIDE.park=null;save.veh.sel[r]=id;sfx('ok');vib([20,30,20]);
  tip('ride','탈것은 조이스틱으로 방향과 속도를 정해요. 천천히 가면 동물이 덜 놀라요. 타고 있어도 채집채·그물을 쓸 수 있어요!');
  if(!save.veh.tut){save.veh.tut=1;}rideBtn();persist();achSoon();}
/* ---- 엔진·바람 소리 ---- */
function engineSet(k,id){if(!AC)return;try{if(!RIDE.snd&&k>0){const V=VEH[id];const g=AC.createGain();g.gain.value=0;g.connect(master);const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=V&&V.engine?520:1400;f.connect(g);
      let o=null;if(V&&V.engine){o=AC.createOscillator();o.type='sawtooth';o.frequency.value=45;o.connect(f);o.start();}
      const n=AC.createBufferSource();n.buffer=AC.noiseBuf;n.loop=true;const nf2=AC.createBiquadFilter();nf2.type='bandpass';nf2.frequency.value=V&&V.water?900:600;nf2.Q.value=0.7;const ng=AC.createGain();ng.gain.value=0.5;n.connect(nf2).connect(ng).connect(f);n.start();
      RIDE.snd={g,o,n,f};}
    const S=RIDE.snd;if(!S)return;const t=AC.currentTime;
    if(k<=0){S.g.gain.setTargetAtTime(0,t,0.15);const s=S;RIDE.snd=null;setTimeout(()=>{try{s.o&&s.o.stop();s.n.stop();s.g.disconnect();}catch(e){}},900);return;}
    S.g.gain.setTargetAtTime((S.o?0.05:0.035)*k+(S.o?0.025:0),t,0.12);if(S.o)S.o.frequency.setTargetAtTime(42+k*70,t,0.15);}catch(e){}}
/* ---- 매 프레임 ---- */
const _uc17=updCreature;updCreature=function(c,dt,t){if(RIDE.on){const s=player.speed;player.speed=RIDE.vs||0;try{return _uc17(c,dt,t);}finally{player.speed=s;}}return _uc17(c,dt,t);};
function vehPose(g,x,z,h,id,dt){const V=VEH[id];let y,px=0,rz=0;
  if(V.water){RIDE.bob+=dt;y=WATER_Y-0.07+Math.sin(RIDE.bob*1.7)*0.03;px=Math.sin(RIDE.bob*1.3)*0.03;rz=Math.sin(RIDE.bob*1.1)*0.04;}
  else{const fx=-Math.sin(h),fz=-Math.cos(h),L=V.land&&id.includes('jeep')?1.3:0.5,hf=groundY(x+fx*L,z+fz*L),hb=groundY(x-fx*L,z-fz*L),rx=Math.cos(h),rzz=-Math.sin(h),hr=groundY(x+rx*0.6,z+rzz*0.6),hl=groundY(x-rx*0.6,z-rzz*0.6);
    y=Math.max(groundY(x,z),WATER_Y-0.25);px=Math.atan2(hf-hb,2*L);rz=Math.atan2(hl-hr,1.2)*0.6;}
  g.position.set(x,y,z);g.rotation.set(px,h,rz,'YXZ');return y;}
function rideFrame(dt){dustUpd(dt);rideBtn();
  const P=paused(),spd=$('#spd17');
  if(!RIDE.on){if(RIDE.mesh&&RIDE.park){const k=RIDE.park;vehPose(RIDE.mesh,k.x,k.z,k.h,k.id,dt);if(!VEH[k.id].water){const r=k.id.includes('jeep')?1.6:0.55;const dx=player.x-k.x,dz=player.z-k.z,d=Math.hypot(dx,dz);if(d<r&&d>0.01){player.x=k.x+dx/d*r;player.z=k.z+dz/d*r;}}
      if(Math.hypot(player.x-k.x,player.z-k.z)>90)vehDrop();}
    if(RIDE.tw>0&&!P){RIDE.tw=Math.max(0,RIDE.tw-dt/0.35);const e=1-RIDE.tw,gy=groundY(player.x,player.z);camera.position.y=lerp(RIDE.eyeY||camera.position.y,gy+EYE,Math.min(1,e*1.2));}
    if(spd)spd.style.opacity=0;if(RIDE.fov!==72&&!P){RIDE.fov=lerp(RIDE.fov,72,Math.min(1,dt*5));if(Math.abs(RIDE.fov-72)<0.05)RIDE.fov=72;setFov(RIDE.fov);}return;}
  const V=VEH[RIDE.id],st=vehStats(RIDE.id),g=RIDE.mesh;
  if(P){engineSet(0.0001,RIDE.id);if(spd)spd.style.opacity=0;if(RIDE.cam)camera.position.copy(RIDE.cam);return;}
  /* 걷기 이동은 되돌리고 탈것으로 움직여요 */
  player.x=RIDE.px;player.z=RIDE.pz;player.kx=player.kz=0;$('#sneak').classList.remove('on');
  let mx=joy.x,mz=joy.y;if(keys.KeyW||keys.ArrowUp)mz-=1;if(keys.KeyS||keys.ArrowDown)mz+=1;if(keys.KeyA||keys.ArrowLeft)mx-=1;if(keys.KeyD||keys.ArrowRight)mx+=1;
  const mag=Math.min(1,Math.hypot(mx,mz));let tgt=0;
  if(mag>0.06&&!fainted){const l=Math.hypot(mx,mz),fx=mx/l,fz=mz/l,s=Math.sin(player.yaw),co=Math.cos(player.yaw),dx=fx*co+fz*s,dz=-fx*s+fz*co,want=Math.atan2(-dx,-dz);
    let dh=want-RIDE.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));const tr=V.turn*(0.55+0.45*Math.min(1,RIDE.v/3))*dt;RIDE.h+=clamp(dh,-tr,tr);
    tgt=st.vmax*mag*Math.max(0.15,Math.cos(Math.min(Math.abs(dh),1.6)));}
  RIDE.v+=(tgt-RIDE.v)*Math.min(1,dt*(tgt<RIDE.v?2.4:V.acc));if(RIDE.v<0.02)RIDE.v=0;
  const nx=player.x-Math.sin(RIDE.h)*RIDE.v*dt,nz=player.z-Math.cos(RIDE.h)*RIDE.v*dt;let ok=true;
  if(V.water){if(!deepAt(nx,nz,0.12)){ok=false;if(now-RIDE.warnT>3){RIDE.warnT=now;toast('얕은 물가예요. 내리려면 탈것 버튼을 눌러요',2.2);}}}
  else if(deepAt(nx,nz,0.4)){ok=false;if(now-RIDE.warnT>3){RIDE.warnT=now;toast('물이 깊어서 못 가요',1.8);}}
  if(ok){const ox=player.x,oz=player.z;player.x=nx;player.z=nz;if(!V.water){collide();if(RIDE.id.includes('jeep'))for(const t of W.trees){if(Math.abs(t.x-player.x)>4||Math.abs(t.z-player.z)>4)continue;if(vehPush(t.x,t.z,t.rb+0.95))RIDE.v*=0.5;}}else{player.x=clamp(player.x,-84,84);player.z=clamp(player.z,-84,84);}
    /* 큰 동물과 부딪히면 멈춰요(동물을 뚫고 지나가지 않게) */
    {const vr=RIDE.id.includes('jeep')?0.95:RIDE.id==='motorboat'?1.0:RIDE.id==='canoe'?0.6:0.45;for(const c of creatures){if(c.gone||c.dist>8||c.sp.mode==='fly'||c.sp.mode==='bird'&&c.st!=='ground'||c.sp.mode==='swim'||c.sp.mode==='stone'||c.sp.mode==='perch')continue;
      if(c.len<0.35||Math.abs(c.pos.y-groundY(player.x,player.z))>2.5)continue;if(vehPush(c.pos.x,c.pos.z,vr+Math.max(0.2,c.len*0.45))){RIDE.v*=0.2;if(now-RIDE.warnT>2.5){RIDE.warnT=now;toast(`${c.sp.name}${josa(c.sp.name,'이','가')} 앞을 막고 있어요`,1.6);}}}}
    const moved=Math.hypot(player.x-ox,player.z-oz);if(moved<RIDE.v*dt*0.5)RIDE.v*=0.6;RIDE.dAcc+=moved;save.veh.dist+=moved;}else RIDE.v*=0.3;
  if(RIDE.dAcc>40){RIDE.dAcc=0;persist();achSoon();}
  RIDE.px=player.x;RIDE.pz=player.z;
  const k=RIDE.v/st.vmax;RIDE.vs=RIDE.v*st.quiet*(V.engine?1:0.85);player.speed=RIDE.vs;
  /* 모델·카메라 */
  if(RIDE.pop<1){RIDE.pop=Math.min(1,(RIDE.pop||0)+dt*3);}const pk=RIDE.pop<1?1+Math.sin(RIDE.pop*Math.PI)*0.12:1;g.scale.setScalar(pk);
  const by=vehPose(g,player.x,player.z,RIDE.h,RIDE.id,dt);
  for(const w of g.userData.wheels||[])w.rotation.x-=RIDE.v*dt/0.38;if(g.userData.wheel)g.userData.wheel.rotation.z=clamp(-(joy.x+(keys.KeyD?1:0)-(keys.KeyA?1:0))*0.6,-0.6,0.6);
  if(g.userData.paddle){const pd=g.userData.paddle,ph=now*(1.5+k*3);const sd=Math.sin(ph*0.5)>0?1:-1;pd.position.x=sd*0.5;pd.rotation.z=sd*(0.55+0.18*Math.cos(ph));pd.rotation.x=Math.sin(ph)*0.55*Math.min(1,k*2+0.25);}
  const sx=V.seat[0],sz=V.seat[1],ch=Math.cos(RIDE.h),sh=Math.sin(RIDE.h);
  RIDE.tw=Math.min(1,RIDE.tw+dt/0.4);const e=RIDE.tw<1?1-Math.pow(1-RIDE.tw,3):1;
  const shk=(V.shake||0.2)*k*0.022;const camY=by+V.eye+(V.water?0:Math.sin(now*14)*shk*0.5);
  const cx=player.x+sx*ch+sz*sh,cz=player.z-sx*sh+sz*ch;const fr=RIDE.from||[cx,cz];
  camera.position.set(lerp(fr[0],cx,e)+(Math.random()-0.5)*shk,lerp(groundY(fr[0],fr[1])+EYE,camY,e),lerp(fr[1],cz,e)+(Math.random()-0.5)*shk);RIDE.eyeY=camY;(RIDE.cam||(RIDE.cam=new T.Vector3())).copy(camera.position);sky.position.copy(camera.position);stars.position.copy(camera.position);
  RIDE.fov=lerp(RIDE.fov,72+k*k*13,Math.min(1,dt*3));setFov(RIDE.fov);
  if(spd)spd.style.opacity=clamp((k-0.45)*1.4,0,0.75).toFixed(2);
  /* 먼지·물보라 */
  RIDE.fxT-=dt;if(RIDE.fxT<=0&&RIDE.v>1.8){RIDE.fxT=V.water?0.14:0.07;
    if(V.water){const bx=player.x-sh*1.2,bz=player.z-ch*1.2;splash({x:bx+ch*0.5*(Math.random()<0.5?1:-1),z:bz-sh*0.5},0.5+k*0.8);if(V.engine&&Math.random()<0.6)splash({x:player.x+sh*1.8,z:player.z+ch*1.8},0.7+k);}
    else if(heightAt(player.x,player.z)>WATER_Y){const bx=player.x+sh*(V.seat[1]+0.9),bz=player.z+ch*(V.seat[1]+0.9);dustEmit(bx+R(-0.5,0.5),groundY(bx,bz)+0.15,bz+R(-0.5,0.5),(id=>id.includes('jeep')?1.3:0.7)(RIDE.id)*(0.6+k));}
    else splash({x:player.x,z:player.z},0.6);}
  engineSet(Math.max(0.0001,k),RIDE.id);}
/* 메인 루프에서 카메라를 놓은 바로 뒤(동물·조준 계산 전)에 불러요 — inject17이 한 줄을 넣어요 */
function ride17(dt){try{rideFrame(dt);}catch(e){if(!RIDE.err){RIDE.err=1;console.warn('ride',e);}}}
const _br17=buildRegion;buildRegion=function(id,a){if(RIDE.on){RIDE.on=false;engineSet(0);}vehDrop();RIDE.tw=0;RIDE.fov=72;try{setFov(72);}catch(e){}_br17(id,a);rideBtn();};
/* 높은 자리(지프)에서도 걷기와 같은 거리로 닿게 채집채 거리를 보정해요 */
const _ft17=findTarget;findTarget=function(range,minDot,forShoot){if(RIDE.on&&!forShoot)range+=Math.max(0,VEH[RIDE.id].eye-EYE)*0.9;return _ft17(range,minDot,forShoot);};
/* ---- 장비점 '탈것' 탭 ---- */
const _rs17=renderShop;renderShop=function(){if(shopTab!=='veh')return _rs17();
  _rs17.call(null);/* 지갑·탭 표시를 위해 원래 화면을 그린 뒤 본문만 바꿔요 */
  document.querySelectorAll('#sTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t==='veh'));let h='<p class="sn">지역마다 어울리는 탈것이 있어요. 오른쪽 아래 탈것 버튼으로 타고 내려요. 타고 있어도 채집할 수 있어요!</p>';
  for(const rid of ['korea','jungle','desert','savanna','outback']){const R0=REGIONS[rid];h+=`<div class="vreg">${R0.name}${REG.id===rid?' · 지금 여기':''}</div>`;
    for(const id of vehOf(rid)){const V=VEH[id],o=save.veh.own[id],st=vehStats(id);
      h+=`<div class="gi${o?' eq':''}"><div class="ic">${V.i}</div><div class="tx">${V.n}<small>${V.d} · 최고 ${Math.round(st.vmax*3.6)}km/h${V.water?' · 물 위':''}</small>`;
      if(o){h+='<div class="vst">';for(const k of['s','q']){const l=o[k],U=VEH_UP[k],c=vehCost(id,k,l);h+=l>=3?`<button disabled>${U.i} ${U.n} Lv.3 최고</button>`:`<button data-vup="${id}:${k}" ${canPay(c)?'':'disabled'}>${U.i} ${U.n} Lv.${l}→${l+1} · ${price(c)}</button>`;}h+='</div>';}
      h+='</div>';
      h+=o?(REG.id===rid?`<button data-vride="${id}" class="eqb">${RIDE.on&&RIDE.id===id?'타는 중':'지금 타기'}</button>`:'<button disabled class="eqb">갖고 있음</button>'):`<button data-vbuy="${id}" ${canPay(V.c,V.s)?'':'disabled'}>${price(V.c,V.s)}</button>`;
      h+='</div>';}}
  $('#sBody').innerHTML=h;};
$('#sBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||shopTab!=='veh')return;const d=b.dataset;
  if(d.vbuy){const V=VEH[d.vbuy];if(save.veh.own[d.vbuy]||!canPay(V.c,V.s))return;pay(V.c,V.s);save.veh.own[d.vbuy]={s:0,q:0};save.veh.sel[V.reg]=d.vbuy;sfx('rare');vib([30,40,30]);toast(`${V.i} ${V.n}${josa(V.n,'을','를')} 샀어요! ${REGIONS[V.reg].name}에서 오른쪽 아래 탈것 버튼으로 타요`,3.4);achSoon();}
  else if(d.vup){const [id,k]=d.vup.split(':'),o=save.veh.own[id];if(!o||o[k]>=3)return;const c=vehCost(id,k,o[k]);if(!canPay(c))return;pay(c);o[k]++;sfx('rare');toast(`${VEH[id].i} ${VEH_UP[k].n} Lv.${o[k]}! ${VEH_UP[k].d(o[k])}`,2.6);achSoon();}
  else if(d.vride){if(RIDE.on&&RIDE.id===d.vride)return;save.veh.sel[REG.id]=d.vride;$('#shop').classList.remove('on');if(RIDE.on)rideToggle();setTimeout(()=>rideToggle(),60);return;}
  else return;persist();updCoins();renderShop();rideBtn();});
/* ---- 업적 ---- */
A13('veh1',3,'첫 탈것','탈것을 처음 사기',()=>Object.keys(save.veh.own).length,1,{c:100,s:3});
A13('vehall',3,'탈것 수집가','탈것 6종을 모두 모으기',()=>Object.keys(save.veh.own).filter(k=>VEH[k]).length,VEH_IDS.length,{c:900,s:20},'탈것 박사');
A13('vehtune',3,'튜닝 장인','탈것 하나를 속도 Lv.3까지 강화',()=>Math.max(0,...Object.values(save.veh.own).map(o=>o.s||0)),3,{c:300,s:8});
A13('ride1k',3,'씽씽 1km','탈것으로 1km 달리기',()=>Math.floor(save.veh.dist),1000,{c:250,s:6});
/* 뒤로 버튼: 탑승 중이면 먼저 내려요(창이 없을 때) */
const _ob17=onBack14;onBack14=function(){if(RIDE.on&&!paused()&&!document.querySelector('.ov.on')&&!(menuP&&menuP.classList.contains('open'))){rideToggle();return;}return _ob17();};
if(window.__dbg)Object.assign(window.__dbg,{RIDE,VEH,rideToggle,vehModel,vehStats,back:()=>onBack14(),get joy(){return joy;},get W(){return W;}});
