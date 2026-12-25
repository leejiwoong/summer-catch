/* ================= v1.9 지역 구역 확장 · 거점 빠른 이동 · 길 안내 · 비밀 장소 · 희귀동물 감지 지도 =================
   - 지역마다 '구역'을 데이터로 덧붙여요(ZONES19). 한 번에 한 구역만 만들어서(구역 단위 로딩) 폰 부담은 그대로예요.
     구역 = 지형 무늬 이동(ox,oz) + 언덕 + 물길(강·연못) + 거점·활주로·길 + 많이 나오는 친구(boost) + 희귀 운(rare) + 비밀 장소 + 다른 구역 입구.
     새 구역은 ZONES19[지역]에 한 줄 추가하면 끝이에요.
   - 저장 v7(채우기만): save.zn={cur:{지역:구역},seen:{},camps:{},sec:{}}, save.det={lv}. 예전 '희귀종 탐지기' 보유 = 감지 지도 Lv.1 */
const ZONES19={
  korea:[{gates:[{to:1,x:6,z:-72},{to:2,x:-72,z:6}]},
    {n:'뒷산 참나무 숲',d:'도토리 떨어지는 언덕 숲. 사슴벌레·장수풍뎅이와 부엉이의 숲',ox:137,oz:-91,river:{a:10,b:4,c:-30,f1:24,f2:9,ph:2.2,w:2.6},pond:{x:34,z:-42,r:7},camp:[-18,22],air:[52,52],
      hills:[[-42,-36,22,4.5],[46,-6,18,3],[-50,44,14,2.5]],boost:{stag:2.5,kingstag:2.5,rhino:2.5,longhorn:2,chafer:1.6,eagleowl:2.5,ratsnake:1.5,flyingsquirrel:2,redsquirrel:1.6,boar:1.5,cicada:1.5},rare:1.3,
      secrets:[[-46,-50,'산신령 바위'],[50,-46,'도토리 쉼터']],gates:[{to:0,x:6,z:72}]},
    {n:'저수지 갈대밭',d:'넓은 저수지와 갈대숲. 개구리·잠자리·물새의 천국',ox:-211,oz:57,river:null,pond:{x:-4,z:-6,r:24},camp:[44,42],air:[-46,52],
      hills:[[50,-50,16,2.5]],boost:{frog:2,treefrog:2,toad:2,narrowfrog:2.5,egret:2.5,kingfisher:2.5,redfly:2,kingfly:2.5,mandarin:2,waterbug:2.5,diving:2,softshell:2.5,turtle:2,tadpole:1.5,otter:2},rare:1.25,
      secrets:[[-40,-48,'물버들 둥지'],[46,-30,'반딧불 습지']],gates:[{to:0,x:72,z:6}]}],
  jungle:[{gates:[{to:1,x:-72,z:-40},{to:2,x:10,z:-72}]},
    {n:'안개 협곡',d:'안개가 자욱한 깊은 골짜기. 하피독수리와 재규어가 숨어 있어요',ox:-173,oz:211,river:{a:9,b:5,c:6,f1:22,f2:8,ph:1.1,w:3},pond:{x:-34,z:30,r:8},camp:[24,-22],air:[-48,-50],
      hills:[[40,30,22,5],[-30,-20,20,4.5],[0,55,16,3.5]],sky:{near:16,far:78},boost:{monkey:2,jaguar:2,harpy:3,morpho:2.5,sloth:2,toucan:2,hummingbird:2,herc:2,stick:2},rare:1.35,
      secrets:[[48,-50,'폭포 뒤 동굴'],[-50,48,'거인의 뿌리']],gates:[{to:0,x:72,z:40}]},
    {n:'검은 늪',d:'검은 물이 고인 늪지. 카이만과 아로와나가 사는 곳',ox:97,oz:-151,river:null,pond:{x:4,z:6,r:22},camp:[-44,-40],air:[48,-48],
      hills:[[-50,40,16,3]],boost:{caiman:3,piranha:2,arowana:3,angel:2,neon:1.5,capybara:2,tapir:2,boa:2.5,crab:2,iguana:2,basilisk:2.5},rare:1.25,
      secrets:[[40,40,'떠 있는 고목'],[-46,20,'늪 속 석상']],gates:[{to:0,x:10,z:72}]}],
  desert:[{gates:[{to:1,x:70,z:-56},{to:2,x:56,z:68}]},
    {n:'붉은 메사',d:'탁자처럼 평평한 붉은 바위산. 큰뿔양과 흰머리수리의 땅',ox:233,oz:61,river:null,pond:{x:-46,z:-46,r:7},camp:[-4,-4],air:[46,46],
      hills:[[-34,30,18,6],[36,-28,16,6.5],[10,54,12,4.5],[-56,-10,12,4]],boost:{bighorn:3,puma:2.5,baldeagle:3,rattle:2,horned:2,tarantula:2,jackrabbit:1.5,scorp:1.5},rare:1.3,
      secrets:[[-40,-60,'바위 아치'],[56,10,'독수리 둥지 절벽']],gates:[{to:0,x:-70,z:56}]},
    {n:'마른 협곡 오아시스',d:'협곡 사이로 흐르는 물길과 숨은 오아시스',ox:-119,oz:-187,river:{a:8,b:4,c:18,f1:22,f2:8,ph:1,w:3},pond:{x:-24,z:22,r:14},camp:[42,-40],air:[-50,-50],
      hills:[[55,30,14,4],[-58,-20,14,4]],boost:{pupfish:3,shrimp:3,roadrunner:2.5,gecko:2,dlizard:2,desertbat:2.5,dung:2,tortoise:2},rare:1.25,
      secrets:[[-50,50,'고대 벽화'],[30,60,'모래 속 샘']],gates:[{to:0,x:-56,z:-68}]}],
  savanna:[{gates:[{to:1,x:-72,z:40},{to:2,x:40,z:-72}]},
    {n:'큰 강 건널목',d:'누 떼가 건너는 넓은 강. 하마와 악어, 플라밍고',ox:151,oz:113,river:{a:12,b:6,c:4,f1:30,f2:10,ph:0.7,w:7},pond:{x:48,z:-42,r:9},camp:[-40,-30],air:[50,50],
      hills:[[-50,50,14,2.5]],boost:{hippo:2.5,nilecroc:3,flamingo:2.5,zebra:1.5,tilapia:2,springbok:1.5,elephant:1.5},rare:1.25,
      secrets:[[-55,-60,'코끼리 무덤'],[52,10,'물총새 절벽']],gates:[{to:0,x:72,z:40}]},
    {n:'바위 언덕 코피',d:'평원 위로 솟은 바위 언덕들. 미어캣과 사자의 망루',ox:-157,oz:-71,river:null,pond:{x:40,z:40,r:9},camp:[-30,20],air:[-48,-50],
      hills:[[10,-20,14,5],[40,-40,12,4.5],[-10,40,12,4],[50,10,10,3.5],[-50,-20,12,4]],boost:{meerkat:2.5,lion:2,roller:3,chameleon:2.5,vulture:2,warthog:2,gsnail:2,giraffe:1.5},rare:1.3,
      secrets:[[30,-60,'사자 바위'],[-60,50,'바오밥 속 빈터']],gates:[{to:0,x:40,z:72}]}],
  outback:[{gates:[{to:1,x:68,z:-52},{to:2,x:58,z:62}]},
    {n:'붉은 바위 협곡',d:'붉은 절벽이 둘러싼 협곡. 쐐기꼬리수리가 맴돌아요',ox:-127,oz:199,river:null,pond:{x:-40,z:40,r:8},camp:[20,-14],air:[-46,-46],
      hills:[[40,30,20,6],[-30,-30,18,5.5],[50,-50,14,4],[-56,10,12,4]],boost:{wedgetail:3,roo:2,dingo:2,thorny:2.5,frilled:2,galah:2,emu:1.6},rare:1.3,
      secrets:[[-10,60,'바위 그림 동굴'],[60,0,'붉은 첨탑']],gates:[{to:0,x:-68,z:52}]},
    {n:'유칼립투스 빌라봉',d:'유칼립투스 숲속 물웅덩이. 코알라와 쿠카부라의 숲',ox:181,oz:-83,river:{a:8,b:4,c:-24,f1:20,f2:8,ph:2.4,w:2.6},pond:{x:-8,z:10,r:18},camp:[44,-44],air:[-48,52],
      hills:[[50,40,14,3]],boost:{koala:3,kookaburra:3,saltie:2.5,barra:2.5,rainbow:2.5,cockatoo:2,wombat:2,bluetongue:2,ulysses:2},rare:1.25,
      secrets:[[-50,-50,'코알라 낮잠 나무'],[30,56,'무지개 웅덩이']],gates:[{to:0,x:-58,z:-62}]}]};
