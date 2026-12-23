/* ================= v1.170 통나무 톡톡 두드려 보기 (C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 8~15m 풀밭에 쓰러진 통나무가 있어요. 통나무에는 작은 구멍이 여러 개 있고 버섯이 돋아 있어요.
   - 가까이 가면 이름표가 '👆 통나무 톡톡 두드려 보기' 버튼이 돼요. 누르면 옆에서 본 통나무 그림이 나와요(구멍 6개).
     새 놀이 = 두 번 톡톡(더블탭): 구멍을 손가락으로 빠르게 두 번 톡톡 두드리면, 그 구멍에 숨은 곤충이 쏙 나와요.
     한 번만 톡 하면 '한 번 더 빨리!' 안내, 빈 구멍이면 '텅~'. 빈 구멍을 3번 두드리면 곤충이 숨은 구멍에서 나무 가루가 솔솔 떨어져요(힌트).
     하늘소·사슴벌레는 수줍어서 처음엔 더듬이(턱)만 쏙 → 한 번 더 톡톡 하면 나와요. 방아벌레는 '딱!' 하고 튀어나와요.
     숨은 곤충 3마리가 다 나오면 성공. 7초 동안 아무것도 안 하면 다음 구멍이 반짝이고, '👆 톡톡' 단추가 나와요(누르면 반짝이는 구멍을 두 번 톡톡).
   - 곤충 5가지: 집게벌레·털두꺼비하늘소·홍날개·방아벌레, 가끔 넓적사슴벌레. 통나무마다 3가지(주인공 1 + 함께 2).
   - 처음 만난 곤충이 있으면 🪙15, 오늘 통나무 2개 두드리면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🪵 통나무 톡톡 두드려 보기 n/2'·'두드려 볼 통나무 찾기', 업적 '통나무 두드리기 박사'(5가지).
   - 저장: 형식 v13 그대로. save.trk.kn1170 {k:{종류:처음 만난 날},c:{종류:만난 수},N(두드린 통나무),d,n,b,t(두 번 톡톡 수),e(빈 구멍 수),o(한 번만 톡 수)}는 성공했을 때만 써요.
*/
const KN1170={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,pan:null,hudHide:0,hidWhy:'',why:'',fr:0,pass:0,hintMs:7000,dblMs:450,holeR:26,fitH:'',fitLog:[],
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,open:0,down:0,tap:0,dbl:0,one:0,miss:0,empty:0,dust:0,peek:0,out:0,jump:0,btn:0,hint:0,lbl:0,pan:0,tick:0,found:0,place:0}};
const KN_GOAL1170=2,KN_RW1170=30,KN_NEW1170=15,KN_NEAR1170=4.4,KN_OKMS1170=3800,KN_W1170=300,KN_H1170=170,KN_BX1170=236;
/* 곤충(위에서 본 그림: 몸 가운데 0,0, 머리 = +x, 길이 약 30칸). L = 그림 속 몸길이(칸), need = 나오려면 필요한 '두 번 톡톡' 수 */
const KNK1170=[
  {id:'earwig',nm:'집게벌레',i:'가',w:3,need:1,L:23,len:'몸 약 2cm',hint:'꽁무니에 집게가 달린 갈색 친구',fact:'집게벌레는 꽁무니에 집게가 있어요. 엄마 집게벌레는 알을 하나하나 핥아 깨끗하게 지키며 아기가 깰 때까지 곁을 떠나지 않아요.'},
  {id:'longhorn',nm:'털두꺼비하늘소',i:'가',w:2,need:2,L:24,shy:1,len:'몸 약 2.3cm',hint:'더듬이가 긴, 울퉁불퉁 회색 친구',fact:'털두꺼비하늘소는 등에 털 뭉치 혹이 있어서 두꺼비처럼 울퉁불퉁해요. 애벌레는 썩은 나무 속에서 나무를 갉아 먹으며 자라요.'},
  {id:'cardinal',nm:'홍날개',i:'가',w:3,need:1,L:19,len:'몸 약 1.5cm',hint:'불꽃처럼 새빨간 납작한 친구',fact:'홍날개는 날개가 불꽃처럼 빨개요. 애벌레는 납작한 몸으로 나무껍질 밑에 숨어 살아요.'},
  {id:'click',nm:'방아벌레',i:'가',w:2,need:1,L:21,jump:1,len:'몸 약 1.6cm',hint:'뒤집히면 딱! 하고 튀어 오르는 친구',fact:'방아벌레는 뒤집히면 가슴을 접었다 펴서 딱! 소리와 함께 튀어 올라 몸을 바로 세워요.'},
  {id:'stag',nm:'넓적사슴벌레',i:'가',w:0,rare:1,need:2,L:34,shy:1,len:'몸 약 5cm',hint:'가끔 나오는, 큰 턱이 멋진 까만 친구',fact:'넓적사슴벌레 수컷은 큰 턱으로 다른 수컷과 힘겨루기를 해요. 애벌레는 썩은 통나무 속에서 나무를 먹고 1~2년 동안 자라요.'}];
