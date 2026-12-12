/* ================= v1.27.0 탐험 업데이트: 숨는 동물 · 흔적 따라가기 · 새 잠자리채 ================= */
/* 1) 큰 동물은 덤불·굴·갈대숲·바위 틈에 숨어 있어요. 땅에 남은 발자국과 단서를 따라가 찾아요.
   2) 살금살금 다가가면 조용히 고개를 내밀고, 뛰어가면 놀라 뛰쳐나와요.
   3) 기본 채집채·뜰채를 새로 다듬었어요(대나무 손잡이·테두리 천·처지는 그물·흔들림). 장비마다 색이 달라요. */

/* ---- 숨는 동물 표 ---- den: bush 덤불 / burrow 굴 / reed 갈대숲 / rock 바위 틈, f: 발자국 모양, k: 단서 */
const HIDE127={
  boar:{den:'bush',f:'hoof',k:'dig'},gorani:{den:'bush',f:'hoof',k:'graze'},raccoondog:{den:'bush',f:'paw',k:'paw'},otter:{den:'reed',f:'paw',k:'fish'},bear:{den:'bush',f:'big',k:'claw'},
  jaguar:{den:'bush',f:'paw',k:'claw'},tapir:{den:'bush',f:'hoof',k:'graze'},capybara:{den:'reed',f:'paw',k:'graze'},
  fennec:{den:'burrow',f:'paw',k:'dig'},coyote:{den:'bush',f:'paw',k:'paw'},puma:{den:'rock',f:'paw',k:'claw'},bighorn:{den:'rock',f:'hoof',k:'graze'},
  lion:{den:'bush',f:'big',k:'claw'},warthog:{den:'burrow',f:'hoof',k:'dig'},
  wombat:{den:'burrow',f:'paw',k:'dig'},dingo:{den:'bush',f:'paw',k:'paw'}};
const DEN127_N={bush:'덤불',burrow:'굴',reed:'갈대숲',rock:'바위 틈'};
const CLUE127={dig:'흙을 파헤친 자국이 있어요. 코나 발로 먹이를 찾았나 봐요',graze:'풀 끝이 뜯겨 있어요. 풀을 먹는 동물이 지나갔나 봐요',paw:'부드러운 흙에 발자국이 또렷해요. 가까운 곳에 있을지도 몰라요',
  fish:'물가에 물고기 비늘이 반짝여요. 물고기를 먹는 동물이 다녀갔나 봐요',claw:'나무에 긁힌 발톱 자국이 있어요. 조심조심 다가가요'};
const BUSH127={korea:[0x4f7a3a,0x6a9a48,0x3d6630],jungle:[0x2f6a2a,0x3f8a34,0x245a22],desert:[0x8a8a4a,0x9a9456,0x76763c],savanna:[0xb8a050,0xc8b060,0x9a8a40],outback:[0x8a7a3a,0x9c8c48,0x76683a]};
const H127={err:null,on:0,trk:0};
const trk127Fill=o=>{if(!o||typeof o!=='object'||Array.isArray(o))o={};if(typeof o.n!=='number'||!(o.n>=0))o.n=0;if(!o.sp||typeof o.sp!=='object'||Array.isArray(o.sp))o.sp={};return o;};
(function v127Mig(){save.trk=trk127Fill(save.trk);if(!save.v||save.v<13)save.v=13;persist();})();
QD.push({k:'track',g:[1,2],t:g=>`흔적 따라 숨은 동물 ${g}번 찾기`,rw:{c:80,s:2}});

/* ---- 발자국 그림 ---- */
const PRINT127={};
function print127Tex(f){if(PRINT127[f])return PRINT127[f];const t=canvasTex(64,64,(g,w)=>{g.clearRect(0,0,w,w);const E=(x,y,rx,ry,a)=>{g.beginPath();g.ellipse(x,y,rx,ry,a||0,0,7);g.fill();};
  const shape=(grow)=>{if(f==='hoof'){E(24,30,8+grow,17+grow,-0.12);E(40,30,8+grow,17+grow,0.12);E(25,56,3+grow*0.6,3+grow*0.6);E(39,56,3+grow*0.6,3+grow*0.6);}
    else{const big=f==='big';E(32,43,(big?15:13)+grow,(big?12:10)+grow);const toes=big?[[12,26],[21,15],[32,11],[43,15],[52,26]]:[[16,24],[27,14],[38,14],[48,24]];for(const[x,y]of toes)E(x,y,(big?5.5:6)+grow,(big?6.5:7)+grow);}};
  /* 눌린 흙 테두리(밝게) → 자국(어둡게) */
  g.fillStyle='rgba(235,215,170,0.55)';shape(3.2);g.fillStyle='rgba(58,38,18,0.95)';shape(0);g.fillStyle='rgba(30,18,8,0.6)';shape(-2.5);
  if(f==='big'){g.strokeStyle='rgba(30,18,8,0.8)';g.lineWidth=2.2;for(const[x,y]of[[12,26],[21,15],[32,11],[43,15],[52,26]]){g.beginPath();g.moveTo(x,y-6);g.lineTo(x+(x-32)*0.08,y-12);g.stroke();}}});
  t.anisotropy=4;return PRINT127[f]=t;}
