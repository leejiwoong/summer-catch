/* ================= v1.28 물속 화면 다듬기 (ROADMAP D3 마무리) =================
   - 예전 물속 빛줄기는 화면에 붙은 사선 줄무늬(CSS)라서 고개를 돌려도 같은 자리에 그대로 있었어요.
     → 물 위에서 내려오는 3D 빛기둥으로 바꿔요. 물속 세상에 고정돼 있어서 헤엄치며 지나가고, 돌아보면 다른 쪽에 보여요.
       깊이 내려갈수록·밤·비/안개 날에는 약해지고, 물이 얕은 곳(물가 둑)에는 생기지 않아요.
   - 물속에 떠다니는 작은 알갱이(물속 먼지)를 3D로 넣어 헤엄칠 때 움직이는 느낌이 나요(알갱이 1묶음 = 그리기 1번).
   - 물 밖·집 안·땅속에서는 모두 꺼져요. 저장 데이터는 건드리지 않아요(화면만).
*/
const UW1280={on:false,rays:[],pts:null,ptsV:null,ptsD:null,t:0,lvl:0,n:0};
document.head.insertAdjacentHTML('beforeend',`<style>
body.uw1280 #uwO::after{display:none}
</style>`);
{
  /* 빛기둥 그림: 위는 밝고 아래로 사라지는 부드러운 띠 */
  const cv=document.createElement('canvas');cv.width=64;cv.height=256;const g=cv.getContext('2d');
  const img=g.createImageData(64,256);
  for(let y=0;y<256;y++){const v=y/255,fall=Math.pow(1-v,1.6)*Math.min(1,v*10+0.25);
    for(let x=0;x<64;x++){const u=(x+0.5)/64-0.5,prof=Math.exp(-u*u*18)*(0.82+0.18*Math.cos(u*40+v*6));
      const a=Math.max(0,Math.min(1,fall*prof));const i=(y*64+x)*4;img.data[i]=235;img.data[i+1]=252;img.data[i+2]=255;img.data[i+3]=Math.round(a*255);}}
  g.putImageData(img,0,0);
  const tex=new T.CanvasTexture(cv);tex.wrapS=T.ClampToEdgeWrapping;tex.wrapT=T.ClampToEdgeWrapping;
  const geo=new T.PlaneGeometry(1,1);geo.translate(0,-0.5,0);/* 위 끝이 원점 */
  for(let i=0;i<9;i++){
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,opacity:0,depthWrite:false,fog:false,blending:T.AdditiveBlending,side:T.DoubleSide,color:0xd8f6ff}));
    m.rotation.order='YXZ';m.visible=false;m.renderOrder=3;m.frustumCulled=false;
    m.userData={ph:Math.random()*6.28,f:0.5+Math.random()*0.7,w:0.7+Math.random()*1.0,tilt:0.12+Math.random()*0.1,a:0,live:false};
    scene.add(m);UW1280.rays.push(m);}
  /* 물속 알갱이 */
  const N=240,pos=new Float32Array(N*3);UW1280.ptsV=new Float32Array(N*3);UW1280.ptsD=new Float32Array(N);
  for(let i=0;i<N;i++){UW1280.ptsV[i*3]=(Math.random()-0.5)*0.08;UW1280.ptsV[i*3+1]=0.01+Math.random()*0.05;UW1280.ptsV[i*3+2]=(Math.random()-0.5)*0.08;UW1280.ptsD[i]=Math.random()*6.28;}
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));
  const dc=document.createElement('canvas');dc.width=dc.height=32;const d2=dc.getContext('2d');const rg=d2.createRadialGradient(16,16,0,16,16,16);
  rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(0.45,'rgba(240,252,255,.55)');rg.addColorStop(1,'rgba(240,252,255,0)');d2.fillStyle=rg;d2.fillRect(0,0,32,32);
  const pts=new T.Points(pg,new T.PointsMaterial({map:new T.CanvasTexture(dc),size:0.085,sizeAttenuation:true,transparent:true,opacity:0,depthWrite:false,fog:true,color:0xf2fcff}));
  pts.visible=false;pts.frustumCulled=false;pts.renderOrder=3;pts.userData.init=false;scene.add(pts);UW1280.pts=pts;
}
const RAY_R=9.5;
function rayR1280(){const ff=(scene.fog&&scene.fog.far)||10;return clamp(ff*0.85,4,RAY_R);}
function ray1280Place(m,c,first){
  /* 물이 깊은 곳(1m 넘게)에만, 카메라에서 1.6~RAY_R m */
  for(let k=0;k<14;k++){const R=rayR1280(),a=Math.random()*6.283,d=first?1.6+Math.random()*(R-1.6):R*(0.75+Math.random()*0.25);
    const x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;let dep=0;try{dep=depthAt(x,z);}catch(e){}
    if(dep>1){const gy=groundY(x,z);m.position.set(x,WATER_Y+0.02,z);m.userData.h=Math.max(1.2,(WATER_Y-gy)+0.6);m.userData.live=true;m.userData.a=0;m.userData.bx=x;m.userData.ph=Math.random()*6.28;return true;}}
  m.userData.live=false;return false;}
