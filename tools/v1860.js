/* ================= v1.86 내 사진이 도감 친구 카드에 (사진첩과 도감 잇기) =================
   - v1.84~v1.85 사진첩은 도감 '📷 사진' 탭에만 따로 모여서, 친구 도감 카드에서는 내가 찍은 사진을 볼 수 없었어요.
   - 도감 친구 카드: 내가 찍은 사진이 있으면 그림 오른쪽 아래에 📷 n 배지.
   - 자세히 보기: '📷 내가 찍은 사진 n장' 줄(최근 4장, 누르면 크게 보기). 아직 못 잡은 친구면
       '사진으로 먼저 만났어요! 이제 찾아서 잡아 볼까요?' 안내(어디서 찍었는지 함께).
   - 사진 크게 보기: 친구 사진이면 '📖 도감' 버튼 → 그 친구 도감 자세히 보기로 바로 가요.
   - 저장: 바뀌는 것 없음(사진은 v1.84 기기 칸 그대로, 저장 형식 v13 그대로).
*/
const X186={badges:0,strip:0,go:0,err:null,lastStrip:null};
function phBy186(){const m=new Map();for(const p of phList184()){if(!p.sp||!SPI[p.sp])continue;if(!m.has(p.sp))m.set(p.sp,[]);m.get(p.sp).push(p);}
  for(const a of m.values())a.sort((x,y)=>y.t-x.t);return m;}

/* ---- 도감 카드 📷 배지 ---- */
function phBadges186(){const g=$('#dGrid');if(!g||dexReg==='ph184')return 0;const M=phBy186();let n=0;
  for(const b of g.querySelectorAll('.dc[data-s]')){const a=M.get(b.dataset.s),ph=b.querySelector('.ph')||b;let s=ph.querySelector('.ph186');
    if(!a||!a.length){if(s)s.remove();continue;}
    if(!s){s=document.createElement('span');s.className='ph186';ph.appendChild(s);}s.textContent='📷'+a.length;s.title=`내가 찍은 사진 ${a.length}장`;n++;}
  X186.badges=n;return n;}
{const _rd186=renderDex;renderDex=function(){const r=_rd186.apply(this,arguments);try{phBadges186();}catch(e){X186.err=X186.err||String(e&&e.stack||e);}return r;};}

/* ---- 자세히 보기: 내가 찍은 사진 줄 ---- */
function phStrip186(id){let w=$('#ddPh186');if(!w){w=document.createElement('div');w.id='ddPh186';const f=$('#ddFact');(f||$('#ddRow')).insertAdjacentElement('afterend',w);}
  const sp=id&&SPI[id],a=(sp&&phBy186().get(id))||[];
  if(!sp||!a.length){w.innerHTML='';w.style.display='none';X186.lastStrip={id,n:0};return 0;}
  const got=!!save.dex[id],first=a[a.length-1],rn=first.rn||phRegN184(first.reg);
  let h=`<b>📷 내가 찍은 사진 <small>${a.length}장</small></b>`;
  if(!got)h+=`<p class="ph186h">사진으로 먼저 만났어요! 이제 찾아서 잡아 볼까요?${rn?` <small>(${rn}에서 찍었어요)</small>`:''}</p>`;
  h+='<div class="ph186r">';for(const p of a.slice(0,4))h+=`<button data-ph186="${p.t}" aria-label="사진 크게 보기"><img src="${p.img}" alt=""><span>${p.night?'🌙 ':''}${phDate184(p.t)}</span></button>`;
  h+='</div>';if(a.length>4)h+=`<button class="ph186all" data-ph186all="1">📷 사진첩에서 ${a.length}장 모두 보기</button>`;
  w.innerHTML=h;w.style.display='';X186.strip++;X186.lastStrip={id,n:a.length,got};return a.length;}
/* 원래 자세히 보기 처리기(누른 친구로 #dd 채우기) 다음에 돌아요 */
$('#dGrid').addEventListener('click',e=>{const b=e.target.closest('.dc');if(!b)return;try{phStrip186(b.dataset.sh?null:b.dataset.s);}catch(err){X186.err=X186.err||String(err&&err.stack||err);}});
$('#dex').addEventListener('click',e=>{const b=e.target.closest('#ddPh186 button');if(!b)return;e.stopPropagation();try{sfx('tap');}catch(_){ }
  if(b.dataset.ph186all){$('#dd').classList.remove('on');dexReg='ph184';renderDex();try{tabShow1350();}catch(_){ }return;}
  phView184(+b.dataset.ph186);});

