/* ================= v1.148 꿀벌 8자 춤 (벌통 앞에서 꿀벌 춤을 보고 꽃밭 방향 맞히기, C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 9~16m 땅에 나무 벌통이 생기고 꿀벌들이 붕붕 날아다녀요(한 번에 하나).
   - 벌통 5m 안에 가면 이름표가 '👀 꿀벌 춤 보기' 버튼이 돼요. 누르면 벌집 안을 보는 창이 열리고, 꿀벌 한 마리가 8자 춤을 춰요.
     엉덩이를 흔들며 똑바로 가는 쪽이 꽃밭 쪽이에요(벌집 위쪽 = 해 쪽). 세 번 춤을 본 뒤 '꽃밭은 어느 쪽일까요?'에서 화살표 3개 중 하나를 고르면,
     맞으면 그쪽 7m 앞에 꽃밭이 나타나고 꿀벌들이 날아가요. 틀리면 '아쉬워요!' 뒤 다시 춤을 보고 고를 수 있어요.
     지켜보는 동안 뛰거나 빨리 걸으면 벌들이 놀라요(잠깐 뒤 다시).
   - 꽃밭 4가지: 토끼풀꽃, 유채꽃, 해바라기, 아주 가끔(약 10%) 보랏빛 라벤더.
   - 처음 찾은 꽃밭은 🪙15, 오늘 벌통 2곳이면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🐝 꿀벌 춤 n/2'·'벌통 찾기',
     업적 '꿀벌 춤 박사'(꽃밭 4가지, 🪙120 ✨3, 칭호).
   - 저장: 형식 v13 그대로. save.trk.bw1148 {k:{꽃:처음 찾은 날},c:{꽃:찾은 수},N,d,n,b,w(틀린 수)}는 맞혔을 때·틀렸을 때만 써요.
*/
const BW1148={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,pan:null,hudHide:0,hidWhy:'',fr:0,pass:0,
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,watch:0,scare:0,wrong:0,ok:0,tap:0,move:0,pan:0,fly:0}};
const BW_SC1148=2.8,BW_GOAL1148=2,BW_RW1148=30,BW_NEW1148=15,BW_NEAR1148=5,BW_SCARE1148=2.4,BW_CYC1148=2600,BW_WAG1148=1300,BW_FD1148=7,BW_HS1148=1.35;
const BWK1148=[
  {id:'clover',nm:'토끼풀꽃',w:4,col:0xf3f0e6,c2:0xe9c9d6,h:[0.12,0.22],hs:0.05,
    fact:'꿀벌은 토끼풀꽃에서 꿀과 꽃가루를 모아요. 꽃가루는 뒷다리의 꽃가루 바구니에 동글동글 뭉쳐 담아 가요.'},
  {id:'rape',nm:'유채꽃',w:3,col:0xf2d23a,c2:0xe8c21e,h:[0.35,0.55],hs:0.06,
    fact:'봄에 노랗게 피는 유채꽃은 꿀이 많아서 꿀벌이 아주 좋아해요. 꽃밭이 넓으면 벌들이 여러 번 오가요.'},
  {id:'sun',nm:'해바라기',w:3,col:0xf5b51e,c2:0x6a3e18,h:[0.8,1.05],hs:0.13,big:1,
    fact:'해바라기의 큰 꽃은 사실 작은 꽃 수백 개가 모인 거예요. 꿀벌은 작은 꽃마다 꿀을 먹으며 꽃가루를 옮겨 줘요.'},
  {id:'lav',nm:'라벤더',w:0,rare:1,col:0x9a74d4,c2:0x7a58b8,h:[0.3,0.45],hs:0.04,spike:1,
    fact:'보랏빛 라벤더 꽃밭은 향기가 진해서 멀리서도 벌이 찾아와요. 꿀벌은 꽃 색 중에서 파랑·보라를 잘 봐요.'}];
