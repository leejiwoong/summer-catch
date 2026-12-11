/* ================= v1.17 저장 안전 (기기 안 자동 백업 · 망가진 기록 되살리기) =================
   - 게임을 하는 동안 10분마다(그리고 앱을 내릴 때) 이 폰 안에 기록을 자동 백업해요. 최근 3개와 '가장 많이 잡았던 때' 1개를 남겨요.
     잡은 수·도감이 갑자기 줄어든 기록이 들어와도 가장 좋았던 백업은 밀려나지 않아요.
   - 켤 때 기록 파일이 망가져 있으면(읽을 수 없거나 도감이 없음) 지우지 않고 따로 보관한 뒤, 가장 최근의 정상 백업으로 되살려요.
     (되살리는 코드는 저장 부분(loadSaveSafe)에 있어요. 이전 버전 코드가 기록을 덮어쓰기 전에 돌아야 해서요.)
   - 저장 공간이 꽉 차서 저장이 안 되면 오래된 백업·망가진 파일을 줄여 자리를 만들고 다시 저장해요. 그래도 안 되면 한 번 알려 줘요.
   - 메뉴 → 기록 백업 화면 아래에 '기기 안 자동 백업' 상태를 보여 주고, 🐞 문제 알리기에도 백업 상태가 들어가요.
*/
const BAK117={gap:10*60*1000,keep:3,last:0,warned:false,told:false,taken:0};
const bakScore117=b=>(b.t||0)*1e4+(b.n||0);
function bakList117(key){try{const a=JSON.parse(localStorage.getItem(BAK_KEY(key||SAVE_KEY)));return Array.isArray(a)?a.filter(b=>b&&typeof b.s==='string'):[];}catch(e){return [];}}
function brokenKeys117(key){const p=(key||SAVE_KEY)+':broken:',out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(p))out.push(k);}}catch(e){}return out.sort();}
function bakTake117(force){
  if((typeof RESTORING!=='undefined'&&RESTORING)||!saveOK(save))return false;
  const a=bakList117(),now=Date.now(),s=JSON.stringify(save);let rec=a.filter(b=>!b.best),best=a.find(b=>b.best)||null;
  if(!force&&rec[0]&&now-rec[0].at<BAK117.gap)return false;
  if(rec[0]&&rec[0].s===s)return false;
  rec.unshift({at:now,v:save.v|0,n:Object.keys(save.dex).length,t:save.total|0,c:save.coins|0,s});
  while(rec.length>BAK117.keep){const d=rec.pop();if(!best||bakScore117(d)>=bakScore117(best))best=Object.assign({},d,{best:1});}
  if(best&&rec.some(b=>bakScore117(b)>=bakScore117(best)))best=null;/* 최근 백업이 이미 더 많이 잡은 기록이면 따로 남길 필요 없음 */
  const out=best?rec.concat([best]):rec;
  try{localStorage.setItem(BAK_KEY(SAVE_KEY),JSON.stringify(out));BAK117.last=now;BAK117.taken++;return true;}
  catch(e){try{storeFree117();localStorage.setItem(BAK_KEY(SAVE_KEY),JSON.stringify(out.slice(0,1)));BAK117.last=now;return true;}catch(e2){return false;}}}
/* 저장 공간 만들기: 망가진 파일은 기록마다 가장 최근 1개만, 자동 백업은 기록마다 1개만 남겨요. 지운 게 있으면 true */
function storeFree117(){let freed=false;const keys=[];try{for(let i=0;i<localStorage.length;i++)keys.push(localStorage.key(i));}catch(e){return false;}
  const brokenBy={};for(const k of keys){const m=k&&k.match(/^(.*):broken:(\d+)$/);if(m)(brokenBy[m[1]]=brokenBy[m[1]]||[]).push(k);}
  for(const b in brokenBy){const l=brokenBy[b].sort();for(const k of l.slice(0,-1)){try{localStorage.removeItem(k);freed=true;}catch(e){}}}
  for(const k of keys){if(!k||!k.startsWith('summer-catch-bak:'))continue;try{const a=JSON.parse(localStorage.getItem(k));if(Array.isArray(a)&&a.length>1){localStorage.setItem(k,JSON.stringify(a.slice(0,1)));freed=true;}}catch(e){}}
  return freed;}
