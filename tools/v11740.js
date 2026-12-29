/* ================= v1.174 디자인 다듬기 2 (next에 쌓는 중, 릴리즈 전) =================
   2026-12-29부터 매시 회차가 DESIGN.md 19장 백로그를 하나씩 고쳐 이 파일에 더해요. 놀이·코인·저장(v14)·상품 11개·지역 잠금은 그대로.
   1) 가방 창: 바탕이 96% 흰색이라 뒤 풍경·이름표 글자가 비쳐 흐려 보였고, 폰 가로(800×360)에서는 위쪽 알림이 가방 윗줄에 덮여 알림 끝 글자가 잘렸어요.
      → 바탕은 불투명 흰색. 알림이 떠 있는 동안 가방이 알림과 겹치면 가방 위쪽을 알림 아래로 내려요(알림이 사라지면 원래 자리).
        내릴 자리가 모자라면(가방 높이 150px 미만) 알림을 가방 위로 올려 둘 다 읽히게 해요.
   2) 알림 자리: 폰 가로 640×360에서 가방이 열려 있으면 알림 자리 후보가 모두 가방과 겹쳐서, 긴 알림이 오른쪽 위로 가 '타기' 버튼 위쪽 절반을 덮었어요.
      → 알림 자리를 고른 뒤에도 무언가와 겹치면, 위 정보 줄 아래에서 오른쪽 세로 줄 버튼(타기·가방) 앞까지만 쓰는 자리를 하나 더 재 보고 덜 겹치면 그리로 옮겨요.
   3) 사육장 창: 버튼 색이 7가지(주황 둘·크림·노랑 …)라 어지러웠어요. → DESIGN 6장 버튼 역할대로: 주황은 '먹이 주기' 하나, 친구 줄은 보통 + 두 번째 행동 두 가지.
   4) 먼 언덕(코스타리카 구름숲·콩고 열대우림): 둘레 언덕이 매끈한 초록 공(GEO.sph)이라 장난감처럼 보였어요.
      → 16장 먼 산처럼 능선·골짜기·어깨 언덕이 있는 낮은 다각형 언덕 한 덩어리로 바꿔 그려요(지역 함수는 그대로, 실패하면 원래 공).
   5) 북극 툰드라 덤불: 무릎 높이 덤불이 매끈한 초록·붉은 공(이코사면체)이라 공을 흩어 놓은 것처럼 보였어요.
      → 잎 덩이 여러 개가 낮고 넓게 깔리고 위로 잔가지가 조금 삐죽 나온 툰드라 덤불 모양으로 바꿔요(자리·색·수는 그대로, 실패하면 원래 공).
   시험: __dbg.dzAudit1174(), __dbg.pbAudit1176(), __dbg.hlAudit1177(), __dbg.trAudit1178() */
const DZ1174={err:null,bag:{dodge:0,lift:0}};
function dzErr1174(e){if(!DZ1174.err)DZ1174.err=String(e&&e.stack||e).slice(0,600);}

/* ---------- 1) 가방 창 ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
body #bagP{background:#fff;border:1px solid #e3eadf}
body #toast.bt1174{z-index:7}
</style>`);
function bgToastR1174(){const t=document.getElementById('toast');if(!t||!t.classList.contains('on'))return null;
  const cs=getComputedStyle(t);if(cs.display==='none'||cs.visibility==='hidden')return null;   /* 나타나는 움직임(투명도 0→1) 중에도 미리 비켜요 */
  const r=t.getBoundingClientRect();return r.width>2&&r.height>2?r:null;}
