/* ================= v1.4 배포 마무리: 기록 백업·불러오기 · 뒤로 버튼 · 오프라인 안내 · 개인정보·이용 안내 ================= */
/* ---- 저장 마이그레이션 v5: 예전 기록은 그대로, 새 칸만 채워요 ---- */
const SAVE_V14=5;
(function v14Mig(){const c=save.cloud;
  if(!c||typeof c!=='object'||Array.isArray(c))save.cloud={code:'',at:0,auto:true,conflict:null};
  else{if(typeof c.code!=='string')c.code='';if(typeof c.at!=='number')c.at=0;if(typeof c.auto!=='boolean')c.auto=true;if(c.conflict===undefined)c.conflict=null;}
  if(!save.v||save.v<5)save.v=5;
  persist();})();

/* ---- 기기 번호 · 쓰기 감지 ---- */
const DEV_KEY='summer-catch-dev',UNDO_KEY='summer-catch-undo',CODE_RE=/^[A-HJ-NP-Z2-9]{10}$/;
let DEV14=localStorage.getItem(DEV_KEY);
if(!DEV14||!/^[a-z0-9]{8,16}$/.test(DEV14)){DEV14=Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');try{localStorage.setItem(DEV_KEY,DEV14);}catch(e){}}
const WHO14=()=>DEV14+':'+PROF.cur;
const CL={dirty:false,busy:false,force:false,last:0,tried:0,note:false};
let RESTORING=false;
const persistRaw14=persist;
const persist14=()=>{if(!RESTORING)persistRaw14();};
persist=function(){if(RESTORING)return;CL.dirty=true;persistRaw14();};

/* ---- 압축 (gzip → base64) ---- */
async function gz14(s){if(!window.CompressionStream)return 'j:'+s;
  const b=new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  let bin='';for(let i=0;i<b.length;i+=0x8000)bin+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return 'g:'+btoa(bin);}
async function ungz14(z){z=String(z||'');if(z.startsWith('j:'))return z.slice(2);if(!z.startsWith('g:'))throw new Error('fmt');
  if(!window.DecompressionStream)throw new Error('nodec');const bin=atob(z.slice(2)),b=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);
  return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();}
