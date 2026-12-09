/* ================= v1.10 이상 공간(시공 균열) · 이상 생물 8종 · 이상 도감 =================
   - 들어가는 조건: 도감 10종 이상. 현실 지역에서 가끔 '시공 균열'이 열려요(밤·안개·비·달밤·숨은 구역에서 더 자주, 처음 한 번은 꼭).
     균열은 2분 30초 뒤 닫혀요. 가까이 가서 '균열 속으로'를 누르면 이상 공간(지금 지역이 뒤틀린 모습)으로 들어가요.
   - 이상 공간: 색이 뒤집힌 하늘·땅·물, 떠다니는 수정 바위, 빛 알갱이, 가끔 '시간 느려짐'(친구들이 느려져요). 3분 뒤 균열이 닫히며 현실로 돌아와요(출구 균열로 먼저 나와도 돼요).
   - 이상 생물 8종은 SPECIES(현실 도감 126종)에 넣지 않고 SPI에만 등록해서, 현실 도감 수·미션·오늘의 희귀 친구·업적 기준은 그대로예요. 도감의 '🌀 이상' 탭에 따로 모여요.
   - 사육장: 이상 생물은 사육장에 4마리까지 함께 지낼 수 있어요. 시간이 달라서 알을 낳지 않아요.
   - 저장 v8(채우기만): save.rift={seen,enter,caught} */
const RIFT_SP=[
  {t:'morpho',id:'riftmoth',name:'프리즘나비',grp:0,tier:2,n:5,zones:['flower','meadow'],min:9,max:15,speed:1.8,
    fact:'날개가 유리처럼 투명해서 빛이 무지개로 갈라져요. 균열 속에서는 날갯짓할 때마다 작은 빛 조각이 떨어져요.',hint:'이상 공간 · 꽃 근처'},
  {t:'tortoise',id:'clockbeetle',name:'태엽장수풍뎅이',grp:0,tier:2,n:3,zones:['meadow'],min:7,max:12,speed:0.32,model:'rhino',food:'jelly',hide:0,
    fact:'등에 달린 태엽이 천천히 돌아가요. 태엽이 다 풀리면 잠깐 멈춰 서서 쉬어요.',hint:'이상 공간 · 풀밭을 걸어 다녀요'},
  {t:'morpho',id:'glowjelly',name:'하늘해파리',grp:3,tier:3,n:3,zones:['bank','meadow'],min:18,max:30,speed:0.9,fh:[1.2,2.6],
    fact:'물 대신 공기 속을 둥실둥실 헤엄쳐요. 몸 안의 분홍 빛은 기분이 좋을수록 밝아져요.',hint:'이상 공간 · 물가 위를 떠다녀요'},
  {t:'fennec',id:'starfox',name:'별빛여우',grp:2,tier:3,n:2,zones:['meadow'],min:45,max:60,
    fact:'털에 박힌 점들이 진짜 별자리 모양이에요. 꼬리 끝 빛으로 친구들에게 신호를 보내요.',hint:'이상 공간 · 풀밭 (그물로 묶은 뒤 잡아요)'},
  {t:'frilled',id:'ghostlizard',name:'유령도마뱀',grp:1,tier:2,n:3,zones:['meadow'],min:14,max:24,
    fact:'몸이 반쯤 투명해서 뼈가 비쳐 보여요. 놀라면 잠깐 흐려졌다가 다른 곳에 나타나요.',hint:'이상 공간 · 풀밭을 재빨리 달려요'},
  {t:'tortoise',id:'crystalturtle',name:'수정거북',grp:1,tier:3,n:2,zones:['meadow'],min:28,max:42,speed:0.16,
    fact:'등딱지가 자수정과 장미수정으로 덮여 있어요. 수백 년 동안 조금씩 수정이 자란대요.',hint:'이상 공간 · 풀밭을 천천히 걸어요'},
  {t:'neon',id:'voidfish',name:'우주금붕어',grp:3,tier:2,n:5,zones:['pond','stream'],min:8,max:16,speed:0.6,
    fact:'까만 몸에 작은 별이 반짝이고, 꼬리지느러미는 은하수처럼 흔들려요.',hint:'이상 공간 · 연못과 개울 (뜰채)'},
  {t:'morpho',id:'cloudwhale',name:'구름고래',grp:3,tier:4,n:1,zones:['meadow'],min:80,max:120,speed:0.7,fh:[1.6,3.0],catch:.35,
    fact:'구름이 뭉쳐서 생긴 아기 고래예요. 지나간 자리에 작은 구름 꼬리가 남아요. 이상 공간에서도 아주 드물게 나와요.',hint:'이상 공간 · 하늘 낮은 곳 (아주 드물어요)'}];
