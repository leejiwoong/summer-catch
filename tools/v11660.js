/* ================= v1.166 이끼 돋보기 관찰 (C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 8~15m 풀밭에 이끼 덮인 돌이 있고 그 위에서 작은 친구가 꼬물꼬물해요.
   - 가까이 가면 이름표가 '🔍 돋보기로 들여다보기' 버튼이 돼요. 누르면 돋보기 속 이끼 숲 그림이 나와요.
     새 놀이 = 두 손가락 벌리기/모으기(핀치): 두 손가락을 쫙 벌리면 크게, 모으면 작게 보여요. 한 손가락으로 밀면 돋보기가 움직여요.
     작은 친구를 '충분히 크게' 키워서 가운데 동그라미 안에 두고 잠깐(0.9초) 그대로 있으면 찾기 성공.
     가운데에 있는데 작으면 '조금 더 크게!', 크게 봤는데 가운데가 아니면 '가운데 동그라미로' 안내. 톡토기는 처음 가운데에 오면 톡! 튀어서 다시 찾아야 해요.
     7초 동안 아무것도 안 하면 친구 자리가 반짝이고, 두 손가락이 어려운 아이를 위해 ➕/➖ 단추가 나와요(시간 제한 없음).
   - 작은 친구 5가지: 공벌레·곰개미·깡충거미·톡토기, 가끔 늦반딧불이 애벌레.
   - 처음 찾은 친구면 🪙15, 오늘 2마리 찾으면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🔍 이끼 돋보기 관찰 n/2'·'이끼 돌 찾기', 업적 '이끼 돋보기 탐험가'(5가지).
   - 저장: 형식 v13 그대로. save.trk.zm1166 {k:{종류:처음 찾은 날},c:{종류:찾은 수},N,d,n,b,x(가장 크게 본 배율)}은 찾기에 성공했을 때만 써요.
*/
const ZM1166={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,pan:null,hudHide:0,hidWhy:'',why:'',fr:0,pass:0,hintMs:7000,holdMs:900,ring:30,zMax:4,fitH:'',fitLog:[],
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,open:0,down:0,move:0,pinch:0,pan2:0,wheel:0,btn:0,small:0,off:0,jump:0,hint:0,tap:0,pan:0,tick:0,found:0,place:0}};
const ZM_GOAL1166=2,ZM_RW1166=30,ZM_NEW1166=15,ZM_NEAR1166=4.4,ZM_OKMS1166=3600,ZM_W1166=300,ZM_H1166=170,ZM_CX1166=150,ZM_CY1166=85,ZM_LR1166=78,ZM_BX1166=232;
/* 작은 친구(위에서 본 그림: 몸 가운데 0,0, 머리 = +x, 길이 약 30칸). L = 이끼 숲에서의 몸길이(칸), need = 찾으려면 필요한 배율 */
const ZMK1166=[
  {id:'pill',nm:'공벌레',i:'가',eul:'를',w:3,need:1.4,L:10,sp:1.2,len:'몸 약 1cm',hint:'축축한 이끼 밑을 좋아하는 회색 친구',fact:'공벌레는 놀라면 몸을 동그랗게 말아 공처럼 변해요. 곤충이 아니라 새우·게와 같은 갑각류 친구라서 축축한 곳을 좋아해요.'},
  {id:'ant',nm:'곰개미',i:'가',eul:'를',w:3,need:1.8,L:7,sp:4,len:'몸 약 5mm',hint:'이끼 숲 사이를 바쁘게 걷는 까만 친구',fact:'우리나라 어디서나 흔한 까만 개미예요. 몸이 작아서 이끼 사이를 숲길처럼 다니며 먹이를 찾아요.'},
  {id:'spider',nm:'깡충거미',i:'가',eul:'를',w:2,need:2.0,L:6.5,sp:0,len:'몸 약 6mm',hint:'큰 눈 두 개로 깡충 뛰는 친구',fact:'깡충거미는 눈이 8개인데 앞쪽 큰 눈 두 개로 아주 또렷하게 봐요. 거미줄을 치지 않고 살금살금 다가가 깡충 뛰어서 사냥해요.'},
  {id:'spring',nm:'톡토기',i:'가',eul:'를',w:2,need:2.8,L:4.2,sp:0,len:'몸 약 2mm',hint:'아주아주 작아서 크게 봐야 하는 친구',fact:'톡토기는 몸이 1~2mm밖에 안 되는 아주 작은 친구예요. 배 밑에 접어 둔 꼬리 같은 도약기를 튕겨서 톡! 하고 튀어 올라요.'},
  {id:'larva',nm:'늦반딧불이 애벌레',i:'가',eul:'를',w:0,rare:1,need:1.6,L:11,sp:0.9,len:'몸 약 2cm',hint:'가끔 나타나는, 꽁무니가 반짝이는 친구',fact:'늦반딧불이는 애벌레 때부터 꽁무니에서 빛이 나요. 축축한 풀숲과 이끼 사이에서 달팽이를 잡아먹으며 자라요.'}];
const ZMI1166={};for(const k of ZMK1166)ZMI1166[k.id]=k;
function zmErr1166(e){if(!ZM1166.err){ZM1166.err=String(e&&e.stack||e);console.warn('zm1166',e);}}
function zmRec1166(){try{const s=save.trk&&save.trk.zm1166;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function zmKinds1166(){const r=zmRec1166();if(!r||!r.k||typeof r.k!=='object')return 0;return ZMK1166.filter(k=>r.k[k.id]).length;}
function zmN1166(){const r=zmRec1166();return (r&&+r.N)||0;}
function zmToday1166(){const r=zmRec1166();return r&&r.d===dstr()?(+r.n||0):0;}
function zmBonusToday1166(){const r=zmRec1166();return !!(r&&r.b===dstr());}
function zmKnown1166(id){const r=zmRec1166();return !!(r&&r.k&&r.k[id]);}
function zmPlaceOk1166(){try{return csPlaceOk1126();}catch(e){return false;}}
function zmMs1166(){return performance.now();}
function zmPickKind1166(o){if(o&&o.kind&&ZMI1166[o.kind])return ZMI1166[o.kind];
  const rareP=zmKnown1166('larva')?0.07:zmN1166()>=4?0.2:0.1;if(Math.random()<rareP)return ZMI1166.larva;
  const pool=ZMK1166.filter(k=>k.w);let tot=0;for(const k of pool)tot+=k.w;let r=Math.random()*tot;for(const k of pool){r-=k.w;if(r<=0)return k;}return pool[0];}
/* v1.164 물웅덩이 자리 검사(다른 관찰 놀이·웅덩이 모두 피함)를 그대로 써요 */
function zmGroundOk1166(x,z,R){try{return rsGroundOk1164(x,z,R);}catch(e){return true;}}
{const _wg1166=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1166.apply(this,arguments))return false;try{for(const s of ZM1166.list)if(Math.hypot(s.P.x-x,s.P.z-z)<(R||1)+s.R+2)return false;}catch(e){}return true;};}
function zmRnd1166(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
/* 이끼 숲 안에서 친구가 다니는 범위(칸) */
/* 친구는 가운데(150,85)에서 66칸 안에서만 다녀요 → 배율 1에 가운데를 보면 언제나 돋보기 안에 보여요 */
const ZM_QR1166=66;
function zmInB1166(x,y,r){const dx=x-150,dy=y-85,d=Math.hypot(dx,dy),R0=r||ZM_QR1166;if(d<=R0)return [x,y];return [150+dx/d*R0,85+dy/d*R0];}
function zmClampF1166(s){[s.fx,s.fy]=zmInB1166(s.fx,s.fy);}
/* ---------- 이끼 돌(3D) ---------- */
function zmSpawn1166(o){o=o||{};try{if(!zmPlaceOk1166()&&!o.force)return null;if(ZM1166.list.length>=(o.cap||1)&&!o.force)return null;
  const PR=0.5;let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist:R(8,15),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(zmGroundOk1166(x,z,PR+0.3)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){ZM1166.n.fail++;return null;}
  let wy=heightAt(P.x,P.z);for(let i=0;i<8;i++){const a=i*Math.PI/4;wy=Math.min(wy,heightAt(P.x+Math.cos(a)*PR,P.z+Math.sin(a)*PR));}P.y=wy;
  const K=zmPickKind1166(o),rnd=zmRnd1166(ZM1166.id*7919+Math.floor(Math.random()*1e6));
  const qa0=rnd()*6.28,qr0=36+rnd()*24,qx=150+Math.cos(qa0)*qr0,qy=85+Math.sin(qa0)*qr0*0.85;
  const s={id:++ZM1166.id,P,R:PR,K,H:0.3,grp:null,dot:null,done:false,born:now,st:'idle',untilMs:0,t0:0,p:0,seed:Math.floor(rnd()*1e9),
    fx:150,fy:85,z:1,qx,qy,qa:rnd()*6.28,hopT:0,hop:null,jmp:null,jumped:false,ptrs:new Map(),g:null,acc:0,evT:0,cen:false,big:false,inL:false,
    lastProg:0,lt:0,tw:false,say:null,found:false,foundT:0,doneT:0,dmin:1e9,zx:1,used:{pinch:0,wheel:0,btn:0,pan:0}};
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);s.grp=grp;
  /* 바닥 이끼(원판엔 polygonOffset 없이 살짝 띄움) */
  const disc=wsMat1142('disc',()=>new T.CircleGeometry(1,32));
  const moss=new T.Mesh(disc,wsLam1142(0x3f7a30));moss.rotation.x=-Math.PI/2;moss.scale.setScalar(PR+0.12);moss.position.y=0.004;grp.add(moss);
  {const root=new T.Group(),stn=[],cap=[],tf=[],ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6));
    const rk=new T.Mesh(ball);rk.scale.set(0.4,0.22,0.32);rk.position.set(0,0.1,0);rk.rotation.y=R(0,6.28);root.add(rk);stn.push(rk);
    for(let i=0;i<3;i++){const a=i*2.1+R(0,0.5),r=PR*0.75;const st=new T.Mesh(ball);st.scale.set(R(0.06,0.1),R(0.04,0.06),R(0.06,0.09));st.position.set(Math.cos(a)*r,0.02,Math.sin(a)*r);root.add(st);stn.push(st);}
    const cp=new T.Mesh(ball);cp.scale.set(0.38,0.12,0.3);cp.position.set(0.01,0.22,0);cp.rotation.y=rk.rotation.y;root.add(cp);cap.push(cp);
    for(let i=0;i<12;i++){const a=R(0,6.28),r=R(0.1,PR+0.05);const b=new T.Mesh(ball);const q=R(0.04,0.075);b.scale.set(q,q*0.55,q);b.position.set(Math.cos(a)*r,r<0.28?0.17+R(0,0.06):0.02,Math.sin(a)*r);root.add(b);tf.push(b);}
    const own=[];const add=(list,mat)=>{if(!list.length)return;const g=wsMerge1142(list,root);own.push(g);grp.add(new T.Mesh(g,mat));};
    add(stn,wsLam1142(0x7d7a70));add(cap,wsLam1142(0x5a9a3a));add(tf,wsLam1142(0x6aac44));grp.userData.own=own;}
  /* 이끼 위 꼬물꼬물(작은 점) */
  {const ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6));const d=new T.Mesh(ball,wsLam1142(K.id==='larva'?0x3a2a1a:K.id==='pill'?0x6a6e72:0x241c18));d.scale.set(0.035,0.02,0.05);d.position.set(0,0.345,0);grp.add(d);s.dot=d;}
  scene.add(grp);ZM1166.list.push(s);ZM1166.n.spawn++;return s;}catch(e){zmErr1166(e);return null;}}
