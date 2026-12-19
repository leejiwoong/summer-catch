/* ================= v1.117.0 물의 주인(대물) 낚시 =================
   v1.114 낚시(지웅님 12/19 통화 지시)를 이어서, 연못마다 '물의 주인'이 사는 놀이를 더해요.
   · 바다 지역을 뺀 모든 지역 연못에 커다란 물고기 그림자(약 3.8m)가 천천히 돌아다녀요. 그 지역에서 낚을 수 있는 가장 큰 물고기예요.
   · 그림자 근처(4.5m 안)에 찌를 던지면 그림자가 찌 쪽으로 다가오고, 쑥 들어갈 때 당기면 '물의 주인'이 걸려요.
     크기는 그 물고기 최대 크기의 1.2~1.45배, 모델도 더 크게. 릴 감기는 14초·더 힘세게(tier 4 이상).
   · 낚으면 잡았다 카드에 '🏆 물의 주인!' 🪙120 ✨5, 기록 save.trk.bs1117 {r:{지역:{cm,d,id,n}},N}. 그 지역은 오늘 다시 안 나와요.
     놓치면(줄 끊김) 물고기는 사라지고 그림자가 다시 나타나 또 도전할 수 있어요.
   · 그림자 이름표 #bs1117(낚시하지 않을 때), 가운데 동그라미·친구 이름표와 겹치면 위로 비켜요. 길잡이 '🐟 물의 주인 낚기', 업적 '물의 주인 낚시꾼'(3곳).
   rodPick1120·rodHook1120·makeCreature·startMG·endMG·startCine·openCatch는 모두 이름으로 불려서 다시 감싸면 돌아요. 저장 변경 없음(trk 칸만 채움). */
const BS1117={nearSaid:-99,on:false,reg:null,sp:null,mesh:null,x:0,z:0,hx:0,hz:-1,th:0,rr:4,dir:1,t:0,hook:null,inHook:false,c:null,hidden:false,back:0,fade:0,
  told:{},near:false,rip:0,lab:null,force:null,n:{spawn:0,hook:0,got:0,esc:0,late:0,go:0},err:null,last:null};
const BS_RW1117={c:120,s:5};
function bsErr1117(e){if(!BS1117.err){BS1117.err=String(e&&e.stack||e).slice(0,400);console.warn('bs1117',e);}}
function bsRec1117(){try{const o=save.trk&&save.trk.bs1117;return o&&typeof o==='object'?o:null;}catch(e){return null;}}
function bsRegs1117(){const o=bsRec1117();return o&&o.r?Object.keys(o.r).length:0;}
function bsDoneToday1117(rid){const o=bsRec1117();return !!(o&&o.r&&o.r[rid]&&o.r[rid].d===dstr());}
function bsPlaceOk1117(){try{if(!started||!REG||!REG.pond||REG.id==='ocean')return false;if(typeof SEA!=='undefined'&&SEA.on)return false;return rbPlaceOk1109();}catch(e){return false;}}
function bsPickSp1117(){try{const pool=fishPool1120().filter(s=>timeOk(s)||s.night);let b=null;for(const s of pool)if(!b||(+s.max||0)>(+b.max||0))b=s;return b;}catch(e){bsErr1117(e);return null;}}
function bsGeo1117(){const s=new T.Shape();s.moveTo(0,1.0);s.bezierCurveTo(0.35,0.95,0.45,0.3,0.4,0.0);s.bezierCurveTo(0.35,-0.45,0.15,-0.8,0.07,-0.95);
  s.lineTo(0.42,-1.35);s.lineTo(0.1,-1.22);s.lineTo(0,-1.1);s.lineTo(-0.1,-1.22);s.lineTo(-0.42,-1.35);s.lineTo(-0.07,-0.95);
  s.bezierCurveTo(-0.15,-0.8,-0.35,-0.45,-0.4,0.0);s.bezierCurveTo(-0.45,0.3,-0.35,0.95,0,1.0);return new T.ShapeGeometry(s,10).rotateX(-Math.PI/2);}