const RIFT_ASP={riftmoth:1.519,clockbeetle:0.918,glowjelly:1.219,starfox:2.008,ghostlizard:0.432,crystalturtle:0.754,voidfish:0.598,cloudwhale:0.66};
Object.defineProperty(REGIONS,'rift',{value:{id:'rift',name:'시공 균열(이상 공간)'},enumerable:false});
for(const d of RIFT_SP){const T0=SPI[d.t];const s=Object.assign({},T0,d,{reg:'rift',time:'any',rift:1});delete s.t;delete s.rare;delete s.idx;s._rt=0;
  if(!s.food)s.food=T0.food||FOOD_BY[s.model]||'cricket';if(s.mode==='beast'&&s.catch===undefined)s.catch=0.95;
  SPI[s.id]=s;FIELD_ART[s.id]=RIFT_ASP[s.id];}
FA_SIDE.add('starfox');
const RIFT=RIFT_SP.map(d=>SPI[d.id]);
const riftDex=()=>RIFT.filter(s=>save.dex[s.id]).length;
regMassC.rift=RIFT.reduce((a,s)=>a+spMass(s),0);/* 출현 확률·행운 점수는 이상 생물끼리 비교 */
/* ---- 저장 v8 ---- */
(function v110Mig(){let r=save.rift;if(!r||typeof r!=='object'||Array.isArray(r))r=save.rift={};for(const k of['seen','enter','caught'])if(typeof r[k]!=='number')r[k]=0;if(!save.v||save.v<8)save.v=8;persist();})();
/* ---- 상태 ---- */
const ANOM={on:false,until:0,home:null,rift:null,exit:null,chk:40,slow:0,slowT:R(18,28),near:null,deco:null,warned:false,caught:0,force:false};
/* ---- 균열 모양(현실 쪽 보라 / 이상 공간 출구는 하늘색) ---- */
const riftVS='varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const riftFS='uniform float uT;uniform vec3 uA;uniform vec3 uB;varying vec2 vU;void main(){vec2 p=vU*2.0-1.0;float r=length(p);if(r>1.0)discard;float a=atan(p.y,p.x);'+
  'float sw=sin(a*3.0+r*9.0-uT*3.0)*0.5+0.5;float core=smoothstep(0.55,0.0,r);vec3 c=mix(uA,uB,sw)*0.8+core*0.35;float al=smoothstep(1.0,0.55,r)*(0.45+0.4*sw)+core*0.5;gl_FragColor=vec4(c,clamp(al,0.0,1.0));}';
function riftMesh(x,z,out){const g=new T.Group(),y=heightAt(x,z);g.position.set(x,y,z);
  const mat=new T.ShaderMaterial({uniforms:{uT:{value:0},uA:{value:C(out?0x2ad6ff:0xb43cff)},uB:{value:C(out?0xa0ffe0:0xff5ad8)}},vertexShader:riftVS,fragmentShader:riftFS,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
  const disc=new T.Mesh(new T.PlaneGeometry(3.2,4.4),mat);disc.position.y=2.3;g.add(disc);
  const ring=new T.Mesh(new T.TorusGeometry(1.75,0.07,6,40),new T.MeshBasicMaterial({color:out?0x9af0ff:0xe08aff}));ring.scale.y=1.32;ring.position.y=2.3;g.add(ring);
  const glow=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:out?0x6ae0ff:0xd060ff,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0.4}));glow.scale.set(7,8,1);glow.position.y=2.3;g.add(glow);
  const shards=[],sg=new T.OctahedronGeometry(0.22,0),sm=new T.MeshBasicMaterial({color:out?0xc8fbff:0xf0c0ff});for(let i=0;i<9;i++){const m=new T.Mesh(sg,sm);g.add(m);shards.push({m,a:i/9*6.283,r:R(2,3.2),h:R(0.6,4.2),s:R(0.6,1.3)});}
  world.add(g);return {x,z,g,disc,ring,mat,shards,out};}
