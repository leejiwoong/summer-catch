/* ================= v1.104 별자리 수첩 (⭐ 별자리 모으기 이어서, C4) =================
   - v1.102에서 별똥별 소원으로 별자리를 모으게 했지만, 모은 별자리는 별똥별이 지나간 뒤 잠깐 뜨는 이야기 상자에서만 보였어요.
     다 모은 별자리를 다시 보거나, 앞으로 모을 별자리가 몇 개 남았는지 알 수가 없었어요.
   - 도감 맨 끝에 '⭐ 별자리' 탭(소원을 한 번이라도 빈 뒤 나타나요): 별자리 5개를 별자리 카드로 보여 줘요.
     · 다 모은 별자리: 별이 모두 켜진 그림 + ✅ + 그 별자리 이야기(북극성 찾기, 견우·직녀 등)
     · 모으는 중인 별자리: 켜진 별만 반짝 + 'n/m · 별 k개 더'
     · 아직 안 열린 별자리: 흐린 점만 + 🔒 '앞 별자리를 다 모으면 열려요'
     · 맨 위 안내 상자: 모은 별자리 n/5, 켠 별 n/27 막대, 오늘이 유성우 밤인지, '🌙 밤하늘 보러 가기' 버튼(다 모으기 전까지).
   - 카드를 누르면 그 별자리 그림이 크게 열려요(별자리 이야기·차례). 별자리 박사 업적 칸도 함께.
   - 저장: 형식 v13 그대로. save.trk.con1102를 읽기만 해요(탭을 열어도 저장 안 함).
*/
const CN1104={opened:0,big:null,force:false,err:null};
function cnErr1104(e){if(!CN1104.err){CN1104.err=String(e&&e.stack||e);console.warn('con1104',e);}}
/* 읽기만: 별자리마다 상태 */
function cnState1104(){const n=conNow1102();const total=CON1102.reduce((a,c)=>a+c.pts.length,0);let lit=0;
  const L=CON1102.map((c,k)=>{const st=k<n.i?'done':k===n.i?'now':'lock';const l=st==='done'?c.pts.length:st==='now'?n.s:0;lit+=l;return{k,c,st,lit:l,m:c.pts.length};});
  return{L,done:n.i,lit,total,wish:metN1101(),sh:(()=>{try{return shToday1102();}catch(e){return false;}})(),all:n.i>=CON1102.length};}
function cnShow1104(){try{return CN1104.force||metN1101()>0||conNow1102().i>0||conNow1102().s>0;}catch(e){return false;}}
function cnTab1104(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="con1104"]')||!cnShow1104())return;const s=cnState1104();
  tb.insertAdjacentHTML('beforeend',`<button data-r="con1104" class="cnT${dexReg==='con1104'?' on':''}">⭐ 별자리<small>${s.done}/${CON1102.length}</small></button>`);}
/* 큰 그림: 줄은 켜진 별끼리만, 안 열린 별자리는 흐린 점만 */
function cnSvg1104(c,lit,lock){const P=c.pts;let h=`<svg viewBox="-2 -2 94 56" aria-hidden="true">`;
  if(!lock)for(const [a,b] of c.ln){const on=a<lit&&b<lit;h+=`<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" class="${on?'on':''}"/>`;}
  P.forEach((p,k)=>{h+=`<circle cx="${p[0]}" cy="${p[1]}" r="${k<lit?3.4:2.2}" class="${k<lit?'on':''}"/>`;});return h+'</svg>';}
function cnCard1104(x){const nm=x.c.nm;
  if(x.st==='done')return `<button class="cnC1104 done" data-cn1104="${x.k}">${cnSvg1104(x.c,x.m)}<b>✅ ${nm}</b><small>별 ${x.m}개 다 모았어요</small></button>`;
  if(x.st==='now')return `<button class="cnC1104 now" data-cn1104="${x.k}">${cnSvg1104(x.c,x.lit)}<b>⭐ ${nm} ${x.lit}/${x.m}</b><small>별 ${x.m-x.lit}개 더 모으면 완성</small></button>`;
  return `<button class="cnC1104 lock" data-cn1104="${x.k}">${cnSvg1104(x.c,0,true)}<b>🔒 ${nm}</b><small>앞 별자리를 다 모으면 열려요</small></button>`;}
