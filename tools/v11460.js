/* ================= v1.146 물방개 숨쉬기 관찰 (연못 속 곤충이 물 위로 올라와 공기를 가져가는 순간에 톡, C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 9~16m 땅에 맑은 작은 연못이 생기고 물속 곤충 한 마리가 헤엄쳐요(한 번에 하나).
     물속 곤충은 가끔 물 위로 올라와 꽁무니(물땡땡이는 머리)를 살짝 내밀고 공기를 가져가요. 내려갈 때 은빛 공기 방울을 달고 가요.
   - 물속 곤충 3가지: 물방개, 애기물방개, 물땡땡이(머리 쪽으로 숨 쉬어요). 아주 가끔(약 10%) 커다란 물장군.
   - 연못 5m 안에 가면 이름표가 '👀 숨쉬기 지켜보기' 버튼이 돼요. 누르면 이름표가 '🫧 올라오면 톡!' 버튼이 되고,
     물속 곤충이 물 위로 올라와 숨 쉬는 순간에 누르면 ●(세 번 맞히면 관찰 성공). 물속에 있을 때 누르면 '아직 물속이에요!'(세 번 틀리면 놀라 숨어요).
     지켜보는 동안 뛰거나 빨리 걸어도 놀라 숨어요(잠깐 뒤 다시 지켜보기). 일곱 번 올라올 동안 세 번을 못 맞히면 '아쉬워요' 뒤 다시.
   - 처음 보는 곤충은 🪙15, 오늘 연못 2곳 관찰하면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🫧 물속 숨쉬기 n/2'·'물방개 연못 찾기',
     업적 '물속 숨쉬기 박사'(4가지, 🪙120 ✨3, 칭호).
   - 저장: 형식 v13 그대로. save.trk.db1146 {k:{종류:처음 본 날},c:{종류:본 수},N,d,n,b,h(맞힌 톡 수 합),m(틀린 톡 수 합)}는 관찰 성공 때만 써요.
*/
const DB1146={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,hudHide:0,clampX:0,hidWhy:'',fr:0,pass:0,first:null,upMs:null,
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,up:0,ring:0,watch:0,scare:0,hit:0,miss:0,tap:0,move:0,end:0}};
const DB_SC1146=3,DB_GOAL1146=2,DB_RW1146=30,DB_NEW1146=15,DB_NEAR1146=5,DB_UP1146=1800,DB_NEED1146=3,DB_MAXUP1146=7,DB_MISS1146=3,DB_SCARE1146=2.4,DB_WY1146=0.11;
const DBK1146=[
  {id:'gengoro',nm:'물방개',w:4,sz:1,body:0x2c3a20,rim:0xd2b43a,head:0x2a3420,br:'tail',
    fact:'꽁무니를 물 위로 살짝 내밀어 날개 밑에 공기를 담아 가요. 그 공기로 물속에서 오래 숨을 쉬어요. 뒷다리 두 개를 함께 저어 헤엄쳐요.'},
  {id:'small',nm:'애기물방개',w:3,sz:0.68,body:0x6a4c26,rim:0xa8843e,head:0x5a4020,br:'tail',
    fact:'작은 갈색 물방개예요. 작은 웅덩이나 논에서도 살아요. 꽁무니 끝에 은빛 공기 방울을 달고 다시 물속으로 내려가요.'},
  {id:'hydro',nm:'물땡땡이',w:3,sz:0.95,body:0x15181c,rim:0x2a3038,head:0x101316,br:'head',
    fact:'물방개와 닮았지만 꽁무니가 아니라 머리 쪽 더듬이로 물 위의 공기를 가져가요. 배에 은빛 공기 막을 두르고, 다리를 번갈아 저어요.'},
  {id:'giant',nm:'물장군',w:0,rare:1,sz:1.5,body:0x6a5434,rim:0x7e6640,head:0x5a4628,br:'tail',raptor:1,
    fact:'우리나라에서 가장 큰 물속 곤충이에요. 꽁무니의 짧은 숨관을 물 위로 내밀어 숨을 쉬어요. 앞다리로 먹이를 꽉 잡아요. 멸종위기라 보기만 해요.'}];
