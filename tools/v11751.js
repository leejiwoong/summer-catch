/* ================= v1.175 3D 비행 연출 (next에 쌓는 중, 릴리즈 전) =================
   지역 이동 화면을 2D 그림(단색 하늘·알약 구름·SVG 비행기)에서 구름을 뚫고 나는 3D 장면으로 바꿔요.
   - 하늘: 대기 산란(레일리 + 미) 식으로 해 높이에 따라 색이 정해져요. 먼 구름·땅은 하늘빛이 섞여요(공기 원근).
   - 구름: 구름층을 걸어가며 두께를 재는 입체 구름(레이마칭). 작은 크기로 계산해서 늘려 보여요.
   - 비행기: 비행장에 서 있는 그 비행기(propPlane). 날개 끝 리본 트레일, 프로펠러 원판.
   - 마무리: 해를 볼 때 렌즈 플레어, 밝은 곳 번짐, 나는 쪽으로 번지는 래디얼 블러(비행기는 빼고), 색 보정.
   - 성능: 한 프레임이 25ms를 넘으면 구름 계산 크기와 걸음 수를 한 단계씩 줄여요(FL1190.lv 0~4).
   - 지역 만들기(buildRegion)는 구름 속 하얀 화면에서 해요. 만드는 동안 화면이 멈춰도 하얀 구름만 보여요.
   - 가장 가벼운 단계에서도 평균 55ms를 넘는 기기는 7일 동안 예전 2D 화면을 써요(sc_fl1190s).
   - 안 되면(WebGL 실패·셰이더 오류·움직임 줄이기 설정) 예전 2D 화면과 예전 시간(2.9초)으로 돌아가요.
   놀이·코인·저장(v14)·상품·지역 잠금은 그대로예요. travelTo 안쪽 글(도착 알림·도움말)은 건드리지 않아요. */
