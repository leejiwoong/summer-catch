/* ================= v1.160 잠자리 손끝 앉히기 (C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 8~15m 풀밭에 키 큰 풀대가 서 있고 그 끝에 잠자리가 앉아 있어요(한 번에 하나).
   - 가까이 가면 이름표가 '🌀 손가락 빙글빙글 돌려 보기' 버튼이 돼요. 누르면 잠자리를 앞에서 본 큰 그림이 나와요.
     잠자리 눈앞에서 손가락을 동그랗게 빙글빙글 3바퀴 돌리면(새 놀이: 동그라미 그리기) 잠자리가 어질어질해져서 내 손끝에 앉아요.
     잠자리는 큰 눈으로 손가락을 따라 봐요. 너무 가까이 대거나 너무 빨리 돌리면 놀라서 날아올랐다 다시 앉아요(한 바퀴·반 바퀴 줄어요).
     반대로 돌리면 바퀴가 줄어요. 두 번 놀라게 하거나 오래 멈추면 돌릴 길(점선 동그라미)이 보여요(힌트).
   - 잠자리 5가지: 고추잠자리·밀잠자리·된장잠자리·실잠자리, 아주 가끔 왕잠자리.
   - 처음 보는 잠자리면 🪙15, 오늘 2마리 앉히면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🌀 잠자리 손끝 앉히기 n/2'·'풀 끝 잠자리 찾기', 업적 '잠자리 친구'(5가지).
   - 저장: 형식 v13 그대로. save.trk.dr1160 {k:{종류:처음 본 날},c:{종류:앉힌 수},N,d,n,b,w(놀라서 날아간 수)}는 손끝에 앉았을 때만 써요.
*/
const DR1160={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,pan:null,hudHide:0,hidWhy:'',why:'',fr:0,pass:0,hintMs:7000,fastRps:2.6,fitH:'',
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,open:0,down:0,move:0,turn:0,close:0,fast:0,rev:0,hint:0,tap:0,pan:0,tick:0,find:0,place:0}};
const DR_GOAL1160=2,DR_RW1160=30,DR_NEW1160=15,DR_NEAR1160=4.4,DR_OKMS1160=2800,DR_W1160=300,DR_H1160=170,DR_HX1160=150,DR_HY1160=84,DR_RIN1160=30,DR_ROUT1160=82,DR_TURNS1160=3,DR_GR1160=54;
const DRK1160=[
  {id:'redfly',nm:'고추잠자리',w:4,body:'#d0382a',thx:'#b8452e',eye:'#a02a20',len:'몸 약 4cm',fact:'가을이 가까워지면 수컷의 몸이 고추처럼 새빨개져요. 풀 끝에 앉아 주위를 살피다가 날아오르는 걸 좋아해요.'},
  {id:'mil',nm:'밀잠자리',w:3,body:'#8aa6c4',thx:'#5a5a4a',eye:'#3a5a7a',len:'몸 약 5cm',fact:'수컷은 배가 하얀 가루를 뿌린 듯한 하늘빛이에요. 논과 연못가 땅이나 풀대에 자주 앉아요.'},
  {id:'doen',nm:'된장잠자리',w:3,body:'#e0a032',thx:'#c88a2a',eye:'#9a5a2a',len:'몸 약 5cm',fact:'된장 같은 누런빛이라 이런 이름이 붙었어요. 바람을 타고 바다를 건너 먼 나라에서 날아와요.'},
  {id:'sil',nm:'실잠자리',w:2,thin:1,body:'#3aa0d0',thx:'#2a5a7a',eye:'#2a6a8a',len:'몸 약 3cm',fact:'몸이 실처럼 가늘어요. 앉을 때 날개를 등 위로 곱게 접어요. 눈이 머리 양옆에 떨어져 있어요.'},
  {id:'king',nm:'왕잠자리',w:0,rare:1,body:'#3a7ad0',thx:'#4f9a3f',eye:'#2a6a3a',len:'몸 약 7cm',fact:'우리나라에서 아주 큰 잠자리예요. 연못 위를 빙빙 돌며 순찰하다가 아주 가끔만 풀대에 쉬러 앉아요.'}];
