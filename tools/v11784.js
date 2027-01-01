/* ================= v1.178 첫 출시는 결제 없이: 인앱 결제 스위치 IAP_ON1178 (DESIGN 37장) =================
   2027-01-01 지웅님 확정: 사업자 정보가 준비될 때까지 첫 출시는 무료 · 광고 없음 · 결제 없음.
   v1.171의 상품 11개 · 보호자 상점 · 결제 코드는 지우지 않고, 이 스위치 하나로 꺼 둬요.
   - 꺼져 있으면(false): 보호자 상점으로 가는 길(메뉴 · 여행 창 · 설정)과 '구매 복원'이 안 보이고, 결제 라이브러리를 읽지 않고,
     상점 열기 · 구매 · 복원 함수는 아무 일도 하지 않아요. 앱 안 개인정보 처리방침 · 이용 안내도 '결제 없음' 글로 바뀌어요.
     지역 잠금 · 코인으로 지역 열기 · 코인 경제 · 저장(v14)은 그대로예요. 잠긴 22곳은 모두 코인으로 열 수 있어요.
   - 다시 켜려면: 아래 IAP_ON1178을 true로 바꾸고, store-api36의 package.json에 capacitor-plugin-cdv-purchase 13.20.1을 다시 넣어요(DESIGN 37장 순서).
   - 기기에 남은 구매 기록(설정 'summer-catch-iap')과 이미 받은 상품은 건드리지 않아요. 켜면 그대로 돌아와요.
   문의처는 스위치와 상관없이 운영자 smartbear · ljw1235@gmail.com 이에요. */
const IAP_ON1178=false;
const IO1178={on:IAP_ON1178,err:null,n:0,op:'smartbear',mail:'ljw1235@gmail.com',day:'2027년 1월 1일',txt:{},miss:[]};
const ioErr1178=e=>{IO1178.n++;IO1178.err=IO1178.err||String(e&&e.stack||e).slice(0,300);};
/* 글 바꾸기: 못 찾으면 miss에 적어 자동 점검이 알아채게 해요 */
const ioRep1178=(s,a,b,k)=>{const r=s.replace(a,b);if(r===s)IO1178.miss.push(k);return r;};

/* ---- 앱 안 안내문: 문의처(늘) + 결제 켬/끔 두 벌 ---- */
(function(){try{
  const ask=`<p>운영자: ${IO1178.op}<br>이메일: ${IO1178.mail}</p>`;
  let pOn=INFO14.privacy,tOn=INFO14.terms;
  pOn=ioRep1178(pOn,/시행일: 20\d\d년 \d+월 \d+일/,'시행일: '+IO1178.day,'day');
  pOn=ioRep1178(pOn,'<p>GitHub: github.com/leejiwoong/summer-catch/issues</p>',ask,'ask');
  let pOff=pOn;
  pOff=ioRep1178(pOff,'설정, 구매 기록(상품 이름표·주문 번호·산 시각)은 이 기기(앱 저장소)에 저장돼요.','설정은 이 기기(앱 저장소)에만 저장돼요.','p1');
  pOff=ioRep1178(pOff,'<li><b>구매 기록</b>(보호자 상점에서 샀고 온라인 기능이 켜져 있을 때만): 상품 이름표(ID), 주문 번호, 산 시각</li>','','p2');
  pOff=ioRep1178(pOff,' 결제에 쓰는 카드 같은 정보는 Google Play가 처리하고 앱은 받지 않아요.',' 앱 안에서 돈을 내고 사는 것(인앱 결제)도 없어요.','p3');
  pOff=ioRep1178(pOff,/<h4>8\. 결제<\/h4><p>[^<]*<\/p><h4>9\. 문의<\/h4>/,'<h4>8. 문의</h4>','p8');
  let tOff=tOn;
  tOff=ioRep1178(tOff,/<h4>무료로 놀고, 원하면 살 수 있어요<\/h4><p>[^<]*<\/p>/,'<h4>무료 게임</h4><p>여름방학 채집왕은 무료 게임이에요. 광고도 결제도 없어요. 잠긴 지역은 놀면서 모은 코인으로 모두 열 수 있어요.</p>','t1');
  tOff=ioRep1178(tOff,'친구 방, 전체 랭킹, 백업, 보호자 상점만 인터넷이 필요해요.','친구 방, 전체 랭킹, 백업만 인터넷이 필요해요.','t2');
  IO1178.txt={pOn,pOff,tOn,tOff};
}catch(e){ioErr1178(e);}})();

/* ---- 상점으로 가는 길 숨기기 ---- */
document.head.insertAdjacentHTML('beforeend','<style id="ioCss1178">.iapoff1178 #bIap1171,.iapoff1178 #bTrStore1171,.iapoff1178 #iapO,.iapoff1178 .ioH1178{display:none!important}</style>');
(function(){try{const a=$('#iapSet1171'),b=$('#bSetIap1171');
  if(a&&a.closest('.srow'))a.closest('.srow').classList.add('ioH1178');
  if(b&&b.parentElement&&b.parentElement.id!=='sg118')b.parentElement.classList.add('ioH1178');}catch(e){ioErr1178(e);}})();