const FL1190={on:false,err:null,bad:false,force2d:false,lv:-1,r:null,ph:'',tp:0,log:[],stat:null,skipW:false,freeze:null,run:0,n:{go:0,done:0,fb:0,abort:0}};
function flErr1190(e){if(!FL1190.err)FL1190.err=String(e&&e.stack||e).slice(0,600);}
document.head.insertAdjacentHTML('beforeend',`<style id="flS1190">
#fl3d1190{position:absolute;inset:0;width:100%;height:100%;display:none}
#flight.fl3d #fl3d1190{display:block}
#flight.fl3d .cl,#flight.fl3d .pl{display:none}
#flight.fl3d{background:#9cc9ee;padding:0}
#flight.fl3d .ft{bottom:max(7%,18px);font-size:clamp(20px,5.2vmin,30px);text-shadow:0 2px 10px #0a2a4a99,0 0 3px #0a2a4a88;z-index:2}
#flv1190{position:fixed;inset:0;z-index:31;pointer-events:none;opacity:0;background:#eef3f7;overflow:hidden;display:none}
#flv1190.on{display:block}
#flv1190.out{transition:opacity .55s ease-out}
#flv1190 i{position:absolute;left:-60%;width:220%;height:30%;border-radius:50%;background:radial-gradient(closest-side,#fff,#ffffff00);opacity:.9;animation:flv1190 .8s linear infinite}
#flv1190.nt{background:#1b2333}
#flv1190.nt i{background:radial-gradient(closest-side,#2c3850,#2c385000)}
@keyframes flv1190{from{transform:translate(30%,-18%)}to{transform:translate(-30%,18%)}}
</style>`);
const FL_VS1190='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
/* 하늘 + 입체 구름: 작은 그림(RT)에 그려요. 색은 sqrt(c/4)로 눌러 담고, 알파에는 구름을 지난 뒤 남은 빛(투과율)을 담아요. */
const FL_SKY1190=`
uniform highp sampler3D uN;
uniform vec3 uCam,uF,uR,uU,uSun,uSunCol,uAmbLo,uAmbHi;
uniform vec2 uTan,uSlab,uThr;
uniform float uNight,uSteps,uFrame,uGl;
varying vec2 vUv;
vec3 atm(vec3 rd){
  float mu=dot(rd,uSun);float y=max(rd.y,-0.06)+0.06;
  float od=1.0/(y*0.92+0.08);float sod=1.0/(max(uSun.y,0.0)*0.92+0.08);
  vec3 bR=vec3(0.058,0.135,0.331);vec3 bM=vec3(0.045);
  vec3 sunT=exp(-(bR+bM)*sod*0.22);
  float pR=0.75*(1.0+mu*mu);float g=0.76;float pM=(1.0-g*g)/pow(1.0+g*g-2.0*g*mu,1.5)*0.11;
  vec3 ins=(bR*pR+bM*pM)/(bR+bM)*(1.0-exp(-(bR+bM)*od*0.85));
  vec3 day=ins*sunT*1.75+vec3(1.0,0.82,0.6)*sunT*pow(max(mu,0.0),14.0)*0.05/(y*3.0+0.35);
  vec3 ngt=mix(vec3(0.016,0.024,0.055),vec3(0.004,0.008,0.028),pow(clamp(rd.y,0.0,1.0),0.6))+vec3(0.10,0.13,0.2)*pow(max(mu,0.0),24.0)*0.5;
  return mix(day,ngt,uNight);
}
float dens(vec3 p,float lod){
  float h=(p.y-uSlab.x)/(uSlab.y-uSlab.x);
  if(h<0.0||h>1.0)return 0.0;
  float n=texture(uN,p*vec3(0.105,0.2,0.105)).r;
  if(lod>0.5)n=n*0.72+texture(uN,p.zyx*vec3(0.57,0.86,0.57)+vec3(0.37,0.11,0.73)).r*0.28;else n=n*0.72+0.14;
  n=(n-0.5)*1.7+0.5;
  float thr=uThr.x+(uThr.y-uThr.x)*h*h;
  return clamp((n-thr)*9.0,0.0,1.0)*smoothstep(0.0,0.1,h)*smoothstep(1.0,0.93,h);
}
vec3 ground(vec3 ro,vec3 rd){
  float tg=-ro.y/min(rd.y,-0.002);vec2 gp=(ro+rd*tg).xz;
  float n=texture(uN,vec3(gp*0.021,0.31)).r;float n2=texture(uN,vec3(gp*0.083,0.71)).r;
  vec3 land=mix(vec3(0.07,0.17,0.09),vec3(0.22,0.28,0.13),smoothstep(0.42,0.6,n2));
  vec3 c=mix(vec3(0.03,0.13,0.25),land,smoothstep(0.485,0.515,n*0.7+n2*0.3))*uGl;
  vec3 hz=atm(normalize(vec3(rd.x,0.015,rd.z)));
  return mix(c,hz,1.0-exp(-tg*0.085));
}
void main(){
  vec3 rd=normalize(uF+uR*(vUv.x*2.0-1.0)*uTan.x+uU*(vUv.y*2.0-1.0)*uTan.y);
  float mu=dot(rd,uSun);
  vec3 bg;
  if(rd.y>=0.0){bg=atm(rd);
    float sd=smoothstep(0.99975,0.99992,mu);bg+=mix(vec3(9.0,8.2,6.4),vec3(0.9,1.0,1.25),uNight)*sd;
    if(uNight>0.01){vec3 q=floor(rd*190.0);float s=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);bg+=vec3(0.8,0.85,1.0)*step(0.9972,s)*uNight*smoothstep(0.02,0.25,rd.y)*0.5;}
  }else bg=ground(uCam,rd);
  float ry=abs(rd.y)<1e-4?1e-4:rd.y;
  float ta=(uSlab.x-uCam.y)/ry,tb=(uSlab.y-uCam.y)/ry;
  float t0=max(min(ta,tb),0.0),t1=min(max(ta,tb),34.0);
  vec3 col=vec3(0.0);float Tr=1.0;
  if(t1>t0){
    float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))+uFrame*0.618);
    float hgp=(1.0-0.36)/pow(1.36-1.2*mu,1.5)*0.25;float ph=0.62+0.85*hgp;
    vec3 haze=atm(normalize(vec3(rd.x,max(rd.y,0.0)*0.3+0.02,rd.z)));
    for(int i=0;i<48;i++){
      if(float(i)>=uSteps||Tr<0.03)break;
      float a=(float(i)+jit)/uSteps;float t=t0+(t1-t0)*a*a;float ds=(t1-t0)*(2.0*a+1.0/uSteps)/uSteps;
      vec3 p=uCam+rd*t;float d=dens(p,t<9.0?1.0:0.0);
      if(d>0.004){
        float h=(p.y-uSlab.x)/(uSlab.y-uSlab.x);
        float sh=exp(-(dens(p+uSun*0.08,0.0)*1.7+dens(p+uSun*0.28,0.0)*2.3))*mix(0.42,1.0,smoothstep(0.0,0.7,h));
        vec3 lit=uSunCol*sh*ph+mix(uAmbLo,uAmbHi,h)*(0.4+0.6*sh);
        lit=mix(lit,haze,1.0-exp(-t*0.06));
        float al=1.0-exp(-d*ds*11.0);
        col+=Tr*al*lit;Tr*=1.0-al;
      }
    }
  }
  vec3 c=col+Tr*bg;
  gl_FragColor=vec4(sqrt(clamp(c,0.0,4.0)*0.25),Tr);
}`;
/* 화면으로 옮기기: 래디얼 블러, 번짐, 렌즈 플레어(해가 구름에 가리면 약해져요), 색 보정, 비네트, 필름 입자 */
const FL_OUT1190=`
uniform sampler2D tA;uniform vec2 uRes,uVP,uTx;uniform vec3 uSunS;
uniform float uBlur,uFlare,uNight,uT;
varying vec2 vUv;
vec3 smp(vec2 u){vec3 s=texture2D(tA,clamp(u,0.001,0.999)).rgb;return s*s*4.0;}
float hexd(vec2 p){p=abs(p);return max(p.x*0.866025+p.y*0.5,p.y);}
void main(){
  vec2 uv=vUv,dir=uVP-uv;vec3 c=vec3(0.0);float ws=0.0;
  for(int i=0;i<8;i++){float k=float(i)/8.0;float w=1.0-k*0.55;float a=float(i)*2.3998;c+=smp(uv+dir*k*uBlur+vec2(cos(a),sin(a))*uTx*0.85)*w;ws+=w;}
  c/=ws;
  vec2 asp=vec2(uRes.x/uRes.y,1.0);
  vec3 bl=vec3(0.0);
  for(int i=0;i<6;i++){float a=float(i)*1.0472;vec2 o=vec2(cos(a),sin(a))/asp;bl+=max(smp(uv+o*0.014)-0.85,0.0)+max(smp(uv+o*0.036)-0.85,0.0)*0.6;}
  c+=bl*0.085;
  float vis=0.0;
  for(int i=0;i<4;i++){float a=float(i)*1.5708+0.6;vis+=texture2D(tA,clamp(uSunS.xy+vec2(cos(a),sin(a))*0.006,0.001,0.999)).a;}
  vis=vis*0.25*uSunS.z*uFlare;
  if(vis>0.002){
    vec2 d=(uv-uSunS.xy)*asp;float r=length(d);float ang=atan(d.y,d.x);
    vec3 fl=vec3(1.0,0.92,0.78)*(0.018/(r*r*9.0+0.012));
    fl+=vec3(1.0,0.86,0.66)*pow(max(sin(ang*7.0+0.4)*0.5+0.5,0.0),9.0)*0.34/(r*6.0+0.28)*(1.0-uNight);
    fl+=vec3(0.7,0.85,1.0)*exp(-abs(d.y)*70.0)*0.16/(abs(d.x)*3.0+0.2)*(1.0-uNight);
    float ring=smoothstep(0.05,0.0,abs(r-0.36));
    fl+=vec3(smoothstep(0.06,0.0,abs(r-0.345)),ring,smoothstep(0.06,0.0,abs(r-0.375)))*0.07*(1.0-uNight);
    vec2 ax=vec2(0.5)-uSunS.xy;
    for(int i=0;i<4;i++){float k=i==0?0.42:i==1?0.78:i==2?1.25:1.7;float sz=i==0?0.045:i==1?0.022:i==2?0.07:0.034;
      vec2 gp=(uv-(uSunS.xy+ax*k))*asp;float hx=smoothstep(sz,sz*0.78,hexd(gp));
      vec3 tint=i==0?vec3(1.0,0.72,0.42):i==1?vec3(0.55,0.9,1.0):i==2?vec3(0.75,1.0,0.7):vec3(1.0,0.6,0.85);
      fl+=tint*hx*0.15*(1.0-uNight);}
    c+=fl*vis;
  }
  c=(c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14);
  float l=dot(c,vec3(0.2126,0.7152,0.0722));
  c=mix(c*vec3(0.93,1.02,1.08),c*vec3(1.07,1.0,0.91),smoothstep(0.22,0.8,l));
  c=mix(vec3(l),c,1.1);c=mix(c,c*c*(3.0-2.0*c),0.22);
  vec2 vq=(uv-0.5)*vec2(1.05,1.0);c*=1.0-0.42*pow(length(vq)*1.3,2.6);
  c+=(fract(sin(dot(uv*uRes+uT*61.0,vec2(12.9898,78.233)))*43758.5453)-0.5)*0.016;
  gl_FragColor=vec4(pow(clamp(c,0.0,1.0),vec3(1.0/2.2)),1.0);
}`;
function flNoise1190(){const N=64,d=new Uint8Array(N*N*N),lat=[4,8,16,32].map(P=>{const a=new Float32Array(P*P*P);for(let i=0;i<a.length;i++)a[i]=Math.random();return{P,a};}),amp=[0.5,0.27,0.15,0.08];
  let k=0;for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0;
    for(let o=0;o<4;o++){const L=lat[o],P=L.P,a=L.a,fx=x/N*P,fy=y/N*P,fz=z/N*P,x0=fx|0,y0=fy|0,z0=fz|0,x1=(x0+1)%P,y1=(y0+1)%P,z1=(z0+1)%P;
      let tx=fx-x0,ty=fy-y0,tz=fz-z0;tx=tx*tx*(3-2*tx);ty=ty*ty*(3-2*ty);tz=tz*tz*(3-2*tz);
      const i00=(z0*P+y0)*P,i01=(z0*P+y1)*P,i10=(z1*P+y0)*P,i11=(z1*P+y1)*P;
      const c00=a[i00+x0]+(a[i00+x1]-a[i00+x0])*tx,c01=a[i01+x0]+(a[i01+x1]-a[i01+x0])*tx,c10=a[i10+x0]+(a[i10+x1]-a[i10+x0])*tx,c11=a[i11+x0]+(a[i11+x1]-a[i11+x0])*tx;
      const c0=c00+(c01-c00)*ty,c1=c10+(c11-c10)*ty;s+=amp[o]*(c0+(c1-c0)*tz);}
    d[k++]=Math.max(0,Math.min(255,Math.round(s*255)));}
  const t=new T.Data3DTexture(d,N,N,N);t.format=T.RedFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t;}
