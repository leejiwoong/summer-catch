/* ================= v1.179 그래픽 기술 (G5-3~, next에 쌓는 중, 릴리즈 전) =================
   1) G5 리본 트레일 3: 탈것 꼬리 (DESIGN 29장 9번)
   전: 탈것(자전거·스케이트보드·지프 2종·카누·모터보트)이 지나가도 땅이나 물에 아무 자국이 없었어요. 먼지·물보라만 잠깐 튀고 사라져서
       방금 어디로 달려왔는지 안 보였어요.
   후: 땅 탈것은 바퀴 자리마다 바퀴 자국(지프 2줄·스케이트보드 2줄·자전거 1줄)이 남아요. 땅 색을 곱해서 어둡게 하니 모래·붉은 흙·풀밭 어디서나
       그 땅이 눌린 색이고, 지프 자국에는 바퀴 무늬가 찍혀요. 약 7초 뒤 천천히 옅어져요.
       물 탈것은 배 꼬리에서 양옆으로 벌어지는 하얀 물결 자국(V자)이 남고, 모터보트는 가운데 거품 줄이 하나 더 있어요. 빠를수록 진하고 벌어지며 흩어져요.
       물에 들어가는 동안 땅 자국은 끊기고, 순간 이동하거나 다른 지역으로 가면 지워요. 탈것·이동·충돌·저장은 그대로예요.
   비용: 점 기록 90개까지(한 대, 땅 약 30m·물 약 40m), 자국 메시 2개(땅 곱하기·물 거품)에 삼각형 534개 이하, 탈것을 안 타고 자국이 다 옅어지면 숨겨 그리지 않아요.
         땅 높이는 점이 고정될 때 한 번만 재요.
   끄기: __dbg.TR1218.set(false). 셰이더가 안 되거나 오류가 나면 자국만 꺼져요(예전 모습). 점검: __dbg.trAudit1218()
   촬영·점검용: TR1218.tNow에 시각(초)을 넣으면 그 시각 기준으로 기록·그리기를 해요(헤드리스는 초당 1장이라 자국이 거의 안 쌓여요). */
const TR1218={on:true,fb:0,err:null,max:90,tNow:null,t:0,draws:0,reg:null,id:null,h:[],live:0,pts:0,
  life:{land:7,water:3.8},
  set(v){this.on=!!v;if(!this.on){this.h.length=0;trHide1218();}return this.on;}};
/* 탈것별 꼬리: land = 바퀴 줄[[옆 자리, 폭]], back = 탈것 가운데에서 꼬리(뒷바퀴·배 꼬리)까지, step = 점 간격 m
   water = 배 반폭(beam)·벌어지는 빠르기(spread m/초)·처음 폭(w0)·넓어지는 빠르기(grow)·가운데 거품(churn) */
const TRV1218={
  bike:{k:'land',lines:[[0,0.1]],back:0.52,step:0.28,tread:0},
  skate:{k:'land',lines:[[-0.09,0.07],[0.09,0.07]],back:0.3,step:0.25,tread:0},
  dunejeep:{k:'land',lines:[[-0.86,0.4],[0.86,0.4]],back:1.15,step:0.35,tread:1},
  safarijeep:{k:'land',lines:[[-0.86,0.4],[0.86,0.4]],back:1.15,step:0.35,tread:1},
  canoe:{k:'water',beam:0.3,back:1.55,step:0.4,spread:0.4,w0:0.17,grow:0.26,churn:0},
  motorboat:{k:'water',beam:0.6,back:1.85,step:0.45,spread:0.9,w0:0.28,grow:0.45,churn:1}};
