/* ================= v1.140 그래픽 고도화 2단계: 식생 바람 · 지역 환경 입자 · 생물 재질 (지웅님 요청 "이제 그래픽들 고도화해줘") =================
   - 바람: 그림 나무·덤불·꽃·갈대(그림 스프라이트)가 아래는 붙은 채 위쪽이 바람결 따라 흔들려요(나무는 살짝, 꽃·갈대는 크게). 둥근 잎 나무는 잎 덩어리가 천천히 출렁여요.
   - 환경 입자(내 주변 GPU 입자, 화면 밖 계산 없음):
     · 나뭇잎: 나무 그늘 아래에서만 잎이 빙글빙글 떨어져요(지역마다 잎 색, 사막·눈 지역 없음).
     · 모래 바람: 사막·아웃백 같은 마른 땅에선 낮게 모래 알갱이가 흩날려요.
     · 꽃가루·민들레 솜털: 낮에 풀밭 위를 천천히 떠다녀요.
     · 반딧불: 밤에 물가·풀밭 가까이 은은하게 깜빡여요(반딧불이 빛 신호 놀이 중엔 꺼져요).
     · 물보라: 바닷가 물가에서 하얀 물방울이 튀어 올라요.
   - 생물 재질(그림 친구): 장면 빛 색(노을·아침)을 받아요. 눈·검은 부분에 반짝 하이라이트, 딱정벌레·게·가재 등 껍데기 광택, 개구리·물고기 젖은 광택, 잠자리·매미·나비 날개는 해를 등지면 빛이 비치고(반투명) 투명 날개엔 무지갯빛, 옆모습 동물은 가장자리 빛(입체감).
   - 화질: 가볍게 = 입자 절반·광택 단순, 고화질 이상 = 전부. 저장: 바뀌는 것 없음(형식 v13 그대로).
*/
const GX2={err:null,sw:0,leafMode:0,regKind:'',parts:0,fa:0};
function gx2Err(e){if(!GX2.err){GX2.err=String(e&&e.stack||e).slice(0,1200);console.warn('gx2',e);}}
const GX2U={t:{value:0},wind:{value:new T.Vector2(1,0.4)},cam:{value:new T.Vector3()},bake:GX1U.bake,day:{value:1},night:{value:0},
  sunD:GX1U.sunD,sunC:{value:new T.Color(1,1,1)},amb:{value:new T.Color(1,1,1)},q:G16.q,
  leafC:{value:new T.Color(0x7a9a3a)},leafC2:{value:new T.Color(0xc8a040)},leafOn:{value:0},sandOn:{value:0},sandC:{value:new T.Color(0xd8b884)},
  fluffOn:{value:0},flyOn:{value:0},sprayOn:{value:0},pr:{value:1}};
/* ---- 굽기 그림에 B=땅 높이, A=나무 그늘(잎이 떨어지는 곳) 더하기 ---- */
{const _bk=gx1Bake;gx1Bake=function(){_bk.apply(this,arguments);try{const N=GX1B.N,d=GX1B.data,cell=200/N;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=-100+(i+0.5)*cell,z=-100+(j+0.5)*cell;const k=(j*N+i)*4;d[k+2]=Math.round(clamp((heightAt(x,z)+5)/25,0,1)*255);d[k+3]=0;}
  const st=(x,z,rad)=>{const ci=(x+100)/cell-0.5,cj=(z+100)/cell-0.5,rc=rad/cell+1;const i0=Math.max(0,Math.floor(ci-rc)),i1=Math.min(N-1,Math.ceil(ci+rc)),j0=Math.max(0,Math.floor(cj-rc)),j1=Math.min(N-1,Math.ceil(cj+rc));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const r=Math.hypot(i-ci,j-cj)*cell/rad;if(r>=1)continue;const v=Math.round((1-r*r)*255);const k=(j*N+i)*4+3;if(v>d[k])d[k]=v;}};
  if(W&&W.trees)for(const t of W.trees){if(t.kind==='jt')continue;st(t.x,t.z,Math.max(2.2,(t.s||1)*(t.kind==='palm'?2.2:t.kind==='baobab'?4:3)));}
  if(typeof artSprites!=='undefined')for(const s of artSprites){const n=s&&s.userData&&s.userData.gx2n;if(n===3)st(s.position.x,s.position.z,Math.max(2.5,s.scale.x*0.42));}
  GX1B.tex.needsUpdate=true;}catch(e){gx2Err(e);}};}
