/* ================= v1.43.0 새 지역: 캐나다 로키 산맥 =================
   지웅님 피드백(통화): "맵 지역을 더 많이, 더 다양하게".
   1) 여섯 번째 지역 '캐나다 로키 산맥'. 북쪽·서쪽으로 눈 덮인 봉우리, 옥빛 호수와 개울, 가문비나무 숲, 루핀·분홍바늘꽃 들판.
   2) 새 친구 13종(그림): 회색곰★4 · 흰큰뿔양★3 · 비버★2 · 회색늑대★3 · 엘크★2 · 회색마멋★1 · 아메리카붉은다람쥐★1
      · 숲개구리★1 · 캐나다호랑나비★1 · 무지개송어★2 · 홍연어★3 · 스텔러어치★1(새총) · 큰회색올빼미★4(밤, 새총).
   3) 가문비나무는 원뿔 잎이 층층이 쌓인 모양, 높은 곳 나무엔 눈이 살짝. 흔들면 잎이 흔들려요(v1.37 흔들림 그대로).
   4) 베이스캠프: 빨간 텐트 + 통나무 오두막(벽에 부딪혀요). 레인저 '메이 레인저', 낚시 안내인 '톰 아저씨'.
   5) 작은 구역 2곳: '옥빛 빙하 호수'(연어·송어·비버), '고산 초원'(흰큰뿔양·마멋·회색곰).
   저장: 새 칸 없음(지역 기록·도감은 기존 칸, 저장 v13 그대로). */
const RK143={trees:0,snow:0,peaks:0,cabin:0,err:null};
function err143(e){if(!RK143.err){RK143.err=String(e&&e.stack||e).slice(0,1200);console.warn('v143',e);}}
Object.assign(FIELD_ART,{grizzly:1.747,dallsheep:1.316,beaver:2.349,graywolf:1.889,elk:1.369,marmot:1.932,amredsq:2.56,stellerjay:1.476,greatgrayowl:1.889,woodfrog:0.702,tigerswallow:1.484,trout:0.368,sockeye:0.368});
for(const id of['grizzly','dallsheep','beaver','graywolf','elk','marmot','amredsq'])FA_SIDE.add(id);
Object.assign(ART_ASP,{'rockies/flower_a':1.28,'rockies/flower_b':1.085,'rockies/key_main':1.778,'rockies/plant_bush':1.034,'rockies/plant_pond':1.407,'rockies/plant_reeds':1.277,'rockies/plant_scatter':1.407,'rockies/rock':1.344,'rockies/sky_day':2.999,'rockies/sky_night':2.999,'rockies/tex_dirt':1.0,'rockies/tex_grass':1.0,'rockies/tex_riverbed':1.0,'rockies/tree_a':0.535,'rockies/tree_b':0.461,'rockies/tree_bank':1.074,'rockies/tree_c':0.688,'rockies/wind_a':2.306,'rockies/wind_b':1.128,'rockies/wind_c':0.812});

