/* ================= v1.111 비 오는 날 물웅덩이 개구리 손님 (💦 v1.110 물웅덩이 이어서, C4) =================
   - 비가 오고 물웅덩이(v1.110)가 생기면, 가끔 그 지역 개구리 친구가 웅덩이에 놀러 와서 첨벙첨벙 놀아요(물결·물방울).
     한 번에 최대 2마리, 비가 시작되고 10~18초 뒤 첫 손님, 그다음은 45~75초마다. 그 지역에 개구리가 없으면 안 와요(밤 친구는 밤에만).
   - 처음 오면 '🐸 물웅덩이에 ○○가 놀러 왔어요!' 알림(비마다 한 번), 같이 다니는 친구(v1.98)도 알려 줘요.
   - 웅덩이 손님을 잡으면 오늘 첫 손님 🪙20 ✨1(하루 한 번), 처음 잡으면 '개구리는 피부로도 숨을 쉬어요' 팁.
   - 웅덩이가 마르면 남은 손님은 (멀리 있을 때) 조용히 돌아가요.
   - 길잡이: 웅덩이 손님이 있고 오늘 첫 손님을 아직 안 잡았으면 '🐸 웅덩이 개구리 손님'·'개구리 보기'(그쪽 바라보기).
   - 업적 '웅덩이 손님 친구'(웅덩이 손님 5마리 잡기, 🪙80 ✨2).
   - 저장: 형식 v13 그대로. save.trk.pdf1111 {d,n,N,b}는 잡을 때만 써요.
*/
const PF1111={list:[],next:0,rainId:-1,toastRain:-1,sayRain:-1,pend:null,force:null,err:null,last:null,
  n:{spawn:0,catch:0,bonus:0,leave:0,splash:0,say:0,go:0,toast:0}};
