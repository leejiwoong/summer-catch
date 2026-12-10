/* ================= v1.14 성능 측정 모드 =================
   - 설정 → 화질 → '📊 성능 측정'을 누르면 5개 지역을 차례로 돌며(지역마다 12초) 화면 부드러움(FPS)·느린 프레임 비율·그리기 횟수·메모리를 재요.
   - 끝나면 결과 카드가 뜨고 '결과 복사'로 텍스트를 복사해 Slack 등에 붙여 넣을 수 있어요.
   - 주소에 ?perf 를 붙이면 '모험 시작' 뒤 자동으로 측정해요(?perf=20 은 전체 20초).
   - 측정이 끝나면 원래 지역·구역·자리로 돌아오고, 저장 기록(지역·구역 방문 기록 포함)은 측정 전 그대로 돌려놓아요.
*/
const PERF={on:false,res:null,stop:false,txt:''};
function perfStats(arr){const a=arr.filter(x=>x>0&&x<2000).sort((x,y)=>x-y),n=a.length;if(!n)return{n:0,fps:0,avgMs:0,p95Ms:0,p99Ms:0,slowPct:0};
  const sum=a.reduce((s,x)=>s+x,0),q=p=>a[Math.min(n-1,Math.floor(n*p))];
  return{n,fps:+(1000*n/sum).toFixed(1),avgMs:+(sum/n).toFixed(1),p95Ms:+q(0.95).toFixed(1),p99Ms:+q(0.99).toFixed(1),slowPct:+(a.filter(x=>x>50).length/n*100).toFixed(1)};}
function perfFrames(sec,onTick){return new Promise(res=>{const d=[];let last=performance.now(),t0=last;
  const f=t=>{const dt=t-last;last=t;if(d.length||t-t0>0)d.push(dt);try{onTick&&onTick(dt/1000,(t-t0)/1000);}catch(e){}
    if(PERF.stop||t-t0>=sec*1000)res(d);else requestAnimationFrame(f);};requestAnimationFrame(f);});}
const perfSleep=ms=>new Promise(r=>setTimeout(r,ms));
function perfBanner(msg){let b=$('#perfB');if(!b){document.body.insertAdjacentHTML('beforeend','<div id="perfB"><span></span><button id="perfStop">중지</button></div>');b=$('#perfB');$('#perfStop').onclick=()=>{PERF.stop=true;};}
  b.querySelector('span').textContent=msg;b.classList.toggle('on',!!msg);document.body.classList.toggle('perfOn',!!msg);}
async function perfRun(total){total=Math.max(5,Math.min(300,+total||60));
  if(PERF.on)return;if(cine||(typeof HOME!=='undefined'&&HOME.on)||(typeof ANOM!=='undefined'&&ANOM.on)||(typeof SW!=='undefined'&&SW.on)){toast('📊 성능 측정은 바깥 땅 위에서만 할 수 있어요 (집 안·이상 공간·물속에서는 나와 주세요)',3);return;}
  PERF.on=true;PERF.stop=false;PERF.res=null;
  document.querySelectorAll('.ov.on').forEach(o=>{if(o.id!=='start')o.classList.remove('on');});
  if(typeof RIDE!=='undefined'&&RIDE.on){try{rideToggle();}catch(e){}}
  const H={reg:REG.id,zk:ZN.k||0,x:player.x,z:player.z,yaw:player.yaw,pitch:player.pitch,region:save.region,zn:JSON.stringify(save.zn||null)};
  const regs=['korea','jungle','desert','savanna','outback'],per=total/regs.length,out=[],all=[];let done=0;
  try{
    for(const id of regs){if(PERF.stop)break;
      perfBanner(`📊 측정 중 · ${REGIONS[id].name} 준비 · ${Math.round(done)}/${total}초`);
      ZN.next=0;ZN.arrive=null;buildRegion(id,false);
      await perfFrames(Math.min(1.5,per*0.3));/* 처음 그리기(셰이더 준비)는 빼고 잰다 */
      const fr=await perfFrames(per,(dt,el)=>{player.yaw+=dt*0.55;if(Math.floor(el*2)!==Math.floor((el-dt)*2))perfBanner(`📊 측정 중 · ${REGIONS[id].name} · ${Math.round(done+el)}/${total}초`);});
      done+=per;const I=renderer.info;
      out.push(Object.assign({id,name:REGIONS[id].name},perfStats(fr),{calls:I.render.calls,tris:I.render.triangles,geo:I.memory.geometries,tex:I.memory.textures,crs:creatures.length}));all.push(...fr);}
  }catch(e){console.warn('perf',e);}
  finally{
    try{ZN.next=H.zk;ZN.arrive=null;buildRegion(H.reg,false);player.x=H.x;player.z=H.z;player.yaw=H.yaw;player.pitch=H.pitch;}catch(e){console.warn('perf back',e);}
    try{save.region=H.region;const zn=JSON.parse(H.zn);if(zn)save.zn=zn;persist();}catch(e){}
    perfBanner('');PERF.on=false;}
  const T0=perfStats(all),mem=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null;
  PERF.res={ver:APP_VER,at:new Date().toISOString(),screen:`${innerWidth}x${innerHeight} @${(window.devicePixelRatio||1).toFixed(2)}`,pixelRatio:+renderer.getPixelRatio().toFixed(2),quality:['가볍게','고화질','최고화질'][QL]||String(QL),stopped:PERF.stop,total:T0,heapMB:mem,regions:out,ua:navigator.userAgent};
  PERF.txt=perfText(PERF.res);console.log('[perf]',JSON.stringify(PERF.res));perfShow();return PERF.res;}
