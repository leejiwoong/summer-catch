/* ================= v1.101 별똥별 소원 (🌠 밤하늘에 가끔 별똥별이 지나가요) =================
   - 밤에 하늘이 보이는 곳(들판·탈것 위)에서 가끔 별똥별이 하늘을 가로질러요(처음엔 밤이 되고 10~16초 뒤, 그다음엔 45~80초마다).
     별똥별은 세상 하늘에 붙어 있어서 고개를 돌리면 같이 움직여요. 하늘이 화면에 안 보이면(땅만 보고 있으면) 조금 뒤에 다시 찾아요.
   - 별똥별이 지나가면 화면 위쪽 가운데에 '🌠 소원 빌기!' 버튼이 6.5초 동안 떠요(48px 이상). 누르면 🪙30 ✨1(하루 10번까지),
     그리고 별똥별 이야기 한 줄(별똥별은 무엇인지, 유성우 등)을 보여 줘요. 같이 다니는 친구(v1.98)가 있으면 같이 기뻐해요.
   - 업적 '별똥별 소원'(10번, 🪙150 ✨3, 칭호 '별똥별 친구'). 다음 목표 길잡이에 '🌠 밤하늘 별똥별에 소원 빌기'(도감 10종 이상, 아직 한 번도 안 빌었을 때) →
     누르면 밤으로 바꾸고 하늘을 조금 올려다보고, 별똥별이 곧 와요.
   - 물속·깊은 바다·집 안·땅속 보기·쌍안경·창이 열려 있을 때는 나오지 않아요.
   - 자동 점검(navigator.webdriver)에서는 다른 점검을 흔들지 않게 저절로 나오지 않아요(MET1101.auto=true로 켬, 스모크 7부 '별똥별 소원').
   - 저장: 형식 v13 그대로. 소원 빌기를 누를 때만 save.trk.wish1101 {d,n,N}을 써요.
*/
const MET1101={on:false,t:0,dur:1.5,a0:0,e0:0,da:0,de:0,next:null,wishUntil:0,wishOk:false,factUntil:0,max:10,err:null,
  auto:!navigator.webdriver,n:{met:0,wish:0,miss:0,retry:0,cut:0},last:null,vis:null};
const MET_FACT1101=['별똥별은 우주를 떠돌던 작은 돌 부스러기가 공기와 부딪혀 타면서 빛나는 거예요.','별똥별을 다른 말로 \'유성\'이라고 해요.',
  '한여름 8월 중순에는 별똥별이 한꺼번에 많이 떨어지는 \'페르세우스 유성우\'를 볼 수 있어요.','별똥별은 대부분 땅에 닿기 전에 다 타 버려요. 그래서 금방 사라져요.',
  '도시보다 불빛이 적은 시골이나 산에서 별똥별이 더 잘 보여요.'];
const _md1101=new T.Vector3(),_mc1101=new T.Vector3(),_mp1101=new T.Vector3(),_mf1101=new T.Vector3();
function metErr1101(e){if(!MET1101.err){MET1101.err=String(e&&e.stack||e);console.warn('met1101',e);}}
function metRec1101(){try{const s=save.trk&&save.trk.wish1101;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function metDay1101(){const s=metRec1101();return s&&s.d===dstr()?Math.min(MET1101.max,+s.n||0):0;}
function metN1101(){const s=metRec1101();return (s&&+s.N)||0;}
/* 하늘이 보이는 밤인가 */
function metSky1101(){if(!isNight||nf<0.7)return false;if(paused())return false;const b=document.body.classList;
  if(b.contains('inHome')||b.contains('digOn')||b.contains('uwOn')||b.contains('seaOn')||b.contains('bino134'))return false;
  try{if(SW.under||SEA.on||UND.view||B134.on)return false;}catch(e){}return true;}
/* 하늘 방향(a 방위, e 높이) → 화면 좌표(px). 카메라 뒤면 null */
function metDir1101(a,e,o){return o.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));}
function metScr1101(a,e){camera.getWorldPosition(_mc1101);camera.getWorldDirection(_mf1101);metDir1101(a,e,_md1101);
  if(_md1101.dot(_mf1101)<0.15)return null;_mp1101.copy(_md1101).multiplyScalar(60).add(_mc1101).project(camera);
  return{x:(_mp1101.x+1)/2*innerWidth,y:(1-_mp1101.y)/2*innerHeight,nx:_mp1101.x,ny:_mp1101.y};}
