/* ================= v1.175 미니게임 다듬기 1 (next에 쌓는 중, 릴리즈 전) =================
   지웅님 요청(12/30): "땅에서 하는 미니게임들을 포함해 각 미니게임의 3D 연출·UI·시각적 완성도가 최종 완료되지 않은 부분들을 빠짐없이 점검하고 개선해 주세요."
   전수 점검(약 35종, DESIGN 31장 표): 깨지거나 화면 밖으로 넘치는 곳은 없었고, 닫기 버튼 크기·작은 글씨·단순한 3D 소품이 남아 있었어요.
   이번에 고친 것(화면 규칙 위반부터):
   1) 손으로 하는 관찰 놀이 창 11종(개구리 알·애벌레 먹이·수액 나무·물속 숨바꼭질·달팽이 길·잠자리·무당벌레·곤충 구하기·이끼 돋보기·나뭇가지 털기·통나무 톡톡)의
      닫기(✕) 버튼: 38~44px → 48px(누르는 자리 규칙). 글자 자리는 그대로예요.
   2) 힘겨루기·릴 감기 창의 남은 시간 줄(#mgHits): 기본 글꼴 → 게임 글꼴(Jua).
   안내 글 키우기(10.5 → 12px)는 넣었다가 뺐어요: 360×640에서 창이 커져 날씨 칸·탈것 버튼과 겹쳤어요(스모크 18부 애벌레 먹이). 백로그 M6에서 창 자리와 같이 고쳐요.
   놀이 규칙·기록·저장은 그대로예요. 3D 소품(버섯·벌통·나뭇가지·새총)은 DESIGN 31장 백로그에 순서대로 적었어요. */
const MG1192={err:null,ids:['fg1150p','cp1152p','sa1154p','jg1156p','sl1158p','dr1160p','ld1162p','rs1164p','zm1166p','bt1168p','kn1170p']};
try{const S=MG1192.ids.map(i=>'#'+i);
  document.head.insertAdjacentHTML('beforeend',`<style id="mgS1192">
${S.map(s=>s+' .x').join(',')}{right:0;top:0;width:48px;height:48px;border-radius:14px}
#mgHits{font-family:'Jua',system-ui,sans-serif}
</style>`);}catch(e){MG1192.err=String(e&&e.message||e);}
/* 점검: 관찰 놀이 창 11종의 닫기 버튼 크기(48 이상), 스타일이 들어갔는지 */
function mgAudit1192(){const o={err:MG1192.err,css:!!document.getElementById('mgS1192'),n:0,small:[],miss:[]};
  for(const id of MG1192.ids){const p=document.getElementById(id);if(!p){o.miss.push(id);continue;}const x=p.querySelector('.x');if(!x){o.miss.push(id+' .x');continue;}o.n++;const cs=getComputedStyle(x),w=parseFloat(cs.width),h=parseFloat(cs.height);if(!(w>=48&&h>=48))o.small.push(id+':'+w+'x'+h);}
  try{o.mgFont=getComputedStyle(document.getElementById('mgHits')).fontFamily.split(',')[0].replace(/['"]/g,'');}catch(e){}
  return o;}
if(window.__dbg)Object.assign(window.__dbg,{MG1192,mgAudit1192});