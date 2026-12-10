/* ================= v1.11 집·텐트 실내 · 집 안 친구 8종 · 채집 도구 · 사람(NPC) =================
   - 한국 마을 집 3채와 모든 베이스캠프·야영 텐트에 들어갈 수 있어요(문 앞에서 '들어가기'). 나오면 들어간 문 앞으로 돌아와요. 탈것은 문 옆에 세워 둬요.
   - 실내: 마루·안방·부엌(집) / 침낭·랜턴·상자(텐트). 창으로 들어오는 낮빛·밤 전등, 먼지·거미줄.
   - 집 안 친구 8종(SPI에만 등록, 현실 도감 126종·미션 기준 그대로): 도감 '🏠 집' 탭, 사육장 연동.
   - 서랍·상자·선반에서 코인·별가루·부품·소모품·채집 도구(새총·횃불·긴 장대)를 한 번씩 얻어요(저장).
   - 사람 11명: 시간·날씨에 따라 마당/집 안에 나타나요. 말 걸기(인사·힌트·부탁), 뛰어오면 깜짝 놀라요. '만난 사람들' 기록.
   - 저장 v9(채우기만): save.home={loot,met,req,enter,caught,parts,rest,opened,gad:{own,lv,eq}} */
const HY=60;/* 실내 바닥 높이(현실 지형과 겹치지 않게 위에 따로 지어요) */
const HOME_SP=[
  {t:'dung',id:'earwig',name:'집게벌레',grp:0,tier:1,n:2,zones:['hfloor'],time:'any',min:1.5,max:3,speed:0.3,catch:.85,
    fact:'꼬리 끝 집게로 겁을 주지만 사람을 다치게 할 만큼 세지 않아요. 엄마 집게벌레는 알을 품고 끝까지 지켜요.',hint:'집 안 · 이불 밑과 서랍 근처 바닥'},
  {t:'lizard',id:'silverfish',name:'좀',grp:0,tier:1,n:1,zones:['hfloor'],time:'night',min:0.8,max:1.5,near:1.2,far:3,catch:.6,tailDrop:0,ds:.035,
    fact:'은빛 비늘로 덮인 아주 오래된 곤충이에요. 공룡보다 먼저 살았고, 종이와 풀을 갉아 먹어요.',hint:'밤 · 집 안 바닥 (책·선반 근처, 아주 빨라요)'},
  {t:'stick',id:'cellarspider',name:'집유령거미',grp:0,tier:1,n:2,zones:['hwall'],time:'any',min:4,max:6,ds:.035,mx:.3,catch:.85,
    fact:'다리가 몸보다 여섯 배나 길어요. 건드리면 거미줄을 빙빙 흔들어 몸을 흐릿하게 보이게 해요.',hint:'집 안 · 벽과 천장 구석'},
  {t:'redfly',id:'housefly',name:'집파리',grp:0,tier:1,n:2,zones:['hair'],time:'day',min:0.6,max:0.9,speed:2.2,perch:0,catch:.5,fh:[0.6,1.6],
    fact:'1초에 날개를 200번 넘게 쳐요. 발에 난 털로 맛을 느낀대요.',hint:'낮 · 집 안 부엌 근처를 날아다녀요'},
  {t:'cricket',id:'camelcricket',name:'꼽등이',grp:0,tier:2,n:2,zones:['hfloor'],time:'night',min:1.5,max:2.5,catch:.75,
    fact:'날개가 없는 대신 뒷다리가 아주 길어서 높이 뛰어요. 어둡고 축축한 곳을 좋아해요.',hint:'밤 · 부엌과 어두운 구석 바닥'},
  {t:'chameleon',id:'housegecko',name:'집도마뱀붙이',grp:1,tier:2,n:1,zones:['hwall'],time:'night',min:8,max:12,ds:.03,mx:.42,catch:.7,sub:'beetle',
    fact:'발가락 끝 수많은 털 덕분에 벽과 천장을 자유롭게 걸어요. 밤에 불빛에 모인 벌레를 잡아먹어요.',hint:'밤 · 정글·사막·초원·아웃백 텐트 벽 (불빛 근처)'},
  {t:'white',id:'tigermoth',name:'불나방',grp:0,tier:3,n:1,zones:['hair'],time:'night',min:4.5,max:6.5,speed:1.2,perch:0,catch:.6,fh:[1.0,1.9],
    fact:'앞날개는 갈색 무늬, 뒷날개는 주황색에 검은 점이 있어요. 새에게 “나 맛없어!” 하고 알리는 경고색이래요.',hint:'밤 · 집과 텐트 안 불빛 근처'},
  {t:'stick',id:'huntsman',name:'농발거미',grp:0,tier:3,n:1,zones:['hwall'],time:'any',min:7,max:12,ds:.03,mx:.45,near:1.3,far:3.2,catch:.65,
    fact:'다리를 펼치면 손바닥만 해요. 거미줄 없이 재빨리 달려서 바퀴벌레 같은 벌레를 잡아 줘요.',hint:'집·텐트 벽 (한국 집, 정글·초원·아웃백 텐트)'}];
const HOME_ASP={earwig:0.539,silverfish:2.09,cellarspider:1.528,housefly:1.145,camelcricket:1.493,housegecko:2.188,tigermoth:1.515,huntsman:1.533};
Object.defineProperty(REGIONS,'home',{value:{id:'home',name:'집 안'},enumerable:false});
for(const d of HOME_SP){const T0=SPI[d.t];const s=Object.assign({},T0,d,{reg:'home',home:1});delete s.t;delete s.rare;delete s.idx;s._rt=0;
  if(!s.food)s.food=T0.food||FOOD_BY[s.model]||'cricket';SPI[s.id]=s;FIELD_ART[s.id]=HOME_ASP[s.id];}
const HSPL=HOME_SP.map(d=>SPI[d.id]);
const homeDex=()=>HSPL.filter(s=>save.dex[s.id]).length;
regMassC.home=HSPL.reduce((a,s)=>a+spMass(s),0);
/* ---- 저장 v9 ---- */
(function v111Mig(){let h=save.home;if(!h||typeof h!=='object'||Array.isArray(h))h=save.home={};
  for(const k of['loot','met','req'])if(!h[k]||typeof h[k]!=='object'||Array.isArray(h[k]))h[k]={};
  for(const k of['enter','caught','parts','rest','opened'])if(typeof h[k]!=='number')h[k]=0;
  if(!h.gad||typeof h.gad!=='object'||Array.isArray(h.gad))h.gad={};for(const k of['own','lv'])if(!h.gad[k]||typeof h.gad[k]!=='object'||Array.isArray(h.gad[k]))h.gad[k]={};
  if(typeof h.gad.eq!=='string')h.gad.eq='';if(!save.v||save.v<9)save.v=9;persist();})();
/* ---- 상태 ---- */
const HOME={on:false,rec:null,I:null,ret:null,ctx:null,spawned:{},roll:{},lamp0:null,restCD:0,sw:null,npcT:0,err:null};
const HOMES=[];/* 지금 지역의 들어갈 수 있는 집·텐트 */
const _ph111=propHouse;propHouse=function(x,z,ry,roof){_ph111(x,z,ry,roof);try{const i=HOMES.filter(h=>h.type==='house').length;HOMES.push(homeRec('house',x,z,ry,{roof,idx:i}));}catch(e){}};
const _pt111=propTent;propTent=function(x,z,ry,col,style,stripe){_pt111(x,z,ry,col,style,stripe);try{HOMES.push(homeRec('tent',x,z,ry,{col,style,idx:HOMES.filter(h=>h.type==='tent').length}));}catch(e){}};
const HOUSE_NM=['순자 할머니 댁','박 씨 아저씨 댁','하나 박사네 집'];
const TENT_NM={korea:'야영 텐트',jungle:'탐험 가이드 텐트',desert:'레인저 텐트',savanna:'사파리 텐트',outback:'목장 텐트'};
function homeRec(type,x,z,ry,o){const zk=ZN.k||0,reg=REG.id,dd=type==='house'?3.85:2.45,n=[Math.sin(ry),Math.cos(ry)];
  const r={type,x,z,ry,n,door:{x:x+n[0]*dd,z:z+n[1]*dd},reg,zk,idx:o.idx,col:o.col,style:o.style,roof:o.roof};
  r.key=reg+'.'+zk+'.'+(type==='house'?'h':'t')+o.idx;
  r.name=type==='house'?(HOUSE_NM[o.idx]||'마을 집'):(zk>0?'야영 텐트':(TENT_NM[reg]||'베이스캠프 텐트'));r.icon=type==='house'?'🏠':'⛺';return r;}
/* ---- 지형·충돌 바꿔치기 (실내에 있을 때) ---- */
const _ha111=heightAt;heightAt=function(x,z){return HOME.on?HY:_ha111(x,z);};
const _gy111=groundY;groundY=function(x,z){return HOME.on?HY:_gy111(x,z);};
const _r17_111=ride17;ride17=function(dt){if(HOME.on)return;_r17_111(dt);};
/* ---- 재료·텍스처 ---- */
const webTex=canvasTex(128,128,(g,w)=>{g.strokeStyle='rgba(240,240,240,.75)';g.lineWidth=1.2;const cx=4,cy=4;for(let i=0;i<7;i++){const a=i/6*Math.PI/2;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*124,cy+Math.sin(a)*124);g.stroke();}
  for(let r=14;r<124;r+=13){g.beginPath();for(let i=0;i<=6;i++){const a=i/6*Math.PI/2,rr=r*(0.92+0.08*Math.sin(i*2+r));i?g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):g.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}g.stroke();}});
const shaftTex=canvasTex(64,128,(g)=>{const v=g.createLinearGradient(0,0,0,128);v.addColorStop(0,'rgba(255,255,255,.9)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,64,128);
  const h=g.createLinearGradient(0,0,64,0);h.addColorStop(0,'rgba(0,0,0,1)');h.addColorStop(.25,'rgba(0,0,0,0)');h.addColorStop(.75,'rgba(0,0,0,0)');h.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=h;g.fillRect(0,0,64,128);});
const calliTex=canvasTex(256,96,(g)=>{g.fillStyle='#f3ead2';g.fillRect(0,0,256,96);g.strokeStyle='#8a5a2a';g.lineWidth=6;g.strokeRect(3,3,250,90);g.fillStyle='#2a1a10';g.font='bold 44px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('가화만사성',128,50);});
const specTex=canvasTex(128,96,(g)=>{g.fillStyle='#f6f1e2';g.fillRect(0,0,128,96);g.strokeStyle='#5a3a1a';g.lineWidth=6;g.strokeRect(3,3,122,90);g.fillStyle='#3a2418';
  for(let i=0;i<6;i++){const x=24+(i%3)*40,y=30+Math.floor(i/3)*36;g.beginPath();g.ellipse(x,y,6,10,0,0,7);g.fill();g.fillRect(x-1,y-16,2,6);for(const s of[-1,1]){g.beginPath();g.moveTo(x,y);g.lineTo(x+s*10,y-6);g.moveTo(x,y+3);g.lineTo(x+s*10,y+6);g.strokeStyle='#3a2418';g.lineWidth=1.5;g.stroke();}}});
const HM={
  plaster:()=>pmat('hPlaster',()=>mStd({map:ptex('plaster'),color:0xf2e8d4,roughness:.95})),
  floor:()=>pmat('hFloorW',()=>mStd({map:ptex('wood_planks'),color:0xc89a68,roughness:.7})),
  jang:()=>pmat('hJang',()=>mStd({color:0xd39a48,roughness:.42})),
  earth:()=>pmat('hEarth',()=>mStd({color:0x6f5a44,roughness:1})),
  ceil:()=>pmat('hCeil',()=>mStd({map:ptex('plaster'),color:0xe2d4b8,roughness:1})),
  beam:()=>MWD(),
  win:()=>pmat('hWin',()=>mStd({map:latticeTex(),emissiveMap:latticeTex(),roughness:.9,emissive:0xfff0d0,emissiveIntensity:1})),
  dark:()=>pmat('hDark',()=>mStd({color:0x5a3420,roughness:.55})),
  brass:()=>pmat('hBrass',()=>mStd({color:0xc8a040,metalness:.7,roughness:.35})),
  iron:()=>pmat('hIron',()=>mStd({color:0x2a2a2a,metalness:.6,roughness:.5})),
  stove:()=>pmat('hStove',()=>mStd({map:ptex('plaster'),color:0x9a8a7a,roughness:1})),
  onggi:()=>pmat('onggi',()=>mStd({color:0x4a2c1a,roughness:0.25,metalness:0.05})),
  bulb:()=>pmat('hBulb',()=>new T.MeshBasicMaterial({color:0xfff2c0})),
  gap:()=>pmat('hGap',()=>new T.MeshBasicMaterial({color:0xfff0c8})),
  web:()=>pmat('hWeb',()=>new T.MeshBasicMaterial({map:webTex,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.8})),
  shaft:()=>pmat('hShaft',()=>new T.MeshBasicMaterial({map:shaftTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,color:0xffe9b8,opacity:.3,fog:false})),
  col:c=>pmat('hC'+c,()=>mStd({color:c,roughness:.8})),
  tcv:c=>pmat('hTcv'+c,()=>mStd({map:ptex('canvas'),color:new T.Color(c).lerp(new T.Color(0xffffff),0.25),roughness:.95,side:T.DoubleSide,emissive:c,emissiveIntensity:.4})),
  dust:()=>pmat('hDust',()=>new T.PointsMaterial({color:0xfff0d0,map:glowTex,size:0.05,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}))};
function hQuad(a,b,c,d){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,2,2,0,0,2,2,0,2],2));g.computeVertexNormals();return g;}
/* ---- 실내 짓기 도우미 (로컬 좌표 → 월드) ---- */
function hNew(rec){const H={rec,m:rec.type==='house'&&rec.idx===1?-1:1,ox:rec.x,oz:rec.z,G:new T.Group(),sol:[],spots:{hfloor:[],hwall:[],hair:[]},cont:[],shafts:[],win:[]};H.G.position.set(rec.x,HY,rec.z);return H;}
function hB(H,w,h,d,mat,x,y,z,ry=0,su=1,sv=1){const m=addM(H.G,uvs(new T.BoxGeometry(w,h,d),su,sv),mat,x*H.m,y,z,0,ry*H.m,0);m.castShadow=m.receiveShadow=false;return m;}
function hM(H,geo,mat,x,y,z,rx=0,ry=0,rz=0){const m=addM(H.G,geo,mat,x*H.m,y,z,rx,ry*H.m,rz*H.m);m.castShadow=m.receiveShadow=false;return m;}
function hSol(H,x,z,hx,hz){H.sol.push({x:H.ox+x*H.m,z:H.oz+z,hx,hz,ry:0});}
function hW(H,x,z){return [H.ox+x*H.m,H.oz+z];}
function hSpot(H,k,x,y,z,nx=0,ny=1,nz=0){const [wx,wz]=hW(H,x,z);H.spots[k].push({p:new T.Vector3(wx,HY+y,wz),n:new T.Vector3(nx*H.m,ny,nz).normalize()});}
function hWeb(H,x,y,z,ry,s=1){const m=hM(H,new T.PlaneGeometry(0.9*s,0.9*s),HM.web(),x,y,z,0,ry,0);m.renderOrder=3;return m;}
function hWindow(H,x,y,z,nx,nz){const ry=Math.atan2(nx,nz);hM(H,new T.BoxGeometry(1.1,0.9,0.05),HM.win(),x,y,z,0,ry,0);
  for(const s of[-1,1]){hM(H,new T.BoxGeometry(1.24,0.08,0.09),HM.beam(),x,y+s*0.49,z,0,ry,0);}
  const sg=new T.Group();sg.position.set(x*H.m,y+0.4,z);sg.rotation.y=Math.atan2(nx*H.m,nz);const sh=new T.Mesh(new T.PlaneGeometry(1.0,2.8).translate(0,-1.4,0),HM.shaft());sh.rotation.x=-0.72;sh.renderOrder=4;sg.add(sh);H.G.add(sg);H.shafts.push(sh);}
