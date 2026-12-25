/* ================= v1.3 사육장 육성 · 방치 보상 · 연구소 · 가구 · 업적·칭호 · 도감 카드 · 친구 사육장 · 전체 랭킹 ================= */
/* ---- 저장 마이그레이션 v4: 예전 기록은 그대로, 새 칸만 채워요 ---- */
(function v13Mig(){const now=Date.now(),obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  if(!obj(save.st))save.st={};if(!obj(save.ach))save.ach={};if(!obj(save.achSeen))save.achSeen={};
  if(typeof save.title!=='string')save.title='';if(typeof save.rp!=='number')save.rp=0;if(!obj(save.res))save.res={};
  if(!obj(save.farm)||typeof save.farm.t!=='number')save.farm={t:now};if(!obj(save.furn))save.furn={};
  if(!obj(save.lb))save.lb={on:false,name:''};if(!obj(save.soc))save.soc={d:'',h:{},g:{}};
  for(const p of save.pets){if(typeof p.aff!=='number')p.aff=(p.gen||1)>1?15:5;if(!p.at)p.at=now;}
  if(!save.v||save.v<4){const st=save.st;
    if(st.catch===undefined)st.catch=save.total||0;if(st.new===undefined)st.new=dexCount();
    if(st.free===undefined)st.free=save.nature||0;if(st.hatch===undefined)st.hatch=save.pets.filter(p=>(p.gen||1)>1).length;
    save.v=4;save.mig13=1;}
  persist();})();
const S13=k=>save.st[k]||0;

/* ---- 호감도(단짝 레벨) ---- */
const AFF_LV=[0,15,35,60,90];
function petLv(p){const a=p.aff||0;let l=1;for(let i=1;i<5;i++)if(a>=AFF_LV[i])l=i+1;return l;}
function affAdd(p,v){if(!p)return;const l0=petLv(p);p.aff=Math.min(100,(p.aff||0)+v*(1+0.25*(save.res.love||0)));const l1=petLv(p);
  if(l1>l0){toast(`${petName(p)}의 호감도가 Lv.${l1}이 됐어요! 사육장 수확이 늘어요`,3);sfx('rare');if(l1>=5)qev('lv5',1);}}
const heartsTxt=l=>'♥'.repeat(l)+'♡'.repeat(5-l);

/* ---- 희귀 변이 ---- */
const MUT={gold:{n:'황금빛',f:'sepia(.9) saturate(2.6) hue-rotate(-8deg) brightness(1.12)',c:'#c98a00'},
  snow:{n:'눈꽃',f:'grayscale(.85) brightness(1.3) contrast(.95)',c:'#3a86c8'},
  night:{n:'밤하늘',f:'hue-rotate(205deg) saturate(1.5) brightness(.9)',c:'#5a4ad0'},
  rainbow:{n:'무지개',f:'hue-rotate(120deg) saturate(1.7)',c:'#e0457a'}};
function mutCSS(p){const m=p&&p.mut&&MUT[p.mut];return m?'filter:'+m.f:'';}
function mutChance(a,b){let c=0.03+0.03*(save.res.mut||0);if(petLv(a)>=4&&petLv(b)>=4)c+=0.07;if(a.mut||b.mut)c+=0.1;return Math.min(0.5,c);}
function mutPick(a,b){const par=[a.mut,b.mut].filter(k=>k&&MUT[k]);if(par.length&&Math.random()<0.6)return par[Math.floor(Math.random()*par.length)];const ks=['gold','snow','night','gold','snow','night','rainbow'];return ks[Math.floor(Math.random()*ks.length)];}

/* 수조 그림: 변이 친구는 색이 바뀌고 반짝여요 */
const _tvDrawActor13=tvDrawActor;
tvDrawActor=function(g,a,W,H,time){const m=a.p&&a.p.mut&&MUT[a.p.mut];if(!m)return _tvDrawActor13(g,a,W,H,time);
  g.save();g.filter=a.p.mut==='rainbow'?`hue-rotate(${Math.round(time*80)%360}deg) saturate(1.7)`:m.f;_tvDrawActor13(g,a,W,H,time);g.restore();
  const s=W*0.006,x=a.x/100*W,y=a.y/100*H-a.w/100*W*0.5;g.save();g.fillStyle='#fff7c0';
  for(let i=0;i<3;i++){const ph=time*2.2+a.ph+i*2.1,al=Math.max(0,Math.sin(ph));if(al<0.05)continue;g.globalAlpha=al;const px=x+Math.cos(i*2.4+a.ph)*a.w/100*W*0.45,py=y+Math.sin(i*1.7+a.ph)*a.w/100*W*0.3;
    g.beginPath();g.moveTo(px,py-s*2);g.lineTo(px+s*0.5,py-s*0.5);g.lineTo(px+s*2,py);g.lineTo(px+s*0.5,py+s*0.5);g.lineTo(px,py+s*2);g.lineTo(px-s*0.5,py+s*0.5);g.lineTo(px-s*2,py);g.lineTo(px-s*0.5,py-s*0.5);g.fill();}
  g.restore();};

/* 쓰다듬기: 수조 속 친구를 누르면 호감도 +1 (한 마리에 1분마다, 하루 10번) */
const _popHeart13=popHeart;
popHeart=function(a){_popHeart13(a);if(!a||!a.p||!save.pets.includes(a.p))return;const p=a.p,t=Date.now(),d=dstr();
  if(p.tdd!==d){p.tdd=d;p.tdn=0;}if(p.tdn>=10||t-(p.tt||0)<60000)return;p.tt=t;p.tdn++;affAdd(p,1);qev('pet',1);if($('#pets').classList.contains('on'))renderPetsListOnly();};
/* 먹이: 배고픈 친구에게 주면 호감도 +4 */
let feedPre13=null;
$('#bFeed').addEventListener('click',()=>{feedPre13=vvSp?save.pets.filter(p=>p.id===vvSp.id).map(p=>[p,hunger(p)]):null;},true);
$('#bFeed').addEventListener('click',()=>{const L=feedPre13;feedPre13=null;if(!L)return;for(const [p,h] of L)if(h<0.75)affAdd(p,4);persist();renderPetsListOnly();});
/* 짝짓기: 연구 보너스 + 희귀 변이 */
const _breedInfo13=breedInfo;
breedInfo=function(sp){const b=_breedInfo13(sp),l=save.res.breed||0;if(l){b.t=Object.assign({},b.t,{br:Math.min(0.95,b.t.br+0.05*l)});}return b;};
const _setBreedUI13=setBreedUI;
setBreedUI=function(){_setBreedUI13();if(!vvSp)return;const ad=breedInfo(vvSp).adults;
  $('#pInfo').insertAdjacentHTML('beforeend',`<span class="pmh">💞 수조 속 친구를 톡 누르면 쓰다듬기(호감도 +1, 하루 10번) · 배고플 때 먹이를 주면 +4 · 호감도 Lv.4 이상 둘이 짝짓기하면 희귀 변이 확률 UP${ad.length>=2?` (지금 ${Math.round(mutChance(ad[0],ad[1])*100)}%)`:''}</span>`);};
let brPre13=null;
$('#bBreed').addEventListener('click',()=>{brPre13=null;if(!vvSp)return;const bi=breedInfo(vvSp);if(!bi.ok)return;brPre13={n:save.eggs.length,a:bi.adults[0],b:bi.adults[1],sp:vvSp};},true);
$('#bBreed').addEventListener('click',()=>{const P=brPre13;brPre13=null;if(!P)return;const add=save.eggs.slice(P.n);if(!add.length)return;
  qev('breed',1);affAdd(P.a,3);affAdd(P.b,3);const both=petLv(P.a)>=4&&petLv(P.b)>=4;let mut=0;
  for(const e of add){if(both&&P.sp.rare&&!e.rare&&Math.random()<0.15)e.rare=true;if(Math.random()<mutChance(P.a,P.b)){e.mut=mutPick(P.a,P.b);mut++;}}
  persist();if(mut)toast('알이 반짝반짝 빛나요! 희귀 변이 아기가 태어날 것 같아요 ✨',3.4);});
