/* ================= v1.128 매미 소리 따라 허물 찾기 (v1.126 매미 허물 이어서, C4) =================
   - 낮에 허물이 붙은 나무가 멀리(12~45m) 있으면, 그 나무 쪽에서 가끔(7~11초마다) 매미가 울어요.
     참매미 '맴맴맴~', 말매미 '차르르르~', 애매미 '쓰름쓰름~'. 소리는 나무가 있는 쪽(왼쪽·오른쪽)에서 들리고, 가까울수록 커져요.
     소리는 '자연 소리' 설정을 따라요(기기 안에서 만든 소리, 파일 없음).
   - 소리를 못 듣는 아이도 찾을 수 있게, 울 때마다 그 나무 위에 '🎵 맴맴맴~' 말풍선이 잠깐 떠요.
     나무가 화면 밖이면 화면 옆에 '◀ 🎵 맴맴~' / '맴맴~ 🎵 ▶', 뒤쪽이면 '뒤에서 🎵'로 알려 줘요(버튼과 겹치면 숨김).
   - 날개돋이 중인 매미(드묾)는 아직 울지 못해서 소리가 안 나요.
   - 소리를 들은 허물을 주우면 '🎵 소리를 따라 찾았어요!' 기록(save.trk.cs1126.sf), 처음 한 번 🪙20.
     업적 '매미 소리 탐정'(소리 따라 5번, 🪙80 ✨2). 허물 상자 안내 상자에 '소리 따라 n번' 한 줄.
   - 저장: 형식 v13 그대로(기존 cs1126 기록 객체에 sf 칸만 더해요, 주울 때만).
*/
const SG1128={next:0,cue:null,n:{song:0,vis:0,edge:0,back:0,follow:0,hide:0,mute:0},err:null,force:false,last:null,lastK:null};
const SG_MIN1128=12,SG_MAX1128=45,SG_RW1128=20,SG_GOAL1128=5;
const SGW1128={cham:'맴맴맴~',mal:'차르르르~',ae:'쓰름쓰름~'};
function sgErr1128(e){if(!SG1128.err){SG1128.err=String(e&&e.stack||e);console.warn('sg1128',e);}}
function sgN1128(){const r=csRec1126();return (r&&+r.sf)||0;}
/* 소리: v1.45 자연 소리(v145)로, 좌우 pan·크기 k */
function sgSing1128(kid,pan,k){try{if(typeof v145!=='function')return false;const p=Math.max(-0.9,Math.min(0.9,pan||0)),v=0.026*(k||1);
  if(kid==='mal'){for(let i=0;i<3;i++)v145([3100,3300,3150],0.55,{v:v*0.8,pan:p,type:'sawtooth',bp:3200,q:2.5,vib:[38,260],t0:i*0.6,a:0.05,r:0.15});return true;}
  if(kid==='ae'){for(let i=0;i<4;i++){v145([4200,3600],0.16,{v,pan:p,type:'triangle',bp:3900,q:2,t0:i*0.42,a:0.01,r:0.05});v145([3300,3500],0.18,{v:v*0.9,pan:p,type:'triangle',bp:3400,q:2,t0:i*0.42+0.19,a:0.01,r:0.06});}return true;}
  for(let i=0;i<4;i++)v145([2600,3000,2800],0.26,{v,pan:p,type:'sawtooth',bp:2900,q:3,vib:[24,120],t0:i*0.36,a:0.03,r:0.08});
  v145([2900,2500],0.7,{v:v*0.8,pan:p,type:'sawtooth',bp:2700,q:3,vib:[20,90],t0:1.44,a:0.05,r:0.4});return true;}catch(e){sgErr1128(e);return false;}}
