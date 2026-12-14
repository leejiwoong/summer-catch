/* ================= v1.57.0 나비 한살이 관찰 상자 =================
   로드맵 C4 '곤충 키우기'. 초등 3학년 과학 '동물의 한살이'처럼 알 → 애벌레 → 번데기 → 나비가 되는 과정을 직접 지켜봐요.
   사육장 위 '나비 한살이 관찰 상자' 버튼으로 열어요. 도감에 있는 나비(배추흰나비·호랑나비)의 알을 골라 넣으면
   1) 알(약 1분 30초) → 2) 애벌레: 잎을 5장 먹으며 커져요(잎 한 장을 먹는 데 약 25초, 다 먹으면 새 잎 주기)
   → 3) 번데기 준비(실을 뽑아 몸을 붙여요, 30초) → 4) 번데기(3분) → 5) 나비. 날려 보내면 코인·별가루, 사육장에 넣어도 돼요.
   시간은 기기 시계로 재서 게임을 꺼도 흘러가요. 단계가 바뀌면 알림과 사육장 버튼 빨간 점. 관찰 일기에 단계마다 시각이 남아요.
   저장: save.lc(지금 관찰 중인 상자, 없으면 null)·save.lcDone(끝까지 관찰한 횟수) 두 칸을 필요할 때만 더해요. 저장 v13 그대로. */
const LC157={err:null,ticks:0,changes:0};
function err157(e){if(!LC157.err){LC157.err=String(e&&e.stack||e).slice(0,1200);console.warn('v157',e);}}
const LC_T={egg:90e3,leaf:25e3,leaves:5,pre:30e3,pupa:180e3};
const LC_SP={
  white:{kind:'bf',leaf:'배추 잎',leafImg:'leaf_white',egg:'egg_white',larva:'larva_white',pupa:'pupa_white',
    f:['배추흰나비는 배추·무 잎 뒤에 옥수수처럼 길쭉한 노란 알을 하나씩 낳아요.','알에서 나온 애벌레는 먼저 알 껍질을 먹고, 배추 잎을 먹으며 허물을 4번 벗고 자라요. 몸이 초록색이라 잎 위에서 잘 안 보여요.','다 자란 애벌레는 먹는 것을 멈추고 실을 뽑아 몸을 줄기에 묶어요. 이제 번데기가 될 준비를 해요.','번데기는 먹지도 움직이지도 않지만, 속에서는 날개와 더듬이가 있는 나비의 몸이 만들어지고 있어요.','번데기에서 나온 나비는 구겨진 날개를 펴서 말린 뒤 날아올라요. 알 → 애벌레 → 번데기 → 어른벌레, 이렇게 번데기를 거치는 한살이를 "완전 탈바꿈"이라고 해요.']},
  swallow:{kind:'bf',leaf:'귤 잎',leafImg:'leaf_swallow',egg:'egg_swallow',larva:'larva_swallow',pupa:'pupa_swallow',
    f:['호랑나비는 귤나무·산초나무의 연한 잎에 동그란 노란 알을 하나씩 낳아요.','어린 애벌레는 새똥처럼 보여서 새를 속여요. 다 자라면 초록색이 되고, 놀라면 뱀 눈처럼 보이는 무늬로 겁을 줘요.','다 자란 애벌레는 실로 몸을 허리띠처럼 묶고 가만히 있어요. 번데기가 될 준비예요.','호랑나비 번데기는 붙어 있는 곳의 색에 맞춰 초록색이나 갈색이 돼요. 숨바꼭질 선수예요.','번데기에서 나온 호랑나비는 날개를 말리고 꽃을 찾아 날아가요. 알 → 애벌레 → 번데기 → 어른벌레로 자라는 "완전 탈바꿈"이에요.']}};
const LC_STAGE=['알','애벌레','번데기 준비','번데기','나비'];
/* v1.58: 한살이 종류. 나비(bf)는 여기, 장수풍뎅이·잠자리는 v1.58 블록이 더해요 */
const LC_KIND={bf:{stage:LC_STAGE,tl:[[0,'🥚','알'],[1,'🐛','애벌레'],[3,'🫘','번데기'],[4,'🦋','나비']],T:{},icon:'🍃',
  wait2:'번데기가 되기까지',wait3:'나비가 나오기까지',real3:'(진짜로는 1~2주 걸려요)',end:'날개를 다 말렸어요! 날려 보낼까요, 사육장에서 키울까요?',
  free:'🦋 날려 보내기',gone:'하늘로 날아갔어요',msg:null}};