function flInit1190(){const F=FL1190;if(F.r)return true;if(F.initFail)return false;
  try{const host=$('#flight'),cv=document.createElement('canvas');cv.id='fl3d1190';host.insertBefore(cv,host.firstChild);
    const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'});
    r.autoClear=false;r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.05;
    r.debug.onShaderError=(gl,prog,vs,fs)=>{flErr1190('shader '+String(gl.getShaderInfoLog(fs)||gl.getShaderInfoLog(vs)||gl.getProgramInfoLog(prog)||'').slice(0,400));F.bad=true;};
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();F.bad=true;flErr1190('context lost');});
    const quad=new T.PlaneGeometry(2,2),oc=new T.OrthographicCamera(-1,1,1,-1,0,1);
    const rt=new T.WebGLRenderTarget(64,64,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,stencilBuffer:false});
    const su={uN:{value:flNoise1190()},uCam:{value:new T.Vector3()},uF:{value:new T.Vector3()},uR:{value:new T.Vector3()},uU:{value:new T.Vector3()},uSun:{value:new T.Vector3(0,1,0)},uSunCol:{value:new T.Vector3(1,1,1)},uAmbLo:{value:new T.Vector3()},uAmbHi:{value:new T.Vector3()},uTan:{value:new T.Vector2(1,1)},uSlab:{value:new T.Vector2(0.6,1.4)},uThr:{value:new T.Vector2(0.4,0.7)},uNight:{value:0},uSteps:{value:32},uFrame:{value:0},uGl:{value:1}};
    const sm=new T.ShaderMaterial({uniforms:su,vertexShader:FL_VS1190,fragmentShader:FL_SKY1190,depthTest:false,depthWrite:false});
    const ss=new T.Scene();{const m=new T.Mesh(quad,sm);m.frustumCulled=false;ss.add(m);}
    const ou={tA:{value:rt.texture},uRes:{value:new T.Vector2(1,1)},uVP:{value:new T.Vector2(0.5,0.5)},uTx:{value:new T.Vector2(0.002,0.004)},uSunS:{value:new T.Vector3(0.5,0.5,0)},uBlur:{value:0},uFlare:{value:1},uNight:{value:0},uT:{value:0}};
    const om=new T.ShaderMaterial({uniforms:ou,vertexShader:FL_VS1190,fragmentShader:FL_OUT1190,depthTest:false,depthWrite:false});
    const os=new T.Scene();{const m=new T.Mesh(quad,om);m.frustumCulled=false;os.add(m);}
    /* 비행기 장면: 카메라는 원점, 비행기는 카메라 앞. 단위는 m */
    const ps=new T.Scene(),pc=new T.PerspectiveCamera(55,1,0.5,900);
    const hl=new T.HemisphereLight(0xcfe6ff,0xf2f4f6,0.95*Math.PI),dl=new T.DirectionalLight(0xfff0d8,0.95*Math.PI);ps.add(hl,dl,dl.target);
    const holder=new T.Group(),model=propPlane();holder.rotation.order='YXZ';holder.add(model);model.position.y=-1.5;ps.add(holder);
    model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=false;o.frustumCulled=false;}});
    for(const m of model.children)if(m.isMesh&&m.geometry&&m.geometry.type==='BoxGeometry'&&m.position.y<0.1)m.visible=false;/* 바퀴 고임목은 날 때 안 보여요 */
    const prop=model.getObjectByName('prop');let disc=null;
    if(prop){for(const m of prop.children)if(m.isMesh&&m.geometry.type==='BoxGeometry')m.visible=false;
      const tx=canvasTex(128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,4,w/2,h/2,w/2);g.addColorStop(0,'rgba(60,60,60,0.0)');g.addColorStop(0.2,'rgba(70,70,70,0.22)');g.addColorStop(0.85,'rgba(120,120,120,0.09)');g.addColorStop(0.93,'rgba(242,194,0,0.26)');g.addColorStop(1,'rgba(242,194,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
        c.globalAlpha=0.12;c.fillStyle='#222';for(let i=0;i<3;i++){c.save();c.translate(w/2,h/2);c.rotate(i*2.094);c.beginPath();c.moveTo(0,0);c.arc(0,0,w/2,-0.3,0.3);c.fill();c.restore();}});
      disc=new T.Mesh(new T.CircleGeometry(0.98,28),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,side:T.DoubleSide}));disc.position.z=0.02;prop.add(disc);}
    /* 리본 트레일 2줄 */
    const TN=40,mkTrail=()=>{const g=new T.BufferGeometry(),pos=new Float32Array(TN*2*3),al=new Float32Array(TN*2),sd=new Float32Array(TN*2),ix=[];
      for(let i=0;i<TN;i++){sd[i*2]=-1;sd[i*2+1]=1;if(i<TN-1){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}
      g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('aA',new T.BufferAttribute(al,1));g.setAttribute('aS',new T.BufferAttribute(sd,1));g.setIndex(ix);g.setDrawRange(0,0);
      const m=new T.Mesh(g,trMat);m.frustumCulled=false;ps.add(m);return{g,pos,al,pts:[]};};
    const trMat=new T.ShaderMaterial({uniforms:{uC:{value:new T.Vector3(1,1,1)}},transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:'attribute float aA,aS;varying float vA,vS;void main(){vA=aA;vS=aS;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'uniform vec3 uC;varying float vA,vS;void main(){float e=1.0-vS*vS;gl_FragColor=vec4(uC,vA*e*e);}'});
    const trails=[mkTrail(),mkTrail()];
    /* 스쳐 가는 구름 조각: 한 번에 그리는 인스턴싱 */
    const WN=64,wtx=canvasTex(128,32,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,0.9)');g.addColorStop(0.5,'rgba(255,255,255,0.35)');g.addColorStop(1,'rgba(255,255,255,0)');c.save();c.translate(0,h/2);c.scale(1,h/w);c.translate(0,-w/2);c.fillStyle=g;c.fillRect(0,0,w,w);c.restore();});
    const wm=new T.MeshBasicMaterial({map:wtx,transparent:true,depthWrite:false,opacity:0.3,side:T.DoubleSide,fog:false,toneMapped:false});
    const wisp=new T.InstancedMesh(new T.PlaneGeometry(1,1),wm,WN);wisp.frustumCulled=false;ps.add(wisp);
    const wp=[];for(let i=0;i<WN;i++)wp.push({x:R(-34,34),y:R(-16,20),z:R(-170,6),l:R(9,26),w:R(0.7,2.4)});
    const veil=document.createElement('div');veil.id='flv1190';veil.innerHTML='<i style="top:-6%"></i><i style="top:30%;animation-delay:-.35s;animation-duration:.6s"></i><i style="top:66%;animation-delay:-.15s"></i>';document.body.appendChild(veil);
    host.addEventListener('pointerdown',()=>{if(F.on&&F.ph==='B'&&F.tp>0.7)F.skip=true;});
    Object.assign(F,{r,cv,oc,rt,su,ss,ou,os,ps,pc,hl,dl,holder,model,prop,disc,trails,TN,wisp,wm,wp,veil,cabs:new T.Vector3(),ccl:new T.Vector3(0,0.3,0)});
    try{const v=+localStorage.getItem('sc_fl1190');if(v>=0&&v<=4&&localStorage.getItem('sc_fl1190')!==null)F.lv=v|0;}catch(e){}
    if(F.lv<0)F.lv=QL===0?2:(window.matchMedia&&matchMedia('(pointer:coarse)').matches)?1:0;
    return true;
  }catch(e){flErr1190(e);F.initFail=true;return false;}
}
const FL_PX1190=[210000,145000,98000,64000,42000],FL_ST1190=[40,32,26,20,16];
function flSize1190(){const F=FL1190,cv=F.cv,w=Math.max(2,cv.clientWidth||innerWidth),h=Math.max(2,cv.clientHeight||innerHeight),pr=Math.min(window.devicePixelRatio||1,F.lv>=3?1:1.5);
  F.r.setPixelRatio(pr);F.r.setSize(w,h,false);const a=w/h,rw=Math.max(16,Math.round(Math.sqrt(FL_PX1190[F.lv]*a))),rh=Math.max(16,Math.round(rw/a));
  F.rt.setSize(rw,rh);F.ou.uTx.value.set(1/rw,1/rh);F.su.uSteps.value=FL_ST1190[F.lv];F.ou.uRes.value.set(w,h);F.pc.aspect=a;F.pc.updateProjectionMatrix();F.sz=[w,h,rw,rh,pr];}
const _flA1190=new T.Vector3(),_flB1190=new T.Vector3(),_flC1190=new T.Vector3(),_flD1190=new T.Vector3(),_flM1190=new T.Matrix4(),_flQ1190=new T.Quaternion(),_flS1190=new T.Vector3();
function flSm1190(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
/* 한 장면의 자세: 단계(A 오르기·B 구름 위·C 내려가기)와 그 안의 시각으로 정해요 */
function flPose1190(ph,tp){const D=Math.PI/180;let pitch,alt,el,az,cov,bank,blur,wisp,veil,side=0,down=0.12,aim=0.8,lookUp=3.5;
  if(ph==='A'){pitch=(15+3*tp)*D;alt=0.36+0.21*tp;el=38*D;az=20*D;cov=0;bank=Math.sin(tp*2.5)*5*D;blur=0.10+0.28*flSm1190(0.45,1.3,tp);wisp=0.14+0.7*flSm1190(0.65,1.25,tp);veil=flSm1190(0.9,1.27,tp);side=-0.22+0.10*tp;down=0.16-0.05*tp;aim=0.85;lookUp=5;}
  else if(ph==='B'){const k=flSm1190(0,1.25,tp);pitch=(9-8*k)*D;alt=1.30+0.36*k;el=12*D;az=13*D;cov=1;const bk=Math.max(0,tp-0.5);bank=Math.sin(bk*Math.PI/0.75)*24*D*flSm1190(0,0.3,bk);blur=0.42-0.30*flSm1190(0.1,1.0,tp);wisp=0.75-0.6*flSm1190(0,0.7,tp);veil=1-flSm1190(0.02,0.6,tp);side=0.42-0.10*flSm1190(0.3,2.0,tp);down=0.27;aim=0.72;lookUp=-7;}
  else{const k=flSm1190(0,0.7,tp);pitch=(1-16*k)*D;alt=1.66-0.36*k;el=12*D;az=13*D;cov=1;bank=0;blur=0.12+0.34*k;wisp=0.15+0.7*k;veil=flSm1190(0.28,0.67,tp);side=0.32;down=0.27;aim=0.72;lookUp=-7;}
  return{pitch,alt,el,az,cov,bank,blur,wisp,veil,side,down,aim,lookUp};}
function flDraw1190(dt){const F=FL1190,P=flPose1190(F.ph==='H'?'A':F.ph,F.ph==='H'?1.3:F.tp),ng=F.night;
  const cp=Math.cos(P.pitch),sp=Math.sin(P.pitch),Hd=_flA1190.set(0,sp,-cp),Uh=_flB1190.set(0,cp,sp);
  const tx=Math.tan(27.5*Math.PI/180)*F.pc.aspect,dist=Math.max(11,7.6/tx);
  /* 비행기 */
  const hp=F.holder.position;hp.copy(Hd).multiplyScalar(dist).addScaledVector(Uh,-dist*P.down).x+=P.side*dist;
  F.holder.rotation.set(-P.pitch,Math.PI,P.bank);
  if(F.prop)F.prop.rotation.z+=dt*31;
  F.pc.position.set(0,0,0);F.pc.up.set(Math.sin(-P.bank*0.3),Math.cos(P.bank*0.3),0);
  _flC1190.copy(Hd).multiplyScalar(60).addScaledVector(Uh,P.lookUp).x+=P.side*P.aim*60;F.pc.lookAt(_flC1190);F.pc.updateMatrixWorld(true);F.holder.updateMatrixWorld(true);
  const e=F.pc.matrixWorld.elements,su=F.su;su.uR.value.set(e[0],e[1],e[2]);su.uU.value.set(e[4],e[5],e[6]);su.uF.value.set(-e[8],-e[9],-e[10]);
  su.uTan.value.set(tx,Math.tan(27.5*Math.PI/180));
  /* 구름 공간의 카메라(단위 km): 높이는 단계가 정하고, 앞으로는 계속 나아가요 */
  F.ccl.z-=0.78*dt;F.ccl.y=P.alt;su.uCam.value.copy(F.ccl);su.uThr.value.set(P.cov?0.22:0.47,P.cov?0.86:0.78);su.uNight.value=ng;su.uFrame.value=(F.frames%64);su.uGl.value=1-0.9*ng;
  const sun=su.uSun.value.set(-Math.sin(P.az)*Math.cos(P.el),Math.sin(P.el),-Math.cos(P.az)*Math.cos(P.el));
  const low=F.ph==='A'||F.ph==='H'?0:1;
  su.uSunCol.value.set(lerp(lerp(1.05,1.12,low),0.24,ng),lerp(lerp(0.99,0.9,low),0.31,ng),lerp(lerp(0.9,0.66,low),0.5,ng));
  su.uAmbLo.value.set(lerp(0.27,0.025,ng),lerp(0.35,0.035,ng),lerp(0.50,0.075,ng));su.uAmbHi.value.set(lerp(0.40,0.05,ng),lerp(0.50,0.07,ng),lerp(0.70,0.13,ng));
  F.dl.position.copy(sun).multiplyScalar(50);F.dl.target.position.set(0,0,0);F.dl.intensity=lerp(0.95,0.22,ng)*Math.PI;F.dl.color.setRGB(lerp(1,0.62,ng),lerp(low?0.9:0.95,0.72,ng),lerp(low?0.74:0.86,1,ng));
  F.hl.intensity=lerp(0.95,0.2,ng)*Math.PI;
  /* 해가 화면 어디에 있는지 */
  const sx=sun.dot(su.uR.value),sy=sun.dot(su.uU.value),sz=sun.dot(su.uF.value),ou=F.ou;
  if(sz>0.05){const u=sx/(sz*tx)*0.5+0.5,v=sy/(sz*su.uTan.value.y)*0.5+0.5;ou.uSunS.value.set(u,v,flSm1190(-0.35,0.02,Math.min(u,1-u))*flSm1190(-0.35,0.02,Math.min(v,1-v)));}else ou.uSunS.value.z=0;
  {const hx=Hd.dot(su.uR.value),hy=Hd.dot(su.uU.value),hz=Math.max(0.2,Hd.dot(su.uF.value));ou.uVP.value.set(hx/(hz*tx)*0.5+0.5,hy/(hz*su.uTan.value.y)*0.5+0.5);}ou.uBlur.value=P.blur*(1-0.65*ng);ou.uFlare.value=lerp(1,0.3,ng);ou.uNight.value=ng;ou.uT.value=F.t;
  /* 리본 트레일: 날개 끝이 지나온 자리를 이어요. 크게 기울 때 더 진해요 */
  const V=88;F.cabs.addScaledVector(Hd,V*dt);const inten=Math.min(1,0.10+Math.abs(P.bank)*2.4+Math.abs(P.bank-(F.pb||0))/Math.max(dt,0.001)*0.5);F.pb=P.bank;
  for(let s=0;s<2;s++){const tr=F.trails[s],tip=_flC1190.set(s?4.72:-4.72,2.14,0.3);F.model.localToWorld(tip);
    tr.pts.unshift({x:tip.x+F.cabs.x,y:tip.y+F.cabs.y,z:tip.z+F.cabs.z,a:inten,t:0});if(tr.pts.length>F.TN)tr.pts.length=F.TN;
    let n=0;const L=0.62;for(let i=0;i<tr.pts.length;i++){const q=tr.pts[i];if(i)q.t+=dt;if(q.t>L)break;n++;}
    for(let i=0;i<n;i++){const q=tr.pts[i],k=q.t/L,px=q.x-F.cabs.x,py=q.y-F.cabs.y,pz=q.z-F.cabs.z,nx=tr.pts[Math.min(i+1,n-1)],pv=tr.pts[Math.max(i-1,0)];
      _flD1190.set(pv.x-nx.x,pv.y-nx.y,pv.z-nx.z);if(_flD1190.lengthSq()<1e-6)_flD1190.copy(Hd);_flS1190.set(px,py,pz).cross(_flD1190).normalize();
      const w=0.07+0.62*k,o=i*6;tr.pos[o]=px-_flS1190.x*w;tr.pos[o+1]=py-_flS1190.y*w;tr.pos[o+2]=pz-_flS1190.z*w;tr.pos[o+3]=px+_flS1190.x*w;tr.pos[o+4]=py+_flS1190.y*w;tr.pos[o+5]=pz+_flS1190.z*w;
      const al=q.a*Math.pow(1-k,1.4)*flSm1190(0,0.04,q.t+0.02)*lerp(0.85,0.5,ng);tr.al[i*2]=tr.al[i*2+1]=al;}
    tr.g.attributes.position.needsUpdate=true;tr.g.attributes.aA.needsUpdate=true;tr.g.setDrawRange(0,Math.max(0,(n-1)*6));}
  /* 스쳐 가는 구름 조각 */
  F.wm.opacity=P.wisp*lerp(0.55,0.4,ng);F.wm.color.setRGB(lerp(1,0.36,ng),lerp(1,0.42,ng),lerp(1,0.56,ng));
  for(let i=0;i<F.wp.length;i++){const q=F.wp[i];q.z+=V*1.9*dt;if(q.z>10){q.z=R(-175,-120);q.x=R(-34,34);q.y=R(-16,20);}
    _flC1190.set(q.x,0,0).addScaledVector(Uh,q.y).addScaledVector(Hd,-q.z);_flD1190.copy(_flC1190).cross(Hd).normalize();if(_flD1190.lengthSq()<0.5)_flD1190.set(1,0,0);_flS1190.copy(Hd).cross(_flD1190);
    _flM1190.makeBasis(Hd,_flD1190,_flS1190);_flQ1190.setFromRotationMatrix(_flM1190);_flM1190.compose(_flC1190,_flQ1190,_flS1190.set(q.l,q.w,1));F.wisp.setMatrixAt(i,_flM1190);}
  F.wisp.instanceMatrix.needsUpdate=true;
  /* 그리기: 하늘·구름(작게) → 화면(블러·플레어·색) → 비행기(블러 없음) */
  const r=F.r;r.setRenderTarget(F.rt);r.render(F.ss,F.oc);r.setRenderTarget(null);r.clear();r.render(F.os,F.oc);r.clearDepth();r.render(F.ps,F.pc);
  if(window.__dbg&&F.probe!==F.ph&&F.tp>(F.ph==='B'?1.0:0.6)){F.probe=F.ph;try{const gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,b=new Uint8Array(4),o={};for(const[k,u,v]of[['sky',0.5,0.9],['mid',0.5,0.5],['low',0.5,0.12],['side',0.08,0.6]]){gl.readPixels((w*u)|0,(h*v)|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);o[k]=[b[0],b[1],b[2]];}F.px[F.ph]=o;}catch(e){}}
  F.veil.style.opacity=P.veil.toFixed(3);F.veilV=P.veil;
}
function flOff1190(){const F=FL1190;F.on=false;F.skipW=false;try{$('#flight').classList.remove('fl3d');}catch(e){}if(F.veil){F.veil.classList.add('out');F.veil.style.opacity='0';const v=F.veil;setTimeout(()=>{if(!FL1190.on)v.classList.remove('on','out','nt');},620);}
  try{if(F.r){F.r.setSize(2,2,false);F.rt.setSize(4,4);}}catch(e){}}
function flFinish1190(abort){const F=FL1190;if(!F.on)return;const st=F.stat;
  try{if(!F.built){F.built=true;F.fnB&&F.fnB();}}catch(e){flErr1190(e);}
  try{if(!F.ended){F.ended=true;F.fnE&&F.fnE();}}catch(e){flErr1190(e);}
  if(st){st.dur=+(performance.now()-st.t0).toFixed(0);st.avgMs=st.fr?+(st.sum/st.fr).toFixed(1):0;st.lv1=F.lv;st.abort=!!abort;st.log=F.log.slice();}
  if(abort)F.n.abort++;else{F.n.done++;try{if(st&&st.fr>20){let lv=F.lv;if(st.avgMs<13&&lv>0&&!st.down)lv--;localStorage.setItem('sc_fl1190',String(lv));}}catch(e){}}
  /* 가장 가벼운 단계에서도 한 프레임이 평균 55ms를 넘거나 중간에 멈췄으면, 이 기기에서는 7일 동안 예전 2D 화면을 써요(폰이 버벅이지 않게) */
  try{if(!F.keep3d&&st&&st.id!=='demo'&&(abort||(st.fr>10&&F.lv>=4&&st.avgMs>55))){st.slow=true;localStorage.setItem('sc_fl1190s',String(Date.now()));}}catch(e){}
  flOff1190();}
function flLoop1190(ts){const F=FL1190;if(!F.on)return;
  try{let dt=Math.min(0.2,Math.max(0.001,(ts-F.ts)/1000));const raw=ts-F.ts;F.ts=ts;F.t+=dt;F.frames++;
    const fz=F.freeze;if(fz){F.ph=fz.ph;F.tp=fz.tp;F.night=fz.night??F.night;}else{F.tp+=dt;F.night+=(clamp(nf,0,1)-F.night)*Math.min(1,dt*3);}
    if(!fz){
      if(F.ph==='A'&&F.tp>=1.3){F.ph='H';F.tp=0;F.hf=0;F.skipW=false;F.log.push('H');}
      else if(F.ph==='H'){F.hf++;
        if(F.hf===3&&!F.built){F.built=true;const b0=performance.now();try{F.fnB&&F.fnB();}catch(e){flErr1190(e);}F.stat.buildMs=+(performance.now()-b0).toFixed(0);F.ts=performance.now();}
        else if(F.hf>=6){F.ph='B';F.tp=0;F.skipW=true;F.log.push('B');F.ccl.set(0,1.3,F.ccl.z);for(const tr of F.trails)tr.pts.length=0;try{sfx('plane');}catch(e){}}}
      else if(F.ph==='B'&&(F.tp>=2.0||F.skip)){F.ph='C';F.tp=0;F.log.push('C');}
      else if(F.ph==='C'&&F.tp>=0.7){F.log.push('E');flFinish1190(false);return;}
      if(raw>120&&F.stat.long.length<24)F.stat.long.push([F.ph,+F.tp.toFixed(2),Math.round(raw),Math.round(F.dms||0)]);
      if(F.ph!=='H'&&F.frames>4){const st=F.stat;st.fr++;st.sum+=raw;F.ema+=(raw-F.ema)*0.12;
        if(F.ema>25&&F.lv<4&&F.t-F.lvT>0.45){F.lv++;F.lvT=F.t;F.ema=19;st.down=(st.down||0)+1;flSize1190();}}
    }
    if(!F.bad&&F.ph!=='H'){const d0=performance.now();flDraw1190(dt);F.dms=performance.now()-d0;}
    else if(F.ph==='H'){F.veil.style.opacity='1';}
    else if(F.bad){$('#flight').classList.remove('fl3d');F.veil.style.opacity=(F.ph==='A'?flSm1190(0.9,1.27,F.tp):F.ph==='B'?1-flSm1190(0.02,0.6,F.tp):flSm1190(0.28,0.67,F.tp)).toFixed(3);}
  }catch(e){flErr1190(e);flFinish1190(true);return;}
  requestAnimationFrame(flLoop1190);}
function flSlow1190(){try{const v=+localStorage.getItem('sc_fl1190s');return v>0&&Date.now()-v<7*864e5;}catch(e){return false;}}
function flGo1190(id,fnB,fnE){const F=FL1190;
  if(F.force2d||F.on)return false;
  if(!F.forceOn&&!F.keep3d&&flSlow1190())return false;
  try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches&&!F.forceOn)return false;}catch(e){}
  if(!flInit1190()||F.bad)return false;
  const run=++F.run;Object.assign(F,{on:true,id,fnB,fnE,built:false,ended:false,ph:'A',tp:0,t:0,frames:0,ema:17,lvT:0,skip:false,skipW:true,hf:0,pb:0,probe:'',px:{},log:['A'],night:clamp(nf,0,1),ts:performance.now()});
  F.stat={t0:performance.now(),fr:0,sum:0,lv0:F.lv,id,buildMs:0,long:[]};F.n.go++;
  F.ccl.set(R(-40,40),0.34,R(-40,40));F.cabs.set(0,0,0);for(const tr of F.trails){tr.pts.length=0;tr.g.setDrawRange(0,0);}
  $('#flight').classList.add('fl3d');F.veil.classList.remove('out');F.veil.classList.toggle('nt',F.night>0.5);F.veil.classList.add('on');F.veil.style.opacity='0';
  flSize1190();
  setTimeout(()=>{if(FL1190.on&&FL1190.run===run&&!FL1190.freeze){flErr1190('watchdog');flFinish1190(true);}},26000);
  requestAnimationFrame(flLoop1190);return true;}
