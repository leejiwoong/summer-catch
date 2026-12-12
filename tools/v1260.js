/* ================= v1.26 진짜 계절 친구 (C2: 서버 없이 날짜로 바뀌는 계절 친구) =================
   - 폰 날짜의 진짜 계절(봄 3~5월 · 여름 6~8월 · 가을 9~11월 · 겨울 12~2월)을 따라 한국 시골 '제철 친구'가 바뀌어요.
     실제 우리나라에서 그 계절에 잘 보이는 친구들이에요(겨울은 겨울잠을 자지 않는 친구).
   - 제철 친구는 조금 더 자주 나오고(1.4배), 이번 계절에 처음 잡을 때마다 계절 카드에 도장 칸이 채워져요.
   - 계절 미션: 3종 → 70% → 모두 만나기. 70%를 채우면 그 계절 '도장', 모두 만나면 '황금 도장'. 미션 창 축제 아래에 보여요.
   - 도감: 지금 제철인 친구에 계절 표시, 자세히 보기에 '제철' 이야기 한 줄.
   - 한국 시골 들판에 계절 날씨: 봄 꽃잎 · 가을 낙엽 · 겨울 눈송이(여름은 그대로, 비 올 때는 쉼). 설정 → 게임에서 끌 수 있어요.
   - 기록: save.ssn = {k:'2026-winter', got:{}, c:[0,0,0], st:{}, seen:''} (저장 형식 v12, 예전 기록은 칸만 채워요)
*/
const SSN_DEF=[
  {k:'spring',i:'🌸',n:'봄',mo:'3~5월',fx:'petal',ids:{
    white:'봄이 오면 가장 먼저 날아다니는 나비 가운데 하나예요.',
    swallow:'봄에 나오는 호랑나비는 여름에 나오는 것보다 작고 색이 연해요.',
    lady:'봄에 진딧물이 늘어나면 무당벌레도 바빠져요.',
    tadpole:'봄 논과 웅덩이에서 알을 깨고 나와 쑥쑥 자라요.',
    frog:'겨울잠에서 깨어나 봄 논에서 짝을 찾아 울어요.',
    treefrog:'논에 물을 대는 4~5월 밤이면 여기저기서 울어요.',
    toad:'이른 봄 연못에 모여 끈처럼 긴 알을 낳아요.',
    chafer:'봄꽃이 필 때 꽃 속에 머리를 묻고 있는 모습을 자주 봐요.',
    beodeul:'봄에 알을 낳으러 얕은 여울로 모여요.'}},
  {k:'summer',i:'🌻',n:'여름',mo:'6~8월',fx:null,ids:{
    cicada:'7~8월 한낮에 가장 크게 울어요.',
    rhino:'7~8월 밤, 참나무 숲 수액에 모여요.',
    stag:'초여름부터 밤에 참나무 수액을 먹으러 와요.',
    kingstag:'초여름 밤 참나무 숲에서 드물게 만나요.',
    firefly:'6~7월 밤, 깨끗한 물가에서 반짝여요.',
    narrowfrog:'장마철 비 온 밤에 모여서 울어요.',
    waterbug:'여름 연못에서 알을 지키는 아빠 물장군을 볼 수 있어요.',
    kingfly:'한여름 연못 위를 빙빙 돌며 순찰해요.',
    longhorn:'한여름(7~8월)에만 어른벌레를 만날 수 있어요.',
    swallowblack:'여름에 나오는 제비나비는 봄보다 훨씬 커요.',
    pirami:'여름에 수컷의 알록달록한 혼인색이 가장 화려해요.'}},
  {k:'autumn',i:'🍁',n:'가을',mo:'9~11월',fx:'leaf',ids:{
    redfly:'9~10월 가을 하늘을 빨갛게 수놓아요.',
    hopper:'벼가 누렇게 익는 가을 논에 가장 많아요.',
    banga:'늦여름부터 가을 풀밭에서 커다란 암컷을 볼 수 있어요.',
    mantis:'가을에 거품 같은 알집을 나뭇가지에 붙여요.',
    katydid:'늦여름부터 가을까지 풀숲에서 노래해요.',
    cricket:'가을밤 풀숲 노래의 주인공이에요.',
    squirrel:'가을에 도토리를 땅에 묻어 겨울을 준비해요.'}},
  {k:'winter',i:'⛄',n:'겨울',mo:'12~2월',fx:'snow',ids:{
    boar:'겨울에도 눈 덮인 산에서 먹이를 찾아다녀요.',
    gorani:'겨울잠을 자지 않아서 눈밭에 발자국을 남겨요.',
    otter:'겨울에도 차가운 물속을 헤엄치며 물고기를 잡아요.',
    flyingsquirrel:'겨울잠을 자지 않고 나무 구멍에 모여 추위를 견뎌요.',
    redsquirrel:'겨울잠을 자지 않아요. 가을에 숨겨 둔 잣을 찾아 먹어요.',
    medaka:'겨울에는 물 바닥 가까이에서 천천히 지내요.'}}];
