/* ================= v1.80 쌍안경 밤 눈빛 (탐험 더하기) =================
   - v1.78 달빛 렌즈로 밤 화면은 밝아졌지만, 넓은 들판에서 어두운 친구가 어디 있는지는 여전히 찾기 어려웠어요.
   - 밤 눈빛: 밤에 쌍안경을 들면 어둠 속 친구의 눈이 반짝여요(진짜 동물의 '눈빛 반사'처럼).
     밤 친구(🌙)는 연둣빛으로 또렷하게, 낮밤 모두 다니는 친구는 주황빛으로 보여요. 렌즈 안에 보이는 눈만 세요. 낮에만 노는 친구는 밤에 자니까, 날아다니는 친구(반딧불이·나방 등)는 금방 자리를 옮기니까 빛나지 않아요.
     눈빛은 화면에서 늘 비슷한 크기라 멀리(80m) 있어도 보이고, 가끔 깜빡여요. 언덕·나무 뒤에 있으면 가려져요.
   - 덤불 속 숨은 동물도 밤에 쌍안경으로 보면 가끔 눈을 반짝여요(가까이 가지 않아도 숨은 곳을 찾을 수 있어요).
   - 렌즈 아래쪽 배율 글 위에 '👀 반짝이는 눈 n'이 떠요(v1.80.1: 위쪽은 알림에 가려져 아래로). 처음 눈빛을 보면 한 번 알려 줘요.
   - 저장: 새 칸 없음(저장 형식 v13 그대로). 보이는 것만 바뀌어요.
*/
const B180={n:0,list:[],err:null,tipT:0,denT:0,max:12};
const EYE180=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');const g=x.createRadialGradient(16,16,0,16,16,16);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.28,'rgba(255,255,255,.95)');g.addColorStop(0.55,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);
  const t=new T.CanvasTexture(cv);return t;})();
const eyePool180=[];
function eyeMk180(){const g=new T.Group();for(let i=0;i<2;i++){const m=new T.SpriteMaterial({map:EYE180,color:0xffffff,transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,sizeAttenuation:false,fog:false});
  const s=new T.Sprite(m);s.renderOrder=20;g.add(s);}g.visible=false;g.frustumCulled=false;g.children.forEach(s=>s.frustumCulled=false);scene.add(g);return g;}
