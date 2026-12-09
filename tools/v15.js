/* ================= v1.5 하늘을 나는 친구들 =================
   새·박쥐는 하늘에서는 위에서 본 그림(날개 셰이더: 날갯짓·활공·날개 접기)으로 날고, 땅에 내려앉으면 옆모습 그림으로 바뀌어요.
   상태: soar(높낮이 있는 선회) · hover(정지 비행) · low(낮게 날기) · stoop(급강하→낮게 스치기) · descend→flare(내려앉기) → ground
         · takeoff(날아오르기) · follow(무리 대형) · dive(물총새 다이빙) · fall(그물에 걸려 떨어짐)
   잡는 법: 땅에 앉았을 때 채집채·그물 발사기, 하늘에 있을 때는 그물 발사기를 꾹 누른 채 새를 바라보면 자동 조준(주황 조준점). */
const B15_ASP={magpie:[1.753,1.476],kestrel:[1.373,1.641],eagleowl:[1.022,1.889],egret:[0.811,1.538],toucan:[1.58,1.493],macaw:[3.103,1.471],kingfisher:[1.434,1.528],baldeagle:[1.33,1.835],harpy:[1.182,2.056],hummingbird:[1.662,1.493],flamingo:[0.739,1.51],roadrunner:[1.547,1.092],desertbat:[0.468,2.048],kookaburra:[1.497,1.515],galah:[1.261,1.62],vulture:[1.29,2.056],cockatoo:[1.138,1.566],wedgetail:[1.48,1.631],roller:[2.008,1.467]};
SPECIES.forEach(s=>{if(s.mode==='bird'){s.ds=(s.ds||0.012)*1.3;if(!s.mx)s.mx=2.1;s.model='emu';s.c=s.c||{};}});
const B15_TEX={},_e15=new T.Euler(),_v15=new T.Vector3(),_w15=new T.Vector3();
const b15Tex=u=>{let t=B15_TEX[u];if(!t){t=texL.load(u);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;B15_TEX[u]=t;}return t;};
const b15G=(x,z)=>Math.max(heightAt(x,z),WATER_Y);
const b15Air=c=>c.st!=='ground'&&c.st!=='fall'&&c.st!=='flare';
function b15FlyMat(tex){
  const u={uFold:{value:0.1},uBW:{value:0.06},uHS:{value:0.5},uSw:{value:0}};
  const m=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:0.5,fog:true});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.vertexShader='uniform float uFold,uBW,uHS,uSw;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    {float ax=abs(transformed.x);if(ax>uBW){float d=ax-uBW;float k=d/max(uHS-uBW,0.001);float th=uFold*(0.7+0.6*k);float sg=sign(transformed.x);
     transformed.x=sg*(uBW+d*cos(th));transformed.y+=d*sin(th);transformed.z+=uSw*k*d;}}`);};
  m.customProgramCacheKey=()=>'bird15';m.userData.u=u;ARTC.push(m);return m;
}
function b15Mesh(sp){
  const a=B15_ASP[sp.id]||[1.4,1.5],b=sp.b,o=new T.Group();
  const W=b.span||1.5,H=W/a[1];const fg=new T.PlaneGeometry(W,H,16,2);fg.rotateX(-Math.PI/2);fg.rotateY(Math.PI);
  const fm=b15FlyMat(b15Tex('art/'+sp.reg+'/field/'+sp.id+'.webp'));fm.userData.u.uBW.value=W*0.075;fm.userData.u.uHS.value=W/2;
  const fly=new T.Mesh(fg,fm);fly.frustumCulled=false;o.add(fly);
  const sw=b.sw||1,sh=sw/a[0];const sg=new T.PlaneGeometry(sw,sh);sg.translate(0,sh/2,0);
  const sm=new T.MeshBasicMaterial({map:b15Tex(artURL(sp,false)),side:T.DoubleSide,alphaTest:0.5,fog:true});ARTC.push(sm);
  const side=new T.Mesh(sg,sm);side.frustumCulled=false;const sideG=new T.Group();sideG.add(side);o.add(sideG);side.visible=false;
  {const dk=1-nf*0.72;fm.color.setRGB(dk,dk*(1-nf*0.05),dk*(1+nf*0.1));sm.color.copy(fm.color);}
  return {o,fly,fm,u:fm.userData.u,side,sideG,sm,sh,flip:1};
}
function b15Center(c,near,ahead){const b=c.sp.b;let x,z;
  if(ahead){x=c.pos.x+Math.sin(c.heading)*R(6,14);z=c.pos.z+Math.cos(c.heading)*R(6,14);}
  else{const a=R(0,6.283),d=near?R(3,10):R(8,26);x=(near?c.pos.x:c.home.x)+Math.sin(a)*d;z=(near?c.pos.z:c.home.z)+Math.cos(a)*d;}
  c.cx=clamp(x,-68,68);c.cz=clamp(z,-68,68);c.R=R(b.r[0],b.r[1]);c.alt=R(b.alt[0],b.alt[1]);c.dirS=Math.random()<0.5?1:-1;}
function b15LandSpot(c,x,z){const b=c.sp.b;if(!b.lz||!b.lz.length)return null;
  for(let t=0;t<14;t++){const zn=pick(b.lz);let s=null;
    if(zn==='wade'){const L=W.ZS.bank;if(!L||!L.length)continue;const q=pick(L).p;
      for(let k=0;k<8;k++){const a=R(0,6.283),r=R(0.4,2.4),x2=q.x+Math.sin(a)*r,z2=q.z+Math.cos(a)*r,h=heightAt(x2,z2);if(isWater(x2,z2)&&h<WATER_Y&&h>WATER_Y-Math.max(0.25,c.h*0.38)){s=new T.Vector3(x2,h,z2);break;}}
      if(!s)s=q.clone();}
    else{const L=W.ZS[zn];if(!L||!L.length)continue;s=pick(L).p.clone();}
    if(Math.abs(s.x)>84||Math.abs(s.z)>84)continue;
    const d=Math.hypot(s.x-x,s.z-z),dp=Math.hypot(s.x-player.x,s.z-player.z);if(d<48&&dp>b.shy*1.5)return s;}
  return null;}
function b15Make(sp,spot){
  /* 작은 새(벌새·물총새)도 하늘에서 보이도록 최소 크기를 두어요 */
  const b=sp.b,size=rollSize(sp),len=Math.max(dispLen(sp,size),0.5),M=b15Mesh(sp);M.o.scale.setScalar(len);scene.add(M.o);
  const c={sp,rare:false,size,len,h:M.sh*len,mesh:M.o,pos:spot.p.clone(),normal:new T.Vector3(0,1,0),state:'',t:R(6,14),vel:new T.Vector3(),home:spot.p.clone(),target:spot.p.clone(),
    heading:R(0,6.283),phase:R(0,10),hop:null,cool:0,flee:0,threat:0,stun:0,hp:sp.hp||1,walkPh:0,dist:99,piv:{},art:{mat:M.fm,bird:1},b15:M,
    st:'soar',spd:b.v,vy:0,yr:0,fph:R(0,6.3),flapW:1,fwT:1,burst:0,flapping:true,bank:0,pitch:0,gT:0,act:0,walk:0,peck:0,callT:R(2,12),wph:0,roll:0,rollT:R(4,9)};
  puffImg(sp,false);
  /* 같은 종끼리 무리(대형) */
  if(b.flock>1){const L=creatures.find(o=>o.sp===sp&&!o.gone&&!o.lead&&(o.fl||0)<b.flock-1&&o.stun<=0&&Math.hypot(o.pos.x-spot.p.x,o.pos.z-spot.p.z)<70);
    if(L){L.fl=(L.fl||0)+1;c.lead=L;c.slot=L.fl;c.home.copy(L.home);
      if(L.st==='ground'){const s=b15NearSpot(c,L.pos);c.pos.copy(s);c.st='ground';c.gT=99;c.heading=L.heading+R(-0.6,0.6);}
      else{c.pos.copy(L.pos).add(_v15.set(R(-3,3),R(-1,1),R(-3,3)));c.st='follow';c.spd=L.spd;c.heading=L.heading;}
      creatures.push(c);c.state=c.st;return c;}}
  if(b.hov===1){c.st='hover';c.pos.y=b15G(c.pos.x,c.pos.z)+R(0.8,1.5);c.spd=0;}
  else if(b.bat){c.st='low';c.pos.y=b15G(c.pos.x,c.pos.z)+R(1.5,3.5);c.t=99;}
  else if(b.land>0&&Math.random()<b.land*0.75){const s=b15LandSpot(c,spot.p.x,spot.p.z);if(s){c.pos.copy(s);c.st='ground';c.gT=R(5,16);c.landP=s.clone();}}
  if(c.st==='soar'){b15Center(c,true);c.cx=clamp(spot.p.x,-68,68);c.cz=clamp(spot.p.z,-68,68);c.pos.y=b15G(c.pos.x,c.pos.z)+c.alt;c.pos.x=c.cx+c.R;}
  c.state=c.st;creatures.push(c);return c;
}
function b15NearSpot(c,q){const wade=c.sp.b.lz.includes('wade');
  for(let k=0;k<10;k++){const x=q.x+R(-2.6,2.6),z=q.z+R(-2.6,2.6),h=heightAt(x,z);if(Math.abs(x)>84||Math.abs(z)>84)continue;
    if(wade){if(h>WATER_Y-Math.max(0.25,c.h*0.38))return new T.Vector3(x,Math.min(h,Math.max(h,WATER_Y-0.6)),z);}else if(!isWater(x,z))return new T.Vector3(x,h,z);}
  return q.clone();}
/* 무리 전체가 함께 놀라 날아올라요 */
function b15Flush(c,away){const L=c.lead||c;const all=[L,...creatures.filter(o=>o.lead===L)];
  for(const o of all){if(o.gone||o.stun>0)continue;if(o.st==='ground'||o.st==='flare'||o.st==='descend'||o.st==='hover'||o.st==='low'){
    if(o.sp.b.hov===1){o.fl15=null;o.dart=0.6;o.cool=1.2;continue;}
    if(o.sp.b.run&&o.st==='ground'&&Math.random()<0.6){o.st='run';o.t=R(1.6,2.6);o.heading=Math.atan2(o.pos.x-player.x,o.pos.z-player.z)+R(-0.5,0.5);o.cool=2;continue;}
    b15Takeoff(o,away,o===L?0:R(0.05,0.5));}}
  if(c.dist<24)b15Call('flap',1-c.dist/26);}
function b15Takeoff(c,away,delay){c.st='takeoff';c.t=R(1.3,2.0);c.tdel=delay||0;c.toH=away?Math.atan2(c.pos.x-player.x,c.pos.z-player.z)+R(-0.6,0.6):c.heading+R(-0.8,0.8);
  c.spd=c.sp.b.v*0.25;c.vy=c.sp.b.big?1.4:2.2;c.cool=2.5;c.walk=0;c.peck=0;}
function b15Fly(c,tx,ty,tz,spd,dt,turnMax,climb,sink){
  const p=c.pos,want=Math.atan2(tx-p.x,tz-p.z);let df=want-c.heading;df=Math.atan2(Math.sin(df),Math.cos(df));
  c.yr=lerp(c.yr,clamp(df*2.2,-turnMax,turnMax),Math.min(1,dt*3));c.heading+=c.yr*dt;
  c.spd=lerp(c.spd,spd,Math.min(1,dt*1.3));c.vy=lerp(c.vy,clamp((ty-p.y)*0.9,-sink,climb),Math.min(1,dt*2.2));
  const sx=Math.sin(c.heading)*c.spd,sz=Math.cos(c.heading)*c.spd;p.x+=sx*dt;p.z+=sz*dt;p.y+=c.vy*dt;c.vel.set(sx,c.vy,sz);
  if(Math.abs(p.x)>86||Math.abs(p.z)>86){p.x=clamp(p.x,-86,86);p.z=clamp(p.z,-86,86);c.heading+=dt*2;}
}
/* 날갯짓 계획: 오를 때·느릴 때·크게 돌 때는 퍼덕, 아니면 활공 비율만큼 쉬어요 */
function b15Plan(c,dt,want){const b=c.sp.b;c.burst-=dt;
  if(c.burst<0){c.flapping=!c.flapping;c.burst=c.flapping?R(0.5,1.5)*(1.1-b.gl*0.6):R(0.6,2.2)*b.gl*2.4+0.15;}
  c.fwT=(c.vy>0.7||c.spd<want*0.75||Math.abs(c.yr)>1.2||b.gl<0.05)?1:(c.flapping?1:0);}
function b15Decide(c){const b=c.sp.b,w=[b.land,b.low||0,(b.hov||0)*(b.hov===1?0:1),b.stoop||0,0.7],tot=w.reduce((s,x)=>s+x,0);let r=Math.random()*tot;
  if((r-=w[0])<0){const L=b15LandSpot(c,c.pos.x,c.pos.z);if(L){c.landP=L;c.st='descend';return;}}
  else if((r-=w[1])<0){c.st='low';c.t=R(6,12);c.lowP=null;return;}
  else if((r-=w[2])<0){c.st='hover';c.t=R(2.5,5);c.spd*=0.6;return;}
  else if((r-=w[3])<0){let s=null;if(b.stoopW&&W.ZS.pond&&W.ZS.pond.length)s=pick(W.ZS.pond).p;
    if(!s){const a=c.heading+R(-0.7,0.7),d=R(9,18);s=new T.Vector3(clamp(c.pos.x+Math.sin(a)*d,-80,80),0,clamp(c.pos.z+Math.cos(a)*d,-80,80));}
    c.stP=new T.Vector3(s.x,b15G(s.x,s.z),s.z);c.st='stoop';c.t=8;return;}
  b15Center(c,false);c.st='soar';c.t=R(8,16);}
function b15Stun(c,dt,time){const p=c.pos;if(c.st!=='fall'){c.st='fall';c.vy=Math.min(c.vy,0);c.spd=0;}
  c.stun-=dt;const g=Math.max(heightAt(p.x,p.z),WATER_Y-0.02);
  if(p.y>g+0.005){c.vy-=9.8*dt;p.y+=c.vy*dt;if(p.y<=g){p.y=g;c.vy=0;splash(p,0.5,g+0.02);}}
  if(c.wrap){c.wrap.position.set(p.x,p.y+c.h*0.45,p.z);c.wrap.scale.set(Math.max(0.15,c.len*0.5),Math.max(0.12,c.h*0.55),Math.max(0.15,c.len*0.5));c.wrap.rotation.y=c.heading;}
  if(c.dizzy){c.dizzy.position.set(p.x,p.y+c.h+0.12,p.z);c.dizzy.children.forEach((s,i)=>{const a=time*4+i*2.09,r=Math.max(0.16,c.len*0.3);s.position.set(Math.cos(a)*r,Math.sin(time*6+i)*0.03,Math.sin(a)*r);});}
  if(c.stun<=0){recover(c);b15Takeoff(c,true,0);c.cool=4;}
}
function b15Upd(c,dt,time){
  const sp=c.sp,b=sp.b,p=c.pos,dx=p.x-player.x,dz=p.z-player.z,hd=Math.hypot(dx,dz);c.dist=Math.hypot(hd,p.y-camera.position.y);c.cool-=dt;
  if(c.lead&&(c.lead.gone||c.lead.stun>0)){const L=c.lead;c.lead=null;if(c.st==='follow'){b15Center(c,true);c.st='soar';c.t=R(5,10);}}
  if(c.stun>0){b15Stun(c,dt,time);b15Pose(c,dt,time);return;}
  /* 살금살금(느리게)·멈춰 있으면 채집망 거리(약 3m) 안까지 다가갈 수 있어요. 보통 걸음이면 멀리서 날아요 */
  const rad=(player.speed<0.25?Math.min(b.shy*0.3,2.2):player.speed<2.4?Math.min(b.shy*0.5,2.7):b.shy*1.1)*calmMul(sp),scare=c.cool<=0&&hd<rad&&!fainted;
  /* 무리를 따르는 친구: 대장 상태를 따라 해요 */
  const L=c.lead;
  if(L){const la=b15Air(L)&&L.st!=='descend';
    if(!la&&(c.st==='follow'||c.st==='takeoff'||c.st==='soar')&&(L.st==='descend'||L.st==='ground'||L.st==='flare')){c.landP=b15NearSpot(c,L.landP||L.pos);c.st='descend';}
    else if(la&&c.st==='ground'){if(c.tdel===undefined||c.tdel<=0)b15Takeoff(c,false,R(0.05,0.6));c.toH=L.heading;}
    else if(la&&c.st==='takeoff'&&c.t<0.6)c.st='follow';}
  if(c.dodge>0){c.dodge-=dt;if(c.dodge<=0){c.jink=0.28;c.jd=Math.random()<0.5?1:-1;c.vy+=R(1.5,3);}}
  if(c.jink>0){c.jink-=dt;const a=c.heading+c.jd*Math.PI/2;p.x+=Math.sin(a)*5*dt;p.z+=Math.cos(a)*5*dt;}
  const st=c.st;
  if(st==='ground'){
    c.fwT=0;c.spd=0;c.vy=0;c.gT-=dt;c.act-=dt;
    if(c.act<0){const r=Math.random();if(r<0.42){c.walk=R(0.5,1.6);c.heading+=R(-1.3,1.3);}else if(r<0.78)c.peck=R(0.5,1.3);else c.heading+=R(2,4);c.act=R(1,2.6);}
    if(c.walk>0){c.walk-=dt;const ws=b.run?1.1:b.lz.includes('wade')?0.3:0.45,nx=p.x+Math.sin(c.heading)*ws*dt,nz=p.z+Math.cos(c.heading)*ws*dt,h=heightAt(nx,nz);
      const ok=Math.abs(nx)<84&&Math.abs(nz)<84&&(b.lz.includes('wade')?h>WATER_Y-Math.max(0.25,c.h*0.38):!isWater(nx,nz));
      if(ok&&Math.abs(heightAt(p.x,p.z)-p.y)<0.3){p.x=nx;p.z=nz;p.y=h;c.wph+=dt*9;}else{c.walk=0;c.heading+=Math.PI;}}
    if(c.peck>0)c.peck-=dt;
    for(const n of nets)if(n.state==='land'&&n.t<0.05&&Math.hypot(n.b.x-p.x,n.b.z-p.z)<5)c.cool=0;
    if(scare||(c.cool<=0&&nets.some(n=>n.state==='land'&&n.t<0.05&&Math.hypot(n.b.x-p.x,n.b.z-p.z)<5)))b15Flush(c,true);
    else if(c.gT<0&&!L)b15Flush(c,false);
  }
  else if(st==='run'){/* 로드러너: 달려서 도망 */c.t-=dt;c.fwT=0;const ns=7,nx=p.x+Math.sin(c.heading)*ns*dt,nz=p.z+Math.cos(c.heading)*ns*dt;
    if(Math.abs(nx)<84&&Math.abs(nz)<84&&!isWater(nx,nz)){p.x=nx;p.z=nz;p.y=heightAt(nx,nz);c.wph+=dt*26;}else c.heading+=Math.PI*0.7;
    if(Math.random()<dt*10)cBurst('sand',_v15.set(p.x,p.y,p.z),2,0.5);c.vel.set(Math.sin(c.heading)*ns,0,Math.cos(c.heading)*ns);
    if(c.t<0){if(hd<rad*1.2&&Math.random()<0.5)b15Takeoff(c,true,0);else{c.st='ground';c.gT=R(4,9);c.landP=p.clone();}}}
  else if(st==='takeoff'){
    if(c.tdel>0){c.tdel-=dt;c.fwT=0;}
    else{c.t-=dt;c.fwT=1;const ah=b15G(p.x,p.z)+clamp(b.alt[0]*0.8,2.5,6);
      b15Fly(c,p.x+Math.sin(c.toH)*12,ah,p.z+Math.cos(c.toH)*12,b.v*1.05,dt,1.6,b.big?2.2:3.4,1);
      if(c.t<0){if(L)c.st='follow';else if(b.bat||b.low>0.6&&Math.random()<0.7){c.st='low';c.t=R(5,10);c.lowP=null;}else{b15Center(c,false,true);c.st='soar';c.t=R(8,16);}}}}
  else if(st==='soar'){
    const a=Math.atan2(p.x-c.cx,p.z-c.cz)+c.dirS*0.55,tx=c.cx+Math.sin(a)*c.R,tz=c.cz+Math.cos(a)*c.R,ty=b15G(c.cx,c.cz)+c.alt+Math.sin(time*0.3+c.phase)*c.alt*0.12;
    b15Fly(c,tx,ty,tz,b.v*(0.9+0.15*Math.sin(time*0.5+c.phase)),dt,c.spd/c.R*1.8+0.25,2.2,1.6);b15Plan(c,dt,b.v);
    c.t-=dt;if(c.t<0&&!L)b15Decide(c);
    if(b.roll){c.rollT-=dt;if(c.rollT<0&&c.roll<=0){c.roll=0.001;c.rollT=R(5,10);}}}
  else if(st==='follow'){if(!L){c.st='soar';b15Center(c,true);}
    else{const h=L.heading,side=(c.slot%2?1:-1)*Math.ceil(c.slot/2)*(1.1+c.len*1.5),back=Math.ceil(c.slot/2)*(0.9+c.len*1.3),
      tx=L.pos.x+Math.cos(h)*side-Math.sin(h)*back,tz=L.pos.z-Math.sin(h)*side-Math.cos(h)*back,ty=L.pos.y+((c.slot%3)-1)*0.5,d=Math.hypot(tx-p.x,tz-p.z);
      b15Fly(c,tx,ty,tz,Math.max(1,L.spd)+clamp(d*0.7-0.5,-1.5,4),dt,3.5,3,3);b15Plan(c,dt,L.spd);if(L.st==='hover'){c.spd=lerp(c.spd,0.5,dt);}}}
  else if(st==='hover'){
    if(b.hov===1){/* 벌새: 꽃 앞에 멈춰 꿀 빨기 → 다음 꽃으로 쌩 */
      if(c.dart>0){c.dart-=dt;}
      if(!c.fl15){let best=null;for(let i=0;i<10&&W.flowers.length;i++){const f=W.flowers[(Math.random()*W.flowers.length)|0];const dh=Math.hypot(f.x-c.home.x,f.z-c.home.z),dp=Math.hypot(f.x-player.x,f.z-player.z);if(dh<14&&dp>rad*1.3){best=f;break;}}
        c.fl15=best?new T.Vector3(best.x+R(-0.3,0.3),best.y+R(0.05,0.35),best.z+R(-0.3,0.3)):new T.Vector3(c.home.x+R(-5,5),b15G(c.home.x,c.home.z)+R(0.8,1.6),c.home.z+R(-5,5));c.ht=R(1.3,3.4);}
      _v15.subVectors(c.fl15,p);const d=_v15.length();c.fwT=1;
      if(d>0.12){const sp2=Math.min(d*4,b.v*(c.dart>0?1.8:1));p.addScaledVector(_v15.normalize(),sp2*dt);c.vel.copy(_v15).multiplyScalar(sp2);if(d>0.5)turnTo(c,Math.atan2(_v15.x,_v15.z),9,dt);c.spd=sp2;}
      else{c.spd=0;c.vel.set(0,0,0);p.y+=Math.sin(time*6+c.phase)*dt*0.05;c.ht-=dt;if(c.ht<0)c.fl15=null;}
      c.yr=0;c.vy=0;if(scare&&!(c.dart>0)){c.fl15=null;c.dart=0.7;c.cool=1;}}
    else{/* 황조롱이: 바람을 안고 제자리 비행 */c.fwT=1;c.spd=lerp(c.spd,0,dt*2);c.vy=lerp(c.vy,0,dt*3);c.yr=lerp(c.yr,0,dt*3);
      p.x+=Math.sin(c.heading)*c.spd*dt;p.z+=Math.cos(c.heading)*c.spd*dt;p.y+=Math.sin(time*2.3+c.phase)*dt*0.12;c.vel.set(0,0,0);
      c.t-=dt;if(c.t<0){if(b.stoop&&Math.random()<0.6){c.stP=new T.Vector3(p.x+Math.sin(c.heading)*R(5,9),0,p.z+Math.cos(c.heading)*R(5,9));c.stP.y=b15G(c.stP.x,c.stP.z);c.st='stoop';c.t=7;}else{b15Center(c,true);c.st='soar';c.t=R(6,12);}}}}
  else if(st==='low'){
    if(!c.lowP||Math.hypot(c.lowP.x-p.x,c.lowP.z-p.z)<2){let q=null;
      if(b.dive){const L2=(W.ZS.stream&&W.ZS.stream.length?W.ZS.stream:W.ZS.pond)||[];for(let i=0;i<8&&L2.length;i++){const s=pick(L2).p;if(Math.hypot(s.x-c.home.x,s.z-c.home.z)<30){q=s;break;}}}
      if(!q){const a=R(0,6.283),r=R(3,b.bat?10:16);q=new T.Vector3(clamp(c.home.x+Math.sin(a)*r,-80,80),0,clamp(c.home.z+Math.cos(a)*r,-80,80));}
      c.lowP=new T.Vector3(q.x,b15G(q.x,q.z)+R(b.alt[0],b.bat?b.alt[1]:Math.min(b.alt[1],3.4)),q.z);}
    b15Fly(c,c.lowP.x,c.lowP.y,c.lowP.z,b.v*(c.flee>0?1.5:1),dt,b.bat?5:3.2,2.5,2.5);b15Plan(c,dt,b.v);c.flee-=dt;
    if(b.bat){c.jt=(c.jt||0)-dt;if(c.jt<0){c.heading+=R(-1,1);c.vy+=R(-1.2,1.2);c.jt=R(0.2,0.55);}c.fwT=1;}
    if(scare&&c.flee<=0&&hd<rad*0.8){c.flee=1.5;c.lowP=null;c.heading=Math.atan2(dx,dz);}
    if(b.dive&&isDeep(p.x,p.z)&&p.y<WATER_Y+3&&Math.random()<dt*0.15){c.st='dive';c.t=0;c.vy=-5;}
    {const g=b15G(p.x,p.z);if(p.y<g+0.7){p.y=g+0.7;c.vy=Math.max(c.vy,0.4);}}
    c.t-=dt;if(c.t<0&&!b.bat&&!L){if(b.land>0&&Math.random()<0.65){const s=b15LandSpot(c,p.x,p.z);if(s){c.landP=s;c.st='descend';}}if(c.st==='low'){b15Center(c,true);c.st='soar';c.t=R(8,14);}}}
  else if(st==='dive'){/* 물총새: 물속으로 풍덩 → 다시 솟아오르기 */c.t+=dt;c.fwT=0;
    if(c.t<0.6){p.y+=c.vy*dt;p.x+=Math.sin(c.heading)*2*dt;p.z+=Math.cos(c.heading)*2*dt;if(p.y<=WATER_Y){p.y=WATER_Y-0.1;c.t=0.6;splash(p,0.7);cBurst('water',_v15.set(p.x,WATER_Y+0.02,p.z),14,0.6);if(c.dist<20)sfx('plop');}}
    else if(c.t<1.0){p.y=WATER_Y-0.1;}
    else{c.st='takeoff';c.t=1.2;c.toH=c.heading+R(-1,1);c.vy=3;c.spd=b.v*0.4;cBurst('water',_v15.set(p.x,WATER_Y+0.02,p.z),8,0.4);}}
  else if(st==='stoop'){/* 급강하: 날개를 접고 쏜살같이 → 땅·물 위를 낮게 스쳐요 */
    const s=c.stP,dh=Math.hypot(s.x-p.x,s.z-p.z);c.fwT=0;c.tuck=1;
    b15Fly(c,s.x,s.y+1.2,s.z,b.v*1.9,dt,2.4,1,8);c.t-=dt;
    if((dh<3&&p.y<s.y+2.6)||c.t<0){c.st='skim';c.t=R(1.5,2.8);c.tuck=0;if(c.dist<26)b15Call(b.call,1-c.dist/30);}}
  else if(st==='skim'){c.t-=dt;c.fwT=1;const g=b15G(p.x,p.z);b15Fly(c,p.x+Math.sin(c.heading)*8,g+1.15,p.z+Math.cos(c.heading)*8,b.v*1.1,dt,0.8,1.5,3);
    if(isWater(p.x,p.z)&&Math.random()<dt*6)splash(p,0.4);if(c.t<0||scare){b15Takeoff(c,scare,0);}}
  else if(st==='descend'){
    const Lp=c.landP,dh=Math.hypot(Lp.x-p.x,Lp.z-p.z),ty=Lp.y+0.25+Math.max(0,dh-2.5)*0.42;
    b15Fly(c,Lp.x,ty,Lp.z,Math.max(b.v*0.4,Math.min(b.v,dh*0.9)),dt,3,1.5,3.6);c.fwT=dh<5?1:0;
    if(Math.hypot(Lp.x-player.x,Lp.z-player.z)<rad*1.1){b15Center(c,true);c.st=L?'follow':'soar';c.t=R(6,12);}
    else if(dh<0.6+c.len*0.6&&p.y<Lp.y+1.6){c.st='flare';c.t=0;c.f0=p.clone();}}
  else if(st==='flare'){c.t+=dt;const k=Math.min(1,c.t/0.45),e=k*k*(3-2*k);p.lerpVectors(c.f0,c.landP,e);c.spd=lerp(c.spd,0,dt*6);c.fwT=1;
    if(k>=1){c.st='ground';p.copy(c.landP);c.gT=L?99:R(6,16)*(0.6+b.land);c.act=R(0.5,1.5);c.yr=0;if(c.dist<20)b15Call('flap',0.6-c.dist/40);}}
  if(st!=='ground'&&st!=='flare'&&st!=='descend'&&st!=='dive'&&st!=='run'&&st!=='hover'&&st!=='takeoff'){const g=b15G(p.x,p.z);if(p.y<g+0.8){p.y=g+0.8;c.vy=Math.max(c.vy,0.5);}}
  if(b15Air(c)&&st!=='hover'&&scare&&hd<rad*0.7&&p.y<b15G(p.x,p.z)+4&&c.st!=='takeoff'&&!b.bat&&b.hov!==1){b15Takeoff(c,true,0);c.spd=Math.max(c.spd,b.v*0.6);}
  /* 울음소리 */
  c.callT-=dt;if(c.callT<0){c.callT=R(7,18);if(c.dist<26&&!paused())b15Call(b.call,1-c.dist/28);}
  c.state=c.st;b15Pose(c,dt,time);
}
function b15Pose(c,dt,time){
  const M=c.b15,b=c.sp.b,air=b15Air(c),U=M.u;
  if(air){
    M.fly.visible=true;M.side.visible=false;
    c.flapW=lerp(c.flapW,c.fwT,Math.min(1,dt*5));const fast=b.ff>15;
    c.fph+=dt*6.283*b.ff*(0.75+0.45*c.flapW)*(c.st==='takeoff'||c.st==='flare'?1.25:1);
    const amp=(fast?0.45:b.bat?1.0:0.85)*c.flapW,dih=(b.gl>0.6?0.12:0.05)*(1-c.flapW);
    let fold=dih+(0.12+Math.sin(c.fph)*amp)*c.flapW;if(c.tuck)fold=-0.05;
    U.uFold.value=fold;U.uSw.value=c.tuck?-0.35:Math.cos(c.fph)*0.1*c.flapW;
    const hov=c.st==='hover'&&c.spd<0.5;
    c.bank=lerp(c.bank,clamp(-c.yr*0.38,-0.8,0.8),Math.min(1,dt*4));
    c.pitch=lerp(c.pitch,hov?(b.hov===1?0.9:0.45):c.st==='flare'?0.75:clamp(Math.atan2(c.vy,Math.max(1.5,c.spd)),-0.7,0.55),Math.min(1,dt*3));
    let roll=0;if(c.roll>0){c.roll+=dt/0.7;if(c.roll>=1)c.roll=0;else roll=c.roll*6.283;}
    /* 납작한 그림이 옆에서 선처럼 보이지 않게, 카메라 쪽으로 몸을 조금 기울여 보여 줘요 */
    {const h=c.heading,vx=camera.position.x-c.pos.x,vy=camera.position.y-c.pos.y,vz=camera.position.z-c.pos.z,lx=vx*Math.cos(h)-vz*Math.sin(h),lz=vx*Math.sin(h)+vz*Math.cos(h),sg=vy<0?-1:1;
      c.vr=lerp(c.vr||0,clamp(Math.atan2(-lx*sg,vy*sg)*0.7,-0.9,0.9),Math.min(1,dt*4));c.vp=lerp(c.vp||0,clamp(Math.atan2(lz*sg,vy*sg)*0.5,-0.7,0.7),Math.min(1,dt*4));}
    _e15.set(-c.pitch+c.vp,c.heading,c.bank+roll+c.vr,'YXZ');c.mesh.quaternion.setFromEuler(_e15);
    c.mesh.position.copy(c.pos);c.mesh.position.y-=Math.sin(c.fph)*0.05*c.len*c.flapW;M.sideG.rotation.set(0,0,0);
  }else{
    M.fly.visible=false;M.side.visible=true;c.mesh.quaternion.identity();c.mesh.position.copy(c.pos);
    const yt=Math.atan2(camera.position.x-c.pos.x,camera.position.z-c.pos.z);M.sideG.rotation.y=yt;
    const s=Math.sin(c.heading-yt);if(s>0.15)M.flip=-1;else if(s<-0.15)M.flip=1;M.side.scale.x=M.flip;
    if(c.st==='fall'){const g=Math.max(heightAt(c.pos.x,c.pos.z),WATER_Y-0.02);M.side.rotation.z=c.pos.y>g+0.05?time*7:1.25*M.flip;M.side.position.y=c.pos.y>g+0.05?0:M.sh*0.15;}
    else{M.side.position.y=c.walk>0?Math.abs(Math.sin(c.wph))*0.04:c.st==='run'?Math.abs(Math.sin(c.wph))*0.08:0;M.side.rotation.z=(c.peck>0?Math.max(0,Math.sin((c.peck)*9))*0.35:0)*M.flip;}
  }
  c.mesh.visible=c.dist<120;
}
/* ---- 울음소리 (거리만큼 작게) ---- */
function b15Call(k,v){v=clamp(v,0.12,1);if(!AC||!soundOn)return;
  if(k==='caw')for(let i=0;i<3;i++){noise(0.09,1500,0.16*v,'bandpass',undefined,i*0.14);tone(760,i*0.14,0.08,'sawtooth',0.035*v,560);}
  else if(k==='croak'){tone(230,0,0.26,'sawtooth',0.06*v,170);noise(0.25,600,0.07*v,'bandpass');}
  else if(k==='hoot'){tone(330,0,0.34,'sine',0.12*v,300);tone(310,0.5,0.5,'sine',0.12*v,280);}
  else if(k==='kee')for(let i=0;i<4;i++)tone(2600,i*0.11,0.08,'triangle',0.055*v,2300);
  else if(k==='chirp'){tone(3800,0,0.06,'sine',0.05*v,4600);tone(4300,0.09,0.05,'sine',0.05*v,3600);}
  else if(k==='squawk'){tone(820,0,0.22,'sawtooth',0.06*v,1300);noise(0.2,1600,0.09*v,'bandpass');}
  else if(k==='screech'){tone(2200,0,0.6,'sawtooth',0.04*v,1500);tone(2260,0,0.6,'triangle',0.035*v,1560);}
  else if(k==='click')for(let i=0;i<5;i++)tone(6000,i*0.05,0.015,'sine',0.03*v);
  else if(k==='coo')for(let i=0;i<4;i++)tone(430-i*30,i*0.22,0.18,'sine',0.07*v,390-i*30);
  else if(k==='honk'){tone(520,0,0.16,'square',0.035*v,480);tone(500,0.2,0.16,'square',0.035*v,460);}
  else if(k==='hiss')noise(0.4,2500,0.08*v,'highpass');
  else if(k==='laugh')for(let i=0;i<10;i++)tone(700+(i%3)*220,i*0.09,0.08,'triangle',0.055*v,900+(i%2)*300);
  else if(k==='flap')for(let i=0;i<3;i++)noise(0.07,700,0.12*v,'lowpass',undefined,i*0.09);
}
/* ---- 기존 흐름에 끼워 넣기 ---- */
const _mk15=makeCreature;makeCreature=function(sp,spot){return sp.mode==='bird'?b15Make(sp,spot):_mk15(sp,spot);};
const _upd15=updCreature;updCreature=function(c,dt,time){if(c.sp.mode==='bird'){b15Upd(c,dt,time);return;}_upd15(c,dt,time);};
const _rc15=removeCreature;removeCreature=function(c){_rc15(c);
  if(c.b15&&!c.b15.disp){c.b15.disp=1;const i=ARTC.indexOf(c.b15.sm);if(i>=0)ARTC.splice(i,1);c.b15.sm.dispose();}
  for(const o of creatures)if(o.lead===c){o.lead=null;if(o.st==='follow'){b15Center(o,true);o.st='soar';o.t=R(6,12);}}};
const _cc15=catchChance;catchChance=function(c){if(c.sp.mode!=='bird')return _cc15(c);if(c.tut)return 1;if(c.stun>0)return 0.97;const b=c.sp.b;if(b.big)return 0;
  let p=c.st==='ground'?c.sp.catch*(player.speed<0.25?1.15:1):c.sp.catch*0.5;if(gearOn('net','gold'))p*=1.08;if(gearOn('net','fast')&&b15Air(c))p*=1.2;return Math.min(0.95,p);};
const _sw15=swingHit;swingHit=function(){camera.getWorldDirection(camDir);const c=findTarget(3.3,0.7);if(!c||c.sp.mode!=='bird')return _sw15();
  if(Math.random()<catchChance(c)){gotIt(c,'swing');return;}
  sfx('miss');toast(c.sp.b.big&&c.stun<=0?`${c.sp.name}${josa(c.sp.name,'은','는')} 그물로 먼저 묶어야 잡을 수 있어요!`:pick(['푸드덕! 날아가 버렸어요','놓쳤다! 앉아 있을 때 살금살금 다가가요','그물 발사기로 날고 있을 때도 잡을 수 있어요!']));
  if(c.stun<=0)b15Flush(c,true);};
const _nc15=netCatch;netCatch=function(c,net){
  if(c.sp.mode==='bird'&&c.sp.b.big&&c.stun<=0){if(net){scene.remove(net.g);net.state='done';}qev('net',1);stunC(c,12);wrapC(c,12);c.vy=0;
    toast(`그물에 꽁꽁! ${c.sp.name}${josa(c.sp.name,'이','가')} 떨어졌어요. 다가가서 잡기 버튼!`,3);tip('bigbird','큰 맹금류는 그물에 묶여 떨어진 동안 가까이 가서 잡기 버튼을 눌러요!');return;}
  if(c.sp.mode==='bird'){c.vy=0;if(c.dist<30)b15Call(c.sp.b.call,0.8);}
  return _nc15(c,net);};
const _gi15=gotIt;gotIt=function(c,how){if(!cine&&!(typeof MG!=='undefined'&&MG.on)&&c&&!c.gone&&c.sp.mode==='bird'&&!c.q15){c.q15=1;qev('bird',1);}return _gi15(c,how);};
const _tk15=tvKind;tvKind=function(sp){return sp.mode==='bird'?'fly':_tk15(sp);};
const _pk15=puffKind;puffKind=function(sp){return sp.mode==='bird'?5:_pk15(sp);};
const _sp15=showPreview;showPreview=function(sp,rare,size,spin){_sp15(sp,rare,size,spin);if(sp.mode==='bird'&&pvModel){pvModel.visible=false;pvR.render(pvS,pvC);}};
const _to15=toolOf;toolOf=function(sp){return sp.mode==='bird'?{i:'🎯',t:'그물 발사기'}:_to15(sp);};
QD.push({k:'bird',g:[1,2],t:g=>`하늘을 나는 친구 ${g}마리 잡기`,rw:{c:90,s:2}});
/* ---- 하늘 조준: 그물 발사기를 꾹 누른 채 날고 있는 새를 바라보면 자동으로 따라가요 ---- */
const b15RetTex=canvasTex(128,128,(g)=>{g.strokeStyle='#ff8a1a';g.lineWidth=9;g.beginPath();g.arc(64,64,50,0,6.283);g.stroke();g.lineWidth=7;
  [[64,2,64,24],[64,104,64,126],[2,64,24,64],[104,64,126,64]].forEach(a=>{g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3]);g.stroke();});g.fillStyle='#ff8a1a';g.beginPath();g.arc(64,64,5,0,6.283);g.fill();});
const b15Ret=new T.Sprite(new T.SpriteMaterial({map:b15RetTex,transparent:true,depthTest:false,depthWrite:false}));b15Ret.renderOrder=999;b15Ret.visible=false;scene.add(b15Ret);
let b15Lock=null;const b15Nets=[],B15_NV=24;
function b15Lead(c,out){gun.userData.tip.getWorldPosition(_tip);const d=_tip.distanceTo(c.pos),tt=0.08+d/B15_NV;return out.copy(c.pos).addScaledVector(c.vel,tt).setY(c.pos.y+c.vel.y*tt+c.h*0.3);}
const _ua15=updAim;updAim=function(dt){_ua15(dt);
  if(!aimHold||paused()){b15Lock=null;b15Ret.visible=false;return;}
  camera.getWorldDirection(camDir);let best=null,bs=-9;
  for(const c of creatures){if(c.gone||c.sp.mode!=='bird'||c.stun>0||!b15Air(c)||!c.mesh.visible)continue;_v15.copy(c.pos).sub(camera.position);const d=_v15.length();if(d>NET_MAX+6||d<1.5)continue;
    const dot=_v15.dot(camDir)/d;if(dot<Math.cos(Math.min(0.3,0.1+1.6/d)))continue;const s=dot-d*0.003;if(s>bs){bs=s;best=c;}}
  b15Lock=best;
  if(best){aimTarget=null;aimRing.visible=false;b15Lead(best,_w15);gun.userData.tip.getWorldPosition(_tip);const d=_tip.distanceTo(_w15),h=0.1+d*0.015,pa=arcLine.geometry.attributes.position;
    for(let i=0;i<ARC_N;i++){arcPt(_tip,_w15,h,i/(ARC_N-1),_v15);pa.setXYZ(i,_v15.x,_v15.y,_v15.z);}pa.needsUpdate=true;arcLine.computeLineDistances();arcLine.material.color.setHex(0xff8a1a);arcLine.visible=true;
    b15Ret.visible=true;b15Ret.position.copy(best.pos).setY(best.pos.y+best.h*0.3);const sc=Math.max(0.6,best.len*(best.sp.b.span||1.5)*0.9);b15Ret.scale.set(sc,sc,1);b15Ret.material.rotation+=dt*2.5;
    $('#netLbl').textContent=d.toFixed(0)+'m 조준!';tip('skyaim','주황 조준점이 새를 따라가요. 손을 떼면 그물이 날아가요!');}
  else b15Ret.visible=false;};
function b15NetG(){const g=new T.Group();const disc=new T.Mesh(netDiscGeo,new T.MeshBasicMaterial({color:0xffffff,map:netTex,transparent:true,opacity:0.95,side:T.DoubleSide,depthWrite:false}));disc.rotation.x=-Math.PI/2;
  const rim=new T.Mesh(netRimGeo,new T.MeshLambertMaterial({color:0x5a4a3a}));rim.rotation.x=-Math.PI/2;g.add(disc,rim);
  for(let i=0;i<8;i++){const w=new T.Mesh(GEO.sph,MAT.gloss);const an=i/8*6.283;w.position.set(Math.cos(an),0,Math.sin(an));w.scale.setScalar(0.07);g.add(w);}return g;}
const _ra15=releaseAim;releaseAim=function(){
  if(!(aimHold&&b15Lock&&!b15Lock.gone&&!paused()&&!fainted))return _ra15();
  const c=b15Lock;aimHold=false;b15Lock=null;$('#netLbl').textContent='그물';aimRing.visible=arcLine.visible=false;b15Ret.visible=false;
  gun.userData.tip.getWorldPosition(_tip);const a=_tip.clone(),d=a.distanceTo(c.pos),tt=0.08+d/B15_NV;b15Lead(c,_w15);
  const err=(0.1+d*0.016)*(1+c.spd*0.035),bb=_w15.clone().add(new T.Vector3(R(-err,err),R(-err,err)*0.7,R(-err,err)));
  const g=b15NetG();g.position.copy(a);g.scale.setScalar(0.15);scene.add(g);
  b15Nets.push({g,a,b:bb,t:0,dur:tt,h:0.1+d*0.015,state:'fly',vy:0,spin:0});
  if(Math.random()<(c.sp.b.dodge||0))c.dodge=tt*R(0.3,0.65);
  netCD=0.9*gearNetCD();gunKick=1;sfx('netthrow');};
const _un15=updNets;updNets=function(dt){_un15(dt);
  for(let i=b15Nets.length-1;i>=0;i--){const n=b15Nets[i];
    if(n.state==='fly'){n.t+=dt/n.dur;const k=Math.min(1,n.t);arcPt(n.a,n.b,n.h,k,n.g.position);n.g.scale.setScalar(lerp(0.15,NET_R*0.85,Math.min(1,k*1.6)));
      n.g.lookAt(n.b);n.g.rotateX(Math.PI/2);n.spin+=dt*5;n.g.rotateY(n.spin);
      if(k>0.12){let hit=null;for(const c of creatures){if(c.gone||c.stun>0||c.sp.mode==='swim')continue;if(c.sp.mode!=='bird'&&c.pos.y<b15G(c.pos.x,c.pos.z)+0.9)continue;
          _v15.copy(c.pos);_v15.y+=c.h*0.3;if(_v15.distanceTo(n.g.position)<n.g.scale.x*0.95+c.len*0.45){hit=c;break;}}
        if(hit){netCatch(hit,n);b15Nets.splice(i,1);continue;}}
      if(k>=1){n.state='drop';n.t=0;sfx('miss');toast(pick(['휙! 빗나갔어요. 새가 천천히 돌 때 노려 봐요','아깝다! 앞쪽을 노리면 더 잘 맞아요']),1.8);
        for(const o of creatures)if(o.sp.mode==='bird'&&!o.gone&&o.stun<=0&&o.pos.distanceTo(n.b)<8){if(b15Air(o)){o.dodge=0.05;o.flee=1.5;}else b15Flush(o,true);}}}
    else if(n.state==='drop'){n.vy-=9.8*dt;n.g.position.y+=n.vy*dt;n.t+=dt;const g=b15G(n.g.position.x,n.g.position.z)+0.05;if(n.g.position.y<g)n.g.position.y=g;
      n.g.children[0].material.opacity=0.95*Math.max(0,1-n.t/1.6);if(n.t>1.6){scene.remove(n.g);n.g.children[0].material.dispose();b15Nets.splice(i,1);}}
  }};
/* ---- 조준선·안내 문구 ---- */
const _uc15=updContext;updContext=function(){_uc15();
  const lb=$('#tlabel'),cr=$('#cross');
  if(focus&&focus.sp.mode==='bird'){lb.innerHTML=nm(focus.sp)+'<small>'+(focus.stun>0?'어질어질! 지금이에요':focus.sp.b.big?'그물 발사기로 먼저 묶어요':b15Air(focus)?'날고 있어요! 그물 발사기를 꾹':'살금살금… 날아가기 전에!')+'</small>';return;}
  if(focus||ctxMode==='plane')return;
  const near=findTarget(9,0.86);if(near&&near.sp.mode!=='bird')return;
  let best=null,bd=1e9;for(const c of creatures){if(c.sp.mode!=='bird'||c.gone||!c.mesh.visible)continue;_v15.copy(c.pos).sub(camera.position);const d=_v15.length();if(d>46)continue;if(_v15.dot(camDir)/d<0.93)continue;if(d<bd){bd=d;best=c;}}
  if(!best)return;const air=b15Air(best);
  lb.innerHTML=nm(best.sp)+'<small>'+(best.stun>0?'그물에 걸렸어요! 가까이 가서 잡기':air?(bd<=NET_MAX+6?'그물 발사기를 꾹 눌러 조준!':'너무 높아요 · 내려올 때를 노려요'):(best.sp.b.big?'그물을 던져 묶어요':'살금살금 더 가까이 · 그물도 좋아요'))+'</small>';
  cr.className='hud near';if(bd<32)tip('bird15','하늘을 나는 친구는 그물 발사기 버튼을 꾹 누른 채 새를 바라보면 주황 조준점이 따라가요. 손을 떼면 발사!');};
/* ---- 미끼·업적 ---- */
const _eco15=ecoMul;ecoMul=function(sp){let m=_eco15(sp);if(sp.mode==='bird'){if(fxOn('fruit'))m*=1.5;if(WX.id==='rain')m*=0.6;else if(WX.id==='clear'&&!isNight)m*=1.2;}return m;};
{const SKY=()=>SPECIES.filter(s=>s.grp===4),RAP=['eagleowl','kestrel','harpy','baldeagle','vulture','wedgetail'];
  A13('sky1',0,'첫 하늘 친구','하늘을 나는 친구 처음 잡기',()=>SKY().filter(s=>save.dex[s.id]).length,1,{c:100,s:2});
  A13('sky8',0,'새 박사','하늘을 나는 친구 8종 모으기',()=>SKY().filter(s=>save.dex[s.id]).length,8,{c:600,s:12},'새 박사');
  A13('skyall',0,'하늘의 주인','하늘을 나는 친구 19종을 모두 모으기',()=>SKY().filter(s=>save.dex[s.id]).length,SKY().length,{c:2500,s:40},'하늘의 주인');
  A13('raptor',1,'맹금류 사냥꾼','수리·매·부엉이 무리 3종 잡기',()=>RAP.filter(id=>save.dex[id]).length,3,{c:800,s:15},'매의 눈');}
if(window.__dbg)Object.assign(window.__dbg,{openCatch:o=>openCatch(o),openDio:o=>openDio(o),makePuff:(a,b)=>makePuff(a,b),DIO,arcLine,aimRing,ropeLine,b15Ret,b15Nets,lock15:()=>b15Lock,b15Flush,b15Takeoff,b15LandSpot});
