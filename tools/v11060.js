/* ================= v1.106 달 모양 관찰 (🌙 밤하늘 이어서, C4) =================
   - 밤하늘의 달은 언제나 같은 흐린 동그라미였고, 지역 밤하늘 그림이 깔리면 거의 안 보였어요(밝기 15%).
   - 이제 달이 모양대로 또렷하게 떠요: 🌑 새달 → 🌒 초승달 → 🌓 상현달 → 🌔 볼록한 달 → 🌕 보름달 → 🌖 → 🌗 하현달 → 🌘 그믐달.
     밤이 올 때마다 한 칸씩 바뀌어요(진짜 달은 약 30일에 한 바퀴). 처음 켠 날은 진짜 오늘 달 모양에서 시작해요.
     '보름달 밤' 날씨면 보름달, 흐리거나 비 오면 안 보여요. 새달 밤에는 달이 안 보여요.
   - 달이 화면에 있으면 달 아래 이름표(🌓 상현달)가 붙고, 가운데 동그라미로 1.2초(쌍안경이면 0.6초) 바라보면 '관찰 기록'.
     학교에서 배우는 다섯 모양(초승달·상현달·보름달·하현달·그믐달)을 처음 볼 때마다 🪙20, 다 모으면 업적 '달 모양 박사'(🪙100 ✨2).
   - 도감 '⭐ 별자리' 수첩 위에 '🌙 달 모양 관찰' 상자(8칸 한 바퀴, 본 모양 ✅, 지금 달), 길잡이 '🌙 달 모양 관찰 n/5' → 밤으로 바꾸고 달 쪽을 봐요.
   - 저장: 형식 v13 그대로. save.trk.moon1106 {k,s,N,d}는 관찰할 때만 써요(밤이 바뀌는 건 기억만, 수첩·길잡이는 읽기만).
*/
const MN1106={k:null,wasN:false,nightId:0,rec:-1,hold:0,t:0,force:null,err:null,shown:0,recN:0,hintN:0,patched:0,lastAim:9,iv:null};
const MOON1106=[{e:'🌑',n:'새달',s:'새달'},{e:'🌒',n:'초승달',s:'초승달'},{e:'🌓',n:'상현달',s:'상현달'},{e:'🌔',n:'볼록한 달',s:'볼록'},
  {e:'🌕',n:'보름달',s:'보름달'},{e:'🌖',n:'볼록한 달',s:'볼록'},{e:'🌗',n:'하현달',s:'하현달'},{e:'🌘',n:'그믐달',s:'그믐달'}];