const SSN_OF={};SSN_DEF.forEach((d,i)=>{for(const id in d.ids)if(SPI[id])SSN_OF[id]=i;});
const SSN_RW=[{c:300,s:10,it:{honey:1}},{c:800,s:30,it:{golden:1}},{c:1500,s:60,it:{golden:1,worm:2}}];
const SSN={ovM:null,shown:false,err:null};
function ssnMonth(){return SSN.ovM!=null?SSN.ovM:new Date().getMonth()+1;}
function ssnIdxOf(m){return m>=3&&m<=5?0:m>=6&&m<=8?1:m>=9&&m<=11?2:3;}
function ssnIdx(){return ssnIdxOf(ssnMonth());}
function ssnCur(){return SSN_DEF[ssnIdx()];}
function ssnYear(){const m=ssnMonth();return new Date().getFullYear()-(m<=2?1:0);}
function ssnKey(){return ssnYear()+'-'+ssnCur().k;}
function ssnList(){return Object.keys(ssnCur().ids).map(id=>SPI[id]).filter(Boolean);}
function ssnHit(sp){return !!sp&&SSN_OF[sp.id]===ssnIdx();}
function ssnGoals(){const N=ssnList().length;return [Math.min(3,N),Math.ceil(N*0.7),N];}
function ssnFill(o){if(!o||typeof o!=='object'||Array.isArray(o))o={};
  if(typeof o.k!=='string')o.k='';if(!o.got||typeof o.got!=='object'||Array.isArray(o.got))o.got={};
  if(!Array.isArray(o.c))o.c=[0,0,0];while(o.c.length<3)o.c.push(0);
  if(!o.st||typeof o.st!=='object'||Array.isArray(o.st))o.st={};if(typeof o.seen!=='string')o.seen='';return o;}
