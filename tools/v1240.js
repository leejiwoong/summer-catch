/* ================= v1.24 물가 시야·빌린 모델 정리 (ROADMAP D3, 이슈 #5) =================
   - 수면 시야: 물에 떠 있거나 배를 탈 때 카메라 바로 앞 물풀 그림(연잎·물풀·갈대 같은 서 있는 그림)이 화면을 초록색으로 덮던 것을 고쳐요.
     카메라가 그림 키보다 낮고 그림 폭 안쪽까지 다가가면 그 그림만 잠깐 숨기고, 멀어지면 다시 보여 줘요.
     (예전: 깊은 웅덩이 한가운데로 떠오르면 0.6m 앞 물풀이 화면 전체를 가림)
   - 빌린 모델(#5): 필드·잡았다 카드 3D·사육장·도감은 이미 종마다 그린 그림을 써요. 남아 있던 곳은 두 군데였어요.
     1) 잡았다 카드를 열 때 그림이 아직 안 읽혔으면 다른 동물 모양 절차 모델(소금쟁이=거미, 물장군=가재, 물방개=무당벌레)이 잠깐 보였음
        → 절차 모델 대신 '불러오는 중' 자리 표시를 보여 주고, 그림이 오면 바로 3D 카드로 바뀌어요.
     2) 도감 그림 파일을 못 읽을 때 대신 절차 모델 사진을 보여 줬음 → 필드용 그림으로 대신 보여 줘요.
   - 저장 데이터는 건드리지 않아요(화면만).
*/
const V1240={hid:new Set(),need:false,n:0,max:0,waitN:0};
document.head.insertAdjacentHTML('beforeend',`<style>
#catch .pvw .wait1240{position:absolute;inset:0;border-radius:18px;display:none;align-items:center;justify-content:center;flex-direction:column;gap:6px;
  background:radial-gradient(#fffdf2,#d9eec6);box-shadow:inset 0 0 0 3px var(--tc,#ffd27a);pointer-events:none;color:#5b7a4a;font:600 14px/1.3 var(--f-body,'Gowun Dodum',sans-serif)}
#catch .pvw .wait1240 b{font-size:48px;line-height:1;animation:wait1240 1.1s ease-in-out infinite alternate}
#catch .pvw.wait .wait1240{display:flex}
@keyframes wait1240{from{transform:scale(.9) rotate(-8deg);opacity:.75}to{transform:scale(1.06) rotate(8deg);opacity:1}}
@media (orientation:landscape) and (max-height:560px){#catch .pvw .wait1240{left:50%;right:auto;transform:translateX(-50%);width:auto;height:100%;aspect-ratio:4/3;max-width:100%}}
</style>`);
{const pv=$('#catch .pvw'),im=$('#cArt');if(pv&&!pv.querySelector('.wait1240')){const d=document.createElement('div');d.className='wait1240';d.setAttribute('aria-hidden','true');d.innerHTML='<b>🔍</b><span>친구 모습을 불러오는 중…</span>';pv.insertBefore(d,im||null);}}
function wait1240(on){const pv=$('#catch .pvw');if(!pv)return;if(on&&!pv.classList.contains('wait'))V1240.waitN++;pv.classList.toggle('wait',!!on);}
/* 잡았다 카드: 절차 모델은 그리지 않고 자리 표시만 */
const _sp1240=showPreview;showPreview=function(sp,rare,size,spin){_sp1240(sp,rare,size,spin);
  if(spin===true&&$('#catch').classList.contains('on')&&pvModel){pvModel.visible=false;pvR.render(pvS,pvC);
    const im=$('#cArt');wait1240(true);
    const done=()=>wait1240(false);
    if(im){const ol=im.onload;im.onload=function(e){if(ol)ol.call(this,e);done();};}}};
const _od1240=openDio;openDio=function(o){const ok=_od1240(o);if(ok)wait1240(false);return ok;};
const _cd1240=closeDio;closeDio=function(){_cd1240();if(!$('#catch').classList.contains('on'))wait1240(false);};
/* 도감: 그림 파일을 못 읽으면 절차 모델 대신 필드 그림 */
const _th1240=thumb;thumb=function(sp){try{if(sp&&FIELD_ART[fieldKey(sp,false)])return 'art/'+(sp.reg||'korea')+'/field/'+fieldKey(sp,false)+'.webp';}catch(e){}return _th1240(sp);};
window.__th=id=>thumb(SPI[id]);
/* 수면 시야: 카메라 바로 앞 서 있는 그림 숨기기 */
function near1240(sp,c){if(!sp||!sp.parent)return false;const s=sp.scale,dy=c.y-sp.position.y;
  if(dy>s.y*0.92||dy<-0.6)return false;const d=Math.hypot(sp.position.x-c.x,sp.position.z-c.z);return d<0.35+0.75*s.x;}
function tick1240(){const c=camera.position;
  for(const s of V1240.hid){if(!s.parent||!near1240(s,c)){s.visible=true;V1240.hid.delete(s);}}
  for(const s of artSprites){if(s.visible===false)continue;if(near1240(s,c)){s.visible=false;V1240.hid.add(s);}}
  V1240.n=V1240.hid.size;V1240.max=Math.max(V1240.max,V1240.n);}
/* 카메라 자리가 정해진 뒤(그리기 직전) 한 프레임에 한 번 판정 */
const _au1240=artUpdate;artUpdate=function(dt){_au1240(dt);V1240.need=true;};
{const _rr1240=renderer.render.bind(renderer);renderer.render=function(s,c){if(V1240.need&&s===scene&&c===camera){V1240.need=false;try{tick1240();}catch(e){}}return _rr1240(s,c);};}
const _br1240=buildRegion;buildRegion=function(...a){for(const s of V1240.hid)s.visible=true;V1240.hid.clear();return _br1240(...a);};
/* 점검용: 카메라 가까이 보이는 그림·잡았다 카드 상태 */
function nearAudit1240(){const c=camera.position;return artSprites.filter(s=>s.parent&&s.visible!==false&&near1240(s,c)).map(s=>({d:+Math.hypot(s.position.x-c.x,s.position.z-c.z).toFixed(2),h:+s.scale.y.toFixed(2)}));}
function pvState1240(){return{model:!!(pvModel&&pvModel.visible),wait:!!$('#catch .pvw.wait'),dio:!!DIO.on,art:getComputedStyle($('#cArt')).display,cartHid:$('#cArt').classList.contains('hid')};}
if(window.__dbg)Object.assign(window.__dbg,{V1240,nearAudit1240,pvState1240,get pvModel(){return pvModel;}});
