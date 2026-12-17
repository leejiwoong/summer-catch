/* ================= v1.99 단짝과 함께 더 (🎒 같이 다니는 친구가 사진·밤 눈빛·오늘의 부탁을 같이 해요) =================
   - 같이 다니는 친구(v1.98)가 있을 때 쌍안경으로 새 친구 사진을 찍으면 "찰칵! ○○ 사진 예쁘다 📷" 하고 호감도 +1
     (같이 잡기와 합쳐 하루 10번까지). 같이 찍은 사진이 10장이 되면 업적 '단짝 사진사'.
   - 밤에 쌍안경을 들고 반짝이는 눈이 보이면 "반짝이는 눈이 3개! 제일 가까운 건 12m야 🌙" (40초에 한 번).
   - 같이 다니는 친구가 오늘 부탁한 친구면:
     · 들판에서 한 번 "오늘 내 부탁 기억하지? 🧺 … 0/2" 하고 알려 줘요.
     · 같이 잡기·사진으로 부탁이 올라가면 말풍선 끝에 "(부탁 1/2)", 다 하면 "부탁 다 했어! 사육장에서 🎁".
     · 쓰다듬기 부탁이면 얼굴 칸을 톡 누르는 것도 쓰다듬기로 세요.
   - 저장: 형식 v13 그대로. 같이 찍은 사진 수만 save.trk.cmp198.P에 더해요(사진을 찍을 때만 써요).
*/
const CMP199={err:null,note:null,noteT:0,wishDay:null,hiAt:0,eyeCd:0,n:{photo:0,photoAff:0,eye:0,wish:0,note:0,pat:0}};
function cmpErr199(e){CMP199.err=CMP199.err||String(e&&e.stack||e);}
function cmpP199(){const s=cmpRec198();return (s&&+s.P)||0;}
/* 오늘 부탁이 같이 다니는 친구 것이고 아직 못 다 했으면 그 부탁 */
function cmpWish199(){const p=cmpPet198();if(!p)return null;let w=null;try{w=fwToday194();}catch(e){return null;}
  if(!w||w.got||w.u!==p.uid||!FWK194[w.k])return null;return w;}
const CWT199={pat:'얼굴 칸을 톡톡 쓰다듬어 줘',feed:'사육장에서 먹이 주기',catch:'들판 친구 잡기',photo:'쌍안경으로 친구 사진',quiz:'도감 퀴즈 풀기'};
/* 하루 한도(10번)를 같이 잡기와 나눠 써요 */
function cmpAff199(p){const s=cmpRec198(),d=dstr();if(s.d!==d){s.d=d;s.n=0;}if((s.n||0)>=CMP198.max)return false;s.n=(s.n||0)+1;affAdd(p,1);return true;}
/* 말풍선 끝에 부탁 진행을 붙여요(10초 안에 나오는 말에만) */
{const _sy199=cmpSay198;cmpSay198=function(t,sec){try{if(CMP199.note&&performance.now()<CMP199.noteT&&typeof t==='string'){t=t+' '+CMP199.note;CMP199.note=null;CMP199.n.note++;}else if(CMP199.note&&performance.now()>=CMP199.noteT)CMP199.note=null;}catch(e){cmpErr199(e);}
  return _sy199.call(this,t,sec);};}
{const _fp199=fwProg194;fwProg194=function(k,v,uid){const ok=_fp199.apply(this,arguments);try{if(ok&&!$('#pets').classList.contains('on')){const p=cmpPet198();let w=null;try{w=fwToday194();}catch(e){}
  if(p&&w&&w.u===p.uid){CMP199.note=w.n>=w.g?'(부탁 다 했어! 사육장에서 🎁)':`(부탁 ${w.n}/${w.g})`;CMP199.noteT=performance.now()+10000;
    if(k==='feed'||k==='quiz')cmpLater198(`${p.nm}: 고마워!`,3.4);}}}catch(e){cmpErr199(e);}return ok;};}
