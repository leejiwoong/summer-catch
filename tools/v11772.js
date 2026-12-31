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

/* 2) C4 나비·잠자리 몸통 (모델 butter = 나비·나방, dragon·firefly = 잠자리·반딧불이, 그림 모델 kind 2·3)
   전: 날개를 접었다 펴는 판 하나라 몸통도 판의 가운데 줄일 뿐이었어요. 옆에서 보면 날개 밑에 종이 같은 선만 보이고,
       잠자리는 눈높이에서 보면 머리카락처럼 가는 선이었어요.
   후: 그림 가운데 몸통 줄을 따라 가늘고 둥근 몸(머리·가슴·배)을 하나 세워요. 몸 위·옆에는 그림의 몸통 색이 그대로 입혀지고
       (위에서 보면 예전과 같아 보여요), 빛을 받아 둥글게 보여요. 날개 뿌리는 몸 윗부분에 붙어 있어요.
       몸 길이는 그림 가운데 줄에서 색이 이어진 구간, 굵기는 그 줄의 실제 폭(잠자리 배처럼 가는 곳은 가늘게)과 곤충 몸 모양 중 작은 값이에요.
       날개 접기 범위(uBW) 안에만 있어서 날갯짓은 그대로예요. 한 종에 한 번만 그림을 읽고(256칸), 한 마리 삼각형 약 400개.
   그림을 못 읽었으면 예전 모양으로 두었다가 읽히면 붙여요(0.4초마다). 실패하면 예전 모양 그대로. 끄기(전후 비교용): __dbg.CB1207.set(false) */
const CB1207={on:true,err:null,n:{prof:0,body:0,wait:0,fb:0,glass:0},cache:{},pend:[],
  set(v){this.on=!!v;try{for(const c of creatures){const b=c.art&&c.art.cb1207;if(b)b.visible=this.on;}}catch(e){}}};
function cbErr1207(e){CB1207.n.fb++;if(!CB1207.err)CB1207.err=String(e&&e.stack||e).slice(0,600);console.warn('cb1207',e);}
/* 곤충 몸 모양(머리 t=0 → 배 끝 t=1, 가장 굵은 곳 1) */
const CB_PROF1207=[[0,0.2],[0.03,0.5],[0.08,0.6],[0.11,0.45],[0.16,0.9],[0.26,1.0],[0.36,0.82],[0.6,0.7],[0.85,0.5],[0.96,0.3],[1,0.08]];
function cbP1207(t){const P=CB_PROF1207;for(let i=1;i<P.length;i++)if(t<=P[i][0]){const a=P[i-1],b=P[i],k=(t-a[0])/Math.max(1e-6,b[0]-a[0]);return a[1]+(b[1]-a[1])*k;}return P[P.length-1][1];}
/* 그림 가운데 줄 읽기: 몸 구간(z)과 줄마다 반폭(판 단위). 반환 null = 아직 못 읽음, false = 쓸 수 없음 */
function cbProf1207(tex,asp,bw){const img=tex&&tex.image;if(!img||!(img.width>0)||!(img.height>0))return null;
  const key=(img.src||img.currentSrc||tex.uuid)+'|'+bw.toFixed(4);let R=CB1207.cache[key];if(R!==undefined)return R;
  const W=256,H=Math.max(32,Math.min(320,Math.round(W*img.height/img.width)));const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(img,0,0,W,H);const a=cx.getImageData(0,0,W,H).data;
  const A=(x,y)=>a[(y*W+x)*4+3],c0=W>>1,lim=Math.max(2,Math.round(bw/asp*W));
  const hw=new Float32Array(H),on=new Uint8Array(H);
  for(let y=0;y<H;y++){let cc=-1;for(const dx of [0,-1,1,-2,2])if(A(c0+dx,y)>110){cc=c0+dx;break;}if(cc<0)continue;on[y]=1;
    let l=0,r=0;while(l<lim&&cc-l-1>=0&&A(cc-l-1,y)>110)l++;while(r<lim&&cc+r+1<W&&A(cc+r+1,y)>110)r++;hw[y]=(l+r+1)/2;}
  /* 가장 긴 연속 구간(한두 줄 끊김은 이어요) */
  let best=[0,-1],s=-1,gap=0;for(let y=0;y<=H;y++){if(y<H&&on[y]){if(s<0)s=y;gap=0;}else if(s>=0){gap++;if(gap>2||y===H){const e=y-gap;if(e-s>best[1]-best[0])best=[s,e];s=-1;gap=0;}}}
  const n=best[1]-best[0]+1;if(n<H*0.2){CB1207.cache[key]=false;return false;}
  /* 이미지 y → 판 z: 위쪽(y=0)이 z=+0.5(머리) */
  const zOf=y=>0.5-(y+0.5)/H,toX=p=>p/W*asp;
  R={z0:zOf(best[0]),z1:zOf(best[1]),hw:Array.from(hw.slice(best[0],best[1]+1),v=>toX(v)),lim:toX(lim)};
  CB1207.cache[key]=R;CB1207.n.prof++;return R;}
