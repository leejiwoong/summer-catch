/* ================= v1.162 무당벌레 손가락 산책 (C4) =================
   - 숲·물가 관찰 지역(v1.126과 같은 17곳)의 낮에, 내 앞 8~15m 풀밭에 낮은 풀포기가 있고 잎 위를 무당벌레가 걸어 다녀요(한 번에 하나).
   - 가까이 가면 이름표가 '☝️ 손가락 가만히 대 보기' 버튼이 돼요. 누르면 잎과 무당벌레를 위에서 본 큰 그림이 나와요.
     잎 끝 동그라미에 손가락을 대고 움직이지 않고 꾹 기다리면(새 놀이: 가만히 누르고 기다리기) 무당벌레가 잎을 따라 걸어와 손가락으로 올라와요.
     손끝까지 올라오면 날개를 펴고 날아가요(무당벌레는 높은 곳 끝에 오르면 날아가요).
     누른 채 손가락이 움직이면 무당벌레가 깜짝 놀라 다리를 오므리고 죽은 척해요(조금 뒤로 물러나요). 손을 떼면 멈추고, 손가락 위에 있었다면 잎 끝으로 돌아가요.
     두 번 놀라게 하거나 오래 아무것도 안 하면 잎 끝 동그라미가 반짝이며 손가락 그림이 나와요(힌트).
   - 무당벌레 5가지: 칠성무당벌레·무당벌레·남생이무당벌레·노랑무당벌레, 아주 가끔 홍점박이무당벌레.
   - 처음 보는 무당벌레면 🪙15, 오늘 2마리 올라오면 🪙30 ✨1(하루 한 번). 친구 알림, 길잡이 '🐞 무당벌레 손가락 산책 n/2'·'잎 위 무당벌레 찾기', 업적 '무당벌레 산책 친구'(5가지).
   - 저장: 형식 v13 그대로. save.trk.ld1162 {k:{종류:처음 본 날},c:{종류:올라온 수},N,d,n,b,w(죽은 척한 수)}는 손끝까지 올라왔을 때만 써요.
*/
const LD1162={list:[],id:0,next:0,reg:null,saidD:'',noAuto:!!navigator.webdriver,err:null,last:null,lab:null,pan:null,hudHide:0,hidWhy:'',why:'',fr:0,pass:0,hintMs:7000,holdMs:3200,deadMs:1600,tol:18,fitH:'',fitLog:[],
  n:{spawn:0,done:0,newk:0,bonus:0,say:0,go:0,fail:0,open:0,down:0,move:0,where:0,lift:0,scare:0,hint:0,tap:0,pan:0,tick:0,find:0,place:0}};
const LD_GOAL1162=2,LD_RW1162=30,LD_NEW1162=15,LD_NEAR1162=4.4,LD_OKMS1162=3200,LD_W1162=300,LD_H1162=170,LD_TX1162=198,LD_TY1162=72,LD_TR1162=32,LD_ON1162=0.7;
/* 무당벌레 그림: 몸 가운데 0,0, 머리 쪽 = +x. sp = [x,y,r] (y<0 위 날개, y>0 아래 날개) */
const LDK1162=[
  {id:'chil',nm:'칠성무당벌레',w:4,sz:1,shell:'#d8221a',spc:'#141010',pn:'#141010',pw:'#f4f0e0',sp:[[6,-0.6,2.4],[2,-4.6,2.4],[-5,-3,2.2],[-4,-6.8,1.7],[2,4.6,2.4],[-5,3,2.2],[-4,6.8,1.7]],len:'몸 약 7mm',fact:'빨간 날개에 까만 점이 7개예요. 진딧물을 하루에 수십 마리나 먹어서 꽃밭과 텃밭을 지켜 줘요.'},
  {id:'asian',nm:'무당벌레',w:3,sz:1,shell:'#e8862a',spc:'#1a1210',pn:'#f4ecd8',pw:'#141010',pk:1,sp:[[4,-3.2,1.5],[0,-6.4,1.4],[-3,-2.6,1.5],[-6,-5.6,1.3],[-8.4,-1.6,1.2],[4,3.2,1.5],[0,6.4,1.4],[-3,2.6,1.5],[-6,5.6,1.3],[-8.4,1.6,1.2]],len:'몸 약 7mm',fact:'같은 무당벌레인데도 점이 하나도 없거나 19개까지 있거나, 까만 날개에 빨간 점이 있기도 해요. 무늬가 정말 여러 가지예요.'},
  {id:'nam',nm:'남생이무당벌레',w:2,sz:1.3,shell:'#d4581e',spc:'#1e1410',pn:'#1e1410',pw:'#f0d8a0',blot:1,sp:[[3,-4,3.2],[-4,-4.4,3],[-8,-1.4,1.8],[3,4,3.2],[-4,4.4,3],[-8,1.4,1.8]],len:'몸 약 1.2cm',fact:'우리나라에서 가장 큰 무당벌레 가운데 하나예요. 무늬가 남생이(거북) 등딱지를 닮았고, 잎벌레 애벌레를 잡아먹어요.'},
  {id:'yellow',nm:'노랑무당벌레',w:2,sz:0.8,shell:'#f0cc26',spc:'#141010',pn:'#f6f2e2',pw:'#141010',pk:1,sp:[],len:'몸 약 4mm',fact:'노란 몸에 점이 없어요. 진딧물 대신 잎에 하얗게 피는 곰팡이(흰가루병)를 먹어서 식물을 도와줘요.'},
  {id:'hong',nm:'홍점박이무당벌레',w:0,rare:1,sz:0.95,shell:'#1c1612',spc:'#d8302a',pn:'#1c1612',pw:'#1c1612',sp:[[0,-4.4,2.6],[0,4.4,2.6]],len:'몸 약 6mm',fact:'까만 날개에 빨간 점이 하나씩, 두 개 있어요. 나무껍질에 붙은 깍지벌레를 잡아먹는 아주 드문 손님이에요.'}];
const LDI1162={};for(const k of LDK1162)LDI1162[k.id]=k;
function ldErr1162(e){if(!LD1162.err){LD1162.err=String(e&&e.stack||e);console.warn('ld1162',e);}}
function ldRec1162(){try{const s=save.trk&&save.trk.ld1162;return s&&typeof s==='object'?s:null;}catch(e){return null;}}
function ldKinds1162(){const r=ldRec1162();if(!r||!r.k||typeof r.k!=='object')return 0;return LDK1162.filter(k=>r.k[k.id]).length;}
function ldN1162(){const r=ldRec1162();return (r&&+r.N)||0;}
function ldToday1162(){const r=ldRec1162();return r&&r.d===dstr()?(+r.n||0):0;}
function ldBonusToday1162(){const r=ldRec1162();return !!(r&&r.b===dstr());}
function ldKnown1162(id){const r=ldRec1162();return !!(r&&r.k&&r.k[id]);}
function ldPlaceOk1162(){try{return csPlaceOk1126();}catch(e){return false;}}
function ldMs1162(){return performance.now();}
function ldPickKind1162(o){if(o&&o.kind&&LDI1162[o.kind])return LDI1162[o.kind];
  const rareP=ldKnown1162('hong')?0.07:ldN1162()>=4?0.2:0.1;if(Math.random()<rareP)return LDI1162.hong;
  const pool=LDK1162.filter(k=>k.w);let tot=0;for(const k of pool)tot+=k.w;let r=Math.random()*tot;for(const k of pool){r-=k.w;if(r<=0)return k;}return pool[0];}
