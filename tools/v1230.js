/* ================= v1.23 연출 일관성 (ROADMAP D6, docs/DESIGN.md 11장) =================
   - 잡았다 카드의 3D 배경이 잡은 곳을 따라가요. 예전에는 집 안·땅속·물속·이상 공간에서 잡아도 밖의 들판·연못 그림이 나왔어요.
     집 안(벽지·창문·나무 바닥), 땅속(흙 층·뿌리·돌), 물속(푸른 물빛·빛줄기·물풀·거품), 이상 공간(보라 하늘·별·수정)을
     그림 파일 없이 캔버스로 그려요(APK 크기 그대로).
   - 장소 표시: 잡았다 카드 3D 화면 왼쪽 위와 도감 자세히 보기에 도감 탭과 같은 아이콘으로 장소를 보여 줘요(🏠 ⛏️ 🤿 🌀, 밖은 🌿·💧).
   - 도감 자세히 보기: 그림 테두리를 잡았다 카드와 같은 등급 색으로. 집·땅속·물속·이상 친구를 누르면 '사는 곳'에서 오류가 나서
     자세히 보기가 안 열리던 것을 고쳐요.
   - 업적 달성 알림(🏆)은 희귀종을 잡았을 때와 같은 금색 축하 모양으로 보여요(자리는 v1.22 빈자리 찾기 그대로).
   - 저장 데이터는 건드리지 않아요(화면 연출만).
*/
const D6={place:'field',tex:{},pts:null,last:null,n:0};
const PLACE1230={
  field:{i:'🌿',n:null},water:{i:'💧',n:null},
  home:{i:'🏠',n:'집 안',head:'집 안에서 잡았다!',tint:0xfff0dc,pu:[1.04,0.98,0.9]},
  under:{i:'⛏️',n:'땅속',head:'땅속에서 찾았다!',tint:0xe9dccb,pu:[0.96,0.9,0.84]},
  deep:{i:'🤿',n:'물속',head:'물속에서 잡았다!',tint:0xa9d4ee,pu:[0.84,0.96,1.08]},
  rift:{i:'🌀',n:'이상 공간',head:'이상 생물을 만났어요!',tint:0xe8dcff,pu:[1.0,0.9,1.1]}};
document.head.insertAdjacentHTML('beforeend',`<style id="d6s1230">
#catch .pvw .plc,#dd .plc{position:absolute;left:10px;top:10px;z-index:3;display:inline-flex;align-items:center;gap:4px;max-width:calc(100% - 20px);
  font:15px/1.2 var(--f-btn,'Jua'),sans-serif;color:#fff;background:#163020b8;border-radius:var(--r-pill,999px);padding:4px 11px;pointer-events:none;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 2px 6px #0003}
#catch .pvw .plc[data-k=home]{background:#8a5a2ad0}#catch .pvw .plc[data-k=under]{background:#5a3e26d8}
#catch .pvw .plc[data-k=deep]{background:#0d4b6ed8}#catch .pvw .plc[data-k=rift]{background:#5a2a9ad8}
#dd .ddImgW{position:relative;align-self:center;display:flex;justify-content:center;max-width:100%;flex:none}
#dd .ddImgW #ddImg{border-radius:18px;background:var(--tbg,#f6faf3);box-shadow:inset 0 0 0 3px var(--tc,#ffd27a);outline:3px solid var(--tc,#ffd27a);outline-offset:-3px}
#dd .ddImgW.rare #ddImg{outline-color:var(--tc,#ffd27a);box-shadow:0 0 18px rgba(255,214,90,.55)}
#dd .plc{position:absolute;left:10px;top:10px}
#toast.cele{background:linear-gradient(135deg,#6a4300f2,#a87000f2);box-shadow:0 0 0 2px #ffd76a,0 0 20px #ffd76a99;color:#fff8e0}
#toast.cele::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:linear-gradient(110deg,transparent 30%,#fff6 45%,transparent 60%) no-repeat;background-size:250% 100%;animation:cele1230 1.6s ease-out 2}
@keyframes cele1230{from{background-position:120% 0}to{background-position:-120% 0}}
</style>`);
/* ---- 장소 판단 ---- */
function place1230(o){const sp=o&&o.sp||{};
  /* 도감 장소(sp.reg)가 먼저: 땅속·물속 친구 일부는 다른 종을 본떠 만들어서 deep/under 같은 표시가 섞여 있어요 */
  if(sp.reg==='rift'||sp.reg==='deep'||sp.reg==='under'||sp.reg==='home')return sp.reg;
  try{if(sp.rift||(typeof ANOM!=='undefined'&&ANOM.on))return 'rift';}catch(e){}
  try{if(typeof SW!=='undefined'&&SW.under===true)return 'deep';}catch(e){}
  try{if(typeof HOME!=='undefined'&&HOME.on)return 'home';}catch(e){}
  return sp.mode==='swim'?'water':'field';}