function metOk1101(p){return !!p&&Math.abs(p.nx)<0.9&&p.ny>0.1&&p.ny<0.95;}
/* 별똥별 띄우기(하늘이 화면에 보이는 자리만) */
function metSpawn1101(force){if(MET1101.on)return false;if(!force&&!metSky1101())return false;
  camera.getWorldDirection(_mf1101);const h=Math.atan2(_mf1101.x,_mf1101.z);
  for(let i=0;i<14;i++){const a0=h+R(-0.5,0.5),e0=R(0.22,0.7),da=(Math.random()<0.5?-1:1)*R(0.22,0.4),de=-R(0.07,0.14);
    if(!metOk1101(metScr1101(a0,e0))||!metOk1101(metScr1101(a0+da,e0+de)))continue;
    Object.assign(MET1101,{on:true,t:0,a0,e0,da,de,last:{a0,e0,da,de,at:Date.now()}});MET1101.n.met++;
    metWishShow1101();try{sfx('hop');}catch(e){}
    try{tip('met1101','🌠 별똥별이에요! 사라지기 전에 \'소원 빌기\'를 눌러 봐요');}catch(e){}
    try{const p=typeof cmpPet198==='function'&&cmpPet198();if(p)cmpSay198(`${p.nm}: 저기 봐! 별똥별이야! 🌠`,3);}catch(e){}
    return true;}
  MET1101.n.retry++;return false;}
function metEl1101(){let el=document.getElementById('met1101');if(el)return el;el=document.createElement('div');el.id='met1101';el.setAttribute('aria-hidden','true');
  try{renderer.domElement.after(el);}catch(e){document.body.appendChild(el);}return el;}
function metDraw1101(dt){const el=metEl1101();if(!MET1101.on){if(el.style.display!=='none')el.style.display='none';return;}
  if(!metSky1101()){MET1101.on=false;MET1101.n.cut++;el.style.display='none';return;}
  MET1101.t+=dt;const k=MET1101.t/MET1101.dur;if(k>=1.15){MET1101.on=false;el.style.display='none';return;}
  const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),1.6),kh=ease(k),kt=ease(k-0.3);
  const P=metScr1101(MET1101.a0+MET1101.da*kh,MET1101.e0+MET1101.de*kh),Q=metScr1101(MET1101.a0+MET1101.da*kt,MET1101.e0+MET1101.de*kt);
  if(!P||!Q){el.style.display='none';return;}
  const dx=P.x-Q.x,dy=P.y-Q.y,len=Math.max(6,Math.hypot(dx,dy)),op=Math.min(1,k/0.12)*(k>0.8?Math.max(0,(1.15-k)/0.35):1);
  el.style.display='block';el.style.left=Q.x+'px';el.style.top=Q.y+'px';el.style.width=len+'px';el.style.opacity=op.toFixed(2);
  el.style.transform=`translateY(-50%) rotate(${Math.atan2(dy,dx)}rad)`;MET1101.vis={x:Math.round(P.x),y:Math.round(P.y),len:Math.round(len)};}
{const _rr1101=renderer.render.bind(renderer);let t1101=performance.now();renderer.render=function(s,c){if(s===scene&&c===camera){const t=performance.now(),dt=Math.min(0.1,(t-t1101)/1000);t1101=t;
  try{metDraw1101(dt);}catch(e){metErr1101(e);}}return _rr1101(s,c);};}
