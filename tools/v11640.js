/* ================= v1.164 물에 빠진 곤충 구해 주기 (C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 8~15m 풀밭에 작은 물웅덩이가 있고 곤충 한 마리가 물에 빠져 허우적거려요(물결 고리).
   - 가까이 가면 이름표가 '🍃 나뭇잎으로 구해 주기' 버튼이 돼요. 누르면 웅덩이를 위에서 본 큰 그림이 나와요.
     새 놀이 = 끌어다 놓기: 물가(오른쪽 풀밭)의 나뭇잎을 손가락으로 잡아 끌어다 곤충 바로 옆(점선 동그라미)에 놓으면 곤충이 '영차' 올라타요.
     그다음 나뭇잎을 다시 잡고 풀밭까지 천천히 옮기면 구조 성공. 너무 빨리 끌면 흔들흔들하다 '풍덩' 다시 빠져요(두 번 빠지면 조금 더 빨라도 괜찮게 + 반짝 힌트).
     7초 동안 아무것도 안 하면 할 일(나뭇잎 / 풀밭)이 반짝이며 손가락 그림이 나와요. 곤충은 물에 빠져도 다치지 않아요(시간 제한 없음).
   - 곤충 5가지: 꿀벌·일본왕개미·콩풍뎅이·벼메뚜기, 가끔 흰점박이꽃무지.
   - 처음 구한 곤충이면 🪙15, 오늘 2마리 구하면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🛟 물에 빠진 곤충 구하기 n/2'·'물에 빠진 곤충 찾기', 업적 '물가 구조대'(5가지).
   - 저장: 형식 v13 그대로. save.trk.rs1164 {k:{종류:처음 구한 날},c:{종류:구한 수},N,d,n,b,w(다시 빠뜨린 수)}는 구조에 성공했을 때만 써요.
*/
const RS1164={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,pan:null,hudHide:0,hidWhy:'',why:'',fr:0,pass:0,hintMs:7000,fast:560,easy:1.45,near:38,climbMs:650,fitH:'',fitLog:[],
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,open:0,down:0,move:0,where:0,grab:0,far:0,climb:0,keep:0,fall:0,wob:0,hint:0,tap:0,pan:0,tick:0,save:0,place:0}};
const RS_GOAL1164=2,RS_RW1164=30,RS_NEW1164=15,RS_NEAR1164=4.4,RS_OKMS1164=3600,RS_W1164=300,RS_H1164=170,RS_BANK1164=232,RS_LR1164=27,RS_LX1164=262,RS_LY1164=118;
/* 곤충(위에서 본 그림: 몸 가운데 0,0, 머리 = +x). i/eul = 이·가 / 을·를 */
const RSK1164=[
  {id:'bee',nm:'꿀벌',i:'이',eul:'을',w:3,sz:1,fly:1,c3:0xe0a830,len:'몸 약 1.3cm',fact:'꿀벌은 더운 날 물을 길어 와 벌집을 식혀요. 물을 뜨러 왔다가 빠지기도 하는데, 젖은 날개로는 못 날아서 풀 위에서 날개를 말린 뒤에 날아가요.'},
  {id:'ant',nm:'일본왕개미',i:'가',eul:'를',w:3,sz:0.9,fly:0,c3:0x2a1e1a,len:'몸 약 1cm',fact:'개미는 몸이 가벼워 물 위에 동동 뜨지만 헤엄은 잘 못 쳐요. 몸의 잔털 사이에 공기가 붙어 있어서 잠깐은 버틸 수 있어요.'},
  {id:'beetle',nm:'콩풍뎅이',i:'가',eul:'를',w:2,sz:0.95,fly:1,c3:0x2e8a4a,len:'몸 약 1cm',fact:'초록빛 머리에 갈색 날개가 반짝이는 작은 풍뎅이예요. 콩잎이나 칡잎을 갉아 먹고, 놀라면 뒷다리를 번쩍 들어 올려요.'},
  {id:'hopper',nm:'벼메뚜기',i:'가',eul:'를',w:2,sz:1.12,fly:0,c3:0x8cbc40,len:'몸 약 3cm',fact:'논에 사는 메뚜기라서 물에 자주 빠져요. 힘센 뒷다리로 물을 차면서 조금씩 나아갈 수 있어요.'},
  {id:'flower',nm:'흰점박이꽃무지',i:'가',eul:'를',w:0,rare:1,sz:1.1,fly:1,c3:0x5a4a2a,len:'몸 약 2cm',fact:'구릿빛 등에 흰 점이 흩어진 꽃무지예요. 딱지날개를 닫은 채로 옆 틈으로 속날개만 펴고 날 수 있어요.'}];
