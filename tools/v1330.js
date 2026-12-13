/* ================= v1.33 가방 창 자리 · 한글 줄 바꿈 · 사람(NPC) 새 모습 =================
   - 가방 창: 폰 가로(800×360·915×412)에서 창 위쪽이 미션·도감·사육장 버튼 밑에 깔려 '사용' 버튼과 설명이 가려졌어요.
     폰 세로(360×800)에서는 코인·날씨 칸을 덮었어요. → 열 때마다 빈자리를 재서 위 버튼·정보 칸·잡기/그물 버튼을 피해 띄워요.
   - 한글 줄 바꿈: 글자 단위로 줄이 바뀌어 '많이'가 '많/이', '보상'이 '보/상'처럼 단어 중간에서 끊겼어요.
     → 띄어쓰기 단위로만 줄을 바꾸고(keep-all), 너무 긴 낱말만 칸 끝에서 끊어요. 출석 보상 '🍎×1'도 한 덩어리로.
   - 사람(NPC) 13명 새 모습: 큰 눈(흰자·눈동자·반짝임)과 눈썹·볼·웃는 입·귀, 둥근 몸통·어깨·손·신발, 머리 모양(긴 머리·묶은 머리·수염),
     직업 소품(도끼·돋보기·채집채·낚싯대·카메라·쌍안경·팔레트·이젤·망원경·여행 가방·배낭 등).
     눈 깜빡임·숨쉬기·직업별 몸짓(그림 그리기·낚싯대 흔들기·하늘 보기), 말할 때 고개 끄덕임.
   - 말: 계절·날씨·밤낮·도감 진행·몇 번째 만남에 맞는 인사(겨울엔 '시원한 식혜' 대신 '손 시렵지?'), 대화창 얼굴 칸 색을 옷 색으로.
   - 저장 데이터(SAVE_V14)는 건드리지 않아요(화면·모습·말만).
*/
const V1330={bag:null,npcBuilt:0};
document.head.insertAdjacentHTML('beforeend',`<style id="s1330">
html,body{word-break:keep-all;overflow-wrap:break-word}
.ad div .nw1330{white-space:nowrap}
#bagP.p1330{max-height:none;z-index:6}
#npcF.c1330{border-radius:16px}
</style>`);

/* ---- 가방 창 자리 ---- */
function bagPlace1330(){const p=document.getElementById('bagP');if(!p||!p.classList.contains('open'))return;
  const W=innerWidth,H=innerHeight,sa=typeof sa1220==='function'?sa1220():{l:0,t:0,r:W,b:H};
  const rc=id=>{const e=document.getElementById(id);if(!e)return null;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return null;const r=e.getBoundingClientRect();return r.width>2&&r.height>2?r:null;};
  const tr=rc('tr'),tl=rc('tl'),col=['bRide','bBag'].map(rc).filter(Boolean),big=['shoot','act'].map(rc).filter(Boolean),joy=rc('joy');
  const colL=col.length?Math.min(...col.map(r=>r.left)):W-86;
  let top,bottom,right,width;
  if(H>=W){/* 세로: 정보 칸 아래 ~ 조이스틱·버튼 위 */
    top=Math.max(sa.t+8,(tl?tl.bottom:0)+8);const lows=[joy,...big].filter(Boolean).map(r=>r.top);bottom=Math.min(sa.b-8,(lows.length?Math.min(...lows):H-120)-8);
    right=Math.min(sa.r,colL)-8;width=Math.min(320,right-(sa.l+8));}
  else{/* 가로: 위 버튼 아래 ~ 화면 아래, 잡기·그물 버튼 왼쪽 */
    top=Math.max(sa.t+8,(tr?tr.bottom:60)+8);bottom=sa.b-10;const bl=big.length?Math.min(...big.map(r=>r.left)):colL;right=Math.min(colL,bl)-8;
    width=Math.min(300,Math.max(220,right-(sa.l+8)));
    /* 왼쪽 위 정보 칸과 겹치면 좁히거나 정보 칸 아래로 */
    if(tl&&right-width<tl.right+8){const w2=right-(tl.right+8);if(w2>=230)width=Math.min(width,w2);else top=Math.max(top,tl.bottom+8);}}
  const h=Math.max(150,Math.min(bottom-top,Math.round(H*0.82),560));
  p.classList.add('p1330');Object.assign(p.style,{top:top+'px',bottom:'auto',right:Math.max(0,W-right)+'px',width:Math.max(200,width)+'px',maxHeight:h+'px'});
  V1330.bag={top,bottom:top+Math.min(h,p.scrollHeight),right,width};}
{const _rb1330=renderBag;renderBag=function(){_rb1330.apply(this,arguments);requestAnimationFrame(bagPlace1330);};}
$('#bBag').addEventListener('click',()=>requestAnimationFrame(bagPlace1330));
addEventListener('resize',()=>setTimeout(bagPlace1330,60));
/* 정보 칸·버튼 자리는 열린 뒤에도 바뀔 수 있어요(안전 영역·알림·칩이 늘어남) → 열려 있는 동안 0.4초마다 다시 맞춰요 */
setInterval(()=>{const p=document.getElementById('bagP');if(p&&p.classList.contains('open'))bagPlace1330();},400);

