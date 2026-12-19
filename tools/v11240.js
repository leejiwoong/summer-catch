/* ================= v1.124 세로 폰 다듬기 5: 창 제목 한 줄 · 큰 버튼 글 줄 (품질·디자인) =================
   - 세로 폰(360×640)에서 몇몇 창 제목이 두 줄로 꺾였어요:
     '☁️ 기록 백업 · / 불러오기', '🐛 곤충 한살이 관찰 / 상자', '채집통 / 꾸미기'(행운 점수 표시 옆이라 칸이 좁음).
     → 열린 창의 제목(.dh h2)이 두 줄이 되면 글자를 한 줄이 될 때까지 조금씩 줄여요(가장 작게 20px).
       20px로도 안 되면 제목 줄을 접어 옆 표시(행운 점수 등)를 다음 줄로 보내요.
   - 나란히 있는 큰 버튼 글이 두 줄로 꺾일 때:
     ① 글자를 줄여 한 줄이 되면(가장 작게 16px, 같은 줄 버튼은 같은 크기) 그렇게 해요.
        v1.123에서 문제 알리기 버튼만 따로 작게(15.8px) 했던 것도 이 규칙으로 맞춰요.
     ② 그래도 안 되고 '먹이 주기 (귀뚜라미)'처럼 괄호 설명이 붙은 버튼이면, 괄호 부분을 작은 글씨 둘째 줄로 내려요
        ('짝짓기 (배부름 / 60% 필요)'처럼 괄호 안에서 꺾이던 것).
   - 버튼 동작·글 내용(textContent)은 그대로예요. 저장: 바꾸는 것 없음(형식 v13 그대로).
*/
const FT11240={n:0,tf:0,bf:0,sp:0,err:null,min:20,bmin:16};
document.head.insertAdjacentHTML('beforeend',`<style id="lr11240s">
.dh.dw11240{flex-wrap:wrap;row-gap:4px}
.dh.dw11240>h2{flex:1 1 100%;order:0}
.dh.dw11240>button{order:1}
.dh.dw11240>:not(h2):not(button){order:2}
.big .ps11240{display:block;font-size:.68em;line-height:1.15;margin-top:3px;opacity:.92}
@media (max-width:480px){
 #bugO .perfBtns .big{white-space:normal;font-size:20px}
}
@media (max-height:440px){
 #bugO .perfBtns .big{font-size:15px}
}
</style>`);
function ftLines11240(e){const rg=document.createRange();rg.selectNodeContents(e);
  const rs=[...rg.getClientRects()].filter(q=>q.width>1&&q.height>4).sort((a,b)=>a.top-b.top);
  let n=0,bot=-1e9;for(const q of rs){if(q.top>=bot-2){n++;bot=q.bottom;}else bot=Math.max(bot,q.bottom);}return n;}
function ftVis11240(e){if(!e||!e.isConnected)return false;const b=e.getBoundingClientRect();if(b.width<4||b.height<4)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none';}
function ftOpen11240(){return [...document.querySelectorAll('.ov.on, #pc192.on')].filter(o=>o.id!=='start');}
function ftTitle11240(h){
  const k=h.textContent+'|'+Math.round(h.parentElement.getBoundingClientRect().width)+'|'+innerWidth+'x'+innerHeight;
  if(h._k11240===k)return;
  h.style.fontSize='';h.parentElement.classList.remove('dw11240');
  if(!ftVis11240(h)){return;}
  h._k11240=k;
  if((h.textContent||'').trim().length>26||ftLines11240(h)<=1)return;
  const base=parseFloat(getComputedStyle(h).fontSize)||28;
  for(let f=Math.floor(base)-1;f>=FT11240.min;f--){h.style.fontSize=f+'px';if(ftLines11240(h)<=1){FT11240.tf++;return;}}
  h.style.fontSize='';
  const p=h.parentElement;if(p.children.length>2){p.classList.add('dw11240');FT11240.tf++;
    for(let f=Math.floor(base);f>=FT11240.min;f--){h.style.fontSize=f+'px';if(ftLines11240(h)<=1)break;}
    if(ftLines11240(h)>1)h.style.fontSize='';}
}
function ftParen11240(b){
  if(b.querySelector('.ps11240'))return true;
  if(b.childNodes.length!==1||b.firstChild.nodeType!==3)return false;
  const m=/^(.+?)\s*(\([^()]+\))\s*$/.exec(b.textContent);if(!m)return false;
  b.textContent=m[1];const sm=document.createElement('small');sm.className='ps11240';sm.textContent=' '+m[2];b.appendChild(sm);FT11240.sp++;return true;}
function ftRow11240(row){
  const B=row.filter(ftVis11240);if(B.length<2)return;
  const k=B.map(b=>b.textContent+(b.querySelector('.ps11240')?'^':'')+'@'+Math.round(b.getBoundingClientRect().width)).join('|')+'|'+innerWidth+'x'+innerHeight;
  if(row[0]._k11240===k)return;
  for(const b of B){b.style.fontSize='';const s=b.querySelector('.ps11240');if(s){b.textContent=b.textContent.replace(/\s+\(/,' (');}}
  const lines=()=>B.map(ftLines11240);
  if(lines().every(n=>n<=1)){row[0]._k11240=k;return;}
  const base=Math.min(...B.map(b=>parseFloat(getComputedStyle(b).fontSize)||20));
  let ok=false;
  for(let f=Math.floor(base)-1;f>=FT11240.bmin;f--){for(const b of B)b.style.fontSize=f+'px';if(lines().every(n=>n<=1)){ok=true;FT11240.bf++;break;}}
  if(!ok){for(const b of B){b.style.fontSize='';if(ftLines11240(b)>1)ftParen11240(b);}}
  row[0]._k11240=B.map(b=>b.textContent+(b.querySelector('.ps11240')?'^':'')+'@'+Math.round(b.getBoundingClientRect().width)).join('|')+'|'+innerWidth+'x'+innerHeight;
}
function ftRun11240(){try{
  const O=ftOpen11240();if(!O.length)return 0;FT11240.n++;
  for(const o of O){
    for(const h of o.querySelectorAll('.dh>h2'))ftTitle11240(h);
    const par=new Map();
    for(const b of o.querySelectorAll('button.big')){if(!ftVis11240(b))continue;const p=b.parentElement;if(!par.has(p))par.set(p,[]);par.get(p).push(b);}
    for(const row of par.values()){if(row.length<2)continue;
      const t0=row[0].getBoundingClientRect().top;if(!row.every(b=>Math.abs(b.getBoundingClientRect().top-t0)<6))continue;
      ftRow11240(row);}
  }
  return 1;}catch(e){FT11240.err=FT11240.err||String(e&&e.stack||e);return -1;}}
let ftPend11240=0;
function ftSoon11240(){if(ftPend11240)return;ftPend11240=1;requestAnimationFrame(()=>{ftPend11240=0;ftRun11240();});}
setInterval(ftRun11240,500);
addEventListener('resize',()=>{setTimeout(ftSoon11240,60);});
const ftMO11240=new MutationObserver(ms=>{for(const m of ms){const t=m.target;if(t.classList&&(t.classList.contains('ov')||t.id==='pc192')&&t.classList.contains('on')){ftSoon11240();return;}}});
document.querySelectorAll('.ov, #pc192').forEach(e=>ftMO11240.observe(e,{attributes:true,attributeFilter:['class']}));
if(window.__dbg)Object.assign(window.__dbg,{FT11240,ftRun11240,ftLines11240});
