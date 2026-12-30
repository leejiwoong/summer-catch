/* ================= v1.176 미니게임 3D·UI (M2~, next에 쌓는 중, 릴리즈 전) =================
   v1.175.0 뒤에 next에 쌓는 미니게임 변경이에요(DESIGN 31장 M2~). 기존 함수를 감싸고, 실패하면 원래 모습으로 돌아가요.
   tools/v11753.js(v1.175.0으로 나감)는 고치지 않아요.

   1) 꿀벌 8자 춤 벌통·꿀벌(M2): 벌통이 흰 상자 두 개 + 납작한 판 뚜껑, 벌은 공 + 검은 상자 줄 + 네모 날개였어요.
      → 벌통: 받침 다리(가로대·발밑 돌), 아래 상자(꿀색 나무)·위 상자(밝은 나무) + 판자 줄·손잡이 홈, 상자 사이 이음 줄,
        앞 착륙판과 검은 출입구, 벌집 모양 육각 표지, 빨간 박공지붕(지붕 줄·용마루·환기 구멍), 둘레 풀 덤불과 꽃잎 꽃.
        꼭짓점 색 한 덩어리(메시 1개, 지역 풀색으로 풀 색).
      → 꿀벌: 둥근 머리·겹눈·더듬이, 털빛 가슴, 줄무늬 배(검정·노랑 띠), 다리 6개, 절반은 뒷다리에 꽃가루 바구니(주황 공),
        반투명 타원 앞날개·뒷날개. 꼭짓점 색 한 덩어리 + 날개.
      벌통 자리·크기·출입구 높이·벌이 나는 길·놀이 규칙·저장은 그대로. 못 만들면 예전 모양. __dbg.bwAudit1200() */
const BW1200={err:null,on:true,fb:0,geo:{},mat:{},n:{hive:0,bee:0}};
function bw1200Err(e){BW1200.fb++;if(!BW1200.err){BW1200.err=String(e&&e.stack||e).slice(0,300);console.warn('bw1200',e);}}
function bw1200H(a,b){const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);}
const _m1200=new T.Matrix4(),_q1200=new T.Quaternion(),_e1200=new T.Euler(),_v1200=new T.Vector3(),_s1200=new T.Vector3(),_c1200=new T.Color();
function bw1200M(x,y,z,rx,ry,rz){_e1200.set(rx||0,ry||0,rz||0);_q1200.setFromEuler(_e1200);_v1200.set(x,y,z);_s1200.set(1,1,1);return new T.Matrix4().compose(_v1200,_q1200,_s1200);}
/* 기하 하나에 색 칠하기: fc(c,x,y,z,i) (변환 전 좌표) */
function bw1200Col(g,fc){const q=g.index?g.toNonIndexed():g;if(q!==g)g.dispose();const p=q.attributes.position,cl=new Float32Array(p.count*3),c=new T.Color();
  for(let v=0;v<p.count;v++){fc(c,p.getX(v),p.getY(v),p.getZ(v),v);cl[v*3]=c.r;cl[v*3+1]=c.g;cl[v*3+2]=c.b;}q.setAttribute('color',new T.BufferAttribute(cl,3));return q;}
function bw1200Flat(hex,jit,seed){return (c,x,y,z,v)=>{c.setHex(hex);if(jit)c.multiplyScalar(1-jit+bw1200H(Math.floor(v/6)+seed,seed*3.1)*jit*2);};}
function bw1200Merge(parts){let n=0;const P=[];for(const [g,m] of parts){const q=g.index?g.toNonIndexed():g.clone();if(m)q.applyMatrix4(m);if(!q.attributes.normal)q.computeVertexNormals();P.push(q);n+=q.attributes.position.count;}
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  for(const q of P){const c=q.attributes.position.count;pos.set(q.attributes.position.array,o*3);nor.set(q.attributes.normal.array,o*3);
    if(q.attributes.color)col.set(q.attributes.color.array,o*3);else col.fill(1,o*3,(o+c)*3);o+=c;q.dispose();}
  for(const [g] of parts)g.dispose();
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.computeBoundingSphere();return g;}
function bw1200Mat(k){if(!BW1200.mat[k]){let m;
  if(k==='wing')m=new T.MeshBasicMaterial({color:0xeef6ff,transparent:true,opacity:0.45,depthWrite:false,side:T.DoubleSide});
  else{m=new T.MeshLambertMaterial({vertexColors:true});m.emissive=new T.Color(k==='bee'?0x1a140a:0x140f0a);}BW1200.mat[k]=m;}return BW1200.mat[k];}
