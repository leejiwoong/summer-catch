/* ================= v1.132 곤충 노래 수첩 (🎵 v1.128 매미 소리·v1.131 귀뚜라미 소리 이어서, C4) =================
   - v1.128(낮 매미)·v1.131(밤 귀뚜라미·여치·웨타)에서 곤충 노래를 따라가게 했지만, 들은 노래를 다시 들어 보거나
     어떤 노래를 아직 못 들었는지 볼 곳이 없었어요.
   - 도감 맨 끝에 '🎵 노래' 탭(곤충 노래를 한 번이라도 들은 뒤 나타나요): 6칸(낮 매미 3 + 밤 노래 곤충 3).
     · 들은 노래: '소리 모양'(언제 짧게·길게, 높게·낮게 우는지 막대로) + 이름 + '▶ 들어 보기'(그 노래를 다시 들려줘요, 소리 끄면 막대만 움직여요)
     · 소리를 따라가 찾은 노래: ✅ 찾은 수
     · 아직 못 들은 칸: 까만 그림자 + ❓ + 언제·어디서 들리는지 힌트
     · 맨 위 안내 상자: 들은 노래 n/6 막대, 소리 따라 찾은 수, 지금 들을 수 있는 노래(낮=매미, 밤=귀뚜라미), 곤충 노래 박사 업적 칸.
   - 카드를 누르면 크게 보기(소리 모양·이야기·처음 들은 날·찾은 수·처음 찾은 날).
   - 업적 '곤충 노래 박사'(6가지 노래 모두 듣기, 🪙100 ✨3). 길잡이 '📖 노래 수첩 n/6'.
   - 저장: 형식 v13 그대로. save.trk.sn1132{h:{노래:처음 들은 날}, f:{노래:처음 찾은 날}, c:{노래:찾은 수}}를 v1.132부터 채워요
     (옛 기록은 그대로, 칸만 비어요). 탭을 열어도, 들어 보기를 눌러도 저장 안 해요.
*/
const SN1132={big:null,force:false,err:null,playT:{},n:{heard:0,found:0,play:0,mute:0,open:0}};
/* 소리 모양: [시작 초, 길이 초, 높이(Hz)] — v1.128 sgSing1128 / v1.131 crSing1131 과 같은 박자 */
const SNK1132=[
  {id:'cham',g:'sg',nm:'참매미',w:'맴맴맴~',day:1,hint:'☀️ 낮 · 숲 지역 나무 쪽에서 들려요',
    seg:[[0,.26,2800],[.36,.26,2800],[.72,.26,2800],[1.08,.26,2800],[1.44,.7,2700]],
    fact:'참매미는 “맴맴맴~ 매앰” 하고 울어요. 수컷만 울고, 배 속 얇은 막을 아주 빨리 떨어서 큰 소리를 내요. 한여름 아침에 많이 울어요.'},
  {id:'mal',g:'sg',nm:'말매미',w:'차르르르~',day:1,hint:'☀️ 낮 · 숲 나무 쪽 · 더운 한낮에 길게 울어요',
    seg:[[0,.55,3200],[.6,.55,3200],[1.2,.55,3200]],
    fact:'말매미는 우리나라에서 가장 큰 매미예요. “차르르르~” 길게 울고, 더운 한낮에 여럿이 같이 울어서 아주 시끄러워요.'},
  {id:'ae',g:'sg',nm:'애매미',w:'쓰름쓰름~',day:1,hint:'☀️ 낮 · 숲 나무 쪽 · 높고 낮은 소리가 번갈아요',
    seg:[[0,.16,3900],[.19,.18,3400],[.42,.16,3900],[.61,.18,3400],[.84,.16,3900],[1.03,.18,3400],[1.26,.16,3900],[1.45,.18,3400]],
    fact:'애매미는 작고 날씬한 매미예요. “쓰름쓰름~” 하고 높은 소리와 낮은 소리를 번갈아 내서 노래 모양이 재미있어요.'},
  {id:'cricket',g:'cr',nm:'왕귀뚜라미',w:'귀뚤귀뚤~',day:0,hint:'🌙 밤 · 한국 풀밭·물가에서 들려요',
    seg:[0,1,2].flatMap(g=>[0,1,2,3].map(i=>[g*.42+i*.062,.035,4500])),
    fact:'왕귀뚜라미 수컷은 한쪽 날개의 톱니 줄을 다른 날개로 긁어서 “귀뚤귀뚤~” 노래해요. 날씨가 더울수록 노래가 빨라져요.'},
  {id:'indkaty',g:'cr',nm:'인도여치',w:'찌르르르~',day:0,hint:'🌙 밤 · 인도 풀밭에서 들려요(낮에도 가끔)',
    seg:[[0,1.0,5100]],
    fact:'여치 무리는 날개를 비벼 “찌르르르~” 높고 긴 소리를 내요. 소리를 듣는 귀가 앞다리에 있어요!'},
  {id:'weta',g:'cr',nm:'자이언트웨타',w:'사각사각~',day:0,hint:'🌙 밤 · 뉴질랜드 숲·풀밭에서 들려요(아주 드물어요)',
    seg:[[0,.16,2000],[.3,.16,2000],[.6,.16,2000]],
    fact:'자이언트웨타는 뉴질랜드에 사는 아주 크고 무거운 곤충이에요. 놀라면 뒷다리를 몸에 긁어 “사각사각” 소리를 내요.'}];
