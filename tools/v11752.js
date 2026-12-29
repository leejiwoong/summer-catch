/* ================= v1.175 생물 입체감 다듬기 (next에 쌓는 중, 릴리즈 전) =================
   지웅님 요청(12/30): "물고기, 매미 등 아직 3D 디자인이 미완성이거나 단순한 생물 모델들을 전수 점검해 완성도 있게 다듬어 주세요."
   전수 점검(426종): 들판 그림 모델 393종(AI 그림을 납작한 판에 붙여 움직임) · 입체 새 21종 · 그림 없는 물고기 12종(공 하나짜리 몸).
   이번에 고친 것: 1) 그림 없는 물고기 12종의 몸·지느러미·무늬 2) 들판 그림 모델(곤충·개구리·물고기·파충류)의 몸통을 도톰하게.
   남은 것은 DESIGN 30장 '생물 백로그'에 적었어요. */
const CR1191={err:null,n:{fish:0,fishFb:0,dome:0}};
function crErr1191(e){if(!CR1191.err)CR1191.err=String(e&&e.stack||e).slice(0,600);}
/* ---- 1) 그림 없는 물고기 12종: 공 하나짜리 몸 → 물고기다운 몸 (DESIGN 30장) ----
   전: 타원 공 하나에 세모 지느러미 두 장. 종마다 색만 달랐어요(붕어·잉어·메기가 같은 모양).
   후: 머리 → 몸통 → 꼬리자루로 가늘어지는 몸, 갈라진 꼬리지느러미, 등·뒷·배·가슴지느러미, 눈(흰자 + 눈동자), 아가미 줄.
       종마다 특징을 넣어요: 잉어·메기 수염, 고등어 등 물결무늬와 토막지느러미, 전갱이 노란 옆줄, 갈겨니 검은 옆띠,
       학꽁치 바늘 턱, 쥐치 등 가시, 쏠배감펭 부채 지느러미와 가시, 돌돔 일곱 줄, 넙치 납작한 몸과 한쪽으로 모인 눈.
   놀이(잡기·낚시·크기·값)는 그대로. 모양 만들기가 실패하면 예전 모양으로 만들어요. */
