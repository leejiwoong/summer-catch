/* ================= v1.59.0 밤 불빛 채집 =================
   곤충 학자들이 밤에 하는 '등화 채집'을 해 봐요. 장비점 '아이템' 탭의 💡 불빛 채집 세트(🪙900, 한 번 사면 계속 써요).
   - 밤에 가방에서 '펴기'를 누르면 눈앞 3m쯤에 흰 천과 등불을 세워요. 밤 곤충이 하나둘 불빛을 따라 날아와
     천에 붙거나(장수풍뎅이·사슴벌레) 등불 둘레를 맴돌아요(나방). 천에는 한 번에 5마리까지 모여요.
   - 새 친구: 긴꼬리산누에나방(한국 ★★★). 옥색 날개에 긴 꼬리, 불빛 채집 천에서만 만나요. 반짝이는 노란빛.
   - 불빛에 모이는 밤 곤충이 사는 곳에서만 펼 수 있어요(한국 시골·아마존·마다가스카르·보르네오·제주도).
     아침이 되거나, 다른 지역으로 가거나, 멀리(60m) 가면 저절로 접혀요. 가방에서 '접기'로 바로 접어도 돼요.
   - 업적 2개: 등불 채집가(천 펴기 1번), 옥색 요정(긴꼬리산누에나방 만나기).
   - 저장: 산 것은 save.gear.own.lamp, 편 횟수는 save.trk.lamp. 새 칸을 채우기만 해서 저장 v13 그대로. */
const LAMP159={on:false,g:null,pos:null,lant:null,n:null,r:null,yaw:0,t:0,next:0,reg:null,spawned:0,sets:0,err:null,cs:[]};
function err159(e){if(!LAMP159.err){LAMP159.err=String(e&&e.stack||e).slice(0,1200);console.warn('v159',e);}}
const LAMP_ITEM={n:'불빛 채집 세트',i:'💡',c:900,d:'밤에 흰 천과 등불을 세우면 장수풍뎅이·사슴벌레·나방이 불빛을 따라 모여요'};
try{Object.assign(FIELD_ART,{actias:1.045,actias__rare:1.045});}catch(e){err159(e);}
const lampOwn159=()=>!!(save.gear&&save.gear.own&&save.gear.own.lamp);
const lampN159=()=>((save.trk||{}).lamp|0);
/* 불빛에 모이는 친구: 이 지역의 밤 곤충 중 천에 붙거나 날아오는 친구(반딧불이는 물가를 좋아해서 빼요) */
function lampCands159(){return SPECIES.filter(s=>s.reg===REG.id&&s.grp===0&&s.time==='night'&&(s.mode==='perch'||s.mode==='fly')&&s.id!=='firefly');}
function lampWhy159(){if(paused())return '창을 닫고 펴요';if(fainted)return '잠깐 쉬는 중이에요';if(typeof RIDE!=='undefined'&&RIDE.on)return '탈것에서 내려서 펴요';
  if(typeof SW!=='undefined'&&SW.under)return '물속에서는 펼 수 없어요';if(typeof HOME!=='undefined'&&HOME.on)return '집 밖에서 펴요';
  if(typeof UND!=='undefined'&&(UND.act||UND.view))return '땅을 다 판 뒤에 펴요';
  if(typeof FAIRY!=='undefined'&&FAIRY.on)return '신비한 세계에서는 펼 수 없어요';if(typeof SEA!=='undefined'&&SEA.on)return '깊은 바다에서는 펼 수 없어요';
  if(!isNight)return '불빛 채집은 밤에 해요. 해가 지면 다시 펴 봐요';
  if(!lampCands159().length)return '이곳엔 불빛에 모이는 밤 곤충이 없어요. 한국 시골·제주도·보르네오에서 펴 봐요';
  return '';}