function bsBuild1117(){const g=new T.Group(),geo=bsGeo1117();
  const m1=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x061620,transparent:true,opacity:0.5,depthWrite:false}));m1.renderOrder=3;
  const m2=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x061620,transparent:true,opacity:0.18,depthWrite:false}));m2.scale.setScalar(1.16);m2.renderOrder=3;
  g.add(m2);g.add(m1);g.scale.setScalar(1.6);g.userData.m=[m1,m2];return g;}
function bsWaterR1117(p){for(const k of [0.5,0.38,0.26,0.16]){const rr=p.r*k;let ok=true;for(let a=0;a<6.28;a+=0.52){if(!isWater(p.x+Math.sin(a)*rr,p.z+Math.cos(a)*rr)){ok=false;break;}}if(ok)return rr;}return 0;}
function bsDrop1117(){try{if(BS1117.mesh){scene.remove(BS1117.mesh);BS1117.mesh.traverse(o=>{if(o.material)o.material.dispose();});}}catch(e){}BS1117.mesh=null;BS1117.on=false;}
function bsSpawn1117(o){o=o||{};try{if(!bsPlaceOk1117())return null;const rid=REG.id;if(bsDoneToday1117(rid)&&!o.force)return null;
  const sp=bsPickSp1117();if(!sp)return null;const p=REG.pond,rr=bsWaterR1117(p);if(!rr)return null;
  bsDrop1117();const g=bsBuild1117();scene.add(g);Object.assign(BS1117,{on:true,reg:rid,sp,mesh:g,rr,th:Math.random()*6.28,dir:Math.random()<0.5?1:-1,hidden:false,back:0,fade:0,c:null,hook:null});
  BS1117.x=p.x+Math.sin(BS1117.th)*rr;BS1117.z=p.z+Math.cos(BS1117.th)*rr;g.position.set(BS1117.x,WATER_Y+0.012,BS1117.z);BS1117.n.spawn++;return BS1117;}catch(e){bsErr1117(e);return null;}}