const DBI1146={};for(const k of DBK1146)DBI1146[k.id]=k;
function dbErr1146(e){if(!DB1146.err){DB1146.err=String(e&&e.stack||e);console.warn('db1146',e);}}
function dbRec1146(){try{const s=save.trk&&save.trk.db1146;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function dbKinds1146(){const r=dbRec1146();if(!r||!r.k||typeof r.k!=='object')return 0;return DBK1146.filter(k=>r.k[k.id]).length;}
function dbN1146(){const r=dbRec1146();return (r&&+r.N)||0;}
function dbToday1146(){const r=dbRec1146();return r&&r.d===dstr()?(+r.n||0):0;}
function dbBonusToday1146(){const r=dbRec1146();return !!(r&&r.b===dstr());}
function dbKnown1146(id){const r=dbRec1146();return !!(r&&r.k&&r.k[id]);}
function dbPlaceOk1146(){try{return csPlaceOk1126();}catch(e){return false;}}
function dbMs1146(){return performance.now();}
function dbPickK1146(o){if(o&&o.kind&&DBI1146[o.kind])return DBI1146[o.kind];
  const rareP=dbKnown1146('giant')?0.07:dbN1146()>=6?0.2:0.1;if(Math.random()<rareP)return DBI1146.giant;
  let tot=0;for(const k of DBK1146)tot+=k.w;let r=Math.random()*tot;for(const k of DBK1146){if(!k.w)continue;r-=k.w;if(r<=0)return k;}return DBK1146[0];}
/* 소금쟁이 웅덩이·잠자리 연못과 서로 피해요(dfGroundOk1144 = 소금쟁이 웅덩이 + 잠자리 연못 + 나무·바위·물·경사) */
function dbGroundOk1146(x,z,R){try{return dfGroundOk1144(x,z,R);}catch(e){return true;}}
{const _wg1146=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1146.apply(this,arguments))return false;try{for(const s of DB1146.list)if(Math.hypot(s.P.x-x,s.P.z-z)<R+s.R+5)return false;}catch(e){}return true;};}
/* 물속 곤충 한 마리(앞 = -z, 꽁무니 = +z). 몸은 색마다 한 기하로 합치고 노 젓는 뒷다리 2개만 따로 움직여요 */
function dbBug1146(K){const g=new T.Group(),S=K.sz*DB_SC1146,ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1));
  const geo=wsMat1142('db_'+K.id,()=>{const root=new T.Group(),bd=[],rm=[],hd=[];
    const sh=new T.Mesh(ball);sh.scale.set(0.045*S,0.02*S,(K.raptor?0.078:0.068)*S);sh.position.set(0,0.012*S,0.006*S);root.add(sh);bd.push(sh);
    const rim=new T.Mesh(ball);rim.scale.set(0.05*S,0.011*S,(K.raptor?0.08:0.072)*S);rim.position.set(0,0.006*S,0.006*S);root.add(rim);rm.push(rim);
    const h=new T.Mesh(ball);h.scale.set(0.026*S,0.013*S,(K.raptor?0.03:0.02)*S);h.position.set(0,0.008*S,-0.066*S);root.add(h);hd.push(h);
    for(const side of [1,-1]){for(const e of [-0.06])for(const ey of [1]){const eye=new T.Mesh(ball);eye.scale.setScalar(0.007*S);eye.position.set(side*0.016*S,0.014*S*ey,e*S);root.add(eye);hd.push(eye);}
      if(K.raptor){const a=new T.Mesh(box);a.scale.set(0.009*S,0.007*S,0.05*S);a.position.set(side*0.024*S,0.002*S,-0.085*S);a.rotation.y=side*0.25;root.add(a);hd.push(a);
        const b2=new T.Mesh(box);b2.scale.set(0.006*S,0.005*S,0.035*S);b2.position.set(side*0.03*S,0.002*S,-0.105*S);b2.rotation.y=-side*0.5;root.add(b2);hd.push(b2);}
      else{const a=new T.Mesh(box);a.scale.set(0.03*S,0.004*S,0.005*S);a.position.set(side*0.045*S,0.002*S,-0.038*S);a.rotation.y=side*0.5;root.add(a);hd.push(a);}
      const m=new T.Mesh(box);m.scale.set(0.035*S,0.004*S,0.005*S);m.position.set(side*0.05*S,0.002*S,-0.012*S);m.rotation.y=-side*0.2;root.add(m);hd.push(m);
      if(K.br==='head'){const an=new T.Mesh(box);an.scale.set(0.003*S,0.003*S,0.022*S);an.position.set(side*0.012*S,0.014*S,-0.086*S);an.rotation.y=-side*0.3;root.add(an);hd.push(an);}}
    if(K.raptor){const tb=new T.Mesh(box);tb.scale.set(0.006*S,0.005*S,0.03*S);tb.position.set(0,0.008*S,0.09*S);root.add(tb);hd.push(tb);}
    return {bd:wsMerge1142(bd,root),rm:wsMerge1142(rm,root),hd:wsMerge1142(hd,root)};});
  const shine=new T.MeshLambertMaterial({color:K.body});shine.emissive=new T.Color(K.body).multiplyScalar(0.25);
  g.add(new T.Mesh(geo.bd,shine));g.add(new T.Mesh(geo.rm,wsLam1142(K.rim)));g.add(new T.Mesh(geo.hd,wsLam1142(K.head)));
  /* 노 젓는 뒷다리(털 달린 납작한 노) */
  const oar=wsMat1142('dboar',()=>{const p=new T.BoxGeometry(1,1,1);p.translate(0.5,0,0);return p;});const oars=[];
  for(const side of [1,-1]){const pv=new T.Group();pv.position.set(side*0.03*S,0.004*S,0.024*S);const m=new T.Mesh(oar,wsLam1142(K.head));m.scale.set(0.075*S,0.004*S,0.013*S);pv.add(m);pv.rotation.y=side>0?-0.5:Math.PI+0.5;pv.userData.side=side;g.add(pv);oars.push(pv);}
  /* 공기 방울(꽁무니 또는 머리) */
  const bub=new T.Mesh(ball,new T.MeshBasicMaterial({color:0xeef8ff,transparent:true,opacity:0.92,depthWrite:false}));bub.scale.setScalar(0.001);
  bub.position.set(0,0.014*S,K.br==='head'?-0.085*S:(K.raptor?0.105:0.076)*S);g.add(bub);
  return {g,oars,bub,S,L:(K.raptor?0.1:0.075)*S,shine};}
