/* ================= v1.179 생물 움직임 (C6~, next에 쌓는 중, 릴리즈 전) =================
   v1.178.0 뒤에 next에 쌓는 생물 변경이에요(DESIGN 30장 C6~). 기존 함수를 감싸고, 실패하면 원래 모습으로 돌아가요.
   tools/v11772.js(v1.177.0으로 나감)는 고치지 않아요. */
const CR1215={err:null};
function crErr1215(e){if(!CR1215.err)CR1215.err=String(e&&e.stack||e).slice(0,600);console.warn('cr1215',e);}

/* 1) C6 전설 친구 중 나는 친구(아기 드래곤·불사조·하늘 드래곤): 그림이 늘어나고 뒤집히던 것 + 날갯짓
   찾은 버그: v1.135가 '들판에서도 도감 그림 모습'으로 바꿀 때 나는 전설 친구는 다리 흔들기를 끄려고 판의 다리 높이(uBW)를
       0.001로 줄였어요. 그런데 옆모습 판의 '숨쉬기' 움직임이 높이를 uBW로 나눠서(×(높이/0.001)) 천천히 날거나 방향을 틀 때
       그림이 위아래로 몇 배씩 늘어나거나 거꾸로 뒤집혔어요(빠르게 날 때만 제 모양). 들판에서 멀리 보면 가는 막대나
       세로로 선 드래곤처럼 보였어요. (1_C6 점검 중 01-02에 찾음)
   전: 위처럼 늘어나고 뒤집힘. 날개는 그림 그대로 굳어 있었어요.
   후: ① 이 친구들은 걷기·숨쉬기 판 흔들기를 쓰지 않고(원래 판 그대로) 몸을 날갯짓에 맞춰 살짝 오르내려요.
       ② 그림 속 날개 부분만 몸을 따라 난 가로 줄(날개 뿌리)을 축으로 접혔다 펴져요. 날개 끝이 아래·앞으로 내려왔다가
          다시 올라가 옆에서 본 날갯짓처럼 보여요. 머리·다리·꼬리는 그대로예요.
          아기 드래곤은 작은 날개로 빠르게(약 1.8번/초), 불사조는 크게 천천히(약 1번/초). 날 때만 움직여요.
       판을 조금 잘게 나눠(24×20) 접히는 줄이 부드러워요.
   자리(그림 기준 u=왼쪽 0→오른쪽 1, iy=위 0→아래 1): [u0, u1, 뿌리 iy, 최대 각(라디안)]
   끄기: __dbg.WG1215.set(false) = 예전 셰이더(늘어나는 버그 포함)로 되돌려요. 셰이더가 안 돌면 저절로 예전 것으로(fb) */
const WG1215={on:true,n:0,fb:0,tbl:{
  babydragon:{w1:[0.47,0.93,0.53,1.3],w2:[0.0,0.17,0.5,0.8],f:11.5},
  skydragon:{w1:[0.47,0.93,0.53,1.3],w2:[0.0,0.17,0.5,0.8],f:12.5},
  phoenix:{w1:[0.29,0.68,0.43,1.15],w2:[0,0,0.5,0],f:6.2}},
  set(b){this.on=!!b;try{for(const c of creatures){const A=c.art;if(A&&A.wg1215===1)wgMat1215(A.mat,this.on);}}catch(e){crErr1215(e);}}};
const WG_VS1215=`
  if(uKind>4.5){transformed=position;float wgU=position.x+0.5;float wgIy=1.0-position.y/uWgH;float wgA=0.5+0.5*sin(uT*uWgF+uPh);
    transformed.y+=(wgA-0.5)*0.03*uFlap;
    for(int wgK=0;wgK<2;wgK++){vec4 wg=wgK==0?uWg1:uWg2;if(wg.w<0.001)continue;
      float wx=smoothstep(wg.x-0.045,wg.x+0.045,wgU)*(1.0-smoothstep(wg.y-0.045,wg.y+0.045,wgU));
      float wy=smoothstep(0.0,0.07,wg.z-wgIy);float th=wx*wy*wg.w*(0.12+0.88*wgA)*uFlap;
      if(th>0.0001){float dy=(wg.z-wgIy)*uWgH;transformed.y-=dy*(1.0-cos(th));transformed.z+=dy*sin(th);}}}`;
