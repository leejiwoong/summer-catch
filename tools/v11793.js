/* ================= v1.179 미니게임 창 3D (M5-2~, next에 쌓는 중, 릴리즈 전) =================
   v1.178.0 뒤에 next에 쌓는 미니게임 변경이에요(DESIGN 31장 M5-2~). 기존 함수를 감싸고, 실패하면 원래 모습으로 돌아가요.
   M5-2 힘겨루기·릴 감기 창 반투명 + 잡는 친구 입체 모델(01-02 4시):
   - 전: 창 바탕(#0b2a40 67%)과 흰 카드가 들판을 가리고, 카드 안 친구는 그림 한 장(#mgImg)이 그대로 멈춰 있었어요.
   - 후: 창 바탕은 가운데가 맑은 옅은 남색(가장자리 47%)이라 들판이 비치고, 카드는 86% 흰색이라 뒤 장면이 살짝 비쳐요.
     카드 안 친구는 잡았다 창의 입체 모델(getModel(sp,rare,true), 잡았다 창과 같은 미리보기 그림판 pvR)로 바꿔요.
     땅 친구는 천천히 좌우로 고개를 돌리며 버둥거리고(좌우 ±0.32rad·1.5rad/s, 기울기 ±0.05), 맞히면 휙 돌고, 빗나가면 반대로 몸을 틀어요.
     물 친구는 꼬리를 흔들고(당기는 힘이 클수록 더 빠르고 크게), 감을 때마다 살짝 기울고, 세게 당기면 크게 몸부림쳐요.
     M5 1단계 통통·흔들림(#mgImg의 transform)은 같은 자리 그림판에 그대로 옮겨요.
   - 창·버튼 크기와 자리, 놀이 규칙·시간·하트·저장은 그대로예요. 입체 그림판은 그림 자리(#mgImg)와 같은 크기로 그 위에 겹쳐요(눌리지 않음).
   - 놀이하는 동안(약 10초)만 작은 미리보기 그림판(480×360)에 모델 하나를 그려요. 늘 도는 비용은 없어요.
   - 모델을 못 만들거나 그림이 2.5초 안에 안 그려지면 예전 그림 한 장 그대로예요. M3D1216.set(false)면 예전 창(불투명 바탕·그림).
*/
const M3D1216={on:true,kick:0,model:null,art:null,pend:2.5,n:{start:0,noart:0,live:0,frame:0,draw:0,fb:0,hit:0,miss:0,tap:0,tug:0},err:'',fb:'',live:false,wait:0,chk:0,t:0,imp:0,impZ:0,sp:null,cv:null,g:null,pix:0,
  set(b){M3D1216.on=!!b;try{if(!b)m3dEnd1216();else if(MG.on)m3dStart1216();}catch(e){m3dErr1216(e);}return M3D1216.on;}};
function m3dErr1216(e){M3D1216.err=String(e&&e.message||e).slice(0,160);}
try{const st=document.createElement('style');st.id='m3d1216css';st.textContent=`
#mg.m3d1216{background:radial-gradient(ellipse 78% 72% at 50% 48%,#0b2a402e 0%,#0b2a404d 55%,#0b2a4078 100%)}
#mg.m3d1216 .card{position:relative;background:rgba(255,255,255,.95);box-shadow:0 18px 50px #0005,inset 0 0 0 1.5px #ffffffc0}
@supports ((-webkit-backdrop-filter:blur(2px)) or (backdrop-filter:blur(2px))){#mg.m3d1216 .card{background:rgba(255,255,255,.8);-webkit-backdrop-filter:blur(7px) saturate(1.15);backdrop-filter:blur(7px) saturate(1.15)}}
#mg3d1216{position:absolute;left:0;top:0;display:none;pointer-events:none;transform-origin:50% 92%;filter:drop-shadow(0 4px 6px #0004)}
#mg.m3d1216.m3dOn #mgImg{opacity:0}
#mg.m3d1216.m3dOn #mg3d1216{display:block}
`;document.head.appendChild(st);}catch(e){m3dErr1216(e);}
function m3dCanvas1216(){let cv=document.getElementById('mg3d1216');if(!cv){cv=document.createElement('canvas');cv.id='mg3d1216';cv.setAttribute('aria-hidden','true');cv.width=300;cv.height=220;
    const im=$('#mgImg');im.parentNode.insertBefore(cv,im.nextSibling);}
  M3D1216.cv=cv;if(!M3D1216.g)M3D1216.g=cv.getContext('2d');return cv;}
