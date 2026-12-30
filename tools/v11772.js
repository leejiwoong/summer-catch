/* ================= v1.177 생물 3D (C3~, next에 쌓는 중, 릴리즈 전) =================
   v1.176.0 뒤에 next에 쌓는 생물 변경이에요(DESIGN 30장 C3~). 기존 함수를 감싸고, 실패하면 원래 모습으로 돌아가요.
   tools/v11762.js(v1.176.0으로 나감)는 고치지 않아요. */
const CR1203={err:null};
function crErr1203(e){if(!CR1203.err)CR1203.err=String(e&&e.stack||e).slice(0,600);console.warn('cr1203',e);}

/* 1) C3 옆모습 동물(멧돼지·고라니·다람쥐·사자·기린 등 FA_SIDE, 32종 + 다른 지역 옆모습 종)
   전: 옆모습 그림을 세운 판은 카메라 쪽으로 옆으로만 돌았어요. 그래서 내려다보면(가까운 다람쥐·미어캣처럼 작은 친구)
       판을 위에서 비스듬히 보게 돼 그림이 납작한 선처럼 얇아졌어요. 발밑 그림자는 몸 방향과 상관없는 동그라미였어요.
   후: ① 내려다보는 각도만큼(0.8배, 최대 약 50°) 판 윗부분을 카메라 반대쪽으로 눕혀, 위에서 봐도 그림이 제 모양으로 보여요.
         발(판 아래 가장자리)은 땅에 그대로 붙어 있어요. 눈높이에서 보면 거의 그대로예요(먼 친구는 각도가 작아 차이 없음).
       ② 발밑 그림자를 몸 방향으로 긴 타원(몸길이 방향 1.25배 · 옆 폭 0.5배)으로 바꿔 땅에 선 느낌을 줘요.
   기절해서 옆으로 누운 동안은 눕히지 않아요(예전 모습). 끄기: __dbg.SD1203.set(false) */
const SD1203={on:true,k:0.8,max:0.87,n:0,tilted:0,maxT:0,ell:0,set(v){this.on=!!v;if(!v){try{for(const c of creatures){const a=c.art;if(a&&a.side&&a.child)a.child.rotation.x=0;}}catch(e){}}}};
try{
  const _cpY=new T.Vector3();
  function sdTilt1203(dt){if(!SD1203.on)return;let n=0,t=0,mx=0;
    const cy=camera.position.y,cx=camera.position.x,cz=camera.position.z;
    for(const c of creatures){const a=c.art;if(!a||!a.side||!a.child||c.gone)continue;n++;
      if(a.child.rotation.order!=='YXZ')a.child.rotation.order='YXZ';
      let want=0;
      if(!(c.stun>0)&&c.mesh.visible){const p=c.mesh.position,hd=Math.hypot(p.x-cx,p.z-cz),mid=p.y+(c.h||0.3)*0.45;
        const el=Math.atan2(cy-mid,Math.max(0.05,hd));if(el>0)want=-Math.min(SD1203.max,el*SD1203.k);}
      const cur=a.child.rotation.x||0;a.child.rotation.x=cur+(want-cur)*Math.min(1,dt*10);
      if(a.child.rotation.x<-0.05)t++;if(-a.child.rotation.x>mx)mx=-a.child.rotation.x;}
    SD1203.n=n;SD1203.tilted=t;SD1203.maxT=mx;}
  /* 접지 그림자: GX1의 gx1Blobs와 같은 규칙, 옆모습 동물만 몸 방향 타원 */
  const _sdQ=new T.Quaternion(),_sdY=new T.Quaternion();
  const gxOld1203=gx1Blobs;
  gx1Blobs=function(){if(!SD1203.on){SD1203.ell=0;return gxOld1203();}const m=GX1S.m;if(!m)return;let k=0,el=0;
    try{if(!(typeof HOME!=='undefined'&&HOME.on)&&creatures&&creatures.length){const cx=camera.position.x,cz=camera.position.z;
      for(const c of creatures){if(k>=GX1S.cap)break;const o=c.mesh;if(!o||!o.visible||c.gone||!o.parent)continue;const p=o.position;
        const dx=p.x-cx,dz=p.z-cz;if(dx*dx+dz*dz>30*30)continue;if(c.normal&&c.normal.y<0.6)continue;
        const md=c.sp&&c.sp.mode;if(md==='swim'||md==='fish')continue;if(c.sp&&(c.sp.sub==='cicada')&&c.state==='perch')continue;
        const gy=heightAt(p.x,p.z);if(gy<WATER_Y-0.02)continue;const h=Math.max(0,p.y-gy);if(h>6)continue;
        const side=!!(c.art&&c.art.side);
        const len=clamp((c.len||0.3)*(side?1.1:1.35),0.18,3.2);const s=len*(1+h*0.35);
        const st=(c.art?0.55:(HQ?0.28:0.5))*(1-gxSs(0.15,4.5,h));if(st<0.02)continue;
        const e=0.25,hx=heightAt(p.x+e,p.z)-heightAt(p.x-e,p.z),hz=heightAt(p.x,p.z+e)-heightAt(p.x,p.z-e);_gxN.set(-hx/(2*e),1,-hz/(2*e)).normalize();
        _gxQ.setFromUnitVectors(_up,_gxN);
        if(side&&!(c.stun>0)){_sdY.setFromAxisAngle(_up,c.heading||0);_sdQ.copy(_gxQ).multiply(_sdY);
          const L=clamp((c.len||0.3)*1.25,0.2,3.6)*(1+h*0.35),W=clamp((c.len||0.3)*0.5,0.12,1.5)*(1+h*0.35);
          _gxM.compose(_gxP.set(p.x,gy+0.035,p.z),_sdQ,_gxS.set(W,1,L));el++;}
        else _gxM.compose(_gxP.set(p.x,gy+0.035,p.z),_gxQ,_gxS.set(s,1,s*0.85));
        m.setMatrixAt(k,_gxM);GX1S.a.array[k]=st;k++;}}}
    catch(e){crErr1203(e);SD1203.on=false;return gxOld1203();}
    m.count=k;GX1.blobs=k;SD1203.ell=el;if(k){m.instanceMatrix.needsUpdate=true;GX1S.a.needsUpdate=true;}m.material.uniforms.uK.value=1-nf*0.45;};
  const usOld1203=updShadows;let lt1203=performance.now();
  updShadows=function(){const t=performance.now(),dt=Math.min(0.1,(t-lt1203)/1000);lt1203=t;
    try{sdTilt1203(dt);}catch(e){crErr1203(e);SD1203.set(false);}
    usOld1203();};
}catch(e){crErr1203(e);SD1203.on=false;}
function sdAudit1203(){const o={err:CR1203.err,on:SD1203.on,n:SD1203.n,tilted:SD1203.tilted,maxT:+(SD1203.maxT*180/Math.PI).toFixed(1),ell:SD1203.ell,list:[]};
  try{for(const c of creatures){const a=c.art;if(!a||!a.side||!a.child)continue;if(o.list.length<6)o.list.push({id:c.sp.id,tilt:+(-a.child.rotation.x*180/Math.PI).toFixed(1),ord:a.child.rotation.order,stun:c.stun>0});}}catch(e){o.err=o.err||String(e);}
  return o;}
try{if(window.__dbg)Object.assign(window.__dbg,{SD1203,sdAudit1203,CR1203});}catch(e){}
