/* ================= v1.110 비 온 뒤 물웅덩이 첨벙 (☔ 날씨 이어서, C4) =================
   - 비(소나기·폭풍)가 오면 땅에 물웅덩이가 하나둘 생겨요(내 주변 5~26m, 평평한 땅, 최대 8개). 비가 그치면 천천히(약 2~3분) 말라서 작아지다 없어져요.
     웅덩이엔 하늘이 비치고(밤엔 어둡게), 비 오는 동안엔 빗방울 동그라미가 퍼지고, 무지개가 떠 있으면 웅덩이에도 무지개 빛이 비쳐요.
   - 웅덩이를 밟으면 '첨벙!' 물방울이 튀고 물결이 퍼져요(소리도). 오늘 5번 첨벙하면 🪙30 ✨1(하루 한 번).
   - 처음 밟으면 '비 온 뒤에만 생기고 해가 나면 말라요' 팁. 길잡이에 '💦 물웅덩이 첨벙 n/5'와 '물웅덩이 찾기'(가장 가까운 웅덩이 쪽 보기).
   - 같이 다니는 친구(v1.98)가 "물웅덩이 생겼다! 첨벙 밟아 볼까?"라고 알려 주고, 같이 첨벙하면 기뻐해요(하루 첫 번째, 호감도 +1 — 하루 10번 한도 같이 씀).
   - 업적 '첨벙 대장'(물웅덩이 30번 첨벙, 🪙100 ✨2, 칭호).
   - 저장: 형식 v13 그대로. save.trk.pdl1110 {d,n,N,b}는 첨벙할 때만 써요(웅덩이 자리는 기억만).
*/
const PD1110={list:[],wet:0,max:8,nextT:0,id:0,rainId:0,wasRain:false,said:-1,fsaid:'',px:null,pz:null,err:null,noAuto:false,
  n:{spawn:0,splash:0,cnt:0,bonus:0,drop:0,dry:0,say:0,go:0},last:null};