checkEggs=function(){
  const t=Date.now(),done=save.eggs.filter(e=>e.hatch<=t);if(!done.length)return;
  save.eggs=save.eggs.filter(e=>e.hatch>t);let mut=null,born=0;
  for(const e of done){const room=save.pets.filter(p=>p.id===e.id).length<petSpCap()&&save.pets.length<petCap();
    if(room){const p={uid:save.uid++,id:e.id,size:e.size,rare:e.rare,fed:t,born:t,gen:e.gen||2,aff:10,at:t};if(e.mut&&MUT[e.mut]){p.mut=e.mut;mut=p;}save.pets.push(p);born++;}}
  if(born){save.st.hatch=S13('hatch')+born;if(mut){save.st.mut=S13('mut')+1;save.rp+=5;}}
  persist();const sp=SPI[done[0].id];
  toast(mut?`✨ ${MUT[mut.mut].n} ${sp.name} 변이 아기가 태어났어요! 연구 포인트 +5`:`아기 ${sp.name}이(가) 태어났어요!${done.some(e=>e.rare)?' 희귀한 색이에요!':''}`,3.4);sfx('rare');achSoon();
  if($('#pets').classList.contains('on'))renderPets();else $('#bPet').classList.add('dot');};

/* ---- 사육장 목록: 호감도 · 변이 표시 ---- */
function renderPetsListOnly(){for(const row of $('#pList').querySelectorAll('.pr')){const b=row.querySelector('button[data-u]'),p=b&&save.pets.find(q=>q.uid===+b.dataset.u);if(!p)continue;
  const lv=petLv(p),nm=row.querySelector('.nm');let e=nm.querySelector('.paff');if(!e){nm.insertAdjacentHTML('beforeend','<span class="paff"></span>');e=nm.querySelector('.paff');}
  e.innerHTML=`<span class="plv">Lv.${lv}</span><span class="phx">${heartsTxt(lv)}</span><span class="pafn">호감도 ${Math.round(p.aff||0)}</span>${p.mut&&MUT[p.mut]?`<span class="pmut" style="--mc:${MUT[p.mut].c}">✨${MUT[p.mut].n} 변이</span>`:''}`;}}
const _renderPets13=renderPets;
renderPets=function(){_renderPets13();renderPetsListOnly();updFarm();};

/* ---- 방치 보상: 친구들이 코인 · 연구 포인트를 모아요 ---- */
const farmCapH=()=>6+2*(save.res.store||0);
function petRate(p){const sp=SPI[p.id];if(!sp)return{c:0,r:0};const lv=petLv(p),tr=sp.tier||1,k=(p.mut?1.5:1)*(p.rare&&sp.rare?1.3:1);
  return{c:0.8*tr*(1+0.2*(lv-1))*k,r:0.25*tr*(1+0.25*(lv-1))*k};}
function farmCalc(now){now=now||Date.now();const f=save.farm,cap=farmCapH()*3600e3,cm={};let c=0,r=0;
  for(const p of save.pets){const sp=SPI[p.id];if(!sp)continue;const t0=Math.max(f.t,p.at||f.t,p.born?p.born+10*60e3:0),el=Math.min(cap,now-t0);if(el<=0)continue;
    const fedEnd=p.fed+20*60e3*(1+0.25*(save.res.feed||0)),ff=clamp((Math.min(t0+el,fedEnd)-t0)/el,0,1),tk=tankOf(sp),comf=cm[tk]||(cm[tk]=1+0.08*Math.min(8,decorMatch(tk)));
    const k=el/3600e3*(0.5+0.5*ff)*comf,pr=petRate(p);c+=pr.c*k;r+=pr.r*k;}
  c*=1+0.2*(save.res.farm||0);return{c:Math.floor(c),r:Math.floor(r*10)/10,full:now-f.t>=cap,h:(now-f.t)/3600e3};}
function updFarm(){const el=$('#fmTxt');if(!el)return;const f=farmCalc();
  el.innerHTML=save.pets.length?`🪙 <b>${f.c.toLocaleString()}</b> · 🔬 <b>${f.r.toFixed(1)}</b> 모였어요${f.full?' <em>(가득 찼어요!)</em>':''}<small>친구가 많고, 호감도가 높고, 배부르고, 꾸미기가 맞을수록 많이 모아요 · 최대 ${farmCapH()}시간 · 내 연구 포인트 🔬${Math.floor(save.rp)}</small>`
    :`<small>친구를 사육장에 넣으면 코인과 연구 포인트를 모아 줘요 · 내 연구 포인트 🔬${Math.floor(save.rp)}</small>`;
  $('#bHarv').disabled=f.c<1&&f.r<0.1;}
$('#pets .pstat').insertAdjacentHTML('afterend',`<div id="farm"><div class="fmt"><b>🏡 사육장 수확</b><span id="fmTxt"></span></div><div class="fmb"><button id="bHarv">받기</button><button id="bLab">🔬 연구소</button></div></div>`);
$('#bHarv').addEventListener('click',()=>{const f=farmCalc();if(f.c<1&&f.r<0.1){toast('아직 모인 게 없어요. 조금 뒤에 다시 와 보세요');return;}
  save.farm.t=Date.now();save.rp+=f.r;addCur(f.c,0);qev('harvest',1);sfx('rare');vib(HAP.rare);toast(`사육장 수확! 🪙 ${f.c.toLocaleString()} · 🔬 ${f.r.toFixed(1)}`,3);updFarm();});

/* ---- 연구소 ---- */
const RES=[
  {k:'farm',i:'🏭',n:'생산 연구',d:l=>`사육장 수확 코인 +${20*l}%`,cost:[5,10,20,35,60]},
  {k:'store',i:'📦',n:'저장고 연구',d:l=>`수확이 쌓이는 최대 시간 ${8+2*l}시간`,cost:[8,20,40]},
  {k:'feed',i:'🥕',n:'영양 먹이 연구',d:l=>`배부름이 ${25*l}% 더 오래가요`,cost:[6,15,30]},
  {k:'love',i:'💞',n:'교감 연구',d:l=>`호감도가 ${25*l}% 더 빨리 올라요`,cost:[6,15,30]},
  {k:'breed',i:'🥚',n:'번식 연구',d:l=>`짝짓기 성공 확률 +${5*l}%`,cost:[10,25,45]},
  {k:'mut',i:'🧬',n:'변이 연구',d:l=>`희귀 변이 확률 +${3*l}%`,cost:[12,30,60]}];
function renderLab(){let h=`<div class="wallet">내 연구 포인트 🔬 <b>${Math.floor(save.rp)}</b> <small>사육장 수확 · 변이 아기 탄생으로 모아요</small></div>`;
  for(const r of RES){const l=save.res[r.k]||0,mx=r.cost.length,c=r.cost[l];
    h+=`<div class="qi"><div class="qt">${r.i} ${r.n} <small>지금: ${l?r.d(l):'아직 연구 안 함'}${l<mx?` → 다음: ${r.d(l+1)}`:''}</small><div class="lv">${r.cost.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</div></div>
    <button data-r="${r.k}" ${l<mx&&save.rp>=c?'':'disabled'}>${l>=mx?'완료':`🔬${c} 연구`}</button></div>`;}
  $('#labBody').innerHTML=h;}
function openLab(){renderLab();$('#labO').classList.add('on');resetInput();}

/* ---- 새 가구 (코인으로 사요) ---- */
const FURN=[
  {k:'shell',n:'소라 껍데기',e:'🐚',cost:300,t:['aqua','terra'],s:16,y:96},
  {k:'coral',n:'산호초',e:'🪸',cost:400,t:['aqua'],s:24,y:96},
  {k:'bench',n:'나무 벤치',e:'🪑',cost:450,t:['insect','terra'],s:24,y:95},
  {k:'swing',n:'나무 그네',e:'🛝',cost:500,t:['insect','terra'],s:28,y:95},
  {k:'mushroom',n:'버섯 집',e:'🍄',cost:600,t:['insect','terra'],s:24,y:95},
  {k:'treasure',n:'보물 상자',e:'💰',cost:800,t:['aqua'],s:22,y:96},
  {k:'jangseung',n:'장승',e:'🗿',cost:1000,t:['insect','terra'],s:18,y:95},
  {k:'windmill',n:'풍차',e:'🌬️',cost:1500,t:['terra'],s:24,y:95}];
FURN.forEach(d=>{d.coin=true;DECOR.push(d);DECOR_BY[d.k]=d;});
function decoOk(d){return d.coin?!!save.furn[d.k]:save.score>=d.cost;}
function decoLock(d){return d.coin?'🪙 '+d.cost.toLocaleString()+' 사기':'🔒 '+d.cost.toLocaleString()+'점';}
let buyK13=null,buyT13=0;
$('#palItems').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;const d=DECOR_BY[b.dataset.k];if(!d||!d.coin||save.furn[d.k])return;e.stopImmediatePropagation();
  if(save.coins<d.cost){toast(`코인이 모자라요 (🪙${d.cost.toLocaleString()} 필요). 친구를 잡거나 사육장 수확으로 모아 봐요`,3);sfx('miss');return;}
  if(buyK13!==d.k||Date.now()-buyT13>4000){buyK13=d.k;buyT13=Date.now();toast(`${d.n}: 🪙${d.cost.toLocaleString()} · 한 번 더 누르면 사요`,3);sfx('tap');return;}
  buyK13=null;pay(d.cost,0);updCoins();save.furn[d.k]=1;qev('furn',1);persist();sfx('rare');toast(`${d.n}을(를) 샀어요! 눌러서 채집통에 놓아 보세요`,3);renderDeco();},true);

