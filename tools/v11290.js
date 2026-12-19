/* ================= v1.129 반딧불이 빛 신호 (밤 물가 놀이, C4) =================
   - 밤에 반딧불이가 10m 안에 보이면 그 위에 '✨ 빛으로 인사' 말풍선 버튼이 떠요.
   - 누르면 반딧불이가 2~4번 깜빡여요(말풍선에 ● 점이 하나씩 켜져요). 이어서 '💡 내 차례!'가 되면
     같은 수만큼 버튼을 눌러 빛으로 대답해요. 누를 때마다 화면 아래쪽이 살짝 환해져요.
   - 맞으면 반딧불이가 대답하듯 밝게 빛나며 코앞(1.5m)으로 날아와 12초 동안 머물러요(놀라 달아나지 않아 잡기 쉬워요).
     틀리면 '갸웃…' 하고 몇 번이었는지 알려 준 뒤 다시 할 수 있어요.
   - 기록 save.trk.ff1129 {N 성공 수, d 오늘 날짜, n 오늘 성공 수, b 가장 긴 깜빡임, f 처음 성공한 날}. 처음 성공 🪙30 ✨1, 그 뒤엔 하루 첫 성공 🪙20.
     업적 '반딧불 친구'(5번, 🪙80 ✨2). 길잡이 '✨ 반딧불이와 빛 신호'(밤·근처 반딧불이·오늘 아직).
   - 자동 점검(navigator.webdriver)에서는 저절로 뜨지 않아요(다른 점검에 끼어들지 않게). 저장 형식 v13 그대로(성공할 때만 기록).
*/
const FF1129={st:'idle',c:null,pat:0,t0:0,taps:0,lastTap:0,until:0,cool:0,noAuto:!!navigator.webdriver,force:false,err:null,last:null,skip:new WeakMap(),
  n:{show:0,start:0,ok:0,no:0,tap:0,hide:0,come:0,go:0}};
