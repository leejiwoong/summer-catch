/* ================= v1.175 미니게임 다듬기 1 (next에 쌓는 중, 릴리즈 전) =================
   지웅님 요청(12/30): "땅에서 하는 미니게임들을 포함해 각 미니게임의 3D 연출·UI·시각적 완성도가 최종 완료되지 않은 부분들을 빠짐없이 점검하고 개선해 주세요."
   전수 점검(약 35종, DESIGN 31장 표): 깨지거나 화면 밖으로 넘치는 곳은 없었고, 닫기 버튼 크기·작은 글씨·단순한 3D 소품이 남아 있었어요.
   이번에 고친 것(화면 규칙 위반부터):
   1) 손으로 하는 관찰 놀이 창 11종(개구리 알·애벌레 먹이·수액 나무·물속 숨바꼭질·달팽이 길·잠자리·무당벌레·곤충 구하기·이끼 돋보기·나뭇가지 털기·통나무 톡톡)의
      닫기(✕) 버튼: 38~44px → 48px(누르는 자리 규칙). 글자 자리는 그대로예요.
   2) 힘겨루기·릴 감기 창의 남은 시간 줄(#mgHits): 기본 글꼴 → 게임 글꼴(Jua).
   안내 글 키우기(10.5 → 12px)는 넣었다가 뺐어요: 360×640에서 창이 커져 날씨 칸·탈것 버튼과 겹쳤어요(스모크 18부 애벌레 먹이). 백로그 M6에서 창 자리와 같이 고쳐요.
   놀이 규칙·기록·저장은 그대로예요. 3D 소품(버섯·벌통·나뭇가지·새총)은 DESIGN 31장 백로그에 순서대로 적었어요. */
