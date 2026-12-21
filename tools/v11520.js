/* ================= v1.152 애벌레 먹이 맞히기 (나비마다 먹는 잎 고르기, C4) + 관찰 자리가 길·활주로 피하기 =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 8~15m에 잎을 다 먹어 버린 줄기가 생기고(한 번에 하나) 그 위에 배고픈 애벌레가 있어요.
   - 4m 안에 가면 이름표가 '🍃 애벌레에게 잎 주기' 버튼이 돼요. 누르면 잎 카드 3장이 나오고, 이 애벌레가 먹는 잎을 고르면 돼요(새 놀이: 먹이 짝 맞히기).
     틀리면 카드가 흔들리고 '이 잎은 안 먹어요', 두 번 틀리면 맞는 카드가 반짝여요. 맞히면 줄기에 그 잎이 생기고 애벌레가 냠냠 먹은 뒤 조금 커져요.
   - 애벌레 4가지: 배추흰나비(배추 잎), 호랑나비(귤나무 잎), 산호랑나비(당근 잎), 아주 가끔(약 10%) 꼬리명주나비(쥐방울덩굴 잎).
   - 처음 먹인 애벌레는 🪙15, 오늘 2마리면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🐛 애벌레 먹이 n/2'·'애벌레 찾기', 업적 '애벌레 박사'(4가지, 🪙120 ✨3, 칭호).
   - 품질: 웅덩이·연못·벌통·애벌레 줄기는 흙길·활주로(아스팔트·흰 줄)·마을·캠프를 피하고, 개미 행렬은 활주로·마을·캠프를 피해요(v1.150 연못이 활주로에 걸치던 것).
   - 저장: 형식 v13 그대로. save.trk.cp1152 {k:{종류:처음 먹인 날},c:{종류:먹인 수},N,d,n,b,w(틀린 수)}는 맞혔을 때·틀렸을 때만 써요.
*/
/* ---------- 관찰 자리가 길·활주로·마을·캠프 피하기 ---------- */
const RW1152={n:{rw:0,path:0,vil:0}};
function rwHit1152(x,z,m){try{if(typeof AIR==='undefined'||!AIR||!W.plane)return false;const ax=W.plane.x,az=W.plane.z,ry=Math.atan2(-ax,-az),cs=Math.cos(ry),sn=Math.sin(ry);
  const dx=x-ax,dz=z-az,lx=dx*cs-dz*sn,lz=dx*sn+dz*cs;/* 활주로: 가로 ±2.6(등불)·세로 -16.2~8.2, 바람 자루 (4,2) */
  if(Math.abs(lx)<2.9+m&&lz>-16.4-m&&lz<8.4+m)return true;if(Math.hypot(lx-4,lz-2)<0.6+m)return true;return false;}catch(e){return false;}}
function spotClear1152(x,z,R,o){o=o||{};try{if(rwHit1152(x,z,R+0.8)){RW1152.n.rw++;return false;}
  if(!o.noPath&&typeof pathDist==='function'&&typeof PATHS!=='undefined'&&PATHS&&PATHS.length&&pathDist(x,z)<R+1.6){RW1152.n.path++;return false;}
  if(typeof VIL!=='undefined'&&VIL&&Math.hypot(x-VIL.x,z-VIL.z)<R+12){RW1152.n.vil++;return false;}
  if(typeof CAMP!=='undefined'&&CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<R+7){RW1152.n.vil++;return false;}return true;}catch(e){return true;}}
{const wrap=(nm,get,set,o)=>{try{const f=get();if(typeof f!=='function')return;set(function(x,z,R){/* 개미 행렬의 '느슨하게 다시'(3번째 인자 true)는 예전처럼 물만 피해요 */if(!(o&&o.loose&&R===true)&&!spotClear1152(x,z,typeof R==='number'?R:(o&&o.R)||0.6,o))return false;return f.apply(this,arguments);});}catch(e){}};
  wrap('ws',()=>wsGroundOk1142,f=>{wsGroundOk1142=f;});wrap('pd',()=>pdGroundOk1138,f=>{pdGroundOk1138=f;},{R:1.2});
  wrap('at',()=>atGroundOk1135,f=>{atGroundOk1135=f;},{R:0.3,noPath:1,loose:1});wrap('df',()=>dfGroundOk1144,f=>{dfGroundOk1144=f;});
  wrap('db',()=>dbGroundOk1146,f=>{dbGroundOk1146=f;});wrap('bw',()=>bwGroundOk1148,f=>{bwGroundOk1148=f;});wrap('fg',()=>fgGroundOk1150,f=>{fgGroundOk1150=f;});}
