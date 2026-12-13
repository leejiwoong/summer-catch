/* ================= v1.37.0 손에 닿는 세상: 풀·나무 흔들림 · 돌 충돌 · 집 문 열고 닫기 · 신비한 세계 버섯 =================
   지웅님 피드백(통화): "나무나 풀을 지나갈 때 흔들리고, 돌에 부딪히게", "신비한 세계 무지개 근처 버섯 같은 모델 퀄리티", "집에 들어갈 때 문이 열리고 닫히게".
   1) 풀: 발밑과 지나가는 자리의 풀이 몸을 피해 눕혀져요(풀 셰이더에 플레이어 위치).
   2) 덤불·나무 잎: 덤불 속을 지나가면 잎이 바스락 흔들리고, 나무에 부딪히거나 장대로 휘저으면 나무 위 잎 전체가 흔들리며 잎이 떨어져요.
   3) 충돌: 들출 수 있는 돌(들고 있지 않을 때)과 사막 돌기둥에 부딪혀요.
   4) 집 문: 마을 집에 들어갈 때 바깥 나무 문이 열리고, 안에서는 미닫이문이 닫혀요. 나갈 때 미닫이문이 열리고, 밖으로 나오면 나무 문이 닫혀요.
   5) 신비한 세계 버섯: 둥근 갓·주름·턱받이·점무늬·빛나는 점·아기 버섯·요정 고리로 새로 만들어요.
   저장: 새 칸 없음(저장 v13 그대로). */
const S136={grass:0,leaf:0,shk:0,mush:0,doorOut:0,doorIn:0,err:null,lastTree:null};
function err136(e){if(!S136.err){S136.err=String(e&&e.stack||e).slice(0,1200);console.warn('v136',e);}}
const U136={pl:{value:new T.Vector4(0,0,0,0)},tr:{value:new T.Vector4(0,0,0,-99)},t:{value:0}};
const GL136_HEAD='uniform vec4 uPl136;uniform vec4 uTr136;uniform float uT136;\n';
const GL136_GRASS='#ifdef USE_INSTANCING\n{vec3 ip=instanceMatrix[3].xyz;vec2 dv=ip.xz-uPl136.xy;float d=length(dv);float k=(1.0-smoothstep(0.3,1.3,d))*(0.55+0.45*uPl136.z);'+
  'if(k>0.001&&abs(ip.y-uPl136.w)<1.2){vec2 dir=d>0.001?dv/d:vec2(0.0,1.0);vec3 ld=normalize(transpose(mat3(instanceMatrix))*vec3(dir.x,0.0,dir.y));float b=max(position.y,0.0);transformed+=ld*b*k*0.9;transformed.y-=b*k*0.4;}}\n#endif\n';
const GL136_LEAF='#ifdef USE_INSTANCING\n{vec3 ip=instanceMatrix[3].xyz;float dp=length(ip.xz-uPl136.xy);float s=(1.0-smoothstep(0.5,1.7,dp))*uPl136.z*(1.0-step(1.8,ip.y-uPl136.w));'+
  'float dt=uT136-uTr136.w;float dr=length(ip.xz-uTr136.xy);s+=(1.0-smoothstep(uTr136.z*0.6,uTr136.z,dr))*exp(-dt*1.8)*step(0.0,dt)*1.4;'+
  'if(s>0.001){float ph=ip.x*1.3+ip.z*0.7+ip.y;transformed+=vec3(sin(uT136*12.0+ph),sin(uT136*8.0+ph*1.7)*0.4,cos(uT136*10.0+ph))*0.08*s;}}\n#endif\n';
function sh136(mt,kind){if(!mt||mt.userData.s136)return false;mt.userData.s136=kind;const ob=mt.onBeforeCompile,ok=mt.customProgramCacheKey;
  mt.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);sh.uniforms.uPl136=U136.pl;sh.uniforms.uTr136=U136.tr;sh.uniforms.uT136=U136.t;
    if(sh.vertexShader.indexOf('#include <project_vertex>')<0)return;
    sh.vertexShader=GL136_HEAD+sh.vertexShader.replace('#include <project_vertex>',(kind==='g'?GL136_GRASS:GL136_LEAF)+'#include <project_vertex>');};
  mt.customProgramCacheKey=function(){return (ok?ok.call(this):'')+'|s136'+kind;};mt.needsUpdate=true;return true;}