function placeLabel1230(k){const P=PLACE1230[k];if(P.n)return P.i+' '+P.n;
  let n=(REG&&REGIONS[REG.id]&&REGIONS[REG.id].name)||'';try{if(ZN.k>0&&ZN.Z&&ZN.Z.n)n+=' · '+ZN.Z.n;}catch(e){}
  return P.i+' '+(n||'들판')+(k==='water'?' 물가':'');}
/* ---- 캔버스 그림(한 번 그려서 계속 써요) ---- */
function d6Tex(key,w,h,draw,rep){if(D6.tex[key])return D6.tex[key];const t=canvasTex(w,h,draw);if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;}t.anisotropy=4;t.userData.asp=w/h;D6.tex[key]=t;return t;}
function rnd1230(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function d6Back(k){const night=isNight&&(k==='home');return d6Tex('b_'+k+(night?'_n':''),1024,512,(g,W,H)=>{const r=rnd1230(k.length*977+(night?7:0));
  if(k==='home'){g.fillStyle='#f3e4c8';g.fillRect(0,0,W,H);g.fillStyle='#e9d6b4';for(let x=0;x<W;x+=36)g.fillRect(x,0,14,H*0.66);
    g.fillStyle='#ead9b8';for(let x=18;x<W;x+=72)for(let y=30;y<H*0.62;y+=60){g.beginPath();g.arc(x,y,5,0,7);g.fill();}
    /* 창문 */const wx=W*0.18,wy=H*0.14,ww=W*0.3,wh=H*0.36;g.fillStyle='#8a5a2a';g.fillRect(wx-12,wy-12,ww+24,wh+24);
    const sky=g.createLinearGradient(0,wy,0,wy+wh);if(night){sky.addColorStop(0,'#1a2550');sky.addColorStop(1,'#3a4a7a');}else{sky.addColorStop(0,'#7cc4f0');sky.addColorStop(1,'#d6ecf7');}
    g.fillStyle=sky;g.fillRect(wx,wy,ww,wh);if(night){g.fillStyle='#fff6c8';g.beginPath();g.arc(wx+ww*0.7,wy+wh*0.3,16,0,7);g.fill();}else{g.fillStyle='#8cc95a';g.fillRect(wx,wy+wh*0.72,ww,wh*0.28);}
    g.fillStyle='#8a5a2a';g.fillRect(wx+ww/2-5,wy,10,wh);g.fillRect(wx,wy+wh/2-5,ww,10);
    g.fillStyle='#e07a7a';g.fillRect(wx-40,wy-20,36,wh+50);g.fillRect(wx+ww+4,wy-20,36,wh+50);
    /* 선반·책 */const sx=W*0.6,sy=H*0.3;g.fillStyle='#7a4a22';g.fillRect(sx,sy,W*0.3,12);
    const bc=['#c84a3a','#3a7ac8','#e0b030','#4a9a5a','#8a5ac8','#e07a2a'];let bx=sx+10;for(let i=0;i<9;i++){const bw=18+r()*16,bh=50+r()*40;g.fillStyle=bc[i%6];g.fillRect(bx,sy-bh,bw,bh);bx+=bw+3;}
    /* 아래 나무 판·걸레받이 */g.fillStyle='#b07a44';g.fillRect(0,H*0.66,W,H*0.34);g.fillStyle='#9a6634';for(let x=0;x<W;x+=128)g.fillRect(x,H*0.66,4,H*0.34);g.fillStyle='#6a4220';g.fillRect(0,H*0.66,W,10);
    if(night){g.fillStyle='rgba(255,190,110,.18)';g.fillRect(0,0,W,H);}}
  else if(k==='under'){const L=['#7a5a3a','#6a4a2e','#5a3e26','#4e3420','#3e2a1a'];for(let i=0;i<5;i++){g.fillStyle=L[i];g.beginPath();g.moveTo(0,H*i/5-10);
      for(let x=0;x<=W;x+=32)g.lineTo(x,H*i/5-10+Math.sin(x*0.012+i*2)*12+r()*6);g.lineTo(W,H);g.lineTo(0,H);g.fill();}
    for(let i=0;i<60;i++){const x=r()*W,y=H*0.15+r()*H*0.85,rr=4+r()*16;g.fillStyle=`hsl(30,${8+r()*10}%,${42+r()*22}%)`;g.beginPath();g.ellipse(x,y,rr,rr*0.7,r()*3,0,7);g.fill();}
    g.strokeStyle='#a07850';g.lineCap='round';for(let i=0;i<9;i++){let x=r()*W,y=0;g.lineWidth=3+r()*5;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){x+=(r()-0.5)*80;y+=30+r()*40;g.lineTo(x,y);}g.stroke();}
    const lg=g.createRadialGradient(W*0.5,-40,10,W*0.5,-40,H*0.9);lg.addColorStop(0,'rgba(255,230,170,.45)');lg.addColorStop(1,'rgba(255,230,170,0)');g.fillStyle=lg;g.fillRect(0,0,W,H);}
  else if(k==='deep'){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#3aa6c8');gr.addColorStop(0.45,'#13648a');gr.addColorStop(1,'#062a44');g.fillStyle=gr;g.fillRect(0,0,W,H);
    g.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const x=r()*W,w=30+r()*70;const lg=g.createLinearGradient(0,0,0,H*0.9);lg.addColorStop(0,'rgba(200,240,255,.22)');lg.addColorStop(1,'rgba(200,240,255,0)');
      g.fillStyle=lg;g.beginPath();g.moveTo(x,0);g.lineTo(x+w,0);g.lineTo(x+w*2.2+80,H);g.lineTo(x+w*1.2+80,H);g.fill();}
    g.globalCompositeOperation='source-over';g.strokeStyle='rgba(220,250,255,.55)';g.lineWidth=2;for(let i=0;i<40;i++){const x=r()*W,y=r()*H,rr=2+r()*7;g.beginPath();g.arc(x,y,rr,0,7);g.stroke();}
    g.fillStyle='#0a3a3a';for(let i=0;i<14;i++){const x=r()*W;let y=H;g.beginPath();g.moveTo(x,H);for(let j=0;j<8;j++){y-=16+r()*14;g.lineTo(x+Math.sin(j*0.9+i)*12,y);}g.lineTo(x+10,H);g.fill();}}
  else if(k==='rift'){const gr=g.createRadialGradient(W*0.5,H*0.45,10,W*0.5,H*0.45,W*0.6);gr.addColorStop(0,'#c070ff');gr.addColorStop(0.35,'#5a2aa0');gr.addColorStop(0.75,'#22104a');gr.addColorStop(1,'#0e0828');g.fillStyle=gr;g.fillRect(0,0,W,H);
    g.globalCompositeOperation='lighter';for(let i=0;i<5;i++){g.strokeStyle=`rgba(${i%2?'90,230,255':'255,120,220'},.35)`;g.lineWidth=6+i*3;g.beginPath();g.ellipse(W*0.5,H*0.45,90+i*70,40+i*30,i*0.4,0,7);g.stroke();}
    for(let i=0;i<180;i++){const x=r()*W,y=r()*H,s=r()<0.1?3:1.4;g.fillStyle=`rgba(255,255,255,${0.4+r()*0.6})`;g.fillRect(x,y,s,s);}g.globalCompositeOperation='source-over';
    g.fillStyle='#1a0c3a';for(let i=0;i<8;i++){const x=i*W/8+r()*60,h=40+r()*120;g.beginPath();g.moveTo(x,H);g.lineTo(x+30,H-h);g.lineTo(x+70,H);g.fill();}}
});}
function d6Floor(k){return d6Tex('f_'+k,256,256,(g,W,H)=>{const r=rnd1230(k.length*131);
  if(k==='home'){for(let i=0;i<4;i++){g.fillStyle=['#c08a52','#b47e48','#c8935a','#ba844c'][i];g.fillRect(0,i*64,W,64);g.fillStyle='#8a5a30';g.fillRect(0,i*64,W,2);g.fillRect((i*97)%W,i*64,2,64);
      g.strokeStyle='rgba(120,70,30,.25)';g.lineWidth=1;for(let j=0;j<5;j++){g.beginPath();g.moveTo(0,i*64+8+j*11);g.bezierCurveTo(80,i*64+4+j*11+r()*6,170,i*64+12+j*11,W,i*64+8+j*11);g.stroke();}}}
  else if(k==='under'){g.fillStyle='#5a4028';g.fillRect(0,0,W,H);for(let i=0;i<500;i++){g.fillStyle=`rgba(${r()<0.5?'30,20,10':'140,110,80'},${0.2+r()*0.3})`;g.fillRect(r()*W,r()*H,2+r()*3,2+r()*3);}
    for(let i=0;i<14;i++){g.fillStyle=`hsl(30,10%,${45+r()*20}%)`;g.beginPath();g.ellipse(r()*W,r()*H,4+r()*7,3+r()*5,r()*3,0,7);g.fill();}}
  else if(k==='rift'){g.fillStyle='#24104a';g.fillRect(0,0,W,H);g.strokeStyle='rgba(120,230,255,.55)';g.lineWidth=2;for(let x=0;x<=W;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();}
    for(let y=0;y<=H;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}g.fillStyle='rgba(255,140,230,.5)';for(let i=0;i<20;i++){g.beginPath();g.arc(r()*W,r()*H,1.5+r()*2.5,0,7);g.fill();}}
},true);}
function d6Prop(name){return d6Tex('p_'+name,256,256,(g,W,H)=>{const r=rnd1230(name.length*53+name.charCodeAt(0));
  if(name==='pot'){g.fillStyle='#3f8a3a';for(let i=0;i<7;i++){g.save();g.translate(128,150);g.rotate(-1.2+i*0.4);g.beginPath();g.ellipse(0,-60,18,62,0,0,7);g.fill();g.restore();}
    g.fillStyle='#b8582a';g.beginPath();g.moveTo(80,150);g.lineTo(176,150);g.lineTo(160,250);g.lineTo(96,250);g.fill();g.fillStyle='#9a4620';g.fillRect(74,144,108,16);}
  else if(name==='box'){g.fillStyle='#c8a06a';g.fillRect(40,110,176,140);g.fillStyle='#b08850';g.fillRect(40,110,176,26);g.fillStyle='#e8d8b0';g.fillRect(118,110,20,140);}
  else if(name==='rock'){for(let i=0;i<3;i++){const x=70+i*55,y=200-i%2*20,rr=50-i*8;g.fillStyle=`hsl(30,8%,${40+i*9}%)`;g.beginPath();g.ellipse(x,y,rr,rr*0.75,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(x-rr*0.3,y-rr*0.35,rr*0.35,rr*0.2,0,0,7);g.fill();}}
  else if(name==='root'){g.strokeStyle='#8a6440';g.lineCap='round';for(let i=0;i<6;i++){let x=128,y=0;g.lineWidth=12-i*1.5;g.beginPath();g.moveTo(x,y);for(let j=0;j<7;j++){x+=(r()-0.5)*60;y+=36;g.lineTo(x,y);}g.stroke();}}
  else if(name==='mush'){for(let i=0;i<3;i++){const x=70+i*58,h=50+i%2*30;g.fillStyle='#efe4cc';g.fillRect(x-7,250-h,14,h);g.fillStyle=['#c85a3a','#d8a040','#b0603a'][i];g.beginPath();g.ellipse(x,250-h,34,20,0,Math.PI,0);g.fill();}}
  else if(name==='weed'){for(let i=0;i<6;i++){const x=40+i*35;g.strokeStyle=i%2?'#2f8a5a':'#4aa060';g.lineWidth=10;g.lineCap='round';g.beginPath();g.moveTo(x,256);for(let y=256;y>30+r()*40;y-=20)g.lineTo(x+Math.sin(y*0.05+i)*14,y);g.stroke();}}
  else if(name==='crystal'){g.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const x=60+i*45,h=110+r()*110,w=26+r()*16;const c=i%2?'90,220,255':'230,120,255';
      const lg=g.createLinearGradient(0,256-h,0,256);lg.addColorStop(0,`rgba(${c},.95)`);lg.addColorStop(1,`rgba(${c},.35)`);g.fillStyle=lg;g.beginPath();g.moveTo(x,256);g.lineTo(x-w/2,256-h*0.75);g.lineTo(x,256-h);g.lineTo(x+w/2,256-h*0.75);g.fill();}}
});}
const PROPS1230={home:['pot','box'],under:['rock','root','mush'],deep:['weed','rock'],rift:['crystal','crystal']};
function d6BB(tex,x,z,h,o={}){const m=new T.Mesh(new T.PlaneGeometry(1,1),bbMat(tex,o));m.geometry.translate(0,0.5,0);m.position.set(x,o.y||0,z);m.scale.set(h*(tex.userData.asp||1),h,1);m.userData.bb=true;m.userData.d6=1;m.renderOrder=o.ro||0;DIO.grp.add(m);return m;}
/* ---- 장소 테마 입히기 ---- */
function dioTheme1230(k){const P=PLACE1230[k],g=DIO.grp;if(!g)return;const tint=P.tint;
  /* 원경 */const back=DIO.bp&&DIO.bp.children[0];if(back&&back.material.uniforms){back.material.uniforms.map.value=d6Back(k);back.material.uniforms.uTint.value.setHex(0xffffff);back.userData.place=k;back.scale.x=10*2;}
  for(const m of g.children){if(!m.isMesh||!m.material||!m.material.uniforms)continue;const U=m.material.uniforms;
    if(m.userData.bb&&!m.userData.d6){m.visible=false;continue;}
    if(U.uRep&&U.uRep.value===3){/* 바닥 */if(k==='deep'){U.uTint.value.setHex(0x5f93b4);m.position.y=-0.9;}else{U.map.value=d6Floor(k);U.uTint.value.setHex(tint);}m.userData.place=k;}}
  if(DIO.water)DIO.water.visible=k!=='deep';if(k==='deep'&&DIO.shadow)DIO.shadow.visible=false;
  /* 중경·근경 소품 */const L=PROPS1230[k],o={tint:0xffffff},fy=k==='deep'?-0.9:0,ps=k==='home'?0.75:1;
  d6BB(d6Prop(L[0]),-1.7,-1.4,1.0*ps,{...o,y:fy});d6BB(d6Prop(L[1%L.length]),1.6,-1.6,1.1*ps,{...o,y:fy});d6BB(d6Prop(L[2%L.length]),-1.0,-2.7,1.3*ps,{...o,bias:0.6,y:fy});
  d6BB(d6Prop(L[0]),0.9,-2.8,1.1*ps,{...o,bias:0.8,y:fy});d6BB(d6Prop(L[1%L.length]),-2.4,-0.3,0.8*ps,{...o,y:fy});d6BB(d6Prop(L[2%L.length]),2.5,-0.2,0.8*ps,{...o,y:fy});
  if(k!=='home')d6BB(d6Prop(L[0]),-1.45,1.25,0.7,{...o,bias:3.2,op:0.9,ro:9,y:fy});
  /* 주인공 빛 */try{DIO.pu.u.uTint.value.setRGB(P.pu[0],P.pu[1],P.pu[2]);}catch(e){}
  /* 떠다니는 입자: 물속 거품·이상 공간 빛·땅속 흙먼지·집 안 먼지 */
  const n=k==='deep'?40:k==='rift'?50:24,pos=new Float32Array(n*3),sp=[];for(let i=0;i<n;i++){pos.set([R(-2.4,2.4),R(-0.8,2.6),R(-2.6,1.2)],i*3);sp.push(R(0.2,0.6));}
  const geo=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(pos,3));
  const col=k==='deep'?0xdff6ff:k==='rift'?0xd8a0ff:k==='under'?0xd8c0a0:0xfff0c8;
  const pm=new T.PointsMaterial({map:glowTex,color:col,size:k==='deep'?0.07:k==='rift'?0.09:0.045,transparent:true,opacity:k==='home'?0.55:0.85,depthWrite:false,blending:k==='rift'?T.AdditiveBlending:T.NormalBlending});
  const pts=new T.Points(geo,pm);pts.frustumCulled=false;pts.renderOrder=6;pts.userData.k=k;pts.userData.sp=sp;g.add(pts);D6.pts=pts;}
