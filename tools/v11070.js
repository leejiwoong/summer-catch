/* ================= v1.107 단짝과 달 구경 (🌙 달 모양 관찰 이어서, C4) =================
   - 같이 다니는 친구(v1.98)가 밤이 오면 오늘 달을 알려 줘요: "오늘은 🌓 상현달이야! 오른쪽 반쪽이 밝아. 왼쪽 위쪽 하늘을 올려다봐!"
     달이 화면에 있으면 "저기 하늘에 떠 있어!", 새달 밤이면 "달이 숨는 밤이야, 대신 별이 더 잘 보여", 구름이 끼면 "구름이 달을 가렸어".
     달 모양마다 한 줄 설명(초승달은 오른쪽이 가늘게, 하현달은 왼쪽 반쪽 …). 한 밤에 한 번만 말해요.
   - 친구와 같이 달을 관찰하면 친구가 기뻐해요(한 밤에 한 번, 호감도 +1은 같이 잡기·사진과 같은 하루 10번 안에서).
     친구 카드 '🎒 같이 탐험' 줄에 달 구경 n번, 업적 '달 구경 단짝'(같이 3번, 🪙60 ✨1).
   - 오늘의 친구 부탁에 🌙 "오늘 밤 나랑 같이 달 보자!"가 더해져요(달을 한 번이라도 관찰한 아이에게만).
     💭 줄·길잡이의 '🌙 달 보러 가기'는 사육장을 닫고, 달이 보이는 밤으로 바꾼 뒤(오늘 밤 이미 봤거나 새달이면 다음 밤으로) 달 쪽을 봐요.
   - 도감 '⭐ 별자리' 수첩의 🌙 상자에 '🌕 보름달까지 n밤'과 친구와 달 구경 횟수.
   - 저장: 형식 v13 그대로. 같이 관찰할 때만 save.trk.cmp198.M(횟수)을 더 써요. 부탁은 기존 save.trk.fw 그대로(k:'moon').
*/
const CM1107={err:null,night:-1,nightAt:0,said:-1,rec:-1,force:false,last:null,n:{say:0,rec:0,aff:0,go:0,fw:0}};
function cmErr1107(e){if(!CM1107.err){CM1107.err=String(e&&e.stack||e);console.warn('cm1107',e);}}
function cmM1107(){try{const s=cmpRec198();return (s&&+s.M)||0;}catch(e){return 0;}}
function cmJ1107(s,a,b){const c=String(s||'').charCodeAt(String(s||'').length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?a:b;}
const MFACT1107=['','손톱처럼 가늘고 오른쪽이 밝아.','오른쪽 반쪽이 밝아.','거의 동그래! 곧 보름달이야.','동그랗게 다 밝아! 소원 빌어 볼까?',
  '왼쪽부터 조금씩 줄고 있어.','왼쪽 반쪽이 밝아. 새벽까지 떠 있어.','왼쪽 가장자리만 가늘게 남았어.'];
const _cv1107=new T.Vector3();
/* 달이 어느 쪽에 있나(바라보는 방향 기준) */
function moonDir1107(){camera.getWorldDirection(_cv1107);const fx=_cv1107.x,fz=_cv1107.z,mx=MOON_DIR.x,mz=MOON_DIR.z,fl=Math.hypot(fx,fz)||1,ml=Math.hypot(mx,mz)||1;
  const dot=(fx*mx+fz*mz)/(fl*ml),cy=(fz*mx-fx*mz)/(fl*ml);if(dot<-0.5)return '뒤쪽';if(dot>0.85)return '앞쪽';return cy<0?'오른쪽':'왼쪽';}
function cmMoonLine1107(){const p=cmpPet198();if(!p)return null;const nm=p.nm,k=moonShowK1106(),M=MOON1106[k];let ov=0;try{ov=skyU.overc.value;}catch(e){}
  if(k===0)return `${nm}: 오늘은 달이 숨는 밤(🌑 새달)이야. 대신 별이 더 잘 보여 ✨`;
  if(ov>0.45)return `${nm}: 구름이 달을 가렸어 ☁️ 오늘은 ${M.e} ${M.n}인데…`;
  const sc=moonScr1106();const where=sc&&sc.on?'저기 하늘에 떠 있어!':`${moonDir1107()} 위쪽 하늘을 올려다봐!`;
  return `${nm}: 오늘은 ${M.e} ${M.n}이야! ${MFACT1107[k]} ${where}`;}
function cmSkyOk1107(){if(!isNight||nf<0.7)return false;const b=document.body.classList;
  if(b.contains('inHome')||b.contains('digOn')||b.contains('uwOn')||b.contains('seaOn'))return false;try{if(SW.under||SEA.on||UND.view)return false;}catch(e){}return true;}
/* 밤이 오면 한 번: 오늘 달 알려 주기(밤 인사 말풍선이 끝난 뒤) */
function cmTick1107(){const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;if(!isNight){CM1107.nightAt=0;return;}const now=performance.now(),id=MN1106.nightId;
  if(CM1107.night!==id||!CM1107.nightAt){CM1107.night=id;CM1107.nightAt=now;}
  if(CM1107.said===id||paused()||CMP198.say||CMP198.pend)return;if(!CM1107.force&&now-CM1107.nightAt<4500)return;if(!cmSkyOk1107())return;
  CM1107.said=id;CM1107.force=false;if(MN1106.rec===id)return;const t=cmMoonLine1107();
  if(t&&cmpSay198(t,5)){CM1107.n.say++;CM1107.last=t;CMP198.cd=Math.max(CMP198.cd,now+8000);}}
setInterval(()=>{try{cmTick1107();}catch(e){cmErr1107(e);}},500);
/* 같이 관찰: 친구가 기뻐해요 + 🌙 부탁 */
{const _r1107=moonRecord1106;moonRecord1106=function(k){let w0=null;try{w0=fwToday194();}catch(e){}const o=_r1107.apply(this,arguments);
  /* 첫 관찰 순간에 생긴 🌙 부탁은 세지 않아요(아이가 보기 전에 '다 했어요'가 되지 않게) */
  try{if(w0&&w0.k==='moon'&&fwProg194('moon',1))CM1107.n.fw++;}catch(e){cmErr1107(e);}
  try{const p=cmpPet198();if(p&&CMP198.shown&&CM1107.rec!==MN1106.nightId){CM1107.rec=MN1106.nightId;const s=cmpRec198();s.M=(+s.M||0)+1;const gave=cmpAff199(p);persist();
    CM1107.n.rec++;if(gave)CM1107.n.aff++;const M=MOON1106[k]||MOON1106[0];
    let t=cmpPick198([`${p.nm}: 우와, ${M.e} ${M.n}! 같이 보니까 더 예쁘다 💚`,`${p.nm}: ${M.e} ${M.n} 봤다! 오늘 밤 최고야 🌙`]);if(gave)t+=' (호감도 +1)';
    CM1107.last=t;cmpLater198(t,4);try{achSoon();}catch(e){}}}catch(e){cmErr1107(e);}return o;};}
/* 🌙 친구 부탁 */
FWK194.moon={i:'🌙',g:1,w:'오늘 밤 나랑 같이 달 보자!',h:'밤하늘 달 관찰하기'};FW194.n.moon=0;FWG196.moon='🌙 달 보러 가기';CWT199.moon='밤하늘 달 같이 보기';
{const _k1107=fwKinds196;fwKinds196=function(){const A=_k1107.apply(this,arguments);try{if(moonN1106()>0&&!A.includes('moon'))A.push('moon');}catch(e){cmErr1107(e);}return A;};}
/* 달 보러 가기: 달이 보이는 밤(오늘 밤 이미 봤거나 새달이면 다음 밤)으로 바꾸고 달 쪽 보기 */
async function moonGo1107(){CM1107.n.go++;const W=ms=>new Promise(r=>setTimeout(r,ms));
  try{for(let i=0;i<3;i++){if(isNight&&MN1106.rec!==MN1106.nightId&&moonShowK1106()!==0)break;if(isNight){toggleNight();await W(500);}toggleNight();await W(500);}
    moonAimAt1106();let ov=0;try{ov=skyU.overc.value;}catch(e){}const M=MOON1106[moonShowK1106()];
    toast(ov>0.45?'☁️ 구름이 달을 가렸어요. 날씨가 맑아지면 달이 보여요':`${M.e} ${M.n}! 가운데 동그라미로 달을 가만히 바라봐요`,2.8);}catch(e){cmErr1107(e);}}
{const _g1107=fwGo196;fwGo196=function(k){if(k==='moon'){FW196.go++;FW196.last=k;try{if($('#pets').classList.contains('on'))closePets();}catch(e){}setTimeout(()=>{moonGo1107();},250);return;}
  return _g1107.apply(this,arguments);};}
{const _gl1107=goals1300;goals1300=function(){const G=_gl1107.apply(this,arguments);try{const w=fwToday194(),g=G.find(x=>x.k==='fw194');if(g&&w&&w.k==='moon'&&!w.got&&w.n<w.g)g.btn='달 보기';}catch(e){cmErr1107(e);}return G;};}
/* 수첩 🌙 상자: 보름달까지 n밤 · 친구와 달 구경 */
{const _b1107=moonBox1106;moonBox1106=function(){let h=_b1107.apply(this,arguments);try{const kn=moonNextK1106(),d=(4-kn+8)%8;
  const f=d===0?(isNight?'🌕 오늘이 보름달!':'🌕 오늘 밤이 보름달!'):`🌕 보름달까지 ${d}밤`;const p=cmpPet198(),M=cmM1107();
  const c=p?` · 🎒 ${cmpEsc198(p.nm)}${cmJ1107(p.nm,'과','와')} 달 구경 ${M}번`:M?` · 🎒 친구와 달 구경 ${M}번`:'';
  h=h.replace('<small>',`<small><b class="mnF1107">${f}${c}</b> · `);}catch(e){cmErr1107(e);}return h;};}
/* 친구 카드 줄: 달 구경 횟수 */
{const _rw1107=cmpRow198;cmpRow198=function(p){const h=_rw1107.apply(this,arguments);try{const M=cmM1107();if(cmpPet198()===p&&M>0)return h.replace('</small>',` · 달 구경 <b>${M}</b>번</small>`);}catch(e){cmErr1107(e);}return h;};}
A13('cmpmoon3',2,'달 구경 단짝','같이 다니는 친구와 밤하늘 달 3번 관찰하기',()=>cmM1107(),3,{c:60,s:1});
document.head.insertAdjacentHTML('beforeend',`<style id="cm1107s">body .mnBox1106 .mnF1107{font-weight:normal;color:#ffe9a0}</style>`);

if(window.__dbg){try{Object.defineProperties(window.__dbg,{CM1107:{get:()=>CM1107,configurable:true},cmTick1107:{value:cmTick1107,configurable:true},cmMoonLine1107:{value:cmMoonLine1107,configurable:true},
  moonDir1107:{value:moonDir1107,configurable:true},moonGo1107:{value:()=>moonGo1107(),configurable:true},cmM1107:{value:cmM1107,configurable:true},
  fwKinds1107:{value:()=>fwKinds196(),configurable:true},fwToday1107:{value:()=>fwToday194(),configurable:true},fwGo1107:{value:k=>fwGo196(k),configurable:true},
  goals1107:{value:()=>goals1300(),configurable:true},moonBox1107:{value:()=>moonBox1106(),configurable:true},cmpRow1107:{value:p=>cmpRow198(p),configurable:true}});}catch(e){}}
