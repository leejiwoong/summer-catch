/* ================= v1.133 숲속 거미줄 관찰 (여름 숲 관찰, C4) =================
   - 매미 허물이 나오는 숲 지역(v1.126과 같은 17곳)의 낮에, 내 둘레 나무(6~35m) 옆에 둥근 거미줄이 쳐져 있어요(한 번에 최대 2개).
     거미줄은 나무 줄기와 땅에 실로 매여 있고, 이슬방울이 햇빛에 반짝여요. 집·땅속·물속·바다에선 안 나와요(허물과 같은 자리 규칙).
   - 거미줄은 3가지: 호랑거미 그물(가운데 하얀 X자 띠), 무당거미 그물(크고 촘촘한 금빛 실), 산왕거미 그물(거미가 가장자리에 숨어 있음).
     아주 가끔(약 9%, 거미줄을 8번 넘게 봤는데 아직 못 봤으면 더 자주) '그물을 짜는 거미'가 나와요. 바퀴살 세로줄부터 빙글빙글 가로줄까지 1분쯤 걸려 짜요.
   - 가까이(3m 안) 가면 살펴봐요. 거미줄은 망가뜨리지 않고 보기만 해요. 살펴보면 그물이 살짝 떨리고, 산왕거미는 먹이인 줄 알고 가운데로 달려와요.
   - 이름표('반짝이는 게 있어요 · n m' → 아는 그물은 이름), 처음 보는 그물은 🪙10, 오늘 거미줄 4개 살펴보면 🪙30 ✨1(하루 한 번).
   - 같이 다니는 친구(v1.98)가 "저기 거미줄이 반짝여!"라고 알려 줘요(하루 한 번).
   - 길잡이 '🕸️ 거미줄 n/4'·'거미줄 찾기'(가장 가까운 거미줄 쪽 보기). 업적 '거미줄 박사'(그물 3가지 + 그물 짜는 거미, 🪙120 ✨3, 칭호).
   - 저장: 형식 v13 그대로. save.trk.wb1133 {k:{종류:처음 본 날},N,d,n,b}는 살펴볼 때만 써요(거미줄 자리는 기억만).
*/
const WB1133={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,hudHide:0,
  n:{spawn:0,see:0,newk:0,bonus:0,say:0,go:0,fail:0,spun:0}};
const WB_GOAL1133=4,WB_RW1133=30,WB_NEW1133=10,WB_MAX1133=2,WB_SC1133=3.2,WB_SEE1133=3.0,WB_SPIN1133=60;
const WBK1133=[
  {id:'tiger',nm:'호랑거미 그물',sp:'호랑거미',w:4,R:0.8,rad:26,turn:11,zig:1,silk:0xffffff,
    fact:'노랑·검정 줄무늬 호랑거미예요. 그물 가운데에 하얀 지그재그 띠를 X자로 짜 놓아요. 새가 그물을 알아보고 피해 가게 하는 표시라고 해요.'},
  {id:'joro',nm:'무당거미 그물',sp:'무당거미',w:3,R:1.0,rad:36,turn:18,silk:0xfff0b0,
    fact:'다리가 아주 긴 무당거미예요. 실이 햇빛에 금빛으로 보이고 그물 눈이 아주 촘촘해요. 늦여름부터 가을까지 숲에서 많이 보여요.'},
  {id:'garden',nm:'산왕거미 그물',sp:'산왕거미',w:3,R:0.85,rad:22,turn:10,edge:1,silk:0xffffff,
    fact:'동글동글 통통한 산왕거미예요. 낮에는 그물 가장자리에 숨어 있다가, 그물이 떨리면 먹이가 걸린 줄 알고 가운데로 달려와요.'},
  {id:'spin',nm:'그물을 짜는 거미',sp:'호랑거미',w:0,rare:1,R:0.8,rad:26,turn:11,silk:0xffffff,
    fact:'거미가 지금 그물을 짜고 있어요! 먼저 바퀴살 같은 세로줄을 걸고, 가운데에서 바깥으로 빙글빙글 가로줄을 감아요. 가로줄에는 끈끈한 방울이 붙어 있어요.'}];
