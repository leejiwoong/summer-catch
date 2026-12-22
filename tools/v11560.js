/* ================= v1.156 물속 숨바꼭질 (장구애비·게아재비 찾기, C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 9~16m에 낙엽이 가라앉은 고인 물웅덩이가 생겨요(한 번에 하나).
   - 가까이 가면 이름표가 '🔍 물속 자세히 보기' 버튼이 돼요. 누르면 위에서 내려다본 물속 그림이 나오고,
     낙엽·나뭇가지·돌 사이에 물속 곤충 3마리가 똑같은 모습으로 숨어 있어요.
     가만히 보면 곤충만 가끔 꼼지락하고 꼬리 숨관 끝에 물결이 생겨요 → 움직인 걸 톡 누르면 '찾았다!'(새 놀이: 움직임 보고 찾기).
     낙엽을 누르면 '그냥 낙엽이에요', 두 번 틀리거나 오래 못 찾으면 노란 동그라미 힌트.
   - 곤충 6가지: 장구애비·게아재비·물자라·송장헤엄치개·물벌레, 아주 가끔 메추리장구애비.
   - 처음 보는 곤충이 있으면 🪙15, 오늘 물웅덩이 2곳이면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🔍 물속 숨바꼭질 n/2'·'물웅덩이 찾기', 업적 '물속 숨바꼭질 박사'(6가지).
   - 저장: 형식 v13 그대로. save.trk.jg1156 {k:{종류:처음 본 날},c:{종류:본 수},N,d,n,b,w(틀린 톡)}은 웅덩이 하나를 다 찾았을 때만 써요.
*/
const JG1156={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,pan:null,hudHide:0,hidWhy:'',why:'',fr:0,pass:0,hintMs:8000,
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,open:0,find:0,wrong:0,miss:0,hint:0,tap:0,move:0,pan:0,tick:0,cue:0}};
const JG_GOAL1156=2,JG_RW1156=30,JG_NEW1156=15,JG_NEAR1156=4.4,JG_OKMS1156=2400,JG_W1156=300,JG_H1156=170,JG_N1156=3,JG_HIT1156=24;
const JGK1156=[
  {id:'jang',nm:'장구애비',w:4,shape:'jang',look:'leaf',body:'#6a4a2a',edge:'#4a321c',sz:1.0,len:'몸 약 3~4cm(숨관 빼고)',fact:'꽁무니의 긴 숨관을 물 위로 내밀고 숨을 쉬어요. 낫 같은 앞다리로 지나가는 먹이를 덥석 잡아요.'},
  {id:'gea',nm:'게아재비',w:3,shape:'gea',look:'twig',body:'#7a6440',edge:'#56462c',sz:1.0,len:'몸 약 4~5cm(숨관 빼고)',fact:'나뭇가지처럼 가늘고 길어요. 물풀 사이에서 꼼짝 않고 기다리다 앞다리로 먹이를 잡아요.'},
  {id:'mulja',nm:'물자라',w:3,shape:'mulja',look:'pebble',body:'#6e6450',edge:'#4c4434',egg:'#e6dcae',sz:0.9,len:'몸 약 2cm',fact:'암컷이 수컷 등에 알을 낳으면, 수컷이 알이 깰 때까지 등에 업고 다니며 지켜요.'},
  {id:'song',nm:'송장헤엄치개',w:3,shape:'song',look:'leaf',body:'#8a7a58',edge:'#5e5238',sz:0.85,len:'몸 약 1.5cm',fact:'배를 위로 하고 거꾸로 누워 헤엄쳐요. 긴 뒷다리를 배의 노처럼 저어요.'},
  {id:'mulb',nm:'물벌레',w:2,shape:'mulb',look:'pebble',body:'#625a44',edge:'#3e3828',sz:0.75,len:'몸 약 1cm',fact:'바닥 진흙 속 작은 먹이를 먹는 작은 노린재예요. 등에 가는 가로줄 무늬가 있어요.'},
  {id:'mech',nm:'메추리장구애비',w:0,rare:1,shape:'jang',look:'leaf',body:'#8a6a44',edge:'#5e462a',sz:0.8,len:'몸 약 2cm(숨관 빼고)',fact:'장구애비보다 작고 둥글어요. 깨끗한 물에서만 살아서 만나기 어려운 귀한 곤충이에요.'}];
