/* ================= v1.6 그래픽 업그레이드: ACES 톤매핑 · 빛·그림자 · 하늘·높이 안개·구름 그림자 · 물 반사/굴절/물가 거품 · 촘촘한 풀·바람 · 지면 디테일 · 거리별 디테일(LOD) =================
   화질 프리셋(가볍게=낮음 / 고화질=보통 / 최고화질=높음)에 맞춰 자동으로 켜고 끕니다. 프레임이 떨어지면 기존 자동 화질 조절이 한 단계씩 낮춰요. */
const G16={q:{value:1},wind:{value:1},cs:{value:0.2},fogC:{value:new T.Color(0xcfe7f2)}};
const G16P=[ // 0 낮음 · 1 보통 · 2 높음
  {exp:0.8,shExt:0,carpet:0,cr:0,fogMul:0.9},
  {exp:0.76,shExt:24,carpet:2600,cr:13,fogMul:1},
  {exp:0.75,shExt:34,carpet:6400,cr:19,fogMul:1.08}];
/* ---- 1) 톤매핑(ACES) · 색감 ---- */
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=G16P[1].exp;
pvR.toneMapping=T.ACESFilmicToneMapping;pvR.toneMappingExposure=0.82;
GradeShader.uniforms.sat.value=1.1;GradeShader.uniforms.warm.value=0.02;
GradeShader.fragmentShader='uniform sampler2D tDiffuse;uniform float sat,warm;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(0.2126,0.7152,0.0722));'+
  'float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float vib=1.0+(sat-1.0)*2.2*(1.0-clamp((mx-mn)*1.6,0.0,1.0));c.rgb=mix(vec3(l),c.rgb,vib);'+
  'c.r+=warm*l;c.b-=warm*0.6*l;gl_FragColor=c;}';
/* ---- 2) 높이 안개: 낮은 골짜기·물가에 옅은 안개가 깔리고 먼 곳이 부드럽게 흐려져요 ---- */
{const SC=T.ShaderChunk;
  SC.fog_pars_vertex='#ifdef USE_FOG\n\tvarying float vFogDepth;\n\tvarying float vFogWY;\n#endif';
  SC.fog_vertex='#ifdef USE_FOG\n\tvFogDepth = - mvPosition.z;\n\tvFogWY = ( transpose( mat3( viewMatrix ) ) * ( mvPosition.xyz - viewMatrix[3].xyz ) ).y;\n#endif';
  SC.fog_pars_fragment='#ifdef USE_FOG\n\tuniform vec3 fogColor;\n\tvarying float vFogDepth;\n\tvarying float vFogWY;\n\t#ifdef FOG_EXP2\n\t\tuniform float fogDensity;\n\t#else\n\t\tuniform float fogNear;\n\t\tuniform float fogFar;\n\t#endif\n#endif';
  SC.fog_fragment='#ifdef USE_FOG\n\t#ifdef FOG_EXP2\n\t\tfloat fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );\n\t#else\n\t\tfloat fogFactor = smoothstep( fogNear, fogFar, vFogDepth );\n\t\tfloat hz16 = ( 1.0 - exp( - vFogDepth * 9.0 / max( fogFar, 1.0 ) ) ) * exp( - max( vFogWY - '+(WATER_Y-0.3).toFixed(2)+', 0.0 ) * 0.11 ) * 0.26;\n\t\tfogFactor = max( fogFactor, hz16 );\n\t#endif\n\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );\n#endif';}
/* ---- 구름 그림자(땅·풀 위로 천천히 지나가요) ---- */
const CS16='float cs16n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453),b=fract(sin(dot(i+vec2(1.0,0.0),vec2(127.1,311.7)))*43758.5453),c=fract(sin(dot(i+vec2(0.0,1.0),vec2(127.1,311.7)))*43758.5453),d=fract(sin(dot(i+vec2(1.0,1.0),vec2(127.1,311.7)))*43758.5453);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}\n'+
  'float cs16(vec2 p,float t){vec2 q=p*0.012+vec2(t*0.011,t*0.004);float n=cs16n(q)*0.6+cs16n(q*2.3+3.1)*0.28+cs16n(q*5.3+7.7)*0.12;return smoothstep(0.5,0.7,n);}\n';
