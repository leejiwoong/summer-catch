// 예전 버전 게임으로 저장 샘플을 만든다(한 번 만들어 커밋해 두는 용도).
// 사용: node test/make-fixtures.mjs <커밋> <입력 샘플.json> <출력 샘플.json>
// 예: node test/make-fixtures.mjs 4db3404 test/fixtures/save-v6.json test/fixtures/save-v7.json
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, newPage, bootWith, sleep } from './lib.mjs';

const [commit, inF, outF] = process.argv.slice(2);
if (!commit || !inF || !outF) { console.error('사용: node test/make-fixtures.mjs <커밋> <입력.json> <출력.json>'); process.exit(2); }
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = execFileSync('git', ['show', `${commit}:www/index.html`], { cwd: repo, maxBuffer: 64 << 20 }).toString('utf8');
const { srv, url } = await serve(path.join(repo, 'www'), { indexOverride: html });
const browser = await launch();
try {
  const { page, errs } = await newPage(browser, url);
  const src = JSON.parse(fs.readFileSync(inF, 'utf8'));
  await bootWith(page, url, { 'summer-catch-v1': src });
  await sleep(4000);
  const out = await page.evaluate(() => JSON.parse(localStorage.getItem('summer-catch-v1')));
  fs.writeFileSync(outF, JSON.stringify(out));
  console.log(`${commit}: v${src.v} → v${out.v}, 코인 ${src.coins}→${out.coins}, 사육장 ${src.pets.length}→${out.pets.length}, 도감 ${Object.keys(src.dex).length}→${Object.keys(out.dex).length}`);
  if (errs.length) console.log('오류:\n' + errs.join('\n'));
} finally { await browser.close(); srv.close(); }