/* 그림 자리(#mgImg)와 같은 크기·자리(레이아웃 값이라 통통 움직임과 무관) */
function m3dPlace1216(){const im=$('#mgImg'),cv=M3D1216.cv;if(!cv||!im)return;const w=im.offsetWidth,h=im.offsetHeight;
  cv.style.left=im.offsetLeft+'px';cv.style.top=im.offsetTop+'px';cv.style.width=w+'px';cv.style.height=h+'px';
  const pr=Math.min(2,devicePixelRatio||1),W=Math.max(2,Math.round(w*pr)),H=Math.max(2,Math.round(h*pr));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}}
function m3dRM1216(){try{return typeof MF_RM1212!=='undefined'&&!!MF_RM1212;}catch(e){return false;}}
/* 들판과 같은 세밀화 입체 모델(getArtModel: 도톰한 그림 판·다리/꼬리 움직임)을 미리보기 장면에 따로 세워요. 잡았다 창의 모델(pvHold)은 잠깐 숨겨요 */
const M3D_FOV1216=30;let m3dCam1216=null,m3dHold1216=null;
function m3dFrameCam1216(){const M=M3D1216,A=M.art,cv=M.cv;if(!A||!cv)return;const asp=cv.width/Math.max(1,cv.height),t=Math.tan(M3D_FOV1216*Math.PI/360);
  const hv=t*Math.min(1,(4/3)/asp),wv=t*(4/3)*Math.min(1,asp/(4/3));let hx,hy,cy,el;
  if(A.side){hx=0.5;hy=M.h/2;cy=M.h/2;el=0.1;}else{hx=0.5;hy=Math.max(0.12,M.fw/2*Math.sin(1.2)+0.05);cy=0.03;el=1.2;}
  const d=Math.max(hx/wv,hy/hv)*(A.side?1.04:1.1);M.d=d;m3dCam1216.position.set(0,cy+d*Math.sin(el),d*Math.cos(el));m3dCam1216.lookAt(0,cy,0);}
function m3dDraw1216(dt){const M=M3D1216,cv=M.cv,g=M.g,A=M.art;if(!cv||!g||!A||!m3dHold1216)return;M.t+=dt;const t=M.t,w=!!MG.water,rm=m3dRM1216();
  M.imp*=Math.exp(-dt*4.5);M.impZ*=Math.exp(-dt*6);M.kick*=Math.exp(-dt*3);if(Math.abs(M.imp)<1e-3)M.imp=0;if(Math.abs(M.impZ)<1e-3)M.impZ=0;
  const ten=Math.min(1,Math.max(0,MG.ten||0)),base=A.side?0:-Math.PI/2;let ry=base,rz=0,mv=0;
  if(!rm){if(A.side){ry+=0.22*Math.sin(t*1.5);rz=0.04*Math.sin(t*5.3);mv=0.35+0.3*Math.abs(Math.sin(t*2.1))+M.kick;}
    else{ry+=(w?0.2:0.16)*Math.sin(t*(w?2.2:1.6));rz=w?(0.05+0.12*ten)*Math.sin(t*(8+7*ten)):0.03*Math.sin(t*5);mv=w?0.5+0.8*ten+M.kick:0.4+M.kick;}}
  m3dHold1216.rotation.set(0,ry+M.imp,rz+M.impZ);
  const U=A.u;U.uMove.value=Math.min(1.4,mv);if(A.kind===1)U.uFreq.value=6+Math.min(1.4,mv)*9;FA_SHARED.uT.value+=dt;
  pvR.render(pvS,m3dCam1216);
  const src=pvR.domElement,sw=src.width,sh=src.height;if(!sw||!sh)return;
  /* 그림판 비율에 맞게 가운데를 잘라(cover) 그려요. 카메라는 잘린 띠 안에 모델이 들어가게 맞췄어요 */
  const ca=cv.width/cv.height,sa=sw/sh;let cw=sw,ch=sh;if(ca>sa)ch=sw/ca;else cw=sh*ca;
  g.clearRect(0,0,cv.width,cv.height);g.drawImage(src,(sw-cw)/2,(sh-ch)/2,cw,ch,0,0,cv.width,cv.height);M.n.draw++;
  try{const im=$('#mgImg'),tr=getComputedStyle(im).transform;cv.style.transform=tr&&tr!=='none'?tr:'';}catch(e){}}