function btSet1174(t,on){if(t&&t.classList.contains('bt1174')!==!!on)t.classList.toggle('bt1174',!!on);}
function bagDodge1174(){const p=document.getElementById('bagP'),t=document.getElementById('toast');
  try{if(!p)return;const open=p.classList.contains('open'),tr=open?bgToastR1174():null;
    DZ1174.bag.dodge=0;DZ1174.bag.lift=0;
    if(!tr){btSet1174(t,0);return;}
    const r=p.getBoundingClientRect();
    if(tr.right<=r.left+1||tr.left>=r.right-1||tr.bottom<=r.top+1||tr.top>=r.bottom-1){btSet1174(t,0);return;}
    /* 가방이 쓸 수 있는 아래 끝 = 원래 자리(bagPlace1330)의 top + 최대 높이 */
    const lim=Math.min(innerHeight-10,(parseFloat(p.style.top)||r.top)+(parseFloat(p.style.maxHeight)||r.height));
    const top=Math.ceil(tr.bottom+6),h=Math.floor(lim-top);
    if(tr.top<r.top+8&&h>=150){Object.assign(p.style,{top:top+'px',bottom:'auto',maxHeight:h+'px'});DZ1174.bag.dodge=1;btSet1174(t,0);}
    else{btSet1174(t,1);DZ1174.bag.lift=1;}
  }catch(e){dzErr1174(e);}}
{const _bp1174=bagPlace1330;bagPlace1330=function(){const o=_bp1174.apply(this,arguments);const p=document.getElementById('bagP');if(p&&p.classList.contains('open'))bagDodge1174();else{const t=document.getElementById('toast');btSet1174(t,0);}return o;};}
/* 알림이 뜨고 사라질 때 바로 다시 맞춰요(원래 자리 계산 → 피하기) */
try{const t=document.getElementById('toast');let q=0;if(t)new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;const p=document.getElementById('bagP');if(p&&p.classList.contains('open'))bagPlace1330();else btSet1174(t,0);});}).observe(t,{attributes:true,attributeFilter:['class']});}catch(e){dzErr1174(e);}

function dzAudit1174(){const o={err:DZ1174.err,bag:Object.assign({},DZ1174.bag)};
  try{const p=document.getElementById('bagP'),cs=getComputedStyle(p);o.bag.open=p.classList.contains('open');o.bag.bg=cs.backgroundColor;
    const m=/rgba?\(([^)]+)\)/.exec(cs.backgroundColor);o.bag.alpha=m?(m[1].split(',').length>3?+m[1].split(',')[3]:1):0;
    if(o.bag.open){const r=p.getBoundingClientRect(),tr=bgToastR1174();o.bag.rect=[r.left,r.top,r.right,r.bottom].map(Math.round);o.bag.in=r.top>=-0.5&&r.bottom<=innerHeight+0.5&&r.left>=-0.5&&r.right<=innerWidth+0.5;
      if(tr){o.bag.toast=[tr.left,tr.top,tr.right,tr.bottom].map(Math.round);o.bag.over=!(tr.right<=r.left+1||tr.left>=r.right-1||tr.bottom<=r.top+1||tr.top>=r.bottom-1);
        o.bag.toastTop=getComputedStyle(document.getElementById('toast')).zIndex;}}
  }catch(e){o.err=o.err||String(e&&e.message||e);}
  return o;}
/* ---------- 2) 알림 자리: 오른쪽 세로 줄 버튼 앞 자리 ---------- */
DZ1174.tp={n:0,pick:null};
function tpCost1175(r,obs,S){const W=innerWidth,H=innerHeight,mid={l:W/2-120,r:W/2+120,t:H/2-26,b:H/2+78};
  let c=0;if(r.l<S.l-1||r.r>S.r+1||r.t<S.t-1||r.b>S.b+1)c+=1e6;for(const o of obs)c+=X1220(r,o.r)*(o.btn?4:1);return c+X1220(r,mid)*3;}
