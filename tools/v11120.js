/* ================= v1.112 비 갠 뒤 숲속 버섯 관찰 (☔ 날씨 이어서, C4) =================
   - 비(소나기·폭풍)가 한동안(12초+) 오다 그치면, 내 주변 나무 밑(5~40m)과 풀밭(5~22m)에 버섯이 하나둘 쏙쏙 올라와요(4~6군데, 약 4~25초에 걸쳐). 4~5분 지나면 시들어 없어져요.
     집·땅속·물속·바다엔 안 나와요(물웅덩이와 같은 자리 규칙).
   - 버섯은 6가지: 달걀버섯·광대버섯(독버섯)·꾀꼬리버섯·말불버섯(밟으면 포자가 퐁!)·영지버섯(나무 밑동에 붙음)·망태버섯(드묾, 숲의 여왕).
   - 가까이(2.4m 안) 가면 '관찰'이 돼요. 만지거나 따지 않아요 — 처음 관찰하면 '숲속 버섯은 독이 있을 수 있어 눈으로만 봐요' 팁.
     버섯 위에 이름표(모르는 버섯은 '무슨 버섯일까?'), 관찰한 버섯은 이름과 한 줄 이야기를 보여 줘요.
   - 새 버섯을 처음 보면 🪙10, 오늘 3군데 관찰하면 🪙30 ✨1(하루 한 번). 버섯 노트 n/6.
   - 같이 다니는 친구(v1.98)가 "비 그쳤다! 나무 밑에 버섯이 쏙 올라왔어"라고 알려 줘요(비마다 한 번).
   - 길잡이 '🍄 버섯 관찰 n/3'·'버섯 찾기'(아직 안 본 가장 가까운 버섯 쪽 보기). 업적 '버섯 박사'(6가지 모두, 🪙120 ✨3, 칭호).
   - 저장: 형식 v13 그대로. save.trk.msh1112 {k:{종류:1},N,d,n,b}는 관찰할 때만 써요(버섯 자리는 기억만).
*/
const MS1112={list:[],pend:[],id:0,wave:0,wasRain:false,rainDur:0,saidWave:-1,toastWave:-1,fast:false,noAuto:false,force:null,err:null,last:null,
  n:{spawn:0,obs:0,newk:0,bonus:0,puff:0,wilt:0,say:0,go:0,fail:0}};
const MS_GOAL1112=3,MS_RW1112=30,MS_NEW1112=10,MS_SC1112=1.6;
const MSK1112=[
  {id:'egg',nm:'달걀버섯',w:3,cap:0xe0461a,stem:0xf4cf3a,shape:'dome',r:0.17,h:0.34,volva:1,fact:'하얀 달걀 같은 껍질을 깨고 나와요. 갓은 빨갛고 대는 노래요.'},
  {id:'fly',nm:'광대버섯',w:3,cap:0xd8261c,stem:0xf4f0e6,shape:'dome',r:0.18,h:0.36,dots:1,poison:1,fact:'빨간 갓에 하얀 점이 콕콕! 예쁘지만 독이 있어서 절대 먹으면 안 돼요.'},
  {id:'chan',nm:'꾀꼬리버섯',w:3,cap:0xf2b01e,stem:0xf2c446,shape:'funnel',r:0.15,h:0.24,fact:'꾀꼬리 깃털처럼 노래서 붙은 이름이에요. 갓이 깔때기처럼 오목해요.'},
  {id:'puff',nm:'말불버섯',w:3,cap:0xefe6cf,shape:'ball',r:0.13,fact:'동글동글 공 모양이에요. 다 익으면 꼭대기 구멍에서 연기 같은 포자가 퐁 나와요!'},
  {id:'reishi',nm:'영지버섯',w:2,cap:0x8e2a12,stem:0x5a2a14,shape:'shelf',r:0.2,tree:1,fact:'나무 밑동에 붙어 자라요. 갓이 니스를 칠한 것처럼 반짝반짝해요.'},
  {id:'veil',nm:'망태버섯',w:1,cap:0x5a5428,stem:0xfaf4e4,shape:'veil',r:0.1,h:0.42,fact:'하얀 그물 치마를 펼쳐서 숲의 여왕이라고 불려요. 치마는 몇 시간 만에 시들어요.'}];