function hWall(H,x1,z1,x2,z2,mat,hh=2.8,y0=0,solid=true){const cx=(x1+x2)/2,cz=(z1+z2)/2,w=Math.max(0.14,Math.abs(x2-x1)),d=Math.max(0.14,Math.abs(z2-z1));hB(H,w,hh,d,mat,cx,y0+hh/2,cz,0,Math.max(w,d)/2.5,hh/2.5);if(solid)hSol(H,cx,cz,w/2,d/2);}
/* 서랍·상자: kind drawer|door|lid|pack|shelf */
function hCont(H,o){const piv=new T.Group();piv.position.set(o.px*H.m,o.py,o.pz);piv.rotation.y=(o.pry||0)*H.m;H.G.add(piv);o.piv=piv;const [wx,wz]=hW(H,o.x,o.z);o.wx=wx;o.wz=wz;o.wy=HY+(o.y||0.6);
  o.key=H.rec.key+':'+H.cont.length;o.open=!!save.home.loot[o.key];o.k0=o.open?1:0;H.cont.push(o);return piv;}
function hContPose(o){const k=o.k0;const p=o.piv;if(!p)return;
  if(o.kind==='drawer'){p.position.z=o.pz+k*0.3*(o.dz??1);p.position.x=o.px*(o.m||1)+k*0.3*(o.dx||0);}
  else if(o.kind==='door')p.rotation.y=(o.pry||0)*(o.m||1)+k*1.25*(o.m||1);
  else if(o.kind==='lid'||o.kind==='pack')p.rotation.x=-k*(o.kind==='pack'?1.6:1.05)*(o.ls||1);
  else if(o.kind==='shelf')p.rotation.z=k*0.25;}
/* ---- 한옥 실내 ---- */
const HPAL=[{fu:0xc8463a,fu2:0xf0a0a8,wd:0x7a3e22},{fu:0x3a6ac8,fu2:0x8ad0a0,wd:0x5a3a20},{fu:0x7a4ab0,fu2:0xf0e0a0,wd:0x6a4a2a}];
function hHouse(H){const P=HPAL[H.rec.idx%3]||HPAL[0],pl=HM.plaster(),bm=HM.beam(),W2=4.5,D2=3,HT=2.8,m=H.m;
  hB(H,3.2,0.1,6,HM.floor(),0,-0.05,0,0,1.6,3);hB(H,2.9,0.1,6,HM.jang(),-3.05,-0.05,0);hB(H,2.9,0.1,6,HM.earth(),3.05,-0.05,0);
  hB(H,9.2,0.1,6.2,HM.ceil(),0,HT+0.05,0,0,3,2);for(let i=0;i<10;i++)hB(H,0.1,0.1,6,bm,-4.05+i*0.9,HT-0.06,0);hB(H,9,0.18,0.18,bm,0,HT-0.16,-0.7);
  hWall(H,-W2,-D2,W2,-D2,pl);hWall(H,-W2,D2,W2,D2,pl);hWall(H,-W2,-D2,-W2,D2,pl);hWall(H,W2,-D2,W2,D2,pl);
  for(const sx of[-1.6,1.6]){hWall(H,sx,-D2,sx,0,pl);hWall(H,sx,1.6,sx,D2,pl);hB(H,0.14,0.7,1.6,pl,sx,2.45,0.8);for(const zz of[0,1.6])hB(H,0.16,2.8,0.16,bm,sx,1.4,zz);}
  for(const a of[[-W2,-D2],[W2,-D2],[-W2,D2],[W2,D2],[-1.6,-D2],[1.6,-D2],[-1.6,D2],[1.6,D2]])hB(H,0.2,2.8,0.2,bm,a[0]+(a[0]>0?-0.08:0.08),1.4,a[1]+(a[1]>0?-0.08:0.08));
  for(const zz of[-D2+0.09,D2-0.09])hB(H,9,0.14,0.05,bm,0,0.07,zz);
  /* 문(닫힌 미닫이 + 틈새 빛) */
  hB(H,1.3,2.15,0.08,bm,0,1.08,D2-0.1);hB(H,1.18,1.0,0.02,HM.win(),0,1.45,D2-0.15);for(const s of[-1,1])hB(H,0.03,2.0,0.03,HM.gap(),s*0.66,1.05,D2-0.16);hB(H,1.3,0.03,0.03,HM.gap(),0,2.17,D2-0.16);
  hB(H,0.9,0.05,0.5,HM.col(0x8a7a5a),0,0.02,D2-0.6);/* 신발 놓는 돌 */for(const s of[-1,1])hB(H,0.12,0.08,0.28,HM.col(0xe8e0d0),0.2+s*0.09,0.08,D2-0.6);
  hWindow(H,-W2+0.1,1.55,0,1,0);hWindow(H,0.55,1.6,-D2+0.1,0,1);hWindow(H,3.2,1.65,-D2+0.1,0,1);hWindow(H,-3.0,1.55,D2-0.1,0,-1);hWindow(H,3.0,1.55,D2-0.1,0,-1);
  /* 안방: 장롱·이불·서랍장·앉은뱅이책상 */
  const wd=HM.col(P.wd);hB(H,1.9,1.95,0.6,wd,-3.1,0.98,-2.62);hB(H,1.96,0.08,0.66,HM.dark(),-3.1,1.99,-2.62);hSol(H,-3.1,-2.62,0.95,0.3);
  hB(H,0.9,1.7,0.04,wd,-3.56,0.98,-2.3);for(const yy of[0.7,1.3])hB(H,0.12,0.04,0.03,HM.brass(),-3.18,yy,-2.27);
  {const piv=hCont(H,{kind:'door',nm:'장롱',x:-3.1,z:-2.1,y:1.0,px:-2.2,py:0,pz:-2.3,pry:0,m});const d=new T.Mesh(new T.BoxGeometry(0.9,1.7,0.04),wd);d.position.set(-0.45*m,0.98,0);piv.add(d);const h=new T.Mesh(new T.BoxGeometry(0.12,0.04,0.03),HM.brass());h.position.set(-0.83*m,1.0,0.03);piv.add(h);}
  hB(H,1.0,0.12,2.0,HM.col(P.fu2),-3.25,0.06,0.5);hB(H,0.95,0.1,1.55,HM.col(P.fu),-3.25,0.17,0.72);hM(H,new T.CylinderGeometry(0.12,0.12,0.5,12),HM.col(0xf4f0e6),-3.25,0.2,-0.32,0,0,Math.PI/2);
  hB(H,0.45,0.9,1.0,wd,-4.22,0.45,1.9);hSol(H,-4.22,1.9,0.23,0.5);for(let i=0;i<3;i++)hB(H,0.03,0.24,0.9,HM.dark(),-3.98,0.2+i*0.28,1.9);
  {const piv=hCont(H,{kind:'drawer',nm:'서랍장',x:-4.0,z:1.9,y:0.8,px:-3.98,py:0.76,pz:1.9,dx:m,dz:0,m});const d=new T.Mesh(new T.BoxGeometry(0.05,0.24,0.9),wd);piv.add(d);const h=new T.Mesh(new T.BoxGeometry(0.03,0.04,0.16),HM.brass());h.position.x=0.03*m;piv.add(h);}
  hB(H,0.9,0.05,0.5,wd,-2.3,0.32,2.4);for(const a of[[-0.4,-0.2],[0.4,-0.2],[-0.4,0.2],[0.4,0.2]])hB(H,0.05,0.3,0.05,wd,-2.3+a[0],0.15,2.4+a[1]);hSol(H,-2.3,2.4,0.45,0.25);
  if(H.rec.idx===2){hM(H,new T.CylinderGeometry(0.05,0.08,0.28,10),HM.iron(),-2.1,0.5,2.4);hB(H,0.3,0.04,0.2,HM.col(0xe0e0e0),-2.5,0.36,2.4);hM(H,new T.PlaneGeometry(0.8,0.6),new T.MeshStandardMaterial({map:specTex,roughness:.9}),-1.685,1.6,-1.6,0,-Math.PI/2*m,0);}
  else hB(H,0.28,0.05,0.2,HM.col(0x3a6a9a),-2.3,0.37,2.4);
  /* 마루: 뒤주·소반·선반·글씨 액자·전구 */
  hB(H,0.9,0.75,0.6,wd,0.9,0.42,-2.62);hSol(H,0.9,-2.62,0.45,0.3);for(const a of[[-0.4,-0.25],[0.4,-0.25],[-0.4,0.25],[0.4,0.25]])hB(H,0.08,0.06,0.08,HM.dark(),0.9+a[0],0.03,-2.62+a[1]);
  {const piv=hCont(H,{kind:'lid',nm:'뒤주',x:0.9,z:-2.4,y:0.8,px:0.9,py:0.8,pz:-2.9,m});const l=new T.Mesh(new T.BoxGeometry(0.92,0.06,0.62),HM.dark());l.position.z=0.3;piv.add(l);}
  hM(H,new T.CylinderGeometry(0.45,0.45,0.04,20),wd,-0.5,0.32,-0.6);for(let i=0;i<4;i++){const a=i/4*6.283+0.78;hB(H,0.05,0.3,0.05,wd,-0.5+Math.cos(a)*0.3,0.15,-0.6+Math.sin(a)*0.3);}hSol(H,-0.5,-0.6,0.32,0.32);
  hM(H,new T.CylinderGeometry(0.07,0.06,0.08,12),HM.col(0xf4f0e6),-0.4,0.38,-0.5);
  hB(H,1.2,0.04,0.3,wd,-0.9,1.75,-2.82);for(const s of[-1,1])hB(H,0.04,0.2,0.26,wd,-0.9+s*0.5,1.65,-2.82);
  {const piv=hCont(H,{kind:'shelf',nm:'선반 바구니',x:-0.9,z:-2.5,y:1.85,px:-0.9,py:1.77,pz:-2.8,m});const b=new T.Mesh(new T.CylinderGeometry(0.2,0.15,0.14,12,1,true),HM.col(0xb08a4a));b.position.y=0.07;b.material.side=T.DoubleSide;piv.add(b);}
  hM(H,new T.CylinderGeometry(0.1,0.12,0.22,12),HM.onggi(),-0.6,1.88,-2.82);
  hM(H,new T.PlaneGeometry(1.2,0.45),new T.MeshStandardMaterial({map:calliTex,roughness:.9}),-1.515,2.15,-0.8,0,Math.PI/2*m,0);
  hB(H,0.02,0.3,0.02,HM.dark(),0,2.62,0);hM(H,new T.SphereGeometry(0.07,12,10),HM.bulb(),0,2.42,0);
  /* 부엌: 부뚜막·가마솥·찬장·항아리·궤짝·마늘 줄 */
  hB(H,1.9,0.8,0.8,HM.stove(),3.4,0.4,-2.55);hSol(H,3.4,-2.55,0.95,0.42);
  for(const a of[[2.9,0.4],[3.9,0.3]]){hM(H,new T.SphereGeometry(a[1],16,10,0,6.283,0,Math.PI/2),HM.iron(),a[0],0.8+a[1]*0.05,-2.55,Math.PI,0,0);hM(H,new T.CylinderGeometry(a[1]*0.9,a[1]*0.95,0.06,16),HM.iron(),a[0],0.83,-2.55);}
  hB(H,0.45,1.6,1.0,wd,4.22,0.8,0.6);hSol(H,4.22,0.6,0.23,0.5);hB(H,0.03,0.04,0.9,HM.dark(),3.98,0.8,0.6);
  {const piv=hCont(H,{kind:'door',nm:'찬장',x:4.0,z:0.6,y:1.1,px:3.98,py:0,pz:1.08,pry:-Math.PI/2,m});const d=new T.Mesh(new T.BoxGeometry(0.46,0.7,0.04),HM.win());d.position.set(-0.23*m,1.2,0);piv.add(d);}
  for(let i=0;i<3;i++){const s=0.95+i*0.12,x=2.1+i*0.42,z=2.5-(i%2)*0.1;const j=hM(H,new T.LatheGeometry([[0,0],[0.18,0],[0.3,0.12],[0.36,0.32],[0.34,0.5],[0.24,0.64],[0.2,0.68],[0.21,0.72],[0,0.72]].map(p=>new T.Vector2(p[0],p[1])),16),HM.onggi(),x,0,z);j.scale.setScalar(s);}hSol(H,2.5,2.5,0.65,0.32);
  hB(H,0.6,0.5,0.55,wd,4.0,0.25,2.3);hSol(H,4.0,2.3,0.3,0.28);
  {const piv=hCont(H,{kind:'lid',nm:'나무 궤짝',x:4.0,z:2.05,y:0.5,px:4.0,py:0.5,pz:2.58,ls:-1,m});const l=new T.Mesh(new T.BoxGeometry(0.62,0.05,0.57),HM.dark());l.position.z=-0.28;piv.add(l);}
  for(let i=0;i<6;i++)hM(H,new T.ConeGeometry(0.035,0.14,6),HM.col(0xc0201a),2.2,1.9-i*0.12,-2.88,Math.PI,0,0);hB(H,0.01,0.8,0.01,HM.col(0xd8c8a0),2.2,1.95,-2.88);
  if(H.rec.idx===1){for(let i=0;i<5;i++)hM(H,new T.CylinderGeometry(0.07,0.07,0.6,8),HM.col(0x8a6440),2.0+i*0.15,0.08+(i%2)*0.12,-1.6,0,0.2,Math.PI/2);hSol(H,2.3,-1.6,0.45,0.3);}
  /* 거미줄·먼지 */
  hWeb(H,-W2+0.35,HT-0.3,-D2+0.35,Math.PI/4);hWeb(H,W2-0.35,HT-0.3,-D2+0.35,-Math.PI/4);hWeb(H,-W2+0.35,HT-0.3,D2-0.35,Math.PI*3/4,0.8);hWeb(H,1.95,HT-0.3,-D2+0.35,Math.PI/4,0.7);hWeb(H,W2-0.3,0.35,D2-0.3,-Math.PI*3/4,0.6);
  /* 친구들이 숨는 곳 */
  for(const a of[[-3.25,1.55],[-3.7,-0.5],[-3.6,1.9],[-3.1,-1.95],[1.3,-2.0],[-1.25,2.55],[2.1,-1.9],[4.0,-1.7],[2.4,1.9],[4.1,2.6],[2.1,0.0],[-2.0,-1.2],[0.6,2.4]])hSpot(H,'hfloor',a[0],0,a[1]);
  for(const a of[[-1.0,-D2+0.1,0,1],[2.4,-D2+0.1,0,1],[4.2,-D2+0.1,0,1],[-3.8,D2-0.1,0,-1],[-1.9,D2-0.1,0,-1],[1.9,D2-0.1,0,-1],[3.9,D2-0.1,0,-1],[-W2+0.1,-1.2,1,0],[-W2+0.1,0.9,1,0],[W2-0.1,-1.3,-1,0],[W2-0.1,1.9,-1,0],[-1.53,-2.0,1,0],[1.53,2.2,-1,0],[1.67,-1.8,1,0]])
    hSpot(H,'hwall',a[0],R(1.0,2.3),a[1],a[2],0,a[3]);
  for(const a of[[-3,0.6],[0,0.2],[3,-0.6],[0,1.8],[2.8,1.0],[-2.6,-1.2]])hSpot(H,'hair',a[0],0,a[1]);
  H.box=[-W2+0.15,W2-0.15,-D2+0.15,D2-0.15,HT-0.15];H.entry=[0,2.25];H.exit=[0,2.55];H.bed=[-3.25,0.5];H.lamp=[0,2.3,0];H.npc=[[-0.6,-1.9,0],[-2.6,-0.9,Math.PI/2]];
  H.dust=[-W2,W2,0.2,HT-0.2,-D2,D2];}
