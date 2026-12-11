/* ================= v1.19 물고기 그림자 · 잘 보이는 물속 친구 =================
   - 물 위에서 물고기·올챙이·가재 같은 물속 친구가 '그림자'로 보여요. 물빛 반사 때문에 거의 안 보이던 것을 고쳤어요(이슈 #6).
   - 그림자 크기로 크기를 짐작할 수 있어요(작은 송사리는 작게, 큰 잉어는 크게). 친구가 움직이면 그림자도 같이 꼬리를 흔들며 따라가요.
   - 잠수해서 물속에 있을 때는 그림자를 숨겨요(물속에서는 친구가 그대로 보여요).
*/
const FSH={im:null,max:60,n:0,tex:null,on:true};
function fshTex(){return canvasTex(256,96,(g,w,h)=>{
  const grd=(x,y,r)=>{const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,'rgba(10,24,40,1)');G.addColorStop(0.55,'rgba(10,24,40,.85)');G.addColorStop(1,'rgba(10,24,40,0)');return G;};
  g.filter='blur(5px)';
  /* 몸통(머리 쪽 굵게) */
  g.fillStyle=grd(w*0.42,h/2,w*0.36);g.beginPath();g.ellipse(w*0.44,h/2,w*0.33,h*0.27,0,0,7);g.fill();
  /* 꼬리 */
  g.fillStyle='rgba(10,24,40,.7)';g.beginPath();g.moveTo(w*0.74,h/2);g.lineTo(w*0.93,h*0.24);g.lineTo(w*0.9,h/2);g.lineTo(w*0.93,h*0.76);g.closePath();g.fill();});}
function fshInit(){if(FSH.im)return;FSH.tex=fshTex();
  const geo=new T.PlaneGeometry(1,0.36);geo.rotateX(-Math.PI/2);geo.rotateY(-Math.PI/2);/* 머리가 -z(앞)로: 필드 그림(getArtModel)과 같은 방향 */geo.userData.shared=true;
  const mat=new T.MeshBasicMaterial({map:FSH.tex,transparent:true,opacity:0.5,depthWrite:false,fog:true,color:0xffffff});mat.userData.shared=true;
  FSH.im=new T.InstancedMesh(geo,mat,FSH.max);FSH.im.frustumCulled=false;FSH.im.renderOrder=6;FSH.im.count=0;scene.add(FSH.im);}
const _fq=new T.Quaternion(),_fe=new T.Euler(),_fm=new T.Matrix4(),_fp=new T.Vector3(),_fs=new T.Vector3();
function fshUpdate(){if(!FSH.im)fshInit();let n=0;
  const hide=!FSH.on||(typeof SW!=='undefined'&&SW.under)||(typeof HOME!=='undefined'&&HOME.on)||(typeof cine!=='undefined'&&cine);
  if(!hide)for(const c of creatures){if(n>=FSH.max)break;const sp=c.sp;if(sp.mode!=='swim'||c.gone||!c.mesh.visible||c.dist>22||c.wrapT>0)continue;
    if(c.pos.y>WATER_Y-0.02)continue;/* 물 위로 튀어 오른 순간은 그림자 없음 */
    if(typeof DP!=='undefined'&&DP.list&&DP.list.includes&&DP.list.includes(c))continue;/* 깊은 물 전용 친구는 잠수해서 봐요 */
    _fe.setFromQuaternion(c.mesh.quaternion,'YXZ');const L=Math.max(0.3,c.len*1.25)*(c.rare?1.12:1);
    const depth=Math.max(0,WATER_Y-c.pos.y);
    _fq.setFromEuler(_fe.set(0,_fe.y+Math.sin((c.phase||0)+now*7)*0.08*(c.moving?1:0.35),0,'YXZ'));
    _fm.compose(_fp.set(c.pos.x,WATER_Y+0.012,c.pos.z),_fq,_fs.set(L*(0.9+Math.min(0.4,depth*0.6)),1,L));FSH.im.setMatrixAt(n++,_fm);}
  FSH.im.count=n;FSH.im.instanceMatrix.needsUpdate=true;FSH.n=n;}
{const _us119=updShadows;updShadows=function(){_us119();try{fshUpdate();}catch(e){if(!FSH.err){FSH.err=String(e);console.warn('fish shadow',e);}}};}
{const _br119=buildRegion;buildRegion=function(id,arrive){_br119(id,arrive);try{if(FSH.im&&FSH.im.parent!==scene)scene.add(FSH.im);if(FSH.im)FSH.im.count=0;}catch(e){}};}
if(window.__dbg)Object.assign(window.__dbg,{FSH,fshUpdate});