/* ---- 출석 보상: '🍎×1'을 한 덩어리로 ---- */
{const g=document.getElementById('attGrid');if(g){let busy=0;new MutationObserver(()=>{if(busy)return;busy=1;
  for(const d of g.children){if(d.querySelector('.nw1330'))continue;const b=d.querySelector('b');let n=b?b.nextSibling:null;const parts=[];while(n){parts.push(n);n=n.nextSibling;}
    for(const t of parts){if(t.nodeType!==3||!t.textContent.trim())continue;const f=document.createDocumentFragment();t.textContent.split(/(\s+)/).forEach(s=>{if(!s)return;if(/^\s+$/.test(s)){f.appendChild(document.createTextNode(' '));return;}const sp=document.createElement('span');sp.className='nw1330';sp.textContent=s;f.appendChild(sp);});t.replaceWith(f);}}
  busy=0;}).observe(g,{childList:true});}}

/* ---- 업적·상점 설명: ' · 10/15', ' ×1.3'이 줄 맨 앞으로 떨어지지 않게 ---- */
function glue1330(root){if(!root)return;const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const ns=[];while((n=tw.nextNode()))if(/ [·×]/.test(n.textContent))ns.push(n);
  for(const t of ns)t.textContent=t.textContent.replace(/ ([·×])/g,'\u00a0$1');}
for(const id of ['achO','shop']){const el=document.getElementById(id);if(!el)continue;let busy=0;new MutationObserver(()=>{if(busy)return;busy=1;glue1330(el);busy=0;}).observe(el,{childList:true,subtree:true});}

/* ---- 사람(NPC) 새 모습 ---- */
const NPC1330={
  grandma:{hair:'bun',brow:1,prop:'basket',blush:1},
  woodcutter:{hair:'short',beard:1,prop:'axe',belt:1},
  doctor:{hair:'pony',prop:'magnifier',coat:0xffffff},
  kid:{hair:'short',prop:'net',blush:1,pack:0x3aa0e0},
  guide:{hair:'short',prop:'map',pack:0x8a6a3a,belt:1},
  fisher:{hair:'long',prop:'rod',blush:1},
  ranger:{hair:'short',mous:1,prop:'binoc',badge:1,belt:1},
  stargazer:{hair:'long',prop:'scope',blush:1},
  photographer:{hair:'pony',prop:'camera'},
  safari:{hair:'short',prop:'binoc',belt:1},
  rancher:{hair:'short',mous:1,prop:'lasso',belt:1},
  painter:{hair:'long',prop:'palette',easel:1,blush:1},
  collector:{hair:'short',beard:1,prop:'case',pack:0x5a4a6a}};
