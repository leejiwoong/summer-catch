/* ================= v1.177 미니게임 3D·UI (M3~, next에 쌓는 중, 릴리즈 전) =================
   v1.176.0 뒤에 next에 쌓는 미니게임 변경이에요(DESIGN 31장 M3~). 기존 함수를 감싸고, 실패하면 원래 모습으로 돌아가요.
   tools/v11763.js(v1.176.0으로 나감)는 고치지 않아요.

   1) 나뭇가지 털기 들판 물체(M3): 잎은 초록 공 9개, 우산은 흰 원뿔 한 장 + 막대였어요.
      → 잎: 짙은 잎 덩이 6개(울퉁불퉁) + 접힌 잎 72장(가운데 잎맥이 살짝 솟음, 잎마다 초록이 조금씩 다르고 끝이 밝음).
        한 덩어리(꼭짓점 색, 메시 1개)라 잎 바스락 흔들림(s.lf)은 그대로예요.
      → 우산: 뒤집어 놓은 얕은 우산. 살 8개 사이 천 8폭(흰색·크림색 번갈아), 폭 사이 가장자리가 살짝 오목,
        안쪽은 가운데로 갈수록 그늘, 살 줄·살 끝 꼭지, 가운데 꼭지, 테두리에 걸친 우산대와 J자 나무 손잡이.
      자리·크기·놀이 규칙·저장은 그대로. 못 만들면 예전 모양. __dbg.btAudit1204(), BT1204.set(false)면 예전 모양 */
const BT1204={err:null,on:true,fb:0,geo:{},mat:{},n:{crown:0,umb:0}};
function bt1204Err(e){BT1204.fb++;if(!BT1204.err){BT1204.err=String(e&&e.stack||e).slice(0,300);console.warn('bt1204',e);}}
function bt1204Rnd(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
function bt1204Mat(k){if(!BT1204.mat[k]){const m=new T.MeshLambertMaterial({vertexColors:true});m.emissive=new T.Color(k==='leaf'?0x0c1608:0x16161a);BT1204.mat[k]=m;}return BT1204.mat[k];}
/* 삼각형 모으기: 점·법선·색을 직접 넣어요 */
function bt1204Buf(){const P=[],N=[],C=[];return {P,N,C,
  tri(a,b,c,na,nb,nc,ca,cb,cc){P.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);N.push(na.x,na.y,na.z,nb.x,nb.y,nb.z,nc.x,nc.y,nc.z);C.push(ca.r,ca.g,ca.b,cb.r,cb.g,cb.b,cc.r,cc.g,cc.b);},
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeBoundingSphere();return g;}};}
const _v1204=()=>new T.Vector3();
/* ---------- 잎 덩어리(그룹 좌표, s.lf 안에서 y -0.8로 놓아요: 예전 공 자리와 같은 높이 0.85~1.35) ---------- */
function bt1204Crown(seed){const r=bt1204Rnd(seed||1),B=bt1204Buf(),V=(x,y,z)=>new T.Vector3(x,y,z),col=h=>new T.Color(h);
  const cl=[{c:V(0,1.16,0),r:0.27}];for(let i=0;i<5;i++){const a=i*1.26+r()*0.5,d=0.3+r()*0.07;cl.push({c:V(Math.cos(a)*d,0.96+r()*0.14,Math.sin(a)*d),r:0.19+r()*0.04});}
  const mid=V(0,1.05,0);
  /* 1) 짙은 잎 덩이: 울퉁불퉁한 공(같은 방향이면 같은 높낮이라 틈이 안 생겨요) */
  const ico=new T.IcosahedronGeometry(1,1),ip=ico.attributes.position;
  cl.forEach((q,ci)=>{const bump=d=>1+0.16*Math.sin(d.x*7.1+ci*1.3)*Math.sin(d.y*6.3+ci)*Math.sin(d.z*5.7+ci*2.1);
    for(let v=0;v<ip.count;v+=3){const pts=[],ns=[],cs=[];
      for(let k=0;k<3;k++){const d=V(ip.getX(v+k),ip.getY(v+k),ip.getZ(v+k)).normalize(),p=d.clone().multiplyScalar(q.r*bump(d)).add(q.c);pts.push(p);
        ns.push(p.clone().sub(mid).normalize().lerp(d,0.5).normalize());
        const c=col(0x35652a).lerp(col(0x56993d),Math.max(0,Math.min(1,(p.y-0.8)/0.6)));c.multiplyScalar(0.93+0.14*Math.abs(Math.sin(p.x*23.1+p.z*17.3+p.y*11.7)));cs.push(c);}
      B.tri(pts[0],pts[1],pts[2],ns[0],ns[1],ns[2],cs[0],cs[1],cs[2]);}});
  ico.dispose();
  /* 2) 접힌 잎 48장: 잎자루 쪽은 덩이 겉에 묻고, 잎끝은 바깥·위로 */
  const up=V(0,1,0),greens=[0x3f7d2f,0x4f8f3a,0x5e9f44,0x6aac4c,0x77b552];
  for(let i=0;i<72;i++){const q=cl[i%cl.length];
    let d=V(r()*2-1,r()*1.6-0.45,r()*2-1);if(d.lengthSq()<1e-3)d.set(0,1,0);d.normalize();
    const base=q.c.clone().add(d.clone().multiplyScalar(q.r*(0.74+r()*0.2)));
    const dir=d.clone().add(V(r()-0.5,r()-0.5,r()-0.5).multiplyScalar(1.1)).add(V(0,-0.3,0)).normalize();
    let S=new T.Vector3().crossVectors(dir,up);if(S.lengthSq()<1e-3)S.set(1,0,0);S.normalize().applyAxisAngle(dir,(r()-0.5)*1.4);
    const Nn=new T.Vector3().crossVectors(S,dir).normalize();
    const L=0.15+r()*0.07,w=L*(0.4+r()*0.08),h=w*0.34;
    const tip=base.clone().addScaledVector(dir,L),m=base.clone().addScaledVector(dir,L*0.42),l=m.clone().addScaledVector(S,w),rr=m.clone().addScaledVector(S,-w),rg=m.clone().addScaledVector(Nn,h);
    const out=base.clone().sub(mid).normalize(),nf=Nn.clone().multiplyScalar(0.55).add(out).normalize(),nb=Nn.clone().multiplyScalar(-0.35).add(out).normalize();
    const g0=col(greens[Math.floor(r()*greens.length)]).multiplyScalar(0.9+r()*0.16),gb=g0.clone().multiplyScalar(0.72),gt=g0.clone().lerp(col(0xb4d86a),0.28),gk=gt.clone().multiplyScalar(0.8),gr=g0.clone().lerp(col(0x9ccc6a),0.2);
    /* 앞면 */
    B.tri(base,l,rg,nf,nf,nf,gb,g0,gr);B.tri(rg,l,tip,nf,nf,nf,gr,g0,gt);B.tri(base,rg,rr,nf,nf,nf,gb,gr,g0);B.tri(rg,tip,rr,nf,nf,nf,gr,gt,g0);
    /* 뒷면(조금 어둡고 회녹색) */
    const bk=c=>c.clone().lerp(col(0x7f9a6a),0.3).multiplyScalar(0.78);
    B.tri(base,rg,l,nb,nb,nb,bk(gb),bk(gr),bk(g0));B.tri(rg,tip,l,nb,nb,nb,bk(gr),bk(gk),bk(g0));B.tri(base,rr,rg,nb,nb,nb,bk(gb),bk(g0),bk(gr));B.tri(rg,rr,tip,nb,nb,nb,bk(gr),bk(g0),bk(gk));}
  BT1204.n.crown++;return B.geo();}
