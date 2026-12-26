/* ================= v1.172 그래픽 최종 점검 (스토어 출시 전 손질 · ROADMAP P4 M3) =================
   25개 지역을 낮·밤으로 돌아보고, 그림 1,448장을 자동으로 검사해서(빠진 그림·배경이 남은 그림·잘린 그림 0건) 어색한 곳만 고쳤어요.
   1) 활주로(25개 지역): 납작한 판 하나라서 비탈에서는 끝이 떠 보이고(사바나·로키 0.5m), 언덕에서는 땅에 묻혔어요(사막 2m, 바다 1.2m).
      → 아스팔트·흰 줄·등불·바람 자루가 땅 높이를 따라가요(propRunway, 원래 자리에서 고침).
   2) 바람에 날리는 것: 풀포기 그림이 하늘을 날아다니던 11개 지역(로키·북극·갈라파고스·갯벌·제주·에버글레이즈·쓰촨·알프스·하와이·뉴질랜드·홋카이도)
      → 그 지역의 꽃잎·씨앗 그림으로 바꾸고 수를 줄였어요(14 → 8). 사막 회전초는 하늘 대신 땅 위를 통통 굴러요(buildArtWorld·artUpdate, 원래 자리).
   3) 먼 구름띠·물안개·화산 연기(보르네오·코스타리카·콩고·하와이): 납작한 흰 공이라 원반처럼 보이던 것 → 가장자리가 부드러운 구름 그림(mist1172).
   4) 첫 실행 도우미 상자(#coach): 좁은 가로 화면(800×360 이하)에서 그물 버튼과, 세로 화면에서 탈것·가방 버튼과 겹치던 것 → 자리를 비켜요.
   5) 큰 나무 아래 잎 다발: 한국 시골 첫 화면처럼 큰 나무 밑에 서면 2~4m짜리 잎 그림이 눈높이까지 내려와 화면을 가렸어요.
      → 지역을 만든 뒤, 땅에서 2.1m 아래로 내려오는 큰 잎 그림(1.5m 이상)만 치워요(leafTrim1172). 덤불의 작은 잎은 그대로예요.
   내용·경제·저장·상품은 v1.171.0 그대로예요(저장 v14).
   시험: __dbg.gfxAudit1172() = 지금 지역의 활주로 틈·땅 밑 꼭짓점·풀포기 입자·높이 뜬 회전초·구름 그림 수. */
function gx1172(){return gx1172.s||(gx1172.s={runway:0,slope:[0,0],swap:0,roll:0,leaf:0,err:null});}
/* 큰 잎 그림(나무 잎 다발 카드)이 걷는 사람 눈높이까지 내려오면 화면을 가려요 → 땅에서 2.1m 아래로 내려오는 큰 카드만 치워요.
   count=1이면 세기만 해요(점검용). 덤불 카드는 1.5m보다 작아서 건드리지 않아요. */
function leafTrim1172(count){let n=0;
  const M=new T.Matrix4(),P=new T.Vector3(),Q=new T.Quaternion(),S=new T.Vector3();
  world.traverse(o=>{if(!o.isInstancedMesh||o.material!==leafCardMat)return;let ch=0;
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.decompose(P,Q,S);const s=S.x;if(s<1.5)continue;
      if(P.y-s*0.6<heightAt(P.x,P.z)+2.1){n++;if(!count){S.setScalar(1e-4);M.compose(P,Q,S);o.setMatrixAt(i,M);ch++;}}}
    if(ch)o.instanceMatrix.needsUpdate=true;});
  return n;}
{const _br1172=buildRegion;buildRegion=function(id,a){_br1172(id,a);const q=gx1172();try{q.leaf=leafTrim1172();}catch(e){if(!q.err)q.err=String(e&&e.stack||e).slice(0,600);}};
  try{if(typeof world!=='undefined'&&world&&world.children.length)gx1172().leaf=leafTrim1172();}catch(e){}}