const FSH1191={
  crucian:{st:[[0.48,0.05,0.04],[0.38,0.13,0.075],[0.2,0.21,0.105],[0,0.235,0.11],[-0.2,0.17,0.08],[-0.36,0.075,0.04]],dor:[[0.2,-0.3,0.1]],anal:[-0.12,-0.3,0.07],tail:[0.24,0.2,0.35],eye:0.03,gill:1},
  carp:{st:[[0.5,0.055,0.05],[0.4,0.12,0.085],[0.2,0.17,0.115],[-0.02,0.175,0.115],[-0.24,0.125,0.08],[-0.42,0.06,0.04]],dor:[[0.18,-0.32,0.085]],anal:[-0.2,-0.34,0.065],tail:[0.24,0.2,0.4],eye:0.026,gill:1,barb:1},
  darkchub:{st:[[0.5,0.04,0.035],[0.4,0.09,0.06],[0.2,0.125,0.08],[0,0.125,0.08],[-0.22,0.09,0.055],[-0.4,0.045,0.03]],dor:[[0.05,-0.12,0.1]],anal:[-0.06,-0.3,0.1],tail:[0.22,0.17,0.5],eye:0.034,gill:1,stripe:[0.0,0.03]},
  catfish:{head:[0.125,0.0,0.085,0.17],eyeZ:0.1,st:[[0.5,0.06,0.09],[0.4,0.1,0.13],[0.22,0.125,0.125],[0,0.115,0.095],[-0.25,0.09,0.06],[-0.48,0.06,0.03]],dor:[[0.2,0.1,0.06]],anal:[-0.02,-0.5,0.07],tail:[0.13,0.09,0],eye:0.02,barb:2,eyeUp:1},
  anchovy:{st:[[0.5,0.03,0.03],[0.4,0.065,0.05],[0.2,0.085,0.06],[0,0.08,0.055],[-0.22,0.055,0.04],[-0.4,0.03,0.022]],dor:[[0.05,-0.08,0.07]],anal:[-0.12,-0.26,0.04],tail:[0.2,0.14,0.6],eye:0.03,stripe:[0.0,0.022,0xf4f8fc]},
  mackerel:{st:[[0.5,0.035,0.035],[0.4,0.09,0.07],[0.2,0.135,0.1],[0,0.135,0.1],[-0.22,0.085,0.06],[-0.42,0.03,0.025]],dor:[[0.24,0.1,0.09],[-0.1,-0.22,0.07]],anal:[-0.1,-0.22,0.06],tail:[0.24,0.22,0.75],eye:0.028,gill:1,wave:1,finlet:1},
  jackmack:{st:[[0.5,0.04,0.035],[0.4,0.1,0.065],[0.2,0.15,0.085],[0,0.145,0.085],[-0.22,0.085,0.055],[-0.42,0.03,0.025]],dor:[[0.22,0.08,0.1],[0.04,-0.3,0.07]],anal:[-0.02,-0.3,0.06],tail:[0.24,0.2,0.7],eye:0.032,gill:1,stripe:[0.0,0.02]},
  halfbeak:{st:[[0.42,0.025,0.025],[0.32,0.05,0.04],[0.15,0.065,0.05],[-0.05,0.065,0.05],[-0.25,0.05,0.035],[-0.42,0.025,0.02]],dor:[[-0.2,-0.36,0.06]],anal:[-0.2,-0.36,0.055],tail:[0.2,0.14,0.5],eye:0.026,beak:1,stripe:[0.0,0.016,0xf4f8fc]},
  filefish:{st:[[0.46,0.035,0.025],[0.36,0.12,0.04],[0.18,0.27,0.055],[0,0.3,0.06],[-0.2,0.2,0.045],[-0.36,0.07,0.025]],dor:[[0.0,-0.3,0.09]],anal:[0.0,-0.3,0.09],tail:[0.2,0.16,0],eye:0.028,spine:1,blot:[[0.12,0.06],[-0.1,-0.04],[0.0,0.14]],noPel:1},
  lionfish:{st:[[0.46,0.06,0.05],[0.36,0.15,0.075],[0.18,0.21,0.09],[0,0.2,0.085],[-0.2,0.14,0.06],[-0.36,0.06,0.03]],dor:[],anal:[-0.12,-0.3,0.1],tail:[0.22,0.18,0],eye:0.03,bands:[0.36,0.26,0.16,0.05,-0.07,-0.18,-0.28],lion:1},
  rockbream:{st:[[0.46,0.05,0.035],[0.36,0.15,0.055],[0.18,0.27,0.07],[0,0.29,0.075],[-0.2,0.2,0.055],[-0.36,0.07,0.028]],dor:[[0.22,-0.3,0.1]],anal:[-0.06,-0.3,0.09],tail:[0.22,0.19,0.3],eye:0.03,gill:1,bands:[0.37,0.25,0.12,-0.01,-0.14,-0.26,-0.36]},
  flounder:{st:[[0.46,0.03,0.07],[0.36,0.045,0.2],[0.18,0.055,0.3],[0,0.055,0.31],[-0.2,0.045,0.22],[-0.36,0.03,0.07]],dor:[],tail:[0.2,0.16,0],eye:0.026,flat:1}};