/* ---- 1) 그림 스프라이트 바람 ---- */
function gx2Cls(key){const n=String(key||'').split('/').pop().replace(/_s$/,'');
  if(/rock|stone|boulder|sky|sign|house|hut|gate|tex_|shell|log|stump|bone|totem|statue|ice|cloud/.test(n))return 0;
  if(/key_main|tree|palm|baobab|pine|oak|euc|acacia/.test(n))return 3;
  if(/bush|shrub|fern|cactus|plant_bush/.test(n))return 2;
  if(/flower|reed|grass|scatter|pond|wind|plant|lily|weed/.test(n))return 1;return 0;}
const GX2SW=[0,0.05,0.02,0.007];
function gx2Sprite(m,key){if(!m||m.userData.gx2||!m.isSpriteMaterial)return;const c=gx2Cls(key);m.userData.gx2=c||-1;if(!c)return;const amp=GX2SW[c];const ob=m.onBeforeCompile,ok=m.customProgramCacheKey;
  m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);const A='vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;';if(sh.vertexShader.indexOf(A)<0)return;
    sh.uniforms.uGxT=GX2U.t;sh.uniforms.uGxW=GX2U.wind;
    sh.vertexShader='uniform float uGxT;uniform vec2 uGxW;\n'+sh.vertexShader.replace(A,A+`\n{float f=clamp(position.y+0.5,0.0,1.0);vec2 wp=modelMatrix[3].xz;float ph=wp.x*0.31+wp.y*0.23;float gu=0.55+0.45*sin(uGxT*0.45+dot(wp,vec2(0.05,0.03)));
  float sw=(sin(uGxT*1.35+ph)*0.6+sin(uGxT*2.7+ph*1.7)*0.25+0.35)*gu*length(uGxW)*${amp.toFixed(3)};alignedPosition.x+=sw*f*f*scale.y;alignedPosition.y-=abs(sw)*f*f*scale.y*0.15;}`);};
  m.customProgramCacheKey=function(){return (ok?ok.call(m):'')+'|gx2s'+c;};m.needsUpdate=true;GX2.sw++;}
function gx2SpriteScan(){try{if(typeof ARTM!=='undefined')for(const k in ARTM)gx2Sprite(ARTM[k],k);
  if(typeof artSprites!=='undefined')for(const s of artSprites){if(!s||!s.material)continue;let key='';for(const k in ARTM)if(ARTM[k]===s.material){key=k;break;}s.userData.gx2n=gx2Cls(key);}}catch(e){gx2Err(e);}}
/* 둥근 잎 덩어리 나무: 잎 덩어리와 잎 카드가 천천히 출렁 */
function gx2Leaf(o){const m=o.material;if(!m||Array.isArray(m)||m.userData.gx2l||m.userData.g16||m===leafCardMat)return;if(!(m.isMeshPhongMaterial&&o.castShadow&&o.geometry&&o.geometry.type==='IcosahedronGeometry'&&o.geometry.attributes.color))return;
  m.userData.gx2l=1;const ob=m.onBeforeCompile,ok=m.customProgramCacheKey;
  m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);if(sh.vertexShader.indexOf('#include <begin_vertex>')<0)return;sh.uniforms.uGxT=GX2U.t;sh.uniforms.uGxW=GX2U.wind;
    sh.vertexShader='uniform float uGxT;uniform vec2 uGxW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{vec3 ip=instanceMatrix[3].xyz;if(ip.y>1.2){float ph=ip.x*0.27+ip.z*0.19;float gu=0.55+0.45*sin(uGxT*0.45+dot(ip.xz,vec2(0.05,0.03)));float s=(sin(uGxT*1.1+ph)*0.7+sin(uGxT*2.3+ph*1.6)*0.3)*gu*length(uGxW)*0.05*clamp((ip.y-1.2)*0.35,0.0,1.0);vec3 wd=normalize(transpose(mat3(instanceMatrix))*vec3(uGxW.x,0.0,uGxW.y)+vec3(1e-4));transformed+=wd*s*(1.0+max(position.y,0.0));}}\n#endif');};
  m.customProgramCacheKey=function(){return (ok?ok.call(m):'')+'|gx2l';};m.needsUpdate=true;}
{const ob=leafCardMat.onBeforeCompile,ok=leafCardMat.customProgramCacheKey;leafCardMat.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);sh.uniforms.uGxW=GX2U.wind;
  sh.vertexShader=sh.vertexShader.replace('uniform float uTime;','uniform float uTime;uniform vec2 uGxW;').replace('*0.05;\n#endif','*0.05*(0.7+0.6*length(uGxW));\n{float ph2=instanceMatrix[3].x*0.27+instanceMatrix[3].z*0.19;transformed.xz+=normalize(uGxW+vec2(1e-4))*(sin(uTime*1.1+ph2)*0.7+0.3)*0.05*length(uGxW);}\n#endif');};
  leafCardMat.customProgramCacheKey=function(){return (ok?ok.call(leafCardMat):'')+'|gx2c';};leafCardMat.needsUpdate=true;}