const WBI1133={};for(const k of WBK1133)WBI1133[k.id]=k;
function wbErr1133(e){if(!WB1133.err){WB1133.err=String(e&&e.stack||e);console.warn('wb1133',e);}}
function wbRec1133(){try{const s=save.trk&&save.trk.wb1133;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function wbKinds1133(){const r=wbRec1133();if(!r||!r.k||typeof r.k!=='object')return 0;return WBK1133.filter(k=>r.k[k.id]).length;}
function wbN1133(){const r=wbRec1133();return (r&&+r.N)||0;}
function wbToday1133(){const r=wbRec1133();return r&&r.d===dstr()?(+r.n||0):0;}
function wbBonusToday1133(){const r=wbRec1133();return !!(r&&r.b===dstr());}
function wbKnown1133(id){const r=wbRec1133();return !!(r&&r.k&&r.k[id]);}
function wbPlaceOk1133(){try{return csPlaceOk1126();}catch(e){return false;}}
/* 재료(같이 써요) */
const WBM1133={};
function wbMat1133(k,f){if(!WBM1133[k])WBM1133[k]=f();return WBM1133[k];}
function wbLam1133(c){return wbMat1133('l'+c,()=>{const m=new T.MeshLambertMaterial({color:c});m.emissive=new T.Color(c).multiplyScalar(0.2);return m;});}
function wbSilk1133(c){return wbMat1133('s'+c,()=>new T.LineBasicMaterial({color:c,transparent:true,opacity:0.95,depthWrite:false}));}
const WB_DEW1133=new T.PointsMaterial({color:0xeefcff,size:0.045,transparent:true,opacity:0.9,depthWrite:false});
const WB_VEIL1133=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.1,depthWrite:false,side:T.DoubleSide});
const WB_ZIG1133=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.92,side:T.DoubleSide});
/* 거미(머리는 아래, 배는 위: 둥근 그물 거미는 머리를 아래로 두고 매달려 있어요). 그물 면이 xy, 앞은 +z */
function wbSpider1133(K){const g=new T.Group(),L=0.045,ball=wbMat1133('ball',()=>new T.SphereGeometry(1,10,8)),leg=wbMat1133('leg',()=>new T.CylinderGeometry(0.5,0.35,1,5)),
  box=wbMat1133('box',()=>new T.BoxGeometry(1,1,1));
  const P={tiger:{ab:0xf2d02a,band:0x1e1a12,leg:0x2a2216,ax:0.44,ay:0.62,ll:1.7},joro:{ab:0xe6c845,band:0x234856,leg:0x1a1a1a,ax:0.32,ay:0.95,ll:2.6,red:1},
    garden:{ab:0x7a5232,band:0x4a3018,leg:0x5a3a22,ax:0.55,ay:0.6,ll:1.4}}[K.id==='spin'?'tiger':K.id];
  const add=(geo,mat,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);return m;};
  const ay=L*P.ay,ax=L*P.ax;add(ball,wbLam1133(P.ab),0,ay*0.55,0,ax,ay,L*0.32);
  add(ball,wbLam1133(P.band),0,-L*0.55,0,L*0.24,L*0.28,L*0.2);
  for(let i=0;i<3;i++){const yy=(i-1)*0.42,w=Math.sqrt(Math.max(0.05,1-yy*yy))*ax*2*1.02;add(box,wbLam1133(P.band),0,ay*0.55+yy*ay,0,w,L*0.075,L*0.66);}
  if(P.red)add(ball,wbLam1133(0xd8402a),0,ay*0.1,-L*0.22,L*0.12,L*0.16,L*0.08);
  const dirs=[-72,-38,14,52];
  for(const sx of [-1,1])for(let i=0;i<4;i++){const f=dirs[i]*Math.PI/180,len=L*P.ll*(i===0?1.15:i===3?1.05:0.85),dx=Math.cos(f)*sx,dy=Math.sin(f);
    const m=new T.Mesh(leg,wbLam1133(P.leg));m.scale.set(L*0.07,len,L*0.07);m.position.set(dx*len/2,-L*0.5+dy*len/2,0);m.rotation.z=Math.atan2(dy,dx)-Math.PI/2;g.add(m);}
  g.scale.setScalar(WB_SC1133);return g;}