function m3dPix1216(){const M=M3D1216,cv=M.cv;if(!cv||!M.g)return 0;try{const d=M.g.getImageData(0,0,cv.width,cv.height).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>40)n++;
  M.pix=n/(d.length/16);return M.pix;}catch(e){m3dErr1216(e);return 0;}}
function m3dDrop1216(){const M=M3D1216;try{if(M.model){if(m3dHold1216)m3dHold1216.remove(M.model);try{disposeArt({art:M.model.userData.art,mesh:M.model,sp:{id:M.sp}});}catch(e){m3dErr1216(e);}}}catch(e){m3dErr1216(e);}
  M.model=null;M.art=null;try{pvHold.visible=true;if(pvRuler)pvRuler.visible=true;if(m3dHold1216)m3dHold1216.visible=false;}catch(e){}}
function m3dStart1216(){const M=M3D1216,el=$('#mg');M.live=false;el.classList.remove('m3dOn');m3dDrop1216();
  if(!M.on){el.classList.remove('m3d1216');return;}
  el.classList.add('m3d1216');const c=MG.c;if(!c||!c.sp)return;M.sp=c.sp.id;M.fb='';
  try{if(!hasFieldArt(c.sp,!!c.rare)){M.wait=-1;M.fb='noart';M.n.noart++;return;}
    if(!m3dCam1216){m3dCam1216=new T.PerspectiveCamera(M3D_FOV1216,4/3,0.01,60);m3dHold1216=new T.Group();m3dHold1216.name='m3d1216';pvS.add(m3dHold1216);}
    const m=getArtModel(c.sp,!!c.rare),A=m.userData.art;if(!A)throw new Error('no art');
    M.model=m;M.art=A;M.h=m.userData.h||0.5;M.fw=FIELD_ART[fieldKey(c.sp,!!c.rare)]||0.5;A.u.uFlap.value=0;
    m3dHold1216.add(m);m3dHold1216.visible=true;pvHold.visible=false;if(pvRuler)pvRuler.visible=false;
    M.t=0;M.imp=0;M.impZ=0;M.kick=0;M.wait=0;M.chk=0;M.pix=0;m3dCanvas1216();m3dPlace1216();m3dFrameCam1216();m3dDraw1216(0);M.n.start++;m3dCheck1216();}
  catch(e){m3dErr1216(e);M.fb='start';M.n.fb++;M.wait=-1;el.classList.remove('m3dOn');m3dDrop1216();}}
/* 그림이 실제로 그려졌을 때만 입체로 바꿔요(그림 파일이 늦게 읽히면 잠깐 예전 그림) */
function m3dCheck1216(){const M=M3D1216;if(M.live||M.wait<0)return;if(m3dPix1216()>0.02){M.live=true;M.n.live++;$('#mg').classList.add('m3dOn');}}
function m3dFrame1216(dt){const M=M3D1216;if(!M.on||!MG.on||M.wait<0||!M.cv||!M.art)return;M.n.frame++;
  try{const w0=M.cv.width,h0=M.cv.height;m3dPlace1216();if(M.cv.width!==w0||M.cv.height!==h0)m3dFrameCam1216();m3dDraw1216(dt);
    if(!M.live){M.wait+=dt;M.chk-=dt;if(M.chk<=0){M.chk=0.2;m3dCheck1216();}if(!M.live&&M.wait>M.pend){M.wait=-1;M.fb='pend';M.n.fb++;}}}
  catch(e){m3dErr1216(e);M.wait=-1;M.fb='frame';M.n.fb++;M.live=false;$('#mg').classList.remove('m3dOn');}}
