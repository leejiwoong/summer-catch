/* ================= v1.131 밤 귀뚜라미 소리 따라가기 (C4, v1.128 매미 소리·v1.129 반딧불이 이어서) =================
   - 밤에 노래하는 곤충(왕귀뚜라미 '귀뚤귀뚤~', 인도여치 '찌르르르~', 자이언트웨타 '사각사각~')이 6~40m에 있으면
     그쪽에서 가끔(멀면 6~9초, 가까우면 3~4.5초마다) 노래해요. 소리는 그 곤충 쪽(왼쪽·오른쪽)에서 들리고 가까울수록 커요.
     소리는 '자연 소리' 설정을 따라요(기기 안에서 만든 소리, 파일 없음).
   - 소리를 못 듣는 아이도 찾을 수 있게 노래할 때마다 '🦗 귀뚤귀뚤~' 말풍선(밤 색)이 떠요.
     곤충이 화면 밖이면 화면 옆 ◀/▶, 뒤쪽이면 '뒤에서'로 알려 줘요(버튼·HUD·알림과 겹치면 다른 자리, 자리가 없으면 숨김).
   - 진짜 귀뚜라미처럼 발소리에 놀라요: 노래를 들은 곤충 10m 안에서 뛰면 6초 동안 노래를 멈춰요('🤫 쉿…').
     조이스틱을 살짝 밀어 살금살금 다가가면 계속 노래해요.
   - 노래를 들은 곤충을 잡으면 '🦗 소리를 따라 찾았어요!' 기록(save.trk.cr1131), 처음 한 번 🪙20 ✨1.
     살금살금(10m 안에서 한 번도 안 멈추게) 찾으면 따로 셈. 업적 '귀뚜라미 소리 탐정'(5번, 🪙80 ✨2).
   - 저장: 형식 v13 그대로(trk.cr1131 기록 객체를 잡을 때만 더해요).
*/
const CR1131={next:0,cue:null,tgt:null,quiet:0,n:{song:0,vis:0,edge:0,back:0,hush:0,find:0,sneak:0,hide:0,mute:0},err:null,force:false,noAuto:!!navigator.webdriver,last:null,hidWhy:null};
const CR_MIN1131=6,CR_MAX1131=40,CR_KEEP1131=46,CR_NEAR1131=10,CR_RUN1131=2.4,CR_QUIET1131=6000,CR_RW1131=20,CR_GOAL1131=5;
const CRS1131={cricket:'귀뚤귀뚤~',indkaty:'찌르르르~',weta:'사각사각~'};
function crErr1131(e){if(!CR1131.err){CR1131.err=String(e&&e.stack||e);console.warn('cr1131',e);}}
function crRec1131(){return save.trk&&save.trk.cr1131||null;}
function crN1131(){const r=crRec1131();return (r&&+r.N)||0;}
function crOk1131(){try{return started&&!paused()&&isNight&&!(REG&&REG.id==='ocean');}catch(e){return false;}}
function crAlive1131(c){return !!(c&&!c.gone&&creatures.includes(c)&&c.sp&&CRS1131[c.sp.id]);}
function crD1131(c){return Math.hypot(c.pos.x-player.x,c.pos.z-player.z);}
/* 노래할 곤충: 지금 따라가는 곤충(46m 안)을 먼저, 없으면 6~40m에서 가장 가까운 것 */
function crPick1131(){const g=CR1131.tgt;if(crAlive1131(g)&&!(g.stun>0)){const d=crD1131(g);if(d<=CR_KEEP1131)return {c:g,d};}
  let b=null,bd=1e9;for(const c of creatures){if(!crAlive1131(c)||c.stun>0)continue;const d=crD1131(c);if(d<CR_MIN1131||d>CR_MAX1131)continue;if(d<bd){bd=d;b=c;}}return b?{c:b,d:bd}:null;}
function crDir1131(c){const dx=c.pos.x-player.x,dz=c.pos.z-player.z,d=Math.max(0.01,Math.hypot(dx,dz)),y=player.yaw;
  return {pan:(dx*Math.cos(y)-dz*Math.sin(y))/d,front:(-dx*Math.sin(y)-dz*Math.cos(y))/d,d};}