function tpFix1175(){const el=document.getElementById('toast');
  if(!HUD1220.on||!el||!el.classList.contains('on')||document.body.classList.contains('perfOn'))return;
  const W=innerWidth,H=innerHeight,S=sa1220(),m=10,obs=hudEls1220();
  const c0=tpCost1175(R1220(el),obs,S);if(c0===0)return;
  const tlc=obs.filter(o=>o.e.closest&&o.e.closest('#tl')).map(o=>o.r);
  const tlR=tlc.length?Math.max(...tlc.map(r=>r.r)):S.l;
  const te=document.getElementById('tr'),tr=te&&vis1220(te)?R1220(te):{l:S.r,t:S.t,r:S.r,b:S.t};
  /* 위 정보 줄 아래, 화면 오른쪽에 세로로 선 버튼(타기·가방 등)의 왼쪽 끝(알림이 놓일 높이 100px 안에 걸리는 것만) */
  const col=obs.filter(o=>!(o.e.closest&&o.e.closest('#tl'))&&o.e.id!=='tr'&&o.e.id!=='bagP'&&o.r.l>W*0.6&&o.r.b>tr.b+2&&o.r.t<tr.b+8+100).reduce((a,o)=>Math.min(a,o.r.l),S.r);
  const L=tlR+m,Rr=col-m;if(Rr-L<160)return;
  const keep={maxWidth:el.style.maxWidth,left:el.style.left,top:el.style.top,transform:el.style.transform};
  el.style.maxWidth=(Rr-L)+'px';const w=el.offsetWidth,h=el.offsetHeight,cx=(L+Rr)/2,top=tr.b+8;
  const c1=tpCost1175({l:cx-w/2,r:cx+w/2,t:top,b:top+h},obs,S);
  if(c1<c0){Object.assign(el.style,{left:cx+'px',top:top+'px',transform:'translateX(-50%)'});HUD1220.pick='버튼 앞';DZ1174.tp.n++;DZ1174.tp.pick='버튼 앞';}
  else Object.assign(el.style,keep);}
{const _pl1175=place1220;place1220=function(){const o=_pl1175.apply(this,arguments);try{tpFix1175();}catch(e){dzErr1174(e);}return o;};}
/* ---------- 3) 사육장 창 버튼 역할 (DESIGN 2·6장) ----------
   전: 한 창에 주황 버튼이 둘(먹이 주기·곤충 한살이 관찰), 특별 먹이는 크림색, 친구 줄의 이름 짓기는 노란색이라 버튼 색이 7가지.
   후: 주황은 '먹이 주기' 하나, 특별 먹이는 먹이 주기의 연한 주황(같은 행동의 보조), 한살이 관찰은 연구소와 같은 정보 파랑,
       친구 줄은 이름 짓기 = 보통(회녹색) · 놓아주기 = 두 번째 행동(연한 풀색) 두 가지만. 못 누를 때 회색·'정말 보낼까요?' 분홍은 그대로. */
document.head.insertAdjacentHTML('beforeend',`<style>
body #lcRow #bLc{background:var(--c-info-bg,#e3effd);color:var(--c-info-ink,#11649a);box-shadow:0 5px 0 #b7d2f0}
body #bFeedSp1171{background:var(--c-warn-bg,#fff1e8);color:var(--orange2,#c94a08);box-shadow:0 4px 0 #ffcfae}
body #pList .pr button.nmB190,body #pList .pr button.nmB190.has{background:var(--c-neutral-bg,#eef3ea);color:var(--c-neutral-ink,#3a5244);box-shadow:0 2px 0 #cbd9c4}
</style>`);
/* 시험: 보이는 사육장 버튼의 바탕색 — 주황(받기 제외) 수, 친구 줄 하나의 버튼 색 수 */
function pbAudit1176(){const o={err:DZ1174.err,orange:0,colors:0,row:[]};
  try{const vis=b=>{const r=b.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(b).visibility!=='hidden';};
    const bs=[...document.querySelectorAll('#pets button')].filter(vis),bg=b=>getComputedStyle(b).backgroundColor;
    o.orange=bs.filter(b=>b.id!=='bHarv'&&!b.closest('#pTabs')&&bg(b)==='rgb(255, 106, 26)').length;
    o.colors=new Set(bs.filter(b=>!b.closest('#pTabs')&&!b.disabled).map(bg)).size;
    const row=document.querySelector('#pList .pr');if(row)o.row=[...new Set([...row.querySelectorAll('button')].filter(vis).map(bg))];
  }catch(e){o.err=o.err||String(e&&e.message||e);}
  return o;}
/* ---------- 4) 먼 언덕: 초록 공 → 능선 있는 언덕 (DESIGN 23장) ----------
   MB.put('flat',GEO.sph,…)로 들어오는 것 가운데 HL1177.regs 지역의 '멀고 큰 공'만 골라요(가운데에서 105m 이상, 가로 15m 이상, 높이 6m 이상).
   언덕 하나 = 둥근 옆선(공의 윗부분과 같은 크기) + 세 물결 능선과 골짜기 + 10개 중 7개에 어깨 언덕 + 숲 지붕처럼 울퉁불퉁한 면.
   재질은 먼 산(mtMat1173)을 같이 써서 기슭은 안개에 잠기고 능선은 보여요. 색은 원래 공 색보다 8% 밝게(안개가 덜 덮는 만큼). 만들다 오류가 나면 원래 공으로 돌아가요(HL1177.fb). */