/* 상자 하나(색 + 면마다 살짝 다른 밝기) */
function bw1200Box(P,w,h,d,x,y,z,hex,o){o=o||{};const g=bw1200Col(new T.BoxGeometry(w,h,d),bw1200Flat(hex,o.jit==null?0.04:o.jit,o.seed||P.length+1));P.push([g,bw1200M(x,y,z,o.rx,o.ry,o.rz)]);}
/* 벌통 한 채(지역 풀색마다 한 번) */
function bw1200HiveGeo(){let gc=0x5c8f3a;try{if(REG&&REG.pal&&REG.pal.grass!=null)gc=REG.pal.grass;}catch(e){}
  const K='hive'+gc;if(BW1200.geo[K])return BW1200.geo[K];const P=[];
  /* 받침: 다리 4개·가로대·발밑 돌 */
  for(const [lx,lz] of [[-0.2,-0.15],[0.2,-0.15],[-0.2,0.15],[0.2,0.15]]){bw1200Box(P,0.05,0.35,0.05,lx,0.175,lz,0x5e4428,{rz:-lx*0.12});
    const st=bw1200Col(new T.IcosahedronGeometry(0.055,0),bw1200Flat(0x8f8b80,0.08,lx*10+lz*7));P.push([st,bw1200M(lx*1.06,0.01,lz*1.06,0,lx*3,0)]);P[P.length-1][1].multiply(new T.Matrix4().makeScale(1.3,0.5,1.1));}
  for(const lz of [-0.15,0.15])bw1200Box(P,0.44,0.035,0.03,0,0.12,lz,0x6a4d2e);
  for(const lx of [-0.2,0.2])bw1200Box(P,0.03,0.035,0.28,lx,0.2,0,0x6a4d2e);
  /* 바닥판·앞 착륙판·출입구 */
  bw1200Box(P,0.54,0.045,0.48,0,0.36,0,0x7a5a36);
  bw1200Box(P,0.42,0.02,0.13,0,0.37,0.285,0x94703f,{rx:0.18});
  bw1200Box(P,0.3,0.034,0.012,0,0.41,0.212,0x150e08,{jit:0});
  /* 상자 두 개(아래 꿀색·위 밝은 나무) + 판자 줄 + 손잡이 홈 + 이음 줄 */
  bw1200Box(P,0.5,0.25,0.42,0,0.51,0,0xd39a48,{jit:0.05});
  bw1200Box(P,0.5,0.19,0.42,0,0.74,0,0xe6c27a,{jit:0.05});
  for(const y of [0.47,0.555,0.745])bw1200Box(P,0.506,0.005,0.426,0,y,0,y<0.6?0x9a6a30:0xb08a4c,{jit:0});
  bw1200Box(P,0.512,0.014,0.432,0,0.64,0,0x6e5030,{jit:0});
  for(const [y,h] of [[0.55,0.04],[0.77,0.035]])for(const sx of [-1,1])bw1200Box(P,0.012,h,0.13,sx*0.252,y,0,0x3a2814,{jit:0});
  /* 벌집 모양 육각 표지 */
  {const g=bw1200Col(new T.CylinderGeometry(0.058,0.058,0.012,6),bw1200Flat(0xf4c838,0.03,7));P.push([g,bw1200M(0,0.74,0.214,Math.PI/2,0,0)]);
   const g2=bw1200Col(new T.CylinderGeometry(0.034,0.034,0.016,6),bw1200Flat(0xd98a16,0,8));P.push([g2,bw1200M(0,0.74,0.216,Math.PI/2,0,0)]);}
  /* 뚜껑 판 + 박공(삼각 기둥) + 빨간 지붕 두 장 + 지붕 줄 + 용마루 + 환기 구멍 */
  bw1200Box(P,0.56,0.04,0.48,0,0.855,0,0x8a6a44);
  {const g=new T.CylinderGeometry(0.312,0.312,0.44,3);g.rotateX(-Math.PI/2);g.scale(1,0.45,1);const gg=bw1200Col(g,bw1200Flat(0xf0e2c0,0.03,11));P.push([gg,bw1200M(0,0.945,0,0,0,0)]);}
  {const a=Math.atan2(0.21,0.27),L=0.41,cx=0.135+(L-0.342)/2*Math.cos(a)+0.016*Math.sin(a),cy=0.98-(L-0.342)/2*Math.sin(a)+0.016*Math.cos(a);
    for(const sx of [-1,1]){bw1200Box(P,L,0.03,0.56,sx*cx,cy,0,0xb8492f,{rz:-sx*a,jit:0.03});
      for(const f of [-0.12,0.02,0.15]){const x=sx*(cx+f*Math.cos(a)+0.003*Math.sin(a)),y=cy-f*Math.sin(a)+0.003*Math.cos(a);bw1200Box(P,0.012,0.032,0.565,x,y,0,0x8e3422,{rz:-sx*a,jit:0});}}}
  bw1200Box(P,0.07,0.035,0.58,0,1.093,0,0x7e2e1c,{jit:0});
  {const g=bw1200Col(new T.CylinderGeometry(0.026,0.026,0.012,10),bw1200Flat(0x1a120a,0,0));P.push([g,bw1200M(0,0.94,0.224,Math.PI/2,0,0)]);}
  /* 둘레 풀 덤불(가는 잎 3~5장)과 꽃잎 꽃 */
  const gA=new T.Color(gc).multiplyScalar(0.72),gB=new T.Color(gc).lerp(new T.Color(0xd8e890),0.3);
  for(let i=0;i<11;i++){const a=i*0.571+bw1200H(i,1)*0.4,r=0.36+bw1200H(i,2)*0.46,cx=Math.cos(a)*r,cz=Math.sin(a)*r;if(cz>0.2&&Math.abs(cx)<0.3)continue;
    const nb=3+Math.floor(bw1200H(i,3)*3);for(let k=0;k<nb;k++){const h=0.14+bw1200H(i,k+4)*0.2,g=new T.ConeGeometry(0.016,h,3);g.translate(0,h/2,0);
      const gg=bw1200Col(g,(c,x,y)=>{c.copy(gA).lerp(gB,Math.max(0,Math.min(1,y/h)));});const ry=k*2.1+i,tl=0.25+bw1200H(i,k+9)*0.3;
      P.push([gg,bw1200M(cx+Math.cos(ry)*0.03,-0.01,cz+Math.sin(ry)*0.03,Math.cos(ry)*tl,ry,Math.sin(ry)*tl)]);}}
  const FC=[0xf8f4ec,0xf2a8c8,0xf6d84a,0xb89ae6];
  for(let i=0;i<8;i++){const a=i*0.785+0.3+bw1200H(i,21)*0.4,r=0.42+bw1200H(i,22)*0.4,cx=Math.cos(a)*r,cz=Math.sin(a)*r,h=0.16+bw1200H(i,23)*0.12;if(cz>0.2&&Math.abs(cx)<0.3)continue;
    const st=new T.CylinderGeometry(0.005,0.006,h,3);st.translate(0,h/2,0);P.push([bw1200Col(st,bw1200Flat(0x4f8a34,0,0)),bw1200M(cx,-0.01,cz,0,0,0)]);
    const pc=FC[i%4];for(let k=0;k<5;k++){const pa=k*1.2566+i,pg=new T.IcosahedronGeometry(0.02,0);pg.scale(1,0.32,0.62);
      P.push([bw1200Col(pg,bw1200Flat(pc,0.05,i*5+k)),bw1200M(cx+Math.cos(pa)*0.019,h+0.002,cz+Math.sin(pa)*0.019,0,-pa,0)]);}
    const ce=new T.IcosahedronGeometry(0.011,0);P.push([bw1200Col(ce,bw1200Flat(pc===0xf6d84a?0xd9801a:0xf2c020,0,0)),bw1200M(cx,h+0.008,cz,0,0,0)]);}
  const g=bw1200Merge(P);BW1200.geo[K]=g;return g;}