const _lv159=new T.Vector3();
function lampBuild159(){
  const g=new T.Group(),wood=new T.MeshLambertMaterial({color:0x7a5532});
  for(const s of[-1,1]){const p=new T.Mesh(new T.CylinderGeometry(0.035,0.045,2.3,8),wood);p.position.set(s*1.3,1.15,0);g.add(p);}
  const bar=new T.Mesh(new T.CylinderGeometry(0.025,0.025,2.7,8),wood);bar.rotation.z=Math.PI/2;bar.position.set(0,2.2,0);g.add(bar);
  const sg=new T.PlaneGeometry(2.5,1.75,12,6),pa=sg.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i);pa.setZ(i,-0.06*Math.cos(x/1.25*Math.PI/2)*(0.5-y/1.75));}sg.computeVertexNormals();
  const sheet=new T.Mesh(sg,new T.MeshBasicMaterial({color:0xf4f6ff,side:T.DoubleSide,fog:true}));sheet.position.set(0,1.25,0);sheet.name='sheet';g.add(sheet);
  const lant=new T.Group();lant.position.set(0,2.02,0.42);
  const cord=new T.Mesh(new T.CylinderGeometry(0.006,0.006,0.4,4),new T.MeshBasicMaterial({color:0x333333}));cord.position.set(0,0.22,-0.2);cord.rotation.x=0.8;lant.add(cord);
  const bulb=new T.Mesh(new T.CylinderGeometry(0.07,0.09,0.2,10),new T.MeshBasicMaterial({color:0xfff2c0}));lant.add(bulb);
  const cap=new T.Mesh(new T.ConeGeometry(0.12,0.08,10),new T.MeshLambertMaterial({color:0x3a3a3a}));cap.position.y=0.13;lant.add(cap);
  const gl=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xfff0b0,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0.95}));gl.scale.set(2.4,2.4,1);gl.name='glow';lant.add(gl);
  const gl2=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffe6a0,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0.32}));gl2.scale.set(7,7,1);gl2.name='glow2';lant.add(gl2);
  g.add(lant);
  const pool=new T.Mesh(new T.PlaneGeometry(6,6).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:glowTex,color:0xffe9a8,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0.35}));pool.position.set(0,0.06,0.8);g.add(pool);
  return {g,lant,sheet};}
/* 천 위의 한 점 (u: 왼쪽 -1 ~ 오른쪽 1, v: 땅에서 높이 m) */
function lampSpot159(u,v){const L=LAMP159,c=Math.cos(L.yaw),s=Math.sin(L.yaw),x=L.pos.x+c*1.15*u+s*0.05,z=L.pos.z-s*1.15*u+c*0.05;return {p:new T.Vector3(x,L.pos.y+v,z),n:L.n.clone()};}
function lampOn159(){if(!lampOwn159())return false;if(LAMP159.on){lampOff159();return false;}const w=lampWhy159();if(w){toast('💡 '+w,2.6);return false;}
  const yaw=player.yaw,fx=-Math.sin(yaw),fz=-Math.cos(yaw);let x=player.x+fx*3.2,z=player.z+fz*3.2;
  if(isWater(x,z)||Math.abs(x)>84||Math.abs(z)>84){x=player.x+fx*2;z=player.z+fz*2;if(isWater(x,z)||Math.abs(x)>84||Math.abs(z)>84){toast('💡 물 위나 너무 끝에는 펼 수 없어요. 땅 위로 가서 펴요',2.6);return false;}}
  try{const B=lampBuild159(),y=heightAt(x,z);B.g.position.set(x,y,z);B.g.rotation.y=yaw;scene.add(B.g);
    Object.assign(LAMP159,{on:true,g:B.g,lant:B.lant,pos:new T.Vector3(x,y,z),n:new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)),yaw,t:0,next:3.5,reg:REG.id,spawned:0,cs:[]});
    save.trk=save.trk||{n:0,sp:{}};save.trk.lamp=lampN159()+1;persist();LAMP159.sets++;try{bagP.classList.remove('open');resetInput();}catch(e){}
    sfx('ok');vib(15);toast('💡 흰 천에 등불을 밝혔어요! 밤 곤충은 밝은 빛을 따라 모여요. 곤충 학자들도 이렇게 "등화 채집"을 해요',4);
    try{achSoon();}catch(e){}return true;}catch(e){err159(e);return false;}}
