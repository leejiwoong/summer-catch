/* ================= v1.144 잠자리 알 낳기 관찰 (연못 위 잠자리가 꼬리로 물을 몇 번 톡톡 치는지 세어 맞히기, C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 9~16m 땅에 작은 연못이 생기고 잠자리 한 마리가 그 위를 맴돌아요(한 번에 하나).
     잠자리는 가끔 내려와 꼬리 끝으로 물을 톡 쳐요. 그때마다 물에 작은 물결이 생겨요. 꼬리로 물을 치면서 알을 한 개씩 떨어뜨리는 거예요.
   - 잠자리 3가지: 밀잠자리, 고추잠자리, 된장잠자리. 아주 가끔(약 10%) 커다란 장수잠자리.
   - 연못 5m 안에 가면 이름표가 '👀 알 낳기 지켜보기' 버튼이 돼요. 누르면 잠자리가 꼬리로 물을 3~6번 톡톡 쳐요.
     가만히 세어 보고 '몇 번 톡톡 쳤을까요?'에 답(3개 중 하나)을 누르면 관찰 성공이에요. 틀리면 '아쉬워요! n번이었어요' 뒤 다시 지켜볼 수 있어요.
     지켜보는 동안 뛰거나 빨리 걸으면 잠자리가 놀라 날아올라요(잠깐 뒤 다시 지켜보기).
   - 처음 보는 잠자리는 🪙15, 오늘 연못 2곳 관찰하면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🪷 잠자리 알 낳기 n/2'·'잠자리 연못 찾기',
     업적 '잠자리 알 낳기 박사'(4가지, 🪙120 ✨3, 칭호).
   - 저장: 형식 v13 그대로. save.trk.df1144 {k:{종류:처음 본 날},c:{종류:본 수},N,d,n,b,e(센 톡톡 수 합),w(틀린 수)}는 관찰 성공·틀림 때만 써요.
*/
const DF1144={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,hudHide:0,clampX:0,hidWhy:'',fr:0,
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,dip:0,ring:0,watch:0,scare:0,wrong:0,ok:0,tap:0,move:0}};
const DF_SC1144=1.7,DF_GOAL1144=2,DF_RW1144=30,DF_NEW1144=15,DF_NEAR1144=5,DF_DIP1144=520,DF_SCARE1144=2.4;
const DFK1144=[
  {id:'shiokara',nm:'밀잠자리',w:4,sz:1,ab:0x86a3c0,th:0x4a4a3c,eye:0x2c4c5e,
    fact:'수컷은 몸에 하얀 가루가 덮여 하늘색으로 보여요. 암컷은 꼬리 끝으로 물을 톡톡 치면서 알을 한 개씩 떨어뜨려요.'},
  {id:'red',nm:'고추잠자리',w:3,sz:0.95,ab:0xd2341f,th:0xa8321e,eye:0x7a2418,
    fact:'몸이 고추처럼 빨간 잠자리예요. 물 위를 낮게 날며 꼬리로 톡톡 알을 낳아요. 알에서 깬 애벌레(학배기)는 물속에서 자라요.'},
  {id:'wander',nm:'된장잠자리',w:3,sz:1,ab:0xd9a23a,th:0xb08a3c,eye:0x8a4a2a,
    fact:'먼 바다를 건너 우리나라까지 날아오는 여행 잠자리예요. 비 온 뒤 생긴 웅덩이에도 꼬리로 톡톡 알을 낳아요.'},
  {id:'giant',nm:'장수잠자리',w:0,rare:1,sz:1.45,ab:0x1e1e1a,th:0x26261e,eye:0x2f8a4a,stripe:0xe6c228,
    fact:'우리나라에서 가장 큰 잠자리예요. 맑은 개울에서 몸을 세우고 꼬리를 콕콕 모래 바닥에 꽂듯이 알을 낳아요.'}];