const lcK=id=>LC_KIND[(LC_SP[id]&&LC_SP[id].kind)||'bf'];
const lcT=(L,k)=>{const K=lcK(L.sp);return K.T[k]!=null?K.T[k]:LC_T[k];};
document.head.insertAdjacentHTML('beforeend',`<style>
#lcRow{display:flex;gap:8px;margin:2px 0 8px;flex:none}#lcRow>button{flex:1 1 0;min-width:0;margin:0!important;min-height:46px;padding:8px 6px;font-size:17px;line-height:1.2}
#lcO .card{width:min(96vw,640px);max-height:94vh;display:flex;flex-direction:column;padding:14px;text-align:center}
#lcO .dh{flex:none}
#lcCv{width:100%;max-height:42vh;aspect-ratio:16/10;object-fit:contain;border-radius:18px;background:linear-gradient(#eaf6ff,#f4fbe8);box-shadow:inset 0 0 0 3px #cfe6b8;flex:none}
#lcSt{font:20px 'Jua',sans-serif;color:var(--ink);margin:8px 0 2px}
#lcTx{font:15px/1.45 'Jua',sans-serif;color:#56705e;margin:0 0 6px}
#lcTl{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:4px 0 8px}
#lcTl div{background:#fff;border:2px solid #dfe8d4;border-radius:12px;padding:5px 2px;font:13px/1.25 'Jua',sans-serif;color:#9aa89a}
#lcTl div.on{border-color:#7cc36a;color:var(--ink);background:#f1fbe9}
#lcTl div.now{border-color:#ff9f2e;background:#fff4e2;color:var(--ink)}
#lcTl b{display:block;font-size:20px}
#lcAct{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#lcAct button{min-height:48px}
#lcAct button.one{grid-column:1/-1}
#lcPick{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}
#lcPick button{min-height:64px;display:flex;align-items:center;justify-content:center;gap:8px}
#lcPick img{width:46px;height:46px;object-fit:contain}
#lcPick small{display:block;font-size:12px;opacity:.8}
@media (orientation:landscape) and (max-height:560px){#lcO .card{padding:8px 12px}#lcCv{max-height:38vh}#lcSt{margin:4px 0 0;font-size:17px}#lcTx{font-size:13px;margin-bottom:3px}#lcTl{margin:2px 0 4px}#lcTl div{padding:2px}#lcTl b{font-size:16px}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="lcO" role="dialog" aria-label="곤충 한살이 관찰 상자"><div class="card">
<div class="dh"><h2>🐛 곤충 한살이 관찰 상자</h2><button class="x" id="bLcX" aria-label="닫기">✕</button></div>
<canvas id="lcCv" width="640" height="400"></canvas>
<div id="lcSt"></div><p id="lcTx"></p>
<div id="lcTl"></div>
<div id="lcAct"></div>
<div id="lcPick"></div>
</div></div>`);
/* 채집통 꾸미기 버튼 옆에 나란히 둬요. 한 줄을 더 쓰면 폴드 가로 화면에서 놓아주기 버튼이 밀려나요 */
try{const d=$('#bDeco'),row=document.createElement('div');row.id='lcRow';d.parentNode.insertBefore(row,d);row.appendChild(d);
  row.insertAdjacentHTML('beforeend','<button class="big b-or" id="bLc">🐛 곤충 한살이 관찰</button>');}catch(e){err157(e);}