/* 감지 지도 단계: 반경·오차·탐지 종류(g 땅·나무 / w 물속 / s 하늘)·밤 탐지·이름 표시 */
const DET19=[{r:0},
  {r:55,noise:9,types:'g',c:1200,s:20,d:'땅·나무 위 귀한 친구'},
  {r:80,noise:6,types:'gw',c:1800,s:25,d:'+ 물속 친구 · 반경 80m'},
  {r:110,noise:3,types:'gws',night:1,c:2600,s:35,d:'+ 하늘 친구 · 밤에도 멀리 · 반경 110m'},
  {r:150,noise:0,types:'gws',night:1,name:1,c:4000,s:50,d:'정확한 위치·이름 · 반경 150m'}];
/* ---- 저장 v7 ---- */
(function v19Mig(){let z=save.zn;if(!z||typeof z!=='object'||Array.isArray(z))z=save.zn={};for(const k of['cur','seen','camps','sec'])if(!z[k]||typeof z[k]!=='object'||Array.isArray(z[k]))z[k]={};
  let d=save.det;if(!d||typeof d!=='object')d=save.det={lv:0};if(typeof d.lv!=='number')d.lv=0;if(save.gear&&save.gear.own&&save.gear.own.detector&&d.lv<1)d.lv=1;
  if(!save.v||save.v<7)save.v=7;persist();})();
