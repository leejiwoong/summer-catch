/* ================= v1.168 나뭇가지 털어 보기 (C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 8~15m 풀밭에 작은 나무가 있고 그 밑에 흰 우산이 거꾸로 펼쳐져 있어요.
     나뭇잎이 가끔 바스락 흔들려요(누가 숨어 있다는 신호).
   - 가까이 가면 이름표가 '🫳 가지 살살 털어 보기' 버튼이 돼요. 누르면 옆에서 본 나뭇가지와 흰 우산 그림이 나와요.
     새 놀이 = 좌우로 흔들기: 손가락으로 가지를 잡고 왼쪽·오른쪽으로 흔들면, 흔들 때마다 잎에 숨은 곤충이 우산 위로 툭! 떨어져요(진짜 '털어잡기' 방법).
     너무 세게(아주 빠르게) 흔들면 '살살!' 안내, 세 번 이어서 세게 흔들면 우산 위 곤충 한 마리가 가지로 다시 날아가요.
     자벌레는 떨어질 때 실을 내어 대롱대롱 매달려요. 숨은 곤충 3마리가 다 떨어지면 성공.
     7초 동안 아무것도 안 하면 다음에 떨어질 곤충이 반짝이고, 흔들기 어려운 아이를 위해 '🫳 톡' 단추가 나와요(누를 때마다 한 번 흔들기).
   - 곤충 5가지: 풀색노린재·왕거위벌레·버들잎벌레·자벌레, 가끔 대벌레. 나무마다 3가지(주인공 1 + 함께 2).
   - 처음 만난 곤충이 있으면 🪙15, 오늘 나무 2그루 털면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🌳 나뭇가지 털어 보기 n/2'·'털어 볼 나무 찾기', 업적 '나뭇가지 털기 박사'(5가지).
   - 저장: 형식 v13 그대로. save.trk.bt1168 {k:{종류:처음 만난 날},c:{종류:만난 수},N(턴 나무),d,n,b,r(세게 흔든 수),s(흔든 수),f(날아간 수)}는 성공했을 때만 써요.
*/
const BT1168={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,pan:null,hudHide:0,hidWhy:'',why:'',fr:0,pass:0,hintMs:7000,minAmp:16,roughV:0.9,slowMs:1100,fitH:'',fitLog:[],
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,open:0,down:0,move:0,swing:0,good:0,rough:0,slow:0,small:0,fall:0,fly:0,btn:0,hint:0,tap:0,pan:0,tick:0,found:0,place:0}};
const BT_GOAL1168=2,BT_RW1168=30,BT_NEW1168=15,BT_NEAR1168=4.4,BT_OKMS1168=3800,BT_W1168=300,BT_H1168=170,BT_BX1168=236,BT_PX1168=-10,BT_PY1168=56;
/* 곤충(위에서 본 그림: 몸 가운데 0,0, 머리 = +x, 길이 약 30칸). L = 그림 속 몸길이(칸), hold = 떨어지려면 필요한 흔들기 수 */
const BTK1168=[
  {id:'stink',nm:'풀색노린재',i:'가',eul:'를',w:3,hold:3,L:19,len:'몸 약 1.4cm',hint:'잎 색과 똑같은 초록 방패 모양 친구',fact:'노린재는 건드리면 고약한 냄새를 풍겨서 자기 몸을 지켜요. 등이 방패처럼 생겨서 잎 위에 앉으면 잘 안 보여요.'},
  {id:'weevil',nm:'왕거위벌레',i:'가',eul:'를',w:2,hold:4,L:18,len:'몸 약 1cm',hint:'거위처럼 목이 길쭉한 빨간 친구',fact:'왕거위벌레는 거위처럼 목이 길어요. 엄마 거위벌레는 잎을 돌돌 말아 그 속에 알을 낳아서 아기 요람을 만들어 줘요.'},
  {id:'leaf',nm:'버들잎벌레',i:'가',eul:'를',w:3,hold:3,L:15,len:'몸 약 7mm',hint:'무당벌레를 닮은 주황 점박이 친구',fact:'버들잎벌레는 버드나무 잎을 먹고 살아요. 무당벌레와 닮았지만 몸이 조금 더 길쭉하고, 진딧물 대신 잎을 먹어요.'},
  {id:'looper',nm:'자벌레',i:'가',eul:'를',w:2,hold:3,L:27,thread:1,len:'몸 약 3cm',hint:'떨어질 때 실에 대롱대롱 매달리는 초록 친구',fact:'자벌레는 자나방의 애벌레예요. 몸을 자처럼 접었다 폈다 하며 걷고, 떨어질 때는 입에서 실을 내어 대롱대롱 매달려요.'},
  {id:'stick',nm:'대벌레',i:'가',eul:'를',w:0,rare:1,hold:4,L:42,slow:1,len:'몸 약 8cm',hint:'가끔 나오는, 나뭇가지를 꼭 닮은 친구',fact:'대벌레는 나뭇가지와 똑같이 생겨서 새도 잘 못 찾아요. 떨어지면 다리를 쭉 펴고 가만히 있어서 진짜 나뭇가지인 척해요.'}];