const DFI1144={};for(const k of DFK1144)DFI1144[k.id]=k;
function dfErr1144(e){if(!DF1144.err){DF1144.err=String(e&&e.stack||e);console.warn('df1144',e);}}
function dfRec1144(){try{const s=save.trk&&save.trk.df1144;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function dfKinds1144(){const r=dfRec1144();if(!r||!r.k||typeof r.k!=='object')return 0;return DFK1144.filter(k=>r.k[k.id]).length;}
function dfN1144(){const r=dfRec1144();return (r&&+r.N)||0;}
function dfToday1144(){const r=dfRec1144();return r&&r.d===dstr()?(+r.n||0):0;}
function dfBonusToday1144(){const r=dfRec1144();return !!(r&&r.b===dstr());}
function dfKnown1144(id){const r=dfRec1144();return !!(r&&r.k&&r.k[id]);}
function dfPlaceOk1144(){try{return csPlaceOk1126();}catch(e){return false;}}
function dfMs1144(){return performance.now();}
function dfPickK1144(o){if(o&&o.kind&&DFI1144[o.kind])return DFI1144[o.kind];
  const rareP=dfKnown1144('giant')?0.07:dfN1144()>=6?0.2:0.1;if(Math.random()<rareP)return DFI1144.giant;
  let tot=0;for(const k of DFK1144)tot+=k.w;let r=Math.random()*tot;for(const k of DFK1144){if(!k.w)continue;r-=k.w;if(r<=0)return k;}return DFK1144[0];}
function dfGroundOk1144(x,z,R){try{if(!wsGroundOk1142(x,z,R))return false;for(const s of WS1142.list)if(Math.hypot(s.P.x-x,s.P.z-z)<R+s.R+5)return false;return true;}catch(e){return true;}}
/* 소금쟁이 웅덩이도 잠자리 연못을 피해요 */
{const _wg1144=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1144.apply(this,arguments))return false;try{for(const s of DF1144.list)if(Math.hypot(s.P.x-x,s.P.z-z)<R+s.R+5)return false;}catch(e){}return true;};}
/* 잠자리 한 마리(앞 = -z, 꼬리 = +z). 몸은 색마다 한 기하로 합치고 날개 4장만 따로 움직여요 */
function dfFly1144(K){const g=new T.Group(),S=K.sz*DF_SC1144,ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)),box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1));
  const geo=wsMat1142('df_'+K.id,()=>{const root=new T.Group(),ab=[],th=[],ey=[],st=[];
    const a=new T.Mesh(box);a.scale.set(0.02*S,0.019*S,0.25*S);a.position.set(0,0,0.15*S);root.add(a);ab.push(a);
    const tip=new T.Mesh(ball);tip.scale.set(0.012*S,0.011*S,0.02*S);tip.position.set(0,0,0.275*S);root.add(tip);ab.push(tip);
    const t=new T.Mesh(ball);t.scale.set(0.024*S,0.024*S,0.035*S);t.position.set(0,0.004*S,0);root.add(t);th.push(t);
    for(const side of [1,-1]){const e=new T.Mesh(ball);e.scale.setScalar(0.017*S);e.position.set(side*0.013*S,0.008*S,-0.042*S);root.add(e);ey.push(e);
      for(const lz of [-0.012,0.004,0.018]){const l=new T.Mesh(box);l.scale.set(0.003*S,0.03*S,0.003*S);l.position.set(side*0.014*S,-0.02*S,lz*S);l.rotation.z=side*0.35;root.add(l);th.push(l);}}
    if(K.stripe)for(let i=0;i<6;i++){const m=new T.Mesh(box);m.scale.set(0.022*S,0.021*S,0.008*S);m.position.set(0,0,(0.06+i*0.037)*S);root.add(m);st.push(m);}
    return {ab:wsMerge1142(ab,root),th:wsMerge1142(th,root),ey:wsMerge1142(ey,root),st:st.length?wsMerge1142(st,root):null};});
  g.add(new T.Mesh(geo.ab,wsLam1142(K.ab)));g.add(new T.Mesh(geo.th,wsLam1142(K.th)));g.add(new T.Mesh(geo.ey,wsLam1142(K.eye)));if(geo.st)g.add(new T.Mesh(geo.st,wsLam1142(K.stripe)));
  const wg=wsMat1142('dfwing',()=>{const p=new T.PlaneGeometry(1,1);p.rotateX(-Math.PI/2);p.translate(0.5,0,0);return p;});
  const wm=wsMat1142('dfwingm',()=>new T.MeshBasicMaterial({color:0xe6f2ff,transparent:true,opacity:0.5,depthWrite:false,side:T.DoubleSide}));
  const wings=[];for(const side of [1,-1])for(const [lz,len,wd,sw] of [[-0.012,0.2,0.045,-0.12],[0.012,0.19,0.05,0.18]]){const pv=new T.Group();pv.position.set(side*0.012*S,0.018*S,lz*S);pv.rotation.y=side>0?sw:Math.PI-sw;
    const m=new T.Mesh(wg,wm);m.scale.set(len*S,1,wd*S);pv.add(m);pv.userData.side=side;pv.userData.ph=lz>0?1.3:0;g.add(pv);wings.push(pv);}
  return {g,wings,S,L:0.28*S};}
