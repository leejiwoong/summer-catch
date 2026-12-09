/* ================= v1.8 동물 움직임: 부드러운 방향 전환 · 경사 따라 눕기 · 개체별 템포 · 무리 이동 · 함께 도망 =================
   - 그림(옆모습) 동물은 방향을 바꿀 때 종이 인형처럼 휙 뒤집히지 않고 얇아졌다 돌아서요. 비탈에서는 몸이 경사를 따라 기울어요.
   - 위에서 본 그림·3D 동물은 보이는 방향을 부드럽게 따라 돌리고, 땅 기울기에 맞춰 눕혀요.
   - 개체마다 걸음 템포(0.85~1.15배)가 달라요. 얼룩말·스프링복·미어캣·캥거루 등은 무리로 다니고, 하나가 놀라면 함께 도망가요.
   - 물고기 떼는 앞선 친구를 따라 헤엄치고, 하나가 놀라면 같이 흩어져요. 도마뱀은 가끔 혼자 짧게 종종 뛰어다녀요. */
const HERD18={zebra:4,springbok:5,meerkat:4,roo:3,capybara:3,emu:2,giraffe:2,elephant:3,warthog:2,bighorn:3,gorani:2,tapir:2,monkey:3,jackrabbit:2,wombat:2};
const SCHOOL18={neon:1,piranha:1,medaka:1,pirami:1,angel:1,tilapia:1,rainbow:1,pupfish:1,bitterling:1,beodeul:1,tadpole:1};
const M18={on:true,tilt:new T.Quaternion(),n:new T.Vector3(),a:new T.Vector3(),b:new T.Vector3(),cr:new T.Vector3(),up:new T.Vector3(0,1,0),fr:0};
const GROUND18={walk:1,beast:1,run:1,hop:1,snake:1};
function tnorm18(x,z,e,out){const hx=heightAt(x-e,z)-heightAt(x+e,z),hz=heightAt(x,z-e)-heightAt(x,z+e);return out.set(hx,2*e,hz).normalize();}
/* 같은 종 무리: 태어날 때 근처 무리 곁에 서요 */
const _mc18=makeCreature;makeCreature=function(sp,spot){const c=_mc18(sp,spot);try{
  c.ind=R(0.85,1.15);
  const n=HERD18[sp.id];if(n&&sp.mode==='beast'){let best=null,bd=40;for(const o of creatures){if(o===c||o.sp.id!==sp.id||o.gone)continue;const d=Math.hypot(o.pos.x-c.pos.x,o.pos.z-c.pos.z);if(d<bd){const k=creatures.filter(q=>q.herd===(o.herd||o)&&!q.gone).length;if(k<n){bd=d;best=o;}}}
    if(best){const L=best.herd||best;for(let i=0;i<8;i++){const a=R(0,6.283),r=R(1.6,4),x=L.pos.x+Math.sin(a)*r,z=L.pos.z+Math.cos(a)*r;if(Math.abs(x)<84&&Math.abs(z)<84&&!isWater(x,z)){c.pos.set(x,heightAt(x,z),z);c.home.copy(L.home);c.target.copy(c.pos);c.herd=L;c.heading=L.heading+R(-0.5,0.5);break;}}}}
  }catch(e){}return c;};
/* 무리는 우두머리 근처로 목적지를 잡아요 */
const _nw18=newWalk;newWalk=function(c,r,away){_nw18(c,r,away);if(away||!c.herd||c.herd.gone)return;const L=c.herd;
  const x=lerp(c.target.x,L.target.x+R(-2.5,2.5),0.7),z=lerp(c.target.z,L.target.z+R(-2.5,2.5),0.7);if(Math.abs(x)<84&&Math.abs(z)<84&&!isWater(x,z))c.target.set(x,heightAt(x,z),z);};
/* 물고기 떼: 가까운 같은 종(먼저 태어난 친구)을 따라가요 */
const _ns18=newSwim;newSwim=function(c){_ns18(c);if(!SCHOOL18[c.sp.id])return;let L=null,bd=4.5;for(const o of creatures){if(o===c)break;if(o.sp!==c.sp||o.gone)continue;const d=Math.hypot(o.pos.x-c.pos.x,o.pos.z-c.pos.z);if(d<bd){bd=d;L=o;}}
  if(L){const x=L.target.x+R(-0.8,0.8),z=L.target.z+R(-0.8,0.8);if(isDeep(x,z))c.target.set(x,c.pos.y,z);}};
function alarm18(c){const sp=c.sp;
  if(sp.mode==='beast'&&!sp.aggro){const L=c.herd||c;for(const o of creatures){if(o===c||o.gone||o.sp.id!==sp.id||o.stun>0)continue;if((o.herd||o)!==L&&Math.hypot(o.pos.x-c.pos.x,o.pos.z-c.pos.z)>9)continue;
      if(o.state==='wander'||o.state==='alert'||o.state==='look'||o.state==='curious'){o.state='flee';o.t=R(2.8,4.5);o.zig=0;const dx=c.target.x-c.pos.x,dz=c.target.z-c.pos.z,x=o.pos.x+dx*R(0.8,1.1)+R(-2,2),z=o.pos.z+dz*R(0.8,1.1)+R(-2,2);
        if(Math.abs(x)<84&&Math.abs(z)<84&&!isWater(x,z))o.target.set(x,heightAt(x,z),z);else newWalk(o,14,true);}}}
  else if(sp.mode==='swim'){for(const o of creatures){if(o===c||o.gone||o.sp!==sp||o.flee>0)continue;if(Math.hypot(o.pos.x-c.pos.x,o.pos.z-c.pos.z)>3.5)continue;
      const x=o.pos.x+(c.target.x-c.pos.x)+R(-0.6,0.6),z=o.pos.z+(c.target.z-c.pos.z)+R(-0.6,0.6);if(isDeep(x,z)){o.target.set(x,o.pos.y,z);o.flee=0.9;o.cool=0.6;}}}}