const PD_GOAL1110=5,PD_RW1110=30;
function pdErr1110(e){if(!PD1110.err){PD1110.err=String(e&&e.stack||e);console.warn('pd1110',e);}}
function pdRec1110(){try{const s=save.trk&&save.trk.pdl1110;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function pdN1110(){const r=pdRec1110();return (r&&+r.N)||0;}
function pdToday1110(){const r=pdRec1110();return r&&r.d===dstr()?(+r.n||0):0;}
function pdBonusToday1110(){const r=pdRec1110();return !!(r&&r.b===dstr());}
/* 웅덩이를 둘 수 있는 곳인가(집·땅속·물속·바다·신비한 세계 아님) */
function pdPlaceOk1110(){try{if(!started)return false;if(REG&&REG.id==='ocean')return false;return rbPlaceOk1109();}catch(e){return false;}}
function pdRaining1110(){return WX.id==='rain'||WX.id==='storm';}
/* 웅덩이 모양(물감 셰이더): 하늘 비침 + 빗방울 동그라미 + 첨벙 물결 + 무지개 비침, 가장자리는 젖은 흙 */
const PD_FS1110=`
{vec2 q=vPU*2.0-1.0;float d=length(q);float a=atan(q.y,q.x);
 float Rr=uS*(0.86+0.07*sin(a*3.0+uSeed)+0.05*sin(a*5.0+uSeed*2.3));
 float wa=(1.0-smoothstep(Rr-0.1,Rr,d))*step(0.02,uS);
 float mu=(1.0-smoothstep(Rr,Rr+0.16,d))*(1.0-wa)*step(0.02,uS);
 vec3 vd=normalize(cameraPosition-vPW);float fr=0.06+0.94*pow(1.0-clamp(vd.y,0.0,1.0),5.0);
 vec3 sk=mix(vec3(0.55,0.68,0.84),vec3(0.08,0.11,0.19),uNt);
 sk*=0.84+0.2*(0.5+0.5*sin((q.x*0.7+q.y)*2.6+uSeed));
 vec3 dw=mix(vec3(0.16,0.17,0.17),vec3(0.03,0.04,0.06),uNt);
 float rr=0.0;{vec2 p=vPU*5.0;vec2 id=floor(p);vec2 f=fract(p)-0.5;float hh=fract(sin(dot(id+uSeed,vec2(127.1,311.7)))*43758.5453);
  float ph=fract(uT*0.8+hh);vec2 o=vec2(fract(hh*13.7),fract(hh*71.3))-0.5;float l=length(f-o*0.5);rr=smoothstep(0.05,0.0,abs(l-ph*0.42))*(1.0-ph)*uRain;}
 float sp=0.0;if(uRip<1.6){float l=length(q-uSp);for(int k=0;k<3;k++){float r2=uRip*1.1-float(k)*0.22;if(r2>0.0)sp+=smoothstep(0.06,0.0,abs(l-r2))*(1.0-uRip/1.6);}}
 if(uRb>0.0){float t=clamp((q.y+0.55)/0.7,0.0,1.0);vec3 rc=clamp(abs(mod(t*0.78*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0,0.0,1.0);
  float band=smoothstep(0.0,0.15,t)*(1.0-smoothstep(0.85,1.0,t));sk=mix(sk,sk*0.55+rc*0.6,band*uRb*0.6);}
 float ed=smoothstep(Rr-0.28,Rr-0.08,d)*wa;
 vec3 wc=mix(dw,sk,clamp(0.28+fr*0.75,0.0,0.92))*(1.0-ed*0.22)+vec3(0.9,0.95,1.0)*(rr*0.35+sp*0.55);
 vec3 mc=vec3(0.23,0.18,0.13)*(1.0-uNt*0.6);
 float A=max(wa*0.82,mu*0.4);if(A<0.01)discard;
 diffuseColor.rgb=mix(mc,wc,wa/max(wa+mu,0.001));diffuseColor.a=A;}
`;
function pdMat1110(seed,r){const U={uT:{value:0},uS:{value:0},uRain:{value:0},uRip:{value:9},uSp:{value:new T.Vector2()},uRb:{value:0},uNt:{value:0},uSeed:{value:seed},uR:{value:r}};
  const m=new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader='uniform float uR;\nvarying vec2 vPU;\nvarying vec3 vPW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPU=position.xz/(2.0*uR)+0.5;vPW=(modelMatrix*vec4(position,1.0)).xyz;');
    sh.fragmentShader='uniform float uT,uS,uRain,uRip,uRb,uNt,uSeed;uniform vec2 uSp;varying vec2 vPU;varying vec3 vPW;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+PD_FS1110);};
  m.customProgramCacheKey=()=>'pd1110';m.userData.U=U;return m;}
/* 평평한 땅인지 */
function pdSpotOk1110(x,z,r){try{if(Math.abs(x)>84||Math.abs(z)>84)return false;if(isWater(x,z)||nearWater(x,z)<1.8)return false;
  const h0=heightAt(x,z);if(Math.abs(groundY(x,z)-h0)>0.01)return false;let lo=h0,hi=h0;
  for(let i=0;i<6;i++){const a=i/6*6.283,h=heightAt(x+Math.cos(a)*r,z+Math.sin(a)*r);lo=Math.min(lo,h);hi=Math.max(hi,h);}if(hi-lo>0.24)return false;
  if(Math.hypot(x-player.x,z-player.z)<r+1.2)return false;
  for(const p of PD1110.list)if(Math.hypot(x-p.x,z-p.z)<r+p.r+1.6)return false;return true;}catch(e){return false;}}
function pdMake1110(x,z,r){const seg=8,g=new T.PlaneGeometry(2*r,2*r,seg,seg).rotateX(-Math.PI/2),y0=heightAt(x,z),pa=g.attributes.position;
  for(let i=0;i<pa.count;i++)pa.setY(i,heightAt(x+pa.getX(i),z+pa.getZ(i))-y0+0.035);pa.needsUpdate=true;g.computeBoundingSphere();
  const seed=Math.random()*20,m=new T.Mesh(g,pdMat1110(seed,r));m.position.set(x,y0,z);m.renderOrder=2;m.frustumCulled=true;scene.add(m);
  const p={id:++PD1110.id,x,z,y:y0,r,m,U:m.material.userData.U,g:0,dry:Math.random()*0.3*(1.4-r/1.8),s:0,in:false,cd:-9,rip:9,spl:-9};PD1110.list.push(p);PD1110.n.spawn++;return p;}
function pdDrop1110(p){try{scene.remove(p.m);p.m.geometry.dispose();p.m.material.dispose();}catch(e){}const i=PD1110.list.indexOf(p);if(i>=0)PD1110.list.splice(i,1);PD1110.n.drop++;}
function pdClear1110(){for(const p of PD1110.list.slice())pdDrop1110(p);PD1110.in=null;}
/* 내 주변(앞쪽 우선)에 하나 만들어 보기 */
function pdTry1110(o){o=o||{};const tries=o.tries||14;for(let k=0;k<tries;k++){
  const fwd=o.dist!=null||Math.random()<0.65,a=player.yaw+Math.PI+(fwd?R(-1.2,1.2):R(0,6.283)),d=o.dist!=null?o.dist+k*0.6:R(5,26),r=o.r||R(0.9,1.7);
  const x=player.x+Math.sin(a)*d,z=player.z+Math.cos(a)*d;if(pdSpotOk1110(x,z,r))return pdMake1110(x,z,r);}return null;}
function pdNear1110(){let b=null,bd=1e9;for(const p of PD1110.list){if(p.s<0.3)continue;const d=Math.hypot(p.x-player.x,p.z-player.z);if(d<bd){bd=d;b=p;}}return b?{p:b,d:bd}:null;}
/* 첨벙! */
function pdSplash1110(p,count){const y=p.y+0.06;try{cBurst('water',{x:player.x,y,z:player.z},count?30:12,count?0.75:0.45);}catch(e){}
  try{splash({x:player.x,z:player.z},count?0.6:0.4,y-0.02);}catch(e){}try{sfx('splash');}catch(e){}
  p.rip=0;const r=p.r;p.U.uSp.value.set((player.x-p.x)/r,(player.z-p.z)/r);p.spl=now;PD1110.n.splash++;
  if(!count)return;PD1110.n.cnt++;
  const o=pdRec1110()||{N:0,n:0},td=dstr();if(o.d!==td){o.d=td;o.n=0;}o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;save.trk=save.trk||{};save.trk.pdl1110=o;
  let msg=o.n<PD_GOAL1110?`💦 첨벙! 오늘 물웅덩이 ${o.n}/${PD_GOAL1110}`:`💦 첨벙! (오늘 ${o.n}번)`;
  if(o.n>=PD_GOAL1110&&o.b!==td){o.b=td;PD1110.n.bonus++;addCur(PD_RW1110,1);msg=`💦 첨벙 ${PD_GOAL1110}번! 물웅덩이 놀이 완료 🪙${PD_RW1110} ✨1`;try{sfx('rare');}catch(e){}}else persist();
  toast(msg,o.b===td&&o.n===PD_GOAL1110?3:1.6);PD1110.last=msg;
  if(o.N===1)setTimeout(()=>{try{tip('pdl1110','💦 비가 오면 땅이 오목한 곳에 빗물이 고여 물웅덩이가 생겨요. 해가 나면 물이 날아가서 조금씩 말라 없어져요!');}catch(e){}},1800);
  try{pdFriendSplash1110();}catch(e){pdErr1110(e);}try{achSoon();}catch(e){}}
/* 매 화면(updFx 안, 멈춤 아닐 때만) */
function pdFrame1110(dt){try{const ok=pdPlaceOk1110(),rain=pdRaining1110();
  if(rain&&!PD1110.wasRain)PD1110.rainId++;PD1110.wasRain=rain;
  if(!PD1110.noAuto)PD1110.wet=rain?Math.min(1,PD1110.wet+dt/20):Math.max(0,PD1110.wet-dt/150);
  if(rain&&ok&&PD1110.wet>0.15&&now>PD1110.nextT&&!PD1110.noAuto){PD1110.nextT=now+R(1.2,2.6);
    for(const p of PD1110.list.slice())if(Math.hypot(p.x-player.x,p.z-player.z)>70)pdDrop1110(p);
    if(PD1110.list.length<PD1110.max)pdTry1110({tries:4});}
  const w=PD1110.wet,rb=typeof RB1109!=='undefined'?RB1109.amp||0:0,nt=typeof nf==='number'?nf:(isNight?1:0),rk=Math.min(1,WX.rk||0);
  const mv=PD1110.px==null?0:Math.hypot(player.x-PD1110.px,player.z-PD1110.pz);PD1110.px=player.x;PD1110.pz=player.z;
  const onG=Math.abs(camera.position.y-EYE-heightAt(player.x,player.z))<0.6;
  for(const p of PD1110.list.slice()){
    if(rain)p.g=Math.min(1,p.g+dt/10);
    const dk=Math.max(0,Math.min(1,(w-p.dry)/Math.max(0.05,1-p.dry)*1.4));p.s=Math.min(p.g,dk);
    if(!rain&&p.g>0&&p.s<0.1){pdDrop1110(p);PD1110.n.dry++;continue;}
    p.m.visible=ok;p.rip=Math.min(9,p.rip+dt);const U=p.U;U.uT.value=now;U.uS.value=p.s;U.uRain.value=rk;U.uRip.value=p.rip;U.uRb.value=rb;U.uNt.value=nt;
    if(!ok||!onG||p.s<0.25){p.in=false;continue;}
    const d=Math.hypot(player.x-p.x,player.z-p.z),inside=d<p.r*p.s*0.85;
    if(inside&&!p.in&&mv>0.004){const cnt=now-p.cd>0.9;pdSplash1110(p,cnt);if(cnt)p.cd=now;}
    else if(inside&&mv/Math.max(dt,0.001)>1.2&&now-p.spl>0.55)pdSplash1110(p,false);
    p.in=inside;}}catch(e){pdErr1110(e);}}
{const _uf1110=updFx;updFx=function(dt,t){const o=_uf1110.apply(this,arguments);pdFrame1110(dt);return o;};}
{const _br1110=buildRegion;buildRegion=function(){pdClear1110();PD1110.wet=0;PD1110.px=null;return _br1110.apply(this,arguments);};}
/* 같이 다니는 친구 */
function pdFriendTick1110(){try{if(typeof cmpPet198!=='function')return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(PD1110.said===PD1110.rainId||paused()||CMP198.say||CMP198.pend||!pdPlaceOk1110())return;const nr=pdNear1110();if(!nr||nr.d>18||nr.p.s<0.5)return;
  PD1110.said=PD1110.rainId;const t=`${p.nm}: 물웅덩이 생겼다! 첨벙 밟아 볼까? 💦`;if(cmpSay198(t,5)){PD1110.n.say++;PD1110.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){pdErr1110(e);}}
setInterval(pdFriendTick1110,700);
function pdFriendSplash1110(){if(typeof cmpPet198!=='function')return;const p=cmpPet198();if(!p||!CMP198.shown)return;const td=dstr();if(PD1110.fsaid===td)return;PD1110.fsaid=td;
  const s=cmpRec198();if(s){s.PD=(+s.PD||0)+1;}const gave=s?cmpAff199(p):false;persist();
  let t=cmpPick198([`${p.nm}: 첨벙첨벙! 나도 신나 💦`,`${p.nm}: 와, 물이 튀었다! 한 번 더 💦`]);if(gave)t+=' (호감도 +1)';PD1110.last=t;cmpLater198(t,4);}
A13('pdl30',2,'첨벙 대장','비 온 뒤 물웅덩이에서 30번 첨벙하기',()=>pdN1110(),30,{c:100,s:2},'첨벙 대장');
/* 길잡이: 웅덩이가 있고 오늘 5번을 다 못 채웠을 때 */
function pdAim1110(p){const nr=p?{p,d:Math.hypot(p.x-player.x,p.z-player.z)}:pdNear1110();if(!nr)return null;player.yaw=Math.atan2(-(nr.p.x-player.x),-(nr.p.z-player.z));player.pitch=-0.32;return nr;}
{const _go1110=goGo1300;goGo1300=function(go){if(go==='pdl1110'){$('#quest').classList.remove('on');G1300.go++;PD1110.n.go++;
  try{const nr=pdAim1110();toast(nr?`💦 저기 물웅덩이! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요. 걸어가서 밟아 봐요`:'💦 물웅덩이가 다 말랐어요. 다음에 비가 오면 또 생겨요',2.8);}catch(e){pdErr1110(e);}return;}
  return _go1110.apply(this,arguments);};}
{const _g1110=goals1300;goals1300=function(){const G=_g1110.apply(this,arguments);try{const n=pdToday1110();
  if(pdPlaceOk1110()&&pdNear1110()&&!pdBonusToday1110()&&!G.some(g=>g.k==='pdl1110')){
    const it={k:'pdl1110',t:`💦 물웅덩이 첨벙 ${n}/${PD_GOAL1110}`,sub:'비 온 뒤에만 생겨요. 해가 나면 말라 없어져요',r:Math.min(0.99,n/PD_GOAL1110),rw:`🪙${PD_RW1110} ✨1`,btn:'물웅덩이 찾기',go:'pdl1110'};
    const i=G[0]&&G[0].k==='rbw1109'?1:0;G.splice(i,0,it);G1300.last=G;}}catch(e){pdErr1110(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{PD1110:{get:()=>PD1110,configurable:true},pdTry1110:{value:pdTry1110,configurable:true},pdClear1110:{value:pdClear1110,configurable:true},
  pdFrame1110:{value:pdFrame1110,configurable:true},pdN1110:{value:pdN1110,configurable:true},pdToday1110:{value:pdToday1110,configurable:true},pdNear1110:{value:pdNear1110,configurable:true},
  pdAim1110:{value:pdAim1110,configurable:true},goals1110:{value:()=>goals1300(),configurable:true},goGo1110:{value:g=>goGo1300(g),configurable:true},pdFriend1110:{value:pdFriendTick1110,configurable:true},
  camY1110:{get:()=>camera.position.y-EYE-heightAt(player.x,player.z),configurable:true}});}catch(e){}}
