/* ================= v1.126 나무 줄기 매미 허물 찾기 (여름 숲 관찰, C4) =================
   - 매미가 사는 숲 지역(한국·제주·갯벌·쓰촨·홋카이도·정글·보르네오·인도·콩고·코스타리카·마다가스카르·코모도·에버글레이즈·사바나·아웃백·뉴질랜드·로키)의
     낮에, 내 둘레 나무(6~35m) 줄기에 매미 허물이 하나둘 붙어 있어요(한 번에 최대 3개, 주우면 20~45초 뒤 다른 나무에 또).
     야자나무엔 안 붙고, 집·땅속·물속·바다에선 안 나와요(물웅덩이·버섯과 같은 자리 규칙).
   - 허물은 3가지: 참매미·말매미(가장 큼)·애매미(작고 날씬). 가까이(1.8m 안) 가면 살살 떼어 '허물 상자'에 모아요.
   - 아주 가끔(약 9%, 허물을 10개 넘게 모았는데 아직 못 봤으면 더 자주) '날개돋이 중인 매미'가 붙어 있어요.
     연한 초록 몸에 쭈글쭈글한 날개가 천천히 펴져요. 떼지 않고 보기만 하고(2.4m 안), 2분쯤 뒤 날아가요.
   - 줄기 위에 이름표('나무 줄기에 뭔가 붙어 있어요 · n m'), 처음 줍는 종류는 🪙10, 오늘 허물 5개 모으면 🪙30 ✨1(하루 한 번).
   - 같이 다니는 친구(v1.98)가 "나무에 매미 허물이 붙어 있어!"라고 알려 줘요(하루 한 번).
   - 길잡이 '🐛 매미 허물 n/5'·'허물 찾기'(가장 가까운 허물 쪽 보기). 업적 '매미 박사'(허물 3가지 + 날개돋이, 🪙120 ✨3, 칭호).
   - 저장: 형식 v13 그대로. save.trk.cs1126 {k:{종류:1},N,d,n,b}는 주울(볼) 때만 써요(허물 자리는 기억만).
*/
const CS1126={list:[],id:0,next:0,reg:null,saidD:'',force:null,noAuto:!!navigator.webdriver,err:null,last:null,lab:null,
  n:{spawn:0,get:0,newk:0,bonus:0,emerge:0,fly:0,say:0,go:0,fail:0}};
const CS_GOAL1126=5,CS_RW1126=30,CS_NEW1126=10,CS_MAX1126=3,CS_SC1126=2.2;
const CS_REG1126=new Set(['korea','jeju','mudflat','sichuan','hokkaido','jungle','borneo','india','congo','costarica','madagascar','komodo','glades','savanna','outback','newzealand','rockies']);
const CSK1126=[
  {id:'cham',nm:'참매미 허물',w:4,len:1,col:0xa8682a,fact:'“맴맴” 참매미 애벌레가 땅속에서 나와 나무를 타고 올라가, 등을 가르고 빠져나온 껍질이에요.'},
  {id:'mal',nm:'말매미 허물',w:3,len:1.28,col:0x8e5420,fact:'우리나라에서 가장 큰 매미의 허물이에요. 말매미는 “차르르르” 하고 크게 울어요.'},
  {id:'ae',nm:'애매미 허물',w:3,len:0.78,col:0xc08a40,fact:'작고 날씬한 허물이에요. 애매미는 “쓰름쓰름 츠크츠크” 여러 가지 소리로 울어요.'},
  {id:'emerge',nm:'날개돋이 중인 매미',w:0,len:1.05,col:0xbfe6b0,rare:1,fact:'방금 껍질에서 나온 매미예요! 처음엔 몸이 연한 초록색이고 날개가 쭈글쭈글해요. 몇 시간 지나면 단단한 어른 매미가 돼요. 떼지 말고 보기만 해요.'}];