/* ================= 업적 · 칭호 ================= */
const ACH=[],ACH_BY={},ACH_CAT=['수집','포획','사육','모험','친구'];
const A13=(id,c,n,d,f,g,rw,ti)=>{const a={id,c,n,d,f,g,rw,ti};ACH.push(a);ACH_BY[id]=a;};
const dexIf=fn=>SPECIES.filter(s=>save.dex[s.id]&&fn(s,save.dex[s.id])).length;
[[1,'첫 만남',{c:30}],[10,'초보 채집가',{c:100}],[25,'도감 4분의 1',{c:200,s:5}],[50,'도감 절반',{c:400,s:10},'꼬마 박사'],[75,'도감 박사',{c:700,s:15}],[100,'도감 100종',{c:1000,s:25}]]
  .forEach(([g,n,rw,ti])=>A13('dex'+g,0,n,`도감에 친구 ${g}종 모으기`,()=>dexCount(),g,rw,ti));
A13('dexall',0,'여름방학 채집왕',`도감 ${SPECIES.length}종을 모두 모으기`,()=>dexCount(),SPECIES.length,{c:3000,s:50},'채집왕');
Object.keys(REGIONS).forEach(id=>{const R0=REGIONS[id],n=regSpecies(id).length;if(!n)return;const short=R0.name.split(' ').pop();
  A13('rh_'+id,0,`${short} 반 바퀴`,`${R0.name} 친구 ${Math.ceil(n/2)}종 발견`,()=>dexCount(id),Math.ceil(n/2),{c:150,s:5});
  A13('ra_'+id,0,`${short} 정복`,`${R0.name} 친구 ${n}종 모두 발견`,()=>dexCount(id),n,{c:500,s:15},`${short} 박사`);});
A13('rare1',0,'반짝이는 친구','희귀한 색 친구 1종 모으기',()=>dexIf((s,r)=>r.rare),1,{c:100,s:3});
A13('rare10',0,'반짝이 수집가','희귀한 색 친구 10종 모으기',()=>dexIf((s,r)=>r.rare),10,{c:600,s:15},'반짝이 수집가');
A13('leg1',0,'전설을 만나다','★5 전설 친구 1종 모으기',()=>dexIf(s=>(s.tier||1)>=5),1,{c:500,s:15},'전설의 목격자');
const CNT13=[
  ['catch',1,'친구 잡기',n=>`친구 ${n}마리 잡기`,[[10,'채집 시작',{c:50}],[50,'부지런한 채집가',{c:150}],[200,'채집 달인',{c:400,s:10}],[500,'베테랑 채집꾼',{c:800,s:15},'베테랑 채집꾼'],[1000,'전설의 채집꾼',{c:1500,s:30},'전설의 채집꾼']]],
  ['scoop',1,'',n=>`뜰채로 물속 친구 ${n}마리 잡기`,[[20,'첨벙첨벙',{c:120}],[100,'물놀이 달인',{c:500,s:10},'물놀이 달인']]],
  ['stone',1,'',n=>`돌 ${n}번 들추기`,[[30,'돌 뒤집기',{c:120}],[150,'돌 밑 탐정',{c:450,s:10},'돌 밑 탐정']]],
  ['net',1,'',n=>`그물 발사기로 ${n}번 묶기`,[[30,'그물 연습생',{c:120}],[150,'그물 명사수',{c:450,s:10},'그물 명사수']]],
  ['night',1,'',n=>`밤에 친구 ${n}마리 잡기`,[[20,'밤 산책',{c:150}],[100,'밤의 탐험가',{c:500,s:10},'밤의 탐험가']]],
  ['tier3',1,'',n=>`★3 이상·희귀 친구 ${n}마리 잡기`,[[5,'희귀종 발견',{c:200,s:5}],[30,'희귀종 사냥꾼',{c:700,s:15},'희귀종 사냥꾼']]],
  ['combo',1,'',n=>`콤보 ×${n} 만들기`,[[3,'콤보 시작',{c:100}],[5,'콤보 장인',{c:300,s:8},'콤보 장인']]],
  ['perfect',1,'',n=>`미니게임 '완벽한 손맛' ${n}번`,[[1,'짜릿한 손맛',{c:100}],[20,'손맛 장인',{c:500,s:10},'손맛 장인']]],
  ['walk',1,'',n=>`${n.toLocaleString()}m 걷기`,[[1000,'산책 1km',{c:100}],[10000,'산책왕',{c:600,s:10},'산책왕']]],
  ['free',1,'',n=>`친구 ${n}마리 자연으로 돌려보내기`,[[10,'고마워, 잘 가',{c:100}],[50,'자연 지킴이',{c:400,s:10},'자연 지킴이']]],
  ['feed',2,'',n=>`사육장에서 먹이 ${n}번 주기`,[[20,'밥 주는 손',{c:100}],[100,'든든한 사육사',{c:400,s:8}]]],
  ['pet',2,'',n=>`친구 ${n}번 쓰다듬기`,[[30,'토닥토닥',{c:120}],[200,'다정한 손길',{c:500,s:10},'다정한 손길']]],
  ['hatch',2,'',n=>`아기 ${n}마리 태어나게 하기`,[[1,'첫 아기',{c:150,s:3}],[10,'육아 달인',{c:500,s:10}],[30,'사육 박사',{c:1000,s:20},'사육 박사']]],
  ['mut',2,'',n=>`희귀 변이 아기 ${n}마리`,[[1,'신기한 아기',{c:300,s:10}],[5,'변이 연구가',{c:1000,s:25},'변이 연구가']]],
  ['harvest',2,'',n=>`사육장 수확 ${n}번 받기`,[[5,'첫 수확',{c:100}],[30,'목장 주인',{c:500,s:10},'목장 주인']]],
  ['furn',2,'',n=>`새 가구 ${n}개 사기`,[[1,'첫 가구',{c:80}],[5,'가구 수집가',{c:400,s:8},'가구 수집가']]],
  ['coin',3,'',n=>`코인 ${n.toLocaleString()}개 벌기`,[[1000,'용돈 모으기',{s:5}],[10000,'저금통 가득',{s:15}],[50000,'꼬마 부자',{s:40},'꼬마 부자']]],
  ['daily',3,'',n=>`일일 미션 ${n}개 완료`,[[10,'미션 시작',{c:150}],[50,'미션 해결사',{c:600,s:15},'미션 해결사']]],
  ['post',4,'',n=>`자랑 게시판에 ${n}번 올리기`,[[1,'첫 자랑',{c:80}],[10,'자랑쟁이',{c:400,s:8}]]],
  ['like',4,'',n=>`친구 자랑에 하트 ${n}번 누르기`,[[10,'칭찬 요정',{c:150},'칭찬 요정']]],
  ['heartS',4,'',n=>`친구 사육장에 하트 ${n}번 보내기`,[[10,'하트 배달부',{c:200}]]],
  ['gift',4,'',n=>`친구에게 선물 ${n}번 보내기`,[[5,'좋은 친구',{c:300,s:8},'좋은 친구']]],
  ['visit',4,'',n=>`친구 사육장 ${n}번 구경하기`,[[5,'사육장 탐방가',{c:150}]]],
  ['heartsGot',4,'',n=>`친구에게 하트 ${n}개 받기`,[[10,'인기 스타',{c:400,s:10},'인기 스타']]],
  ['card',4,'',n=>`도감 자랑 카드 ${n}번 저장·공유`,[[1,'자랑 카드',{c:100}]]]];