const DRI1160={};for(const k of DRK1160)DRI1160[k.id]=k;
function drErr1160(e){if(!DR1160.err){DR1160.err=String(e&&e.stack||e);console.warn('dr1160',e);}}
function drRec1160(){try{const s=save.trk&&save.trk.dr1160;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function drKinds1160(){const r=drRec1160();if(!r||!r.k||typeof r.k!=='object')return 0;return DRK1160.filter(k=>r.k[k.id]).length;}
function drN1160(){const r=drRec1160();return (r&&+r.N)||0;}
function drToday1160(){const r=drRec1160();return r&&r.d===dstr()?(+r.n||0):0;}
function drBonusToday1160(){const r=drRec1160();return !!(r&&r.b===dstr());}
function drKnown1160(id){const r=drRec1160();return !!(r&&r.k&&r.k[id]);}
function drPlaceOk1160(){try{return csPlaceOk1126();}catch(e){return false;}}
function drMs1160(){return performance.now();}
function drPickKind1160(o){if(o&&o.kind&&DRI1160[o.kind])return DRI1160[o.kind];
  const rareP=drKnown1160('king')?0.07:drN1160()>=4?0.2:0.1;if(Math.random()<rareP)return DRI1160.king;
  const pool=DRK1160.filter(k=>k.w);let tot=0;for(const k of pool)tot+=k.w;let r=Math.random()*tot;for(const k of pool){r-=k.w;if(r<=0)return k;}return pool[0];}
function drGroundOk1160(x,z,R){try{if(!wsGroundOk1142(x,z,R))return false;for(const f of [()=>SL1158.list,()=>JG1156.list,()=>CP1152.list,()=>FG1150.list,()=>DF1144.list,()=>DB1146.list,()=>BW1148.list,()=>SA1154.list])try{for(const s of f())if(s.P&&Math.hypot(s.P.x-x,s.P.z-z)<R+(s.R||1)+3)return false;}catch(e){}return true;}catch(e){return true;}}
/* 다른 웅덩이·연못·나무·달팽이 길도 이 풀대를 피해요 */
{const _wg1160=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1160.apply(this,arguments))return false;try{for(const s of DR1160.list)if(Math.hypot(s.P.x-x,s.P.z-z)<(R||1)+s.R+2)return false;}catch(e){}return true;};}
const _drC1160=c=>parseInt(c.slice(1),16);
/* ---------- 풀대와 잠자리(3D) ---------- */
function drFly3D1160(s,root){const K=s.K,ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1)),g=new T.Group(),S=K.rare?1.5:K.thin?0.85:1.15;
  const wing=wsMat1142('dr_wing',()=>new T.MeshBasicMaterial({color:0xeef6ff,transparent:true,opacity:0.42,depthWrite:false,side:T.DoubleSide}));
  const ab=new T.Mesh(box,wsLam1142(_drC1160(K.body)));ab.scale.set((K.thin?0.006:0.011)*S,(K.thin?0.006:0.011)*S,0.075*S);ab.position.set(0,0.012*S,-0.045*S);ab.rotation.x=-0.28;g.add(ab);
  const th=new T.Mesh(ball,wsLam1142(_drC1160(K.thx)));th.scale.set(0.013*S,0.014*S,0.018*S);th.position.set(0,0,0);g.add(th);
  for(const sx of [-1,1]){const e=new T.Mesh(ball,wsLam1142(_drC1160(K.eye)));e.scale.setScalar(0.0095*S);e.position.set(sx*(K.thin?0.011:0.0065)*S,0.004*S,0.02*S);g.add(e);}
  const ws=[];for(const sx of [-1,1])for(const fz of [0.006,-0.008]){const w=new T.Mesh(box,wing);
    if(K.thin){w.scale.set(0.006*S,0.002,0.05*S);w.position.set(sx*0.003*S,0.016*S,fz-0.03*S);w.rotation.x=-0.35;}
    else{w.scale.set(0.07*S,0.0015,0.016*S);w.position.set(sx*0.038*S,0.008*S,fz);w.rotation.z=sx*0.06;}g.add(w);ws.push(w);}
  for(const sx of [-1,1]){const l=new T.Mesh(box,wsLam1142(0x2a2a22));l.scale.set(0.002,0.016*S,0.002);l.position.set(sx*0.006*S,-0.01*S,0.004);g.add(l);}
  s.wings=ws;return g;}
function drSpawn1160(o){o=o||{};try{if(!drPlaceOk1160()&&!o.force)return null;if(DR1160.list.length>=(o.cap||1)&&!o.force)return null;
  const PR=0.6;let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist:R(8,15),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(drGroundOk1160(x,z,PR)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){DR1160.n.fail++;return null;}
  P.y=heightAt(P.x,P.z);
  const K=drPickKind1160(o),H=o.h||R(1.05,1.25);
  const s={id:++DR1160.id,P,R:PR,K,H,grp:null,fly:null,wings:[],done:false,born:now,st:'idle',untilMs:0,t0:0,acc:0,best:0,lastProg:0,drag:false,pid:-1,la:null,lx:0,ly:0,smp:[],ang:0,close:0,fast:0,scare:0,scareNow:0,revAcc:0,tw:false,say:null,found:false,flyT:0,dmin:1e9};
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);grp.rotation.y=Math.atan2(player.x-P.x,player.z-P.z);s.grp=grp;
  const box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1)),ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6));
  {const root=new T.Group(),st=[],gr=[],sd=[];
    /* 풀대: 살짝 휜 세 마디 */
    let x=0,y=0,z=0;const tilt=R(-0.08,0.08);for(let i=0;i<3;i++){const h=H/3,m=new T.Mesh(box);m.scale.set(0.02,h+0.01,0.02);m.position.set(x+Math.sin(tilt*(i+1))*h/2,y+h/2,z);m.rotation.z=-tilt*(i+1);root.add(m);st.push(m);x+=Math.sin(tilt*(i+1))*h;y+=h;}
    s.tip=[x,y];
    const hd=new T.Mesh(ball);hd.scale.set(0.02,0.06,0.02);hd.position.set(x,y+0.04,0);root.add(hd);sd.push(hd);
    for(let i=0;i<16;i++){const a=R(0,6.28),r=R(0.05,0.55),h=R(0.2,0.55);const b=new T.Mesh(box);b.scale.set(0.012,h,0.012);b.position.set(Math.cos(a)*r,h/2-0.02,Math.sin(a)*r);b.rotation.set(R(-0.25,0.25),0,R(-0.3,0.3));root.add(b);gr.push(b);}
    const own=[];const add=(list,mat)=>{if(!list.length)return;const g=wsMerge1142(list,root);own.push(g);grp.add(new T.Mesh(g,mat));};
    add(st,wsLam1142(0x8a9a4a));add(gr,wsLam1142(0x5a8a34));add(sd,wsLam1142(0xa08a50));grp.userData.own=own;}
  const fly=drFly3D1160(s);fly.scale.setScalar(1.7);fly.position.set(s.tip[0],s.tip[1]+0.012,0);s.grp.add(fly);s.fly=fly;
  scene.add(grp);DR1160.list.push(s);DR1160.n.spawn++;return s;}catch(e){drErr1160(e);return null;}}