/* ---- 텐트 실내 ---- */
function hTent(H){const r=H.rec,cv=HM.tcv(r.col||0xe07a2a),wall=r.style==='wall',L=2.4,RH=2.6,WD=wall?2.2:2.3;H.cv=cv;
  hB(H,WD*2+0.2,0.05,L*2+0.1,HM.col(0x3d5a3a),0,-0.02,0);hB(H,1.5,0.02,2.2,HM.col(r.reg==='desert'?0xb0402a:r.reg==='jungle'?0x2a6a8a:0x8a3a3a),0,0.02,0.1);
  if(wall){for(const s of[-1,1]){hM(H,hQuad([s*WD,0,-L],[s*WD,0,L],[s*WD,1.7,L],[s*WD,1.7,-L]),cv,0,0,0);hM(H,hQuad([s*WD,1.7,-L],[s*WD,1.7,L],[0,RH,L],[0,RH,-L]),cv,0,0,0);hSol(H,s*(WD-0.05),0,0.05,L);}
    hM(H,hQuad([-WD,0,-L],[WD,0,-L],[WD,1.7,-L],[-WD,1.7,-L]),cv,0,0,0);hM(H,triGeo([[-WD,1.7,-L],[WD,1.7,-L],[0,RH,-L]]),cv,0,0,0);
    hM(H,hQuad([-WD,0,L],[-0.5,0,L],[-0.5,1.7,L],[-WD,1.7,L]),cv,0,0,0);hM(H,hQuad([0.5,0,L],[WD,0,L],[WD,1.7,L],[0.5,1.7,L]),cv,0,0,0);hM(H,hQuad([-0.5,0,L],[0.5,0,L],[0.5,1.7,L],[-0.5,1.7,L]),HM.tcv(0x2a2620),0,0,-0.01);hM(H,triGeo([[-WD,1.7,L],[WD,1.7,L],[0,RH,L]]),cv,0,0,0);
    for(const s of[-1,1])for(const zz of[-L,L])hB(H,0.05,1.7,0.05,HM.iron(),s*(WD-0.03),0.85,zz-Math.sign(zz)*0.03);}
  else{for(const s of[-1,1]){hM(H,hQuad([s*WD,0,-L],[s*WD,0,L],[0,RH,L],[0,RH,-L]),cv,0,0,0);hSol(H,s*1.32,0,0.05,L);}
    hM(H,triGeo([[-WD,0,-L],[WD,0,-L],[0,RH,-L]]),cv,0,0,0);hM(H,triGeo([[-WD,0,L],[-0.02,0,L],[0,RH,L]]),cv,0,0,0);hM(H,triGeo([[0.02,0,L],[WD,0,L],[0,RH,L]]),cv,0,0,0);
    for(const zz of[-L+0.05,L-0.05])hB(H,0.05,RH,0.05,HM.iron(),0,RH/2,zz);}
  hM(H,new T.CylinderGeometry(0.03,0.03,L*2,8),HM.iron(),0,RH-0.06,0,Math.PI/2,0,0);
  hB(H,0.03,1.9,0.012,HM.gap(),0,0.95,L-0.03);hSol(H,0,-L,WD,0.06);hSol(H,0,L,WD,0.06);
  /* 랜턴 */
  hB(H,0.01,0.35,0.01,HM.iron(),0,RH-0.25,-0.4);hM(H,new T.CylinderGeometry(0.09,0.11,0.2,10),HM.bulb(),0,RH-0.52,-0.4);hM(H,new T.CylinderGeometry(0.11,0.11,0.03,10),HM.iron(),0,RH-0.4,-0.4);hM(H,new T.CylinderGeometry(0.12,0.12,0.03,10),HM.iron(),0,RH-0.64,-0.4);
  /* 침낭 */
  const bx=wall?-1.6:-1.55,bag=HM.col(r.reg==='korea'?0x2a6a4a:r.reg==='desert'?0x3a5a9a:0xc85a2a);hB(H,0.78,0.16,1.9,bag,bx,0.09,0.2);hB(H,0.7,0.06,0.9,HM.col(0x8a8a7a),bx,0.2,0.62);hM(H,new T.CylinderGeometry(0.11,0.11,0.6,12),HM.col(0xe8e0c8),bx,0.17,-0.95,0,0,Math.PI/2);
  /* 상자·배낭·탁자 */
  const cx=wall?1.6:1.5;hB(H,0.62,0.45,0.5,MW(),cx,0.23,-1.55);if(wall)hSol(H,cx,-1.55,0.31,0.25);
  {const piv=hCont(H,{kind:'lid',nm:'탐험 상자',x:cx,z:-1.55,y:0.45,px:cx,py:0.46,pz:-1.8});const l=new T.Mesh(new T.BoxGeometry(0.64,0.05,0.52),MWD());l.position.z=0.25;piv.add(l);}
  const pk=HM.col(r.reg==='jungle'?0x5a6a2a:0x8a4a2a);hB(H,0.42,0.55,0.28,pk,cx,0.28,0.9);hB(H,0.3,0.2,0.08,pk,cx,0.2,1.07);if(wall)hSol(H,cx,0.9,0.22,0.16);
  {const piv=hCont(H,{kind:'pack',nm:'배낭',x:cx,z:0.9,y:0.55,px:cx,py:0.55,pz:0.76});const f=new T.Mesh(new T.BoxGeometry(0.43,0.05,0.3),pk);f.position.z=0.15;piv.add(f);}
  hB(H,0.72,0.04,0.46,MW(),0,0.5,-1.95);for(const s of[-1,1])hB(H,0.04,0.48,0.04,HM.iron(),s*0.3,0.25,-1.95);hSol(H,0,-1.95,0.38,0.25);
  hB(H,0.5,0.005,0.36,HM.col(0xe8dcb0),0,0.525,-1.95);hM(H,new T.CylinderGeometry(0.045,0.04,0.1,10),HM.col(r.reg==='korea'?0xd03a2a:0x2a5a9a),0.22,0.57,-1.85);
  if(r.reg==='jungle'){for(let i=0;i<5;i++)hM(H,new T.CylinderGeometry(0.03,0.025,0.2,6),HM.col(0xf0d040),0.15+i*0.05,RH-0.75,0.8,0,0,0.5);}
  else if(r.reg==='desert'){hM(H,new T.CylinderGeometry(0.09,0.09,0.25,12),HM.col(0x7a8a9a),-0.2,0.66,-1.95);}
  else if(r.reg==='savanna'){for(let i=0;i<3;i++){const a=i/3*6.283;hB(H,0.025,0.9,0.025,HM.iron(),0.9+Math.cos(a)*0.15,0.45,-1.0+Math.sin(a)*0.15);}hB(H,0.2,0.14,0.12,HM.col(0x1a1a1a),0.9,0.95,-1.0);}
  else if(r.reg==='outback'){hM(H,new T.CylinderGeometry(0.22,0.22,0.02,16),HM.col(0x8a6a3a),-0.9,1.5,-2.32,Math.PI/2,0,0);hM(H,new T.CylinderGeometry(0.11,0.12,0.1,12),HM.col(0x8a6a3a),-0.9,1.5,-2.28,Math.PI/2,0,0);}
  else{hM(H,new T.CylinderGeometry(0.14,0.12,0.1,12),HM.iron(),-0.15,0.58,-1.95);}
  hWeb(H,0,RH-0.35,-L+0.3,0,0.6);hWeb(H,wall?-WD+0.3:-0.5,wall?1.5:1.6,-L+0.12,0,0.5);
  for(const a of[[0.9,-1.0],[-1.0,-1.7],[-1.1,1.5],[1.1,1.7],[0.0,-1.2],[-0.9,-0.4],[0.6,0.4]])hSpot(H,'hfloor',a[0],0,a[1]);
  for(const a of[[-0.6,1.0],[0.55,1.35],[0.0,1.75],[-0.3,0.75]])hSpot(H,'hwall',a[0],a[1],-L+0.08,0,0,1);for(const s of[-1,1])hSpot(H,'hwall',s*0.85,0.85,L-0.08,0,0,-1);
  if(wall)for(const s of[-1,1])for(const zz of[-1,1])hSpot(H,'hwall',s*(WD-0.08),R(0.8,1.5),zz,-s,0,0);
  for(const a of[[0,0],[0,-1],[0.3,1]])hSpot(H,'hair',a[0],0,a[1]);
  const ix=wall?1.75:1.0;H.box=[-ix-0.3,ix+0.3,-L+0.15,L-0.15,wall?2.3:2.1];H.entry=[0,1.3];H.exit=[0,2.05];H.bed=[bx,0.2];H.lamp=[0,RH-0.6,-0.4];H.npc=[[0.5,-1.2,0],[-0.45,-0.6,0]];H.dust=[-ix,ix,0.2,RH-0.4,-L,L];}
/* 먼지 알갱이 */
function hDust(H){const d=H.dust,N=QL===0?40:80,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=R(d[0],d[1])*H.m;pos[i*3+1]=R(d[2],d[3]);pos[i*3+2]=R(d[4],d[5]);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));const p=new T.Points(g,HM.dust());p.frustumCulled=false;p.renderOrder=5;H.G.add(p);H.dustP=p;H.dustV=Array.from({length:N},()=>[R(-0.03,0.03),R(-0.02,0.02),R(-0.03,0.03)]);}
/* ---- 전리품 ---- */
function hHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function hRng(s){let a=hHash(s);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const GAD={sling:{n:'새총',i:'🪨',d:'나무 위·높은 곳 벌레를 맞혀 떨어뜨려요 (잠깐 어질어질)'},torch:{n:'횃불',i:'🔥',d:'켜면 밤·실내가 환해지고 나방·반딧불이가 불빛으로 모여요'},pole:{n:'긴 장대',i:'🎋',d:'높은 곳을 휘저어 나무 위·벽 위 친구를 떨어뜨려요'}};
const GAD_FIX={'korea.0.h0:0':'sling','korea.0.h1:5':'pole','korea.0.h2:1':'torch'};/* 장롱 / 나무 궤짝 / 서랍장 */
function lootOf(o){const f=GAD_FIX[o.key];if(f&&!save.home.gad.own[f])return {g:f};if(f)return {p:2,c:60};
  const r=hRng(o.key),x=r();if(x<0.38)return {c:40+Math.round(r()*8)*10};if(x<0.58)return {s:2+Math.floor(r()*4)};if(x<0.82)return {p:1+(r()<0.35?1:0),c:20};
  return {it:pick(['honey','worm','fruit','bandage','lamp','perfume']),n:1};}
function lootTxt(L){const a=[];if(L.g)a.push(`${GAD[L.g].i} ${GAD[L.g].n}`);if(L.c)a.push(`🪙 ${L.c}`);if(L.s)a.push(`✨ ${L.s}`);if(L.p)a.push(`🔩 부품 ${L.p}`);if(L.it)a.push(`${ITEMS[L.it].i} ${ITEMS[L.it].n} ${L.n||1}`);return a.join(' · ');}
function giveLoot(L){if(L.g){save.home.gad.own[L.g]=1;save.home.gad.lv[L.g]=save.home.gad.lv[L.g]||1;if(!save.home.gad.eq)save.home.gad.eq=L.g;}
  if(L.p)save.home.parts+=L.p;if(L.it){if((save.items[L.it]||0)<itemCap()){save.items[L.it]=(save.items[L.it]||0)+(L.n||1);$('#bBag').classList.add('dot');}else{L.c=(L.c||0)+(ITEMS[L.it].c||40);L.it=null;}}
  addCur(L.c||0,L.s||0);}
function openCont(o){if(o.open){toast(`${o.nm}${josa(o.nm,'은','는')} 이미 비어 있어요`);return;}o.open=true;save.home.loot[o.key]=1;save.home.opened++;const L=lootOf(o);giveLoot(L);persist();
  o.anim=0.001;sfx(L.g?'rare':'ok');vib(L.g?HAP.rare:HAP.ui);noise(0.18,900,0.12,'bandpass',400);try{cBurst('spark',_cv.set(o.wx,o.wy,o.wz),L.g?26:12,0.7);}catch(e){}
  if(L.g){toast(`${GAD[L.g].i} ${o.nm}에서 '${GAD[L.g].n}'${josa(GAD[L.g].n,'을','를')} 찾았어요! ${GAD[L.g].d} · 오른쪽 아래 도구 버튼으로 써요`,5);$('#bGad').classList.add('new');}
  else toast(`${o.nm}${josa(o.nm,'을','를')} 열었더니… ${lootTxt(L)}!`,3);updBag111();achSoon();}
/* ---- 들어가기 / 나가기 ---- */
function homeBuild(rec){const H=hNew(rec);if(rec.type==='house')hHouse(H);else hTent(H);hDust(H);
  for(const o of H.cont){o.m=H.m;hContPose(o);}scene.add(H.G);H.G.updateMatrixWorld(true);
  const [lx,lz]=hW(H,H.lamp[0],H.lamp[2]);H.lampPos=new T.Vector3(lx,HY+H.lamp[1],lz);
  const b=H.box;H.wbox=[H.ox+Math.min(b[0]*H.m,b[1]*H.m),H.ox+Math.max(b[0]*H.m,b[1]*H.m),H.oz+b[2],H.oz+b[3],b[4]];
  H.pool=homePool(rec);return H;}
function homePool(rec){if(rec.type==='house')return {earwig:2,silverfish:1,cellarspider:2,housefly:2,camelcricket:2,tigermoth:1,huntsman:1,_r:{tigermoth:0.6,huntsman:0.3}};
  if(rec.reg==='korea')return {earwig:2,cellarspider:2,camelcricket:1,tigermoth:1,housefly:1,_r:{tigermoth:0.5}};
  const p={housefly:2,cellarspider:1,housegecko:1,tigermoth:1,earwig:1,_r:{tigermoth:0.5,huntsman:0.55}};if(rec.reg!=='desert')p.huntsman=1;else p.silverfish=1;return p;}
function homeDispose(){const H=HOME.I;if(!H)return;scene.remove(H.G);H.G.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!o.material.userData.shared&&o.material!==HM.web()){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(!m.userData||!m.userData.shared)m.dispose();}});HOME.I=null;}
function homeClear(){for(const c of[...creatures])removeCreature(c);}
function homeEnter(rec){if(HOME.on||cine)return;
  if(ANOM.on){toast('🌀 이상 공간의 문은 굳게 닫혀 있어요');return;}
  if(RIDE.on){if(VEH[RIDE.id]&&VEH[RIDE.id].water){toast('배에서 내린 뒤 들어갈 수 있어요');return;}rideToggle();RIDE.tw=0;if(RIDE.park){const t=[Math.cos(rec.ry),-Math.sin(rec.ry)];RIDE.park.x=rec.door.x+t[0]*2.4+rec.n[0]*0.6;RIDE.park.z=rec.door.z+t[1]*2.4+rec.n[1]*0.6;RIDE.park.h=rec.ry;}}
  try{noise(0.3,500,0.12,'lowpass',200);tone(240,0.05,0.12,'triangle',0.05,180);}catch(e){}
  fadeDo(()=>{HOME.ret={x:player.x,z:player.z,yaw:player.yaw};homeClear();
    HOME.sw={trees:W.trees,boulders:W.boulders,stones:W.stones,flowers:W.flowers,solids:W.solids,cacti:W.cacti,plane:W.plane};
    const H=homeBuild(rec);HOME.I=H;HOME.rec=rec;HOME.on=true;
    W.trees=[];W.boulders=[];W.stones=[];W.flowers=[];W.cacti=[];W.plane=null;W.solids=H.sol;
    for(const k in H.spots)W.ZS[k]=H.spots[k];for(const sp of HSPL)delete W.spotCache[sp.id];
    world.visible=false;water.visible=false;clouds.visible=false;document.body.classList.add('inHome');
    const [ex,ez]=hW(H,H.entry[0],H.entry[1]);player.x=ex;player.z=ez;player.yaw=0;player.pitch=-0.05;player.kx=player.kz=0;
    HOME.spawned={};HOME.roll={};homeSpawn(true);npcRefresh(true);
    save.home.enter++;persist();updChips();achSoon();
    const first=save.home.enter===1;toast(`${rec.icon} ${rec.name}에 들어왔어요.${first?' 서랍·상자를 열어 보고, 벽과 바닥 구석의 친구들도 찾아봐요!':''} 나갈 땐 문 앞에서 '나가기'`,first?4.6:3);},rec.type==='house'?'🚪 실례합니다…':'⛺ 텐트 속으로…');}