/* ---- 2) 지역 환경 입자 ---- */
const GX2P={a:null,b:null,nA:220,nB:200};
const GX2_PVS=`uniform float uT,uPr;uniform vec3 uCam;uniform vec2 uW;uniform sampler2D uB;attribute vec4 aS;varying vec4 vS;varying float vA;varying float vRot;
float gh(vec2 p){return texture2D(uB,(p+100.0)/200.0).b*25.0-5.0;}
vec2 wrap(vec2 p,float B){return uCam.xz+(fract((p-uCam.xz)/(2.0*B)+0.5)-0.5)*2.0*B;}`;
const GX2_PEND=`vec4 mv=viewMatrix*vec4(P,1.0);float dz=-mv.z;gl_Position=projectionMatrix*mv;gl_PointSize=clamp(SZ*projectionMatrix[1][1]*uPr/max(dz,0.3),0.0,64.0);
 vA*=smoothstep(0.4,1.4,dz)*(1.0-smoothstep(BX*0.7,BX,length(P.xz-uCam.xz)));vS=aS;`;
/* A: 나뭇잎 / 모래 바람 (보통 섞기) */
{const n=GX2P.nA,s=new Float32Array(n*4),pos=new Float32Array(n*3);for(let i=0;i<n*4;i++)s[i]=Math.random();
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('aS',new T.BufferAttribute(s,4));
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:GX2U.t,uPr:GX2U.pr,uCam:GX2U.cam,uW:GX2U.wind,uB:GX2U.bake,uLeaf:GX2U.leafOn,uSand:GX2U.sandOn,uC1:GX2U.leafC,uC2:GX2U.leafC2,uSC:GX2U.sandC,uDay:GX2U.day},
    vertexShader:GX2_PVS+`uniform float uLeaf,uSand,uDay;varying float vK;
void main(){vec3 P;float SZ;float BX;vK=0.0;vA=0.0;vRot=0.0;
 if(uLeaf>0.0){BX=12.0;float H=6.0;vec2 xz=aS.xy*2.0*BX+uW*uT*0.35;xz.x+=sin(uT*0.9+aS.z*30.0)*0.6;xz=wrap(xz,BX);float g=gh(xz);
   float y=g+H-mod(aS.z*H+uT*(0.45+aS.w*0.35),H);P=vec3(xz.x,y,xz.y);vec4 bk=texture2D(uB,(xz+100.0)/200.0);vA=max(bk.a,0.22)*uLeaf*smoothstep(0.0,0.4,y-g)*smoothstep(H,H-1.5,y-g);
   vRot=uT*(1.5+aS.w*2.0)+aS.x*6.28;SZ=0.2+aS.w*0.12;vK=0.0;}
 else{BX=10.0;vec2 xz=aS.xy*2.0*BX+uW*uT*(3.5+aS.w*2.5);xz=wrap(xz,BX);float g=gh(xz);float y=g+0.05+aS.z*aS.z*1.6+sin(uT*3.0+aS.x*40.0)*0.08;P=vec3(xz.x,y,xz.y);
   float gust=0.5+0.5*sin(uT*0.6+aS.y*3.0);vA=uSand*uDay*(0.35+0.55*gust)*step(${(WATER_Y+0.15).toFixed(2)},g);SZ=0.11+aS.w*0.09;vK=1.0;vRot=atan(uW.y,uW.x);}
 ${GX2_PEND}}`,
    fragmentShader:`uniform vec3 uC1,uC2,uSC;uniform float uDay;varying vec4 vS;varying float vA;varying float vRot;varying float vK;
void main(){vec2 p=gl_PointCoord-0.5;float c=cos(vRot),s=sin(vRot);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);float a;vec3 col;
 if(vK<0.5){vec2 q=p*vec2(2.3,1.15);float r=length(q);a=1.0-smoothstep(0.38,0.5,r);float rib=1.0-smoothstep(0.0,0.05,abs(p.y));col=mix(uC1,uC2,vS.y)*(0.85+0.25*vS.z)*(1.0-rib*0.25*step(abs(p.x),0.2))*(0.22+0.78*uDay);}
 else{vec2 q=p*vec2(1.0,3.2);a=1.0-smoothstep(0.2,0.5,length(q));col=mix(uSC,vec3(1.0,0.96,0.88),0.45)*(0.95+0.2*vS.z);}
 a*=vA;if(a<0.02)discard;gl_FragColor=vec4(col,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const P=new T.Points(g,mat);P.frustumCulled=false;P.renderOrder=3;P.name='gx2Leaf';GX2P.a=P;scene.add(P);}
/* B: 솜털·반딧불·물보라 (빛 더하기) */
{const n=GX2P.nB,s=new Float32Array(n*4),pos=new Float32Array(n*3);for(let i=0;i<n*4;i++)s[i]=Math.random();
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('aS',new T.BufferAttribute(s,4));
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:GX2U.t,uPr:GX2U.pr,uCam:GX2U.cam,uW:GX2U.wind,uB:GX2U.bake,uFluff:GX2U.fluffOn,uFly:GX2U.flyOn,uSpray:GX2U.sprayOn},
    vertexShader:GX2_PVS+`uniform float uFluff,uFly,uSpray;varying float vK;
