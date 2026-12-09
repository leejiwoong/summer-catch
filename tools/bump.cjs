// 버전 올리기: node tools/bump.cjs 1.6.0  (package.json, package-lock.json 루트 2곳, index.html APP_VER)
const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');const to=process.argv[2];if(!/^\d+\.\d+\.\d+$/.test(to||''))throw new Error('usage: bump.cjs x.y.z');
const pj=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));const from=pj.version;
for(const f of ['package.json','package-lock.json']){const p=path.join(root,f);let s=fs.readFileSync(p,'utf8');let n=0;
  s=s.replace(new RegExp('"version": "'+from.replace(/\./g,'\\.')+'"','g'),m=>(++n<=(f==='package.json'?1:2)?'"version": "'+to+'"':m));fs.writeFileSync(p,s);console.log(f,from,'->',to,'x',Math.min(n,f==='package.json'?1:2));}
const hp=path.join(root,'www','index.html');let h=fs.readFileSync(hp,'utf8');h=h.replace(/const APP_VER='[\d.]+'/,"const APP_VER='"+to+"'");fs.writeFileSync(hp,h);console.log('APP_VER',h.includes("APP_VER='"+to+"'"));
