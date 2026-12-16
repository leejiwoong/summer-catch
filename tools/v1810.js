/* ================= v1.81 눈빛 따라가기 (탐험 더하기) =================
   - v1.80에서 밤에 쌍안경을 들면 친구 눈이 반짝이게 했지만, 쌍안경을 내리면 그 친구가 어디 있었는지 금방 잊어버렸어요.
   - 눈빛 따라가기: 밤에 쌍안경으로 반짝이는 눈을 가운데에 맞춰 잠깐(1초) 보고 있으면 '따라갈 눈빛'으로 표시돼요.
     쌍안경을 내려도 그 친구 눈 하나만 계속 반짝이고, 화면 위쪽에 '👀 방향 화살표 + 남은 거리'가 떠요.
     눈빛을 따라 가까이(5m, 큰 동물 7m) 가면 '눈빛을 따라 만났어요!' +🪙15. 따라가다 잡아도 성공이에요.
     90초가 지나거나, 아침이 되거나, 친구가 사라지면 눈빛이 꺼져요(다시 쌍안경으로 찾으면 돼요).
   - 다음 목표 길잡이: 밤에 쌍안경이 있으면 '👀 눈빛 따라가기 n/3' 목표가 떠요('쌍안경' 버튼으로 바로 들어요).
   - 업적 2개: 눈빛 탐험가(1번)·밤의 길잡이(10번).
   - 저장: save.trk.eyeF(따라가 만난 횟수) 숫자 하나만 더해요. 없으면 0으로 읽어요(저장 형식 v13 그대로, 이전 저장 그대로).
*/
const E181={c:null,id:null,t0:0,until:0,ok:0,lost:0,mark:0,caught:false,err:null,g:null,last:null,dur:90000,hold:1.0};
// 같은 개체를 계속 겨냥해도 한 번만 보상해요.
const met181=new WeakSet();
const eyeN181=()=>((save.trk||{}).eyeF|0);
A13('eyeF1',3,'눈빛 탐험가','밤에 반짝이는 눈을 따라가 친구 만나기',()=>eyeN181(),1,{c:100,s:3});
A13('eyeF10',3,'밤의 길잡이','반짝이는 눈을 따라가 친구 10번 만나기',()=>eyeN181(),10,{c:800,s:15},'밤의 길잡이');
document.head.insertAdjacentHTML('beforeend',`<style>
#eyeF181{position:fixed;left:50%;top:calc(98px + var(--safe-area-inset-top,env(safe-area-inset-top,0px)));transform:translateX(-50%);z-index:2;pointer-events:none;display:none;align-items:center;gap:8px;
  font:16px/1 'Jua',sans-serif;color:#f2ffb8;background:rgba(3,10,14,.66);padding:6px 14px 6px 8px;border-radius:99px;white-space:nowrap;box-shadow:0 0 0 2px rgba(200,255,60,.35)}
#eyeF181 .ar{display:inline-flex;width:28px;height:28px;border-radius:50%;background:#c8ff3c;color:#13220a;align-items:center;justify-content:center;font-size:17px;transition:transform .12s linear}
#eyeF181 .ar.night2{background:#c8ff3c}#eyeF181 .ar.night1{background:#ffc455}
body.ef181 #eyeF181{display:flex}
body.bino134 #eyeF181,body.ovOn118 #eyeF181{display:none}
#tlabel .ef181{color:#c8ff3c}
/* 세로 폰에서 왼쪽 도감 진행 줄을 가리지 않게 해요. */
@media (orientation:portrait) and (max-width:520px){body.seaOn #seaBack{left:auto;right:calc(16px + var(--safe-area-inset-right,env(safe-area-inset-right,0px)));transform:none}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="eyeF181" aria-live="polite"><span class="ar">⬆</span><span class="tx"></span></div>');
const _ef181d=new T.Vector3(),_ef181v=new T.Vector3(),_ef181r=new T.Vector3(),_ef181u=new T.Vector3(0,1,0);
function eyeOkR181(c){return c&&c.sp&&c.sp.mode==='beast'?7:5;}
function eyeEnd181(why){const c=E181.c;E181.c=null;E181.id=null;E181.last=why||null;if(E181.g)E181.g.visible=false;document.body.classList.remove('ef181');
  if(why==='lost'||why==='time'){E181.lost++;try{toast(why==='time'?'👀 눈빛을 놓쳤어요. 쌍안경으로 다시 찾아봐요':'👀 눈빛이 사라졌어요. 쌍안경으로 다른 눈빛을 찾아봐요',2.2);}catch(e){}}
  else if(why==='day'){try{toast('☀️ 아침이 와서 눈빛이 사라졌어요',2);}catch(e){}}
  return c;}
function eyeMark181(c,k){E181.c=c;E181.id=c.sp.id;E181.k=k;E181.t0=performance.now();E181.until=E181.t0+E181.dur;E181.caught=false;E181.mark++;
  try{sfx('tap');vib(8);}catch(e){}
  if(!save.tips.eyeF181)try{tip('eyeF181','👀 따라갈 눈빛을 표시했어요! 쌍안경을 내리고 위쪽 화살표를 따라가 봐요');}catch(e){}}
function eyeWin181(c){if(met181.has(c)){eyeEnd181();return;}met181.add(c);const sp=c.sp;save.trk=save.trk||{n:0,sp:{}};save.trk.eyeF=eyeN181()+1;save.coins+=15;persist();updCoins();E181.ok++;try{achSoon();}catch(e){}
  const nm=save.dex[sp.id]||binoLv134()>=2?sp.name:'처음 보는 친구';
  toast(`👀 눈빛을 따라 ${nm}${josa(nm,'을','를')} 만났어요! +🪙15 (${eyeN181()}번째)`,2.8);try{sfx('ok');vib(14);}catch(e){}eyeEnd181('ok');}
function eyeTick181(){
  /* 1) 쌍안경으로 표시: 밤에 눈빛이 보이는 친구를 1초 겨누기 */
  if(B134.on&&isNight){const lk=B134.lk,c=lk&&lk.c;
    if(c&&!lk.den&&!c.gone&&!met181.has(c)&&B134.lt>E181.hold&&c!==E181.c&&Math.hypot(c.pos.x-player.x,c.pos.z-player.z)>eyeOkR181(c)){const k=eyeKind180(c);if(k&&B180.list.some(o=>o.id===c.sp.id)){if(E181.c)eyeEnd181();eyeMark181(c,k);}}
}
  const c=E181.c;if(!c){if(document.body.classList.contains('ef181'))document.body.classList.remove('ef181');if(E181.g&&E181.g.visible)E181.g.visible=false;return;}
  /* 2) 끝나는 때 */
  if(c.gone||!creatures.includes(c)){if(E181.caught)eyeWin181(c);else eyeEnd181('lost');return;}
  if(!isNight){eyeEnd181('day');return;}
  const now=performance.now();if(now>E181.until){eyeEnd181('time');return;}
  const hd=Math.hypot(c.pos.x-player.x,c.pos.z-player.z);
  if(hd<eyeOkR181(c)){eyeWin181(c);return;}
  /* 3) 쌍안경을 내리면 그 친구 눈 하나만 계속 반짝 + 위쪽 화살표 */
  const cp=camera.position;camera.getWorldDirection(_ef181d);
  _ef181v.setFromMatrixPosition(c.mesh.matrixWorld);if(!isFinite(_ef181v.x))_ef181v.copy(c.pos);const x=_ef181v.x,y=_ef181v.y+(c.h||0.3)*0.62,z=_ef181v.z;
  if(!E181.g){E181.g=eyeMk180();E181.g.children.forEach(s=>{s.material.depthTest=false;s.renderOrder=21;});}const g=E181.g;const vis=sees134(x,y,z);
  if(B134.on){g.visible=false;}
  else{const d=Math.hypot(x-cp.x,y-cp.y,z-cp.z),pull=Math.min(d*0.5,Math.max(0.35,(c.len||0.3)*0.6+0.2));
    g.position.set(x-_ef181d.x*pull,y-_ef181d.y*pull,z-_ef181d.z*pull);
    const H=innerHeight||360,P11=1/Math.tan(camera.fov*Math.PI/360),px=clamp(H*0.03,8,18),sc=px*2/(P11*H),sep=px*1.05*2/(P11*H)*(d-pull);
    _ef181r.crossVectors(_ef181d,_ef181u).normalize();
    if(!c.e180)c.e180={nb:now+R(1500,4500),be:0};const E=c.e180;if(now>E.nb){E.be=now+130;E.nb=now+R(2000,5500);}const blink=now<E.be;
    const col=E181.k===2?0xc8ff3c:0xffc455,pulse=(0.75+0.25*Math.sin(now/260))*(vis?1:0.5);
    g.children.forEach((s,i)=>{s.scale.set(sc,sc,1);s.position.set(_ef181r.x*sep*(i?0.5:-0.5),0,_ef181r.z*sep*(i?0.5:-0.5));s.material.color.setHex(col);s.material.opacity=blink?0:pulse;});
    g.visible=true;}
  /* 화살표: 바라보는 방향 기준으로 친구가 어느 쪽인지 */
  const fx=_ef181d.x,fz=_ef181d.z,tx=c.pos.x-player.x,tz=c.pos.z-player.z,fl=Math.hypot(fx,fz)||1,tl=Math.hypot(tx,tz)||1;
  const ang=Math.atan2((fx*tz-fz*tx)/(fl*tl),(fx*tx+fz*tz)/(fl*tl))*180/Math.PI;
  const el=$('#eyeF181');if(el){const ar=el.querySelector('.ar'),tx2=el.querySelector('.tx'),s=`따라가기 ${Math.max(0,Math.round(hd-eyeOkR181(c)))}m`;
    ar.style.transform=`rotate(${Math.round(ang)}deg)`;ar.className='ar night'+E181.k;if(tx2.textContent!==s)tx2.textContent=s;}
  document.body.classList.add('ef181');
  E181.st={d:Math.round(hd),ang:Math.round(ang),left:Math.round((E181.until-now)/1000)};
}
/* 쌍안경 이름표에 '따라갈 눈빛' 표시 */
{const _bl181=binoLabel134;binoLabel134=function(p){_bl181.apply(this,arguments);try{if(p&&!p.den&&p.c===E181.c){const sm=document.querySelector('#tlabel small');if(sm&&!sm.querySelector('.ef181'))sm.insertAdjacentHTML('beforeend',' · <span class="ef181">👀 따라갈 눈빛</span>');}}catch(e){}};}
/* 따라가다 잡아도 성공 */
{const _gi181=gotIt;gotIt=function(c){if(c&&c===E181.c)E181.caught=true;return _gi181.apply(this,arguments);};}
{const _rr181=renderer.render.bind(renderer);renderer.render=function(s,c){if(s===scene&&c===camera){try{eyeTick181();}catch(e){if(!E181.err){E181.err=String(e&&e.stack||e);console.warn('eyeF181',e);}try{eyeEnd181();}catch(_){}}}return _rr181(s,c);};}
/* 지역을 옮기면 꺼요 */
if(typeof setRegion==='function'){const _sr181=setRegion;setRegion=function(){try{if(E181.c)eyeEnd181();}catch(e){}return _sr181.apply(this,arguments);};}
/* 다음 목표 길잡이: 밤 + 쌍안경 */
{const _g1810=goals1300;goals1300=function(){const G=_g1810.apply(this,arguments);try{if(binoLv134()&&isNight){const n=eyeN181(),g=n<1?1:n<3?3:n<10?10:0;
    if(g){const a=ACH_BY[n<1?'eyeF1':'eyeF10'];G.push({k:'eyeF',t:'👀 눈빛 따라가기',sub:`밤에 쌍안경으로 반짝이는 눈을 찾아 따라가 만나요 · ${n}/${g}번`,r:n/g,rw:a?rwTxt(a.rw||{}):'',btn:'쌍안경',go:'bino181'});G1300.last=G;}}}catch(e){E181.err=E181.err||String(e);}return G;};
 const _gg1810=goGo1300;goGo1300=function(go){if(go==='bino181'){$('#quest').classList.remove('on');G1300.go++;try{binoOn134();}catch(e){}return;}return _gg1810(go);};}
if(window.__dbg){Object.assign(window.__dbg,{E181,goals1300:()=>goals1300(),eyeN181,eyeMark181,eyeEnd181,eyeTick181,eyeF181:()=>({id:E181.id,k:E181.k,ok:E181.ok,lost:E181.lost,mark:E181.mark,last:E181.last,st:E181.st||null,n:eyeN181(),vis:!!(E181.g&&E181.g.visible),cls:document.body.classList.contains('ef181'),txt:(document.querySelector('#eyeF181 .tx')||{}).textContent||'',chip:(()=>{const e=document.querySelector('#eyeF181');if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),disp:getComputedStyle(e).display};})()})});}