void main(){vec3 P;float SZ;float BX=14.0;vK=0.0;vA=0.0;vRot=0.0;
 if(aS.w<0.35&&uSpray>0.0){BX=18.0;vec2 xz=wrap(aS.xy*2.0*BX,BX);vec4 bk=texture2D(uB,(xz+100.0)/200.0);float g=bk.b*25.0-5.0;float cyc=fract(uT*(0.35+aS.z*0.3)+aS.x*7.0);
   float up=sin(cyc*3.14159)*(0.4+aS.z*0.6);P=vec3(xz.x+uW.x*cyc*0.6,${WATER_Y.toFixed(2)}+0.02+up,xz.y+uW.y*cyc*0.6);float shore=smoothstep(0.5,0.72,bk.g)*(1.0-smoothstep(0.97,0.999,bk.g));
   vA=uSpray*shore*sin(cyc*3.14159)*1.1;SZ=0.09+aS.z*0.09;vK=2.0;}
 else if(uFly>0.0){BX=13.0;vec2 xz=aS.xy*2.0*BX;xz+=vec2(sin(uT*0.3+aS.z*20.0),cos(uT*0.27+aS.w*20.0))*1.2;xz=wrap(xz,BX);vec4 bk=texture2D(uB,(xz+100.0)/200.0);float g=bk.b*25.0-5.0;
   float y=g+0.35+aS.z*1.6+sin(uT*0.8+aS.x*30.0)*0.25;P=vec3(xz.x,y,xz.y);float bl=0.2+0.8*pow(max(0.0,sin(uT*(1.1+aS.w*1.4)+aS.y*40.0)),2.0);
   vA=uFly*bl*(0.7+0.3*bk.g)*step(${(WATER_Y+0.05).toFixed(2)},g)*1.6;SZ=0.2;vK=1.0;}
 else{BX=14.0;vec2 xz=aS.xy*2.0*BX+uW*uT*(0.6+aS.w*0.5);xz=wrap(xz,BX);float g=gh(xz);float y=g+0.5+aS.z*2.6+sin(uT*0.7+aS.x*30.0)*0.3;P=vec3(xz.x,y,xz.y);
   vA=uFluff*(0.5+0.5*sin(uT*0.9+aS.y*30.0))*step(aS.w,0.55)*step(${(WATER_Y+0.1).toFixed(2)},g);SZ=0.11+aS.z*0.07;vK=0.0;vRot=uT*0.6+aS.x*6.28;}
 ${GX2_PEND}}`,
    fragmentShader:`varying vec4 vS;varying float vA;varying float vRot;varying float vK;
