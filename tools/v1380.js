/* ================= v1.38.0 두근두근 보물 파기: 흙덩이 열기 · 등급 빛 · 보물 상자 모으기 =================
   지웅님 요청(통화): 땅 파기를 뽑기처럼 두근두근하게. 게임 안 재화로만 돌아가고, 실제 돈으로 사는 뽑기와는 연결하지 않아요.
   1) 둔덕에서 친구가 없을 때 흙덩이(보물)가 올라와요. 흔들리며 틈새로 빛이 새고, 빛 색이 흔함→보통→희귀→아주 희귀→전설로 한 칸씩 바뀌어요.
   2) 펑! 열리면 보물 카드가 떠요(등급 색·처음이면 NEW). 등급마다 소리·떨림·빛기둥이 달라요.
   3) 보물 34가지(지역·이상 공간 전용 포함). 도감 '땅속' 탭 아래 보물 상자에서 모은 것과 빈칸을 봐요. 등급 하나를 다 모으면 코인·별가루 선물.
   4) 공정하게: 희귀 이상이 14번 연속 안 나오면 다음은 꼭 희귀 이상. 같은 보물이 또 나오면 코인으로 조금 더 줘요.
   돈·결제·광고와 연결된 곳은 없어요. 둔덕은 시간이 지나면 다시 생겨요(예전과 같음).
   저장: save.dig에 tr(보물별 개수)·pity·trs(다 모은 등급) 칸을 채우기만 해요(저장 v13 그대로). */
