/* ================= v1.39.0 하늘 마을 가는 길: 통통 버섯 계단 · 구름 위 하늘 마을 · 무지개 미끄럼틀 · 요정 날개로 날기 =================
   지웅님 요청(통화): 신비한 세계에서 날 수 있게, 신비한 숲 위 하늘 마을로 가는 길. (용 잡기는 다음 판)
   1) 버섯 숲 끝에 '통통 버섯 계단'(떠 있는 버섯 발판 8개). 첫 발판에 올라서면 통통 튀어 올라 구름 위 하늘 마을까지 가요.
   2) 하늘 마을: 구름 섬 위 잔디, 구름 집 5채, 무지개 분수, 등불, 요정 날개 나무. 섬 가장자리 밖으로는 떨어지지 않아요.
   3) 요정 날개 나무에 가면 날개를 받아요. 신비한 세계에서는 '🪽 날기' 버튼(또는 F 키)으로 날아요.
      바라보는 쪽으로 날아가요: 위를 보며 가면 올라가고 아래를 보면 내려가요. 다시 누르면 사뿐히 내려앉아요(하늘 마을 위면 마을에).
   4) 무지개 미끄럼틀: 하늘 마을 무지개 문으로 들어가면 빙글빙글 미끄러져 땅으로 내려와요.
   저장: save.sky139={wing,visit,fly,slide} 칸을 채우기만 해요(저장 v13 그대로). */
