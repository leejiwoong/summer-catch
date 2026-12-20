/* ================= v1.130 반딧불이 박자 신호 (v1.129 빛 신호 이어서, C4) =================
   - 빛 신호를 3번 넘게 성공하면, 인사할 때 가끔(절반) '박자 신호'가 나와요. 반딧불이가 짧은 빛(●)과 긴 빛(━)을 섞어 2~3번 깜빡여요.
   - 내 차례엔 같은 박자로 눌러요. 짧게 '톡' 누르면 ●, 꾹 누르고 있으면 ━ (누르는 동안 길어지면 말풍선에 바로 ━로 보여요).
   - 맞으면 v1.129와 똑같이 반딧불이가 코앞으로 와서 머물고 빛 신호 기록(N)도 늘어요. 박자 신호 처음 성공은 🪙30 ✨1 더.
     처음 두 번 박자는 2개, 그 뒤엔 3개까지. 박자를 두 번 연달아 틀리면 다음엔 쉬운 '수 세기' 신호로 돌아가요.
   - 기록 save.trk.ff1129.r(박자 성공 수), .rb(가장 긴 박자) — 칸만 더해요. 업적 '반딧불 박자 박사'(박자 3번, 🪙100 ✨3). 저장 형식 v13 그대로.
   - v1.129 상태 기계를 그대로 써요: 새 상태 'rshow'(반딧불이 박자) · 'rwait'(내 차례) · 'rok'/'rno'(맞음·틀림). ffShow1129는 모르는 상태의 글을
     건드리지 않고 자리만 잡아 줘요(글·박자 그림·넘기기는 frTick11300). 박자를 보는 동안에도 말풍선이 눌림을 받아 뒤 화면이 돌지 않아요.
   - 빛 신호 중(수 세기 포함)에 새로 뜨는 알림은 끝날 때까지 미뤄 두어요(말풍선을 알림 글이 덮던 것).
*/
const FF11300={on:0,seq:[],inp:[],down:0,t0:0,st0:0,starts:[],total:0,lastUp:0,fail:0,tries:0,intro:0,force:null,err:null,last:null,
  n:{start:0,ok:0,no:0,press:0,long:0,back:0,timeout:0}};
const FR_S11300=300,FR_L11300=1000,FR_GAP11300=480,FR_LONG11300=450,FR_JOK11300=1100,FR_JUDGE11300=2000,FR_WAIT11300=8000,FR_GOAL11300=3;
function frErr11300(e){if(!FF11300.err){FF11300.err=String(e&&e.stack||e);console.warn('ff11300',e);}}
function frR11300(){const r=ffRec1129();return (r&&+r.r)||0;}
/* 박자 그림: 짧은 빛은 동그란 점, 긴 빛은 긴 막대(글자 ━는 폰 글꼴에서 얇게 보여서 그림으로) */
function frBar11300(k,cls){return `<i class="${k==='L'?'l':k==='S'?'s':'u'}${cls?' '+cls:''}"></i>`;}
function frLine11300(seq,on){let s='';for(let i=0;i<seq.length;i++)s+=frBar11300(i<on?seq[i]:'u');return s;}
function frWord11300(seq){return seq.map(k=>k==='L'?'길게':'짧게').join('·');}
function frDots11300(dt,html){if(dt._k11300===html&&(html===''||dt.firstElementChild))return;dt._k11300=html;dt.innerHTML=html;}
/* 박자 고르기: 짧은 것과 긴 것이 꼭 섞이게 */
function frPick11300(len){const P2=[['S','L'],['L','S']],P3=[['S','S','L'],['S','L','S'],['L','S','S'],['L','L','S'],['S','L','L'],['L','S','L']];
  const P=len>=3?P3:P2;return P[(Math.random()*P.length)|0].slice();}
function frWant11300(){const F=FF11300;if(F.force==='r')return true;if(F.force==='n')return false;if(ffN1129()<3)return false;if(F.fail>=2)return false;return Math.random()<0.5;}
/* 시작: 반딧불이가 박자로 깜빡여요 */
function frStart11300(c,seq){try{const G=FF1129;c=c||G.cand||(ffPick1129()||{}).c;if(!ffAlive1129(c))return null;const F=FF11300;
  if(!seq){seq=frPick11300(frR11300()<2?2:(Math.random()<0.6?3:2));}
  seq=seq.map(k=>k==='L'?'L':'S');F.seq=seq;F.inp=[];F.down=0;F.lastUp=0;F.tries++;F.n.start++;
  const intro=(frR11300()<1&&F.n.start<=2)?1300:500;F.intro=intro;
  G.st='rshow';G.c=c;G.pos=null;G.obsT=0;G.pat=seq.length;G.taps=0;try{document.getElementById('toast').classList.remove('on');toastT=0;}catch(e){}
  const t=performance.now();F.st0=t;F.t0=t+intro;F.starts=[];let a=0;for(const k of seq){F.starts.push(a);a+=(k==='L'?FR_L11300:FR_S11300)+FR_GAP11300;}F.total=a-FR_GAP11300;
  c.ffHold1129=c.pos.clone();
  F.played=0;F.lastTick=t;F.hidMs=0;F.allAt=0;
  frText11300();try{ffShow1129();}catch(e){}return {seq:seq.join('')};}catch(e){frErr11300(e);return null;}}
