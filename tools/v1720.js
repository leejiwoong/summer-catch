/* ================= v1.72.0 창 안내 상자·목록 줄 하나로 (D1 마무리, DESIGN 9장 · 13장) =================
   도감의 특별 탭(신비한 세계·집·땅속·물속·반짝이)과 보물 상자 안내 상자는 버전마다 따로 만들어져
   모서리(16/18)·글씨 크기(14/16)·설명 글꼴(시스템 글꼴이 남은 곳: 보물 상자)이 조금씩 달랐어요.
   폰 가로(800×360)에서는 이 상자가 세 줄 넘게 차지해서 탭을 눌러도 친구 칸이 화면 아래로 밀려 안 보였어요.
   1) 안내 상자 하나(IB1720.box): 같은 모서리(--ib-r 18)·여백·제목 Jua 15px·설명 Gowun Dodum 13px, 색만 탭마다 달라요.
   2) 키가 작은 화면(높이 500px 이하)에서는 설명을 한 줄로 접고 오른쪽에 ▾를 보여요. 상자를 누르면 펼치고 다시 누르면 접어요
      (펼친 상태는 앱을 끌 때까지 상자 종류별로 기억, 저장 데이터 아님).
   3) 목록 줄 하나(IB1720.rows): 미션·업적(.qi)·사육장(.pr)·장비점(.gi)·만난 사람(.mc) 줄의 모서리 14·안쪽 여백 9/12·최소 높이 48px.
      장비점 줄은 테두리 2px(고른 것 표시)가 있어 여백 7/10 + 테두리 = 9/12.
   4) 묶음 소제목(.mythHead·.seaHead·.trTi)을 Jua 15px·같은 위아래 간격으로.
   5) 폰 가로에서 도감·업적 창은 위쪽(제목·진행·탭·찾기)이 고정돼 있어서 친구 칸·업적 줄이 남은 46~93px 틈에서만
      스크롤됐어요(한 줄도 다 안 보임). 사육장·만난 사람처럼 창 전체가 함께 스크롤되게 바꾸고, 제목 줄(닫기 버튼)은 위에 붙어 있게 해요.
      도감 친구 자세히 보기(#dd)는 창이 내려간 자리에서 열리고, 닫으면 보던 자리 그대로예요.
   6) __dbg.dsAudit1720(): 열린 창의 안내 상자·목록 줄·소제목이 토큰 밖이거나, 작은 화면에서 설명이 안 접히거나,
      목록이 140px보다 작은 틈에서만 스크롤되면 알려 줘요(스모크 3부).                                          */