function riftAnim(o,dt){if(!o)return;o.mat.uniforms.uT.value=now;o.disc.lookAt(camera.position.x,o.g.position.y+2.3,camera.position.z);o.ring.quaternion.copy(o.disc.quaternion);
  for(const s of o.shards){s.a+=dt*s.s*0.6;s.m.position.set(Math.cos(s.a)*s.r,s.h+Math.sin(now*1.3+s.a)*0.3,Math.sin(s.a)*s.r);s.m.rotation.y+=dt*2;}}
/* ---- 현실 쪽 균열 열기 ---- */
function riftOpen(force){if(ANOM.on||ANOM.rift)return false;const y=player.yaw,a=y+R(-0.8,0.8),d=R(22,34);const [x,z]=landPt19(player.x-Math.sin(a)*d,player.z-Math.cos(a)*d,20);
  ANOM.rift=riftMesh(x,z,false);ANOM.rift.until=now+150;save.rift.seen++;persist();
  tone(220,0,0.9,'sine',0.08,660);tone(330,0.15,0.9,'triangle',0.05,990);vib([30,60,30]);
  toast('🌀 어디선가 공간이 일그러졌어요! 미니맵의 🌀 시공 균열을 찾아가 봐요 (2분 30초 뒤 닫혀요)',4.2);return true;}
function riftClose(){if(!ANOM.rift)return;world.remove(ANOM.rift.g);ANOM.rift.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map!==glowTex)o.material.dispose();});ANOM.rift=null;}
function riftChance(){let p=0.05;if(isNight)p+=0.12;if(['fog','rain','storm','moon'].includes(WX.id))p+=0.1;if(ZN.k>0)p+=0.06;return p;}
/* ---- 들어가기 · 나오기 ---- */
function anomEnter(){if(ANOM.on||cine)return;const r=REG.id;if(RIDE.on)rideToggle();ANOM.home={reg:r,zk:ZN.k,x:player.x,z:player.z,yaw:player.yaw};
  try{whoosh();}catch(e){}tone(180,0,1.2,'sine',0.09,720);
  fadeDo(()=>{riftClose();ANOM.on=true;ANOM.until=now+180;ANOM.warned=false;ANOM.caught=0;ANOM.slow=0;ANOM.slowT=R(14,22);ZN.next=ANOM.home.zk;ZN.arrive=null;buildRegion(r,false);
    const [x,z]=landPt19(ANOM.home.x,ANOM.home.z);player.x=x;player.z=z;player.yaw=ANOM.home.yaw;manage(true);
    const [ex,ez]=landPt19(x+Math.sin(player.yaw)*5,z+Math.cos(player.yaw)*5,12);ANOM.exit=riftMesh(ex,ez,true);
    save.rift.enter++;persist();updChips();achSoon();toast('🌀 이상 공간에 들어왔어요! 여기서만 사는 친구들을 찾아봐요. 3분 뒤 균열이 닫히면 현실로 돌아가요',4.2);},'🌀 시공 균열 속으로…');}
function anomExit(auto){if(!ANOM.on)return;const H=ANOM.home;
  fadeDo(()=>{ANOM.on=false;ANOM.exit=null;ANOM.slow=0;$('#anomV').classList.remove('on');ZN.next=H.zk;ZN.arrive=null;buildRegion(H.reg,false);
    const [x,z]=landPt19(H.x,H.z);player.x=x;player.z=z;player.yaw=H.yaw;manage(true);updChips();ANOM.chk=90;
    toast(`${auto?'⏳ 균열이 닫혀서 현실로 돌아왔어요.':'🌍 현실로 돌아왔어요.'} ${ANOM.caught?`이상 공간에서 ${ANOM.caught}마리를 만났어요`:`다음엔 이상 생물을 잡아 봐요`}`,3.6);},auto?'균열이 닫혀요…':'🌍 현실로…');}