const statOf=k=>k==='tier3'?Math.max(S13('tier3'),dexIf(s=>(s.tier||1)>=3)):S13(k);
CNT13.forEach(([k,c,_,d,lst])=>lst.forEach(([g,n,rw,ti])=>A13(k+g,c,n,d(g),()=>statOf(k),g,rw,ti)));
A13('pets5',2,'작은 동물원','사육장에서 친구 5마리 함께 키우기',()=>save.pets.length,5,{c:100});
A13('pets20',2,'큰 동물원','사육장에서 친구 20마리 함께 키우기',()=>save.pets.length,20,{c:400,s:8},'동물원장');
A13('lv5',2,'최고의 단짝','호감도 Lv.5 친구 만들기',()=>Math.max(S13('lv5'),save.pets.filter(p=>petLv(p)>=5).length),1,{c:500,s:15},'최고의 단짝');
A13('res3',2,'연구 시작','연구소에서 연구 3번',()=>Object.values(save.res).reduce((a,b)=>a+b,0),3,{c:200,s:5});
A13('res10',2,'연구원','연구소에서 연구 10번',()=>Object.values(save.res).reduce((a,b)=>a+b,0),10,{c:600,s:15},'연구원');
A13('deco10',2,'꾸미기 시작','채집통에 꾸미기 10개 놓기',()=>['insect','aqua','terra'].reduce((a,k)=>a+save.tanks[k].items.length,0),10,{c:150});
A13('deco30',2,'꾸미기 장인','채집통에 꾸미기 30개 놓기',()=>['insect','aqua','terra'].reduce((a,k)=>a+save.tanks[k].items.length,0),30,{c:500,s:10},'꾸미기 장인');
A13('gear2',3,'새 장비','새 장비 2개 갖기',()=>Object.keys(save.gear.own||{}).length,2,{c:150});
A13('gear6',3,'장비 수집가','새 장비 6개 갖기',()=>Object.keys(save.gear.own||{}).length,6,{c:500,s:10});
A13('up5',3,'강화 시작','장비 강화 5번',()=>Object.values(save.up||{}).reduce((a,b)=>a+b,0),5,{c:200});
A13('up15',3,'장비 마스터','장비 강화 15번',()=>Object.values(save.up||{}).reduce((a,b)=>a+b,0),15,{c:800,s:15},'장비 마스터');
A13('att7',3,'개근상','7일 연속 출석',()=>Math.max(S13('attMax'),save.att.streak||0),7,{c:300,s:10},'개근상');
A13('trav',3,'세계 여행','5개 지역에서 친구 잡기',()=>Object.keys(REGIONS).filter(id=>dexCount(id)>0).length,Object.keys(REGIONS).length,{c:500,s:10},'세계 여행가');
[[10000,'행운의 시작',{c:200}],[100000,'행운이 가득',{c:600,s:10}],[1000000,'행운아',{c:1500,s:30},'행운아']].forEach(([g,n,rw,ti])=>A13('luck'+g,3,n,`행운 점수 ${g.toLocaleString()}점`,()=>save.score||0,g,rw,ti));
A13('lbjoin',4,'세계 무대','전체 랭킹에 참여하기',()=>save.lb.on?1:0,1,{c:100});
const achDone=a=>{try{return a.f()>=a.g;}catch(e){return false;}};
const titleStr=()=>{const a=save.title&&ACH_BY[save.title];return a&&a.ti&&save.ach[a.id]?a.ti:'';};
function achClaimable(){return ACH.filter(a=>save.achSeen[a.id]&&!save.ach[a.id]).length;}
function updAchDot(){const n=achClaimable();$('#bMenu').classList.toggle('dot',n>0);const b=$('#bAch');if(b)b.classList.toggle('dot',n>0);const l=$('#lAch');if(l)l.textContent=n?`받을 보상 ${n}`:'';}
function achCheck(silent){const nw=[];for(const a of ACH){if(save.achSeen[a.id])continue;if(achDone(a)){save.achSeen[a.id]=1;nw.push(a);}}
  if(nw.length){persist();if(!silent){toast(nw.length===1?`🏆 업적 달성! ${nw[0].n} · 메뉴 → 업적에서 보상 받기`:`🏆 업적 ${nw.length}개 달성! 메뉴 → 업적에서 보상 받기`,3.2);sfx('rare');}}
  updAchDot();return nw.length;}
let achT13=0;function achSoon(){clearTimeout(achT13);achT13=setTimeout(()=>achCheck(false),400);}
/* 모든 행동 기록(미션과 같은 이벤트) → 업적 통계 */
const _qev13=qev;
qev=function(k,v,max){const st=save.st;st[k]=max?Math.max(st[k]||0,v):(st[k]||0)+v;_qev13(k,v,max);achSoon();};
const _addCur13=addCur;
addCur=function(c,s){if(c>0)save.st.coin=S13('coin')+Math.round(c);_addCur13(c,s);};
let lbDirty13=false;
const _openCatch13=openCatch;
openCatch=function(o){const pf=!!(mgRes&&mgRes.perfect);_openCatch13(o);if(pf)qev('perfect',1);if(o.rare)qev('rarec',1);lbDirty13=true;};
const _fsPost13=FeedStore.post.bind(FeedStore),_fsLike13=FeedStore.like.bind(FeedStore);
FeedStore.post=async function(p){const r=await _fsPost13(p);if(r)qev('post',1);return r;};
FeedStore.like=async function(id,pid){const r=await _fsLike13(id,pid);if(r)qev('like',1);return r;};
let achCat13=-1;
function renderAch(){const n=ACH.filter(a=>save.ach[a.id]).length,ready=achClaimable(),titles=ACH.filter(a=>a.ti&&save.ach[a.id]);
  $('#achTop').innerHTML=`<div class="achsum"><b>🏆 ${n} / ${ACH.length}</b><span>받은 업적${ready?` · 받을 보상 ${ready}개`:''}</span><button id="bCard2">🪪 도감 자랑 카드</button></div>
    <div class="ttlbox"><b>내 칭호</b>${titles.length?`<div class="ttls"><button data-ti="" class="${!titleStr()?'on':''}">없음</button>${titles.map(a=>`<button data-ti="${a.id}" class="${save.title===a.id?'on':''}">${esc(a.ti)}</button>`).join('')}</div>`:'<small>칭호가 있는 업적(🎖️)을 받으면 이름 옆에 칭호를 달 수 있어요. 친구 방과 전체 랭킹에도 보여요!</small>'}</div>`;
  $('#achTabs').innerHTML=['전체',...ACH_CAT].map((c,i)=>`<button data-c="${i-1}" class="${achCat13===i-1?'on':''}">${c}</button>`).join('');
  const list=ACH.filter(a=>achCat13<0||a.c===achCat13).map(a=>({a,v:(()=>{try{return a.f();}catch(e){return 0;}})()}));
  list.sort((x,y)=>{const o=q=>save.ach[q.a.id]?2:q.v>=q.a.g?0:1;return o(x)-o(y);});
  $('#achBody').innerHTML=list.map(({a,v})=>{const got=!!save.ach[a.id],ok=v>=a.g,k=Math.min(1,v/a.g);
    return `<div class="qi${got?' done':''}"><div class="qt">${a.ti?'🎖️ ':''}${esc(a.n)}<small>${esc(a.d)} · ${Math.min(v,a.g).toLocaleString()}/${a.g.toLocaleString()}${a.ti?` · 칭호 「${esc(a.ti)}」`:''}</small><div class="qb2"><i style="width:${k*100}%"></i></div></div><span class="rw">${rwTxt(a.rw)}</span><button data-a="${a.id}" ${ok&&!got?'':'disabled'}>${got?'받음':ok?'받기':'진행 중'}</button></div>`;}).join('');}
function openAch(){if(paused())return;menuSet(false);achCheck(true);renderAch();$('#achO').classList.add('on');resetInput();}