function ldGroundOk1162(x,z,R){try{if(!wsGroundOk1142(x,z,R))return false;for(const f of [()=>DR1160.list,()=>SL1158.list,()=>JG1156.list,()=>CP1152.list,()=>FG1150.list,()=>DF1144.list,()=>DB1146.list,()=>BW1148.list,()=>SA1154.list])try{for(const s of f())if(s.P&&Math.hypot(s.P.x-x,s.P.z-z)<R+(s.R||1)+3)return false;}catch(e){}return true;}catch(e){return true;}}
/* 다른 웅덩이·연못·나무·풀대도 이 풀포기를 피해요 */
{const _wg1162=wsGroundOk1142;wsGroundOk1142=function(x,z,R){if(!_wg1162.apply(this,arguments))return false;try{for(const s of LD1162.list)if(Math.hypot(s.P.x-x,s.P.z-z)<(R||1)+s.R+2)return false;}catch(e){}return true;};}
const _ldC1162=c=>parseInt(c.slice(1),16);
/* ---------- 풀포기와 무당벌레(3D) ---------- */
function ldBug3D1162(s){const K=s.K,S=K.sz,g=new T.Group();
  const half=wsMat1142('ld_half',()=>new T.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2)),ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6));
  const sh=new T.Mesh(half,wsLam1142(_ldC1162(K.shell)));sh.scale.set(0.034*S,0.026*S,0.04*S);g.add(sh);
  const hd=new T.Mesh(ball,wsLam1142(_ldC1162(K.pn)));hd.scale.set(0.018*S,0.012*S,0.012*S);hd.position.set(0,0.004,0.038*S);g.add(hd);
  const dk=wsLam1142(_ldC1162(K.spc));let i=0;for(const p of K.sp){if(i++>5)break;const m=new T.Mesh(ball,dk);const sx=p[1]/10,sz=p[0]/11;m.scale.setScalar(0.0055*S*(p[2]/2.2));m.position.set(sx*0.03*S,0.026*S*Math.sqrt(Math.max(0.05,1-sx*sx-sz*sz))+0.001,sz*0.036*S);g.add(m);}
  return g;}
function ldSpawn1162(o){o=o||{};try{if(!ldPlaceOk1162()&&!o.force)return null;if(LD1162.list.length>=(o.cap||1)&&!o.force)return null;
  const PR=0.6;let P=null;
  for(let tr=0;tr<60&&!P;tr++){const d=o.dist!=null?o.dist:R(8,15),ja=o.face?0:R(-0.8,0.8),y=player.yaw+ja,x=player.x-Math.sin(y)*d,z=player.z-Math.cos(y)*d;
    if(ldGroundOk1162(x,z,PR)||(o.force&&tr>35&&!isWater(x,z)))P={x,z};}
  if(!P){LD1162.n.fail++;return null;}
  P.y=heightAt(P.x,P.z);
  const K=ldPickKind1162(o),H=o.h||R(0.62,0.78);
  const s={id:++LD1162.id,P,R:PR,K,H,grp:null,bug:null,done:false,born:now,st:'idle',untilMs:0,t0:0,p:0,hold:false,pid:-1,ax:0,ay:0,lt:0,lastProg:0,dead:false,deadUntil:0,scare:0,scareNow:0,lift:0,tw:false,say:null,found:false,foundT:0,flyT0:0,dmin:1e9};
  const grp=new T.Group();grp.position.set(P.x,P.y,P.z);grp.rotation.y=Math.atan2(player.x-P.x,player.z-P.z);s.grp=grp;
  const box=wsMat1142('box',()=>new T.BoxGeometry(1,1,1)),ball=wsMat1142('ball',()=>new T.SphereGeometry(1,10,6));
  {const root=new T.Group(),st=[],lv=[],gr=[];
    /* 줄기 5개 + 잎. 맨 위 잎(가운데 줄기 끝)이 무당벌레 자리 */
    for(let i=0;i<5;i++){const a=i*1.26+R(-0.3,0.3),r=i?R(0.06,0.16):0,h=i?H*R(0.55,0.8):H,tx=Math.cos(a)*r,tz=Math.sin(a)*r;
      const m=new T.Mesh(box);m.scale.set(0.014,h,0.014);m.position.set(tx/2,h/2,tz/2);m.rotation.set(-tz*0.9,0,tx*0.9);root.add(m);st.push(m);
      for(let j=0;j<3;j++){const y=h*(0.4+j*0.28),la=a+j*2.1+R(-0.4,0.4),L=i===0&&j===2?0.19:R(0.1,0.16);const l=new T.Mesh(ball);l.scale.set(L,0.006,L*0.42);
        l.position.set(tx*y/h+Math.cos(la)*L*0.8,y,tz*y/h+Math.sin(la)*L*0.8);l.rotation.y=-la;l.rotation.z=0.18;root.add(l);lv.push(l);if(i===0&&j===2)s.top=[l.position.x,l.position.y+0.008,l.position.z];}}
    for(let i=0;i<12;i++){const a=R(0,6.28),r=R(0.12,0.5),h=R(0.12,0.32);const b=new T.Mesh(box);b.scale.set(0.01,h,0.01);b.position.set(Math.cos(a)*r,h/2-0.02,Math.sin(a)*r);b.rotation.set(R(-0.25,0.25),0,R(-0.3,0.3));root.add(b);gr.push(b);}
    const own=[];const add=(list,mat)=>{if(!list.length)return;const g=wsMerge1142(list,root);own.push(g);grp.add(new T.Mesh(g,mat));};
    add(st,wsLam1142(0x6a9a3a));add(lv,wsLam1142(0x4f9a34));add(gr,wsLam1142(0x5a8a34));grp.userData.own=own;}
  const bug=ldBug3D1162(s);bug.scale.setScalar(2.8);bug.position.set(s.top[0],s.top[1],s.top[2]);s.grp.add(bug);s.bug=bug;
  scene.add(grp);LD1162.list.push(s);LD1162.n.spawn++;return s;}catch(e){ldErr1162(e);return null;}}