const V137={err:null,n:0,last:null,card:null,beams:[],force:null};
function err137(e){if(!V137.err){V137.err=String(e&&e.stack||e).slice(0,400);console.warn('v137',e);}}
(function v137Mig(){const g=save.dig;if(!g.tr||typeof g.tr!=='object'||Array.isArray(g.tr))g.tr={};if(typeof g.pity!=='number')g.pity=0;if(typeof g.trs!=='number')g.trs=0;})();
/* id, 이름, 그림, 등급(1~5), 지역(없으면 어디서나), 이상 공간 전용, 한 줄 설명 */
const TR137=[
  {id:'pebble',n:'반들반들 조약돌',i:'🪨',t:1,d:'물에 오래 굴러 동글동글해졌어요'},
  {id:'acorn',n:'숨겨 둔 도토리',i:'🌰',t:1,d:'다람쥐가 겨울에 먹으려고 묻어 뒀나 봐요'},
  {id:'shell',n:'빈 달팽이 껍데기',i:'🐚',t:1,d:'빙글빙글 나선이 예뻐요'},
  {id:'button',n:'옛날 단추',i:'🔘',t:1,d:'누가 옷에서 떨어뜨렸을까요?'},
  {id:'glass',n:'파란 유리 조각',i:'🔷',t:1,d:'모서리가 닳아서 만져도 안 아파요'},
  {id:'root',n:'꼬불꼬불 나무뿌리',i:'🪵',t:1,d:'땅속으로 길게 뻗어 있었어요'},
  {id:'marble',n:'유리구슬',i:'🫧',t:2,d:'옛날 아이들이 구슬치기하던 구슬이에요'},
  {id:'arrow',n:'돌 화살촉',i:'🔺',t:2,d:'아주 먼 옛날 사람이 돌을 깎아 만들었어요'},
  {id:'leaffos',n:'나뭇잎 화석',i:'🍃',t:2,d:'잎맥까지 돌에 그대로 남았어요'},
  {id:'toycar',n:'잃어버린 장난감 차',i:'🚗',t:2,d:'바퀴가 아직 굴러가요!'},
  {id:'ammon',n:'암모나이트 화석',i:'🌀',t:2,d:'옛날 바다에 살던 조개 친구예요'},
  {id:'print',n:'공룡 발자국 돌',i:'🐾',t:2,d:'발가락이 셋! 누구 발자국일까요?'},
  {id:'trilo',n:'삼엽충 화석',i:'🦐',t:3,d:'공룡보다도 훨씬 먼저 바다에 살았어요'},
  {id:'amber',n:'호박 속 모기',i:'🟠',t:3,d:'나무 진에 갇힌 채 아주 오래 잠들었어요'},
  {id:'amethyst',n:'자수정',i:'💜',t:3,d:'보랏빛 수정이 반짝반짝'},
  {id:'key',n:'녹슨 옛날 열쇠',i:'🗝️',t:3,d:'어느 상자를 여는 열쇠일까요?'},
  {id:'pot',n:'옛날 토기 조각',i:'🏺',t:3,d:'옛날 사람이 쓰던 그릇 조각이에요'},
  {id:'tooth',n:'공룡 이빨',i:'🦷',t:4,d:'뾰족뾰족 톱니가 있어요. 고기를 먹던 공룡!'},
  {id:'meteor',n:'별똥별 돌',i:'☄️',t:4,d:'하늘에서 떨어진 우주 돌이에요'},
  {id:'brooch',n:'황금 풍뎅이 장식',i:'🪲',t:4,d:'옛날 왕이 아끼던 장식이래요'},
  {id:'skull',n:'티라노 머리뼈',i:'🦖',t:5,d:'와! 박물관에 있을 법한 보물이에요'},
  {id:'crown',n:'황금 왕관',i:'👑',t:5,d:'옛날 왕국의 왕관이 땅속에 숨어 있었어요'},
  {id:'deserose',n:'사막 장미 돌',i:'🌹',t:2,reg:['desert'],d:'모래와 소금이 꽃 모양으로 굳었어요'},
  {id:'bell',n:'낙타 방울',i:'🔔',t:3,reg:['desert'],d:'딸랑딸랑, 사막 길을 걷던 낙타의 방울'},
  {id:'boomer',n:'나무 부메랑',i:'🪃',t:3,reg:['outback'],d:'던지면 빙 돌아와요'},
  {id:'opal',n:'무지개 오팔',i:'🌈',t:4,reg:['outback'],d:'기울이면 무지개색이 일렁여요'},
  {id:'jade',n:'초록 비취',i:'🟢',t:3,reg:['jungle'],d:'정글 깊은 곳의 초록 돌'},
  {id:'mask',n:'정글 나무 가면',i:'🎭',t:4,reg:['jungle'],d:'옛날 축제에서 쓰던 가면이에요'},
  {id:'beads',n:'조개 목걸이',i:'📿',t:2,reg:['savanna'],d:'작은 조개를 줄줄이 꿰었어요'},
  {id:'drum',n:'작은 북',i:'🪘',t:3,reg:['savanna'],d:'둥둥! 아직 소리가 나요'},
  {id:'antler',n:'떨어진 엘크 뿔',i:'🦌',t:2,reg:['rockies'],d:'봄이면 엘크가 뿔을 떨어뜨리고 새 뿔이 자라요'},
  {id:'goldnug',n:'사금 알갱이',i:'🪙',t:4,reg:['rockies'],d:'개울 모래 속에서 반짝! 옛날 사람들이 찾아 헤매던 금이에요'},
  {id:'mammoth',n:'매머드 상아 조각',i:'🦣',t:4,reg:['arctic'],d:'아주 먼 옛날 얼음땅을 걷던 매머드의 상아. 언 땅이 녹으면 가끔 나와요'},
  {id:'seapebble',n:'바다 쪽 조약돌',i:'🪨',t:2,reg:['arctic'],d:'파도에 둥글게 닳은 회색 조약돌. 북극 바닷가에서 흘러 왔어요'},
  {id:'lavaglass',n:'까만 용암 유리',i:'🪨',t:3,reg:['galapagos'],d:'화산에서 흘러나온 용암이 빨리 식어 생긴 반짝이는 까만 돌이에요'},
  {id:'tortshell',n:'거북 등딱지 무늬 조개',i:'🐚',t:2,reg:['galapagos'],d:'거북 등딱지처럼 칸칸이 무늬가 있는 하얀 조개껍데기. 석호 모래에서 나와요'},
  {id:'baobabseed',n:'바오바브 열매',i:'🥥',t:2,reg:['madagascar'],d:'벨벳처럼 보송한 껍질 속에 새콤한 하얀 가루가 든 열매. 원숭이도 좋아해요'},
  {id:'sapphire',n:'파란 사파이어 조각',i:'💎',t:4,reg:['madagascar'],d:'마다가스카르의 강바닥에서 가끔 나오는 파란 보석 조각이에요'},
  {id:'hornbillfeather',n:'코뿔새 깃털',i:'🪶',t:2,reg:['borneo'],d:'까만 바탕에 하얀 띠가 있는 큰 깃털. 숲속 사람들이 귀하게 여겨요'},
  {id:'amber',n:'호박 보석',i:'🟠',t:4,reg:['borneo'],d:'아주 오래전 나무 수액이 굳어서 된 노란 보석. 안에 작은 벌레가 갇혀 있기도 해요'},
  {id:'saltcrystal',n:'하얀 천일염 결정',i:'🧂',t:2,reg:['mudflat'],d:'염전에서 햇볕과 바람으로 바닷물을 말려 만든 네모난 소금 알갱이'},
  {id:'conchshell',n:'고둥 껍데기',i:'🐚',t:3,reg:['mudflat'],d:'빙글빙글 돌아간 무늬가 예쁜 껍데기. 귀에 대면 바닷소리가 들리는 것 같아요'},
  {id:'bluescarf',n:'파란 하닥 천',i:'🧣',t:2,reg:['mongolia'],d:'하늘을 닮은 파란 비단 천. 몽골 사람들은 반가운 손님에게 이 천을 걸어 줘요'},
  {id:'dinoegg',n:'공룡 알 화석',i:'🥚',t:4,reg:['mongolia'],d:'고비 사막 땅속에서 나온 아주아주 오래된 공룡 알. 돌처럼 단단해졌어요'},
  {id:'harubang',n:'작은 돌하르방',i:'🗿',t:2,reg:['jeju'],d:'까만 현무암으로 깎은 손바닥만 한 돌하르방. 제주에서는 마을 입구를 지켜 주는 할아버지예요'},
  {id:'tewak',n:'해녀의 테왁',i:'🟠',t:3,reg:['jeju'],d:'해녀가 바다에서 붙잡고 쉬는 주황빛 둥근 뜨개. 예전에는 박을 말려서 만들었대요'},
  {id:'gatortooth',n:'앨리게이터 이빨',i:'🦷',t:2,reg:['glades'],d:'물가 진흙에서 주운 앨리게이터 이빨. 앨리게이터는 평생 이빨이 3천 개 넘게 새로 난대요'},
  {id:'pinkfeather',n:'분홍 저어새 깃털',i:'🪶',t:3,reg:['glades'],d:'붉은저어새가 떨어뜨린 분홍 깃털. 먹이 속 색소 때문에 분홍빛이 돼요'},
  {id:'bamboocup',n:'대나무 물통',i:'🎋',t:2,reg:['sichuan'],d:'굵은 대나무 한 마디를 잘라 만든 물통. 마디가 막혀 있어서 물이 새지 않아요'},
  {id:'pandabamboo',n:'판다가 남긴 대나무',i:'🎍',t:3,reg:['sichuan'],d:'판다가 껍질만 쏙 벗겨 먹고 남긴 대나무 줄기. 판다는 하루에 열 시간 넘게 대나무를 먹어요'},
  {id:'cowbell',n:'소방울',i:'🔔',t:2,reg:['alps'],d:'알프스 풀밭의 소들이 목에 달고 다니는 커다란 방울. 소리가 멀리까지 울려서 소를 잃어버리지 않아요'},
  {id:'edelweiss',n:'말린 에델바이스',i:'🤍',t:3,reg:['alps'],d:'높은 산 바위틈에 피는 솜털 덮인 하얀 별 모양 꽃. 털이 추위와 센 햇빛을 막아 줘요'},
  {id:'peafeather',n:'공작 깃털',i:'🪶',t:3,reg:['india'],d:'공작 수컷이 털갈이 때 떨어뜨린 긴 꼬리 깃털. 끝에 파랗고 초록빛 나는 눈알 무늬가 있어요'},
  {id:'mangoseed',n:'망고 씨앗',i:'🥭',t:2,reg:['india'],d:'인도 사람들이 가장 사랑하는 과일 망고의 큰 씨앗. 땅에 심으면 아주 커다란 망고나무로 자라요'},
  {id:'quetzalfeather',n:'케찰 꼬리 깃털',i:'🪶',t:4,reg:['costarica'],d:'케찰 수컷이 떨어뜨린 긴 초록 꼬리 깃털. 빛에 따라 초록에서 파랑으로 색이 바뀌어 보여요'},
  {id:'oxcart',n:'작은 색칠 소달구지',i:'🛞',t:2,reg:['costarica'],d:'코스타리카 사람들이 알록달록 꽃무늬로 칠하는 소달구지를 손바닥만 하게 만든 장난감. 바퀴가 진짜로 굴러가요'},
  {id:'parrotfeather',n:'회색앵무의 빨간 꼬리깃',i:'🪶',t:3,reg:['congo'],d:'회색앵무가 떨어뜨린 새빨간 꼬리 깃털. 회색 몸에서 꼬리만 이렇게 빨개요'},
  {id:'kolanut',n:'콜라나무 열매',i:'🌰',t:2,reg:['congo'],d:'콩고 숲에서 자라는 콜라나무의 열매. 옛날에는 손님이 오면 반갑다는 뜻으로 나눠 먹었대요'},
  {id:'flowerlei',n:'플루메리아 꽃목걸이 레이',i:'🌺',t:2,reg:['hawaii'],d:'하와이에서 반가운 손님 목에 걸어 주는 꽃목걸이. 알로하, 환영한다는 뜻이에요'},
  {id:'olivinesand',n:'초록 모래 유리병',i:'🫙',t:3,reg:['hawaii'],d:'화산에서 나온 초록 보석 감람석이 부서져 생긴 반짝이는 초록 모래. 세상에 몇 곳 없는 귀한 해변 모래예요'},
  {id:'calafateberry',n:'칼라파테 열매 한 줌',i:'🫐',t:2,reg:['patagonia'],d:'파타고니아의 가시덤불에 열리는 보라색 열매. 이 열매를 먹은 사람은 꼭 다시 파타고니아로 돌아온다는 이야기가 있어요'},
  {id:'glacierice',n:'파란 빙하 얼음 조각',i:'🧊',t:3,reg:['patagonia'],d:'수천 년 동안 눈이 눌려 만들어진 빙하 얼음. 공기 방울이 빠져나가서 하늘처럼 파랗게 보여요'},
  {id:'silverfern',n:'은빛 고사리 잎',i:'🌿',t:2,reg:['newzealand'],d:'잎 뒷면이 은빛으로 빛나는 고사리. 옛날 마오리 사람들은 밤에 이 잎을 뒤집어 놓고 달빛에 반짝이는 길을 따라 숲을 걸었대요'},
  {id:'pounamu',n:'초록 비취돌 포우나무',i:'💚',t:3,reg:['newzealand'],d:'남알프스 강에서 찾는 깊은 초록빛 비취돌. 마오리 사람들이 소중한 사람에게 선물하는 보물이에요'},
  {id:'pinksand',n:'분홍 모래 한 병',i:'🏝️',t:2,reg:['komodo'],d:'코모도 섬 바닷가의 분홍빛 모래. 빨간 산호 조각이 하얀 모래에 섞여서 분홍색으로 보인대요'},
  {id:'seapearl',n:'남쪽 바다 진주',i:'🦪',t:3,reg:['komodo'],d:'맑은 남쪽 바다 조개 속에서 아주 오랫동안 자란 은빛 진주. 햇빛에 비추면 무지개 빛이 돌아요'},
  {id:'lavsachet',n:'라벤더 향주머니',i:'💜',t:2,reg:['hokkaido'],d:'홋카이도 라벤더 밭에서 딴 꽃을 말려 담은 작은 주머니. 베개 옆에 두면 잠이 솔솔 온대요'},
  {id:'marimo',n:'동글동글 마리모',i:'🟢',t:3,reg:['hokkaido'],d:'홋카이도 호수 바닥에서 천천히 굴러다니며 자란 동그란 초록 물풀 공. 수백 년을 사는 것도 있대요'},
  {id:'starbit',n:'별 조각',i:'⭐',t:3,anom:1,d:'이상 공간 땅속에서만 반짝여요'},
  {id:'fairydust',n:'요정 가루 병',i:'🧪',t:4,anom:1,d:'흔들면 반짝이가 춤을 춰요'},
  {id:'rainbowgem',n:'무지개 수정',i:'💎',t:4,anom:1,d:'빛을 받으면 일곱 빛깔로 갈라져요'},
  {id:'dragonegg',n:'용의 알',i:'🥚',t:5,anom:1,d:'따뜻해요… 안에서 뭔가 꼼지락!'}];
