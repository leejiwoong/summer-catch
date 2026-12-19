/* ================= v1.116.0 낚시 찌가 잘 보이게 =================
   v1.114 낚시의 찌(지름 0.17m)는 화면에서 너무 작았어요. 세로 폰 360×640에서 10m면 지름 약 7px, 폰 가로 800×360에서는 약 4px이고,
   던진 자리가 바로 화면 가운데라 찌가 가운데 동그라미(#cross 28px) 안에 숨은 점처럼 보였어요. 입질(톡톡)과 쑥을 알아보기 어려웠어요.
   → ① 찌 크기를 거리에 맞춰 키워 화면 지름 12px 이상(최대 4배)으로 보여요. 톡톡·쑥 움직임도 같은 배율로 키워 눈에 띄게.
     ② 찌 둘레에 상태 고리 #bob1116: 기다림은 흰 고리, 톡톡은 노란 고리 + '톡톡… 기다려요', 쑥은 빨간 고리 깜빡임 + '쑥! 당겨요'.
        찌가 화면 밖이거나 멈춤(창 열림)이면 숨겨요. 찌가 가운데 친구 이름표 바로 위면 같은 말이 겹치니 고리 글은 빼요
        (둘러보느라 찌가 가운데에서 멀어지면 고리 글이 찌를 따라다녀요).
     ③ 낚시하는 동안 가운데 동그라미 #cross를 숨겨 찌를 가리지 않아요(조준이 필요 없을 때라서).
   rodTick1120은 렌더 감싸기에서 이름으로 불러서 다시 감싸면 돌아요. 원래 함수가 이번 프레임에 찌 자리를 새로 잡았을 때만
   (ROD1120.t가 늘었을 때만) 높이를 키워 겹쳐 커지지 않게 해요. 저장 변경 없음. */
const BOB1116={minPx:12,maxS:4,s:1,on:false,cls:'',n:0,err:null,last:null};
const _v1116=new T.Vector3(),_u1116=new T.Vector3();
function bobEl1116(){let el=document.getElementById('bob1116');if(!el){el=document.createElement('div');el.id='bob1116';el.innerHTML='<i></i><b></b>';document.body.appendChild(el);}return el;}
function bobPpm1116(d){return (innerHeight/2)/(Math.max(0.5,d)*Math.tan(camera.fov*Math.PI/360));}
function bobHide1116(){const el=document.getElementById('bob1116');if(el&&el.className){el.className='';}BOB1116.on=false;BOB1116.cls='';document.body.classList.remove('rod1116');if(!ROD1120.on&&ROD1120.bob)ROD1120.bob.scale.setScalar(1);}
function bobFix1116(moved){const R1=ROD1120,b=R1.bob;
  if(!R1.on||!b||!b.visible){bobHide1116();if(b)b.scale.setScalar(1);return;}
  document.body.classList.add('rod1116');
  camera.updateMatrixWorld();
  const d=camera.position.distanceTo(b.position),ppm=bobPpm1116(d);
  let s=clamp(BOB1116.minPx/(0.17*ppm),1,BOB1116.maxS);
  if(R1.st==='cast')s=lerp(1,s,clamp(R1.t/0.6,0,1));
  BOB1116.s=s;b.scale.setScalar(s);
  if(moved&&R1.st!=='cast'){b.position.y=WATER_Y+(b.position.y-WATER_Y)*s;
    const pa=R1.line.geometry.attributes.position;pa.setXYZ(2,b.position.x,b.position.y+0.05*s,b.position.z);pa.needsUpdate=true;}
  const el=bobEl1116(),cv=renderer.domElement.getBoundingClientRect();
  _v1116.copy(b.position);_v1116.y+=0.04*s;_v1116.project(camera);
  const x=cv.left+(_v1116.x+1)/2*cv.width,y=cv.top+(1-_v1116.y)/2*cv.height;
  const vis=R1.st!=='cast'&&!paused()&&_v1116.z<1&&x>-10&&x<innerWidth+10&&y>-10&&y<innerHeight+10;
  if(!vis){if(el.className){el.className='';}BOB1116.on=false;BOB1116.cls='';return;}
  const k=R1.st==='bite'?'bite':R1.st==='nib'?'nib':'wait',z=Math.round(Math.max(34,0.17*s*ppm+20));
  el.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;el.style.setProperty('--z',z+'px');
  // 찌가 가운데 친구 이름표(#tlabel '🎣 톡톡… 아직 기다려요' 등) 바로 위에 있으면 같은 말이 두 번 보여서 고리 글은 빼요
  const tl=document.getElementById('tlabel');let near=false;
  if(tl&&tl.textContent.trim()){const r=tl.getBoundingClientRect();near=r.width>2&&x>r.left-20&&x<r.right+20&&y>r.top-60&&y<r.bottom+10;}
  BOB1116.near=near;
  const txt=near?'':k==='bite'?'쑥! 당겨요':k==='nib'?'톡톡… 기다려요':'';const tb=el.querySelector('b');if(tb.textContent!==txt)tb.textContent=txt;
  const cls='on '+k;if(el.className!==cls){el.className=cls;BOB1116.n++;}
  BOB1116.on=true;BOB1116.cls=k;BOB1116.last={x:Math.round(x),y:Math.round(y),z,s:+s.toFixed(2)};}
{const _rt=rodTick1120;rodTick1120=function(dt){const t0=ROD1120.t,r=_rt.apply(this,arguments);
    try{bobFix1116(ROD1120.t!==t0);}catch(e){if(!BOB1116.err){BOB1116.err=String(e&&e.stack||e).slice(0,400);console.warn('bob1116',e);}}return r;};}
