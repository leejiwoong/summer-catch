/* ================= v1.158 비 온 뒤 달팽이 길 따라가기 (C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 9~16m 축축한 땅에 은빛으로 반짝이는 길이 생겨요(한 번에 하나).
   - 가까이 가면 이름표가 '🐌 반짝이는 길 따라가기' 버튼이 돼요. 누르면 위에서 내려다본 땅 그림이 나와요.
     노란 동그라미에 손가락을 대고 은빛 길을 따라 쭉 그으면(새 놀이: 길 따라 긋기) 길 끝 큰 잎 아래 숨은 달팽이를 찾아요.
     손가락을 떼도 그은 데까지는 남고, 길에서 멀리 벗어나면 '길을 놓쳤어요' → 노란 동그라미에서 이어서 그어요.
     중간에 갈라진 가짜 길을 따라가면 '이 길은 여기서 말라 버렸어요'. 두 번 놓치거나 오래 멈추면 갈 길이 반짝반짝(힌트).
   - 달팽이 5가지: 들달팽이·명주달팽이·민달팽이·산민달팽이, 아주 가끔 동양달팽이.
   - 처음 보는 달팽이면 🪙15, 오늘 반짝이는 길 2곳이면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🐌 달팽이 길 따라가기 n/2'·'반짝이는 길 찾기', 업적 '달팽이 길 탐정'(5가지).
   - 저장: 형식 v13 그대로. save.trk.sl1158 {k:{종류:처음 본 날},c:{종류:본 수},N,d,n,b,w(길 놓친 수)}는 길 끝까지 갔을 때만 써요.
*/
const SL1158={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,pan:null,hudHide:0,hidWhy:'',why:'',fr:0,pass:0,hintMs:7000,fitH:'',
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,open:0,down:0,start:0,step:0,lost:0,dec:0,hint:0,tap:0,move:0,pan:0,tick:0,find:0}};
const SL_GOAL1158=2,SL_RW1158=30,SL_NEW1158=15,SL_NEAR1158=4.4,SL_OKMS1158=2800,SL_W1158=300,SL_H1158=170,SL_TOL1158=15,SL_LOST1158=28,SL_GO1158=22,SL_SP1158=4;
const SLK1158=[
  {id:'deul',nm:'들달팽이',w:4,shell:'#b08a58',band:'#6a4a2a',body:'#a89a84',edge:'#5a4a36',sz:0.9,len:'껍데기 약 1.5cm',fact:'밭가·풀밭에서 가장 흔한 달팽이예요. 비가 오면 나와서 부드러운 잎을 갉아 먹어요.'},
  {id:'myeong',nm:'명주달팽이',w:3,shell:'#e0cf96',band:'',body:'#c8bca4',edge:'#8a7a56',sz:1.0,len:'껍데기 약 2cm',fact:'껍데기가 얇고 연한 노란빛이라 속이 비쳐 보여요. 축축한 낙엽 밑을 좋아해요.'},
  {id:'min',nm:'민달팽이',w:3,slug:1,body:'#8a7e6c',edge:'#4e4436',mant:'#7a6e5c',sz:0.95,len:'몸 약 3~5cm',fact:'집(껍데기)이 없는 달팽이예요. 몸이 마르지 않게 끈적한 점액을 많이 내요.'},
  {id:'sanmin',nm:'산민달팽이',w:2,slug:1,spot:1,body:'#9a8a6a',edge:'#4a3e2c',mant:'#8a7a5a',sz:1.15,len:'몸 약 8~10cm',fact:'산속 축축한 곳에 사는 큰 민달팽이예요. 등에 까만 점과 줄무늬가 있어요.'},
  {id:'dongyang',nm:'동양달팽이',w:0,rare:1,shell:'#8a5a30',band:'#4a2a14',body:'#7a6a56',edge:'#3e2e1e',sz:1.25,len:'껍데기 약 4cm',fact:'우리나라에서 아주 큰 편인 달팽이예요. 깊은 숲 축축한 곳에서만 가끔 볼 수 있어요.'}];
