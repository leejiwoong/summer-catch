/* ================= v1.85 사진 미션 · 사진첩 관찰 일기 =================
   - v1.84에서 쌍안경 사진첩을 만들었지만, 사진을 찍을 까닭(목표)이 없고 사진첩은 날짜 없이 한 줄로만 쌓였어요.
   - 탐험 미션에 '📷 쌍안경으로 친구 사진 n장 찍기'(🪙60 ✨2)를 더해요. 쌍안경이 있는 날 셋째 미션(탐험 미션)으로 나올 수 있어요.
       서로 다른 친구를 찍어야 한 장씩 올라가요(같은 친구를 여러 번 찍어도 한 번, 풍경·숨은 곳은 안 세요).
       미션 창 바로가기 이름은 '📷 사진 찍기'(누르면 쌍안경을 들어요).
       미션 갱신은 다음 날(자정)부터예요. 이미 만들어진 오늘 미션은 바꾸지 않아요.
   - 사진첩을 날짜별 '관찰 일기'로 묶어요: 날마다 머리 줄(📔 오늘/어제/12월 16일 (수))과 한 줄 일기
       (어디서 어떤 친구를 찍었는지, 밤 사진 수)를 보여 주고, 카드에는 시간만 적어요.
   - 저장: 새 칸 없음. 일일 미션 목록(save.q.list)에 새 이름 'photo'가 들어갈 수 있을 뿐이에요(저장 형식 v13 그대로, 사진은 v1.84 기기 칸 그대로).
*/
const X185={ev:0,dup:0,days:0,err:null};
const QX185={k:'photo',g:[1,2],t:g=>`📷 쌍안경으로 친구 사진 ${g}장 찍기`,rw:{c:60,s:2},night:false};
QX182.push(QX185);QX182K.add('photo');QD.push(QX185);X182.ev.photo=0;
/* 서로 다른 친구 사진이면 미션이 올라가요(같은 친구는 한 번) */
const ph185seen=new WeakSet();
{const _pg185=phGrab184;phGrab184=function(){const pk=PH184.pick,n0=PH184.shots;const r=_pg185.apply(this,arguments);
  try{const L=PH184.last;if(PH184.shots>n0&&L&&L.sp&&pk&&pk.c){if(ph185seen.has(pk.c))X185.dup++;else{ph185seen.add(pk.c);X185.ev++;X182.ev.photo++;qev('photo',1);}}}catch(e){X185.err=X185.err||String(e&&e.stack||e);}return r;};}
/* 점검용: __dbg.X185.force에 친구를 넣으면 다음 사진의 가운데 친구로 써요(겨누기 없이 같은 흐름 확인) */
{const _ps185=phShoot184;phShoot184=function(){const r=_ps185.apply(this,arguments);if(r&&X185.force){const c=X185.force;X185.force=null;PH184.pick={c,d:c.dist||10,den:false};}return r;};}
{const _gl185=qGoLbl182;qGoLbl182=function(m){if(m&&m.k==='photo')return '📷 사진 찍기';return _gl185.apply(this,arguments);};}

/* ---- 사진첩 관찰 일기: 날짜별 머리 줄 ---- */
const DOW185=['일','월','화','수','목','금','토'];
const dayKey185=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
function dayLbl185(t){const d=new Date(t),k=dayKey185(t),n=Date.now();const md=`${d.getMonth()+1}월 ${d.getDate()}일 (${DOW185[d.getDay()]})`;
  if(k===dayKey185(n))return '오늘 · '+md;if(k===dayKey185(n-864e5))return '어제 · '+md;return md;}
function josa185(w,a,b){const c=(w||'').charCodeAt(w.length-1);if(!(c>=0xac00&&c<=0xd7a3))return w+a;return w+((c-0xac00)%28?a:b);}
function diary185(ps){const regs=[],names=[],seen=new Set();let night=0,fr=0;
  for(const p of ps){const rn=p.rn||phRegN184(p.reg);if(rn&&!regs.includes(rn))regs.push(rn);if(p.night)night++;
    if(p.sp){fr++;const nm=phName184(p);if(!seen.has(nm)){seen.add(nm);names.push(nm);}}}
  const where=regs.length?(regs.length>2?regs.slice(0,2).join('·')+` 등 ${regs.length}곳`:regs.join('·'))+'에서 ':'';
  let s;if(names.length){const nm=names.length>3?names.slice(0,3).join('·')+` 등 ${names.length}친구`:names.join('·');s=`${where}${josa185(nm,'을','를')} 찍었어요.`;}
  else s=`${where}풍경 사진 ${ps.length}장을 찍었어요.`;
  if(night)s+=` 🌙 밤 사진 ${night}장`;
  return {s,n:ps.length,fr,night};}
function phDiary185(){const g=document.querySelector('#dGrid .phG184');if(!g)return 0;const L=phList184(),M=new Map(L.map(p=>[String(p.t),p]));
  const bs=[...g.querySelectorAll('button.ph184c')],groups=[];
  for(const b of bs){const p=M.get(b.dataset.ph);if(!p)continue;const k=dayKey185(p.t);let G=groups[groups.length-1];if(!G||G.k!==k){G={k,b,ps:[]};groups.push(G);}G.ps.push(p);
    const pm=b.querySelector('.pm');if(pm){const d=new Date(p.t),rn=p.rn||phRegN184(p.reg);pm.textContent=`${rn?rn+' · ':''}${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;}}
  for(const G of groups){const D=diary185(G.ps);G.b.insertAdjacentHTML('beforebegin',`<div class="phDay185" data-day="${G.k}"><b>📔 ${dayLbl185(G.ps[0].t)} <small>${D.n}장</small></b><span>${D.s}</span></div>`);}
  X185.days=groups.length;return groups.length;}
{const _rp185=renderPh184;renderPh184=function(){const r=_rp185.apply(this,arguments);try{phDiary185();
    const st=$('#dStat');if(st&&X185.days)st.textContent+=` · 일기 ${X185.days}일`;}catch(e){X185.err=X185.err||String(e&&e.stack||e);}return r;};}
document.head.insertAdjacentHTML('beforeend',`<style>
.phG184 .phDay185{grid-column:1/-1;display:flex;flex-direction:column;gap:2px;padding:8px 12px;margin-top:4px;border-radius:var(--r-md,14px);background:#fff8e6;box-shadow:inset 4px 0 0 #f0b44a;color:#5a3d12}
.phG184 .phDay185:first-child{margin-top:0}
.phG184 .phDay185 b{font:15px/1.3 'Jua',sans-serif}
.phG184 .phDay185 b small{font:12px 'Gowun Dodum',sans-serif;opacity:.75;margin-left:4px}
.phG184 .phDay185 span{font:13px/1.45 'Gowun Dodum',sans-serif;color:#6b5330}
</style>`);
if(window.__dbg){Object.assign(window.__dbg,{X185,phDiary185,diary185,dayLbl185,qGoLbl182:m=>qGoLbl182(m),phGrab184:()=>phGrab184(),
  hid127Tick:(c,dt)=>hid127Tick(c,dt)});}
