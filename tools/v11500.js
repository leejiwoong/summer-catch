/* ================= v1.150 개구리 알 연못 (올챙이가 자라는 순서 맞히기, C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 9~16m에 작은 연못이 생겨요(한 번에 하나).
     연못에는 개구리 알 덩어리(두꺼비는 긴 끈 알), 헤엄치는 올챙이, 뒷다리가 나온 올챙이, 연잎 위 아기 개구리가 함께 있어요.
   - 연못 5m 안에 가면 이름표가 '👀 자라는 순서 맞히기' 버튼이 돼요. 누르면 카드 4장(알·올챙이·뒷다리 올챙이·아기 개구리)이 섞여 나오고,
     먼저 생기는 것부터 차례로 누르면 돼요(새 놀이: 순서 맞히기). 틀리면 카드가 흔들리고, 두 번 틀리면 다음 카드가 반짝여 알려 줘요.
     다 맞히면 아기 개구리가 연못가로 폴짝 뛰어나와요. 고르는 동안 뛰거나 빨리 걸으면 올챙이들이 놀라 숨어요(잠깐 뒤 다시).
   - 개구리 4가지: 참개구리, 청개구리, 두꺼비, 아주 가끔(약 10%) 금개구리.
   - 처음 만난 개구리는 🪙15, 오늘 연못 2곳이면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🐸 개구리 연못 n/2'·'연못 찾기',
     업적 '개구리 박사'(4가지, 🪙120 ✨3, 칭호).
   - 저장: 형식 v13 그대로. save.trk.fg1150 {k:{종류:처음 만난 날},c:{종류:맞힌 수},N,d,n,b,w(틀린 수)}는 맞혔을 때·틀렸을 때만 써요.
*/
const FG1150={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,pan:null,hudHide:0,hidWhy:'',why:'',fr:0,pass:0,
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,open:0,scare:0,wrong:0,ok:0,pick:0,tap:0,move:0,pan:0,hop:0,hint:0}};
const FG_SC1150=1.8,FG_GOAL1150=2,FG_RW1150=30,FG_NEW1150=15,FG_NEAR1150=5,FG_SCARE1150=2.4,FG_OKMS1150=2600;
const FG_STN1150=['알','올챙이','뒷다리 올챙이','아기 개구리'],FG_PRN1150=['알','올챙이','뒷다리','개구리'];
const FGK1150=[
  {id:'cham',nm:'참개구리',w:4,egg:'mass',tad:0x4a4630,frog:0x7c9a48,spot:0x3a4a24,dot:0x1c1c1c,
    fact:'참개구리는 봄에 논과 연못에 둥근 알 덩어리를 낳아요. 알 하나하나가 투명한 젤리에 싸여 있어 다치지 않아요.'},
  {id:'cheong',nm:'청개구리',w:3,egg:'small',tad:0x6a6638,frog:0x62c446,dot:0x6a5428,
    fact:'청개구리는 작은 알 덩어리를 물풀에 붙여 낳아요. 아기 개구리는 발가락 끝 빨판으로 풀잎에도 척 붙어요.'},
  {id:'toad',nm:'두꺼비',w:3,egg:'string',tad:0x1e1c1a,frog:0x9a7650,dot:0x141414,
    fact:'두꺼비는 긴 끈처럼 이어진 알을 물풀에 감아 낳아요. 까만 올챙이들은 떼를 지어 헤엄쳐요.'},
  {id:'gold',nm:'금개구리',w:0,rare:1,egg:'mass',tad:0x5a5634,frog:0x8cc04a,stripe:0xe8c23a,dot:0x1c1c1c,
    fact:'금개구리는 등에 금빛 줄이 두 개 있는 귀한 개구리예요. 우리나라에만 살아서 소중히 지켜 줘야 해요.'}];
const FGI1150={};for(const k of FGK1150)FGI1150[k.id]=k;
function fgErr1150(e){if(!FG1150.err){FG1150.err=String(e&&e.stack||e);console.warn('fg1150',e);}}
function fgRec1150(){try{const s=save.trk&&save.trk.fg1150;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function fgKinds1150(){const r=fgRec1150();if(!r||!r.k||typeof r.k!=='object')return 0;return FGK1150.filter(k=>r.k[k.id]).length;}
function fgN1150(){const r=fgRec1150();return (r&&+r.N)||0;}
function fgToday1150(){const r=fgRec1150();return r&&r.d===dstr()?(+r.n||0):0;}
function fgBonusToday1150(){const r=fgRec1150();return !!(r&&r.b===dstr());}
function fgKnown1150(id){const r=fgRec1150();return !!(r&&r.k&&r.k[id]);}
function fgPlaceOk1150(){try{return csPlaceOk1126();}catch(e){return false;}}
function fgMs1150(){return performance.now();}
function fgHex1150(c){return '#'+(c>>>0).toString(16).padStart(6,'0');}
function fgPickK1150(o){if(o&&o.kind&&FGI1150[o.kind])return FGI1150[o.kind];
  const rareP=fgKnown1150('gold')?0.07:fgN1150()>=6?0.2:0.1;if(Math.random()<rareP)return FGI1150.gold;
  let tot=0;for(const k of FGK1150)tot+=k.w;let r=Math.random()*tot;for(const k of FGK1150){if(!k.w)continue;r-=k.w;if(r<=0)return k;}return FGK1150[0];}
function fgGroundOk1150(x,z,R){try{return dfGroundOk1144(x,z,R);}catch(e){return true;}}
/* 다른 웅덩이·연못·벌통도 개구리 연못을 피해요 */
{const _wg1150=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1150.apply(this,arguments))return false;try{for(const s of FG1150.list)if(Math.hypot(s.P.x-x,s.P.z-z)<R+s.R+4)return false;}catch(e){}return true;};}
/* 올챙이(앞 = -z, 꼬리는 +z 쪽에서 흔들어요) */
function fgTad1150(K,legs){const S=FG_SC1150,ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1)),lam=wsLam1142(K.tad);
  const g=new T.Group(),b=new T.Mesh(ball,lam);b.scale.set(0.026*S,0.018*S,0.034*S);g.add(b);
  const tg=wsMat1142('fg_tail',()=>{const p=new T.PlaneGeometry(1,1);p.rotateY(Math.PI/2);p.translate(0,0,0.5);return p;});
  const tm=wsMat1142('fgtl'+K.tad,()=>new T.MeshLambertMaterial({color:K.tad,side:T.DoubleSide,transparent:true,opacity:0.85}));
  const pv=new T.Group();pv.position.set(0,0,0.026*S);const t=new T.Mesh(tg,tm);t.scale.set(1,0.022*S,0.07*S);pv.add(t);g.add(pv);
  if(legs)for(const sd of [1,-1]){const l=new T.Mesh(box,lam);l.scale.set(0.006*S,0.005*S,0.026*S);l.position.set(sd*0.018*S,-0.004*S,0.028*S);l.rotation.y=sd*0.5;g.add(l);}
  return {g,tail:pv};}
