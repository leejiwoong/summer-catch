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
  mesh.userData.y01194=new Float32Array(p.count);for(let i=0;i<p.count;i++)mesh.userData.y01194[i]=p.getY(i);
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

/* ---- 3) 도톰한 모양을 그림 모양대로 (DESIGN 30장 C1) ----
   전: 몸통 폭을 모델 종류로 어림했어요(곤충은 그림 폭의 42%, 길이 방향은 거의 끝까지). 그래서 거미·게는 앞뒤로 뻗은 다리와 집게가 몸통과 같이 들리고,
       대벌레처럼 가는 몸은 몸 폭보다 훨씬 높은 지느러미처럼 섰어요. 몸이 넓은 거북·딱정벌레도 높이는 같았어요.
   후: 그림(투명한 바깥 / 색이 있는 몸)을 작게 읽어 '가장자리에서 얼마나 안쪽인가'를 재요. 가는 다리·더듬이·집게 끝·꼬리 끝은 바닥에 붙고,
       몸통 가운데가 가장 높고 가장자리로 둥글게 내려가요. 높이는 그 종 그림의 몸통 폭에 비례해요(가는 종은 낮게, 넓은 종은 높게, 종류별 상한).
       그림을 아직 못 읽었으면 예전 모양으로 두었다가 읽히면 바꿔요(한 종에 한 번만 계산, 48칸 그림). 실패하면 예전 모양 그대로예요. 끄기: __dbg.CR1194.off=true */
const CR1194={off:false,err:null,n:{mask:0,apply:0,wait:0,fb:0},cache:{},pend:[]};
/* 종류별: f = 몸통 반폭 대비 높이, mx = 높이 상한(몸길이 대비) */
function crCat1194(sp,kind){const md=sp.model;
  if(kind===1)return md==='snake'?{f:0.6,mx:0.04}:md==='lizard'||md==='loach'||md==='tadpole'?{f:0.75,mx:0.06}:{f:1.5,mx:0.1};
  if(kind===4)return md==='frog'?{f:0.85,mx:0.13}:{f:0.85,mx:0.1};
  if(md==='turtle'||md==='snail'||md==='ladybug'||md==='dung')return{f:0.8,mx:0.14};
  if(md==='crab'||md==='crayfish'||md==='scorpion'||md==='spider')return{f:0.6,mx:0.08};
  return{f:0.75,mx:0.1};}
function crMask1194(tex){const img=tex&&tex.image;if(!img||!(img.width>0)||!(img.height>0))return null;
  const key=img.src||img.currentSrc||tex.uuid;let M=CR1194.cache[key];if(M)return M;
  const W=48,H=Math.max(8,Math.min(160,Math.round(W*img.height/img.width)));const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(img,0,0,W,H);const a=cx.getImageData(0,0,W,H).data;
  const d=new Float32Array(W*H),BIG=1e4;for(let i=0;i<W*H;i++)d[i]=a[i*4+3]>110?BIG:0;
  /* 가장자리까지 거리(3-4 챔퍼, 두 번 훑기). 그림 바깥 테두리도 가장자리로 봐요 */
  const at=(x,y)=>x<0||y<0||x>=W||y>=H?0:d[y*W+x];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!d[i])continue;d[i]=Math.min(d[i],at(x-1,y)+3,at(x,y-1)+3,at(x-1,y-1)+4,at(x+1,y-1)+4);}
  for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;if(!d[i])continue;d[i]=Math.min(d[i],at(x+1,y)+3,at(x,y+1)+3,at(x+1,y+1)+4,at(x-1,y+1)+4);}
  let D=0,on=0;for(let i=0;i<W*H;i++){d[i]/=3;if(d[i]>D)D=d[i];if(d[i])on++;}
  M={W,H,d,D,on};CR1194.cache[key]=M;CR1194.n.mask++;return M;}
