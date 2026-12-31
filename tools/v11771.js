/* ================= v1.177 그래픽 기술 (G3~, next에 쌓는 중, 릴리즈 전) =================
   v1.176.0 뒤에 next에 쌓는 그래픽 기술 변경이에요(DESIGN 29장 G3~G7). 기존 셰이더·함수를 감싸고, 실패하면 원래 모습으로 돌아가요.
   tools/v11761.js(v1.176.0으로 나감)는 고치지 않아요. */
const GT1202={err:null};
function gtErr1202(e){if(!GT1202.err)GT1202.err=String(e&&e.stack||e).slice(0,600);console.warn('gt1202',e);}

/* 1) G3 들판 하늘 해 높이 색 (DESIGN 29장)
   전: 노을·새벽(GX1)에는 하늘 전체에 같은 주황(새벽은 분홍) 색을 곱해서, 해 반대쪽 하늘까지 주황으로 물들었어요.
       해 둘레 빛 색은 낮이든 노을이든 늘 같은 연노랑(1, 0.93, 0.74)이었어요.
   후: 해 높이로 '빛이 지나는 공기 두께'(대기 질량 근사식)를 재서 햇빛 색을 정해요(높으면 흰빛, 낮으면 주황·빨강).
       - 해 쪽 하늘: 지평선 가까이는 빨강에서 위로 갈수록 금빛으로 번져요.
       - 해 반대쪽 하늘: 주황을 걷어 원래 하늘색(조금 차갑게)으로 돌리고, 지평선 바로 위에 푸른 회색 '지구 그림자' 띠와
         그 위 분홍 띠(비너스 띠)가 생겨요.
       - 머리 위는 조금 더 짙은 파랑, 해 둘레 빛 번짐은 그 해 높이의 햇빛 색.
       - 밤에는 지평선 위가 아주 조금 밝은 남색이 돼서 먼 산 윤곽이 하늘과 갈라져요.
       게임의 노을 해는 그림자 때문에 약 14°까지만 내려가요. 하늘 색은 노을 단계(GX1.w)만큼 해를 더 낮게(최대 4분의 1 높이) 보고 재요.
       흐림·비·안개(15장 날씨 규칙), 집 안·물속·바다·이상한 세계에서는 예전 그대로예요.
   비용: 하늘 픽셀마다 짧은 계산 몇 줄(그림 읽기 없음). 색 계산은 applyTime 때 한 번(CPU).
   끄기: __dbg.SK1202.set(false). 셰이더가 실패하면 원래 하늘 셰이더로 돌아가요. 점검: __dbg.skyAudit1202() */
const SK1202={on:true,patched:0,fb:0,checked:0,err:null,low:0,elE:0,orig:null,
  set(v){this.on=!!v;try{applyTime();}catch(e){}return this.on;}};
const SKU1202={uSkOn:{value:0},uSkLow:{value:0},uSkSun:{value:new T.Color(1,0.93,0.74)},uSkRed:{value:new T.Color(1,0.45,0.2)},uSkGold:{value:new T.Color(1,0.78,0.45)},
  uSkBelt:{value:new T.Color(0.96,0.72,0.8)},uSkShad:{value:new T.Color(0.42,0.5,0.7)}};
const SK1202K=[0.02,0.057,0.175];const sm1202=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function skTrans1202(elR,mul,out){const elD=Math.max(elR,0)*180/Math.PI;const m=mul/(Math.max(Math.sin(Math.max(elR,0)),0)+0.15*Math.pow(elD+3.885,-1.253));
  const r=Math.exp(-m*SK1202K[0]),g=Math.exp(-m*SK1202K[1]),b=Math.exp(-m*SK1202K[2]),mx=Math.max(r,g,b,1e-4);return out.setRGB(r/mx,g/mx,b/mx);}
function skOff1202(){return (typeof HOME!=='undefined'&&HOME.on)||(typeof SW!=='undefined'&&SW.under)||(typeof ANOM!=='undefined'&&ANOM.on)||(typeof SEA!=='undefined'&&SEA.on);}
function skUpd1202(){const U=SKU1202;if(!SK1202.on||!SK1202.patched||SK1202.fb||skOff1202()){U.uSkOn.value=0;U.uSkLow.value=0;SK1202.low=0;return;}
  const sd=(typeof GX1U!=='undefined'&&GX1U.sunD)?GX1U.sunD.value:SUN_DIR;
  const w=(typeof GX1!=='undefined'&&GX1.w)?GX1.w:{dawn:0,dusk:0},e=clamp(Math.max(w.dusk||0,w.dawn||0),0,1);
  const el=Math.asin(clamp(sd.y,-1,1)),elE=el*(1-0.75*e);
  const low=1-sm1202(0.035,0.44,elE);
  skTrans1202(elE,1,U.uSkSun.value);U.uSkSun.value.multiplyScalar(1-0.15*low);
  skTrans1202(elE,1.7,U.uSkRed.value);skTrans1202(elE,0.55,U.uSkGold.value);
  const dn=(w.dawn||0)>(w.dusk||0)?1:0;U.uSkBelt.value.setRGB(0.96,0.72,0.8).lerp(new T.Color(0.9,0.78,0.9),dn*0.6);
  U.uSkOn.value=1;U.uSkLow.value=low;SK1202.low=low;SK1202.elE=elE;}