const TRU1218={uOp:{value:1},uDark:{value:new T.Color(0.42,0.38,0.34)},uTread:{value:0}};
const TRF1218={uOp:{value:1},uFoam:{value:new T.Color(0.94,0.97,1.0)}};
function trErr1218(e){if(!TR1218.err)TR1218.err=String(e&&e.stack||e).slice(0,600);console.warn('tr1218',e);TR1218.fb=1;trHide1218();}
function trHide1218(){try{for(const m of [TR1218.land,TR1218.foam])if(m)m.visible=false;TR1218.live=0;}catch(e){}}
const TR_VS1218='attribute vec4 aR;varying vec4 vR;void main(){vR=aR;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
function trMesh1218(kind){const key=kind==='land'?'land':'foam';if(TR1218[key])return TR1218[key];
  const L=3,n=TR1218.max,V=L*n*2,g=new T.BufferGeometry(),idx=[];
  for(let l=0;l<L;l++)for(let i=0;i<n-1;i++){const v=(l*n+i)*2;idx.push(v,v+2,v+1,v+1,v+2,v+3);}
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(V*3),3));g.setAttribute('aR',new T.BufferAttribute(new Float32Array(V*4),4));g.setIndex(idx);g.setDrawRange(0,0);
  let mt;
  if(kind==='land')mt=new T.ShaderMaterial({uniforms:TRU1218,transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,fog:false,
    blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.DstColorFactor,blendDst:T.ZeroFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    vertexShader:TR_VS1218,
    fragmentShader:`uniform float uOp,uTread;uniform vec3 uDark;varying vec4 vR;
void main(){float a=abs(vR.y);float edge=1.0-smoothstep(0.5,1.0,a);
  float tr=mix(1.0,0.62+0.38*step(0.45,fract(vR.w*4.2+a*0.55)),uTread);
  float al=clamp(vR.z*edge*tr*uOp,0.0,1.0);gl_FragColor=vec4(mix(vec3(1.0),uDark,al),1.0);}`});
  else mt=new T.ShaderMaterial({uniforms:TRF1218,transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    vertexShader:TR_VS1218,
    fragmentShader:`uniform float uOp;uniform vec3 uFoam;varying vec4 vR;
float h1218(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n1218(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h1218(i),h1218(i+vec2(1,0)),f.x),mix(h1218(i+vec2(0,1)),h1218(i+vec2(1,1)),f.x),f.y);}
void main(){float a=abs(vR.y);float edge=1.0-smoothstep(0.3,1.0,a);
  float n=n1218(vec2(vR.w*2.6,vR.y*1.7+vR.w*0.4))*0.65+n1218(vec2(vR.w*7.0,vR.y*4.0))*0.35;
  float br=smoothstep(vR.x*0.75-0.05,vR.x*0.75+0.3,n);
  float al=clamp(vR.z*edge*(0.45+0.55*n)*br*uOp,0.0,1.0);gl_FragColor=vec4(uFoam,al);}`});
  const mesh=new T.Mesh(g,mt);mesh.name='tr1218'+key;mesh.frustumCulled=false;mesh.renderOrder=kind==='land'?2:5;mesh.matrixAutoUpdate=false;mesh.visible=false;
  scene.add(mesh);TR1218[key]=mesh;
  {const t0=performance.now();const tick=()=>{try{const p=renderer.properties.get(mt),pr=p&&p.currentProgram;
      if(!pr){if(performance.now()-t0<180000)setTimeout(tick,1500);return;}
      if(pr.diagnostics&&pr.diagnostics.runnable===false){TR1218.fb=1;trHide1218();console.warn('tr1218 셰이더 실패 → 탈것 자국 끔');}}catch(e){}};setTimeout(tick,1500);}
  return mesh;}
