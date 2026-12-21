/* ================= v1.142 소금쟁이 물결 신호 (작은 웅덩이에 톡톡 물결을 보내 소금쟁이 모으기, C4) =================
   - 매미 허물·거미줄·개미 행렬·물웅덩이 나비가 나오는 숲 지역(v1.126과 같은 17곳)의 낮에, 내 앞 8~16m 땅에 작은 웅덩이가 생기고
     소금쟁이 여러 마리가 물 위를 미끄러져 다녀요(한 번에 하나). 다리 끝이 물을 살짝 눌러 둥근 자국이 생겨요.
   - 소금쟁이 무리 3가지: 소금쟁이, 애소금쟁이, 등빨간소금쟁이. 아주 가끔(약 10%) 커다란 왕소금쟁이.
   - 웅덩이 4.5m 안에 가면 이름표가 '💧 톡! 물결 보내기' 버튼이 돼요. 누르면 내 쪽 물가에 동그란 물결이 퍼지고,
     물결을 느낀 소금쟁이들이 먹이(물에 빠진 벌레)인 줄 알고 그쪽으로 미끄러져 와요. 톡톡 몇 번 보내서 3마리(적으면 다)가 모이면 관찰 성공이에요.
   - 이름표('소금쟁이가 물 위를 미끄러져요' → 가까이 '💧 톡! 물결 보내기' → '모여라… n/3' → 이름과 이야기).
     처음 보는 소금쟁이는 🪙15, 오늘 웅덩이 2곳 관찰하면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '💧 소금쟁이 물결 n/2'·'소금쟁이 웅덩이 찾기',
     업적 '소금쟁이 박사'(4가지, 🪙120 ✨3, 칭호).
   - 저장: 형식 v13 그대로. save.trk.ws1142 {k:{종류:처음 본 날},c:{종류:본 수},N,d,n,b,r(보낸 물결 수)}는 관찰 성공 때만 써요.
*/
const WS1142={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,hudHide:0,clampX:0,moved:0,hidWhy:'',
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,rip:0,ign:0,stroke:0,lure:0,tap:0}};
const WS_GOAL1142=2,WS_RW1142=30,WS_NEW1142=15,WS_NEAR1142=4.5,WS_SC1142=4,WS_GATHER1142=0.34,WS_CD1142=0.7;
const WSK1142=[
  {id:'strider',nm:'소금쟁이',w:4,n:[5,7],sz:1,col:0x3a3026,
    fact:'다리 끝 잔털이 물을 밀어내서 물 위에 떠요. 가운데 긴 다리로 노를 젓듯 쭉쭉 미끄러져요.'},
  {id:'small',nm:'애소금쟁이',w:3,n:[6,8],sz:0.72,col:0x4a4636,
    fact:'몸이 작은 소금쟁이예요. 물에 빠져 버둥거리는 벌레의 물결을 다리로 느끼고 우르르 몰려와 잡아먹어요.'},
  {id:'redback',nm:'등빨간소금쟁이',w:3,n:[4,6],sz:0.95,col:0x2c2420,stripe:0xc8422a,
    fact:'등에 붉은 줄이 있는 소금쟁이예요. 짧은 앞다리로 먹이를 붙잡고 뾰족한 입으로 즙을 빨아 먹어요.'},
  {id:'giant',nm:'왕소금쟁이',w:0,rare:1,n:[2,3],sz:1.5,col:0x4a3a28,
    fact:'우리나라에서 가장 큰 소금쟁이예요. 깨끗한 물에서만 살아서 만나기 어려워요. 긴 다리를 펴면 손바닥만 해요.'}];