const MG1192={err:null,ids:['fg1150p','cp1152p','sa1154p','jg1156p','sl1158p','dr1160p','ld1162p','rs1164p','zm1166p','bt1168p','kn1170p']};
try{const S=MG1192.ids.map(i=>'#'+i);
  document.head.insertAdjacentHTML('beforeend',`<style id="mgS1192">
${S.map(s=>s+' .x').join(',')}{right:0;top:0;width:48px;height:48px;border-radius:14px}
#mgHits{font-family:'Jua',system-ui,sans-serif}
</style>`);}catch(e){MG1192.err=String(e&&e.message||e);}
/* 점검: 관찰 놀이 창 11종의 닫기 버튼 크기(48 이상), 스타일이 들어갔는지 */
function mgAudit1192(){const o={err:MG1192.err,css:!!document.getElementById('mgS1192'),n:0,small:[],miss:[]};
  for(const id of MG1192.ids){const p=document.getElementById(id);if(!p){o.miss.push(id);continue;}const x=p.querySelector('.x');if(!x){o.miss.push(id+' .x');continue;}o.n++;const cs=getComputedStyle(x),w=parseFloat(cs.width),h=parseFloat(cs.height);if(!(w>=48&&h>=48))o.small.push(id+':'+w+'x'+h);}
  try{o.mgFont=getComputedStyle(document.getElementById('mgHits')).fontFamily.split(',')[0].replace(/['"]/g,'');}catch(e){}
  return o;}
if(window.__dbg)Object.assign(window.__dbg,{MG1192,mgAudit1192});
/* ---------- 2) 버섯 관찰(땅) 버섯 모양 다시 만들기 (미니게임 M1, 12-30 10시) ----------
   전: 갓은 반구·깔때기·원뿔 한 덩이, 꾀꼬리버섯은 납작한 원기둥(탁자처럼), 영지는 반원판 두 장, 말불버섯은 매끈한 공이라 풀 사이에서 장난감처럼 보였어요.
   후: 종류마다 한 덩어리 모양(LatheGeometry + 꼭짓점 색, 한 그루 = 메시 1개, 망태버섯만 그물 1개 더)
     · 갓: 위는 둥글고 테두리가 안으로 말리고, 밑면은 밝은 주름(방사 줄무늬). 가운데 진하고 테두리 쪽 밝게
     · 대: 위가 가늘고 아래가 굵은 곡선 + 세로 결. 달걀버섯·광대버섯은 턱받이(치마), 달걀버섯은 흰 껍질 컵(대주머니), 광대버섯은 사마귀 9개·뿌리 쪽 둥근 밑동
     · 꾀꼬리버섯: 오목한 깔때기 + 물결 테두리 + 밑면 주름이 대로 이어짐 / 말불버섯: 서양배 모양 + 오톨도톨 + 꼭대기 갈색 구멍
     · 영지: 콩팥 모양 선반, 진한 적갈색 → 노란 테두리 나이테 줄, 반짝이는 재질 / 망태버섯: 올리브색 곰보 갓 + 종 모양 흰 그물 치마
     · 크기 1.4배(MS_X1196), 발밑에 낙엽·흙 자리(풀색과 갈라져 보이게). 이름표 높이도 같이 올림
   관찰 거리·종류·확률·이름표 글·저장은 그대로예요. 모양을 못 만들면 예전 함수로 돌아가요. */
const MS1196={err:null,on:true,X:1.4,made:{},fb:0,geo:{},mat:{}};
function ms1196Err(e){if(!MS1196.err){MS1196.err=String(e&&e.stack||e).slice(0,300);console.warn('ms1196',e);}}
/* 여러 조각을 하나로(위치·법선·색, 인덱스 없이) */
function ms1196Merge(parts){let n=0;const P=[];for(const [g,m] of parts){const q=g.index?g.toNonIndexed():g.clone();if(m)q.applyMatrix4(m);if(!q.attributes.normal)q.computeVertexNormals();P.push(q);n+=q.attributes.position.count;}
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  for(const q of P){const c=q.attributes.position.count;pos.set(q.attributes.position.array,o*3);nor.set(q.attributes.normal.array,o*3);
    if(q.attributes.color)col.set(q.attributes.color.array,o*3);else col.fill(1,o*3,(o+c)*3);o+=c;q.dispose();}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.computeBoundingSphere();return g;}
/* 돌림 모양: pts=[[반지름,높이],...], fc(i,j,x,y,z) → 색(Color) */
function ms1196Lathe(pts,seg,fc,o){o=o||{};const g=new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(Math.max(0.0005,x),y)),seg,o.phi0||0,o.phi||Math.PI*2);
  const p=g.attributes.position,np=pts.length,cl=new Float32Array(p.count*3),c=new T.Color();
  for(let v=0;v<p.count;v++){const i=Math.floor(v/np),j=v%np;let x=p.getX(v),y=p.getY(v),z=p.getZ(v);
    if(o.disp){const d=o.disp(i,j,x,y,z);if(d){x+=d[0];y+=d[1];z+=d[2];p.setXYZ(v,x,y,z);}}
    fc(c,i,j,x,y,z);cl[v*3]=c.r;cl[v*3+1]=c.g;cl[v*3+2]=c.b;}
  g.setAttribute('color',new T.BufferAttribute(cl,3));if(o.disp)g.computeVertexNormals();return g;}
function ms1196H(a,b){const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);}
const _m1196=new T.Matrix4(),_c1196a=new T.Color(),_c1196b=new T.Color();
function ms1196Mix(c,a,b,t){_c1196a.setHex(a);_c1196b.setHex(b);c.copy(_c1196a).lerp(_c1196b,Math.max(0,Math.min(1,t)));return c;}
/* 갓(위 둥근 면 + 말린 테두리 + 밑면 주름). top/rim/gill 색, sh=높이 비율 */
function ms1196Cap(r,sh,top,rim,gill,o){o=o||{};const T0=[[0,0.72],[0.22,0.71],[0.42,0.66],[0.6,0.57],[0.75,0.45],[0.87,0.31],[0.96,0.17],[1.0,0.06],[0.97,0.0],[0.9,0.0]],
  U=[[0.82,0.03],[0.62,0.07],[0.42,0.1],[0.24,0.12],[0.1,0.13]],nt=T0.length,pts=T0.concat(U).map(([x,y])=>[x*r,y*r*sh/0.72]);
  return ms1196Lathe(pts,28,(c,i,j)=>{if(j>=nt-1){ms1196Mix(c,gill,0x6a5a40,j>=nt+3?0.18:0.04);c.multiplyScalar(i%2?0.8:1.04);return;}
    const t=j/(nt-2);ms1196Mix(c,top,rim,t*t);if(o.stri&&j>=nt-4)c.multiplyScalar(i%2?0.84:1.05);c.multiplyScalar(0.94+ms1196H(i,j)*0.1);});}