/* 소원 빌기 버튼 */
function metBtn1101(){let b=document.getElementById('wish1101');if(b)return b;b=document.createElement('button');b.id='wish1101';b.type='button';
  b.innerHTML='<span class="w">🌠 소원 빌기!</span><span class="f"></span>';b.style.display='none';document.body.appendChild(b);
  b.addEventListener('click',e=>{e.stopPropagation();try{metWish1101();}catch(err){metErr1101(err);}});
  b.addEventListener('pointerdown',e=>e.stopPropagation());return b;}
function metWishShow1101(){const b=metBtn1101();MET1101.wishOk=true;MET1101.wishUntil=performance.now()+6500;MET1101.factUntil=0;
  b.classList.remove('fact');b.style.display='';b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');}
function metWishHide1101(){const b=metBtn1101();b.style.display='none';b.classList.remove('fact','pop');MET1101.wishOk=false;MET1101.factUntil=0;}
function metWish1101(){if(!MET1101.wishOk)return null;MET1101.wishOk=false;if(!save.trk||typeof save.trk!=='object')save.trk={n:0,sp:{}};
  const s=metRec1101()||{d:'',n:0,N:0},d=dstr();if(s.d!==d){s.d=d;s.n=0;}let gave=false;
  if((+s.n||0)<MET1101.max){s.n=(+s.n||0)+1;gave=true;}s.N=(+s.N||0)+1;save.trk.wish1101=s;
  if(gave)addCur(30,1);else persist();MET1101.n.wish++;try{sfx('rare');}catch(e){}
  const f=MET_FACT1101[(s.N-1)%MET_FACT1101.length],b=metBtn1101();b.querySelector('.f').textContent='💫 '+f;b.classList.add('fact');
  MET1101.factUntil=performance.now()+5200;
  toast(gave?'🌠 소원을 빌었어요! 🪙30 ✨1':`🌠 소원을 빌었어요! (오늘 선물은 ${MET1101.max}번 다 받았어요)`,2.4);
  try{const p=typeof cmpPet198==='function'&&cmpPet198();if(p)cmpLater198(`${p.nm}: 나도 소원 빌었어! 🌠 무슨 소원인지는 비밀이야`,4);}catch(e){}
  try{achSoon();}catch(e){}return{gave,n:s.n,N:s.N};}
/* 0.5초마다: 다음 별똥별 기다리기·버튼 시간 */
let metPrev1101=false;
function metTick1101(){const sky=metSky1101(),now=performance.now(),b=metBtn1101();
  if(MET1101.wishOk&&(now>MET1101.wishUntil||!sky)){MET1101.wishOk=false;if(now>MET1101.wishUntil){MET1101.n.miss++;
      if(MET1101.n.miss===1&&!metN1101())try{tip('met1101m','🌠 별똥별이 지나가면 사라지기 전에 \'소원 빌기\'를 눌러요. 또 올 거예요!');}catch(e){}}
    metWishHide1101();}
  if(MET1101.factUntil&&(now>MET1101.factUntil||!sky))metWishHide1101();
  if(!isNight){MET1101.next=null;metPrev1101=false;return;}
  if(!sky)return;
  if(!metPrev1101||MET1101.next==null){metPrev1101=true;if(MET1101.next==null)MET1101.next=R(10,16);}
  if(!MET1101.auto||MET1101.on||MET1101.wishOk||MET1101.factUntil)return;
  MET1101.next-=0.5;if(MET1101.next>0)return;
  MET1101.next=metSpawn1101()?R(45,80):3;}
setInterval(()=>{try{metTick1101();}catch(e){metErr1101(e);}},500);

/* ---- 업적 ---- */
A13('wish10',2,'별똥별 소원','밤하늘 별똥별에 소원 10번 빌기',()=>metN1101(),10,{c:150,s:3},'별똥별 친구');

/* ---- 다음 목표 길잡이 ---- */
{const _g1101=goals1300;goals1300=function(){const G=_g1101.apply(this,arguments);try{
  if(!metN1101()&&dexCount()>=10&&!G.some(g=>g.k==='wish1101')){G.push({k:'wish1101',t:'🌠 밤하늘 별똥별에 소원 빌기',sub:'밤으로 바꾸고 하늘을 올려다보면 가끔 별똥별이 지나가요',r:0,rw:'🪙30 ✨1',btn:isNight?'하늘 보기':'밤으로',go:'night1101'});G1300.last=G;}}
  catch(e){metErr1101(e);}return G;};}
{const _go1101=goGo1300;goGo1300=function(go){if(go==='night1101'){$('#quest').classList.remove('on');G1300.go++;try{if(!isNight)toggleNight();player.pitch=Math.max(player.pitch,0.3);
    MET1101.auto=true;if(MET1101.next==null||MET1101.next>6)MET1101.next=6;}catch(e){metErr1101(e);}return;}
  return _go1101.apply(this,arguments);};}

try{Object.defineProperties(window.__dbg||{},{MET1101:{get:()=>MET1101,configurable:true},metSpawn1101:{value:metSpawn1101,configurable:true},metWish1101:{value:metWish1101,configurable:true},
  metSky1101:{value:metSky1101,configurable:true},metTick1101:{value:metTick1101,configurable:true},metN1101:{value:metN1101,configurable:true},metDay1101:{value:metDay1101,configurable:true},
  goGo1101:{value:go=>goGo1300(go),configurable:true},goals1101:{value:()=>goals1300(),configurable:true}});}catch(e){}

document.head.insertAdjacentHTML('beforeend',`<style id="met1101s">
#met1101{position:fixed;left:0;top:0;height:3px;width:0;display:none;pointer-events:none;transform-origin:0 50%;border-radius:3px;
  background:linear-gradient(90deg,#fff0 0%,#cfe6ff66 45%,#fffbe8 100%);filter:drop-shadow(0 0 4px #bfe0ff)}
#met1101::after{content:'';position:absolute;right:-4px;top:50%;width:9px;height:9px;margin-top:-4.5px;border-radius:50%;background:#fff;box-shadow:0 0 10px 4px #e6f2ff,0 0 22px 8px #9fd0ff88}
body #wish1101{position:fixed;left:50%;top:calc(170px + var(--safe-area-inset-top,env(safe-area-inset-top)));translate:-50% 0;z-index:6;pointer-events:auto;
  min-height:52px;min-width:150px;padding:0 20px;border:0;border-radius:26px;background:linear-gradient(#3b3f8f,#23266b);color:#fff6c8;
  box-shadow:0 4px 0 #14164a,0 0 18px #9fb8ff88;font:19px 'Jua',sans-serif;cursor:pointer;white-space:nowrap;touch-action:manipulation}
#wish1101.pop{animation:wish1101p .5s ease-out,wish1101g 1.2s ease-in-out .5s infinite}
@keyframes wish1101p{0%{opacity:0;transform:scale(.6)}70%{transform:scale(1.08)}100%{opacity:1;transform:scale(1)}}
@keyframes wish1101g{50%{box-shadow:0 4px 0 #14164a,0 0 28px #fff2a0cc}}
#wish1101:active{box-shadow:0 1px 0 #14164a;filter:brightness(.93)}
#wish1101 .f{display:none}
#wish1101.fact{pointer-events:none;animation:none;white-space:normal;width:min(84vw,420px);min-width:0;padding:10px 16px;border-radius:18px;text-align:left;font:15px/1.4 'Gowun Dodum','Jua',sans-serif;color:#fffbe8;box-shadow:0 3px 12px #0006}
#wish1101.fact .w{display:none}#wish1101.fact .f{display:block}
@media (orientation:landscape) and (max-height:560px){body #wish1101{top:calc(86px + var(--safe-area-inset-top,env(safe-area-inset-top)))}#wish1101.fact{width:min(38vw,320px)}}
/* 세로 폰: 조준점 아래 왼쪽(오른쪽 타기·가방 줄과 아래 조이스틱 사이 빈 곳) */
@media (max-width:520px){body #wish1101{top:calc(50% + 40px);left:calc(14px + var(--safe-area-inset-left,env(safe-area-inset-left)));translate:none;transform-origin:left center}#wish1101.fact{width:min(calc(100vw - 112px),300px);font-size:14px}}
</style>`);