const lcSp=()=>save.lc&&SPI[save.lc.sp];
const lcImg=k=>imgOf('art/lc/'+k+'.webp');
function lcEaten(now){const L=save.lc;if(!L||L.st!==1)return 0;return Math.min(1,(now-L.leafT)/lcT(L,'leaf'));}
function lcSize(now){const L=save.lc;if(!L)return 0;if(L.st!==1)return 1;return 0.42+0.58*Math.min(1,(L.fed-1+lcEaten(now))/LC_T.leaves);}
/* 시간이 흐르면 단계를 넘겨요. 넘긴 단계 수를 돌려줘요 */
function lcAdvance(now){const L=save.lc;if(!L)return 0;let n=0;
  for(let g=0;g<6;g++){
    const E=lcT(L,'egg'),F=lcT(L,'leaf'),P=lcT(L,'pre'),U=lcT(L,'pupa');
    if(L.st===0&&now-L.t>=E){L.st=1;L.t=L.t+E;L.fed=1;L.leafT=L.t;L.log[1]=L.t;n++;continue;}
    if(L.st===1&&L.fed>=LC_T.leaves&&now-L.leafT>=F){L.st=2;L.t=L.leafT+F;L.log[2]=L.t;n++;continue;}
    if(L.st===2&&now-L.t>=P){L.st=3;L.t=L.t+P;L.log[3]=L.t;n++;continue;}
    if(L.st===3&&now-L.t>=U){L.st=4;L.t=L.t+U;L.log[4]=L.t;n++;continue;}
    break;}
  return n;}
function lcStart(id){if(save.lc||!LC_SP[id]||!save.dex[id])return false;const t=Date.now();save.lc={sp:id,st:0,t,fed:0,leafT:0,log:[t]};persist();sfx('tap');
  toast(`${SPI[id].name} 알을 관찰 상자에 넣었어요! 1분 30초쯤 뒤에 애벌레가 나와요`,3.2);lcRender();return true;}
function lcFeed(){const L=save.lc,now=Date.now();if(!L||L.st!==1||L.fed>=LC_T.leaves||lcEaten(now)<0.8)return false;L.fed++;L.leafT=now;persist();sfx('eat');
  toast(`${lcK(L.sp).icon} ${LC_SP[L.sp].leaf}${josa(LC_SP[L.sp].leaf,'을','를')} 넣어 줬어요. 냠냠! (${L.fed}/${LC_T.leaves})`);lcRender();return true;}
function lcFinish(keep){const L=save.lc;if(!L||L.st!==4)return false;const sp=SPI[L.sp],K=lcK(L.sp),kd=LC_SP[L.sp].kind||'bf';
  if(keep){if(save.pets.length>=petCap()||save.pets.filter(p=>p.id===sp.id).length>=petSpCap()){toast('사육장이 꽉 찼어요. 날려 보내 줄까요?');return false;}
    save.lcDone=(save.lcDone||0)+1;save.lcKinds=Object.assign({},save.lcKinds,{[kd]:((save.lcKinds||{})[kd]||0)+1});
    const t=Date.now();save.pets.push({uid:save.uid++,id:sp.id,size:+((sp.min+sp.max)/2).toFixed(1),rare:false,fed:t,born:t,gen:2});save.lc=null;persist();sfx('rare');
    toast(`관찰 상자에서 자란 ${sp.name}${josa(sp.name,'을','를')} 사육장에 넣었어요!`,3);}
  else{save.lcDone=(save.lcDone||0)+1;save.lcKinds=Object.assign({},save.lcKinds,{[kd]:((save.lcKinds||{})[kd]||0)+1});
    save.lc=null;save.nature++;addCur(300,6);sfx('free');vib([20,40,20]);toast(`${kd==='beetle'?'영차~':'훨훨~'} ${sp.name}${josa(sp.name,'이','가')} ${K.gone}! 🪙300 ✨6 · 한살이 관찰 ${save.lcDone}번째`,3.6);}
  try{achSoon();}catch(e){}persist();lcRender();if($('#pets').classList.contains('on'))renderPets();return true;}