const MSI1112={};for(const k of MSK1112)MSI1112[k.id]=k;
function msErr1112(e){if(!MS1112.err){MS1112.err=String(e&&e.stack||e);console.warn('ms1112',e);}}
function msRec1112(){try{const s=save.trk&&save.trk.msh1112;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function msKinds1112(){const r=msRec1112();if(!r||!r.k||typeof r.k!=='object')return 0;return MSK1112.filter(k=>r.k[k.id]).length;}
function msN1112(){const r=msRec1112();return (r&&+r.N)||0;}
function msToday1112(){const r=msRec1112();return r&&r.d===dstr()?(+r.n||0):0;}
function msBonusToday1112(){const r=msRec1112();return !!(r&&r.b===dstr());}
function msKnown1112(id){const r=msRec1112();return !!(r&&r.k&&r.k[id]);}
function msPlaceOk1112(){try{return pdPlaceOk1110();}catch(e){return false;}}
/* 버섯 모양(종류마다 한 번만 만들어 같이 써요) */
const MSG1112={};
function msMat1112(c){const k='m'+c;if(!MSG1112[k]){const m=new T.MeshLambertMaterial({color:c});m.emissive=new T.Color(c).multiplyScalar(0.12);MSG1112[k]=m;}return MSG1112[k];}
function msGeo1112(k,f){if(!MSG1112[k])MSG1112[k]=f();return MSG1112[k];}
function msOne1112(K,sc){const g=new T.Group(),cap=msMat1112(K.cap),st=K.stem!=null?msMat1112(K.stem):null,wh=msMat1112(0xfbf8ef),r=K.r,h=K.h||0;
  const add=(geo,mat,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);if(sx)m.scale.set(sx,sy,sz);g.add(m);return m;};
  if(K.shape==='dome'){add(msGeo1112('stD',()=>new T.CylinderGeometry(0.28,0.36,1,8)),st,0,h/2,0,r,h,r);
    add(msGeo1112('cap',()=>new T.SphereGeometry(1,12,6,0,6.283,0,Math.PI/2)),cap,0,h*0.92,0,r,r*0.72,r);
    if(K.volva)add(msGeo1112('ball',()=>new T.SphereGeometry(1,10,7)),wh,0,0.02,0,r*0.46,r*0.34,r*0.46);
    if(K.dots)for(let i=0;i<7;i++){const a=i*2.4+0.3,e=i===0?1.45:0.55+(i%3)*0.3,cx=Math.cos(e)*Math.cos(a),cz=Math.cos(e)*Math.sin(a),cy=Math.sin(e);
      add(msGeo1112('ball',()=>new T.SphereGeometry(1,10,7)),wh,cx*r*1.0,h*0.92+cy*r*0.72,cz*r*1.0,r*0.14,r*0.07,r*0.14);}}
  else if(K.shape==='funnel'){add(msGeo1112('stD',()=>new T.CylinderGeometry(0.28,0.36,1,8)),st,0,h/2,0,r*0.8,h,r*0.8);
    add(msGeo1112('fun',()=>new T.CylinderGeometry(1,0.25,0.6,12)),cap,0,h+r*0.25,0,r,r,r);}
  else if(K.shape==='ball'){add(msGeo1112('ball',()=>new T.SphereGeometry(1,10,7)),cap,0,r*0.78,0,r,r*0.86,r);
    add(msGeo1112('ball',()=>new T.SphereGeometry(1,10,7)),msMat1112(0xb8a888),0,r*1.62,0,r*0.16,r*0.08,r*0.16);}
  else if(K.shape==='veil'){add(msGeo1112('stD',()=>new T.CylinderGeometry(0.28,0.36,1,8)),st,0,h/2,0,r*1.1,h,r*1.1);
    add(msGeo1112('cone',()=>new T.ConeGeometry(1,1.3,10)),cap,0,h+r*0.55,0,r,r,r);
    if(!MSG1112.net){const m=new T.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:0.85});MSG1112.net=m;}
    add(msGeo1112('netG',()=>new T.CylinderGeometry(0.9,2.3,1,12,3,true)),MSG1112.net,0,h*0.58,0,r,h*0.72,r);}
  g.scale.setScalar(sc);g.rotation.y=Math.random()*6.283;g.rotation.z=R(-0.12,0.12);return g;}