const KNI1170={};for(const k of KNK1170)KNI1170[k.id]=k;
function knErr1170(e){if(!KN1170.err){KN1170.err=String(e&&e.stack||e);console.warn('kn1170',e);}}
function knRec1170(){try{const s=save.trk&&save.trk.kn1170;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function knKinds1170(){const r=knRec1170();if(!r||!r.k||typeof r.k!=='object')return 0;return KNK1170.filter(k=>r.k[k.id]).length;}
function knN1170(){const r=knRec1170();return (r&&+r.N)||0;}
function knToday1170(){const r=knRec1170();return r&&r.d===dstr()?(+r.n||0):0;}
function knBonusToday1170(){const r=knRec1170();return !!(r&&r.b===dstr());}
function knKnown1170(id){const r=knRec1170();return !!(r&&r.k&&r.k[id]);}
function knPlaceOk1170(){try{return csPlaceOk1126();}catch(e){return false;}}
function knMs1170(){return performance.now();}
function knPickKind1170(o){if(o&&o.kind&&KNI1170[o.kind])return KNI1170[o.kind];
  const rareP=knKnown1170('stag')?0.07:knN1170()>=4?0.2:0.1;if(Math.random()<rareP)return KNI1170.stag;
  const pool=KNK1170.filter(k=>k.w);let tot=0;for(const k of pool)tot+=k.w;let r=Math.random()*tot;for(const k of pool){r-=k.w;if(r<=0)return k;}return pool[0];}
/* v1.164 물웅덩이 자리 검사(다른 관찰 놀이 모두 피함, v1.168 나무도 피함)를 그대로 써요 */
function knGroundOk1170(x,z,R){try{return rsGroundOk1164(x,z,R);}catch(e){return true;}}
{const _wg1170=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1170.apply(this,arguments))return false;try{for(const s of KN1170.list)if(Math.hypot(s.P.x-x,s.P.z-z)<(R||1)+s.R+2)return false;}catch(e){}return true;};}
function knRnd1170(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
/* 통나무 구멍 6개(그림 좌표). 위 줄 구멍에서 나온 곤충은 통나무 위로(ox,oy), 아래 줄은 앞 땅으로 나와요 */
const KN_HOLE1170=[{x:32,y:76,ox:30,oy:42,a:-20},{x:70,y:110,ox:64,oy:150,a:10},{x:106,y:72,ox:110,oy:40,a:-8},{x:144,y:106,ox:140,oy:151,a:-6},{x:178,y:74,ox:182,oy:42,a:14},{x:208,y:108,ox:206,oy:150,a:6}];
/* ---------- 쓰러진 통나무(3D) ---------- */
function knSpawn1170(o){o=o||{};try{if(!knPlaceOk1170()&&!o.force)return null;if(KN1170.list.length>=(o.cap||1)&&!o.force)return null;
  const PR=0.95;let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist:R(8,15),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(knGroundOk1170(x,z,PR+0.3)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){KN1170.n.fail++;return null;}
  let wy=heightAt(P.x,P.z);for(let i=0;i<8;i++){const a=i*Math.PI/4;wy=Math.min(wy,heightAt(P.x+Math.cos(a)*PR,P.z+Math.sin(a)*PR));}P.y=wy;
  const K=knPickKind1170(o),rnd=knRnd1170(KN1170.id*7919+Math.floor(Math.random()*1e6));
  const others=KNK1170.filter(k=>k.w&&k.id!==K.id);for(let i=others.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  const kinds=[others[0],others[1],K],hs=KN_HOLE1170.map((q,i)=>i);for(let i=hs.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[hs[i],hs[j]]=[hs[j],hs[i]];}
  const B=kinds.map((k,i)=>{const q=KN_HOLE1170[hs[i]];return {K:k,i,h:hs[i],st:'in',n:0,t0:0,x:q.x,y:q.y,a:q.a,ox:q.ox,oy:q.oy,ra:q.a+(rnd()-0.5)*30,ph:rnd()*6.28,jp:0};});
  /* 나무 가루 더미: 곤충 구멍 3곳 + 빈 구멍 1곳(헷갈리게) */
  const pile={};for(const b of B)pile[b.h]=1;pile[hs[3]]=1;
  const s={id:++KN1170.id,P,R:PR,K,H:0.6,grp:null,done:false,born:now,st:'idle',untilMs:0,t0:0,p:0,seed:Math.floor(rnd()*1e9),ry:R(0,Math.PI),
    B,pile,chk:{},tp:null,kn:0,emp:0,empRun:0,one:0,dust:-1,pops:[],lastProg:0,lt:0,tw:false,say:null,found:false,foundT:0,doneT:0,dmin:1e9,used:{tap:0,btn:0}};
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);grp.rotation.y=s.ry;s.grp=grp;
  const ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),cyl=wsMat1142('kn1170cyl',()=>new T.CylinderGeometry(1,1,1,12));
  const own=[];
  {const root=new T.Group(),wd=[];
    const lg=new T.Mesh(cyl);lg.scale.set(0.26,1.7,0.26);lg.rotation.z=Math.PI/2;lg.position.set(0,0.24,0);root.add(lg);wd.push(lg);
    const br=new T.Mesh(cyl);br.scale.set(0.07,0.42,0.07);br.rotation.set(0.5,0,0.9);br.position.set(0.35,0.42,0.12);root.add(br);wd.push(br);
    const g=wsMerge1142(wd,root);own.push(g);grp.add(new T.Mesh(g,wsLam1142(0x5e4228)));}
  {const root=new T.Group(),ec=[];for(const sx of [-1,1]){const e=new T.Mesh(cyl);e.scale.set(0.235,0.02,0.235);e.rotation.z=Math.PI/2;e.position.set(sx*0.855,0.24,0);root.add(e);ec.push(e);}
    const g=wsMerge1142(ec,root);own.push(g);grp.add(new T.Mesh(g,wsLam1142(0xb08a5a)));}
  {const root=new T.Group(),ho=[];for(const [x,y,z] of [[-0.5,0.38,0.2],[-0.1,0.3,0.25],[0.3,0.4,0.19],[0.6,0.28,0.25],[-0.3,0.47,-0.05],[0.15,0.49,0.02]]){const h=new T.Mesh(ball);h.scale.set(0.05,0.04,0.025);h.position.set(x,y,z);root.add(h);ho.push(h);}
    const g=wsMerge1142(ho,root);own.push(g);grp.add(new T.Mesh(g,wsLam1142(0x1e140c)));}
  {const root=new T.Group(),st=[],cp=[];for(const [x,z,q] of [[-0.62,0.3,1],[-0.48,0.36,0.8],[0.7,-0.3,1.1]]){const a=new T.Mesh(cyl);a.scale.set(0.025*q,0.1*q,0.025*q);a.position.set(x,0.05*q,z);root.add(a);st.push(a);const c=new T.Mesh(ball);c.scale.set(0.07*q,0.04*q,0.07*q);c.position.set(x,0.1*q,z);root.add(c);cp.push(c);}
    const g1=wsMerge1142(st,root),g2=wsMerge1142(cp,root);own.push(g1,g2);grp.add(new T.Mesh(g1,wsLam1142(0xf0e6d0)));grp.add(new T.Mesh(g2,wsLam1142(0xc0502a)));}
  grp.userData.own=own;scene.add(grp);KN1170.list.push(s);KN1170.n.spawn++;return s;}catch(e){knErr1170(e);return null;}}
