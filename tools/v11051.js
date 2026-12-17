/* ================= v1.105.1 사육장 닫기 정리: ✕·뒤로 가기 어느 길로 닫아도 펼친 칸·이름 칸·친구 카드가 남지 않게 ================= */
/* ✕ 버튼(#bPetX)은 맨 처음 closePets를 바로 물고 있어서, 나중에 감싼 정리(v1.90 이름 칸·v1.92 친구 카드·v1.100 수확 줄 펼침)가 ✕로 닫을 때는 돌지 않았어요.
   그래서 다시 열면 이름 짓기 칸·친구 카드·펼친 수확 줄이 그대로 남아 있었어요. 창이 닫히는 순간(class 'on'이 빠질 때)을 지켜보고 같은 정리를 해요.
   저장은 건드리지 않아요(화면 상태만). */
const PX1051={n:0,clean:0,last:null,err:null};
function petsClean1051(){
  const did=[];
  try{
    if(typeof NM190!=='undefined'&&NM190&&(NM190.edit!=null||NM190.conf!=null||NM190.draft)){NM190.edit=null;NM190.draft='';NM190.conf=null;did.push('nm');}
    const ed=document.querySelectorAll('#pList .nmEd190');if(ed.length){ed.forEach(e=>e.remove());if(!did.includes('nm'))did.push('nm');}
    const t=document.getElementById('nmTag190');if(t&&t.classList.contains('on')){t.classList.remove('on');did.push('tag');}
    const pc=document.getElementById('pc192');
    if((pc&&pc.classList.contains('on'))||document.body.classList.contains('pc192on')){if(typeof pcClose192==='function')pcClose192();else if(pc){pc.classList.remove('on');pc.innerHTML='';document.body.classList.remove('pc192on');}did.push('pc');}
    if(typeof FM1100!=='undefined'&&FM1100&&FM1100.open){FM1100.open=false;did.push('fm');}
    const fm=document.getElementById('farm');if(fm&&fm.classList.contains('fo1100')){fm.classList.remove('fo1100');if(!did.includes('fm'))did.push('fm');}
  }catch(e){PX1051.err=PX1051.err||String(e&&e.stack||e);}
  if(did.length){PX1051.clean++;PX1051.last=did.join(',');}
  return did;
}
{const pe=document.getElementById('pets');
  if(pe){let was=pe.classList.contains('on');
    new MutationObserver(()=>{const on=pe.classList.contains('on');if(was&&!on){PX1051.n++;petsClean1051();}was=on;}).observe(pe,{attributes:true,attributeFilter:['class']});}}
if(window.__dbg){window.__dbg.PX1051=PX1051;window.__dbg.petsClean1051=petsClean1051;}