function josaRo(w){const c=String(w).trim().slice(-1).charCodeAt(0)-0xAC00;if(c<0||c>11171)return '(으)로';const j=c%28;return j===0||j===8?'로':'으로';}
const ZN={k:0,Z:null,next:null,ox:0,oz:0,hills:null,gates:[],secrets:[],camp:null,guide:null,beepT:0,vibT:0,near:null,fade:null,last:-1,swap:{c:null,a:null,p:null}};
const zoneOf=r=>(ZONES19[r]&&ZONES19[r][save.zn.cur[r]||0])?(save.zn.cur[r]||0):0;
const zKey=(r,k)=>r+':'+k;
const zName=(r,k)=>k?ZONES19[r][k].n:'중심 지역';
/* ---- 구역 적용: setRegion 뒤에 덮어써요 ---- */
const _sr19=setRegion;setRegion=function(id){const prev=REG&&REG.id;_sr19(id);const r=REG.id;
  let k=ZN.next!==null?ZN.next:(prev&&prev!==r?0:zoneOf(r));ZN.next=null;if(!ZONES19[r]||!ZONES19[r][k])k=0;save.zn.cur[r]=k;ZN.k=k;ZN.Z=ZONES19[r]?ZONES19[r][k]:null;
  ZN.ox=ZN.oz=0;ZN.hills=null;
  if(k>0){const B=REGIONS[r],Z=ZN.Z;REG=Object.assign({},B,{zone:k,zname:Z.n,river:Z.river===undefined?B.river:Z.river,pond:Z.pond||B.pond,air:Z.air,camp:Z.camp,vil:null,
      sky:Z.sky?Object.assign({},B.sky,Z.sky):B.sky,spawn:[Z.camp[0]+5,Z.camp[1]+5,Math.atan2(-Z.camp[0],-Z.camp[1])],arrive:[Z.camp[0]+5,Z.camp[1]+5,0]});
    REG.paths=[...Z.gates.map(g=>[[g.x,g.z],[lerp(g.x,Z.camp[0],0.5),lerp(g.z,Z.camp[1],0.5)+6],Z.camp]),[Z.camp,[lerp(Z.camp[0],Z.air[0],0.5)+4,lerp(Z.camp[1],Z.air[1],0.5)],Z.air]];
    RV=REG.river;RW=RV?RV.w:0;POND=REG.pond;AIR={x:REG.air[0],z:REG.air[1]};VIL=null;PATHS=REG.paths;CAMP={x:REG.camp[0],z:REG.camp[1]};
    ZN.ox=Z.ox||0;ZN.oz=Z.oz||0;ZN.hills=Z.hills||null;ZN.cz={x:CAMP.x,z:CAMP.z};ZN.az={x:AIR.x,z:AIR.z};
    ZN.swap.c={x:CAMP.x+ZN.ox,z:CAMP.z+ZN.oz};ZN.swap.a={x:AIR.x+ZN.ox,z:AIR.z+ZN.oz};ZN.swap.p={x:POND.x+ZN.ox,z:POND.z+ZN.oz,r:POND.r};}
  save.zn.seen[zKey(r,k)]=1;if(k===0)save.zn.camps[zKey(r,0)]=1;};
const ring19=(x,z)=>smooth(80,98,Math.max(Math.abs(x),Math.abs(z)))*(REG.terrain==='desert'||REG.terrain==='outback'?7:10);
const _bh19=baseH;baseH=function(x,z){if(!ZN.k)return _bh19(x,z);
  const sx=x+ZN.ox,sz=z+ZN.oz,c=CAMP,a=AIR,p=POND;CAMP=ZN.swap.c;AIR=ZN.swap.a;POND=ZN.swap.p;let h;try{h=_bh19(sx,sz);}finally{CAMP=c;AIR=a;POND=p;}
  h+=ring19(x,z)-ring19(sx,sz);
  if(ZN.hills)for(const [hx,hz,hr,hh] of ZN.hills){const d2=((x-hx)**2+(z-hz)**2)/(hr*hr);if(d2<6)h+=hh*Math.exp(-d2)*smooth(6,12,Math.hypot(x-ZN.cz.x,z-ZN.cz.z))*smooth(11,19,Math.hypot(x-ZN.az.x,z-ZN.az.z));}
  return h;};
/* 많이 나오는 친구 · 희귀 운 */
/* 구역 단골 친구는 많이, 나머지는 줄여서 전체 마릿수는 중심 지역과 같게(폰 부담 그대로) */
function zMul19(){const key=REG.id+':'+ZN.k;if(ZN.mulK===key)return ZN.mul;ZN.mulK=key;const M={};ZN.mul=M;const B=ZN.k&&ZN.Z&&ZN.Z.boost;if(!B)return M;
  let S=0,Sb=0,Sbb=0;for(const sp of SPECIES){if(sp.reg!==REG.id||sp.mode==='stone')continue;S+=sp.n;if(B[sp.id]){Sb+=sp.n;Sbb+=sp.n*B[sp.id];}}
  let k=1;if(S-Sb>0&&(S-Sbb*k)/(S-Sb)<0.4)k=(S-0.4*(S-Sb))/Sbb;const q=S-Sb>0?(S-Sbb*k)/(S-Sb):1;
  for(const sp of SPECIES)if(sp.reg===REG.id)M[sp.id]=B[sp.id]?Math.max(1,B[sp.id]*k):q;return M;}
const _eco19=ecoMul;ecoMul=function(sp){let m=_eco19(sp);const M=zMul19();if(M[sp.id]!==undefined)m*=M[sp.id];return m;};
const _lm19=luckMul;luckMul=function(){let m=_lm19();if(ZN.Z&&ZN.Z.rare)m*=ZN.Z.rare;if(ZN.force)m*=200;return m;};
/* ---- 땅 위 점 고르기(물·벽 피하기) ---- */
function landPt19(x,z,maxR=18){const ok=(px,pz)=>Math.abs(px)<76&&Math.abs(pz)<76&&heightAt(px,pz)>WATER_Y+0.25&&nearWater(px,pz)>2.5;if(ok(x,z))return [x,z];
  for(let r=2;r<=maxR;r+=2){const n=Math.round(r*2);for(let i=0;i<n;i++){const a=i/n*6.283,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(ok(px,pz))return [px,pz];}}
  const dx=-x,dz=-z,d=Math.hypot(dx,dz)||1;return landPt19(x+dx/d*12,z+dz/d*12,maxR);}