/* 가문비나무 숲: 원뿔 잎 4층 + 줄기, 높은 곳은 눈 모자 */
function rkTrees143(){
  const tr=W.trees;RK143.trees=0;RK143.snow=0;
  try{
    const bad=(x,z)=>isWater(x,z)||nearWater(x,z)<2.6||pathDist(x,z)<2.8||(AIR&&Math.hypot(x-AIR.x,z-AIR.z)<20)||(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<12)||Math.hypot(x-REG.spawn[0],z-REG.spawn[1])<8||heightAt(x,z)>7.4;
    for(let i=0;i<14000&&tr.length<150;i++){const x=R(-88,88),z=R(-88,88);if(bad(x,z))continue;
      const edge=Math.max(Math.abs(x),Math.abs(z)),w=(z<-18?0.95:0.42)+(x<-30?0.3:0)+(edge>62?0.35:0);if(Math.random()>w)continue;
      if(!farFrom(x,z,tr,3.2))continue;const s=R(0.8,1.35);
      tr.push({x,z,y:heightAt(x,z),s,H:R(0.9,1.4)*s,Hc:R(5,6.5)*s,kind:'spruce',rb:0.22*s,rt:0.08,sap:false,tx:0,tz:0});}
    const sp=tr.filter(o=>o.kind==='spruce');RK143.trees=sp.length;if(!sp.length)return;
    const m=new T.Matrix4(),c=new T.Color();
    const trunk=IM(new T.CylinderGeometry(0.55,1,1,7).translate(0,0.5,0),detail(new T.MeshLambertMaterial(),{bark:1}),sp.length);
    const cg=new T.ConeGeometry(1,1,9,1).translate(0,0.5,0);{const p=cg.attributes.position,cc=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=0.62+0.5*(p.getY(i));cc[i*3]=k*0.92;cc[i*3+1]=k;cc[i*3+2]=k*0.94;}cg.setAttribute('color',new T.BufferAttribute(cc,3));}
    const L=4,leaf=IM(cg,new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:4}),sp.length*L);
    const snowy=sp.filter(o=>o.y>4.2||Math.random()<0.12);RK143.snow=snowy.length;
    const snow=snowy.length?IM(new T.ConeGeometry(1,1,9,1).translate(0,0.5,0),new T.MeshLambertMaterial({color:0xf4f8fc}),snowy.length):null;
    let li=0,si=0;
    sp.forEach((o,i)=>{const ry=R(0,6.28);
      m.compose(_p.set(o.x,o.y-0.1,o.z),_q.identity(),_s.set(o.rb,o.H+o.Hc*0.55,o.rb));trunk.setMatrixAt(i,m);trunk.setColorAt(i,c.set(0x5a4030));
      const hue=R(0.36,0.42),sat=R(0.3,0.48),lit=R(0.15,0.24);
      for(let j=0;j<L;j++){const y0=o.y+o.H+j*o.Hc*0.2,r=(1.85-j*0.4)*o.s*R(0.92,1.08),h=o.Hc*(j===L-1?0.42:0.36);
        _q.setFromEuler(_e.set(0,ry+j*0.7,0));m.compose(_p.set(o.x,y0,o.z),_q,_s.set(r,h,r));leaf.setMatrixAt(li,m);leaf.setColorAt(li++,c.setHSL(hue,sat,lit+j*0.02));}
      if(snow&&snowy.includes(o)){const yTop=o.y+o.H+(L-1)*o.Hc*0.2,h=o.Hc*0.42;m.compose(_p.set(o.x,yTop+h*0.52,o.z),_q.identity(),_s.set(0.5*o.s,h*0.5,0.5*o.s));snow.setMatrixAt(si++,m);}
    });
    for(const im of[trunk,leaf,snow]){if(!im)continue;im.castShadow=true;im.receiveShadow=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.instanceMatrix.needsUpdate=true;world.add(im);}
  }catch(e){err143(e);}
}
/* 통나무 오두막 */
function rkCabin143(mb,x,z,ry){
  try{const y=heightAt(x,z),cs=Math.cos(ry),sn=Math.sin(ry);const P=(lx,ly,lz)=>[x+lx*cs+lz*sn,y+ly,z-lx*sn+lz*cs];
    const W2=2.4,D2=1.9,Hw=2.1,log=0x8a5a34,dark=0x6a4426;
    // 바닥
    mb.put('flat',GEO.box,0x5a4a3a,P(0,0.1,0),[W2*2+0.3,0.3,D2*2+0.3],[0,ry,0]);
    // 통나무 벽 (가로 통나무 층)
    for(let k=0;k<6;k++){const ly=0.35+k*0.32,cl=k%2?log:dark;
      mb.put('flat',GEO.box,cl,P(0,ly,-D2),[W2*2+0.35,0.3,0.3],[0,ry,0]);
      mb.put('flat',GEO.box,cl,P(-W2,ly,0),[0.3,0.3,D2*2+0.35],[0,ry,0]);mb.put('flat',GEO.box,cl,P(W2,ly,0),[0.3,0.3,D2*2+0.35],[0,ry,0]);
      if(ly<1.6){mb.put('flat',GEO.box,cl,P(-W2*0.62,ly,D2),[W2*0.76,0.3,0.3],[0,ry,0]);mb.put('flat',GEO.box,cl,P(W2*0.62,ly,D2),[W2*0.76,0.3,0.3],[0,ry,0]);}
      else mb.put('flat',GEO.box,cl,P(0,ly,D2),[W2*2+0.35,0.3,0.3],[0,ry,0]);}
    // 문과 창문
    mb.put('flat',GEO.box,0x4a2e1a,P(0,0.95,D2+0.02),[0.95,1.6,0.08],[0,ry,0]);
    mb.put('emit',GEO.box,0xffe0a0,P(-W2*0.62,1.25,D2+0.17),[0.6,0.45,0.04],[0,ry,0]);mb.put('emit',GEO.box,0xffe0a0,P(W2*0.62,1.25,D2+0.17),[0.6,0.45,0.04],[0,ry,0]);
    // 박공 지붕 (양쪽 경사판) + 눈
    const rh=1.25,rl=Math.hypot(D2+0.5,rh),ang=Math.atan2(rh,D2+0.5);
    for(const sd of[-1,1]){mb.put('flat',GEO.box,0x3a3a42,P(0,Hw+rh/2,sd*(D2+0.5)/2),[W2*2+0.9,0.16,rl],[sd*ang,ry,0]);
      mb.put('flat',GEO.box,0xf2f6fa,P(0,Hw+rh/2+0.1,sd*(D2+0.5)/2),[W2*2+0.7,0.06,rl*0.9],[sd*ang,ry,0]);}
    // 굴뚝
    mb.put('flat',GEO.box,0x7a7a78,P(W2*0.55,Hw+1.1,-0.5),[0.45,1.5,0.45],[0,ry,0]);
    RK143.cabin++;
  }catch(e){err143(e);}
}
/* 먼 산봉우리: 회색 원뿔 + 흰 눈 모자 */
function rkPeaks143(mb){
  try{let n=0;for(let i=0;i<26;i++){const a=i/26*6.283+R(-0.08,0.08);const north=Math.sin(a)<0.3;// 북·서쪽이 더 높아요
    const r=R(125,172),hh=north?R(48,86):R(28,50),rr=hh*R(0.75,1.05),px=Math.cos(a)*r,pz=Math.sin(a)*r;
    if(pz>0&&px>0&&Math.random()<0.4)continue;
    mb.put('flat',new T.ConeGeometry(1,1,7),new T.Color().setHSL(R(0.55,0.6),R(0.06,0.12),R(0.42,0.52)),[px,hh/2-6,pz],[rr,hh,rr],[0,R(0,3),0]);
    const ch=hh*0.34;mb.put('flat',new T.ConeGeometry(1,1,7),0xf4f8fc,[px,hh-6-ch/2+0.6,pz],[rr*0.36,ch,rr*0.36],[0,R(0,3),0]);n++;}
    RK143.peaks=n;}catch(e){err143(e);}
}
/* 작은 구역 */
ZONES19.rockies=[{gates:[{to:1,x:-50,z:72},{to:2,x:72,z:-10}]},
  {n:'옥빛 빙하 호수',d:'빙하가 녹아 생긴 옥빛 호수. 연어와 송어, 비버 댐이 있어요',ox:-140,oz:150,river:{a:8,b:4,c:-20,f1:22,f2:8,ph:1.6,w:3},pond:{x:-6,z:-10,r:22},camp:[44,40],air:[48,-48],
    hills:[[-56,20,18,4],[52,-30,16,3.5],[30,60,12,2.5]],boost:{sockeye:3,trout:2.5,beaver:3,woodfrog:2,elk:1.6,tigerswallow:1.5},rare:1.3,
    secrets:[[-40,-48,'빙하 동굴'],[46,6,'비버 댐']],gates:[{to:0,x:-50,z:-72}]},
  {n:'고산 초원',d:'봉우리 아래 펼쳐진 높은 풀밭. 흰큰뿔양과 마멋, 회색곰의 땅',ox:150,oz:-30,river:null,pond:{x:-30,z:40,r:9},camp:[20,40],air:[-46,52],
    hills:[[30,-20,18,5],[-20,-40,16,4.5],[50,30,12,3],[-50,10,12,3.5]],boost:{dallsheep:3,marmot:2.5,grizzly:2.5,greatgrayowl:2.5,graywolf:2,tigerswallow:1.6},rare:1.3,
    secrets:[[10,-60,'만년설 빙하'],[56,-50,'마멋 망루 바위']],gates:[{to:0,x:-72,z:-10}]}];