function msShelf1112(K,sc){const g=new T.Group(),cap=msMat1112(K.cap),rim=msMat1112(0xd8a24a),geo=msGeo1112('shelf',()=>new T.CylinderGeometry(1,1,0.2,14,1,false,0,Math.PI));
  for(const [y,s] of [[0.2,1],[0.42,0.72]]){const m=new T.Mesh(geo,cap);m.position.set(0,y,0);m.scale.set(K.r*s,K.r*s,K.r*s);g.add(m);
    const e=new T.Mesh(geo,rim);e.position.set(0.004,y-0.012,0);e.scale.set(K.r*s*1.04,K.r*s*0.6,K.r*s*1.04);g.add(e);}
  g.scale.setScalar(sc);return g;}
/* 버섯 고르기(가중치) */
function msPickK1112(o){if(o&&o.kind&&MSI1112[o.kind])return MSI1112[o.kind];let tot=0;for(const k of MSK1112)tot+=k.w;let r=Math.random()*tot;for(const k of MSK1112){r-=k.w;if(r<=0)return k;}return MSK1112[0];}
function msTrees1112(o){o=o||{};const fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw),A=[];
  for(const t of (W.trees||[])){const dx=t.x-player.x,dz=t.z-player.z,d=Math.hypot(dx,dz);if(d<(o.min||5)||d>(o.max||40))continue;
    if(MS1112.list.some(s=>Math.hypot(s.tx-t.x,s.tz-t.z)<0.5))continue;const cs=d>0.01?(dx*fx+dz*fz)/d:1;
    A.push({t,d,sc:(o.dist!=null?-Math.abs(d-o.dist)*2:0)+cs*6+Math.random()*3});}
  A.sort((a,b)=>b.sc-a.sc);return A;}
function msSpotOk1112(x,z,tree){try{if(Math.abs(x)>86||Math.abs(z)>86)return false;if(isWater(x,z)||nearWater(x,z)<1.2)return false;
  if(Math.abs(groundY(x,z)-heightAt(x,z))>0.01)return false;if(Math.hypot(x-player.x,z-player.z)<1.6)return false;
  for(const t of W.trees){if(t===tree)continue;if(Math.abs(t.x-x)<3&&Math.abs(t.z-z)<3&&Math.hypot(t.x-x,t.z-z)<t.rb+0.3)return false;}
  for(const s of MS1112.list)if(Math.hypot(s.x-x,s.z-z)<1.2)return false;return true;}catch(e){return false;}}
/* 버섯 한 군데(o.kind 종류·o.dist 거리·o.grown 바로 다 자람·o.tree 나무 밑만·o.ground 풀밭만). 나무 밑(5~40m) 60%, 풀밭(5~22m) 40% — 시작 자리 둘레엔 나무가 20m 안에 거의 없어서 풀밭도 */
function msSpawn1112(o){o=o||{};try{if(!msPlaceOk1112()&&!o.force)return null;if(MS1112.list.length>=8)return null;const K=msPickK1112(o);
  const tryTree=()=>{for(const c of msTrees1112(o).slice(0,8)){const t=c.t;
    for(let k=0;k<6;k++){const a=Math.random()*6.283,d=K.tree?t.rb+0.02:t.rb+R(0.45,1.2),x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;
      if(K.tree){if(isWater(x,z)||Math.abs(groundY(x,z)-heightAt(x,z))>0.01||MS1112.list.some(s=>Math.hypot(s.x-x,s.z-z)<1.2))continue;}else if(!msSpotOk1112(x,z,t))continue;
      return msMake1112(K,x,z,t,o);}}return null;};
  const tryGround=()=>{if(K.tree)return null;for(let k=0;k<16;k++){const fwd=o.dist!=null||Math.random()<0.65,a=player.yaw+Math.PI+(fwd?R(-1.1,1.1):R(0,6.283));
      const d=o.dist!=null?o.dist+k*0.4:R(o.min||5,Math.min(o.max||22,22)),x=player.x+Math.sin(a)*d,z=player.z+Math.cos(a)*d;if(msSpotOk1112(x,z,null))return msMake1112(K,x,z,null,o);}return null;};
  const ord=o.ground?[tryGround]:(o.tree||K.tree)?[tryTree]:Math.random()<0.6?[tryTree,tryGround]:[tryGround,tryTree];
  for(const f of ord){const s=f();if(s)return s;}
  MS1112.n.fail++;return null;}catch(e){msErr1112(e);return null;}}