const SNI1132={};SNK1132.forEach((K,i)=>{SNI1132[K.id]=K;K.i=i;try{const sp=typeof SPI!=='undefined'&&SPI[K.id];if(sp&&sp.name)K.nm=sp.name;}catch(e){}});
const SN_RW1132={c:100,s:3};
function snErr1132(e){if(!SN1132.err){SN1132.err=String(e&&e.stack||e);console.warn('sn1132',e);}}
function snRec1132(){return save.trk&&save.trk.sn1132||null;}
function snObj1132(){save.trk=save.trk||{};let o=save.trk.sn1132;if(!o||typeof o!=='object')o=save.trk.sn1132={};for(const k of ['h','f','c'])if(!o[k]||typeof o[k]!=='object')o[k]={};return o;}
function snHeardN1132(){const r=snRec1132();return r&&r.h?SNK1132.filter(K=>r.h[K.id]).length:0;}
function snFoundN1132(){const r=snRec1132();let n=0;if(r&&r.c)for(const K of SNK1132)n+=(+r.c[K.id]||0);return n;}
/* 들었을 때(노래가 울린 순간) — 처음 들은 날만 채우고, 처음일 때만 바로 저장 */
function snHeard1132(id){try{if(!SNI1132[id])return;const o=snObj1132();if(o.h[id])return;o.h[id]=dstr();SN1132.n.heard++;try{persist();}catch(e){}
  try{achSoon();}catch(e){}}catch(e){snErr1132(e);}}
function snFound1132(id){try{if(!SNI1132[id])return;const o=snObj1132();if(!o.h[id])o.h[id]=dstr();if(!o.f[id])o.f[id]=dstr();o.c[id]=(+o.c[id]||0)+1;SN1132.n.found++;try{persist();}catch(e){}}catch(e){snErr1132(e);}}
{const _cc1132=crCue1131;crCue1131=function(){const r=_cc1132.apply(this,arguments);try{if(r&&r.id)snHeard1132(r.id);}catch(e){snErr1132(e);}return r;};}
{const _sc1132=sgCue1128;sgCue1128=function(){const r=_sc1132.apply(this,arguments);try{if(r&&r.k)snHeard1132(r.k);}catch(e){snErr1132(e);}return r;};}
{const _cf1132=crFound1131;crFound1131=function(c){const id=c&&c.sp&&c.sp.id;const r=_cf1132.apply(this,arguments);try{if(r&&id)snFound1132(id);}catch(e){snErr1132(e);}return r;};}
{const _cg1132=csGet1126;csGet1126=function(s){const was=!!(s&&!s.got&&s.sg1128&&s.k&&!s.k.rare),id=was&&s.k.id;const out=_cg1132.apply(this,arguments);
  try{if(was&&s.got)snFound1132(id);}catch(e){snErr1132(e);}return out;};}
/* 읽기만 */
function snState1132(){const r=snRec1132()||{};const h=r.h||{},f=r.f||{},c=r.c||{};
  const L=SNK1132.map(K=>({K,heard:!!h[K.id],h:h[K.id]||null,f:f[K.id]||null,c:+c[K.id]||0}));
  let ocean=false;try{ocean=!!(REG&&REG.id==='ocean');}catch(e){}
  return {L,heard:L.filter(x=>x.heard).length,found:L.reduce((a,x)=>a+x.c,0),night:!!isNight,ocean,all:L.every(x=>x.heard),
    old:((save.trk&&save.trk.cr1131&&+save.trk.cr1131.N)||0)+((save.trk&&save.trk.cs1126&&+save.trk.cs1126.sf)||0)};}