/* 소리: v1.45 자연 소리(v145) */
function crSing1131(id,pan,k){try{if(typeof v145!=='function')return false;const p=Math.max(-0.9,Math.min(0.9,pan||0)),v=0.03*(k||1);
  if(id==='indkaty'){v145([5200,5000,5150],1.0,{v:v*0.7,pan:p,type:'sawtooth',bp:5100,q:3,vib:[70,420],a:0.06,r:0.2});return true;}
  if(id==='weta'){for(let i=0;i<3;i++)v145([2100,1900],0.16,{v:v*0.8,pan:p,type:'sawtooth',bp:2000,q:2,vib:[40,160],t0:i*0.3,a:0.02,r:0.05});return true;}
  let ok=false;for(let g=0;g<3;g++)for(let i=0;i<4;i++)ok=v145([4550,4450],0.035,{v,pan:p,type:'sine',bp:4500,q:4,t0:g*0.42+i*0.062,a:0.005,r:0.018})||ok;return ok;}catch(e){crErr1131(e);return false;}}
function crCue1131(o){o=o||{};try{const nr=o.c?{c:o.c,d:crD1131(o.c)}:crPick1131();if(!nr)return null;const c=nr.c,dr=crDir1131(c),k=Math.max(0.3,Math.min(1,1-(nr.d-6)/40));
  const sang=soundOn&&crSing1131(c.sp.id,dr.pan,k);if(!sang)CR1131.n.mute++;
  CR1131.tgt=c;c.cr1131=Math.max(c.cr1131||0,nr.d);if(nr.d<CR_NEAR1131&&c.crHush1131==null)c.crHush1131=0;CR1131.n.song++;
  CR1131.cue={c,t0:performance.now(),dur:o.dur||2800,w:CRS1131[c.sp.id]||'귀뚤귀뚤~',hush:false};crShow1131();
  if(!o.quiet)setTimeout(()=>{try{if(crOk1131())tip('cr1131','🦗 풀숲에서 노래하는 소리가 들려요! 말풍선 쪽으로 가 봐요. 가까이 가면 살금살금 걸어야 노래를 멈추지 않아요.');}catch(e){}},900);
  return {id:c.sp.id,d:Math.round(nr.d),pan:+dr.pan.toFixed(2),sang:!!sang};}catch(e){crErr1131(e);return null;}}
/* 발소리에 놀라 노래 멈추기 */
function crHush1131(force){try{const c=CR1131.tgt,t=performance.now();if(!crAlive1131(c)||!c.cr1131||t<CR1131.quiet)return false;
  const d=crD1131(c);if(!force&&(d>=CR_NEAR1131||!(player.speed>CR_RUN1131)))return false;
  CR1131.quiet=t+CR_QUIET1131;CR1131.n.hush++;c.crHush1131=(c.crHush1131||0)+1;
  CR1131.cue={c,t0:t,dur:2400,w:'쉿…',hush:true};crShow1131();
  setTimeout(()=>{try{if(crOk1131())tip('cr1131q','🤫 발소리가 크면 곤충이 놀라 노래를 멈춰요. 조이스틱을 살짝 밀어 살금살금 다가가 봐요!');}catch(e){}},700);
  CR1131.next=Math.max(CR1131.next,CR1131.quiet+R(300,900));return true;}catch(e){crErr1131(e);return false;}}
/* 말풍선 */
document.body.insertAdjacentHTML('beforeend','<div id="cr1131"><b></b><small></small></div>');
const _crV1131=new T.Vector3();
function crObs1131(){const t=performance.now();if(CR1131.obsT&&t-CR1131.obsT<1000)return CR1131.obs;const A=[],vw=innerWidth,vh=innerHeight;
  for(const b of document.querySelectorAll('body *')){if(b.id==='cr1131'||b.closest('#cr1131')||b.tagName==='CANVAS'||b.closest('.ov'))continue;const isB=b.matches('button,[role=button]');
    const cs=getComputedStyle(b);if(!isB&&cs.position!=='fixed'&&cs.position!=='absolute')continue;const r=b.getBoundingClientRect();if(r.width<2||r.height<2||r.width*r.height>vw*vh*0.3)continue;if(r.right<0||r.bottom<0||r.left>vw||r.top>vh)continue;
    if(cs.visibility==='hidden'||+cs.opacity<0.05||cs.display==='none')continue;if(isB&&cs.pointerEvents==='none')continue;A.push([r.left,r.top,r.right,r.bottom,b.id||b.className||b.tagName]);}
  CR1131.obsT=t;CR1131.obs=A;return A;}