const lcClock=t=>{const d=new Date(t),h=d.getHours(),m=d.getMinutes();return `${d.getMonth()+1}/${d.getDate()} ${h<12?'오전':'오후'} ${(h%12)||12}:${String(m).padStart(2,'0')}`;};
const lcLeft=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000);return s>=60?`${Math.floor(s/60)}분 ${s%60}초`:`${s}초`;};
function lcRender(){
  try{const L=save.lc,now=Date.now();lcAdvance(now);
    const pick=$('#lcPick'),act=$('#lcAct'),tl=$('#lcTl');
    if(!L){$('#lcSt').textContent=Object.keys(LC_SP).length>2?'어떤 곤충의 알을 키워 볼까요?':'어떤 나비의 알을 키워 볼까요?';
      $('#lcTx').textContent=(Object.keys(LC_SP).length>2?'알 → 애벌레 → (번데기) → 어른벌레. 한살이를 처음부터 끝까지 지켜봐요. 도감에 있는 곤충의 알만 고를 수 있어요.':'알 → 애벌레 → 번데기 → 나비. 한살이를 처음부터 끝까지 지켜봐요. 도감에 있는 나비의 알만 고를 수 있어요.')+(save.lcDone?` (지금까지 ${save.lcDone}번 관찰)`:'');
      tl.innerHTML=['알','애벌레','번데기','어른벌레'].map(s=>`<div><b>·</b>${s}</div>`).join('');act.innerHTML='';
      pick.innerHTML=Object.keys(LC_SP).map(id=>{const sp=SPI[id],ok=!!save.dex[id];return `<button class="big ${ok?'b-gr':''}" data-lc="${id}" ${ok?'':'disabled'}><img src="art/lc/${LC_SP[id].egg}.webp" alt=""><span>${sp.name} 알<small>${ok?LC_SP[id].leaf+josa(LC_SP[id].leaf,'을','를')+' 먹고 자라요':'먼저 잡아서 도감에 올려요'}</small></span></button>`;}).join('');
      return;}
    pick.innerHTML='';const sp=SPI[L.sp],C=LC_SP[L.sp],K=lcK(L.sp);
    $('#lcSt').textContent=`${sp.name} · ${K.stage[L.st]}`;
    let info='';
    if(L.st===0)info=`애벌레가 나오기까지 ${lcLeft(L.t+lcT(L,'egg')-now)}`;
    else if(L.st===1){const e=lcEaten(now);info=L.fed>=LC_T.leaves?(e<1?`마지막 ${C.leaf}${josa(C.leaf,'을','를')} 먹는 중… ${lcLeft(L.leafT+lcT(L,'leaf')-now)}`:'다 먹었어요!'):e>=0.8?`${C.leaf}${josa(C.leaf,'을','를')} 다 먹었어요. 더 넣어 주세요!`:`${C.leaf}${josa(C.leaf,'을','를')} 먹는 중… (${L.fed}/${LC_T.leaves}번째)`;}
    else if(L.st===2)info=`${K.wait2} ${lcLeft(L.t+lcT(L,'pre')-now)}`;
    else if(L.st===3)info=`${K.wait3} ${lcLeft(L.t+lcT(L,'pupa')-now)} ${K.real3}`;
    else info=K.end;
    $('#lcTx').textContent=info+' · '+C.f[L.st];
    const steps=K.tl;
    tl.innerHTML=steps.map(([i,ic,n])=>{const on=L.log[i]!=null,cur=L.st===i||(i===3&&L.st===2);return `<div class="${cur?'now':on?'on':''}"><b>${ic==='art'?`<img src="${artURL(sp,false)}" alt="">`:ic}</b>${n}<br>${on?lcClock(L.log[i]):'·'}</div>`;}).join('');
    if(L.st===1){const can=L.fed<LC_T.leaves&&lcEaten(now)>=0.8;act.innerHTML=`<button class="big b-or one" id="bLcFeed" ${can?'':'disabled'}>${K.icon} ${C.leaf} 주기 (${L.fed}/${LC_T.leaves})</button>`;}
    else if(L.st===4)act.innerHTML=`<button class="big b-gr" id="bLcFree">${K.free}</button><button class="big b-pk" id="bLcKeep">사육장에 넣기</button>`;
    else act.innerHTML='';
  }catch(e){err157(e);}
}
let lcRaf=0,lcLast=0;
function lcDraw(){
  try{const cv=$('#lcCv'),g=cv.getContext('2d'),W=cv.width,H=cv.height,now=Date.now(),time=now/1000,L=save.lc;
    g.clearRect(0,0,W,H);
    const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#eef8ff');bg.addColorStop(0.72,'#f5fbe9');bg.addColorStop(1,'#dcecc4');g.fillStyle=bg;g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(120,150,110,.18)';g.lineWidth=1;for(let x=20;x<W;x+=22){g.beginPath();g.moveTo(x,0);g.lineTo(x,26);g.stroke();}/* 숨구멍 뚜껑 */
    g.fillStyle='rgba(120,150,110,.25)';g.fillRect(0,26,W,4);
    if(!L){const e=lcImg('egg_white');g.globalAlpha=0.35;if(imgOk(e))g.drawImage(e,W/2-100,H/2-70,200,140);g.globalAlpha=1;
      g.font="22px 'Jua',sans-serif";g.fillStyle='#7a9a72';g.textAlign='center';g.fillText('아직 비어 있어요',W/2,H-40);return;}
    const C=LC_SP[L.sp],sp=SPI[L.sp],K=lcK(L.sp);
    if(K.draw){K.draw(g,W,H,L,now,time,C,sp);return;}
    /* 잎 (애벌레가 먹은 만큼 가장자리를 베어 먹어요) */
    const lf=lcImg(C.leafImg),lw=W*0.78,lh=lw*420/640,lx=W/2-lw/2,ly=H-lh-6;
    if(imgOk(lf)){const eat=L.st===1?lcEaten(now):L.st>=2?1:0;
      if(L.st<=1){if(!lcDraw.oc){lcDraw.oc=document.createElement('canvas');lcDraw.oc.width=640;lcDraw.oc.height=420;}const oc=lcDraw.oc,o=oc.getContext('2d');
        o.globalCompositeOperation='source-over';o.clearRect(0,0,640,420);o.drawImage(lf,0,0,640,420);o.globalCompositeOperation='destination-out';
        const nb=Math.floor(eat*16);for(let k=0;k<nb;k++){const t=0.9-0.8*k/16,x=40+560*t,s=Math.sin(Math.PI*t),y=230-(L.sp==='white'?150:120)*s+((k*37)%11)-4;o.beginPath();o.arc(x,y,26+((k*53)%9),0,6.283);o.fill();}
        o.globalCompositeOperation='source-over';g.drawImage(oc,lx,ly,lw,lh);}
      else{g.globalAlpha=0.55;g.drawImage(lf,lx,ly+lh*0.25,lw,lh*0.75);g.globalAlpha=1;}}
    if(L.st===0){const e=lcImg(C.egg),k=L.sp==='white'?1:0.6,ew=200*k*1.1,eh=(L.sp==='white'?140:140)*k*1.1,left=L.t+lcT(L,'egg')-now,wob=left<12e3?Math.sin(time*18)*0.06:0;
      if(imgOk(e)){g.save();g.translate(W/2+30,ly+lh*0.5);g.rotate(wob);g.drawImage(e,-ew/2,-eh/2,ew,eh);g.restore();}}
    else if(L.st===1||L.st===2){const lv=lcImg(C.larva),s=lcSize(now)*(L.st===2?0.86:1),w=W*0.42*s,h=w*200/520;
      const crawl=L.st===1?Math.sin(time*0.7)*W*0.06:0,x=W/2-w/2+crawl,y=ly+lh*0.46-h/2;
      if(imgOk(lv)){g.save();g.translate(x+w/2,y+h);const wig=L.st===1?1+0.05*Math.sin(time*5):1,chew=L.st===1&&lcEaten(now)<1?Math.sin(time*14)*0.015:0;g.scale(wig,1/wig);g.rotate(chew);g.drawImage(lv,-w/2,-h,w,h);g.restore();}
      if(L.st===2){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.5;for(let k=0;k<5;k++){g.beginPath();g.moveTo(x+w*0.3+k*w*0.08,y+h*0.2);g.lineTo(x+w*0.35+k*w*0.07,30);g.stroke();}}}
    else if(L.st===3){const pp=lcImg(C.pupa),h=H*0.62,w=h*220/420,sw=Math.sin(time*0.9)*0.03;
      g.strokeStyle='#8a6a48';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(W*0.18,40);g.quadraticCurveTo(W/2,58,W*0.82,44);g.stroke();
      if(imgOk(pp)){g.save();g.translate(W/2,48);g.rotate(sw);g.drawImage(pp,-w/2,0,w,h);g.restore();}}
    else if(L.st===4){const im=imgOf(artURL(sp,false));g.strokeStyle='#8a6a48';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(W*0.18,40);g.quadraticCurveTo(W/2,58,W*0.82,44);g.stroke();
      const pp=lcImg(C.pupa);if(imgOk(pp)){g.globalAlpha=0.45;g.drawImage(pp,W/2-60,48,64,122);g.globalAlpha=1;}/* 빈 번데기 껍질 */
      if(imgOk(im)){const bw=W*0.42,bh=bw*im.naturalHeight/im.naturalWidth,fl=0.35+0.65*Math.abs(Math.cos(time*(4+2*Math.sin(time*0.5)))),by=H*0.56+Math.sin(time*1.3)*10;
        g.save();g.translate(W/2+40,by);g.scale(fl,1);g.drawImage(im,-bw/2,-bh/2,bw,bh);g.restore();}}
  }catch(e){err157(e);}
}
function lcLoop(){if(!$('#lcO').classList.contains('on')){lcRaf=0;return;}const t=performance.now();if(t-lcLast>33){lcLast=t;lcDraw();}
  if(t-(lcLoop.r||0)>500){lcLoop.r=t;lcRender();}lcRaf=requestAnimationFrame(lcLoop);}
