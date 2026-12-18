/* ================= v1.109 비 갠 뒤 무지개 (🌈 날씨 이어서, C4) =================
   - 낮에 비가 그치면 해 반대쪽 하늘에 무지개가 떠요(약 2분, 천천히 나타났다 사라져요). 가끔(15%) 바깥에 흐린 무지개가 하나 더 뜨는 쌍무지개.
     구름 낀 날로 바뀌면 조금 흐리게, 밤·안개·다시 비면 안 떠요. 진짜 무지개처럼 바깥쪽이 빨강, 안쪽이 보라예요(쌍무지개 바깥 것은 거꾸로).
   - 무지개가 화면에 있으면 이름표(🌈 무지개), 가운데 동그라미로 1.2초(쌍안경이면 0.6초) 바라보면 '관찰 기록' 🪙30 ✨1(쌍무지개 🪙60 ✨2).
     화면 밖이면 '🌈 무지개는 왼쪽/오른쪽/뒤쪽 하늘' 안내, 날씨 칸(☀️ 맑음 🌈)을 누르면 무지개 쪽을 바라봐요. 길잡이에도 '🌈 지금 무지개가 떴어요!'.
   - 같이 다니는 친구(v1.98)가 "비 그쳤다! 무지개 떴어"라고 알려 주고, 같이 보면 기뻐해요(호감도 +1, 하루 10번 한도 공유).
   - 업적 '무지개 사냥꾼'(무지개 3번 관찰, 🪙120 ✨2, 칭호). 비가 처음 올 때 '비가 그치고 해가 나면 무지개가 뜰지도 몰라요' 팁 한 번.
   - 저장: 형식 v13 그대로. save.trk.rbw1109 {N,d,dbl,r}는 관찰할 때만 써요(무지개가 뜨는 건 기억만).
*/
const RB1109={on:false,t0:0,dur:120,dbl:false,cloudy:false,id:0,rec:-1,hold:0,t:0,amp:0,force:null,noRec:false,err:null,shown:0,recN:0,patched:0,said:-1,hk:0,
  n:{start:0,rec:0,aim:0,say:0,end:0,chip:0},last:null};
