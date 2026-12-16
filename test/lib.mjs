// 테스트 공용: 정적 서버 + 헤드리스 크롬
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const MT = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary' };

/** www 폴더를 띄운다. indexOverride(문자열)를 주면 index.html 대신 그 내용을 준다(예전 버전 실행용). */
export function serve(root, { indexOverride = null, port = 0 } = {}) {
  root = path.resolve(root);
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    if (p === '/__blank.html') { r.writeHead(200, { 'Content-Type': MT['.html'] }); return r.end('<!doctype html><title>blank</title><link rel="icon" href="data:,">'); }
    if (indexOverride && p === '/index.html') { r.writeHead(200, { 'Content-Type': MT['.html'], 'Cache-Control': 'no-store' }); return r.end(indexOverride); }
    const f = path.join(root, p);
    if (!f.startsWith(root)) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, d) => {
      if (e) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': MT[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      r.end(d);
    });
  });
  return new Promise(res => srv.listen(port, '127.0.0.1', () => res({ srv, url: `http://127.0.0.1:${srv.address().port}` })));
}

/** 시스템 크롬(로컬·GitHub ubuntu 모두 설치돼 있음)을 소프트웨어 WebGL로 띄운다. CHROME_PATH로 바꿀 수 있다. */
export async function launch() {
  const opt = { headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] };
  // 로컬에서만 실제 GPU로 점검 가능. CI 기본값은 SwiftShader.
  if (process.env.SMOKE_GPU === '1' && !process.env.CI) opt.args = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--mute-audio'];
  if (process.env.CHROME_PATH) opt.executablePath = process.env.CHROME_PATH; else opt.channel = 'chrome';
  return chromium.launch(opt);
}

/** 오류 수집기를 붙인 새 페이지. 외부 인터넷 요청(Firebase 등)은 막아 오프라인 상태로 시험한다. */
export async function newPage(browser, base, { width = 960, height = 540 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('[pageerror] ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
  page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 300)); });
  page.on('response', r => { if (r.url().startsWith(base) && r.status() >= 400) errs.push(`[http ${r.status()}] ${r.url().slice(base.length)}`); });
  await ctx.route(u => !u.href.startsWith(base), r => r.abort());
  return { ctx, page, errs };
}

/** localStorage를 비우고 저장(들)을 넣은 뒤 ?debug로 다시 연다. */
export async function bootWith(page, base, storage = {}) {
  await page.goto(base + '/__blank.html', { waitUntil: 'load' });
  await page.evaluate(st => { localStorage.clear(); for (const [k, v] of Object.entries(st)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, storage);
  for (let k = 0; ; k++) {
    try { await page.goto(base + '/?debug', { waitUntil: 'load', timeout: 60000 }); break; } catch (e) { if (k >= 1) throw e; }
    // 처음 켤 때 큰 그림 파일로 느린 경우 한 번 더. 첫 시도에서 게임이 기록을 이미 고쳐 썼을 수 있어 처음 기록으로 되돌린 뒤 다시 열어요(v1.24).
    await page.goto(base + '/__blank.html', { waitUntil: 'load' });
    await page.evaluate(st => { localStorage.clear(); for (const [k, v] of Object.entries(st)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, storage);
  }
  await page.waitForFunction(() => window.__dbg && window.__dbg.save && typeof window.__dbg.reg === 'function' && window.__dbg.reg(), null, { timeout: 60000 });
}

export const sleep = ms => new Promise(r => setTimeout(r, ms));
