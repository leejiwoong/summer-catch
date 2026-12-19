/* ================= v1.122 세로 폰 다듬기 3: 잡았다 카드 버튼 · 꾸미기 창 폭 · 한살이 알 고르기 (품질·디자인) =================
   - 잡았다 카드: 세로 폰(360×640)에서는 사진·이름·설명이 길어서 '사육장에 넣기/놓아주기' 버튼이 카드 아래로 밀려
     반쯤(처음 발견·희귀한 색이면 전부) 가려졌어요. 아이가 카드를 아래로 밀어야 버튼이 보였어요(첫 친구 튜토리얼 포함).
     → 세로·좁은 화면에서는 버튼 줄(.row2)을 카드 아래쪽에 붙여(sticky) 항상 보이게 해요. 위 내용은 그대로 밀어서 볼 수 있어요.
       폰 가로(낮은 가로 화면)는 v1.16의 '오른쪽 정보만 스크롤' 배치를 그대로 써요.
   - 채집통 꾸미기: 세로 폰(360)에서 창 폭이 97vw라 화면 안쪽 칸(가장자리 여백 뺀 폭)보다 넓어서 오른쪽 끝이 화면에 붙고 1px 넘쳤어요.
     → 창 폭이 화면 폭에서 양쪽 여백(12px씩)을 뺀 폭을 넘지 않게 해서 양쪽 여백이 같아요.
   - 곤충 한살이 관찰 상자 '어떤 곤충의 알을 키워 볼까요?': 세로 폰에서 알 그림 옆 글 칸이 77px라 '배추흰나/비 알',
     '고추잠자/리 알'처럼 이름이 낱말 중간에서 꺾였어요.
     → 좁은 화면(창 폭 560 이하)에서는 알 그림을 위, 이름·설명을 아래 전체 폭으로 놓아요.
   - 저장: 바꾸는 것 없음(형식 v13 그대로). 화면 배치만 바꿔요.
*/
const LR11220={err:null};
document.head.insertAdjacentHTML('beforeend',`<style id="lr11220s">
@media (orientation:portrait),(min-height:561px){
 #catch .cR .row2{position:sticky;bottom:-20px;z-index:3;background:var(--paper,#fff);margin:6px -10px -20px;padding:8px 10px 12px;box-shadow:0 -8px 12px -8px #0002}
}
#deco .card{max-width:calc(100vw - 24px)}
@media (max-width:560px){
 #lcO button.big[data-lc]{flex-direction:column;justify-content:center;gap:4px;padding-left:8px;padding-right:8px;word-break:keep-all}
 #lcO button.big[data-lc]>span{width:100%;min-width:0}
 #lcO button.big[data-lc]>img{max-height:40px;width:auto}
}
</style>`);
function lr11220(){try{const c=document.querySelector('#catch .card'),k=document.getElementById('bKeep');if(!c||!k)return null;const a=c.getBoundingClientRect(),b=k.getBoundingClientRect();
  return {cardBottom:Math.round(a.bottom),keepTop:Math.round(b.top),keepBottom:Math.round(b.bottom),seen:b.top>=a.top-1&&b.bottom<=a.bottom+1,scroll:c.scrollHeight>c.clientHeight+2};}catch(e){LR11220.err=String(e);return null;}}
if(window.__dbg)Object.assign(window.__dbg,{LR11220,lr11220});
