/* ================= v1.176 그래픽 기술 (G2~, next에 쌓는 중, 릴리즈 전) =================
   v1.175.0 뒤에 next에 쌓는 그래픽 기술 변경이에요(DESIGN 29장 G2~G7). 기존 셰이더·함수를 감싸고, 실패하면 원래 모습으로 돌아가요.
   tools/v11751.js(v1.175.0으로 나감)는 고치지 않아요. */
const GT1198={err:null};
function gtErr1198(e){if(!GT1198.err)GT1198.err=String(e&&e.stack||e).slice(0,600);console.warn('gt1198',e);}

/* 1) G2 개울·강 플로우 맵 (DESIGN 29장)
   전: 물 무늬(잔물결·반짝임·물가 거품)가 모든 물에서 같은 비스듬한 방향으로 천천히 밀려가거나 제자리에서 출렁였어요.
       개울도 연못처럼 고여 있는 물로 보였어요.
   후: 개울이 있는 지역은 지역을 지을 때 '물이 흐르는 방향' 그림(128×128, 200m)을 한 번 구워요(R·G = 방향, B = 흐름 세기:
       물길 가운데가 가장 빠르고 물가로 갈수록 느려져요). 물 셰이더는 그 방향으로 잔물결·물가 거품 무늬를 흘려보내요
       (무늬를 두 번 읽어 3초마다 번갈아 섞는 흔한 플로우 맵 방식이라 무늬가 늘어지지 않아요). 물길 가운데에는 흐름 방향으로
       길쭉한 옅은 물살 줄이 지나가요. 연못·바다는 흐름 세기가 0이라 예전 그대로예요.
   비용: 개울 물 픽셀만 무늬 계산이 조금 늘어요(물길 가운데는 예전 고인 물 무늬 대신 흐르는 무늬만 계산). 그림 1장 1번 더 읽기.
   끄기: __dbg.FM1198.set(false). 셰이더가 실패하면 예전 물 셰이더로 돌아가요. 점검: __dbg.fmAudit1198() */
const FM1198={on:true,err:null,N:128,data:null,tex:null,spd:0.85,sign:1,n:0,reg:'',bakes:0,ok:false,orig:null,fallback:false,checked:0,
  // 지역마다 물이 흘러가는 쪽(+1 = z가 커지는 쪽). 정하지 않은 지역은 +1
  dir:{}};