function mistTex1172(smoke){const k=smoke?'s':'m';
  if(!mistTex1172[k])mistTex1172[k]=canvasTex(256,96,(g,w,h)=>{const c=smoke?'226,226,232':'248,251,250';
    for(let i=0;i<11;i++){const cx=w*(0.16+0.68*(i/10))+((i*37)%13-6),cy=h*(0.5+0.14*Math.sin(i*2.4));
      const rx=Math.min(w*(0.13+0.05*((i*7)%3)),cx-1,w-cx-1),ry=Math.min(h*(0.3+0.07*((i*5)%3)),cy-1,h-cy-1);
      g.save();g.translate(cx,cy);g.scale(1,ry/rx);const gr=g.createRadialGradient(0,0,0,0,0,rx);
      gr.addColorStop(0,`rgba(${c},.6)`);gr.addColorStop(0.55,`rgba(${c},.28)`);gr.addColorStop(1,`rgba(${c},0)`);
      g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,6.3);g.fill();g.restore();}});
  return mistTex1172[k];}
/* 먼 구름·물안개·연기 한 덩이: 늘 이쪽을 보는 부드러운 그림(밤에는 다른 그림처럼 어두워져요) */
function mist1172(x,y,z,w,h,op,smoke){
  try{const o=Math.max(0.3,Math.min(1,op||0.85)),key='mist1172'+(smoke?'s':'m')+Math.round(o*20);
    const mat=pmat(key,()=>{const m=new T.SpriteMaterial({map:mistTex1172(smoke),transparent:true,depthWrite:false,fog:true,opacity:o});ARTC.push(m);return m;});
    const sp=new T.Sprite(mat);sp.scale.set(w,h,1);sp.position.set(x,y,z);sp.userData.mist1172=1;world.add(sp);return sp;
  }catch(e){const q=gx1172();if(!q.err)q.err=String(e&&e.stack||e).slice(0,600);return null;}
}
function gfxAudit1172(){const q=gx1172(),o={reg:REG.id,runway:0,gap:0,under:0,slope:q.slope,mist:0,wind:windP.length,clump:0,roll:0,high:0,swap:q.swap,leaf:q.leaf,low:0,err:q.err};
  try{const v=new T.Vector3();
    world.traverse(m=>{
      if(m.name==='rwAsph1172'){o.runway++;m.updateWorldMatrix(true,false);const p=m.geometry.attributes.position;
        for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);const d=v.y-heightAt(v.x,v.z);o.gap=Math.max(o.gap,+Math.abs(d-0.07).toFixed(3));if(d<0)o.under++;}}
      if(m.isSprite&&m.userData.mist1172)o.mist++;});
    for(const p of windP){if(Math.abs(p.scale.x/p.scale.y-2.306)<0.02)o.clump++;
      if(p.userData.roll){o.roll++;if(p.position.y-heightAt(p.position.x,p.position.z)>1.2)o.high++;}}
    o.low=leafTrim1172(1);
  }catch(e){o.err=String(e&&e.message||e);}
  return o;}
{const st=document.createElement('style');st.id='st1172';
  st.textContent='@keyframes cpop1172{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'
   +'@keyframes cpop1172c{from{opacity:0;transform:translateX(-50%) translateY(8px)}to{opacity:1;transform:translateX(-50%)}}'
   +'body #coach{width:min(44vw,420px)}body #coach.on{animation:cpop1172c .25s ease-out}'
   +'@media (orientation:landscape) and (max-width:860px){body #coach{left:calc(162px + var(--safe-area-inset-left,env(safe-area-inset-left)));right:calc(226px + var(--safe-area-inset-right,env(safe-area-inset-right)));width:auto;transform:none}body #coach.on{animation:cpop1172 .25s ease-out}}'
   +'@media (orientation:portrait),(max-width:560px){body #coach{left:calc(12px + var(--safe-area-inset-left,env(safe-area-inset-left)));right:auto;transform:none;width:calc(100vw - 104px);max-width:440px;bottom:calc(196px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom)))}body #coach.on{animation:cpop1172 .25s ease-out}}';
  document.head.appendChild(st);}
if(window.__dbg)Object.assign(window.__dbg,{gfxAudit1172,gx1172,mist1172,leafTrim1172});
