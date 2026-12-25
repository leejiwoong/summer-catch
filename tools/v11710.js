/* ================= v1.171 출시 준비 1: 경제 재설계·지역 잠금·보호자 게이트·인앱결제 (ROADMAP P4 M3 · 브리프 8.3·10.6) =================
   1) 경제(10.6): 획득 상수는 원래 자리에서 줄였어요(COIN_T·콤보·미션·출석·축제·수확·가격, docs/ECONOMY.md 표).
      여기서는 업적 보상을 약 1/4로(이미 받은 보상은 그대로), 먹이 비용(1회 🪙5 · 특별 먹이 🪙20 · 코인이 모자라면 무료 기본 먹이),
      사육장 넓히기(10칸마다 🪙1,000씩 오르는 값, save.petCapBonus)를 더해요.
   2) 지역 잠금: 처음엔 한국 시골·제주도·서해 갯벌만 열려 있어요. 나머지는 코인(아마존·사막·사바나·아웃백 🪙3,000, 그 밖 🪙5,000)이나
      보호자 상점의 지역 패스로 열어요. 저장 v14: save.unlockedRegions(코인으로 연 지역), 예전 기록은 다녀온 지역을 모두 열어 둬요(소급).
      코인이 모자라면 안내만 해요(구매 창을 띄우지 않아요).
   3) 보호자 게이트: 보호자 태어난 해 + 곱셈 문제(v1.25 창을 같이 써요).
      - 온라인 기능(익명 로그인·친구 방·랭킹·선물·기록 백업): 통과하면 켜지고, 꺼져 있으면 서버로 아무것도 보내지 않아요(Online.token에서 막음).
      - 보호자 상점(실제 돈)·앱 밖 링크: 통과하면 10분 동안만 열려요(기기에 저장하지 않음, 앱이 뒤로 가면 다시 잠김). 틀리면 들어갈 수 없어요.
   4) 인앱결제(Google Play, capacitor-plugin-cdv-purchase 13.20.1 = www/vendor/cdv-purchase.js): 내용이 정해진 상품만(뽑기·광고 없음).
      - 폰 앱에서만 켜져요. 브라우저에서는 결제 코드를 읽지도 않아요(IAP1171.avail=false, 상점에는 안내만).
      - 코인 팩 = 소모성(받은 뒤 consume), 나머지 = 비소모성(acknowledge). 앱을 켤 때 가진 상품을 다시 확인(복원)하고, 상점·설정에 '구매 복원'.
      - 구매 기록(상품 ID·주문 번호·시각)은 기기 설정 'summer-catch-iap'에 남기고, 온라인 기능이 켜져 있으면 Firestore iap/{uid}/orders 에도 남겨요.
      - 가진 상품은 이 기기(Google 계정)의 것이라 플레이어(프로필)를 바꿔도 같이 쓰고, 백업 코드로는 옮겨 가지 않아요.
   상품 ID는 브리프 그대로예요. 가격은 Play Console에서 정한 값을 그대로 보여 줘요(앱에 가격을 적지 않음).
   상품 구성은 2026-12-25 지웅님 확정안이에요(코인 팩 3종 2,000·7,000·15,000, 세계 탐험 패스, 지역 열기 4곳, 채집 도구 팩, 사육장 확장 팩 +40칸, 후원자 팩). */
const ECO1171={feed:5,feedSp:20,petStep:10,petStepC:1000,petMax:10,achDiv:4,regT1:3000,regT2:5000};
const E1171={err:null,n:0};
const err1171=e=>{E1171.n++;E1171.err=E1171.err||String(e&&e.stack||e).slice(0,400);};

/* ---- 업적 보상 약 1/4 (이미 받은 보상은 그대로) ---- */
const ACH_OLD1171={};
(function(){const seen=new Set();for(const a of ACH){const r=a&&a.rw;if(!r||seen.has(r))continue;seen.add(r);ACH_OLD1171[a.id]={c:r.c||0,s:r.s||0};
  if(r.c)r.c=Math.max(5,Math.round(r.c/ECO1171.achDiv/5)*5);if(r.s)r.s=Math.max(1,Math.round(r.s/ECO1171.achDiv));}})();

/* ================= 인앱 상품 표 ================= */
const REG_FREE1171=['korea','jeju','mudflat'],REG_T1_1171=['jungle','desert','savanna','outback'];
for(const id of Object.keys(REGIONS))REGIONS[id].unlockCoin=REG_FREE1171.includes(id)?0:REG_T1_1171.includes(id)?ECO1171.regT1:ECO1171.regT2;
const IAP_KEY1171='summer-catch-iap';
/* 2026-12-25 지웅님 확정 구성. 가격은 Play Console 값(store/IAP.md)을 그대로 보여 줘요(앱에 적지 않음) */
const IAP_SET1171=['bench','swing','mushroom'];
const IAP_PRODUCTS1171=[
  {id:'region_pack_all',type:'non',grp:'reg',i:'🌍',n:'세계 탐험 패스',d:'처음부터 열린 3곳(한국 시골·제주도·서해 갯벌) 말고 잠긴 지역을 모두 열어요.',grant:{regAll:1}},
  {id:'region_amazon',type:'non',grp:'reg',i:'🌴',n:'지역 열기: 브라질 아마존',d:'',grant:{reg:'jungle'}},
  {id:'region_savanna',type:'non',grp:'reg',i:'🦁',n:'지역 열기: 남아공 사바나',d:'',grant:{reg:'savanna'}},
  {id:'region_desert',type:'non',grp:'reg',i:'🌵',n:'지역 열기: 미국 사막',d:'',grant:{reg:'desert'}},
  {id:'region_outback',type:'non',grp:'reg',i:'🦘',n:'지역 열기: 호주 아웃백',d:'',grant:{reg:'outback'}},
  {id:'tools_pack',type:'non',grp:'kit',i:'🧰',n:'채집 도구 팩',d:'황금 채집채 · 황금 뜰채 · 끈끈이 그물을 바로 받아요(정해진 도구, 뽑기 아님). 꿀·지렁이·과일 미끼도 5개씩 받아요.',grant:{gear:['net:gold','scoop:gold','gun:sticky'],items:{honey:5,worm:5,fruit:5}}},
  {id:'terrarium_expand',type:'non',grp:'kit',i:'🏡',n:'사육장 확장 팩',d:'사육장이 40칸 늘어나요. 숲속 놀이터 꾸미기 세트(나무 벤치 · 나무 그네 · 버섯 집)도 받아요. 코인으로 10칸씩 넓히는 것과 함께 쓸 수 있어요.',grant:{pet:40,furn:IAP_SET1171}},
  {id:'coin_pack_small',type:'con',grp:'coin',i:'🪙',n:'코인 주머니',d:'코인 2,000개를 받아요. 여러 번 살 수 있어요.',grant:{c:2000}},
  {id:'coin_pack_medium',type:'con',grp:'coin',i:'💰',n:'코인 상자',d:'코인 7,000개를 받아요. 여러 번 살 수 있어요.',grant:{c:7000}},
  {id:'coin_pack_large',type:'con',grp:'coin',i:'👑',n:'코인 보물상자',d:'코인 15,000개를 받아요. 여러 번 살 수 있어요.',grant:{c:15000}},
  {id:'supporter_pack',type:'non',grp:'sup',i:'💚',n:'후원자 팩',d:'💚 후원자 칭호와 배지, 도감 특별 표지, 코인 1,000개를 받아요. 게임을 만드는 사람을 응원해요.',grant:{title:1,cover:1,once:{c:1000}}}];
/* 지역 열기 상품에는 코인으로도 열 수 있다는 것을 꼭 적어요 */
for(const p of IAP_PRODUCTS1171)if(p.grant.reg){const r=REGIONS[p.grant.reg];p.d=`${r.name} 지역 1곳을 열어요. 놀면서 모은 코인 🪙${r.unlockCoin.toLocaleString()}으로도 열 수 있어요.`;}
const IAP_BY1171={};for(const p of IAP_PRODUCTS1171)IAP_BY1171[p.id]=p;
const IAP_GRP1171=[['reg','🗺️ 지역'],['kit','🧰 도구 · 사육장'],['coin','🪙 코인'],['sup','💚 후원']];
const IAP_REG1171={};for(const p of IAP_PRODUCTS1171)if(p.grant.reg)IAP_REG1171[p.grant.reg]=p.id;
function iapLoad1171(){let d=null;try{d=JSON.parse(localStorage.getItem(IAP_KEY1171));}catch(e){}
  if(!d||typeof d!=='object'||Array.isArray(d))d={};
  if(!d.own||typeof d.own!=='object'||Array.isArray(d.own))d.own={};if(!Array.isArray(d.log))d.log=[];if(!d.done||typeof d.done!=='object'||Array.isArray(d.done))d.done={};return d;}
const IAP1171={avail:false,state:'off',prices:{},busy:null,note:null,drv:null,data:iapLoad1171(),syncing:false,syncErr:'',restored:0,initAt:0,why:''};
function iapSave1171(){try{localStorage.setItem(IAP_KEY1171,JSON.stringify(IAP1171.data));}catch(e){}}
const iapOwn1171=pid=>!!(IAP1171.data.own&&IAP1171.data.own[pid]);