/* 비행 장면이 나오는 동안에는 가려진 들판을 그리지 않아요(구름 위 단계만). 새 지역의 첫 그리기는 하얀 화면에서 미리 해 둬요 */
{const _rr1190=renderer.render.bind(renderer);renderer.render=function(s,c){if(FL1190.skipW&&FL1190.on&&!FL1190.noSkip)return;return _rr1190(s,c);};}
{const _tt1190=travelTo;travelTo=function(id){const F=FL1190,cap=[],_st=window.setTimeout;let r;
  window.setTimeout=function(fn,ms){if(ms===120||ms===2900){cap.push({fn,ms});return 0;}return _st.apply(window,arguments);};
  try{r=_tt1190.apply(this,arguments);}finally{window.setTimeout=_st;}
  const b=cap.find(c=>c.ms===120),e=cap.find(c=>c.ms===2900);
  if(!b||!e||cap.length!==2){for(const c of cap)_st(c.fn,c.ms);return r;}
  let ok=false;try{ok=flGo1190(id,b.fn,e.fn);}catch(err){flErr1190(err);ok=false;}
  if(!ok){F.n.fb++;try{$('#flight').classList.remove('fl3d');}catch(e2){}_st(b.fn,120);_st(e.fn,2900);}
  return r;};}
function flAudit1190(){const F=FL1190;return{on:F.on,ph:F.ph,tp:+(+F.tp).toFixed(2),err:F.err,bad:F.bad,lv:F.lv,sz:F.sz||null,n:Object.assign({},F.n),stat:F.stat?Object.assign({},F.stat):null,px:F.px||null,veil:F.veilV,cv:!!F.cv,slow:flSlow1190(),fl3d:$('#flight').classList.contains('fl3d'),flightOn:$('#flight').classList.contains('on')};}
/* 지역 고르기 창이 열리면 미리 준비해요(구름 무늬 굽기·셰이더 만들기). 그래야 날아가기를 누르자마자 장면이 시작돼요 */
function flWarm1190(){const F=FL1190;if(F.on||F.warm||F.force2d||(!F.keep3d&&flSlow1190()))return;F.warm=true;const w0=performance.now();
  try{if(!flInit1190())return;F.r.setSize(8,8,false);F.rt.setSize(8,8);F.pc.aspect=1;F.pc.updateProjectionMatrix();Object.assign(F,{ph:'A',tp:0.5,t:0,frames:0,night:0,px:{},probe:'A',pb:0});flDraw1190(0.016);F.ph='';for(const tr of F.trails)tr.pts.length=0;F.warmMs=+(performance.now()-w0).toFixed(0);}catch(e){flErr1190(e);}}
{const _ot1190=openTravel;openTravel=function(){const r=_ot1190.apply(this,arguments);try{(window.requestIdleCallback||(f=>setTimeout(f,400)))(()=>flWarm1190(),{timeout:900});}catch(e){}return r;};}
/* 점검용: 지역을 바꾸지 않고 비행 장면만 틀어요 */
function flDemo1190(){const F=FL1190;if(F.on)return false;$('#fText').textContent='날아가는 중…';$('#flight').classList.add('on');F.forceOn=true;
  const ok=flGo1190('demo',()=>{},()=>{$('#flight').classList.remove('on');});F.forceOn=false;if(!ok)$('#flight').classList.remove('on');return ok;}