const CSI1126={};for(const k of CSK1126)CSI1126[k.id]=k;
function csErr1126(e){if(!CS1126.err){CS1126.err=String(e&&e.stack||e);console.warn('cs1126',e);}}
function csRec1126(){try{const s=save.trk&&save.trk.cs1126;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function csKinds1126(){const r=csRec1126();if(!r||!r.k||typeof r.k!=='object')return 0;return CSK1126.filter(k=>r.k[k.id]).length;}
function csN1126(){const r=csRec1126();return (r&&+r.N)||0;}
function csToday1126(){const r=csRec1126();return r&&r.d===dstr()?(+r.n||0):0;}
function csBonusToday1126(){const r=csRec1126();return !!(r&&r.b===dstr());}
function csKnown1126(id){const r=csRec1126();return !!(r&&r.k&&r.k[id]);}
function csRegOk1126(){try{return !!(REG&&CS_REG1126.has(REG.id));}catch(e){return false;}}
function csPlaceOk1126(){try{return csRegOk1126()&&pdPlaceOk1110();}catch(e){return false;}}
/* 허물 모양(종류마다 재료만 같이 써요). 몸 앞(배)은 줄기 쪽(-z), 등은 바깥(+z), 머리는 위(+y) */
const CSG1126={};
function csGeo1126(k,f){if(!CSG1126[k])CSG1126[k]=f();return CSG1126[k];}
function csMat1126(c,op){const k='m'+c+'_'+(op||1);if(!CSG1126[k]){const m=new T.MeshLambertMaterial({color:c,transparent:!!op&&op<1,opacity:op||1});m.emissive=new T.Color(c).multiplyScalar(0.18);CSG1126[k]=m;}return CSG1126[k];}
function csModel1126(K){const g=new T.Group(),L=0.06*K.len,em=K.id==='emerge',body=csMat1126(K.col,em?1:0.93),dark=csMat1126(em?0x3a6a3a:0x4a2a10),ball=csGeo1126('ball',()=>new T.SphereGeometry(1,10,8));
  const add=(geo,mat,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);return m;};
  add(ball,body,0,0,0,L*0.48,L,L*0.42);
  add(ball,body,0,L*0.98,L*0.06,L*0.46,L*0.34,L*0.4);
  for(const sx of [-1,1])add(ball,dark,sx*L*0.36,L*1.02,L*0.22,L*0.12,L*0.12,L*0.12);
  for(let i=0;i<4;i++)add(csGeo1126('ring',()=>new T.TorusGeometry(1,0.08,4,12)),dark,0,-L*0.25-i*L*0.17,0,L*0.4*(1-i*0.12),L*0.4*(1-i*0.12),L*0.3).rotation.x=Math.PI/2;
  const leg=csGeo1126('leg',()=>new T.CylinderGeometry(0.5,0.4,1,5));
  for(const sx of [-1,1])for(let i=0;i<3;i++){const m=new T.Mesh(leg,em?body:csMat1126(K.col));m.scale.set(L*0.07,L*0.62,L*0.07);
    m.position.set(sx*L*0.5,L*(0.45-i*0.42),-L*0.12);m.rotation.z=sx*(0.9-i*0.55);m.rotation.x=-0.5;g.add(m);}
  if(!em)add(csGeo1126('slit',()=>new T.BoxGeometry(1,1,1)),dark,0,L*0.5,L*0.43,L*0.06,L*0.7,L*0.02);
  else{const wm=csGeo1126('wingM',()=>{const m=new T.MeshLambertMaterial({color:0xf4fff0,transparent:true,opacity:0.78,side:T.DoubleSide});m.emissive=new T.Color(0xcfe8c8).multiplyScalar(0.3);return m;});
    const wg=csGeo1126('wingG',()=>{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(0.55,-0.25,0.35,-1);s.quadraticCurveTo(0.1,-0.9,0,0);return new T.ShapeGeometry(s);});
    g.userData.wings=[];for(const sx of [-1,1]){const w=new T.Mesh(wg,wm);w.position.set(sx*L*0.18,L*0.75,L*0.42);w.scale.set(sx*L*0.9,L*1.6,1);w.rotation.x=-0.18;g.add(w);g.userData.wings.push(w);}
    const shell=csModel1126(CSI1126.cham);shell.scale.setScalar(1);shell.position.set(0,-L*1.3,-L*0.05);g.add(shell);}
  g.scale.setScalar(CS_SC1126);return g;}
function csPickK1126(o){if(o&&o.kind&&CSI1126[o.kind])return CSI1126[o.kind];
  const rareP=csKnown1126('emerge')?0.06:csN1126()>=10?0.2:0.09;if(!CS1126.list.some(s=>s.k.rare)&&Math.random()<rareP)return CSI1126.emerge;
  let tot=0;for(const k of CSK1126)tot+=k.w;let r=Math.random()*tot;for(const k of CSK1126){if(!k.w)continue;r-=k.w;if(r<=0)return k;}return CSK1126[0];}
/* 나무 고르기: 6~35m(나무가 드문 곳은 60m까지), 앞쪽을 더, 야자 빼고, 이미 허물이 붙은 나무 빼고 */
function csTrees1126(o){o=o||{};const fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw),A=[];
  for(const t of (W.trees||[])){if(t.kind==='palm')continue;const dx=t.x-player.x,dz=t.z-player.z,d=Math.hypot(dx,dz);if(d<(o.min||6)||d>(o.max||35))continue;
    if(CS1126.list.some(s=>s.t===t))continue;if(isWater(t.x,t.z))continue;const cs=d>0.01?(dx*fx+dz*fz)/d:1;
    A.push({t,d,sc:(o.dist!=null?-Math.abs(d-o.dist)*2:0)+cs*5+Math.random()*3});}
  A.sort((a,b)=>b.sc-a.sc);return A;}