/* ---- 이상 공간 모습 ---- */
function hueShift(hex){const c=C(hex),h={};c.getHSL(h);c.setHSL((h.h+0.55)%1,Math.min(1,h.s*1.15+0.05),h.l);return c.getHex();}
const _sr110=setRegion;setRegion=function(id){_sr110(id);if(!ANOM.on)return;const B=REG,pal={};for(const k in B.pal)pal[k]=hueShift(B.pal[k]);
  REG=Object.assign({},B,{anom:1,pal,sky:{top:0x2a1460,bot:0xf2a0dc,fog:0xc79ae6,near:Math.min(40,B.sky.near),far:Math.min(150,B.sky.far),hs:0xffd6ff,hg:0x4a2a7a},water:{sh:0xff8ae0,dp:0x2a1a8a}});
  for(const k in REG.pal)PC[k]=C(REG.pal[k]);};
function buildAnom(){const N=QL===0?24:QL===1?36:46,geo=new T.DodecahedronGeometry(1,0),mat=new T.MeshStandardMaterial({color:0x9a6ae0,emissive:0x3a1470,roughness:0.35,metalness:0.1,flatShading:true});
  const im=new T.InstancedMesh(geo,mat,N),base=[],m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),sc=new T.Vector3();
  for(let i=0;i<N;i++){const x=R(-78,78),z=R(-78,78),y=Math.max(heightAt(x,z),WATER_Y)+R(3.5,15),s=R(0.35,2.2);base.push({x,y,z,s,ph:R(0,6.28),rx:R(-1,1),ry:R(-1,1)});}
  world.add(im);
  const PN=QL===0?120:240,pg=new T.BufferGeometry(),pa=new Float32Array(PN*3);for(let i=0;i<PN;i++){pa[i*3]=R(-30,30);pa[i*3+1]=R(0,12);pa[i*3+2]=R(-30,30);}pg.setAttribute('position',new T.BufferAttribute(pa,3));
  const pts=new T.Points(pg,new T.PointsMaterial({color:0xffb8ff,map:glowTex,size:0.22,transparent:true,opacity:0.9,depthWrite:false,blending:T.AdditiveBlending}));pts.frustumCulled=false;world.add(pts);
  ANOM.deco={im,base,m4,q,e,v,sc,pts,pa,PN};anomDeco(0);}
function anomDeco(dt){const D=ANOM.deco;if(!D)return;const {im,base,m4,q,e,v,sc}=D;D.fr=(D.fr||0)+1;if(D.fr%2===0||dt===0){
  for(let i=0;i<base.length;i++){const b=base[i];e.set(now*0.2*b.rx+b.ph,now*0.25*b.ry,0);q.setFromEuler(e);v.set(b.x,b.y+Math.sin(now*0.7+b.ph)*0.8,b.z);sc.setScalar(b.s);m4.compose(v,q,sc);im.setMatrixAt(i,m4);}im.instanceMatrix.needsUpdate=true;}
  const pa=D.pa,k=ANOM.slow>0?0.2:1;for(let i=0;i<D.PN;i++){let y=pa[i*3+1]+dt*0.7*k;if(y>12)y=0;pa[i*3+1]=y;}D.pts.geometry.attributes.position.needsUpdate=true;D.pts.position.set(Math.round(player.x),groundY(player.x,player.z)-0.5,Math.round(player.z));}
const _br110=buildRegion;buildRegion=function(id,arrive){ANOM.rift=null;ANOM.deco=null;_br110(id,arrive);if(ANOM.on){try{buildAnom();skyU.panOn.value=0.2;}catch(e){console.warn('anom',e);}}};
const _uc110=updChips;updChips=function(){_uc110();if(ANOM.on)$('#cReg').textContent='🌀 이상 공간 · '+$('#cReg').textContent;};
/* ---- 이상 공간 친구 나오기 ---- */
const _eco110=ecoMul;ecoMul=function(sp){const m=_eco110(sp);return ANOM.on&&!sp.rift?m*0.3:m;};
const _man110=manage;manage=function(initial){_man110(initial);if(!ANOM.on)return;
  for(const sp of RIFT){let tgt=sp.n;if(sp.tier>=4){if(!sp._rt||now>sp._rt){sp._rt=now+30;sp._extra=Math.random()<0.55*luck();}tgt=sp._extra?1:0;}
    let need=tgt-creatures.filter(c=>c.sp===sp).length;if(need<=0)continue;const sp0=spotsFor(sp);if(!sp0.length)continue;
    for(let i=0;i<need;i++){const o=pick(sp0);if(!initial&&Math.hypot(o.p.x-player.x,o.p.z-player.z)<14)continue;makeCreature(sp,o);const c=creatures[creatures.length-1];
      if(c&&c.sp===sp&&sp.id==='cloudwhale'&&c.art&&c.art.mat.userData.u){const u=c.art.mat.userData.u;u.uKind.value=1;u.uAmp.value=0.05;u.uFreq.value=2.4;}}}};