function msMake1112(K,x,z,t,o){
      const y=heightAt(x,z),grp=new T.Group();grp.position.set(x,y,z);
      if(K.tree){const sh=msShelf1112(K,MS_SC1112);sh.rotation.y=Math.atan2(-(z-t.z),(x-t.x));grp.add(sh);}
      else{const n=K.id==='veil'?1:2+(Math.random()<0.5?1:0);for(let i=0;i<n;i++){const m=msOne1112(K,MS_SC1112*(i?R(0.62,0.85):R(0.95,1.12)));
        if(i){const b=R(0,6.283),q=R(0.22,0.4);m.position.set(Math.cos(b)*q,heightAt(x+Math.cos(b)*q,z+Math.sin(b)*q)-y,Math.sin(b)*q);}grp.add(m);}}
      grp.scale.setScalar(0.001);scene.add(grp);
      const s={id:++MS1112.id,k:K,x,z,y,tx:t?t.x:1e9,tz:t?t.z:1e9,grp,g:o.grown?1:0,w:0,life:now+(o.life||R(220,300)),obs:false,puffT:-9,puffed:false,wave:MS1112.wave};
      MS1112.list.push(s);MS1112.n.spawn++;if(o.grown)grp.scale.setScalar(1);
      if(!o.quiet&&MS1112.toastWave!==MS1112.wave){MS1112.toastWave=MS1112.wave;const tt='🍄 비가 그쳤어요. 축축한 나무 밑과 풀밭에 버섯이 쏙 올라왔어요!';MS1112.last=tt;toast(tt,2.6);}
      return s;}
function msDrop1112(s){try{scene.remove(s.grp);}catch(e){}const i=MS1112.list.indexOf(s);if(i>=0)MS1112.list.splice(i,1);}
function msClear1112(){for(const s of MS1112.list.slice())msDrop1112(s);MS1112.pend=[];}
/* 비가 그치면 한 번(비가 12초 넘게 왔을 때) */
function msWave1112(o){o=o||{};MS1112.wave++;const n=o.n||(4+Math.floor(Math.random()*3)),f=MS1112.fast||o.fast;let t=now+(f?0.3:R(3.5,6));
  MS1112.pend=[];for(let i=0;i<n;i++){MS1112.pend.push({t,tries:0,until:now+90});t+=f?0.3:R(2,4.2);}return MS1112.wave;}