/* ================= 지역 잠금 ================= */
function regHow1171(id){const r=REGIONS[id];if(!r)return 'none';if(!r.unlockCoin)return 'free';
  if(Array.isArray(save.unlockedRegions)&&save.unlockedRegions.includes(id))return 'coin';
  if(iapOwn1171('region_pack_all')||(IAP_REG1171[id]&&iapOwn1171(IAP_REG1171[id])))return 'pass';return 'lock';}
const regOpen1171=id=>{const h=regHow1171(id);return h==='free'||h==='coin'||h==='pass';};
/* 예전 기록에서 '다녀온 지역': 지금 있는 곳 · 그 지역 친구를 잡은 적 · 도착 안내를 본 적 · 구역 기록 */
function regVisited1171(id){try{if(save.region===id)return true;if(dexCount(id)>0)return true;if(save.tips&&save.tips['arr_'+id])return true;
  const z=save.zn;if(z&&typeof z==='object'){if(z.cur&&typeof z.cur==='object'&&id in z.cur)return true;
    for(const k of['seen','camps','sec'])if(z[k]&&typeof z[k]==='object')for(const key in z[k])if(String(key).split(':')[0]===id)return true;}}catch(e){err1171(e);}return false;}
function regUnlock1171(id){if(!REGIONS[id])return false;if(!Array.isArray(save.unlockedRegions))save.unlockedRegions=[];
  if(!save.unlockedRegions.includes(id))save.unlockedRegions.push(id);persist();return true;}
(function v1171Mig(){
  if(!Array.isArray(save.unlockedRegions)){const u=[];for(const id of Object.keys(REGIONS))if(REGIONS[id].unlockCoin&&regVisited1171(id))u.push(id);
    save.unlockedRegions=u;if(u.length)save.mig1171=u.length;}
  if(typeof save.petCapBonus!=='number'||!(save.petCapBonus>=0))save.petCapBonus=0;
  /* 잠긴 지역에 서 있는 기록(다른 기기의 지역 패스로 놀다 백업한 기록 등)은 한국 시골에서 시작해요 */
  if(save.region&&REGIONS[save.region]&&!regOpen1171(save.region))save.region='korea';
  if(!save.v||save.v<14)save.v=14;persist();})();
function regBuy1171(id){const r=REGIONS[id];if(!r)return 'none';if(regOpen1171(id))return 'open';if(save.coins<r.unlockCoin)return 'short';
  pay(r.unlockCoin,0);regUnlock1171(id);updCoins();try{sfx('rare');vib([20,40,20]);}catch(e){}
  toast(`🔓 ${r.name}${josa(r.name,'이','가')} 열렸어요! 이제 언제든 날아갈 수 있어요`,3.2);try{achSoon();}catch(e){}return 'ok';}
{const _tt=travelTo;travelTo=function(id){if(!regOpen1171(id)){toast('🔒 아직 잠긴 지역이에요. 코인을 모아 열 수 있어요',2.6);return;}return _tt.apply(this,arguments);};}

/* ---- 확인 창(한 번 더 물어보기) ---- */
document.head.insertAdjacentHTML('beforeend',`<style>
#cf1171{z-index:41}
#cf1171 .card{width:min(92vw,400px);text-align:center}
#cf1171 h2{font:23px/1.25 var(--f-title,'Jua'),sans-serif;color:var(--ink);margin:2px 0 6px;word-break:keep-all}
#cf1171 p{font:15px/1.5 var(--f-body,'Gowun Dodum'),sans-serif;color:#3d5545;margin:0 0 12px;word-break:keep-all}
#cf1171 .cfB{display:flex;gap:8px;flex-wrap:wrap}
#cf1171 .cfB button{flex:1 1 130px;min-height:52px;font:18px var(--f-title,'Jua'),sans-serif;border-radius:var(--r-lg,18px);padding:10px 12px;background:var(--c-neutral-bg,#eef3ea);color:var(--c-neutral-ink,#3a5244)}
#cf1171 .cfB button.go{background:var(--c-primary,#ff6a1a);color:#fff;box-shadow:0 4px 0 var(--orange2,#c94a08)}
/* 여행 창 */
#travel .card{width:min(96vw,760px);display:flex;flex-direction:column;max-height:100%;padding:16px}
#travel .card>*{flex:none}#travel .card>#rGrid{flex:1 1 auto;min-height:0;overflow:auto;margin-top:6px;padding:2px 2px 4px;align-content:start;grid-auto-rows:max-content}
#travel .dh{flex-wrap:wrap}#travel .dh h2{flex:1 1 auto}
#trTop1171{display:flex;gap:6px;flex:none;font:15px var(--f-title,'Jua'),sans-serif}
#trTop1171 span{background:#fff6dc;border-radius:999px;padding:3px 12px;white-space:nowrap}#trTop1171 span.op{background:#e6f5df;color:var(--leaf2)}
.rg .rgH1171{grid-column:1/-1;font:17px var(--f-title,'Jua'),sans-serif;color:var(--leaf2);margin:4px 2px -4px;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.rg .rgH1171 small{font:13px var(--f-body,'Gowun Dodum'),sans-serif;color:#56705e}
.rc.lk1171 .art{filter:saturate(.45) brightness(.72)}
.rc .artW1171{position:relative}
.rc .lkB1171{position:absolute;left:8px;top:8px;background:#163020d9;color:#fff;border-radius:999px;padding:3px 10px;font:14px var(--f-title,'Jua'),sans-serif;display:flex;gap:4px;align-items:center}
.rc .lkP1171{position:absolute;right:8px;bottom:8px;background:#fff6dc;color:#7a5200;border-radius:999px;padding:3px 10px;font:15px var(--f-title,'Jua'),sans-serif;box-shadow:0 2px 6px #0003}
.rc .okB1171{position:absolute;left:8px;top:8px;background:#2f8a3ae6;color:#fff;border-radius:999px;padding:3px 10px;font:13px var(--f-title,'Jua'),sans-serif}
.rc .lkBar1171{height:8px;border-radius:99px;background:#e3eadf;overflow:hidden;margin:0 0 8px}.rc .lkBar1171 i{display:block;height:100%;background:linear-gradient(90deg,#ffc21a,#ff9a1a);border-radius:99px}
.rc .big.lkNo1171{background:#eef3ea;color:#56705e;box-shadow:0 5px 0 #d5ddd0;font-size:15px;line-height:1.25;word-break:keep-all}
.rc .lkS1171{display:block;font:12.5px/1.35 var(--f-body,'Gowun Dodum'),sans-serif;color:#6a7f70;margin-top:6px}
#trFoot1171{display:flex;gap:8px 12px;align-items:center;flex-wrap:wrap;margin-top:8px;padding-top:8px;border-top:2px dashed #e3eadf}
#trFoot1171 span{flex:1 1 220px;font:13px/1.4 var(--f-body,'Gowun Dodum'),sans-serif;color:#56705e;word-break:keep-all}
#trFoot1171 button{flex:none;min-height:48px;font:15px var(--f-title,'Jua'),sans-serif;background:var(--c-info-bg,#e3effd);color:var(--c-info-ink,#11649a);border-radius:var(--r-sm,12px);padding:8px 14px}
@media (orientation:landscape) and (max-height:480px){#travel .card{padding:12px 14px}#travel .dh{margin-bottom:4px}#travel .dh h2{font-size:23px}#rGrid .rc .art{height:66px}#rGrid .rc p{min-height:0}#trFoot1171{margin-top:4px;padding-top:4px}#trFoot1171 span{font-size:12px}#trFoot1171 button{min-height:44px;padding:6px 12px}}
@media (max-width:560px){#travel .dh h2{font-size:23px}#trTop1171{order:3;flex-basis:100%}}
@media (max-width:480px){#rGrid{grid-template-columns:1fr 1fr;gap:8px}#rGrid .rc h3{font-size:18px}#rGrid .rc p{font-size:12.5px;min-height:0}#rGrid .rc .big{font-size:15px;padding:10px 6px;min-height:48px}#rGrid .rc .tx{padding:8px 9px 10px;display:flex;flex-direction:column;flex:1}#rGrid .rc .tx .big{margin-top:auto}#rGrid .rc .lkBar1171{margin-top:auto}#rGrid .rc .lkBar1171+.big{margin-top:0}#rGrid .rc .art{height:70px}.rc .lkB1171,.rc .okB1171{font-size:12px;padding:2px 8px}.rc .lkP1171{font-size:13px}}
/* 먹이 · 사육장 넓히기 */
/* 먹이 주기 · 특별 먹이 · 짝짓기를 한 줄에(줄을 늘리면 태블릿에서 놓아주기 버튼이 화면 밖으로 밀려요) */
#pets .pact{grid-template-columns:minmax(0,1.2fr) auto minmax(0,1fr);gap:8px}
.pact>#bFeed{order:1;padding-left:8px;padding-right:8px}.pact>#bFeedSp1171{order:2}.pact>#bBreed{order:3;padding-left:8px;padding-right:8px}
#bFeedSp1171{min-width:64px;min-height:56px;padding:6px 10px;border-radius:18px;font:13px/1.25 'Jua',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;white-space:nowrap;background:#fff6dc;color:#7a5200;box-shadow:0 4px 0 #ecd9a4}
#bFeedSp1171 b{font-weight:400;font-size:15px}
@media (max-width:420px){#bFeedSp1171 i{display:none}}#bFeedSp1171 i{font-style:normal}
#bFeedSp1171:disabled{background:var(--c-off-bg,#d9dfd6);color:var(--c-off-ink,#7a8a7e);box-shadow:none}
.gi.pc1171 .tx small b{color:var(--leaf2)}
/* 보호자 상점 */
#iapO{z-index:24}
#iapO .card{width:min(96vw,680px)}
#iapB .iapN{font:14px/1.5 var(--f-body,'Gowun Dodum'),sans-serif;color:#3d5545;background:#f1f8ea;border-radius:14px;padding:8px 12px;margin:0 0 8px;word-break:keep-all}
#iapB .iapSt{font:14px/1.45 var(--f-body,'Gowun Dodum'),sans-serif;border-radius:14px;padding:8px 12px;margin:0 0 8px;word-break:keep-all;background:#fff1e6;color:#9a3a00}
#iapB .iapSt.ok{background:#e6f5df;color:var(--leaf2)}#iapB .iapSt.info{background:var(--c-info-bg,#e3effd);color:var(--c-info-ink,#11649a)}
#iapB .iapSt button{margin-left:8px;font:14px var(--f-title,'Jua'),sans-serif;background:#fff;color:inherit;border-radius:10px;padding:6px 12px}
#iapB h3{font:18px var(--f-title,'Jua'),sans-serif;color:var(--leaf2);margin:10px 2px 6px}
#iapB .gi{grid-template-columns:46px 1fr auto}#iapB .gi .tx{word-break:keep-all}#iapB .gi .tx small{font-size:13px}
#iapB .gi button{min-width:96px;min-height:48px;font-size:16px}#iapB .gi button.own{background:var(--c-ok-bg,#e6f5df);color:var(--c-ok-ink,#1f6128)}
#iapB .iapF{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
#iapB .iapF button{flex:1 1 150px;min-height:48px;font:15px var(--f-title,'Jua'),sans-serif;background:var(--c-neutral-bg,#eef3ea);color:var(--c-neutral-ink,#3a5244);border-radius:var(--r-sm,12px);padding:8px 10px}
#iapB .iapL{margin-top:8px}#iapB .iapL div{display:flex;gap:6px 10px;flex-wrap:wrap;font:13px/1.4 var(--f-body,'Gowun Dodum'),sans-serif;color:#3a5244;background:#f6faf3;border-radius:10px;padding:6px 10px;margin-bottom:4px}
#iapB .iapL div b{font-family:var(--f-title,'Jua'),sans-serif;font-weight:400}#iapB .iapL div i{font-style:normal;color:#7a8a7e;word-break:break-all}
#iapB .iapTmp{font:12px var(--f-body,'Gowun Dodum'),sans-serif;color:#9a6200}
@media (max-width:480px){#iapB .gi{grid-template-columns:38px 1fr}#iapB .gi button{grid-column:1/-1}}
#dexSup1171{display:none;margin-left:10px;font:14px var(--f-title,'Jua'),sans-serif;color:#1f6128;background:linear-gradient(90deg,#e6f5df,#fff6dc);border:2px solid #ffd76a;border-radius:999px;padding:3px 10px;vertical-align:middle;white-space:nowrap}
body.sup1171 #dexSup1171{display:inline-block}
body.sup1171 #dex>.card{box-shadow:0 0 0 4px #ffd76a,0 0 0 8px #2f8a3a,0 18px 50px #0006;background-image:linear-gradient(180deg,#fff9e6 0,var(--paper) 120px)}
#dTabs button.lk1171{opacity:.72}
#sg118 .pr1171{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}#sg118 .pr1171 button{flex:1 1 130px;font:15px var(--f-title,'Jua'),sans-serif;background:var(--c-neutral-bg,#eef3ea);color:var(--c-neutral-ink,#3a5244);border-radius:var(--r-sm,12px);padding:8px 10px;min-height:48px}
#sg118 .pr1171 button.st{background:var(--c-info-bg,#e3effd);color:var(--c-info-ink,#11649a)}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="cf1171" role="dialog" aria-modal="true"><div class="card"><h2 id="cfT1171"></h2><p id="cfD1171"></p><div class="cfB"><button class="go" id="cfOk1171"></button><button id="cfNo1171"></button></div></div></div>`);
const CF1171={cb:null};
function confirm1171(o,cb){$('#cfT1171').textContent=o.t||'';$('#cfD1171').innerHTML=o.d||'';$('#cfOk1171').textContent=o.ok||'네';$('#cfNo1171').textContent=o.no||'아니요';CF1171.cb=cb||null;$('#cf1171').classList.add('on');try{resetInput();sfx('tap');}catch(e){}}
function cfClose1171(yes){const cb=CF1171.cb;CF1171.cb=null;$('#cf1171').classList.remove('on');if(yes&&cb){try{cb();}catch(e){err1171(e);}}}
$('#cfOk1171').addEventListener('click',()=>cfClose1171(true));$('#cfNo1171').addEventListener('click',()=>cfClose1171(false));