const SLI1158={};for(const k of SLK1158)SLI1158[k.id]=k;
function slErr1158(e){if(!SL1158.err){SL1158.err=String(e&&e.stack||e);console.warn('sl1158',e);}}
function slRec1158(){try{const s=save.trk&&save.trk.sl1158;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function slKinds1158(){const r=slRec1158();if(!r||!r.k||typeof r.k!=='object')return 0;return SLK1158.filter(k=>r.k[k.id]).length;}
function slN1158(){const r=slRec1158();return (r&&+r.N)||0;}
function slToday1158(){const r=slRec1158();return r&&r.d===dstr()?(+r.n||0):0;}
function slBonusToday1158(){const r=slRec1158();return !!(r&&r.b===dstr());}
function slKnown1158(id){const r=slRec1158();return !!(r&&r.k&&r.k[id]);}
function slPlaceOk1158(){try{return csPlaceOk1126();}catch(e){return false;}}
function slMs1158(){return performance.now();}
function slRnd1158(seed){let a=(seed*2654435761)>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
function slPickKind1158(o){if(o&&o.kind&&SLI1158[o.kind])return SLI1158[o.kind];
  const rareP=slKnown1158('dongyang')?0.07:slN1158()>=4?0.2:0.1;if(Math.random()<rareP)return SLI1158.dongyang;
  const pool=SLK1158.filter(k=>k.w);let tot=0;for(const k of pool)tot+=k.w;let r=Math.random()*tot;for(const k of pool){r-=k.w;if(r<=0)return k;}return pool[0];}
/* ---------- 길 만들기(그림 좌표 300×170, 점 간격 4) ---------- */
function slResample1158(F,sp){const out=[F[0].slice()];let acc=0;for(let i=1;i<F.length;i++){let [x0,y0]=F[i-1];const [x1,y1]=F[i];let seg=Math.hypot(x1-x0,y1-y0);
    while(acc+seg>=sp){const t=(sp-acc)/seg;x0=x0+(x1-x0)*t;y0=y0+(y1-y0)*t;out.push([x0,y0]);seg=Math.hypot(x1-x0,y1-y0);acc=0;}acc+=seg;}
  const L=F[F.length-1];if(Math.hypot(L[0]-out[out.length-1][0],L[1]-out[out.length-1][1])>1.5)out.push(L.slice());return out;}
function slCatmull1158(W){const F=[];for(let i=0;i<W.length-1;i++){const p0=W[Math.max(0,i-1)],p1=W[i],p2=W[i+1],p3=W[Math.min(W.length-1,i+2)];
    for(let k=0;k<20;k++){const t=k/20,t2=t*t,t3=t2*t,f=j=>0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3);F.push([f(0),f(1)]);}}
  F.push(W[W.length-1].slice());return F;}
function slDecoy1158(pts,rnd){const n=pts.length,E=pts[n-1];
  for(let tr=0;tr<16;tr++){const i0=Math.floor(n*(0.3+rnd()*0.3)),a=pts[Math.min(n-1,i0+1)],b=pts[Math.max(0,i0-1)];let h=Math.atan2(a[1]-b[1],a[0]-b[0])+(rnd()<0.5?-1:1)*(0.85+rnd()*0.45);
    const len=56+rnd()*24,out=[pts[i0].slice()];let x=pts[i0][0],y=pts[i0][1];for(let d=SL_SP1158;d<=len;d+=SL_SP1158){h+=(rnd()-0.5)*0.35;x+=Math.cos(h)*SL_SP1158;y+=Math.sin(h)*SL_SP1158;out.push([x,y]);}
    if(out.some(p=>p[0]<14||p[0]>286||p[1]<14||p[1]>156))continue;const L=out[out.length-1];if(Math.hypot(L[0]-E[0],L[1]-E[1])<55)continue;
    let ok=true;for(let k=4;k<out.length&&ok;k++){const lim=k<8?11:30;for(const p of pts)if(Math.hypot(p[0]-out[k][0],p[1]-out[k][1])<lim){ok=false;break;}}
    if(ok)return {i0,pts:out};}
  return null;}
function slTrail1158(s){const rnd=slRnd1158(s.id*53+11);
  for(let tr=0;tr<50;tr++){const L=rnd()<0.5,sx=L?22:278,sy=32+rnd()*106,ex=L?226+rnd()*36:74-rnd()*36,ey=36+rnd()*98;
    const W=[[sx,sy]];let py=sy;for(let i=1;i<=4;i++){const t=i/5;let y=24+rnd()*122;if(Math.abs(y-py)>60)y=py+Math.sign(y-py)*60;W.push([sx+(ex-sx)*t+(rnd()-0.5)*20,y]);py=y;}W.push([ex,ey]);
    const pts=slResample1158(slCatmull1158(W),SL_SP1158);
    if(pts.some(p=>p[0]<12||p[0]>288||p[1]<12||p[1]>158))continue;
    let bad=false;for(let i=0;i<pts.length&&!bad;i+=2)for(let j=i+12;j<pts.length;j+=2)if(Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1])<26){bad=true;break;}
    if(bad)continue;
    s.L=L;s.pts=pts;s.decoy=slDecoy1158(pts,rnd);return;}
  const W=[[22,85],[90,55],[150,100],[210,60],[246,90]];s.L=true;s.pts=slResample1158(slCatmull1158(W),SL_SP1158);s.decoy=null;}
/* 땅 위 낙엽·돌·이끼(길과 끝 잎은 피해서) */
function slDecor1158(s){const rnd=slRnd1158(s.id*29+5),E=s.pts[s.pts.length-1],out=[];
  const far=(x,y,r)=>{if(Math.hypot(x-E[0],y-E[1])<r+26)return false;for(const p of s.pts)if(Math.hypot(p[0]-x,p[1]-y)<r)return false;if(s.decoy)for(const p of s.decoy.pts)if(Math.hypot(p[0]-x,p[1]-y)<r)return false;return true;};
  for(let i=0;i<60&&out.length<11;i++){const x=10+rnd()*280,y=10+rnd()*150,t=out.length<6?'leaf':out.length<9?'peb':'moss',r=t==='moss'?14:t==='leaf'?12:9;if(far(x,y,r))out.push({x,y,t,a:Math.round(rnd()*360),c:Math.floor(rnd()*3),sc:0.8+rnd()*0.4});}
  s.dec=out;}