function pts1280Reset(i,c,anyY){const p=UW1280.pts.geometry.attributes.position.array;
  const x=c.x+(Math.random()-0.5)*14,z=c.z+(Math.random()-0.5)*14;let gy=-99;try{gy=groundY(x,z);}catch(e){}
  const top=WATER_Y-0.08,bot=Math.max(gy+0.05,c.y-3.5);if(top<=bot){p[i*3]=x;p[i*3+1]=-999;p[i*3+2]=z;return;}
  p[i*3]=x;p[i*3+2]=z;p[i*3+1]=anyY?bot+Math.random()*(top-bot):bot+Math.random()*0.4;}
function uw1280(dt){
  const under=!!(SW&&SW.under)&&!(typeof HOME!=='undefined'&&HOME.on)&&!(typeof cine!=='undefined'&&cine);
  if(under!==UW1280.on){UW1280.on=under;document.body.classList.toggle('uw1280',under);
    if(!under){for(const m of UW1280.rays){m.visible=false;m.userData.live=false;}UW1280.pts.visible=false;UW1280.pts.userData.init=false;}}
  if(!under)return;
  const c=camera.position;UW1280.t+=dt;const t=UW1280.t;
  const k=clamp((WATER_Y-c.y)/3,0,1),wx=(typeof WX!=='undefined')?(1-0.3*(WX.ck||0))*(1-0.4*(WX.fk||0)):1;
  const lvl=(1-0.88*nf)*(1-0.4*k)*wx;UW1280.lvl=lvl;
  let n=0;
  for(const m of UW1280.rays){const u=m.userData;
    if(!u.live||Math.hypot(m.position.x-c.x,m.position.z-c.z)>rayR1280()+1.5){if(!ray1280Place(m,c,!u.seen)){m.visible=false;continue;}u.seen=true;}
    m.position.x=u.bx+Math.sin(t*0.23+u.ph)*0.25;
    const dx=c.x-m.position.x,dz=c.z-m.position.z,dist=Math.hypot(dx,dz);
    m.rotation.set(0,Math.atan2(dx,dz),0);m.rotation.z=u.tilt;m.scale.set(u.w,u.h,1);
    u.a=Math.min(1,u.a+dt*0.6);
    const ff=(scene.fog&&scene.fog.far)||10,nearF=clamp((dist-0.9)/1.2,0,1),farF=clamp((rayR1280()+1.5-dist)/2,0,1)*clamp(1.25-dist/(ff*1.2),0,1);
    m.material.opacity=0.85*lvl*u.a*nearF*farF*(0.65+0.35*Math.sin(t*u.f+u.ph));
    m.visible=m.material.opacity>0.004;if(m.visible)n++;}
  UW1280.n=n;
  const P=UW1280.pts,pa=P.geometry.attributes.position,p=pa.array,V=UW1280.ptsV,D=UW1280.ptsD,N=p.length/3;
  if(!P.userData.init){for(let i=0;i<N;i++)pts1280Reset(i,c,true);P.userData.init=true;}
  for(let i=0;i<N;i++){const j=i*3;if(p[j+1]<-900){if(Math.random()<0.02)pts1280Reset(i,c,true);continue;}
    p[j]+=(V[j]+Math.sin(t*0.7+D[i])*0.03)*dt;p[j+1]+=V[j+1]*dt;p[j+2]+=(V[j+2]+Math.cos(t*0.6+D[i])*0.03)*dt;
    if(p[j+1]>WATER_Y-0.06||Math.abs(p[j]-c.x)>7.5||Math.abs(p[j+2]-c.z)>7.5||Math.abs(p[j+1]-c.y)>4)pts1280Reset(i,c,Math.abs(p[j]-c.x)>7.5||Math.abs(p[j+2]-c.z)>7.5);}
  pa.needsUpdate=true;P.visible=true;P.material.opacity=0.75*(0.35+0.65*(1-0.7*nf))*(0.8+0.2*k);}
const _swf1280=swFrame;swFrame=function(dt){_swf1280(dt);try{uw1280(dt);}catch(e){console.warn('uw1280',e);}};
const _br1280=buildRegion;buildRegion=function(...a){for(const m of UW1280.rays){m.visible=false;m.userData.live=false;m.userData.seen=false;}if(UW1280.pts){UW1280.pts.visible=false;UW1280.pts.userData.init=false;}UW1280.on=false;document.body.classList.remove('uw1280');return _br1280(...a);};
/* 점검용: 빛기둥·알갱이 상태 (세상 고정 확인용 위치 포함) */
function uwAudit1280(){const vis=UW1280.rays.filter(m=>m.visible);let shallow=0;for(const m of vis){try{if(depthAt(m.position.x,m.position.z)<0.9)shallow++;}catch(e){}}
  const css=getComputedStyle(document.querySelector('#uwO'),'::after').display;
  return{on:UW1280.on,under:!!SW.under,rays:vis.length,shallow,pos:vis.map(m=>[+m.position.x.toFixed(2),+m.position.z.toFixed(2)]),pts:!!(UW1280.pts&&UW1280.pts.visible),ptsOp:+(UW1280.pts?UW1280.pts.material.opacity:0).toFixed(2),lvl:+UW1280.lvl.toFixed(2),cssRays:css};}
if(window.__dbg)Object.assign(window.__dbg,{UW1280,uwAudit1280});
