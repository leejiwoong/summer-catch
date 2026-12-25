/* ================= v1.108 새달 밤 별똥별 · 달 관찰 탐험 미션 =================
   - v1.106 달 모양·v1.107 단짝과 달 구경을 v1.101 별똥별·v1.82 탐험 미션과 이어요.
   - 새달(🌑) 맑은 밤은 하늘이 깜깜해서 별똥별이 더 자주 지나가요(평소 45~80초마다 → 20~35초마다).
       밤이 시작되고 하늘이 보이면 한 번 "🌑 달이 숨은 밤! 별똥별이 더 자주 지나가요" 알림. 같이 다니는 친구도 새달 밤엔 별똥별을 말해 줘요.
   - 도감 '⭐ 별자리' 수첩의 🌙 달 상자에 '🌑 새달까지 n밤(별똥별 잘 보이는 밤)'.
   - 탐험 미션(쌍안경이 있는 아이의 셋째 미션) 후보에 '🌙 밤하늘의 달 관찰하기'(🪙50 ✨1)를 더해요.
       달을 관찰하면(v1.106 가운데 동그라미로 바라보기) 1/1. 미션 창 바로가기 '🌙 달 보기'는 달이 보이는 밤으로 바꾸고 달 쪽을 바라봐요(v1.107 moonGo1107).
       미션 갱신은 다음 날(자정)부터예요. 이미 만들어진 오늘 미션은 바꾸지 않아요.
   - 저장: 새 칸 없음. 일일 미션 목록(save.q.list)에 새 이름 'moon'이 들어갈 수 있을 뿐이에요(저장 v13 그대로).
*/
const DM1108={iv:[20,35],shownN:-1,nightN:-1,nightAt:0,fast:0,show:0,force:null,err:null,qev:0,go:0};
function dmErr1108(e){if(!DM1108.err){DM1108.err=String(e&&e.stack||e);console.warn('dm1108',e);}}
/* 맑은 새달 밤인가(구름 많으면 아님) */
function dmDark1108(){if(DM1108.force!=null)return !!DM1108.force;if(!isNight)return false;try{if(moonShowK1106()!==0)return false;let ov=0;try{ov=skyU.overc.value;}catch(e){}return ov<=0.45;}catch(e){return false;}}
function dmTick1108(){const id=MN1106.nightId,now=performance.now();
  if(!isNight){DM1108.nightAt=0;return;}
  if(DM1108.nightN!==id){DM1108.nightN=id;DM1108.nightAt=now;}
  if(!dmDark1108())return;
  /* 별똥별 간격 줄이기: 다음 별똥별이 iv보다 멀면 당겨요 */
  if(MET1101.next!=null&&MET1101.next>DM1108.iv[1]+0.5){MET1101.next=R(DM1108.iv[0],DM1108.iv[1]);DM1108.fast++;}
  /* 밤마다 한 번 알림(밤 시작 2초 뒤, 하늘이 보일 때) */
  if(DM1108.shownN!==id&&now-DM1108.nightAt>2000){let ok=false;try{ok=metSky1101();}catch(e){}
    if(ok){DM1108.shownN=id;DM1108.show++;toast('🌑 오늘은 달이 숨은 밤! 하늘이 깜깜해서 별똥별이 더 자주 지나가요 🌠',3.4);}}}
setInterval(()=>{try{dmTick1108();}catch(e){dmErr1108(e);}},500);
/* 같이 다니는 친구: 새달 밤엔 별똥별 이야기 */
{const _l1108=cmMoonLine1107;cmMoonLine1107=function(){const t=_l1108.apply(this,arguments);try{if(t&&moonShowK1106()===0){const p=cmpPet198();
  if(p&&dmDark1108())return `${p.nm}: 오늘은 달이 숨는 밤(🌑 새달)이야. 하늘이 깜깜해서 별똥별이 자주 지나가! 같이 찾아보자 🌠`;}}catch(e){dmErr1108(e);}return t;};}
/* 수첩 🌙 상자: 새달까지 n밤 */
{const _b1108=moonBox1106;moonBox1106=function(){let h=_b1108.apply(this,arguments);try{const kn=moonNextK1106(),d=(8-kn)%8;
  const f=d===0?(isNight?'🌑 오늘이 새달 · 별똥별 잘 보이는 밤':'🌑 오늘 밤이 새달 · 별똥별 잘 보이는 밤'):`🌑 새달까지 ${d}밤 · 그 밤엔 별똥별이 자주 보여요`;
  h=h.replace('<small>',`<small><b class="mnD1108">${f}</b><br>`);}catch(e){dmErr1108(e);}return h;};}

/* ---- 탐험 미션: 🌙 달 관찰하기 ---- */
const QX1108={k:'moon',g:[1],t:g=>'🌙 밤하늘의 달 관찰하기',rw:{c:15,s:1},night:true};
QX182.push(QX1108);QX182K.add('moon');QD.push(QX1108);X182.ev.moon=0;
{const _r1108=moonRecord1106;moonRecord1106=function(k){const n0=MN1106.recN;const o=_r1108.apply(this,arguments);
  try{if(MN1106.recN>n0){DM1108.qev++;X182.ev.moon++;qev('moon',1);}}catch(e){dmErr1108(e);}return o;};}
{const _gl1108=qGoLbl182;qGoLbl182=function(m){if(m&&m.k==='moon')return '🌙 달 보기';return _gl1108.apply(this,arguments);};}
{const _go1108=qGo182;qGo182=function(i){const m=save.q.list&&save.q.list[i];if(m&&m.k==='moon'){DM1108.go++;X182.go++;$('#quest').classList.remove('on');
  setTimeout(()=>{try{moonGo1107();}catch(e){dmErr1108(e);}},250);return;}return _go1108.apply(this,arguments);};}
document.head.insertAdjacentHTML('beforeend',`<style id="dm1108s">body .mnBox1106 .mnD1108{font-weight:normal;color:#cfe0ff}</style>`);
if(window.__dbg){try{Object.defineProperties(window.__dbg,{DM1108:{get:()=>DM1108,configurable:true},dmDark1108:{value:dmDark1108,configurable:true},
  dmTick1108:{value:dmTick1108,configurable:true},MET1108:{get:()=>MET1101,configurable:true},cmMoonLine1108:{value:()=>cmMoonLine1107(),configurable:true},
  moonBox1108:{value:()=>moonBox1106(),configurable:true},qGo1108:{value:i=>qGo182(i),configurable:true},qGoLbl1108:{value:m=>qGoLbl182(m),configurable:true},
  QX1108:{get:()=>QX1108,configurable:true},moonNextK1108:{value:()=>moonNextK1106(),configurable:true}});}catch(e){}}
