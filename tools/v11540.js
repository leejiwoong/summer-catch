/* ================= v1.154 밤 수액 나무 손전등 찾기 (어둠 속 곤충 비춰 찾기, C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 밤에, 내 앞 8~15m에 줄기에 상처가 나 수액이 흐르는 참나무가 생겨요(한 번에 하나).
   - 4m 안에 가면 이름표가 '🔦 손전등으로 비춰 보기' 버튼이 돼요. 누르면 깜깜한 나무 줄기 그림이 나오고,
     손가락으로 문지르면 손전등 동그라미가 따라와요. 숨은 곤충 3마리를 빛으로 잠깐 비추면 '찾았다!'(새 놀이: 어둠 속 손전등 찾기).
     오래 못 찾으면 곤충 눈이 반짝 빛나 힌트를 줘요.
   - 곤충 6가지: 넓적사슴벌레·장수풍뎅이·톱사슴벌레·흰점박이꽃무지·뒷날개나방, 아주 가끔 왕사슴벌레.
   - 처음 보는 곤충이 있으면 🪙15, 오늘 수액 나무 2그루면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🔦 수액 나무 n/2'·'수액 나무 찾기', 업적 '수액 나무 탐정'(6가지).
   - 저장: 형식 v13 그대로. save.trk.sa1154 {k:{종류:처음 본 날},c:{종류:본 수},N,d,n,b}는 나무 하나를 다 찾았을 때만 써요.
*/
const SA1154={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,pan:null,hudHide:0,hidWhy:'',why:'',fr:0,pass:0,lt:{x:150,y:84},litMs:450,hintMs:7000,
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,open:0,find:0,hint:0,tap:0,move:0,pan:0,shine:0,tick:0}};
const SA_GOAL1154=2,SA_RW1154=30,SA_NEW1154=15,SA_NEAR1154=4,SA_OKMS1154=2400,SA_LR1154=40,SA_W1154=300,SA_H1154=170,SA_N1154=3;
const SAK1154=[
  {id:'flat',nm:'넓적사슴벌레',w:4,shape:'stag',body:'#2a1c12',jaw:'#3a2416',jw:'wide',sz:1.0,fact:'넓적한 몸으로 나무 틈에 쏙 숨어요. 큰 턱은 수컷만 있어요.'},
  {id:'rhino',nm:'장수풍뎅이',w:3,shape:'rhino',body:'#5a2a16',sz:1.1,fact:'수컷은 머리의 큰 뿔로 다른 곤충을 밀어내고 수액 자리를 차지해요.'},
  {id:'saw',nm:'톱사슴벌레',w:3,shape:'stag',body:'#6a2c16',jaw:'#7a3a1c',jw:'saw',sz:0.95,fact:'큰 턱이 활처럼 휘었고 안쪽이 톱니처럼 울퉁불퉁해요.'},
  {id:'chafer',nm:'흰점박이꽃무지',w:3,shape:'chafer',body:'#5a4a22',spot:'#f2ecd8',sz:0.8,fact:'구릿빛 몸에 흰 점이 있어요. 날개덮개를 닫은 채로 붕 날 수 있어요.'},
  {id:'moth',nm:'뒷날개나방',w:2,shape:'moth',body:'#6a5a48',hind:'#e8862a',sz:1.05,fact:'앞날개가 나무껍질 색이라 숨기 좋아요. 밑에 주황 뒷날개가 숨어 있어요.'},
  {id:'oo',nm:'왕사슴벌레',w:0,rare:1,shape:'stag',body:'#140e0a',jaw:'#1e140c',jw:'big',sz:1.15,fact:'굵은 큰 턱이 안으로 휜 귀한 사슴벌레예요. 오래 살아서 겨울도 나요.'}];