(function v126Mig(){save.ssn=ssnFill(save.ssn);if(!save.v||save.v<12)save.v=12;persist();})();
function ssnSave(){const o=save.ssn=ssnFill(save.ssn),k=ssnKey();if(o.k!==k){o.k=k;o.got={};o.c=[0,0,0];}return o;}
function ssnN(){const o=ssnSave();return ssnList().filter(s=>o.got[s.id]).length;}
function ssnCanClaim(){const n=ssnN(),o=ssnSave();return ssnGoals().some((g,i)=>n>=g&&!o.c[i]);}
function ssnRw(g){return [`🪙${g.c}`,`✨${g.s}`,...Object.entries(g.it).map(([k,n])=>`${ITEMS[k]?ITEMS[k].i:''}${n>1?'×'+n:''}`)].join(' ');}
const SSN_GT=['만나기','만나서 도장 받기','모두 만나서 황금 도장'];
function ssnHTML(){const d=ssnCur(),o=ssnSave(),L=ssnList(),n=ssnN(),G=ssnGoals();
  let h=`<div class="ssn126"><div class="fh"><span class="fi">${d.i}</span><div><b>${d.n} 친구 (진짜 계절 ${d.mo})</b><small>지금은 진짜 ${d.n}이에요. 한국 시골 ${d.n} 친구 ${L.length}종이 조금 더 자주 나와요. 이번 ${d.n}에 잡으면 칸이 채워져요</small></div></div><div class="sc126">`;
  for(const sp of L){const has=!!o.got[sp.id],met=!!save.dex[sp.id];h+=`<div class="ch${has?' on':''}"><div class="im${met?'':' dk'}">${artImg(sp,false)}</div><span>${met?sp.name:'???'}</span>${has?'<i>✓</i>':''}</div>`;}
  h+=`</div>`;
  G.forEach((g,i)=>{const k=Math.min(1,n/g),ok=n>=g&&!o.c[i];h+=`<div class="qi${o.c[i]?' done':''}"><div class="qt">${d.i} ${d.n} 친구 ${g}종 ${SSN_GT[i]}<small>${Math.min(n,g)}/${g}</small><div class="qb2"><i style="width:${k*100}%"></i></div></div><span class="rw">${ssnRw(SSN_RW[i])}</span><button data-ssn="${i}" ${ok?'':'disabled'}>${o.c[i]?'받음':ok?'받기':'진행 중'}</button></div>`;});
  const y=ssnYear();h+=`<div class="stp">${y}년 계절 도장 ${SSN_DEF.map(s=>{const v=o.st[y+'-'+s.k]||0;return `<span class="${v===2?'g':v?'on':''}" title="${s.n}">${s.i}</span>`;}).join('')}<small>${y}년 3월 ~ ${y+1}년 2월</small></div>`;
  return h+`</div>`;}