function csSpawn1126(o){o=o||{};try{if(!csPlaceOk1126()&&!o.force)return null;if(CS1126.list.length>=(o.cap||CS_MAX1126)&&!o.force)return null;
  const c=csTrees1126(o)[0]||(o.max?null:csTrees1126(Object.assign({},o,{max:60}))[0]);if(!c){CS1126.n.fail++;return null;}const t=c.t,K=csPickK1126(o);
  const dx=player.x-t.x,dz=player.z-t.z,a0=Math.atan2(dz,dx),a=a0+(o.face?R(-0.5,0.5):R(-1.6,1.6)),h=o.h!=null?o.h:R(0.75,1.3),r=lerp(t.rb,t.rt,h/t.H)+0.012;
  const x=t.x+Math.cos(a)*r,z=t.z+Math.sin(a)*r,y=t.y+h,grp=csModel1126(K);
  grp.position.set(x,y,z);grp.rotation.order='YXZ';grp.rotation.y=Math.atan2(Math.cos(a),Math.sin(a));grp.rotation.z=R(-0.15,0.15);scene.add(grp);
  const s={id:++CS1126.id,k:K,t,x,y,z,grp,born:now,got:false,obs:false,fly:-1,life:K.rare?now+(o.life||R(110,140)):1e12};
  CS1126.list.push(s);CS1126.n.spawn++;return s;}catch(e){csErr1126(e);return null;}}
function csDrop1126(s){try{scene.remove(s.grp);}catch(e){}const i=CS1126.list.indexOf(s);if(i>=0)CS1126.list.splice(i,1);}
function csClear1126(){for(const s of CS1126.list.slice())csDrop1126(s);CS1126.next=0;}
function csRecAdd1126(K,isGet){const td=dstr(),o=csRec1126()||{k:{},N:0,n:0};if(!o.k||typeof o.k!=='object')o.k={};if(o.d!==td){o.d=td;o.n=0;}
  const isNew=!o.k[K.id];if(isNew){o.k[K.id]=1;CS1126.n.newk++;}if(isGet){o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;}save.trk=save.trk||{};save.trk.cs1126=o;return {o,isNew};}