void main(){vec2 p=gl_PointCoord-0.5;float r=length(p);vec3 col;float a;
 if(vK>1.5){a=1.0-smoothstep(0.1,0.5,r);col=vec3(0.92,0.97,1.0)*1.4;}
 else if(vK>0.5){a=exp(-r*r*28.0)+exp(-r*r*6.0)*0.35;col=vec3(0.75,1.0,0.35)*2.2;}
 else{float c=cos(vRot),s=sin(vRot);vec2 q=vec2(c*p.x-s*p.y,s*p.x+c*p.y);float ang=atan(q.y,q.x);float fil=0.55+0.45*pow(abs(cos(ang*4.0)),6.0);a=(1.0-smoothstep(0.0,0.45*fil,r))*0.6+exp(-r*r*120.0)*0.6;col=vec3(1.0,0.98,0.9);}
 a*=vA;if(a<0.01)discard;gl_FragColor=vec4(col,min(a,1.0));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const P=new T.Points(g,mat);P.frustumCulled=false;P.renderOrder=3;P.name='gx2Glow';GX2P.b=P;scene.add(P);}
const GX2_LEAF={korea:[0x6f9a32,0xd0a030],jungle:[0x4a8a2a,0x8aa030],borneo:[0x4a8a2a,0x9a9a30],congo:[0x4a7a2a,0x8a9a30],costarica:[0x4a8a2a,0xa0a030],madagascar:[0x5a8a2a,0xb08a30],
  sichuan:[0x5a9a3a,0x9ab040],hokkaido:[0xc8602a,0xe0a030],rockies:[0x7a9a3a,0xe0b030],alps:[0x6a9a3a,0xd0b040],newzealand:[0x4a7a3a,0x8a9a40],india:[0x6a8a2a,0xc0a030],
  savanna:[0x9aa040,0xc8a040],outback:[0x8a9a60,0xb0a060],hawaii:[0x4a8a2a,0x8ab030],jeju:[0x5a8a2a,0xc0a030],patagonia:[0x8a8a3a,0xc08030],glades:[0x5a8a3a,0x9aa040]};
const GX2_SAND=new Set(['desert','outback','mongolia','india','savanna']);
const GX2_SEA=new Set(['ocean','hawaii','galapagos','jeju','mudflat','komodo','newzealand','madagascar']);
const GX2_NOFLY=new Set(['desert','arctic','alps','mongolia','ocean']);
function gx2Region(){try{const id=REG&&REG.id||'';GX2.regKind=id;const lf=GX2_LEAF[id];
  if(lf){GX2U.leafC.value.setHex(lf[0]);GX2U.leafC2.value.setHex(lf[1]);GX2.leafMode=1;}else GX2.leafMode=0;
  GX2.sand=GX2_SAND.has(id)?1:0;GX2.sea=GX2_SEA.has(id)||(REG&&(REG.terrain==='sea'||REG.terrain==='galapagos'))?1:0;GX2.fly=GX2_NOFLY.has(id)?0:1;
  if(id==='desert'||id==='outback')GX2U.sandC.value.setHex(id==='outback'?0xc8784a:0xdcbc88);else GX2U.sandC.value.setHex(0xd2b890);}catch(e){gx2Err(e);}}