function m3dEnd1216(){const M=M3D1216;M.live=false;M.wait=-1;try{$('#mg').classList.remove('m3dOn');if(!M.on)$('#mg').classList.remove('m3d1216');
  const cv=M.cv;if(cv){cv.style.transform='';if(M.g)M.g.clearRect(0,0,cv.width,cv.height);}}catch(e){m3dErr1216(e);}m3dDrop1216();}{const _sm1216=startMG;startMG=function(c,how){const o=_sm1216.apply(this,arguments);try{if(MG.on)m3dStart1216();}catch(e){m3dErr1216(e);}return o;};}
{const _mt1216=mgTick;mgTick=function(dt){const o=_mt1216.apply(this,arguments);try{if(MG.on)m3dFrame1216(dt);}catch(e){m3dErr1216(e);}return o;};}
{const _em1216=endMG;endMG=function(ok){try{m3dEnd1216();}catch(e){m3dErr1216(e);}return _em1216.apply(this,arguments);};}
{const _tp1216=mgTap;mgTap=function(){const pre={on:MG.on,w:MG.water,h:MG.hits,m:MG.miss,lk:MG.lock};const o=_tp1216.apply(this,arguments);
  try{const M=M3D1216;if(M.live&&pre.on&&MG.on&&!(pre.lk>0)&&!m3dRM1216()){
    if(pre.w){M.impZ+=(M.n.tap%2?-1:1)*0.12;M.n.tap++;}
    else if(MG.hits>pre.h){M.imp+=0.55;M.kick=0.7;M.n.hit++;}
    else if(MG.miss>pre.m){M.imp-=0.8;M.impZ+=0.2;M.kick=0.9;M.n.miss++;}}}catch(e){m3dErr1216(e);}return o;};}
{const _sh1216=mgShake;mgShake=function(){const o=_sh1216.apply(this,arguments);try{const M=M3D1216;if(M.live&&MG.on&&MG.water&&!m3dRM1216()){M.impZ=(M.n.tug%2?-1:1)*0.3;M.kick=0.6;M.n.tug++;}}catch(e){m3dErr1216(e);}return o;};}
function mg3dAudit1216(){const M=M3D1216,o={on:M.on,mg:MG.on,water:!!MG.water,live:M.live,sp:M.sp,fb:M.fb,err:M.err,n:Object.assign({},M.n),pix:+(M.pix||0).toFixed(3)};
  try{const el=$('#mg'),im=$('#mgImg'),cv=document.getElementById('mg3d1216'),cd=el.querySelector('.card');
    o.cls=el.classList.contains('m3d1216');o.cOn=el.classList.contains('m3dOn');
    const bg=getComputedStyle(el).backgroundImage;o.bg=bg&&bg!=='none'?'grad':getComputedStyle(el).backgroundColor;
    const cb=getComputedStyle(cd).backgroundColor,m=cb.match(/rgba?\(([^)]+)\)/);o.cardA=m?+(m[1].split(',')[3]||1):1;
    o.imgOp=+getComputedStyle(im).opacity;
    if(cv){const a=im.getBoundingClientRect(),b=cv.getBoundingClientRect(),cs=getComputedStyle(cv);o.cv={show:cs.display!=='none',pe:cs.pointerEvents,w:Math.round(b.width),h:Math.round(b.height),
      dx:Math.round(Math.abs(a.left-b.left)+Math.abs(a.top-b.top)),dw:Math.round(Math.abs(a.width-b.width)+Math.abs(a.height-b.height))};}
    o.rot=m3dHold1216?[+m3dHold1216.rotation.y.toFixed(2),+m3dHold1216.rotation.z.toFixed(2)]:null;o.pvHold=pvHold.visible;o.model=!!M.model;o.d=+(M.d||0).toFixed(2);}catch(e){o.err=o.err||String(e);}return o;}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{M3D1216:{get:()=>M3D1216,configurable:true},mg3dAudit1216:{value:mg3dAudit1216,configurable:true},
  mg3dPix1216:{value:()=>m3dPix1216(),configurable:true}});}catch(e){}}