const FF_ON1129=320,FF_OFF1129=380,FF_JUDGE1129=1900,FF_JOK1129=1000,FF_WAIT1129=7000,FF_FR1129=12000,FF_GOAL1129=5,FF_RW1129=20;
function ffErr1129(e){if(!FF1129.err){FF1129.err=String(e&&e.stack||e);console.warn('ff1129',e);}}
function ffRec1129(){try{const s=save.trk&&save.trk.ff1129;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function ffN1129(){const r=ffRec1129();return (r&&+r.N)||0;}
function ffToday1129(){const r=ffRec1129();return r&&r.d===dstr()?(+r.n||0):0;}
function ffPlaceOk1129(){try{if(!started||paused()||!isNight)return false;if(REG&&REG.id==='ocean')return false;
  if(typeof HOME!=='undefined'&&HOME&&HOME.on)return false;if(typeof SW!=='undefined'&&SW&&SW.under)return false;return true;}catch(e){return false;}}
const _ffV1129=new T.Vector3();
function ffScr1129(c){_ffV1129.set(c.pos.x,c.pos.y+Math.max(0.12,c.h||0.1)+0.1,c.pos.z).project(camera);
  const dx=c.pos.x-player.x,dz=c.pos.z-player.z,d=Math.max(0.01,Math.hypot(dx,dz)),y=player.yaw,front=(-dx*Math.sin(y)-dz*Math.cos(y))/d;
  return {x:(_ffV1129.x+1)/2*innerWidth,y:(1-_ffV1129.y)/2*innerHeight,on:_ffV1129.z<1&&_ffV1129.z>-1&&front>0.2,d:Math.hypot(d,c.pos.y-camera.position.y)};}
function ffAlive1129(c){return !!(c&&!c.gone&&creatures.includes(c)&&!(c.stun>0));}
/* 인사할 반딧불이: 10m 안, 화면 앞에 보이는 것 중 가장 가까운 것 */
function ffPick1129(maxD){let b=null,bd=1e9;const t=performance.now();for(const c of creatures){if(!c||c.gone||!c.sp||c.sp.id!=='firefly'||c.stun>0)continue;if((FF1129.skip.get(c)||0)>t)continue;
  const s=ffScr1129(c);if(!s.on||s.d>(maxD||10))continue;if(s.x<30||s.x>innerWidth-30||s.y<50||s.y>innerHeight-40)continue;if(s.d<bd){bd=s.d;b=c;}}return b?{c:b,d:bd}:null;}
function ffNear1129(maxD){let b=null,bd=1e9;for(const c of creatures){if(!c||c.gone||!c.sp||c.sp.id!=='firefly')continue;const d=Math.hypot(c.pos.x-player.x,c.pos.z-player.z);if(d<bd&&d<=(maxD||40)){bd=d;b=c;}}return b?{c:b,d:bd}:null;}
/* 말풍선 버튼 */
document.body.insertAdjacentHTML('beforeend','<button id="ff1129" type="button" aria-label="반딧불이에게 빛으로 인사하기"><b></b><span class="dots"></span><small></small></button><div id="ffl1129"></div>');
function ffObs1129(){const t=performance.now();if(FF1129.obsT&&t-FF1129.obsT<700)return FF1129.obs;const A=[],vw=innerWidth,vh=innerHeight;
  for(const b of document.querySelectorAll('body *')){if(b.id==='ff1129'||b.closest('#ff1129')||b.id==='ffl1129'||b.id==='toast'||b.tagName==='CANVAS'||b.closest('.ov'))continue;const isB=b.matches('button,[role=button]');
    const cs=getComputedStyle(b);if(!isB&&cs.position!=='fixed'&&cs.position!=='absolute')continue;const r=b.getBoundingClientRect();if(r.width<2||r.height<2||r.width*r.height>vw*vh*0.3)continue;if(r.right<0||r.bottom<0||r.left>vw||r.top>vh)continue;
    if(cs.visibility==='hidden'||+cs.opacity<0.05||cs.display==='none')continue;if(isB&&cs.pointerEvents==='none')continue;A.push([r.left,r.top,r.right,r.bottom,b.id||String(b.className)||b.tagName]);}
  FF1129.obsT=t;FF1129.obs=A;return A;}
function ffHit1129(el){const lr=el.getBoundingClientRect();if(lr.left<2||lr.top<2||lr.right>innerWidth-2||lr.bottom>innerHeight-2){FF1129.hit='edge';return true;}
  for(const r of ffObs1129())if(lr.left<r[2]&&r[0]<lr.right&&lr.top<r[3]&&r[1]<lr.bottom){FF1129.hit=String(r[4]).slice(0,30);return true;}return false;}
function ffDots1129(on,n,hollow){let s='';for(let i=0;i<n;i++)s+=(i<on?'●':(hollow?'○':'·'))+(i<n-1?' ':'');return s;}
function ffPlace1129(el,c){const W2=()=>el.offsetWidth/2+6;let hid=true;
  if(c){const s=ffScr1129(c);if(s.on){el.style.left=Math.round(Math.max(W2(),Math.min(innerWidth-W2(),s.x)))+'px';el.style.top=Math.round(Math.max(56,s.y-8))+'px';hid=ffHit1129(el);
    if(hid){const x0=parseFloat(el.style.left),y0=parseFloat(el.style.top);for(const [dx,dy] of [[0,-46],[0,-84],[70,-30],[-70,-30],[0,60],[90,20],[-90,20]]){el.style.left=Math.round(Math.max(W2(),Math.min(innerWidth-W2(),x0+dx)))+'px';el.style.top=Math.round(Math.max(56,y0+dy))+'px';if(!(hid=ffHit1129(el)))break;}}}}
  if(hid){out:for(const fy of [0.3,0.22,0.4,0.48,0.58,0.66,0.74])for(const xm of ['c','r','l']){const w2=W2();el.style.left=Math.round(xm==='c'?innerWidth/2:xm==='r'?innerWidth-w2-2:w2+2)+'px';el.style.top=Math.round(Math.max(56,innerHeight*fy))+'px';if(!(hid=ffHit1129(el)))break out;if(FF1129.dbgT){const r=el.getBoundingClientRect();FF1129.dbgT.push(fy+xm+':'+[r.left,r.top,r.right,r.bottom].map(Math.round)+':'+FF1129.hit);}}}
  return !hid;}
function ffHide1129(){const el=$('#ff1129');if(el)el.className='';FF1129.vis=null;}
function ffReset1129(why,coolMs){const c=FF1129.c;if(c){c.ffHold1129=null;}FF1129.st='idle';FF1129.c=null;FF1129.pos=null;FF1129.taps=0;FF1129.cool=performance.now()+(coolMs||1500);FF1129.why=why||'';ffHide1129();}
function ffShow1129(){const el=$('#ff1129');if(!el)return;try{const t=performance.now(),F=FF1129,b=el.querySelector('b'),dt=el.querySelector('.dots'),sm=el.querySelector('small');
  if(!ffPlaceOk1129()){if(F.st==='show'||F.st==='wait')ffReset1129('place',2000);else ffHide1129();return;}
  if(F.st!=='idle'&&F.st!=='ok'&&F.st!=='no'&&!ffAlive1129(F.c)){ffReset1129('gone',1500);return;}
  let mode=F.st,c=F.c;
  if(mode==='idle'){if(t<F.cool||(F.noAuto&&!F.force)){ffHide1129();return;}const p=ffPick1129();if(!p){ffHide1129();return;}c=p.c;F.cand=c;
    b.textContent='✨ 빛으로 인사';dt.textContent='';sm.textContent=`반딧불이 · ${Math.max(1,Math.round(p.d))}m`;}
  else if(mode==='show'){const k=Math.floor((t-F.t0)/(FF_ON1129+FF_OFF1129)),on=Math.min(F.pat,Math.max(0,k+((t-F.t0)%(FF_ON1129+FF_OFF1129)<FF_ON1129?1:0)));
    b.textContent='반딧불이가 깜빡여요';dt.textContent=ffDots1129(on,F.pat,false);sm.textContent='몇 번인지 잘 세어 봐요';
    if(t-F.t0>F.pat*(FF_ON1129+FF_OFF1129)+350){F.st='wait';F.t0=t;F.taps=0;F.lastTap=0;F.log=[];mode='wait';}}
  if(mode==='wait'){b.textContent='💡 내 차례! 같은 수만큼 눌러요';dt.textContent=F.taps?ffDots1129(F.taps,F.taps,false):'';sm.textContent=F.taps?`${F.taps}번 눌렀어요 · 다 누르면 잠깐 기다려요`:'이 버튼을 눌러 빛으로 대답해요';
    if(F.taps&&(t-F.lastTap>FF_JUDGE1129||(F.taps>=F.pat&&t-F.lastTap>FF_JOK1129)))ffJudge1129();else if(!F.taps&&t-F.t0>FF_WAIT1129){ffReset1129('timeout',2500);return;}}
  if(F.st==='ok'||F.st==='no'){if(t>F.until){ffReset1129(F.st,F.st==='ok'?4000:1800);return;}mode=F.st;b.textContent=F.msg||'';dt.textContent=F.msgD||'';sm.textContent=F.msgS||'';}
  el.className='on '+mode;let keep=false;if(F.st==='idle'&&F.ipos&&F.ipC===c&&(()=>{const q=ffScr1129(c);return q.on&&Math.hypot(q.x-F.ipos[0],q.y-F.ipos[1])<170;})()){el.style.left=F.ipos[0]+'px';el.style.top=F.ipos[1]+'px';keep=!ffHit1129(el);}
  if(keep){}else if(F.st!=='idle'&&F.pos){el.style.left=F.pos[0]+'px';el.style.top=F.pos[1]+'px';}else if(ffPlace1129(el,(F.st==='idle')?c:F.c)){const q=[parseFloat(el.style.left),parseFloat(el.style.top)];if(F.st!=='idle')F.pos=q;else{F.ipos=q;F.ipC=c;F.ipT=t;}}else{F.ipos=null;el.className='';F.n.hide++;F.hidWhy=F.hit+'@'+mode;F.hw=F.hw||{};F.hw[F.hidWhy]=(F.hw[F.hidWhy]||0)+1;F.vis=null;if(F.st==='show'||F.st==='wait')ffReset1129('blocked',2500);return;}
  if(mode==='idle'&&(!F.vis||F.vis.mode!=='idle'))F.n.show++;F.vis={mode,t:b.textContent,d:dt.textContent};}catch(e){ffErr1129(e);ffHide1129();}}
setInterval(ffShow1129,120);
/* 시작: 반딧불이가 깜빡여요 */
function ffStart1129(c,pat){try{c=c||FF1129.cand||(ffPick1129()||{}).c;if(!ffAlive1129(c))return null;const N=ffN1129();
  pat=pat||(N<1?2:N<3?(Math.random()<0.5?2:3):2+((Math.random()*3)|0));FF1129.st='show';FF1129.c=c;FF1129.pos=null;FF1129.obsT=0;FF1129.pat=pat;try{document.getElementById('toast').classList.remove('on');toastT=0;}catch(e){}FF1129.t0=performance.now();FF1129.taps=0;FF1129.n.start++;
  c.ffHold1129=c.pos.clone();for(let i=0;i<pat;i++)setTimeout(()=>{try{if(FF1129.st==='show'&&FF1129.c===c&&typeof v145==='function'&&soundOn)v145([2100,2300],0.12,{v:0.018,type:'sine',t0:0,a:0.01,r:0.08});}catch(e){}},i*(FF_ON1129+FF_OFF1129));
  ffShow1129();return {pat};}catch(e){ffErr1129(e);return null;}}
/* 내 빛으로 대답하기(누를 때마다) */
function ffTap1129(){const F=FF1129;if(F.st!=='wait')return false;F.taps++;F.lastTap=performance.now();F.n.tap++;(F.log||(F.log=[])).push(Math.round(F.lastTap-F.t0));if(F.log.length>20)F.log.shift();try{sfx('tap');}catch(e){}
  const fl=$('#ffl1129');if(fl){fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');}ffShow1129();return true;}
function ffJudge1129(){const F=FF1129,c=F.c,t=performance.now();if(F.st!=='wait')return null;const ok=F.taps===F.pat;
  if(c)c.ffHold1129=null;
  if(ok){F.st='ok';F.n.ok++;F.until=t+2600;F.msg='💛 반딧불이가 대답했어요!';F.msgD=ffDots1129(F.pat,F.pat,false);F.msgS='코앞으로 날아와요 · 지금 잡기 쉬워요';
    if(c){c.ff1129=now+FF_FR1129/1000;c.ffD01129=Math.hypot(c.pos.x-player.x,c.pos.z-player.z);c.ffMin1129=99;F.n.come++;FF1129.skip.set(c,t+FF_FR1129+20000);}
    ffRecord1129(F.pat);try{sfx('ok');}catch(e){}}
  else{F.st='no';F.n.no++;F.until=t+2400;F.msg='🤔 반딧불이가 갸웃…';F.msgD=ffDots1129(F.pat,F.pat,false);F.msgS=`${F.pat}번 깜빡였어요 · 내 빛은 ${F.taps}번`;}
  ffShow1129();return ok;}
function ffRecord1129(pat){try{if(!save.trk)save.trk={};let o=ffRec1129();if(!o){o={N:0,d:'',n:0,b:0,f:''};save.trk.ff1129=o;}const day=dstr(),first=!(+o.N);
  o.N=(+o.N||0)+1;if(o.d!==day){o.d=day;o.n=0;}o.n=(+o.n||0)+1;o.b=Math.max(+o.b||0,pat||0);if(!o.f)o.f=day;
  const dayFirst=o.n===1;let msg;
  if(first){addCur(30,1);msg='✨ 반딧불이와 처음으로 빛 신호를 주고받았어요! 🪙30 ✨1';setTimeout(()=>{try{tip('ff1129f','✨ 반딧불이는 꽁무니 빛을 깜빡이는 박자로 짝에게 말을 걸어요. 종마다 박자가 달라서, 같은 박자로 대답하면 다가와요!');}catch(e){}},5200);}
  else if(dayFirst){addCur(FF_RW1129,0);msg=`✨ 오늘 첫 빛 신호! 🪙${FF_RW1129} · 모두 ${o.N}번`;}
  else{persist();msg=`✨ 빛 신호 성공 · 모두 ${o.N}번`;}
  FF1129.last=msg;setTimeout(()=>{try{toast(msg,2.6);}catch(e){}},2700);try{achSoon();}catch(e){}}catch(e){ffErr1129(e);}}
{const el=$('#ff1129');const h=e=>{e.preventDefault();e.stopPropagation();const F=FF1129;if(F.st==='idle'){if(F.cand)ffStart1129(F.cand);}else if(F.st==='wait')ffTap1129();};
  el.addEventListener('pointerdown',h);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});}
/* 반딧불이 움직임: 깜빡이는 동안은 제자리, 대답한 뒤엔 코앞으로 와서 머물러요 */
{const _uc1129=updCreature;updCreature=function(c,dt,time){const t=performance.now();
  if(c&&(c.ffHold1129||c.ff1129)){try{if(c.ffHold1129){c.target.copy(c.ffHold1129);c.cool=Math.max(c.cool,0.6);c.flee=0;c.goPerch=null;if(c.state!=='fly'){c.state='fly';}}
    else if(c.ff1129>now){const y=player.yaw,x=player.x-Math.sin(y)*1.5,z=player.z-Math.cos(y)*1.5;c.target.set(x,Math.max(camera.position.y-0.18,Math.max(heightAt(x,z),WATER_Y)+0.4),z);c.cool=Math.max(c.cool,0.6);const dd=Math.hypot(c.pos.x-player.x,c.pos.z-player.z);c.ffMin1129=Math.min(c.ffMin1129||99,dd);c.flee=dd>2.4?0.3:0;c.goPerch=null;c.state='fly';c.t=5;}
    else c.ff1129=0;}catch(e){ffErr1129(e);}}
  const out=_uc1129.apply(this,arguments);
  try{const g=c&&c.piv&&c.piv.glow;if(g&&(c.ffHold1129||c.ff1129>now||(FF1129.st==='ok'&&FF1129.c===c))){if(c.ffS1129===undefined)c.ffS1129=g.scale.x;let k;
    if(c.ffHold1129&&FF1129.st==='show'&&FF1129.c===c){const e=t-FF1129.t0,i=Math.floor(e/(FF_ON1129+FF_OFF1129)),inOn=i<FF1129.pat&&e%(FF_ON1129+FF_OFF1129)<FF_ON1129;k=inOn?1:0.06;g.scale.setScalar(c.ffS1129*(inOn?1.7:0.8));}
    else if(c.ffHold1129){k=0.12;g.scale.setScalar(c.ffS1129*0.8);}
    else{const s=Math.sin(t*0.009),dd=Math.max(0.5,c.dist||2);k=0.55+0.3*s*s;g.scale.setScalar(c.ffS1129*Math.min(1.3,0.18*dd+0.12));}
    g.material.opacity=Math.max(0.5,typeof nf==='number'?nf:1)*k;}
   else if(g&&c.ffS1129!==undefined){g.scale.setScalar(c.ffS1129);delete c.ffS1129;}}catch(e){ffErr1129(e);}
  return out;};}
document.head.insertAdjacentHTML('beforeend',`<style id="ff1129s">
#ff1129{position:fixed;z-index:6;display:none;transform:translate(-50%,-100%);text-align:center;background:rgba(24,34,20,.9);color:#f4ffb0;border-radius:18px;padding:6px 14px 7px;min-height:48px;min-width:120px;max-width:min(300px,86vw);
  box-shadow:0 0 14px rgba(220,255,110,.45),0 2px 8px rgba(0,0,0,.35);border:2px solid #d8ff6a;white-space:nowrap;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#ff1129.on{display:block}#ff1129.on.idle{animation:ffPop1129 .6s ease-out}
#ff1129.wait{background:rgba(40,52,16,.94);border-color:#ffe36a;box-shadow:0 0 22px rgba(255,230,100,.7),0 2px 8px rgba(0,0,0,.35);animation:ffBeat1129 1.1s ease-in-out infinite}
#ff1129.show{pointer-events:none;border-color:#b8d860}#ff1129.ok,#ff1129.no{pointer-events:none}#ff1129.no{border-color:#e0b070;color:#ffe9c0}
#ff1129 b{display:block;font:16px/1.25 'Jua',system-ui,sans-serif}#ff1129 .dots{display:block;font:20px/1.1 system-ui,sans-serif;letter-spacing:2px;color:#e8ff7a;text-shadow:0 0 8px rgba(232,255,122,.9)}#ff1129 .dots:empty{display:none}
#ff1129 small{display:block;font:12px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#ffl1129{position:fixed;left:0;right:0;bottom:0;height:60vh;z-index:3;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 100%,rgba(255,245,170,.55),rgba(255,245,170,0) 70%)}
#ffl1129.on{animation:ffFl1129 .35s ease-out}
@media (max-width:480px){#ff1129{white-space:normal;width:150px;max-width:150px;min-width:0;box-sizing:border-box;padding:5px 9px 6px}}
@keyframes ffPop1129{0%{opacity:0;margin-top:8px}40%{opacity:1;margin-top:-3px}100%{margin-top:0}}
@keyframes ffBeat1129{0%,100%{box-shadow:0 0 14px rgba(255,230,100,.5),0 2px 8px rgba(0,0,0,.35)}50%{box-shadow:0 0 30px rgba(255,236,110,.95),0 2px 8px rgba(0,0,0,.35)}}
@keyframes ffFl1129{0%{opacity:1}100%{opacity:0}}
</style>`);
A13('ff5',3,'반딧불 친구','반딧불이와 빛 신호를 5번 주고받기',()=>ffN1129(),FF_GOAL1129,{c:80,s:2});
/* 길잡이: 밤 · 근처(40m)에 반딧불이 · 오늘 아직이면 */
function ffAim1129(){const nr=ffNear1129(60);if(!nr)return null;const c=nr.c,dx=c.pos.x-player.x,dz=c.pos.z-player.z,d=Math.max(0.01,Math.hypot(dx,dz));
  player.yaw=Math.atan2(-dx,-dz);player.pitch=Math.max(-0.6,Math.min(0.6,Math.atan2(c.pos.y-camera.position.y,d)));return {d:nr.d};}
{const _go1129=goGo1300;goGo1300=function(go){if(go==='ff1129'){$('#quest').classList.remove('on');try{G1300.go++;}catch(e){}FF1129.n.go++;
  try{const nr=ffAim1129();toast(nr?`✨ 저기 반딧불이가 반짝여요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요. 10m 안으로 가서 빛으로 인사해 봐요`:'✨ 밤에 개울과 연못 둘레를 살펴봐요. 반딧불이가 반짝일 거예요',3);}catch(e){ffErr1129(e);}return;}
  return _go1129.apply(this,arguments);};}
{const _g1129=goals1300;goals1300=function(){const G=_g1129.apply(this,arguments);try{
  if((!FF1129.noAuto||FF1129.force)&&isNight&&started&&!ffToday1129()&&!G.some(g=>g.k==='ff1129')){const nr=ffNear1129(40);if(nr){const N=ffN1129();
    const it={k:'ff1129',t:'✨ 반딧불이와 빛 신호',sub:`반딧불이가 깜빡인 수만큼 눌러 대답해요 · 모두 ${N}번`,r:0,rw:N?`🪙${FF_RW1129}`:'🪙30 ✨1',btn:'반딧불이 보기',go:'ff1129'};G.unshift(it);G1300.last=G;}}}catch(e){ffErr1129(e);}return G;};}
/* 점검용: 반딧불이를 앞쪽 d m에 하나 만들기 */
function ffSpawn1129(d,side){try{const sp=SPI.firefly;if(!sp)return null;d=d||5;const y=player.yaw+(side||0),x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
  const c=makeCreature(sp,{p:new T.Vector3(x,Math.max(heightAt(x,z),WATER_Y),z)});c.pos.y=camera.position.y-0.1;c.home.copy(c.pos);c.target.copy(c.pos);c.cool=3;return c;}catch(e){ffErr1129(e);return null;}}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{FF1129:{get:()=>FF1129,configurable:true},ffPick1129:{value:ffPick1129,configurable:true},ffStart1129:{value:ffStart1129,configurable:true},
  ffTap1129:{value:ffTap1129,configurable:true},ffJudge1129:{value:ffJudge1129,configurable:true},ffShow1129:{value:ffShow1129,configurable:true},ffN1129:{value:ffN1129,configurable:true},
  ffToday1129:{value:ffToday1129,configurable:true},ffSpawn1129:{value:ffSpawn1129,configurable:true},ffReset1129:{value:ffReset1129,configurable:true},ffAim1129:{value:ffAim1129,configurable:true},ffFriend1129:{value:c=>c?{on:c.ff1129>now,tgt:Math.hypot(c.target.x-player.x,c.target.z-player.z),min:c.ffMin1129,d0:c.ffD01129,d:Math.hypot(c.pos.x-player.x,c.pos.z-player.z)}:null,configurable:true},ffPlace1129:{value:ffPlace1129,configurable:true},ffHit1129:{value:ffHit1129,configurable:true},
  goals1129:{value:()=>goals1300(),configurable:true},goGo1129:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