const TRI137={};TR137.forEach(x=>TRI137[x.id]=x);
const TRW137=[0,52,28,13,5.5,1.5];
const TRSET137=[null,{c:300,s:5},{c:600,s:10},{c:1000,s:20},{c:1600,s:30},{c:3000,s:60}];
const trHave=()=>TR137.filter(x=>(save.dig.tr[x.id]|0)>0).length;
function trPool(){const an=!!ANOM.on,rid=REG&&REG.id;return TR137.filter(x=>an?(x.anom||!x.reg):(!x.anom&&(!x.reg||x.reg.includes(rid))));}
/* 등급을 먼저 고르고, 그 등급 안에서는 아직 없는 보물·이 지역 보물을 조금 더 자주 */
function trRoll(s){const g=save.dig,pool=trPool(),lv=shovelLv();const w=TRW137.slice();
  if(s&&s.special){w[1]*=0.55;w[3]*=1.6;w[4]*=1.8;w[5]*=2;}if(lv>=3){w[3]*=1.25;w[4]*=1.3;w[5]*=1.3;}if(ANOM.on){w[4]*=1.5;w[5]*=1.5;}
  const pity=(g.pity|0)>=14;if(pity){w[1]=0;w[2]=0;}
  for(let t=1;t<=5;t++)if(!pool.some(x=>x.t===t))w[t]=0;
  let t=1;if(V137.force&&V137.force.t)t=V137.force.t;else{const tot=w.reduce((a,b)=>a+b,0);let r=Math.random()*tot;for(t=1;t<5;t++){r-=w[t];if(r<0)break;}}
  let list=pool.filter(x=>x.t===t);if(!list.length)list=pool.filter(x=>x.t===1);
  if(V137.force&&V137.force.id&&TRI137[V137.force.id])list=[TRI137[V137.force.id]];
  const ww=x=>((g.tr[x.id]|0)?1:2.2)*(x.reg||x.anom?1.5:1);const tot=list.reduce((a,x)=>a+ww(x),0);let r=Math.random()*tot,it=list[0];for(const x of list){r-=ww(x);if(r<0){it=x;break;}}
  g.pity=it.t>=3?0:(g.pity|0)+1;return {it,pity};}