const BTI1168={};for(const k of BTK1168)BTI1168[k.id]=k;
function btErr1168(e){if(!BT1168.err){BT1168.err=String(e&&e.stack||e);console.warn('bt1168',e);}}
function btRec1168(){try{const s=save.trk&&save.trk.bt1168;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function btKinds1168(){const r=btRec1168();if(!r||!r.k||typeof r.k!=='object')return 0;return BTK1168.filter(k=>r.k[k.id]).length;}
function btN1168(){const r=btRec1168();return (r&&+r.N)||0;}
function btToday1168(){const r=btRec1168();return r&&r.d===dstr()?(+r.n||0):0;}
function btBonusToday1168(){const r=btRec1168();return !!(r&&r.b===dstr());}
function btKnown1168(id){const r=btRec1168();return !!(r&&r.k&&r.k[id]);}
function btPlaceOk1168(){try{return csPlaceOk1126();}catch(e){return false;}}
function btMs1168(){return performance.now();}
function btPickKind1168(o){if(o&&o.kind&&BTI1168[o.kind])return BTI1168[o.kind];
  const rareP=btKnown1168('stick')?0.07:btN1168()>=4?0.2:0.1;if(Math.random()<rareP)return BTI1168.stick;
  const pool=BTK1168.filter(k=>k.w);let tot=0;for(const k of pool)tot+=k.w;let r=Math.random()*tot;for(const k of pool){r-=k.w;if(r<=0)return k;}return pool[0];}
/* v1.164 물웅덩이 자리 검사(다른 관찰 놀이 모두 피함)를 그대로 써요 */
function btGroundOk1168(x,z,R){try{return rsGroundOk1164(x,z,R);}catch(e){return true;}}
{const _wg1168=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1168.apply(this,arguments))return false;try{for(const s of BT1168.list)if(Math.hypot(s.P.x-x,s.P.z-z)<(R||1)+s.R+2)return false;}catch(e){}return true;};}
function btRnd1168(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
/* 가지 위 숨은 자리(가지 그림 좌표, a = 몸 방향) */
const BT_SLOT1168=[{x:58,y:49,a:-8},{x:120,y:42,a:-4},{x:182,y:38,a:-2}];
/* ---------- 작은 나무 + 흰 우산(3D) ---------- */
function btSpawn1168(o){o=o||{};try{if(!btPlaceOk1168()&&!o.force)return null;if(BT1168.list.length>=(o.cap||1)&&!o.force)return null;
  const PR=0.6;let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist:R(8,15),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(btGroundOk1168(x,z,PR+0.3)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){BT1168.n.fail++;return null;}
  let wy=heightAt(P.x,P.z);for(let i=0;i<8;i++){const a=i*Math.PI/4;wy=Math.min(wy,heightAt(P.x+Math.cos(a)*PR,P.z+Math.sin(a)*PR));}P.y=wy;
  const K=btPickKind1168(o),rnd=btRnd1168(BT1168.id*7919+Math.floor(Math.random()*1e6));
  /* 함께 숨은 곤충 2가지(주인공과 다른 흔한 곤충) */
  const others=BTK1168.filter(k=>k.w&&k.id!==K.id);for(let i=others.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  const kinds=[others[0],others[1],K],slots=BT_SLOT1168.map((q,i)=>i);for(let i=slots.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]];}
  const B=kinds.map((k,i)=>{const q=BT_SLOT1168[slots[i]];return {K:k,i,sl:{x:q.x,y:q.y,a:q.a},st:'on',t0:0,x:q.x,y:q.y,a:q.a,rx:Math.max(66,Math.min(206,q.x+(rnd()-0.5)*26)),ry:139+(rnd()-0.5)*7,ra:(rnd()-0.5)*60,h:rnd()*6.28};});
  const s={id:++BT1168.id,P,R:PR,K,H:1.4,grp:null,lf:null,done:false,born:now,st:'idle',untilMs:0,t0:0,p:0,seed:Math.floor(rnd()*1e9),
    B,q:B.slice(),nextAt:B[0].K.hold,sh:0,rough:0,roughRun:0,smallN:0,fly:0,ox:0,ov:0,wob:null,g:null,lastProg:0,lt:0,tw:false,say:null,found:false,foundT:0,doneT:0,dmin:1e9,rust:0,used:{drag:0,btn:0}};
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);s.grp=grp;
  const ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),cyl=wsMat1142('bt1168cyl',()=>new T.CylinderGeometry(1,1,1,8)),cone=wsMat1142('bt1168cone',()=>new T.ConeGeometry(1,1,18,1,true));
  const own=[];
  {const root=new T.Group(),wd=[];
    const tr=new T.Mesh(cyl);tr.scale.set(0.055,0.95,0.055);tr.position.set(0,0.47,0);root.add(tr);wd.push(tr);
    for(const [a,h,l] of [[0.4,0.78,0.5],[2.6,0.92,0.42],[4.4,0.7,0.36]]){const b=new T.Mesh(cyl);b.scale.set(0.028,l,0.028);b.position.set(Math.cos(a)*l*0.42,h,Math.sin(a)*l*0.42);b.rotation.set(Math.sin(a)*0.9,0,-Math.cos(a)*0.9);root.add(b);wd.push(b);}
    const g=wsMerge1142(wd,root);own.push(g);grp.add(new T.Mesh(g,wsLam1142(0x6a4a2a)));}
  {const root=new T.Group(),lv=[],lv2=[];
    for(let i=0;i<9;i++){const a=i*0.7+R(0,0.4),r=R(0.12,0.42),b=new T.Mesh(ball);const q=R(0.18,0.27);b.scale.set(q,q*0.8,q);b.position.set(Math.cos(a)*r,R(0.85,1.3),Math.sin(a)*r);root.add(b);(i%3?lv:lv2).push(b);}
    const lf=new T.Group();lf.position.set(0,0.8,0);const g1=wsMerge1142(lv,root),g2=wsMerge1142(lv2,root);own.push(g1,g2);
    const m1=new T.Mesh(g1,wsLam1142(0x4f8f3a)),m2=new T.Mesh(g2,wsLam1142(0x63a64a));m1.position.y=-0.8;m2.position.y=-0.8;lf.add(m1,m2);grp.add(lf);s.lf=lf;}
  {const root=new T.Group(),u=[],hd=[];
    const c=new T.Mesh(cone);c.scale.set(0.46,0.2,0.46);c.rotation.x=Math.PI;c.position.set(0.12,0.16,0.18);root.add(c);u.push(c);
    const h=new T.Mesh(cyl);h.scale.set(0.012,0.34,0.012);h.position.set(0.16,0.2,0.3);h.rotation.x=0.6;root.add(h);hd.push(h);
    const g1=wsMerge1142(u,root),g2=wsMerge1142(hd,root);own.push(g1,g2);
    const um=new T.Mesh(g1,wsMat1142('bt1168um',()=>new T.MeshLambertMaterial({color:0xf2efe6,side:T.DoubleSide})));grp.add(um);grp.add(new T.Mesh(g2,wsLam1142(0x3a3a44)));}
  grp.userData.own=own;scene.add(grp);BT1168.list.push(s);BT1168.n.spawn++;return s;}catch(e){btErr1168(e);return null;}}