/* 그물 실: 앞쪽 = 바퀴살(세로줄)·바깥 틀, 뒤쪽 = 가로줄(나선). 그물 짜는 거미는 drawRange로 조금씩 보여 줘요 */
function wbWeb1133(K){const RW=K.R,nR=K.rad,turns=K.turn,v=[],ang=[],rr=[],spi=[];
  for(let i=0;i<nR;i++){ang.push(i/nR*Math.PI*2+R(-0.06,0.06));rr.push(RW*R(0.86,1));}
  const hub=RW*0.05;for(let i=0;i<nR;i++){v.push(Math.cos(ang[i])*hub,Math.sin(ang[i])*hub,0,Math.cos(ang[i])*rr[i],Math.sin(ang[i])*rr[i],0);}
  for(let i=0;i<nR;i++){const j=(i+1)%nR;v.push(Math.cos(ang[i])*rr[i],Math.sin(ang[i])*rr[i],0,Math.cos(ang[j])*rr[j],Math.sin(ang[j])*rr[j],0);}
  const radialV=v.length/3,r0=RW*0.16,tot=turns*nR;let px=null,py=null;
  for(let k=0;k<=tot;k++){const i=k%nR,f=k/tot,r=(r0+(0.92-0.16)*RW*f)*rr[i]/RW,x=Math.cos(ang[i])*r,y=Math.sin(ang[i])*r;
    if(px!==null)v.push(px,py,0,x,y,0);px=x;py=y;spi.push([x,y]);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
  const dv=[];for(let n=0;n<56;n++){const p=spi[Math.floor(Math.random()*spi.length)];dv.push(p[0]+R(-0.006,0.006),p[1]-0.004,0.003);}
  const dgeo=new T.BufferGeometry();dgeo.setAttribute('position',new T.Float32BufferAttribute(dv,3));
  return {geo,dgeo,radialV,total:v.length/3,spi,rr,ang};}
function wbPickK1133(o){if(o&&o.kind&&WBI1133[o.kind])return WBI1133[o.kind];
  const rareP=wbKnown1133('spin')?0.06:wbN1133()>=8?0.2:0.09;if(!WB1133.list.some(s=>s.k.rare)&&Math.random()<rareP)return WBI1133.spin;
  let tot=0;for(const k of WBK1133)tot+=k.w;let r=Math.random()*tot;for(const k of WBK1133){if(!k.w)continue;r-=k.w;if(r<=0)return k;}return WBK1133[0];}
function wbTrees1133(o){o=o||{};const fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw),A=[];
  for(const t of (W.trees||[])){if(t.kind==='palm')continue;const dx=t.x-player.x,dz=t.z-player.z,d=Math.hypot(dx,dz);if(d<(o.min||6)||d>(o.max||35))continue;
    if(WB1133.list.some(s=>s.t===t))continue;try{if(CS1126.list.some(s=>s.t===t))continue;}catch(e){}if(isWater(t.x,t.z))continue;const cs=d>0.01?(dx*fx+dz*fz)/d:1;
    A.push({t,d,sc:(o.dist!=null?-Math.abs(d-o.dist)*2:0)+cs*5+Math.random()*3});}
  A.sort((a,b)=>b.sc-a.sc);return A;}
