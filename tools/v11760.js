/* ================= v1.176 디자인 다듬기 4 (next에 쌓는 중, 릴리즈 전) =================
   v1.175.0 뒤에 next에 쌓는 화면·디자인 변경이에요. 기존 함수를 감싸거나 CSS만 더하고, 실패하면 원래 모습으로 돌아가요.
   tools/v11750.js(v1.175.0으로 나감)는 고치지 않아요. */
const DZ1197={err:null};
function dzErr1197(e){if(!DZ1197.err)DZ1197.err=String(e&&e.message||e);}

/* 1) 튜토리얼 1~2단계 이름표 쉬기 · 하늘 친구 첫 알림 한 문장 (DESIGN 32장)
   전: 새 게임 튜토리얼 1/6 '걸어 볼까요?' 동안 먼 새를 보면 가운데 이름표가 '처음 보는 친구! 너무 높아요 · 내려올 때를 노려요',
       '살금살금 더 가까이 · 그물도 좋아요'처럼 떴어요. v1.175(27장)가 새총 이름표를 쉬게 하자, 그 밑에 깔려 있던 옛 v1.15 이름표
       (새를 그물·그물 발사기로 잡던 때의 안내)가 그대로 보인 것이에요. 지금 새는 그물로 안 잡혀서 틀린 안내였어요.
       튜토리얼이 끝나면 하늘 친구 첫 알림도 옛 '그물 발사기 버튼을 꾹…'(bird15)과 '새는 새총으로…'(bird1120)가 따로 있었어요.
   후: 튜토리얼 걷기·둘러보기(1~2/6, 시작 직후 튜토리얼 전 포함) 동안에는 가운데 이름표를 쉬어요.
       3/6부터는 튜토리얼 친구(그리고 새가 아닌 친구)를 바라볼 때만 이름표가 나오고, 먼 새·물고기 떼·낚시 자리 이름표는 튜토리얼이 끝날 때까지 쉬어요.
       옛 bird15 알림은 띄우지 않고(이미 본 것으로 적음), 하늘 친구 첫 알림은 '곤충은 그물 발사기, 새는 새총' 한 문장으로 바꿔요.
       시작 직후 튜토리얼 전 쉬기는 처음 6초까지만이에요. 튜토리얼 진행·잡기 버튼·새총 규칙·저장 칸은 그대로예요. 실패하면 원래대로 보여요. */
const TL1197={n:0,last:'',msg:'🪨 날아다니는 곤충은 그물 발사기, 새는 새총으로 잡아요! 새총 버튼을 누르면 확대돼요. 걸으면서 새에 맞추고 다시 누르면 발사, 어질어질할 때 다가가서 잡기!'};
/* 시작 직후 튜토리얼이 켜지기 전(save.tut 0)은 처음 6초만 쉬어요. 튜토리얼이 어떤 이유로 안 켜져도 이름표가 계속 숨지 않게요 */
const tlQuiet1197=()=>{try{if(typeof TUT!=='undefined'&&TUT.on)return true;if(!started||save.tut)return false;if(!TL1197.t0)TL1197.t0=performance.now();return performance.now()-TL1197.t0<6000;}catch(_){return false;}};
const tlHide1197=()=>{if(!tlQuiet1197())return false;const st=(typeof TUT!=='undefined'&&TUT.on)?TUT.step:0;
  if(st<=1)return true;
  if(!focus)return true;
  if(focus.tut||(typeof TUT!=='undefined'&&focus===TUT.c))return false;
  return focus.sp&&focus.sp.mode==='bird';};
try{const _uc1197=updContext;updContext=function(){const r=_uc1197.apply(this,arguments);
    try{if(tlHide1197()){const lb=$('#tlabel');if(lb&&lb.innerHTML){TL1197.last=lb.innerText.trim().slice(0,60);lb.innerHTML='';TL1197.n++;}
        const cr=$('#cross');if(cr&&cr.className==='hud near')cr.className='hud';}}catch(e){dzErr1197(e);}
    return r;};}catch(e){dzErr1197(e);}
try{const _tip1197=tip;tip=function(key,msg){try{
      if(key==='bird15'){if(save.tips&&!save.tips.bird15){save.tips.bird15=1;persist();}return;}
      if(key==='bird1120'){msg=TL1197.msg;if(save.tips&&!save.tips.bird1120)TL1197.shown=msg;}}catch(e){dzErr1197(e);}
    return _tip1197.call(this,key,msg);};}catch(e){dzErr1197(e);}