const _od1230=openDio;
openDio=function(o){const k=place1230(o);const ok=_od1230(o);DIO.place=k;
  if(ok){D6.pts=null;if(k!=='field'&&k!=='water'){try{dioTheme1230(k);}catch(e){D6.err=String(e&&e.message||e);}}}
  return ok;};
const _cd1230=closeDio;
closeDio=function(){if(D6.pts){try{D6.pts.geometry.dispose();D6.pts.material.dispose();}catch(e){}D6.pts=null;}_cd1230();};
const _ud1230=updDio;
updDio=function(dt){if(DIO.on&&DIO.place==='deep')DIO.jump=-1;_ud1230(dt);
  const p=D6.pts;if(!DIO.on||!p)return;const a=p.geometry.attributes.position,k=p.userData.k,sp=p.userData.sp,t=DIO.t;
  for(let i=0;i<sp.length;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);
    if(k==='deep'){y+=sp[i]*dt;x+=Math.sin(t*2+i)*0.002;if(y>2.8)y=-0.8;}
    else if(k==='under'){y-=sp[i]*dt*0.25;if(y<-0.2)y=2.6;}
    else if(k==='rift'){x+=Math.sin(t*0.7+i)*dt*0.12;y+=Math.cos(t*0.9+i*1.3)*dt*0.1;}
    else{y+=Math.sin(t*0.5+i)*dt*0.03;x+=Math.cos(t*0.4+i)*dt*0.03;}
    a.setXYZ(i,x,y,z);}a.needsUpdate=true;
  if(k==='rift')p.material.opacity=0.6+0.3*Math.sin(t*2.2);};