function btDrop1168(s){try{scene.remove(s.grp);for(const g of (s.grp.userData.own||[]))g.dispose();}catch(e){}const i=BT1168.list.indexOf(s);if(i>=0)BT1168.list.splice(i,1);btPanel1168(true);}
function btClear1168(){for(const s of BT1168.list.slice())btDrop1168(s);BT1168.next=0;}
function btRecFix1168(){const td=dstr(),o=btRec1168()||{k:{},c:{},N:0,n:0,r:0,s:0,f:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.bt1168=o;return o;}
function btOpen1168(s){try{if(!s||s.done||paused())return false;if(s.st==='look')return false;s.st='look';const t=btMs1168();s.t0=t;s.lastProg=t;s.lt=t;s.say=null;s.g=null;
  BT1168.n.open++;BT1168.last='open';btPanel1168(true);return true;}catch(e){btErr1168(e);return false;}}
function btReset1168(s){s.g=null;s.st=s.done?'done':'idle';btPanel1168(true);}
function btFallen1168(s){return s.B.filter(b=>b.st==='fall'||b.st==='cloth'||b.st==='hang').length;}
function btBtnOn1168(s){return !!(s&&s.tw&&!s.found);}
/* 가지 그림 좌표 → 지금 흔들린 가지 위 좌표 */
function btBr1168(s,x,y){const th=s.ox*0.0014,dx=x-BT_PX1168,dy=y-BT_PY1168,c=Math.cos(th),sn=Math.sin(th);return [BT_PX1168+dx*c-dy*sn+s.ox,BT_PY1168+dx*sn+dy*c];}
function btSay1168(s,m,ms,o){s.say=Object.assign({m,until:btMs1168()+(ms||1800)},o||{});}
/* 한 번 흔들었어요: amp = 이번에 움직인 폭(칸), dt = 걸린 시간(ms) */
function btSwing1168(s,amp,dt,t,src){try{if(!s||s.st!=='look'||s.found)return null;BT1168.n.swing++;const ms=t!=null?t:btMs1168();
  if(src!=='btn'){
    if(amp<BT1168.minAmp){s.smallN++;BT1168.n.small++;if(s.smallN>=3)btSay1168(s,'small',1600);return 'small';}
    if(dt>BT1168.slowMs){BT1168.n.slow++;btSay1168(s,'slow',1600);return 'slow';}
    if(amp/Math.max(1,dt)>BT1168.roughV)return btRough1168(s);}
  s.smallN=0;s.roughRun=0;s.sh++;BT1168.n.good++;s.lastProg=btMs1168();s.rust=btMs1168();
  if(s.say&&(s.say.m==='rough'||s.say.m==='slow'||s.say.m==='small'))s.say=null;
  let r='good';if(s.q.length&&s.sh>=s.nextAt){const b=s.q.shift();btFall1168(s,b);r='fall';if(s.q.length)s.nextAt=s.sh+s.q[0].K.hold;}
  try{sfx('tap');}catch(e){}return r;}catch(e){btErr1168(e);return null;}}
function btRough1168(s){s.rough++;s.roughRun++;BT1168.n.rough++;btSay1168(s,'rough',1800);s.lastProg=btMs1168();
  if(s.roughRun>=3){s.roughRun=0;const b=s.B.slice().reverse().find(q=>q.st==='cloth');if(b){btFly1168(s,b);return 'fly';}}
  return 'rough';}
function btRest1168(s,b){const oth=s.B.filter(q=>q!==b&&(q.st==='cloth'||(q.st==='fall'&&!q.K.thread))).map(q=>q.st==='cloth'?q.x:q.rx);if(!oth.length)return;
  let best=b.rx,bs=-1;for(let x=70;x<=204;x+=6){const d=Math.min(...oth.map(o=>Math.abs(o-x))),sc=Math.min(d,46)*10-Math.abs(x-b.rx)*0.3;if(sc>bs){bs=sc;best=x;}}b.rx=best;}
function btFall1168(s,b){const ms=btMs1168(),[x,y]=btBr1168(s,b.sl.x,b.sl.y);if(!b.K.thread)btRest1168(s,b);b.st='fall';b.t0=ms;b.f0={x,y,a:b.sl.a};b.dur=b.K.slow?950:b.K.thread?700:520;BT1168.n.fall++;
  btSay1168(s,'fall',1800,{b:b.K});try{sfx('ok');}catch(e){}}
function btFly1168(s,b){const ms=btMs1168();b.st='fly';b.t0=ms;b.f0={x:b.x,y:b.y,a:b.a};s.fly++;BT1168.n.fly++;s.q.push(b);if(s.q.length===1)s.nextAt=s.sh+2;
  btSay1168(s,'fly',2600,{b:b.K});try{sfx('tap');}catch(e){}btPanel1168(true);}
/* 손가락 누르기: (x,y) = 그림 좌표, t = 이벤트 시각 */
function btDown1168(s,x,y,t){try{if(!s||s.st!=='look'||s.found)return null;BT1168.n.down++;const ms=t!=null?t:btMs1168();
  if(btBtnOn1168(s)&&x>=BT_BX1168&&y>=92&&y<=148){BT1168.n.btn++;s.used.btn++;s.wob={t0:btMs1168(),d:s.wob&&s.wob.d<0?1:-1};const r=btSwing1168(s,40,200,ms,'btn');btPanel1168(false);return 'btn:'+r;}
  s.g={x0:x,ox0:s.ox,dir:0,ext:x,rev:x,revT:ms,lx:x};s.wob=null;s.lastProg=btMs1168();return 'grab';}catch(e){btErr1168(e);return null;}}
function btMove1168(s,x,y,t){try{if(!s||s.st!=='look'||s.found||!s.g)return null;BT1168.n.move++;const g=s.g,ms=t!=null?t:btMs1168();
  s.ox=Math.max(-40,Math.min(40,g.ox0+(x-g.x0)));s.ov=0;s.used.drag++;let r='move';
  if(!g.dir){if(Math.abs(x-g.rev)>6){g.dir=Math.sign(x-g.rev);g.ext=x;}}
  else if((x-g.ext)*g.dir>0)g.ext=x;
  else if((g.ext-x)*g.dir>7){const amp=Math.abs(g.ext-g.rev),dt=ms-g.revT;r=btSwing1168(s,amp,dt,ms)||'swing';g.rev=g.ext;g.revT=ms;g.dir=-g.dir;g.ext=x;}
  g.lx=x;return r;}catch(e){btErr1168(e);return null;}}
function btUp1168(s,t){try{if(!s||!s.g)return null;const g=s.g;
  /* 손을 떼기 직전에 한쪽으로 크게 움직였으면 그것도 한 번 흔든 거예요 */
  if(g.dir&&Math.abs(g.ext-g.rev)>=BT1168.minAmp){const ms=t!=null?t:btMs1168();btSwing1168(s,Math.abs(g.ext-g.rev),ms-g.revT,ms);}
  s.g=null;return 'up';}catch(e){btErr1168(e);return null;}}
function btHint1168(s){if(!s||s.found)return false;s.tw=true;BT1168.n.hint++;btPanel1168(true);return true;}
function btFound1168(s){if(!s||s.found)return false;s.found=true;s.p=1;s.g=null;s.st='ok';const ms=btMs1168();s.foundT=ms;s.untilMs=ms+BT_OKMS1168;s.say=null;s.tw=false;BT1168.n.found++;
  try{sfx(s.K.rare?'rare':'ok');}catch(e){}btDone1168(s);btPanel1168(true);return true;}
function btDone1168(s){if(s.done)return;s.done=true;s.doneT=now;BT1168.n.done++;const o=btRecFix1168(),td=dstr();const nw=[];
  for(const b of s.B){const id=b.K.id;if(!o.k[id]){o.k[id]=td;nw.push(b.K);BT1168.n.newk++;}o.c[id]=(+o.c[id]||0)+1;}
  o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;o.r=(+o.r||0)+s.rough;o.s=(+o.s||0)+s.sh;o.f=(+o.f||0)+s.fly;const kinds=btKinds1168();let c=nw.length?BT_NEW1168:0,sd=0;
  let msg=nw.length?`🌳 처음 만난 곤충: ${nw.map(k=>k.nm).join('·')}! 🪙${BT_NEW1168} · 만난 곤충 ${kinds}/${BTK1168.length}`:`🌳 나뭇가지를 털었어요 · 오늘 ${Math.min(o.n,BT_GOAL1168)}/${BT_GOAL1168}`;
  if(o.n>=BT_GOAL1168&&o.b!==td){o.b=td;BT1168.n.bonus++;c+=BT_RW1168;sd=1;msg=`🌳 오늘 나무 ${BT_GOAL1168}그루를 털어 봤어요! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  toast(msg,nw.length||sd?3:2);BT1168.last=msg;BT1168.next=Math.max(BT1168.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('bt1168','🌳 진짜로 털어 볼 때는 흰 우산이나 천을 받치고 가지를 살살 흔들어요. 다 본 곤충은 나무 밑에 살짝 놓아 주면 다시 나무로 올라가요!');}catch(e){}},3600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function btFrame1168(dt){try{BT1168.fr++;if(!started)return;const ok=btPlaceOk1168();
  if(BT1168.reg!==(REG&&REG.id)){BT1168.reg=REG&&REG.id;BT1168.next=now+R(50,90);}
  if(ok&&!isNight&&!BT1168.noAuto&&now>BT1168.next&&!BT1168.list.length){const s=btSpawn1168();BT1168.next=now+(s?R(90,150):10);}
  const P0=paused();
  for(const s of BT1168.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){btDrop1168(s);continue;}
    s.grp.visible=ok;if(!ok){if(s.st==='look')btReset1168(s);if(s.st==='ok')s.st='done';continue;}
    if(s.st==='look'&&(P0||d>BT_NEAR1168+3))btReset1168(s);
    if(s.st==='ok'&&(btMs1168()>s.untilMs||P0||d>BT_NEAR1168+6)){s.st='done';btPanel1168(true);}
    /* 잎 바스락(누가 숨어 있다는 신호): 3초마다 0.6초 */
    if(s.lf&&d<35){if(s.done)s.lf.rotation.set(0,0,0);else{const ph=(now+s.id*0.7)%3.2,k=ph<0.6?Math.sin(ph/0.6*Math.PI):0;s.lf.rotation.z=Math.sin(now*26)*0.05*k;s.lf.rotation.x=Math.cos(now*21)*0.03*k;}}}}catch(e){btErr1168(e);}}
{const _uf1168=updFx;updFx=function(dt,t){const o=_uf1168.apply(this,arguments);btFrame1168(dt);return o;};}
{const _br1168=buildRegion;buildRegion=function(){btClear1168();BT1168.reg=null;return _br1168.apply(this,arguments);};}
/* ---------- 곤충 그림(위에서 본 모습, 몸 가운데 = 0,0, 머리 = +x, 길이 약 30). o.dark = 그림자 ---------- */
function btBugSvg1168(K,o){o=o||{};const dark=!!o.dark,c=v=>dark?'#3c4244':v,ln=dark?'#2a2e30':'#1a1410';let s='';
  const legs=(xs,len,w,col)=>{let g=`<g class="btLg" stroke="${dark?ln:(col||ln)}" stroke-width="${w||1.3}" stroke-linecap="round" fill="none">`;for(const [x,dx] of xs)g+=`<path d="M${x} -3 l${dx} -${len} M${x} 3 l${dx} ${len}"/>`;return g+'</g>';};
  if(K.id==='stink'){s+=legs([[6,3],[1,0],[-4,-3]],9,1.3);
    s+=`<path d="M10 -8 L-6 -10 Q-15 -6 -15 0 Q-15 6 -6 10 L10 8 Z" fill="${c('#5aa040')}" stroke="${ln}" stroke-width=".9"/>`;
    if(!dark)s+=`<path d="M8 -6 L-9 0 L8 6 Z" fill="#6cb44e" stroke="#3e7a2a" stroke-width=".6"/><path d="M-6 -9 Q-13 -5 -13 0 Q-13 5 -6 9" stroke="#3e7a2a" stroke-width=".7" fill="none"/><ellipse cx="2" cy="-4" rx="5" ry="1.3" fill="#fff" opacity=".25"/>`;
    s+=`<path d="M10 -5 L15 -2.6 L15 2.6 L10 5 Z" fill="${c('#4a8a34')}" stroke="${ln}" stroke-width=".7"/><path d="M15 -1.6 q4 -2 6 -6 M15 1.6 q4 2 6 6" stroke="${ln}" stroke-width=".9" fill="none"/>`;return s;}
  if(K.id==='weevil'){s+=legs([[3,2],[-1,0],[-5,-2]],8,1.3);
    s+=`<ellipse cx="-5" cy="0" rx="9.5" ry="6.8" fill="${c('#c0302a')}" stroke="${ln}" stroke-width=".9"/>`;
    if(!dark)s+=`<path d="M3.5 0 L-14 0" stroke="#7a1a16" stroke-width=".8"/><ellipse cx="-6" cy="-3" rx="4.5" ry="1.4" fill="#fff" opacity=".3"/>`;
    s+=`<ellipse cx="6" cy="0" rx="3.6" ry="3.4" fill="${c('#c0302a')}" stroke="${ln}" stroke-width=".7"/><rect x="8.5" y="-1.4" width="7.5" height="2.8" rx="1.4" fill="${c('#1a1410')}"/><ellipse cx="17" cy="0" rx="2.4" ry="2" fill="${c('#1a1410')}"/>`;
    s+=`<path d="M18 -1 q2 -3 1 -6 M18 1 q2 3 1 6" stroke="${ln}" stroke-width=".8" fill="none"/>`;return s;}
  if(K.id==='leaf'){s+=legs([[4,2],[0,0],[-4,-2]],7,1.2);
    s+=`<ellipse cx="-3" cy="0" rx="11" ry="7" fill="${c('#e0602a')}" stroke="${ln}" stroke-width=".9"/>`;
    if(!dark){s+=`<path d="M7.5 0 L-14 0" stroke="#7a2a10" stroke-width=".7"/>`;for(const [x,y,r] of [[2,-3.6,1.5],[2,3.6,1.5],[-4,-4.2,1.6],[-4,4.2,1.6],[-9,-2.6,1.3],[-9,2.6,1.3],[-2,-1.6,1],[-2,1.6,1]])s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#1a1410"/>`;s+=`<ellipse cx="-4" cy="-3.4" rx="4" ry="1.2" fill="#fff" opacity=".3"/>`;}
    s+=`<ellipse cx="9" cy="0" rx="3" ry="4.6" fill="${c('#1a1410')}"/><ellipse cx="12.4" cy="0" rx="2" ry="2.6" fill="${c('#1a1410')}"/><path d="M13.5 -1.2 q3 -2 5 -4 M13.5 1.2 q3 2 5 4" stroke="${ln}" stroke-width=".8" fill="none"/>`;return s;}
  if(K.id==='looper'){
    s+=`<g stroke="${ln}" stroke-width="1" stroke-linecap="round"><path d="M11 -2.4 l1 -2.4 M11 2.4 l1 2.4 M8.6 -2.4 l.6 -2.4 M8.6 2.4 l.6 2.4 M-11 -2.6 l-1 -2.6 M-11 2.6 l-1 2.6 M-13.2 -2.4 l-1.4 -2 M-13.2 2.4 l-1.4 2"/></g>`;
    s+=`<rect x="-15" y="-2.6" width="28" height="5.2" rx="2.6" fill="${c('#7ab04a')}" stroke="${ln}" stroke-width=".7"/>`;
    if(!dark){for(let i=0;i<8;i++){const x=10-i*3.2;s+=`<path d="M${x} -2.4 L${x} 2.4" stroke="#5a8a34" stroke-width=".5"/>`;}s+=`<path d="M-14 -1 L12 -1" stroke="#c8e09a" stroke-width=".6" opacity=".8"/>`;}
    s+=`<ellipse cx="14" cy="0" rx="2.4" ry="2.4" fill="${c('#6a9a3e')}" stroke="${ln}" stroke-width=".6"/>`;return s;}
  /* 대벌레 */
  s+=`<g class="btLg" stroke="${dark?ln:'#5a5a2a'}" stroke-width="1" stroke-linecap="round" fill="none"><path d="M8 -1.2 l6 -7 l8 -2 M8 1.2 l6 7 l8 2 M-1 -1.2 l-2 -8 l-6 -4 M-1 1.2 l-2 8 l-6 4 M-6 -1.2 l-6 -7 l-8 -3 M-6 1.2 l-6 7 l-8 3"/></g>`;
  s+=`<rect x="-16" y="-1.3" width="30" height="2.6" rx="1.3" fill="${c('#8a8a44')}" stroke="${ln}" stroke-width=".5"/><ellipse cx="14.5" cy="0" rx="2" ry="1.6" fill="${c('#7a7a3a')}"/>`;
  if(!dark)s+=`<path d="M-14 -.5 L12 -.5" stroke="#b0b070" stroke-width=".5"/>`;
  s+=`<path d="M16 -.6 l14 -2 M16 .6 l14 2" stroke="${dark?ln:'#5a5a2a'}" stroke-width=".7" fill="none"/>`;return s;}