if(window.__dbg)Object.assign(window.__dbg,{FL1190,flAudit1190,flDemo1190,flPose1190,flWarm1190});

/* ================= 2) 들판 동적 렌더 스케일 (DESIGN 29장 G1, next에 쌓는 중) =================
   전: 자동 화질(UXQ)은 3초 창 두 번 연속 40fps 아래(한 프레임 25ms 넘음)면 바로 화질 단계를 내렸어요.
       고화질 → 가볍게로 내려가면 그림자·빛 번짐·풀 절반이 한꺼번에 사라지고 '화질을 맞췄어요' 알림이 떠요.
   후: 화질 단계를 내리기 전에 3D를 그리는 크기만 먼저 한 단계씩 줄여요(100% → 85% → 72%). 3초 창 한 번 느리면 한 단계.
       가장 작은 크기에서도 느리면 그때 예전처럼 화질 단계를 내려요. 여유가 생기면(56fps 넘는 창 4번) 크기를 먼저 되돌리고, 그다음 화질을 올려요.
       크기를 올리자마자(7초 안) 다시 느려지면 그 크기는 2분 동안 다시 올리지 않아요(오르락내리락 막기).
       글자·버튼(HUD)은 화면 위 HTML이라 늘 또렷해요. 크기 바꾸기는 알림 없이 조용히 해요. 손으로 화질을 고르면 크기는 100%.
   늘 도는 비용은 없어요(3초에 한 번 판단). 실패하면 예전 자동 화질로 돌아가요. 끄기: __dbg.DRS1193.on=false */
