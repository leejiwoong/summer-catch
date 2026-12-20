/* ================= v1.139 그래픽 고도화 1단계: 지형 · 물 · 시간대 빛 · 접지 그림자 (지웅님 요청 "이제 그래픽들 고도화해줘") =================
   - 땅: v1.6 화면 미분 요철(가까운 땅이 2×2 픽셀 모자이크처럼 보이던 것)을 그림 질감에서 뽑은 부드러운 요철로 바꿔요(고화질 이상, 26m 안).
     넓은 얼룩(마른 풀·짙은 풀·축축한 흙), 가파른 비탈은 바위 결, 물가 2~3m는 젖은 땅(어둡게), 나무·바위·선인장·돌 밑은 접지 그늘.
   - 물: 물가 쪽으로 밀려오는 물결 거품 줄, 부드러운 물가 가장자리, 깊을수록 짙은 색, 햇빛 반짝임 길(고화질 이상), 밤엔 반사를 줄이고 달빛 반짝임.
   - 시간대: 실제 시계에 맞춰 아침(5~9시)엔 맑고 연한 분홍빛, 노을(16시 반~20시)엔 금빛·주황 하늘과 낮은 해(긴 그림자), 낮·밤 바꿀 때도 노을/새벽빛을 지나가요.
     비·흐림·집 안·물속·이상 공간·깊은 바다에선 약하게 또는 끄기.
   - 접지 그림자: 동물·곤충 밑에 부드러운 그림자(날면 높이에 따라 옅고 커짐) — 가볍게 화질(그림자 꺼짐)에서도 땅에 붙어 보여요.
   - 저장: 바뀌는 것 없음(형식 v13 그대로). 성능: 땅 셰이더 그림 3번·작은 그림 1번 더 읽기, 그림자 판 최대 64장 한 번에 그리기.
*/
const GX1={err:null,ph:null,force:null,w:{dawn:0,dusk:0},bakeDirty:true,bakes:0,blobs:0,lastBake:'',dir:1,lastNight:false};
function gx1Err(e){if(!GX1.err){GX1.err=String(e&&e.stack||e).slice(0,1200);console.warn('gx1',e);}}
const GX1U={bake:{value:null},wet:{value:1},varK:{value:1},rock:{value:1},tint:{value:new T.Color(1,1,1)},glow:{value:new T.Color(0,0,0)},gTop:{value:new T.Color(0x4a5a9a)},gBot:{value:new T.Color(0xffb27a)},phw:{value:0},sunD:{value:new T.Vector3().copy(SUN_DIR)}};
/* ---- 굽기 그림(256×256, 200m): R=접지 그늘, G=물가(젖은 땅) ---- */
const GX1B={N:256,data:null,tex:null};
GX1B.data=new Uint8Array(GX1B.N*GX1B.N*4);
GX1B.tex=new T.DataTexture(GX1B.data,GX1B.N,GX1B.N,T.RGBAFormat);GX1B.tex.magFilter=GX1B.tex.minFilter=T.LinearFilter;GX1B.tex.wrapS=GX1B.tex.wrapT=T.ClampToEdgeWrapping;GX1B.tex.needsUpdate=true;
GX1U.bake.value=GX1B.tex;
function gx1Bake(){try{const N=GX1B.N,d=GX1B.data,cell=200/N;d.fill(0);
  const dist=new Float32Array(N*N),BIG=1e4;
  for(let i=0;i<N*N;i++)dist[i]=dData[i*4]>2?0:BIG;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;let v=dist[k];if(v===0)continue;
    if(i>0)v=Math.min(v,dist[k-1]+1);if(j>0){v=Math.min(v,dist[k-N]+1);if(i>0)v=Math.min(v,dist[k-N-1]+1.414);if(i<N-1)v=Math.min(v,dist[k-N+1]+1.414);}dist[k]=v;}
  for(let j=N-1;j>=0;j--)for(let i=N-1;i>=0;i--){const k=j*N+i;let v=dist[k];if(v===0)continue;
    if(i<N-1)v=Math.min(v,dist[k+1]+1);if(j<N-1){v=Math.min(v,dist[k+N]+1);if(i<N-1)v=Math.min(v,dist[k+N+1]+1.414);if(i>0)v=Math.min(v,dist[k+N-1]+1.414);}dist[k]=v;}
  for(let i=0;i<N*N;i++){const m=dist[i]*cell;d[i*4+1]=Math.round(clamp(1-m/2.6,0,1)*255);d[i*4+3]=255;}
  const stamp=(x,z,rad,str)=>{if(!(rad>0)||!isFinite(x)||!isFinite(z))return;const ci=(x+100)/cell-0.5,cj=(z+100)/cell-0.5,rc=rad/cell+1;
    const i0=Math.max(0,Math.floor(ci-rc)),i1=Math.min(N-1,Math.ceil(ci+rc)),j0=Math.max(0,Math.floor(cj-rc)),j1=Math.min(N-1,Math.ceil(cj+rc));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const r=Math.hypot(i-ci,j-cj)*cell/rad;if(r>=1)continue;const f=1-r;const v=Math.round(str*f*f*(3-2*f)*255);const k=(j*N+i)*4;if(v>d[k])d[k]=v;}};
  let n=0;
  if(W&&W.trees)for(const t of W.trees){stamp(t.x,t.z,Math.max(1.2,(t.rb||0.3)*3.6),0.62);n++;}
  if(W&&W.boulders)for(const b of W.boulders){stamp(b.x,b.z,(b.r||0.8)*1.4,0.55);n++;}
  if(W&&W.cacti)for(const c of W.cacti){stamp(c.x,c.z,Math.max(0.8,(c.r||0.4)*1.8),0.45);n++;}
  if(W&&W.stones)for(const s of W.stones){const x=s.mesh?s.mesh.position.x:s.x,z=s.mesh?s.mesh.position.z:s.z;stamp(x,z,Math.max(0.7,(s.r||0.3)*2),0.42);n++;}
  GX1B.tex.needsUpdate=true;GX1.bakes++;GX1.bakeDirty=false;GX1.lastBake=(REG&&REG.id||'?')+':'+n;}catch(e){gx1Err(e);}}
{const _fd=fillDepth;fillDepth=function(){_fd.apply(this,arguments);GX1.bakeDirty=true;};}
/* ---- 땅 셰이더 ---- */
{const ob=terrMat.onBeforeCompile,ok=terrMat.customProgramCacheKey;
  terrMat.onBeforeCompile=function(sh,r){ob.call(this,sh,r);
    sh.uniforms.uGxB=GX1U.bake;sh.uniforms.uGxWet=GX1U.wet;sh.uniforms.uGxVar=GX1U.varK;sh.uniforms.uGxRock=GX1U.rock;
    if(!sh.uniforms.uQ16)sh.uniforms.uQ16=G16.q;
    sh.vertexShader='varying vec3 vGxN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGxN=normalize(mat3(modelMatrix)*objectNormal);');
    let f=sh.fragmentShader;
    // v1.6 화면 미분 요철(2×2 픽셀 모자이크) 끄기
    f=f.replace('if(uQ16>0.5){float bh=','if(false){float bh=');
    f='varying vec3 vGxN;uniform sampler2D uGxB;uniform float uGxWet,uGxVar,uGxRock;float gxGr=0.0;\n'+f;
    f=f.replace('#include <alphamap_fragment>',`{vec3 vc0=vColor.rgb;float gr=clamp((vc0.g-max(vc0.r,vc0.b))*7.0+0.25,0.0,1.0);gxGr=gr;
  float m1=vnoise(vWP.xz*0.045)*0.65+vnoise(vWP.xz*0.13+7.1)*0.35;
  vec3 gt=mix(vec3(0.86,1.0,0.88),vec3(1.1,1.03,0.76),smoothstep(0.32,0.78,m1));
  vec3 st=mix(vec3(0.84,0.82,0.8),vec3(1.0,0.99,0.96),smoothstep(0.3,0.72,m1));
  diffuseColor.rgb*=mix(vec3(1.0),mix(st,gt,gr),uGxVar);
  float sl=1.0-clamp(vGxN.y,0.0,1.0);float rk=smoothstep(0.26,0.5,sl)*uGxRock;
  if(rk>0.001){float l=dot(diffuseColor.rgb,vec3(0.3,0.59,0.11));float sv=vnoise(vec2(vWP.y*4.0,(vWP.x+vWP.z)*0.3))*0.6+vnoise(vWP.xz*2.1+vec2(vWP.y))*0.4;
    vec3 rc=mix(vec3(l)*vec3(1.08,1.0,0.9),diffuseColor.rgb,0.35)*(0.7+0.5*sv);diffuseColor.rgb=mix(diffuseColor.rgb,rc,rk*0.75);}
  vec4 bk=texture2D(uGxB,(vWP.xz+100.0)/200.0);
  float hy=vWP.y-(${WATER_Y.toFixed(2)});float wet=bk.g*(1.0-smoothstep(0.04,0.6,hy))*uGxWet;
  diffuseColor.rgb*=mix(vec3(1.0),vec3(0.6,0.63,0.66),wet);
  diffuseColor.rgb*=1.0-bk.r*0.55;}
#include <alphamap_fragment>`);
    f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(uQ16>0.5&&uArt>0.0&&vWP.y>${WATER_Y.toFixed(2)}){float dv=length(vViewPosition);float fk=1.0-smoothstep(5.0,26.0,dv);
  if(fk>0.01){vec2 tq=vWP.xz*0.2;float e=0.004;vec3 L3=vec3(0.299,0.587,0.114);float h0,hx,hz;
    if(gxGr>0.5){h0=dot(texture2D(tGrass,tq).rgb,L3);hx=dot(texture2D(tGrass,tq+vec2(e,0.0)).rgb,L3);hz=dot(texture2D(tGrass,tq+vec2(0.0,e)).rgb,L3);}
    else{vec2 q=tq*1.4;h0=dot(texture2D(tDirt,q).rgb,L3);hx=dot(texture2D(tDirt,q+vec2(e,0.0)).rgb,L3);hz=dot(texture2D(tDirt,q+vec2(0.0,e)).rgb,L3);}
    vec3 gw=vec3(hx-h0,0.0,hz-h0)*(uQ16>1.5?6.0:4.6)*fk;normal=normalize(normal-(viewMatrix*vec4(gw,0.0)).xyz);}}`);
    sh.fragmentShader=f;};
  terrMat.customProgramCacheKey=function(){return (ok?ok.call(terrMat):'')+'|gx1';};terrMat.needsUpdate=true;}
/* ---- 풀: 나무·바위 밑은 조금 어둡게(접지 그늘) ---- */
function gx1Grass(mt){if(!mt||mt.userData.gx1||!mt.userData.g16)return;mt.userData.gx1=1;const ob=mt.onBeforeCompile,ok=mt.customProgramCacheKey;
  mt.onBeforeCompile=function(sh,r){ob.call(this,sh,r);if(!/varying vec2 vGW16;/.test(sh.fragmentShader))return;sh.uniforms.uGxB=GX1U.bake;
    sh.fragmentShader=sh.fragmentShader.replace('varying vec2 vGW16;','varying vec2 vGW16;uniform sampler2D uGxB;')
      .replace('#include <fog_fragment>','gl_FragColor.rgb*=1.0-texture2D(uGxB,(vGW16+100.0)/200.0).r*0.45;\n#include <fog_fragment>');};
  mt.customProgramCacheKey=function(){return (ok?ok.call(mt):'')+'|gx1';};mt.needsUpdate=true;}
/* ---- 물 셰이더 ---- */
waterU.uPhw=GX1U.phw;
waterMat.fragmentShader=`#include <fog_pars_fragment>
uniform sampler2D dMap,pan,panN;uniform float uTime,spec,panOn,night,uQ,uWind,uPhw;uniform vec3 shallow,deep,skyC,sTop,lDir,lCol;varying vec3 vW;
float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(wh(i),wh(i+vec2(1.0,0.0)),f.x),mix(wh(i+vec2(0.0,1.0)),wh(i+vec2(1.0,1.0)),f.x),f.y);}
vec2 wg(vec2 p){float e=0.2,a=wn(p);return vec2(wn(p+vec2(e,0.0))-a,wn(p+vec2(0.0,e))-a)/e;}
void main(){vec2 uv=(vW.xz+100.0)/200.0;float d=texture2D(dMap,uv).r;if(d<0.004)discard;
 vec2 p=vW.xz;float t=uTime;float wk=0.7+0.3*uWind;
 vec2 g=wg(p*0.8+vec2(t*0.32,t*0.2))*0.55+wg(p*2.1-vec2(t*0.45,-t*0.36))*0.32;
 g+=vec2(sin(p.x*1.7+t*1.3)+sin((p.x+p.y)*3.1+t*2.1)*0.7,cos(p.y*1.9+t*1.1)+sin((p.x-p.y)*2.7-t*1.9)*0.7)*0.18;
 if(uQ>0.5)g+=wg(p*5.5+vec2(t*0.8,t*0.6))*0.18;
 float sh0=1.0-smoothstep(0.0,0.2,d);
 vec3 n=normalize(vec3(-g.x*0.085*wk*(1.0-sh0*0.5),1.0,-g.y*0.085*wk*(1.0-sh0*0.5)));
 vec3 V=normalize(cameraPosition-vW);float nv=max(dot(n,V),0.0);float fr=0.03+0.97*pow(1.0-nv,5.0);
 float d2=texture2D(dMap,uv+n.xz*0.006).r;
 vec3 body=mix(shallow,deep,smoothstep(0.05,0.8,d2));body*=mix(1.0,0.72,smoothstep(0.45,1.0,d2));
 body*=0.92+0.16*wn(p*1.3+n.xz*6.0+t*0.2);
 vec3 r=reflect(-V,n);r.y=abs(r.y);
 vec3 refl=mix(skyC,sTop,pow(clamp(r.y,0.0,1.0),0.5));
 if(panOn>0.0){float el=asin(clamp(r.y,-1.0,1.0));float v=(el+0.06)/1.047;float u=atan(r.z,r.x)/3.14159265+1.0;vec3 pc=mix(texture2D(pan,vec2(u,v)).rgb,texture2D(panN,vec2(u,v)).rgb,night);refl=mix(refl,pc,panOn*smoothstep(-0.01,0.03,v));}
 refl*=mix(1.0,0.5,night);
 vec3 col=mix(body,refl,clamp(0.1+fr*0.85,0.0,0.88));
 vec3 H=normalize(lDir+V);float nh=max(dot(n,H),0.0);float sp=pow(nh,200.0)*2.6;
 if(uQ>0.5){float cs=uQ>1.5?16.0:10.0;vec2 cell=floor(p*cs);float tw=wh(cell+floor(t*5.0+wh(cell)*7.0));sp+=step(0.93,tw)*pow(nh,12.0)*(uQ>1.5?2.0:1.6);sp+=pow(nh,28.0)*0.3*(1.0+uPhw);}
 col+=lCol*sp*spec;
 float fn=wn(p*2.6+vec2(t*0.25,-t*0.18))*0.6+wn(p*8.0-t*0.45)*0.4;
 float edge=1.0-smoothstep(0.0,0.14,d);
 float band=sin(d*58.0+t*1.9+fn*5.0)*0.5+0.5;
 float rim=(1.0-smoothstep(0.0,0.03,d))*smoothstep(0.3,0.62,fn);
 float foam=edge*(smoothstep(0.66,0.95,band)*0.8*smoothstep(0.25,0.6,fn+0.1)+rim*0.9);
 foam=clamp(foam,0.0,1.0)*(1.0-night*0.7);
 col=mix(col,vec3(0.96,0.985,1.0)*mix(1.0,0.35,night),foam*0.82);
 float a=mix(0.3,0.74,smoothstep(0.0,0.9,d));a=max(a,fr*0.92);a*=mix(0.45,1.0,smoothstep(0.004,0.05,d));a=max(a,foam*0.85);
 gl_FragColor=vec4(col,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;waterMat.needsUpdate=true;
/* ---- 하늘: 노을·새벽 색과 해 쪽 지평선 빛 ---- */
{const sm=sky.material;Object.assign(sm.uniforms,{uGxTint:GX1U.tint,uGxGlow:GX1U.glow,uGxPh:GX1U.phw,uGxTop:GX1U.gTop,uGxBot:GX1U.gBot});skyU.sunDir.value=GX1U.sunD.value;sm.uniforms.sunDir=skyU.sunDir;
  sm.fragmentShader=sm.fragmentShader.replace('uniform float overc;','uniform float overc;uniform vec3 uGxTint,uGxGlow,uGxTop,uGxBot;uniform float uGxPh;')
    .replace('float s=max(dot(d,sunDir),0.0);','if(uGxPh>0.001){float az=max(dot(normalize(d.xz+vec2(1e-4)),normalize(sunDir.xz+vec2(1e-4))),0.0);float hb=1.0-smoothstep(-0.06,0.5,y);\n    vec3 gg=mix(uGxBot,uGxTop,pow(clamp(y,0.0,1.0),0.55));c=mix(c,gg*(0.75+0.5*dot(c,vec3(0.3,0.59,0.11))),uGxPh*0.5);c*=mix(vec3(1.0),uGxTint,uGxPh*(0.5+0.5*hb));c+=uGxGlow*(pow(az,5.0)*0.8+0.2)*hb*hb*uGxPh;}\n  float s=max(dot(d,sunDir),0.0);');
  sm.needsUpdate=true;}
/* ---- 시간대 ---- */
const GX1C={dkSun:C(0xffa064),dnSun:C(0xffd2b0),dkSky:C(0xf0b4a0),dnSky:C(0xc8d4ff),dkGr:C(0x6a4a3a),dkFog:C(0xf2b48c),dnFog:C(0xe8d2d8),
  dkTop:C(0x4a5a9a),dnTop:C(0x7aa0e0),dkBot:C(0xffb27a),dnBot:C(0xffd6d0),dkTint:C(0xffaa70),dnTint:C(0xffe2e4),dkGlow:C(0xff8a3a),dnGlow:C(0xffb0a0),dkCloud:C(0xffc8a8),
  _s:new T.Vector3()};
const gx1Bell=(h,a,b,c)=>h<=a||h>=c?0:h<b?(t=>t*t*(3-2*t))((h-a)/(b-a)):(t=>t*t*(3-2*t))(1-(h-b)/(c-b));
function gx1Phase(){if(GX1.force){const f=GX1.force;return{dawn:f==='dawn'?1:0,dusk:f==='dusk'?1:0};}
  const D=new Date(),h=D.getHours()+D.getMinutes()/60;return{dawn:gx1Bell(h,5,6.9,9),dusk:gx1Bell(h,16.4,18.7,20.2)};}
{const _at=applyTime;applyTime=function(){_at.apply(this,arguments);try{
  const k=nf;if(isNight!==GX1.lastNight){GX1.dir=isNight?1:-1;GX1.lastNight=isNight;}
  let {dawn,dusk}=gx1Phase();const tw=Math.sin(Math.PI*clamp(k,0,1));if(tw>0.02){if(GX1.dir>0)dusk=Math.max(dusk,tw*0.95);else dawn=Math.max(dawn,tw*0.9);}
  const off=(typeof HOME!=='undefined'&&HOME.on)||(typeof SW!=='undefined'&&SW.under)||(typeof ANOM!=='undefined'&&ANOM.on)||(typeof SEA!=='undefined'&&SEA.on);
  const wx=typeof WX!=='undefined'?Math.min(1,(WX.ck||0)*0.75+(WX.rk||0)*0.5):0;
  const day=1-k*0.75,mul=off?0:(1-wx)*day;const wd=clamp(dusk*mul,0,1),wm=clamp(dawn*mul,0,1);GX1.w.dawn=wm;GX1.w.dusk=wd;
  const e=Math.max(wd,wm);
  sunL.color.lerp(GX1C.dkSun,wd*0.9).lerp(GX1C.dnSun,wm*0.6);sunL.intensity*=1-0.2*wd-0.1*wm;
  hemi.color.lerp(GX1C.dkSky,wd*0.55).lerp(GX1C.dnSky,wm*0.38);hemi.groundColor.lerp(GX1C.dkGr,wd*0.3);hemi.intensity*=1-0.12*wd;
  scene.fog.color.lerp(GX1C.dkFog,wd*0.7).lerp(GX1C.dnFog,wm*0.45);if(G16&&G16.fogC)G16.fogC.value.copy(scene.fog.color);
  skyU.top.value.lerp(GX1C.dkTop,wd*0.5).lerp(GX1C.dnTop,wm*0.35);skyU.bot.value.lerp(GX1C.dkBot,wd*0.7).lerp(GX1C.dnBot,wm*0.5);
  waterU.lCol.value.lerp(GX1C.dkSun,wd*0.85).lerp(GX1C.dnSun,wm*0.6);waterU.skyC.value.lerp(GX1C.dkBot,wd*0.5).lerp(GX1C.dnBot,wm*0.35);
  cloudMat.color.lerp(GX1C.dkCloud,wd*0.6);
  GX1U.phw.value=e;const sw=wd+wm>1e-4?wd/(wd+wm):1;GX1U.tint.value.copy(GX1C.dnTint).lerp(GX1C.dkTint,sw);GX1U.glow.value.copy(GX1C.dnGlow).lerp(GX1C.dkGlow,sw).multiplyScalar(0.8);GX1U.gTop.value.copy(GX1C.dnTop).lerp(GX1C.dkTop,sw);GX1U.gBot.value.copy(GX1C.dnBot).lerp(GX1C.dkBot,sw);
  // 해 높이: 아침·노을엔 낮게(그림자가 길어져요)
  const sd=GX1U.sunD.value;GX1C._s.set(SUN_DIR.x,0.15,SUN_DIR.z).normalize();sd.copy(SUN_DIR).lerp(GX1C._s,e*0.85).normalize();
  lightDir.copy(sd).lerp(MOON_DIR,k).normalize();waterU.lDir.value.copy(k>0.5?MOON_DIR:sd);
  if(typeof GradeShader!=='undefined')GradeShader.uniforms.warm.value=0.02+0.035*wd+0.01*wm;
}catch(e){gx1Err(e);}};}
/* ---- 접지 그림자(움직이는 친구) ---- */
const GX1S={m:null,a:null,cap:64};
const gxSs=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
{const geo=new T.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);
  const mat=new T.ShaderMaterial({uniforms:{uK:{value:1}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
    vertexShader:'attribute float aS;varying float vS;varying vec2 vUv;varying float vD;void main(){vUv=uv;vS=aS;vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.0);vD=-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform float uK;varying float vS;varying vec2 vUv;varying float vD;void main(){float r=length(vUv-0.5)*2.0;float a=1.0-smoothstep(0.1,1.0,r);a=a*a*vS*uK*(1.0-smoothstep(18.0,30.0,vD));if(a<0.004)discard;gl_FragColor=vec4(0.02,0.03,0.05,a);}'});
  const m=new T.InstancedMesh(geo,mat,GX1S.cap);m.count=0;m.frustumCulled=false;m.renderOrder=1;m.userData.shared=true;m.name='gx1Blob';
  GX1S.a=new T.InstancedBufferAttribute(new Float32Array(GX1S.cap),1);GX1S.a.setUsage(T.DynamicDrawUsage);geo.setAttribute('aS',GX1S.a);m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  GX1S.m=m;scene.add(m);}
const _gxM=new T.Matrix4(),_gxQ=new T.Quaternion(),_gxN=new T.Vector3(),_gxP=new T.Vector3(),_gxS=new T.Vector3();
function gx1Blobs(){const m=GX1S.m;if(!m)return;let k=0;
  try{if(!(typeof HOME!=='undefined'&&HOME.on)&&creatures&&creatures.length){const cx=camera.position.x,cz=camera.position.z;
    for(const c of creatures){if(k>=GX1S.cap)break;const o=c.mesh;if(!o||!o.visible||c.gone||!o.parent)continue;const p=o.position;
      const dx=p.x-cx,dz=p.z-cz;if(dx*dx+dz*dz>30*30)continue;if(c.normal&&c.normal.y<0.6)continue;
      const md=c.sp&&c.sp.mode;if(md==='swim'||md==='fish')continue;if(c.sp&&(c.sp.sub==='cicada')&&c.state==='perch')continue;
      const gy=heightAt(p.x,p.z);if(gy<WATER_Y-0.02)continue;const h=Math.max(0,p.y-gy);if(h>6)continue;
      const len=clamp((c.len||0.3)*(c.art&&c.art.side?1.1:1.35),0.18,3.2);const s=len*(1+h*0.35);
      const st=(c.art?0.55:(HQ?0.28:0.5))*(1-gxSs(0.15,4.5,h));if(st<0.02)continue;
      const e=0.25,hx=heightAt(p.x+e,p.z)-heightAt(p.x-e,p.z),hz=heightAt(p.x,p.z+e)-heightAt(p.x,p.z-e);_gxN.set(-hx/(2*e),1,-hz/(2*e)).normalize();
      _gxQ.setFromUnitVectors(_up,_gxN);_gxM.compose(_gxP.set(p.x,gy+0.035,p.z),_gxQ,_gxS.set(s,1,s*0.85));m.setMatrixAt(k,_gxM);GX1S.a.array[k]=st;k++;}}}catch(e){gx1Err(e);}
  m.count=k;GX1.blobs=k;if(k){m.instanceMatrix.needsUpdate=true;GX1S.a.needsUpdate=true;}m.material.uniforms.uK.value=1-nf*0.45;}
/* 예전 작은 원 그림자(shadowIM) 대신 새 접지 그림자 */
{updShadows=function(){try{if(typeof shadowIM!=='undefined'&&shadowIM){shadowIM.count=0;}}catch(e){}gx1Blobs();if(typeof fshUpdate==='function'){try{fshUpdate();}catch(e){if(typeof FSH!=='undefined'&&!FSH.err){FSH.err=String(e);console.warn('fish shadow',e);}}}};}
/* ---- 연결 ---- */
{const _br=buildRegion;buildRegion=function(id,a){_br.apply(this,arguments);try{GX1.bakeDirty=true;gx1Bake();world.traverse(o=>{if(o.isInstancedMesh&&o.material&&!Array.isArray(o.material))gx1Grass(o.material);});}catch(e){gx1Err(e);}};}
{const _ux=uxFrame;uxFrame=function(dt){_ux.apply(this,arguments);try{if(GX1.bakeDirty)gx1Bake();}catch(e){gx1Err(e);}};}
try{if(world)world.traverse(o=>{if(o.isInstancedMesh&&o.material&&!Array.isArray(o.material))gx1Grass(o.material);});}catch(e){gx1Err(e);}
if(window.__dbg)Object.assign(window.__dbg,{GX1,GX1U,GX1S,gx1Bake,renderer,gfxPhase:p=>{GX1.force=p&&p!=='day'?p:(p==='day'?'day':null);applyTime();return GX1.w;}});