function bsBob1117(){try{const R=ROD1120;if(!R.on||(R.st!=='wait'&&R.st!=='nib'&&R.st!=='bite'))return null;return {x:R.pos.x,z:R.pos.z,d:Math.hypot(R.pos.x-BS1117.x,R.pos.z-BS1117.z)};}catch(e){return null;}}
/* 매 화면(updFx 안, 멈춤 아닐 때만) */
function bsFrame1117(dt){try{
  if(BS1117.reg&&(!REG||REG.id!==BS1117.reg)){bsDrop1117();BS1117.reg=null;BS1117.done=false;BS1117.c=null;}
  if(!bsPlaceOk1117()){if(BS1117.mesh)BS1117.mesh.visible=false;return;}
  if(!BS1117.on){if(!bsDoneToday1117(REG.id)&&now>=BS1117.back)bsSpawn1117();if(!BS1117.on)return;}
  const g=BS1117.mesh,c=BS1117.c;
  if(c&&(c.gone||(!MG.on&&!cine&&now-(c.bs1117t||now)>2.5))){if(!c.gone){try{removeCreature(c);}catch(e){}}BS1117.c=null;}
  const hid=!!BS1117.c||BS1117.hidden||BS1117.done||now<BS1117.back;
  BS1117.fade=clamp(BS1117.fade+(hid?-dt*2.5:dt*0.8),0,1);
  g.visible=BS1117.fade>0.01;const [m1,m2]=g.userData.m;m1.material.opacity=0.75*BS1117.fade;m2.material.opacity=0.28*BS1117.fade;
  if(BS1117.done&&BS1117.fade<=0.01){bsDrop1117();BS1117.done=false;return;}
  BS1117.t+=dt;const p=REG.pond,b=bsBob1117();let tx,tz,sp=0.9;
  if(b&&b.d<7.5){tx=b.x;tz=b.z;sp=b.d>1.2?1.1:0.15;if(!BS1117.near){BS1117.near=true;if(now-BS1117.nearSaid>20){BS1117.nearSaid=now;const t='👀 커다란 그림자가 찌 쪽으로 다가와요… 쑥 들어가면 당겨요!';BS1117.last=t;toast(t,2.4);}}}
  else{BS1117.near=false;BS1117.th+=dt*0.14*BS1117.dir;const rr=BS1117.rr*(0.85+0.15*Math.sin(BS1117.t*0.37));tx=p.x+Math.sin(BS1117.th)*rr;tz=p.z+Math.cos(BS1117.th)*rr;}
  const dx=tx-BS1117.x,dz=tz-BS1117.z,dd=Math.hypot(dx,dz);
  if(dd>0.02){const st=Math.min(dd,sp*dt*(b&&b.d<7.5?1:1.2));const nx=BS1117.x+dx/dd*st,nz=BS1117.z+dz/dd*st;
    if(isWater(nx,nz)){BS1117.x=nx;BS1117.z=nz;}
    const k=Math.min(1,dt*2);BS1117.hx+=(dx/dd-BS1117.hx)*k;BS1117.hz+=(dz/dd-BS1117.hz)*k;}
  g.position.set(BS1117.x,WATER_Y+0.012,BS1117.z);g.rotation.y=Math.atan2(-BS1117.hx,-BS1117.hz)+Math.sin(BS1117.t*2.1)*0.07;
  BS1117.rip-=dt;if(BS1117.rip<0&&!hid){BS1117.rip=R(2.8,4.5);try{splash({x:BS1117.x+BS1117.hx*1.2,z:BS1117.z+BS1117.hz*1.2},1.1);}catch(e){}}
  if(!hid&&!BS1117.told[REG.id]&&Math.hypot(player.x-BS1117.x,player.z-BS1117.z)<28&&!(typeof TUT!=='undefined'&&TUT.on)){BS1117.told[REG.id]=1;
    const t=`🐟 연못에 커다란 그림자가 보여요! 이 물의 주인일지도… 근처에 찌를 던져 볼까요?`;BS1117.last=t;toast(t,3);}
  }catch(e){bsErr1117(e);}}
{const _br1117=buildRegion;buildRegion=function(){try{bsDrop1117();BS1117.reg=null;BS1117.done=false;BS1117.c=null;BS1117.near=false;}catch(e){}return _br1117.apply(this,arguments);};}
{const _uf1117=updFx;updFx=function(dt,t){const o=_uf1117.apply(this,arguments);bsFrame1117(dt);return o;};}
/* 걸기: 그림자 4.5m 안에서 쑥 → 물의 주인 */
{const _rp1117=rodPick1120;rodPick1120=function(){const sp=_rp1117.apply(this,arguments);try{BS1117.hook=null;const b=bsBob1117();
  if(BS1117.on&&BS1117.sp&&!BS1117.c&&BS1117.fade>0.3&&b&&b.d<4.5){BS1117.hook=BS1117.sp;return BS1117.sp;}}catch(e){bsErr1117(e);}return sp;};}
{const _rh1117=rodHook1120;rodHook1120=function(){BS1117.inHook=!!BS1117.hook;try{return _rh1117.apply(this,arguments);}finally{BS1117.inHook=false;BS1117.hook=null;}};}
{const _rt1117=rodTick1120;rodTick1120=function(dt){const st0=ROD1120.on?ROD1120.st:'';const o=_rt1117.apply(this,arguments);
  try{if(st0==='bite'&&!ROD1120.on&&BS1117.hook&&!BS1117.c){BS1117.n.late++;BS1117.hook=null;}}catch(e){}return o;};}
{const _mc1117=makeCreature;makeCreature=function(sp,spot){const c=_mc1117.apply(this,arguments);
  try{if(BS1117.inHook&&BS1117.hook===sp&&c){BS1117.inHook=false;const size=Math.round(sp.max*R(1.2,1.45)*10)/10;c.size=size;c.rare=false;
    const len=Math.min(0.85,dispLen(sp,sp.max)*1.4);c.len=len;try{c.mesh.scale.setScalar(len);}catch(e){}c.h=(c.mesh.userData.h||0.3)*len;
    c.boss1117=1;c.bs1117t=now;BS1117.c=c;BS1117.n.hook++;BS1117.fade=0;if(BS1117.mesh)BS1117.mesh.visible=false;}}catch(e){bsErr1117(e);}return c;};}