/* ---- 구역 소품: 입구 아치 · 비밀 장소 반짝이 ---- */
const gateMat19=shared(new T.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:0.45,depthWrite:false,side:T.DoubleSide}));
function buildZone19(){const r=REG.id,Z=ZONES19[r];ZN.gates=[];ZN.secrets=[];ZN.near=null;if(!Z)return;const cur=Z[ZN.k];
  for(const g of cur.gates||[]){const [x,z]=landPt19(g.x,g.z),y=heightAt(x,z),ry=Math.atan2(-x,-z),grp=new T.Group();grp.position.set(x,y,z);grp.rotation.y=ry;
    for(const s of[-1,1])addM(grp,new T.CylinderGeometry(0.12,0.14,3.4,8),MBK(),s*1.9,1.7,0);
    const nm=zName(r,g.to),tx=new T.MeshStandardMaterial({map:boardTex('🚩 '+nm,0,512,128),roughness:0.85}),side=MWD();addM(grp,new T.BoxGeometry(4.2,0.7,0.08),[side,side,side,side,tx,tx],0,3.2,0);
    const ring=new T.Mesh(new T.RingGeometry(1.6,2.3,32).rotateX(-Math.PI/2),gateMat19);ring.position.y=0.06;grp.add(ring);world.add(grp);
    W.solids.push({x:x+Math.cos(ry)*1.9,z:z-Math.sin(ry)*1.9,hx:0.15,hz:0.15,ry:0},{x:x-Math.cos(ry)*1.9,z:z+Math.sin(ry)*1.9,hx:0.15,hz:0.15,ry:0});
    ZN.gates.push({to:g.to,x,z,n:nm,ring});}
  (cur.secrets||[]).forEach((s,i)=>{const [x,z]=landPt19(s[0],s[1],14),y=heightAt(x,z),key=r+':'+ZN.k+':'+i,found=!!save.zn.sec[key];
    const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffd84a,transparent:true,depthWrite:false,opacity:found?0.25:0.8}));sp.position.set(x,y+0.9,z);sp.scale.setScalar(found?0.9:1.6);world.add(sp);
    const st=new T.Mesh(new T.ConeGeometry(0.45,0.9,6),vmat(found?0x9a9a8a:0xc9b27a));st.position.set(x,y+0.4,z);st.castShadow=true;world.add(st);
    ZN.secrets.push({x,z,n:s[2],key,found,sp});});
  const cp=CAMP||VIL||AIR;ZN.camp=cp?{x:cp.x,z:cp.z}:null;
  ZN.last=-1;}
const _bs19=buildStructures;buildStructures=function(){
  if(ZN.k>0&&REG.terrain==='korea'){/* 한국 구역: 마을 대신 작은 야영지 */const x=CAMP.x,z=CAMP.z,y=heightAt(x,z);propTent(x+2,z,0,0x4a8a5a,'ridge');W.solids.push({x:x+2,z,hx:1.6,hz:1.6,ry:0});propFire(x,z-0.5);lamp.position.set(x,y+1.2,z-0.5);
    const T0=REG.terrain,C0=CAMP;REG.terrain='__zone';CAMP=null;try{_bs19();}finally{REG.terrain=T0;CAMP=C0;}return;}
  _bs19();};
const _br19=buildRegion;buildRegion=function(id,arrive){_br19(id,arrive);try{buildZone19();z19Arrive();updChips();zoneBtn();}catch(e){console.warn('zone',e);}};
function z19Arrive(){const A=ZN.arrive;ZN.arrive=null;if(!A)return;
  if(A.camp&&ZN.camp){const [x,z]=landPt19(ZN.camp.x+4,ZN.camp.z+4);player.x=x;player.z=z;player.yaw=Math.atan2(-(ZN.camp.x-x),-(ZN.camp.z-z))+Math.PI;}
  else{const g=ZN.gates.find(g=>g.to===A.from)||ZN.gates[0];if(g){const d=Math.hypot(g.x,g.z)||1,[x,z]=landPt19(g.x-g.x/d*7,g.z-g.z/d*7);player.x=x;player.z=z;player.yaw=Math.atan2(g.x,g.z);}}
  player.pitch=-0.05;manage(true);
  if(A.ride&&!VEH[A.ride].water&&vehOwn(A.ride)&&vehOf(REG.id).includes(A.ride))setTimeout(()=>{if(!RIDE.on)rideToggle();},250);}