const RB_R1109=0.733,RB_W1109=0.034,RB_R2_1109=0.890,RB_RW1109=30;
const RB_C1109=new T.Vector3();{const h=new T.Vector3(-SUN_DIR.x,0,-SUN_DIR.z).normalize(),e=-0.30;RB_C1109.set(h.x*Math.cos(e),Math.sin(e),h.z*Math.cos(e)).normalize();}
const _rv1109=new T.Vector3(),_rp1109=new T.Vector3(),_rc1109=new T.Vector3(),_ru1109=new T.Vector3();
function rbErr1109(e){if(!RB1109.err){RB1109.err=String(e&&e.stack||e);console.warn('rb1109',e);}}
function rbRec1109(){try{const s=save.trk&&save.trk.rbw1109;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function rbN1109(){const r=rbRec1109();return (r&&+r.N)||0;}
/* 하늘 셰이더: 무지개 띠(해 반대쪽, 42도) + 쌍무지개 */
const RB_GLSL1109=`{float rbA=rbOn*(1.0-night)*smoothstep(-0.01,0.07,y);
  if(rbA>0.001){float th=acos(clamp(dot(d,rbC),-1.0,1.0));
   float t=(th-(rbR-rbW))/(2.0*rbW);
   if(t>-0.7&&t<1.7){float env=smoothstep(-0.08,0.2,t)*(1.0-smoothstep(0.8,1.08,t));float h=0.78*(1.0-clamp(t,0.0,1.0));
    vec3 rc=clamp(abs(mod(h*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0,0.0,1.0);c=mix(c,c*0.45+rc*0.82,env*rbA*0.78);}
   float ib=smoothstep(rbR-rbW-0.3,rbR-rbW,th)*(1.0-smoothstep(rbR-rbW-0.02,rbR-rbW+0.01,th));c+=vec3(0.06)*ib*rbA;
   if(rbDb>0.0){float t2=(th-(rbR2-rbW*1.4))/(2.8*rbW);
    if(t2>-0.7&&t2<1.7){float e2=smoothstep(-0.08,0.2,t2)*(1.0-smoothstep(0.8,1.08,t2));float h2=0.78*clamp(t2,0.0,1.0);
     vec3 r2=clamp(abs(mod(h2*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0,0.0,1.0);c=mix(c,c*0.6+r2*0.62,e2*rbA*rbDb*0.42);}}}}
  gl_FragColor=vec4(c,1.0);`;
function rbPatch1109(){try{const m=sky.material;if(m.userData.rb1109)return 1;let fs=m.fragmentShader;const k='gl_FragColor=vec4(c,1.0);';if(fs.indexOf(k)<0)return 0;
  fs='uniform float rbOn,rbR,rbW,rbR2,rbDb;uniform vec3 rbC;\n'+fs.replace(k,()=>RB_GLSL1109);
  skyU.rbOn={value:0};skyU.rbR={value:RB_R1109};skyU.rbW={value:RB_W1109};skyU.rbR2={value:RB_R2_1109};skyU.rbDb={value:0};skyU.rbC={value:RB_C1109};
  for(const n of ['rbOn','rbR','rbW','rbR2','rbDb','rbC'])m.uniforms[n]=skyU[n];m.fragmentShader=fs;m.userData.rb1109=1;m.needsUpdate=true;return 1;}catch(e){rbErr1109(e);return 0;}}
RB1109.patched=rbPatch1109();
/* 무지개를 볼 수 있는 곳인가(라벨·관찰) */
function rbPlaceOk1109(){const b=document.body.classList;if(b.contains('inHome')||b.contains('digOn')||b.contains('uwOn')||b.contains('seaOn'))return false;
  try{if(SW.under||SEA.on||UND.view)return false;}catch(e){}try{if(FAIRY.on||ANOM.on)return false;}catch(e){}return true;}
function rbStart1109(o){o=o||{};try{if(isNight&&!o.force)return false;if(!rbPlaceOk1109()&&!o.force)return false;
  RB1109.on=true;RB1109.t0=now;RB1109.dur=o.dur||R(110,140);RB1109.dbl=o.dbl!=null?!!o.dbl:Math.random()<0.15;RB1109.id++;RB1109.hold=0;RB1109.n.start++;
  RB1109.cloudy=WX.id==='cloud';updWxChip();
  if(!o.quiet)setTimeout(()=>{try{if(RB1109.on&&!isNight&&!paused())toast(RB1109.dbl?'🌈🌈 비가 그쳤어요! 해를 등지고 하늘을 봐요. 쌍무지개가 떴어요!':'🌈 비가 그쳤어요! 해를 등지고 하늘을 보면 무지개가 떠 있어요',3.4);}catch(e){}},o.delay!=null?o.delay:3600);
  return true;}catch(e){rbErr1109(e);return false;}}
function rbEnd1109(){if(!RB1109.on)return;RB1109.on=false;RB1109.amp=0;RB1109.n.end++;try{if(skyU.rbOn)skyU.rbOn.value=0;updWxChip();}catch(e){}}
/* 지금 밝기(0~1): 6초 동안 나타나고 마지막 12초 동안 사라져요 */
function rbAmp1109(){if(!RB1109.on)return 0;const a=now-RB1109.t0,b=RB1109.t0+RB1109.dur-now;if(b<=0)return 0;
  let k=Math.min(1,Math.max(0,a/6))*Math.min(1,b/12);k*=1-Math.min(1,WX.rk||0);if(WX.id==='cloud')k*=0.62;return Math.max(0,k);}
/* 바라보는 방향에서 가장 가까운 무지개 자리(화면 좌표) */
function rbScr1109(){camera.getWorldPosition(_rc1109);camera.getWorldDirection(_rv1109);const C=RB_C1109,cv=_rv1109.dot(C);
  _ru1109.copy(_rv1109).addScaledVector(C,-cv);if(_ru1109.lengthSq()<1e-6)_ru1109.set(0,1,0);_ru1109.normalize();
  _rp1109.copy(C).multiplyScalar(Math.cos(RB_R1109)).addScaledVector(_ru1109,Math.sin(RB_R1109));const py=_rp1109.y,fd=_rp1109.dot(_rv1109);
  const ang=Math.abs(Math.acos(Math.max(-1,Math.min(1,cv)))-RB_R1109);
  if(fd<0.2||py<0.03)return{on:false,ang:py<0.03?9:ang,py};
  const q=_rp1109.clone().multiplyScalar(60).add(_rc1109).project(camera),x=(q.x+1)/2*innerWidth,y=(1-q.y)/2*innerHeight;
  return{x,y,ang,py,on:x>-10&&x<innerWidth+10&&y>-10&&y<innerHeight+10};}
/* 무지개가 어느 쪽에 있나 */
function rbDir1109(){camera.getWorldDirection(_rv1109);const fx=_rv1109.x,fz=_rv1109.z,mx=RB_C1109.x,mz=RB_C1109.z,fl=Math.hypot(fx,fz)||1,ml=Math.hypot(mx,mz)||1;
  const dot=(fx*mx+fz*mz)/(fl*ml),cy=(fz*mx-fx*mz)/(fl*ml);if(dot<-0.5)return '뒤쪽';if(dot>0.8)return '앞쪽';return cy<0?'오른쪽':'왼쪽';}
function rbAim1109(){const C=RB_C1109;player.yaw=Math.atan2(-C.x,-C.z);player.pitch=Math.asin(C.y)+RB_R1109;}
function rbLbl1109(){let el=document.getElementById('rb1109');if(!el){el=document.createElement('div');el.id='rb1109';el.innerHTML='<b></b><small></small><i><u></u></i>';document.body.appendChild(el);}return el;}
/* 관찰 기록(행동 때만 저장) */
function rbRecord1109(){const r=rbRec1109(),o=r?r:{N:0,dbl:0,r:{}};if(!o.r||typeof o.r!=='object')o.r={};const dbl=RB1109.dbl;
  o.N=(+o.N||0)+1;o.d=dstr();if(dbl)o.dbl=(+o.dbl||0)+1;try{o.r[REG.id]=1;}catch(e){}save.trk=save.trk||{};save.trk.rbw1109=o;RB1109.rec=RB1109.id;RB1109.recN++;RB1109.n.rec++;
  const c=dbl?RB_RW1109*2:RB_RW1109,s=dbl?2:1;addCur(c,s);
  toast(dbl?`🌈🌈 쌍무지개를 관찰했어요! 바깥 무지개는 색 순서가 거꾸로예요 🪙${c} ✨${s}`:`🌈 무지개를 관찰했어요! 바깥쪽 빨강부터 안쪽 보라까지 🪙${c} ✨${s} (무지개 ${o.N}번)`,3.2);
  try{sfx('rare');}catch(e){}try{tip('rbw1109','🌈 무지개는 햇빛이 공중의 빗방울 속에서 꺾이고 튕겨 나오며 일곱 빛깔로 나뉘어 생겨요. 그래서 해를 등지고 서야 보여요!');}catch(e){}
  try{achSoon();}catch(e){}return{N:o.N,dbl};}
function rbTick1109(){try{const t=performance.now(),dt=Math.min(0.5,(t-(RB1109.t||t))/1000);RB1109.t=t;
  if(RB1109.on&&(isNight||now>RB1109.t0+RB1109.dur||['rain','storm','fog','moon'].includes(WX.id)))rbEnd1109();
  const amp=rbAmp1109();RB1109.amp=amp;if(skyU.rbOn){skyU.rbOn.value=amp;skyU.rbDb.value=RB1109.on&&RB1109.dbl?1:0;}
  const el=rbLbl1109();const done=RB1109.rec===RB1109.id;
  if(!RB1109.on||amp<0.3||paused()||!rbPlaceOk1109()||(done&&now-RB1109.recAt>6)){el.classList.remove('on','edge');RB1109.hold=0;return;}
  const p=rbScr1109();
  if(!p.on){el.classList.add('on','edge');el.classList.remove('dn');const d=rbDir1109();
    el.querySelector('b').textContent=d==='왼쪽'?'← 🌈 무지개':d==='오른쪽'?'🌈 무지개 →':'🌈 무지개';
    el.querySelector('small').textContent=d==='앞쪽'?'하늘을 올려다봐요':`${d} 하늘에 떴어요`;el.querySelector('u').style.width='0%';
    /* 가운데 동그라미 옆(왼쪽·오른쪽) 또는 아래(뒤쪽·앞쪽): 위쪽 HUD·친구 말풍선과 안 겹치게 */
    const side=d==='왼쪽'?-1:d==='오른쪽'?1:0;el.style.left=Math.round(innerWidth/2+side*Math.min(170,innerWidth*0.27))+'px';
    el.style.top=Math.round(innerHeight/2+(side?-22:28))+'px';RB1109.hold=0;return;}
  el.classList.remove('edge');
  const bino=typeof B134!=='undefined'&&B134.on,thr=bino?Math.max(0.05,camera.fov*Math.PI/180*0.12):0.09,need=bino?0.6:1.2;
  if(!done&&!RB1109.noRec&&p.ang<thr){RB1109.hold+=dt;if(RB1109.hold>=need){RB1109.hold=0;RB1109.recAt=now;rbRecord1109();}}else if(!done)RB1109.hold=Math.max(0,RB1109.hold-dt*2);
  const d2=RB1109.rec===RB1109.id;
  el.querySelector('b').textContent=RB1109.dbl?'🌈🌈 쌍무지개':'🌈 무지개';el.querySelector('small').textContent=d2?'✅ 관찰 기록':p.ang<thr?'가만히 바라보는 중…':'가운데 동그라미로 바라봐요';
  el.querySelector('u').style.width=(d2?100:Math.round(Math.min(1,RB1109.hold/need)*100))+'%';
  el.style.left=Math.round(Math.max(70,Math.min(innerWidth-70,p.x)))+'px';el.style.top=Math.round(Math.max(4,Math.min(innerHeight-64,p.y+14)))+'px';
  el.classList.toggle('dn',d2);if(!el.classList.contains('on')){el.classList.add('on');RB1109.shown++;}}catch(e){rbErr1109(e);}}
RB1109.recAt=0;setInterval(rbTick1109,200);
/* 비가 그치면 무지개(낮, 날씨가 저절로 바뀔 때만) */
{const _sw1109=setWx;setWx=function(id,quiet){const prev=WX.id;const o=_sw1109.apply(this,arguments);
  try{const wet=['rain','storm'];if(!quiet&&started&&wet.includes(prev)&&!wet.includes(WX.id)&&!['fog','moon'].includes(WX.id)&&!isNight)rbStart1109();
    else if(wet.includes(WX.id)||WX.id==='fog')rbEnd1109();
    if(!quiet&&started&&wet.includes(WX.id)&&!wet.includes(prev)&&!isNight)setTimeout(()=>{try{tip('rain1109','☔ 비가 그치고 해가 나면 무지개가 뜰지도 몰라요. 해를 등지고 하늘을 봐요!');}catch(e){}},3800);}catch(e){rbErr1109(e);}return o;};}
{const _br1109=buildRegion;buildRegion=function(){rbEnd1109();return _br1109.apply(this,arguments);};}
{const _uw1109=updWxChip;updWxChip=function(){const o=_uw1109.apply(this,arguments);try{if(RB1109.on){const l=$('#lWx');if(l&&l.textContent.indexOf('🌈')<0)l.textContent+=' 🌈';}}catch(e){}return o;};}
/* 날씨 칸을 누르면 무지개 쪽 보기 */
$('#cWx').addEventListener('click',e=>{if(!RB1109.on||RB1109.amp<0.2||RB1109.rec===RB1109.id||!rbPlaceOk1109())return;e.stopImmediatePropagation();RB1109.n.chip++;
  try{sfx('tap');}catch(_){}rbAim1109();toast('🌈 저기 무지개! 가운데 동그라미로 가만히 바라봐요',2.6);},true);
/* 같이 다니는 친구: 무지개 알려 주기 · 같이 보면 기뻐해요 */
function rbFriendTick1109(){try{if(typeof cmpPet198!=='function')return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(!RB1109.on||RB1109.said===RB1109.id||RB1109.amp<0.5||paused()||CMP198.say||CMP198.pend||RB1109.rec===RB1109.id||!rbPlaceOk1109())return;
  RB1109.said=RB1109.id;const sc=rbScr1109(),where=sc.on?'저기 하늘 좀 봐!':`${rbDir1109()} 하늘을 봐!`;
  const t=`${p.nm}: 비 그쳤다! ${RB1109.dbl?'쌍무지개':'무지개'} 떴어 🌈 ${where}`;if(cmpSay198(t,5)){RB1109.n.say++;RB1109.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){rbErr1109(e);}}
setInterval(rbFriendTick1109,500);
{const _r1109=rbRecord1109;rbRecord1109=function(){const o=_r1109.apply(this,arguments);try{if(typeof cmpPet198!=='function')return o;const p=cmpPet198();
  if(p&&CMP198.shown){const s=cmpRec198();s.RB=(+s.RB||0)+1;const gave=cmpAff199(p);persist();
    let t=cmpPick198([`${p.nm}: 우와, ${o.dbl?'쌍무지개':'무지개'}! 빨주노초파남보 다 보여 💚`,`${p.nm}: 같이 무지개 봤다! 비 온 뒤라 더 반짝여 🌈`]);if(gave)t+=' (호감도 +1)';
    RB1109.last=t;cmpLater198(t,4);}}catch(e){rbErr1109(e);}return o;};}
A13('rbw3',2,'무지개 사냥꾼','비가 그친 뒤 뜬 무지개 3번 관찰하기',()=>rbN1109(),3,{c:120,s:2},'무지개 사냥꾼');
/* 길잡이: 지금 무지개가 떴을 때만 */
{const _go1109=goGo1300;goGo1300=function(go){if(go==='rbw1109'){$('#quest').classList.remove('on');G1300.go++;try{rbAim1109();}catch(e){rbErr1109(e);}return;}return _go1109.apply(this,arguments);};}
{const _g1109=goals1300;goals1300=function(){const G=_g1109.apply(this,arguments);try{if(RB1109.on&&RB1109.amp>0.2&&RB1109.rec!==RB1109.id&&!G.some(g=>g.k==='rbw1109')){
  G.unshift({k:'rbw1109',t:`🌈 지금 ${RB1109.dbl?'쌍무지개':'무지개'}가 떴어요!`,sub:'곧 사라져요. 해를 등지고 하늘을 가만히 바라봐요',r:0,rw:`🪙${RB1109.dbl?RB_RW1109*2:RB_RW1109}`,btn:'무지개 보기',go:'rbw1109'});G1300.last=G;}}
  catch(e){rbErr1109(e);}return G;};}
/* 점검용: 무지개 자리 색(같은 순간 그려서 읽기) */
function rbPix1109(){try{const p=rbScr1109();if(!p.on)return null;renderer.render(scene,camera);const cv=renderer.domElement,s=cv.width/innerWidth,R=4;
  const c2=document.createElement('canvas');c2.width=c2.height=R*2+1;const g=c2.getContext('2d');g.drawImage(cv,Math.round(p.x*s)-R,Math.round(p.y*s)-R,R*2+1,R*2+1,0,0,R*2+1,R*2+1);
  const d=g.getImageData(0,0,R*2+1,R*2+1).data;let sat=0,n=0;for(let i=0;i<d.length;i+=4){const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]);sat+=mx-mn;n++;}
  return{sat:Math.round(sat/n),x:Math.round(p.x),y:Math.round(p.y)};}catch(e){return{err:String(e)};}}

if(window.__dbg){try{Object.defineProperties(window.__dbg,{RB1109:{get:()=>RB1109,configurable:true},rbStart1109:{value:rbStart1109,configurable:true},rbEnd1109:{value:rbEnd1109,configurable:true},
  rbAim1109:{value:rbAim1109,configurable:true},rbScr1109:{value:rbScr1109,configurable:true},rbPix1109:{value:rbPix1109,configurable:true},rbTick1109:{value:rbTick1109,configurable:true},
  rbN1109:{value:rbN1109,configurable:true},rbAmp1109:{value:rbAmp1109,configurable:true},setWx1109:{value:(i,q)=>setWx(i,q),configurable:true},WX1109:{get:()=>WX,configurable:true},
  goals1109:{value:()=>goals1300(),configurable:true},goGo1109:{value:g=>goGo1300(g),configurable:true},now1109:{get:()=>now,configurable:true},rbFriend1109:{value:rbFriendTick1109,configurable:true},
  rbDir1109:{value:rbDir1109,configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="rb1109s">
#rb1109{position:fixed;z-index:6;pointer-events:none;transform:translateX(-50%);display:none;text-align:center;background:rgba(255,255,255,.86);color:#3a2a6a;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.18);min-width:96px;border:2px solid transparent;
  background-image:linear-gradient(rgba(255,255,255,.9),rgba(255,255,255,.9)),linear-gradient(90deg,#ff5a5a,#ffb43a,#ffe14a,#5ad66a,#4aa8ff,#8a6aff);background-origin:border-box;background-clip:padding-box,border-box}
#rb1109.on{display:block}#rb1109 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#rb1109 small{display:block;font:11px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.9;margin-top:1px}
#rb1109 i{display:block;height:4px;border-radius:9px;background:rgba(0,0,0,.1);overflow:hidden;margin-top:3px}#rb1109 i u{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff5a5a,#ffe14a,#5ad66a,#4aa8ff,#8a6aff);border-radius:9px;text-decoration:none}
#rb1109.edge i{display:none}#rb1109.dn{color:#1a5a2a}
</style>`);