function crShape1194(mesh,sp,kind){const g=mesh.geometry,p=g.attributes.position,uv=g.attributes.uv,y0=mesh.userData.y01194;if(!p||!uv||!y0)return false;
  const tex=mesh.material&&mesh.material.map,M=crMask1194(tex);if(!M)return null;if(M.D<1||M.on<12)return false;
  g.computeBoundingBox();const bb=g.boundingBox,sx=(bb.max.x-bb.min.x)/M.W;/* 그림 한 칸의 실제 길이 */
  const C=crCat1194(sp,kind),Dw=M.D*sx,H0=Math.min(C.mx,Math.max(0.012,Dw*C.f)),leg=Math.max(1.1,M.D*0.28);
  const samp=(u,v)=>{const fx=u*M.W-0.5,fy=(tex.flipY===false?v:1-v)*M.H-0.5,x0=Math.max(0,Math.min(M.W-1,Math.floor(fx))),y0_=Math.max(0,Math.min(M.H-1,Math.floor(fy))),x1=Math.min(M.W-1,x0+1),y1=Math.min(M.H-1,y0_+1),tx=Math.max(0,Math.min(1,fx-x0)),ty=Math.max(0,Math.min(1,fy-y0_));
    const r=M.d;return (r[y0_*M.W+x0]*(1-tx)+r[y0_*M.W+x1]*tx)*(1-ty)+(r[y1*M.W+x0]*(1-tx)+r[y1*M.W+x1]*tx)*ty;};
  let top=0;for(let i=0;i<p.count;i++){const t=Math.max(0,Math.min(1,(samp(uv.getX(i),uv.getY(i))-leg)/Math.max(0.5,M.D-leg)));const h=H0*Math.sqrt(Math.max(0,1-(1-t)*(1-t)));p.setY(i,y0[i]+h);if(h>top)top=h;}
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();mesh.userData.dome1191=top||0.001;mesh.userData.dome1194={h:+H0.toFixed(4),D:+M.D.toFixed(2),Dw:+Dw.toFixed(4)};CR1194.n.apply++;return true;}
function crTry1194(m,sp){const a=m.userData.art;if(!a||a.side||CR1194.off)return;const mesh=a.child.children[0];if(!mesh||!mesh.userData.y01194||mesh.userData.dome1194)return;
  let r=null;try{r=crShape1194(mesh,sp,a.kind);}catch(e){CR1194.n.fb++;if(!CR1194.err)CR1194.err=String(e&&e.stack||e).slice(0,600);return;}
  if(r===null){if(!m.userData.wait1194){m.userData.wait1194=1;CR1194.n.wait++;CR1194.pend.push([m,sp]);}}else if(r===false)CR1194.n.fb++;}
{const _ga1194=getArtModel;getArtModel=function(sp,rare){const m=_ga1194.apply(this,arguments);crTry1194(m,sp);return m;};}
/* 그림이 늦게 읽힌 모델은 0.4초마다 다시 봐요(사라진 모델은 버려요) */
setInterval(()=>{if(!CR1194.pend.length)return;const L=CR1194.pend;CR1194.pend=[];for(const [m,sp] of L){const a=m.userData.art,me=a&&a.child.children[0];if(!me||!me.geometry||!me.geometry.attributes.position)continue;
  const img=me.material&&me.material.map&&me.material.map.image;if(!img||!(img.width>0)){if(m.parent||!m.userData.wait1194x){m.userData.wait1194x=(m.userData.wait1194x||0)+1;if(m.userData.wait1194x<150)CR1194.pend.push([m,sp]);}continue;}
  m.userData.wait1194=0;crTry1194(m,sp);}},400);