/* 캠프 사람들 */
{const add=[
  {id:'rkranger',reg:'rockies',hk:'camp',name:'메이 레인저',job:'국립공원 레인저',em:'🏔️',lk:{skin:0xe8c0a0,shirt:0x4a6a3a,pants:0x5a4a3a,hair:0x8a4a2a,h:1.7,hat:'safari'},
    when:(n,r)=>n||r?'in':'yard',where:'로키 베이스캠프 · 낮엔 마당, 밤·비엔 오두막 안',
    hi:['어서 와! 로키 산맥에 온 걸 환영해.','공기가 차갑지? 겉옷 꼭 챙겨.'],
    tip:['회색곰을 만나면 뛰지 말고 천천히 뒤로 물러나.','흰큰뿔양은 바위가 많은 높은 곳을 좋아해.','큰회색올빼미는 밤에 숲 가장자리를 날아다녀.'],
    req:[{pool:['marmot','amredsq'],n:1,say:'겨울잠 준비하는 친구들을 조사 중이야. 마멋이나 붉은다람쥐 한 마리!',rw:{c:240,p:2}},{pool:['elk','dallsheep'],n:1,say:'뿔이 멋진 친구를 기록하고 싶어. 엘크나 흰큰뿔양을 보여 줘!',rw:{c:380,s:6,hint:1}}]},
  {id:'rkfisher',reg:'rockies',hk:'camp',name:'톰 아저씨',job:'낚시 안내인',em:'🎣',lk:{skin:0xf0c8a8,shirt:0xb0302a,pants:0x3a3a4a,hair:0xd8d8d0,h:1.8,hat:'beanie'},
    when:(n,r)=>n||WX.id==='storm'?null:'yard',where:'로키 베이스캠프 마당 · 낮에만',
    hi:['허허, 오늘 물이 참 맑구나.','연어가 올라올 때가 됐는데 말이야.'],
    tip:['무지개송어는 물살이 느린 곳에서 쉬어.','홍연어는 개울을 거슬러 올라와. 물살 센 곳을 잘 봐.','비버 댐 근처엔 숲개구리도 많단다.'],
    req:[{pool:['trout'],n:1,say:'무지개송어 무늬를 손녀에게 보여 주고 싶구나. 한 마리 부탁해!',rw:{c:260,p:2}},{pool:['sockeye'],n:1,say:'빨갛게 변한 홍연어를 한 번 보고 싶어.',rw:{c:420,s:6,hint:1}}]}];
  for(const d of add){if(!NPC_BY[d.id]){NPCS.push(d);NPC_BY[d.id]=d;}}}
if(window.__dbg)Object.assign(window.__dbg,{RK143});