/* 아기 개구리(앞 = -z) */
function fgFrog1150(K){const S=FG_SC1150;
  const geo=wsMat1142('fg_frog',()=>{const root=new T.Group(),ms=[],ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1));
    const add=(geo,sx,sy,sz,x,y,z,ry)=>{const m=new T.Mesh(geo);m.scale.set(sx,sy,sz);m.position.set(x,y,z);if(ry)m.rotation.y=ry;root.add(m);ms.push(m);};
    add(ball,0.034,0.024,0.042,0,0.026,0);add(ball,0.025,0.02,0.024,0,0.034,-0.034);
    for(const sd of [1,-1]){add(ball,0.009,0.009,0.009,sd*0.015,0.052,-0.038);add(box,0.012,0.012,0.042,sd*0.032,0.012,0.008,sd*0.35);add(box,0.008,0.024,0.008,sd*0.02,0.01,-0.03);}
    return wsMerge1142(ms,root);});
  const g=new T.Group(),m=new T.Mesh(geo,wsLam1142(K.frog));m.scale.setScalar(S);g.add(m);
  if(K.stripe){const st=wsMat1142('fg_frogst',()=>{const root=new T.Group(),ms=[],box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1));for(const sd of [1,-1]){const b=new T.Mesh(box);b.scale.set(0.005,0.004,0.06);b.position.set(sd*0.016,0.049,-0.01);root.add(b);ms.push(b);}return wsMerge1142(ms,root);});
    const sm=new T.Mesh(st,wsLam1142(K.stripe));sm.scale.setScalar(S);g.add(sm);}
  if(K.spot){const sp=wsMat1142('fg_frogsp',()=>{const root=new T.Group(),ms=[],ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6));for(const [x,z] of [[0.012,0.004],[-0.014,0.014],[0.004,0.022]]){const b=new T.Mesh(ball);b.scale.set(0.008,0.004,0.008);b.position.set(x,0.048,z);root.add(b);ms.push(b);}return wsMerge1142(ms,root);});
    const pm=new T.Mesh(sp,wsLam1142(K.spot));pm.scale.setScalar(S);g.add(pm);}
  return g;}
/* 알 덩어리 / 두꺼비 끈 알(연못마다 새로 만들어 연못을 치울 때 버려요) */
function fgEggs1150(K,cx,cz){const root=new T.Group(),je=[],dt=[],ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),S=FG_SC1150;
  const put=(x,y,z,r)=>{const a=new T.Mesh(ball);a.scale.setScalar(r);a.position.set(x,y,z);root.add(a);je.push(a);const d=new T.Mesh(ball);d.scale.setScalar(r*0.36);d.position.set(x,y+r*0.25,z);root.add(d);dt.push(d);};
  if(K.egg==='string'){for(let i=0;i<34;i++){const t=i/33,a=t*Math.PI*3.2;put(cx+(t-0.5)*0.75,0.03+Math.sin(a*1.7)*0.006,cz+Math.sin(a)*0.1,0.016*S);}}
  else{const n=K.egg==='small'?14:28,rr=K.egg==='small'?0.11:0.17,r=K.egg==='small'?0.013*S:0.016*S;
    for(let i=0;i<n;i++){const a=R(0,6.28),q=Math.sqrt(Math.random())*rr;put(cx+Math.cos(a)*q,0.026+R(0,0.035)*(1-q/rr),cz+Math.sin(a)*q,r);}}
  const g1=wsMerge1142(je,root),g2=wsMerge1142(dt,root);
  const jm=wsMat1142('fgjelly',()=>new T.MeshLambertMaterial({color:0xf2f8f2,transparent:true,opacity:0.8,depthWrite:false}));
  const grp=new T.Group();grp.add(new T.Mesh(g2,wsLam1142(K.dot)));const jm2=new T.Mesh(g1,jm);jm2.renderOrder=2;grp.add(jm2);return {grp,own:[g1,g2]};}
