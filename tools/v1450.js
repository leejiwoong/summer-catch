/* ================= v1.45.0 지역마다 다른 자연 소리 =================
   로드맵 D4(소리): 지역별 배경 소리. 모두 기기 안에서 만든 소리(파일 없음), '자연 소리' 설정을 끄면 같이 꺼져요.
   한국 시골: 꿩·뻐꾸기(낮), 소쩍새(밤) / 아마존: 열대 새 휘파람(낮), 청개구리 합창(밤)
   사막: 모래 바람(낮), 코요테 울음(밤) / 사바나: 바람·비둘기(낮), 하이에나(밤) / 아웃백: 쿠카부라 웃음(낮), 개구리(밤)
   로키: 가문비 숲 바람·엘크 울음(낮), 늑대·아비새(밤) / 신비한 세계: 요정 방울 / 하늘 마을: 풍경 소리 / 깊은 바다: 벨루가 노래
   저장: 새 칸 없음(저장 v13 그대로). */
const AMB145={n:0,last:null,t:6,err:null,cnt:{}};
function err145(e){if(!AMB145.err){AMB145.err=String(e&&e.stack||e).slice(0,800);console.warn('v145',e);}}
/* 한 목소리: 주파수 점들을 따라 미끄러지고, 떨림·필터·좌우 위치를 줄 수 있어요. 자연 소리 묶음(ambG)으로 나가요. */
function v145(pts,dur,o){if(!AC||!soundOn)return false;o=o||{};const t=AC.currentTime+(o.t0||0),out=ambG||master;
  const osc=AC.createOscillator(),g=AC.createGain();osc.type=o.type||'sine';
  pts.forEach((f,i)=>{const tt=t+dur*i/Math.max(1,pts.length-1);if(i===0)osc.frequency.setValueAtTime(f,tt);else osc.frequency.linearRampToValueAtTime(f,tt);});
  let node=osc;if(o.lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;node.connect(f);node=f;}
  if(o.bp){const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=o.bp;f.Q.value=o.q||2;node.connect(f);node=f;}
  const v=o.v||0.03,a=o.a||0.03;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,dur-(o.r||0.15)));g.gain.linearRampToValueAtTime(0.0001,t+dur);
  node.connect(g);let last=g;if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=o.pan||0;g.connect(p);last=p;}last.connect(out);
  if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vib[0];lg.gain.value=o.vib[1];l.connect(lg).connect(osc.frequency);l.start(t);l.stop(t+dur+0.05);}
  osc.start(t);osc.stop(t+dur+0.05);return true;}
/* 바람: 걸러 낸 잡음이 천천히 커졌다 작아져요 */
function w145(dur,f1,f2,v,pan,t0){if(!AC||!soundOn||!AC.noiseBuf)return false;const t=AC.currentTime+(t0||0),s=AC.createBufferSource();s.buffer=AC.noiseBuf;s.loop=true;
  const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=0.8;f.frequency.setValueAtTime(f1,t);f.frequency.linearRampToValueAtTime(f2,t+dur*0.5);f.frequency.linearRampToValueAtTime(f1,t+dur);
  const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+dur*0.45);g.gain.linearRampToValueAtTime(0.0001,t+dur);
  s.connect(f).connect(g);let last=g;if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan||0;g.connect(p);last=p;}last.connect(ambG||master);s.start(t);s.stop(t+dur+0.05);return true;}
