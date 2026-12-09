const fs=require('fs');
let t=fs.readFileSync('www/index.html','utf8');const b=fs.readFileSync('tools/v15.js','utf8'),sp=fs.readFileSync('tools/v15sp.js','utf8');
const swap=(start,end,body)=>{const i=t.indexOf(start),j=t.indexOf(end,i);if(i<0||j<0||t.indexOf(start,i+1)>=0)throw 'marker '+start.slice(0,40);t=t.slice(0,i)+body+t.slice(j);};
swap('/* ---- v1.5 하늘을 나는 친구들 (grp 4','const SPI={};SPECIES.forEach(',sp);
swap('/* ================= v1.5 하늘을 나는 친구들','\n/* ================= 메인 루프',b);
fs.writeFileSync('www/index.html',t);
const s=t.indexOf('<script type="module">'),e=t.indexOf('</script>',s);fs.writeFileSync(process.argv[2],t.slice(s+22,e));console.log('ok');