const WSI1142={};for(const k of WSK1142)WSI1142[k.id]=k;
function wsErr1142(e){if(!WS1142.err){WS1142.err=String(e&&e.stack||e);console.warn('ws1142',e);}}
function wsRec1142(){try{const s=save.trk&&save.trk.ws1142;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function wsKinds1142(){const r=wsRec1142();if(!r||!r.k||typeof r.k!=='object')return 0;return WSK1142.filter(k=>r.k[k.id]).length;}
function wsN1142(){const r=wsRec1142();return (r&&+r.N)||0;}
function wsToday1142(){const r=wsRec1142();return r&&r.d===dstr()?(+r.n||0):0;}
function wsBonusToday1142(){const r=wsRec1142();return !!(r&&r.b===dstr());}
function wsKnown1142(id){const r=wsRec1142();return !!(r&&r.k&&r.k[id]);}
function wsPlaceOk1142(){try{return csPlaceOk1126();}catch(e){return false;}}
const WSM1142={};
function wsMat1142(k,f){if(!WSM1142[k])WSM1142[k]=f();return WSM1142[k];}
function wsLam1142(c){return wsMat1142('l'+c,()=>new T.MeshLambertMaterial({color:c}));}
function wsPickK1142(o){if(o&&o.kind&&WSI1142[o.kind])return WSI1142[o.kind];
  const rareP=wsKnown1142('giant')?0.07:wsN1142()>=6?0.2:0.1;if(Math.random()<rareP)return WSI1142.giant;
  let tot=0;for(const k of WSK1142)tot+=k.w;let r=Math.random()*tot;for(const k of WSK1142){if(!k.w)continue;r-=k.w;if(r<=0)return k;}return WSK1142[0];}
function wsGroundOk1142(x,z,R){try{if(isWater(x,z))return false;
  for(const t of (W.trees||[]))if(Math.abs(t.x-x)<R+4&&Math.hypot(t.x-x,t.z-z)<(t.rb||0.4)+R+1.0)return false;
  for(const b of (W.boulders||[]))if(Math.abs(b.x-x)<R+5&&Math.hypot(b.x-x,b.z-z)<(b.r||0.6)+R+0.6)return false;
  for(const s of (W.solids||[]))if(Math.abs(s.x-x)<(s.hx||1)+R+0.8&&Math.abs(s.z-z)<(s.hz||1)+R+0.8)return false;
  try{for(const p of PD1138.list)if(Math.hypot(p.P.x-x,p.P.z-z)<R+6)return false;}catch(e){}
  const y0=heightAt(x,z);for(let i=0;i<8;i++){const a=i*Math.PI/4,xx=x+Math.cos(a)*(R+0.3),zz=z+Math.sin(a)*(R+0.3);if(isWater(xx,zz)||Math.abs(heightAt(xx,zz)-y0)>0.3)return false;}return true;}catch(e){return true;}}
/* 여러 조각을 한 기하로 합쳐요(폰에서 그리기 수 줄이기). list = [[mesh(부모 기준 위치), ...]] */
function wsMerge1142(meshes,root){root.updateMatrixWorld(true);const P=[],N=[];
  for(const m of meshes){let g=m.geometry.clone();g.applyMatrix4(m.matrixWorld);if(g.index)g=g.toNonIndexed();g.computeVertexNormals();P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);g.dispose();}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g;}
/* 소금쟁이 한 마리(앞 = -z). 몸·앞다리·뒷다리·더듬이는 종류마다 한 기하로 합치고, 노 젓는 가운데 다리 2개만 따로 움직여요 */
function wsStrider1142(K){const g=new T.Group(),S=WS_SC1142*K.sz,mat=wsLam1142(K.col),ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1));
  const ringG=wsMat1142('dring',()=>new T.RingGeometry(0.45,1,14)),dimM=wsMat1142('dimm',()=>new T.MeshBasicMaterial({color:0x1c2c38,transparent:true,opacity:0.35,depthWrite:false,side:T.DoubleSide}));
  /* [붙는 z, 길이, 각도(바깥 기준, 0=옆, +=앞쪽), 자국, 노 젓기] */
  const LG=[[-0.04,0.024,0.9,0,0],[-0.008,0.07,0.32,1,1],[0.012,0.075,-0.42,1,0]];
  const mkLeg=(side,lz,len,ang,dm,root)=>{const pv=new T.Group();pv.position.set(side*0.008*S,0.006*S,lz*S);const base=side>0?ang:Math.PI-ang;pv.rotation.y=base;pv.userData.base=base;pv.userData.side=side;
    const m=new T.Mesh(box,mat);m.scale.set(len*S,0.0022*S,0.0022*S);m.position.set(len*S/2,-0.003*S,0);m.rotation.z=-0.08;pv.add(m);let d=null;
    if(dm){d=new T.Mesh(ringG,dimM);d.rotation.x=-Math.PI/2;d.scale.setScalar(0.009*S);d.position.set(len*S,-0.0085*S,0);pv.add(d);}root.add(pv);return {pv,m,d};};
  const geo=wsMat1142('sg_'+K.id,()=>{const root=new T.Group(),body=[],dims=[];
    const b=new T.Mesh(ball,mat);b.scale.set(0.011*S,0.007*S,0.05*S);b.position.y=0.008*S;root.add(b);body.push(b);
    const h=new T.Mesh(ball,mat);h.scale.set(0.007*S,0.006*S,0.01*S);h.position.set(0,0.009*S,-0.052*S);root.add(h);body.push(h);
    for(const side of [1,-1])for(const [lz,len,ang,dm,row] of LG){if(row)continue;const o=mkLeg(side,lz,len,ang,dm,root);body.push(o.m);if(o.d)dims.push(o.d);}
    for(const side of [1,-1]){const a=new T.Mesh(box,mat);a.scale.set(0.0015*S,0.0015*S,0.026*S);a.position.set(side*0.005*S,0.011*S,-0.07*S);a.rotation.y=side*0.3;a.rotation.x=-0.2;root.add(a);body.push(a);}
    let st=null;if(K.stripe){const m=new T.Mesh(ball,mat);m.scale.set(0.004*S,0.003*S,0.036*S);m.position.set(0,0.0145*S,0.004*S);root.add(m);st=wsMerge1142([m],root);}
    return {body:wsMerge1142(body,root),dim:wsMerge1142(dims,root),st};});
  g.add(new T.Mesh(geo.body,mat));g.add(new T.Mesh(geo.dim,dimM));if(geo.st)g.add(new T.Mesh(geo.st,wsLam1142(K.stripe)));
  const legs=[];for(const side of [1,-1])for(const [lz,len,ang,dm,row] of LG){if(!row)continue;const o=mkLeg(side,lz,len,ang,dm,g);o.pv.userData.mid=1;legs.push(o.pv);}
  return {g,legs,S};}
