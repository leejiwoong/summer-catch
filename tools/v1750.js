/* ================= v1.75.0 폰 가로 도감: 위쪽 줄이기 · 지역 탭 위에 붙이기 (DESIGN 14장) =================
   v1.72에서 폰 가로(높이 500px 이하) 도감은 창 전체가 함께 스크롤되게 바꿨지만, 위쪽(제목 58·진행 막대 19·진행 글 27·
   축제 안내 26·지역 탭 52·고르기·찾기 50 = 약 232px)이 그대로라 처음 열면 친구 칸이 창 아래 106px에만 보였어요.
   그리고 친구 칸을 내려 보다가 다른 지역을 보려면 맨 위까지 다시 올려야 지역 탭이 보였어요.
   1) 키가 작은 화면에서 제목 줄 위 여백 10→4, 진행 막대 12→6px, 진행 글·축제 안내·계절 안내를 한 줄(말줄임)로
      → 친구 칸이 37~42px 위로. 진행 글·안내 줄은 누르면 전체 문장이 펼쳐져요(다시 누르면 접힘).
   2) 지역 탭 줄(#dTabs)을 제목 줄 바로 아래에 붙여 둬요(sticky). 내려 보다가도 바로 다른 지역·특별 탭을 누를 수 있어요.
   3) 내린 채 다른 탭을 누르면 고르기·찾기 줄이 탭 바로 아래 오도록 창을 올려, 새 탭의 첫 친구 칸부터 보여요.
   4) __dbg.dexHead1750(): 친구 칸 시작 위치·탭 붙음·내렸을 때 보이는 친구 칸 높이·탭 바꿈 뒤 자리(스모크 3부).
   큰 화면(높이 501px 이상)은 그대로예요. 저장 데이터는 바뀌지 않아요(펼친 진행 글은 앱을 끌 때까지만).               */
