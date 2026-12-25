/* ================= v1.34 쌍안경 (탐험 더하기) =================
   - v1.27 탐험 업데이트(숨는 동물·발자국)는 가까이 가야만 알 수 있었어요. 넓은 들판에서 멀리 있는 친구나
     덤불·굴·갈대숲·바위 틈에 숨은 동물을 미리 살펴볼 방법이 없었어요.
   - 장비점 '아이템' 탭에 🔭 쌍안경(🪙600)과 🔭 탐험가 쌍안경(🪙2,400 ✨20). 한 번 사면 계속 써요.
     가방에서 '보기'를 누르면(컴퓨터는 V) 화면이 쌍안경으로 바뀌어요.
     · 쌍안경: 3배로 크게 보고, 가운데 맞춘 친구의 이름·별·거리·잡는 법을 알려 줘요.
       숨은 곳을 잠깐 살펴보면 '뭔가 숨어 있어요'를 찾아 줘요(그 동물을 찾으면 흔적 보상).
     · 탐험가 쌍안경: 6배까지(버튼으로 바꾸기), 숨은 동물이 누구인지와 발자국 줄까지 보여 줘요.
   - 업적 2개: 멀리 보는 눈(숨은 동물 1번), 숲속 관찰 박사(10번) → 125개.
   - 쌍안경을 들고 있으면 잡기·그물·가방 버튼 자리에 '내리기'와 '배율' 버튼만 보여요.
     잡기(스페이스)·그물(F)을 누르거나 창을 열거나 탈것·잠수·집 안·땅 파기를 하면 저절로 내려요.
   - 저장: 산 것은 save.gear.own.bino / bino2(이미 있던 장비 목록), 찾은 횟수는 save.trk.bino(없으면 0).
     새 칸을 채우기만 하고 지우지 않아서 저장 형식 v13 그대로예요.
*/
const BINO134=[null,
  {lv:1,n:'쌍안경',i:'🔭',c:900,d:'멀리 있는 친구를 3배로 크게 보고 이름·별·거리를 알려 줘요. 덤불·굴에 숨은 동물도 찾아요',z:[24]},
  {lv:2,n:'탐험가 쌍안경',i:'🔭',c:3600,s:20,d:'6배까지 크게 보고, 숨은 동물이 누구인지와 발자국 줄까지 보여 줘요',z:[24,12]}];
const B134={on:false,zi:0,fov:72,lk:null,lt:0,seen:0,spot:0,fix:0,reg:null,err:null,last:null,t0:0};
const binoLv134=()=>{const o=save.gear&&save.gear.own||{};return o.bino2?2:o.bino?1:0;};
const binoN134=()=>((save.trk||{}).bino|0);
A13('bino1',3,'멀리 보는 눈','쌍안경으로 숨은 동물 찾기',()=>binoN134(),1,{c:100,s:3});
A13('bino10',3,'숲속 관찰 박사','쌍안경으로 숨은 동물 10번 찾기',()=>binoN134(),10,{c:600,s:12});

