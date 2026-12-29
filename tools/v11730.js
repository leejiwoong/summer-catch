/* ================= v1.173 디자인 다듬기 1 (날씨·먼 산·들판 이름표·메뉴) =================
   25개 지역·HUD·창을 폰 가로(800×360)·세로(390×844)로 다시 돌아보고, 가장 거칠어 보이던 네 가지를 고쳤어요.
   놀이 내용·코인·저장(v14)·상품 11개·지역 잠금은 v1.171.0 그대로예요. 값과 규칙은 docs/DESIGN.md 15~18장.
   1) 날씨가 눈에 보이게(25개 지역): 흐림·비·안개여도 하늘이 그대로 파랗고 밝아서 맑은 날과 구분이 안 됐어요.
      → 흐림·비는 하늘이 낮은 회색 구름으로 덮이고(비는 더 어둡게), 빛이 차가워지고, 먼 곳이 빗속에 흐려져요.
        안개는 하늘까지 뿌옇게 섞여요. 빗줄기는 더 또렷하게. 추운 4개 지역(북극·로키·알프스·홋카이도)은 비 대신 눈이 내려요.
   2) 먼 산 다시 그리기(산이 있는 지역 전부): 매끈한 회색 원뿔 + 흰 원뿔 모자라서 피라미드처럼 보였어요.
      → 능선·골짜기가 있는 바위산으로(면마다 바위 색이 조금씩 다르고, 눈은 골짜기를 따라 들쭉날쭉 내려와요).
        MB.put으로 들어오는 '먼 큰 원뿔'만 골라 바꿔서, 지역마다 따로 만든 산 함수는 그대로 둬요.
   3) 들판 이름표 한 가지 모양으로(22가지): 놀이마다 색·바탕이 달라(밝은 것 13·어두운 것 9) 한 화면에 5~6개가 알록달록 겹쳤어요.
      → 크림색 카드 + 왼쪽 색 띠(놀이 색) 하나로. 한꺼번에 많이 뜨면 가까운 2개만 크게, 나머지는 한 줄짜리 작은 이름표로.
        가방·메뉴를 열면 이름표는 잠깐 숨어요(가방 위에 소리 말풍선이 덮이던 것).
   4) 메뉴 정리: 아이콘이 그림·이모지 섞여 크기가 달랐고, 폰 가로(800×360)에서는 맨 아래 줄(설정·도움말)이 화면 밖으로 잘렸어요.
      → 아이콘은 같은 크기 둥근 칸에, 괄호 설명은 작은 둘째 줄로. 낮은 화면은 3칸·2칸으로 나누고, 그래도 넘치면 메뉴 안에서 스크롤.
   시험: __dbg.dzAudit1173() = 날씨 값·눈송이 수·산 수·이름표 수·메뉴가 화면 안인지. */
const DZ1173={err:null,wx:{d:0,f:0,snow:0},mt:{n:0,cap:0,tri:0,fb:0},lb:{full:2,on:0,compact:0,hid:false},mn:{split:0,fit:0}};
function dzErr1173(e){if(!DZ1173.err)DZ1173.err=String(e&&e.stack||e).slice(0,600);}

/* ---------- 1) 날씨 ---------- */
const WX1173={cold:{arctic:1,rockies:1,alps:1,hokkaido:1},N:700,snow:null,off:false,
  U:{wxD1173:{value:0},wxF1173:{value:0},wxC1173:{value:new T.Color(0xdde4e6)}},
  cOver:new T.Color(0x9fb0c4),cSunOver:new T.Color(0xdfe6f0),cRainFog:new T.Color(0x8e9ba8),cFogDay:new T.Color(0xdde4e6),cCloud:new T.Color(0x9aa3ae)};