function perfGrade(f){return f>=50?'아주 부드러움':f>=30?'부드러움':f>=20?'조금 끊김':'많이 끊김';}
function perfText(r){return[`여름방학 채집왕 ${r.ver} 성능 측정 (${r.at.slice(0,16).replace('T',' ')} UTC)`,`화면 ${r.screen} · 그리기 배율 ${r.pixelRatio} · 화질 ${r.quality}${r.heapMB?` · 메모리 ${r.heapMB}MB`:''}${r.stopped?' · 중간에 멈춤':''}`,
  `전체: ${r.total.fps}fps (${perfGrade(r.total.fps)}) · 느린 프레임 ${r.total.slowPct}% · 95% 프레임 ${r.total.p95Ms}ms`,
  ...r.regions.map(x=>`- ${x.name}: ${x.fps}fps · 느린 ${x.slowPct}% · p95 ${x.p95Ms}ms · 그리기 ${x.calls}회 · 삼각형 ${Math.round(x.tris/1000)}k · 텍스처 ${x.tex} · 친구 ${x.crs}`),`기기: ${r.ua}`].join('\n');}
function perfShow(){const r=PERF.res;if(!r)return;let o=$('#perfO');
  if(!o){document.body.insertAdjacentHTML('beforeend','<div class="ov" id="perfO"><div class="card"><div class="dh"><h2>📊 성능 측정 결과</h2><button class="x" id="perfX" aria-label="닫기">✕</button></div><div id="perfBody"></div><div class="perfBtns"><button class="big b-or" id="perfCopy">결과 복사</button><button class="big b-gr" id="perfAgain">다시 재기</button></div><p class="sn" id="perfNote">복사한 결과를 Slack에 붙여 넣어 주시면 느린 곳부터 고칠게요.</p></div></div>');
    o=$('#perfO');$('#perfX').onclick=()=>o.classList.remove('on');$('#perfAgain').onclick=()=>{o.classList.remove('on');perfRun(60);};
    $('#perfCopy').onclick=()=>perfCopy();}
  const bar=f=>`<i style="width:${Math.min(100,f/60*100).toFixed(0)}%;background:${f>=30?'#3aa757':f>=20?'#f0a020':'#e5533d'}"></i>`;
  $('#perfBody').innerHTML=`<div class="perfTot"><b>${r.total.fps}</b>fps<span>${perfGrade(r.total.fps)} · 느린 프레임 ${r.total.slowPct}%</span></div>`+
    r.regions.map(x=>`<div class="perfRow"><span>${x.name}</span><div class="perfBar">${bar(x.fps)}</div><b>${x.fps}</b></div>`).join('')+
    `<p class="sn">화면 ${r.screen} · 화질 ${r.quality}${r.heapMB?` · 메모리 ${r.heapMB}MB`:''}</p>`;
  o.classList.add('on');}