function fgSpawn1150(o){o=o||{};try{if(!fgPlaceOk1150()&&!o.force)return null;if(FG1150.list.length>=(o.cap||1)&&!o.force)return null;
  const K=fgPickK1150(o),PR=o.R||R(1.3,1.6);let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist+PR:R(9,16),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(fgGroundOk1150(x,z,PR)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){FG1150.n.fail++;return null;}
  let wy=heightAt(P.x,P.z);for(let i=0;i<8;i++){const a=i*Math.PI/4;wy=Math.max(wy,heightAt(P.x+Math.cos(a)*PR,P.z+Math.sin(a)*PR));}P.y=wy+0.05;
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);const disc=wsMat1142('disc',()=>new T.CircleGeometry(1,32));
  const bank=new T.Mesh(disc,wsMat1142('bank',()=>new T.MeshLambertMaterial({color:0x4a3a26,polygonOffset:true,polygonOffsetFactor:-1})));bank.rotation.x=-Math.PI/2;bank.scale.setScalar(PR+0.3);bank.position.y=-0.012;grp.add(bank);
  const water=new T.Mesh(disc,wsMat1142('water',()=>{const m=new T.MeshLambertMaterial({color:0x4f7f96,transparent:true,opacity:0.92,polygonOffset:true,polygonOffsetFactor:-2});m.emissive=new T.Color(0x16323e);return m;}));water.rotation.x=-Math.PI/2;water.scale.setScalar(PR);grp.add(water);
  const sky=new T.Mesh(disc,wsMat1142('sky',()=>new T.MeshBasicMaterial({color:0xcfe6f2,transparent:true,opacity:0.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})));sky.rotation.x=-Math.PI/2;sky.scale.set(PR*0.5,PR*0.3,1);sky.position.set(-PR*0.25,0.002,PR*0.28);grp.add(sky);
  /* 물가 돌·풀·물풀(한 기하로 합침) */
  const toMe=Math.atan2(player.z-P.z,player.x-P.x);
  {const root=new T.Group(),stn=[],gr=[],rd=[];
    for(let i=0;i<9;i++){const a=i*0.72+R(0,0.4),r=PR+R(0.08,0.28);const st=new T.Mesh(wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)));st.scale.set(R(0.05,0.1),R(0.03,0.05),R(0.05,0.09));st.position.set(Math.cos(a)*r,0,Math.sin(a)*r);root.add(st);stn.push(st);}
    for(let i=0;i<12;i++){const a=R(0,6.28),r=PR+R(0.05,0.3),h=R(0.25,0.45);const b=new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1)));b.scale.set(0.014,h,0.014);b.position.set(Math.cos(a)*r,h/2-0.02,Math.sin(a)*r);b.rotation.set(R(-0.2,0.2),0,R(-0.25,0.25));root.add(b);gr.push(b);}
    const ra=toMe+Math.PI+R(-0.6,0.6);for(let i=0;i<8;i++){const a=ra+R(-0.5,0.5),r=PR*R(0.85,1.05),h=R(0.5,0.85);const b=new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1)));b.scale.set(0.018,h,0.018);b.position.set(Math.cos(a)*r,h/2-0.02,Math.sin(a)*r);b.rotation.set(R(-0.12,0.12),0,R(-0.15,0.15));root.add(b);rd.push(b);}
    const g1=wsMerge1142(stn,root),g2=wsMerge1142(gr,root),g3=wsMerge1142(rd,root);grp.add(new T.Mesh(g1,wsLam1142(0x8a7c68)));grp.add(new T.Mesh(g2,wsLam1142(0x5c8f3a)));grp.add(new T.Mesh(g3,wsLam1142(0x7a8a3a)));grp.userData.own=[g1,g2,g3];}
  /* 연잎 3장 — 하나에 아기 개구리가 앉아 있어요 */
  const pads=[];for(let i=0;i<3;i++){const pad=new T.Mesh(disc,wsMat1142('pad',()=>new T.MeshLambertMaterial({color:0x4f8a34,polygonOffset:true,polygonOffsetFactor:-4})));const a=toMe+(i===0?R(0.9,1.3):i===1?R(-1.3,-0.9):Math.PI+R(-0.4,0.4)),r=PR*(i===0?0.55:0.62);pad.rotation.x=-Math.PI/2;pad.scale.setScalar(i===0?0.2:R(0.11,0.15));pad.position.set(Math.cos(a)*r,0.004,Math.sin(a)*r);grp.add(pad);pads.push(pad);}
  /* 알 덩어리는 갈대 쪽(먼 쪽) 물가에 */
  const ea=toMe+Math.PI+R(-0.5,0.5),ex=Math.cos(ea)*PR*0.6,ez=Math.sin(ea)*PR*0.6,eg=fgEggs1150(K,ex,ez);grp.add(eg.grp);grp.userData.own.push(...eg.own);
  const tads=[];for(let i=0;i<5;i++){const t=fgTad1150(K,i>=3);t.ph=R(0,6.28);t.r=R(0.25,0.6)*PR;t.sp=R(0.35,0.7)*(Math.random()<0.5?1:-1);t.cx=R(-0.15,0.15)*PR;t.cz=R(-0.15,0.15)*PR;t.x=0;t.z=0;t.y=0.02;t.h=0;grp.add(t.g);tads.push(t);}
  const frog=fgFrog1150(K),fp=pads[0].position;frog.position.set(fp.x,0.006,fp.z);frog.rotation.y=Math.atan2(-(Math.cos(toMe)*PR-fp.x),-(Math.sin(toMe)*PR-fp.z));grp.add(frog);
  const s={id:++FG1150.id,k:K,P,R:PR,grp,tads,frog,pad:{x:fp.x,z:fp.z},hop:null,eggAt:{x:ex,z:ez},done:false,born:now,st:'idle',seq:null,got:0,wrong:0,wrongNow:0,hint:false,shake:null,untilMs:0,dmin:1e9,agit:0};
  scene.add(grp);FG1150.list.push(s);FG1150.n.spawn++;fgAnim1150(s,0);return s;}catch(e){fgErr1150(e);return null;}}