const DRS1193={on:true,err:null,hold:false,steps:[1,0.85,0.72],i:0,min:0.6,base:0,eff:0,last:0,upT:-99,block:{},n:{down:0,up:0,bounce:0,ql:0}};
function drsT1193(){return performance.now()/1000;}/* 게임 시각 now는 음수에서 시작할 수 있어 막기·되돌림 시간은 실제 초로 재요 */
function drsErr1193(e){if(!DRS1193.err)DRS1193.err=String(e&&e.stack||e).slice(0,400);}
function drsApply1193(){const D=DRS1193;if(!D.base)return;
  const s=D.on?D.steps[D.i]:1,eff=(QL===0&&UXQ.low)?D.base:Math.max(D.min,+(D.base*s).toFixed(3));
  if(Math.abs(renderer.getPixelRatio()-eff)>1e-3){renderer.setPixelRatio(eff);renderer.setSize(innerWidth,innerHeight);}
  if(composer&&HQ&&Math.abs(composer._pixelRatio-Math.min(eff,QL>=2?2:1.5))>1e-3){composer.setPixelRatio(Math.min(eff,QL>=2?2:1.5));composer.setSize(innerWidth,innerHeight);}
  D.eff=eff;}
function drsSet1193(i){const D=DRS1193;D.i=clamp(i|0,0,D.steps.length-1);drsApply1193();}
/* 3초 창 하나의 fps로 정해요. 화질 단계는 예전 규칙(UXQ.bad·cap·low) 그대로 */
function drsDecide1193(fps){const D=DRS1193;D.last=+(+fps).toFixed(1);
  if(fps<40){UXQ.good=0;const t=drsT1193();
    if(D.on&&D.upT>=0&&t-D.upT<7&&D.i<D.steps.length-1){D.block[D.i]=t+120;D.upT=-99;D.n.bounce++;drsSet1193(D.i+1);UXQ.slow=0;return 'bounce';}
    if(D.on&&D.i<D.steps.length-1&&!(QL===0&&UXQ.low)){drsSet1193(D.i+1);UXQ.slow=0;D.n.down++;return 'down';}
    if(++UXQ.slow<2)return 'wait';UXQ.slow=0;
    if(QL>0){UXQ.bad.add(QL);D.n.ql++;setQuality(QL-1);toast(`부드럽게 움직이도록 화질을 '${['가볍게','고화질'][QL]}'로 맞췄어요`);return 'ql';}
    if(!UXQ.low){UXQ.low=true;D.n.ql++;setQuality(0);toast('더 부드럽게: 화면 해상도를 조금 낮췄어요');return 'low';}
    return 'min';}
  if(fps>=56){UXQ.slow=0;if(++UXQ.good<4)return 'good';UXQ.good=0;
    if(UXQ.low){UXQ.low=false;UXQ.bad.add(-1);setQuality(0);return 'lowOff';}
    if(D.on&&D.i>0&&!((D.block[D.i-1]||0)>drsT1193())){drsSet1193(D.i-1);D.upT=drsT1193();D.n.up++;return 'up';}
    if(QL<UXQ.cap&&!UXQ.bad.has(QL+1)){setQuality(QL+1);return 'qlUp';}
    return 'top';}
  UXQ.good=0;return 'mid';}