function snShow1132(){try{if(SN1132.force)return true;const s=snState1132();return s.heard>0||s.old>0;}catch(e){return false;}}
function snTab1132(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="sn1132"]')||!snShow1132())return;const s=snState1132();
  tb.insertAdjacentHTML('beforeend',`<button data-r="sn1132" class="snT1132${dexReg==='sn1132'?' on':''}">🎵 노래<small>${s.heard}/${SNK1132.length}</small></button>`);}
/* 소리 모양 SVG: 가로 = 시간(0~2.2초), 막대 높이 = 소리 높이. 못 들은 칸은 그림자 */
function snSvg1132(K,known,big){const W=200,H=64,T=2.2,day=K.day;let g='';
  const bg=known?(day?'<rect width="200" height="64" rx="10" fill="#e8f6d8"/><circle cx="182" cy="13" r="7" fill="#ffd54a" opacity=".85"/>'
    :'<rect width="200" height="64" rx="10" fill="#1c2750"/><circle cx="182" cy="13" r="6" fill="#fff3c0"/><circle cx="176" cy="11" r="5" fill="#1c2750"/><circle cx="30" cy="10" r="1.2" fill="#fff"/><circle cx="96" cy="7" r="1" fill="#fff"/><circle cx="140" cy="14" r="1.1" fill="#fff"/>')
    :'<rect width="200" height="64" rx="10" fill="#34302c"/>';
  g+=`<line x1="6" y1="${H-10}" x2="${W-6}" y2="${H-10}" stroke="${known?(day?'#9ab880':'#55639a'):'#4a4540'}" stroke-width="1.5"/>`;
  const col=known?(day?'#4f8a2a':'#ffd86a'):'#4d4842';
  K.seg.forEach(([t0,len,hz],j)=>{const x=6+t0/T*(W-12),w=Math.max(2.6,len/T*(W-12)),h=Math.max(8,Math.min(40,8+(hz-1800)/3400*32)),y=H-10-h;
    g+=`<rect class="snB" style="animation-delay:${(t0).toFixed(2)}s" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(3,w/2).toFixed(1)}" fill="${col}"/>`;});
  if(!known)g+=`<text x="100" y="40" text-anchor="middle" font-size="24" fill="#cfc6b8" font-family="Jua,sans-serif">?</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="snS${big?' big':''}" aria-hidden="true">${bg}${g}</svg>`;}
function snCard1132(x,i){const K=x.K,pl=SN1132.playT[K.id]&&performance.now()<SN1132.playT[K.id];
  if(x.heard)return `<div class="snC1132 ok ${K.day?'day':'night'}${x.c?' got':''}${pl?' play':''}" data-snc="${i}"><button class="snO" data-sn1132="${i}">${snSvg1132(K,true)}<b>${K.day?'☀️':'🌙'} ${K.nm}</b><small>“${K.w}”${x.c?` · ✅ 찾음 ${x.c}번`:''}</small></button><button class="snP" data-snp1132="${i}">▶ 들어 보기</button></div>`;
  return `<div class="snC1132 no" data-snc="${i}"><button class="snO" data-sn1132="${i}">${snSvg1132(K,false)}<b>❓ 아직 못 들은 노래</b><small>${K.hint}</small></button></div>`;}
function snFmtD1132(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(d||''));return m?`${+m[2]}월 ${+m[3]}일`:String(d||'');}
/* 들어 보기: 그 노래를 가운데에서 한 번(자연 소리 설정을 따라요). 소리가 꺼져 있으면 막대만 움직이고 알려 줘요. 저장 안 해요 */
function snPlay1132(id){try{const K=SNI1132[id];if(!K)return false;SN1132.n.play++;let ok=false;
  try{if(soundOn)ok=K.g==='sg'?!!sgSing1128(id,0,1.15):!!crSing1131(id,0,1.15);}catch(e){}
  if(!ok){SN1132.n.mute++;try{toast('🔇 지금은 소리가 꺼져 있어요. 설정에서 소리·자연 소리를 켜면 노래가 들려요. 막대가 노래 모양이에요!',3.2);}catch(e){}}
  SN1132.playT[id]=performance.now()+2600;
  document.querySelectorAll(`.snC1132[data-snc="${K.i}"],.snBig1132[data-snbig="${K.i}"]`).forEach(el=>{el.classList.remove('play');void el.offsetWidth;el.classList.add('play');});
  setTimeout(()=>{try{if(performance.now()>=(SN1132.playT[id]||0)-30)document.querySelectorAll(`.snC1132[data-snc="${K.i}"],.snBig1132[data-snbig="${K.i}"]`).forEach(el=>el.classList.remove('play'));}catch(e){}},2650);
  return ok;}catch(e){snErr1132(e);return false;}}