const SAI1154={};for(const k of SAK1154)SAI1154[k.id]=k;
/* 곤충이 숨을 자리(수액 가운데 150,84에서 65 이상 떨어져 있어 처음 빛에는 안 걸려요) */
const SAS1154=[[44,44],[256,42],[48,132],[252,130],[150,142],[96,34],[208,32],[78,98],[226,100]];
function saErr1154(e){if(!SA1154.err){SA1154.err=String(e&&e.stack||e);console.warn('sa1154',e);}}
function saRec1154(){try{const s=save.trk&&save.trk.sa1154;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function saKinds1154(){const r=saRec1154();if(!r||!r.k||typeof r.k!=='object')return 0;return SAK1154.filter(k=>r.k[k.id]).length;}
function saN1154(){const r=saRec1154();return (r&&+r.N)||0;}
function saToday1154(){const r=saRec1154();return r&&r.d===dstr()?(+r.n||0):0;}
function saBonusToday1154(){const r=saRec1154();return !!(r&&r.b===dstr());}
function saKnown1154(id){const r=saRec1154();return !!(r&&r.k&&r.k[id]);}
function saPlaceOk1154(){try{return csPlaceOk1126();}catch(e){return false;}}
function saMs1154(){return performance.now();}
function saPickKinds1154(o){if(o&&Array.isArray(o.kinds)&&o.kinds.length===SA_N1154&&o.kinds.every(k=>SAI1154[k]))return o.kinds.map(k=>SAI1154[k]);
  const out=[],rareP=saKnown1154('oo')?0.07:saN1154()>=4?0.2:0.1;if(Math.random()<rareP)out.push(SAI1154.oo);
  const pool=SAK1154.filter(k=>k.w&&!out.includes(k));while(out.length<SA_N1154&&pool.length){let tot=0;for(const k of pool)tot+=k.w;let r=Math.random()*tot,ix=0;for(let i=0;i<pool.length;i++){r-=pool[i].w;if(r<=0){ix=i;break;}}out.push(pool.splice(ix,1)[0]);}
  for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function saPickSlots1154(o){if(o&&Array.isArray(o.slots)&&o.slots.length===SA_N1154)return o.slots.slice();const a=SAS1154.map((_,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  const out=[];for(const i of a){if(out.every(j=>Math.hypot(SAS1154[i][0]-SAS1154[j][0],SAS1154[i][1]-SAS1154[j][1])>70))out.push(i);if(out.length>=SA_N1154)break;}
  while(out.length<SA_N1154){for(const i of a)if(!out.includes(i)){out.push(i);break;}}return out;}
function saGroundOk1154(x,z,R){try{if(!wsGroundOk1142(x,z,R))return false;for(const f of [()=>CP1152.list,()=>FG1150.list,()=>DF1144.list,()=>DB1146.list,()=>BW1148.list])try{for(const s of f())if(s.P&&Math.hypot(s.P.x-x,s.P.z-z)<R+(s.R||1)+3)return false;}catch(e){}return true;}catch(e){return true;}}
/* 다른 웅덩이·연못·줄기도 수액 나무를 피해요 */
{const _wg1154=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1154.apply(this,arguments))return false;try{for(const s of SA1154.list)if(Math.hypot(s.P.x-x,s.P.z-z)<(R||1)+s.R+2)return false;}catch(e){}return true;};}
/* ---------- 수액 나무(3D) ---------- */
function saSpawn1154(o){o=o||{};try{if(!saPlaceOk1154()&&!o.force)return null;if(SA1154.list.length>=(o.cap||1)&&!o.force)return null;
  const PR=1.3;let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist:R(8,15),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(saGroundOk1154(x,z,PR)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){SA1154.n.fail++;return null;}
  P.y=heightAt(P.x,P.z);const toMe=Math.atan2(player.z-P.z,player.x-P.x);
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);grp.rotation.y=Math.PI/2-toMe;/* 로컬 +z = 나를 봄(수액 상처가 내 쪽) */
  const root=new T.Group(),tk=[],cn=[],gr=[],bt=[],cyl=wsMat1142('sa_cyl',()=>new T.CylinderGeometry(1,1,1,10)),ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1));
  const add=(arr,geo,sx,sy,sz,x,y,z,rx,rz)=>{const m=new T.Mesh(geo);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.rotation.set(rx||0,0,rz||0);root.add(m);arr.push(m);return m;};
  add(tk,cyl,0.34,4.4,0.34,0,2.2,0);add(tk,cyl,0.46,0.5,0.46,0,0.2,0);
  add(tk,cyl,0.13,1.9,0.13,-0.75,4.1,0,0,0.75);add(tk,cyl,0.12,1.7,0.12,0.7,3.7,0.1,0.15,-0.8);add(tk,cyl,0.1,1.3,0.1,0.1,4.7,-0.5,-0.6,0);
  for(const [x,y,z,r] of [[0,5.3,0,1.5],[-1.3,4.8,0.2,1.15],[1.2,4.5,0.3,1.1],[0.3,4.9,-1.0,1.2],[-0.4,4.4,1.0,1.0]])add(cn,ball,r,r*0.82,r,x,y,z);
  for(let i=0;i<12;i++){const a=R(0,6.28),r=R(0.5,1.2),h=R(0.12,0.3);add(gr,box,0.014,h,0.014,Math.cos(a)*r,h/2-0.01,Math.sin(a)*r,R(-0.25,0.25),R(-0.25,0.25));}
  /* 줄기에 붙은 작은 곤충 그림자(자세히는 손전등 창에서 봐요) */
  for(const [x,y,s] of [[-0.18,1.55,1],[0.2,1.05,0.9],[0.05,1.82,0.8]]){add(bt,ball,0.06*s,0.09*s,0.035*s,x,y,0.33);}
  const g1=wsMerge1142(tk,root),g2=wsMerge1142(cn,root),g3=wsMerge1142(gr,root),g4=wsMerge1142(bt,root);
  grp.add(new T.Mesh(g1,wsLam1142(0x4a3626)));grp.add(new T.Mesh(g2,wsLam1142(0x2c5228)));grp.add(new T.Mesh(g3,wsLam1142(0x4c7a34)));grp.add(new T.Mesh(g4,wsLam1142(0x1a120c)));
  /* 반짝이는 수액 상처(밤에도 보이게 빛 영향 없는 재질) */
  const disc=wsMat1142('disc',()=>new T.CircleGeometry(1,32));
  const sap=new T.Mesh(disc,wsMat1142('sa_sap',()=>new T.MeshBasicMaterial({color:0xb8680e})));sap.scale.set(0.17,0.26,1);sap.position.set(0,1.35,0.345);grp.add(sap);
  const shine=new T.Mesh(disc,wsMat1142('sa_shine',()=>new T.MeshBasicMaterial({color:0xf0b048,transparent:true,opacity:0.8})));shine.scale.set(0.06,0.1,1);shine.position.set(-0.04,1.42,0.35);grp.add(shine);
  for(const [x,h] of [[0.06,0.22],[-0.08,0.15]]){const d=new T.Mesh(box,wsMat1142('sa_sap',()=>null));d.scale.set(0.025,h,0.01);d.position.set(x,1.12-h/2+0.04,0.345);grp.add(d);}
  grp.userData.own=[g1,g2,g3,g4];
  const kinds=saPickKinds1154(o),slots=saPickSlots1154(o);
  const s={id:++SA1154.id,P,R:PR,grp,sap,shine,kinds,slots,found:kinds.map(()=>false),lit:kinds.map(()=>0),done:false,born:now,st:'idle',untilMs:0,lastFind:0,tw:-1,say:null,dmin:1e9};
  scene.add(grp);SA1154.list.push(s);SA1154.n.spawn++;return s;}catch(e){saErr1154(e);return null;}}