const _uc19=updChips;updChips=function(){_uc19();if(ZN.k>0&&REG)$('#cReg').textContent=REG.name+' · '+ZN.Z.n;};
/* ---- 구역 이동(페이드) ---- */
{const st=document.createElement('style');st.textContent=`#zfade{position:fixed;inset:0;z-index:40;background:#0b2a40;opacity:0;pointer-events:none;transition:opacity .35s;display:grid;place-items:center;color:#fff;font:22px 'Jua',sans-serif}
#zfade.on{opacity:1;pointer-events:auto}
#bZone{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));z-index:6;display:none;border:0;border-radius:24px;padding:12px 20px;max-width:46vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:#ffcf5a;box-shadow:0 4px 0 #c99a2a,0 8px 16px #0003;font:17px 'Jua',sans-serif;color:#5a3a0a;pointer-events:auto}
#bZone.on{display:block}
#guide19{position:fixed;left:50%;top:calc(62px + var(--safe-area-inset-top,env(safe-area-inset-top)));transform:translateX(-50%);z-index:6;display:none;align-items:center;gap:8px;background:#fffdf5ee;border-radius:20px;padding:6px 8px 6px 14px;box-shadow:0 3px 10px #0002;font:15px 'Jua',sans-serif;color:#3a2a10;pointer-events:auto}
#guide19.on{display:flex}#guide19 i{display:inline-block;font-style:normal;font-size:20px;color:#e0601a;transition:transform .15s}#guide19 button{border:0;background:#eee3c8;border-radius:12px;padding:3px 8px;font:13px 'Jua',sans-serif;color:#6a5a3a}
#zmapO{z-index:24}#zmapO .card{max-width:min(860px,96vw);width:860px}
.zm{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:12px}@media (max-width:760px),(max-height:520px){.zm{grid-template-columns:minmax(0,1fr) 230px}}
.zm canvas{width:100%;aspect-ratio:1;border-radius:16px;background:#cde;touch-action:none;max-height:min(62vh,520px);object-fit:contain}
.zl{display:flex;flex-direction:column;gap:8px;max-height:min(62vh,520px);overflow:auto}
.zc{text-align:left;background:#f6f1e4;border-radius:14px;padding:8px 10px;font:14px 'Jua',sans-serif;color:#3a2a10}.zc.cur{background:#e3f3d8;outline:2px solid #7cb85a}
.zc small{display:block;font:12px/1.35 sans-serif;color:#6a5a40!important;margin-top:2px}.zc .zb{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
.zc button{border:0;border-radius:10px;padding:5px 9px;font:13px 'Jua',sans-serif;background:#ffcf5a;color:#5a3a0a}.zc button.g{background:#d6ecf7;color:#1f4f6a}
.detbar{display:inline-flex;gap:2px;vertical-align:middle;margin:0 4px}.detbar b{width:4px;height:12px;border-radius:2px;background:#0003}.detbar b.on{background:#ff8a1a}`;document.head.appendChild(st);
  const f=document.createElement('div');f.id='zfade';document.body.appendChild(f);
  const b=document.createElement('button');b.id='bZone';document.body.appendChild(b);
  const g=document.createElement('div');g.id='guide19';g.innerHTML='<i>↑</i><span></span><button aria-label="길 안내 끄기">끄기</button>';document.body.appendChild(g);
  const o=document.createElement('div');o.className='ov v13';o.id='zmapO';o.innerHTML='<div class="card"><div class="dh"><h2 id="zmT">🗺️ 지도</h2><button class="x" id="bZmX" aria-label="닫기">✕</button></div><div class="zm"><canvas id="zmC" width="560" height="560"></canvas><div class="zl" id="zmL"></div></div></div>';document.body.appendChild(o);
  b.addEventListener('click',()=>{const g=ZN.near;if(g)zoneGo(g.to,{from:ZN.k});});
  g.querySelector('button').addEventListener('click',()=>{ZN.guide=null;g.classList.remove('on');sfx('tap');});
  $('#bZmX').addEventListener('click',()=>{o.classList.remove('on');sfx('tap');});
  mini.style.pointerEvents='auto';mini.addEventListener('click',()=>{if(paused())return;openZmap();});
  $('#zmL').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;sfx('tap');
    if(d.zgo!==undefined){o.classList.remove('on');const k=+d.zgo;if(k===ZN.k){if(ZN.camp){if(RIDE.on)rideToggle();const [x,z]=landPt19(ZN.camp.x+4,ZN.camp.z+4);fadeDo(()=>{player.x=x;player.z=z;manage(true);});}}else zoneGo(k,{camp:1});}
    else if(d.gd){setGuide(d.gd);o.classList.remove('on');}});
  $('#zmC').addEventListener('click',e=>{const cv=e.currentTarget,rc=cv.getBoundingClientRect(),s=Math.min(rc.width,rc.height),ox=rc.left+(rc.width-s)/2,oy=rc.top+(rc.height-s)/2,x=(e.clientX-ox)/s*180-90,z=(e.clientY-oy)/s*180-90;
    let best=null,bd=9;for(const m of zMarks()){const d=Math.hypot(m.x-x,m.z-z);if(d<bd){bd=d;best=m;}}if(best){setGuide(best.k);$('#zmapO').classList.remove('on');sfx('tap');}});}
function fadeDo(fn,msg){const f=$('#zfade');f.textContent=msg||'';f.classList.add('on');setTimeout(()=>{try{fn();}finally{setTimeout(()=>f.classList.remove('on'),120);}},380);}
function zoneGo(k,A){if(cine||(typeof MG!=='undefined'&&MG.on))return;const r=REG.id,ride=RIDE.on?RIDE.id:null;A=Object.assign({},A,{ride});ZN.guide=null;$('#guide19').classList.remove('on');try{whoosh();}catch(e){}
  fadeDo(()=>{ZN.next=k;ZN.arrive=A;buildRegion(r,false);toast(`${k?'🌿 '+ZONES19[r][k].n:'🏠 '+REGIONS[r].name+' 중심 지역'}${k&&!save.zn.camps[zKey(r,k)]?' · 거점(⛺)을 찾으면 지도로 바로 올 수 있어요':''}`,3.2);achSoon();},`${k?ZONES19[r][k].n:REGIONS[r].name}(으)로…`.replace('(으)로',k?josaRo(ZONES19[r][k].n):josaRo(REGIONS[r].name)));}
function zoneBtn(){const b=$('#bZone');if(!b)return;const g=ZN.near;if(g&&!paused()){b.textContent=`🚩 ${g.n}${josaRo(g.n)} 가기`;b.classList.add('on');}else b.classList.remove('on');}
/* ---- 길 안내 ---- */
function zMarks(){const a=[];for(const g of ZN.gates)a.push({k:'g'+ZN.gates.indexOf(g),x:g.x,z:g.z,n:g.n+' 입구',i:'🚩'});if(ZN.camp)a.push({k:'c',x:ZN.camp.x,z:ZN.camp.z,n:ZN.k||REG.id!=='korea'?'거점(베이스캠프)':'마을',i:'⛺'});a.push({k:'a',x:AIR.x,z:AIR.z,n:'비행장',i:'✈️'});
  ZN.secrets.forEach((s,i)=>{if(s.found)a.push({k:'s'+i,x:s.x,z:s.z,n:s.n,i:'✨'});});if(RIDE.park)a.push({k:'v',x:RIDE.park.x,z:RIDE.park.z,n:VEH[RIDE.park.id].n,i:VEH[RIDE.park.id].i});
  const t=det19Best();if(t)a.push({k:'r',x:t.x,z:t.z,n:'귀한 친구 신호',i:'📡'});return a;}