try{
  FM1198.data=new Uint8Array(FM1198.N*FM1198.N*4);
  for(let i=0;i<FM1198.N*FM1198.N;i++){FM1198.data[i*4]=128;FM1198.data[i*4+1]=128;FM1198.data[i*4+3]=255;}
  FM1198.tex=new T.DataTexture(FM1198.data,FM1198.N,FM1198.N,T.RGBAFormat);
  FM1198.tex.magFilter=FM1198.tex.minFilter=T.LinearFilter;FM1198.tex.wrapS=FM1198.tex.wrapT=T.ClampToEdgeWrapping;FM1198.tex.needsUpdate=true;
}catch(e){gtErr1198(e);}
const FM1198U={uFm:{value:FM1198.tex},uFmOn:{value:1},uFmSpd:{value:FM1198.spd}};
function fmBake1198(){const F=FM1198;try{if(!F.data)return;const N=F.N,d=F.data,cell=200/N;let n=0;
  const sg=(REG&&F.dir[REG.id])||F.sign;
  for(let j=0;j<N;j++){const z=-100+(j+0.5)*cell;
    let tx=0,tz=1;
    if(RV){const dx=RV.a/RV.f1*Math.cos(z/RV.f1)+RV.b/RV.f2*Math.cos(z/RV.f2+RV.ph);const l=Math.hypot(dx,1);tx=dx/l*sg;tz=1/l*sg;}
    const rx=RV?riverX(z):1e5;
    for(let i=0;i<N;i++){const x=-100+(i+0.5)*cell,k=(j*N+i)*4;let s=0;
      if(RV){const dr=Math.abs(x-rx);s=clamp(1-smooth(RW*0.35,RW+1.0,dr),0,1);
        // 연못 안은 고인 물
        if(POND){const pd=Math.hypot(x-POND.x,z-POND.z)-POND.r;if(pd<2)s*=clamp(pd/2,0,1);}}
      d[k]=Math.round(128+127*tx*s);d[k+1]=Math.round(128+127*tz*s);d[k+2]=Math.round(255*s);d[k+3]=255;if(s>0.5)n++;}}
  F.n=n;F.reg=REG&&REG.id||'?';F.bakes++;F.tex.needsUpdate=true;}catch(e){F.err=F.err||String(e&&e.message||e);gtErr1198(e);}}
{const _fd=fillDepth;fillDepth=function(){const r=_fd.apply(this,arguments);fmBake1198();return r;};}
try{
  let f=waterMat.fragmentShader;FM1198.orig=f;
  const A='uniform sampler2D dMap,pan,panN;',
    G='vec2 g=wg(p*0.8+vec2(t*0.32,t*0.2))*0.55+wg(p*2.1-vec2(t*0.45,-t*0.36))*0.32;',
    S='g+=vec2(sin(p.x*1.7+t*1.3)+sin((p.x+p.y)*3.1+t*2.1)*0.7,cos(p.y*1.9+t*1.1)+sin((p.x-p.y)*2.7-t*1.9)*0.7)*0.18;',
    Q='if(uQ>0.5)g+=wg(p*5.5+vec2(t*0.8,t*0.6))*0.18;',
    FN='float fn=wn(p*2.6+vec2(t*0.25,-t*0.18))*0.6+wn(p*8.0-t*0.45)*0.4;',
    FO='col=mix(col,vec3(0.96,0.985,1.0)*mix(1.0,0.35,night),foam*0.82);';
  for(const k of [A,G,S,Q,FN,FO])if(f.indexOf(k)<0)throw new Error('water anchor missing: '+k.slice(0,30));
  f=f.replace(A,A+'uniform sampler2D uFm;uniform float uFmOn,uFmSpd;')
   .replace(G,`vec4 fm=texture2D(uFm,uv);vec2 fv=fm.rg*2.0-1.0;float fk=clamp(fm.b,0.0,1.0)*uFmOn;
 vec2 fo0=vec2(0.0),fo1=vec2(0.0);float fw=0.0;vec2 g=vec2(0.0);
 if(fk<0.98)g=wg(p*0.8+vec2(t*0.32,t*0.2))*0.55+wg(p*2.1-vec2(t*0.45,-t*0.36))*0.32;
 if(fk>0.02){float c0=fract(t*0.33),c1=fract(t*0.33+0.5);fw=abs(1.0-2.0*c0);vec2 fvv=fv*uFmSpd*3.0;
  fo0=fvv*c0;fo1=fvv*c1+vec2(3.7,1.9);
  vec2 gf=mix(wg((p-fo0)*0.9)*0.55+wg((p-fo0)*2.3+5.3)*0.36,wg((p-fo1)*0.9)*0.55+wg((p-fo1)*2.3+5.3)*0.36,fw)*1.12;
  g=fk<0.98?mix(g,gf,fk):gf;}`)
   .replace(S,S.replace('*0.18;','*0.18*(1.0-fk*0.7);'))
   .replace(Q,'if(uQ>0.5)g+=wg(p*5.5+vec2(t*0.8,t*0.6))*0.18*(1.0-fk*0.5);')
   .replace(FN,`float fn=0.0;
 if(fk<0.98)fn=wn(p*2.6+vec2(t*0.25,-t*0.18))*0.6+wn(p*8.0-t*0.45)*0.4;
 float sk=0.0;
 if(fk>0.02){float fnf=mix(wn((p-fo0)*2.6)*0.6+wn((p-fo0)*8.0)*0.4,wn((p-fo1)*2.6)*0.6+wn((p-fo1)*8.0)*0.4,fw);fn=fk<0.98?mix(fn,fnf,fk):fnf;
  vec2 fd=fv/max(length(fv),1e-3);vec2 fp=vec2(-fd.y,fd.x);
  vec2 q0=p-fo0,q1=p-fo1;
  float s0=wn(vec2(dot(q0,fd)*0.45,dot(q0,fp)*3.2)),s1=wn(vec2(dot(q1,fd)*0.45,dot(q1,fp)*3.2)+7.7);
  sk=smoothstep(0.56,0.9,mix(s0,s1,fw))*smoothstep(0.35,0.9,fk)*smoothstep(0.08,0.4,d);}`)
   .replace(FO,FO+'\n col+=vec3(0.86,0.93,1.0)*sk*0.3*(1.0-night*0.75);');
  Object.assign(waterU,FM1198U);
  waterMat.fragmentShader=f;waterMat.needsUpdate=true;FM1198.ok=true;
}catch(e){FM1198.err=FM1198.err||String(e&&e.message||e);gtErr1198(e);if(FM1198.orig){waterMat.fragmentShader=FM1198.orig;waterMat.needsUpdate=true;}}
FM1198.set=function(v){FM1198.on=!!v;FM1198U.uFmOn.value=v?1:0;return FM1198.on;};
// 셰이더가 실패했으면(폰 드라이버 등) 예전 물 셰이더로 돌아가요. 처음 몇 초만 확인해요
function fmCheck1198(){const F=FM1198;if(!F.ok||F.fallback||F.checked>40)return;F.checked++;
  try{const pr=renderer.properties.get(waterMat).currentProgram;if(!pr)return;
    if(pr.diagnostics&&pr.diagnostics.runnable===false){F.fallback=true;F.err=F.err||'water program not runnable';waterMat.fragmentShader=F.orig;waterMat.needsUpdate=true;}
    else F.checked=99;}catch(e){F.checked=99;}}
{const id=setInterval(()=>{fmCheck1198();if(FM1198.checked>40||FM1198.fallback)clearInterval(id);},500);}
function fmAudit1198(){const F=FM1198;let mid=null;
  try{if(RV&&F.data){const z=0,x=riverX(z),N=F.N,i=clamp(Math.floor((x+100)/200*N),0,N-1),j=clamp(Math.floor((z+100)/200*N),0,N-1),k=(j*N+i)*4;mid={r:F.data[k],g:F.data[k+1],b:F.data[k+2]};}}catch(e){}
  let prog=null;try{const pr=renderer.properties.get(waterMat).currentProgram;prog=pr?(pr.diagnostics?!!pr.diagnostics.runnable:true):null;}catch(e){}
  return {on:F.on,ok:F.ok,err:F.err||GT1198.err,fallback:F.fallback,reg:F.reg,river:!!RV,n:F.n,bakes:F.bakes,mid,shader:/uFmOn/.test(waterMat.fragmentShader),prog,u:FM1198U.uFmOn.value,spd:FM1198U.uFmSpd.value};}
if(window.__dbg)Object.assign(window.__dbg,{FM1198,fmAudit1198,fmBake1198});