function wgCompile1215(sh){
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n/*WG1215*/');
  faCompile.call(this,sh);
  sh.vertexShader='uniform float uWgH,uWgF;uniform vec4 uWg1,uWg2;\n'+sh.vertexShader.replace('/*WG1215*/',WG_VS1215);
}
function wgMat1215(mat,on){mat.onBeforeCompile=on?wgCompile1215:faCompile;mat.customProgramCacheKey=on?()=>'fieldArt1wg1215':()=>'fieldArt1';mat.needsUpdate=true;}
{const _gam1215=getArtModel;getArtModel=function(sp,rare){const outer=_gam1215(sp,rare);
  try{const A=outer.userData.art,q=WG1215.tbl[fieldKey(sp,rare)]||WG1215.tbl[sp.id]||WG1215.tbl[sp.model];
    if(A&&A.side&&sp.mode==='fly'&&q){const mesh=A.child.children[0],h=outer.userData.h;
      const g=new T.PlaneGeometry(1,h,24,20);g.translate(0,h/2,0);const old=mesh.geometry;mesh.geometry=g;old.dispose();
      Object.assign(A.u,{uWgH:{value:h},uWgF:{value:q.f},uWg1:{value:new T.Vector4(...q.w1)},uWg2:{value:new T.Vector4(...q.w2)}});
      A.wg1215=1;WG1215.n++;if(WG1215.on)wgMat1215(A.mat,true);}
  }catch(e){WG1215.fb++;crErr1215(e);}
  return outer;};}
/* 점검: 들판의 나는 전설 친구마다 새 셰이더 켜짐·판 나눔·날갯짓 값, 그리고 '늘어남' 크기(예전 식으로 계산한 높이 배수) */
function wgAudit1215(){const o={on:WG1215.on,made:WG1215.n,fb:WG1215.fb,err:CR1215.err,live:[],bad:0};
  try{for(const c of creatures){const A=c.art;if(!A||!A.wg1215)continue;const m=A.child.children[0];const pp=renderer.properties.get(A.mat).currentProgram;
    const ok=!(pp&&pp.diagnostics&&pp.diagnostics.runnable===false);if(!ok)o.bad++;const u=A.u;
    const oldK=1+(1-u.uMove.value)*0.006*(1/Math.max(1e-4,u.uBW.value))*(c.mesh.userData.h||0.6);
    o.live.push({id:c.sp.id,st:c.state,seg:m.geometry.parameters.widthSegments,flap:+u.uFlap.value.toFixed(2),move:+u.uMove.value.toFixed(2),bw:+u.uBW.value.toFixed(3),oldK:+oldK.toFixed(2),
      wg:A.mat.onBeforeCompile===wgCompile1215,state:A.wg1215,ok});}}catch(e){o.err=o.err||String(e).slice(0,200);}
  return o;}
/* 셰이더가 안 돌면(폰 GPU 문제) 예전 판으로 되돌려요 */
setInterval(()=>{try{for(const c of creatures){const A=c.art;if(!A||A.wg1215!==1||A.mat.onBeforeCompile!==wgCompile1215)continue;const pp=renderer.properties.get(A.mat).currentProgram;
  if(pp&&pp.diagnostics&&pp.diagnostics.runnable===false){wgMat1215(A.mat,false);A.wg1215=2;WG1215.fb++;}}}catch(e){}},3000);
try{if(window.__dbg)Object.assign(window.__dbg,{WG1215,wgAudit1215,CR1215});}catch(e){}
/* 2) C11 전설 땅 친구(페가수스·그리핀)의 날개: 도망갈 때 파닥이기 (01-02 23시)
   전: 옆모습 그림 속 날개가 늘 펴진 채 굳어 있었어요. 도망가며 달릴 때도 판 한 장이 미끄러지듯 움직였어요
       (예전 입체 모델은 도망갈 때 날개를 파닥였어요).
   후: 도망갈 때(그리고 아주 빨리 달릴 때 조금) 그림 속 날개 부분만 날개 뿌리(몸 위 가로 줄)를 축으로 접혔다 펴져요.
       페가수스는 큰 날개·목 뒤 작은 날개, 그리핀은 큰 날개·머리 뒤 작은 날개. 다리 걷기·숨쉬기 움직임은 그대로 두고
       그 위에 날개만 더해요. 가만히 있거나 걸을 때는 그림 그대로예요.
   자리(그림 기준 u=왼쪽 0→오른쪽 1, iy=위 0→아래 1): [u0, u1, 뿌리 iy, 최대 각(라디안)], f = 날갯짓 빠르기
   끄기: __dbg.WG1219.set(false) = 예전 셰이더. 셰이더가 안 돌면 저절로 예전 것으로(fb) */
