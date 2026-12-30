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