const shade1330=(c,k)=>{const r=Math.min(255,Math.max(0,((c>>16)&255)*k))|0,g=Math.min(255,Math.max(0,((c>>8)&255)*k))|0,b=Math.min(255,Math.max(0,(c&255)*k))|0;return (r<<16)|(g<<8)|b;};
function personMesh1330(d){const L=d.lk,S=NPC1330[d.id]||{hair:'short'},s=L.h/1.7,kid=!!d.kid,g=new T.Group(),M=(c,o)=>mStd(Object.assign({color:c,roughness:.75},o||{}));
  const skin=M(L.skin),shirt=M(L.shirt),pants=M(L.pants),hair=M(L.hair,{roughness:.9}),shoe=M(shade1330(L.pants,0.45)),dark=pmat('npc1330dk',()=>mStd({color:0x2a2018,roughness:.7}));
  const add=(geo,mat,x,y,z,par)=>{const m=new T.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);(par||g).add(m);return m;};
  /* 다리·신발 */
  const leg=x=>{const p=new T.Group();p.position.set(x*s,0.84*s,0);g.add(p);
    add(new T.CapsuleGeometry(0.078*s,0.62*s,4,10).translate(0,-0.39*s,0),pants,0,0,0,p);
    const f=add(new T.SphereGeometry(0.085*s,12,8),shoe,0,-0.8*s,0.05*s,p);f.scale.set(1.05,0.62,1.6);return p;};
  const legL=leg(-0.1),legR=leg(0.1);
  /* 몸통: 둥근 몸통 + 깃 + 허리띠 */
  const tor=add(new T.CapsuleGeometry(0.185*s,0.34*s,6,14),shirt,0,1.14*s,0);tor.scale.z=0.74;
  const col=add(new T.TorusGeometry(0.095*s,0.03*s,6,16),M(shade1330(L.shirt,1.25)),0,1.41*s,0.01*s);col.rotation.x=Math.PI/2;
  if(S.belt){const b=add(new T.CylinderGeometry(0.19*s,0.19*s,0.05*s,16),pmat('npc1330belt',()=>mStd({color:0x4a3020,roughness:.6})),0,0.9*s,0);b.scale.z=0.76;
    add(new T.BoxGeometry(0.06*s,0.05*s,0.02*s),pmat('npc1330bk',()=>mStd({color:0xd8b040,metalness:.6,roughness:.3})),0,0.9*s,0.15*s);}
  else{const hip=add(new T.CylinderGeometry(0.19*s,0.17*s,0.12*s,16),pants,0,0.88*s,0);hip.scale.z=0.76;}
  if(S.coat){const cm=M(S.coat);for(const sx of[-1,1]){const fl=add(new T.BoxGeometry(0.15*s,0.5*s,0.02*s),cm,sx*0.1*s,0.86*s,0.15*s);fl.rotation.z=sx*0.06;}
    add(new T.BoxGeometry(0.4*s,0.5*s,0.02*s),cm,0,0.86*s,-0.15*s);}
  if(S.badge){const st=add(new T.CylinderGeometry(0.035*s,0.035*s,0.01*s,5),pmat('npc1330gold',()=>mStd({color:0xf0c030,metalness:.7,roughness:.3})),-0.09*s,1.25*s,0.145*s);st.rotation.x=Math.PI/2;}
  /* 어깨·팔·손 */
  const arm=x=>{const p=new T.Group();p.position.set(x*s,1.36*s,0);g.add(p);add(new T.SphereGeometry(0.07*s,10,8),shirt,0,0,0,p);
    add(new T.CapsuleGeometry(0.055*s,0.42*s,4,10).translate(0,-0.27*s,0),shirt,0,0,0,p);
    const hd=add(new T.SphereGeometry(0.062*s,10,8),skin,0,-0.56*s,0.01*s,p);hd.scale.set(0.9,1.05,0.8);return p;};
  const armL=arm(-0.245),armR=arm(0.245);
  /* 목·머리 */
  add(new T.CylinderGeometry(0.05*s,0.058*s,0.1*s,10),skin,0,1.46*s,0);
  const hr=(kid?0.205:0.172)*s,head=new T.Group();head.position.y=1.47*s+hr*0.95;g.add(head);
  const hm=add(new T.SphereGeometry(hr,24,18),skin,0,0,0,head);hm.scale.set(1,0.98,0.96);
  for(const sx of[-1,1]){const ea=add(new T.SphereGeometry(hr*0.2,10,8),skin,sx*hr*0.97,-hr*0.02,0,head);ea.scale.set(0.5,1,0.8);}
  /* 눈: 흰자 + 눈동자 + 반짝임 (깜빡임용 그룹) */
  const eW=pmat('npc1330ew',()=>new T.MeshBasicMaterial({color:0xffffff})),eI=pmat('npc1330ei',()=>new T.MeshBasicMaterial({color:0x2a1c14})),eH=pmat('npc1330eh',()=>new T.MeshBasicMaterial({color:0xffffff}));
  const eyes=[];for(const sx of[-1,1]){const eg=new T.Group();eg.position.set(sx*hr*0.34,hr*0.08,hr*0.86);head.add(eg);
    const w=add(new T.SphereGeometry(hr*(kid?0.2:0.17),14,10),eW,0,0,0,eg);w.scale.set(0.85,1,0.45);
    const ir=add(new T.SphereGeometry(hr*(kid?0.135:0.115),12,10),eI,0,-hr*0.01,hr*0.06,eg);ir.scale.set(0.9,1,0.5);
    add(new T.SphereGeometry(hr*0.04,8,6),eH,hr*0.035,hr*0.045,hr*0.12,eg);eyes.push(eg);
    /* 눈썹 */
    const br=add(new T.BoxGeometry(hr*0.26,hr*0.055,hr*0.05),S.brow?pmat('npc1330wb',()=>mStd({color:0xd8d8d8})):hair,sx*hr*0.34,hr*0.36,hr*0.86,head);br.rotation.z=-sx*0.12;}
  add(new T.SphereGeometry(hr*0.11,10,8),skin,0,-hr*0.1,hr*0.99,head).scale.set(1,0.8,0.9);
  /* 웃는 입 */
  const mo=add(new T.TorusGeometry(hr*0.2,hr*0.035,6,16,Math.PI),pmat('npc1330mo',()=>new T.MeshBasicMaterial({color:0x8a2a2a})),0,-hr*0.3,hr*0.9,head);mo.rotation.z=Math.PI;mo.rotation.x=-0.25;
  if(S.blush||kid){const bm=pmat('npc1330bl',()=>new T.MeshBasicMaterial({color:0xff8a8a,transparent:true,opacity:.45,depthWrite:false}));for(const sx of[-1,1]){const c=add(new T.CircleGeometry(hr*0.13,14),bm,sx*hr*0.56,-hr*0.2,hr*0.8,head);c.rotation.y=sx*0.55;}}
  /* 머리카락 */
  const cap=add(new T.SphereGeometry(hr*1.06,20,12,0,Math.PI*2,0,Math.PI*0.5),hair,0,hr*0.02,-hr*0.03,head);cap.rotation.x=-0.28;
  const bang=add(new T.SphereGeometry(hr*1.05,18,8,-Math.PI*0.9,Math.PI*0.8,Math.PI*0.18,Math.PI*0.2),hair,0,hr*0.05,0,head);bang.rotation.y=Math.PI;
  if(S.hair==='bun'){add(new T.SphereGeometry(hr*0.45,12,10),hair,0,hr*0.55,-hr*0.8,head);}
  else if(S.hair==='long'){const bk=add(new T.CapsuleGeometry(hr*0.62,hr*0.9,4,12),hair,0,-hr*0.45,-hr*0.45,head);bk.scale.set(1.25,1,0.55);}
  else if(S.hair==='pony'){const pt=add(new T.CapsuleGeometry(hr*0.2,hr*0.7,4,10),hair,0,-hr*0.25,-hr*1.05,head);pt.rotation.x=0.35;add(new T.SphereGeometry(hr*0.16,8,6),M(0xe04a6a),0,hr*0.22,-hr*0.98,head);}
  if(S.beard){const bd=add(new T.SphereGeometry(hr*0.5,14,10,0,Math.PI*2,Math.PI*0.5,Math.PI*0.5),hair,0,-hr*0.44,hr*0.5,head);bd.scale.set(1.15,0.9,0.75);S.mous=1;}
  if(S.mous){const ms=add(new T.CapsuleGeometry(hr*0.06,hr*0.34,4,8),hair,0,-hr*0.2,hr*0.97,head);ms.rotation.z=Math.PI/2;}
  /* 모자 */
  const hat=L.hat;
  if(hat==='straw'||hat==='safari'||hat==='cowboy'){const c=hat==='straw'?0xe0c070:hat==='safari'?0xc8b080:0x7a4a2a,hm2=M(c);const brr=add(new T.CylinderGeometry(hr*(hat==='straw'?2.0:1.7),hr*(hat==='straw'?2.0:1.7),hr*0.08,24),hm2,0,hr*0.6,0,head);if(hat==='cowboy')brr.scale.z=0.82;
    add(new T.CylinderGeometry(hr*0.88,hr*1.04,hr*0.66,18),hm2,0,hr*0.94,0,head);add(new T.CylinderGeometry(hr*1.05,hr*1.05,hr*0.14,18),M(hat==='straw'?0xc83a2a:0x3a2a1a),0,hr*0.7,0,head);}
  else if(hat==='cap'){const cm=M(0xd03a2a);add(new T.SphereGeometry(hr*1.1,16,8,0,Math.PI*2,0,Math.PI*0.5),cm,0,hr*0.14,0,head);const v=add(new T.CylinderGeometry(hr*0.7,hr*0.7,hr*0.06,16,1,false,-Math.PI/2,Math.PI),cm,0,hr*0.2,hr*0.75,head);v.rotation.y=Math.PI/2;}
  else if(hat==='beanie'){add(new T.SphereGeometry(hr*1.12,16,8,0,Math.PI*2,0,Math.PI*0.55),M(0x3a8ac8),0,hr*0.12,0,head);add(new T.SphereGeometry(hr*0.2,10,8),M(0xffffff),0,hr*1.22,0,head);}
  else if(hat==='scarf'){add(new T.SphereGeometry(hr*1.13,16,8,0,Math.PI*2,0,Math.PI*0.6),M(0xe0503a),0,hr*0.05,0,head);}
  else if(hat==='glasses'){const gm=pmat('npcGl',()=>mStd({color:0x222222,metalness:.5,roughness:.3}));for(const sx of[-1,1]){add(new T.TorusGeometry(hr*0.22,hr*0.03,6,16),gm,sx*hr*0.34,hr*0.08,hr*0.95,head);}add(new T.BoxGeometry(hr*0.2,hr*0.03,hr*0.03),gm,0,hr*0.1,hr*0.98,head);}
  /* 배낭 */
  if(S.pack){const pk=add(new T.BoxGeometry(0.3*s,0.36*s,0.14*s),M(S.pack),0,1.12*s,-0.19*s);add(new T.BoxGeometry(0.24*s,0.1*s,0.05*s),M(shade1330(S.pack,0.8)),0,1.0*s,-0.28*s);pk.rotation.x=-0.05;}
  /* 직업 소품: 왼손(armL)에 들거나 땅에 세워요 */
  const hand=new T.Group();hand.position.set(0,-0.57*s,0.04*s);armL.add(hand);const wood=pmat('npc1330wd',()=>mStd({color:0x8a5a30,roughness:.8})),metal=pmat('npc1330mt',()=>mStd({color:0xb8c0c8,metalness:.7,roughness:.3}));
  const pr=S.prop;let anim=null;
  if(pr==='axe'){add(new T.CylinderGeometry(0.018*s,0.022*s,0.62*s,8),wood,0,0.1*s,0,hand).rotation.x=0.1;add(new T.BoxGeometry(0.03*s,0.12*s,0.16*s),metal,0,0.38*s,0.07*s,hand);}
  else if(pr==='magnifier'){add(new T.CylinderGeometry(0.014*s,0.014*s,0.16*s,8),dark,0,0.06*s,0,hand);const r=add(new T.TorusGeometry(0.06*s,0.012*s,6,16),metal,0,0.2*s,0,hand);r.rotation.y=Math.PI/2;
    add(new T.CircleGeometry(0.056*s,16),pmat('npc1330gl',()=>new T.MeshBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false})),0,0.2*s,0,hand).rotation.y=Math.PI/2;}
  else if(pr==='net'){add(new T.CylinderGeometry(0.012*s,0.012*s,0.8*s,8),wood,0,0.3*s,0,hand);const r=add(new T.TorusGeometry(0.11*s,0.01*s,6,18),pmat('npc1330nr',()=>mStd({color:0x3a8a3a})),0,0.8*s,0,hand);r.rotation.y=Math.PI/2;
    const n=add(new T.ConeGeometry(0.11*s,0.2*s,12,1,true),pmat('npc1330nt',()=>mStd({color:0xffffff,transparent:true,opacity:.55,side:T.DoubleSide})),0,0.8*s,-0.1*s,hand);n.rotation.x=-Math.PI/2;}
  else if(pr==='rod'){const rod=new T.Group();hand.add(rod);rod.rotation.x=-0.9;add(new T.CylinderGeometry(0.008*s,0.016*s,1.5*s,6).translate(0,0.75*s,0),pmat('npc1330rd',()=>mStd({color:0x3a3a3a})),0,0,0,rod);
    add(new T.CylinderGeometry(0.03*s,0.03*s,0.04*s,10),metal,0,0.18*s,0.03*s,rod).rotation.z=Math.PI/2;anim={k:'rod',o:rod};}
  else if(pr==='map'){const m=add(new T.BoxGeometry(0.22*s,0.16*s,0.006*s),pmat('npc1330mp',()=>mStd({color:0xf0e0b0})),0,0.02*s,0.06*s,hand);m.rotation.x=-0.5;add(new T.CylinderGeometry(0.012*s,0.012*s,0.24*s,8),pmat('npc1330mr',()=>mStd({color:0xc84a2a})),0,0.1*s,0.02*s,hand).rotation.z=Math.PI/2;}
  else if(pr==='camera'){const cg=new T.Group();cg.position.set(0,1.2*s,0.17*s);g.add(cg);add(new T.BoxGeometry(0.16*s,0.1*s,0.08*s),dark,0,0,0,cg);const l=add(new T.CylinderGeometry(0.035*s,0.04*s,0.07*s,12),metal,0,0,0.07*s,cg);l.rotation.x=Math.PI/2;
    add(new T.TorusGeometry(0.15*s,0.008*s,4,20,Math.PI),dark,0,0.12*s,-0.08*s,cg);anim={k:'camera',o:cg};}
  else if(pr==='binoc'){const bg=new T.Group();bg.position.set(0,1.22*s,0.16*s);g.add(bg);for(const sx of[-1,1]){const c=add(new T.CylinderGeometry(0.028*s,0.032*s,0.1*s,10),dark,sx*0.035*s,0,0,bg);c.rotation.x=Math.PI/2;}add(new T.TorusGeometry(0.14*s,0.007*s,4,20,Math.PI),dark,0,0.13*s,-0.08*s,bg);}
  else if(pr==='lasso'){const r=add(new T.TorusGeometry(0.12*s,0.018*s,6,20),pmat('npc1330ls',()=>mStd({color:0xc8a060})),0,0,0.02*s,hand);r.rotation.y=Math.PI/2;add(new T.TorusGeometry(0.09*s,0.018*s,6,18),pmat('npc1330ls',()=>mStd({color:0xc8a060})),0.02*s,0,0.02*s,hand).rotation.y=Math.PI/2;}
  else if(pr==='palette'){const pa=add(new T.CylinderGeometry(0.13*s,0.13*s,0.012*s,18),pmat('npc1330pa',()=>mStd({color:0xd8b080})),0,0.02*s,0.08*s,hand);pa.rotation.x=Math.PI/2;pa.scale.x=1.2;
    [0xe03a3a,0x3a8ae0,0xf0d030,0x3ac04a].forEach((c,i)=>add(new T.SphereGeometry(0.022*s,8,6),M(c),Math.cos(i*1.2)*0.08*s,0.02*s+Math.sin(i*1.2)*0.06*s,0.09*s,hand));}
  else if(pr==='basket'){const bk=add(new T.CylinderGeometry(0.12*s,0.09*s,0.12*s,14,1,true),pmat('npc1330bs',()=>mStd({color:0xc89a50,side:T.DoubleSide})),0,-0.04*s,0.05*s,hand);add(new T.TorusGeometry(0.1*s,0.01*s,6,16,Math.PI),pmat('npc1330bs',()=>mStd({color:0xc89a50,side:T.DoubleSide})),0,0.04*s,0.05*s,hand);
    [0xe04a3a,0x7ac04a,0xf0a030].forEach((c,i)=>add(new T.SphereGeometry(0.035*s,8,6),M(c),(i-1)*0.06*s,0.02*s,0.05*s,hand));}
  else if(pr==='case'){add(new T.BoxGeometry(0.3*s,0.22*s,0.09*s),pmat('npc1330cs',()=>mStd({color:0x7a4a2a,roughness:.6})),0,-0.12*s,0.02*s,hand);add(new T.TorusGeometry(0.04*s,0.01*s,6,12,Math.PI),dark,0,0,0.02*s,hand);}
  else if(pr==='scope'){const sg=new T.Group();sg.position.set(0.55*s,0,0.25*s);g.add(sg);for(let i=0;i<3;i++){const a=i*2.09;const lg=add(new T.CylinderGeometry(0.012*s,0.012*s,0.95*s,6),dark,Math.sin(a)*0.15*s,0.45*s,Math.cos(a)*0.15*s,sg);lg.rotation.set(Math.cos(a)*0.17,0,-Math.sin(a)*0.17);}
    const tb=add(new T.CylinderGeometry(0.045*s,0.06*s,0.6*s,12),pmat('npc1330sc',()=>mStd({color:0xe8e8f0,metalness:.4,roughness:.4})),0,1.0*s,0,sg);tb.rotation.x=-1.0;anim={k:'scope',o:sg};}
  if(S.easel){const eg=new T.Group();eg.position.set(-0.6*s,0,0.35*s);eg.rotation.y=0.5;g.add(eg);for(const sx of[-1,1])add(new T.CylinderGeometry(0.014*s,0.014*s,1.3*s,6),wood,sx*0.18*s,0.62*s,0,eg).rotation.z=sx*0.12;
    const cv=add(new T.BoxGeometry(0.46*s,0.36*s,0.02*s),pmat('npc1330cv',()=>mStd({color:0xfaf6ee})),0,0.95*s,0.03*s,eg);cv.rotation.x=-0.12;
    [[0xe0a030,-0.1,0.05],[0x3a9ae0,0.08,-0.02],[0xc83a3a,0,0.1]].forEach(([c,x,y])=>add(new T.CircleGeometry(0.07*s,12),M(c),x*s,0.95*s+y*s,0.045*s,eg).rotation.x=-0.12);}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;}});
  return {g,legL,legR,armL,armR,head,s,eyes,tor,anim,blink:R(1,4),bl:0,v:1330};}