document.head.insertAdjacentHTML('beforeend',`<style>
.ssn126{background:linear-gradient(90deg,#eef7ea,#fdf0e4);border-radius:16px;padding:8px 10px;margin-bottom:8px}
.ssn126 .fh{display:flex;gap:10px;align-items:center}.ssn126 .fi{font-size:34px;line-height:1}
.ssn126 b{font:18px 'Jua',sans-serif;color:#2f6b3a}.ssn126 small{display:block;font-size:13px;color:#555;line-height:1.35}
.ssn126 .sc126{display:flex;gap:6px;overflow-x:auto;padding:6px 0 4px;scrollbar-width:none}
.ssn126 .ch{position:relative;flex:0 0 auto;width:66px;text-align:center;font-size:12px;color:#556;opacity:.75}
.ssn126 .ch.on{opacity:1;color:#2f6b3a}
.ssn126 .ch .im{width:58px;height:58px;margin:0 auto 2px;border-radius:12px;background:rgba(255,255,255,.75);overflow:hidden;display:flex;align-items:center;justify-content:center}
.ssn126 .ch .im img{width:100%;height:100%;object-fit:contain}.ssn126 .ch .im.dk img{filter:brightness(0) opacity(.3)}
.ssn126 .ch.on .im{box-shadow:inset 0 0 0 2px #5aa845}
.ssn126 .ch i{position:absolute;right:2px;top:-2px;font-style:normal;background:#5aa845;color:#fff;border-radius:50%;width:20px;height:20px;line-height:20px;font-size:13px}
.ssn126 .ch span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ssn126 .qi{background:rgba(255,255,255,.7)}
.ssn126 .stp{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font:15px 'Jua',sans-serif;color:#2f6b3a;margin-top:4px}
.ssn126 .stp span{font-size:24px;filter:grayscale(1) opacity(.35)}.ssn126 .stp span.on{filter:none}
.ssn126 .stp span.g{filter:drop-shadow(0 0 4px #f2c230)}.ssn126 .stp small{flex-basis:100%;font:12px 'Gowun Dodum',system-ui,sans-serif;color:#777}
.dc .ph .sb126{position:absolute;right:4px;bottom:4px;font-size:15px;line-height:1;background:rgba(255,255,255,.92);border-radius:10px;padding:3px 5px;box-shadow:0 1px 3px rgba(0,0,0,.2)}
#dex .sl126{font-size:13px;color:#2f6b3a;margin:2px 0 4px}
#dd .ssnF126{margin-top:8px;padding:6px 10px;border-radius:12px;background:#eef7ea;color:#2f6b3a;font-size:14px;line-height:1.4}
</style>`);
{const _rq126=renderQuest;renderQuest=function(){_rq126();try{const f=document.querySelector('#qBody .fest119');if(f)f.insertAdjacentHTML('afterend',ssnHTML());else $('#qBody').insertAdjacentHTML('afterbegin',ssnHTML());}catch(e){SSN.err=String(e);console.warn('ssn',e);}};}
$('#qBody').addEventListener('click',e=>{const b=e.target.closest('button[data-ssn]');if(!b||b.disabled)return;const i=+b.dataset.ssn,o=ssnSave(),g=SSN_RW[i],need=ssnGoals()[i];if(!g||o.c[i]||ssnN()<need)return;
  o.c[i]=1;for(const k in g.it)save.items[k]=(save.items[k]||0)+g.it[k];$('#bBag').classList.add('dot');addCur(g.c,g.s);
  const d=ssnCur();let extra='';if(i>=1){const sk=ssnYear()+'-'+d.k,v=i===2?2:1;if((o.st[sk]||0)<v){o.st[sk]=v;extra=i===2?` · ${d.i} 황금 도장!`:` · ${d.i} ${d.n} 도장!`;}}
  sfx('rare');try{vib(HAP.rare);}catch(_){}toast(`${d.i} ${d.n} 친구 보상: ${ssnRw(g)}${extra}`,3.2);persist();renderQuest();updQDot();});
{const _ud126=updQDot;updQDot=function(){_ud126();try{if(ssnCanClaim())$('#bQuest').classList.add('dot');}catch(e){}};}
{const _em126=ecoMul;ecoMul=function(sp){let m=_em126(sp);try{if(ssnHit(sp))m*=1.4;}catch(e){}return m;};}
{const _oc126=openCatch;openCatch=function(o){const sp=o&&o.sp;_oc126(o);try{if(ssnHit(sp)){const s=ssnSave();if(!s.got[sp.id]){const G=ssnGoals(),before=ssnN();s.got[sp.id]=1;const n=before+1,d=ssnCur();
  const r=$('#cLuck .rwd:last-child');if(r)r.insertAdjacentHTML('beforeend',`<span>${d.i} ${d.n} 친구 ${n}/${ssnList().length}</span>`);
  if(G.some(g=>before<g&&n>=g))setTimeout(()=>toast(`${d.i} ${d.n} 친구 미션 완료! 미션 창에서 보상 받기`,3),1400);
  persist();updQDot();}}}catch(e){SSN.err=String(e);console.warn('ssn',e);}};}
/* ---- 도감: 지금 제철인 친구 표시 · 자세히 보기에 제철 이야기 ---- */
{const _rd126=renderDex;renderDex=function(){_rd126();try{const d=ssnCur();let n=0;
  document.querySelectorAll('#dGrid .dc[data-s]').forEach(b=>{const sp=SPI[b.dataset.s];if(sp&&ssnHit(sp)){const ph=b.querySelector('.ph');if(ph&&!ph.querySelector('.sb126')){ph.insertAdjacentHTML('beforeend',`<span class="sb126" title="지금 제철 친구">${d.i}</span>`);n++;}}});
  document.querySelectorAll('#dex .sl126').forEach(e=>e.remove());
  if(n){const a=document.querySelector('#dex .fl120')||$('#dStat');if(a)a.insertAdjacentHTML('afterend',`<div class="sl126">${d.i} 표시 = 지금 진짜 계절(${d.n}) 제철 친구 · 조금 더 자주 나와요</div>`);}
  SSN.dexMarks=n;}catch(e){SSN.err=String(e);console.warn('dex ssn',e);}};}
$('#dGrid').addEventListener('click',e=>{const b=e.target.closest('.dc');if(!b)return;try{const sp=SPI[b.dataset.s],i=SSN_OF[sp&&sp.id];document.querySelectorAll('#dd .ssnF126').forEach(x=>x.remove());if(i==null)return;
  const d=SSN_DEF[i],met=!!save.dex[sp.id],now126=i===ssnIdx();
  $('#ddFact').insertAdjacentHTML('afterend',`<div class="ssnF126">${d.i} <b>${d.n}(${d.mo}) 제철 친구</b>${now126?' · 지금이 제철이에요!':''}${met?'<br>'+d.ids[sp.id]:''}</div>`);}catch(e){SSN.err=String(e);}});