const RSI1164={};for(const k of RSK1164)RSI1164[k.id]=k;
function rsErr1164(e){if(!RS1164.err){RS1164.err=String(e&&e.stack||e);console.warn('rs1164',e);}}
function rsRec1164(){try{const s=save.trk&&save.trk.rs1164;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function rsKinds1164(){const r=rsRec1164();if(!r||!r.k||typeof r.k!=='object')return 0;return RSK1164.filter(k=>r.k[k.id]).length;}
function rsN1164(){const r=rsRec1164();return (r&&+r.N)||0;}
function rsToday1164(){const r=rsRec1164();return r&&r.d===dstr()?(+r.n||0):0;}
function rsBonusToday1164(){const r=rsRec1164();return !!(r&&r.b===dstr());}
function rsKnown1164(id){const r=rsRec1164();return !!(r&&r.k&&r.k[id]);}
function rsPlaceOk1164(){try{return csPlaceOk1126();}catch(e){return false;}}
function rsMs1164(){return performance.now();}
function rsPickKind1164(o){if(o&&o.kind&&RSI1164[o.kind])return RSI1164[o.kind];
  const rareP=rsKnown1164('flower')?0.07:rsN1164()>=4?0.2:0.1;if(Math.random()<rareP)return RSI1164.flower;
  const pool=RSK1164.filter(k=>k.w);let tot=0;for(const k of pool)tot+=k.w;let r=Math.random()*tot;for(const k of pool){r-=k.w;if(r<=0)return k;}return pool[0];}
function rsGroundOk1164(x,z,R){try{if(!wsGroundOk1142(x,z,R))return false;for(const f of [()=>LD1162.list,()=>DR1160.list,()=>SL1158.list,()=>JG1156.list,()=>CP1152.list,()=>FG1150.list,()=>DF1144.list,()=>DB1146.list,()=>BW1148.list,()=>SA1154.list])try{for(const s of f())if(s.P&&Math.hypot(s.P.x-x,s.P.z-z)<R+(s.R||1)+3)return false;}catch(e){}return true;}catch(e){return true;}}
/* 다른 웅덩이·연못·나무·풀포기도 이 웅덩이를 피해요 */
{const _wg1164=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1164.apply(this,arguments))return false;try{for(const s of RS1164.list)if(Math.hypot(s.P.x-x,s.P.z-z)<(R||1)+s.R+2)return false;}catch(e){}return true;};}
/* 웅덩이 물(그림 좌표) */
function rsInW1164(x,y){return x<RS_BANK1164-6&&((x-116)/108)**2+((y-86)/74)**2<=1;}
const RS_BUGAT1164=[[78,70],[96,110],[122,62],[66,100],[134,106],[104,82]];
/* ---------- 물웅덩이와 빠진 곤충(3D) ---------- */
function rsSpawn1164(o){o=o||{};try{if(!rsPlaceOk1164()&&!o.force)return null;if(RS1164.list.length>=(o.cap||1)&&!o.force)return null;
  const PR=0.62;let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist:R(8,15),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(rsGroundOk1164(x,z,PR+0.3)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){RS1164.n.fail++;return null;}
  let wy=heightAt(P.x,P.z);for(let i=0;i<8;i++){const a=i*Math.PI/4;wy=Math.max(wy,heightAt(P.x+Math.cos(a)*PR,P.z+Math.sin(a)*PR));}P.y=wy+0.05;
  const K=rsPickKind1164(o),b0=RS_BUGAT1164[Math.floor(Math.random()*RS_BUGAT1164.length)];
  const s={id:++RS1164.id,P,R:PR,K,H:0.3,grp:null,bug:null,rings:[],done:false,born:now,st:'idle',untilMs:0,t0:0,p:0,hold:false,pid:-1,
    lx:RS_LX1164,ly:RS_LY1164,bx:b0[0]+R(-5,5),by:b0[1]+R(-5,5),on:false,climbT:-1e9,fallT:-1e9,gx:0,gy:0,v:0,lastT:0,k:1,wob:false,drop:0,dropNow:0,
    lt:0,lastProg:0,tw:false,say:null,found:false,foundT:0,doneT:0,dmin:1e9,bx0:0};
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);s.grp=grp;
  const disc=wsMat1142('disc',()=>new T.CircleGeometry(1,32));
  const bank=new T.Mesh(disc,wsMat1142('bank',()=>new T.MeshLambertMaterial({color:0x4a3a26,polygonOffset:true,polygonOffsetFactor:-1})));bank.rotation.x=-Math.PI/2;bank.scale.setScalar(PR+0.26);bank.position.y=-0.012;grp.add(bank);
  const water=new T.Mesh(disc,wsMat1142('water',()=>{const m=new T.MeshLambertMaterial({color:0x4f7f96,transparent:true,opacity:0.92,polygonOffset:true,polygonOffsetFactor:-2});m.emissive=new T.Color(0x16323e);return m;}));water.rotation.x=-Math.PI/2;water.scale.setScalar(PR);grp.add(water);
  const sky=new T.Mesh(disc,wsMat1142('sky',()=>new T.MeshBasicMaterial({color:0xcfe6f2,transparent:true,opacity:0.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})));sky.rotation.x=-Math.PI/2;sky.scale.set(PR*0.5,PR*0.3,1);sky.position.set(-PR*0.25,0.002,PR*0.3);grp.add(sky);
  /* 물가 돌·풀·나뭇잎(합침) */
  {const root=new T.Group(),stn=[],gr=[],lv=[],ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1));
    for(let i=0;i<7;i++){const a=i*0.9+R(0,0.4),r=PR+R(0.08,0.24);const st=new T.Mesh(ball);st.scale.set(R(0.05,0.09),R(0.03,0.05),R(0.05,0.08));st.position.set(Math.cos(a)*r,0,Math.sin(a)*r);root.add(st);stn.push(st);}
    for(let i=0;i<12;i++){const a=R(0,6.28),r=PR+R(0.05,0.3),h=R(0.22,0.45);const b=new T.Mesh(box);b.scale.set(0.014,h,0.014);b.position.set(Math.cos(a)*r,h/2-0.02,Math.sin(a)*r);b.rotation.set(R(-0.2,0.2),0,R(-0.25,0.25));root.add(b);gr.push(b);}
    /* 내 쪽 물가에 나뭇잎 세 장 */
    const pa=Math.atan2(player.z-P.z,player.x-P.x);for(let i=0;i<3;i++){const a=pa+(i-1)*0.45,r=PR+0.14+i*0.03,L=R(0.1,0.13);const l=new T.Mesh(ball);l.scale.set(L,0.008,L*0.5);l.position.set(Math.cos(a)*r,0.01,Math.sin(a)*r);l.rotation.y=-a+R(-0.5,0.5);root.add(l);lv.push(l);}
    const own=[];const add=(list,mat)=>{if(!list.length)return;const g=wsMerge1142(list,root);own.push(g);grp.add(new T.Mesh(g,mat));};
    add(stn,wsLam1142(0x8a7c68));add(gr,wsLam1142(0x5c8f3a));add(lv,wsLam1142(0x5fae3c));grp.userData.own=own;}
  /* 빠진 곤충: 몸통 + 머리(크게) */
  {const ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),g=new T.Group();
    const body=new T.Mesh(ball,wsLam1142(K.c3));body.scale.set(0.022,0.012,K.id==='hopper'?0.05:0.032);g.add(body);
    const hd=new T.Mesh(ball,wsLam1142(K.id==='bee'?0x2a1c10:K.c3));hd.scale.setScalar(0.011);hd.position.set(0,0.004,(K.id==='hopper'?0.05:0.034));g.add(hd);
    g.scale.setScalar(3.4);const a=R(0,6.28),r=PR*0.35;s.bp={x:Math.cos(a)*r,z:Math.sin(a)*r};g.position.set(s.bp.x,0.012,s.bp.z);grp.add(g);s.bug=g;
    for(let i=0;i<2;i++){const m=new T.Mesh(wsMat1142('ring',()=>new T.RingGeometry(0.85,1,40)),new T.MeshBasicMaterial({color:0xf2faff,transparent:true,opacity:0.8,depthWrite:false,side:T.DoubleSide}));
      m.rotation.x=-Math.PI/2;m.position.set(s.bp.x,0.008,s.bp.z);m.scale.setScalar(0.05);grp.add(m);s.rings.push({m,ph:i*0.8});}}
  scene.add(grp);RS1164.list.push(s);RS1164.n.spawn++;return s;}catch(e){rsErr1164(e);return null;}}
