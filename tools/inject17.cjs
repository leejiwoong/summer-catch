// v1.7 탈것 블록을 메인 루프 바로 앞에 넣거나(처음) 교체(다시)하고, 메인 루프에 ride17(dt) 한 줄을 넣습니다.
// 순서: node tools/reinject15.cjs x → node tools/inject16.cjs x → node tools/inject17.cjs [검사용 mjs 출력 경로]
const fs=require('fs'),path=require('path');
const F=path.join(__dirname,'..','www','index.html');
let s=fs.readFileSync(F,'utf8');
const code=fs.readFileSync(path.join(__dirname,'v17.js'),'utf8').replace(/\r\n/g,'\n');
const MARK='\n/* ================= 메인 루프';
const START='/* ================= v1.7 지역별 탈것';
const mi=s.indexOf(MARK);if(mi<0)throw new Error('main loop marker not found');
const si=s.indexOf(START);
if(si>=0&&si<mi){s=s.slice(0,si)+code.trimEnd()+'\n'+s.slice(mi+1);}
else{s=s.slice(0,mi)+'\n'+code.trimEnd()+s.slice(mi);}
const A='  camera.rotation.set(player.pitch,player.yaw,0);\n',HOOK='  ride17(dt);\n';
const ai=s.indexOf(A,s.indexOf(MARK));if(ai<0)throw new Error('camera hook anchor not found');
if(s.slice(ai+A.length,ai+A.length+HOOK.length)!==HOOK)s=s.slice(0,ai+A.length)+HOOK+s.slice(ai+A.length);
fs.writeFileSync(F,s);
if(process.argv[2]){const a=s.indexOf('<script type="module">'),b=s.indexOf('</script>',a);fs.writeFileSync(process.argv[2],s.slice(a+'<script type="module">'.length,b));}
console.log('ok');