/* 릴 감기 난이도 바로잡기: 물속 친구 tier 4·5(희귀 변이 포함)는 시뮬레이션으로 아무리 잘 감아도 이길 수 없었어요(2000번 중 0~1번).
   tier 3은 리듬 있게 감으면 거의 다 이겨요. → 물속 릴 감기에서만 tier 4는 3.35·12초, tier 5는 3.7·14초로(잘 감으면 93~99% 승리, 마구 누르면 여전히 실패).
   물의 주인은 3.5 이상·14초. 힘겨루기(땅 친구)는 그대로. */
const MGB1117={n:0,last:null};
{const _sm1117=startMG;startMG=function(c,how){const o=_sm1117.apply(this,arguments);try{if(MG.on&&MG.water){
  if(MG.tier>3){MG.tier0=MG.tier;MG.tier=3+(MG.tier0-3)*0.35;MG.time=10+(MG.tier0-3)*2;MGB1117.n++;$('#mgMsg').textContent='힘센 친구예요! 바늘이 가운데를 넘으면 잠깐 쉬었다가 다시 감아요. 빨간 칸에 닿으면 줄이 끊어져요!';}
  MGB1117.last={t0:MG.tier0||MG.tier,t:+MG.tier.toFixed(2),time:MG.time};
  if(c&&c.boss1117){MG.tier=Math.max(MG.tier,3.5);MG.time=Math.max(MG.time,14);MG.prog=0.08;MGB1117.last.boss=1;MGB1117.last.t=MG.tier;MGB1117.last.time=MG.time;
  $('#mgHead').textContent='🏆 물의 주인이 걸렸어요!';$('#mgMsg').textContent='엄청 힘이 세요! 바늘이 가운데를 넘으면 잠깐 쉬었다가 다시 감아요. 빨간 칸에 닿으면 줄이 끊어져요!';$('#mg').classList.add('bs1117');}
  mgDraw();}}catch(e){bsErr1117(e);}return o;};}
{const _em1117=endMG;endMG=function(ok){const c=MG.c;const o=_em1117.apply(this,arguments);try{$('#mg').classList.remove('bs1117');
  if(c&&c.boss1117&&!ok){BS1117.n.esc++;if(!c.gone){try{removeCreature(c);}catch(e){}}BS1117.c=null;BS1117.back=now+2.5;
    setTimeout(()=>{try{if(BS1117.on&&!BS1117.done){const t='🐟 그림자가 다시 나타났어요. 한 번 더 도전해 봐요!';BS1117.last=t;toast(t,2.6);}}catch(e){}},3400);}}catch(e){bsErr1117(e);}return o;};}
{const _sc1117=startCine;startCine=function(o,c,how,at){try{if(c&&c.boss1117&&o){o.boss1117=1;o.size=c.size;}}catch(e){}return _sc1117.apply(this,arguments);};}
function bsGot1117(o){try{const sp=o.sp,rid=REG&&REG.id||BS1117.reg||'?',td=dstr();save.trk=save.trk||{};const r=bsRec1117()||{r:{},N:0};if(!r.r||typeof r.r!=='object')r.r={};
  const prev=r.r[rid]||{n:0,cm:0};r.r[rid]={id:sp.id,cm:Math.max(+prev.cm||0,o.size),d:td,n:(+prev.n||0)+1};r.N=(+r.N||0)+1;save.trk.bs1117=r;
  BS1117.n.got++;BS1117.done=true;BS1117.c=null;addCur(BS_RW1117.c,BS_RW1117.s);
  const lk=$('#cLuck .rwd');if(lk)lk.insertAdjacentHTML('beforeend',`<span class="bsTag1117">🏆 물의 주인! 🪙+${BS_RW1117.c} ✨+${BS_RW1117.s}</span>`);
  else $('#cLuck')&&$('#cLuck').insertAdjacentHTML('beforeend',`<div class="rwd"><span class="bsTag1117">🏆 물의 주인! 🪙+${BS_RW1117.c} ✨+${BS_RW1117.s}</span></div>`);
  const sz=o.size>=100?(o.size/100).toFixed(2)+'m':o.size.toFixed(1)+'cm';const t=`🏆 ${sp.name} ${sz}! 이 물의 주인을 낚았어요. 내일 또 새 주인이 나타나요`;BS1117.last=t;
  setTimeout(()=>{try{toast(t,3);}catch(e){}},600);persist();
  if(r.N===1)setTimeout(()=>{try{tip('bs1117','🐟 연못마다 그 지역에서 가장 큰 물고기가 \'물의 주인\'으로 살아요. 다른 지역 연못에도 가 봐요!');}catch(e){}},3200);}catch(e){bsErr1117(e);}}
{const _oc1117=openCatch;openCatch=function(o){const r=_oc1117.apply(this,arguments);try{if(o&&o.boss1117&&!o.bsDone1117){o.bsDone1117=1;bsGot1117(o);}}catch(e){bsErr1117(e);}return r;};}
/* 이름표 */
function bsScr1117(){const v=_bsV1117.set(BS1117.x,WATER_Y+0.05,BS1117.z).project(camera);if(v.z>1||v.z<-1)return null;
  const x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;if(x<20||x>innerWidth-20||y<40||y>innerHeight-20)return null;return {x,y};}