const P127_GEO=(()=>{const g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);return g;})();
const _m127=new T.Matrix4(),_q127=new T.Quaternion(),_s127=new T.Vector3(),_p127=new T.Vector3(),_y127=new T.Vector3(0,1,0),_c127=new T.Color();

/* ---- 숨을 곳(덤불·굴·갈대·바위) ---- */
const ICO127=new T.IcosahedronGeometry(1,0),DOD127=new T.DodecahedronGeometry(1,0),REED127=new T.ConeGeometry(0.035,1,4);
function den127(c,kind){const g=new T.Group(),r=clamp(c.len*0.72,0.75,2.4),pal=BUSH127[REG.id]||BUSH127.korea;g.userData.r=r;
  const bush=(n,R0,H0,S0)=>{const m=new T.InstancedMesh(ICO127,new T.MeshLambertMaterial({flatShading:true}),n);
    for(let i=0;i<n;i++){const a=i/n*6.283+R(-0.3,0.3),rr=i===0?0:R0*R(0.75,1.05),s=S0*(i===0?1.25:R(0.7,1));_p127.set(Math.cos(a)*rr,H0*(i===0?1.35:R(0.75,1.05)),Math.sin(a)*rr);
      _q127.setFromAxisAngle(_y127,R(0,6.283));_s127.set(s,s*R(0.7,0.95),s);_m127.compose(_p127,_q127,_s127);m.setMatrixAt(i,_m127);m.setColorAt(i,_c127.setHex(pick(pal)).offsetHSL(0,0,R(-0.04,0.04)));}
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;return m;};
  if(kind==='bush'){g.add(bush(8,r*0.62,r*0.42,r*0.5));}
  else if(kind==='burrow'){const hole=new T.Mesh(new T.CircleGeometry(r*0.42,18),new T.MeshBasicMaterial({color:0x1a120a}));hole.rotation.x=-Math.PI/2;hole.position.y=0.035;hole.scale.set(1,0.75,1);g.add(hole);
    const mound=new T.Mesh(new T.TorusGeometry(r*0.55,r*0.17,6,18),new T.MeshLambertMaterial({color:REG.id==='korea'?0x6a4a2a:0x9a7a4a,flatShading:true}));mound.rotation.x=-Math.PI/2;mound.scale.set(1,0.8,0.45);mound.position.y=0.02;g.add(mound);
    const b=bush(3,r*0.75,r*0.18,r*0.22);b.position.x=r*0.2;g.add(b);}
  else if(kind==='reed'){const m=new T.InstancedMesh(REED127,new T.MeshLambertMaterial(),22);for(let i=0;i<22;i++){const a=R(0,6.283),rr=Math.sqrt(Math.random())*r*0.85,h=R(1.1,1.8)*Math.max(1,r*0.8);
      _p127.set(Math.cos(a)*rr,h/2,Math.sin(a)*rr);_q127.setFromAxisAngle(_v.set(R(-1,1),0,R(-1,1)).normalize(),R(0,0.18));_s127.set(1,h,1);_m127.compose(_p127,_q127,_s127);m.setMatrixAt(i,_m127);m.setColorAt(i,_c127.setHex(pick([0x8aa04a,0xa8a85a,0x6f8a3a])));}
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;g.add(m);g.add(bush(4,r*0.5,r*0.25,r*0.3));}
  else{const m=new T.InstancedMesh(DOD127,new T.MeshLambertMaterial({flatShading:true}),3);for(let i=0;i<3;i++){const a=i*2.1+R(-0.3,0.3),s=r*R(0.45,0.7);_p127.set(Math.cos(a)*r*0.45,s*0.55,Math.sin(a)*r*0.45);_q127.setFromAxisAngle(_y127,R(0,6.283));_s127.set(s,s*0.85,s);_m127.compose(_p127,_q127,_s127);m.setMatrixAt(i,_m127);m.setColorAt(i,_c127.setHex(pick([0x8a8478,0x9a9286,0x7a7468])));}
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;g.add(m);const b=bush(3,r*0.4,r*0.2,r*0.28);b.position.z=r*0.5;g.add(b);}
  /* 숨은 눈: 바스락거릴 때 반짝 */
  const eyes=new T.Group();for(const s of[-1,1]){const e=new T.Sprite(new T.SpriteMaterial({map:EYE127,color:0xffffff,transparent:true,depthWrite:false}));e.scale.setScalar(Math.max(0.09,r*0.07));e.position.x=s*Math.max(0.07,r*0.06);eyes.add(e);}eyes.visible=false;g.add(eyes);g.userData.eyes=eyes;
  g.position.set(c.pos.x,groundY(c.pos.x,c.pos.z),c.pos.z);scene.add(g);return g;}