/* ---- 여행 창: 열린 곳 / 잠긴 곳 ---- */
$('#travel .dh h2').insertAdjacentHTML('afterend','<div id="trTop1171"></div>');
$('#rGrid').insertAdjacentHTML('afterend','<div id="trFoot1171"><span>🔒 잠긴 지역은 코인을 모아 하나씩 열어요. 한 번 열면 계속 갈 수 있어요.</span><button id="bTrStore1171">👨‍👩‍👧 보호자 상점 · 지역 패스</button></div>');
const regArt1171=r=>`background:url(art/${r.id}/env/${r.id==='korea'?'key_stream':'key_main'}.webp) center/cover,${r.art}`;
function regCard1171(r){const how=regHow1171(r.id),n=regSpecies(r.id).length,here=REG&&r.id===REG.id;
  if(how!=='lock')return `<div class="rc" data-reg="${r.id}"><div class="artW1171"><div class="art" style="${regArt1171(r)}"></div>${how==='coin'||how==='pass'?`<span class="okB1171">${how==='pass'?'🎫 지역 패스':'🔓 열었어요'}</span>`:''}</div><div class="tx"><h3>${r.name}</h3><p>${r.flag} · ${r.desc}<br>도감 ${dexCount(r.id)}/${n}</p><button class="big ${here||TR1171.view?'b-gr':'b-or'}" data-r="${r.id}" ${here||TR1171.view?'disabled':''}>${here?'지금 여기':TR1171.view?'비행장에서 날아가요':'여기로 날아가기'}</button></div></div>`;
  const c=r.unlockCoin,can=save.coins>=c,k=Math.max(0,Math.min(1,save.coins/c));
  return `<div class="rc lk1171" data-reg="${r.id}"><div class="artW1171"><div class="art" style="${regArt1171(r)}"></div><span class="lkB1171">🔒 잠김</span><span class="lkP1171">🪙 ${c.toLocaleString()}</span></div><div class="tx"><h3>${r.name}</h3><p>${r.flag} · ${r.desc}<br>친구 ${n}종이 기다려요</p><div class="lkBar1171" role="progressbar" aria-valuemin="0" aria-valuemax="${c}" aria-valuenow="${Math.min(c,save.coins)}"><i style="width:${Math.round(k*100)}%"></i></div>${can?`<button class="big b-or" data-ul1171="${r.id}">🪙 ${c.toLocaleString()}으로 열기</button>`:`<button class="big lkNo1171" data-short1171="${r.id}">🪙 ${(c-save.coins).toLocaleString()} 더 모으면 열 수 있어요</button>`}</div></div>`;}
function renderTravel1171(){const all=Object.values(REGIONS),open=all.filter(r=>regOpen1171(r.id)),lock=all.filter(r=>!regOpen1171(r.id)).sort((a,b)=>a.unlockCoin-b.unlockCoin);
  open.sort((a,b)=>(REG&&b.id===REG.id?1:0)-(REG&&a.id===REG.id?1:0));
  $('#trTop1171').innerHTML=`<span>🪙 ${save.coins.toLocaleString()}</span><span class="op">열린 지역 ${open.length}/${all.length}</span>`;
  let h=`<div class="rgH1171">✈️ 갈 수 있는 곳<small>${open.length}곳</small></div>`+open.map(regCard1171).join('');
  if(lock.length)h+=`<div class="rgH1171">🔒 아직 잠긴 곳<small>${lock.length}곳 · 코인으로 하나씩 열어요</small></div>`+lock.map(regCard1171).join('');
  $('#rGrid').innerHTML=h;$('#trFoot1171').style.display=lock.length?'':'none';}