/* ---------- 뒤집어 놓은 얕은 우산(가운데 꼭지 = 0,0,0, 테두리 높이 0.19, 반지름 0.48) ---------- */
function bt1204UmbGeo(){if(BT1204.geo.umb)return BT1204.geo.umb;
  const B=bt1204Buf(),V=(x,y,z)=>new T.Vector3(x,y,z),col=h=>new T.Color(h),RR=0.48,HH=0.19,K=8,J=3,TS=[0.05,0.3,0.55,0.8,1];
  const yA=t=>HH*Math.pow(t,1.4),dy=t=>HH*1.4*Math.pow(Math.max(t,0.02),0.4)/RR;
  const pt=(a,t,u)=>{const rad=t*RR*(1-0.07*u*t*t),y=yA(t)-0.02*u*t*t*t;return V(Math.cos(a)*rad,y,Math.sin(a)*rad);};
  const nIn=(a,t)=>V(-Math.cos(a)*dy(t),1,-Math.sin(a)*dy(t)).normalize();
  for(let p=0;p<K;p++){const a0=p*Math.PI*2/K,a1=a0+Math.PI*2/K,base=col(p%2?0xece6d6:0xf7f4ec);
    for(let j=0;j<J;j++)for(let ti=0;ti<TS.length-1;ti++){
      const aa=[a0+(a1-a0)*j/J,a0+(a1-a0)*(j+1)/J],uu=[Math.sin(Math.PI*j/J),Math.sin(Math.PI*(j+1)/J)],t0=TS[ti],t1=TS[ti+1];
      const q00=pt(aa[0],t0,uu[0]),q10=pt(aa[1],t0,uu[1]),q01=pt(aa[0],t1,uu[0]),q11=pt(aa[1],t1,uu[1]);
      const n00=nIn(aa[0],t0),n10=nIn(aa[1],t0),n01=nIn(aa[0],t1),n11=nIn(aa[1],t1);
      const sh=t=>base.clone().multiplyScalar(0.74+0.26*Math.min(1,t*1.25));
      const c00=sh(t0),c10=sh(t0),c01=sh(t1),c11=sh(t1);
      /* 안쪽(위로 보이는 면) */
      B.tri(q00,q10,q01,n00,n10,n01,c00,c10,c01);B.tri(q10,q11,q01,n10,n11,n01,c10,c11,c01);
      /* 바깥(아래) 면 */
      const m=n=>n.clone().negate(),cb=col(0xcfcabd);
      B.tri(q00,q01,q10,m(n00),m(n01),m(n10),cb,cb,cb);B.tri(q10,q01,q11,m(n10),m(n01),m(n11),cb,cb,cb);}}
  /* 살 줄(안쪽 면 위로 살짝 띄운 가는 띠) + 살 끝 꼭지 */
  const rib=col(0x585a64),tipC=col(0x34363e);
  for(let p=0;p<K;p++){const a=p*Math.PI*2/K,side=V(-Math.sin(a),0,Math.cos(a)).multiplyScalar(0.0055);
    for(let ti=0;ti<TS.length-1;ti++){const t0=TS[ti],t1=TS[ti+1],o0=nIn(a,t0).multiplyScalar(0.004),o1=nIn(a,t1).multiplyScalar(0.004);
      const A=pt(a,t0,0).add(o0),Bq=pt(a,t1,0).add(o1),n0=nIn(a,t0),n1=nIn(a,t1);
      const a1=A.clone().add(side),a2=A.clone().sub(side),b1=Bq.clone().add(side),b2=Bq.clone().sub(side);
      B.tri(a1,b1,a2,n0,n1,n0,rib,rib,rib);B.tri(a2,b1,b2,n0,n1,n1,rib,rib,rib);}
    const E=pt(a,1,0),out=V(Math.cos(a),0,Math.sin(a)),e1=E.clone().addScaledVector(out,0.02),s2=side.clone().multiplyScalar(1.8),up=V(0,0.012,0);
    B.tri(E.clone().add(s2).add(up),e1,E.clone().sub(s2).add(up),V(0,1,0),out,V(0,1,0),tipC,tipC,tipC);
    B.tri(E.clone().sub(s2).sub(up),e1,E.clone().add(s2).sub(up),V(0,-1,0),out,V(0,-1,0),tipC,tipC,tipC);
    B.tri(E.clone().add(s2).sub(up),e1,E.clone().add(s2).add(up),side.clone().normalize(),out,side.clone().normalize(),tipC,tipC,tipC);
    B.tri(E.clone().sub(s2).add(up),e1,E.clone().sub(s2).sub(up),side.clone().normalize().negate(),out,side.clone().normalize().negate(),tipC,tipC,tipC);}
  /* 대롱(가는 관): 점 a→b, 반지름 rd, 색 c */
  const tube=(a,b,rd,c,seg)=>{seg=seg||6;const ax=b.clone().sub(a).normalize();let u=new T.Vector3().crossVectors(ax,V(0,1,0));if(u.lengthSq()<1e-4)u.set(1,0,0);u.normalize();const w=new T.Vector3().crossVectors(ax,u).normalize();
    for(let k=0;k<seg;k++){const t0=k/seg*Math.PI*2,t1=(k+1)/seg*Math.PI*2,d0=u.clone().multiplyScalar(Math.cos(t0)).addScaledVector(w,Math.sin(t0)),d1=u.clone().multiplyScalar(Math.cos(t1)).addScaledVector(w,Math.sin(t1));
      const p0=a.clone().addScaledVector(d0,rd),p1=a.clone().addScaledVector(d1,rd),p2=b.clone().addScaledVector(d0,rd),p3=b.clone().addScaledVector(d1,rd);
      B.tri(p0,p1,p2,d0,d1,d0,c,c,c);B.tri(p1,p3,p2,d1,d1,d0,c,c,c);}};
  /* 가운데 꼭지 */
  tube(V(0,0.004,0),V(0,0.03,0),0.014,tipC,6);
  /* 우산대: 가운데에서 테두리에 걸쳐 밖으로, 끝은 J자 나무 손잡이 */
  const az=0.9,dirH=V(Math.cos(az),0,Math.sin(az)),A=V(0,0.03,0),E=dirH.clone().multiplyScalar(0.66).add(V(0,0.255,0));
  tube(A,E,0.0075,col(0x8d9098),6);
  const wood=col(0x7a4a26),hk=[];const sideH=new T.Vector3().crossVectors(dirH,V(0,1,0)).normalize();
  for(let i=0;i<=6;i++){const th=i/6*Math.PI*1.05;hk.push(E.clone().addScaledVector(dirH,Math.sin(th)*0.05).add(V(0,-(1-Math.cos(th))*0.05,0)).addScaledVector(sideH,0));}
  tube(E.clone().addScaledVector(E.clone().sub(A).normalize(),-0.06),E,0.0125,wood,6);
  for(let i=0;i<hk.length-1;i++)tube(hk[i],hk[i+1],0.0125,wood,6);
  BT1204.n.umb++;BT1204.geo.umb=B.geo();return BT1204.geo.umb;}
