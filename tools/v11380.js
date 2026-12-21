/* ================= v1.138 물웅덩이 나비 (살금살금 다가가 물 마시는 나비 보기, C4) =================
   - 매미 허물·거미줄·개미 행렬이 나오는 숲 지역(v1.126과 같은 17곳)의 낮에, 내 앞 땅에 젖은 흙 웅덩이가 생기고
     나비 여러 마리가 앉아 물을 마셔요(한 번에 하나). 나비들은 날개를 접었다 천천히 펴고, 가끔 살짝 날아올랐다 다시 앉아요.
   - 나비 무리 3가지: 호랑나비, 남방노랑나비, 부전나비. 아주 가끔(약 10%) 보랏빛 번개오색나비.
   - 7m 안에서 뛰면(살금살금보다 빠르면) 나비들이 놀라 날아가요. 25~40초 뒤 다시 와요.
     조이스틱을 살짝 밀어(키보드는 Shift) 살금살금 다가가 웅덩이 2.6m 안에서 잠깐 멈춰 지켜보면 관찰 성공이에요.
   - 이름표('나비들이 물을 마셔요' → 가까이 '🤫 살금살금…' → '가만히 지켜봐요' → 이름과 이야기).
     처음 보는 나비는 🪙15, 오늘 웅덩이 2곳 관찰하면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🦋 물웅덩이 나비 n/2'·'나비 웅덩이 찾기',
     업적 '물웅덩이 나비 박사'(4가지, 🪙120 ✨3, 칭호).
   - 저장: 형식 v13 그대로. save.trk.pd1138 {k:{종류:처음 본 날},c:{종류:본 수},N,d,n,b,f(놀라 날아간 수)}는 관찰 성공·놀랐을 때만 써요.
*/
const PD1138={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,hudHide:0,clampX:0,moved:0,
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,scare:0,back:0,hop:0,hold:0}};
const PD_GOAL1138=2,PD_RW1138=30,PD_NEW1138=15,PD_WARY1138=7,PD_RUN1138=2.2,PD_NEAR1138=2.6,PD_STILL1138=0.5,PD_HOLD1138=1.2,PD_SC1138=2.6;
const PDK1138=[
  {id:'swallow',nm:'호랑나비 물 마시기',bf:'호랑나비',w:3,n:[4,6],sz:1.15,col:0xf2d65a,edge:0x1e1a14,spot:0x3a6ad8,
    fact:'호랑나비 수컷들이 젖은 흙에 모여 물을 마셔요. 물과 함께 흙 속 소금(무기질)을 빨아 먹고 힘을 내요.'},
  {id:'sulphur',nm:'남방노랑나비 물 마시기',bf:'남방노랑나비',w:4,n:[6,8],sz:0.8,col:0xf7e04a,edge:0xd9b42a,
    fact:'남방노랑나비는 여러 마리가 한 자리에 모여 앉아요. 젖은 흙 위에 노란 꽃밭이 핀 것처럼 보여요.'},
  {id:'blue',nm:'부전나비 물 마시기',bf:'부전나비',w:3,n:[5,7],sz:0.6,col:0x86aef2,edge:0x46587a,
    fact:'작은 부전나비는 날개를 접으면 회색빛, 펴면 파랗게 빛나요. 빨대 같은 입을 쭉 펴서 젖은 흙의 물을 빨아요.'},
  {id:'emperor',nm:'번개오색나비 물 마시기',bf:'번개오색나비',w:0,rare:1,n:[2,3],sz:1.25,col:0x7a46c8,edge:0x221830,spot:0xf4f0ff,
    fact:'번개오색나비 수컷은 보는 방향에 따라 날개가 보랏빛으로 번쩍여요. 꽃보다 젖은 흙이나 나무진을 더 좋아해요.'}];