const HL1177={on:true,regs:{costarica:1,congo:1,india:1},N:18,M:7,n:0,tri:0,fb:0,reg:null,cand:0,cp:[]};   // cand·cp = 이 지역의 '멀고 큰 공' 수와 자리(바꾸지 않은 지역도 세요, 백로그 점검용)
function hlOne1177(B,pos,col){
  const N=HL1177.N,M=HL1177.M,H=B.h,rx=B.rx,rz=B.rz,cs=Math.cos(B.ry),sn=Math.sin(B.ry);
  const ph=[R(0,6.28),R(0,6.28),R(0,6.28)],am=[R(0.08,0.13),R(0.05,0.08),R(0.03,0.05)],rmax=am[0]+am[1]+am[2];
  const ridge=a=>am[0]*Math.sin(2*a+ph[0])+am[1]*Math.sin(4*a+ph[1])+am[2]*Math.sin(7*a+ph[2]);
  const sh=Math.random()<0.7?{a:R(0,6.28),k:R(0.5,1)}:null;      // 어깨 언덕
  const top=[R(-0.18,0.18)*rx,R(-0.18,0.18)*rz];                   // 꼭대기가 가운데에서 조금 비켜요
  const W=(lx,lz,y)=>[B.x+lx*cs+lz*sn,y,B.z-lx*sn+lz*cs];
  const V=[];
  for(let j=0;j<M;j++){const t=j===0?-0.12:j/M*0.94,row=[];
    const prof=Math.sqrt(Math.max(0,1-Math.max(0,t)*Math.max(0,t)))*(j===0?1.04:1);   // 공 윗부분과 같은 둥근 옆선
    for(let i=0;i<N;i++){const a=(i+(j%2)*0.5)/N*6.2832,rv=ridge(a);
      let sw=0;if(sh&&j>=2){let da=Math.abs(a-sh.a)%6.2832;if(da>3.1416)da=6.2832-da;if(da<0.9)sw=(1-da/0.9)*sh.k;}
      const rr=prof*(1+rv*(0.6+0.4*t))*(1+R(-0.05,0.05))*(1+0.3*sw*Math.max(0,t));
      const tt=Math.max(0,t);
      const y=B.y+H*(t+(j?R(-0.03,0.03):0)+0.16*rv/rmax*Math.sin(tt*3.1416)*0.5+0.1*sw*Math.sin(tt*3.1416));
      const w=W(Math.cos(a)*rr*rx+top[0]*tt*tt,Math.sin(a)*rr*rz+top[1]*tt*tt,y);w.push(a,tt);row.push(w);}
    V.push(row);}
  const tp=W(top[0],top[1],B.y+H*(1+R(-0.03,0.04)));tp.push(0,1);
  const c=new T.Color(),hsl={};B.c.getHSL(hsl);
  const face=(a,b,d,ang)=>{
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,mx=(a[0]+b[0]+d[0])/3-B.x,my=(a[1]+b[1]+d[1])/3-B.y,mz=(a[2]+b[2]+d[2])/3-B.z;
    if(nx*mx+ny*my*0.2+nz*mz<0){const q=b;b=d;d=q;}   // 바깥쪽을 보게
    const t=(a[4]+b[4]+d[4])/3,rv=ridge(ang)/rmax;
    /* 숲 지붕: 면마다 밝기와 색조를 조금씩 달리, 골짜기는 어둡고 능선은 밝게, 기슭은 어둡게 */
    const l=hsl.l*1.08*(0.86+0.24*Math.random())*(1+0.1*rv)*(0.84+0.24*t),hh=hsl.h+R(-0.018,0.018);
    c.setHSL(hh,Math.min(1,hsl.s*(0.9+0.25*Math.random())),Math.min(0.9,l));
    pos.push(a[0],a[1],a[2],b[0],b[1],b[2],d[0],d[1],d[2]);for(let k=0;k<3;k++)col.push(c.r,c.g,c.b);};
  for(let j=0;j<M-1;j++){const L=V[j],Uq=V[j+1];
    for(let i=0;i<N;i++){const i1=(i+1)%N;
      if(j%2===0){face(L[i],L[i1],Uq[i],Uq[i][3]);face(L[i1],Uq[i1],Uq[i],L[i1][3]);}
      else{face(L[i],L[i1],Uq[i1],Uq[i1][3]);face(L[i],Uq[i1],Uq[i],L[i][3]);}}}
  {const L=V[M-1];for(let i=0;i<N;i++){const i1=(i+1)%N;face(L[i],L[i1],tp,L[i][3]);}}
}
/* 재질: 먼 산(mtMat1173)과 같이 써요 — 기슭은 안개에 잠기고 능선은 안개 위로 보여요(구름숲의 뿌연 느낌은 안개 띠 mist1172가 그대로 맡아요) */
function hlMat1177(){return mtMat1173();}
function hlGeo1177(list){const pos=[],col=[];
  for(const it of list)hlOne1177(it,pos,col);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.computeVertexNormals();g.computeBoundingSphere();HL1177.n+=list.length;HL1177.tri+=pos.length/9;return g;}
{const _put1177=MB.prototype.put,_build1177=MB.prototype.build;
  MB.prototype.put=function(key,geo,color,p,s,r){
    try{if(HL1177.on&&key==='flat'&&geo===GEO.sph&&p&&s&&REG){
      const rx=s[0],h=s[1],rz=s[2];
      if(Math.hypot(p[0],p[2])>=105&&Math.min(rx,rz)>=15&&h>=6&&(++HL1177.cand,HL1177.cp.length<80&&HL1177.cp.push([Math.round(p[0]),Math.round(p[2]),Math.round(rx),Math.round(h)]),HL1177.regs[REG.id])){
        (this._hl1177||(this._hl1177=[])).push({x:p[0],y:p[1],z:p[2],h,rx,rz,ry:r?r[1]:0,c:new T.Color(color),args:[key,geo,color,p,s,r]});return this;}}
    }catch(e){dzErr1174(e);}
    return _put1177.apply(this,arguments);};
  MB.prototype.build=function(opt){let g=null;const list=this._hl1177;this._hl1177=null;
    if(list&&list.length){try{g=hlGeo1177(list);}catch(e){dzErr1174(e);g=null;HL1177.fb++;for(const it of list)_put1177.apply(this,it.args);}}   // 실패하면 원래 공 그대로
    const root=_build1177.apply(this,arguments);
    if(g){const m=new T.Mesh(g,hlMat1177());m.name='hl1177';root.add(m);}
    return root;};}
{const _br1177=buildRegion;buildRegion=function(id,a){HL1177.n=0;HL1177.tri=0;HL1177.fb=0;HL1177.cand=0;HL1177.cp=[];HL1177.reg=id;return _br1177.apply(this,arguments);};}
/* 시험: 지금 지역의 바뀐 언덕 수·삼각형 수·메시 수, 남은 '멀고 큰 공' 수(바꾼 지역에서는 0이어야 해요) */
function hlAudit1177(){const o={err:DZ1174.err,reg:REG&&REG.id,n:HL1177.n,tri:HL1177.tri,fb:HL1177.fb,mesh:0,cand:HL1177.cand,cp:HL1177.cp.slice()};
  try{world.traverse(m=>{if(m.name==='hl1177')o.mesh++;});}catch(e){o.err=o.err||String(e&&e.message||e);}
  return o;}