/* 가지·잎(가지 그림 좌표). front = 곤충 앞을 살짝 가리는 잎 */
function btLeaf1168(x,y,a,L,col){return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0 Q${L*0.5} ${-L*0.32} ${L} 0 Q${L*0.5} ${L*0.32} 0 0 Z" fill="${col}" stroke="#2e5a22" stroke-width=".8"/><path d="M0 0 L${L*0.92} 0" stroke="#2e5a22" stroke-width=".6"/></g>`;}
function btBranchSvg1168(seed,front){const r=btRnd1168(seed+(front?77:0));let h='';
  if(!front){h+=`<path d="M${BT_PX1168} ${BT_PY1168} Q100 40 232 36" stroke="#6a4a2a" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M${BT_PX1168} ${BT_PY1168-3} Q100 38 230 34" stroke="#8a6a42" stroke-width="2" fill="none" opacity=".7"/>`;
    h+=`<path d="M86 44 Q96 28 104 18 M150 39 Q164 52 172 64 M200 36 Q214 26 222 20" stroke="#6a4a2a" stroke-width="4" stroke-linecap="round" fill="none"/>`;
    for(let i=0;i<13;i++){const x=10+i*17+r()*8,y=46-i*0.8+(r()-0.5)*6,a=(i%2?40:-40)+(r()-0.5)*30+(i%2?0:180)*0,L=26+r()*12;h+=btLeaf1168(x,y,i%2?30+r()*40:-30-r()*40,L,['#4f8f3a','#5d9c44','#468232'][i%3]);}}
  else{for(const q of BT_SLOT1168){h+=btLeaf1168(q.x-15,q.y+4,150+r()*20,22+r()*5,'#4a8a36');h+=btLeaf1168(q.x+14,q.y-1,-20-r()*25,20+r()*5,'#5a9a40');}}
  return h;}
function btSvg1168(s){const id=s.id;let h=`<defs><linearGradient id="btSk1168_${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e4a36"/><stop offset="1" stop-color="#22362a"/></linearGradient></defs>`;
  h+=`<rect width="${BT_W1168}" height="${BT_H1168}" fill="url(#btSk1168_${id})"/>`;
  for(let i=0;i<9;i++){const x=(i*41+id*13)%300,y=(i*29+id*5)%110;h+=`<circle cx="${x}" cy="${y}" r="${10+i%4*5}" fill="#355a3e" opacity=".55"/>`;}
  h+=`<path d="M0 162 Q80 150 150 158 T300 156 L300 170 L0 170 Z" fill="#3a6a2c"/>`;
  /* 흰 우산(거꾸로 펼친 모습, 앞에서) */
  h+=`<g class="btUm"><path d="M38 126 Q138 186 238 126 Z" fill="#e8e4d8" stroke="#b8b2a0" stroke-width="1.2"/><path d="M38 126 Q138 140 238 126" fill="none" stroke="#c8c2b0" stroke-width="1"/><ellipse cx="138" cy="126" rx="100" ry="8" fill="#f6f3ea" stroke="#b8b2a0" stroke-width="1.2"/>`;
  h+=`<path d="M88 127 Q112 160 138 156 M188 127 Q164 160 138 156" stroke="#d8d2c0" stroke-width=".8" fill="none"/><path d="M138 156 L136 170" stroke="#3a3a44" stroke-width="3" stroke-linecap="round"/></g>`;
  /* 가지(뒤) */
  h+=`<g class="btB">${btBranchSvg1168(s.seed,false)}</g>`;
  /* 실(자벌레) */
  h+=`<g class="btTh"></g>`;
  /* 곤충 */
  h+=`<g class="btQs">`;for(const b of s.B)h+=`<g class="btQ" data-i="${b.i}"><g class="btQi">${btBugSvg1168(b.K)}</g></g>`;h+='</g>';
  /* 가지(앞 잎) */
  h+=`<g class="btBf">${btBranchSvg1168(s.seed,true)}</g>`;
  h+=`<circle class="btSp" r="12" fill="none" stroke="#ffe060" stroke-width="2.5" opacity="0"/>`;
  h+=`<g class="btTk"></g>`;
  /* 오른쪽: 흔들기 안내 / 🫳 톡 단추 */
  h+=`<g class="btHd"><text class="btHi" x="266" y="70" text-anchor="middle" font-size="22">🫳</text><path d="M246 84 l-7 5 l7 5 M286 84 l7 5 l-7 5 M241 89 L291 89" stroke="#fffbe8" stroke-width="2" fill="none" stroke-linecap="round"/><text x="266" y="110" text-anchor="middle" font-size="11" font-family="Jua,system-ui,sans-serif" fill="#fffbe8">좌우로 흔들어요</text></g>`;
  h+=`<g class="btBt"><circle cx="266" cy="120" r="24" fill="#2e5a8a" stroke="#fff" stroke-width="2"/><text x="266" y="118" text-anchor="middle" font-size="17">🫳</text><text x="266" y="134" text-anchor="middle" font-size="11" font-family="Jua,system-ui,sans-serif" fill="#fff">톡</text></g>`;
  h+=`<g class="btFl"></g>`;
  return `<svg viewBox="0 0 ${BT_W1168} ${BT_H1168}" aria-hidden="true">${h}</svg>`;}
document.body.insertAdjacentHTML('beforeend','<div id="bt1168p" role="dialog" aria-label="나뭇가지 털어 보기"><button type="button" class="x" aria-label="닫기">✕</button><b></b><small></small><div class="sv"></div><div class="pg"><i></i></div></div>');
function btPanS1168(){for(const s of BT1168.list)if(s.st==='look'||s.st==='ok')return s;return null;}
function btMsg1168(s){const ms=btMs1168(),sy=s.say&&ms<s.say.until?s.say:null,fl=btFallen1168(s),N=s.B.length;
  if(s.st==='ok')return [`🌳 ${N}마리가 우산에 툭!`,s.K.fact];
  if(sy&&sy.m==='fly')return ['앗, 날아갔어요!',`${sy.b.nm}${sy.b.i} 가지로 다시 날아갔어요 · 살살 흔들어요`];
  if(sy&&sy.m==='rough')return ['살살! 너무 세면 날아가요','천천히 크게 왼쪽·오른쪽으로 흔들어요'];
  if(sy&&sy.m==='fall')return [`툭! ${sy.b.nm}${sy.b.i} 떨어졌어요`,`우산에 ${fl}/${N} · ${fl<N?'계속 살살 흔들어요':'다 떨어졌어요!'}`];
  if(sy&&sy.m==='slow')return ['조금 더 빠르게 흔들어요','왼쪽·오른쪽으로 쓱쓱 흔들어요'];
  if(sy&&sy.m==='small')return ['조금 더 크게 흔들어요','가지를 잡고 옆으로 크게 움직여요'];
  if(s.tw)return ['✨ 반짝이는 곤충을 털어요','가지를 좌우로 흔들거나 오른쪽 🫳 단추를 눌러요'];
  if(s.sh>0)return ['살랑살랑~ 계속 흔들어요',`우산에 ${fl}/${N} · 잎에 숨은 곤충이 떨어질 때까지`];
  return ['🌳 가지를 좌우로 살살 흔들어요','가지를 잡고 왼쪽·오른쪽으로 흔들면 곤충이 우산에 툭!'];}
function btPanel1168(force){const el=$('#bt1168p');if(!el)return;try{const s=btPanS1168();
  if(!s||!started||paused()){if(el.classList.contains('on')){el.classList.remove('on');BT1168.pan=null;}return;}
  const [bt,st]=btMsg1168(s),key=s.id+'|'+s.st+'|'+bt+'|'+st+'|'+s.tw+'|'+innerWidth+'x'+innerHeight;
  if(force||el.dataset.k!==key||!el.classList.contains('on')){el.dataset.k=key;BT1168.n.pan++;
    const B=el.querySelector('b'),Sm=el.querySelector('small'),V=el.querySelector('.sv');
    if(V.dataset.id!==String(s.id)){V.dataset.id=String(s.id);V.innerHTML=btSvg1168(s);}
    B.textContent=bt;Sm.textContent=st;el.dataset.st=s.st;
    btDraw1168(s,el);
    const wasOn=el.classList.contains('on'),pk=s.id+'|'+innerWidth+'x'+innerHeight;el.classList.add('on');
    if(!wasOn||el.dataset.pk!==pk){el.dataset.pk=pk;btFit1168(el);}}
  BT1168.pan={id:s.id,st:s.st,p:+s.p.toFixed(2),b:bt,tw:s.tw,ox:+s.ox.toFixed(1),sh:s.sh,next:s.nextAt,q:s.q.map(b=>b.K.id),fl:btFallen1168(s),rough:s.rough,fly:s.fly,g:!!s.g,bs:s.B.map(b=>b.K.id+':'+b.st)};}catch(e){btErr1168(e);}}
/* 곤충 자리 계산 + 그리기(매번) */
function btPos1168(s,b,ms){const K=b.K;
  if(b.st==='on'){const [x,y]=btBr1168(s,b.sl.x,b.sl.y);b.x=x;b.y=y;b.a=b.sl.a+Math.sin(ms/600+b.i)*3;return;}
  if(b.st==='fall'){const u=Math.min(1,(ms-b.t0)/b.dur),e=u*u;
    if(K.thread){const [hx,hy]=btBr1168(s,b.sl.x,b.sl.y);b.x=hx+(b.f0.x-hx)*(1-u);b.y=b.f0.y+(hy+50-b.f0.y)*(u<1?1-(1-u)*(1-u):1);b.a=b.f0.a+u*80;if(u>=1){b.st='hang';b.t0=ms;}return;}
    b.x=b.f0.x+(b.rx-b.f0.x)*u;b.y=b.f0.y+(b.ry-b.f0.y)*e;b.a=b.f0.a+(b.ra-b.f0.a)*u+Math.sin(u*Math.PI)*(K.slow?40:160);
    if(u>=1){b.st='cloth';b.t0=ms;b.x=b.rx;b.y=b.ry;b.a=b.ra;b.tk=ms;}return;}
  if(b.st==='hang'){const [hx,hy]=btBr1168(s,b.sl.x,b.sl.y),sw=Math.sin((ms-b.t0)/420)*0.22*Math.exp(-(ms-b.t0)/5000)+s.ox*-0.004;b.x=hx+Math.sin(sw)*50;b.y=hy+Math.cos(sw)*50;b.a=90+sw*-57;b.hx=hx;b.hy=hy;return;}
  if(b.st==='fly'){const u=Math.min(1,(ms-b.t0)/650),[x1,y1]=btBr1168(s,b.sl.x,b.sl.y);b.x=b.f0.x+(x1-b.f0.x)*u;b.y=b.f0.y+(y1-b.f0.y)*u-Math.sin(u*Math.PI)*30;b.a=b.f0.a+(b.sl.a-b.f0.a)*u;if(u>=1)b.st='on';return;}
  if(b.st==='cloth'&&!K.slow){/* 우산 위에서 살짝 꼼지락 */b.h+=(Math.random()-0.5)*0.3;const sp=s.found?6:2.4,dt=0.06;b.x=Math.max(62,Math.min(212,b.x+Math.cos(b.h)*sp*dt));b.y=Math.max(134,Math.min(146,b.y+Math.sin(b.h)*sp*dt*0.4));b.a=b.h*57.3;}}
function btDraw1168(s,el){const V=el.querySelector('.sv');if(!V)return;const ms=btMs1168(),sv=V.querySelector('svg');if(!sv)return;const N=s.B.length,fl=btFallen1168(s);
  if(!s.found){const head=s.q[0],need=head?Math.max(1,head.K.hold):1,part=head?Math.max(0,Math.min(1,1-(s.nextAt-s.sh)/need)):0;s.p=Math.min(0.99,(fl+part*0.8)/N);}
  const pg=el.querySelector('.pg i');if(pg)pg.style.width=(s.found?100:Math.min(100,s.p*100)).toFixed(1)+'%';
  const tr=`translate(${s.ox.toFixed(2)} 0) rotate(${(s.ox*0.08).toFixed(2)} ${BT_PX1168} ${BT_PY1168})`;
  for(const c of ['.btB','.btBf']){const g=sv.querySelector(c);if(g)g.setAttribute('transform',tr);}
  let th='';const qs=sv.querySelectorAll('.btQ');
  for(const b of s.B){btPos1168(s,b,ms);const g=qs[b.i];if(!g)continue;g.setAttribute('transform',`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.a.toFixed(1)}) scale(${(b.K.L/30).toFixed(3)})`);
    g.setAttribute('class','btQ '+b.st);
    if(b.st==='hang'||(b.st==='fall'&&b.K.thread)){const [hx,hy]=btBr1168(s,b.sl.x,b.sl.y);th+=`<path d="M${hx.toFixed(1)} ${hy.toFixed(1)} L${b.x.toFixed(1)} ${(b.y-b.K.L*0.45).toFixed(1)}" stroke="#eef4ff" stroke-width=".8" opacity=".85"/>`;}}
  const T1=sv.querySelector('.btTh');if(T1)T1.innerHTML=th;
  let tk='';for(const b of s.B)if(b.tk&&ms-b.tk<700)tk+=`<text x="${b.x.toFixed(1)}" y="${(b.y-10-(ms-b.tk)/40).toFixed(1)}" text-anchor="middle" font-size="13" font-family="Jua,system-ui,sans-serif" fill="#fffbe8" stroke="#1a2a1a" stroke-width="2.6" paint-order="stroke" opacity="${(1-(ms-b.tk)/700).toFixed(2)}">툭!</text>`;
  const TK=sv.querySelector('.btTk');if(TK)TK.innerHTML=tk;
  const sp=sv.querySelector('.btSp'),hb=s.q[0];if(sp){const on=s.tw&&!s.found&&hb&&hb.st==='on';sp.setAttribute('opacity',on?'1':'0');if(on){sp.setAttribute('cx',hb.x.toFixed(1));sp.setAttribute('cy',hb.y.toFixed(1));sp.setAttribute('r',(12+2.5*Math.sin(ms/160)).toFixed(1));}}
  const FL=sv.querySelector('.btFl');if(FL){let f='';const lx=[];if(s.found)for(const b of s.B.slice().sort((p,q)=>p.x-q.x)){let y=b.st==='hang'?b.y-16:b.y-12;if(b.st!=='hang'&&lx.some(x=>Math.abs(x-b.x)<56))y=b.y+19;if(b.st!=='hang')lx.push(b.x);f+=`<text x="${Math.max(30,Math.min(230,b.x)).toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="11" font-family="Jua,system-ui,sans-serif" fill="#fffbe8" stroke="#1a2a1a" stroke-width="2.6" paint-order="stroke">${b.K.nm}</text>`;}if(FL.dataset.f!==f){FL.dataset.f=f;FL.innerHTML=f;}}
  sv.classList.toggle('ok',!!s.found);sv.classList.toggle('tw',!!s.tw&&!s.found);sv.classList.toggle('bt',btBtnOn1168(s));sv.classList.toggle('gr',!!s.g);sv.classList.toggle('sh',ms-(s.rust||0)<350);}
/* 창 자리: v1.164와 같은 격자 방식 */
function btPlacePan1168(el){try{const r0=el.getBoundingClientRect(),w=r0.width,h=r0.height,W=innerWidth,H=innerHeight,M=4,obs=saObs1154(el),cx0=W/2,cy0=H/2;let best=null,bs=1e18;
  const ov=(x,y)=>{let a=0,nm='';for(const o of obs){const ix=Math.min(x+w+M,o.r)-Math.max(x-M,o.l),iy=Math.min(y+h+M,o.b)-Math.max(y-M,o.t);if(ix>0&&iy>0){a+=ix*iy;nm=nm||o.n;}}return {a,nm};};
  const xs=[],ys=[];for(let x=M;x<=W-w-M+0.1;x+=6)xs.push(x);xs.push(Math.max(M,W-w-M),Math.max(M,(W-w)/2));for(let y=M;y<=H-h-M+0.1;y+=6)ys.push(y);ys.push(Math.max(M,H-h-M),Math.max(M,(H-h)/2));
  for(const x of xs)for(const y of ys){const o=ov(x,y),d=Math.hypot(x+w/2-cx0,y+h/2-cy0),sc=o.a*1000+d;if(sc<bs){bs=sc;best={x,y,a:o.a,nm:o.nm};}}
  if(best){el.style.left=Math.round(best.x+w/2)+'px';el.style.top=Math.round(best.y+h/2)+'px';}
  BT1168.pass=best&&!best.a?1:-1;BT1168.why=best&&best.a?best.nm:'';BT1168.n.place++;}catch(e){btErr1168(e);}}
function btFit1168(el){const sv=el.querySelector('.sv svg');const hs=innerWidth<=519?['',134,126,112,100]:[''];
  BT1168.fitLog=[];for(const h of hs){if(sv)sv.style.height=h===''?'':h+'px';el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';btPlacePan1168(el);BT1168.fitLog.push([h,BT1168.pass,BT1168.why]);if(BT1168.pass===1)break;}
  BT1168.fitH=sv?sv.style.height||'css':'';}
setInterval(btPanel1168,100);
function btTick1168(){try{const t=btMs1168(),s=btPanS1168(),el=$('#bt1168p.on');if(!s)return;const dt=Math.min(0.2,Math.max(0,(t-(s.lt||t))/1000));s.lt=t;if(!el||paused())return;BT1168.n.tick++;
  if(!s.g){if(s.wob){const u=t-s.wob.t0;s.ox=s.wob.d*30*Math.sin(u/70)*Math.exp(-u/260);if(u>1100){s.wob=null;s.ox=0;}}
    else{s.ov+=(-s.ox*90-s.ov*11)*dt;s.ox+=s.ov*dt;if(Math.abs(s.ox)<0.05&&Math.abs(s.ov)<0.5){s.ox=0;s.ov=0;}}}
  if(s.st==='look'){if(!s.q.length&&!s.found&&s.B.every(b=>b.st==='cloth'||b.st==='hang')&&s.B.every(b=>t-b.t0>350))btFound1168(s);
    if(!s.tw&&!s.g&&t-s.lastProg>BT1168.hintMs)btHint1168(s);}
  btDraw1168(s,el);const B=el.querySelector('b'),[bt]=btMsg1168(s);if(B&&B.textContent!==bt)btPanel1168(false);}catch(e){btErr1168(e);}}
setInterval(btTick1168,60);
{const el=$('#bt1168p');
  const pt=(e)=>{const sv=el.querySelector('.sv svg');if(!sv)return null;const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*BT_W1168,y:(e.clientY-r.top)/r.height*BT_H1168,in:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};};
  let pid=null;
  el.addEventListener('pointerdown',e=>{try{e.stopPropagation();const s=btPanS1168();if(!s)return;
    if(e.target.closest('button.x')){e.preventDefault();btReset1168(s);return;}
    const p=pt(e);if(p&&p.in&&s.st==='look'){e.preventDefault();if(s.g&&pid!==e.pointerId)return;const r=btDown1168(s,p.x,p.y,e.timeStamp);if(s.g){pid=e.pointerId;try{el.setPointerCapture(e.pointerId);}catch(x){}}return r;}}catch(x){btErr1168(x);}});
  el.addEventListener('pointermove',e=>{try{e.stopPropagation();const s=btPanS1168();if(!s||!s.g||e.pointerId!==pid)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){btUp1168(s,e.timeStamp);pid=null;return;}
    e.preventDefault();const p=pt(e);if(p)btMove1168(s,p.x,p.y,e.timeStamp);}catch(x){btErr1168(x);}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(k,e=>{e.stopPropagation();const s=btPanS1168();if(s&&s.g&&e.pointerId===pid){btUp1168(s,e.timeStamp);pid=null;}});
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  el.addEventListener('contextmenu',e=>e.preventDefault());
  for(const k of ['touchstart','touchmove','touchend','mousedown','mouseup','wheel'])el.addEventListener(k,e=>{e.stopPropagation();},{passive:true});}
/* ---------- 나무 이름표 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="bt1168" role="group" aria-label="털어 볼 나무"><b></b><small></small></div>');
try{LB_OBS1144.push('#bt1168.on','#bt1168p.on');}catch(e){}
try{TQ1166.ids.push('bt1168p');}catch(e){}
const _btV1168=new T.Vector3();
function btNear1168(o){o=o||{};let b=null,bd=1e9;for(const s of BT1168.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function btScr1168(s,h){_btV1168.set(s.P.x,s.P.y+(h||1),s.P.z).project(camera);if(_btV1168.z>1||_btV1168.z<-1)return null;
  const x=(_btV1168.x+1)/2*innerWidth,y=(1-_btV1168.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function btHide1168(el){el.classList.remove('on','tap');BT1168.lab=null;}
function btLabel1168(){const el=$('#bt1168');if(!el)return;try{if(!started||paused()||!btPlaceOk1168()||!BT1168.list.length||btPanS1168())return btHide1168(el);
  let best=null,bd=1e9;for(const s of BT1168.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?10:24))continue;let p=null;for(const h of (s.done?[1.0,0.7,0.4]:d<BT_NEAR1168?[1.5,1.2,0.9,0.6]:[1.6,1.0]))if((p=btScr1168(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return btHide1168(el);const s=best.s,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent='🌳 털어 보기 완료 ✓';Sm.textContent=`곤충 ${s.B.length}마리가 다시 나무로`;}
  else if(best.d<BT_NEAR1168){st='tap';B.textContent='🫳 가지 살살 털어 보기';Sm.textContent='우산을 받치고 좌우로 흔들어요';}
  else{st='far';B.textContent='🌳 나뭇가지에 뭔가 숨어 있어요';Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5)el.style.left=Math.round(cx)+'px';
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const pl=lbPlace1144(el,{});BT1168.pass=pl.pass||0;if(pl.moved)BT1168.n.place++;
  if(!pl.ok){BT1168.hudHide++;BT1168.hidWhy='ob:'+pl.why;return btHide1168(el);}
  BT1168.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');btErr1168(e);}}
setInterval(btLabel1168,150);
{const el=$('#bt1168');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();BT1168.n.tap++;const nr=btNear1168({undone:true});if(nr&&nr.d<BT_NEAR1168+0.5){btOpen1168(nr.s);btLabel1168();}}catch(x){btErr1168(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="bt1168s">
#bt1168{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(30,44,26,.92);color:#f2f8e6;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.3);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #9ac25a;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#bt1168.on{display:block}#bt1168 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#bt1168 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#bt1168.tap{pointer-events:auto;cursor:pointer;border-color:#ffd060;background:rgba(32,48,28,.96);padding:7px 14px 8px;animation:bt1168a 1.4s ease-in-out infinite}#bt1168.tap b{font-size:17px}
#bt1168.ob{border-color:#9ee07a}
@keyframes bt1168a{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 0 rgba(255,208,96,.5)}50%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 7px rgba(255,208,96,0)}}
#bt1168p{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;background:rgba(24,38,26,.97);color:#f2f8e6;border:2px solid #9ac25a;border-radius:18px;padding:8px 8px 8px;box-shadow:0 4px 14px rgba(0,0,0,.35);width:330px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow-anchor:none}
#bt1168p.on{display:flex}
#bt1168p b{font:16px/1.2 'Jua',system-ui,sans-serif;padding:0 36px;height:19px;max-width:100%;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#bt1168p small{font:11px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:2px 0 5px;padding:0 34px;height:29px;overflow:hidden}
#bt1168p[data-st=ok] small{height:auto;min-height:29px}#bt1168p[data-st=ok] b{white-space:normal;height:auto;min-height:19px}
#bt1168p .x{position:absolute;right:3px;top:3px;width:38px;height:38px;border:0;background:none;color:#e0f0e0;font:20px/1 system-ui,sans-serif;cursor:pointer;border-radius:12px}
#bt1168p .sv{width:100%;border-radius:12px;overflow:hidden;touch-action:none;cursor:grab;background:#22362a}
#bt1168p svg.gr{cursor:grabbing}
#bt1168p .sv svg{display:block;width:100%;height:auto;touch-action:none}
#bt1168p svg *{pointer-events:none}
#bt1168p .btBt{opacity:0;transition:opacity .3s}#bt1168p svg.bt .btBt{opacity:1}
#bt1168p .btHd{transition:opacity .3s}#bt1168p svg.bt .btHd,#bt1168p svg.ok .btHd,#bt1168p svg.gr .btHd{opacity:0}
#bt1168p .btHi{animation:bt1168h 1.2s ease-in-out infinite}#bt1168p svg.tw .btHi{animation-duration:.6s}
#bt1168p svg.sh .btBf{opacity:.9}
#bt1168p .btQ.on .btLg{animation:bt1168k .5s steps(2) infinite}
#bt1168p svg.ok .btQ .btLg{animation:bt1168k .3s steps(2) infinite}
#bt1168p .btLg{transform-box:fill-box;transform-origin:center}
@keyframes bt1168h{0%,100%{transform:translateX(-12px)}50%{transform:translateX(12px)}}
@keyframes bt1168k{0%{transform:scale(1)}100%{transform:scale(1.06,.94)}}
#bt1168p .pg{position:relative;width:100%;height:6px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}#bt1168p .pg i{display:block;height:100%;width:0;background:#ffd060;border-radius:4px;transition:width .2s}
#bt1168p[data-st=ok]{border-color:#9ee07a}#bt1168p[data-st=ok] .pg i{background:#9ee07a}
@media (max-height:400px) and (min-width:520px){#bt1168p{width:296px;padding:5px 7px 6px}#bt1168p small{margin:1px 0 3px}#bt1168p .pg{margin-top:4px}}
@media (max-width:519px){#bt1168p{width:262px;padding:5px 6px 6px}#bt1168p b{font-size:15px;padding:0 38px 0 30px}#bt1168p small{font-size:10.5px;line-height:1.25;padding:0 32px;height:27px;margin:1px 0 4px}#bt1168p .sv{width:auto;align-self:center}#bt1168p .sv svg{width:auto;height:min(142px,max(100px,calc(100vh - 480px)))}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function btFriendTick1168(){try{if(typeof cmpPet198!=='function'||BT1168.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!btPlaceOk1168())return;const nr=btNear1168({undone:true});if(!nr||nr.d>24)return;
  const t=`${p.nm}: 저 나무 잎이 바스락거려! 우산 받치고 살살 털어 볼까? 🌳`;
  if(cmpSay198(t,5)){BT1168.saidD=dstr();BT1168.n.say++;BT1168.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){btErr1168(e);}}
setInterval(btFriendTick1168,900);
A13('bt5',3,'나뭇가지 털기 박사','나뭇가지를 털어 곤충 5가지 만나기(풀색노린재·왕거위벌레·버들잎벌레·자벌레·대벌레)',()=>btKinds1168(),BTK1168.length,{c:120,s:3},'나뭇가지 털기 박사');
/* 길잡이 */
function btAim1168(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:btNear1168({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.85,Math.min(0.25,Math.atan2(P.y+0.6-camera.position.y,Math.max(0.5,nr.d))));return nr;}
{const _go1168=goGo1300;goGo1300=function(go){if(go==='bt1168'){$('#quest').classList.remove('on');G1300.go++;BT1168.n.go++;
  try{const nr=btAim1168();toast(nr?`🌳 저 앞 작은 나무 잎에 곤충이 숨어 있어요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요`:'🌳 낮에 숲·물가 풀밭에서 흰 우산이 놓인 작은 나무를 찾아봐요',2.8);}catch(e){btErr1168(e);}return;}
  return _go1168.apply(this,arguments);};}
{const _g1168=goals1300;goals1300=function(){const G=_g1168.apply(this,arguments);try{
  if(btPlaceOk1168()&&!btBonusToday1168()&&!G.some(g=>g.k==='bt1168')){const nr=btNear1168({undone:true});if(nr&&nr.d<45){const n=btToday1168();
    const it={k:'bt1168',t:`🌳 나뭇가지 털어 보기 ${n}/${BT_GOAL1168}`,sub:`좌우로 살살 흔들기 · 만난 곤충 ${btKinds1168()}/${BTK1168.length}`,r:Math.min(0.99,n/BT_GOAL1168),rw:`🪙${BT_RW1168} ✨1`,btn:'털어 볼 나무 찾기',go:'bt1168'};
    let i=-1;for(const k of ['mnbook1167','zm1166','rnbook1165','rs1164','lwbook1163','ld1162','drbook1161','dr1160','slbook1159','sl1158','jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){btErr1168(e);}return G;};}
/* 점검용: 그림 좌표(x,y)의 화면 좌표 */
function btScrP1168(x,y){const el=$('#bt1168p.on');if(!el)return null;const sv=el.querySelector('.sv svg');if(!sv)return null;const b=sv.getBoundingClientRect();
  return [b.left+x/BT_W1168*b.width,b.top+y/BT_H1168*b.height,b.width/BT_W1168];}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{BT1168:{get:()=>BT1168,configurable:true},BTK1168:{value:BTK1168,configurable:true},btSpawn1168:{value:btSpawn1168,configurable:true},btClear1168:{value:btClear1168,configurable:true},
  btFrame1168:{value:btFrame1168,configurable:true},btN1168:{value:btN1168,configurable:true},btKinds1168:{value:btKinds1168,configurable:true},btToday1168:{value:btToday1168,configurable:true},btNear1168:{value:btNear1168,configurable:true},
  btAim1168:{value:btAim1168,configurable:true},btLabel1168:{value:btLabel1168,configurable:true},btPanel1168:{value:btPanel1168,configurable:true},btOpen1168:{value:btOpen1168,configurable:true},btDown1168:{value:btDown1168,configurable:true},btMove1168:{value:btMove1168,configurable:true},
  btUp1168:{value:btUp1168,configurable:true},btSwing1168:{value:btSwing1168,configurable:true},btHint1168:{value:btHint1168,configurable:true},btFound1168:{value:btFound1168,configurable:true},btDone1168:{value:btDone1168,configurable:true},btTick1168:{value:btTick1168,configurable:true},
  btBugSvg1168:{value:btBugSvg1168,configurable:true},btScrP1168:{value:btScrP1168,configurable:true},btPanS1168:{value:btPanS1168,configurable:true},btFallen1168:{value:btFallen1168,configurable:true},btPlacePan1168:{value:()=>btPlacePan1168(document.querySelector('#bt1168p')),configurable:true},
  goals1168:{value:()=>goals1300(),configurable:true},goGo1168:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