/* ---------- 애벌레 먹이 맞히기 ---------- */
const CP1152={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,pan:null,hudHide:0,hidWhy:'',why:'',fr:0,pass:0,
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,open:0,wrong:0,ok:0,pick:0,tap:0,move:0,pan:0,eat:0,hint:0}};
const CP_SC1152=1.9,CP_GOAL1152=2,CP_RW1152=30,CP_NEW1152=15,CP_NEAR1152=4,CP_OKMS1152=1800,CP_EATMS1152=3200,CP_SEG1152=9;
/* 잎 5가지(솔잎은 아무도 안 먹는 잎) */
const CPL1152=[{id:'cab',nm:'배추 잎',col:0x9fd06a},{id:'cit',nm:'귤나무 잎',col:0x2f7a2a},{id:'car',nm:'당근 잎',col:0x4f9a34},{id:'ari',nm:'쥐방울덩굴 잎',col:0x5a9a3a},{id:'pin',nm:'솔잎',col:0x2e5a2a}];
const CPLI1152={};for(const l of CPL1152)CPLI1152[l.id]=l;
const CPK1152=[
  {id:'cabw',nm:'배추흰나비 애벌레',bf:'배추흰나비',w:4,leaf:'cab',body:0x5f9e34,belly:0x7fb44a,line:0xe8d84a,sz:0.82,
    fact:'배추흰나비 애벌레는 배추·무·양배추 같은 잎만 먹어요. 몸이 잎과 같은 초록색이라 새 눈에 잘 안 띄어요.'},
  {id:'swal',nm:'호랑나비 애벌레',bf:'호랑나비',w:3,leaf:'cit',body:0x6fae3a,belly:0x9ccc6a,band:0x3a3a22,eye:1,sz:1.05,
    fact:'호랑나비 애벌레는 귤나무·산초나무 잎을 먹어요. 건드리면 머리 뒤에서 주황색 냄새뿔을 쏙 내밀어요.'},
  {id:'yswal',nm:'산호랑나비 애벌레',bf:'산호랑나비',w:3,leaf:'car',body:0x8ccf4a,belly:0xb4de7a,band:0x1c1c1c,dot:0xf08a2a,sz:1.0,
    fact:'산호랑나비 애벌레는 당근·미나리 같은 잎을 먹어요. 초록 몸에 까만 줄과 주황 점이 있어요.'},
  {id:'tail',nm:'꼬리명주나비 애벌레',bf:'꼬리명주나비',w:0,rare:1,leaf:'ari',body:0x2a2420,belly:0x3a302a,spike:0xf08a2a,sz:0.9,
    fact:'꼬리명주나비 애벌레는 쥐방울덩굴 잎만 먹어요. 쥐방울덩굴이 사라지면 이 나비도 못 보게 돼서 함께 지켜 줘야 해요.'}];
const CPI1152={};for(const k of CPK1152)CPI1152[k.id]=k;
function cpErr1152(e){if(!CP1152.err){CP1152.err=String(e&&e.stack||e);console.warn('cp1152',e);}}
function cpRec1152(){try{const s=save.trk&&save.trk.cp1152;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function cpKinds1152(){const r=cpRec1152();if(!r||!r.k||typeof r.k!=='object')return 0;return CPK1152.filter(k=>r.k[k.id]).length;}
function cpN1152(){const r=cpRec1152();return (r&&+r.N)||0;}
function cpToday1152(){const r=cpRec1152();return r&&r.d===dstr()?(+r.n||0):0;}
function cpBonusToday1152(){const r=cpRec1152();return !!(r&&r.b===dstr());}
function cpKnown1152(id){const r=cpRec1152();return !!(r&&r.k&&r.k[id]);}
function cpPlaceOk1152(){try{return csPlaceOk1126();}catch(e){return false;}}
function cpMs1152(){return performance.now();}
function cpHex1152(c){return '#'+(c>>>0).toString(16).padStart(6,'0');}
function cpPickK1152(o){if(o&&o.kind&&CPI1152[o.kind])return CPI1152[o.kind];
  const rareP=cpKnown1152('tail')?0.07:cpN1152()>=6?0.2:0.1;if(Math.random()<rareP)return CPI1152.tail;
  let tot=0;for(const k of CPK1152)tot+=k.w;let r=Math.random()*tot;for(const k of CPK1152){if(!k.w)continue;r-=k.w;if(r<=0)return k;}return CPK1152[0];}
function cpGroundOk1152(x,z,R){try{if(!wsGroundOk1142(x,z,R))return false;for(const f of [()=>FG1150.list,()=>DF1144.list,()=>DB1146.list,()=>BW1148.list])try{for(const s of f())if(s.P&&Math.hypot(s.P.x-x,s.P.z-z)<R+(s.R||1)+3)return false;}catch(e){}return true;}catch(e){return true;}}
/* 다른 웅덩이·연못도 애벌레 줄기를 피해요 */
{const _wg1152=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1152.apply(this,arguments))return false;try{for(const s of CP1152.list)if(Math.hypot(s.P.x-x,s.P.z-z)<(R||1)+3)return false;}catch(e){}return true;};}
/* 애벌레(앞 = -x, 줄기 위에 엎드려 있어요). 마디 9개 — 마디마다 움직여 꿈틀꿈틀 */
function cpBug1152(K){const S=K.sz,g=new T.Group(),ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),cone=wsMat1142('cp_cone',()=>new T.ConeGeometry(1,1,6)),segs=[];
  const bm=wsLam1142(K.body),lm=wsLam1142(K.belly);
  for(let i=0;i<CP_SEG1152;i++){const sg=new T.Group(),u=i/(CP_SEG1152-1),r=(i===0?0.04:0.046-Math.max(0,u-0.6)*0.04)*S;
    const b=new T.Mesh(ball,i===0?wsLam1142(0x3a3020):bm);b.scale.set(r*0.95,r,r);sg.add(b);
    const fo=new T.Mesh(ball,lm);fo.scale.set(r*0.7,r*0.35,r*0.85);fo.position.y=-r*0.65;sg.add(fo);
    if(i>0&&K.line){const l=new T.Mesh(ball,wsLam1142(K.line));l.scale.set(r*0.4,r*0.18,r*0.2);for(const sd of [1,-1]){const q=l.clone();q.position.set(0,-r*0.1,sd*r*0.92);sg.add(q);}}
    if(i>0&&K.band&&(K.dot?true:i===3)){const bd=new T.Mesh(ball,wsLam1142(K.band));bd.scale.set(r*0.28,r*1.04,r*1.04);bd.position.y=0.002*S;sg.add(bd);
      if(K.dot)for(const sd of [1,-1]){const d=new T.Mesh(ball,wsLam1142(K.dot));d.scale.setScalar(r*0.22);d.position.set(0,r*0.62,sd*r*0.62);sg.add(d);}}
    if(K.eye&&i===2)for(const sd of [1,-1]){const w=new T.Mesh(ball,wsLam1142(0xf4f0e0));w.scale.setScalar(r*0.34);w.position.set(-r*0.2,r*0.55,sd*r*0.6);sg.add(w);const p=new T.Mesh(ball,wsLam1142(0x141414));p.scale.setScalar(r*0.18);p.position.set(-r*0.3,r*0.64,sd*r*0.68);sg.add(p);}
    if(K.spike&&i>0)for(const sd of [1,-1]){const c=new T.Mesh(cone,wsLam1142(K.spike));c.scale.set(r*0.22,r*0.9,r*0.22);c.position.set(0,r*0.95,sd*r*0.45);c.rotation.x=-sd*0.5;sg.add(c);}
    if(i===0)for(const sd of [1,-1]){const e=new T.Mesh(ball,wsLam1142(0x0c0c0c));e.scale.setScalar(r*0.16);e.position.set(-r*0.7,r*0.3,sd*r*0.45);sg.add(e);}
    sg.position.x=-0.2*S+i*0.05*S;sg.userData.bx=sg.position.x;g.add(sg);segs.push(sg);}
  return {g,segs};}