function wxSnow1173(){try{return !!(REG&&WX1173.cold[REG.id]);}catch(e){return false;}}
/* 하늘: 흐림 = 대비 낮은 회색 구름(밤에는 밝아지지 않게), 안개 = 하늘까지 안개 색 */
try{const sm=sky.material;Object.assign(sm.uniforms,WX1173.U);
  const A='{float l=dot(c,vec3(0.3,0.59,0.11));c=mix(c,vec3(l)*vec3(0.8,0.84,0.88)*(1.0-0.25*overc),overc);}';
  if(sm.fragmentShader.indexOf(A)<0)throw new Error('sky overcast line not found');
  sm.fragmentShader=sm.fragmentShader.replace('uniform float overc;','uniform float overc;uniform float wxD1173,wxF1173;uniform vec3 wxC1173;')
    .replace(A,'{float l=dot(c,vec3(0.3,0.59,0.11));vec3 g=mix(vec3(l),vec3(0.62)*(1.0-0.85*night),0.5+0.42*night)*vec3(0.8,0.85,0.92);c=mix(c,g*(1.0-wxD1173),overc);\n   float hz=1.0-smoothstep(0.0,0.55,y);c=mix(c,wxC1173,wxF1173*(0.55+0.45*hz));}');
  sm.needsUpdate=true;}catch(e){dzErr1173(e);}
{const _at1173=applyTime;applyTime=function(){_at1173.apply(this,arguments);try{
  const U=WX1173.U,ck=WX.ck||0,rk=WX.rk||0,fk=WX.fk||0,day=1-nf;
  const off=(typeof HOME!=='undefined'&&HOME.on)||(typeof SW!=='undefined'&&SW.under)||(typeof ANOM!=='undefined'&&ANOM.on)||(typeof SEA!=='undefined'&&SEA.on);
  WX1173.off=!!off;
  if(off){U.wxD1173.value=0;U.wxF1173.value=0;DZ1173.wx.d=0;DZ1173.wx.f=0;return;}
  const snow=wxSnow1173();
  skyU.overc.value=Math.min(0.95,ck*0.8+rk*0.15+fk*0.3);
  U.wxD1173.value=(0.14*ck+(snow?0.1:0.24)*rk)*(0.35+0.65*day);try{stars.material.opacity*=1-skyU.overc.value;}catch(e){}
  sunL.intensity*=1-(snow?0.12:0.3)*rk;if(!snow)hemi.intensity*=1-0.1*rk;
  hemi.color.lerp(WX1173.cOver,0.3*ck*day);sunL.color.lerp(WX1173.cSunOver,0.5*ck*day);
  if(rk>0.01){scene.fog.far=lerp(scene.fog.far,snow?70:95,rk*0.5);scene.fog.color.lerp(snow?WX1173.cFogDay:WX1173.cRainFog,rk*0.5*day);}
  if(fk>0.01)scene.fog.color.lerp(WX1173.cFogDay,fk*0.4*day);
  if(typeof G16!=='undefined'&&G16.fogC)G16.fogC.value.copy(scene.fog.color);
  U.wxC1173.value.copy(scene.fog.color);U.wxF1173.value=Math.min(1,fk+(snow?rk*0.25:0));
  cloudMat.color.lerp(WX1173.cCloud,0.75*ck*day);
  MT1173.U.uMtW1173.value=Math.min(1,fk*1.2+rk*0.7+ck*0.25);
  DZ1173.wx.d=+U.wxD1173.value.toFixed(3);DZ1173.wx.f=+U.wxF1173.value.toFixed(3);
}catch(e){dzErr1173(e);}};}
/* 빗줄기는 또렷하게, 추운 지역은 비 대신 눈송이 */
function wxFlake1173(){return WX1173.tex||(WX1173.tex=canvasTex(32,32,(g)=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.55,'rgba(255,255,255,.95)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);}));}
function wxFall1173(dt){const k=WX.rk||0,snow=wxSnow1173()&&!WX1173.off;
  if(rainM){if(snow)rainM.visible=false;else if(rainM.visible)rainM.material.opacity=0.62*k;}
  let S=WX1173.snow;
  if(!snow||k<=0.01){if(S)S.visible=false;DZ1173.wx.snow=0;return;}
  const N=WX1173.N;
  if(!S){const g=new T.BufferGeometry(),p=new Float32Array(N*3);for(let i=0;i<N;i++){p[i*3]=R(-12,12);p[i*3+1]=R(-3,9);p[i*3+2]=R(-12,12);}
    g.setAttribute('position',new T.BufferAttribute(p,3));
    S=WX1173.snow=new T.Points(g,new T.PointsMaterial({map:wxFlake1173(),color:0xffffff,size:0.2,sizeAttenuation:true,transparent:true,opacity:0.9,depthWrite:false,fog:false}));
    S.frustumCulled=false;S.name='snow1173';scene.add(S);}
  S.visible=true;S.position.copy(camera.position);S.material.opacity=0.95*k;
  const p=S.geometry.attributes.position.array,n=Math.floor(N*k),t=now;
  for(let i=0;i<N;i++){const o=i*3;if(i>=n){p[o+1]=-99;continue;}
    let y=p[o+1]-(1.3+(i%5)*0.2)*dt;p[o]+=Math.sin(t*0.9+i)*0.35*dt;p[o+2]+=Math.cos(t*0.7+i*1.7)*0.3*dt;
    if(y<-3||y>12){y=R(6,9);p[o]=R(-12,12);p[o+2]=R(-12,12);}p[o+1]=y;}
  S.geometry.attributes.position.needsUpdate=true;DZ1173.wx.snow=n;
  if(WX.rg&&AC)queueMicrotask(()=>{try{WX.rg.gain.setTargetAtTime(0,AC.currentTime,0.3);}catch(e){}});   // 눈은 빗소리 없이 조용히
}
{const _ur1173=updRain;updRain=function(dt){_ur1173.apply(this,arguments);try{wxFall1173(dt);}catch(e){dzErr1173(e);}};}
{const _uw1173=updWxChip;updWxChip=function(){const o=_uw1173.apply(this,arguments);
  try{if(WX.id==='rain'&&wxSnow1173()){const l=$('#lWx');if(l)l.textContent=l.textContent.replace('🌧️ 비','🌨️ 눈');}}catch(e){}return o;};}
{const _sw1173=setWx;setWx=function(id,quiet){const snow=id==='rain'&&wxSnow1173(),ch=WX.id!==id;
  const o=_sw1173.call(this,id,snow?true:quiet);
  if(snow&&!quiet&&ch&&started){try{toast('🌨️ 눈이 내려요! 비 오는 날 친구들이 많이 나오고 나비는 숨어요',3.4);}catch(e){}}
  return o;};}
try{$('#cWx').addEventListener('click',e=>{try{if(WX.id==='rain'&&wxSnow1173()){e.stopImmediatePropagation();
  toast(`🌨️ 눈이 내려요 (다음 날씨까지 약 ${Math.max(1,Math.round((WX.t-now)/60))}분)`,3.6);}}catch(x){}},true);}catch(e){dzErr1173(e);}

/* ---------- 2) 먼 산 ---------- */
const MT1173={on:true,N:13,M:6,mat:null,U:{uMtW1173:{value:0}}};
/* 산 재질: 산기슭은 안개에 잠기고 봉우리는 안개 위로 솟아 보여요(날씨 안개·비가 짙으면 봉우리도 함께 가려져요) */
function mtMat1173(){if(MT1173.mat)return MT1173.mat;
  const m=shared(new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:0,specular:0x000000}));
  m.onBeforeCompile=sh=>{sh.uniforms.uMtW1173=MT1173.U.uMtW1173;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vMtY1173;').replace('#include <fog_vertex>','#include <fog_vertex>\nvMtY1173=(modelMatrix*vec4(position,1.0)).y;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vMtY1173;uniform float uMtW1173;')
      .replace('#include <fog_fragment>','#ifdef USE_FOG\n{float ff=smoothstep(fogNear,fogFar,vFogDepth);float kk=mix(1.0,0.5,smoothstep(2.0,34.0,vMtY1173));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff*mix(kk,1.0,uMtW1173));}\n#endif');};
  m.customProgramCacheKey=()=>'mt1173';return MT1173.mat=m;}
function mtOne1173(B,cap,pos,col){
  const N=MT1173.N,M=MT1173.M,H=B.h,rx=B.rx,rz=B.rz,cs=Math.cos(B.ry),sn=Math.sin(B.ry);
  const ph=[R(0,6.28),R(0,6.28),R(0,6.28)],am=[R(0.1,0.17),R(0.05,0.1),R(0.03,0.06)],rmax=am[0]+am[1]+am[2];
  const ridge=a=>am[0]*Math.sin(3*a+ph[0])+am[1]*Math.sin(5*a+ph[1])+am[2]*Math.sin(8*a+ph[2]);
  const lean=[R(-0.12,0.12)*rx,R(-0.12,0.12)*rz];
  const sh=Math.random()<0.6?{a:R(0,6.28),k:R(0.5,1)}:null;   // 어깨 봉우리(옆에 솟은 작은 봉우리)
  const sl=cap?clamp((cap.y-B.y)/H,0.3,0.86):9;   // 눈(모자)이 시작되는 높이
  const W=(lx,lz,y)=>[B.x+lx*cs+lz*sn,y,B.z-lx*sn+lz*cs];
  const V=[];
  for(let j=0;j<M;j++){const t=j/M,row=[],prof=(1-t)*(0.7+0.3*(1-t));   // 위로 갈수록 가팔라지는 옆선
    for(let i=0;i<N;i++){const a=(i+(j%2)*0.5)/N*6.2832,rv=ridge(a);
      let sw=0;if(sh&&j>=M-3){let da=Math.abs(a-sh.a)%6.2832;if(da>3.1416)da=6.2832-da;if(da<1)sw=(1-da)*sh.k*(j===M-3?0.45:1);}
      const rr=prof*(1+rv*(0.45+0.55*(1-t)))*(1+R(-0.035,0.035))*(1+0.55*sw);
      const y=B.y+H*(t+(j?R(-0.018,0.018):0)-0.05*Math.max(0,-rv)/rmax*Math.sin(t*3.1416)+0.09*sw);
      const w=W(Math.cos(a)*rr*rx+lean[0]*t,Math.sin(a)*rr*rz+lean[1]*t,y);w.push(a,t);row.push(w);}
    V.push(row);}
  const top=W(lean[0],lean[1],B.y+H);top.push(0,1);
  const c=new T.Color();
  const face=(a,b,d,ang)=>{
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
    const nx=uy*vz-uz*vy,nz=ux*vy-uy*vx,mx=(a[0]+b[0]+d[0])/3-B.x,mz=(a[2]+b[2]+d[2])/3-B.z;
    if(nx*mx+nz*mz<0){const q=b;b=d;d=q;}   // 바깥쪽을 보게
    const t=(a[4]+b[4]+d[4])/3,rv=ridge(ang)/rmax;
    let m=(0.9+0.2*Math.random())*(1+0.07*rv)*(1+0.045*Math.sin(t*19+ph[1]))*(0.92+0.14*t);if(t<0.2)m*=0.88+0.6*t;
    c.copy(B.c).multiplyScalar(m);
    if(cap){const line=sl+0.1*rv+R(-0.04,0.04);
      if(t>line||(t>line-0.13&&rv<-0.45&&Math.random()<0.6)){c.copy(cap.c).multiplyScalar(0.93+0.07*Math.random());if(rv<-0.2){c.r*=0.9;c.g*=0.93;}}}
    pos.push(a[0],a[1],a[2],b[0],b[1],b[2],d[0],d[1],d[2]);for(let k=0;k<3;k++)col.push(c.r,c.g,c.b);};
  for(let j=0;j<M-1;j++){const L=V[j],Uq=V[j+1];
    for(let i=0;i<N;i++){const i1=(i+1)%N;
      if(j%2===0){face(L[i],L[i1],Uq[i],Uq[i][3]);face(L[i1],Uq[i1],Uq[i],L[i1][3]);}
      else{face(L[i],L[i1],Uq[i1],Uq[i1][3]);face(L[i],Uq[i1],Uq[i],L[i][3]);}}}
  {const L=V[M-1];for(let i=0;i<N;i++){const i1=(i+1)%N;face(L[i],L[i1],top,L[i][3]);}}
}
function mtGeo1173(list){
  const G=new Map();for(const it of list){const k=Math.round(it.x)+'_'+Math.round(it.z);if(!G.has(k))G.set(k,[]);G.get(k).push(it);}
  const pos=[],col=[];let n=0,caps=0;
  for(const arr of G.values()){arr.sort((a,b)=>b.h*b.rx-a.h*a.rx);mtOne1173(arr[0],arr[1]||null,pos,col);n++;if(arr[1])caps++;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.computeVertexNormals();g.computeBoundingSphere();
  DZ1173.mt.n+=n;DZ1173.mt.cap+=caps;DZ1173.mt.tri+=pos.length/9;return g;}
{const _put1173=MB.prototype.put,_build1173=MB.prototype.build;
  MB.prototype.put=function(key,geo,color,p,s,r){
    try{if(MT1173.on&&key==='flat'&&geo&&geo.type==='ConeGeometry'&&!(geo.userData&&geo.userData.shared)&&p){
      const P=geo.parameters,h=P.height*(s?s[1]:1),rx=P.radius*(s?s[0]:1),rz=P.radius*(s?s[2]:1);
      /* 바위 바늘(5각 이하: 마다가스카르 칭기·키나발루 꼭대기)과 매끈한 화산(20각 이상: 하와이)은 원래 모양 그대로 둬요 */
      const sg=P.radialSegments||8;
      if(h>=12&&rx/h>=0.22&&Math.hypot(p[0],p[2])>=105&&sg>=6&&sg<20){
        (this._mt1173||(this._mt1173=[])).push({x:p[0],y:p[1]-h/2,z:p[2],h,rx,rz,ry:r?r[1]:0,c:new T.Color(color),args:[key,geo,color,p,s,r]});return this;}}
    }catch(e){dzErr1173(e);}
    return _put1173.apply(this,arguments);};
  MB.prototype.build=function(opt){let g=null;const list=this._mt1173;this._mt1173=null;
    if(list&&list.length){try{g=mtGeo1173(list);}catch(e){dzErr1173(e);g=null;DZ1173.mt.fb++;for(const it of list)_put1173.apply(this,it.args);}}   // 실패하면 예전 원뿔 그대로
    const root=_build1173.apply(this,arguments);
    if(g){const m=new T.Mesh(g,mtMat1173());m.name='mt1173';root.add(m);}
    return root;};}
{const _br1173=buildRegion;buildRegion=function(id,a){DZ1173.mt.n=0;DZ1173.mt.cap=0;DZ1173.mt.tri=0;const o=_br1173.apply(this,arguments);try{updWxChip();}catch(e){}return o;};}

/* ---------- 3) 들판 이름표 ---------- */
const LB1173={ids:['ms1112','cs1126','sg1128','cr1131','wb1133','at1135','pd1138','ws1142','df1144','db1146','bw1148','fg1150','cp1152','sa1154','jg1156','sl1158','dr1160','ld1162','rs1164','zm1166','bt1168','kn1170'],els:[],full:2};
/* 이름표 크기를 바꿀 때 지킬 것: 놀이 코드가 이름표 크기를 재서 HUD 버튼을 피해 자리를 잡아요.
   · 작게 = 원래 칸 안에서만 줄어들게(너비가 늘지 않게 --lw1173로 막아요)
   · 다시 크게 = 커진 칸이 버튼·칩·다른 이름표를 덮지 않을 때만(덮으면 작은 채로 두고 1초 뒤 다시 봐요) */
function lbObs1173(){const t=performance.now();if(LB1173.obs&&t-LB1173.obsT<1000)return LB1173.obs;const A=[];
  for(const b of document.querySelectorAll('button,[role=button],.chip')){if(b.closest('.ov'))continue;const r=b.getBoundingClientRect();if(r.width<2||r.height<2||r.right<0||r.bottom<0||r.left>innerWidth||r.top>innerHeight)continue;A.push([r.left,r.top,r.right,r.bottom,b]);}
  LB1173.obsT=t;LB1173.obs=A;return A;}
function lbFree1173(el){const r=el.getBoundingClientRect();
  for(const o of lbObs1173()){if(o[4]===el||el.contains(o[4])||!(r.left<o[2]&&o[0]<r.right&&r.top<o[3]&&o[1]<r.bottom))continue;const cs=getComputedStyle(o[4]);if(cs.visibility==='hidden'||+cs.opacity===0||cs.display==='none'||cs.pointerEvents==='none')continue;return false;}
  for(const e of LB1173.els){if(e===el||!e.classList.contains('on'))continue;const q=e.getBoundingClientRect();if(r.left<q.right&&q.left<r.right&&r.top<q.bottom&&q.top<r.bottom)return false;}
  return true;}
function lbSmall1173(el){const w=el.getBoundingClientRect().width;el.style.setProperty('--lw1173',Math.max(60,Math.floor(w))+'px');el.dataset.lc1173='1';}
function lbBig1173(el){const t=performance.now();if(el._lbT1173&&t<el._lbT1173)return false;
  delete el.dataset.lc1173;if(lbFree1173(el)){el.style.removeProperty('--lw1173');el._lbT1173=0;return true;}
  el.dataset.lc1173='1';el._lbT1173=t+1000;DZ1173.lb.keep=(DZ1173.lb.keep||0)+1;return false;}
function lbTick1173(){try{const L=[];let tap=0;
  for(const el of LB1173.els){if(!el.classList.contains('on')){if(el.dataset.lc1173){delete el.dataset.lc1173;el.style.removeProperty('--lw1173');el._lbT1173=0;}continue;}
    const sm=el.querySelector('small'),m=sm&&/(\d+)\s*m\s*$/.exec(sm.textContent||'');
    if(el.classList.contains('tap')||el.dataset.st==='tap'||!m){tap++;if(el.dataset.lc1173)lbBig1173(el);continue;}
    L.push({el,d:+m[1]+(el.dataset.lc1173?1.5:0)});}   // 작아진 이름표는 1.5m 더 가까워져야 다시 커져요(깜빡임 방지)
  L.sort((a,b)=>a.d-b.d);const keep=Math.max(0,LB1173.full-tap);let cn=0;
  L.forEach((x,i)=>{const cpt=i>=keep;if(!!x.el.dataset.lc1173!==cpt){if(cpt)lbSmall1173(x.el);else lbBig1173(x.el);}if(x.el.dataset.lc1173)cn++;});   // 놀이 코드가 class를 통째로 바꿔도 남도록 data 속성으로
  DZ1173.lb.on=L.length+tap;DZ1173.lb.compact=cn;
  const hid=!!(document.querySelector('#bagP.open')||document.querySelector('#menuP.open'));
  if(hid!==DZ1173.lb.hid){DZ1173.lb.hid=hid;document.body.classList.toggle('lbh1173',hid);}
}catch(e){dzErr1173(e);}}
try{for(const id of LB1173.ids){const el=document.getElementById(id);if(!el)continue;
    try{el.style.setProperty('--lb1173',getComputedStyle(el).borderTopColor||'#7cbf5a');}catch(e){}LB1173.els.push(el);}
  const S=LB1173.els.map(e=>'#'+e.id),J=(suf)=>S.map(s=>'body '+s+suf).join(',');
  const st=document.createElement('style');st.id='st1173lb';
  st.textContent=J('')+'{background:rgba(255,253,246,.96)!important;color:#22301c!important;border:1.6px solid rgba(46,74,34,.24)!important;border-left:5px solid var(--lb1173,#7cbf5a)!important;box-shadow:0 3px 10px rgba(20,40,20,.24)!important;max-width:240px}'
    +J('.tap')+'{background:#fff6e6!important;border-color:#ff9a3d!important;border-left-color:#ff6a1a!important}'
    +J('.ob')+'{border-left-color:#7cbf5a!important}'
    +J(' small')+'{opacity:.8!important}'
    +J('[data-lc1173]')+'{padding:2px 8px 3px 7px!important;border-left-width:4px!important;max-width:min(170px,var(--lw1173,170px))!important;opacity:.92}'
    +J('[data-lc1173] small')+'{display:none!important}'
    +J('[data-lc1173] b')+'{font-size:12.5px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    +S.map(s=>'body.lbh1173 '+s).join(',')+'{visibility:hidden!important}';
  document.head.appendChild(st);
  setInterval(lbTick1173,250);
}catch(e){dzErr1173(e);}

/* ---------- 4) 메뉴 ---------- */
const MN1173={tint:{bBrag:'#ffe6ee',bAch:'#fff1cf',bLb:'#e3effd',bCard:'#e3effd',bCloud:'#eaf2ff',bTime:'#fff4cc',bSnd:'#e6f5df',bShop:'#fff1e8',bIap1171:'#f1eaff',bMet:'#e6f5df',bSet:'#eef3ea',bHelp:'#e3f4fd'}};
function mnSplit1173(){let n=0;try{const mp=$('#menuP');if(!mp)return 0;
  for(const b of mp.querySelectorAll('.mi')){const t=MN1173.tint[b.id];if(t)b.style.setProperty('--mb1173',t);
    const sp=b.querySelector(':scope>span:not(.emi)');if(!sp)continue;
    if(sp.querySelector('small.ms1173')){n++;continue;}
    if(sp.children.length)continue;   // <b> 상태 글자가 든 줄은 그대로(둘째 줄로만 내려요)
    const m=/^(.*?)\s*\((.+)\)\s*$/.exec(sp.textContent||'');if(!m)continue;
    sp.textContent=m[1];const sm=document.createElement('small');sm.className='ms1173';sm.textContent=m[2];sp.appendChild(sm);n++;}
  }catch(e){dzErr1173(e);}DZ1173.mn.split=n;return n;}
function mnFit1173(){try{const mp=$('#menuP');if(!mp||!mp.classList.contains('open'))return;
  mp.style.maxHeight='';const r=mp.getBoundingClientRect();let sb=0;try{sb=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-bottom'))||0;}catch(e){}
  const room=Math.floor(innerHeight-sb-6-r.top);if(r.height>room+1){mp.style.maxHeight=Math.max(120,room)+'px';DZ1173.mn.fit++;}
  }catch(e){dzErr1173(e);}}
try{const st=document.createElement('style');st.id='st1173mn';
  st.textContent='#menuP{overflow-y:auto;overscroll-behavior:contain;max-width:calc(100vw - 16px);box-sizing:border-box;min-width:250px}'
    +'#menuP .mi{gap:10px;min-height:50px;padding:6px 10px}'
    +'#menuP .mi>svg,#menuP .mi>.emi{flex:0 0 36px;width:36px;height:36px;box-sizing:border-box;padding:7px;border-radius:12px;background:var(--mb1173,#eef3ea);display:grid;place-items:center;font-size:19px;line-height:1;text-align:center}'
    +'#menuP .mi.dot::after{top:5px;left:36px}'
    +'#menuP .mi>span:not(.emi){display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;min-width:0;word-break:keep-all}'
    +'#menuP .mi>span:not(.emi) b{margin:2px 0 0;font-size:13px}'
    +"#menuP .mi small.ms1173{font:12px/1.25 'Gowun Dodum',system-ui,sans-serif;color:#6b7a70;margin-top:2px}"
    +'@media (max-height:760px){#menuP.open{display:grid;grid-template-columns:1fr 1fr;min-width:min(440px,calc(100vw - 16px))}#menuP .mi{font-size:16px}}'
    +'@media (max-height:560px) and (min-width:600px){#menuP.open{grid-template-columns:1fr 1fr 1fr;min-width:min(620px,calc(100vw - 20px))}}'
    +'@media (max-width:420px){#menuP .mi{gap:8px;padding:6px 8px}#menuP .mi>svg,#menuP .mi>.emi{flex-basis:32px;width:32px;height:32px;padding:6px;font-size:17px}#menuP .mi.dot::after{left:30px}}';
  st.textContent=st.textContent.replace(/#menuP/g,'body #menuP');   // 본문 <style>(뒤에 나옴)보다 앞서게
  document.head.appendChild(st);
  mnSplit1173();
  $('#bMenu').addEventListener('click',()=>{mnSplit1173();requestAnimationFrame(mnFit1173);});
  addEventListener('resize',()=>requestAnimationFrame(mnFit1173));
}catch(e){dzErr1173(e);}

function dzAudit1173(){const o={reg:REG&&REG.id,err:DZ1173.err,wx:{id:WX.id,overc:+skyU.overc.value.toFixed(3),d:DZ1173.wx.d,f:DZ1173.wx.f,snow:DZ1173.wx.snow,cold:wxSnow1173(),chip:($('#lWx')||{}).textContent||'',rain:!!(rainM&&rainM.visible)},
    mt:Object.assign({mesh:0},DZ1173.mt),lb:Object.assign({n:LB1173.els.length},DZ1173.lb),mn:Object.assign({},DZ1173.mn)};
  try{world.traverse(m=>{if(m.name==='mt1173')o.mt.mesh++;});
    const mp=$('#menuP');if(mp&&mp.classList.contains('open')){mnFit1173();const r=mp.getBoundingClientRect();o.mn.rect=[r.left,r.top,r.right,r.bottom].map(Math.round);o.mn.in=r.left>=0&&r.right<=innerWidth+0.5&&r.bottom<=innerHeight+0.5;
      o.mn.scroll=mp.scrollHeight>mp.clientHeight+1;o.mn.cols=getComputedStyle(mp).gridTemplateColumns.split(' ').length;
      o.mn.minH=Math.min(...[...mp.querySelectorAll('.mi')].map(b=>Math.round(b.getBoundingClientRect().height)));
      o.mn.icon=[...mp.querySelectorAll('.mi>svg,.mi>.emi')].map(e=>Math.round(e.getBoundingClientRect().width)).filter((v,i,a)=>a.indexOf(v)===i);}
    const e0=LB1173.els[0];if(e0){const cs=getComputedStyle(e0);o.lb.bg=cs.backgroundColor;o.lb.same=LB1173.els.every(e=>getComputedStyle(e).backgroundColor===cs.backgroundColor);}
  }catch(e){o.err=o.err||String(e&&e.message||e);}
  return o;}
if(window.__dbg)Object.assign(window.__dbg,{DZ1173,WX1173,MT1173,LB1173,dzAudit1173,lbTick1173,mnFit1173,mnSplit1173,wxSnow1173});