function zmDrop1166(s){try{scene.remove(s.grp);for(const g of (s.grp.userData.own||[]))g.dispose();}catch(e){}const i=ZM1166.list.indexOf(s);if(i>=0)ZM1166.list.splice(i,1);zmPanel1166(true);}
function zmClear1166(){for(const s of ZM1166.list.slice())zmDrop1166(s);ZM1166.next=0;}
function zmRecFix1166(){const td=dstr(),o=zmRec1166()||{k:{},c:{},N:0,n:0,x:1};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.zm1166=o;return o;}
function zmOpen1166(s){try{if(!s||s.done||paused())return false;if(s.st==='look')return false;s.st='look';const t=zmMs1166();s.t0=t;s.lastProg=t;s.lt=t;s.evT=t;s.say=null;s.ptrs.clear();s.g=null;s.acc=0;
  ZM1166.n.open++;ZM1166.last='open';zmPanel1166(true);return true;}catch(e){zmErr1166(e);return false;}}
function zmReset1166(s){s.ptrs.clear();s.g=null;s.acc=0;s.st=s.done?'done':'idle';zmPanel1166(true);}
/* 화면(그림) 좌표 ↔ 이끼 숲 좌표 */
function zmScrOf1166(s,wx,wy){return [ZM_CX1166+(wx-s.fx)*s.z,ZM_CY1166+(wy-s.fy)*s.z];}
function zmZoomAt1166(s,z,x,y){const wx=s.fx+(x-ZM_CX1166)/s.z,wy=s.fy+(y-ZM_CY1166)/s.z;z=Math.max(1,Math.min(ZM1166.zMax,z));s.z=z;s.fx=wx-(x-ZM_CX1166)/z;s.fy=wy-(y-ZM_CY1166)/z;zmClampF1166(s);s.zx=Math.max(s.zx,z);}
function zmRebase1166(s){const a=[...s.ptrs.values()];
  if(a.length>=2){const p=a[0],q=a[1],d=Math.hypot(p.x-q.x,p.y-q.y),mx=(p.x+q.x)/2,my=(p.y+q.y)/2;s.g={t:'p',d0:Math.max(8,d),z0:s.z,wx:s.fx+(mx-ZM_CX1166)/s.z,wy:s.fy+(my-ZM_CY1166)/s.z};}
  else if(a.length===1)s.g={t:'d',x0:a[0].x,y0:a[0].y,fx0:s.fx,fy0:s.fy};else s.g=null;}
function zmBtnOn1166(s){return !!(s&&s.tw&&!s.found);}
/* 손가락 누르기: id = pointerId, (x,y) = 그림 좌표 */
function zmDown1166(s,id,x,y){try{if(!s||s.st!=='look'||s.found)return null;ZM1166.n.down++;const ms=zmMs1166();
  if(!s.ptrs.size&&zmBtnOn1166(s)&&x>=ZM_BX1166){const up=y<ZM_CY1166;zmZoomAt1166(s,s.z*(up?1.35:1/1.35),ZM_CX1166,ZM_CY1166);ZM1166.n.btn++;s.used.btn++;s.lastProg=ms;zmEval1166(s);zmPanel1166(false);return up?'plus':'minus';}
  s.ptrs.set(id,{x,y});zmRebase1166(s);s.lastProg=ms;return s.ptrs.size>=2?'pinch':'pan';}catch(e){zmErr1166(e);return null;}}
function zmMove1166(s,id,x,y){try{if(!s||s.st!=='look'||s.found||!s.ptrs.has(id))return null;ZM1166.n.move++;const ms=zmMs1166();s.ptrs.set(id,{x,y});const g=s.g;if(!g)return null;
  const z0=s.z,f0x=s.fx,f0y=s.fy;let r='pan';
  if(g.t==='p'&&s.ptrs.size>=2){const a=[...s.ptrs.values()],p=a[0],q=a[1],d=Math.hypot(p.x-q.x,p.y-q.y),mx=(p.x+q.x)/2,my=(p.y+q.y)/2;
    const z=Math.max(1,Math.min(ZM1166.zMax,g.z0*d/g.d0));s.z=z;s.fx=g.wx-(mx-ZM_CX1166)/z;s.fy=g.wy-(my-ZM_CY1166)/z;zmClampF1166(s);s.zx=Math.max(s.zx,z);
    if(Math.abs(z-z0)>0.004){ZM1166.n.pinch++;s.used.pinch++;}else ZM1166.n.pan2++;r='pinch';}
  else if(g.t==='d'){s.fx=g.fx0-(x-g.x0)/s.z;s.fy=g.fy0-(y-g.y0)/s.z;zmClampF1166(s);s.used.pan++;}
  if(Math.abs(s.z-z0)>0.003||Math.hypot(s.fx-f0x,s.fy-f0y)>0.2)s.lastProg=ms;zmEval1166(s);return r;}catch(e){zmErr1166(e);return null;}}