/* 점검: 지금 들판 친구 가운데 새 모양 / 기다림 / 예전 모양 수, 종별 높이. ids를 주면 그 종을 하나씩 만들어 다리 쪽(가는 곳)이 바닥에 붙었는지 재요 */
function crAudit1194(ids){const o={err:CR1194.err,n:Object.assign({},CR1194.n),on:0,old:0,list:[]};
  for(const c of creatures){const a=c.art;if(!a||a.side||!a.child)continue;const me=a.child.children[0];if(!me||!me.userData.y01194)continue;if(me.userData.dome1194){o.on++;if(o.list.length<12)o.list.push(c.sp.id+':'+me.userData.dome1194.h);}else o.old++;}
  if(ids){o.sp={};for(const id of ids){const sp=SPI[id];if(!sp){o.sp[id]='없음';continue;}const m=getArtModel(sp,false),a=m.userData.art,me=a&&a.child.children[0];const u=me&&me.userData.dome1194;
    if(!u){o.sp[id]=me&&me.userData.dome1191?'예전':'없음';}else{const p=me.geometry.attributes.position,y0=me.userData.y01194;let lo=0,hi=0,n=0;const M=crMask1194(me.material.map);
      /* 몸 바깥쪽 1/4(그림 폭 기준 바깥 칸)에서 가장 높은 곳 vs 전체 가장 높은 곳 */
      me.geometry.computeBoundingBox();const bb=me.geometry.boundingBox,hw=(bb.max.x-bb.min.x)/2;
      for(let i=0;i<p.count;i++){const dh=p.getY(i)-y0[i];if(dh>hi)hi=dh;if(Math.abs(p.getX(i))>hw*0.62||Math.abs(p.getZ(i))>0.45){if(dh>lo)lo=dh;n++;}}
      o.sp[id]={h:u.h,top:+hi.toFixed(4),edge:+lo.toFixed(4),D:u.D};}
    try{me.geometry.dispose();me.material.dispose();const k=ARTC.indexOf(me.material);if(k>=0)ARTC.splice(k,1);}catch(e){}}}
  return o;}
if(window.__dbg)Object.assign(window.__dbg,{CR1194,crAudit1194,crMask1194});
/* ---- 4) 그림 없던 물고기 12종을 세밀화로 (DESIGN 30장 C7, 12-30 지웅님 "물고기 퀄리티가 너무 낮다") ----
   전: 도감·잡았을 때·미니게임 그림은 옛 입체 모델을 찍은 사진(둥근 덩어리)이었고, 들판에서는 도형을 이어 붙인 입체 모델이었어요.
   후: 다른 393종과 같은 세밀화예요. 도감 그림(옆모습, art/<지역>/sp/<id>.webp)을 새로 그렸고(비늘·지느러미 살·아가미 뚜껑·눈·무늬),
       들판에서는 위에서 본 그림(art/<지역>/field/<id>.webp)을 도톰한 판에 입혀 꼬리를 흔들어요(피라미·송사리와 같은 방식).
       쏠배감펭은 잠수해서 옆에서 보는 친구라 감성돔처럼 옆모습을 세워요. 넙치는 원래 납작해서 도감 그림을 눕혀 써요.
       그림을 못 읽은 종은 그때부터 예전 입체 모델(위 1번)로 돌아가요. 끄기: __dbg.fa1195Set(false)(다음에 만드는 친구부터) */
const FA1195={off:false,err:null,asp:{crucian:0.365,carp:0.367,catfish:0.361,darkchub:0.365,mackerel:0.365,jackmack:0.355,anchovy:0.359,halfbeak:0.264,filefish:0.365,lionfish:1.014,rockbream:0.365,flounder:0.43},
  side:['lionfish'],bad:[],probe:{}};
function fa1195Set(on){FA1195.off=!on;for(const id in FA1195.asp){if(on&&!FA1195.bad.includes(id))FIELD_ART[id]=FA1195.asp[id];else delete FIELD_ART[id];}}
try{fa1195Set(true);for(const id of FA1195.side)FA_SIDE.add(id);}catch(e){FA1195.err=String(e&&e.stack||e).slice(0,400);}
/* 그 종을 처음 만들 때 그림이 열리는지 한 번 봐요. 안 열리면 그 종은 입체 모델로 */
{const _ga1195=getArtModel;getArtModel=function(sp,rare){
  try{if(sp&&FA1195.asp[sp.id]&&!FA1195.probe[sp.id]){const id=sp.id;FA1195.probe[id]=1;const im=new Image();im.onload=()=>{FA1195.probe[id]=2;};
    im.onerror=()=>{FA1195.probe[id]=-1;if(!FA1195.bad.includes(id))FA1195.bad.push(id);delete FIELD_ART[id];};im.src='art/'+(sp.reg||'korea')+'/field/'+id+'.webp';}}catch(e){if(!FA1195.err)FA1195.err=String(e).slice(0,300);}
  return _ga1195.apply(this,arguments);};}