/* ================= 도감 자랑 카드 (사진 저장 · 공유) ================= */
const CARD13={url:''};
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
const loadImg13=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u;});
async function makeCard(){const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  try{await Promise.all([document.fonts.load("60px 'Jua'"),document.fonts.load("30px 'Gowun Dodum'")]);}catch(e){}
  const J=s=>`${s}px 'Jua',sans-serif`,GD=s=>`${s}px 'Gowun Dodum',sans-serif`;
  g.fillStyle='#fff4dc';g.fillRect(0,0,W,H);
  const bg=await loadImg13('art/korea/env/key_stream.webp');
  if(bg){const k=Math.max(W/bg.naturalWidth,560/bg.naturalHeight);g.drawImage(bg,(W-bg.naturalWidth*k)/2,(560-bg.naturalHeight*k)/2,bg.naturalWidth*k,bg.naturalHeight*k);}
  else{const gr=g.createLinearGradient(0,0,0,560);gr.addColorStop(0,'#7cc4f0');gr.addColorStop(1,'#5f9a3a');g.fillStyle=gr;g.fillRect(0,0,W,560);}
  const ov=g.createLinearGradient(0,0,0,560);ov.addColorStop(0,'rgba(10,40,64,.55)');ov.addColorStop(0.45,'rgba(10,40,64,.05)');ov.addColorStop(1,'rgba(10,40,64,.6)');g.fillStyle=ov;g.fillRect(0,0,W,560);
  g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=14;g.fillStyle='#fff';g.font=J(70);g.textBaseline='alphabetic';g.fillText('여름방학 채집왕',56,112);
  g.font=J(36);g.fillStyle='#ffe08a';g.fillText('도감 자랑 카드',60,164);
  const nm=curProfile().name,ti=titleStr();g.font=J(78);g.fillStyle='#fff';g.fillText(nm,56,450);
  if(ti){const tw=g.measureText(nm).width;g.shadowBlur=0;g.font=J(34);const w2=g.measureText(ti).width+40;rrect(g,56+tw+22,392,w2,58,29);g.fillStyle='#ff6a1a';g.fill();g.fillStyle='#fff';g.fillText(ti,56+tw+42,433);}
  g.shadowBlur=0;
  rrect(g,36,490,W-72,H-530,40);g.fillStyle='#fff';g.fill();
  const dc=dexCount(),tot=SPECIES.length,boxes=[['도감',`${dc}/${tot}`],['행운 점수',(save.score||0).toLocaleString()],['잡은 친구',(save.total||0).toLocaleString()+'마리'],['업적',ACH.filter(a=>save.ach[a.id]).length+'개']];
  boxes.forEach(([k,v],i)=>{const bw=(W-72-60-36)/4,x=66+i*(bw+12),y=520;rrect(g,x,y,bw,130,24);g.fillStyle=['#fff1e6','#e3f5e6','#e3effd','#fff3cf'][i];g.fill();
    g.textAlign='center';g.fillStyle='#56705e';g.font=J(28);g.fillText(k,x+bw/2,y+46);g.fillStyle='#163020';g.font=J(v.length>8?34:42);g.fillText(v,x+bw/2,y+102);g.textAlign='left';});
  rrect(g,66,700,W-132,26,13);g.fillStyle='#e4ebe0';g.fill();rrect(g,66,700,Math.max(26,(W-132)*dc/tot),26,13);const bgd=g.createLinearGradient(66,0,W-66,0);bgd.addColorStop(0,'#ffb300');bgd.addColorStop(1,'#ff6a1a');g.fillStyle=bgd;g.fill();
  g.fillStyle='#c94a08';g.font=J(26);g.textAlign='right';g.fillText(`도감 ${Math.round(dc/tot*100)}% 완성`,W-66,690);g.textAlign='left';
  let y=764;for(const id of Object.keys(REGIONS)){const n=regSpecies(id).length,h=dexCount(id);g.fillStyle='#163020';g.font=J(28);g.fillText(REGIONS[id].name,70,y+20);
    rrect(g,290,y,W-290-170,22,11);g.fillStyle='#eef3ea';g.fill();if(h){rrect(g,290,y,Math.max(22,(W-460)*h/n),22,11);g.fillStyle='#2f8a3a';g.fill();}
    g.fillStyle='#56705e';g.font=GD(26);g.textAlign='right';g.fillText(`${h}/${n}`,W-70,y+20);g.textAlign='left';y+=44;}
  g.fillStyle='#1f6128';g.font=J(34);g.fillText('내 자랑 친구',70,y+34);
  const best=SPECIES.filter(s=>save.dex[s.id]).sort((a,b)=>((b.tier||1)*10+(save.dex[b.id].rare?5:0))-((a.tier||1)*10+(save.dex[a.id].rare?5:0))).slice(0,6);
  const cy=y+124,cw=(W-132)/6;
  for(let i=0;i<6;i++){const cx=66+cw*i+cw/2;g.beginPath();g.arc(cx,cy,cw*0.42,0,6.283);g.fillStyle=i<best.length?'#f6faf3':'#f3f3f3';g.fill();
    const sp=best[i];if(!sp){g.fillStyle='#c8d2c4';g.font=J(50);g.textAlign='center';g.fillText('?',cx,cy+18);g.textAlign='left';continue;}
    const rare=!!(save.dex[sp.id].rare&&sp.rare);let im=await loadImg13(artURL(sp,rare));if(!im&&window.__th)im=await loadImg13(window.__th(sp.id));
    if(im){const s=cw*0.74/Math.max(im.naturalWidth,im.naturalHeight);g.drawImage(im,cx-im.naturalWidth*s/2,cy-im.naturalHeight*s/2,im.naturalWidth*s,im.naturalHeight*s);}
    const t=TIERS[sp.tier||1];g.textAlign='center';g.fillStyle='#163020';g.font=J(rare&&sp.rare?22:26);g.fillText(rare?sp.rare.name:sp.name,cx,cy+cw*0.42+40);g.fillStyle=t.col;g.font=J(24);g.fillText('★'.repeat(sp.tier||1),cx,cy+cw*0.42+72);g.textAlign='left';}
  g.fillStyle='#8a9a8e';g.font=GD(24);g.fillText(`${dstr().replace(/-/g,'.')} · 사육 중 ${save.pets.length}마리 · 여름방학 채집왕 v${APP_VER}`,70,H-62);
  CARD13.url=c.toDataURL('image/png');return CARD13.url;}
async function openCard(){if(paused()&&!$('#achO').classList.contains('on'))return;menuSet(false);$('#achO').classList.remove('on');
  $('#cardBody').innerHTML='<div class="fempty">카드를 만드는 중이에요…</div>';$('#cardO').classList.add('on');resetInput();
  const u=await makeCard();$('#cardBody').innerHTML=`<img id="cardImg" alt="도감 자랑 카드" src="${u}"><div class="cardb"><button class="big b-or" id="bCardSave">📥 사진으로 저장</button><button class="big b-gr" id="bCardShare">📤 친구에게 보내기</button></div><p class="zn">저장한 카드는 사진(갤러리) 앱의 SummerCatch 폴더에서 볼 수 있어요.</p>`;}
function capPlug(n){const C=window.Capacitor;if(!C||!(C.isNativePlatform?C.isNativePlatform():C.isNative))return null;
  try{return(C.Plugins&&C.Plugins[n])||(window.capacitorExports&&window.capacitorExports.registerPlugin(n))||null;}catch(e){return null;}}
async function cardOut(share){const url=CARD13.url;if(!url)return;const b64=url.split(',')[1],name='summer-catch-card-'+Date.now()+'.png';
  const FS=capPlug('Filesystem'),SH=capPlug('Share');
  if(FS){
    if(!share){for(const [dir,path,msg] of [['EXTERNAL_STORAGE','Pictures/SummerCatch/'+name,'사진(갤러리) 앱의 SummerCatch 폴더에 저장했어요!'],['DOCUMENTS','SummerCatch/'+name,'파일 앱의 Documents/SummerCatch 폴더에 저장했어요!']]){
      try{await FS.writeFile({path,data:b64,directory:dir,recursive:true});qev('card',1);sfx('rare');toast(msg,3.4);return;}catch(e){}}
      toast('이 폰에서는 바로 저장이 안 돼요. 공유 창에서 저장할 곳을 골라 주세요',3.4);}
    try{const w=await FS.writeFile({path:name,data:b64,directory:'CACHE'});if(SH){await SH.share({title:'여름방학 채집왕 도감 카드',text:`${curProfile().name}의 도감 ${dexCount()}/${SPECIES.length}종! 여름방학 채집왕`,files:[w.uri],dialogTitle:'도감 카드 보내기'});qev('card',1);return;}}catch(e){if(String(e&&e.message||e).match(/cancel/i))return;}
    toast('공유하지 못했어요. 잠시 뒤 다시 해 봐요');return;}
  try{if(share&&navigator.canShare){const blob=await(await fetch(url)).blob(),file=new File([blob],name,{type:'image/png'});if(navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'여름방학 채집왕 도감 카드'});qev('card',1);return;}}}catch(e){if(e&&e.name==='AbortError')return;}
  const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();qev('card',1);sfx('rare');toast(share?'이 기기에서는 바로 공유가 안 돼서 사진 파일로 저장했어요':'카드 사진을 저장했어요!',3);}

/* ================= 친구 방: 친구 사육장 구경 · 하트 · 선물 ================= */
async function fsQuery13(parent,col,order,limit,where){const sq={from:[{collectionId:col}],limit};if(order)sq.orderBy=[{field:{fieldPath:order},direction:'DESCENDING'}];
  if(where)sq.where={fieldFilter:{field:{fieldPath:where[0]},op:'EQUAL',value:fsEnc(where[1])}};
  const res=await Online.call(parent+':runQuery',{method:'POST',body:JSON.stringify({structuredQuery:sq})});
  return(res||[]).filter(x=>x.document).map(x=>({id:x.document.name.split('/').pop(),f:fsDec({mapValue:{fields:x.document.fields||{}}})}));}