function crHit1131(el){const lr=el.getBoundingClientRect();for(const r of crObs1131())if(lr.left<r[2]&&r[0]<lr.right&&lr.top<r[3]&&r[1]<lr.bottom){CR1131.hit=String(r[4]).slice(0,30);return true;}return false;}
/* v1.160.1: 정해 둔 옆 자리 12곳이 왼쪽 HUD·알림에 다 막히면(세로 폰 'tl@edge') 8px 격자에서 아무것도 안 겹치는 가장 가까운 곳을 찾아요(v1.157.1 매미 sgGrid1128과 같은 방식) */
function crGrid1131(el){try{const side=el.dataset.side==='r'?'r':'l',W=innerWidth,H=innerHeight;el.style.left=Math.round(side==='r'?W*0.8:W*0.2)+'px';el.style.top=Math.round(H*0.42)+'px';
  const r0=el.getBoundingClientRect(),w=r0.width,h=r0.height,ox=r0.left-parseFloat(el.style.left),oy=r0.top-parseFloat(el.style.top),obs=crObs1131();let best=null,bd=1e18;
  for(let y=40;y<=H-h-24;y+=8)for(let x=4;x<=W-w-4;x+=8){let ok=true;for(const r of obs)if(x<r[2]&&r[0]<x+w&&y<r[3]&&r[1]<y+h){ok=false;break;}if(!ok)continue;
    const wrong=(side==='r')!==(x+w/2>=W/2),d=Math.hypot(x-r0.left,y-r0.top)+(wrong?5000:0);if(d<bd){bd=d;best={x,y};}}
  if(!best)return false;el.style.left=Math.round(best.x-ox)+'px';el.style.top=Math.round(best.y-oy)+'px';CR1131.n.grid=(CR1131.n.grid||0)+1;return true;}catch(e){return false;}}