const P145=()=>R(-0.8,0.8),D145=()=>R(0.45,1);
/* 소리 목록 */
const S145={
  pheasant:()=>{const p=P145(),k=D145();v145([1300,1100],0.16,{v:0.028*k,pan:p,type:'triangle',bp:1300,q:3});v145([1350,1050],0.18,{v:0.03*k,pan:p,type:'triangle',bp:1300,q:3,t0:0.2});return true;},
  cuckoo:()=>{const p=P145(),k=D145();for(let i=0;i<2;i++){v145([700,690],0.22,{v:0.03*k,pan:p,t0:i*0.9});v145([560,550],0.3,{v:0.03*k,pan:p,t0:i*0.9+0.28});}return true;},
  scops:()=>{const p=P145(),k=D145();for(let i=0;i<3;i++)v145([620,640,600],0.32,{v:0.022*k,pan:p,t0:i*1.6,vib:[6,6]});return true;},
  tropic:()=>{const p=P145(),k=D145(),b=R(2200,2900);for(let i=0;i<3;i++)v145([b,b*0.62],0.3,{v:0.022*k,pan:p,t0:i*0.38});return true;},
  treefrog:()=>{const p=P145(),k=D145(),f=R(1500,2100);for(let j=0;j<3;j++)for(let i=0;i<5;i++)v145([f,f*0.92],0.035,{v:0.018*k,pan:p,type:'triangle',t0:j*0.7+i*0.05,a:0.005,r:0.02});return true;},
  sandwind:()=>w145(R(3,5),300,R(700,1000),0.05*D145(),P145()),
  coyote:()=>{const p=P145(),k=D145();v145([450,720,760,700,520],2.2,{v:0.028*k,pan:p,vib:[5,9],lp:1800,a:0.3,r:0.6});v145([620,820,800,600],1.4,{v:0.016*k,pan:-p*0.5,vib:[6,8],lp:1800,t0:1.6,a:0.2,r:0.5});return true;},
  dove:()=>{const p=P145(),k=D145();[0,0.5,0.85].forEach((t0,i)=>v145(i?[520,470]:[480,560,470],i?0.28:0.42,{v:0.026*k,pan:p,t0,lp:900}));return true;},
  hyena:()=>{const p=P145(),k=D145();for(let i=0;i<2;i++)v145([320,950],0.75,{v:0.026*k,pan:p,t0:i*1.2,lp:2200,a:0.1,r:0.25});return true;},
  kooka:()=>{const p=P145(),k=D145();for(let i=0;i<14;i++){const u=i/13,f=900+700*Math.sin(u*Math.PI);v145([f,f*1.15,f*0.95],0.08,{v:0.022*k,pan:p,type:'triangle',bp:f,q:1.5,t0:i*0.11,a:0.01,r:0.03});}return true;},
  frogs:()=>{const p=P145(),k=D145();for(let i=0;i<4;i++)v145([380,300],0.12,{v:0.022*k,pan:p,type:'triangle',lp:900,t0:i*0.32,a:0.01,r:0.05});return true;},
  forestwind:()=>w145(R(4,6),500,R(1100,1500),0.04*D145(),P145()),
  elk:()=>{const p=P145(),k=D145();v145([240,180],0.25,{v:0.02*k,pan:p,type:'triangle',lp:700});v145([800,1750,1950,1500],1.5,{v:0.026*k,pan:p,t0:0.3,vib:[7,12],a:0.15,r:0.4});v145([220,170],0.2,{v:0.02*k,pan:p,type:'triangle',lp:700,t0:1.9});return true;},
  wolf:()=>{const p=P145(),k=D145();v145([380,600,640,620,430],2.6,{v:0.028*k,pan:p,vib:[4.5,7],lp:1600,a:0.35,r:0.7});return true;},
  loon:()=>{const p=P145(),k=D145();v145([600,950,900,1150,900],2.4,{v:0.024*k,pan:p,vib:[5,10],lp:2400,a:0.3,r:0.6});return true;},
  fairy:()=>{const p=P145(),N=[1568,1760,2093,2349,2637,3136],n=3+((Math.random()*3)|0);for(let i=0;i<n;i++){const f=N[(Math.random()*N.length)|0];v145([f,f],1.1,{v:0.014,pan:p,t0:i*0.14,a:0.005,r:1.0});v145([f*2,f*2],0.5,{v:0.004,pan:p,t0:i*0.14,a:0.005,r:0.45});}return true;},
  chime:()=>{const p=P145(),N=[1046,1175,1397,1568,1760];for(let i=0;i<4;i++){const f=N[(Math.random()*N.length)|0];v145([f,f],1.6,{v:0.012,pan:p,t0:i*R(0.15,0.35),a:0.005,r:1.5});}w145(2.5,600,1200,0.018,p);return true;},
  beluga:()=>{const p=P145(),k=D145();for(let i=0;i<4;i++){const b=R(1200,2600);v145([b,b*R(1.2,1.6),b*0.9],R(0.15,0.35),{v:0.018*k,pan:p,t0:i*R(0.25,0.45),a:0.02,r:0.08});}return true;},
  surf:()=>{const p=P145(),k=D145();w145(R(3.5,5),200,R(500,800),0.055*k,p);w145(R(2.5,3.5),400,R(1200,1800),0.025*k,-p*0.6,R(0.8,1.4));return true;},
  sealion:()=>{const p=P145(),k=D145(),n=2+((Math.random()*3)|0);for(let i=0;i<n;i++)v145([300,420,260],0.35,{v:0.026*k,pan:p,type:'sawtooth',lp:1100,t0:i*R(0.45,0.7),a:0.03,r:0.12});return true;},
  booby:()=>{const p=P145(),k=D145();for(let i=0;i<3;i++)v145([1800,1500],0.18,{v:0.018*k,pan:p,t0:i*0.32,a:0.01,r:0.06});return true;},
  lemur:()=>{const p=P145(),k=D145(),n=3+((Math.random()*3)|0);for(let i=0;i<n;i++)v145([900,1300,1100],0.28,{v:0.02*k,pan:p,type:'triangle',lp:2200,t0:i*R(0.22,0.35),a:0.02,r:0.1});return true;},
  gibbon:()=>{const p=P145(),k=D145();for(let i=0;i<4;i++)v145([500+i*60,1100+i*80,700],0.5,{v:0.022*k,pan:p,lp:2400,t0:i*0.55,a:0.05,r:0.15});return true;},
  cicada:()=>{const p=P145(),k=D145(),f=R(3800,4600);for(let i=0;i<24;i++)v145([f,f*1.02],0.05,{v:0.009*k,pan:p,type:'sawtooth',lp:6000,t0:i*0.07,a:0.004,r:0.02});return true;},
  rainfrog:()=>{const p=P145(),k=D145(),f=R(900,1300);for(let i=0;i<6;i++)v145([f,f*1.1],0.06,{v:0.016*k,pan:p,type:'triangle',t0:i*0.18,a:0.005,r:0.03});return true;}};