personMesh=personMesh1330;
/* 이미 만들어 둔 사람은 새 모습으로 다시 만들어요 */
function npcRebuild1330(){try{for(const e of NPC.list)scene.remove(e.o.root);NPC.list.length=0;for(const k in NPC.built)delete NPC.built[k];npcRefresh(true);V1330.npcBuilt++;}catch(e){console.warn('npc1330',e);}}
npcRebuild1330();
{const _nf1330=npcFrame;npcFrame=function(dt){_nf1330(dt);
  for(const e of NPC.list){const P=e.o&&e.o.P;if(!P||P.v!==1330)continue;
    /* 깜빡임 */
    if((P.blink-=dt)<0){P.bl=0.13;P.blink=R(2,5);}if(P.bl>0){P.bl-=dt;const k=P.bl>0?0.12:1;for(const ey of P.eyes)ey.scale.y=k;}
    /* 숨쉬기 */
    const br=1+Math.sin(now*2.1+e.d.lk.h*5)*0.012;P.tor.scale.set(br,br,0.74*br);
    const walking=Math.abs(P.legL.rotation.x)>0.05;
    /* 말할 때 끄덕끄덕 */
    P.head.rotation.x=e.talk>0?Math.sin(now*6)*0.08:(P.anim&&P.anim.k==='scope'&&isNight?-0.35:0);
    if(!walking&&e.talk<=0&&P.anim){const a=P.anim;
      if(a.k==='rod')a.o.rotation.x=-0.9+Math.sin(now*1.4)*0.08;
      else if(a.k==='camera'){const ph=(now*0.35+e.d.lk.h)%1;const up=ph<0.15?Math.sin(ph/0.15*Math.PI):0;a.o.position.y=P.s*(1.2+up*0.28);a.o.position.z=P.s*(0.17+up*0.06);}
      else if(a.k==='scope')a.o.rotation.y=Math.sin(now*0.3)*0.15;}
    if(e.d.id==='painter'&&!walking&&e.talk<=0){P.armR.rotation.x=-0.9+Math.sin(now*3)*0.25;P.armR.rotation.z=-0.2+Math.cos(now*3)*0.12;}}};}

