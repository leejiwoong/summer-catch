/* ================= v1.70.0 HUD 버튼 모양 하나로 (DESIGN 9장 · 12장) =================
   게임 화면 위 버튼(잡기·그물·가방·타기·도구·날기·쌍안경·잠수·구역·균열·바다 돌아가기)은 버전마다 따로 만들어져
   색·아랫단(입체 두께)·그림자·모서리 값이 제각각이었고, 누를 때 눌리는 느낌도 잡기·그물 둘만 있었어요.
   1) 색·아랫단·그림자·모서리를 토큰(--hud-*)으로 옮기고 모든 HUD 버튼이 같은 규칙으로 그려요.
      버튼마다 역할 색 하나(--hb 바탕·--hl 아랫단·--hi 글씨)와 크기 하나(큰 7px·중간 6px·작은 4px 두께)만 정해요.
   2) 누르면 모든 버튼이 똑같이 아랫단 두께만큼 내려가요(손가락에 '눌렸다'가 보이게).
      손가락으로 누를 때도 확실히 보이도록 pointerdown에 .pr170를 붙이고 손을 떼면 없애요(:active도 같은 모양).
   3) 고친 것: 땅 파기(갈색)·돌 들추기·뜰채·비행기·집 안 상태에서 잡기 버튼을 누르면 아랫단이 주황으로 바뀌었고,
      그물이 '겨누기(주황)'일 때 누르면 아랫단이 파랑으로 바뀌었어요 → 지금 버튼 색의 아랫단 그대로 눌려요.
   4) '켜짐' 색(타기 중·날기 중·횃불·구역 버튼)을 한 가지 금색으로 맞췄어요.
      깊은 바다의 '연못으로 돌아가기' 버튼이 높이 32px로 누르는 영역(48dp)보다 작았어요 → 48px.
   5) __dbg.hudBtnAudit1700(): 보이는 HUD 버튼이 토큰 밖 모양이거나, 눌렀을 때 안 내려가거나, 목록에 없는 입체 버튼이면 알려 줘요(스모크 4부).
   저장: 새 칸 없음(저장 v13 그대로). */
const HB1700={err:null,ids:['act','shoot','bBag','bRide','bGad','fly139','binoX','binoZ','swD','swU','bDive','bZone','bRift','seaBack'],
  round:['act','shoot','bBag','bRide','bGad','fly139','binoX','binoZ'],box:['swD','swU','bDive'],bar:['bZone','bRift','seaBack'],press:0};