function skPatch1202(){const m=sky.material;if(m.userData.sk1202)return 1;let fs=m.fragmentShader;SK1202.orig=fs;
  const SUNA='float s=max(dot(d,sunDir),0.0);c+=vec3(1.0,0.93,0.74)*(pow(s,1200.0)';
  if(fs.indexOf(SUNA)<0||fs.indexOf('uniform float overc;')<0)return 0;
  const gx=fs.indexOf('if(uGxPh>0.001){')>=0;
  const BLK=(gx?'':'vec3 cSk0=c;')+`if(uSkOn>0.5){
    vec2 dhS=normalize(d.xz+vec2(1e-4)),shS=normalize(sunDir.xz+vec2(1e-4));float azS=dot(dhS,shS);float muS=dot(d,sunDir);
    float lwS=uSkLow*(1.0-night)*(1.0-overc);float yyS=max(y,0.0);float bsS=smoothstep(-0.01,0.05,y);
    if(lwS>0.002){float lmS=dot(c,vec3(0.3,0.59,0.11));
      float antS=smoothstep(0.15,-0.7,azS);float l0S=dot(cSk0,vec3(0.3,0.59,0.11));vec3 coS=mix(cSk0,vec3(l0S),0.4)*vec3(0.8,0.8,0.94);
      c=mix(c,coS,antS*lwS*0.5*bsS);
      float shdS=1.0-smoothstep(0.015,0.08,y);float blS=smoothstep(0.03,0.12,y)*(1.0-smoothstep(0.2,0.42,y));
      c=mix(c,uSkShad*(0.6+0.6*lmS),shdS*antS*lwS*0.5*bsS);c=mix(c,uSkBelt*(0.62+0.6*lmS),blS*antS*lwS*0.55);
      float sdS=pow(max(azS,0.0),1.6)*(1.0-smoothstep(0.0,0.45,yyS));vec3 bnS=mix(uSkRed,uSkGold,smoothstep(0.0,0.28,yyS));
      c=mix(c,bnS*(0.55+0.65*lmS),sdS*lwS*0.5*bsS);
      c=mix(c,c*vec3(0.74,0.8,1.0),smoothstep(0.3,0.95,y)*lwS*0.45);}
    c+=uSkSun*pow(max(muS,0.0),6.0)*(0.05+0.22*lwS)*(1.0-night)*(1.0-overc)*bsS;
    c+=vec3(0.025,0.04,0.075)*(1.0-smoothstep(0.0,0.28,yyS))*night*(1.0-overc*0.7)*bsS;}
  `;
  fs=fs.replace('uniform float overc;','uniform float overc;uniform float uSkOn,uSkLow;uniform vec3 uSkSun,uSkRed,uSkGold,uSkBelt,uSkShad;');
  if(gx)fs=fs.replace('if(uGxPh>0.001){','vec3 cSk0=c;if(uGxPh>0.001){');
  fs=fs.replace(SUNA,()=>BLK+'float s=max(dot(d,sunDir),0.0);c+=(uSkOn>0.5?uSkSun:vec3(1.0,0.93,0.74))*(pow(s,1200.0)');
  Object.assign(m.uniforms,SKU1202);m.fragmentShader=fs;m.userData.sk1202=1;m.needsUpdate=true;SK1202.patched=1;return 1;}
function skCheck1202(){try{const p=renderer.properties.get(sky.material),pr=p&&p.currentProgram;if(!pr)return null;SK1202.checked++;
  if(pr.diagnostics&&pr.diagnostics.runnable===false){skBack1202('셰이더 실패');return false;}return true;}catch(e){gtErr1202(e);return null;}}
function skBack1202(why){try{const m=sky.material;if(SK1202.orig){m.fragmentShader=SK1202.orig;m.needsUpdate=true;}SK1202.fb=1;SKU1202.uSkOn.value=0;console.warn('sk1202 되돌림',why);}catch(e){gtErr1202(e);}}
try{if(skPatch1202()){const _at=applyTime;applyTime=function(){_at.apply(this,arguments);try{skUpd1202();}catch(e){gtErr1202(e);}};
    try{skUpd1202();}catch(e){gtErr1202(e);}
    {const t0=performance.now();const tick=()=>{const r=skCheck1202();if(r===null&&performance.now()-t0<20000)setTimeout(tick,1500);};setTimeout(tick,1500);}}}