const PF_RW1111=20;
function pfErr1111(e){if(!PF1111.err){PF1111.err=String(e&&e.stack||e);console.warn('pf1111',e);}}
function pfRec1111(){try{const s=save.trk&&save.trk.pdf1111;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function pfN1111(){const r=pfRec1111();return (r&&+r.N)||0;}
function pfBonusToday1111(){const r=pfRec1111();return !!(r&&r.b===dstr());}
/* 이 지역에서 지금 나올 수 있는 개구리 친구(흔한 친구 위주, tier 3까지) */
function pfCands1111(){try{if(!REG)return[];return SPECIES.filter(s=>s.reg===REG.id&&s.model==='frog'&&s.mode==='hop'&&timeOk(s)&&(s.tier||1)<=3);}catch(e){return[];}}
function pfPickSp1111(){const A=pfCands1111();if(!A.length)return null;if(PF1111.force&&PF1111.force.sp){const f=A.find(s=>s.id===PF1111.force.sp);if(f)return f;}
  let tot=0;const w=A.map(s=>{const v=1/(s.tier||1);tot+=v;return v;});let r=Math.random()*tot;for(let i=0;i<A.length;i++){r-=w[i];if(r<=0)return A[i];}return A[0];}
function pfAlive1111(){PF1111.list=PF1111.list.filter(c=>!c.gone&&creatures.indexOf(c)>=0);return PF1111.list;}
function pfPuddle1111(c){if(!c||!c.pd1111)return null;return PD1110.list.find(p=>p.id===c.pd1111)||null;}
/* 손님을 맞을 웅덩이 고르기: 다 자란(s>0.6) 웅덩이, 내게서 7~30m, 앞쪽 우선, 이미 손님 있는 웅덩이 빼기 */
function pfPickPuddle1111(o){o=o||{};const fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw),busy=new Set(pfAlive1111().map(c=>c.pd1111));let best=null,bs=-1e9;
  for(const p of PD1110.list){if(p.s<0.6||busy.has(p.id))continue;const dx=p.x-player.x,dz=p.z-player.z,d=Math.hypot(dx,dz);
    if(!o.any&&(d<7||d>30))continue;const cs=d>0.01?(dx*fx+dz*fz)/d:1,sc=cs*10-Math.abs(d-14)*0.3+Math.random()*2;if(sc>bs){bs=sc;best=p;}}return best;}
/* 웅덩이에 손님 하나(점검: o.p 웅덩이·o.sp 종 지정) */
function pfSpawn1111(o){o=o||{};try{const p=o.p||pfPickPuddle1111(o);if(!p)return null;const sp=o.sp?SPI[o.sp]:pfPickSp1111();if(!sp)return null;
  const a=Math.random()*6.283,k=Math.random()*0.35*p.r*Math.max(0.6,p.s),x=p.x+Math.cos(a)*k,z=p.z+Math.sin(a)*k;
  const c=makeCreature(sp,{p:new T.Vector3(x,heightAt(x,z),z)});if(!c)return null;c.pd1111=p.id;c.home.set(p.x,heightAt(p.x,p.z),p.z);c.target.copy(c.home);c.pfT1111=now+R(0.8,2);
  PF1111.list.push(c);PF1111.n.spawn++;
  if(PF1111.toastRain!==PD1110.rainId&&c.dist<26&&!o.quiet){PF1111.toastRain=PD1110.rainId;PF1111.n.toast++;
    const nm=save.dex&&save.dex[sp.id]?sp.name:'개구리 친구';const t=`🐸 물웅덩이에 ${nm}${josa(nm,'이','가')} 놀러 왔어요! 살금살금 다가가 봐요`;PF1111.last=t;toast(t,2.8);}
  return c;}catch(e){pfErr1111(e);return null;}}
/* 손님이 웅덩이 안에 있으면 가끔 첨벙(물결·물방울) */
function pfSplash1111(c,p){const y=p.y+0.06;try{cBurst('water',{x:c.pos.x,y,z:c.pos.z},8,0.32);}catch(e){}
  p.rip=0;p.U.uSp.value.set((c.pos.x-p.x)/p.r,(c.pos.z-p.z)/p.r);PF1111.n.splash++;if(c.dist<9){try{sfx('plop');}catch(e){}}}
function pfTick1111(){try{if(!started||typeof PD1110==='undefined')return;const L=pfAlive1111(),rain=pdRaining1110(),ok=pdPlaceOk1110();
  if(PF1111.rainId!==PD1110.rainId){PF1111.rainId=PD1110.rainId;PF1111.next=now+R(10,18);}
  if(PF1111.pend&&!paused()){const m=PF1111.pend;PF1111.pend=null;toast(m.t,m.s);if(m.tip)setTimeout(()=>{try{tip('pdf1111',m.tip);}catch(e){}},2600);}
  for(const c of L.slice()){const p=pfPuddle1111(c);
    if(!p||!ok){if(c.dist>9||!ok){removeCreature(c);PF1111.n.leave++;}continue;}
    if(paused()||c.stun>0)continue;const din=Math.hypot(c.pos.x-p.x,c.pos.z-p.z);
    if(din<p.r*p.s*0.85&&c.dist<32&&now>c.pfT1111){c.pfT1111=now+R(2.4,4.4);pfSplash1111(c,p);}}
  if(!rain||!ok||paused()||now<PF1111.next)return;
  if(pfAlive1111().length>=2){PF1111.next=now+R(8,14);return;}
  const c=pfSpawn1111();PF1111.next=now+(c?R(45,75):R(4,7));
  if(c)pfFriendSay1111(c);}catch(e){pfErr1111(e);}}
setInterval(pfTick1111,500);
/* 웅덩이 물은 땅보다 3.5cm 높아서 작은 개구리(특히 땅에 납작한 그림)가 물에 가려 안 보여요 → 웅덩이 안에서는 물 위로 살짝 띄워요(보이는 자리만, 실제 위치는 그대로) */
{const _uc1111=updCreature;updCreature=function(c,dt,t){const o=_uc1111.apply(this,arguments);try{if(c&&c.pd1111&&!c.gone&&c.mesh){const p=pfPuddle1111(c);
  if(p&&p.s>0.05&&Math.hypot(c.pos.x-p.x,c.pos.z-p.z)<p.r*p.s*1.05)c.mesh.position.y+=0.05;}}catch(e){pfErr1111(e);}return o;};}
/* 같이 다니는 친구가 알려 주기(비마다 한 번) */
function pfFriendSay1111(c){try{if(typeof cmpPet198!=='function'||PF1111.sayRain===PD1110.rainId)return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi||c.dist>26)return;
  const t=`${p.nm}: 저기 물웅덩이에 개구리가 놀고 있어! 🐸`;if(!paused()&&!CMP198.say&&!CMP198.pend&&cmpSay198(t,5)){PF1111.sayRain=PD1110.rainId;PF1111.n.say++;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){pfErr1111(e);}}
setInterval(()=>{try{if(PF1111.sayRain===PD1110.rainId)return;const c=pfAlive1111().find(q=>q.dist<22);if(c)pfFriendSay1111(c);}catch(e){}},1500);
/* 잡으면: 오늘 첫 손님 🪙20 ✨1 */
function pfCatch1111(c){const td=dstr(),o=pfRec1111()||{N:0,n:0};if(o.d!==td){o.d=td;o.n=0;}o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;save.trk=save.trk||{};save.trk.pdf1111=o;PF1111.n.catch++;
  const i=PF1111.list.indexOf(c);if(i>=0)PF1111.list.splice(i,1);
  let t=`🐸 웅덩이 손님을 잡았어요! (모두 ${o.N}마리)`,s=2.2;
  if(o.b!==td){o.b=td;PF1111.n.bonus++;addCur(PF_RW1111,1);t=`🐸 오늘 첫 웅덩이 손님! 🪙${PF_RW1111} ✨1`;s=2.8;}else persist();
  PF1111.pend={t,s,tip:o.N===1?'🐸 개구리는 피부로도 숨을 쉬어서 피부가 늘 촉촉해야 해요. 그래서 비 오는 날엔 신나서 밖으로 나와요!':null};PF1111.last=t;try{achSoon();}catch(e){}}
{const _sc1111=startCine;startCine=function(o,c,how,at){try{if(c&&c.pd1111&&!c.pfGot1111){c.pfGot1111=1;pfCatch1111(c);}}catch(e){pfErr1111(e);}return _sc1111.apply(this,arguments);};}
{const _br1111=buildRegion;buildRegion=function(){PF1111.list=[];PF1111.next=now+R(10,18);return _br1111.apply(this,arguments);};}
A13('pdf5',2,'웅덩이 손님 친구','비 오는 날 물웅덩이에 놀러 온 개구리 5마리 잡기',()=>pfN1111(),5,{c:80,s:2});
/* 길잡이 */
function pfNear1111(){let b=null,bd=1e9;for(const c of pfAlive1111()){if(!pfPuddle1111(c))continue;if(c.dist<bd){bd=c.dist;b=c;}}return b;}
function pfAim1111(c){c=c||pfNear1111();if(!c)return null;player.yaw=Math.atan2(-(c.pos.x-player.x),-(c.pos.z-player.z));player.pitch=-0.3;return c;}
{const _go1111=goGo1300;goGo1300=function(go){if(go==='pf1111'){$('#quest').classList.remove('on');G1300.go++;PF1111.n.go++;
  try{const c=pfAim1111();toast(c?`🐸 저기 물웅덩이에 개구리! 약 ${Math.max(1,Math.round(c.dist))}m 앞이에요. 살금살금 다가가요`:'🐸 개구리 손님이 돌아갔어요. 비가 오면 또 놀러 와요',2.8);}catch(e){pfErr1111(e);}return;}
  return _go1111.apply(this,arguments);};}
{const _g1111=goals1300;goals1300=function(){const G=_g1111.apply(this,arguments);try{
  if(pdPlaceOk1110()&&!pfBonusToday1111()&&!G.some(g=>g.k==='pf1111')){const c=pfNear1111();if(c&&c.dist<45){
    const it={k:'pf1111',t:'🐸 웅덩이 개구리 손님',sub:'비 오는 날 물웅덩이에 놀러 와요. 살금살금 다가가 잡아 봐요',r:0,rw:`🪙${PF_RW1111} ✨1`,btn:'개구리 보기',go:'pf1111'};
    let i=G.findIndex(g=>g.k==='pdl1110');i=i>=0?i+1:(G[0]&&G[0].k==='rbw1109'?1:0);G.splice(i,0,it);G1300.last=G;}}}catch(e){pfErr1111(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{PF1111:{get:()=>PF1111,configurable:true},pfSpawn1111:{value:pfSpawn1111,configurable:true},pfTick1111:{value:pfTick1111,configurable:true},
  pfCands1111:{value:()=>pfCands1111().map(s=>s.id),configurable:true},pfN1111:{value:pfN1111,configurable:true},pfAlive1111:{value:pfAlive1111,configurable:true},pfAim1111:{value:pfAim1111,configurable:true},
  goals1111:{value:()=>goals1300(),configurable:true},goGo1111:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