function dbSpawn1146(o){o=o||{};try{if(!dbPlaceOk1146()&&!o.force)return null;if(DB1146.list.length>=(o.cap||1)&&!o.force)return null;
  const K=dbPickK1146(o),PR=o.R||R(1.3,1.6);let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist+PR:R(9,16),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(dbGroundOk1146(x,z,PR)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){DB1146.n.fail++;return null;}
  let wy=heightAt(P.x,P.z);for(let i=0;i<8;i++){const a=i*Math.PI/4;wy=Math.max(wy,heightAt(P.x+Math.cos(a)*PR,P.z+Math.sin(a)*PR));}P.y=wy+0.05;
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);const disc=wsMat1142('disc',()=>new T.CircleGeometry(1,32)),W=DB_WY1146;
  const bank=new T.Mesh(disc,wsMat1142('bank',()=>new T.MeshLambertMaterial({color:0x4a3a26,polygonOffset:true,polygonOffsetFactor:-1})));bank.rotation.x=-Math.PI/2;bank.scale.setScalar(PR+0.3);bank.position.y=-0.012;grp.add(bank);
  /* 맑은 물: 바닥(모래·진흙)이 비쳐 보이고 그 위를 곤충이 헤엄쳐요 */
  const bed=new T.Mesh(disc,wsMat1142('dbbed',()=>new T.MeshLambertMaterial({color:0x7a6a44,polygonOffset:true,polygonOffsetFactor:-2})));bed.rotation.x=-Math.PI/2;bed.scale.setScalar(PR);bed.position.y=0;grp.add(bed);
  const water=new T.Mesh(disc,wsMat1142('dbwater',()=>{const m=new T.MeshLambertMaterial({color:0x6aa8b0,transparent:true,opacity:0.4,depthWrite:false});m.emissive=new T.Color(0x18363e);return m;}));water.rotation.x=-Math.PI/2;water.scale.setScalar(PR*1.01);water.position.y=W;grp.add(water);
  const sky=new T.Mesh(disc,wsMat1142('dbsky',()=>new T.MeshBasicMaterial({color:0xd8eef6,transparent:true,opacity:0.18,depthWrite:false})));sky.rotation.x=-Math.PI/2;sky.scale.set(PR*0.5,PR*0.3,1);sky.position.set(-PR*0.25,W+0.002,PR*0.28);grp.add(sky);
  /* 물가 돌·풀, 물속 물풀(한 기하로 합침) */
  {const root=new T.Group(),stn=[],gr=[],wd=[],peb=[];
    for(let i=0;i<10;i++){const a=i*0.66+R(0,0.4),r=PR+R(0.05,0.26);const st=new T.Mesh(wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)));st.scale.set(R(0.06,0.11),R(0.05,0.13),R(0.06,0.1));st.position.set(Math.cos(a)*r,0.02,Math.sin(a)*r);root.add(st);stn.push(st);}
    for(let i=0;i<12;i++){const a=R(0,6.28),r=PR+R(0.08,0.32),h=R(0.25,0.45);const b=new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1)));b.scale.set(0.014,h,0.014);b.position.set(Math.cos(a)*r,h/2-0.02,Math.sin(a)*r);b.rotation.set(R(-0.2,0.2),0,R(-0.25,0.25));root.add(b);gr.push(b);}
    for(let i=0;i<7;i++){const a=R(0,6.28),r=PR*R(0.7,0.95),h=R(0.06,0.1);const b=new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1)));b.scale.set(0.012,h,0.03);b.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r);b.rotation.set(R(-0.3,0.3),R(0,3),R(-0.3,0.3));root.add(b);wd.push(b);}
    for(let i=0;i<14;i++){const a=R(0,6.28),r=PR*Math.sqrt(Math.random())*0.9;const p=new T.Mesh(wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)));p.scale.set(R(0.02,0.04),0.012,R(0.02,0.04));p.position.set(Math.cos(a)*r,0.004,Math.sin(a)*r);root.add(p);peb.push(p);}
    const g1=wsMerge1142(stn,root),g2=wsMerge1142(gr,root),g3=wsMerge1142(wd,root),g4=wsMerge1142(peb,root);
    grp.add(new T.Mesh(g1,wsLam1142(0x8a7c68)));grp.add(new T.Mesh(g2,wsLam1142(0x5c8f3a)));grp.add(new T.Mesh(g3,wsLam1142(0x3f7a3a)));grp.add(new T.Mesh(g4,wsLam1142(0x9a8a6a)));grp.userData.own=[g1,g2,g3,g4];}
  for(let i=0;i<2;i++){const pad=new T.Mesh(disc,wsMat1142('dbpad',()=>new T.MeshLambertMaterial({color:0x4f8a34,polygonOffset:true,polygonOffsetFactor:-4})));const a=R(0,6.28);pad.rotation.x=-Math.PI/2;pad.scale.setScalar(R(0.1,0.15));pad.position.set(Math.cos(a)*PR*0.72,W+0.003,Math.sin(a)*PR*0.72);grp.add(pad);}
  const f=dbBug1146(K);f.x=R(-0.3,0.3)*PR;f.z=R(-0.3,0.3)*PR;f.y=0.05;f.tx=f.x;f.tz=f.z;f.h=R(0,6.28);f.nextT=0;f.up=null;f.upEnd=-1e9;f.pitch=0;f.bubT=-1e9;f.row=0;grp.add(f.g);
  const s={id:++DB1146.id,k:K,P,R:PR,grp,f,rings:[],done:false,born:now,st:'idle',plan:null,cnt:0,upN:0,hitUp:-1,hits:0,miss:0,missTot:0,untilMs:0,nextUpMs:dbMs1146()+R(2500,4500),dmin:1e9,moved:0,fx:null};
  scene.add(grp);DB1146.list.push(s);DB1146.n.spawn++;dbAnim1146(s,0);return s;}catch(e){dbErr1146(e);return null;}}