function renderSn1132(base){try{
  const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';base();dexReg=keep;
  document.body.classList.add('sn1132on');document.body.classList.remove('qz187on','ph184on','con1104on','msh1113on','bm1118on','cs1127on');
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));snTab1132();const tb=$('#dTabs').querySelector('[data-r="sn1132"]');
  if(tb){tb.classList.add('on');requestAnimationFrame(()=>{try{tb.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}});}
  const s=snState1132(),a=typeof ACH_BY!=='undefined'&&ACH_BY.sn6,M=SNK1132.length;
  const now1=s.ocean?'🌊 바다에선 곤충 노래가 안 들려요. 숲이나 풀밭 지역으로 가 봐요.'
    :s.night?'🌙 지금은 밤이에요. 풀숲에서 귀뚜라미·여치 노래를 들어 봐요. 말풍선 쪽으로 살금살금!'
    :'☀️ 지금은 낮이에요. 숲 나무 쪽에서 매미 노래를 들어 봐요. 밤이 되면 귀뚜라미가 노래해요.';
  let h=`<div class="snIntro">🎵 노래 수첩 · 들은 노래 ${s.heard}/${M} · 소리 따라 찾음 ${s.found}번<small>${now1}</small>
  <div class="snBar"><i style="width:${Math.round(s.heard/M*100)}%"></i></div>
  <div class="snMs"><span class="${s.all?'ok':''}">${s.all?'✅':'🎁'} 곤충 노래 박사<b>${a?rwTxt(a.rw||{}):''}${a&&a.ti?' · 칭호':''}</b></span></div>
  <div class="snSafe">🔈 ▶ 들어 보기를 누르면 그 노래를 다시 들을 수 있어요. 막대는 '소리 모양'이에요: 길면 길게, 높으면 높은 소리로 울어요.</div></div>`;
  h+=`<div class="snG1132">${s.L.map(snCard1132).join('')}</div>`;
  if(SN1132.big!=null&&s.L[SN1132.big]){const x=s.L[SN1132.big],K=x.K,pl=SN1132.playT[K.id]&&performance.now()<SN1132.playT[K.id];
    const sub=x.heard?[`“${K.w}”`,x.h?`처음 들은 날 ${snFmtD1132(x.h)}`:'',x.c?`소리 따라 찾음 ${x.c}번`:'',x.f?`처음 찾은 날 ${snFmtD1132(x.f)}`:''].filter(Boolean).join(' · '):K.hint;
    h+=`<div class="snBig1132 ${x.heard?'ok':'no'} ${K.day?'day':'night'}${pl?' play':''}" data-snbig="${SN1132.big}">${snSvg1132(K,x.heard,1)}<div><b>${x.heard?(K.day?'☀️ ':'🌙 ')+K.nm:'❓ 아직 못 들은 노래'}<small>${sub}</small></b>
      <p>${x.heard?K.fact:(K.day?'낮에 숲 지역 나무 쪽에서 들려요. 노래가 들리면 말풍선 쪽으로 가 봐요.':'밤에 풀숲에서 들려요. 노래가 들리면 말풍선 쪽으로 살금살금 가 봐요.')}</p>
      <div class="snBB">${x.heard?`<button data-snp1132="${SN1132.big}">▶ 들어 보기</button>`:''}<button data-snx1132="1">닫기</button></div></div></div>`;}
  $('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 노래 ${s.heard}/${M} · 소리 따라 찾음 ${s.found}번`;
  SN1132.n.open++;}catch(e){snErr1132(e);}}
{const _rd1132=renderDex;renderDex=function(){document.body.classList.toggle('sn1132on',dexReg==='sn1132');if(dexReg==='sn1132'){renderSn1132(_rd1132);return;}
  _rd1132.apply(this,arguments);try{snTab1132();}catch(e){snErr1132(e);}};}