function slGroundOk1158(x,z,R){try{if(!wsGroundOk1142(x,z,R))return false;for(const f of [()=>JG1156.list,()=>CP1152.list,()=>FG1150.list,()=>DF1144.list,()=>DB1146.list,()=>BW1148.list,()=>SA1154.list])try{for(const s of f())if(s.P&&Math.hypot(s.P.x-x,s.P.z-z)<R+(s.R||1)+3)return false;}catch(e){}return true;}catch(e){return true;}}
/* 다른 웅덩이·연못·나무도 이 반짝이는 길을 피해요 */
{const _wg1158=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1158.apply(this,arguments))return false;try{for(const s of SL1158.list)if(Math.hypot(s.P.x-x,s.P.z-z)<(R||1)+s.R+2)return false;}catch(e){}return true;};}
/* 그림 좌표 → 땅 위(그룹 안) 좌표: 그림 위쪽 = 내 반대편, 그림 오른쪽 = 내 오른쪽 */
function slLoc1158(s,x,y){const k=s.R*0.92/150;return [(x-150)*k,(y-85)*k];}
/* ---------- 축축한 땅과 반짝이는 길(3D) ---------- */
function slSpawn1158(o){o=o||{};try{if(!slPlaceOk1158()&&!o.force)return null;if(SL1158.list.length>=(o.cap||1)&&!o.force)return null;
  const PR=o.R||R(1.2,1.45);let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist+PR:R(9,16),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(slGroundOk1158(x,z,PR)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){SL1158.n.fail++;return null;}
  let wy=heightAt(P.x,P.z);for(let i=0;i<8;i++){const a=i*Math.PI/4;wy=Math.max(wy,heightAt(P.x+Math.cos(a)*PR,P.z+Math.sin(a)*PR));}P.y=wy+0.04;
  const K=slPickKind1158(o);
  const s={id:++SL1158.id,P,R:PR,K,grp:null,trM:null,leaf:null,snail:null,done:false,born:now,st:'idle',untilMs:0,t0:0,prog:0,lastProg:0,drag:false,lx:0,ly:0,pid:-1,lost:0,lostNow:0,decN:0,tw:false,say:null,found:false,leafT:0,dmin:1e9};
  slTrail1158(s);slDecor1158(s);
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);grp.rotation.y=Math.atan2(player.x-P.x,player.z-P.z);s.grp=grp;
  const disc=wsMat1142('disc',()=>new T.CircleGeometry(1,32)),ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1));
  const soil=new T.Mesh(disc,wsMat1142('sl_soil2',()=>new T.MeshLambertMaterial({color:0x4e3e2a})));soil.rotation.x=-Math.PI/2;soil.scale.setScalar(PR+0.2);soil.position.y=0;grp.add(soil);
  const wet=new T.Mesh(disc,wsMat1142('sl_wet2',()=>new T.MeshLambertMaterial({color:0x3e3222})));wet.rotation.x=-Math.PI/2;wet.scale.set(PR*0.95,PR*0.62,1);wet.position.y=0.004;grp.add(wet);
  {const root=new T.Group(),tr=[],lf=[],gl=[],pb=[],ms=[];
    const seg=(pts)=>{for(let i=0;i+2<pts.length;i+=2){const [a,b]=slLoc1158(s,pts[i][0],pts[i][1]),[c,d]=slLoc1158(s,pts[i+2][0],pts[i+2][1]),len=Math.hypot(c-a,d-b);const m=new T.Mesh(box);m.scale.set(0.045,0.004,len+0.02);m.position.set((a+c)/2,0.014,(b+d)/2);m.rotation.y=Math.atan2(c-a,d-b);root.add(m);tr.push(m);}};
    seg(s.pts);if(s.decoy)seg(s.decoy.pts);
    for(const d of s.dec){const [x,z]=slLoc1158(s,d.x,d.y),m=new T.Mesh(ball);m.position.set(x,0.012,z);m.rotation.y=d.a*Math.PI/180;
      if(d.t==='leaf'){m.scale.set(0.05*d.sc,0.006,0.09*d.sc);(d.c===1?gl:lf).push(m);}else if(d.t==='peb'){m.scale.set(0.05*d.sc,0.03,0.045*d.sc);pb.push(m);}else{m.scale.set(0.11*d.sc,0.012,0.08*d.sc);ms.push(m);}root.add(m);}
    for(let i=0;i<10;i++){const a=R(0,6.28),r=PR+R(0.02,0.25),h=R(0.18,0.36);const b=new T.Mesh(box);b.scale.set(0.014,h,0.014);b.position.set(Math.cos(a)*r,h/2-0.02,Math.sin(a)*r);b.rotation.set(R(-0.2,0.2),0,R(-0.25,0.25));root.add(b);ms.push(b);}
    const own=[];const add=(list,mat)=>{if(!list.length)return;const g=wsMerge1142(list,root);own.push(g);grp.add(new T.Mesh(g,mat));};
    s.trM=new T.MeshBasicMaterial({color:0xe2ecf4,transparent:true,opacity:0.55,depthWrite:false});
    add(tr,s.trM);add(lf,wsLam1142(0x7a5630));add(gl,wsLam1142(0x5a8a3a));add(pb,wsLam1142(0x7c7466));add(ms,wsLam1142(0x55803a));
    grp.userData.own=own;}
  /* 길 끝 큰 잎(아래에 달팽이가 숨어요) */
  {const E=s.pts[s.pts.length-1],[x,z]=slLoc1158(s,E[0],E[1]),lf=new T.Mesh(ball,wsLam1142(0x4f8a34));lf.scale.set(0.15,0.02,0.22);lf.position.set(x,0.03,z);lf.rotation.y=R(0,3.14);grp.add(lf);s.leaf=lf;s.leafP=[x,z];}
  scene.add(grp);SL1158.list.push(s);SL1158.n.spawn++;return s;}catch(e){slErr1158(e);return null;}}
/* 찾은 달팽이(3D): 길 끝 잎 옆 */
function slSnail3D1158(s){try{if(s.snail)return;const K=s.K,g=new T.Group(),ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),S=1.4*K.sz;
  const body=new T.Mesh(ball,wsLam1142(parseInt(K.body.slice(1),16)));body.scale.set(0.035*S,0.024*S,(K.slug?0.12:0.1)*S);body.position.y=0.02*S;g.add(body);
  for(const sx of [-1,1]){const t=new T.Mesh(ball,wsLam1142(parseInt(K.edge.slice(1),16)));t.scale.set(0.006,0.006,0.03*S);t.position.set(sx*0.012*S,0.045*S,-0.1*S);t.rotation.x=0.6;g.add(t);}
  if(!K.slug){const sh=new T.Mesh(ball,wsLam1142(parseInt(K.shell.slice(1),16)));sh.scale.set(0.05*S,0.058*S,0.058*S);sh.position.set(0,0.06*S,0.02*S);g.add(sh);}
  else{const m=new T.Mesh(ball,wsLam1142(parseInt(K.mant.slice(1),16)));m.scale.set(0.034*S,0.03*S,0.045*S);m.position.set(0,0.035*S,-0.03*S);g.add(m);}
  const P=s.pts,n=P.length,[a,b]=slLoc1158(s,P[n-4][0],P[n-4][1]),[c,d]=slLoc1158(s,P[n-1][0],P[n-1][1]);g.position.set(c,0.01,d);g.rotation.y=Math.atan2(c-a,d-b)+Math.PI;
  s.grp.add(g);s.snail=g;if(s.leaf){s.leaf.position.x=s.leafP[0]+0.16;s.leaf.position.z=s.leafP[1]-0.1;s.leaf.rotation.z=0.25;s.leaf.position.y=0.05;}}catch(e){slErr1158(e);}}
function slDrop1158(s){try{scene.remove(s.grp);for(const g of (s.grp.userData.own||[]))g.dispose();if(s.trM)s.trM.dispose();}catch(e){}const i=SL1158.list.indexOf(s);if(i>=0)SL1158.list.splice(i,1);slPanel1158(true);}
function slClear1158(){for(const s of SL1158.list.slice())slDrop1158(s);SL1158.next=0;}
function slRecFix1158(){const td=dstr(),o=slRec1158()||{k:{},c:{},N:0,n:0,w:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.sl1158=o;return o;}
function slOpen1158(s){try{if(!s||s.done||paused())return false;if(s.st==='look')return false;s.st='look';s.t0=slMs1158();s.lastProg=slMs1158();s.say=null;s.drag=false;s.lostNow=0;SL1158.n.open++;SL1158.last='open';slPanel1158(true);return true;}catch(e){slErr1158(e);return false;}}
function slReset1158(s){s.drag=false;if(!s.done){s.st='idle';}else s.st='done';slPanel1158(true);}
function slPct1158(s){return Math.round(100*s.prog/Math.max(1,s.pts.length-1));}
/* 손가락을 대요: 지금까지 그은 끝(노란 동그라미) 근처에서만 시작 */
function slDown1158(s,x,y){try{if(!s||s.st!=='look')return null;SL1158.n.down++;const P=s.pts;let bd=1e9;
  for(let j=Math.max(0,s.prog-6);j<=Math.min(P.length-1,s.prog+3);j++)bd=Math.min(bd,Math.hypot(P[j][0]-x,P[j][1]-y));
  if(bd<SL_GO1158){s.drag=true;s.lx=x;s.ly=y;s.say=null;SL1158.n.start++;slStep1158(s,x,y);slPanel1158(true);return 'start';}
  let ahead=false;for(let j=s.prog+4;j<P.length;j++)if(Math.hypot(P[j][0]-x,P[j][1]-y)<SL_TOL1158){ahead=true;break;}
  s.say={m:ahead?'jump':'start',until:slMs1158()+1800};slPanel1158(true);return ahead?'jump':'away';}catch(e){slErr1158(e);return null;}}
/* 손가락이 움직여요: 빠르게 그어도 3 간격으로 나눠 따라가요 */
function slMove1158(s,x,y){try{if(!s||!s.drag||s.st!=='look')return null;const dx=x-s.lx,dy=y-s.ly,st=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));let r=null;
  for(let k=1;k<=st;k++){r=slStep1158(s,s.lx+dx*k/st,s.ly+dy*k/st);if(!s.drag||s.st!=='look')break;}s.lx=x;s.ly=y;return r;}catch(e){slErr1158(e);return null;}}