/* ---- 한국 시골 계절 날씨: 봄 꽃잎 · 가을 낙엽 · 겨울 눈 ---- */
const SFX126={pts:null,kind:null,n:0,vis:false,ph:null,sp:null};
const SFX126_CFG={petal:{n:90,size:0.3,fall:0.38,sway:0.9,cols:[0xffd3e2,0xffc0d6,0xfff0f5,0xf7b6cc]},
  leaf:{n:56,size:0.32,fall:0.55,sway:1.1,cols:[0xe8742a,0xd64a1f,0xf2b134,0xc9601e]},
  snow:{n:160,size:0.2,fall:0.7,sway:0.35,cols:[0xffffff,0xf2f8ff,0xe8f2ff]}};
function sfx126Tex(k){return canvasTex(64,64,(g,w,h)=>{g.fillStyle='#fff';
  if(k==='snow'){const G=g.createRadialGradient(32,32,0,32,32,30);G.addColorStop(0,'rgba(255,255,255,1)');G.addColorStop(0.45,'rgba(255,255,255,.9)');G.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=G;g.beginPath();g.arc(32,32,30,0,7);g.fill();}
  else if(k==='petal'){g.translate(32,32);g.rotate(0.5);g.beginPath();g.moveTo(0,-26);g.bezierCurveTo(20,-18,18,14,0,26);g.bezierCurveTo(-18,14,-20,-18,0,-26);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(-6,-27);g.lineTo(0,-18);g.lineTo(6,-27);g.closePath();g.fill();}
  else{g.translate(32,32);g.rotate(-0.6);g.beginPath();g.moveTo(0,-28);g.quadraticCurveTo(22,-10,0,24);g.quadraticCurveTo(-22,-10,0,-28);g.fill();g.globalCompositeOperation='destination-out';g.lineWidth=2.5;g.beginPath();g.moveTo(0,-24);g.lineTo(0,22);g.stroke();g.globalCompositeOperation='source-over';g.fillRect(-1.2,22,2.4,8);}});}
function sfx126Build(k){if(SFX126.pts){scene.remove(SFX126.pts);SFX126.pts.geometry.dispose();SFX126.pts.material.map&&SFX126.pts.material.map.dispose();SFX126.pts.material.dispose();SFX126.pts=null;}
  SFX126.kind=k;SFX126.n=0;if(!k)return;const c=SFX126_CFG[k],n=c.n,p=new Float32Array(n*3),col=new Float32Array(n*3),cc=new T.Color();
  SFX126.ph=new Float32Array(n);SFX126.sp=new Float32Array(n);
  for(let i=0;i<n;i++){const x=player.x+R(-12,12),z=player.z+R(-12,12);p[i*3]=x;p[i*3+1]=heightAt(x,z)+R(0.3,7);p[i*3+2]=z;cc.setHex(c.cols[i%c.cols.length]);col[i*3]=cc.r;col[i*3+1]=cc.g;col[i*3+2]=cc.b;SFX126.ph[i]=R(0,6.28);SFX126.sp[i]=R(0.75,1.3);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('color',new T.BufferAttribute(col,3));
  const mat=new T.PointsMaterial({map:sfx126Tex(k),size:c.size,sizeAttenuation:true,vertexColors:true,transparent:true,alphaTest:0.05,depthWrite:false,fog:true,opacity:k==='snow'?0.95:1});
  const pts=new T.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);SFX126.pts=pts;}