/* 망가진 파일은 기록마다 최근 2개까지만 보관 */
function brokenTrim117(){const l=brokenKeys117();for(const k of l.slice(0,-2)){try{localStorage.removeItem(k);}catch(e){}}}
function bakLine117(){const a=bakList117(),br=brokenKeys117().length;
  return `기기 안 백업: ${a.length}개${a[0]?` (최근 ${ago14(a[0].at)}, 도감 ${a[0].n}·잡은 수 ${a[0].t})`:''}${a.some(b=>b.best)?' · 최고 기록 보관':''}${br?` · 망가진 파일 ${br}개 보관`:''}${SAVE_RECOVER?` · 이번에 ${SAVE_RECOVER.from==='bak'?'백업에서 되살림':'읽지 못해 새로 시작'}`:''}${SAVE_FAIL?` · 저장 실패 ${SAVE_FAIL}번`:''}`;}
(function bak117Init(){
  try{brokenTrim117();}catch(e){}
  if(SAVE_RECOVER)console.warn('[save] 기록 파일이 망가져 있었어요:',JSON.stringify(SAVE_RECOVER));
  /* 시작 화면·출석 보상 같은 창이 다 닫히고 잠시 뒤 알려 주고(다른 알림에 덮이지 않게), 20초 뒤 첫 백업 */
  let calm=0;const iv=setInterval(()=>{const busy=($('#start')&&$('#start').classList.contains('on'))||(typeof paused==='function'&&paused())||document.querySelector('.ov.on');calm=busy?0:calm+1;if(calm<3)return;clearInterval(iv);
    if(SAVE_RECOVER&&!BAK117.told){BAK117.told=true;
      toast(SAVE_RECOVER.from==='bak'?`🛟 기록 파일이 망가져 있어서 ${ago14(SAVE_RECOVER.at)} 자동 백업으로 되살렸어요`:'🛟 기록 파일을 읽지 못해 새로 시작했어요. 망가진 파일은 지우지 않고 보관해 두었어요 (설정 → 🐞 알리기로 알려 주세요)',6);}
    setTimeout(()=>{try{bakTake117(false);}catch(e){}},20000);},600);
  setInterval(()=>{try{bakTake117(false);}catch(e){}
    if(SAVE_FAIL&&!BAK117.warned){BAK117.warned=true;toast('⚠️ 폰 저장 공간이 부족해서 기록을 저장하지 못했어요. 메뉴 → 기록 백업으로 서버에 올려 두세요',6);}},60*1000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){try{bakTake117(false);}catch(e){}}});
})();
if(typeof renderCloud==='function'){const _rc117=renderCloud;renderCloud=function(){_rc117();try{const a=bakList117(),br=brokenKeys117().length,B=$('#clBody');if(!B)return;
  B.insertAdjacentHTML('beforeend',`<div class="sg" id="bak117"><h3>🛟 기기 안 자동 백업</h3><p class="zn">${a.length?`이 폰 안에 기록이 ${a.length}개 보관돼 있어요 (가장 최근 ${ago14(a[0].at)}). 기록 파일이 망가지면 켤 때 자동으로 되살려요.`:'게임을 조금 더 하면 이 폰 안에 자동 백업이 생겨요.'}${br?` 망가진 파일 ${br}개도 지우지 않고 보관 중이에요.`:''}</p></div>`);}catch(e){}};}
if(typeof bugText==='function'){const _bt117=bugText;bugText=function(){let t=_bt117();try{t+='\n'+bakLine117();}catch(e){}return t;};}
if(window.__dbg)Object.assign(window.__dbg,{BAK117,bakTake117,bakList117,brokenKeys117,storeFree117,bakLine117,get SAVE_RECOVER(){return SAVE_RECOVER;},get SAVE_FAIL(){return SAVE_FAIL;},loadSaveSafe});