/* ---------- 바꾸기: 예전 잎 공 2개·원뿔 우산·막대를 빼고 새 한 덩어리를 넣어요(자리·흔들림 그룹은 그대로) ---------- */
function bt1204Apply(s){const grp=s.grp,own=grp.userData.own||[];if(!s.lf||own.length!==5)throw new Error('bt own '+own.length);
  const leafOld=s.lf.children.filter(m=>m.isMesh&&(m.geometry===own[1]||m.geometry===own[2])),umbOld=grp.children.filter(m=>m.isMesh&&(m.geometry===own[3]||m.geometry===own[4]));
  if(leafOld.length!==2||umbOld.length!==2)throw new Error('bt meshes '+leafOld.length+'/'+umbOld.length);
  const cg=bt1204Crown(s.seed||s.id||1),cm=new T.Mesh(cg,bt1204Mat('leaf'));cm.position.y=-0.8;cm.userData.crown1204=1;
  const um=new T.Mesh(bt1204UmbGeo(),bt1204Mat('umb'));um.position.set(0.12,0.07,0.18);um.userData.umb1204=1;
  s.lf.add(cm);grp.add(um);
  for(const o of leafOld)s.lf.remove(o);for(const o of umbOld)grp.remove(o);
  for(const g of [own[1],own[2],own[3],own[4]])g.dispose();
  grp.userData.own=[own[0],cg];grp.userData.bt1204={crown:cm,umb:um};}
{const _sp1204=btSpawn1168;btSpawn1168=function(o){const s=_sp1204.apply(this,arguments);if(s&&BT1204.on&&s.grp&&!s.grp.userData.bt1204){try{bt1204Apply(s);}catch(e){bt1204Err(e);}}return s;};}
function btAudit1204(){const o={err:BT1204.err,on:BT1204.on,fb:BT1204.fb,n:Object.assign({},BT1204.n),crownTri:0,umbTri:0,live:{n:0,neu:0,old:0,meshes:0}};
  try{const tri=g=>Math.round((g.index?g.index.count:g.attributes.position.count)/3);if(BT1204.geo.umb)o.umbTri=tri(BT1204.geo.umb);
    for(const s of BT1168.list){o.live.n++;const u=s.grp.userData.bt1204;if(u){o.live.neu++;o.crownTri=tri(u.crown.geometry);}
      let m=0;s.grp.traverse(q=>{if(q.isMesh)m++;});o.live.meshes=m;
      o.live.old+=s.grp.children.filter(q=>q.isMesh&&q.material&&q.material.side===T.DoubleSide).length;}}catch(e){o.err=o.err||String(e);}return o;}