const nowTs=f=>[{fieldPath:f,setToServerValue:'REQUEST_TIME'}];
function myZoo(){return[...save.pets].filter(p=>SPI[p.id]).sort((x,y)=>(y.mut?1:0)-(x.mut?1:0)||(SPI[y.id].tier||1)-(SPI[x.id].tier||1)||petLv(y)-petLv(x))
  .filter((p,i,arr)=>arr.findIndex(q=>q.id===p.id&&!!q.mut===!!p.mut)===i).slice(0,12).map(p=>({id:p.id,r:!!(p.rare&&SPI[p.id].rare),m:p.mut||'',lv:petLv(p)}));}
Online.players=async function(){const l=(await this.query('players','score',30)).map(({id,f})=>({uid:id,name:f.name,score:f.score||0,likes:f.likes||0,title:f.title||'',dex:f.dex||0,zoo:Array.isArray(f.zoo)?f.zoo:[],hearts:f.hearts||0}));this._pl=l;return l;};
Online.syncPlayer=async function(){const a=await this.token();const myLikes=this._cache.filter(p=>p.pid===a.uid).reduce((n,p)=>n+p.likes.length,0);
  await this.call(':commit',{method:'POST',body:JSON.stringify({writes:[{update:{name:docName('/rooms/'+ROOM+'/players/'+a.uid),fields:fsFields({name:clipS(curProfile().name,12),score:Math.max(0,Math.round(save.score||0)),likes:myLikes,title:titleStr(),dex:dexCount(),zoo:myZoo(),hearts:S13('heartsGot')})},updateTransforms:nowTs('updated')}]})});};
function socEnsure(){const d=dstr();if(save.soc.d!==d)save.soc={d,h:{},g:{}};}
function openZoo(uid){const pl=(Online._pl||[]).find(x=>x.uid===uid);if(!pl)return;const me=uid===Online.me();socEnsure();if(!me){qev('visit',1);}
  const photo=(Online._cache||[]).find(p=>p.pid===uid);const zoo=(pl.zoo||[]).filter(z=>z&&SPI[z.id]);
  $('#zooBody').innerHTML=`<div class="dh"><h2>${esc(pl.name)}의 사육장</h2><button class="x" id="bZooX" aria-label="닫기">✕</button></div>
    <div class="zhd">${pl.title?`<em class="ttl">${esc(pl.title)}</em>`:''}<span>도감 ${pl.dex||'?'}종</span><span>행운 점수 ${(pl.score||0).toLocaleString()}</span><span>받은 하트 ♥ ${pl.hearts||0}</span></div>
    ${zoo.length?`<div class="zgrid">${zoo.map((z,i)=>{const sp=SPI[z.id],m=MUT[z.m];return `<div class="zc"><img alt="" src="${artURL(sp,z.r)}" onerror="this.onerror=null;this.src=window.__th('${sp.id}')" style="${m?'filter:'+m.f+';':''}animation-delay:-${(i*0.37).toFixed(2)}s"><b>${m?`<i style="color:${m.c}">✨${m.n}</i> `:''}${esc(z.r&&sp.rare?sp.rare.name:sp.name)}</b><small>${heartsTxt(clamp(z.lv||1,1,5))}</small></div>`;}).join('')}</div>`
      :`<div class="fempty">${me?'아직 키우는 친구가 없어요.':'아직 사육장 친구가 안 보여요. 친구가 v1.3으로 업데이트하고 친구 방을 열면 보여요!'}</div>`}
    ${photo?`<div class="zph"><b>최근 자랑</b><img alt="" src="${photo.img}"></div>`:''}
    ${me?'<p class="zn">친구들에게 내 사육장이 이렇게 보여요. 호감도가 높은 친구·변이 친구가 먼저 보여요.</p>'
      :`<div class="zact"><button class="big b-pk" id="bZH" data-u="${uid}" ${save.soc.h[uid]?'disabled':''}>${save.soc.h[uid]?'오늘 하트 보냄':'♥ 하트 보내기'}</button><button class="big b-or" id="bZG" data-u="${uid}" ${save.soc.g[uid]?'disabled':''}>${save.soc.g[uid]?'오늘 선물 보냄':'🎁 선물 보내기'}</button></div><p class="zn">하트와 선물은 친구마다 하루 1번씩 보낼 수 있어요. 선물을 받은 친구는 🪙30과 꿀 미끼 1개를 받고, 보낸 나도 🪙10을 받아요.</p>`}`;
  $('#zooO').classList.add('on');resetInput();}
async function sendGift(uid,kind){socEnsure();const box=kind==='heart'?save.soc.h:save.soc.g;if(box[uid]){toast('오늘은 이미 보냈어요. 내일 또 보내 주세요!');return false;}
  try{const a=await Online.token(),id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    await Online.call(':commit',{method:'POST',body:JSON.stringify({writes:[{update:{name:docName('/rooms/'+ROOM+'/gifts/'+id),fields:fsFields({from:a.uid,fname:clipS(curProfile().name,12),to:uid,kind})},updateTransforms:nowTs('created'),currentDocument:{exists:false}}]})});}
  catch(e){toast('인터넷에 연결되지 않아 못 보냈어요. 잠시 뒤 다시 해 봐요',3);return false;}
  box[uid]=1;qev(kind==='heart'?'heartS':'gift',1);if(kind==='gift')addCur(10,0);persist();sfx('love');vib(HAP.rare);
  toast(kind==='heart'?'♥ 하트를 보냈어요!':'🎁 선물을 보냈어요! 나눔 보상 🪙10',2.6);return true;}
let giftBusy13=false,giftLast13=0;
async function giftCheck(){if(giftBusy13||!ROOM)return;giftBusy13=true;giftLast13=Date.now();
  try{const a=await Online.token(),l=await fsQuery13('/rooms/'+ROOM,'gifts',null,30,['to',a.uid]);let h=0,gf=0;const from=new Set();
    for(const x of l){try{await Online.call('/rooms/'+ROOM+'/gifts/'+x.id,{method:'DELETE'});}catch(e){continue;}from.add(x.f.fname||'친구');if(x.f.kind==='heart')h++;else gf++;}
    if(h||gf){save.st.heartsGot=S13('heartsGot')+h;if(gf){save.items.honey=(save.items.honey||0)+gf;$('#bBag').classList.add('dot');addCur(30*gf,0);}persist();achSoon();
      toast(`${[...from].slice(0,2).join(', ')}${from.size>2?' 외':''}님이 ${h?`♥ 하트 ${h}개`:''}${h&&gf?', ':''}${gf?`🎁 선물 ${gf}개(🪙${30*gf} · 꿀 미끼 ${gf})`:''}를 보냈어요!`,3.6);sfx('love');}}
  catch(e){}finally{giftBusy13=false;}}
const _renderFeed13=renderFeed;
renderFeed=async function(){await _renderFeed13();const o=document.querySelector('#profBar .orank');if(o&&!o.querySelector('.ohint'))o.insertAdjacentHTML('beforeend','<span class="ohint">이름을 누르면 친구 사육장을 구경하고 하트·선물을 보낼 수 있어요</span>');if(FeedStore.online&&Date.now()-giftLast13>20000)giftCheck();};
$('#feed').addEventListener('click',e=>{const s=e.target.closest('.orank span[data-uid]');if(!s)return;sfx('tap');openZoo(s.dataset.uid);});

/* ================= 전체 랭킹 (주간 · 전체 / 도감 · 행운 점수) ================= */
let lbTab13='week',lbKey13='dex',lbLast13=0;
function wkEnsure(){const w=wstr();if(!save.wk||save.wk.w!==w){save.wk={w,s0:save.score||0,d0:dexCount()};persist();}}
const lbId=uid=>uid+'_'+PROF.cur;
async function lbSync(){if(!save.lb.on)return false;wkEnsure();const a=await Online.token(),id=lbId(a.uid),nm=clipS(save.lb.name||curProfile().name,12),ti=titleStr(),dc=dexCount();
  await Online.call(':commit',{method:'POST',body:JSON.stringify({writes:[
    {update:{name:docName('/lb/'+id),fields:fsFields({uid:a.uid,name:nm,title:ti,dex:dc,score:Math.max(0,Math.round(save.score||0))})},updateTransforms:nowTs('updated')},
    {update:{name:docName('/lbw/'+save.wk.w+'/p/'+id),fields:fsFields({uid:a.uid,name:nm,title:ti,wdex:Math.max(0,dc-save.wk.d0),wscore:Math.max(0,Math.round((save.score||0)-save.wk.s0))})},updateTransforms:nowTs('updated')}]})});
  lbDirty13=false;lbLast13=Date.now();return true;}