/* ---- 말: 계절·날씨·밤낮·진행에 맞는 인사 ---- */
const NPCX1330={
  grandma:['우리 꼬마 채집왕, 밥은 먹고 다니니?','할머니 어릴 땐 이 마당에 반딧불이가 가득했단다.'],
  woodcutter:['장작 패다 보면 나무 속에서 굼벵이가 나오기도 하지.','오래된 참나무는 벌레들의 아파트란다.'],
  doctor:['관찰 일기를 쓰면 같은 친구도 새롭게 보여!','더듬이 모양만 봐도 어떤 곤충인지 알 수 있어.'],
  kid:['나 어제 메뚜기 엄청 큰 거 봤다!','우리 누가 더 많이 잡나 시합할래?'],
  guide:['정글에선 위도 보고 아래도 봐야 해.','큰 잎 뒤에 숨은 친구가 많아.'],
  fisher:['물고기는 그늘진 물가를 좋아해.','물결이 동그랗게 퍼지는 곳을 잘 봐.'],
  ranger:['사막 친구들은 해가 지면 바빠져.','물 꼭 챙겨 다니는 거 잊지 마.'],
  stargazer:['별이 잘 보이는 밤엔 밤 친구들도 많이 나와.','저 밝은 별 보여? 저게 금성이야.'],
  photographer:['좋은 사진은 기다림에서 나와.','동물 눈높이로 앉아서 보면 더 잘 보여.'],
  safari:['초원 친구들은 물웅덩이에 모여.','멀리서 지켜보는 게 진짜 사파리야.'],
  rancher:['양들이 오늘따라 말을 안 듣는군.','울타리 밑 굴은 웜뱃 짓일 거야.'],
  painter:['이 하늘 색, 꼭 그림에 담고 싶어.','네가 잡은 친구도 그려 줄까?'],
  collector:['진짜 귀한 건 남들이 안 가는 곳에 있지.','오늘은 어떤 보물을 찾았나?']};