/* ---- 5) 물고기 떼도 그림으로 (DESIGN 30장 C7) ----
   전: 떼의 물고기는 공 하나 + 세모 꼬리·등지느러미에 그 종의 몸 색만 칠했어요(어느 종이든 같은 모양).
   후: 위에서 본 들판 그림이 있는 종은 그 그림을 도톰한 작은 판에 입혀요(한 떼 = 인스턴스 한 묶음 그대로, 한 마리 삼각형 수는 140 → 64).
       옆모습 그림만 있는 종(다른 지역의 깊은 물 물고기)은 위에서 보면 선이 되므로 예전 모양 그대로예요. 끄기: __dbg.FS1195.off=true(다음 떼부터) */
const FS1195={off:false,err:null,geo:{},mat:{},n:{art:0,old:0}};
function fsArt1195(sp){if(FS1195.off||!sp||!hasFieldArt(sp,false)||FA_SIDE.has(sp.id))return null;
  const key=sp.id,asp=FIELD_ART[key];let g=FS1195.geo[key],m=FS1195.mat[key];
  if(!g){g=new T.PlaneGeometry(asp,1,4,8);g.rotateX(-Math.PI/2);g.rotateY(Math.PI);
    const p=g.attributes.position,bw=asp*0.4,h=Math.min(0.1,bw*1.4);
    for(let i=0;i<p.count;i++){const u=Math.min(1,Math.abs(p.getX(i))/bw),v=Math.min(1,Math.abs(p.getZ(i))/0.5),kx=Math.cos(u*Math.PI/2),kz=Math.sqrt(Math.max(0,1-v*v*v*v));p.setY(i,h*kx*kx*kz);}
    g.computeVertexNormals();g.computeBoundingSphere();FS1195.geo[key]=g;}
  if(!m){let tex=FA_TEX[key];if(!tex){tex=texL.load('art/'+(sp.reg||'korea')+'/field/'+key+'.webp');tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;FA_TEX[key]=tex;}
    m=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,fog:true,alphaTest:0.5});FS1195.mat[key]=m;}
  if(!ARTC.includes(m))ARTC.push(m);/* 밤에 다른 그림 친구와 같이 어두워져요 */
  return {g,m};}
{const _fm1195=fsMake1120;fsMake1120=function(sp,at){const s=_fm1195.apply(this,arguments);
  try{const a=s&&s.m&&fsArt1195(sp);
    if(a){s.m.geometry=a.g;s.m.material=a.m;for(let i=0;i<s.N;i++){const k=R(0.86,1);FS1120._c.setRGB(k,k,k);s.m.setColorAt(i,FS1120._c);}s.m.instanceColor.needsUpdate=true;s.art1195=1;FS1195.n.art++;}
    else FS1195.n.old++;}catch(e){if(!FS1195.err)FS1195.err=String(e&&e.stack||e).slice(0,400);}
  return s;};}
/* 점검: 12종이 그림 모델인지, 못 읽은 그림, 지금 떠 있는 떼 가운데 그림 떼 / 예전 떼 */
function faAudit1195(){const o={err:FA1195.err||FS1195.err,off:FA1195.off,ids:Object.keys(FA1195.asp),art:0,side:0,bad:FA1195.bad.slice(),probe:Object.assign({},FA1195.probe),made:Object.assign({},FS1195.n),live:{art:0,old:0,oldIds:[]},kind:{}};
  for(const id of o.ids){const sp=SPI[id];if(sp&&hasFieldArt(sp,false))o.art++;if(FA_SIDE.has(id))o.side++;if(sp)o.kind[id]=faKind(sp);}
  for(const s of FS1120.list){if(s.art1195)o.live.art++;else{o.live.old++;if(o.live.oldIds.indexOf(s.sp.id)<0)o.live.oldIds.push(s.sp.id);}}
  return o;}
if(window.__dbg)Object.assign(window.__dbg,{FA1195,FS1195,fa1195Set,faAudit1195,fsArt1195,FS1120b:FS1120,fsClear1195:()=>fsClear1120(),fsFill1195:()=>fsFill1120(true)});