/* 먹일 잎(줄기 끝, 애벌레 머리 앞) */
function cpLeaf1152(L){const g=new T.Group(),disc=wsMat1142('disc',()=>new T.CircleGeometry(1,32));
  const mat=wsMat1142('cplf'+L.id,()=>new T.MeshLambertMaterial({color:L.col,side:T.DoubleSide}));
  if(L.id==='car'){for(let i=0;i<7;i++){const m=new T.Mesh(disc,mat);m.scale.set(0.018,0.05,1);const a=-1.1+i*0.37;m.position.set(Math.sin(a)*0.05,0.05+Math.cos(a)*0.05,0);m.rotation.z=-a;g.add(m);}}
  else{const m=new T.Mesh(disc,mat);if(L.id==='cab')m.scale.set(0.11,0.1,1);else if(L.id==='ari')m.scale.set(0.085,0.09,1);else m.scale.set(0.11,0.055,1);m.position.y=0.07;g.add(m);
    const v=new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1)),wsLam1142(0xe8f4d8));v.scale.set(0.004,0.12,0.004);v.position.set(0,0.06,0.002);g.add(v);}
  return g;}
function cpSpawn1152(o){o=o||{};try{if(!cpPlaceOk1152()&&!o.force)return null;if(CP1152.list.length>=(o.cap||1)&&!o.force)return null;
  const K=cpPickK1152(o),PR=0.6;let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist:R(8,15),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(cpGroundOk1152(x,z,PR)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){CP1152.n.fail++;return null;}
  P.y=heightAt(P.x,P.z);const toMe=Math.atan2(player.z-P.z,player.x-P.x);
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);grp.rotation.y=Math.PI/2-toMe;grp.scale.setScalar(CP_SC1152);/* 로컬 +z = 나를 봄, 횃대는 로컬 x 방향(옆에서 본 애벌레) */
  /* 잎을 다 먹은 줄기(합친 기하) */
  {const root=new T.Group(),st=[],stub=[],gr=[],box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1)),ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6));
    const add=(arr,sx,sy,sz,x,y,z,rx,rz)=>{const m=new T.Mesh(box);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.rotation.set(rx||0,0,rz||0);root.add(m);arr.push(m);return m;};
    add(st,0.03,0.56,0.03,0,0.28,0);add(st,0.8,0.026,0.026,0,0.55,0);add(st,0.02,0.26,0.02,-0.1,0.38,0.06,0.3,0.5);add(st,0.02,0.24,0.02,0.11,0.36,-0.05,-0.3,-0.55);add(st,0.018,0.18,0.018,0.04,0.2,0.08,0.6,0);
    add(st,0.022,0.2,0.022,0.01,0.64,0,0,-0.12);
    /* 먹다 남은 반쪽 잎(애벌레가 다 갉아 먹었어요) */
    const half=wsMat1142('cp_half',()=>new T.CircleGeometry(1,12,0,Math.PI));
    for(const [x,y,z,sc,rz,ry] of [[-0.42,0.58,0,0.09,0.5,0.3],[0.43,0.57,0.02,0.08,-0.6,-0.4],[-0.17,0.5,0.12,0.07,0.9,0.8],[0.18,0.47,-0.1,0.075,-0.9,-0.6],[0.0,0.74,0,0.08,0.2,1.2],[0.03,0.72,0.02,0.07,-0.7,-0.3],[0.06,0.3,0.14,0.07,-1.1,0.4],[-0.05,0.24,-0.08,0.06,1.0,2.0]]){const m=new T.Mesh(half);m.scale.set(sc,sc*0.8,1);m.position.set(x,y,z);m.rotation.set(0,ry,rz);root.add(m);stub.push(m);}
    for(let i=0;i<10;i++){const a=R(0,6.28),r=R(0.08,0.32),h=R(0.12,0.26);add(gr,0.012,h,0.012,Math.cos(a)*r,h/2-0.01,Math.sin(a)*r,R(-0.25,0.25),R(-0.25,0.25));}
    const g1=wsMerge1142(st,root),g2=wsMerge1142(stub,root),g3=wsMerge1142(gr,root);grp.add(new T.Mesh(g1,wsLam1142(0x6a7a3a)));grp.add(new T.Mesh(g2,wsMat1142('cplv',()=>new T.MeshLambertMaterial({color:0x86ac48,side:T.DoubleSide}))));grp.add(new T.Mesh(g3,wsLam1142(0x5c8f3a)));grp.userData.own=[g1,g2,g3];}
  const bug=cpBug1152(K);bug.g.position.set(0.06,0.563+0.046*K.sz,0);grp.add(bug.g);
  const s={id:++CP1152.id,k:K,P,R:PR,grp,bug,leaf:null,eat:null,done:false,born:now,st:'idle',ch:null,wrong:0,wrongNow:0,hint:false,shake:null,untilMs:0,dmin:1e9,grow:1};
  scene.add(grp);CP1152.list.push(s);CP1152.n.spawn++;cpAnim1152(s,0);return s;}catch(e){cpErr1152(e);return null;}}
