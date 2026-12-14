/* ================= v1.58.0 장수풍뎅이·잠자리 한살이 =================
   v1.57 관찰 상자가 '곤충 한살이 관찰 상자'가 돼요. 나비 2종에 두 가지 한살이를 더해요.
   - 장수풍뎅이(rhino): 알 → 애벌레(굼벵이, 참나무 톱밥 5번) → 번데기방 만들기 → 번데기 → 어른벌레. 나비처럼 '완전 탈바꿈'.
   - 고추잠자리(redfly): 물속 알 → 애벌레(수채, 장구벌레 5번) → 풀줄기 타고 물 밖으로 → 날개돋이 → 잠자리. 번데기가 없는 '불완전 탈바꿈'.
   상자 바닥이 종류마다 달라요(나비는 잎, 장수풍뎅이는 흙, 잠자리는 물). 도감에 있는 곤충만 고를 수 있어요.
   저장: save.lcKinds(종류별 관찰 횟수)를 쓸 때만 더해요. 저장 v13 그대로. 업적 '탈바꿈 박사'(세 종류 모두 관찰). */
const LC158={err:null,draws:0};
function err158(e){if(!LC158.err){LC158.err=String(e&&e.stack||e).slice(0,1200);console.warn('v158',e);}}
try{
Object.assign(LC_SP,{
  rhino:{kind:'beetle',leaf:'참나무 톱밥',leafImg:'soil',egg:'egg_rhino',larva:'larva_rhino',pupa:'pupa_rhino',
    f:['장수풍뎅이 암컷은 썩은 나뭇잎과 톱밥이 쌓인 부엽토 속에 동그란 알을 낳아요. 알은 처음엔 작다가 물을 머금고 점점 커져요.',
       '애벌레(굼벵이)는 몸을 C자로 구부리고 썩은 참나무 톱밥과 부엽토를 먹어요. 허물을 2번 벗으며 어른 손가락보다 굵게 자라요.',
       '다 자란 애벌레는 흙 속에서 흙과 자기 똥을 다져 달걀 모양의 번데기방을 만들어요. 이때는 흙을 파헤치면 안 돼요.',
       '번데기방 안의 번데기에는 벌써 긴 뿔 모양이 보여요. 속에서 단단한 어른벌레의 몸이 만들어지고 있어요.',
       '번데기에서 나온 장수풍뎅이는 몸이 단단해질 때까지 흙 속에서 쉬었다가 밖으로 나와요. 나비처럼 번데기를 거치니까 "완전 탈바꿈"이에요.']},
  redfly:{kind:'fly',leaf:'장구벌레',leafImg:'water',egg:'egg_redfly',larva:'larva_redfly',pupa:'pupa_redfly',
    f:['고추잠자리는 날면서 꼬리 끝으로 물을 톡톡 쳐서 물속에 알을 떨어뜨려요.',
       '잠자리 애벌레는 "수채"라고 불러요. 물속에서 아래턱을 쭉 뻗어 장구벌레나 올챙이를 잡아먹고, 엉덩이로 물을 뿜어 쏜살같이 헤엄쳐요.',
       '다 자란 수채는 새벽에 풀줄기를 타고 물 밖으로 올라와요. 이제부터는 공기로 숨을 쉬어요.',
       '수채의 등이 갈라지면서 잠자리가 빠져나와요. 이것을 "날개돋이"라고 해요. 벗은 허물은 줄기에 그대로 매달려 있어요.',
       '잠자리는 번데기 없이 알 → 애벌레 → 어른벌레로 자라요. 번데기를 거치지 않는 한살이를 "불완전 탈바꿈"이라고 해요.']}});
}catch(e){err158(e);}
/* 장수풍뎅이: 흙 속 단면 */
function lcDrawBeetle(g,W,H,L,now,time,C,sp){
  const soil=lcImg('soil'),sy=H*0.2,sh=H-sy,cx=W/2,cy=sy+sh*0.56;
  if(imgOk(soil))g.drawImage(soil,0,sy-sh*0.14,W,sh*1.14);else{g.fillStyle='#5c4028';g.fillRect(0,sy,W,sh);}
  const chamber=(a,full)=>{g.save();g.globalAlpha=a;g.fillStyle='#6b4a2e';g.strokeStyle='#3d2918';g.lineWidth=10;g.beginPath();g.ellipse(cx,cy,W*0.2,sh*0.25,0,0,Math.PI*2*full);if(full>=1)g.fill();g.stroke();g.restore();};
  if(L.st===0){const e=lcImg(C.egg),left=L.t+lcT(L,'egg')-now,wob=left<12e3?Math.sin(time*18)*0.06:0,k=1+0.25*Math.min(1,(now-L.t)/lcT(L,'egg'));
    if(imgOk(e)){g.save();g.translate(cx,cy);g.rotate(wob);g.scale(k,k);g.drawImage(e,-90,-55,180,110);g.restore();}}
  else if(L.st===1){const eat=lcEaten(now),n=Math.round((1-eat)*26);
    g.fillStyle='#d9b77e';for(let k=0;k<n;k++){const x=W*0.62+((k*47)%150),y=sy+6+((k*29)%34);g.beginPath();g.ellipse(x,y,7,4,(k%5)*0.6,0,6.283);g.fill();}/* 새 톱밥 */
    g.fillStyle='#2e1e12';for(let k=0;k<L.fed*4;k++){const x=W*0.12+((k*83)%(W*0.76)),y=sy+40+((k*61)%(sh-70));g.beginPath();g.ellipse(x,y,5,3,0.4,0,6.283);g.fill();}/* 똥 */
    const lv=lcImg(C.larva),s=lcSize(now),w=W*0.34*s,h=w*300/360,x=cx+Math.sin(time*0.25)*W*0.14,y=cy;
    g.fillStyle='rgba(40,26,14,.45)';g.beginPath();g.ellipse(x,y,w*0.62,h*0.6,0,0,6.283);g.fill();/* 굴 */
    if(imgOk(lv)){g.save();g.translate(x,y);g.rotate(Math.sin(time*0.4)*0.18+(eat<1?Math.sin(time*12)*0.02:0));const b=1+0.04*Math.sin(time*3);g.scale(b,1/b);g.drawImage(lv,-w/2,-h/2,w,h);g.restore();}}
  else if(L.st===2){const p=Math.min(1,(now-L.t)/lcT(L,'pre'));chamber(0.35+0.65*p,Math.max(0.15,p));
    const lv=lcImg(C.larva),w=W*0.3*(1-0.12*p),h=w*300/360;if(imgOk(lv)){g.save();g.translate(cx,cy);g.rotate(Math.sin(time*1.2)*0.1*(1-p));g.drawImage(lv,-w/2,-h/2,w,h);g.restore();}}
  else if(L.st===3){const pp=lcImg(C.pupa),w=W*0.5,h=w*240/360;if(imgOk(pp)){g.save();g.translate(cx,cy);g.rotate(Math.sin(time*0.6)*0.015);g.drawImage(pp,-w/2,-h/2,w,h);g.restore();}}
  else if(L.st===4){chamber(0.4,1);const im=imgOf(artURL(sp,false));
    if(imgOk(im)){const bw=W*0.38,bh=bw*im.naturalHeight/im.naturalWidth,wk=Math.sin(time*1.1)*W*0.16;g.save();g.translate(cx+wk,sy+8-bh/2+Math.abs(Math.sin(time*5))*-3);if(Math.cos(time*1.1)<0)g.scale(-1,1);g.drawImage(im,-bw/2,-bh/2,bw,bh);g.restore();}}
  LC158.draws++;
}
/* 고추잠자리: 물속과 풀줄기 */
function lcDrawFly(g,W,H,L,now,time,C,sp){
  const wa=lcImg('water'),wy=H*0.16,wl=wy+(H-wy)*0.04,sx=W*0.74;
  if(imgOk(wa))g.drawImage(wa,0,wy,W,H-wy);else{g.fillStyle='#8cc3cf';g.fillRect(0,wy,W,H-wy);}
  const stem=()=>{g.strokeStyle='#4f9a3e';g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(sx+10,H-14);g.quadraticCurveTo(sx-16,H*0.5,sx+4,34);g.stroke();
    g.fillStyle='#62b04c';g.beginPath();g.ellipse(sx+22,H*0.38,22,7,-0.6,0,6.283);g.fill();};
  const nymph=(x,y,w,rot,flip,img)=>{const im=lcImg(img||C.larva),h=w*220/420;if(!imgOk(im))return;g.save();g.translate(x,y);g.rotate(rot);if(flip)g.scale(-1,1);g.drawImage(im,-w/2,-h/2,w,h);g.restore();};
  if(L.st===0){const e=lcImg(C.egg),left=L.t+lcT(L,'egg')-now,wob=left<10e3?Math.sin(time*16)*0.08:0;
    if(imgOk(e)){g.save();g.translate(W*0.42,H-34);g.rotate(wob);g.drawImage(e,-72,-50,144,100);g.restore();}}
  else if(L.st===1){const eat=lcEaten(now),n=Math.ceil((1-eat)*6);
    g.strokeStyle='#3b3a2c';g.fillStyle='#3b3a2c';g.lineWidth=2.5;
    for(let k=0;k<n;k++){const ph=((k*0.37+time*0.025*(k%2?1:-1))%1+1)%1,x=W*(0.08+0.6*ph),y=wl+24+((k*53)%(H*0.55))+Math.sin(time*3+k)*6,s=Math.sin(time*9+k*2);
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+6,y+8+s*4,x,y+16);g.quadraticCurveTo(x-6,y+22-s*4,x+1,y+28);g.stroke();g.beginPath();g.arc(x,y-1,3.2,0,6.283);g.fill();}/* 장구벌레 */
    const s=lcSize(now),w=W*0.34*s,c=Math.cos(time*0.5),x=W*0.42+Math.sin(time*0.5)*W*0.22,y=H*0.7+Math.sin(time*0.9)*8;
    nymph(x,y,w,0,c<0);}
  else if(L.st===2){stem();const p=Math.min(1,(now-L.t)/lcT(L,'pre')),y=H*0.72+(wl-50-H*0.72)*p;nymph(sx-4,y,W*0.3,-Math.PI/2,false);}
  else if(L.st===3){stem();const p=Math.min(1,(now-L.t)/lcT(L,'pupa'));nymph(sx-4,wl-50,W*0.3,-Math.PI/2,false,C.pupa);
    const im=imgOf(artURL(sp,false));if(imgOk(im)){const bw=W*0.3*(0.65+0.35*p),bh=bw*im.naturalHeight/im.naturalWidth;g.save();g.globalAlpha=0.3+0.7*p;g.translate(sx-bw*0.55,wl-60-bh*0.3*p);g.drawImage(im,-bw/2,-bh/2,bw,bh);g.restore();}}
  else if(L.st===4){stem();nymph(sx-4,wl-50,W*0.3,-Math.PI/2,false,C.pupa);const im=imgOf(artURL(sp,false));
    if(imgOk(im)){const bw=W*0.34,bh=bw*im.naturalHeight/im.naturalWidth,x=W*0.38+Math.sin(time*0.8)*W*0.16,y=H*0.32+Math.sin(time*1.7)*16,fl=1+0.06*Math.sin(time*40);
      g.save();g.translate(x,y);if(Math.cos(time*0.8)<0)g.scale(-1,1);g.scale(1,fl);g.drawImage(im,-bw/2,-bh/2,bw,bh);g.restore();}}
  LC158.draws++;
}
try{
Object.assign(LC_KIND,{
  beetle:{stage:['알','애벌레(굼벵이)','번데기방 만들기','번데기','어른벌레'],tl:[[0,'🥚','알'],[1,'🐛','애벌레'],[3,'🫘','번데기'],[4,'art','어른벌레']],T:{},icon:'🪵',
    wait2:'번데기가 되기까지',wait3:'어른벌레가 나오기까지',real3:'(진짜로는 3주쯤 걸려요)',end:'몸이 단단해졌어요! 숲에 놓아줄까요, 사육장에서 키울까요?',
    free:'🌳 숲에 놓아주기',gone:'숲으로 돌아갔어요',draw:lcDrawBeetle,
    msg:['','🐛 관찰 상자의 알에서 장수풍뎅이 애벌레가 나왔어요! 톱밥을 주러 가 볼까요?','🐛 애벌레가 다 자라서 흙 속에 번데기방을 만들기 시작했어요','🫘 애벌레가 번데기가 됐어요! 흙을 건드리지 말고 기다려요','🪲 관찰 상자에서 장수풍뎅이가 나왔어요! 사육장 버튼을 눌러 보세요']},
  fly:{stage:['알','애벌레(수채)','물 밖으로','날개돋이','어른 잠자리'],tl:[[0,'🥚','알'],[1,'💧','수채'],[3,'✨','날개돋이'],[4,'art','잠자리']],T:{egg:60e3,leaf:20e3,pupa:60e3},icon:'🦟',
    wait2:'물 밖으로 올라가는 중…',wait3:'날개가 마르기까지',real3:'(진짜로는 2~3시간 걸려요)',end:'날개가 다 말랐어요! 날려 보낼까요, 사육장에서 키울까요?',
    free:'🌤 날려 보내기',gone:'하늘로 날아갔어요',draw:lcDrawFly,
    msg:['','💧 관찰 상자의 알에서 잠자리 애벌레(수채)가 나왔어요! 장구벌레를 주러 가 볼까요?','🌿 수채가 다 자라서 풀줄기를 타고 물 밖으로 올라가요','✨ 수채의 등이 갈라지며 잠자리가 나오고 있어요! 날개돋이예요','🌤 관찰 상자의 잠자리가 날개를 다 말렸어요! 사육장 버튼을 눌러 보세요']}});
}catch(e){err158(e);}
document.head.insertAdjacentHTML('beforeend',`<style>
#lcTl b img{height:24px;max-width:100%;object-fit:contain;vertical-align:middle}
@media (orientation:landscape) and (max-height:560px){#lcPick button{min-height:50px}#lcPick img{width:36px;height:36px}}
</style>`);
/* 예전에 나비만 관찰했던 기록도 '나비 1종'으로 쳐요 */
function lcKindsN(){const k=save.lcKinds||{},sum=Object.values(k).reduce((a,b)=>a+b,0);return Object.keys(k).length+((save.lcDone||0)>sum&&!k.bf?1:0);}
A13('lc_kinds',2,'탈바꿈 박사','나비·장수풍뎅이·잠자리 한살이를 모두 관찰하기',lcKindsN,3,{c:800,s:15},'탈바꿈 박사');
if(window.__dbg)Object.assign(window.__dbg,{LC158,lcKindsN});