function fish1191(b,c){
  const S=FSH1191[c.sh],st=S.st,n=st.length,flat=!!S.flat,fc=c.fin||c.back;
  let mh=0;for(const s of st)mh=Math.max(mh,s[1]);
  const Y=flat?0.09:mh+0.1;
  let mw=0;for(const s of st)mw=Math.max(mw,s[2]);
  const zH=st[0][0],zT=st[n-1][0],LL=zH-zT,zc=zH-LL*0.43,zl=LL*0.47,zA=zc-zl*0.35,r1=Math.min(mw*0.82,mh*0.6),r2=Math.max(0.028,st[n-1][2]);
  const at=z=>{const t=(z-zc)/zl,k=Math.sqrt(Math.max(0,1-t*t)),pr=z<zA?r1+(r2-r1)*Math.min(1,(zA-z)/(zA-zT)):0;return[Math.max(mh*k,pr,0.02)*1.05,Math.max(mw*k,pr,0.02)*1.05];};
  const PI=Math.PI;
  /* 지느러미: (z, y) 점으로 그린 납작한 면 */
  const fin=(key,pts,col,pos,rot)=>{const sh=new T.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const p=pts[i];if(p.length===4)sh.quadraticCurveTo(p[2],p[3],p[0],p[1]);else sh.lineTo(p[0],p[1]);}sh.closePath();b.put(key,new T.ShapeGeometry(sh,6),col,pos||[0,0,0],[1,1,1],rot||[0,-PI/2,0]);};
  /* 몸: 머리에서 꼬리자루까지 이어 붙인 공(매끈하게 녹아 붙어요). 등은 짙게, 배는 밝게 */
  b.put('body',GEO.sph,c.body,[0,Y,zc],[mw,mh,zl]);
  b.seg('body',[0,Y,zA],[0,Y,zT],r1,flat?c.body:c.back,r2);
  if(flat){if(c.belly)b.put('body',GEO.sph,c.belly,[0,Y-mh*0.6,zc],[mw*0.94,mh*0.6,zl*0.95]);}
  else{b.put('body',GEO.sph,c.back,[0,Y+mh*0.5,zc-zl*0.04],[mw*0.86,mh*0.57,zl*0.93]);
    if(c.belly)b.put('body',GEO.sph,c.belly,[0,Y-mh*0.44,zc+zl*0.06],[mw*0.74,mh*0.46,zl*0.72]);
    if(S.head)b.put('body',GEO.sph,c.back,[0,Y+S.head[1],zH-S.head[3]*0.7],[S.head[0],S.head[2],S.head[3]]);}
  const zE=zH-LL*(S.eyeZ||0.15),[hE,wE]=at(zE),er=S.eye||0.03;
  if(flat){
    /* 넙치: 납작한 몸, 가장자리를 두르는 지느러미, 위로 모인 두 눈, 등 얼룩 */
    {const sh=new T.Shape();sh.absellipse(0,-0.05,0.37,0.44,0,PI*2);b.put('wing',new T.ShapeGeometry(sh,18),fc,[0,Y-0.005,0],[1,1,1],[-PI/2,0,0]);}
    for(const[x,z,r]of[[0.1,0.2,0.035],[-0.14,0.08,0.04],[0.16,-0.02,0.03],[-0.05,-0.12,0.045],[0.08,-0.22,0.03],[-0.18,-0.2,0.028],[0.2,0.12,0.025],[0,0.05,0.03]]){
      const[hh,hw]=at(z),k=Math.sqrt(Math.max(0.05,1-(x/hw)*(x/hw)));b.put('body',GEO.sph,c.band||c.back,[x,Y+hh*k*1.0,z],[r,0.008,r*1.1]);}
    for(const x of[-0.055,0.065]){b.put('body',GEO.sph,c.back,[x,Y+hE+0.012,zE-0.03+(x>0?0.02:0)],[0.04,0.035,0.04]);b.put('gloss',GEO.sph,0x111111,[x,Y+hE+0.04,zE-0.02+(x>0?0.02:0)],[er,er,er]);}
    fin('tail|wing',[[0,0.04],[-S.tail[0],S.tail[1],-S.tail[0]*0.5,0.05],[-S.tail[0]*1.08,0,-S.tail[0]*1.15,S.tail[1]*0.5],[-S.tail[0],-S.tail[1],-S.tail[0]*1.15,-S.tail[1]*0.5],[0,-0.04,-S.tail[0]*0.5,-0.05]],fc,[0,Y,st[n-1][0]],[-PI/2,0,PI/2]);
    b.pivot('tail',[0,Y,st[n-1][0]]);return;}
  /* 눈: 밝은 눈자위 + 까만 눈동자(반짝임은 자동으로 붙어요) */
  for(const s of[-1,1]){const ex=s*wE*(S.eyeUp?0.66:1.0),ey=Y+hE*(S.eyeUp?0.7:0.2);
    b.put('body',GEO.sph,0xf0e8c8,[ex+s*0.004,ey,zE],[0.011,er*1.55,er*1.55]);b.put('gloss',GEO.sph,0x111111,[ex+s*0.012,ey,zE],[er*0.8,er,er]);}
  /* 아가미 줄 */
  if(S.gill){const z=zE-LL*0.085,[hh,hw]=at(z);b.put('body',GEO.sph,c.back,[0,Y-hh*0.02,z],[hw*1.025,hh*0.7,0.008],[0.18,0,0]);}
  /* 세로 줄무늬(돌돔·쏠배감펭) */
  if(S.bands)for(const z of S.bands){const[hh,hw]=at(z);b.put('body',GEO.sph,c.band,[0,Y+hh*0.03,z],[hw*1.02,hh*1.1,0.02]);}
  /* 옆줄(갈겨니 검은 띠·전갱이 노란 줄·멸치 은빛 줄) */
  if(S.stripe){const col=S.stripe[2]||c.band||c.back;for(let z=st[1][0]-0.08;z>st[n-1][0]+0.04;z-=0.05){const[hh,hw]=at(z);for(const s of[-1,1])b.put('body',GEO.sph,col,[s*hw*0.985,Y+S.stripe[0]*hh,z],[0.012,S.stripe[1],0.04]);}}
  /* 고등어 등 물결무늬 */
  if(S.wave)for(let i=0;i<9;i++){const z=0.3-i*0.075,[hh,hw]=at(z);b.put('body',GEO.sph,c.band,[0,Y+hh*0.6,z],[hw*0.9,hh*0.62,0.012],[i%2?0.5:-0.4,0,0]);}
  /* 쥐치 얼룩 */
  if(S.blot)for(const[z,y]of S.blot){const[hh,hw]=at(z),k=Math.sqrt(Math.max(0.05,1-(y/hh)*(y/hh)));for(const s of[-1,1])b.put('body',GEO.sph,c.band,[s*hw*k*0.8,Y+y,z],[0.03,0.055,0.065]);}
  /* 꼬리지느러미: 갈라진 정도는 종마다 달라요 */
  {const[L,H,F]=S.tail,z0=zT,r=r2*0.9;
    fin('tail|wing',[[0.03,r],[-L,H,-L*0.45,r+H*0.25],[-L*(1-F*0.72),0,-L*(1-F*0.3),H*0.35],[-L,-H,-L*(1-F*0.3),-H*0.35],[0.03,-r,-L*0.45,-r-H*0.25]],fc,[0,Y,z0]);b.pivot('tail',[0,Y,z0]);}
  /* 등지느러미(한 장 또는 두 장) */
  for(const[z0,z1,h]of S.dor){const t0=Y+at(z0)[0]*0.9,t1=Y+at(z1)[0]*0.9,L=z0-z1;
    fin('wing',[[z0,t0],[z0-L*0.22,t0+h,z0-L*0.02,t0+h*0.9],[z1,t1+h*0.3,z0-L*0.6,Math.max(t0,t1)+h*0.75],[z1-0.01,t1-0.01]],fc);}
  /* 뒷지느러미·배지느러미 */
  if(S.anal){const[z0,z1,h]=S.anal,t0=Y-at(z0)[0]*0.9,t1=Y-at(z1)[0]*0.9,L=z0-z1;
    fin('wing',[[z0,t0],[z0-L*0.25,t0-h,z0-L*0.02,t0-h*0.9],[z1,t1-h*0.3,z0-L*0.6,Math.min(t0,t1)-h*0.7],[z1-0.01,t1+0.01]],fc);}
  if(!S.noPel&&!S.lion){const z=0.08,[hh,hw]=at(z),t=Y-hh*0.92;for(const s of[-1,1])fin('wing',[[z+0.03,t],[z-0.09,t-0.075,z-0.01,t-0.07],[z-0.07,t+0.005]],fc,[s*hw*0.3,0,0],[0,-PI/2,s*0.35]);}
  /* 가슴지느러미 한 쌍: 몸 옆에서 뒤쪽 바깥으로 */
  if(!S.lion){const z=zE-LL*0.13,[hh,hw]=at(z),L=S.barb===2?0.13:0.14;for(const s of[-1,1])
    fin('wing',[[0,0.012],[-L,0.05,-L*0.5,0.06],[-L*0.95,-0.04,-L*1.1,0.0],[0,-0.018,-L*0.45,-0.05]],fc,[s*hw*0.96,Y-hh*0.3,z],[s*0.5,-PI/2-s*0.75,0]);}
  /* 수염: 잉어 두 쌍(짧게), 메기 긴 수염 두 가닥 + 짧은 두 가닥 */
  if(S.barb){const z=st[0][0],w=st[0][2],bc=S.barb===2?c.body:c.fin||c.body;for(const s of[-1,1]){
    if(S.barb===2){b.line('body',[[s*w*0.8,Y+0.02,z-0.02],[s*(w+0.12),Y+0.05,z+0.1],[s*(w+0.26),Y+0.0,z+0.02],[s*(w+0.33),Y-0.05,z-0.14]],0.012,bc,true);
      b.line('body',[[s*w*0.45,Y-0.04,z-0.02],[s*(w*0.5+0.05),Y-0.11,z+0.03],[s*(w*0.5+0.07),Y-0.16,z-0.04]],0.009,bc,true);}
    else{b.line('body',[[s*w*0.7,Y-0.02,z-0.03],[s*(w+0.04),Y-0.07,z+0.01],[s*(w+0.05),Y-0.11,z-0.04]],0.009,bc,true);
      b.line('body',[[s*w*0.5,Y-0.03,z+0.0],[s*(w*0.6+0.02),Y-0.07,z+0.04]],0.008,bc,true);}}}
  /* 고등어 토막지느러미 */
  if(S.finlet)for(let i=0;i<4;i++){const z=-0.26-i*0.045,hh=at(z)[0];for(const s of[-1,1])fin('wing',[[z,Y+s*hh*0.9],[z-0.03,Y+s*(hh+0.03)],[z-0.035,Y+s*hh*0.9]],fc);}
  /* 학꽁치: 바늘처럼 긴 아래턱(끝은 붉어요) */
  if(S.beak){const z=st[0][0];b.seg('body',[0,Y-0.012,z-0.02],[0,Y-0.02,z+0.24],0.013,c.back,0.005);b.put('body',GEO.sph,0xe0503a,[0,Y-0.02,z+0.245],[0.008,0.008,0.02]);}
  /* 쥐치: 눈 위 등 가시 */
  if(S.spine){const z=zE-0.03,t=Y+at(z)[0]*0.9;b.seg('body',[0,t,z],[0,t+0.2,z-0.07],0.014,c.back,0.004);fin('wing',[[z,t],[z-0.065,t+0.18],[z-0.12,t+0.02]],fc);}
  /* 쏠배감펭: 긴 등 가시(줄무늬)와 부채처럼 펼친 가슴지느러미 */
  if(S.lion){
    for(let i=0;i<10;i++){const z=0.28-i*0.055,t=Y+at(z)[0]*0.88,L=0.2+0.1*Math.sin(i/9*PI),a=0.15+i*0.05;
      b.seg('body',[0,t,z],[0,t+L*0.5*Math.cos(a),z-L*0.5*Math.sin(a)],0.011,c.band,0.008);b.seg('body',[0,t+L*0.5*Math.cos(a),z-L*0.5*Math.sin(a)],[0,t+L*Math.cos(a),z-L*Math.sin(a)],0.008,c.body,0.004);
      if(i<9)fin('wing',[[z,t],[z-L*0.45*Math.sin(a),t+L*0.45*Math.cos(a)],[z-0.055,t+0.02]],fc);}
    const z=zE-LL*0.12,[hh,hw]=at(z);
    for(const s of[-1,1]){const o=[s*hw*0.9,Y-hh*0.25,z];
      for(let i=0;i<9;i++){const a=-0.5+i*0.3,L=0.34+0.06*Math.sin(i/8*PI),dx=s*Math.cos(a*0.55)*0.82,dy=Math.sin(a)*0.75,dz=-0.42-0.2*Math.cos(a);const k=L/Math.hypot(dx,dy,dz),m=[o[0]+dx*k*0.55,o[1]+dy*k*0.55,o[2]+dz*k*0.55],e=[o[0]+dx*k,o[1]+dy*k,o[2]+dz*k];
        b.seg('body',o,m,0.01,c.band,0.008);b.seg('body',m,e,0.008,c.body,0.004);}
      /* 가시 사이 막 */
      const g=new T.BufferGeometry(),P=[],I=[];P.push(o[0],o[1],o[2]);
      for(let i=0;i<9;i++){const a=-0.5+i*0.3,L=(0.34+0.06*Math.sin(i/8*PI))*0.8,dx=s*Math.cos(a*0.55)*0.82,dy=Math.sin(a)*0.75,dz=-0.42-0.2*Math.cos(a),k=L/Math.hypot(dx,dy,dz);P.push(o[0]+dx*k,o[1]+dy*k,o[2]+dz*k);if(i<8)I.push(0,i+1,i+2);}
      g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
      const uv=new Float32Array(P.length/3*2);g.setAttribute('uv',new T.BufferAttribute(uv,2));b.put('wing',g,fc);}
    for(const s of[-1,1])b.seg('body',[s*wE*0.5,Y+hE*0.8,zE],[s*wE*0.7,Y+hE*0.8+0.07,zE+0.02],0.008,c.band,0.004);}
}
{const _kf1191=K.fish;K.fish=function(b,c){if(c&&c.sh&&FSH1191[c.sh]&&!CR1191.off){const keep={};for(const k in b.parts)keep[k]=b.parts[k].slice();const kp=Object.assign({},b.piv);
    try{fish1191(b,c);CR1191.n.fish++;return;}catch(e){crErr1191(e);CR1191.n.fishFb++;b.parts=keep;b.piv=kp;}}
  return _kf1191.apply(this,arguments);};
  for(const id in FSH1191){const sp=SPI[id];if(!sp||!sp.c||sp.model!=='fish')continue;sp.c.sh=id;delete modelCache[id];delete modelCache[id+'R'];try{delete thumbs[id];}catch(e){}}}