const mainRe16=/void\s+main\s*\(\s*\)\s*\{/;
/* ---- 3) 땅: 구름 그림자 + 그림 질감에서 뽑은 요철(normal) 디테일 ---- */
{const ob=terrMat.onBeforeCompile;terrMat.onBeforeCompile=(sh,r)=>{ob(sh,r);sh.uniforms.uCS16=G16.cs;sh.uniforms.uQ16=G16.q;
  sh.fragmentShader=sh.fragmentShader.replace(mainRe16,'uniform float uCS16,uQ16;\n'+CS16+'void main() {')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(uQ16>0.5){float bh=dot(diffuseColor.rgb,vec3(0.3,0.59,0.11));vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition);float hx=dFdx(bh),hy=dFdy(bh);vec3 r1=cross(dpy,normal),r2=cross(normal,dpx);float dd=dot(dpx,r1);vec3 gr=sign(dd)*(hx*r1+hy*r2);float fk=(uQ16>1.5?2.4:1.6)*(1.0-smoothstep(8.0,34.0,length(vViewPosition)));normal=normalize(abs(dd)*normal-gr*fk);}')
    .replace('#include <fog_fragment>','gl_FragColor.rgb*=1.0-cs16(vWP.xz,uTime)*uCS16;\n#include <fog_fragment>');};
  terrMat.customProgramCacheKey=()=>'terr16';terrMat.needsUpdate=true;}
/* ---- 4) 풀: 들판을 지나가는 바람결(돌풍 물결) + 구름 그림자 ---- */
function g16Grass(mt){if(!mt||mt.userData.g16||typeof mt.onBeforeCompile!=='function'||!/gust/.test(String(mt.onBeforeCompile)))return;mt.userData.g16=1;const ob=mt.onBeforeCompile;
  mt.onBeforeCompile=(sh,r)=>{ob(sh,r);if(!/uniform float uTime;/.test(sh.vertexShader))return;sh.uniforms.uWind16=G16.wind;sh.uniforms.uCS16=G16.cs;
    sh.vertexShader=sh.vertexShader.replace('uniform float uTime;','uniform float uTime;uniform float uWind16;varying vec2 vGW16;')
      .replace('#include <begin_vertex>\n#ifdef USE_INSTANCING','#include <begin_vertex>\nvGW16=(modelMatrix*vec4(position,1.0)).xz;\n#ifdef USE_INSTANCING\n{vec2 ip=instanceMatrix[3].xz;vGW16=ip;float wv=sin(dot(ip,vec2(0.11,0.045))-uTime*1.6)*0.5+0.5;wv=wv*wv*wv;float bend=position.y*position.y*(0.12+0.55*wv)*uWind16;transformed.x+=bend*0.85;transformed.z+=bend*0.35;transformed.y-=bend*0.3;}');
    sh.fragmentShader=sh.fragmentShader.replace(mainRe16,'uniform float uTime;uniform float uCS16;varying vec2 vGW16;\n'+CS16+'void main() {')
      .replace('#include <fog_fragment>','gl_FragColor.rgb*=1.0-cs16(vGW16,uTime)*uCS16;\n#include <fog_fragment>');};
  mt.customProgramCacheKey=()=>'grass16';mt.needsUpdate=true;}
/* ---- 5) 하늘: 지평선을 안개 색과 맞춰 먼 땅이 하늘에 자연스럽게 녹아요 ---- */
{const sm=sky.material;skyU.fogC16=G16.fogC;sm.uniforms.fogC16=G16.fogC;
  sm.fragmentShader=sm.fragmentShader.replace('uniform float overc;','uniform float overc;uniform vec3 fogC16;')
    .replace('float s=max(dot(d,sunDir),0.0);','{float hz=1.0-smoothstep(-0.02,0.16,y);c=mix(c,fogC16,hz*0.35);}\n  float s=max(dot(d,sunDir),0.0);');sm.needsUpdate=true;}