$('#dGrid').addEventListener('click',e=>{if(dexReg!=='sn1132')return;const t=e.target;try{
  const p=t.closest('button[data-snp1132]');if(p){e.stopPropagation();const K=SNK1132[+p.dataset.snp1132];if(K)snPlay1132(K.id);return;}
  const x=t.closest('button[data-snx1132]');if(x){e.stopPropagation();SN1132.big=null;renderDex();return;}
  const c=t.closest('button[data-sn1132]');if(c){e.stopPropagation();try{sfx('tap');}catch(_){}const k=+c.dataset.sn1132;SN1132.big=SN1132.big===k?null:k;renderDex();
    const sc=()=>{try{const b=document.querySelector('.snBig1132');if(b)b.scrollIntoView({block:'nearest'});}catch(_){}};sc();requestAnimationFrame(sc);setTimeout(sc,300);}}catch(err){snErr1132(err);}});
function openSn1132(){try{bagP.classList.remove('open');}catch(e){}SN1132.big=null;dexReg='sn1132';openDex();try{tabShow1350();}catch(e){}}
A13('sn6',3,'곤충 노래 박사','곤충 노래 6가지(매미 3·밤 노래 곤충 3) 모두 들어 보기',()=>snHeardN1132(),SNK1132.length,SN_RW1132,'곤충 노래 박사');
/* 길잡이 */
{const _gg1132=goGo1300;goGo1300=function(go){if(go==='dex:sn1132'){$('#quest').classList.remove('on');G1300.go++;openSn1132();return;}return _gg1132.apply(this,arguments);};}
{const _g1132=goals1300;goals1300=function(){const G=_g1132.apply(this,arguments);try{const s=snState1132();
  if(s.heard>0&&!s.all&&!G.some(g=>g.k==='snbook1132')){const it={k:'snbook1132',t:`📖 노래 수첩 ${s.heard}/${SNK1132.length}`,sub:'들은 곤충 노래를 다시 들어 보고, 못 들은 노래 힌트를 볼 수 있어요',r:s.heard/SNK1132.length,rw:'',btn:'수첩',go:'dex:sn1132'};
    let j=-1;for(const k of ['csbox1127','cs1126','msbook1113']){const q=G.findIndex(g=>g.k===k);if(q>=0){j=q;break;}}if(j>=0)G.splice(j+1,0,it);else G.push(it);G1300.last=G;}}catch(e){snErr1132(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{SN1132:{get:()=>SN1132,configurable:true},SNK1132:{get:()=>SNK1132,configurable:true},snState1132:{value:snState1132,configurable:true},
  openSn1132:{value:openSn1132,configurable:true},snPlay1132:{value:snPlay1132,configurable:true},snHeard1132:{value:snHeard1132,configurable:true},snFound1132:{value:snFound1132,configurable:true},
  snHeardN1132:{value:snHeardN1132,configurable:true},crCue1132:{value:o=>crCue1131(o),configurable:true},sgCue1132:{value:o=>sgCue1128(o),configurable:true},crFound1132:{value:c=>crFound1131(c),configurable:true}});}catch(e){}}

document.head.insertAdjacentHTML('beforeend',`<style id="sn1132s">
#dTabs button.snT1132{background:linear-gradient(135deg,#27306a,#5a3f9a);color:#f2ecff}#dTabs button.snT1132.on{outline:3px solid #c9b6ff}
body.sn1132on .dfl,body.sn1132on .fl120,body.sn1132on .sl126{display:none!important}
body .snIntro{border-radius:var(--ib-r,18px)!important;padding:10px 14px!important;font:15px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14);background:linear-gradient(135deg,#2a3576,#6a4aa8)!important;grid-column:1/-1}
body .snIntro small{display:block!important;font:13px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.95!important;margin-top:4px!important}
body .snIntro .snBar{height:10px;border-radius:99px;background:rgba(255,255,255,.22);overflow:hidden;margin:8px 0 6px}body .snIntro .snBar i{display:block;height:100%;background:linear-gradient(90deg,#c8f0ff,#b49aff);border-radius:99px}
body .snIntro .snMs{display:flex;gap:6px;flex-wrap:wrap}
body .snIntro .snMs span{flex:1 1 0;min-width:96px;text-align:center;background:rgba(255,255,255,.16);border-radius:var(--r-sm,12px);padding:4px;font:13px/1.3 'Jua',system-ui,sans-serif}
body .snIntro .snMs span.ok{background:#efe6ff;color:#3a2a6a}body .snIntro .snMs span b{display:block;font-size:12px;opacity:.9}
body .snIntro .snSafe{margin-top:6px;font:12.5px/1.4 'Gowun Dodum',system-ui,sans-serif;background:rgba(0,0,0,.18);border-radius:var(--r-sm,12px);padding:4px 8px}
.snG1132{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;grid-column:1/-1}
.snC1132{display:flex;flex-direction:column;border-radius:var(--r-lg,18px);overflow:hidden;box-shadow:0 3px 0 rgba(0,0,0,.18)}
.snC1132 .snO{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;border:0;padding:8px 6px 6px;background:transparent;color:inherit;font:15px/1.25 'Jua',sans-serif;cursor:pointer;width:100%}
.snC1132.day{background:linear-gradient(180deg,#fbfff2,#e2f2c8);color:#2f4a14}.snC1132.night{background:linear-gradient(180deg,#2c3870,#1d2552);color:#eef0ff}
.snC1132.got{box-shadow:0 3px 0 rgba(0,0,0,.18),inset 0 0 0 2px #8fd070}
.snC1132 small{font:12.5px/1.3 'Gowun Dodum',sans-serif;opacity:.88;text-align:center}
.snC1132.no{background:linear-gradient(180deg,#5a5248,#3e3832);color:#e8dccb}
.snC1132 .snP{min-height:44px;border:0;margin:0 8px 8px;border-radius:var(--r-sm,12px);font:15px 'Jua',sans-serif;cursor:pointer}
.snC1132.day .snP{background:#5c9a30;color:#fff;box-shadow:0 3px 0 #3e6a1e}.snC1132.night .snP{background:#ffd86a;color:#3a2a10;box-shadow:0 3px 0 #b89430}
.snS{width:100%;max-width:190px;height:auto;aspect-ratio:200/64;border-radius:10px;display:block}
.snS .snB{transform-box:fill-box;transform-origin:50% 100%}
.play .snS .snB{animation:snBeat1132 .5s ease-out 1 both}
@keyframes snBeat1132{0%{transform:scaleY(.35);opacity:.5}40%{transform:scaleY(1.25);opacity:1}100%{transform:scaleY(1);opacity:1}}
.snBig1132{grid-column:1/-1;display:flex;gap:12px;align-items:center;border-radius:var(--r-lg,18px);padding:10px 12px;margin-top:8px}
.snBig1132.day{background:linear-gradient(135deg,#fbfff2,#dcefc0);color:#2a4010}.snBig1132.night{background:linear-gradient(135deg,#2c3870,#1a2048);color:#eef0ff}
.snBig1132.no{background:linear-gradient(135deg,#4a4239,#2e2924);color:#f3e8d6}
.snBig1132 .snS{flex:0 0 40%;max-width:260px}.snBig1132>div{flex:1 1 auto;min-width:0}
.snBig1132 b{font:17px/1.3 'Jua',sans-serif}.snBig1132 b small{display:block;font:13px 'Gowun Dodum',sans-serif;opacity:.85}
.snBig1132 p{margin:6px 0;font:14.5px/1.5 'Gowun Dodum',sans-serif}
.snBig1132 .snBB{display:flex;gap:8px;flex-wrap:wrap}
.snBig1132 button{min-height:48px;min-width:96px;border:0;border-radius:var(--r-sm,12px);background:#4a3a8a;color:#fff;font:15px 'Jua',sans-serif}
.snBig1132 button[data-snp1132]{background:#ffd86a;color:#3a2a10}
@media (max-height:500px){
body .snIntro{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
body .snIntro::after{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
body:not(.ibo-snIntro) .snIntro small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
body:not(.ibo-snIntro) .snIntro .snSafe,body:not(.ibo-snIntro) .snIntro .snBar{display:none}
body.ibo-snIntro .snIntro::after{content:'▴'}
.snG1132{grid-template-columns:repeat(3,minmax(0,1fr))}.snC1132 .snO{padding:6px 4px 4px;font-size:14px}.snC1132 small{font-size:11.5px}.snS{max-width:150px}
}
@media (max-width:520px){.snG1132{grid-template-columns:repeat(2,minmax(0,1fr))}.snC1132 .snP{margin:0 6px 6px;font-size:14px}.snBig1132{flex-direction:column;align-items:stretch}.snBig1132 .snS{max-width:none}}
</style>`);
document.addEventListener('click',e=>{try{if(!matchMedia('(max-height:500px)').matches)return;const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
  if(!t.closest('.snIntro'))return;document.body.classList.toggle('ibo-snIntro');try{sfx('tap');}catch(_){}}catch(_){}},false);