/* ---- 잡았다 카드: 장소 표시·머리말 ---- */
{const pv=$('#catch .pvw');if(pv&&!$('#cPlace'))pv.insertAdjacentHTML('beforeend','<div class="plc" id="cPlace" aria-label="잡은 곳"></div>');}
const _oc1230=openCatch;
openCatch=function(o){const k=place1230(o);D6.place=k;D6.n++;_oc1230(o);
  try{const el=$('#cPlace');if(el){el.textContent=placeLabel1230(k);el.dataset.k=k;}
    const P=PLACE1230[k],h=$('#cHead');if(P.head&&h&&/^(잡았다!|포획 성공!)$/.test(h.textContent))h.textContent=P.head;
    D6.last={k,head:h&&h.textContent,label:el&&el.textContent};}catch(e){D6.err=String(e&&e.message||e);}};
/* ---- 도감 자세히 보기: 장소·등급 테두리, 특수 장소 '사는 곳' 오류 고치기 ---- */
{const im=$('#ddImg');if(im&&!im.parentElement.classList.contains('ddImgW')){const w=document.createElement('div');w.className='ddImgW';im.before(w);w.appendChild(im);w.insertAdjacentHTML('beforeend','<div class="plc" id="ddPlace"></div>');}}
const REGNAME1230={home:'🏠 집 안',under:'⛏️ 땅속',deep:'🤿 물속',rift:'🌀 이상 공간'};
$('#dGrid').addEventListener('click',e=>{const b=e.target.closest('.dc');if(!b)return;const sp=SPI[b.dataset.s];if(!sp||REGIONS[sp.reg])return;
  /* 집·땅속·물속·이상 친구: 원래 처리기가 REGIONS[sp.reg].name 에서 멈추지 않게 잠깐만 이름을 빌려줘요(열거 안 됨) */
  Object.defineProperty(REGIONS,sp.reg,{value:{id:sp.reg,name:REGNAME1230[sp.reg]||sp.reg},configurable:true,enumerable:false});
  setTimeout(()=>{try{delete REGIONS[sp.reg];}catch(_){}},0);},true);