const JGI1156={};for(const k of JGK1156)JGI1156[k.id]=k;
/* 숨을 자리 12곳(4×3 격자) — 곤충 3 + 가짜(낙엽·가지·돌) 9 */
const JGS1156=[];for(let r=0;r<3;r++)for(let c=0;c<4;c++)JGS1156.push([42+c*72,30+r*55]);
const JG_LOOKN1156={leaf:'🍂 그냥 낙엽이에요',twig:'🪵 그냥 나뭇가지예요',pebble:'🪨 그냥 돌멩이예요'};
function jgErr1156(e){if(!JG1156.err){JG1156.err=String(e&&e.stack||e);console.warn('jg1156',e);}}
function jgRec1156(){try{const s=save.trk&&save.trk.jg1156;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function jgKinds1156(){const r=jgRec1156();if(!r||!r.k||typeof r.k!=='object')return 0;return JGK1156.filter(k=>r.k[k.id]).length;}
function jgN1156(){const r=jgRec1156();return (r&&+r.N)||0;}
function jgToday1156(){const r=jgRec1156();return r&&r.d===dstr()?(+r.n||0):0;}
function jgBonusToday1156(){const r=jgRec1156();return !!(r&&r.b===dstr());}
function jgKnown1156(id){const r=jgRec1156();return !!(r&&r.k&&r.k[id]);}
function jgPlaceOk1156(){try{return csPlaceOk1126();}catch(e){return false;}}
function jgMs1156(){return performance.now();}
function jgRnd1156(seed){let a=(seed*2654435761)>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
function jgPickKinds1156(o){if(o&&Array.isArray(o.kinds)&&o.kinds.length===JG_N1156&&o.kinds.every(k=>JGI1156[k]))return o.kinds.map(k=>JGI1156[k]);
  const out=[],rareP=jgKnown1156('mech')?0.07:jgN1156()>=4?0.2:0.1;if(Math.random()<rareP)out.push(JGI1156.mech);
  const pool=JGK1156.filter(k=>k.w&&!out.includes(k));while(out.length<JG_N1156&&pool.length){let tot=0;for(const k of pool)tot+=k.w;let r=Math.random()*tot,ix=0;for(let i=0;i<pool.length;i++){r-=pool[i].w;if(r<=0){ix=i;break;}}out.push(pool.splice(ix,1)[0]);}
  for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function jgPickSlots1156(o){if(o&&Array.isArray(o.slots)&&o.slots.length===JG_N1156&&o.slots.every(i=>JGS1156[i]))return o.slots.slice();const a=JGS1156.map((_,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  const out=[];for(const i of a){if(out.every(j=>Math.hypot(JGS1156[i][0]-JGS1156[j][0],JGS1156[i][1]-JGS1156[j][1])>80))out.push(i);if(out.length>=JG_N1156)break;}
  while(out.length<JG_N1156){for(const i of a)if(!out.includes(i)){out.push(i);break;}}return out;}
/* 곤충·가짜의 그림 자리(살짝 비뚤게, 웅덩이마다 다르게) */
function jgLayout1156(s){const rnd=jgRnd1156(s.id*97+13),pos=[],dec=[];const looks=s.kinds.map(k=>k.look);
  for(let i=0;i<JGS1156.length;i++){const [x0,y0]=JGS1156[i],x=x0+(rnd()-0.5)*14,y=y0+(rnd()-0.5)*10,a=Math.round((rnd()-0.5)*120);const bi=s.slots.indexOf(i);
    if(bi>=0)pos[bi]={x,y,a};else dec.push({x,y,a,t:null,c:Math.floor(rnd()*3),sc:0.85+rnd()*0.3});}
  /* 곤충마다 닮은 가짜가 2개 이상 있게 → 나머지는 섞어서 */
  let di=0;for(const L of looks)for(let k=0;k<2&&di<dec.length;k++)dec[di++].t=L;
  const all=['leaf','leaf','twig','pebble'];for(;di<dec.length;di++)dec[di].t=rnd()<0.6?looks[Math.floor(rnd()*looks.length)]:all[Math.floor(rnd()*all.length)];
  for(let i=dec.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));const t=dec[i].t;dec[i].t=dec[j].t;dec[j].t=t;}
  s.pos=pos;s.dec=dec;}
function jgGroundOk1156(x,z,R){try{if(!wsGroundOk1142(x,z,R))return false;for(const f of [()=>CP1152.list,()=>FG1150.list,()=>DF1144.list,()=>DB1146.list,()=>BW1148.list,()=>SA1154.list])try{for(const s of f())if(s.P&&Math.hypot(s.P.x-x,s.P.z-z)<R+(s.R||1)+3)return false;}catch(e){}return true;}catch(e){return true;}}
/* 다른 웅덩이·연못·나무도 이 물웅덩이를 피해요 */
{const _wg1156=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1156.apply(this,arguments))return false;try{for(const s of JG1156.list)if(Math.hypot(s.P.x-x,s.P.z-z)<(R||1)+s.R+2)return false;}catch(e){}return true;};}
/* ---------- 고인 물웅덩이(3D) ---------- */
function jgSpawn1156(o){o=o||{};try{if(!jgPlaceOk1156()&&!o.force)return null;if(JG1156.list.length>=(o.cap||1)&&!o.force)return null;
  const PR=o.R||R(1.3,1.6);let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist+PR:R(9,16),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(jgGroundOk1156(x,z,PR)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){JG1156.n.fail++;return null;}
  let wy=heightAt(P.x,P.z);for(let i=0;i<8;i++){const a=i*Math.PI/4;wy=Math.max(wy,heightAt(P.x+Math.cos(a)*PR,P.z+Math.sin(a)*PR));}P.y=wy+0.05;
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);const disc=wsMat1142('disc',()=>new T.CircleGeometry(1,32));
  const bank=new T.Mesh(disc,wsMat1142('bank',()=>new T.MeshLambertMaterial({color:0x4a3a26,polygonOffset:true,polygonOffsetFactor:-1})));bank.rotation.x=-Math.PI/2;bank.scale.setScalar(PR+0.3);bank.position.y=-0.012;grp.add(bank);
  const water=new T.Mesh(disc,wsMat1142('jg_water',()=>{const m=new T.MeshLambertMaterial({color:0x5e7a58,transparent:true,opacity:0.9,polygonOffset:true,polygonOffsetFactor:-2});m.emissive=new T.Color(0x1a2a18);return m;}));water.rotation.x=-Math.PI/2;water.scale.setScalar(PR);grp.add(water);
  const sky=new T.Mesh(disc,wsMat1142('sky',()=>new T.MeshBasicMaterial({color:0xcfe6f2,transparent:true,opacity:0.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})));sky.rotation.x=-Math.PI/2;sky.scale.set(PR*0.45,PR*0.28,1);sky.position.set(-PR*0.25,0.002,PR*0.3);grp.add(sky);
  const toMe=Math.atan2(player.z-P.z,player.x-P.x);
  {const root=new T.Group(),stn=[],gr=[],rd=[],lf=[];
    for(let i=0;i<9;i++){const a=i*0.72+R(0,0.4),r=PR+R(0.08,0.28);const st=new T.Mesh(wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)));st.scale.set(R(0.05,0.1),R(0.03,0.05),R(0.05,0.09));st.position.set(Math.cos(a)*r,0,Math.sin(a)*r);root.add(st);stn.push(st);}
    for(let i=0;i<12;i++){const a=R(0,6.28),r=PR+R(0.05,0.3),h=R(0.25,0.45);const b=new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1)));b.scale.set(0.014,h,0.014);b.position.set(Math.cos(a)*r,h/2-0.02,Math.sin(a)*r);b.rotation.set(R(-0.2,0.2),0,R(-0.25,0.25));root.add(b);gr.push(b);}
    const ra=toMe+Math.PI+R(-0.6,0.6);for(let i=0;i<7;i++){const a=ra+R(-0.5,0.5),r=PR*R(0.85,1.05),h=R(0.45,0.8);const b=new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1)));b.scale.set(0.018,h,0.018);b.position.set(Math.cos(a)*r,h/2-0.02,Math.sin(a)*r);b.rotation.set(R(-0.12,0.12),0,R(-0.15,0.15));root.add(b);rd.push(b);}
    /* 물에 가라앉은 낙엽(납작한 원 — 한 기하로) */
    for(let i=0;i<9;i++){const a=R(0,6.28),r=Math.sqrt(R(0.04,0.7))*PR;const m=new T.Mesh(wsMat1142('ball',()=>null));m.scale.set(R(0.06,0.1),0.006,R(0.1,0.15));m.position.set(Math.cos(a)*r,0.008,Math.sin(a)*r);m.rotation.y=R(0,3.14);root.add(m);lf.push(m);}
    const g1=wsMerge1142(stn,root),g2=wsMerge1142(gr,root),g3=wsMerge1142(rd,root),g4=wsMerge1142(lf,root);
    grp.add(new T.Mesh(g1,wsLam1142(0x8a7c68)));grp.add(new T.Mesh(g2,wsLam1142(0x5c8f3a)));grp.add(new T.Mesh(g3,wsLam1142(0x7a8a3a)));grp.add(new T.Mesh(g4,wsLam1142(0x6a4a26)));grp.userData.own=[g1,g2,g3,g4];}
  /* 가끔 생기는 작은 물결(누가 숨을 쉬나 봐요) */
  const ring=new T.Mesh(wsMat1142('jg_ringG',()=>new T.RingGeometry(0.82,1,24)),new T.MeshBasicMaterial({color:0xe8f4f0,transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=0.012;grp.add(ring);
  const kinds=jgPickKinds1156(o),slots=jgPickSlots1156(o);
  const s={id:++JG1156.id,P,R:PR,grp,ring,ringT:0,kinds,slots,found:kinds.map(()=>false),done:false,born:now,st:'idle',untilMs:0,lastFind:0,t0:0,tw:-1,say:null,wrong:0,wrongNow:0,shake:-1,shakeUntil:0,dmin:1e9};
  jgLayout1156(s);
  scene.add(grp);JG1156.list.push(s);JG1156.n.spawn++;return s;}catch(e){jgErr1156(e);return null;}}
function jgFoundN1156(s){return s.found.filter(Boolean).length;}
function jgDrop1156(s){try{scene.remove(s.grp);for(const g of (s.grp.userData.own||[]))g.dispose();if(s.ring)s.ring.material.dispose();}catch(e){}const i=JG1156.list.indexOf(s);if(i>=0)JG1156.list.splice(i,1);jgPanel1156(true);}
function jgClear1156(){for(const s of JG1156.list.slice())jgDrop1156(s);JG1156.next=0;}
function jgRecFix1156(){const td=dstr(),o=jgRec1156()||{k:{},c:{},N:0,n:0,w:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.jg1156=o;return o;}
function jgOpen1156(s){try{if(!s||s.done||paused())return false;if(s.st==='look')return false;s.st='look';s.lastFind=jgMs1156();s.t0=jgMs1156();s.say=null;s.wrongNow=0;JG1156.n.open++;JG1156.last='open';jgPanel1156(true);return true;}catch(e){jgErr1156(e);return false;}}
function jgReset1156(s){if(!s.done){s.st='idle';}else s.st='done';jgPanel1156(true);}
function jgFind1156(s,i){if(!s||s.found[i])return null;s.found[i]=true;s.lastFind=jgMs1156();s.wrongNow=0;if(s.tw===i)s.tw=-1;JG1156.n.find++;const K=s.kinds[i];s.say={i,until:jgMs1156()+2600};
  try{sfx(jgFoundN1156(s)>=JG_N1156?'rare':'ok');}catch(e){}
  if(jgFoundN1156(s)>=JG_N1156){s.st='ok';s.untilMs=jgMs1156()+JG_OKMS1156;s.say=null;jgDone1156(s);}
  jgPanel1156(true);return K;}
/* 그림 좌표(x,y)를 톡: 곤충이면 찾음, 가짜면 '그냥 낙엽이에요' */
function jgTap1156(s,x,y){try{if(!s||s.st!=='look')return null;JG1156.n.tap++;
  let bi=-1,bd=1e9;for(let i=0;i<s.kinds.length;i++){const p=s.pos[i],d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;bi=i;}}
  if(bi>=0&&bd<JG_HIT1156){if(s.found[bi])return 'again';jgFind1156(s,bi);return 'find';}
  let di=-1,dd=1e9;for(let i=0;i<s.dec.length;i++){const p=s.dec[i],d=Math.hypot(p.x-x,p.y-y);if(d<dd){dd=d;di=i;}}
  if(di>=0&&dd<JG_HIT1156){s.wrong++;s.wrongNow++;JG1156.n.wrong++;s.shake=di;s.shakeUntil=jgMs1156()+650;s.say={w:di,until:jgMs1156()+1800};try{sfx('miss');}catch(e){}
    if(s.wrongNow>=2&&s.tw<0)jgHint1156(s);jgPanel1156(true);return 'wrong';}
  JG1156.n.miss++;return 'miss';}catch(e){jgErr1156(e);return null;}}
function jgHint1156(s){let best=-1;for(let i=0;i<s.kinds.length;i++)if(!s.found[i]){best=i;break;}if(best>=0){s.tw=best;JG1156.n.hint++;jgPanel1156(true);}return best;}
function jgDone1156(s){if(s.done)return;s.done=true;JG1156.n.done++;const o=jgRecFix1156(),td=dstr();let nw=0;
  for(const K of s.kinds){if(!o.k[K.id]){o.k[K.id]=td;nw++;JG1156.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;}
  o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;o.w=(+o.w||0)+s.wrong;const kinds=jgKinds1156();let c=nw?JG_NEW1156:0,sd=0;
  let msg=nw?`🔍 물속에서 찾았어요: ${s.kinds.map(k=>k.nm).join('·')} 🪙${JG_NEW1156} · 곤충 ${kinds}/${JGK1156.length}`:`🔍 물속 숨은 곤충을 다 찾았어요 · 오늘 ${Math.min(o.n,JG_GOAL1156)}/${JG_GOAL1156}`;
  if(o.n>=JG_GOAL1156&&o.b!==td){o.b=td;JG1156.n.bonus++;c+=JG_RW1156;sd=1;msg=`🔍 오늘 물웅덩이 ${JG_GOAL1156}곳에서 숨바꼭질을 다 했어요! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  toast(msg,nw||sd?3:2);JG1156.last=msg;JG1156.next=Math.max(JG1156.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('jg1156','🪲 장구애비·게아재비 같은 물속 노린재는 낙엽이나 나뭇가지처럼 생겨서 숨기 좋아요. 꼬리 끝 숨관을 물 위로 내밀고 숨을 쉬어요!');}catch(e){}},3400);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function jgFrame1156(dt){try{JG1156.fr++;if(!started)return;const ok=jgPlaceOk1156();
  if(JG1156.reg!==(REG&&REG.id)){JG1156.reg=REG&&REG.id;JG1156.next=now+R(40,70);}
  if(ok&&!isNight&&!JG1156.noAuto&&now>JG1156.next&&!JG1156.list.length){const s=jgSpawn1156();JG1156.next=now+(s?R(90,150):10);}
  const P0=paused(),ms=jgMs1156();
  for(const s of JG1156.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){jgDrop1156(s);continue;}
    s.grp.visible=ok;if(!ok){if(s.st==='look')jgReset1156(s);if(s.st==='ok')s.st='done';continue;}
    if(s.st==='look'&&(P0||d>JG_NEAR1156+3))jgReset1156(s);
    if(s.st==='ok'&&(ms>s.untilMs||P0||d>JG_NEAR1156+6)){s.st='done';jgPanel1156(true);}
    if(d<40&&s.ring&&!s.done){const ph=((ms+s.id*700)%2600)/2600;if(ph<0.05&&ms-s.ringT>1500){s.ringT=ms;const a=(s.id*1.7+ms/977)%6.28,r=s.R*0.45;s.ring.position.x=Math.cos(a)*r;s.ring.position.z=Math.sin(a)*r;}
      const k=(ms-s.ringT)/1100;if(k<1){s.ring.scale.setScalar(0.04+k*0.22);s.ring.material.opacity=0.7*(1-k);}else s.ring.material.opacity=0;}
    else if(s.ring)s.ring.material.opacity=0;}}catch(e){jgErr1156(e);}}
{const _uf1156=updFx;updFx=function(dt,t){const o=_uf1156.apply(this,arguments);jgFrame1156(dt);return o;};}
{const _br1156=buildRegion;buildRegion=function(){jgClear1156();JG1156.reg=null;return _br1156.apply(this,arguments);};}
/* ---------- 물속 곤충 그림(위에서 본 모습, 머리 = 위쪽, 0,0 가운데, 길이 약 36) ---------- */
function jgTube1156(K){return K.shape==='jang'||K.shape==='gea';}
function jgBugSvg1156(K){const b=K.body,e=K.edge;let s='';const lg=(pts,w)=>`<path d="${pts}" stroke="${e}" stroke-width="${w||1.4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(K.shape==='jang'){s+=lg('M-6 -8 Q-13 -12 -12 -20 L-9 -18 M6 -8 Q13 -12 12 -20 L9 -18',2.2)+lg('M-8 0 L-15 4 L-17 10 M8 0 L15 4 L17 10 M-7 7 L-14 13 L-15 20 M7 7 L14 13 L15 20')+
    `<path d="M-1 15 L-1.5 31 M1 15 L1.5 31" stroke="${e}" stroke-width="1.3" stroke-linecap="round"/><path d="M0 -14 L-4 -9 L4 -9 Z" fill="${b}" stroke="${e}" stroke-width="1"/><ellipse cx="0" cy="3" rx="9" ry="13" fill="${b}" stroke="${e}" stroke-width="1.2"/><path d="M0 -8 L0 15" stroke="${e}" stroke-width="1" opacity=".7"/>`;}
  else if(K.shape==='gea'){s+=lg('M-1.5 -12 L-6 -18 L-4 -25 M1.5 -12 L6 -18 L4 -25',1.8)+lg('M-2 -2 L-12 6 L-16 16 M2 -2 L12 6 L16 16 M-2 6 L-10 16 L-12 26 M2 6 L10 16 L12 26',1.1)+
    `<path d="M-0.8 14 L-1 31 M0.8 14 L1 31" stroke="${e}" stroke-width="1.1" stroke-linecap="round"/><rect x="-2.6" y="-16" width="5.2" height="31" rx="2.4" fill="${b}" stroke="${e}" stroke-width="1"/><circle cx="-2" cy="-15" r="1.3" fill="${e}"/><circle cx="2" cy="-15" r="1.3" fill="${e}"/>`;}
  else if(K.shape==='mulja'){s+=lg('M-6 -7 Q-11 -11 -10 -16 M6 -7 Q11 -11 10 -16',1.8)+lg('M-9 0 L-15 3 M9 0 L15 3')+`<path d="M-8 8 L-17 13 L-15 16 Z M8 8 L17 13 L15 16 Z" fill="${e}"/>`+
    `<path d="M0 -14 L-5 -9 L5 -9 Z" fill="${b}" stroke="${e}" stroke-width="1"/><ellipse cx="0" cy="3" rx="10" ry="12.5" fill="${b}" stroke="${e}" stroke-width="1.2"/>`;
    for(let r=0;r<4;r++)for(let c=0;c<4;c++){const x=-5.4+c*3.6,y=-3+r*3.8;if(Math.abs(x)+Math.abs(y-2.6)>11)continue;s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" fill="${K.egg}" stroke="${e}" stroke-width=".5"/>`;}}
  else if(K.shape==='song'){s+=lg('M-4 -6 L-9 -10 M4 -6 L9 -10 M-5 -1 L-11 2 M5 -1 L11 2',1.2)+lg('M-5 4 L-17 12 L-22 22 M5 4 L17 12 L22 22',2)+`<path d="M-17 12 l-3 -2 M-19 16 l-3 -1 M17 12 l3 -2 M19 16 l3 -1" stroke="${e}" stroke-width=".8"/>`+
    `<path d="M0 -14 C8 -12 8 6 0 18 C-8 6 -8 -12 0 -14 Z" fill="${b}" stroke="${e}" stroke-width="1.1"/><path d="M0 -12 L0 16" stroke="${e}" stroke-width="1.4"/><circle cx="-3.6" cy="-11" r="2" fill="#7a3020"/><circle cx="3.6" cy="-11" r="2" fill="#7a3020"/>`;}
  else{s+=lg('M-4 -4 L-9 -7 M4 -4 L9 -7',1)+lg('M-5 3 L-14 9 L-17 15 M5 3 L14 9 L17 15',1.8)+`<ellipse cx="0" cy="1" rx="7" ry="10.5" fill="${b}" stroke="${e}" stroke-width="1"/>`;
    for(let y=-4;y<=9;y+=2.6)s+=`<path d="M${-Math.sqrt(Math.max(0,49*(1-((y-1)/10.5)**2))).toFixed(1)} ${y.toFixed(1)} L${Math.sqrt(Math.max(0,49*(1-((y-1)/10.5)**2))).toFixed(1)} ${y.toFixed(1)}" stroke="${e}" stroke-width=".7"/>`;
    s+=`<path d="M0 -12 L-4 -8 L4 -8 Z" fill="${b}" stroke="${e}" stroke-width=".8"/>`;}
  return `<g transform="scale(${(K.sz*1.05).toFixed(2)})">${s}</g>`;}
function jgDecSvg1156(d){const LC=['#6a4a2a','#7a5630','#5e4426'],TC=['#7a6440','#6a5638','#836c46'],PC=['#6e6656','#625c4e','#78705e'];
  if(d.t==='leaf'){const c=LC[d.c];return `<g transform="scale(${d.sc.toFixed(2)})"><path d="M0 -15 C10 -8 10 7 0 15 C-10 7 -10 -8 0 -15Z" fill="${c}" stroke="#4a321c" stroke-width="1.1"/><path d="M0 -12 L0 15 M0 -3 L-5 -7 M0 3 L5 -1 M0 8 L-4 5" stroke="#4a321c" stroke-width=".8" opacity=".8"/><path d="M0 15 L0 26" stroke="#4a321c" stroke-width="1.3" stroke-linecap="round"/></g>`;}
  if(d.t==='twig'){const c=TC[d.c];return `<g transform="scale(${d.sc.toFixed(2)})"><rect x="-2.4" y="-17" width="4.8" height="34" rx="2.2" fill="${c}" stroke="#56462c" stroke-width="1"/><path d="M1.5 -4 L9 -12 M-1.5 8 L-8 14" stroke="#56462c" stroke-width="1.6" stroke-linecap="round"/><path d="M0 17 L0 28" stroke="#56462c" stroke-width="1.1"/></g>`;}
  const c=PC[d.c];return `<g transform="scale(${d.sc.toFixed(2)})"><ellipse cx="0" cy="2" rx="10" ry="12" fill="${c}" stroke="#4c4434" stroke-width="1.2"/><ellipse cx="-3" cy="-3" rx="3" ry="4" fill="#fff" opacity=".12"/></g>`;}
function jgBed1156(s){const rnd=jgRnd1156(s.id*31+7);let h=`<rect width="${JG_W1156}" height="${JG_H1156}" fill="#4c5e3e"/>`;
  for(let i=0;i<9;i++)h+=`<ellipse cx="${(rnd()*300).toFixed(0)}" cy="${(rnd()*170).toFixed(0)}" rx="${(20+rnd()*30).toFixed(0)}" ry="${(10+rnd()*16).toFixed(0)}" fill="${i%2?'#566a44':'#44543a'}" opacity=".7"/>`;
  for(const [x,y] of [[8,20],[292,150],[10,160],[290,12]])for(let k=0;k<4;k++)h+=`<path d="M${x} ${y} q${(k-1.5)*8} -10 ${(k-1.5)*12} -22" stroke="#5c8f3a" stroke-width="2.4" fill="none" opacity=".8" transform="rotate(${y>80?180:0} ${x} ${y})"/>`;
  return h;}
function jgWaterTop1156(){let h=`<rect class="jgTint" width="${JG_W1156}" height="${JG_H1156}" fill="#7a9a7a" opacity=".26"/>`;
  for(let i=0;i<7;i++){const y=12+i*24;h+=`<path d="M-10 ${y} C40 ${y-8} 80 ${y+8} 130 ${y} S220 ${y-8} 310 ${y+2}" stroke="#e8f4d8" stroke-width="1.2" fill="none" opacity=".14"/>`;}
  return h;}
function jgSvg1156(s){let dec='',bugs='';
  s.dec.forEach((d,i)=>{dec+=`<g class="jgD" data-i="${i}" transform="translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${d.a})"><g class="jgW">${jgDecSvg1156(d)}</g></g>`;});
  s.kinds.forEach((K,i)=>{const p=s.pos[i],ry=jgTube1156(K)?31*K.sz*1.05:2;bugs+=`<g class="jgB" data-i="${i}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.a})"><g class="jgW">${jgBugSvg1156(K)}</g><circle class="jgRp" cx="0" cy="${ry.toFixed(1)}" r="7" fill="none" stroke="#f4fff0" stroke-width="1.6"/></g>`;});
  return `<svg viewBox="0 0 ${JG_W1156} ${JG_H1156}" aria-hidden="true">${jgBed1156(s)}<g class="jgDs">${dec}</g><g class="jgBs">${bugs}</g>${jgWaterTop1156()}<g class="jgFl"></g><g class="jgTw"></g></svg>`;}
document.body.insertAdjacentHTML('beforeend','<div id="jg1156p" role="dialog" aria-label="물속 숨은 곤충 찾기"><button type="button" class="x" aria-label="닫기">✕</button><b></b><small></small><div class="sv"></div><div class="fd"></div></div>');
function jgPanS1156(){for(const s of JG1156.list)if(s.st==='look'||s.st==='ok')return s;return null;}
function jgPanel1156(force){const el=$('#jg1156p');if(!el)return;try{const s=jgPanS1156();
  if(!s||!started||paused()){if(el.classList.contains('on')){el.classList.remove('on');JG1156.pan=null;}return;}
  const ms=jgMs1156(),sy=s.say&&ms<s.say.until?s.say:null,say=sy&&sy.i!=null?sy.i:-1,sw=sy&&sy.w!=null?sy.w:-1;
  const key=s.id+'|'+s.st+'|'+s.found.join('')+'|'+say+'|'+sw+'|'+s.wrong+'|'+s.tw+'|'+innerWidth+'x'+innerHeight;
  if(force||el.dataset.k!==key||!el.classList.contains('on')){el.dataset.k=key;JG1156.n.pan++;
    const B=el.querySelector('b'),Sm=el.querySelector('small'),V=el.querySelector('.sv'),F=el.querySelector('.fd'),fn=jgFoundN1156(s);
    if(V.dataset.id!==String(s.id)){V.dataset.id=String(s.id);V.innerHTML=jgSvg1156(s);}
    const fl=V.querySelector('.jgFl'),tw=V.querySelector('.jgTw');
    if(fl){let h='';for(let i=0;i<s.kinds.length;i++)if(s.found[i]){const p=s.pos[i],x=p.x,y=p.y;h+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="23" fill="#f4ffe0" opacity=".25"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${p.a})">${jgBugSvg1156(s.kinds[i])}</g><circle class="jgOk" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="21" fill="none" stroke="#9ee07a" stroke-width="2.4"/><text x="${(x<80?x-22:x>220?x+22:x).toFixed(1)}" y="${(y>110?y-26:y+36).toFixed(1)}" text-anchor="${x<80?'start':x>220?'end':'middle'}" font-size="14" font-family="Jua,system-ui,sans-serif" fill="#f4ffe8" stroke="#10140c" stroke-width="3" paint-order="stroke">${s.kinds[i].nm}</text>`;}fl.innerHTML=h;}
    if(tw){let h='';if(s.tw>=0&&!s.found[s.tw]&&s.st==='look'){const p=s.pos[s.tw];h=`<circle class="jgHt" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="27" fill="none" stroke="#ffe066" stroke-width="2.6" stroke-dasharray="6 4"/>`;}tw.innerHTML=h;}
    F.innerHTML=s.kinds.map((K,i)=>s.found[i]?`<span class="f" data-i="${i}"><svg viewBox="-20 -18 40 52" aria-hidden="true">${jgBugSvg1156(K)}</svg>${K.nm}</span>`:`<span data-i="${i}">❓</span>`).join('');
    el.dataset.st=s.st;
    if(s.st==='ok'){B.textContent='🎉 다 찾았어요!';Sm.textContent=`물속 곤충 ${JG_N1156}마리가 낙엽 사이에 숨어 있었어요`;}
    else if(say>=0){const K=s.kinds[say];B.textContent=`🔍 ${K.nm} 찾았다! (${fn}/${JG_N1156})`;Sm.textContent=K.fact;}
    else if(sw>=0){const d=s.dec[sw];B.textContent=JG_LOOKN1156[d&&d.t]||'그냥 낙엽이에요';Sm.textContent=s.tw>=0?'노란 동그라미 안을 잘 봐요. 꼼지락 움직이는 게 있어요':'가만히 지켜봐요. 진짜 곤충은 가끔 꼼지락하고 물결이 생겨요';}
    else if(s.tw>=0){B.textContent='✨ 저기 물결이 자꾸 생겨요';Sm.textContent='노란 동그라미 안에서 움직이는 걸 톡 눌러 봐요';}
    else{B.textContent=`🔍 물속 숨은 곤충 찾기 ${fn}/${JG_N1156}`;Sm.textContent=fn?'아직 더 숨어 있어요. 가만히 지켜봐요':'낙엽·가지·돌 사이에 곤충이 숨었어요. 꼼지락 움직이는 걸 톡!';}
    const wasOn=el.classList.contains('on'),pk=s.id+'|'+innerWidth+'x'+innerHeight;el.classList.add('on');
    if(!wasOn||el.dataset.pk!==pk){el.dataset.pk=pk;jgFit1156(el);}}
  JG1156.pan={id:s.id,st:s.st,found:s.found.slice(),tw:s.tw,say,sw,wrong:s.wrong};}catch(e){jgErr1156(e);}}
/* 창 자리: v1.154와 같은 격자 방식(버튼·지도·조이스틱을 하나도 안 가리는 곳 중 화면 가운데에 가장 가까운 곳) */
function jgPlacePan1156(el){try{const r0=el.getBoundingClientRect(),w=r0.width,h=r0.height,W=innerWidth,H=innerHeight,M=4,obs=saObs1154(el),cx0=W/2,cy0=H/2;let best=null,bs=1e18;
  const ov=(x,y)=>{let a=0,nm='';for(const o of obs){const ix=Math.min(x+w+M,o.r)-Math.max(x-M,o.l),iy=Math.min(y+h+M,o.b)-Math.max(y-M,o.t);if(ix>0&&iy>0){a+=ix*iy;nm=nm||o.n;}}return {a,nm};};
  const xs=[],ys=[];for(let x=M;x<=W-w-M+0.1;x+=6)xs.push(x);xs.push(Math.max(M,W-w-M),Math.max(M,(W-w)/2));for(let y=M;y<=H-h-M+0.1;y+=6)ys.push(y);ys.push(Math.max(M,H-h-M),Math.max(M,(H-h)/2));
  for(const x of xs)for(const y of ys){const o=ov(x,y),d=Math.hypot(x+w/2-cx0,y+h/2-cy0),sc=o.a*1000+d;if(sc<bs){bs=sc;best={x,y,a:o.a,nm:o.nm};}}
  if(best){el.style.left=Math.round(best.x+w/2)+'px';el.style.top=Math.round(best.y+h/2)+'px';}
  JG1156.pass=best&&!best.a?1:-1;JG1156.why=best&&best.a?best.nm:'';JG1156.n.move++;}catch(e){jgErr1156(e);}}
/* 세로 폰에서 안 겹치는 자리가 없으면 그림을 조금씩 줄여 다시 찾아요(142 → 126 → 112 → 100px) */
function jgFit1156(el){const sv=el.querySelector('.sv svg');const hs=innerWidth<=519?['',126,112,100]:[''];
  for(const h of hs){if(sv)sv.style.height=h===''?'':h+'px';el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';jgPlacePan1156(el);if(JG1156.pass===1)break;}
  JG1156.fitH=sv?sv.style.height||'css':'';}
setInterval(jgPanel1156,100);
/* 꼼지락 신호(실제 시간): 곤충마다 다른 박자로 0.7초씩 움직이고 숨관 끝에 물결. 힌트 받은 곤충은 더 자주 */
function jgCueOn1156(s,i,t){if(s.found[i])return false;const per=s.tw===i?1100:2300+i*450,off=i*800+(s.id*131)%600;return ((t-s.t0+off)%per)<700;}
function jgTick1156(){try{const t=jgMs1156(),s=jgPanS1156(),el=$('#jg1156p.on');if(!s||!el||s.st!=='look'||paused())return;JG1156.n.tick++;
  for(const g of el.querySelectorAll('.jgB')){const i=+g.dataset.i,on=jgCueOn1156(s,i,t);if(on!==g.classList.contains('mv')){g.classList.toggle('mv',on);if(on)JG1156.n.cue++;}}
  for(const g of el.querySelectorAll('.jgD')){const on=+g.dataset.i===s.shake&&t<s.shakeUntil;if(on!==g.classList.contains('no'))g.classList.toggle('no',on);}
  if(s.tw<0&&t-s.lastFind>JG1156.hintMs)jgHint1156(s);}catch(e){jgErr1156(e);}}
setInterval(jgTick1156,60);
{const el=$('#jg1156p');
  const pt=(e)=>{const sv=el.querySelector('.sv svg');if(!sv)return null;const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*JG_W1156,y:(e.clientY-r.top)/r.height*JG_H1156,in:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};};
  el.addEventListener('pointerdown',e=>{try{e.stopPropagation();const s=jgPanS1156();if(!s)return;
    if(e.target.closest('button.x')){e.preventDefault();jgReset1156(s);return;}
    const p=pt(e);if(p&&p.in&&s.st==='look'){e.preventDefault();jgTap1156(s,p.x,p.y);}}catch(x){jgErr1156(x);}});
  for(const k of ['pointermove','pointerup','pointercancel'])el.addEventListener(k,e=>e.stopPropagation());
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['touchstart','touchmove','touchend','mousedown','mouseup','wheel'])el.addEventListener(k,e=>e.stopPropagation());}
/* ---------- 물웅덩이 이름표 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="jg1156" role="group" aria-label="물속 숨바꼭질 웅덩이"><b></b><small></small></div>');
try{LB_OBS1144.push('#jg1156.on','#jg1156p.on');}catch(e){}
const _jgV1156=new T.Vector3();
function jgNear1156(o){o=o||{};let b=null,bd=1e9;for(const s of JG1156.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function jgScr1156(s,h){_jgV1156.set(s.P.x,s.P.y+(h||1),s.P.z).project(camera);if(_jgV1156.z>1||_jgV1156.z<-1)return null;
  const x=(_jgV1156.x+1)/2*innerWidth,y=(1-_jgV1156.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function jgHide1156(el){el.classList.remove('on','tap');JG1156.lab=null;}
function jgLabel1156(){const el=$('#jg1156');if(!el)return;try{if(!started||paused()||!jgPlaceOk1156()||!JG1156.list.length||jgPanS1156())return jgHide1156(el);
  let best=null,bd=1e9;for(const s of JG1156.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?10:24))continue;let p=null;for(const h of (s.done?[1.0,0.7,0.45]:d<JG_NEAR1156?[0.9,0.6,0.35]:[1.1,0.7]))if((p=jgScr1156(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return jgHide1156(el);const s=best.s,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent='🌿 물웅덩이 ✓';Sm.textContent='찾은 곤충: '+s.kinds.map(k=>k.nm).join(' · ');}
  else if(best.d<JG_NEAR1156){st='tap';const fn=jgFoundN1156(s);B.textContent=fn?`🔍 계속 찾기 ${fn}/${JG_N1156}`:'🔍 물속 자세히 보기';Sm.textContent='낙엽 사이에 누가 숨어 있을까요?';}
  else{st='far';B.textContent='🌿 고인 물에 누가 숨었을까?';Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5)el.style.left=Math.round(cx)+'px';
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const pl=lbPlace1144(el,{});JG1156.pass=pl.pass||0;if(pl.moved)JG1156.n.move++;
  if(!pl.ok){JG1156.hudHide++;JG1156.hidWhy='ob:'+pl.why;return jgHide1156(el);}
  JG1156.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');jgErr1156(e);}}
setInterval(jgLabel1156,150);
{const el=$('#jg1156');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();JG1156.n.tap++;const nr=jgNear1156({undone:true});if(nr&&nr.d<JG_NEAR1156+0.5){jgOpen1156(nr.s);jgLabel1156();}}catch(x){jgErr1156(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="jg1156s">
#jg1156{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(22,48,40,.92);color:#f0ffe8;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.3);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #6ac0a0;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#jg1156.on{display:block}#jg1156 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#jg1156 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#jg1156.tap{pointer-events:auto;cursor:pointer;border-color:#ffd060;background:rgba(26,58,48,.96);padding:7px 14px 8px;animation:jg1156p 1.4s ease-in-out infinite}#jg1156.tap b{font-size:17px}
#jg1156.ob{border-color:#9ee07a}
@keyframes jg1156p{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 0 rgba(255,208,96,.5)}50%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 7px rgba(255,208,96,0)}}
#jg1156p{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;background:rgba(20,42,36,.97);color:#f0ffe8;border:2px solid #6ac0a0;border-radius:18px;padding:8px 8px 8px;box-shadow:0 4px 14px rgba(0,0,0,.35);width:330px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none}
#jg1156p.on{display:flex}
#jg1156p b{font:16px/1.2 'Jua',system-ui,sans-serif;padding:0 36px;min-height:19px}#jg1156p small{font:11px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:2px 0 5px;padding:0 34px;min-height:29px}
#jg1156p .x{position:absolute;right:3px;top:3px;width:38px;height:38px;border:0;background:none;color:#c8f0d8;font:20px/1 system-ui,sans-serif;cursor:pointer;border-radius:12px}
#jg1156p .sv{width:100%;border-radius:12px;overflow:hidden;touch-action:none;cursor:pointer;background:#2a3a2a}
#jg1156p .sv svg{display:block;width:100%;height:auto;touch-action:none}
#jg1156p .jgW,#jg1156p .jgRp{transform-box:fill-box;transform-origin:center}
#jg1156p .jgRp{opacity:0}
#jg1156p .jgB.mv .jgW{animation:jg1156w .7s ease-in-out}
#jg1156p .jgB.mv .jgRp{animation:jg1156r .7s ease-out}
#jg1156p .jgD.no .jgW{animation:jg1156n .6s ease-in-out}
#jg1156p .jgHt{animation:jg1156h 1s ease-in-out infinite}
@keyframes jg1156w{0%,100%{transform:none}30%{transform:rotate(9deg) translate(1px,-2px)}65%{transform:rotate(-7deg) translate(-1px,1px)}}
@keyframes jg1156r{0%{opacity:.95;transform:scale(.3)}100%{opacity:0;transform:scale(1.9)}}
@keyframes jg1156n{0%,100%{transform:none}25%{transform:translateX(-3px)}50%{transform:translateX(3px)}75%{transform:translateX(-2px)}}
@keyframes jg1156h{0%,100%{opacity:.35}50%{opacity:1}}
#jg1156p .fd{display:flex;gap:6px;justify-content:center;margin-top:6px;width:100%}
#jg1156p .fd span{flex:1;display:flex;align-items:center;justify-content:center;gap:2px;min-height:26px;border-radius:10px;background:rgba(255,255,255,.08);font:11px/1.15 'Jua',system-ui,sans-serif;color:#c0d0c0;white-space:nowrap;overflow:hidden}
#jg1156p .fd span.f{background:rgba(158,224,122,.22);color:#e8ffd8}#jg1156p .fd svg{width:18px;height:24px;flex:none}
#jg1156p[data-st=ok]{border-color:#9ee07a}
@media (max-height:400px) and (min-width:520px){#jg1156p{width:296px;padding:5px 7px 6px}#jg1156p small{margin:1px 0 3px}#jg1156p .fd{margin-top:4px}}
@media (max-width:519px){#jg1156p{width:262px;padding:5px 6px 5px}#jg1156p b{font-size:15px;padding:0 38px 0 30px}#jg1156p small{font-size:10.5px;line-height:1.25;padding:0 32px;min-height:40px;margin:1px 0 4px}#jg1156p .sv{width:auto;align-self:center}#jg1156p .sv svg{width:auto;height:min(142px,max(100px,calc(100vh - 480px)))}#jg1156p .fd{display:none}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function jgFriendTick1156(){try{if(typeof cmpPet198!=='function'||JG1156.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!jgPlaceOk1156())return;const nr=jgNear1156({undone:true});if(!nr||nr.d>24)return;
  const t=`${p.nm}: 저 물웅덩이 낙엽이 방금 꼼지락했어! 누가 숨어 있나 볼까? 🔍`;
  if(cmpSay198(t,5)){JG1156.saidD=dstr();JG1156.n.say++;JG1156.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){jgErr1156(e);}}
setInterval(jgFriendTick1156,900);
A13('jg6',3,'물속 숨바꼭질 박사','물웅덩이에서 움직임을 보고 물속 곤충 6가지(장구애비·게아재비·물자라·송장헤엄치개·물벌레·메추리장구애비) 찾기',()=>jgKinds1156(),JGK1156.length,{c:120,s:3},'물속 숨바꼭질 박사');
/* 길잡이 */
function jgAim1156(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:jgNear1156({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.85,Math.min(0.25,Math.atan2(P.y+0.1-camera.position.y,Math.max(0.5,nr.d))+0.05));return nr;}
{const _go1156=goGo1300;goGo1300=function(go){if(go==='jg1156'){$('#quest').classList.remove('on');G1300.go++;JG1156.n.go++;
  try{const nr=jgAim1156();toast(nr?`🔍 저 앞 물웅덩이를 봐요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요`:'🔍 낮에 숲·물가에서 낙엽이 가라앉은 물웅덩이를 찾아봐요',2.8);}catch(e){jgErr1156(e);}return;}
  return _go1156.apply(this,arguments);};}
{const _g1156=goals1300;goals1300=function(){const G=_g1156.apply(this,arguments);try{
  if(jgPlaceOk1156()&&!jgBonusToday1156()&&!G.some(g=>g.k==='jg1156')){const nr=jgNear1156({undone:true});if(nr&&nr.d<45){const n=jgToday1156();
    const it={k:'jg1156',t:`🔍 물속 숨바꼭질 ${n}/${JG_GOAL1156}`,sub:`움직이는 곤충 찾기 · 곤충 ${jgKinds1156()}/${JGK1156.length}`,r:Math.min(0.99,n/JG_GOAL1156),rw:`🪙${JG_RW1156} ✨1`,btn:'물웅덩이 찾기',go:'jg1156'};
    let i=-1;for(const k of ['sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){jgErr1156(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{JG1156:{get:()=>JG1156,configurable:true},JGK1156:{value:JGK1156,configurable:true},JGS1156:{value:JGS1156,configurable:true},jgSpawn1156:{value:jgSpawn1156,configurable:true},jgClear1156:{value:jgClear1156,configurable:true},
  jgFrame1156:{value:jgFrame1156,configurable:true},jgN1156:{value:jgN1156,configurable:true},jgKinds1156:{value:jgKinds1156,configurable:true},jgToday1156:{value:jgToday1156,configurable:true},jgNear1156:{value:jgNear1156,configurable:true},
  jgAim1156:{value:jgAim1156,configurable:true},jgLabel1156:{value:jgLabel1156,configurable:true},jgPanel1156:{value:jgPanel1156,configurable:true},jgOpen1156:{value:jgOpen1156,configurable:true},jgTap1156:{value:jgTap1156,configurable:true},jgHint1156:{value:jgHint1156,configurable:true},
  jgFind1156:{value:jgFind1156,configurable:true},jgDone1156:{value:jgDone1156,configurable:true},jgTick1156:{value:jgTick1156,configurable:true},jgCueOn1156:{value:jgCueOn1156,configurable:true},jgBugSvg1156:{value:jgBugSvg1156,configurable:true},jgPlacePan1156:{value:()=>jgPlacePan1156(document.querySelector('#jg1156p')),configurable:true},
  goals1156:{value:()=>goals1300(),configurable:true},goGo1156:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