function homeLeave(now0){if(!HOME.on)return;const go=()=>{const rec=HOME.rec;homeClear();npcRefresh(true,true);homeDispose();
    const S=HOME.sw;if(S){W.trees=S.trees;W.boulders=S.boulders;W.stones=S.stones;W.flowers=S.flowers;W.solids=S.solids;W.cacti=S.cacti;W.plane=S.plane;}HOME.sw=null;
    for(const k of['hfloor','hwall','hair'])delete W.ZS[k];for(const sp of HSPL)delete W.spotCache[sp.id];
    HOME.on=false;HOME.rec=null;world.visible=true;water.visible=true;clouds.visible=true;document.body.classList.remove('inHome');
    player.x=rec.door.x;player.z=rec.door.z;player.yaw=rec.ry+Math.PI;player.pitch=0;player.kx=player.kz=0;manage(true);npcRefresh(true);updChips();};
  if(now0){go();return;}fadeDo(go,'🌳 밖으로…');}
/* ---- 실내 친구 나오기 ---- */
function homeSpawn(initial){const H=HOME.I;if(!H)return;
  for(const c of[...creatures])if(!c.sp.home||(!timeOk(c.sp)&&c.dist>3&&c.stun<=0))removeCreature(c);
  for(const id in H.pool){if(id==='_r')continue;const sp=SPI[id];if(!sp||!timeOk(sp))continue;const n=H.pool[id];
    if(sp.tier>=3){if(HOME.roll[id]===undefined)HOME.roll[id]=Math.random()<Math.min(0.95,((H.pool._r||{})[id]||0.4)*luck());if(!HOME.roll[id])continue;}
    const have=creatures.filter(c=>c.sp===sp).length,cap=n+1-(HOME.spawned[id]||0);let need=Math.min(n-have,cap);if(need<=0)continue;
    const sps=spotsFor(sp);if(!sps.length)continue;
    for(let k=0;k<need;k++)for(let i=0;i<10;i++){const o=pick(sps);if(Math.hypot(o.p.x-player.x,o.p.z-player.z)<1.6)continue;makeCreature(sp,o);HOME.spawned[id]=(HOME.spawned[id]||0)+1;break;}}}