/* ---------- 5) 북극 툰드라 덤불: 둥근 공 → 낮게 깔린 덤불 (DESIGN 24장) ----------
   arTrees147이 만든 잎 InstancedMesh(IcosahedronGeometry, vertexColors)의 모양만 바꿔요. 자리·크기·색(초록 65%·붉은 35%)·수(70개 × 3덩이)는 그대로.
   한 덩이 = 둘레 잎 덩이 6개(낮게, 바깥으로 넓게) + 가운데 2개 + 위쪽 작은 덩이 3개(울퉁불퉁한 끝) + 잔가지 6개(어둡게). 아래는 어둡고 위는 밝게. */
const TR1178={on:true,n:0,tri:0,fb:0,reg:null};
function trGeo1178(){
  const pos=[],col=[],nor=[],ico=new T.IcosahedronGeometry(1,0),cone=new T.ConeGeometry(1,1,3,1,true).toNonIndexed();
  const m=new T.Matrix4(),mn=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),n=new T.Vector3(),P=new T.Vector3(),S=new T.Vector3(),Z=new T.Vector3();
  /* 덩이는 매끈한 법선(덩이 가운데에서 바깥쪽)으로 부드럽게, 잔가지는 원래 법선 */
  const add=(g,x,y,z,sx,sy,sz,rot,k,warm)=>{const bp=g.attributes.position,bn=g.attributes.normal,round=g===ico;m.compose(P.set(x,y,z),q.setFromEuler(rot),S.set(sx,sy,sz));mn.compose(Z,q,S.set(1/sx,1/sy,1/sz));
    for(let i=0;i<bp.count;i++){if(round)n.fromBufferAttribute(bp,i);else n.fromBufferAttribute(bn,i);n.applyMatrix4(mn).normalize();nor.push(n.x,n.y,n.z);
      v.fromBufferAttribute(bp,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);
      const t=Math.max(0,Math.min(1,(v.y+0.5)/1.15)),c=k*(0.52+0.55*t);col.push(c*(warm?1.08:1),c*(warm?0.9:1),c*(warm?0.7:0.9));}};
  const lobe=(a,r,y,s,sy,k)=>add(ico,Math.cos(a)*r,y,Math.sin(a)*r,s*R(0.85,1.15),sy,s*R(0.85,1.15),e.set(R(0,6.28),R(0,6.28),R(0,6.28)),k,false);
  for(let i=0;i<6;i++)lobe(i/6*6.283+R(-0.35,0.35),R(0.6,0.85),R(-0.2,-0.05),R(0.36,0.5),R(0.42,0.6),R(0.8,1.02));      // 둘레: 낮고 넓게
  for(let i=0;i<2;i++)lobe(R(0,6.28),R(0,0.3),R(0.1,0.25),R(0.45,0.55),R(0.55,0.7),R(0.9,1.05));                        // 가운데
  for(let i=0;i<3;i++)lobe(i/3*6.283+R(-0.5,0.5),R(0.2,0.55),R(0.42,0.58),R(0.2,0.3),R(0.25,0.36),R(0.98,1.12));        // 위쪽 작은 덩이(울퉁불퉁한 끝)
  for(let i=0;i<6;i++){const a=i/6*6.283+R(-0.4,0.4),r=R(0.15,0.6),tl=R(0.18,0.4);                                      // 잔가지: 가늘고 어둡게, 조금 기울여
    add(cone,Math.cos(a)*r,R(0.55,0.75),Math.sin(a)*r,0.05,R(0.55,0.8),0.05,e.set(Math.sin(a)*tl,0,-Math.cos(a)*tl),0.5,true);}
  ico.dispose();cone.dispose();
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.computeBoundingSphere();return g;}
{const _ar1178=arTrees147;arTrees147=function(){TR1178.n=0;TR1178.tri=0;TR1178.fb=0;TR1178.reg=REG&&REG.id;
  const k0=world.children.length,r=_ar1178.apply(this,arguments);
  try{if(TR1178.on)for(let i=k0;i<world.children.length;i++){const o=world.children[i];
    if(o.isInstancedMesh&&o.geometry&&o.geometry.type==='IcosahedronGeometry'&&o.material&&o.material.vertexColors){
      const g=trGeo1178(),old=o.geometry;o.geometry=g;old.dispose();o.name='tr1178';o.material.flatShading=false;o.material.needsUpdate=true;TR1178.n=o.count;TR1178.tri=g.attributes.position.count/3;break;}}}
  catch(e){dzErr1174(e);TR1178.fb++;}   // 실패하면 원래 공 그대로
  return r;};}
/* 시험: 지금 지역의 바뀐 덤불 덩이 수·한 덩이 삼각형 수·남은 공 덤불(북극에서는 0) */
function trAudit1178(){const o={err:DZ1174.err,reg:REG&&REG.id,n:TR1178.n,tri:TR1178.tri,fb:TR1178.fb,mesh:0,ico:0};
  try{world.traverse(m=>{if(m.name==='tr1178')o.mesh++;if(m.isInstancedMesh&&m.geometry&&m.geometry.type==='IcosahedronGeometry'&&m.material&&m.material.vertexColors)o.ico++;});}catch(e){o.err=o.err||String(e&&e.message||e);}
  return o;}
if(window.__dbg)Object.assign(window.__dbg,{DZ1174,dzAudit1174,bagDodge1174,tpFix1175,place1220,pbAudit1176,HL1177,hlAudit1177,TR1178,trAudit1178});
