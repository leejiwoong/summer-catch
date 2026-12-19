/* ================= v1.125 세로 폰 다듬기 6: 나란한 버튼이 끝내 두 줄이면 위아래로 (품질·디자인) =================
   - 세로 폰(360×640)에서 도감 자랑 카드의 '📥 사진으로 저장 / 📤 친구에게 보내기' 버튼 글이 두 줄로 꺾였어요.
     v1.124 규칙(같은 줄 큰 버튼 글자를 16px까지 줄이기, 괄호 설명은 둘째 줄)으로도 한 줄이 안 되는 경우예요.
     → 그래도 두 줄이면, 버튼만 들어 있는 줄은 버튼을 위아래로 쌓아 글자 크기 그대로 한 줄로 보여요.
       화면이 넓어지면(폰 가로 등) 다시 나란히 놓고 v1.124 규칙부터 다시 봐요.
   - 설정 '기록 · 정보'의 '☁️ 기록 백업·불러오기' 버튼은 모든 화면에서 두 줄이었어요(칸 125~145px).
     → 버튼 칸을 글 길이에 맞춰 나눠요. 긴 버튼은 한 줄을 다 쓰고, 짧은 버튼끼리 같은 줄에 놓여요.
   - 버튼 동작·글 내용은 그대로예요. 저장: 바꾸는 것 없음(형식 v13 그대로).
*/
const BS11250={n:0,st:0,un:0,err:null};
document.head.insertAdjacentHTML('beforeend',`<style id="lr11250s">
.bs11250{display:flex!important;flex-direction:column;gap:10px}
.bs11250>button.big{width:100%}
#settings .info14 button{flex:1 1 auto}
</style>`);
function bsRows11250(o){
  const par=new Map();
  for(const b of o.querySelectorAll('button.big')){if(!ftVis11240(b))continue;const p=b.parentElement;if(!par.has(p))par.set(p,[]);par.get(p).push(b);}
  return [...par.entries()].filter(([p,B])=>B.length>=2&&[...p.children].every(c=>c.tagName==='BUTTON'));
}
function bsRun11250(){try{
  if(typeof ftRun11240==='function')ftRun11240();
  const O=ftOpen11240();if(!O.length)return 0;BS11250.n++;
  for(const o of O)for(const [p,B] of bsRows11250(o)){
    if(p.classList.contains('bs11250'))continue;
    const t0=B[0].getBoundingClientRect().top;if(!B.every(b=>Math.abs(b.getBoundingClientRect().top-t0)<6))continue;
    if(B.some(b=>b.querySelector('.ps11240')))continue;
    if(B.every(b=>ftLines11240(b)<=1))continue;
    p.classList.add('bs11250');p._w11250=innerWidth+'x'+innerHeight;for(const b of B){b.style.fontSize='';b._k11240=null;}
    BS11250.st++;
  }
  return 1;}catch(e){BS11250.err=BS11250.err||String(e&&e.stack||e);return -1;}}
function bsReset11250(){const k=innerWidth+'x'+innerHeight;
  document.querySelectorAll('.bs11250').forEach(p=>{if(p._w11250!==k){p.classList.remove('bs11250');p.querySelectorAll('button').forEach(b=>{b._k11240=null;});BS11250.un++;}});}
let bsPend11250=0;
function bsSoon11250(){if(bsPend11250)return;bsPend11250=1;requestAnimationFrame(()=>{bsPend11250=0;bsRun11250();});}
setInterval(bsRun11250,500);
addEventListener('resize',()=>{setTimeout(()=>{bsReset11250();bsSoon11250();},80);});
const bsMO11250=new MutationObserver(()=>bsSoon11250());
document.querySelectorAll('.ov, #pc192').forEach(e=>bsMO11250.observe(e,{attributes:true,attributeFilter:['class']}));
{const cb=document.getElementById('cardBody');if(cb)bsMO11250.observe(cb,{childList:true});}
if(window.__dbg)Object.assign(window.__dbg,{BS11250,bsRun11250,bsReset11250});