const _ep180=new T.Vector3(),_ed180=new T.Vector3(),_ev180=new T.Vector3(),_er180=new T.Vector3(),_eu180=new T.Vector3(0,1,0);
function eyeHide180(){for(const g of eyePool180)g.visible=false;B180.n=0;B180.list=[];document.body.classList.remove('ey180');const t=$('#eyeT180');if(t)t.textContent='';}
/* 이 친구 눈이 빛나는지: 낮에만 노는 친구는 자요 */
function eyeKind180(c){const sp=c&&c.sp;if(!sp||c.gone||c.tut||sp.mode==='swim'||sp.mode==='fly'||sp.time==='day')return 0;return sp.time==='night'?2:1;}
function eyeTick180(){
  if(!(B134.on&&isNight)){if(B180.n||eyePool180.some(g=>g.visible))eyeHide180();return;}
  camera.getWorldDirection(_ed180);const cp=camera.position,half=camera.fov*Math.PI/360,cosV=Math.cos(Math.min(1.2,half*Math.max(1,camera.aspect)*1.05));
  const cand=[],VW=innerWidth||800,VH=innerHeight||360,hh=Math.min(VH*0.84,VW*0.52),hw=Math.min(VW*0.94,hh*1.75),ex=hw/VW*0.96,ey=hh/VH*0.96;
  for(const c of creatures){const k=eyeKind180(c);if(!k||!c.mesh||!c.mesh.visible)continue;const H=c.h127;if(H&&H.hid)continue;
    _ev180.setFromMatrixPosition(c.mesh.matrixWorld);if(!isFinite(_ev180.x))_ev180.copy(c.pos);const hy=(c.h||0.3)*0.62;const x=_ev180.x,y=_ev180.y+hy,z=_ev180.z;
    _ev180.set(x-cp.x,y-cp.y,z-cp.z);const d=_ev180.length();if(d<4||d>80)continue;if(_ev180.dot(_ed180)/d<cosV)continue;_ep180.set(x,y,z).project(camera);if(_ep180.z>1||(_ep180.x/ex)**2+(_ep180.y/ey)**2>1)continue;cand.push({c,k,x,y,z,d});}
  cand.sort((a,b)=>a.d-b.d);
  const H=innerHeight||360,P11=1/Math.tan(half),px=clamp(H*0.027,7,17),sc=px*2/(P11*H);
  _er180.crossVectors(_ed180,_eu180).normalize();
  let n=0;const list=[];const now=performance.now();
  for(const o of cand){if(n>=B180.max)break;if(!sees134(o.x,o.y,o.z))continue;
    const c=o.c;if(!c.e180)c.e180={nb:now+R(1500,4500),be:0};const E=c.e180;if(now>E.nb){E.be=now+130;E.nb=now+R(2000,5500);}const blink=now<E.be;
    const g=eyePool180[n]||(eyePool180[n]=eyeMk180());
    /* 친구 그림에 가려지지 않게 카메라 쪽으로 조금 당겨요 */
    const pull=Math.min(o.d*0.5,Math.max(0.35,(c.len||0.3)*0.6+0.2));
    g.position.set(o.x-_ed180.x*pull,o.y-_ed180.y*pull,o.z-_ed180.z*pull);
    const dz=o.d-pull,sep=px*1.05*2/(P11*H)*dz;
    const col=o.k===2?0xc8ff3c:0xffc455,op=o.k===2?1:0.85;
    g.children.forEach((s,i)=>{s.scale.set(sc,sc,1);s.position.set(_er180.x*sep*(i?0.5:-0.5),0,_er180.z*sep*(i?0.5:-0.5));s.material.color.setHex(col);s.material.opacity=blink?0:op;});
    g.visible=true;n++;list.push({id:c.sp.id,k:o.k,d:Math.round(o.d)});}
  for(let i=n;i<eyePool180.length;i++)eyePool180[i].visible=false;
  B180.n=n;B180.list=list;document.body.classList.toggle('ey180',n>0);
  const t=$('#eyeT180');if(t){const s=n?`👀 반짝이는 눈 ${n}`:'';if(t.textContent!==s)t.textContent=s;}
  /* 덤불 속 숨은 동물도 가끔 눈을 반짝여요 */
  if(now>B180.denT){B180.denT=now+700;for(const c of creatures){const Hh=c.h127;if(!Hh||!Hh.hid||!Hh.den||c.gone||Hh.eyeT>0)continue;const gp=Hh.den.position,d=Math.hypot(gp.x-cp.x,gp.z-cp.z);if(d>55||d<3)continue;if(Math.random()<0.22)Hh.eyeT=0.9;}}
  if(n&&!save.tips.eye180&&now>B180.tipT){B180.tipT=now+4000;try{tip('eye180','👀 어둠 속에 반짝이는 눈이 보여요! 눈빛 쪽으로 쌍안경을 맞춰 봐요');}catch(e){}}
}
document.head.insertAdjacentHTML('beforeend',`<style>
#binoO .ey180{position:absolute;left:50%;bottom:46px;transform:translateX(-50%);font:14px/1 'Jua',sans-serif;color:#f2ffb8;background:rgba(3,10,14,.6);padding:5px 12px;border-radius:99px;white-space:nowrap;display:none}
body.bino134.bn178.ey180 #binoO .ey180{display:block}
</style>`);
{const hole=document.querySelector('#binoO .hole');if(hole)hole.insertAdjacentHTML('beforeend','<span class="ey180" id="eyeT180"></span>');}
{const _rr180=renderer.render.bind(renderer);renderer.render=function(s,c){if(s===scene&&c===camera){try{eyeTick180();}catch(e){if(!B180.err){B180.err=String(e&&e.stack||e);console.warn('eye180',e);}try{eyeHide180();}catch(_){}}}return _rr180(s,c);};}
if(window.__dbg){Object.assign(window.__dbg,{B180,eyePool180,eyeScr180:()=>eyePool180.filter(g=>g.visible).map(g=>{const v=g.children[0].getWorldPosition(new T.Vector3()).project(camera);return {x:Math.round((v.x+1)/2*innerWidth),y:Math.round((1-v.y)/2*innerHeight),z:+v.z.toFixed(3),sc:+g.children[0].scale.x.toFixed(4),op:g.children[0].material.opacity};}),eyeTick180,eyeHide180,eyeKind180,eye180:()=>({n:B180.n,list:B180.list.slice(),vis:eyePool180.filter(g=>g.visible).length,pool:eyePool180.length,cls:document.body.classList.contains('ey180'),txt:($('#eyeT180')||{}).textContent||''})});}