function wbSpawn1133(o){o=o||{};try{if(!wbPlaceOk1133()&&!o.force)return null;if(WB1133.list.length>=(o.cap||WB_MAX1133)&&!o.force)return null;
  const c=wbTrees1133(o)[0]||(o.max?null:wbTrees1133(Object.assign({},o,{max:60}))[0]);if(!c){WB1133.n.fail++;return null;}const t=c.t,K=wbPickK1133(o),Rw=K.R;
  const a0=Math.atan2(player.z-t.z,player.x-t.x),side=o.side||(Math.random()<0.5?-1:1),ap=a0+side*Math.PI/2+(o.face?0:R(-0.35,0.35));
  const hC=o.h!=null?o.h:Rw+R(0.35,0.7),tr=lerp(t.rb,t.rt,Math.min(1,hC/t.H)),off=tr+Rw+0.12;
  const x=t.x+Math.cos(ap)*off,z=t.z+Math.sin(ap)*off,gy=heightAt(x,z),y=gy+hC;
  const grp=new T.Group();grp.position.set(x,y,z);grp.rotation.y=-ap;
  const W1=wbWeb1133(K),lines=new T.LineSegments(W1.geo,wbSilk1133(K.silk));grp.add(lines);
  const dew=new T.Points(W1.dgeo,WB_DEW1133);grp.add(dew);
  const veil=new T.Mesh(wbMat1133('veil',()=>new T.CircleGeometry(1,28)),WB_VEIL1133);veil.scale.setScalar(Rw*0.95);veil.position.z=-0.002;grp.add(veil);
  /* 매는 실: 줄기 쪽(-x) 두 줄, 위로 한 줄, 땅으로 두 줄 */
  const ax=-(Rw+0.12),av=[];const rim=(a)=>[Math.cos(a)*Rw*0.93,Math.sin(a)*Rw*0.93];
  for(const [a,ty] of [[Math.PI*0.82,0.35*Rw],[Math.PI*1.18,-0.3*Rw]]){const p=rim(a);av.push(p[0],p[1],0,ax,ty,0);}
  {const p=rim(Math.PI*0.55);av.push(p[0],p[1],0,ax*0.7,Rw+0.4,0);}
  {const p=rim(Math.PI*1.5);av.push(p[0],p[1],0,R(-0.1,0.1),gy-y+0.03,0);}
  {const p=rim(Math.PI*1.85);av.push(p[0],p[1],0,Rw+0.35,gy-y+0.03,0);}
  const ag=new T.BufferGeometry();ag.setAttribute('position',new T.Float32BufferAttribute(av,3));grp.add(new T.LineSegments(ag,wbSilk1133(K.silk)));
  if(K.zig){/* X자 하얀 지그재그 띠: 대각선 4개, 짧은 띠 조각 7개를 엇갈려 이어요 */const zg=wbMat1133('zig',()=>new T.PlaneGeometry(1,1));const n=7,len=Rw*0.5,seg=len/n,amp=Rw*0.035;
    for(const a of [Math.PI/4,Math.PI*3/4,Math.PI*5/4,Math.PI*7/4]){const ca=Math.cos(a),sa=Math.sin(a),px=-sa,py=ca;let x0=ca*Rw*0.1,y0=sa*Rw*0.1;
      for(let i=0;i<n;i++){const o1=(i%2?amp:-amp),o0=(i%2?-amp:amp),bx=ca*Rw*0.1+ca*seg*(i+1)+px*o1,by=sa*Rw*0.1+sa*seg*(i+1)+py*o1,ax0=(i===0?x0:ca*Rw*0.1+ca*seg*i+px*o0),ay0=(i===0?y0:sa*Rw*0.1+sa*seg*i+py*o0);
        const m=new T.Mesh(zg,WB_ZIG1133),dl=Math.hypot(bx-ax0,by-ay0);m.scale.set(dl*1.08,Rw*0.026,1);m.position.set((ax0+bx)/2,(ay0+by)/2,0.002);m.rotation.z=Math.atan2(by-ay0,bx-ax0);grp.add(m);}}}
  const sp=wbSpider1133(K);sp.position.set(0,0,0.006);grp.add(sp);
  const s={id:++WB1133.id,k:K,t,x,y,z,grp,lines,dew,sp,W:W1,R:Rw,born:now,obs:false,shake:-1,run:null,prog:K.rare?0:1};
  if(K.edge){const a=Math.PI*0.75+R(-0.25,0.25);s.home=[Math.cos(a)*Rw*0.88,Math.sin(a)*Rw*0.88];sp.position.set(s.home[0],s.home[1],0.006);sp.rotation.z=a+Math.PI/2;}
  if(K.rare){W1.geo.setDrawRange(0,0);dew.visible=false;veil.visible=false;}
  scene.add(grp);WB1133.list.push(s);WB1133.n.spawn++;return s;}catch(e){wbErr1133(e);return null;}}