function msObserve1112(s){if(s.obs)return;s.obs=true;MS1112.n.obs++;const K=s.k,td=dstr(),o=msRec1112()||{k:{},N:0,n:0};if(!o.k||typeof o.k!=='object')o.k={};
  if(o.d!==td){o.d=td;o.n=0;}o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;const isNew=!o.k[K.id];if(isNew){o.k[K.id]=1;MS1112.n.newk++;}save.trk=save.trk||{};save.trk.msh1112=o;
  const kinds=MSK1112.filter(k=>o.k[k.id]).length;let c=isNew?MS_NEW1112:0,sd=0,msg=isNew?`🍄 새 버섯! ${K.nm} 관찰 🪙${MS_NEW1112} · 버섯 노트 ${kinds}/${MSK1112.length}`:`🍄 ${K.nm} 관찰! 오늘 ${Math.min(o.n,MS_GOAL1112)}/${MS_GOAL1112}`;
  if(o.n>=MS_GOAL1112&&o.b!==td){o.b=td;MS1112.n.bonus++;c+=MS_RW1112;sd=1;msg=`🍄 오늘 버섯 ${MS_GOAL1112}군데 관찰 완료! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  try{cBurst('spark',{x:s.x,y:s.y+0.35,z:s.z},16,1);}catch(e){}try{sfx(isNew||sd?'rare':'hop');}catch(e){}
  toast(msg,isNew||sd?2.8:1.8);MS1112.last=msg;
  if(o.N===1)setTimeout(()=>{try{tip('msh1112','🍄 버섯은 비가 온 뒤 땅이 축축할 때 쑥쑥 올라와요. 숲속 버섯은 독이 있는 것도 많아서 만지거나 먹으면 안 돼요. 눈으로만 관찰해요!');}catch(e){}},2400);
  try{achSoon();}catch(e){}}
function msPuff1112(s){s.puffT=now;MS1112.n.puff++;try{cBurst('dust',{x:s.x,y:s.y+0.32,z:s.z},14,0.55);}catch(e){}try{sfx('hop');}catch(e){}
  if(!s.puffed){s.puffed=true;if(MS1112.n.puff===1||Math.random()<0.3){const t='💨 퐁! 말불버섯에서 연기 같은 포자가 나왔어요';MS1112.last=t;toast(t,1.8);}}}
/* 매 화면(updFx 안, 멈춤 아닐 때만) */
function msFrame1112(dt){try{if(!started)return;const ok=msPlaceOk1112(),rain=pdRaining1110();
  if(rain)MS1112.rainDur+=dt;
  if(!rain&&MS1112.wasRain){if(MS1112.rainDur>=12&&!MS1112.noAuto)msWave1112();MS1112.rainDur=0;}
  MS1112.wasRain=rain;
  if(rain&&MS1112.pend.length)MS1112.pend=[];
  for(const p of MS1112.pend.slice()){if(now<p.t)continue;const i=MS1112.pend.indexOf(p);
    if(!ok){p.t=now+3;if(now>p.until)MS1112.pend.splice(i,1);continue;}
    const s=msSpawn1112();if(s||++p.tries>=3)MS1112.pend.splice(i,1);else p.t=now+2;}
  const onG=Math.abs(camera.position.y-EYE-heightAt(player.x,player.z))<0.6;
  for(const s of MS1112.list.slice()){
    if(Math.hypot(s.x-player.x,s.z-player.z)>80){msDrop1112(s);continue;}
    if(now>s.life)s.w=Math.min(1,s.w+dt/5);if(s.w>=1){msDrop1112(s);MS1112.n.wilt++;continue;}
    if(s.g<1)s.g=Math.min(1,s.g+dt/2.5);const e=s.g<1?1-Math.pow(1-s.g,3):1;s.grp.scale.set(e*(1-s.w*0.3),e*(1-s.w),e*(1-s.w*0.3));s.grp.visible=ok;
    if(!ok||!onG||s.g<0.6||s.w>0.4)continue;const d=Math.hypot(player.x-s.x,player.z-s.z);
    if(!s.obs&&d<2.4)msObserve1112(s);
    if(s.k.id==='puff'&&d<0.95&&now-s.puffT>1.6)msPuff1112(s);}}catch(e){msErr1112(e);}}
{const _uf1112=updFx;updFx=function(dt,t){const o=_uf1112.apply(this,arguments);msFrame1112(dt);return o;};}
{const _br1112=buildRegion;buildRegion=function(){msClear1112();MS1112.rainDur=0;return _br1112.apply(this,arguments);};}
/* 버섯 이름표 */
document.body.insertAdjacentHTML('beforeend','<div id="ms1112"><b></b><small></small></div>');
const _msV1112=new T.Vector3();
function msNear1112(o){o=o||{};let b=null,bd=1e9;for(const s of MS1112.list){if(s.g<0.6||s.w>0.4)continue;if(o.unobs&&s.obs)continue;const d=Math.hypot(s.x-player.x,s.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function msScr1112(s){_msV1112.set(s.x,s.y+0.75*MS_SC1112*0.62,s.z).project(camera);if(_msV1112.z>1||_msV1112.z<-1)return null;
  const x=(_msV1112.x+1)/2*innerWidth,y=(1-_msV1112.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function msLabel1112(){const el=$('#ms1112');if(!el)return;try{if(!started||paused()||!msPlaceOk1112()||!MS1112.list.length){el.classList.remove('on');return;}
  let best=null,bd=1e9;for(const s of MS1112.list){if(s.g<0.6||s.w>0.4)continue;const d=Math.hypot(s.x-player.x,s.z-player.z);if(d>(s.obs?6:14))continue;const p=msScr1112(s);if(!p)continue;
    const sc=d+(s.obs?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best){el.classList.remove('on');MS1112.lab=null;return;}const s=best.s,K=s.k,kn=msKnown1112(K.id);
  el.querySelector('b').textContent=s.obs||kn?`🍄 ${K.nm}${s.obs?' ✓':''}`:'🍄 무슨 버섯일까?';
  el.querySelector('small').textContent=s.obs?(K.poison?'⚠️ 독버섯! ':'')+K.fact:`가까이 가서 살펴봐요 · ${Math.max(1,Math.round(best.d))}m`;
  el.classList.toggle('ob',!!s.obs);el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');MS1112.lab={id:s.id,obs:s.obs,t:el.querySelector('b').textContent};}catch(e){el.classList.remove('on');msErr1112(e);}}
setInterval(msLabel1112,200);
document.head.insertAdjacentHTML('beforeend',`<style id="ms1112s">
#ms1112{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,-100%);display:none;text-align:center;background:rgba(255,252,240,.9);color:#5a3414;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.18);max-width:220px;border:2px solid #e8b26a}
#ms1112.on{display:block}#ms1112 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#ms1112 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#ms1112.ob{border-color:#7cc46a}
@media (max-width:520px){#ms1112{max-width:180px}}
</style>`);
/* 같이 다니는 친구 */
function msFriendTick1112(){try{if(typeof cmpPet198!=='function'||MS1112.saidWave===MS1112.wave)return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!msPlaceOk1112())return;const nr=msNear1112({unobs:true});if(!nr||nr.d>22||nr.s.wave!==MS1112.wave)return;
  const t=`${p.nm}: 비 그쳤다! 버섯이 쏙 올라왔어 🍄 눈으로만 보자!`;if(cmpSay198(t,5)){MS1112.saidWave=MS1112.wave;MS1112.n.say++;MS1112.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){msErr1112(e);}}
setInterval(msFriendTick1112,900);
A13('msh6',3,'버섯 박사','비 갠 뒤 숲에서 버섯 6가지 모두 관찰하기',()=>msKinds1112(),MSK1112.length,{c:120,s:3},'버섯 박사');
/* 길잡이 */
function msAim1112(s){const nr=s?{s,d:Math.hypot(s.x-player.x,s.z-player.z)}:msNear1112({unobs:true});if(!nr)return null;player.yaw=Math.atan2(-(nr.s.x-player.x),-(nr.s.z-player.z));player.pitch=-0.42;return nr;}
{const _go1112=goGo1300;goGo1300=function(go){if(go==='msh1112'){$('#quest').classList.remove('on');G1300.go++;MS1112.n.go++;
  try{const nr=msAim1112();toast(nr?`🍄 저기 버섯! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요. 가까이 가서 눈으로 살펴봐요`:'🍄 버섯이 다 시들었어요. 다음에 비가 그치면 또 올라와요',2.8);}catch(e){msErr1112(e);}return;}
  return _go1112.apply(this,arguments);};}
{const _g1112=goals1300;goals1300=function(){const G=_g1112.apply(this,arguments);try{
  if(msPlaceOk1112()&&!msBonusToday1112()&&!G.some(g=>g.k==='msh1112')){const nr=msNear1112({unobs:true});if(nr&&nr.d<45){const n=msToday1112();
    const it={k:'msh1112',t:`🍄 버섯 관찰 ${n}/${MS_GOAL1112}`,sub:`비 갠 뒤 나무 밑·풀밭에 잠깐 올라와요 · 버섯 노트 ${msKinds1112()}/${MSK1112.length}`,r:Math.min(0.99,n/MS_GOAL1112),rw:`🪙${MS_RW1112} ✨1`,btn:'버섯 찾기',go:'msh1112'};
    let i=-1;for(const k of ['pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){msErr1112(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{MS1112:{get:()=>MS1112,configurable:true},msSpawn1112:{value:msSpawn1112,configurable:true},msWave1112:{value:msWave1112,configurable:true},
  msFrame1112:{value:msFrame1112,configurable:true},msClear1112:{value:msClear1112,configurable:true},msN1112:{value:msN1112,configurable:true},msKinds1112:{value:msKinds1112,configurable:true},
  msToday1112:{value:msToday1112,configurable:true},msNear1112:{value:msNear1112,configurable:true},msAim1112:{value:msAim1112,configurable:true},msLabel1112:{value:msLabel1112,configurable:true},
  msScr1112:{value:msScr1112,configurable:true},msFriend1112:{value:msFriendTick1112,configurable:true},MSK1112:{value:MSK1112,configurable:true},
  goals1112:{value:()=>goals1300(),configurable:true},goGo1112:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
