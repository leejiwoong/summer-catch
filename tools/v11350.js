/* ================= v1.135 개미 행렬 따라가기 (여름 숲 관찰, C4) =================
   - 매미 허물·거미줄이 나오는 숲 지역(v1.126과 같은 17곳)의 낮에, 내 둘레 땅 위에 개미 행렬이 생겨요(한 번에 하나).
     한쪽 끝은 흙을 쌓은 개미집 입구, 다른 끝엔 개미들이 나르는 먹이가 있어요. 개미들은 줄지어 가고, 돌아오는 개미는 먹이 조각을 들고 와요.
   - 먹이는 3가지: 과자 부스러기, 제비꽃 씨앗(개미가 씨앗을 퍼뜨려요), 땅에 떨어진 매미. 아주 가끔(약 10%) '진딧물 목장'(개미가 진딧물 단물을 받아요).
   - 행렬을 따라 걸으면(줄 가까이 2.4m 안) 따라간 만큼 % 가 올라요. 개미집과 먹이 두 끝을 다 보고 행렬의 3/4 이상 따라가면 성공이에요.
   - 이름표('개미 행렬이 있어요' → '따라가기 n% · 개미집 ✓ · 먹이 ?' → 다 따라가면 이름과 이야기). 처음 보는 먹이는 🪙15, 오늘 행렬 2개 따라가면 🪙30 ✨1(하루 한 번).
   - 같이 다니는 친구(v1.98)가 "개미들이 줄지어 가!"라고 알려 줘요(하루 한 번). 길잡이 '🐜 개미 행렬 n/2'·'개미 행렬 찾기'. 업적 '개미 박사'(먹이 3가지 + 진딧물 목장, 🪙120 ✨3, 칭호).
   - 저장: 형식 v13 그대로. save.trk.at1135 {k:{종류:처음 본 날},c:{종류:본 수},N,d,n,b}는 다 따라갔을 때만 써요(행렬 자리는 기억만).
*/
const AT1135={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,hudHide:0,clampX:0,moved:0,
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,nest:0,food:0}};
const AT_GOAL1135=2,AT_RW1135=30,AT_NEW1135=15,AT_NS1135=24,AT_NEAR1135=2.4,AT_SPD1135=0.32,AT_SC1135=1.5,AT_GAP1135=0.42;
const ATK1135=[
  {id:'crumb',nm:'과자 부스러기 나르기',carry:'과자 부스러기',ob:'과자 부스러기를',w:4,col:0xf3dc9a,
    fact:'누가 떨어뜨린 과자 부스러기를 개미들이 조각조각 집으로 날라요. 먹이를 찾은 개미가 냄새 길을 남기면 친구들이 그 길을 따라 줄지어 와요.'},
  {id:'seed',nm:'제비꽃 씨앗 나르기',carry:'제비꽃 씨앗',ob:'제비꽃 씨앗을',w:3,col:0x6b4a2a,
    fact:'제비꽃 씨앗에는 개미가 좋아하는 하얀 젤리가 붙어 있어요. 개미가 씨앗을 집으로 옮겨 젤리만 먹으면, 씨앗은 새 자리에서 싹을 틔워요.'},
  {id:'cicada',nm:'매미 나르기',carry:'매미 조각',ob:'매미 조각을',w:3,col:0x7a5a34,
    fact:'여름이 끝나 땅에 떨어진 매미를 개미들이 힘을 모아 잘게 나눠 날라요. 개미는 숲을 깨끗하게 치우는 청소부예요.'},
  {id:'aphid',nm:'진딧물 목장',carry:'진딧물 단물',ob:'달콤한 단물을',w:0,rare:1,col:0xffc94a,
    fact:'개미가 풀줄기의 진딧물을 더듬이로 톡톡 두드리면 진딧물이 달콤한 단물을 내놓아요. 개미는 그 대신 무당벌레 같은 천적에게서 진딧물을 지켜 줘요.'}];