const newCode14=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>ROOM_ABC[b%32]).join('');
const fmtCode14=c=>c?c.slice(0,5)+'-'+c.slice(5):'';
const normCode14=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function ago14(t){if(!t)return '아직 없어요';const s=(Date.now()-t)/1000;if(s<60)return '방금';if(s<3600)return Math.floor(s/60)+'분 전';if(s<86400)return Math.floor(s/3600)+'시간 전';
  const d=new Date(t);return `${d.getMonth()+1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;}
const isOff14=()=>navigator.onLine===false;

/* ---- 서버 읽기·쓰기 (Firestore backups/{코드}) ---- */
async function cloudGet(code){try{const d=await Online.call('/backups/'+code,{method:'GET'});return d&&d.fields?fsDec({mapValue:{fields:d.fields}}):null;}
  catch(e){if(/ 404$/.test(e.message))return null;throw e;}}
async function cloudPut(manual){const c=save.cloud;if(!c.code||CL.busy||RESTORING)return false;
  if(isOff14()){if(manual)toast('인터넷이 연결되면 백업할 수 있어요',3);return false;}
  CL.busy=true;CL.tried=Date.now();const prevAt=c.at;
  try{const a=await Online.token();const remote=await cloudGet(c.code);
    if(remote&&remote.who!==WHO14()&&(remote.at||0)>(c.at||0)&&!CL.force){
      c.conflict={at:remote.at||0,name:remote.name||'',dex:remote.dex||0};c.auto=false;persist14();
      if(manual||!CL.note){CL.note=true;toast('☁️ 다른 기기에서 이 코드로 더 최근에 백업했어요. 메뉴 → 기록 백업에서 골라 주세요',4.2);}
      if($('#cloudO').classList.contains('on'))renderCloud();return false;}
    const at=Date.now();c.at=at;c.conflict=null;
    const z=await gz14(JSON.stringify({app:'summer-catch',sv:save.v,name:curProfile().name,save}));
    if(z.length>900000)throw new Error('big');
    const fields=fsFields({owner:a.uid,who:WHO14(),at,name:clipS(curProfile().name,12),dex:dexCount(),pets:save.pets.length,score:Math.max(0,Math.round(save.score||0)),ver:APP_VER,z});
    const w={update:{name:docName('/backups/'+c.code),fields},updateTransforms:[{fieldPath:'updated',setToServerValue:'REQUEST_TIME'}]};if(!remote)w.currentDocument={exists:false};
    await Online.call(':commit',{method:'POST',body:JSON.stringify({writes:[w]})});
    CL.dirty=false;CL.last=Date.now();persist14();if(manual){sfx('rare');toast('☁️ 백업했어요! 다른 폰에서 백업 코드로 불러올 수 있어요',3.2);}return true;}
  catch(e){c.at=prevAt;persist14();if(manual)toast(String(e.message).includes('big')?'기록이 너무 커서 백업하지 못했어요':'백업하지 못했어요. 잠시 뒤 다시 해 봐요',3);return false;}
  finally{CL.busy=false;CL.force=false;if($('#cloudO').classList.contains('on'))renderCloud();}}
async function cloudCreate(){if(isOff14()){toast('인터넷이 연결되면 백업 코드를 만들 수 있어요',3);return;}
  for(let i=0;i<3;i++){const code=newCode14();
    try{if(await cloudGet(code))continue;}catch(e){toast('서버에 연결하지 못했어요. 잠시 뒤 다시 해 봐요',3);return;}
    const old={...save.cloud};save.cloud={code,at:0,auto:true,conflict:null};
    if(await cloudPut(false)){sfx('rare');toast('☁️ 백업 코드를 만들었어요! 코드를 꼭 적어 두거나 화면을 캡처해 두세요',4);renderCloud();return;}
    save.cloud=old;persist14();}
  toast('백업 코드를 만들지 못했어요. 잠시 뒤 다시 해 봐요',3);renderCloud();}

/* ---- 불러오기 ---- */
let PEND14=null;
async function cloudFetch(raw){const code=normCode14(raw);
  if(!CODE_RE.test(code)){toast(/[IO01]/.test(code)?'백업 코드에는 I·O·0·1이 없어요. 다시 확인해 주세요':'백업 코드 10자리를 적어 주세요',3.2);return;}
  if(isOff14()){toast('인터넷이 연결되면 불러올 수 있어요',3);return;}
  $('#clPrev').innerHTML='<div class="fempty">기록을 찾는 중이에요…</div>';
  try{const r=await cloudGet(code);if(!r||!r.z){$('#clPrev').innerHTML='<div class="clerr">이 코드로 저장된 기록이 없어요. 코드를 다시 확인해 주세요.</div>';return;}
    const o=JSON.parse(await ungz14(r.z));
    if(!o||o.app!=='summer-catch'||!o.save||typeof o.save.dex!=='object')throw new Error('bad');
    if((o.sv||o.save.v||0)>SAVE_V14){$('#clPrev').innerHTML='<div class="clerr">더 새 버전 앱에서 만든 기록이에요. 앱을 최신 버전으로 업데이트한 뒤 불러와 주세요.</div>';return;}
    PEND14={code,r,o};renderPend();}
  catch(e){$('#clPrev').innerHTML=`<div class="clerr">${String(e.message).includes('nodec')?'이 폰의 웹뷰가 오래돼서 불러올 수 없어요. 시스템 웹뷰(Android System WebView)를 업데이트해 주세요.':'기록을 읽지 못했어요. 인터넷을 확인하고 다시 해 봐요.'}</div>`;}}
const emptyNow14=()=>dexCount()===0&&!save.pets.length&&!(save.total>0);
function renderPend(){const P=PEND14;if(!P){$('#clPrev').innerHTML='';return;}const s=P.o.save,rd=Object.keys(s.dex||{}).length,mine=save.cloud.code===P.code,emp=emptyNow14();
  $('#clPrev').innerHTML=`<div class="clcmp"><div><small>불러올 기록</small><b>${esc(P.o.name||P.r.name||'탐험가')}</b><span>도감 ${rd}종 · 사육 ${(s.pets||[]).length}마리</span><span>행운 점수 ${Math.round(s.score||0).toLocaleString()}</span><span>백업: ${ago14(P.r.at)}</span></div>
    <div class="vs">↔</div><div><small>지금 이 플레이어</small><b>${esc(curProfile().name)}</b><span>도감 ${dexCount()}종 · 사육 ${save.pets.length}마리</span><span>행운 점수 ${Math.round(save.score||0).toLocaleString()}</span><span>${mine?'같은 백업 코드':'다른 기록'}</span></div></div>
    ${emp?`<button class="big b-or" id="bClNew">이 폰으로 불러오기</button><p class="zn">지금 플레이어는 아직 기록이 없어서, 이 자리에 그대로 불러와요.</p>`:`<button class="big b-gr" id="bClNew">새 플레이어로 추가하기 (추천)</button><p class="zn">지금 기록은 그대로 두고, 불러온 기록을 새 플레이어로 추가해요.</p>
    <button class="clwarn" id="bClOver">지금 플레이어에 덮어쓰기</button><p class="zn">덮어쓰기 전 기록은 이 기기에 7일 동안 남겨 둬서 되돌릴 수 있어요.</p>`}`;}
function prepRestored(s,code,at){s.cloud=Object.assign({},s.cloud||{},{code,at:at||0,auto:true,conflict:null});return s;}
function applyRestore(mode){const P=PEND14;if(!P)return;const s=prepRestored(JSON.parse(JSON.stringify(P.o.save)),P.code,P.r.at);
  try{if(mode==='new'&&emptyNow14()){persistRaw14();RESTORING=true;localStorage.setItem(SAVE_KEY,JSON.stringify(s));const cp=curProfile();cp.name=clipS(P.o.name||P.r.name||cp.name,12);}
    else if(mode==='new'){const id='p'+Date.now().toString(36);let nm=clipS(P.o.name||P.r.name||'탐험가',12);if(PROF.list.some(x=>x.name===nm))nm=clipS(nm,10)+' 2';
      persistRaw14();RESTORING=true;localStorage.setItem(saveKeyOf(id),JSON.stringify(s));PROF.list.push({id,name:nm});PROF.cur=id;}
    else{persistRaw14();RESTORING=true;localStorage.setItem(UNDO_KEY,JSON.stringify({t:Date.now(),key:SAVE_KEY,pid:PROF.cur,name:curProfile().name,save}));
      localStorage.setItem(SAVE_KEY,JSON.stringify(s));const cp=curProfile();if(P.o.name)cp.name=clipS(P.o.name,12);}
    saveProf();}
  catch(e){RESTORING=false;toast('기기 저장 공간이 부족해요. 새 플레이어로 추가하기를 해 보거나 공간을 비워 주세요',3.6);return;}
  RESTORING=true;sfx('rare');toast('☁️ 기록을 불러왔어요! 잠시 뒤 다시 시작해요',3);setTimeout(()=>location.reload(),900);}
function undoInfo(){try{const u=JSON.parse(localStorage.getItem(UNDO_KEY));if(!u||!u.save||Date.now()-u.t>7*864e5)return null;return u;}catch(e){return null;}}
function applyUndo(){const u=undoInfo();if(!u)return;try{persistRaw14();RESTORING=true;localStorage.setItem(u.key,JSON.stringify(u.save));localStorage.removeItem(UNDO_KEY);
    const p=PROF.list.find(x=>x.id===u.pid);if(p&&u.name)p.name=u.name;if(p)PROF.cur=p.id;saveProf();}catch(e){RESTORING=false;toast('되돌리지 못했어요',3);return;}
  RESTORING=true;toast('불러오기 전 기록으로 되돌렸어요. 잠시 뒤 다시 시작해요',3);setTimeout(()=>location.reload(),900);}
async function cloudDelete(){const c=save.cloud;if(!c.code)return;if(isOff14()){toast('인터넷이 연결되면 지울 수 있어요',3);return;}
  try{await Online.call('/backups/'+c.code,{method:'DELETE'});}catch(e){if(!/ 404$/.test(e.message)){toast('이 기기에서 마지막으로 백업한 기록만 지울 수 있어요. 먼저 "지금 백업하기"를 해 주세요',3.6);return;}}
  save.cloud={code:'',at:0,auto:true,conflict:null};persist14();toast('서버에 있던 백업을 지웠어요. 기기 안 기록은 그대로예요',3.2);renderCloud();}

/* ---- 화면 ---- */
function renderCloud(){const c=save.cloud,B=$('#clBody'),u=undoInfo();
  const top=c.code?`<div class="clcode"><small>내 백업 코드 (${esc(curProfile().name)})</small><b id="clCode">${fmtCode14(c.code)}</b><button id="bClCopy">복사</button></div>
      ${c.conflict?`<div class="clconf"><b>⚠️ 다른 기기에서 더 최근에 백업했어요</b><span>${esc(c.conflict.name||'')} · 도감 ${c.conflict.dex||0}종 · ${ago14(c.conflict.at)}</span>
        <div class="clrow"><button id="bClTake">그 기록 불러오기</button><button id="bClForce">이 기기 기록으로 덮어쓰기</button></div><button class="lbout" id="bClFresh">이 기기는 새 백업 코드 쓰기</button></div>`:''}
      <div class="srow"><span>마지막 백업: <b>${ago14(c.at)}</b>${CL.busy?' · 백업 중…':''}</span><button class="big b-or clnow" id="bClNow">지금 백업하기</button></div>
      <div class="srow"><span>자동 백업 (10분마다 · 게임을 닫을 때)</span><button class="tg" id="tClAuto" aria-label="자동 백업" aria-pressed="${c.auto?'true':'false'}"></button></div>
      <p class="zn">백업 코드는 비밀번호 같아요. 코드를 아는 사람은 기록을 불러갈 수 있으니 가족에게만 알려 주세요. 코드를 잃어버리면 찾을 수 없어요. 꼭 적어 두거나 화면을 캡처해 두세요.</p>
      <button class="lbout" id="bClDel">서버에 있는 백업 지우기</button>`
    :`<div class="clempty"><b>☁️ 폰을 바꿔도 기록을 이어 가요</b><p>백업 코드를 만들면 도감·사육장·꾸미기·코인 기록이 서버에 저장돼요. 새 폰에서 코드를 적으면 그대로 불러와요. 이름·전화번호 같은 개인정보는 필요 없어요.</p>
      <button class="big b-or" id="bClMake">백업 코드 만들기</button></div>`;
  B.innerHTML=`${isOff14()?'<div class="cloff">📴 지금은 인터넷이 없어요. 연결되면 백업·불러오기를 할 수 있어요.</div>':''}
    <div class="sg"><h3>내 기록 백업</h3>${top}</div>
    <div class="sg"><h3>다른 폰 기록 불러오기</h3><div class="clin"><input id="clIn" maxlength="13" placeholder="백업 코드 10자리" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="big b-gr" id="bClLoad">찾기</button></div><div id="clPrev"></div></div>
    ${u?`<div class="sg"><h3>되돌리기</h3><p class="zn">${ago14(u.t)} 기록을 불러오기 전 「${esc(u.name||'')}」의 기록이 남아 있어요.</p><button class="clwarn" id="bClUndo">불러오기 전 기록으로 되돌리기</button></div>`:''}`;
  if(PEND14)renderPend();}
function openCloud(){menuSet(false);$('#settings').classList.remove('on');$('#cloudO').classList.add('on');resetInput();renderCloud();}

/* ---- 개인정보 처리방침 · 이용 안내 · 오픈소스 ---- */
const INFO14={
privacy:`<h3>개인정보 처리방침</h3><p class="zn">시행일: 2026년 12월 9일 · 여름방학 채집왕 v${APP_VER}</p>
<h4>1. 기기 안에만 저장하는 정보</h4><p>도감, 사육장, 채집통 꾸미기, 코인·별가루, 미션, 설정은 이 기기(앱 저장소)에만 저장돼요. 앱을 지우면 함께 지워져요.</p>
<h4>2. 온라인 기능을 쓸 때만 서버로 보내는 정보</h4>
<ul><li><b>공통</b>: 이름 없이 만든 임의 사용자 번호(Firebase 익명 로그인)</li>
<li><b>친구 방</b>: 직접 적은 별명, 칭호, 행운 점수, 받은 하트, 자랑 글(채집통 사진·제목), 사육장 친구 목록</li>
<li><b>전체 랭킹</b>(참여할 때만): 별명, 칭호, 도감 수, 행운 점수</li>
<li><b>기록 백업</b>(코드를 만들 때만): 게임 기록 전체, 플레이어 이름, 도감 수, 행운 점수, 백업 시각, 기기 구분용 임의 번호</li></ul>
<h4>3. 모으지 않는 정보</h4><p>실명, 전화번호, 이메일, 주소, 위치, 연락처, 사진첩, 광고 ID는 모으지 않아요. 광고와 분석 도구도 넣지 않았어요.</p>
<h4>4. 저장 위치와 보관 기간</h4><p>온라인 정보는 Google Firebase(Cloud Firestore, 서울 리전)에 저장해요. 직접 지울 때까지 보관하고, 서비스를 끝낼 때 모두 지워요.</p>
<h4>5. 지우는 방법</h4><ul><li>전체 랭킹: 전체 랭킹 → 랭킹에서 빠지기</li><li>자랑 글: 자랑 게시판에서 내 글 지우기</li><li>기록 백업: 기록 백업 → 서버에 있는 백업 지우기</li><li>그 밖의 삭제 요청은 아래 문의처로 알려 주세요.</li></ul>
<h4>6. 쓰는 권한</h4><p>인터넷(온라인 기능), 저장소(도감 카드를 사진으로 저장할 때만), 진동(손맛 효과).</p>
<h4>7. 어린이 이용자</h4><p>어린이도 즐길 수 있게 만들었어요. 별명에는 실명·학교·전화번호를 쓰지 말아 주세요. 보호자는 언제든 위 방법으로 정보를 지울 수 있어요.</p>
<h4>8. 문의</h4><p>GitHub: github.com/leejiwoong/summer-catch/issues</p>`,
terms:`<h3>이용 안내</h3>
<h4>무료 게임</h4><p>여름방학 채집왕은 무료 게임이에요. 결제와 광고가 없어요.</p>
<h4>친구 방·랭킹 약속</h4><ul><li>별명과 자랑 글에 실명, 학교, 전화번호, 나쁜 말을 쓰지 않아요.</li><li>약속을 어긴 글·별명은 알리지 않고 지울 수 있어요.</li><li>친구 방 코드는 아는 친구끼리만 나눠요.</li></ul>
<h4>기록 백업</h4><ul><li>백업 코드는 비밀번호처럼 잘 보관해요. 잃어버린 코드는 찾아 줄 수 없어요.</li><li>코드를 아는 사람은 기록을 불러갈 수 있어요.</li><li>백업은 편의 기능이라, 서버 사정으로 사라질 수도 있어요.</li></ul>
<h4>인터넷</h4><p>채집·도감·사육장은 인터넷 없이도 돼요. 친구 방, 전체 랭킹, 백업만 인터넷이 필요해요.</p>
<h4>게임 속 생물 정보</h4><p>생물 설명은 놀이용으로 쉽게 줄여 쓴 내용이에요. 실제 야외에서는 보호자와 함께하고, 보호종은 잡지 않아요.</p>
<h4>바뀔 수 있어요</h4><p>게임 내용과 이 안내는 업데이트하면서 바뀔 수 있어요. 바뀌면 업데이트 소식에 적어 둘게요.</p>`,
oss:`<h3>오픈소스 · 만든 재료</h3><ul>
<li><b>three.js</b>: MIT License, © 2010-2025 three.js authors</li>
<li><b>Capacitor</b> (core·android·app·filesystem·share): MIT License, © Ionic</li>
<li><b>Jua 글꼴</b>: SIL Open Font License 1.1, © Woowahan Brothers</li>
<li><b>Gowun Dodum 글꼴</b>: SIL Open Font License 1.1, © Yanghee Ryu</li>
<li><b>Fontsource</b> 글꼴 묶음: MIT License</li></ul>
<p class="zn">게임 속 풍경·소품·가구 그림 일부는 AI 이미지 생성 도구로 만들었어요.</p>`};
let infoTab14='privacy';
function openInfo(t){infoTab14=t||infoTab14;$('#infoO').classList.add('on');resetInput();renderInfo();}
function renderInfo(){$('#infoTabs').innerHTML=[['privacy','개인정보'],['terms','이용 안내'],['oss','오픈소스']].map(([k,n])=>`<button data-it="${k}" class="${k===infoTab14?'on':''}">${n}</button>`).join('');
  $('#infoBody').innerHTML=INFO14[infoTab14]+`<p class="ver">여름방학 채집왕 v${APP_VER}</p>`;$('#infoBody').scrollTop=0;}

document.body.insertAdjacentHTML('beforeend',`
<div class="ov v13" id="cloudO"><div class="card"><div class="dh"><h2>☁️ 기록 백업 · 불러오기</h2><button class="x" id="bCloudX" aria-label="닫기">✕</button></div><div id="clBody" class="v13b"></div></div></div>
<div class="ov v13" id="infoO"><div class="card"><div class="dh"><h2>앱 정보</h2><button class="x" id="bInfoX" aria-label="닫기">✕</button></div><div class="tabs" id="infoTabs"></div><div id="infoBody" class="v13b"></div></div></div>
<style>
#cloudO,#infoO{z-index:25}
#clBody .sg{margin-bottom:10px}#clBody .srow{gap:10px}
.clcode{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;background:linear-gradient(90deg,#e3effd,#e6f5df);border-radius:16px;padding:10px 14px;margin-bottom:8px}
.clcode small{width:100%;font:13px 'Gowun Dodum',sans-serif;color:#3a5244}.clcode b{flex:1;font:clamp(24px,7vw,32px) 'Jua',sans-serif;letter-spacing:2px;color:#11649a;user-select:all;-webkit-user-select:all}
.clcode button{font:15px 'Jua',sans-serif;background:#fff;color:#11649a;border-radius:12px;padding:8px 14px;min-height:40px}
.clnow{width:auto;min-width:130px;padding:10px 16px;font-size:17px;flex:none}
.clempty{text-align:center;padding:6px}.clempty b{font:19px 'Jua',sans-serif;color:var(--leaf2)}.clempty p{font:14px/1.5 'Gowun Dodum',sans-serif;color:#3a5244;margin:6px 0 12px}
.clin{display:flex;gap:8px}.clin input{flex:1;min-width:0;font:20px 'Jua',sans-serif;letter-spacing:1px;padding:10px 12px;border-radius:14px;border:2px solid #cfe0c8;text-align:center;text-transform:uppercase}.clin .big{width:auto;padding:10px 18px;flex:none}
.clcmp{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;margin:10px 0}.clcmp>div{background:#f6faf3;border-radius:14px;padding:8px 10px;display:flex;flex-direction:column;gap:2px;font:13px 'Gowun Dodum',sans-serif;color:#3a5244}
.clcmp>div:first-child{background:#fff6dc}.clcmp small{color:#7a8a7e}.clcmp b{font:17px 'Jua',sans-serif;color:var(--ink)}.clcmp .vs{background:none;font:20px 'Jua',sans-serif;color:#7a8a7e;padding:0}
.clwarn{display:block;width:100%;font:16px 'Jua',sans-serif;background:#fff;color:#c94a08;border:2px solid #ffb27a;border-radius:14px;padding:10px;min-height:44px;margin-top:8px}
.clerr,.cloff{font:14px/1.45 'Gowun Dodum',sans-serif;background:#fff1e6;color:#9a3a00;border-radius:12px;padding:8px 12px;margin:8px 0}
.clconf{background:#fff1e6;border:2px solid #ffb27a;border-radius:14px;padding:8px 12px;margin-bottom:8px;display:flex;flex-direction:column;gap:4px}.clconf b{font:16px 'Jua',sans-serif;color:#c94a08}.clconf span{font:13px 'Gowun Dodum',sans-serif;color:#5a4a3a}
.clrow{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px}.clrow button{font:15px 'Jua',sans-serif;border-radius:12px;padding:8px;min-height:42px;background:#e3effd;color:#11649a}.clrow button+button{background:var(--orange);color:#fff}
#infoBody h3{font:20px 'Jua',sans-serif;color:var(--leaf2);margin:4px 0}#infoBody h4{font:16px 'Jua',sans-serif;color:var(--ink);margin:12px 0 4px}
#infoBody p,#infoBody li{font:14px/1.55 'Gowun Dodum',sans-serif;color:#3a5244;margin:0 0 4px}#infoBody ul{padding-left:20px;margin:0}
#offB{display:none;background:#3a2a10e6;color:#ffe9a8;font:13px/1.45 'Jua',sans-serif}#offB.on{display:flex}
.info14{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.info14 button{flex:1 1 120px;font:15px 'Jua',sans-serif;background:#eef7ea;color:#2f8a3a;border-radius:12px;padding:8px 10px;min-height:42px}
#start .stl{display:flex;justify-content:center;gap:6px;flex-wrap:wrap}#start .stl .qb{margin-top:8px}
#start .pcl{font-size:12px;margin-top:6px}#start .pcl button{background:none;color:#56705e;text-decoration:underline;font:12px 'Gowun Dodum',sans-serif;padding:4px}
</style>`);
$('#cWx').insertAdjacentHTML('afterend',`<div class="chip" id="offB" role="status" aria-live="polite">📵 인터넷 없음 · 혼자 놀기는 그대로</div>`);
$('#bCard').insertAdjacentHTML('afterend',`<button class="mi" id="bCloud"><span class="emi">☁️</span><span>기록 백업·불러오기 (폰 바꿀 때)</span></button>`);
$('#settings .ver').insertAdjacentHTML('beforebegin',`<div class="sg"><h3>기록 · 정보</h3><div class="info14"><button id="bSetCloud">☁️ 기록 백업·불러오기</button><button id="bSetPriv">개인정보 처리방침</button><button id="bSetTerms">이용 안내</button><button id="bSetOss">오픈소스</button></div></div>`);
$('#settings .ver').innerHTML=`여름방학 채집왕 v<span class="appVer">${APP_VER}</span> · 기록은 이 기기에 자동 저장되고, 백업 코드를 만들면 서버에도 저장돼요`;
$('#bSet2').insertAdjacentHTML('afterend',`<button class="qb" id="bStCloud">☁️ 다른 폰 기록 불러오기</button>`);
$('#start .pc').insertAdjacentHTML('afterend',`<div class="pc pcl"><button id="bStPriv">개인정보 처리방침</button>·<button id="bStTerms">이용 안내</button></div>`);
$('#bCloud').addEventListener('click',()=>{sfx('tap');openCloud();});
$('#bSetCloud').addEventListener('click',()=>{sfx('tap');openCloud();});
$('#bStCloud').addEventListener('click',()=>{sfx('tap');openCloud();});
$('#bSetPriv').addEventListener('click',()=>openInfo('privacy'));$('#bSetTerms').addEventListener('click',()=>openInfo('terms'));$('#bSetOss').addEventListener('click',()=>openInfo('oss'));
$('#bStPriv').addEventListener('click',()=>openInfo('privacy'));$('#bStTerms').addEventListener('click',()=>openInfo('terms'));
$('#bCloudX').addEventListener('click',()=>{$('#cloudO').classList.remove('on');PEND14=null;});
$('#bInfoX').addEventListener('click',()=>$('#infoO').classList.remove('on'));
$('#infoTabs').addEventListener('click',e=>{const b=e.target.closest('button[data-it]');if(!b)return;infoTab14=b.dataset.it;sfx('tap');renderInfo();});
$('#cloudO').addEventListener('keydown',e=>{if(e.target.id==='clIn'&&e.key==='Enter'){e.preventDefault();cloudFetch(e.target.value);}});
$('#cloudO').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const id=b.id;
  if(id==='bClMake'){b.disabled=true;b.textContent='만드는 중…';await cloudCreate();return;}
  if(id==='bClNow'){b.disabled=true;await cloudPut(true);return;}
  if(id==='tClAuto'){save.cloud.auto=!save.cloud.auto;persist14();sfx('tap');renderCloud();if(save.cloud.auto&&CL.dirty)cloudPut(false);return;}
  if(id==='bClCopy'){const t=fmtCode14(save.cloud.code);try{await navigator.clipboard.writeText(t);toast('백업 코드를 복사했어요: '+t,3);}catch(err){const r=document.createRange();r.selectNodeContents($('#clCode'));const s=getSelection();s.removeAllRanges();s.addRange(r);toast('코드를 길게 눌러 복사해 주세요',3);}return;}
  if(id==='bClLoad'){cloudFetch($('#clIn').value);return;}
  if(id==='bClNew'){applyRestore('new');return;}
  if(id==='bClOver'){if(b.dataset.ok){applyRestore('over');return;}b.dataset.ok=1;b.textContent='정말 덮어쓸까요? 한 번 더 누르면 덮어써요';return;}
  if(id==='bClUndo'){if(b.dataset.ok){applyUndo();return;}b.dataset.ok=1;b.textContent='한 번 더 누르면 되돌려요';return;}
  if(id==='bClDel'){if(b.dataset.ok){cloudDelete();return;}b.dataset.ok=1;b.textContent='한 번 더 누르면 서버 백업을 지워요 (기기 기록은 그대로)';return;}
  if(id==='bClTake'){$('#clIn').value=fmtCode14(save.cloud.code);cloudFetch(save.cloud.code);return;}
  if(id==='bClForce'){CL.force=true;save.cloud.auto=true;await cloudPut(true);return;}
  if(id==='bClFresh'){save.cloud={code:'',at:0,auto:true,conflict:null};persist14();await cloudCreate();return;}});

addEventListener('keydown',e=>{if(e.code==='Escape'){$('#cloudO').classList.remove('on');$('#infoO').classList.remove('on');}});
/* ---- 오프라인 안내 ---- */
function updOff14(){$('#offB').classList.toggle('on',isOff14());if($('#cloudO').classList.contains('on'))renderCloud();}
addEventListener('offline',()=>{updOff14();toast('📴 인터넷이 끊겼어요. 채집·도감·사육장은 그대로 할 수 있어요',3.2);});
addEventListener('online',()=>{updOff14();toast('🌐 인터넷이 다시 연결됐어요',2.4);if(save.cloud.code&&save.cloud.auto&&CL.dirty)setTimeout(()=>cloudPut(false),3000);});
updOff14();

/* ---- 자동 백업 · 앱이 뒤로 갈 때 저장 ---- */
function bg14(){persist14();if(save.cloud.code&&save.cloud.auto&&CL.dirty&&!isOff14()&&Date.now()-CL.tried>60e3)cloudPut(false);}
document.addEventListener('visibilitychange',()=>{if(document.hidden)bg14();});
addEventListener('pagehide',()=>persist14());
setInterval(()=>{const c=save.cloud;if(c.code&&c.auto&&CL.dirty&&!isOff14()&&!RESTORING&&Date.now()-CL.tried>10*60e3)cloudPut(false);},30e3);

/* ---- 안드로이드 뒤로 버튼: 열린 창부터 닫고, 두 번 누르면 종료 ---- */
let exitT14=0;
function onBack14(){
  if(RESTORING)return;
  if(cine){cine.skip=true;return;}
  if($('#mg').classList.contains('on')||$('#flight').classList.contains('on'))return;
  if(menuP.classList.contains('open')){menuSet(false);return;}
  if(typeof bagP!=='undefined'&&bagP.classList.contains('open')){bagP.classList.remove('open');return;}
  const ovs=[...document.querySelectorAll('.ov.on')].filter(o=>!['faint','flight','mg'].includes(o.id));
  if(ovs.length){const z=o=>parseInt(getComputedStyle(o).zIndex)||0;let top=ovs[0];for(const o of ovs)if(z(o)>=z(top))top=o;
    if(top.id==='start'){exitAsk14();return;}
    if(top.id==='catch'){const k=[...top.querySelectorAll('button')].find(b=>b.offsetParent&&!b.disabled&&b.id==='bKeep')||[...top.querySelectorAll('button')].find(b=>b.offsetParent&&!b.disabled);if(k)k.click();return;}
    if(top.id==='att'){const a=$('#bAtt');if(a&&a.offsetParent){a.click();return;}}
    const xs=[...top.querySelectorAll('button.x,#bZooX')].filter(b=>b.offsetParent!==null);
    if(xs.length){xs[xs.length-1].click();return;}
    top.classList.remove('on');return;}
  exitAsk14();}
async function exitAsk14(){if(Date.now()-exitT14<2200){persist14();const A=capPlug('App');
    if(save.cloud.code&&save.cloud.auto&&CL.dirty&&!isOff14())await Promise.race([cloudPut(false),new Promise(r=>setTimeout(r,1500))]);
    if(A&&A.exitApp)A.exitApp();return;}
  exitT14=Date.now();toast('뒤로 버튼을 한 번 더 누르면 게임을 닫아요',2.2);}
(function(){const A=capPlug('App');if(!A||!A.addListener)return;
  try{A.addListener('backButton',()=>onBack14());A.addListener('appStateChange',s=>{if(s&&s.isActive===false)bg14();});}catch(e){}})();
if(window.__dbg)Object.assign(window.__dbg,{cloudPut,cloudGet,cloudCreate,cloudFetch,applyRestore,applyUndo,openCloud,openInfo,onBack14,CL,gz14,ungz14,renderer,get PEND(){return PEND14;},get DEV(){return DEV14;},persist:()=>persist()});