async function renderLb(){const B=$('#lbBody');wkEnsure();
  if(!save.lb.on){B.innerHTML=`<div class="lbjoin"><b>🌏 전 세계 친구들과 겨뤄 볼까요?</b><p>이번 주에 새로 모은 도감 수·행운 점수, 그리고 지금까지 모은 도감 수·행운 점수로 순위를 매겨요. 랭킹에는 <b>별명 · 칭호 · 도감 수 · 행운 점수</b>만 올라가요. 진짜 이름 대신 별명을 써 주세요.</p>
    <input id="lbName" maxlength="10" value="${esc(save.lb.name||curProfile().name)}" placeholder="별명 (10자까지)"><button class="big b-or" id="bLbJoin">랭킹 참여하기</button></div>`;return;}
  const wk=save.wk.w,key=lbTab13==='week'?(lbKey13==='dex'?'wdex':'wscore'):lbKey13;
  const head=`<div class="tabs lbt"><button data-lt="week" class="${lbTab13==='week'?'on':''}">이번 주</button><button data-lt="all" class="${lbTab13==='all'?'on':''}">전체</button><span class="sp"></span><button data-lk="dex" class="${lbKey13==='dex'?'on':''}">도감</button><button data-lk="score" class="${lbKey13==='score'?'on':''}">행운 점수</button></div>
    <div class="lbme">나: <b>${esc(save.lb.name||curProfile().name)}</b>${titleStr()?` <em class="ttl">${esc(titleStr())}</em>`:''} · 도감 ${dexCount()}종 · 행운 점수 ${(save.score||0).toLocaleString()} · 이번 주 +${Math.max(0,dexCount()-save.wk.d0)}종 / +${Math.max(0,Math.round(save.score-save.wk.s0)).toLocaleString()}점</div>`;
  B.innerHTML=head+'<div class="fempty">순위를 불러오는 중…</div>';
  let rows,me;try{const a=await Online.token();me=lbId(a.uid);if(Date.now()-lbLast13>15000||lbDirty13)await lbSync();rows=lbTab13==='week'?await fsQuery13('/lbw/'+wk,'p',key,50):await fsQuery13('','lb',key,50);}
  catch(e){B.innerHTML=head+'<div class="fempty"><b>랭킹에 연결하지 못했어요</b><br>인터넷 연결을 확인하고 다시 열어 보세요.</div>';return;}
  const fmtV=v=>key==='dex'?`${v}종`:key==='wdex'?`+${v}종`:key==='wscore'?`+${v.toLocaleString()}점`:`${v.toLocaleString()}점`,medal=i=>i<3?['🥇','🥈','🥉'][i]:`${i+1}`;
  const mine=rows.findIndex(r=>r.id===me);
  B.innerHTML=head+(rows.length?`<div class="lbl">${rows.map((r,i)=>`<div class="lbr${r.id===me?' me':''}"><span class="lbn">${medal(i)}</span><span class="lbnm">${esc(r.f.name||'친구')}${r.f.title?` <em class="ttl">${esc(r.f.title)}</em>`:''}</span><b>${fmtV(r.f[key]||0)}</b></div>`).join('')}</div>`:'<div class="fempty">아직 이번 주 기록이 없어요. 첫 번째 주인공이 되어 보세요!</div>')
    +`<p class="zn">${mine>=0?`내 순위: ${mine+1}등`:'50등 안에 들면 이름이 보여요'} · 이번 주 순위는 매주 월요일에 새로 시작해요</p><button class="lbout" id="bLbOut">랭킹에서 빠지기</button>`;}
function openLb(){if(paused())return;menuSet(false);$('#lbO').classList.add('on');resetInput();renderLb();}

/* ================= 화면 · 메뉴 ================= */
document.body.insertAdjacentHTML('beforeend',`
<div class="ov v13" id="achO"><div class="card"><div class="dh"><h2>업적 · 칭호</h2><button class="x" id="bAchX" aria-label="닫기">✕</button></div><div id="achTop"></div><div class="tabs" id="achTabs"></div><div id="achBody" class="v13b"></div></div></div>
<div class="ov v13" id="lbO"><div class="card"><div class="dh"><h2>🌏 전체 랭킹</h2><button class="x" id="bLbX" aria-label="닫기">✕</button></div><div id="lbBody" class="v13b"></div></div></div>
<div class="ov v13" id="cardO"><div class="card"><div class="dh"><h2>도감 자랑 카드</h2><button class="x" id="bCardX" aria-label="닫기">✕</button></div><div id="cardBody" class="v13b"></div></div></div>
<div class="ov v13" id="zooO"><div class="card"><div id="zooBody" class="v13b"></div></div></div>
<div class="ov v13" id="labO"><div class="card"><div class="dh"><h2>🔬 연구소</h2><button class="x" id="bLabX" aria-label="닫기">✕</button></div><div id="labBody" class="v13b"></div></div></div>
<style>
.ov.v13{z-index:23}.ov.v13 .card{width:min(96vw,640px);max-height:94vh;display:flex;flex-direction:column;padding:16px}.ov.v13 .card>*{flex:none}.ov.v13 .card>.v13b{overflow:auto;flex:1 1 auto;min-height:0}#achBody .rw{min-width:92px;text-align:right}
#zooO{z-index:24}
.mi .emi{width:26px;text-align:center;font-size:21px;flex:none}.mi.dot{position:relative}.mi.dot::after{content:'';position:absolute;top:8px;left:30px;width:10px;height:10px;border-radius:50%;background:#ff3b30;border:2px solid #fff}
#farm{display:flex;align-items:center;gap:8px;background:linear-gradient(90deg,#fff6dc,#e6f5df);border-radius:16px;padding:8px 10px;margin:6px 0}
#farm .fmt{flex:1;font:15px/1.3 'Jua',sans-serif;color:var(--ink)}#farm .fmt b{color:var(--orange2)}#farm .fmt em{font-style:normal;color:#e0457a}#farm small{display:block;font:12px/1.3 'Gowun Dodum',sans-serif;color:#56705e}
#farm .fmb{display:flex;flex-direction:column;gap:5px}#farm button{font:15px 'Jua',sans-serif;border-radius:12px;padding:7px 12px;min-height:38px;background:var(--orange);color:#fff;white-space:nowrap}#farm #bLab{background:#e3effd;color:#11649a}#farm button:disabled{background:#d9dfd6;color:#7a8a7e}
.paff{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:2px;font:12.5px 'Gowun Dodum',sans-serif;color:#56705e}.plv{font:13px 'Jua',sans-serif;background:#ffe9f0;color:#c94a76;border-radius:99px;padding:1px 8px}.phx{color:#ff5a8a;letter-spacing:-1px}
.pmut{font:13px 'Jua',sans-serif;color:var(--mc);background:#fff;border:1.5px solid var(--mc);border-radius:99px;padding:0 7px}
.pmh{display:block;margin-top:4px;font:12.5px/1.35 'Gowun Dodum',sans-serif;color:#9a4a6a}
.ttl{font:13px 'Jua',sans-serif;font-style:normal;background:#ff6a1a;color:#fff;border-radius:99px;padding:1px 8px;vertical-align:1px}
.achsum{display:flex;align-items:center;gap:10px;margin-bottom:6px}.achsum b{font:22px 'Jua',sans-serif;color:var(--orange2)}.achsum span{flex:1;font:14px 'Gowun Dodum',sans-serif;color:#56705e}
.achsum button{font:15px 'Jua',sans-serif;background:#e3effd;color:#11649a;border-radius:12px;padding:8px 12px;min-height:40px}
.ttlbox{background:#fff6dc;border-radius:14px;padding:8px 10px;margin-bottom:6px}.ttlbox>b{font:15px 'Jua',sans-serif;color:#9a6200;margin-right:6px}.ttlbox small{font:12.5px 'Gowun Dodum',sans-serif;color:#7a6a40}
.ttls{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.ttls button{font:14px 'Jua',sans-serif;border-radius:99px;padding:6px 12px;min-height:36px;background:#fff;color:#9a6200;border:2px solid #ffd27a}.ttls button.on{background:#ff6a1a;color:#fff;border-color:#ff6a1a}
#cardImg{display:block;width:100%;max-height:58vh;object-fit:contain;border-radius:14px;box-shadow:0 6px 18px #0003;margin:4px 0 10px}.cardb{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.zn{font:13px/1.4 'Gowun Dodum',sans-serif;color:#56705e;margin:8px 2px 0}
.zhd{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px}.zhd span{font:14px 'Jua',sans-serif;background:#eef3ea;border-radius:99px;padding:3px 10px;color:#3a5244}
.zgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}
.zc{background:linear-gradient(#e9f6fb,#d8ecd0);border-radius:16px;padding:8px 6px;text-align:center}.zc img{width:84px;height:70px;object-fit:contain;animation:zbob 2.4s ease-in-out infinite}
.zc b{display:block;font:14px 'Jua',sans-serif;color:var(--ink)}.zc b i{font-style:normal}.zc small{color:#ff5a8a;font-size:13px;letter-spacing:-1px}
@keyframes zbob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-6px) rotate(2deg)}}
.zph{margin-top:10px}.zph b{font:15px 'Jua',sans-serif;color:var(--leaf2)}.zph img{display:block;width:100%;border-radius:12px;margin-top:4px}
.zact{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.zact .big:disabled{background:#d9dfd6;color:#7a8a7e;box-shadow:none}
.orank span[data-uid]{cursor:pointer;text-decoration:underline dotted #c9a}.orank .ohint{display:block;width:100%;font:12px 'Gowun Dodum',sans-serif;color:#56705e;background:none!important}
.lbjoin{text-align:center;padding:6px}.lbjoin b{font:19px 'Jua',sans-serif;color:var(--leaf2)}.lbjoin p{font:14px/1.5 'Gowun Dodum',sans-serif;color:#3a5244}
.lbjoin input{width:100%;font:18px 'Jua',sans-serif;padding:10px 14px;border-radius:14px;border:2px solid #cfe0c8;margin-bottom:10px;text-align:center}
.lbt{align-items:center}.lbt .sp{flex:1}.lbme{font:13.5px 'Gowun Dodum',sans-serif;color:#3a5244;background:#fff6dc;border-radius:12px;padding:6px 10px;margin:2px 0 8px}
.lbl{display:flex;flex-direction:column;gap:4px}.lbr{display:flex;align-items:center;gap:10px;background:#f6faf3;border-radius:12px;padding:7px 12px;font:16px 'Jua',sans-serif}
.lbr.me{background:#fff1e6;outline:2px solid var(--orange)}.lbn{width:32px;text-align:center;font-size:18px}.lbnm{flex:1}.lbr b{color:var(--orange2)}
.lbout{display:block;margin:10px auto 0;font:13px 'Gowun Dodum',sans-serif;color:#8a9a8e;text-decoration:underline;background:none}
#palItems .pi.lock small{white-space:nowrap}
</style>`);
$('#bBrag').insertAdjacentHTML('afterend',`<button class="mi" id="bAch"><span class="emi">🏆</span><span>업적·칭호 <b id="lAch"></b></span></button><button class="mi" id="bLb"><span class="emi">🌏</span><span>전체 랭킹 (주간·전체)</span></button><button class="mi" id="bCard"><span class="emi">🪪</span><span>도감 자랑 카드 (사진 저장·공유)</span></button>`);
$('#bAch').addEventListener('click',()=>{sfx('tap');openAch();});
$('#bLb').addEventListener('click',()=>{sfx('tap');openLb();});
$('#bCard').addEventListener('click',()=>{sfx('tap');openCard();});
$('#bAchX').addEventListener('click',()=>$('#achO').classList.remove('on'));
$('#bLbX').addEventListener('click',()=>$('#lbO').classList.remove('on'));
$('#bCardX').addEventListener('click',()=>$('#cardO').classList.remove('on'));
$('#bLabX').addEventListener('click',()=>{$('#labO').classList.remove('on');updFarm();});
$('#bLab').addEventListener('click',()=>{sfx('tap');openLab();});
$('#achO').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='bCard2'){sfx('tap');openCard();return;}
  if(b.dataset.c!==undefined){achCat13=+b.dataset.c;sfx('tap');renderAch();return;}
  if(b.dataset.ti!==undefined){save.title=b.dataset.ti;persist();sfx('tap');lbDirty13=true;renderAch();toast(b.dataset.ti?`칭호 「${ACH_BY[b.dataset.ti].ti}」을(를) 달았어요!`:'칭호를 뗐어요');return;}
  const id=b.dataset.a;if(!id||b.disabled)return;const a=ACH_BY[id];if(!a||save.ach[id]||!achDone(a))return;
  save.ach[id]=1;save.achSeen[id]=1;addCur(a.rw.c,a.rw.s);sfx('rare');vib(HAP.rare);
  if(a.ti){if(!save.title)save.title=id;toast(`새 칭호 「${a.ti}」을(를) 얻었어요! 위에서 칭호를 골라 달 수 있어요`,3.4);}else toast(`업적 보상: ${rwTxt(a.rw)}`);
  persist();renderAch();updAchDot();});