function saFoundN1154(s){return s.found.filter(Boolean).length;}
function saDrop1154(s){try{scene.remove(s.grp);for(const g of (s.grp.userData.own||[]))g.dispose();}catch(e){}const i=SA1154.list.indexOf(s);if(i>=0)SA1154.list.splice(i,1);saPanel1154(true);}
function saClear1154(){for(const s of SA1154.list.slice())saDrop1154(s);SA1154.next=0;}
function saRecFix1154(){const td=dstr(),o=saRec1154()||{k:{},c:{},N:0,n:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.sa1154=o;return o;}
function saOpen1154(s){try{if(!s||s.done||paused())return false;if(s.st==='look')return false;s.st='look';s.lastFind=saMs1154();s.say=null;SA1154.lt={x:150,y:84};SA1154.n.open++;SA1154.last='open';saPanel1154(true);return true;}catch(e){saErr1154(e);return false;}}
function saReset1154(s){if(!s.done){s.st='idle';s.lit=s.lit.map(()=>0);}else s.st='done';saPanel1154(true);}
function saFind1154(s,i){if(!s||s.found[i])return;s.found[i]=true;s.lastFind=saMs1154();if(s.tw===i)s.tw=-1;SA1154.n.find++;const K=s.kinds[i];s.say={i,until:saMs1154()+2600};
  try{sfx(saFoundN1154(s)>=SA_N1154?'rare':'ok');}catch(e){}
  if(saFoundN1154(s)>=SA_N1154){s.st='ok';s.untilMs=saMs1154()+SA_OKMS1154;s.say=null;saDone1154(s);}
  saPanel1154(true);return K;}
function saDone1154(s){if(s.done)return;s.done=true;SA1154.n.done++;const o=saRecFix1154(),td=dstr();let nw=0;
  for(const K of s.kinds){if(!o.k[K.id]){o.k[K.id]=td;nw++;SA1154.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;}
  o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;const kinds=saKinds1154();let c=nw?SA_NEW1154:0,sd=0;
  let msg=nw?`🔦 수액 나무에서 찾았어요: ${s.kinds.map(k=>k.nm).join('·')} 🪙${SA_NEW1154} · 곤충 ${kinds}/${SAK1154.length}`:`🔦 수액 나무 곤충을 다 찾았어요 · 오늘 ${Math.min(o.n,SA_GOAL1154)}/${SA_GOAL1154}`;
  if(o.n>=SA_GOAL1154&&o.b!==td){o.b=td;SA1154.n.bonus++;c+=SA_RW1154;sd=1;msg=`🔦 오늘 수액 나무 ${SA_GOAL1154}그루를 다 비춰 봤어요! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  toast(msg,nw||sd?3:2);SA1154.last=msg;SA1154.next=Math.max(SA1154.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('sa1154','🌳 참나무 줄기에 상처가 나면 달콤한 수액이 흘러요. 밤이면 사슴벌레·장수풍뎅이·나방이 냄새를 맡고 모여들어요!');}catch(e){}},3400);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function saFrame1154(dt){try{SA1154.fr++;if(!started)return;const ok=saPlaceOk1154();
  if(SA1154.reg!==(REG&&REG.id)){SA1154.reg=REG&&REG.id;SA1154.next=now+R(40,70);}
  if(ok&&isNight&&!SA1154.noAuto&&now>SA1154.next&&!SA1154.list.length){const s=saSpawn1154();SA1154.next=now+(s?R(90,150):10);}
  const P0=paused(),ms=saMs1154();
  for(const s of SA1154.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90||!isNight){saDrop1154(s);continue;}/* 아침이 되면 수액 나무 손님도 돌아가요 */
    s.grp.visible=ok;if(!ok){if(s.st==='look')saReset1154(s);if(s.st==='ok')s.st='done';continue;}
    if(s.st==='look'&&(P0||d>SA_NEAR1154+3))saReset1154(s);
    if(s.st==='ok'&&(ms>s.untilMs||P0||d>SA_NEAR1154+6)){s.st='done';saPanel1154(true);}
    if(d<40&&s.shine){const k=0.55+0.45*Math.sin(ms/420+s.id);s.shine.material.opacity=0.45+0.4*k;}}}catch(e){saErr1154(e);}}
{const _uf1154=updFx;updFx=function(dt,t){const o=_uf1154.apply(this,arguments);saFrame1154(dt);return o;};}
{const _br1154=buildRegion;buildRegion=function(){saClear1154();SA1154.reg=null;return _br1154.apply(this,arguments);};}
/* ---------- 곤충 그림(위에서 본 모습, 머리 = 위쪽, 0,0 가운데, 길이 약 34) ---------- */
function saBugSvg1154(K){const b=K.body;let s='';const leg=(c)=>{let t='';for(const [y,a] of [[-4,-30],[2,0],[8,30]])for(const sd of [1,-1])t+=`<path d="M${sd*5} ${y} l${sd*7} ${(a/6).toFixed(1)} l${sd*3} ${(a/10+4).toFixed(1)}" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;return t;};
  if(K.shape==='stag'){const j=K.jaw;s+=leg(b);
    if(K.jw==='saw')s+=`<path d="M-4 -12 C-12 -18 -11 -26 -4 -30 M4 -12 C12 -18 11 -26 4 -30" stroke="${j}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-9 -20 l2 1 M-9 -24 l2 1 M9 -20 l-2 1 M9 -24 l-2 1" stroke="${j}" stroke-width="1.5"/>`;
    else if(K.jw==='big')s+=`<path d="M-5 -12 C-12 -16 -11 -25 -3 -27 M5 -12 C12 -16 11 -25 3 -27" stroke="${j}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M-9 -19 l3 0 M9 -19 l-3 0" stroke="${j}" stroke-width="2.4"/>`;
    else s+=`<path d="M-5 -12 L-8 -24 L-3 -22 M5 -12 L8 -24 L3 -22" stroke="${j}" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    s+=`<rect x="-6.5" y="-15" width="13" height="6" rx="2.4" fill="${b}"/><rect x="-8" y="-9" width="16" height="7" rx="2.6" fill="${b}"/><ellipse cx="0" cy="8" rx="8.5" ry="11" fill="${b}"/><path d="M0 -2 L0 19" stroke="#000" stroke-opacity=".45" stroke-width="1"/><ellipse cx="-3.5" cy="3" rx="1.6" ry="5" fill="#fff" opacity=".16"/>`;}
  else if(K.shape==='rhino'){s+=leg(b)+`<path d="M0 -12 L0 -26 M-4 -27 L0 -25 L4 -27" stroke="${b}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 -9 L0 -15" stroke="${b}" stroke-width="2.6"/>`+
    `<ellipse cx="0" cy="-10" rx="5.5" ry="3.6" fill="${b}"/><ellipse cx="0" cy="-4" rx="9" ry="5.5" fill="${b}"/><ellipse cx="0" cy="9" rx="10" ry="12" fill="${b}"/><path d="M0 -1 L0 21" stroke="#000" stroke-opacity=".45" stroke-width="1"/><ellipse cx="-4" cy="4" rx="2" ry="6" fill="#fff" opacity=".18"/>`;}
  else if(K.shape==='chafer'){s+=leg(b)+`<path d="M-7 -8 L0 -16 L7 -8 Z" fill="${b}"/><ellipse cx="0" cy="5" rx="9" ry="12" fill="${b}"/><path d="M0 -5 L0 17" stroke="#000" stroke-opacity=".4" stroke-width="1"/>`;
    for(const [x,y] of [[-4,0],[4,2],[-5,8],[5,10],[-2,13],[3,15],[-6,-5],[6,-4]])s+=`<circle cx="${x}" cy="${y}" r="1.4" fill="${K.spot}"/>`;}
  else{s+=`<path d="M0 -6 L-17 15 L-6 13 Z" fill="${K.hind}"/><path d="M0 -6 L17 15 L6 13 Z" fill="${K.hind}"/><path d="M0 -10 L-15 13 Q-8 17 -1 12 Z" fill="${b}"/><path d="M0 -10 L15 13 Q8 17 1 12 Z" fill="${b}"/>`+
    `<path d="M-4 -2 L-11 9 M4 -2 L11 9 M-2 4 L-8 12 M2 4 L8 12" stroke="#3a2e22" stroke-width="1" fill="none"/><ellipse cx="0" cy="-2" rx="2.6" ry="10" fill="#4a3c2c"/><path d="M-1 -11 Q-6 -18 -9 -16 M1 -11 Q6 -18 9 -16" stroke="#4a3c2c" stroke-width="1" fill="none"/>`;}
  return `<g transform="scale(${(K.sz*1.1).toFixed(2)})">${s}</g>`;}
function saBark1154(){let s=`<rect x="0" y="0" width="${SA_W1154}" height="${SA_H1154}" fill="#4a3424"/>`;
  for(let i=0;i<12;i++){const x=8+i*25+(i%3)*3;s+=`<path d="M${x} 0 C${x-6} 40 ${x+7} 80 ${x-3} 120 S${x+5} 160 ${x} ${SA_H1154}" stroke="${i%2?'#3a2818':'#5a4230'}" stroke-width="${i%2?3:2}" fill="none"/>`;}
  for(const [x,y,r] of [[60,64,10],[240,70,8],[120,140,7],[200,20,6]])s+=`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.6}" fill="#3a2a1a" stroke="#5c4430" stroke-width="1.5"/>`;
  for(const [x,y] of [[20,160],[280,8],[30,10],[278,158]])s+=`<circle cx="${x}" cy="${y}" r="9" fill="#4a6a34" opacity=".7"/>`;
  s+=`<path d="M150 50 C132 54 128 76 134 96 C138 112 162 114 166 96 C172 76 168 54 150 50Z" fill="#a8600e"/><path d="M146 58 C138 64 138 80 142 92" stroke="#f0b048" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>`+
    `<path d="M142 108 L141 126 M156 110 L157 120" stroke="#b8680e" stroke-width="4" stroke-linecap="round"/><circle cx="141" cy="128" r="3" fill="#c8781a"/>`;
  return s;}
function saSvg1154(s){let ins='';for(let i=0;i<s.kinds.length;i++){const [x,y]=SAS1154[s.slots[i]],a=((s.id*37+i*71)%60)-30;ins+=`<g class="saB" data-i="${i}" transform="translate(${x} ${y}) rotate(${a})">${saBugSvg1154(s.kinds[i])}</g>`;}
  return `<svg viewBox="0 0 ${SA_W1154} ${SA_H1154}" aria-hidden="true"><defs><radialGradient id="saG1154"><stop offset="0" stop-color="#000"/><stop offset=".62" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>`+
    `<mask id="saM1154" maskUnits="userSpaceOnUse" x="0" y="0" width="${SA_W1154}" height="${SA_H1154}"><rect width="${SA_W1154}" height="${SA_H1154}" fill="#fff"/><circle class="saMc" cx="150" cy="84" r="${SA_LR1154}" fill="url(#saG1154)"/></mask></defs>`+
    `${saBark1154()}<g class="saIns">${ins}</g><rect class="saDk" width="${SA_W1154}" height="${SA_H1154}" fill="#05070e" opacity=".9" mask="url(#saM1154)"/>`+
    `<circle class="saLr" cx="150" cy="84" r="${SA_LR1154}" fill="none" stroke="#ffe9a0" stroke-opacity=".38" stroke-width="2"/><g class="saFl"></g><g class="saTw"></g></svg>`;}
document.body.insertAdjacentHTML('beforeend','<div id="sa1154p" role="dialog" aria-label="손전등으로 수액 나무 비춰 보기"><button type="button" class="x" aria-label="닫기">✕</button><b></b><small></small><div class="sv"></div><div class="fd"></div></div>');
function saPanS1154(){for(const s of SA1154.list)if(s.st==='look'||s.st==='ok')return s;return null;}
function saLight1154(){const el=$('#sa1154p');if(!el)return;const L=SA1154.lt;for(const c of el.querySelectorAll('.saMc,.saLr')){c.setAttribute('cx',L.x.toFixed(1));c.setAttribute('cy',L.y.toFixed(1));}}
function saShine1154(x,y){SA1154.lt={x:Math.max(0,Math.min(SA_W1154,+x||0)),y:Math.max(0,Math.min(SA_H1154,+y||0))};SA1154.n.shine++;saLight1154();}
function saPanel1154(force){const el=$('#sa1154p');if(!el)return;try{const s=saPanS1154();
  if(!s||!started||paused()){if(el.classList.contains('on')){el.classList.remove('on');SA1154.pan=null;}return;}
  const ms=saMs1154(),say=s.say&&ms<s.say.until?s.say.i:-1;
  const key=s.id+'|'+s.st+'|'+s.found.join('')+'|'+say+'|'+s.tw+'|'+innerWidth+'x'+innerHeight;
  if(force||el.dataset.k!==key||!el.classList.contains('on')){el.dataset.k=key;SA1154.n.pan++;
    const B=el.querySelector('b'),Sm=el.querySelector('small'),V=el.querySelector('.sv'),F=el.querySelector('.fd'),fn=saFoundN1154(s);
    if(V.dataset.id!==String(s.id)){V.dataset.id=String(s.id);V.innerHTML=saSvg1154(s);saLight1154();}
    const fl=V.querySelector('.saFl'),tw=V.querySelector('.saTw'),dk=V.querySelector('.saDk');if(dk)dk.setAttribute('opacity',s.st==='ok'?'.6':'.9');
    if(fl){let h='';for(let i=0;i<s.kinds.length;i++)if(s.found[i]){const [x,y]=SAS1154[s.slots[i]],a=((s.id*37+i*71)%60)-30;h+=`<circle cx="${x}" cy="${y}" r="24" fill="#ffe9a0" opacity=".2"/><g transform="translate(${x} ${y}) rotate(${a})">${saBugSvg1154(s.kinds[i])}</g><circle class="saOk" cx="${x}" cy="${y}" r="21" fill="none" stroke="#9ee07a" stroke-width="2.4"/><text x="${x<80?x-22:x>220?x+22:x}" y="${y>110?y-26:y+36}" text-anchor="${x<80?'start':x>220?'end':'middle'}" font-size="14" font-family="Jua,system-ui,sans-serif" fill="#f4ffe8" stroke="#10140c" stroke-width="3" paint-order="stroke">${s.kinds[i].nm}</text>`;}fl.innerHTML=h;}
    if(tw){let h='';if(s.tw>=0&&!s.found[s.tw]&&s.st==='look'){const [x,y]=SAS1154[s.slots[s.tw]];h=`<g class="saStar" transform="translate(${x-4} ${y-12})"><path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6Z" fill="#fff6c0"/></g><g class="saStar" transform="translate(${x+5} ${y-12})"><path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6Z" fill="#fff6c0"/></g>`;}tw.innerHTML=h;}
    F.innerHTML=s.kinds.map((K,i)=>s.found[i]?`<span class="f" data-i="${i}"><svg viewBox="-20 -30 40 54" aria-hidden="true">${saBugSvg1154(K)}</svg>${K.nm}</span>`:`<span data-i="${i}">❓</span>`).join('');
    el.dataset.st=s.st;
    if(s.st==='ok'){B.textContent='🎉 다 찾았어요!';Sm.textContent=`곤충 ${SA_N1154}마리가 수액을 먹으러 왔어요`;}
    else if(say>=0){const K=s.kinds[say];B.textContent=`🔦 ${K.nm} 찾았다! (${fn}/${SA_N1154})`;Sm.textContent=K.fact;}
    else if(s.tw>=0){B.textContent='✨ 어딘가 눈이 반짝했어요';Sm.textContent='반짝이는 곳을 손전등으로 비춰 봐요';}
    else{B.textContent=`🔦 숨은 곤충 찾기 ${fn}/${SA_N1154}`;Sm.textContent=fn?'다른 곳도 비춰 봐요':'깜깜한 나무를 손가락으로 문질러 비춰 봐요';}
    const wasOn=el.classList.contains('on'),pk=s.id+'|'+innerWidth+'x'+innerHeight;el.classList.add('on');
    if(!wasOn||el.dataset.pk!==pk){el.dataset.pk=pk;el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';saPlacePan1154(el);}}
  SA1154.pan={id:s.id,st:s.st,found:s.found.slice(),tw:s.tw,say};}catch(e){saErr1154(e);}}
/* 창 자리: 버튼·지도·조이스틱을 하나도 안 가리는 자리 중 화면 가운데에 가장 가까운 곳(격자로 다 찾아봐요) */
function saObs1154(el){const out=[];for(const q of [...document.querySelectorAll('button,[role=button]'),$('#tl'),$('#joy')]){if(!q||el.contains(q)||q.closest('.ov'))continue;const b=q.getBoundingClientRect(),cs=getComputedStyle(q);if(b.width<2||b.height<2||cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)continue;out.push({l:b.left,t:b.top,r:b.right,b:b.bottom,n:q.id||q.className||q.tagName});}return out;}
function saPlacePan1154(el){try{const r0=el.getBoundingClientRect(),w=r0.width,h=r0.height,W=innerWidth,H=innerHeight,M=4,obs=saObs1154(el),cx0=W/2,cy0=H/2;let best=null,bs=1e18;
  const ov=(x,y)=>{let a=0,nm='';for(const o of obs){const ix=Math.min(x+w+M,o.r)-Math.max(x-M,o.l),iy=Math.min(y+h+M,o.b)-Math.max(y-M,o.t);if(ix>0&&iy>0){a+=ix*iy;nm=nm||o.n;}}return {a,nm};};
  const xs=[],ys=[];for(let x=M;x<=W-w-M+0.1;x+=6)xs.push(x);xs.push(Math.max(M,W-w-M),Math.max(M,(W-w)/2));for(let y=M;y<=H-h-M+0.1;y+=6)ys.push(y);ys.push(Math.max(M,H-h-M),Math.max(M,(H-h)/2));
  for(const x of xs)for(const y of ys){const o=ov(x,y),d=Math.hypot(x+w/2-cx0,y+h/2-cy0),sc=o.a*1000+d;if(sc<bs){bs=sc;best={x,y,a:o.a,nm:o.nm};}}
  if(best){el.style.left=Math.round(best.x+w/2)+'px';el.style.top=Math.round(best.y+h/2)+'px';}
  SA1154.pass=best&&!best.a?1:-1;SA1154.why=best&&best.a?best.nm:'';SA1154.n.move++;}catch(e){saErr1154(e);}}
setInterval(saPanel1154,100);
/* 빛이 곤충에 머물면 찾아요(실제 시간 — 느린 화면에서도 똑같이) */
let saT01154=0;
function saTick1154(){try{const t=saMs1154(),dt=saT01154?Math.min(200,t-saT01154):0;saT01154=t;const s=saPanS1154();if(!s||s.st!=='look'||paused()||!$('#sa1154p.on'))return;SA1154.n.tick++;
  const L=SA1154.lt;for(let i=0;i<s.kinds.length;i++){if(s.found[i])continue;const [x,y]=SAS1154[s.slots[i]];const on=Math.hypot(L.x-x,L.y-y)<SA_LR1154*0.6;
    s.lit[i]=on?s.lit[i]+dt:Math.max(0,s.lit[i]-dt*0.5);if(s.lit[i]>=SA1154.litMs){saFind1154(s,i);if(s.st!=='look')return;}}
  if(s.tw<0&&t-s.lastFind>SA1154.hintMs){let best=-1,bd=1e9;for(let i=0;i<s.kinds.length;i++){if(s.found[i])continue;const [x,y]=SAS1154[s.slots[i]],d=Math.hypot(L.x-x,L.y-y);if(d<bd){bd=d;best=i;}}if(best>=0){s.tw=best;SA1154.n.hint++;saPanel1154(true);}}}catch(e){saErr1154(e);}}
setInterval(saTick1154,60);
{const el=$('#sa1154p');let down=false;
  const pt=(e)=>{const sv=el.querySelector('.sv svg');if(!sv)return null;const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*SA_W1154,y:(e.clientY-r.top)/r.height*SA_H1154,in:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};};
  el.addEventListener('pointerdown',e=>{try{e.stopPropagation();const s=saPanS1154();if(!s)return;
    if(e.target.closest('button.x')){e.preventDefault();saReset1154(s);return;}
    const p=pt(e);if(p&&p.in&&s.st==='look'){e.preventDefault();down=true;try{el.setPointerCapture(e.pointerId);}catch(x){}saShine1154(p.x,p.y);}}catch(x){saErr1154(x);}});
  el.addEventListener('pointermove',e=>{try{e.stopPropagation();const s=saPanS1154();if(!s||s.st!=='look')return;if(!down&&e.pointerType!=='mouse')return;const p=pt(e);if(!p)return;if(!down&&!p.in)return;saShine1154(p.x,p.y);}catch(x){saErr1154(x);}});
  const up=e=>{down=false;e.stopPropagation();};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['touchstart','touchmove','touchend','mousedown','mouseup','wheel'])el.addEventListener(k,e=>e.stopPropagation());}
/* ---------- 나무 이름표 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="sa1154" role="group" aria-label="밤 수액 나무"><b></b><small></small></div>');
try{LB_OBS1144.push('#sa1154.on','#sa1154p.on');}catch(e){}
const _saV1154=new T.Vector3();
function saNear1154(o){o=o||{};let b=null,bd=1e9;for(const s of SA1154.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function saScr1154(s,h){_saV1154.set(s.P.x,s.P.y+(h||1),s.P.z).project(camera);if(_saV1154.z>1||_saV1154.z<-1)return null;
  const x=(_saV1154.x+1)/2*innerWidth,y=(1-_saV1154.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function saHide1154(el){el.classList.remove('on','tap');SA1154.lab=null;}
function saLabel1154(){const el=$('#sa1154');if(!el)return;try{if(!started||paused()||!saPlaceOk1154()||!SA1154.list.length||!isNight||saPanS1154())return saHide1154(el);
  let best=null,bd=1e9;for(const s of SA1154.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?10:24))continue;let p=null;for(const h of (s.done?[2.4,2.1,1.8]:d<4?[2.0,1.7,1.45]:[2.3,1.9]))if((p=saScr1154(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return saHide1154(el);const s=best.s,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent='🌳 수액 나무 ✓';Sm.textContent='찾은 곤충: '+s.kinds.map(k=>k.nm).join(' · ');}
  else if(best.d<SA_NEAR1154){st='tap';const fn=saFoundN1154(s);B.textContent=fn?`🔦 계속 비춰 보기 ${fn}/${SA_N1154}`:'🔦 손전등으로 비춰 보기';Sm.textContent='깜깜해서 잘 안 보여요. 누가 수액을 먹고 있을까요?';}
  else{st='far';B.textContent='🌳 수액 나무에 누가 왔을까?';Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5)el.style.left=Math.round(cx)+'px';
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const pl=lbPlace1144(el,{});SA1154.pass=pl.pass||0;if(pl.moved)SA1154.n.move++;
  if(!pl.ok){SA1154.hudHide++;SA1154.hidWhy='ob:'+pl.why;return saHide1154(el);}
  SA1154.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');saErr1154(e);}}
setInterval(saLabel1154,150);
{const el=$('#sa1154');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();SA1154.n.tap++;const nr=saNear1154({undone:true});if(nr&&nr.d<SA_NEAR1154+0.5){saOpen1154(nr.s);saLabel1154();}}catch(x){saErr1154(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="sa1154s">
#sa1154{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(30,34,52,.92);color:#fff4d6;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.3);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #e0a040;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#sa1154.on{display:block}#sa1154 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#sa1154 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#sa1154.tap{pointer-events:auto;cursor:pointer;border-color:#ffd060;background:rgba(40,44,66,.96);padding:7px 14px 8px;animation:sa1154p 1.4s ease-in-out infinite}#sa1154.tap b{font-size:17px}
#sa1154.ob{border-color:#9ee07a}
@keyframes sa1154p{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 0 rgba(255,208,96,.5)}50%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 7px rgba(255,208,96,0)}}
#sa1154p{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;background:rgba(28,32,50,.97);color:#fff4d6;border:2px solid #e0a040;border-radius:18px;padding:8px 8px 8px;box-shadow:0 4px 14px rgba(0,0,0,.35);width:330px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none}
#sa1154p.on{display:flex}
#sa1154p b{font:16px/1.2 'Jua',system-ui,sans-serif;padding:0 36px;min-height:19px}#sa1154p small{font:11px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:2px 0 5px;padding:0 34px;min-height:29px}
#sa1154p .x{position:absolute;right:3px;top:3px;width:38px;height:38px;border:0;background:none;color:#ffe0a0;font:20px/1 system-ui,sans-serif;cursor:pointer;border-radius:12px}
#sa1154p .sv{width:100%;border-radius:12px;overflow:hidden;touch-action:none;cursor:crosshair;background:#05070e}
#sa1154p .sv svg{display:block;width:100%;height:auto;touch-action:none}
#sa1154p .saStar{animation:sa1154tw .8s ease-in-out infinite}
@keyframes sa1154tw{0%,100%{opacity:.25}50%{opacity:1}}
#sa1154p .fd{display:flex;gap:6px;justify-content:center;margin-top:6px;width:100%}
#sa1154p .fd span{flex:1;display:flex;align-items:center;justify-content:center;gap:2px;min-height:26px;border-radius:10px;background:rgba(255,255,255,.08);font:11px/1.15 'Jua',system-ui,sans-serif;color:#c8c0a8;white-space:nowrap;overflow:hidden}
#sa1154p .fd span.f{background:rgba(158,224,122,.22);color:#e8ffd8}#sa1154p .fd svg{width:18px;height:24px;flex:none}
#sa1154p[data-st=ok]{border-color:#9ee07a}
@media (max-height:400px) and (min-width:520px){#sa1154p{width:296px;padding:5px 7px 6px}#sa1154p small{margin:1px 0 3px}#sa1154p .fd{margin-top:4px}}
@media (max-width:519px){#sa1154p{width:262px;padding:5px 6px 5px}#sa1154p b{font-size:15px;padding:0 38px 0 30px}#sa1154p small{font-size:10.5px;line-height:1.25;padding:0 32px;min-height:40px;margin:1px 0 4px}#sa1154p .sv{width:auto;align-self:center}#sa1154p .sv svg{width:auto;height:min(150px,max(100px,calc(100vh - 530px)))}#sa1154p .fd{display:none}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function saFriendTick1154(){try{if(typeof cmpPet198!=='function'||SA1154.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!saPlaceOk1154()||!isNight)return;const nr=saNear1154({undone:true});if(!nr||nr.d>24)return;
  const t=`${p.nm}: 저 나무에서 달콤한 냄새가 나! 손전등으로 누가 왔는지 비춰 볼까? 🔦`;
  if(cmpSay198(t,5)){SA1154.saidD=dstr();SA1154.n.say++;SA1154.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){saErr1154(e);}}
setInterval(saFriendTick1154,900);
A13('sa6',3,'수액 나무 탐정','밤 수액 나무를 손전등으로 비춰 곤충 6가지(넓적사슴벌레·장수풍뎅이·톱사슴벌레·흰점박이꽃무지·뒷날개나방·왕사슴벌레) 찾기',()=>saKinds1154(),SAK1154.length,{c:120,s:3},'수액 나무 탐정');
/* 길잡이 */
function saAim1154(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:saNear1154({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.85,Math.min(0.25,Math.atan2(P.y+1.5-camera.position.y,Math.max(0.5,nr.d))+0.05));return nr;}
{const _go1154=goGo1300;goGo1300=function(go){if(go==='sa1154'){$('#quest').classList.remove('on');G1300.go++;SA1154.n.go++;
  try{const nr=saAim1154();toast(nr?`🔦 저 앞 나무를 봐요! 약 ${Math.max(1,Math.round(nr.d))}m 앞에 수액 나무가 있어요`:'🔦 밤에 숲·물가에서 반짝이는 수액 나무를 찾아봐요',2.8);}catch(e){saErr1154(e);}return;}
  return _go1154.apply(this,arguments);};}
{const _g1154=goals1300;goals1300=function(){const G=_g1154.apply(this,arguments);try{
  if(saPlaceOk1154()&&isNight&&!saBonusToday1154()&&!G.some(g=>g.k==='sa1154')){const nr=saNear1154({undone:true});if(nr&&nr.d<45){const n=saToday1154();
    const it={k:'sa1154',t:`🔦 수액 나무 ${n}/${SA_GOAL1154}`,sub:`손전등으로 숨은 곤충 찾기 · 곤충 ${saKinds1154()}/${SAK1154.length}`,r:Math.min(0.99,n/SA_GOAL1154),rw:`🪙${SA_RW1154} ✨1`,btn:'수액 나무 찾기',go:'sa1154'};
    let i=-1;for(const k of ['cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){saErr1154(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{SA1154:{get:()=>SA1154,configurable:true},SAK1154:{value:SAK1154,configurable:true},SAS1154:{value:SAS1154,configurable:true},saSpawn1154:{value:saSpawn1154,configurable:true},saClear1154:{value:saClear1154,configurable:true},
  saFrame1154:{value:saFrame1154,configurable:true},saN1154:{value:saN1154,configurable:true},saKinds1154:{value:saKinds1154,configurable:true},saToday1154:{value:saToday1154,configurable:true},saNear1154:{value:saNear1154,configurable:true},
  saAim1154:{value:saAim1154,configurable:true},saLabel1154:{value:saLabel1154,configurable:true},saPanel1154:{value:saPanel1154,configurable:true},saOpen1154:{value:saOpen1154,configurable:true},saShine1154:{value:saShine1154,configurable:true},
  saFind1154:{value:saFind1154,configurable:true},saDone1154:{value:saDone1154,configurable:true},saTick1154:{value:saTick1154,configurable:true},saBugSvg1154:{value:saBugSvg1154,configurable:true},saObs1154:{value:()=>saObs1154(document.querySelector('#sa1154p')).map(o=>o.n+':'+[o.l,o.t,o.r,o.b].map(Math.round).join(',')),configurable:true},saPlacePan1154:{value:()=>saPlacePan1154(document.querySelector('#sa1154p')),configurable:true},
  goals1154:{value:()=>goals1300(),configurable:true},goGo1154:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