/* 기록: [x,z,heading,시각,빠르기 0~1,끊김,지나온 거리,땅 높이 캐시] — 0번은 늘 지금 자리(움직이는 머리), 1번부터 고정 */
function trRec1218(t){const H=TR1218.h;
  const id=RIDE.on&&RIDE.id;const S=id&&TRV1218[id];if(!S)return;
  if(TR1218.id!==id){H.length=0;TR1218.id=id;}
  const sh=Math.sin(RIDE.h),ch=Math.cos(RIDE.h),x=RIDE.px+sh*S.back,z=RIDE.pz+ch*S.back;
  let vmax=8;try{vmax=vehStats(id).vmax;}catch(e){}
  const k=Math.max(0,Math.min(1,(RIDE.v||0)/Math.max(1,vmax)));
  const gap=S.k==='land'?(heightAt(x,z)<WATER_Y+0.02?1:0):0;
  const a=H[0];if(!a){H.unshift([x,z,RIDE.h,t,k,gap,0,null]);return;}
  const da=Math.hypot(a[0]-x,a[1]-z);
  if(da>6){H.length=0;H.unshift([x,z,RIDE.h,t,k,gap,0,null]);return;}/* 순간 이동하면 끊어요 */
  const b=H[1];
  if(b){const db=Math.hypot(b[0]-x,b[1]-z);if(db<S.step){a[0]=x;a[1]=z;a[2]=RIDE.h;a[3]=t;a[4]=k;a[5]=gap;a[6]=b[6]+db;a[7]=null;return;}}
  else if(da<0.02){a[3]=t;a[4]=k;return;}
  H.unshift([x,z,RIDE.h,t,k,gap,a[6]+da,null]);
  while(H.length>TR1218.max)H.pop();}
function trPrune1218(t,S){const H=TR1218.h,L=S&&S.k==='water'?TR1218.life.water:TR1218.life.land;while(H.length>1&&t-H[H.length-1][3]>L)H.pop();return L;}
const _trS1218=new T.Vector3();
function trDraw1218(t){const H=TR1218.h,S=TR1218.id&&TRV1218[TR1218.id];
  if(!S||H.length<2){trHide1218();return;}
  const life=trPrune1218(t,S);if(H.length<2){trHide1218();return;}
  const land=S.k==='land',mesh=trMesh1218(land?'land':'water'),other=TR1218[land?'foam':'land'];if(other)other.visible=false;
  const n=TR1218.max,pos=mesh.geometry.attributes.position.array,ar=mesh.geometry.attributes.aR.array,N=H.length;
  let lines=0;
  if(land){TRU1218.uTread.value=S.tread?1:0;
    for(let l=0;l<S.lines.length;l++){const [off,w]=S.lines[l];
      for(let i=0;i<N;i++){const p=H[i],v=(l*n+i)*2,cx=Math.cos(p[2]),sx=-Math.sin(p[2]);
        const wx=p[0]+cx*off,wz=p[1]+sx*off,ex=cx*w*0.5,ez=sx*w*0.5;
        let yc=p[7];if(!yc||yc.length<S.lines.length*2){yc=[];for(const [o2,w2] of S.lines){const ax=p[0]+cx*o2,az=p[1]+sx*o2;yc.push(groundY(ax-cx*w2*0.5,az-sx*w2*0.5)+0.07,groundY(ax+cx*w2*0.5,az+sx*w2*0.5)+0.07);}if(i>0)p[7]=yc;}
        const age=Math.max(0,t-p[3]),f=1-Math.max(0,Math.min(1,(age-life*0.55)/(life*0.45))),al=p[5]?0:0.85*f*(0.55+0.45*Math.min(1,p[4]*1.6+0.2));
        pos.set([wx-ex,yc[l*2],wz-ez,wx+ex,yc[l*2+1],wz+ez],v*3);ar.set([age/life,-1,al,p[6],age/life,1,al,p[6]],v*4);}
      lines++;}}
  else{const Wy=WATER_Y+0.03,LS=[[-1,S.spread,S.w0,S.grow,life]];LS.push([1,S.spread,S.w0,S.grow,life]);if(S.churn)LS.push([0,0,0.42,0.55,Math.min(life,1.9)]);
    for(let l=0;l<LS.length;l++){const [sd,sp,w0,gr,lf]=LS[l];
      for(let i=0;i<N;i++){const p=H[i],v=(l*n+i)*2,cx=Math.cos(p[2]),sx=-Math.sin(p[2]),age=Math.max(0,t-p[3]);
        const off=sd*(S.beam+age*sp),w=w0+age*gr,ox=p[0]+cx*off,oz=p[1]+sx*off,ex=cx*w*0.5,ez=sx*w*0.5;
        const f=Math.max(0,1-age/lf),al=(0.25+0.75*p[4])*Math.pow(f,1.4)*(sd===0?0.75:0.85);
        pos.set([ox-ex,Wy,oz-ez,ox+ex,Wy,oz+ez],v*3);ar.set([age/lf,-1,al,p[6]+l*7.3,age/lf,1,al,p[6]+l*7.3],v*4);}
      lines++;}
    TRF1218.uFoam.value.setRGB(0.94,0.97,1.0).multiplyScalar(1-0.6*(typeof nf==='number'?nf:0));}
  /* 줄마다 점 수(N)만큼만 이어 그려요: 남는 칸은 마지막 점으로 접어 둬요 */
  for(let l=0;l<lines;l++)for(let i=N;i<n;i++){const v=(l*n+i)*2,u=(l*n+N-1)*2;pos.copyWithin(v*3,u*3,u*3+6);ar.copyWithin(v*4,u*4,u*4+8);ar[v*4+2]=0;ar[v*4+6]=0;}
  mesh.geometry.setDrawRange(0,lines*(n-1)*6);mesh.geometry.attributes.position.needsUpdate=true;mesh.geometry.attributes.aR.needsUpdate=true;
  mesh.visible=true;TR1218.live=lines;TR1218.pts=N;TR1218.draws++;}