const MOON_KEYS1106=[1,2,4,6,7],MOON_RW1106=20,MOON_R1106=0.055;
const _mv1106=new T.Vector3(),_mp1106=new T.Vector3(),_mc1106=new T.Vector3();
function mnErr1106(e){if(!MN1106.err){MN1106.err=String(e&&e.stack||e);console.warn('moon1106',e);}}
/* 진짜 달 나이(2000-01-06 18:14 UTC 삭 기준, 29.53일) → 8칸 */
function moonReal1106(t){const P=29.530588853,a=(((t/86400000)-10962.7597)%P+P)%P;return Math.round(a/P*8)%8;}
function moonRec1106(){try{const s=save.trk&&save.trk.moon1106;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function moonBase1106(){const r=moonRec1106();return r&&r.k!=null&&isFinite(+r.k)?((+r.k+1)%8+8)%8:moonReal1106(Date.now());}
/* 지금(또는 다음 밤) 달 칸: 기억한 칸, 없으면 시작 칸. 읽기만 */
function moonK1106(){if(MN1106.force!=null)return MN1106.force;return MN1106.k==null?moonBase1106():MN1106.k;}
/* 하늘에 보이는 모양: 보름달 날씨면 보름달 */
function moonShowK1106(){try{if(typeof WX!=='undefined'&&WX.id==='moon'&&isNight&&MN1106.force==null)return 4;}catch(e){}return moonK1106();}
function moonNextK1106(){return isNight?moonShowK1106():MN1106.k==null?moonBase1106():(MN1106.k+1)%8;}
function moonSeen1106(){const r=moonRec1106();if(!r||!r.s)return 0;return MOON_KEYS1106.filter(k=>r.s[k]).length;}
function moonN1106(){const r=moonRec1106();return (r&&+r.N)||0;}
/* 달이 보이는 하늘인가 */
function moonSkyOk1106(){if(!isNight||nf<0.7)return false;if(paused())return false;const b=document.body.classList;
  if(b.contains('inHome')||b.contains('digOn')||b.contains('uwOn')||b.contains('seaOn'))return false;
  try{if(SW.under||SEA.on||UND.view)return false;}catch(e){}try{if(skyU.overc.value>0.45)return false;}catch(e){}return moonShowK1106()!==0;}
/* 하늘 셰이더: 흐린 동그라미 → 모양 있는 달(그림 하늘 위에서도 또렷) */
const MOON_GLSL1106=`float m=max(dot(d,moonDir),0.0);
  {vec3 mR=normalize(cross(moonDir,vec3(0.0,1.0,0.0)));vec3 mU=cross(mR,moonDir);vec2 q=vec2(dot(d,mR),dot(d,mU))/moonR;float r=length(q);
   float a=moonPh*6.2831853;float br=0.5-0.5*cos(a);float vis=night*moonOn*(1.0-overc);
   c+=vec3(0.88,0.92,1.0)*pow(m,70.0)*0.22*(0.2+0.8*br)*vis*(1.0-panOn*0.55);
   if(m>0.9&&r<1.0){float dk=1.0-smoothstep(0.88,1.0,r);vec3 N=vec3(q,sqrt(max(0.0,1.0-r*r)));vec3 L=vec3(sin(a),0.0,-cos(a));
    float lit=smoothstep(-0.05,0.09,dot(N,L));
    float mt=0.9+0.07*sin(q.x*8.0+1.3)*sin(q.y*6.5+0.4)+0.05*sin(q.x*21.0-q.y*15.0+2.0)-0.12*(1.0-smoothstep(0.0,0.35,length(q-vec2(-0.25,0.3))))-0.08*(1.0-smoothstep(0.0,0.25,length(q-vec2(0.3,-0.2))));
    vec3 mc=vec3(1.0,0.96,0.84)*mt*(0.78+0.22*N.z)*1.2;vec3 dc=c*0.45+vec3(0.025,0.03,0.05);
    c=mix(c,mix(dc,mc,lit),dk*vis);}}`;
function moonPatch1106(){try{const m=sky.material;if(m.userData.moon1106)return 1;let fs=m.fragmentShader;
  const re=/float m=max\(dot\(d,moonDir\),0\.0\);c\+=[^;]*;/;if(!re.test(fs))return 0;
  fs='uniform float moonPh,moonOn,moonR;\n'+fs.replace(re,()=>MOON_GLSL1106);
  skyU.moonPh={value:0.5};skyU.moonOn={value:0};skyU.moonR={value:MOON_R1106};
  m.uniforms.moonPh=skyU.moonPh;m.uniforms.moonOn=skyU.moonOn;m.uniforms.moonR=skyU.moonR;
  m.fragmentShader=fs;m.userData.moon1106=1;m.needsUpdate=true;return 1;}catch(e){mnErr1106(e);return 0;}}
MN1106.patched=moonPatch1106();
/* 달 방향 → 화면 좌표 */
function moonScr1106(){camera.getWorldPosition(_mc1106);camera.getWorldDirection(_mv1106);const dt=_mv1106.dot(MOON_DIR);if(dt<0.2)return null;
  _mp1106.copy(MOON_DIR).multiplyScalar(60).add(_mc1106).project(camera);const x=(_mp1106.x+1)/2*innerWidth,y=(1-_mp1106.y)/2*innerHeight;
  const rpx=Math.tan(MOON_R1106)/Math.tan(camera.fov*Math.PI/360)*innerHeight/2;
  return{x,y,rpx,ang:Math.acos(Math.min(1,dt)),on:x>-10&&x<innerWidth+10&&y>-10&&y<innerHeight+10};}
function moonAimAt1106(){const m=MOON_DIR;player.yaw=Math.atan2(-m.x,-m.z);player.pitch=Math.asin(m.y);}
function moonLbl1106(){let el=document.getElementById('mn1106');if(!el){el=document.createElement('div');el.id='mn1106';el.innerHTML='<b></b><small></small><i><u></u></i>';document.body.appendChild(el);}return el;}
/* 관찰 기록(행동 때만 저장) */
function moonRecord1106(k){const r=moonRec1106(),o=r?r:{k,s:{},N:0};if(!o.s||typeof o.s!=='object')o.s={};
  const before=moonSeen1106(),key=MOON_KEYS1106.includes(k),fresh=key&&!o.s[k];o.k=MN1106.k==null?moonBase1106():MN1106.k;o.N=(+o.N||0)+1;o.d=dstr();if(fresh)o.s[k]=1;
  save.trk=save.trk||{};save.trk.moon1106=o;MN1106.rec=MN1106.nightId;MN1106.recN++;
  if(fresh)addCur(MOON_RW1106,0);else persist();const n=moonSeen1106(),M=MOON1106[k];
  if(fresh&&n>=MOON_KEYS1106.length&&before<MOON_KEYS1106.length){toast(`🎉 달 모양 다섯 가지를 모두 관찰했어요! ${M.e} ${M.n}까지 🪙${MOON_RW1106}`,3.4);try{sfx('rare');}catch(e){}}
  else if(fresh)toast(`${M.e} ${M.n}을 관찰했어요! 🪙${MOON_RW1106} (달 모양 ${n}/${MOON_KEYS1106.length})`,2.8);
  else if(key)toast(`${M.e} ${M.n} 관찰 기록! (달 모양 ${n}/${MOON_KEYS1106.length})`,2.2);
  else toast(`${M.e} 볼록한 달이에요. 곧 ${k===3?'보름달':'하현달'}이 돼요!`,2.4);
  try{sfx(fresh?'rare':'tap');}catch(e){}try{tip('moon1106','🌙 달은 스스로 빛나지 않고 햇빛을 받아 빛나요. 햇빛 받는 쪽이 얼마나 보이느냐에 따라 모양이 바뀌어요!');}catch(e){}
  try{achSoon();}catch(e){}return{fresh,n,k};}
function moonTick1106(){try{const t=performance.now(),dt=Math.min(0.5,(t-(MN1106.t||t))/1000);MN1106.t=t;
  /* 밤이 시작될 때마다 한 칸(집에서 자고 일어난 밤도 같음) */
  if(isNight&&!MN1106.wasN){MN1106.k=MN1106.k==null?moonBase1106():(MN1106.k+1)%8;MN1106.nightId++;MN1106.hold=0;
    const k=moonShowK1106(),r=moonRec1106();
    if(MOON_KEYS1106.includes(k)&&!(r&&r.s&&r.s[k])&&moonSeen1106()<MOON_KEYS1106.length&&!(typeof TUT!=='undefined'&&TUT.on)){const M=MOON1106[k];
      setTimeout(()=>{try{if(isNight&&skyU.overc.value<=0.45&&!paused())toast(`${M.e} 오늘 밤은 ${M.n}! 아직 못 본 달 모양이에요. 하늘을 올려다봐요`,3);}catch(e){}},3200);}}
  MN1106.wasN=isNight;
  const kd=moonShowK1106();if(skyU.moonPh){skyU.moonPh.value=kd/8;skyU.moonOn.value=kd===0?0:1;}
  const el=moonLbl1106();const ok=moonSkyOk1106();const p=ok&&moonScr1106();
  if(!p||!p.on){el.classList.remove('on');MN1106.hold=0;MN1106.lastAim=p?p.ang:9;return;}
  const M=MOON1106[kd],bino=typeof B134!=='undefined'&&B134.on,thr=bino?Math.max(0.05,camera.fov*Math.PI/180*0.12):0.075,need=bino?0.6:1.2,done=MN1106.rec===MN1106.nightId;
  MN1106.lastAim=p.ang;
  if(MN1106.hk!==kd){MN1106.hk=kd;MN1106.hold=0;}
  if(!done&&!MN1106.noRec&&p.ang<thr){MN1106.hold+=dt;if(MN1106.hold>=need){MN1106.hold=0;moonRecord1106(kd);}}else if(!done)MN1106.hold=Math.max(0,MN1106.hold-dt*2);
  const done2=MN1106.rec===MN1106.nightId;
  el.querySelector('b').textContent=`${M.e} ${M.n}`;el.querySelector('small').textContent=done2?'✅ 관찰 기록':p.ang<thr?'가만히 바라보는 중…':'가운데 동그라미로 바라봐요';
  el.querySelector('u').style.width=(done2?100:Math.round(Math.min(1,MN1106.hold/need)*100))+'%';
  el.style.left=Math.round(Math.max(60,Math.min(innerWidth-60,p.x)))+'px';el.style.top=Math.round(Math.max(4,Math.min(innerHeight-60,p.y+p.rpx+8)))+'px';
  el.classList.toggle('dn',done2);if(!el.classList.contains('on')){el.classList.add('on');MN1106.shown++;}}catch(e){mnErr1106(e);}}
MN1106.wasN=isNight;MN1106.iv=setInterval(moonTick1106,200);
A13('moon5',2,'달 모양 박사','밤하늘 달 모양 5가지(초승달·상현달·보름달·하현달·그믐달) 모두 관찰하기',()=>moonSeen1106(),MOON_KEYS1106.length,{c:100,s:2},'달 관찰가');
/* 별자리 수첩 위에 달 모양 상자 */
function moonBox1106(){const r=moonRec1106(),n=moonSeen1106(),all=n>=MOON_KEYS1106.length,kn=moonNextK1106(),a=typeof ACH_BY!=='undefined'&&ACH_BY.moon5;
  const now=isNight?`지금 하늘의 달: ${MOON1106[kn].e} ${MOON1106[kn].n}${kn===0?'(오늘 밤은 안 보여요)':''}`:`밤이 되면 ${MOON1106[kn].e} ${MOON1106[kn].n}${kn===0?'(안 보이는 밤)':''}이 떠요`;
  const cells=MOON1106.map((M,k)=>{const key=MOON_KEYS1106.includes(k),ok=key&&r&&r.s&&r.s[k];
    return `<span class="mnC1106${ok?' ok':''}${key?'':' mid'}${k===kn?' cur':''}" data-mnk="${k}"><i>${M.e}</i><em>${M.s}</em>${ok?'<b>✅</b>':''}</span>`;}).join('');
  return `<div class="mnBox1106"><div class="mnH1106">🌙 달 모양 관찰 ${n}/${MOON_KEYS1106.length}</div>
    <small>${now} · 밤이 올 때마다 달 모양이 조금씩 바뀌어요(진짜 달은 약 30일에 한 바퀴). 밤하늘의 달을 가운데 동그라미로 가만히 바라보면 기록돼요.</small>
    <div class="mnRow1106">${cells}</div>
    <div class="cnMs"><span class="${all?'ok':''}">${all?'✅':'🎁'} 달 모양 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${all?'':`<button data-mn1106go="1">🌙 달 보러 가기</button>`}</div></div>`;}
{const _rc1106=renderCon1104;renderCon1104=function(){const o=_rc1106.apply(this,arguments);try{const it=document.querySelector('#dGrid .cnIntro');
  if(it&&!document.querySelector('#dGrid .mnBox1106'))it.insertAdjacentHTML('afterend',moonBox1106());
  const st=$('#dStat');if(st&&moonN1106()>0)st.textContent+=` · 달 모양 ${moonSeen1106()}/${MOON_KEYS1106.length}`;}catch(e){mnErr1106(e);}return o;};}
{const _cs1106=cnShow1104;cnShow1104=function(){try{if(moonN1106()>0)return true;}catch(e){}return _cs1106.apply(this,arguments);};}
$('#dGrid').addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button[data-mn1106go]');if(!b)return;e.stopPropagation();
  try{sfx('tap');}catch(_){}try{closeDex();goGo1300('moon1106');}catch(err){mnErr1106(err);}},true);
