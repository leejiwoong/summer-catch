// v1.71.0 앱 가볍게 4단계: 지역마다 똑같이 복사된 배경 그림(www/art/<지역>/env/*.webp)을 한 장만 남기고,
// 나머지 주소는 index.html <head>의 ART_ALIAS 표로 남은 한 장을 보게 한다.
// 사용: node tools/artdedupe.cjs          -> 무엇을 지울지 보고만
//       node tools/artdedupe.cjs --apply  -> 중복 파일 지우고 표 갱신(이미 있던 표 항목은 유지)
// 주의: env 그림과 (v1.76부터) field 그림을 다룬다. 둘 다 자바스크립트(이미지 src·TextureLoader)로 불러 표가 늘 적용된다.
//       field 그림이 같은 지역 sp 그림과 똑같으면 field 쪽을 지우고 sp를 보게 한다(sp는 innerHTML <img>로도 쓰여 지우지 않음).
//       field 주소를 innerHTML에 넣는 곳(thumb)은 tools/v1760.js가 표를 거쳐 바꿔 준다.
//       CSS url(...)로 쓰는 key_* 그림은 지우지 않는다.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), ART = path.join(ROOT, 'www', 'art'), F = path.join(ROOT, 'www', 'index.html');
const APPLY = process.argv.includes('--apply');
const B = '<!-- ART_ALIAS (tools/artdedupe.cjs) -->', E = '<!-- /ART_ALIAS -->';
let html = fs.readFileSync(F, 'utf8');
const old = {};
{ const i = html.indexOf(B), j = html.indexOf(E);
  if (i >= 0 && j > i) { const m = html.slice(i, j).match(/var A=(\{[^]*?\});/); if (m) Object.assign(old, JSON.parse(m[1])); } }
const groups = {};
for (const reg of fs.readdirSync(ART)) for (const sub of ['env', 'field', 'sp']) {
  const d = path.join(ART, reg, sub); if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.webp') || f.startsWith('key_')) continue;
    const rel = reg + '/' + sub + '/' + f.slice(0, -5);
    const h = crypto.createHash('md5').update(fs.readFileSync(path.join(d, f))).digest('hex');
    (groups[h] = groups[h] || []).push(rel);
  }
}
const isSp = r => r.split('/')[1] === 'sp';
const A = Object.assign({}, old), del = [];
let bytes = 0;
for (const g of Object.values(groups)) {
  if (g.length < 2) continue;
  g.sort((a, b) => (isSp(b) - isSp(a)) || (b.startsWith('korea/') - a.startsWith('korea/')) || a.localeCompare(b));
  const keep = g[0];
  for (const r of g.slice(1)) { if (isSp(r)) continue; /* sp 그림은 지우지 않아요 */ A[r] = keep; del.push(r); bytes += fs.statSync(path.join(ART, r + '.webp')).size; }
}
// 표가 가리키는 곳이 또 다른 별칭이면 끝까지 따라가 한 번에 가리키게
for (const k of Object.keys(A)) { let v = A[k], n = 0; while (A[v] && n++ < 9) v = A[v]; A[k] = v; }
for (const [k, v] of Object.entries(A)) if (!fs.existsSync(path.join(ART, v + '.webp'))) throw new Error('별칭 대상 없음: ' + k + ' -> ' + v);
console.log('중복', del.length, '장', bytes, 'bytes', '표', Object.keys(A).length, '항목');
for (const r of del) console.log('  ' + r + ' -> ' + A[r]);
if (!APPLY) process.exit(0);
for (const r of del) fs.unlinkSync(path.join(ART, r + '.webp'));
const keys = Object.keys(A).sort(), sorted = {}; for (const k of keys) sorted[k] = A[k];
const script = B + '\n<script>/* v1.71.0·v1.76.0 같은 그림은 한 장만: 지운 그림 주소를 남은 그림으로 바꿔 불러요 */(function(){var A=' + JSON.stringify(sorted) + ';' +
  "window.ART_ALIAS=A;var re=/(^|\\/)art\\/([^?#]+)\\.webp/;function fix(v){if(typeof v!=='string')return v;var m=v.match(re);if(!m||!A[m[2]])return v;return v.replace(re,m[1]+'art/'+A[m[2]]+'.webp');}window.artAlias=fix;" +
  "var P=HTMLImageElement.prototype,d=Object.getOwnPropertyDescriptor(P,'src');if(d&&d.set)Object.defineProperty(P,'src',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){d.set.call(this,fix(v));}});" +
  "var sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){if(this instanceof HTMLImageElement&&String(n).toLowerCase()==='src')v=fix(v);return sa.call(this,n,v);};})();</script>\n" + E;
const i = html.indexOf(B), j = html.indexOf(E);
if (i >= 0 && j > i) html = html.slice(0, i) + script + html.slice(j + E.length);
else { const h = html.indexOf('</head>'); html = html.slice(0, h) + script + '\n' + html.slice(h); }
fs.writeFileSync(F, html);
console.log('적용: 지움', del.length, '표', keys.length);
