/* ================= v1.118 물의 주인 수첩 (🏆 v1.117 물의 주인 낚시 이어서, C4) =================
   - v1.117에서 연못마다 '물의 주인'을 낚을 수 있게 했지만, 낚은 기록은 잡았다 카드와 토스트로 잠깐만 보였어요.
     어느 지역 주인을 낚았는지, 아직 못 낚은 곳은 어디인지 다시 볼 곳이 없었어요(업적 '3곳'만).
   - 도감 맨 끝에 '🏆 물의 주인' 탭(물의 주인을 한 번이라도 낚은 뒤 나타나요): 연못이 있는 지역마다 카드 한 장.
     · 낚은 곳: 지역 깃발·이름 + 물고기 그림(그 물고기 색) + 이름 + 최고 기록(cm/m) + 낚은 횟수, 오늘 낚았으면 ✅ 오늘
     · 못 낚은 곳: 까만 그림자 + ❓ + 힌트(몸길이 n이 넘는 큰 물고기)
     · 맨 위 안내 상자: 낚은 곳 n/m 막대, 모두 n번, 가장 큰 주인, 지금 연못 상태(그림자 있음 / 오늘 낚음 / 바다라 없음),
       그림자가 있으면 '🐟 그림자 보기' 버튼, 업적 칸(물의 주인 낚시꾼 3곳·새 업적 물의 주인 박사 8곳).
   - 카드를 누르면 크게 보기(그림·이야기·최고 기록·낚은 횟수·처음/마지막 낚은 날). 길잡이 '📖 물의 주인 수첩 n/m'.
   - 저장: 형식 v13 그대로. save.trk.bs1117.r[지역]에 '처음 낚은 날' f를 낚을 때만 채워요(옛 기록은 그대로, 처음 날만 비어요).
     탭을 열어도 저장 안 해요.
*/
const BM1118={opened:0,big:null,force:false,err:null,n:{go:0,open:0}};
function bmErr1118(e){if(!BM1118.err){BM1118.err=String(e&&e.stack||e).slice(0,400);console.warn('bm1118',e);}}
function bmHex1118(c){return '#'+((+c||0)>>>0).toString(16).padStart(6,'0').slice(-6);}
function bmFmt1118(cm){cm=+cm||0;return cm>=100?(cm/100).toFixed(2)+'m':cm.toFixed(cm>=10?0:1)+'cm';}
function bmFmtD1118(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
/* 연못이 있는 지역(바다 빼고) */
function bmRegs1118(){try{return Object.keys(REGIONS).filter(id=>id!=='ocean'&&REGIONS[id]&&REGIONS[id].pond);}catch(e){bmErr1118(e);return [];}}
/* 그 지역의 물의 주인 후보(가장 큰 물고기, 시간 무관) — bsPickSp1117와 같은 순서·같은 비교 */
function bmSpFor1118(rid){try{const seen=new Set();let b=null;const add=s=>{if(!s||seen.has(s.id))return;if(s.grp!==3||s.mode!=='swim'||s.myth||s.rift||s.model!=='fish')return;seen.add(s.id);if(!b||(+s.max||0)>(+b.max||0))b=s;};
  for(const s of SPECIES)if(s.reg===rid&&!s.surf)add(s);try{for(const id of deepIds1120(rid))add(SPI[id]);}catch(e){}return b;}catch(e){bmErr1118(e);return null;}}
/* 처음 낚은 날: 낚을 때만 채움(원래 함수가 지역 기록을 새 객체로 바꾸므로 앞 값을 기억해 둠) */
{const _bg1118=bsGot1117;bsGot1117=function(o){let rid=null,f=null;try{rid=REG&&REG.id||BS1117.reg||'?';const r=bsRec1117();f=r&&r.r&&r.r[rid]&&r.r[rid].f||null;}catch(e){}
  const out=_bg1118.apply(this,arguments);
  try{const r=bsRec1117();if(r&&r.r&&r.r[rid]){r.r[rid].f=f||r.r[rid].d||dstr();persist();}}catch(e){bmErr1118(e);}return out;};}
/* 읽기만 */
function bmState1118(){const rec=bsRec1117()||{},R=rec.r&&typeof rec.r==='object'?rec.r:{},td=dstr();
  const L=bmRegs1118().map(id=>{const x=R[id]||null,sp=x&&SPI[x.id]||bmSpFor1118(id),G=REGIONS[id]||{};
    return {id,nm:G.name||id,flag:G.flag||'',sp,known:!!x,cm:x?+x.cm||0:0,n:x?+x.n||0:0,d:x&&x.d||null,f:x&&x.f||null,today:!!(x&&x.d===td)};});
  let best=null;for(const x of L)if(x.known&&(!best||x.cm>best.cm))best=x;
  const cur=REG&&REG.id||'';let st='none';try{if(cur==='ocean'||(typeof SEA!=='undefined'&&SEA.on))st='sea';else if(!REG||!REG.pond||!L.some(x=>x.id===cur))st='nopond';else if(bsDoneToday1117(cur))st='done';else if(BS1117.on&&BS1117.reg===cur&&bsPlaceOk1117())st='shadow';else st='wait';}catch(e){}
  const k=L.filter(x=>x.known).length;return {L,kinds:k,M:L.length,N:+rec.N||0,best,cur,st,all:L.length>0&&k===L.length};}
function bmShow1118(){try{return BM1118.force||bsRegs1117()>0;}catch(e){return false;}}
function bmTab1118(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="bm1118"]')||!bmShow1118())return;const s=bmState1118();
  tb.insertAdjacentHTML('beforeend',`<button data-r="bm1118" class="bmT1118${dexReg==='bm1118'?' on':''}">🏆 물의 주인<small>${s.kinds}/${s.M}</small></button>`);}