function cbGeo1207(R,bw,y0){const RS=26,SEG=8,P=[],UV=[],I=[];const len=R.z0-R.z1,Rm=bw*0.88,asp=R.asp;
  const hwAt=t=>{const f=t*(R.hw.length-1),i=Math.floor(f),k=f-i,a=R.hw[Math.min(R.hw.length-1,i)],b=R.hw[Math.min(R.hw.length-1,i+1)];return a+(b-a)*k;};
  const rad=[];for(let j=0;j<=RS;j++){const t=j/RS;let r=Math.min(Rm*cbP1207(t),hwAt(t)*0.95);rad.push(Math.max(0,r));}
  /* 가로 3칸 평균으로 매끈하게 */
  const rs=rad.map((r,j)=>j===0||j===RS?r*0.6:(rad[j-1]+2*r+rad[j+1])/4);
  const uvOf=(x,z)=>[-x/asp+0.5,z+0.5];
  for(let j=0;j<=RS;j++){const t=j/RS,z=R.z0-len*t,r=rs[j],ry=r*0.95,yc=y0-ry*0.25;
    for(let k=0;k<SEG;k++){const an=k/SEG*Math.PI*2,x=Math.cos(an)*r,y=yc+Math.sin(an)*ry;P.push(x,y,z);UV.push(...uvOf(x,z));}}
  const capF=P.length/3;P.push(0,y0-rs[0]*0.2,R.z0+len*0.01);UV.push(...uvOf(0,R.z0));
  const capB=P.length/3;P.push(0,y0-rs[RS]*0.2,R.z1-len*0.01);UV.push(...uvOf(0,R.z1));
  for(let j=0;j<RS;j++)for(let k=0;k<SEG;k++){const a=j*SEG+k,b=j*SEG+(k+1)%SEG,c=a+SEG,d=b+SEG;I.push(a,c,b,b,c,d);}
  for(let k=0;k<SEG;k++){I.push(capF,k,(k+1)%SEG);const o=RS*SEG;I.push(capB,o+(k+1)%SEG,o+k);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(I);
  g.computeVertexNormals();g.computeBoundingSphere();return g;}
function cbMat1207(a,sp,rare){const m=a.mat;if(!FA_GLASS.has(fieldKey(sp,rare)))return m;
  /* 투명 날개 재질(잠자리·반딧불이)은 몸만 불투명 재질로(깊이를 써야 판의 몸 줄이 몸 위로 비치지 않아요) */
  const b=new T.MeshBasicMaterial({map:m.map,side:T.DoubleSide,fog:true,alphaTest:0.5});b.userData.u=m.userData.u;b.onBeforeCompile=m.onBeforeCompile;b.customProgramCacheKey=()=>'fieldArt1cb';
  b.color.copy(m.color);ARTC.push(b);a.cbMat1207=b;CB1207.n.glass++;return b;}
function cbTry1207(o,sp,rare){const a=o&&o.userData&&o.userData.art;if(!a||a.side||!(a.kind===2||a.kind===3)||a.cb1207)return true;
  const mesh=a.child.children[0];if(!mesh||!mesh.material||!mesh.material.map)return true;
  const bw=a.u&&a.u.uBW?a.u.uBW.value:0;if(!(bw>0))return true;const asp=FIELD_ART[fieldKey(sp,rare)];if(!asp)return true;
  const R=cbProf1207(mesh.material.map,asp,bw);if(R===null)return false;if(R===false){CB1207.n.fb++;return true;}
  const y0=sp.mode==='swim'?0:0.03;const g=cbGeo1207(Object.assign({asp},R),bw,y0);
  const body=new T.Mesh(g,cbMat1207(a,sp,rare));body.name='cb1207';body.frustumCulled=false;body.visible=CB1207.on;a.child.add(body);a.cb1207=body;CB1207.n.body++;return true;}
try{
  const _ga1207=getArtModel;
  getArtModel=function(sp,rare){const o=_ga1207.apply(this,arguments);try{if(!cbTry1207(o,sp,rare)){CB1207.n.wait++;CB1207.pend.push([o,sp,rare]);}}catch(e){cbErr1207(e);}return o;};
  setInterval(()=>{if(!CB1207.pend.length)return;const L=CB1207.pend;CB1207.pend=[];
    for(const it of L){const o=it[0],a=o.userData.art;if(!o.parent&&!(a&&a.child&&a.child.children[0]&&a.child.children[0].geometry&&a.child.children[0].geometry.attributes.position))continue;
      try{if(!cbTry1207(it[0],it[1],it[2]))CB1207.pend.push(it);}catch(e){cbErr1207(e);}}},400);
  const _da1207=disposeArt;
  disposeArt=function(c){try{const b=c&&c.art&&c.art.cbMat1207;if(b){const i=ARTC.indexOf(b);if(i>=0)ARTC.splice(i,1);b.dispose();c.art.cbMat1207=null;}}catch(e){cbErr1207(e);}return _da1207.apply(this,arguments);};
}catch(e){cbErr1207(e);}
function cbAudit1207(){const o={err:CB1207.err,on:CB1207.on,n:CB1207.n,fly:0,body:0,list:[]};
  try{for(const c of creatures){const a=c.art;if(!a||a.side||!(a.kind===2||a.kind===3))continue;o.fly++;const b=a.cb1207;if(b){o.body++;
    if(o.list.length<8){const bb=(b.geometry.computeBoundingBox(),b.geometry.boundingBox);o.list.push({id:c.sp.id,len:+(bb.max.z-bb.min.z).toFixed(3),w:+(bb.max.x-bb.min.x).toFixed(4),h:+(bb.max.y-bb.min.y).toFixed(4),bw:+a.u.uBW.value.toFixed(4),tri:b.geometry.index.count/3,vis:b.visible,glass:b.material!==a.mat});}}}}
  catch(e){o.err=o.err||String(e);}return o;}
try{if(window.__dbg)Object.assign(window.__dbg,{CB1207,cbAudit1207});}catch(e){}

/* ---- C5 1단계(12-31 0시 회차 → 01-01 0시): 물속 물고기 떼가 물 위에서 보이게 ----
   물 셰이더(GX1)는 깊은 물에서 물빛을 74%까지 덮어(투명도 0.3~0.74 + 반사) 떼가 물 밑 돌과 같은 색으로 묻혀 거의 안 보였어요.
   → 떼 재질(그림 떼 FS1195.mat·예전 떼 FS1120.mat)만 물 다음에 그리고(renderOrder 4, transparent), 카메라가 물 위일 때
   물 깊이에 따라 물빛을 18~50%만 섞어요(얕으면 또렷, 깊으면 흐리게). 물속에서 볼 때는 섞지 않아요. 그림 읽기·점 수·그리기 횟수 그대로.
   끄기: __dbg.FV1211.set(false) = 예전처럼 물 밑에 그림. 셰이더가 안 되면 되돌아가요(fb). */
const FV1211={on:true,fb:0,err:null,mats:[],n:{patch:0,school:0}};
const FVU1211={uFvOn:{value:1},uFvWy:{value:WATER_Y},uFvK0:{value:0.18},uFvK1:{value:0.32}};
function fvErr1211(e){if(!FV1211.err)FV1211.err=String(e&&e.stack||e).slice(0,300);}
function fvPatch1211(m){if(!m||m.userData.fv1211)return;m.userData.fv1211=1;const ob=m.onBeforeCompile,ok=m.customProgramCacheKey;
  m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);
    try{sh.uniforms.uFvOn=FVU1211.uFvOn;sh.uniforms.uFvWy=FVU1211.uFvWy;sh.uniforms.uFvK0=FVU1211.uFvK0;sh.uniforms.uFvK1=FVU1211.uFvK1;
      sh.uniforms.uFvSh=waterU.shallow;sh.uniforms.uFvDp=waterU.deep;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vFvY1211;')
        .replace('#include <project_vertex>','#include <project_vertex>\n{vec4 fw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nfw=instanceMatrix*fw;\n#endif\nvFvY1211=(modelMatrix*fw).y;}');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vFvY1211;uniform float uFvOn,uFvWy,uFvK0,uFvK1;uniform vec3 uFvSh,uFvDp;')
        .replace('#include <fog_fragment>','if(uFvOn>0.5&&cameraPosition.y>uFvWy){float fd=clamp(uFvWy-vFvY1211,0.0,4.0),fs=smoothstep(0.0,2.5,fd);\n  gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(uFvSh,uFvDp,fs)*0.9,uFvK0+uFvK1*fs);}\n#include <fog_fragment>');
      FV1211.n.patch++;}catch(e){fvErr1211(e);}};
  m.customProgramCacheKey=function(){return (ok?ok.call(m):'')+'|fv1211';};m.needsUpdate=true;FV1211.mats.push(m);}