function crShow1131(){const el=$('#cr1131');if(!el)return;try{const q=CR1131.cue;
  const end=q&&(performance.now()-q.t0>q.dur||!crAlive1131(q.c)||q.c.stun>0);
  if(!q||end||!crOk1131()){el.className='';CR1131.vis=null;if(end)CR1131.cue=null;return;}
  const c=q.c,dr=crDir1131(c);_crV1131.set(c.pos.x,c.pos.y+0.45,c.pos.z).project(camera);
  const sx=(_crV1131.x+1)/2*innerWidth,sy=(1-_crV1131.y)/2*innerHeight,inF=_crV1131.z<1&&_crV1131.z>-1&&dr.front>0;
  const b=el.querySelector('b'),sm=el.querySelector('small'),dm=Math.max(1,Math.round(dr.d)),near=dr.d<CR_NEAR1131;let mode;
  const word=q.hush?'🤫 쉿… 노래를 멈췄어요':'🦗 '+q.w,sub=q.hush?'살금살금 다가가면 다시 불러요':near?`${dm}m · 살금살금 다가가요`:`노래하는 쪽 · ${dm}m`;
  if(inF&&sx>40&&sx<innerWidth-40&&sy>40&&sy<innerHeight-30){mode='in';b.textContent=word;sm.textContent=sub;
    el.style.left=Math.round(sx)+'px';el.style.top=Math.round(Math.max(60,sy))+'px';delete el.dataset.side;}
  else{const right=dr.front<-0.6?dr.pan>=0:inF?sx>=innerWidth/2:dr.pan>=0;mode=dr.front<-0.6?'back':'edge';const w=q.hush?'🤫 쉿…':'🦗 '+q.w;
    b.textContent=mode==='back'?(right?`뒤에서 ${w} ▶`:`◀ ${w} 뒤에서`):(right?`${w} ▶`:`◀ ${w}`);sm.textContent=`${right?'오른쪽':'왼쪽'}${mode==='back'?' 뒤':''} · ${dm}m`;
    el.style.left=Math.round(right?innerWidth*0.8:innerWidth*0.2)+'px';el.style.top=Math.round(innerHeight*0.42)+'px';el.dataset.side=right?'r':'l';}
  el.className='on '+mode+(q.hush?' hush':'');let hid=crHit1131(el);
  if(hid&&mode!=='in'){for(const [fx,fy] of [[0.2,0.55],[0.08,0.42],[0.08,0.55],[0.2,0.3],[0.3,0.42],[0.3,0.62],[0.08,0.66],[0.25,0.5],[0.35,0.5],[0.35,0.36],[0.42,0.62],[0.42,0.3]]){el.style.left=Math.round(el.dataset.side==='r'?innerWidth*(1-fx):innerWidth*fx)+'px';el.style.top=Math.round(innerHeight*fy)+'px';if(!(hid=crHit1131(el)))break;}}
  if(hid&&mode==='in'){const x0=parseFloat(el.style.left),y0=parseFloat(el.style.top),W2=el.offsetWidth/2+6;for(const [dx,dy] of [[0,-50],[0,50],[0,-90],[0,90],[80,0],[-80,0],[80,50],[-80,50]]){const x=Math.max(W2,Math.min(innerWidth-W2,x0+dx));el.style.left=Math.round(x)+'px';el.style.top=Math.round(y0+dy)+'px';if(!(hid=crHit1131(el)))break;}
    if(hid){const x=Math.max(W2,Math.min(innerWidth-W2,x0));for(const fy of [0.44,0.38,0.52,0.6]){el.style.left=Math.round(x)+'px';el.style.top=Math.round(innerHeight*fy)+'px';if(!(hid=crHit1131(el)))break;}}
    /* 곤충이 화면 가운데(조준점·이름표·알림 근처)면 둘레 자리가 다 막힐 수 있어요 → 곤충 쪽 화면 옆으로, 그래도 막히면 반대쪽 옆으로 */
    if(hid){const s0=sx>=innerWidth/2?'r':'l';mode='edge';el.className='on edge'+(q.hush?' hush':'');CR1131.n.side=(CR1131.n.side||0)+1;
      for(const side of [s0,s0==='r'?'l':'r']){el.dataset.side=side;for(const [fx,fy] of [[0.2,0.42],[0.2,0.55],[0.08,0.42],[0.08,0.55],[0.2,0.3],[0.3,0.62],[0.08,0.66],[0.25,0.5],[0.35,0.5],[0.35,0.36],[0.42,0.62],[0.42,0.3]]){el.style.left=Math.round(side==='r'?innerWidth*(1-fx):innerWidth*fx)+'px';el.style.top=Math.round(innerHeight*fy)+'px';if(!(hid=crHit1131(el)))break;}if(!hid)break;}}}
  if(hid&&mode!=='in'&&crGrid1131(el))hid=crHit1131(el);
  if(hid){el.className='';CR1131.vis=null;CR1131.n.hide++;CR1131.hidWhy=CR1131.hit+'@'+mode;return;}
  if(!CR1131.vis||CR1131.vis.mode!==mode){if(mode==='in')CR1131.n.vis++;else if(mode==='edge')CR1131.n.edge++;else CR1131.n.back++;}
  CR1131.vis={mode,t:b.textContent,hush:q.hush};}catch(e){el.className='';crErr1131(e);}}
setInterval(()=>{try{if(crOk1131())crHush1131();}catch(e){}crShow1131();},150);
/* 저절로 노래 */
function crTick1131(){try{if(!crOk1131())return;const t=performance.now();if(CR1131.cue&&!CR1131.cue.hush)return;if(t<CR1131.next||t<CR1131.quiet)return;
  if(CR1131.noAuto&&!CR1131.force){CR1131.next=t+2000;return;}
  const nr=crPick1131();if(!nr){CR1131.next=t+2000;return;}
  crCue1131({c:nr.c});CR1131.next=t+(nr.d<CR_NEAR1131?R(3000,4500):R(6000,9000));}catch(e){crErr1131(e);}}