const _bsV1117=new T.Vector3();
function bsOv1117(a,b){return Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2;}
function bsLabel1117(){let el=document.getElementById('bs1117');if(!el){el=document.createElement('div');el.id='bs1117';el.innerHTML='<b></b><small></small>';document.body.appendChild(el);}
  try{const swim=(typeof SW!=='undefined'&&(SW.on||SW.under))||player.inWater||(typeof RIDE!=='undefined'&&RIDE.on);
    if(!started||paused()||swim||!BS1117.on||BS1117.fade<0.5||BS1117.c||ROD1120.on||!bsPlaceOk1117()){el.classList.remove('on');BS1117.lab=null;return;}
    const d=Math.hypot(BS1117.x-player.x,BS1117.z-player.z);if(d>40){el.classList.remove('on');BS1117.lab=null;return;}const p=bsScr1117();if(!p){el.classList.remove('on');BS1117.lab=null;return;}
    el.querySelector('b').textContent='🐟 커다란 그림자!';el.querySelector('small').textContent=d>14?`물의 주인일지도… ${Math.round(d)}m`:'근처에 찌를 던져 봐요';
    el.classList.add('on');let top=p.y-14;el.style.left=Math.round(clamp(p.x,70,innerWidth-70))+'px';el.style.top=Math.round(top)+'px';
    const r=el.getBoundingClientRect(),h=r.height;const cr=$('#cross').getBoundingClientRect(),tl=$('#tlabel');let avoid=[cr];
    if(tl&&tl.textContent.trim()){const tr=tl.getBoundingClientRect();if(tr.width>2)avoid.push(tr);}
    let moved=false;for(const a of avoid){const rr=el.getBoundingClientRect();if(bsOv1117(rr,a)){const mt=Math.min(...avoid.map(z=>z.top));top=mt-6;el.style.top=Math.round(Math.max(h+4,top))+'px';moved=true;break;}}
    /* 보이는 버튼(헤엄 위로·가방 등, HUD 배치 점검과 같은 기준)과 겹치면 이름표는 숨겨요(v1.117.1, HUD 배치 점검 '폰 가로 물 위' #swU 겹침) */
    const lr=el.getBoundingClientRect();for(const b of document.querySelectorAll('button,[role=button]')){if(b.closest('.ov'))continue;const br=b.getBoundingClientRect();if(br.width<2||br.height<2)continue;const cs=getComputedStyle(b);if(cs.visibility==='hidden'||+cs.opacity===0||cs.display==='none'||cs.pointerEvents==='none')continue;if(bsOv1117(lr,br)){el.classList.remove('on');BS1117.lab=null;BS1117.hudHide=(BS1117.hudHide||0)+1;return;}}
    BS1117.lab={x:Math.round(p.x),y:Math.round(p.y),moved,d:Math.round(d)};}catch(e){el.classList.remove('on');bsErr1117(e);}}