/* 갓 위쪽 면 높이(반지름 비율 q → 높이) */
function ms1196CapY(q,r,sh){const T0=[[0,0.72],[0.22,0.71],[0.42,0.66],[0.6,0.57],[0.75,0.45],[0.87,0.31],[0.96,0.17],[1.0,0.06]];
  for(let k=1;k<T0.length;k++){if(q<=T0[k][0]){const a=T0[k-1],b=T0[k],t=(q-a[0])/(b[0]-a[0]||1);return (a[1]+(b[1]-a[1])*t)*r*sh/0.72;}}return 0.06*r*sh/0.72;}
/* 대(위 가늘고 아래 굵게, 세로 결) */
function ms1196Stem(h,rt,rb,c0,c1,o){o=o||{};const pts=[[0,0],[rb*(o.bulb||1.05),0],[rb*(o.bulb?o.bulb*1.05:1.08),h*0.05],[rb*(o.bulb||1),h*0.14],[rb*0.86,h*0.32],[rt*1.08,h*0.6],[rt,h*0.88],[rt*0.96,h],[0,h]];
  return ms1196Lathe(pts,12,(c,i,j)=>{ms1196Mix(c,c0,c1,j/(pts.length-1));c.multiplyScalar((i%2?0.93:1.02)*(0.96+ms1196H(i,j)*0.06));});}
/* 턱받이(대에 걸린 치마) */
function ms1196Ring(rs,y,w,col){const pts=[[rs*0.98,y+w*0.12],[rs+w*0.45,y],[rs+w*0.8,y-w*0.42],[rs+w*0.86,y-w*0.6],[rs+w*0.7,y-w*0.52],[rs+w*0.3,y-w*0.12],[rs*0.98,y+w*0.02]];
  return ms1196Lathe(pts,14,(c,i,j)=>{c.setHex(col);c.multiplyScalar(j>=4?0.82:(i%2?0.94:1.03));},{disp:(i,j,x,y,z)=>j===3||j===2?[0,Math.sin(i*1.9)*w*0.08,0]:null});}
function ms1196Wart(x,y,z,s,col){const g=new T.IcosahedronGeometry(1,0);g.scale(s,s*0.55,s);g.translate(x,y,z);const p=g.attributes.position,cl=new Float32Array(p.count*3),c=new T.Color(col);
  for(let v=0;v<p.count;v++){const k=0.9+ms1196H(v,s*99)*0.12;cl[v*3]=c.r*k;cl[v*3+1]=c.g*k;cl[v*3+2]=c.b*k;}g.setAttribute('color',new T.BufferAttribute(cl,3));return g;}
function ms1196Mat(k){if(!MS1196.mat[k]){let m;if(k==='gloss')m=new T.MeshPhongMaterial({vertexColors:true,shininess:70,specular:0x664433,side:T.DoubleSide});
  else if(k==='net')m=new T.MeshBasicMaterial({color:0xfbf8ee,wireframe:true,transparent:true,opacity:0.9});
  else if(k==='litter'){m=new T.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide});m.emissive=new T.Color(0x16120c);}
  else{m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.emissive=new T.Color(0x1a1612);}MS1196.mat[k]=m;}return MS1196.mat[k];}