BT1204.set=v=>{BT1204.on=!!v;return BT1204.on;};
if(window.__dbg){try{Object.defineProperties(window.__dbg,{btSpawn1168:{value:btSpawn1168,configurable:true},btAudit1204:{value:btAudit1204,configurable:true},BT1204:{get:()=>BT1204,configurable:true}});}catch(e){bt1204Err(e);}}

/* 2) 새총 조준(M4): 조준하는 동안 손에 든 새총이 화면에 안 보였어요(작은 막대 모양이 화면 아래 끝 밖이고, 장착 칸이 비어 기본 새총을 쓰면 아예 숨김).
      → 조준하면 화면 아래 가운데에 Y자 나무 새총(껍질 결·가죽 끈 감은 손잡이·갈래 끝 자른 면·고무줄 매듭)이 보이고,
        두 갈래 끝에서 가죽 주머니(돌멩이 하나)까지 고무줄 두 가닥이 이어져요. 조준을 시작하면 0.5초 동안 주머니를 당겨 고무줄이 늘어나고 가늘어져요.
        쏘면 고무줄이 툭 튀어 앞으로 갔다 돌아오고(0.35초), 그다음은 예전처럼 그물로 돌아와요.
      화면 크기마다 같은 픽셀 크기(확대되는 동안에도 안 흔들림), 조준 고리·'발사를 눌러요' 글보다 아래. 조준·발사 규칙·저장은 그대로. 못 만들면 예전 모양.
      __dbg.slAudit1208(), SL1208.set(false)면 예전 모양 */
const SL1208={err:null,on:true,fb:0,n:{build:0,rel:0,aimF:0},geo:null,mat:{},st:{aim:false,f0:0,t0:0,rel:-1,pull:0},last:null};
function sl1208Err(e){SL1208.fb++;if(!SL1208.err){SL1208.err=String(e&&e.stack||e).slice(0,300);console.warn('sl1208',e);}}
const SL1208_TIP=[new T.Vector3(-0.05,0.004,0),new T.Vector3(0.05,0.004,0)],SL1208_REST=new T.Vector3(0,-0.012,0.03);
/* 관·공을 꼭짓점 색 한 덩어리로 모아요 */
function sl1208Geo(){if(SL1208.geo)return SL1208.geo;const P=[],N=[],C=[],col=new T.Color(),V=(x,y,z)=>new T.Vector3(x,y,z);
  const add=(g,cf)=>{const q=g.index?g.toNonIndexed():g,p=q.attributes.position,n=q.attributes.normal,uv=q.attributes.uv;
    for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));cf(col,uv?uv.getX(i):0,uv?uv.getY(i):0,p.getX(i),p.getY(i),p.getZ(i));C.push(col.r,col.g,col.b);}
    if(q!==g)q.dispose();g.dispose();};
  const light=new T.Color(0xb58a5c);
  const bark=(c,u,v)=>{const s=0.5+0.5*Math.sin(v*Math.PI*6+u*9.0+Math.sin(u*31)*1.2);c.setHex(0x86603a).lerp(light,s*0.45).multiplyScalar(0.9+0.15*Math.sin(u*57+v*13));};
  /* 손잡이: 가운데는 가죽 끈을 비스듬히 감고, 아래 끝은 나무 */
  const hc=new T.CatmullRomCurve3([V(0,-0.062,0),V(0.002,-0.11,0.002),V(-0.001,-0.17,0),V(0.002,-0.235,-0.002)]);
  add(new T.TubeGeometry(hc,64,0.0125,10,false),(c,u,v,x,y)=>{if(y<-0.092&&y>-0.212){const w=((y*-70+v)%1+1)%1;c.setHex(w<0.22?0x4a2c1a:0xa8744a).multiplyScalar(0.92+0.1*Math.sin(v*Math.PI*2));}else bark(c,u,v);});
  /* 갈래 두 개: 가운데에서 바깥으로 휘었다가 위로 */
  for(const s of[-1,1]){const pc=new T.CatmullRomCurve3([V(0,-0.07,0),V(s*0.02,-0.05,0.001),V(s*0.04,-0.026,0),V(s*0.05,-0.004,0),V(s*0.05,0.012,0)]);
    add(new T.TubeGeometry(pc,12,0.0098,8,false),(c,u,v,x,y)=>{bark(c,u,v);if(y>0.008)c.setHex(0xd9b98a);});
    const cap=new T.CircleGeometry(0.0098,8);cap.rotateX(-Math.PI/2);cap.translate(s*0.05,0.012,0);add(cap,c=>c.setHex(0xe8cfa0));
    const kn=new T.TorusGeometry(0.0108,0.0034,6,12);kn.rotateX(Math.PI/2);kn.translate(s*0.05,0.002,0);add(kn,c=>c.setHex(0xa8402a));}
  /* 갈라지는 자리 옹이 */
  const kb=new T.SphereGeometry(0.0145,10,8);kb.scale(1,1.15,0.95);kb.translate(0,-0.066,0);add(kb,(c,u,v)=>bark(c,u,v));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeBoundingSphere();
  SL1208.geo=g;return g;}