/* ---- 파기 결과: 빈 굴·반짝이 자리에 보물 ---- */
{const _dd137=digDone;digDone=function(s){_dd137(s);try{const V=UND.view;if(!V)return;if(V137.force){V.id=null;V.id2=null;V.deepMiss=false;}else if(V.id||V.deepMiss)return;
  const p=V137.force?1:V.loot?0.5:0.75;if(Math.random()>=p)return;
  const {it,pity}=trRoll(s),g=save.dig,had=g.tr[it.id]|0;g.tr[it.id]=had+1;V137.n++;
  let set=null;const all=TR137.filter(x=>x.t===it.t);if(!had&&!(g.trs&(1<<it.t))&&all.every(x=>(g.tr[x.id]|0)>0)){g.trs|=(1<<it.t);set=TRSET137[it.t];addCur(set.c,set.s);}
  const dup=had?it.t*10:0;if(dup)addCur(dup,0);persist();
  const steps=it.t-1,open=1.0+steps*0.6+0.5;
  Object.assign(V,{loot:false,tr:it,isNew:!had,dup,set,pity,open,dur:open+1.15,shown:1,sh:0,popped:false});V137.last={id:it.id,t:it.t,isNew:!had,pity};}
  catch(e){err137(e);}};}
const RAYS137=Array.from({length:14},(_,i)=>i/14*6.283);
function trDraw(V){const cv=$('#digC'),g=cv.getContext('2d'),W2=cv.width,H=cv.height,t=V.t,it=V.tr,an=ANOM.on;
  const shown=1+trStep(V),col=TIERS[shown].col;
  const bg=g.createRadialGradient(W2/2,H*0.48,10,W2/2,H*0.48,W2*0.7);bg.addColorStop(0,an?'#3a2060':'#3a2614');bg.addColorStop(1,an?'#140a24':'#140c06');g.fillStyle=bg;g.fillRect(0,0,W2,H);
  g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<30;i++){g.beginPath();g.arc((i*97)%W2,(i*53)%H,2+(i%3),0,7);g.fill();}
  const cx=W2/2,cy=H*0.47;
  if(t<V.open){const rise=Math.min(1,t/0.7),y=H+30-(H+30-cy)*(1-Math.pow(1-rise,3));
    const k=Math.max(0,(t-0.7)/(V.open-0.7)),amp=(1.5+k*6)*(t>0.7?1:0.3),sx=Math.sin(t*47)*amp,sy=Math.cos(t*39)*amp*0.5;
    const glow=0.25+k*0.75;const rg=g.createRadialGradient(cx,y,8,cx,y,90+k*40);rg.addColorStop(0,col);rg.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=glow*0.8;g.fillStyle=rg;g.fillRect(0,0,W2,H);g.globalAlpha=1;
    g.save();g.translate(cx+sx,y+sy);g.fillStyle=an?'#6a4a9a':'#7a5636';g.beginPath();g.ellipse(0,0,46,38,0,0,7);g.fill();
    g.fillStyle=an?'#8a6aba':'#94704a';g.beginPath();g.ellipse(-12,-12,20,13,-0.4,0,7);g.fill();g.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<6;i++){g.beginPath();g.arc(Math.cos(i*1.7)*26,Math.sin(i*2.3)*20,3+(i%3),0,7);g.fill();}
    g.strokeStyle=col;g.lineWidth=2+k*3;g.shadowColor=col;g.shadowBlur=8+k*16;g.lineCap='round';const cr=Math.min(5,1+Math.floor(k*5));
    for(let c=0;c<cr;c++){const a=c*1.3+0.4;g.beginPath();g.moveTo(Math.cos(a)*8,Math.sin(a)*6);g.lineTo(Math.cos(a+0.25)*24,Math.sin(a+0.25)*18);g.lineTo(Math.cos(a-0.1)*40,Math.sin(a-0.1)*32);g.stroke();}
    g.restore();g.shadowBlur=0;}
  else{const q=t-V.open,f=Math.max(0,1-q*2.2);g.save();g.translate(cx,cy);g.rotate(q*0.6);g.fillStyle=col;g.globalAlpha=0.35+0.25*Math.sin(q*6);
    for(const a of RAYS137){g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a-0.09)*W2,Math.sin(a-0.09)*W2);g.lineTo(Math.cos(a+0.09)*W2,Math.sin(a+0.09)*W2);g.fill();}g.restore();g.globalAlpha=1;
    if(f>0){g.fillStyle=`rgba(255,255,255,${f})`;g.fillRect(0,0,W2,H);}
    const sc=Math.min(1,q*4)*(1+0.15*Math.max(0,1-q*3));g.save();g.translate(cx,cy-6);g.scale(sc,sc);g.font='64px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(it.i,0,0);g.restore();
    for(let i=0;i<10;i++){const a=i*0.63+q*2,r=40+q*80;g.fillStyle=col;g.globalAlpha=Math.max(0,1-q);g.beginPath();g.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r*0.6,3,0,7);g.fill();}g.globalAlpha=1;}
  g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,H-30,W2,30);g.fillStyle='#fff';g.font="16px Jua, sans-serif";g.textAlign='center';g.textBaseline='middle';
  const lvTxt=TIERS[shown].n;
  g.fillText(t<0.7?'흙덩이가 올라와요…':t<V.open?(shown>1?`빛이 바뀌었어요! ${lvTxt}…?`:'두근두근… 무슨 빛일까?'):`${TIERS[it.t].n} 보물! ${it.n}`,W2/2,H-15);
  V.shown=shown;}
{const _dw137=digDraw;digDraw=function(V){if(!V.tr)return _dw137(V);try{trTick(V);trDraw(V);}catch(e){err137(e);}};}
/* 등급이 한 칸 오를 때마다 소리·떨림, 열릴 때 등급별 소리 */
const NOTE137=[0,523,587,659,784,880,988,1175,1319];
const trStep=V=>V.t<1.0?0:Math.min(V.tr.t-1,Math.floor((V.t-1.0)/0.6)+1);
function trTick(V){const t=V.t,st=trStep(V);
  if(t>=0.75&&t<V.open&&Math.floor(t/0.22)!==V.knk){V.knk=Math.floor(t/0.22);try{noise(0.05,700,0.07,'bandpass',300);}catch(e){}}
  while(V.sh<st){V.sh++;try{tone(NOTE137[V.sh+1],0,0.18,'triangle',0.16);tone(NOTE137[V.sh+2],0.06,0.22,'sine',0.12);vib(20+V.sh*10);}catch(e){}}
  if(!V.popped&&t>=V.open){V.popped=true;trPop(V);}}