function ldDrop1162(s){try{scene.remove(s.grp);for(const g of (s.grp.userData.own||[]))g.dispose();}catch(e){}const i=LD1162.list.indexOf(s);if(i>=0)LD1162.list.splice(i,1);ldPanel1162(true);}
function ldClear1162(){for(const s of LD1162.list.slice())ldDrop1162(s);LD1162.next=0;}
function ldRecFix1162(){const td=dstr(),o=ldRec1162()||{k:{},c:{},N:0,n:0,w:0};if(!o.k||typeof o.k!=='object')o.k={};if(!o.c||typeof o.c!=='object')o.c={};if(o.d!==td){o.d=td;o.n=0;}save.trk=save.trk||{};save.trk.ld1162=o;return o;}
function ldOpen1162(s){try{if(!s||s.done||paused())return false;if(s.st==='look')return false;s.st='look';const t=ldMs1162();s.t0=t;s.lastProg=t;s.lt=t;s.say=null;s.hold=false;s.scareNow=0;LD1162.n.open++;LD1162.last='open';ldPanel1162(true);return true;}catch(e){ldErr1162(e);return false;}}
function ldReset1162(s){s.hold=false;s.st=s.done?'done':'idle';ldPanel1162(true);}
/* 손가락이 잎 끝 동그라미 안에 닿았는지 */
function ldInT1162(x,y){return Math.hypot(x-LD_TX1162,y-LD_TY1162)<=LD_TR1162;}
function ldDown1162(s,x,y){try{if(!s||s.st!=='look')return null;LD1162.n.down++;const ms=ldMs1162();
  if(!ldInT1162(x,y)){LD1162.n.where++;s.say={m:'where',until:ms+1800};ldPanel1162(true);return 'where';}
  s.hold=true;s.ax=x;s.ay=y;s.lt=ms;if(s.say&&s.say.m!=='move')s.say=null;ldPanel1162(true);return s.dead?'dead':'hold';}catch(e){ldErr1162(e);return null;}}
function ldMove1162(s,x,y){try{if(!s||!s.hold||s.st!=='look')return null;LD1162.n.move++;
  if(s.dead){s.ax=x;s.ay=y;return 'dead';}
  if(Math.hypot(x-s.ax,y-s.ay)>LD1162.tol)return ldScare1162(s);return 'still';}catch(e){ldErr1162(e);return null;}}
function ldUp1162(s){try{if(!s||!s.hold)return null;s.hold=false;if(s.found||s.st!=='look'){ldPanel1162(true);return 'end';}
  if(s.p>0.02&&!s.dead){s.lift++;LD1162.n.lift++;if(s.p>LD_ON1162-0.04)s.p=LD_ON1162-0.04;s.say={m:'lift',until:ldMs1162()+1800};}ldPanel1162(true);return 'lift';}catch(e){ldErr1162(e);return null;}}
/* 깜짝 놀라 죽은 척: 멈추고 조금 물러나요 */
function ldScare1162(s){const ms=ldMs1162();s.hold=false;s.dead=true;s.deadUntil=ms+LD1162.deadMs;s.p=Math.max(0,Math.min(s.p,LD_ON1162-0.04)-0.12);
  s.scare++;s.scareNow++;LD1162.n.scare++;s.say={m:'move',until:ms+2200};try{sfx('miss');}catch(e){}
  if(s.scareNow>=2&&!s.tw)ldHint1162(s);ldPanel1162(true);return 'scare';}
function ldHint1162(s){if(!s||s.found)return false;s.tw=true;LD1162.n.hint++;ldPanel1162(true);return true;}
function ldFind1162(s){if(!s||s.found)return null;s.found=true;s.p=1;s.hold=false;s.st='ok';const ms=ldMs1162();s.foundT=ms;s.untilMs=ms+LD_OKMS1162;s.say=null;s.tw=false;LD1162.n.find++;
  try{sfx(s.K.rare?'rare':'ok');}catch(e){}ldDone1162(s);ldPanel1162(true);return s.K;}
function ldDone1162(s){if(s.done)return;s.done=true;s.flyT0=now;LD1162.n.done++;const o=ldRecFix1162(),td=dstr(),K=s.K;let nw=0;
  if(!o.k[K.id]){o.k[K.id]=td;nw=1;LD1162.n.newk++;}o.c[K.id]=(+o.c[K.id]||0)+1;
  o.n=(+o.n||0)+1;o.N=(+o.N||0)+1;o.w=(+o.w||0)+s.scare;const kinds=ldKinds1162();let c=nw?LD_NEW1162:0,sd=0;
  let msg=nw?`🐞 ${K.nm}가 처음으로 손끝까지 올라왔어요! 🪙${LD_NEW1162} · 무당벌레 ${kinds}/${LDK1162.length}`:`🐞 ${K.nm}가 손끝까지 올라왔어요 · 오늘 ${Math.min(o.n,LD_GOAL1162)}/${LD_GOAL1162}`;
  if(o.n>=LD_GOAL1162&&o.b!==td){o.b=td;LD1162.n.bonus++;c+=LD_RW1162;sd=1;msg=`🐞 오늘 무당벌레 ${LD_GOAL1162}마리가 손끝까지 올라왔어요! 🪙${c} ✨1`;}
  if(c||sd)addCur(c,sd);else persist();
  toast(msg,nw||sd?3:2);LD1162.last=msg;LD1162.next=Math.max(LD1162.next,now+R(50,90));
  if(o.N===1)setTimeout(()=>{try{tip('ld1162','🐞 무당벌레는 위험을 느끼면 다리를 오므리고 죽은 척하면서, 다리 마디에서 쓴맛 나는 노란 물을 내요. 그리고 높은 곳 끝까지 올라가면 날개를 펴고 날아가요!');}catch(e){}},3600);
  try{achSoon();}catch(e){}}