function fvApply1211(s){if(!s||!s.m)return;const on=FV1211.on&&!FV1211.fb;
  /* 꺼져 있는 동안 생긴 떼도 재질은 미리 고쳐 둬요(물빛 섞기는 uFvOn으로만 켜고 끔) */
  if(!FV1211.fb)fvPatch1211(s.m.material);const m=s.m.material;if(m.transparent!==on){m.transparent=on;m.needsUpdate=true;}s.m.renderOrder=on?4:2;FV1211.n.school++;}
function fvSet1211(b){FV1211.on=!!b;FVU1211.uFvOn.value=FV1211.on&&!FV1211.fb?1:0;
  for(const m of FV1211.mats){const t=FV1211.on&&!FV1211.fb;if(m.transparent!==t){m.transparent=t;m.needsUpdate=true;}}
  for(const s of FS1120.list)if(s.m)s.m.renderOrder=FV1211.on&&!FV1211.fb?4:2;}
FV1211.set=fvSet1211;
try{const _fm1211=fsMake1120;fsMake1120=function(sp,at){const s=_fm1211.apply(this,arguments);try{fvApply1211(s);}catch(e){fvErr1211(e);}return s;};
  /* 셰이더가 안 되면(진단 runnable false) 예전 모습으로 */
  setInterval(()=>{if(FV1211.fb||!FV1211.mats.length)return;try{for(const m of FV1211.mats){const pr=renderer.properties.get(m),cp=pr&&pr.currentProgram;
      if(cp&&cp.diagnostics&&cp.diagnostics.runnable===false){FV1211.fb=1;fvSet1211(FV1211.on);break;}}}catch(e){fvErr1211(e);}},2000);
  for(const s of FS1120.list)fvApply1211(s);
}catch(e){fvErr1211(e);}
function fvAudit1211(){const o={err:FV1211.err,on:FV1211.on,fb:FV1211.fb,patch:FV1211.n.patch,mats:FV1211.mats.length,schools:0,late:0,tr:0,ok:null};
  try{for(const s of FS1120.list){if(!s.m)continue;o.schools++;if(s.m.renderOrder>2)o.late++;if(s.m.material.transparent)o.tr++;}
    for(const m of FV1211.mats){const pr=renderer.properties.get(m),cp=pr&&pr.currentProgram;if(cp&&cp.diagnostics){o.ok=cp.diagnostics.runnable!==false&&o.ok!==false;}else if(cp&&o.ok===null)o.ok=true;}}
  catch(e){o.err=o.err||String(e);}return o;}
try{if(window.__dbg)Object.assign(window.__dbg,{FV1211,FVU1211,fvAudit1211});}catch(e){}