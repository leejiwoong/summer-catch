/* ================= v1.41.0 무지개 호수 물속 친구: 신비한 세계 연못·개울에 사는 신비한 물속 친구 5종 =================
   지웅님 피드백(통화): "신비한 세계에도 물속 동물".
   1) 신비한 세계의 연못(무지개 호수)과 개울 깊은 곳에는 현실 물고기 대신 신비한 물속 친구가 살아요.
      무지개 원반고기(★2) · 진주 조개(★1, 바닥) · 별빛 다슬기(★2, 바닥, 밤에 많아요) · 달빛 피라루쿠(★3) · 물빛 용(★4, 아주 드물어요).
   2) 잡는 방법은 다른 물속 친구와 같아요: 깊은 물에 들어가 ⬇️ 잠수 → 뜰채. 빛나는 친구는 물속에서 은은하게 빛나요.
   3) 호숫가에 가면 처음 한 번 알려 줘요. 물속에 빛 방울이 올라와요(어디에 친구가 있는지 보이게).
   4) 도감: 신비한 친구 13종(그림 5장 추가), 업적 '무지개 호수 탐험가'(5종 모두).
   저장: 새 칸 없음(도감은 기존 save.dex, 저장 v13 그대로). */
const FW141={err:null,made:0,tip:0,bub:[],bt:0};
function err141(e){if(!FW141.err){FW141.err=String(e&&e.stack||e).slice(0,600);console.warn('v141',e);}}
const FW141_SP=[
  {t:'discus',id:'prismdiscus',name:'무지개 원반고기',grp:3,tier:2,min:14,max:22,speed:0.32,catch:.6,ds:.035,mx:.55,glow:0xffd8f8,glowS:1.2,
    fact:'몸의 줄무늬가 보는 방향에 따라 무지개색으로 바뀌어요. 무지개 다리 아래 물에서 햇빛을 모아 반짝인대요.',hint:'신비한 세계 · 무지개 호수와 개울 깊은 곳 (잠수 + 뜰채)'},
  {t:'mussel',id:'pearlclam',name:'진주 조개',grp:0,tier:1,min:8,max:12,bot:1,
    fact:'입을 살짝 벌리면 안에서 동그란 진주가 빛나요. 물을 깨끗하게 걸러서 호수를 맑게 지켜 줘요.',hint:'신비한 세계 · 무지개 호수 바닥 (잠수 + 뜰채)'},
  {t:'wsnail',id:'starsnail',name:'별빛 다슬기',grp:0,tier:2,min:3,max:5,bot:1,night:1,glow:0xe8d8ff,glowS:0.8,
    fact:'보랏빛 껍데기에 작은 별이 콕콕 박혀 있어요. 밤이 되면 별이 더 밝게 빛나서 물속이 별하늘처럼 보여요.',hint:'신비한 세계 · 물 바닥 돌 (밤에 많아요)'},
  {t:'arapaima',id:'moonarapaima',name:'달빛 피라루쿠',grp:3,tier:3,min:110,max:200,speed:0.36,catch:.38,
    fact:'은빛 비늘이 달빛을 받아 하얗게 빛나는 큰 물고기예요. 꼬리는 금빛이고, 천천히 호수를 돌며 지켜요.',hint:'신비한 세계 · 무지개 호수 깊은 곳 (잠수 + 뜰채)'},
  {t:'eel',id:'waterdragon',name:'물빛 용',grp:3,tier:4,min:60,max:110,speed:0.42,catch:.32,glow:0x9cf8ff,glowS:1.8,
    fact:'작은 뿔과 긴 수염이 있는 물속 용이에요. 물결처럼 몸을 흔들며 헤엄치고, 지나간 자리에 빛 방울이 남아요.',hint:'신비한 세계 · 무지개 호수 깊은 곳 (아주 드물어요)'}];
const FW141_ASP={prismdiscus:1.026,pearlclam:2.151,starsnail:2.547,moonarapaima:3.303,waterdragon:3.793};
for(const d of FW141_SP){const T0=SPI[d.t];if(!T0)continue;const s=Object.assign({},T0,d,{reg:'rift',rift:1,myth:1,deep:1,time:'any',mode:'swim',model:'fish',zones:['deep'],n:0});
  delete s.t;delete s.rare;delete s.idx;s._rt=0;if(!d.night)delete s.night;SPI[s.id]=s;MYTH_SP.push(d);MYTH.push(s);FIELD_ART[s.id]=FW141_ASP[s.id];FA_SIDE.add(s.id);}