function drDrop1160(s){try{scene.remove(s.grp);for(const g of (s.grp.userData.own||[]))g.dispose();}catch(e){}const i=DR1160.list.indexOf(s);if(i>=0)DR1160.list.splice(i,1);drPanel1160(true);}
function drClear1160(){for(const s of DR1160.list.slice())drDrop1160(s);DR1160.next=0;}
function drRecFix1160(){const td=dstr(),o=drRec1160()||{k:{},c:{},N:0,n:0,w:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.dr1160=o;return o;}
function drOpen1160(s){try{if(!s||s.done||paused())return false;if(s.st==='look')return false;s.st='look';s.t0=drMs1160();s.lastProg=drMs1160();s.say=null;s.drag=false;s.scareNow=0;DR1160.n.open++;DR1160.last='open';drPanel1160(true);return true;}catch(e){drErr1160(e);return false;}}
function drReset1160(s){s.drag=false;s.st=s.done?'done':'idle';drPanel1160(true);}
function drTurns1160(s){return Math.abs(s.acc)/(Math.PI*2);}
/* 손가락 → 잠자리 머리에서 본 거리·각도 */
function drPolar1160(x,y){const dx=x-DR_HX1160,dy=y-DR_HY1160;return {r:Math.hypot(dx,dy),a:Math.atan2(dy,dx)};}
function drDown1160(s,x,y,t){try{if(!s||s.st!=='look')return null;DR1160.n.down++;s.drag=true;s.lx=x;s.ly=y;s.la=null;s.smp=[];s.say=null;const r=drStep1160(s,x,y,t);drPanel1160(true);return r||'start';}catch(e){drErr1160(e);return null;}}
function drMove1160(s,x,y,t){try{if(!s||!s.drag||s.st!=='look')return null;DR1160.n.move++;const dx=x-s.lx,dy=y-s.ly,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/6));let r=null;
  for(let k=1;k<=n;k++){r=drStep1160(s,s.lx+dx*k/n,s.ly+dy*k/n,t);if(!s.drag||s.st!=='look')break;}s.lx=x;s.ly=y;return r;}catch(e){drErr1160(e);return null;}}
function drUp1160(s){if(s&&s.drag){s.drag=false;s.la=null;s.smp=[];drPanel1160(true);}}
/* 놀라서 날아올라요: 너무 가까이(한 바퀴 줄어요) / 너무 빨리(반 바퀴 줄어요) */
function drScare1160(s,why){const ms=drMs1160(),lose=why==='close'?Math.PI*2:Math.PI;s.acc=Math.sign(s.acc)*Math.max(0,Math.abs(s.acc)-lose);s.best=Math.abs(s.acc);
  s.scare++;s.scareNow++;s[why]++;DR1160.n[why]++;s.flyT=ms;s.drag=false;s.la=null;s.smp=[];s.say={m:why,until:ms+2000};try{sfx('miss');}catch(e){}
  if(s.scareNow>=2&&!s.tw)drHint1160(s);drPanel1160(true);return why;}
/* t = 손가락 이벤트 시각(e.timeStamp): 화면이 늦게 그려져 이벤트가 한꺼번에 와도 실제 돌린 빠르기로 봐요 */
function drStep1160(s,x,y,t){const p=drPolar1160(x,y),ms=t>0?t:drMs1160();s.ang=p.a;s.fx=x;s.fy=y;
  if(p.r<DR_RIN1160)return drScare1160(s,'close');
  if(p.r>DR_ROUT1160){s.la=null;s.smp=[];if(!(s.say&&ms<s.say.until))s.say={m:'far',until:ms+1500};return 'far';}
  if(s.la==null){s.la=p.a;s.smp=[[ms,s.acc]];return 'in';}
  let d=p.a-s.la;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;s.la=p.a;if(Math.abs(d)>1.3)return 'jump';
  const before=Math.abs(s.acc);s.acc+=d;
  if(Math.abs(s.acc)<before-1e-6){s.revAcc+=before-Math.abs(s.acc);if(s.revAcc>0.9){s.revAcc=0;DR1160.n.rev++;s.say={m:'rev',until:ms+1800};}}else if(Math.abs(s.acc)>before)s.revAcc=Math.max(0,s.revAcc-Math.abs(d)*0.5);
  s.smp.push([ms,s.acc]);while(s.smp.length>2&&ms-s.smp[0][0]>400)s.smp.shift();
  const span=ms-s.smp[0][0];if(span>=150){const rps=Math.abs(s.acc-s.smp[0][1])/(Math.PI*2)/(span/1000);if(rps>DR1160.fastRps)return drScare1160(s,'fast');}
  if(Math.abs(s.acc)>s.best+0.2){s.best=Math.abs(s.acc);s.lastProg=ms;DR1160.n.turn++;if(s.tw&&drTurns1160(s)>(s.twAt||0)+0.8)s.tw=false;}
  if(drTurns1160(s)>=DR_TURNS1160)drFind1160(s);return 'ok';}
function drHint1160(s){if(!s||s.found)return false;s.tw=true;s.twAt=drTurns1160(s);DR1160.n.hint++;drPanel1160(true);return true;}
function drFind1160(s){if(!s||s.found)return null;s.found=true;s.drag=false;s.st='ok';s.untilMs=drMs1160()+DR_OKMS1160;s.say=null;s.tw=false;DR1160.n.find++;
  try{sfx(s.K.rare?'rare':'ok');}catch(e){}drDone1160(s);drPanel1160(true);return s.K;}