catch(e){gtErr1202(e);skBack1202('패치 오류');}
function skyAudit1202(){const U=SKU1202,r=v=>+v.toFixed(3),cc=c=>[r(c.r),r(c.g),r(c.b)];let ok=null;try{ok=skCheck1202();}catch(e){}
  return {err:GT1202.err,on:SK1202.on,patched:SK1202.patched,fb:SK1202.fb,ok,uOn:U.uSkOn.value,low:r(U.uSkLow.value),elE:r(SK1202.elE*180/Math.PI),
    sun:cc(U.uSkSun.value),red:cc(U.uSkRed.value),gold:cc(U.uSkGold.value),fsHas:sky.material.fragmentShader.indexOf('uSkOn')>=0,
    w:(typeof GX1!=='undefined'&&GX1.w)?{dawn:r(GX1.w.dawn),dusk:r(GX1.w.dusk)}:null,overc:r(skyU.overc.value)};}
try{if(window.__dbg)Object.assign(window.__dbg,{SK1202,SKU1202,skyAudit1202,GT1202});}catch(e){}

/* 2) G4 바위 트라이플래너 (DESIGN 29장, 12-31 6시)
   전: 들판 큰 바위(인스턴스)와 사막 기둥은 바위마다 면 방향으로 그림 좌표를 하나씩 골라(boxUV) 붙였어요.
       면이 바뀌는 곳마다 무늬가 뚝 끊기는 이음매가 생기고, 바위를 납작하게·길게 늘인 만큼(사막 큰 바위 높이 1.4배,
       기둥 최대 6배) 무늬도 같이 늘어났어요. 큰 바위(반지름 6m)는 무늬 한 장이 11m라 흐릿했어요.
   후: 바위 재질 두 개(rock_rock_gray·rock_sandstone)만 그림을 세 방향(옆 x·옆 z·위 y)에서 세계 좌표로 읽어
       면 방향만큼 섞어요(트라이플래너). 이음매가 없어지고, 늘인 바위도 무늬가 늘어나지 않아요.
       무늬 크기는 바위 크기에 맞춰 조금만 커져요(1m 바위는 예전과 같은 1.8m, 6m 바위는 약 4.4m).
       그림을 세 번 읽는 건 바위 화면 칸에서만이고, 가장 낮은 화질(가볍게)에서는 예전처럼 한 번만 읽어요.
       셰이더가 실패하면 예전 재질로 돌아가요. 작은 돌·모닥불 돌은 그대로예요. */
const TP1206={on:true,k:0.55,pow:8,mats:[],patched:0,fb:0,checked:0,low:0};
const TPU1206={uTpOn:{value:1},uTpK:{value:0.55}};
const TP_KEYS1206={rock_rock_gray:1,rock_sandstone:1};
function tpOn1206(){return TP1206.on&&!TP1206.fb&&!(typeof QL!=='undefined'&&QL===0)?1:0;}
function tpSync1206(){try{TPU1206.uTpOn.value=tpOn1206();TPU1206.uTpK.value=TP1206.k;TP1206.low=(typeof QL!=='undefined'&&QL===0)?1:0;}catch(e){gtErr1202(e);}}
function tpPatch1206(m){try{if(!m||m.userData.tp1206||!m.map)return m;m.userData.tp1206=1;
  m.onBeforeCompile=sh=>{try{sh.uniforms.uTpOn=TPU1206.uTpOn;sh.uniforms.uTpK=TPU1206.uTpK;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTpW;varying vec3 vTpN;varying float vTpS;')
      .replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
  {vec4 tpw=vec4(transformed,1.0);float tps=1.0;
  #ifdef USE_INSTANCING
    tpw=instanceMatrix*tpw;tps=(length(instanceMatrix[0].xyz)+length(instanceMatrix[1].xyz)+length(instanceMatrix[2].xyz))/3.0;
  #endif
  tpw=modelMatrix*tpw;tps*=(length(modelMatrix[0].xyz)+length(modelMatrix[1].xyz)+length(modelMatrix[2].xyz))/3.0;
  vTpW=tpw.xyz;vTpS=tps;vTpN=normalize((vec4(transformedNormal,0.0)*viewMatrix).xyz);}`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uTpOn,uTpK;varying vec3 vTpW;varying vec3 vTpN;varying float vTpS;')
      .replace('#include <map_fragment>',`#ifdef USE_MAP
  vec4 sampledDiffuseColor;
  if(uTpOn>0.5){vec3 tbw=abs(normalize(vTpN));tbw=tbw*tbw;tbw=tbw*tbw;tbw=tbw*tbw;tbw/=max(tbw.x+tbw.y+tbw.z,1e-4);
    vec3 tP=vTpW*(uTpK/sqrt(max(vTpS,1.0)));
    sampledDiffuseColor=texture2D(map,tP.zy)*tbw.x+texture2D(map,tP.xz+vec2(0.37,0.21))*tbw.y+texture2D(map,tP.xy+vec2(0.61,0.13))*tbw.z;}
  else sampledDiffuseColor=texture2D(map,vMapUv);
  diffuseColor*=sampledDiffuseColor;
#endif`);
    if(sh.fragmentShader.indexOf('uTpOn>0.5')<0||sh.vertexShader.indexOf('vTpS=tps')<0)throw new Error('앵커 못 찾음');
    TP1206.patched++;}catch(e){gtErr1202(e);tpBack1206('패치 오류');}};
  m.customProgramCacheKey=()=>'tp1206';m.needsUpdate=true;TP1206.mats.push(m);
  {const t0=performance.now();const tick=()=>{const r=tpCheck1206(m);if(r===null&&performance.now()-t0<30000)setTimeout(tick,1500);};setTimeout(tick,1500);}
  return m;}catch(e){gtErr1202(e);return m;}}