document.head.insertAdjacentHTML('beforeend',`<style>
#binoO{position:fixed;inset:0;z-index:3;pointer-events:none;display:none;overflow:hidden}
body.bino134 #binoO{display:block}
#binoO .hole{position:absolute;left:50%;top:50%;height:min(84vh,52vw);width:min(94vw,calc(min(84vh,52vw)*1.75));transform:translate(-50%,-50%);border-radius:999px;
  box-shadow:0 0 0 200vmax rgba(6,14,10,.86),inset 0 0 36px 18px rgba(6,14,10,.72)}
#binoO .hole::after{content:'';position:absolute;left:50%;top:12%;bottom:12%;width:2px;margin-left:-1px;background:linear-gradient(transparent,rgba(255,255,255,.12),transparent)}
#binoO .zt{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);font:15px/1 'Jua',sans-serif;color:#e8ffe8;background:rgba(6,14,10,.55);padding:5px 12px;border-radius:99px;white-space:nowrap}
body #binoX{right:calc(18px + var(--safe-area-inset-right,env(safe-area-inset-right,0px)));bottom:calc(24px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));width:96px;height:96px;border-radius:50%;
  background:#2f6b4f;color:#fff;font:18px/1.1 'Jua',sans-serif;box-shadow:0 6px 0 #1d4433,0 9px 16px #0004;pointer-events:auto;display:none;place-items:center;align-content:center;border:0;text-align:center}
body #binoX b{display:block;font-size:26px;line-height:1.05}
body #binoZ{right:calc(130px + var(--safe-area-inset-right,env(safe-area-inset-right,0px)));bottom:calc(30px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));width:72px;height:72px;border-radius:50%;
  background:#e8f5e9;color:#1d4433;font:20px/1 'Jua',sans-serif;box-shadow:0 5px 0 #9cc9a4,0 8px 14px #0003;pointer-events:auto;display:none;place-items:center;border:0}
body.bino134 #binoX{display:grid}body.bino134.bz134 #binoZ{display:grid}
body.bino134 #act,body.bino134 #shoot,body.bino134 #bBag,body.bino134 #bRide{display:none!important}
/* 신비한 세계(v1.31)에서 땅을 파면 땅속 보기 창이 위 가운데 '✨ 신비한 세계' 시간 표시와 겹쳤어요. 예전 이상 공간 시간(#anomT)처럼 파는 동안만 숨겨요 */
body.digOn #mythT{visibility:hidden}
body.bino134 #tlabel{background:rgba(6,14,10,.5);padding:4px 12px;border-radius:14px}
body.bino134 #tlabel .st134{color:#ffd54a}
@media (max-width:400px){body #binoX{width:88px;height:88px}body #binoZ{right:calc(118px + var(--safe-area-inset-right,env(safe-area-inset-right,0px)));width:64px;height:64px}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="binoO"><div class="hole"><span class="zt" id="binoT">🔭 ×3</span></div></div><button class="hud" id="binoX" aria-label="쌍안경 내리기"><b>🔭</b>내리기</button><button class="hud" id="binoZ" aria-label="배율 바꾸기">×6</button>');

/* ---- 켜고 끄기 ---- */
function binoWhy134(){if(paused())return '창을 닫고 써요';if(fainted)return '잠깐 쉬는 중이에요';if(typeof RIDE!=='undefined'&&RIDE.on)return '탈것에서 내려서 써요';
  if(typeof SW!=='undefined'&&SW.under)return '물속에서는 쌍안경을 못 써요';if(typeof HOME!=='undefined'&&HOME.on)return '집 안에서는 멀리 볼 곳이 없어요';
  if(typeof UND!=='undefined'&&(UND.act||UND.view))return '땅을 다 판 뒤에 써요';return '';}
function binoOn134(){const lv=binoLv134();if(!lv||B134.on)return false;const w=binoWhy134();if(w){toast('🔭 '+w,2.2);return false;}
  B134.on=true;B134.zi=0;B134.lk=null;B134.lt=0;B134.reg=REG&&REG.id;B134.t0=performance.now();try{resetInput();}catch(e){}bagP.classList.remove('open');
  document.body.classList.add('bino134');document.body.classList.toggle('bz134',lv>=2);netRoot.visible=false;gun.visible=false;binoZ134();sfx('tap');vib(HAP.ui);
  tip('bino134','🔭 가운데 동그라미에 친구를 맞추면 이름과 거리가 나와요. 덤불·굴·갈대숲을 가만히 살펴보면 숨은 동물을 찾을 수 있어요');return true;}
function binoOff134(quiet){if(!B134.on)return;B134.on=false;B134.lk=null;document.body.classList.remove('bino134','bz134');gun.visible=true;if(!cine)netRoot.visible=true;
  if(!cine){B134.fov=72;setFov(72);}B134.fix=3;if(!quiet)sfx('tap');}
function binoZ134(){const L=BINO134[binoLv134()]||BINO134[1],z=L.z[B134.zi]||L.z[0];$('#binoT').textContent=`🔭 ×${Math.round(72/z)}`;$('#binoZ').textContent=`×${Math.round(72/(L.z[(B134.zi+1)%L.z.length]))}`;}
$('#binoX').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();binoOff134();});
$('#binoZ').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const L=BINO134[binoLv134()];if(!L||L.z.length<2)return;B134.zi=(B134.zi+1)%L.z.length;binoZ134();sfx('tap');});
addEventListener('keydown',e=>{if(e.code!=='KeyV'||e.repeat)return;if(B134.on){binoOff134();return;}if(paused())return;if(!binoLv134()){toast('🔭 장비점 아이템 탭에서 쌍안경을 사면 멀리 볼 수 있어요',2.6);return;}binoOn134();});
{const _da134=doAction;doAction=function(){if(B134.on){binoOff134();return;}return _da134.apply(this,arguments);};}
{const _sa134=startAim;startAim=function(){if(B134.on){binoOff134();return;}return _sa134.apply(this,arguments);};}

/* ---- 확대 중에는 손가락으로 돌리는 양을 줄여요(배율만큼) ---- */
{let y0=0,p0=0;touchEl.addEventListener('pointermove',e=>{y0=player.yaw;p0=player.pitch;},true);
  touchEl.addEventListener('pointermove',e=>{if(!B134.on||e.pointerId!==look.id)return;const k=Math.max(0.15,camera.fov/72);player.yaw=y0+(player.yaw-y0)*k;player.pitch=p0+(player.pitch-p0)*k;});}

/* ---- 가방 · 장비점 ---- */
{const _rb134=renderBag;renderBag=function(){_rb134.apply(this,arguments);try{const lv=binoLv134();if(!lv)return;const L=BINO134[lv];
  bagP.insertAdjacentHTML('afterbegin',`<div class="bi bino134"><span class="ic">${L.i}</span><div class="tx">${L.n}<small>멀리 보기 ×${L.z.map(z=>Math.round(72/z)).join('·×')} · 숨은 동물 찾기 ${binoN134()}번</small></div><button data-bino134="1">보기</button></div>`);}catch(e){B134.err=String(e&&e.stack||e);}};}
bagP.addEventListener('click',e=>{const b=e.target.closest('button[data-bino134]');if(!b)return;e.stopImmediatePropagation();binoOn134();},true);
function binoRow134(){const lv=binoLv134(),N=BINO134[lv+1],C=BINO134[lv];
  if(!N)return `<div class="gi eq bino134"><div class="ic">${C.i}</div><div class="tx">${C.n}<small>${C.d}. 가방에서 꺼내 써요</small></div><button disabled class="eqb">갖고 있음</button></div>`;
  return `<div class="gi bino134"><div class="ic">${N.i}</div><div class="tx">${N.n}${lv?' (업그레이드)':''}<small>${N.d} (한 번 사면 계속 써요)</small></div><button data-bino134b="${N.lv}" ${canPay(N.c,N.s)?'':'disabled'}>${price(N.c,N.s)}</button></div>`;}
{const _rs134=renderShop;renderShop=function(){_rs134.apply(this,arguments);try{if(shopTab!=='item')return;const bd=$('#sBody');if(!bd||bd.querySelector('.bino134'))return;bd.insertAdjacentHTML('beforeend',binoRow134());}catch(e){B134.err=String(e&&e.stack||e);}};}
$('#sBody').addEventListener('click',e=>{const b=e.target.closest('button[data-bino134b]');if(!b)return;e.stopImmediatePropagation();if(b.disabled)return;
  const lv=+b.dataset.bino134b,N=BINO134[lv];if(!N||binoLv134()!==lv-1||!canPay(N.c,N.s))return;pay(N.c,N.s);save.gear.own[lv>1?'bino2':'bino']=1;persist();updCoins();
  sfx('rare');vib([20,30,20]);toast(`🔭 ${N.n}${josa(N.n,'을','를')} 얻었어요! 가방에서 '보기'를 눌러 멀리 살펴봐요`,3.4);$('#bBag').classList.add('dot');try{achSoon();}catch(_){}renderShop();},true);
/* 다음 목표 길잡이 · 진행 점검 도구에도 쌍안경을 넣어요 */
try{const _bu134=buy1300;buy1300=function(){const L=_bu134.apply(this,arguments);try{const lv=binoLv134(),N=BINO134[lv+1];if(N){L.push({k:'bino',n:N.n,i:N.i,c:N.c,s:N.s||0,p:0,go:'shop:item',where:'상점 → 아이템'});L.sort((a,b)=>a.c-b.c||a.s-b.s);}}catch(e){}return L;};}catch(e){B134.err=String(e);}
try{const _pg134=prog1300;prog1300=function(){const d=_pg134.apply(this,arguments);try{d.bino=BINO134.slice(1).map(b=>({n:b.n,c:b.c,s:b.s||0}));}catch(e){}return d;};}catch(e){B134.err=String(e);}

/* ---- 살펴보기: 가운데 맞춘 친구·숨은 곳 ---- */
const _d134=new T.Vector3(),_v134=new T.Vector3();
function sees134(x,y,z){/* 땅이 가로막는지(언덕 너머) */const cp=camera.position;for(let i=1;i<8;i++){const k=i/8,px=cp.x+(x-cp.x)*k,pz=cp.z+(z-cp.z)*k,py=cp.y+(y-cp.y)*k;if(heightAt(px,pz)>py+0.35)return false;}return true;}
function binoPick134(){camera.getWorldDirection(_d134);const cp=camera.position,base=camera.fov*Math.PI/180*0.07;let best=null,bs=1e9;
  for(const c of creatures){if(c.gone)continue;const H=c.h127;
    if(H&&H.hid&&H.den){const g=H.den,r=g.userData.r||1;_v134.set(g.position.x,g.position.y+r*0.45,g.position.z).sub(cp);const d=_v134.length();if(d>75||d<1.5)continue;
      const a=Math.acos(clamp(_v134.dot(_d134)/d,-1,1)),al=Math.atan(r*0.9/d)+base;if(a>al)continue;const s=a/al+d*0.002;if(s<bs&&sees134(g.position.x,g.position.y+r*0.45,g.position.z)){bs=s;best={c,den:true,d};}continue;}
    if(!c.mesh||!c.mesh.visible||c.sp.mode==='swim')continue;_v134.setFromMatrixPosition(c.mesh.matrixWorld);if(!isFinite(_v134.x))_v134.copy(c.pos);_v134.y+=(c.h||0.3)*0.45;_v134.sub(cp);const d=_v134.length();if(d>90)continue;
    const a=Math.acos(clamp(_v134.dot(_d134)/d,-1,1)),al=Math.atan(Math.max(0.35,(c.len||0.3)*0.7)/d)+base;if(a>al)continue;const s=a/al+d*0.002;if(s<bs){bs=s;best={c,den:false,d};}}
  return best;}
function binoHint134(c){const sp=c.sp;if(c.stun>0)return '어질어질! 지금 가서 잡아요';if(sp.mode==='beast')return sp.aggro?'조심! 사나운 동물이에요':'그물을 던져 묶어요';
  if(sp.mode==='fly')return c.state==='fly'?'날고 있어요':'앉아 있어요 · 살금살금';if(sp.mode==='hop')return '폴짝! 착지할 때 잡아요';return '살금살금 다가가요';}
function binoSpot134(c,d){const H=c.h127;if(!H||H.b134)return;H.b134=1;if(!H.picked){H.picked=true;}H.eyeT=1.6;
  save.trk=save.trk||{n:0,sp:{}};save.trk.bino=binoN134()+1;persist();B134.spot++;try{achSoon();}catch(e){}
  const sp=c.sp,lv=binoLv134(),dn=DEN127_N[H.kind]||'덤불',known=!!save.dex[sp.id];
  const who=lv>=2?(known?`${sp.name} ${'★'.repeat(sp.tier||1)}`:`처음 보는 ${H.f==='big'?'아주 큰':'커다란'} 동물`):'뭔가';
  toast(`🔭 ${dn} 속에 ${who}${josa(who,'이','가')} 숨어 있어요! (${Math.round(d)}m) 살금살금 다가가 봐요`,3.2);sfx('ok');vib(12);}
function binoLabel134(p){const lb=$('#tlabel'),cr=$('#cross');if(!p){lb.innerHTML='';cr.className='hud';return;}const c=p.c,sp=c.sp,d=Math.round(p.d),lv=binoLv134();
  if(p.den){const H=c.h127,dn=DEN127_N[H.kind]||'덤불';
    if(!H.b134){lb.innerHTML=`수상한 ${dn}…<small>${d}m · 가만히 살펴봐요</small>`;cr.className='hud near';return;}
    const known=!!save.dex[sp.id];lb.innerHTML=lv>=2?`${dn} 속 ${known?sp.name:'처음 보는 동물'} <span class="st134">${'★'.repeat(sp.tier||1)}</span><small>${d}m · 살금살금 다가가요</small>`:`${dn} 속에 뭔가 있어요<small>${d}m · 살금살금 다가가요</small>`;cr.className='hud on';return;}
  const known=!!save.dex[sp.id],name=known?(c.rare&&sp.rare?sp.rare.name:sp.name):(lv>=2?sp.name+' (처음 봐요)':'처음 보는 친구');
  lb.innerHTML=`${c.rare?'✨ ':''}${name} <span class="st134">${'★'.repeat(sp.tier||1)}</span><small>${d}m · ${binoHint134(c)}</small>`;cr.className='hud on';}
function binoTick134(dt){
  if(!B134.on){if(B134.fix>0){B134.fix-=dt;if(!cine&&!(typeof RIDE!=='undefined'&&RIDE.on)&&Math.abs(camera.fov-72)>0.01&&Math.abs(camera.fov-B134.fov)<0.01){B134.fov=72;setFov(72);}}return;}
  const lv=binoLv134();if(!lv||binoWhy134()||(REG&&REG.id!==B134.reg)){binoOff134(true);return;}
  const L=BINO134[lv],tz=L.z[B134.zi]||L.z[0];B134.fov=lerp(camera.fov,tz,Math.min(1,dt*7));if(Math.abs(B134.fov-tz)<0.05)B134.fov=tz;setFov(B134.fov);
  const p=binoPick134();binoLabel134(p);B134.last=p?{id:p.c.sp.id,den:p.den,d:+p.d.toFixed(1)}:null;
  /* 살펴본 시간은 실제 시간으로 재요(느린 폰에서 화면이 띄엄띄엄 그려져도 0.7초면 찾아요) */
  {const nt=performance.now();if(p&&B134.lk&&B134.lk.c===p.c&&B134.lk.den===p.den)B134.lt=(nt-B134.lk.t0)/1000;else{B134.lk=p?{c:p.c,den:p.den,t0:nt}:null;B134.lt=0;}}
  if(p&&p.den&&B134.lt>0.7)binoSpot134(p.c,p.d);
  if(p&&!p.den&&B134.lt>0.6&&!p.c.b134){p.c.b134=1;B134.seen++;if(!save.dex[p.c.sp.id]&&!p.c.tut)toast(`🔭 처음 보는 친구예요! ${Math.round(p.d)}m 앞이에요`,2.2);else if(p.c.rare)toast('🔭 ✨ 반짝이 색 친구예요! 놓치지 말아요',2.4);}
  /* 탐험가 쌍안경: 찾은 숨은 동물의 발자국 줄이 멀리서도 보여요 */
  if(lv>=2)for(const c of creatures){const H=c.h127;if(H&&H.hid&&H.b134&&H.tr&&H.tr.m){H.tr.m.visible=true;H.tr.m.material.opacity=Math.max(H.tr.m.material.opacity,0.9);}}}
{const _rr134=renderer.render.bind(renderer);let t134=performance.now();renderer.render=function(s,c){if(s===scene&&c===camera){const t=performance.now(),dt=Math.min(0.1,(t-t134)/1000);t134=t;try{binoTick134(dt);}catch(e){if(!B134.err){B134.err=String(e&&e.stack||e);console.warn('bino134',e);}try{binoOff134(true);}catch(_){}}}return _rr134(s,c);};}
/* 숨은 동물 발자국을 처음 찾았는데 쌍안경이 없고 코인이 넉넉하면 한 번 알려 줘요 */
setInterval(()=>{try{if(binoLv134()||!started||paused()||save.tips.bino134buy)return;if((H127.trk>0||(save.trk&&save.trk.n>0))&&save.coins>=BINO134[1].c)tip('bino134buy','🔭 장비점 아이템 탭에 쌍안경이 있어요! 멀리서 숨은 동물이 있는 덤불을 찾을 수 있어요');}catch(e){}},4000);

if(window.__dbg)Object.assign(window.__dbg,{B134,BINO134,binoLv134,binoOn134,binoOff134,binoPick134,binoN134,
  binoAim134:(x,y,z)=>{const cp=camera.position,dx=x-player.x,dz=z-player.z;player.yaw=Math.atan2(-dx,-dz);player.pitch=Math.atan2(y-cp.y,Math.hypot(dx,dz));return{yaw:player.yaw,pitch:player.pitch};}});