function wsSpawn1142(o){o=o||{};try{if(!wsPlaceOk1142()&&!o.force)return null;if(WS1142.list.length>=(o.cap||1)&&!o.force)return null;
  const K=wsPickK1142(o),PR=o.R||R(1.1,1.4);let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist+PR:R(8,16),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(wsGroundOk1142(x,z,PR)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){WS1142.n.fail++;return null;}
  let wy=heightAt(P.x,P.z);for(let i=0;i<8;i++){const a=i*Math.PI/4;wy=Math.max(wy,heightAt(P.x+Math.cos(a)*PR,P.z+Math.sin(a)*PR));}P.y=wy+0.05;
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);
  const bank=new T.Mesh(wsMat1142('disc',()=>new T.CircleGeometry(1,32)),wsMat1142('bank',()=>new T.MeshLambertMaterial({color:0x4a3a26,polygonOffset:true,polygonOffsetFactor:-1})));
  bank.rotation.x=-Math.PI/2;bank.scale.setScalar(PR+0.28);bank.position.y=-0.012;grp.add(bank);
  const water=new T.Mesh(wsMat1142('disc',()=>new T.CircleGeometry(1,32)),wsMat1142('water',()=>{const m=new T.MeshLambertMaterial({color:0x4f7f96,transparent:true,opacity:0.92,polygonOffset:true,polygonOffsetFactor:-2});m.emissive=new T.Color(0x16323e);return m;}));
  water.rotation.x=-Math.PI/2;water.scale.setScalar(PR);grp.add(water);
  const sky=new T.Mesh(wsMat1142('disc',()=>new T.CircleGeometry(1,32)),wsMat1142('sky',()=>new T.MeshBasicMaterial({color:0xcfe6f2,transparent:true,opacity:0.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})));
  sky.rotation.x=-Math.PI/2;sky.scale.set(PR*0.55,PR*0.32,1);sky.position.set(PR*0.25,0.002,-PR*0.3);grp.add(sky);
  /* 물가 돌·풀(한 기하로 합침) */
  {const root=new T.Group(),stn=[],gr=[];
    for(let i=0;i<8;i++){const a=i*0.8+R(0,0.4),r=PR+R(0.08,0.26);const st=new T.Mesh(wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)));st.scale.set(R(0.05,0.09),R(0.03,0.05),R(0.05,0.08));st.position.set(Math.cos(a)*r,0,Math.sin(a)*r);root.add(st);stn.push(st);}
    for(let i=0;i<14;i++){const a=R(0,6.28),r=PR+R(0.05,0.3),h=R(0.25,0.5);const b=new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1)));b.scale.set(0.014,h,0.014);b.position.set(Math.cos(a)*r,h/2-0.02,Math.sin(a)*r);b.rotation.set(R(-0.2,0.2),0,R(-0.25,0.25));root.add(b);gr.push(b);}
    const g1=wsMerge1142(stn,root),g2=wsMerge1142(gr,root);grp.add(new T.Mesh(g1,wsLam1142(0x8a7c68)));grp.add(new T.Mesh(g2,wsLam1142(0x5c8f3a)));grp.userData.own=[g1,g2];}
  if(Math.random()<0.7){const pad=new T.Mesh(wsMat1142('disc',()=>new T.CircleGeometry(1,32)),wsMat1142('pad',()=>new T.MeshLambertMaterial({color:0x4f8a34,polygonOffset:true,polygonOffsetFactor:-4})));const a=R(0,6.28);pad.rotation.x=-Math.PI/2;pad.scale.setScalar(0.12);pad.position.set(Math.cos(a)*PR*0.7,0.004,Math.sin(a)*PR*0.7);grp.add(pad);}
  const cnt=o.n||Math.round(R(K.n[0],K.n[1])),bs=[];
  for(let i=0;i<cnt;i++){const b=wsStrider1142(K),a=R(0,6.28),r=Math.sqrt(Math.random())*PR*0.78;
    b.x=Math.cos(a)*r;b.z=Math.sin(a)*r;b.vx=0;b.vz=0;b.h=R(0,6.28);b.nextS=now+R(0.3,3);b.sT=-9;b.tgt=null;b.ph=R(0,6);
    b.g.position.set(b.x,0.004,b.z);b.g.rotation.y=b.h;grp.add(b.g);bs.push(b);}
  const s={id:++WS1142.id,k:K,P,R:PR,grp,bs,rings:[],done:false,born:now,rip:0,lastRip:-9,gath:0,need:Math.min(3,cnt),dmin:1e9,moved:0,O:null};
  scene.add(grp);WS1142.list.push(s);WS1142.n.spawn++;wsAnim1142(s,0);return s;}catch(e){wsErr1142(e);return null;}}