function tpCheck1206(m){try{const p=renderer.properties.get(m),pr=p&&p.currentProgram;if(!pr)return null;TP1206.checked++;
  if(pr.diagnostics&&pr.diagnostics.runnable===false){tpBack1206('셰이더 실패');return false;}return true;}catch(e){gtErr1202(e);return null;}}
function tpBack1206(why){try{TP1206.fb=1;TPU1206.uTpOn.value=0;for(const m of TP1206.mats){m.onBeforeCompile=()=>{};m.customProgramCacheKey=()=>'tp1206off';m.needsUpdate=true;}console.warn('tp1206 되돌림',why);}catch(e){gtErr1202(e);}}
try{const _pm=pmat;pmat=function(k,f){const m=_pm(k,f);try{if(TP_KEYS1206[k])tpPatch1206(m);}catch(e){gtErr1202(e);}return m;};
  for(const k in TP_KEYS1206)if(typeof PM!=='undefined'&&PM[k])tpPatch1206(PM[k]);
  const _sq=setQuality;setQuality=function(){const r=_sq.apply(this,arguments);tpSync1206();return r;};tpSync1206();
  TP1206.set=on=>{TP1206.on=!!on;tpSync1206();return TPU1206.uTpOn.value;};}
catch(e){gtErr1202(e);}
function tpAudit1206(){let ok=[];try{ok=TP1206.mats.map(m=>tpCheck1206(m));}catch(e){}
  let inst=0,used=0;try{(world||scene).traverse(o=>{if(o.isInstancedMesh&&o.material&&o.material.userData&&o.material.userData.tp1206){inst++;used+=o.count;}});}catch(e){}
  return {err:GT1202.err,on:TP1206.on,u:TPU1206.uTpOn.value,k:TPU1206.uTpK.value,low:TP1206.low,fb:TP1206.fb,patched:TP1206.patched,mats:TP1206.mats.map(m=>Object.keys(PM).find(k=>PM[k]===m)||'?'),ok,inst,rocks:used,ql:typeof QL!=='undefined'?QL:null};}
try{if(window.__dbg)Object.assign(window.__dbg,{TP1206,TPU1206,tpAudit1206,tpSetQ1206:q=>setQuality(q)});}catch(e){}
/* 3) G5 리본 트레일 1: 별똥별 (DESIGN 29장 9번)
   전: 별똥별(v1.101)은 화면 위에 띄운 HTML 막대 하나였어요. 머리 쪽 끝에서 0.3만큼 뒤까지 곧은 선(두께 3px, 길이 약 20~40px)에
       흰 점 하나라, 별 사이로 짧은 줄이 잠깐 미끄러지는 것처럼 보였어요. 나무·바위 뒤로도 늘 앞에 그려졌어요.
   후: 하늘 길을 따라 점 28개를 찍어 3D 리본(띠)을 그려요. 머리는 흰빛으로 밝고 굵고, 꼬리로 갈수록 가늘어지며 푸른빛으로 바래요.
       띠 가운데 밝은 심과 바깥 빛 번짐을 한 장에서 계산하고(더하기 섞기), 머리에는 작은 빛 무리(그림 한 장)가 반짝여요.
       꼬리는 머리가 멈춘 뒤에도 따라 들어오며 짧아져요. 3D 장면 속이라 가까운 나무·바위 뒤로는 가려져요.
       나오는 때·자리·빠르기·소원 버튼·MET1101.vis(머리 화면 좌표)는 그대로예요.
   비용: 별똥별이 떠 있는 1.5초 동안만 점 28개(꼭짓점 56개, 삼각형 54개)를 다시 계산해요. 평소에는 숨겨 두어 그리지 않아요.
   끄기: __dbg.RB1210.set(false) → 예전 HTML 막대. 셰이더가 안 되거나 오류가 나면 예전 막대로 돌아가요. 점검: __dbg.rbAudit1210() */