const SKY={isl:null,caps:[],sol:[],stand:null,py:0,anim:null,fly:false,lx:0,lz:0,wait:0,err:null,built:0,bounce:0,slide:0,flyT:0,curve:null,gate:null,shrine:null,obj:[]};
const SKYV={x:-60,z:-58,y:30,r:15};
function err139(e){if(!SKY.err){SKY.err=String(e&&e.stack||e).slice(0,400);console.warn('v139',e);}}
(function v139Mig(){let g=save.sky139;if(!g||typeof g!=='object'||Array.isArray(g))g=save.sky139={};for(const k of['wing','visit','fly','slide'])if(typeof g[k]!=='number')g[k]=0;})();
const _gy139=groundY;
const gT139=(x,z)=>_gy139(x,z);
/* 플레이어 발 높이: 발판·섬·날기 중이면 그 높이 */
groundY=function(x,z){if((SKY.fly||SKY.stand!==null||SKY.anim)&&FAIRY.on&&Math.abs(x-player.x)<1e-6&&Math.abs(z-player.z)<1e-6)return SKY.py;return _gy139(x,z);};
const sky139Up=()=>FAIRY.on&&(SKY.stand!==null||!!SKY.anim||(SKY.fly&&SKY.py>gT139(player.x,player.z)+2.5));
{const _co139=collide;collide=function(){if(sky139Up()){for(const s of SKY.sol){if(SKY.stand==='isl')pushOut(s.x,s.z,s.r);}player.x=clamp(player.x,-84,84);player.z=clamp(player.z,-84,84);return;}_co139();};}
/* ---- 만들기 ---- */
function skyMat(c,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:0.85},o||{}));}
function skyBuild(){SKY.caps.length=0;SKY.sol.length=0;SKY.obj.length=0;const g=new T.Group();g.name='sky139';
  const top=SKYV.y,cx=SKYV.x,cz=SKYV.z,r=SKYV.r;
  /* 구름 섬: 아랫면 구름 덩이 + 윗면 잔디 */
  {const N=QL===0?46:72,im=new T.InstancedMesh(new T.SphereGeometry(1,14,10),skyMat(0xffffff,{emissive:0xe8e4ff,emissiveIntensity:0.25,roughness:1}),N),m4=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),sc=new T.Vector3();let k=0;
    for(let i=0;i<N;i++){const a=i/N*6.283*3.7,rr=i<N*0.55?r*(0.98+0.12*Math.sin(i*1.7)):r*Math.sqrt((i%13)/13)*0.85,yy=i<N*0.55?top-0.6+Math.sin(i*2.3)*0.4:top-2.2-((i*7)%5)*0.55;
      v.set(cx+Math.cos(a)*rr,yy,cz+Math.sin(a)*rr);const s=i<N*0.55?R(1.6,2.4):R(2.6,4.2);sc.set(s,s*0.62,s);m4.compose(v,q,sc);im.setMatrixAt(k++,m4);}
    im.count=k;im.instanceMatrix.needsUpdate=true;im.frustumCulled=false;g.add(im);}
  const lawn=new T.Mesh(new T.CylinderGeometry(r-0.2,r-0.9,0.8,48),[skyMat(0xf2f6ff),skyMat(0xbff0cf),skyMat(0xf2f6ff)]);lawn.position.set(cx,top-0.4,cz);lawn.receiveShadow=true;g.add(lawn);
  /* 통통 버섯 계단: 땅 → 하늘 마을 가장자리 */
  {const [sx,sz]=landPt19(-40,-36,12),sy=gT139(sx,sz),ud=Math.hypot(sx-cx,sz-cz)||1,ax=cx+(sx-cx)/ud*(r+7),az=cz+(sz-cz)/ud*(r+7),N=8,CAPC=[0xff6a8a,0xc070e0,0xff9a5a,0x6ab0ff,0xff7ac8,0x8a7aff,0x6ad0b0,0xffb04a];
    const a0=Math.atan2(sz-az,sx-ax),rr0=Math.hypot(sx-ax,sz-az),stp=(Math.PI*3)/(N-1);
    for(let i=0;i<N;i++){const t=i/N,a=a0+i*stp,rr=lerp(rr0,5.5,Math.min(1,i/2)),x=i===0?sx:ax+Math.cos(a)*rr,z=i===0?sz:az+Math.sin(a)*rr,y=i===0?sy+0.55:lerp(sy+0.55,top-1.2,t+0.09);
      const cap=new T.Group();cap.position.set(x,y,z);const c=CAPC[i%8];
      const cm=new T.Mesh(new T.SphereGeometry(1.7,22,12,0,6.283,0,Math.PI/2),skyMat(c,{emissive:c,emissiveIntensity:0.18}));cm.scale.y=0.42;cap.add(cm);
      const gl=new T.Mesh(new T.CircleGeometry(1.68,24),skyMat(0xfbe6d6));gl.rotation.x=Math.PI/2;gl.position.y=-0.01;cap.add(gl);
      for(let k=0;k<6;k++){const aa=k/6*6.283+i,dd=new T.Mesh(new T.SphereGeometry(0.2,10,6),new T.MeshBasicMaterial({color:0xffffff}));dd.position.set(Math.cos(aa)*0.95,0.52,Math.sin(aa)*0.95);dd.scale.y=0.35;cap.add(dd);}
      if(i===0){const st=new T.Mesh(new T.CylinderGeometry(0.5,0.65,0.8,14),skyMat(0xfff4e2));st.position.y=-0.4;cap.add(st);}
      else{const sp=new T.Mesh(new T.SphereGeometry(0.5,10,8),new T.MeshBasicMaterial({color:c,transparent:true,opacity:0.35,depthWrite:false}));sp.position.y=-0.35;sp.scale.set(1.6,0.6,1.6);cap.add(sp);}
      g.add(cap);SKY.caps.push({x,z,y:y+0.7,r:1.55,o:cap,base:y,ph:i*0.7});}
    const tx=new T.MeshStandardMaterial({map:boardTex('☁️ 하늘 마을 가는 길',0,560,110),roughness:0.8}),sd=skyMat(0xf6eaff),b=new T.Group(),bx=sx+2.4,bz=sz+0.6;b.position.set(bx,gT139(bx,bz),bz);b.rotation.y=Math.atan2(sx-bx,sz-bz)+Math.PI;
    const p=new T.Mesh(new T.CylinderGeometry(0.06,0.07,1.8,8),sd);p.position.y=0.9;b.add(p);const bd=new T.Mesh(new T.BoxGeometry(2.3,0.48,0.07),[sd,sd,sd,sd,tx,tx]);bd.position.y=1.8;b.add(bd);g.add(b);}
  const aE=SKY.caps.length?Math.atan2(SKY.caps[SKY.caps.length-1].z-cz,SKY.caps[SKY.caps.length-1].x-cx):0;
  /* 무지개 분수 */
  {const b=new T.Mesh(new T.CylinderGeometry(1.9,2.1,0.55,28),skyMat(0xf6f0ff));b.position.set(cx,top+0.27,cz);g.add(b);
    const w=new T.Mesh(new T.CylinderGeometry(1.65,1.65,0.12,28),skyMat(0x9cf2ff,{emissive:0x5ad8ff,emissiveIntensity:0.5,roughness:0.2}));w.position.set(cx,top+0.5,cz);g.add(w);
    const RBc=[0xff6a7a,0xffa850,0xfff070,0x7af08a,0x6ac0ff,0xa080ff];RBc.forEach((c,i)=>{const m=new T.Mesh(new T.CylinderGeometry(0.05,0.08,1.8+i*0.15,8),new T.MeshBasicMaterial({color:c,transparent:true,opacity:0.75}));const a=i/6*6.283;m.position.set(cx+Math.cos(a)*0.3,top+1.3,cz+Math.sin(a)*0.3);m.rotation.set(Math.sin(a)*0.25,0,-Math.cos(a)*0.25);g.add(m);});
    const ball=new T.Mesh(new T.SphereGeometry(0.32,16,12),new T.MeshBasicMaterial({color:0xfff6d8}));ball.position.set(cx,top+2.4,cz);g.add(ball);SKY.obj.push({o:ball,k:'bob',y:top+2.4});SKY.sol.push({x:cx,z:cz,r:2.4});}
  /* 구름 집 5채(분수 둘레, 문이 가운데를 봐요) */
  const HC=[0xffd6ec,0xd6e8ff,0xfff1c8,0xdaf7e6,0xeadcff];
  for(let i=0;i<5;i++){const a=i/5*6.283+0.9,x=cx+Math.cos(a)*9.4,z=cz+Math.sin(a)*9.4,h=new T.Group();h.position.set(x,top,z);h.rotation.y=Math.atan2(cx-x,cz-z);
    const d=new T.Mesh(new T.SphereGeometry(2.1,22,14,0,6.283,0,Math.PI/2),skyMat(HC[i]));d.scale.y=1.15;h.add(d);
    const base=new T.Mesh(new T.CylinderGeometry(2.15,2.2,0.5,22),skyMat(0xffffff));base.position.y=0.15;h.add(base);
    const door=new T.Mesh(new T.CylinderGeometry(0.55,0.55,0.12,16,1,false,0,Math.PI),skyMat(0x9a6ad0));door.rotation.set(Math.PI/2,0,Math.PI/2);door.scale.set(1,1,1.6);door.position.set(0,0.02,2.02);h.add(door);
    const dr=new T.Mesh(new T.BoxGeometry(1.1,1.0,0.1),skyMat(0x9a6ad0));dr.position.set(0,0.5,2.05);h.add(dr);
    const win=new T.Mesh(new T.CircleGeometry(0.35,18),new T.MeshBasicMaterial({color:0xfff2b0}));win.position.set(1.0,1.35,1.62);win.rotation.y=0.55;h.add(win);
    for(let k=0;k<3;k++){const p=new T.Mesh(new T.SphereGeometry(0.45-k*0.08,12,8),skyMat(0xffffff,{roughness:1}));p.position.set(-0.8+k*0.25,2.35+k*0.35,-0.4);h.add(p);}
    g.add(h);SKY.sol.push({x,z,r:2.6});}
  /* 등불 */
  for(let i=0;i<8;i++){const a=i/8*6.283,x=cx+Math.cos(a)*5.6,z=cz+Math.sin(a)*5.6;const p=new T.Mesh(new T.CylinderGeometry(0.06,0.08,1.5,8),skyMat(0xf6f0ff));p.position.set(x,top+0.75,z);g.add(p);
    const l=new T.Mesh(new T.SphereGeometry(0.2,12,8),new T.MeshBasicMaterial({color:FCOL[i%6]}));l.position.set(x,top+1.6,z);g.add(l);}
  /* 요정 날개 나무: 받침 + 큰 날개 두 장 + 빛 구슬 */
  {const a=(Math.round((aE+0.5)/0.7854-0.5)+0.5)*0.7854,x=cx+Math.cos(a)*5.4,z=cz+Math.sin(a)*5.4,s=new T.Group();s.position.set(x,top,z);s.rotation.y=Math.atan2(cx-x,cz-z);
    const ped=new T.Mesh(new T.CylinderGeometry(0.7,0.9,0.9,18),skyMat(0xf6f0ff));ped.position.y=0.45;s.add(ped);
    for(const sd of[-1,1]){const w=new T.Group();w.position.set(sd*0.15,1.5,0);for(let k=0;k<4;k++){const f=new T.Mesh(new T.SphereGeometry(1,14,10),skyMat(k%2?0xfff8ff:0xe8f6ff,{emissive:0xc8d8ff,emissiveIntensity:0.35}));f.scale.set(0.12,0.5-k*0.06,1.1-k*0.15);f.position.set(sd*(0.5+k*0.28),0.2+k*0.18,-0.1);f.rotation.set(0,sd*0.5,sd*(0.6+k*0.15));w.add(f);}s.add(w);SKY.obj.push({o:w,k:'flap',sd});}
    const orb=new T.Mesh(new T.SphereGeometry(0.3,16,12),new T.MeshBasicMaterial({color:0xfff6c8}));orb.position.y=1.5;s.add(orb);SKY.obj.push({o:orb,k:'bob',y:1.5});
    g.add(s);SKY.shrine={x,z};SKY.sol.push({x,z,r:1.2});}
  /* 무지개 미끄럼틀: 문(섬 가장자리) → 빙글빙글 → 땅 */
  {const ga=aE+Math.PI,gx=cx+Math.cos(ga)*(r-1.0),gz=cz+Math.sin(ga)*(r-1.0);SKY.gate={x:gx,z:gz,a:ga};
    const RBc=[0xff6a7a,0xffa850,0xfff070,0x7af08a,0x6ac0ff,0xa080ff];
    const arch=new T.Group();arch.position.set(gx,top,gz);arch.rotation.y=Math.atan2(Math.cos(ga),Math.sin(ga));RBc.forEach((c,i)=>{const m=new T.Mesh(new T.TorusGeometry(1.7-i*0.12,0.07,6,24,Math.PI),new T.MeshBasicMaterial({color:c}));arch.add(m);});g.add(arch);
    const [lx,lz]=landPt19(cx+Math.cos(ga)*(r+10),cz+Math.sin(ga)*(r+10),16),ly=gT139(lx,lz)+0.35;const pts=[];const N=10;
    for(let i=0;i<=N;i++){const t=i/N,ang=ga+t*6.283,rr=r+2.5+t*7,px=i===0?gx+Math.cos(ga)*1.6:lerp(cx+Math.cos(ang)*rr,lx,smooth(0.55,1,t)),pz=i===0?gz+Math.sin(ga)*1.6:lerp(cz+Math.sin(ang)*rr,lz,smooth(0.55,1,t));
      pts.push(new T.Vector3(px,lerp(top-0.1,ly,Math.pow(t,0.95)),pz));}
    const curve=new T.CatmullRomCurve3(pts);SKY.curve=curve;SKY.land={x:lx,z:lz};
    const tg=new T.TubeGeometry(curve,220,0.7,10,false),col=new Float32Array(tg.attributes.position.count*3),cc=new T.Color();
    const seg=11;for(let i=0;i<tg.attributes.position.count;i++){const u=Math.floor(i/seg)/220;cc.setHSL((u*3)%1,0.75,0.68);col[i*3]=cc.r;col[i*3+1]=cc.g;col[i*3+2]=cc.b;}
    tg.setAttribute('color',new T.BufferAttribute(col,3));const tube=new T.Mesh(tg,new T.MeshStandardMaterial({vertexColors:true,roughness:0.5,transparent:true,opacity:0.78,side:T.DoubleSide,depthWrite:false}));g.add(tube);}
  /* 팻말 */
  {const tx=new T.MeshStandardMaterial({map:boardTex('☁️ 하늘 마을',0,480,110),roughness:0.8}),sd=skyMat(0xf6eaff);const a=aE-0.5,x=cx+Math.cos(a)*(r-2.2),z=cz+Math.sin(a)*(r-2.2),b=new T.Group();b.position.set(x,top,z);b.rotation.y=Math.atan2(cx-x,cz-z);
    const p=new T.Mesh(new T.CylinderGeometry(0.06,0.07,1.6,8),sd);p.position.y=0.8;b.add(p);const bd=new T.Mesh(new T.BoxGeometry(2.0,0.46,0.07),[sd,sd,sd,sd,tx,tx]);bd.position.y=1.65;b.add(bd);g.add(b);}
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;}});world.add(g);SKY.isl=g;SKY.built++;}
/* ---- 움직임 ---- */
function skyBoing(i){try{tone(220+i*40,0,0.28,'sine',0.14,520+i*60);tone(660+i*50,0.05,0.12,'triangle',0.05);vib(18);}catch(e){}}
function skyStartBounce(i){const A=SKY.caps[i],B=i+1<SKY.caps.length?SKY.caps[i+1]:null;
  const to=B?{x:B.x,y:B.y,z:B.z}:(()=>{const a=Math.atan2(A.z-SKYV.z,A.x-SKYV.x);return {x:SKYV.x+Math.cos(a)*(SKYV.r-2.4),y:SKYV.y,z:SKYV.z+Math.sin(a)*(SKYV.r-2.4)};})();
  SKY.anim={k:'bounce',t:0,d:0.85,from:{x:player.x,y:SKY.py,z:player.z},to,i:i+1,hh:2.2};skyBoing(i);SKY.bounce++;
  try{cBurst('spark',_cv.set(player.x,SKY.py,player.z),8,0.6);}catch(e){}}