function drsTick1193(){const D=DRS1193,t=performance.now();if(!UXQ.t0){UXQ.t0=t;UXQ.n=0;return;}UXQ.n++;const el=t-UXQ.t0;if(el<3000)return;
  const fps=UXQ.n*1000/el;UXQ.fps=fps;UXQ.t0=t;UXQ.n=0;
  const fe=$('#fps');fe.classList.toggle('on',!!UXS.fps);if(UXS.fps)fe.textContent=`${Math.round(fps)} fps · ${['가볍게','고화질','최고화질'][QL]}${UXQ.low?' · 저해상도':''}${D.on&&D.i>0&&!UXQ.low?` · 그리기 ${Math.round(D.steps[D.i]*100)}%`:''}${UXS.qAuto?' (자동)':''}`;
  if(!UXS.qAuto||!started||paused()||document.hidden){UXQ.slow=0;return;}
  if(now-UXQ.since<5){UXQ.slow=0;return;}/* 출발·여행 직후 로딩 끊김은 세지 않아요 */
  if(D.hold)return;
  drsDecide1193(fps);}
try{DRS1193.base=renderer.getPixelRatio();
  {const _sq1193=setQuality;setQuality=function(q){_sq1193.apply(this,arguments);try{if(!UXS.qAuto)DRS1193.i=0;DRS1193.base=renderer.getPixelRatio();drsApply1193();}catch(e){drsErr1193(e);}};}
  {const _qt1193=uxQTick;uxQTick=function(){try{drsTick1193();}catch(e){drsErr1193(e);DRS1193.on=false;try{drsSet1193(0);}catch(e2){}uxQTick=_qt1193;}};}
}catch(e){drsErr1193(e);DRS1193.on=false;}
/* 점검용: 3초 창 하나를 이 fps로 흉내 내요(실제 시간과 상관없이 같은 판단 길) */
function drsFeed1193(fps){return drsDecide1193(fps);}
function drsAudit1193(){const D=DRS1193,cv=renderer.domElement;return{on:D.on,err:D.err,i:D.i,s:D.steps[D.i],base:D.base,eff:D.eff,pr:+renderer.getPixelRatio().toFixed(3),cw:cv.width,ch:cv.height,cssW:Math.round(cv.getBoundingClientRect().width),iw:innerWidth,ih:innerHeight,QL,low:UXQ.low,slow:UXQ.slow,good:UXQ.good,n:Object.assign({},D.n),block:Object.keys(D.block).filter(k=>D.block[k]>drsT1193()).map(Number),comp:composer?+(+composer._pixelRatio).toFixed(3):null,last:D.last};}
if(window.__dbg)Object.assign(window.__dbg,{DRS1193,drsAudit1193,drsFeed1193});