const EYE127=canvasTex(32,32,(g,w)=>{const gr=g.createRadialGradient(16,16,1,16,16,15);gr.addColorStop(0,'#fff');gr.addColorStop(0.35,'#fff8c0');gr.addColorStop(1,'rgba(255,240,150,0)');g.fillStyle=gr;g.fillRect(0,0,w,w);g.fillStyle='#111';g.beginPath();g.arc(16,16,3.2,0,7);g.fill();});
const GLOW127=canvasTex(32,32,(g,w)=>{const gr=g.createRadialGradient(16,16,1,16,16,15);gr.addColorStop(0,'rgba(255,255,255,0.95)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w);});

/* ---- 흔적(발자국 줄 + 단서 2개) ---- */
function trail127(c,H){const n=Math.round(R(18,26)),step=R(1.25,1.6),pts=[];let x=c.pos.x,z=c.pos.z,a=R(0,6.283);
  const bad=(x,z)=>Math.abs(x)>82||Math.abs(z)>82||isWater(x,z);
  for(let i=0;i<n;i++){a+=R(-0.35,0.35);let nx=x+Math.sin(a)*step,nz=z+Math.cos(a)*step;if(bad(nx,nz)){a+=R(1.6,2.2)*(Math.random()<0.5?1:-1);nx=x+Math.sin(a)*step;nz=z+Math.cos(a)*step;if(bad(nx,nz))break;}x=nx;z=nz;pts.push({x,z});}
  pts.reverse();/* 먼 끝에서 숨은 곳까지 걸어간 순서 */
  const N=pts.length;if(N<4)return null;const s=clamp(c.len*0.26,0.24,0.46),m=new T.InstancedMesh(P127_GEO,new T.MeshBasicMaterial({map:print127Tex(H.f),color:0xffffff,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),N);
  m.frustumCulled=false;m.renderOrder=2;
  for(let i=0;i<N;i++){const p=pts[i],q=pts[i+1]||{x:c.pos.x,z:c.pos.z},ang=Math.atan2(q.x-p.x,q.z-p.z),side=(i%2?1:-1)*s*0.55;p.x+=Math.cos(ang)*side;p.z-=Math.sin(ang)*side;p.y=groundY(p.x,p.z)+0.05;
    _q127.setFromAxisAngle(_y127,ang+Math.PI);_s127.set(s*0.8,1,s);_p127.set(p.x,p.y,p.z);_m127.compose(_p127,_q127,_s127);m.setMatrixAt(i,_m127);}
  m.instanceMatrix.needsUpdate=true;scene.add(m);
  const clues=[];for(const f of[0.3,0.68]){const p=pts[Math.min(N-1,Math.round(N*f))];const g=clue127(H.k,s);g.position.set(p.x+R(-0.4,0.4),groundY(p.x,p.z),p.z+R(-0.4,0.4));scene.add(g);clues.push({g,x:g.position.x,z:g.position.z,seen:false});}
  return {m,pts,clues,s};}
function clue127(k,s){const g=new T.Group(),S=Math.max(0.6,s*3.2);
  if(k==='dig'){const d=new T.Mesh(ICO127,new T.MeshLambertMaterial({color:REG.id==='korea'?0x5a3a20:0x8a6a3a,flatShading:true}));d.scale.set(0.32*S,0.09*S,0.24*S);d.position.y=0.03;g.add(d);
    for(let i=0;i<4;i++){const b=new T.Mesh(ICO127,d.material);b.scale.setScalar(0.05*S);b.position.set(R(-0.35,0.35)*S,0.03,R(-0.3,0.3)*S);g.add(b);}}
  else if(k==='graze'){const mat=new T.MeshLambertMaterial({color:0x7aa84a});for(let i=0;i<6;i++){const b=new T.Mesh(REED127,mat);const h=R(0.08,0.16)*S;b.scale.set(1.2,h,1.2);b.position.set(R(-0.2,0.2)*S,h/2,R(-0.2,0.2)*S);g.add(b);}}
  else if(k==='fish'){const mat=new T.MeshBasicMaterial({color:0xdfe8f0});for(let i=0;i<5;i++){const b=new T.Mesh(new T.CircleGeometry(0.025*S,6),mat);b.rotation.x=-Math.PI/2;b.position.set(R(-0.2,0.2)*S,0.035,R(-0.2,0.2)*S);g.add(b);}}
  else if(k==='claw'){const p=new T.Mesh(new T.CylinderGeometry(0.09*S,0.11*S,0.5*S,7),new T.MeshLambertMaterial({color:0x6a4a30,flatShading:true}));p.position.y=0.25*S;g.add(p);
    const mat=new T.MeshBasicMaterial({color:0xe8d8b8});for(let i=0;i<3;i++){const l=new T.Mesh(new T.BoxGeometry(0.012*S,0.22*S,0.01*S),mat);l.position.set((i-1)*0.035*S,0.28*S,0.1*S+0.002);l.rotation.z=0.15;g.add(l);}}
  else{const mat=new T.MeshBasicMaterial({color:0x3a2a1a,transparent:true,opacity:0.8,depthWrite:false});const b=new T.Mesh(new T.CircleGeometry(0.12*S,10),mat);b.rotation.x=-Math.PI/2;b.position.y=0.03;g.add(b);}
  const gl=new T.Sprite(new T.SpriteMaterial({map:GLOW127,color:0xfff4c0,transparent:true,depthWrite:false,opacity:0}));gl.scale.setScalar(0.8*S);gl.position.y=0.25*S;g.add(gl);g.userData.gl=gl;return g;}
function free127(o){if(!o)return;scene.remove(o);o.traverse(x=>{if(x.isInstancedMesh||x.isMesh){if(x.geometry&&x.geometry!==ICO127&&x.geometry!==DOD127&&x.geometry!==REED127&&x.geometry!==P127_GEO)x.geometry.dispose();if(x.material)x.material.dispose();}if(x.isSprite&&x.material)x.material.dispose();});}
function drop127(H,what){if(what!=='den'&&H.tr){free127(H.tr.m);for(const q of H.tr.clues)free127(q.g);H.tr=null;}if(what!=='trail'&&H.den){free127(H.den);H.den=null;}}

/* ---- 숨기 · 나오기 ---- */
function hide127Ok(c){const d=HIDE127[c.sp.id];if(!d||c.gone||c.tut||c.u112||c.deep13||c.scut||c.stun>0||c.wrap)return false;if(typeof HOME!=='undefined'&&HOME.on)return false;if(isWater(c.pos.x,c.pos.z))return false;return true;}
function hide127(c){const d=HIDE127[c.sp.id];let H=c.h127;if(H)drop127(H);else H=c.h127={n:0};
  Object.assign(H,{hid:true,den:null,tr:null,f:d.f,k:d.k,kind:d.den,picked:false,near:false,rew:false,wig:0,wigT:R(2,5),eyeT:0,fade:1,away:0,clT:0});H.n++;
  c.state='wander';c.pause=99;c.sc=0;c.mesh.visible=false;H.den=den127(c,d.den);H.tr=trail127(c,H);H.x=c.pos.x;H.z=c.pos.z;return H;}
function reveal127(c,how){const H=c.h127;if(!H||!H.hid)return;H.hid=false;H.fade=1;H.away=0;const sp=c.sp,known=!!save.dex[sp.id],nmx=known?sp.name:'숨어 있던 동물',dn=DEN127_N[H.kind]||'덤불';
  c.mesh.visible=true;c.pause=0;c.cool=0;const dx=player.x-c.pos.x,dz=player.z-c.pos.z,dd=Math.hypot(dx,dz)||1;c.heading=Math.atan2(dx,dz);
  {const rr=(H.den?H.den.userData.r:0.8)*1.05+c.len*0.25,k=how==='burst'&&!sp.aggro?-1:1,nx=c.pos.x+dx/dd*rr*k,nz=c.pos.z+dz/dd*rr*k;if(!isWater(nx,nz)&&Math.abs(nx)<84&&Math.abs(nz)<84){c.pos.x=nx;c.pos.z=nz;c.pos.y=heightAt(nx,nz);c.home.copy(c.pos);}}
  if(H.den){H.den.userData.pop=0.5;}
  try{cBurst(REG.id==='desert'||REG.id==='savanna'||REG.id==='outback'?'sand':'dust',_p127.set(c.pos.x,groundY(c.pos.x,c.pos.z),c.pos.z),how==='calm'?10:18,Math.max(0.8,H.den?H.den.userData.r:1));}catch(e){}
  sfx('rustle');
  if(how==='calm'){c.state='alert';c.t=R(1.6,2.6);toast(`🐾 쉿! ${nmx}${josa(nmx,'이','가')} ${dn}에서 고개를 내밀었어요`,2.8);vib(15);}
  else if(how==='net'){c.state='alert';c.t=1;toast(`🕸️ ${dn}에 던진 그물에 ${nmx}${josa(nmx,'이','가')} 걸렸어요!`,2.6);}
  else{if(sp.aggro){c.state='warn';c.t=1.1;sfx('growl');}else{c.state='flee';c.t=R(3,5);newWalk(c,14,true);c.zig=0;}
    toast(`앗! ${nmx}${josa(nmx,'이','가')} ${dn}에서 뛰쳐나왔어요${sp.aggro?' · 조심해요!':''}`,2.6);vib([20,30,20]);}
  if(H.picked&&!H.rew){H.rew=true;reward127(c);}else if(!H.picked&&!save.tips.trk127b)tip('trk127b','큰 동물은 숨어 있다가 가까이 가면 나와요. 땅의 발자국을 따라가면 미리 알 수 있어요!');}
function reward127(c){const sp=c.sp,t=save.trk,first=!t.sp[sp.id];t.n++;t.sp[sp.id]=(t.sp[sp.id]||0)+1;const co=first?80:25,du=first?3:0;save.coins+=co;if(du)save.dust=(save.dust||0)+du;updCoins();persist();
  try{qev('track',1);}catch(e){}try{achSoon&&achSoon();}catch(e){}sfx(first?'rare':'ok');
  setTimeout(()=>toast(`🐾 흔적을 따라 찾아냈어요! 🪙${co}${du?' ✨'+du:''}${first?' · 처음 찾은 흔적!':''}`,2.6),1300);}

function hid127Tick(c,dt){const H=c.h127,p=c.pos,dx=player.x-p.x,dz=player.z-p.z,hd=Math.hypot(dx,dz);c.dist=hd;c.mesh.visible=false;c.moving=0;
  const ps=typeof RIDE!=='undefined'&&RIDE.on?(RIDE.vs||0):player.speed;
  if(hd<2.2||(hd<10&&ps>2.05)){reveal127(c,'burst');return;}
  if(hd<7&&ps<=2.05){reveal127(c,'calm');return;}
  if(H.picked&&!H.near&&hd<15){H.near=true;toast(`${DEN127_N[H.kind]}이 바스락거려요… 살금살금 다가가요`,2.6);tip('trk127s','살짝 밀면 살금살금 걸어요(컴퓨터는 Shift). 조용히 다가가면 숨은 동물이 놀라지 않아요');}
  /* 바스락 */
  H.wigT-=dt;if(H.wigT<0&&hd<26){H.wigT=R(hd<12?2.5:4,hd<12?5:8);H.wig=0.7;if(hd<15)sfx('rustle');if(hd<12){H.eyeT=1.3;}}}
function den127Tick(H,dt,hd){const g=H.den;if(!g)return;const r=g.userData.r;
  if(H.wig>0){H.wig-=dt;const k=Math.max(0,H.wig)/0.7,w=Math.sin(H.wig*38)*0.07*k;g.rotation.z=w;g.rotation.x=w*0.6;g.scale.y=1+Math.abs(w)*0.6;}else{g.rotation.z=g.rotation.x=0;g.scale.y=1;}
  if(g.userData.pop>0){g.userData.pop-=dt;const k=Math.max(0,g.userData.pop)/0.5;g.scale.set(1+0.12*k,1-0.1*k+(g.scale.y-1),1+0.12*k);}else if(!(H.wig>0))g.scale.set(1,1,1);
  const e=g.userData.eyes;if(e){H.eyeT=Math.max(0,H.eyeT-dt);const on=H.hid&&H.eyeT>0;e.visible=on;if(on){const a=Math.atan2(player.x-g.position.x,player.z-g.position.z);e.position.set(Math.sin(a)*r*0.62,r*(H.kind==='burrow'?0.12:0.4),Math.cos(a)*r*0.62);
    for(const s of e.children){s.material.color.setHex(isNight?0xffe070:0xffffff);s.material.opacity=Math.min(1,H.eyeT*2);}e.children[0].position.set(-Math.cos(a)*r*0.06,0,Math.sin(a)*r*0.06);e.children[1].position.set(Math.cos(a)*r*0.06,0,-Math.sin(a)*r*0.06);}}}
function trail127Tick(c,H,dt){const tr=H.tr;if(!tr)return;H.clT-=dt;let near=1e9;
  if(H.clT<0){H.clT=0.15;for(let i=0;i<tr.pts.length;i+=2){const p=tr.pts[i],d=Math.hypot(p.x-player.x,p.z-player.z);if(d<near)near=d;}H.nearP=near;
    if(H.hid&&!H.picked&&near<2.3){H.picked=true;const sp=c.sp,known=!!save.dex[sp.id],fw=H.f==='hoof'?'발굽 자국':'발자국';
      toast(`🐾 ${known?sp.name+'의 ':H.f==='big'?'아주 큰 ':'커다란 '}${fw}이에요! 자국이 향하는 쪽으로 따라가 봐요`,3);sfx('ok');vib(12);H.trk=1;H127.trk++;}
    if(H.hid&&!H.picked&&near<14)tip('trk127','땅에 동물 발자국이 있어요! 발자국을 따라가면 숨어 있는 동물을 찾을 수 있어요');
    for(const q of tr.clues){const d=Math.hypot(q.x-player.x,q.z-player.z);q.d=d;if(!q.seen&&d<2.6&&H.hid){q.seen=true;if(!H.picked){H.picked=true;H127.trk++;}toast('🔍 '+CLUE127[H.k],3);sfx('ok');}}}
  const vis=H.hid?(H.picked?0.95:0.72):0.7*H.fade,nd=H.nearP??99,a=vis*clamp((26-nd)/10,0,1);tr.m.material.opacity=a;tr.m.visible=a>0.01;
  for(const q of tr.clues){const gl=q.g.userData.gl;if(gl){gl.material.opacity=q.seen||!H.hid?0:clamp((16-(q.d??99))/8,0,1)*(0.35+0.3*Math.sin(now*3+q.x));}q.g.visible=(q.d??99)<45;}}

const _uc127=updCreature;updCreature=function(c,dt,t){let H=c.h127;
  if(H===undefined){c.h127=null;try{if(hide127Ok(c))H=hide127(c);}catch(e){H127.err=String(e&&e.stack||e);c.h127=null;H=null;}}
  if(H&&H.hid){try{hid127Tick(c,dt);den127Tick(H,dt,c.dist);trail127Tick(c,H,dt);}catch(e){if(!H127.err)H127.err=String(e&&e.stack||e);H.hid=false;}return;}
  const r=_uc127(c,dt,t);
  if(H){try{den127Tick(H,dt,c.dist);if(H.tr){H.fade-=dt/25;trail127Tick(c,H,dt);if(H.fade<=0&&(H.nearP??99)>12)drop127(H,'trail');}
    if(H.den&&Math.hypot(H.x-player.x,H.z-player.z)>42)drop127(H,'den');
    /* 멀리 떨어져 쉬고 있으면 다시 숨어요 */
    const idle=(c.state==='wander'||c.state==='look')&&c.stun<=0&&!c.wrap;if(idle&&c.dist>38)H.away+=dt;else H.away=0;
    if(H.away>50&&H.n<4&&hide127Ok(c))hide127(c);}catch(e){if(!H127.err)H127.err=String(e&&e.stack||e);}}
  return r;};
const _rm127=removeCreature;removeCreature=function(c){if(c&&c.h127){try{drop127(c.h127);}catch(e){}}return _rm127(c);};
const _nh127=netHitTest;netHitTest=function(P,r,inW){const b=_nh127(P,r,inW);if(b||inW)return b;
  for(const c of creatures){const H=c.h127;if(!H||!H.hid||c.gone)continue;const rr=(H.den?H.den.userData.r:1)+r;if(Math.hypot(c.pos.x-P.x,c.pos.z-P.z)<rr&&Math.abs(P.y-c.pos.y)<2.2){reveal127(c,'net');return c;}}return null;};
const _dw127=det19Want;det19Want=function(c){if(c.h127&&c.h127.hid)return false;return _dw127(c);};
/* 감지 지도 Lv.2 이상: 숨은 동물 흔적의 시작점이 미니맵에 🐾로 떠요 */
{const _dm127=drawMini;drawMini=function(){_dm127();try{if(det19Lv()<2)return;const L=DET19[det19Lv()],Wd=mini.width,S=2.2,cx=Wd/2,lim=Wd/2-9;mctx.save();mctx.beginPath();mctx.arc(cx,cx,Wd/2,0,7);mctx.clip();mctx.font='13px sans-serif';mctx.textAlign='center';mctx.textBaseline='middle';
  for(const c of creatures){const H=c.h127;if(!H||!H.hid||!H.tr||H.picked)continue;const p=H.tr.pts[0],d=Math.hypot(p.x-player.x,p.z-player.z);if(d>L.r)continue;let px=(p.x-player.x)*S,pz=(p.z-player.z)*S;const dd=Math.hypot(px,pz);if(dd>lim){px=px/dd*lim;pz=pz/dd*lim;}mctx.globalAlpha=0.85;mctx.fillText('🐾',cx+px,cx+pz);}
  mctx.globalAlpha=1;mctx.restore();}catch(e){}};}

/* ---- 도감: 숨는 동물 표시 ---- */
$('#dGrid').addEventListener('click',e=>{const b=e.target.closest('.dc');if(!b)return;try{const sp=SPI[b.dataset.s],d=sp&&HIDE127[sp.id];document.querySelectorAll('#dd .trk127').forEach(x=>x.remove());if(!d)return;const n=save.trk.sp[sp.id]||0;
  $('#ddFact').insertAdjacentHTML('afterend',`<div class="trk127">🐾 <b>숨는 동물</b> · ${DEN127_N[d.den]}에 숨어 있어요. ${d.f==='hoof'?'발굽 자국':'발자국'}을 따라가 살금살금 다가가요${n?`<br>흔적을 따라 찾은 횟수 ${n}번`:''}</div>`);}catch(e){H127.err=String(e);}});
document.head.insertAdjacentHTML('beforeend',`<style>#dd .trk127{margin-top:8px;padding:6px 10px;border-radius:12px;background:#f5efe4;color:#6a4a24;font-size:14px;line-height:1.4}</style>`);
function hideIntro127(){try{const st=document.querySelector('#start');if((st&&st.classList.contains('on'))||paused()||cine||!started){setTimeout(hideIntro127,3000);return;}
  tip('hide127','🐾 새 탐험! 큰 동물은 덤불·굴·갈대숲에 숨어 있어요. 땅의 발자국과 단서를 찾아 따라가 봐요');}catch(e){}}
setTimeout(hideIntro127,24000);

/* ================= 새 채집채 · 뜰채 ================= */
const NET127_SKIN={
  basic:{pole:'#d9b46a',node:0xa9823e,grip:['#2f6fb0','#f4f4f4'],hoop:0xd3d9df,hem:0xf7f3e8,net:0xffffff,cap:0x2a2a2a},
  wide:{pole:'#7bb35a',node:0x4f8a36,grip:['#2e7d32','#e8f5e9'],hoop:0xd3d9df,hem:0xcff2b8,net:0xeaffdf,cap:0x1f4a20,rr:1.22},
  fast:{pole:'#2c4f86',node:0x1b3358,grip:['#151515','#4fc3f7'],hoop:0xe8f4ff,hem:0x8fd3ff,net:0xe3f6ff,cap:0x111111,slim:1},
  gold:{pole:'#e2b33a',node:0xb8861b,grip:['#8a1c1c','#ffd54f'],hoop:0xf1c84a,hem:0xd8423a,net:0xfff3cf,cap:0x8a1c1c,shine:1}};
const SCOOP127_SKIN={
  basic:{pole:'#3a6a9a',node:0x2a4a6a,grip:['#1d1d1d','#5fc08a'],hoop:0x2a2a2a,hem:0x3a8a5a,net:0x5fc08a,cap:0x1d1d1d},
  auto:{pole:'#2a8a8a',node:0x1a5a5a,grip:['#1d1d1d','#ffd54f'],hoop:0x3a3a3a,hem:0x2fa0a0,net:0x7fd8d0,cap:0x1d1d1d,rr:1.15},
  gold:{pole:'#e2b33a',node:0xb8861b,grip:['#8a1c1c','#ffd54f'],hoop:0xf1c84a,hem:0xd8423a,net:0xfff0b8,cap:0x8a1c1c,shine:1}};
const MESH127=canvasTex(128,128,(g,w)=>{g.clearRect(0,0,w,w);g.strokeStyle='#fff';g.lineWidth=4.5;const s=32;
  for(let i=-w;i<=w*2;i+=s){g.beginPath();g.moveTo(i,0);g.lineTo(i+w,w);g.stroke();g.beginPath();g.moveTo(i,w);g.lineTo(i+w,0);g.stroke();}
  g.fillStyle='#fff';for(let y=0;y<=w;y+=s/2)for(let x=((y/(s/2))%2)*(s/2);x<=w;x+=s){g.beginPath();g.arc(x,y,3.4,0,7);g.fill();}});
MESH127.anisotropy=8;
MESH127.wrapS=MESH127.wrapT=T.RepeatWrapping;
const TEX127={};
function poleTex127(col){const k='p'+col;if(TEX127[k])return TEX127[k];const t=canvasTex(32,128,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);for(let i=0;i<26;i++){g.globalAlpha=R(0.06,0.16);g.fillStyle=Math.random()<0.5?'#000':'#fff';g.fillRect(R(0,w),0,R(0.6,1.6),h);}g.globalAlpha=1;});t.wrapS=t.wrapT=T.RepeatWrapping;return TEX127[k]=t;}
function gripTex127(a,b){const k='g'+a+b;if(TEX127[k])return TEX127[k];const t=canvasTex(64,64,(g,w)=>{g.fillStyle=a;g.fillRect(0,0,w,w);g.strokeStyle=b;g.lineWidth=9;for(let i=-w;i<w*2;i+=22){g.beginPath();g.moveTo(i,0);g.lineTo(i+w*0.6,w);g.stroke();}
  g.globalAlpha=0.18;g.fillStyle='#000';for(let i=0;i<w;i+=4)g.fillRect(0,i,w,1);g.globalAlpha=1;});t.wrapS=t.wrapT=T.RepeatWrapping;return TEX127[k]=t;}
function makeNet127(kind,sk){const g=new T.Group(),long=kind==='fly',top=long?1.3:0.8,rr=(long?0.22:0.2)*(sk.rr||1),pr=sk.slim?0.013:0.016;
  const met=(c)=>new T.MeshStandardMaterial({color:c,metalness:sk.shine?0.6:0.45,roughness:sk.shine?0.3:0.4,emissive:sk.shine?0x3a2a00:0x000000});
  const pt=poleTex127(sk.pole);const poleMat=new T.MeshLambertMaterial({map:pt});const pole=new T.Mesh(new T.CylinderGeometry(pr,pr*1.18,top,10),poleMat);pole.position.y=top/2;g.add(pole);
  /* 대나무 마디 */
  const nodeMat=new T.MeshLambertMaterial({color:sk.node});for(let i=1;i<(long?4:3);i++){const y=top*(0.3+i*(long?0.2:0.25));if(y>top-0.08)break;const n=new T.Mesh(new T.CylinderGeometry(pr*1.25,pr*1.25,0.012,10),nodeMat);n.position.y=y;g.add(n);}
  /* 손잡이 테이프 · 끝 마개 */
  const gl=long?0.34:0.26,gt=gripTex127(sk.grip[0],sk.grip[1]).clone();gt.needsUpdate=true;gt.repeat.set(1,long?3:2);const grip=new T.Mesh(new T.CylinderGeometry(pr*1.55,pr*1.65,gl,12),new T.MeshLambertMaterial({map:gt}));grip.position.y=gl/2+0.02;g.add(grip);
  const cap=new T.Mesh(new T.SphereGeometry(pr*1.8,10,8),new T.MeshLambertMaterial({color:sk.cap}));cap.scale.y=0.7;cap.position.y=0.015;g.add(cap);
  /* 쇠 이음새 */
  const fer=new T.Mesh(new T.CylinderGeometry(pr*1.35,pr*1.2,0.07,10),met(sk.hoop));fer.position.y=top-0.025;g.add(fer);
  /* 테두리: 쇠 고리 + 천 덮개 */
  const ring=new T.Mesh(new T.TorusGeometry(rr,0.0105,8,36),met(sk.hoop));ring.position.y=top+rr;ring.rotation.y=Math.PI/2;g.add(ring);
  const hem=new T.Mesh(new T.TorusGeometry(rr,0.017,6,36),new T.MeshLambertMaterial({color:sk.hem}));hem.position.copy(ring.position);hem.rotation.y=Math.PI/2;hem.position.x=0.012;hem.scale.set(1,1,0.75);g.add(hem);
  /* 그물 주머니: 둥글게 처지는 모양 */
  const D=long?0.58:0.3,pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push(new T.Vector2(Math.max(0.002,rr*Math.pow(1-t,0.55)*(1-0.1*t)),-D*t));}
  const bg=new T.LatheGeometry(pts,22);bg.rotateZ(Math.PI/2);const pa=bg.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i);if(x>0){const k=x/D;pa.setY(i,pa.getY(i)-0.1*D*k*k*(long?1:0.6));}}bg.computeVertexNormals();
  const mt=MESH127.clone();mt.needsUpdate=true;mt.repeat.set(long?5:4,long?2.5:2);
  const bag=new T.Mesh(bg,new T.MeshLambertMaterial({color:sk.net,emissive:new T.Color(sk.net).multiplyScalar(0.35),map:mt,transparent:true,opacity:1,side:T.DoubleSide,depthWrite:false,alphaTest:0.08}));
  const piv=new T.Group();piv.position.set(0.012,top+rr,0);piv.add(bag);g.add(piv);g.userData.piv=piv;
  /* 안쪽 그림자 막 */
  const inner=new T.Mesh(bg,new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.07,side:T.BackSide,depthWrite:false}));piv.add(inner);
  return g;}