function sl1208Mat(k){if(!SL1208.mat[k]){const o={wood:{vc:1,em:0x1a120a},rub:{color:0xc4512f,em:0x2a0e08},lea:{color:0xa86f40,em:0x24160c},peb:{color:0xb8b6ae,em:0x222224}}[k];
  const m=new T.MeshLambertMaterial(o.vc?{vertexColors:true}:{color:o.color});m.emissive=new T.Color(o.em);SL1208.mat[k]=m;}return SL1208.mat[k];}
function sl1208Build(){const g=new T.Group();g.add(new T.Mesh(sl1208Geo(),sl1208Mat('wood')));
  const bg=SL1208.bandG||(SL1208.bandG=new T.CylinderGeometry(1,1,1,6,1,true));
  const bands=[0,1].map(()=>{const b=new T.Mesh(bg,sl1208Mat('rub'));g.add(b);return b;});
  const pg=SL1208.pouchG||(SL1208.pouchG=(()=>{const q=new T.SphereGeometry(1,12,8);q.scale(0.018,0.0068,0.013);return q;})());
  const pouch=new T.Mesh(pg,sl1208Mat('lea'));g.add(pouch);
  const peb=new T.Mesh(SL1208.pebG||(SL1208.pebG=new T.IcosahedronGeometry(0.0112,1)),sl1208Mat('peb'));pouch.add(peb);peb.position.set(0,0.0078,0.001);
  const dummy=new T.Object3D();dummy.name='band';g.add(dummy);/* 예전 코드가 band 자리를 옮겨도 괜찮게 */
  g.userData.sl1208={bands,pouch,peb};g.name='sl135';g.position.set(0.3,-0.3,-0.6);g.rotation.x=0.1;camera.add(g);SL1208.n.build++;
  sl1208Bands(g,SL1208_REST,0);return g;}
/* 주머니 자리(새총 좌표)에 맞춰 고무줄 두 가닥을 이어요 */
const _a1208=new T.Vector3(),_e1208=new T.Vector3(),_d1208=new T.Vector3(),_q1208=new T.Quaternion(),_y1208=new T.Vector3(0,1,0);
function sl1208Bands(m,pl,p){const u=m.userData.sl1208;if(!u)return 0;let len=0;
  u.bands.forEach((b,i)=>{_a1208.copy(SL1208_TIP[i]);_e1208.copy(pl);_e1208.x+=(i?1:-1)*0.016;_d1208.copy(_e1208).sub(_a1208);const L=Math.max(1e-4,_d1208.length());len=Math.max(len,L);
    b.position.copy(_a1208).addScaledVector(_d1208,0.5);_q1208.setFromUnitVectors(_y1208,_d1208.multiplyScalar(1/L));b.quaternion.copy(_q1208);const r=0.0042*(1-0.4*p);b.scale.set(r,L,r);});
  u.pouch.position.copy(pl);u.pouch.rotation.set(-1.05*p,0,0);return len;}
/* 화면 픽셀 자리로 새총을 놓아요(확대되는 동안에도 같은 크기) */
function sl1208Pose(){const m=V135.sl.m,u=m&&m.userData.sl1208;if(!u)return;const st=SL1208.st,now=performance.now(),aim=!!SL1120.aim;
  if(aim&&!st.aim){st.f0=V1120.stat.slFire;st.t0=SL1120.t0||now;st.rel=-1;}
  if(!aim&&st.aim&&V1120.stat.slFire>st.f0){st.rel=now;SL1208.n.rel++;}
  st.aim=aim;const relT=st.rel>0?(now-st.rel)/1000:9;
  if(!aim&&relT>0.35){u.peb.visible=true;sl1208Bands(m,SL1208_REST,0);st.pull=0;return;}
  const H=Math.max(200,innerHeight),W=Math.max(200,innerWidth),hh=H/2,k=Math.tan(camera.fov*Math.PI/360),d=0.6;
  const spread=Math.max(48,Math.min(72,0.16*Math.min(W,H))),off=Math.max(82,spread*1.42);
  const S=spread/hh*d*k/0.05,ty=-(off/hh)*k*d,sw=Math.sin(now/1000*1.7)*0.0015*k/0.27;
  m.visible=true;m.position.set(sw*d,ty+sw*0.5*d,-d);m.scale.setScalar(S);m.rotation.set(-0.04,0,0.035);
  try{netRoot.visible=false;gun.visible=false;}catch(e){}
  let pull;if(aim){pull=Math.min(1,Math.max(0,(now-(st.t0||now))/500));pull=1-Math.pow(1-pull,2);st.pull=pull;u.peb.visible=G111.cd<=0;SL1208.n.aimF++;}
  else{pull=relT<0.06?st.pull*(1-relT/0.06):-0.35*Math.sin((relT-0.06)/0.29*Math.PI)*Math.exp(-(relT-0.06)*6);u.peb.visible=false;}
  /* 주머니: 당길수록 화면 아래·카메라 쪽으로, 쏜 뒤에는 갈래 앞으로 튀었다 돌아와요 */
  const pp=Math.max(0,pull),zc=-d+pp*(d-0.42)+Math.min(0,pull)*0.08,ndc=-(off+10+pp*Math.min(hh*0.5,70))/hh;
  const pc=new T.Vector3(0,ndc*k*(-zc),zc);m.updateMatrix();const pl=pc.applyMatrix4(m.matrix.clone().invert());
  SL1208.last={pull:+pull.toFixed(2),len:+sl1208Bands(m,pl,pp).toFixed(3),S:+S.toFixed(3),off:Math.round(off),spread:Math.round(spread)};}