function zmUp1166(s,id){try{if(!s||!s.ptrs.has(id))return null;s.ptrs.delete(id);zmRebase1166(s);return 'up';}catch(e){zmErr1166(e);return null;}}
function zmWheel1166(s,dy,x,y){try{if(!s||s.st!=='look'||s.found)return null;ZM1166.n.wheel++;s.used.wheel++;zmZoomAt1166(s,s.z*Math.exp(-dy*0.0015),x,y);s.lastProg=zmMs1166();zmEval1166(s);return s.z;}catch(e){zmErr1166(e);return null;}}
function zmNeed1166(s){return s.K.need*(s.tw?0.88:1);}
function zmRingR1166(s){return ZM1166.ring+(s.tw?8:0);}
/* 지금 상태 판정: 크게(big) + 가운데(cen)를 0.9초 이어 가면 성공 */
function zmEval1166(s){try{if(!s||s.st!=='look'||s.found)return null;const ms=zmMs1166(),dt=Math.min(200,Math.max(0,ms-(s.evT||ms)));s.evT=ms;
  const [sx,sy]=zmScrOf1166(s,s.qx,s.qy),d=Math.hypot(sx-ZM_CX1166,sy-ZM_CY1166);
  s.inL=d<ZM_LR1166-4;s.cen=d<=zmRingR1166(s)&&!s.jmp;s.big=s.z>=zmNeed1166(s)-0.001;
  if(s.cen&&s.big){s.acc+=dt;s.lastProg=ms;}else s.acc=Math.max(0,s.acc-dt*2);
  if(s.cen&&!s.big&&!s.wasSmall){s.wasSmall=1;ZM1166.n.small++;}if(!s.cen)s.wasSmall=0;
  if(s.acc>=ZM1166.holdMs){if(s.K.id==='spring'&&!s.jumped)return zmJump1166(s);zmFound1166(s);return 'found';}
  return s.cen&&s.big?'hold':s.cen?'small':s.big&&s.inL?'off':'look';}catch(e){zmErr1166(e);return null;}}
/* 톡토기: 처음 가운데에 오면 톡! 튀어서 다른 데로 */
function zmJump1166(s){const ms=zmMs1166(),rnd=zmRnd1166(s.seed+31);let x1=s.qx,y1=s.qy;
  for(let i=0;i<40;i++){const a=rnd()*6.28,r=rnd()*(ZM_QR1166-6);x1=150+Math.cos(a)*r;y1=85+Math.sin(a)*r;if(Math.hypot(x1-s.qx,y1-s.qy)>=50)break;}
  s.jmp={x0:s.qx,y0:s.qy,x1,y1,t0:ms};s.jumped=true;s.acc=0;s.say={m:'jump',until:ms+2600};ZM1166.n.jump++;try{sfx('tap');}catch(e){}zmPanel1166(true);return 'jump';}
function zmHint1166(s){if(!s||s.found)return false;s.tw=true;ZM1166.n.hint++;zmPanel1166(true);return true;}
function zmFound1166(s){if(!s||s.found)return false;s.found=true;s.p=1;s.ptrs.clear();s.g=null;s.st='ok';const ms=zmMs1166();s.foundT=ms;s.untilMs=ms+ZM_OKMS1166;s.say=null;s.tw=false;ZM1166.n.found++;
  /* 찾으면 친구가 크게 보이도록 스르륵 확대 */
  s.zA={z0:s.z,z1:Math.max(s.z,Math.min(7,26/s.K.L)),fx0:s.fx,fy0:s.fy,t0:ms};
  try{sfx(s.K.rare?'rare':'ok');}catch(e){}zmDone1166(s);zmPanel1166(true);return true;}