const NET127={fly:null,scoop:null,ang:0,vel:0,angZ:0,velZ:0,yaw:null,err:null};
function net127Skin(grp,kind,id){const S=kind==='fly'?NET127_SKIN:SCOOP127_SKIN,sk=S[id]||S.basic;
  for(const o of[...grp.children]){grp.remove(o);o.traverse(x=>{if(x.isMesh){x.geometry.dispose();if(x.material.map&&x.material.map!==MESH127&&x.material.map!==netTex&&!Object.values(TEX127).includes(x.material.map))x.material.map.dispose();x.material.dispose();}});}
  const n=makeNet127(kind,sk);for(const o of[...n.children])grp.add(o);grp.userData.piv=n.userData.piv;NET127[kind]=id;}
function net127Sync(){const g=save.gear||{},a=g.net||'basic',b=g.scoop||'basic';if(NET127.fly!==a)net127Skin(netFly,'fly',a);if(NET127.scoop!==b)net127Skin(netScoop,'scoop',b);}
const _np127=netPose;netPose=function(dt){_np127(dt);try{net127Sync();
  const y=player.yaw;if(NET127.yaw===null)NET127.yaw=y;let dy=Math.atan2(Math.sin(y-NET127.yaw),Math.cos(y-NET127.yaw));NET127.yaw=y;const w=dt>0?dy/dt:0;
  let tgt=clamp(-w*0.06,-0.55,0.55),tz=Math.sin(player.bob*2)*0.04*Math.min(1,player.speed/4);
  if(netAnim){const k=clamp(netAnim.t/netAnim.dur,0,1);if(netAnim.type==='swing')tgt+=Math.sin(k*Math.PI)*0.6;else tz-=Math.sin(k*Math.PI)*0.35;}
  NET127.vel+=(tgt-NET127.ang)*38*dt;NET127.vel*=Math.exp(-5*dt);NET127.ang+=NET127.vel*dt;
  NET127.velZ+=(tz-NET127.angZ)*30*dt;NET127.velZ*=Math.exp(-6*dt);NET127.angZ+=NET127.velZ*dt;
  for(const grp of[netFly,netScoop]){const p=grp.userData.piv;if(p&&grp.visible){p.rotation.y=NET127.ang;p.rotation.z=NET127.angZ;}}}catch(e){if(!NET127.err){NET127.err=String(e&&e.stack||e);console.warn('net127',e);}}};