function sl1208Swap(){try{const m=V135.sl.m;if(m){camera.remove(m);const keep=[SL1208.geo,SL1208.bandG,SL1208.pouchG,SL1208.pebG];m.traverse(o=>{if(o.isMesh&&!keep.includes(o.geometry))o.geometry.dispose();});}V135.sl.m=null;}catch(e){sl1208Err(e);}}
{const _ob1208=sl135Build;sl135Build=function(){if(SL1208.on){try{return sl1208Build();}catch(e){sl1208Err(e);SL1208.on=false;}}return _ob1208.apply(this,arguments);};}
{const _of1208=sl135Frame;sl135Frame=function(dt){
  /* 조준하는 동안에는 장착 칸이 비어 있어도(기본으로 받은 새총) 새총을 보여요 */
  if(SL1208.on&&(SL1120.aim||(SL1208.st.rel>0&&performance.now()-SL1208.st.rel<350))){V135.sl.t=Math.max(V135.sl.t,0.4);if(!V135.sl.m)try{V135.sl.m=sl135Build();}catch(e){sl1208Err(e);}}
  const r=_of1208.apply(this,arguments);if(SL1208.on)try{sl1208Pose();}catch(e){sl1208Err(e);SL1208.on=false;sl1208Swap();}return r;};}
{const _ot1208=slTick1120;slTick1120=function(dt){const r=_ot1208.apply(this,arguments);if(SL1208.on)try{sl1208Pose();}catch(e){sl1208Err(e);SL1208.on=false;sl1208Swap();}return r;};}
SL1208.set=v=>{SL1208.on=!!v;sl1208Swap();return SL1208.on;};
function slAudit1208(){const o={err:SL1208.err,on:SL1208.on,fb:SL1208.fb,n:Object.assign({},SL1208.n),last:SL1208.last,model:null};
  try{const m=V135.sl.m;if(m){const u=m.userData.sl1208;let tri=0;m.traverse(q=>{if(q.isMesh)tri+=Math.round((q.geometry.index?q.geometry.index.count:q.geometry.attributes.position.count)/3);});
      o.model={neu:!!u,vis:m.visible,tri,old:m.children.some(q=>q.isMesh&&q.geometry.type==='BoxGeometry')};
      if(u&&m.visible){camera.updateMatrixWorld(true);m.updateMatrixWorld(true);const W=innerWidth,H=innerHeight,px=v=>{v.project(camera);return [Math.round((v.x+1)/2*W),Math.round((1-v.y)/2*H)];};
        o.scr={tips:SL1208_TIP.map(t=>px(t.clone().applyMatrix4(m.matrixWorld))),pouch:px(u.pouch.getWorldPosition(new T.Vector3())),peb:u.peb.visible};}}}catch(e){o.err=o.err||String(e);}return o;}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{slAudit1208:{value:slAudit1208,configurable:true},SL1208:{get:()=>SL1208,configurable:true}});}catch(e){sl1208Err(e);}}

/* 3) 힘겨루기·릴 감기 맞힘·빗나감 연출(M5 1단계, 2027-01-01 1시): 창 안 동물 그림이 한 장 그대로 멈춰 있고, 맞혀도 빗나가도 글만 바뀌었어요
      (빗나감·물고기가 당길 때만 그림이 좌우로 흔들림). 감기를 눌러도 아무 움직임이 없었어요.
   → 땅 힘겨루기 맞힘: 그림이 눌렸다가 통통 튀어 오르고(0.46초), 바늘 자리와 그림 둘레에서 별 조각 6개(완벽은 금빛 9개 + 빛 고리)가 터지고 초록 칸이 잠깐 밝아져요.
     빗나감: 예전 흔들림 + 그림 발밑에서 흙먼지 5개, 막대 테두리가 잠깐 빨갛게.
     물 릴 감기: 감기를 누를 때마다 그림 아래에서 물방울 2~3개가 튀고 물결 고리, 물고기가 세게 당길 때(예전 흔들림)는 물방울 7개가 양옆으로 튀어요.
   - 조각은 창 위에 겹친 투명 층(#mg 안, 눌리지 않음)에만 그려서 창·버튼 크기와 자리는 그대로. 한 번에 최대 40개, 0.9초 뒤 지움. 놀이가 끝나면 층을 비움.
   - 놀이 규칙·시간·하트·저장 그대로. 실패하면 예전처럼(글만 바뀜). __dbg.mfAudit1212(), MF1212.set(false)면 예전 모양 */
const MF1212={on:true,err:null,fb:0,max:40,hold:false,n:{hit:0,perf:0,miss:0,tap:0,tug:0,bounce:0,parts:0,cap:0},last:null,
  set(b){MF1212.on=!!b;if(!b)mfClear1212();try{$('#mg').classList.toggle('mf1212',MF1212.on);}catch(e){}}};