const WG1219={on:true,n:0,fb:0,tbl:{
  pegasus:{w1:[0.44,0.97,0.50,1.05],w2:[0.0,0.13,0.31,0.75],f:7.5},
  griffin:{w1:[0.42,0.95,0.52,1.0],w2:[0.24,0.38,0.34,0.8],f:6.5}},
  set(b){this.on=!!b;try{for(const c of creatures){const A=c.art;if(A&&A.wg1219===1)wg2Mat1219(A.mat,this.on);}}catch(e){crErr1215(e);}}};
const WG2_VS1219=`
  if(uKind>4.5){float wgU=position.x+0.5;float wgIy=1.0-position.y/uWgH;
    float wgR=max(uFlap,clamp((uMove-0.75)*2.5,0.0,1.0)*0.55);
    if(wgR>0.001){float wgA=0.5+0.5*sin(uT*uWgF+uPh);
      for(int wgK=0;wgK<2;wgK++){vec4 wg=wgK==0?uWg1:uWg2;if(wg.w<0.001)continue;
        float wx=smoothstep(wg.x-0.04,wg.x+0.04,wgU)*(1.0-smoothstep(wg.y-0.04,wg.y+0.04,wgU));
        float wy=smoothstep(0.0,0.07,wg.z-wgIy);float th=wx*wy*wg.w*(0.12+0.88*wgA)*wgR;
        if(th>0.0001){float dy=(wg.z-wgIy)*uWgH;transformed.y-=dy*(1.0-cos(th));transformed.z+=dy*sin(th);}}}}`;
function wg2Compile1219(sh){
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n/*WG1219*/');
  faCompile.call(this,sh);
  sh.vertexShader='uniform float uWgH,uWgF;uniform vec4 uWg1,uWg2;\n'+sh.vertexShader.replace('/*WG1219*/',WG2_VS1219);
}
function wg2Mat1219(mat,on){mat.onBeforeCompile=on?wg2Compile1219:faCompile;mat.customProgramCacheKey=on?()=>'fieldArt1wg1219':()=>'fieldArt1';mat.needsUpdate=true;}
{const _gam1219=getArtModel;getArtModel=function(sp,rare){const outer=_gam1219(sp,rare);
  try{const A=outer.userData.art,q=WG1219.tbl[sp.id]||WG1219.tbl[sp.model];
    if(A&&A.side&&sp.mode!=='fly'&&q&&!A.wg1215){const mesh=A.child.children[0],h=outer.userData.h;
      const g=new T.PlaneGeometry(1,h,24,20);g.translate(0,h/2,0);const old=mesh.geometry;mesh.geometry=g;old.dispose();
      Object.assign(A.u,{uWgH:{value:h},uWgF:{value:q.f},uWg1:{value:new T.Vector4(...q.w1)},uWg2:{value:new T.Vector4(...q.w2)}});
      A.wg1219=1;WG1219.n++;if(WG1219.on)wg2Mat1219(A.mat,true);}
  }catch(e){WG1219.fb++;crErr1215(e);}
  return outer;};}
/* 점검: 들판의 페가수스·그리핀마다 새 셰이더 켜짐·판 나눔·날개 흔들기 세기 */
function wg2Audit1219(){const o={on:WG1219.on,made:WG1219.n,fb:WG1219.fb,err:CR1215.err,live:[],bad:0};
  try{for(const c of creatures){const A=c.art;if(!A||!A.wg1219)continue;const m=A.child.children[0];const pp=renderer.properties.get(A.mat).currentProgram;
    const ok=!(pp&&pp.diagnostics&&pp.diagnostics.runnable===false);if(!ok)o.bad++;const u=A.u;
    o.live.push({id:c.sp.id,st:c.state,seg:m.geometry.parameters.widthSegments,flap:+u.uFlap.value.toFixed(2),move:+u.uMove.value.toFixed(2),w1:+u.uWg1.value.w.toFixed(2),
      wg:A.mat.onBeforeCompile===wg2Compile1219,state:A.wg1219,ok});}}catch(e){o.err=o.err||String(e).slice(0,200);}
  return o;}
setInterval(()=>{try{for(const c of creatures){const A=c.art;if(!A||A.wg1219!==1||A.mat.onBeforeCompile!==wg2Compile1219)continue;const pp=renderer.properties.get(A.mat).currentProgram;
  if(pp&&pp.diagnostics&&pp.diagnostics.runnable===false){wg2Mat1219(A.mat,false);A.wg1219=2;WG1219.fb++;}}}catch(e){}},3000);
try{if(window.__dbg)Object.assign(window.__dbg,{WG1219,wg2Audit1219});}catch(e){}