const _man111=manage;manage=function(initial){if(HOME.on){homeSpawn(initial);return;}_man111(initial);};
const _nf111=newFly;newFly=function(c){if(HOME.on&&HOME.I){const B=HOME.I.wbox,f=c.sp.fh||[0.8,1.6];c.target.set(R(B[0]+0.4,B[1]-0.4),HY+R(f[0],Math.min(f[1],B[4]-0.3)),R(B[2]+0.4,B[3]-0.4));return;}_nf111(c);};
const _sf111=startleFly;startleFly=function(c){_sf111(c);if(HOME.on&&HOME.I){const B=HOME.I.wbox;c.target.x=clamp(c.target.x,B[0]+0.3,B[1]-0.3);c.target.z=clamp(c.target.z,B[2]+0.3,B[3]-0.3);c.target.y=clamp(c.target.y,HY+0.5,HY+B[4]-0.2);}};
const _nw111=newWalk;newWalk=function(c,r,away){_nw111(c,r,away);if(HOME.on&&HOME.I){const B=HOME.I.wbox;c.target.x=clamp(c.target.x,B[0]+0.2,B[1]-0.2);c.target.z=clamp(c.target.z,B[2]+0.2,B[3]-0.2);c.target.y=HY;}};
const _uc111=updCreature;updCreature=function(c,dt,t){_uc111(c,dt,t);if(HOME.on&&HOME.I&&!c.gone){const B=HOME.I.wbox,p=c.pos;const x=clamp(p.x,B[0],B[1]),z=clamp(p.z,B[2],B[3]),y=Math.min(p.y,HY+B[4]);if(x!==p.x||z!==p.z||y!==p.y){p.x=x;p.z=z;p.y=y;c.mesh.position.copy(p);}}};
const _gi111=gotIt;gotIt=function(c,how){try{if(c&&c.sp&&!cine)homeOnCatch(c.sp);}catch(e){}return _gi111(c,how);};
/* ---- 사람(NPC) ---- */
const NPCS=[
  {id:'grandma',reg:'korea',hk:0,name:'순자 할머니',job:'마을 어른',em:'👵',lk:{skin:0xf0c8a0,shirt:0xe8d8f0,pants:0x6a4a8a,hair:0xdedede,h:1.48,hat:'bun'},
    when:(n,r)=>n||r?'in':'yard',where:'한국 마을 · 낮엔 마당, 밤·비 오는 날엔 집 안',
    hi:['아이고, 우리 꼬마 채집왕 왔구나!','더운데 시원한 식혜 한 잔 할래?','오늘도 친구들 많이 만났니?'],
    tip:['우리 집 장롱 뒤엔 집게벌레가 자주 숨어. 이불 밑도 잘 봐.','밤에 불 켜 두면 불나방이 방 안으로 날아든단다.','개울가 반딧불이는 밤에 제일 예뻐.'],
    req:[{pool:['firefly'],n:1,say:'반딧불이를 보면 옛날 생각이 나… 한 마리만 잡아서 보여 줄래?',rw:{c:150,s:3}},{pool:['cicada'],n:2,say:'요즘 매미 소리가 덜 들려. 참매미 두 마리만 찾아 줄래?',rw:{c:250,it:'honey',n:2}}]},
  {id:'woodcutter',reg:'korea',hk:1,name:'박 씨 아저씨',job:'나무꾼',em:'🪓',lk:{skin:0xd8a878,shirt:0x6a8a4a,pants:0x4a4a3a,hair:0x2a2018,h:1.72,hat:'straw'},
    when:(n,r)=>n||r?'in':'yard',where:'한국 마을 · 낮엔 마당, 밤·비 오는 날엔 집 안',
    hi:['허허, 나무 하러 가던 길이었는데 반갑구나.','숲에서 길 잃지 말고 다니거라.'],
    tip:['참나무에 수액 자국이 있으면 밤에 사슴벌레가 와.','긴 장대로 나무 위를 살살 휘저으면 벌레가 툭 떨어지지.'],
    req:[{pool:['stag','kingstag'],n:1,say:'참나무에 사슴벌레가 산다던데, 한 마리 잡아 와 보련?',rw:{c:220,p:2}},{pool:['longhorn','rhino'],n:1,say:'하늘소가 내 장작을 갉아먹는 것 같구나. 한 마리만 잡아 다오.',rw:{c:320,p:3}}]},
  {id:'doctor',reg:'korea',hk:2,name:'하나 박사',job:'곤충 박사',em:'🔬',lk:{skin:0xf2cba8,shirt:0xf4f4f4,pants:0x3a4a6a,hair:0x3a2418,h:1.62,hat:'glasses'},
    when:(n,r)=>n&&!r?'yard':'in',where:'한국 마을 · 낮엔 집 안 연구실, 맑은 밤엔 마당',
    hi:['어서 와! 오늘은 어떤 친구를 관찰했니?','곤충은 다리가 6개, 거미는 8개라는 거 알지?'],
    tip:['집 안에도 생물이 많아. 좀은 공룡보다 먼저 살았던 곤충이야!','꼽등이는 밤에 부엌처럼 축축한 곳을 좋아해.','희귀한 친구는 감지 지도를 올리면 더 잘 보여.'],
    req:[{pool:['earwig'],n:1,say:'집게벌레를 연구 중인데 관찰할 친구가 필요해. 집 안에서 한 마리 찾아 줄래?',rw:{c:150,s:5}},{pool:['camelcricket'],n:1,say:'밤에 부엌에 나오는 꼽등이를 관찰하고 싶어. 도와줄래?',rw:{c:260,p:2,hint:1}}]},
  {id:'kid',reg:'korea',hk:1,name:'민준이',job:'옆집 친구',em:'🧒',lk:{skin:0xf2cba8,shirt:0xf2b32a,pants:0x2a5aa8,hair:0x1a1410,h:1.18,hat:'cap'},kid:1,
    when:(n,r)=>n?null:r?'in':'yard',where:'한국 마을 · 낮에만 (비 오면 집 안)',
    hi:['안녕! 같이 놀자!','나도 채집왕 될 거야!'],
    tip:['풀밭에서 살금살금 걸으면 메뚜기가 덜 놀라.','비 오는 날엔 개구리가 엄청 많이 나와!'],
    req:[{pool:['hopper','banga'],n:2,say:'메뚜기 두 마리 잡기 시합하자! 먼저 잡아 오면 내 보물 줄게!',rw:{c:120,it:'worm',n:1}},{pool:['lady'],n:1,say:'무당벌레 한 마리만 보여 줘! 점이 몇 개인지 세 보고 싶어.',rw:{c:160,s:3}}]},
  {id:'guide',reg:'jungle',hk:'camp',name:'카를로스',job:'정글 탐험 가이드',em:'🧭',lk:{skin:0xb07a50,shirt:0x8a7a4a,pants:0x5a4a2a,hair:0x1a1410,h:1.75,hat:'safari'},
    when:(n,r)=>n||r?'in':'yard',where:'정글 베이스캠프 · 낮엔 마당, 밤·비엔 텐트 안',
    hi:['올라! 정글에 온 걸 환영해!','물 많이 마시고 다녀. 정글은 덥거든.'],
    tip:['모르포나비는 햇빛 드는 꽃밭에서 파랗게 반짝여.','헤라클레스장수풍뎅이는 밤에 큰 나무에 와.'],
    req:[{pool:['morpho'],n:1,say:'모르포나비를 보고 싶다는 손님이 있어. 한 마리 잡아 줄래?',rw:{c:260,s:4}},{pool:['herc','goliath'],n:1,say:'정글에서 제일 힘센 딱정벌레를 보여 줘!',rw:{c:400,p:3,hint:1}}]},
  {id:'fisher',reg:'jungle',hk:'camp',name:'아나 아주머니',job:'강 낚시꾼',em:'🎣',lk:{skin:0xa87048,shirt:0x2a8a8a,pants:0x3a3a5a,hair:0x2a1810,h:1.6,hat:'scarf'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'정글 베이스캠프 마당 · 낮에만',
    hi:['쉿, 물고기 놀라겠다!','오늘은 강물이 맑네.'],
    tip:['피라냐는 무리 지어 다녀. 뜰채를 빨리 써야 해.','아로와나는 물 위로 튀어 올라 벌레를 잡아먹어.'],
    req:[{pool:['neon','angel'],n:2,say:'예쁜 물고기 두 마리만 떠다 줄래? 손녀한테 보여 주고 싶어.',rw:{c:220,it:'worm',n:2}},{pool:['arowana','piranha'],n:1,say:'강의 큰 물고기를 보고 싶구나. 하나만!',rw:{c:380,p:2}}]},
  {id:'ranger',reg:'desert',hk:'camp',name:'존 레인저',job:'사막 레인저',em:'🤠',lk:{skin:0xe0b088,shirt:0xc8a060,pants:0x6a5a3a,hair:0x8a6a3a,h:1.78,hat:'cowboy'},
    when:(n,r)=>n||r?'in':'yard',where:'사막 베이스캠프 · 낮엔 마당, 밤엔 텐트 안',
    hi:['하이! 햇볕 조심해, 꼬마 탐험가.','사막은 밤이 진짜야.'],
    tip:['전갈은 밤에 바위 근처를 돌아다녀. 조심히!','방울뱀 소리가 나면 천천히 물러서.'],
    req:[{pool:['dlizard','horned'],n:1,say:'도마뱀이 몇 마리 사는지 조사 중이야. 한 마리 잡아 줄래?',rw:{c:240,p:2}},{pool:['scorp','tarantula'],n:1,say:'밤의 사막 친구를 기록하고 싶어. 전갈이나 타란툴라 한 마리!',rw:{c:380,s:6,hint:1}}]},
  {id:'stargazer',reg:'desert',hk:'camp',name:'루나',job:'별 관측가',em:'🔭',lk:{skin:0xf0c8a8,shirt:0x2a2a6a,pants:0x1a1a3a,hair:0xe8c860,h:1.64,hat:'beanie'},
    when:(n,r)=>n&&!r&&WX.id!=='fog'?'yard':null,where:'사막 베이스캠프 마당 · 맑은 밤에만',
    hi:['저기 봐, 은하수야!','밤하늘이 이렇게 맑은 날은 드물어.'],
    tip:['쇠똥구리는 은하수를 보고 길을 찾는대.','달밤엔 희귀한 친구를 만날 운이 좋아져.'],
    req:[{pool:['housegecko'],n:1,say:'텐트 불빛에 도마뱀붙이가 온대. 한 마리 보여 줄래?',rw:{c:260,s:6}},{pool:['tigermoth'],n:1,say:'불나방 날개 무늬를 별자리처럼 그려 보고 싶어.',rw:{c:360,p:3}}]},
  {id:'photographer',reg:'savanna',hk:'camp',name:'아미나',job:'야생 사진작가',em:'📷',lk:{skin:0x6a4228,shirt:0xe8d8a8,pants:0x6a6a4a,hair:0x1a1410,h:1.68,hat:'safari'},
    when:(n,r)=>n?null:r?'in':'yard',where:'초원 베이스캠프 · 낮에만 (비 오면 텐트 안)',
    hi:['찰칵! 앗, 미안. 풍경이 너무 멋져서.','오늘은 빛이 정말 좋아.'],
    tip:['동물들은 바람 반대쪽에서 다가가야 덜 놀라.','물웅덩이 근처에서 기다리면 많은 친구가 와.'],
    req:[{pool:['egrass'],n:2,say:'화려한메뚜기 색을 사진으로 남기고 싶어. 두 마리만!',rw:{c:220,s:4}},{pool:['warthog','springbok'],n:1,say:'그물로 살짝 묶어서 보여 주면 가까이서 찍을 수 있을 텐데…',rw:{c:420,p:3}}]},
  {id:'safari',reg:'savanna',hk:'camp',name:'키보 아저씨',job:'사파리 가이드',em:'🦓',lk:{skin:0x5a3a22,shirt:0x6a7a3a,pants:0x4a4a2a,hair:0x1a1410,h:1.8,hat:'cap'},
    when:(n,r)=>n||r?'in':'yard',where:'초원 베이스캠프 · 낮엔 마당, 밤·비엔 텐트 안',
    hi:['잠보! 초원에 온 걸 환영해.','사자는 낮에 주로 낮잠을 자.'],
    tip:['기린 근처엔 새들이 자주 모여.','텐트 벽에 농발거미가 붙어 있어도 놀라지 마. 착한 친구야.'],
    req:[{pool:['tilapia'],n:2,say:'저녁거리… 아니, 관찰용 틸라피아 두 마리!',rw:{c:200,it:'worm',n:1}},{pool:['huntsman'],n:1,say:'텐트에 사는 농발거미를 보여 줄래? 벌레를 잡아 주는 고마운 친구야.',rw:{c:320,p:2,hint:1}}]},
  {id:'rancher',reg:'outback',hk:'camp',name:'잭 아저씨',job:'목장 주인',em:'🐑',lk:{skin:0xe8b890,shirt:0xa84a3a,pants:0x3a4a6a,hair:0xb8a070,h:1.82,hat:'cowboy'},
    when:(n,r)=>n?'in':'yard',where:'아웃백 베이스캠프 · 낮엔 마당, 밤엔 텐트 안',
    hi:['굿다이, 마이트! 반가워.','캥거루가 울타리를 또 넘었어.'],
    tip:['블루텅스킨크는 혀가 파래서 금방 알아볼 수 있어.','웜뱃은 밤에 굴에서 나와.'],
    req:[{pool:['bluetongue','thorny'],n:1,say:'목장에 도마뱀 친구가 사는지 궁금해. 한 마리 보여 줄래?',rw:{c:240,p:2}},{pool:['wombat','dingo'],n:1,say:'밤에 울타리 근처를 지나가는 녀석을 그물로 확인해 줄래?',rw:{c:420,s:8}}]},
  {id:'painter',reg:'outback',hk:'camp',name:'엠마',job:'풍경 화가',em:'🎨',lk:{skin:0xf2d0b0,shirt:0x7a4ab0,pants:0x2a2a2a,hair:0xc85a2a,h:1.66,hat:'beanie'},
    when:(n,r)=>n?null:r?'in':'yard',where:'아웃백 베이스캠프 · 낮에만 (비 오면 텐트 안)',
    hi:['이 붉은 땅 색을 어떻게 칠하지?','앉아서 같이 그릴래?'],
    tip:['율리시스나비는 파란 날개가 번쩍여서 그리기 어려워.','무지개물고기는 이름처럼 알록달록해.'],
    req:[{pool:['ulysses'],n:1,say:'율리시스나비를 그리고 싶어. 잠깐만 보여 줄래?',rw:{c:260,s:5}},{pool:['rainbow','barra'],n:1,say:'물고기 그림도 그려 보고 싶어!',rw:{c:300,p:2,hint:1}}]},
  {id:'collector',reg:'*',hk:'zone',name:'떠돌이 수집가',job:'희귀종 수집가',em:'🧳',lk:{skin:0xe0b898,shirt:0x4a3a5a,pants:0x2a2a3a,hair:0x9a9a9a,h:1.7,hat:'cowboy'},
    when:(n,r)=>n||WX.id==='fog'?'yard':null,where:'숨은 구역 야영지 · 밤이나 안개 낀 날',
    hi:['흐흐, 숨은 구역까지 왔구나.','귀한 친구는 늘 깊은 곳에 있지.'],
    tip:['텐트 상자엔 가끔 부품이 들어 있어. 도구를 강화해 봐.','이상 공간의 균열은 밤과 안개에 더 자주 열려.'],
    req:[{pool:['tigermoth'],n:1,say:'불빛에 모이는 불나방을 한 마리만 구해 와 줄래?',rw:{c:300,p:3,hint:1}},{pool:['huntsman'],n:1,say:'손바닥만 한 농발거미를 보고 싶군.',rw:{c:450,p:4,s:10}}]}];
const NPC_BY={};for(const d of NPCS)NPC_BY[d.id]=d;
const NPC={list:[],built:{},tag:{},bub:{}};
function npcMet(id){return save.home.met[id];}
function reqDone(){let n=0;for(const k in save.home.met)n+=save.home.met[k].done||0;return n;}
function reqSp(d,i){const q=d.req[i];if(!q)return null;for(const id of q.pool){const s=SPI[id];if(s)return s;}return null;}
const npcRainy=()=>['rain','storm'].includes(WX.id);
/* 사람 모습: 다리·몸통·팔·머리·모자 */
function personMesh(d){const L=d.lk,s=L.h/1.7,g=new T.Group(),M=c=>mStd({color:c,roughness:.8});const skin=M(L.skin),shirt=M(L.shirt),pants=M(L.pants),hair=M(L.hair),shoe=pmat('npcShoe',()=>mStd({color:0x2a2420,roughness:.8}));
  const leg=x=>{const p=new T.Group();p.position.set(x*s,0.82*s,0);const m=new T.Mesh(new T.CylinderGeometry(0.075*s,0.065*s,0.8*s,8).translate(0,-0.4*s,0),pants);p.add(m);const f=new T.Mesh(new T.BoxGeometry(0.11*s,0.07*s,0.22*s).translate(0,-0.8*s+0.035*s,0.04*s),shoe);p.add(f);g.add(p);return p;};
  const arm=x=>{const p=new T.Group();p.position.set(x*s,1.38*s,0);const m=new T.Mesh(new T.CylinderGeometry(0.052*s,0.045*s,0.58*s,8).translate(0,-0.29*s,0),shirt);p.add(m);const h=new T.Mesh(new T.SphereGeometry(0.055*s,8,6).translate(0,-0.6*s,0),skin);p.add(h);g.add(p);return p;};
  const legL=leg(-0.1),legR=leg(0.1),armL=arm(-0.24),armR=arm(0.24);
  const tor=new T.Mesh(new T.CylinderGeometry(0.17*s,0.2*s,0.62*s,12),shirt);tor.position.y=1.12*s;tor.scale.z=0.72;g.add(tor);
  const nk=new T.Mesh(new T.CylinderGeometry(0.05*s,0.055*s,0.1*s,8),skin);nk.position.y=1.47*s;g.add(nk);
  const hr=(d.kid?0.17:0.145)*s,head=new T.Group();head.position.y=1.47*s+hr*0.95;g.add(head);
  head.add(new T.Mesh(new T.SphereGeometry(hr,16,12),skin));const eyeM=pmat('npcEye',()=>new T.MeshBasicMaterial({color:0x1a1410}));
  for(const sx of[-1,1]){const e=new T.Mesh(new T.SphereGeometry(hr*0.11,6,5),eyeM);e.position.set(sx*hr*0.36,hr*0.1,hr*0.9);head.add(e);}
  const ns=new T.Mesh(new T.SphereGeometry(hr*0.12,6,5),skin);ns.position.set(0,-hr*0.08,hr*0.98);head.add(ns);
  const mo=new T.Mesh(new T.BoxGeometry(hr*0.32,hr*0.05,hr*0.05),pmat('npcMouth',()=>new T.MeshBasicMaterial({color:0x8a3a2a})));mo.position.set(0,-hr*0.38,hr*0.9);head.add(mo);
  const hc=new T.Mesh(new T.SphereGeometry(hr*1.06,16,10,0,6.283,0,Math.PI*0.55),hair);hc.rotation.x=-0.25;head.add(hc);
  const hat=L.hat;
  if(hat==='bun'){const b=new T.Mesh(new T.SphereGeometry(hr*0.45,10,8),hair);b.position.set(0,hr*0.5,-hr*0.85);head.add(b);}
  else if(hat==='straw'||hat==='safari'||hat==='cowboy'){const c=hat==='straw'?0xe0c070:hat==='safari'?0xc8b080:0x7a4a2a,hm=M(c);const br=new T.Mesh(new T.CylinderGeometry(hr*(hat==='straw'?2.1:1.75),hr*(hat==='straw'?2.1:1.75),hr*0.08,20),hm);br.position.y=hr*0.55;head.add(br);
    const cr=new T.Mesh(new T.CylinderGeometry(hr*0.9,hr*1.05,hr*0.7,16),hm);cr.position.y=hr*0.9;head.add(cr);if(hat==='cowboy'){br.scale.z=0.8;}}
  else if(hat==='cap'){const cm=M(0xd03a2a);const c=new T.Mesh(new T.SphereGeometry(hr*1.08,14,8,0,6.283,0,Math.PI*0.5),cm);c.position.y=hr*0.15;head.add(c);const v=new T.Mesh(new T.BoxGeometry(hr*1.2,hr*0.06,hr*0.8),cm);v.position.set(0,hr*0.2,hr*1.1);head.add(v);}
  else if(hat==='beanie'){const c=new T.Mesh(new T.SphereGeometry(hr*1.1,14,8,0,6.283,0,Math.PI*0.55),M(0x3a8ac8));c.position.y=hr*0.12;head.add(c);}
  else if(hat==='scarf'){const c=new T.Mesh(new T.SphereGeometry(hr*1.12,14,8,0,6.283,0,Math.PI*0.6),M(0xe0503a));c.position.y=hr*0.05;head.add(c);}
  else if(hat==='glasses'){const gm=pmat('npcGl',()=>mStd({color:0x222222,metalness:.5,roughness:.3}));for(const sx of[-1,1]){const r=new T.Mesh(new T.TorusGeometry(hr*0.22,hr*0.035,6,14),gm);r.position.set(sx*hr*0.36,hr*0.1,hr*0.97);head.add(r);}}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;}});
  return {g,legL,legR,armL,armR,head,s};}
