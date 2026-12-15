/* ================= v1.76.0 앱 가볍게 5단계: 들판 그림이 도감 그림과 똑같으면 한 장만 (Q4) =================
   물속·깊은 바다·신비한 세계·뉴질랜드 친구 63종은 들판(3D 화면) 그림 art/<지역>/field/<id>.webp 와
   도감 그림 art/<지역>/sp/<id>.webp 가 바이트까지 같은 복사본이었어요(1.34MB).
   1) tools/artdedupe.cjs --apply 가 이제 field 그림도 살펴서, sp와 같은 field 그림을 지우고 <head> ART_ALIAS 표에
      'deep/field/discus' → 'deep/sp/discus' 처럼 적어요. 3D 들판 그림(TextureLoader)과 new Image()는
      v1.71의 src 가로채기로 표를 거쳐 열려요.
   2) thumb()(도감 그림이 안 열릴 때 대신 쓰는 들판 그림 주소)도 표를 거친 주소를 돌려줘요(innerHTML에 넣어도 안전).
   3) 안전망: 표에 있는 옛 주소가 HTML 글로 들어와 못 열리면(error) 그 자리에서 남은 그림 주소로 다시 열어요.
   4) __dbg.art1760(): 들판 별칭 수·thumb 주소 점검·실제로 열리는지(스모크 1부).
   그림 모양·크기는 그대로(같은 파일)이고, 저장 데이터는 바뀌지 않아요.                                              */
const ART1760={fixed:0,err:null};
(function(){
  try{
    const al=u=>(typeof u==='string'&&typeof window.artAlias==='function')?window.artAlias(u):u;
    const _th1760=thumb;
    thumb=function(sp){return al(_th1760.apply(this,arguments));};
    window.__th=id=>thumb(SPI[id]);
    document.addEventListener('error',e=>{try{const t=e.target;if(!t||t.tagName!=='IMG'||t._fix1760)return;
      const raw=t.getAttribute('src')||'',f=al(raw);if(f&&f!==raw){t._fix1760=1;ART1760.fixed++;t.src=f;}}catch(_){}},true);
  }catch(e){ART1760.err=String(e&&e.message||e);console.warn('art1760',e);}
})();
function art1760(){
  const A=window.ART_ALIAS||{},keys=Object.keys(A).filter(k=>k.split('/')[1]==='field');
  const thumbBad=[];let thumbN=0;
  for(const sp of Object.values(SPI)){try{const k=fieldKey(sp,false);if(!FIELD_ART[k])continue;
    const u=thumb(sp);thumbN++;const m=typeof u==='string'&&u.match(/art\/([^?#]+)\.webp/);if(m&&A[m[1]])thumbBad.push(sp.id);}catch(e){thumbBad.push(sp&&sp.id+':'+e.message);}}
  const one=k=>new Promise(res=>{const im=new Image();im.onload=()=>res(im.naturalWidth>0&&im.src.includes('art/'+A[k]+'.webp'));im.onerror=()=>res(false);im.src='art/'+k+'.webp';});
  // 3D 들판 그림(TextureLoader)도 같은 길로 열리는지: 별칭 하나를 실제 텍스처로
  const tex=k=>new Promise(res=>{try{texL.load('art/'+k+'.webp',t=>res(!!(t.image&&t.image.naturalWidth>0&&String(t.image.src).includes('art/'+A[k]+'.webp'))),undefined,()=>res(false));}catch(e){res(false);}});
  return Promise.all(keys.map(k=>one(k).then(ok=>ok?null:k))).then(async b=>({
    fieldAlias:keys.length,thumbN,thumbBad,loadBad:b.filter(Boolean),tex:keys.length?await tex(keys[0]):null,fixed:ART1760.fixed,err:ART1760.err}));
}
try{Object.defineProperties(window.__dbg,{art1760:{value:art1760,configurable:true},ART1760:{get:()=>ART1760,configurable:true}});}catch(e){ART1760.err=String(e);}
