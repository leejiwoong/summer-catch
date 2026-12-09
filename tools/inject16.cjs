// v1.6 그래픽 블록을 메인 루프 앞에 넣거나(처음) 교체(다시)합니다. 사용: node tools/inject16.cjs [검사용 mjs 출력 경로]
const fs=require('fs'),path=require('path');
const F=path.join(__dirname,'..','www','index.html');
let s=fs.readFileSync(F,'utf8');
const code=fs.readFileSync(path.join(__dirname,'v16.js'),'utf8').replace(/\r\n/g,'\n');
const MARK='\n/* ================= 메인 루프';
const START='/* ================= v1.6 그래픽';
const mi=s.indexOf(MARK);if(mi<0)throw new Error('main loop marker not found');
const si=s.indexOf(START);
// v1.7 블록이 뒤에 있으면 거기까지만 바꿔요(탈것 블록을 지우지 않게)
const v17=s.indexOf('/* ================= v1.7 지역별 탈것');
if(si>=0&&si<mi){const end=v17>si&&v17<mi?v17:mi+1;s=s.slice(0,si)+code.trimEnd()+'\n'+s.slice(end);}
else if(v17>=0&&v17<mi){s=s.slice(0,v17)+code.trimEnd()+'\n'+s.slice(v17);}
else{s=s.slice(0,mi)+'\n'+code.trimEnd()+s.slice(mi);}
fs.writeFileSync(F,s);
if(process.argv[2]){const a=s.indexOf('<script type="module">'),b=s.indexOf('</script>',a);fs.writeFileSync(process.argv[2],s.slice(a+'<script type="module">'.length,b));}
console.log('ok');