function fgAnim1150(s,dt){const t=fgMs1150()/1000,sc=s.st==='scare';
  for(const q of s.tads){const sp=q.sp*(sc?3.2:1),a=q.ph+t*sp,r=q.r*(sc?0.45:1);const x=q.cx+Math.cos(a)*r,z=q.cz+Math.sin(a)*r*0.8;
    const dx=x-q.x,dz=z-q.z;if(Math.abs(dx)+Math.abs(dz)>1e-5)q.h=Math.atan2(-dx,-dz);q.x=x;q.z=z;const y=sc?-0.03:0.02+Math.sin(t*1.3+q.ph)*0.004;q.y+=(y-q.y)*Math.min(1,dt*6+0.02);
    q.g.position.set(x,q.y,z);q.g.rotation.set(0,q.h,0);q.tail.rotation.y=Math.sin(t*(sc?30:15)+q.ph)*0.5;}
  const f=s.frog;if(s.hop){const p=Math.min(1,(fgMs1150()-s.hop.t0)/800),e=p*p*(3-2*p);f.position.set(s.hop.x0+(s.hop.x1-s.hop.x0)*e,s.hop.y0+(s.hop.y1-s.hop.y0)*e+Math.sin(Math.PI*p)*0.32,s.hop.z0+(s.hop.z1-s.hop.z0)*e);if(p>=1)s.hop.end=true;}
  else{f.scale.y=1+Math.sin(t*3.1+s.id)*0.04;}}
/* 순서 맞히기 시작 */
function fgShuffle1150(){let a;do{a=[0,1,2,3];for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}}while(a[0]===0&&a[1]===1);return a;}
function fgOpen1150(s,o){o=o||{};try{if(!s||s.done||paused())return false;if(s.st==='order')return false;
  s.seq=o.seq?o.seq.slice():fgShuffle1150();s.got=0;s.wrongNow=0;s.hint=false;s.shake=null;s.st='order';FG1150.n.open++;FG1150.last='open';fgPanel1150(true);return true;}catch(e){fgErr1150(e);return false;}}