function dfSpawn1144(o){o=o||{};try{if(!dfPlaceOk1144()&&!o.force)return null;if(DF1144.list.length>=(o.cap||1)&&!o.force)return null;
  const K=dfPickK1144(o),PR=o.R||R(1.3,1.6);let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist+PR:R(9,16),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(dfGroundOk1144(x,z,PR)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){DF1144.n.fail++;return null;}
  let wy=heightAt(P.x,P.z);for(let i=0;i<8;i++){const a=i*Math.PI/4;wy=Math.max(wy,heightAt(P.x+Math.cos(a)*PR,P.z+Math.sin(a)*PR));}P.y=wy+0.05;
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);const disc=wsMat1142('disc',()=>new T.CircleGeometry(1,32));
  const bank=new T.Mesh(disc,wsMat1142('bank',()=>new T.MeshLambertMaterial({color:0x4a3a26,polygonOffset:true,polygonOffsetFactor:-1})));bank.rotation.x=-Math.PI/2;bank.scale.setScalar(PR+0.3);bank.position.y=-0.012;grp.add(bank);
  const water=new T.Mesh(disc,wsMat1142('water',()=>{const m=new T.MeshLambertMaterial({color:0x4f7f96,transparent:true,opacity:0.92,polygonOffset:true,polygonOffsetFactor:-2});m.emissive=new T.Color(0x16323e);return m;}));water.rotation.x=-Math.PI/2;water.scale.setScalar(PR);grp.add(water);
  const sky=new T.Mesh(disc,wsMat1142('sky',()=>new T.MeshBasicMaterial({color:0xcfe6f2,transparent:true,opacity:0.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})));sky.rotation.x=-Math.PI/2;sky.scale.set(PR*0.5,PR*0.3,1);sky.position.set(-PR*0.25,0.002,PR*0.28);grp.add(sky);
  /* 물가 돌·풀·갈대(한 기하로 합침) — 갈대는 잠자리가 쉬는 곳 */
  {const root=new T.Group(),stn=[],gr=[],rd=[];
    for(let i=0;i<9;i++){const a=i*0.72+R(0,0.4),r=PR+R(0.08,0.28);const st=new T.Mesh(wsMat1142('ball',()=>new T.SphereGeometry(1,10,6)));st.scale.set(R(0.05,0.1),R(0.03,0.05),R(0.05,0.09));st.position.set(Math.cos(a)*r,0,Math.sin(a)*r);root.add(st);stn.push(st);}
    for(let i=0;i<12;i++){const a=R(0,6.28),r=PR+R(0.05,0.3),h=R(0.25,0.45);const b=new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1)));b.scale.set(0.014,h,0.014);b.position.set(Math.cos(a)*r,h/2-0.02,Math.sin(a)*r);b.rotation.set(R(-0.2,0.2),0,R(-0.25,0.25));root.add(b);gr.push(b);}
    const ra=R(0,6.28);for(let i=0;i<9;i++){const a=ra+R(-0.5,0.5),r=PR*R(0.82,1.05),h=R(0.7,1.1);const b=new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1)));b.scale.set(0.018,h,0.018);b.position.set(Math.cos(a)*r,h/2-0.02,Math.sin(a)*r);b.rotation.set(R(-0.12,0.12),0,R(-0.15,0.15));root.add(b);rd.push(b);
      if(i%3===0){const hd=new T.Mesh(wsMat1142('box',()=>new T.BoxGeometry(1,1,1)));hd.scale.set(0.04,0.14,0.04);hd.position.set(b.position.x,h-0.02,b.position.z);root.add(hd);rd.push(hd);}}
    const g1=wsMerge1142(stn,root),g2=wsMerge1142(gr,root),g3=wsMerge1142(rd,root);grp.add(new T.Mesh(g1,wsLam1142(0x8a7c68)));grp.add(new T.Mesh(g2,wsLam1142(0x5c8f3a)));grp.add(new T.Mesh(g3,wsLam1142(0x7a8a3a)));grp.userData.own=[g1,g2,g3];}
  for(let i=0;i<2;i++){const pad=new T.Mesh(disc,wsMat1142('pad',()=>new T.MeshLambertMaterial({color:0x4f8a34,polygonOffset:true,polygonOffsetFactor:-4})));const a=R(0,6.28);pad.rotation.x=-Math.PI/2;pad.scale.setScalar(R(0.1,0.15));pad.position.set(Math.cos(a)*PR*0.65,0.004,Math.sin(a)*PR*0.65);grp.add(pad);}
  const f=dfFly1144(K);f.x=R(-0.3,0.3)*PR;f.z=R(-0.3,0.3)*PR;f.y=0.5;f.tx=f.x;f.tz=f.z;f.h=R(0,6.28);f.nextT=0;f.dip=null;f.pitch=0;grp.add(f.g);
  const s={id:++DF1144.id,k:K,P,R:PR,grp,f,rings:[],done:false,born:now,st:'idle',plan:null,cnt:0,ringN:0,ans:0,ch:null,wrong:0,untilMs:0,nextDipMs:dfMs1144()+R(1500,3500),dmin:1e9,moved:0};
  scene.add(grp);DF1144.list.push(s);DF1144.n.spawn++;dfAnim1144(s,0);return s;}catch(e){dfErr1144(e);return null;}}