const BWI1148={};for(const k of BWK1148)BWI1148[k.id]=k;
const BW_DIR1148=['해 쪽','해 쪽에서 오른쪽으로 비스듬히','해의 오른쪽','해 반대쪽에서 오른쪽으로 비스듬히','해 반대쪽','해 반대쪽에서 왼쪽으로 비스듬히','해의 왼쪽','해 쪽에서 왼쪽으로 비스듬히'];
function bwErr1148(e){if(!BW1148.err){BW1148.err=String(e&&e.stack||e);console.warn('bw1148',e);}}
function bwRec1148(){try{const s=save.trk&&save.trk.bw1148;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function bwKinds1148(){const r=bwRec1148();if(!r||!r.k||typeof r.k!=='object')return 0;return BWK1148.filter(k=>r.k[k.id]).length;}
function bwN1148(){const r=bwRec1148();return (r&&+r.N)||0;}
function bwToday1148(){const r=bwRec1148();return r&&r.d===dstr()?(+r.n||0):0;}
function bwBonusToday1148(){const r=bwRec1148();return !!(r&&r.b===dstr());}
function bwKnown1148(id){const r=bwRec1148();return !!(r&&r.k&&r.k[id]);}
function bwPlaceOk1148(){try{return csPlaceOk1126();}catch(e){return false;}}
function bwMs1148(){return performance.now();}
function bwPickK1148(o){if(o&&o.kind&&BWI1148[o.kind])return BWI1148[o.kind];
  const rareP=bwKnown1148('lav')?0.07:bwN1148()>=6?0.2:0.1;if(Math.random()<rareP)return BWI1148.lav;
  let tot=0;for(const k of BWK1148)tot+=k.w;let r=Math.random()*tot;for(const k of BWK1148){if(!k.w)continue;r-=k.w;if(r<=0)return k;}return BWK1148[0];}
function bwGroundOk1148(x,z,R){try{return dfGroundOk1144(x,z,R);}catch(e){return true;}}
/* 다른 웅덩이·연못도 벌통과 꽃밭을 피해요 */
{const _wg1148=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1148.apply(this,arguments))return false;try{for(const s of BW1148.list){if(Math.hypot(s.P.x-x,s.P.z-z)<R+s.R+4)return false;if(s.fp&&Math.hypot(s.fp.x-x,s.fp.z-z)<R+1.6+2)return false;}}catch(e){}return true;};}
/* 해 쪽(땅 위 방향, 단위 벡터) */
function bwSunXZ1148(){let v=null;try{v=skyU.sunDir.value;}catch(e){}if(!v)v=SUN_DIR;let x=v.x,z=v.z;const l=Math.hypot(x,z);if(l<1e-3){x=1;z=0;}else{x/=l;z/=l;}return {x,z};}
/* 춤 방향 k(0~7, 해 쪽에서 시계 방향 45°씩) → 땅 위 방향 */
function bwDirXZ1148(k){const f=bwSunXZ1148(),r={x:-f.z,z:f.x},a=k*Math.PI/4;return {x:f.x*Math.cos(a)+r.x*Math.sin(a),z:f.z*Math.cos(a)+r.z*Math.sin(a)};}
/* 꿀벌 한 마리(앞 = -z). 노랑 몸·검정 줄·날개 */
function bwBee1148(){const S=BW_SC1148,ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1));
  const geo=wsMat1142('bw_bee',()=>{const root=new T.Group(),ye=[],bk=[];
    const b=new T.Mesh(ball);b.scale.set(0.016*S,0.015*S,0.026*S);b.position.set(0,0,0.006*S);root.add(b);ye.push(b);
    for(const z of [0.004,0.016]){const st=new T.Mesh(box);st.scale.set(0.031*S,0.029*S,0.005*S);st.position.set(0,0,z*S);root.add(st);bk.push(st);}
    const h=new T.Mesh(ball);h.scale.setScalar(0.011*S);h.position.set(0,0.002*S,-0.024*S);root.add(h);bk.push(h);
    return {ye:wsMerge1142(ye,root),bk:wsMerge1142(bk,root)};});
  const g=new T.Group();g.add(new T.Mesh(geo.ye,wsLam1142(0xf0c02c)));g.add(new T.Mesh(geo.bk,wsLam1142(0x2a2014)));
  const wg=wsMat1142('bwwing',()=>{const p=new T.PlaneGeometry(1,1);p.rotateX(-Math.PI/2);p.translate(0.5,0,0);return p;});
  const wm=wsMat1142('bwwingm',()=>new T.MeshBasicMaterial({color:0xf4f8ff,transparent:true,opacity:0.6,depthWrite:false,side:T.DoubleSide}));
  const wings=[];for(const side of [1,-1]){const pv=new T.Group();pv.position.set(side*0.008*S,0.013*S,-0.004*S);pv.rotation.y=side>0?-0.35:Math.PI+0.35;const m=new T.Mesh(wg,wm);m.scale.set(0.03*S,1,0.016*S);pv.add(m);pv.userData.side=side;g.add(pv);wings.push(pv);}
  return {g,wings};}
function bwSpawn1148(o){o=o||{};try{if(!bwPlaceOk1148()&&!o.force)return null;if(BW1148.list.length>=(o.cap||1)&&!o.force)return null;
  const K=bwPickK1148(o),PR=0.8;let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist+PR:R(9,16),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(bwGroundOk1148(x,z,PR+1)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){BW1148.n.fail++;return null;}
  let wy=heightAt(P.x,P.z);for(let i=0;i<8;i++){const a=i*Math.PI/4;wy=Math.min(wy,heightAt(P.x+Math.cos(a)*0.35,P.z+Math.sin(a)*0.35));}P.y=wy;
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);grp.rotation.y=Math.atan2(player.x-P.x,player.z-P.z);grp.scale.setScalar(BW_HS1148);
  /* 벌통(받침 다리·몸통·뚜껑·출입구) + 둘레 풀·꽃 — 색마다 한 기하로 합쳐요 */
  {const root=new T.Group(),bx=()=>new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1))),bl=()=>new T.Mesh(wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)));
    const leg=[],body=[],lid=[],dk=[],gr=[],fl=[];
    for(const [lx,lz] of [[-0.2,-0.16],[0.2,-0.16],[-0.2,0.16],[0.2,0.16]]){const m=bx();m.scale.set(0.045,0.36,0.045);m.position.set(lx,0.18,lz);root.add(m);leg.push(m);}
    {const m=bx();m.scale.set(0.5,0.05,0.42);m.position.set(0,0.37,0);root.add(m);leg.push(m);}
    for(const [y,h] of [[0.52,0.24],[0.76,0.2]]){const m=bx();m.scale.set(0.48,h,0.4);m.position.set(0,y,0);root.add(m);body.push(m);}
    {const m=bx();m.scale.set(0.5,0.012,0.42);m.position.set(0,0.655,0);root.add(m);lid.push(m);}
    {const m=bx();m.scale.set(0.58,0.05,0.5);m.position.set(0,0.885,0);root.add(m);lid.push(m);const m2=bx();m2.scale.set(0.46,0.04,0.38);m2.position.set(0,0.93,0);root.add(m2);lid.push(m2);}
    {const m=bx();m.scale.set(0.3,0.028,0.02);m.position.set(0,0.42,0.2);root.add(m);dk.push(m);const m2=bx();m2.scale.set(0.36,0.012,0.06);m2.position.set(0,0.4,0.22);root.add(m2);lid.push(m2);}
    for(let i=0;i<14;i++){const a=R(0,6.28),r=R(0.35,0.8),h=R(0.12,0.3);const m=bx();m.scale.set(0.014,h,0.014);m.position.set(Math.cos(a)*r,h/2-0.01,Math.sin(a)*r);m.rotation.set(R(-0.2,0.2),0,R(-0.25,0.25));root.add(m);gr.push(m);
      if(i%2===0){const f=bl();f.scale.setScalar(0.03);f.position.set(m.position.x,h-0.01,m.position.z);root.add(f);fl.push(f);}}
    const gs=[wsMerge1142(leg,root),wsMerge1142(body,root),wsMerge1142(lid,root),wsMerge1142(dk,root),wsMerge1142(gr,root),wsMerge1142(fl,root)];
    const cs=[0x6b4f2e,0xe9dcb4,0x8a6a44,0x2a1e12,0x5c8f3a,0xf2d86a];for(let i=0;i<gs.length;i++)grp.add(new T.Mesh(gs[i],wsLam1142(cs[i])));grp.userData.own=gs;}
  const bees=[];for(let i=0;i<6;i++){const b=bwBee1148();b.ph=R(0,6.28);b.r=R(0.35,0.9);b.sp=R(1.1,2.0)*(Math.random()<0.5?1:-1);b.hy=R(0.35,1.15);b.fly=null;b.x=0;b.y=0.5;b.z=0.3;grp.add(b.g);bees.push(b);}
  const s={id:++BW1148.id,k:K,P,R:PR,grp,bees,done:false,born:now,st:'idle',ans:0,ch:null,wrong:0,untilMs:0,dmin:1e9,fp:null,patch:null,agit:0,danceT0:0};
  scene.add(grp);BW1148.list.push(s);BW1148.n.spawn++;bwAnim1148(s,0);return s;}catch(e){bwErr1148(e);return null;}}