/* ================= v1.19 이번 주 축제 (C2: 서버 없이 날짜로 바뀌는 주간 이벤트) =================
   - 매주 월요일마다 주제가 바뀌어요: 💧 물속 친구 → 🐞 곤충 → 🌙 밤 친구 → 🐾 동물 친구 → (반복)
   - 주제 친구는 1.6배(주말 토·일은 2배) 자주 나오고, 잡으면 🪙 보너스를 더 받아요.
   - 축제 미션: 주제 친구 10마리 / 25마리 잡기 → 보상. 미션 창 맨 위에 보여요.
   - 기록은 save.fest = {w, n, c:[0,0]} (없으면 새로 만들고, 주가 바뀌면 그 주 기록만 새로 시작)
*/
const FEST_TH=[
  {k:'swim',i:'💧',n:'물속 친구 주간',d:'물고기·가재·올챙이처럼 물에 사는 친구',f:s=>s.mode==='swim'||s.grp===3},
  {k:'insect',i:'🐞',n:'곤충 주간',d:'나비·잠자리·딱정벌레·매미 같은 곤충',f:s=>s.grp===0&&s.mode!=='swim'},
  {k:'night',i:'🌙',n:'밤 친구 주간',d:'밤에만 나오는 친구',f:s=>s.time==='night'},
  {k:'beast',i:'🐾',n:'동물 친구 주간',d:'개구리·도마뱀·뱀·동물 친구',f:s=>(s.grp===1||s.grp===2)&&s.mode!=='stone'}];
const FEST_GOAL=[{g:10,c:300,s:10,it:{honey:1,worm:1}},{g:25,c:600,s:25,it:{golden:1}}];
const FEST={ov:null,shown:false};
function festIdx(){if(FEST.ov!=null)return FEST.ov;const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);const w=Math.round((d-new Date(2026,0,5,12))/6048e5);return ((w%FEST_TH.length)+FEST_TH.length)%FEST_TH.length;}
function festTh(){return FEST_TH[festIdx()];}
function festWeekend(){const g=new Date().getDay();return g===0||g===6;}
function festMul(){return festWeekend()?2:1.6;}
function festHit(sp){return !!sp&&sp.mode!=='stone'&&festTh().f(sp);}
function festSave(){const w=wstr()+':'+festIdx();let f=save.fest;if(!f||typeof f!=='object'||f.w!==w){f=save.fest={w,n:0,c:[0,0]};}if(!Array.isArray(f.c))f.c=[0,0];if(typeof f.n!=='number')f.n=0;return f;}
function festCanClaim(){const f=festSave();return FEST_GOAL.some((g,i)=>f.n>=g.g&&!f.c[i]);}
function festRegCount(id){const th=festTh();return SPECIES.filter(s=>s.reg===id&&th.f(s)&&s.mode!=='stone').length;}
function festBest(){const th=festTh();let best=null,bn=0;for(const id in REGIONS){const n=festRegCount(id);if(n>bn){bn=n;best=id;}}return best;}
function festRw(g){return [`🪙${g.c}`,`✨${g.s}`,...Object.entries(g.it).map(([k,n])=>`${ITEMS[k]?ITEMS[k].i:''}${n>1?'×'+n:''}`)].join(' ');}
function festHTML(){const th=festTh(),f=festSave(),here=festRegCount(REG.id),best=festBest();
  let h=`<div class="fest119"><div class="fh"><span class="fi">${th.i}</span><div><b>이번 주 축제: ${th.n}</b><small>${th.d}가 ${festWeekend()?'<b>주말이라 2배</b>':'1.6배'} 자주 나와요 · 잡으면 🪙 보너스</small><small>${here?`지금 지역(${REG.name})에 ${here}종 있어요`:`지금 지역에는 없어요. ${best?REGIONS[best].name+'에 가장 많아요':''}`}</small></div></div>`;
  FEST_GOAL.forEach((g,i)=>{const k=Math.min(1,f.n/g.g),ok=f.n>=g.g&&!f.c[i];h+=`<div class="qi${f.c[i]?' done':''}"><div class="qt">${th.i} 축제 친구 ${g.g}마리 잡기<small>${Math.min(f.n,g.g)}/${g.g}</small><div class="qb2"><i style="width:${k*100}%"></i></div></div><span class="rw">${festRw(g)}</span><button data-fest="${i}" ${ok?'':'disabled'}>${f.c[i]?'받음':ok?'받기':'진행 중'}</button></div>`;});
  return h+`</div>`;}