setInterval(bsLabel1117,200);
document.head.insertAdjacentHTML('beforeend',`<style id="bs1117s">
#bs1117{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,-100%);display:none;text-align:center;background:rgba(10,40,70,.84);color:#e8f6ff;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.22);border:2px solid #7cc8ff;max-width:200px}
#bs1117.on{display:block}#bs1117 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#bs1117 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#mg.bs1117 #mgHead{color:#e0a800}
.bsTag1117{background:#fff1c2!important;color:#8a5a00!important;font-weight:700}
</style>`);
/* 업적·길잡이 */
A13('bs3',3,'물의 주인 낚시꾼','서로 다른 3곳의 연못에서 물의 주인 낚기',()=>bsRegs1117(),3,{c:150,s:5},'물의 주인 낚시꾼');
function bsAim1117(){if(!BS1117.on)return null;const d=Math.hypot(BS1117.x-player.x,BS1117.z-player.z);player.yaw=Math.atan2(-(BS1117.x-player.x),-(BS1117.z-player.z));
  player.pitch=-Math.atan2(Math.max(0.5,(camera.position.y||1.6)-WATER_Y),Math.max(2,d));return {d};}
{const _go1117=goGo1300;goGo1300=function(go){if(go==='bs1117'){$('#quest').classList.remove('on');G1300.go++;BS1117.n.go++;
  try{const r=bsAim1117();toast(r?`🐟 저기 커다란 그림자! 약 ${Math.max(1,Math.round(r.d))}m 떨어져 있어요. 물가에서 그림자 근처로 찌를 던져요`:'🐟 오늘은 이 연못의 주인을 벌써 낚았어요. 다른 지역 연못에 가 봐요',2.8);}catch(e){bsErr1117(e);}return;}
  return _go1117.apply(this,arguments);};}
{const _g1117=goals1300;goals1300=function(){const G=_g1117.apply(this,arguments);try{
  if(BS1117.on&&bsPlaceOk1117()&&!bsDoneToday1117(REG.id)&&!G.some(g=>g.k==='bs1117')){
    const it={k:'bs1117',t:'🐟 물의 주인 낚기',sub:`연못의 커다란 그림자 근처에 찌를 던져요 · 낚은 곳 ${bsRegs1117()}곳`,r:0,rw:`🪙${BS_RW1117.c} ✨${BS_RW1117.s}`,btn:'그림자 보기',go:'bs1117'};
    let i=-1;for(const k of ['claim','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}catch(e){bsErr1117(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{BS1117:{get:()=>BS1117,configurable:true},bsSpawn1117:{value:bsSpawn1117,configurable:true},bsPickSp1117:{value:bsPickSp1117,configurable:true},
  bsRegs1117:{value:bsRegs1117,configurable:true},bsAim1117:{value:bsAim1117,configurable:true},bsLabel1117:{value:bsLabel1117,configurable:true},bsScr1117:{value:bsScr1117,configurable:true},
  endMG1117:{value:ok=>endMG(ok),configurable:true},startMG1117:{value:(c,h)=>startMG(c,h),configurable:true},MGB1117:{value:MGB1117,configurable:true},goals1117:{value:()=>goals1300(),configurable:true},goGo1117:{value:g=>goGo1300(g),configurable:true},
  bsInfo1117:{value:()=>{const B=BS1117,el=document.getElementById('bs1117');let lab=null;if(el&&el.classList.contains('on')){const r=el.getBoundingClientRect();lab={t:el.textContent,r:[r.left,r.top,r.right,r.bottom].map(Math.round)};}
    return {on:B.on,reg:B.reg,sp:B.sp&&B.sp.id,max:B.sp&&B.sp.max,x:+B.x.toFixed(2),z:+B.z.toFixed(2),fade:+B.fade.toFixed(2),vis:!!(B.mesh&&B.mesh.visible),c:!!B.c,done:!!B.done,hook:!!B.hook,lab,n:B.n,err:B.err,last:B.last,rec:save.trk&&save.trk.bs1117||null};},configurable:true}});}catch(e){}}