/* 꽃밭(맞히면 그쪽에 생겨요) */
function bwPatch1148(s){const K=s.k,dv=bwDirXZ1148(s.ans);let fp=null;
  for(const D of [BW_FD1148,6,8,5,9,4]){const x=s.P.x+dv.x*D,z=s.P.z+dv.z*D;if(!isWater(x,z)){fp={x,z,D};break;}}
  if(!fp)fp={x:s.P.x+dv.x*BW_FD1148,z:s.P.z+dv.z*BW_FD1148,D:BW_FD1148};fp.y=heightAt(fp.x,fp.z);
  const pg=new T.Group();pg.position.set(fp.x,fp.y,fp.z);pg.scale.setScalar(1.5);const root=new T.Group(),st=[],hd=[],cn=[];
  const bx=()=>new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1))),bl=()=>new T.Mesh(wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)));
  const N=K.big?9:22;for(let i=0;i<N;i++){const a=R(0,6.28),r=Math.sqrt(Math.random())*1.3,h=R(K.h[0],K.h[1]),x=Math.cos(a)*r,z=Math.sin(a)*r,dy=(heightAt(fp.x+x*1.5,fp.z+z*1.5)-fp.y)/1.5;
    const m=bx();m.scale.set(K.big?0.03:0.014,h,K.big?0.03:0.014);m.position.set(x,dy+h/2-0.01,z);root.add(m);st.push(m);
    if(K.spike){for(let j=0;j<4;j++){const f=bl();f.scale.set(K.hs,K.hs*1.1,K.hs);f.position.set(x,dy+h-0.02+j*0.04,z);root.add(f);hd.push(f);}}
    else if(K.big){const f=bl();f.scale.set(K.hs,K.hs,K.hs*0.35);f.position.set(x,dy+h,z);f.rotation.y=R(-0.6,0.6);root.add(f);hd.push(f);const c=bl();c.scale.set(K.hs*0.5,K.hs*0.5,K.hs*0.2);c.position.copy(f.position);c.rotation.copy(f.rotation);c.translateZ(K.hs*0.25);root.add(c);cn.push(c);}
    else{const f=bl();f.scale.set(K.hs,K.hs*0.7,K.hs);f.position.set(x,dy+h,z);root.add(f);(i%3===0?cn:hd).push(f);}
    if(i%2===0){const lf=bx();lf.scale.set(0.09,0.01,0.04);lf.position.set(x+0.03,dy+h*0.4,z);lf.rotation.y=R(0,3);root.add(lf);st.push(lf);}}
  const gs=[wsMerge1142(st,root),wsMerge1142(hd,root)];if(cn.length)gs.push(wsMerge1142(cn,root));
  const cs=[0x4f8a34,K.col,K.c2];for(let i=0;i<gs.length;i++)pg.add(new T.Mesh(gs[i],wsLam1142(cs[i])));pg.userData.own=gs;
  scene.add(pg);s.fp=fp;s.patch=pg;
  /* 벌 4마리가 꽃밭으로 오가요(벌통 기준 좌표) */
  const c=Math.cos(-s.grp.rotation.y),sn=Math.sin(-s.grp.rotation.y),lx=((fp.x-s.P.x)*c+(fp.z-s.P.z)*sn)/BW_HS1148,lz=(-(fp.x-s.P.x)*sn+(fp.z-s.P.z)*c)/BW_HS1148;
  for(let i=0;i<4;i++){const b=s.bees[i];b.fly={lx,lz,ly:(fp.y-s.P.y+0.5)/BW_HS1148,ph:i*0.25,t0:bwMs1148()};}BW1148.n.fly++;return fp;}