document.head.insertAdjacentHTML('beforeend',`<style>.fest119{background:linear-gradient(90deg,#e4f4ff,#fff1d6);border-radius:16px;padding:8px 10px;margin-bottom:8px}.fest119 .fh{display:flex;gap:10px;align-items:center}.fest119 .fi{font-size:34px;line-height:1}.fest119 b{font:18px 'Jua',sans-serif;color:#1e5a8a}.fest119 small{display:block;font-size:13px;color:#555;line-height:1.35}.fest119 .qi{background:rgba(255,255,255,.7)}</style>`);
{const _rq119=renderQuest;renderQuest=function(){_rq119();try{$('#qBody').insertAdjacentHTML('afterbegin',festHTML());}catch(e){console.warn('fest',e);}};}
$('#qBody').addEventListener('click',e=>{const b=e.target.closest('button[data-fest]');if(!b||b.disabled)return;const i=+b.dataset.fest,f=festSave(),g=FEST_GOAL[i];if(!g||f.c[i]||f.n<g.g)return;
  f.c[i]=1;for(const k in g.it)save.items[k]=(save.items[k]||0)+g.it[k];$('#bBag').classList.add('dot');addCur(g.c,g.s);sfx('rare');try{vib(HAP.rare);}catch(_){}toast(`${festTh().i} 축제 보상: ${festRw(g)}`,3);persist();renderQuest();updQDot();});
{const _ud119=updQDot;updQDot=function(){_ud119();try{if(festCanClaim())$('#bQuest').classList.add('dot');}catch(e){}};}
{const _em119=ecoMul;ecoMul=function(sp){let m=_em119(sp);try{if(festHit(sp))m*=festMul();}catch(e){}return m;};}
{const _oc119=openCatch;openCatch=function(o){const sp=o&&o.sp;_oc119(o);try{if(festHit(sp)){const f=festSave(),before=f.n;f.n++;const c=Math.round(COIN_T[sp.tier||1]*0.5);addCur(c,0);
  const r=$('#cLuck .rwd:last-child');if(r)r.insertAdjacentHTML('beforeend',`<span>${festTh().i} 축제 친구 🪙+${c}</span>`);
  for(const g of FEST_GOAL)if(before<g.g&&f.n>=g.g){setTimeout(()=>toast(`${festTh().i} 축제 미션 완료! 미션 창에서 보상 받기`,3),1200);}
  persist();updQDot();}}catch(e){console.warn('fest',e);}};}
function festIntro(){try{const st=document.querySelector('#start');if((st&&st.classList.contains('on'))||paused()||cine){setTimeout(festIntro,3000);return;}if(FEST.shown)return;FEST.shown=true;const th=festTh(),here=festRegCount(REG.id);toast(th.i+' 이번 주는 '+th.n+'! '+(here?'주제 친구가 더 자주 나와요 · 미션 창에서 축제 보상 확인':'미션 창에서 어디에 많은지 볼 수 있어요'),4);}catch(e){}}
setTimeout(festIntro,8000);
if(window.__dbg)Object.assign(window.__dbg,{FEST,FEST_TH,festIdx,festSave,festHit,festMul,festHTML,festSet:i=>{FEST.ov=i;},gotIt119:(c,h)=>gotIt(c,h)});