function gx2Frame(dt){try{GX2U.t.value=now;GX2U.cam.value.copy(camera.position);GX2U.pr.value=renderer.getPixelRatio()*innerHeight*0.5;
  const wv=typeof G16!=='undefined'?G16.wind.value:1;GX2U.wind.value.set(1.0*wv,0.42*wv);
  const off=(typeof HOME!=='undefined'&&HOME.on)||(typeof SW!=='undefined'&&SW.under)||(typeof ANOM!=='undefined'&&ANOM.on)||(typeof SEA!=='undefined'&&SEA.on);
  const rain=typeof WX!=='undefined'?Math.min(1,(WX.rk||0)):0,day=1-nf,ql=QL;
  const fade=v=>off?0:v;
  // 그림 나무 그늘이 없으면(굽기 A=0) 잎이 안 떨어져요. 모래 바람 지역은 잎 대신 모래
  const sandMode=GX2.sand&&GX2.leafMode===0||GX2.regKind==='desert';
  GX2U.leafOn.value=fade(sandMode?0:GX2.leafMode*(0.9-0.4*rain));GX2U.sandOn.value=fade(sandMode?(1-rain)*(0.7+0.3*wv/1.6):0);
  GX2U.fluffOn.value=fade(GX2.fly||GX2.leafMode?day*(1-rain)*1.2:0);
  const ffBusy=typeof FF1129!=='undefined'&&FF1129.st&&FF1129.st!=='idle';
  GX2U.flyOn.value=fade(GX2.fly&&!ffBusy?nf*(1-rain)*0.9:0);GX2U.sprayOn.value=fade(GX2.sea?(0.75+0.25*wv/1.6):0);
  GX2U.day.value=day;GX2U.night.value=nf;
  const nA=ql>=1?GX2P.nA:GX2P.nA>>1,nB=ql>=1?GX2P.nB:GX2P.nB>>1;
  GX2P.a.geometry.setDrawRange(0,nA);GX2P.b.geometry.setDrawRange(0,nB);
  GX2P.a.visible=GX2U.leafOn.value+GX2U.sandOn.value>0.001;GX2P.b.visible=GX2U.fluffOn.value+GX2U.flyOn.value+GX2U.sprayOn.value>0.001;GX2.parts=(GX2P.a.visible?nA:0)+(GX2P.b.visible?nB:0);
  // 생물 빛
  GX2U.sunC.value.copy(sunL.color).multiplyScalar(sunL.intensity/(0.85*PI));GX2U.amb.value.copy(hemi.color).multiplyScalar(hemi.intensity/(0.8*PI));
}catch(e){gx2Err(e);}}
/* ---- 3) 생물 재질(그림 친구) ---- */
const GX2_GLOSS={stag:1,rhino:1,ladybug:1,longhorn:1,dung:1,goliath:1,crab:0.9,crayfish:0.9,scorpion:0.8,cicada:0.7,frog:0.75,fish:0.7,tadpole:0.6,loach:0.6,snail:0.7,turtle:0.6,lizard:0.4,snake:0.45,croc:0.35,spider:0.4,mantis:0.3,hopper:0.3};
const _faOld=faCompile;
faCompile=function(sh){_faOld.call(this,sh);try{const u=this.userData.u||{};
  Object.assign(sh.uniforms,{uGxSunD:GX2U.sunD,uGxSunC:GX2U.sunC,uGxAmb:GX2U.amb,uGxQ:GX2U.q,uGxN:GX2U.night});
  if(!u.uGloss)u.uGloss={value:0.15};if(!u.uWingT)u.uWingT={value:0};sh.uniforms.uGloss=u.uGloss;sh.uniforms.uWingT=u.uWingT;
  sh.vertexShader='varying vec3 vGxWP;varying vec3 vGxN;varying float vGxWing;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGxWing=(uKind>1.5&&uKind<3.5&&abs(position.x)>uBW)?1.0:0.0;')
    .replace('#include <project_vertex>','#include <project_vertex>\nvGxWP=(modelMatrix*vec4(transformed,1.0)).xyz;vGxN=normalize(mat3(modelMatrix)*normal);');
  sh.fragmentShader='uniform vec3 uGxSunD,uGxSunC,uGxAmb;uniform float uGxQ,uGxN,uGloss,uWingT;varying vec3 vGxWP;varying vec3 vGxN;varying float vGxWing;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{vec3 tc=diffuseColor.rgb;float lum=dot(tc,vec3(0.299,0.587,0.114));vec3 V=normalize(cameraPosition-vGxWP);vec3 N=normalize(vGxN);if(dot(N,V)<0.0)N=-N;vec3 L=normalize(uGxSunD);float day=1.0-uGxN;
  vec3 lit=mix(vec3(1.0),uGxSunC*0.62+uGxAmb*0.42,0.55*day);diffuseColor.rgb*=lit;
  vec2 gq=vec2(0.0);
  #ifdef USE_MAP
  if(uGxQ>0.5){vec2 e=vec2(1.5/512.0,0.0);float l1=dot(texture2D(map,vMapUv+e.xy).rgb,vec3(0.299,0.587,0.114)),l2=dot(texture2D(map,vMapUv+e.yx).rgb,vec3(0.299,0.587,0.114));gq=vec2(l1-lum,l2-lum)*6.0;}
  #endif
  vec3 Nb=normalize(N+vec3(gq.x,0.0,gq.y)*0.6);vec3 H=normalize(L+V);float nh=max(dot(Nb,H),0.0);
  float dark=1.0-smoothstep(0.06,0.32,lum);float eye=1.0-smoothstep(0.02,0.09,lum);
  float sp=pow(nh,uGxQ>0.5?36.0:24.0)*dark*uGloss*1.3+pow(nh,90.0)*eye*0.9;
  float rim=pow(1.0-max(dot(N,V),0.0),2.0);
  diffuseColor.rgb+=uGxSunC*sp*day*(0.5+0.5*max(dot(N,L),0.0))+vec3(0.55,0.62,0.75)*sp*uGxN*0.35;
  if(vGxWing>0.5){float bl=pow(max(dot(-V,L),0.0),3.0);diffuseColor.rgb+=tc*uGxSunC*bl*0.7*day;
    if(uWingT>0.5){vec3 ir=0.5+0.5*cos(6.2832*(vec3(0.0,0.33,0.67)+rim*1.6+lum*0.8));diffuseColor.rgb+=ir*0.16*(0.4+rim)*day;}}
  diffuseColor.rgb+=uGxSunC*rim*0.06*day*smoothstep(0.15,0.6,lum);}`);
}catch(e){gx2Err(e);}};
function gx2Fa(c){try{const A=c.art;if(!A||!A.mat||A.mat.userData.gx2)return;const m=A.mat,sp=c.sp||{};A.mat.userData.gx2=1;if(!A.u)return;
  if(!A.u.uGloss)A.u.uGloss={value:0.15};if(!A.u.uWingT)A.u.uWingT={value:0};
  A.u.uGloss.value=GX2_GLOSS[sp.model]!==undefined?GX2_GLOSS[sp.model]:0.15;A.u.uWingT.value=(sp.model==='dragon'||sp.model==='cicada'||sp.model==='firefly'||FA_GLASS.has(fieldKey(sp,c.rare)))?1:0;
  GX2.fa++;}catch(e){gx2Err(e);}}
/* GL120 같은 다른 감싸기가 _faOld를 부르면 새 셰이더가 빠지니, 감싼 것 안에서도 새 셰이더가 들어가게 _faOld 자리를 바꿔요 */
{const _gam=getArtModel;getArtModel=function(sp,rare){const o=_gam.apply(this,arguments);try{const a=o&&o.userData&&o.userData.art;if(a&&a.mat&&a.mat.onBeforeCompile===_faOld)a.mat.onBeforeCompile=faCompile;}catch(e){gx2Err(e);}return o;};}
/* ---- 연결 ---- */
{const _am=artMat;artMat=function(name,o){const m=_am.apply(this,arguments);try{gx2Sprite(m,artReg()+'/'+name);}catch(e){gx2Err(e);}return m;};}
{const _br=buildRegion;buildRegion=function(id,a){_br.apply(this,arguments);try{gx2Region();gx2SpriteScan();world.traverse(o=>{if(o.isInstancedMesh)gx2Leaf(o);});gx1Bake();}catch(e){gx2Err(e);}};}
{const _ux=uxFrame;uxFrame=function(dt){_ux.apply(this,arguments);gx2Frame(dt);try{for(const c of creatures)if(c.art&&!c.art.mat.userData.gx2)gx2Fa(c);}catch(e){gx2Err(e);}};}
try{gx2Region();gx2SpriteScan();if(world)world.traverse(o=>{if(o.isInstancedMesh)gx2Leaf(o);});GX1.bakeDirty=true;}catch(e){gx2Err(e);}
if(window.__dbg)Object.assign(window.__dbg,{GX2,GX2U,GX2P,gx2Cls,gx2Frame,gx2Diag:()=>{let a=0,b=0,hb=0;const d=GX1B.data;for(let i=0;i<d.length;i+=4){if(d[i+3]>20)a++;if(d[i+1]>120)b++;hb+=d[i+2];}return{hb:+(hb/(d.length/4)).toFixed(1),canopy:a,shore:b,parts:GX2.parts,leaf:+GX2U.leafOn.value.toFixed(2),sand:+GX2U.sandOn.value.toFixed(2),fluff:+GX2U.fluffOn.value.toFixed(2),fly:+GX2U.flyOn.value.toFixed(2),spray:+GX2U.sprayOn.value.toFixed(2),sw:GX2.sw,fa:GX2.fa,err:GX2.err&&GX2.err.slice(0,200)};}});
