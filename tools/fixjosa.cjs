// '이(가)·을(를)·은(는)·와(과)·(으)로' 표기를 받침에 맞는 조사로 바꿔요. 전역 함수 josa(w,받침O,받침X)를 씁니다.
const fs=require('fs');
const files=['www/index.html','tools/v15.js','tools/v16.js','tools/v17.js'];
const pairs={'이(가)':['이','가'],'을(를)':['을','를'],'은(는)':['은','는'],'와(과)':['과','와']};
let total=0;
for(const f of files){if(!fs.existsSync(f))continue;let s=fs.readFileSync(f,'utf8'),n=0;
  s=s.replace(/\$\{([^{}]{1,60})\}(이\(가\)|을\(를\)|은\(는\)|와\(과\))/g,(m,e,j)=>{n++;const[a,b]=pairs[j];return '${'+e+'}${josa('+e+",'"+a+"','"+b+"')}";});
  s=s.replace(/\$\{([^{}]{1,60})\}\(으\)로/g,(m,e)=>{n++;return '${'+e+'}${josaRo('+e+')}';});
  if(f==='www/index.html'&&!s.includes('const josa=')){const k='const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));';if(!s.includes(k))throw 'clamp anchor';
    s=s.replace(k,k+"\nconst josa=(w,a,b)=>{w=String(w||'');const k=w.charCodeAt(w.length-1)-0xac00;return k>=0&&k<11172&&k%28?a:b;};const josaRo=w=>{w=String(w||'');const k=w.charCodeAt(w.length-1)-0xac00;return k>=0&&k<11172&&k%28&&k%28!==8?'으로':'로';};");}
  fs.writeFileSync(f,s);console.log(f,n);total+=n;}
console.log('total',total);