/* 📷 같이 찍은 새 친구 사진 */
function cmpPhoto199(c,spId){const p=cmpPet198();if(!p)return false;const s=cmpRec198();s.P=(+s.P||0)+1;const gave=cmpAff199(p);persist();CMP199.n.photo++;if(gave)CMP199.n.photoAff++;
  let nm='';try{const sp=SPI[spId]||(c&&c.sp);nm=c&&c.rare&&sp&&sp.rare?sp.rare.name:sp?sp.name:'';}catch(e){}
  const t=nm?cmpPick198([`${p.nm}: 찰칵! ${nm} 사진 예쁘다 📷`,`${p.nm}: 우와, ${nm} 잘 나왔어! 📷`,`${p.nm}: ${nm} 사진, 나도 보여 줘! 📷`]):`${p.nm}: 찰칵! 멋진 사진이야 📷`;
  cmpLater198(gave&&s.n>=CMP198.max?t+` (오늘 호감도 ${CMP198.max}/${CMP198.max} 다 받았어)`:t,3.8);try{achSoon();}catch(e){}return gave;}
{const _q199=qev;qev=function(k,v){const pk=k==='photo'?PH184.pick:null,L=k==='photo'?PH184.last:null;const r=_q199.apply(this,arguments);
  try{if(k==='photo')cmpPhoto199(pk&&pk.c,L&&L.sp);}catch(e){cmpErr199(e);}return r;};}
/* 🤚 쓰다듬기 부탁이면 얼굴 칸 톡도 쓰다듬기 */
{const _tp199=cmpTap198;cmpTap198=function(){try{const w=cmpWish199();if(w&&w.k==='pat'&&w.n<w.g){const p=w.p;CMP198.n.tap++;CMP199.n.pat++;try{sfx('tap');}catch(e){}
  fwProg194('pat',1,p.uid);cmpSay198(`${p.nm}: 헤헤, 간지러워! 💚`,3.4);return;}}catch(e){cmpErr199(e);}return _tp199.apply(this,arguments);};}
/* 들판에서 한 번: 오늘 부탁 알려 주기 · 밤 쌍안경 눈빛 */
function cmpTick199(){const p=cmpPet198();if(!p||!CMP198.shown||paused())return;const now=performance.now();
  if(!CMP198.hi){CMP199.hiAt=0;return;}if(!CMP199.hiAt)CMP199.hiAt=now;
  if(CMP198.say||CMP198.pend)return;
  const d=dstr(),w=cmpWish199();
  if(w&&w.n<w.g&&CMP199.wishDay!==d&&now-CMP199.hiAt>5000){CMP199.wishDay=d;CMP199.n.wish++;const K=FWK194[w.k];
    cmpSay198(`${p.nm}: 오늘 내 부탁 기억하지? ${K.i} ${CWT199[w.k]||K.h} ${w.n}/${w.g}`,4.6);CMP198.cd=Math.max(CMP198.cd,now+8000);return;}
  if(B134.on&&isNight&&B180.n>0&&now>CMP199.eyeCd){CMP199.eyeCd=now+40000;cmpEye199(B180.n,B180.list);return;}}
function cmpEye199(n,list){const p=cmpPet198();if(!p||!n)return false;CMP199.n.eye++;let dm=0;try{dm=Math.min(...(list||[]).map(o=>o.d));}catch(e){}
  return cmpSay198(`${p.nm}: 반짝이는 눈이 ${n}개!${isFinite(dm)&&dm>0?` 제일 가까운 건 ${dm}m야`:''} 🌙`,4.2);}
setInterval(()=>{try{cmpTick199();}catch(e){cmpErr199(e);}},500);

/* ---- 친구 카드 줄: 같이 찍은 사진 수 ---- */
{const _rw199=cmpRow198;cmpRow198=function(p){const h=_rw199.apply(this,arguments);try{const P=cmpP199();if(cmpPet198()===p&&P>0)return h.replace('</small>',` · 사진 <b>${P}</b>장</small>`);}catch(e){cmpErr199(e);}return h;};}

/* ---- 업적 ---- */
A13('cmpph10',2,'단짝 사진사','같이 다니는 친구와 친구 사진 10장 찍기',()=>cmpP199(),10,{c:120,s:2},'단짝 사진사');

try{Object.defineProperties(window.__dbg||{},{CMP199:{get:()=>CMP199,configurable:true},cmpWish199:{value:cmpWish199,configurable:true},cmpPhoto199:{value:cmpPhoto199,configurable:true},
  cmpTick199:{value:cmpTick199,configurable:true},cmpEye199:{value:cmpEye199,configurable:true},cmpP199:{value:cmpP199,configurable:true},cmpTap199:{value:()=>cmpTap198(),configurable:true},fwProg199:{value:(k,v,u)=>fwProg194(k,v,u),configurable:true}});}catch(e){}

document.head.insertAdjacentHTML('beforeend',`<style id="cmp199s">
body.bino134 #tl{z-index:4}
</style>`);