/* 지역·낮밤별 목록: [소리, 다음까지 최소, 최대 초] */
const T145={
  korea:{d:[['pheasant',14,28],['cuckoo',18,34]],n:[['scops',16,30]]},
  jungle:{d:[['tropic',7,14]],n:[['treefrog',6,12]]},
  desert:{d:[['sandwind',10,20]],n:[['coyote',22,40],['sandwind',14,26]]},
  savanna:{d:[['dove',12,24],['sandwind',16,30]],n:[['hyena',22,40]]},
  outback:{d:[['kooka',16,30]],n:[['frogs',8,16]]},
  rockies:{d:[['forestwind',9,18],['elk',26,46]],n:[['wolf',22,40],['loon',20,36]]},
  arctic:{d:[['sandwind',10,20],['beluga',30,50]],n:[['wolf',26,44],['loon',22,40]]},
  galapagos:{d:[['surf',8,16],['sealion',20,38],['booby',18,34]],n:[['surf',9,18],['sealion',26,44]]},
  madagascar:{d:[['lemur',14,28],['dove',18,34],['forestwind',14,26]],n:[['rainfrog',7,14],['scops',20,36]]},
  borneo:{d:[['gibbon',16,30],['tropic',9,18],['cicada',12,24]],n:[['treefrog',6,12],['cicada',16,30]]},
  fairy:{d:[['fairy',5,10]],n:[['fairy',6,12]]},
  sky:{d:[['chime',6,12]],n:[['chime',7,14]]},
  sea:{d:[['beluga',7,14]],n:[['beluga',7,14]]}};
function amb145Where(){if(typeof SEA!=='undefined'&&SEA.on)return 'sea';
  if(typeof ANOM!=='undefined'&&ANOM.on){if(typeof SKYV!=='undefined'&&camera.position.y>SKYV.y-6&&Math.hypot(camera.position.x-SKYV.x,camera.position.z-SKYV.z)<SKYV.r+25)return 'sky';return 'fairy';}
  return REG&&REG.id;}
function amb145Pick(where,night){const T=T145[where];if(!T)return null;const L=night?T.n:T.d;if(!L||!L.length)return null;return L[(Math.random()*L.length)|0];}
function amb145Play(k){const f=S145[k];if(!f)return false;try{const ok=f();if(ok){AMB145.n++;AMB145.last=k;AMB145.cnt[k]=(AMB145.cnt[k]||0)+1;}return !!ok;}catch(e){err145(e);return false;}}
function amb145Frame(dt){if(!AC||!soundOn||!UXS.amb||!started||cine||paused())return;if(typeof HOME!=='undefined'&&HOME.on)return;if(typeof SW!=='undefined'&&SW.under&&!(typeof SEA!=='undefined'&&SEA.on))return;
  if(typeof WX!=='undefined'&&WX.id==='storm')return;
  AMB145.t-=dt;if(AMB145.t>0)return;const w=amb145Where(),it=amb145Pick(w,nf>0.5);if(!it){AMB145.t=10;return;}
  amb145Play(it[0]);AMB145.t=R(it[1],it[2]);}
{const _ux145=uxFrame;uxFrame=function(dt){_ux145(dt);try{amb145Frame(dt);}catch(e){err145(e);}};}
if(window.__dbg)Object.assign(window.__dbg,{AMB145,S145,T145,amb145Play,amb145Pick,amb145Where});