function lampOff159(why){if(!LAMP159.on)return;LAMP159.on=false;const g=LAMP159.g;LAMP159.g=null;LAMP159.lant=null;
  try{scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});}catch(e){err159(e);}
  if(why==='dawn')toast('🌅 아침이 됐어요. 불빛 채집 천을 접었어요',2.6);else if(why==='far')toast('💡 불빛 채집 천에서 멀어져서 접었어요',2.2);else if(why!=='quiet')toast('💡 불빛 채집 천을 접었어요',2);}
function lampSpawn159(){const L=LAMP159,list=lampCands159();if(!list.length)return null;
  const alive=L.cs.filter(c=>!c.gone);L.cs=alive;if(alive.length>=5)return null;
  const wt=list.map(s=>(s.zones.includes('lamp')?3:1.4)/Math.max(1,(s.tier||1)-1));let r=Math.random()*wt.reduce((a,b)=>a+b,0),sp=list[0];for(let i=0;i<list.length;i++){r-=wt[i];if(r<=0){sp=list[i];break;}}
  if(L.spawned===0){const a=list.find(s=>s.zones.includes('lamp'));if(a)sp=a;}/* 첫 손님은 이 천에서만 만나는 친구 */
  const fly=sp.mode==='fly',spot=lampSpot159(R(-0.85,0.85),fly?R(0.9,1.8):R(0.7,1.8));
  let c=null;try{c=makeCreature(sp,spot);}catch(e){err159(e);}
  if(!c)return null;c.lamp159=1;if(fly){c.home.copy(L.lant.getWorldPosition(_lv159));newFly(c);}L.cs.push(c);L.spawned++;
  if(L.spawned===1)toast(`💡 ${save.dex[sp.id]?sp.name:'처음 보는 곤충'}${josa(save.dex[sp.id]?sp.name:'곤충','이','가')} 불빛을 보고 날아왔어요!`,2.8);
  return c;}
/* 불빛 둘레를 맴도는 나방 */
{const _nf159=newFly;newFly=function(c){if(c&&c.lamp159&&LAMP159.on&&LAMP159.lant&&!(c.flee>0)){const q=LAMP159.lant.getWorldPosition(_lv159),a=R(0,6.283),r=R(0.35,1.5),n=LAMP159.n;
    c.target.set(q.x+Math.cos(a)*r+n.x*R(0,0.8),q.y+R(-0.9,0.35),q.z+Math.sin(a)*r+n.z*R(0,0.8));const g=heightAt(c.target.x,c.target.z)+0.4;if(c.target.y<g)c.target.y=g;return;}
  return _nf159.apply(this,arguments);};}
function lampTick159(dt){const L=LAMP159;if(!L.on)return;
  if(!isNight){lampOff159('dawn');return;}
  if(!REG||REG.id!==L.reg||(typeof FAIRY!=='undefined'&&FAIRY.on)||(typeof SEA!=='undefined'&&SEA.on)){lampOff159('quiet');return;}
  if(Math.hypot(player.x-L.pos.x,player.z-L.pos.z)>60){lampOff159('far');return;}
  L.t+=dt;const now=performance.now()/1000;
  try{const gl=L.lant.getObjectByName('glow');if(gl)gl.material.opacity=0.82+0.13*Math.sin(now*9)*Math.sin(now*3.7);L.lant.rotation.z=Math.sin(now*0.9)*0.05;}catch(e){}
  if(L.t>=L.next){L.next=L.t+R(6.5,11);try{lampSpawn159();}catch(e){err159(e);}}}
/* 등불 시계: 그림 그리기와 따로 0.1초마다 돌아요(느린 기기·화면이 멈칫해도 첫 손님·아침 접기·멀어지면 접기가 늦지 않게) */
{let t159=performance.now();setInterval(()=>{const t=performance.now(),dt=Math.min(0.25,(t-t159)/1000);t159=t;try{lampTick159(dt);}catch(e){err159(e);}},100);}
document.head.insertAdjacentHTML('beforeend',`<style>.bi.lamp159 button{min-width:56px;min-height:36px;flex:none}</style>`);