function cpAnim1152(s,dt){const t=cpMs1152()/1000,eating=s.eat&&!s.eat.end,b=s.bug;
  /* 꿈틀: 몸 뒤에서 앞으로 혹이 지나가요(먹을 땐 머리만 끄덕) */
  for(let i=0;i<b.segs.length;i++){const sg=b.segs[i];let y=0,x=sg.userData.bx;
    if(eating){if(i<=1)y=Math.abs(Math.sin(t*9))*0.016*s.k.sz;}else{const w=Math.sin(t*2.6-i*0.75);y=Math.max(0,w)*0.022*s.k.sz;x+=Math.max(0,w)*0.006;}
    sg.position.y=y;sg.position.x=x;}
  b.g.scale.setScalar(s.grow);
  if(s.eat){const p=Math.min(1,(cpMs1152()-s.eat.t0)/CP_EATMS1152);if(s.leaf){const k=Math.max(0.12,1-Math.floor(p*7)/7);s.leaf.scale.set(1.5*k,1.5,1.5);s.leaf.position.x=s.leafX-(1-k)*0.06;s.leaf.visible=p<1;}
    if(p>=1&&!s.eat.end){s.eat.end=true;s.grow=1.15;CP1152.n.eat++;try{cBurst('spark',{x:s.P.x,y:s.P.y+1.2,z:s.P.z},10,0.6);}catch(e){}}}}