/* 꿀벌 몸(꽃가루 있음/없음 두 가지) */
function bw1200BeeGeo(pol){const K='bee'+(pol?1:0);if(BW1200.geo[K])return BW1200.geo[K];const S=BW_SC1148,P=[];
  {const g=new T.SphereGeometry(1,12,8),gg=bw1200Col(g,(c,x,y,z)=>{const u=(z+1)/2;const blk=(u>0.3&&u<0.42)||(u>0.55&&u<0.67)||u>0.82;c.setHex(u<0.12?0xb07a28:blk?0x2a1e12:0xf2b72a);if(!blk)c.multiplyScalar(0.9+0.12*(y+1)/2);});
    gg.scale(0.0175*S,0.0165*S,0.03*S);P.push([gg,bw1200M(0,0,0.016*S)]);}
  {const g=bw1200Col(new T.SphereGeometry(0.0135*S,10,7),(c,x,y,z,v)=>{c.setHex(0x9a6a2a);c.multiplyScalar(0.85+bw1200H(v,2)*0.3);});P.push([g,bw1200M(0,0.001*S,-0.006*S)]);}
  {const g=bw1200Col(new T.SphereGeometry(1,10,7),bw1200Flat(0x241c14,0,0));g.scale(0.0105*S,0.0095*S,0.009*S);P.push([g,bw1200M(0,0,-0.024*S)]);}
  for(const sx of [-1,1]){const e=bw1200Col(new T.SphereGeometry(0.0052*S,8,5),bw1200Flat(0x0c0a08,0,0));e.scale(0.8,1.15,1);P.push([e,bw1200M(sx*0.0082*S,0.0015*S,-0.025*S)]);
    const an=new T.CylinderGeometry(0.0011*S,0.0011*S,0.018*S,3);an.translate(0,0.009*S,0);P.push([bw1200Col(an,bw1200Flat(0x1c160e,0,0)),bw1200M(sx*0.004*S,0.006*S,-0.03*S,-1.05,0,sx*-0.35)]);
    for(const [lz,sp] of [[-0.012,0.5],[-0.006,0.7],[0.001,0.95]]){const lg=new T.CylinderGeometry(0.0011*S,0.0007*S,0.017*S,3);lg.translate(0,-0.0085*S,0);
      P.push([bw1200Col(lg,bw1200Flat(0x2a2014,0,0)),bw1200M(sx*0.008*S,-0.007*S,lz*S,(lz+0.004)*20,0,sx*sp)]);}
    if(pol){const pb=bw1200Col(new T.SphereGeometry(0.0046*S,8,5),bw1200Flat(0xf0961c,0,0));P.push([pb,bw1200M(sx*0.0185*S,-0.019*S,0.004*S)]);}}
  const g=bw1200Merge(P);BW1200.geo[K]=g;return g;}