function skyArrive(){SKY.stand='isl';const g=save.sky139;g.visit++;persist();sfx('rare');
  toast(g.visit<=1?'☁️ 하늘 마을에 왔어요! 요정 날개 나무에 가 보세요. 무지개 문으로 들어가면 미끄럼틀로 내려가요':'☁️ 하늘 마을이에요! 무지개 문은 미끄럼틀이에요',4);achSoon();}
function skyStartSlide(){SKY.anim={k:'slide',t:0,d:4.6};SKY.stand=null;SKY.slide++;save.sky139.slide++;persist();
  try{tone(880,0,1.4,'sine',0.08,330);noise(1.6,1200,0.06,'bandpass',400);}catch(e){}toast('🌈 무지개 미끄럼틀 출발~!',2.2);}
function skyGrantWing(){const g=save.sky139;if(g.wing)return;g.wing=1;persist();sfx('rare');vib([30,40,60]);
  toast('🪽 요정 날개를 받았어요! 신비한 세계에서는 오른쪽 \'날기\' 버튼(F 키)으로 하늘을 날아요. 위를 보며 가면 올라가고, 아래를 보면 내려가요',5.2);flyBtn139();achSoon();}
function skyFlyToggle(){if(!FAIRY.on||!save.sky139.wing||SKY.anim||cine||paused())return;
  if(!SKY.fly){const base=SKY.stand!==null?SKY.py:gT139(player.x,player.z);SKY.fly=true;SKY.stand=null;SKY.py=base+0.6;SKY.lx=player.x;SKY.lz=player.z;save.sky139.fly++;persist();
    try{tone(330,0,0.5,'sine',0.1,880);noise(0.5,1600,0.05,'bandpass',600);}catch(e){}tip('fly139','🪽 날고 있어요! 위를 보며 앞으로 가면 높이, 아래를 보면 낮게 날아요. 다시 누르면 내려앉아요');}
  else skyLand();flyBtn139();}