/* 울 허물 고르기: 안 주운 허물(날개돋이 빼고) 중 12~45m에서 가장 가까운 것 */
function sgPick1128(){let b=null,bd=1e9;for(const s of CS1126.list){if(s.got||s.fly>=0||s.k.rare)continue;const d=Math.hypot(s.x-player.x,s.z-player.z);if(d<SG_MIN1128||d>SG_MAX1128)continue;if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
/* 나무 쪽 방향: pan(-1 왼쪽 ~ 1 오른쪽), front(앞쪽이면 +) */
function sgDir1128(s){const dx=s.x-player.x,dz=s.z-player.z,d=Math.max(0.01,Math.hypot(dx,dz)),y=player.yaw;
  return {pan:(dx*Math.cos(y)-dz*Math.sin(y))/d,front:(-dx*Math.sin(y)-dz*Math.cos(y))/d,d};}
function sgOk1128(){try{return started&&!paused()&&csPlaceOk1126()&&!isNight;}catch(e){return false;}}
function sgCue1128(o){o=o||{};try{const nr=o.s?{s:o.s,d:Math.hypot(o.s.x-player.x,o.s.z-player.z)}:sgPick1128();if(!nr)return null;const s=nr.s,dr=sgDir1128(s),k=Math.max(0.3,Math.min(1,1-(nr.d-10)/45));
  const sang=soundOn&&sgSing1128(s.k.id,dr.pan,k);if(!sang)SG1128.n.mute++;
  s.sg1128=Math.max(s.sg1128||0,nr.d);SG1128.n.song++;SG1128.lastK=s.k.id;SG1128.cue={s,t0:performance.now(),dur:o.dur||2800,w:SGW1128[s.k.id]||'맴맴~'};sgShow1128();
  if(!o.quiet)setTimeout(()=>{try{if(sgOk1128())tip('sg1128','🎵 매미 소리가 들려요! 소리 나는 쪽 나무에 허물이 붙어 있을지 몰라요. 말풍선 쪽으로 가 봐요.');}catch(e){}},900);
  return {k:s.k.id,d:Math.round(nr.d),pan:+dr.pan.toFixed(2),sang:!!sang};}catch(e){sgErr1128(e);return null;}}
/* 말풍선 */
document.body.insertAdjacentHTML('beforeend','<div id="sg1128"><b></b><small></small></div>');
const _sgV1128=new T.Vector3();
/* 피할 자리: 보이는 버튼 + 화면에 떠 있는 작은 HUD 조각(지도·하트·코인·안내 글 등). 말풍선이 떠 있는 동안 1초마다 다시 모아요 */
function sgObs1128(){const t=performance.now();if(SG1128.obsT&&t-SG1128.obsT<1000)return SG1128.obs;const A=[],vw=innerWidth,vh=innerHeight;
  for(const b of document.querySelectorAll('body *')){if(b.id==='sg1128'||b.closest('#sg1128')||b.tagName==='CANVAS'||b.closest('.ov'))continue;const isB=b.matches('button,[role=button]');
    const cs=getComputedStyle(b);if(!isB&&cs.position!=='fixed'&&cs.position!=='absolute')continue;const r=b.getBoundingClientRect();if(r.width<2||r.height<2||r.width*r.height>vw*vh*0.3)continue;if(r.right<0||r.bottom<0||r.left>vw||r.top>vh)continue;
    if(cs.visibility==='hidden'||+cs.opacity<0.05||cs.display==='none')continue;if(isB&&cs.pointerEvents==='none')continue;A.push([r.left,r.top,r.right,r.bottom,b.id||b.className||b.tagName]);}
  SG1128.obsT=t;SG1128.obs=A;return A;}
function sgHit1128(el){const lr=el.getBoundingClientRect();for(const r of sgObs1128())if(lr.left<r[2]&&r[0]<lr.right&&lr.top<r[3]&&r[1]<lr.bottom){SG1128.hit=String(r[4]).slice(0,30);return true;}return false;}
function sgGrid1128(el){try{const side=el.dataset.side==='r'?'r':'l',W=innerWidth,H=innerHeight;el.style.left=Math.round(side==='r'?W*0.8:W*0.2)+'px';el.style.top=Math.round(H*0.42)+'px';
  const r0=el.getBoundingClientRect(),w=r0.width,h=r0.height,ox=r0.left-parseFloat(el.style.left),oy=r0.top-parseFloat(el.style.top),obs=sgObs1128();let best=null,bd=1e18;
  for(let y=40;y<=H-h-24;y+=8)for(let x=4;x<=W-w-4;x+=8){let ok=true;for(const r of obs)if(x<r[2]&&r[0]<x+w&&y<r[3]&&r[1]<y+h){ok=false;break;}if(!ok)continue;
    const wrong=(side==='r')!==(x+w/2>=W/2),d=Math.hypot(x-r0.left,y-r0.top)+(wrong?5000:0);if(d<bd){bd=d;best={x,y};}}
  if(!best)return false;el.style.left=Math.round(best.x-ox)+'px';el.style.top=Math.round(best.y-oy)+'px';SG1128.n.grid=(SG1128.n.grid||0)+1;return true;}catch(e){return false;}}
function sgShow1128(){const el=$('#sg1128');if(!el)return;try{const c=SG1128.cue;
  if(!c||performance.now()-c.t0>c.dur||c.s.got||!CS1126.list.includes(c.s)||!sgOk1128()){el.className='';SG1128.vis=null;if(c&&(c.s.got||!CS1126.list.includes(c.s)||performance.now()-c.t0>c.dur))SG1128.cue=null;return;}
  const s=c.s,t=s.t,dr=sgDir1128(s),top=t&&t.H?t.y+Math.min(t.H*0.75,7):s.y+2.5;_sgV1128.set(t?t.x:s.x,top,t?t.z:s.z).project(camera);
  const sx=(_sgV1128.x+1)/2*innerWidth,sy=(1-_sgV1128.y)/2*innerHeight,inF=_sgV1128.z<1&&_sgV1128.z>-1&&dr.front>0;
  const b=el.querySelector('b'),sm=el.querySelector('small'),dm=Math.max(1,Math.round(dr.d));let mode;
  if(inF&&sx>40&&sx<innerWidth-40&&sy>40&&sy<innerHeight-30){mode='in';b.textContent='🎵 '+c.w;sm.textContent=`소리 나는 나무 · ${dm}m`;
    el.style.left=Math.round(sx)+'px';el.style.top=Math.round(Math.max(60,sy))+'px';}
  else{const right=dr.front<-0.6?dr.pan>=0:inF?sx>=innerWidth/2:dr.pan>=0;mode=dr.front<-0.6?'back':'edge';
    b.textContent=mode==='back'?(right?`뒤에서 🎵 ${c.w} ▶`:`◀ 🎵 ${c.w} 뒤에서`):(right?`${c.w} 🎵 ▶`:`◀ 🎵 ${c.w}`);sm.textContent=`${right?'오른쪽':'왼쪽'}${mode==='back'?' 뒤':''} · ${dm}m`;
    el.style.left=Math.round(right?innerWidth*0.8:innerWidth*0.2)+'px';el.style.top=Math.round(innerHeight*0.42)+'px';el.dataset.side=right?'r':'l';}
  el.className='on '+mode;let hid=sgHit1128(el);
  if(hid&&mode!=='in'){for(const [fx,fy] of [[0.2,0.55],[0.08,0.42],[0.08,0.55],[0.2,0.3],[0.3,0.42],[0.3,0.62],[0.08,0.66],[0.25,0.5],[0.35,0.5],[0.35,0.36],[0.42,0.62],[0.42,0.3]]){el.style.left=Math.round(el.dataset.side==='r'?innerWidth*(1-fx):innerWidth*fx)+'px';el.style.top=Math.round(innerHeight*fy)+'px';if(!(hid=sgHit1128(el)))break;}}
  if(hid&&mode==='in'){const x0=parseFloat(el.style.left),y0=parseFloat(el.style.top),W2=el.offsetWidth/2+6;for(const [dx,dy] of [[0,-50],[0,50],[0,-90],[0,90],[80,0],[-80,0],[80,50],[-80,50]]){const x=Math.max(W2,Math.min(innerWidth-W2,x0+dx));el.style.left=Math.round(x)+'px';el.style.top=Math.round(y0+dy)+'px';if(!(hid=sgHit1128(el)))break;}
    if(hid){const x=Math.max(W2,Math.min(innerWidth-W2,x0));for(const fy of [0.44,0.38,0.52,0.6]){el.style.left=Math.round(x)+'px';el.style.top=Math.round(innerHeight*fy)+'px';if(!(hid=sgHit1128(el)))break;}}
    /* v1.131.1: 나무가 화면 가운데(조준점·이름표·알림 근처)면 둘레 자리가 다 막힐 수 있어요 → 나무 쪽 화면 옆, 그래도 막히면 반대쪽 옆 */
    if(hid){const s0=sx>=innerWidth/2?'r':'l';mode='edge';el.className='on edge';SG1128.n.side=(SG1128.n.side||0)+1;
      for(const side of [s0,s0==='r'?'l':'r']){el.dataset.side=side;for(const [fx,fy] of [[0.2,0.42],[0.2,0.55],[0.08,0.42],[0.08,0.55],[0.2,0.3],[0.3,0.62],[0.08,0.66],[0.25,0.5],[0.35,0.5],[0.35,0.36],[0.42,0.62],[0.42,0.3]]){el.style.left=Math.round(side==='r'?innerWidth*(1-fx):innerWidth*fx)+'px';el.style.top=Math.round(innerHeight*fy)+'px';if(!(hid=sgHit1128(el)))break;}if(!hid)break;}}}
  /* v1.157.1: 정해 둔 자리가 다 막히면(세로 폰에서 왼쪽 HUD·알림이 크면) 8px 격자에서 아무것도 안 가리는 곳 중 원래 자리에 가장 가까운 곳(같은 쪽 우선) */
  if(hid&&sgGrid1128(el))hid=sgHit1128(el);
  if(hid){el.className='';SG1128.vis=null;SG1128.n.hide++;SG1128.hidWhy=SG1128.hit+'@'+mode;return;}
  if(!SG1128.vis||SG1128.vis.mode!==mode){if(mode==='in')SG1128.n.vis++;else if(mode==='edge')SG1128.n.edge++;else SG1128.n.back++;}
  SG1128.vis={mode,t:b.textContent,id:s.id};}catch(e){el.className='';sgErr1128(e);}}
setInterval(sgShow1128,150);
/* 저절로 울기 */
function sgTick1128(){try{if(!sgOk1128()||SG1128.cue){return;}const t=performance.now();if(t<SG1128.next)return;
  const nr=sgPick1128();if(!nr){SG1128.next=t+2000;return;}
  if(CS1126.noAuto&&!SG1128.force){SG1128.next=t+2000;return;}
  sgCue1128({s:nr.s});SG1128.next=t+R(7000,11000);}catch(e){sgErr1128(e);}}
setInterval(sgTick1128,500);
document.head.insertAdjacentHTML('beforeend',`<style id="sg1128s">
#sg1128{position:fixed;z-index:6;pointer-events:none;display:none;text-align:center;background:rgba(255,253,230,.94);color:#5a3a08;border-radius:16px;padding:4px 11px 5px;box-shadow:0 2px 8px rgba(0,0,0,.2);border:2px solid #f0c040;max-width:240px;white-space:nowrap}
#sg1128.on{display:block;animation:sgPop1128 .7s ease-out}
#sg1128.in{transform:translate(-50%,-100%)}
#sg1128.edge[data-side=l],#sg1128.back[data-side=l]{transform:translate(0,-50%)}#sg1128.edge[data-side=r],#sg1128.back[data-side=r]{transform:translate(-100%,-50%)}
#sg1128.back{border-color:#e0a060;background:rgba(255,244,226,.94)}
#sg1128 b{display:block;font:16px/1.2 'Jua',system-ui,sans-serif}#sg1128 small{display:block;font:12px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.9;margin-top:1px}
@keyframes sgPop1128{0%{opacity:0;margin-top:8px}35%{opacity:1;margin-top:-3px}100%{margin-top:0}}
</style>`);
/* 소리를 들은 허물을 주우면 '소리 따라 찾기' */
{const _cg1128=csGet1126;csGet1126=function(s){const was=!!(s&&!s.got&&s.sg1128&&!s.k.rare);const out=_cg1128.apply(this,arguments);
  if(was){try{const o=csRec1126();if(o){o.sf=(+o.sf||0)+1;SG1128.n.follow++;const first=o.sf===1,dm=Math.round(s.sg1128);
    const msg=`🎵 소리를 따라 찾았어요! (${dm}m 밖에서 들은 ${SGW1128[s.k.id]||'매미 소리'})${first?` 🪙${SG_RW1128}`:` · ${o.sf}번째`}`;SG1128.last=msg;
    if(first)addCur(SG_RW1128,0);else persist();setTimeout(()=>{try{toast(msg,2.6);}catch(e){}},1900);
    if(first)setTimeout(()=>{try{tip('sg1128f','🎵 매미는 수컷만 울어요. 배에 있는 얇은 막을 떨어서 큰 소리를 내요. 소리가 나는 나무 근처엔 허물도 있을 때가 많아요!');}catch(e){}},4800);
    try{achSoon();}catch(e){}}}catch(e){sgErr1128(e);}}
  if(SG1128.cue&&SG1128.cue.s===s)SG1128.cue=null;return out;};}
A13('sg5',3,'매미 소리 탐정','매미 소리를 따라가서 허물 5번 찾기',()=>sgN1128(),SG_GOAL1128,{c:80,s:2});
/* 허물 상자 안내 상자에 한 줄 */
{const _rc1128=typeof renderCb1127==='function'?renderCb1127:null;if(_rc1128)renderCb1127=function(){const o=_rc1128.apply(this,arguments);try{const it=document.querySelector('.cbIntro');
  if(it&&!it.querySelector('.sgLine1128')){const n=sgN1128(),d=document.createElement('div');d.className='sgLine1128';d.textContent=n?`🎵 소리 따라 찾은 허물 ${n}번 · 업적 ${Math.min(n,SG_GOAL1128)}/${SG_GOAL1128}`:'🎵 낮에 매미 소리가 나는 쪽 나무를 살펴봐요';
    const sm=it.querySelector('small');if(sm)sm.insertAdjacentElement('afterend',d);else it.appendChild(d);}}catch(e){sgErr1128(e);}return o;};}
document.head.insertAdjacentHTML('beforeend',`<style id="sg1128b">body .cbIntro .sgLine1128{font:13px/1.4 'Jua',system-ui,sans-serif;margin-top:4px;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:3px 8px}
body:not(.ibo-cbIntro) .cbIntro .sgLine1128{display:none}</style>`);
if(window.__dbg){try{Object.defineProperties(window.__dbg,{SG1128:{get:()=>SG1128,configurable:true},sgCue1128:{value:sgCue1128,configurable:true},sgPick1128:{value:sgPick1128,configurable:true},
  sgDir1128:{value:sgDir1128,configurable:true},sgShow1128:{value:sgShow1128,configurable:true},sgTick1128:{value:sgTick1128,configurable:true},sgN1128:{value:sgN1128,configurable:true},
  csGet1128:{value:s=>csGet1126(s),configurable:true}});}catch(e){}}