function rsDrop1164(s){try{scene.remove(s.grp);for(const q of s.rings)q.m.material.dispose();for(const g of (s.grp.userData.own||[]))g.dispose();}catch(e){}const i=RS1164.list.indexOf(s);if(i>=0)RS1164.list.splice(i,1);rsPanel1164(true);}
function rsClear1164(){for(const s of RS1164.list.slice())rsDrop1164(s);RS1164.next=0;}
function rsRecFix1164(){const td=dstr(),o=rsRec1164()||{k:{},c:{},N:0,n:0,w:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.rs1164=o;return o;}
function rsOpen1164(s){try{if(!s||s.done||paused())return false;if(s.st==='look')return false;s.st='look';const t=rsMs1164();s.t0=t;s.lastProg=t;s.lt=t;s.say=null;s.hold=false;s.wob=false;s.dropNow=0;
  if(!s.on){s.lx=RS_LX1164;s.ly=RS_LY1164;}RS1164.n.open++;RS1164.last='open';rsPanel1164(true);return true;}catch(e){rsErr1164(e);return false;}}
function rsReset1164(s){s.hold=false;s.wob=false;s.st=s.done?'done':'idle';rsPanel1164(true);}
function rsClampX1164(x){return Math.max(16,Math.min(RS_W1164-16,x));}
function rsClampY1164(y){return Math.max(14,Math.min(RS_H1164-14,y));}
function rsFastNow1164(s){return RS1164.fast*(s.dropNow>=2?RS1164.easy:1);}
function rsClimbing1164(s){return s.on&&rsMs1164()-s.climbT<RS1164.climbMs;}
/* 잡기: 나뭇잎 위를 눌러야 잡혀요. t = 이벤트 시각(ms), k = 그림 한 칸이 화면 몇 px인지 */
function rsDown1164(s,x,y,t,k){try{if(!s||s.st!=='look'||s.found)return null;RS1164.n.down++;const ms=rsMs1164();
  if(Math.hypot(x-s.lx,y-s.ly)>RS_LR1164+4){RS1164.n.where++;s.say={m:'where',until:ms+1800};rsPanel1164(true);return 'where';}
  s.hold=true;s.gx=s.lx-x;s.gy=s.ly-y;s.lastT=t!=null?t:ms;s.k=k||s.k||1;s.v=0;s.wob=false;s.lastProg=ms;RS1164.n.grab++;
  if(s.say&&s.say.m!=='fast')s.say=null;if(s.on&&!s.bx0)s.bx0=s.lx;rsPanel1164(true);return s.on?'carry':'grab';}catch(e){rsErr1164(e);return null;}}
function rsMove1164(s,x,y,t,k){try{if(!s||!s.hold||s.st!=='look'||s.found)return null;RS1164.n.move++;const ms=rsMs1164();t=t!=null?t:ms;k=k||s.k||1;
  const nx=rsClampX1164(x+s.gx),ny=rsClampY1164(y+s.gy),d=Math.hypot(nx-s.lx,ny-s.ly)*k,dt=Math.max(8,t-s.lastT),inst=d/dt*1000;
  s.v+=(inst-s.v)*Math.min(1,dt/90);s.lastT=t;s.lx=nx;s.ly=ny;if(d>0.5)s.lastProg=ms;
  if(!s.on||rsClimbing1164(s))return 'drag';
  const F=rsFastNow1164(s),w=s.v>F*0.55;if(w&&!s.wob)RS1164.n.wob++;s.wob=w;
  if(s.v>F)return rsFall1164(s);
  if(s.lx>=RS_BANK1164-6)return rsSave1164(s)?'save':'carry';
  return w?'wob':'carry';}catch(e){rsErr1164(e);return null;}}
function rsUp1164(s){try{if(!s||!s.hold)return null;s.hold=false;s.wob=false;const ms=rsMs1164();if(s.found||s.st!=='look'){rsPanel1164(true);return 'end';}
  if(s.on){if(s.lx>=RS_BANK1164-6){rsSave1164(s);return 'save';}RS1164.n.keep++;s.say={m:'keep',until:ms+2200};rsPanel1164(true);return 'keep';}
  if(rsInW1164(s.lx,s.ly)&&Math.hypot(s.lx-s.bx,s.ly-s.by)<=RS1164.near){s.on=true;s.climbT=ms;s.bx0=s.lx;RS1164.n.climb++;s.lastProg=ms;s.say={m:'climb',until:ms+2400};s.tw=false;try{sfx('tap');}catch(e){}rsPanel1164(true);return 'climb';}
  RS1164.n.far++;s.say={m:'far',until:ms+2000};rsPanel1164(true);return 'far';}catch(e){rsErr1164(e);return null;}}
/* 너무 빨라서 풍덩: 나뭇잎 옆 물에 다시 빠져요 */
function rsFall1164(s){const ms=rsMs1164();s.on=false;s.hold=false;s.wob=false;s.drop++;s.dropNow++;RS1164.n.fall++;s.fallT=ms;s.bx0=0;
  let bx=s.lx-26,by=s.ly+(s.ly<86?16:-16);for(let i=0;i<40&&!rsInW1164(bx,by);i++){bx+=(116-bx)*0.15;by+=(86-by)*0.15;}s.bx=bx;s.by=by;
  s.say={m:'fast',until:ms+2400};try{sfx('miss');}catch(e){}if(s.dropNow>=2&&!s.tw)rsHint1164(s);rsPanel1164(true);return 'fall';}
function rsHint1164(s){if(!s||s.found)return false;s.tw=true;RS1164.n.hint++;rsPanel1164(true);return true;}
function rsSave1164(s){if(!s||s.found)return false;s.found=true;s.p=1;s.hold=false;s.wob=false;s.st='ok';const ms=rsMs1164();s.foundT=ms;s.untilMs=ms+RS_OKMS1164;s.say=null;s.tw=false;RS1164.n.save++;
  try{sfx(s.K.rare?'rare':'ok');}catch(e){}rsDone1164(s);rsPanel1164(true);return true;}
function rsDone1164(s){if(s.done)return;s.done=true;s.doneT=now;RS1164.n.done++;const o=rsRecFix1164(),td=dstr(),K=s.K;let nw=0;
  if(!o.k[K.id]){o.k[K.id]=td;nw=1;RS1164.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;
  o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;o.w=(+o.w||0)+s.drop;const kinds=rsKinds1164();let c=nw?RS_NEW1164:0,sd=0;
  let msg=nw?`🛟 ${K.nm}${K.eul} 처음 구해 줬어요! 🪙${RS_NEW1164} · 구한 곤충 ${kinds}/${RSK1164.length}`:`🛟 ${K.nm}${K.eul} 구해 줬어요 · 오늘 ${Math.min(o.n,RS_GOAL1164)}/${RS_GOAL1164}`;
  if(o.n>=RS_GOAL1164&&o.b!==td){o.b=td;RS1164.n.bonus++;c+=RS_RW1164;sd=1;msg=`🛟 오늘 물에 빠진 곤충 ${RS_GOAL1164}마리를 구했어요! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  toast(msg,nw||sd?3:2);RS1164.last=msg;RS1164.next=Math.max(RS1164.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('rs1164','🛟 물에 빠진 곤충은 몸과 날개가 젖어서 혼자 나오기 힘들어요. 진짜로 구해 줄 때도 손으로 잡지 말고 나뭇잎이나 막대를 살짝 내밀면 곤충이 스스로 올라타요!');}catch(e){}},3600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function rsFrame1164(dt){try{RS1164.fr++;if(!started)return;const ok=rsPlaceOk1164();
  if(RS1164.reg!==(REG&&REG.id)){RS1164.reg=REG&&REG.id;RS1164.next=now+R(50,90);}
  if(ok&&!isNight&&!RS1164.noAuto&&now>RS1164.next&&!RS1164.list.length){const s=rsSpawn1164();RS1164.next=now+(s?R(90,150):10);}
  const P0=paused();
  for(const s of RS1164.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){rsDrop1164(s);continue;}
    s.grp.visible=ok;if(!ok){if(s.st==='look')rsReset1164(s);if(s.st==='ok')s.st='done';continue;}
    if(s.st==='look'&&(P0||d>RS_NEAR1164+3))rsReset1164(s);
    if(s.st==='ok'&&(rsMs1164()>s.untilMs||P0||d>RS_NEAR1164+6)){s.st='done';rsPanel1164(true);}
    if(s.bug&&d<35){const b=s.bug,bp=s.bp;
      if(s.done){const f=now-s.doneT,dx=player.x-s.P.x,dz=player.z-s.P.z,L=Math.hypot(dx,dz)||1,ex=dx/L*(s.R+0.12),ez=dz/L*(s.R+0.12);
        for(const q of s.rings)q.m.visible=false;
        if(f<1.2){const u=Math.min(1,f/1.2);b.visible=true;b.position.set(bp.x+(ex-bp.x)*u,0.012+Math.sin(u*Math.PI)*0.03,bp.z+(ez-bp.z)*u);}
        else if(f<2.8){b.visible=true;b.position.set(ex,0.02,ez);b.rotation.y+=dt*(s.K.fly?0:4);}
        else if(f<5){const g=f-2.8;b.visible=true;if(s.K.fly)b.position.set(ex+g*0.4,0.02+g*0.9+Math.sin(g*9)*0.03,ez-g*0.3);else b.position.set(ex+dx/L*g*0.5,0.012,ez+dz/L*g*0.5);if(g>1.8)b.visible=false;}
        else b.visible=false;}
      else{const a=now*3+s.id;b.position.set(bp.x+Math.sin(a)*0.02,0.012+Math.abs(Math.sin(a*1.7))*0.012,bp.z+Math.cos(a*0.8)*0.015);b.rotation.y=Math.sin(now*1.3+s.id)*0.9;b.rotation.z=Math.sin(a*2)*0.25;
        for(const q of s.rings){const t=((now+q.ph)%1.6)/1.6;q.m.visible=true;q.m.position.set(b.position.x,0.008,b.position.z);q.m.scale.setScalar(0.05+t*0.24);q.m.material.opacity=0.8*(1-t);}}}}}catch(e){rsErr1164(e);}}
{const _uf1164=updFx;updFx=function(dt,t){const o=_uf1164.apply(this,arguments);rsFrame1164(dt);return o;};}
{const _br1164=buildRegion;buildRegion=function(){rsClear1164();RS1164.reg=null;return _br1164.apply(this,arguments);};}
/* ---------- 곤충 그림(위에서 본 모습, 몸 가운데 = 0,0, 머리 = +x). o.dark = 그림자 ---------- */
function rsBugSvg1164(K,o){o=o||{};const dark=!!o.dark,c=v=>dark?'#3c4244':v,ln=dark?'#2a2e30':'#1a1410';let s='';
  const legs=(xs,len,w)=>{let h=`<g class="rsLg" stroke="${ln}" stroke-width="${w||1.4}" stroke-linecap="round" fill="none">`;for(const sy of [-1,1])for(let i=0;i<xs.length;i++){const x=xs[i],L=len[i];h+=`<path d="M${x} ${sy*2.5} L${x+(i===0?3:i===1?0:-3)} ${sy*(2.5+L*0.6)} L${x+(i===0?6:i===1?-1:-7)} ${sy*(2.5+L)}"/>`;}return h+'</g>';};
  const ant=(x)=>`<path d="M${x} -2 Q${x+5} -6 ${x+8} -5 M${x} 2 Q${x+5} 6 ${x+8} 5" stroke="${ln}" stroke-width="1" fill="none"/>`;
  if(K.id==='bee'){s+=legs([3,0,-3],[8,9,10]);
    s+=`<g class="rsWg" opacity="${dark?0.5:0.85}"><ellipse cx="-3" cy="-8" rx="9" ry="3.6" fill="#eef4ff" fill-opacity=".7" stroke="#b8c4d8" stroke-width=".6" transform="rotate(-18 -3 -8)"/><ellipse cx="-3" cy="8" rx="9" ry="3.6" fill="#eef4ff" fill-opacity=".7" stroke="#b8c4d8" stroke-width=".6" transform="rotate(18 -3 8)"/></g>`;
    s+=`<ellipse cx="-7" cy="0" rx="9" ry="6" fill="${c('#e8b030')}" stroke="${ln}" stroke-width=".8"/>`;
    if(!dark)s+=`<path d="M-10 -5.2 L-10 5.2 M-5 -5.8 L-5 5.8 M-14 -3.4 L-14 3.4" stroke="#2a1c10" stroke-width="2.2"/>`;
    s+=`<circle cx="4" cy="0" r="4.8" fill="${c('#7a5422')}" stroke="${ln}" stroke-width=".8"/><circle cx="10.5" cy="0" r="3.3" fill="${c('#2a1c10')}"/>`+ant(12);}
  else if(K.id==='ant'){s+=legs([3,1,-1],[9,10,11],1.2);
    s+=`<ellipse cx="-8" cy="0" rx="6.5" ry="5" fill="${c('#2a1e1a')}"/><circle cx="-2" cy="0" r="1.5" fill="${c('#3a2a22')}"/><ellipse cx="2.5" cy="0" rx="4" ry="2.5" fill="${c('#4a2e22')}"/><circle cx="9" cy="0" r="3.6" fill="${c('#2a1e1a')}"/>`;
    s+=`<path d="M11 -2 L15 -6 L19 -4 M11 2 L15 6 L19 4" stroke="${ln}" stroke-width="1" fill="none"/>`;if(!dark)s+=`<ellipse cx="-9" cy="-2" rx="2.4" ry="1.2" fill="#fff" opacity=".22"/>`;}
  else if(K.id==='beetle'){s+=legs([4,0,-4],[7,8,10]);
    s+=`<ellipse cx="-3" cy="0" rx="9" ry="7" fill="${c('#9a6a2a')}" stroke="${ln}" stroke-width=".8"/><path d="M5 0 L-12 0" stroke="${ln}" stroke-width=".7"/>`;
    s+=`<ellipse cx="7" cy="0" rx="4" ry="5.4" fill="${c('#2e8a4a')}" stroke="${ln}" stroke-width=".7"/><circle cx="11.5" cy="0" r="2.7" fill="${c('#2a7a40')}"/>`+ant(13);
    if(!dark)s+=`<circle cx="-11.5" cy="-4" r="1.3" fill="#f4f0e4"/><circle cx="-11.5" cy="4" r="1.3" fill="#f4f0e4"/><ellipse cx="-4" cy="-3.5" rx="3" ry="1.4" fill="#fff" opacity=".28"/><ellipse cx="7" cy="-2" rx="1.6" ry="1" fill="#c8ffd8" opacity=".5"/>`;}
  else if(K.id==='hopper'){s+=`<g class="rsLg" stroke="${ln}" stroke-width="1.2" stroke-linecap="round" fill="none"><path d="M6 -2 L8 -6 L11 -8 M6 2 L8 6 L11 8 M2 -2 L1 -6 L-1 -8 M2 2 L1 6 L-1 8"/></g>`;
    s+=`<g class="rsHl" stroke="${c('#6e9a2c')}" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M-2 -3 L-14 -9 L-9 -11"/><path d="M-2 3 L-14 9 L-9 11"/></g>`;
    s+=`<ellipse cx="-3" cy="0" rx="13" ry="3.8" fill="${c('#8cbc40')}" stroke="${ln}" stroke-width=".7"/><ellipse cx="11" cy="0" rx="3.6" ry="3.2" fill="${c('#9ccc50')}" stroke="${ln}" stroke-width=".7"/>`;
    if(!dark)s+=`<path d="M8 -3 L-6 -3 M8 3 L-6 3" stroke="#6a4a22" stroke-width="1"/><circle cx="12" cy="-2" r="1" fill="#3a2a1a"/><circle cx="12" cy="2" r="1" fill="#3a2a1a"/>`;
    s+=`<path d="M14 -1 Q18 -4 20 -7 M14 1 Q18 4 20 7" stroke="${ln}" stroke-width=".9" fill="none"/>`;}
  else{s+=legs([4,0,-4],[7,9,10],1.6);
    s+=`<ellipse cx="-2" cy="0" rx="10" ry="7.4" fill="${c('#5e4c2a')}" stroke="${ln}" stroke-width=".8"/><path d="M6 0 L-12 0" stroke="${ln}" stroke-width=".7"/>`;
    s+=`<ellipse cx="8" cy="0" rx="4" ry="5" fill="${c('#5a4a2a')}" stroke="${ln}" stroke-width=".7"/><circle cx="12.5" cy="0" r="2.5" fill="${c('#4a3c22')}"/>`+ant(14);
    if(!dark){for(const p of [[-6,-4,1.3],[-10,-2,1],[-3,-5.5,0.9],[-8,4.5,1.2],[-4,3,1],[-11,2.2,0.9],[1,-3,0.8],[0,4.5,0.9],[8,-2.5,0.7],[8,2.5,0.7]])s+=`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${p[2]}" ry="${(p[2]*0.75).toFixed(2)}" fill="#f4f0e0"/>`;s+=`<ellipse cx="-2" cy="-3" rx="4" ry="1.6" fill="#a8e0a0" opacity=".25"/>`;}}
  return s;}
function rsLeafSvg1164(){return `<path d="M-24 2 C-14 -14 12 -15 24 -1 C12 13 -12 14 -24 2Z" fill="#62b03e" stroke="#3e7a26" stroke-width="1.5"/><path d="M-24 2 Q0 -1 24 -1" stroke="#a6d47a" stroke-width="1.6" fill="none"/><path d="M-30 4 L-23 2" stroke="#4e8a2c" stroke-width="2.2" stroke-linecap="round"/>`+
  `<path d="M-8 0 l5 -7 M2 -1 l5 -7 M-8 0 l5 6 M2 -1 l5 7" stroke="#8cc462" stroke-width="1" fill="none"/>`;}
function rsSvg1164(s){const K=s.K;let h=`<defs><radialGradient id="rsW1164_${s.id}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#7cc0de"/><stop offset="1" stop-color="#3a7aa2"/></radialGradient></defs>`;
  h+=`<rect width="${RS_W1164}" height="${RS_H1164}" fill="#8cc46a"/>`;
  for(let i=0;i<12;i++){const x=(i*29+(s.id*7)%13)%300,y=(i*41+s.id*3)%170;h+=`<path d="M${x} ${y} l2 -8 M${x+4} ${y} l-1 -7" stroke="#6aa04a" stroke-width="1.4" opacity=".6"/>`;}
  h+=`<ellipse cx="116" cy="86" rx="114" ry="80" fill="#7a5a36"/><ellipse cx="116" cy="86" rx="108" ry="74" fill="url(#rsW1164_${s.id})"/>`;
  h+=`<ellipse cx="82" cy="52" rx="38" ry="14" fill="#e4f4fc" opacity=".22" transform="rotate(-12 82 52)"/><ellipse cx="150" cy="128" rx="22" ry="6" fill="#e4f4fc" opacity=".14"/>`;
  h+=`<circle cx="30" cy="70" r="12" fill="#4f8a34"/><path d="M30 70 L42 66" stroke="#3a6a24" stroke-width="1.5"/><circle cx="46" cy="138" r="9" fill="#4f8a34"/>`;
  /* 오른쪽 물가 풀밭(구조 목표) */
  h+=`<path d="M${RS_BANK1164-8} 0 C${RS_BANK1164+4} 40 ${RS_BANK1164-12} 90 ${RS_BANK1164-2} 130 C${RS_BANK1164+2} 150 ${RS_BANK1164-4} 165 ${RS_BANK1164-6} 170 L300 170 L300 0Z" fill="#86c45e" stroke="#5a8a34" stroke-width="2"/>`;
  for(let i=0;i<9;i++){const x=RS_BANK1164+8+(i*17)%56,y=14+i*17;h+=`<path d="M${x} ${y} l-3 -9 M${x+3} ${y} l1 -10 M${x+6} ${y} l4 -8" stroke="#5a9a38" stroke-width="1.5" stroke-linecap="round"/>`;}
  h+=`<g class="rsBk"><rect x="${RS_BANK1164+4}" y="12" width="${RS_W1164-RS_BANK1164-10}" height="146" rx="14" fill="#fff" opacity=".0"/><rect class="rsBkC" x="${RS_BANK1164+4}" y="12" width="${RS_W1164-RS_BANK1164-10}" height="146" rx="14" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="6 6"/><text x="${(RS_BANK1164+RS_W1164)/2}" y="30" text-anchor="middle" font-size="12" font-family="Jua,system-ui,sans-serif" fill="#fff" stroke="#3a6a24" stroke-width="2.6" paint-order="stroke">풀밭</text></g>`;
  h+=`<g class="rsRp"><circle class="rsR1" r="12" fill="none" stroke="#f2faff" stroke-width="1.6"/><circle class="rsR2" r="12" fill="none" stroke="#f2faff" stroke-width="1.2"/></g>`;
  h+=`<g class="rsTg"><circle r="${RS1164.near-6}" fill="#fff" opacity=".12"/><circle class="rsTgC" r="${RS1164.near-6}" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 6"/></g>`;
  h+=`<circle class="rsSp" r="10" fill="none" stroke="#fff" stroke-width="3" opacity="0"/>`;
  h+=`<g class="rsLeaf" transform="translate(${RS_LX1164} ${RS_LY1164}) rotate(-18)"><g class="rsLfI">${rsLeafSvg1164()}</g></g>`;
  h+=`<g class="rsBug" transform="translate(${s.bx.toFixed(1)} ${s.by.toFixed(1)})"><g class="rsBugI" transform="scale(${(0.95*K.sz).toFixed(2)})">${rsBugSvg1164(K)}</g></g>`;
  h+=`<g class="rsDw" opacity="0"><circle cx="0" cy="-16" r="2" fill="#bfe6ff"/><circle cx="12" cy="-12" r="1.6" fill="#bfe6ff"/><circle cx="-12" cy="-10" r="1.8" fill="#bfe6ff"/><circle cx="14" cy="10" r="1.5" fill="#bfe6ff"/><circle cx="-13" cy="12" r="1.7" fill="#bfe6ff"/></g>`;
  h+=`<text class="rsHand" x="0" y="0" font-size="26" text-anchor="middle">☝️</text>`;
  h+=`<g class="rsFl"></g>`;
  return `<svg viewBox="0 0 ${RS_W1164} ${RS_H1164}" aria-hidden="true">${h}</svg>`;}
document.body.insertAdjacentHTML('beforeend','<div id="rs1164p" role="dialog" aria-label="물에 빠진 곤충 구해 주기"><button type="button" class="x" aria-label="닫기">✕</button><b></b><small></small><div class="sv"></div><div class="pg"><i></i><s></s></div></div>');
function rsPanS1164(){for(const s of RS1164.list)if(s.st==='look'||s.st==='ok')return s;return null;}
function rsMsg1164(s){const ms=rsMs1164(),sy=s.say&&ms<s.say.until?s.say.m:'',K=s.K;
  if(s.st==='ok')return [`🛟 ${K.nm}${K.eul} 구해 줬어요!`,K.fact];
  if(sy==='fast')return ['풍덩! 너무 빨랐어요','다시 나뭇잎을 바로 옆에 놓고, 이번엔 천천히 옮겨요'];
  if(sy==='where')return ['🍃 나뭇잎을 잡아요','나뭇잎을 손가락으로 꾹 잡고 끌어요'];
  if(sy==='far')return ['조금 더 가까이 놓아요',`${K.nm} 옆 점선 동그라미 안에 놓아요`];
  if(sy==='climb'||rsClimbing1164(s))return ['영차! 나뭇잎에 올라탔어요','이제 나뭇잎을 잡고 천천히 풀밭까지 옮겨요'];
  if(sy==='keep')return ['풀밭까지 옮겨요','나뭇잎을 다시 잡고 오른쪽 풀밭으로 살살'];
  if(s.hold&&s.on&&s.wob)return ['앗, 흔들흔들! 천천히','너무 빨리 끌면 물에 빠져요'];
  if(s.hold&&s.on)return ['살살~ 풀밭까지 옮겨요','천천히 끌면 떨어지지 않아요'];
  if(s.hold)return ['🍃 바로 옆에 놓아요',`${K.nm} 옆 동그라미에서 손을 떼요`];
  if(s.tw&&s.on)return ['✨ 반짝이는 풀밭까지 천천히','나뭇잎을 잡고 살살 끌어요'];
  if(s.tw)return ['✨ 반짝이는 나뭇잎을 끌어요',`${K.nm} 옆 동그라미에 놓아요`];
  if(s.on)return ['🍃 올라탔어요! 이제 풀밭으로','나뭇잎을 잡고 천천히 옮겨요'];
  return ['💧 물에 빠졌어요!',`${K.nm}${K.i} 허우적허우적 · 나뭇잎을 끌어다 옆에 놓아 줘요`];}
function rsPanel1164(force){const el=$('#rs1164p');if(!el)return;try{const s=rsPanS1164();
  if(!s||!started||paused()){if(el.classList.contains('on')){el.classList.remove('on');RS1164.pan=null;}return;}
  const [bt,st]=rsMsg1164(s),key=s.id+'|'+s.st+'|'+bt+'|'+st+'|'+s.tw+'|'+innerWidth+'x'+innerHeight;
  if(force||el.dataset.k!==key||!el.classList.contains('on')){el.dataset.k=key;RS1164.n.pan++;
    const B=el.querySelector('b'),Sm=el.querySelector('small'),V=el.querySelector('.sv');
    if(V.dataset.id!==String(s.id)){V.dataset.id=String(s.id);V.innerHTML=rsSvg1164(s);}
    B.textContent=bt;Sm.textContent=st;el.dataset.st=s.st;
    const fl=V.querySelector('.rsFl');if(fl)fl.innerHTML=s.found?`<text x="${RS_W1164/2}" y="24" text-anchor="middle" font-size="16" font-family="Jua,system-ui,sans-serif" fill="#fffbe8" stroke="#1a2a3a" stroke-width="3.2" paint-order="stroke">${s.K.nm}</text>`:'';
    rsDraw1164(s,el);
    const wasOn=el.classList.contains('on'),pk=s.id+'|'+innerWidth+'x'+innerHeight;el.classList.add('on');
    if(!wasOn||el.dataset.pk!==pk){el.dataset.pk=pk;rsFit1164(el);}}
  RS1164.pan={id:s.id,st:s.st,p:+s.p.toFixed(2),b:bt,tw:s.tw,hold:s.hold,on:s.on,wob:s.wob,drop:s.drop,lx:+s.lx.toFixed(1),ly:+s.ly.toFixed(1),bx:+s.bx.toFixed(1),by:+s.by.toFixed(1),v:Math.round(s.v)};}catch(e){rsErr1164(e);}}
/* 나뭇잎·곤충 자리(매번 그림) */
function rsDraw1164(s,el){const V=el.querySelector('.sv');if(!V)return;const ms=rsMs1164(),sv=V.querySelector('svg');if(!sv)return;
  if(!s.found)s.p=s.on?0.4+0.6*Math.max(0,Math.min(1,(s.lx-(s.bx0||s.lx))/Math.max(20,RS_BANK1164-6-(s.bx0||s.lx)))):0;
  const pg=el.querySelector('.pg i');if(pg)pg.style.width=(s.found?100:Math.min(100,s.p*100)).toFixed(1)+'%';
  const wb=s.wob?Math.sin(ms/45)*9:0,lf=V.querySelector('.rsLeaf');if(lf)lf.setAttribute('transform',`translate(${s.lx.toFixed(1)} ${s.ly.toFixed(1)}) rotate(${(-18+wb).toFixed(1)})`);
  let x,y,a,op=1;const g=V.querySelector('.rsBug'),dw=V.querySelector('.rsDw');let dwo=0;
  if(s.found){const f=ms-s.foundT,sx=s.lx+2,sy=s.ly-1,tx=Math.min(RS_W1164-22,s.lx+26),ty=s.ly;
    if(f<700){const u=f/700;x=sx+(tx-sx)*u;y=sy+(ty-sy)*u;a=0;}
    else if(f<2300){x=tx+Math.sin(f/40)*1.5;y=ty;a=Math.sin(f/60)*8;dwo=Math.min(1,(f-700)/200)*(1-Math.max(0,(f-2000)/300));}
    else{const g2=(f-2300)/1000;if(s.K.fly){x=tx-g2*40;y=ty-g2*80;a=-60;}else{x=tx+g2*40;y=ty+Math.sin(g2*20)*2;a=0;}op=Math.max(0,1-g2*0.9);}}
  else if(s.on){if(rsClimbing1164(s)){const u=(ms-s.climbT)/RS1164.climbMs;x=s.bx+(s.lx+2-s.bx)*u;y=s.by+(s.ly-1-s.by)*u;a=Math.atan2(s.ly-s.by,s.lx-s.bx)*180/Math.PI;}
    else{x=s.lx+2+wb*0.3;y=s.ly-1;a=wb*1.5;}}
  else{x=s.bx+Math.sin(ms/180)*2.5;y=s.by+Math.cos(ms/230)*1.5;a=Math.sin(ms/260)*14-90;}
  if(g){g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`);g.setAttribute('opacity',op.toFixed(2));}
  if(dw){dw.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);dw.setAttribute('opacity',dwo.toFixed(2));}
  const rp=V.querySelector('.rsRp');if(rp)rp.setAttribute('transform',`translate(${(s.on?s.lx:s.bx).toFixed(1)} ${(s.on?s.ly:s.by).toFixed(1)})`);
  const tg=V.querySelector('.rsTg');if(tg)tg.setAttribute('transform',`translate(${s.bx.toFixed(1)} ${s.by.toFixed(1)})`);
  const sp=V.querySelector('.rsSp'),fa=ms-s.fallT;if(sp){if(fa<600){const u=fa/600;sp.setAttribute('transform',`translate(${s.bx.toFixed(1)} ${s.by.toFixed(1)}) scale(${(0.6+u*1.8).toFixed(2)})`);sp.setAttribute('opacity',(0.9*(1-u)).toFixed(2));}else sp.setAttribute('opacity','0');}
  const hd=V.querySelector('.rsHand');if(hd){const hx=s.tw?(s.on?s.lx+30:s.lx+8):s.lx,hy=s.ly+30;hd.setAttribute('x',hx.toFixed(1));hd.setAttribute('y',Math.min(RS_H1164-4,hy).toFixed(1));}
  sv.classList.toggle('ok',!!s.found);sv.classList.toggle('tw',!!s.tw&&!s.found);sv.classList.toggle('hd',!!s.hold);sv.classList.toggle('on',!!s.on&&!s.found);
  sv.classList.toggle('dg',!!s.hold&&!s.on);sv.classList.toggle('wb',!!s.wob);sv.classList.toggle('sw',!s.on&&!s.found);}
/* 창 자리: v1.154·v1.158·v1.160·v1.162와 같은 격자 방식 */
function rsPlacePan1164(el){try{const r0=el.getBoundingClientRect(),w=r0.width,h=r0.height,W=innerWidth,H=innerHeight,M=4,obs=saObs1154(el),cx0=W/2,cy0=H/2;let best=null,bs=1e18;
  const ov=(x,y)=>{let a=0,nm='';for(const o of obs){const ix=Math.min(x+w+M,o.r)-Math.max(x-M,o.l),iy=Math.min(y+h+M,o.b)-Math.max(y-M,o.t);if(ix>0&&iy>0){a+=ix*iy;nm=nm||o.n;}}return {a,nm};};
  const xs=[],ys=[];for(let x=M;x<=W-w-M+0.1;x+=6)xs.push(x);xs.push(Math.max(M,W-w-M),Math.max(M,(W-w)/2));for(let y=M;y<=H-h-M+0.1;y+=6)ys.push(y);ys.push(Math.max(M,H-h-M),Math.max(M,(H-h)/2));
  for(const x of xs)for(const y of ys){const o=ov(x,y),d=Math.hypot(x+w/2-cx0,y+h/2-cy0),sc=o.a*1000+d;if(sc<bs){bs=sc;best={x,y,a:o.a,nm:o.nm};}}
  if(best){el.style.left=Math.round(best.x+w/2)+'px';el.style.top=Math.round(best.y+h/2)+'px';}
  RS1164.pass=best&&!best.a?1:-1;RS1164.why=best&&best.a?best.nm:'';RS1164.n.place++;}catch(e){rsErr1164(e);}}
function rsFit1164(el){const sv=el.querySelector('.sv svg');const hs=innerWidth<=519?['',134,126,112,100]:[''];
  RS1164.fitLog=[];for(const h of hs){if(sv)sv.style.height=h===''?'':h+'px';el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';rsPlacePan1164(el);RS1164.fitLog.push([h,RS1164.pass,RS1164.why]);if(RS1164.pass===1)break;}
  RS1164.fitH=sv?sv.style.height||'css':'';}
setInterval(rsPanel1164,100);
function rsTick1164(){try{const t=rsMs1164(),s=rsPanS1164(),el=$('#rs1164p.on');if(!s)return;s.lt=t;if(!el||paused())return;RS1164.n.tick++;
  if(s.st==='look'&&!s.tw&&!s.hold&&t-s.lastProg>RS1164.hintMs)rsHint1164(s);
  rsDraw1164(s,el);const B=el.querySelector('b'),[bt]=rsMsg1164(s);if(B&&B.textContent!==bt)rsPanel1164(false);}catch(e){rsErr1164(e);}}
setInterval(rsTick1164,60);
{const el=$('#rs1164p');
  const pt=(e)=>{const sv=el.querySelector('.sv svg');if(!sv)return null;const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*RS_W1164,y:(e.clientY-r.top)/r.height*RS_H1164,k:r.width/RS_W1164,in:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};};
  el.addEventListener('pointerdown',e=>{try{e.stopPropagation();const s=rsPanS1164();if(!s)return;
    if(e.target.closest('button.x')){e.preventDefault();rsReset1164(s);return;}
    const p=pt(e);if(p&&p.in&&s.st==='look'){e.preventDefault();const r=rsDown1164(s,p.x,p.y,e.timeStamp,p.k);if(s.hold){s.pid=e.pointerId;try{el.setPointerCapture(e.pointerId);}catch(x){}}return r;}}catch(x){rsErr1164(x);}});
  el.addEventListener('pointermove',e=>{try{e.stopPropagation();const s=rsPanS1164();if(!s||!s.hold||e.pointerId!==s.pid)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){rsUp1164(s);return;}
    e.preventDefault();const p=pt(e);if(p)rsMove1164(s,p.x,p.y,e.timeStamp,p.k);}catch(x){rsErr1164(x);}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(k,e=>{e.stopPropagation();const s=rsPanS1164();if(s&&s.hold&&e.pointerId===s.pid)rsUp1164(s);});
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  el.addEventListener('contextmenu',e=>e.preventDefault());
  for(const k of ['touchstart','touchmove','touchend','mousedown','mouseup','wheel'])el.addEventListener(k,e=>e.stopPropagation());}
/* ---------- 물에 빠진 곤충 이름표 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="rs1164" role="group" aria-label="물에 빠진 곤충"><b></b><small></small></div>');
try{LB_OBS1144.push('#rs1164.on','#rs1164p.on');}catch(e){}
const _rsV1164=new T.Vector3();
function rsNear1164(o){o=o||{};let b=null,bd=1e9;for(const s of RS1164.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function rsScr1164(s,h){_rsV1164.set(s.P.x,s.P.y+(h||1),s.P.z).project(camera);if(_rsV1164.z>1||_rsV1164.z<-1)return null;
  const x=(_rsV1164.x+1)/2*innerWidth,y=(1-_rsV1164.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function rsHide1164(el){el.classList.remove('on','tap');RS1164.lab=null;}
function rsLabel1164(){const el=$('#rs1164');if(!el)return;try{if(!started||paused()||!rsPlaceOk1164()||!RS1164.list.length||rsPanS1164())return rsHide1164(el);
  let best=null,bd=1e9;for(const s of RS1164.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?10:24))continue;let p=null;for(const h of (s.done?[0.5,0.3,0.15]:d<RS_NEAR1164?[0.55,0.4,0.25,0.12]:[0.7,0.4]))if((p=rsScr1164(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return rsHide1164(el);const s=best.s,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent='🛟 구조 완료 ✓';Sm.textContent=s.K.nm+(s.K.i)+' 풀밭에서 몸을 말려요';}
  else if(best.d<RS_NEAR1164){st='tap';B.textContent='🍃 나뭇잎으로 구해 주기';Sm.textContent='나뭇잎을 끌어다 옆에 놓아요';}
  else{st='far';B.textContent='💧 곤충이 물에 빠졌어요';Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5)el.style.left=Math.round(cx)+'px';
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const pl=lbPlace1144(el,{});RS1164.pass=pl.pass||0;if(pl.moved)RS1164.n.place++;
  if(!pl.ok){RS1164.hudHide++;RS1164.hidWhy='ob:'+pl.why;return rsHide1164(el);}
  RS1164.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');rsErr1164(e);}}
setInterval(rsLabel1164,150);
{const el=$('#rs1164');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();RS1164.n.tap++;const nr=rsNear1164({undone:true});if(nr&&nr.d<RS_NEAR1164+0.5){rsOpen1164(nr.s);rsLabel1164();}}catch(x){rsErr1164(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="rs1164s">
#rs1164{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(24,40,52,.92);color:#eef8ff;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.3);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #5ab4e0;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#rs1164.on{display:block}#rs1164 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#rs1164 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#rs1164.tap{pointer-events:auto;cursor:pointer;border-color:#ffd060;background:rgba(26,46,58,.96);padding:7px 14px 8px;animation:rs1164p 1.4s ease-in-out infinite}#rs1164.tap b{font-size:17px}
#rs1164.ob{border-color:#9ee07a}
@keyframes rs1164p{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 0 rgba(255,208,96,.5)}50%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 7px rgba(255,208,96,0)}}
#rs1164p{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;background:rgba(22,36,48,.97);color:#eef8ff;border:2px solid #5ab4e0;border-radius:18px;padding:8px 8px 8px;box-shadow:0 4px 14px rgba(0,0,0,.35);width:330px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow-anchor:none}
#rs1164p.on{display:flex}
#rs1164p b{font:16px/1.2 'Jua',system-ui,sans-serif;padding:0 36px;height:19px;max-width:100%;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#rs1164p small{font:11px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:2px 0 5px;padding:0 34px;height:29px;overflow:hidden}
#rs1164p[data-st=ok] small{height:auto;min-height:29px}#rs1164p[data-st=ok] b{white-space:normal;height:auto;min-height:19px}
#rs1164p .x{position:absolute;right:3px;top:3px;width:38px;height:38px;border:0;background:none;color:#e0f0f8;font:20px/1 system-ui,sans-serif;cursor:pointer;border-radius:12px}
#rs1164p .sv{width:100%;border-radius:12px;overflow:hidden;touch-action:none;cursor:grab;background:#8cc46a}
#rs1164p .sv svg{display:block;width:100%;height:auto;touch-action:none}
#rs1164p .rsTg{opacity:0;transition:opacity .25s}#rs1164p svg.dg .rsTg,#rs1164p svg.tw:not(.on) .rsTg{opacity:1}
#rs1164p .rsTgC{animation:rs1164r 1.4s linear infinite}
#rs1164p svg.tw:not(.on) .rsTgC{stroke:#ffe060;stroke-width:3.2}
#rs1164p .rsBk{opacity:.35;transition:opacity .3s}#rs1164p svg.on .rsBk{opacity:1}
#rs1164p .rsBkC{animation:rs1164r 1.4s linear infinite}
#rs1164p svg.tw.on .rsBkC{stroke:#ffe060;stroke-width:3.4;animation-duration:.7s}
#rs1164p .rsRp{opacity:0}#rs1164p svg.sw .rsRp{opacity:1}
#rs1164p .rsR1,#rs1164p .rsR2{transform-box:fill-box;transform-origin:center;animation:rs1164w 1.6s ease-out infinite}#rs1164p .rsR2{animation-delay:.8s}
#rs1164p .rsLeaf{cursor:grab}#rs1164p svg.hd .rsLeaf{cursor:grabbing}
#rs1164p .rsLfI{transition:transform .15s}#rs1164p svg.hd .rsLfI{transform:scale(1.12)}
#rs1164p svg.tw:not(.on) .rsLfI path:first-child{stroke:#ffe060;stroke-width:3}
#rs1164p svg:not(.on):not(.hd):not(.ok) .rsLfI{animation:rs1164f 1.6s ease-in-out infinite}
#rs1164p .rsHand{opacity:0;transition:opacity .3s;pointer-events:none}
#rs1164p svg.tw .rsHand{opacity:1;animation:rs1164h 1.1s ease-in-out infinite}
#rs1164p svg.hd .rsHand{opacity:0}
#rs1164p .rsLg{transform-box:fill-box;transform-origin:center}
#rs1164p svg.sw .rsLg,#rs1164p svg.sw .rsHl{animation:rs1164k .25s steps(2) infinite}
#rs1164p .rsBugI,#rs1164p .rsLeaf,#rs1164p .rsTg,#rs1164p .rsRp,#rs1164p .rsBk,#rs1164p .rsSp,#rs1164p .rsDw{pointer-events:none}
#rs1164p svg.ok .rsWg{animation:rs1164g .07s linear infinite}
@keyframes rs1164r{to{stroke-dashoffset:-22}}
@keyframes rs1164w{0%{transform:scale(.5);opacity:.9}100%{transform:scale(2.2);opacity:0}}
@keyframes rs1164h{0%,100%{transform:translate(0,0)}50%{transform:translate(-5px,-7px)}}
@keyframes rs1164f{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@keyframes rs1164k{0%{transform:scaleX(1) skewX(0)}100%{transform:scaleX(.86) skewX(10deg)}}
@keyframes rs1164g{0%,100%{opacity:.85}50%{opacity:.35}}
#rs1164p .pg{position:relative;width:100%;height:6px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}#rs1164p .pg i{display:block;height:100%;width:0;background:#6ac4f0;border-radius:4px}
#rs1164p .pg s{position:absolute;top:0;width:2px;height:100%;background:rgba(0,0,0,.35);left:40%}
#rs1164p[data-st=ok]{border-color:#9ee07a}#rs1164p[data-st=ok] .pg i{background:#9ee07a}
@media (max-height:400px) and (min-width:520px){#rs1164p{width:296px;padding:5px 7px 6px}#rs1164p small{margin:1px 0 3px}#rs1164p .pg{margin-top:4px}}
@media (max-width:519px){#rs1164p{width:262px;padding:5px 6px 6px}#rs1164p b{font-size:15px;padding:0 38px 0 30px}#rs1164p small{font-size:10.5px;line-height:1.25;padding:0 32px;height:27px;margin:1px 0 4px}#rs1164p .sv{width:auto;align-self:center}#rs1164p .sv svg{width:auto;height:min(142px,max(100px,calc(100vh - 480px)))}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function rsFriendTick1164(){try{if(typeof cmpPet198!=='function'||RS1164.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!rsPlaceOk1164())return;const nr=rsNear1164({undone:true});if(!nr||nr.d>24)return;
  const t=`${p.nm}: 저기 물웅덩이에 곤충이 빠졌어! 나뭇잎으로 구해 줄까? 🍃`;
  if(cmpSay198(t,5)){RS1164.saidD=dstr();RS1164.n.say++;RS1164.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){rsErr1164(e);}}
setInterval(rsFriendTick1164,900);
A13('rs5',3,'물가 구조대','나뭇잎을 끌어다 물에 빠진 곤충 구해 주기 5가지(꿀벌·일본왕개미·콩풍뎅이·벼메뚜기·흰점박이꽃무지)',()=>rsKinds1164(),RSK1164.length,{c:120,s:3},'물가 구조대');
/* 길잡이 */
function rsAim1164(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:rsNear1164({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.85,Math.min(0.25,Math.atan2(P.y+0.1-camera.position.y,Math.max(0.5,nr.d))));return nr;}
{const _go1164=goGo1300;goGo1300=function(go){if(go==='rs1164'){$('#quest').classList.remove('on');G1300.go++;RS1164.n.go++;
  try{const nr=rsAim1164();toast(nr?`🛟 저 앞 물웅덩이에 곤충이 빠졌어요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요`:'🛟 낮에 숲·물가 풀밭에서 물에 빠진 곤충을 찾아봐요',2.8);}catch(e){rsErr1164(e);}return;}
  return _go1164.apply(this,arguments);};}
{const _g1164=goals1300;goals1300=function(){const G=_g1164.apply(this,arguments);try{
  if(rsPlaceOk1164()&&!rsBonusToday1164()&&!G.some(g=>g.k==='rs1164')){const nr=rsNear1164({undone:true});if(nr&&nr.d<45){const n=rsToday1164();
    const it={k:'rs1164',t:`🛟 물에 빠진 곤충 구하기 ${n}/${RS_GOAL1164}`,sub:`나뭇잎을 끌어다 천천히 · 구한 곤충 ${rsKinds1164()}/${RSK1164.length}`,r:Math.min(0.99,n/RS_GOAL1164),rw:`🪙${RS_RW1164} ✨1`,btn:'물에 빠진 곤충 찾기',go:'rs1164'};
    let i=-1;for(const k of ['lwbook1163','ld1162','drbook1161','dr1160','slbook1159','sl1158','jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){rsErr1164(e);}return G;};}
/* 점검용: 그림 좌표(x,y)의 화면 좌표 */
function rsScrP1164(x,y){const el=$('#rs1164p.on');if(!el)return null;const sv=el.querySelector('.sv svg');if(!sv)return null;const b=sv.getBoundingClientRect();
  return [b.left+x/RS_W1164*b.width,b.top+y/RS_H1164*b.height,b.width/RS_W1164];}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{RS1164:{get:()=>RS1164,configurable:true},RSK1164:{value:RSK1164,configurable:true},rsSpawn1164:{value:rsSpawn1164,configurable:true},rsClear1164:{value:rsClear1164,configurable:true},
  rsFrame1164:{value:rsFrame1164,configurable:true},rsN1164:{value:rsN1164,configurable:true},rsKinds1164:{value:rsKinds1164,configurable:true},rsToday1164:{value:rsToday1164,configurable:true},rsNear1164:{value:rsNear1164,configurable:true},
  rsAim1164:{value:rsAim1164,configurable:true},rsLabel1164:{value:rsLabel1164,configurable:true},rsPanel1164:{value:rsPanel1164,configurable:true},rsOpen1164:{value:rsOpen1164,configurable:true},rsDown1164:{value:rsDown1164,configurable:true},rsMove1164:{value:rsMove1164,configurable:true},
  rsUp1164:{value:rsUp1164,configurable:true},rsHint1164:{value:rsHint1164,configurable:true},rsSave1164:{value:rsSave1164,configurable:true},rsFall1164:{value:rsFall1164,configurable:true},rsDone1164:{value:rsDone1164,configurable:true},rsTick1164:{value:rsTick1164,configurable:true},
  rsBugSvg1164:{value:rsBugSvg1164,configurable:true},rsInW1164:{value:rsInW1164,configurable:true},rsScrP1164:{value:rsScrP1164,configurable:true},rsPanS1164:{value:rsPanS1164,configurable:true},rsPlacePan1164:{value:()=>rsPlacePan1164(document.querySelector('#rs1164p')),configurable:true},
  goals1164:{value:()=>goals1300(),configurable:true},goGo1164:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