function skyLand(){SKY.fly=false;const onIsl=Math.hypot(player.x-SKYV.x,player.z-SKYV.z)<SKYV.r-0.8&&SKY.py>SKYV.y-1.2;
  const ty=onIsl?SKYV.y:gT139(player.x,player.z);SKY.anim={k:'land',t:0,d:clamp(Math.abs(SKY.py-ty)/9,0.35,2.4),from:{x:player.x,y:SKY.py,z:player.z},to:{x:player.x,y:ty,z:player.z},isl:onIsl};flyBtn139();}
function skyFrame(dt){if(!FAIRY.on||!SKY.isl){if(SKY.fly||SKY.stand!==null||SKY.anim)skyReset();return;}
  for(const c of SKY.caps)c.o.position.y=c.base+Math.sin(now*1.3+c.ph)*0.12;
  for(const o of SKY.obj){if(o.k==='bob')o.o.position.y=o.y+Math.sin(now*2)*0.12;else if(o.k==='flap')o.o.rotation.y=o.sd*(0.2+0.25*Math.sin(now*2.4));}
  if(paused())return;
  const A=SKY.anim;if(A){A.t+=dt;const k=Math.min(1,A.t/A.d);
    if(A.k==='bounce'||A.k==='land'){const e=A.k==='land'?1-Math.pow(1-k,2):k;player.x=lerp(A.from.x,A.to.x,e);player.z=lerp(A.from.z,A.to.z,e);SKY.py=lerp(A.from.y,A.to.y,e)+(A.hh?Math.sin(Math.PI*k)*A.hh:0);
      if(k>=1){SKY.anim=null;if(A.k==='land'){SKY.stand=A.isl?'isl':null;try{tone(180,0,0.15,'sine',0.08,120);}catch(e){}}else if(A.i>=SKY.caps.length)skyArrive();else{SKY.stand=A.i;SKY.wait=0.35;}}}
    else if(A.k==='slide'){const e=k<0.15?k*k/0.3:k>0.9?1-(1-k)*(1-k)/0.2:0.075+(k-0.15)*(0.85/0.75);const u=clamp(e,0,1),p=SKY.curve.getPointAt(u),t=SKY.curve.getTangentAt(u);
      player.x=p.x;player.z=p.z;SKY.py=p.y+0.15;player.yaw=Math.atan2(-t.x,-t.z);player.pitch=lerp(player.pitch,-0.25,dt*3);
      if(k>=1){SKY.anim=null;SKY.stand=null;SKY.py=gT139(player.x,player.z);player.pitch=0;toast('쭈욱~ 땅에 내려왔어요! 통통 버섯 계단으로 또 올라갈 수 있어요',3);}}
    return;}
  if(SKY.fly){const gy=gT139(player.x,player.z),mv=clamp((player.speed||0)/4.4,0,1);
    player.x+=(player.x-SKY.lx)*0.8;player.z+=(player.z-SKY.lz)*0.8;player.x=clamp(player.x,-84,84);player.z=clamp(player.z,-84,84);
    SKY.py+=Math.sin(player.pitch)*7.5*mv*dt+Math.sin(now*2)*0.15*dt;
    const dIs=Math.hypot(player.x-SKYV.x,player.z-SKYV.z);
    if(dIs<SKYV.r-0.3&&SKY.py<SKYV.y&&SKY.py>SKYV.y-3.2)SKY.py=SKYV.y-3.2;
    SKY.py=clamp(SKY.py,gy+0.45,52);SKY.lx=player.x;SKY.lz=player.z;SKY.flyT+=dt;
    if(dIs<SKYV.r-0.8&&SKY.py<SKYV.y+0.35&&SKY.py>=SKYV.y-0.2&&Math.sin(player.pitch)<0){SKY.fly=false;SKY.py=SKYV.y;SKY.stand='isl';flyBtn139();}
    return;}
  if(SKY.stand==='isl'){SKY.py=SKYV.y;const dx=player.x-SKYV.x,dz=player.z-SKYV.z,d=Math.hypot(dx,dz);
    const G=SKY.gate;if(G&&Math.hypot(player.x-G.x,player.z-G.z)<1.3){skyStartSlide();return;}
    if(d>SKYV.r-1.0){player.x=SKYV.x+dx/d*(SKYV.r-1.0);player.z=SKYV.z+dz/d*(SKYV.r-1.0);}
    if(SKY.shrine&&!save.sky139.wing&&Math.hypot(player.x-SKY.shrine.x,player.z-SKY.shrine.z)<2.8)skyGrantWing();return;}
  if(typeof SKY.stand==='number'){const c=SKY.caps[SKY.stand],d=Math.hypot(player.x-c.x,player.z-c.z);SKY.py=c.o.position.y+0.7;
    if(SKY.stand===0&&d>c.r+0.2){SKY.stand=null;return;}
    if(d>c.r-0.3){player.x=c.x+(player.x-c.x)/d*(c.r-0.3);player.z=c.z+(player.z-c.z)/d*(c.r-0.3);}
    SKY.wait-=dt;if(SKY.wait<=0)skyStartBounce(SKY.stand);return;}
  /* 땅: 첫 발판에 올라서면 */
  const c0=SKY.caps[0];if(c0&&Math.hypot(player.x-c0.x,player.z-c0.z)<1.25&&!RIDE.on){SKY.stand=0;SKY.wait=0.5;SKY.py=c0.o.position.y+0.7;tip('cap139','통통 버섯이에요! 가만히 있으면 하늘 마을까지 통통 올라가요');}}