function sh136Scan(){if(!world)return;try{world.traverse(o=>{if(!o.isInstancedMesh||!o.material||Array.isArray(o.material))return;const m=o.material;
    if(m===leafCardMat){if(sh136(m,'l'))S136.leaf++;return;}
    if(m.isMeshPhongMaterial&&m.flatShading&&m.vertexColors){if(sh136(m,'l'))S136.leaf++;return;}
    if(m.userData.g16||(typeof m.onBeforeCompile==='function'&&/gust/.test(String(m.onBeforeCompile)))){if(sh136(m,'g'))S136.grass++;}});}catch(e){err136(e);}}
/* 떨어지는 잎 */
const LF136={pts:null,a:[],n:48};
function lf136Init(){const g=new T.BufferGeometry(),p=new Float32Array(LF136.n*3).fill(-999);g.setAttribute('position',new T.BufferAttribute(p,3));
  const m=new T.PointsMaterial({map:leafTex,color:0x8acb5a,size:0.16,transparent:true,alphaTest:0.3,depthWrite:false});LF136.pts=new T.Points(g,m);LF136.pts.frustumCulled=false;scene.add(LF136.pts);
  for(let i=0;i<LF136.n;i++)LF136.a.push({t:9,x:0,y:-999,z:0,ph:0});}
function lf136Drop(t,n){if(!LF136.pts)lf136Init();const top=t.y+(t.H||3)+1.2*(t.s||1),rad=1.6*(t.s||1);let k=0;
  for(const L of LF136.a){if(L.t<3.2)continue;const a=R(0,6.28),r=R(0.2,rad);L.x=t.x+Math.cos(a)*r;L.z=t.z+Math.sin(a)*r;L.y=top+R(-0.8,0.5);L.t=0;L.ph=R(0,6.28);if(++k>=n)break;}}
function lf136Frame(dt){if(!LF136.pts)return;const p=LF136.pts.geometry.attributes.position;let any=false;
  LF136.a.forEach((L,i)=>{if(L.t<3.2){L.t+=dt;L.y-=dt*0.75;L.x+=Math.sin(now*2.3+L.ph)*dt*0.5;L.z+=Math.cos(now*1.9+L.ph)*dt*0.35;const g=heightAt(L.x,L.z);if(L.y<g+0.03)L.y=g+0.03;any=true;p.setXYZ(i,L.x,L.y,L.z);}else p.setXYZ(i,0,-999,0);});
  p.needsUpdate=true;LF136.pts.visible=any&&!HOME.on;}
function shake136(t,big){if(!t)return;const rad=2.4*(t.s||1)*(t.giant?1.9:t.kind==='big'?1.7:t.kind==='oak'?1.3:1.1);U136.tr.value.set(t.x,t.z,rad,now);S136.shk++;S136.lastTree=t;
  try{noise(0.55,2400,big?0.16:0.11,'bandpass',700);}catch(e){}lf136Drop(t,big?14:8);
  /* 나무에 있던 친구는 놀라요(날 수 있는 친구는 날아오르고, 앉은 친구는 툭 떨어져 어질어질) */
  if(big)for(const c of creatures){if(c.gone||c.stun>0)continue;const d=Math.hypot(c.pos.x-t.x,c.pos.z-t.z);if(d>rad)continue;if(c.pos.y<heightAt(c.pos.x,c.pos.z)+1.2)continue;
    if(c.sp.mode==='fly'&&c.state==='fly'){try{startleFly(c);}catch(e){}}}}
/* 매 프레임: 플레이어 위치 → 셰이더, 나무에 부딪히면 흔들기 */
function s136Frame(dt){U136.t.value=now;const sp=Math.min(1,(player.speed||0)/1.6);
  if(HOME.on||(typeof RIDE!=='undefined'&&RIDE.on&&RIDE.id&&VEH[RIDE.id]&&VEH[RIDE.id].water)){U136.pl.value.set(9999,9999,0,0);}
  else U136.pl.value.set(player.x,player.z,sp,heightAt(player.x,player.z));
  if(!HOME.on&&sp>0.25&&!cine){let best=null,bd=1e9;for(const t of W.trees){const d=Math.hypot(t.x-player.x,t.z-player.z)-(t.rb||0.4);if(d<bd){bd=d;best=t;}}
    if(best&&bd<0.75&&!(now<(best.c136||0))){best.c136=now+2.2;shake136(best,true);}}
  lf136Frame(dt);}