setInterval(crTick1131,500);
document.head.insertAdjacentHTML('beforeend',`<style id="cr1131s">
#cr1131{position:fixed;z-index:6;pointer-events:none;display:none;text-align:center;background:rgba(22,32,66,.92);color:#eaf2ff;border-radius:16px;padding:4px 11px 5px;box-shadow:0 2px 10px rgba(0,0,0,.35);border:2px solid #9fc0ff;max-width:250px;white-space:nowrap}
#cr1131.on{display:block;animation:crPop1131 .7s ease-out}
#cr1131.in{transform:translate(-50%,-100%)}
#cr1131.edge[data-side=l],#cr1131.back[data-side=l]{transform:translate(0,-50%)}#cr1131.edge[data-side=r],#cr1131.back[data-side=r]{transform:translate(-100%,-50%)}
#cr1131.back{border-color:#c0a0ff}
#cr1131.hush{background:rgba(40,40,52,.9);border-color:#a8a8b8;color:#f2f2f6}
#cr1131 b{display:block;font:16px/1.2 'Jua',system-ui,sans-serif}#cr1131 small{display:block;font:12px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.9;margin-top:1px}
@keyframes crPop1131{0%{opacity:0;margin-top:8px}35%{opacity:1;margin-top:-3px}100%{margin-top:0}}
</style>`);
/* 노래를 들은 곤충을 잡으면 기록 */
function crToastLater1131(msg,first){let k=0;const f=()=>{try{if(paused()&&k++<80){setTimeout(f,500);return;}toast(msg,2.8);
  if(first)setTimeout(()=>{try{tip('cr1131f','🦗 귀뚜라미는 수컷이 날개를 비벼서 노래해요. 다가오는 발소리를 느끼면 노래를 뚝 멈추고 숨어요!');}catch(e){}},3200);}catch(e){}};setTimeout(f,1500);}
function crFound1131(c){try{const td=dstr(),o=crRec1131()||{N:0,n:0,s:0,b:0};if(o.d!==td){o.d=td;o.n=0;}
  o.N=(+o.N||0)+1;o.n=(+o.n||0)+1;const sneak=c.crHush1131===0;if(sneak)o.s=(+o.s||0)+1;o.b=Math.max(+o.b||0,Math.round(c.cr1131||0));
  save.trk=save.trk||{};save.trk.cr1131=o;CR1131.n.find++;if(sneak)CR1131.n.sneak++;const first=o.N===1,dm=Math.round(c.cr1131||0);
  const msg=`🦗 소리를 따라 찾았어요! (${dm}m 밖에서 들은 ${CRS1131[c.sp.id]||'노래'})${sneak?' · 살금살금 성공':''}${first?` 🪙${CR_RW1131} ✨1`:` · ${o.N}번째`}`;CR1131.last=msg;
  if(first)addCur(CR_RW1131,1);else persist();crToastLater1131(msg,first);
  if(CR1131.tgt===c){CR1131.tgt=null;CR1131.cue=null;}try{achSoon();}catch(e){}return o;}catch(e){crErr1131(e);return null;}}
{const _sc1131=startCine;startCine=function(o,c,how,at){try{if(c&&c.cr1131&&!c.crGot1131&&c.sp&&CRS1131[c.sp.id]){c.crGot1131=1;crFound1131(c);}}catch(e){crErr1131(e);}return _sc1131.apply(this,arguments);};}
A13('cr5',3,'귀뚜라미 소리 탐정','밤에 노래 소리를 따라가서 노래하는 곤충 5번 잡기',()=>crN1131(),CR_GOAL1131,{c:80,s:2});
/* 점검용: 노래하는 곤충을 앞(side 라디안만큼 돌린 쪽) d m에 놓기 */
function crSpawn1131(id,d,side){try{const sp=SPI[id||'cricket'];if(!sp)return null;d=d||12;const y=player.yaw+(side||0),x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
  const c=makeCreature(sp,{p:new T.Vector3(x,heightAt(x,z),z)});c.rare=false;c.cool=99;c.flee=0;return c;}catch(e){crErr1131(e);return null;}}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{CR1131:{get:()=>CR1131,configurable:true},crCue1131:{value:crCue1131,configurable:true},crPick1131:{value:crPick1131,configurable:true},
  crDir1131:{value:crDir1131,configurable:true},crShow1131:{value:crShow1131,configurable:true},crTick1131:{value:crTick1131,configurable:true},crN1131:{value:crN1131,configurable:true},
  crHush1131:{value:crHush1131,configurable:true},crSpawn1131:{value:crSpawn1131,configurable:true},crFound1131:{value:crFound1131,configurable:true},crRec1131:{value:crRec1131,configurable:true}});}catch(e){}}