try{net127Sync();}catch(e){NET127.err=String(e&&e.stack||e);}

if(window.__dbg)Object.assign(window.__dbg,{H127,HIDE127,NET127,cr127:creatures,hide127,reveal127,trk127Fill,
  hid127:()=>creatures.filter(c=>c.h127&&c.h127.hid).map(c=>({id:c.sp.id,x:+c.pos.x.toFixed(1),z:+c.pos.z.toFixed(1),d:+(c.dist||0).toFixed(1),trail:c.h127.tr?c.h127.tr.pts.length:0,start:c.h127.tr?{x:+c.h127.tr.pts[0].x.toFixed(1),z:+c.h127.tr.pts[0].z.toFixed(1)}:null,picked:c.h127.picked,den:c.h127.kind})),
  hidSpawn127:id=>{const sp=SPI[id];const spots=spotsFor(sp).filter(o=>{const d=Math.hypot(o.p.x-player.x,o.p.z-player.z);return d>20&&d<45&&!isWater(o.p.x,o.p.z);});if(!spots.length)return null;const c=makeCreature(sp,pick(spots));c.h127=undefined;updCreature(c,0.016,now);if(!(c.h127&&c.h127.hid&&c.h127.tr)){removeCreature(c);return null;}H127.last=c;const q=c.h127.tr.pts[0];return {x:c.pos.x,z:c.pos.z,sx:q.x,sz:q.z,r:c.h127.den.userData.r};},
  rmLast127:()=>{if(H127.last&&!H127.last.gone)removeCreature(H127.last);},
  last127:()=>{const c=H127.last;if(!c)return null;const H=c.h127||{};return {gone:!!c.gone,hid:!!H.hid,picked:!!H.picked,vis:c.mesh.visible,st:c.state,x:c.pos.x,z:c.pos.z,den:!!H.den,tr:!!H.tr,radar:det19Want(c),d:c.dist};}});
