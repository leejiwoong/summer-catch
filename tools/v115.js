/* ================= v1.15 폰 테스트 키트 (문제 알리기) =================
   - 설정 → '🐞 문제 알리기'를 누르면 기기·버전·화면·지금 FPS·현재 위치·저장 요약·최근 오류 20줄을 한 번에 모아 보여 줘요.
   - '무슨 일이 있었나요?' 칸에 한 줄 적고 '복사'를 누르면 텍스트가 복사돼요. Slack에 그대로 붙여 넣으면 돼요.
   - 오류 기록은 <head>의 작은 스크립트(window.__errs)가 게임이 켜지는 순간부터 모아요(최대 40개, 같은 오류는 횟수만 셈).
   - 저장 데이터는 읽기만 하고 바꾸지 않아요.
*/
const BUG115={note:'',txt:''};
const errs115=()=>Array.isArray(window.__errs)?window.__errs:[];
function gpu115(){try{const gl=renderer.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');return x?String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)):String(gl.getParameter(gl.RENDERER));}catch(e){return '알 수 없음';}}
function dev115(){const ua=navigator.userAgent;const m=ua.match(/Android [\d.]+;[^)]*/);const and=m?m[0].replace(/; wv$/,'').replace(/\s*Build\/.*$/,''):'';
  const cap=window.Capacitor&&window.Capacitor.getPlatform?window.Capacitor.getPlatform():'web';
  const ch=(ua.match(/Chrome\/([\d]+)/)||[])[1];return{and,cap,ch,ua};}
function where115(){const p=[];try{p.push(REGIONS[REG.id]?REGIONS[REG.id].name:REG.id);}catch(e){}
  try{if(typeof ZN!=='undefined'&&ZN.k){const z=ZN.Z||(ZONES19[REG.id]||[])[ZN.k];p.push('숨은 구역 '+(z&&z.n?z.n:ZN.k));}}catch(e){}
  const st=[];try{if(typeof HOME!=='undefined'&&HOME.on)st.push('집 안');}catch(e){}try{if(typeof ANOM!=='undefined'&&ANOM.on)st.push('이상 공간');}catch(e){}
  try{if(typeof SW!=='undefined'&&SW.on)st.push(SW.under?'잠수 중':'수영 중');}catch(e){}try{if(typeof RIDE!=='undefined'&&RIDE.on)st.push('탈것 타는 중');}catch(e){}
  try{if(typeof isNight!=='undefined'&&isNight)st.push('밤');}catch(e){}try{if(typeof WX!=='undefined'&&WX.id)st.push('날씨 '+(typeof WXD!=='undefined'&&WXD[WX.id]?WXD[WX.id].n:WX.id));}catch(e){}
  return p.join(' · ')+(st.length?' ('+st.join(', ')+')':'');}
function save115(){try{const dexN=typeof dexCount==='function'?dexCount():Object.keys(save.dex||{}).length;
  return `저장 버전 ${save.v} · 도감 ${dexN}/${SPECIES.length} · 사육장 ${(save.pets||[]).length} · 코인 ${(save.coins||0).toLocaleString()} · 총 포획 ${save.total||0}`;}catch(e){return '저장 요약을 못 읽었어요';}}
function fmtT115(t){const d=new Date(t);return d.toTimeString().slice(0,8);}
function bugText(){const d=dev115(),E=errs115(),now=new Date();
  const kst=new Date(now.getTime()+9*3600e3).toISOString().slice(0,16).replace('T',' ');
  const fps=(typeof UXQ!=='undefined'&&UXQ.fps)?Math.round(UXQ.fps):null;
  const pr=PERF&&PERF.res?`${PERF.res.total.fps}fps (${PERF.res.regions.map(x=>x.name+' '+x.fps).join(', ')})`:'아직 안 함';
  const L=[`[여름방학 채집왕 ${APP_VER} 문제 알리기] ${kst} KST`,
    `무슨 일: ${BUG115.note.trim()||'(안 적음)'}`,
    `기기: ${d.and||'안드로이드 아님'} · ${d.cap==='android'?'앱(APK)':d.cap==='web'?'브라우저':d.cap}${d.ch?' · 크롬 '+d.ch:''}`,
    `화면: ${innerWidth}x${innerHeight} @${(window.devicePixelRatio||1).toFixed(2)} · ${innerWidth>=innerHeight?'가로':'세로'} · 그리기 배율 ${renderer.getPixelRatio().toFixed(2)} · 화질 ${['가볍게','고화질','최고화질'][QL]||QL}`,
    `그래픽: ${gpu115()}`,
    `지금 FPS: ${fps??'재는 중'} · 그리기 ${renderer.info.render.calls}회 · 텍스처 ${renderer.info.memory.textures}${performance.memory?' · 메모리 '+Math.round(performance.memory.usedJSHeapSize/1048576)+'MB':''} · 켠 지 ${Math.round(performance.now()/60000)}분`,
    `성능 측정: ${pr}`,
    `위치: ${where115()}`,
    `저장: ${save115()}`,
    `최근 오류: ${E.length?E.length+'개 (최근 20개)':'없음'}`,
    ...E.slice(-20).map(e=>`- ${fmtT115(e.t)} ${e.k}${e.n>1?' ×'+e.n:''}: ${e.m}`)];
  if(window.__imgFail&&window.__imgFail.n)L.push(`그림 불러오기 실패 ${window.__imgFail.n}개 (예: ${window.__imgFail.last.join(', ')})`);
  return L.join('\n');}
function bugOpen(){let o=$('#bugO');
  if(!o){document.body.insertAdjacentHTML('beforeend','<div class="ov" id="bugO"><div class="card"><div class="dh"><h2>🐞 문제 알리기</h2><button class="x" id="bugX" aria-label="닫기">✕</button></div><label class="bugL" for="bugNote">무슨 일이 있었나요? (안 적어도 돼요)</label><textarea id="bugNote" rows="2" maxlength="300" placeholder="예) 아마존에서 잠수하니까 화면이 멈췄어요"></textarea><pre id="bugPre"></pre><div class="perfBtns"><button class="big b-or" id="bugCopy">📋 복사하기</button><button class="big b-gr" id="bugPerf">📊 성능도 재기</button></div><p class="sn" id="bugMsg">복사한 내용을 Slack에 붙여 넣어 주시면 고칠게요. 개인 정보는 들어가지 않아요.</p></div></div>');
    o=$('#bugO');$('#bugX').onclick=()=>o.classList.remove('on');
    $('#bugNote').addEventListener('input',e=>{BUG115.note=e.target.value;bugFill();});
    $('#bugNote').addEventListener('keydown',e=>e.stopPropagation());
    $('#bugCopy').onclick=()=>bugCopy();
    $('#bugPerf').onclick=()=>{o.classList.remove('on');perfRun(60);};}
  document.querySelectorAll('.ov.on').forEach(x=>{if(x.id!=='start'&&x.id!=='bugO')x.classList.remove('on');});
  $('#bugNote').value=BUG115.note;bugFill();$('#bugMsg').textContent='복사한 내용을 Slack에 붙여 넣어 주시면 고칠게요. 개인 정보는 들어가지 않아요.';o.classList.add('on');}
function bugFill(){BUG115.txt=bugText();const p=$('#bugPre');if(p)p.textContent=BUG115.txt;}
function bugCopy(){bugFill();const t=BUG115.txt,msg=$('#bugMsg');const ok=()=>{msg.textContent='복사했어요! Slack에 붙여 넣어 주세요.';try{sfx&&sfx('tap');}catch(e){}};
  const fb=()=>{try{const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;left:-9999px';document.body.appendChild(ta);ta.select();const r=document.execCommand('copy');ta.remove();if(r)ok();else throw 0;}catch(e){msg.textContent='복사가 안 돼요. 위 글을 길게 눌러 선택하거나 화면을 캡처해 보내 주세요.';}};
  try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb();}catch(e){fb();}}
(function bugUI(){
  document.head.insertAdjacentHTML('beforeend',`<style>
#bugO .card{max-width:520px;max-height:calc(100vh - 16px);overflow-y:auto}
.bugL{display:block;font-size:14px;color:#4a5a4a;margin:4px 0}
#bugNote{width:100%;box-sizing:border-box;border:2px solid #d6e2d2;border-radius:12px;padding:8px 10px;font:15px 'Gowun Dodum',sans-serif;resize:none}
#bugNote:focus{outline:none;border-color:#ff6b1a}
#bugPre{white-space:pre-wrap;word-break:break-all;background:#f3f7f1;border-radius:12px;padding:8px 10px;font:12px/1.45 ui-monospace,Consolas,monospace;color:#2b3a2b;max-height:34vh;overflow-y:auto;margin:8px 0 0;user-select:text;-webkit-user-select:text}
@media (max-height:440px){#bugO .card{padding-top:10px;padding-bottom:10px}#bugO .dh h2{font-size:20px}#bugPre{max-height:22vh;font-size:11px}#bugO .perfBtns{margin-top:6px}#bugO .perfBtns .big{padding:8px 10px;font-size:15px;min-height:0}#bugO .sn{margin:4px 0;font-size:12px}#bugNote{padding:5px 8px}}
#bBug{border:0;border-radius:12px;padding:8px 14px;background:#fff1e8;color:#d4540c;font-weight:700;font-size:14px}
</style>`);
  const pr=$('#bPerf')&&$('#bPerf').closest('.srow');
  const html='<div class="srow"><span>문제 알리기 (기기·버전·최근 오류를 복사해 보내기)</span><button id="bBug">🐞 알리기</button></div>';
  if(pr)pr.insertAdjacentHTML('afterend',html);else{const fr=$('#tFps')&&$('#tFps').closest('.srow');if(fr)fr.insertAdjacentHTML('afterend',html);}
  if($('#bBug'))$('#bBug').onclick=()=>{try{sfx&&sfx('tap');}catch(e){}bugOpen();};
  /* 성능 측정 결과 카드에서도 바로 '문제 알리기'로 갈 수 있게 */
  const _ps115=perfShow;perfShow=function(){_ps115();const b=$('#perfO .perfBtns');if(b&&!$('#perfBug')){b.insertAdjacentHTML('beforeend','<button class="big b-gr" id="perfBug">🐞 알리기</button>');$('#perfBug').onclick=()=>{$('#perfO').classList.remove('on');bugOpen();};}};
})();
if(window.__dbg)Object.assign(window.__dbg,{BUG115,bugOpen,bugText,bugCopy});