function mf1212Err(e){MF1212.err=String(e&&e.message||e);MF1212.fb++;}
const MF_RM1212=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}})();
try{const st=document.createElement('style');st.id='mf1212css';st.textContent=`
#mfL1212{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3}
#mg.mf1212 #mgImg{transform-origin:50% 92%}
.mfp1212{position:absolute;left:0;top:0;display:block;pointer-events:none;will-change:transform,opacity}
.mfp1212.st{width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);background:radial-gradient(circle at 50% 45%,#fffbe0 0 18%,var(--c) 46%,var(--c2) 100%);
  clip-path:polygon(50% 0,62% 36%,100% 38%,70% 60%,80% 100%,50% 76%,20% 100%,30% 60%,0 38%,38% 36%);animation:mfFly1212 var(--d) ease-out forwards}
.mfp1212.dr{width:var(--s);height:calc(var(--s)*1.3);margin:calc(var(--s)*-.65) 0 0 calc(var(--s)/-2);border-radius:50% 50% 50% 50%/62% 62% 40% 40%;
  background:radial-gradient(circle at 36% 34%,#fff 0 16%,#bfe9ff 30%,#4fb3ea 75%,#2b86c8 100%);box-shadow:0 1px 2px #0003;animation:mfDrop1212 var(--d) linear forwards}
.mfp1212.du{width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);border-radius:50%;background:radial-gradient(circle,#b0956ae6 0 34%,#9c8058a0 56%,#9c805800 72%);animation:mfDust1212 var(--d) ease-out forwards}
.mfp1212.rg{width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);border-radius:50%;border:3px solid var(--c);box-sizing:border-box;animation:mfRing1212 var(--d) ease-out forwards}
.mfp1212.rp{width:var(--s);height:calc(var(--s)*.34);margin:calc(var(--s)*-.17) 0 0 calc(var(--s)/-2);border-radius:50%;border:2px solid #e8f7ffd9;box-sizing:border-box;animation:mfRing1212 var(--d) ease-out forwards}
@keyframes mfFly1212{0%{transform:translate(var(--x),var(--y)) scale(.4) rotate(0);opacity:1}30%{transform:translate(calc(var(--x) + var(--dx)*.62),calc(var(--y) + var(--dy)*.62)) scale(1.15) rotate(calc(var(--r)*.4));opacity:1}100%{transform:translate(calc(var(--x) + var(--dx)),calc(var(--y) + var(--dy))) scale(.7) rotate(var(--r));opacity:0}}
@keyframes mfDrop1212{0%{transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(.6);opacity:1;animation-timing-function:cubic-bezier(.2,.6,.4,1)}
  45%{transform:translate(calc(var(--x) + var(--dx)*.6),calc(var(--y) + var(--dy))) rotate(var(--r)) scale(1);opacity:1;animation-timing-function:cubic-bezier(.6,0,.8,.5)}
  100%{transform:translate(calc(var(--x) + var(--dx)),calc(var(--y) + var(--dy)*.2 + 26px)) rotate(var(--r)) scale(.8);opacity:0}}
@keyframes mfDust1212{0%{transform:translate(var(--x),var(--y)) scale(.4);opacity:.95}100%{transform:translate(calc(var(--x) + var(--dx)),calc(var(--y) + var(--dy))) scale(1.6);opacity:0}}
@keyframes mfRing1212{0%{transform:translate(var(--x),var(--y)) scale(.25);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(1.25);opacity:0}}
`;document.head.appendChild(st);$('#mg').classList.add('mf1212');}catch(e){mf1212Err(e);}
function mfLayer1212(){let L=document.getElementById('mfL1212');if(!L){L=document.createElement('div');L.id='mfL1212';L.setAttribute('aria-hidden','true');$('#mg').appendChild(L);}return L;}
function mfClear1212(){try{const L=document.getElementById('mfL1212');if(L)L.textContent='';}catch(e){}}
/* 조각 하나: k = st(별)·dr(물방울)·du(흙먼지)·rg(빛 고리)·rp(물결), 자리는 #mg 기준 픽셀 */
function mfPart1212(k,x,y,o){const L=mfLayer1212();if(L.childElementCount>=MF1212.max){MF1212.n.cap++;return null;}
  const e=document.createElement('i');e.className='mfp1212 '+k;const d=o.d||700;
  e.style.cssText=`--x:${x.toFixed(1)}px;--y:${y.toFixed(1)}px;--dx:${(o.dx||0).toFixed(1)}px;--dy:${(o.dy||0).toFixed(1)}px;--r:${Math.round(o.r||0)}deg;--s:${(o.s||12).toFixed(1)}px;--d:${d}ms;--c:${o.c||'#ffd23f'};--c2:${o.c2||'#f39a12'}`;
  L.appendChild(e);MF1212.n.parts++;const rm=()=>{if(e.parentNode)e.parentNode.removeChild(e);};e.addEventListener('animationend',rm,{once:true});setTimeout(()=>{if(!MF1212.hold)rm();},d+250);return e;}
function mfRect1212(sel){const m=$('#mg').getBoundingClientRect(),r=$(sel).getBoundingClientRect();return {x:r.left-m.left,y:r.top-m.top,w:r.width,h:r.height,cx:r.left-m.left+r.width/2,cy:r.top-m.top+r.height/2};}
/* 그림이 실제로 그려진 폭(object-fit:contain)을 어림해요 */
function mfImgBox1212(){const b=mfRect1212('#mgImg'),im=$('#mgImg'),nw=im.naturalWidth||0,nh=im.naturalHeight||0;let w=b.w,h=b.h;
  if(nw>0&&nh>0){const s=Math.min(b.w/nw,b.h/nh);w=nw*s;h=nh*s;}return {cx:b.cx,cy:b.cy,w,h,bot:b.cy+h/2};}
function mfBounce1212(){if(MF_RM1212)return;const im=$('#mgImg');if(!im.animate)return;
  im.animate([{transform:'translateY(0) scale(1,1)'},{transform:'translateY(1px) scale(1.13,.84)',offset:.16},{transform:'translateY(-17px) scale(.93,1.09)',offset:.48},
    {transform:'translateY(0) scale(1.06,.94)',offset:.78},{transform:'translateY(0) scale(1,1)'}],{duration:460,easing:'ease-out'});MF1212.n.bounce++;}
