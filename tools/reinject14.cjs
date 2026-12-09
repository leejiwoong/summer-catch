const fs=require('fs');
let t=fs.readFileSync('www/index.html','utf8');const b=fs.readFileSync('tools/v14.js','utf8');
const S='/* ================= v1.4 배포 마무리',mk='\n/* ================= 메인 루프';
const i=t.indexOf(S),j=t.indexOf(mk);if(i<0||j<i)throw 'markers';
t=t.slice(0,i)+b+t.slice(j);fs.writeFileSync('www/index.html',t);
const s=t.indexOf('<script type="module">'),e=t.indexOf('</script>',s);fs.writeFileSync(process.argv[2],t.slice(s+22,e));console.log('re-injected');