const PDI1138={};for(const k of PDK1138)PDI1138[k.id]=k;
function pdErr1138(e){if(!PD1138.err){PD1138.err=String(e&&e.stack||e);console.warn('pd1138',e);}}
function pdRec1138(){try{const s=save.trk&&save.trk.pd1138;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function pdKinds1138(){const r=pdRec1138();if(!r||!r.k||typeof r.k!=='object')return 0;return PDK1138.filter(k=>r.k[k.id]).length;}
function pdN1138(){const r=pdRec1138();return (r&&+r.N)||0;}
function pdToday1138(){const r=pdRec1138();return r&&r.d===dstr()?(+r.n||0):0;}
function pdBonusToday1138(){const r=pdRec1138();return !!(r&&r.b===dstr());}
function pdKnown1138(id){const r=pdRec1138();return !!(r&&r.k&&r.k[id]);}
function pdPlaceOk1138(){try{return csPlaceOk1126();}catch(e){return false;}}
const PDM1138={};
function pdMat1138(k,f){if(!PDM1138[k])PDM1138[k]=f();return PDM1138[k];}
function pdWingMat1138(c){return pdMat1138('w'+c,()=>{const m=new T.MeshLambertMaterial({color:c,side:T.DoubleSide});m.emissive=new T.Color(c).multiplyScalar(0.22);return m;});}
/* 날개 모양(오른쪽 날개, 몸 축 = x 0, 앞 = -z). sh: 앞날개·뒷날개 */
function pdWingGeo1138(hind,grow){return pdMat1138('wg'+(hind?1:0)+'_'+grow,()=>{const s=new T.Shape(),g=1+grow;
  const P=hind?[[0,-0.004],[0.026,0.0],[0.04,-0.014],[0.038,-0.032],[0.022,-0.044],[0.006,-0.03],[0,-0.016]]:[[0,0.002],[0.018,0.03],[0.052,0.044],[0.058,0.032],[0.044,0.006],[0.02,-0.006],[0,-0.004]];
  P.forEach(([x,y],i)=>{const X=x*g*PD_SC1138,Y=(y*g+(hind?0:0))*PD_SC1138;i?s.lineTo(X,Y):s.moveTo(X,Y);});
  const geo=new T.ShapeGeometry(s);geo.rotateX(-Math.PI/2);return geo;});}
function pdPickK1138(o){if(o&&o.kind&&PDI1138[o.kind])return PDI1138[o.kind];
  const rareP=pdKnown1138('emperor')?0.07:pdN1138()>=6?0.2:0.1;if(Math.random()<rareP)return PDI1138.emperor;
  let tot=0;for(const k of PDK1138)tot+=k.w;let r=Math.random()*tot;for(const k of PDK1138){if(!k.w)continue;r-=k.w;if(r<=0)return k;}return PDK1138[0];}
function pdGroundOk1138(x,z){try{if(isWater(x,z))return false;
  for(const t of (W.trees||[]))if(Math.abs(t.x-x)<4&&Math.hypot(t.x-x,t.z-z)<(t.rb||0.4)+1.4)return false;
  for(const b of (W.boulders||[]))if(Math.abs(b.x-x)<5&&Math.hypot(b.x-x,b.z-z)<(b.r||0.6)+1.0)return false;
  for(const s of (W.solids||[]))if(Math.abs(s.x-x)<(s.hx||1)+1.2&&Math.abs(s.z-z)<(s.hz||1)+1.2)return false;
  const y0=heightAt(x,z);for(const [dx,dz] of [[0.9,0],[-0.9,0],[0,0.9],[0,-0.9]])if(Math.abs(heightAt(x+dx,z+dz)-y0)>0.35)return false;return true;}catch(e){return true;}}
/* 나비 한 마리 */
function pdButterfly1138(K){const g=new T.Group(),sc=K.sz,body=new T.Mesh(pdMat1138('ball',()=>new T.SphereGeometry(1,8,6)),pdWingMat1138(0x2a2018));
  body.scale.set(0.006*PD_SC1138*sc,0.006*PD_SC1138*sc,0.026*PD_SC1138*sc);g.add(body);
  const wings=[];for(const side of [1,-1]){const pv=new T.Group();pv.scale.set(side*sc,sc,sc);
    for(const hind of [0,1]){const e=new T.Mesh(pdWingGeo1138(hind,0.14),pdWingMat1138(K.edge));e.position.y=-0.0015;pv.add(e);
      const m=new T.Mesh(pdWingGeo1138(hind,0),pdWingMat1138(K.col));pv.add(m);
      if(K.spot&&hind){const sp=new T.Mesh(pdMat1138('ball',()=>new T.SphereGeometry(1,8,6)),pdWingMat1138(K.spot));sp.scale.set(0.006*PD_SC1138,0.001,0.006*PD_SC1138);sp.position.set(0.028*PD_SC1138,0.001,-0.03*PD_SC1138);pv.add(sp);}}
    g.add(pv);wings.push(pv);}
  /* 더듬이 */
  for(const side of [1,-1]){const a=new T.Mesh(pdMat1138('box',()=>new T.BoxGeometry(1,1,1)),pdWingMat1138(0x2a2018));a.scale.set(0.0015*PD_SC1138*sc,0.0015*PD_SC1138*sc,0.03*PD_SC1138*sc);
    a.position.set(side*0.006*PD_SC1138*sc,0.008*PD_SC1138*sc,-0.036*PD_SC1138*sc);a.rotation.y=side*0.35;a.rotation.x=0.5;g.add(a);}
  return {g,wings};}
function pdSetWing1138(b,a){b.wings[0].rotation.z=a;b.wings[1].rotation.z=-a;}
function pdSpawn1138(o){o=o||{};try{if(!pdPlaceOk1138()&&!o.force)return null;if(PD1138.list.length>=(o.cap||1)&&!o.force)return null;
  const K=pdPickK1138(o);let P=null;
  for(let tr=0;tr<50&&!P;tr++){const d=o.dist!=null?o.dist:R(9,18),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(pdGroundOk1138(x,z)||(o.force&&tr>30&&!isWater(x,z)))P={x,z,y:heightAt(x,z)};}
  if(!P){PD1138.n.fail++;return null;}
  const grp=new T.Group(),rx=R(0.75,0.95),rz=R(0.5,0.7),rot=R(0,Math.PI);
  /* 젖은 흙 + 물기 */
  const mud=new T.Mesh(pdMat1138('disc',()=>new T.CircleGeometry(1,24)),pdMat1138('mud',()=>new T.MeshLambertMaterial({color:0x3e2a18,transparent:true,opacity:0.88,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})));
  mud.rotation.x=-Math.PI/2;mud.rotation.z=rot;mud.scale.set(rx,rz,1);mud.position.set(P.x,P.y+0.03,P.z);grp.add(mud);
  const wet=new T.Mesh(pdMat1138('disc',()=>new T.CircleGeometry(1,24)),pdMat1138('wet',()=>new T.MeshBasicMaterial({color:0x9ec2d6,transparent:true,opacity:0.45,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})));
  wet.rotation.x=-Math.PI/2;wet.rotation.z=rot+0.6;wet.scale.set(rx*0.45,rz*0.38,1);wet.position.set(P.x+R(-0.12,0.12),P.y+0.035,P.z+R(-0.1,0.1));grp.add(wet);
  for(let i=0;i<7;i++){const a=i*0.9+R(0,0.4),r=R(0.85,1.05);const st=new T.Mesh(pdMat1138('ball',()=>new T.SphereGeometry(1,8,6)),pdWingMat1138(0x8a7a66));st.scale.set(0.04,0.025,0.035);
    const x=P.x+Math.cos(a)*rx*r,z=P.z+Math.sin(a)*rz*r;st.position.set(x,heightAt(x,z)+0.01,z);grp.add(st);}
  const cnt=o.n||Math.round(R(K.n[0],K.n[1])),bs=[];
  for(let i=0;i<cnt;i++){const b=pdButterfly1138(K),a=R(0,Math.PI*2),r=Math.sqrt(Math.random())*0.7;
    b.hx=P.x+Math.cos(a)*rx*r;b.hz=P.z+Math.sin(a)*rz*r;b.hy=heightAt(b.hx,b.hz)+0.035;b.h=R(0,Math.PI*2);b.ph=R(0,6.28);b.hop=null;b.nextHop=now+R(4,14);b.v=null;
    b.g.position.set(b.hx,b.hy,b.hz);b.g.rotation.y=b.h;pdSetWing1138(b,1.3);grp.add(b.g);bs.push(b);}
  const s={id:++PD1138.id,k:K,P,grp,bs,rx,rz,done:false,scared:0,fly:0,back:0,hold:0,born:now,warned:false,dmin:1e9,moved:0};
  scene.add(grp);PD1138.list.push(s);PD1138.n.spawn++;pdAnim1138(s,0);return s;}catch(e){pdErr1138(e);return null;}}
function pdAnim1138(s,dt){for(const b of s.bs){const g=b.g;
    if(s.fly){const t=now-s.fly;if(!b.v){b.v={x:R(-1.6,1.6),y:R(1.4,2.4),z:R(-1.6,1.6)};}
      g.position.x+=b.v.x*dt;g.position.z+=b.v.z*dt;g.position.y+=b.v.y*dt+Math.sin(now*9+b.ph)*0.01;b.v.x+=Math.sin(now*2+b.ph)*dt*2;b.v.z+=Math.cos(now*2.3+b.ph)*dt*2;
      g.rotation.y=Math.atan2(-b.v.x,-b.v.z);pdSetWing1138(b,0.15+1.25*Math.abs(Math.sin(now*22+b.ph)));g.visible=t<4;continue;}
    if(s.landT!=null){const k=Math.min(1,(now-s.landT)/2.2),e=1-(1-k)*(1-k);g.visible=true;
      g.position.set(b.hx+b.lx*(1-e),b.hy+(1-e)*2.2,b.hz+b.lz*(1-e));pdSetWing1138(b,k<1?0.15+1.25*Math.abs(Math.sin(now*20+b.ph)):1.3);g.rotation.y=b.h;continue;}
    if(!b.hop&&now>b.nextHop){b.hop={t0:now,dx:R(-0.25,0.25),dz:R(-0.2,0.2),x0:b.hx,z0:b.hz};PD1138.n.hop++;}
    if(b.hop){const t=(now-b.hop.t0)/1.3;if(t>=1){const nx=b.hop.x0+b.hop.dx,nz=b.hop.z0+b.hop.dz,dx=(nx-s.P.x)/s.rx,dz=(nz-s.P.z)/s.rz;
        if(dx*dx+dz*dz<0.6){b.hx=nx;b.hz=nz;b.hy=heightAt(nx,nz)+0.035;}b.h+=R(-0.8,0.8);b.hop=null;b.nextHop=now+R(6,16);g.position.set(b.hx,b.hy,b.hz);g.rotation.y=b.h;}
      else{g.position.set(b.hop.x0+b.hop.dx*t,b.hy+Math.sin(Math.PI*t)*0.32,b.hop.z0+b.hop.dz*t);pdSetWing1138(b,0.15+1.25*Math.abs(Math.sin(now*20+b.ph)));s.moved+=dt;}
      continue;}
    const op=Math.pow(Math.max(0,Math.sin(now*0.4+b.ph)),4);pdSetWing1138(b,1.35-1.05*op+Math.sin(now*7+b.ph)*0.03);g.position.set(b.hx,b.hy,b.hz);}
  if(s.landT!=null&&now-s.landT>2.2)s.landT=null;}
function pdDrop1138(s){try{scene.remove(s.grp);}catch(e){}const i=PD1138.list.indexOf(s);if(i>=0)PD1138.list.splice(i,1);}
function pdClear1138(){for(const s of PD1138.list.slice())pdDrop1138(s);PD1138.next=0;}
function pdRecFix1138(){const td=dstr(),o=pdRec1138()||{k:{},c:{},N:0,n:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.pd1138=o;return o;}
/* 놀라 날아가기 */
function pdScare1138(s){if(s.fly||s.done)return false;s.fly=now;s.scared++;s.hold=0;s.landT=null;for(const b of s.bs){b.v=null;b.hop=null;}
  PD1138.n.scare++;s.back=now+R(25,40);try{const o=pdRecFix1138();o.f=(+o.f||0)+1;persist();}catch(e){}
  try{sfx('hop');}catch(e){}toast('🦋 나비들이 발소리에 놀라 날아갔어요! 조금 있으면 다시 와요. 이번엔 살금살금 다가가 봐요',2.4);PD1138.last='scare';
  setTimeout(()=>{try{tip('pd1138q','🤫 나비는 발소리와 움직임에 쉽게 놀라요. 조이스틱을 살짝만 밀어(키보드는 Shift) 살금살금 다가가 봐요!');}catch(e){}},2600);return true;}
function pdReturn1138(s){s.fly=0;s.back=0;s.landT=now;PD1138.n.back++;for(const b of s.bs){b.v=null;const a=R(0,6.28);b.lx=Math.cos(a)*R(1.5,3);b.lz=Math.sin(a)*R(1.5,3);b.nextHop=now+R(6,14);}}
function pdDone1138(s){if(s.done)return;s.done=true;PD1138.n.done++;const K=s.k,o=pdRecFix1138(),td=dstr(),isNew=!o.k[K.id];
  if(isNew){o.k[K.id]=td;PD1138.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;const kinds=pdKinds1138();let c=isNew?PD_NEW1138:0,sd=0;
  let msg=isNew?`🦋 살금살금 관찰 성공! ${K.nm} 🪙${PD_NEW1138} · ${K.bf} ${s.bs.length}마리가 물을 마셔요 · 물웅덩이 나비 ${kinds}/${PDK1138.length}`:`🦋 ${K.nm} 관찰 · 오늘 ${Math.min(o.n,PD_GOAL1138)}/${PD_GOAL1138}`;
  if(o.n>=PD_GOAL1138&&o.b!==td){o.b=td;PD1138.n.bonus++;c+=PD_RW1138;sd=1;msg=`🦋 오늘 물웅덩이 나비 ${PD_GOAL1138}곳 관찰 완료! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  try{cBurst('spark',{x:s.P.x,y:s.P.y+0.4,z:s.P.z},10,0.7);}catch(e){}try{sfx(isNew||sd?'rare':'hop');}catch(e){}
  toast(msg,isNew||sd?3:2);PD1138.last=msg;PD1138.next=Math.max(PD1138.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('pd1138','🦋 나비 수컷들은 젖은 흙에 모여 물과 함께 소금(무기질)을 빨아 먹어요. 놀라지 않게 살금살금 다가가야 오래 볼 수 있어요!');}catch(e){}},2600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function pdFrame1138(dt){try{if(!started)return;const ok=pdPlaceOk1138();
  if(PD1138.reg!==(REG&&REG.id)){PD1138.reg=REG&&REG.id;PD1138.next=now+R(25,45);}
  if(ok&&!isNight&&!PD1138.noAuto&&now>PD1138.next&&!PD1138.list.length){const s=pdSpawn1138();PD1138.next=now+(s?R(70,130):10);}
  const onG=Math.abs(camera.position.y-EYE-heightAt(player.x,player.z))<0.6,P0=paused();
  for(const s of PD1138.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){pdDrop1138(s);continue;}
    s.grp.visible=ok&&!isNight;if(!s.grp.visible)continue;
    if(d<50)pdAnim1138(s,dt);
    if(s.fly&&now>s.back)pdReturn1138(s);
    if(P0||s.done||s.fly||s.landT!=null)continue;
    if(d<PD_WARY1138&&(player.speed>PD_RUN1138||(RIDE&&RIDE.on&&d<4))){pdScare1138(s);continue;}
    /* 멈춰 지켜보기는 실제 시간으로 재요(느린 화면에서도 1.2초) */
    const rt=performance.now(),rd=s.rt?Math.min(0.25,(rt-s.rt)/1000):0;s.rt=rt;
    if(onG&&d<PD_NEAR1138&&player.speed<PD_STILL1138){s.hold+=rd;if(s.hold>=PD_HOLD1138){PD1138.n.hold++;pdDone1138(s);}}else s.hold=Math.max(0,s.hold-rd*0.5);}}catch(e){pdErr1138(e);}}
{const _uf1138=updFx;updFx=function(dt,t){const o=_uf1138.apply(this,arguments);pdFrame1138(dt);return o;};}
{const _br1138=buildRegion;buildRegion=function(){pdClear1138();PD1138.reg=null;return _br1138.apply(this,arguments);};}
/* 이름표 */
document.body.insertAdjacentHTML('beforeend','<div id="pd1138"><b></b><small></small></div>');
const _pdV1138=new T.Vector3();
function pdNear1138(o){o=o||{};let b=null,bd=1e9;for(const s of PD1138.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function pdScr1138(s,h){_pdV1138.set(s.P.x,s.P.y+(h||0.5),s.P.z).project(camera);if(_pdV1138.z>1||_pdV1138.z<-1)return null;
  const x=(_pdV1138.x+1)/2*innerWidth,y=(1-_pdV1138.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function pdHide1138(el){el.classList.remove('on');PD1138.lab=null;}
function pdLabel1138(){const el=$('#pd1138');if(!el)return;try{if(!started||paused()||!pdPlaceOk1138()||!PD1138.list.length||isNight)return pdHide1138(el);
  let best=null,bd=1e9;for(const s of PD1138.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?8:20))continue;const p=pdScr1138(s,d<3?0.35:0.55);if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return pdHide1138(el);const s=best.s,K=s.k,dm=Math.max(1,Math.round(best.d));let st;
  if(s.done){st='done';el.querySelector('b').textContent=`🦋 ${K.nm} ✓`;el.querySelector('small').textContent=K.fact;}
  else if(s.fly||s.landT!=null){st=s.fly?'fly':'land';el.querySelector('b').textContent=s.fly?'🦋 나비들이 날아갔어요':'🦋 나비들이 돌아와요';el.querySelector('small').textContent=s.fly?'조금 있으면 다시 와요 · 이번엔 살금살금':'살금살금 기다려요';}
  else if(best.d<PD_NEAR1138){st='hold';el.querySelector('b').textContent='🦋 가만히 지켜봐요…';el.querySelector('small').textContent=`${K.bf} ${s.bs.length}마리가 물을 마셔요`;}
  else if(best.d<PD_WARY1138){st='wary';el.querySelector('b').textContent='🤫 살금살금…';el.querySelector('small').textContent=`뛰면 나비가 놀라요 · ${dm}m`;}
  else{st='far';el.querySelector('b').textContent='🦋 나비들이 물을 마셔요';el.querySelector('small').textContent=`살금살금 다가가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5){el.style.left=Math.round(cx)+'px';PD1138.clampX++;}
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const vis=q=>{const e2=document.querySelector(q);if(!e2)return null;const cs=getComputedStyle(e2);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.05)return null;const r=e2.getBoundingClientRect();return r.width>1&&r.height>1?r:null;};
  const hit=(a,r)=>a.left<r.right&&r.left<a.right&&a.top<r.bottom&&r.top<a.bottom;
  /* 곤충 이름표(#tlabel, '살금살금 더 가까이')와 겹치면 그 위로 올려요 */
  /* v1.144.1: 겹치면 화면의 빈자리로 옮겨요(lbPlace1144, 세로 폰 '성공 이름표가 곤충 이름표에 가려 숨김 h5' 고침). 없으면 예전 방식 */
  if(typeof lbPlace1144==='function'){const pr=lbPlace1144(el);if(!pr.ok){PD1138.hudHide++;PD1138.hidWhy='p:'+pr.why;return pdHide1138(el);}if(pr.moved)PD1138.moved++;
    PD1138.lab={id:s.id,st,done:s.done,t:el.querySelector('b').textContent,s:el.querySelector('small').textContent};return;}
  {const tr=vis('#tlabel'),lr0=el.getBoundingClientRect();if(tr&&hit(lr0,tr)){el.style.top=Math.round(tr.top-2)+'px';PD1138.up=(PD1138.up||0)+1;if(el.getBoundingClientRect().top<4){PD1138.hudHide++;PD1138.hidWhy='h1';return pdHide1138(el);}}}
  {let lr0=el.getBoundingClientRect(),low=0;for(const q of ['#tl','#toast']){const r=vis(q);if(r&&hit(lr0,r))low=Math.max(low,r.bottom);}
    if(low){const top=Math.round(low+lr0.height+14);if(top>innerHeight*0.8){PD1138.hudHide++;PD1138.hidWhy='h2';return pdHide1138(el);}el.style.top=top+'px';PD1138.moved++;lr0=el.getBoundingClientRect();
      for(const q of ['#tl','#toast']){const r=vis(q);if(r&&hit(lr0,r)){PD1138.hudHide++;PD1138.hidWhy='h3';return pdHide1138(el);}}}}
  const lr=el.getBoundingClientRect();if(lr.bottom>innerHeight-2){PD1138.hudHide++;PD1138.hidWhy='h4';return pdHide1138(el);}
  {const tr=vis('#tlabel');if(tr&&hit(lr,tr)){PD1138.hudHide++;PD1138.hidWhy='h5';return pdHide1138(el);}}
  for(const b of document.querySelectorAll('button,[role=button]')){if(b.closest('.ov'))continue;const br=b.getBoundingClientRect();if(br.width<2||br.height<2)continue;const cs=getComputedStyle(b);if(cs.visibility==='hidden'||+cs.opacity===0||cs.display==='none'||cs.pointerEvents==='none')continue;
    if(hit(lr,br)){PD1138.hudHide++;PD1138.hidWhy='btn:'+(b.id||b.className);return pdHide1138(el);}}
  PD1138.lab={id:s.id,st,done:s.done,t:el.querySelector('b').textContent,s:el.querySelector('small').textContent};}catch(e){el.classList.remove('on');pdErr1138(e);}}
setInterval(pdLabel1138,200);
document.head.insertAdjacentHTML('beforeend',`<style id="pd1138s">
#pd1138{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(248,252,255,.94);color:#2c3a52;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.18);max-width:230px;border:2px solid #9cc2ec}
#pd1138.on{display:block}#pd1138 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#pd1138 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#pd1138[data-st=wary],#pd1138[data-st=hold]{border-color:#b9a0e6;background:rgba(246,242,255,.95)}
#pd1138[data-st=fly],#pd1138[data-st=land]{border-color:#c8c8d0;background:rgba(244,244,246,.94)}
#pd1138.ob{border-color:#7cc46a}
@media (max-width:520px){#pd1138{max-width:180px}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function pdFriendTick1138(){try{if(typeof cmpPet198!=='function'||PD1138.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!pdPlaceOk1138()||isNight)return;const nr=pdNear1138({undone:true});if(!nr||nr.d>20||nr.s.fly)return;
  const t=nr.s.k.rare?`${p.nm}: 저기 젖은 흙에 보랏빛 나비가 앉았어! 놀라지 않게 살금살금 가 보자 🦋`:`${p.nm}: 저기 젖은 흙에 나비들이 모여 물을 마셔! 살금살금 가 보자 🦋`;
  if(cmpSay198(t,5)){PD1138.saidD=dstr();PD1138.n.say++;PD1138.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){pdErr1138(e);}}
setInterval(pdFriendTick1138,900);
A13('pd4',3,'물웅덩이 나비 박사','물웅덩이에서 물 마시는 나비 4가지(호랑나비·남방노랑나비·부전나비·번개오색나비)를 살금살금 다가가 관찰하기',()=>pdKinds1138(),PDK1138.length,{c:120,s:3},'물웅덩이 나비 박사');
/* 길잡이 */
function pdAim1138(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:pdNear1138({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.7,Math.min(0.2,Math.atan2(P.y+0.1-camera.position.y,Math.max(0.5,nr.d))+0.08));return nr;}
{const _go1138=goGo1300;goGo1300=function(go){if(go==='pd1138'){$('#quest').classList.remove('on');G1300.go++;PD1138.n.go++;
  try{const nr=pdAim1138();toast(nr?`🦋 저 앞 젖은 흙을 봐요! 약 ${Math.max(1,Math.round(nr.d))}m 앞에 나비들이 모여 있어요. 살금살금 다가가요`:'🦋 낮에 숲 땅바닥의 젖은 흙을 찾아봐요. 나비들이 물을 마시러 모여요',2.8);}catch(e){pdErr1138(e);}return;}
  return _go1138.apply(this,arguments);};}
{const _g1138=goals1300;goals1300=function(){const G=_g1138.apply(this,arguments);try{
  if(pdPlaceOk1138()&&!isNight&&!pdBonusToday1138()&&!G.some(g=>g.k==='pd1138')){const nr=pdNear1138({undone:true});if(nr&&nr.d<45){const n=pdToday1138();
    const it={k:'pd1138',t:`🦋 물웅덩이 나비 ${n}/${PD_GOAL1138}`,sub:`살금살금 다가가 지켜봐요 · 나비 ${pdKinds1138()}/${PDK1138.length}`,r:Math.min(0.99,n/PD_GOAL1138),rw:`🪙${PD_RW1138} ✨1`,btn:'나비 웅덩이 찾기',go:'pd1138'};
    let i=-1;for(const k of ['atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){pdErr1138(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{PD1138:{get:()=>PD1138,configurable:true},pdSpawn1138:{value:pdSpawn1138,configurable:true},pdClear1138:{value:pdClear1138,configurable:true},
  pdFrame1138:{value:pdFrame1138,configurable:true},pdN1138:{value:pdN1138,configurable:true},pdKinds1138:{value:pdKinds1138,configurable:true},pdToday1138:{value:pdToday1138,configurable:true},
  pdNear1138:{value:pdNear1138,configurable:true},pdAim1138:{value:pdAim1138,configurable:true},pdLabel1138:{value:pdLabel1138,configurable:true},pdScare1138:{value:pdScare1138,configurable:true},
  pdReturn1138:{value:pdReturn1138,configurable:true},pdDone1138:{value:pdDone1138,configurable:true},pdPlaceOk1138:{value:pdPlaceOk1138,configurable:true},pdFriend1138:{value:pdFriendTick1138,configurable:true},PDK1138:{value:PDK1138,configurable:true}});}catch(e){}}