/* 장대로 휘저으면 가장 가까운 나무가 흔들려요 */
{const _sp136=swingPole;swingPole=function(){_sp136();try{const reach=4+gadLv('pole')*1.2+1.5;let tr=null,td=reach;for(const t of W.trees){const d=Math.hypot(t.x-player.x,t.z-player.z);if(d<td){td=d;tr=t;}}if(tr)shake136(tr,true);}catch(e){err136(e);}};}

/* ---- 3) 충돌: 들출 수 있는 돌 · 사막 돌기둥 ---- */
{const _co136=collide;collide=function(){_co136();try{for(const s of W.stones){if(s.lift>0||!s.mesh||!s.mesh.visible)continue;if(Math.abs(s.x-player.x)>1.2||Math.abs(s.z-player.z)>1.2)continue;const m=(s.r||0.4)*0.75+0.22,dx=player.x-s.x,dz=player.z-s.z,d=Math.hypot(dx,dz);if(d>=m)continue;if(d<0.01){player.x=s.x-Math.sin(player.yaw)*m;player.z=s.z-Math.cos(player.yaw)*m;}else pushOut(s.x,s.z,m);}}catch(e){err136(e);}};}
{const _pp136=propPillar;propPillar=function(x,z,hh,i){_pp136(x,z,hh,i);try{W.solids.push({x,z,hx:0.36,hz:0.36,ry:0});}catch(e){}};}

/* ---- 4) 집 문 ---- */
const DR136={an:[],dark:null};
function dr136Anim(o,prop,to,d,after){DR136.an=DR136.an.filter(a=>!(a.o===o&&a.prop===prop));DR136.an.push({o,prop,from:prop==='ry'?o.rotation.y:o.position.x,to,t0:performance.now(),d,after});}
function dr136Frame(dt){for(let i=DR136.an.length-1;i>=0;i--){const a=DR136.an[i];const k=Math.min(1,(performance.now()-a.t0)/1000/a.d),e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2,v=a.from+(a.to-a.from)*e;
    if(a.prop==='ry')a.o.rotation.y=v;else a.o.position.x=v;if(k>=1){DR136.an.splice(i,1);if(a.after)try{a.after();}catch(e){err136(e);}}}}
function creak136(open){try{tone(open?170:230,0,open?0.32:0.12,'sawtooth',0.025,open?260:120);noise(open?0.25:0.08,open?600:300,open?0.05:0.14,'lowpass',200);}catch(e){}}
{const _ph136=propHouse;propHouse=function(x,z,ry,roof){const n0=world.children.length;_ph136(x,z,ry,roof);try{
  const g=world.children[world.children.length-1],rec=HOMES[HOMES.length-1];if(!g||world.children.length<=n0||!rec||rec.type!=='house')return;
  const dm=g.children.find(m=>m.geometry&&m.geometry.parameters&&Math.abs(m.geometry.parameters.width-1.2)<0.01&&Math.abs(m.geometry.parameters.height-2.1)<0.01);if(!dm)return;
  const piv=new T.Group();piv.position.set(dm.position.x-0.6,dm.position.y,dm.position.z+0.01);g.add(piv);dm.position.set(0.6,0,0);piv.add(dm);
  const dk=new T.Mesh(new T.PlaneGeometry(1.14,2.04),new T.MeshBasicMaterial({color:0x1a120c}));dk.position.set(piv.position.x+0.6,piv.position.y,piv.position.z-0.02);g.add(dk);
  rec.door136=piv;S136.doorOut++;}catch(e){err136(e);}};}
