// v1.6 그래픽 블록을 메인 루프 앞에 넣거나(처음) 교체(다시)합니다. 사용: node tools/inject16.cjs [검사용 mjs 출력 경로]
const fs=require('fs'),path=require('path');
const F=path.join(__dirname,'..','www','index.html');
let s=fs.readFileSync(F,'utf8');
const code=fs.readFileSync(path.join(__dirname,'v16.js'),'utf8').replace(/\r\n/g,'\n');
const MARK='\n/* ================= 메인 루프';
const START='/* ================= v1.6 그래픽';
const mi=s.indexOf(MARK);if(mi<0)throw new Error('main loop marker not found');
const si=s.indexOf(START);
if(si>=0&&si<mi){s=s.slice(0,si)+code.trimEnd()+'\n'+s.slice(mi+1);}
else{s=s.slice(0,mi)+'\n'+code.trimEnd()+s.slice(mi);}
fs.writeFileSync(F,s);
if(process.argv[2]){const a=s.indexOf('<script type="module">'),b=s.indexOf('</script>',a);fs.writeFileSync(process.argv[2],s.slice(a+'<script type="module">'.length,b));}
console.log('ok');
