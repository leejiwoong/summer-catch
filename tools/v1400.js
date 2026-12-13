/* ================= v1.40.0 하늘 드래곤: 요정 날개로 날아가 하늘에서 잡기 =================
   지웅님 피드백(통화): "신비한 세계에서 날기 그리고 드래곤 잡기".
   1) 새 신비한 친구 '하늘 드래곤'(skydragon): 하늘 마을 둘레 높은 하늘을 빙글빙글 날아요. 땅에서는 너무 높아 못 잡고, 요정 날개로 날아가 잠자리채로 잡아요.
   2) 가까이 가면 휙 달아나지만, 세 번째에는 숨을 고르며 잠깐 멈춰요(반짝반짝: 지금이 기회).
   3) 하늘 마을에 서 있는 동안은 신비한 세계 시계가 천천히 가요.
   4) 도감: 신비한 친구 8종(하늘 드래곤 그림), 미니맵에 하늘 드래곤 점, 업적 '하늘 드래곤 친구'.
   저장: 새 칸 없음(도감은 기존 save.dex, 저장 v13 그대로). */
const SKD={n:2,cx:-52,cz:-46,err:null,flees:0,tired:0,made:0};
function err140(e){if(!SKD.err){SKD.err=String(e&&e.stack||e).slice(0,600);console.warn('v140',e);}}
{const d={t:'morpho',id:'skydragon',name:'하늘 드래곤',grp:1,tier:4,n:0,model:'babydragon',c:{},zones:[],min:150,max:210,ds:.01,mx:1.2,speed:2.3,perch:0,catch:.5,fh:[0.5,1.5],food:'fruit',glow:0xc8ecff,glowS:3.4,
    fact:'아기 드래곤이 자라 구름처럼 하얀 하늘빛 비늘을 갖게 되면 하늘 마을 둘레를 날아다닌대요. 바람을 타고 빙글빙글 도는 걸 좋아해요.',hint:'신비한 세계 · 하늘 마을 둘레 높은 하늘 (요정 날개로 날아가 잠자리채)'};
  MYTH_SP.push(d);const T0=SPI[d.t];const s=Object.assign({},T0,d,{reg:'rift',time:'any',rift:1,myth:1});delete s.t;delete s.rare;delete s.idx;delete s.aggro;delete s.dmg;s._rt=0;SPI[s.id]=s;MYTH.push(s);
  FIELD_ART.skydragon=1.533;FA_SIDE.add('skydragon');
  try{regMassC.rift=[...RIFT,...MYTH].reduce((a,x)=>a+spMass(x),0);}catch(e){}
  if(ACH_BY.mythall){ACH_BY.mythall.d='신비한 친구 '+MYTH.length+'종 모두 만나기';ACH_BY.mythall.g=MYTH.length;}}
const sk140R=a=>20+4*Math.sin(a*2);
function sk140Next(c){const S=c.sk140;
  if(S.tired>0){c.target.set(c.pos.x+R(-0.35,0.35),c.pos.y+R(-0.15,0.25),c.pos.z+R(-0.35,0.35));return;}
  S.a+=S.dir*R(0.32,0.55);const r=sk140R(S.a);c.target.set(SKD.cx+Math.cos(S.a)*r,SKYV.y+2+Math.sin(S.a*1.5+c.phase)*5,SKD.cz+Math.sin(S.a)*r);}
function sk140Flee(c){const S=c.sk140;if(S.tired>0||c.stun>0)return;
  const d3=Math.hypot(c.pos.x-player.x,c.pos.z-player.z,c.pos.y-camera.position.y);if(d3>9){c.cool=0.6;return;}
  S.fl++;SKD.flees++;
  if(S.fl>=3){S.fl=0;S.tired=R(2.8,3.6);SKD.tired++;c.flee=0;c.vel.multiplyScalar(0.15);sk140Next(c);
    try{cBurst('spark',c.pos,10,1.2);}catch(e){}tip('sky140t','✨ 하늘 드래곤이 숨을 고르고 있어요! 반짝일 때 다가가서 잠자리채로 잡아요');return;}
  const ang=Math.atan2(c.pos.z-SKD.cz,c.pos.x-SKD.cx),tx=-Math.sin(ang),tz=Math.cos(ang);
  S.dir=((c.pos.x-player.x)*tx+(c.pos.z-player.z)*tz)>=0?1:-1;S.a=ang+S.dir*1.0;const r=sk140R(S.a);
  c.target.set(SKD.cx+Math.cos(S.a)*r,clamp(c.pos.y+R(-4,4),SKYV.y-6,SKYV.y+10),SKD.cz+Math.sin(S.a)*r);c.flee=1.3;c.state='fly';c.t=R(4,8);c.cool=1.2;}
{const _nf140=newFly;newFly=function(c){if(c&&c.sk140){try{sk140Next(c);return;}catch(e){err140(e);}}return _nf140(c);};}
{const _sf140=startleFly;startleFly=function(c){if(c&&c.sk140){try{sk140Flee(c);}catch(e){err140(e);}return;}return _sf140(c);};}
function sk140Make(){const sp=SPI.skydragon,a=R(0,6.283),r=sk140R(a),x=SKD.cx+Math.cos(a)*r,z=SKD.cz+Math.sin(a)*r,y=SKYV.y+R(-2,5);
  const c=mythMake(sp,{p:new T.Vector3(x,y,z)});if(!c)return null;c.sk140={a,dir:Math.random()<0.5?1:-1,fl:0,tired:0};c.pos.y=y;c.home.set(x,y,z);sk140Next(c);SKD.made++;return c;}