const TR1171={view:false};
openTravel=function(view){TR1171.view=view===true;renderTravel1171();$('#rGrid').scrollTop=0;$('#travel').classList.add('on');resetInput();};
$('#rGrid').addEventListener('click',e=>{const u=e.target.closest('button[data-ul1171]'),s=e.target.closest('button[data-short1171]');
  if(s){const r=REGIONS[s.dataset.short1171];if(r){try{sfx('tap');}catch(_){}toast(`🪙 ${Math.max(0,r.unlockCoin-save.coins).toLocaleString()}개가 더 있으면 ${r.name}${josa(r.name,'을','를')} 열 수 있어요. 친구를 잡고 미션을 하면 모여요`,3.4);}return;}
  if(!u)return;const id=u.dataset.ul1171,r=REGIONS[id];if(!r||regOpen1171(id))return;
  confirm1171({t:`${r.name}${josa(r.name,'을','를')} 열까요?`,d:`코인 <b>🪙 ${r.unlockCoin.toLocaleString()}</b>개를 써요. 한 번 열면 계속 갈 수 있어요.<br>지금 코인 🪙 ${save.coins.toLocaleString()} → 🪙 ${(save.coins-r.unlockCoin).toLocaleString()}`,ok:'열기',no:'다음에'},()=>{regBuy1171(id);renderTravel1171();});});
$('#bTrStore1171').addEventListener('click',()=>{try{sfx('tap');}catch(e){}iapOpen1171('reg');});

/* ================= 먹이 비용 ================= */
const FEED1171={mode:'',pre:null,sp:false,n:0,free:0};
const feedDur1171=()=>20*60e3*(1+0.25*((save.res&&save.res.feed)||0));
$('.pact').insertAdjacentHTML('beforeend','<button id="bFeedSp1171" aria-label="특별 먹이"><span>✨ 특별<i> 먹이</i></span><b></b></button>');
/* 먹이 버튼을 누르는 순간(다른 처리보다 먼저): 코인이 있으면 🪙5를 내고, 모자라면 무료 기본 먹이로 바꿔요 */
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#bFeed');if(!b||!vvSp)return;
  const sp=FEED1171.sp;FEED1171.sp=false;const cost=sp?ECO1171.feedSp:ECO1171.feed;
  FEED1171.pre=save.pets.filter(p=>p.id===vvSp.id).map(p=>[p,p.aff||0,hunger(p)]);
  if(save.coins>=cost){pay(cost,0);updCoins();FEED1171.mode=sp?'sp':'paid';}else FEED1171.mode='free';},true);
/* 다른 처리가 모두 끝난 뒤: 무료 기본 먹이는 배가 절반만 차고 호감도는 그대로, 특별 먹이는 배부름이 두 배로 오래가고 호감도를 한 번 더 */
$('#bFeed').addEventListener('click',()=>{const m=FEED1171.mode,L=FEED1171.pre;FEED1171.mode='';FEED1171.pre=null;if(!m||!L||!vvSp)return;FEED1171.n++;
  try{const now=Date.now(),dur=feedDur1171();
    if(m==='free'){FEED1171.free++;for(const [p,a] of L){p.aff=a;p.fed=now-dur*0.5;}toast('냠냠! 기본 먹이를 나눠 먹었어요. 코인이 모이면 더 든든한 먹이를 줄 수 있어요',3);}
    else if(m==='sp'){for(const [p,a,h] of L){p.fed=now+dur;if(h<0.75)affAdd(p,4);}toast(`✨ 특별 먹이! 오래오래 배부르고 더 좋아해요 (🪙${ECO1171.feedSp})`,3);try{sfx('rare');}catch(e){}}
    persist();renderPets();}catch(e){err1171(e);}});
$('#bFeedSp1171').addEventListener('click',()=>{if(!vvSp||save.coins<ECO1171.feedSp)return;FEED1171.sp=true;$('#bFeed').click();});
function feedUI1171(){try{const b=$('#bFeed'),s=$('#bFeedSp1171');if(!b||!s||!vvSp)return;const food=FOOD[vvSp.food]?FOOD[vvSp.food][0]:'먹이';
  b.textContent=save.coins>=ECO1171.feed?`먹이 주기 (${food} 🪙${ECO1171.feed})`:`기본 먹이 주기 (무료)`;
  s.querySelector('b').textContent=`🪙${ECO1171.feedSp}`;s.setAttribute('aria-label',`특별 먹이 코인 ${ECO1171.feedSp}`);s.disabled=save.coins<ECO1171.feedSp;s.title=s.disabled?'코인이 모자라요':'특별 먹이: 오래 배부르고 더 좋아해요';}catch(e){err1171(e);}}
{const _rp=renderPets;renderPets=function(){const r=_rp.apply(this,arguments);feedUI1171();return r;};}

/* ================= 사육장 넓히기 (10칸마다 값이 🪙1,000씩 올라요) ================= */
const petBonus1171=()=>Math.max(0,Math.min(ECO1171.petMax,save.petCapBonus|0));
const petStepCost1171=()=>ECO1171.petStepC*(petBonus1171()+1);
{const _pc=petCap;petCap=function(){return _pc()+petBonus1171()*ECO1171.petStep+(iapOwn1171('terrarium_expand')?IAP_BY1171.terrarium_expand.grant.pet:0);};}
function petRow1171(){const k=petBonus1171(),mx=k>=ECO1171.petMax,c=petStepCost1171();
  return `<div class="gi pc1171"><div class="ic">🏡</div><div class="tx">사육장 넓히기 ${k}/${ECO1171.petMax}<small>지금 <b>${petCap()}칸</b>${mx?'':` → 다음: ${petCap()+ECO1171.petStep}칸`} · 넓힐 때마다 값이 🪙${ECO1171.petStepC.toLocaleString()}씩 올라요</small></div>${mx?'<button disabled>다 넓혔어요</button>':`<button data-pc1171="1" ${canPay(c,0)?'':'disabled'}>${price(c,0)}</button>`}</div>`;}
{const _rs=renderShop;renderShop=function(){const r=_rs.apply(this,arguments);try{if(shopTab==='up'){const bd=$('#sBody');if(bd&&!bd.querySelector('.pc1171'))bd.insertAdjacentHTML('beforeend',petRow1171());}}catch(e){err1171(e);}return r;};}
$('#sBody').addEventListener('click',e=>{const b=e.target.closest('button[data-pc1171]');if(!b)return;e.stopImmediatePropagation();if(b.disabled)return;
  const c=petStepCost1171();if(petBonus1171()>=ECO1171.petMax||!canPay(c,0))return;pay(c,0);save.petCapBonus=petBonus1171()+1;persist();updCoins();try{sfx('rare');}catch(_){}
  toast(`🏡 사육장이 ${petCap()}칸으로 넓어졌어요!`,3);renderShop();},true);

/* ================= 보호자 게이트 ================= */
const PG_MS1171=10*60e3;
const PG1171={until:0,mode:'online',after:null,n:0,pass:0};
const PG_TXT1171={
  online:{p:'친구 방·전체 순위·하트와 선물·기록 백업은 인터넷으로 서버와 연결돼요.<br>보호자가 확인한 뒤에 켤 수 있어요.',ok:'확인하고 켜기',safe:true},
  shop:{p:'여기부터는 <b>보호자용 화면</b>이에요. 실제 돈으로 사는 상품이 있어요.<br>보호자가 직접 확인해 주세요.',ok:'확인',safe:false},
  link:{p:'앱 밖의 인터넷 페이지로 나가요.<br>보호자가 직접 확인해 주세요.',ok:'확인',safe:false}};
const pgOk1171=()=>PG1171.until>Date.now();
function pgText1171(mode){const T=PG_TXT1171[mode]||PG_TXT1171.online;PG1171.mode=mode;
  const p=$('#guardO .card>p');if(p)p.innerHTML=T.p;$('#bGuardOk').textContent=T.ok;const s=$('#guardO .safe1250');if(s)s.style.display=T.safe?'':'none';}
{const _go=guardOpen1250;guardOpen1250=function(after){pgText1171('online');PG1171.after=null;return _go.apply(this,arguments);};}
{const _gc=guardClose1250;guardClose1250=function(){PG1171.after=null;const r=_gc.apply(this,arguments);pgText1171('online');return r;};}
/* 상점·앱 밖 링크용: 통과하면 10분 동안만 열려요. after는 통과했을 때만 불러요 */
function pgOpen1171(mode,after){if(mode==='online')return guardOpen1250(after);
  if(pgOk1171()){if(after)after();return;}
  pgText1171(mode);PG1171.after=after||null;G1250.after=null;guardNewQ1250();$('#gYear').value='';$('#gErr').textContent=G1250.lockUntil>Date.now()?'잠시 뒤에 다시 해 주세요':'';
  $('#guardO').classList.add('on');PG1171.n++;try{resetInput();sfx('tap');}catch(e){}}