/* 물고기 그림(옆모습 SVG, 그 물고기 색). 못 낚은 곳은 그림자 */
function bmSvg1118(sp,known){const c=sp&&sp.c||{},bd=known?bmHex1118(c.body!=null?c.body:0x8a9aa8):'#2f3a44',bk=known?bmHex1118(c.back!=null?c.back:0x5a6a78):'#26303a',fn=known?bmHex1118(c.fin!=null?c.fin:0x7a8a98):'#26303a';
  const long=sp&&/eel|장어|gar|pike|lungfish|폐어/i.test((sp.id||'')+(sp.name||''));const ry=long?9:15;
  let g=`<ellipse cx="50" cy="70" rx="38" ry="4" fill="${known?'#4aa3d8':'#1d2730'}" opacity=".45"/>`;
  g+=`<path d="M80 40 L96 ${40-ry} L92 40 L96 ${40+ry} Z" fill="${fn}"/>`;
  g+=`<path d="M38 ${40-ry} Q48 ${40-ry-10} 58 ${40-ry+1} Z" fill="${fn}"/><path d="M44 ${40+ry-2} Q50 ${40+ry+8} 56 ${40+ry-1} Z" fill="${fn}"/>`;
  g+=`<ellipse cx="48" cy="40" rx="36" ry="${ry}" fill="${bd}"/>`;
  if(known)g+=`<path d="M14 ${40-2} Q48 ${40-ry-4} 82 ${40-2} Q48 ${40-ry*0.45} 14 ${40-2} Z" fill="${bk}" opacity=".9"/><circle cx="24" cy="${40-ry*0.25}" r="3.2" fill="#fff"/><circle cx="23.4" cy="${40-ry*0.25}" r="1.8" fill="#123"/><path d="M33 ${40-ry*0.6} Q37 40 33 ${40+ry*0.6}" stroke="${bk}" stroke-width="1.6" fill="none" opacity=".8"/>`;
  else g+=`<text x="50" y="47" text-anchor="middle" font-size="20" fill="#9fb4c4" font-family="Jua,sans-serif">?</text>`;
  return `<svg viewBox="0 0 100 80" aria-hidden="true">${g}</svg>`;}
function bmHint1118(x){return x.sp?`몸길이 ${bmFmt1118(x.sp.max)}가 넘는 큰 물고기`:'커다란 물고기';}
function bmCard1118(x,i){
  if(x.known)return `<button class="bmC1118 ok${x.today?' td':''}" data-bm1118="${i}"><i>${x.nm}</i>${bmSvg1118(x.sp,true)}<b>${x.sp?x.sp.name:'물의 주인'}</b><small>🏆 ${bmFmt1118(x.cm)} · ${x.n}번${x.today?' · <em>✅ 오늘</em>':''}</small></button>`;
  return `<button class="bmC1118 no" data-bm1118="${i}"><i>${x.nm}</i>${bmSvg1118(x.sp,false)}<b>❓ 아직 못 낚았어요</b><small>${bmHint1118(x)}</small></button>`;}
function bmNow1118(s){const nm=(REGIONS[s.cur]||{}).name||'이곳';
  return s.st==='shadow'?`🐟 지금 ${nm} 연못에 커다란 그림자가 있어요! 그림자 근처로 찌를 던져요.`
    :s.st==='done'?`✅ 오늘 ${nm} 연못의 주인은 낚았어요. 내일 또 새 주인이 나타나요. 다른 지역 연못에도 가 봐요.`
    :s.st==='sea'?'🌊 바다에는 물의 주인이 없어요. 연못이 있는 지역에서 찾아봐요.'
    :s.st==='nopond'?'연못이 있는 지역에 가면 커다란 그림자가 보여요.'
    :`${nm} 연못 가까이 가면 커다란 그림자가 보여요(낮·밤 모두).`;}