function zmDone1166(s){if(s.done)return;s.done=true;s.doneT=now;ZM1166.n.done++;const o=zmRecFix1166(),td=dstr(),K=s.K;let nw=0;
  if(!o.k[K.id]){o.k[K.id]=td;nw=1;ZM1166.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;
  o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;o.x=Math.max(+o.x||1,+s.zx.toFixed(1));const kinds=zmKinds1166();let c=nw?ZM_NEW1166:0,sd=0;
  let msg=nw?`🔍 ${K.nm}${K.eul} 처음 찾았어요! 🪙${ZM_NEW1166} · 찾은 친구 ${kinds}/${ZMK1166.length}`:`🔍 ${K.nm}${K.eul} 찾았어요 · 오늘 ${Math.min(o.n,ZM_GOAL1166)}/${ZM_GOAL1166}`;
  if(o.n>=ZM_GOAL1166&&o.b!==td){o.b=td;ZM1166.n.bonus++;c+=ZM_RW1166;sd=1;msg=`🔍 오늘 이끼 속 친구 ${ZM_GOAL1166}마리를 찾았어요! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  toast(msg,nw||sd?3:2);ZM1166.last=msg;ZM1166.next=Math.max(ZM1166.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('zm1166','🔍 진짜 돋보기로 볼 때는 이끼를 뜯지 말고 살짝 들여다만 봐요. 다 본 뒤에 돌과 이끼를 그대로 두면 작은 친구들의 집이 지켜져요!');}catch(e){}},3600);
  try{achSoon();}catch(e){}}
/* 작은 친구 움직임(창이 열려 있을 때만) */
function zmMoveQ1166(s,dt){const ms=zmMs1166(),K=s.K;
  if(s.jmp){const u=Math.min(1,(ms-s.jmp.t0)/380);s.qx=s.jmp.x0+(s.jmp.x1-s.jmp.x0)*u;s.qy=s.jmp.y0+(s.jmp.y1-s.jmp.y0)*u;if(u>=1)s.jmp=null;return;}
  if(K.id==='spider'){if(!s.hop&&ms>s.hopT){const a=Math.random()*6.28,dx=Math.cos(a)*9,dy=Math.sin(a)*9;const [hx,hy]=zmInB1166(s.qx+dx,s.qy+dy);s.hop={x0:s.qx,y0:s.qy,x1:hx,y1:hy,t0:ms};s.qa=a;}
    if(s.hop){const u=Math.min(1,(ms-s.hop.t0)/180);s.qx=s.hop.x0+(s.hop.x1-s.hop.x0)*u;s.qy=s.hop.y0+(s.hop.y1-s.hop.y0)*u;if(u>=1){s.hop=null;s.hopT=ms+2200+Math.random()*1200;}}return;}
  if(!K.sp)return;s.qa+=(Math.random()-0.5)*dt*2.4;
  if(Math.hypot(s.qx-150,s.qy-85)>ZM_QR1166-8){const a=Math.atan2(85-s.qy,150-s.qx);s.qa+=Math.atan2(Math.sin(a-s.qa),Math.cos(a-s.qa))*Math.min(1,dt*3);}
  [s.qx,s.qy]=zmInB1166(s.qx+Math.cos(s.qa)*K.sp*dt,s.qy+Math.sin(s.qa)*K.sp*dt);}
/* 매 화면(updFx 안) */
function zmFrame1166(dt){try{ZM1166.fr++;if(!started)return;const ok=zmPlaceOk1166();
  if(ZM1166.reg!==(REG&&REG.id)){ZM1166.reg=REG&&REG.id;ZM1166.next=now+R(50,90);}
  if(ok&&!isNight&&!ZM1166.noAuto&&now>ZM1166.next&&!ZM1166.list.length){const s=zmSpawn1166();ZM1166.next=now+(s?R(90,150):10);}
  const P0=paused();
  for(const s of ZM1166.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){zmDrop1166(s);continue;}
    s.grp.visible=ok;if(!ok){if(s.st==='look')zmReset1166(s);if(s.st==='ok')s.st='done';continue;}
    if(s.st==='look'&&(P0||d>ZM_NEAR1166+3))zmReset1166(s);
    if(s.st==='ok'&&(zmMs1166()>s.untilMs||P0||d>ZM_NEAR1166+6)){s.st='done';zmPanel1166(true);}
    if(s.dot&&d<35){if(s.done){s.dot.visible=false;}else{const a=now*1.4+s.id;s.dot.visible=true;s.dot.position.set(Math.sin(a)*0.12,0.345+Math.abs(Math.sin(a*3))*0.006,Math.cos(a*0.7)*0.09);s.dot.rotation.y=-a;}}}}catch(e){zmErr1166(e);}}
{const _uf1166=updFx;updFx=function(dt,t){const o=_uf1166.apply(this,arguments);zmFrame1166(dt);return o;};}
{const _br1166=buildRegion;buildRegion=function(){zmClear1166();ZM1166.reg=null;return _br1166.apply(this,arguments);};}
/* ---------- 작은 친구 그림(위에서 본 모습, 몸 가운데 = 0,0, 머리 = +x, 길이 약 30). o.dark = 그림자 ---------- */
function zmBugSvg1166(K,o){o=o||{};const dark=!!o.dark,c=v=>dark?'#3c4244':v,ln=dark?'#2a2e30':'#1a1410';let s='';
  if(K.id==='ant')return rsBugSvg1164(RSI1164.ant,{dark});
  if(K.id==='pill'){s+=`<g class="zmUn">`;let lg=`<g stroke="${ln}" stroke-width="1" stroke-linecap="round">`;for(let i=0;i<7;i++){const x=9-i*3.4;lg+=`<path d="M${x} -7.5 l-1 -3 M${x} 7.5 l-1 3"/>`;}s+=lg+'</g>';
    s+=`<ellipse cx="-1" cy="0" rx="14" ry="8.6" fill="${c('#6a6e72')}" stroke="${ln}" stroke-width=".9"/>`;
    if(!dark){for(let i=0;i<7;i++){const x=9-i*3.4;s+=`<path d="M${x} -8 Q${x-1.6} 0 ${x} 8" stroke="#4a4e52" stroke-width=".9" fill="none"/>`;}s+=`<ellipse cx="-2" cy="-3.6" rx="9" ry="2.2" fill="#fff" opacity=".18"/>`;}
    s+=`<ellipse cx="13" cy="0" rx="3" ry="5" fill="${c('#55595d')}"/><path d="M15 -2 Q19 -5 21 -7 M15 2 Q19 5 21 7" stroke="${ln}" stroke-width="1" fill="none"/></g>`;
    s+=`<g class="zmRl"><circle r="9" fill="${c('#6a6e72')}" stroke="${ln}" stroke-width=".9"/>${dark?'':'<path d="M-6 -6 Q0 0 -6 6 M-1 -8.6 Q5 0 -1 8.6 M4 -7.6 Q9 0 4 7.6" stroke="#4a4e52" stroke-width=".9" fill="none"/><ellipse cx="-3" cy="-4" rx="4" ry="2" fill="#fff" opacity=".2"/>'}</g>`;return s;}
  if(K.id==='spider'){let lg=`<g class="zmLg" stroke="${dark?ln:'#3a2e26'}" stroke-width="1.5" stroke-linecap="round" fill="none">`;
    for(const sy of [-1,1])for(let i=0;i<4;i++){const x=7-i*2.6,a=[0.5,0.15,-0.2,-0.6][i];lg+=`<path d="M${x} ${sy*3} q${(Math.cos(a)*6).toFixed(1)} ${(sy*7).toFixed(1)} ${(Math.cos(a)*9+ (i<2?2:-4)).toFixed(1)} ${(sy*12).toFixed(1)}"/>`;}s+=lg+'</g>';
    s+=`<ellipse cx="-7" cy="0" rx="8.5" ry="7" fill="${c('#5a4a3c')}" stroke="${ln}" stroke-width=".8"/>`;
    if(!dark)s+=`<path d="M-13 0 L-2 0" stroke="#e8e0d0" stroke-width="1.6" stroke-dasharray="2.4 1.6"/><ellipse cx="-8" cy="-3.5" rx="3" ry="1.2" fill="#e8e0d0" opacity=".5"/><ellipse cx="-8" cy="3.5" rx="3" ry="1.2" fill="#e8e0d0" opacity=".5"/>`;
    s+=`<ellipse cx="5" cy="0" rx="6.5" ry="5.8" fill="${c('#2e2620')}" stroke="${ln}" stroke-width=".8"/>`;
    if(!dark)s+=`<circle cx="10.4" cy="-2.3" r="2.2" fill="#0a0806"/><circle cx="10.4" cy="2.3" r="2.2" fill="#0a0806"/><circle cx="11" cy="-2.9" r=".7" fill="#fff"/><circle cx="11" cy="1.7" r=".7" fill="#fff"/><circle cx="8" cy="-4.2" r=".8" fill="#0a0806"/><circle cx="8" cy="4.2" r=".8" fill="#0a0806"/>`;
    s+=`<path d="M11.5 -1 q2.6 -.6 3.2 -2.4 M11.5 1 q2.6 .6 3.2 2.4" stroke="${dark?ln:'#6a5a4a'}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`;return s;}
  if(K.id==='spring'){s+=`<g stroke="${ln}" stroke-width=".9" stroke-linecap="round" fill="none"><path d="M5 -3 l1 -4 l3 -1 M5 3 l1 4 l3 1 M0 -3.4 l0 -4 l2 -1.4 M0 3.4 l0 4 l2 1.4 M-5 -3 l-1 -4 l1 -1.6 M-5 3 l-1 4 l1 1.6"/></g>`;
    s+=`<path class="zmFu" d="M-11 0 Q-14 0 -15 0" stroke="${c('#9a9ec8')}" stroke-width="1.4" fill="none"/>`;
    s+=`<ellipse cx="-2" cy="0" rx="10.5" ry="4.4" fill="${c('#8a8fc0')}" stroke="${ln}" stroke-width=".7"/>`;
    if(!dark){for(let i=0;i<4;i++)s+=`<path d="M${4-i*4} -4.2 Q${3-i*4} 0 ${4-i*4} 4.2" stroke="#6a6ea0" stroke-width=".6" fill="none"/>`;s+=`<ellipse cx="-3" cy="-1.8" rx="6" ry="1.2" fill="#fff" opacity=".3"/>`;}
    s+=`<ellipse cx="10" cy="0" rx="3" ry="3.4" fill="${c('#7a7eb0')}" stroke="${ln}" stroke-width=".6"/>`;
    s+=`<path d="M12.5 -1.4 l3 -2 l2.4 -.4 l2 -1.8 M12.5 1.4 l3 2 l2.4 .4 l2 1.8" stroke="${ln}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;return s;}
  /* 늦반딧불이 애벌레 */
  {let lg=`<g stroke="${ln}" stroke-width="1" stroke-linecap="round">`;for(const x of [9,6,3])lg+=`<path d="M${x} -3.4 l-1 -2.6 M${x} 3.4 l-1 2.6"/>`;s+=lg+'</g>';
    for(let i=0;i<9;i++){const x=11-i*3.1,ry=4.8-Math.abs(i-3)*0.32;s+=`<ellipse cx="${x.toFixed(1)}" cy="0" rx="2.2" ry="${ry.toFixed(2)}" fill="${c(i%2?'#2a2018':'#33281e')}" stroke="${ln}" stroke-width=".5"/>`;if(!dark)s+=`<circle cx="${x.toFixed(1)}" cy="${(-ry+1.1).toFixed(2)}" r=".7" fill="#e8b0a0"/><circle cx="${x.toFixed(1)}" cy="${(ry-1.1).toFixed(2)}" r=".7" fill="#e8b0a0"/>`;}
    s+=`<ellipse cx="14" cy="0" rx="2" ry="2.2" fill="${c('#1a1410')}"/>`;
    s+=dark?'':`<g class="zmGl"><circle cx="-14.6" cy="-1.8" r="2.6" fill="#f8ff9a" opacity=".55"/><circle cx="-14.6" cy="1.8" r="2.6" fill="#f8ff9a" opacity=".55"/><circle cx="-14.6" cy="-1.8" r="1.2" fill="#fffde0"/><circle cx="-14.6" cy="1.8" r="1.2" fill="#fffde0"/></g>`;}
  return s;}
/* 이끼 숲(고정 그림) */
function zmWorldSvg1166(seed){const r=zmRnd1166(seed);let h=`<rect x="-6" y="-6" width="312" height="182" fill="#4a7a32"/>`;
  for(let i=0;i<26;i++){const x=r()*300,y=r()*170,rr=6+r()*10,cc=['#5d9440','#4f8a36','#679c48','#3f7a2c'][Math.floor(r()*4)];h+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rr.toFixed(1)}" ry="${(rr*0.8).toFixed(1)}" fill="${cc}" opacity=".85"/>`;}
  for(let i=0;i<12;i++){const x=r()*300,y=r()*170,rx=3+r()*6;h+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${(rx*0.7).toFixed(1)}" fill="#8a8478" stroke="#6a6458" stroke-width=".5"/><ellipse cx="${(x-rx*0.3).toFixed(1)}" cy="${(y-rx*0.25).toFixed(1)}" rx="${(rx*0.4).toFixed(1)}" ry="${(rx*0.18).toFixed(1)}" fill="#fff" opacity=".25"/>`;}
  for(let i=0;i<9;i++){const x=r()*300,y=r()*170,a=r()*180;h+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(4+r()*4).toFixed(1)}" ry="${(1.6+r()*1.4).toFixed(1)}" fill="${r()<0.5?'#8a5a2a':'#a8743a'}" opacity=".9" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;}
  for(let i=0;i<4;i++){const x=r()*300,y=r()*170,a=r()*6.28,L=14+r()*16;h+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.cos(a)*L).toFixed(1)} ${(Math.sin(a)*L).toFixed(1)}" stroke="#6a4a2a" stroke-width="1.6" stroke-linecap="round"/>`;}
  let tf='';for(let i=0;i<120;i++){const x=r()*300,y=r()*170,n=5+Math.floor(r()*3),L=2.2+r()*2.4,a0=r()*6.28;for(let j=0;j<n;j++){const a=a0+j*6.28/n;tf+=`M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a)*L).toFixed(1)} ${(Math.sin(a)*L).toFixed(1)}`;}}
  h+=`<path d="${tf}" stroke="#86c056" stroke-width=".9" stroke-linecap="round" opacity=".9"/>`;
  for(let i=0;i<7;i++){const x=r()*300,y=r()*170,rr=1.8+r()*2;h+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="#cfeaff" opacity=".85"/><circle cx="${(x-rr*0.35).toFixed(1)}" cy="${(y-rr*0.35).toFixed(1)}" r="${(rr*0.35).toFixed(2)}" fill="#fff"/>`;}
  return h;}
function zmSvg1166(s){const id=s.id,C=ZM_CX1166,Y=ZM_CY1166,L=ZM_LR1166;let h=`<defs><clipPath id="zmC1166_${id}"><circle cx="${C}" cy="${Y}" r="${L}"/></clipPath><radialGradient id="zmV1166_${id}" cx=".5" cy=".5" r=".5"><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0a1a0a" stop-opacity=".55"/></radialGradient></defs>`;
  h+=`<rect width="${ZM_W1166}" height="${ZM_H1166}" fill="#22362a"/>`;
  for(let i=0;i<10;i++){const x=(i*37+id*11)%300,y=(i*53+id*7)%170;h+=`<circle cx="${x}" cy="${y}" r="${6+i%4*3}" fill="#2c4434" opacity=".7"/>`;}
  /* 왼쪽: 배율 막대 */
  h+=`<g class="zmMt"><text x="28" y="22" text-anchor="middle" font-size="13">🔍</text><rect x="22" y="30" width="12" height="100" rx="6" fill="#fff" fill-opacity=".14"/><rect class="zmMf" x="22" y="128" width="12" height="2" rx="6" fill="#ffd060"/><text class="zmMx" x="28" y="148" text-anchor="middle" font-size="12" font-family="Jua,system-ui,sans-serif" fill="#fffbe8">×1.0</text></g>`;
  /* 돋보기 속 이끼 숲 */
  h+=`<g clip-path="url(#zmC1166_${id})"><rect x="0" y="0" width="${ZM_W1166}" height="${ZM_H1166}" fill="#3e6a2c"/><g class="zmW" transform="translate(${C} ${Y}) scale(1) translate(${-C} ${-Y})">${zmWorldSvg1166(s.seed)}`;
  h+=`<g class="zmRu"><path d="M-5 3 l-1 -6 M0 4 l1 -7 M5 3 l2 -6" stroke="#a6d872" stroke-width="1.3" stroke-linecap="round"/></g>`;
  h+=`<g class="zmQ"><g class="zmQi">${zmBugSvg1166(s.K)}</g></g>`;
  h+=`<circle class="zmSp" r="14" fill="none" stroke="#ffe060" stroke-width="2.5"/></g>`;
  h+=`<path class="zmAr" d="M0 -9 L12 0 L0 9 Z" fill="#ffe060" stroke="#3a2a0a" stroke-width="1.2" opacity="0"/>`;
  h+=`<circle cx="${C}" cy="${Y}" r="${L}" fill="url(#zmV1166_${id})" pointer-events="none"/><path d="M${C-52} ${Y-44} A${L-14} ${L-14} 0 0 1 ${C-6} ${Y-L+12}" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".22"/></g>`;
  /* 테두리·손잡이 */
  h+=`<path d="M${(C-L*0.66).toFixed(1)} ${(Y+L*0.75).toFixed(1)} L${C-92} ${ZM_H1166+6}" stroke="#8a5a2a" stroke-width="13" stroke-linecap="round"/><circle class="zmRim" cx="${C}" cy="${Y}" r="${L}" fill="none" stroke="#d8b060" stroke-width="6"/>`;
  /* 가운데 동그라미(채워지는 고리) */
  const rr=ZM1166.ring,cf=(2*Math.PI*rr).toFixed(1);
  h+=`<circle class="zmRg" cx="${C}" cy="${Y}" r="${rr}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 6"/><circle class="zmPr" cx="${C}" cy="${Y}" r="${rr}" fill="none" stroke="#ffd060" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 ${cf}" transform="rotate(-90 ${C} ${Y})" data-c="${cf}"/>`;
  /* 오른쪽: 두 손가락 안내 / ➕➖ 단추 */
  h+=`<g class="zmFg"><circle class="zmF1" cx="264" cy="85" r="6" fill="#fff" fill-opacity=".85"/><circle class="zmF2" cx="264" cy="85" r="6" fill="#fff" fill-opacity=".85"/><text x="264" y="122" text-anchor="middle" font-size="11" font-family="Jua,system-ui,sans-serif" fill="#fffbe8">쫙 벌려요</text></g>`;
  h+=`<g class="zmBt"><circle cx="264" cy="50" r="23" fill="#2e5a8a" stroke="#fff" stroke-width="2"/><text x="264" y="58" text-anchor="middle" font-size="24" font-family="Jua,system-ui,sans-serif" fill="#fff">+</text><circle cx="264" cy="120" r="23" fill="#2e5a8a" stroke="#fff" stroke-width="2"/><text x="264" y="128" text-anchor="middle" font-size="24" font-family="Jua,system-ui,sans-serif" fill="#fff">−</text></g>`;
  h+=`<g class="zmFl"></g>`;
  return `<svg viewBox="0 0 ${ZM_W1166} ${ZM_H1166}" aria-hidden="true">${h}</svg>`;}
document.body.insertAdjacentHTML('beforeend','<div id="zm1166p" role="dialog" aria-label="이끼 돋보기 관찰"><button type="button" class="x" aria-label="닫기">✕</button><b></b><small></small><div class="sv"></div><div class="pg"><i></i></div></div>');
function zmPanS1166(){for(const s of ZM1166.list)if(s.st==='look'||s.st==='ok')return s;return null;}
function zmMsg1166(s){const ms=zmMs1166(),sy=s.say&&ms<s.say.until?s.say.m:'',K=s.K;
  if(s.st==='ok')return [`🔍 ${K.nm}${K.eul} 찾았어요!`,K.fact];
  if(sy==='jump')return ['톡! 튀어 올랐어요','톡 튀어서 숨었어요 · 손가락을 모아 작게 보고 다시 찾아요'];
  if(s.cen&&s.big)return ['그대로~ 자세히 보는 중','가운데 동그라미에 쏙! 손을 멈추고 기다려요'];
  if(s.cen)return ['🔍 조금 더 크게!','두 손가락을 쫙 벌려서 더 크게 봐요'];
  if(s.big&&s.inL)return ['가운데 동그라미로 옮겨요','한 손가락으로 밀어서 가운데에 놓아요'];
  if(s.tw)return ['✨ 반짝이는 곳을 크게 봐요','두 손가락을 벌리거나 오른쪽 + 단추를 눌러요'];
  if(s.z<1.15)return ['🌿 이끼 속에 누가 숨어 있을까?','두 손가락을 쫙 벌리면 크게 보여요 · 한 손가락으로 밀어요'];
  return ['🔍 꼬물꼬물 찾아봐요','작은 친구를 가운데 동그라미에 놓아요'];}
function zmPanel1166(force){const el=$('#zm1166p');if(!el)return;try{const s=zmPanS1166();
  if(!s||!started||paused()){if(el.classList.contains('on')){el.classList.remove('on');ZM1166.pan=null;}return;}
  const [bt,st]=zmMsg1166(s),key=s.id+'|'+s.st+'|'+bt+'|'+st+'|'+s.tw+'|'+innerWidth+'x'+innerHeight;
  if(force||el.dataset.k!==key||!el.classList.contains('on')){el.dataset.k=key;ZM1166.n.pan++;
    const B=el.querySelector('b'),Sm=el.querySelector('small'),V=el.querySelector('.sv');
    if(V.dataset.id!==String(s.id)){V.dataset.id=String(s.id);V.innerHTML=zmSvg1166(s);}
    B.textContent=bt;Sm.textContent=st;el.dataset.st=s.st;
    const fl=V.querySelector('.zmFl');if(fl)fl.innerHTML=s.found?`<text x="${ZM_CX1166}" y="22" text-anchor="middle" font-size="16" font-family="Jua,system-ui,sans-serif" fill="#fffbe8" stroke="#1a2a1a" stroke-width="3.2" paint-order="stroke">${s.K.nm}</text>`:'';
    zmDraw1166(s,el);
    const wasOn=el.classList.contains('on'),pk=s.id+'|'+innerWidth+'x'+innerHeight;el.classList.add('on');
    if(!wasOn||el.dataset.pk!==pk){el.dataset.pk=pk;zmFit1166(el);}}
  ZM1166.pan={id:s.id,st:s.st,p:+s.p.toFixed(2),b:bt,tw:s.tw,z:+s.z.toFixed(2),fx:+s.fx.toFixed(1),fy:+s.fy.toFixed(1),qx:+s.qx.toFixed(1),qy:+s.qy.toFixed(1),cen:s.cen,big:s.big,acc:Math.round(s.acc),ptr:s.ptrs.size,jumped:s.jumped};}catch(e){zmErr1166(e);}}
/* 돋보기 안 모습(매번 그림) */
function zmDraw1166(s,el){const V=el.querySelector('.sv');if(!V)return;const ms=zmMs1166(),sv=V.querySelector('svg');if(!sv)return;const C=ZM_CX1166,Y=ZM_CY1166,K=s.K;
  if(!s.found){const zr=Math.min(1,(s.z-1)/Math.max(0.1,zmNeed1166(s)-1));s.p=Math.min(0.5,0.5*zr)*(s.inL?1:0.6)+0.5*Math.min(1,s.acc/ZM1166.holdMs);}
  const pg=el.querySelector('.pg i');if(pg)pg.style.width=(s.found?100:Math.min(100,s.p*100)).toFixed(1)+'%';
  const w=sv.querySelector('.zmW');if(w)w.setAttribute('transform',`translate(${C} ${Y}) scale(${s.z.toFixed(3)}) translate(${(-s.fx).toFixed(2)} ${(-s.fy).toFixed(2)})`);
  const sc=K.L/30,q=sv.querySelector('.zmQ');let ang=s.qa*180/Math.PI;
  if(!K.sp&&K.id!=='spider')ang=s.qa*180/Math.PI+Math.sin(ms/700)*6;
  if(q)q.setAttribute('transform',`translate(${s.qx.toFixed(2)} ${s.qy.toFixed(2)}) rotate(${ang.toFixed(1)}) scale(${sc.toFixed(3)})`);
  const ru=sv.querySelector('.zmRu');if(ru){const show=!s.found&&s.z<zmNeed1166(s)*0.85;ru.setAttribute('opacity',show?'1':'0');ru.setAttribute('transform',`translate(${s.qx.toFixed(2)} ${(s.qy-1).toFixed(2)}) rotate(${(Math.sin(ms/120)*14).toFixed(1)}) scale(${(1/Math.max(1,s.z*0.7)).toFixed(3)})`);}
  const sp=sv.querySelector('.zmSp');if(sp){sp.setAttribute('cx',s.qx.toFixed(2));sp.setAttribute('cy',s.qy.toFixed(2));const pul=1+0.18*Math.sin(ms/160);sp.setAttribute('r',(16*pul/s.z).toFixed(2));sp.setAttribute('stroke-width',(2.6/s.z).toFixed(2));sp.setAttribute('opacity',s.tw&&!s.found?'1':'0');}
  const ar=sv.querySelector('.zmAr');if(ar){const [qx,qy]=zmScrOf1166(s,s.qx,s.qy),a=Math.atan2(qy-Y,qx-C),off=s.tw&&!s.found&&!s.inL;ar.setAttribute('opacity',off?'1':'0');
    if(off){const r=ZM_LR1166-16+Math.sin(ms/150)*3;ar.setAttribute('transform',`translate(${(C+Math.cos(a)*r).toFixed(1)} ${(Y+Math.sin(a)*r).toFixed(1)}) rotate(${(a*180/Math.PI).toFixed(1)})`);}}
  const mf=sv.querySelector('.zmMf');if(mf){const u=(s.z-1)/(ZM1166.zMax-1),hh=Math.max(2,Math.min(100,u*100));mf.setAttribute('y',(130-hh).toFixed(1));mf.setAttribute('height',hh.toFixed(1));mf.setAttribute('fill',s.big?'#9ee07a':'#ffd060');}
  const mx=sv.querySelector('.zmMx');if(mx)mx.textContent='×'+s.z.toFixed(1);
  const pr=sv.querySelector('.zmPr');if(pr){const cf=+pr.dataset.c,u=s.found?1:Math.min(1,s.acc/ZM1166.holdMs);pr.setAttribute('stroke-dasharray',`${(cf*u).toFixed(1)} ${cf}`);}
  const rg=sv.querySelector('.zmRg');if(rg)rg.setAttribute('r',String(zmRingR1166(s)));
  sv.classList.toggle('ok',!!s.found);sv.classList.toggle('tw',!!s.tw&&!s.found);sv.classList.toggle('bt',zmBtnOn1166(s));sv.classList.toggle('cen',!!s.cen&&!s.found);
  sv.classList.toggle('big',!!s.big&&!s.found);sv.classList.toggle('rl',!!s.found&&K.id==='pill'&&ms-s.foundT<2200);sv.classList.toggle('pz',s.ptrs.size>=2);}
/* 창 자리: v1.164와 같은 격자 방식 */
function zmPlacePan1166(el){try{const r0=el.getBoundingClientRect(),w=r0.width,h=r0.height,W=innerWidth,H=innerHeight,M=4,obs=saObs1154(el),cx0=W/2,cy0=H/2;let best=null,bs=1e18;
  const ov=(x,y)=>{let a=0,nm='';for(const o of obs){const ix=Math.min(x+w+M,o.r)-Math.max(x-M,o.l),iy=Math.min(y+h+M,o.b)-Math.max(y-M,o.t);if(ix>0&&iy>0){a+=ix*iy;nm=nm||o.n;}}return {a,nm};};
  const xs=[],ys=[];for(let x=M;x<=W-w-M+0.1;x+=6)xs.push(x);xs.push(Math.max(M,W-w-M),Math.max(M,(W-w)/2));for(let y=M;y<=H-h-M+0.1;y+=6)ys.push(y);ys.push(Math.max(M,H-h-M),Math.max(M,(H-h)/2));
  for(const x of xs)for(const y of ys){const o=ov(x,y),d=Math.hypot(x+w/2-cx0,y+h/2-cy0),sc=o.a*1000+d;if(sc<bs){bs=sc;best={x,y,a:o.a,nm:o.nm};}}
  if(best){el.style.left=Math.round(best.x+w/2)+'px';el.style.top=Math.round(best.y+h/2)+'px';}
  ZM1166.pass=best&&!best.a?1:-1;ZM1166.why=best&&best.a?best.nm:'';ZM1166.n.place++;}catch(e){zmErr1166(e);}}
function zmFit1166(el){const sv=el.querySelector('.sv svg');const hs=innerWidth<=519?['',134,126,112,100]:[''];
  ZM1166.fitLog=[];for(const h of hs){if(sv)sv.style.height=h===''?'':h+'px';el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';zmPlacePan1166(el);ZM1166.fitLog.push([h,ZM1166.pass,ZM1166.why]);if(ZM1166.pass===1)break;}
  ZM1166.fitH=sv?sv.style.height||'css':'';}
setInterval(zmPanel1166,100);
function zmTick1166(){try{const t=zmMs1166(),s=zmPanS1166(),el=$('#zm1166p.on');if(!s)return;const dt=Math.min(0.2,Math.max(0,(t-(s.lt||t))/1000));s.lt=t;if(!el||paused())return;ZM1166.n.tick++;
  if(s.st==='look'){zmMoveQ1166(s,dt);zmEval1166(s);if(!s.tw&&!s.ptrs.size&&t-s.lastProg>ZM1166.hintMs)zmHint1166(s);}
  if(s.found&&s.zA){const A=s.zA,u=Math.min(1,(t-A.t0)/700),e=u*(2-u);s.z=A.z0+(A.z1-A.z0)*e;s.fx=A.fx0+(s.qx-A.fx0)*e;s.fy=A.fy0+(s.qy-A.fy0)*e;if(u>=1)s.zA=null;}
  zmDraw1166(s,el);const B=el.querySelector('b'),[bt]=zmMsg1166(s);if(B&&B.textContent!==bt)zmPanel1166(false);}catch(e){zmErr1166(e);}}
setInterval(zmTick1166,60);
{const el=$('#zm1166p');
  const pt=(e)=>{const sv=el.querySelector('.sv svg');if(!sv)return null;const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*ZM_W1166,y:(e.clientY-r.top)/r.height*ZM_H1166,in:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};};
  el.addEventListener('pointerdown',e=>{try{e.stopPropagation();const s=zmPanS1166();if(!s)return;
    if(e.target.closest('button.x')){e.preventDefault();zmReset1166(s);return;}
    const p=pt(e);if(p&&p.in&&s.st==='look'){e.preventDefault();const r=zmDown1166(s,e.pointerId,p.x,p.y);if(s.ptrs.has(e.pointerId)){try{el.setPointerCapture(e.pointerId);}catch(x){}}return r;}}catch(x){zmErr1166(x);}});
  el.addEventListener('pointermove',e=>{try{e.stopPropagation();const s=zmPanS1166();if(!s||!s.ptrs.has(e.pointerId))return;if(e.pointerType==='mouse'&&!(e.buttons&1)){zmUp1166(s,e.pointerId);return;}
    e.preventDefault();const p=pt(e);if(p)zmMove1166(s,e.pointerId,p.x,p.y);}catch(x){zmErr1166(x);}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(k,e=>{e.stopPropagation();const s=zmPanS1166();if(s&&s.ptrs.has(e.pointerId))zmUp1166(s,e.pointerId);});
  el.addEventListener('wheel',e=>{try{e.stopPropagation();e.preventDefault();const s=zmPanS1166();if(!s)return;const p=pt(e);if(p&&p.in)zmWheel1166(s,e.deltaY,p.x,p.y);}catch(x){zmErr1166(x);}},{passive:false});
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  el.addEventListener('contextmenu',e=>e.preventDefault());
  for(const k of ['touchstart','touchmove','touchend','mousedown','mouseup','gesturestart','gesturechange'])el.addEventListener(k,e=>{e.stopPropagation();if(k.startsWith('gesture'))e.preventDefault();});}
/* ---------- 이끼 돌 이름표 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="zm1166" role="group" aria-label="이끼 돌"><b></b><small></small></div>');
try{LB_OBS1144.push('#zm1166.on','#zm1166p.on');}catch(e){}
const _zmV1166=new T.Vector3();
function zmNear1166(o){o=o||{};let b=null,bd=1e9;for(const s of ZM1166.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function zmScr1166(s,h){_zmV1166.set(s.P.x,s.P.y+(h||1),s.P.z).project(camera);if(_zmV1166.z>1||_zmV1166.z<-1)return null;
  const x=(_zmV1166.x+1)/2*innerWidth,y=(1-_zmV1166.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function zmHide1166(el){el.classList.remove('on','tap');ZM1166.lab=null;}
function zmLabel1166(){const el=$('#zm1166');if(!el)return;try{if(!started||paused()||!zmPlaceOk1166()||!ZM1166.list.length||zmPanS1166())return zmHide1166(el);
  let best=null,bd=1e9;for(const s of ZM1166.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?10:24))continue;let p=null;for(const h of (s.done?[0.6,0.4,0.2]:d<ZM_NEAR1166?[0.65,0.5,0.35,0.2]:[0.8,0.5]))if((p=zmScr1166(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return zmHide1166(el);const s=best.s,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent='🔍 관찰 완료 ✓';Sm.textContent=s.K.nm+(s.K.i)+' 이끼 속으로 쏙';}
  else if(best.d<ZM_NEAR1166){st='tap';B.textContent='🔍 돋보기로 들여다보기';Sm.textContent='두 손가락을 벌려 크게 봐요';}
  else{st='far';B.textContent='🌿 이끼 속에 뭔가 있어요';Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5)el.style.left=Math.round(cx)+'px';
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const pl=lbPlace1144(el,{});ZM1166.pass=pl.pass||0;if(pl.moved)ZM1166.n.place++;
  if(!pl.ok){ZM1166.hudHide++;ZM1166.hidWhy='ob:'+pl.why;return zmHide1166(el);}
  ZM1166.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');zmErr1166(e);}}
setInterval(zmLabel1166,150);
{const el=$('#zm1166');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();ZM1166.n.tap++;const nr=zmNear1166({undone:true});if(nr&&nr.d<ZM_NEAR1166+0.5){zmOpen1166(nr.s);zmLabel1166();}}catch(x){zmErr1166(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="zm1166s">
#zm1166{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(26,44,30,.92);color:#f0fbe8;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.3);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #7cc45a;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#zm1166.on{display:block}#zm1166 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#zm1166 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#zm1166.tap{pointer-events:auto;cursor:pointer;border-color:#ffd060;background:rgba(28,48,32,.96);padding:7px 14px 8px;animation:zm1166a 1.4s ease-in-out infinite}#zm1166.tap b{font-size:17px}
#zm1166.ob{border-color:#9ee07a}
@keyframes zm1166a{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 0 rgba(255,208,96,.5)}50%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 7px rgba(255,208,96,0)}}
#zm1166p{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;background:rgba(22,38,28,.97);color:#f0fbe8;border:2px solid #7cc45a;border-radius:18px;padding:8px 8px 8px;box-shadow:0 4px 14px rgba(0,0,0,.35);width:330px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow-anchor:none}
#zm1166p.on{display:flex}
#zm1166p b{font:16px/1.2 'Jua',system-ui,sans-serif;padding:0 36px;height:19px;max-width:100%;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#zm1166p small{font:11px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:2px 0 5px;padding:0 34px;height:29px;overflow:hidden}
#zm1166p[data-st=ok] small{height:auto;min-height:29px}#zm1166p[data-st=ok] b{white-space:normal;height:auto;min-height:19px}
#zm1166p .x{position:absolute;right:3px;top:3px;width:38px;height:38px;border:0;background:none;color:#e0f0e0;font:20px/1 system-ui,sans-serif;cursor:pointer;border-radius:12px}
#zm1166p .sv{width:100%;border-radius:12px;overflow:hidden;touch-action:none;cursor:grab;background:#22362a}
#zm1166p .sv svg{display:block;width:100%;height:auto;touch-action:none}
#zm1166p .zmRu{transition:opacity .3s}
#zm1166p .zmSp{transition:opacity .3s}
#zm1166p .zmRg{animation:zm1166r 1.4s linear infinite;transition:stroke .2s}
#zm1166p svg.cen .zmRg{stroke:#ffe060;stroke-width:2.6}
#zm1166p svg.ok .zmRim{stroke:#9ee07a}
#zm1166p svg.ok .zmPr{stroke:#9ee07a}
#zm1166p .zmBt{opacity:0;transition:opacity .3s;pointer-events:none}#zm1166p svg.bt .zmBt{opacity:1}
#zm1166p .zmFg{transition:opacity .3s}#zm1166p svg.bt .zmFg,#zm1166p svg.ok .zmFg{opacity:0}
#zm1166p .zmF1,#zm1166p .zmF2{transform-box:fill-box;transform-origin:center}
#zm1166p .zmF1{animation:zm1166f1 1.6s ease-in-out infinite}#zm1166p .zmF2{animation:zm1166f2 1.6s ease-in-out infinite}
#zm1166p svg.tw .zmF1,#zm1166p svg.tw .zmF2{animation-duration:.9s}
#zm1166p .zmRl{display:none}#zm1166p svg.rl .zmRl{display:inline}#zm1166p svg.rl .zmUn{display:none}
#zm1166p .zmGl{animation:zm1166g 1.2s ease-in-out infinite}
#zm1166p .zmLg{transform-box:fill-box;transform-origin:center}#zm1166p svg.ok .zmLg{animation:zm1166k .3s steps(2) infinite}
#zm1166p .zmFu{transform-box:fill-box;transform-origin:right center}
#zm1166p svg *{pointer-events:none}
@keyframes zm1166r{to{stroke-dashoffset:-22}}
@keyframes zm1166f1{0%,100%{transform:translate(-3px,3px)}50%{transform:translate(-14px,14px)}}
@keyframes zm1166f2{0%,100%{transform:translate(3px,-3px)}50%{transform:translate(14px,-14px)}}
@keyframes zm1166g{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes zm1166k{0%{transform:scale(1)}100%{transform:scale(1.08,.92)}}
#zm1166p .pg{position:relative;width:100%;height:6px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}#zm1166p .pg i{display:block;height:100%;width:0;background:#ffd060;border-radius:4px}
#zm1166p[data-st=ok]{border-color:#9ee07a}#zm1166p[data-st=ok] .pg i{background:#9ee07a}
@media (max-height:400px) and (min-width:520px){#zm1166p{width:296px;padding:5px 7px 6px}#zm1166p small{margin:1px 0 3px}#zm1166p .pg{margin-top:4px}}
@media (max-width:519px){#zm1166p{width:262px;padding:5px 6px 6px}#zm1166p b{font-size:15px;padding:0 38px 0 30px}#zm1166p small{font-size:10.5px;line-height:1.25;padding:0 32px;height:27px;margin:1px 0 4px}#zm1166p .sv{width:auto;align-self:center}#zm1166p .sv svg{width:auto;height:min(142px,max(100px,calc(100vh - 480px)))}}
</style>`);
/* 알림이 관찰 큰 창(제목)을 덮지 않게: 갹치면 창이 닫힌 뒤에 차례로 보여 줘요(최대 4개) */
const TQ1166={q:[],n:{defer:0,show:0},ids:['bw1148p','cp1152p','dr1160p','fg1150p','jg1156p','ld1162p','rs1164p','sa1154p','sl1158p','zm1166p']};
function tqOpen1166(){for(const id of TQ1166.ids){const p=document.getElementById(id);if(p&&p.classList.contains('on'))return p;}return null;}
function tqHit1166(){const t=$('#toast');if(!t)return false;const a=t.getBoundingClientRect();if(a.width<2)return false;
  for(const id of TQ1166.ids){const p=document.getElementById(id);if(!p||!p.classList.contains('on'))continue;const b=p.getBoundingClientRect();if(b.width<2)continue;if(a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)return id;}return false;}
function tqPush1166(msg,sec){TQ1166.q.push([msg,sec,now]);if(TQ1166.q.length>4)TQ1166.q.shift();TQ1166.n.defer++;}
{const _t1166=toast;toast=function(msg,sec){if(TQ1166.q.length&&!TQ1166.pump){tqPush1166(msg,sec);return;}const o=_t1166.apply(this,arguments);try{const h=tqHit1166();if(h){$('#toast').classList.remove('on');toastT=0;tqPush1166(msg,sec);TQ1166.last=h;}}catch(e){}return o;};}
setInterval(()=>{try{while(TQ1166.q.length&&now-TQ1166.q[0][2]>15){TQ1166.q.shift();TQ1166.n.drop=(TQ1166.n.drop||0)+1;}if(!TQ1166.q.length||tqOpen1166())return;const t=$('#toast');if(t&&t.classList.contains('on')&&toastT>0)return;const [m,sc]=TQ1166.q.shift();TQ1166.n.show++;TQ1166.pump=1;try{toast(m,sc);}finally{TQ1166.pump=0;}}catch(e){TQ1166.pump=0;}},250);
/* 같이 다니는 친구(하루 한 번) */
function zmFriendTick1166(){try{if(typeof cmpPet198!=='function'||ZM1166.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!zmPlaceOk1166())return;const nr=zmNear1166({undone:true});if(!nr||nr.d>24)return;
  const t=`${p.nm}: 저 이끼 돌에 뭔가 꼬물꼬물해! 돋보기로 크게 볼까? 🔍`;
  if(cmpSay198(t,5)){ZM1166.saidD=dstr();ZM1166.n.say++;ZM1166.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){zmErr1166(e);}}
setInterval(zmFriendTick1166,900);
A13('zm5',3,'이끼 돋보기 탐험가','돋보기로 이끼 속 작은 친구 5가지 찾기(공벌레·곰개미·깡충거미·톡토기·늦반딧불이 애벌레)',()=>zmKinds1166(),ZMK1166.length,{c:120,s:3},'이끼 돋보기 탐험가');
/* 길잡이 */
function zmAim1166(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:zmNear1166({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.85,Math.min(0.25,Math.atan2(P.y+0.2-camera.position.y,Math.max(0.5,nr.d))));return nr;}
{const _go1166=goGo1300;goGo1300=function(go){if(go==='zm1166'){$('#quest').classList.remove('on');G1300.go++;ZM1166.n.go++;
  try{const nr=zmAim1166();toast(nr?`🔍 저 앞 이끼 돌에 작은 친구가 있어요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요`:'🔍 낮에 숲·물가 풀밭에서 이끼 덮인 돌을 찾아봐요',2.8);}catch(e){zmErr1166(e);}return;}
  return _go1166.apply(this,arguments);};}
{const _g1166=goals1300;goals1300=function(){const G=_g1166.apply(this,arguments);try{
  if(zmPlaceOk1166()&&!zmBonusToday1166()&&!G.some(g=>g.k==='zm1166')){const nr=zmNear1166({undone:true});if(nr&&nr.d<45){const n=zmToday1166();
    const it={k:'zm1166',t:`🔍 이끼 돋보기 관찰 ${n}/${ZM_GOAL1166}`,sub:`두 손가락으로 크게 · 찾은 친구 ${zmKinds1166()}/${ZMK1166.length}`,r:Math.min(0.99,n/ZM_GOAL1166),rw:`🪙${ZM_RW1166} ✨1`,btn:'이끼 돌 찾기',go:'zm1166'};
    let i=-1;for(const k of ['rnbook1165','rs1164','lwbook1163','ld1162','drbook1161','dr1160','slbook1159','sl1158','jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){zmErr1166(e);}return G;};}
/* 점검용: 그림 좌표(x,y)의 화면 좌표, 작은 친구의 그림 좌표 */
function zmScrP1166(x,y){const el=$('#zm1166p.on');if(!el)return null;const sv=el.querySelector('.sv svg');if(!sv)return null;const b=sv.getBoundingClientRect();
  return [b.left+x/ZM_W1166*b.width,b.top+y/ZM_H1166*b.height,b.width/ZM_W1166];}
function zmQ1166(){const s=zmPanS1166();if(!s)return null;const [x,y]=zmScrOf1166(s,s.qx,s.qy);return {x,y,z:s.z,need:zmNeed1166(s)};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{ZM1166:{get:()=>ZM1166,configurable:true},ZMK1166:{value:ZMK1166,configurable:true},zmSpawn1166:{value:zmSpawn1166,configurable:true},zmClear1166:{value:zmClear1166,configurable:true},
  zmFrame1166:{value:zmFrame1166,configurable:true},zmN1166:{value:zmN1166,configurable:true},zmKinds1166:{value:zmKinds1166,configurable:true},zmToday1166:{value:zmToday1166,configurable:true},zmNear1166:{value:zmNear1166,configurable:true},
  zmAim1166:{value:zmAim1166,configurable:true},zmLabel1166:{value:zmLabel1166,configurable:true},zmPanel1166:{value:zmPanel1166,configurable:true},zmOpen1166:{value:zmOpen1166,configurable:true},zmDown1166:{value:zmDown1166,configurable:true},zmMove1166:{value:zmMove1166,configurable:true},
  zmUp1166:{value:zmUp1166,configurable:true},zmWheel1166:{value:zmWheel1166,configurable:true},zmEval1166:{value:zmEval1166,configurable:true},zmHint1166:{value:zmHint1166,configurable:true},zmFound1166:{value:zmFound1166,configurable:true},zmJump1166:{value:zmJump1166,configurable:true},zmDone1166:{value:zmDone1166,configurable:true},zmTick1166:{value:zmTick1166,configurable:true},
  zmBugSvg1166:{value:zmBugSvg1166,configurable:true},zmScrP1166:{value:zmScrP1166,configurable:true},zmQ1166:{value:zmQ1166,configurable:true},TQ1166:{get:()=>TQ1166,configurable:true},zmPanS1166:{value:zmPanS1166,configurable:true},zmPlacePan1166:{value:()=>zmPlacePan1166(document.querySelector('#zm1166p')),configurable:true},
  goals1166:{value:()=>goals1300(),configurable:true},goGo1166:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