const _uc110c=updCreature;updCreature=function(c,dt,t){_uc110c(c,ANOM.on&&ANOM.slow>0?dt*0.25:dt,t);};
/* ---- 사육장 규칙 ---- */
const RIFT_PET_MAX=4,riftPets=()=>save.pets.filter(p=>SPI[p.id]&&SPI[p.id].rift).length;
const _cc110=closeCatch;closeCatch=function(free){let full=false;if(!free&&cur&&cur.sp.rift&&riftPets()>=RIFT_PET_MAX){full=true;free=true;}
  if(cur&&cur.sp.rift){save.rift.caught++;ANOM.caught++;}_cc110(free);if(full)toast(`🌀 이상 생물은 사육장에 ${RIFT_PET_MAX}마리까지만 함께 지낼 수 있어요. 이번 친구는 균열로 돌려보냈어요 (자연 점수 +1)`,4);};
const _bi110=breedInfo;breedInfo=function(sp){const r=_bi110(sp);if(sp&&sp.rift){r.ok=false;r.rift=1;}return r;};
const _sb110=setBreedUI;setBreedUI=function(){_sb110();if(vvSp&&vvSp.rift){const bb=$('#bBreed');bb.disabled=true;bb.textContent='🌀 알을 낳지 않아요';
  $('#pInfo').innerHTML=`${tierBadge(vvSp)} <span>🌀 이상 생물: 시간이 달라서 알을 낳지 않아요 · 사육장에 ${RIFT_PET_MAX}마리까지 (지금 ${riftPets()}마리)</span>`;}};
/* ---- 도감 '이상' 탭 ---- */
{const st=document.createElement('style');st.textContent=`#dTabs button.anom{background:linear-gradient(135deg,#3a1a6a,#8a3ad0);color:#fff}#dTabs button.anom.on{outline:3px solid #ffcf5a}
.riftIntro{grid-column:1/-1;background:linear-gradient(135deg,#2a1460,#7a3ac0);color:#fff;border-radius:16px;padding:10px 14px;font:14px/1.45 'Jua',sans-serif;margin-bottom:8px}.riftIntro small{display:block;font:12px/1.4 sans-serif;opacity:.9;margin-top:4px}
#bRift{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));z-index:6;display:none;border:0;border-radius:24px;padding:12px 20px;background:linear-gradient(135deg,#8a3ad0,#d05ab8);box-shadow:0 4px 0 #5a1a8a,0 8px 16px #0003;font:17px 'Jua',sans-serif;color:#fff;pointer-events:auto;max-width:46vw;white-space:nowrap}
#bRift.out{background:linear-gradient(135deg,#1aa0d0,#3ad0a0);box-shadow:0 4px 0 #0a6a8a,0 8px 16px #0003}#bRift.on{display:block}
#anomT{position:fixed;left:50%;transform:translateX(-50%);top:calc(104px + var(--safe-area-inset-top,env(safe-area-inset-top)));z-index:6;display:none;background:#2a1460dd;color:#fff;border-radius:16px;padding:5px 12px;font:14px 'Jua',sans-serif;pointer-events:none}#anomT.on{display:block}#anomT.warn{background:#c0306add}
#anomV{position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;transition:opacity .4s;box-shadow:inset 0 0 120px 30px #8a3ad0aa}#anomV.on{opacity:1}`;document.head.appendChild(st);
  const b=document.createElement('button');b.id='bRift';document.body.appendChild(b);b.addEventListener('click',()=>{if(ANOM.near==='in')anomEnter();else if(ANOM.near==='out')anomExit(false);});
  const t=document.createElement('div');t.id='anomT';document.body.appendChild(t);const v=document.createElement('div');v.id='anomV';document.body.appendChild(v);}