/* 길잡이: 달 모양 n/5 → 밤으로 바꾸고 달 쪽을 봐요 */
{const _go1106=goGo1300;goGo1300=function(go){if(go==='moon1106'){$('#quest').classList.remove('on');G1300.go++;try{if(!isNight)toggleNight();moonAimAt1106();}catch(e){mnErr1106(e);}return;}
  return _go1106.apply(this,arguments);};}
{const _g1106=goals1300;goals1300=function(){const G=_g1106.apply(this,arguments);try{const n=moonSeen1106();
  if(n<MOON_KEYS1106.length&&dexCount()>=10&&!G.some(g=>g.k==='moon1106')){const r=moonRec1106(),left=MOON_KEYS1106.filter(k=>!(r&&r.s&&r.s[k])).map(k=>MOON1106[k].n);
    G.push({k:'moon1106',t:`🌙 달 모양 관찰 ${n}/${MOON_KEYS1106.length}`,sub:n?`아직 못 본 달: ${left.join('·')}`:'밤하늘의 달을 가만히 바라보면 달 모양이 기록돼요',r:n/MOON_KEYS1106.length,rw:`🪙${MOON_RW1106}씩`,btn:isNight?'달 보기':'밤으로',go:'moon1106'});G1300.last=G;}}
  catch(e){mnErr1106(e);}return G;};}