function dbRing1146(s,x,z,big){const m=new T.Mesh(wsMat1142('ring',()=>new T.RingGeometry(0.85,1,40)),new T.MeshBasicMaterial({color:0xf2faff,transparent:true,opacity:0.85,depthWrite:false,side:T.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.position.set(x,DB_WY1146+0.004,z);m.scale.setScalar(0.05);s.grp.add(m);s.rings.push({m,t0:now,big:!!big});DB1146.n.ring++;}
/* 숨 쉬는 끝(꽁무니 또는 머리)의 물 위 자리 */
function dbTip1146(s){const f=s.f,sg=s.k.br==='head'?-1:1;return {x:f.x+Math.sin(f.h)*f.L*sg,z:f.z+Math.cos(f.h)*f.L*sg};}
function dbUpMs1146(){return DB1146.upMs||DB_UP1146;}
function dbStartUp1146(s){const f=s.f;f.up={t0:dbMs1146(),rung:false};s.upN++;DB1146.n.up++;}
/* 물 위로 올라온 순간인지(누르면 맞음): 올라오기 15%부터 내려간 뒤 0.3초까지, 한 번 올라올 때 한 번만 */
function dbUpOk1146(s){if(!s||s.hitUp===s.upN)return false;const f=s.f,ms=dbMs1146();if(f.up)return (ms-f.up.t0)/dbUpMs1146()>=0.15;return ms-f.upEnd<300;}
function dbAnim1146(s,dt){const f=s.f,ms=dbMs1146(),t=ms/1000,RA=s.R*0.55,sc=s.st==='scare';
  if(s.st==='watch'&&s.plan){if(s.cnt<s.plan.length&&ms>=s.plan[s.cnt]&&!f.up&&ms-f.upEnd>500){s.cnt++;dbStartUp1146(s);}}
  else if(s.st==='idle'&&ms>s.nextUpMs&&!f.up){dbStartUp1146(s);s.nextUpMs=ms+R(4000,7000);}
  if(ms>f.nextT){const a=R(0,6.28),r=Math.sqrt(Math.random())*RA;f.tx=Math.cos(a)*r;f.tz=Math.sin(a)*r;f.nextT=ms+(sc?900:R(1200,2600));}
  let p=-1;if(f.up){p=(ms-f.up.t0)/dbUpMs1146();if(p>=1){f.up=null;f.upEnd=ms;f.bubT=ms;p=-1;}}
  const swim=p<0;const k=swim?Math.min(1,dt*(sc?3.2:1.2)):0;const ox=f.x,oz=f.z;f.x+=(f.tx-f.x)*k;f.z+=(f.tz-f.z)*k;const mv=Math.hypot(f.x-ox,f.z-oz);s.moved+=mv;
  if(mv>0.001){const th=Math.atan2(-(f.x-ox),-(f.z-oz));let dh=Math.atan2(Math.sin(th-f.h),Math.cos(th-f.h));f.h+=dh*Math.min(1,dt*3.5);}
  /* 높이·기울기: 물속(바닥 위) → 올라와서 끝을 물 위로 → 다시 내려가기 */
  let y=(sc?0.035:0.05)+Math.sin(t*1.9+s.id)*0.006,pitch=Math.sin(t*1.3+s.id)*0.05;
  if(p>=0){const e=p<0.25?p/0.25:p<0.8?1:Math.max(0,1-(p-0.8)/0.2);const ee=e*e*(3-2*e);y=y+(0.088-y)*ee;pitch=(s.k.br==='head'?0.42:-0.42)*ee;
    if(p>=0.25&&!f.up.rung){f.up.rung=true;const tt=dbTip1146(s);dbRing1146(s,tt.x,tt.z);}}
  f.y+=(y-f.y)*Math.min(1,dt*6);f.pitch+=(pitch-f.pitch)*Math.min(1,dt*8);
  f.g.position.set(f.x,f.y,f.z);f.g.rotation.set(0,0,0);f.g.rotateY(f.h);f.g.rotateX(f.pitch);
  /* 노 젓기: 헤엄칠 때 빠르게(물방개는 두 다리 함께, 물땡땡이는 번갈아) */
  const rate=swim?(sc?16:9):2.5;f.row+=dt*rate;for(const o of f.oars){const ph=s.k.br==='head'&&o.userData.side<0?Math.PI:0;const a=0.25+0.55*(0.5+0.5*Math.sin(f.row+ph));o.rotation.y=o.userData.side>0?-a:Math.PI+a;}
  /* 공기 방울: 올라와 있는 동안 커지고, 내려간 뒤 3초 동안 달고 다니다 작아져요 */
  {let b=0.001;if(p>=0.25)b=0.012+0.01*Math.min(1,(p-0.25)/0.4);else if(ms-f.bubT<3000)b=0.022*(1-(ms-f.bubT)/3000)+0.004;f.bub.scale.setScalar(b*f.S);}
  for(const q of s.rings.slice()){const tt=now-q.t0;const r=0.05+tt*(q.big?1.1:0.7);q.m.scale.setScalar(r);q.m.material.opacity=Math.max(0,0.85*(1-tt/1.5));
    if(tt>1.5){s.grp.remove(q.m);q.m.material.dispose();s.rings.splice(s.rings.indexOf(q),1);}}}
/* 지켜보기 시작: 올라오는 때를 정해 둬요(최대 7번, 사이 1.7~3초) */
function dbWatch1146(s,o){o=o||{};try{if(!s||s.done||paused())return false;if(s.st==='watch')return false;
  const N=o.n||DB_MAXUP1146;const ms=dbMs1146(),plan=[];let t=ms+(o.first!=null?o.first:DB1146.first!=null?DB1146.first:1400);for(let i=0;i<N;i++){plan.push(t);t+=(o.gap||R(1700,3000));}
  s.plan=plan;s.cnt=0;s.hits=0;s.miss=0;s.st='watch';s.fx=null;s.f.up=null;s.f.upEnd=-1e9;s.hitUp=-1;DB1146.n.watch++;DB1146.last='watch';return true;}catch(e){dbErr1146(e);return false;}}
/* 지켜보는 중 톡 */
function dbTap1146(s){try{if(!s||s.done||s.st!=='watch')return null;DB1146.n.tap++;const ms=dbMs1146();
  if(dbUpOk1146(s)){s.hits++;s.hitUp=s.upN;DB1146.n.hit++;s.fx={k:'hit',until:ms+900};const tt=dbTip1146(s);dbRing1146(s,tt.x,tt.z,1);
    try{cBurst('spark',{x:s.P.x+s.f.x,y:s.P.y+0.2,z:s.P.z+s.f.z},5,0.4);}catch(e){}try{sfx('hop');}catch(e){}
    if(s.hits>=DB_NEED1146)dbDone1146(s);return true;}
  if(s.f.up||ms-s.f.upEnd<300)return false;/* 이번에 올라온 건 이미 맞혔어요 */
  s.miss++;s.missTot++;DB1146.n.miss++;s.fx={k:'miss',until:ms+1000};try{sfx('miss');}catch(e){}
  if(s.miss>=DB_MISS1146)dbScare1146(s);return false;}catch(e){dbErr1146(e);return null;}}
function dbRecFix1146(){const td=dstr(),o=dbRec1146()||{k:{},c:{},N:0,n:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.db1146=o;return o;}
function dbScare1146(s){s.st='scare';s.untilMs=dbMs1146()+3000;s.plan=null;s.f.up=null;s.f.upEnd=-1e9;s.fx=null;const a=Math.atan2(s.f.z,s.f.x)+Math.PI+R(-0.6,0.6);s.f.tx=Math.cos(a)*s.R*0.6;s.f.tz=Math.sin(a)*s.R*0.6;s.f.nextT=dbMs1146()+900;DB1146.n.scare++;
  try{const tt=dbTip1146(s);dbRing1146(s,tt.x,tt.z,1);}catch(e){}}
function dbReset1146(s){s.st='idle';s.plan=null;s.fx=null;s.nextUpMs=dbMs1146()+R(2500,4500);}
function dbDrop1146(s){try{scene.remove(s.grp);for(const q of s.rings)q.m.material.dispose();for(const g of (s.grp.userData.own||[]))g.dispose();s.f.bub.material.dispose();s.f.shine.dispose();}catch(e){}const i=DB1146.list.indexOf(s);if(i>=0)DB1146.list.splice(i,1);}
function dbClear1146(){for(const s of DB1146.list.slice())dbDrop1146(s);DB1146.next=0;}
function dbDone1146(s){if(s.done)return;s.done=true;s.st='done';s.plan=null;DB1146.n.done++;const K=s.k,o=dbRecFix1146(),td=dstr(),isNew=!o.k[K.id];
  if(isNew){o.k[K.id]=td;DB1146.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;o.h=(+o.h||0)+s.hits;o.m=(+o.m||0)+s.missTot;const kinds=dbKinds1146();let c=isNew?DB_NEW1146:0,sd=0;
  const part=K.br==='head'?'머리':'꽁무니';
  let msg=isNew?`🫧 찾았어요! ${K.nm}가 ${part}를 내밀어 숨 쉬는 순간이에요 🪙${DB_NEW1146} · 물속 곤충 ${kinds}/${DBK1146.length}`:`🫧 ${K.nm} 숨쉬기 관찰 · 오늘 ${Math.min(o.n,DB_GOAL1146)}/${DB_GOAL1146}`;
  if(o.n>=DB_GOAL1146&&o.b!==td){o.b=td;DB1146.n.bonus++;c+=DB_RW1146;sd=1;msg=`🫧 오늘 물속 숨쉬기 ${DB_GOAL1146}곳 관찰 완료! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  try{cBurst('spark',{x:s.P.x,y:s.P.y+0.4,z:s.P.z},10,0.7);}catch(e){}try{sfx(isNew||sd?'rare':'hop');}catch(e){}
  toast(msg,isNew||sd?3:2);DB1146.last=msg;DB1146.next=Math.max(DB1146.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('db1146','🫧 물방개는 공기 방울을 날개 밑에 담아 물속으로 가져가요. 공기를 다 쓰면 다시 물 위로 올라와요. 그래서 가끔씩 올라오는 거예요!');}catch(e){}},2600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function dbFrame1146(dt){try{DB1146.fr++;if(!started)return;const ok=dbPlaceOk1146();
  if(DB1146.reg!==(REG&&REG.id)){DB1146.reg=REG&&REG.id;DB1146.next=now+R(60,100);}
  if(ok&&!isNight&&!DB1146.noAuto&&now>DB1146.next&&!DB1146.list.length){
    let dfNear=false;try{for(const q of DF1144.list)if(Math.hypot(q.P.x-player.x,q.P.z-player.z)<30)dfNear=true;}catch(e){}
    if(dfNear)DB1146.next=now+20;else{const s=dbSpawn1146();DB1146.next=now+(s?R(100,160):10);}}
  const P0=paused(),ms=dbMs1146();
  for(const s of DB1146.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){dbDrop1146(s);continue;}
    s.grp.visible=ok&&!isNight;if(!s.grp.visible){if(s.st!=='done'&&s.st!=='idle')dbReset1146(s);continue;}
    if(s.st==='watch'){if(P0||d>DB_NEAR1146+3)dbReset1146(s);else if(player.speed>DB_SCARE1146&&d<8)dbScare1146(s);
      else if(s.plan&&s.cnt>=s.plan.length&&!s.f.up&&ms-s.f.upEnd>400&&s.hits<DB_NEED1146){s.st='wrong';s.untilMs=ms+2600;s.plan=null;DB1146.n.end++;}}
    if((s.st==='wrong'||s.st==='scare')&&ms>s.untilMs)dbReset1146(s);
    if(s.fx&&ms>s.fx.until)s.fx=null;
    if(d<50)dbAnim1146(s,dt);}}catch(e){dbErr1146(e);}}
{const _uf1146=updFx;updFx=function(dt,t){const o=_uf1146.apply(this,arguments);dbFrame1146(dt);return o;};}
{const _br1146=buildRegion;buildRegion=function(){dbClear1146();DB1146.reg=null;return _br1146.apply(this,arguments);};}
/* 이름표(가까우면 누르는 버튼, 지켜보는 동안은 '올라오면 톡!' 버튼) */
document.body.insertAdjacentHTML('beforeend','<div id="db1146" role="group" aria-label="물방개 연못"><b></b><small></small></div>');
try{LB_OBS1144.push('#db1146.on');}catch(e){}
const _dbV1146=new T.Vector3();
function dbNear1146(o){o=o||{};let b=null,bd=1e9;for(const s of DB1146.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function dbScr1146(s,h){_dbV1146.set(s.P.x,s.P.y+(h||0.9),s.P.z).project(camera);if(_dbV1146.z>1||_dbV1146.z<-1)return null;
  const x=(_dbV1146.x+1)/2*innerWidth,y=(1-_dbV1146.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
/* 연못 물 위(곤충이 헤엄치는 곳)의 화면 사각형 */
function dbZone1146(s){const r=s.R*0.7;let l=1e9,t=1e9,rr=-1e9,b=-1e9,n=0;for(let i=0;i<8;i++){const a=i*Math.PI/4;for(const h of [0,0.2]){_dbV1146.set(s.P.x+Math.cos(a)*r,s.P.y+h,s.P.z+Math.sin(a)*r).project(camera);if(_dbV1146.z>1||_dbV1146.z<-1)continue;
  const x=(_dbV1146.x+1)/2*innerWidth,y=(1-_dbV1146.y)/2*innerHeight;l=Math.min(l,x);rr=Math.max(rr,x);t=Math.min(t,y);b=Math.max(b,y);n++;}}
  return n?{left:l-6,top:t-6,right:rr+6,bottom:b+6}:null;}
function dbHide1146(el){el.classList.remove('on','tap','wt');DB1146.lab=null;}
function dbLabel1146(){const el=$('#db1146');if(!el)return;try{if(!started||paused()||!dbPlaceOk1146()||!DB1146.list.length||isNight)return dbHide1146(el);
  let best=null,bd=1e9;for(const s of DB1146.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?8:22))continue;let p=null;for(const h of (d<4.5?[1.5,1.0,0.6,0.35]:[1.6,1.0]))if((p=dbScr1146(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return dbHide1146(el);const s=best.s,K=s.k,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small'),dots='●'.repeat(Math.min(s.hits,DB_NEED1146))+'○'.repeat(Math.max(0,DB_NEED1146-s.hits));
  if(s.done){st='done';B.textContent=`🫧 ${K.nm} ✓`;Sm.textContent=K.fact;}
  else if(s.st==='watch'){st='watch';
    if(s.fx&&s.fx.k==='hit'){B.textContent='✨ 숨 쉬는 순간!';Sm.textContent=`${dots} · 잘 봤어요`;}
    else if(s.fx&&s.fx.k==='miss'){B.textContent=`아직 물속이에요! (${s.miss}/${DB_MISS1146})`;Sm.textContent=`${dots} · 물 위로 올라올 때 눌러요`;}
    else{B.textContent='🫧 올라오면 톡!';Sm.textContent=`${dots} · 물 위로 올라올 때만 눌러요`;}}
  else if(s.st==='wrong'){st='wrong';B.textContent=`아쉬워요! ${s.hits}번 맞혔어요`;Sm.textContent='한 번 더 지켜봐요';}
  else if(s.st==='scare'){st='scare';B.textContent='🫢 놀라서 숨었어요!';Sm.textContent='살금살금, 가만히 지켜봐요';}
  else if(best.d<DB_NEAR1146){st='tap';B.textContent=s.missTot||DB1146.n.end?'👀 다시 지켜보기':'👀 숨쉬기 지켜보기';Sm.textContent=K.br==='head'?'머리를 물 위로 내밀어 숨 쉬어요':'꽁무니를 물 위로 내밀어 숨 쉬어요';}
  else{st='far';B.textContent=`🫧 ${K.rare?'커다란 ':''}물속 곤충이 헤엄쳐요`;Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.dataset.fx=s.fx?s.fx.k:'';el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');el.classList.toggle('wt',st==='watch');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5){el.style.left=Math.round(cx)+'px';DB1146.clampX++;}
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  /* 버튼·지도·알림·다른 이름표·조이스틱과 겹치면 빈자리로(v1.144.1 공용). 지켜보는 동안엔 연못 물 위를 가리지 않는 자리를 먼저 */
  const zr=st==='watch'||st==='scare'||st==='tap'?dbZone1146(s):null;DB1146.zone=zr&&{l:Math.round(zr.left),t:Math.round(zr.top),r:Math.round(zr.right),b:Math.round(zr.bottom)};
  const pl=lbPlace1144(el,zr?{extra:[{r:zr,n:'zone'}]}:{});DB1146.pass=pl.pass||0;if(pl.moved)DB1146.n.move++;
  if(!pl.ok){DB1146.hudHide++;DB1146.hidWhy='ob:'+pl.why;return dbHide1146(el);}
  DB1146.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent,fx:s.fx?s.fx.k:''};}catch(e){el.classList.remove('on','tap','wt');dbErr1146(e);}}
setInterval(dbLabel1146,150);
{const el=$('#db1146');const go=e=>{try{if(!el.classList.contains('tap')&&!el.classList.contains('wt'))return;e.preventDefault();e.stopPropagation();const nr=dbNear1146({undone:true});if(!nr||nr.d>DB_NEAR1146+3)return;
    if(el.classList.contains('wt')&&nr.s.st==='watch'){dbTap1146(nr.s);dbLabel1146();return;}
    if(el.classList.contains('tap')&&nr.d<DB_NEAR1146+0.5){dbWatch1146(nr.s);dbLabel1146();}}catch(x){dbErr1146(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap')||el.classList.contains('wt'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="db1146s">
#db1146{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(246,252,252,.95);color:#1f4450;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.18);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #8cc6d2;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#db1146.on{display:block}#db1146 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#db1146 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}#db1146 small:empty{display:none}
#db1146.tap{pointer-events:auto;cursor:pointer;border-color:#4aa2b8;background:rgba(232,248,250,.97);padding:7px 14px 8px;animation:db1146p 1.4s ease-in-out infinite}
#db1146.tap b{font-size:17px}
#db1146.wt{pointer-events:auto;cursor:pointer;border-color:#e0b23d;background:rgba(255,250,232,.97);padding:9px 16px 9px;min-height:56px;min-width:150px}
#db1146.wt b{font-size:19px}#db1146.wt small{font-size:12px}
#db1146.wt[data-fx=hit]{border-color:#5fbf5a;background:rgba(236,252,230,.98)}
#db1146.wt[data-fx=miss]{border-color:#e89a5a;background:rgba(255,240,228,.98)}
#db1146.wt:active{transform:translate(-50%,calc(-100% - 6px)) scale(.97)}
#db1146[data-st=wrong],#db1146[data-st=scare]{border-color:#e89a5a}
#db1146.ob{border-color:#7cc46a}
@keyframes db1146p{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.18),0 0 0 0 rgba(74,162,184,.45)}50%{box-shadow:0 2px 6px rgba(0,0,0,.18),0 0 0 7px rgba(74,162,184,0)}}
@media (max-width:520px){#db1146{max-width:196px}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function dbFriendTick1146(){try{if(typeof cmpPet198!=='function'||DB1146.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!dbPlaceOk1146()||isNight)return;const nr=dbNear1146({undone:true});if(!nr||nr.d>22)return;
  const t=nr.s.k.rare?`${p.nm}: 저 연못에 엄청 큰 물속 곤충이 있어! 숨 쉬러 올라오는 순간을 잡아 보자 🫧`:`${p.nm}: 저 연못 속에 물방개가 헤엄쳐! 가끔 물 위로 올라와서 숨을 쉰대. 그 순간을 잡아 보자 🫧`;
  if(cmpSay198(t,5)){DB1146.saidD=dstr();DB1146.n.say++;DB1146.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){dbErr1146(e);}}
setInterval(dbFriendTick1146,900);
A13('db4',3,'물속 숨쉬기 박사','연못에서 물속 곤충 4가지(물방개·애기물방개·물땡땡이·물장군)가 물 위로 올라와 숨 쉬는 순간을 잡기',()=>dbKinds1146(),DBK1146.length,{c:120,s:3},'물속 숨쉬기 박사');
/* 길잡이 */
function dbAim1146(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:dbNear1146({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.8,Math.min(0.2,Math.atan2(P.y+0.05-camera.position.y,Math.max(0.5,nr.d))-(nr.d<6?0.1:0)));return nr;}
{const _go1146=goGo1300;goGo1300=function(go){if(go==='db1146'){$('#quest').classList.remove('on');G1300.go++;DB1146.n.go++;
  try{const nr=dbAim1146();toast(nr?`🫧 저 앞 맑은 연못을 봐요! 약 ${Math.max(1,Math.round(nr.d))}m 앞에 물속 곤충이 헤엄쳐요. 가까이 가서 숨 쉬는 순간을 지켜봐요`:'🫧 낮에 숲 속 맑은 연못을 찾아봐요. 물방개가 숨 쉬러 올라와요',2.8);}catch(e){dbErr1146(e);}return;}
  return _go1146.apply(this,arguments);};}
{const _g1146=goals1300;goals1300=function(){const G=_g1146.apply(this,arguments);try{
  if(dbPlaceOk1146()&&!isNight&&!dbBonusToday1146()&&!G.some(g=>g.k==='db1146')){const nr=dbNear1146({undone:true});if(nr&&nr.d<45){const n=dbToday1146();
    const it={k:'db1146',t:`🫧 물속 숨쉬기 ${n}/${DB_GOAL1146}`,sub:`올라와 숨 쉬는 순간에 톡 · 물속 곤충 ${dbKinds1146()}/${DBK1146.length}`,r:Math.min(0.99,n/DB_GOAL1146),rw:`🪙${DB_RW1146} ✨1`,btn:'물방개 연못 찾기',go:'db1146'};
    let i=-1;for(const k of ['dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){dbErr1146(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{DB1146:{get:()=>DB1146,configurable:true},dbSpawn1146:{value:dbSpawn1146,configurable:true},dbClear1146:{value:dbClear1146,configurable:true},
  dbFrame1146:{value:dbFrame1146,configurable:true},dbN1146:{value:dbN1146,configurable:true},dbKinds1146:{value:dbKinds1146,configurable:true},dbToday1146:{value:dbToday1146,configurable:true},
  dbNear1146:{value:dbNear1146,configurable:true},dbAim1146:{value:dbAim1146,configurable:true},dbLabel1146:{value:dbLabel1146,configurable:true},dbWatch1146:{value:dbWatch1146,configurable:true},
  dbTap1146:{value:dbTap1146,configurable:true},dbUpOk1146:{value:dbUpOk1146,configurable:true},dbStartUp1146:{value:dbStartUp1146,configurable:true},dbDone1146:{value:dbDone1146,configurable:true},
  dbPlaceOk1146:{value:dbPlaceOk1146,configurable:true},dbFriend1146:{value:dbFriendTick1146,configurable:true},DBK1146:{value:DBK1146,configurable:true},dbScare1146:{value:dbScare1146,configurable:true},
  dbZone1146:{value:dbZone1146,configurable:true},goals1146:{value:()=>goals1300(),configurable:true},goGo1146:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