$('#bGuardX').onclick=()=>guardClose1250();$('#bGuardNo').onclick=()=>guardClose1250();
$('#bGuardOk').onclick=()=>{
  if(G1250.lockUntil>Date.now()){$('#gErr').textContent='잠시 뒤에 다시 해 주세요';return;}
  const y=parseInt(($('#gYear').value||'').replace(/\D/g,''),10),now=new Date().getFullYear(),ans=parseInt(($('#gAns').value||'').replace(/\D/g,''),10);
  const adult=y>=1900&&now-y>=19&&now-y<=110;
  if(!adult||!G1250.q||ans!==G1250.q.ans){G1250.fail++;
    if(G1250.fail>=3){G1250.fail=0;G1250.lockUntil=Date.now()+60e3;$('#gErr').textContent='세 번 틀렸어요. 1분 뒤에 다시 해 주세요';}
    else $('#gErr').textContent=!adult?'보호자의 태어난 해를 4자리로 적어 주세요':'계산이 맞지 않아요. 새 문제로 다시 해 주세요';
    guardNewQ1250();try{sfx('tap');}catch(e){}return;}
  G1250.fail=0;
  if(PG1171.mode==='online'){const after=G1250.after;guardClose1250();guardSet1250(true);
    toast('온라인 기능을 켰어요. 설정 → 아이·보호자에서 언제든 끌 수 있어요',3.4);try{sfx('rare');}catch(e){}if(after)after();return;}
  const after=PG1171.after;PG1171.until=Date.now()+PG_MS1171;PG1171.pass++;guardClose1250();try{sfx('ok');}catch(e){}if(after)after();};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!IAP1171.busy){PG1171.until=0;try{if($('#iapO').classList.contains('on'))iapClose1171();}catch(e){}}});

/* ---- 온라인 기능이 꺼져 있으면 익명 로그인도, 기록 백업도 하지 않아요 ---- */
{const _tk=Online.token.bind(Online);Online.token=async function(){if(!guardOn())throw new Error('guard off');return _tk();};}
{const _cp=cloudPut;cloudPut=async function(manual){if(!guardOn()){if(manual)guardOpen1250(()=>{try{renderCloud();}catch(e){}});return false;}return _cp.apply(this,arguments);};}
{const _rc=renderCloud;renderCloud=function(){if(!guardOn()){const has=!!(save.cloud&&save.cloud.code);
    $('#clBody').innerHTML=`<div class="clempty" id="clLock1171"><b>🔒 기록 백업은 보호자 확인 뒤에 쓸 수 있어요</b><p>백업은 게임 기록을 인터넷 서버에 저장하는 기능이에요. 보호자가 확인하면 켜져요.${has?' 만들어 둔 백업 코드는 그대로 있어요.':''}</p><button class="big b-or" id="bGuardCl1171">보호자 확인</button></div>`;return;}
  return _rc.apply(this,arguments);};}
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#bGuardCl1171');if(!b)return;e.stopImmediatePropagation();guardOpen1250(()=>{try{renderCloud();}catch(er){err1171(er);}});},true);
{const _gs=guardSet1250;guardSet1250=function(on){const r=_gs.apply(this,arguments);try{if($('#cloudO').classList.contains('on'))renderCloud();if(on)setTimeout(()=>{iapSync1171();},1500);}catch(e){err1171(e);}return r;};}

/* ================= 인앱결제: 받기·기록 ================= */
const iapKey1171=s=>{s=String(s||'');let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return s.length+'.'+h.toString(36);};
const iapOff1171=()=>navigator.onLine===false;
/* 가진 상품을 지금 플레이어(기록)에게 반영해요. 여러 번 불러도 같은 결과예요.
   - 늘 가진 것(도구·사육장 칸·꾸미기 세트·칭호·표지)은 플레이어를 바꿔도 다시 넣어요.
   - 한 번만 주는 것(미끼·보너스 코인)은 기록마다 한 번만 줘요(save.iapX). 돌려주는 값: 이번에 새로 준 것 목록 */
function iapApply1171(){const got=[];try{if(!save.gear||!save.gear.own||!save.items)return got;if(!save.iapX||typeof save.iapX!=='object'||Array.isArray(save.iapX))save.iapX={};let ch=false;
    for(const P of IAP_PRODUCTS1171){if(P.type!=='non'||!iapOwn1171(P.id))continue;const g=P.grant;
      for(const k of g.gear||[])if(!save.gear.own[k]){save.gear.own[k]=1;ch=true;}
      for(const k of g.furn||[])if(save.furn&&DECOR_BY[k]&&!save.furn[k]){save.furn[k]=1;ch=true;}
      if(g.title&&save.ach&&!save.ach.sup1171){save.ach.sup1171=1;if(!save.title)save.title='sup1171';ch=true;}
      if(!save.iapX[P.id]){save.iapX[P.id]=1;ch=true;
        if(g.items){for(const k in g.items)save.items[k]=(save.items[k]||0)+g.items[k];got.push('미끼');try{$('#bBag').classList.add('dot');}catch(e){}}
        if(g.once&&g.once.c){save.coins+=g.once.c;got.push('🪙'+g.once.c.toLocaleString());}}}
    if(ch){persist();try{applyGear();}catch(e){}try{updCoins();}catch(e){}}
    try{document.body.classList.toggle('sup1171',iapOwn1171('supporter_pack'));}catch(e){}}catch(e){err1171(e);}return got;}
/* 결제가 승인됨(또는 복원됨). 같은 주문은 한 번만 받아요. 돌려주는 값: 'new' | 'dup' | 'own' | 'none' */
function iapTx1171(o){const P=IAP_BY1171[o&&o.pid];if(!P)return 'none';const D=IAP1171.data,t=o.t||Date.now(),key=iapKey1171(o.token||o.order||(P.id+':'+t));
  if(P.type==='con'){if(D.done[key])return 'dup';D.done[key]=t;
    D.log.push({p:P.id,o:String(o.order||''),t,y:'con',up:0});iapSave1171();
    if(P.grant.c){addCur(P.grant.c,0);}try{sfx('rare');vib([20,40,20]);}catch(e){}
    IAP1171.note={k:'ok',m:`${P.i} ${P.n}: 코인 🪙${(P.grant.c||0).toLocaleString()}개를 받았어요. 고맙습니다!`};toast(`${P.i} 코인 🪙${(P.grant.c||0).toLocaleString()}개를 받았어요!`,3.2);
    iapRefresh1171();setTimeout(()=>{iapSync1171();},800);return 'new';}
  const had=!!D.own[P.id];D.own[P.id]={o:String(o.order||(had&&D.own[P.id].o)||''),t:had?D.own[P.id].t||t:t};
  if(!D.log.some(e=>e.p===P.id&&(!o.order||e.o===String(o.order))))D.log.push({p:P.id,o:String(o.order||''),t,y:'non',up:0});
  iapSave1171();const got=iapApply1171();
  if(!had){if(o.restored)IAP1171.restored++;else{try{sfx('rare');vib([20,40,20]);}catch(e){}IAP1171.note={k:'ok',m:`${P.i} ${P.n}${josa(P.n,'을','를')} 받았어요${got.length?` (${got.join(' · ')} 포함)`:''}. 고맙습니다!`};toast(`${P.i} ${P.n}${josa(P.n,'이','가')} 준비됐어요!`,3.2);}
    setTimeout(()=>{iapSync1171();},800);}
  iapRefresh1171();return had?'own':'new';}
function iapRefresh1171(){try{updCoins();if($('#iapO').classList.contains('on'))renderIap1171();if($('#travel').classList.contains('on'))renderTravel1171();if($('#shop').classList.contains('on'))renderShop();iapSetUI1171();}catch(e){err1171(e);}}
/* 온라인 기능이 켜져 있을 때만 서버에도 남겨요(익명 사용자 번호 아래, 만들기만 가능) */
async function iapSync1171(){if(!guardOn()||iapOff1171()||IAP1171.syncing)return 0;const L=IAP1171.data.log.filter(e=>!e.up&&e.o);if(!L.length)return 0;IAP1171.syncing=true;let n=0;
  try{const a=await Online.token();for(const e of L){const id=String(e.o).replace(/[^A-Za-z0-9._-]/g,'_').slice(0,120);
      try{await Online.call('/iap/'+a.uid+'/orders?documentId='+encodeURIComponent(id),{method:'POST',body:JSON.stringify({fields:fsFields({uid:a.uid,pid:e.p,order:String(e.o),at:Math.round(e.t||0),type:e.y||'',ver:APP_VER})})});e.up=1;n++;}
      catch(er){if(/ 409$/.test(String(er&&er.message))){e.up=1;n++;}else throw er;}}
    IAP1171.syncErr='';}catch(er){IAP1171.syncErr=String(er&&er.message||er).slice(0,120);}
  finally{IAP1171.syncing=false;iapSave1171();}return n;}