try{regMassC.rift=[...RIFT,...MYTH].reduce((a,x)=>a+spMass(x),0);}catch(e){}
if(ACH_BY.mythall){ACH_BY.mythall.d='신비한 친구 '+MYTH.length+'종 모두 만나기';ACH_BY.mythall.g=MYTH.length;}
const FW141_IDS=FW141_SP.map(d=>d.id);
const fw141Dex=()=>FW141_IDS.filter(id=>save.dex[id]).length;
/* 신비한 세계에서는 물속 뽑기 표를 신비한 물속 친구 표로 바꿔요(현실 지역 표·비밀 웅덩이 표 대신) */
const FDEEP141=[['prismdiscus',30],['pearlclam',26],['starsnail',22,'n'],['moonarapaima',12],['waterdragon',5]];
{const _dr141=deepRoll;deepRoll=function(list){return _dr141(FAIRY.on?FDEEP141:list);};}
/* 빛나는 친구는 물속에서도 빛나요 */
function fw141Glow(c){const sp=c.sp;if(!sp||!sp.glow||c.glow)return;
  const m=FGLOW[sp.id]||(FGLOW[sp.id]=shared(new T.SpriteMaterial({map:glowTex,color:sp.glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0.55})));
  const g=new T.Sprite(m);g.scale.setScalar(sp.glowS||1.2);g.position.set(0,0.15,0);c.mesh.add(g);c.glow=g;}
{const _ds141=deepSpawn;deepSpawn=function(){const n0=DP.list.length;_ds141();if(!FAIRY.on)return;
  try{for(let i=n0;i<DP.list.length;i++){const c=DP.list[i];if(c&&c.sp&&c.sp.myth){FW141.made++;fw141Glow(c);}}}catch(e){err141(e);}};}
/* 빛 방울: 신비한 물속 친구 자리에서 물 위로 작은 방울이 올라와요(물가에서도 친구가 있는 곳이 보여요) */
const FW141_BM=new T.MeshBasicMaterial({color:0xe8f6ff,transparent:true,opacity:0.7,depthWrite:false,blending:T.AdditiveBlending});
const FW141_BG=new T.SphereGeometry(0.06,6,4);
function fw141Frame(dt){if(!FAIRY.on){if(FW141.bub.length){for(const b of FW141.bub)world.remove(b.m);FW141.bub.length=0;}return;}
  FW141.bt-=dt;if(FW141.bt<=0){FW141.bt=0.35;
    for(const c of DP.list){if(c.gone||!c.sp||!c.sp.myth||c.dist>30||FW141.bub.length>40)continue;if(Math.random()<0.55)continue;
      const m=new T.Mesh(FW141_BG,FW141_BM);m.position.set(c.pos.x+R(-0.3,0.3),c.pos.y+0.2,c.pos.z+R(-0.3,0.3));const s=R(0.6,1.4);m.scale.setScalar(s);world.add(m);FW141.bub.push({m,v:R(0.5,0.9)});}}
  for(let i=FW141.bub.length-1;i>=0;i--){const b=FW141.bub[i];b.m.position.y+=b.v*dt;b.m.position.x+=Math.sin(now*3+i)*0.05*dt;
    if(b.m.position.y>=WATER_Y){world.remove(b.m);FW141.bub.splice(i,1);try{if(Math.random()<0.3)splash({x:b.m.position.x,z:b.m.position.z},0.25);}catch(e){}}}
  if(!FW141.tip&&!save.tips.fw141&&DP.pools.some(p=>Math.hypot(p.x-player.x,p.z-player.z)<p.r+6)){FW141.tip=1;
    tip('fw141','💧 신비한 세계 물속에는 신비한 물속 친구가 살아요! 빛 방울이 올라오는 깊은 물에 들어가 ⬇️ 잠수해서 뜰채로 잡아 봐요');}}
{const _ux141=uxFrame;uxFrame=function(dt){_ux141(dt);try{fw141Frame(dt);}catch(e){err141(e);}};}
{const _br141=buildRegion;buildRegion=function(id,arrive){for(const b of FW141.bub)world.remove(b.m);FW141.bub.length=0;FW141.tip=0;return _br141(id,arrive);};}
A13('fwater',3,'무지개 호수 탐험가','신비한 세계 물속 친구 '+FW141_IDS.length+'종 모두 만나기',()=>fw141Dex(),FW141_IDS.length,{c:1500,s:30},'호수 탐험가');
if(window.__dbg)Object.assign(window.__dbg,{FW141,FDEEP141,FW141_IDS,fw141Dex,ACH_BY,DEEP_T,deepSpawn:()=>deepSpawn(),DP});