/* 종류마다 한 번만 만들어요 */
function ms1196Geo(K){if(MS1196.geo[K.id])return MS1196.geo[K.id];const r=K.r,h=K.h||0,P=[],M=(x,y,z)=>_m1196.clone().makeTranslation(x,y,z);let net=null;
  if(K.id==='egg'||K.id==='fly'){const fly=K.id==='fly',rs=r*0.24,capY=h*0.86;
    P.push([ms1196Stem(capY+r*0.06,rs*0.92,rs*1.12,fly?0xe8e2d2:0xe0b22a,fly?0xfbf8ef:0xf6d24a,{bulb:fly?1.55:1}),null]);
    P.push([ms1196Ring(rs*0.98,capY*0.78,r*0.42,fly?0xf6f2e6:0xf2cc48),null]);
    if(!fly)P.push([ms1196Lathe([[0,0],[r*0.42,0],[r*0.52,r*0.12],[r*0.5,r*0.32],[r*0.44,r*0.42],[r*0.36,r*0.3],[r*0.3,r*0.14]],14,(c,i,j)=>{c.setHex(0xf6f1e4);c.multiplyScalar(j>=5?0.8:0.94+ms1196H(i,j)*0.1);},{disp:(i,j)=>j===4?[0,(ms1196H(i,4)-0.5)*r*0.14,0]:null}),null]);
    const cap=ms1196Cap(r,fly?0.62:0.68,fly?0xb81810:0xc2340c,fly?0xe8402a:0xf07a22,fly?0xf8f4e8:0xf4cc4a,{stri:!fly});P.push([cap,M(0,capY,0)]);
    if(fly){for(let k=0;k<9;k++){const q=k===0?0.05:0.3+((k*0.37)%0.55),a=k*2.4+0.4,y=capY+ms1196CapY(q,r,0.62)+r*0.01;P.push([ms1196Wart(Math.cos(a)*q*r,y,Math.sin(a)*q*r,r*(k===0?0.11:0.075+ms1196H(k,3)*0.04),0xfbf8ef),null]);}
      for(let k=0;k<6;k++){const a=k*1.05+0.2;P.push([ms1196Wart(Math.cos(a)*rs*1.6,r*0.1,Math.sin(a)*rs*1.6,r*0.05,0xf4f0e4),null]);}}}
  else if(K.id==='chan'){const rs=r*0.26,top=h;
    P.push([ms1196Lathe([[0,0],[rs*0.8,0],[rs*0.86,h*0.2],[rs*1.0,h*0.55],[rs*1.25,h*0.8],[rs*1.6,h*0.95],[0,h*0.95]],12,(c,i,j)=>{ms1196Mix(c,0xd8961a,0xf2c446,j/6);c.multiplyScalar(i%2?0.94:1.02);}),null]);
    const pts=[[0,top+r*0.02],[r*0.3,top+r*0.07],[r*0.6,top+r*0.16],[r*0.84,top+r*0.27],[r*0.98,top+r*0.3],[r*1.04,top+r*0.24],[r*0.94,top+r*0.15],[r*0.7,top+r*0.02],[r*0.48,top-r*0.1],[r*0.32,top-r*0.2],[r*0.24,top-r*0.26]];
    P.push([ms1196Lathe(pts,30,(c,i,j)=>{if(j>=6){c.setHex(0xf6c64e);c.multiplyScalar(i%2?0.8:1.03);return;}ms1196Mix(c,0xe09a12,0xf8c03a,j/5);c.multiplyScalar(0.95+ms1196H(i,j)*0.08);},
      {disp:(i,j,x,y,z)=>{const q=Math.hypot(x,z)/r;if(q<0.55)return null;const a=Math.atan2(z,x);return [0,(Math.sin(a*5+0.6)*0.6+Math.sin(a*9)*0.3)*r*0.07*(q-0.5)*2,0];}}),null]);}
  else if(K.id==='puff'){const pts=[[0,0],[r*0.42,0],[r*0.56,r*0.18],[r*0.72,r*0.48],[r*0.92,r*0.8],[r*0.99,r*1.08],[r*0.9,r*1.36],[r*0.62,r*1.56],[r*0.24,r*1.66],[r*0.08,r*1.62],[0,r*1.6]];
    P.push([ms1196Lathe(pts,20,(c,i,j)=>{if(j>=8){c.setHex(0x8a6a44);return;}ms1196Mix(c,0xc8b48a,0xf4ecd8,j/7);if(j>=2&&ms1196H(i,j)>0.72)c.multiplyScalar(0.82);},
      {disp:(i,j,x,y,z)=>{if(j<2||j>=8)return null;const k=(ms1196H(i,j*3.1)-0.5)*r*0.09,q=Math.hypot(x,z)||1;return [x/q*k,0,z/q*k];}}),null]);}
  else if(K.id==='reishi'){const band=(c,i,j,x,y,z)=>{const q=Math.hypot(x,z)/r;if(y<0){c.setHex(0xd8c49a);return;}
      if(q>0.86){ms1196Mix(c,0xe8a83a,0xf4d27a,(q-0.86)/0.14);return;}ms1196Mix(c,0x4a140a,0x9a3214,q/0.86);c.multiplyScalar(Math.sin(q*34)>0.55?0.78:1);};
    for(const [y,s] of [[0.2,1],[0.42,0.72]]){const rr=r*s,pts=[[0.01*rr,0.1*rr],[0.3*rr,0.13*rr],[0.6*rr,0.11*rr],[0.85*rr,0.07*rr],[1.0*rr,0.02*rr],[0.98*rr,-0.03*rr],[0.6*rr,-0.05*rr],[0.01*rr,-0.04*rr]];
      const g=ms1196Lathe(pts,16,(c,i,j,x,yy,z)=>band(c,i,j,x,yy,z),{phi:Math.PI,disp:(i,j,x,yy,z)=>{const q=Math.hypot(x,z)/rr;if(q<0.6)return null;const a=Math.atan2(x,z);return [0,Math.sin(a*6)*rr*0.04*q,0];}});
      P.push([g,M(0,y,0)]);}}
  else if(K.id==='veil'){const rs=r*0.36,capY=h;
    P.push([ms1196Lathe([[0,0],[rs*1.25,0],[rs*1.2,h*0.1],[rs*1.05,h*0.4],[rs*0.95,h*0.8],[rs*0.9,h],[0,h]],12,(c,i,j)=>{c.setHex(0xfaf4e4);c.multiplyScalar((i%2?0.9:1.02)*(0.94+ms1196H(i,j)*0.08));}),null]);
    const pts=[[0,capY+r*1.3],[r*0.22,capY+r*1.28],[r*0.5,capY+r*1.12],[r*0.76,capY+r*0.82],[r*0.95,capY+r*0.42],[r*1.0,capY+r*0.08],[r*0.88,capY],[rs,capY+r*0.02]];
    P.push([ms1196Lathe(pts,16,(c,i,j)=>{if(j===0){c.setHex(0xf4eee0);return;}c.setHex(0x524a20);c.multiplyScalar(ms1196H(i,j)>0.5?0.62:1.08);}),null]);
    net=ms1196Lathe([[rs*1.05,capY-r*0.02],[r*1.15,capY-h*0.16],[r*1.8,capY-h*0.38],[r*2.4,capY-h*0.6],[r*2.7,capY-h*0.74]],14,c=>c.setHex(0xffffff));}
  else return null;
  const g=ms1196Merge(P);MS1196.geo[K.id]={g,net};return MS1196.geo[K.id];}
