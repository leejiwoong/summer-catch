/* ================= v1.20 잘 보이는 잠자리 날개 (이슈 #6 나머지) =================
   - 잠자리·매미·반딧불이 그림의 날개는 사진처럼 거의 투명(알파 0~30%)이라 들판에서 몸통만 막대처럼 보였어요.
   - 날개 부분(반투명 픽셀)만 골라 하늘빛 유리 느낌으로 밝히고 진하기를 55~85%로 올려 날개 모양이 보이게 해요. 몸통·다리 색은 그대로.
   - 그림 파일은 바꾸지 않고 셰이더만 바꿔요(APK 크기 그대로).
*/
const GL120={n:0,on:true};
{const _gam120=getArtModel;getArtModel=function(sp,rare){const o=_gam120(sp,rare);
  try{const a=o&&o.userData&&o.userData.art;if(GL120.on&&a&&a.mat&&FA_GLASS.has(fieldKey(sp,rare))){const m=a.mat,prev=m.onBeforeCompile;
    m.onBeforeCompile=function(sh,r){prev.call(this,sh,r);
      sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  { float a0=diffuseColor.a; if(a0>0.012&&a0<0.62){ float w=smoothstep(0.012,0.62,a0);
      diffuseColor.rgb=mix(vec3(0.84,0.92,1.0),diffuseColor.rgb,0.25+w*0.6);
      diffuseColor.a=mix(0.55,0.88,w); } }`);};
    m.customProgramCacheKey=()=>'fieldArtGlass120';m.needsUpdate=true;GL120.n++;}}catch(e){if(!GL120.err){GL120.err=String(e);console.warn('glass120',e);}}
  return o;};}
if(window.__dbg)Object.assign(window.__dbg,{GL120});

/* ---- 도감에 이번 주 축제 친구 표시 ---- */
document.head.insertAdjacentHTML('beforeend',`<style>.dc .ph{position:relative}.fb120{position:absolute;left:4px;bottom:4px;font-size:15px;line-height:1;background:rgba(255,255,255,.92);border-radius:10px;padding:3px 5px;box-shadow:0 1px 3px rgba(0,0,0,.2)}#dex .fl120{font-size:13px;color:#1e5a8a;margin:2px 0 4px}</style>`);
{const _rd120=renderDex;renderDex=function(){_rd120();try{if(typeof festHit!=='function')return;const th=festTh();let n=0;
  document.querySelectorAll('#dGrid .dc[data-s]').forEach(b=>{const sp=SPI[b.dataset.s];if(sp&&festHit(sp)){const ph=b.querySelector('.ph');if(ph&&!ph.querySelector('.fb120')){ph.insertAdjacentHTML('beforeend',`<span class="fb120" title="이번 주 축제 친구">${th.i}</span>`);n++;}}});
  const st=$('#dStat');if(st&&n&&!document.querySelector('#dex .fl120'))st.insertAdjacentHTML('afterend',`<div class="fl120">${th.i} 표시 = 이번 주 축제 친구(${th.n}) · 더 자주 나와요</div>`);
  else if(!n)document.querySelectorAll('#dex .fl120').forEach(e=>e.remove());GL120.dexMarks=n;}catch(e){console.warn('dex fest',e);}};}