function npcTagTex(d){const c=document.createElement('canvas');c.width=320;c.height=88;const x=c.getContext('2d');x.fillStyle='rgba(20,40,30,.78)';x.beginPath();x.roundRect?x.roundRect(4,8,312,72,22):x.rect(4,8,312,72);x.fill();
  x.fillStyle='#fff';x.font='bold 34px Jua, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(d.em+' '+d.name,160,36);x.fillStyle='#ffe08a';x.font='22px Jua, sans-serif';x.fillText(d.job,160,66);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
function npcBubTex(s){if(NPC.bub[s])return NPC.bub[s];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(48,44,38,0,7);x.fill();x.beginPath();x.moveTo(36,76);x.lineTo(48,94);x.lineTo(58,76);x.fill();
  x.font='44px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(s,48,46);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return NPC.bub[s]=t;}
function npcObj(d){let o=NPC.built[d.id];if(o)return o;const P=personMesh(d);const root=new T.Group();root.add(P.g);
  const tag=new T.Sprite(new T.SpriteMaterial({map:npcTagTex(d),transparent:true,depthWrite:false}));tag.scale.set(1.15,0.32,1);tag.position.y=d.lk.h+0.42;tag.renderOrder=8;root.add(tag);
  const bub=new T.Sprite(new T.SpriteMaterial({map:npcBubTex('💬'),transparent:true,depthWrite:false}));bub.scale.set(0.34,0.34,1);bub.position.y=d.lk.h+0.85;bub.renderOrder=9;root.add(bub);
  o=NPC.built[d.id]={d,root,P,tag,bub,bubS:'💬'};return o;}
function npcHomeFor(d){if(d.hk==='zone')return HOMES.find(h=>h.type==='tent'&&h.zk>0);
  if(d.reg!==REG.id||(ZN.k||0)!==0)return null;if(d.hk==='camp')return HOMES.find(h=>h.type==='tent'&&h.zk===0);return HOMES.find(h=>h.type==='house'&&h.idx===d.hk);}
function npcSlot(d,h,where,si){if(where==='in'){const I=HOME.I;const s=I.npc[si%I.npc.length];const [x,z]=hW(I,s[0],s[1]);return {x,z,y:HY,yaw:s[2]};}
  if(h.type==='house'){const t=[Math.cos(h.ry),-Math.sin(h.ry)],n=h.n,k=si%2?-1:1;let best=null;
    for(const [a,b] of[[1.6,1.9],[2.4,1.2],[1.4,-1.9],[3.0,2.6],[2.6,-1.4],[3.4,0.8]]){const x=h.door.x+n[0]*a+t[0]*b*k,z=h.door.z+n[1]*a+t[1]*b*k;if(npcFree(x,z)){best=[x,z];break;}}
    if(!best)best=[h.door.x+n[0]*1.6+t[0]*1.9*k,h.door.z+n[1]*1.6+t[1]*1.9*k];return {x:best[0],z:best[1],y:_ha111(best[0],best[1]),yaw:Math.atan2(n[0],n[1])};}
  const cx=h.x-2,cz=h.z;let best=null;const C=si%2?[[-2.6,1.5],[-1.2,2.4],[-3.2,-1.2],[1.0,3.0]]:[[-1.6,-0.4],[-1.0,-2.2],[1.2,-2.6],[-2.4,-2.0]];
  for(const a of C){const x=cx+a[0],z=cz+a[1];if(npcFree(x,z)){best=[x,z];break;}}if(!best)best=[cx+C[0][0],cz+C[0][1]];const [x,z]=best;return {x,z,y:_ha111(x,z),yaw:Math.atan2(cx-x,cz-0.5-z)};}
function npcFree(x,z){const S=HOME.sw||W;for(const t of S.trees||[])if(Math.hypot(t.x-x,t.z-z)<(t.rb||0.4)+0.9)return false;for(const b of S.boulders||[])if(Math.hypot(b.x-x,b.z-z)<b.r+0.8)return false;
  for(const s of S.solids||[]){const cs=Math.cos(s.ry),sn=Math.sin(s.ry),dx=x-s.x,dz=z-s.z,lx=dx*cs-dz*sn,lz=dx*sn+dz*cs;if(Math.abs(lx)<s.hx+0.7&&Math.abs(lz)<s.hz+0.7)return false;}
  if(RIDE.park&&Math.hypot(RIDE.park.x-x,RIDE.park.z-z)<1.6)return false;return _ha111(x,z)>WATER_Y+0.1;}
function npcRefresh(force,clear){NPC.T=0;const want=[];
  if(!clear&&REG&&!ANOM.on){const n=isNight,r=npcRainy();const cnt={};
    for(const d of NPCS){if(d.reg!=='*'&&d.reg!==REG.id)continue;const h=npcHomeFor(d);if(!h)continue;const w=d.when(n,r);if(!w)continue;
      if(HOME.on){if(w!=='in'||HOME.rec.key!==h.key)continue;}else if(w!=='yard')continue;
      const k=h.key+w;const si=cnt[k]=(cnt[k]||0)+1;want.push({d,h,w,si:si-1});}}
  for(const e of[...NPC.list]){if(!want.find(x=>x.d===e.d&&x.w===e.w&&x.h.key===e.h.key)){scene.remove(e.o.root);NPC.list.splice(NPC.list.indexOf(e),1);}}
  for(const x of want){if(NPC.list.find(e=>e.d===x.d))continue;const o=npcObj(x.d),s=npcSlot(x.d,x.h,x.w,x.si);o.root.position.set(s.x,s.y,s.z);o.root.rotation.y=s.yaw;scene.add(o.root);
    NPC.list.push({d:x.d,o,h:x.h,w:x.w,home:{x:s.x,z:s.z},yaw:s.yaw,y0:s.y,cool:0,jump:0,talk:0,wt:R(2,5),tx:s.x,tz:s.z});}}
function npcState(d){const m=save.home.met[d.id],rq=save.home.req[d.id];if(!m)return '💬';if(rq){const q=d.req[rq.i];return rq.got>=(q?q.n:1)?'✅':'📝';}if((m.done||0)<d.req.length)return '❗';return '';}
function npcFrame(dt){if((NPC.T-=dt)<0){NPC.T=1.5;npcRefresh();}
  for(const e of NPC.list){const g=e.o.root,P=e.o.P,dx=player.x-g.position.x,dz=player.z-g.position.z,d=Math.hypot(dx,dz);
    e.cool-=dt;e.talk-=dt;
    /* 뛰어서 다가오면 깜짝! */
    if(d<2.1&&player.speed>3.7&&e.cool<=0&&!HOME.on||(HOME.on&&d<1.6&&player.speed>3.9&&e.cool<=0)){e.cool=7;e.jump=0.5;e.scare=2;const L=e.d.kid?['꺄! 술래잡기야?','와, 빠르다!']:['에구머니나!','깜짝이야!','아이고, 놀래라!'];
      toast(`${e.d.em} ${e.d.name}: "${pick(L)}" ${e.d.kid?'':'천천히 다가와 줘요'}`,2.4);tone(e.d.kid?900:620,0,0.12,'square',0.05,e.d.kid?1300:420);vib(12);
      const m=save.home.met[e.d.id];if(m){m.scare=(m.scare||0)+1;persist();}
      if(!HOME.on){const a=Math.atan2(-dx,-dz),k=e.d.kid?2.2:0.9;e.tx=clamp(g.position.x+Math.sin(a)*k,e.home.x-2.5,e.home.x+2.5);e.tz=clamp(g.position.z+Math.cos(a)*k,e.home.z-2.5,e.home.z+2.5);}}
    /* 아이는 마당을 돌아다녀요 */
    if(e.d.kid&&!HOME.on&&e.talk<=0&&d>2.2&&(e.wt-=dt)<0){e.wt=R(3,6);e.tx=e.home.x+R(-2,2);e.tz=e.home.z+R(-2,2);}
    const mx=e.tx-g.position.x,mz=e.tz-g.position.z,md=Math.hypot(mx,mz);let walk=0;
    if(md>0.08&&!HOME.on){const sp=(e.scare>0?3.2:1.1)*dt;g.position.x+=mx/md*Math.min(sp,md);g.position.z+=mz/md*Math.min(sp,md);g.position.y=_ha111(g.position.x,g.position.z);walk=1;e.face=Math.atan2(mx,mz);}
    e.scare=(e.scare||0)-dt;
    const want=walk?e.face:d<5.5?Math.atan2(dx,dz):e.yaw;let df=want-g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));g.rotation.y+=df*Math.min(1,dt*(walk?8:3));
    const t=now*(walk?9:1.6);P.legL.rotation.x=walk?Math.sin(t)*0.5:0;P.legR.rotation.x=walk?-Math.sin(t)*0.5:0;
    const wave=e.talk>0?Math.sin(now*9)*0.35:0;P.armL.rotation.x=walk?-Math.sin(t)*0.45:Math.sin(now*1.3+e.d.lk.h)*0.04;P.armR.rotation.x=walk?Math.sin(t)*0.45:0;P.armR.rotation.z=e.talk>0?2.5+wave:0;
    if(e.jump>0){e.jump-=dt;P.g.position.y=Math.sin(Math.max(0,e.jump)/0.5*Math.PI)*0.28;}else P.g.position.y=Math.sin(now*1.6+e.d.lk.h*3)*0.008;
    P.head.rotation.y=clamp(Math.atan2(Math.sin(Math.atan2(dx,dz)-g.rotation.y),Math.cos(Math.atan2(dx,dz)-g.rotation.y)),-0.6,0.6)*(d<4?1:0);
    if(d<0.62&&d>0.001){player.x=g.position.x+dx/d*0.62;player.z=g.position.z+dz/d*0.62;}
    e.o.tag.visible=d<10&&d>2.3;const bs=e.scare>0?'❗':npcState(e.d);if(bs!==e.o.bubS){e.o.bubS=bs;if(bs){e.o.bub.material.map=npcBubTex(bs);e.o.bub.material.needsUpdate=true;}}e.o.bub.visible=!!bs&&d<16;
    if(bs)e.o.bub.position.y=e.d.lk.h+0.85+Math.sin(now*3)*0.04;}}
/* ---- 대화창 ---- */
let npcCur=null;
function npcTalk(e){const d=e.d;npcCur=e;e.talk=2.5;const first=!save.home.met[d.id];const m=save.home.met[d.id]||(save.home.met[d.id]={n:0,done:0,first:dstr(),tips:[]});m.n++;persist();achSoon();
  tone(660,0,0.08,'sine',0.06);tone(880,0.08,0.1,'sine',0.05);
  $('#npcF').textContent=d.em;$('#npcN').innerHTML=`${d.name}<small>${d.job}</small>`;npcView(first?'first':'main');$('#npcO').classList.add('on');resetInput();}
function npcView(mode,extra){const e=npcCur;if(!e)return;const d=e.d,rq=save.home.req[d.id],m=save.home.met[d.id];let t='',b='';
  const scared=e.scare>0||e.cool>4;
  if(mode==='first')t=`${scared?'깜짝이야! … 아, 처음 보는 얼굴이네. ':''}${pick(d.hi)}<br><small>‘만난 사람들’에 ${d.name}${josa(d.name,'이','가')} 기록됐어요.</small>`;
  else if(mode==='hint')t=extra;else if(mode==='reward')t=extra;else if(mode==='offer'){const q=d.req[m.done],sp=reqSp(d,m.done);t=`${q.say}<br><small>부탁: ${sp?sp.name:'?'} ${q.n}마리 잡기 · 보상 ${npcRwTxt(q.rw)}</small>`;}
  else t=scared?'휴, 놀랐잖아. 다음엔 천천히 와 줘요.':pick(d.hi);
  if(mode!=='offer'){if(rq){const q=d.req[rq.i],sp=SPI[rq.sp];if(rq.got>=q.n)b+=`<button data-a="give" class="pri">✅ ${sp?sp.name:'친구'} 보여 주기</button>`;else t+=`<div class="npcQ">📝 부탁 중: ${sp?sp.name:'?'} ${rq.got}/${q.n}마리 <small>${sp?sp.hint:''}</small></div>`;}
    else if(m&&(m.done||0)<d.req.length&&reqSp(d,m.done))b+=`<button data-a="ask" class="pri">🙋 도와줄 일 있어요?</button>`;
    b+=`<button data-a="hint">💡 힌트 듣기</button><button data-a="bye">👋 안녕히 계세요</button>`;}
  else b=`<button data-a="acc" class="pri">👍 도와줄게요</button><button data-a="main">다음에요</button>`;
  $('#npcT').innerHTML=t;$('#npcB').innerHTML=b;}
function npcRwTxt(r){const a=[];if(r.c)a.push('🪙'+r.c);if(r.s)a.push('✨'+r.s);if(r.p)a.push('🔩'+r.p);if(r.it)a.push(ITEMS[r.it].i+(r.n||1));if(r.hint)a.push('🔎 희귀 친구 힌트');return a.join(' ');}
function rareHint(d){const reg=d.reg==='*'?REG.id:d.reg;const L=SPECIES.filter(s=>s.reg===reg&&(s.tier||1)>=3);if(!L.length)return null;const un=L.filter(s=>!save.dex[s.id]);const sp=pick(un.length?un:L);
  return `${save.dex[sp.id]?sp.name:'아직 못 만난 '+'★'.repeat(sp.tier||3)+' 친구'}${save.dex[sp.id]?josa(sp.name,'은','는'):'는'} ‘${sp.hint}’에서 볼 수 있대요.`;}
$('body').insertAdjacentHTML('beforeend',`<div class="ov v13" id="npcO"><div class="card npcC"><div class="dh"><div class="npcF" id="npcF"></div><h2 id="npcN"></h2><button class="x" id="bNpcX" aria-label="닫기">✕</button></div><div class="npcT" id="npcT"></div><div class="npcB" id="npcB"></div></div></div>
<div class="ov v13" id="metO"><div class="card"><div class="dh"><h2>🧑‍🤝‍🧑 만난 사람들</h2><button class="x" id="bMetX" aria-label="닫기">✕</button></div><p class="metS" id="metS"></p><div class="metG" id="metG"></div></div></div>
<button class="hud" id="bGad" aria-label="채집 도구"><b id="gadI">🪃</b><span id="gadL">새총</span></button>`);
$('#bNpcX').addEventListener('click',()=>$('#npcO').classList.remove('on'));$('#bMetX').addEventListener('click',()=>$('#metO').classList.remove('on'));
$('#npcB').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||!npcCur)return;const a=b.dataset.a,d=npcCur.d,m=save.home.met[d.id];sfx('tap');
  if(a==='bye'){$('#npcO').classList.remove('on');return;}
  if(a==='main'){npcView('main');return;}
  if(a==='ask'){npcView('offer');return;}
  if(a==='hint'){const ln=Math.random()<0.5?rareHint(d):null;npcView('hint',`💡 ${ln||pick(d.tip)}`);return;}
  if(a==='acc'){const sp=reqSp(d,m.done);if(!sp)return;save.home.req[d.id]={i:m.done,sp:sp.id,got:0};persist();npcView('hint',`고마워요! ${sp.name} ${d.req[m.done].n}마리를 잡으면 다시 와 줘요.<br><small>힌트: ${sp.hint}</small>`);toast(`📝 ${d.name}의 부탁: ${sp.name} ${d.req[m.done].n}마리`,3);return;}
  if(a==='give'){const rq=save.home.req[d.id];if(!rq)return;const q=d.req[rq.i];if(rq.got<q.n)return;delete save.home.req[d.id];m.done=(m.done||0)+1;const r=q.rw;addCur(r.c||0,r.s||0);if(r.p)save.home.parts+=r.p;
    if(r.it){save.items[r.it]=Math.min(itemCap(),(save.items[r.it]||0)+(r.n||1));$('#bBag').classList.add('dot');}
    let ht='';if(r.hint){const h=rareHint(d);if(h){ht=`<br>🔎 ${h}`;m.tips=(m.tips||[]).concat(h).slice(-4);}}
    persist();sfx('rare');vib(HAP.rare);achSoon();updBag111();npcView('reward',`정말 고마워요! 🎁 ${npcRwTxt(Object.assign({},r,{hint:0}))}${ht}`);return;}});
function homeOnCatch(sp){if(sp.home){save.home.caught++;}
  for(const id in save.home.req){const rq=save.home.req[id],d=NPC_BY[id];if(!d)continue;const q=d.req[rq.i];if(!q||rq.sp!==sp.id||rq.got>=q.n)continue;rq.got++;
    setTimeout(()=>toast(rq.got>=q.n?`📝 ${d.name}의 부탁 완료! ${d.em} ${d.name}에게 가서 보여 줘요`:`📝 ${d.name}의 부탁: ${sp.name} ${rq.got}/${q.n}`,3.2),2600);}persist();}