/* 매 화면(updFx 안) */
function ldFrame1162(dt){try{LD1162.fr++;if(!started)return;const ok=ldPlaceOk1162();
  if(LD1162.reg!==(REG&&REG.id)){LD1162.reg=REG&&REG.id;LD1162.next=now+R(45,80);}
  if(ok&&!isNight&&!LD1162.noAuto&&now>LD1162.next&&!LD1162.list.length){const s=ldSpawn1162();LD1162.next=now+(s?R(90,150):10);}
  const P0=paused();
  for(const s of LD1162.list.slice()){const d=Math.hypot(player.x-s.P.x,player.z-s.P.z);s.dmin=d;
    if(d>90){ldDrop1162(s);continue;}
    s.grp.visible=ok;if(!ok){if(s.st==='look')ldReset1162(s);if(s.st==='ok')s.st='done';continue;}
    if(s.st==='look'&&(P0||d>LD_NEAR1162+3))ldReset1162(s);
    if(s.st==='ok'&&(ldMs1162()>s.untilMs||P0||d>LD_NEAR1162+6)){s.st='done';ldPanel1162(true);}
    if(s.bug&&d<35){const b=s.bug;
      if(s.done){const f=now-s.flyT0-2.2;if(f<0){b.visible=true;}else if(f<2.6){b.visible=true;b.position.set(s.top[0]+f*0.5,s.top[1]+f*0.9+Math.sin(f*9)*0.03,s.top[2]-f*0.35);b.rotation.y+=dt*3;}else b.visible=false;}
      else{const a=now*0.5+s.id;b.position.set(s.top[0]+Math.cos(a)*0.035,s.top[1],s.top[2]+Math.sin(a)*0.02);b.rotation.y=-a+Math.PI;}}}}catch(e){ldErr1162(e);}}
{const _uf1162=updFx;updFx=function(dt,t){const o=_uf1162.apply(this,arguments);ldFrame1162(dt);return o;};}
{const _br1162=buildRegion;buildRegion=function(){ldClear1162();LD1162.reg=null;return _br1162.apply(this,arguments);};}
/* ---------- 무당벌레 그림(위에서 본 모습, 몸 가운데 = 0,0, 머리 = +x) ---------- */
function ldBugSvg1162(K,o){o=o||{};const dark=!!o.dark,sh=dark?'#3c4244':K.shell,sc=dark?'#2a2e30':K.spc,pn=dark?'#2a2e30':K.pn,pw=dark?'#3c4244':K.pw;
  let s=`<g class="ldLg" stroke="#1a1410" stroke-width="1.5" stroke-linecap="round" fill="none">`;
  for(const sy of [-1,1])for(let i=0;i<3;i++){const x=6-i*5;s+=`<path d="M${x} ${sy*5} L${x+2-i*2} ${sy*9} L${x+4-i*5} ${sy*12.5}"/>`;}
  s+=`<path d="M15 -2 Q19 -5 20 -8 M15 2 Q19 5 20 8" stroke-width="1"/></g>`;
  s+=`<g class="ldHw" opacity="0"><ellipse cx="-4" cy="-13" rx="11" ry="6" fill="#f4f6ff" fill-opacity=".55" stroke="#c8ccd8" stroke-width=".6" transform="rotate(-22 -4 -13)"/><ellipse cx="-4" cy="13" rx="11" ry="6" fill="#f4f6ff" fill-opacity=".55" stroke="#c8ccd8" stroke-width=".6" transform="rotate(22 -4 13)"/></g>`;
  const half=(sy)=>{let h=`<path d="M8 0 A10 9 0 0 ${sy<0?0:1} -12 0 Z" fill="${sh}" stroke="#1a1410" stroke-width=".9"/>`;
    for(const p of K.sp)if((p[1]<0)===(sy<0))h+=K.blot?`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${p[2]}" ry="${(p[2]*0.75).toFixed(2)}" fill="${sc}" transform="rotate(${p[1]<0?-25:25} ${p[0]} ${p[1]})"/>`:`<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${sc}"/>`;
    h+=`<ellipse cx="-3" cy="${sy*4}" rx="3.4" ry="1.6" fill="#fff" opacity="${dark?0:0.28}"/>`;return h;};
  s+=`<g class="ldE1">${half(-1)}</g><g class="ldE2">${half(1)}</g>`;
  s+=`<ellipse cx="10" cy="0" rx="4" ry="6.4" fill="${pn}" stroke="#1a1410" stroke-width=".8"/>`;
  s+=K.pk?`<circle cx="10.5" cy="-2.6" r="1.4" fill="${pw}"/><circle cx="10.5" cy="2.6" r="1.4" fill="${pw}"/>`:`<ellipse cx="10" cy="-4.4" rx="1.7" ry="1.4" fill="${pw}"/><ellipse cx="10" cy="4.4" rx="1.7" ry="1.4" fill="${pw}"/>`;
  s+=`<circle cx="14" cy="0" r="2.8" fill="#141010"/>`;
  if(!dark)s+=`<circle cx="15" cy="-1.3" r=".7" fill="#fff" opacity=".8"/><circle cx="15" cy="1.3" r=".7" fill="#fff" opacity=".8"/>`;
  return s;}
/* 무당벌레가 걷는 길: 잎 가운데 줄기(0~0.7) → 손가락 위(0.7~1) */
function ldPath1162(p){p=Math.max(0,Math.min(1,p));
  if(p<LD_ON1162){const t=p/LD_ON1162,ax=40,ay=150,cx=118,cy=118,bx=LD_TX1162,by=LD_TY1162,u=1-t;
    const x=u*u*ax+2*u*t*cx+t*t*bx,y=u*u*ay+2*u*t*cy+t*t*by,dx=2*u*(cx-ax)+2*t*(bx-cx),dy=2*u*(cy-ay)+2*t*(by-cy);return {x,y,a:Math.atan2(dy,dx)*180/Math.PI};}
  const t=(p-LD_ON1162)/(1-LD_ON1162),x0=LD_TX1162,y0=LD_TY1162,x1=252,y1=80;return {x:x0+(x1-x0)*t,y:y0+(y1-y0)*t,a:Math.atan2(y1-y0,x1-x0)*180/Math.PI};}
function ldSvg1162(s){const K=s.K;let h=`<defs><radialGradient id="ldBg1162_${s.id}" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#cfe8a8"/><stop offset="1" stop-color="#7fb35a"/></radialGradient></defs>`;
  h+=`<rect width="${LD_W1162}" height="${LD_H1162}" fill="url(#ldBg1162_${s.id})"/>`;
  for(let i=0;i<14;i++){const x=(i*23+(s.id*11)%17)%300,y=(i*37+s.id*5)%170;h+=`<ellipse cx="${x}" cy="${y}" rx="${10+(i%4)*3}" ry="${4+(i%3)}" fill="#6aa04a" opacity=".35" transform="rotate(${(i*47)%180} ${x} ${y})"/>`;}
  h+=`<path d="M18 170 Q30 162 40 150" stroke="#5a8a2a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  h+=`<path d="M40 150 C52 98 132 50 206 68 C176 104 104 156 40 150Z" fill="#5fae3c" stroke="#3e7a26" stroke-width="1.6"/>`;
  h+=`<path d="M40 150 Q118 118 ${LD_TX1162} ${LD_TY1162}" stroke="#a6d47a" stroke-width="2" fill="none"/>`;
  for(const t of [0.22,0.4,0.58,0.76]){const u=1-t,x=u*u*40+2*u*t*118+t*t*LD_TX1162,y=u*u*150+2*u*t*118+t*t*LD_TY1162;h+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(14-t*6).toFixed(1)} ${(-22+t*8).toFixed(1)} M${x.toFixed(1)} ${y.toFixed(1)} l${(18-t*6).toFixed(1)} ${(6-t*2).toFixed(1)}" stroke="#8cc462" stroke-width="1.1" fill="none"/>`;}
  h+=`<g class="ldTg"><circle class="ldTgP" cx="${LD_TX1162}" cy="${LD_TY1162}" r="${LD_TR1162-6}" fill="#fff" opacity=".18"/><circle class="ldTgC" cx="${LD_TX1162}" cy="${LD_TY1162}" r="${LD_TR1162-6}" fill="none" stroke="#fff" stroke-width="2.6" stroke-dasharray="5 6"/>`+
    `<text class="ldHand" x="${LD_TX1162+20}" y="${LD_TY1162+34}" font-size="26" text-anchor="middle">☝️</text></g>`;
  h+=`<g class="ldFg"><path d="M332 98 C284 94 240 92 210 84 C198 81 192 74 198 68 C204 63 216 64 234 68 L278 73 C302 75 322 77 332 77Z" fill="#f4c8a0" stroke="#b07a50" stroke-width="1.4"/><path d="M200 70 C199 74 201 77 205 78" stroke="#c08a60" stroke-width="1" fill="none"/><path d="M286 76 C288 82 288 88 286 94" stroke="#d8a882" stroke-width="1" fill="none"/></g>`;
  h+=`<g class="ldBug" transform="translate(40 150) rotate(-20)"><g class="ldBugI" transform="scale(${(0.95*K.sz).toFixed(2)})"><circle class="ldDrop" cx="12" cy="9" r="2.2" fill="#f4c020" opacity="0"/>${ldBugSvg1162(K)}</g></g>`;
  h+=`<g class="ldFl"></g>`;
  return `<svg viewBox="0 0 ${LD_W1162} ${LD_H1162}" aria-hidden="true">${h}</svg>`;}