function skyReset(){SKY.fly=false;SKY.stand=null;SKY.anim=null;flyBtn139();}
/* ---- 날기 버튼 ---- */
{const st=document.createElement('style');st.textContent=`#fly139{position:fixed;right:calc(22px + var(--safe-area-inset-right,env(safe-area-inset-right)));bottom:calc(212px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));width:64px;height:64px;border-radius:50%;border:0;background:#f4ecff;color:#5a3a9a;font:13px/1.05 'Jua',sans-serif;box-shadow:0 4px 0 #b9a2e0,0 6px 12px #0003;pointer-events:auto;display:none;z-index:4;padding:0}
#fly139 b{display:block;font-size:26px;line-height:1.05}#fly139.on{background:#ffd86a;color:#6a4400;box-shadow:0 4px 0 #c9a02a,0 6px 12px #0003}body.fly139 #fly139{display:block}
body.fly139 #bRide{display:none!important}@media (max-height:440px){#fly139{bottom:calc(206px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));width:58px;height:58px}#fly139 b{font-size:22px}}
body.bino134 #fly139,body.inHome #fly139,body.digOn #fly139{display:none!important}`;document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend','<button class="hud" id="fly139" aria-label="날기"><b>🪽</b><span>날기</span></button>');
  $('#fly139').addEventListener('click',e=>{e.stopPropagation();skyFlyToggle();});
  addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&FAIRY.on&&save.sky139.wing)skyFlyToggle();});}