/* 잎 카드 3장 고르기 */
function cpChoices1152(K){const others=CPL1152.filter(l=>l.id!==K.leaf).map(l=>l.id);for(let i=others.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  const a=[K.leaf,others[0],others[1]];for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function cpOpen1152(s,o){o=o||{};try{if(!s||s.done||paused())return false;if(s.st==='choose')return false;
  s.ch=o.ch?o.ch.slice():cpChoices1152(s.k);s.wrongNow=0;s.hint=false;s.shake=null;s.st='choose';CP1152.n.open++;CP1152.last='open';cpPanel1152(true);return true;}catch(e){cpErr1152(e);return false;}}
function cpRecFix1152(){const td=dstr(),o=cpRec1152()||{k:{},c:{},N:0,n:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.cp1152=o;return o;}
function cpPick1152(s,id){try{if(!s||s.st!=='choose'||!CPLI1152[id])return null;CP1152.n.pick++;
  if(id===s.k.leaf){s.st='ok';s.untilMs=cpMs1152()+CP_OKMS1152;s.shake=null;s.hint=false;CP1152.n.ok++;try{sfx('tap');}catch(e){}cpDone1152(s);cpPanel1152(true);return true;}
  s.wrong++;s.wrongNow++;CP1152.n.wrong++;s.shake={id,until:cpMs1152()+650};if(s.wrongNow>=2&&!s.hint){s.hint=true;CP1152.n.hint++;}
  try{const o=cpRecFix1152();o.w=(+o.w||0)+1;persist();}catch(e){}try{sfx('miss');}catch(e){}cpPanel1152(true);return false;}catch(e){cpErr1152(e);return null;}}
function cpReset1152(s){if(!s.done){s.st='idle';s.ch=null;}else s.st='done';cpPanel1152(true);}
function cpDrop1152(s){try{scene.remove(s.grp);for(const g of (s.grp.userData.own||[]))g.dispose();}catch(e){}const i=CP1152.list.indexOf(s);if(i>=0)CP1152.list.splice(i,1);cpPanel1152(true);}
function cpClear1152(){for(const s of CP1152.list.slice())cpDrop1152(s);CP1152.next=0;}
function cpDone1152(s){if(s.done)return;s.done=true;CP1152.n.done++;const K=s.k,L=CPLI1152[K.leaf],o=cpRecFix1152(),td=dstr(),isNew=!o.k[K.id];
  /* 줄기 끝에 그 잎이 생기고 냠냠 */
  try{const lf=cpLeaf1152(L);lf.position.set(-0.36,0.45,0);lf.scale.setScalar(1.5);lf.rotation.y=0.25;s.leafX=-0.36;s.grp.add(lf);s.leaf=lf;s.eat={t0:cpMs1152()+1500};setTimeout(()=>{try{sfx('eat');}catch(e){}},1600);/* 창이 닫힐 즈음 먹기 시작 */}catch(e){cpErr1152(e);}
  if(isNew){o.k[K.id]=td;CP1152.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;const kinds=cpKinds1152();let c=isNew?CP_NEW1152:0,sd=0;
  let msg=isNew?`🐛 냠냠! ${K.nm}는 ${L.nm}을 먹어요 🪙${CP_NEW1152} · 애벌레 ${kinds}/${CPK1152.length}`:`🐛 냠냠! ${K.nm} · 오늘 ${Math.min(o.n,CP_GOAL1152)}/${CP_GOAL1152}`;
  if(o.n>=CP_GOAL1152&&o.b!==td){o.b=td;CP1152.n.bonus++;c+=CP_RW1152;sd=1;msg=`🐛 오늘 애벌레 ${CP_GOAL1152}마리 배불리 먹였어요! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  try{sfx(isNew||sd?'rare':'ok');}catch(e){}
  toast(msg,isNew||sd?3:2);CP1152.last=msg;CP1152.next=Math.max(CP1152.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('cp1152','🐛 나비마다 애벌레가 먹는 식물이 정해져 있어요. 그래서 엄마 나비는 꼭 그 식물을 찾아 잎 뒤에 알을 낳아요!');}catch(e){}},3400);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function cpFrame1152(dt){try{CP1152.fr++;if(!started)return;const ok=cpPlaceOk1152();
  if(CP1152.reg!==(REG&&REG.id)){CP1152.reg=REG&&REG.id;CP1152.next=now+R(55,90);}
  if(ok&&!isNight&&!CP1152.noAuto&&now>CP1152.next&&!CP1152.list.length){const s=cpSpawn1152();CP1152.next=now+(s?R(90,150):10);}
  const P0=paused(),ms=cpMs1152();
  for(const s of CP1152.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){cpDrop1152(s);continue;}
    const vis=ok&&!isNight;s.grp.visible=vis;if(!vis){if(s.st==='choose')cpReset1152(s);if(s.st==='ok')s.st='done';continue;}
    if(s.st==='choose'&&(P0||d>CP_NEAR1152+3))cpReset1152(s);
    if(s.st==='ok'&&(ms>s.untilMs||P0||d>CP_NEAR1152+6)){s.st='done';cpPanel1152(true);}
    if(s.shake&&ms>s.shake.until){s.shake=null;cpPanel1152(true);}
    if(d<50)cpAnim1152(s,dt);}}catch(e){cpErr1152(e);}}
{const _uf1152=updFx;updFx=function(dt,t){const o=_uf1152.apply(this,arguments);cpFrame1152(dt);return o;};}
{const _br1152=buildRegion;buildRegion=function(){cpClear1152();CP1152.reg=null;return _br1152.apply(this,arguments);};}
/* ---------- 카드 그림(64×50) ---------- */
function cpLeafSvg1152(id){let s='<rect x="0" y="0" width="64" height="50" rx="8" fill="#eef6e4"/>';
  if(id==='cab'){s+='<path d="M32 46 C12 44 6 24 16 13 C24 4 40 4 48 13 C58 24 52 44 32 46Z" fill="#a6d672" stroke="#6fa040" stroke-width="1.2"/><path d="M16 22 Q20 18 18 13 M46 22 Q44 17 47 13 M12 32 Q16 30 14 26 M52 32 Q48 29 51 26" stroke="#c8e6a0" stroke-width="1" fill="none"/>'+
    '<path d="M32 46 L32 10 M32 34 L20 24 M32 34 L44 24 M32 24 L23 15 M32 24 L41 15" stroke="#f4fae8" stroke-width="2" fill="none" stroke-linecap="round"/>';}
  else if(id==='cit'){s+='<path d="M8 33 L14 31 L10 37 Z" fill="#3c8a34"/><path d="M13 31 Q30 6 56 20 Q36 46 13 31Z" fill="#2f7a2a" stroke="#1e5a1e" stroke-width="1"/><path d="M13 31 Q34 24 56 20" stroke="#8cc070" stroke-width="1.3" fill="none"/>'+
    '<ellipse cx="34" cy="19" rx="8" ry="2.4" fill="#ffffff" opacity=".25" transform="rotate(-22 34 19)"/>';}
  else if(id==='car'){s+='<path d="M32 47 Q31 28 33 6" stroke="#3f7a2a" stroke-width="2" fill="none"/>';
    for(let i=0;i<6;i++){const y=40-i*6,l=13-i*1.5;for(const sd of [1,-1]){const x2=32+sd*l,y2=y-5;s+=`<path d="M32 ${y} Q${32+sd*l*0.5} ${y-1} ${x2} ${y2}" stroke="#4f9a34" stroke-width="1.4" fill="none"/>`;
      for(let k=1;k<=3;k++){const px=32+sd*l*k/3.4,py=y-k*1.6;s+=`<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="2.4" ry="1.1" fill="#5aaa3c" transform="rotate(${sd*-40} ${px.toFixed(1)} ${py.toFixed(1)})"/>`;}}}
    s+='<ellipse cx="33" cy="6" rx="2.6" ry="1.4" fill="#5aaa3c"/>';}
  else if(id==='ari'){s+='<path d="M32 47 L32 40" stroke="#4a7a2a" stroke-width="2"/><path d="M32 41 C30 36 20 37 15 30 C9 21 16 9 26 12 C29 13 31 15 32 18 C33 15 35 13 38 12 C48 9 55 21 49 30 C44 37 34 36 32 41Z" fill="#5a9a3a" stroke="#3a6a24" stroke-width="1" transform="rotate(180 32 26)"/>'+
    '<path d="M32 36 L32 13 M32 24 L22 17 M32 24 L42 17" stroke="#9ccc7a" stroke-width="1.2" fill="none" transform="rotate(180 32 26)"/>';}
  else{s+='<path d="M30 44 L32 38 L34 44 Z" fill="#8a6a3a"/>';for(let i=0;i<9;i++){const a=-1.25+i*0.31,x=32+Math.sin(a)*30,y=40-Math.cos(a)*30;s+=`<path d="M32 40 L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${i%2?'#2e5a2a':'#3a6e30'}" stroke-width="1.6" stroke-linecap="round"/>`;}}
  return `<svg viewBox="0 0 64 50" aria-hidden="true">${s}</svg>`;}
function cpBugSvg1152(K){const bc=cpHex1152(K.body);let s='<path d="M4 28 L116 28" stroke="#7a8a4a" stroke-width="3" stroke-linecap="round"/>';
  for(let i=CP_SEG1152-1;i>=0;i--){const x=22+i*10,r=i===0?8:9-Math.max(0,i/(CP_SEG1152-1)-0.6)*7,y=27-r+1;
    s+=`<circle cx="${x}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${i===0?'#3a3020':bc}"/>`;
    if(i>0&&K.line)s+=`<ellipse cx="${x}" cy="${(y+r*0.45).toFixed(1)}" rx="${(r*0.45).toFixed(1)}" ry="1" fill="${cpHex1152(K.line)}"/>`;
    if(i>0&&K.band&&(K.dot?true:i===3)){s+=`<rect x="${x-1.6}" y="${(y-r).toFixed(1)}" width="3.2" height="${(r*2).toFixed(1)}" fill="${cpHex1152(K.band)}" rx="1.4"/>`;if(K.dot)s+=`<circle cx="${x}" cy="${(y-r*0.55).toFixed(1)}" r="1.5" fill="${cpHex1152(K.dot)}"/>`;}
    if(K.eye&&i===2)s+=`<circle cx="${x-1}" cy="${(y-r*0.4).toFixed(1)}" r="2.6" fill="#f4f0e0"/><circle cx="${x-1.6}" cy="${(y-r*0.4).toFixed(1)}" r="1.3" fill="#141414"/>`;
    if(K.spike&&i>0)s+=`<path d="M${x-2} ${(y-r+1).toFixed(1)} L${x} ${(y-r-5).toFixed(1)} L${x+2} ${(y-r+1).toFixed(1)}Z" fill="${cpHex1152(K.spike)}"/>`;}
  s+='<circle cx="17" cy="20" r="1.4" fill="#0c0c0c"/>';
  return `<svg viewBox="0 0 120 34" aria-hidden="true">${s}</svg>`;}
document.body.insertAdjacentHTML('beforeend','<div id="cp1152p" role="dialog" aria-label="애벌레 먹이 고르기"><button type="button" class="x" aria-label="닫기">✕</button><b></b><small></small><div class="pr"></div><div class="cs"></div></div>');
function cpPanS1152(){for(const s of CP1152.list)if(s.st==='choose'||s.st==='ok')return s;return null;}
function cpPanel1152(force){const el=$('#cp1152p');if(!el)return;try{const s=cpPanS1152();
  if(!s||!started||paused()){if(el.classList.contains('on')){el.classList.remove('on');CP1152.pan=null;}return;}
  const sh=s.shake&&cpMs1152()<s.shake.until?s.shake.id:'';
  const key=s.id+'|'+s.st+'|'+s.hint+'|'+sh+'|'+(s.ch?s.ch.join(','):'')+'|'+innerWidth+'x'+innerHeight;
  if(force||el.dataset.k!==key||!el.classList.contains('on')){el.dataset.k=key;CP1152.n.pan++;
    const B=el.querySelector('b'),Sm=el.querySelector('small'),Pr=el.querySelector('.pr'),C=el.querySelector('.cs'),K=s.k,L=CPLI1152[K.leaf];
    if(C.dataset.id!==s.id+'|'+(s.ch?s.ch.join(','):'')){C.dataset.id=s.id+'|'+(s.ch?s.ch.join(','):'');
      C.innerHTML=(s.ch||[]).map(id=>`<button type="button" data-l="${id}" aria-label="${CPLI1152[id].nm}">${cpLeafSvg1152(id)}<span>${CPLI1152[id].nm}</span><i>✓</i></button>`).join('');}
    if(Pr.dataset.k!==K.id){Pr.dataset.k=K.id;Pr.innerHTML=cpBugSvg1152(K)+`<span>${K.nm}</span>`;}
    el.dataset.st=s.st;
    if(s.st==='ok'){B.textContent=`🎉 냠냠! ${L.nm}을 잘 먹어요`;Sm.textContent=`${K.bf} 애벌레가 좋아하는 잎이에요`;}
    else if(sh){B.textContent='🙅 이 잎은 안 먹어요';Sm.textContent=s.hint?'반짝이는 잎을 줘 봐요':'다른 잎을 골라 봐요';}
    else{B.textContent='🐛 무슨 잎을 먹을까요?';Sm.textContent=s.wrong?'나비마다 먹는 잎이 정해져 있어요':`${K.bf}가 될 애벌레예요. 좋아하는 잎을 줘요`;}
    for(const b of C.querySelectorAll('button[data-l]')){const id=b.dataset.l;b.classList.toggle('ok',s.st==='ok'&&id===K.leaf);b.classList.toggle('no',id===sh);b.classList.toggle('hint',!!s.hint&&id===K.leaf&&s.st==='choose');}
    const wasOn=el.classList.contains('on'),pk=s.id+'|'+(s.ch?s.ch.join(''):'')+'|'+innerWidth+'x'+innerHeight;el.classList.add('on');
    if(!wasOn||el.dataset.pk!==pk){el.dataset.pk=pk;el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';cpPlacePan1152(el);}}
  CP1152.pan={id:s.id,st:s.st,ch:s.ch?s.ch.slice():null,hint:s.hint,sh};}catch(e){cpErr1152(e);}}
function cpPlacePan1152(el){const keep=LB_OBS1144.slice();let pl=null;try{LB_OBS1144.length=0;LB_OBS1144.push('#tl','#joy');pl=lbPlace1144(el,{});}catch(e){}finally{LB_OBS1144.length=0;LB_OBS1144.push(...keep);}
  if(!pl||!pl.ok){el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';try{pl=lbPlace1144(el,{});}catch(e){}}
  CP1152.pass=pl&&pl.ok?(pl.pass||0):-1;CP1152.why=pl&&!pl.ok?pl.why:'';if(pl&&pl.moved)CP1152.n.move++;}
setInterval(cpPanel1152,100);
{const el=$('#cp1152p');
  el.addEventListener('pointerdown',e=>{try{e.stopPropagation();const s=cpPanS1152();if(!s)return;
    if(e.target.closest('button.x')){e.preventDefault();cpReset1152(s);return;}
    const b=e.target.closest('button[data-l]');if(b&&s.st==='choose'){e.preventDefault();cpPick1152(s,b.dataset.l);}}catch(x){cpErr1152(x);}});
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup','wheel'])el.addEventListener(k,e=>e.stopPropagation());}
/* ---------- 줄기 이름표 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="cp1152" role="group" aria-label="배고픈 애벌레"><b></b><small></small></div>');
try{LB_OBS1144.push('#cp1152.on','#cp1152p.on');}catch(e){}
const _cpV1152=new T.Vector3();
function cpNear1152(o){o=o||{};let b=null,bd=1e9;for(const s of CP1152.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function cpScr1152(s,h){_cpV1152.set(s.P.x,s.P.y+(h||1),s.P.z).project(camera);if(_cpV1152.z>1||_cpV1152.z<-1)return null;
  const x=(_cpV1152.x+1)/2*innerWidth,y=(1-_cpV1152.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function cpHide1152(el){el.classList.remove('on','tap');CP1152.lab=null;}
function cpLabel1152(){const el=$('#cp1152');if(!el)return;try{if(!started||paused()||!cpPlaceOk1152()||!CP1152.list.length||isNight||cpPanS1152())return cpHide1152(el);
  let best=null,bd=1e9;for(const s of CP1152.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?10:22))continue;if(s.eat&&!s.eat.end)continue;/* 냠냠 먹는 동안은 이름표가 애벌레를 가리지 않게 */let p=null;for(const h of (s.done?[2.0,1.8,1.6]:d<4?[1.6,1.4,1.25]:[1.7,1.4]))if((p=cpScr1152(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return cpHide1152(el);const s=best.s,K=s.k,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent=`🐛 ${K.nm} ✓`;Sm.textContent=K.fact;}
  else if(best.d<CP_NEAR1152){st='tap';B.textContent=s.wrong?'🍃 다시 잎 주기':'🍃 애벌레에게 잎 주기';Sm.textContent='배고픈 애벌레예요. 무슨 잎을 먹을까요?';}
  else{st='far';B.textContent='🐛 줄기에 애벌레가 있어요';Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5)el.style.left=Math.round(cx)+'px';
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const pl=lbPlace1144(el,{});CP1152.pass=pl.pass||0;if(pl.moved)CP1152.n.move++;
  if(!pl.ok){CP1152.hudHide++;CP1152.hidWhy='ob:'+pl.why;return cpHide1152(el);}
  CP1152.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');cpErr1152(e);}}
setInterval(cpLabel1152,150);
{const el=$('#cp1152');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();CP1152.n.tap++;const nr=cpNear1152({undone:true});if(nr&&nr.d<CP_NEAR1152+0.5){cpOpen1152(nr.s);cpLabel1152();}}catch(x){cpErr1152(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="cp1152s">
#cp1152{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(244,250,232,.95);color:#3a4a1a;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.18);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #9cc04a;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#cp1152.on{display:block}#cp1152 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#cp1152 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#cp1152.tap{pointer-events:auto;cursor:pointer;border-color:#7aac2a;background:rgba(238,248,220,.97);padding:7px 14px 8px;animation:cp1152p 1.4s ease-in-out infinite}#cp1152.tap b{font-size:17px}
#cp1152.ob{border-color:#e0b23d;color:#4a3a12;background:rgba(255,250,236,.96)}
@keyframes cp1152p{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.18),0 0 0 0 rgba(122,172,42,.45)}50%{box-shadow:0 2px 6px rgba(0,0,0,.18),0 0 0 7px rgba(122,172,42,0)}}
#cp1152p{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;background:rgba(246,251,238,.97);color:#3a4a1a;border:2px solid #8ab83a;border-radius:18px;padding:8px 10px 10px;box-shadow:0 4px 14px rgba(0,0,0,.25);width:300px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none}
#cp1152p.on{display:flex}
#cp1152p b{font:16px/1.2 'Jua',system-ui,sans-serif;padding:0 34px}#cp1152p small{font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:2px 0 4px;padding:0 10px}
#cp1152p .x{position:absolute;right:4px;top:4px;width:44px;height:44px;border:0;background:none;color:#5a6a30;font:20px/1 system-ui,sans-serif;cursor:pointer;border-radius:12px}
#cp1152p .pr{display:flex;align-items:center;justify-content:center;gap:6px;margin:0 0 6px;background:#e6f0d6;border-radius:12px;padding:3px 10px}
#cp1152p .pr svg{display:block;width:96px;height:auto}#cp1152p .pr span{font:12px/1.2 'Jua',system-ui,sans-serif;color:#3a4a1a;white-space:nowrap}
#cp1152p .cs{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;width:100%}
#cp1152p .cs button{position:relative;border:2px solid #b0d080;background:#fff;border-radius:12px;padding:3px 3px 4px;cursor:pointer;touch-action:none;display:flex;flex-direction:column;align-items:center;min-height:72px}
#cp1152p .cs svg{display:block;width:100%;height:auto;border-radius:8px}#cp1152p .cs span{display:block;font:11px/1.2 'Jua',system-ui,sans-serif;margin-top:3px;color:#3a4a1a;white-space:nowrap}
#cp1152p .cs i{position:absolute;left:-6px;top:-6px;width:22px;height:22px;border-radius:50%;background:#6ab44a;color:#fff;font:13px/22px 'Jua',system-ui,sans-serif;font-style:normal;display:none}
#cp1152p .cs button.ok{border-color:#6ab44a;background:#eef8e8}#cp1152p .cs button.ok i{display:block}
#cp1152p .cs button.no{border-color:#e8865a;animation:cp1152sh .5s}#cp1152p .cs button.hint{border-color:#f0b830;box-shadow:0 0 0 3px rgba(240,184,48,.45);animation:cp1152hi 1s ease-in-out infinite}
@keyframes cp1152sh{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}
@keyframes cp1152hi{0%,100%{box-shadow:0 0 0 2px rgba(240,184,48,.35)}50%{box-shadow:0 0 0 6px rgba(240,184,48,.15)}}
#cp1152p[data-st=ok]{border-color:#e0b23d}
@media (max-height:400px) and (min-width:520px){#cp1152p{padding:5px 8px 7px}#cp1152p small{margin:1px 0 3px}#cp1152p .pr{margin-bottom:4px;padding:1px 8px}#cp1152p .pr svg{width:80px}}
@media (max-width:519px){#cp1152p{width:262px;padding:6px 6px 8px}#cp1152p b{font-size:15px;padding:0 36px 0 30px}#cp1152p small{padding:0 4px}#cp1152p .cs{gap:5px}#cp1152p .cs button{min-height:70px;padding:2px 2px 3px}#cp1152p .cs span{font-size:10.5px;line-height:1.15;white-space:normal;word-break:keep-all}#cp1152p .pr svg{width:84px}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function cpFriendTick1152(){try{if(typeof cmpPet198!=='function'||CP1152.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!cpPlaceOk1152()||isNight)return;const nr=cpNear1152({undone:true});if(!nr||nr.d>22)return;
  const t=`${p.nm}: 저기 줄기에 애벌레가 배고파 보여! 무슨 잎을 먹는지 맞혀 줄까? 🐛`;
  if(cmpSay198(t,5)){CP1152.saidD=dstr();CP1152.n.say++;CP1152.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){cpErr1152(e);}}
setInterval(cpFriendTick1152,900);
A13('cp4',3,'애벌레 박사','애벌레에게 맞는 잎을 줘서 애벌레 4가지(배추흰나비·호랑나비·산호랑나비·꼬리명주나비) 먹이기',()=>cpKinds1152(),CPK1152.length,{c:120,s:3},'애벌레 박사');
/* 길잡이 */
function cpAim1152(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:cpNear1152({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.85,Math.min(0.1,Math.atan2(P.y+1.1-camera.position.y,Math.max(0.5,nr.d))+0.05));return nr;}
{const _go1152=goGo1300;goGo1300=function(go){if(go==='cp1152'){$('#quest').classList.remove('on');G1300.go++;CP1152.n.go++;
  try{const nr=cpAim1152();toast(nr?`🐛 저 앞 줄기를 봐요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요. 가까이 가서 애벌레에게 잎을 줘요`:'🐛 낮에 숲·물가에서 잎이 다 먹힌 줄기를 찾아봐요',2.8);}catch(e){cpErr1152(e);}return;}
  return _go1152.apply(this,arguments);};}
{const _g1152=goals1300;goals1300=function(){const G=_g1152.apply(this,arguments);try{
  if(cpPlaceOk1152()&&!isNight&&!cpBonusToday1152()&&!G.some(g=>g.k==='cp1152')){const nr=cpNear1152({undone:true});if(nr&&nr.d<45){const n=cpToday1152();
    const it={k:'cp1152',t:`🐛 애벌레 먹이 ${n}/${CP_GOAL1152}`,sub:`나비마다 먹는 잎이 달라요 · 애벌레 ${cpKinds1152()}/${CPK1152.length}`,r:Math.min(0.99,n/CP_GOAL1152),rw:`🪙${CP_RW1152} ✨1`,btn:'애벌레 찾기',go:'cp1152'};
    let i=-1;for(const k of ['fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){cpErr1152(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{CP1152:{get:()=>CP1152,configurable:true},RW1152:{get:()=>RW1152,configurable:true},cpSpawn1152:{value:cpSpawn1152,configurable:true},cpClear1152:{value:cpClear1152,configurable:true},
  cpFrame1152:{value:cpFrame1152,configurable:true},cpN1152:{value:cpN1152,configurable:true},cpKinds1152:{value:cpKinds1152,configurable:true},cpToday1152:{value:cpToday1152,configurable:true},
  cpNear1152:{value:cpNear1152,configurable:true},cpAim1152:{value:cpAim1152,configurable:true},cpLabel1152:{value:cpLabel1152,configurable:true},cpPanel1152:{value:cpPanel1152,configurable:true},cpOpen1152:{value:cpOpen1152,configurable:true},
  cpPick1152:{value:cpPick1152,configurable:true},cpDone1152:{value:cpDone1152,configurable:true},cpLeafSvg1152:{value:cpLeafSvg1152,configurable:true},cpBugSvg1152:{value:cpBugSvg1152,configurable:true},CPK1152:{value:CPK1152,configurable:true},
  rwHit1152:{value:rwHit1152,configurable:true},spotClear1152:{value:spotClear1152,configurable:true},wsGroundOk1152:{value:(x,z,R)=>wsGroundOk1142(x,z,R),configurable:true},fgGroundOk1152:{value:(x,z,R)=>fgGroundOk1150(x,z,R),configurable:true},
  goals1152:{value:()=>goals1300(),configurable:true},goGo1152:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