function renderCon1104(base){try{
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('con1104on');document.body.classList.remove('qz187on','ph184on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));cnTab1104();const tb=$('#dTabs').querySelector('[data-r="con1104"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=cnState1104(),a=typeof ACH_BY!=='undefined'&&ACH_BY.con5;
  const how=s.all?'별자리를 모두 모았어요! 별똥별에 소원은 계속 빌 수 있어요(하루 10번 선물).'
    :`밤에 하늘을 올려다보면 별똥별이 지나가요. 소원을 빌 때마다(선물 받는 하루 10번 안) 별이 하나씩 켜지고, 별자리를 다 켜면 🪙${CON1102RW.c} ✨${CON1102RW.s}.`;
  let h=`<div class="cnIntro">⭐ 별자리 수첩 · 모은 별자리 ${s.done}/${CON1102.length} · 켠 별 ${s.lit}/${s.total}<small>${how}${s.all?'':s.sh?' 🌠 오늘 밤은 유성우! 별똥별이 자주 와요.':s.wish>=3?' 사흘에 한 번쯤 유성우 밤이 와요.':' 소원을 3번 넘게 빌면 가끔 유성우 밤이 와요.'}</small>
  <div class="cnBar"><i style="width:${Math.round(s.lit/s.total*100)}%"></i></div>
  <div class="cnMs"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 별자리 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span>${s.all?'':`<button data-cn1104go="1">🌙 밤하늘 보러 가기</button>`}</div></div>`;
  h+=`<div class="cnG1104">${s.L.map(cnCard1104).join('')}</div>`;
  if(CN1104.big!=null&&s.L[CN1104.big]){const x=s.L[CN1104.big];
    h+=`<div class="cnBig1104 ${x.st}" data-cnbig="${x.k}">${cnSvg1104(x.c,x.st==='done'?x.m:x.lit,x.st==='lock')}<div><b>${x.st==='lock'?'🔒 ':'⭐ '}${x.c.nm} <small>${x.k+1}번째 별자리 · 별 ${x.m}개</small></b>
      <p>${x.st==='done'?'💫 '+x.c.f:x.st==='now'?`지금 모으는 별자리예요. 별 ${x.lit}개 켰어요! 다 켜면 이야기를 들려줘요.`:'앞 별자리를 다 모으면 이 별자리에 별이 켜지기 시작해요.'}</p>
      <button data-cnx1104="1">닫기</button></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 별자리 ${s.done}/${CON1102.length} · 켠 별 ${s.lit}/${s.total} · 소원 ${s.wish}번`;
  CN1104.opened++;}catch(e){cnErr1104(e);}}
{const _rd1104=renderDex;renderDex=function(){document.body.classList.toggle('con1104on',dexReg==='con1104');if(dexReg==='con1104'){renderCon1104(_rd1104);return;}
  _rd1104.apply(this,arguments);try{cnTab1104();}catch(e){cnErr1104(e);}};}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='con1104')return;const t=e.target;try{
  const g=t.closest('button[data-cn1104go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}closeDex();goGo1300('night1101');return;}
  const x=t.closest('button[data-cnx1104]');if(x){e.stopPropagation();CN1104.big=null;renderDex();return;}
  const c=t.closest('button[data-cn1104]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.cn1104;CN1104.big=CN1104.big===k?null:k;renderDex();
    /* 크게 보기는 카드 아래에 생겨요 → 바로·다음 화면·0.3초 뒤 세 번 보이게(느린 폰에서 rAF 한 번으론 안 닿았음, v1.104.1) */
    const sc=()=>{try{const b=document.querySelector('.cnBig1104');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){cnErr1104(err);}});
function openCon1104(){try{bagP.classList.remove('open');}catch(e){}CN1104.big=null;dexReg='con1104';openDex();try{tabShow1350();}catch(e){}}
/* 별자리를 완성하면 '📖 수첩' 버튼이 이야기 상자에 잠깐 */
{const _cb1104=conBox1102;conBox1102=function(r){const o=_cb1104.apply(this,arguments);try{const el=document.querySelector('#wish1101 .con1102');
  if(el&&r&&r.fin&&!el.querySelector('[data-cnopen1104]'))el.insertAdjacentHTML('beforeend','<button data-cnopen1104="1">📖 별자리 수첩</button>');}catch(e){cnErr1104(e);}return o;};}
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button[data-cnopen1104]');if(!b)return;e.stopPropagation();e.preventDefault();
  try{sfx('tap');}catch(_){}try{document.getElementById('wish1101').classList.remove('fact');}catch(_){}openCon1104();},true);
/* 길잡이: 별자리 목표 옆에 다 모은 별자리가 있으면 수첩으로 */
{const _gg1104=goGo1300;goGo1300=function(go){if(go==='dex:con1104'){$('#quest').classList.remove('on');G1300.go++;openCon1104();return;}return _gg1104.apply(this,arguments);};}
{const _g1104=goals1300;goals1300=function(){const G=_g1104.apply(this,arguments);try{const s=cnState1104();
  if(s.done>0&&!s.all&&!G.some(g=>g.k==='cnbook1104')){G.push({k:'cnbook1104',t:`📖 별자리 수첩 ${s.done}/${CON1102.length}`,sub:'모은 별자리 그림과 이야기를 다시 볼 수 있어요',r:s.done/CON1102.length,rw:'',btn:'수첩',go:'dex:con1104'});G1300.last=G;}}
  catch(e){cnErr1104(e);}return G;};}

if(window.__dbg){try{Object.defineProperties(window.__dbg,{CN1104:{get:()=>CN1104,configurable:true},cnState1104:{value:cnState1104,configurable:true},
  openCon1104:{value:openCon1104,configurable:true},renderDex1104:{value:()=>renderDex(),configurable:true},goals1104:{value:()=>goals1300(),configurable:true},
  goGo1104:{value:g=>goGo1300(g),configurable:true},closeDex1104:{value:()=>closeDex(),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="cn1104s">
#dTabs button.cnT{background:linear-gradient(135deg,#1c2366,#3a4aa8);color:#fff6c8}#dTabs button.cnT.on{outline:3px solid #ffe9a0}
body.con1104on .dfl,body.con1104on .fl120,body.con1104on .sl126{display:none!important}
body .cnIntro{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#141a52,#33408f)!important;grid-column:1/-1}
body .cnIntro small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.92!important;margin-top:4px!important}
body .cnIntro .cnBar{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .cnIntro .cnBar i{display:block;height:100%;background:linear-gradient(90deg,#fff6c8,#ffd54a);border-radius:99px}
body .cnIntro .cnMs{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .cnIntro .cnMs span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .cnIntro .cnMs span.ok{background:#fff6c8;color:#5a4a10}body .cnIntro .cnMs span b{display:block;font-size:12px;opacity:.9}
body .cnIntro .cnMs button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#2a2460;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
.cnG1104{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:8px;grid-column:1/-1}
.cnC1104{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:8px 6px 10px;background:linear-gradient(180deg,#10153f,#252f78);color:#fff6c8;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.25);cursor:pointer}
.cnC1104 svg,.cnBig1104 svg{width:100%;max-width:150px;height:auto;aspect-ratio:94/56;overflow:visible}
.cnC1104 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#cfd6ff}
.cnC1104.done{background:linear-gradient(180deg,#1b1f5a,#4a3f9a)}.cnC1104.done b{color:#ffe14d}
.cnC1104.now{outline:3px solid #ffe9a0;outline-offset:-3px}
.cnC1104.lock{background:linear-gradient(180deg,#22263e,#363b5a);color:#aab0d0}.cnC1104.lock small{color:#9aa0c0}
.cnC1104 line,.cnBig1104 line{stroke:#5a64b0;stroke-width:1;stroke-dasharray:2 2}
.cnC1104 line.on,.cnBig1104 line.on{stroke:#ffe9a0;stroke-width:1.6;stroke-dasharray:none}
.cnC1104 circle,.cnBig1104 circle{fill:#4e548a}.cnC1104 circle.on,.cnBig1104 circle.on{fill:#fff6c8;filter:drop-shadow(0 0 2px #ffe680)}
.cnBig1104{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#0d1040,#2a3384);color:#fff6c8;margin-top:8px}
.cnBig1104 svg{flex:0 0 42%;max-width:240px}.cnBig1104>div{flex:1 1 auto;min-width:0}
.cnBig1104 b{font:17px/1.3 'Jua',sans-serif}.cnBig1104 b small{display:block;font:13px 'Gowun Dodum',sans-serif;color:#cfd6ff}
.cnBig1104 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif;color:#fff}
.cnBig1104 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#fff6c8;color:#2a2460;font:15px 'Jua',sans-serif}
#wish1101 .con1102 button[data-cnopen1104]{flex:0 0 auto;min-height:44px;border:0;border-radius:var(--r-pill,99px);padding:0 12px;background:#ffe14d;color:#2a2460;font:14px 'Jua',sans-serif;pointer-events:auto}
@media (max-height:500px){
body .cnIntro{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .cnIntro::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-cnIntro) .cnIntro small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-cnIntro) .cnIntro .cnBar{display:none}
body.ibo-cnIntro .cnIntro::after{content:'▴'}
.cnG1104{grid-template-columns:repeat(5,minmax(0,1fr))}.cnC1104{padding:6px 4px 8px;font-size:14px}.cnC1104 svg{max-width:112px}.cnC1104 small{font-size:12px}
}
@media (max-width:520px){.cnG1104{grid-template-columns:repeat(2,minmax(0,1fr))}.cnBig1104{flex-direction:column;align-items:stretch}.cnBig1104 svg{max-width:none}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.cnIntro'))return;document.body.classList.toggle('ibo-cnIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