/* 점검: quiet = 지금 튜토리얼 중, hide = 지금 이름표를 쉬는지, n = 쉰 횟수, label = 지금 이름표 글 */
function tlAudit1197(){let hide=false;try{hide=tlHide1197();}catch(e){dzErr1197(e);}
  const lb=document.getElementById('tlabel');
  return {err:DZ1197.err,quiet:tlQuiet1197(),hide,n:TL1197.n,last:TL1197.last,label:lb?lb.innerText.trim():null,step:(typeof TUT!=='undefined'?TUT.step:-1),on:!!(typeof TUT!=='undefined'&&TUT.on),
    b15:!!(save.tips&&save.tips.bird15),b1120:!!(save.tips&&save.tips.bird1120),shown:TL1197.shown||''};}
if(window.__dbg)Object.assign(window.__dbg,{TL1197,tlAudit1197});

/* 2) 서해 갯벌 칠면초 밭: 납작한 분홍 원반 → 붉은 보랏빛 칠면초 무더기 (DESIGN 33장)
   전: mfTrees152가 칠면초 밭을 '납작하게 누른 공'(높이 0.12~0.22m, 분홍) 150개로 깔아서, 걸어 다니는 자리에서는 갯벌 바닥에 칠한 분홍 얼룩처럼 보였어요.
   후: 같은 자리·같은 크기 둘레에 낮은 칠면초 무더기를 세워요. 한 무더기 = 가장자리가 들쭉날쭉한 자줏빛 잎 깔개 + 칠면초 포기 7개
       (갈빛 줄기가 끝으로 갈수록 붉은 보라·진홍, 통통한 잎 알갱이). 포기는 엇갈린 그림 판 2장(앞뒤)이라 무더기 하나가 삼각형 60개예요. 키는 0.3~0.45m, 무더기마다 색을 조금씩(붉은빛·자줏빛·덜 익은 초록빛) 달리해요.
       무더기 모양 하나를 InstancedMesh 1개로 그려서(그리는 부품 1개), 그림자는 받기만 해요. 자리·수·충돌 없음은 그대로이고,
       모양을 못 만들면 예전 원반으로 돌아가요. 자기 난수(자리 기반)를 써서 다른 배치(나무·데크)의 난수 순서는 바뀌지 않아요.
   함께 고친 것: 같은 판에서 다른 지역에 갔다가 갯벌에 다시 오면 곰솔 숲(46그루)과 칠면초 밭이 통째로 안 생겼어요(셈을 0으로 안 돌려서). */
const MF1201={on:true,n:0,old:0,tri:0,fb:0,reg:null,cap:null,geo:null,rec:false,pos:[],rs:0};   // pos = 칠면초 자리[x,z,반지름](켜고 끄기와 상관없이 적어요, 점검·촬영용)
function mfRnd1201(seed){let s=seed|0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/* 무더기 모양(발밑 반지름 1, 높이는 m 그대로 약 0.4): 바닥 깔개 1장(촘촘한 자줏빛 잎 점) + 칠면초 포기 7개(포기마다 엇갈린 그림 판 2장).
   그림(256×256 캔버스, 한 번만 그림): 위 절반 = 갈빛 줄기가 끝으로 갈수록 붉은 보라·진홍으로 물들고 통통한 잎 알갱이가 달린 포기,
   아래 절반 = 가장자리가 들쭉날쭉한 자줏빛 잎 깔개. 판은 위쪽 법선을 섞어 어느 쪽에서 봐도 밝기가 비슷해요. 무더기 하나 = 삼각형 60개(앞뒤) */
function mfTex1201(){
  if(MF1201.tex)return MF1201.tex;
  const rnd=mfRnd1201(91201),Rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];
  MF1201.tex=canvasTex(256,256,(g,W,H)=>{
    g.clearRect(0,0,W,H);
    /* 아래 절반: 잎 깔개(가운데는 빽빽하게, 가장자리는 듬성듬성) */
    const mc=['#5a1a2e','#6e2038','#7c2442','#4a1628','#8a2c4c','#64303a'];
    for(let i=0;i<2600;i++){const a=Rr(0,6.283),d=Math.pow(rnd(),0.62),wob=1+0.16*Math.sin(a*5+1.3)+0.1*Math.sin(a*9+0.4);
      if(d>wob*0.98)continue;const x=128+Math.cos(a)*d*118,y=193+Math.sin(a)*d*58;
      g.fillStyle=pick(mc);g.beginPath();g.ellipse(x,y,Rr(1.6,3.4),Rr(1.0,2.0),Rr(0,3.14),0,6.283);g.fill();}
    /* 위 절반: 포기(바닥 = y 125) */
    const leafC=['#a52a48','#8e2a50','#b23a58','#c04462','#7e2242'],lowC=['#7a3a34','#6e3a30'];
    const leaf=(x,y,ang,lo)=>{g.save();g.translate(x,y);g.rotate(ang);g.fillStyle=lo?pick(lowC):pick(leafC);g.beginPath();g.ellipse(0,0,Rr(1.6,2.4),Rr(3.2,5.2),0,0,6.283);g.fill();
      g.fillStyle='rgba(255,190,200,0.35)';g.beginPath();g.ellipse(-0.6,-1.2,0.7,1.6,0,0,6.283);g.fill();g.restore();};
    const branch=(x0,y0,x1,y1,w,lo)=>{const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,lo?'#5a2a26':'#8a3a3c');gr.addColorStop(1,'#b8304e');
      g.strokeStyle=gr;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2+Rr(-4,4),(y0+y1)/2,x1,y1);g.stroke();
      const n=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/7));for(let k=1;k<=n;k++){const t=k/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,an=Math.atan2(x1-x0,-(y1-y0));
        if(lo&&t<0.3)continue;leaf(x+Rr(-2,2),y,an+Rr(-0.7,0.7)+(k%2?0.5:-0.5),lo&&t<0.45);}
      leaf(x1,y1-2,Math.atan2(x1-x0,-(y1-y0)),false);};
    for(let i=0;i<30;i++){const c=(rnd()+rnd()+rnd())/3,x=12+c*232,cen=1-Math.abs(c-0.5)*2,h=Rr(46,72)+cen*44,lean=(c-0.5)*Rr(20,46),tx=x+lean,ty=125-h;
      branch(x,125,tx,ty,Rr(1.6,2.4),true);
      const nb=2+Math.floor(rnd()*3);for(let k=0;k<nb;k++){const t=Rr(0.35,0.8),bx=x+(tx-x)*t,by=125+(ty-125)*t,s=rnd()<0.5?-1:1,L=Rr(12,26);
        branch(bx,by,bx+s*L*Rr(0.5,0.9),by-L*Rr(0.6,1.0),Rr(1.2,1.8),false);}}
  });
  return MF1201.tex;}