/* ---- 사진 크게 보기: 📖 도감 버튼 ---- */
{const _pv186=phView184;phView184=function(t){const r=_pv186.apply(this,arguments);try{const p=phList184().find(x=>x.t===t),pb=$('#phV184 .pb');
    if(p&&p.sp&&SPI[p.sp]&&pb&&!pb.querySelector('[data-pv186]')){pb.insertAdjacentHTML('afterbegin',`<button class="dx" data-pv186="${p.sp}">📖 도감</button>`);pb.classList.add('n3');}}catch(e){X186.err=X186.err||String(e&&e.stack||e);}return r;};}
$('#phV184').addEventListener('click',e=>{const b=e.target.closest('button[data-pv186]');if(!b)return;e.stopImmediatePropagation();try{sfx('tap');}catch(_){ }phDex186(b.dataset.pv186);},true);
function phDex186(id){const sp=SPI[id];if(!sp)return false;phClose184();X186.go++;
  /* 같은 친구 자세히 보기가 이미 열려 있으면 크게 보기만 닫아요 */
  if($('#dd').classList.contains('on')&&X186.lastStrip&&X186.lastStrip.id===id)return true;
  const tabOk=REGIONS[sp.reg]||$(`#dTabs [data-r="${sp.reg}"]`);dexReg=tabOk?sp.reg:(REG&&REG.id)||'korea';
  dexF='all';dexQ='';try{document.querySelectorAll('#dFilt button').forEach(x=>x.classList.toggle('on',x.dataset.f==='all'));const q=$('#dSearch');if(q)q.value='';}catch(_){ }
  if(!$('#dex').classList.contains('on'))openDex();else renderDex();
  try{tabShow1350();}catch(_){ }
  const c=$(`#dGrid .dc[data-s="${id}"]`);if(c){c.click();return true;}return false;}

document.head.insertAdjacentHTML('beforeend',`<style>
#dGrid .dc .ph{position:relative}
#dGrid .dc .ph186{position:absolute;right:4px;bottom:4px;padding:1px 6px;border-radius:99px;background:rgba(42,70,112,.88);color:#fff;font:12px/1.35 'Jua',sans-serif;pointer-events:none;box-shadow:0 1px 0 #0003}
#ddPh186{margin-top:10px;padding:10px 12px;border-radius:var(--r-md,14px);background:#eef4fc;box-shadow:inset 4px 0 0 #4f7fb8;color:#24324a}
#ddPh186>b{display:block;font:16px/1.3 'Jua',sans-serif}#ddPh186>b small{font:13px 'Gowun Dodum',sans-serif;opacity:.75;margin-left:4px}
#ddPh186 .ph186h{margin:4px 0 0;font:14px/1.45 'Gowun Dodum',sans-serif;color:#2a4670}#ddPh186 .ph186h small{opacity:.8}
#ddPh186 .ph186r{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-top:8px}
#ddPh186 .ph186r button{display:flex;flex-direction:column;gap:3px;border:0;padding:4px;min-height:48px;border-radius:var(--r-sm,12px);background:#fff;box-shadow:0 2px 0 #d8e2ee;cursor:pointer;color:#5a6b80;font:12px/1.3 'Gowun Dodum',sans-serif}
#ddPh186 .ph186r img{display:block;width:100%;aspect-ratio:7/4;object-fit:cover;border-radius:99px;background:#0b1a12}
#ddPh186 .ph186all{margin-top:8px;width:100%;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#3a5a8a;color:#fff;font:15px 'Jua',sans-serif;cursor:pointer}
#phV184 .pb{flex-wrap:wrap;justify-content:center}
#phV184 .pb.n3 button{min-width:0;flex:1 1 104px}
#phV184 .pb .dx{background:#e8f5e9;color:#1d4433}
@media (min-width:560px) and (min-height:501px){#phV184 .pb.n3{width:480px;flex-wrap:nowrap}}
@media (max-height:500px){#phV184 .pb.n3{flex-wrap:nowrap}#phV184 .pb.n3 button{flex:none}}
</style>`);
if(window.__dbg){Object.assign(window.__dbg,{X186,phBy186,phBadges186,phStrip186,phDex186,phView186:t=>phView184(t)});}