function knDrop1170(s){try{scene.remove(s.grp);for(const g of (s.grp.userData.own||[]))g.dispose();}catch(e){}const i=KN1170.list.indexOf(s);if(i>=0)KN1170.list.splice(i,1);knPanel1170(true);}
function knClear1170(){for(const s of KN1170.list.slice())knDrop1170(s);KN1170.next=0;}
function knRecFix1170(){const td=dstr(),o=knRec1170()||{k:{},c:{},N:0,n:0,t:0,e:0,o:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.kn1170=o;return o;}
function knOpen1170(s){try{if(!s||s.done||paused())return false;if(s.st==='look')return false;s.st='look';const t=knMs1170();s.t0=t;s.lastProg=t;s.lt=t;s.say=null;s.tp=null;
  KN1170.n.open++;KN1170.last='open';knPanel1170(true);return true;}catch(e){knErr1170(e);return false;}}
function knReset1170(s){s.tp=null;s.st=s.done?'done':'idle';knPanel1170(true);}
function knOut1170(s){return s.B.filter(b=>b.st==='out').length;}
function knBtnOn1170(s){return !!(s&&s.tw&&!s.found);}
/* 다음에 찾을 곤충(더듬이가 보이는 친구 먼저) */
function knNextB1170(s){return s.B.find(b=>b.st==='peek')||s.B.find(b=>b.st==='in')||null;}
function knSay1170(s,m,ms,o){s.say=Object.assign({m,until:knMs1170()+(ms||1800)},o||{});}
function knPop1170(s,h,txt){const q=KN_HOLE1170[h];if(!q)return;s.pops.push({x:q.x,y:q.y,t:knMs1170(),txt});if(s.pops.length>6)s.pops.shift();}
/* 구멍 찾기: 그림 좌표 → 가장 가까운 구멍(반지름 holeR 안) */
function knHoleAt1170(x,y){let bi=-1,bd=1e9;for(let i=0;i<KN_HOLE1170.length;i++){const q=KN_HOLE1170[i],d=Math.hypot((x-q.x)*0.9,y-q.y);if(d<bd){bd=d;bi=i;}}return bd<=KN1170.holeR?bi:-1;}
/* 두 번 톡톡: 구멍 h를 두드렸어요 */
function knKnock1170(s,h,src){try{if(!s||s.st!=='look'||s.found||h<0)return null;KN1170.n.dbl++;s.kn++;s.lastProg=knMs1170();s.tp=null;knPop1170(s,h,'톡톡');
  const b=s.B.find(q=>q.h===h&&q.st!=='out');
  if(!b){s.emp++;s.empRun++;s.chk[h]=1;KN1170.n.empty++;try{sfx('tap');}catch(e){}
    if(s.empRun>=3&&s.dust<0){const nb=knNextB1170(s);if(nb){s.dust=nb.h;KN1170.n.dust++;knSay1170(s,'dust',2600);return 'dust';}}
    knSay1170(s,'empty',1700);return 'empty';}
  s.empRun=0;b.n++;
  if(b.n<b.K.need){b.st='peek';b.t0=knMs1170();KN1170.n.peek++;knSay1170(s,'peek',2000,{b:b.K});try{sfx('tap');}catch(e){}return 'peek';}
  b.st='out';b.t0=knMs1170();b.jp=b.K.jump?1:0;if(b.jp){KN1170.n.jump++;knPop1170(s,h,'딱!');}KN1170.n.out++;if(s.dust===h)s.dust=-1;
  knSay1170(s,'out',1900,{b:b.K});try{sfx('ok');}catch(e){}knPanel1170(true);return 'out';}catch(e){knErr1170(e);return null;}}
/* 손가락 누르기: (x,y) = 그림 좌표, t = 이벤트 시각(performance.now 기준) */
function knDown1170(s,x,y,t){try{if(!s||s.st!=='look'||s.found)return null;KN1170.n.down++;const ms=t!=null?t:knMs1170();
  if(knBtnOn1170(s)&&x>=KN_BX1170&&y>=92&&y<=148){const nb=knNextB1170(s);if(!nb)return null;KN1170.n.btn++;s.used.btn++;const r=knKnock1170(s,nb.h,'btn');knPanel1170(false);return 'btn:'+r;}
  const h=knHoleAt1170(x,y);
  if(h<0){s.tp=null;KN1170.n.miss++;if(x<KN_BX1170)knSay1170(s,'miss',1500);return 'miss';}
  KN1170.n.tap++;s.used.tap++;
  if(s.tp&&s.tp.h===h&&ms-s.tp.t<=KN1170.dblMs&&ms>=s.tp.t)return knKnock1170(s,h,'tap');
  s.tp={h,t:ms};knPop1170(s,h,'톡');try{sfx('tap');}catch(e){}return 'one';}catch(e){knErr1170(e);return null;}}
/* 한 번만 톡(두 번째가 안 옴) */
function knOne1170(s){s.tp=null;s.one++;KN1170.n.one++;s.lastProg=knMs1170();if(s.one>=1)knSay1170(s,'one',1900);}
function knHint1170(s){if(!s||s.found)return false;s.tw=true;KN1170.n.hint++;knPanel1170(true);return true;}
function knFound1170(s){if(!s||s.found)return false;s.found=true;s.p=1;s.tp=null;s.st='ok';const ms=knMs1170();s.foundT=ms;s.untilMs=ms+KN_OKMS1170;s.say=null;s.tw=false;KN1170.n.found++;
  try{sfx(s.K.rare?'rare':'ok');}catch(e){}knDone1170(s);knPanel1170(true);return true;}
function knDone1170(s){if(s.done)return;s.done=true;s.doneT=now;KN1170.n.done++;const o=knRecFix1170(),td=dstr();const nw=[];
  for(const b of s.B){const id=b.K.id;if(!o.k[id]){o.k[id]=td;nw.push(b.K);KN1170.n.newk++;}o.c[id]=(+o.c[id]||0)+1;}
  o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;o.t=(+o.t||0)+s.kn;o.e=(+o.e||0)+s.emp;o.o=(+o.o||0)+s.one;const kinds=knKinds1170();let c=nw.length?KN_NEW1170:0,sd=0;
  let msg=nw.length?`🪵 처음 만난 곤충: ${nw.map(k=>k.nm).join('·')}! 🪙${KN_NEW1170} · 만난 곤충 ${kinds}/${KNK1170.length}`:`🪵 통나무를 두드려 봤어요 · 오늘 ${Math.min(o.n,KN_GOAL1170)}/${KN_GOAL1170}`;
  if(o.n>=KN_GOAL1170&&o.b!==td){o.b=td;KN1170.n.bonus++;c+=KN_RW1170;sd=1;msg=`🪵 오늘 통나무 ${KN_GOAL1170}개를 두드려 봤어요! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  toast(msg,nw.length||sd?3:2);KN1170.last=msg;KN1170.next=Math.max(KN1170.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('kn1170','🪵 쓰러진 통나무는 곤충들의 아파트예요. 다 본 뒤에는 통나무를 굴리거나 껍질을 벗기지 말고 그대로 두면 곤충들이 계속 살 수 있어요!');}catch(e){}},3600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function knFrame1170(dt){try{KN1170.fr++;if(!started)return;const ok=knPlaceOk1170();
  if(KN1170.reg!==(REG&&REG.id)){KN1170.reg=REG&&REG.id;KN1170.next=now+R(50,90);}
  if(ok&&!isNight&&!KN1170.noAuto&&now>KN1170.next&&!KN1170.list.length){const s=knSpawn1170();KN1170.next=now+(s?R(90,150):10);}
  const P0=paused();
  for(const s of KN1170.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){knDrop1170(s);continue;}
    s.grp.visible=ok;if(!ok){if(s.st==='look')knReset1170(s);if(s.st==='ok')s.st='done';continue;}
    if(s.st==='look'&&(P0||d>KN_NEAR1170+3))knReset1170(s);
    if(s.st==='ok'&&(knMs1170()>s.untilMs||P0||d>KN_NEAR1170+6)){s.st='done';knPanel1170(true);}}}catch(e){knErr1170(e);}}
{const _uf1170=updFx;updFx=function(dt,t){const o=_uf1170.apply(this,arguments);knFrame1170(dt);return o;};}
{const _br1170=buildRegion;buildRegion=function(){knClear1170();KN1170.reg=null;return _br1170.apply(this,arguments);};}
/* ---------- 곤충 그림(위에서 본 모습, 몸 가운데 = 0,0, 머리 = +x, 길이 약 30). o.dark = 그림자 ---------- */
function knBugSvg1170(K,o){o=o||{};const dark=!!o.dark,c=v=>dark?'#3c4244':v,ln=dark?'#2a2e30':'#1a1410';let s='';
  const legs=(xs,len,w)=>{let g=`<g class="knLg" stroke="${ln}" stroke-width="${w||1.3}" stroke-linecap="round" fill="none">`;for(const [x,dx] of xs)g+=`<path d="M${x} -3 l${dx} -${len} M${x} 3 l${dx} ${len}"/>`;return g+'</g>';};
  if(K.id==='earwig'){s+=legs([[7,2],[3,0],[-1,-2]],7,1.2);
    s+=`<path d="M-14 -1.6 Q-20 -5.5 -23 -1.2 M-14 1.6 Q-20 5.5 -23 1.2" stroke="${c('#5a3418')}" stroke-width="1.8" stroke-linecap="round" fill="none"/>`;
    s+=`<path d="M8 -3.4 L-10 -4 Q-14.5 -3.4 -14.5 0 Q-14.5 3.4 -10 4 L8 3.4 Z" fill="${c('#7a4a2a')}" stroke="${ln}" stroke-width=".8"/>`;
    if(!dark){for(let i=0;i<5;i++){const x=-1-i*2.6;s+=`<path d="M${x} -3.8 L${x} 3.8" stroke="#5a3418" stroke-width=".55"/>`;}s+=`<rect x="1" y="-4" width="7.5" height="8" rx="2" fill="#a86e3e" stroke="#5a3418" stroke-width=".6"/><ellipse cx="-4" cy="-2" rx="5" ry="1" fill="#fff" opacity=".22"/>`;}
    s+=`<ellipse cx="11" cy="0" rx="3.2" ry="3" fill="${c('#4a2a16')}" stroke="${ln}" stroke-width=".6"/><path d="M13.5 -1.2 q4 -3 8 -4 M13.5 1.2 q4 3 8 4" stroke="${ln}" stroke-width=".8" fill="none"/>`;return s;}
  if(K.id==='longhorn'){s+=legs([[5,3],[0,0],[-5,-3]],8,1.3);
    s+=`<path d="M13 -1.5 q7 -5 10 -12 q2 -5 -1 -11 M13 1.5 q7 5 10 12 q2 5 -1 11" stroke="${c('#5a4c3c')}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    if(!dark)s+=`<path d="M17 -4.8 l1.4 -.6 M20.5 -9 l1.4 -.3 M17 4.8 l1.4 .6 M20.5 9 l1.4 .3" stroke="#e8e0d0" stroke-width="1.2"/>`;
    s+=`<ellipse cx="-4" cy="0" rx="10.5" ry="6.6" fill="${c('#8a7a66')}" stroke="${ln}" stroke-width=".9"/>`;
    if(!dark){for(const [x,y,r] of [[0,-3,1.9],[0,3,1.9],[-7,-3.4,1.4],[-7,3.4,1.4]])s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#2a2018"/>`;s+=`<path d="M6 0 L-14 0" stroke="#5a4c3c" stroke-width=".6"/><ellipse cx="-5" cy="-3.6" rx="4" ry="1" fill="#fff" opacity=".2"/>`;}
    s+=`<ellipse cx="8" cy="0" rx="3.2" ry="4" fill="${c('#7a6a56')}" stroke="${ln}" stroke-width=".7"/><ellipse cx="12" cy="0" rx="2.4" ry="2.4" fill="${c('#6a5a48')}" stroke="${ln}" stroke-width=".6"/>`;return s;}
  if(K.id==='cardinal'){s+=legs([[5,2],[1,0],[-3,-2]],7,1.1);
    s+=`<path d="M6 -5.4 L-12 -6.4 Q-15 -6 -15 0 Q-15 6 -12 6.4 L6 5.4 Z" fill="${c('#d23a2a')}" stroke="${ln}" stroke-width=".8"/>`;
    if(!dark)s+=`<path d="M6 0 L-15 0" stroke="#8a1a12" stroke-width=".7"/><path d="M3 -3.6 L-12 -3.8 M3 3.6 L-12 3.8" stroke="#e8604a" stroke-width=".6" opacity=".8"/><ellipse cx="-4" cy="-4" rx="4.5" ry="1" fill="#fff" opacity=".25"/>`;
    s+=`<path d="M6 -3.4 L10 -2.6 L10 2.6 L6 3.4 Z" fill="${c('#c23224')}" stroke="${ln}" stroke-width=".6"/><ellipse cx="12" cy="0" rx="2.6" ry="2.4" fill="${c('#1a1410')}"/>`;
    s+=`<path d="M14 -1 l2 -1 l-.6 -1.4 l2 -.8 l-.6 -1.4 l2 -.8 M14 1 l2 1 l-.6 1.4 l2 .8 l-.6 1.4 l2 .8" stroke="${ln}" stroke-width=".8" fill="none"/>`;return s;}
  if(K.id==='click'){s+=legs([[6,2],[1,0],[-4,-2]],6,1.1);
    s+=`<ellipse cx="-4" cy="0" rx="11" ry="4.6" fill="${c('#4a3a2e')}" stroke="${ln}" stroke-width=".8"/>`;
    if(!dark)s+=`<path d="M6 0 L-15 0" stroke="#2a2018" stroke-width=".6"/><path d="M4 -2.4 L-12 -2.6 M4 2.4 L-12 2.6" stroke="#6a5644" stroke-width=".5"/><ellipse cx="-4" cy="-2.4" rx="5" ry=".9" fill="#fff" opacity=".22"/>`;
    s+=`<path d="M5 -5.6 L11 -3.6 Q13 0 11 3.6 L5 5.6 L6.2 0 Z" fill="${c('#3e3026')}" stroke="${ln}" stroke-width=".7"/><ellipse cx="13.6" cy="0" rx="2" ry="2" fill="${c('#2e241c')}"/>`;
    s+=`<path d="M15 -1 q3 -2 6 -3 M15 1 q3 2 6 3" stroke="${ln}" stroke-width=".8" fill="none"/>`;return s;}
  /* 넓적사슴벌레 */
  s+=legs([[3,3],[-2,0],[-7,-3]],8,1.4);
  s+=`<ellipse cx="-5" cy="0" rx="10" ry="7.4" fill="${c('#1e1a18')}" stroke="${ln}" stroke-width=".8"/>`;
  if(!dark)s+=`<path d="M5 0 L-15 0" stroke="#3a3430" stroke-width=".7"/><ellipse cx="-6" cy="-4" rx="5" ry="1.4" fill="#fff" opacity=".2"/>`;
  s+=`<rect x="4" y="-6" width="6" height="12" rx="2.4" fill="${c('#26201c')}" stroke="${ln}" stroke-width=".7"/><rect x="10" y="-4.6" width="4.6" height="9.2" rx="2" fill="${c('#2c2520')}" stroke="${ln}" stroke-width=".6"/>`;
  s+=`<path d="M14 -3.4 Q22 -7 24.5 -1.2 M14 3.4 Q22 7 24.5 1.2 M19 -4.6 l1 1.8 M19 4.6 l1 -1.8" stroke="${c('#2c2520')}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`;
  if(!dark)s+=`<ellipse cx="7" cy="-3" rx="2" ry=".8" fill="#fff" opacity=".22"/>`;return s;}
/* 수줍은 친구가 구멍에서 살짝 내민 모습(구멍 가운데 기준) */
function knPeekSvg1170(K){if(K.id==='stag')return `<path d="M-4 -2 Q-8 -12 -2 -15 M4 -2 Q8 -12 2 -15" stroke="#2c2520" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
  return `<path d="M-2.5 -2 q-6 -12 -14 -16 M2.5 -2 q6 -12 14 -16" stroke="#5a4c3c" stroke-width="1.2" stroke-linecap="round" fill="none"/><path d="M-7 -9.6 l1.2 -.8 M7 -9.6 l-1.2 -.8" stroke="#e8e0d0" stroke-width="1.2"/>`;}
function knLogSvg1170(seed){const r=knRnd1170(seed);let h='';
  h+=`<path d="M-10 46 L222 46 Q236 90 222 134 L-10 134 Z" fill="#6a4a2c" stroke="#3a2614" stroke-width="1.5"/>`;
  for(let i=0;i<7;i++){const y=54+i*11+(r()-0.5)*4;h+=`<path d="M-10 ${y.toFixed(1)} Q60 ${(y+(r()-0.5)*6).toFixed(1)} 120 ${y.toFixed(1)} T222 ${(y+(r()-0.5)*4).toFixed(1)}" stroke="#4e3420" stroke-width="${(1+r()*1.2).toFixed(1)}" fill="none" opacity=".75"/>`;}
  h+=`<path d="M-10 50 L220 50" stroke="#8a6a46" stroke-width="2.4" opacity=".6"/>`;
  h+=`<ellipse cx="222" cy="90" rx="13" ry="44" fill="#b89262" stroke="#3a2614" stroke-width="1.5"/>`;
  for(const q of [34,25,16,8])h+=`<ellipse cx="222" cy="90" rx="${(q*0.29).toFixed(1)}" ry="${q}" fill="none" stroke="#8a6a42" stroke-width=".9"/>`;
  for(const [x,y,c] of [[56,50,'#e8dcc4'],[66,52,'#e8dcc4'],[152,134,'#c86030'],[160,135,'#c86030']]){const up=y<90;h+=`<path d="M${x} ${y} l0 ${up?-5:5}" stroke="#f0e6d0" stroke-width="2"/><ellipse cx="${x}" cy="${up?y-6:y+6}" rx="6" ry="3.2" fill="${c}" stroke="#5a3a24" stroke-width=".7"/>`;}
  for(let i=0;i<5;i++){const x=18+i*44+r()*14,y=60+r()*60;h+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(4+r()*4).toFixed(1)}" ry="2.2" fill="#5a8a3a" opacity=".7"/>`;}
  return h;}
function knSvg1170(s){const id=s.id;let h=`<defs><linearGradient id="knSk1170_${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e4a36"/><stop offset="1" stop-color="#22362a"/></linearGradient></defs>`;
  h+=`<rect width="${KN_W1170}" height="${KN_H1170}" fill="url(#knSk1170_${id})"/>`;
  for(let i=0;i<9;i++){const x=(i*41+id*13)%300,y=(i*23+id*5)%40;h+=`<circle cx="${x}" cy="${y}" r="${10+i%4*5}" fill="#355a3e" opacity=".55"/>`;}
  h+=`<path d="M0 134 Q80 128 150 132 T300 130 L300 170 L0 170 Z" fill="#4a3a26"/><path d="M0 140 Q90 136 170 141 T300 139" stroke="#5a7a34" stroke-width="3" fill="none" opacity=".7"/>`;
  h+=`<g class="knLog">${knLogSvg1170(s.seed)}</g>`;
  /* 구멍 6개(+ 나무 가루 더미) */
  h+=`<g class="knHs">`;for(let i=0;i<KN_HOLE1170.length;i++){const q=KN_HOLE1170[i];h+=`<g class="knH" data-h="${i}">`;
    if(s.pile[i])h+=`<path d="M${q.x-8} ${q.y+13} Q${q.x} ${q.y+8} ${q.x+8} ${q.y+13} Z" fill="#c8a878" opacity=".85"/>`;
    h+=`<ellipse cx="${q.x}" cy="${q.y}" rx="12" ry="9" fill="#3a2614"/><ellipse class="knHo" cx="${q.x}" cy="${q.y+1}" rx="9.5" ry="7" fill="#140c06"/><text class="knE" x="${q.x}" y="${q.y+3.5}" text-anchor="middle" font-size="9" fill="#a08a6a" opacity="0">·</text></g>`;}h+='</g>';
  h+=`<g class="knDu"></g><g class="knPkG"></g>`;
  h+=`<g class="knQs">`;for(const b of s.B)h+=`<g class="knQ in" data-i="${b.i}"><g class="knQi">${knBugSvg1170(b.K)}</g></g>`;h+='</g>';
  h+=`<ellipse class="knSp" rx="15" ry="12" fill="none" stroke="#ffe060" stroke-width="2.5" opacity="0"/>`;
  h+=`<g class="knTk"></g>`;
  /* 오른쪽: 두 번 톡톡 안내 / 👆 톡톡 단추 */
  h+=`<g class="knHd"><text class="knHi" x="266" y="74" text-anchor="middle" font-size="24">👆</text><text class="knHt" x="266" y="96" text-anchor="middle" font-size="12" font-family="Jua,system-ui,sans-serif" fill="#ffe9a0">톡톡!</text><text x="266" y="114" text-anchor="middle" font-size="11" font-family="Jua,system-ui,sans-serif" fill="#fffbe8">두 번 두드려요</text></g>`;
  h+=`<g class="knBt"><circle cx="266" cy="120" r="24" fill="#2e5a8a" stroke="#fff" stroke-width="2"/><text x="266" y="118" text-anchor="middle" font-size="17">👆</text><text x="266" y="134" text-anchor="middle" font-size="11" font-family="Jua,system-ui,sans-serif" fill="#fff">톡톡</text></g>`;
  h+=`<g class="knFl"></g>`;
  return `<svg viewBox="0 0 ${KN_W1170} ${KN_H1170}" aria-hidden="true">${h}</svg>`;}
document.body.insertAdjacentHTML('beforeend','<div id="kn1170p" role="dialog" aria-label="통나무 톡톡 두드려 보기"><button type="button" class="x" aria-label="닫기">✕</button><b></b><small></small><div class="sv"></div><div class="pg"><i></i></div></div>');
function knPanS1170(){for(const s of KN1170.list)if(s.st==='look'||s.st==='ok')return s;return null;}
function knMsg1170(s){const ms=knMs1170(),sy=s.say&&ms<s.say.until?s.say:null,on=knOut1170(s),N=s.B.length;
  if(s.st==='ok')return [`🪵 ${N}마리가 쏙쏙 나왔어요!`,s.K.fact];
  if(sy&&sy.m==='out')return [sy.b.jump?`딱! ${sy.b.nm}${sy.b.i} 튀어나왔어요`:`쏙! ${sy.b.nm}${sy.b.i} 나왔어요`,`통나무 친구 ${on}/${N} · ${on<N?'다른 구멍도 톡톡 두드려요':'다 나왔어요!'}`];
  if(sy&&sy.m==='peek')return [sy.b.id==='stag'?'큰 턱이 쏙! 한 번 더 톡톡':'더듬이가 쏙! 한 번 더 톡톡','누가 숨어 있어요 · 같은 구멍을 다시 두 번 톡톡'];
  if(sy&&sy.m==='dust')return ['어? 나무 가루가 솔솔…','가루가 떨어지는 구멍을 톡톡 두드려 봐요'];
  if(sy&&sy.m==='empty')return ['텅~ 빈 구멍이에요','다른 구멍을 두 번 톡톡 두드려요'];
  if(sy&&sy.m==='one')return ['한 번 더 빨리! 톡톡','같은 구멍을 빠르게 두 번 두드려요'];
  if(sy&&sy.m==='miss')return ['구멍을 두드려요','까만 구멍을 손가락으로 톡톡'];
  if(s.tw)return ['✨ 반짝이는 구멍을 톡톡','구멍을 두 번 톡톡 두드리거나 오른쪽 👆 단추를 눌러요'];
  if(s.kn>0)return ['똑똑, 누구 있나요?',`나온 친구 ${on}/${N} · 구멍을 두 번 톡톡`];
  return ['🪵 구멍을 두 번 톡톡 두드려요','곤충이 숨은 구멍을 두드리면 쏙 나와요'];}
function knPanel1170(force){const el=$('#kn1170p');if(!el)return;try{const s=knPanS1170();
  if(!s||!started||paused()){if(el.classList.contains('on')){el.classList.remove('on');KN1170.pan=null;}return;}
  const [bt,st]=knMsg1170(s),key=s.id+'|'+s.st+'|'+bt+'|'+st+'|'+s.tw+'|'+innerWidth+'x'+innerHeight;
  if(force||el.dataset.k!==key||!el.classList.contains('on')){el.dataset.k=key;KN1170.n.pan++;
    const B=el.querySelector('b'),Sm=el.querySelector('small'),V=el.querySelector('.sv');
    if(V.dataset.id!==String(s.id)){V.dataset.id=String(s.id);V.innerHTML=knSvg1170(s);}
    B.textContent=bt;Sm.textContent=st;el.dataset.st=s.st;
    knDraw1170(s,el);
    const wasOn=el.classList.contains('on'),pk=s.id+'|'+innerWidth+'x'+innerHeight;el.classList.add('on');
    if(!wasOn||el.dataset.pk!==pk){el.dataset.pk=pk;knFit1170(el);}}
  KN1170.pan={id:s.id,st:s.st,p:+s.p.toFixed(2),b:bt,tw:s.tw,kn:s.kn,emp:s.emp,one:s.one,dust:s.dust,out:knOut1170(s),bs:s.B.map(b=>b.K.id+':'+b.h+':'+b.st)};}catch(e){knErr1170(e);}}
/* 곤충 자리 계산 */
function knPos1170(s,b,ms){const q=KN_HOLE1170[b.h];
  if(b.st!=='out'){b.x=q.x;b.y=q.y;b.a=q.a;return;}
  const u=Math.min(1,(ms-b.t0)/(b.jp?760:620)),e=1-(1-u)*(1-u);
  if(u<1){b.x=q.x+(b.ox-q.x)*e;b.y=q.y+(b.oy-q.y)*e-(b.jp?Math.sin(u*Math.PI)*46:Math.sin(u*Math.PI)*6);b.a=b.jp?b.ra+u*360:q.a+(b.ra-q.a)*u;b.sc=Math.min(1,0.4+u*0.9);return;}
  b.sc=1;const sp=s.found?1.6:0.6;b.x=b.ox+Math.sin(ms/900*sp+b.ph)*4;b.y=b.oy+Math.cos(ms/1300*sp+b.ph)*1.2;b.a=b.ra+Math.sin(ms/700+b.ph)*8;}
function knDraw1170(s,el){const V=el.querySelector('.sv');if(!V)return;const ms=knMs1170(),sv=V.querySelector('svg');if(!sv)return;const N=s.B.length,on=knOut1170(s);
  if(!s.found){const pk=s.B.filter(b=>b.st==='peek').length;s.p=Math.min(0.99,(on+pk*0.5)/N);}
  const pg=el.querySelector('.pg i');if(pg)pg.style.width=(s.found?100:Math.min(100,s.p*100)).toFixed(1)+'%';
  const hs=sv.querySelectorAll('.knH');for(let i=0;i<hs.length;i++){const e=!!s.chk[i]&&!s.B.some(b=>b.h===i&&b.st!=='out');if(hs[i].dataset.e!==String(e)){hs[i].dataset.e=String(e);hs[i].setAttribute('class','knH'+(e?' e':''));}}
  const qs=sv.querySelectorAll('.knQ');let pkH='';
  for(const b of s.B){knPos1170(s,b,ms);const g=qs[b.i];if(!g)continue;
    if(b.st==='out')g.setAttribute('transform',`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.a.toFixed(1)}) scale(${((b.K.L/30)*(b.sc||1)).toFixed(3)})`);
    g.setAttribute('class','knQ '+b.st);
    if(b.st==='peek'){const q=KN_HOLE1170[b.h],w=Math.sin(ms/220)*1.5;pkH+=`<g transform="translate(${q.x} ${(q.y+w*0.3).toFixed(1)}) rotate(${w.toFixed(1)})">${knPeekSvg1170(b.K)}</g>`;}}
  const PK=sv.querySelector('.knPkG');if(PK&&PK.dataset.f!==pkH){PK.dataset.f=pkH;PK.innerHTML=pkH;}
  const DU=sv.querySelector('.knDu');if(DU){let d='';if(s.dust>=0&&!s.found){const q=KN_HOLE1170[s.dust];for(let i=0;i<5;i++){const u=((ms/900)+i/5)%1;d+=`<circle cx="${(q.x+Math.sin(i*2.1)*4).toFixed(1)}" cy="${(q.y+6+u*18).toFixed(1)}" r="1.4" fill="#e0c494" opacity="${(1-u).toFixed(2)}"/>`;}}DU.innerHTML=d;}
  let tk='';s.pops=s.pops.filter(p=>ms-p.t<700);for(const p of s.pops)tk+=`<text x="${p.x}" y="${(p.y-14-(ms-p.t)/40).toFixed(1)}" text-anchor="middle" font-size="${p.txt==='딱!'?15:12}" font-family="Jua,system-ui,sans-serif" fill="${p.txt==='딱!'?'#ffe060':'#fffbe8'}" stroke="#1a2a1a" stroke-width="2.6" paint-order="stroke" opacity="${(1-(ms-p.t)/700).toFixed(2)}">${p.txt}</text>`;
  const TK=sv.querySelector('.knTk');if(TK)TK.innerHTML=tk;
  const sp=sv.querySelector('.knSp'),hb=knNextB1170(s);if(sp){const v=s.tw&&!s.found&&hb;sp.setAttribute('opacity',v?'1':'0');if(v){const q=KN_HOLE1170[hb.h],k=Math.sin(ms/160);sp.setAttribute('cx',q.x);sp.setAttribute('cy',q.y);sp.setAttribute('rx',(15+2.5*k).toFixed(1));sp.setAttribute('ry',(12+2*k).toFixed(1));}}
  const FL=sv.querySelector('.knFl');if(FL){let f='';if(s.found)for(const b of s.B){const y=b.oy>100?Math.min(166,b.oy+19):b.oy-14;f+=`<text x="${Math.max(36,Math.min(226,b.ox)).toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="11" font-family="Jua,system-ui,sans-serif" fill="#fffbe8" stroke="#1a2a1a" stroke-width="2.6" paint-order="stroke">${b.K.nm}</text>`;}if(FL.dataset.f!==f){FL.dataset.f=f;FL.innerHTML=f;}}
  sv.classList.toggle('ok',!!s.found);sv.classList.toggle('tw',!!s.tw&&!s.found);sv.classList.toggle('bt',knBtnOn1170(s));}
/* 창 자리: v1.164·v1.168과 같은 격자 방식 */
function knPlacePan1170(el){try{const r0=el.getBoundingClientRect(),w=r0.width,h=r0.height,W=innerWidth,H=innerHeight,M=4,obs=saObs1154(el),cx0=W/2,cy0=H/2;let best=null,bs=1e18;
  const ov=(x,y)=>{let a=0,nm='';for(const o of obs){const ix=Math.min(x+w+M,o.r)-Math.max(x-M,o.l),iy=Math.min(y+h+M,o.b)-Math.max(y-M,o.t);if(ix>0&&iy>0){a+=ix*iy;nm=nm||o.n;}}return {a,nm};};
  const xs=[],ys=[];for(let x=M;x<=W-w-M+0.1;x+=6)xs.push(x);xs.push(Math.max(M,W-w-M),Math.max(M,(W-w)/2));for(let y=M;y<=H-h-M+0.1;y+=6)ys.push(y);ys.push(Math.max(M,H-h-M),Math.max(M,(H-h)/2));
  for(const x of xs)for(const y of ys){const o=ov(x,y),d=Math.hypot(x+w/2-cx0,y+h/2-cy0),sc=o.a*1000+d;if(sc<bs){bs=sc;best={x,y,a:o.a,nm:o.nm};}}
  if(best){el.style.left=Math.round(best.x+w/2)+'px';el.style.top=Math.round(best.y+h/2)+'px';}
  KN1170.pass=best&&!best.a?1:-1;KN1170.why=best&&best.a?best.nm:'';KN1170.n.place++;}catch(e){knErr1170(e);}}
function knFit1170(el){const sv=el.querySelector('.sv svg');const hs=innerWidth<=519?['',134,126,112,100]:[''];
  KN1170.fitLog=[];for(const h of hs){if(sv)sv.style.height=h===''?'':h+'px';el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';knPlacePan1170(el);KN1170.fitLog.push([h,KN1170.pass,KN1170.why]);if(KN1170.pass===1)break;}
  KN1170.fitH=sv?sv.style.height||'css':'';}
setInterval(knPanel1170,100);
function knTick1170(){try{const t=knMs1170(),s=knPanS1170(),el=$('#kn1170p.on');if(!s)return;s.lt=t;if(!el||paused())return;KN1170.n.tick++;
  if(s.st==='look'){if(s.tp&&t-s.tp.t>KN1170.dblMs)knOne1170(s);
    if(!s.found&&s.B.every(b=>b.st==='out'&&t-b.t0>800))knFound1170(s);
    if(!s.tw&&!s.tp&&t-s.lastProg>KN1170.hintMs)knHint1170(s);}
  knDraw1170(s,el);const B=el.querySelector('b'),[bt]=knMsg1170(s);if(B&&B.textContent!==bt)knPanel1170(false);}catch(e){knErr1170(e);}}
setInterval(knTick1170,60);
{const el=$('#kn1170p');
  const pt=(e)=>{const sv=el.querySelector('.sv svg');if(!sv)return null;const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*KN_W1170,y:(e.clientY-r.top)/r.height*KN_H1170,in:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};};
  el.addEventListener('pointerdown',e=>{try{e.stopPropagation();const s=knPanS1170();if(!s)return;
    if(e.target.closest('button.x')){e.preventDefault();knReset1170(s);return;}
    const p=pt(e);if(p&&p.in&&s.st==='look'){e.preventDefault();return knDown1170(s,p.x,p.y,e.timeStamp);}}catch(x){knErr1170(x);}});
  for(const k of ['pointermove','pointerup','pointercancel'])el.addEventListener(k,e=>{e.stopPropagation();});
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  el.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation();});
  el.addEventListener('contextmenu',e=>e.preventDefault());
  for(const k of ['touchstart','touchmove','touchend','mousedown','mouseup','wheel'])el.addEventListener(k,e=>{e.stopPropagation();},{passive:true});}