function mfGeo1201(){
  if(MF1201.geo)return MF1201.geo;
  const rnd=mfRnd1201(1201),Rr=(a,b)=>a+(b-a)*rnd(),pos=[],uv=[],nor=[],col=[];
  const quad=(cx,cz,ang,w,h,flip,k)=>{const dx=Math.cos(ang)*w/2,dz=Math.sin(ang)*w/2,nx=-Math.sin(ang)*0.35,nz=Math.cos(ang)*0.35,ny=0.94,u0=flip?1:0,u1=flip?0:1;
    const P=[[cx-dx,0,cz-dz,u0,0.5,0.62],[cx+dx,0,cz+dz,u1,0.5,0.62],[cx+dx,h,cz+dz,u1,1,1.05],[cx-dx,h,cz-dz,u0,1,1.05]];
    for(const i of[0,1,2,0,2,3,0,2,1,0,3,2]){const p=P[i];pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4]);nor.push(nx,ny,nz);col.push(p[5]*k,p[5]*k,p[5]*k);}};   // 앞뒤 두 장(뒷면도 위쪽 법선이라 어둡지 않게)
  /* 바닥 깔개(조금 띄워 땅과 안 겹치게) */
  {const P=[[-1,-1,0,0],[1,-1,1,0],[1,1,1,0.5],[-1,1,0,0.5]];for(const i of[0,2,1,0,3,2,0,1,2,0,2,3]){const p=P[i];pos.push(p[0]*0.98,0.035,p[1]*0.98);uv.push(p[2],p[3]);nor.push(0,1,0);col.push(0.9,0.9,0.9);}}
  const tufts=[[0,0,0.82,0.42]];for(let i=0;i<6;i++){const a=i/6*6.283+Rr(-0.35,0.35),r=Rr(0.42,0.62);tufts.push([Math.cos(a)*r,Math.sin(a)*r,Rr(0.58,0.72),Rr(0.3,0.37)]);}
  for(const [x,z,w,h] of tufts){const a=Rr(0,3.14),k=Rr(0.92,1.06);quad(x,z,a,w,h,rnd()<0.5,k);quad(x,z,a+1.571+Rr(-0.25,0.25),w*Rr(0.85,1),h*Rr(0.9,1.02),rnd()<0.5,k);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.computeBoundingSphere();g.userData.shared=true;MF1201.geo=g;MF1201.tri=pos.length/9;return g;}