/* v1.129 시작을 감싸기: 수를 정해 부르면(점검·예전 방식) 그대로, 아니면 가끔 박자 신호 */
{const _st11300=ffStart1129;ffStart1129=function(c,pat){try{if(!pat&&frWant11300()){const r=frStart11300(c);if(r)return r;}else if(!pat&&FF11300.fail>=2){FF11300.fail=0;FF11300.n.back++;}}catch(e){frErr11300(e);}
  return _st11300.apply(this,arguments);};}
function frOnAt11300(t){const F=FF11300,e=t-F.t0;if(e<0)return -1;for(let i=0;i<F.seq.length;i++){const s=F.starts[i],d=F.seq[i]==='L'?FR_L11300:FR_S11300;if(e>=s&&e<s+d)return i;}return -1;}
function frShown11300(t){const F=FF11300,e=t-F.t0;let n=0;for(let i=0;i<F.seq.length;i++)if(e>=F.starts[i])n=i+1;return n;}
/* 말풍선 글 (rshow · rwait) */
function frText11300(){const el=$('#ff1129');if(!el)return;const G=FF1129,F=FF11300,t=performance.now(),b=el.querySelector('b'),dt=el.querySelector('.dots'),sm=el.querySelector('small');
  let B,D,S;
  if(G.st==='rshow'){if(t<F.t0){B='🎵 이번엔 박자 신호!';D=frLine11300(F.seq,0);S='짧은 빛과 긴 빛을 잘 봐요';}
    else{B='반딧불이가 박자로 깜빡여요';D=frLine11300(F.seq,frShown11300(t));S='짧은 빛과 긴 빛을 잘 봐요';}}
  else if(G.st==='rwait'){B='💡 내 차례! 같은 박자로';const lg=F.down&&t-F.down>=FR_LONG11300;D=F.inp.map(k=>frBar11300(k)).join('')+(F.down?frBar11300(lg?'L':'S','cur'):'');
    S=F.down?(lg?'길게 누르는 중!':'꾹 누르고 있으면 길어져요'):(F.inp.length?`${F.inp.length}번 · 다 누르면 잠깐 기다려요`:'짧은 빛은 톡, 긴 빛은 꾹~');}
  else if(G.st==='rok'||G.st==='rno'){B=G.msg||'';D=G.msgD||'';S=G.msgS||'';}
  else return;
  if(b.textContent!==B)b.textContent=B;frDots11300(dt,D);if(sm.textContent!==S)sm.textContent=S;}
/* 상태 넘기기 · 판정 */
function frTick11300(){try{const G=FF1129,F=FF11300,t=performance.now();
  if(G.st==='rok'||G.st==='rno'){if(t>G.until){const ok=G.st==='rok';ffReset1129(ok?'ok':'no',ok?4000:1800);return;}frText11300();return;}
  if(G.st!=='rshow'&&G.st!=='rwait')return;
  if(!ffPlaceOk1129()){frEndPress11300(true);ffReset1129('place',2000);return;}
  if(!ffAlive1129(G.c)){frEndPress11300(true);ffReset1129('gone',1500);return;}
  const dtt=Math.min(500,t-(F.lastTick||t));F.lastTick=t;
  if(G.st==='rshow'){const el=$('#ff1129');
    /* 말풍선이 자리를 못 잡아 숨어 있는 동안에는 박자도 멈춰 둬요(못 본 박자를 맞히라고 하지 않게). 3초 넘게 숨으면 그만해요 */
    if(!(el&&el.classList.contains('on'))){F.t0+=dtt;F.hidMs+=dtt;F.n.pause=(F.n.pause||0)+1;if(F.hidMs>3000){ffReset1129('blocked',2500);return;}}
    while(F.played<F.seq.length&&t-F.t0>=F.starts[F.played]){const k=F.seq[F.played++];try{if(typeof v145==='function'&&soundOn)v145([2100,2300],k==='L'?0.9:0.14,{v:0.018,type:'sine',t0:0,a:0.01,r:k==='L'?0.12:0.08});}catch(e){}}
    /* v1.131.3: 느린 폰에서 한 화면이 길면 마지막 박자 칸이 그려지기 전에 내 차례로 넘어갈 수 있어요 → 전부 그린 뒤 0.25초는 보여 주고 넘어가요 */
    if(frShown11300(t)>=F.seq.length&&!F.allAt)F.allAt=t;
    if(t-F.t0>F.total+350&&F.allAt&&t-F.allAt>=250){G.st='rwait';F.wt0=t;F.inp=[];F.down=0;F.lastUp=0;}}
  if(G.st==='rwait'&&!F.down){if(F.inp.length&&(t-F.lastUp>FR_JUDGE11300||(F.inp.length>=F.seq.length&&t-F.lastUp>FR_JOK11300))){frJudge11300();return;}
    if(!F.inp.length&&t-F.wt0>FR_WAIT11300){F.n.timeout++;ffReset1129('timeout',2500);return;}}
  if(G.st==='rwait'&&F.down&&t-F.down>6000)frEndPress11300(false);
  frText11300();}catch(e){frErr11300(e);}}