const DOOR136={busy:false,out:null};
{const _he136=homeEnter;homeEnter=function(rec){if(DOOR136.busy)return;if(!rec||rec.type!=='house'||!rec.door136||HOME.on||cine||ANOM.on)return _he136(rec);
  DOOR136.busy=true;creak136(true);dr136Anim(rec.door136,'ry',-1.35,0.5,()=>{DOOR136.busy=false;if(!HOME.on&&!cine)_he136(rec);});};}
{const _hl136=homeLeave;homeLeave=function(now0){if(now0||!HOME.on||!HOME.I||!HOME.I.d136||DOOR136.busy)return _hl136(now0);
  const H=HOME.I,rec=HOME.rec;DOOR136.busy=true;creak136(true);
  for(const m of H.d136)dr136Anim(m,'x',m.userData.x136+1.25,0.45,m===H.d136[0]?()=>{DOOR136.busy=false;if(!HOME.on||HOME.I!==H)return;DOOR136.out=rec;_hl136(now0);}:null);};}
/* 집 안: 들어오면 미닫이문을 찾아 열린 채로 두었다가 스르륵 닫아요 */
function din136(H){const D2=3;const L=[];H.G.children.forEach(m=>{if(!m.isMesh||!m.geometry||!m.geometry.parameters)return;const p=m.geometry.parameters;
    if(Math.abs(m.position.x)<0.7&&m.position.z>D2-0.2&&m.position.z<D2-0.05&&m.position.y>0.9&&m.position.y<1.6&&p.width>=1.0&&p.height>=0.9)L.push(m);});
  if(!L.length)return null;
  const lt=new T.Mesh(new T.PlaneGeometry(1.2,2.05),new T.MeshBasicMaterial({color:nf>0.5?0x2a3a58:0xfff1d0}));lt.position.set(0,1.06,D2-0.04);lt.rotation.y=Math.PI;H.G.add(lt);
  for(const m of L){m.userData.x136=m.position.x;m.position.x+=1.25;}return L;}
function door136Frame(dt){
  if(HOME.on&&HOME.I&&HOME.rec&&HOME.rec.type==='house'&&HOME.I.d136===undefined){const H=HOME.I;H.d136=din136(H)||null;
    if(H.d136){S136.doorIn++;setTimeout(()=>{if(HOME.I!==H)return;creak136(false);for(const m of H.d136)dr136Anim(m,'x',m.userData.x136,0.6,null);},650);}
    if(HOME.rec.door136)HOME.rec.door136.rotation.y=0;}
  if(!HOME.on&&DOOR136.out){const rec=DOOR136.out;DOOR136.out=null;if(rec.door136){rec.door136.rotation.y=-1.35;setTimeout(()=>{if(HOME.on)return;creak136(false);dr136Anim(rec.door136,'ry',0,0.55,null);},900);}}
  dr136Frame(dt);}

/* ---- 5) 신비한 세계 버섯 ---- */
const MG136={};
function mg136(){if(MG136.cap)return MG136;const V2=(a,b)=>new T.Vector2(a,b);
  MG136.cap=new T.LatheGeometry([V2(0.001,0.64),V2(0.3,0.62),V2(0.58,0.53),V2(0.8,0.38),V2(0.94,0.2),V2(1.02,0.04),V2(1.0,-0.03),V2(0.93,-0.05)],36);
  MG136.gill=new T.LatheGeometry([V2(0.93,-0.05),V2(0.6,0.02),V2(0.3,0.06),V2(0.001,0.08)],36);
  MG136.stem=new T.LatheGeometry([V2(0.001,0),V2(0.46,0),V2(0.4,0.06),V2(0.31,0.25),V2(0.27,0.55),V2(0.26,0.85),V2(0.3,0.98),V2(0.001,1.0)],18);
  MG136.skirt=new T.LatheGeometry([V2(0.27,0.04),V2(0.4,-0.02),V2(0.46,-0.1),V2(0.43,-0.12),V2(0.3,-0.02)],24);
  MG136.rib=new T.BoxGeometry(1,1,1);return MG136;}