$('#dGrid').addEventListener('click',e=>{const b=e.target.closest('.dc');if(!b)return;const sp=SPI[b.dataset.s];if(!sp)return;
  try{const r=save.dex[sp.id],w=$('#dd .ddImgW'),t=tierOf(sp);if(w){w.style.setProperty('--tc',t.col);w.style.setProperty('--tbg',t.bg);w.classList.toggle('rare',!!(r&&r.rare&&sp.rare));}
    const k=REGNAME1230[sp.reg]?sp.reg:(sp.mode==='swim'?'water':'field'),pl=$('#ddPlace');
    if(pl){pl.textContent=REGNAME1230[sp.reg]||(PLACE1230[k].i+' '+((REGIONS[sp.reg]||{}).name||''));pl.dataset.k=k;}}catch(err){D6.err=String(err&&err.message||err);}});
/* ---- 잡는 도구: v1.12 땅속 친구의 'deep'(깊이 파야 함) 표시가 v1.13 물속 친구 표시와 이름이 같아서,
   두더지·벌거숭이두더지쥐·무족영원·황금두더지·수정두더지가 '잠수 + 뜰채'로 나오던 것 → 도감 장소(reg)로 먼저 나눠요 ---- */
const _tool1230=toolOf;
toolOf=function(sp){if(sp&&sp.reg==='under')return sp.how==='dig'?{i:'⛏️',t:sp.deep?'땅 파기 (깊이)':'땅 파기'}:{i:'🪨',t:'돌 들추기'};
  if(sp&&sp.reg==='deep')return {i:'🤿',t:'잠수 + 뜰채'};return _tool1230(sp);};