/* ---- 가방 · 장비점 ---- */
{const _rb159=renderBag;renderBag=function(){_rb159.apply(this,arguments);try{if(!lampOwn159())return;
  bagP.insertAdjacentHTML('afterbegin',`<div class="bi lamp159"><span class="ic">${LAMP_ITEM.i}</span><div class="tx">${LAMP_ITEM.n}<small>${LAMP159.on?'지금 펴 있어요 · 불빛에 곤충이 모여요':'밤에 펴면 곤충이 불빛에 모여요'} · ${lampN159()}번 폈어요</small></div><button data-lamp159="1">${LAMP159.on?'접기':'펴기'}</button></div>`);}catch(e){err159(e);}};}
bagP.addEventListener('click',e=>{const b=e.target.closest('button[data-lamp159]');if(!b)return;e.stopImmediatePropagation();if(LAMP159.on){lampOff159();try{renderBag();}catch(_){}}else lampOn159();},true);
function lampRow159(){if(lampOwn159())return `<div class="gi eq lamp159"><div class="ic">${LAMP_ITEM.i}</div><div class="tx">${LAMP_ITEM.n}<small>${LAMP_ITEM.d}. 밤에 가방에서 펴요</small></div><button disabled class="eqb">갖고 있음</button></div>`;
  return `<div class="gi lamp159"><div class="ic">${LAMP_ITEM.i}</div><div class="tx">${LAMP_ITEM.n}<small>${LAMP_ITEM.d} (한 번 사면 계속 써요)</small></div><button data-lamp159b="1" ${canPay(LAMP_ITEM.c)?'':'disabled'}>${price(LAMP_ITEM.c)}</button></div>`;}
{const _rs159=renderShop;renderShop=function(){_rs159.apply(this,arguments);try{if(shopTab!=='item')return;const bd=$('#sBody');if(!bd||bd.querySelector('.lamp159'))return;bd.insertAdjacentHTML('beforeend',lampRow159());}catch(e){err159(e);}};}
$('#sBody').addEventListener('click',e=>{const b=e.target.closest('button[data-lamp159b]');if(!b)return;e.stopImmediatePropagation();if(b.disabled||lampOwn159()||!canPay(LAMP_ITEM.c))return;
  pay(LAMP_ITEM.c);save.gear.own.lamp=1;persist();updCoins();sfx('rare');vib([20,30,20]);
  toast(`💡 ${LAMP_ITEM.n}${josa(LAMP_ITEM.n,'을','를')} 얻었어요! 밤에 가방에서 '펴기'를 눌러 봐요`,3.4);$('#bBag').classList.add('dot');try{achSoon();}catch(_){}renderShop();},true);
try{const _bu159=buy1300;buy1300=function(){const L=_bu159.apply(this,arguments);try{if(!lampOwn159()){L.push({k:'lamp159',n:LAMP_ITEM.n,i:LAMP_ITEM.i,c:LAMP_ITEM.c,s:0,p:0,go:'shop:item',where:'상점 → 아이템'});L.sort((a,b)=>a.c-b.c||a.s-b.s);}}catch(e){}return L;};}catch(e){err159(e);}
/* 밤이 됐을 때 한 번씩 알려 줘요 */
setInterval(()=>{try{if(!started||paused()||!isNight||LAMP159.on||!REG||!lampCands159().length)return;
  if(lampOwn159())tip('lamp159use','💡 밤이에요! 가방에서 불빛 채집 천을 펴면 곤충이 불빛에 모여요');
  else if(save.coins>=LAMP_ITEM.c)tip('lamp159buy','💡 장비점 아이템 탭에 불빛 채집 세트가 있어요! 밤에 펴면 장수풍뎅이와 나방이 모여요');}catch(e){}},5000);
A13('lamp1',3,'등불 채집가','밤에 불빛 채집 천 펴기',()=>lampN159(),1,{c:150,s:4});
A13('actias1',3,'옥색 요정','불빛 채집 천에서 긴꼬리산누에나방 만나기',()=>save.dex.actias?1:0,1,{c:400,s:8},'등불 탐험가');
if(window.__dbg)Object.assign(window.__dbg,{LAMP159,LAMP_ITEM,lampOn159,lampOff159,lampSpawn159,lampCands159,lampWhy159,lampSpot159});