/* ---------- 2) 관찰 놀이 창 세로 폰 글씨·크기 (미니게임 M6, 01-03 1시) ----------
   왜: 세로 폰(390×844 같은 키 큰 화면)에서 손으로 하는 관찰 놀이 창 11종이 폭 262~268px로 화면 가운데에 작게 떠 있고,
   안내 글은 10.5~11px, 잎 카드 이름은 10.5px라 아이가 읽기 어려웠어요. 이끼 돋보기 제목은 '이끼 속에 누가 숨어 있을…'처럼 잘렸어요.
   고친 것: 키 큰 세로 화면(폭 519px 이하·높이 700px 이상)에서만 창 폭 340px(화면 폭 - 28px까지), 제목 16px, 안내 글 12px,
   카드 이름 11.5px, 놀이 그림(.sv) 높이 142 → 184px(수액 나무 150 → 196px). 글씨 두 줄이 들어가게 안내 글 칸 높이도 같이 늘려요.
   CSS로 처음부터 적용돼서 창 자리 잡는 계산(lbPlace1144 등)이 늘어난 크기를 그대로 재요(자리 잡은 뒤 키우지 않아요).
   손가락 좌표는 놀이마다 누를 때 그림 크기(getBoundingClientRect)를 다시 읽어서 그대로 맞아요.
   360×640처럼 낮은 세로 화면과 가로 화면은 그대로예요(12-30에 360×640에서 키웠더니 날씨 칸·탈것 버튼과 겹쳤어요).
   놀이 규칙·기록·저장은 그대로예요. OW1220.set(false)면 예전 크기. */
const OW1220={on:true,err:null,minH:700,maxW:340,ids:['fg1150p','cp1152p','sa1154p','jg1156p','sl1158p','dr1160p','ld1162p','rs1164p','zm1166p','bt1168p','kn1170p'],
  set(b){OW1220.on=!!b;const st=document.getElementById('owS1220');if(st)st.disabled=!OW1220.on;return OW1220.on;}};
try{const A=OW1220.ids.map(i=>'#'+i),J=a=>a.join(','),sv=['jg1156p','sl1158p','dr1160p','ld1162p','rs1164p','zm1166p','bt1168p','kn1170p'].map(i=>'#'+i);
  document.head.insertAdjacentHTML('beforeend',`<style id="owS1220">
@media (max-width:519px) and (min-height:${OW1220.minH}px){
${J(A)}{width:min(${OW1220.maxW}px,calc(100vw - 28px))}
${J(A.map(s=>s+' b'))}{font-size:16px}
${J(A.map(s=>s+' small'))}{font-size:12px;line-height:1.3}
#fg1150p small,#cp1152p small{padding:0 6px}
#fg1150p .cs span,#cp1152p .cs span{font-size:11.5px}
#fg1150p .cs button,#cp1152p .cs button{min-height:80px}
#fg1150p .pr{font-size:11px}
#cp1152p .pr svg{width:100px}
#jg1156p small,#sa1154p small{min-height:44px}
#sl1158p small,#dr1160p small,#ld1162p small{min-height:32px}
#rs1164p small,#zm1166p small,#bt1168p small,#kn1170p small{height:32px}
${J(sv.map(s=>s+' .sv svg'))}{height:min(184px,max(100px,calc(100vh - 480px)))}
#sa1154p .sv svg{height:min(196px,max(100px,calc(100vh - 530px)))}
}
</style>`);}catch(e){OW1220.err=String(e&&e.message||e);}
/* 점검: 스타일이 들어갔는지, 지금 화면에 적용되는지, 열린 창(on)의 폭·글씨 크기·제목 잘림·화면 안 */
function owAudit1220(){const o={err:OW1220.err,on:OW1220.on,css:!!document.getElementById('owS1220'),tall:false,open:[]};
  try{o.tall=matchMedia(`(max-width:519px) and (min-height:${OW1220.minH}px)`).matches;}catch(e){}
  for(const id of OW1220.ids){const p=document.getElementById(id);if(!p||!p.classList.contains('on'))continue;const r=p.getBoundingClientRect(),b=p.querySelector('b'),sm=p.querySelector('small'),sp=p.querySelector('.cs span'),x=p.querySelector('.x');
    o.open.push({id,w:Math.round(r.width),h:Math.round(r.height),r:[r.left,r.top,r.right,r.bottom].map(Math.round),inV:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
      bF:b?parseFloat(getComputedStyle(b).fontSize):0,sF:sm?parseFloat(getComputedStyle(sm).fontSize):0,cF:sp?parseFloat(getComputedStyle(sp).fontSize):0,
      cut:b?b.scrollWidth>b.clientWidth+1:false,sCut:sm?sm.scrollHeight>sm.clientHeight+2:false,x:x?Math.round(x.getBoundingClientRect().width):0});}
  return o;}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{OW1220:{get:()=>OW1220,configurable:true},owAudit1220:{value:owAudit1220,configurable:true}});}catch(e){}}
