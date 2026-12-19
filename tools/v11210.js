/* ================= v1.121 세로 폰 다듬기 2: 업적 창 머리 · 장비점 탈것 줄 (품질·디자인) =================
   - 업적 창 맨 위 줄은 '🏆 10 / 213' · '받은 업적 · 받을 보상 9개' · '🪪 도감 자랑 카드' 세 칸이 한 줄에 있어서,
     세로 폰(360×640)에서는 가운데 글 칸이 44px만 남아 '받은/업적/·/받을/보상/9개'처럼 다섯 줄로 쌓였어요.
     → 좁은 화면(창 폭 560 이하)에서는 자랑 카드 버튼을 다음 줄 오른쪽으로 내려서, 가운데 글이 한두 줄로 읽혀요.
   - 장비점 '탈것' 탭에서 가진 탈것의 '⚡ 속도 Lv.0→1 · 🪙140' · '🤫 조용히 …' 버튼이 이름·설명 칸(153px) 안에 갇혀서
     세로 폰에서 버튼 글이 칸 밖으로 삐져나왔어요(가격 '🪙140'이 버튼 끝에 잘려 보임).
     → 강화 버튼 줄을 탈것 줄 아래 전체 폭 한 줄로 내려요(좁은 화면은 아이콘 칸부터, 넓은 화면은 이름 칸부터).
       누르는 동작(data-vup)은 그대로 #sBody에서 받아요.
   - 설정 '아이·보호자'의 '쉬는 시간 알림'(끔·20·30·45·60분 버튼 다섯 개) 줄은 버튼 칸이 글 칸을 밀어서,
     세로 폰(390×844)에서 '쉬는 시간 알림' 글이 25px 칸에 한 글자씩 세로로 쌓였어요.
     → 좁은 화면에서는 버튼 묶음(.seg)이 있는 설정 줄은 글을 위 한 줄, 버튼 묶음을 아래 전체 폭으로 나눠요('글자 크기' 줄도 같은 모양).
   - 저장: 바꾸는 것 없음(형식 v13 그대로). 화면 배치만 바꿔요.
*/
const LR11210={ach:0,veh:0,err:null};
document.head.insertAdjacentHTML('beforeend',`<style id="lr11210s">
.achsum span{min-width:0}
@media (max-width:560px){
 .achsum{flex-wrap:wrap;row-gap:6px}
 .achsum span{flex:1 1 120px;min-width:110px;line-height:1.3}
 .achsum button{margin-left:auto}
}
#sBody .gi>.vst.vs11210{grid-column:2 / -1;margin-top:0}
@media (max-width:560px){
 #sBody .gi>.vst.vs11210{grid-column:1 / -1;justify-content:flex-end}
}
#sBody .gi>.vst.vs11210 button{white-space:nowrap;min-height:40px}
@media (max-width:560px){
 .srow:has(>.seg){flex-wrap:wrap;row-gap:4px;padding-bottom:4px}
 .srow:has(>.seg)>span{flex:1 0 100%}
 .srow:has(>.seg)>.seg{flex:1 1 100%;min-width:0}
}
</style>`);
function vehWrap11210(){try{const b=document.getElementById('sBody');if(!b)return 0;let n=0;
  for(const v of b.querySelectorAll('.gi>.tx>.vst')){const gi=v.parentElement.parentElement;v.classList.add('vs11210');gi.appendChild(v);n++;}
  LR11210.veh+=n;return n;}catch(e){LR11210.err=String(e);return 0;}}
function achMark11210(){try{const s=document.querySelector('#achTop .achsum');if(!s||s.classList.contains('as11210'))return 0;s.classList.add('as11210');LR11210.ach++;return 1;}catch(e){LR11210.err=String(e);return 0;}}
(function(){const b=document.getElementById('sBody');if(b)new MutationObserver(()=>vehWrap11210()).observe(b,{childList:true});
  const a=document.getElementById('achTop');if(a)new MutationObserver(()=>achMark11210()).observe(a,{childList:true});
  vehWrap11210();achMark11210();})();
if(window.__dbg)Object.assign(window.__dbg,{LR11210,vehWrap11210,achMark11210});