function setGuide(k){const m=zMarks().find(m=>m.k===k);if(!m)return;ZN.guide={k,n:m.n,i:m.i,x:m.x,z:m.z};guideUpd(true);}
function guideUpd(force){const G=ZN.guide,el=$('#guide19');if(!G){el.classList.remove('on');return;}
  if(G.k==='r'){const t=det19Best();if(t){G.x=t.x;G.z=t.z;}}
  const dx=G.x-player.x,dz=G.z-player.z,d=Math.hypot(dx,dz);if(d<4.5&&!force){toast(`${G.i} ${G.n}에 도착했어요`,2);ZN.guide=null;el.classList.remove('on');return;}
  const ang=Math.atan2(dx,dz),rel=ang-(player.yaw+Math.PI);el.classList.add('on');el.querySelector('i').style.transform=`rotate(${(-rel*180/Math.PI).toFixed(0)}deg)`;
  const s=el.querySelector('span'),tx=`${G.i} ${G.n} · ${Math.round(d)}m`;if(s.textContent!==tx)s.textContent=tx;}
/* ---- 감지 지도(레이더) ---- */
const det19Lv=()=>save.det?save.det.lv||0:0;
function det19Type(c){const m=c.sp.mode;return m==='swim'?'w':(m==='bird'||m==='fly')?'s':'g';}
function det19List(){const L=DET19[det19Lv()];if(!L||!L.r)return [];const R0=L.r*(isNight&&!L.night?0.6:1),out=[];
  for(const c of creatures){if(c.gone||!det19Want(c))continue;const ty=det19Type(c);if(!L.types.includes(ty))continue;const d=Math.hypot(c.pos.x-player.x,c.pos.z-player.z);if(d>R0)continue;
    if(c.detL!==det19Lv()){c.detL=det19Lv();const a=R(0,6.283),r=R(0,L.noise||0);c.detO=[Math.cos(a)*r,Math.sin(a)*r];}
    out.push({c,d,ty,x:c.pos.x+c.detO[0],z:c.pos.z+c.detO[1],w:d*(c.rare?0.35:(c.sp.tier||1)>=3?0.6:1)});}
  out.sort((a,b)=>a.w-b.w);const seen={},res=[],cap=[0,3,4,6,8][det19Lv()];for(const t of out){if(!t.c.rare&&(t.c.sp.tier||1)<3){if(seen[t.c.sp.id])continue;seen[t.c.sp.id]=1;}res.push(t);if(res.length>=cap)break;}return res;}
function det19Want(c){return c.rare||(c.sp.tier||1)>=3||!save.dex[c.sp.id];}
function det19Kind(c){return c.rare?'rare':(c.sp.tier||1)>=3?'big':'new';}
function det19Best(){const l=det19List();return l[0]||null;}
detTxt=function(){const L=DET19[det19Lv()],l=det19List();if(!l.length)return `<span>📡 Lv.${det19Lv()} 근처 신호 없음</span>`;const t=l[0],c=t.c,dx=t.x-player.x,dz=t.z-player.z,y=player.yaw,f=-dx*Math.sin(y)-dz*Math.cos(y),r=dx*Math.cos(y)-dz*Math.sin(y),i=((Math.round(Math.atan2(r,f)/(Math.PI/4))%8)+8)%8;
  const known=save.dex[c.sp.id]||L.name,nm=known?(c.rare&&c.sp.rare?c.sp.rare.name:c.sp.name):'???',bars=Math.max(1,Math.min(5,Math.ceil((1-t.d/L.r)*5)));
  const kd=det19Kind(c);return `<span>📡 ${kd==='new'&&!known?'새 친구':nm} ${kd==='rare'?'✨':''}${'★'.repeat(c.sp.tier||1)}<i class="detbar">${[1,2,3,4,5].map(k=>`<b class="${k<=bars?'on':''}"></b>`).join('')}</i>${Math.round(t.d)}m ${'↑↗→↘↓↙←↖'[i]}${l.length>1?` 외 ${l.length-1}`:''}</span>`;};
const _dm19=drawMini;drawMini=function(){_dm19();try{const Wd=mini.width,S=2.2,cx=Wd/2,lim=Wd/2-9;mctx.save();mctx.beginPath();mctx.arc(cx,cx,Wd/2,0,7);mctx.clip();
  const P=(x,z)=>{let px=(x-player.x)*S,pz=(z-player.z)*S;const d=Math.hypot(px,pz);const out=d>lim;if(out){px=px/d*lim;pz=pz/d*lim;}return [cx+px,cx+pz,out];};
  for(const g of ZN.gates){const [x,y]=P(g.x,g.z);mctx.font='15px sans-serif';mctx.textAlign='center';mctx.textBaseline='middle';mctx.fillText('🚩',x,y);}
  if(ZN.camp&&(ZN.k===0||save.zn.camps[zKey(REG.id,ZN.k)])){const [x,y]=P(ZN.camp.x,ZN.camp.z);mctx.font='14px sans-serif';mctx.fillText('⛺',x,y);}
  if(RIDE.park){const [x,y]=P(RIDE.park.x,RIDE.park.z);mctx.font='13px sans-serif';mctx.fillText(VEH[RIDE.park.id].i,x,y);}
  const pulse=0.5+0.5*Math.sin(now*6);for(const t of det19List()){const [x,y,out]=P(t.x,t.z);const k=det19Kind(t.c),col=k==='rare'?'#ffd21a':k==='big'?'#ff5a1a':'#2ad6a0';
    mctx.globalAlpha=0.35+0.4*pulse;mctx.fillStyle=col;mctx.beginPath();mctx.arc(x,y,(out?5:7)+pulse*4,0,7);mctx.fill();mctx.globalAlpha=1;mctx.beginPath();mctx.arc(x,y,out?3.5:4.5,0,7);mctx.fill();mctx.strokeStyle='#fff';mctx.lineWidth=1.5;mctx.stroke();}
  if(ZN.guide){const [x,y]=P(ZN.guide.x,ZN.guide.z);mctx.strokeStyle='#e0601a';mctx.setLineDash([5,4]);mctx.lineWidth=2.5;mctx.beginPath();mctx.moveTo(cx,cx);mctx.lineTo(x,y);mctx.stroke();mctx.setLineDash([]);mctx.font='14px sans-serif';mctx.fillText(ZN.guide.i,x,y);}
  mctx.restore();}catch(e){}};
