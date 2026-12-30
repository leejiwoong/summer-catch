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