/* ---- 드라이버: 폰 앱(Google Play) ---- */
const iapNative1171=()=>{const C=window.Capacitor;return !!(C&&(C.isNativePlatform?C.isNativePlatform():C.isNative)&&C.Plugins&&C.Plugins.PurchasePlugin);};
function iapScript1171(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=()=>res();s.onerror=()=>rej(new Error('script'));document.head.appendChild(s);});}
function iapPlayDrv1171(){let store=null,CP=null,GP=null;
  const prices=()=>{try{for(const p of store.products){const pr=p.pricing;if(pr&&pr.price&&IAP_BY1171[p.id])IAP1171.prices[p.id]=pr.price;}}catch(e){err1171(e);}};
  const onTx=tr=>{let con=false;try{const np=tr.nativePurchase||{},order=np.orderId||tr.transactionId||'',token=np.purchaseToken||tr.purchaseId||'',t=tr.purchaseDate?+new Date(tr.purchaseDate):Date.now();
      for(const pr of tr.products||[]){const P=IAP_BY1171[pr.id];if(!P)continue;if(P.type==='con')con=true;iapTx1171({pid:P.id,order,token,t,restored:!IAP1171.busy});}}catch(e){err1171(e);}
    /* 받은 뒤에 마무리: 코인 팩은 써 버리기(consume), 나머지는 확인(acknowledge). 이미 확인된 상품은 그대로 둬요 */
    try{if(con||!tr.isAcknowledged)tr.finish();}catch(e){err1171(e);}};
  const owned=()=>{try{for(const P of IAP_PRODUCTS1171){if(P.type!=='non')continue;if(store.owned(P.id)&&!iapOwn1171(P.id))iapTx1171({pid:P.id,order:'',t:Date.now(),restored:true});}}catch(e){err1171(e);}};
  return {name:'play',
    async init(){window.CdvPurchaseCapacitor={installed:true};await iapScript1171('vendor/cdv-purchase.js');CP=window.CdvPurchase;if(!CP||!CP.store)throw new Error('no store');
      store=CP.store;GP=CP.Platform.GOOGLE_PLAY;store.verbosity=CP.LogLevel.WARNING;
      store.register(IAP_PRODUCTS1171.map(p=>({id:p.id,type:p.type==='con'?CP.ProductType.CONSUMABLE:CP.ProductType.NON_CONSUMABLE,platform:GP})));
      store.when().productUpdated(()=>{prices();iapRefresh1171();}).approved(onTx).pending(()=>{IAP1171.note={k:'info',m:'결제를 확인하고 있어요. 끝나면 자동으로 들어와요.'};iapRefresh1171();}).receiptsReady(()=>{owned();iapRefresh1171();});
      store.error(e=>{try{if(e&&e.code===CP.ErrorCode.PAYMENT_CANCELLED)return;IAP1171.why=String(e&&e.message||'').slice(0,160);}catch(_){}});
      const errs=await store.initialize([GP]);prices();owned();if(errs&&errs.length&&!Object.keys(IAP1171.prices).length)throw new Error(String(errs[0]&&errs[0].message||'setup'));},
    async order(pid){const p=store.get(pid,GP),offer=p&&p.getOffer();if(!offer)return {st:'fail',msg:'상품 정보를 찾지 못했어요'};
      const er=await store.order(offer);if(er){if(er.code===CP.ErrorCode.PAYMENT_CANCELLED)return {st:'cancel'};return {st:'fail',msg:String(er.message||''),code:er.code};}return {st:'ok'};},
    async restore(){const er=await store.restorePurchases();if(er)return {st:'fail',msg:String(er.message||'')};owned();return {st:'ok'};},
    async retry(){await store.update();prices();owned();}};}
/* ---- 드라이버: 시험용(주소에 ?debug가 있을 때 __dbg.iapMock1171()로만 켜져요. 실제 결제는 일어나지 않아요) ---- */
const IAP_MOCK_KEY1171='summer-catch-iap-mockplay';
function iapMockDrv1171(opt){opt=opt||{};const M={next:'ok',seq:0,delay:opt.delay==null?60:opt.delay,noPrice:!!opt.noPrice};
  const play=()=>{try{return JSON.parse(localStorage.getItem(IAP_MOCK_KEY1171))||{};}catch(e){return {};}},put=o=>{try{localStorage.setItem(IAP_MOCK_KEY1171,JSON.stringify(o));}catch(e){}};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  return {name:'mock',M,
    async init(){await wait(M.delay);if(opt.fail)throw new Error('시험: 상점 연결 실패');if(!M.noPrice)IAP_PRODUCTS1171.forEach((p,i)=>{IAP1171.prices[p.id]='₩'+((i+1)*1100).toLocaleString()+' (시험)';});
      const o=play();for(const pid in o)if(IAP_BY1171[pid]&&IAP_BY1171[pid].type==='non')iapTx1171({pid,order:o[pid],t:Date.now(),restored:true});},
    async order(pid){await wait(M.delay);const n=M.next;M.next='ok';if(n==='cancel')return {st:'cancel'};if(n==='fail')return {st:'fail',msg:'시험: 결제 거절'};if(n==='pending'){IAP1171.note={k:'info',m:'결제를 확인하고 있어요. 끝나면 자동으로 들어와요.'};return {st:'ok'};}
      const order='TEST.'+Date.now().toString(36)+'-'+(++M.seq),P=IAP_BY1171[pid];if(P.type==='non'){const o=play();o[pid]=order;put(o);}
      iapTx1171({pid,order,token:'tok-'+order,t:Date.now()});return {st:'ok'};},
    async restore(){await wait(M.delay);const o=play();for(const pid in o)if(IAP_BY1171[pid]&&IAP_BY1171[pid].type==='non')iapTx1171({pid,order:o[pid],t:Date.now(),restored:true});return {st:'ok'};},
    async retry(){await this.init();}};}
async function iapInit1171(drv){if(drv)IAP1171.drv=drv;else if(!IAP1171.drv){if(!iapNative1171()){IAP1171.avail=false;IAP1171.state='off';return false;}IAP1171.drv=iapPlayDrv1171();}
  IAP1171.avail=true;IAP1171.state='loading';IAP1171.initAt=Date.now();IAP1171.why='';iapRefresh1171();
  const at=IAP1171.initAt;setTimeout(()=>{if(IAP1171.state==='loading'&&IAP1171.initAt===at){IAP1171.state='error';IAP1171.why=IAP1171.why||'Google Play 상점에 연결하지 못했어요';iapRefresh1171();}},20000);
  try{await IAP1171.drv.init();if(IAP1171.initAt===at)IAP1171.state='ready';}catch(e){if(IAP1171.initAt===at){IAP1171.state='error';IAP1171.why=IAP1171.why||String(e&&e.message||e).slice(0,160);}}
  iapApply1171();iapRefresh1171();return IAP1171.state==='ready';}
async function iapBuy1171(pid){const P=IAP_BY1171[pid];if(!P||IAP1171.busy)return 'busy';
  /* 보호자 확인 없이는 결제를 시작하지 않아요 */
  if(!pgOk1171()){pgOpen1171('shop',()=>{iapOpen1171();});return 'gate';}
  if(!IAP1171.avail||!IAP1171.drv){IAP1171.note={k:'err',m:'이 기기에서는 살 수 없어요. Google Play에서 받은 앱에서만 살 수 있어요.'};renderIap1171();return 'unavail';}
  if(iapOff1171()){IAP1171.note={k:'err',m:'📵 인터넷이 연결되지 않았어요. 연결된 뒤에 다시 해 주세요. 돈은 나가지 않았어요.'};renderIap1171();return 'offline';}
  if(P.type==='non'&&iapOwn1171(pid)){IAP1171.note={k:'ok',m:'이미 가지고 있어요.'};renderIap1171();return 'owned';}
  if(P.grant.reg&&regOpen1171(P.grant.reg)){IAP1171.note={k:'ok',m:'이미 열려 있는 지역이에요.'};renderIap1171();return 'owned';}
  if(!IAP1171.prices[pid]){IAP1171.note={k:'err',m:'상품 정보를 아직 받지 못했어요. 잠시 뒤에 다시 해 주세요.'};renderIap1171();return 'noprod';}
  IAP1171.busy=pid;IAP1171.note=null;renderIap1171();let r;
  try{r=await IAP1171.drv.order(pid);}catch(e){r={st:'fail',msg:String(e&&e.message||e)};}
  IAP1171.busy=null;PG1171.until=Math.max(PG1171.until,Date.now()+60e3);
  if(r.st==='cancel')IAP1171.note={k:'info',m:'결제를 취소했어요. 돈은 나가지 않았어요.'};
  else if(r.st!=='ok')IAP1171.note={k:'err',m:`결제하지 못했어요. 돈은 나가지 않았어요. 잠시 뒤에 다시 해 주세요.${r.msg?` (${esc(String(r.msg).slice(0,80))})`:''}`};
  else if(!IAP1171.note)IAP1171.note={k:'info',m:'결제를 확인하고 있어요. 끝나면 자동으로 들어와요.'};
  renderIap1171();return r.st;}
async function iapRestore1171(quiet){if(!IAP1171.avail||!IAP1171.drv){if(!quiet)toast('이 기기에서는 구매 복원을 쓸 수 없어요. Google Play에서 받은 앱에서 눌러 주세요',3.4);return 'unavail';}
  if(iapOff1171()){if(!quiet)toast('📵 인터넷이 연결되면 구매를 복원할 수 있어요',3);return 'offline';}
  if(IAP1171.busy)return 'busy';IAP1171.busy='restore';const n0=IAP1171.restored;iapRefresh1171();let r;
  try{if(IAP1171.state!=='ready'&&IAP1171.drv.retry){IAP1171.state='loading';await IAP1171.drv.retry();IAP1171.state='ready';}r=await IAP1171.drv.restore();}catch(e){r={st:'fail',msg:String(e&&e.message||e)};}
  IAP1171.busy=null;const n=IAP1171.restored-n0,have=IAP_PRODUCTS1171.filter(p=>p.type==='non'&&iapOwn1171(p.id)).length;
  const m=r.st!=='ok'?'구매를 복원하지 못했어요. 잠시 뒤에 다시 해 주세요.':n?`구매 ${n}개를 복원했어요!`:have?`가진 상품 ${have}개가 모두 들어와 있어요.`:'복원할 구매가 없어요. 코인 팩은 쓰면 없어지는 상품이라 복원되지 않아요.';
  IAP1171.note={k:r.st==='ok'?'ok':'err',m};if(!quiet&&!$('#iapO').classList.contains('on'))toast(m,3.4);iapRefresh1171();return r.st;}