function npcHi1330(d,m){const L=[];const kid=!!d.kid,ssn=typeof ssnCur==='function'?(ssnCur()||{}).k:'summer',wx=WX&&WX.id,n=dexCount();
  let base=(d.hi||[]).slice();if(ssn!=='summer')base=base.filter(t=>!/더운|더워|덥|시원한/.test(t));L.push(...base,...(NPCX1330[d.id]||[]));
  if(isNight)L.push(kid?'우와, 밤에도 채집해? 나도 데려가!':'이 밤에 채집하러 나왔구나. 발밑 조심하렴.');
  if(wx==='rain'||wx==='storm')L.push(kid?'비 오니까 개구리 엄청 많아!':'비 오는 날엔 달팽이랑 개구리가 신나지.');
  else if(wx==='fog')L.push('안개가 짙네. 멀리 가지 말고 가까이서 찾아봐.');
  else if(wx==='moon')L.push('보름달이 밝구나. 오늘 밤엔 귀한 친구를 만날지도 몰라.');
  if(ssn==='winter')L.push(kid?'손 시려! 그래도 채집은 재밌어!':'손 시렵지? 장갑 꼭 끼고 다니렴.','겨울에도 숨어 있는 친구들이 있어. 나무껍질 밑을 봐.');
  else if(ssn==='autumn')L.push('낙엽 밑이 벌레들 겨울 준비하는 곳이야.','가을밤엔 귀뚜라미 소리가 참 좋지.');
  else if(ssn==='spring')L.push('봄이 오니 나비들이 날아다니네.','새싹 옆을 잘 보면 작은 친구들이 있어.');
  else L.push(kid?'여름방학 최고!':'더운 날엔 그늘에서 쉬어 가렴.');
  if(n>=10)L.push(kid?`도감 ${n}종이야? 우와, 나보다 많다!`:`벌써 도감에 ${n}종이나 모았다며? 대단하구나!`);
  if(m&&m.n>=5)L.push(kid?'또 왔네! 우리 이제 단짝이야!':'또 왔구나! 이제 우리 단골이네.');
  return pick(L);}
{const _nv1330=npcView;npcView=function(mode,extra){_nv1330(mode,extra);try{const e=npcCur;if(!e)return;const d=e.d,m=save.home.met[d.id],t=$('#npcT');
    const scared=e.scare>0||e.cool>4;if(scared||(mode!=='main'&&mode!=='first'))return;
    const old=t.innerHTML,hi=npcHi1330(d,m);
    if(mode==='main'){const q=old.indexOf('<div class="npcQ">');t.innerHTML=hi+(q>=0?old.slice(q):'');}
    else{const sm=old.indexOf('<br><small>');t.innerHTML=hi+(sm>=0?old.slice(sm):'');}
    const f=$('#npcF');f.classList.add('c1330');const c=d.lk.shirt;f.style.background=`#${shade1330(c,1.15).toString(16).padStart(6,'0')}55`;}catch(err){console.warn('npcView1330',err);}};}

if(window.__dbg)Object.assign(window.__dbg,{V1330,bagPlace1330,personMesh1330,npcRebuild1330,npcHi1330,NPC1330});