function slUp1158(s){if(s&&s.drag){s.drag=false;slPanel1158(true);}}
function slStep1158(s,x,y){const P=s.pts,n=P.length;let bj=-1,bd=1e9;
  for(let j=Math.max(0,s.prog-6);j<=Math.min(n-1,s.prog+12);j++){const d=Math.hypot(P[j][0]-x,P[j][1]-y);if(d<bd){bd=d;bj=j;}}
  if(bd<SL_TOL1158){if(bj>s.prog){s.prog=bj;s.lastProg=slMs1158();SL1158.n.step++;if(s.tw&&s.prog>(s.twAt||0)+14)s.tw=false;}if(s.prog>=n-3)slFind1158(s);return 'ok';}
  if(bd>SL_LOST1158){s.drag=false;s.lost++;s.lostNow++;SL1158.n.lost++;let dec=false;if(s.decoy)for(let k=4;k<s.decoy.pts.length;k++){const q=s.decoy.pts[k];if(Math.hypot(q[0]-x,q[1]-y)<16){dec=true;break;}}
    if(dec){s.decN++;SL1158.n.dec++;}s.say={m:dec?'dec':'lost',until:slMs1158()+(dec?2200:1800)};try{sfx('miss');}catch(e){}
    if(s.lostNow>=2&&!s.tw)slHint1158(s);slPanel1158(true);return dec?'dec':'lost';}
  return 'near';}
function slHint1158(s){if(!s||s.found)return false;s.tw=true;s.twAt=s.prog;SL1158.n.hint++;slPanel1158(true);return true;}
function slFind1158(s){if(!s||s.found)return null;s.found=true;s.drag=false;s.prog=s.pts.length-1;s.st='ok';s.untilMs=slMs1158()+SL_OKMS1158;s.say=null;s.tw=false;SL1158.n.find++;
  try{sfx(s.K.rare?'rare':'ok');}catch(e){}slSnail3D1158(s);slDone1158(s);slPanel1158(true);return s.K;}