const DH1750={short:500,padTop:4,bar:6,minVis:200,gridTopMax:230};
(function(){
  const st=document.createElement('style');st.id='dh1750';
  st.textContent=`@media (max-height:${DH1750.short}px){
html body #dex>.card>.dh{padding-top:${DH1750.padTop}px!important;box-shadow:none!important}
html body #dex>.card>.bar{height:${DH1750.bar}px!important;margin:1px 0 3px!important}
html body #dex #dStat,html body #dex .fl120,html body #dex .sl126{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;font-size:12.5px!important;line-height:17px!important;margin:0 0 1px!important;cursor:pointer;-webkit-tap-highlight-color:transparent}
html body #dex>.card>#dTabs{margin-top:2px!important}
html body.dso1750 #dex #dStat,html body.dso1750 #dex .fl120,html body.dso1750 #dex .sl126{white-space:normal!important}
html body #dex>.card>#dTabs{position:sticky!important;top:var(--dh1750,52px);z-index:3;background:#fff;margin-left:-12px!important;margin-right:-12px!important;padding:2px 12px 4px!important;box-shadow:0 8px 8px -8px rgba(0,0,0,.18)}
}`;
  document.head.appendChild(st);
  const card=()=>document.querySelector('#dex>.card'),short=()=>matchMedia(`(max-height:${DH1750.short}px)`).matches;
  // 제목 줄 높이 → 탭이 붙는 자리
  const fit=()=>{try{const c=card(),dh=c&&c.querySelector(':scope>.dh');if(!dh)return;const h=dh.offsetHeight;if(h>0)c.style.setProperty('--dh1750',h+'px');}catch(_){}};
  try{const dh=document.querySelector('#dex>.card>.dh');if(dh&&window.ResizeObserver)new ResizeObserver(fit).observe(dh);addEventListener('resize',fit);}catch(_){}
  // 진행 글·축제 안내 눌러 펼치기
  document.addEventListener('click',e=>{try{if(!short())return;const t=e.target;if(!t||!t.closest)return;if(t.closest('#dex #dStat,#dex .fl120,#dex .sl126')){document.body.classList.toggle('dso1750');if(typeof sfx==='function')try{sfx('tap')}catch(_){}}}catch(_){}},false);
  // 탭이 원래 있을 자리(붙기 전): 바로 앞 형제의 아래 끝
  const tabsHome=c=>{const tb=c.querySelector(':scope>#dTabs');let p=tb&&tb.previousElementSibling;while(p&&(getComputedStyle(p).display==='none'||p.id==='dd'))p=p.previousElementSibling;if(!p)return 0;return p.offsetTop+p.offsetHeight+parseFloat(getComputedStyle(p).marginBottom||0)+parseFloat(getComputedStyle(tb).marginTop||0);};
  // 내린 채 탭 바꾸면 새 탭의 첫 칸부터
  document.addEventListener('click',e=>{try{if(!short())return;const b=e.target&&e.target.closest&&e.target.closest('#dTabs button');if(!b)return;const c=card();if(!c)return;
    const before=c.scrollTop;setTimeout(()=>{try{fit();const want=Math.max(0,Math.round(tabsHome(c)-(c.querySelector(':scope>.dh').offsetHeight)));if(before>want&&c.scrollTop>want)c.scrollTop=want;}catch(_){}},0);}catch(_){}},true);
  // 도감 열 때 자리 맞추기
  try{const ov=document.getElementById('dex');if(ov)new MutationObserver(()=>{if(ov.classList.contains('on'))requestAnimationFrame(fit);}).observe(ov,{attributes:true,attributeFilter:['class']});}catch(_){}
})();
/* 감사(스모크 3부): 도감이 열린 상태에서 부름. 큰 화면이면 compact:false 와 bad 빈 배열 */
function dexHead1750(){
  const bad=[],info={};
  try{
    const c=document.querySelector('#dex>.card');if(!c||!document.getElementById('dex').classList.contains('on'))return{bad:['도감 안 열림'],info};
    const shortS=matchMedia(`(max-height:${DH1750.short}px)`).matches;info.compact=shortS;if(!shortS)return{bad,info};
    const dh=c.querySelector(':scope>.dh'),tb=c.querySelector(':scope>#dTabs'),g=document.getElementById('dGrid'),cr=()=>c.getBoundingClientRect();
    c.scrollTop=0;
    info.gridTop=Math.round(g.getBoundingClientRect().top-cr().top);
    if(info.gridTop>DH1750.gridTopMax)bad.push('친구 칸 시작이 아래 '+info.gridTop+'px');
    const ds=document.getElementById('dStat');info.stat=ds.offsetHeight;if(ds.offsetHeight>20)bad.push('진행 글 안 접힘 '+ds.offsetHeight);
    for(const fl of c.querySelectorAll('.fl120,.sl126'))if(fl.offsetHeight>20)bad.push(fl.className+' 안내 안 접힘 '+fl.offsetHeight);
    const bar=c.querySelector(':scope>.bar');if(bar&&bar.offsetHeight<4)bad.push('진행 막대 눌림 '+bar.offsetHeight);
    c.scrollTop=Math.min(600,c.scrollHeight-c.clientHeight);info.st=c.scrollTop;
    const dr=dh.getBoundingClientRect(),tr=tb.getBoundingClientRect();
    info.tabsGap=Math.round(tr.top-dr.bottom);if(Math.abs(info.tabsGap)>2)bad.push('탭이 제목 줄 아래 안 붙음 '+info.tabsGap);
    const gr=g.getBoundingClientRect(),vis=Math.min(gr.bottom,cr().bottom)-Math.max(gr.top,tr.bottom);info.gridVis=Math.round(vis);
    if(vis<DH1750.minVis)bad.push('내렸을 때 친구 칸 '+Math.round(vis)+'px');
    const hit=document.elementFromPoint(tr.left+tr.width/2,tr.top+tr.height/2);if(!(hit&&hit.closest('#dTabs')))bad.push('붙은 탭이 가려짐 '+(hit&&(hit.id||hit.className)));
    // 탭 하나 누르기 → 고르기 줄이 탭 바로 아래
    const btn=[...tb.querySelectorAll('button')].find(b=>!b.classList.contains('on'))||tb.querySelector('button');info.tab=btn&&btn.dataset.r;
  }catch(er){bad.push('ERR '+er.message);}
  return{bad,info};
}
if(window.__dbg)Object.assign(window.__dbg,{DH1750,dexHead1750});