function fMush136(mb,x,z,s,baby){const G=mg136(),y=heightAt(x,z),H=R(1.8,3.2)*s,cr=R(1.3,1.9)*s,col=pick([0xff6a8a,0xc070e0,0xff9a5a,0x6ab0ff,0xff7ac8,0x8a7aff]),c2=new T.Color(col).lerp(new T.Color(0xffffff),0.35).getHex();
  const lx=R(-0.12,0.12),lz=R(-0.12,0.12),top=[x+lx*H,y+H,z+lz*H];
  mb.put('body',G.stem,0xfff4e2,[x,y-0.05,z],[0.75*s,H+0.05,0.75*s],[lz,0,-lx]);
  if(!baby)mb.put('body',G.skirt,0xfff0dc,[x+lx*H*0.72,y+H*0.72,z+lz*H*0.72],[0.75*s,0.75*s,0.75*s],[lz,0,-lx]);
  mb.put('body',G.cap,col,[top[0],top[1]-0.05*s,top[2]],[cr,cr,cr],[lz,0,-lx]);
  mb.put('body',G.cap,c2,[top[0],top[1]-0.03*s,top[2]],[cr*0.55,cr*0.35,cr*0.55],[lz,0,-lx]);
  mb.put('body',G.gill,0xfbe6d6,[top[0],top[1]-0.05*s,top[2]],[cr,cr,cr],[lz,0,-lx]);
  if(!baby)for(let i=0;i<22;i++){const a=i/22*6.283,rr=cr*0.6;mb.put('body',G.rib,0xf0d2c0,[top[0]+Math.cos(a)*rr,top[1]-0.06*s,top[2]-Math.sin(a)*rr],[cr*0.62,0.025*s,0.02*s],[0,a,0]);}
  /* 점무늬: 갓 표면을 따라 눕힌 둥근 점 · 몇 개는 빛나요 */
  const N=baby?4:9;for(let i=0;i<N;i++){const a=R(0,6.283),u=R(0.15,0.85),r=u*0.98,yy=0.64*(1-Math.pow(u,2.1))+0.02,th=u*1.15;
    const p=[top[0]+Math.cos(a)*r*cr,top[1]-0.05*s+yy*cr,top[2]-Math.sin(a)*r*cr],sz=R(0.09,0.17)*cr;
    mb.put(i%3===0?'emit':'body',GEO.sph,i%3===0?0xfffbe8:0xffffff,p,[sz,sz*0.3,sz],[0,a,-th]);}
  if(!baby){for(let i=0;i<5;i++){const a=R(0,6.28);mb.put('emit',GEO.sph,0xc8fff0,[top[0]+Math.cos(a)*cr*0.55,top[1]-0.12*s,top[2]+Math.sin(a)*cr*0.55],[0.05*s,0.05*s,0.05*s]);}
    /* 아기 버섯 2~3개 · 요정 고리 */
    const nb=2+(Math.random()*2|0);for(let i=0;i<nb;i++){const a=R(0,6.28),r=R(0.9,1.5)*s;fMush136(mb,x+Math.cos(a)*r,z+Math.sin(a)*r,s*R(0.18,0.3),true);}
    for(let i=0;i<14;i++){const a=i/14*6.283+R(-0.1,0.1),r=cr*R(1.05,1.25),px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;mb.put('emit',GEO.sph,pick(FCOL),[px,heightAt(px,pz)+0.06,pz],[0.06,0.06,0.06]);}
    fSolid(x,z,0.4*s);S136.mush++;}}
{const _fm136=fMushroom;fMushroom=function(mb,x,z,s){try{fMush136(mb,x,z,s,false);}catch(e){err136(e);_fm136(mb,x,z,s);}};}

/* ---- 연결: 지역을 만들 때 셰이더 붙이기 · 매 프레임 ---- */
{const _br136=buildRegion;buildRegion=function(id,a){const r=_br136(id,a);sh136Scan();return r;};}
sh136Scan();
{const _rr136=renderer.render.bind(renderer);let t136=performance.now();renderer.render=function(s,c){if(s===scene&&c===camera){const t=performance.now(),dt=Math.min(0.1,(t-t136)/1000);t136=t;
  try{s136Frame(dt);door136Frame(dt);}catch(e){err136(e);}}return _rr136(s,c);};}
if(window.__dbg)Object.assign(window.__dbg,{S136,U136,HOMES,homeEnter:r=>homeEnter(r),homeLeave:n=>homeLeave(n),HOME,shake136,DOOR136,trees:()=>W.trees,solids:()=>W.solids,paused:()=>{const P=paused();return P?(cine?'cine':[...document.querySelectorAll('.on')].map(e=>e.id).filter(Boolean).join(',')):'';},collide:()=>collide()});