function perfCopy(){const t=PERF.txt||'';const ok=()=>{$('#perfNote').textContent='복사했어요! Slack에 붙여 넣어 주세요.';sfx&&sfx('tap');};
  const fb=()=>{try{const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;left:-9999px';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();ok();}catch(e){$('#perfNote').textContent='복사가 안 돼요. 화면을 캡처해서 보내 주세요.';}};
  try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb();}catch(e){fb();}}
(function perfUI(){
  document.head.insertAdjacentHTML('beforeend',`<style>
#perfB{position:fixed;left:50%;top:calc(12px + var(--safe-area-inset-top,env(safe-area-inset-top)));transform:translateX(-50%);z-index:60;display:none;align-items:center;gap:10px;background:#163020e6;color:#fff;padding:8px 10px 8px 16px;border-radius:999px;font-size:14px;box-shadow:0 4px 14px #0005;max-width:92vw}
#perfB.on{display:flex}#perfB span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}body.perfOn #toast{display:none!important}#perfB button{white-space:nowrap;flex:none;border:0;border-radius:999px;padding:6px 12px;background:#fff;color:#163020;font-weight:700}
#perfO .card{max-width:460px;max-height:calc(100vh - 16px);overflow-y:auto}@media (max-height:440px){#perfO .card{padding-top:10px;padding-bottom:10px}.perfTot{margin:2px 0 4px}.perfTot b{font-size:28px}.perfRow{margin:2px 0;font-size:13px}.perfBtns{margin-top:6px}.perfBtns .big{padding:8px 10px;font-size:15px;min-height:0}#perfO .dh h2{font-size:20px}#perfBody .sn{display:none}#perfO .sn{margin:4px 0;font-size:12px}}.perfTot{display:flex;align-items:baseline;gap:6px;margin:6px 0 12px}.perfTot b{font-size:40px;color:#ff6b1a}.perfTot span{margin-left:8px;color:#4a5a4a;font-size:14px}
.perfRow{display:grid;grid-template-columns:110px 1fr 44px;align-items:center;gap:8px;margin:6px 0;font-size:14px}.perfRow b{text-align:right}
.perfBar{height:12px;border-radius:6px;background:#e8efe6;overflow:hidden}.perfBar i{display:block;height:100%;border-radius:6px}
.perfBtns{display:flex;gap:8px;margin-top:12px}.perfBtns .big{flex:1}
#bPerf{border:0;border-radius:12px;padding:8px 14px;background:#eaf3ff;color:#055cf5;font-weight:700;font-size:14px}
</style>`);
  const fr=$('#tFps')&&$('#tFps').closest('.srow');
  if(fr)fr.insertAdjacentHTML('afterend','<div class="srow"><span>성능 측정 (1분 · 5개 지역을 돌며 FPS 재기)</span><button id="bPerf">📊 측정</button></div>');
  if($('#bPerf'))$('#bPerf').onclick=()=>{sfx&&sfx('tap');perfRun(60);};
  const m=location.search.match(/[?&]perf(?:=(\d+))?/);
  if(m){const sec=+(m[1]||60);const iv=setInterval(()=>{if(!$('#start').classList.contains('on')){clearInterval(iv);setTimeout(()=>perfRun(sec),2500);}},500);}
})();
/* 지역을 오갈수록 느려지던 문제: 떠난 지역의 풍경·친구 그림(텍스처)이 그래픽 메모리에 계속 남아 쌓였어요.
   새 지역을 만든 뒤 다른 본 지역 그림은 그래픽 메모리에서 내려요(다시 가면 자동으로 다시 올라가요). */
const TRIM114={n:0,last:0};
function texTrim(){const cur=REG&&REG.id,MAIN=['korea','jungle','desert','savanna','outback'],other=rg=>MAIN.includes(rg)&&rg!==cur;let n=0;
  const drop=t=>{if(t&&t.dispose){t.dispose();n++;}};
  for(const k in ART)if(other(k.split('/')[0]))drop(ART[k]);
  for(const k in FA_TEX){const sp=SPI[k.replace(/__rare$/,'')];if(sp&&other(sp.reg||'korea'))drop(FA_TEX[k]);}
  TRIM114.n+=n;TRIM114.last=n;return n;}
const _br114=buildRegion;buildRegion=function(id,arrive){_br114(id,arrive);try{texTrim();}catch(e){console.warn('texTrim',e);}};
if(window.__dbg)Object.assign(window.__dbg,{PERF,perfRun,perfStats,perfShow,texTrim,TRIM114});