function renderBm1118(base){try{
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('bm1118on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));bmTab1118();const tb=$('#dTabs').querySelector('[data-r="bm1118"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=bmState1118(),a3=typeof ACH_BY!=='undefined'&&ACH_BY.bs3,a8=typeof ACH_BY!=='undefined'&&ACH_BY.bs8;
  const best=s.best?` · 가장 큰 주인 ${s.best.sp?s.best.sp.name:''} ${bmFmt1118(s.best.cm)}(${s.best.nm})`:'';
  let h=`<div class="bmIntro">🏆 물의 주인 수첩 · 낚은 곳 ${s.kinds}/${s.M} · 모두 ${s.N}번<small>${bmNow1118(s)}${best}</small>
  <div class="bmBar"><i style="width:${s.M?Math.round(s.kinds/s.M*100):0}%"></i></div>
  <div class="bmMs"><span class="${s.kinds>=3?'ok':''}">${s.kinds>=3?'✅':'🎁'} 낚시꾼 ${Math.min(s.kinds,3)}/3<b>${a3?rwTxt(a3.rw||{}):''}</b></span><span class="${s.kinds>=8?'ok':''}">${s.kinds>=8?'✅':'🎁'} 박사 ${Math.min(s.kinds,8)}/8<b>${a8?rwTxt(a8.rw||{}):''}${a8&&a8.ti?' · 칭호':''}</b></span>${s.st==='shadow'?'<button data-bm1118go="1">🐟 그림자 보기</button>':''}</div></div>`;
  h+=`<div class="bmG1118">${s.L.map(bmCard1118).join('')}</div>`;
  if(BM1118.big!=null&&s.L[BM1118.big]){const x=s.L[BM1118.big];
    h+=`<div class="bmBig1118 ${x.known?'ok':'no'}" data-bmbig="${BM1118.big}">${bmSvg1118(x.sp,x.known)}<div><b>${x.known?'🏆 '+(x.sp?x.sp.name:'물의 주인'):'❓ 아직 못 낚은 주인'}<small>${x.nm} 연못${x.flag?` (${x.flag})`:''}${x.known?` · 최고 기록 ${bmFmt1118(x.cm)} · ${x.n}번 낚음${x.f?` · 처음 ${bmFmtD1118(x.f)}`:''}${x.d?` · 마지막 ${bmFmtD1118(x.d)}`:''}`:` · 힌트: ${bmHint1118(x)}`}</small></b>
      <p>${x.known?((x.sp&&x.sp.fact)||'')+(x.today?' 오늘은 이미 낚았어요. 내일 또 새 주인이 나타나요.':''):'이 지역 연못에 가면 커다란 그림자가 돌아다녀요. 그림자 근처로 찌를 던지면 물의 주인이 걸려요.'}</p>
      <button data-bmx1118="1">닫기</button></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 물의 주인 ${s.kinds}/${s.M} · 모두 ${s.N}번`;
  BM1118.opened++;}catch(e){bmErr1118(e);}}
{const _rd1118=renderDex;renderDex=function(){document.body.classList.toggle('bm1118on',dexReg==='bm1118');if(dexReg==='bm1118'){renderBm1118(_rd1118);return;}
  _rd1118.apply(this,arguments);try{bmTab1118();}catch(e){bmErr1118(e);}};}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='bm1118')return;const t=e.target;try{
  const g=t.closest('button[data-bm1118go]');if(g){e.stopPropagation();try{sfx('tap');}catch(_){}BM1118.n.go++;closeDex();goGo1300('bs1117');return;}
  const x=t.closest('button[data-bmx1118]');if(x){e.stopPropagation();BM1118.big=null;renderDex();return;}
  const c=t.closest('button[data-bm1118]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.bm1118;BM1118.big=BM1118.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.bmBig1118');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){bmErr1118(err);}});