/* ---- 만난 사람들 ---- */
function openMet(){if(paused())return;menuSet(false);renderMet();$('#metO').classList.add('on');resetInput();}
function renderMet(){const met=Object.keys(save.home.met).length;$('#metS').textContent=`${met}/${NPCS.length}명 만남 · 들어준 부탁 ${reqDone()}개 · 집·텐트 ${save.home.enter}번 방문 · 서랍·상자 ${save.home.opened}개 열어 봄`;
  let h='';const RN={korea:'🏡',jungle:'🌴',desert:'🏜️',savanna:'🦁',outback:'🦘','*':'🗺️'};
  for(const d of NPCS){const m=save.home.met[d.id],rq=save.home.req[d.id];
    if(!m){h+=`<div class="mc no"><div class="mf">❔</div><div class="mt"><b>???</b><small>${RN[d.reg]} · ${d.where}</small></div></div>`;continue;}
    const sp=rq&&SPI[rq.sp];h+=`<div class="mc"><div class="mf">${d.em}</div><div class="mt"><b>${d.name} <i>${d.job}</i></b><small>${RN[d.reg]} · ${d.where}</small>
      <small>💬 ${m.n}번 이야기 · 부탁 ${m.done||0}/${d.req.length}${m.scare?` · 놀라게 한 적 ${m.scare}번`:''}</small>${rq?`<small class="q">📝 ${sp?sp.name:'?'} ${rq.got}/${d.req[rq.i].n}마리</small>`:''}${(m.tips||[]).map(t=>`<small class="tp">🔎 ${t}</small>`).join('')}</div></div>`;}
  $('#metG').innerHTML=h;}
$('#menuP').querySelector('#bSet').insertAdjacentHTML('beforebegin',`<button class="mi" id="bMet"><svg viewBox="0 0 24 24"><circle cx="8.5" cy="8" r="3.2" fill="#ffb36b"/><circle cx="16" cy="9" r="2.7" fill="#7ac0ff"/><path d="M2.5 20c0-4 2.8-6.5 6-6.5s6 2.5 6 6.5z" fill="#ff8a3d"/><path d="M12 20c.3-3.4 1.9-5.4 4-5.4s3.8 2 4 5.4z" fill="#2fb4e8"/></svg><span>만난 사람들</span></button>`);
$('#bMet').addEventListener('click',openMet);
/* ---- 채집 도구 ---- */
const G111={pebbles:[],cd:0,torch:false,flame:null,pole:null,poleT:0};
function gadLv(k){return save.home.gad.lv[k]||1;}
function gadCost(k){const l=gadLv(k);return l===1?{p:3,c:300,s:0}:{p:5,c:600,s:10};}
function updBag111(){const b=$('#bGad'),k=save.home.gad.eq;if(!b)return;const own=k&&save.home.gad.own[k];b.classList.toggle('on',!!own);if(!own)return;
  $('#gadI').textContent=GAD[k].i;$('#gadL').textContent=k==='torch'?(G111.torch?'횃불 끄기':'횃불 켜기'):GAD[k].n;b.classList.toggle('lit',k==='torch'&&G111.torch);b.classList.toggle('cd',G111.cd>0);}
const _rb111=renderBag;renderBag=function(){_rb111();try{const g=save.home.gad;let h=`<div class="bgH">🧰 채집 도구 <span>🔩 부품 ${save.home.parts}</span></div>`;
  for(const k in GAD){const own=g.own[k];if(!own){h+=`<div class="bi dim"><span class="ic">❔</span><div class="tx">??? 도구<small>마을 집 서랍·상자 어딘가에 있어요</small></div></div>`;continue;}
    const l=gadLv(k),c=gadCost(k),eq=g.eq===k;h+=`<div class="bi"><span class="ic">${GAD[k].i}</span><div class="tx">${GAD[k].n} Lv.${l}<small>${GAD[k].d}</small></div><button data-geq="${k}" ${eq?'disabled':''}>${eq?'장착 중':'장착'}</button>${l<3?`<button data-gup="${k}" ${save.home.parts>=c.p&&canPay(c.c,c.s)?'':'disabled'}>강화 🔩${c.p} 🪙${c.c}${c.s?' ✨'+c.s:''}</button>`:''}</div>`;}
  bagP.querySelector('.bagShop').insertAdjacentHTML('beforebegin',h);}catch(e){console.warn('bag111',e);}};
bagP.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.geq){save.home.gad.eq=d.geq;if(d.geq!=='torch')G111.torch=false;persist();sfx('ok');updBag111();renderBag();toast(`${GAD[d.geq].i} ${GAD[d.geq].n} 장착! 오른쪽 아래 도구 버튼으로 써요`,2.6);}
  else if(d.gup){const k=d.gup,c=gadCost(k);if(gadLv(k)>=3||save.home.parts<c.p||!canPay(c.c,c.s))return;save.home.parts-=c.p;pay(c.c,c.s);save.home.gad.lv[k]=gadLv(k)+1;persist();updCoins();sfx('rare');renderBag();
    toast(`${GAD[k].i} ${GAD[k].n} Lv.${gadLv(k)}! ${k==='sling'?'더 멀리, 더 빨리 쏴요':k==='torch'?'불빛이 더 밝고 넓어져요':'더 높이, 더 넓게 휘저어요'}`,3);}});
$('#bGad').addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();useGad();});
function useGad(){if(paused()||fainted||cine)return;const k=save.home.gad.eq;if(!k||!save.home.gad.own[k])return;$('#bGad').classList.remove('new');
  if(k==='torch'){G111.torch=!G111.torch;sfx(G111.torch?'ok':'tap');if(G111.torch){noise(0.4,700,0.12,'bandpass',300);tip('torch','🔥 횃불을 켰어요! 밤에 나방·반딧불이가 불빛으로 모여요. 실내도 환해져요');}updBag111();return;}
  if(G111.cd>0)return;
  if(k==='sling')fireSling();else if(k==='pole')swingPole();}
const _hitOK=c=>!c.sp.b&&c.sp.mode!=='swim'&&c.sp.mode!=='beast'&&c.sp.mode!=='snake';
function fireSling(){const l=gadLv('sling'),range=14+l*4;G111.cd=1.5-l*0.25;camera.getWorldDirection(camDir);
  let best=null,bs=1e9;for(const c of creatures){if(c.gone||!c.mesh.visible||c.stun>0||c.sp.mode==='swim')continue;_v.copy(c.pos);_v.y+=c.h*0.45;_v.sub(camera.position);const d=_v.length();if(d>range)continue;const dot=_v.dot(camDir)/d,need=1-Math.max(0.0035,Math.atan2(Math.max(0.25,c.len*0.8),d)**2/2);if(dot<Math.min(0.9975,need))continue;const s=d*(1.02-dot);if(s<bs){bs=s;best=c;}}
  const a=camera.position.clone().addScaledVector(camDir,0.5).add(_v.set(0.15,-0.2,0).applyQuaternion(camera.quaternion));
  const b=best?best.pos.clone().setY(best.pos.y+best.h*0.45):camera.position.clone().addScaledVector(camDir,Math.min(range,18));
  const m=new T.Mesh(new T.SphereGeometry(0.035,8,6),pmat('pebble',()=>mStd({color:0x8a8070,roughness:.9})));m.position.copy(a);scene.add(m);
  G111.pebbles.push({m,a,b,t:0,d:Math.max(0.12,a.distanceTo(b)/34),c:best});noise(0.12,1800,0.12,'bandpass',600);tone(300,0,0.06,'triangle',0.05,520);vib(10);updBag111();}
function pebbleHit(P){const c=P.c;try{cBurst('dust',P.b,8,0.4);}catch(e){}
  if(!c||c.gone){sfx('miss');return;}
  if(!_hitOK(c)){if(c.sp.b){toast('🐦 새는 새총으로 맞히지 않아요. 그물 발사기를 써요',2.4);return;}if(c.sp.mode==='beast'){newWalk(c,8,true);toast('🐾 깜짝 놀라서 달아났어요. 동물은 그물로 잡아요',2.4);}return;}
  const l=gadLv('sling'),high=c.pos.y>heightAt(c.pos.x,c.pos.z)+0.6;stunC(c,2.4+l*0.7);sfx('hitw');
  toast(high?`🪨 맞혔다! ${save.dex[c.sp.id]?c.sp.name+josa(c.sp.name,'이','가'):'처음 보는 친구가'} 툭 떨어졌어요. 어질어질할 때 잡아요!`:`🪨 맞혔다! 어질어질할 때 얼른 잡아요!`,2.6);}
function swingPole(){const l=gadLv('pole'),reach=4+l*1.2;G111.cd=1.8;G111.poleT=0.55;camera.getWorldDirection(camDir);noise(0.45,2200,0.16,'bandpass',700);sfx('swing');
  let n=0;const fx=camDir.x,fz=camDir.z,fl=Math.hypot(fx,fz)||1;
  for(const c of creatures){if(c.gone||c.stun>0||!_hitOK(c))continue;const dx=c.pos.x-player.x,dz=c.pos.z-player.z,d=Math.hypot(dx,dz);if(d>reach||d<0.2)continue;if((dx*fx+dz*fz)/(d*fl)<0.35)continue;
    const g=heightAt(c.pos.x,c.pos.z);if(c.pos.y<g+0.7)continue;
    if(c.sp.mode==='fly'&&c.state==='fly'){startleFly(c);continue;}stunC(c,2.2+l*0.5);n++;}
  /* 나무를 휘저으면 잎이 흩날려요 */
  let tr=null,td=reach+1;for(const t of W.trees){const d=Math.hypot(t.x-player.x,t.z-player.z);if(d<td){td=d;tr=t;}}
  if(tr){try{cBurst('dust',_cv.set(tr.x,heightAt(tr.x,tr.z)+3.2,tr.z),14,1.6);}catch(e){}}
  setTimeout(()=>toast(n?`🎋 휘휘! ${n}마리가 툭 떨어졌어요. 어질어질할 때 잡아요!`:'🎋 휘휘… 높은 곳에 아무도 없었어요',2.4),300);updBag111();}
function gadFrame(dt){if(G111.cd>0){G111.cd-=dt;if(G111.cd<=0)updBag111();}
  for(let i=G111.pebbles.length-1;i>=0;i--){const P=G111.pebbles[i];P.t+=dt/P.d;const k=Math.min(1,P.t);P.m.position.lerpVectors(P.a,P.b,k);P.m.position.y+=Math.sin(Math.PI*k)*0.15;if(k>=1){scene.remove(P.m);P.m.geometry.dispose();G111.pebbles.splice(i,1);pebbleHit(P);}}
  /* 손에 든 횃불·장대 */
  const tOn=G111.torch&&save.home.gad.eq==='torch';
  if(tOn&&!G111.flame){const g=new T.Group();const st=new T.Mesh(new T.CylinderGeometry(0.018,0.024,0.42,8),MWD());st.position.y=-0.18;g.add(st);const f=new T.Sprite(new T.SpriteMaterial({map:flameTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));f.center.set(0.5,0.05);f.scale.set(0.16,0.3,1);f.position.y=0.02;g.add(f);g.userData.f=f;
    g.position.set(0.36,-0.34,-0.75);g.rotation.z=-0.15;camera.add(g);G111.flame=g;}
  if(G111.flame){G111.flame.visible=tOn&&!cine;const f=G111.flame.userData.f;f.scale.set(0.16*(0.9+0.1*Math.sin(now*17)),0.3*(0.85+0.15*Math.sin(now*11)*Math.sin(now*7)),1);}
  if(G111.poleT>0||G111.pole){if(!G111.pole){const g=new T.Group();const p=new T.Mesh(new T.CylinderGeometry(0.018,0.026,2.6,8).translate(0,1.3,0),pmat('bamboo',()=>mStd({color:0xb8a860,roughness:.6})));g.add(p);g.position.set(0.3,-0.45,-0.5);camera.add(g);G111.pole=g;}
    G111.poleT-=dt;const k=Math.max(0,G111.poleT)/0.55;G111.pole.visible=G111.poleT>0;G111.pole.rotation.set(-1.0+Math.sin(k*Math.PI)*0.25,0,0.9-(1-k)*1.8);}
  /* 횃불 불빛에 모여드는 나방·반딧불이 */
  if(tOn&&isNight&&!HOME.on){const r=10+gadLv('torch')*3;for(const c of creatures){if(c.sp.mode!=='fly'||c.state!=='fly'||c.dist>r||c.flee>0)continue;if(Math.random()<dt*0.35)c.target.set(player.x+R(-1.4,1.4),groundY(player.x,player.z)+R(1.2,2.4),player.z+R(-1.4,1.4));}}}
const _eco111=ecoMul;ecoMul=function(sp){let m=_eco111(sp);if(G111.torch&&save.home.gad.eq==='torch'&&isNight&&sp.mode==='fly'&&(sp.time==='night'||sp.model==='firefly'))m*=1.25+gadLv('torch')*0.1;return m;};
/* ---- 빛: 실내 조명 · 횃불 ---- */
const _at111=applyTime;applyTime=function(){_at111();try{homeLight();}catch(e){if(!HOME.err){HOME.err=String(e&&e.stack||e);console.warn('home',e);}}};
function homeLight(){const k=nf,tOn=G111.torch&&save.home.gad&&save.home.gad.eq==='torch';
  if(HOME.on&&HOME.I){const I=HOME.I,day=1-k,wet=npcRainy()?0.55:WX.id==='fog'?0.75:1;
    hemi.intensity=(0.2+0.5*day*wet)*PI;hemi.color.setRGB(1,0.96,0.9);hemi.groundColor.setRGB(0.55,0.42,0.3);sunL.intensity=0.12*day*PI;scene.fog.near=60;scene.fog.far=160;
    if(!HOME.lamp0)HOME.lamp0=lamp.position.clone();
    if(tOn){lamp.position.set(player.x,HY+1.5,player.z);lamp.intensity=14+gadLv('torch')*5;}
    else{lamp.position.copy(I.lampPos);lamp.intensity=(I.rec.type==='tent'?lerp(1.5,16,k):lerp(1.2,22,k))*(1+0.04*Math.sin(now*13)*(I.rec.type==='tent'?1:0));}
    const wm=HM.win();wm.emissiveIntensity=lerp(1.0,0.14,k)*wet;wm.emissive.setRGB(lerp(1,0.35,k),lerp(0.94,0.45,k),lerp(0.8,0.75,k));
    const gm=HM.gap();gm.color.setRGB(lerp(1,0.25,k),lerp(0.94,0.3,k),lerp(0.78,0.45,k));
    HM.bulb().color.setRGB(lerp(0.75,1,k),lerp(0.7,0.95,k),lerp(0.55,0.75,k));
    if(I.cv)I.cv.emissiveIntensity=lerp(0.45,0.04,k)*wet;
    const so=0.28*day*wet*(k<0.6?1:0);for(const s of I.shafts){s.material.opacity=so;s.visible=so>0.01;}
    HM.dust().opacity=lerp(0.55,0.18,k);bloomK=lerp(0.25,0.5,k);}
  else if(tOn&&started){if(!HOME.lamp0)HOME.lamp0=lamp.position.clone();lamp.position.set(player.x+Math.sin(player.yaw)*-0.4,groundY(player.x,player.z)+1.6,player.z+Math.cos(player.yaw)*-0.4);lamp.intensity=lerp(6,30,k)+gadLv('torch')*4*k;}
  else if(HOME.lamp0){lamp.position.copy(HOME.lamp0);HOME.lamp0=null;}}
const _br111=buildRegion;buildRegion=function(id,arrive){if(HOME.on)homeLeave(true);HOMES.length=0;for(const e of NPC.list)scene.remove(e.o.root);NPC.list.length=0;_br111(id,arrive);if(HOME.lamp0)HOME.lamp0=lamp.position.clone();NPC.T=0;};
/* ---- 행동 버튼 ---- */
function homeCtxFind(){const cands=[];camera.getWorldDirection(camDir);const fx=camDir.x,fz=camDir.z,fl=Math.hypot(fx,fz)||1;
  const facing=(x,z)=>{const dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz)||1;return (dx*fx+dz*fz)/(d*fl);};
  for(const e of NPC.list){const g=e.o.root.position,d=Math.hypot(g.x-player.x,g.z-player.z);if(d<2.4&&facing(g.x,g.z)>0.45)cands.push({d:d-0.3,lbl:'말<br>걸기',tl:`${e.d.em} ${e.d.name}<small>${e.d.job}</small>`,fn:()=>npcTalk(e)});}
  if(HOME.on&&HOME.I){const I=HOME.I;const [ex,ez]=hW(I,I.exit[0],I.exit[1]);const de=Math.hypot(ex-player.x,ez-player.z);if(de<1.3&&facing(ex,ez)>0)cands.push({d:de,lbl:'나가기',tl:'🚪 문<small>밖으로 나가요</small>',fn:()=>homeLeave()});
    for(const o of I.cont){const d=Math.hypot(o.wx-player.x,o.wz-player.z);if(d<1.75&&facing(o.wx,o.wz)>0.3&&!o.open)cands.push({d,lbl:'열어<br>보기',tl:`${o.nm}<small>뭐가 들어 있을까?</small>`,fn:()=>openCont(o)});}
    const [bx,bz]=hW(I,I.bed[0],I.bed[1]);const db=Math.hypot(bx-player.x,bz-player.z);if(db<1.6&&facing(bx,bz)>0.2)cands.push({d:db+0.2,lbl:'쉬기',tl:`${I.rec.type==='house'?'🛏️ 이불':'🛌 침낭'}<small>${isNight?'아침까지 푹 자요':'밤까지 쉬어요'} · 하트 회복</small>`,fn:homeRest});}
  else if(!ANOM.on){for(const h of HOMES){const d=Math.hypot(h.door.x-player.x,h.door.z-player.z);if(d<2.1&&facing(h.x,h.z)>0.25)cands.push({d,lbl:'들어<br>가기',tl:`${h.icon} ${h.name}<small>안으로 들어가 볼까요?</small>`,fn:()=>homeEnter(h)});}}
  if(!cands.length)return null;cands.sort((a,b)=>a.d-b.d);return cands[0];}
