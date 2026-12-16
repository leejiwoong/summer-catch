/* ================= v1.90 사육장 친구 이름 짓기 (✏️ 이름) =================
   - 사육장 친구 줄마다 ✏️ 이름 버튼. 누르면 그 줄 아래에 이름 칸이 열려요.
     추천 이름 6개(누르기만 하면 바로 이름이 돼요, 🎲로 다른 이름) + 직접 쓰기(6글자까지).
   - 이름은 글 거르기(safeText1250)를 거쳐요. 전화번호·이메일·나쁜 말이 섞이면 저장하지 않아요.
   - 이름이 있으면 줄 제목이 '콩이 · 참개구리 1호'처럼 나오고, 수조에서 그 친구를 톡 누르면 머리 위에 💚 이름표가 떠요.
   - 이름 있는 친구를 놓아줄 땐 한 번 더 물어보고('정말 보낼까요?'), 보낼 때 '잘 가, 콩이!' 인사.
   - 업적 '첫 이름'(1마리)·'이름 짓기 달인'(10마리, 칭호), 길잡이 '✏️ 친구에게 이름 지어 주기'(이름 지은 친구가 아직 없을 때).
   - 저장: 사육장 친구에 nm(이름)·nmd(처음 이름 지음 표시), save.trk.nm(이름 지은 친구 수)만 더해요(형식 v13 그대로, 이름 지을 때만 만들어요).
     이름은 이 기기 게임 기록 안에만 있고 온라인 자랑 글에는 들어가지 않아요.
*/
const NM190={max:6,edit:null,draft:'',seed:{},conf:null,confT:0,tag:null,tt:0,last:null,err:null};
const NMS190=['콩이','별이','방울이','초롱이','뭉치','보리','하늘이','구름이','몽글이','토리','단추','쪼꼬미','솔이','바람이','이슬이','깡총이','반짝이','도토리','꼬물이','해님이','달님이','풀잎이','콩알이','새싹이','호두','다람이','모래','파랑이','노랑이','방방이'];
function nmEsc190(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function nmClean190(s){let t=String(s||'').replace(/[<>&"'`\\{}\[\]]/g,'').replace(/\s+/g,' ').trim(),cut=false;
  try{const r=safeText1250(t);cut=!!r.cut;t=r.t;}catch(e){}
  t=[...t].slice(0,NM190.max).join('').trim();return{t,cut};}
function nmN190(){try{return Math.max(0,+((save.trk||{}).nm)||0);}catch(e){return 0;}}
function nmPet190(uid){return save.pets.find(q=>q.uid===+uid)||null;}
function nmLabel190(p){const sp=SPI[p.id];if(!sp)return'';const same=save.pets.filter(q=>q.id===p.id),i=same.indexOf(p);return `${p.rare&&sp.rare?sp.rare.name:sp.name} ${i+1}호`;}
/* 추천 이름 6개: 친구마다 정해진 순서(🎲로 바꾸기), 다른 친구가 쓰는 이름은 빼요 */
function nmSug190(p){const used=new Set(save.pets.filter(q=>q!==p&&q.nm).map(q=>q.nm)),b=NMS190.filter(n=>!used.has(n)),out=[];
  let s=((p.uid+1)*7919+(NM190.seed[p.uid]||0)*104729)>>>0;
  while(out.length<6&&b.length){s=(Math.imul(s,1103515245)+12345)>>>0;out.push(b.splice((s>>>8)%b.length,1)[0]);}return out;}
/* 이름 정하기(''이면 지우기) */
function nmSet190(p,name){if(!p)return{ok:false,why:'none'};
  if(name==null||String(name).trim()===''){const had=!!p.nm;delete p.nm;persist();return{ok:true,cleared:had};}
  const r=nmClean190(name);if(r.cut)return{ok:false,why:'bad'};if(!r.t)return{ok:false,why:'empty'};
  p.nm=r.t;let first=false;if(!p.nmd){p.nmd=1;first=true;if(!save.trk)save.trk={n:0,sp:{}};save.trk.nm=nmN190()+1;}
  persist();NM190.last={uid:p.uid,nm:r.t,first};try{achCheck();}catch(e){}try{achSoon();}catch(e){}return{ok:true,nm:r.t,first};}
function nmEd190(p){const sug=nmSug190(p),d=NM190.draft;
  return `<div class="nmEd190" data-nmed190="${p.uid}"><b>✏️ ${nmEsc190(nmLabel190(p))}에게 이름을 지어 줘요</b>`+
   `<small>마음에 드는 이름을 누르거나 직접 써요 (${NM190.max}글자까지)</small>`+
   `<div class="nmCh190">${sug.map(n=>`<button data-nmpick190="${nmEsc190(n)}">${nmEsc190(n)}</button>`).join('')}<button data-nmre190="1" class="re" aria-label="다른 이름 보기">🎲</button></div>`+
   `<div class="nmIn190"><input id="nmI190" type="text" maxlength="12" enterkeyhint="done" autocomplete="off" placeholder="직접 쓰기" value="${nmEsc190(d)}"><button data-nmok190="1" class="ok">저장</button><button data-nmx190="1" class="x190">닫기</button></div>`+
   (p.nm?`<div class="nmFt190"><button data-nmdel190="1" class="del">이름 지우기 (${nmEsc190(p.nm)})</button></div>`:'')+`</div>`;}
/* 줄 그리기: 이름·✏️ 버튼·이름 칸 */
function nmRows190(){const L=$('#pList');if(!L)return;let any=false;
  for(const row of L.querySelectorAll('.pr')){const b=row.querySelector('button[data-u]'),p=b&&nmPet190(b.dataset.u);if(!p)continue;
    const nm=row.querySelector('.nm');
    if(p.nm&&nm&&nm.firstChild&&nm.firstChild.nodeType===3&&!nm.querySelector('.nmN190')){const orig=nm.firstChild.textContent.trim();nm.firstChild.textContent='';
      nm.insertAdjacentHTML('afterbegin',`<span class="nmN190">${nmEsc190(p.nm)}</span><span class="nmS190">${nmEsc190(orig)}</span>`);}
    if(!row.querySelector('button[data-nm190]'))b.insertAdjacentHTML('beforebegin',`<button data-nm190="${p.uid}" class="nmB190${p.nm?' has':''}" aria-label="${p.nm?'이름 바꾸기':'이름 짓기'}"><i>✏️</i><small>${p.nm?'이름':'이름 짓기'}</small></button>`);
    if(NM190.conf===p.uid&&Date.now()-NM190.confT<5000){b.textContent='정말 보낼까요?';b.classList.add('nmC190');}
    if(NM190.edit===p.uid){row.classList.add('nmOn190');row.insertAdjacentHTML('afterend',nmEd190(p));any=true;}}
  if(NM190.edit!=null&&!any)NM190.edit=null;}
{const _rp190=renderPets;renderPets=function(){_rp190.apply(this,arguments);try{nmRows190();}catch(e){NM190.err=NM190.err||String(e&&e.stack||e);}};}
function nmOpen190(uid){const p=nmPet190(uid);if(!p)return false;NM190.edit=p.uid;NM190.draft=p.nm||'';NM190.conf=null;renderPets();
  try{const ed=$('#pList .nmEd190');if(ed)ed.scrollIntoView({block:'nearest'});}catch(e){}return true;}
function nmClose190(){NM190.edit=null;NM190.draft='';renderPets();}
function nmSay190(r){if(r.ok&&r.nm){toast(`이제 이 친구 이름은 '${r.nm}'${josa(r.nm,'이에요','예요')}!${r.first?' 💚':''}`,2.4);try{sfx('ok');}catch(e){}}
  else if(r.why==='bad')toast('그 이름은 쓸 수 없어요. 다른 이름을 골라 봐요',2.6);
  else if(r.why==='empty')toast('이름을 써 주세요',2);}
$('#pList').addEventListener('click',e=>{try{const t=e.target;if(!t||!t.closest)return;
  const nb=t.closest('button[data-nm190]');if(nb){e.stopPropagation();try{sfx('tap');}catch(_){}if(NM190.edit===+nb.dataset.nm190)nmClose190();else nmOpen190(nb.dataset.nm190);return;}
  const ed=t.closest('.nmEd190');if(ed){e.stopPropagation();const p=nmPet190(ed.dataset.nmed190);if(!p){nmClose190();return;}
    const pk=t.closest('button[data-nmpick190]');if(pk){const r=nmSet190(p,pk.dataset.nmpick190);nmSay190(r);if(r.ok){NM190.edit=null;NM190.draft='';}renderPets();return;}
    if(t.closest('button[data-nmre190]')){try{sfx('tap');}catch(_){}NM190.seed[p.uid]=(NM190.seed[p.uid]||0)+1;const i=$('#nmI190');if(i)NM190.draft=i.value;renderPets();return;}
    if(t.closest('button[data-nmok190]')){const i=$('#nmI190'),v=i?i.value:'';const r=nmSet190(p,v);nmSay190(r);if(r.ok){NM190.edit=null;NM190.draft='';renderPets();}else if(i){i.value=r.why==='bad'?'':v;NM190.draft=i.value;}return;}
    if(t.closest('button[data-nmdel190]')){const r=nmSet190(p,'');try{sfx('tap');}catch(_){}if(r.cleared)toast('이름을 지웠어요',1.8);NM190.edit=null;NM190.draft='';renderPets();return;}
    if(t.closest('button[data-nmx190]')){try{sfx('tap');}catch(_){}nmClose190();return;}
    return;}
  /* 이름 있는 친구 놓아주기는 한 번 더 물어봐요 */
  const rb=t.closest('button[data-u]');if(rb){const p=nmPet190(rb.dataset.u);if(!p||!p.nm)return;
    if(NM190.conf!==p.uid||Date.now()-NM190.confT>5000){e.stopPropagation();NM190.conf=p.uid;NM190.confT=Date.now();rb.textContent='정말 보낼까요?';rb.classList.add('nmC190');try{sfx('tap');}catch(_){}return;}
    NM190.conf=null;const n=p.nm;if(NM190.edit===p.uid){NM190.edit=null;NM190.draft='';}setTimeout(()=>{try{toast(`잘 가, ${n}! 자연 점수 +1`,2.4);}catch(_){}},40);}
  }catch(err){NM190.err=NM190.err||String(err&&err.stack||err);}},true);
$('#pList').addEventListener('input',e=>{if(e.target&&e.target.id==='nmI190')NM190.draft=e.target.value;});
$('#pList').addEventListener('keydown',e=>{if(e.target&&e.target.id==='nmI190'){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();const b=$('#pList button[data-nmok190]');if(b)b.click();}}},true);
$('#pList').addEventListener('keyup',e=>{if(e.target&&e.target.id==='nmI190')e.stopPropagation();},true);
/* 수조에서 이름 있는 친구를 누르면 💚 이름표 */
function nmTag190(a){const c=$('#tv');if(!c||!a||!a.p||!a.p.nm)return;const r=c.getBoundingClientRect();if(!r.width)return;
  let t=document.getElementById('nmTag190');if(!t){t=document.createElement('div');t.id='nmTag190';t.setAttribute('aria-hidden','true');document.body.appendChild(t);}
  t.textContent=`💚 ${a.p.nm}`;const top=clamp((a.y-a.w*1.05)/100,0.02,0.9);
  t.style.left=(r.left+clamp(a.x/100,0.08,0.92)*r.width)+'px';t.style.top=(r.top+top*r.height)+'px';
  t.classList.remove('on');void t.offsetWidth;t.classList.add('on');NM190.tag={nm:a.p.nm,t:Date.now()};
  clearTimeout(NM190.tt);NM190.tt=setTimeout(()=>t.classList.remove('on'),1800);}
{const _ph190=popHeart;popHeart=function(a){_ph190.apply(this,arguments);try{if(a&&a.p&&a.p.nm&&$('#pets').classList.contains('on'))nmTag190(a);}catch(e){NM190.err=NM190.err||String(e);}};}
{const _cp190=closePets;closePets=function(){NM190.edit=null;NM190.draft='';NM190.conf=null;try{const t=document.getElementById('nmTag190');if(t)t.classList.remove('on');}catch(e){}return _cp190.apply(this,arguments);};}

/* ---- 업적 ---- */
A13('nm1',2,'첫 이름','사육장 친구에게 이름 지어 주기',()=>nmN190(),1,{c:50});
A13('nm10',2,'이름 짓기 달인','사육장 친구 10마리에게 이름 지어 주기',()=>nmN190(),10,{c:300,s:5},'이름 짓기 달인');

/* ---- 다음 목표 길잡이: 키우는 친구가 있는데 이름 지은 친구가 아직 없으면 ---- */
{const _g190=goals1300;goals1300=function(){const G=_g190.apply(this,arguments);try{if(save.pets&&save.pets.length&&nmN190()===0&&!G.some(g=>g.k==='nm190')){
  G.push({k:'nm190',t:'✏️ 친구에게 이름 지어 주기',sub:`사육장 친구 ${save.pets.length}마리 · 이름을 지어 주면 수조에서 이름표가 떠요`,r:0,rw:'🪙50 업적',btn:'사육장',go:'pets:nm'});G1300.last=G;}}catch(e){NM190.err=NM190.err||String(e);}return G;};}
{const _go190=goGo1300;goGo1300=function(go){if(go==='pets:nm'){$('#quest').classList.remove('on');G1300.go++;try{openPets();setTimeout(()=>{const b=$('#pList button[data-nm190]');if(b){b.classList.add('pulse190');b.scrollIntoView({block:'nearest'});setTimeout(()=>b.classList.remove('pulse190'),4000);}},120);}catch(e){}return;}return _go190.apply(this,arguments);};}

document.head.insertAdjacentHTML('beforeend',`<style>
body #pList .pr button{min-height:48px}
@media (max-width:520px){body #pList .pr{gap:6px;padding:8px}body #pList .pr .hb{width:44px}body #pList .pr button.nmB190{min-width:48px}}
#pList .pr .nmN190{display:block;font:19px/1.15 'Jua',sans-serif;color:#2f6b3a}
#pList .pr .nmS190{display:block;font:13px/1.2 'Jua',sans-serif;color:#7a8f80}
#pList .pr.nmOn190{border-radius:14px 14px 4px 4px;background:#eaf5e4}
#pList .pr button.nmB190{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;min-width:52px;min-height:48px;padding:2px 6px;background:#fff4d6;color:#8a5a00;box-shadow:0 2px 0 #e8cf7a}
#pList .pr button.nmB190 i{font-style:normal;font-size:18px;line-height:1.1}
#pList .pr button.nmB190 small{font:11px/1.1 'Jua',sans-serif;white-space:nowrap}
#pList .pr button.nmB190.has{background:#eef7ea;color:#2f6b3a;box-shadow:0 2px 0 #bcdcb0}
#pList .pr button.nmC190{background:#ffe1e8;color:#b0335c}
#pList .pr button.pulse190{animation:pulse190 .8s ease-in-out 4}
@keyframes pulse190{50%{transform:scale(1.12);box-shadow:0 0 0 6px #ffd76a88}}
.nmEd190{background:#eaf5e4;border-radius:4px 4px 14px 14px;padding:8px 10px 10px;margin-top:-4px;display:grid;gap:6px}
.nmEd190>b{font:16px/1.2 'Jua',sans-serif;color:#2f6b3a}
.nmEd190>small{font:13px/1.3 'Gowun Dodum',sans-serif;color:#56705e;margin-top:-4px}
.nmCh190{display:flex;flex-wrap:wrap;gap:6px}
.nmCh190 button{min-height:48px;min-width:64px;padding:0 12px;border:0;border-radius:var(--r-sm,12px);background:#fff;box-shadow:0 2px 0 #bcdcb0;color:#2f6b3a;font:16px 'Jua',sans-serif;cursor:pointer}
.nmCh190 button.re{min-width:52px;background:#fff6d8;box-shadow:0 2px 0 #e8cf7a}
.nmCh190 button:active,.nmIn190 button:active,.nmFt190 button:active{translate:0 2px;box-shadow:none}
.nmIn190{display:flex;gap:6px}
.nmIn190 input{flex:1;min-width:0;min-height:48px;padding:0 12px;border:2px solid #bcdcb0;border-radius:var(--r-sm,12px);font:17px 'Jua',sans-serif;color:#2f4a36;background:#fff}
.nmIn190 button,.nmFt190 button{min-height:48px;min-width:72px;padding:0 12px;border:0;border-radius:var(--r-sm,12px);font:15px 'Jua',sans-serif;cursor:pointer}
.nmIn190 button.ok{background:#3aa05a;color:#fff;box-shadow:0 2px 0 #23733d}
.nmIn190 button.x190{min-width:64px;background:#e3efe0;color:#2f6b3a;box-shadow:0 2px 0 #bcdcb0}
.nmFt190{display:flex;gap:6px;justify-content:flex-end}
.nmFt190 button{background:#e3efe0;color:#2f6b3a;box-shadow:0 2px 0 #bcdcb0}
.nmFt190 button.del{background:#ffe9e0;color:#a04a2a;box-shadow:0 2px 0 #f0c2ad;margin-right:auto}
#nmTag190{position:fixed;z-index:70;transform:translate(-50%,-100%);pointer-events:none;padding:4px 10px;border-radius:999px;background:#fff;color:#2f6b3a;font:15px 'Jua',sans-serif;box-shadow:0 3px 10px #0003;opacity:0;white-space:nowrap}
#nmTag190.on{animation:nmTag190 1.8s ease-out forwards}
@keyframes nmTag190{0%{opacity:0;margin-top:6px}12%{opacity:1;margin-top:0}75%{opacity:1}100%{opacity:0;margin-top:-10px}}
</style>`);
if(window.__dbg){Object.assign(window.__dbg,{NM190,nmSet190,nmSug190,nmOpen190,nmClose190,nmN190,nmClean190,nmTag190,openPets:()=>openPets(),nmTap190:()=>{const a=actors.find(x=>x.p&&x.p.nm);if(a)popHeart(a);return a?a.p.nm:null;}});}