document.body.insertAdjacentHTML('beforeend','<div id="ld1162p" role="dialog" aria-label="무당벌레 손가락 산책"><button type="button" class="x" aria-label="닫기">✕</button><b></b><small></small><div class="sv"></div><div class="pg"><i></i><s></s></div></div>');
function ldPanS1162(){for(const s of LD1162.list)if(s.st==='look'||s.st==='ok')return s;return null;}
function ldMsg1162(s){const ms=ldMs1162(),sy=s.say&&ms<s.say.until?s.say.m:'';
  if(s.st==='ok')return [`🐞 ${s.K.nm}가 손끝까지 올라왔어요!`,s.K.fact];
  if(sy==='move')return ['앗, 손가락이 움직였어요!','무당벌레가 깜짝 놀라 죽은 척해요. 손을 떼고 다시 가만히 대요'];
  if(sy==='lift')return ['손을 떼면 멈춰요','잎 끝 동그라미에 다시 손가락을 대고 가만히 기다려요'];
  if(sy==='where')return ['잎 끝 동그라미에 대요','무당벌레가 걸어가는 잎 끝에 손가락을 대요'];
  if(s.dead)return ['쉿, 죽은 척하는 중이에요','조금 기다리면 다시 움직여요'];
  if(s.hold&&s.p>=LD_ON1162)return ['🐞 손가락으로 올라오고 있어요!','간질간질~ 조금만 더 가만히'];
  if(s.hold)return ['☝️ 가만히… 무당벌레가 걸어와요','손가락을 움직이지 말고 꾹 대고 있어요'];
  if(s.tw)return ['✨ 반짝이는 동그라미에 꾹','손가락을 대고 움직이지 말고 3초만 기다려요'];
  return ['🐞 잎 끝에 손가락을 대 봐요','무당벌레가 손가락으로 올라올 때까지 가만히 기다려요'];}
function ldPanel1162(force){const el=$('#ld1162p');if(!el)return;try{const s=ldPanS1162();
  if(!s||!started||paused()){if(el.classList.contains('on')){el.classList.remove('on');LD1162.pan=null;}return;}
  const [bt,st]=ldMsg1162(s),key=s.id+'|'+s.st+'|'+bt+'|'+st+'|'+s.tw+'|'+innerWidth+'x'+innerHeight;
  if(force||el.dataset.k!==key||!el.classList.contains('on')){el.dataset.k=key;LD1162.n.pan++;
    const B=el.querySelector('b'),Sm=el.querySelector('small'),V=el.querySelector('.sv');
    if(V.dataset.id!==String(s.id)){V.dataset.id=String(s.id);V.innerHTML=ldSvg1162(s);s._dk=null;}
    B.textContent=bt;Sm.textContent=st;el.dataset.st=s.st;
    const fl=V.querySelector('.ldFl');if(fl)fl.innerHTML=s.found?`<text x="${LD_W1162/2}" y="24" text-anchor="middle" font-size="16" font-family="Jua,system-ui,sans-serif" fill="#fffbe8" stroke="#1a2a10" stroke-width="3.2" paint-order="stroke">${s.K.nm}</text>`:'';
    ldDraw1162(s,el,true);
    const wasOn=el.classList.contains('on'),pk=s.id+'|'+innerWidth+'x'+innerHeight;el.classList.add('on');
    if(!wasOn||el.dataset.pk!==pk){el.dataset.pk=pk;ldFit1162(el);}}
  LD1162.pan={id:s.id,st:s.st,p:+s.p.toFixed(2),b:bt,tw:s.tw,hold:s.hold,dead:s.dead,scare:s.scare,lift:s.lift};}catch(e){ldErr1162(e);}}