/* 점검용: 달 가운데 밝기(같은 순간 그려서 읽기) */
function moonPix1106(){try{const p=moonScr1106();if(!p||!p.on)return null;renderer.render(scene,camera);const cv=renderer.domElement,s=cv.width/innerWidth,R=Math.max(2,Math.round(p.rpx*s*0.35));
  const c2=document.createElement('canvas');c2.width=c2.height=R*2+1;const g=c2.getContext('2d');g.drawImage(cv,Math.round(p.x*s)-R,Math.round(p.y*s)-R,R*2+1,R*2+1,0,0,R*2+1,R*2+1);
  const d=g.getImageData(0,0,R*2+1,R*2+1).data;let L=0,LR=0,LL=0,n=0;const w=R*2+1;
  for(let i=0;i<d.length;i+=4){const l=d[i]*0.3+d[i+1]*0.59+d[i+2]*0.11;L+=l;n++;const x=(i/4)%w;if(x>R+1)LR+=l;else if(x<R-1)LL+=l;}
  return{avg:Math.round(L/n),right:Math.round(LR/(n*(R-1)/w)),left:Math.round(LL/(n*(R-1)/w)),x:Math.round(p.x),y:Math.round(p.y),rpx:+p.rpx.toFixed(1)};}catch(e){return{err:String(e)};}}

