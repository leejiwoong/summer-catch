#!/usr/bin/env node
// PRIVACY.md → 웹 페이지(HTML). GitHub Pages 배포(.github/workflows/pages.yml)에서 돌려요.
// 쓰기: node tools/privacy-html.cjs [출력 폴더=_site]
// 결과: <출력>/index.html (안내 첫 장), <출력>/privacy/index.html (처리방침)
// 글의 원본은 PRIVACY.md 하나예요. 이 스크립트는 글을 바꾸지 않고 모양만 입혀요.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, '_site'));
const md = fs.readFileSync(path.join(root, 'PRIVACY.md'), 'utf8');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = s => esc(s)
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" rel="noopener">$1</a>');

let html = '', inList = false, title = '';
const closeList = () => { if (inList) { html += '</ul>\n'; inList = false; } };
for (const raw of md.split(/\r?\n/)) {
  const l = raw.trimEnd();
  if (!l.trim()) { closeList(); continue; }
  let m;
  if ((m = l.match(/^# (.+)/))) { closeList(); title = m[1]; html += `<h1>${inline(m[1])}</h1>\n`; }
  else if ((m = l.match(/^## (.+)/))) { closeList(); html += `<h2>${inline(m[1])}</h2>\n`; }
  else if ((m = l.match(/^- (.+)/))) { if (!inList) { html += '<ul>\n'; inList = true; } html += `<li>${inline(m[1])}</li>\n`; }
  else { closeList(); html += `<p>${inline(l)}</p>\n`; }
}
closeList();
if (!title) throw new Error('PRIVACY.md 첫 줄 제목(# ...)을 찾지 못했어요');
if (!/<h2>/.test(html)) throw new Error('PRIVACY.md 장 제목(## ...)을 찾지 못했어요');

const page = (t, body) => `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t)}</title>
<style>
html{color-scheme:light}
body{margin:0;background:#f4f8ee;color:#22301f;font:17px/1.7 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif}
main{max-width:720px;margin:0 auto;padding:28px 20px 60px}
h1{font-size:26px;line-height:1.35;margin:8px 0 12px;color:#2f6b2a}
h2{font-size:19px;margin:28px 0 8px;color:#2f6b2a}
p,li{word-break:keep-all;overflow-wrap:anywhere}
ul{padding-left:22px;margin:6px 0}
a{color:#11649a}
footer{margin-top:36px;padding-top:14px;border-top:1px solid #cfdcc4;font-size:14px;color:#55664f}
</style>
</head>
<body>
<main>
${body}
<footer>여름방학 채집왕 (com.smartbear.summercatch)</footer>
</main>
</body>
</html>
`;

fs.mkdirSync(path.join(out, 'privacy'), { recursive: true });
fs.writeFileSync(path.join(out, 'privacy', 'index.html'), page(title, html));
fs.writeFileSync(path.join(out, 'index.html'), page('여름방학 채집왕', '<h1>여름방학 채집왕</h1>\n<p>아이와 함께하는 곤충·생물 채집 게임이에요.</p>\n<ul>\n<li><a href="privacy/">개인정보 처리방침</a></li>\n</ul>'));
fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nAllow: /\n');
console.log('만들었어요:', path.join(out, 'privacy', 'index.html'), `(${html.length}자, 장 ${(html.match(/<h2>/g) || []).length}개)`);