const RB1210={on:true,fb:0,n:28,draws:0,err:null,mesh:null,head:null,vis:false,len:0,w:0,
  set(v){this.on=!!v;if(!this.on)rbHide1210();return this.on;}};
const RBU1210={uOp:{value:1},uHead:{value:new T.Color(1.0,0.97,0.88)},uTail:{value:new T.Color(0.5,0.78,1.0)}};
const _rbA1210=new T.Vector3(),_rbB1210=new T.Vector3(),_rbC1210=new T.Vector3(),_rbT1210=new T.Vector3(),_rbV1210=new T.Vector3(),_rbS1210=new T.Vector3(),_rbP1210=[];
function rbErr1210(e){if(!RB1210.err)RB1210.err=String(e&&e.stack||e).slice(0,600);console.warn('rb1210',e);RB1210.fb=1;rbHide1210();}
function rbHide1210(){try{if(RB1210.mesh)RB1210.mesh.visible=false;if(RB1210.head)RB1210.head.visible=false;RB1210.vis=false;}catch(e){}}
function rbMake1210(){if(RB1210.mesh)return RB1210.mesh;const n=RB1210.n,g=new T.BufferGeometry(),pos=new Float32Array(n*2*3),ar=new Float32Array(n*2*2),idx=[];
  for(let i=0;i<n;i++){const s=i/(n-1);ar.set([s,-1,s,1],i*4);if(i<n-1){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('aR',new T.BufferAttribute(ar,2));g.setIndex(idx);
  const m=new T.ShaderMaterial({uniforms:RBU1210,transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,
    vertexShader:'attribute vec2 aR;varying vec2 vR;void main(){vR=aR;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`uniform float uOp;uniform vec3 uHead,uTail;varying vec2 vR;
void main(){float s=vR.x,a=abs(vR.y);float core=exp(-a*a*9.0)*(1.0-0.5*s);float glow=exp(-a*a*2.2)*0.5;
  float fade=pow(1.0-s,1.35)*smoothstep(1.0,0.86,s);vec3 col=mix(uHead,uTail,smoothstep(0.0,0.75,s));col=mix(col,vec3(1.0),core*0.5*(1.0-s));
  float al=clamp((core+glow)*fade*uOp,0.0,1.0);gl_FragColor=vec4(col,al);}`});
  const mesh=new T.Mesh(g,m);mesh.name='rb1210';mesh.frustumCulled=false;mesh.renderOrder=20;mesh.matrixAutoUpdate=false;mesh.visible=false;
  const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),gr=c.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.16,'rgba(255,250,232,0.95)');gr.addColorStop(0.42,'rgba(210,232,255,0.42)');gr.addColorStop(1,'rgba(160,205,255,0)');
  c.fillStyle=gr;c.fillRect(0,0,64,64);const tx=new T.CanvasTexture(cv);
  const hd=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,fog:false}));
  hd.name='rb1210h';hd.frustumCulled=false;hd.renderOrder=21;hd.visible=false;
  scene.add(mesh);scene.add(hd);RB1210.mesh=mesh;RB1210.head=hd;
  {const t0=performance.now();const tick=()=>{try{const p=renderer.properties.get(m),pr=p&&p.currentProgram;
      if(!pr){if(performance.now()-t0<60000)setTimeout(tick,1500);return;}
      if(pr.diagnostics&&pr.diagnostics.runnable===false){RB1210.fb=1;rbHide1210();console.warn('rb1210 셰이더 실패 → 예전 막대');}}catch(e){}};setTimeout(tick,1500);}
  return mesh;}
/* 하늘 길 위의 점(카메라에서 60m, metScr1101과 같은 자리) */
function rbPt1210(k,cam,out){const M=MET1101,e=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),1.6),kk=e(k);
  return metDir1101(M.a0+M.da*kk,M.e0+M.de*kk,out).multiplyScalar(60).add(cam);}
function rbDraw1210(){const M=MET1101,mesh=rbMake1210(),hd=RB1210.head,n=RB1210.n;
  const k=M.t/M.dur,L=0.72;camera.getWorldPosition(_rbC1210);
  const op=Math.min(1,k/0.12)*(k>0.8?Math.max(0,(1.15-k)/0.35):1);if(op<=0.01){rbHide1210();return false;}
  /* 1픽셀이 60m 거리에서 몇 m인가 */
  const pxW=2*60*Math.tan((camera.fov||60)*Math.PI/360)/Math.max(200,innerHeight),W=11*pxW;
  for(let i=0;i<n;i++){const s=i/(n-1);_rbP1210[i]=rbPt1210(k-s*L,_rbC1210,_rbP1210[i]||new T.Vector3());}
  const pos=mesh.geometry.attributes.position.array;let len=0;_rbT1210.set(0,0,0);
  for(let i=0;i<n;i++){const p=_rbP1210[i];
    if(i<n-1)_rbA1210.subVectors(p,_rbP1210[i+1]);else _rbA1210.subVectors(_rbP1210[i-1],p);
    if(_rbA1210.lengthSq()>1e-8)_rbT1210.copy(_rbA1210).normalize();if(i<n-1)len+=_rbA1210.length();
    _rbV1210.subVectors(p,_rbC1210).normalize();_rbS1210.crossVectors(_rbT1210,_rbV1210);
    if(_rbS1210.lengthSq()<1e-8)_rbS1210.set(0,1,0);_rbS1210.normalize();
    const s=i/(n-1),w=W*Math.pow(1-s,0.75)*Math.sqrt(Math.min(1,(s+0.015)/0.09))+pxW*0.4;
    pos[i*6]=p.x-_rbS1210.x*w;pos[i*6+1]=p.y-_rbS1210.y*w;pos[i*6+2]=p.z-_rbS1210.z*w;
    pos[i*6+3]=p.x+_rbS1210.x*w;pos[i*6+4]=p.y+_rbS1210.y*w;pos[i*6+5]=p.z+_rbS1210.z*w;}
  mesh.geometry.attributes.position.needsUpdate=true;
  const fl=0.9+0.1*Math.sin(performance.now()*0.045);RBU1210.uOp.value=op*fl;mesh.visible=true;
  hd.position.copy(_rbP1210[0]);const hs=(k<1?36:36*Math.max(0,1-(k-1)*4))*pxW*fl;hd.scale.set(hs,hs,1);hd.material.opacity=op;hd.visible=hs>pxW;
  RB1210.vis=true;RB1210.len=Math.round(len/pxW);RB1210.w=Math.round(W*2/pxW);RB1210.draws++;return true;}
try{const _md=metDraw1101;metDraw1101=function(dt){const r=_md.apply(this,arguments);
    try{if(!RB1210.on||RB1210.fb||!MET1101.on){rbHide1210();return r;}
      const el=document.getElementById('met1101');if(!el||el.style.display==='none'){rbHide1210();return r;}
      if(rbDraw1210())el.style.display='none';}catch(e){rbErr1210(e);}
    return r;};}
catch(e){rbErr1210(e);}
function rbAudit1210(){const m=RB1210.mesh;let ok=null;try{const p=m&&renderer.properties.get(m.material),pr=p&&p.currentProgram;if(pr)ok=!(pr.diagnostics&&pr.diagnostics.runnable===false);}catch(e){}
  const el=document.getElementById('met1101');
  return {err:RB1210.err,on:RB1210.on,fb:RB1210.fb,n:m?m.geometry.attributes.position.count/2:0,tri:m?m.geometry.index.count/3:0,vis:!!(m&&m.visible),head:!!(RB1210.head&&RB1210.head.visible),
    css:el?el.style.display:'',ok,draws:RB1210.draws,len:RB1210.len,w:RB1210.w,met:MET1101.on};}
try{if(window.__dbg)Object.assign(window.__dbg,{RB1210,RBU1210,rbAudit1210});}catch(e){}/* 4) G5 리본 트레일 2: 반딧불이 빛 꼬리 (DESIGN 29장 9번)
   전: 반딧불이는 몸 뒤 빛 무리(그림 한 장)가 제자리에서 깜빡일 뿐이라, 밤 물가에서 날아다녀도 빛 점이 미끄러지기만 했어요.
   후: 빛 무리가 지나간 자리에 짧은 빛 꼬리(약 1.1초, 점 16개)가 남아요. 꼬리 가운데는 밝은 연둣빛 심, 바깥은 옅은 번짐이고
       꼬리로 갈수록 가늘어지고 바래요. 꼬리의 밝기는 그 자리를 지날 때의 깜빡임 밝기라, 꺼졌다 켜지면 꼬리도 끊겼다 이어져요.
       반딧불이의 자리·움직임·깜빡임·잡기·빛 신호 놀이는 그대로예요.
   비용: 30m 안 가장 가까운 반딧불이 12마리까지, 한 메시(점 192개, 삼각형 360개 이하)로 그려요. 반딧불이가 안 보이면 숨겨 두어 그리지 않아요.
   촬영·점검용: FT1214.tNow에 시각(초)을 넣으면 그 시각으로 멈춰 그려요(헤드리스는 초당 1장이라 꼬리가 안 쌓여요).
   끄기: __dbg.FT1214.set(false). 셰이더가 안 되거나 오류가 나면 꼬리만 꺼져요(예전 모습). 점검: __dbg.ftAudit1214() */
const FT1214={on:true,fb:0,max:12,n:16,life:1.1,tNow:null,draws:0,err:null,mesh:null,live:0,pts:0,
  set(v){this.on=!!v;if(!this.on)ftHide1214();return this.on;}};
const FTU1214={uOp:{value:1},uCol:{value:new T.Color(0.78,1.0,0.3)},uCore:{value:new T.Color(1.0,1.0,0.86)}};
const _ftA1214=new T.Vector3(),_ftT1214=new T.Vector3(),_ftV1214=new T.Vector3(),_ftS1214=new T.Vector3(),_ftC1214=new T.Vector3(),_ftP1214=new T.Vector3();
function ftErr1214(e){if(!FT1214.err)FT1214.err=String(e&&e.stack||e).slice(0,600);console.warn('ft1214',e);FT1214.fb=1;ftHide1214();}
function ftHide1214(){try{if(FT1214.mesh)FT1214.mesh.visible=false;FT1214.live=0;}catch(e){}}
function ftMake1214(){if(FT1214.mesh)return FT1214.mesh;const n=FT1214.n,M=FT1214.max,V=M*n*2,g=new T.BufferGeometry(),pos=new Float32Array(V*3),ar=new Float32Array(V*3),idx=[];
  for(let m=0;m<M;m++)for(let i=0;i<n;i++){const s=i/(n-1),v=(m*n+i)*2;ar.set([s,-1,0,s,1,0],v*3);if(i<n-1)idx.push(v,v+2,v+1,v+1,v+2,v+3);}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('aR',new T.BufferAttribute(ar,3));g.setIndex(idx);g.setDrawRange(0,0);
  const mt=new T.ShaderMaterial({uniforms:FTU1214,transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,
    vertexShader:'attribute vec3 aR;varying vec3 vR;void main(){vR=aR;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`uniform float uOp;uniform vec3 uCol,uCore;varying vec3 vR;
void main(){float s=vR.x,a=abs(vR.y);float core=exp(-a*a*7.0);float glow=exp(-a*a*1.8)*0.6;
  float fade=pow(1.0-s,1.6);vec3 col=mix(uCol,uCore,core*0.55*(1.0-s));
  float al=clamp((core*1.25+glow)*fade*vR.z*uOp,0.0,1.0);gl_FragColor=vec4(col,al);}`});
  const mesh=new T.Mesh(g,mt);mesh.name='ft1214';mesh.frustumCulled=false;mesh.renderOrder=19;mesh.matrixAutoUpdate=false;mesh.visible=false;
  scene.add(mesh);FT1214.mesh=mesh;
  {const t0=performance.now();const tick=()=>{try{const p=renderer.properties.get(mt),pr=p&&p.currentProgram;
      if(!pr){if(performance.now()-t0<120000)setTimeout(tick,1500);return;}
      if(pr.diagnostics&&pr.diagnostics.runnable===false){FT1214.fb=1;ftHide1214();console.warn('ft1214 셰이더 실패 → 꼬리 끔');}}catch(e){}};setTimeout(tick,1500);}
  return mesh;}
/* 한 마리의 빛 자리 기록: [x,y,z,밝기,시각] 고리. 35ms마다 하나, 1.1초 넘은 것은 버려요 */
function ftRec1214(c,g,t){let h=c.ft1214;if(!h)h=c.ft1214=[];g.getWorldPosition(_ftP1214);const op=Math.max(0,Math.min(1,g.material.opacity||0));
  const last=h[0];if(last&&t-last[4]<0.035){last[0]=_ftP1214.x;last[1]=_ftP1214.y;last[2]=_ftP1214.z;last[3]=Math.max(last[3],op);return h;}
  if(last&&(Math.abs(last[0]-_ftP1214.x)+Math.abs(last[2]-_ftP1214.z)>3))h.length=0;/* 순간 이동하면 꼬리를 끊어요 */
  h.unshift([_ftP1214.x,_ftP1214.y,_ftP1214.z,op,t]);while(h.length>40||(h.length>2&&t-h[h.length-1][4]>FT1214.life))h.pop();return h;}
/* 기록을 시간으로 고르게 n점으로 다시 찍기(낮은 프레임에서도 꼬리 길이는 시간 기준) */
function ftSample1214(h,t,i,n,out){const age=i/(n-1)*FT1214.life;const ta=t-age;if(i===0||h.length<2){const q=h[0];out[0]=q[0];out[1]=q[1];out[2]=q[2];out[3]=q[3];return true;}
  for(let j=0;j<h.length-1;j++){const a=h[j],b=h[j+1];if(ta<=a[4]&&ta>=b[4]){const f=(a[4]-ta)/Math.max(1e-4,a[4]-b[4]);
      out[0]=a[0]+(b[0]-a[0])*f;out[1]=a[1]+(b[1]-a[1])*f;out[2]=a[2]+(b[2]-a[2])*f;out[3]=a[3]+(b[3]-a[3])*f;return true;}}
  return false;}
const _ftQ1214=[];
function ftFrame1214(){if(!FT1214.on||FT1214.fb){ftHide1214();return;}
  const t=FT1214.tNow!=null?FT1214.tNow:performance.now()/1000;camera.getWorldPosition(_ftC1214);const list=[];
  for(const c of creatures){if(!c||c.gone||!c.sp||c.sp.model!=='firefly'){continue;}const g=c.piv&&c.piv.glow;
    if(!g||!c.mesh||!c.mesh.visible||!(c.dist<30)||(g.material.opacity||0)<0.02){if(c.ft1214)c.ft1214.length=0;continue;}list.push(c);}
  if(!list.length){ftHide1214();return;}
  list.sort((a,b)=>a.dist-b.dist);if(list.length>FT1214.max)list.length=FT1214.max;
  const mesh=ftMake1214(),n=FT1214.n,pos=mesh.geometry.attributes.position.array,ar=mesh.geometry.attributes.aR.array;
  const pxK=2*Math.tan((camera.fov||60)*Math.PI/360)/Math.max(200,innerHeight);let m=0,pts=0;
  for(const c of list){const h=ftRec1214(c,c.piv.glow,t);if(h.length<2)continue;
    const P=_ftQ1214;let k=0;for(let i=0;i<n;i++){const q=P[i]||(P[i]=[0,0,0,0]);if(!ftSample1214(h,t,i,n,q))break;k++;}
    if(k<2)continue;
    for(let i=0;i<n;i++){const ii=Math.min(i,k-1),q=P[ii],v=(m*n+i)*2;
      const qa=P[Math.min(ii+1,k-1)],qb=P[Math.max(ii-1,0)];_ftA1214.set(qb[0]-qa[0],qb[1]-qa[1],qb[2]-qa[2]);
      if(_ftA1214.lengthSq()>1e-10)_ftT1214.copy(_ftA1214).normalize();else _ftT1214.set(1,0,0);
      _ftV1214.set(q[0]-_ftC1214.x,q[1]-_ftC1214.y,q[2]-_ftC1214.z);const d=Math.max(0.3,_ftV1214.length());_ftV1214.multiplyScalar(1/d);
      _ftS1214.crossVectors(_ftT1214,_ftV1214);if(_ftS1214.lengthSq()<1e-8)_ftS1214.set(0,1,0);_ftS1214.normalize();
      const s=i/(n-1),w=(0.07*Math.pow(1-s,0.6)+0.005)+1.6*pxK*d*(1-0.6*s),on=i<k?q[3]:0;
      pos[v*3]=q[0]-_ftS1214.x*w;pos[v*3+1]=q[1]-_ftS1214.y*w;pos[v*3+2]=q[2]-_ftS1214.z*w;
      pos[v*3+3]=q[0]+_ftS1214.x*w;pos[v*3+4]=q[1]+_ftS1214.y*w;pos[v*3+5]=q[2]+_ftS1214.z*w;ar[v*3+2]=on;ar[v*3+5]=on;}
    m++;pts+=k;}
  if(!m){ftHide1214();return;}
  mesh.geometry.setDrawRange(0,m*(n-1)*6);mesh.geometry.attributes.position.needsUpdate=true;mesh.geometry.attributes.aR.needsUpdate=true;
  mesh.visible=true;FT1214.live=m;FT1214.pts=pts;FT1214.draws++;}
try{const _us1214=updShadows;updShadows=function(){const r=_us1214.apply(this,arguments);try{ftFrame1214();}catch(e){ftErr1214(e);}return r;};}
catch(e){ftErr1214(e);}
function ftAudit1214(){const m=FT1214.mesh;let ok=null;try{const p=m&&renderer.properties.get(m.material),pr=p&&p.currentProgram;if(pr)ok=!(pr.diagnostics&&pr.diagnostics.runnable===false);}catch(e){}
  let ff=0;try{for(const c of creatures)if(c&&!c.gone&&c.sp&&c.sp.model==='firefly')ff++;}catch(e){}
  return {err:FT1214.err,on:FT1214.on,fb:FT1214.fb,vis:!!(m&&m.visible),live:FT1214.live,pts:FT1214.pts,maxPts:FT1214.max*FT1214.n,
    tri:m?m.geometry.drawRange.count/3:0,triMax:m?m.geometry.index.count/3:0,ok,draws:FT1214.draws,ff};}
try{if(window.__dbg)Object.assign(window.__dbg,{FT1214,FTU1214,ftAudit1214,ftFrame1214});}catch(e){}