function openBm1118(){try{bagP.classList.remove('open');}catch(e){}BM1118.big=null;BM1118.n.open++;dexReg='bm1118';openDex();try{tabShow1350();}catch(e){}}
/* 업적·길잡이 */
A13('bs8',3,'물의 주인 박사','서로 다른 8곳의 연못에서 물의 주인 낚기',()=>bsRegs1117(),8,{c:300,s:10},'물의 주인 박사');
{const _gg1118=goGo1300;goGo1300=function(go){if(go==='dex:bm1118'){$('#quest').classList.remove('on');G1300.go++;openBm1118();return;}return _gg1118.apply(this,arguments);};}
{const _g1118=goals1300;goals1300=function(){const G=_g1118.apply(this,arguments);try{const s=bmState1118();
  if(s.kinds>0&&!s.all&&!G.some(g=>g.k==='bmbook1118')){const it={k:'bmbook1118',t:`📖 물의 주인 수첩 ${s.kinds}/${s.M}`,sub:'낚은 물의 주인 기록과 아직 못 낚은 연못 힌트를 볼 수 있어요',r:s.kinds/s.M,rw:'',btn:'수첩',go:'dex:bm1118'};
    const j=G.findIndex(g=>g.k==='bs1117');if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){bmErr1118(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{BM1118:{get:()=>BM1118,configurable:true},bmState1118:{value:bmState1118,configurable:true},bmSpFor1118:{value:bmSpFor1118,configurable:true},
  openBm1118:{value:openBm1118,configurable:true},renderDex1118:{value:()=>renderDex(),configurable:true},goals1118:{value:()=>goals1300(),configurable:true},
  goGo1118:{value:g=>goGo1300(g),configurable:true},closeDex1118:{value:()=>closeDex(),configurable:true},bsGot1118:{value:o=>bsGot1117(o),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="bm1118s">
#dTabs button.bmT1118{background:linear-gradient(135deg,#0b4f7a,#1f8ac0);color:#eaf8ff}#dTabs button.bmT1118.on{outline:3px solid #ffd95a}
body.bm1118on .dfl,body.bm1118on .fl120,body.bm1118on .sl126{display:none!important}
body .bmIntro{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#0a3a5c,#1b77a8)!important;grid-column:1/-1}
body .bmIntro small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .bmIntro .bmBar{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .bmIntro .bmBar i{display:block;height:100%;background:linear-gradient(90deg,#fff0a8,#ffc23a);border-radius:99px}
body .bmIntro .bmMs{display:flex;gap:6px;flex-wrap:wrap;align-items:stretch}
body .bmIntro .bmMs span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .bmIntro .bmMs span.ok{background:#fff3d0;color:#5a3a10}body .bmIntro .bmMs span b{display:block;font-size:12px;opacity:.9}
body .bmIntro .bmMs button{flex:1 1 0;min-width:140px;min-height:48px;border:0;border-radius:var(--r-sm,12px);background:#ffe14d;color:#4a2a10;font:15px 'Jua',sans-serif;box-shadow:0 3px 0 #b89a20}
.bmG1118{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;grid-column:1/-1}
.bmC1118{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;border-radius:var(--r-lg,18px);padding:6px 6px 10px;background:linear-gradient(180deg,#eef9ff,#cfeaf8);color:#0c3550;font:15px/1.25 'Jua',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18);cursor:pointer;min-width:0}
.bmC1118>i{font-style:normal;font:12.5px/1.3 'Jua',sans-serif;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.bmC1118 svg,.bmBig1118 svg{width:100%;max-width:120px;height:auto;aspect-ratio:100/80}
.bmC1118 b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bmC1118 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;color:#2d5a78;text-align:center}
.bmC1118 em,.bmBig1118 em{font-style:normal;color:#1a8a3a;font-family:'Jua',sans-serif}
.bmC1118.td{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #ffc23a}
.bmC1118.no{background:linear-gradient(180deg,#3a4b58,#26323c);color:#dbe8f2}.bmC1118.no small{color:#b7c9d6}
.bmBig1118{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;background:linear-gradient(135deg,#eef9ff,#bfe2f5);color:#0a3350;margin-top:8px}
.bmBig1118.no{background:linear-gradient(135deg,#34444f,#1f2a33);color:#eaf3fa}
.bmBig1118 svg{flex:0 0 36%;max-width:200px}.bmBig1118>div{flex:1 1 auto;min-width:0}
.bmBig1118 b{font:17px/1.3 'Jua',sans-serif}.bmBig1118 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.bmBig1118 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.bmBig1118 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#1b77a8;color:#fff;font:15px 'Jua',sans-serif}
@media (max-height:500px){
body .bmIntro{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .bmIntro::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-bmIntro) .bmIntro small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-bmIntro) .bmIntro .bmBar{display:none}
body.ibo-bmIntro .bmIntro::after{content:'▴'}
.bmG1118{grid-template-columns:repeat(6,minmax(0,1fr))}.bmC1118{padding:4px 4px 8px;font-size:14px}.bmC1118 svg{max-width:84px}.bmC1118 small{font-size:11.5px}
}
@media (max-width:520px){.bmG1118{grid-template-columns:repeat(2,minmax(0,1fr))}.bmBig1118{flex-direction:column;align-items:stretch}.bmBig1118 svg{max-width:none;max-height:160px}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.bmIntro'))return;document.body.classList.toggle('ibo-bmIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