/* 매 프레임: 원래 움직임 뒤에 보이는 자세만 다듬어요 */
const _uc18=updCreature;updCreature=function(c,dt,t){
  const sp=c.sp,m=sp.mode,pre=c.state,pf=c.flee||0;
  /* 개체별 템포: 묶이거나 잡히는 중이 아닐 때만 */
  let k=c.stun>0||m==='bird'||m==='stone'?1:(c.ind||1);
  /* 도마뱀: 가끔 혼자 짧게 종종(겁먹지 않았을 때) */
  if(m==='run'&&!c.dash&&c.stun<=0&&c.dist>4&&c.dist<40&&Math.random()<dt*0.07){let a=c.heading+R(-1.6,1.6);const d=R(0.6,1.6);for(let i=0;i<5;i++){const x=c.pos.x+Math.sin(a)*d,z=c.pos.z+Math.cos(a)*d;if(!isWater(x,z)&&Math.abs(x)<84&&Math.abs(z)<84){c.dash={a:c.pos.clone(),b:new T.Vector3(x,0,z),t:0,d:d/R(2,3.2),soft:1};c.heading=a;break;}a+=R(-1,1);}}
  _uc18(c,dt*k,t);
  if(c.gone||!c.mesh||!c.mesh.parent)return;
  if((m==='beast'&&c.state==='flee'&&pre!=='flee')||(m==='swim'&&c.flee>0&&pf<=0))alarm18(c);
  if(!M18.on||!c.mesh.visible||c.dist>55||c.stun>0)return;
  const A=c.art,side=A&&A.side;
  const ground=GROUND18[m]||(m==='perch'&&(c.state==='crawl'||c.state==='fall'));
  if(!ground)return;
  /* 땅 기울기(3프레임마다 새로 재고 부드럽게) */
  const L=Math.max(0.25,c.len*0.5);
  if(!c.sn)c.sn=new T.Vector3(0,1,0);
  if((c.nT=(c.nT||0)-dt)<0){c.nT=0.07+Math.random()*0.04;tnorm18(c.pos.x,c.pos.z,L,M18.n);if(M18.n.y<0.5)M18.n.set(0,1,0);c.sn.lerp(M18.n,0.5).normalize();}
  if(side){/* 옆모습 그림: 뒤집기를 부드럽게 + 비탈에서 앞쪽이 들리게 */
    A.fx=A.fx===undefined?A.flip:A.fx;A.fx=lerp(A.fx,A.flip,Math.min(1,dt*9));const sx=Math.abs(A.fx)<0.12?Math.sign(A.fx||A.flip)*0.12:A.fx;A.child.scale.x=sx;
    const fx=Math.sin(c.heading),fz=Math.cos(c.heading),hf=heightAt(c.pos.x+fx*L,c.pos.z+fz*L),hb=heightAt(c.pos.x-fx*L,c.pos.z-fz*L);
    M18.cr.setFromMatrixColumn(camera.matrixWorld,0);const dx=(fx*M18.cr.x+fz*M18.cr.z)*2*L,dy=hf-hb;
    const roll=clamp(Math.atan2(dy*Math.sign(dx||1),Math.max(Math.abs(dx),L*0.8)),-0.42,0.42);A.roll=lerp(A.roll||0,roll,Math.min(1,dt*6));A.child.rotation.z=A.roll;
  }else{
    /* 보이는 방향을 부드럽게 따라 돌기 */
    if(c.vh===undefined)c.vh=c.heading;let dh=Math.atan2(Math.sin(c.heading-c.vh),Math.cos(c.heading-c.vh));const rate=m==='hop'||m==='run'?14:m==='snake'?5:7;
    c.vh+=clamp(dh,-rate*dt,rate*dt);dh=Math.atan2(Math.sin(c.vh-c.heading),Math.cos(c.vh-c.heading));if(Math.abs(dh)>1e-3)c.mesh.rotateOnWorldAxis(M18.up,dh);
    /* 경사 따라 눕기(서 있는 동물은 조금만) */
    const amt=sp.upright?0.35:1;M18.a.copy(M18.up).lerp(c.sn,amt).normalize();M18.tilt.setFromUnitVectors(M18.up,M18.a);c.mesh.quaternion.premultiply(M18.tilt);
    /* 네 발 동물: 걸을 때 살짝 들썩 */
    if(m==='beast'&&c.moving>0.2&&!sp.hopGait)c.mesh.position.y+=Math.abs(Math.sin(c.walkPh))*Math.min(0.05,c.h*0.05);
  }
};
if(window.__dbg)Object.assign(window.__dbg,{M18,HERD18,alarm18});