/* ---- 2) 들판 그림 모델: 납작한 종이 → 몸통이 도톰한 모양 (DESIGN 30장) ----
   전: 위에서 본 그림을 평평한 판에 붙여 땅·나무·물속에 눕혔어요. 옆에서 보면 종이처럼 얇았어요.
   후: 판을 만들 때 몸통 줄(가운데)을 위로 둥글게 올려요. 다리·더듬이·날개 끝은 그대로 바닥에 붙어 있어요.
       점 개수는 그대로(판 하나에 209개), 한 번만 계산해요. 나비·잠자리(날개 접기)와 옆모습 동물은 그대로예요. */
const CR_DOME1191={0:0.085,1:0.075,4:0.11};
function crDome1191(m,sp){const a=m.userData.art;if(!a||a.side||CR1191.off)return;const h0=CR_DOME1191[a.kind];if(!h0)return;
  const mesh=a.child.children[0];if(!mesh||!mesh.geometry||mesh.userData.dome1191)return;
  const g=mesh.geometry,p=g.attributes.position;g.computeBoundingBox();const bb=g.boundingBox,hw=Math.max(1e-4,(bb.max.x-bb.min.x)/2);
  const md=sp.model,fish=a.kind===1&&md!=='lizard'&&md!=='snake';
  /* 몸통 폭: 물고기는 그림 폭의 대부분, 곤충·게는 가운데 1/3쯤, 뱀·도마뱀은 낮게 */
  const bw=hw*(fish?0.8:a.kind===4?0.62:md==='turtle'||md==='crab'||md==='snail'||md==='ladybug'||md==='dung'?0.6:0.42),h=h0*(md==='snake'?0.45:md==='lizard'?0.6:md==='turtle'||md==='snail'||md==='ladybug'?1.3:1);
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),u=Math.min(1,Math.abs(x)/bw),v=Math.min(1,Math.abs(z)/0.5);
    const kx=Math.cos(u*Math.PI/2),kz=Math.sqrt(Math.max(0,1-v*v*v*v));p.setY(i,p.getY(i)+h*kx*kx*kz);}
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();mesh.userData.dome1191=h;m.userData.h=Math.max(m.userData.h||0,0.16+h*0.4);CR1191.n.dome++;}
{const _ga1191=getArtModel;getArtModel=function(sp,rare){const m=_ga1191.apply(this,arguments);try{crDome1191(m,sp);}catch(e){crErr1191(e);}return m;};}
/* 점검: 종 수(그림 모델·입체 새·새 물고기), 새 물고기 12종이 새 모양으로 만들어졌는지(지느러미 묶음 수·꼬리 축), 도톰하게 만든 그림 모델 수 */
function crAudit1191(){const o={err:CR1191.err,n:Object.assign({},CR1191.n),total:SPECIES.length,art:0,bird:0,fish:0,other:[],fishBad:[],domeOn:0,domeOff:0};
  for(const sp of SPECIES){if(hasFieldArt(sp,false))o.art++;else if(sp.mode==='bird')o.bird++;else if(sp.model==='fish'&&sp.c&&sp.c.sh)o.fish++;else o.other.push(sp.id);}
  for(const id in FSH1191){const sp=SPI[id];if(!sp){o.fishBad.push(id+':없음');continue;}try{const m=getModel(sp,false,true);let tri=0,meshes=0,tailOk=false;m.traverse(x=>{if(x.name==='tail')tailOk=true;if(x.isMesh){meshes++;const g=x.geometry;tri+=(g.index?g.index.count:g.attributes.position.count)/3;}});
      if(!tailOk||meshes<3||tri<300||tri>30000||!(m.userData.h>0))o.fishBad.push(id+':'+meshes+'/'+Math.round(tri)+'/'+tailOk);}catch(e){o.fishBad.push(id+':'+String(e.message||e).slice(0,60));}}
  for(const c of creatures){const a=c.art;if(!a||a.side||!a.child)continue;const me=a.child.children[0];if(CR_DOME1191[a.kind]){if(me&&me.userData.dome1191)o.domeOn++;else o.domeOff++;}}
  o.n=Object.assign({},CR1191.n);return o;}
if(window.__dbg)Object.assign(window.__dbg,{CR1191,crAudit1191,FSH1191,makeCreature:(a,b)=>makeCreature(a,b),hasFieldArt,modelCache1191:modelCache,thumbs1191:thumbs});