/* 낙엽·흙 자리(한 군데에 한 장) */
function ms1196Litter(rad){let gc=0x6a8a3a;try{if(REG&&REG.pal&&REG.pal.grass!=null)gc=REG.pal.grass;}catch(e){}const LK='litter'+gc;if(!MS1196.geo[LK]){const n=16,pos=[],col=[],c=new T.Color();const rr=[];for(let i=0;i<n;i++)rr.push(0.62+ms1196H(i,7)*0.5);
    for(let i=0;i<n;i++){const a0=i/n*6.283,a1=(i+1)/n*6.283,r0=rr[i],r1=rr[(i+1)%n];pos.push(0,0,0,Math.cos(a1)*r1,0,Math.sin(a1)*r1,Math.cos(a0)*r0,0,Math.sin(a0)*r0);
      for(let k=0;k<3;k++){if(k)c.setHex(gc).multiplyScalar(0.92);else c.setHex(0x5e4a2c);col.push(c.r,c.g,c.b);}}
    for(let k=0;k<9;k++){const a=k*0.7+ms1196H(k,1)*0.5,d=0.25+ms1196H(k,2)*0.55,x=Math.cos(a)*d,z=Math.sin(a)*d,s=0.09+ms1196H(k,4)*0.06,b=ms1196H(k,5)*3.14,cb=Math.cos(b)*s,sb=Math.sin(b)*s;
      pos.push(x+cb,0.004,z+sb,x-sb*0.5,0.004,z+cb*0.5,x+sb*0.5,0.004,z-cb*0.5, x-cb,0.004,z-sb,x+sb*0.5,0.004,z-cb*0.5,x-sb*0.5,0.004,z+cb*0.5);
      const lc=[0xc08a3a,0xd8a848,0xa8682a,0xa8a048][k%4];for(let q=0;q<6;q++){c.setHex(lc);c.multiplyScalar(0.9+ms1196H(k,q)*0.15);col.push(c.r,c.g,c.b);}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    const nn=new Float32Array(pos.length);for(let i=1;i<nn.length;i+=3)nn[i]=1;g.setAttribute('normal',new T.BufferAttribute(nn,3));MS1196.geo[LK]=g;}
  const m=new T.Mesh(MS1196.geo[LK],ms1196Mat('litter'));m.scale.set(rad,1,rad);m.position.y=0.02;m.rotation.y=Math.random()*6.283;m.userData.litter1196=1;return m;}
try{
  const _one=msOne1112,_shelf=msShelf1112,_make=msMake1112,_scr=msScr1112;
  msOne1112=function(K,sc){if(MS1196.on){try{const G=ms1196Geo(K);if(G){const g=new T.Group(),m=new T.Mesh(G.g,ms1196Mat('base'));g.add(m);
        if(G.net){const n=new T.Mesh(G.net,ms1196Mat('net'));g.add(n);}g.scale.setScalar(sc*MS1196.X);g.rotation.y=Math.random()*6.283;g.rotation.z=R(-0.1,0.1);g.userData.m1196=K.id;MS1196.made[K.id]=(MS1196.made[K.id]||0)+1;return g;}}catch(e){ms1196Err(e);}MS1196.fb++;}
    return _one.apply(this,arguments);};
  msShelf1112=function(K,sc){if(MS1196.on){try{const G=ms1196Geo(K);if(G){const g=new T.Group();g.add(new T.Mesh(G.g,ms1196Mat('gloss')));g.scale.setScalar(sc*MS1196.X);g.userData.m1196=K.id;MS1196.made[K.id]=(MS1196.made[K.id]||0)+1;return g;}}catch(e){ms1196Err(e);}MS1196.fb++;}
    return _shelf.apply(this,arguments);};
  msMake1112=function(K,x,z,t,o){const s=_make.apply(this,arguments);try{if(s&&MS1196.on&&!K.tree)s.grp.add(ms1196Litter(K.id==='veil'?0.36:0.48));}catch(e){ms1196Err(e);}return s;};
  msScr1112=function(s){if(!MS1196.on)return _scr.apply(this,arguments);try{const hh=s.k.id==='puff'?1.85*s.k.r:s.k.id==='veil'?s.k.h+1.35*s.k.r:s.k.tree?0.5:(s.k.h||0.3)+s.k.r*0.7;
      _msV1112.set(s.x,s.y+Math.max(0.75*MS_SC1112*0.62,hh*MS_SC1112*1.12*MS1196.X+0.06),s.z).project(camera);if(_msV1112.z>1||_msV1112.z<-1)return null;
      const x=(_msV1112.x+1)/2*innerWidth,y=(1-_msV1112.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}catch(e){ms1196Err(e);return _scr.apply(this,arguments);}};
}catch(e){ms1196Err(e);}
/* 점검: 6종 모양이 만들어지는지, 한 그루 메시 수, 삼각형 수, 예전으로 돌아간 수 */
function msAudit1196(){const o={err:MS1196.err,on:MS1196.on,X:MS1196.X,fb:MS1196.fb,kinds:{},live:{n:0,old:0,litter:0}};
  try{for(const K of MSK1112){const G=ms1196Geo(K);o.kinds[K.id]=G?{tri:Math.round(G.g.attributes.position.count/3),net:!!G.net,col:!!G.g.attributes.color}:null;}
    for(const s of MS1112.list){o.live.n++;let nw=0,od=0;s.grp.traverse(m=>{if(m.userData&&m.userData.m1196)nw++;if(m.userData&&m.userData.litter1196)o.live.litter++;});if(!nw)o.live.old++;}}catch(e){o.err=o.err||String(e&&e.message||e);}
  return o;}
if(window.__dbg)Object.assign(window.__dbg,{MS1196,msAudit1196});