function trPop(V){const it=V.tr,s=V.s,T5=it.t;try{noise(0.25,1800,0.18,'highpass',600);const base=[0,392,440,523,587,659][T5];
  for(let i=0;i<=T5;i++)tone(base*[1,1.25,1.5,2,2.5,3][i],i*0.08,0.35+(i===T5?0.5:0),'triangle',0.15);if(T5>=4){tone(base*2,0.5,0.9,'sine',0.12);tone(base*3,0.6,0.9,'sine',0.08);}
  vib(T5>=4?[40,40,80,40,120]:30+T5*15);if(T5>=4)shake=Math.max(shake,0.12);
  cBurst('spark',_cv.set(s.x,s.y+0.3,s.z),10+T5*8,0.6+T5*0.2);if(T5>=3)trBeam(s,T5);}catch(e){err137(e);}}
function trBeam(s,t5){const col=new T.Color(TIERS[t5].col);const m=new T.Mesh(new T.CylinderGeometry(0.22+t5*0.05,0.4+t5*0.06,7,18,1,true).translate(0,3.5,0),new T.MeshBasicMaterial({color:col,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
  m.position.set(s.x,s.y,s.z);m.renderOrder=6;world.add(m);V137.beams.push({m,t:0,life:2.2+t5*0.3});}
/* ---- 보물 카드 ---- */
{const st=document.createElement('style');st.textContent=`#tr137{position:fixed;left:50%;top:calc(70px + var(--safe-area-inset-top,env(safe-area-inset-top)));transform:translateX(-50%) scale(.6);opacity:0;z-index:8;display:none;width:min(360px,88vw);box-sizing:border-box;background:#fffdf6;border:4px solid var(--tc,#888);border-radius:20px;padding:10px 14px;box-shadow:0 10px 28px #0007,0 0 24px var(--tc,#888);transition:transform .25s cubic-bezier(.3,1.6,.5,1),opacity .2s;font-family:'Jua',sans-serif;color:#3a2a1a;pointer-events:none}
#tr137.on{display:flex;gap:12px;align-items:center}#tr137.show{transform:translateX(-50%) scale(1);opacity:1}
#tr137 .ic{font-size:48px;line-height:1;width:64px;height:64px;display:flex;align-items:center;justify-content:center;border-radius:16px;background:var(--tb,#eee);flex:none}
#tr137 .tx{min-width:0;flex:1}#tr137 b{font-size:19px;font-weight:normal;display:block}#tr137 .rk{display:inline-block;background:var(--tc);color:#fff;border-radius:10px;padding:1px 8px;font-size:13px;margin-top:2px}
#tr137 .nw{display:inline-block;background:#ff4a6a;color:#fff;border-radius:10px;padding:1px 7px;font-size:13px;margin-left:4px;animation:nw137 .6s ease-in-out infinite alternate}@keyframes nw137{to{transform:scale(1.15)}}
#tr137 small{display:block;font:12px/1.35 sans-serif;color:#6a5a4a;margin-top:3px}#tr137 .cnt{color:#9a6a3a;font-family:'Jua',sans-serif;font-size:13px}
#tr137.t5{background:linear-gradient(135deg,#fff8d8,#ffe9a8)}#tr137.t4{background:linear-gradient(135deg,#fbf3ff,#efdcff)}
@media (max-height:440px){#tr137{top:calc(10px + var(--safe-area-inset-top,env(safe-area-inset-top)));padding:6px 10px}#tr137 .ic{font-size:36px;width:48px;height:48px}#tr137 b{font-size:16px}}
.trBox{grid-column:1/-1;background:linear-gradient(135deg,#3a2a5a,#8a5ab0);color:#fff;border-radius:16px;padding:10px 14px;font:14px/1.45 'Jua',sans-serif;margin:14px 0 8px}.trBox small{display:block;font:12px/1.4 sans-serif;opacity:.9;margin-top:4px}
.trG{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}.trC{border-radius:14px;background:#fff;border:3px solid var(--tc);padding:6px 4px;text-align:center;font:12px/1.3 'Jua',sans-serif;color:#4a3a2a;min-height:96px;box-sizing:border-box}
.trC .e{font-size:34px;line-height:1.2;display:block}.trC.no .e{filter:brightness(0) opacity(.25)}.trC.no{background:#f3efe8;color:#9a8a7a}.trC .n{display:block;margin-top:2px}.trC .k{display:block;color:var(--tc);font-size:11px}
.trTi{grid-column:1/-1;font:14px 'Jua',sans-serif;color:var(--tc);margin:8px 0 2px}.tr137b{font:13px/1.4 'Jua',sans-serif;color:#6a4422;background:#f6ecdc;border-radius:12px;padding:6px 10px;margin:0 0 6px}`;document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend','<div id="tr137" role="status"><div class="ic"></div><div class="tx"></div></div>');
}
/* 카드는 잠깐 뜨는 알림이에요(누르지 않고 아래 버튼도 안 막음). 알림처럼 HUD 겹침 검사에서 빼요 */
{const _he138=hudEls1220;hudEls1220=function(){return _he138().filter(o=>o.e.id!=='tr137');};}
function trCard(V){const it=V.tr,el=$('#tr137'),T5=TIERS[it.t];el.style.setProperty('--tc',T5.col);el.style.setProperty('--tb',T5.bg);el.className='on t'+it.t;
  el.querySelector('.ic').textContent=it.i;
  el.querySelector('.tx').innerHTML=`<b>${it.n}</b><span class="rk">${T5.n}</span>${V.isNew?'<span class="nw">NEW</span>':''}<small>${it.d}</small><small class="cnt">💎 보물 상자 ${trHave()}/${TR137.length}${V.dup?` · 또 나와서 🪙 ${V.dup}`:''}${V.set?` · ${T5.n} 보물 다 모음! 🪙 ${V.set.c} ✨ ${V.set.s}`:''}</small>`;
  void el.offsetWidth;el.classList.add('show');V137.card={r0:performance.now(),ms:(V.set?5.5:it.t>=4?4.6:3.6)*1000};if(V.set)tip('trset'+it.t,`${T5.n} 보물을 모두 모았어요! 선물로 🪙 ${V.set.c} 코인과 ✨ 별가루 ${V.set.s}개를 받았어요`);
  if(V.isNew&&trHave()===1)tip('tr1','처음 찾은 보물이에요! 도감 → ⛏️ 땅속 아래 \'보물 상자\'에 모여요. 흙 둔덕은 시간이 지나면 다시 생겨요');}
function trCardHide(){const el=$('#tr137');el.classList.remove('show');V137.card=null;setTimeout(()=>{if(!V137.card)el.classList.remove('on');},250);}
{const _dr137=digReveal;digReveal=function(V){if(!V.tr)return _dr137(V);$('#digV').classList.remove('on');try{trCard(V);achSoon();}catch(e){err137(e);}};}
/* ---- 매 프레임: 빛기둥·카드 시간 ---- */
function tr137Frame(dt){for(let i=V137.beams.length-1;i>=0;i--){const b=V137.beams[i];b.t+=dt;const k=b.t/b.life;b.m.material.opacity=Math.min(1,b.t*4)*Math.max(0,1-k)*0.55;b.m.rotation.y+=dt*0.8;b.m.scale.x=b.m.scale.z=1+Math.sin(b.t*6)*0.06;
    if(k>=1){world.remove(b.m);b.m.geometry.dispose();b.m.material.dispose();V137.beams.splice(i,1);}}
  if(V137.card&&performance.now()-V137.card.r0>V137.card.ms)trCardHide();}
{const _ux137=uxFrame;uxFrame=function(dt){_ux137(dt);try{tr137Frame(dt);}catch(e){err137(e);}};}
{const _br137=buildRegion;buildRegion=function(id,arrive){for(const b of V137.beams){world.remove(b.m);b.m.geometry.dispose();b.m.material.dispose();}V137.beams.length=0;return _br137(id,arrive);};}
/* ---- 도감 땅속 탭: 보물 상자 ---- */
function trBoxHTML(){const g=save.dig;let h=`<div class="trBox">💎 보물 상자 ${trHave()}/${TR137.length}<small>흙 둔덕을 파면 친구 대신 흙덩이가 올라올 때가 있어요. 빛 색이 바뀔수록 귀한 보물! 반짝이는 둔덕·이상 공간·황금 삽이면 귀한 보물이 더 잘 나와요. 등급 하나를 다 모으면 선물을 받아요.</small></div>`;
  for(let t=1;t<=5;t++){const L=TR137.filter(x=>x.t===t),T5=TIERS[t],n=L.filter(x=>(g.tr[x.id]|0)>0).length;
    h+=`<div class="trTi" style="--tc:${T5.col}">${T5.n} ${n}/${L.length}${g.trs&(1<<t)?' · 선물 받음 🎁':` · 다 모으면 🪙${TRSET137[t].c} ✨${TRSET137[t].s}`}</div><div class="trG">`;
    for(const x of L){const k=g.tr[x.id]|0,where=x.anom?'이상 공간':x.reg?x.reg.map(r=>REGIONS[r]?REGIONS[r].name:r).join('·'):'';
      h+=`<div class="trC${k?'':' no'}" style="--tc:${T5.col}" data-tr="${x.id}"><span class="e">${x.i}</span><span class="n">${k?x.n:'???'}</span><span class="k">${k?k+'개':where?where+'에서':'어디서나'}</span></div>`;}h+='</div>';}
  return h;}
{const _ru137=renderUnderDex;renderUnderDex=function(){_ru137();try{const gd=$('#dGrid');gd.insertAdjacentHTML('beforeend',trBoxHTML());
  $('#dStat').textContent+=` · 보물 ${trHave()}/${TR137.length}`;}catch(e){err137(e);}};}
{const _rb137=renderBag;renderBag=function(){_rb137();try{const shop=bagP.querySelector('.bagShop');if(shop)shop.insertAdjacentHTML('beforebegin',`<div class="tr137b">💎 보물 상자 ${trHave()}/${TR137.length} · 도감 ⛏️ 땅속 탭에서 봐요</div>`);}catch(e){err137(e);}};}
/* ---- 업적(게임 안 코인·별가루) ---- */
A13('tr1',3,'첫 보물','땅속에서 보물 처음 찾기',()=>trHave(),1,{c:150,s:3});
A13('tr10',3,'보물 사냥꾼','보물 10가지 모으기',()=>trHave(),10,{c:600,s:15});
A13('trlg',3,'전설의 삽','전설 보물 찾기',()=>TR137.filter(x=>x.t===5&&(save.dig.tr[x.id]|0)>0).length,1,{c:1200,s:30},'전설의 삽');
A13('trall',3,'보물 박사',`보물 ${TR137.length}가지 모두 모으기`,()=>trHave(),TR137.length,{c:4000,s:80},'보물 박사');
if(window.__dbg)Object.assign(window.__dbg,{V137,TR137,trRoll,trPool,trHave,trCard,trCardHide,digDone:s=>digDone(s),UND});
