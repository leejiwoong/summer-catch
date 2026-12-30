/* ================= v1.176 생물 3D (C2~, next에 쌓는 중, 릴리즈 전) =================
   v1.175.0 뒤에 next에 쌓는 생물 변경이에요(DESIGN 30장 C2~). 기존 함수를 감싸고, 실패하면 원래 모습으로 돌아가요.
   tools/v11752.js(v1.175.0으로 나감)는 고치지 않아요. */
const CR1199={err:null};
function crErr1199(e){if(!CR1199.err)CR1199.err=String(e&&e.stack||e).slice(0,600);console.warn('cr1199',e);}

/* 1) C2 새 그림 비율 (DESIGN 30장)
   전: 새 79종 가운데 처음 21종만 그림 비율(B15_ASP: [옆모습 가로/세로, 위에서 본 그림 가로/세로])이 적혀 있었어요.
       나머지 58종(로키·북극·갈라파고스·…·제주 새)은 기본값 [1.4, 1.5]로 판을 만들어, 그림이 늘어나거나 눌려 보였어요.
       예: 케아·투라코·케찰·회색앵무(옆모습 3.1:1 그림)는 위아래로 2.2배 늘어나 뚱뚱하게, 두루미·큰왜가리(0.81:1)는
       눌려 다리가 짧게, 박쥐(0.47:1)는 3분의 1로 눌렸어요. 나는 모습도 뇌조·흰멧새·되새류는 몸이 25~33% 길쭉했어요.
   후: 58종의 실제 그림 비율을 표에 넣어요(그림 파일을 재서 적은 값). 판 폭(몸길이·날개 폭)은 그대로, 높이만 그림에 맞춰요.
       표에 없는 새가 새로 생겨도, 그림을 읽은 뒤 비율이 3% 넘게 다르면 판 높이를 그림에 맞춰 고쳐요(0.5초마다 한 번 확인).
   끄기(전후 비교용): __dbg.BA1199.set(false) → 새로 만드는 새부터 예전 기본값. 점검: __dbg.baAudit1199(). */
const BA1199={on:true,added:[],fixed:0,pend:[],t:null,tbl:{stellerjay:[1.753,1.476],greatgrayowl:[1.022,1.889],ptarmigan:[1.26,2.236],snowbunting:[1.404,2.04],snowyowl:[1.022,1.889],booby:[0.811,1.538],finch:[1.4,2.098],amflamingo:[0.738,1.51],frigate:[1.33,1.835],galhawk:[1.33,1.835],fody:[2.008,1.467],fisheagle:[1.33,1.835],hornbill:[1.58,1.493],spoonbill:[0.811,1.538],oystercatcher:[1.753,1.476],bkgull:[1.373,1.538],demoiselle:[0.811,1.538],goldeagle:[1.33,1.835],fishowl:[1.022,1.889],tancho:[0.811,1.538],shimaenaga:[1.392,2.056],seaeagle:[1.33,1.835],elegantpitta:[1.434,1.528],collaredkf:[1.434,1.528],flyingfox:[0.463,2.048],karearea:[1.373,1.641],kea:[3.103,1.471],morepork:[1.022,1.889],tui:[1.662,1.493],fantail:[1.753,1.476],condor:[1.29,2.056],caracara:[1.33,1.835],burowl:[1.022,1.889],chflamingo:[0.738,1.51],hawaiihawk:[1.33,1.835],pueo:[1.022,1.889],iiwi:[1.662,1.493],hoarybat:[0.469,2.048],hawaiistilt:[0.811,1.538],greyparrot:[3.103,1.471],turaco:[3.103,1.471],congopeafowl:[1.753,1.476],quetzal:[3.103,1.471],motmot:[1.434,1.528],sabrewing:[1.662,1.493],peacock:[1.753,1.476],parakeet:[3.103,1.471],lammer:[1.33,1.835],chough:[1.753,1.476],goldpheas:[1.753,1.476],bluemag:[1.753,1.476],roseate:[0.811,1.538],gbheron:[0.811,1.538],osprey:[1.373,1.641],pitta:[1.434,1.528],jflycatcher:[1.753,1.476],peregrine:[1.373,1.641],jbat:[0.469,2.048]}};
function ba1199Fill(){for(const k in BA1199.tbl)if(!(k in B15_ASP)){B15_ASP[k]=BA1199.tbl[k].slice();BA1199.added.push(k);}}
BA1199.set=function(v){BA1199.on=!!v;if(v)ba1199Fill();else{for(const k of BA1199.added)delete B15_ASP[k];BA1199.added=[];}};
try{ba1199Fill();}catch(e){crErr1199(e);}
function ba1199Img(t){const im=t&&t.image;if(!im)return 0;const w=im.naturalWidth||im.width||0,h=im.naturalHeight||im.height||0;return w>0&&h>0?w/h:0;}
function ba1199Check(){try{const L=BA1199.pend;for(let i=L.length-1;i>=0;i--){const q=L[i];q.n++;
    const M=q.M;let done=true;
    if(!q.sd){const r=ba1199Img(M.sm.map);if(r){q.sd=1;const g=M.side.geometry.parameters,ga=g.width/g.height;if(Math.abs(ga/r-1)>0.03){M.side.scale.y=ga/r;BA1199.fixed++;}}else done=false;}
    if(!q.fd){const r=ba1199Img(M.fm.map);if(r){q.fd=1;const g=M.fly.geometry.parameters,ga=g.width/g.height;if(Math.abs(ga/r-1)>0.03){M.fly.scale.z=ga/r;BA1199.fixed++;}}else done=false;}
    if(done||q.n>60)L.splice(i,1);}
  if(!L.length){clearInterval(BA1199.t);BA1199.t=null;}}catch(e){crErr1199(e);clearInterval(BA1199.t);BA1199.t=null;BA1199.pend=[];}}
{const _bm1199=b15Mesh;b15Mesh=function(sp){const M=_bm1199(sp);
  try{if(BA1199.on&&M&&M.side&&M.fly){BA1199.pend.push({M,n:0,sd:0,fd:0});if(!BA1199.t)BA1199.t=setInterval(ba1199Check,500);}}catch(e){crErr1199(e);}
  return M;};}
function baAudit1199(){const birds=SPECIES.filter(s=>s.mode==='bird'),miss=birds.filter(s=>!B15_ASP[s.id]).map(s=>s.id);
  return {err:CR1199.err,on:BA1199.on,n:birds.length,miss,added:BA1199.added.length,fixed:BA1199.fixed,pend:BA1199.pend.length};}
if(window.__dbg)Object.assign(window.__dbg,{CR1199,BA1199,baAudit1199,B15_ASP});
