/* ================= v1.16 화면 버그 정리 (Q5: 이슈 #1~#4) =================
   - #1 하늘 이음새: 하늘 그림을 거울처럼 뒤집어 이어 붙이던 방식(가운데에 좌우 대칭 선이 생김)을
        같은 방향 두 장 + 가장자리 부드럽게 섞기로 바꿔요. 방향이 바뀌는 자리의 가는 선(밉맵 선)도 textureGrad로 없애요. 물에 비친 하늘도 같은 방식.
   - #2 풀 덤불 겹침: 같은 자리에 겹쳐 놓인 풀·꽃·덤불 그림(0.35m 안)을 옆으로 옮겨 깜빡임을 없애요. 개수는 그대로.
   - #3 창문 불빛: 밤 창문 빛이 창살 무늬까지 하얗게 덮던 것을 창살이 보이게 하고, 비·폭풍·안개일 때는 빛을 줄여요. 집 안 창문도 비 오면 회색 하늘빛으로.
   - #4 이름표 가림: 마을 사람 이름표·말풍선이 몸·풀·나무에 가려지지 않게 맨 앞에 그려요. 2.3m 안에서는 원래대로 가까이 이름표(화면 글자)로 바뀌어요.
   - 저장 데이터는 건드리지 않아요.
*/
const V116={sky:0,water:0,moved:0,lastMoved:0};
const PAN116=`vec3 pan116(sampler2D t,vec3 d,float v){
  vec2 q=d.xz;float l2=max(dot(q,q),1e-6);
  float ux=(q.x*dFdx(q.y)-q.y*dFdx(q.x))/l2/3.14159265,uy=(q.x*dFdy(q.y)-q.y*dFdy(q.x))/l2/3.14159265;
  vec2 gx=vec2(ux,dFdx(v)),gy=vec2(uy,dFdy(v));
  float u=atan(d.z,d.x)/3.14159265+1.0,s=fract(u),e=min(s,1.0-s),k=1.0-smoothstep(0.0,0.16,e);
  vec3 a=textureGrad(t,vec2(s,v),gx,gy).rgb,b=textureGrad(t,vec2(fract(s+0.5),v),gx,gy).rgb;
  return mix(a,b,k);}
`;
function pan116Patch(mat,dir){if(!mat||mat.userData.pan116)return 0;let fs=mat.fragmentShader;
  const a='texture2D(pan,vec2(u,v)).rgb',b='texture2D(panN,vec2(u,v)).rgb';
  if(fs.indexOf(a)<0||fs.indexOf(b)<0)return 0;
  fs=fs.split(a).join('pan116(pan,'+dir+',v)').split(b).join('pan116(panN,'+dir+',v)');
  const mi=fs.indexOf('void main');if(mi<0)return 0;fs=fs.slice(0,mi)+PAN116+fs.slice(mi);
  mat.fragmentShader=fs;mat.userData.pan116=1;mat.needsUpdate=true;return 1;}
try{V116.sky=pan116Patch(sky.material,'d');V116.water=pan116Patch(waterMat,'r');}catch(e){console.warn('v116 sky',e);}

/* ---- #2 같은 자리에 겹친 풀·꽃·덤불 옮기기 ---- */
function sprDedupe116(){let moved=0;const L=artSprites.filter(s=>s&&s.parent&&s.visible!==false);
  const near=(x,z,self)=>{for(const o of L){if(o===self)continue;if(Math.hypot(o.position.x-x,o.position.z-z)<0.35)return true;}return false;};
  for(let i=0;i<L.length;i++){const s=L[i];const p=s.position;let hit=false;
    for(let j=0;j<i;j++){const o=L[j].position;if(Math.hypot(o.x-p.x,o.z-p.z)<0.35){hit=true;break;}}
    if(!hit)continue;
    const w=Math.max(0.9,s.scale.x*0.75),h0=heightAt(p.x,p.z),dy=p.y-h0,wet=isWater(p.x,p.z);let ok=false;
    for(let k=0;k<10&&!ok;k++){const a=k*2.399+i*0.7,r=w*(1+0.25*(k%3));const nx=p.x+Math.cos(a)*r,nz=p.z+Math.sin(a)*r;
      if(isWater(nx,nz)!==wet||near(nx,nz,s))continue;
      p.x=nx;p.z=nz;if(!wet)p.y=heightAt(nx,nz)+dy;ok=true;}
    if(ok)moved++;}
  V116.lastMoved=moved;V116.moved+=moved;return moved;}
{const _br116=buildRegion;buildRegion=function(id,a){_br116(id,a);try{sprDedupe116();}catch(e){console.warn('v116 dedupe',e);}};}
try{if(artSprites.length)sprDedupe116();}catch(e){}

/* ---- #3 창문 불빛: 창살이 보이게, 비·안개면 줄이기 ---- */
const WIN116={base:new T.Color(0xffcf80),rain:new T.Color(0xb8c4d6)};
function win116(){try{const w=PM&&PM.hanji;const wet=Math.min(1,(WX.rk||0)+(npcRainy()?0.25:0)),fog=WX.id==='fog'?(WX.fk||0.6):0;
    if(w){if(w.map&&w.emissiveMap!==w.map){w.emissiveMap=w.map;w.needsUpdate=true;}
      const g=1-0.45*wet-0.25*fog;w.emissive.copy(WIN116.base).multiplyScalar(g);}
    if(HOME.on&&HOME.I&&(wet>0.05||fog>0.05)){const wm=HM.win();wm.emissive.lerp(WIN116.rain,Math.min(0.8,wet*0.8+fog*0.4)*(1-nf));}
  }catch(e){if(!V116.err){V116.err=String(e);console.warn('v116 win',e);}}}
{const _at116=applyTime;applyTime=function(){_at116();win116();};}

/* ---- #4 마을 사람 이름표: 가리지 않게, 가까이서도 보이게 ---- */
{const _nf116=npcFrame;npcFrame=function(dt){_nf116(dt);
  for(const e of NPC.list){const t=e.o&&e.o.tag;if(!t)continue;
    if(t.material.depthTest){t.material.depthTest=false;t.material.needsUpdate=true;t.renderOrder=30;if(e.o.bub){e.o.bub.material.depthTest=false;e.o.bub.material.needsUpdate=true;e.o.bub.renderOrder=31;}}}};}
if(window.__dbg)Object.assign(window.__dbg,{V116,sprDedupe116,win116,artSprites});