function openLc(){if(!$('#pets').classList.contains('on')&&paused())return;lcRender();$('#lcO').classList.add('on');$('#bPet').classList.remove('dot');resetInput();if(!lcRaf)lcRaf=requestAnimationFrame(lcLoop);}
function closeLc(){$('#lcO').classList.remove('on');}
$('#bLc').addEventListener('click',()=>{sfx('tap');openLc();});
$('#bLcX').addEventListener('click',closeLc);
$('#lcPick').addEventListener('click',e=>{const b=e.target.closest('button[data-lc]');if(b&&!b.disabled)lcStart(b.dataset.lc);});
$('#lcAct').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.id==='bLcFeed')lcFeed();else if(b.id==='bLcFree')lcFinish(false);else if(b.id==='bLcKeep')lcFinish(true);});
/* 게임 중에도 2초마다 살펴서, 단계가 바뀌면 알려 줘요 */
const LC_MSG=LC_KIND.bf.msg=['','🐛 관찰 상자의 알에서 애벌레가 나왔어요! 잎을 주러 가 볼까요?','🐛 애벌레가 잎을 다 먹고 실을 뽑기 시작했어요','🫘 애벌레가 번데기가 됐어요! 조용히 기다려요','🦋 관찰 상자에서 나비가 나왔어요! 사육장 버튼을 눌러 보세요'];
setInterval(()=>{try{LC157.ticks++;const L=save.lc;if(!L)return;const st0=L.st,need=L.st===1&&L.fed<LC_T.leaves&&lcEaten(Date.now())>=1;const n=lcAdvance(Date.now());
  if(n){LC157.changes+=n;persist();if(!$('#lcO').classList.contains('on')){$('#bPet').classList.add('dot');if(started&&!paused())toast((lcK(L.sp).msg||LC_MSG)[L.st],3.4);}}
  else if(need&&!L.ask&&!$('#lcO').classList.contains('on')){L.ask=L.leafT;$('#bPet').classList.add('dot');if(started&&!paused())toast(`${lcK(L.sp).icon} 애벌레가 ${LC_SP[L.sp].leaf}${josa(LC_SP[L.sp].leaf,'을','를')} 다 먹었어요. 더 주러 가 볼까요?`,3.2);}
  if(L.ask&&L.ask!==L.leafT)delete L.ask;}catch(e){err157(e);}},2000);
/* 업적 */
A13('lc1',2,'꼬마 관찰왕','곤충 한살이를 알부터 어른벌레까지 1번 관찰하기',()=>save.lcDone||0,1,{c:200,s:5});
A13('lc3',2,'한살이 박사','곤충 한살이를 3번 관찰하기',()=>save.lcDone||0,3,{c:500,s:10},'나비 박사');
if(window.__dbg)Object.assign(window.__dbg,{LC157,LC_T,LC_SP,LC_KIND,lcImg,lcEaten,lcSize,lcT,lcStart,lcFeed,lcFinish,lcAdvance,openLc,closeLc,lcRender});