function slDone1158(s){if(s.done)return;s.done=true;SL1158.n.done++;const o=slRecFix1158(),td=dstr(),K=s.K;let nw=0;
  if(!o.k[K.id]){o.k[K.id]=td;nw=1;SL1158.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;
  o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;o.w=(+o.w||0)+s.lost;const kinds=slKinds1158();let c=nw?SL_NEW1158:0,sd=0;
  let msg=nw?`🐌 반짝이는 길 끝에서 ${K.nm}를 처음 찾았어요! 🪙${SL_NEW1158} · 달팽이 ${kinds}/${SLK1158.length}`:`🐌 길 끝에 ${K.nm}가 있었어요 · 오늘 ${Math.min(o.n,SL_GOAL1158)}/${SL_GOAL1158}`;
  if(o.n>=SL_GOAL1158&&o.b!==td){o.b=td;SL1158.n.bonus++;c+=SL_RW1158;sd=1;msg=`🐌 오늘 반짝이는 길 ${SL_GOAL1158}곳을 끝까지 따라갔어요! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  toast(msg,nw||sd?3:2);SL1158.last=msg;SL1158.next=Math.max(SL1158.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('sl1158','🐌 달팽이는 배의 근육을 물결처럼 움직이며 기어가요. 미끄러운 점액을 깔고 지나가서, 마르면 은빛으로 반짝이는 길이 남아요!');}catch(e){}},3600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function slFrame1158(dt){try{SL1158.fr++;if(!started)return;const ok=slPlaceOk1158();
  if(SL1158.reg!==(REG&&REG.id)){SL1158.reg=REG&&REG.id;SL1158.next=now+R(45,80);}
  if(ok&&!isNight&&!SL1158.noAuto&&now>SL1158.next&&!SL1158.list.length){const s=slSpawn1158();SL1158.next=now+(s?R(90,150):10);}
  const P0=paused(),ms=slMs1158();
  for(const s of SL1158.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){slDrop1158(s);continue;}
    s.grp.visible=ok;if(!ok){if(s.st==='look')slReset1158(s);if(s.st==='ok')s.st='done';continue;}
    if(s.st==='look'&&(P0||d>SL_NEAR1158+3))slReset1158(s);
    if(s.st==='ok'&&(ms>s.untilMs||P0||d>SL_NEAR1158+6)){s.st='done';slPanel1158(true);}
    if(s.trM&&d<40)s.trM.opacity=(s.done?0.4:0.45)+0.25*Math.sin(ms/260+s.id);}}catch(e){slErr1158(e);}}
{const _uf1158=updFx;updFx=function(dt,t){const o=_uf1158.apply(this,arguments);slFrame1158(dt);return o;};}
{const _br1158=buildRegion;buildRegion=function(){slClear1158();SL1158.reg=null;return _br1158.apply(this,arguments);};}
/* ---------- 달팽이 그림(위에서 본 모습, 머리 = 위쪽, 0,0 가운데, 길이 약 36) ---------- */
function slSnailSvg1158(K){const b=K.body,e=K.edge;let s=`<path d="M-2 -13 L-5 -22 M2 -13 L5 -22" stroke="${e}" stroke-width="1.5" stroke-linecap="round"/><circle cx="-5" cy="-22" r="1.6" fill="${e}"/><circle cx="5" cy="-22" r="1.6" fill="${e}"/>`;
  if(K.slug){s+=`<path d="M0 -16 C7 -14 7.5 6 3 18 Q0 22 -3 18 C-7.5 6 -7 -14 0 -16Z" fill="${b}" stroke="${e}" stroke-width="1.1"/><ellipse cx="0" cy="-6" rx="5.4" ry="7.5" fill="${K.mant}" stroke="${e}" stroke-width=".8"/>`;
    if(K.spot){s+=`<path d="M-3 0 L-2.4 16 M3 0 L2.4 16" stroke="${e}" stroke-width="1.1" opacity=".8"/>`;for(const [x,y] of [[-3,-8],[2.5,-5],[-1,-3],[3,4],[-3.5,7],[1,11],[-1.5,14]])s+=`<circle cx="${x}" cy="${y}" r="1.1" fill="${e}"/>`;}
    else s+=`<path d="M0 2 L0 16" stroke="${e}" stroke-width=".7" opacity=".6"/>`;}
  else{s+=`<path d="M0 -15 C5 -14 5.5 4 2.5 17 Q0 20 -2.5 17 C-5.5 4 -5 -14 0 -15Z" fill="${b}" stroke="${e}" stroke-width="1"/>`+
    `<circle cx="0" cy="4" r="10.5" fill="${K.shell}" stroke="${e}" stroke-width="1.2"/><path d="M0 4 m-2 0 a2 2 0 1 1 2 2 a4.5 4.5 0 1 1 -4.5 -4.5 a7.5 7.5 0 1 1 7.5 7.5" fill="none" stroke="${K.band||e}" stroke-width="${K.band?1.6:0.9}" opacity=".85"/>`+
    `<ellipse cx="-3.4" cy="0" rx="3" ry="2" fill="#fff" opacity=".22"/>`;}
  return `<g transform="scale(${K.sz.toFixed(2)})">${s}</g>`;}
function slDecSvg1158(d){const LC=['#7a5630','#5a8a3a','#8a6a3a'],PC=['#7c7466','#6e6656','#86806e'];
  if(d.t==='leaf')return `<g transform="translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${d.a}) scale(${d.sc.toFixed(2)})"><path d="M0 -12 C8 -6 8 6 0 12 C-8 6 -8 -6 0 -12Z" fill="${LC[d.c]}" stroke="#3e2e1c" stroke-width=".9" opacity=".9"/><path d="M0 -10 L0 12" stroke="#3e2e1c" stroke-width=".7" opacity=".7"/></g>`;
  if(d.t==='peb')return `<g transform="translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) scale(${d.sc.toFixed(2)})"><ellipse rx="8" ry="6.5" fill="${PC[d.c]}" stroke="#4c4434" stroke-width="1"/><ellipse cx="-2.5" cy="-2" rx="2.6" ry="1.8" fill="#fff" opacity=".14"/></g>`;
  return `<ellipse cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" rx="${(14*d.sc).toFixed(1)}" ry="${(9*d.sc).toFixed(1)}" fill="#4e6e34" opacity=".75"/>`;}
function slPath1158(P){return 'M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L');}
function slSvg1158(s){const rnd=slRnd1158(s.id*31+7),P=s.pts,E=P[P.length-1];let h=`<rect width="${SL_W1158}" height="${SL_H1158}" fill="#3e3222"/>`;
  for(let i=0;i<9;i++)h+=`<ellipse cx="${(rnd()*300).toFixed(0)}" cy="${(rnd()*170).toFixed(0)}" rx="${(20+rnd()*30).toFixed(0)}" ry="${(10+rnd()*16).toFixed(0)}" fill="${i%2?'#46382a':'#352a1c'}" opacity=".8"/>`;
  for(let i=0;i<16;i++)h+=`<circle cx="${(rnd()*300).toFixed(0)}" cy="${(rnd()*170).toFixed(0)}" r="${(0.8+rnd()*1.2).toFixed(1)}" fill="#cfe4f0" opacity=".35"/>`;
  for(const d of s.dec)h+=slDecSvg1158(d);
  const d0=slPath1158(P),d1=s.decoy?slPath1158(s.decoy.pts):'';
  h+=`<g class="slTr"><path d="${d0}" class="slT0"/>${d1?`<path d="${d1}" class="slT0"/>`:''}<path d="${d0}" class="slT1"/>${d1?`<path d="${d1}" class="slT1"/>`:''}<path d="${d0}" class="slT2"/>${d1?`<path d="${d1}" class="slT2"/>`:''}</g>`;
  if(s.decoy){const L=s.decoy.pts[s.decoy.pts.length-1];h+=`<g transform="translate(${L[0].toFixed(1)} ${L[1].toFixed(1)}) rotate(${Math.round(rnd()*360)})"><path d="M0 -8 C6 -4 5 5 0 8 C-5 5 -6 -4 0 -8Z" fill="#9a7a4a" stroke="#5a4428" stroke-width=".8"/></g>`;}
  h+=`<polyline class="slDn" points=""/><g class="slHt"></g>`;
  h+=`<g class="slFl"></g><g class="slLf" transform="translate(${E[0].toFixed(1)} ${E[1].toFixed(1)}) rotate(${Math.round(rnd()*360)})"><g class="slLfI"><path d="M0 -26 C17 -14 17 14 0 26 C-17 14 -17 -14 0 -26Z" fill="#4f8a34" stroke="#2e5a1c" stroke-width="1.4"/><path d="M0 -22 L0 26 M0 -8 L-9 -14 M0 0 L10 -6 M0 8 L-9 3 M0 15 L8 10" stroke="#2e5a1c" stroke-width="1" opacity=".8"/><ellipse cx="-5" cy="-9" rx="4" ry="7" fill="#fff" opacity=".12"/></g></g>`;
  h+=`<g class="slGoG"><circle class="slGo" r="11" fill="none" stroke="#ffd84a" stroke-width="2.6"/><circle class="slGo2" r="4" fill="#ffd84a"/></g>`;
  return `<svg viewBox="0 0 ${SL_W1158} ${SL_H1158}" aria-hidden="true">${h}</svg>`;}
document.body.insertAdjacentHTML('beforeend','<div id="sl1158p" role="dialog" aria-label="달팽이 길 따라가기"><button type="button" class="x" aria-label="닫기">✕</button><b></b><small></small><div class="sv"></div><div class="pg"><i></i></div></div>');
function slPanS1158(){for(const s of SL1158.list)if(s.st==='look'||s.st==='ok')return s;return null;}
function slMsg1158(s){const ms=slMs1158(),sy=s.say&&ms<s.say.until?s.say.m:'';
  if(s.st==='ok')return [`🐌 ${s.K.nm} 찾았다!`,s.K.fact];
  if(sy==='lost')return ['앗, 길을 놓쳤어요','노란 동그라미에서 다시 이어서 그어 봐요'];
  if(sy==='dec')return ['🍂 이 길은 여기서 말라 버렸어요','달팽이가 돌아갔나 봐요. 다른 쪽 반짝이는 길을 따라가요'];
  if(sy==='jump')return ['노란 동그라미부터 이어서!','건너뛰지 말고 반짝이는 길을 차례로 따라가요'];
  if(sy==='start')return ['노란 동그라미에서 시작해요','동그라미에 손가락을 대고 은빛 길을 따라 그어요'];
  if(s.tw)return ['✨ 갈 길이 반짝반짝 빛나요','반짝이는 점을 따라 천천히 그어 봐요'];
  if(s.prog>0)return [`🐌 따라가는 중 ${slPct1158(s)}%`,s.drag?'은빛 길에서 벗어나지 않게 천천히!':'손가락을 떼도 괜찮아요. 노란 동그라미에서 이어서 그어요'];
  return ['✨ 반짝이는 길 따라가기','노란 동그라미에 손가락을 대고, 은빛 길을 따라 쭉 그어 봐요'];}
function slPanel1158(force){const el=$('#sl1158p');if(!el)return;try{const s=slPanS1158();
  if(!s||!started||paused()){if(el.classList.contains('on')){el.classList.remove('on');SL1158.pan=null;}return;}
  const [bt,st]=slMsg1158(s),key=s.id+'|'+s.st+'|'+bt+'|'+st+'|'+s.tw+'|'+innerWidth+'x'+innerHeight;
  if(force||el.dataset.k!==key||!el.classList.contains('on')){el.dataset.k=key;SL1158.n.pan++;
    const B=el.querySelector('b'),Sm=el.querySelector('small'),V=el.querySelector('.sv');
    if(V.dataset.id!==String(s.id)){V.dataset.id=String(s.id);V.innerHTML=slSvg1158(s);s._dp=-1;}
    B.textContent=bt;Sm.textContent=st;el.dataset.st=s.st;
    const lf=V.querySelector('.slLf'),fl=V.querySelector('.slFl');if(lf)lf.classList.toggle('up',!!s.found);
    if(fl){const E=s.pts[s.pts.length-1],x=E[0],y=E[1];fl.innerHTML=s.found?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="24" fill="#f4ffe0" opacity=".22"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${s.L?90:-90})">${slSnailSvg1158(s.K)}</g><circle class="slOk" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="24" fill="none" stroke="#9ee07a" stroke-width="2.4"/><text x="${(x<90?x-24:x>210?x+24:x).toFixed(1)}" y="${(y>110?y-30:y+40).toFixed(1)}" text-anchor="${x<90?'start':x>210?'end':'middle'}" font-size="14" font-family="Jua,system-ui,sans-serif" fill="#f4ffe8" stroke="#10140c" stroke-width="3" paint-order="stroke">${s.K.nm}</text>`:'';}
    slDraw1158(s,el,true);
    const wasOn=el.classList.contains('on'),pk=s.id+'|'+innerWidth+'x'+innerHeight;el.classList.add('on');
    if(!wasOn||el.dataset.pk!==pk){el.dataset.pk=pk;slFit1158(el);}}
  SL1158.pan={id:s.id,st:s.st,prog:s.prog,n:s.pts.length,b:bt,tw:s.tw,lost:s.lost,dec:s.decN,drag:s.drag};}catch(e){slErr1158(e);}}
/* 그은 길·노란 동그라미·힌트 점 다시 그리기(바뀔 때만) */
function slDraw1158(s,el,force){const V=el.querySelector('.sv');if(!V)return;const k=s.prog+'|'+s.tw+'|'+s.found;if(!force&&s._dk===k)return;s._dk=k;
  const P=s.pts,dn=V.querySelector('.slDn'),go=V.querySelector('.slGoG'),ht=V.querySelector('.slHt'),pg=el.querySelector('.pg i');
  if(dn)dn.setAttribute('points',P.slice(0,s.prog+1).map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' '));
  if(go){const p=P[s.prog];go.setAttribute('transform',`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);go.style.display=s.found?'none':'';}
  if(ht){let h='';if(s.tw&&!s.found)for(let j=s.prog+3,i=0;j<P.length&&i<7;j+=3,i++)h+=`<circle cx="${P[j][0].toFixed(1)}" cy="${P[j][1].toFixed(1)}" r="3.2" fill="#fff6a0" style="animation-delay:${(i*0.12).toFixed(2)}s"/>`;ht.innerHTML=h;}
  if(pg)pg.style.width=(s.found?100:slPct1158(s))+'%';}
/* 창 자리: v1.154·v1.156과 같은 격자 방식 */
function slPlacePan1158(el){try{const r0=el.getBoundingClientRect(),w=r0.width,h=r0.height,W=innerWidth,H=innerHeight,M=4,obs=saObs1154(el),cx0=W/2,cy0=H/2;let best=null,bs=1e18;
  const ov=(x,y)=>{let a=0,nm='';for(const o of obs){const ix=Math.min(x+w+M,o.r)-Math.max(x-M,o.l),iy=Math.min(y+h+M,o.b)-Math.max(y-M,o.t);if(ix>0&&iy>0){a+=ix*iy;nm=nm||o.n;}}return {a,nm};};
  const xs=[],ys=[];for(let x=M;x<=W-w-M+0.1;x+=6)xs.push(x);xs.push(Math.max(M,W-w-M),Math.max(M,(W-w)/2));for(let y=M;y<=H-h-M+0.1;y+=6)ys.push(y);ys.push(Math.max(M,H-h-M),Math.max(M,(H-h)/2));
  for(const x of xs)for(const y of ys){const o=ov(x,y),d=Math.hypot(x+w/2-cx0,y+h/2-cy0),sc=o.a*1000+d;if(sc<bs){bs=sc;best={x,y,a:o.a,nm:o.nm};}}
  if(best){el.style.left=Math.round(best.x+w/2)+'px';el.style.top=Math.round(best.y+h/2)+'px';}
  SL1158.pass=best&&!best.a?1:-1;SL1158.why=best&&best.a?best.nm:'';SL1158.n.move++;}catch(e){slErr1158(e);}}
function slFit1158(el){const sv=el.querySelector('.sv svg');const hs=innerWidth<=519?['',134,126,112,100]:[''];
  for(const h of hs){if(sv)sv.style.height=h===''?'':h+'px';el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';slPlacePan1158(el);if(SL1158.pass===1)break;}
  SL1158.fitH=sv?sv.style.height||'css':'';}
setInterval(slPanel1158,100);
function slTick1158(){try{const t=slMs1158(),s=slPanS1158(),el=$('#sl1158p.on');if(!s||!el||paused())return;SL1158.n.tick++;
  if(s.st==='look'&&!s.tw&&!s.drag&&t-s.lastProg>SL1158.hintMs)slHint1158(s);
  slDraw1158(s,el,false);if(s.st==='look'&&!(s.say&&t<s.say.until)){const B=el.querySelector('b'),[bt]=slMsg1158(s);if(B&&B.textContent!==bt)slPanel1158(false);}}catch(e){slErr1158(e);}}
setInterval(slTick1158,60);
{const el=$('#sl1158p');
  const pt=(e)=>{const sv=el.querySelector('.sv svg');if(!sv)return null;const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*SL_W1158,y:(e.clientY-r.top)/r.height*SL_H1158,in:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};};
  el.addEventListener('pointerdown',e=>{try{e.stopPropagation();const s=slPanS1158();if(!s)return;
    if(e.target.closest('button.x')){e.preventDefault();slReset1158(s);return;}
    const p=pt(e);if(p&&p.in&&s.st==='look'){e.preventDefault();const r=slDown1158(s,p.x,p.y);if(r==='start'){s.pid=e.pointerId;try{el.setPointerCapture(e.pointerId);}catch(x){}}}}catch(x){slErr1158(x);}});
  el.addEventListener('pointermove',e=>{try{e.stopPropagation();const s=slPanS1158();if(!s||!s.drag||e.pointerId!==s.pid)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){slUp1158(s);return;}
    e.preventDefault();const list=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const ce of (list.length?list:[e])){const p=pt(ce);if(p)slMove1158(s,p.x,p.y);if(!s.drag)break;}}catch(x){slErr1158(x);}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(k,e=>{e.stopPropagation();const s=slPanS1158();if(s&&e.pointerId===s.pid)slUp1158(s);});
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['touchstart','touchmove','touchend','mousedown','mouseup','wheel'])el.addEventListener(k,e=>e.stopPropagation());}
/* ---------- 반짝이는 길 이름표 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="sl1158" role="group" aria-label="반짝이는 달팽이 길"><b></b><small></small></div>');
try{LB_OBS1144.push('#sl1158.on','#sl1158p.on');}catch(e){}
const _slV1158=new T.Vector3();
function slNear1158(o){o=o||{};let b=null,bd=1e9;for(const s of SL1158.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function slScr1158(s,h){_slV1158.set(s.P.x,s.P.y+(h||1),s.P.z).project(camera);if(_slV1158.z>1||_slV1158.z<-1)return null;
  const x=(_slV1158.x+1)/2*innerWidth,y=(1-_slV1158.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function slHide1158(el){el.classList.remove('on','tap');SL1158.lab=null;}
function slLabel1158(){const el=$('#sl1158');if(!el)return;try{if(!started||paused()||!slPlaceOk1158()||!SL1158.list.length||slPanS1158())return slHide1158(el);
  let best=null,bd=1e9;for(const s of SL1158.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?10:24))continue;let p=null;for(const h of (s.done?[0.9,0.6,0.4]:d<SL_NEAR1158?[0.8,0.55,0.3]:[1.0,0.6]))if((p=slScr1158(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return slHide1158(el);const s=best.s,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent='🐌 달팽이 길 ✓';Sm.textContent='길 끝에 '+s.K.nm+'가 있었어요';}
  else if(best.d<SL_NEAR1158){st='tap';B.textContent=s.prog?`🐌 이어서 따라가기 ${slPct1158(s)}%`:'🐌 반짝이는 길 따라가기';Sm.textContent='누가 지나간 길일까요?';}
  else{st='far';B.textContent='✨ 땅에 반짝이는 길이 있어요';Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5)el.style.left=Math.round(cx)+'px';
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const pl=lbPlace1144(el,{});SL1158.pass=pl.pass||0;if(pl.moved)SL1158.n.move++;
  if(!pl.ok){SL1158.hudHide++;SL1158.hidWhy='ob:'+pl.why;return slHide1158(el);}
  SL1158.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');slErr1158(e);}}
setInterval(slLabel1158,150);
{const el=$('#sl1158');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();SL1158.n.tap++;const nr=slNear1158({undone:true});if(nr&&nr.d<SL_NEAR1158+0.5){slOpen1158(nr.s);slLabel1158();}}catch(x){slErr1158(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="sl1158s">
#sl1158{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(44,40,30,.92);color:#fbf6e8;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.3);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #c8d4e0;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#sl1158.on{display:block}#sl1158 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#sl1158 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#sl1158.tap{pointer-events:auto;cursor:pointer;border-color:#ffd060;background:rgba(52,46,34,.96);padding:7px 14px 8px;animation:sl1158p 1.4s ease-in-out infinite}#sl1158.tap b{font-size:17px}
#sl1158.ob{border-color:#9ee07a}
@keyframes sl1158p{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 0 rgba(255,208,96,.5)}50%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 7px rgba(255,208,96,0)}}
#sl1158p{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;background:rgba(40,36,26,.97);color:#fbf6e8;border:2px solid #c8d4e0;border-radius:18px;padding:8px 8px 8px;box-shadow:0 4px 14px rgba(0,0,0,.35);width:330px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none}
#sl1158p.on{display:flex}
#sl1158p b{font:16px/1.2 'Jua',system-ui,sans-serif;padding:0 36px;min-height:19px}#sl1158p small{font:11px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:2px 0 5px;padding:0 34px;min-height:29px}
#sl1158p .x{position:absolute;right:3px;top:3px;width:38px;height:38px;border:0;background:none;color:#e8e0d0;font:20px/1 system-ui,sans-serif;cursor:pointer;border-radius:12px}
#sl1158p .sv{width:100%;border-radius:12px;overflow:hidden;touch-action:none;cursor:crosshair;background:#3e3222}
#sl1158p .sv svg{display:block;width:100%;height:auto;touch-action:none}
#sl1158p .slTr path{fill:none;stroke-linecap:round;stroke-linejoin:round}
#sl1158p .slT0{stroke:#241c12;stroke-width:7;opacity:.45}
#sl1158p .slT1{stroke:#dfeaf4;stroke-width:2.4;opacity:.42}
#sl1158p .slT2{stroke:#fff;stroke-width:2.2;stroke-dasharray:.1 9;opacity:.8;animation:sl1158s 1.6s linear infinite}
#sl1158p .slDn{fill:none;stroke:#fff1a0;stroke-width:4.4;stroke-linecap:round;stroke-linejoin:round}
#sl1158p .slGo,#sl1158p .slLfI,#sl1158p .slHt circle{transform-box:fill-box;transform-origin:center}
#sl1158p .slGo{animation:sl1158g 1.1s ease-in-out infinite}
#sl1158p .slHt circle{animation:sl1158h .9s ease-in-out infinite}
#sl1158p .slLfI{transition:transform .6s ease-out,opacity .6s}
#sl1158p .slLf.up .slLfI{transform:translate(20px,-16px) rotate(30deg);opacity:.5}
@keyframes sl1158s{to{stroke-dashoffset:-18}}
@keyframes sl1158g{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.35);opacity:.55}}
@keyframes sl1158h{0%,100%{opacity:.25}50%{opacity:1}}
#sl1158p .pg{width:100%;height:6px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}#sl1158p .pg i{display:block;height:100%;width:0;background:#ffe27a;border-radius:4px;transition:width .15s}
#sl1158p[data-st=ok]{border-color:#9ee07a}#sl1158p[data-st=ok] .pg i{background:#9ee07a}
@media (max-height:400px) and (min-width:520px){#sl1158p{width:296px;padding:5px 7px 6px}#sl1158p small{margin:1px 0 3px}#sl1158p .pg{margin-top:4px}}
@media (max-width:519px){#sl1158p{width:262px;padding:5px 6px 6px}#sl1158p b{font-size:15px;padding:0 38px 0 30px}#sl1158p small{font-size:10.5px;line-height:1.25;padding:0 32px;min-height:27px;margin:1px 0 4px}#sl1158p .sv{width:auto;align-self:center}#sl1158p .sv svg{width:auto;height:min(142px,max(100px,calc(100vh - 480px)))}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function slFriendTick1158(){try{if(typeof cmpPet198!=='function'||SL1158.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!slPlaceOk1158())return;const nr=slNear1158({undone:true});if(!nr||nr.d>24)return;
  const t=`${p.nm}: 땅에 은빛으로 반짝이는 길이 있어! 누가 지나갔을까? 따라가 보자 🐌`;
  if(cmpSay198(t,5)){SL1158.saidD=dstr();SL1158.n.say++;SL1158.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){slErr1158(e);}}
setInterval(slFriendTick1158,900);
A13('sl5',3,'달팽이 길 탐정','반짝이는 길을 따라가서 달팽이 5가지(들달팽이·명주달팽이·민달팽이·산민달팽이·동양달팽이) 찾기',()=>slKinds1158(),SLK1158.length,{c:120,s:3},'달팽이 길 탐정');
/* 길잡이 */
function slAim1158(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:slNear1158({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.85,Math.min(0.25,Math.atan2(P.y+0.05-camera.position.y,Math.max(0.5,nr.d))+0.05));return nr;}
{const _go1158=goGo1300;goGo1300=function(go){if(go==='sl1158'){$('#quest').classList.remove('on');G1300.go++;SL1158.n.go++;
  try{const nr=slAim1158();toast(nr?`🐌 저 앞 땅에 반짝이는 길이 있어요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요`:'🐌 낮에 숲·물가 축축한 땅에서 은빛으로 반짝이는 길을 찾아봐요',2.8);}catch(e){slErr1158(e);}return;}
  return _go1158.apply(this,arguments);};}
{const _g1158=goals1300;goals1300=function(){const G=_g1158.apply(this,arguments);try{
  if(slPlaceOk1158()&&!slBonusToday1158()&&!G.some(g=>g.k==='sl1158')){const nr=slNear1158({undone:true});if(nr&&nr.d<45){const n=slToday1158();
    const it={k:'sl1158',t:`🐌 달팽이 길 따라가기 ${n}/${SL_GOAL1158}`,sub:`반짝이는 길 끝 찾기 · 달팽이 ${slKinds1158()}/${SLK1158.length}`,r:Math.min(0.99,n/SL_GOAL1158),rw:`🪙${SL_RW1158} ✨1`,btn:'반짝이는 길 찾기',go:'sl1158'};
    let i=-1;for(const k of ['jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){slErr1158(e);}return G;};}
/* 점검용: 지금 이어서 그을 곳부터 길 점들의 화면 좌표 */
function slScrPts1158(from,step){const el=$('#sl1158p.on'),s=slPanS1158();if(!el||!s)return null;const sv=el.querySelector('.sv svg');if(!sv)return null;const r=sv.getBoundingClientRect(),out=[];
  for(let j=(from==null?s.prog:from);j<s.pts.length;j+=(step||2))out.push([r.left+s.pts[j][0]/SL_W1158*r.width,r.top+s.pts[j][1]/SL_H1158*r.height]);
  const L=s.pts[s.pts.length-1];out.push([r.left+L[0]/SL_W1158*r.width,r.top+L[1]/SL_H1158*r.height]);return out;}
function slSvgXY1158(x,y){const el=$('#sl1158p.on');if(!el)return null;const sv=el.querySelector('.sv svg');if(!sv)return null;const r=sv.getBoundingClientRect();return [r.left+x/SL_W1158*r.width,r.top+y/SL_H1158*r.height];}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{SL1158:{get:()=>SL1158,configurable:true},SLK1158:{value:SLK1158,configurable:true},slSpawn1158:{value:slSpawn1158,configurable:true},slClear1158:{value:slClear1158,configurable:true},
  slFrame1158:{value:slFrame1158,configurable:true},slN1158:{value:slN1158,configurable:true},slKinds1158:{value:slKinds1158,configurable:true},slToday1158:{value:slToday1158,configurable:true},slNear1158:{value:slNear1158,configurable:true},
  slAim1158:{value:slAim1158,configurable:true},slLabel1158:{value:slLabel1158,configurable:true},slPanel1158:{value:slPanel1158,configurable:true},slOpen1158:{value:slOpen1158,configurable:true},slDown1158:{value:slDown1158,configurable:true},slMove1158:{value:slMove1158,configurable:true},
  slUp1158:{value:slUp1158,configurable:true},slHint1158:{value:slHint1158,configurable:true},slFind1158:{value:slFind1158,configurable:true},slDone1158:{value:slDone1158,configurable:true},slTick1158:{value:slTick1158,configurable:true},slSnailSvg1158:{value:slSnailSvg1158,configurable:true},
  slScrPts1158:{value:slScrPts1158,configurable:true},slSvgXY1158:{value:slSvgXY1158,configurable:true},slPlacePan1158:{value:()=>slPlacePan1158(document.querySelector('#sl1158p')),configurable:true},
  goals1158:{value:()=>goals1300(),configurable:true},goGo1158:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