function mfHit1212(pf){const nd=mfRect1212('#mgNeedle'),ib=mfImgBox1212(),N=pf?9:6,c=pf?'#ffd23f':'#ffe066',c2=pf?'#e07800':'#f0a000';
  for(let i=0;i<N;i++){const sd=i%2?1:-1,a=-Math.PI/2+sd*(0.5+(i>>1)/Math.max(1,(N>>1)-1)*1.25+(Math.random()-0.5)*0.2),v=(pf?66:52)+Math.random()*26;
    mfPart1212('st',nd.cx,nd.cy,{dx:Math.cos(a)*v,dy:Math.sin(a)*v*0.62,r:(Math.random()-0.5)*260,s:(pf?22:18)+Math.random()*7,c,c2,d:640+Math.random()*160});}
  for(let i=0;i<(pf?5:3);i++){const a=Math.random()*Math.PI*2,rx=ib.w*0.42,ry=ib.h*0.4;
    mfPart1212('st',ib.cx+Math.cos(a)*rx,ib.cy+Math.sin(a)*ry,{dx:Math.cos(a)*22,dy:Math.sin(a)*18-10,r:(Math.random()-0.5)*200,s:14+Math.random()*6,c,c2,d:660});}
  if(pf)mfPart1212('rg',nd.cx,nd.cy,{s:70,c:'#ffd23f',d:520});
  mfBounce1212();try{$('#mgZone').animate([{filter:'brightness(1.45) saturate(1.2)'},{filter:'none'}],{duration:320,easing:'ease-out'});}catch(e){}
  MF1212.n.hit++;if(pf)MF1212.n.perf++;MF1212.last='hit'+(pf?'P':'');}
function mfMiss1212(){const ib=mfImgBox1212();
  for(let i=0;i<5;i++){const sd=i<2?-1:i<4?1:(Math.random()<0.5?-1:1),x=ib.cx+sd*ib.w*(0.12+Math.random()*0.25);
    mfPart1212('du',x,ib.bot-4,{dx:sd*(14+Math.random()*20),dy:-6-Math.random()*12,s:20+Math.random()*12,d:600+Math.random()*160});}
  try{$('#mgBar').animate([{boxShadow:'inset 0 2px 6px #0002, 0 0 0 3px #ff5a5acc'},{boxShadow:'inset 0 2px 6px #0002, 0 0 0 0 #ff5a5a00'}],{duration:420,easing:'ease-out'});}catch(e){}
  MF1212.n.miss++;MF1212.last='miss';}
function mfSplash1212(big){const ib=mfImgBox1212(),N=big?7:2+(Math.random()<0.5?1:0),y0=ib.bot-ib.h*0.18;
  for(let i=0;i<N;i++){const sd=big?(i%2?1:-1):(Math.random()<0.5?-1:1),x=ib.cx+(Math.random()-0.5)*ib.w*(big?0.7:0.4),dx=sd*((big?24:10)+Math.random()*(big?30:18)),dy=-((big?34:22)+Math.random()*(big?26:18));
    mfPart1212('dr',x,y0,{dx,dy,r:sd*(10+Math.random()*25),s:(big?12:9.5)+Math.random()*4,d:big?760:640});}
  mfPart1212('rp',ib.cx,ib.bot-2,{s:Math.max(60,ib.w*(big?0.9:0.6)),d:big?640:520});
  if(big){MF1212.n.tug++;MF1212.last='tug';}else{MF1212.n.tap++;MF1212.last='tap';}}
{const _mt1212=mgTap;mgTap=function(){const pre={on:MG.on,w:MG.water,h:MG.hits,m:MG.miss,p:MG.perf,t:MG.ten,lk:MG.lock};const o=_mt1212.apply(this,arguments);
  try{if(MF1212.on&&pre.on&&MG.on&&!(pre.lk>0)){if(pre.w)mfSplash1212(false);else if(MG.hits>pre.h)mfHit1212(MG.perf>pre.p);else if(MG.miss>pre.m)mfMiss1212();}}catch(e){mf1212Err(e);}return o;};}
{const _ms1212=mgShake;mgShake=function(){const o=_ms1212.apply(this,arguments);try{if(MF1212.on&&MG.on&&MG.water)mfSplash1212(true);}catch(e){mf1212Err(e);}return o;};}
{const _em1212=endMG;endMG=function(){const o=_em1212.apply(this,arguments);mfClear1212();return o;};}
{const _sm1212=startMG;startMG=function(){mfClear1212();return _sm1212.apply(this,arguments);};}
function mfAudit1212(){const o={on:MF1212.on,err:MF1212.err,fb:MF1212.fb,n:Object.assign({},MF1212.n),last:MF1212.last,live:0,layer:null};
  try{const L=document.getElementById('mfL1212');if(L){const cs=getComputedStyle(L);o.live=L.childElementCount;o.layer={inMg:L.parentNode===$('#mg'),pe:cs.pointerEvents,pos:cs.position,
      kinds:[...L.children].reduce((a,e)=>{const k=e.className.split(' ')[1];a[k]=(a[k]||0)+1;return a;},{})};}
    const im=$('#mgImg');o.anim=im.getAnimations?im.getAnimations().length:-1;}catch(e){o.err=o.err||String(e);}return o;}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{mfAudit1212:{value:mfAudit1212,configurable:true},MF1212:{get:()=>MF1212,configurable:true}});}catch(e){mf1212Err(e);}}