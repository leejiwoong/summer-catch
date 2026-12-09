// 버전 블록(tools/v{ver}.js)을 메인 루프 앞에 넣거나 제자리 교체합니다. 블록 끝에 /* END v{ver} */ 표식을 붙여 서로 덮어쓰지 않게 해요.
// 사용: node tools/injectv.cjs 17 [검사용 mjs]   (v1.5는 reinject15, v1.6은 inject16을 먼저)
const fs=require('fs'),path=require('path');
const ver=process.argv[2];if(!ver)throw new Error('usage: injectv.cjs <ver> [mjs]');
const F=path.join(__dirname,'..','www','index.html');
let s=fs.readFileSync(F,'utf8');
const code=fs.readFileSync(path.join(__dirname,'v'+ver+'.js'),'utf8').replace(/\r\n/g,'\n').trimEnd();
const START=code.slice(0,code.indexOf('\n')).slice(0,40),END='/* END v'+ver+' */';
const MARK='\n/* ================= 메인 루프';
const mi=s.indexOf(MARK);if(mi<0)throw new Error('main loop marker not found');
const block=code+'\n'+END+'\n';
const si=s.indexOf(START);
if(si>=0&&si<mi){let ei=s.indexOf(END,si);
  if(ei>=0&&ei<mi)ei+=END.length+1;
  else{const nx=s.indexOf('\n/* ================= v1.',si+10);ei=(nx>=0&&nx<mi?nx:mi)+1;}
  s=s.slice(0,si)+block+s.slice(ei);}
else s=s.slice(0,mi)+'\n'+block.trimEnd()+s.slice(mi);
if(ver==='17'){const A='  camera.rotation.set(player.pitch,player.yaw,0);\n',HOOK='  ride17(dt);\n';
  const m2=s.indexOf(MARK),ai=s.indexOf(A,m2);if(ai<0)throw new Error('camera hook anchor not found');
  if(s.slice(ai+A.length,ai+A.length+HOOK.length)!==HOOK)s=s.slice(0,ai+A.length)+HOOK+s.slice(ai+A.length);}
fs.writeFileSync(F,s);
if(process.argv[3]){const a=s.indexOf('<script type="module">'),b=s.indexOf('</script>',a);fs.writeFileSync(process.argv[3],s.slice(a+'<script type="module">'.length,b));}
console.log('ok v'+ver);