function sk140Manage(){if(!FAIRY.on||!SKY.isl)return;if(Math.hypot(player.x-SKD.cx,player.z-SKD.cz)>72)return;
  const sp=SPI.skydragon;let have=creatures.filter(c=>c.sp===sp&&!c.gone).length;for(;have<SKD.n;have++)sk140Make();}
{const _m140=manage;manage=function(initial){_m140(initial);try{sk140Manage();}catch(e){err140(e);}};}
/* 매 프레임: 숨 고르기 · 하늘에 머물기 · 처음 보면 알려 주기 · 하늘 마을 시계 천천히 */
function sk140Frame(dt){if(!FAIRY.on)return;
  if(SKY.stand==='isl'&&ANOM.on&&ANOM.until)ANOM.until+=dt*0.5;
  for(const c of creatures){const S=c.sk140;if(!S||c.gone)continue;
    if(S.tired>0){S.tired-=dt;S.sp=(S.sp||0)-dt;if(S.sp<=0){S.sp=0.5;try{cBurst('spark',c.pos,3,0.8);}catch(e){}}if(S.tired<=0){S.tired=0;sk140Next(c);}}
    if(c.state==='fly'&&c.stun<=0&&c.pos.y<SKYV.y-9)c.target.y=Math.max(c.target.y,SKYV.y-4);
    if(!SKD.seen&&!save.dex.skydragon&&Math.hypot(c.pos.x-player.x,c.pos.z-player.z,c.pos.y-camera.position.y)<38&&c.mesh.visible){try{if(typeof vis135==='function'&&!vis135(c))continue;}catch(e){}
      SKD.seen=1;tip('sky140a',save.sky139&&save.sky139.wing?'☁️ 하늘 드래곤이 날아요! \'날기\'로 날아가 가까이에서 잠자리채로 잡아 봐요':'☁️ 하늘 드래곤이 날아요! 하늘 마을 요정 날개 나무에서 날개를 받으면 쫓아갈 수 있어요');}}}
{const _dm140=drawMini;drawMini=function(){_dm140();if(!FAIRY.on)return;try{const Wd=mini.width,S=2.2,cx=Wd/2,lim=Wd/2-8;mctx.save();mctx.beginPath();mctx.arc(cx,cx,Wd/2,0,7);mctx.clip();
  for(const c of creatures){if(!c.sk140||c.gone)continue;let px=(c.pos.x-player.x)*S,pz=(c.pos.z-player.z)*S;if(Math.hypot(px,pz)>lim)continue;
    mctx.fillStyle=c.sk140.tired>0?'#fff27a':'#7ad0ff';mctx.strokeStyle='#fff';mctx.lineWidth=1.5;mctx.beginPath();mctx.arc(cx+px,cx+pz,4,0,7);mctx.fill();mctx.stroke();}mctx.restore();}catch(e){}};}
{const _rr140=renderer.render.bind(renderer);let t140=performance.now();renderer.render=function(s,c){if(s===scene&&c===camera){const t=performance.now(),dt=Math.min(0.5,(t-t140)/1000);t140=t;
  try{sk140Frame(dt);}catch(e){err140(e);}}return _rr140(s,c);};}
A13('skyd1',3,'하늘 드래곤 친구','요정 날개로 날아가 하늘 드래곤 잡기',()=>save.dex.skydragon?1:0,1,{c:600,s:15});
if(window.__dbg)Object.assign(window.__dbg,{SKD,sk140Make,sk140Next,sk140Flee});