function err1700(e){if(!HB1700.err){HB1700.err=String(e&&e.stack||e).slice(0,1200);console.warn('v170',e);}}
{const S=HB1700,sel=a=>a.map(i=>'body #'+i).join(','),all=sel(S.ids);
 const st=document.createElement('style');st.id='hud1700';st.textContent=`
:root{--hud-r-round:50%;--hud-r-box:var(--r-lg,18px);--hud-r-bar:var(--r-pill,999px);
 --hud-lip-l:7px;--hud-lip-m:6px;--hud-lip-s:4px;
 --hud-drop-l:0 10px 18px #0004;--hud-drop-m:0 9px 16px #0004;--hud-drop-s:0 6px 12px #0003;--hud-drop-glow:0 0 18px #ffb34088;
 --hud-ink-dark:#fff;
 --hud-main:var(--orange);--hud-main-lip:var(--orange2);
 --hud-net:#2fb4e8;--hud-net-lip:#1478a8;
 --hud-aim:#ff8a1a;--hud-aim-lip:var(--orange2);
 --hud-scoop:var(--blue);--hud-scoop-lip:var(--blue2);
 --hud-stone:#8a7456;--hud-stone-lip:#5e4c35;
 --hud-plane:#f2b705;--hud-plane-lip:#b08400;
 --hud-home:#3a9a6a;--hud-home-lip:#22704a;
 --hud-dig:#9a6a3a;--hud-dig-lip:#6a4422;
 --hud-soft:#fff6e6;--hud-soft-lip:#d9b98a;--hud-soft-ink:#7a4f1a;
 --hud-on:#ffcf5a;--hud-on-lip:#c99a2a;--hud-on-ink:#6a4400;
 --hud-sky:#f4ecff;--hud-sky-lip:#b9a2e0;--hud-sky-ink:#5a3a9a;
 --hud-forest:#2f6b4f;--hud-forest-lip:#1d4433;
 --hud-leaf:#e8f5e9;--hud-leaf-lip:#9cc9a4;--hud-leaf-ink:#1d4433;
 --hud-water:#e6f6ff;--hud-water-on:#bfe6ff;--hud-water-lip:#8ac0dc;--hud-water-ink:#0a4a6a;
 --hud-deep:#0a7ac0;--hud-deep-lip:#075a8a;
 --hud-rift:linear-gradient(135deg,#8a3ad0,#d05ab8);--hud-rift-lip:#5a1a8a;
 --hud-rift-out:linear-gradient(135deg,#1aa0d0,#3ad0a0);--hud-rift-out-lip:#0a6a8a;
 --hud-sea:linear-gradient(135deg,#0a6aa8,#2ab0d8);--hud-sea-lip:#06507e}
/* 크기(두께)와 모서리 */
${all}{--hlip:var(--hud-lip-s);--hdrop:var(--hud-drop-s);--hi:var(--hud-ink-dark)}
body #act{--hlip:var(--hud-lip-l);--hdrop:var(--hud-drop-l)}
body #shoot,body #binoX,body #binoZ{--hlip:var(--hud-lip-m);--hdrop:var(--hud-drop-m)}
${sel(S.round)}{border-radius:var(--hud-r-round)!important}
body #swBtns button,body #bDive{border-radius:var(--hud-r-box)!important}
${sel(S.bar)}{border-radius:var(--hud-r-bar)!important}
/* 바다에서 돌아가기는 32px 높이라 아이 손가락(48dp)보다 작았어요 → 다른 가운데 긴 버튼과 같은 높이 */
body #seaBack{padding:12px 18px!important;line-height:24px!important;min-height:48px;box-sizing:border-box}
/* 역할 색 */
body #act{--hb:var(--hud-main);--hl:var(--hud-main-lip)}
body #act.scoop{--hb:var(--hud-scoop);--hl:var(--hud-scoop-lip)}
body #act.stone{--hb:var(--hud-stone);--hl:var(--hud-stone-lip)}
body #act.plane{--hb:var(--hud-plane);--hl:var(--hud-plane-lip)}
body #act.home{--hb:var(--hud-home);--hl:var(--hud-home-lip)}
body #act.dig{--hb:var(--hud-dig);--hl:var(--hud-dig-lip)}
body #shoot{--hb:var(--hud-net);--hl:var(--hud-net-lip)}
body #shoot.aim{--hb:var(--hud-aim);--hl:var(--hud-aim-lip)}
body #bBag,body #bRide,body #bGad{--hb:var(--hud-soft);--hl:var(--hud-soft-lip);--hi:var(--hud-soft-ink)}
body #fly139{--hb:var(--hud-sky);--hl:var(--hud-sky-lip);--hi:var(--hud-sky-ink)}
body #bRide.on,body #fly139.on,body #bGad.lit,body #bZone{--hb:var(--hud-on);--hl:var(--hud-on-lip);--hi:var(--hud-on-ink)}
body #bGad.lit{--hdrop:var(--hud-drop-glow)}
body #binoX{--hb:var(--hud-forest);--hl:var(--hud-forest-lip)}
body #binoZ{--hb:var(--hud-leaf);--hl:var(--hud-leaf-lip);--hi:var(--hud-leaf-ink)}
body #swBtns button{--hb:var(--hud-water);--hl:var(--hud-water-lip);--hi:var(--hud-water-ink)}
body #swBtns button.on{--hb:var(--hud-water-on)}
body #bDive{--hb:var(--hud-deep);--hl:var(--hud-deep-lip)}
body #bRift{--hb:var(--hud-rift);--hl:var(--hud-rift-lip)}
body #bRift.out{--hb:var(--hud-rift-out);--hl:var(--hud-rift-out-lip)}
body #seaBack{--hb:var(--hud-sea);--hl:var(--hud-sea-lip)}
/* 그리기: 바탕 + 아랫단 + 그림자 (모든 HUD 버튼 같은 식) */
${all}{background:var(--hb)!important;color:var(--hi)!important;box-shadow:0 var(--hlip) 0 var(--hl),var(--hdrop)!important;transition:background .2s,translate .06s}
/* 누름: 아랫단 두께만큼 내려가고 아랫단은 2px만 남아요. 원래 transform(가운데 맞춤·겨누기 확대)은 그대로 */
${S.ids.map(i=>'body #'+i+':active,body #'+i+'.pr170').join(',')},body #swBtns button.on{translate:0 calc(var(--hlip) - 2px);box-shadow:0 2px 0 var(--hl),0 3px 6px #0003!important}
body #act:active,body #shoot:active,body #swBtns button.on{transform:none}
body #shoot.aim:active{transform:scale(1.08)}`;
 document.head.appendChild(st);}