if(window.__dbg){try{Object.defineProperties(window.__dbg,{MN1106:{get:()=>MN1106,configurable:true},isNight1106:{get:()=>isNight,configurable:true},MOON1106:{value:MOON1106,configurable:true},
  moonK1106:{value:moonShowK1106,configurable:true},moonSeen1106:{value:moonSeen1106,configurable:true},moonReal1106:{value:moonReal1106,configurable:true},
  moonAim1106:{value:moonAimAt1106,configurable:true},moonScr1106:{value:moonScr1106,configurable:true},moonPix1106:{value:moonPix1106,configurable:true},
  moonTick1106:{value:moonTick1106,configurable:true},moonSkyOk1106:{value:moonSkyOk1106,configurable:true},goals1106:{value:()=>goals1300(),configurable:true},
  goGo1106:{value:g=>goGo1300(g),configurable:true},skyU1106:{get:()=>skyU,configurable:true},skyFs1106:{get:()=>sky.material.fragmentShader,configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="mn1106s">
#mn1106{position:fixed;z-index:6;pointer-events:none;transform:translateX(-50%);display:none;text-align:center;background:rgba(16,22,60,.74);color:#fff6c8;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.25);min-width:96px}
#mn1106.on{display:block}#mn1106 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#mn1106 small{display:block;font:11px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.9;margin-top:1px}
#mn1106 i{display:block;height:4px;border-radius:9px;background:rgba(255,255,255,.22);overflow:hidden;margin-top:3px}#mn1106 i u{display:block;height:100%;width:0;background:#ffd54a;border-radius:9px;text-decoration:none}
#mn1106.dn{background:rgba(20,70,40,.74)}#mn1106.dn i u{background:#8fe3a0}
body .mnBox1106{grid-column:1/-1;border-radius:var(--ib-r,18px);padding:10px 12px;margin-bottom:8px;color:#fff;background:linear-gradient(135deg,#0f1840,#28346f);box-shadow:0 2px 0 rgba(0,0,0,.14)}
body .mnBox1106 .mnH1106{font:15px/1.3 'Jua',system-ui,sans-serif;color:#fff6c8}
body .mnBox1106 small{display:block;font:12.5px/1.45 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:3px 0 6px}
body .mnRow1106{display:flex;gap:3px;justify-content:space-between;margin-bottom:6px}
body .mnC1106{position:relative;flex:1 1 0;min-width:0;text-align:center;border-radius:10px;padding:4px 0 3px;background:rgba(255,255,255,.08);opacity:.55}
body .mnC1106 i{display:block;font-style:normal;font-size:20px;line-height:1.1}body .mnC1106 em{display:block;font:10.5px/1.2 'Gowun Dodum',system-ui,sans-serif;font-style:normal;white-space:nowrap;overflow:hidden}
body .mnC1106.mid{opacity:.35}body .mnC1106.mid em{font-size:9.5px}body .mnC1106.ok{opacity:1;background:rgba(255,246,200,.2)}
body .mnC1106 b{position:absolute;top:-4px;right:-2px;font-size:11px}body .mnC1106.cur{outline:2px solid #ffd54a;opacity:1}
body .mnBox1106 .cnMs{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .mnBox1106 .cnMs span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .mnBox1106 .cnMs span.ok{background:#fff6c8;color:#5a4a10}body .mnBox1106 .cnMs span b{display:block;font-size:12px;opacity:.9}
@media (max-height:500px){body .mnBox1106 small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:2px 0 5px}body .mnBox1106{padding:8px 12px}}
body .mnBox1106 .cnMs button{flex:1 1 0;min-width:120px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffd54a;color:#3a2a00;font:15px/1.2 'Jua',system-ui,sans-serif;box-shadow:0 3px 0 #c9a21e}
</style>`);