function bwAnim1148(s,dt){const t=bwMs1148()/1000,ag=s.st==='scare'?2.4:1;
  for(const b of s.bees){let x,y,z,tx,ty,tz;
    if(b.fly){const f=b.fly,u=((bwMs1148()-f.t0)/6000+f.ph)%1,p=u<0.5?u*2:2-u*2,e=p*p*(3-2*p);const ex=0,ey=0.42,ez=0.26;
      x=ex+(f.lx-ex)*e+Math.sin(t*3+b.ph)*0.25;z=ez+(f.lz-ez)*e+Math.cos(t*2.6+b.ph)*0.25;y=ey+(f.ly-ey)*e+Math.sin(Math.PI*e)*1.2+Math.sin(t*5+b.ph)*0.05;}
    else{const a=b.ph+t*b.sp*ag;x=Math.cos(a)*b.r*ag*0.8;z=0.32+Math.sin(a)*b.r*0.7*ag;y=b.hy+Math.sin(t*2.3+b.ph)*0.12;}
    const dx=x-b.x,dz=z-b.z;if(Math.abs(dx)+Math.abs(dz)>1e-4)b.h=Math.atan2(-dx,-dz);b.x=x;b.y=y;b.z=z;
    b.g.position.set(x,y,z);b.g.rotation.set(0,b.h||0,0);for(const w of b.wings)w.rotation.z=w.userData.side*(0.2+0.5*Math.sin(t*70+b.ph));}}
/* 지켜보기 시작: 8자 춤 세 번 */
function bwWatch1148(s,o){o=o||{};try{if(!s||s.done||paused())return false;if(s.st==='watch'||s.st==='choose')return false;
  if(o.k!=null)s.ans=((+o.k%8)+8)%8;else if(!s.wrong||s.st!=='wrong')s.ans=Math.floor(Math.random()*8);
  const ms=bwMs1148();s.danceT0=ms+400;s.untilMs=s.danceT0+(o.cyc||3)*BW_CYC1148;s.st='watch';s.ch=null;BW1148.n.watch++;BW1148.last='watch';bwPanel1148(true);return true;}catch(e){bwErr1148(e);return false;}}