const IB1720={
  box:{riftIntro:['#2a1460','#7a3ac0'],homeIntro:['#2a6a4a','#5a9a3a'],undIntro:['#5a3a1a','#9a6a3a'],dpIntro:['#0a4a7a','#2a90c0'],trBox:['#3a2a5a','#8a5ab0'],shHead:null},
  rows:['qi','pr','gi','mc'],heads:['mythHead','seaHead','trTi'],
  r:18,rowR:14,short:500,font:15,small:13,
  always:['pets'],whole:['dex','achO','pets','metO'],lists:{dex:'#dGrid',achO:'#achBody',pets:'#pList'},minList:140
};
/* 창 전체 스크롤: 목록이 따로 스크롤되지 않고 창이 함께 내려가며, 제목 줄(닫기)은 위에 붙어 있어요 */
function whole1720(ids,padTop){const L=ids.map(i=>IB1720.lists[i]).filter(Boolean);
  return `${ids.map(i=>`body #${i}>.card`).join(',')}{overflow-y:auto!important;overscroll-behavior:contain;padding-top:0!important}
${ids.map(i=>`body #${i}>.card>*`).join(',')}{flex-shrink:0!important}
${L.length?`${L.map(s=>`body ${s}`).join(',')}{flex:none!important;overflow:visible!important;min-height:0!important}`:''}
${ids.map(i=>`body #${i}>.card>.dh`).join(',')}{position:sticky!important;top:0;z-index:4;background:#fff;padding-top:${padTop}px!important;margin-top:0!important;box-shadow:0 8px 8px -8px rgba(0,0,0,.18)}`;}
(function(){
  const B=Object.keys(IB1720.box),sel=(cs,suf='')=>cs.map(c=>`body .${c}${suf}`).join(',');
  const st=document.createElement('style');st.id='ib1720';
  st.textContent=`:root{--ib-r:${IB1720.r}px;--ib-pad:10px 14px;--row-r:${IB1720.rowR}px;--row-pad:9px 12px;--row-gap:6px}
${sel(B)}{border-radius:var(--ib-r)!important;padding:var(--ib-pad)!important;font:${IB1720.font}px/1.4 'Jua',system-ui,sans-serif!important;color:#fff!important;margin-bottom:8px!important;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14)}
${Object.entries(IB1720.box).filter(([,c])=>c).map(([k,c])=>`body .${k}{background:linear-gradient(135deg,${c[0]},${c[1]})!important}`).join('\n')}
body .trBox{margin-top:14px!important}
${sel(B,' small')}{display:block!important;font:${IB1720.small}px/1.45 'Gowun Dodum',system-ui,sans-serif!important;opacity:.92!important;margin-top:4px!important}
@media (max-height:${IB1720.short}px){
${sel(B)}{cursor:pointer;padding-right:40px!important;-webkit-tap-highlight-color:transparent}
${sel(B,'::after')}{content:'▾';position:absolute;right:12px;top:9px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);font:13px/22px 'Jua',system-ui,sans-serif;text-align:center}
${B.map(c=>`body:not(.ibo-${c}) .${c} small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}`).join('\n')}
${B.map(c=>`body.ibo-${c} .${c}::after{content:'▴'}`).join('\n')}
}
body .qi,body .pr,body .mc{border-radius:var(--row-r)!important;padding:var(--row-pad)!important;min-height:48px;box-sizing:border-box}
body .gi{border-radius:var(--row-r)!important;padding:7px 10px!important;min-height:48px;box-sizing:border-box}
body .qi,body .gi{margin-bottom:var(--row-gap)!important}
body #pList{gap:var(--row-gap)!important}
${sel(IB1720.heads)}{font:15px/1.3 'Jua',system-ui,sans-serif!important;margin:12px 2px 4px!important}
body .seaHead small{font:12.5px/1.3 'Gowun Dodum',system-ui,sans-serif!important}
${whole1720(IB1720.always,14)}
@media (max-height:${IB1720.short}px){
${whole1720(IB1720.whole,10)}
body #dex>.card.dd1720{overflow:hidden!important}
body #dex #dd{z-index:6}
}`;
  document.head.appendChild(st);
  // 누르면 펼치기/접기 (작은 화면에서만, 상자 안 버튼은 원래대로)
  document.addEventListener('click',e=>{try{
    if(!matchMedia(`(max-height:${IB1720.short}px)`).matches)return;
    const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return;
    const b=t.closest(B.map(c=>'.'+c).join(','));if(!b)return;
    const c=B.find(c=>b.classList.contains(c));if(!c)return;
    document.body.classList.toggle('ibo-'+c);
    if(typeof sfx==='function')try{sfx('tap')}catch(_){}
  }catch(_){}},false);
})();
/* 폰 가로에서 도감 창이 내려간 채 친구 자세히 보기를 열면, 보고 있는 자리에 띄우고 뒤 스크롤을 잠금 */
(function(){try{const dd=document.getElementById('dd');if(!dd)return;const card=dd.closest('.card');if(!card)return;
  const sync=()=>{const on=dd.classList.contains('on'),S=card.scrollTop;
    if(on&&S>0){dd.style.top=S+'px';dd.style.bottom=(-S)+'px';card.classList.add('dd1720');}
    else if(!on){if(dd.style.top)dd.style.top='';if(dd.style.bottom)dd.style.bottom='';card.classList.remove('dd1720');}};
  new MutationObserver(sync).observe(dd,{attributes:true,attributeFilter:['class']});
}catch(_){}})();
/* 감사: 열린 창의 안내 상자·목록 줄·소제목(스모크 3부). 고칠 게 없으면 bad 빈 배열 */
function dsAudit1720(){
  const bad=[],seen={box:0,rows:0,heads:0,first:null};
  try{
    const ov=[...document.querySelectorAll('.ov.on')].filter(o=>o.id!=='start').pop();if(!ov)return{ov:'HUD',bad,seen};
    const card=ov.firstElementChild,cs=e=>getComputedStyle(e),px=v=>Math.round(parseFloat(v)),vis=e=>e.offsetParent&&e.offsetWidth>4&&e.offsetHeight>4;
    const shortS=matchMedia(`(max-height:${IB1720.short}px)`).matches,B=Object.keys(IB1720.box);
    for(const c of B)for(const e of card.querySelectorAll('.'+c)){if(!vis(e))continue;seen.box++;const s=cs(e);
      if(px(s.borderTopLeftRadius)!==IB1720.r)bad.push(c+' 모서리 '+s.borderTopLeftRadius);
      if(px(s.paddingTop)!==10||px(s.paddingLeft)!==14)bad.push(c+' 여백 '+s.padding);
      if(!/Jua/.test(s.fontFamily)||px(s.fontSize)!==IB1720.font)bad.push(c+' 제목 글씨 '+s.fontSize);
      const sm=e.querySelector(':scope > small');
      if(sm){const q=cs(sm);if(!/Gowun Dodum/.test(q.fontFamily)||px(q.fontSize)!==IB1720.small)bad.push(c+' 설명 글씨 '+q.fontFamily.split(',')[0]+' '+q.fontSize);
        const open=document.body.classList.contains('ibo-'+c);
        if(shortS&&!open&&(q.whiteSpace!=='nowrap'||sm.offsetHeight>Math.ceil(IB1720.small*1.45)+2))bad.push(c+' 작은 화면에서 설명 안 접힘 '+sm.offsetHeight);
        if(shortS&&!open&&getComputedStyle(e,'::after').content.indexOf('▾')<0)bad.push(c+' 펼치기 표시 없음');}
    }
    for(const c of IB1720.rows)for(const e of card.querySelectorAll('.'+c)){if(!vis(e))continue;seen.rows++;const s=cs(e);
      if(px(s.borderTopLeftRadius)!==IB1720.rowR)bad.push(c+' 줄 모서리 '+s.borderTopLeftRadius);
      const pl=px(s.paddingLeft)+px(s.borderLeftWidth),pt=px(s.paddingTop)+px(s.borderTopWidth);
      if(pl!==12||pt!==9)bad.push(c+' 줄 여백 '+pt+'/'+pl);
      if(e.offsetHeight<48)bad.push(c+' 줄 높이 '+e.offsetHeight);}
    for(const c of IB1720.heads)for(const e of card.querySelectorAll('.'+c)){if(!vis(e))continue;seen.heads++;const s=cs(e);
      if(px(s.fontSize)!==15||!/Jua/.test(s.fontFamily))bad.push(c+' 소제목 글씨 '+s.fontSize);}
    // 창 전체 스크롤에서 진행 막대 같은 작은 칸이 눌려 사라지지 않았는지
    for(const k of card.children){if(k.id==='dd'||cs(k).display==='none'||cs(k).position==='absolute')continue;if(k.offsetHeight<4&&(k.classList.contains('bar')||k.childElementCount))bad.push('눌린 칸 '+(k.id||k.className)+' '+k.offsetHeight+'px');}
    // 목록 틈: 첫 칸·줄을 담은 스크롤 상자가 창 전체가 아니면 높이가 minList 이상이어야(안 그러면 폰 가로에서 한 줄도 다 안 보임)
    const f=[...card.querySelectorAll('#dGrid .dc,#dGrid .trC,.qi,.gi,.pr,.mc')].find(e=>vis(e)&&!e.closest('#dd'));
    if(f){let sc=f.parentElement;while(sc&&sc!==card&&!(sc.scrollHeight>sc.clientHeight+2&&/auto|scroll/.test(cs(sc).overflowY)))sc=sc.parentElement;
      if(!sc||sc===card)seen.first='창 전체';else{seen.first=sc.clientHeight;if(sc.clientHeight<Math.min(IB1720.minList,card.clientHeight*.45))bad.push('목록 틈 '+sc.clientHeight+'px ('+(sc.id||sc.className)+')');}}
  }catch(er){bad.push('ERR '+er.message);}
  return{ov:(document.querySelector('.ov.on:not(#start)')||{}).id||'HUD',bad:[...new Set(bad)].slice(0,12),seen};
}
if(window.__dbg)Object.assign(window.__dbg,{IB1720,dsAudit1720});