function drDone1160(s){if(s.done)return;s.done=true;DR1160.n.done++;const o=drRecFix1160(),td=dstr(),K=s.K;let nw=0;
  if(!o.k[K.id]){o.k[K.id]=td;nw=1;DR1160.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;
  o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;o.w=(+o.w||0)+s.scare;const kinds=drKinds1160();let c=nw?DR_NEW1160:0,sd=0;
  let msg=nw?`🌀 ${K.nm}가 처음으로 손끝에 앉았어요! 🪙${DR_NEW1160} · 잠자리 ${kinds}/${DRK1160.length}`:`🌀 ${K.nm}가 손끝에 앉았어요 · 오늘 ${Math.min(o.n,DR_GOAL1160)}/${DR_GOAL1160}`;
  if(o.n>=DR_GOAL1160&&o.b!==td){o.b=td;DR1160.n.bonus++;c+=DR_RW1160;sd=1;msg=`🌀 오늘 잠자리 ${DR_GOAL1160}마리를 손끝에 앉혔어요! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  toast(msg,nw||sd?3:2);DR1160.last=msg;DR1160.next=Math.max(DR1160.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('dr1160','🌀 잠자리 눈은 작은 눈 수만 개가 모인 겹눈이라 움직임을 아주 잘 봐요. 옛날 아이들은 잠자리 눈앞에서 손가락을 빙글빙글 돌려 어지럽게 한 뒤 살짝 잡았대요!');}catch(e){}},3600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function drFrame1160(dt){try{DR1160.fr++;if(!started)return;const ok=drPlaceOk1160();
  if(DR1160.reg!==(REG&&REG.id)){DR1160.reg=REG&&REG.id;DR1160.next=now+R(40,75);}
  if(ok&&!isNight&&!DR1160.noAuto&&now>DR1160.next&&!DR1160.list.length){const s=drSpawn1160();DR1160.next=now+(s?R(90,150):10);}
  const P0=paused(),ms=drMs1160();
  for(const s of DR1160.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){drDrop1160(s);continue;}
    s.grp.visible=ok;if(!ok){if(s.st==='look')drReset1160(s);if(s.st==='ok')s.st='done';continue;}
    if(s.st==='look'&&(P0||d>DR_NEAR1160+3))drReset1160(s);
    if(s.st==='ok'&&(ms>s.untilMs||P0||d>DR_NEAR1160+6)){s.st='done';drPanel1160(true);}
    if(s.fly&&d<35){s.fly.rotation.y=Math.atan2(player.x-s.P.x,player.z-s.P.z)-s.grp.rotation.y;const f=ms-s.flyT,up=f<900?Math.sin(f/900*Math.PI)*0.35:0;s.fly.position.y=s.tip[1]+0.012+up;s.fly.position.x=s.tip[0]+(f<900?Math.sin(f/150)*0.06:0);
      const flap=up>0?Math.sin(ms/22)*0.9:0;for(let i=0;i<s.wings.length;i++){const w=s.wings[i];if(!s.K.thin)w.rotation.z=(i<2?-1:1)*(0.06+flap);}}}}catch(e){drErr1160(e);}}
{const _uf1160=updFx;updFx=function(dt,t){const o=_uf1160.apply(this,arguments);drFrame1160(dt);return o;};}
{const _br1160=buildRegion;buildRegion=function(){drClear1160();DR1160.reg=null;return _br1160.apply(this,arguments);};}
/* ---------- 잠자리 그림(앞에서 본 모습, 머리 가운데 = 0,0) ---------- */
function drFlySvg1160(K,o){o=o||{};const e=K.eye,b=K.body,t=K.thx,dark=!!o.dark;const ex=K.thin?17:11,er=K.thin?8.5:13;
  const wg=K.thin?`<g fill="#eef6ff" fill-opacity=".38" stroke="#c8d8e8" stroke-width=".7"><path d="M-2 22 C-8 0 -6 -26 -3 -40 C0 -26 1 0 -1 22Z"/><path d="M2 22 C8 0 6 -26 3 -40 C0 -26 -1 0 1 22Z"/></g>`
    :`<g class="drWg" fill="#eef6ff" fill-opacity=".34" stroke="#c8d8e8" stroke-width=".8"><path d="M-6 16 C-40 6 -90 4 -108 12 C-96 22 -40 24 -6 20Z"/><path d="M-6 22 C-40 24 -88 30 -102 40 C-86 44 -40 34 -6 26Z"/><path d="M6 16 C40 6 90 4 108 12 C96 22 40 24 6 20Z"/><path d="M6 22 C40 24 88 30 102 40 C86 44 40 34 6 26Z"/>`+
      `<path d="M-20 15 L-96 12 M-20 24 L-92 36 M20 15 L96 12 M20 24 L92 36" stroke="#d8e4f0" stroke-width=".6" fill="none"/></g>`;
  let s=wg;
  s+=`<path d="M-3 18 C-4 4 -3 -12 0 -26 C3 -12 4 4 3 18Z" fill="${b}" stroke="#2a1a14" stroke-width=".8" opacity=".9"/>`;
  s+=`<ellipse cx="0" cy="22" rx="${K.thin?5:9}" ry="${K.thin?7:10}" fill="${t}" stroke="#2a1a14" stroke-width="1"/>`;
  s+=`<path d="M-5 30 L-12 42 M5 30 L12 42 M-3 31 L-6 44 M3 31 L6 44" stroke="#2a2420" stroke-width="1.4" stroke-linecap="round"/>`;
  s+=`<ellipse cx="0" cy="9" rx="${K.thin?5:8}" ry="5" fill="${t}" stroke="#2a1a14" stroke-width=".9"/>`;
  s+=`<g class="drHd">`;
  for(const sx of [-1,1])s+=`<circle cx="${sx*ex}" cy="0" r="${er}" fill="${e}" stroke="#1a1410" stroke-width="1.2"/>`+
    (dark?'':`<g class="drEy" data-sx="${sx}"><circle class="drPu" cx="${sx*ex}" cy="0" r="${(er*0.36).toFixed(1)}" fill="#120c08" opacity=".55"/></g><circle cx="${sx*ex-er*0.35}" cy="${-er*0.4}" r="${(er*0.26).toFixed(1)}" fill="#fff" opacity=".45"/>`+
      `<path class="drSp" d="M${sx*ex} 0 m-1.5 0 a1.5 1.5 0 1 1 1.5 1.5 a3.5 3.5 0 1 1 -3.5 -3.5 a6 6 0 1 1 6 6 a8.5 8.5 0 1 1 -8.5 -8.5" fill="none" stroke="#fff6c0" stroke-width="1.3" opacity="0" style="transform-origin:${sx*ex}px 0px"/>`);
  s+=`<path d="M-4 9 Q0 12 4 9" stroke="#2a1a14" stroke-width="1" fill="none"/></g>`;
  return s;}
function drSvg1160(s){const K=s.K;let h=`<defs><linearGradient id="drSky1160_${s.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8d8f0"/><stop offset="1" stop-color="#e6f4e0"/></linearGradient></defs>`;
  h+=`<rect width="${DR_W1160}" height="${DR_H1160}" fill="url(#drSky1160_${s.id})"/>`;
  h+=`<ellipse cx="60" cy="34" rx="34" ry="11" fill="#fff" opacity=".75"/><ellipse cx="238" cy="24" rx="26" ry="8" fill="#fff" opacity=".7"/>`;
  h+=`<path d="M0 132 Q40 118 80 128 T160 124 T240 130 T300 122 L300 170 L0 170Z" fill="#8ec06a"/><path d="M0 146 Q60 136 120 146 T240 142 T300 148 L300 170 L0 170Z" fill="#6aa04a"/>`;
  for(let i=0;i<22;i++){const x=(i*14+((s.id*7+i*13)%9)),hh=14+((i*11+s.id)%16);h+=`<path d="M${x} 170 Q${x+2} ${170-hh*0.6} ${x+4+((i%3)-1)*3} ${170-hh}" stroke="#4e8a34" stroke-width="2" fill="none" stroke-linecap="round"/>`;}
  h+=`<g class="drRd"><path d="M150 172 Q148 150 151 118" stroke="#8a9a4a" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="151" cy="118" rx="3.5" ry="2.5" fill="#a08a50"/></g>`;
  h+=`<g class="drRing"><circle cx="${DR_HX1160}" cy="${DR_HY1160}" r="${DR_GR1160}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 7" opacity=".85"/><path class="drAr" d="M${DR_HX1160+DR_GR1160} ${DR_HY1160-10} l-6 9 l10 2Z" fill="#fff"/></g>`;
  h+=`<g class="drFg"><path d="M330 150 C260 146 210 142 176 124 C168 120 166 112 174 110 C182 108 196 112 214 118 L262 124 C290 128 320 130 330 132Z" fill="#f4c8a0" stroke="#b07a50" stroke-width="1.4"/><path d="M178 112 C176 116 177 120 181 121" stroke="#c08a60" stroke-width="1" fill="none"/></g>`;
  h+=`<g class="drFly"><g class="drFlyI" transform="translate(${DR_HX1160} ${DR_HY1160}) scale(1.25)">${drFlySvg1160(K)}</g></g>`;
  h+=`<polyline class="drTr" points=""/><g class="drFl"></g>`;
  return `<svg viewBox="0 0 ${DR_W1160} ${DR_H1160}" aria-hidden="true">${h}</svg>`;}
document.body.insertAdjacentHTML('beforeend','<div id="dr1160p" role="dialog" aria-label="잠자리 손끝 앉히기"><button type="button" class="x" aria-label="닫기">✕</button><b></b><small></small><div class="sv"></div><div class="pg"><i></i><s></s><s></s></div></div>');
function drPanS1160(){for(const s of DR1160.list)if(s.st==='look'||s.st==='ok')return s;return null;}
function drMsg1160(s){const ms=drMs1160(),sy=s.say&&ms<s.say.until?s.say.m:'',tn=drTurns1160(s);
  if(s.st==='ok')return [`🌀 ${s.K.nm}가 손끝에 앉았어요!`,s.K.fact];
  if(sy==='close')return ['앗, 너무 가까워요!','잠자리가 놀라서 날아올랐다 다시 앉았어요. 조금 떨어져서 돌려요'];
  if(sy==='fast')return ['앗, 너무 빨라요!','잠자리가 놀랐어요. 천천히 빙글빙글 돌려요'];
  if(sy==='rev')return ['한쪽으로만 계속 돌려요','반대로 돌리면 어지러움이 풀려요'];
  if(sy==='far')return ['잠자리 눈앞에서 돌려요','머리 둘레로 동그랗게 손가락을 돌려요'];
  if(s.tw)return ['✨ 점선을 따라 돌려 봐요','하얀 점선 동그라미를 따라 천천히 빙글빙글'];
  if(tn>=0.15)return [`🌀 빙글빙글 ${Math.min(DR_TURNS1160,Math.floor(tn*10)/10).toFixed(1)}/${DR_TURNS1160}바퀴`,tn>=2?'잠자리가 어질어질해요! 조금만 더':'잠자리가 손가락을 눈으로 따라 보고 있어요'];
  return ['🌀 잠자리 눈앞에서 빙글빙글','손가락을 대고 잠자리 머리 둘레를 천천히 3바퀴 돌려 봐요'];}
function drPanel1160(force){const el=$('#dr1160p');if(!el)return;try{const s=drPanS1160();
  if(!s||!started||paused()){if(el.classList.contains('on')){el.classList.remove('on');DR1160.pan=null;}return;}
  const [bt,st]=drMsg1160(s),key=s.id+'|'+s.st+'|'+bt+'|'+st+'|'+s.tw+'|'+innerWidth+'x'+innerHeight;
  if(force||el.dataset.k!==key||!el.classList.contains('on')){el.dataset.k=key;DR1160.n.pan++;
    const B=el.querySelector('b'),Sm=el.querySelector('small'),V=el.querySelector('.sv');
    if(V.dataset.id!==String(s.id)){V.dataset.id=String(s.id);V.innerHTML=drSvg1160(s);s._dk=null;}
    B.textContent=bt;Sm.textContent=st;el.dataset.st=s.st;
    const sv=V.querySelector('svg');if(sv){sv.classList.toggle('ok',!!s.found);sv.classList.toggle('tw',!!s.tw&&!s.found);}
    const fl=V.querySelector('.drFl');if(fl)fl.innerHTML=s.found?`<text x="${DR_HX1160}" y="22" text-anchor="middle" font-size="16" font-family="Jua,system-ui,sans-serif" fill="#fffbe8" stroke="#1a2a10" stroke-width="3.2" paint-order="stroke">${s.K.nm}</text>`:'';
    drDraw1160(s,el,true);
    const wasOn=el.classList.contains('on'),pk=s.id+'|'+innerWidth+'x'+innerHeight;el.classList.add('on');
    if(!wasOn||el.dataset.pk!==pk){el.dataset.pk=pk;drFit1160(el);}}
  DR1160.pan={id:s.id,st:s.st,turns:+drTurns1160(s).toFixed(2),b:bt,tw:s.tw,scare:s.scare,close:s.close,fast:s.fast,drag:s.drag};}catch(e){drErr1160(e);}}
/* 눈이 손가락을 따라 보고, 바퀴가 늘수록 눈이 빙글빙글(바뀔 때만 다시 그림) */
function drDraw1160(s,el,force){const V=el.querySelector('.sv');if(!V)return;const ms=drMs1160(),tn=drTurns1160(s),fl=ms-s.flyT<900;
  const k=tn.toFixed(2)+'|'+s.ang.toFixed(2)+'|'+s.found+'|'+fl+'|'+s.tw;if(!force&&s._dk===k)return;s._dk=k;
  const pg=el.querySelector('.pg i');if(pg)pg.style.width=(s.found?100:Math.min(100,tn/DR_TURNS1160*100)).toFixed(1)+'%';
  const ox=Math.cos(s.ang)*3.4,oy=Math.sin(s.ang)*3.4;for(const e of V.querySelectorAll('.drEy'))e.setAttribute('transform',s.found?'':`translate(${ox.toFixed(1)} ${oy.toFixed(1)})`);
  const hd=V.querySelector('.drHd');if(hd)hd.setAttribute('transform',s.found?'':`rotate(${(Math.cos(s.ang)*10).toFixed(1)})`);
  const sp=Math.min(1,s.found?1:tn/DR_TURNS1160);for(const p of V.querySelectorAll('.drSp'))p.setAttribute('opacity',(sp*0.95).toFixed(2));
  const sv=V.querySelector('svg');if(sv){sv.classList.toggle('dz',tn>=0.3||s.found);sv.classList.toggle('fly',fl&&!s.found);}}
/* 창 자리: v1.154·v1.158과 같은 격자 방식 */
function drPlacePan1160(el){try{const r0=el.getBoundingClientRect(),w=r0.width,h=r0.height,W=innerWidth,H=innerHeight,M=4,obs=saObs1154(el),cx0=W/2,cy0=H/2;let best=null,bs=1e18;
  const ov=(x,y)=>{let a=0,nm='';for(const o of obs){const ix=Math.min(x+w+M,o.r)-Math.max(x-M,o.l),iy=Math.min(y+h+M,o.b)-Math.max(y-M,o.t);if(ix>0&&iy>0){a+=ix*iy;nm=nm||o.n;}}return {a,nm};};
  const xs=[],ys=[];for(let x=M;x<=W-w-M+0.1;x+=6)xs.push(x);xs.push(Math.max(M,W-w-M),Math.max(M,(W-w)/2));for(let y=M;y<=H-h-M+0.1;y+=6)ys.push(y);ys.push(Math.max(M,H-h-M),Math.max(M,(H-h)/2));
  for(const x of xs)for(const y of ys){const o=ov(x,y),d=Math.hypot(x+w/2-cx0,y+h/2-cy0),sc=o.a*1000+d;if(sc<bs){bs=sc;best={x,y,a:o.a,nm:o.nm};}}
  if(best){el.style.left=Math.round(best.x+w/2)+'px';el.style.top=Math.round(best.y+h/2)+'px';}
  DR1160.pass=best&&!best.a?1:-1;DR1160.why=best&&best.a?best.nm:'';DR1160.n.place++;}catch(e){drErr1160(e);}}
function drFit1160(el){const sv=el.querySelector('.sv svg');const hs=innerWidth<=519?['',134,126,112,100]:[''];
  DR1160.fitLog=[];for(const h of hs){if(sv)sv.style.height=h===''?'':h+'px';el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';drPlacePan1160(el);DR1160.fitLog.push([h,DR1160.pass,DR1160.why]);if(DR1160.pass===1)break;}
  DR1160.fitH=sv?sv.style.height||'css':'';}
setInterval(drPanel1160,100);
function drTick1160(){try{const t=drMs1160(),s=drPanS1160(),el=$('#dr1160p.on');if(!s||!el||paused())return;DR1160.n.tick++;
  if(s.st==='look'&&!s.tw&&t-s.lastProg>DR1160.hintMs)drHint1160(s);
  drDraw1160(s,el,false);const B=el.querySelector('b'),[bt]=drMsg1160(s);if(B&&B.textContent!==bt)drPanel1160(false);}catch(e){drErr1160(e);}}
setInterval(drTick1160,60);
{const el=$('#dr1160p');
  const pt=(e)=>{const sv=el.querySelector('.sv svg');if(!sv)return null;const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*DR_W1160,y:(e.clientY-r.top)/r.height*DR_H1160,in:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};};
  el.addEventListener('pointerdown',e=>{try{e.stopPropagation();const s=drPanS1160();if(!s)return;
    if(e.target.closest('button.x')){e.preventDefault();drReset1160(s);return;}
    const p=pt(e);if(p&&p.in&&s.st==='look'){e.preventDefault();s.pid=e.pointerId;try{el.setPointerCapture(e.pointerId);}catch(x){}drDown1160(s,p.x,p.y,e.timeStamp);}}catch(x){drErr1160(x);}});
  el.addEventListener('pointermove',e=>{try{e.stopPropagation();const s=drPanS1160();if(!s||!s.drag||e.pointerId!==s.pid)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){drUp1160(s);return;}
    e.preventDefault();const list=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const ce of (list.length?list:[e])){const p=pt(ce);if(p)drMove1160(s,p.x,p.y,ce.timeStamp);if(!s.drag)break;}}catch(x){drErr1160(x);}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(k,e=>{e.stopPropagation();const s=drPanS1160();if(s&&e.pointerId===s.pid)drUp1160(s);});
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['touchstart','touchmove','touchend','mousedown','mouseup','wheel'])el.addEventListener(k,e=>e.stopPropagation());}
/* ---------- 풀 끝 잠자리 이름표 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="dr1160" role="group" aria-label="풀 끝 잠자리"><b></b><small></small></div>');
try{LB_OBS1144.push('#dr1160.on','#dr1160p.on');}catch(e){}
const _drV1160=new T.Vector3();
function drNear1160(o){o=o||{};let b=null,bd=1e9;for(const s of DR1160.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function drScr1160(s,h){_drV1160.set(s.P.x,s.P.y+(h||1),s.P.z).project(camera);if(_drV1160.z>1||_drV1160.z<-1)return null;
  const x=(_drV1160.x+1)/2*innerWidth,y=(1-_drV1160.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function drHide1160(el){el.classList.remove('on','tap');DR1160.lab=null;}
function drLabel1160(){const el=$('#dr1160');if(!el)return;try{if(!started||paused()||!drPlaceOk1160()||!DR1160.list.length||drPanS1160())return drHide1160(el);
  let best=null,bd=1e9;for(const s of DR1160.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?10:24))continue;let p=null;const H=s.H+0.25;for(const h of (s.done?[H,H*0.7,0.5]:d<DR_NEAR1160?[H,H*0.75,0.6,0.35]:[H+0.1,H*0.7]))if((p=drScr1160(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return drHide1160(el);const s=best.s,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent='🌀 잠자리 친구 ✓';Sm.textContent=s.K.nm+'가 손끝에 앉았었어요';}
  else if(best.d<DR_NEAR1160){st='tap';B.textContent='🌀 손가락 빙글빙글 돌려 보기';Sm.textContent='살금살금, 잠자리 눈앞에서!';}
  else{st='far';B.textContent='🌾 풀 끝에 잠자리가 앉아 있어요';Sm.textContent=`살금살금 가까이 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5)el.style.left=Math.round(cx)+'px';
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const pl=lbPlace1144(el,{});DR1160.pass=pl.pass||0;if(pl.moved)DR1160.n.place++;
  if(!pl.ok){DR1160.hudHide++;DR1160.hidWhy='ob:'+pl.why;return drHide1160(el);}
  DR1160.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');drErr1160(e);}}
setInterval(drLabel1160,150);
{const el=$('#dr1160');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();DR1160.n.tap++;const nr=drNear1160({undone:true});if(nr&&nr.d<DR_NEAR1160+0.5){drOpen1160(nr.s);drLabel1160();}}catch(x){drErr1160(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="dr1160s">
#dr1160{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(30,44,30,.92);color:#f6fbe8;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.3);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #f0a060;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#dr1160.on{display:block}#dr1160 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#dr1160 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#dr1160.tap{pointer-events:auto;cursor:pointer;border-color:#ffd060;background:rgba(34,52,34,.96);padding:7px 14px 8px;animation:dr1160p 1.4s ease-in-out infinite}#dr1160.tap b{font-size:17px}
#dr1160.ob{border-color:#9ee07a}
@keyframes dr1160p{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 0 rgba(255,208,96,.5)}50%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 7px rgba(255,208,96,0)}}
#dr1160p{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;background:rgba(28,42,30,.97);color:#f6fbe8;border:2px solid #f0a060;border-radius:18px;padding:8px 8px 8px;box-shadow:0 4px 14px rgba(0,0,0,.35);width:330px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none}
#dr1160p.on{display:flex}
#dr1160p b{font:16px/1.2 'Jua',system-ui,sans-serif;padding:0 36px;min-height:19px}#dr1160p small{font:11px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:2px 0 5px;padding:0 34px;min-height:29px}
#dr1160p .x{position:absolute;right:3px;top:3px;width:38px;height:38px;border:0;background:none;color:#e8f0d8;font:20px/1 system-ui,sans-serif;cursor:pointer;border-radius:12px}
#dr1160p .sv{width:100%;border-radius:12px;overflow:hidden;touch-action:none;cursor:crosshair;background:#a8d8f0}
#dr1160p .sv svg{display:block;width:100%;height:auto;touch-action:none}
#dr1160p .drTr{fill:none}
#dr1160p .drRing{opacity:0;transition:opacity .4s}#dr1160p svg.tw .drRing{opacity:1}
#dr1160p .drRing circle{animation:dr1160r 1.2s linear infinite}
#dr1160p .drAr{transform-box:view-box;transform-origin:${DR_HX1160}px ${DR_HY1160}px;animation:dr1160a 2.4s linear infinite}
#dr1160p .drFly{transition:transform .5s ease-out}
#dr1160p svg.fly .drFly{animation:dr1160f .9s ease-out}
#dr1160p svg.dz .drSp{animation:dr1160z 1.1s linear infinite}
#dr1160p svg.ok .drSp{animation-duration:.6s}
#dr1160p .drWg{transform-box:view-box;transform-origin:0 18px}
#dr1160p svg.fly .drWg{animation:dr1160w .08s linear infinite}
#dr1160p .drFg{transform:translateX(170px);transition:transform .7s ease-out}
#dr1160p svg.ok .drFg{transform:translateX(0)}
#dr1160p .drRd{transform-box:view-box;transform-origin:150px 170px;transition:transform .7s ease-out}
#dr1160p svg.ok .drRd{transform:rotate(-24deg)}
#dr1160p svg.ok .drFly{transform:translate(28px,-4px)}
@keyframes dr1160r{to{stroke-dashoffset:-26}}
@keyframes dr1160a{to{transform:rotate(360deg)}}
@keyframes dr1160z{to{transform:rotate(360deg)}}
@keyframes dr1160f{0%{transform:translate(0,0)}35%{transform:translate(-14px,-46px)}65%{transform:translate(12px,-30px)}100%{transform:translate(0,0)}}
@keyframes dr1160w{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.4)}}
#dr1160p .pg{position:relative;width:100%;height:6px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}#dr1160p .pg i{display:block;height:100%;width:0;background:#ffb070;border-radius:4px;transition:width .15s}
#dr1160p .pg s{position:absolute;top:0;width:2px;height:100%;background:rgba(0,0,0,.35)}#dr1160p .pg s:nth-of-type(1){left:33.3%}#dr1160p .pg s:nth-of-type(2){left:66.6%}
#dr1160p[data-st=ok]{border-color:#9ee07a}#dr1160p[data-st=ok] .pg i{background:#9ee07a}
@media (max-height:400px) and (min-width:520px){#dr1160p{width:296px;padding:5px 7px 6px}#dr1160p small{margin:1px 0 3px}#dr1160p .pg{margin-top:4px}}
@media (max-width:519px){#dr1160p{width:262px;padding:5px 6px 6px}#dr1160p b{font-size:15px;padding:0 38px 0 30px}#dr1160p small{font-size:10.5px;line-height:1.25;padding:0 32px;min-height:27px;margin:1px 0 4px}#dr1160p .sv{width:auto;align-self:center}#dr1160p .sv svg{width:auto;height:min(142px,max(100px,calc(100vh - 480px)))}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function drFriendTick1160(){try{if(typeof cmpPet198!=='function'||DR1160.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!drPlaceOk1160())return;const nr=drNear1160({undone:true});if(!nr||nr.d>24)return;
  const t=`${p.nm}: 저기 풀 끝에 잠자리가 앉아 있어! 눈앞에서 손가락을 빙글빙글 돌려 볼까? 🌀`;
  if(cmpSay198(t,5)){DR1160.saidD=dstr();DR1160.n.say++;DR1160.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){drErr1160(e);}}
setInterval(drFriendTick1160,900);
A13('dr5',3,'잠자리 친구','잠자리 눈앞에서 손가락을 빙글빙글 돌려 손끝에 앉히기 5가지(고추잠자리·밀잠자리·된장잠자리·실잠자리·왕잠자리)',()=>drKinds1160(),DRK1160.length,{c:120,s:3},'잠자리 친구');
/* 길잡이 */
function drAim1160(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:drNear1160({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.85,Math.min(0.25,Math.atan2(P.y+nr.s.H-camera.position.y,Math.max(0.5,nr.d))));return nr;}
{const _go1160=goGo1300;goGo1300=function(go){if(go==='dr1160'){$('#quest').classList.remove('on');G1300.go++;DR1160.n.go++;
  try{const nr=drAim1160();toast(nr?`🌀 저 앞 풀 끝에 잠자리가 앉아 있어요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요`:'🌀 낮에 숲·물가 풀밭에서 풀 끝에 앉은 잠자리를 찾아봐요',2.8);}catch(e){drErr1160(e);}return;}
  return _go1160.apply(this,arguments);};}
{const _g1160=goals1300;goals1300=function(){const G=_g1160.apply(this,arguments);try{
  if(drPlaceOk1160()&&!drBonusToday1160()&&!G.some(g=>g.k==='dr1160')){const nr=drNear1160({undone:true});if(nr&&nr.d<45){const n=drToday1160();
    const it={k:'dr1160',t:`🌀 잠자리 손끝 앉히기 ${n}/${DR_GOAL1160}`,sub:`눈앞에서 빙글빙글 · 잠자리 ${drKinds1160()}/${DRK1160.length}`,r:Math.min(0.99,n/DR_GOAL1160),rw:`🪙${DR_RW1160} ✨1`,btn:'풀 끝 잠자리 찾기',go:'dr1160'};
    let i=-1;for(const k of ['slbook1159','sl1158','jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){drErr1160(e);}return G;};}
/* 점검용: 잠자리 머리 둘레 동그라미의 화면 좌표(반지름 r, a0부터 turns바퀴, 바퀴당 n점) */
function drScrRing1160(r,turns,n,a0,dir){const el=$('#dr1160p.on');if(!el)return null;const sv=el.querySelector('.sv svg');if(!sv)return null;const b=sv.getBoundingClientRect(),out=[],N=Math.ceil((turns||1)*(n||36));
  for(let i=0;i<=N;i++){const a=(a0||0)+(dir||1)*i/(n||36)*Math.PI*2,x=DR_HX1160+Math.cos(a)*(r||DR_GR1160),y=DR_HY1160+Math.sin(a)*(r||DR_GR1160);out.push([b.left+x/DR_W1160*b.width,b.top+y/DR_H1160*b.height]);}return out;}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{DR1160:{get:()=>DR1160,configurable:true},DRK1160:{value:DRK1160,configurable:true},drSpawn1160:{value:drSpawn1160,configurable:true},drClear1160:{value:drClear1160,configurable:true},
  drFrame1160:{value:drFrame1160,configurable:true},drN1160:{value:drN1160,configurable:true},drKinds1160:{value:drKinds1160,configurable:true},drToday1160:{value:drToday1160,configurable:true},drNear1160:{value:drNear1160,configurable:true},
  drAim1160:{value:drAim1160,configurable:true},drLabel1160:{value:drLabel1160,configurable:true},drPanel1160:{value:drPanel1160,configurable:true},drOpen1160:{value:drOpen1160,configurable:true},drDown1160:{value:drDown1160,configurable:true},drMove1160:{value:drMove1160,configurable:true},
  drUp1160:{value:drUp1160,configurable:true},drHint1160:{value:drHint1160,configurable:true},drFind1160:{value:drFind1160,configurable:true},drDone1160:{value:drDone1160,configurable:true},drTick1160:{value:drTick1160,configurable:true},drFlySvg1160:{value:drFlySvg1160,configurable:true},
  drTurns1160:{value:drTurns1160,configurable:true},drScrRing1160:{value:drScrRing1160,configurable:true},drPlacePan1160:{value:()=>drPlacePan1160(document.querySelector('#dr1160p')),configurable:true},
  goals1160:{value:()=>goals1300(),configurable:true},goGo1160:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