/* ---- 큰 지도 화면 ---- */
function openZmap(){if(paused())return;menuSet&&menuSet(false);$('#zmapO').classList.add('on');resetInput&&resetInput();renderZmap();}
function renderZmap(){const r=REG.id,Z=ZONES19[r]||[{}];$('#zmT').textContent=`🗺️ ${REGIONS[r].name} 지도`;
  const cv=$('#zmC'),g=cv.getContext('2d'),s=cv.width/180;g.clearRect(0,0,cv.width,cv.width);g.imageSmoothingEnabled=false;if(W.mapImg)g.drawImage(W.mapImg,0,0,cv.width,cv.width);
  g.textAlign='center';g.textBaseline='middle';const M=(x,z)=>[(x+90)*s,(z+90)*s];const q=Math.min(2.4,Math.max(1,cv.width/Math.max(120,Math.min(cv.clientWidth,cv.clientHeight)||cv.width)));const F=n=>Math.round(n*q)+'px';
  for(const m of zMarks()){const [x,y]=M(m.x,m.z);g.fillStyle='#fffc';g.beginPath();g.arc(x,y,15*q,0,7);g.fill();g.font=F(20)+' sans-serif';g.fillStyle='#000';g.fillText(m.i,x,y+1);
    if(m.i!=='📡'){g.font='bold '+F(12)+' sans-serif';g.lineWidth=3*q;g.strokeStyle='#fff';g.strokeText(m.n,x,y+24*q);g.fillStyle='#3a2a10';g.fillText(m.n,x,y+24*q);}}
  ZN.secrets.forEach(sc=>{if(sc.found)return;if(det19Lv()>=2&&Math.hypot(sc.x-player.x,sc.z-player.z)<DET19[det19Lv()].r*0.5){const [x,y]=M(sc.x,sc.z);g.font='bold 22px sans-serif';g.fillStyle='#ffd21a';g.strokeStyle='#5a3a0a';g.lineWidth=3;g.strokeText('?',x,y);g.fillText('?',x,y);}});
  {const [x,y]=M(player.x,player.z);g.save();g.translate(x,y);g.scale(q,q);g.rotate(-player.yaw+Math.PI);g.fillStyle='#ff6a1a';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(0,16);g.lineTo(11,-11);g.lineTo(0,-4);g.lineTo(-11,-11);g.closePath();g.stroke();g.fill();g.restore();}
  let h=`<div class="zc"><b>📡 감지 지도 Lv.${det19Lv()}</b><small>${det19Lv()?DET19[det19Lv()].d+(det19Lv()<4?' · 장비점에서 강화':''):'장비점 "소모품" 탭에서 감지 지도를 사면 귀한 친구 신호가 미니맵에 떠요'}</small></div>`;
  Z.forEach((z,k)=>{const key=zKey(r,k),seen=save.zn.seen[key],camp=k===0||save.zn.camps[key],secN=(z.secrets||[]).length,secF=(z.secrets||[]).filter((_,i)=>save.zn.sec[r+':'+k+':'+i]).length,cur=k===ZN.k;
    h+=`<div class="zc${cur?' cur':''}">${k?'🌿':'🏠'} ${zName(r,k)}${cur?' · 지금 여기':''}<small>${k?(seen?z.d:'아직 가 보지 않은 구역 · 길 끝 🚩 입구로 가요'):REGIONS[r].desc}${secN?` · 비밀 장소 ${secF}/${secN}`:''}</small><div class="zb">`;
    if(camp&&(cur||seen))h+=`<button data-zgo="${k}">⛺ ${cur?'거점으로':'거점으로 이동'}</button>`;
    if(cur)ZN.gates.forEach((gt,i)=>h+=`<button class="g" data-gd="g${i}">🧭 ${gt.n} 입구</button>`);
    if(cur&&det19Best())h+=`<button class="g" data-gd="r">🧭 귀한 친구 신호</button>`;
    h+='</div></div>';});
  $('#zmL').innerHTML=h;}