setInterval(frTick11300,60);
function frDown11300(e){const G=FF1129,F=FF11300;if(G.st!=='rwait'||F.down)return false;F.down=performance.now();F.n.press++;
  try{if(e&&e.pointerId!==undefined)$('#ff1129').setPointerCapture(e.pointerId);}catch(_){}
  const fl=$('#ffl1129');if(fl){fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on','hold11300');}try{sfx('tap');}catch(_){}frText11300();return true;}
function frEndPress11300(cancel){const F=FF11300;if(!F.down)return null;const t=performance.now(),dur=t-F.down;F.down=0;const fl=$('#ffl1129');if(fl)fl.classList.remove('hold11300');
  if(cancel||FF1129.st!=='rwait')return null;const k=dur>=FR_LONG11300?'L':'S';if(k==='L')F.n.long++;F.inp.push(k);F.lastUp=t;(F.log||(F.log=[])).push(k+Math.round(dur));if(F.log.length>20)F.log.shift();frText11300();return k;}
/* 점검용: 정해진 길이로 한 번 누르기 */
function frPress11300(ms){if(!frDown11300())return null;FF11300.down=performance.now()-(ms||0);return frEndPress11300(false);}
function frJudge11300(){const G=FF1129,F=FF11300,c=G.c,t=performance.now();if(G.st!=='rwait')return null;const ok=F.inp.join('')===F.seq.join('');
  if(c)c.ffHold1129=null;
  F.lastSeq=F.seq.join('');F.lastInp=F.inp.join('');
  if(ok){G.st='rok';F.n.ok++;G.n.ok++;F.fail=0;G.until=t+2600;G.msg='💛 반딧불이가 박자로 대답했어요!';G.msgD=frLine11300(F.seq,F.seq.length);G.msgS='코앞으로 날아와요 · 지금 잡기 쉬워요';
    if(c){c.ff1129=now+FF_FR1129/1000;c.ffD01129=Math.hypot(c.pos.x-player.x,c.pos.z-player.z);c.ffMin1129=99;G.n.come++;FF1129.skip.set(c,t+FF_FR1129+20000);}
    ffRecord1129(F.seq.length);frRecord11300(F.seq.length);try{sfx('ok');}catch(e){}}
  else{G.st='rno';F.n.no++;G.n.no++;F.fail++;G.until=t+3200;G.msg='🤔 반딧불이가 갸웃…';
    G.msgD='<span class="fr11300r">'+frLine11300(F.seq,F.seq.length)+'</span><span class="fr11300r me">'+(F.inp.map(k=>frBar11300(k)).join('')||'<em>없음</em>')+'</span>';
    G.msgS=`위가 반딧불이(${frWord11300(F.seq)}), 아래가 내 빛`;}
  try{frText11300();ffShow1129();}catch(e){}return ok;}
function frRecord11300(len){try{const o=ffRec1129();if(!o)return;const first=!(+o.r);o.r=(+o.r||0)+1;o.rb=Math.max(+o.rb||0,len||0);
  if(first){addCur(30,1);const msg='🎵 반딧불이와 처음으로 박자 신호를 주고받았어요! 🪙30 ✨1';FF11300.last=msg;setTimeout(()=>{try{toast(msg,2.8);}catch(e){}},5600);}
  else{persist();FF11300.last=`🎵 박자 신호 성공 · 모두 ${o.r}번`;}
  try{achSoon();}catch(e){}}catch(e){frErr11300(e);}}
{const el=$('#ff1129');
  el.addEventListener('pointerdown',e=>{if(FF1129.st==='rwait'){e.preventDefault();frDown11300(e);}});
  const up=e=>{if(FF11300.down)frEndPress11300(false);};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',()=>frEndPress11300(false));el.addEventListener('lostpointercapture',up);
  addEventListener('pointerup',up);addEventListener('blur',()=>frEndPress11300(false));
  el.addEventListener('contextmenu',e=>e.preventDefault());}
/* 반딧불이 빛: 박자대로 짧게·길게 */
{const _uc11300=updCreature;updCreature=function(c,dt,time){const out=_uc11300.apply(this,arguments);
  try{if(c&&FF1129.c===c&&FF1129.st==='rshow'&&c.piv&&c.piv.glow){const g=c.piv.glow;if(c.ffS1129===undefined)c.ffS1129=g.scale.x;const on=frOnAt11300(performance.now())>=0;
    g.scale.setScalar(c.ffS1129*(on?1.7:0.8));g.material.opacity=Math.max(0.5,typeof nf==='number'?nf:1)*(on?1:0.06);}}catch(e){frErr11300(e);}
  return out;};}
document.head.insertAdjacentHTML('beforeend',`<style id="ff11300s">
#ff1129.rshow{border-color:#b8d860;cursor:default}
#ff1129.rwait{background:rgba(40,52,16,.94);border-color:#ffe36a;box-shadow:0 0 22px rgba(255,230,100,.7),0 2px 8px rgba(0,0,0,.35);animation:ffBeat1129 1.1s ease-in-out infinite;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#ff1129.rno,#ff1129.rok{cursor:default}#ff1129.rno{border-color:#e0b070;color:#ffe9c0}
#ff1129 .dots i{display:inline-block;vertical-align:middle;margin:3px 4px;border-radius:7px;background:#f0ff80;box-shadow:0 0 9px rgba(232,255,122,.95)}
#ff1129 .dots i.s{width:14px;height:14px}#ff1129 .dots i.l{width:44px;height:14px}#ff1129 .dots i.u{width:8px;height:8px;margin:3px 7px;background:rgba(232,255,122,.35);box-shadow:none}
#ff1129 .dots i.cur{animation:frCur11300 .45s ease-in-out infinite alternate}#ff1129 .dots i.l.cur{transition:width .15s}
#ff1129 .fr11300r{display:block;line-height:20px}#ff1129 .fr11300r.me i{background:#ffc070;box-shadow:0 0 7px rgba(255,190,100,.8)}#ff1129 .fr11300r em{font:12px 'Gowun Dodum',system-ui,sans-serif;font-style:normal;opacity:.85}
@keyframes frCur11300{from{opacity:.65}to{opacity:1}}
#ffl1129.hold11300{opacity:.85;animation:none}
</style>`);
/* 빛 신호를 주고받는 동안(수 세기·박자 모두) 새 알림은 잠깐 미뤄 두었다가 끝나면 차례로 보여줘요(말풍선 위를 알림 글이 덮지 않게, 12초 넘게 못 보여 주면 그냥 보여요) */
const FR_BUSY11300=['show','wait','rshow','rwait','rno','rok','ok','no'];
function frBusy11300(){try{if(!FR_BUSY11300.includes(FF1129.st))return false;const el=$('#ff1129');return !!(el&&el.classList.contains('on'));}catch(e){return false;}}
FF11300.tq=[];FF11300.tqT=0;FF11300.n.defer=0;
{const _toast11300=toast;toast=function(msg,sec){try{const F=FF11300;if(frBusy11300()){if(!F.tq.some(q=>q[0]===msg)){F.tq.push([msg,sec,performance.now()]);if(F.tq.length>3)F.tq.shift();F.n.defer++;}return;}}catch(e){frErr11300(e);}return _toast11300.apply(this,arguments);};
  setInterval(()=>{try{const F=FF11300,t=performance.now();if(!F.tq.length||t<F.tqT)return;if(frBusy11300()&&t-F.tq[0][2]<12000)return;const q=F.tq.shift();F.tqT=t+((+q[1]||2.6)*1000)+350;_toast11300(q[0],q[1]);}catch(e){frErr11300(e);}},200);}
A13('ffr3',3,'반딧불 박자 박사','반딧불이와 박자 신호(짧게·길게)를 3번 주고받기',()=>frR11300(),FR_GOAL11300,{c:100,s:3});
if(window.__dbg){try{Object.defineProperties(window.__dbg,{FF11300:{get:()=>FF11300,configurable:true},frStart11300:{value:frStart11300,configurable:true},frPress11300:{value:frPress11300,configurable:true},
  frJudge11300:{value:frJudge11300,configurable:true},frR11300:{value:frR11300,configurable:true},frTick11300:{value:frTick11300,configurable:true},ffStart11300:{value:(c,p)=>ffStart1129(c,p),configurable:true}});}catch(e){}}