const _rd110=renderDex;renderDex=function(){if(dexReg==='rift'){renderRiftDex();return;}_rd110();riftTab();};
function riftTab(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="rift"]'))return;tb.insertAdjacentHTML('beforeend',`<button data-r="rift" class="anom${dexReg==='rift'?' on':''}">🌀 이상<small>${riftDex()}/${RIFT.length}</small></button>`);}
function renderRiftDex(){const keep=dexReg;dexReg=REG&&REGIONS[REG.id]&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';_rd110();dexReg=keep;
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));riftTab();$('#dTabs').querySelector('[data-r="rift"]').classList.add('on');
  const list=RIFT.filter(sp=>typeof dexPass!=='function'||dexPass(sp));let h=`<div class="riftIntro">🌀 시공 균열 너머 '이상 공간'에서만 만나는 친구들<small>도감을 10종 넘게 모으면 현실 지역 어딘가에 가끔 시공 균열이 열려요. 밤·안개·비·달밤과 숨은 구역에서 더 자주 열리고, 미니맵에 🌀로 보여요. 이상 생물은 사육장에 ${RIFT_PET_MAX}마리까지 함께 지낼 수 있고, 시간이 달라서 알은 낳지 않아요.</small></div><div class="grid">`;
  for(const sp of list){const r=save.dex[sp.id];h+=`<button class="dc${r?' has':''}" data-s="${sp.id}"><div class="ph" style="--tc:${tierOf(sp).col}">${artImg(sp,false)}${tierBadge(sp,1)}${r?'':'<span class="q">?</span>'}</div><div class="nm">${r?sp.name:'???'}</div>${r?`<div class="sb">${r.n}마리 · 최고 ${r.best>=100?(r.best/100).toFixed(2)+'m':r.best.toFixed(1)+'cm'}</div>`:hintChips(sp)}</button>`;}
  h+='</div>';if(!list.length)h=`<div class="dempty">조건에 맞는 친구가 없어요</div>`;$('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 이상 도감 ${riftDex()}/${RIFT.length}종 · 시공 균열 ${save.rift.seen}번 발견 · ${save.rift.enter}번 들어감 · 이상 생물 ${save.rift.caught}마리 만남`;}
/* ---- 지도·길 안내 ---- */
const _zm110=zMarks;zMarks=function(){const a=_zm110();if(ANOM.rift)a.push({k:'rift',x:ANOM.rift.x,z:ANOM.rift.z,n:'시공 균열',i:'🌀'});if(ANOM.exit)a.push({k:'exit',x:ANOM.exit.x,z:ANOM.exit.z,n:'현실로 가는 출구',i:'🌍'});return a;};
const _dm110=drawMini;drawMini=function(){_dm110();const o=ANOM.rift||ANOM.exit;if(!o)return;try{const Wd=mini.width,S=2.2,cx=Wd/2,lim=Wd/2-10;let px=(o.x-player.x)*S,pz=(o.z-player.z)*S;const d=Math.hypot(px,pz);if(d>lim){px=px/d*lim;pz=pz/d*lim;}
  mctx.save();mctx.beginPath();mctx.arc(cx,cx,Wd/2,0,7);mctx.clip();mctx.globalAlpha=0.5+0.5*Math.sin(now*5);mctx.fillStyle=o.out?'#2ad6ff':'#c050ff';mctx.beginPath();mctx.arc(cx+px,cx+pz,10,0,7);mctx.fill();mctx.globalAlpha=1;mctx.font='16px sans-serif';mctx.textAlign='center';mctx.textBaseline='middle';mctx.fillText(o.out?'🌍':'🌀',cx+px,cx+pz);mctx.restore();}catch(e){}};
/* ---- 매 프레임 ---- */
function anomFrame(dt){if(!REG||!started)return;const P=paused();
  riftAnim(ANOM.rift,dt);riftAnim(ANOM.exit,dt);if(ANOM.on&&!P)anomDeco(dt);
  let near=null;if(!P&&!cine){if(ANOM.rift&&Math.hypot(ANOM.rift.x-player.x,ANOM.rift.z-player.z)<3.4)near='in';else if(ANOM.exit&&Math.hypot(ANOM.exit.x-player.x,ANOM.exit.z-player.z)<3.4)near='out';}
  if(near!==ANOM.near){ANOM.near=near;const b=$('#bRift');if(near){b.textContent=near==='in'?'🌀 균열 속으로 들어가기':'🌍 현실로 돌아가기';b.classList.toggle('out',near==='out');b.classList.add('on');vib(15);}else b.classList.remove('on');}
  const T1=$('#anomT');
  if(ANOM.on){const left=Math.max(0,ANOM.until-now);if(!P){const tx=`🌀 이상 공간 ${Math.floor(left/60)}:${String(Math.floor(left%60)).padStart(2,'0')}${ANOM.slow>0?' · ⏳ 시간 느려짐':''}`;if(T1.textContent!==tx)T1.textContent=tx;}T1.classList.add('on');T1.classList.toggle('warn',left<30);
    if(P)return;if(left<30&&!ANOM.warned){ANOM.warned=true;toast('⏳ 균열이 30초 뒤에 닫혀요! 하늘색 🌍 출구로 가거나 기다리면 현실로 돌아가요',3.4);tone(880,0,0.15,'square',0.04);}
    if(left<=0){anomExit(true);return;}
    if(ANOM.slow>0){ANOM.slow-=dt;if(ANOM.slow<=0)$('#anomV').classList.remove('on');}
    else if((ANOM.slowT-=dt)<0){ANOM.slowT=R(18,28);ANOM.slow=5;$('#anomV').classList.add('on');tone(520,0,0.6,'sine',0.06,130);toast('⏳ 시간이 느려졌어요! 친구들이 천천히 움직여요',2.4);}
    return;}
  T1.classList.remove('on');if(P)return;
  if(ANOM.rift){if(now>ANOM.rift.until){riftClose();toast('🌀 시공 균열이 닫혔어요. 다음에 또 열릴 거예요',2.6);}else if(Math.hypot(ANOM.rift.x-player.x,ANOM.rift.z-player.z)<14&&(ANOM.hum=(ANOM.hum||0)-dt)<0){ANOM.hum=1.2;tone(110,0,0.8,'sine',0.03,140);}return;}
  if(dexCount()<10&&!ANOM.force)return;if(cine||(typeof MG!=='undefined'&&MG.on))return;
  if((ANOM.chk-=dt)>0)return;ANOM.chk=40;if(!save.rift.seen||ANOM.force||Math.random()<riftChance()){ANOM.force=false;riftOpen();}}
const _ux110=uxFrame;uxFrame=function(dt){_ux110(dt);try{anomFrame(dt);}catch(e){if(!ANOM.err){ANOM.err=String(e&&e.stack||e);console.warn('anom',e);}}};
/* 뒤로 가기: 이상 공간에서 다른 창이 없으면 출구 안내 */
const _ob110=onBack14;onBack14=function(){if(ANOM.on&&!paused()&&!document.querySelector('.ov.on')&&!(menuP&&menuP.classList.contains('open'))&&!RIDE.on){toast('🌀 이상 공간이에요. 하늘색 🌍 출구 균열로 가면 현실로 돌아가요 (지도에서 길 안내)',3);return;}return _ob110();};
/* ---- 업적 ---- */
A13('rift1',3,'균열 너머','이상 공간에 처음 들어가기',()=>save.rift.enter,1,{c:300,s:10});
A13('rift4',3,'이상 수집가','이상 생물 4종 만나기',()=>riftDex(),4,{c:600,s:15});
A13('riftall',3,'시공 탐험가','이상 생물 8종 모두 만나기',()=>riftDex(),RIFT.length,{c:2500,s:50},'시공 탐험가');
if(window.__dbg)Object.assign(window.__dbg,{ANOM,RIFT,riftOpen,anomEnter,anomExit,riftDex,riftPets});