function bw1200WingGeo(){if(!BW1200.geo.wing){const g=new T.CircleGeometry(0.5,14);g.rotateX(-Math.PI/2);g.translate(0.5,0,0);BW1200.geo.wing=g;}return BW1200.geo.wing;}
function bw1200Bee(){const S=BW_SC1148,g=new T.Group(),pol=Math.random()<0.5;
  const body=new T.Mesh(bw1200BeeGeo(pol),bw1200Mat('bee'));g.add(body);g.userData.bee1200=1;g.scale.setScalar(1.1);
  const wg=bw1200WingGeo(),wm=bw1200Mat('wing'),wings=[];
  for(const side of [1,-1]){const pv=new T.Group();pv.position.set(side*0.008*S,0.013*S,-0.004*S);pv.rotation.y=side>0?-0.35:Math.PI+0.35;
    const m=new T.Mesh(wg,wm);m.scale.set(0.034*S,1,0.0145*S);pv.add(m);const m2=new T.Mesh(wg,wm);m2.scale.set(0.022*S,1,0.0105*S);m2.position.set(0.001*S,-0.0005*S,0.008*S);m2.rotation.y=-0.25;pv.add(m2);
    pv.userData.side=side;g.add(pv);wings.push(pv);}
  BW1200.n.bee++;return {g,wings};}