/* ---------- 통나무 이름표 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="kn1170" role="group" aria-label="두드려 볼 통나무"><b></b><small></small></div>');
try{LB_OBS1144.push('#kn1170.on','#kn1170p.on');}catch(e){}
try{TQ1166.ids.push('kn1170p');}catch(e){}
const _knV1170=new T.Vector3();
function knNear1170(o){o=o||{};let b=null,bd=1e9;for(const s of KN1170.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function knScr1170(s,h){_knV1170.set(s.P.x,s.P.y+(h||1),s.P.z).project(camera);if(_knV1170.z>1||_knV1170.z<-1)return null;
  const x=(_knV1170.x+1)/2*innerWidth,y=(1-_knV1170.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function knHide1170(el){el.classList.remove('on','tap');KN1170.lab=null;}
function knLabel1170(){const el=$('#kn1170');if(!el)return;try{if(!started||paused()||!knPlaceOk1170()||!KN1170.list.length||knPanS1170())return knHide1170(el);
  let best=null,bd=1e9;for(const s of KN1170.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?10:24))continue;let p=null;for(const h of (s.done?[0.8,0.55,0.3]:d<KN_NEAR1170?[1.0,0.8,0.6,0.4]:[1.1,0.7]))if((p=knScr1170(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return knHide1170(el);const s=best.s,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent='🪵 두드려 보기 완료 ✓';Sm.textContent=`곤충 ${s.B.length}마리가 다시 통나무로`;}
  else if(best.d<KN_NEAR1170){st='tap';B.textContent='👆 통나무 톡톡 두드려 보기';Sm.textContent='구멍을 두 번 톡톡 두드려요';}
  else{st='far';B.textContent='🪵 통나무 구멍에 뭔가 있어요';Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5)el.style.left=Math.round(cx)+'px';
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const pl=lbPlace1144(el,{});KN1170.pass=pl.pass||0;if(pl.moved)KN1170.n.place++;
  if(!pl.ok){KN1170.hudHide++;KN1170.hidWhy='ob:'+pl.why;return knHide1170(el);}
  KN1170.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');knErr1170(e);}}
setInterval(knLabel1170,150);
{const el=$('#kn1170');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();KN1170.n.lbl++;const nr=knNear1170({undone:true});if(nr&&nr.d<KN_NEAR1170+0.5){knOpen1170(nr.s);knLabel1170();}}catch(x){knErr1170(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="kn1170s">
#kn1170{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(44,32,20,.92);color:#f8f0e0;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.3);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #c8a060;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#kn1170.on{display:block}#kn1170 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#kn1170 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#kn1170.tap{pointer-events:auto;cursor:pointer;border-color:#ffd060;background:rgba(48,34,22,.96);padding:7px 14px 8px;animation:kn1170a 1.4s ease-in-out infinite}#kn1170.tap b{font-size:17px}
#kn1170.ob{border-color:#9ee07a}
@keyframes kn1170a{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 0 rgba(255,208,96,.5)}50%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 7px rgba(255,208,96,0)}}
#kn1170p{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;background:rgba(34,30,22,.97);color:#f8f0e0;border:2px solid #c8a060;border-radius:18px;padding:8px 8px 8px;box-shadow:0 4px 14px rgba(0,0,0,.35);width:330px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow-anchor:none}
#kn1170p.on{display:flex}
#kn1170p b{font:16px/1.2 'Jua',system-ui,sans-serif;padding:0 36px;height:19px;max-width:100%;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#kn1170p small{font:11px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:2px 0 5px;padding:0 34px;height:29px;overflow:hidden}
#kn1170p[data-st=ok] small{height:auto;min-height:29px}#kn1170p[data-st=ok] b{white-space:normal;height:auto;min-height:19px}
#kn1170p .x{position:absolute;right:3px;top:3px;width:38px;height:38px;border:0;background:none;color:#f0e6d0;font:20px/1 system-ui,sans-serif;cursor:pointer;border-radius:12px}
#kn1170p .sv{width:100%;border-radius:12px;overflow:hidden;touch-action:none;cursor:pointer;background:#22362a}
#kn1170p .sv svg{display:block;width:100%;height:auto;touch-action:none}
#kn1170p svg *{pointer-events:none}
#kn1170p .knQ.in{display:none}#kn1170p .knQ.peek{display:none}
#kn1170p .knH.e .knHo{fill:#2a1c10}#kn1170p .knH.e .knE{opacity:.9}
#kn1170p .knBt{opacity:0;transition:opacity .3s}#kn1170p svg.bt .knBt{opacity:1}
#kn1170p .knHd{transition:opacity .3s}#kn1170p svg.bt .knHd,#kn1170p svg.ok .knHd{opacity:0}
#kn1170p .knHi{transform-box:fill-box;transform-origin:center bottom;animation:kn1170h 1s ease-in-out infinite}#kn1170p svg.tw .knHi{animation-duration:.6s}
#kn1170p .knHt{animation:kn1170t 1s ease-in-out infinite}
#kn1170p .knQ.out .knLg{animation:kn1170k .5s steps(2) infinite}
#kn1170p svg.ok .knQ .knLg{animation:kn1170k .3s steps(2) infinite}
#kn1170p .knLg{transform-box:fill-box;transform-origin:center}
@keyframes kn1170h{0%,30%,60%,100%{transform:translateY(0)}15%,45%{transform:translateY(5px)}}
@keyframes kn1170t{0%,100%{opacity:.5}20%,50%{opacity:1}}
@keyframes kn1170k{0%{transform:scale(1)}100%{transform:scale(1.06,.94)}}
#kn1170p .pg{position:relative;width:100%;height:6px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}#kn1170p .pg i{display:block;height:100%;width:0;background:#ffd060;border-radius:4px;transition:width .2s}
#kn1170p[data-st=ok]{border-color:#9ee07a}#kn1170p[data-st=ok] .pg i{background:#9ee07a}
@media (max-height:400px) and (min-width:520px){#kn1170p{width:296px;padding:5px 7px 6px}#kn1170p small{margin:1px 0 3px}#kn1170p .pg{margin-top:4px}}
@media (max-width:519px){#kn1170p{width:262px;padding:5px 6px 6px}#kn1170p b{font-size:15px;padding:0 38px 0 30px}#kn1170p small{font-size:10.5px;line-height:1.25;padding:0 32px;height:27px;margin:1px 0 4px}#kn1170p .sv{width:auto;align-self:center}#kn1170p .sv svg{width:auto;height:min(142px,max(100px,calc(100vh - 480px)))}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function knFriendTick1170(){try{if(typeof cmpPet198!=='function'||KN1170.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!knPlaceOk1170())return;const nr=knNear1170({undone:true});if(!nr||nr.d>24)return;
  const t=`${p.nm}: 저 통나무에 작은 구멍이 많아! 톡톡 두드려 볼까? 🪵`;
  if(cmpSay198(t,5)){KN1170.saidD=dstr();KN1170.n.say++;KN1170.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){knErr1170(e);}}
setInterval(knFriendTick1170,900);
A13('kn5',3,'통나무 두드리기 박사','통나무 구멍을 톡톡 두드려 곤충 5가지 만나기(집게벌레·털두꺼비하늘소·홍날개·방아벌레·넓적사슴벌레)',()=>knKinds1170(),KNK1170.length,{c:120,s:3},'통나무 두드리기 박사');
/* 길잡이 */
function knAim1170(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:knNear1170({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.85,Math.min(0.25,Math.atan2(P.y+0.3-camera.position.y,Math.max(0.5,nr.d))));return nr;}
{const _go1170=goGo1300;goGo1300=function(go){if(go==='kn1170'){$('#quest').classList.remove('on');G1300.go++;KN1170.n.go++;
  try{const nr=knAim1170();toast(nr?`🪵 저 앞 쓰러진 통나무 구멍에 곤충이 숨어 있어요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요`:'🪵 낮에 숲·물가 풀밭에서 버섯 돋은 쓰러진 통나무를 찾아봐요',2.8);}catch(e){knErr1170(e);}return;}
  return _go1170.apply(this,arguments);};}
{const _g1170=goals1300;goals1300=function(){const G=_g1170.apply(this,arguments);try{
  if(knPlaceOk1170()&&!knBonusToday1170()&&!G.some(g=>g.k==='kn1170')){const nr=knNear1170({undone:true});if(nr&&nr.d<45){const n=knToday1170();
    const it={k:'kn1170',t:`🪵 통나무 톡톡 두드려 보기 ${n}/${KN_GOAL1170}`,sub:`구멍을 두 번 톡톡 · 만난 곤충 ${knKinds1170()}/${KNK1170.length}`,r:Math.min(0.99,n/KN_GOAL1170),rw:`🪙${KN_RW1170} ✨1`,btn:'두드려 볼 통나무 찾기',go:'kn1170'};
    let i=-1;for(const k of ['tnbook1169','bt1168','mnbook1167','zm1166','rnbook1165','rs1164','lwbook1163','ld1162','drbook1161','dr1160','slbook1159','sl1158','jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){knErr1170(e);}return G;};}
/* 점검용: 그림 좌표(x,y)의 화면 좌표 */
function knScrP1170(x,y){const el=$('#kn1170p.on');if(!el)return null;const sv=el.querySelector('.sv svg');if(!sv)return null;const b=sv.getBoundingClientRect();
  return [b.left+x/KN_W1170*b.width,b.top+y/KN_H1170*b.height,b.width/KN_W1170];}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{KN1170:{get:()=>KN1170,configurable:true},KNK1170:{value:KNK1170,configurable:true},KN_HOLE1170:{value:KN_HOLE1170,configurable:true},knSpawn1170:{value:knSpawn1170,configurable:true},knClear1170:{value:knClear1170,configurable:true},
  knFrame1170:{value:knFrame1170,configurable:true},knN1170:{value:knN1170,configurable:true},knKinds1170:{value:knKinds1170,configurable:true},knToday1170:{value:knToday1170,configurable:true},knNear1170:{value:knNear1170,configurable:true},
  knAim1170:{value:knAim1170,configurable:true},knLabel1170:{value:knLabel1170,configurable:true},knPanel1170:{value:knPanel1170,configurable:true},knOpen1170:{value:knOpen1170,configurable:true},knDown1170:{value:knDown1170,configurable:true},knKnock1170:{value:knKnock1170,configurable:true},
  knHint1170:{value:knHint1170,configurable:true},knFound1170:{value:knFound1170,configurable:true},knDone1170:{value:knDone1170,configurable:true},knTick1170:{value:knTick1170,configurable:true},knNextB1170:{value:knNextB1170,configurable:true},
  knBugSvg1170:{value:knBugSvg1170,configurable:true},knScrP1170:{value:knScrP1170,configurable:true},knPanS1170:{value:knPanS1170,configurable:true},knOut1170:{value:knOut1170,configurable:true},knPlacePan1170:{value:()=>knPlacePan1170(document.querySelector('#kn1170p')),configurable:true},
  goals1170:{value:()=>goals1300(),configurable:true},goGo1170:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