/* ---- 6) 물: 하늘·구름 반사, 바닥 굴절 일렁임, 물가 거품 띠, 햇빛 반짝임 ---- */
waterU.pan=skyU.pan;waterU.panN=skyU.panN;waterU.panOn=skyU.panOn;waterU.night=skyU.night;waterU.sTop=skyU.top;waterU.uQ=G16.q;waterU.uWind=G16.wind;
waterMat.fragmentShader=`#include <fog_pars_fragment>
uniform sampler2D dMap,pan,panN;uniform float uTime,spec,panOn,night,uQ,uWind;uniform vec3 shallow,deep,skyC,sTop,lDir,lCol;varying vec3 vW;
float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(wh(i),wh(i+vec2(1.0,0.0)),f.x),mix(wh(i+vec2(0.0,1.0)),wh(i+vec2(1.0,1.0)),f.x),f.y);}
vec2 wg(vec2 p){float e=0.2,a=wn(p);return vec2(wn(p+vec2(e,0.0))-a,wn(p+vec2(0.0,e))-a)/e;}
void main(){vec2 uv=(vW.xz+100.0)/200.0;float d=texture2D(dMap,uv).r;if(d<0.004)discard;
 vec2 p=vW.xz;float t=uTime;float wk=0.7+0.3*uWind;
 vec2 g=wg(p*0.8+vec2(t*0.32,t*0.2))*0.55+wg(p*2.1-vec2(t*0.45,-t*0.36))*0.32;
 g+=vec2(sin(p.x*1.7+t*1.3)+sin((p.x+p.y)*3.1+t*2.1)*0.7,cos(p.y*1.9+t*1.1)+sin((p.x-p.y)*2.7-t*1.9)*0.7)*0.18;
 if(uQ>0.5)g+=wg(p*5.5+vec2(t*0.8,t*0.6))*0.18;
 vec3 n=normalize(vec3(-g.x*0.085*wk,1.0,-g.y*0.085*wk));
 vec3 V=normalize(cameraPosition-vW);float nv=max(dot(n,V),0.0);float fr=0.03+0.97*pow(1.0-nv,5.0);
 float d2=texture2D(dMap,uv+n.xz*0.006).r;
 vec3 body=mix(shallow,deep,smoothstep(0.05,0.8,d2));
 body*=0.92+0.16*wn(p*1.3+n.xz*6.0+t*0.2);
 vec3 r=reflect(-V,n);r.y=abs(r.y);
 vec3 refl=mix(skyC,sTop,pow(clamp(r.y,0.0,1.0),0.5));
 if(panOn>0.0){float el=asin(clamp(r.y,-1.0,1.0));float v=(el+0.06)/1.047;float u=atan(r.z,r.x)/3.14159265+1.0;vec3 pc=mix(texture2D(pan,vec2(u,v)).rgb,texture2D(panN,vec2(u,v)).rgb,night);refl=mix(refl,pc,panOn*smoothstep(-0.01,0.03,v));}
 vec3 col=mix(body,refl,clamp(0.1+fr*0.85,0.0,0.88));
 vec3 H=normalize(lDir+V);float nh=max(dot(n,H),0.0);float sp=pow(nh,200.0)*2.6;
 if(uQ>1.5){vec2 cell=floor(p*16.0);float tw=wh(cell+floor(t*5.0+wh(cell)*7.0));sp+=step(0.93,tw)*pow(nh,14.0)*1.8;}
 col+=lCol*sp*spec;
 float fn=wn(p*2.6+vec2(t*0.25,-t*0.18))*0.6+wn(p*8.0-t*0.45)*0.4;
 float edge=1.0-smoothstep(0.0,0.12,d);
 float band=sin(d*60.0-t*2.0+fn*5.0)*0.5+0.5;
 float foam=edge*(smoothstep(0.62,0.95,band)*0.75+(1.0-smoothstep(0.0,0.035,d)))*smoothstep(0.3,0.7,fn+0.15);
 foam=clamp(foam,0.0,1.0)*(1.0-night*0.6);
 col=mix(col,vec3(0.96,0.985,1.0),foam*0.8);
 float a=mix(0.3,0.72,smoothstep(0.0,0.9,d));a=max(a,fr*0.92);a=max(a,foam*0.85);
 gl_FragColor=vec4(col,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;waterMat.needsUpdate=true;
/* ---- 7) 가까운 곳만 풀을 훨씬 촘촘하게(거리별 디테일): 내 주변 반경 안에서만 풀포기를 더 깔아요 ---- */
const G16C={m:null,bx:null,by:null,bz:null,bc:null,n:0,lx:1e9,lz:1e9,cap:0};
function g16CarpetFree(){if(G16C.m){G16C.m.parent&&G16C.m.parent.remove(G16C.m);G16C.m.dispose&&G16C.m.dispose();G16C.m=null;}G16C.lx=G16C.lz=1e9;}
function g16CarpetBuild(){g16CarpetFree();const q=G16P[QL]||G16P[1];if(!QA.grass||!q.carpet)return;
  const src=QA.grass.m,n=QA.grass.n,a=src.instanceMatrix.array,ca=src.instanceColor&&src.instanceColor.array;
  G16C.n=n;G16C.bx=new Float32Array(n);G16C.by=new Float32Array(n);G16C.bz=new Float32Array(n);G16C.bc=ca?new Float32Array(n*3):null;
  for(let i=0;i<n;i++){G16C.bx[i]=a[i*16+12];G16C.by[i]=a[i*16+13];G16C.bz[i]=a[i*16+14];if(ca){G16C.bc[i*3]=ca[i*3];G16C.bc[i*3+1]=ca[i*3+1];G16C.bc[i*3+2]=ca[i*3+2];}}
  const m=new T.InstancedMesh(src.geometry,src.material,q.carpet);m.count=0;m.frustumCulled=false;m.receiveShadow=true;
  if(ca){m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(q.carpet*3),3);}
  m.userData.shared=true;G16C.m=m;G16C.cap=q.carpet;world.add(m);g16CarpetUpd(true);}
const h16=(i,k)=>{const s=Math.sin(i*12.9898+k*78.233)*43758.5453;return s-Math.floor(s);};
function g16CarpetUpd(force){const m=G16C.m;if(!m)return;const px=player.x,pz=player.z;
  if(!force&&Math.hypot(px-G16C.lx,pz-G16C.lz)<2.2)return;G16C.lx=px;G16C.lz=pz;
  const q=G16P[QL]||G16P[1],R2=q.cr,per=QL>=2?3:2,ar=m.instanceMatrix.array,ca=m.instanceColor&&m.instanceColor.array;let k=0;
  for(let i=0;i<G16C.n&&k<G16C.cap;i++){const bx=G16C.bx[i],bz=G16C.bz[i],dx=bx-px,dz=bz-pz;if(Math.abs(dx)>R2+1||Math.abs(dz)>R2+1)continue;
    for(let j=0;j<per&&k<G16C.cap;j++){const ox=(h16(i,j)-0.5)*1.9,oz=(h16(i,j+7)-0.5)*1.9,x=bx+ox,z=bz+oz,dd=Math.hypot(x-px,z-pz);if(dd>R2)continue;
      const fade=1-Math.max(0,(dd-R2*0.7)/(R2*0.3)),s=(0.55+h16(i,j+3)*0.55)*Math.max(0.05,fade),ry=h16(i,j+5)*6.283,c=Math.cos(ry)*s,sn=Math.sin(ry)*s,o=k*16;
      ar[o]=c;ar[o+1]=0;ar[o+2]=-sn;ar[o+3]=0;ar[o+4]=0;ar[o+5]=s;ar[o+6]=0;ar[o+7]=0;ar[o+8]=sn;ar[o+9]=0;ar[o+10]=c;ar[o+11]=0;ar[o+12]=x;ar[o+13]=G16C.by[i]-0.03;ar[o+14]=z;ar[o+15]=1;
      if(ca&&G16C.bc){const v=0.9+h16(i,j+11)*0.2;ca[k*3]=G16C.bc[i*3]*v;ca[k*3+1]=G16C.bc[i*3+1]*v;ca[k*3+2]=G16C.bc[i*3+2]*v;}k++;}}
  m.count=k;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
/* ---- 8) 프리셋 적용: 노출·그림자 범위·풀 밀도·물/땅 디테일 ---- */
function g16Apply(){const q=G16P[QL]||G16P[1];G16.q.value=QL;renderer.toneMappingExposure=q.exp;
  if(q.shExt){const sc=sunL.shadow.camera;if(sc.right!==q.shExt){sc.left=sc.bottom=-q.shExt;sc.right=sc.top=q.shExt;sc.near=1;sc.far=200;sc.updateProjectionMatrix();}sunL.shadow.normalBias=QL>=2?0.03:0.045;sunL.shadow.bias=-0.0005;}
  if(G16C.cap!==q.carpet||!G16C.m)g16CarpetBuild();}
const _sq16=setQuality;setQuality=function(q){_sq16(q);try{g16Apply();}catch(e){console.warn('g16Apply',e);}};
const _br16=buildRegion;buildRegion=function(id,a){_br16(id,a);try{world.traverse(o=>{if(o.isInstancedMesh&&o.material&&!Array.isArray(o.material))g16Grass(o.material);});G16C.cap=-1;g16Apply();
  /* 최고화질 주변 그림자(GTAO)가 반투명 나뭇잎 카드 가장자리에 파란 조각을 남기지 않게, 카드는 AO 계산에서 뺍니다 */
  aoHide=[];scene.traverse(o=>{if(o.isSprite||(o.material===leafCardMat))aoHide.push(o);});}catch(e){console.warn('g16Region',e);}};
/* ---- 9) 빛: 해는 조금 더 또렷하게, 그늘은 하늘빛으로 — 날씨·밤과 함께 ---- */
const _at16=applyTime;applyTime=function(){_at16();const k=nf;
  sunL.intensity*=1.12;hemi.intensity*=0.94;
  scene.fog.far*=(G16P[QL]||G16P[1]).fogMul;G16.fogC.value.copy(scene.fog.color);
  const wet=typeof WX!=='undefined'?WX.ck:0;G16.cs.value=(1-k)*(0.26-0.14*wet)*(QL>=1?1:0.7);
  G16.wind.value=1+(typeof WX!=='undefined'?WX.rk*0.8+WX.ck*0.3:0)+0.35*Math.sin(now*0.23)*Math.sin(now*0.61);};
const _ux16=uxFrame;uxFrame=function(dt){_ux16(dt);g16CarpetUpd(false);};
if(window.__dbg)Object.assign(window.__dbg,{G16,G16C,g16Apply,g16CarpetBuild,heightAt,isWater,WATER_Y,get world(){return world;}});