/* ---- 보호자 상점 화면 ---- */
document.body.insertAdjacentHTML('beforeend',`<div class="ov v13" id="iapO" role="dialog" aria-label="보호자 상점"><div class="card"><div class="dh"><h2>👨‍👩‍👧 보호자 상점</h2><button class="x" id="bIapX" aria-label="닫기">✕</button></div><div id="iapB" class="v13b"></div></div></div>`);
const IAP_URL1171='https://github.com/leejiwoong/summer-catch/issues';
const iapDate1171=t=>{const d=new Date(t||0),z=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`;};
function iapStatus1171(){const S=IAP1171;if(S.note)return `<div class="iapSt ${S.note.k==='ok'?'ok':S.note.k==='info'?'info':''}" id="iapNote1171" role="status">${S.note.m}</div>`;
  if(!S.avail)return '<div class="iapSt info" id="iapNote1171">이 기기에서는 살 수 없어요. Google Play에서 받은 앱에서만 살 수 있어요. 여기서는 상품 내용만 볼 수 있어요.</div>';
  if(iapOff1171())return '<div class="iapSt" id="iapNote1171">📵 인터넷이 연결되지 않았어요. 연결되면 살 수 있어요. 이미 가진 상품은 그대로 쓸 수 있어요.</div>';
  if(S.state==='loading')return '<div class="iapSt info" id="iapNote1171">상품 정보를 불러오고 있어요…</div>';
  if(S.state==='error')return `<div class="iapSt" id="iapNote1171">Google Play 상점에 연결하지 못했어요. 이미 가진 상품은 그대로 쓸 수 있어요.<button id="bIapRetry">다시 연결</button></div>`;return '';}
function renderIap1171(){const S=IAP1171,B=$('#iapB');if(!B)return;const off=iapOff1171(),top=B.scrollTop;
  let h=`<p class="iapN">실제 돈으로 사는 상품이에요. 모두 <b>내용이 정해진 상품</b>이라 사면 적힌 그대로 받아요(뽑기 없음). 광고는 없어요. 사지 않아도 코인을 모아 모든 지역을 열 수 있어요.</p>`+iapStatus1171();
  for(const [g,gn] of IAP_GRP1171){const L=IAP_PRODUCTS1171.filter(p=>p.grp===g);if(!L.length)continue;h+=`<h3>${gn}</h3>`;
    for(const P of L){const own=P.type==='non'&&iapOwn1171(P.id),pr=S.prices[P.id],busy=S.busy===P.id;
      const covered=!own&&P.grant.reg&&iapOwn1171('region_pack_all'),byCoin=!own&&!covered&&P.grant.reg&&regHow1171(P.grant.reg)==='coin';
      let btn;if(own||covered||byCoin)btn=`<button class="own" disabled>${covered?'세계 탐험 패스에 포함':byCoin?'코인으로 열었어요':'가지고 있어요'}</button>`;
      else if(busy)btn='<button disabled>결제 중…</button>';
      else if(!S.avail)btn='<button disabled>앱에서만</button>';
      else if(!pr)btn=`<button disabled>${S.state==='loading'?'불러오는 중':'준비 중'}</button>`;
      else btn=`<button data-iap="${P.id}" ${S.busy||off?'disabled':''} aria-label="${esc(P.n)} ${esc(pr)}에 사기">${esc(pr)}</button>`;
      h+=`<div class="gi${own?' eq':''}" data-pid="${P.id}"><div class="ic">${P.i}</div><div class="tx">${P.n}<small>${P.d}${P.type==='con'?'':' 한 번 사면 계속 써요.'}</small></div>${btn}</div>`;}}
  h+=`<div class="iapF"><button id="bIapRestore" ${S.busy?'disabled':''}>🔄 구매 복원</button><button id="bIapLog">🧾 구매 내역 ${S.data.log.length}건</button><button id="bIapAsk">✉️ 문의하기 (앱 밖)</button></div>`;
  if(S.showLog)h+=`<div class="iapL" id="iapLog1171">${S.data.log.length?S.data.log.slice().reverse().slice(0,50).map(e=>{const P=IAP_BY1171[e.p];return `<div><b>${P?P.i+' '+P.n:esc(e.p)}</b><span>${iapDate1171(e.t)}</span><i>주문 번호 ${e.o?esc(e.o):'(복원됨)'}</i></div>`;}).join(''):'<div>아직 산 것이 없어요.</div>'}</div>`;
  h+=`<p class="iapN" style="margin-top:10px;background:none;padding:0 2px">결제는 Google Play가 처리해요. 환불은 Google Play 정책을 따라요. 가진 상품은 이 기기의 Google 계정에 들어 있어서, 앱을 다시 깔아도 '구매 복원'으로 돌아와요.</p>`;
  B.innerHTML=h;B.scrollTop=top;}
function iapShow1171(focus){IAP1171.note=null;IAP1171.showLog=false;menuSet(false);renderIap1171();$('#iapO').classList.add('on');try{resetInput();}catch(e){}
  if(focus){const h=[...document.querySelectorAll('#iapB h3')];const i=IAP_GRP1171.findIndex(g=>g[0]===focus);if(h[i])$('#iapB').scrollTop=Math.max(0,h[i].offsetTop-60);}else $('#iapB').scrollTop=0;
  if(IAP1171.avail&&IAP1171.state==='error'&&IAP1171.drv&&IAP1171.drv.retry)iapInit1171();}
/* 상점은 늘 보호자 확인 뒤에 열려요 */
function iapOpen1171(focus){pgOpen1171('shop',()=>iapShow1171(focus));}
function iapClose1171(){$('#iapO').classList.remove('on');}
$('#bIapX').addEventListener('click',iapClose1171);
$('#iapB').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.iap){try{sfx('tap');}catch(_){}iapBuy1171(b.dataset.iap);return;}
  if(b.id==='bIapRestore'){try{sfx('tap');}catch(_){}iapRestore1171();return;}
  if(b.id==='bIapRetry'){iapInit1171();return;}
  if(b.id==='bIapLog'){IAP1171.showLog=!IAP1171.showLog;renderIap1171();if(IAP1171.showLog){const l=$('#iapLog1171');if(l)l.scrollIntoView({block:'nearest'});}return;}
  if(b.id==='bIapAsk'){pgOpen1171('link',()=>{try{window.open(IAP_URL1171,'_blank','noopener');}catch(er){err1171(er);}});return;}});
addEventListener('online',()=>{try{if($('#iapO').classList.contains('on'))renderIap1171();if(IAP1171.avail&&IAP1171.state==='error')iapInit1171();iapSync1171();}catch(e){}});
addEventListener('offline',()=>{try{if($('#iapO').classList.contains('on'))renderIap1171();}catch(e){}});

/* ---- 후원자 팩: 칭호 · 배지 · 도감 특별 표지 ---- */
ACH_BY.sup1171={id:'sup1171',c:0,n:'후원자',d:'후원자 팩',ti:'💚 후원자',rw:{}};
{const _ra=renderAch;renderAch=function(){const r=_ra.apply(this,arguments);try{if(save.ach&&save.ach.sup1171){const box=$('#achTop .ttlbox');if(box&&!box.querySelector('[data-ti="sup1171"]')){
      let t=box.querySelector('.ttls');if(!t){const sm=box.querySelector('small');if(sm)sm.remove();box.insertAdjacentHTML('beforeend',`<div class="ttls"><button data-ti="" class="${!titleStr()?'on':''}">없음</button></div>`);t=box.querySelector('.ttls');}
      t.insertAdjacentHTML('beforeend',`<button data-ti="sup1171" class="${save.title==='sup1171'?'on':''}">${esc(ACH_BY.sup1171.ti)}</button>`);}}}catch(e){err1171(e);}return r;};}
$('#dex .dh h2').insertAdjacentHTML('beforeend','<span id="dexSup1171" aria-label="후원자 도감">💚 후원자 도감</span>');
{const _rd=renderDex;renderDex=function(){const r=_rd.apply(this,arguments);try{for(const b of document.querySelectorAll('#dTabs button[data-r]')){if(REGIONS[b.dataset.r]&&!regOpen1171(b.dataset.r)&&!b.classList.contains('lk1171')){b.classList.add('lk1171');b.insertAdjacentText('afterbegin','🔒 ');}}}catch(e){err1171(e);}return r;};}

/* ---- 들어가는 길: 메뉴 · 설정(아이·보호자) ---- */
$('#bShop').insertAdjacentHTML('afterend','<button class="mi" id="bIap1171"><span class="emi">👨‍👩‍👧</span><span>보호자 상점 🔒</span></button>');
$('#bIap1171').addEventListener('click',()=>{try{sfx('tap');}catch(e){}menuSet(false);iapOpen1171();});
(function(){const sg=$('#sg118');if(!sg)return;
  sg.insertAdjacentHTML('beforeend',`<div class="srow" style="margin-top:6px"><span>보호자 상점<br><small style="font-size:12px;color:#56705e" id="iapSet1171"></small></span></div><div class="pr1171"><button class="st" id="bSetIap1171">👨‍👩‍👧 보호자 상점 열기</button><button id="bSetRestore1171">🔄 구매 복원</button></div>`);
  $('#bSetIap1171').addEventListener('click',()=>{try{sfx('tap');}catch(e){}$('#settings').classList.remove('on');iapOpen1171();});
  $('#bSetRestore1171').addEventListener('click',()=>{try{sfx('tap');}catch(e){}iapRestore1171();});})();
function iapSetUI1171(){const el=$('#iapSet1171');if(!el)return;const n=IAP_PRODUCTS1171.filter(p=>p.type==='non'&&iapOwn1171(p.id)).length;
  el.textContent=(n?`가진 상품 ${n}개 · `:'')+'실제 돈으로 사는 상품은 보호자 확인 뒤에만 볼 수 있어요'+(iapOwn1171('supporter_pack')?' · 💚 후원해 주셔서 고마워요':'');}
iapSetUI1171();

/* ---- 앱 안 안내문: 결제·구매 기록·백업 반영 ---- */
INFO14.privacy=INFO14.privacy
  .replace(/시행일: 2026년 12월 \d+일/,'시행일: 2026년 12월 25일')
  .replace('설정은 이 기기(앱 저장소)에만 저장돼요.','설정, 구매 기록(상품 이름표·주문 번호·산 시각)은 이 기기(앱 저장소)에 저장돼요.')
  .replace('기기 구분용 임의 번호</li></ul>','기기 구분용 임의 번호</li><li><b>구매 기록</b>(보호자 상점에서 샀고 온라인 기능이 켜져 있을 때만): 상품 이름표(ID), 주문 번호, 산 시각</li></ul>')
  .replace('광고와 분석 도구도 넣지 않았어요.','광고와 분석 도구도 넣지 않았어요. 결제에 쓰는 카드 같은 정보는 Google Play가 처리하고 앱은 받지 않아요.')
  .replace('친구 방·전체 랭킹·하트·선물 같은 온라인 기능은 처음에 꺼져 있고','친구 방·전체 랭킹·하트·선물·기록 백업 같은 온라인 기능은 처음에 꺼져 있고')
  .replace('<h4>8. 문의</h4>','<h4>8. 결제</h4><p>실제 돈으로 사는 상품은 보호자 확인(보호자 태어난 해와 계산 문제)을 거친 보호자 상점에서만 살 수 있어요. 모두 내용이 정해진 상품이고 뽑기와 광고는 없어요.</p><h4>9. 문의</h4>');
INFO14.terms=INFO14.terms.replace(/<h4>무료 게임<\/h4><p>[^<]*<\/p>/,'<h4>무료로 놀고, 원하면 살 수 있어요</h4><p>여름방학 채집왕은 무료로 놀 수 있어요. 광고는 없어요. 지역 패스·코인 같은 상품은 보호자 확인을 거친 보호자 상점에서만 살 수 있고, 모두 내용이 정해진 상품이에요(뽑기 없음). 사지 않아도 코인을 모아 모든 지역을 열 수 있어요. 결제는 Google Play가 처리하고, 환불은 Google Play 정책을 따라요.</p>')
  .replace('친구 방, 전체 랭킹, 백업만 인터넷이 필요해요.','친구 방, 전체 랭킹, 백업, 보호자 상점만 인터넷이 필요해요.');
INFO14.oss=INFO14.oss.replace('<li><b>Jua 글꼴</b>','<li><b>cordova-plugin-purchase</b> (capacitor-plugin-cdv-purchase, 인앱결제): MIT License, © Jean-Christophe Hoelt</li><li><b>Jua 글꼴</b>');

/* ================= 화면 다듬기: 다음 목표 길잡이에 '다음 지역 열기' ================= */
function regNext1171(){let best=null;for(const r of Object.values(REGIONS)){if(regOpen1171(r.id))continue;if(!best||r.unlockCoin<best.unlockCoin)best=r;}return best;}
{const _g=goals1300;goals1300=function(){const G=_g.apply(this,arguments);try{
    /* 잠긴 지역으로 가 보라는 안내는 '열어 봐요'로 바꿔요 */
    for(const g of G)if(g&&g.k==='dex'&&g.reg&&!regOpen1171(g.reg)){const r=REGIONS[g.reg];g.t=`🔒 ${r.name}에 새 친구 ${regSpecies(r.id).length}종`;g.sub=`이 지역 도감은 다 모았어요! ${r.name}${josa(r.name,'은','는')} 코인 🪙${r.unlockCoin.toLocaleString()}으로 열 수 있어요`;}
    const r=regNext1171();if(r&&!G.some(g=>g&&g.k==='reg1171')){const ok=save.coins>=r.unlockCoin,left=Object.values(REGIONS).filter(x=>!regOpen1171(x.id)).length;
      const it={k:'reg1171',t:`🔓 ${ok?'열 수 있어요':'다음 지역 열기'}: ${r.name}`,sub:ok?'비행장이나 여기서 바로 열 수 있어요':`🪙${(r.unlockCoin-save.coins).toLocaleString()} 더 모으면 돼요 · 잠긴 지역 ${left}곳`,r:ok?1:Math.min(0.99,save.coins/r.unlockCoin),rw:`🪙${r.unlockCoin.toLocaleString()}`,btn:'지역 보기',go:'travel1171'};
      G.splice(Math.min(2,G.length),0,it);}
    G1300.last=G;}catch(e){err1171(e);}return G;};}
{const _gg=goGo1300;goGo1300=function(go){if(go==='travel1171'){$('#quest').classList.remove('on');G1300.go++;openTravel(true);return;}return _gg.apply(this,arguments);};}

/* ---- 켤 때: 가진 상품 다시 확인(복원) · 안내 한 번 ---- */
iapApply1171();
setTimeout(()=>{iapInit1171().then(()=>{iapSync1171();}).catch(err1171);},1200);
setInterval(()=>{try{if(!started||paused())return;
  if(save.mig1171&&!save.tips.mig1171){const n=save.mig1171;tip('mig1171',`✈️ 업데이트 소식: 다녀온 지역 ${n}곳은 그대로 열려 있어요. 새 지역은 코인을 모아 하나씩 열어요`);}
  else if(!guardOn()&&save.cloud&&save.cloud.code&&!save.tips.cl1171)tip('cl1171','☁️ 기록 백업은 이제 보호자 확인 뒤에 이어져요. 메뉴 → 기록 백업에서 확인해 주세요');}catch(e){}},4000);

if(window.__dbg){Object.assign(window.__dbg,{ECO1171,E1171,ACH_OLD1171,IAP1171,IAP_PRODUCTS1171,PG1171,FEED1171,regOpen1171,regHow1171,regBuy1171,regUnlock1171,regVisited1171,regNext1171,renderTravel1171,
  openTravel:v=>openTravel(v),travelTo:id=>travelTo(id),TR1171,petCap:()=>petCap(),petStepCost1171,iapOwn1171,iapTx1171,iapBuy1171,iapRestore1171,iapOpen1171,iapShow1171,iapClose1171,iapInit1171,iapSync1171,iapApply1171,pgOpen1171,pgOk1171,confirm1171,
  /* 시험용 상점: 실제 결제 없이 구매·취소·실패·복원 흐름을 확인해요 */
  iapMock1171:opt=>iapInit1171(iapMockDrv1171(opt)),
  /* 보호자 문제의 답(자동 점검용) */
  pgAns1171:()=>G1250.q&&G1250.q.ans,
  eco1171:()=>({regs:Object.values(REGIONS).map(r=>({id:r.id,n:r.name,c:r.unlockCoin,sp:regSpecies(r.id).length})),feed:ECO1171.feed,feedSp:ECO1171.feedSp,petStep:ECO1171.petStep,petStepC:ECO1171.petStepC,petMax:ECO1171.petMax,
    combo:(()=>{const n=CB.n,t=CB.t;CB.n=0;CB.t=0;const a=[];for(let i=0;i<8;i++)a.push(comboHit());CB.n=n;CB.t=t;$('#combo').classList.remove('on');return a;})(),
    bonus:{c:30,s:2},dex5:{c:10,s:2},farmCapH:farmCapH(),petRate1:(()=>{try{const sp=SPECIES.find(x=>(x.tier||1)===1);return petRate({id:sp.id}).c;}catch(e){return null;}})(),firstDust:{k:1,leg:3},ach:ACH.map(a=>({id:a.id,c:a.rw&&a.rw.c||0,s:a.rw&&a.rw.s||0})),achOld:ACH_OLD1171,iap:IAP_PRODUCTS1171.map(p=>({id:p.id,type:p.type,n:p.n,grant:p.grant}))})});
  /* 디버그로 지역을 옮기면 그 지역은 연 것으로 해요(자동 점검이 잠긴 지역에서 다시 켜도 그 자리에 있게) */
  window.__dbg.travel=id=>{regUnlock1171(id);return buildRegion(id,true);};}