function ioApply1178(){try{const off=!IO1178.on;
  document.documentElement.classList.toggle('iapoff1178',off);
  if(IO1178.txt.pOn){INFO14.privacy=off?IO1178.txt.pOff:IO1178.txt.pOn;INFO14.terms=off?IO1178.txt.tOff:IO1178.txt.tOn;}
  if(off){const o=$('#iapO');if(o)o.classList.remove('on');IAP1171.avail=false;IAP1171.state='off';IAP1171.drv=null;IAP1171.note=null;}
  try{if($('#infoO').classList.contains('on'))renderInfo();}catch(e){}
  try{if($('#travel').classList.contains('on'))renderTravel1171();}catch(e){}
}catch(e){ioErr1178(e);}}

/* ---- 꺼져 있으면 상점 · 구매 · 복원 · 결제 라이브러리 읽기를 모두 막아요 (원래 함수는 그대로) ---- */
{const _f=iapInit1171;iapInit1171=async function(){if(!IO1178.on){IAP1171.avail=false;IAP1171.state='off';return false;}return _f.apply(this,arguments);};}
{const _f=iapOpen1171;iapOpen1171=function(){if(!IO1178.on)return;return _f.apply(this,arguments);};}
{const _f=iapShow1171;iapShow1171=function(){if(!IO1178.on)return;return _f.apply(this,arguments);};}
{const _f=iapBuy1171;iapBuy1171=async function(){if(!IO1178.on)return 'off';return _f.apply(this,arguments);};}
{const _f=iapRestore1171;iapRestore1171=async function(){if(!IO1178.on)return 'off';return _f.apply(this,arguments);};}
ioApply1178();

if(window.__dbg){Object.assign(window.__dbg,{IO1178,iapInit1171,iapOpen1171,iapShow1171,iapBuy1171,iapRestore1171,
  iapMock1171:opt=>iapInit1171(iapMockDrv1171(opt)),
  /* 자동 점검용: 결제를 잠깐 켜서 v1.171 상점 흐름을 그대로 확인해요(새로 켜면 다시 꺼져 있어요) */
  iapOn1178:v=>{IO1178.on=!!v;ioApply1178();return IO1178.on;},
  ioAudit1178:()=>{const vis=q=>{const e=$(q);if(!e)return null;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&r.width>0&&r.height>0;};
    const disp=q=>{const e=$(q);return e?getComputedStyle(e).display:null;};
    const pay=/결제는 Google Play|보호자 상점|구매 기록|지역 패스|실제 돈/;
    return {err:IO1178.err,miss:IO1178.miss.slice(),on:IO1178.on,cls:document.documentElement.classList.contains('iapoff1178'),
      menu:disp('#bIap1171'),trav:disp('#bTrStore1171'),setRow:disp('#bSetIap1171')&&getComputedStyle($('#bSetIap1171').parentElement).display,setNote:$('#iapSet1171')?getComputedStyle($('#iapSet1171').closest('.srow')).display:null,shop:disp('#iapO'),
      avail:IAP1171.avail,state:IAP1171.state,cdv:typeof window.CdvPurchase,scr:document.querySelectorAll('script[src*="cdv-purchase"]').length,
      payP:pay.test(INFO14.privacy),payT:pay.test(INFO14.terms),mailP:INFO14.privacy.includes(IO1178.mail)&&INFO14.privacy.includes(IO1178.op),git:/summer-catch\/issues/.test(INFO14.privacy),
      day:(INFO14.privacy.match(/시행일: [^·<]*/)||[''])[0].trim(),
      regs:Object.values(REGIONS).map(r=>r.unlockCoin),lockN:Object.values(REGIONS).filter(r=>r.unlockCoin>0).length,sum:Object.values(REGIONS).reduce((a,r)=>a+r.unlockCoin,0)};}});}

/* 메뉴 점검(dzAudit1173)은 숨긴 단추(높이 0)까지 재서, 결제를 끄면 '버튼 48 이상·아이콘 한 크기'가 틀리게 나와요. 보이는 단추만 다시 재요(결제를 켜면 전과 같은 값). */
try{if(window.__dbg&&__dbg.dzAudit1173){const f0=__dbg.dzAudit1173;__dbg.dzAudit1173=function(){const o=f0.apply(this,arguments);
  try{const mp=$('#menuP');if(mp&&mp.classList.contains('open')&&o.mn){const vis=e=>e.getClientRects().length>0;
    o.mn.minH=Math.min(...[...mp.querySelectorAll('.mi')].filter(vis).map(b=>Math.round(b.getBoundingClientRect().height)));
    o.mn.icon=[...mp.querySelectorAll('.mi>svg,.mi>.emi')].filter(vis).map(e=>Math.round(e.getBoundingClientRect().width)).filter((v,i,a)=>a.indexOf(v)===i);}}catch(e){IO1178.err=IO1178.err||String(e&&e.message||e);}
  return o;};}}catch(e){}