function csGet1126(s){if(s.got)return;s.got=true;CS1126.n.get++;const K=s.k,{o,isNew}=csRecAdd1126(K,true),td=dstr(),kinds=csKinds1126();
  let c=isNew?CS_NEW1126:0,sd=0,msg=isNew?`🐛 새 허물! ${K.nm} 🪙${CS_NEW1126} · 허물 상자 ${kinds}/${CSK1126.length}`:`🐛 ${K.nm} 쏙! 오늘 ${Math.min(o.n,CS_GOAL1126)}/${CS_GOAL1126}`;
  if(o.n>=CS_GOAL1126&&o.b!==td){o.b=td;CS1126.n.bonus++;c+=CS_RW1126;sd=1;msg=`🐛 오늘 매미 허물 ${CS_GOAL1126}개 모으기 완료! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  try{cBurst('spark',{x:s.x,y:s.y,z:s.z},14,1);}catch(e){}try{sfx(isNew||sd?'rare':'hop');}catch(e){}
  toast(msg,isNew||sd?2.8:1.8);CS1126.last=msg;csDrop1126(s);CS1126.next=Math.max(CS1126.next,now+R(20,45));
  if(o.N===1)setTimeout(()=>{try{tip('cs1126','🐛 매미 애벌레는 땅속에서 몇 년을 살다가 여름밤에 나와 나무에 올라가 어른 매미가 돼요. 허물은 그때 벗은 껍질이에요. 나무 줄기를 잘 살펴봐요!');}catch(e){}},2400);
  try{achSoon();}catch(e){}}
function csSee1126(s){if(s.obs)return;s.obs=true;CS1126.n.emerge++;const K=s.k,{isNew}=csRecAdd1126(K,false);let c=isNew?CS_NEW1126:0;
  const msg=`🦗 와! ${K.nm}를 봤어요${isNew?` 🪙${c}`:''} · 날개가 천천히 펴지고 있어요. 떼지 말고 보기만 해요`;if(c)addCur(c,0);else persist();
  try{cBurst('spark',{x:s.x,y:s.y+0.1,z:s.z},18,1);}catch(e){}try{sfx('rare');}catch(e){}toast(msg,3);CS1126.last=msg;try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function csFrame1126(dt){try{if(!started)return;const ok=csPlaceOk1126();
  if(CS1126.reg!==(REG&&REG.id)){CS1126.reg=REG&&REG.id;CS1126.next=now+R(4,8);}
  if(ok&&!isNight&&!CS1126.noAuto&&now>CS1126.next&&CS1126.list.length<CS_MAX1126){const s=csSpawn1126();CS1126.next=now+(s?(CS1126.list.length<2?R(6,12):R(20,45)):8);}
  const onG=Math.abs(camera.position.y-EYE-heightAt(player.x,player.z))<0.6;
  for(const s of CS1126.list.slice()){const d=Math.hypot(player.x-s.x,player.z-s.z);
    if(d>70){csDrop1126(s);continue;}
    s.grp.visible=ok;
    if(s.k.rare){const w=s.grp.userData.wings,f=Math.min(1,(now-s.born)/90);if(w)for(const m of w){const sx=Math.sign(m.scale.x);m.scale.set(sx*0.06*s.k.len*(0.35+0.65*f),0.06*s.k.len*(0.7+1.0*f),1);}
      if(s.fly<0&&now>s.life){s.fly=now;CS1126.n.fly++;try{cBurst('spark',{x:s.x,y:s.y,z:s.z},10,0.6);}catch(e){}}
      if(s.fly>=0){const k=now-s.fly;s.grp.position.y=s.y+k*1.6;s.grp.position.x=s.x+Math.sin(k*3)*0.3;if(k>3){csDrop1126(s);continue;}}}
    if(!ok||!onG)continue;
    if(s.k.rare){if(!s.obs&&d<2.4&&s.fly<0)csSee1126(s);}else if(!s.got&&d<1.8)csGet1126(s);}}catch(e){csErr1126(e);}}
{const _uf1126=updFx;updFx=function(dt,t){const o=_uf1126.apply(this,arguments);csFrame1126(dt);return o;};}
{const _br1126=buildRegion;buildRegion=function(){csClear1126();CS1126.reg=null;return _br1126.apply(this,arguments);};}
/* 이름표 */
document.body.insertAdjacentHTML('beforeend','<div id="cs1126"><b></b><small></small></div>');
const _csV1126=new T.Vector3();
function csNear1126(o){o=o||{};let b=null,bd=1e9;for(const s of CS1126.list){if(s.got||s.fly>=0)continue;if(o.unseen&&s.obs)continue;const d=Math.hypot(s.x-player.x,s.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function csScr1126(s){_csV1126.set(s.x,s.y+0.06*s.k.len*1.5*CS_SC1126,s.z).project(camera);if(_csV1126.z>1||_csV1126.z<-1)return null;
  const x=(_csV1126.x+1)/2*innerWidth,y=(1-_csV1126.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function csLabel1126(){const el=$('#cs1126');if(!el)return;try{if(!started||paused()||!csPlaceOk1126()||!CS1126.list.length){el.classList.remove('on');CS1126.lab=null;return;}
  let best=null,bd=1e9;for(const s of CS1126.list){if(s.got||s.fly>=0)continue;const d=Math.hypot(s.x-player.x,s.z-player.z);if(d>(s.obs?6:12))continue;const p=csScr1126(s);if(!p)continue;
    const sc=d+(s.obs?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best){el.classList.remove('on');CS1126.lab=null;return;}const s=best.s,K=s.k,kn=csKnown1126(K.id);
  el.querySelector('b').textContent=s.obs?`🦗 ${K.nm} ✓`:kn&&best.d<6?(K.rare?`🦗 ${K.nm}`:`🐛 ${K.nm}`):'🐛 나무 줄기에 뭔가 붙어 있어요';
  el.querySelector('small').textContent=s.obs?K.fact:K.rare?`살금살금 다가가 봐요 · ${Math.max(1,Math.round(best.d))}m`:`가까이 가서 살살 떼어 봐요 · ${Math.max(1,Math.round(best.d))}m`;
  el.classList.toggle('ob',!!s.obs);el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
    const lr=el.getBoundingClientRect();for(const b of document.querySelectorAll('button,[role=button]')){if(b.closest('.ov'))continue;const br=b.getBoundingClientRect();if(br.width<2||br.height<2)continue;const cs=getComputedStyle(b);if(cs.visibility==='hidden'||+cs.opacity===0||cs.display==='none'||cs.pointerEvents==='none')continue;
      if(lr.left<br.right&&br.left<lr.right&&lr.top<br.bottom&&br.top<lr.bottom){el.classList.remove('on');CS1126.lab=null;CS1126.hudHide=(CS1126.hudHide||0)+1;return;}}
    CS1126.lab={id:s.id,obs:s.obs,t:el.querySelector('b').textContent};}catch(e){el.classList.remove('on');csErr1126(e);}}
setInterval(csLabel1126,200);
document.head.insertAdjacentHTML('beforeend',`<style id="cs1126s">
#cs1126{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(255,250,236,.92);color:#5a3410;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.18);max-width:220px;border:2px solid #d8a85a}
#cs1126.on{display:block}#cs1126 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#cs1126 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#cs1126.ob{border-color:#7cc46a}
@media (max-width:520px){#cs1126{max-width:180px}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function csFriendTick1126(){try{if(typeof cmpPet198!=='function'||CS1126.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!csPlaceOk1126())return;const nr=csNear1126({unseen:true});if(!nr||nr.d>20)return;
  const t=nr.s.k.rare?`${p.nm}: 쉿! 저 나무에서 매미가 껍질을 벗고 있어 🦗`:`${p.nm}: 저 나무에 매미 허물이 붙어 있어! 살살 떼어 보자 🐛`;
  if(cmpSay198(t,5)){CS1126.saidD=dstr();CS1126.n.say++;CS1126.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){csErr1126(e);}}
setInterval(csFriendTick1126,900);
A13('cs4',3,'매미 박사','나무에서 매미 허물 3가지를 모으고 날개돋이도 보기',()=>csKinds1126(),CSK1126.length,{c:120,s:3},'매미 박사');
/* 길잡이 */
function csAim1126(s){const nr=s?{s,d:Math.hypot(s.x-player.x,s.z-player.z)}:csNear1126({unseen:true});if(!nr)return null;
  player.yaw=Math.atan2(-(nr.s.x-player.x),-(nr.s.z-player.z));player.pitch=Math.max(-0.6,Math.min(0.4,Math.atan2(nr.s.y-camera.position.y,Math.max(0.5,nr.d))+(nr.d<6?0.16:0.05)));return nr;}
{const _go1126=goGo1300;goGo1300=function(go){if(go==='cs1126'){$('#quest').classList.remove('on');G1300.go++;CS1126.n.go++;
  try{const nr=csAim1126();toast(nr?`🐛 저 나무 줄기를 봐요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요`:'🐛 둘레 나무를 잘 살펴봐요. 곧 허물이 보일 거예요',2.8);}catch(e){csErr1126(e);}return;}
  return _go1126.apply(this,arguments);};}
{const _g1126=goals1300;goals1300=function(){const G=_g1126.apply(this,arguments);try{
  if(csPlaceOk1126()&&!csBonusToday1126()&&!G.some(g=>g.k==='cs1126')){const nr=csNear1126({unseen:true});if(nr&&nr.d<45){const n=csToday1126();
    const it={k:'cs1126',t:`🐛 매미 허물 ${n}/${CS_GOAL1126}`,sub:`낮에 나무 줄기를 살펴봐요 · 허물 상자 ${csKinds1126()}/${CSK1126.length}`,r:Math.min(0.99,n/CS_GOAL1126),rw:`🪙${CS_RW1126} ✨1`,btn:'허물 찾기',go:'cs1126'};
    let i=-1;for(const k of ['msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){csErr1126(e);}return G;};}
/* 점검용: 가장 가까운 나무(야자 빼고)에서 d m 떨어진 땅에 서기 */
function csStand1126(d){d=d||9;let b=null,bd=1e9;for(const t of (W.trees||[])){if(t.kind==='palm'||isWater(t.x,t.z))continue;const q=Math.hypot(t.x-player.x,t.z-player.z);if(q<bd){bd=q;b=t;}}if(!b)return null;
  for(let i=0;i<16;i++){const a=Math.atan2(player.z-b.z,player.x-b.x)+i*0.39*(i%2?1:-1),x=b.x+Math.cos(a)*d,z=b.z+Math.sin(a)*d;if(Math.abs(x)>84||Math.abs(z)>84||isWater(x,z)||nearWater(x,z)<1.5)continue;player.x=x;player.z=z;return {x,z,t:b.kind,from:Math.round(bd)};}return null;}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{CS1126:{get:()=>CS1126,configurable:true},csSpawn1126:{value:csSpawn1126,configurable:true},csClear1126:{value:csClear1126,configurable:true},
  csFrame1126:{value:csFrame1126,configurable:true},csN1126:{value:csN1126,configurable:true},csKinds1126:{value:csKinds1126,configurable:true},csToday1126:{value:csToday1126,configurable:true},
  csNear1126:{value:csNear1126,configurable:true},csAim1126:{value:csAim1126,configurable:true},csLabel1126:{value:csLabel1126,configurable:true},csScr1126:{value:csScr1126,configurable:true},
  csPlaceOk1126:{value:csPlaceOk1126,configurable:true},csStand1126:{value:csStand1126,configurable:true},csFriend1126:{value:csFriendTick1126,configurable:true},CSK1126:{value:CSK1126,configurable:true},
  goals1126:{value:()=>goals1300(),configurable:true},goGo1126:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