const _ux111c=updContext;updContext=function(){_ux111c();HOME.ctx=null;if(focus||!REG)return;if(ctxMode==='plane')return;const c=homeCtxFind();if(!c)return;HOME.ctx=c;ctxMode='home';
  const act=$('#act');act.className='hud home hot';act.innerHTML=c.lbl;$('#tlabel').innerHTML=c.tl;$('#cross').className='hud on';};
const _da111=doAction;doAction=function(){if(ctxMode==='home'&&HOME.ctx){if(paused()||netAnim||fainted)return;sfx('tap');HOME.ctx.fn();return;}_da111();};
function homeRest(){if(now<HOME.restCD){toast('방금 쉬었어요. 조금 있다가 다시 쉴 수 있어요');return;}HOME.restCD=now+40;
  fadeDo(()=>{const wasN=isNight;isNight=!isNight;nf=isNight?1:0;updIcons();save.hp=5;updHearts();save.home.rest++;persist();for(const sp of SPECIES)sp._rt=0;HOME.roll={};homeClear();HOME.spawned={};homeSpawn(true);npcRefresh(true);
    toast(wasN?'😴 푹 잤어요! 아침이 밝았어요 · 하트가 가득 찼어요':'😴 한숨 쉬었더니 어느새 밤이 됐어요 · 하트가 가득 찼어요. 밤 친구들이 나와요',3.6);},'💤 쿨쿨…');}
/* ---- 화면·지도·도감 ---- */
{const st=document.createElement('style');st.textContent=`#act.home{background:#3a9a6a;box-shadow:0 7px 0 #22704a,0 10px 18px #0004}
body.inHome #bRide,body.inHome #bZone,body.inHome #bRift{display:none!important}
#bGad{right:calc(150px + var(--safe-area-inset-right,env(safe-area-inset-right)));bottom:calc(124px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));width:58px;height:58px;border-radius:50%;background:#fff6e6;box-shadow:0 4px 0 #d9b98a,0 6px 12px #0003;pointer-events:auto;display:none;place-items:center;align-content:center;border:0;font:11px/1 'Jua',sans-serif;color:#7a4f1a;padding:0}
#bGad.on{display:grid}#bGad b{font-size:24px;line-height:1;display:block}#bGad span{display:block;margin-top:2px;white-space:nowrap}#bGad.lit{background:#ffcf5a;box-shadow:0 4px 0 #c99a2a,0 0 18px #ffb34088}#bGad.cd{opacity:.6}
#bGad.new::after{content:'';position:absolute;top:2px;right:2px;width:11px;height:11px;border-radius:50%;background:#ff3b30;border:2px solid #fff}
@media (max-height:440px){#bGad{bottom:calc(116px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)));width:52px;height:52px}#bGad b{font-size:21px}}
#npcO{z-index:24}#npcO .card{max-width:min(520px,94vw)}.npcF{font-size:40px;line-height:1;width:54px;height:54px;display:grid;place-items:center;background:#fff3d6;border-radius:16px;flex:none}
#npcN{flex:1;margin:0;font:22px 'Jua',sans-serif}#npcN small{display:block;font:14px 'Jua',sans-serif;color:#8a6a3a}
.npcT{font:17px/1.55 'Jua',sans-serif;color:#2a3a30;background:#fffaf0;border-radius:16px;padding:12px 14px;margin:6px 0 10px}.npcT small{display:block;font:13px/1.45 sans-serif;color:#6a6a5a;margin-top:4px}
.npcQ{margin-top:8px;background:#eef6ff;border-radius:12px;padding:8px 10px;font:15px 'Jua',sans-serif}.npcB{display:flex;flex-wrap:wrap;gap:8px}.npcB button{flex:1 1 40%;min-height:46px;border-radius:14px;background:#eef3ea;font:16px 'Jua',sans-serif}.npcB button.pri{background:#3a9a6a;color:#fff}
#metO{z-index:24}#metO .card{max-width:min(720px,96vw);width:720px}.metS{margin:0 0 8px;font:14px 'Jua',sans-serif;color:#5a6a5a}.metG{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}
.mc{display:flex;gap:10px;background:#fffaf0;border-radius:16px;padding:10px}.mc.no{opacity:.6}.mf{font-size:34px;width:48px;flex:none;text-align:center}.mt b{display:block;font:17px 'Jua',sans-serif}.mt b i{font-style:normal;font-size:13px;color:#8a6a3a}
.mt small{display:block;font:12px/1.4 sans-serif;color:#5a5a4a;margin-top:2px}.mt small.q{color:#1a6ab0}.mt small.tp{color:#7a3ab0}
.bgH{display:flex;justify-content:space-between;align-items:center;font:15px 'Jua',sans-serif;color:#7a4f1a;margin:8px 2px 4px}.bi.dim{opacity:.55}.bi button+button{margin-left:4px}
#dTabs button.homeT{background:linear-gradient(135deg,#3a9a6a,#8ac05a);color:#fff}#dTabs button.homeT.on{outline:3px solid #ffcf5a}
.homeIntro{grid-column:1/-1;background:linear-gradient(135deg,#2a6a4a,#5a9a3a);color:#fff;border-radius:16px;padding:10px 14px;font:14px/1.45 'Jua',sans-serif;margin-bottom:8px}.homeIntro small{display:block;font:12px/1.4 sans-serif;opacity:.9;margin-top:4px}`;document.head.appendChild(st);}
const _uc111chips=updChips;updChips=function(){_uc111chips();if(HOME.on&&HOME.rec)$('#cReg').textContent=HOME.rec.icon+' '+HOME.rec.name;};
const _rd111=renderDex;renderDex=function(){if(dexReg==='home'){renderHomeDex();return;}_rd111();homeTab();};
function homeTab(){const tb=$('#dTabs');if(!tb||tb.querySelector('[data-r="home"]'))return;tb.insertAdjacentHTML('beforeend',`<button data-r="home" class="homeT${dexReg==='home'?' on':''}">🏠 집<small>${homeDex()}/${HSPL.length}</small></button>`);}
function renderHomeDex(){const keep=dexReg;dexReg=REG&&Object.keys(REGIONS).includes(REG.id)?REG.id:'korea';_rd111();dexReg=keep;
  $('#dTabs').querySelectorAll('button').forEach(b=>b.classList.remove('on'));homeTab();$('#dTabs').querySelector('[data-r="home"]').classList.add('on');
  const list=HSPL.filter(sp=>typeof dexPass!=='function'||dexPass(sp));let h=`<div class="homeIntro">🏠 집과 텐트 안에서 만나는 친구들<small>한국 마을 집 3채와 각 지역 베이스캠프·숨은 구역 야영지 텐트에 들어갈 수 있어요. 벽·천장 구석, 이불 밑, 부엌 바닥을 살펴봐요. 밤에만 나오는 친구도 있어요.</small></div><div class="grid">`;
  for(const sp of list){const r=save.dex[sp.id];h+=`<button class="dc${r?' has':''}" data-s="${sp.id}"><div class="ph" style="--tc:${tierOf(sp).col}">${artImg(sp,false)}${tierBadge(sp,1)}${r?'':'<span class="q">?</span>'}</div><div class="nm">${r?sp.name:'???'}</div>${r?`<div class="sb">${r.n}마리 · 최고 ${r.best>=100?(r.best/100).toFixed(2)+'m':r.best.toFixed(1)+'cm'}</div>`:hintChips(sp)}</button>`;}
  h+='</div>';if(!list.length)h=`<div class="dempty">조건에 맞는 친구가 없어요</div>`;$('#dGrid').innerHTML=h;
  $('#dStat').textContent=`${curProfile().name} · 집 안 도감 ${homeDex()}/${HSPL.length}종 · 집·텐트 ${save.home.enter}번 방문 · 집 안 친구 ${save.home.caught}마리 만남`;}
const _zm111=zMarks;zMarks=function(){const a=_zm111();if(!HOME.on)for(const h of HOMES)if(h.type==='house')a.push({k:'hm'+h.idx,x:h.door.x,z:h.door.z,n:h.name,i:'🏠'});return a;};
const _zf111=zoneFrame;zoneFrame=function(dt){if(HOME.on){$('#bZone').classList.remove('on');return;}_zf111(dt);};
const _af111=anomFrame;anomFrame=function(dt){if(HOME.on){if(ANOM.near){ANOM.near=null;$('#bRift').classList.remove('on');}return;}_af111(dt);};
const _ro111=riftOpen;riftOpen=function(f){if(HOME.on)return false;return _ro111(f);};
const _zg111=zoneGo;zoneGo=function(k,A){if(HOME.on)homeLeave(true);return _zg111(k,A);};
const _ob111=onBack14;onBack14=function(){if(HOME.on&&!paused()&&!document.querySelector('.ov.on')&&!(menuP&&menuP.classList.contains('open'))&&!(bagP&&bagP.classList.contains('open'))){homeLeave();return;}return _ob111();};
/* ---- 매 프레임 ---- */
function homeFrame(dt){if(!REG||!started)return;const P=paused();
  if(!P){try{npcFrame(dt);}catch(e){if(!HOME.err){HOME.err=String(e&&e.stack||e);console.warn('npc',e);}}gadFrame(dt);}
  if(HOME.on&&HOME.I){const I=HOME.I;if(typeof rainM!=='undefined'&&rainM)rainM.visible=false;clouds.visible=false;water.visible=false;
    for(const o of I.cont){if(o.anim>0){o.anim+=dt*2.2;o.k0=Math.min(1,o.anim);hContPose(o);if(o.anim>=1)o.anim=0;}}
    if(I.dustP&&!P){const a=I.dustP.geometry.attributes.position,d=I.dust;for(let i=0;i<a.count;i++){const v=I.dustV[i];let x=a.getX(i)+v[0]*dt,y=a.getY(i)+v[1]*dt+Math.sin(now*0.7+i)*0.002,z=a.getZ(i)+v[2]*dt;
      const lx=x*I.m;if(lx<d[0]||lx>d[1])v[0]=-v[0];if(y<d[2]||y>d[3])v[1]=-v[1];if(z<d[4]||z>d[5])v[2]=-v[2];a.setXYZ(i,x,y,z);}a.needsUpdate=true;}}}
const _ux111=uxFrame;uxFrame=function(dt){_ux111(dt);try{homeFrame(dt);}catch(e){if(!HOME.err){HOME.err=String(e&&e.stack||e);console.warn('home',e);}}};
/* ---- 업적 ---- */
A13('home1',3,'똑똑, 계세요?','집이나 텐트에 처음 들어가기',()=>save.home.enter,1,{c:200,s:5});
A13('home4',3,'집 안 탐험가','집 안 친구 4종 만나기',()=>homeDex(),4,{c:400,s:10});
A13('homeall',3,'집 안 박사','집 안 친구 8종 모두 만나기',()=>homeDex(),HSPL.length,{c:1500,s:30},'집 안 박사');
A13('npc5',3,'마당발','사람 5명 만나기',()=>Object.keys(save.home.met).length,5,{c:300,s:8});
A13('req5',3,'부탁 해결사','부탁 5개 들어주기',()=>reqDone(),5,{c:600,s:15},'부탁 해결사');
A13('loot10',3,'보물 찾기','서랍·상자 10개 열어 보기',()=>save.home.opened,10,{c:300,s:8});
updBag111();
if(window.__dbg)Object.assign(window.__dbg,{HOME,HOMES,NPC,NPCS,homeEnter,homeLeave,openCont,npcTalk,useGad,G111,HSPL,openMet,npcRefresh,homeCtxFind,get nf(){return nf;},setNight:v=>{isNight=!!v;nf=v?1:0;updIcons();}});