/* 재질: 그림 판(Lambert, 알파 잘라내기. 판은 앞뒤 두 장으로 넣어 뒷면 법선이 뒤집혀 어두워지지 않아요). 한 번만 만들어 지역을 다시 지어도 버리지 않아요 */
function mfMat1201(){if(!MF1201.mat){MF1201.mat=new T.MeshLambertMaterial({map:mfTex1201(),alphaTest:0.5,vertexColors:true});MF1201.mat.userData.shared=true;}return MF1201.mat;}
/* 갯벌을 짓는 동안 칠면초 원반(분홍 납작한 공)만 받아 두고, 다 지은 뒤 무더기로 세워요 */
try{const _put1201=MB.prototype.put;MB.prototype.put=function(key,geo,color,p,s,r){
    try{if(MF1201.rec&&key==='flat'&&geo===GEO.sph&&p&&s&&s[1]<=0.23&&s[0]<=1.7&&color&&color.isColor){const hsl=color.getHSL({});
        if(hsl.h>=0.93&&hsl.h<=1.0&&hsl.s>=0.4){if(MF1201.pos.length<400)MF1201.pos.push([+p[0].toFixed(2),+p[2].toFixed(2),+s[0].toFixed(2)]);
          if(MF1201.cap){MF1201.cap.push([p[0],p[1],p[2],s[0],s[1],s[2],r?r[1]:0]);return this;}}}}catch(e){dzErr1197(e);}
    return _put1201.apply(this,arguments);};}catch(e){dzErr1197(e);}
try{const _mf1201=mfTrees152;mfTrees152=function(){MF1201.n=0;MF1201.old=0;MF1201.fb=0;MF1201.reg=REG&&REG.id;let g=null;
    /* 같은 판에서 갯벌에 다시 오면 곰솔·칠면초가 하나도 안 생기던 것: 셈(MF152.pines<46, marsh<150)이 처음 방문 값 그대로 남아 반복이 바로 끝났어요 → 지을 때마다 0부터 */
    try{if(typeof MF152!=='undefined'){MF152.pines=0;MF152.marsh=0;MF152.deck=0;MF1201.rs++;}}catch(e){dzErr1197(e);}
    if(MF1201.on){try{g=mfGeo1201();mfMat1201();}catch(e){dzErr1197(e);g=null;MF1201.fb++;}}
    MF1201.cap=g?[]:null;MF1201.pos=[];MF1201.rec=true;let res;
    try{res=_mf1201.apply(this,arguments);}finally{const L=MF1201.cap;MF1201.cap=null;MF1201.rec=false;
      if(!g){try{MF1201.old=(typeof MF152!=='undefined'&&MF152.marsh)||0;}catch(_){}}
      else if(L&&L.length){try{const im=new T.InstancedMesh(g,mfMat1201(),L.length),mt=new T.Matrix4(),qq=new T.Quaternion(),ee=new T.Euler(),pp=new T.Vector3(),sv=new T.Vector3(),cc=new T.Color();
          const tints=[[1,1,1],[1.08,0.92,1.02],[0.92,0.9,1.1],[0.95,1.22,0.9],[1.04,1.04,0.96]];
          L.forEach((c,i)=>{const rnd=mfRnd1201(Math.round(c[0]*131)^Math.round(c[2]*977)),H=0.85+(c[4]-0.12)*3;
            mt.compose(pp.set(c[0],c[1]-0.05,c[2]),qq.setFromEuler(ee.set(0,c[6]+rnd()*6.283,0)),sv.set(c[3]*0.95,H,c[5]*0.95));im.setMatrixAt(i,mt);
            const t=tints[Math.floor(rnd()*tints.length)],k=0.9+rnd()*0.2;im.setColorAt(i,cc.setRGB(t[0]*k,t[1]*k,t[2]*k));});
          im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.computeBoundingSphere&&im.computeBoundingSphere();
          im.castShadow=false;im.receiveShadow=true;im.name='mf1201';world.add(im);MF1201.n=L.length;}
        catch(e){dzErr1197(e);MF1201.fb++;}}}
    return res;};}catch(e){dzErr1197(e);}
/* 점검: n = 세운 무더기 수(갯벌이면 MF152.marsh와 같아야 해요), old = 예전 원반으로 남은 수, pines = 곰솔 수, rs = 셈을 0으로 돌린 횟수, tri = 무더기 하나의 삼각형 수, mesh = 무더기 메시 수 */
function mfAudit1201(){const o={err:DZ1197.err,on:MF1201.on,reg:REG&&REG.id,n:MF1201.n,old:MF1201.old,tri:MF1201.tri,fb:MF1201.fb,mesh:0,marsh:(typeof MF152!=='undefined'?MF152.marsh:-1),pines:(typeof MF152!=='undefined'?MF152.pines:-1),rs:MF1201.rs};
  try{world.traverse(m=>{if(m.name==='mf1201')o.mesh++;});}catch(e){o.err=o.err||String(e&&e.message||e);}
  return o;}
MF1201.set=v=>{MF1201.on=!!v;return MF1201.on;};
if(window.__dbg)Object.assign(window.__dbg,{MF1201,mfAudit1201});