function sfx126On(){return UXS.ssnFx!==false&&!!ssnCur().fx&&typeof REG!=='undefined'&&REG&&REG.id==='korea'&&!(typeof HOME!=='undefined'&&HOME.on)&&!(typeof SW!=='undefined'&&SW.under)&&!(typeof WX!=='undefined'&&(WX.id==='rain'||WX.id==='storm'));}
function sfx126Update(dt){const want=sfx126On()?ssnCur().fx:null;
  if(!want){if(SFX126.pts)SFX126.pts.visible=false;SFX126.vis=false;SFX126.n=0;return;}
  if(SFX126.kind!==want||!SFX126.pts||SFX126.pts.parent!==scene)sfx126Build(want);
  const P=SFX126.pts,c=SFX126_CFG[want],a=P.geometry.attributes.position.array,n=c.n,t=now;dt=Math.min(dt,0.1);
  const gust=0.35+0.3*Math.sin(t*0.35),dk=1-(typeof nf==='number'?nf:0)*0.6;P.material.color.setRGB(dk,dk,dk*(1+(typeof nf==='number'?nf:0)*0.15));
  for(let i=0;i<n;i++){const j=i*3,ph=SFX126.ph[i],s=SFX126.sp[i];
    a[j]+=(gust+Math.sin(t*1.3+ph)*c.sway)*s*dt;a[j+2]+=(gust*0.4+Math.cos(t*1.1+ph*1.7)*c.sway*0.7)*s*dt;a[j+1]-=c.fall*s*dt*(1+0.3*Math.sin(t*2+ph));
    const dx=a[j]-player.x,dz=a[j+2]-player.z;
    if(dx*dx+dz*dz>14*14||a[j+1]<heightAt(a[j],a[j+2])+0.05){const x=player.x+R(-12,12),z=player.z+R(-12,12);a[j]=x;a[j+2]=z;a[j+1]=Math.max(heightAt(x,z),(typeof camera!=='undefined'?camera.position.y:0)-2)+R(3,7);}}
  P.geometry.attributes.position.needsUpdate=true;P.visible=true;SFX126.vis=true;SFX126.n=n;}
{const _au126=artUpdate;artUpdate=function(dt){_au126(dt);try{sfx126Update(dt);}catch(e){if(!SSN.fxErr){SSN.fxErr=String(e);console.warn('season fx',e);}}};}
/* 설정 → 게임: 계절 날씨 켜고 끄기 */
{const g=$('#tMg')&&$('#tMg').closest('.sg');if(g&&!$('#tSsn'))g.insertAdjacentHTML('beforeend',`<div class="srow"><span>진짜 계절 날씨 보기 (봄 꽃잎·가을 낙엽·겨울 눈, 한국 시골)</span><button class="tg" id="tSsn" aria-label="계절 날씨"></button></div>`);}
$('#tSsn')&&$('#tSsn').addEventListener('click',()=>{UXS.ssnFx=UXS.ssnFx===false;uxSave();uxSetUI();});
{const _ux126=uxSetUI;uxSetUI=function(){_ux126();const e=$('#tSsn');if(e)e.setAttribute('aria-pressed',UXS.ssnFx!==false?'true':'false');};}
try{uxSetUI();}catch(e){}
/* 새 계절 첫 안내 (한 번) */
function ssnIntro(){try{const st=document.querySelector('#start');if((st&&st.classList.contains('on'))||paused()||cine){setTimeout(ssnIntro,3000);return;}
  const o=ssnSave(),k=ssnKey();if(SSN.shown||o.seen===k)return;SSN.shown=true;o.seen=k;persist();const d=ssnCur();
  toast(`${d.i} 진짜 계절은 ${d.n}! 한국 시골 ${d.n} 친구 ${ssnList().length}종이 더 자주 나와요 · 미션 창에서 계절 도장 모으기`,4.2);}catch(e){}}
setTimeout(ssnIntro,15000);
if(window.__dbg)Object.assign(window.__dbg,{SSN,SSN_DEF,SSN_OF,SFX126,ssnIdx,ssnKey,ssnSave,ssnHit,ssnN,ssnGoals,ssnHTML,ssnFill,ssnSet:m=>{SSN.ovM=m;},ssnCatch:o=>openCatch(o),sfx126:()=>({kind:SFX126.kind,vis:SFX126.vis,n:SFX126.n})});