/* ---- 매 프레임(가벼운 일만) ---- */
function zoneFrame(dt){if(!REG||!started)return;const P=paused();
  let near=null;if(!P&&!cine)for(const g of ZN.gates){if(Math.hypot(g.x-player.x,g.z-player.z)<4.6){near=g;break;}}
  if(near!==ZN.near){ZN.near=near;zoneBtn();if(near)vib(15);}
  for(const g of ZN.gates)g.ring.material.opacity=0.3+0.25*Math.sin(now*3);
  if(P)return;
  /* 거점 발견 */
  if(ZN.k&&ZN.camp&&!save.zn.camps[zKey(REG.id,ZN.k)]&&Math.hypot(ZN.camp.x-player.x,ZN.camp.z-player.z)<9){save.zn.camps[zKey(REG.id,ZN.k)]=1;persist();sfx('rare');vib([20,40,20]);toast('⛺ 거점 발견! 이제 미니맵을 눌러 이 구역으로 바로 올 수 있어요',3.4);achSoon();}
  /* 비밀 장소 */
  for(const s of ZN.secrets){s.sp.material.opacity=s.found?0.22:0.55+0.35*Math.sin(now*4+s.x);if(s.found)continue;const d=Math.hypot(s.x-player.x,s.z-player.z);
    if(d<3.6){s.found=true;save.zn.sec[s.key]=1;save.coins+=200;save.dust+=8;updCoins();persist();sfx('rare');vib([30,40,30,40,60]);s.sp.scale.setScalar(0.9);
      toast(`✨ 비밀 장소 「${s.n}」 발견! 🪙200 ✨8 · 근처에 귀한 친구 기운이 느껴져요`,3.8);secretGift(s);achSoon();}}
  /* 길 안내 */
  if((ZN.gt=(ZN.gt||0)-dt)<0){ZN.gt=0.12;guideUpd(false);}
  /* 감지 신호음·진동 */
  if(det19Lv()>0){ZN.beepT-=dt;const t=(ZN.bt=(ZN.bt||0)-dt)<0?(ZN.bt=0.25,ZN.bc=det19Best()):ZN.bc;
    if(t&&t.d<32&&ZN.beepT<=0&&UXS.detBeep!==false){ZN.beepT=clamp(t.d/22,0.28,1.5);tone(t.c.rare?1560:1180,0,0.05,'sine',0.045);if(t.d<10&&now-ZN.vibT>2.2){ZN.vibT=now;vib(12);}}}}
function secretGift(s){/* 근처에 그 구역 단골 친구 하나를 희귀하게 불러와요 */const ids=Object.keys((ZN.Z&&ZN.Z.boost)||{}).filter(id=>{const sp=SPI[id];return sp&&sp.reg===REG.id&&sp.rare&&timeOk(sp)&&sp.mode!=='stone'&&sp.mode!=='swim';});if(!ids.length)return;
  const sp=SPI[pick(ids)],spots=spotsFor(sp).filter(o=>{const d=Math.hypot(o.p.x-s.x,o.p.z-s.z);return d>8&&d<30;});if(!spots.length)return;ZN.force=true;try{makeCreature(sp,pick(spots));}finally{ZN.force=false;}}
const _ux19=uxFrame;uxFrame=function(dt){_ux19(dt);try{zoneFrame(dt);}catch(e){if(!ZN.err){ZN.err=String(e&&e.stack||e);console.warn('zone',e);}}};
/* ---- 장비점: 감지 지도 강화 ---- */
function det19Row(){const lv=det19Lv(),nx=DET19[lv+1];let h=`<div class="gi${lv?' eq':''}"><div class="ic">📡</div><div class="tx">감지 지도 ${lv?'Lv.'+lv:''}<small>${lv?DET19[lv].d:'미니맵에 귀한 친구 신호가 떠요(노랑 희귀 변이 · 빨강 ★3 · 초록 도감에 없는 친구). 가까워지면 삑삑 소리와 진동'}${nx?` → Lv.${lv+1}: ${nx.d}`:' · 최고 단계'}</small></div>`;
  h+=nx?`<button data-det19="1" ${canPay(nx.c,nx.s)?'':'disabled'}>${lv?'강화 ':''}${price(nx.c,nx.s)}</button>`:'<button disabled class="eqb">최고</button>';return h+'</div>';}
$('#sBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||!b.dataset.det19)return;const lv=det19Lv(),nx=DET19[lv+1];if(!nx||!canPay(nx.c,nx.s))return;
  pay(nx.c,nx.s);save.det.lv=lv+1;save.gear.own.detector=1;persist();updCoins();sfx('rare');vib([30,40,30]);toast(`📡 감지 지도 Lv.${lv+1}! ${nx.d}`,3.2);achSoon();renderShop();},true);
const _rs19=renderShop;renderShop=function(){_rs19();const bd=$('#sBody');const old=bd&&bd.querySelector('[data-det]');if(old){const row=old.closest('.gi');if(row)row.outerHTML=det19Row();}
  else if(bd){const own=[...bd.querySelectorAll('.gi')].find(r=>r.textContent.includes('희귀종 탐지기'));if(own)own.outerHTML=det19Row();}};
/* ---- 업적 ---- */
const Z19ALL=()=>Object.entries(ZONES19).reduce((n,[r,a])=>n+a.length,0),SEC19ALL=()=>Object.values(ZONES19).reduce((n,a)=>n+a.reduce((m,z)=>m+((z.secrets||[]).length),0),0);
A13('zone6',3,'구역 탐험가','구역 6곳 가 보기',()=>Object.keys(save.zn.seen).length,6,{c:300,s:8});
A13('zoneall',3,'지도 완성','모든 구역 가 보기',()=>Object.keys(save.zn.seen).length,Z19ALL(),{c:1200,s:30},'지도 제작자');
A13('sec5',3,'비밀 찾기','비밀 장소 5곳 찾기',()=>Object.keys(save.zn.sec).length,5,{c:400,s:10});
A13('secall',3,'모든 비밀','비밀 장소를 모두 찾기',()=>Object.keys(save.zn.sec).length,SEC19ALL(),{c:2000,s:40},'비밀 탐정');
A13('det4',3,'신호 박사','감지 지도 Lv.4 만들기',()=>det19Lv(),4,{c:500,s:12});
if(window.__dbg)Object.assign(window.__dbg,{ZN,ZONES19,DET19,zoneGo,openZmap,setGuide,det19List,landPt19,zoneLoad:(r,k)=>{ZN.next=k;ZN.arrive={camp:1};buildRegion(r,false);}});