/* 손가락으로 누를 때도 확실히 보이게: 버튼들이 pointerdown에서 preventDefault·stopPropagation을 해서 :active가 안 붙는 폰이 있어요 → 캡처 단계에서 표시 */
{const S=HB1700,set=new Set(S.ids);let cur=null;
 const up=()=>{if(cur){cur.classList.remove('pr170');cur=null;}};
 addEventListener('pointerdown',ev=>{try{let e=ev.target;while(e&&e!==document.body&&!(e.id&&set.has(e.id)))e=e.parentElement;
   if(e&&e!==document.body){up();cur=e;e.classList.add('pr170');S.press++;}}catch(er){err1700(er);}},true);
 for(const t of ['pointerup','pointercancel','blur'])addEventListener(t,up,true);
 addEventListener('pointerleave',ev=>{if(ev.target===cur)up();},true);}
/* 점검: 보이는 HUD 버튼이 토큰 모양인지, 누르면 내려가는지, 목록에 없는 입체(아랫단 그림자) 버튼이 있는지 */
function hudBtnAudit1700(){const S=HB1700,bad=[],seen=[];
  try{const vis=e=>{if(!e||!e.isConnected)return false;const cs=getComputedStyle(e),r=e.getBoundingClientRect();return cs.display!=='none'&&cs.visibility!=='hidden'&&r.width>2&&r.height>2&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight;};
    const lip=sh=>{const m=/^(rgba?\([^)]*\)|#[0-9a-f]+) 0px (\d+(?:\.\d+)?)px 0px/i.exec(sh||'');return m?{c:m[1],y:+m[2]}:null;};
    const root=getComputedStyle(document.documentElement),tok=n=>root.getPropertyValue(n).trim();
    const R={round:'50%',box:tok('--r-lg')||'18px'};
    for(const id of S.ids){const e=document.getElementById(id);if(!vis(e))continue;seen.push(id);
      const cs=getComputedStyle(e),l=lip(cs.boxShadow),want=parseFloat(cs.getPropertyValue('--hlip'));
      if(!l)bad.push(id+' 아랫단 없음');else if(Math.abs(l.y-want)>0.5)bad.push(id+' 아랫단 '+l.y+'≠'+want);
      const r=cs.borderTopLeftRadius;
      if(S.round.includes(id)&&r!=='50%')bad.push(id+' 모서리 '+r);
      if(S.box.includes(id)&&r!==R.box)bad.push(id+' 모서리 '+r);
      if(S.bar.includes(id)&&parseFloat(r)<parseFloat(cs.height)/2-1)bad.push(id+' 모서리 '+r);
      if(!/Jua/.test(cs.fontFamily))bad.push(id+' 글꼴 '+cs.fontFamily.split(',')[0]);
      if(!cs.getPropertyValue('--hb').trim())bad.push(id+' 색 토큰 없음');
      // 누름 흉내: 내려간 거리 = 두께-2, 아랫단 색은 그대로
      const had=e.classList.contains('pr170');e.classList.add('pr170');e.style.transition='none';
      const ps=getComputedStyle(e),pl=lip(ps.boxShadow),tr=ps.translate;
      const dy=tr&&tr!=='none'?parseFloat(tr.split(' ')[1]||'0'):0;
      if(!pl||pl.y!==2)bad.push(id+' 누름 아랫단 '+(pl&&pl.y));else if(l&&pl.c!==l.c)bad.push(id+' 누름 색 '+pl.c+'≠'+l.c);
      if(Math.abs(dy-(want-2))>0.5)bad.push(id+' 누름 '+dy+'px');
      if(!had)e.classList.remove('pr170');e.style.transition='';}
    // 목록에 없는 입체 버튼(창 밖에 떠 있는 버튼 중 아랫단 그림자가 있는 것)
    for(const e of document.querySelectorAll('button')){if(S.ids.includes(e.id)||e.closest('#swBtns')||e.closest('.ov')||e.closest('#bagP')||e.closest('#menuP'))continue;
      if(!vis(e))continue;const cs=getComputedStyle(e);if(lip(cs.boxShadow)&&getComputedStyle(e).position==='fixed')bad.push('목록 밖 입체 버튼 '+(e.id||e.className||e.textContent.trim().slice(0,8)));}
  }catch(er){bad.push('ERR '+er.message);}
  return{bad,seen};}
if(window.__dbg)Object.assign(window.__dbg,{HB1700,hudBtnAudit1700});