$('#labO').addEventListener('click',e=>{const b=e.target.closest('button[data-r]');if(!b||b.disabled)return;const r=RES.find(x=>x.k===b.dataset.r),l=save.res[r.k]||0,c=r.cost[l];
  if(c===undefined||save.rp<c)return;save.rp-=c;save.res[r.k]=l+1;qev('research',1);persist();sfx('rare');toast(`${r.i} ${r.n} Lv.${l+1} 완료! ${r.d(l+1)}`,3);renderLab();});
$('#cardO').addEventListener('click',e=>{if(e.target.id==='bCardSave')cardOut(false);else if(e.target.id==='bCardShare')cardOut(true);});
$('#zooO').addEventListener('click',async e=>{if(e.target.id==='bZooX'){$('#zooO').classList.remove('on');return;}
  const b=e.target.closest('#bZH,#bZG');if(!b||b.disabled)return;b.disabled=true;const ok=await sendGift(b.dataset.u,b.id==='bZH'?'heart':'gift');if(ok)b.textContent=b.id==='bZH'?'오늘 하트 보냄':'오늘 선물 보냄';else b.disabled=false;});
$('#lbO').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='bLbJoin'){const nm=($('#lbName').value||'').trim().slice(0,10);if(!nm){toast('별명을 적어 주세요');return;}save.lb={on:true,name:nm};persist();qev('lbjoin',1);sfx('rare');lbLast13=0;renderLb();return;}
  if(b.id==='bLbOut'){try{const a=await Online.token(),id=lbId(a.uid);await Online.call('/lb/'+id,{method:'DELETE'});wkEnsure();await Online.call('/lbw/'+save.wk.w+'/p/'+id,{method:'DELETE'});}catch(err){}save.lb.on=false;persist();toast('랭킹에서 빠졌어요. 언제든 다시 참여할 수 있어요');renderLb();return;}
  if(b.dataset.lt){lbTab13=b.dataset.lt;sfx('tap');renderLb();return;}if(b.dataset.lk){lbKey13=b.dataset.lk;sfx('tap');renderLb();}});

/* ---- 주기 점검: 새 친구 생산 시작 · 수확 알림 · 업적 · 랭킹 · 선물 ---- */
wkEnsure();achCheck(true);
let tick13=0,welcome13=false;
setInterval(()=>{tick13++;const now=Date.now();
  for(const p of save.pets){if(!p.at)p.at=now;if(typeof p.aff!=='number')p.aff=0;}
  if($('#pets').classList.contains('on'))updFarm();
  if(save.att&&save.att.streak>S13('attMax'))save.st.attMax=save.att.streak;
  if(!welcome13&&!$('#start').classList.contains('on')&&!$('#att').classList.contains('on')&&!cine){welcome13=true;
    setTimeout(()=>{const f=farmCalc(),n=achClaimable();
      if(save.mig13&&n){save.mig13=0;persist();toast(`🏆 업데이트 선물! 이미 달성한 업적 ${n}개의 보상을 메뉴 → 업적에서 받을 수 있어요`,4);}
      else if(f.c>=20&&f.h>=0.5){toast(`🏡 사육장 친구들이 🪙${f.c.toLocaleString()} · 🔬${f.r.toFixed(1)}를 모아 뒀어요! 사육장에서 받아 가세요`,4);$('#bPet').classList.add('dot');}},1500);}
  if(tick13%10===0){const f=farmCalc();if(f.c>=50&&!$('#pets').classList.contains('on'))$('#bPet').classList.add('dot');}
  if(tick13%5===0)achCheck(false);
  if(save.lb.on&&lbDirty13&&now-lbLast13>10*60e3&&navigator.onLine!==false){lbLast13=now;lbSync().catch(()=>{});}
  if(ROOM&&now-giftLast13>5*60e3&&tick13>8&&navigator.onLine!==false)giftCheck();
},1000);
if(window.__dbg)Object.assign(window.__dbg,{farmCalc,ACH,petLv,affAdd,MUT,makeCard,lbSync,giftCheck,openAch,openLb,openZoo,openCard,openLab,Online,achCheck,renderFeed,mutChance,get rp(){return save.rp;},gotIt:(c,h)=>gotIt(c,h),openFeed:()=>openFeed(),renderPets:()=>renderPets(),openPets:()=>openPets()});