function flyBtn139(){const show=FAIRY.on&&!!save.sky139.wing&&!!REG;document.body.classList.toggle('fly139',show);const b=$('#fly139');if(!b)return;b.classList.toggle('on',SKY.fly);b.querySelector('span').textContent=SKY.fly?'내리기':'날기';b.setAttribute('aria-label',SKY.fly?'내려앉기':'날기');}
/* ---- 연결 ---- */
{const _br139=buildRegion;buildRegion=function(id,a){SKY.isl=null;SKY.fly=false;SKY.stand=null;SKY.anim=null;const r=_br139(id,a);try{if(FAIRY.on){skyBuild();tip('sky139a','버섯 숲 끝 \'통통 버섯 계단\'에 올라서면 구름 위 하늘 마을까지 올라가요! 지도에 분홍 점으로 보여요');}}catch(e){err139(e);}flyBtn139();return r;};}
{const _dm139=drawMini;drawMini=function(){_dm139();if(!FAIRY.on||!SKY.caps.length)return;try{const Wd=mini.width,S=2.2,cx=Wd/2,lim=Wd/2-8;mctx.save();mctx.beginPath();mctx.arc(cx,cx,Wd/2,0,7);mctx.clip();
  const c=SKY.caps[0];let px=(c.x-player.x)*S,pz=(c.z-player.z)*S;const d=Math.hypot(px,pz);if(d>lim){px*=lim/d;pz*=lim/d;}mctx.fillStyle='#ff6ab0';mctx.strokeStyle='#fff';mctx.lineWidth=2;mctx.beginPath();mctx.arc(cx+px,cx+pz,5,0,7);mctx.fill();mctx.stroke();
  let ix=(SKYV.x-player.x)*S,iz=(SKYV.z-player.z)*S;if(Math.hypot(ix,iz)<lim+SKYV.r*S){mctx.strokeStyle='rgba(255,255,255,.8)';mctx.setLineDash([4,3]);mctx.beginPath();mctx.arc(cx+ix,cx+iz,SKYV.r*S,0,7);mctx.stroke();mctx.setLineDash([]);}mctx.restore();}catch(e){}};}
{const _rr139=renderer.render.bind(renderer);let t139=performance.now();renderer.render=function(s,c){if(s===scene&&c===camera){const t=performance.now(),dt=Math.min(0.5,(t-t139)/1000);t139=t;
  try{skyFrame(dt);if(FAIRY.on&&(SKY.fly||SKY.stand!==null||SKY.anim)){camera.position.y=SKY.py+EYE+(SKY.fly?Math.sin(now*2)*0.05:0);}}catch(e){err139(e);}}return _rr139(s,c);};}
A13('sky1',3,'구름 위 산책','하늘 마을에 가 보기',()=>save.sky139.visit,1,{c:300,s:8});
A13('wing1',3,'요정 날개','요정 날개로 하늘 날기',()=>save.sky139.fly,1,{c:400,s:10});
if(window.__dbg)Object.assign(window.__dbg,{SKY,SKYV,skyFlyToggle,gT139});