const ATI1135={};for(const k of ATK1135)ATI1135[k.id]=k;
function atErr1135(e){if(!AT1135.err){AT1135.err=String(e&&e.stack||e);console.warn('at1135',e);}}
function atRec1135(){try{const s=save.trk&&save.trk.at1135;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function atKinds1135(){const r=atRec1135();if(!r||!r.k||typeof r.k!=='object')return 0;return ATK1135.filter(k=>r.k[k.id]).length;}
function atN1135(){const r=atRec1135();return (r&&+r.N)||0;}
function atToday1135(){const r=atRec1135();return r&&r.d===dstr()?(+r.n||0):0;}
function atBonusToday1135(){const r=atRec1135();return !!(r&&r.b===dstr());}
function atKnown1135(id){const r=atRec1135();return !!(r&&r.k&&r.k[id]);}
function atPlaceOk1135(){try{return csPlaceOk1126();}catch(e){return false;}}
/* 재료·모양(같이 써요) */
const ATM1135={};
function atMat1135(k,f){if(!ATM1135[k])ATM1135[k]=f();return ATM1135[k];}
function atLam1135(c){return atMat1135('l'+c,()=>{const m=new T.MeshLambertMaterial({color:c});m.emissive=new T.Color(c).multiplyScalar(0.18);return m;});}
/* 여러 모양을 한 모양으로 합쳐요(InstancedMesh 하나로 개미 수십 마리를 그려요) */
function atMerge1135(list){const P=[],N=[];for(const [g0,fn] of list){let g=g0.index?g0.toNonIndexed():g0;fn(g);g.computeVertexNormals();
    P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g;}
/* 개미: 앞이 +z, 몸길이 약 0.12(×AT_SC1135) */
function atAntGeo1135(){return atMat1135('antG',()=>{const S=AT_SC1135,L=[];
  const sp=(sx,sy,sz,x,y,z)=>L.push([new T.SphereGeometry(1,8,6),g=>{g.scale(sx*S,sy*S,sz*S);g.translate(x*S,y*S,z*S);}]);
  const bx=(sx,sy,sz,x,y,z,ry,rz)=>L.push([new T.BoxGeometry(1,1,1),g=>{g.scale(sx*S,sy*S,sz*S);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);g.translate(x*S,y*S,z*S);}]);
  sp(0.019,0.017,0.021,0,0.022,0.046);sp(0.013,0.013,0.024,0,0.022,0.012);sp(0.024,0.022,0.033,0,0.026,-0.034);
  for(const s of [-1,1]){for(const [zz,ang] of [[0.022,0.6],[0.012,0],[0.0,-0.6]])bx(0.05,0.004,0.004,s*0.024,0.012,zz,s*ang,-s*0.5);
    bx(0.003,0.003,0.032,s*0.012,0.04,0.074,s*-0.45,0);}
  return atMerge1135(L);});}
function atPickK1135(o){if(o&&o.kind&&ATI1135[o.kind])return ATI1135[o.kind];
  const rareP=atKnown1135('aphid')?0.07:atN1135()>=6?0.2:0.1;if(Math.random()<rareP)return ATI1135.aphid;
  let tot=0;for(const k of ATK1135)tot+=k.w;let r=Math.random()*tot;for(const k of ATK1135){if(!k.w)continue;r-=k.w;if(r<=0)return k;}return ATK1135[0];}
function atGroundOk1135(x,z,loose){try{if(isWater(x,z))return false;if(loose)return true;
  for(const t of (W.trees||[]))if(Math.abs(t.x-x)<3&&Math.hypot(t.x-x,t.z-z)<(t.rb||0.4)+0.5)return false;
  for(const b of (W.boulders||[]))if(Math.abs(b.x-x)<4&&Math.hypot(b.x-x,b.z-z)<(b.r||0.6)+0.3)return false;
  for(const s of (W.solids||[]))if(Math.abs(s.x-x)<(s.hx||1)+(s.hz||1)+0.3&&Math.abs(s.z-z)<(s.hx||1)+(s.hz||1)+0.3)return false;return true;}catch(e){return true;}}
/* 길: 가운데(내 앞 o.dist m)를 지나는 휘어진 줄. 0.1m 간격 점(x,z,y,방향)과 체크포인트 24개 */
function atPath1135(o,loose){const L=o.len||R(10,14),fy=player.yaw;
  const d=o.dist!=null?o.dist:R(7,16),ja=o.face?0:R(-0.8,0.8),cx=player.x-Math.sin(fy+ja)*d,cz=player.z-Math.cos(fy+ja)*d;
  const dir=o.face?-fy+R(-0.15,0.15):R(0,Math.PI*2),vx=Math.cos(dir),vz=Math.sin(dir),px=-vz,pz=vx;
  const nx=cx-vx*L/2,nz=cz-vz*L/2,fx=cx+vx*L/2,fz=cz+vz*L/2,bend=R(-2.6,2.6),mx=cx+px*bend,mz=cz+pz*bend,ph=R(0,6);
  const raw=[];for(let i=0;i<=60;i++){const t=i/60,a=(1-t)*(1-t),b=2*t*(1-t),c=t*t,w=Math.sin(t*Math.PI*4+ph)*0.35*Math.sin(t*Math.PI);
    const x=a*nx+b*mx+c*fx+px*w,z=a*nz+b*mz+c*fz+pz*w;if(!atGroundOk1135(x,z,loose))return null;if(Math.hypot(x-player.x,z-player.z)<2.6)return null;raw.push([x,z]);}
  if(!o.force&&!atGroundOk1135(nx,nz)&&!loose)return null;
  /* 같은 간격으로 다시 찍기 */
  const cum=[0];for(let i=1;i<raw.length;i++)cum.push(cum[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));const tot=cum[cum.length-1],st=0.1,n=Math.max(2,Math.floor(tot/st)+1);
  const X=new Float32Array(n),Z=new Float32Array(n),Y=new Float32Array(n),H=new Float32Array(n);let j=0;
  for(let k=0;k<n;k++){const s=Math.min(tot,k*st);while(j<cum.length-2&&cum[j+1]<s)j++;const f=(s-cum[j])/Math.max(1e-6,cum[j+1]-cum[j]);
    X[k]=raw[j][0]+(raw[j+1][0]-raw[j][0])*f;Z[k]=raw[j][1]+(raw[j+1][1]-raw[j][1])*f;Y[k]=heightAt(X[k],Z[k]);H[k]=Math.atan2(raw[j+1][0]-raw[j][0],raw[j+1][1]-raw[j][1]);}
  const cp=[];for(let i=0;i<AT_NS1135;i++){const k=Math.round(i/(AT_NS1135-1)*(n-1));cp.push({x:X[k],z:Z[k],y:Y[k]});}
  return {L:(n-1)*st,n,X,Z,Y,H,cp};}
function atAt1135(P,arc,lane){const f=Math.max(0,Math.min(P.n-1.001,arc/0.1)),k=Math.floor(f),u=f-k,h=P.H[k];
  const x=P.X[k]+(P.X[k+1]-P.X[k])*u,z=P.Z[k]+(P.Z[k+1]-P.Z[k])*u,y=P.Y[k]+(P.Y[k+1]-P.Y[k])*u;return [x+Math.cos(h)*lane,y,z-Math.sin(h)*lane,h];}
/* 끝에 있는 먹이 모양 */
function atFood1135(K,g,x,y,z){const ball=atMat1135('ball',()=>new T.SphereGeometry(1,10,8)),box=atMat1135('box',()=>new T.BoxGeometry(1,1,1)),cyl=atMat1135('cyl',()=>new T.CylinderGeometry(1,1,1,10));
  const FS=1.4,add=(geo,c,px,py,pz,sx,sy,sz,ry)=>{const m=new T.Mesh(geo,typeof c==='number'?atLam1135(c):c);m.position.set(x+px*FS,y+py*FS,z+pz*FS);m.scale.set(sx*FS,sy*FS,sz*FS);if(ry)m.rotation.y=ry;g.add(m);return m;};
  if(K.id==='crumb'){add(cyl,0xd9a45a,0,0.025,0,0.16,0.05,0.16);add(cyl,0x8a5a2a,0.04,0.052,0.03,0.025,0.006,0.025);add(cyl,0x8a5a2a,-0.05,0.052,-0.02,0.022,0.006,0.022);
    for(let i=0;i<6;i++){const a=i*1.1,r=0.24+0.06*(i%3);add(box,K.col,Math.cos(a)*r,0.015,Math.sin(a)*r,0.05,0.03,0.04,a);}}
  else if(K.id==='seed'){add(cyl,0x4f9a3a,0,0.16,0,0.012,0.32,0.012);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(ball,0x8a5ad8,Math.cos(a)*0.05,0.33,Math.sin(a)*0.05,0.045,0.012,0.03,-a);}
    add(ball,0xffe060,0,0.335,0,0.018,0.012,0.018);add(ball,0x5fae46,0.08,0.03,0.05,0.09,0.012,0.05,0.6);add(ball,0x5fae46,-0.07,0.03,-0.05,0.08,0.012,0.05,-0.8);
    for(let i=0;i<6;i++){const a=i*1.3,r=0.16+0.05*(i%2);add(ball,K.col,Math.cos(a)*r,0.018,Math.sin(a)*r,0.022,0.016,0.028,a);add(ball,0xfff6e0,Math.cos(a)*r+0.012,0.024,Math.sin(a)*r,0.01,0.01,0.01);}}
  else if(K.id==='cicada'){const ry=R(0,6);add(ball,0x5a4024,0,0.045,0,0.07,0.045,0.13,ry);add(ball,0x3a2a18,Math.sin(ry)*0.12,0.05,Math.cos(ry)*0.12,0.05,0.035,0.04,ry);
    const wing=atMat1135('wing',()=>new T.MeshLambertMaterial({color:0xdfe8ee,transparent:true,opacity:0.55,side:T.DoubleSide}));
    for(const s of [-1,1]){const m=add(ball,wing,Math.cos(ry)*s*0.06,0.03,-Math.sin(ry)*s*0.06,0.06,0.006,0.17,ry+s*0.35);m.rotation.z=s*0.2;}}
  else{add(cyl,0x5fae46,0,0.25,0,0.014,0.5,0.014);add(ball,0x5fae46,0.06,0.22,0,0.07,0.008,0.035,0.4);add(ball,0x5fae46,-0.06,0.36,0.01,0.065,0.008,0.03,-0.5);
    for(let i=0;i<12;i++){const a=i*2.4,yy=0.12+i*0.028;add(ball,0x9be06a,Math.cos(a)*0.02,yy,Math.sin(a)*0.02,0.014,0.012,0.018);}
    add(ball,0xd83a2a,0.03,0.46,0.02,0.03,0.022,0.03);}}
function atSpawn1135(o){o=o||{};try{if(!atPlaceOk1135()&&!o.force)return null;if(AT1135.list.length>=(o.cap||1)&&!o.force)return null;
  const K=atPickK1135(o);let P=null;for(let tr=0;tr<40&&!P;tr++)P=atPath1135(o,false);if(!P&&o.force)for(let tr=0;tr<30&&!P;tr++)P=atPath1135(o,true);
  if(!P){AT1135.n.fail++;return null;}
  const grp=new T.Group(),N=Math.min(70,Math.max(16,Math.floor(2*P.L/AT_GAP1135)));
  /* 흙길(희미한 띠): 개미 냄새 길이 잘 보이게 */
  {const v=[],w=0.09;for(let k=0;k<P.n-1;k+=2){const h=P.H[k],cx=Math.cos(h)*w,cz=-Math.sin(h)*w,k2=Math.min(P.n-1,k+2),h2=P.H[k2],dx=Math.cos(h2)*w,dz=-Math.sin(h2)*w;
      const a=[P.X[k]+cx,P.Y[k]+0.015,P.Z[k]+cz],b=[P.X[k]-cx,P.Y[k]+0.015,P.Z[k]-cz],c=[P.X[k2]+dx,P.Y[k2]+0.015,P.Z[k2]+dz],d=[P.X[k2]-dx,P.Y[k2]+0.015,P.Z[k2]-dz];v.push(...a,...b,...c,...b,...d,...c);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    const m=new T.Mesh(g,atMat1135('trail',()=>new T.MeshBasicMaterial({color:0x5a3c22,transparent:true,opacity:0.32,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2})));grp.add(m);var trail=m;}
  /* 개미집: 흙 둔덕 + 입구 */
  {const x=P.X[0],z=P.Z[0],y=P.Y[0];const cone=new T.Mesh(atMat1135('mound',()=>new T.ConeGeometry(1,1,16,1,true)),atLam1135(0x9a744a));cone.scale.set(0.45,0.2,0.45);cone.position.set(x,y+0.08,z);grp.add(cone);
    const hole=new T.Mesh(atMat1135('hole',()=>new T.CircleGeometry(1,14)),atLam1135(0x1e140a));hole.scale.setScalar(0.085);hole.rotation.x=-Math.PI/2;hole.position.set(x,y+0.185,z);grp.add(hole);
    for(let i=0;i<8;i++){const a=i*0.8,r=0.48+0.08*(i%3);const m=new T.Mesh(atMat1135('box',()=>new T.BoxGeometry(1,1,1)),atLam1135(0x8a6a44));m.scale.set(0.03,0.02,0.03);m.position.set(x+Math.cos(a)*r,heightAt(x+Math.cos(a)*r,z+Math.sin(a)*r)+0.01,z+Math.sin(a)*r);grp.add(m);}}
  atFood1135(K,grp,P.X[P.n-1],P.Y[P.n-1],P.Z[P.n-1]);
  const ants=new T.InstancedMesh(atAntGeo1135(),atLam1135(0x2a1a10),N);ants.frustumCulled=false;grp.add(ants);
  const carry=new T.InstancedMesh(atMat1135('carryG',()=>{const g=new T.BoxGeometry(0.05,0.035,0.05);g.translate(0,0.05*AT_SC1135,0.085*AT_SC1135);return g;}),atLam1135(K.col),N);carry.frustumCulled=false;grp.add(carry);
  const s={id:++AT1135.id,k:K,P,grp,ants,carry,trail,N,vis:new Array(AT_NS1135).fill(0),vc:0,endN:false,endF:false,done:false,born:now,moved:0,a0:null};
  scene.add(grp);AT1135.list.push(s);AT1135.n.spawn++;atAnts1135(s);return s;}catch(e){atErr1135(e);return null;}}
const _atD1135=new T.Object3D(),_atZ1135=new T.Matrix4().makeScale(0,0,0);
function atAnts1135(s){const P=s.P,L=P.L,N=s.N,ph=now*AT_SPD1135/(2*L);
  for(let i=0;i<N;i++){let u=(i/N+ph+Math.sin(i*12.9898)*0.004)%1;if(u<0)u+=1;const q=u*2,back=q>=1,arc=(back?2-q:q)*L+Math.sin(now*3+i)*0.03,lane=(back?-0.07:0.07)+Math.sin(i*1.7)*0.025;
    const p=atAt1135(P,arc,lane);_atD1135.position.set(p[0],p[1]+0.005,p[2]);_atD1135.rotation.set(0,p[3]+(back?Math.PI:0)+Math.sin(now*6+i*2)*0.12,0);_atD1135.scale.setScalar(1);_atD1135.updateMatrix();
    s.ants.setMatrixAt(i,_atD1135.matrix);s.carry.setMatrixAt(i,back?_atD1135.matrix:_atZ1135);
    if(i===0){if(s.a0)s.moved+=Math.hypot(p[0]-s.a0[0],p[2]-s.a0[1]);s.a0=[p[0],p[2]];}}
  s.ants.instanceMatrix.needsUpdate=true;s.carry.instanceMatrix.needsUpdate=true;}
function atDrop1135(s){try{scene.remove(s.grp);s.trail.geometry.dispose();s.ants.dispose&&s.ants.dispose();s.carry.dispose&&s.carry.dispose();}catch(e){}const i=AT1135.list.indexOf(s);if(i>=0)AT1135.list.splice(i,1);}
function atClear1135(){for(const s of AT1135.list.slice())atDrop1135(s);AT1135.next=0;}
function atRecAdd1135(K){const td=dstr(),o=atRec1135()||{k:{},c:{},N:0,n:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}
  const isNew=!o.k[K.id];if(isNew){o.k[K.id]=td;AT1135.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;save.trk=save.trk||{};save.trk.at1135=o;return {o,isNew};}
function atDone1135(s){if(s.done)return;s.done=true;AT1135.n.done++;const K=s.k,{o,isNew}=atRecAdd1135(K),td=dstr(),kinds=atKinds1135();let c=isNew?AT_NEW1135:0,sd=0;
  let msg=isNew?`🐜 개미 행렬 끝까지 따라가기 성공! ${K.nm} 🪙${AT_NEW1135} · 개미들이 ${K.ob} 집으로 날라요 · 개미 행렬 ${kinds}/${ATK1135.length}`:`🐜 ${K.nm} · 개미들이 ${K.ob} 날라요 · 오늘 ${Math.min(o.n,AT_GOAL1135)}/${AT_GOAL1135}`;
  if(o.n>=AT_GOAL1135&&o.b!==td){o.b=td;AT1135.n.bonus++;c+=AT_RW1135;sd=1;msg=`🐜 오늘 개미 행렬 ${AT_GOAL1135}개 따라가기 완료! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  const P=s.P;try{cBurst('spark',{x:P.X[P.n-1],y:P.Y[P.n-1]+0.3,z:P.Z[P.n-1]},12,0.8);}catch(e){}try{sfx(isNew||sd?'rare':'hop');}catch(e){}
  toast(msg,isNew||sd?3:2);AT1135.last=msg;AT1135.next=Math.max(AT1135.next,now+R(40,80));
  if(o.N===1)setTimeout(()=>{try{tip('at1135','🐜 개미는 먹이를 찾으면 땅에 냄새를 남겨요. 친구 개미들은 그 냄새 길을 따라 줄지어 가요. 개미 행렬을 만나면 끝까지 따라가 봐요!');}catch(e){}},2600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function atFrame1135(dt){try{if(!started)return;const ok=atPlaceOk1135();
  if(AT1135.reg!==(REG&&REG.id)){AT1135.reg=REG&&REG.id;AT1135.next=now+R(20,40);}
  if(ok&&!isNight&&!AT1135.noAuto&&now>AT1135.next&&!AT1135.list.length){const s=atSpawn1135();AT1135.next=now+(s?R(60,120):10);}
  const onG=Math.abs(camera.position.y-EYE-heightAt(player.x,player.z))<0.6;
  for(const s of AT1135.list.slice()){const P=s.P;let dmin=1e9;for(const c of s.cp||P.cp){const d=Math.hypot(player.x-c.x,player.z-c.z);if(d<dmin)dmin=d;}s.dmin=dmin;
    if(dmin>90){atDrop1135(s);continue;}
    s.grp.visible=ok;if(!ok)continue;
    if(dmin<50)atAnts1135(s);
    if(!onG||s.done)continue;
    for(let i=0;i<AT_NS1135;i++){if(s.vis[i])continue;const c=P.cp[i];if(Math.hypot(player.x-c.x,player.z-c.z)<AT_NEAR1135){s.vis[i]=1;s.vc++;
      if(i===0&&!s.endN){s.endN=true;AT1135.n.nest++;if(!s.endF)toast('🐜 여기가 개미집 입구예요! 이번엔 행렬을 따라 반대쪽 끝까지 가 봐요',2);}
      if(i===AT_NS1135-1&&!s.endF){s.endF=true;AT1135.n.food++;if(!s.endN)toast(`🐜 개미들이 ${s.k.carry} 쪽에 모여 있어요! 이번엔 행렬을 따라 개미집까지 가 봐요`,2);}}}
    if(s.endN&&s.endF&&s.vc>=Math.ceil(AT_NS1135*0.75))atDone1135(s);}}catch(e){atErr1135(e);}}
{const _uf1135=updFx;updFx=function(dt,t){const o=_uf1135.apply(this,arguments);atFrame1135(dt);return o;};}
{const _br1135=buildRegion;buildRegion=function(){atClear1135();AT1135.reg=null;return _br1135.apply(this,arguments);};}
/* 이름표 */
document.body.insertAdjacentHTML('beforeend','<div id="at1135"><b></b><small></small></div>');
const _atV1135=new T.Vector3();
function atNear1135(o){o=o||{};let b=null,bd=1e9,bc=null;for(const s of AT1135.list){if(o.undone&&s.done)continue;for(let i=0;i<AT_NS1135;i++){const c=s.P.cp[i];if(o.unvisited&&s.vis[i])continue;
  const d=Math.hypot(c.x-player.x,c.z-player.z);if(d<bd){bd=d;b=s;bc=c;}}}return b?{s:b,d:bd,c:bc}:null;}
function atScr1135(c,h){_atV1135.set(c.x,c.y+(h||0.3),c.z).project(camera);if(_atV1135.z>1||_atV1135.z<-1)return null;
  const x=(_atV1135.x+1)/2*innerWidth,y=(1-_atV1135.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function atHide1135(el){el.classList.remove('on');AT1135.lab=null;}
function atLabel1135(){const el=$('#at1135');if(!el)return;try{if(!started||paused()||!atPlaceOk1135()||!AT1135.list.length)return atHide1135(el);
  let best=null,bd=1e9;for(const s of AT1135.list){for(let i=0;i<AT_NS1135;i++){const c=s.P.cp[i],d=Math.hypot(c.x-player.x,c.z-player.z);if(d>(s.done?6:14))continue;
      const p=atScr1135(c,s.done?0.7:0.3);if(!p)continue;const sc=d+(s.done?4:0)+(s.vis[i]&&!s.done?1.5:0);if(sc<bd){bd=sc;best={s,p,d};}}}
  if(!best)return atHide1135(el);const s=best.s,K=s.k,pct=Math.round(s.vc/AT_NS1135*100);
  el.querySelector('b').textContent=s.done?`🐜 ${K.nm} ✓`:s.vc?`🐜 개미 행렬 따라가기 ${pct}%`:'🐜 개미 행렬이 있어요';
  el.querySelector('small').textContent=s.done?K.fact:s.vc?`개미집 ${s.endN?'✓':'?'} · ${s.endF?K.carry+' ✓':'개미들이 뭘 나를까?'}`:`줄을 따라 걸어 봐요 · ${Math.max(1,Math.round(best.d))}m`;
  el.classList.toggle('ob',!!s.done);el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  /* 처음부터 화면 안으로 당겨요(v1.134.1 교훈) */
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5){el.style.left=Math.round(cx)+'px';AT1135.clampX++;}
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const vis=q=>{const e2=document.querySelector(q);if(!e2)return null;const cs=getComputedStyle(e2);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.05)return null;const r=e2.getBoundingClientRect();return r.width>1&&r.height>1?r:null;};
  const hit=(a,r)=>a.left<r.right&&r.left<a.right&&a.top<r.bottom&&r.top<a.bottom;
  {let lr0=el.getBoundingClientRect(),low=0;for(const q of ['#tl','#toast']){const r=vis(q);if(r&&hit(lr0,r))low=Math.max(low,r.bottom);}
    if(low){const top=Math.round(low+lr0.height+14);if(top>innerHeight*0.8){AT1135.hudHide++;return atHide1135(el);}el.style.top=top+'px';AT1135.moved++;lr0=el.getBoundingClientRect();
      for(const q of ['#tl','#toast']){const r=vis(q);if(r&&hit(lr0,r)){AT1135.hudHide++;return atHide1135(el);}}}}
  const lr=el.getBoundingClientRect();if(lr.bottom>innerHeight-2){AT1135.hudHide++;return atHide1135(el);}
  for(const b of document.querySelectorAll('button,[role=button]')){if(b.closest('.ov'))continue;const br=b.getBoundingClientRect();if(br.width<2||br.height<2)continue;const cs=getComputedStyle(b);if(cs.visibility==='hidden'||+cs.opacity===0||cs.display==='none'||cs.pointerEvents==='none')continue;
    if(hit(lr,br)){AT1135.hudHide++;return atHide1135(el);}}
  AT1135.lab={id:s.id,done:s.done,t:el.querySelector('b').textContent,s:el.querySelector('small').textContent};}catch(e){el.classList.remove('on');atErr1135(e);}}
setInterval(atLabel1135,200);
document.head.insertAdjacentHTML('beforeend',`<style id="at1135s">
#at1135{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(255,249,236,.94);color:#4a3420;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.18);max-width:230px;border:2px solid #d8b07a}
#at1135.on{display:block}#at1135 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#at1135 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#at1135.ob{border-color:#7cc46a}
@media (max-width:520px){#at1135{max-width:180px}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function atFriendTick1135(){try{if(typeof cmpPet198!=='function'||AT1135.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!atPlaceOk1135())return;const nr=atNear1135({undone:true});if(!nr||nr.d>18)return;
  const t=nr.s.k.rare?`${p.nm}: 저기 풀줄기에 개미들이 줄지어 올라가! 뭐 하는 걸까? 🐜`:`${p.nm}: 저기 개미들이 줄지어 가! 어디로 가는지 따라가 보자 🐜`;
  if(cmpSay198(t,5)){AT1135.saidD=dstr();AT1135.n.say++;AT1135.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){atErr1135(e);}}
setInterval(atFriendTick1135,900);
A13('at4',3,'개미 박사','개미 행렬을 끝까지 따라가 개미가 나르는 먹이 3가지와 진딧물 목장 보기',()=>atKinds1135(),ATK1135.length,{c:120,s:3},'개미 박사');
/* 길잡이 */
function atAim1135(s){let nr;if(s){let bd=1e9,bc=null;s.P.cp.forEach((c,i)=>{if(s.vis[i])return;const d=Math.hypot(c.x-player.x,c.z-player.z);if(d<bd){bd=d;bc=c;}});nr=bc?{s,d:bd,c:bc}:null;}
  else nr=atNear1135({undone:true,unvisited:true});if(!nr)return null;const c=nr.c;
  player.yaw=Math.atan2(-(c.x-player.x),-(c.z-player.z));player.pitch=Math.max(-0.7,Math.min(0.2,Math.atan2(c.y+0.1-camera.position.y,Math.max(0.5,nr.d))+0.1));return nr;}
{const _go1135=goGo1300;goGo1300=function(go){if(go==='at1135'){$('#quest').classList.remove('on');G1300.go++;AT1135.n.go++;
  try{const nr=atAim1135();toast(nr?`🐜 저 땅을 봐요! 약 ${Math.max(1,Math.round(nr.d))}m 앞에 개미 행렬이 있어요`:'🐜 낮에 숲 땅바닥을 잘 살펴봐요. 줄지어 가는 개미들이 있을 거예요',2.8);}catch(e){atErr1135(e);}return;}
  return _go1135.apply(this,arguments);};}
{const _g1135=goals1300;goals1300=function(){const G=_g1135.apply(this,arguments);try{
  if(atPlaceOk1135()&&!atBonusToday1135()&&!G.some(g=>g.k==='at1135')){const nr=atNear1135({undone:true});if(nr&&nr.d<45){const n=atToday1135();
    const it={k:'at1135',t:`🐜 개미 행렬 ${n}/${AT_GOAL1135}`,sub:`행렬을 끝까지 따라가 봐요 · 먹이 ${atKinds1135()}/${ATK1135.length}`,r:Math.min(0.99,n/AT_GOAL1135),rw:`🪙${AT_RW1135} ✨1`,btn:'개미 행렬 찾기',go:'at1135'};
    let i=-1;for(const k of ['wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){atErr1135(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{AT1135:{get:()=>AT1135,configurable:true},atSpawn1135:{value:atSpawn1135,configurable:true},atClear1135:{value:atClear1135,configurable:true},
  atFrame1135:{value:atFrame1135,configurable:true},atN1135:{value:atN1135,configurable:true},atKinds1135:{value:atKinds1135,configurable:true},atToday1135:{value:atToday1135,configurable:true},
  atNear1135:{value:atNear1135,configurable:true},atAim1135:{value:atAim1135,configurable:true},atLabel1135:{value:atLabel1135,configurable:true},atScr1135:{value:atScr1135,configurable:true},
  atDone1135:{value:atDone1135,configurable:true},atPlaceOk1135:{value:atPlaceOk1135,configurable:true},atFriend1135:{value:atFriendTick1135,configurable:true},ATK1135:{value:ATK1135,configurable:true}});}catch(e){}}