function dfRing1144(s,x,z){const m=new T.Mesh(wsMat1142('ring',()=>new T.RingGeometry(0.85,1,40)),new T.MeshBasicMaterial({color:0xf2faff,transparent:true,opacity:0.85,depthWrite:false,side:T.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.position.set(x,0.008,z);m.scale.setScalar(0.05);s.grp.add(m);s.rings.push({m,t0:now});s.ringN++;DF1144.n.ring++;try{sfx('tap');}catch(e){}}
function dfTail1144(s){const f=s.f;return {x:f.x+Math.sin(f.h)*f.L*0.9,z:f.z+Math.cos(f.h)*f.L*0.9};}
function dfStartDip1144(s){const f=s.f;if(f.dip&&!f.dip.rung){const t=dfTail1144(s);dfRing1144(s,t.x,t.z);}f.dip={t0:dfMs1144(),rung:false};DF1144.n.dip++;}
function dfAnim1144(s,dt){const f=s.f,ms=dfMs1144(),t=ms/1000,RA=s.R*0.55;
  /* 지켜보기: 정해 둔 시각마다 꼬리로 톡 */
  if(s.st==='watch'&&s.plan){while(s.cnt<s.plan.length&&ms>=s.plan[s.cnt]){s.cnt++;dfStartDip1144(s);}}
  else if(s.st==='idle'&&ms>s.nextDipMs&&!f.dip){dfStartDip1144(s);s.nextDipMs=ms+R(2600,5200);}
  if(ms>f.nextT){const a=R(0,6.28),r=Math.sqrt(Math.random())*RA;f.tx=Math.cos(a)*r;f.tz=Math.sin(a)*r;f.nextT=ms+R(1300,2800);}
  const sc=s.st==='scare',k=Math.min(1,dt*(sc?3:1.6));const ox=f.x,oz=f.z;f.x+=(f.tx-f.x)*k;f.z+=(f.tz-f.z)*k;const mv=Math.hypot(f.x-ox,f.z-oz);s.moved+=mv;
  if(mv>0.002){const th=Math.atan2(-(f.x-ox),-(f.z-oz));let dh=Math.atan2(Math.sin(th-f.h),Math.cos(th-f.h));f.h+=dh*Math.min(1,dt*3);}
  let y=(sc?1.5:0.62)+Math.sin(t*2.7+s.id)*0.03,pitch=0;
  if(f.dip){const p=(ms-f.dip.t0)/DF_DIP1144;if(p>=1){if(!f.dip.rung){const tt=dfTail1144(s);dfRing1144(s,tt.x,tt.z);}f.dip=null;}
    else{const e=Math.sin(Math.PI*p);y=y-(y-0.18*f.S)*e;pitch=0.75*e;if(p>=0.5&&!f.dip.rung){f.dip.rung=true;const tt=dfTail1144(s);dfRing1144(s,tt.x,tt.z);}}}
  f.y+=(y-f.y)*Math.min(1,dt*(sc?4:12)+(f.dip?1:0));f.pitch=pitch;
  f.g.position.set(f.x,f.y,f.z);f.g.rotation.set(0,0,0);f.g.rotateY(f.h);f.g.rotateX(f.pitch);
  for(const w of f.wings)w.rotation.z=w.userData.side*(0.12+0.42*Math.sin(t*48+w.userData.ph));
  for(const q of s.rings.slice()){const tt=now-q.t0;const r=0.05+tt*0.8;q.m.scale.setScalar(r);q.m.material.opacity=Math.max(0,0.85*(1-tt/1.6));
    if(tt>1.6){s.grp.remove(q.m);q.m.material.dispose();s.rings.splice(s.rings.indexOf(q),1);}}}
/* 지켜보기 시작: 3~6번 톡톡(사이 0.8~1.5초) */
function dfWatch1144(s,o){o=o||{};try{if(!s||s.done||paused())return false;if(s.st==='watch'||s.st==='choose')return false;
  const N=o.n||Math.floor(R(3,7));const ms=dfMs1144(),plan=[];let t=ms+(o.first||900);for(let i=0;i<N;i++){plan.push(t);t+=(o.gap||R(800,1500));}
  s.plan=plan;s.cnt=0;s.ans=N;s.st='watch';s.ch=null;s.untilMs=plan[N-1]+DF_DIP1144+700;s.ring0=s.ringN;s.f.dip=null;DF1144.n.watch++;DF1144.last='watch';return true;}catch(e){dfErr1144(e);return false;}}
function dfChoices1144(N){const set=[N-1,N,N+1].map(x=>x<2?N+2:x);const out=[...new Set(set)];while(out.length<3)out.push(Math.max(...out)+1);
  for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function dfRecFix1144(){const td=dstr(),o=dfRec1144()||{k:{},c:{},N:0,n:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.df1144=o;return o;}
function dfAnswer1144(s,n){try{if(!s||s.done||s.st!=='choose')return null;n=+n;
  if(n===s.ans){DF1144.n.ok++;dfDone1144(s);return true;}
  s.wrong++;DF1144.n.wrong++;s.st='wrong';s.untilMs=dfMs1144()+2400;try{const o=dfRecFix1144();o.w=(+o.w||0)+1;persist();}catch(e){}try{sfx('miss');}catch(e){}return false;}catch(e){dfErr1144(e);return null;}}
function dfScare1144(s){s.st='scare';s.untilMs=dfMs1144()+2800;s.plan=null;s.f.dip=null;const a=Math.atan2(s.f.z,s.f.x)+R(-1,1);s.f.tx=Math.cos(a)*s.R*0.8;s.f.tz=Math.sin(a)*s.R*0.8;s.f.nextT=dfMs1144()+2800;DF1144.n.scare++;}
function dfReset1144(s){s.st='idle';s.plan=null;s.ch=null;s.nextDipMs=dfMs1144()+R(1500,3000);}
function dfDrop1144(s){try{scene.remove(s.grp);for(const q of s.rings)q.m.material.dispose();for(const g of (s.grp.userData.own||[]))g.dispose();}catch(e){}const i=DF1144.list.indexOf(s);if(i>=0)DF1144.list.splice(i,1);}
function dfClear1144(){for(const s of DF1144.list.slice())dfDrop1144(s);DF1144.next=0;}
function dfDone1144(s){if(s.done)return;s.done=true;s.st='done';DF1144.n.done++;const K=s.k,o=dfRecFix1144(),td=dstr(),isNew=!o.k[K.id];
  if(isNew){o.k[K.id]=td;DF1144.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;o.e=(+o.e||0)+s.ans;const kinds=dfKinds1144();let c=isNew?DF_NEW1144:0,sd=0;
  let msg=isNew?`🪷 맞았어요! ${K.nm}가 꼬리로 ${s.ans}번 톡톡 알을 낳았어요 🪙${DF_NEW1144} · 잠자리 ${kinds}/${DFK1144.length}`:`🪷 맞았어요! ${K.nm} ${s.ans}번 · 오늘 ${Math.min(o.n,DF_GOAL1144)}/${DF_GOAL1144}`;
  if(o.n>=DF_GOAL1144&&o.b!==td){o.b=td;DF1144.n.bonus++;c+=DF_RW1144;sd=1;msg=`🪷 오늘 잠자리 연못 ${DF_GOAL1144}곳 관찰 완료! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  try{cBurst('spark',{x:s.P.x,y:s.P.y+0.5,z:s.P.z},10,0.7);}catch(e){}try{sfx(isNew||sd?'rare':'hop');}catch(e){}
  toast(msg,isNew||sd?3:2);DF1144.last=msg;DF1144.next=Math.max(DF1144.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('df1144','🪷 잠자리 알은 물속에 가라앉아요. 알에서 깬 애벌레(학배기)는 물속에서 1년쯤 살다가 물 밖으로 나와 날개돋이를 해요!');}catch(e){}},2600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function dfFrame1144(dt){try{DF1144.fr++;if(!started)return;const ok=dfPlaceOk1144();
  if(DF1144.reg!==(REG&&REG.id)){DF1144.reg=REG&&REG.id;DF1144.next=now+R(45,75);}
  if(ok&&!isNight&&!DF1144.noAuto&&now>DF1144.next&&!DF1144.list.length){const s=dfSpawn1144();DF1144.next=now+(s?R(90,150):10);}
  const P0=paused(),ms=dfMs1144();
  for(const s of DF1144.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){dfDrop1144(s);continue;}
    s.grp.visible=ok&&!isNight;if(!s.grp.visible){if(s.st!=='done'&&s.st!=='idle')dfReset1144(s);continue;}
    if(s.st==='watch'||s.st==='choose'){if(P0||d>DF_NEAR1144+3)dfReset1144(s);else if(s.st==='watch'&&player.speed>DF_SCARE1144&&d<8)dfScare1144(s);}
    if(s.st==='watch'&&s.plan&&s.cnt>=s.plan.length&&!s.f.dip&&ms>s.untilMs){s.st='choose';s.ch=dfChoices1144(s.ans);}
    if((s.st==='wrong'||s.st==='scare')&&ms>s.untilMs)dfReset1144(s);
    if(d<50)dfAnim1144(s,dt);}}catch(e){dfErr1144(e);}}
{const _uf1144=updFx;updFx=function(dt,t){const o=_uf1144.apply(this,arguments);dfFrame1144(dt);return o;};}
{const _br1144=buildRegion;buildRegion=function(){dfClear1144();DF1144.reg=null;return _br1144.apply(this,arguments);};}
/* 이름표(가까우면 누르는 버튼, 다 세면 답 고르기 버튼 3개) */
document.body.insertAdjacentHTML('beforeend','<div id="df1144" role="group" aria-label="잠자리 연못"><b></b><small></small><span class="ch"></span></div>');
const _dfV1144=new T.Vector3();
function dfNear1144(o){o=o||{};let b=null,bd=1e9;for(const s of DF1144.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function dfScr1144(s,h){_dfV1144.set(s.P.x,s.P.y+(h||0.9),s.P.z).project(camera);if(_dfV1144.z>1||_dfV1144.z<-1)return null;
  const x=(_dfV1144.x+1)/2*innerWidth,y=(1-_dfV1144.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
/* v1.144.1 이름표 빈자리 찾기(여러 이름표가 같이 씁니다): 버튼·지도·알림·곤충 이름표·다른 이름표·조이스틱과 겹치면 그것들의 위·아래·옆 끝 자리 중
   아무것도 안 가리는 가장 가까운 곳으로 옮겨요(1차 o.extra도 피함, 2차 extra 없이, 3차 곤충 이름표는 가려도 됨). 못 찾으면 제자리로 돌리고 ok:0.
   이름표는 width:max-content여야 해요(화면 끝에서 폭이 줄면 후보가 다 탈락). */
const LB_OBS1144=['#tl','#toast','#tlabel','#ws1142.on','#pd1138.on','#df1144.on','#joy'];
function lbPlace1144(el,o){o=o||{};
  const vis=q=>{const e2=document.querySelector(q);if(!e2||e2===el)return null;const cs=getComputedStyle(e2);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.05)return null;const r=e2.getBoundingClientRect();return r.width>1&&r.height>1?r:null;};
  const hit=(a,r)=>a.left<r.right&&r.left<a.right&&a.top<r.bottom&&r.top<a.bottom;
  let lr=el.getBoundingClientRect();const obs=[];
  for(const b of document.querySelectorAll('button,[role=button]')){if(b===el||el.contains(b)||b.closest('.ov'))continue;const br=b.getBoundingClientRect();if(br.width<2||br.height<2)continue;const cs=getComputedStyle(b);if(cs.visibility==='hidden'||+cs.opacity===0||cs.display==='none'||cs.pointerEvents==='none')continue;obs.push({r:br,n:b.id||b.className});}
  for(const q of LB_OBS1144){const x=vis(q);if(x)obs.push({r:x,n:q});}
  const ex=(o.extra||[]).filter(z=>z&&z.r);const all=obs.concat(ex);
  const w=all.find(z=>hit(lr,z.r));if(!w&&lr.top>=2&&lr.bottom<=innerHeight-1)return {ok:1,moved:0,pass:0};
  const r0=lr,W=r0.width,H=r0.height,t0=parseFloat(el.style.top)||0,l0=parseFloat(el.style.left)||0;
  const PS=ex.length?[all,obs,obs.filter(z=>z.n!=='#tlabel')]:[obs,obs.filter(z=>z.n!=='#tlabel')];
  for(let pi=0;pi<PS.length;pi++){const ob=PS[pi],Ys=[r0.top,innerHeight-2-H,4],Xs=[r0.left,4,innerWidth-4-W,(innerWidth-W)/2];
    for(const z of ob){Ys.push(z.r.top-6-H,z.r.bottom+6);Xs.push(z.r.left-6-W,z.r.right+6);}
    const Cs=[];for(const Y of Ys){if(Y<4||Y+H>innerHeight-2)continue;for(const X of Xs){if(X<2||X+W>innerWidth-2)continue;const c={left:X,top:Y,right:X+W,bottom:Y+H};if(ob.some(z=>hit(c,z.r)))continue;c.d=Math.hypot(X-r0.left,(Y-r0.top)*1.2);Cs.push(c);}}
    Cs.sort((p,q)=>p.d-q.d);
    for(const c of Cs.slice(0,10)){el.style.left=Math.round(l0+c.left-r0.left)+'px';el.style.top=Math.round(t0+c.top-r0.top)+'px';const r2=el.getBoundingClientRect();
      if(r2.width<W-2||r2.height>H+2||ob.some(z=>hit(r2,z.r))||r2.top<2||r2.bottom>innerHeight-1||r2.left<1||r2.right>innerWidth-1)continue;return {ok:1,moved:1,pass:pi+1,d:Math.round(c.d)};}}
  el.style.left=Math.round(l0)+'px';el.style.top=Math.round(t0)+'px';return {ok:0,why:w?w.n:'edge'};}
/* 잠자리가 날 수 있는 곳(연못 가운데 둘레, 물 위 0.1~0.9m)의 화면 사각형 */
function dfZone1144(s){const r=s.R*0.62;let l=1e9,t=1e9,rr=-1e9,b=-1e9,n=0;for(let i=0;i<8;i++){const a=i*Math.PI/4;for(const h of [0.08,0.95]){_dfV1144.set(s.P.x+Math.cos(a)*r,s.P.y+h,s.P.z+Math.sin(a)*r).project(camera);if(_dfV1144.z>1||_dfV1144.z<-1)continue;
  const x=(_dfV1144.x+1)/2*innerWidth,y=(1-_dfV1144.y)/2*innerHeight;l=Math.min(l,x);rr=Math.max(rr,x);t=Math.min(t,y);b=Math.max(b,y);n++;}}
  return n?{left:l-6,top:t-6,right:rr+6,bottom:b+6}:null;}
function dfHide1144(el){el.classList.remove('on','tap','cho');DF1144.lab=null;}
function dfLabel1144(){const el=$('#df1144');if(!el)return;try{if(!started||paused()||!dfPlaceOk1144()||!DF1144.list.length||isNight)return dfHide1144(el);
  let best=null,bd=1e9;for(const s of DF1144.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?8:22))continue;const p=dfScr1144(s,d<4.5?2.2:2.0);if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return dfHide1144(el);const s=best.s,K=s.k,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small'),C=el.querySelector('.ch');let chK='';
  if(s.done){st='done';B.textContent=`🪷 ${K.nm} ✓`;Sm.textContent=K.fact;}
  else if(s.st==='watch'){st='watch';B.textContent='🔢 톡톡 몇 번 칠까?';Sm.textContent='가만히 세어 봐요';}
  else if(s.st==='choose'){st='choose';B.textContent='몇 번 톡톡 쳤을까요?';Sm.textContent='';chK=s.ch.join(',');}
  else if(s.st==='wrong'){st='wrong';B.textContent=`아쉬워요! ${s.ans}번이었어요`;Sm.textContent='한 번 더 지켜봐요';}
  else if(s.st==='scare'){st='scare';B.textContent='🫢 잠자리가 놀랐어요!';Sm.textContent='살금살금, 가만히 지켜봐요';}
  else if(best.d<DF_NEAR1144){st='tap';B.textContent=s.wrong?'👀 다시 지켜보기':'👀 알 낳기 지켜보기';Sm.textContent='꼬리로 물을 톡톡 치며 알을 낳아요';}
  else{st='far';B.textContent=`🪷 ${K.rare?'커다란 ':''}잠자리가 연못 위를 맴돌아요`;Sm.textContent=`가까이 가 봐요 · ${dm}m`;}
  if(C.dataset.k!==chK){C.dataset.k=chK;C.innerHTML=chK?s.ch.map(n=>`<button type="button" data-n="${n}">${n}번</button>`).join(''):'';}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');el.classList.toggle('cho',st==='choose');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5){el.style.left=Math.round(cx)+'px';DF1144.clampX++;}
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  let lr=el.getBoundingClientRect();
  const vis=q=>{const e2=document.querySelector(q);if(!e2)return null;const cs=getComputedStyle(e2);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.05)return null;const r=e2.getBoundingClientRect();return r.width>1&&r.height>1?r:null;};
  const hit=(a,r)=>a.left<r.right&&r.left<a.right&&a.top<r.bottom&&r.top<a.bottom;
  /* 겹치면(버튼·지도·알림·다른 이름표) 겹치는 것들의 위·아래·옆 끝 자리 중 아무것도 안 가리는 가장 가까운 자리로(v1.143.3 방식). 다 막히면 숨겨요 */
  {const obs=[];for(const b of document.querySelectorAll('button,[role=button]')){if(b===el||el.contains(b)||b.closest('.ov'))continue;const br=b.getBoundingClientRect();if(br.width<2||br.height<2)continue;const cs=getComputedStyle(b);if(cs.visibility==='hidden'||+cs.opacity===0||cs.display==='none'||cs.pointerEvents==='none')continue;obs.push({r:br,n:b.id||b.className});}
    for(const q of ['#tl','#toast','#tlabel','#ws1142.on','#pd1138.on','#joy']){const x=vis(q);if(x)obs.push({r:x,n:q});}
    const zr=st==='watch'||st==='scare'?dfZone1144(s):null;DF1144.zone=zr&&{l:Math.round(zr.left),t:Math.round(zr.top),r:Math.round(zr.right),b:Math.round(zr.bottom)};
    const w=obs.find(o=>hit(lr,o.r))||(zr&&hit(lr,zr)?{n:'zone'}:null);
    if(w||lr.bottom>innerHeight-2){const r0=lr,W=r0.width,H=r0.height,t0=parseFloat(el.style.top)||0,l0=parseFloat(el.style.left)||0;let ok=null;
      /* 지켜보는 동안엔 잠자리가 날 수 있는 곳(연못 위)을 가리지 않는 자리를 먼저 찾아요 */
      const zone=st==='watch'||st==='scare'?dfZone1144(s):null,PS=zone?[obs.concat([{r:zone,n:'zone'}]),obs,obs.filter(o=>o.n!=='#tlabel')]:[obs,obs.filter(o=>o.n!=='#tlabel')];
      for(const ob of PS){if(ok)break;const Ys=[r0.top,innerHeight-2-H],Xs=[r0.left,4,innerWidth-4-W,(innerWidth-W)/2];
        for(const o of ob){Ys.push(o.r.top-6-H,o.r.bottom+6);Xs.push(o.r.left-6-W,o.r.right+6);}
        const Cs=[];for(const Y of Ys){if(Y<4||Y+H>innerHeight-2)continue;for(const X of Xs){if(X<2||X+W>innerWidth-2)continue;const c={left:X,top:Y,right:X+W,bottom:Y+H};if(ob.some(o=>hit(c,o.r)))continue;c.d=Math.hypot(X-r0.left,(Y-r0.top)*1.2);Cs.push(c);}}
        Cs.sort((p,q)=>p.d-q.d);
        for(const c of Cs.slice(0,10)){el.style.left=Math.round(l0+c.left-r0.left)+'px';el.style.top=Math.round(t0+c.top-r0.top)+'px';const r2=el.getBoundingClientRect();
          if(r2.width<W-2||r2.height>H+2||ob.some(o=>hit(r2,o.r))||r2.top<2||r2.bottom>innerHeight-1||r2.left<1||r2.right>innerWidth-1)continue;ok=c;lr=r2;DF1144.n.move++;DF1144.pass=PS.indexOf(ob)+1;break;}}
      if(!ok){el.style.left=Math.round(l0)+'px';el.style.top=Math.round(t0)+'px';DF1144.hudHide++;DF1144.hidWhy=w?'ob:'+w.n:'bottom';return dfHide1144(el);}}}
  DF1144.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent,ch:chK};}catch(e){el.classList.remove('on','tap','cho');dfErr1144(e);}}
setInterval(dfLabel1144,200);
{const el=$('#df1144');const go=e=>{try{const cb=e.target&&e.target.closest&&e.target.closest('button[data-n]');
    if(cb&&el.classList.contains('cho')){e.preventDefault();e.stopPropagation();const nr=dfNear1144({undone:true});if(nr)dfAnswer1144(nr.s,cb.dataset.n);dfLabel1144();return;}
    if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();DF1144.n.tap++;const nr=dfNear1144({undone:true});if(nr&&nr.d<DF_NEAR1144+0.5){dfWatch1144(nr.s);dfLabel1144();}}catch(x){dfErr1144(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap')||el.classList.contains('cho'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="df1144s">
#df1144{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(250,252,244,.95);color:#2f4a24;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.18);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #a9cf7a;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#df1144.on{display:block}#df1144 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#df1144 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}#df1144 small:empty{display:none}
#df1144.tap{pointer-events:auto;cursor:pointer;border-color:#6fb04a;background:rgba(240,250,230,.97);padding:7px 14px 8px;animation:df1144p 1.4s ease-in-out infinite}
#df1144.tap b{font-size:17px}
#df1144[data-st=watch]{border-color:#e0b23d;background:rgba(255,250,232,.96)}#df1144[data-st=watch] b{font-size:17px}
#df1144[data-st=wrong],#df1144[data-st=scare]{border-color:#e89a5a}
#df1144.ob{border-color:#7cc46a}
#df1144 .ch{display:none;gap:8px;justify-content:center;margin-top:6px}
#df1144.cho{pointer-events:auto;padding:7px 10px 9px;border-color:#e0b23d}#df1144.cho b{font-size:17px}
#df1144.cho .ch{display:flex}
#df1144 .ch button{min-width:56px;min-height:48px;border-radius:12px;border:2px solid #e0b23d;background:#fff6d8;color:#5a4410;font:20px/1 'Jua',system-ui,sans-serif;padding:0 8px;cursor:pointer;touch-action:none}
#df1144 .ch button:active{background:#ffe9a0}
@keyframes df1144p{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.18),0 0 0 0 rgba(111,176,74,.45)}50%{box-shadow:0 2px 6px rgba(0,0,0,.18),0 0 0 7px rgba(111,176,74,0)}}
@media (max-width:520px){#df1144{max-width:196px}}
#pd1138{width:max-content;box-sizing:border-box}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function dfFriendTick1144(){try{if(typeof cmpPet198!=='function'||DF1144.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!dfPlaceOk1144()||isNight)return;const nr=dfNear1144({undone:true});if(!nr||nr.d>22)return;
  const t=nr.s.k.rare?`${p.nm}: 저기 엄청 큰 잠자리가 연못에 알을 낳으러 왔어! 꼬리로 몇 번 콕콕 하는지 세어 보자 🪷`:`${p.nm}: 저 연못 봐! 잠자리가 꼬리로 물을 톡톡 쳐. 알을 낳는 거래! 몇 번인지 세어 보자 🪷`;
  if(cmpSay198(t,5)){DF1144.saidD=dstr();DF1144.n.say++;DF1144.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){dfErr1144(e);}}
setInterval(dfFriendTick1144,900);
A13('df4',3,'잠자리 알 낳기 박사','연못에서 잠자리 4가지(밀잠자리·고추잠자리·된장잠자리·장수잠자리)가 꼬리로 톡톡 알 낳는 횟수를 맞히기',()=>dfKinds1144(),DFK1144.length,{c:120,s:3},'잠자리 알 낳기 박사');
/* 길잡이 */
function dfAim1144(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:dfNear1144({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.75,Math.min(0.2,Math.atan2(P.y+0.3-camera.position.y,Math.max(0.5,nr.d))+0.1));return nr;}
{const _go1144=goGo1300;goGo1300=function(go){if(go==='df1144'){$('#quest').classList.remove('on');G1300.go++;DF1144.n.go++;
  try{const nr=dfAim1144();toast(nr?`🪷 저 앞 작은 연못을 봐요! 약 ${Math.max(1,Math.round(nr.d))}m 앞에 잠자리가 알을 낳으러 왔어요. 가까이 가서 지켜봐요`:'🪷 낮에 숲 속 작은 연못을 찾아봐요. 잠자리가 꼬리로 톡톡 알을 낳아요',2.8);}catch(e){dfErr1144(e);}return;}
  return _go1144.apply(this,arguments);};}
{const _g1144=goals1300;goals1300=function(){const G=_g1144.apply(this,arguments);try{
  if(dfPlaceOk1144()&&!isNight&&!dfBonusToday1144()&&!G.some(g=>g.k==='df1144')){const nr=dfNear1144({undone:true});if(nr&&nr.d<45){const n=dfToday1144();
    const it={k:'df1144',t:`🪷 잠자리 알 낳기 ${n}/${DF_GOAL1144}`,sub:`꼬리로 톡톡 몇 번인지 세어요 · 잠자리 ${dfKinds1144()}/${DFK1144.length}`,r:Math.min(0.99,n/DF_GOAL1144),rw:`🪙${DF_RW1144} ✨1`,btn:'잠자리 연못 찾기',go:'df1144'};
    let i=-1;for(const k of ['wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){dfErr1144(e);}return G;};}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{DF1144:{get:()=>DF1144,configurable:true},dfSpawn1144:{value:dfSpawn1144,configurable:true},dfClear1144:{value:dfClear1144,configurable:true},
  dfFrame1144:{value:dfFrame1144,configurable:true},dfN1144:{value:dfN1144,configurable:true},dfKinds1144:{value:dfKinds1144,configurable:true},dfToday1144:{value:dfToday1144,configurable:true},
  dfNear1144:{value:dfNear1144,configurable:true},dfAim1144:{value:dfAim1144,configurable:true},dfLabel1144:{value:dfLabel1144,configurable:true},dfWatch1144:{value:dfWatch1144,configurable:true},
  dfAnswer1144:{value:dfAnswer1144,configurable:true},dfDone1144:{value:dfDone1144,configurable:true},dfPlaceOk1144:{value:dfPlaceOk1144,configurable:true},dfFriend1144:{value:dfFriendTick1144,configurable:true},
  DFK1144:{value:DFK1144,configurable:true},lbPlace1144:{value:lbPlace1144,configurable:true},dfScare1144:{value:dfScare1144,configurable:true},dfChoices1144:{value:dfChoices1144,configurable:true}});}catch(e){}}