function fgRecFix1150(){const td=dstr(),o=fgRec1150()||{k:{},c:{},N:0,n:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.fg1150=o;return o;}
function fgPick1150(s,g){try{if(!s||s.st!=='order')return null;g=+g;FG1150.n.pick++;
  if(g===s.got){s.got++;s.wrongNow=0;s.hint=false;s.shake=null;try{sfx('tap');}catch(e){}
    if(s.got>=4){s.st='ok';s.untilMs=fgMs1150()+FG_OKMS1150;FG1150.n.ok++;fgDone1150(s);}fgPanel1150(true);return true;}
  if(g<s.got)return null;/* 이미 고른 카드 */
  s.wrong++;s.wrongNow++;FG1150.n.wrong++;s.shake={g,until:fgMs1150()+650};if(s.wrongNow>=2&&!s.hint){s.hint=true;FG1150.n.hint++;}
  try{const o=fgRecFix1150();o.w=(+o.w||0)+1;persist();}catch(e){}try{sfx('miss');}catch(e){}fgPanel1150(true);return false;}catch(e){fgErr1150(e);return null;}}
function fgScare1150(s){s.st='scare';s.untilMs=fgMs1150()+2800;s.got=0;s.seq=null;FG1150.n.scare++;try{sfx('miss');}catch(e){}fgPanel1150(true);}
function fgReset1150(s){if(!s.done){s.st='idle';s.got=0;s.seq=null;}else s.st='done';fgPanel1150(true);}
function fgDrop1150(s){try{scene.remove(s.grp);for(const g of (s.grp.userData.own||[]))g.dispose();}catch(e){}const i=FG1150.list.indexOf(s);if(i>=0)FG1150.list.splice(i,1);fgPanel1150(true);}
function fgClear1150(){for(const s of FG1150.list.slice())fgDrop1150(s);FG1150.next=0;}
function fgDone1150(s){if(s.done)return;s.done=true;FG1150.n.done++;const K=s.k,o=fgRecFix1150(),td=dstr(),isNew=!o.k[K.id];
  /* 아기 개구리가 내 쪽 연못가로 폴짝 */
  try{const a=Math.atan2(player.z-s.P.z,player.x-s.P.x),r=s.R+0.32,x1=Math.cos(a)*r,z1=Math.sin(a)*r,y1=heightAt(s.P.x+x1,s.P.z+z1)-s.P.y+0.01;
    s.hop={t0:fgMs1150()+350,x0:s.frog.position.x,y0:s.frog.position.y,z0:s.frog.position.z,x1,y1:Math.max(-0.3,Math.min(0.3,y1)),z1};s.frog.rotation.y=Math.atan2(-(x1-s.frog.position.x),-(z1-s.frog.position.z));s.frog.scale.y=1;FG1150.n.hop++;
    setTimeout(()=>{try{sfx('hop');}catch(e){}},400);}catch(e){fgErr1150(e);}
  if(isNew){o.k[K.id]=td;FG1150.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;const kinds=fgKinds1150();let c=isNew?FG_NEW1150:0,sd=0;
  let msg=isNew?`🐸 맞았어요! ${K.nm} 알이 이렇게 자라요 🪙${FG_NEW1150} · 개구리 ${kinds}/${FGK1150.length}`:`🐸 맞았어요! ${K.nm} 연못 · 오늘 ${Math.min(o.n,FG_GOAL1150)}/${FG_GOAL1150}`;
  if(o.n>=FG_GOAL1150&&o.b!==td){o.b=td;FG1150.n.bonus++;c+=FG_RW1150;sd=1;msg=`🐸 오늘 개구리 연못 ${FG_GOAL1150}곳 완료! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  try{cBurst('spark',{x:s.P.x,y:s.P.y+0.4,z:s.P.z},12,0.8);}catch(e){}try{sfx(isNew||sd?'rare':'hop');}catch(e){}
  toast(msg,isNew||sd?3:2);FG1150.last=msg;FG1150.next=Math.max(FG1150.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('fg1150','🐸 개구리는 알 → 올챙이(아가미로 숨 쉬어요) → 뒷다리 → 앞다리가 나오고 꼬리가 짧아지면 아기 개구리가 돼요. 이렇게 모습이 크게 바뀌며 자라는 걸 \'탈바꿈\'이라고 해요!');}catch(e){}},3200);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function fgFrame1150(dt){try{FG1150.fr++;if(!started)return;const ok=fgPlaceOk1150();
  if(FG1150.reg!==(REG&&REG.id)){FG1150.reg=REG&&REG.id;FG1150.next=now+R(50,85);}
  if(ok&&!isNight&&!FG1150.noAuto&&now>FG1150.next&&!FG1150.list.length){const s=fgSpawn1150();FG1150.next=now+(s?R(90,150):10);}
  const P0=paused(),ms=fgMs1150();
  for(const s of FG1150.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){fgDrop1150(s);continue;}
    const vis=ok&&!isNight;s.grp.visible=vis;if(!vis){if(s.st==='order'||s.st==='scare')fgReset1150(s);if(s.st==='ok')s.st='done';continue;}
    if(s.st==='order'){if(P0||d>FG_NEAR1150+3)fgReset1150(s);else if(player.speed>FG_SCARE1150&&d<8)fgScare1150(s);}
    if(s.st==='ok'&&(ms>s.untilMs||P0||d>FG_NEAR1150+6)){s.st='done';fgPanel1150(true);}
    if(s.st==='scare'&&ms>s.untilMs)fgReset1150(s);
    if(s.shake&&ms>s.shake.until){s.shake=null;fgPanel1150(true);}
    if(d<50)fgAnim1150(s,dt);}}catch(e){fgErr1150(e);}}
{const _uf1150=updFx;updFx=function(dt,t){const o=_uf1150.apply(this,arguments);fgFrame1150(dt);return o;};}
{const _br1150=buildRegion;buildRegion=function(){fgClear1150();FG1150.reg=null;return _br1150.apply(this,arguments);};}
/* ---------- 카드 그림(64×50) ---------- */
function fgStageSvg1150(K,g){const tc=fgHex1150(K.tad),fc=fgHex1150(K.frog),dc=fgHex1150(K.dot);
  let s=`<rect x="0" y="0" width="64" height="50" rx="8" fill="#cfe6ee"/><path d="M0 14 Q16 11 32 14 T64 13" stroke="#e8f6fa" stroke-width="1.4" fill="none" opacity=".8"/>`;
  if(g===0){if(K.egg==='string'){s+=`<path d="M5 30 C14 14 24 42 34 26 S52 16 59 30" stroke="#8eae9c" stroke-width="9.4" fill="none" stroke-linecap="round"/><path d="M5 30 C14 14 24 42 34 26 S52 16 59 30" stroke="#f2f8f2" stroke-width="7.8" fill="none" stroke-linecap="round"/>`;
      for(const [x,y] of [[7,27],[11,22],[15,21],[19,25],[23,31],[27,33],[31,29],[35,25],[39,21],[44,20],[49,21],[53,23],[57,27]])s+=`<circle cx="${x}" cy="${y}" r="1.6" fill="${dc}"/>`;}
    else{const sm=K.egg==='small',pts=sm?[[26,24],[32,22],[38,25],[29,30],[35,30],[32,26],[23,29]]:[[22,22],[28,19],[34,19],[40,22],[44,27],[19,28],[25,26],[31,24],[37,26],[41,32],[23,33],[29,31],[35,32],[30,37],[37,37]],r=sm?4.2:4.8;
      for(const [x,y] of pts)s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#eef6f0" stroke="#9cb8a8" stroke-width=".6" opacity=".92"/>`;for(const [x,y] of pts)s+=`<circle cx="${x+0.4}" cy="${y-0.5}" r="${sm?1.4:1.8}" fill="${dc}"/>`;}}
  else if(g===1||g===2){const big=g===2,cx=big?23:24,rx=big?9:8,ry=big?7:6.2;
    s+=`<path d="M${cx+rx-2} 23 Q40 19 46 24 T58 23 L58 25.5 Q50 30 46 27.5 T${cx+rx-2} 29 Z" fill="${tc}" opacity=".78"/>`;
    if(big)s+=`<path d="M29 29 L35 36 L30 40" stroke="${tc}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 30 L29 38 L24 41" stroke="${tc}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    s+=`<ellipse cx="${cx}" cy="26" rx="${rx}" ry="${ry}" fill="${tc}"/><circle cx="${cx-4.5}" cy="23.4" r="1.7" fill="#f4f4ea"/><circle cx="${cx-4.8}" cy="23.4" r=".9" fill="#111"/>`;}
  else{s+=`<ellipse cx="32" cy="43" rx="20" ry="4.4" fill="#4f8a34"/><path d="M42 31 L50 32.5 L42 34.5 Z" fill="${fc}"/>`+
      `<path d="M37 34 Q49 29 46 40 L35 41 Z" fill="${fc}" stroke="rgba(0,0,0,.25)" stroke-width=".6"/><ellipse cx="32" cy="32" rx="12" ry="8" fill="${fc}"/><circle cx="21" cy="28" r="7.2" fill="${fc}"/>`+
      `<path d="M23 33 L21 41 L17 41.5" stroke="${fc}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="19" cy="22.6" r="3.4" fill="${fc}"/><circle cx="18.6" cy="22.4" r="1.6" fill="#111"/><path d="M14 29 Q18 31 22 30" stroke="rgba(0,0,0,.4)" stroke-width=".8" fill="none"/>`;
    if(K.stripe)s+=`<path d="M22 24.5 Q32 23 43 28" stroke="${fgHex1150(K.stripe)}" stroke-width="1.6" fill="none"/>`;
    if(K.spot)s+=`<ellipse cx="31" cy="28" rx="2.4" ry="1.5" fill="${fgHex1150(K.spot)}"/><ellipse cx="37" cy="30" rx="2" ry="1.3" fill="${fgHex1150(K.spot)}"/>`;
    if(K.id==='toad')for(const [x,y] of [[27,27],[33,26],[38,29],[30,31],[24,25]])s+=`<circle cx="${x}" cy="${y}" r="1.1" fill="rgba(60,40,20,.45)"/>`;}
  return `<svg viewBox="0 0 64 50" aria-hidden="true">${s}</svg>`;}
document.body.insertAdjacentHTML('beforeend','<div id="fg1150p" role="dialog" aria-label="개구리 자라는 순서"><button type="button" class="x" aria-label="닫기">✕</button><b></b><small></small><div class="pr"></div><div class="cs"></div></div>');
function fgPanS1150(){for(const s of FG1150.list)if(s.st==='order'||s.st==='ok')return s;return null;}
function fgPanel1150(force){const el=$('#fg1150p');if(!el)return;try{const s=fgPanS1150();
  if(!s||!started||paused()){if(el.classList.contains('on')){el.classList.remove('on');FG1150.pan=null;}return;}
  const sh=s.shake&&fgMs1150()<s.shake.until?s.shake.g:-1;
  const key=s.id+'|'+s.st+'|'+s.got+'|'+s.hint+'|'+sh+'|'+(s.seq?s.seq.join(','):'')+'|'+innerWidth+'x'+innerHeight;
  if(force||el.dataset.k!==key||!el.classList.contains('on')){el.dataset.k=key;FG1150.n.pan++;
    const B=el.querySelector('b'),Sm=el.querySelector('small'),Pr=el.querySelector('.pr'),C=el.querySelector('.cs'),K=s.k;
    if(C.dataset.id!==s.id+'|'+(s.seq?s.seq.join(','):'')){C.dataset.id=s.id+'|'+(s.seq?s.seq.join(','):'');
      C.innerHTML=(s.seq||[0,1,2,3]).map(g=>`<button type="button" data-g="${g}" aria-label="${FG_STN1150[g]}">${fgStageSvg1150(K,g)}<span>${FG_STN1150[g]}</span><i></i></button>`).join('');}
    el.dataset.st=s.st;
    if(s.st==='ok'){B.textContent=`🎉 맞았어요! ${K.nm}는 이렇게 자라요`;Sm.textContent='다리가 나고 꼬리가 짧아지면 개구리예요';}
    else if(sh>=0){B.textContent='아직이에요! 다시 골라 봐요';Sm.textContent=s.hint?'반짝이는 카드가 다음이에요':`${s.got?FG_STN1150[s.got-1]+' 다음엔':'맨 처음엔'} 무엇이 될까요?`;}
    else{B.textContent='🐸 어떤 순서로 자랄까요?';Sm.textContent=s.got?`${FG_STN1150[s.got-1]} 다음은? 차례로 눌러요`:'먼저 생기는 것부터 차례로 눌러요';}
    Pr.innerHTML=[0,1,2,3].map(i=>`<span class="${i<s.got?'on':''}">${i<s.got?FG_PRN1150[i]:i+1}</span>`).join('<em>→</em>');
    for(const b of C.querySelectorAll('button[data-g]')){const g=+b.dataset.g;b.classList.toggle('ok',g<s.got);b.classList.toggle('no',g===sh);b.classList.toggle('hint',!!s.hint&&g===s.got&&s.st==='order');b.querySelector('i').textContent=g<s.got?String(g+1):'';}
    const wasOn=el.classList.contains('on'),pk=s.id+'|'+(s.seq?s.seq.join(''):'')+'|'+innerWidth+'x'+innerHeight;el.classList.add('on');
    /* 자리는 처음 열 때·화면 크기가 바뀔 때만(누르는 도중에 카드가 옮겨 가지 않게) */
    if(!wasOn||el.dataset.pk!==pk){el.dataset.pk=pk;el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';fgPlacePan1150(el);}}
  FG1150.pan={id:s.id,st:s.st,got:s.got,seq:s.seq?s.seq.slice():null,hint:s.hint,sh};}catch(e){fgErr1150(e);}}
/* 창 자리: 알림·이름표는 잠깐이라 무시하고 버튼·지도·조이스틱만 피해요(못 찾으면 알림까지 피하는 공용 방식) */
function fgPlacePan1150(el){const keep=LB_OBS1144.slice();let pl=null;try{LB_OBS1144.length=0;LB_OBS1144.push('#tl','#joy');pl=lbPlace1144(el,{});}catch(e){}finally{LB_OBS1144.length=0;LB_OBS1144.push(...keep);}
  if(!pl||!pl.ok){el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';try{pl=lbPlace1144(el,{});}catch(e){}}
  FG1150.pass=pl&&pl.ok?(pl.pass||0):-1;FG1150.why=pl&&!pl.ok?pl.why:'';if(pl&&pl.moved)FG1150.n.move++;}
setInterval(fgPanel1150,100);
{const el=$('#fg1150p');
  el.addEventListener('pointerdown',e=>{try{e.stopPropagation();const s=fgPanS1150();if(!s)return;
    if(e.target.closest('button.x')){e.preventDefault();fgReset1150(s);return;}
    const b=e.target.closest('button[data-g]');if(b&&s.st==='order'){e.preventDefault();fgPick1150(s,b.dataset.g);}}catch(x){fgErr1150(x);}});
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup','wheel'])el.addEventListener(k,e=>e.stopPropagation());}
/* ---------- 연못 이름표 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="fg1150" role="group" aria-label="개구리 알 연못"><b></b><small></small></div>');
try{LB_OBS1144.push('#fg1150.on','#fg1150p.on');}catch(e){}
const _fgV1150=new T.Vector3();
function fgNear1150(o){o=o||{};let b=null,bd=1e9;for(const s of FG1150.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function fgScr1150(s,h){_fgV1150.set(s.P.x,s.P.y+(h||1),s.P.z).project(camera);if(_fgV1150.z>1||_fgV1150.z<-1)return null;
  const x=(_fgV1150.x+1)/2*innerWidth,y=(1-_fgV1150.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function fgHide1150(el){el.classList.remove('on','tap');FG1150.lab=null;}
function fgLabel1150(){const el=$('#fg1150');if(!el)return;try{if(!started||paused()||!fgPlaceOk1150()||!FG1150.list.length||isNight||fgPanS1150())return fgHide1150(el);
  let best=null,bd=1e9;for(const s of FG1150.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?10:22))continue;let p=null;for(const h of (d<4.5?[1.0,0.7,0.45]:[1.1,0.7]))if((p=fgScr1150(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return fgHide1150(el);const s=best.s,K=s.k,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent=`🐸 ${K.nm} 연못 ✓`;Sm.textContent=K.fact;}
  else if(s.st==='scare'){st='scare';B.textContent='🫧 올챙이들이 숨었어요!';Sm.textContent='살금살금 다가가 가만히 봐요';}
  else if(best.d<FG_NEAR1150){st='tap';B.textContent=s.wrong?'👀 다시 순서 맞히기':'👀 자라는 순서 맞히기';Sm.textContent='알·올챙이·개구리가 함께 있어요';}
  else{st='far';B.textContent='🐸 연못에 개구리 알이 있어요';Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5)el.style.left=Math.round(cx)+'px';
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const pl=lbPlace1144(el,{});FG1150.pass=pl.pass||0;if(pl.moved)FG1150.n.move++;
  if(!pl.ok){FG1150.hudHide++;FG1150.hidWhy='ob:'+pl.why;return fgHide1150(el);}
  FG1150.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');fgErr1150(e);}}
setInterval(fgLabel1150,150);
{const el=$('#fg1150');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();FG1150.n.tap++;const nr=fgNear1150({undone:true});if(nr&&nr.d<FG_NEAR1150+0.5){fgOpen1150(nr.s);fgLabel1150();}}catch(x){fgErr1150(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="fg1150s">
#fg1150{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(240,250,236,.95);color:#2e4a22;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.18);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #7cbf5a;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#fg1150.on{display:block}#fg1150 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#fg1150 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#fg1150.tap{pointer-events:auto;cursor:pointer;border-color:#5aa83a;background:rgba(232,248,222,.97);padding:7px 14px 8px;animation:fg1150p 1.4s ease-in-out infinite}#fg1150.tap b{font-size:17px}
#fg1150[data-st=scare]{border-color:#e89a5a}#fg1150.ob{border-color:#e0b23d;color:#4a3a12;background:rgba(255,250,236,.96)}
@keyframes fg1150p{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.18),0 0 0 0 rgba(90,168,58,.45)}50%{box-shadow:0 2px 6px rgba(0,0,0,.18),0 0 0 7px rgba(90,168,58,0)}}
#fg1150p{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;background:rgba(244,251,240,.97);color:#2e4a22;border:2px solid #6ab44a;border-radius:18px;padding:8px 10px 10px;box-shadow:0 4px 14px rgba(0,0,0,.25);width:326px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none}
#fg1150p.on{display:flex}
#fg1150p b{font:16px/1.2 'Jua',system-ui,sans-serif;padding:0 34px}#fg1150p small{font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:2px 0 4px;padding:0 10px}
#fg1150p .x{position:absolute;right:4px;top:4px;width:44px;height:44px;border:0;background:none;color:#4a6a30;font:20px/1 system-ui,sans-serif;cursor:pointer;border-radius:12px}
#fg1150p .pr{display:flex;align-items:center;justify-content:center;gap:2px;font:11px/1.2 'Gowun Dodum',system-ui,sans-serif;margin:0 0 6px;flex-wrap:nowrap}
#fg1150p .pr span{min-width:18px;padding:2px 5px;border-radius:9px;background:#e2eedc;color:#7a8a70;white-space:nowrap}#fg1150p .pr span.on{background:#6ab44a;color:#fff}#fg1150p .pr em{font-style:normal;opacity:.6}
#fg1150p .cs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:100%}
#fg1150p .cs button{position:relative;border:2px solid #9ccc80;background:#fff;border-radius:12px;padding:3px 3px 4px;cursor:pointer;touch-action:none;display:flex;flex-direction:column;align-items:center;min-height:72px}
#fg1150p .cs svg{display:block;width:100%;height:auto;border-radius:8px}#fg1150p .cs span{display:block;font:11px/1.2 'Jua',system-ui,sans-serif;margin-top:3px;color:#2e4a22;white-space:nowrap}
#fg1150p .cs i{position:absolute;left:-6px;top:-6px;width:22px;height:22px;border-radius:50%;background:#6ab44a;color:#fff;font:13px/22px 'Jua',system-ui,sans-serif;font-style:normal;display:none}
#fg1150p .cs button.ok{opacity:.55;border-color:#6ab44a;background:#eef8e8}#fg1150p .cs button.ok i{display:block}
#fg1150p .cs button.no{border-color:#e8865a;animation:fg1150sh .5s}#fg1150p .cs button.hint{border-color:#f0b830;box-shadow:0 0 0 3px rgba(240,184,48,.45);animation:fg1150hi 1s ease-in-out infinite}
@keyframes fg1150sh{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}
@keyframes fg1150hi{0%,100%{box-shadow:0 0 0 2px rgba(240,184,48,.35)}50%{box-shadow:0 0 0 6px rgba(240,184,48,.15)}}
#fg1150p[data-st=ok]{border-color:#e0b23d}#fg1150p[data-st=ok] .cs button.ok{opacity:1}
@media (max-height:400px) and (min-width:520px){#fg1150p{width:326px;padding:5px 8px 7px}#fg1150p small{margin:1px 0 3px}#fg1150p .pr{margin-bottom:4px}}
@media (max-width:519px){#fg1150p{width:268px;padding:6px 6px 8px}#fg1150p b{font-size:15px;padding:0 36px 0 30px}#fg1150p small{padding:0 4px}#fg1150p .cs{gap:5px}#fg1150p .cs button{min-height:70px;padding:2px 2px 3px}#fg1150p .cs span{font-size:10.5px;line-height:1.15;white-space:normal;word-break:keep-all}#fg1150p .pr{font-size:10px;flex-wrap:wrap;row-gap:3px}#fg1150p .pr span{padding:2px 4px}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function fgFriendTick1150(){try{if(typeof cmpPet198!=='function'||FG1150.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!fgPlaceOk1150()||isNight)return;const nr=fgNear1150({undone:true});if(!nr||nr.d>22)return;
  const t=`${p.nm}: 저기 연못에 개구리 알이랑 올챙이가 있어! 어떤 순서로 자라는지 맞혀 보자 🐸`;
  if(cmpSay198(t,5)){FG1150.saidD=dstr();FG1150.n.say++;FG1150.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){fgErr1150(e);}}
setInterval(fgFriendTick1150,900);
A13('fg4',3,'개구리 박사','올챙이가 자라는 순서를 맞혀 개구리 4가지(참개구리·청개구리·두꺼비·금개구리) 만나기',()=>fgKinds1150(),FGK1150.length,{c:120,s:3},'개구리 박사');
/* 길잡이 */
function fgAim1150(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:fgNear1150({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.85,Math.min(0.1,Math.atan2(P.y-camera.position.y,Math.max(0.5,nr.d))+0.05));return nr;}
{const _go1150=goGo1300;goGo1300=function(go){if(go==='fg1150'){$('#quest').classList.remove('on');G1300.go++;FG1150.n.go++;
  try{const nr=fgAim1150();toast(nr?`🐸 저 앞 연못을 봐요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요. 가까이 가서 자라는 순서를 맞혀요`:'🐸 낮에 숲·물가에서 개구리 알이 있는 작은 연못을 찾아봐요',2.8);}catch(e){fgErr1150(e);}return;}
  return _go1150.apply(this,arguments);};}
{const _g1150=goals1300;goals1300=function(){const G=_g1150.apply(this,arguments);try{
  if(fgPlaceOk1150()&&!isNight&&!fgBonusToday1150()&&!G.some(g=>g.k==='fg1150')){const nr=fgNear1150({undone:true});if(nr&&nr.d<45){const n=fgToday1150();
    const it={k:'fg1150',t:`🐸 개구리 연못 ${n}/${FG_GOAL1150}`,sub:`알에서 개구리까지 순서를 맞혀요 · 개구리 ${fgKinds1150()}/${FGK1150.length}`,r:Math.min(0.99,n/FG_GOAL1150),rw:`🪙${FG_RW1150} ✨1`,btn:'연못 찾기',go:'fg1150'};
    let i=-1;for(const k of ['bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){fgErr1150(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{FG1150:{get:()=>FG1150,configurable:true},fgSpawn1150:{value:fgSpawn1150,configurable:true},fgClear1150:{value:fgClear1150,configurable:true},
  fgFrame1150:{value:fgFrame1150,configurable:true},fgN1150:{value:fgN1150,configurable:true},fgKinds1150:{value:fgKinds1150,configurable:true},fgToday1150:{value:fgToday1150,configurable:true},
  fgNear1150:{value:fgNear1150,configurable:true},fgAim1150:{value:fgAim1150,configurable:true},fgLabel1150:{value:fgLabel1150,configurable:true},fgPanel1150:{value:fgPanel1150,configurable:true},fgOpen1150:{value:fgOpen1150,configurable:true},
  fgPick1150:{value:fgPick1150,configurable:true},fgDone1150:{value:fgDone1150,configurable:true},fgScare1150:{value:fgScare1150,configurable:true},fgStageSvg1150:{value:fgStageSvg1150,configurable:true},FGK1150:{value:FGK1150,configurable:true},
  goals1150:{value:()=>goals1300(),configurable:true},goGo1150:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