/* 물결이 시작되는 곳: 내 쪽 물가(웅덩이 반지름 0.62배) */
function wsOrigin1142(s){const dx=player.x-s.P.x,dz=player.z-s.P.z,d=Math.hypot(dx,dz)||1;return {x:dx/d*s.R*0.62,z:dz/d*s.R*0.62};}
function wsStroke1142(s,b,tx,tz,pow){const dx=tx-b.x,dz=tz-b.z,d=Math.hypot(dx,dz)||1,sp=Math.min(pow,d*3.2+0.15);b.vx=dx/d*sp;b.vz=dz/d*sp;b.sT=now;b.h=Math.atan2(-dx,-dz);WS1142.n.stroke++;}
function wsAnim1142(s,dt){const RA=s.R*0.8;let g=0;
  for(const b of s.bs){
    if(now>b.nextS){if(b.tgt){const d=Math.hypot(b.tgt.x-b.x,b.tgt.z-b.z);if(d>0.05)wsStroke1142(s,b,b.tgt.x,b.tgt.z,0.9);b.nextS=now+R(0.3,0.5);if(now>b.tgt.until)b.tgt=null;}
      else{let a=R(0,6.28);const r=Math.hypot(b.x,b.z);if(r>RA*0.7)a=Math.atan2(-b.z,-b.x)+R(-0.6,0.6);const L=R(0.2,0.5);wsStroke1142(s,b,b.x+Math.cos(a)*L,b.z+Math.sin(a)*L,0.55);b.nextS=now+R(1.2,3.6);}}
    const f=Math.exp(-3.6*dt);b.x+=b.vx*dt;b.z+=b.vz*dt;b.vx*=f;b.vz*=f;s.moved+=Math.hypot(b.vx,b.vz)*dt;
    const r=Math.hypot(b.x,b.z);if(r>s.R*0.86){b.x*=s.R*0.86/r;b.z*=s.R*0.86/r;b.vx*=-0.3;b.vz*=-0.3;}
    b.g.position.set(b.x,0.004,b.z);b.g.rotation.y=b.h;
    /* 노 젓기: 가운데 다리가 뒤로 쓱 */
    const st=Math.max(0,1-(now-b.sT)/0.35);for(const L of b.legs){if(L.userData.mid)L.rotation.y=L.userData.base+L.userData.side*(-0.35*st);}
    if(s.O&&Math.hypot(b.x-s.O.x,b.z-s.O.z)<WS_GATHER1142)g++;}
  s.gath=g;
  /* 물결 고리 */
  for(const q of s.rings.slice()){const t=now-q.t0;if(t<0){q.m.visible=false;continue;}q.m.visible=true;const pr=q.r,r=0.08+t*1.15;q.r=r;q.m.scale.setScalar(r);q.m.material.opacity=Math.max(0,0.85*(1-t/1.9));
    if(q.lure)for(const b of s.bs){const d=Math.hypot(b.x-q.x,b.z-q.z);if(d>pr&&d<=r&&!b.hit.has(q)){b.hit.add(q);
      const k=0.55,a=R(0,6.28),j=R(0.05,0.16);const tx=b.x+(q.x-b.x)*k+Math.cos(a)*j*(d<0.6?0.4:1),tz=b.z+(q.z-b.z)*k+Math.sin(a)*j*(d<0.6?0.4:1);
      const dd=Math.hypot(tx-q.x,tz-q.z),fx=dd<0.12?q.x+(tx-q.x)/(dd||1)*0.12:tx,fz=dd<0.12?q.z+(tz-q.z)/(dd||1)*0.12:tz;
      b.tgt={x:fx,z:fz,until:now+7};b.nextS=now+R(0.05,0.25);WS1142.n.lure++;}}
    if(t>1.9){s.grp.remove(q.m);q.m.material.dispose();s.rings.splice(s.rings.indexOf(q),1);}}}