/* 무당벌레 자리·다리·날개(바뀔 때만 다시 그림) */
function ldDraw1162(s,el,force){const V=el.querySelector('.sv');if(!V)return;const ms=ldMs1162(),f=s.found?Math.max(0,ms-s.foundT):0,fq=s.found?Math.min(60,Math.floor(f/50)):0;
  const k=s.p.toFixed(3)+'|'+s.hold+'|'+s.dead+'|'+s.found+'|'+fq+'|'+s.tw;if(!force&&s._dk===k)return;s._dk=k;
  const pg=el.querySelector('.pg i');if(pg)pg.style.width=(s.found?100:Math.min(100,s.p*100)).toFixed(1)+'%';
  const q=ldPath1162(s.p),g=V.querySelector('.ldBug');
  let x=q.x,y=q.y,a=q.a,op=1,open=0;
  if(s.found){open=Math.max(0,Math.min(1,(f-350)/450));const fly=Math.max(0,(f-1150)/1000);if(fly>0){x+=-fly*90+Math.sin(fly*14)*5;y+=-fly*70;a=q.a-fly*120;op=Math.max(0,1-fly*1.1);}}
  if(s.dead)a+=12;
  if(g){g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`);g.setAttribute('opacity',op.toFixed(2));}
  const e1=V.querySelector('.ldE1'),e2=V.querySelector('.ldE2'),hw=V.querySelector('.ldHw');
  if(e1)e1.setAttribute('transform',open?`rotate(${(-38*open).toFixed(1)} 8 0)`:'');if(e2)e2.setAttribute('transform',open?`rotate(${(38*open).toFixed(1)} 8 0)`:'');if(hw)hw.setAttribute('opacity',(open*0.95).toFixed(2));
  const sv=V.querySelector('svg');if(sv){sv.classList.toggle('ok',!!s.found);sv.classList.toggle('tw',!!s.tw&&!s.found);sv.classList.toggle('hd',!!(s.hold||s.found));sv.classList.toggle('wk',!!(s.hold&&!s.dead&&!s.found));sv.classList.toggle('dead',!!s.dead);sv.classList.toggle('op',open>0);}}
/* 창 자리: v1.154·v1.158·v1.160과 같은 격자 방식 */
function ldPlacePan1162(el){try{const r0=el.getBoundingClientRect(),w=r0.width,h=r0.height,W=innerWidth,H=innerHeight,M=4,obs=saObs1154(el),cx0=W/2,cy0=H/2;let best=null,bs=1e18;
  const ov=(x,y)=>{let a=0,nm='';for(const o of obs){const ix=Math.min(x+w+M,o.r)-Math.max(x-M,o.l),iy=Math.min(y+h+M,o.b)-Math.max(y-M,o.t);if(ix>0&&iy>0){a+=ix*iy;nm=nm||o.n;}}return {a,nm};};
  const xs=[],ys=[];for(let x=M;x<=W-w-M+0.1;x+=6)xs.push(x);xs.push(Math.max(M,W-w-M),Math.max(M,(W-w)/2));for(let y=M;y<=H-h-M+0.1;y+=6)ys.push(y);ys.push(Math.max(M,H-h-M),Math.max(M,(H-h)/2));
  for(const x of xs)for(const y of ys){const o=ov(x,y),d=Math.hypot(x+w/2-cx0,y+h/2-cy0),sc=o.a*1000+d;if(sc<bs){bs=sc;best={x,y,a:o.a,nm:o.nm};}}
  if(best){el.style.left=Math.round(best.x+w/2)+'px';el.style.top=Math.round(best.y+h/2)+'px';}
  LD1162.pass=best&&!best.a?1:-1;LD1162.why=best&&best.a?best.nm:'';LD1162.n.place++;}catch(e){ldErr1162(e);}}
function ldFit1162(el){const sv=el.querySelector('.sv svg');const hs=innerWidth<=519?['',134,126,112,100]:[''];
  LD1162.fitLog=[];for(const h of hs){if(sv)sv.style.height=h===''?'':h+'px';el.style.left=Math.round(innerWidth/2)+'px';el.style.top=Math.round(innerHeight/2)+'px';ldPlacePan1162(el);LD1162.fitLog.push([h,LD1162.pass,LD1162.why]);if(LD1162.pass===1)break;}
  LD1162.fitH=sv?sv.style.height||'css':'';}
setInterval(ldPanel1162,100);
/* 누르고 있는 동안 무당벌레가 걸어와요(실제 시간) */
function ldTick1162(){try{const t=ldMs1162(),s=ldPanS1162(),el=$('#ld1162p.on');if(!s){return;}const dt=Math.min(250,Math.max(0,t-(s.lt||t)));s.lt=t;if(!el||paused())return;LD1162.n.tick++;
  if(s.st==='look'){
    if(s.dead&&t>=s.deadUntil){s.dead=false;ldPanel1162(true);}
    if(s.hold&&!s.dead){s.p+=dt/LD1162.holdMs;s.lastProg=t;if(s.p>=1){ldFind1162(s);return;}}
    if(!s.tw&&!s.hold&&t-s.lastProg>LD1162.hintMs)ldHint1162(s);}
  ldDraw1162(s,el,false);const B=el.querySelector('b'),[bt]=ldMsg1162(s);if(B&&B.textContent!==bt)ldPanel1162(false);}catch(e){ldErr1162(e);}}
setInterval(ldTick1162,60);
{const el=$('#ld1162p');
  const pt=(e)=>{const sv=el.querySelector('.sv svg');if(!sv)return null;const r=sv.getBoundingClientRect();if(r.width<2)return null;return {x:(e.clientX-r.left)/r.width*LD_W1162,y:(e.clientY-r.top)/r.height*LD_H1162,in:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};};
  el.addEventListener('pointerdown',e=>{try{e.stopPropagation();const s=ldPanS1162();if(!s)return;
    if(e.target.closest('button.x')){e.preventDefault();ldReset1162(s);return;}
    const p=pt(e);if(p&&p.in&&s.st==='look'){e.preventDefault();const r=ldDown1162(s,p.x,p.y);if(s.hold){s.pid=e.pointerId;try{el.setPointerCapture(e.pointerId);}catch(x){}}return r;}}catch(x){ldErr1162(x);}});
  el.addEventListener('pointermove',e=>{try{e.stopPropagation();const s=ldPanS1162();if(!s||!s.hold||e.pointerId!==s.pid)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){ldUp1162(s);return;}
    e.preventDefault();const p=pt(e);if(p)ldMove1162(s,p.x,p.y);}catch(x){ldErr1162(x);}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(k,e=>{e.stopPropagation();const s=ldPanS1162();if(s&&s.hold&&e.pointerId===s.pid)ldUp1162(s);});
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  el.addEventListener('contextmenu',e=>e.preventDefault());
  for(const k of ['touchstart','touchmove','touchend','mousedown','mouseup','wheel'])el.addEventListener(k,e=>e.stopPropagation());}
/* ---------- 잎 위 무당벌레 이름표 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="ld1162" role="group" aria-label="잎 위 무당벌레"><b></b><small></small></div>');
try{LB_OBS1144.push('#ld1162.on','#ld1162p.on');}catch(e){}
const _ldV1162=new T.Vector3();
function ldNear1162(o){o=o||{};let b=null,bd=1e9;for(const s of LD1162.list){if(o.undone&&s.done)continue;const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d<bd){bd=d;b=s;}}return b?{s:b,d:bd}:null;}
function ldScr1162(s,h){_ldV1162.set(s.P.x,s.P.y+(h||1),s.P.z).project(camera);if(_ldV1162.z>1||_ldV1162.z<-1)return null;
  const x=(_ldV1162.x+1)/2*innerWidth,y=(1-_ldV1162.y)/2*innerHeight;if(x<10||x>innerWidth-10||y<30||y>innerHeight-10)return null;return {x,y};}
function ldHide1162(el){el.classList.remove('on','tap');LD1162.lab=null;}
function ldLabel1162(){const el=$('#ld1162');if(!el)return;try{if(!started||paused()||!ldPlaceOk1162()||!LD1162.list.length||ldPanS1162())return ldHide1162(el);
  let best=null,bd=1e9;for(const s of LD1162.list){const d=Math.hypot(s.P.x-player.x,s.P.z-player.z);if(d>(s.done?10:24))continue;let p=null;const H=s.H+0.25;for(const h of (s.done?[H,H*0.7,0.4]:d<LD_NEAR1162?[H,H*0.75,0.5,0.3]:[H+0.1,H*0.7]))if((p=ldScr1162(s,h)))break;if(!p)continue;const sc=d+(s.done?4:0);if(sc<bd){bd=sc;best={s,p,d};}}
  if(!best)return ldHide1162(el);const s=best.s,dm=Math.max(1,Math.round(best.d));let st;
  const B=el.querySelector('b'),Sm=el.querySelector('small');
  if(s.done){st='done';B.textContent='🐞 무당벌레 산책 ✓';Sm.textContent=s.K.nm+'가 손끝까지 올라왔었어요';}
  else if(best.d<LD_NEAR1162){st='tap';B.textContent='☝️ 손가락 가만히 대 보기';Sm.textContent='잎 끝에 대고 꾹 기다려요';}
  else{st='far';B.textContent='🍃 잎 위에 무당벌레가 있어요';Sm.textContent=`살금살금 가까이 · ${dm}m`;}
  el.dataset.st=st;el.classList.toggle('ob',!!s.done);el.classList.toggle('tap',st==='tap');
  el.style.left=Math.round(best.p.x)+'px';el.style.top=Math.round(best.p.y)+'px';el.classList.add('on');
  {const r0=el.getBoundingClientRect(),hw=r0.width/2,cx=Math.max(hw+4,Math.min(innerWidth-hw-4,best.p.x));if(Math.abs(cx-best.p.x)>0.5)el.style.left=Math.round(cx)+'px';
    if(r0.top<4)el.style.top=Math.round(best.p.y+(4-r0.top))+'px';}
  const pl=lbPlace1144(el,{});LD1162.pass=pl.pass||0;if(pl.moved)LD1162.n.place++;
  if(!pl.ok){LD1162.hudHide++;LD1162.hidWhy='ob:'+pl.why;return ldHide1162(el);}
  LD1162.lab={id:s.id,st,done:s.done,t:B.textContent,s:Sm.textContent};}catch(e){el.classList.remove('on','tap');ldErr1162(e);}}
setInterval(ldLabel1162,150);
{const el=$('#ld1162');const go=e=>{try{if(!el.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();LD1162.n.tap++;const nr=ldNear1162({undone:true});if(nr&&nr.d<LD_NEAR1162+0.5){ldOpen1162(nr.s);ldLabel1162();}}catch(x){ldErr1162(x);}};
  el.addEventListener('pointerdown',go);el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
  for(const k of ['pointerup','touchstart','touchend','mousedown','mouseup'])el.addEventListener(k,e=>{if(el.classList.contains('tap'))e.stopPropagation();});}
document.head.insertAdjacentHTML('beforeend',`<style id="ld1162s">
#ld1162{position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 8px));display:none;text-align:center;background:rgba(30,44,30,.92);color:#f6fbe8;border-radius:14px;padding:4px 10px 5px;box-shadow:0 2px 6px rgba(0,0,0,.3);width:max-content;max-width:230px;box-sizing:border-box;border:2px solid #e8604a;margin:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
#ld1162.on{display:block}#ld1162 b{display:block;font:15px/1.2 'Jua',system-ui,sans-serif}#ld1162 small{display:block;font:11px/1.35 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin-top:1px}
#ld1162.tap{pointer-events:auto;cursor:pointer;border-color:#ffd060;background:rgba(34,52,34,.96);padding:7px 14px 8px;animation:ld1162p 1.4s ease-in-out infinite}#ld1162.tap b{font-size:17px}
#ld1162.ob{border-color:#9ee07a}
@keyframes ld1162p{0%,100%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 0 rgba(255,208,96,.5)}50%{box-shadow:0 2px 6px rgba(0,0,0,.3),0 0 0 7px rgba(255,208,96,0)}}
#ld1162p{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;background:rgba(28,42,30,.97);color:#f6fbe8;border:2px solid #e8604a;border-radius:18px;padding:8px 8px 8px;box-shadow:0 4px 14px rgba(0,0,0,.35);width:330px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#ld1162p.on{display:flex}
#ld1162p b{font:16px/1.2 'Jua',system-ui,sans-serif;padding:0 36px;min-height:19px}#ld1162p small{font:11px/1.3 'Gowun Dodum',system-ui,sans-serif;opacity:.92;margin:2px 0 5px;padding:0 34px;min-height:29px}
#ld1162p .x{position:absolute;right:3px;top:3px;width:38px;height:38px;border:0;background:none;color:#e8f0d8;font:20px/1 system-ui,sans-serif;cursor:pointer;border-radius:12px}
#ld1162p .sv{width:100%;border-radius:12px;overflow:hidden;touch-action:none;cursor:pointer;background:#9cc878}
#ld1162p .sv svg{display:block;width:100%;height:auto;touch-action:none}
#ld1162p .ldTg{transition:opacity .3s}#ld1162p svg.hd .ldTg{opacity:.3}
#ld1162p .ldTgC{animation:ld1162r 1.4s linear infinite}
#ld1162p .ldTgP{transform-box:fill-box;transform-origin:center}
#ld1162p .ldHand{opacity:0;transition:opacity .3s}
#ld1162p svg.tw .ldHand{opacity:1;animation:ld1162h 1.1s ease-in-out infinite}
#ld1162p svg.tw .ldTgC{stroke:#ffe060;stroke-width:3.4;animation-duration:.7s}
#ld1162p svg.tw .ldTgP{fill:#ffe060;animation:ld1162b 1.1s ease-in-out infinite}
#ld1162p svg.hd .ldHand{opacity:0}
#ld1162p .ldFg{transform:translateX(150px);transition:transform .35s ease-out}
#ld1162p svg.hd .ldFg{transform:translateX(0)}
#ld1162p .ldLg{transform-box:fill-box;transform-origin:center}
#ld1162p svg.wk .ldLg{animation:ld1162l .22s steps(2) infinite}
#ld1162p svg.dead .ldLg{opacity:.15;transform:scale(.6)}
#ld1162p svg.dead .ldDrop{opacity:1;transition:opacity .3s}
#ld1162p svg.op .ldHw{animation:ld1162w .07s linear infinite}
@keyframes ld1162r{to{stroke-dashoffset:-22}}
@keyframes ld1162h{0%,100%{transform:translate(0,0)}50%{transform:translate(-5px,-7px)}}
@keyframes ld1162b{0%,100%{transform:scale(1);opacity:.25}50%{transform:scale(1.3);opacity:.45}}
@keyframes ld1162l{0%{transform:scaleX(1) skewX(0)}100%{transform:scaleX(.88) skewX(8deg)}}
@keyframes ld1162w{0%,100%{opacity:.95}50%{opacity:.45}}
#ld1162p .pg{position:relative;width:100%;height:6px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}#ld1162p .pg i{display:block;height:100%;width:0;background:#ff8a70;border-radius:4px;transition:width .1s}
#ld1162p .pg s{position:absolute;top:0;width:2px;height:100%;background:rgba(0,0,0,.35);left:70%}
#ld1162p[data-st=ok]{border-color:#9ee07a}#ld1162p[data-st=ok] .pg i{background:#9ee07a}
@media (max-height:400px) and (min-width:520px){#ld1162p{width:296px;padding:5px 7px 6px}#ld1162p small{margin:1px 0 3px}#ld1162p .pg{margin-top:4px}}
@media (max-width:519px){#ld1162p{width:262px;padding:5px 6px 6px}#ld1162p b{font-size:15px;padding:0 38px 0 30px}#ld1162p small{font-size:10.5px;line-height:1.25;padding:0 32px;min-height:27px;margin:1px 0 4px}#ld1162p .sv{width:auto;align-self:center}#ld1162p .sv svg{width:auto;height:min(142px,max(100px,calc(100vh - 480px)))}}
</style>`);
/* 같이 다니는 친구(하루 한 번) */
function ldFriendTick1162(){try{if(typeof cmpPet198!=='function'||LD1162.saidD===dstr())return;const p=cmpPet198();if(!p||!CMP198.shown||!CMP198.hi)return;
  if(paused()||CMP198.say||CMP198.pend||!ldPlaceOk1162())return;const nr=ldNear1162({undone:true});if(!nr||nr.d>24)return;
  const t=`${p.nm}: 저기 잎 위에 무당벌레가 걸어가! 잎 끝에 손가락을 가만히 대 볼까? 🐞`;
  if(cmpSay198(t,5)){LD1162.saidD=dstr();LD1162.n.say++;LD1162.last=t;CMP198.cd=Math.max(CMP198.cd||0,performance.now()+8000);}}catch(e){ldErr1162(e);}}
setInterval(ldFriendTick1162,900);
A13('ld5',3,'무당벌레 산책 친구','잎 끝에 손가락을 가만히 대고 무당벌레를 손끝까지 올라오게 하기 5가지(칠성무당벌레·무당벌레·남생이무당벌레·노랑무당벌레·홍점박이무당벌레)',()=>ldKinds1162(),LDK1162.length,{c:120,s:3},'무당벌레 산책 친구');
/* 길잡이 */
function ldAim1162(s){const nr=s?{s,d:Math.hypot(s.P.x-player.x,s.P.z-player.z)}:ldNear1162({undone:true});if(!nr)return null;const P=nr.s.P;
  player.yaw=Math.atan2(-(P.x-player.x),-(P.z-player.z));player.pitch=Math.max(-0.85,Math.min(0.25,Math.atan2(P.y+nr.s.H-camera.position.y,Math.max(0.5,nr.d))));return nr;}
{const _go1162=goGo1300;goGo1300=function(go){if(go==='ld1162'){$('#quest').classList.remove('on');G1300.go++;LD1162.n.go++;
  try{const nr=ldAim1162();toast(nr?`🐞 저 앞 잎 위에 무당벌레가 있어요! 약 ${Math.max(1,Math.round(nr.d))}m 앞이에요`:'🐞 낮에 숲·물가 풀밭에서 잎 위를 걷는 무당벌레를 찾아봐요',2.8);}catch(e){ldErr1162(e);}return;}
  return _go1162.apply(this,arguments);};}
{const _g1162=goals1300;goals1300=function(){const G=_g1162.apply(this,arguments);try{
  if(ldPlaceOk1162()&&!ldBonusToday1162()&&!G.some(g=>g.k==='ld1162')){const nr=ldNear1162({undone:true});if(nr&&nr.d<45){const n=ldToday1162();
    const it={k:'ld1162',t:`🐞 무당벌레 손가락 산책 ${n}/${LD_GOAL1162}`,sub:`잎 끝에 손가락을 가만히 · 무당벌레 ${ldKinds1162()}/${LDK1162.length}`,r:Math.min(0.99,n/LD_GOAL1162),rw:`🪙${LD_RW1162} ✨1`,btn:'잎 위 무당벌레 찾기',go:'ld1162'};
    let i=-1;for(const k of ['drbook1161','dr1160','slbook1159','sl1158','jgbook1157','jg1156','sabook1155','sa1154','cpbook1153','cp1152','fgbook1151','fg1150','bwbook1149','bw1148','dbbook1147','db1146','dfbook1145','df1144','wsbook1143','ws1142','pdbook1141','pd1138','atbook1137','at1135','wnbook1134','wb1133','cs1126','msh1112','pf1111','pdl1110','rbw1109']){const j=G.findIndex(g=>g.k===k);if(j>i)i=j;}G.splice(i+1,0,it);G1300.last=G;}}}catch(e){ldErr1162(e);}return G;};}
/* 점검용: 잎 끝 동그라미(+dx,dy svg 단위)의 화면 좌표 */
function ldScrT1162(dx,dy){const el=$('#ld1162p.on');if(!el)return null;const sv=el.querySelector('.sv svg');if(!sv)return null;const b=sv.getBoundingClientRect();
  return [b.left+(LD_TX1162+(dx||0))/LD_W1162*b.width,b.top+(LD_TY1162+(dy||0))/LD_H1162*b.height];}
if(window.__dbg){try{Object.defineProperties(window.__dbg,{LD1162:{get:()=>LD1162,configurable:true},LDK1162:{value:LDK1162,configurable:true},ldSpawn1162:{value:ldSpawn1162,configurable:true},ldClear1162:{value:ldClear1162,configurable:true},
  ldFrame1162:{value:ldFrame1162,configurable:true},ldN1162:{value:ldN1162,configurable:true},ldKinds1162:{value:ldKinds1162,configurable:true},ldToday1162:{value:ldToday1162,configurable:true},ldNear1162:{value:ldNear1162,configurable:true},
  ldAim1162:{value:ldAim1162,configurable:true},ldLabel1162:{value:ldLabel1162,configurable:true},ldPanel1162:{value:ldPanel1162,configurable:true},ldOpen1162:{value:ldOpen1162,configurable:true},ldDown1162:{value:ldDown1162,configurable:true},ldMove1162:{value:ldMove1162,configurable:true},
  ldUp1162:{value:ldUp1162,configurable:true},ldHint1162:{value:ldHint1162,configurable:true},ldFind1162:{value:ldFind1162,configurable:true},ldDone1162:{value:ldDone1162,configurable:true},ldTick1162:{value:ldTick1162,configurable:true},ldBugSvg1162:{value:ldBugSvg1162,configurable:true},
  ldPath1162:{value:ldPath1162,configurable:true},ldScrT1162:{value:ldScrT1162,configurable:true},ldPlacePan1162:{value:()=>ldPlacePan1162(document.querySelector('#ld1162p')),configurable:true},
  goals1162:{value:()=>goals1300(),configurable:true},goGo1162:{value:g=>goGo1300(g),configurable:true}});}catch(e){}}