function wbDrop1133(s){try{scene.remove(s.grp);s.W.geo.dispose();s.W.dgeo.dispose();}catch(e){}const i=WB1133.list.indexOf(s);if(i>=0)WB1133.list.splice(i,1);}
function wbClear1133(){for(const s of WB1133.list.slice())wbDrop1133(s);WB1133.next=0;}
function wbRecAdd1133(K){const td=dstr(),o=wbRec1133()||{k:{},N:0,n:0};if(!o.k||typeof o.k!=='object')o.k={};if(o.d!==td){o.d=td;o.n=0;}
  const isNew=!o.k[K.id];if(isNew){o.k[K.id]=td;WB1133.n.newk++;}o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;save.trk=save.trk||{};save.trk.wb1133=o;return {o,isNew};}
function wbSee1133(s){if(s.obs)return;s.obs=true;WB1133.n.see++;const K=s.k,{o,isNew}=wbRecAdd1133(K),td=dstr(),kinds=wbKinds1133();
  let c=isNew?WB_NEW1133:0,sd=0;
  const how=K.rare?'바퀴살부터 빙글빙글 짜고 있어요':K.edge?`${K.sp}가 떨림을 느끼고 가운데로 달려와요`:`${K.sp}가 그물 가운데에 있어요`;
  let msg=isNew?`🕸️ 새 거미줄! ${K.nm} 🪙${WB_NEW1133} · ${how} · 거미줄 ${kinds}/${WBK1133.length}`:`🕸️ ${K.nm} · ${how} · 오늘 ${Math.min(o.n,WB_GOAL1133)}/${WB_GOAL1133}`;
  if(o.n>=WB_GOAL1133&&o.b!==td){o.b=td;WB1133.n.bonus++;c+=WB_RW1133;sd=1;msg=`🕸️ 오늘 거미줄 ${WB_GOAL1133}개 살펴보기 완료! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  s.shake=now;if(K.edge)s.run=now;
  try{cBurst('spark',{x:s.x,y:s.y,z:s.z},12,0.8);}catch(e){}try{sfx(isNew||sd?'rare':'hop');}catch(e){}
  toast(msg,isNew||sd?3:2);WB1133.last=msg;WB1133.next=Math.max(WB1133.next,now+R(25,50));
  if(o.N===1)setTimeout(()=>{try{tip('wb1133','🕸️ 거미는 배 끝에서 실을 뽑아 그물을 짜요. 거미줄은 망가뜨리지 말고 보기만 해요. 햇빛에 이슬방울이 반짝이는 곳을 찾아봐요!');}catch(e){}},2600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function wbFrame1133(dt){try{if(!started)return;const ok=wbPlaceOk1133();
  if(WB1133.reg!==(REG&&REG.id)){WB1133.reg=REG&&REG.id;WB1133.next=now+R(6,12);}
  if(ok&&!isNight&&!WB1133.noAuto&&now>WB1133.next&&WB1133.list.length<WB_MAX1133){const s=wbSpawn1133();WB1133.next=now+(s?(WB1133.list.length<2?R(10,18):R(25,50)):8);}
  WB_DEW1133.opacity=0.6+0.35*Math.sin(now*2.7);WB_DEW1133.size=0.04+0.01*Math.sin(now*1.9);
  const onG=Math.abs(camera.position.y-EYE-heightAt(player.x,player.z))<0.6;
  for(const s of WB1133.list.slice()){const d=Math.hypot(player.x-s.x,player.z-s.z);
    if(d>70){wbDrop1133(s);continue;}
    s.grp.visible=ok;
    if(s.prog<1){s.prog=Math.min(1,(now-s.born)/WB_SPIN1133);const W1=s.W,rv=W1.radialV,tv=W1.total;
      let cnt,sx,sy;if(s.prog<0.3){const f=s.prog/0.3;cnt=Math.floor(rv*f/2)*2;const i=Math.max(0,Math.min(W1.ang.length-1,Math.floor(cnt/2)-1));sx=Math.cos(W1.ang[i])*W1.rr[i]*0.9;sy=Math.sin(W1.ang[i])*W1.rr[i]*0.9;}
      else{const f=(s.prog-0.3)/0.7;cnt=rv+Math.floor((tv-rv)*f/2)*2;const k=Math.max(0,Math.min(W1.spi.length-1,Math.floor((cnt-rv)/2)));sx=W1.spi[k][0];sy=W1.spi[k][1];}
      W1.geo.setDrawRange(0,s.prog>=1?tv:cnt);s.sp.position.set(sx,sy,0.006);s.sp.rotation.z=Math.atan2(sy,sx)+Math.PI/2;
      if(s.prog>=1){s.dew.visible=true;s.grp.children.forEach(m=>{m.visible=true;});s.sp.position.set(0,0,0.006);s.sp.rotation.z=0;WB1133.n.spun++;}}
    if(s.shake>=0){const k=now-s.shake;if(k>1.4){s.shake=-1;s.lines.position.z=0;s.dew.position.z=0;}else{const zz=Math.sin(k*28)*0.025*(1-k/1.4);s.lines.position.z=zz;s.dew.position.z=zz;}}
    if(s.run!=null&&s.home){const k=Math.min(1,(now-s.run)/1.4),e=k*k*(3-2*k);s.sp.position.set(s.home[0]*(1-e),s.home[1]*(1-e),0.006);s.sp.rotation.z=(Math.atan2(s.home[1],s.home[0])+Math.PI/2)*(1-e);if(k>=1)s.run=null;}
    if(!ok||!onG)continue;
    if(!s.obs&&d<WB_SEE1133)wbSee1133(s);}}catch(e){wbErr1133(e);}}
{const _uf1133=updFx;updFx=function(dt,t){const o=_uf1133.apply(this,arguments);wbFrame1133(dt);return o;};}
{const _br1133=buildRegion;buildRegion=function(){wbClear1133();WB1133.reg=null;return _br1133.apply(this,arguments);};}
/* 이름표 */
document.body.insertAdjacentHTML('beforeend','<div id="wb1133"><b></b><small></small></div>');
const _wbV1133=new T.Vector3();
function wbNear1133(o){o=o||{};let b=null,bd=1e9;for(const s of WB1133.list){if(o.unseen&&s.obs)continue;const d=Math.hypot(s.x-player.x,s.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function wbScr1133(s){_wbV1133.set(s.x,s.y+s.R+0.08,s.z).project(camera);if(_wbV1133.z>1||_wbV1133.z<-1)return null;
  const x=(_wbV1133.x+1)/2*innerWidth,y=(1-_wbV1133.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function wbLabel1133(){const el=$('#wb1133');if(!el)return;try{if(!started||paused()||!wbPlaceOk1133()||!WB1133.list.length){el.classList.remove('on');WB1133.lab=null;return;}
  let best=null,bd=1e9;for(const s of WB1133.list){const d=Math.hypot(s.x-player.x,s.z-player.z);if(d>(s.obs?6:14))continue;const p=wbScr1133(s);if(!p)continue;
    const sc=d+(s.obs?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best){el.classList.remove('on');WB1133.lab=null;return;}const s=best.s,K=s.k,kn=wbKnown1133(K.id);
  el.querySelector('b').textContent=s.obs?`🕸️ ${K.nm} ✓`:kn&&best.d<7?`🕸️ ${K.nm}`:'✨ 반짝이는 게 있어요';
  el.querySelector('small').textContent=s.obs?(K.rare&&s.prog<1?`그물을 짜는 중 ${Math.round(s.prog*100)}% · `:'')+K.fact:`가까이 가서 살펴봐요 · ${Math.max(1,Math.round(best.d))}m`;
  el.classList.toggle('ob',!!s.obs);el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  /* v1.134.1: 그물이 화면 가장자리에 있으면 이름표가 화면 밖으로 잘렸어요(세로 폰 왼쪽 -45px) → 화면 안으로 당겨요 */
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5){el.style.left=Math.round(cx)+'px';WB1133.clampX=(WB1133.clampX||0)+1;}
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  /* 왼쪽 위 지도·하트(#tl)와 알림(#toast)을 가리면 그 아래로 내려요(세로 폰에서 가까이 볼 때 그물 위쪽이 화면 위에 걸려요) */
  {let lr0=el.getBoundingClientRect(),low=0;for(const q of ['#tl','#toast']){const e2=document.querySelector(q);if(!e2)continue;const cs=getComputedStyle(e2);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.05)continue;const r=e2.getBoundingClientRect();if(r.width<2||r.height<2)continue;
    if(lr0.left<r.right&&r.left<lr0.right&&lr0.top<r.bottom&&r.top<lr0.bottom)low=Math.max(low,r.bottom);}
    if(low){const top=Math.round(low+lr0.height+14);if(top<innerHeight*0.8){el.style.top=top+'px';WB1133.moved=(WB1133.moved||0)+1;lr0=el.getBoundingClientRect();
      for(const q of ['#tl','#toast']){const e2=document.querySelector(q);if(!e2)continue;const cs=getComputedStyle(e2);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.05)continue;const r=e2.getBoundingClientRect();if(r.width>1&&lr0.left<r.right&&r.left<lr0.right&&lr0.top<r.bottom&&r.top<lr0.bottom){el.classList.remove('on');WB1133.lab=null;WB1133.hudHide++;return;}}}
      else{el.classList.remove('on');WB1133.lab=null;WB1133.hudHide++;return;}}}
  const lr=el.getBoundingClientRect();for(const b of document.querySelectorAll('button,[role=button]')){if(b.closest('.ov'))continue;const br=b.getBoundingClientRect();if(br.width<2||br.height<2)continue;const cs=getComputedStyle(b);if(cs.visibility==='hidden'||+cs.opacity===0||cs.display==='none'||cs.pointerEvents==='none')continue;
    if(lr.left<br.right&&br.left<lr.right&&lr.top<br.bottom&&br.top<lr.bottom){el.classList.remove('on');WB1133.lab=null;WB1133.hudHide++;return;}}
  WB1133.lab={id:s.id,obs:s.obs,t:el.querySelector('b').textContent};}catch(e){el.classList.remove('on');wbErr1133(e);}}
setInterval(wbLabel1133,200);
document.head.insertAdjacentHTML('beforeend',`<style id="wb1133s">
#wb1133{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(244,250,255,.93);color:#2a4258;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.18);max-width:230px;border:2px solid #9cc6e4}
#wb1133.on{display:block}#wb1133 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#wb1133 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#wb1133.ob{border-color:#7cc46a}
@media (max-width:520px){#wb1133{max-width:180px}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function wbFriendTick1133(){try{if(typeof cmpPet198!=='function'||WB1133.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!wbPlaceOk1133())return;const nr=wbNear1133({unseen:true});if(!nr||nr.d>20)return;
  const t=nr.s.k.rare?`${p.nm}: 쉿! 저기서 거미가 그물을 짜고 있어 🕸️`:`${p.nm}: 저기 나무 옆에 거미줄이 반짝여! 망가뜨리지 말고 보자 🕸️`;
  if(cmpSay198(t,5)){WB1133.saidD=dstr();WB1133.n.say++;WB1133.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){wbErr1133(e);}}
setInterval(wbFriendTick1133,900);
A13('wb4',3,'거미줄 박사','숲에서 거미줄 3가지를 살펴보고 그물 짜는 거미도 보기',()=>wbKinds1133(),WBK1133.length,{c:120,s:3},'거미줄 박사');
/* 길잡이 */
function wbAim1133(s){const nr=s?{s,d:Math.hypot(s.x-player.x,s.z-player.z)}:wbNear1133({unseen:true});if(!nr)return null;
  player.yaw=Math.atan2(-(nr.s.x-player.x),-(nr.s.z-player.z));player.pitch=Math.max(-0.6,Math.min(0.4,Math.atan2(nr.s.y-camera.position.y,Math.max(0.5,nr.d))+(nr.d<6?0.12:0.04)));return nr;}
{const _go1133=goGo1300;goGo1300=function(go){if(go==='wb1133'){$('#quest').classList.remove('on');G1300.go++;WB1133.n.go++;
  try{const nr=wbAim1133();toast(nr?`🕸️ 저 나무 옆을 봐요! 약 ${Math.max(1,Math.round(nr.d))}m 앞에 거미줄이 있어요`:'🕸️ 낮에 숲 나무 옆을 잘 살펴봐요. 이슬이 반짝이는 거미줄이 있을 거예요',2.8);}catch(e){wbErr1133(e);}return;}
  return _go1133.apply(this,arguments);};}
{const _g1133=goals1300;goals1300=function(){const G=_g1133.apply(this,arguments);try{
  if(wbPlaceOk1133()&&!wbBonusToday1133()&&!G.some(g=>g.k==='wb1133')){const nr=wbNear1133({unseen:true});if(nr&&nr.d<45){const n=wbToday1133();
    const it={k:'wb1133',t:`🕸️ 거미줄 ${n}/${WB_GOAL1133}`,sub:`낮에 숲 나무 옆을 살펴봐요 · 거미줄 ${wbKinds1133()}/${WBK1133.length}`,r:Math.min(0.99,n/WB_GOAL1133),rw:`🪙${WB_RW1133} ✨1`,btn:'거미줄 찾기',go:'wb1133'};
    let i=-1;for(const k of ['cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){wbErr1133(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{WB1133:{get:()=>WB1133,configurable:true},wbSpawn1133:{value:wbSpawn1133,configurable:true},wbClear1133:{value:wbClear1133,configurable:true},
  wbFrame1133:{value:wbFrame1133,configurable:true},wbN1133:{value:wbN1133,configurable:true},wbKinds1133:{value:wbKinds1133,configurable:true},wbToday1133:{value:wbToday1133,configurable:true},
  wbNear1133:{value:wbNear1133,configurable:true},wbAim1133:{value:wbAim1133,configurable:true},wbLabel1133:{value:wbLabel1133,configurable:true},wbScr1133:{value:wbScr1133,configurable:true},
  wbSee1133:{value:wbSee1133,configurable:true},wbPlaceOk1133:{value:wbPlaceOk1133,configurable:true},wbFriend1133:{value:wbFriendTick1133,configurable:true},WBK1133:{value:WBK1133,configurable:true}});}catch(e){}}