function trTick1218(dt){if(!TR1218.on||TR1218.fb){trHide1218();return;}
  if(!REG||REG.id!==TR1218.reg){TR1218.reg=REG&&REG.id;TR1218.h.length=0;}
  const away=(typeof HOME!=='undefined'&&HOME.on)||(typeof SEA!=='undefined'&&SEA.on)||(typeof ANOM!=='undefined'&&ANOM.on);
  if(away){TR1218.h.length=0;trHide1218();return;}
  if(!paused()&&dt>0)TR1218.t+=Math.min(dt,0.25);
  const t=TR1218.tNow!=null?TR1218.tNow:TR1218.t;
  trRec1218(t);trDraw1218(t);}
try{const _rf1218=rideFrame;rideFrame=function(dt){const r=_rf1218.apply(this,arguments);try{trTick1218(dt);}catch(e){trErr1218(e);}return r;};}
catch(e){trErr1218(e);}
function trAudit1218(){const ok={};for(const k of ['land','foam']){const m=TR1218[k];ok[k]=null;try{const p=m&&renderer.properties.get(m.material),pr=p&&p.currentProgram;if(pr)ok[k]=!(pr.diagnostics&&pr.diagnostics.runnable===false);}catch(e){}}
  const m=TR1218.land&&TR1218.land.visible?TR1218.land:TR1218.foam&&TR1218.foam.visible?TR1218.foam:null;
  return {err:TR1218.err,on:TR1218.on,fb:TR1218.fb,id:TR1218.id,pts:TR1218.h.length,maxPts:TR1218.max,live:TR1218.live,
    vis:{land:!!(TR1218.land&&TR1218.land.visible),foam:!!(TR1218.foam&&TR1218.foam.visible)},tri:m?m.geometry.drawRange.count/3:0,
    triMax:m?m.geometry.index.count/3:0,ok,draws:TR1218.draws,len:TR1218.h.length>1?+(TR1218.h[0][6]-TR1218.h[TR1218.h.length-1][6]).toFixed(2):0};}
try{if(window.__dbg)Object.assign(window.__dbg,{TR1218,TRV1218,trAudit1218,trTick1218});}catch(e){}