// 창이 열려 게임 화면을 안 그리는 동안에도(rodTick1120이 안 불림) 거둔 뒤·멈춤 때 고리가 남지 않게 0.25초마다 확인
setInterval(()=>{try{if(!ROD1120.on){if(BOB1116.on||document.body.classList.contains('rod1116')||(document.getElementById('bob1116')||{}).className)bobHide1116();}
  else if(paused()){const el=document.getElementById('bob1116');if(el&&el.className)el.className='';BOB1116.on=false;BOB1116.cls='';}}catch(e){}},250);
{const st=document.createElement('style');st.textContent=`#bob1116{position:fixed;left:0;top:0;width:0;height:0;z-index:5;pointer-events:none;display:none;--z:34px}
#bob1116.on{display:block}
#bob1116 i{position:absolute;left:calc(var(--z) / -2);top:calc(var(--z) / -2);width:var(--z);height:var(--z);box-sizing:border-box;border:3px solid #ffffffd9;border-radius:50%;box-shadow:0 0 0 1px #0005,inset 0 0 0 1px #0005}
#bob1116.nib i{border-color:#ffd23a;animation:bobN1116 .16s ease-in-out infinite alternate}
#bob1116.bite i{border-color:#ff5a2a;border-width:4px;box-shadow:0 0 0 1px #0006,0 0 14px #ff8a4a;animation:bobB1116 .3s ease-in-out infinite alternate}
#bob1116 b{position:absolute;left:0;bottom:calc(var(--z) / 2 + 5px);transform:translateX(-50%);white-space:nowrap;font:16px/1.2 'Jua',sans-serif;padding:3px 10px;border-radius:12px;box-shadow:0 2px 6px #0005}
#bob1116 b:empty{display:none}
#bob1116.nib b{background:#ffd23a;color:#4a3500}
#bob1116.bite b{background:#ff5a2a;color:#fff;font-size:18px}
@keyframes bobN1116{from{transform:translateY(-2px)}to{transform:translateY(2px)}}
@keyframes bobB1116{from{transform:scale(1)}to{transform:scale(1.22)}}
body.rod1116 #cross{opacity:0!important}`;document.head.appendChild(st);}
if(window.__dbg)Object.assign(window.__dbg,{BOB1116,bobFix1116,WATER_Y1116:()=>WATER_Y,
  bobInfo1116:()=>{const R1=ROD1120,b=R1.bob,el=document.getElementById('bob1116');if(!b)return {on:false};camera.updateMatrixWorld();
    const p=_v1116.copy(b.position).project(camera),up=_u1116.set(0,1,0).applyQuaternion(camera.quaternion).multiplyScalar(0.085*b.scale.x).add(b.position).project(camera);
    const cv=renderer.domElement.getBoundingClientRect(),px=Math.hypot((up.x-p.x)/2*cv.width,(up.y-p.y)/2*cv.height)*2;
    const r=el&&el.querySelector('i').getBoundingClientRect(),c=document.querySelector('#cross');
    return {rod:R1.on,st:R1.st,s:+b.scale.x.toFixed(2),px:+px.toFixed(1),d:+camera.position.distanceTo(b.position).toFixed(1),dy:+(b.position.y-WATER_Y).toFixed(3),
      bx:Math.round(cv.left+(p.x+1)/2*cv.width),by:Math.round(cv.top+(1-p.y)/2*cv.height),cls:el?el.className:'',tag:el?el.querySelector('b').textContent:'',near:!!BOB1116.near,
      ring:r?[r.left,r.top,r.right,r.bottom].map(Math.round):null,crossOp:c?+getComputedStyle(c).opacity:null,body:document.body.classList.contains('rod1116'),err:BOB1116.err};}});