function bwChoices1148(k){const out=[k];const cand=[0,1,2,3,4,5,6,7].filter(x=>{const d=Math.min((x-k+8)%8,(k-x+8)%8);return d>=2;});
  for(let i=cand.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cand[i],cand[j]]=[cand[j],cand[i]];}
  for(const x of cand){if(out.length>=3)break;if(out.every(y=>Math.min((x-y+8)%8,(y-x+8)%8)>=2))out.push(x);}
  for(const x of cand){if(out.length>=3)break;if(!out.includes(x))out.push(x);}
  for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function bwRecFix1148(){const td=dstr(),o=bwRec1148()||{k:{},c:{},N:0,n:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.bw1148=o;return o;}
function bwAnswer1148(s,k){try{if(!s||s.done||s.st!=='choose')return null;k=+k;
  if(k===s.ans){BW1148.n.ok++;bwDone1148(s);return true;}
  s.wrong++;BW1148.n.wrong++;s.st='wrong';s.untilMs=bwMs1148()+2400;try{const o=bwRecFix1148();o.w=(+o.w||0)+1;persist();}catch(e){}try{sfx('miss');}catch(e){}bwPanel1148(true);return false;}catch(e){bwErr1148(e);return null;}}
function bwScare1148(s){s.st='scare';s.untilMs=bwMs1148()+2800;s.ch=null;BW1148.n.scare++;try{sfx('miss');}catch(e){}bwPanel1148(true);}
function bwReset1148(s){s.st='idle';s.ch=null;bwPanel1148(true);}
function bwDrop1148(s){try{scene.remove(s.grp);for(const g of (s.grp.userData.own||[]))g.dispose();if(s.patch){scene.remove(s.patch);for(const g of (s.patch.userData.own||[]))g.dispose();}}catch(e){}const i=BW1148.list.indexOf(s);if(i>=0)BW1148.list.splice(i,1);bwPanel1148(true);}
function bwClear1148(){for(const s of BW1148.list.slice())bwDrop1148(s);BW1148.next=0;}
function bwDone1148(s){if(s.done)return;s.done=true;s.st='done';BW1148.n.done++;const K=s.k,o=bwRecFix1148(),td=dstr(),isNew=!o.k[K.id];
  try{bwPatch1148(s);}catch(e){bwErr1148(e);}
  if(isNew){o.k[K.id]=td;BW1148.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;const kinds=bwKinds1148();let c=isNew?BW_NEW1148:0,sd=0;
  const dn=BW_DIR1148[s.ans];
  let msg=isNew?`🌼 맞았어요! ${dn}에 ${K.nm}밭이 있어요 🪙${BW_NEW1148} · 꽃밭 ${kinds}/${BWK1148.length}`:`🌼 맞았어요! ${dn}에 ${K.nm}밭 · 오늘 ${Math.min(o.n,BW_GOAL1148)}/${BW_GOAL1148}`;
  if(o.n>=BW_GOAL1148&&o.b!==td){o.b=td;BW1148.n.bonus++;c+=BW_RW1148;sd=1;msg=`🐝 오늘 벌통 ${BW_GOAL1148}곳에서 꽃밭 찾기 완료! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  try{if(s.fp)cBurst('spark',{x:s.fp.x,y:s.fp.y+0.6,z:s.fp.z},12,0.8);}catch(e){}try{sfx(isNew||sd?'rare':'hop');}catch(e){}
  toast(msg,isNew||sd?3:2);BW1148.last=msg;BW1148.next=Math.max(BW1148.next,now+R(50,90));bwPanel1148(true);
  if(o.N===1)setTimeout(()=>{try{tip('bw1148','🐝 꿀벌은 꽃밭을 찾으면 벌집에 돌아와 8자 춤을 춰요. 엉덩이를 흔들며 똑바로 가는 쪽이 꽃밭 방향이고(위쪽 = 해 쪽), 흔드는 시간이 길수록 꽃밭이 멀어요!');}catch(e){}},2600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function bwFrame1148(dt){try{BW1148.fr++;if(!started)return;const ok=bwPlaceOk1148();
  if(BW1148.reg!==(REG&&REG.id)){BW1148.reg=REG&&REG.id;BW1148.next=now+R(45,75);}
  if(ok&&!isNight&&!BW1148.noAuto&&now>BW1148.next&&!BW1148.list.length){const s=bwSpawn1148();BW1148.next=now+(s?R(90,150):10);}
  const P0=paused(),ms=bwMs1148();
  for(const s of BW1148.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){bwDrop1148(s);continue;}
    const vis=ok&&!isNight;s.grp.visible=vis;if(s.patch)s.patch.visible=vis;if(!vis){if(s.st!=='done'&&s.st!=='idle')bwReset1148(s);continue;}
    if(s.st==='watch'||s.st==='choose'||s.st==='wrong'){if(P0||d>BW_NEAR1148+3)bwReset1148(s);else if(player.speed>BW_SCARE1148&&d<8)bwScare1148(s);}
    if(s.st==='watch'&&ms>s.untilMs){s.st='choose';if(!s.ch)s.ch=bwChoices1148(s.ans);bwPanel1148(true);}
    if(s.st==='wrong'&&ms>s.untilMs){s.st='watch';s.ch=bwChoices1148(s.ans);s.danceT0=ms;s.untilMs=ms+2*BW_CYC1148;bwPanel1148(true);}
    if(s.st==='scare'&&ms>s.untilMs)bwReset1148(s);
    if(d<50)bwAnim1148(s,dt);}}catch(e){bwErr1148(e);}}
{const _uf1148=updFx;updFx=function(dt,t){const o=_uf1148.apply(this,arguments);bwFrame1148(dt);return o;};}
{const _br1148=buildRegion;buildRegion=function(){bwClear1148();BW1148.reg=null;return _br1148.apply(this,arguments);};}
/* ---------- 벌집 안 창(8자 춤) ---------- */
let BW_HEX1148='';
function bwHex1148(){if(BW_HEX1148)return BW_HEX1148;const r=7.2,w=Math.sqrt(3)*r,out=[];
  for(let row=-7;row<=7;row++)for(let col=-6;col<=6;col++){const cx=col*w+(row&1?w/2:0),cy=row*r*1.5;if(Math.abs(cx)>70||Math.abs(cy)>70)continue;
    const p=[];for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;p.push((cx+Math.cos(a)*(r-0.6)).toFixed(1)+','+(cy+Math.sin(a)*(r-0.6)).toFixed(1));}out.push(`<polygon points="${p.join(' ')}"/>`);}
  return BW_HEX1148=out.join('');}
function bwBeeSvg1148(cls,tf){return `<g class="${cls}" transform="${tf}"><g class="bwWg"><ellipse cx="-4.6" cy="-1" rx="3.6" ry="6" transform="rotate(-28 -4.6 -1)"/><ellipse cx="4.6" cy="-1" rx="3.6" ry="6" transform="rotate(28 4.6 -1)"/></g>`+
  `<ellipse class="bwBd" cx="0" cy="2.4" rx="4.6" ry="7.2"/><rect class="bwSt" x="-4.4" y="1" width="8.8" height="1.9" rx=".8"/><rect class="bwSt" x="-3.9" y="5" width="7.8" height="1.8" rx=".8"/><circle class="bwHd" cx="0" cy="-6.6" r="3.4"/></g>`;}
function bwArrow1148(k){return `<svg viewBox="-12 -12 24 24" aria-hidden="true"><g transform="rotate(${k*45})"><path d="M0 -10 L7 -2 L2.4 -2 L2.4 9 L-2.4 9 L-2.4 -2 L-7 -2 Z"/></g></svg>`;}
/* 춤추는 벌의 자리(시간 → x,y,방향) */
function bwDancePos1148(k,ms){const th=k*Math.PI/4,u={x:Math.sin(th),y:-Math.cos(th)},p={x:Math.cos(th),y:Math.sin(th)},L=44,Rr=L/2;
  const cyc=Math.floor(ms/BW_CYC1148),tt=ms-cyc*BW_CYC1148,side=cyc%2?1:-1;
  if(tt<BW_WAG1148){const q=tt/BW_WAG1148,w=Math.sin(q*Math.PI*2*9)*3.2;return {x:u.x*(-Rr+L*q)+p.x*w,y:u.y*(-Rr+L*q)+p.y*w,a:th*180/Math.PI+Math.sin(q*Math.PI*2*9)*18,wag:1,q};}
  const f=(tt-BW_WAG1148)/(BW_CYC1148-BW_WAG1148)*Math.PI;
  const x=Rr*(u.x*Math.cos(f)+side*p.x*Math.sin(f)),y=Rr*(u.y*Math.cos(f)+side*p.y*Math.sin(f));
  const dx=Rr*(-u.x*Math.sin(f)+side*p.x*Math.cos(f)),dy=Rr*(-u.y*Math.sin(f)+side*p.y*Math.cos(f));
  return {x,y,a:Math.atan2(dx,-dy)*180/Math.PI,wag:0,q:0};}
document.body.insertAdjacentHTML('beforeend','<div id="bw1148p" role="dialog" aria-label="꿀벌 8자 춤"><button type="button" class="x" aria-label="닫기">✕</button><b></b><small></small><div class="sv"></div><span class="ch"></span></div>');
function bwPanS1148(){for(const s of BW1148.list)if(s.st==='watch'||s.st==='choose'||s.st==='wrong')return s;return null;}
function bwPanel1148(force){const el=$('#bw1148p');if(!el)return;try{const s=bwPanS1148();
  if(!s||!started||paused()){if(el.classList.contains('on')){el.classList.remove('on');BW1148.pan=null;}return;}
  const key=s.id+'|'+s.st+'|'+s.ans+'|'+(s.ch?s.ch.join(','):'')+'|'+innerWidth+'x'+innerHeight;
  if(force||el.dataset.k!==key||!el.classList.contains('on')){el.dataset.k=key;BW1148.n.pan++;
    const B=el.querySelector('b'),Sm=el.querySelector('small'),C=el.querySelector('.ch'),V=el.querySelector('.sv');
    if(V.dataset.id!==String(s.id)){V.dataset.id=String(s.id);
      V.innerHTML=`<svg viewBox="-62 -62 124 124" aria-hidden="true"><rect x="-62" y="-62" width="124" height="124" rx="12" class="bwBg"/><g class="bwHx">${bwHex1148()}</g>`+
        `<g class="bwSun" transform="translate(0 -52)"><circle r="5.5"/><path d="M0 -9V-7.4M0 7.4V9M-9 0H-7.4M7.4 0H9M-6.4 -6.4L-5.2 -5.2M5.2 5.2L6.4 6.4M-6.4 6.4L-5.2 5.2M5.2 -5.2L6.4 -6.4"/></g>`+
        `<text class="bwUp" x="0" y="-40" text-anchor="middle">위 = 해 쪽</text><line class="bwTr" x1="0" y1="0" x2="0" y2="0"/>`+
        [[-44,30,70],[44,34,-110],[-40,-14,120],[42,-20,-60]].map(([x,y,a])=>bwBeeSvg1148('bwF',`translate(${x} ${y}) rotate(${a})`)).join('')+bwBeeSvg1148('bwD','translate(0 0)')+`</svg>`;}
    el.dataset.st=s.st;
    if(s.st==='watch'){B.textContent='🐝 꿀벌 8자 춤을 봐요';Sm.textContent='엉덩이 흔들며 가는 쪽 = 꽃밭';}
    else if(s.st==='choose'){B.textContent='🌼 꽃밭은 어느 쪽?';Sm.textContent='흔들며 간 쪽 (위 = 해 쪽)';}
    else{B.textContent='아쉬워요! 다시 잘 봐요';Sm.textContent='엉덩이를 흔들 때 가는 쪽을 봐요';}
    const chK=s.st==='choose'&&s.ch?s.ch.join(','):'';
    if(C.dataset.k!==chK){C.dataset.k=chK;C.innerHTML=chK?s.ch.map(k=>`<button type="button" data-k="${k}" aria-label="${BW_DIR1148[k]}">${bwArrow1148(k)}</button>`).join(''):'';}
    el.classList.toggle('cho',s.st==='choose');el.classList.add('on');
    /* 가운데에 두되 버튼·지도·알림과 겹치면 가장 가까운 빈자리로(v1.144.1 공용) */
    el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';bwPlacePan1148(el);}
  /* 춤추는 벌 움직이기 */
  const ms=bwMs1148()-s.danceT0,D=el.querySelector('.bwD'),Tr=el.querySelector('.bwTr');
  if(D){const q=ms<0?{x:0,y:0,a:s.ans*45,wag:0}:bwDancePos1148(s.ans,ms);D.setAttribute('transform',`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${q.a.toFixed(0)})`);
    if(Tr){const th=s.ans*Math.PI/4,ux=Math.sin(th),uy=-Math.cos(th);Tr.setAttribute('x1',(-22*ux).toFixed(1));Tr.setAttribute('y1',(-22*uy).toFixed(1));Tr.setAttribute('x2',(22*ux).toFixed(1));Tr.setAttribute('y2',(22*uy).toFixed(1));Tr.style.opacity=q.wag?'0.55':'0.12';}
    BW1148.pan={id:s.id,st:s.st,ans:s.ans,ch:s.ch?s.ch.slice():null,x:+q.x.toFixed(1),y:+q.y.toFixed(1),wag:q.wag};}}catch(e){bwErr1148(e);}}
/* 창 자리: 알림·이름표는 잠깐이라 무시하고 버튼·지도·조이스틱만 피해요(못 찾으면 알림까지 피하는 공용 방식) */
function bwPlacePan1148(el){const keep=LB_OBS1144.slice();let pl=null;try{LB_OBS1144.length=0;LB_OBS1144.push('#tl','#joy');pl=lbPlace1144(el,{});}catch(e){}finally{LB_OBS1144.length=0;LB_OBS1144.push(...keep);}
  if(!pl||!pl.ok){el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';try{pl=lbPlace1144(el,{});}catch(e){}}
  BW1148.pass=pl&&pl.ok?(pl.pass||0):-1;BW1148.why=pl&&!pl.ok?pl.why:'';if(pl&&pl.moved)BW1148.n.move++;}
setInterval(bwPanel1148,40);
{const el=$('#bw1148p');
  el.addEventListener('pointerdown',e=>{try{e.stopPropagation();const s=bwPanS1148();if(!s)return;
    if(e.target.closest('button.x')){e.preventDefault();bwReset1148(s);return;}
    const b=e.target.closest('button[data-k]');if(b&&s.st==='choose'){e.preventDefault();bwAnswer1148(s,b.dataset.k);}}catch(x){bwErr1148(x);}});
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup','wheel'])el.addEventListener(k,e=>e.stopPropagation());}
/* ---------- 벌통 이름표 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="bw1148" role="group" aria-label="꿀벌 벌통"><b></b><small></small></div>');
try{LB_OBS1144.push('#bw1148.on','#bw1148p.on');}catch(e){}
const _bwV1148=new T.Vector3();
function bwNear1148(o){o=o||{};let b=null,bd=1e9;for(const s of BW1148.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function bwScr1148(s,h){_bwV1148.set(s.P.x,s.P.y+(h||1.3),s.P.z).project(camera);if(_bwV1148.z>1||_bwV1148.z<-1)return null;
  const x=(_bwV1148.x+1)/2*innerWidth,y=(1-_bwV1148.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function bwHide1148(el){el.classList.remove('on','tap');BW1148.lab=null;}
function bwLabel1148(){const el=$('#bw1148');if(!el)return;try{if(!started||paused()||!bwPlaceOk1148()||!BW1148.list.length||isNight||bwPanS1148())return bwHide1148(el);
  let best=null,bd=1e9;for(const s of BW1148.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?10:22))continue;let p=null;for(const h of (d<4.5?[1.5,1.15,0.8]:[1.6,1.1]))if((p=bwScr1148(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return bwHide1148(el);const s=best.s,K=s.k,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent=`🌼 ${K.nm}밭을 찾았어요 ✓`;Sm.textContent=K.fact;}
  else if(s.st==='scare'){st='scare';B.textContent='🐝 벌들이 놀랐어요!';Sm.textContent='살금살금 다가가 가만히 봐요';}
  else if(best.d<BW_NEAR1148){st='tap';B.textContent=s.wrong?'👀 다시 춤 보기':'👀 꿀벌 춤 보기';Sm.textContent='꿀벌이 꽃밭 있는 쪽을 춤으로 알려 줘요';}
  else{st='far';B.textContent='🐝 벌통에 꿀벌이 붕붕';Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5)el.style.left=Math.round(cx)+'px';
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const pl=lbPlace1144(el,{});BW1148.pass=pl.pass||0;if(pl.moved)BW1148.n.move++;
  if(!pl.ok){BW1148.hudHide++;BW1148.hidWhy='ob:'+pl.why;return bwHide1148(el);}
  BW1148.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');bwErr1148(e);}}
setInterval(bwLabel1148,150);
{const el=$('#bw1148');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();BW1148.n.tap++;const nr=bwNear1148({undone:true});if(nr&&nr.d<BW_NEAR1148+0.5){bwWatch1148(nr.s);bwLabel1148();}}catch(x){bwErr1148(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="bw1148s">
#bw1148{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(255,251,236,.95);color:#5a4410;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.18);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #e8c25a;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#bw1148.on{display:block}#bw1148 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#bw1148 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#bw1148.tap{pointer-events:auto;cursor:pointer;border-color:#e0a82a;background:rgba(255,246,214,.97);padding:7px 14px 8px;animation:bw1148p 1.4s ease-in-out infinite}#bw1148.tap b{font-size:17px}
#bw1148[data-st=scare]{border-color:#e89a5a}#bw1148.ob{border-color:#7cc46a;color:#2f4a24;background:rgba(246,252,238,.96)}
@keyframes bw1148p{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.18),0 0 0 0 rgba(224,168,42,.45)}50%{box-shadow:0 2px 6px rgba(0,0,0,.18),0 0 0 7px rgba(224,168,42,0)}}
#bw1148p{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);display:none;grid-template-columns:auto;grid-template-areas:'b' 's' 'v' 'c';justify-items:center;background:rgba(255,250,232,.97);color:#5a4410;border:2px solid #e0b23d;border-radius:18px;padding:8px 12px 10px;box-shadow:0 4px 14px rgba(0,0,0,.25);width:236px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none}
#bw1148p.on{display:grid}#bw1148p>b{grid-area:b}#bw1148p>small{grid-area:s}#bw1148p>.sv{grid-area:v}#bw1148p>.ch{grid-area:c}
#bw1148p b{font:16px/1.2 'Jua',system-ui,sans-serif;padding:0 26px}#bw1148p small{font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:2px 0 4px;padding:0 16px}
#bw1148p .sv svg{display:block;width:150px;height:150px}
#bw1148p .x{position:absolute;right:4px;top:4px;width:44px;height:44px;border:0;background:none;color:#8a6a30;font:20px/1 system-ui,sans-serif;cursor:pointer;border-radius:12px}
#bw1148p .ch{display:none;gap:10px;justify-content:center;margin-top:8px}#bw1148p.cho .ch{display:flex}
#bw1148p .ch button{width:56px;height:50px;border-radius:12px;border:2px solid #e0b23d;background:#fff6d8;cursor:pointer;padding:0;touch-action:none}
#bw1148p .ch button:active{background:#ffe9a0}#bw1148p .ch svg{width:30px;height:30px;display:block;margin:auto}#bw1148p .ch path{fill:#7a5410}
#bw1148p[data-st=wrong]{border-color:#e89a5a}
@media (max-width:519px){#bw1148p{width:220px;padding:6px 8px 8px}#bw1148p .sv svg{width:124px;height:124px}#bw1148p b{font-size:15px;padding:0 30px}#bw1148p small{padding:0 6px}#bw1148p .ch{gap:8px;margin-top:6px}#bw1148p .ch button{width:54px;height:48px}}
#bw1148p .bwBg{fill:#e2a93a}#bw1148p .bwHx polygon{fill:#f2c75a;stroke:#c98f22;stroke-width:.8}
#bw1148p .bwSun circle{fill:#ffdf5a;stroke:#e07a1a;stroke-width:1.4}#bw1148p .bwSun path{stroke:#e07a1a;stroke-width:1.6;stroke-linecap:round}
#bw1148p .bwUp{font:7px 'Gowun Dodum',system-ui,sans-serif;fill:#6a4410}
#bw1148p .bwTr{stroke:#fff;stroke-width:2.4;stroke-dasharray:3 3;stroke-linecap:round}
#bw1148p .bwWg ellipse{fill:#fff;opacity:.75;stroke:#a8b8c8;stroke-width:.5}#bw1148p .bwBd{fill:#f0c02c;stroke:#3a2a10;stroke-width:.7}#bw1148p .bwSt{fill:#2a1e10}#bw1148p .bwHd{fill:#2a1e10}
#bw1148p .bwF{opacity:.78}#bw1148p .bwD .bwBd{fill:#ffd23a;stroke-width:1}
@media (max-height:400px) and (min-width:520px){#bw1148p{width:384px;padding:8px 10px 8px;grid-template-columns:136px 1fr;grid-template-rows:auto auto 1fr;grid-template-areas:'v b' 'v s' 'v c';column-gap:8px;align-items:start}#bw1148p .sv svg{width:136px;height:136px}#bw1148p b{padding:6px 30px 0 4px}#bw1148p small{margin:2px 0 4px;padding:0 4px}#bw1148p .ch{align-self:center;margin-top:0}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function bwFriendTick1148(){try{if(typeof cmpPet198!=='function'||BW1148.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!bwPlaceOk1148()||isNight)return;const nr=bwNear1148({undone:true});if(!nr||nr.d>22)return;
  const t=`${p.nm}: 저기 벌통이 있어! 꿀벌은 춤으로 꽃밭이 어느 쪽인지 알려 준대. 같이 보자 🐝`;
  if(cmpSay198(t,5)){BW1148.saidD=dstr();BW1148.n.say++;BW1148.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){bwErr1148(e);}}
setInterval(bwFriendTick1148,900);
A13('bw4',3,'꿀벌 춤 박사','꿀벌 8자 춤을 보고 꽃밭 4가지(토끼풀꽃·유채꽃·해바라기·라벤더) 찾기',()=>bwKinds1148(),BWK1148.length,{c:120,s:3},'꿀벌 춤 박사');
/* 길잡이 */
function bwAim1148(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:bwNear1148({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.75,Math.min(0.2,Math.atan2(P.y+0.6-camera.position.y,Math.max(0.5,nr.d))+0.1));return nr;}
{const _go1148=goGo1300;goGo1300=function(go){if(go==='bw1148'){$('#quest').classList.remove('on');G1300.go++;BW1148.n.go++;
  try{const nr=bwAim1148();toast(nr?`🐝 저 앞 벌통을 봐요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요. 가까이 가서 꿀벌 춤을 봐요`:'🐝 낮에 숲·물가에서 나무 벌통을 찾아봐요. 꿀벌이 춤으로 꽃밭을 알려 줘요',2.8);}catch(e){bwErr1148(e);}return;}
  return _go1148.apply(this,arguments);};}
{const _g1148=goals1300;goals1300=function(){const G=_g1148.apply(this,arguments);try{
  if(bwPlaceOk1148()&&!isNight&&!bwBonusToday1148()&&!G.some(g=>g.k==='bw1148')){const nr=bwNear1148({undone:true});if(nr&&nr.d<45){const n=bwToday1148();
    const it={k:'bw1148',t:`🐝 꿀벌 춤 ${n}/${BW_GOAL1148}`,sub:`춤을 보고 꽃밭 쪽을 맞혀요 · 꽃밭 ${bwKinds1148()}/${BWK1148.length}`,r:Math.min(0.99,n/BW_GOAL1148),rw:`🪙${BW_RW1148} ✨1`,btn:'벌통 찾기',go:'bw1148'};
    let i=-1;for(const k of ['dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){bwErr1148(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{BW1148:{get:()=>BW1148,configurable:true},bwSpawn1148:{value:bwSpawn1148,configurable:true},bwClear1148:{value:bwClear1148,configurable:true},
  bwFrame1148:{value:bwFrame1148,configurable:true},bwN1148:{value:bwN1148,configurable:true},bwKinds1148:{value:bwKinds1148,configurable:true},bwToday1148:{value:bwToday1148,configurable:true},
  bwNear1148:{value:bwNear1148,configurable:true},bwAim1148:{value:bwAim1148,configurable:true},bwLabel1148:{value:bwLabel1148,configurable:true},bwPanel1148:{value:bwPanel1148,configurable:true},bwWatch1148:{value:bwWatch1148,configurable:true},
  bwAnswer1148:{value:bwAnswer1148,configurable:true},bwDone1148:{value:bwDone1148,configurable:true},bwScare1148:{value:bwScare1148,configurable:true},bwChoices1148:{value:bwChoices1148,configurable:true},
  bwDirXZ1148:{value:bwDirXZ1148,configurable:true},bwSunXZ1148:{value:bwSunXZ1148,configurable:true},bwDancePos1148:{value:bwDancePos1148,configurable:true},BWK1148:{value:BWK1148,configurable:true},
  goals1148:{value:()=>goals1300(),configurable:true},goGo1148:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