/* 벌통 바꾸기: 원래 상자·풀 메시 6개를 빼고 새 한 덩어리를 넣어요(자리·크기·회전은 그룹 그대로) */
function bw1200Hive(s){const grp=s.grp,own=grp.userData.own||[],old=grp.children.filter(m=>m.isMesh&&own.includes(m.geometry));if(old.length!==own.length||!old.length)throw new Error('hive meshes '+old.length+'/'+own.length);
  const m=new T.Mesh(bw1200HiveGeo(),bw1200Mat('hive'));m.userData.hive1200=1;grp.add(m);
  for(const o of old){grp.remove(o);o.geometry.dispose();}grp.userData.own=[];grp.userData.hive1200=m;BW1200.n.hive++;}
{const _bee1200=bwBee1148;bwBee1148=function(){if(!BW1200.on)return _bee1200.apply(this,arguments);try{return bw1200Bee();}catch(e){bw1200Err(e);return _bee1200.apply(this,arguments);}};
 const _sp1200=bwSpawn1148;bwSpawn1148=function(o){const s=_sp1200.apply(this,arguments);if(s&&BW1200.on&&!(s.grp&&s.grp.userData.hive1200)){try{bw1200Hive(s);}catch(e){bw1200Err(e);}}return s;};}
function bwAudit1200(){const o={err:BW1200.err,on:BW1200.on,fb:BW1200.fb,hiveTri:0,beeTri:0,live:{n:0,hive:0,old:0,bees:0,newBees:0,pol:0}};
  try{const tri=g=>Math.round((g.index?g.index.count:g.attributes.position.count)/3);const hg=Object.keys(BW1200.geo).find(k=>/^hive/.test(k));if(hg)o.hiveTri=tri(BW1200.geo[hg]);if(BW1200.geo.bee1)o.beeTri=tri(BW1200.geo.bee1);
    for(const s of BW1148.list){o.live.n++;if(s.grp.userData.hive1200)o.live.hive++;o.live.old+=(s.grp.userData.own||[]).length;
      for(const b of s.bees){o.live.bees++;if(b.g.userData.bee1200)o.live.newBees++;if(b.g.children[0]&&b.g.children[0].geometry===BW1200.geo.bee1)o.live.pol++;}}}catch(e){o.err=o.err||String(e);}return o;}
BW1200.set=v=>{BW1200.on=!!v;return BW1200.on;};
if(window.__dbg){try{Object.defineProperties(window.__dbg,{bwSpawn1148:{value:bwSpawn1148,configurable:true},bwAudit1200:{value:bwAudit1200,configurable:true},BW1200:{get:()=>BW1200,configurable:true}});}catch(e){bw1200Err(e);}}