function wsRipple1142(s){try{if(!s||s.done||paused())return false;if(now-s.lastRip<WS_CD1142){WS1142.n.ign++;return false;}
  s.lastRip=now;s.rip++;WS1142.n.rip++;const O=wsOrigin1142(s);s.O=O;
  for(const b of s.bs)if(!b.hit)b.hit=new Set();
  for(let i=0;i<2;i++){const m=new T.Mesh(wsMat1142('ring',()=>new T.RingGeometry(0.85,1,40)),new T.MeshBasicMaterial({color:0xf2faff,transparent:true,opacity:0.85,depthWrite:false,side:T.DoubleSide}));
    m.rotation.x=-Math.PI/2;m.position.set(O.x,0.008,O.z);m.scale.setScalar(0.08);s.grp.add(m);s.rings.push({m,t0:now+i*0.28,r:0,x:O.x,z:O.z,lure:i===0});}
  try{sfx('tap');}catch(e){}WS1142.last='rip';return true;}catch(e){wsErr1142(e);return false;}}
function wsDrop1142(s){try{scene.remove(s.grp);for(const q of s.rings)q.m.material.dispose();for(const g of (s.grp.userData.own||[]))g.dispose();}catch(e){}const i=WS1142.list.indexOf(s);if(i>=0)WS1142.list.splice(i,1);}
function wsClear1142(){for(const s of WS1142.list.slice())wsDrop1142(s);WS1142.next=0;}
function wsRecFix1142(){const td=dstr(),o=wsRec1142()||{k:{},c:{},N:0,n:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.ws1142=o;return o;}
function wsDone1142(s){if(s.done)return;s.done=true;WS1142.n.done++;const K=s.k,o=wsRecFix1142(),td=dstr(),isNew=!o.k[K.id];
  if(isNew){o.k[K.id]=td;WS1142.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;o.r=(+o.r||0)+s.rip;const kinds=wsKinds1142();let c=isNew?WS_NEW1142:0,sd=0;
  let msg=isNew?`💧 물결 신호 성공! ${K.nm} 🪙${WS_NEW1142} · 물결 ${s.rip}번에 ${s.gath}마리가 모였어요 · 소금쟁이 ${kinds}/${WSK1142.length}`:`💧 ${K.nm} 관찰 · 오늘 ${Math.min(o.n,WS_GOAL1142)}/${WS_GOAL1142}`;
  if(o.n>=WS_GOAL1142&&o.b!==td){o.b=td;WS1142.n.bonus++;c+=WS_RW1142;sd=1;msg=`💧 오늘 소금쟁이 웅덩이 ${WS_GOAL1142}곳 관찰 완료! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  try{cBurst('spark',{x:s.P.x,y:s.P.y+0.3,z:s.P.z},10,0.7);}catch(e){}try{sfx(isNew||sd?'rare':'hop');}catch(e){}
  toast(msg,isNew||sd?3:2);WS1142.last=msg;WS1142.next=Math.max(WS1142.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('ws1142','💧 소금쟁이는 다리로 물결을 느껴요. 물에 빠진 벌레가 버둥거리는 물결인 줄 알고 몰려와 먹이를 잡아요!');}catch(e){}},2600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function wsFrame1142(dt){try{WS1142.fr=(WS1142.fr||0)+1;if(!started)return;const ok=wsPlaceOk1142();
  if(WS1142.reg!==(REG&&REG.id)){WS1142.reg=REG&&REG.id;WS1142.next=now+R(35,60);}
  if(ok&&!isNight&&!WS1142.noAuto&&now>WS1142.next&&!WS1142.list.length){const s=wsSpawn1142();WS1142.next=now+(s?R(80,140):10);}
  const P0=paused();
  for(const s of WS1142.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){wsDrop1142(s);continue;}
    s.grp.visible=ok&&!isNight;if(!s.grp.visible)continue;
    if(d<50)wsAnim1142(s,dt);
    if(P0||s.done)continue;
    if(s.rip&&s.gath>=s.need&&now-s.lastRip>0.6)wsDone1142(s);}}catch(e){wsErr1142(e);}}
{const _uf1142=updFx;updFx=function(dt,t){const o=_uf1142.apply(this,arguments);wsFrame1142(dt);return o;};}
{const _br1142=buildRegion;buildRegion=function(){wsClear1142();WS1142.reg=null;return _br1142.apply(this,arguments);};}
/* 이름표(가까우면 누르는 버튼) */
document.body.insertAdjacentHTML('beforeend','<button id="ws1142" type="button" aria-label="소금쟁이 웅덩이"><b></b><small></small></button>');
const _wsV1142=new T.Vector3();
function wsNear1142(o){o=o||{};let b=null,bd=1e9;for(const s of WS1142.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function wsScr1142(s,h){_wsV1142.set(s.P.x,s.P.y+(h||0.5),s.P.z).project(camera);if(_wsV1142.z>1||_wsV1142.z<-1)return null;
  const x=(_wsV1142.x+1)/2*innerWidth,y=(1-_wsV1142.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function wsHide1142(el){el.classList.remove('on','tap');WS1142.lab=null;}
function wsLabel1142(){const el=$('#ws1142');if(!el)return;try{if(!started||paused()||!wsPlaceOk1142()||!WS1142.list.length||isNight)return wsHide1142(el);
  let best=null,bd=1e9;for(const s of WS1142.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?8:20))continue;const p=wsScr1142(s,d<3.5?0.42:0.6);if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return wsHide1142(el);const s=best.s,K=s.k,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent=`💧 ${K.nm} ✓`;Sm.textContent=K.fact;}
  else if(best.d<WS_NEAR1142){if(s.rip){st='wait';B.textContent=`💧 톡! 모여라… ${Math.min(s.gath,s.need)}/${s.need}`;Sm.textContent=s.gath?'물결을 더 보내 봐요':'물결을 느끼고 미끄러져 와요';}
    else{st='tap';B.textContent='💧 톡! 물결 보내기';Sm.textContent='물결을 느끼면 먹이인 줄 알고 모여요';}}
  else{st='far';B.textContent=`💧 ${s.k.rare?'커다란 ':''}소금쟁이가 물 위를 미끄러져요`;Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap'||st==='wait');el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5){el.style.left=Math.round(cx)+'px';WS1142.clampX++;}
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const vis=q=>{const e2=document.querySelector(q);if(!e2)return null;const cs=getComputedStyle(e2);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.05)return null;const r=e2.getBoundingClientRect();return r.width>1&&r.height>1?r:null;};
  const hit=(a,r)=>a.left<r.right&&r.left<a.right&&a.top<r.bottom&&r.top<a.bottom;
  /* 곤충 이름표(#tlabel)·나비 이름표와 겹치면 그 위로 */
  for(const q of ['#tlabel','#pd1138.on']){const tr=vis(q),lr0=el.getBoundingClientRect();if(tr&&hit(lr0,tr)){el.style.top=Math.round(tr.top-2)+'px';WS1142.up=(WS1142.up||0)+1;if(el.getBoundingClientRect().top<4){WS1142.hudHide++;WS1142.hidWhy='h1';return wsHide1142(el);}}}
  {let lr0=el.getBoundingClientRect(),low=0;for(const q of ['#tl','#toast']){const r=vis(q);if(r&&hit(lr0,r))low=Math.max(low,r.bottom);}
    if(low){const top=Math.round(low+lr0.height+14);if(top>innerHeight*0.82){WS1142.hudHide++;WS1142.hidWhy='h2';return wsHide1142(el);}el.style.top=top+'px';WS1142.moved++;lr0=el.getBoundingClientRect();
      for(const q of ['#tl','#toast']){const r=vis(q);if(r&&hit(lr0,r)){WS1142.hudHide++;WS1142.hidWhy='h3';return wsHide1142(el);}}}}
  let lr=el.getBoundingClientRect();if(lr.bottom>innerHeight-2){WS1142.hudHide++;WS1142.hidWhy='h4';return wsHide1142(el);}
  /* 위·아래로 밀리다 곤충 이름표와 또 겹치면 곤충 이름표 바로 아래로 한 번 더 옮겨 봐요(세로 폰) */
  {const tr=vis('#tlabel');if(tr&&hit(lr,tr)){const top=Math.round(tr.bottom+lr.height+12);let ok=top<=innerHeight-2;
    if(ok){el.style.top=top+'px';lr=el.getBoundingClientRect();for(const q of ['#tl','#toast','#tlabel']){const r=vis(q);if(r&&hit(lr,r))ok=false;}}
    if(!ok){WS1142.hudHide++;WS1142.hidWhy='h5';return wsHide1142(el);}WS1142.below=(WS1142.below||0)+1;}}
  /* 버튼과 겹치면 버튼 위·옆·아래로 옮겨 봐요(v1.143.2: 세로 폰에서 성공 이름표가 도구 버튼에 가려 숨던 것). 다 막히면 숨겨요 */
  {const btns=[];for(const b of document.querySelectorAll('button,[role=button]')){if(b===el||b.closest('.ov'))continue;const br=b.getBoundingClientRect();if(br.width<2||br.height<2)continue;const cs=getComputedStyle(b);if(cs.visibility==='hidden'||+cs.opacity===0||cs.display==='none'||cs.pointerEvents==='none')continue;btns.push({b,r:br});}
    const obs=btns.map(o=>({r:o.r,n:o.b.id||o.b.className}));for(const q of ['#tl','#toast','#tlabel']){const x=vis(q);if(x)obs.push({r:x,n:q});}
    const w=btns.find(o=>hit(lr,o.r));
    if(w){/* 겹치는 것들의 위·아래·왼쪽·오른쪽 끝에 붙인 자리들 중 아무것도 안 가리는 가장 가까운 자리로 옮겨요(계산만 하고 한 번 옮김) */
      const r0=lr,W=r0.width,H=r0.height,t0=parseFloat(el.style.top)||0,l0=parseFloat(el.style.left)||0;let best=null;
      /* 1차: 아무것도 안 가리는 자리, 2차: 곤충 이름표(#tlabel)만 살짝 가리는 자리(성공 이름표가 통째로 숨는 것보다 나아요) */
      for(const ob of [obs,obs.filter(o=>o.n!=='#tlabel')]){if(best)break;const Ys=[r0.top],Xs=[r0.left,4,innerWidth-4-W,(innerWidth-W)/2];
        for(const o of ob){Ys.push(o.r.top-6-H,o.r.bottom+6);Xs.push(o.r.left-6-W,o.r.right+6);}
        const C=[];
        for(const Y of Ys){if(Y<4||Y+H>innerHeight-2)continue;for(const X of Xs){if(X<2||X+W>innerWidth-2)continue;const c={left:X,top:Y,right:X+W,bottom:Y+H};
          if(ob.some(o=>hit(c,o.r)))continue;c.d=Math.hypot(X-r0.left,(Y-r0.top)*1.2);C.push(c);}}
        C.sort((p,q)=>p.d-q.d);
        /* 옮긴 뒤 글이 좁아져 모양이 바뀌거나(화면 끝) 다시 겹치면 다음 자리 */
        for(const c of C.slice(0,10)){el.style.left=Math.round(l0+c.left-r0.left)+'px';el.style.top=Math.round(t0+c.top-r0.top)+'px';const r2=el.getBoundingClientRect();
          if(r2.width<W-2||r2.height>H+2||ob.some(o=>hit(r2,o.r))||r2.top<2||r2.bottom>innerHeight-1||r2.left<1||r2.right>innerWidth-1)continue;best=c;lr=r2;WS1142.btnMove=(WS1142.btnMove||0)+1;WS1142.btnD=Math.round(c.d);WS1142.btnPass=ob===obs?1:2;break;}}
      if(!best){el.style.left=Math.round(l0)+'px';el.style.top=Math.round(t0)+'px';}
      if(!best){WS1142.hudHide++;WS1142.hidWhy='btn:'+(w.b.id||w.b.className);return wsHide1142(el);}}}
  WS1142.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');wsErr1142(e);}}
setInterval(wsLabel1142,200);
{const el=$('#ws1142');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();WS1142.n.tap++;const nr=wsNear1142({undone:true});if(nr&&nr.d<WS_NEAR1142+0.5){wsRipple1142(nr.s);wsLabel1142();}}catch(x){wsErr1142(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="ws1142s">
#ws1142{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(246,251,255,.95);color:#21405a;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.18);max-width:230px;border:2px solid #8cc4e6;margin:0;font:inherit;-webkit-tap-highlight-color:transparent;touch-action:none}
#ws1142.on{display:block}#ws1142 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#ws1142 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#ws1142.tap{pointer-events:auto;cursor:pointer;border-color:#3d9be0;background:rgba(232,246,255,.97);padding:7px 14px 8px;animation:ws1142p 1.4s ease-in-out infinite}
#ws1142.tap b{font-size:17px}
#ws1142[data-st=wait]{border-color:#5fb0e8}
#ws1142.ob{border-color:#7cc46a}
@keyframes ws1142p{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.18),0 0 0 0 rgba(61,155,224,.45)}50%{box-shadow:0 2px 6px rgba(0,0,0,.18),0 0 0 7px rgba(61,155,224,0)}}
@media (max-width:520px){#ws1142{max-width:184px}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function wsFriendTick1142(){try{if(typeof cmpPet198!=='function'||WS1142.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!wsPlaceOk1142()||isNight)return;const nr=wsNear1142({undone:true});if(!nr||nr.d>20)return;
  const t=nr.s.k.rare?`${p.nm}: 저 웅덩이에 엄청 큰 소금쟁이가 있어! 톡톡 물결을 보내 불러 보자 💧`:`${p.nm}: 저 웅덩이 봐! 소금쟁이가 물 위를 걸어 다녀. 톡톡 물결을 보내 보자 💧`;
  if(cmpSay198(t,5)){WS1142.saidD=dstr();WS1142.n.say++;WS1142.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){wsErr1142(e);}}
setInterval(wsFriendTick1142,900);
A13('ws4',3,'소금쟁이 박사','웅덩이에 물결을 보내 소금쟁이 4가지(소금쟁이·애소금쟁이·등빨간소금쟁이·왕소금쟁이)를 모아 관찰하기',()=>wsKinds1142(),WSK1142.length,{c:120,s:3},'소금쟁이 박사');
/* 길잡이 */
function wsAim1142(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:wsNear1142({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.75,Math.min(0.2,Math.atan2(P.y-camera.position.y,Math.max(0.5,nr.d))+0.1));return nr;}
{const _go1142=goGo1300;goGo1300=function(go){if(go==='ws1142'){$('#quest').classList.remove('on');G1300.go++;WS1142.n.go++;
  try{const nr=wsAim1142();toast(nr?`💧 저 앞 작은 웅덩이를 봐요! 약 ${Math.max(1,Math.round(nr.d))}m 앞에 소금쟁이가 있어요. 가까이 가서 톡! 물결을 보내요`:'💧 낮에 숲 속 작은 웅덩이를 찾아봐요. 소금쟁이가 물 위를 미끄러져요',2.8);}catch(e){wsErr1142(e);}return;}
  return _go1142.apply(this,arguments);};}
{const _g1142=goals1300;goals1300=function(){const G=_g1142.apply(this,arguments);try{
  if(wsPlaceOk1142()&&!isNight&&!wsBonusToday1142()&&!G.some(g=>g.k==='ws1142')){const nr=wsNear1142({undone:true});if(nr&&nr.d<45){const n=wsToday1142();
    const it={k:'ws1142',t:`💧 소금쟁이 물결 ${n}/${WS_GOAL1142}`,sub:`톡톡 물결을 보내 모아요 · 소금쟁이 ${wsKinds1142()}/${WSK1142.length}`,r:Math.min(0.99,n/WS_GOAL1142),rw:`🪙${WS_RW1142} ✨1`,btn:'소금쟁이 웅덩이 찾기',go:'ws1142'};
    let i=-1;for(const k of ['pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){wsErr1142(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{WS1142:{get:()=>WS1142,configurable:true},wsSpawn1142:{value:wsSpawn1142,configurable:true},wsClear1142:{value:wsClear1142,configurable:true},
  wsFrame1142:{value:wsFrame1142,configurable:true},wsN1142:{value:wsN1142,configurable:true},wsKinds1142:{value:wsKinds1142,configurable:true},wsToday1142:{value:wsToday1142,configurable:true},
  wsNear1142:{value:wsNear1142,configurable:true},wsAim1142:{value:wsAim1142,configurable:true},wsLabel1142:{value:wsLabel1142,configurable:true},wsRipple1142:{value:wsRipple1142,configurable:true},
  wsDone1142:{value:wsDone1142,configurable:true},wsPlaceOk1142:{value:wsPlaceOk1142,configurable:true},wsFriend1142:{value:wsFriendTick1142,configurable:true},WSK1142:{value:WSK1142,configurable:true},wsNow1142:{get:()=>now,configurable:true}});}catch(e){}}