/* ---- 업적 달성 알림: 금색 축하 모양 ---- */
const _toast1230=toast;
toast=function(msg,sec){const r=_toast1230(msg,sec);try{const el=$('#toast');if(el&&el.textContent===String(msg))el.classList.toggle('cele',/^🏆/.test(String(msg)));}catch(e){}return r;};
/* ---- 점검(스모크 4부): 장소별 배경·표시·잡았다 카드 버튼 화면 안 ---- */
function d6Audit1230(){const bad=[],k=DIO.place,el=$('#cPlace');
  if(!$('#catch').classList.contains('on'))bad.push('잡았다 카드 안 열림');
  if(!el||!el.textContent.trim())bad.push('장소 표시 없음');
  else{const a=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();if(a.left<p.left-1||a.right>p.right+1||a.top<p.top-1||a.bottom>p.bottom+1)bad.push('장소 표시가 화면 밖');}
  if(DIO.on&&k!=='field'&&k!=='water'){const back=DIO.bp&&DIO.bp.children[0];if(!back||back.userData.place!==k)bad.push('원경이 '+k+' 그림 아님');
    if(!DIO.grp.children.some(m=>m.userData.place===k))bad.push('바닥이 '+k+' 아님');
    if(DIO.grp.children.some(m=>m.userData.bb&&!m.userData.d6&&m.visible))bad.push('밖 풀꽃이 보임');}
  for(const id of['bKeep','bFree']){const b=$('#'+id);if(!b)continue;const r=b.getBoundingClientRect();if(r.bottom>innerHeight+1||r.top<0||r.height<40)bad.push(id+' 화면 밖');}
  if(D6.err)bad.push('오류 '+D6.err);
  return {k,dio:DIO.on,label:el&&el.textContent,head:$('#cHead').textContent,bad};}
if(window.__dbg)Object.assign(window.__dbg,{D6,PLACE1230,place1230,d6Audit1230,dioTheme1230,openDio:o=>openDio(o),toast:(m,s)=>toast(m,s)});
