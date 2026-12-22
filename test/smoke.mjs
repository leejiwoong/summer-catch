// 여름방학 채집왕 자동 스모크 테스트
// 사용: cd test && npm ci && node smoke.mjs   (옵션: --quick = 저장 이전만, --shots=폴더 = 지역별 화면 저장,
//   --part=1 = 새로 시작·첫 실행, --part=2 = 저장 이전·저장 안전, --part=10 = 한 바퀴(v1.105.1부터 2부에서 나눔), --part=11 = 달 모양 관찰·단짝과 달 구경(v1.106~), --part=3 = 아동 사용성·안내 상자·관찰 탭(약 4분), --part=6 = 탐험 미션·쌍안경·사진·도감 퀴즈(v1.82~v1.89, 약 5분), --part=7 = 사육장 이름·친구 카드·지역 도장 바로 가기·친구 부탁·사육장 한눈에·부탁 늘리기·세로 폰 사육장(v1.90~v1.97, 약 6분), --part=8 = 함께 탐험·단짝과 함께 더·세로 폰 수확 칸·별똥별 소원(v1.98~v1.101), --part=9 = 별자리 모으기·유성우 밤·바다·별자리 수첩·세로 폰 사육장 위쪽(v1.102~v1.105), --part=4 = HUD 배치(v1.22)·연출 일관성(v1.23)·보호자 확인(v1.25)·진짜 계절 친구(v1.26)·탐험 업데이트(v1.27)·물속 화면(v1.28)·밸런스 1단계(v1.29)·다음 목표 길잡이(v1.30)·뽑기 표 보정(v1.35). 전체가 10분을 넘는 환경에서 나눠 실행)
// 모두 통과하면 test/out/smoke-pass-<all|1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19>.json 에 index.html 해시를 남겨요. tools/release.cjs는 같은 해시면 스모크를 다시 돌리지 않아요.
// 하는 일
//  1) 새로 시작: 오류 없이 켜지고 '모험 시작'이 눌리는지
//  2) 저장 이전: test/fixtures/save-v*.json 을 넣고 켰을 때 최신 저장 버전이 되고 기록(코인·도감·사육장 등)이 그대로인지
//  3) 한 바퀴: 5개 지역 → 숨은 구역 전부 → 이상 공간 → 집 안 → 땅 파기 → 깊은 물 잠수 를 돌며 오류가 없는지
// 하나라도 실패하면 종료 코드 1.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, newPage, bootWith, sleep } from './lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..');
const ARGS = process.argv.slice(2);
const QUICK = ARGS.includes('--quick');
const PART = +((ARGS.find(a => a.startsWith('--part=')) || '').slice(7)) || 0;
const SHOTS = (ARGS.find(a => a.startsWith('--shots=')) || '').slice(8) || null;
const HTML = fs.readFileSync(path.join(REPO, 'www/index.html'), 'utf8');
const SAVE_V = +(HTML.match(/const SAVE_V14=(\d+)/) || [])[1];
const APP_VER = (HTML.match(/const APP_VER='([^']+)'/) || [])[1];

// 게임이 켜질 때 정상적으로 바뀌는 칸(일일 미션 갱신, 도움말 표시, 이전 함수가 '채워 넣는' 새 칸).
// 여기에 없는 칸이 바뀌면 실패예요. 새 버전에서 이전 함수를 추가하면 '새로 생기는 칸'만 FILL에 적어요.
const VOLATILE = new Set(['q', 'wk', 'att', 'tips', 'achSeen', 'v', 'ql', 'cloud', 'soc', 'hp', 'region', 'tut', 'st']);
// 안쪽까지 그대로여야 하는 핵심 기록
const CORE = ['dex', 'pets', 'eggs', 'coins', 'dust', 'score', 'total', 'nature', 'tanks', 'gear', 'up', 'items', 'ach', 'title', 'rp', 'res', 'farm', 'furn', 'veh', 'zn', 'det', 'rift', 'home', 'dig', 'swim', 'uid', 'breedCD', 'lb', 'fx', 'gift12', 'mig13'];

const results = [];
const t0 = Date.now();
// 점검이 어딘가에서 멈추면(느린 CI) 작업 시간 제한(70분)에 걸려 기록이 사라지기 전에, 마지막으로 끝난 점검을 남기고 끝내요
setTimeout(() => { const last = results[results.length - 1]; console.log(`✗ 실패  점검 시간 초과(62분) · 마지막으로 끝난 점검: ${last ? last.name : '없음'} · 끝난 점검 ${results.length}개`); process.exit(1); }, 62 * 60 * 1000).unref();
// v1.18 Q7: 열린 창(없으면 HUD)의 누를 수 있는 것들을 검사(들어가는 영역 48dp · 서로 겹침 · 스크롤 없는 곳에서 화면 밖)
function AUDIT118() {
  const scrollAnc = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p); if (/(auto|scroll)/.test(cs.overflowY + cs.overflowX) && (p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1)) return p; } return null; };
  const ov = document.querySelector('.ov.on:not(#start)');
  const root = ov || document.body;
  const vis = [], small = [], off = [], ovl = [];
  const name = e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : '')) + '「' + (e.textContent || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 10) + '」';
  for (const e of root.querySelectorAll('button,[role=button],input,select,.mi')) {
    if (!ov && e.closest('.ov')) continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.pointerEvents === 'none') continue;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) continue;
    const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    const hit = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); };
    if (!hit(cx, cy)) continue;
    if (vis.some(v => v.e.contains(e))) continue;
    const sa = scrollAnc(e), sr = sa ? sa.getBoundingClientRect() : { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    const full = r.left >= Math.max(0, sr.left) - 1 && r.top >= Math.max(0, sr.top) - 1 && r.right <= Math.min(innerWidth, sr.right) + 1 && r.bottom <= Math.min(innerHeight, sr.bottom) + 1;
    vis.push({ e, r });
    if (!sa && !full) off.push(name(e));
    if (!full) continue;
    // 크기는 레이아웃 크기(offset)로 재요. 뜨는 애니메이션(scale .92) 중이면 화면 사각형이 잠깐 작게 나와요
    const W = Math.max(r.width, e.offsetWidth || 0), H = Math.max(r.height, e.offsetHeight || 0);
    if (Math.min(W, H) < 47.5) {
      const okH = H >= 47.5 || (hit(cx, cy - 23.5) && hit(cx, cy + 23.5));
      const okW = W >= 47.5 || (hit(cx - 23.5, cy) && hit(cx + 23.5, cy));
      if (!okH || !okW) small.push(name(e) + Math.round(W) + 'x' + Math.round(H));
    }
  }
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const a = vis[i].r, b = vis[j].r; if (vis[i].e.contains(vis[j].e) || vis[j].e.contains(vis[i].e)) continue; const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ix > 2 && iy > 2) ovl.push(name(vis[i].e) + '×' + name(vis[j].e)); }
  return { ov: ov ? ov.id : 'HUD', n: vis.length, small, off, ovl };
}
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? '  통과' : '✗ 실패'}  ${name}${detail ? ' · ' + detail : ''}`);
}
// a의 값이 b에 그대로 있는지(b에 새 칸이 더 생기는 건 허용 = '채우기만' 이전)
function contained(a, b, p = '') {
  if (a === b) return [];
  if (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-9) return [];
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    if (Array.isArray(a) !== Array.isArray(b)) return [`${p}: 배열/객체 형태가 바뀜`];
    if (Array.isArray(a) && a.length !== b.length) return [`${p}: 길이 ${a.length}→${b.length}`];
    const out = [];
    for (const k of Object.keys(a)) out.push(...contained(a[k], b[k], p ? `${p}.${k}` : k));
    return out;
  }
  return [`${p}: ${JSON.stringify(a)?.slice(0, 60)} → ${JSON.stringify(b)?.slice(0, 60)}`];
}
const fs_exists = p => fs.existsSync(path.join(REPO, 'www', p));
const errDelta = (errs, from) => errs.slice(from).filter(e => !/AudioContext|play\(\) failed|net::ERR_FAILED|ERR_BLOCKED/.test(e));

const { srv, url } = await serve(path.join(REPO, 'www'));
const browser = await launch();
console.log(`여름방학 채집왕 ${APP_VER} 스모크 테스트 (저장 버전 ${SAVE_V}) · ${url}`);
try {
  // ---------- 1) 새로 시작 ----------
  if (!PART || PART === 1) {
    const { page, errs, ctx } = await newPage(browser, url);
    await bootWith(page, url, {});
    const en = await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 }).then(() => true, () => false);
    check('새로 시작: 로딩 후 모험 시작 버튼 켜짐', en);
    if (en) await page.click('#bStart');
    await sleep(2500);
    const st = await page.evaluate(() => ({ reg: __dbg.reg().id, v: __dbg.save.v, start: document.querySelector('#start').classList.contains('on') }));
    check('새로 시작: 한국 지역·최신 저장 버전', st.reg === 'korea' && st.v === SAVE_V, JSON.stringify(st));
    // v1.101.1: ?debug로 켰을 때 디버그 훅(pm195·pn197·fm1100)이 예전처럼 있어요
    const hk = await page.evaluate(() => ['pm195', 'pn197', 'fm1100'].filter(k => typeof __dbg[k] !== 'function'));
    check('디버그 켬: __dbg.pm195·pn197·fm1100 있음', !hk.length, hk.join(', '));
    const e = errDelta(errs, 0);
    check('새로 시작: 오류 0', !e.length, e.slice(0, 5).join(' / '));
    // 도감 그림 파일: 모든 종의 art/<지역>/sp/<id>.webp 가 있는지 (지역을 옮긴 종의 그림 누락 방지)
    const sps = await page.evaluate(() => Object.values(__dbg.SPI).map(s => [s.reg || 'korea', s.id]));
    const miss = sps.filter(([r, id]) => !fs_exists(`art/${r}/sp/${id}.webp`)).map(([r, id]) => `${r}/${id}`);
    check(`도감 그림 파일 ${sps.length}종`, !miss.length, miss.slice(0, 8).join(', '));
    // 앱 크기 (v1.71): www 전체가 예산 안(APK 60MB 이하), 지역마다 복사된 같은 배경 그림이 없고, 지운 그림 주소(ART_ALIAS)가 남은 그림으로 열려요
    {
      const WWW = path.join(REPO, 'www'); let total = 0;
      const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else total += fs.statSync(p).size; } };
      walk(WWW);
      const BUDGET = 57000000; // APK는 www보다 약 2.9MB 큼(안드로이드 부분) → 57.0MB면 APK 약 59.9MB
      check(`앱 크기 (v1.71): 게임 파일 ${(total / 1e6).toFixed(2)}MB ≤ ${BUDGET / 1e6}MB`, total <= BUDGET, total > BUDGET ? '새 그림은 node tools/artdedupe.cjs --apply · python tools/artnew.py <기준 커밋> 로 줄이세요 (AGENTS.md 그림 규칙)' : '');
      const groups = {}; const ART = path.join(WWW, 'art');
      for (const r of fs.readdirSync(ART)) { const d = path.join(ART, r, 'env'); if (!fs.existsSync(d)) continue; for (const f of fs.readdirSync(d)) { if (!f.endsWith('.webp') || f.startsWith('key_')) continue; const h = crypto.createHash('md5').update(fs.readFileSync(path.join(d, f))).digest('hex'); (groups[h] = groups[h] || []).push(r + '/env/' + f); } }
      const dup = Object.values(groups).filter(g => g.length > 1).map(g => g.join('='));
      check('앱 크기 (v1.71): 같은 배경 그림 복사본 없음', !dup.length, dup.length ? dup.slice(0, 4).join(', ') + ' → node tools/artdedupe.cjs --apply' : '');
      const al = await page.evaluate(() => { const A = window.ART_ALIAS || {}; const ks = Object.keys(A);
        const one = (k, how) => new Promise(res => { const im = new Image(); im.onload = () => res(im.naturalWidth > 0 && im.src.includes('art/' + A[k] + '.webp')); im.onerror = () => res(false); if (how) im.setAttribute('src', 'art/' + k + '.webp'); else im.src = 'art/' + k + '.webp'; });
        return Promise.all(ks.map((k, i) => one(k, i % 2).then(ok => ok ? null : k))).then(b => ({ n: ks.length, bad: b.filter(Boolean) })); });
      const gone = Object.entries(await page.evaluate(() => window.ART_ALIAS || {})).filter(([k, v]) => fs_exists('art/' + k + '.webp') || !fs_exists('art/' + v + '.webp')).map(([k]) => k);
      check(`앱 크기 (v1.71): 지운 그림 주소 ${al.n}개가 남은 그림으로 열림`, al.n > 0 && !al.bad.length && !gone.length, al.bad.concat(gone).slice(0, 6).join(', '));
      // v1.76: 들판 그림(field)이 같은 지역 도감 그림(sp)과 똑같은 복사본이 없고, 지운 들판 그림 주소가 3D 텍스처·thumb로 열려요
      const fdup = [];
      for (const r of fs.readdirSync(ART)) { const fd = path.join(ART, r, 'field'), sd = path.join(ART, r, 'sp'); if (!fs.existsSync(fd) || !fs.existsSync(sd)) continue;
        for (const f of fs.readdirSync(fd)) { const sp = path.join(sd, f); if (!f.endsWith('.webp') || !fs.existsSync(sp)) continue; if (fs.readFileSync(path.join(fd, f)).equals(fs.readFileSync(sp))) fdup.push(r + '/' + f); } }
      check('앱 크기 (v1.76): 들판 그림이 도감 그림 복사본 아님', !fdup.length, fdup.length ? fdup.slice(0, 4).join(', ') + ' → node tools/artdedupe.cjs --apply' : '');
      const fa = await page.evaluate(() => __dbg.art1760 ? __dbg.art1760() : { err: 'art1760 없음' });
      check(`앱 크기 (v1.76): 들판 그림 별칭 ${fa.fieldAlias}개 열림·3D 텍스처·thumb ${fa.thumbN}종`, !fa.err && fa.fieldAlias >= 60 && !fa.loadBad.length && fa.tex === true && !fa.thumbBad.length && fa.thumbN > 100, JSON.stringify({ err: fa.err, loadBad: (fa.loadBad || []).slice(0, 4), tex: fa.tex, thumbBad: (fa.thumbBad || []).slice(0, 4) }));
      // v1.77: 땅 무늬(tex_*)는 640 이하(tools/tex640.py), 눈으로 구분 안 되는 거의 같은 배경 그림을 지운 주소(tools/artnear.py)도 표에 있어요
      // 가로만 검사하면 640×1024 같은 땅 무늬가 통과하므로 양쪽을 검사해요.
      const textureFiles = [];
      for (const region of fs.readdirSync(ART)) {
        const dir = path.join(ART, region, 'env'); if (!fs.existsSync(dir)) continue;
        for (const f of fs.readdirSync(dir)) if (/^tex_.*\.webp$/i.test(f)) textureFiles.push('art/' + region + '/env/' + f);
      }
      const bigTex = await page.evaluate(async files => (await Promise.all(files.map(async src => {
        const img = new Image(); img.src = src;
        try { await img.decode(); } catch { return src + ':열기 실패'; }
        const w = img.naturalWidth, h = img.naturalHeight;
        return w === h && w >= 256 && w <= 640 ? null : src + ':' + w + 'x' + h;
      }))).filter(Boolean), textureFiles);
      if (!textureFiles.length) bigTex.push('땅 무늬가 없어요');
      const AL = await page.evaluate(() => window.ART_ALIAS || {});
      const near = ['alps/env/sky_night', 'congo/env/sky_night', 'jungle/env/sky_night', 'jeju/env/tex_grass', 'congo/env/tex_riverbed', 'patagonia/env/sky_day'].filter(k => !AL[k]);
      check('앱 크기 (v1.77): 땅 무늬 640 이하·거의 같은 그림 별칭', !bigTex.length && !near.length, bigTex.slice(0, 4).concat(near).join(', ') + (bigTex.length ? ' → python3 tools/tex640.py --apply' : ''));
    }
    await ctx.close();
  }

  // ---------- 1-1) 폰 앱처럼 ?debug 없이 켜기 (v1.101.1) ----------
  // 폰 APK는 주소에 ?debug가 없어 window.__dbg가 없어요. 가드 없는 __dbg 참조가 있으면 모듈이 멈춰 '세상을 만드는 중…'에 갇혀요(v1.95~v1.101).
  // 새로 시작 · 예전 저장(v12) · 이미 최신 저장(v13)이 남은 폰 세 경우를 나눠, 로딩이 끝나고 기록이 그대로인지 봐요.
  if (!PART || PART === 1) {
    const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
    const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8'), fxo = JSON.parse(fx);
    const bootNoDbg = async st => {
      await page.goto(url + '/__blank.html', { waitUntil: 'load' });
      if (st) await page.evaluate(s => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, st);
      await page.goto(url + '/', { waitUntil: 'load', timeout: 90000 });
      const en = await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 }).then(() => true, () => false);
      const ld = await page.evaluate(() => ({ dbg: typeof window.__dbg, loading: (document.querySelector('#loading') || {}).textContent || '' }));
      if (en) { await page.click('#bStart'); await sleep(3000); }
      const sv = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem('summer-catch-v1')); } catch (e) { return null; } });
      return { en, ld, sv };
    };
    const cases = [['새로 시작', {}], ['예전 저장 v12', { 'summer-catch-v1': fx }]];
    let last = null;
    for (const [nm, st] of cases) {
      const n0 = errs.length;
      const r = await bootNoDbg(st);
      const e = errDelta(errs, n0);
      check(`디버그 없이 켜기(폰 앱): ${nm} → 로딩 끝·시작 버튼 켜짐·오류 0`, r.en && r.ld.dbg === 'undefined' && !e.length, JSON.stringify({ en: r.en, dbg: r.ld.dbg, loading: r.ld.loading.slice(0, 30) }) + (e.length ? ' · ' + e.slice(0, 3).join(' / ') : ''));
      last = r.sv;
    }
    // 방금 v13으로 바뀌어 저장된 기록을 그대로 둔 채 다시 켜기 = 이미 최신 저장이 남아 있는 폰
    const n1 = errs.length;
    const r2 = await bootNoDbg(null);
    const e2 = errDelta(errs, n1);
    const lost = last && r2.sv ? CORE.filter(k => k in fxo).flatMap(k => contained(fxo[k], r2.sv[k], k)) : ['저장 없음'];
    check(`디버그 없이 켜기(폰 앱): 최신 저장 v${SAVE_V}가 남은 폰 → 로딩 끝·기록 그대로`, r2.en && !e2.length && last && last.v === SAVE_V && r2.sv && r2.sv.v === SAVE_V && !lost.length, JSON.stringify({ en: r2.en, v: r2.sv && r2.sv.v, coins: r2.sv && r2.sv.coins, dex: r2.sv && Object.keys(r2.sv.dex || {}).length }) + (lost.length ? ' · 바뀐 기록: ' + lost.slice(0, 4).join(' / ') : '') + (e2.length ? ' · ' + e2.slice(0, 3).join(' / ') : ''));
    await ctx.close();
  }

  // ---------- 1-2) 첫 실행 경험 (v1.16, 폰 크기 800×360) ----------
  // 새 저장: 맑은 날씨로 시작 → 튜토리얼 건너뛰기 → 첫 친구 도우미가 친구를 가리킴 → 잡으면 카드 버튼이 화면 안 → 사육장에 넣으면 도우미 끝
  if (!QUICK && (!PART || PART === 1)) {
    const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
    let info = {};
    try {
      await bootWith(page, url, {});
      await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
      await page.click('#bStart');
      await page.waitForFunction(() => __dbg.TUT.on, null, { timeout: 20000 });
      info.wx = await page.evaluate(() => __dbg.WX.id);
      await page.click('#cSkip');
      await sleep(1500);
      if (await page.evaluate(() => document.querySelector('#att').classList.contains('on'))) { await page.click('#bAtt').catch(() => {}); await sleep(800); }
      await page.evaluate(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.FH.delay = 1; });
      // 출석·축제 안내 같은 창이 늦게 떠서 게임이 멈추면 도우미가 시작을 못 해요(CI 세 번 60초 시간 초과) → 기다리는 동안 창을 계속 닫고, 실패하면 상태를 기록해요
      await page.waitForFunction(() => { if (__dbg.FH.on && __dbg.FH.c && !__dbg.FH.c.gone) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); const ov = [...document.querySelectorAll('.ov.on')].filter(o => o.id !== 'start'); window.__fh1 = { on: !!__dbg.FH.on, c: !!__dbg.FH.c, done: __dbg.FH.done, delay: __dbg.FH.delay, ov: ov.map(o => o.id).join(','), cine: !!(__dbg.cine && __dbg.cine.t > 0) }; ov.forEach(o => o.classList.remove('on')); if (__dbg.cine && __dbg.cine.t > 0) __dbg.cine.skip = true; return false; }, null, { timeout: 60000, polling: 500 }).catch(async e => { info.fh = await page.evaluate(() => window.__fh1 || null).catch(() => null); throw e; });
      info.coach = await page.evaluate(() => document.querySelector('#cText').innerText.split('\n')[0]);
      info.target = await page.evaluate(() => __dbg.FH.c.sp.id);
      // 친구 1.4m 앞으로 옮겨 바라보고 잡기 (느린 CI라 걷기 대신 순간 이동)
      for (let k = 0; k < 12 && !(await page.isVisible('#catch.on')); k++) { // 느린 CI(스모크 #344): 8번으로 모자란 적 있어 12번
        // 같은 친구를 세 번 못 잡으면(나무줄기 뒤에 가리거나 느린 CI) 그 친구를 치워 도우미가 새 친구를 고르게 해요(v1.86)
        if (k && k % 3 === 0) { info.swap = (info.swap || 0) + 1; await page.evaluate(() => { const c = __dbg.FH.c; if (c && !c.gone) __dbg.removeCreature(c); }); await sleep(2000); }
        // 놓쳐서 친구가 사라졌으면 도우미가 새 친구를 고를 때까지 기다려요
        await page.waitForFunction(() => __dbg.FH.c && !__dbg.FH.c.gone, null, { timeout: 20000 }).catch(() => {});
        // 시험에서는 친구가 도망가지 않게(튜토리얼 친구와 같은 방식) 하고, 1.4m 앞으로 옮겨 친구 쪽을 계속 바라봐요
        await page.evaluate(() => { const c = __dbg.FH.c, p = __dbg.player; if (!c || c.gone) return; if (!c._still) { c.sp = Object.assign(Object.create(c.sp), { near: 0, far: 0, perch: 0, catch: 1 }); c._still = 1; } const a = Math.random() * 6.283; p.x = c.pos.x + Math.sin(a) * 1.4; p.z = c.pos.z + Math.cos(a) * 1.4; });
        for (let j = 0; j < 30; j++) {
          const f = await page.evaluate(() => { const c = __dbg.FH.c, p = __dbg.player, cam = __dbg.camera.position; if (!c || c.gone) return 'gone'; const dx = c.pos.x - p.x, dz = c.pos.z - p.z, d = Math.hypot(dx, dz); p.yaw = Math.atan2(-dx, -dz); p.pitch = Math.max(-1.2, Math.min(0.5, Math.atan2(c.pos.y + (c.h || 0.3) * 0.5 - cam.y, Math.max(0.5, d)))); return __dbg.focus === c ? 'ok' : ''; });
          if (f) break; await sleep(300);
        }
        await page.keyboard.press('Space');
        await page.waitForSelector('#catch.on', { timeout: 12000 }).catch(() => {});
        if (await page.isVisible('#mg.on')) { info.mg = 1; break; }
      }
      info.last = await page.evaluate(() => __dbg.FH.c && __dbg.FH.c.sp.id).catch(() => null);
      info.caught = await page.isVisible('#catch.on');
      if (info.caught) {
        await sleep(600);
        info.keep = await page.evaluate(() => { const r = document.querySelector('#bKeep').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.height > 30; });
        await page.click('#bKeep');
        await page.waitForFunction(() => __dbg.FH.done === 1, null, { timeout: 15000 }).catch(() => {});
      }
      info.done = await page.evaluate(() => __dbg.FH.done);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'firstrun.jpg'), type: 'jpeg', quality: 70 });
    } catch (e) { info.err = e.message.split('\n')[0]; }
    const e = errDelta(errs, 0);
    check('첫 실행: 맑은 날씨·건너뛰기 후 첫 친구 도우미·카드 버튼 화면 안', !e.length && !info.err && ['clear', 'moon'].includes(info.wx) && /있어요/.test(info.coach || '') && (info.mg || (info.caught && info.keep && info.done === 1)), [JSON.stringify(info), ...e.slice(0, 4)].join(' / '));
    await ctx.close();
  }

  // ---------- 1-3) 아동 사용성 (v1.18, Q7): 화면 3종 × 글자 크기 2종에서 창별 버튼 누르는 영역 48dp·겹침·화면 밖 ----------
  // 누르는 영역은 버튼 가운데에서 위아래·양옆 23.5px 지점을 눌렀을 때도 그 버튼이 눌리는지로 재요(보이는 크기보다 넓은 터치 영역 포함).
  // 스크롤 영역에 걸쳐 반만 보이는 버튼은 제외. 창: HUD·미션·도감·사육장·자랑 게시판·업적·순위·카드·기록 백업·상점·동네 사람·설정·쉬는 시간
  if (!QUICK && (!PART || PART === 3)) {
    const bad = [], seen = {}, dsBad = [], dsSeen = new Set();
    for (const vp of [{ width: 800, height: 360 }, { width: 1280, height: 720 }, { width: 390, height: 844 }]) {
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, {});
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        // v1.83: 느린 환경에서 시작 버튼 page.click이 30초 '안정' 대기로 실패해 그 화면 전체를 못 봤어요 → 실패하면 직접 눌러요
        await page.click('#bStart').catch(() => page.evaluate(() => document.querySelector('#bStart').click()));
        await page.waitForFunction(() => __dbg.TUT.on, null, { timeout: 20000 }).catch(() => {});
        // 튜토리얼 중 HUD(건너뛰기 버튼 포함)
        const hud0 = await page.evaluate(AUDIT118);
        if (hud0.small.length || hud0.ovl.length || hud0.off.length) bad.push(`${vp.width}x${vp.height} 튜토리얼 HUD ${JSON.stringify(hud0)}`);
        await page.click('#cSkip').catch(() => {});
        await sleep(800);
        for (const fsv of [0, 2]) {
          await page.evaluate(v => { __dbg.UX118.fs = v; __dbg.fsApply118(true); }, fsv);
          for (const id of ['', 'bQuest', 'bDex', 'bPet', 'bBrag', 'bAch', 'bLb', 'bCard', 'bCloud', 'bShop', 'bMet', 'bSet', 'REST']) {
            await page.evaluate(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
            if (id === 'REST') await page.evaluate(() => { __dbg.V118.sess = 1800; __dbg.restShow118(); });
            else if (id) await page.evaluate(i => document.getElementById(i)?.click(), id);
            await sleep(350);
            const a = await page.evaluate(AUDIT118);
            seen[a.ov] = (seen[a.ov] || 0) + 1;
            if (fsv === 0 && vp.width === 1280) { const d = await page.evaluate(() => window.__dbg.dsAudit1210 ? __dbg.dsAudit1210() : { ov: '?', bad: ['dsAudit1210 없음'] }); dsSeen.add(d.ov); if (d.bad.length) dsBad.push(d.ov + ': ' + d.bad.join(', ')); }
            if (a.small.length || a.ovl.length || a.off.length) bad.push(`${vp.width}x${vp.height} 글자${fsv} ${id || 'HUD'}→${a.ov}: ${a.small.length ? '작음 ' + a.small.join(',') : ''} ${a.ovl.length ? '겹침 ' + a.ovl.join(',') : ''} ${a.off.length ? '화면 밖 ' + a.off.join(',') : ''}`);
          }
        }
        const e = errDelta(errs, 0);
        if (e.length) bad.push(`${vp.width}x${vp.height} 오류 ${e.slice(0, 3).join(' / ')}`);
      } catch (e) { bad.push(`${vp.width}x${vp.height} ${e.message.split('\n')[0]}`); }
      await ctx.close();
    }
    const opened = Object.keys(seen).filter(k => k !== 'HUD').length;
    // v1.21 D1: 디자인 토큰(창 모서리·제목 아이콘·버튼 모서리/색/글꼴·시스템 글꼴 없음) — docs/DESIGN.md
    check('디자인 규칙: 창 12개 토큰 밖 값 없음', !dsBad.length && dsSeen.size >= 12, dsBad.length ? dsBad.slice(0, 6).join(' / ') : JSON.stringify({ 창: dsSeen.size }));
    check('아동 사용성: 화면 3종·글자 2종 창별 누르는 영역 48dp·겹침 없음', !bad.length && opened >= 12, bad.length ? bad.slice(0, 6).join(' / ') : JSON.stringify({ 창: opened, 검사: Object.values(seen).reduce((s, v) => s + v, 0) }));

    // v1.72 D1 마무리: 안내 상자·목록 줄·소제목 토큰, 폰 가로에서 설명 접기·목록 틈(창 전체 스크롤), 도감 자세히 보기 자리 (docs/DESIGN.md 13장)
    const ibBad = [], ibSeen = { box: 0, rows: 0, heads: 0, win: 0 }, ibInfo = {};
    for (const vp of [{ width: 800, height: 360 }, { width: 1280, height: 720 }]) {
      const { page, errs, ctx } = await newPage(browser, url, vp);
      const tag = vp.width + 'x' + vp.height;
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v10.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        const au = async st => { await sleep(350); const d = await P(() => window.__dbg.dsAudit1720 ? __dbg.dsAudit1720() : { bad: ['dsAudit1720 없음'], seen: {} }); ibSeen.win++; for (const k of ['box', 'rows', 'heads']) ibSeen[k] += d.seen[k] || 0; if (d.bad.length) ibBad.push(`${tag} ${st}: ${d.bad.join(', ')}`); };
        const open = async id => { await closeAll(); await P(i => document.getElementById(i)?.click(), id); await sleep(400); };
        for (const id of ['bQuest', 'bPet', 'bAch', 'bMet']) { await open(id); await au(id); }
        await open('bShop');
        const nT = await P(() => [...document.querySelectorAll('#shop .tabs button')].filter(b => b.offsetParent).length);
        for (let i = 0; i < nT; i++) { await P(i => [...document.querySelectorAll('#shop .tabs button')].filter(b => b.offsetParent)[i].click(), i); await au('장비점' + i); }
        await open('bDex');
        const dTab = r => P(r => [...document.querySelectorAll('#dex button[data-r]')].find(b => b.dataset.r === r)?.click(), r);
        for (const r of ['korea', 'rift', 'home', 'under', 'deep', 'shiny']) { await dTab(r); await au('도감 ' + r); }
        if (vp.height <= 500) {
          // 접힌 설명 눌러 펼치기 → 다른 탭 다녀와도 그대로 → 다시 눌러 접기
          await dTab('under'); await sleep(300);
          const h = [await P(() => document.querySelector('#dGrid .undIntro small')?.offsetHeight)];
          await page.click('#dGrid .undIntro', { position: { x: 30, y: 12 } }); await sleep(250);
          h.push(await P(() => document.querySelector('#dGrid .undIntro small')?.offsetHeight));
          await dTab('deep'); await sleep(250); await dTab('under'); await sleep(250);
          h.push(await P(() => document.querySelector('#dGrid .undIntro small')?.offsetHeight));
          await page.click('#dGrid .undIntro', { position: { x: 30, y: 12 } }); await sleep(250);
          h.push(await P(() => document.querySelector('#dGrid .undIntro small')?.offsetHeight));
          ibInfo.toggle = h;
          if (!(h[0] < h[1] && h[2] === h[1] && h[3] === h[0])) ibBad.push(`${tag} 안내 상자 펼치기·접기 ${h.join('/')}`);
          // v1.75 도감 위쪽 줄이기·지역 탭 붙이기 (DESIGN 14장): 친구 칸 시작 위치, 내렸을 때 탭이 제목 줄 아래 붙음, 내린 채 탭 바꾸면 고르기 줄이 탭 바로 아래
          await dTab('korea'); await sleep(300);
          const dhA = await P(() => window.__dbg.dexHead1750 ? __dbg.dexHead1750() : { bad: ['dexHead1750 없음'], info: {} });
          const tp = await P(() => { const c = document.querySelector('#dex>.card'); c.scrollTop = 600; const tr = document.querySelector('#dTabs').getBoundingClientRect(); const b = [...document.querySelectorAll('#dTabs button')].find(b => { const q = b.getBoundingClientRect(); return !b.classList.contains('on') && q.left >= tr.left + 4 && q.right <= tr.right - 4; }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: b.dataset.r }; });
          await sleep(250); await page.mouse.click(tp.x, tp.y); await sleep(450);
          const ta = await P(() => { const c = document.querySelector('#dex>.card'), t = c.querySelector('#dTabs').getBoundingClientRect(), f = c.querySelector('.dfl').getBoundingClientRect(); return { on: document.querySelector('#dTabs button.on')?.dataset.r, gap: Math.round(f.top - t.bottom), st: c.scrollTop }; });
          dhA.info.switch = { ...ta, want: tp.r }; ibInfo.dexHead = dhA.info;
          if (dhA.bad.length || ta.on !== tp.r || Math.abs(ta.gap) > 2 || ta.st <= 0) ibBad.push(`${tag} 도감 위쪽·탭 붙이기 ${dhA.bad.join(', ')} ${JSON.stringify(dhA.info)}`);
          // 창을 내린 채 친구 자세히 보기 → 보이는 자리에 열림, 닫으면 스크롤 그대로
          await dTab('korea'); await sleep(300);
          await P(() => { document.querySelector('#dex>.card').scrollTop = 420; }); await sleep(250);
          const pick = await P(() => { const c = document.querySelector('#dex>.card').getBoundingClientRect(); const lo = Math.max(c.top + 80, document.querySelector('#dTabs').getBoundingClientRect().bottom), hi = c.bottom - 20; const d = [...document.querySelectorAll('#dGrid .dc')].find(e => { const r = e.getBoundingClientRect(); return r.bottom > lo + 40 && r.top < hi - 40; }); if (!d) return null; const r = d.getBoundingClientRect(), x = r.left + r.width / 2, y = (Math.max(r.top, lo) + Math.min(r.bottom, hi)) / 2, h = document.elementFromPoint(x, y); return { x, y, hit: !!(h && h.closest('.dc') === d), hs: h ? (h.id || h.className || h.tagName) + '' : null }; });
          for (let k = 0; k < 3 && pick; k++) { await page.mouse.click(pick.x, pick.y); if (await page.waitForFunction(() => document.getElementById('dd').classList.contains('on'), null, { timeout: 3000 }).then(() => true, () => false)) break; }
          await sleep(300);
          const dd = await P(() => { const dd = document.getElementById('dd'), c = document.querySelector('#dex>.card'); const r = dd.getBoundingClientRect(), cr = c.getBoundingClientRect(); const x = document.getElementById('bDdX').getBoundingClientRect(); const hit = document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2); return { on: dd.classList.contains('on'), top: Math.round(r.top - cr.top), st: c.scrollTop, xHit: !!(hit && hit.closest('#bDdX')) }; });
          await P(() => document.getElementById('bDdX').click()); await sleep(250);
          dd.after = await P(() => ({ on: document.getElementById('dd').classList.contains('on'), st: document.querySelector('#dex>.card').scrollTop, dexOn: document.getElementById('dex').classList.contains('on') }));
          dd.pick = pick; ibInfo.dd = dd;
          if (!(dd.on && Math.abs(dd.top) <= 2 && dd.st > 100 && dd.xHit && !dd.after.on && dd.after.dexOn && dd.after.st === dd.st)) ibBad.push(`${tag} 친구 자세히 보기 자리 ${JSON.stringify(dd)}`);
        }
        const e = errDelta(errs, 0);
        if (e.length) ibBad.push(`${tag} 오류 ${e.slice(0, 3).join(' / ')}`);
      } catch (e) { ibBad.push(`${tag} ${e.message.split('\n')[0]}`); }
      await ctx.close();
    }
    check('안내 상자·목록 줄 하나로: 토큰·폰 가로 설명 접기·목록 틈·자세히 보기 자리·도감 위쪽·탭 붙이기(v1.75)', !ibBad.length && ibSeen.box >= 10 && ibSeen.rows >= 100 && ibSeen.heads >= 6, ibBad.length ? ibBad.slice(0, 6).join(' / ') : JSON.stringify({ ...ibSeen, ...ibInfo }));

    // v1.79 관찰 기록 도감 탭: 쌍안경 관찰 기록(save.trk.obs)이 도감 '📒 관찰' 탭에 그림 카드로, 가방 목록·길잡이에서 바로 열림, 자세히 보기 한 줄
    {
      const obBad = [], obInfo = {};
      for (const vp of [{ width: 800, height: 360 }, { width: 1280, height: 720 }]) {
        const { page, errs, ctx } = await newPage(browser, url, vp);
        const tag = vp.width + 'x' + vp.height;
        try {
          await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v10.json'), 'utf8') });
          await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
          await page.click('#bStart'); await sleep(1500);
          const P = (f, a) => page.evaluate(f, a);
          const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
          await closeAll();
          // 쌍안경 없음·기록 없음: 탭과 안내만
          // 시작 직후 지역 연출(cine) 중에는 도감이 안 열려요(paused) → 열릴 때까지 다시 눌러요
          await P(() => { __dbg.save.trk.obs = {}; });
          await page.waitForFunction(() => { if (document.querySelector('#dex').classList.contains('on')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.openObsDex179(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
          const e0 = await P(() => ({ a: __dbg.obsAudit179(), empty: !!document.querySelector('#dGrid .dempty') }));
          if (e0.a.bad.length || !e0.a.info.on || e0.a.info.cards !== 0 || !e0.empty) obBad.push(tag + ' 빈 관찰 탭 ' + JSON.stringify(e0));
          await closeAll();
          // 쌍안경 + 기록 9종(잡은 4·못 잡은 3·밤 2)
          const seed = await P(() => { const s = __dbg.save, SP = __dbg.SPECIES; s.gear.own.bino = 1; const a = SP.filter(x => s.dex[x.id]).slice(0, 4), b = SP.filter(x => !s.dex[x.id] && x.time !== 'night').slice(0, 3), c = SP.filter(x => x.time === 'night' && !s.dex[x.id] && !b.includes(x)).slice(0, 2);
            [...a, ...b, ...c].forEach(x => __dbg.obsRec178({ sp: x })); return { n: __dbg.obsN178(), caught: a.length, saved: Object.keys((JSON.parse(localStorage.getItem('summer-catch-v1')).trk || {}).obs || {}).length }; });
          obInfo.seed = seed; await sleep(500); await closeAll();
          // 가방 → 📒 → 도감에서 보기 (실제 누르기)
          for (let k = 0; k < 3; k++) {
            await closeAll(); await P(() => { document.querySelector('#bBag').click(); }); await sleep(400);
            await P(() => { const l = document.querySelector('#bagP .obs178l'); if (!(l && l.classList.contains('on'))) document.querySelector('#bagP button[data-obs178]').click(); }); await sleep(300);
            await page.click('#bagP button[data-obs179]');
            if (await page.waitForFunction(() => document.querySelector('#dex').classList.contains('on'), null, { timeout: 3000 }).then(() => true, () => false)) break;
          }
          await sleep(500);
          const t = await P(() => ({ a: __dbg.obsAudit179(), ds: __dbg.dsAudit1720(), dex: document.querySelector('#dex').classList.contains('on'), has: document.querySelectorAll('#dGrid .dc.ob179.has').length, stat: document.querySelector('#dStat').textContent }));
          obInfo[tag] = t.a.info;
          if (t.a.bad.length || t.ds.bad.length || !t.dex || !t.a.info.on || t.a.info.cards !== seed.n || seed.n !== 9 || seed.saved !== 9 || t.has !== seed.caught || !/관찰 기록 9종/.test(t.stat)) obBad.push(tag + ' 관찰 탭 ' + JSON.stringify({ ...t, seed }));
          // 못 잡은 친구 카드 → 자세히 보기(그림 보임 + 관찰 줄)
          const c = await P(() => { const d = document.querySelector('#dGrid .dc.ob179:not(.has)'); d.scrollIntoView({ block: 'center' }); const r = d.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
          await sleep(300); await page.mouse.click(c.x, c.y);
          await page.waitForFunction(() => document.getElementById('dd').classList.contains('on'), null, { timeout: 4000 }).catch(() => {});
          const d = await P(() => ({ on: document.getElementById('dd').classList.contains('on'), note: !!document.querySelector('#dd .obF179'), filt: document.getElementById('ddImg').style.filter }));
          if (!d.on || !d.note || d.filt) obBad.push(tag + ' 자세히 보기 ' + JSON.stringify(d));
          await P(() => document.getElementById('bDdX').click()); await closeAll();
          // 다음 목표 길잡이 → 관찰 탭
          let g = null;
          for (let k = 0; k < 3 && !g; k++) {
            await closeAll(); await P(() => document.querySelector('#bQuest').click()); await sleep(500);
            g = await P(() => { const b = document.querySelector('#g1300 .g1300-obs button'); if (!b) return null; b.click(); return true; }); await sleep(500);
            if (g && !(await P(() => document.querySelector('#dex').classList.contains('on')))) g = null;
          }
          if (!g) g = await P(() => !!document.querySelector('#g1300 .g1300-obs')) ? 'dex 안 열림' : null;
          const gg = await P(() => ({ dex: document.querySelector('#dex').classList.contains('on'), tab: document.querySelector('#dTabs button.on')?.dataset.r }));
          if (!g || !gg.dex || gg.tab !== 'obs') obBad.push(tag + ' 길잡이 ' + JSON.stringify({ g, gg }));
          const e = errDelta(errs, 0);
          if (e.length) obBad.push(tag + ' 오류 ' + e.slice(0, 3).join(' / '));
        } catch (e) { obBad.push(tag + ' ' + e.message.split('\n')[0]); }
        await ctx.close();
      }
      check('관찰 기록 도감 탭: 그림 카드·가방·길잡이에서 열림·자세히 보기(v1.79)', !obBad.length, obBad.length ? obBad.slice(0, 4).join(' / ') : JSON.stringify(obInfo));
    }
  }

  // ---------- 1-3b) 6부 (v1.88): 3부가 로컬 10분 제한에 가까워져(582초) v1.82 이후 탐험 미션·쌍안경·사진·도감 퀴즈 점검을 6부로 나눠요 ----------
  if (!QUICK && (!PART || PART === 6)) {
    // v1.82 탐험 미션: 쌍안경이 있으면 일일 미션 하나가 탐험 미션(쌍안경 없으면 예전과 같은 미션), 미션 창 바로가기(낮 '밤 되기'·밤 '쌍안경'), 살펴보기·눈빛 만남으로 진행, 보상, 밤 알림
    {
      const xBad = [], xInfo = {};
      const vp = { width: 800, height: 360 };
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll();
        // 고르기: 쌍안경 없으면 예전 함수와 같은 미션, 있으면 셋째가 탐험 미션
        const pk = await P(() => ({ no: __dbg.qPick182(false, false), orig: __dbg.qPick182(false, true), own: __dbg.qPick182(true, false), K: __dbg.QX182.map(m => m.k) }));
        xInfo.pick = pk;
        if (pk.no.join() !== pk.orig.join() || pk.no.length !== 3 || pk.no.some(k => pk.K.includes(k.split(':')[0]))) xBad.push('쌍안경 없을 때 미션 ' + JSON.stringify(pk));
        if (pk.own.length !== 3 || pk.own.filter(k => pk.K.includes(k.split(':')[0])).length !== 1 || !pk.K.includes(pk.own[2].split(':')[0]) || pk.own.slice(0, 2).join() !== pk.orig.slice(0, 2).join()) xBad.push('쌍안경 있을 때 미션 ' + JSON.stringify(pk));
        // 쌍안경 + 오늘 미션 셋째 = 밤 쌍안경 2마리, 낮
        await P(() => { const s = __dbg.save; s.gear.own.bino = 1; s.q.day = 'x'; __dbg.qEnsure(); s.q.list[2] = { k: 'nbino', g: 2, n: 0, c: false }; __dbg.setNight(false); });
        await page.waitForFunction(() => { if (document.querySelector('#quest').classList.contains('on')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bQuest').click(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await sleep(400);
        const b1 = await P(() => { const b = document.querySelector('#qBody button[data-q182]'); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { t: b.textContent, w: b.offsetWidth, h: b.offsetHeight, x: r.x + r.width / 2, y: r.y + r.height / 2, dis: b.disabled, ds: __dbg.dsAudit1720().bad.length }; });
        xInfo.day = b1;
        if (!b1 || b1.t !== '🌙 밤 되기' || b1.h < 48 || b1.w < 48 || b1.dis || b1.ds) xBad.push('낮 바로가기 ' + JSON.stringify(b1));
        if (b1) {
          await sleep(200); await page.mouse.click(b1.x, b1.y);
          await page.waitForFunction(() => document.body.classList.contains('bino134'), null, { timeout: 8000 }).catch(() => {});
          const g = await P(() => ({ night: __dbg.night178, bino: document.body.classList.contains('bino134'), quest: document.querySelector('#quest').classList.contains('on'), go: __dbg.X182.go }));
          xInfo.go = g;
          if (!g.night || !g.bino || g.quest || g.go < 1) xBad.push('밤 되기 누름 ' + JSON.stringify(g));
          const nt = await page.waitForFunction(() => __dbg.X182.night >= 1 ? __dbg.X182.lastNight : null, null, { timeout: 5000 }).then(h => h.jsonValue(), () => null);
          if (!nt || !/밤에 쌍안경으로 친구 2마리/.test(nt)) xBad.push('밤 알림 ' + JSON.stringify(nt));
        }
        // 살펴보기 2마리(같은 친구 두 번은 한 번) → 완료 → 받기
        // 느린 CI에서는 쌍안경을 든 사이 게임이 먼저 한 마리를 셀 수 있어요(v1.86) → 0에서 다시 세고, 같은 친구 두 번은 한 번만 오르는지 봐요
        const sp = await P(() => { const q = __dbg.save.q.list[2]; q.n = 0; q.c = false; const C = __dbg.crs().filter(c => !c.gone && !c.tut); const a = C[0]; __dbg.look182ev(a); const na = q.n; __dbg.look182ev(a); const n1 = q.n; for (const c of C.slice(1, 8)) { if (q.n >= 2) break; __dbg.look182ev(c); } return { na, n1, n2: q.n }; });
        xInfo.spot = sp;
        if (sp.na > 1 || sp.n1 !== sp.na || sp.n2 !== 2) xBad.push('살펴보기 진행 ' + JSON.stringify(sp));
        await P(() => __dbg.binoOff134(true)); await closeAll();
        await page.waitForFunction(() => { if (document.querySelector('#quest').classList.contains('on')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bQuest').click(); return false; }, null, { timeout: 30000, polling: 700 }).catch(() => {});
        const cl = await P(() => { const b = document.querySelector('#qBody button[data-q="d2"]'); if (!b || b.disabled) return { no: true, t: b && b.textContent }; const c0 = __dbg.save.coins, s0 = __dbg.save.stars; b.click(); return { dc: __dbg.save.coins - c0, c: __dbg.save.q.list[2].c, go: !!document.querySelector('#qBody button[data-q182]') }; });
        xInfo.claim = cl;
        if (cl.no || cl.dc !== 70 || !cl.c) xBad.push('보상 받기 ' + JSON.stringify(cl));
        await closeAll();
        // 눈빛 미션: 밤 바로가기 이름은 '쌍안경', 만나면 진행(같은 개체 한 번)
        await P(() => { __dbg.save.q.list[1] = { k: 'eyeF', g: 1, n: 0, c: false }; __dbg.renderQuest(); });
        const b2 = await P(() => { const b = document.querySelector('#qBody button[data-q182]'); return b ? b.textContent : null; });
        if (b2 !== '🔭 쌍안경') xBad.push('밤 바로가기 이름 ' + JSON.stringify(b2));
        const ew = await P(() => { const c = __dbg.crs().find(c => !c.gone && c.sp); __dbg.eyeWin181(c); const n1 = __dbg.save.q.list[1].n; __dbg.eyeWin181(c); return { n1, n2: __dbg.save.q.list[1].n }; });
        xInfo.eye = ew;
        if (ew.n1 !== 1 || ew.n2 !== 1) xBad.push('눈빛 만남 진행 ' + JSON.stringify(ew));
        const sv = await P(() => { const s = JSON.parse(localStorage.getItem('summer-catch-v1')); return { v: s.v, k: s.q.list.map(m => m.k + ':' + m.n + (m.c ? 'c' : '')).join(), err: __dbg.X182.err }; });
        xInfo.saved = sv;
        if (sv.v !== 13 || sv.k.indexOf('eyeF:1') < 0 || sv.k.indexOf('nbino:2c') < 0 || sv.err) xBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) xBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { xBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('탐험 미션 (v1.82): 쌍안경 있으면 일일 미션 하나·바로가기·살펴보기/눈빛 진행·보상·밤 알림', !xBad.length, xBad.length ? xBad.slice(0, 5).join(' / ') : JSON.stringify(xInfo));
    }

    // v1.83 쌍안경 알아보기: 쌍안경이 없으면 미션 창에 '쌍안경이 생기면 탐험 미션' 줄(코인 n/600·보러 가기 → 장비점 아이템 탭 쌍안경 줄 반짝), 사면 줄 없음, 처음 밤·덤불 바스락에 한 번씩 안내
    for (const vp of [{ width: 800, height: 360 }, { width: 1280, height: 720 }]) {
      const yBad = [], yInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        // 시작 직후 연출 등으로 paused()면 미션 창이 조용히 안 열려요 → 열릴 때까지 다시 눌러요
        const openQ = () => page.waitForFunction(() => { if (document.querySelector('#quest').classList.contains('on')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bQuest').click(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await closeAll();
        await P(() => { const s = __dbg.save; delete s.gear.own.bino; delete s.gear.own.bino2; s.coins = 320; });
        await openQ(); await sleep(400);
        const c1 = await P(() => { const r = document.querySelector('#qBody .qb183'); if (!r) return null; r.scrollIntoView({ block: 'center' }); const b = r.querySelector('button[data-b183]'), rb = b.getBoundingClientRect(); return { t: r.innerText.replace(/\n/g, ' | '), w: b.offsetWidth, h: b.offsetHeight, x: rb.x + rb.width / 2, y: rb.y + rb.height / 2, daily: !!r.nextElementSibling?.querySelector('button[data-q="bonus"]'), ds: __dbg.dsAudit1720().bad.length }; });
        yInfo.card = c1 && { w: c1.w, h: c1.h, daily: c1.daily, ds: c1.ds };
        if (!c1 || !/320 \/ 600/.test(c1.t) || c1.w < 48 || c1.h < 48 || !c1.daily || c1.ds) yBad.push('미션 창 쌍안경 줄 ' + JSON.stringify(c1));
        if (c1) {
          await sleep(200); await page.mouse.click(c1.x, c1.y);
          await page.waitForFunction(() => document.querySelector('#shop').classList.contains('on') && __dbg.B183.focus >= 1, null, { timeout: 15000 }).catch(() => {});
          const s1 = await P(() => { const r = document.querySelector('#sBody .bino134'), bd = document.querySelector('#sBody'); if (!r) return { none: 1, shop: document.querySelector('#shop').classList.contains('on') }; const rr = r.getBoundingClientRect(), br = bd.getBoundingClientRect(); return { shop: document.querySelector('#shop').classList.contains('on'), quest: document.querySelector('#quest').classList.contains('on'), tab: document.querySelector('#sTabs button.on')?.dataset.t, pulse: r.classList.contains('pulse183'), inView: rr.top >= br.top - 2 && rr.bottom <= br.bottom + 2, more: /탐험 미션/.test(r.innerText), go: __dbg.B183.go, focus: __dbg.B183.focus }; });
          yInfo.shop = s1;
          if (!s1.shop || s1.quest || s1.tab !== 'item' || !s1.pulse || !s1.inView || !s1.more || s1.go !== 1) yBad.push('보러 가기 ' + JSON.stringify(s1));
        }
        await closeAll(); await P(() => { __dbg.save.coins = 900; }); await openQ(); await sleep(300);
        const c2 = await P(() => document.querySelector('#qBody .qb183')?.innerText || '');
        if (!/살 수 있어요/.test(c2)) yBad.push('600 모았을 때 ' + JSON.stringify(c2));
        await closeAll(); await P(() => { __dbg.save.gear.own.bino = 1; }); await openQ(); await sleep(300);
        const c3 = await P(() => ({ card: !!document.querySelector('#qBody .qb183'), row: /탐험 미션도 생겨요/.test(document.querySelector('#sBody .bino134')?.innerText || '') }));
        if (c3.card) yBad.push('쌍안경이 있는데 줄이 보임');
        // 처음 밤(쌍안경 없을 때 한 번) · 덤불 바스락(흔적을 찾은 숨은 동물 15m 안)
        await closeAll();
        await P(() => { const s = __dbg.save; delete s.gear.own.bino; delete s.tips.bino183n; delete s.tips.bino183d; delete s.tips.bino134buy; s.coins = Math.min(s.coins, 500); __dbg.setNight(false); __dbg.toggleNight(); });
        await page.waitForFunction(() => __dbg.save.tips.bino183n, null, { timeout: 15000 }).catch(() => {});
        const g = await P(() => { __dbg.setNight(false); let r = null; for (let i = 0; i < 6 && !r; i++) r = __dbg.hidSpawn127('gorani'); if (!r) return null; const H = __dbg.H127.last.h127; H.picked = true; H.near = false; const pl = __dbg.player; pl.x = r.x + 12; pl.z = r.z; window.__hz183 = { r, H, c: __dbg.H127.last }; return 1; });
        // v1.85: 느린 CI에서 '바스락'(tipD)이 늦게 오면 3초 뒤 안내가 끝나기 전에 기다림이 끝났어요(#210) → 90초
        // v1.87: 로컬에서도 tipD 0으로 실패(숨은 동물 옆에 한 번만 세워 두면 밀리거나 near가 이미 켜진 채라 '처음 가까워짐'이 안 생김) → 바스락이 올 때까지 매번 12m 옆에 다시 세우고 near를 끔
        // v1.110: 진짜 원인 — v1.34 '쌍안경 사러 가요' 팁(bino134buy, 4초마다 코인 600+ 이고 발자국 기록이 있으면)이 먼저 뜨면 v1.83 덤불 안내는 일부러 안 나와요(실패 기록 tips에 bino134buy) → 코인 500으로 낮추고 기다리는 동안 bino134buy를 지움
        // v1.109: CI #273(1280x720)에서 또 tipD 0 — 12m 옆 한 자리만 쓰면 지형·물·지도 끝에 밀려 15m 밖이 될 수 있어요 → 네 방향을 돌아가며 세우고, 속도 0·#att 닫기, 거리 기록. 같은 친구로 9초 안에 안 오면 새 고라니(H는 c.h127을 매번 다시 읽음)
        if (g) await page.waitForFunction(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); if (__dbg.save.tips.bino183d) return true; if (!__dbg.B183.tipD) delete __dbg.save.tips.bino134buy; let Z = window.__hz183; if (__dbg.B183.tipD) return false; if (!Z || !Z.c || Z.c.gone || !Z.c.h127 || !Z.c.h127.hid || !__dbg.crs().includes(Z.c) || (window.__hzk183 || 0) % 15 === 14) { window.__hzr183 = (window.__hzr183 || 0) + 1; __dbg.setNight(false); const r = __dbg.hidSpawn127('gorani'); Z = window.__hz183 = r ? { r, H: __dbg.H127.last.h127, c: __dbg.H127.last } : null; } if (Z) { const pl = __dbg.player, k = (window.__hzk183 = (window.__hzk183 || 0) + 1), a = k * Math.PI / 2; (window.__hzd183 = window.__hzd183 || []).push(Math.round(Math.hypot(pl.x - Z.r.x, pl.z - Z.r.z))); if (window.__hzd183.length > 8) window.__hzd183.shift(); const Hh = Z.c.h127; Hh.picked = true; Hh.near = false; pl.x = Z.c.pos.x + 12 * Math.cos(a); pl.z = Z.c.pos.z + 12 * Math.sin(a); try { pl.speed = 0; } catch (e) {} } return false; }, null, { timeout: 90000, polling: 600 }).catch(() => {});
        const tp = await P(() => ({ n: __dbg.save.tips.bino183n || 0, d: __dbg.save.tips.bino183d || 0, B: __dbg.B183, dist: window.__hzd183 || null, k: window.__hzk183 || 0, re: window.__hzr183 || 0, same: !!(window.__hz183 && window.__hz183.H === window.__hz183.c.h127), cnear: window.__hz183?.c?.h127?.near, inCr: !!(window.__hz183 && __dbg.crs().includes(window.__hz183.c)), bino: __dbg.binoLv134?.(), tips: Object.keys(__dbg.save.tips).filter(k => /bino/.test(k)), P: !!__dbg.paused?.() }));
        yInfo.tips = { n: tp.n, d: tp.d, hid: !!g };
        if (!tp.n || (g && !tp.d) || tp.B.err) yBad.push('안내 ' + JSON.stringify(tp));
        const sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (sv !== 13) yBad.push('저장 버전 ' + sv);
        const e = errDelta(errs, 0);
        if (e.length) yBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { yBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`쌍안경 알아보기 (v1.83) ${vp.width}x${vp.height}: 미션 창 줄·보러 가기·장비점 쌍안경 줄·사면 사라짐·밤/덤불 안내`, !yBad.length, yBad.length ? yBad.slice(0, 5).join(' / ') : JSON.stringify(yInfo));
    }

    // v1.84 쌍안경 사진첩: 쌍안경을 들면 📷 사진 버튼 → 렌즈 장면을 기기 안 사진첩(따로 칸, 20장)에 → 도감 📷 사진 탭·크게 보기·두 번 눌러 지우기, 공간이 모자라면 사진부터 줄임
    for (const vp of [{ width: 800, height: 360 }, { width: 1280, height: 720 }]) {
      const zBad = [], zInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll();
        await P(() => { const s = __dbg.save; s.gear.own.bino = 1; s.tips.bino134 = 1; localStorage.removeItem(__dbg.phKey184()); });
        // 시작 직후 연출 등으로 paused()면 쌍안경이 안 들려요 → 들릴 때까지 다시
        await page.waitForFunction(() => { if (document.body.classList.contains('bino134')) return true; const s = __dbg.save; s.gear = s.gear || {}; s.gear.own = s.gear.own || {}; s.gear.own.bino = s.gear.own.bino || 1; s.tips.bino134 = 1; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); if (__dbg.cine) __dbg.cine.skip = true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const r = __dbg.binoOn134(); window.__bw184 = { r, n: ((window.__bw184 || {}).n || 0) + 1, own: s.gear.own.bino, why: typeof __dbg.binoWhy134 === 'function' ? __dbg.binoWhy134() : '?', toast: document.querySelector('#toast').textContent.slice(0, 40), ov: [...document.querySelectorAll('.ov.on')].map(o => o.id).join(',') }; return false; }, null, { timeout: 60000, polling: 700 }).catch(() => {});
        await sleep(600);
        // 업적·보상 알림 같은 잠깐 뜨는 것이 사진 버튼을 덮으면 누름이 그쪽으로 가요 → 버튼이 맨 위가 될 때까지 알림·창을 닫으며 기다리고, 덮은 것을 기록해요
        await page.waitForFunction(() => { const b = document.querySelector('#binoP'); if (!b) return false; const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (e && (e === b || b.contains(e))) return true; window.__bh184 = e ? String(e.id || e.className || e.tagName).slice(0, 40) : null; document.querySelector('#toast')?.classList.remove('on'); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return false; }, null, { timeout: 15000, polling: 300 }).catch(() => {});
        const b0 = await P(() => { const b = document.querySelector('#binoP'), r = b.getBoundingClientRect(), x = document.querySelector('#binoX').getBoundingClientRect(); const ov = (a, c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
          return { bino: document.body.classList.contains('bino134'), disp: getComputedStyle(b).display, w: b.offsetWidth, h: b.offsetHeight, x: r.x + r.width / 2, y: r.y + r.height / 2, in: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, ovX: ov(r, x), aud: __dbg.hudBtnAudit1700().bad, hud: __dbg.hudAudit1220 ? __dbg.hudAudit1220().bad : [], hit: (document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) || {}).closest?.('#binoP') ? 1 : 0 }; });
        zInfo.btn = { w: b0.w, h: b0.h, in: b0.in, hit: b0.hit };
        if (!b0.bino || b0.disp === 'none' || b0.w < 48 || b0.h < 48 || !b0.in || b0.ovX || b0.aud.length || (b0.hud || []).length || !b0.hit) zBad.push('사진 버튼 ' + JSON.stringify(b0) + ' 켜기 ' + JSON.stringify(await P(() => window.__bw184 || null)) + ' 가림 ' + JSON.stringify(await P(() => window.__bh184 || null)));
        // 찰칵: 버튼을 눌러요(느린 PC는 다음 화면이 그려질 때 찍혀요)
        await page.mouse.click(b0.x, b0.y);
        await page.waitForFunction(() => __dbg.PH184.shots >= 1 || __dbg.PH184.blank || __dbg.PH184.err, null, { timeout: 30000 }).catch(() => {});
        const s1 = await P(() => { const a = __dbg.phList184(), p = a[0]; return { n: a.length, img: p ? p.img.slice(0, 23) : null, len: p ? p.img.length : 0, reg: p && p.reg, P: { shots: __dbg.PH184.shots, blank: __dbg.PH184.blank, err: __dbg.PH184.err, fail: __dbg.PH184.fail }, toast: document.querySelector('#toast').textContent }; });
        zInfo.shot = { n: s1.n, len: s1.len, reg: s1.reg };
        if (s1.n !== 1 || s1.img !== 'data:image/jpeg;base64,' || s1.len < 3000 || !s1.reg || s1.P.blank || s1.P.err) zBad.push('찍기 ' + JSON.stringify(s1));
        // 이름 규칙: 못 잡은 친구는 '처음 보는 친구', 잡으면 진짜 이름(같은 사진)
        const nm = await P(() => { const s = __dbg.save, id = Object.keys(__dbg.SPI).find(k => __dbg.SPI[k].reg === 'korea' && !s.dex[k]); const a = __dbg.phList184(); a.push({ t: Date.now() + 5, reg: 'korea', rn: '한국 시골', sp: id, d: 12, night: true, img: a[0].img }); __dbg.phPut184(a);
          const n1 = __dbg.phList184().length; return { id, n1 }; });
        await closeAll(); await P(() => __dbg.binoOff134(true));
        await page.waitForFunction(() => { if (document.querySelector('#dex').classList.contains('on') && document.querySelector('#dTabs button.on')?.dataset.r === 'ph184') return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.openPh184(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await sleep(400);
        const al = await P(id => { const cs = [...document.querySelectorAll('#dGrid .ph184c')], c = cs[0], dfl = document.querySelector('#dex .dfl'); return { tab: document.querySelector('#dTabs button.on')?.dataset.r, cards: cs.length, first: c && c.querySelector('.pn').textContent, w: c && c.offsetWidth, h: c && c.offsetHeight, dfl: dfl ? getComputedStyle(dfl).display : 'none', ds: __dbg.dsAudit1720().bad, sp: __dbg.SPI[id].name }; }, nm.id);
        zInfo.album = { cards: al.cards, first: al.first, w: al.w, h: al.h };
        if (al.tab !== 'ph184' || al.cards !== 2 || !/처음 보는 친구/.test(al.first || '') || al.w < 48 || al.h < 48 || al.dfl !== 'none' || al.ds.length) zBad.push('사진첩 ' + JSON.stringify(al));
        await P(id => { __dbg.save.dex[id] = { n: 1, t: Date.now() }; __dbg.renderDex(); }, nm.id);
        const al2 = await P(() => document.querySelector('#dGrid .ph184c .pn')?.textContent || '');
        if (!al2.includes(al.sp)) zBad.push('잡은 뒤 이름 ' + JSON.stringify([al2, al.sp]));
        await P(id => { delete __dbg.save.dex[id]; }, nm.id);
        // 크게 보기 → 지우기 한 번(안 지워짐) → 두 번(지워짐)
        const c0 = await P(() => { const c = document.querySelector('#dGrid .ph184c'); c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return [r.x + r.width / 2, r.y + Math.min(r.height / 2, 40)]; });
        await page.mouse.click(c0[0], c0[1]);
        await page.waitForFunction(() => document.querySelector('#phV184').classList.contains('on'), null, { timeout: 8000 }).catch(() => {});
        const v1 = await P(() => { const v = document.querySelector('#phV184'), d = v.querySelector('button[data-pv="del"]'), k = v.querySelector('button[data-pv="back"]'); if (!d) return { on: v.classList.contains('on') }; const rd = d.getBoundingClientRect(), rk = k.getBoundingClientRect(), im = v.querySelector('img').getBoundingClientRect();
          return { on: v.classList.contains('on'), dw: d.offsetWidth, dh: d.offsetHeight, kw: k.offsetWidth, kh: k.offsetHeight, inV: rd.bottom <= innerHeight && rk.bottom <= innerHeight && rd.right <= innerWidth && im.top >= 0 && im.bottom <= innerHeight, imw: Math.round(im.width), x: rd.x + rd.width / 2, y: rd.y + rd.height / 2 }; });
        zInfo.view = { imw: v1.imw, dh: v1.dh };
        if (!v1.on || v1.dw < 48 || v1.dh < 48 || v1.kw < 48 || v1.kh < 48 || !v1.inV || v1.imw < 200) zBad.push('크게 보기 ' + JSON.stringify(v1));
        if (v1.x) {
          await page.mouse.click(v1.x, v1.y); await sleep(250);
          const d1 = await P(() => { const d = document.querySelector('#phV184 button[data-pv="del"]'), r = d && d.getBoundingClientRect(); return { n: __dbg.phList184().length, t: d && d.textContent, x: r && r.x + r.width / 2, y: r && r.y + r.height / 2, moved: -1 }; });
          if (d1.x != null) d1.moved = Math.round(Math.abs(d1.x - v1.x) + Math.abs(d1.y - v1.y));
          zInfo.moved = d1.moved; await page.mouse.click(v1.x, v1.y); await sleep(400);
          const d2 = await P(() => ({ n: __dbg.phList184().length, on: document.querySelector('#phV184').classList.contains('on'), cards: document.querySelectorAll('#dGrid .ph184c').length }));
          zInfo.del = [d1.n, d2.n];
          if (d1.n !== 2 || !/정말/.test(d1.t || '') || d1.moved > 8 || d2.n !== 1 || d2.on || d2.cards !== 1) zBad.push('지우기 ' + JSON.stringify([d1, d2]));
        }
        // 20장이 넘으면 가장 오래된 사진부터 빠져요 · 저장 공간이 모자라면 사진을 절반으로 줄여요
        const cap = await P(() => { const im = __dbg.phList184()[0].img, a = []; for (let i = 0; i < 25; i++) a.push({ t: 1000 + i, reg: 'korea', img: im }); __dbg.phPut184(a); const n0 = __dbg.phList184().length;
          const f = __dbg.storeFree117(); const n1 = __dbg.phList184().length; return { n0, f, n1 }; });
        zInfo.cap = cap;
        if (cap.n0 !== 25 || !cap.f || cap.n1 !== 12) zBad.push('공간 줄이기 ' + JSON.stringify(cap));
        await closeAll(); await P(() => { const im = __dbg.phList184()[0].img, a = []; for (let i = 0; i < 20; i++) a.push({ t: 1000 + i, reg: 'korea', img: im }); __dbg.phPut184(a); });
        await page.waitForFunction(() => { if (document.body.classList.contains('bino134')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.binoOn134(); return false; }, null, { timeout: 30000, polling: 700 }).catch(() => {});
        const sh0 = await P(() => __dbg.PH184.shots);
        await P(() => document.querySelector('#binoP').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
        await page.waitForFunction(n => __dbg.PH184.shots > n || __dbg.PH184.err, sh0, { timeout: 30000 }).catch(() => {});
        const full = await P(() => { const a = __dbg.phList184(); return { n: a.length, oldest: a[0].t, full: __dbg.PH184.full }; });
        zInfo.full = full;
        if (full.n !== 20 || full.oldest === 1000 || full.full < 1) zBad.push('20장 넘을 때 ' + JSON.stringify(full));
        const sv = await P(() => { const j = localStorage.getItem('summer-catch-v1'); return { v: JSON.parse(j).v, img: j.includes('data:image') }; });
        if (sv.v !== 13 || sv.img) zBad.push('저장 ' + JSON.stringify(sv));
        await P(() => localStorage.removeItem(__dbg.phKey184()));
        const e = errDelta(errs, 0);
        if (e.length) zBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { zBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`쌍안경 사진첩 (v1.84) ${vp.width}x${vp.height}: 사진 버튼·찰칵·도감 사진 탭·이름 규칙·크게 보기·두 번 눌러 지우기·20장·공간 줄이기`, !zBad.length, zBad.length ? zBad.slice(0, 5).join(' / ') : JSON.stringify(zInfo));
    }

    // v1.85 사진 미션·관찰 일기: 탐험 미션 '친구 사진 n장 찍기'(바로가기 '📷 사진 찍기'·서로 다른 친구만 ·보상), 사진첩 날짜별 일기 머리 줄·카드 시간
    {
      const wBad = [], wInfo = {};
      const vp = { width: 800, height: 360 };
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        const openQ = () => page.waitForFunction(() => { if (document.querySelector('#quest').classList.contains('on')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bQuest').click(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await closeAll();
        const pk = await P(() => __dbg.QX182.map(m => m.k));
        if (!pk.includes('photo')) wBad.push('탐험 미션 목록 ' + pk.join());
        await P(() => { const s = __dbg.save; s.gear.own.bino = 1; s.tips.bino134 = 1; s.tips.bino184 = 1; s.q.day = 'x'; __dbg.qEnsure(); s.q.list[2] = { k: 'photo', g: 2, n: 0, c: false }; localStorage.removeItem(__dbg.phKey184()); });
        await openQ(); await sleep(400);
        const b1 = await P(() => { const b = document.querySelector('#qBody button[data-q182]'); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { t: b.textContent, row: /친구 사진 2장/.test(b.closest('.qi')?.innerText || ''), w: b.offsetWidth, h: b.offsetHeight, x: r.x + r.width / 2, y: r.y + r.height / 2, ds: __dbg.dsAudit1720().bad.length }; });
        wInfo.go = b1 && { t: b1.t, w: b1.w, h: b1.h };
        if (!b1 || b1.t !== '📷 사진 찍기' || !b1.row || b1.w < 48 || b1.h < 48 || b1.ds) wBad.push('바로가기 ' + JSON.stringify(b1));
        if (b1) { await sleep(200); await page.mouse.click(b1.x, b1.y); }
        await page.waitForFunction(() => { if (document.body.classList.contains('bino134')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.binoOn134(); return false; }, null, { timeout: 30000, polling: 700 }).catch(() => {});
        // 같은 친구 두 번(한 번만) → 다른 친구(2/2 완료)
        const shoot = async who => { const n = await P(w => { const C = __dbg.crs().filter(c => !c.gone && !c.tut && c.sp && __dbg.SPI[c.sp.id] && !(c.h127 && c.h127.hid)); if (!window.__ca185 || window.__ca185.gone) window.__ca185 = C[0]; __dbg.X185.force = w ? C.find(c => c !== window.__ca185) : window.__ca185; return __dbg.PH184.shots; }, who);
          await P(() => document.querySelector('#binoP').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
          await page.waitForFunction(n => __dbg.PH184.shots > n || __dbg.PH184.blank || __dbg.PH184.err, n, { timeout: 30000 }).catch(() => {});
          return P(() => ({ n: __dbg.save.q.list[2].n, c: __dbg.save.q.list[2].c, ev: __dbg.X185.ev, dup: __dbg.X185.dup, sp: __dbg.PH184.last && __dbg.PH184.last.sp, blank: __dbg.PH184.blank })); };
        const r1 = await shoot(0), r2 = await shoot(0), r3 = await shoot(1);
        wInfo.shots = [r1.n, r2.n, r3.n, r3.dup];
        if (r1.n !== 1 || r2.n !== 1 || r2.dup < 1 || r3.n !== 2 || !r3.sp) wBad.push('사진 미션 진행 ' + JSON.stringify([r1, r2, r3]));
        await P(() => __dbg.binoOff134(true)); await closeAll(); await openQ(); await sleep(300);
        const cl = await P(() => { const b = document.querySelector('#qBody button[data-q="d2"]'); if (!b || b.disabled) return { no: true, t: b && b.textContent }; const c0 = __dbg.save.coins; b.click(); return { dc: __dbg.save.coins - c0, c: __dbg.save.q.list[2].c }; });
        wInfo.claim = cl;
        if (cl.no || cl.dc !== 60 || !cl.c) wBad.push('보상 ' + JSON.stringify(cl));
        // 사진첩 일기: 오늘 + 사흘 전(밤 풍경) + 나흘 전(잡은 친구)
        await closeAll();
        await P(() => { const a = __dbg.phList184(), im = a[0].img, n = Date.now(), id = Object.keys(__dbg.SPI).find(k => __dbg.save.dex[k]); window.__w185 = __dbg.SPI[id].name;
          a.push({ t: n - 3 * 864e5, reg: 'korea', rn: '한국 시골', night: true, img: im }, { t: n - 4 * 864e5, reg: 'korea', rn: '한국 시골', sp: id, d: 9, img: im }); __dbg.phPut184(a.sort((x, y) => x.t - y.t)); });
        await page.waitForFunction(() => { if (document.querySelector('#dex').classList.contains('on') && document.querySelector('#dTabs button.on')?.dataset.r === 'ph184') return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.openPh184(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await sleep(400);
        const al = await P(() => { const D = [...document.querySelectorAll('#dGrid .phDay185')]; return { days: D.map(e => e.innerText.replace(/\n/g, ' | ')), w: D[0] && D[0].offsetWidth, gw: document.querySelector('#dGrid .phG184')?.offsetWidth, cards: document.querySelectorAll('#dGrid .ph184c').length, pm: [...document.querySelectorAll('#dGrid .ph184c .pm')].map(e => e.textContent), ds: __dbg.dsAudit1720().bad, nm: window.__w185, err: __dbg.X185.err || __dbg.PH184.err }; });
        wInfo.album = { days: al.days.length, cards: al.cards };
        if (al.days.length !== 3 || !/^📔 오늘/.test(al.days[0]) || !/3장/.test(al.days[0]) || !/밤 사진 1장/.test(al.days[1]) || !al.days[2].includes(al.nm) || al.cards !== 5 || al.pm.some(t => !/\d\d:\d\d$/.test(t) || /월/.test(t)) || Math.abs(al.w - al.gw) > 2 || al.ds.length || al.err) wBad.push('관찰 일기 ' + JSON.stringify(al));
        const sv = await P(() => { const j = localStorage.getItem('summer-catch-v1'); return { v: JSON.parse(j).v, img: j.includes('data:image') }; });
        if (sv.v !== 13 || sv.img) wBad.push('저장 ' + JSON.stringify(sv));
        await P(() => localStorage.removeItem(__dbg.phKey184()));
        const e = errDelta(errs, 0);
        if (e.length) wBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { wBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('사진 미션·관찰 일기 (v1.85) 800x360: 바로가기·서로 다른 친구만 세기·보상·날짜별 일기 줄·카드 시간', !wBad.length, wBad.length ? wBad.slice(0, 5).join(' / ') : JSON.stringify(wInfo));
    }

    // v1.86 내 사진이 도감 친구 카드에: 카드 📷 배지·자세히 보기 '내가 찍은 사진' 줄(못 잡은 친구 안내)·크게 보기 📖 도감 버튼 → 그 친구 자세히 보기
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const xBad = [], xInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const ids = await P(() => { const s = __dbg.save, S = __dbg.SPI, ks = Object.keys(S).filter(k => S[k].reg === 'korea'); s.gear.own.bino = 1;
          const A = ks.find(k => s.dex[k]), B = ks.find(k => !s.dex[k]); const c = document.createElement('canvas'); c.width = 360; c.height = 206; const g = c.getContext('2d'); g.fillStyle = '#4a8a3a'; g.fillRect(0, 0, 360, 206); g.fillStyle = '#e33'; g.fillRect(150, 80, 60, 40); const im = c.toDataURL('image/jpeg', .72), n = Date.now();
          localStorage.removeItem(__dbg.phKey184()); __dbg.phPut184([{ t: n - 3 * 864e5, reg: 'korea', rn: '한국 시골', sp: A, d: 12, img: im }, { t: n - 864e5, reg: 'korea', rn: '한국 시골', sp: B, d: 22, night: true, img: im }, { t: n - 3600e3, reg: 'korea', rn: '한국 시골', img: im }, { t: n - 60e3, reg: 'korea', rn: '한국 시골', sp: A, d: 8, img: im }]);
          return { A, B, An: S[A].name }; });
        // 한국 도감 (열릴 때까지 다시 누르기)
        await page.waitForFunction(() => { if (document.querySelector('#dex').classList.contains('on') && document.querySelector('#dTabs button.on')?.dataset.r === 'korea') return true; if (document.querySelector('#dex').classList.contains('on')) { document.querySelector('#dTabs [data-r="korea"]')?.click(); return false; } document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bDex').click(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await sleep(400);
        const gr = await P(ids => { const g = id => document.querySelector(`#dGrid .dc[data-s="${id}"] .ph186`); const a = g(ids.A), b = g(ids.B), r = a && a.getBoundingClientRect(), pr = a && a.closest('.ph').getBoundingClientRect(); return { A: a && a.textContent, B: b && b.textContent, n: __dbg.X186.badges, inside: !!(r && r.right <= pr.right + 1 && r.bottom <= pr.bottom + 1 && r.left >= pr.left - 1) }; }, ids);
        xInfo.grid = gr;
        if (gr.A !== '📷2' || gr.B !== '📷1' || gr.n !== 2 || !gr.inside) xBad.push('카드 배지 ' + JSON.stringify(gr));
        const dA = await P(id => { document.querySelector(`#dGrid .dc[data-s="${id}"]`).click(); const w = document.querySelector('#ddPh186'); const bs = [...w.querySelectorAll('.ph186r button')]; return { dd: document.querySelector('#dd').classList.contains('on'), n: bs.length, small: bs.filter(b => b.offsetWidth < 48 || b.offsetHeight < 48).length, hint: !!w.querySelector('.ph186h'), t: w.querySelector('b')?.textContent }; }, ids.A);
        xInfo.ddA = dA;
        if (!dA.dd || dA.n !== 2 || dA.small || dA.hint || !/2장/.test(dA.t || '')) xBad.push('자세히 보기 사진 줄 ' + JSON.stringify(dA));
        const vw = await P(() => { document.querySelector('#ddPh186 .ph186r button').click(); const v = document.querySelector('#phV184'); return { on: v.classList.contains('on'), bs: [...v.querySelectorAll('.pb button')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent, w: Math.round(r.width), h: Math.round(r.height), out: r.left < 0 || r.right > innerWidth + 0.5 || r.top < 0 || r.bottom > innerHeight + 0.5 }; }) }; });
        xInfo.view = vw.bs.map(b => b.w + 'x' + b.h);
        if (!vw.on || vw.bs.length !== 3 || vw.bs[0].t !== '📖 도감' || vw.bs.some(b => b.h < 48 || b.w < 48 || b.out)) xBad.push('크게 보기 버튼 ' + JSON.stringify(vw));
        const bk = await P(() => { document.querySelector('#phV184 [data-pv186]').click(); return { view: document.querySelector('#phV184').classList.contains('on'), dd: document.querySelector('#dd').classList.contains('on'), nm: document.querySelector('#ddName').textContent }; });
        if (bk.view || !bk.dd || bk.nm !== ids.An) xBad.push('같은 친구 도감으로 ' + JSON.stringify(bk));
        // 사진 탭 → 못 잡은 친구 사진 → 📖 도감 → 그 친구 자세히 보기(안내 줄)
        const dB = await P(id => { document.querySelector('#dd').classList.remove('on'); const t = __dbg.phList184().find(p => p.sp === id).t; __dbg.phView186(t); document.querySelector('#phV184 [data-pv186]').click();
          const w = document.querySelector('#ddPh186'); return { dd: document.querySelector('#dd').classList.contains('on'), tab: document.querySelector('#dTabs button.on')?.dataset.r, nm: document.querySelector('#ddName').textContent, hint: !!(w && w.querySelector('.ph186h')), n: w ? w.querySelectorAll('.ph186r button').length : -1, last: __dbg.X186.lastStrip }; }, ids.B);
        xInfo.ddB = { tab: dB.tab, n: dB.n, hint: dB.hint };
        if (!dB.dd || dB.tab !== 'korea' || !/\?\?\?/.test(dB.nm) || !dB.hint || dB.n !== 1 || !dB.last || dB.last.id !== ids.B) xBad.push('못 잡은 친구 도감으로 ' + JSON.stringify(dB));
        // 사진 없는 친구는 줄이 숨고, 디자인 규칙 그대로
        const nn = await P(ids => { document.querySelector('#dd').classList.remove('on'); const c = [...document.querySelectorAll('#dGrid .dc[data-s]')].find(b => b.dataset.s !== ids.A && b.dataset.s !== ids.B); if (!c) return { no: 1 }; c.click(); const w = document.querySelector('#ddPh186'); return { disp: w && getComputedStyle(w).display, ds: __dbg.dsAudit1720().bad, err: __dbg.X186.err || __dbg.PH184.err }; }, ids);
        if (nn.no || nn.disp !== 'none' || nn.ds.length || nn.err) xBad.push('사진 없는 친구 ' + JSON.stringify(nn));
        const sv = await P(() => { const j = localStorage.getItem('summer-catch-v1'); return { v: JSON.parse(j).v, img: j.includes('data:image') }; });
        if (sv.v !== 13 || sv.img) xBad.push('저장 ' + JSON.stringify(sv));
        await P(() => localStorage.removeItem(__dbg.phKey184()));
        const e = errDelta(errs, 0);
        if (e.length) xBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { xBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`도감 친구 카드 사진 (v1.86) ${vp.width}x${vp.height}: 카드 📷 배지·내가 찍은 사진 줄·못 잡은 친구 안내·📖 도감 버튼`, !xBad.length, xBad.length ? xBad.slice(0, 5).join(' / ') : JSON.stringify(xInfo));
    }
    // v1.87 도감 퀴즈: 도감 '🧩 퀴즈' 탭(길잡이에서 열기), 잡은 친구로 하루 5문제·맞히면 🪙10·4개 이상 🪙30 ✨1·다 풀면 연습(보상 없음)·버튼 48px·저장 v13
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const qBad = [], qInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const g0 = await P(() => { const G = __dbg.prog1300 ? null : null; let has = false; try { has = /오늘의 퀴즈/.test(JSON.stringify((window.__dbg.goals1300 || (() => []))())); } catch (e) { } return { pool: __dbg.qzPool187().length, coins: __dbg.save.coins, dust: __dbg.save.dust, qz: !!(__dbg.save.trk && __dbg.save.trk.qz) }; });
        qInfo.pool = g0.pool;
        if (g0.pool < 3 || g0.qz) qBad.push('시작 ' + JSON.stringify(g0));
        await page.waitForFunction(() => { if (document.querySelector('#dex').classList.contains('on') && document.querySelector('#dTabs button.on')?.dataset.r === 'qz187') return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start' && o.id !== 'dex') o.classList.remove('on'); }); __dbg.openQz187(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await sleep(400);
        const q1 = await P(() => { const bs = [...document.querySelectorAll('#dGrid button[data-qz187]')].map(b => { const r = b.getBoundingClientRect(); return { w: b.offsetWidth, h: b.offsetHeight, out: r.left < 0 || r.right > innerWidth + 0.5 }; }); return { tab: document.querySelector('#dTabs button.on')?.dataset.r, n: bs.length, small: bs.filter(b => b.w < 48 || b.h < 48).length, out: bs.filter(b => b.out).length, intro: !!document.querySelector('#dGrid .qzIntro'), ds: __dbg.dsAudit1720().bad }; });
        qInfo.q1 = { tab: q1.tab, n: q1.n };
        if (q1.tab !== 'qz187' || q1.n !== 3 || q1.small || q1.out || !q1.intro || q1.ds.length) qBad.push('첫 문제 ' + JSON.stringify(q1));
        const kinds = {};
        for (let i = 0; i < 5; i++) {
          const r = await P(i => { const c = __dbg.QZ187.cur; if (!c) return { no: 1 }; const k = c.k, before = __dbg.save.coins; const idx = i === 1 ? c.opts.findIndex(o => o.v !== c.ans) : c.opts.findIndex(o => o.v === c.ans);
            document.querySelector('#dGrid button[data-qz187="' + idx + '"]').click(); const after = __dbg.save.coins, R = document.querySelector('#dGrid .qzR'), nb = R && R.querySelector('button');
            const out = { k, ok: __dbg.QZ187.cur.ok, gain: after - before, fb: !!R, nb: nb ? nb.offsetHeight : 0, right: !!document.querySelector('#dGrid .qzB.right') };
            if (nb) nb.click(); return out; }, i);
          if (r.no) { qBad.push(i + '번 문제 없음'); break; }
          kinds[r.k] = (kinds[r.k] || 0) + 1;
          const want = i === 1 ? false : true;
          if (r.ok !== want || !r.fb || r.nb < 48 || !r.right || (i < 4 && r.gain !== (want ? 10 : 0)) || (i === 4 && r.gain !== 40)) qBad.push(i + '번 ' + JSON.stringify(r));
        }
        qInfo.kinds = kinds;
        const dn = await P(() => { const q = __dbg.save.trk.qz, d = document.querySelector('#dGrid .qzDone'), b = d && d.querySelector('button[data-qz187p]'); const c0 = __dbg.save.coins, s0 = __dbg.save.dust;
          if (b) b.click(); const c = __dbg.QZ187.cur; let gain = null; if (c) { document.querySelector('#dGrid button[data-qz187="' + c.opts.findIndex(o => o.v === c.ans) + '"]').click(); gain = __dbg.save.coins - c0 + (__dbg.save.dust - s0); }
          return { q: { n: q.n, c: q.c, bonus: q.bonus, ok: q.ok }, done: !!d, prac: __dbg.QZ187.prac, lbl: document.querySelector('#dGrid .qzQ span')?.textContent, gain, tab: document.querySelector('#dTabs [data-r="qz187"] small')?.textContent }; });
        qInfo.done = dn.q;
        if (!dn.done || dn.q.n !== 5 || dn.q.c !== 4 || dn.q.bonus !== 1 || dn.q.ok !== 4 || !dn.prac || !/연습/.test(dn.lbl || '') || dn.gain !== 0 || dn.tab !== '5/5') qBad.push('다 푼 뒤 ' + JSON.stringify(dn));
        const mk = await P(() => { const S = __dbg.SPI; let bad = 0; for (const k in S) if (S[k].fact && S[k].name && __dbg.qzMask187(S[k]).includes(S[k].name)) bad++; let g = 0; const keep = __dbg.QZ187.cur; for (let i = 0; i < 60; i++) { const q = __dbg.qzNew187(), vs = q.opts.map(o => o.v), ts = q.opts.map(o => o.t); if (new Set(vs).size !== 3 || new Set(ts).size !== 3 || !vs.includes(q.ans)) g++; } __dbg.QZ187.cur = keep; return { bad, g, err: __dbg.QZ187.err, ds: __dbg.dsAudit1720().bad }; });
        if (mk.bad || mk.g || mk.err || mk.ds.length) qBad.push('문제 만들기 ' + JSON.stringify(mk));
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1')); return { v: j.v, qz: j.trk && j.trk.qz && j.trk.qz.ok }; });
        if (sv.v !== 13 || sv.qz !== 4) qBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) qBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { qBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`도감 퀴즈 (v1.87) ${vp.width}x${vp.height}: 퀴즈 탭·하루 5문제·정답 보상·4개 이상 보너스·연습은 보상 없음·버튼 48px`, !qBad.length, qBad.length ? qBad.slice(0, 5).join(' / ') : JSON.stringify(qInfo));
    }
    // v1.88 퀴즈 복습: 틀린 친구는 save.trk.qz.miss에 기억 → '🔁 다시 도전' 문제로 다시 나오고 맞히면 빠짐(보상은 그대로), 다 푼 화면 '다시 볼 친구' 그림 줄·이야기·틀린 친구만 다시 풀기(보상 없음)
    {
      const vp = { width: 800, height: 360 }, rBad = [], rInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        await page.waitForFunction(() => { if (document.querySelector('#dex').classList.contains('on') && document.querySelector('#dTabs button.on')?.dataset.r === 'qz187') return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start' && o.id !== 'dex') o.classList.remove('on'); }); __dbg.openQz187(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await sleep(400);
        // 답 고르기(right=true면 정답) → 결과와 다음 문제
        const A = (right, nx = true) => P(([right, nx]) => { const c = __dbg.QZ187.cur; if (!c || c.pick != null) return { no: 1 }; const c0 = __dbg.save.coins, idx = right ? c.opts.findIndex(o => o.v === c.ans) : c.opts.findIndex(o => o.v !== c.ans);
          document.querySelector('#dGrid button[data-qz187="' + idx + '"]').click(); const q = __dbg.save.trk.qz;
          const out = { id: c.id, rev: !!c.rev, ok: __dbg.QZ187.cur.ok, gain: __dbg.save.coins - c0, miss: [...(q.miss || [])], rv: q.rv, line: document.querySelector('#dGrid .qzRv188')?.textContent || '', badge: !!document.querySelector('#dGrid .qzRev188') };
          if (nx) document.querySelector('#dGrid button[data-qz187n]')?.click(); return out; }, [right, nx]);
        const a1 = await A(false);
        if (a1.no || a1.ok || a1.miss[0] !== a1.id || !/다시 볼 친구/.test(a1.line)) rBad.push('틀린 친구 기억 ' + JSON.stringify(a1));
        const dr = await P(() => document.querySelector('#dGrid .qzDr188')?.textContent || '');
        if (!/다시 도전 1/.test(dr)) rBad.push('점 줄 ' + dr);
        const rc = await P(() => { const c = __dbg.qzRev188(); return { id: c && c.id, rev: c && c.rev, badge: document.querySelector('#dGrid .qzRev188')?.textContent || '' }; });
        if (rc.id !== a1.id || !rc.rev || !/다시 도전/.test(rc.badge)) rBad.push('다시 도전 문제 ' + JSON.stringify(rc));
        const a2 = await A(true);
        if (a2.no || !a2.rev || !a2.ok || a2.miss.includes(a1.id) || a2.rv !== 1 || a2.gain !== 10 || !/기억해 냈어요/.test(a2.line)) rBad.push('다시 도전 맞힘 ' + JSON.stringify(a2));
        const a3 = await A(false), a4 = await A(true), a5 = await A(false);
        rInfo.ids = [a1.id, a3.id, a4.id, a5.id];
        if ([a3, a4, a5].some(a => a.no)) rBad.push('남은 문제 ' + JSON.stringify([a3, a4, a5]));
        const dn = await P(() => { const q = __dbg.save.trk.qz, d = document.querySelector('#dGrid .qzDone'), b = d && d.querySelector('.qzRb188'); const bs = b ? [...b.querySelectorAll('button')].map(x => ({ w: x.offsetWidth, h: x.offsetHeight })) : [];
          return { done: !!d, box: !!b, chips: b ? b.querySelectorAll('button[data-qz188f]').length : 0, small: bs.filter(x => x.w < 48 || x.h < 48).length, miss: (q.miss || []).length, n: q.n, ds: __dbg.dsAudit1720().bad }; });
        rInfo.done = { chips: dn.chips, miss: dn.miss };
        if (!dn.done || !dn.box || dn.n !== 5 || dn.miss < 1 || dn.chips !== dn.miss || dn.small || dn.ds.length) rBad.push('다 푼 화면 ' + JSON.stringify(dn));
        const fc = await P(() => { document.querySelector('#dGrid button[data-qz188f]')?.click(); return document.querySelector('#dGrid .qzRf188')?.textContent || ''; });
        if (!/📖/.test(fc) || fc.length < 12) rBad.push('이야기 ' + fc);
        const rd = await P(() => { const c0 = __dbg.save.coins, s0 = __dbg.save.dust; document.querySelector('#dGrid button[data-qz188r]')?.click(); const c = __dbg.QZ187.cur, q = __dbg.save.trk.qz; const inMiss = !!c && (q.miss || []).includes(c.id), lbl = document.querySelector('#dGrid .qzQ')?.textContent || '';
          if (c) document.querySelector('#dGrid button[data-qz187="' + c.opts.findIndex(o => o.v === c.ans) + '"]').click();
          return { prac: __dbg.QZ187.prac, revOnly: __dbg.QZ188.revOnly, rev: !!(c && c.rev), inMiss, lbl, gain: __dbg.save.coins - c0 + (__dbg.save.dust - s0), n: q.n }; });
        if (!rd.prac || !rd.rev || !rd.inMiss || !/틀린 친구/.test(rd.lbl) || rd.gain !== 0 || rd.n !== 5) rBad.push('틀린 친구만 다시 풀기 ' + JSON.stringify(rd));
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1')); return { v: j.v, miss: Array.isArray(j.trk.qz.miss), rv: j.trk.qz.rv, ok: j.trk.qz.ok, err: __dbg.QZ188.err || __dbg.QZ187.err }; });
        rInfo.save = sv;
        if (sv.v !== 13 || !sv.miss || sv.rv < 2 || sv.err) rBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) rBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { rBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('퀴즈 복습 (v1.88) 800x360: 틀린 친구 기억·다시 도전 문제·맞히면 빠짐·다시 볼 친구 줄·틀린 친구만 다시 풀기(보상 없음)', !rBad.length, rBad.length ? rBad.slice(0, 5).join(' / ') : JSON.stringify(rInfo));
    }
    // v1.89 지역 퀴즈 도장: 한 지역 친구로 3문제(보기도 그 지역·어디 살까 없음), 다 맞히면 그 지역 🏅 도장(처음 한 번 🪙20 ✨1), 오늘의 퀴즈 횟수와 따로, 그만하기
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const gBad = [], gInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        await page.waitForFunction(() => { if (document.querySelector('#dex').classList.contains('on') && document.querySelector('#dTabs button.on')?.dataset.r === 'qz187') return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start' && o.id !== 'dex') o.classList.remove('on'); }); __dbg.openQz187(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await sleep(400);
        const bx = await P(() => { const b = document.querySelector('#dGrid .qzRg189'), cs = b ? [...b.querySelectorAll('button[data-qz189]')] : []; return { box: !!b, t: b ? b.querySelector('b').textContent : '', chips: cs.map(x => x.dataset.qz189), small: cs.filter(x => x.offsetWidth < 48 || x.offsetHeight < 48).length, regs: __dbg.qzRegs189().map(x => x.r) }; });
        gInfo.box = bx.t;
        if (!bx.box || !bx.chips.length || bx.small || bx.chips.join() !== bx.regs.join() || !/0\//.test(bx.t)) gBad.push('도장 줄 ' + JSON.stringify(bx));
        const rid = bx.chips[0];
        // 한 판: 답 고르기(rights 배열) → 결과 화면
        const round = rights => P(([rid, rights]) => { const s0 = { c: __dbg.save.coins, d: __dbg.save.dust, n: (__dbg.save.trk.qz || {}).n || 0 }, qs = [];
          const b0 = document.querySelector('#dGrid button[data-qz189="' + rid + '"],#dGrid button[data-qz189a="' + rid + '"]'); if (!b0) return { no: 'start' }; b0.click();
          for (const r of rights) { const c = __dbg.QZ187.cur; if (!c || c.pick != null || !c.reg189) return { no: 'q', qs }; const i = r ? c.opts.findIndex(o => o.v === c.ans) : c.opts.findIndex(o => o.v !== c.ans);
            qs.push({ k: c.k, reg: c.reg189, oreg: c.opts.every(o => o.sp && o.sp.reg === rid), lbl: document.querySelector('#dGrid .qzQ span')?.textContent || '', u: new Set(c.opts.map(o => o.v)).size });
            document.querySelector('#dGrid button[data-qz187="' + i + '"]').click(); document.querySelector('#dGrid button[data-qz187n]')?.click(); }
          const d = document.querySelector('#dGrid .qzRd189'), bs = [...document.querySelectorAll('#dGrid .qzRd189 button,#dGrid .qzRx189')].map(x => [x.offsetWidth, x.offsetHeight]);
          return { qs, done: d ? d.innerText.replace(/\n/g, ' ') : '', small: bs.filter(x => x[0] < 48 || x[1] < 48).length, gc: __dbg.save.coins - s0.c, gd: __dbg.save.dust - s0.d, dn: ((__dbg.save.trk.qz || {}).n || 0) - s0.n, st: JSON.stringify((__dbg.save.trk.qz || {}).st || {}) }; }, [rid, rights]);
        const r1 = await round([true, false, true]);
        const qOk = q => q.reg === rid && q.oreg && q.k !== 'where' && q.u === 3 && /🗺️/.test(q.lbl);
        if (r1.no || r1.qs.length !== 3 || !r1.qs.every(qOk) || !/2\/3/.test(r1.done) || r1.gc !== 0 || r1.gd !== 0 || r1.dn !== 0 || r1.st.includes(rid) || r1.small) gBad.push('틀린 판 ' + JSON.stringify(r1));
        const r2 = await round([true, true, true]);
        if (r2.no || !r2.qs.every(qOk) || !/도장/.test(r2.done) || r2.gc !== 20 || r2.gd !== 1 || r2.dn !== 0 || !r2.st.includes(rid)) gBad.push('도장 판 ' + JSON.stringify(r2));
        const r3 = await round([true, true, true]);
        if (r3.no || r3.gc !== 0 || r3.gd !== 0 || !/이미 받았어요/.test(r3.done)) gBad.push('다시 푼 판 ' + JSON.stringify(r3));
        gInfo.r = [r1.done, r2.gc, r3.gc];
        const bk = await P(() => { document.querySelector('#dGrid button[data-qz189b]')?.click(); return { reg: __dbg.QZ189.reg, prac: __dbg.QZ187.prac, t: document.querySelector('#dGrid .qzRg189 b')?.textContent || '', st: document.querySelectorAll('#dGrid .qzRgl189 button.st').length, card: !!document.querySelector('#dGrid .qz187:not(.qzRd189)'), ds: __dbg.dsAudit1720().bad }; });
        if (bk.reg || bk.prac || !/1\//.test(bk.t) || bk.st !== 1 || !bk.card || bk.ds.length) gBad.push('그만하기 ' + JSON.stringify(bk));
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1')); return { v: j.v, st: j.trk.qz.st, err: __dbg.QZ189.err || __dbg.QZ188.err || __dbg.QZ187.err }; });
        if (sv.v !== 13 || !sv.st || !sv.st[rid] || sv.err) gBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) gBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { gBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`지역 퀴즈 도장 (v1.89) ${vp.width}x${vp.height}: 지역 친구로 3문제·다 맞히면 도장 🪙20 ✨1(처음 한 번)·오늘의 퀴즈와 따로·그만하기·버튼 48px`, !gBad.length, gBad.length ? gBad.slice(0, 5).join(' / ') : JSON.stringify(gInfo));
    }
  }

  // ---------- 1-3c) 7부 (v1.93): 6부가 로컬 10분 제한에 가까워져(459초) v1.90 이후 사육장 이름·친구 카드·지역 도장 바로 가기 점검을 7부로 나눠요 ----------
  if (!QUICK && (!PART || PART === 7)) {
    // v1.90 사육장 친구 이름 짓기: ✏️ 버튼 → 추천 이름 누르기·직접 쓰기(6글자·거르기), 줄 제목 이름, 수조 💚 이름표, 이름 있는 친구 놓아주기는 한 번 더 확인, 길잡이·업적, 저장 v13
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const nBad = [], nInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const g0 = await P(() => __dbg.goals1300().filter(g => g.k === 'nm190').length);
        if (g0 !== 1) nBad.push('길잡이 없음 ' + g0);
        await page.waitForFunction(() => { if (document.querySelector('#pets').classList.contains('on')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.openPets(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await sleep(300);
        const r0 = await P(() => { const rows = [...document.querySelectorAll('#pList .pr')]; const bs = rows.map(r => r.querySelector('button[data-nm190]')).filter(Boolean); return { rows: rows.length, bs: bs.length, small: bs.filter(b => b.offsetWidth < 48 || b.offsetHeight < 48).length }; });
        if (!r0.rows || r0.bs !== r0.rows || r0.small) nBad.push('✏️ 버튼 ' + JSON.stringify(r0));
        // 추천 이름 누르기
        const pk = await P(() => { const b0 = document.querySelector('#pList button[data-nm190]'), u = +b0.dataset.nm190; b0.click(); const ed = document.querySelector('#pList .nmEd190');
          const ctl = ed ? [...ed.querySelectorAll('button,input')] : []; const chips = ed ? [...ed.querySelectorAll('button[data-nmpick190]')].map(x => x.dataset.nmpick190) : [];
          const small = ctl.filter(x => x.offsetWidth < 48 || x.offsetHeight < 48).length, ds = __dbg.dsAudit1720().bad;
          if (ed) ed.querySelector('button[data-nmpick190]').click(); const p = __dbg.save.pets.find(q => q.uid === u), row = document.querySelector('#pList button[data-u="' + u + '"]')?.closest('.pr');
          return { u, ed: !!ed, chips, small, ds, nm: p && p.nm, title: row?.querySelector('.nmN190')?.textContent || '', sub: row?.querySelector('.nmS190')?.textContent || '', open: !!document.querySelector('#pList .nmEd190'), trk: __dbg.save.trk.nm }; });
        nInfo.pick = pk.nm;
        if (!pk.ed || pk.chips.length !== 6 || new Set(pk.chips).size !== 6 || pk.small || pk.ds.length || pk.nm !== pk.chips[0] || pk.title !== pk.nm || !/1호/.test(pk.sub) || pk.open || pk.trk !== 1) nBad.push('추천 이름 ' + JSON.stringify(pk));
        // 수조 이름표
        const tg = await P(() => { const n = __dbg.nmTap190(), t = document.querySelector('#nmTag190'); return { n, t: t && t.textContent, on: !!t && t.classList.contains('on') }; });
        if (tg.n !== pk.nm || !tg.on || !(tg.t || '').includes(pk.nm)) nBad.push('이름표 ' + JSON.stringify(tg));
        // 직접 쓰기(둘째 친구): 거르기·길이
        const u2 = await P(() => { const b = [...document.querySelectorAll('#pList button[data-nm190]')][1]; b.click(); return +b.dataset.nm190; });
        await page.fill('#nmI190', 'abc@naver.com'); await P(() => document.querySelector('#pList button[data-nmok190]').click());
        const bd = await P(u => ({ nm: __dbg.save.pets.find(q => q.uid === u)?.nm || null, open: !!document.querySelector('#pList .nmEd190') }), u2);
        if (bd.nm || !bd.open) nBad.push('나쁜 이름 ' + JSON.stringify(bd));
        await page.fill('#nmI190', '아주아주긴이름이에요'); await page.keyboard.press('Enter'); await sleep(150);
        const ty = await P(u => ({ nm: __dbg.save.pets.find(q => q.uid === u)?.nm, open: !!document.querySelector('#pList .nmEd190'), trk: __dbg.save.trk.nm }), u2);
        nInfo.typed = ty.nm;
        if (ty.nm !== '아주아주긴이' || ty.open || ty.trk !== 2) nBad.push('직접 쓰기 ' + JSON.stringify(ty));
        // 이름 있는 친구 놓아주기: 한 번 더 확인
        const rl = await P(u => { const n0 = __dbg.save.pets.length, nt0 = __dbg.save.nature; document.querySelector('#pList button[data-u="' + u + '"]').click(); const b = document.querySelector('#pList button[data-u="' + u + '"]'), n1 = __dbg.save.pets.length, t1 = b ? b.textContent : '';
          if (b) b.click(); return { n0, n1, t1, n2: __dbg.save.pets.length, gone: !__dbg.save.pets.some(q => q.uid === u), nat: __dbg.save.nature - nt0 }; }, u2);
        if (rl.n1 !== rl.n0 || !/정말/.test(rl.t1) || rl.n2 !== rl.n0 - 1 || !rl.gone || rl.nat !== 1) nBad.push('놓아주기 확인 ' + JSON.stringify(rl));
        // 이름 지우기
        const dl = await P(u => { __dbg.nmOpen190(u); const b = document.querySelector('#pList button[data-nmdel190]'); if (b) b.click(); const p = __dbg.save.pets.find(q => q.uid === u); return { btn: !!b, nm: p ? (p.nm || null) : 'x', trk: __dbg.save.trk.nm }; }, pk.u);
        if (!dl.btn || dl.nm !== null || dl.trk !== 2) nBad.push('이름 지우기 ' + JSON.stringify(dl));
        const ac = await P(() => ({ n: __dbg.nmN190(), g: __dbg.goals1300().filter(g => g.k === 'nm190').length }));
        if (ac.n !== 2 || ac.g !== 0) nBad.push('업적·길잡이 ' + JSON.stringify(ac));
        const sv = await P(() => { __dbg.nmSet190(__dbg.save.pets[0], '콩이'); const j = JSON.parse(localStorage.getItem('summer-catch-v1')); return { v: j.v, nm: j.pets[0].nm, trk: j.trk.nm, n: j.pets.length, err: __dbg.NM190.err }; });
        if (sv.v !== 13 || sv.nm !== '콩이' || sv.trk !== 2 || sv.n !== 11 || sv.err) nBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`친구 이름 짓기 (v1.90) ${vp.width}x${vp.height}: 추천 이름·직접 쓰기(거르기·6글자)·이름표·놓아주기 한 번 더 확인·이름 지우기·길잡이·저장 v13·버튼 48px`, !nBad.length, nBad.length ? nBad.slice(0, 5).join(' / ') : JSON.stringify(nInfo));
    }
    // v1.91 새 친구 이름 바로 짓기: 사육장에 넣기·아기 태어남 → ✏️ 쪽지(48px, 화면 안) → 누르면 그 친구 이름 칸, 아기 추천 '꼬마○○', ✕면 잡은 친구 쪽지 그만, 다른 창이면 숨고 시간 멈춤, 저장 v13
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const bBad = [], bInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const clo = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        const chip = () => P(() => { const el = document.querySelector('#nb191'); if (!el) return { on: false }; const r = el.getBoundingClientRect(), g = el.querySelector('.go'), x = el.querySelector('.x');
          return { on: el.classList.contains('on'), baby: el.classList.contains('baby'), t: el.innerText.replace(/\n/g, ' '), small: [g, x].filter(b => b.offsetWidth < 48 || b.offsetHeight < 48).length, in: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, uid: __dbg.NB191.cur && __dbg.NB191.cur.uid }; });
        const keep = async () => { await clo(); await P(() => { const sp = __dbg.SPI.strider; __dbg.openCatch({ sp, size: (sp.min + sp.max) / 2, rare: false }); }); await sleep(300);
          await P(() => document.querySelector('#bKeep').click()); await page.waitForFunction(() => __dbg.NB191.cur || __dbg.NB191.skipC, null, { timeout: 5000 }).catch(() => {});
          // v1.93: 느린 CI에서는 시작 직후 연출·다른 창으로 paused()라 쪽지가 숨어 있을 수 있어요(#228) → 쪽지를 기다릴 땐 다른 창을 닫으며 켜질 때까지(30초)
          if (!(await P(() => __dbg.NB191.skipC))) await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return !__dbg.NB191.cur || document.querySelector('#nb191').classList.contains('on'); }, null, { timeout: 30000, polling: 300 }).catch(() => {});
          await sleep(400); return chip(); };
        // 잡은 친구 쪽지
        const k1 = await keep();
        if (!k1.on || k1.baby || !/소금쟁이/.test(k1.t) || k1.small || !k1.in) bBad.push('잡은 친구 쪽지 ' + JSON.stringify(k1));
        await P(() => document.querySelector('#nb191 .go').click()); await sleep(300);
        const g1 = await P(u => ({ pets: document.querySelector('#pets').classList.contains('on'), vv: __dbg.vvSp191, edit: __dbg.NM190.edit, ed: !!document.querySelector('#pList .nmEd190[data-nmed190="' + u + '"]'), on: document.querySelector('#nb191').classList.contains('on') }), k1.uid);
        if (!g1.pets || g1.vv !== 'strider' || g1.edit !== k1.uid || !g1.ed || g1.on) bBad.push('쪽지 누르기 ' + JSON.stringify(g1));
        const nm1 = await P(u => { document.querySelector('#pList button[data-nmpick190]').click(); return __dbg.save.pets.find(q => q.uid === u)?.nm || null; }, k1.uid);
        if (!nm1) bBad.push('이름 저장 안 됨');
        bInfo.nm = nm1;
        // 아기 태어남 → 아기 쪽지 → 꼬마○○ 추천
        await clo();
        await P(() => { __dbg.save.eggs.push({ id: 'strider', size: 1.5, rare: false, hatch: Date.now() - 10, gen: 2 }); __dbg.checkEggs191(); });
        await page.waitForFunction(() => __dbg.NB191.cur && __dbg.NB191.cur.kind === 'b', null, { timeout: 6000 }).catch(() => {}); await sleep(400);
        const b1 = await chip();
        if (!b1.on || !b1.baby || !/아기 소금쟁이/.test(b1.t) || b1.small || !b1.in) bBad.push('아기 쪽지 ' + JSON.stringify(b1));
        await P(() => document.querySelector('#nb191 .go').click()); await sleep(300);
        const s1 = await P(() => [...document.querySelectorAll('#pList button[data-nmpick190]')].map(b => b.dataset.nmpick190));
        bInfo.kid = s1[0];
        if (s1[0] !== '꼬마' + nm1 || s1.length !== 6 || new Set(s1).size !== 6) bBad.push('아기 추천 ' + JSON.stringify(s1));
        // ✕ → 잡은 친구 쪽지 그만
        const k2 = await keep(); if (!k2.on) bBad.push('두 번째 쪽지 없음');
        await P(() => document.querySelector('#nb191 .x').click()); await sleep(200);
        const k3 = await keep();
        if (k3.on || !(await P(() => __dbg.NB191.skipC))) bBad.push('✕ 뒤 쪽지 ' + JSON.stringify(k3));
        // 다른 창이면 숨고 시간 멈춤
        const pz = await P(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); __dbg.save.eggs.push({ id: 'strider', size: 1.5, rare: false, hatch: Date.now() - 10, gen: 2 }); __dbg.checkEggs191();
          for (let i = 0; i < 30 && !(__dbg.NB191.cur && document.querySelector('#nb191').classList.contains('on')); i++) await w(200);
          const on1 = document.querySelector('#nb191').classList.contains('on'); document.querySelector('#quest').classList.add('on'); await w(600);
          const on2 = document.querySelector('#nb191').classList.contains('on'), a = __dbg.NB191.cur ? __dbg.NB191.cur.shown : -1; await w(1500); const b = __dbg.NB191.cur ? __dbg.NB191.cur.shown : -9;
          document.querySelector('#quest').classList.remove('on'); return { on1, on2, frozen: Math.abs(b - a) < 400 }; });
        if (!pz.on1 || pz.on2 || !pz.frozen) bBad.push('창 열림 ' + JSON.stringify(pz));
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1')); return { v: j.v, nms: j.pets.filter(p => p.nm).length, err: __dbg.NB191.err, e190: __dbg.NM190.err }; });
        if (sv.v !== 13 || sv.nms < 1 || sv.err || sv.e190) bBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) bBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { bBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`새 친구 이름 바로 짓기 (v1.91) ${vp.width}x${vp.height}: 사육장에 넣기·아기 쪽지·누르면 이름 칸·꼬마 추천·✕·다른 창이면 숨기·저장 v13·버튼 48px`, !bBad.length, bBad.length ? bBad.slice(0, 5).join(' / ') : JSON.stringify(bInfo));
    }
    // v1.92 친구 카드: 이름 지은 친구 이름 누르면 카드(호감도로 🌿/🥈/🥇 테두리), ◀▶·모두 보기·✏️ 이름·Esc 닫기, 버튼 48px·화면 안, 업적 pc3·pc5, 길잡이, 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const cBad = [], cInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        await P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        const add = await P(() => { const sv = __dbg.save, t = Date.now(); const mk = (aff, nm, born) => { const p = { uid: sv.uid++, id: 'strider', size: 1.6, rare: false, fed: t, born: born ? t - 864e5 : 0, gen: born ? 2 : 1, aff, at: t }; if (nm) { p.nm = nm; p.nmd = 1; } sv.pets.push(p); return p.uid; };
          return { g: mk(95, '구름이'), s: mk(40, '콩이', 1), l: mk(5, '방울이'), n: mk(20, null) }; });
        const snap = () => P(() => JSON.stringify(__dbg.save.pets.map(p => [p.uid, p.id, p.nm || '', p.aff, p.size, p.gen])) + '|' + __dbg.save.uid);
        const before = await snap();
        await page.waitForFunction(() => { if (document.querySelector('#pets').classList.contains('on')) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.openPets(); return false; }, null, { timeout: 60000, polling: 700 }).catch(() => {});
        if (!(await P(() => document.querySelector('#pets').classList.contains('on')))) throw new Error('사육장이 안 열림 ' + JSON.stringify(await P(() => ({ ov: [...document.querySelectorAll('.ov.on')].map(o => o.id), cls: document.body.className.slice(0, 120) }))));
        await P(() => document.querySelector('#pTabs button[data-s="strider"]')?.click()); await sleep(400);
        const ab = await P(() => { const b = document.querySelector('#pcAlb192'); return b ? { vis: !!b.offsetParent, h: b.offsetHeight, t: b.innerText.replace(/\n/g, ' ') } : null; });
        if (!ab || !ab.vis || ab.h < 48 || !/3/.test(ab.t)) cBad.push('카드 모음 버튼 ' + JSON.stringify(ab));
        const card = () => P(() => { const el = document.querySelector('#pc192'), c = el && el.querySelector('.pcC192'); if (!c) return { on: !!(el && el.classList.contains('on')) }; const r = c.getBoundingClientRect();
          return { on: el.classList.contains('on'), f: [...c.classList].find(k => k.startsWith('f-')), nm: c.querySelector('.pcNm192').textContent, small: [...el.querySelectorAll('button')].filter(b => b.offsetParent && (b.offsetWidth < 48 || b.offsetHeight < 48)).length, in: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 }; });
        await P(u => document.querySelector('#pList .nmN190[data-pcu192="' + u + '"]').click(), add.g); await sleep(300);
        const c1 = await card(); await P(() => document.querySelector('#pc192 button[data-pc192="next"]').click()); await sleep(200);
        const c2 = await card(); await P(() => document.querySelector('#pc192 button[data-pc192="next"]').click()); await sleep(200);
        const c3 = await card();
        cInfo.f = [c1.f, c2.f, c3.f].join(',');
        if (c1.nm !== '구름이' || c1.f !== 'f-gold' || c2.f !== 'f-silver' || c3.f !== 'f-leaf') cBad.push('카드 테두리 ' + JSON.stringify([c1, c2, c3]));
        for (const c of [c1, c2, c3]) if (!c.on || c.small || !c.in) cBad.push('카드 화면 ' + JSON.stringify(c));
        await P(() => document.querySelector('#pc192 button[data-pc192="alb"]').click()); await sleep(200);
        const al = await P(() => ({ mode: __dbg.PC192.mode, n: document.querySelectorAll('#pc192 .pcM192').length, first: document.querySelector('#pc192 .pcM192 b')?.textContent, small: [...document.querySelectorAll('#pc192 button')].filter(b => b.offsetWidth < 48 || b.offsetHeight < 48).length }));
        if (al.mode !== 'alb' || al.n !== 3 || al.first !== '구름이' || al.small) cBad.push('카드 모음 ' + JSON.stringify(al));
        await P(() => document.querySelectorAll('#pc192 .pcM192')[1].click()); await sleep(200);
        await P(() => document.querySelector('#pc192 button[data-pc192="nm"]').click()); await sleep(300);
        const ed = await P(u => ({ on: document.querySelector('#pc192').classList.contains('on'), edit: __dbg.NM190.edit === u, ed: !!document.querySelector('#pList .nmEd190') }), add.s);
        if (ed.on || !ed.edit || !ed.ed) cBad.push('카드 ✏️ 이름 ' + JSON.stringify(ed));
        await P(u => document.querySelector('#pList .nmN190[data-pcu192="' + u + '"]').click(), add.g); await sleep(200);
        await page.keyboard.press('Escape'); await sleep(200);
        const es = await P(() => ({ on: document.querySelector('#pc192').classList.contains('on'), pets: document.querySelector('#pets').classList.contains('on') }));
        if (es.on || !es.pets) cBad.push('Esc ' + JSON.stringify(es));
        const ac = await P(() => { __dbg.achCheck(true); return { a3: !!__dbg.save.achSeen.pc3, a5: !!__dbg.save.achSeen.pc5 }; });
        if (!ac.a3 || !ac.a5) cBad.push('업적 ' + JSON.stringify(ac));
        const gl = await P(() => { const p = __dbg.save.pets.find(q => q.nm === '구름이'), a = p.aff; p.aff = 50; const G = __dbg.goals1300(); p.aff = a; return G.some(g => g.k === 'pc192' && /구름이/.test(g.sub)); });
        if (!gl) cBad.push('길잡이 없음');
        const after = await snap();
        if (before !== after) cBad.push('저장 바뀜');
        const sv = await P(() => ({ v: JSON.parse(localStorage.getItem('summer-catch-v1')).v, err: __dbg.PC192.err }));
        if (sv.v !== 13 || sv.err) cBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) cBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { cBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`친구 카드 (v1.92) ${vp.width}x${vp.height}: 이름 누르면 카드·호감도 테두리·◀▶·모두 보기·✏️·Esc·업적·길잡이·저장 그대로·버튼 48px`, !cBad.length, cBad.length ? cBad.slice(0, 5).join(' / ') : JSON.stringify(cInfo));
    }
    // v1.93 지역 도장 바로 가기: 퀴즈 진행 점 줄 오른쪽 '🗺️ 도장 n/m ▾'(48px·화면 안) → 누르면 도장 줄이 화면 안으로·반짝, 지금 있는 지역이 맨 앞 '📍 지금 여기', 지역 퀴즈 중엔 버튼 없음, 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const jBad = [], jInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const snap = () => P(() => localStorage.getItem('summer-catch-v1'));
        // 한국(친구 3종+ 지역)에서 퀴즈 탭 열기 — 느린 CI에선 paused()면 openDex가 조용히 안 열려서 다른 창 닫으며 다시 열어요
        await P(() => __dbg.travel('korea'));
        await page.waitForFunction(() => __dbg.REG && __dbg.REG.id === 'korea', null, { timeout: 60000 });
        await page.waitForFunction(() => { if (document.querySelector('#dex').classList.contains('on') && document.querySelector('#dTabs button.on')?.dataset.r === 'qz187' && document.querySelector('#dGrid button.qzRj193')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start' && o.id !== 'dex') o.classList.remove('on'); }); __dbg.openQz187(); return false; }, null, { timeout: 60000, polling: 700 });
        await sleep(400);
        const before = await snap();
        const pos = () => P(() => { const g = document.querySelector('#dGrid'), b = g.querySelector('.qzRg189'), j = g.querySelector('button.qzRj193'), r = j && j.getBoundingClientRect(), br = b && b.getBoundingClientRect();
          return { t: j && j.textContent, w: j && j.offsetWidth, h: j && j.offsetHeight, jin: !!r && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, bt: br && Math.round(br.top), bb: br && Math.round(br.bottom), ih: innerHeight,
            first: g.querySelector('.qzRgl189 button')?.dataset.qz189, here: g.querySelector('.qzRgl189 button.here193')?.dataset.qz189 || null }; });
        const a = await pos(); jInfo.a = a;
        if (!/도장 \d+\/\d+/.test(a.t || '') || a.w < 48 || a.h < 48 || !a.jin) jBad.push('버튼 ' + JSON.stringify(a));
        if (a.first !== 'korea' || a.here !== 'korea') jBad.push('지금 여기 ' + JSON.stringify(a));
        await page.click('#dGrid button.qzRj193');
        await page.waitForFunction(() => { const b = document.querySelector('#dGrid .qzRg189'); if (!b) return false; const r = b.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight - 60; }, null, { timeout: 5000 }).catch(() => {});
        const b = await pos(); const pl = await P(() => ({ pl: document.querySelector('#dGrid .qzRg189').classList.contains('pl193'), n: __dbg.QJ193.n, err: __dbg.QJ193.err })); jInfo.b = [b.bt, b.bb, b.ih];
        if (!(b.bt >= 0 && b.bt < b.ih - 60) || !pl.pl || pl.n < 1 || pl.err) jBad.push('바로 가기 ' + JSON.stringify({ b, pl }));
        await P(() => document.querySelector('#dGrid .qzRgl189 button[data-qz189="korea"]').click()); await sleep(300);
        const r1 = await P(() => ({ reg: __dbg.QZ189.reg, j: !!document.querySelector('#dGrid button.qzRj193') }));
        if (r1.reg !== 'korea' || r1.j) jBad.push('지역 퀴즈 중 ' + JSON.stringify(r1));
        await P(() => document.querySelector('#dGrid button[data-qz189b]').click()); await sleep(300);
        if (!(await P(() => !!document.querySelector('#dGrid button.qzRj193')))) jBad.push('그만하기 뒤 버튼 없음');
        const ds = await P(() => __dbg.dsAudit1720().bad); if (ds.length) jBad.push('디자인 ' + JSON.stringify(ds).slice(0, 200));
        if (before !== (await snap())) jBad.push('저장 바뀜');
        const e = errDelta(errs, 0);
        if (e.length) jBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { jBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`지역 도장 바로 가기 (v1.93) ${vp.width}x${vp.height}: 🗺️ 도장 n/m 버튼 48px·화면 안·누르면 도장 줄로·반짝·지금 여기 맨 앞·지역 퀴즈 중엔 없음·저장 그대로`, !jBad.length, jBad.length ? jBad.slice(0, 5).join(' / ') : JSON.stringify(jInfo));
    }
    // v1.94 오늘의 친구 부탁: 이름 지은 친구가 하루 한 번 부탁(쓰다듬기 3번·먹이·들판에서 2마리), 💭 줄은 진행 막대 바로 아래(처음 화면 안)·버튼 48px, 보기만 하면 저장 안 함, 다 하면 🎁 고마움 받기(호감도 +8·🪙40 ✨1·하루 한 번), 들판에서 다 하면 사육장 버튼 점, 길잡이·업적 fw10
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const fBad = [], fInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        await P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        if (await P(() => __dbg.fwToday194())) fBad.push('이름 지은 친구 없는데 부탁 있음');
        const add = await P(() => { const sv = __dbg.save, t = Date.now(); const mk = (aff, nm) => { const p = { uid: sv.uid++, id: 'strider', size: 1.6, rare: false, fed: t - 9e7, born: 0, gen: 1, aff, at: t }; if (nm) { p.nm = nm; p.nmd = 1; } sv.pets.push(p); return p.uid; };
          return { a: mk(20, '구름이'), b: mk(40, '콩이'), c: mk(5, null) }; });
        const auto = await P(() => { const w = __dbg.fwToday194(); return w && { k: w.k, u: w.u, saved: w.saved }; });
        if (!auto || ![add.a, add.b].includes(auto.u) || auto.saved) fBad.push('오늘 부탁 ' + JSON.stringify(auto));
        await P(u => { __dbg.FW194.force = { u, k: 'pat' }; __dbg.save.trk.fw = null; }, add.a);
        await page.waitForFunction(() => { if (document.querySelector('#pets').classList.contains('on')) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.openPets(); return false; }, null, { timeout: 60000, polling: 700 }).catch(() => {});
        if (!(await P(() => document.querySelector('#pets').classList.contains('on')))) throw new Error('사육장이 안 열림');
        await P(() => document.querySelector('#pTabs button[data-s="strider"]')?.click()); await sleep(500);
        const row = () => P(() => { const el = document.querySelector('#fw194'); if (!el || !el.offsetParent) return null; const r = el.getBoundingClientRect(), b = el.querySelector('button');
          return { cls: el.className, t: el.innerText.replace(/\n/g, ' '), top: Math.round(r.top), bot: Math.round(r.bottom), ih: innerHeight, bw: b ? b.offsetWidth : 0, bh: b ? b.offsetHeight : 0, bin: !b || (b.getBoundingClientRect().right <= innerWidth && b.getBoundingClientRect().bottom <= innerHeight) }; });
        const r1 = await row(); fInfo.r1 = r1 && [r1.top, r1.bot, r1.ih];
        if (!r1 || !/구름이/.test(r1.t) || !/0\/3/.test(r1.t) || r1.bot > r1.ih || r1.bw < 48 || r1.bh < 48 || !r1.bin) fBad.push('💭 줄 ' + JSON.stringify(r1));
        if (/"fw":\{/.test(await P(() => localStorage.getItem('summer-catch-v1')) || '')) fBad.push('보기만 했는데 저장됨');
        await page.waitForFunction(u => { if (__dbg.fwToday194().n >= 3) return true; __dbg.fwTapAt194(u); return false; }, add.a, { timeout: 60000, polling: 400 }).catch(() => {});
        const r2 = await row(); if (!r2 || !/ready/.test(r2.cls) || r2.bw < 48) fBad.push('쓰다듬기 3번 ' + JSON.stringify({ r2, n: await P(() => __dbg.FW194.n) }));
        const pre = await P(u => ({ aff: __dbg.save.pets.find(p => p.uid === u).aff, c: __dbg.save.coins }), add.a);
        await P(() => document.querySelector('#fw194 button[data-fw194="get"]').click()); await sleep(400);
        const post = await P(u => ({ aff: __dbg.save.pets.find(p => p.uid === u).aff, c: __dbg.save.coins, fw: __dbg.save.trk.fw, n: __dbg.save.trk.fwN }), add.a);
        fInfo.aff = [pre.aff, post.aff];
        if (post.aff - pre.aff < 8 || post.c - pre.c < 40 || !post.fw || !post.fw.got || post.n !== 1) fBad.push('고마움 받기 ' + JSON.stringify({ pre, post }));
        if (await P(() => __dbg.fwGet194())) fBad.push('두 번 받음');
        await P(u => { __dbg.FW194.force = { u, k: 'feed' }; __dbg.save.trk.fw = null; document.querySelector('#pTabs button[data-s="strider"]').click(); }, add.b); await sleep(300);
        await P(() => document.querySelector('#bFeed').click()); await sleep(300);
        const r3 = await row(); if (!r3 || !/k-feed ready/.test(r3.cls)) fBad.push('먹이 ' + JSON.stringify(r3));
        await P(u => { __dbg.FW194.force = { u, k: 'catch' }; __dbg.save.trk.fw = null; document.querySelector('#bPetX').click(); }, add.b); await sleep(300);
        await P(() => { __dbg.qev194('catch', 1); __dbg.qev194('catch', 1); });
        const c2 = await P(() => ({ n: __dbg.fwToday194().n, dot: document.querySelector('#bPet').classList.contains('dot'), g: __dbg.goals1300().some(g => g.k === 'fw194' && g.go === 'pets:fw') }));
        if (c2.n !== 2 || !c2.dot || !c2.g) fBad.push('들판 잡기 ' + JSON.stringify(c2));
        const ac = await P(() => { __dbg.save.trk.fwN = 10; __dbg.achCheck(true); return !!__dbg.save.achSeen.fw10; });
        if (!ac) fBad.push('업적 fw10');
        const ds = await P(() => __dbg.dsAudit1720().bad); if (ds.length) fBad.push('디자인 ' + JSON.stringify(ds).slice(0, 200));
        const sv = await P(() => ({ v: JSON.parse(localStorage.getItem('summer-catch-v1')).v, err: __dbg.FW194.err }));
        if (sv.v !== 13 || sv.err) fBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) fBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { fBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`오늘의 친구 부탁 (v1.94) ${vp.width}x${vp.height}: 💭 줄 처음 화면 안·버튼 48px·보기만 하면 저장 안 함·쓰다듬기 3번/먹이/들판 2마리·🎁 호감도 +8 🪙40 하루 한 번·사육장 점·길잡이·업적`, !fBad.length, fBad.length ? fBad.slice(0, 5).join(' / ') : JSON.stringify(fInfo));
    }
    // v1.95 사육장 한눈에: 넓은 화면(폰 가로·폴드·태블릿 가로)은 수조 옆에 먹이·짝짓기, 수조를 탭 바로 아래로 올림, 이름 지은 친구가 있어도 폴드·태블릿에서 첫 놓아주기가 스크롤 없이 보임. 좁은 화면은 예전 순서 그대로
    {
      const mBad = [], mInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, { width: 829, height: 690 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
        await P(() => { const p = __dbg.save.pets[0]; p.nm = '구름이'; p.nmd = 1; });
        for (const vp of [{ width: 829, height: 690, wide: 1, rel: 1 }, { width: 1024, height: 768, wide: 1, rel: 1 }, { width: 690, height: 829, wide: 1, rel: 1 }, { width: 800, height: 360, wide: 1 }, { width: 390, height: 844, pn: 1 }, { width: 800, height: 1280, rel: 1 }]) {
          const tag = vp.width + 'x' + vp.height;
          await page.setViewportSize({ width: vp.width, height: vp.height }); await sleep(300);
          await P(() => { if (document.querySelector('#pets.on')) document.querySelector('#bPetX')?.click(); });
          await page.waitForFunction(() => { if (document.querySelector('#pets').classList.contains('on')) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); __dbg.openPets(); return false; }, null, { timeout: 60000, polling: 700 }).catch(() => {});
          if (!(await P(() => document.querySelector('#pets').classList.contains('on')))) { mBad.push(tag + ' 사육장이 안 열림'); continue; }
          const ok = await page.waitForFunction(w => { const m = __dbg.pm195(); return m.wide === w && m.cls === w && !!m.tvw; }, !!vp.wide, { timeout: 30000, polling: 300 }).then(() => true).catch(() => false);
          await sleep(600);
          const m = await P(() => { const c = document.querySelector('#pets .card'); c.scrollTop = 0; return __dbg.pm195(); });
          const hit = await P(() => { const b = document.querySelector('#pList .pr button[data-u]'); if (!b) return null; const q = b.getBoundingClientRect(), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !!h && (h === b || b.contains(h)); });
          mInfo[tag] = (m.wide ? 'W' : 'N') + ' tv' + (m.tv && m.tv.w) + '@' + (m.tv && m.tv.y) + ' rel' + (m.rel && (m.rel.y + m.rel.h)) + '/' + m.vh;
          if (!ok) mBad.push(tag + ' 넓은 화면 판정 ' + JSON.stringify({ wide: m.wide, cls: m.cls }));
          if (!m.tv || !m.feed || !m.tabs) { mBad.push(tag + ' 요소 없음'); continue; }
          if (m.tv.w < 200) mBad.push(tag + ' 수조 작음 ' + m.tv.w);
          if (!(m.tv.y >= m.tabs.y + m.tabs.h - 4)) mBad.push(tag + ' 수조가 탭 위 ' + JSON.stringify([m.tabs, m.tv]));
          if (vp.wide) {
            if (!(m.feed.x >= m.tv.x + m.tv.w)) mBad.push(tag + ' 먹이 버튼이 수조 옆 아님 ' + JSON.stringify([m.tv, m.feed]));
            if (!(m.feed.y < m.tv.y + m.tv.h && m.feed.y + m.feed.h > m.tv.y - 20)) mBad.push(tag + ' 먹이 버튼 높이가 수조와 안 맞음 ' + JSON.stringify([m.tv, m.feed]));
            if (m.farm && !(m.farm.y > m.tv.y)) mBad.push(tag + ' 수확 줄이 수조 위 ' + JSON.stringify([m.tv, m.farm]));
            if (m.fw && !(m.fw.y < m.tabs.y)) mBad.push(tag + ' 💭 줄이 탭 아래 ' + JSON.stringify([m.fw, m.tabs]));
            if (m.feed.h < 44 || m.breed.h < 44) mBad.push(tag + ' 버튼 작음');
          } else if (!vp.pn && m.farm && !(m.farm.y < m.tabs.y)) mBad.push(tag + ' 좁은 화면 순서 바뀜 ' + JSON.stringify([m.farm, m.tabs]));
          if (vp.width === 800 && vp.height === 360 && !(m.tv.y < m.vh - 100)) mBad.push(tag + ' 수조가 첫 화면에 100px 넘게 안 보임 ' + JSON.stringify(m.tv));
          if (vp.rel && !(m.rel && m.rel.y >= 0 && m.rel.y + m.rel.h <= m.vh && hit)) mBad.push(tag + ' 첫 놓아주기 화면 밖 ' + JSON.stringify({ rel: m.rel, vh: m.vh, hit }));
          if (tag === '829x690' || tag === '800x360') await shot('v195-pets-' + tag);
        }
        const sv = await P(() => ({ v: JSON.parse(localStorage.getItem('summer-catch-v1')).v, err: __dbg.pm195().err, e135: __dbg.V135 && __dbg.V135.err }));
        if (sv.v !== 13 || sv.err || sv.e135) mBad.push('저장·오류 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) mBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { mBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('사육장 한눈에 (v1.95): 넓은 화면은 수조 옆 먹이·짝짓기·수조를 탭 바로 아래로·폴드/태블릿 첫 놓아주기 스크롤 없이·폰 가로 첫 화면에 수조·세로 태블릿은 예전 순서(세로 폰은 v1.97)', !mBad.length, mBad.length ? mBad.slice(0, 5).join(' / ') : JSON.stringify(mInfo));
    }
    // v1.96 친구 부탁 늘리기: 📷 사진 찍어 줘(쌍안경 있을 때)·🧩 퀴즈 2문제(도감 퀴즈 열 수 있을 때), 바로 가기(쌍안경 들기·도감 퀴즈 열기), 길잡이 바로 가기, 고마움 받으면 fwK 기록·업적 fwk5, 보기만 하면 저장 안 함
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const wBad = [], wInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        await P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        const add = await P(() => { const sv = __dbg.save, t = Date.now(); const mk = (aff, nm) => { const p = { uid: sv.uid++, id: 'strider', size: 1.6, rare: false, fed: t - 9e7, born: 0, gen: 1, aff, at: t, nm, nmd: 1 }; sv.pets.push(p); return p.uid; };
          return { a: mk(20, '구름이'), b: mk(40, '콩이') }; });
        const k0 = await P(() => { const o = __dbg.save.gear && __dbg.save.gear.own; if (o) { delete o.bino; delete o.bino2; } return __dbg.fwKinds196(); });
        if (k0.includes('photo') || k0.slice(0, 3).join() !== 'pat,feed,catch') wBad.push('쌍안경 없는데 부탁 목록 ' + k0.join());
        if (k0.length === 3) { const s0 = await P(() => [__dbg.fwToday194()?.k, __dbg.fwToday196()?.k]); if (s0[0] !== s0[1]) wBad.push('v1.94와 다른 부탁 ' + s0.join()); }
        const k1 = await P(() => { const s = __dbg.save; s.gear = s.gear || {}; s.gear.own = s.gear.own || {}; s.gear.own.bino = 1; return __dbg.fwKinds196(); });
        if (!k1.includes('photo') || !k1.includes('quiz')) wBad.push('부탁 목록 ' + k1.join());
        const t1 = await P(() => { const w = __dbg.fwToday196(); return w && { k: w.k, saved: w.saved }; });
        if (!t1 || !k1.includes(t1.k) || t1.saved) wBad.push('오늘 부탁 ' + JSON.stringify(t1));
        const openP = async () => { await page.waitForFunction(() => { if (document.querySelector('#pets').classList.contains('on')) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.body.classList.contains('bino134') && document.querySelector('#binoX')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); __dbg.openPets(); return false; }, null, { timeout: 60000, polling: 700 }).catch(() => {});
          if (!(await P(() => document.querySelector('#pets').classList.contains('on')))) throw new Error('사육장이 안 열림');
          await P(() => document.querySelector('#pTabs button[data-s="strider"]')?.click()); await sleep(500); };
        const row = () => P(() => { const el = document.querySelector('#fw194'); if (!el || !el.offsetParent) return null; const r = el.getBoundingClientRect(), b = el.querySelector('button');
          return { cls: el.className, t: el.innerText.replace(/\n/g, ' '), bot: Math.round(r.bottom), ih: innerHeight, bw: b ? b.offsetWidth : 0, bh: b ? b.offsetHeight : 0, bk: b ? (b.dataset.fw196 || b.dataset.fw194) : '', bin: !b || (b.getBoundingClientRect().right <= innerWidth && b.getBoundingClientRect().bottom <= innerHeight) }; });
        // 📷
        await P(u => { __dbg.FW194.force = { u, k: 'photo' }; __dbg.save.trk.fw = null; }, add.a);
        await openP(); const p1 = await row(); wInfo.p1 = p1 && [p1.bot, p1.ih, p1.bw];
        if (!p1 || !/0\/1/.test(p1.t) || p1.bk !== 'photo' || p1.bot > p1.ih || p1.bw < 48 || p1.bh < 48 || !p1.bin) wBad.push('📷 줄 ' + JSON.stringify(p1));
        if (/"fw":\{/.test(await P(() => localStorage.getItem('summer-catch-v1')) || '')) wBad.push('보기만 했는데 저장됨');
        await P(() => document.querySelector('#fw194 button[data-fw196="photo"]')?.click());
        await page.waitForFunction(() => document.body.classList.contains('bino134'), null, { timeout: 15000 }).catch(() => {});
        const p2 = await P(() => ({ pets: document.querySelector('#pets').classList.contains('on'), bino: document.body.classList.contains('bino134') }));
        if (p2.pets || !p2.bino) wBad.push('📷 사진 찍으러 ' + JSON.stringify(p2));
        await P(() => __dbg.qev194('photo', 1));
        const p3 = await P(() => ({ n: __dbg.fwToday196().n, dot: document.querySelector('#bPet').classList.contains('dot') }));
        if (p3.n !== 1 || !p3.dot) wBad.push('📷 찍기 ' + JSON.stringify(p3));
        await openP(); const p4 = await row(); if (!p4 || !/ready/.test(p4.cls) || p4.bk !== 'get') wBad.push('📷 다 함 ' + JSON.stringify(p4));
        await P(() => document.querySelector('#fw194 button[data-fw194="get"]')?.click()); await sleep(400);
        const p5 = await P(() => ({ fwK: __dbg.save.trk.fwK, got: __dbg.save.trk.fw && __dbg.save.trk.fw.got }));
        if (!p5.fwK || p5.fwK.photo !== 1 || !p5.got) wBad.push('📷 고마움 ' + JSON.stringify(p5));
        // 🧩
        await P(u => { __dbg.FW194.force = { u, k: 'quiz' }; __dbg.save.trk.fw = null; document.querySelector('#pTabs button[data-s="strider"]').click(); }, add.b); await sleep(400);
        const q1 = await row(); if (!q1 || !/0\/2/.test(q1.t) || q1.bk !== 'quiz' || q1.bw < 48 || !q1.bin) wBad.push('🧩 줄 ' + JSON.stringify(q1));
        const gl = await P(() => __dbg.goals196().find(g => g.k === 'fw194'));
        if (!gl || gl.btn !== '퀴즈') wBad.push('🧩 길잡이 ' + JSON.stringify(gl));
        await P(() => document.querySelector('#fw194 button[data-fw196="quiz"]')?.click());
        await page.waitForFunction(() => document.querySelector('#dex').classList.contains('on') && document.querySelector('#dGrid button[data-qz187]'), null, { timeout: 20000 }).catch(() => {});
        if (!(await P(() => document.querySelector('#dex').classList.contains('on') && !!document.querySelector('#dGrid button[data-qz187]')))) wBad.push('🧩 퀴즈가 안 열림');
        await P(() => document.querySelector('#dGrid button[data-qz187="0"]')?.click()); await sleep(400);
        await P(() => document.querySelector('#dGrid [data-qz187n]')?.click()); await sleep(400);
        await P(() => document.querySelector('#dGrid button[data-qz187="1"]')?.click()); await sleep(400);
        const q3 = await P(() => ({ n: __dbg.fwToday196().n, dot: document.querySelector('#bPet').classList.contains('dot') }));
        wInfo.q3 = q3; if (q3.n !== 2 || !q3.dot) wBad.push('🧩 2문제 ' + JSON.stringify(q3));
        // 길잡이에서 바로 퀴즈
        await P(u => { __dbg.FW194.force = { u, k: 'quiz' }; __dbg.save.trk.fw = null; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); }, add.a); await sleep(300);
        await P(() => __dbg.goGo196('pets:fw'));
        await page.waitForFunction(() => document.querySelector('#dex').classList.contains('on'), null, { timeout: 15000 }).catch(() => {});
        if (!(await P(() => document.querySelector('#dex').classList.contains('on')))) wBad.push('길잡이 퀴즈 바로 가기');
        const ac = await P(() => { __dbg.save.trk.fwK = { pat: 1, feed: 1, catch: 1, photo: 1, quiz: 1 }; __dbg.achCheck(true); return !!__dbg.save.achSeen.fwk5; });
        if (!ac) wBad.push('업적 fwk5');
        const ds = await P(() => __dbg.dsAudit1720().bad); if (ds.length) wBad.push('디자인 ' + JSON.stringify(ds).slice(0, 200));
        const sv = await P(() => ({ v: JSON.parse(localStorage.getItem('summer-catch-v1')).v, err: __dbg.FW194.err || __dbg.FW196.err }));
        if (sv.v !== 13 || sv.err) wBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) wBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { wBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`친구 부탁 늘리기 (v1.96) ${vp.width}x${vp.height}: 📷 사진·🧩 퀴즈 부탁은 할 수 있을 때만·바로 가기(쌍안경·도감 퀴즈)·길잡이·고마움 받으면 종류 기록·업적 부탁 박사·보기만 하면 저장 안 함`, !wBad.length, wBad.length ? wBad.slice(0, 5).join(' / ') : JSON.stringify(wInfo));
    }
    // v1.97 세로 폰 사육장: 세로 폰은 수조를 창 폭 가득·종류 탭 바로 아래로, 먹이 주기·짝짓기는 첫 화면 안, 수확·꾸미기는 수조 아래. 세로 태블릿·넓은 화면은 그대로
    {
      const nBad = [], nInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, { width: 390, height: 844 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const uid = await P(() => { const p = __dbg.save.pets[0]; p.nm = '구름이'; p.nmd = 1; return p.uid; });
        for (const vp of [{ width: 390, height: 844, pn: 1, pat: 1 }, { width: 360, height: 780, pn: 1 }, { width: 412, height: 915, pn: 1 }, { width: 800, height: 1280 }, { width: 800, height: 360, wide: 1 }]) {
          const tag = vp.width + 'x' + vp.height;
          await page.setViewportSize({ width: vp.width, height: vp.height }); await sleep(300);
          await P(() => { if (document.querySelector('#pets.on')) document.querySelector('#bPetX')?.click(); });
          await page.waitForFunction(() => { if (document.querySelector('#pets').classList.contains('on')) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); __dbg.openPets(); return false; }, null, { timeout: 60000, polling: 700 }).catch(() => {});
          if (!(await P(() => document.querySelector('#pets').classList.contains('on')))) { nBad.push(tag + ' 사육장이 안 열림'); continue; }
          const ok = await page.waitForFunction(v => { const m = __dbg.pn197(); return m.pn === !!v.pn && m.pnCls === !!v.pn && m.wide === !!v.wide && !!m.tvw; }, vp, { timeout: 30000, polling: 300 }).then(() => true).catch(() => false);
          await sleep(600);
          const m = await P(() => { const c = document.querySelector('#pets .card'); c.scrollTop = 0; return __dbg.pn197(); });
          nInfo[tag] = (m.pn ? 'P' : m.wide ? 'W' : 'N') + ' tv' + (m.tv && m.tv.w) + 'x' + (m.tv && m.tv.h) + '@' + (m.tv && m.tv.y) + ' feed' + (m.feed && (m.feed.y + m.feed.h)) + '/' + m.vh;
          if (!ok) nBad.push(tag + ' 세로 폰 판정 ' + JSON.stringify({ pn: m.pn, pnCls: m.pnCls, wide: m.wide }));
          if (!m.tv || !m.feed || !m.tabs || !m.farm) { nBad.push(tag + ' 요소 없음'); continue; }
          if (m.pnErr) nBad.push(tag + ' 코드 오류 ' + String(m.pnErr).slice(0, 200));
          if (vp.pn) {
            if (m.tv.w < Math.min(300, vp.width - 60)) nBad.push(tag + ' 수조가 폭 가득이 아님 ' + JSON.stringify(m.tv));
            if (m.tv.x < 0 || m.tv.x + m.tv.w > vp.width) nBad.push(tag + ' 수조가 화면 밖 ' + JSON.stringify(m.tv));
            if (!(m.tv.y >= m.tabs.y + m.tabs.h - 4)) nBad.push(tag + ' 수조가 탭 위 ' + JSON.stringify([m.tabs, m.tv]));
            if (m.fw && !(m.fw.y < m.tabs.y)) nBad.push(tag + ' 💭 줄이 탭 아래 ' + JSON.stringify([m.fw, m.tabs]));
            if (!(m.farm.y > m.tv.y + m.tv.h)) nBad.push(tag + ' 수확 줄이 수조 위 ' + JSON.stringify([m.tv, m.farm]));
            if (!(m.feed.y > m.tv.y && m.feed.y + m.feed.h <= m.vh && m.breed.y + m.breed.h <= m.vh)) nBad.push(tag + ' 먹이·짝짓기가 첫 화면 밖 ' + JSON.stringify([m.feed, m.breed, m.vh]));
            if (m.feed.h < 44 || m.breed.h < 44) nBad.push(tag + ' 버튼 작음');
          } else if (!vp.wide && !(m.farm.y < m.tabs.y)) nBad.push(tag + ' 세로 태블릿 순서 바뀜 ' + JSON.stringify([m.farm, m.tabs]));
          if (vp.pat) {
            const pat = await P(u => { const p = __dbg.save.pets.find(x => x.uid === u), a0 = p ? p.aff : null; const at = __dbg.fwTapAt194(u); const tv = document.querySelector('#tv'), r = tv.getBoundingClientRect();
              const pt = at || [r.left + r.width / 2, r.top + r.height / 2], h = document.elementFromPoint(pt[0], pt[1]); return { at, hit: h === tv, a0, a1: p ? p.aff : null }; }, uid);
            nInfo[tag] += ' pat' + JSON.stringify(pat);
            if (!pat.hit) nBad.push(tag + ' 수조 친구 자리가 가려짐 ' + JSON.stringify(pat));
            const rel = await P(() => { const b = document.querySelector('#pList .pr button[data-u]'); if (!b) return null; b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !!h && (h === b || b.contains(h)); });
            if (!rel) nBad.push(tag + ' 스크롤해도 첫 놓아주기가 안 눌림');
            await P(() => { document.querySelector('#pets .card').scrollTop = 0; });
            await sleep(300); await shot('v197-pets-' + tag);
          }
        }
        const sv = await P(() => ({ v: JSON.parse(localStorage.getItem('summer-catch-v1')).v, err: __dbg.pn197().pnErr, e195: __dbg.pm195().err, e135: __dbg.V135 && __dbg.V135.err }));
        if (sv.v !== 13 || sv.err || sv.e195 || sv.e135) nBad.push('저장·오류 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('세로 폰 사육장 (v1.97): 세로 폰 3종은 수조를 창 폭 가득·종류 탭 바로 아래·먹이 주기/짝짓기 첫 화면 안·수확은 수조 아래·친구 자리 안 가려짐, 세로 태블릿·폰 가로는 그대로', !nBad.length, nBad.length ? nBad.slice(0, 5).join(' / ') : JSON.stringify(nInfo));
    }
  }

  // ---------- 8부: 함께 탐험·단짝과 함께 더·세로 폰 수확 칸·별똥별 소원 (v1.98~, 7부가 10분 가까워 나눔) ----------
  if (!QUICK && (!PART || PART === 8)) {
    // v1.98 함께 탐험: 친구 카드 '🎒 같이 탐험' → 들판 왼쪽 위 얼굴 칸·말풍선(인사·잡기·근처 귀한 친구 방향·톡), 같이 잡을 때 호감도 +1(하루 10번), 업적 cmp30, 길잡이, 쉬게 하기·놓아주면 사라짐, 보기만 하면 저장 안 함
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const cBad = [], cInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll();
        const uid = await P(() => { const p = __dbg.save.pets[0]; p.nm = '구름이'; p.nmd = 1; p.aff = 20; return p.uid; });
        const g0 = await P(() => ({ chip: !!document.querySelector('#cmp198') && document.querySelector('#cmp198').style.display !== 'none', g: __dbg.goals198().some(g => g.k === 'cmp198') }));
        if (g0.chip || !g0.g) cBad.push('시작 ' + JSON.stringify(g0));
        // 길잡이 → 친구 카드
        await page.waitForFunction(() => { const r = document.querySelector('#pc192.on .pcGo198 button'); if (r) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start' && o.id !== 'pets') o.classList.remove('on'); }); __dbg.goGo198('pets:cmp'); return false; }, null, { timeout: 60000, polling: 700 }).catch(() => {});
        await sleep(500);
        const r1 = await P(() => { const b = document.querySelector('#pc192.on .pcGo198 button'); if (!b) return null; const q = b.getBoundingClientRect(), c = document.querySelector('.pcC192').getBoundingClientRect(), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
          return { k: b.dataset.cmp198, w: b.offsetWidth, h: b.offsetHeight, in: q.bottom <= innerHeight && q.right <= innerWidth && q.top >= 0, cb: Math.round(c.bottom), ih: innerHeight, hit: !!h && (h === b || b.contains(h)) }; });
        cInfo.card = r1 && [r1.cb, r1.ih];
        if (!r1 || r1.k !== 'on' || r1.w < 48 || r1.h < 48 || !r1.in || !r1.hit || r1.cb > r1.ih) cBad.push('카드 줄 ' + JSON.stringify(r1));
        if (/cmp198/.test(await P(() => localStorage.getItem('summer-catch-v1')) || '')) cBad.push('보기만 했는데 저장됨');
        const ds = await P(() => __dbg.dsAudit1720().bad); if (ds.length) cBad.push('디자인 ' + JSON.stringify(ds).slice(0, 200));
        await shot('v198-card0-' + tag);
        await page.click('#pc192 .pcGo198 button'); await sleep(500);
        const r2 = await P(() => ({ u: __dbg.save.trk.cmp198 && __dbg.save.trk.cmp198.u, k: document.querySelector('#pc192 .pcGo198 button')?.dataset.cmp198, ls: /cmp198/.test(localStorage.getItem('summer-catch-v1') || ''), g: __dbg.goals198().some(g => g.k === 'cmp198') }));
        if (r2.u !== uid || r2.k !== 'off' || !r2.ls || r2.g) cBad.push('같이 탐험 누름 ' + JSON.stringify(r2));
        await shot('v198-card1-' + tag);
        // 들판: 얼굴 칸·인사
        await P(() => { __dbg.pcClose192(); document.querySelector('#bPetX')?.click(); });
        await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const e = document.querySelector('#cmp198'); return e && e.style.display !== 'none' && __dbg.CMP198.n.say >= 1 && !__dbg.paused(); }, null, { timeout: 30000, polling: 500 }).catch(() => {});
        const f1 = await P(() => { const e = document.querySelector('#cmp198'), r = e.getBoundingClientRect(), b = e.querySelector('.cmpB198').getBoundingClientRect();
          return { d: e.style.display, r: [r.left, r.top, r.right, r.bottom].map(Math.round), b: [b.left, b.top, b.right, b.bottom].map(Math.round), say: __dbg.CMP198.last, iw: innerWidth, ih: innerHeight }; });
        cInfo.chip = f1.r; await shot('v198-field-' + tag);
        if (f1.d === 'none' || !/같이 탐험하자/.test(f1.say || '')) cBad.push('얼굴 칸·인사 ' + JSON.stringify(f1));
        if (f1.r[0] < 0 || f1.r[3] > f1.ih || f1.r[2] > f1.iw || f1.b[2] > f1.iw + 1 || f1.b[1] < 0) cBad.push('얼굴 칸·말풍선 화면 밖 ' + JSON.stringify(f1));
        const au = await P(AUDIT118); const bad = [...au.small, ...au.off, ...au.ovl].filter(x => /cmp198/.test(x));
        if (bad.length) cBad.push('아동 사용성 ' + bad.join(','));
        // 같이 잡기: 호감도 +1, 하루 10번까지
        const c1 = await P(() => { const out = []; for (let i = 0; i < 11; i++) { __dbg.CMP198.lastSp = { t: performance.now(), nm: '참매미', rare: false, t3: false }; __dbg.qev194('catch', 1); out.push(__dbg.save.pets[0].aff); } return { aff: out, rec: __dbg.save.trk.cmp198, say: __dbg.CMP198.last }; });
        cInfo.aff = [20, c1.aff[9], c1.aff[10]];
        if (!(c1.aff[0] > 20) || c1.aff[10] !== c1.aff[9] || c1.rec.n !== 10 || c1.rec.N !== 11 || !/참매미/.test(c1.say || '')) cBad.push('같이 잡기 ' + JSON.stringify(c1));
        // 근처 귀한 친구 방향
        const n1 = await P(() => { const c = __dbg.creaturesNow.find(x => x.sp && !x.sp.tut); return c ? __dbg.cmpNear198(c) : 'none'; });
        if (n1 !== 'none' && (!n1 || !['앞쪽', '왼쪽', '오른쪽', '뒤쪽'].includes(n1.dir) || !/쉿/.test(n1.t))) cBad.push('근처 ' + JSON.stringify(n1));
        // 얼굴 칸 톡
        await page.click('#cmp198'); await sleep(300);
        const t1 = await P(() => ({ tap: __dbg.CMP198.n.tap, say: __dbg.CMP198.last }));
        // 오늘 친구 부탁이 '🤚 쓰다듬기'인 날(날짜로 정해짐, 12/21 CI)은 v1.99부터 얼굴 칸 톡이 쓰다듬기 → '간지러워'도 맞아요
        if (t1.tap !== 1 || !/10마리|간지러워/.test(t1.say || '')) cBad.push('톡 ' + JSON.stringify(t1));
        // 업적
        const ac = await P(() => { __dbg.save.trk.cmp198.N = 30; __dbg.achCheck(true); return !!__dbg.save.achSeen.cmp30; });
        if (!ac) cBad.push('업적 cmp30');
        // 놓아주면 사라짐
        const gone = await P(async u => { const s = __dbg.save, keep = s.pets.slice(); s.pets = s.pets.filter(p => p.uid !== u); await new Promise(r => setTimeout(r, 1200)); const d = document.querySelector('#cmp198').style.display; s.pets = keep; return d; }, uid);
        if (gone !== 'none') cBad.push('놓아준 뒤 얼굴 칸 ' + gone);
        // 쉬게 하기
        await P(() => __dbg.cmpSet198(null)); await sleep(800);
        const o1 = await P(() => ({ d: document.querySelector('#cmp198').style.display, u: __dbg.save.trk.cmp198.u }));
        if (o1.d !== 'none' || o1.u !== null) cBad.push('쉬게 하기 ' + JSON.stringify(o1));
        const sv = await P(() => ({ v: JSON.parse(localStorage.getItem('summer-catch-v1')).v, err: __dbg.CMP198.err }));
        if (sv.v !== 13 || sv.err) cBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) cBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { cBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`함께 탐험 (v1.98) ${tag}: 친구 카드 🎒 같이 탐험 → 들판 얼굴 칸·말풍선(인사·잡기·근처 방향·톡)·같이 잡을 때 호감도 +1 하루 10번·업적·길잡이·쉬게 하기/놓아주면 사라짐·보기만 하면 저장 안 함`, !cBad.length, cBad.length ? cBad.slice(0, 5).join(' / ') : JSON.stringify(cInfo));
    }
    // v1.99 단짝과 함께 더: 같이 다니는 친구가 오늘 부탁 알려 주기·같이 잡기에 (부탁 n/g)·새 친구 사진에 말풍선+호감도+사진 수·밤 쌍안경 눈빛 말·얼굴 칸 톡 = 쓰다듬기 부탁·업적 cmpph10
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const dBad = [], dInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll();
        const uid = await P(() => { const p = __dbg.save.pets[0]; p.nm = '구름이'; p.nmd = 1; p.aff = 20; __dbg.FW194.force = { u: p.uid, k: 'catch' }; __dbg.cmpSet198(p.uid); return p.uid; });
        // 오늘 부탁 알려 주기(들판에서 한 번)
        await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); return __dbg.CMP199.n.wish >= 1; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        const w1 = await P(() => ({ n: __dbg.CMP199.n.wish, say: __dbg.CMP198.last }));
        if (w1.n !== 1 || !/오늘 내 부탁/.test(w1.say || '') || !/0\/2/.test(w1.say || '')) dBad.push('부탁 알려 주기 ' + JSON.stringify(w1));
        // 같이 잡기 2번 → (부탁 1/2) → (부탁 다 했어)
        const c1 = await P(() => { const out = []; for (let i = 0; i < 2; i++) { __dbg.CMP198.lastSp = { t: performance.now(), nm: '참매미', rare: false, t3: false }; __dbg.qev194('catch', 1); out.push(__dbg.CMP198.pend ? __dbg.CMP198.pend.t : __dbg.CMP198.last); } return { s: out, fw: __dbg.save.trk.fw }; });
        dInfo.catch = c1.s.map(x => (x || '').slice(-14));
        if (!/\(부탁 1\/2\)/.test(c1.s[0] || '') || !/부탁 다 했어/.test(c1.s[1] || '') || !c1.fw || c1.fw.n !== 2) dBad.push('같이 잡기 부탁 ' + JSON.stringify(c1));
        await shot('v199-catch-' + tag);
        // 쌍안경 새 친구 사진 → 말풍선·호감도·사진 수
        await P(() => { __dbg.save.gear = __dbg.save.gear || { own: {} }; __dbg.save.gear.own = __dbg.save.gear.own || {}; __dbg.save.gear.own.bino = 1; });
        await page.waitForFunction(() => { if (document.body.classList.contains('bino134')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.binoOn134(); return false; }, null, { timeout: 30000, polling: 700 }).catch(() => {});
        const a0 = await P(() => ({ aff: __dbg.save.pets[0].aff, n: __dbg.save.trk.cmp198.n }));
        let ph = null;
        for (let k = 0; k < 3 && !(ph && ph.P >= 1); k++) {
          const n0 = await P(() => { const C = __dbg.crs().filter(c => !c.gone && !c.tut && c.sp && __dbg.SPI[c.sp.id] && !(c.h127 && c.h127.hid)); __dbg.X185.force = C[0]; return __dbg.PH184.shots; });
          await P(() => document.querySelector('#binoP').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
          await page.waitForFunction(n => __dbg.PH184.shots > n || __dbg.PH184.blank || __dbg.PH184.err, n0, { timeout: 30000 }).catch(() => {});
          await sleep(600);
          ph = await P(() => ({ P: __dbg.cmpP199(), n: __dbg.save.trk.cmp198.n, aff: __dbg.save.pets[0].aff, say: __dbg.CMP198.pend ? __dbg.CMP198.pend.t : __dbg.CMP198.last, sp: __dbg.PH184.last && __dbg.PH184.last.sp }));
        }
        dInfo.photo = ph && [ph.P, ph.sp];
        if (!ph || ph.P !== 1 || ph.n !== a0.n + 1 || !(ph.aff > a0.aff) || !/📷/.test(ph.say || '')) dBad.push('같이 사진 ' + JSON.stringify({ a0, ph }));
        // 밤 쌍안경 눈빛 말(쌍안경 렌즈 위에서도 얼굴 칸·말풍선이 보이고 눌림)
        const e1 = await P(() => { __dbg.cmpEye199(3, [{ d: 12 }, { d: 30 }]); const e = document.querySelector('#cmp198'), r = e.getBoundingClientRect(), b = e.querySelector('.cmpB198').getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return { say: __dbg.CMP198.last, hit: !!h && (h === e || e.contains(h)), bino: document.body.classList.contains('bino134'), b: [b.left, b.top, b.right, b.bottom].map(Math.round), iw: innerWidth, ih: innerHeight }; });
        dInfo.eyeB = e1.b;
        if (!/반짝이는 눈이 3개/.test(e1.say || '') || !/12m/.test(e1.say || '') || !e1.hit || e1.b[2] > e1.iw + 1 || e1.b[1] < 0 || e1.b[3] > e1.ih) dBad.push('밤 눈빛 말 ' + JSON.stringify(e1));
        await sleep(300); await shot('v199-eye-' + tag);
        // 쓰다듬기 부탁: 얼굴 칸 톡 3번
        await P(() => { __dbg.binoOff134(true); delete __dbg.save.trk.fw; __dbg.FW194.force = { u: __dbg.save.pets[0].uid, k: 'pat' }; });
        await sleep(700); await closeAll();
        for (let i = 0; i < 3; i++) { await page.click('#cmp198'); await sleep(300); }
        const t1 = await P(() => ({ fw: __dbg.save.trk.fw, say: __dbg.CMP198.last, pat: __dbg.CMP199.n.pat }));
        if (!t1.fw || t1.fw.k !== 'pat' || t1.fw.n !== 3 || t1.pat !== 3 || !/간지러워/.test(t1.say || '') || !/부탁 다 했어/.test(t1.say || '')) dBad.push('톡 쓰다듬기 ' + JSON.stringify(t1));
        // 카드 줄 사진 수·업적
        const r1 = await P(() => { __dbg.save.trk.cmp198.P = 10; __dbg.achCheck(true); return { ach: !!__dbg.save.achSeen.cmpph10 }; });
        if (!r1.ach) dBad.push('업적 cmpph10');
        const sv = await P(() => ({ v: JSON.parse(localStorage.getItem('summer-catch-v1')).v, err: __dbg.CMP199.err, err198: __dbg.CMP198.err }));
        if (sv.v !== 13 || sv.err || sv.err198) dBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) dBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { dBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`단짝과 함께 더 (v1.99) ${tag}: 오늘 부탁 알려 주기·같이 잡기 (부탁 n/g)·새 친구 사진 말풍선+호감도+사진 수·밤 쌍안경 눈빛 말(렌즈 위에서도 보임)·얼굴 칸 톡 = 쓰다듬기 부탁·업적`, !dBad.length, dBad.length ? dBad.slice(0, 5).join(' / ') : JSON.stringify(dInfo));
    }
    // v1.100 세로 폰 수확 칸: 세로 폰은 수확 설명 줄을 접고(제목 톡 → 펼침/접힘)·받기/연구소 가로, 360×780에서도 수확 줄이 첫 화면 안. 폰 가로·세로 태블릿은 그대로
    {
      const fBad = [], fInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, { width: 360, height: 780 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const s0 = await P(() => localStorage.getItem('summer-catch-v1'));
        for (const vp of [{ width: 360, height: 780, pn: 1 }, { width: 390, height: 844, pn: 1 }, { width: 800, height: 1280 }, { width: 800, height: 360 }]) {
          const tag = vp.width + 'x' + vp.height;
          await page.setViewportSize({ width: vp.width, height: vp.height }); await sleep(300);
          await P(() => { if (document.querySelector('#pets.on')) document.querySelector('#bPetX')?.click(); });
          await page.waitForFunction(() => { if (document.querySelector('#pets').classList.contains('on')) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); __dbg.openPets(); return false; }, null, { timeout: 60000, polling: 700 }).catch(() => {});
          if (!(await P(() => document.querySelector('#pets').classList.contains('on')))) { fBad.push(tag + ' 사육장이 안 열림'); continue; }
          const ok = await page.waitForFunction(v => { const m = __dbg.fm1100(); return m.pn === !!v.pn && m.compact === !!v.pn && !!m.farm; }, vp, { timeout: 30000, polling: 300 }).then(() => true).catch(() => false);
          await sleep(500);
          const m = await P(() => { document.querySelector('#pets .card').scrollTop = 0; return __dbg.fm1100(); });
          fInfo[tag] = (m.compact ? 'C' : 'N') + ' farm' + (m.farm && (m.farm.y + '+' + m.farm.h)) + '/' + m.cardBot;
          if (!ok) fBad.push(tag + ' 판정 ' + JSON.stringify({ pn: m.pn, compact: m.compact }));
          if (m.err) fBad.push(tag + ' 코드 오류 ' + String(m.err).slice(0, 200));
          if (!m.farm || !m.harv || !m.lab) { fBad.push(tag + ' 요소 없음'); continue; }
          if (vp.pn) {
            if (m.farm.y + m.farm.h > m.cardBot) fBad.push(tag + ' 수확 줄이 첫 화면 밖 ' + JSON.stringify([m.farm, m.cardBot]));
            if (m.farm.h > 80) fBad.push(tag + ' 수확 줄이 높음 ' + m.farm.h);
            if (m.small !== 'none') fBad.push(tag + ' 설명 줄이 안 접힘');
            if (m.harv.h < 44 || m.lab.h < 44 || Math.abs(m.harv.y - m.lab.y) > 2) fBad.push(tag + ' 받기·연구소 버튼 ' + JSON.stringify([m.harv, m.lab]));
            if (/모였어요/.test(m.txt.split('친구가')[0])) fBad.push(tag + ' 숫자 줄이 안 짧아짐');
            await page.click('#farm .fmt b'); await sleep(250);
            const o = await P(() => __dbg.fm1100());
            if (!o.open || o.small === 'none' || !(o.farm.h > m.farm.h)) fBad.push(tag + ' 톡 눌러도 안 펼쳐짐 ' + JSON.stringify({ open: o.open, small: o.small, h: o.farm.h }));
            if (vp.width === 360) { await P(() => { const f = document.querySelector('#farm'); document.querySelector('#pets .card').scrollTop = f.offsetTop - 250; }); await sleep(250); await shot('v1100-farm-open-' + tag); }
            await page.click('#farm .fmt b'); await sleep(250);
            const c = await P(() => __dbg.fm1100());
            if (c.open || c.small !== 'none') fBad.push(tag + ' 다시 눌러도 안 접힘');
            await P(() => { document.querySelector('#pets .card').scrollTop = 0; }); await sleep(200);
            if (vp.width === 360) await shot('v1100-farm-' + tag);
          } else {
            if (m.compact || m.small === 'none') fBad.push(tag + ' 넓은 화면인데 접힘 ' + JSON.stringify({ compact: m.compact, small: m.small }));
            if (!/모였어요/.test(m.txt)) fBad.push(tag + ' 넓은 화면 글이 바뀜');
          }
        }
        await P(() => { if (document.querySelector('#pets.on')) document.querySelector('#bPetX')?.click(); });
        const sv = await P(() => ({ v: JSON.parse(localStorage.getItem('summer-catch-v1')).v, err: __dbg.fm1100().err, e197: __dbg.pn197().pnErr }));
        if (sv.v !== 13 || sv.err || sv.e197) fBad.push('저장·오류 ' + JSON.stringify(sv));
        if (!s0) fBad.push('시작 저장 없음');
        const e = errDelta(errs, 0);
        if (e.length) fBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { fBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('세로 폰 수확 칸 (v1.100): 세로 폰은 수확 설명 줄을 접고(제목 톡으로 펼침·접힘)·숫자 짧게·받기/연구소 가로, 360×780에서도 수확 줄이 첫 화면 안, 폰 가로·세로 태블릿은 그대로', !fBad.length, fBad.length ? fBad.slice(0, 5).join(' / ') : JSON.stringify(fInfo));
    }
    // v1.101 별똥별 소원: 밤하늘에 별똥별(세상 하늘에 붙은 줄) → '🌠 소원 빌기!' 버튼(48px+, 화면 안, 안 겹침) → 🪙30 ✨1 하루 10번·별똥별 이야기·업적 wish10·길잡이(밤으로 바꾸기), 낮·창 열림엔 안 나옴, 보기만 하면 저장 안 함
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }, { width: 360, height: 640 }]) {
      const mBad = [], mInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200); await closeAll();
        const g0 = await P(() => ({ auto: __dbg.MET1101.auto, g: __dbg.goals1101().find(g => g.k === 'wish1101') || null, ls: /wish1101/.test(localStorage.getItem('summer-catch-v1') || '') }));
        if (g0.auto || !g0.g || g0.ls) mBad.push('시작 ' + JSON.stringify(g0));
        // 길잡이 → 밤으로 바꾸고 하늘 보기 → 별똥별
        await P(() => { __dbg.MET1101.auto = true; __dbg.goGo1101('night1101'); });
        await page.waitForFunction(() => { if (__dbg.MET1101.on) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); if (__dbg.metSky1101() && !__dbg.MET1101.wishOk) __dbg.metSpawn1101(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await sleep(500);
        const m1 = await P(() => { const b = document.querySelector('#wish1101'), q = b.getBoundingClientRect(), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
          return { on: __dbg.MET1101.on, vis: __dbg.MET1101.vis, night: __dbg.night178, ok: __dbg.MET1101.wishOk, w: b.offsetWidth, h: b.offsetHeight, r: [q.left, q.top, q.right, q.bottom].map(Math.round), hit: !!h && (h === b || b.contains(h)), iw: innerWidth, ih: innerHeight }; });
        mInfo.btn = m1.r; mInfo.met = m1.vis; await shot('v1101-met-' + tag);
        if (!m1.ok || m1.w < 48 || m1.h < 48 || !m1.hit || m1.r[0] < 0 || m1.r[1] < 0 || m1.r[2] > m1.iw || m1.r[3] > m1.ih) mBad.push('소원 버튼 ' + JSON.stringify(m1));
        if (!m1.vis || m1.vis.x < 0 || m1.vis.x > m1.iw || m1.vis.y < 0 || m1.vis.y > m1.ih) mBad.push('별똥별 화면 밖 ' + JSON.stringify(m1.vis));
        const au = await P(AUDIT118); const bad = [...au.small, ...au.off, ...au.ovl].filter(x => /wish1101/.test(x));
        if (bad.length) mBad.push('아동 사용성 ' + bad.join(','));
        if (/wish1101/.test(await P(() => localStorage.getItem('summer-catch-v1')) || '')) mBad.push('보기만 했는데 저장됨');
        // 소원 빌기
        const c0 = await P(() => ({ c: __dbg.save.coins, s: __dbg.save.dust }));
        await page.click('#wish1101'); await sleep(450);
        const w1 = await P(() => { const b = document.querySelector('#wish1101'), q = b.getBoundingClientRect(), ovl = [];
          for (const e of document.querySelectorAll('button,.chip')) { if (e === b || b.contains(e) || e.closest('.ov')) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || getComputedStyle(e).visibility === 'hidden') continue;
            if (Math.min(q.right, r.right) - Math.max(q.left, r.left) > 2 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 2) ovl.push(e.id || e.className); }
          return { c: __dbg.save.coins, s: __dbg.save.dust, rec: __dbg.save.trk.wish1101, f: b.classList.contains('fact') && b.querySelector('.f').textContent, ovl, r: [q.left, q.top, q.right, q.bottom].map(Math.round), ls: /wish1101/.test(localStorage.getItem('summer-catch-v1') || '') }; });
        mInfo.fact = w1.r; await shot('v1101-fact-' + tag);
        if (w1.c !== c0.c + 30 || w1.s !== c0.s + 1 || !w1.rec || w1.rec.n !== 1 || w1.rec.N !== 1 || !w1.ls || !/별똥별|유성/.test(w1.f || '')) mBad.push('소원 빌기 ' + JSON.stringify({ c0, w1 }));
        if (w1.ovl.length || w1.r[0] < 0 || w1.r[2] > vp.width || w1.r[3] > vp.height) mBad.push('이야기 겹침·화면 밖 ' + JSON.stringify(w1));
        // 하루 10번까지
        const cap = await P(() => { const o = []; for (let i = 0; i < 10; i++) { __dbg.MET1101.wishOk = true; o.push(__dbg.metWish1101().gave); } return { o, rec: __dbg.save.trk.wish1101, g: __dbg.goals1101().some(g => g.k === 'wish1101') }; });
        if (cap.o.filter(x => x).length !== 9 || cap.o[9] !== false || cap.rec.n !== 10 || cap.rec.N !== 11 || cap.g) mBad.push('하루 10번 ' + JSON.stringify(cap));
        const ac = await P(() => { __dbg.achCheck(true); return !!__dbg.save.achSeen.wish10; });
        if (!ac) mBad.push('업적 wish10');
        // 창 열림·낮에는 안 나옴
        const q1 = await P(() => { __dbg.MET1101.wishOk = false; document.querySelector('#quest').classList.add('on'); const a = __dbg.metSky1101(), b = __dbg.metSpawn1101(); document.querySelector('#quest').classList.remove('on'); __dbg.toggleNight(); const c = __dbg.metSky1101(), d = __dbg.metSpawn1101(); return { a, b, c, d }; });
        if (q1.a || q1.b || q1.c || q1.d) mBad.push('창 열림·낮 ' + JSON.stringify(q1));
        const sv = await P(() => ({ v: JSON.parse(localStorage.getItem('summer-catch-v1')).v, err: __dbg.MET1101.err }));
        if (sv.v !== 13 || sv.err) mBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) mBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { mBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`별똥별 소원 (v1.101) ${tag}: 밤하늘 별똥별 → 소원 빌기 버튼(48px·화면 안·안 겹침) → 🪙30 ✨1 하루 10번·별똥별 이야기·업적·길잡이(밤으로), 낮·창 열림엔 안 나옴, 보기만 하면 저장 안 함`, !mBad.length, mBad.length ? mBad.slice(0, 5).join(' / ') : JSON.stringify(mInfo));
    }
  }

  // ---------- 9부: 별자리 모으기·유성우 밤 (v1.102~, 8부가 7분 가까워 나눔) ----------
  if (!QUICK && (!PART || PART === 9)) {
    // v1.102 별자리 모으기·유성우 밤: 선물 받는 소원마다 별자리 별 하나(이야기 상자 아래 그림·'⭐ 북두칠성 n/7', 화면 안·안 겹침) → 7개 다 켜면 🪙100 ✨3·별자리 이야기·다음 별자리, 하루 10번 넘은 소원은 별 안 늘어남, 유성우 밤엔 다음 별똥별 12~20초, 길잡이 '별자리 모으기', 보기만 하면 저장 안 함
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200); await closeAll();
        const g0 = await P(() => ({ n: __dbg.conNow1102(), g: __dbg.goals1102().some(g => g.k === 'con1102'), sh: __dbg.shToday1102(), ls: /con1102/.test(localStorage.getItem('summer-catch-v1') || '') }));
        if (g0.n.i !== 0 || g0.n.s !== 0 || g0.g || g0.sh || g0.ls) sBad.push('시작 ' + JSON.stringify(g0));
        await P(() => { __dbg.MET1101.auto = true; __dbg.goGo1101('night1101'); });
        await page.waitForFunction(() => { if (__dbg.MET1101.on || __dbg.MET1101.wishOk) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); if (__dbg.metSky1101()) __dbg.metSpawn1101(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await sleep(400);
        const c0 = await P(() => ({ c: __dbg.save.coins, s: __dbg.save.dust, ok: __dbg.MET1101.wishOk }));
        if (!c0.ok) sBad.push('별똥별 안 옴');
        await page.click('#wish1101', { timeout: 8000 }); await sleep(450);
        const w1 = await P(() => { const b = document.querySelector('#wish1101'), q = b.getBoundingClientRect(), cb = b.querySelector('.con1102'), cr = cb ? cb.getBoundingClientRect() : null, ovl = [];
          for (const e of document.querySelectorAll('button,.chip')) { if (e === b || b.contains(e) || e.closest('.ov')) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || getComputedStyle(e).visibility === 'hidden' || getComputedStyle(e).display === 'none') continue;
            if (Math.min(q.right, r.right) - Math.max(q.left, r.left) > 2 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 2) ovl.push(e.id || e.className); }
          return { c: __dbg.save.coins, rec: __dbg.save.trk.con1102, lb: cb && cb.querySelector('b').textContent, lit: b.querySelectorAll('.con1102 circle.on').length, cr: cr && [cr.left, cr.top, cr.right, cr.bottom].map(Math.round), r: [q.left, q.top, q.right, q.bottom].map(Math.round), ovl, g: (__dbg.goals1102().find(g => g.k === 'con1102') || {}).t }; });
        sInfo.box = w1.r; await shot('v1102-con-' + tag);
        if (!w1.rec || w1.rec.i !== 0 || w1.rec.s !== 1 || w1.lit !== 1 || !/북두칠성 1\/7/.test(w1.lb || '') || !/북두칠성.*1\/7/.test(w1.g || '')) sBad.push('첫 별 ' + JSON.stringify(w1));
        if (!w1.cr || w1.cr[3] - w1.cr[1] < 30 || w1.r[0] < 0 || w1.r[1] < 0 || w1.r[2] > vp.width || w1.r[3] > vp.height || w1.ovl.length) sBad.push('상자 자리 ' + JSON.stringify(w1));
        // 7개 다 켜기 → 🪙100 ✨3, 다음 별자리
        const f = await P(() => { const c1 = __dbg.save.coins, s1 = __dbg.save.dust, o = []; for (let i = 0; i < 6; i++) { __dbg.MET1101.wishOk = true; const x = __dbg.metWish1102(); o.push(x.fin); }
          return { o, dc: __dbg.save.coins - c1, ds: __dbg.save.dust - s1, rec: __dbg.save.trk.con1102, lb: document.querySelector('#wish1101 .con1102 b').textContent, f: document.querySelector('#wish1101 .f').textContent, g: (__dbg.goals1102().find(g => g.k === 'con1102') || {}).t }; });
        sInfo.fin = f.lb; await shot('v1102-fin-' + tag);
        if (f.o.filter(x => x).length !== 1 || !f.o[5] || f.dc !== 6 * 30 + 100 || f.ds !== 6 + 3 || f.rec.i !== 1 || f.rec.s !== 0 || f.rec.N !== 7 || !/북두칠성 완성/.test(f.lb) || !/북극성/.test(f.f) || !/카시오페이아/.test(f.g || '')) sBad.push('완성 ' + JSON.stringify(f));
        // 하루 10번 넘으면 별 안 늘어남
        const cap = await P(() => { for (let i = 0; i < 4; i++) { __dbg.MET1101.wishOk = true; __dbg.metWish1102(); } const a = JSON.stringify(__dbg.save.trk.con1102); __dbg.MET1101.wishOk = true; const x = __dbg.metWish1102(); return { gave: x.gave, a, b: JSON.stringify(__dbg.save.trk.con1102), lb: x.con && x.con.lb }; });
        if (cap.gave !== false || cap.a !== cap.b || !/오늘 별은 다/.test(cap.lb || '')) sBad.push('하루 10번 ' + JSON.stringify(cap));
        // 유성우 밤: 알림 한 번·다음 별똥별 12~20초
        const sh = await P(() => { const n0 = __dbg.SH1102.n.show; __dbg.SH1102.force = true; __dbg.SH1102.shownD = ''; __dbg.MET1101.wishOk = false; __dbg.MET1101.factUntil = 0; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); });
          const sky = __dbg.metSky1101(); __dbg.shTick1102(); const t = document.querySelector('#toast').textContent; __dbg.MET1101.next = 60; __dbg.shTick1102(); const nx = __dbg.MET1101.next;
          __dbg.SH1102.force = false; __dbg.MET1101.next = 60; __dbg.shTick1102(); const nf = __dbg.MET1101.next; __dbg.SH1102.force = null; return { sky, t, nx, nf, n: { fast: __dbg.SH1102.n.fast, show: __dbg.SH1102.n.show - n0 } }; });
        if (!sh.sky || !/유성우/.test(sh.t) || !(sh.nx >= 12 && sh.nx <= 20) || sh.nf !== 60 || sh.n.show !== 1) sBad.push('유성우 ' + JSON.stringify(sh));
        const sv = await P(() => ({ v: JSON.parse(localStorage.getItem('summer-catch-v1')).v, err: [__dbg.MET1101.err, __dbg.SH1102.err].filter(Boolean) }));
        if (sv.v !== 13 || sv.err.length) sBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`별자리 모으기·유성우 밤 (v1.102) ${tag}: 소원마다 별자리 별 하나(그림·n/7, 화면 안·안 겹침) → 다 켜면 🪙100 ✨3·별자리 이야기·다음 별자리, 하루 10번 넘으면 별 그대로, 유성우 밤 12~20초, 길잡이, 저장 v13`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }    // v1.103 바다 지역·모래사장 조개 캐기: 바다 친구 24종·그림, 모래사장·파도·캠프·사람, 얕은 물(발목)·깊은 바다(헤엄·잠수), 숨구멍에서 조개 캐기(못 만난 조개 보장), 길잡이, 저장 v13
    {
      const sBad = [], sInfo = {};
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await closeAll(); await sleep(800); await closeAll();
        const g0 = await P(() => ({ c: __dbg.save.coins, n: __dbg.OCEAN_IDS().filter(id => !__dbg.SPI[id].f1120).length, reg: Object.keys(__dbg.REGIONS || {}).length, goal: __dbg.goals1300().some(g => g.k === 'ocean') }));
        sInfo.start = g0;
        if (g0.n !== 24 || !g0.goal) sBad.push('시작 ' + JSON.stringify(g0)); // v1.114 새 물고기(f1120)는 그림 대신 입체 모델이라 24종 점검에서 빼요
        await P(() => __dbg.travel('ocean')); await sleep(4500); await closeAll();
        const r = await P(() => { const D = __dbg, R = D.reg(), Pl = D.player, s = new Set(), dup = [];
          for (const sp of D.SPECIES) { if (s.has(sp.id)) dup.push(sp.id); s.add(sp.id); }
          return { id: R.id, terr: R.terrain, err: [D.OC.err, D.CLM.err].filter(Boolean), palms: D.OC.palms, pines: D.OC.trees, waves: D.OC.waves.length, zones: D.OC.zones, clam: D.CLM.spots.length, gold: D.CLM.spots.filter(x => x.gold).length,
            pools: D.DP.pools.length, dep: +D.depthAt(Pl.x, Pl.z).toFixed(2), npc: D.NPCS.filter(d => d.reg === 'ocean').length, sea: +D.depthAt(0, D.ocShore(0) - 40).toFixed(2), ankle: +D.depthAt(0, D.ocShore(0) - 2).toFixed(2), ocv: D.save.trk.ocv, dup }; });
        sInfo.reg = r;
        if (r.id !== 'ocean' || r.terr !== 'galapagos' || r.err.length || r.dup.length) sBad.push('지역 ' + JSON.stringify(r));
        if (!(r.palms >= 20) || !(r.pines >= 40) || r.waves !== 4 || !(r.clam >= 14) || r.gold !== 2 || !(r.pools >= 20) || r.npc !== 2 || r.ocv !== 1) sBad.push('바닷가 ' + JSON.stringify(r));
        if (r.dep > 0 || !(r.sea > 3) || !(r.ankle > 0.02 && r.ankle < 0.3) || !(r.zones && r.zones.bank > 200 && r.zones.pond > 100 && r.zones.ocfar > 80)) sBad.push('깊이·구역 ' + JSON.stringify(r));
        sInfo.art = await P(() => Promise.all(__dbg.OCEAN_IDS().filter(id => !__dbg.SPI[id].f1120).flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/ocean/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'tree_c', 'sky_day', 'tex_grass', 'flower_a', 'flower_b'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/ocean/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (sInfo.art !== 24 * 2 + 7) sBad.push('그림 ' + sInfo.art + '/55');
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'ocean'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 3; }, null, { timeout: 45000, polling: 500 }).catch(() => {});
        sInfo.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'ocean'); return { n: L.length, kinds: new Set(L.map(c => c.sp.id)).size }; });
        if (!(sInfo.crs.n >= 6) || !(sInfo.crs.kinds >= 3)) sBad.push('친구 나오기 ' + JSON.stringify(sInfo.crs));
        // 조개 캐기: 숨구멍 앞에서 '조개 캐기' → 8번 넘게 새 조개가 없었으면 못 만난 조개가 꼭 나와요
        await P(() => { const D = __dbg, s = D.CLM.spots.find(x => !x.gold), Pl = D.player; D.clamTrk().p = 8; Pl.x = s.x; Pl.z = s.z + 0.6; Pl.yaw = 0; Pl.pitch = -0.5; });
        // 구멍 옆에 다른 친구가 있으면 버튼이 '잡기'가 돼요(12/21 CI store 한 번) → 기다리는 동안 7m 안 친구는 치워요
        await page.waitForFunction(() => { const D = __dbg, p = D.player; try { for (const c of [...D.crs()]) if (c.mesh && Math.hypot(c.mesh.position.x - p.x, c.mesh.position.z - p.z) < 7) D.removeCreature(c); } catch (e) {} return /조개/.test(document.querySelector('#act').textContent); }, null, { timeout: 15000, polling: 200 }).catch(() => {});
        sInfo.btn = await P(() => document.querySelector('#act').textContent);
        await shot('v1103-clam-hole');
        await P(() => document.querySelector('#act').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })));
        await page.waitForFunction(() => !!__dbg.CLM.last, null, { timeout: 20000 }).catch(() => {});
        sInfo.fps = await P(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(n / 2); }; requestAnimationFrame(f); }));
        await page.waitForFunction(() => document.querySelector('#catch.on'), null, { timeout: 90000 }).catch(() => {});
        const c1 = await P(() => { const L = __dbg.CLM.last; return { cine: document.body.classList.contains('cine'), ov: [...document.querySelectorAll('.ov.on')].map(o => o.id), last: L, dex: L && L.id ? !!__dbg.save.dex[L.id] : false, trk: __dbg.save.trk.clam, card: !!document.querySelector('#catch.on'), goal: (__dbg.goals1300().find(g => g.k === 'clam') || {}).t }; });
        sInfo.clam = c1; await shot('v1103-clam-catch');
        if (!/조개/.test(sInfo.btn || '') || !c1.last || !__dbg_ok(c1)) sBad.push('조개 캐기 ' + JSON.stringify(c1) + ' 버튼 ' + sInfo.btn);
        function __dbg_ok(c) { return c.last.pity === 1 && ['bajirak', 'baekhap', 'daehap', 'scallop', 'turban', 'giantclam'].includes(c.last.id) && c.dex && c.card && c.trk.n === 1 && c.trk.f === 1 && /1\/6/.test(c.goal || ''); }
        await closeAll();
        // 깊은 바다: 헤엄 → 잠수 → 물속 친구
        await P(() => { const Pl = __dbg.player; Pl.x = 0; Pl.z = __dbg.ocShore(0) - 36; Pl.yaw = 0; Pl.pitch = 0; });
        await page.waitForFunction(() => __dbg.SW.on, null, { timeout: 15000 }).catch(() => {});
        const t0 = Date.now(); let dv = null;
        while (Date.now() - t0 < 70000) { dv = await P(() => { __dbg.SW.d = 2.2; return { on: __dbg.SW.on, under: __dbg.SW.under, n: __dbg.DP.list.length }; }); if (dv.under && dv.n >= 1) break; await sleep(400); }
        sInfo.dive = dv; await shot('v1103-dive');
        if (!dv || !dv.on || !dv.under || !(dv.n >= 1)) sBad.push('잠수 ' + JSON.stringify(dv) + ' fps ' + sInfo.fps);
        await P(() => { __dbg.SW.d = 0; });
        const sv = await P(() => ({ v: JSON.parse(localStorage.getItem('summer-catch-v1')).v, err: [__dbg.OC.err, __dbg.CLM.err].filter(Boolean) }));
        if (sv.v !== 13 || sv.err.length) sBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('바다 지역·조개 캐기 (v1.103) 800x360: 바다 친구 24종·그림 55장, 모래사장·야자·소나무·파도 4줄·캠프 사람 2명, 발목 물·깊은 바다, 숨구멍 앞 조개 캐기(못 만난 조개 보장)·잡기 카드·길잡이 1/6, 헤엄·잠수·물속 친구, 저장 v13', !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo).slice(0, 600));
    }
    // v1.104 별자리 수첩: 소원을 빈 뒤 도감 '⭐ 별자리' 탭(별자리 5개 카드: 다 모은 것·모으는 중 n/m·🔒), 안내 상자 n/5·켠 별 n/27·밤하늘 보러 가기, 카드 누르면 크게(이야기), 길잡이 '별자리 수첩', 완성 상자의 '📖 별자리 수첩' 버튼, 보기만 하면 저장 안 함
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200); await closeAll();
        // 소원 안 빈 아이: 탭·길잡이 없음
        const t0 = await P(() => ({ cn: __dbg.cnState1104().done, g: __dbg.goals1104().some(g => g.k === 'cnbook1104') }));
        await page.waitForFunction(() => { if (!document.querySelector('#dex.on')) { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.goGo1104('dex:under'); if (!document.querySelector('#dex.on')) document.querySelector('#bDex')?.click(); } return !!document.querySelector('#dex.on'); }, null, { timeout: 45000, polling: 700 }).catch(() => sBad.push('도감 안 열림'));
        const t1 = await P(() => !!document.querySelector('#dTabs [data-r="con1104"]'));
        if (t0.cn !== 0 || t0.g || t1) sBad.push('소원 전 ' + JSON.stringify({ t0, t1 }));
        await closeAll();
        // 소원 9번: 북두칠성 완성 + 카시오페이아 2/5 → 길잡이로 수첩 열기
        const ls0 = await P(() => { __dbg.save.trk.wish1101 = { d: '', n: 0, N: 9 }; __dbg.save.trk.con1102 = { i: 1, s: 2, N: 9 }; return JSON.stringify(__dbg.save.trk.con1102); });
        const g1 = await P(() => (__dbg.goals1104().find(g => g.k === 'cnbook1104') || {}));
        if (!/별자리 수첩 1\/5/.test(g1.t || '') || g1.go !== 'dex:con1104') sBad.push('길잡이 ' + JSON.stringify(g1));
        await page.waitForFunction(() => { if (!document.querySelector('#dTabs [data-r="con1104"].on')) { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.goGo1104('dex:con1104'); } return !!document.querySelector('#dTabs [data-r="con1104"].on'); }, null, { timeout: 45000, polling: 700 }).catch(() => sBad.push('수첩 안 열림'));
        await sleep(500);
        const v = await P(() => { const C = [...document.querySelectorAll('#dGrid .cnC1104')]; return { tab: document.querySelector('#dTabs [data-r="con1104"]')?.textContent, cls: C.map(c => c.className.replace('cnC1104 ', '')), now: C[1] && C[1].textContent,
          w: C.map(c => { const r = c.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), Math.round(r.height)]; }), lit: C.map(c => c.querySelectorAll('circle.on').length),
          intro: document.querySelector('.cnIntro')?.textContent, go: (() => { const b = document.querySelector('[data-cn1104go]'); return b ? Math.round(b.getBoundingClientRect().height) : 0; })(),
          dfl: [...document.querySelectorAll('.dfl')].some(e => getComputedStyle(e).display !== 'none'), stat: document.querySelector('#dStat').textContent, iw: innerWidth }; });
        sInfo.tab = v.tab; sInfo.cls = v.cls.join(','); await shot('v1104-cn-' + tag);
        if (!/1\/5/.test(v.tab || '') || v.cls.join() !== 'done,now,lock,lock,lock' || !/카시오페이아자리 2\/5/.test(v.now || '') || v.lit.join() !== '7,2,0,0,0' || !/1\/5/.test(v.intro || '') || !/9\/27/.test(v.intro || '') || v.go < 47.5 || v.dfl || !/소원 9번/.test(v.stat)) sBad.push('수첩 ' + JSON.stringify(v));
        if (v.w.some(x => x[0] < 0 || x[1] > v.iw || x[2] < 47.5)) sBad.push('카드 자리 ' + JSON.stringify(v.w));
        // 다 모은 별자리 카드 → 크게(이야기)
        await page.click('.cnC1104.done', { timeout: 8000 }).catch(() => P(() => document.querySelector('.cnC1104.done').click()));
        await page.waitForFunction(() => { const e = document.querySelector('.cnBig1104'); if (!e) return false; const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; }, null, { timeout: 8000, polling: 200 }).catch(() => {});
        const b = await P(() => { const e = document.querySelector('.cnBig1104'); if (!e) return null; const r = e.getBoundingClientRect(); return { t: e.textContent, r: [r.top, r.bottom].map(Math.round), ih: innerHeight }; });
        await shot('v1104-big-' + tag);
        if (!b || !/북극성/.test(b.t) || b.r[0] < 0 || b.r[1] > b.ih + 1) sBad.push('크게 ' + JSON.stringify(b));
        await P(() => document.querySelector('[data-cnx1104]')?.click()); await sleep(250);
        if (await P(() => !!document.querySelector('.cnBig1104'))) sBad.push('크게 안 닫힘');
        const ls1 = await P(() => ({ c: JSON.stringify(__dbg.save.trk.con1102), k: Object.keys(__dbg.save.trk).filter(k => /1104/.test(k)), ls: /1104/.test(localStorage.getItem('summer-catch-v1') || '') }));
        if (ls1.c !== ls0 || ls1.k.length || ls1.ls) sBad.push('보기만 했는데 저장 바뀜 ' + JSON.stringify(ls1));
        // 밤하늘 보러 가기 → 도감 닫고 밤 하늘
        await page.click('[data-cn1104go]', { timeout: 8000 }).catch(() => P(() => document.querySelector('[data-cn1104go]').click())); await sleep(600);
        const gg = await P(() => ({ dex: !!document.querySelector('#dex.on'), auto: __dbg.MET1101.auto }));
        if (gg.dex || !gg.auto) sBad.push('밤하늘 ' + JSON.stringify(gg));
        // 별자리 완성 상자의 '📖 별자리 수첩' 버튼
        await closeAll();
        const fin = await P(() => { __dbg.save.trk.con1102 = { i: 1, s: 4, N: 11 }; __dbg.MET1101.wishOk = true; const x = __dbg.metWish1102(); return { fin: x && x.fin, btn: !!document.querySelector('#wish1101 [data-cnopen1104]') }; });
        if (!fin.fin || !fin.btn) sBad.push('완성 버튼 ' + JSON.stringify(fin));
        else { await page.click('#wish1101 [data-cnopen1104]', { timeout: 8000 }).catch(() => P(() => document.querySelector('#wish1101 [data-cnopen1104]').click())); await sleep(600);
          const o = await P(() => ({ dex: !!document.querySelector('#dex.on'), on: !!document.querySelector('#dTabs [data-r="con1104"].on'), cls: [...document.querySelectorAll('#dGrid .cnC1104')].map(c => c.className.replace('cnC1104 ', '')).join() }));
          if (!o.dex || !o.on || o.cls !== 'done,done,now,lock,lock') sBad.push('완성 → 수첩 ' + JSON.stringify(o)); }
        const sv = await P(() => ({ v: JSON.parse(localStorage.getItem('summer-catch-v1')).v, err: [__dbg.CN1104.err, __dbg.MET1101.err, __dbg.SH1102.err].filter(Boolean) }));
        if (sv.v !== 13 || sv.err.length) sBad.push('저장 ' + JSON.stringify(sv));
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`별자리 수첩 (v1.104) ${tag}: 소원 뒤 도감 ⭐ 별자리 탭(다 모은 것·n/m·🔒 카드), 안내 n/5·켠 별·밤하늘 가기, 카드 크게(이야기), 길잡이, 완성 상자 '📖 별자리 수첩', 보기만 하면 저장 그대로, 저장 v13`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }

    // v1.105 세로 폰 사육장 위쪽 얇게: 세로 폰에서 💭 부탁 줄은 할 일·n/m 한 줄(친구 말은 접힘, 제목 누르면 펼침), 돌보는 법 설명은 한 줄(누르면 펼침), 버튼 48px, 폰 가로는 그대로, 저장 그대로
    for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 640 }, { width: 800, height: 360 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height, pn = vp.height > vp.width;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200); await closeAll();
        await P(() => { const p = __dbg.save.pets[0]; p.nm = '구름이'; p.nmd = 1; __dbg.FW194.force = { u: p.uid, k: 'pat' }; __dbg.save.trk.fw = null; });
        const openP = () => page.waitForFunction(() => { if (document.querySelector('#pets').classList.contains('on')) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.openPets(); return false; }, null, { timeout: 60000, polling: 700 }).catch(() => {});
        await openP();
        if (!(await P(() => document.querySelector('#pets').classList.contains('on')))) throw new Error('사육장이 안 열림');
        await sleep(900);
        const fw0 = await P(() => JSON.stringify(__dbg.save.trk.fw || null));
        const a = await P(() => __dbg.pt1105()); sInfo.a = a.fw && [a.fw.h, a.info && a.info.h, a.tv && a.tv.w + 'x' + a.tv.h];
        if (a.pn !== pn || !a.fw || !a.q || !/구름이/.test(a.fwT) || !/0\/3/.test(a.fwT) || !a.fwBtn || a.fwBtn.h < 47.5 || a.fwBtn.w < 47.5 || a.fwBtn.x + a.fwBtn.w > a.vw || a.err) sBad.push('💭 줄 ' + JSON.stringify(a).slice(0, 400));
        if (pn) {
          if (a.qVis || a.fw.h > 60 || !a.pmh || a.pmh.h > 22 || a.pmhWrap !== 'nowrap') sBad.push('세로 접힘 ' + JSON.stringify({ q: a.qVis, fw: a.fw, pmh: a.pmh, w: a.pmhWrap }));
          await page.click('#fw194 .fwT194 b', { timeout: 8000 }).catch(() => P(() => document.querySelector('#fw194 .fwT194 b').click())); await sleep(300);
          const b = await P(() => __dbg.pt1105());
          if (!b.fq || !b.qVis || !(b.fw.h > a.fw.h) || !b.fwBtn || b.fwBtn.h < 47.5) sBad.push('💭 펼치기 ' + JSON.stringify({ fq: b.fq, q: b.qVis, h: b.fw && b.fw.h }));
          await page.click('#fw194 .fwT194 small', { timeout: 8000 }).catch(() => P(() => document.querySelector('#fw194 .fwT194 small').click())); await sleep(300);
          const c = await P(() => __dbg.pt1105());
          if (c.fq || c.qVis) sBad.push('💭 접기 ' + JSON.stringify({ fq: c.fq, q: c.qVis }));
          await page.click('#pInfo .pmh', { timeout: 8000 }).catch(() => P(() => document.querySelector('#pInfo .pmh').click())); await sleep(300);
          const d = await P(() => __dbg.pt1105()); sInfo.ph = d.pmh && d.pmh.h; await shot('v1105-' + tag);
          if (!d.ph || d.pmhWrap !== 'normal' || !(d.pmh.h > a.pmh.h + 10)) sBad.push('돌보는 법 펼치기 ' + JSON.stringify({ ph: d.ph, pmh: d.pmh, w: d.pmhWrap }));
          await P(() => document.querySelector('#bPetX').click()); await sleep(300);
          await openP(); await sleep(300);
          const e2 = await P(() => __dbg.pt1105());
          if (e2.fq || e2.ph) sBad.push('다시 열면 접힘 ' + JSON.stringify({ fq: e2.fq, ph: e2.ph }));
        } else {
          if (!a.qVis || !a.pmh || a.pmhWrap === 'nowrap') sBad.push('폰 가로 그대로 ' + JSON.stringify({ q: a.qVis, w: a.pmhWrap }));
          await shot('v1105-' + tag);
        }
        const fw1 = await P(() => JSON.stringify(__dbg.save.trk.fw || null));
        if (fw1 !== fw0 || /"fw":\{/.test(await P(() => localStorage.getItem('summer-catch-v1')) || '')) sBad.push('보기만 했는데 부탁 저장 ' + fw1);
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`세로 폰 사육장 위쪽 얇게 (v1.105) ${tag}: ${pn ? '💭 부탁 줄 한 줄(친구 말 접힘·누르면 펼침/접힘)·돌보는 법 한 줄(누르면 펼침)·다시 열면 접힘' : '폰 가로는 친구 말·돌보는 법 그대로'}, 버튼 48px, 보기만 하면 부탁 저장 안 함`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }

    // v1.105.1 사육장 닫기 정리: ✕(#bPetX)로 닫아도 펼친 수확 줄·이름 짓기 칸·친구 카드·이름표가 다음에 열 때 남지 않고, 다시 열면 이름 칸·카드가 정상으로 열림, 저장 그대로
    for (const vp of [{ width: 390, height: 844 }, { width: 800, height: 360 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height, pn = vp.height > vp.width;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200); await closeAll();
        await P(() => { const p = __dbg.save.pets[0]; p.nm = '구름이'; p.nmd = 1; });
        const openP = () => page.waitForFunction(() => { if (document.querySelector('#pets').classList.contains('on')) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.openPets(); return false; }, null, { timeout: 60000, polling: 700 }).catch(() => {});
        const st = () => P(() => { const pc = document.getElementById('pc192'); return { on: document.querySelector('#pets').classList.contains('on'), fo: !!document.querySelector('#farm.fo1100'), ed: !!document.querySelector('#pList .nmEd190'), pc: !!(pc && pc.classList.contains('on') && getComputedStyle(pc).display !== 'none'), tag: !!document.querySelector('#nmTag190.on'), err: __dbg.PX1051.err }; });
        const X = async () => { await page.click('#bPetX', { timeout: 8000 }).catch(() => P(() => document.querySelector('#bPetX').click())); await page.waitForFunction(() => !document.querySelector('#pets').classList.contains('on'), null, { timeout: 8000 }).catch(() => {}); await sleep(200); };
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await openP(); if (!(await P(() => document.querySelector('#pets').classList.contains('on')))) throw new Error('사육장이 안 열림');
        await sleep(600);
        if (pn) {
          await P(() => document.querySelector('#farm .fmt')?.click()); await sleep(300);
          const a = await st(); if (!a.fo) sBad.push('수확 줄 펼치기 안 됨 ' + JSON.stringify(a));
        }
        await P(() => document.querySelector('#pList button[data-nm190]')?.click()); await sleep(300);
        const b = await st(); if (!b.ed) sBad.push('이름 칸 안 열림 ' + JSON.stringify(b));
        await P(() => { try { __dbg.nmTap190 && __dbg.nmTap190(); } catch (e) {} }); await sleep(200);
        sInfo.tag = (await st()).tag;
        await X();
        const c = await st(); sInfo.n = await P(() => [__dbg.PX1051.n, __dbg.PX1051.clean]);
        if (c.on || c.fo || c.tag) sBad.push('✕ 닫은 뒤 남음 ' + JSON.stringify(c));
        await openP(); await sleep(500);
        const d = await st(); if (d.fo || d.ed || d.pc) sBad.push('다시 열면 깨끗 ' + JSON.stringify(d));
        await P(() => { const u = __dbg.pcList192()[0]; __dbg.pcOpen192(u && (u.uid ?? u)); }); await sleep(400);
        const e1 = await st(); if (!e1.pc) sBad.push('친구 카드 안 열림 ' + JSON.stringify(e1));
        await X();
        await openP(); await sleep(500);
        const f = await st(); if (f.pc || f.ed) sBad.push('카드 ✕ 뒤 다시 열면 카드 남음 ' + JSON.stringify(f));
        await P(() => document.querySelector('#pList button[data-nm190]')?.click()); await sleep(300);
        const g = await st(); if (!g.ed) sBad.push('정리 뒤 이름 칸 다시 열기 ' + JSON.stringify(g));
        await P(() => { const u = __dbg.pcList192()[0]; __dbg.pcOpen192(u && (u.uid ?? u)); }); await sleep(400);
        const h = await st(); if (!h.pc) sBad.push('정리 뒤 카드 다시 열기 ' + JSON.stringify(h));
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        const pv = s => { try { const o = JSON.parse(s); return JSON.stringify([o.v, o.pets.length]); } catch (e) { return 'x'; } };
        if (sv0 && sv1 && pv(sv1) !== pv(sv0)) sBad.push('저장 바뀜 ' + pv(sv0) + '→' + pv(sv1));
        if (JSON.parse(sv1 || '{}').v !== 13 || c.err) sBad.push('저장/오류 ' + JSON.stringify({ v: JSON.parse(sv1 || '{}').v, err: c.err }));
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`사육장 닫기 정리 (v1.105.1) ${tag}: ✕로 닫아도 ${pn ? '펼친 수확 줄·' : ''}이름 짓기 칸·친구 카드·이름표가 다시 열 때 남지 않음, 정리 뒤 이름 칸·카드 다시 열림, 저장 v13`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }

  }

  // ---------- 11부 (v1.106~): 달 모양 관찰. 9부가 로컬 10분 제한에 가까워 나눔 ----------
  if (!QUICK && (!PART || PART === 11)) {
    // v1.106 달 모양 관찰: 하늘 셰이더가 모양 있는 달(보름달 밝음·상현달 오른쪽·하현달 왼쪽·새달 안 보임), 달 이름표, 바라보면 기록(처음 모양 🪙20), 수첩 🌙 상자(보기만 하면 저장 그대로), 길잡이 → 달 쪽 보기, 낮엔 숨김, 밤마다 한 칸
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200); await closeAll();
        const i0 = await P(() => ({ p: __dbg.MN1106.patched, fs: /moonPh/.test(__dbg.skyFs1106), err: __dbg.MN1106.err }));
        if (!i0.p || !i0.fs || i0.err) sBad.push('셰이더 ' + JSON.stringify(i0));
        // 밤·맑음·달 쪽, 달이 보이는 하늘이 될 때까지
        const sky = k => page.waitForFunction(k => { const D = __dbg; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); });
          if (!D.isNight1106) D.toggleNight(); try { D.setWx('clear', true); } catch (e) {} D.MN1106.force = k; D.moonAim1106(); return D.moonSkyOk1106(); }, k, { timeout: 45000, polling: 600 }).then(() => true).catch(() => false);
        await P(() => { __dbg.MN1106.noRec = true; });
        if (!(await sky(4))) sBad.push('달 보이는 하늘 안 됨 ' + JSON.stringify(await P(() => ({ n: __dbg.isNight1106, nf: __dbg.nf, o: __dbg.skyU1106.overc.value }))));
        await sleep(700);
        const px = {};
        for (const k of [4, 2, 6, 0]) { await P(k => { __dbg.MN1106.force = k; __dbg.moonAim1106(); __dbg.moonTick1106(); }, k); await sleep(500); px[k] = await P(() => __dbg.moonPix1106()); }
        sInfo.px = [px[4] && px[4].avg, px[2] && [px[2].left, px[2].right], px[6] && [px[6].left, px[6].right], px[0] && px[0].avg];
        if (!px[4] || px[4].avg < 120) sBad.push('보름달 밝기 ' + JSON.stringify(px[4]));
        if (!px[2] || px[2].right - px[2].left < 60) sBad.push('상현달은 오른쪽 ' + JSON.stringify(px[2]));
        if (!px[6] || px[6].left - px[6].right < 60) sBad.push('하현달은 왼쪽 ' + JSON.stringify(px[6]));
        if (!px[0] || px[0].avg > 70) sBad.push('새달 안 보임 ' + JSON.stringify(px[0]));
        const lb0 = await P(() => document.getElementById('mn1106')?.classList.contains('on')); if (lb0) sBad.push('새달인데 이름표');
        // 수첩: 보기만 하면 저장 그대로
        await P(() => { __dbg.MN1106.force = null; }); const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await P(() => { __dbg.CN1104.force = true; __dbg.openCon1104(); }); await sleep(600);
        const bk = await P(() => { const b = document.querySelector('.mnBox1106'); return { t: b && b.textContent.replace(/\s+/g, ' ').slice(0, 80), n: document.querySelectorAll('.mnC1106').length, go: !!document.querySelector('[data-mn1106go]') }; });
        if (!/달 모양 관찰 0\/5/.test(bk.t || '') || bk.n !== 8 || !bk.go) sBad.push('수첩 상자 ' + JSON.stringify(bk));
        /* v1.109: 저장 문자열 통째 비교는 게임의 다른 자동 저장에 흔들려요(CI #331) → 달 기록·코인·저장 버전만 비교 */ if (((s1, s0) => { const k = s => { try { const o = JSON.parse(s || '{}'), t = o.trk || {}; return JSON.stringify([t.moon1106 || null, o.coins, o.v]); } catch (e) { return s; } }; return k(s1) !== k(s0); })(await P(() => localStorage.getItem('summer-catch-v1')), sv0)) sBad.push('수첩 보기만 했는데 저장 바뀜');
        await P(() => { __dbg.CN1104.force = false; }); await closeAll(); await sleep(300);
        // 바라보면 기록: 초승달 처음 → 🪙20
        if (!(await sky(1))) sBad.push('초승달 하늘 안 됨');
        const c0 = await P(() => __dbg.save.coins);
        await P(() => { __dbg.MN1106.noRec = false; __dbg.MN1106.rec = -1; __dbg.MN1106.hold = 0; __dbg.moonAim1106(); });
        await page.waitForFunction(() => { const D = __dbg; D.moonAim1106(); const r = D.save.trk.moon1106; return r && r.s && r.s[1]; }, null, { timeout: 15000, polling: 300 }).catch(() => {});
        const rc = await P(() => ({ r: __dbg.save.trk.moon1106, c: __dbg.save.coins, lb: document.getElementById('mn1106')?.textContent, ls: /moon1106/.test(localStorage.getItem('summer-catch-v1') || '') }));
        sInfo.rec = [rc.r && rc.r.N, rc.c - c0];
        if (!rc.r || !rc.r.s || !rc.r.s[1] || rc.c - c0 !== 20 || !rc.ls || !/관찰 기록/.test(rc.lb || '')) sBad.push('관찰 기록 ' + JSON.stringify({ r: rc.r, d: rc.c - c0, lb: rc.lb, ls: rc.ls }));
        // 길잡이 → 밤·달 쪽
        const g = await P(() => __dbg.goals1106().filter(g => g.k === 'moon1106').map(g => [g.t, g.go])[0]);
        if (!g || !/달 모양 관찰 1\/5/.test(g[0]) || g[1] !== 'moon1106') sBad.push('길잡이 ' + JSON.stringify(g));
        await P(() => { __dbg.MN1106.force = null; __dbg.player.yaw += 2; __dbg.player.pitch = 0; __dbg.goGo1106('moon1106'); }); await sleep(600);
        const fd = await P(() => { const e = __dbg.camera.matrixWorld.elements, m = [-0.55, 0.62, -0.45], n = Math.hypot(...m); return +((-e[8] * m[0] - e[9] * m[1] - e[10] * m[2]) / n).toFixed(3); });
        if (fd < 0.98) sBad.push('길잡이 달 쪽 보기 ' + fd);
        // 낮엔 숨김, 다음 밤엔 한 칸
        const k0 = await P(() => __dbg.MN1106.k);
        await P(() => { if (__dbg.isNight1106) __dbg.toggleNight(); }); await sleep(900);
        await page.waitForFunction(() => !document.getElementById('mn1106')?.classList.contains('on') && !__dbg.moonSkyOk1106(), null, { timeout: 10000, polling: 300 }).catch(() => {}); // 느린 CI: 이름표는 200ms 타이머로 숨어요
        const dy = await P(() => ({ lb: document.getElementById('mn1106')?.classList.contains('on'), ok: __dbg.moonSkyOk1106() })); if (dy.lb || dy.ok) sBad.push('낮인데 달 ' + JSON.stringify(dy));
        await P(() => { if (!__dbg.isNight1106) __dbg.toggleNight(); }); await sleep(900);
        const k1 = await P(() => __dbg.MN1106.k); sInfo.k = [k0, k1];
        if (k1 !== (k0 + 1) % 8) sBad.push('밤마다 한 칸 ' + k0 + '→' + k1);
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (JSON.parse(sv1 || '{}').v !== 13) sBad.push('저장 v ' + JSON.parse(sv1 || '{}').v);
        const er = await P(() => __dbg.MN1106.err); if (er) sBad.push('MN 오류 ' + er.slice(0, 200));
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`달 모양 관찰 (v1.106) ${tag}: 모양 있는 달(보름달 밝음·상현달 오른쪽·하현달 왼쪽·새달 안 보임), 바라보면 기록 🪙20, 수첩 🌙 상자(보기만 하면 저장 그대로), 길잡이 달 쪽 보기, 낮엔 숨김, 밤마다 한 칸, 저장 v13`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }
    // v1.107 단짝과 달 구경: 같이 다니는 친구가 밤에 오늘 달 알려 주기(모양 설명·방향, 새달), 같이 관찰하면 기뻐함(호감도 +1, 달 구경 n번), 🌙 부탁(달을 본 아이만)·달 보러 가기(다음 밤으로 바꾸고 달 쪽), 수첩 보름달까지 n밤
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200); await closeAll();
        const uid = await P(() => { const D = __dbg, p = D.save.pets[0]; p.nm = '구름이'; p.nmd = 1; p.aff = 20; D.cmpSet198(p.uid); return p.uid; });
        const k0 = await P(() => __dbg.fwKinds1107()); if (k0.includes('moon')) sBad.push('달 안 본 아이에게 🌙 부탁 ' + k0.join());
        await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return __dbg.CMP198.shown && __dbg.CMP198.hi; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        // 밤·맑음·상현달 → 친구가 오늘 달 알려 주기
        await P(() => { const D = __dbg; D.MN1106.noRec = true; if (!D.isNight1106) D.toggleNight(); try { D.setWx('clear', true); } catch (e) {} D.MN1106.force = 2; D.moonAim1106(); });
        await page.waitForFunction(() => { const D = __dbg; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); });
          if (!D.isNight1106) D.toggleNight(); try { D.setWx('clear', true); } catch (e) {} D.MN1106.force = 2; D.moonAim1106(); return D.CM1107.n.say > 0; }, null, { timeout: 60000, polling: 600 }).catch(() => {});
        const sy = await P(() => ({ last: __dbg.CM1107.last, bub: document.querySelector('#cmp198 .cmpB198')?.textContent }));
        if (!/상현달이야! 오른쪽 반쪽이 밝아/.test(sy.last || '') || !/상현달/.test(sy.bub || '')) sBad.push('달 알려 주기 ' + JSON.stringify(sy));
        const ln = await P(() => { const D = __dbg, o = {}; D.player.yaw += Math.PI; D.player.pitch = 0; D.camera.rotation.set(0, D.player.yaw, 0); D.camera.updateMatrixWorld(); o.back = D.cmMoonLine1107();
          D.MN1106.force = 0; o.newm = D.cmMoonLine1107(); D.MN1106.force = 2; D.moonAim1106(); return o; });
        if (!/뒤쪽 위쪽 하늘/.test(ln.back || '') || !/숨는 밤/.test(ln.newm || '')) sBad.push('달 방향·새달 ' + JSON.stringify(ln));
        // 같이 관찰 → 친구 기뻐함, 호감도 +1, 달 구경 1번
        const a0 = await P(uid => __dbg.save.pets.find(p => p.uid === uid).aff, uid);
        await P(() => { const D = __dbg; D.MN1106.noRec = false; D.MN1106.rec = -1; D.MN1106.hold = 0; });
        await page.waitForFunction(() => { const D = __dbg; D.moonAim1106(); const r = D.save.trk.moon1106; return r && r.s && r.s[2]; }, null, { timeout: 20000, polling: 300 }).catch(() => {});
        await sleep(600);
        const rc = await P(uid => ({ M: __dbg.save.trk.cmp198.M, aff: __dbg.save.pets.find(p => p.uid === uid).aff, last: __dbg.CM1107.last, k: __dbg.fwKinds1107() }), uid);
        sInfo.rec = [rc.M, rc.aff - a0];
        if (rc.M !== 1 || rc.aff - a0 !== 1 || !/상현달/.test(rc.last || '') || !rc.k.includes('moon')) sBad.push('같이 관찰 ' + JSON.stringify(rc));
        // 🌙 부탁 → 사육장 💭 줄 '달 보러 가기' → 다음 밤으로 바꾸고 달 쪽, 관찰하면 부탁 1/1
        await P(uid => { const D = __dbg; D.MN1106.force = null; delete D.save.trk.fw; D.FW194.force = { u: uid, k: 'moon' }; }, uid);
        const g = await P(() => __dbg.goals1107().filter(g => g.k === 'fw194').map(g => g.btn)[0]); if (g !== '달 보기') sBad.push('길잡이 버튼 ' + g);
        await page.waitForFunction(() => { if (document.querySelector('#pets').classList.contains('on')) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.openPets(); return false; }, null, { timeout: 60000, polling: 700 }).catch(() => {});
        await P(() => document.querySelector('#pTabs button')?.click()); await sleep(500);
        const rw = await P(() => { const b = document.querySelector('#fw194 button[data-fw196="moon"]'); return b && { t: b.textContent, vis: b.getBoundingClientRect().bottom <= innerHeight }; });
        if (!rw || !/달 보러 가기/.test(rw.t) || !rw.vis) sBad.push('💭 줄 버튼 ' + JSON.stringify(rw));
        const nk0 = await P(() => __dbg.MN1106.nightId);
        await P(() => document.querySelector('#fw194 button[data-fw196="moon"]')?.click());
        await page.waitForFunction(() => { const D = __dbg, w = D.save.trk.fw; try { D.setWx('clear', true); } catch (e) {} if (D.isNight1106 && D.MN1106.rec !== D.MN1106.nightId) D.moonAim1106(); return w && w.k === 'moon' && w.n >= 1; }, null, { timeout: 30000, polling: 400 }).catch(() => {});
        const fw = await P(() => ({ fw: __dbg.save.trk.fw, nid: __dbg.MN1106.nightId, pets: document.querySelector('#pets').classList.contains('on'), M: __dbg.save.trk.cmp198.M }));
        sInfo.fw = [fw.fw && fw.fw.n, fw.nid - nk0, fw.M];
        if (!fw.fw || fw.fw.k !== 'moon' || fw.fw.n !== 1 || fw.nid <= nk0 || fw.pets || fw.M !== 2) sBad.push('달 보러 가기 ' + JSON.stringify(fw) + ' nk0 ' + nk0);
        // 수첩: 보름달까지 n밤 · 달 구경 2번(보기만 하면 저장 그대로)
        await closeAll(); await sleep(300); const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await P(() => { __dbg.CN1104.force = true; __dbg.openCon1104(); }); await sleep(600);
        const bx = await P(() => document.querySelector('.mnBox1106 .mnF1107')?.textContent);
        if (!/보름달/.test(bx || '') || !/구름이와 달 구경 2번/.test(bx || '')) sBad.push('수첩 ' + bx);
        /* v1.109: 저장 문자열 통째 비교는 게임의 다른 자동 저장에 흔들려요(CI #331) → 달 기록·코인·저장 버전만 비교 */ if (((s1, s0) => { const k = s => { try { const o = JSON.parse(s || '{}'), t = o.trk || {}; return JSON.stringify([t.moon1106 || null, o.coins, o.v]); } catch (e) { return s; } }; return k(s1) !== k(s0); })(await P(() => localStorage.getItem('summer-catch-v1')), sv0)) sBad.push('수첩 보기만 했는데 저장 바뀜');
        await P(() => { __dbg.CN1104.force = false; });
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (JSON.parse(sv1 || '{}').v !== 13) sBad.push('저장 v ' + JSON.parse(sv1 || '{}').v);
        const er = await P(() => __dbg.CM1107.err || __dbg.MN1106.err || __dbg.CMP198.err); if (er) sBad.push('오류 ' + er.slice(0, 200));
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`단짝과 달 구경 (v1.107) ${tag}: 밤에 친구가 오늘 달 알려 주기(모양 설명·방향·새달), 같이 관찰하면 호감도 +1·달 구경 n번, 🌙 부탁은 달 본 아이만·달 보러 가기(다음 밤·달 쪽), 수첩 보름달까지 n밤, 저장 v13`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }
    // v1.108 새달 밤 별똥별·달 관찰 탐험 미션: 맑은 새달 밤엔 알림 한 번·별똥별 간격 20~35초(보름달이면 그대로), 친구 말, 수첩 새달까지 n밤(보기만 하면 저장 그대로), 탐험 미션 🌙 달 관찰하기 → '🌙 달 보기'(밤·달 쪽) → 관찰 1/1 → 🪙50
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        const openQ = () => page.waitForFunction(() => { if (document.querySelector('#quest').classList.contains('on')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bQuest').click(); return false; }, null, { timeout: 45000, polling: 700 }).catch(() => {});
        await closeAll(); await sleep(1200); await closeAll();
        await P(() => { const D = __dbg, p = D.save.pets[0]; p.nm = '구름이'; p.nmd = 1; p.aff = 20; D.cmpSet198(p.uid); });
        // 맑은 새달 밤 → 알림 한 번, 별똥별 간격 당김
        await P(() => { const D = __dbg; D.MN1106.noRec = true; D.MN1106.force = 0; if (!D.isNight1106) D.toggleNight(); try { D.setWx('clear', true); } catch (e) {} D.player.pitch = 0.5; });
        await page.waitForFunction(() => { const D = __dbg; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); });
          if (!D.isNight1106) D.toggleNight(); try { D.setWx('clear', true); } catch (e) {} D.MN1106.force = 0; D.player.pitch = 0.5; return D.DM1108.show > 0; }, null, { timeout: 60000, polling: 600 }).catch(() => {});
        const dk = await P(() => { const D = __dbg; D.MET1108.next = 70; D.dmTick1108(); const o = { show: D.DM1108.show, dark: D.dmDark1108(), next: D.MET1108.next, line: D.cmMoonLine1108() };
          D.MN1106.force = 4; D.MET1108.next = 70; D.dmTick1108(); o.full = [D.dmDark1108(), D.MET1108.next, D.DM1108.show]; D.MN1106.force = 0; return o; });
        sInfo.dark = [dk.show, Math.round(dk.next), dk.full[1]];
        if (dk.show !== 1 || !dk.dark || !(dk.next >= 20 && dk.next <= 35) || !/별똥별이 자주/.test(dk.line || '')) sBad.push('새달 밤 ' + JSON.stringify(dk));
        if (dk.full[0] || dk.full[1] !== 70 || dk.full[2] !== 1) sBad.push('보름달 밤은 그대로 ' + JSON.stringify(dk.full));
        // 수첩: 새달까지 n밤(보기만 하면 저장 그대로)
        await P(() => { __dbg.MN1106.force = null; }); await closeAll(); await sleep(300); const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await P(() => { __dbg.CN1104.force = true; __dbg.openCon1104(); }); await sleep(600);
        const bx = await P(() => ({ t: document.querySelector('.mnBox1106 .mnD1108')?.textContent, k: __dbg.moonNextK1108() }));
        const dn = (8 - bx.k) % 8;
        if (!(dn === 0 ? /오늘이 새달/.test(bx.t || '') : new RegExp('새달까지 ' + dn + '밤').test(bx.t || ''))) sBad.push('수첩 ' + JSON.stringify(bx));
        /* v1.109: 저장 문자열 통째 비교는 게임의 다른 자동 저장에 흔들려요(CI #331) → 달 기록·코인·저장 버전만 비교 */ if (((s1, s0) => { const k = s => { try { const o = JSON.parse(s || '{}'), t = o.trk || {}; return JSON.stringify([t.moon1106 || null, o.coins, o.v]); } catch (e) { return s; } }; return k(s1) !== k(s0); })(await P(() => localStorage.getItem('summer-catch-v1')), sv0)) sBad.push('수첩 보기만 했는데 저장 바뀜');
        await P(() => { __dbg.CN1104.force = false; }); await closeAll();
        // 탐험 미션 🌙 달 관찰하기: 낮에 '🌙 달 보기' → 밤·달 쪽 → 관찰 1/1 → 🪙50
        const K = await P(() => __dbg.QX182.map(m => m.k)); if (!K.includes('moon') || !K.includes('photo')) sBad.push('탐험 미션 목록 ' + K.join());
        await P(() => { const D = __dbg, s = D.save; s.gear.own.bino = 1; s.q.day = 'x'; D.qEnsure(); s.q.list[2] = { k: 'moon', g: 1, n: 0, c: false }; if (D.isNight1106) D.toggleNight(); });
        await sleep(400); await openQ(); await sleep(300);
        const b1 = await P(() => { const b = document.querySelector('#qBody button[data-q182="2"]'); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { t: b.textContent, row: /달 관찰하기/.test(b.closest('.qi')?.innerText || ''), w: b.offsetWidth, h: b.offsetHeight, x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
        sInfo.go = b1 && [b1.t, b1.w, b1.h];
        if (!b1 || b1.t !== '🌙 달 보기' || !b1.row || b1.w < 48 || b1.h < 48) sBad.push('바로가기 ' + JSON.stringify(b1));
        const nk0 = await P(() => __dbg.MN1106.nightId);
        if (b1) { await sleep(200); await page.mouse.click(b1.x, b1.y); }
        await page.waitForFunction(() => { const D = __dbg; D.MN1106.noRec = false; if (D.isNight1106 && D.MN1106.rec !== D.MN1106.nightId) D.moonAim1106(); return D.save.q.list[2].n >= 1; }, null, { timeout: 40000, polling: 400 }).catch(() => {});
        const af = await P(() => ({ q: __dbg.save.q.list[2], quest: document.querySelector('#quest').classList.contains('on'), night: __dbg.isNight1106, nid: __dbg.MN1106.nightId, go: __dbg.DM1108.go }));
        sInfo.after = [af.q && af.q.n, af.nid - nk0];
        if (!af.q || af.q.n !== 1 || af.quest || !af.night || af.nid <= nk0 || af.go !== 1) sBad.push('달 보기 ' + JSON.stringify(af) + ' nk0 ' + nk0);
        await closeAll(); await openQ(); await sleep(300);
        const cl = await P(() => { const b = document.querySelector('#qBody button[data-q="d2"]'); if (!b || b.disabled) return { no: true, t: b && b.textContent }; const c0 = __dbg.save.coins; b.click(); return { dc: __dbg.save.coins - c0, c: __dbg.save.q.list[2].c }; });
        if (cl.no || cl.dc !== 50 || !cl.c) sBad.push('보상 ' + JSON.stringify(cl));
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (JSON.parse(sv1 || '{}').v !== 13) sBad.push('저장 v ' + JSON.parse(sv1 || '{}').v);
        const er = await P(() => __dbg.DM1108.err || __dbg.CM1107.err || __dbg.MN1106.err || __dbg.X182.err); if (er) sBad.push('오류 ' + String(er).slice(0, 200));
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`새달 밤 별똥별·달 관찰 탐험 미션 (v1.108) ${tag}: 맑은 새달 밤 알림·별똥별 20~35초(보름달은 그대로)·친구 말, 수첩 새달까지 n밤, 탐험 미션 🌙 달 보기(밤·달 쪽) → 관찰 1/1 → 🪙50, 저장 v13`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }
    // v1.109 비 갠 뒤 무지개: 낮에 비 → 맑음이면 무지개(날씨 칸 🌈), 길잡이 맨 위, 뒤쪽이면 가장자리 안내, 무지개 보기 → 바라보면 관찰 🪙30(쌍무지개 60)·친구 같이 보기, 밤·비면 사라짐, 저장 v13
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200); await closeAll();
        await P(() => { const D = __dbg, p = D.save.pets[0]; p.nm = '구름이'; p.nmd = 1; p.aff = 20; D.cmpSet198(p.uid); if (D.isNight1106) D.toggleNight(); });
        // 비 → 맑음(저절로 바뀌는 것처럼) → 무지개
        const st = await P(() => { const D = __dbg; D.setWx1109('rain', true); D.setWx1109('clear'); D.RB1109.noRec = true; D.RB1109.t0 -= 6; return { on: D.RB1109.on, chip: document.querySelector('#lWx').textContent }; });
        if (!st.on || !/🌈/.test(st.chip)) sBad.push('비 그친 뒤 ' + JSON.stringify(st));
        await page.waitForFunction(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return __dbg.RB1109.amp > 0.8; }, null, { timeout: 45000, polling: 500 }).catch(() => {});
        const g = await P(() => { const G = __dbg.goals1109(); return { k: G[0] && G[0].k, btn: G[0] && G[0].btn, amp: __dbg.RB1109.amp }; });
        sInfo.goal = [g.k, +(+g.amp).toFixed(2)];
        if (g.k !== 'rbw1109' || g.btn !== '무지개 보기') sBad.push('길잡이 ' + JSON.stringify(g));
        // 뒤돌아 보면 가장자리 안내
        await P(() => { const D = __dbg; D.rbAim1109(); D.player.yaw += Math.PI; D.player.pitch = 0.1; });
        await page.waitForFunction(() => { if (/뒤쪽/.test(document.querySelector('#rb1109')?.innerText || '')) return true; const D = __dbg; D.rbAim1109(); D.player.yaw += Math.PI; D.player.pitch = 0.1; return false; }, null, { timeout: 15000, polling: 400 }).catch(() => {});
        const ed = await P(() => { const e = document.querySelector('#rb1109'); return { cls: e.className, t: e.innerText }; });
        if (!/edge/.test(ed.cls) || !/뒤쪽 하늘/.test(ed.t)) sBad.push('가장자리 안내 ' + JSON.stringify(ed));
        // 무지개 보기 → 바라보면 관찰
        const c0 = await P(() => { __dbg.goGo1109('rbw1109'); return __dbg.save.coins; });
        // 카메라는 다음 화면에서 돌아가요(느린 CI는 한 화면이 600ms를 넘음) → 무지개가 가운데 올 때까지 기다려요
        await page.waitForFunction(() => { const p = __dbg.rbScr1109(); return p.on && p.ang < 0.03; }, null, { timeout: 20000, polling: 300 }).catch(() => {});
        const sc = await P(() => { const p = __dbg.rbScr1109(); return { on: p.on, ang: p.ang }; });
        if (!sc.on || !(sc.ang < 0.03)) sBad.push('무지개 보기 ' + JSON.stringify(sc));
        await P(() => { __dbg.RB1109.noRec = false; });
        await page.waitForFunction(() => { const D = __dbg; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); D.rbAim1109(); return D.RB1109.rec === D.RB1109.id; }, null, { timeout: 30000, polling: 300 }).catch(() => {});
        const rc = await P(() => { const D = __dbg; return { dc: D.save.coins, dbl: D.RB1109.dbl, rec: D.RB1109.rec === D.RB1109.id, N: D.rbN1109(), RB: D.save.trk.cmp198 && D.save.trk.cmp198.RB, lbl: document.querySelector('#rb1109').innerText }; });
        rc.dc -= c0; sInfo.rec = [rc.dc, rc.N, rc.RB];
        if (!rc.rec || rc.dc !== (rc.dbl ? 60 : 30) || rc.N !== 1 || rc.RB !== 1 || !/관찰 기록/.test(rc.lbl)) sBad.push('관찰 ' + JSON.stringify(rc));
        // 밤이면·비 오면 사라짐
        const ofs = await P(() => { const D = __dbg; D.toggleNight(); D.rbTick1109(); const a = D.RB1109.on; D.toggleNight(); D.rbStart1109({ quiet: true }); const b = D.RB1109.on; D.setWx1109('rain'); D.rbTick1109(); return { night: a, restart: b, rain: D.RB1109.on, chip: document.querySelector('#lWx').textContent }; });
        if (ofs.night || !ofs.restart || ofs.rain || /🌈/.test(ofs.chip)) sBad.push('사라짐 ' + JSON.stringify(ofs));
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (JSON.parse(sv1 || '{}').v !== 13) sBad.push('저장 v ' + JSON.parse(sv1 || '{}').v);
        const er = await P(() => __dbg.RB1109.err || __dbg.CM1107.err || __dbg.MN1106.err); if (er) sBad.push('오류 ' + String(er).slice(0, 200));
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`비 갠 뒤 무지개 (v1.109) ${tag}: 비 → 맑음이면 무지개·날씨 칸 🌈, 길잡이 맨 위, 뒤쪽 가장자리 안내, 무지개 보기 → 관찰 🪙30·친구 같이 보기, 밤·비면 사라짐, 저장 v13`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }

  }

  // ---------- 12부 (v1.110~): 비 온 뒤 물웅덩이. 11부가 로컬 10분 제한에 가까워(587초) 나눔 ----------
  if (!QUICK && (!PART || PART === 12)) {
    // v1.114 물고기 떼(연못·강·바다), 강·호수 낚시(던지기 → 입질 → 당기기 → 릴 감기, 너무 빨리 당기면 놓침), 새는 새총으로만(그물로 안 잡힘), 새총 꾹 누르면 확대 조준
    for (const vp of [{ width: 915, height: 412 }, { width: 390, height: 844 }]) {
      const fBad = [], fInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await closeAll(); await P(() => __dbg.travel('korea')); await sleep(3000); await closeAll(); await P(() => __dbg.setWx('clear', true));
        // 새총은 모두에게 기본
        const gad = await P(() => ({ own: !!__dbg.save.home.gad.own.sling, eq: __dbg.save.home.gad.eq, btn: document.querySelector('#bGad').classList.contains('on') }));
        if (!gad.own || !gad.btn) fBad.push('새총 기본 지급 ' + JSON.stringify(gad));
        // 물고기 떼
        await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return __dbg.FS1120.list.length >= 3; }, null, { timeout: 60000, polling: 400 }).catch(() => {});
        fInfo.sch = await P(() => __dbg.FS1120.list.map(s => s.sp.id + ':' + s.alive));
        if (fInfo.sch.length < 3) fBad.push('물고기 떼 ' + fInfo.sch.length);
        // 연못 가장자리에서 깊은 물을 바라보면 '낚싯대 던지기'
        const at = await P(() => { const R = __dbg.REG, p = R.pond, Pl = __dbg.player; for (const r1 of [1.5, 3, 5, 8]) for (let a = 0; a < 6.28; a += 0.3) { const x = p.x + Math.sin(a) * (p.r + r1), z = p.z + Math.cos(a) * (p.r + r1); if (!__dbg.isWater(x, z)) { Pl.x = x; Pl.z = z; Pl.yaw = Math.atan2(x - p.x, z - p.z); Pl.pitch = -0.2; return [Math.round(x), Math.round(z)]; } } return null; });
        await page.waitForFunction(() => /낚싯대/.test(document.querySelector('#act').innerText), null, { timeout: 15000 }).catch(() => {});
        const a0 = await P(() => document.querySelector('#act').innerText.replace(/\n/g, ' '));
        if (!/낚싯대/.test(a0)) fBad.push('낚싯대 버튼 ' + a0 + ' @' + JSON.stringify(at));
        else {
          await page.click('#act', { force: true });
          await page.waitForFunction(() => __dbg.ROD1120.st === 'wait', null, { timeout: 15000 }).catch(() => {});
          // 입질 중에 당기면 놓쳐요
          await P(() => { const R = __dbg.ROD1120; R.nibs = [R.t + 0.05]; R.bt = R.t + 60; });
          await page.waitForFunction(() => __dbg.ROD1120.st === 'nib', null, { timeout: 10000 }).catch(() => {});
          await P(() => { __dbg.ROD1120.n0 = __dbg.ROD1120.t + 60; __dbg.rodPress1120(); });
          const e1 = await P(() => ({ on: __dbg.ROD1120.on, early: __dbg.V1120.stat.early }));
          if (e1.on || e1.early < 1) fBad.push('너무 빨리 당기기 ' + JSON.stringify(e1));
          await P(() => { __dbg.ROD1120.cool = 0; }); await sleep(800);
          await page.waitForFunction(() => /낚싯대/.test(document.querySelector('#act').innerText), null, { timeout: 15000 }).catch(() => {});
          await page.click('#act', { force: true });
          await page.waitForFunction(() => __dbg.ROD1120.st === 'wait', null, { timeout: 15000 }).catch(() => {});
          await P(() => { const R = __dbg.ROD1120; R.nibs = []; R.bt = R.t + 0.3; });
          await page.waitForFunction(() => __dbg.ROD1120.st === 'bite', null, { timeout: 15000 }).catch(() => {});
          await P(() => { __dbg.ROD1120.win = 99; });
          await page.waitForFunction(() => /당겨/.test(document.querySelector('#act').innerText), null, { timeout: 8000 }).catch(() => {});
          fInfo.bite = await P(() => ({ st: __dbg.ROD1120.st, sp: __dbg.ROD1120.sp && __dbg.ROD1120.sp.id, act: document.querySelector('#act').innerText.replace(/\n/g, ' ') }));
          if (fInfo.bite.st !== 'bite' || !/당겨/.test(fInfo.bite.act)) fBad.push('입질 ' + JSON.stringify(fInfo.bite));
          await page.click('#act', { force: true }); await sleep(500);
          const mg = await P(() => ({ on: document.querySelector('#mg').classList.contains('on'), rod: !!(__dbg.MG.c && __dbg.MG.c.rod1120), sp: __dbg.MG.c && __dbg.MG.c.sp.id, img: document.querySelector('#mgImg').naturalWidth > 0 }));
          fInfo.mg = mg; if (!mg.on || !mg.rod) fBad.push('릴 감기 ' + JSON.stringify(mg));
          await P(() => { if (__dbg.MG.on) { __dbg.MG.on = false; document.querySelector('#mg').classList.remove('on'); } });
        }
        // 새: 맞히기 전에는 그물·채로 안 잡혀요
        const bd = await P(() => { const c = __dbg.cr127.find(c => !c.gone && c.sp.mode === 'bird' && !c.tut); if (!c) return null; c.stun = 0; const cc0 = __dbg.catchChance(c); const n0 = __dbg.V1120.stat.birdNo; __dbg.netCatch(c, null); const n1 = __dbg.V1120.stat.birdNo; c.stun = 3; c.sl135 = 1; const cc1 = __dbg.catchChance(c); c.stun = 0; c.sl135 = 0; return { id: c.sp.id, cc0, cc1, no: n1 - n0, wrap: !!c.wrap }; });
        fInfo.bird = bd;
        if (bd && (bd.cc0 !== 0 || bd.cc1 < 0.9 || bd.no !== 1 || bd.wrap)) fBad.push('새 ' + JSON.stringify(bd));
        // 새총 꾹 → 확대, 놓으면 발사
        await closeAll(); await P(() => { __dbg.G111.cd = 0; });
        const gb = await P(() => { const r = document.querySelector('#bGad').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width]; });
        if (!(gb[2] > 40)) fBad.push('새총 버튼 ' + gb[2]);
        else {
          await page.mouse.move(gb[0], gb[1]); await page.mouse.down();
          await page.waitForFunction(() => __dbg.camera.fov < 45, null, { timeout: 10000 }).catch(() => {});
          const z1 = await P(() => ({ aim: __dbg.SL1120.aim, fov: +__dbg.camera.fov.toFixed(1), o: getComputedStyle(document.querySelector('#slO1120')).display, act: getComputedStyle(document.querySelector('#act')).visibility }));
          await sleep(600); // v1.136: 톡(0.45초 안)은 조준 모드, 꾹 누른 뒤 떼야 발사
          await page.mouse.up();
          await page.waitForFunction(() => __dbg.camera.fov > 70, null, { timeout: 10000 }).catch(() => {});
          const z2 = await P(() => ({ aim: __dbg.SL1120.aim, fov: +__dbg.camera.fov.toFixed(1), fire: __dbg.V1120.stat.slFire }));
          fInfo.sl = [z1, z2];
          if (!z1.aim || z1.fov > 45 || z1.o !== 'block' || z1.act !== 'hidden' || z2.aim || z2.fov < 70 || z2.fire < 1) fBad.push('새총 확대 ' + JSON.stringify([z1, z2]));
        }
        const er = await P(() => __dbg.V1120.err); if (er) fBad.push('오류 ' + String(er).slice(0, 200));
        const sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1') || '{}').v); if (sv !== 13) fBad.push('저장 v ' + sv);
        const e = errDelta(errs, 0); if (e.length) fBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { fBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`물고기 떼·낚시·새총 (v1.114) ${tag}: 연못 물고기 떼, 낚싯대 던지기 → 입질엔 기다리기·쑥 들어가면 당겨 → 릴 감기, 새는 새총으로 맞힌 뒤에만 잡힘, 새총 꾹 = 확대 조준`, !fBad.length, fBad.length ? fBad.slice(0, 5).join(' / ') : JSON.stringify(fInfo));
    }
  }
  if (!QUICK && (!PART || PART === 12)) {
    // v1.110 비 온 뒤 물웅덩이 첨벙: 비 오면 웅덩이가 저절로 생김, 길잡이 '물웅덩이 찾기', 밟으면 첨벙(오늘 n/5) → 5번이면 🪙30 ✨1·친구 같이 첨벙, 비 그치고 마르면 없어짐, 저장 v13
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200); await closeAll();
        await P(() => { const D = __dbg, p = D.save.pets[0]; p.nm = '구름이'; p.nmd = 1; p.aff = 20; D.cmpSet198(p.uid); if (D.isNight1106) D.toggleNight(); });
        // 비 → 웅덩이가 저절로 생김
        await P(() => { __dbg.setWx1109('rain', true); __dbg.PD1110.wet = 0.5; });
        await page.waitForFunction(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return __dbg.PD1110.list.length >= 1; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        const au = await P(() => ({ n: __dbg.PD1110.list.length, wet: +__dbg.PD1110.wet.toFixed(2) }));
        sInfo.auto = au.n;
        if (au.n < 1) sBad.push('비 와도 웅덩이 ' + JSON.stringify(au));
        // 바로 앞에 하나(점검용) → 길잡이
        const mk = await P(() => { const D = __dbg, PD = D.PD1110; PD.noAuto = true; PD.wet = 1; const p = D.pdTry1110({ dist: 4, r: 1.5, tries: 14 }); for (const q of PD.list) q.g = 1; D.pdFrame1110(0.016); return p ? { id: p.id, s: p.s } : null; });
        if (!mk) sBad.push('웅덩이 만들기 실패');
        const g = await P(() => { const G = __dbg.goals1110(), it = G.find(x => x.k === 'pdl1110'); return it ? [it.t, it.btn] : null; });
        if (!g || g[1] !== '물웅덩이 찾기' || !/0\/5/.test(g[0])) sBad.push('길잡이 ' + JSON.stringify(g));
        // 첨벙 5번(들어갔다 나오기)
        const c0 = await P(() => __dbg.save.coins);
        for (let i = 0; i < 5 && mk; i++) {
          await page.waitForFunction(id => { const D = __dbg, p = D.PD1110.list.find(q => q.id === id); if (!p) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); });
            D.player.x = p.x + p.r * 1.6 + 0.8; D.player.z = p.z; return !p.in; }, mk.id, { timeout: 30000, polling: 300 }).catch(() => {});
          await page.waitForFunction(([id, k]) => { const D = __dbg, p = D.PD1110.list.find(q => q.id === id); if (!p) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); });
            if (!p.in) { p.cd = -9; D.player.x = p.x + 0.2; D.player.z = p.z + 0.1; } return D.pdN1110() >= k; }, [mk.id, i + 1], { timeout: 30000, polling: 300 }).catch(() => {});
        }
        const sp = await P(() => { const D = __dbg, r = D.save.trk.pdl1110 || {}; return { dc: D.save.coins, n: r.n, N: r.N, b: r.b, PD: D.save.trk.cmp198 && D.save.trk.cmp198.PD, toast: document.querySelector('#toast').textContent, bonus: D.PD1110.n.bonus }; });
        sp.dc -= c0; sInfo.splash = [sp.N, sp.dc, sp.PD];
        if (sp.n !== 5 || sp.N !== 5 || sp.dc < 30 || sp.bonus !== 1 || sp.PD !== 1) sBad.push('첨벙 ' + JSON.stringify(sp));
        // 비 그치고 마르면 없어짐 · 길잡이도 없음
        await P(() => { const D = __dbg; D.setWx1109('clear', true); D.PD1110.wet = 0; });
        await page.waitForFunction(() => __dbg.PD1110.list.length === 0, null, { timeout: 15000, polling: 300 }).catch(() => {});
        const dr = await P(() => ({ n: __dbg.PD1110.list.length, goal: __dbg.goals1110().some(x => x.k === 'pdl1110') }));
        if (dr.n || dr.goal) sBad.push('마름 ' + JSON.stringify(dr));
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (JSON.parse(sv1 || '{}').v !== 13) sBad.push('저장 v ' + JSON.parse(sv1 || '{}').v);
        const er = await P(() => __dbg.PD1110.err || __dbg.RB1109.err); if (er) sBad.push('오류 ' + String(er).slice(0, 200));
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`비 온 뒤 물웅덩이 첨벙 (v1.110) ${tag}: 비 오면 웅덩이 생김, 길잡이 물웅덩이 찾기, 밟으면 첨벙 5번 → 🪙30 ✨1·친구 같이 첨벙, 마르면 없어짐, 저장 v13`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }
    // v1.111 비 오는 날 물웅덩이 개구리 손님: 비 오고 웅덩이 있으면 그 지역 개구리가 놀러 옴(알림), 길잡이 '개구리 보기', 잡으면 오늘 첫 손님 🪙20 ✨1·팁, 마르면 돌아감, 저장 v13
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200); await closeAll();
        await P(() => __dbg.travel('korea'));
        await page.waitForFunction(() => __dbg.REG && __dbg.REG.id === 'korea' && !document.querySelector('#flight.on'), null, { timeout: 60000, polling: 500 }).catch(() => {});
        await sleep(2000); await closeAll();
        await P(() => { const D = __dbg, p = D.save.pets[0]; p.nm = '구름이'; p.nmd = 1; p.aff = 20; D.cmpSet198(p.uid); if (D.isNight1106) D.toggleNight(); });
        const cands = await P(() => __dbg.pfCands1111());
        if (!cands.includes('frog')) sBad.push('한국 개구리 후보 ' + JSON.stringify(cands));
        // 비 → 웅덩이 → 손님이 저절로
        await P(() => { __dbg.setWx1109('rain', true); __dbg.PD1110.wet = 0.6; });
        await page.waitForFunction(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); });
          const D = __dbg; if (D.PF1111.n.spawn === 0) { D.PD1110.wet = Math.max(D.PD1110.wet, 0.9); for (const p of D.PD1110.list) p.g = 1; if (D.PD1110.list.some(p => p.s > 0.6)) D.PF1111.next = Math.min(D.PF1111.next, 0); } return D.PF1111.n.spawn >= 1; }, null, { timeout: 90000, polling: 500 }).catch(() => {});
        const au = await P(() => { const D = __dbg; return { n: D.PF1111.n.spawn, live: D.pfAlive1111().length, toast: D.PF1111.n.toast, pd: D.PD1110.list.length }; });
        sInfo.auto = au;
        if (au.n < 1 || au.live < 1) sBad.push('비 와도 손님 없음 ' + JSON.stringify(au));
        // 가까운 웅덩이에 손님(점검용) → 길잡이·첨벙
        const mk = await P(() => { const D = __dbg, PD = D.PD1110; PD.noAuto = true; PD.wet = 1; const p = D.pdTry1110({ dist: 6, r: 1.6, tries: 14 }); for (const q of PD.list) q.g = 1; D.pdFrame1110(0.016); D.PF1111.next = 1e9; const c = p && D.pfSpawn1111({ p, quiet: true }); return c ? { pid: p.id, sp: c.sp.id } : null; });
        if (!mk) sBad.push('손님 만들기 실패');
        const g = await P(() => { const G = __dbg.goals1111(), i = G.findIndex(x => x.k === 'pf1111'); return i >= 0 ? { i, t: G[i].t, b: G[i].btn, pd: G.findIndex(x => x.k === 'pdl1110') } : null; });
        if (!g || g.b !== '개구리 보기' || (g.pd >= 0 && g.i !== g.pd + 1)) sBad.push('길잡이 ' + JSON.stringify(g));
        await P(() => __dbg.goGo1111('pf1111'));
        await page.waitForFunction(pid => { const D = __dbg, c = D.pfAlive1111().find(q => q.pd1111 === pid); if (c) c.pfT1111 = 0; return D.PF1111.n.splash >= 1; }, mk && mk.pid, { timeout: 20000, polling: 400 }).catch(() => {});
        if (!(await P(() => __dbg.PF1111.n.splash))) sBad.push('웅덩이 첨벙 0');
        // 잡기 → 오늘 첫 손님 🪙20 ✨1
        const c0 = await P(() => __dbg.save.coins + '/' + (__dbg.save.dust || 0));
        const gk = await P(pid => { const D = __dbg, c = D.pfAlive1111().find(q => q.pd1111 === pid); if (!c) return false; c.rare = false; D.gotIt(c, 'swing'); return true; }, mk && mk.pid);
        if (!gk) sBad.push('잡을 손님 없음');
        await page.waitForFunction(() => { const cn = __dbg.cine; if (cn && cn.t > 0.3) cn.skip = true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return __dbg.PF1111.n.catch >= 1 && !__dbg.PF1111.pend; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        const ct = await P(() => { const D = __dbg, r = D.save.trk.pdf1111 || {}; return { N: r.N, n: r.n, b: r.b === D.dstr ? undefined : !!r.b, bonus: D.PF1111.n.bonus, pend: !!D.PF1111.pend, last: D.PF1111.last }; });
        sInfo.catch = [ct.N, ct.bonus];
        if (ct.N !== 1 || ct.n !== 1 || ct.bonus !== 1 || ct.pend || !/🪙20/.test(ct.last || '')) sBad.push('잡기 ' + JSON.stringify(ct));
        const g2 = await P(() => __dbg.goals1111().some(x => x.k === 'pf1111'));
        if (g2) sBad.push('잡은 뒤에도 길잡이');
        // 마르면 돌아감
        await P(() => { const D = __dbg; const p = D.pdTry1110({ dist: 20, r: 1.6, tries: 14 }); for (const q of D.PD1110.list) q.g = 1; D.pdFrame1110(0.016); if (p) D.pfSpawn1111({ p, quiet: true }); });
        await P(() => { const D = __dbg; D.setWx1109('clear', true); D.PD1110.wet = 0; });
        await page.waitForFunction(() => __dbg.PD1110.list.length === 0 && __dbg.pfAlive1111().filter(c => c.dist > 9.5).length === 0 && __dbg.PF1111.n.leave >= 1, null, { timeout: 20000, polling: 400 }).catch(() => {});
        const dr = await P(() => ({ pd: __dbg.PD1110.list.length, pf: __dbg.pfAlive1111().filter(c => c.dist > 9.5).length, leave: __dbg.PF1111.n.leave }));
        if (dr.pd || dr.pf || dr.leave < 1) sBad.push('마름 ' + JSON.stringify(dr)); // 9m 안 손님은 기다려 줌(설계)
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (JSON.parse(sv1 || '{}').v !== 13) sBad.push('저장 v ' + JSON.parse(sv1 || '{}').v);
        const er = await P(() => __dbg.PF1111.err || __dbg.PD1110.err); if (er) sBad.push('오류 ' + String(er).slice(0, 200));
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`비 오는 날 물웅덩이 개구리 손님 (v1.111) ${tag}: 비 오면 웅덩이에 한국 개구리가 놀러 옴, 길잡이 개구리 보기·첨벙, 잡으면 오늘 첫 손님 🪙20 ✨1, 마르면 돌아감, 저장 v13`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }
    // v1.112 비 갠 뒤 숲속 버섯 관찰: 비가 그치면 버섯이 저절로 올라옴, 이름표(모르면 '무슨 버섯일까?'), 길잡이 '버섯 찾기', 가까이 가면 관찰(새 버섯 🪙10, 오늘 3군데 🪙30 ✨1·눈으로만 팁), 말불버섯 밟으면 포자, 시들면 없어짐, 저장 v13
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200); await closeAll();
        await P(() => __dbg.travel('korea'));
        await page.waitForFunction(() => __dbg.REG && __dbg.REG.id === 'korea' && !document.querySelector('#flight.on'), null, { timeout: 60000, polling: 500 }).catch(() => {});
        await sleep(2000); await closeAll();
        await P(() => { const D = __dbg, p = D.save.pets[0]; p.nm = '구름이'; p.nmd = 1; p.aff = 20; D.cmpSet198(p.uid); if (D.isNight1106) D.toggleNight(); });
        // 비 → 그침 → 버섯이 저절로
        await P(() => { __dbg.setWx1109('rain', true); __dbg.MS1112.fast = true; });
        await page.waitForFunction(() => __dbg.MS1112.wasRain, null, { timeout: 30000, polling: 300 }).catch(() => {}); // 느린 화면: 비를 한 화면이라도 본 뒤 그치기
        await P(() => { __dbg.MS1112.rainDur = 20; __dbg.setWx1109('clear', true); });
        await page.waitForFunction(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return __dbg.MS1112.n.spawn >= 1; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        const au = await P(() => { const D = __dbg; return { wave: D.MS1112.wave, n: D.MS1112.n.spawn, live: D.MS1112.list.length }; });
        sInfo.auto = au;
        if (au.wave < 1 || au.n < 1 || au.live < 1) sBad.push('비 그쳐도 버섯 없음 ' + JSON.stringify(au));
        // 점검용: 가까이 세 종류(말불버섯·광대버섯은 풀밭, 영지버섯은 나무 밑동)
        const mk = await P(() => { const D = __dbg; D.msClear1112(); D.MS1112.noAuto = true; const r = {};
          for (const k of ['puff', 'fly', 'reishi']) { const s = D.msSpawn1112(k === 'reishi' ? { kind: k, grown: true, quiet: true } : { kind: k, ground: true, dist: 6, grown: true, quiet: true }); r[k] = s ? +Math.hypot(s.x - D.player.x, s.z - D.player.z).toFixed(1) : null; } return r; });
        sInfo.mk = mk;
        if (!mk.puff || !mk.fly || !mk.reishi) sBad.push('버섯 만들기 ' + JSON.stringify(mk));
        const g = await P(() => { const G = __dbg.goals1112(), it = G.find(x => x.k === 'msh1112'); return it ? [it.t, it.btn] : null; });
        if (!g || g[1] !== '버섯 찾기' || !/0\/3/.test(g[0])) sBad.push('길잡이 ' + JSON.stringify(g));
        // 길잡이 → 그쪽 보기 → 이름표 '무슨 버섯일까?'
        await P(() => __dbg.goGo1112('msh1112'));
        const lb = await page.waitForFunction(() => { const D = __dbg; D.msAim1112(); const el = document.querySelector('#ms1112'); return el && el.classList.contains('on') && D.MS1112.lab ? D.MS1112.lab : null; }, null, { timeout: 20000, polling: 400 }).then(h => h.jsonValue()).catch(() => null);
        if (!lb || lb.obs || !/무슨 버섯일까/.test(lb.t)) sBad.push('이름표 ' + JSON.stringify(lb));
        // 가까이 가서 관찰 3군데 → 새 버섯 🪙10 ×3 + 오늘 3군데 🪙30 ✨1
        const c0 = await P(() => ({ c: __dbg.save.coins, s: __dbg.save.dust }));
        for (const k of ['fly', 'puff', 'reishi']) {
          await page.waitForFunction(k => { const D = __dbg, s = D.MS1112.list.find(q => q.k.id === k); if (!s) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); });
            const a = Math.atan2(D.player.x - s.x, D.player.z - s.z) + 0.3; D.player.x = s.x + Math.sin(a) * 1.4; D.player.z = s.z + Math.cos(a) * 1.4; return s.obs; }, k, { timeout: 30000, polling: 400 }).catch(() => {});
        }
        // 말불버섯 밟기 → 포자
        await page.waitForFunction(() => { const D = __dbg, s = D.MS1112.list.find(q => q.k.id === 'puff'); if (!s) return true; D.player.x = s.x + 0.3; D.player.z = s.z + 0.2; return D.MS1112.n.puff >= 1; }, null, { timeout: 20000, polling: 400 }).catch(() => {});
        const ob = await P(() => { const D = __dbg, r = D.save.trk.msh1112 || {}; return { dc: D.save.coins, ds: D.save.dust, N: r.N, n: r.n, k: Object.keys(r.k || {}).sort().join(','), b: !!r.b, bonus: D.MS1112.n.bonus, puff: D.MS1112.n.puff, tip: D.save.tips.msh1112 || 0, goal: D.goals1112().some(x => x.k === 'msh1112') }; });
        ob.dc -= c0.c; ob.ds -= c0.s; sInfo.obs = [ob.N, ob.dc, ob.ds, ob.puff];
        if (ob.N !== 3 || ob.n !== 3 || ob.k !== 'fly,puff,reishi' || ob.dc < 60 || ob.ds < 1 || ob.bonus !== 1 || ob.puff < 1 || ob.goal) sBad.push('관찰 ' + JSON.stringify(ob));
        await page.waitForFunction(() => __dbg.save.tips.msh1112, null, { timeout: 15000, polling: 400 }).catch(() => {});
        if (!(await P(() => __dbg.save.tips.msh1112))) sBad.push('눈으로만 팁 없음');
        // 관찰한 버섯 이름표: 이름 ✓ + 이야기
        const lb2 = await page.waitForFunction(() => { const D = __dbg, s = D.MS1112.list.find(q => q.k.id === 'fly'); if (!s) return 'gone'; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); });
          for (const q of D.MS1112.list) if (q !== s) q.w = 0.5; // 이름표는 가장 가까운 버섯을 보여 주므로(CI #283 390x844: 같은 6m에 둔 말불버섯이 더 가까움) 다른 버섯은 시드는 중으로 빼기
          const a = Math.atan2(D.player.x - s.x, D.player.z - s.z); D.player.x = s.x + Math.sin(a) * 3; D.player.z = s.z + Math.cos(a) * 3; D.msAim1112(s);
          const el = document.querySelector('#ms1112'); return el.classList.contains('on') && D.MS1112.lab && D.MS1112.lab.id === s.id ? el.innerText : null; }, null, { timeout: 20000, polling: 400 }).then(h => h.jsonValue()).catch(() => null);
        if (!lb2 || !/광대버섯 ✓/.test(lb2) || !/독버섯/.test(lb2)) sBad.push('관찰한 이름표 ' + JSON.stringify(lb2));
        // 시들면 없어짐
        await P(() => { for (const s of __dbg.MS1112.list) { s.life = 0; s.w = 0.9; } }); // 느린 화면은 게임 시간 5초가 오래 걸려 마지막만
        await page.waitForFunction(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return __dbg.MS1112.list.length === 0; }, null, { timeout: 30000, polling: 400 }).catch(() => {});
        const wl = await P(() => ({ n: __dbg.MS1112.list.length, lab: document.querySelector('#ms1112').classList.contains('on') }));
        if (wl.n) sBad.push('시듦 ' + JSON.stringify(Object.assign(wl, await P(() => ({ p: __dbg.paused ? __dbg.paused() : '?', ov: [...document.querySelectorAll('.ov.on')].map(o => o.id).join(','), w: __dbg.MS1112.list.map(s => +s.w.toFixed(2)).join(',') })))));
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        const sj = JSON.parse(sv1 || '{}');
        if (sj.v !== 13) sBad.push('저장 v ' + sj.v);
        if (!sj.trk || !sj.trk.msh1112 || sj.trk.msh1112.N !== 3) sBad.push('저장 기록 ' + JSON.stringify(sj.trk && sj.trk.msh1112));
        const er = await P(() => __dbg.MS1112.err); if (er) sBad.push('오류 ' + String(er).slice(0, 200));
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`비 갠 뒤 숲속 버섯 관찰 (v1.112) ${tag}: 비 그치면 버섯이 올라옴, 길잡이 버섯 찾기·이름표, 가까이 가면 관찰(새 버섯 🪙10, 오늘 3군데 🪙30 ✨1·눈으로만 팁), 말불버섯 포자, 시들면 없어짐, 저장 v13`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }
    // v1.113 버섯 노트: 버섯을 본 적 없으면 탭 없음, 관찰하면 도감 '🍄 버섯' 탭(본 버섯 그림·독버섯 배지·못 본 버섯 힌트), 크게 보기(처음 본 날), 길잡이 '📖 버섯 노트', 버섯 찾기 버튼, 탭을 열어도 저장 그대로, 저장 v13
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200); await closeAll();
        await P(() => __dbg.travel('korea'));
        await page.waitForFunction(() => __dbg.REG && __dbg.REG.id === 'korea' && !document.querySelector('#flight.on'), null, { timeout: 60000, polling: 500 }).catch(() => {});
        await sleep(2000); await closeAll();
        // 도감 열기(느린 CI: 멈춤 중이면 openDex가 조용히 안 열려서 다른 창 닫으며 다시)
        const openTo = go => page.waitForFunction(go => { if (document.querySelector('#dex.on')) return true; if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click();
          document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start' && o.id !== 'dex') o.classList.remove('on'); }); __dbg.goGo1113(go); return !!document.querySelector('#dex.on'); }, go, { timeout: 60000, polling: 700 }).then(() => true).catch(() => false);
        // 본 적 없으면 탭 없음
        if (!(await openTo('dex:under'))) sBad.push('도감 안 열림(처음)');
        const t0 = await P(() => ({ tab: !!document.querySelector('#dTabs [data-r="msh1113"]'), goal: __dbg.goals1113().some(g => g.k === 'msbook1113') }));
        if (t0.tab || t0.goal) sBad.push('본 적 없는데 탭·길잡이 ' + JSON.stringify(t0));
        await P(() => __dbg.closeDex1113()); await closeAll();
        // 버섯 3가지 세우고 2가지(광대버섯·영지버섯) 관찰
        const ob = await P(() => { const D = __dbg; D.MS1112.noAuto = true; D.msClear1112();
          for (const k of ['fly', 'reishi', 'chan']) D.msSpawn1112(k === 'reishi' ? { kind: k, grown: true, quiet: true, force: true } : { kind: k, ground: true, dist: 6, grown: true, quiet: true, force: true });
          for (const s of D.MS1112.list) if (s.k.id !== 'chan') D.msObserve1113(s);
          const r = D.save.trk.msh1112 || {}; return { list: D.MS1112.list.map(s => s.k.id).sort().join(','), k: Object.keys(r.k || {}).sort().join(','), f: !!(r.f && /^\d{4}-\d{2}-\d{2}$/.test(r.f.fly || '') && /^\d{4}-\d{2}-\d{2}$/.test(r.f.reishi || '')) }; });
        sInfo.ob = ob;
        if (ob.list !== 'chan,fly,reishi' || ob.k !== 'fly,reishi' || !ob.f) sBad.push('관찰·처음 본 날 ' + JSON.stringify(ob));
        const g = await P(() => { const G = __dbg.goals1113().map(x => x.k), it = __dbg.goals1113().find(x => x.k === 'msbook1113'); return { i: G.indexOf('msbook1113'), j: G.indexOf('msh1112'), t: it && it.t, go: it && it.go }; });
        if (g.i < 0 || (g.j >= 0 && g.i !== g.j + 1) || !/2\/6/.test(g.t || '') || g.go !== 'dex:msh1113') sBad.push('길잡이 ' + JSON.stringify(g));
        await sleep(2500); await closeAll();
        const sv0 = await P(() => JSON.stringify(__dbg.save.trk.msh1112) + '|' + __dbg.save.coins + '|' + __dbg.save.dust);
        // 길잡이 → 버섯 노트
        if (!(await openTo('dex:msh1113'))) sBad.push('버섯 노트 안 열림');
        await page.waitForFunction(() => document.querySelector('.mnG1113'), null, { timeout: 15000, polling: 300 }).catch(() => {});
        const d = await P(() => ({ cards: document.querySelectorAll('.mnC1113').length, ok: document.querySelectorAll('.mnC1113.ok').length, no: document.querySelectorAll('.mnC1113.no').length, po: document.querySelectorAll('.mnC1113.po').length,
          go: !!document.querySelector('[data-mn1113go]'), on: document.querySelector('#dTabs button.on')?.dataset.r, tab: document.querySelector('#dTabs [data-r="msh1113"]')?.textContent || '', intro: document.querySelector('.mnIntro')?.textContent || '' }));
        sInfo.dex = [d.cards, d.ok, d.no, d.po];
        if (d.cards !== 6 || d.ok !== 2 || d.no !== 4 || d.po !== 1 || !d.go || d.on !== 'msh1113' || !/2\/6/.test(d.tab) || !/본 버섯 2\/6/.test(d.intro) || !/눈으로만/.test(d.intro)) sBad.push('버섯 노트 ' + JSON.stringify(d).slice(0, 300));
        // 광대버섯 카드 → 크게 보기(독버섯·처음 본 날), 못 본 버섯 → 힌트
        await page.locator('.mnC1113[data-mn1113="1"]').click();
        const big = await page.waitForFunction(() => document.querySelector('.mnBig1113')?.innerText || null, null, { timeout: 10000, polling: 300 }).then(h => h.jsonValue()).catch(() => null);
        if (!big || !/광대버섯/.test(big) || !/독버섯/.test(big) || !/처음 본 날/.test(big)) sBad.push('크게 보기 ' + JSON.stringify(big));
        await page.locator('.mnC1113[data-mn1113="5"]').click();
        const big2 = await page.waitForFunction(() => { const t = document.querySelector('.mnBig1113')?.innerText || ''; return /힌트/.test(t) ? t : null; }, null, { timeout: 10000, polling: 300 }).then(h => h.jsonValue()).catch(() => null);
        if (!big2 || /망태버섯/.test(big2)) sBad.push('못 본 버섯 ' + JSON.stringify(big2));
        const sv1 = await P(() => JSON.stringify(__dbg.save.trk.msh1112) + '|' + __dbg.save.coins + '|' + __dbg.save.dust);
        if (sv0 !== sv1) sBad.push('탭만 봤는데 저장 바뀜');
        // 버섯 찾기 → 도감 닫고 안 본 버섯 쪽
        await page.locator('[data-mn1113go]').click();
        const gg = await page.waitForFunction(() => !document.querySelector('#dex.on') && __dbg.MS1112.n.go >= 1 ? { go: __dbg.MN1113.n.go, ms: __dbg.MS1112.n.go } : null, null, { timeout: 10000, polling: 300 }).then(h => h.jsonValue()).catch(() => null);
        if (!gg || gg.go < 1) sBad.push('버섯 찾기 ' + JSON.stringify(gg));
        const sj = JSON.parse((await P(() => localStorage.getItem('summer-catch-v1'))) || '{}');
        if (sj.v !== 13) sBad.push('저장 v ' + sj.v);
        const er = await P(() => __dbg.MN1113.err); if (er) sBad.push('오류 ' + String(er).slice(0, 200));
        const e = errDelta(errs, 0);
        if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`버섯 노트 (v1.113) ${tag}: 관찰하면 도감 버섯 탭(본 버섯 그림·독버섯 배지·못 본 버섯 힌트), 크게 보기·처음 본 날, 길잡이 버섯 노트, 버섯 찾기, 탭만 보면 저장 그대로, 저장 v13`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }
  }

  if (!QUICK && (!PART || PART === 12)) {
    // v1.115 무지개 이름표가 가운데 친구 이름표(#tlabel)와 안 겹침: 하늘 방향 안내는 동그라미 위로, 따라가는 이름표는 친구 이름표 아래로(화면 안·동그라미 안 가림)
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const rBad = [], rInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await closeAll(); await P(() => __dbg.travel('korea')); await sleep(3000); await closeAll();
        await P(() => { const D = __dbg; D.setWx1109('rain', true); D.setWx1109('clear'); D.RB1109.noRec = true; D.RB1109.t0 -= 6; });
        await page.waitForFunction(() => __dbg.RB1109.amp >= 0.3, null, { timeout: 30000, polling: 300 }).catch(() => {});
        const probe = yawOrAim => P(async a => {
          const D = __dbg; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); });
          const turn = () => { if (a === 'aim') { D.rbAim1109(); D.player.pitch -= 0.33; } else { D.player.yaw = a; D.player.pitch = -0.25; } D.camera.rotation.set(D.player.pitch, D.player.yaw, 0); D.camera.updateMatrixWorld(); };
          // 느린 CI에서는 한 화면이 600ms+라 카메라를 직접 돌려 두고 재요(다음 화면을 기다리지 않음)
          turn(); await new Promise(r => setTimeout(r, 300)); turn();
          const tl = document.querySelector('#tlabel'); tl.innerHTML = '처음 보는 친구!<small>살금살금 다가가 봐요</small>';
          D.rbTick1109(); await Promise.resolve(); await Promise.resolve();
          const el = document.querySelector('#rb1109'), q = el.getBoundingClientRect(), b = tl.getBoundingClientRect(), c = document.querySelector('#cross').getBoundingClientRect();
          const ov = (x, y) => Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2;
          return { on: el.classList.contains('on'), edge: el.classList.contains('edge'), t: el.querySelector('small').textContent, r: [q.left, q.top, q.right, q.bottom].map(Math.round), ovT: ov(q, b), ovC: ov(q, c), off: q.top < 0 || q.bottom > innerHeight || q.left < 0 || q.right > innerWidth };
        }, yawOrAim);
        rInfo.p = [];
        for (const a of [0, 1.57, 3.14, 4.71, 'aim']) {
          // 시험 중에 게임이 친구 이름표를 다시 그려 글이 바뀔 수 있어 두 번까지 봐요
          let r = await probe(a); if (r.on && (r.ovT || r.ovC)) r = await probe(a);
          rInfo.p.push((r.edge ? 'E' : 'T') + ':' + r.r.join(','));
          if (r.on && (r.ovT || r.ovC || r.off)) rBad.push('겹침 ' + a + ' ' + JSON.stringify(r));
        }
        const fin = await P(() => ({ n: __dbg.RB1115.n, err: __dbg.RB1115.err, mode: [...new Set([...document.querySelectorAll('#rb1109')].map(e => e.className))] }));
        rInfo.n = fin.n;
        if (fin.err) rBad.push('오류 ' + fin.err);
        if (!(fin.n >= 1)) rBad.push('옮긴 적 없음 ' + JSON.stringify(rInfo));
        if (!rInfo.p.some(x => x[0] === 'T') || !rInfo.p.some(x => x[0] === 'E')) rBad.push('두 가지 이름표 모두 못 봄 ' + JSON.stringify(rInfo.p));
        const e = errDelta(errs, 0); if (e.length) rBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { rBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`무지개 이름표 자리 (v1.115) ${tag}: 친구 이름표가 있으면 하늘 안내는 동그라미 위·따라가는 이름표는 그 아래로(안 겹침·동그라미 안 가림·화면 안)`, !rBad.length, rBad.length ? rBad.slice(0, 4).join(' / ') : JSON.stringify(rInfo));
    }
  }

  // ---------- 13부 (v1.116~): 12부가 로컬 10분 제한에 가까워(586초) 나눔 ----------
  if (!QUICK && (!PART || PART === 13)) {
    // v1.116 낚시 찌가 잘 보이게: 찌 화면 지름 10px 이상(가까이·멀리), 상태 고리(기다림 흰·톡톡 노랑·쑥 빨강+글), 낚시 중 가운데 동그라미 숨김, 거두면 원래대로
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const bBad = [], bInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await closeAll(); await P(() => __dbg.travel('korea')); await sleep(3000); await closeAll(); await P(() => __dbg.setWx('clear', true));
        const at = await P(() => { const R = __dbg.REG, p = R.pond, Pl = __dbg.player; for (const r1 of [1.5, 3, 5, 8]) for (let a = 0; a < 6.28; a += 0.3) { const x = p.x + Math.sin(a) * (p.r + r1), z = p.z + Math.cos(a) * (p.r + r1); if (!__dbg.isWater(x, z)) { Pl.x = x; Pl.z = z; Pl.yaw = Math.atan2(x - p.x, z - p.z); Pl.pitch = -0.2; return [Math.round(x), Math.round(z)]; } } return null; });
        const c0 = await P(() => +getComputedStyle(document.querySelector('#cross')).opacity);
        await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return /낚싯대/.test(document.querySelector('#act').innerText); }, null, { timeout: 20000, polling: 300 }).catch(() => {});
        const a0 = await P(() => document.querySelector('#act').innerText.replace(/\n/g, ' '));
        if (!/낚싯대/.test(a0)) bBad.push('낚싯대 버튼 ' + a0 + ' @' + JSON.stringify(at));
        else {
          await page.click('#act', { force: true });
          await page.waitForFunction(() => __dbg.ROD1120.st === 'wait', null, { timeout: 15000 }).catch(() => {});
          await P(() => { const R = __dbg.ROD1120; R.nibs = []; R.bt = R.t + 600; });
          await page.waitForFunction(() => /wait/.test(__dbg.bobInfo1116().cls), null, { timeout: 10000, polling: 200 }).catch(() => {});
          const w = await P(() => __dbg.bobInfo1116()); bInfo.w = { d: w.d, px: w.px, s: w.s, cls: w.cls, cross: w.crossOp };
          if (w.cls !== 'on wait') bBad.push('기다림 고리 ' + JSON.stringify(w));
          if (!(w.px >= 10)) bBad.push('찌 작음 ' + JSON.stringify(w));
          if (!(w.crossOp === 0)) bBad.push('동그라미 안 숨김 ' + JSON.stringify(w));
          if (w.ring) { const cx = (w.ring[0] + w.ring[2]) / 2, cy = (w.ring[1] + w.ring[3]) / 2; if (Math.hypot(cx - w.bx, cy - w.by) > 12 + (w.ring[3] - w.ring[1]) / 2) bBad.push('고리가 찌에서 벗어남 ' + JSON.stringify(w)); }
          // 가까이·멀리 둬도 찌가 10px 이상
          bInfo.far = [];
          for (const dd of [4, 10, 16]) {
            const r = await P(async dd => { const D = __dbg, R = D.ROD1120, Pl = D.player; R.pos.x = Pl.x - Math.sin(Pl.yaw) * dd; R.pos.z = Pl.z - Math.cos(Pl.yaw) * dd;
              await new Promise(res => setTimeout(res, 250)); await new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res))); return D.bobInfo1116(); }, dd);
            bInfo.far.push(dd + 'm:' + r.px);
            if (!(r.px >= 10)) bBad.push('찌 작음 ' + dd + 'm ' + JSON.stringify(r));
          }
          // 톡톡
          await P(() => { const R = __dbg.ROD1120; R.st = 'wait'; R.nibs = [R.t + 0.05]; R.bt = R.t + 600; });
          await page.waitForFunction(() => { const R = __dbg.ROD1120; if (R.st === 'nib') R.n0 = R.t + 60; return /nib/.test(__dbg.bobInfo1116().cls); }, null, { timeout: 10000, polling: 100 }).catch(() => {});
          const n = await P(() => __dbg.bobInfo1116()); bInfo.n = n.tag;
          if (n.cls !== 'on nib' || !(n.near || /톡톡/.test(n.tag))) bBad.push('톡톡 고리 ' + JSON.stringify(n));
          // 쑥: 빨간 고리 + '쑥! 당겨요', 찌가 물속으로 눈에 띄게 들어감
          await P(() => { const R = __dbg.ROD1120; R.st = 'wait'; R.nibs = []; R.bt = R.t + 0.2; });
          await page.waitForFunction(() => __dbg.ROD1120.st === 'bite', null, { timeout: 15000, polling: 100 }).catch(() => {});
          await P(() => { __dbg.ROD1120.win = 99; });
          await page.waitForFunction(() => /bite/.test(__dbg.bobInfo1116().cls), null, { timeout: 10000, polling: 100 }).catch(() => {});
          // 쑥으로 바뀐 그 화면에는 찌가 아직 기다림 자리라 다음 화면들을 기다려요(느린 화면 대비)
          await page.waitForFunction(() => __dbg.bobInfo1116().dy < -0.06, null, { timeout: 10000, polling: 100 }).catch(() => {});
          const b = await P(() => __dbg.bobInfo1116()); bInfo.b = { tag: b.tag, near: b.near, dy: b.dy, s: b.s };
          if (b.cls !== 'on bite' || !(b.near || /쑥/.test(b.tag))) bBad.push('쑥 고리 ' + JSON.stringify(b));
          if (!(b.dy < -0.06)) bBad.push('쑥 들어감이 작음 ' + JSON.stringify(b));
          if (b.ring && (b.ring[1] < 0 || b.ring[3] > vp.height)) bBad.push('고리 화면 밖 ' + JSON.stringify(b));
          // 둘러봐서 찌가 가운데 이름표에서 멀어지면 고리 글('쑥! 당겨요')이 찌를 따라다녀요(가운데 이름표 바로 위면 같은 말이라 뺌)
          await P(() => { __dbg.player.pitch -= 0.25; });
          await page.waitForFunction(() => { const r = __dbg.bobInfo1116(); return !r.near && /쑥/.test(r.tag); }, null, { timeout: 8000, polling: 100 }).catch(() => {});
          const b2 = await P(() => __dbg.bobInfo1116()); bInfo.b2 = { near: b2.near, tag: b2.tag, ring: b2.ring };
          if (b2.near || !/쑥/.test(b2.tag) || b2.cls !== 'on bite') bBad.push('둘러본 뒤 고리 글 ' + JSON.stringify(b2));
          if (b2.ring && (b2.ring[1] < 0 || b2.ring[3] > vp.height || b2.ring[0] < 0 || b2.ring[2] > vp.width)) bBad.push('둘러본 뒤 고리 화면 밖 ' + JSON.stringify(b2));
          // 거두면 고리·숨김 원래대로
          await P(() => { const R = __dbg.ROD1120; R.st = 'wait'; R.cool = 0; __dbg.rodPress1120(); });
          await page.waitForFunction(() => !__dbg.ROD1120.on, null, { timeout: 5000 }).catch(() => {});
          // 창이 떠서 게임 화면을 안 그리는 동안에도 고리가 지워지는지(0.25초 확인) — 고정 대기 대신 지워질 때까지
          await page.waitForFunction(() => { const r = __dbg.bobInfo1116(); return !r.cls && !r.body; }, null, { timeout: 5000, polling: 100 }).catch(() => {});
          const e1 = await P(() => __dbg.bobInfo1116()); bInfo.end = { cls: e1.cls, cross: e1.crossOp, s: e1.s };
          if (e1.rod || e1.cls || e1.body || e1.crossOp !== c0) bBad.push('거둔 뒤 ' + JSON.stringify(e1) + ' c0 ' + c0);
          if (e1.err) bBad.push('오류 ' + e1.err);
        }
        const e = errDelta(errs, 0); if (e.length) bBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { bBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`낚시 찌가 잘 보이게 (v1.116) ${tag}: 찌 화면 지름 10px 이상(4·10·16m), 상태 고리(기다림·톡톡·쑥+글), 낚시 중 가운데 동그라미 숨김, 거두면 원래대로`, !bBad.length, bBad.length ? bBad.slice(0, 4).join(' / ') : JSON.stringify(bInfo));
    }
  }
  if (!QUICK && (!PART || PART === 13)) {
    // v1.117 물의 주인(대물) 낚시: 연못 그림자·이름표(가운데 동그라미·친구 이름표와 안 겹침)·길잡이, 그림자 근처 찌 → 물의 주인(최대 1.2배+, 릴 감기 3.5·14초),
    // 낚으면 카드 '물의 주인'·기록·오늘 다시 안 나옴(800×360), 놓치면 물고기 사라지고 그림자 다시(360×640). 물속 릴 감기 tier 4 → 3.35·12초.
    for (const vp of [{ width: 800, height: 360, win: true }, { width: 360, height: 640, win: false }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await closeAll(); await P(() => __dbg.travel('korea')); await sleep(3000); await closeAll(); await P(() => __dbg.setWx('clear', true));
        if (vp.win) {
          // 물속 릴 감기 난이도: tier 4(희귀 변이) → 3.35·12초
          const mg = await P(() => { const S = __dbg.SPECIES.find(s => s.mode === 'swim' && s.model === 'fish' && s.tier === 4); __dbg.startMG1117({ sp: S, rare: false, gone: false }, 'scoop'); const r = Object.assign({}, __dbg.MGB1117.last, { msg: document.querySelector('#mgMsg').textContent });
            __dbg.MG.on = false; document.querySelector('#mg').classList.remove('on', 'bs1117'); return r; });
          sInfo.mg4 = mg;
          if (!(mg.t0 === 4 && Math.abs(mg.t - 3.35) < 0.01 && mg.time === 12 && /쉬었다/.test(mg.msg))) sBad.push('tier4 릴 감기 ' + JSON.stringify(mg));
        }
        await page.waitForFunction(() => __dbg.BS1117.on && __dbg.BS1117.reg === 'korea', null, { timeout: 30000, polling: 300 }).catch(() => {});
        const s0 = await P(() => { const B = __dbg.BS1117; B.fade = 1; return { on: B.on, sp: B.sp && B.sp.id, w: __dbg.isWater(B.x, B.z), pick: __dbg.bsPickSp1117() && __dbg.bsPickSp1117().id }; });
        sInfo.s0 = s0;
        if (!s0.on || s0.sp !== 'carp' || !s0.w) sBad.push('그림자 ' + JSON.stringify(s0));
        // 물가에서 그림자 바라보기 → 이름표
        await P(() => { const D = __dbg, B = D.BS1117, p = D.REG.pond, Pl = D.player; let best = null; for (let a = 0; a < 6.28; a += 0.15) for (const r1 of [1.2, 2.5, 4]) { const x = p.x + Math.sin(a) * (p.r + r1), z = p.z + Math.cos(a) * (p.r + r1); if (!D.isWater(x, z)) { const d = Math.hypot(x - B.x, z - B.z); if (!best || d < best.d) best = { x, z, d }; break; } } Pl.x = best.x; Pl.z = best.z; D.bsAim1117(); });
        await page.waitForFunction(() => { __dbg.BS1117.fade = 1; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.bsAim1117(); return !!__dbg.bsInfo1117().lab; }, null, { timeout: 20000, polling: 300 }).catch(() => {});
        const lb = await P(() => { const i = __dbg.bsInfo1117(), ov = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 2 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 2, rc = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
          const cr = rc(document.querySelector('#cross')), tl = document.querySelector('#tlabel'), tr = tl.textContent.trim() ? rc(tl) : null;
          return { lab: i.lab, cross: cr, tl: tr, ovC: i.lab ? ov(i.lab.r, cr) : null, ovT: i.lab && tr ? ov(i.lab.r, tr) : null, goal: __dbg.goals1117().some(g => g.k === 'bs1117') }; });
        sInfo.lab = lb.lab && lb.lab.r;
        if (!lb.lab || !/커다란 그림자/.test(lb.lab.t)) sBad.push('이름표 ' + JSON.stringify(lb));
        else { const r = lb.lab.r; if (r[0] < 0 || r[1] < 0 || r[2] > vp.width || r[3] > vp.height) sBad.push('이름표 화면 밖 ' + JSON.stringify(lb)); if (lb.ovC || lb.ovT) sBad.push('이름표 겹침 ' + JSON.stringify(lb)); }
        if (!lb.goal) sBad.push('길잡이 없음');
        // 그림자 근처에 찌 → 물의 주인
        await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.bsAim1117(); return /낚싯대/.test(document.querySelector('#act').innerText); }, null, { timeout: 20000, polling: 300 }).catch(() => {});
        const a0 = await P(() => document.querySelector('#act').innerText.replace(/\n/g, ' '));
        if (!/낚싯대/.test(a0)) sBad.push('낚싯대 버튼 ' + a0);
        else {
          const coin0 = await P(() => __dbg.save.coins);
          await page.click('#act', { force: true });
          await page.waitForFunction(() => __dbg.ROD1120.st === 'wait', null, { timeout: 15000 }).catch(() => {});
          await P(() => { const R = __dbg.ROD1120, B = __dbg.BS1117; B.x = R.pos.x + 1; B.z = R.pos.z; B.fade = 1; R.st = 'wait'; R.nibs = []; R.bt = R.t + 0.2; });
          await page.waitForFunction(() => { const R = __dbg.ROD1120, B = __dbg.BS1117; if (R.st === 'wait') { B.x = R.pos.x + 1; B.z = R.pos.z; } return R.st === 'bite'; }, null, { timeout: 15000, polling: 100 }).catch(() => {});
          await P(() => { __dbg.ROD1120.win = 99; __dbg.rodPress1120(); });
          await page.waitForFunction(() => __dbg.MG.on, null, { timeout: 8000 }).catch(() => {});
          const h = await P(() => { const M = __dbg.MG, c = M.c; return { mg: M.on, boss: !!(c && c.boss1117), size: c && c.size, t: M.tier, time: M.time, head: document.querySelector('#mgHead').textContent, bsC: __dbg.BS1117.c === c }; });
          sInfo.hook = { size: h.size, t: h.t, time: h.time };
          if (!h.mg || !h.boss || !(h.size >= 80 * 1.19) || !(h.t >= 3.5) || !(h.time >= 13.5) || !/물의 주인/.test(h.head) || !h.bsC) sBad.push('걸기 ' + JSON.stringify(h));
          if (vp.win) {
            await P(() => { __dbg.endMG1117(true); });
            await page.waitForFunction(() => { if (__dbg.cine) __dbg.cine.skip = true; return !!document.querySelector('#catch.on'); }, null, { timeout: 60000, polling: 300 }).catch(() => {});
            const g = await P(() => ({ luck: document.querySelector('#cLuck').innerText, size: document.querySelector('#cSize').innerText, rec: __dbg.save.trk.bs1117, coins: __dbg.save.coins, td: (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })() }));
            sInfo.got = { size: g.size, rec: g.rec, dc: g.coins - coin0 };
            if (!/물의 주인/.test(g.luck)) sBad.push('카드 ' + g.luck.replace(/\n/g, ' '));
            if (!g.rec || !g.rec.r || !g.rec.r.korea || !(g.rec.r.korea.cm >= 80 * 1.19) || g.rec.r.korea.d !== g.td || g.rec.N !== 1) sBad.push('기록 ' + JSON.stringify(g.rec));
            if (!(g.coins - coin0 >= 120)) sBad.push('보상 ' + (g.coins - coin0));
            await P(() => document.querySelector('#bKeep').click());
            await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return !__dbg.BS1117.on; }, null, { timeout: 30000, polling: 300 }).catch(() => {});
            const e = await P(() => ({ on: __dbg.BS1117.on, again: !!__dbg.bsSpawn1117(), goal: __dbg.goals1117().some(g => g.k === 'bs1117'), regs: __dbg.bsRegs1117() }));
            sInfo.end = e;
            if (e.on || e.again || e.goal || e.regs !== 1) sBad.push('낚은 뒤 ' + JSON.stringify(e));
          } else {
            await P(() => { __dbg.endMG1117(false); });
            const e = await P(() => { const B = __dbg.BS1117; return { c: !!B.c, esc: B.n.esc, gone: !!__dbg.MG.c.gone, vis: !!(B.mesh && B.mesh.visible) }; });
            sInfo.esc = e;
            if (e.c || e.esc !== 1 || !e.gone) sBad.push('놓친 뒤 ' + JSON.stringify(e));
            await P(() => { __dbg.BS1117.back = 0; });
            await page.waitForFunction(() => __dbg.BS1117.fade > 0.3 && __dbg.BS1117.mesh && __dbg.BS1117.mesh.visible, null, { timeout: 30000, polling: 200 }).catch(() => {});
            const e2 = await P(() => ({ on: __dbg.BS1117.on, fade: __dbg.BS1117.fade, rec: __dbg.save.trk.bs1117 || null }));
            if (!e2.on || !(e2.fade > 0.3) || e2.rec) sBad.push('그림자 다시 ' + JSON.stringify(e2));
          }
        }
        const er = await P(() => __dbg.BS1117.err); if (er) sBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`물의 주인 낚시 (v1.117) ${tag}: 연못 그림자·이름표(안 겹침)·길잡이, 그림자 근처 찌 → 물의 주인(크기 1.2배+, 릴 감기 3.5·14초), ${vp.win ? '낚으면 카드·기록·보상·오늘 다시 안 나옴, 물속 릴 감기 tier4 3.35·12초' : '놓치면 물고기 사라지고 그림자 다시'}`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }

  if (!QUICK && (!PART || PART === 13)) {
    // v1.118 물의 주인 수첩: 낚은 뒤 도감 '🏆 물의 주인' 탭(24곳 카드, 낚은 곳 그림·최고 기록·횟수, 못 낚은 곳 그림자·힌트), 처음 낚은 날 f(다시 낚아도 그대로),
    // 지금 연못 그림자가 있으면 '그림자 보기' → 도감 닫고 그림자 쪽으로(800×360), 카드 누르면 크게 보기·화면 안·가로 넘침 없음(390×844), 길잡이 '물의 주인 수첩', 탭 열어도 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 390, height: 844 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await closeAll(); await P(() => __dbg.travel('korea')); await sleep(3000); await closeAll(); await P(() => __dbg.setWx('clear', true));
        await P(() => __dbg.goGo1118('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => ({ dex: !!document.querySelector('#dex.on'), tab: !!document.querySelector('#dTabs [data-r="bm1118"]'), M: __dbg.bmState1118().M, sp: __dbg.bmSpFor1118('korea') && __dbg.bmSpFor1118('korea').id }));
        await P(() => __dbg.closeDex1118()); await closeAll();
        sInfo.t0 = t0;
        if (!t0.dex || t0.tab || t0.M !== 24 || t0.sp !== 'carp') sBad.push('처음 ' + JSON.stringify(t0));
        // 정글 옛 기록(처음 날 없음) + 한국에서 낚기 두 번 → 처음 날 그대로
        const g = await P(() => { const D = __dbg; D.save.trk.bs1117 = { r: { jungle: { id: 'arapaima', cm: 330.5, d: '2026-12-18', n: 2 } }, N: 2 };
          D.bsGot1118({ sp: D.SPI.carp, size: 102.3 }); const f1 = D.save.trk.bs1117.r.korea.f; D.save.trk.bs1117.r.korea.f = '2026-12-01'; D.bsGot1118({ sp: D.SPI.carp, size: 95 });
          const k = D.save.trk.bs1117.r.korea; return { f1, f2: k.f, cm: k.cm, n: k.n, N: D.save.trk.bs1117.N, jf: D.save.trk.bs1117.r.jungle.f || null, goal: D.goals1118().some(x => x.k === 'bmbook1118'), err: D.BM1118.err }; });
        sInfo.g = g;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(g.f1 || '') || g.f2 !== '2026-12-01' || g.cm !== 102.3 || g.n !== 2 || g.N !== 4 || g.jf || !g.goal) sBad.push('기록 ' + JSON.stringify(g));
        if (vp.width > vp.height) {
          // 오늘 한국은 낚았으니 기록에서 빼고 그림자 기다림 → 그림자 보기 버튼
          await P(() => { delete __dbg.save.trk.bs1117.r.korea; const B = __dbg.BS1117; B.done = false; if (!B.on) __dbg.bsSpawn1117({ force: true }); });
          await page.waitForFunction(() => __dbg.BS1117.on && __dbg.BS1117.reg === 'korea', null, { timeout: 30000, polling: 300 }).catch(() => {});
          await closeAll();
          await P(() => { __dbg.BS1117.fade = 1; __dbg.goGo1118('dex:bm1118'); });
          await page.waitForFunction(() => !!document.querySelector('#dex.on .bmIntro'), null, { timeout: 15000 }).catch(() => {});
          const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
          const a = await P(() => { const rc = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, b = document.querySelector('[data-bm1118go]');
            return { st: __dbg.bmState1118().st, cards: document.querySelectorAll('.bmC1118').length, ok: document.querySelectorAll('.bmC1118.ok').length, btn: b ? rc(b) : null, tab: !!document.querySelector('#dTabs [data-r="bm1118"].on'), stat: document.querySelector('#dStat').textContent }; });
          sInfo.a = a;
          if (a.st !== 'shadow' || a.cards !== 24 || a.ok !== 1 || !a.btn || !a.tab || !/물의 주인 1\/24/.test(a.stat)) sBad.push('수첩 ' + JSON.stringify(a));
          else if (a.btn[3] > vp.height || a.btn[3] - a.btn[1] < 44) sBad.push('그림자 보기 버튼 ' + JSON.stringify(a.btn));
          const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
          if (sv0 && sv1) { const j0 = JSON.parse(sv0), j1 = JSON.parse(sv1); if (JSON.stringify(j0.trk && j0.trk.bs1117) !== JSON.stringify(j1.trk && j1.trk.bs1117) || j0.coins !== j1.coins) sBad.push('탭 열었는데 저장 바뀜'); }
          if (a.btn) {
            await page.click('[data-bm1118go]');
            await page.waitForFunction(() => !document.querySelector('#dex.on'), null, { timeout: 8000 }).catch(() => {});
            const b = await P(() => ({ dex: !!document.querySelector('#dex.on'), go: __dbg.BM1118.n.go, bgo: __dbg.BS1117.n.go }));
            sInfo.b = b;
            if (b.dex || b.go !== 1 || b.bgo < 1) sBad.push('그림자 보기 ' + JSON.stringify(b));
          }
        } else {
          await closeAll(); await P(() => __dbg.openBm1118());
          await page.waitForFunction(() => !!document.querySelector('#dex.on .bmIntro'), null, { timeout: 15000 }).catch(() => {});
          const a = await P(() => ({ st: __dbg.bmState1118().st, cards: document.querySelectorAll('.bmC1118').length, ok: document.querySelectorAll('.bmC1118.ok').length, td: document.querySelectorAll('.bmC1118.td').length, btn: !!document.querySelector('[data-bm1118go]'), sw: document.querySelector('#dGrid').scrollWidth, cw: document.querySelector('#dGrid').clientWidth }));
          sInfo.a = a;
          if (a.st !== 'done' || a.cards !== 24 || a.ok !== 2 || a.td !== 1 || a.btn || a.sw > a.cw + 1) sBad.push('수첩 ' + JSON.stringify(a));
          await page.click('.bmC1118[data-bm1118="0"]');
          await page.waitForFunction(() => { const b = document.querySelector('.bmBig1118'); if (!b) return false; const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; }, null, { timeout: 8000, polling: 200 }).catch(() => {});
          const c = await P(() => { const b = document.querySelector('.bmBig1118'), r = b && b.getBoundingClientRect(); return { t: b && b.innerText.replace(/\n/g, ' '), r: r && [r.left, r.top, r.right, r.bottom].map(Math.round) }; });
          sInfo.c = c.r;
          if (!c.t || !/잉어/.test(c.t) || !/1\.02m/.test(c.t) || !/2번 낚음/.test(c.t) || !/처음 12월 1일/.test(c.t)) sBad.push('크게 보기 ' + JSON.stringify(c));
          else if (c.r[1] < 0 || c.r[3] > vp.height + 1 || c.r[0] < 0 || c.r[2] > vp.width) sBad.push('크게 보기 화면 밖 ' + JSON.stringify(c.r));
          await page.click('.bmC1118[data-bm1118="1"]');
          const d = await P(() => { const b = document.querySelector('.bmBig1118'); return b && b.innerText.replace(/\n/g, ' '); });
          if (!d || !/피라루쿠/.test(d) || /처음/.test(d)) sBad.push('옛 기록 크게 보기 ' + d);
          await page.click('.bmBig1118 [data-bmx1118]');
          const e2 = await P(() => !!document.querySelector('.bmBig1118'));
          if (e2) sBad.push('닫기 안 됨');
        }
        const er = await P(() => __dbg.BM1118.err || __dbg.BS1117.err); if (er) sBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`물의 주인 수첩 (v1.118) ${tag}: 낚은 뒤 도감 탭·24곳 카드·처음 낚은 날 유지·길잡이, ${vp.width > vp.height ? '그림자 있으면 그림자 보기 → 도감 닫고 그림자 쪽·탭 열어도 저장 그대로' : '크게 보기(기록·처음 날)·화면 안·가로 넘침 없음·닫기'}`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }

  if (!QUICK && (!PART || PART === 13)) {
    // v1.119 힘겨루기 난이도: 땅 친구 ★4·★5(희귀 변이 포함)는 바늘 속도·초록 칸을 ★3+(★-3)×0.7 기준으로, 하트 4개(빗나감 3번은 계속, 4번째에 놓침), 안내 '하트를 하나 더'.
    // ★1~3은 그대로(★3 속도 1.46·칸 0.215·하트 3), 3번 맞히면 이김. 물속 릴 감기(v1.117 ★4 → 3.35·12초)는 그대로. 하트 줄이 카드 안(800×360·360×640).
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        await P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        const r = await P(() => {
          const D = __dbg, M = D.MG1119, H = () => document.querySelector('#mgHits').textContent, msg = () => document.querySelector('#mgMsg').textContent, hearts = () => (H().match(/❤️/g) || []).length;
          const off = () => { M.on = false; document.querySelector('#mg').classList.remove('on', 'bs1117'); };
          const rc = s => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); };
          const o = {};
          const S5 = D.SPECIES.find(s => s.mode !== 'swim' && s.tier === 5);
          D.startMG1119({ sp: S5, rare: false, gone: true }, 'swing');
          o.t5 = { water: M.water, spd: +M.spd.toFixed(3), zw: +M.zw.toFixed(3), hearts: hearts(), msg: /하트를 하나 더/.test(msg()), card: rc('#mg .card'), hits: rc('#mgHits'), vw: innerWidth, vh: innerHeight };
          const ms = [];
          for (let i = 0; i < 4; i++) { M.lock = 0; M.x = M.zc > 0.5 ? 0.02 : 0.98; D.mgTap1119(); ms.push(M.on); }
          o.miss = ms; off();
          const S3 = D.SPECIES.find(s => s.mode !== 'swim' && s.tier === 3);
          D.startMG1119({ sp: S3, rare: false, gone: true }, 'swing');
          o.t3 = { spd: +M.spd.toFixed(3), zw: +M.zw.toFixed(3), hearts: hearts(), msg: /하트를 하나 더/.test(msg()) };
          const m3 = []; for (let i = 0; i < 3; i++) { M.lock = 0; M.x = M.zc > 0.5 ? 0.02 : 0.98; D.mgTap1119(); m3.push(M.on); } o.miss3 = m3; off();
          const S1 = D.SPECIES.find(s => s.mode !== 'swim' && s.tier === 1);
          D.startMG1119({ sp: S1, rare: true, gone: true }, 'swing');
          o.r1 = Object.assign({ hearts: hearts() }, D.MGL1119.last);
          for (let i = 0; i < 3; i++) { M.lock = 0; M.x = M.zc; D.mgTap1119(); }
          o.win = { on: M.on, hits: M.hits }; off();
          const SW = D.SPECIES.find(s => s.mode === 'swim' && s.model === 'fish' && s.tier === 4);
          D.startMG1119({ sp: SW, rare: false, gone: true }, 'scoop');
          o.w4 = { water: M.water, t: +M.tier.toFixed(2), time: M.time, miss: M.miss }; off();
          o.err = D.MGL1119.err || null;
          return o;
        });
        sInfo.t5 = { spd: r.t5.spd, zw: r.t5.zw, hearts: r.t5.hearts }; sInfo.t3 = r.t3; sInfo.r1 = r.r1; sInfo.w4 = r.w4;
        if (r.t5.water || Math.abs(r.t5.spd - 1.768) > 0.005 || Math.abs(r.t5.zw - 0.166) > 0.005 || r.t5.hearts !== 4 || !r.t5.msg) sBad.push('★5 ' + JSON.stringify(r.t5));
        const c = r.t5.card, h = r.t5.hits;
        if (h[0] < c[0] || h[2] > c[2] || c[0] < 0 || c[2] > r.t5.vw || c[1] < 0 || c[3] > r.t5.vh) sBad.push('하트 줄·카드 화면 밖 ' + JSON.stringify(r.t5));
        if (r.miss.join() !== 'true,true,true,false') sBad.push('★5 빗나감 ' + r.miss.join());
        if (Math.abs(r.t3.spd - 1.46) > 0.005 || Math.abs(r.t3.zw - 0.215) > 0.005 || r.t3.hearts !== 3 || r.t3.msg) sBad.push('★3 바뀜 ' + JSON.stringify(r.t3));
        if (r.miss3.join() !== 'true,true,false') sBad.push('★3 빗나감 ' + r.miss3.join());
        if (r.r1.t0 !== 4 || r.r1.te !== 3.7 || r.r1.lives !== 4 || r.r1.hearts !== 4) sBad.push('희귀 변이 ' + JSON.stringify(r.r1));
        if (r.win.on || r.win.hits !== 3) sBad.push('3번 맞혀도 안 끝남 ' + JSON.stringify(r.win));
        if (!r.w4.water || Math.abs(r.w4.t - 3.35) > 0.01 || r.w4.time !== 12 || r.w4.miss !== 0) sBad.push('물속 릴 감기 ' + JSON.stringify(r.w4));
        if (r.err) sBad.push('오류 ' + r.err);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`힘겨루기 난이도 (v1.119) ${tag}: ★4·★5 바늘·칸 완화·하트 4개(빗나감 3번 계속·4번째 놓침)·안내, ★1~3 그대로, 희귀 변이 ★4 기준, 3번 맞히면 이김, 물속 릴 감기 그대로, 하트 줄 카드 안`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }

  if (!QUICK && (!PART || PART === 13)) {
    // v1.120 세로 폰 줄 정리: 가방 '채집 도구'에서 버튼 두 개(장착·강화) 줄은 버튼을 이름 아래 한 줄로(이름 칸이 7px로 눌려 한 글자씩 세로로 쌓이던 것),
    // 미션 '다음 목표'·오늘의 미션 줄은 좁은 화면(≤560)에서 보상 글을 제목 아래로(제목 칸이 71px로 눌리던 것). 버튼 누르면 그대로 동작, 다시 그려도 두 번 감싸지 않음.
    for (const vp of [{ width: 360, height: 640 }, { width: 800, height: 360 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1500); await closeAll();
        const bagAudit = () => P(() => {
          const p = document.querySelector('#bagP'), pr = p.getBoundingClientRect(), o = { rows: [] };
          for (const r of p.querySelectorAll('.bi')) { const bs = [...r.querySelectorAll('button')]; if (bs.length < 2) continue;
            const t = r.querySelector('.tx').getBoundingClientRect();
            o.rows.push({ tw: Math.round(t.width), wrap: !!r.querySelector(':scope>.gb11200'), nW: r.querySelectorAll('.gb11200').length, direct: [...r.children].filter(c => c.tagName === 'BUTTON').length,
              bIn: bs.every(b => { const x = b.getBoundingClientRect(); return x.left >= pr.left - 1 && x.right <= pr.right + 1 && x.height >= 34; }), br: bs.map(b => { const x = b.getBoundingClientRect(); return [x.left, x.right, x.height].map(Math.round).join(':'); }).join(' ') + ' p' + Math.round(pr.left) + ':' + Math.round(pr.right), below: bs.every(b => b.getBoundingClientRect().top >= t.top + 18) }); }
          o.geq = !!p.querySelector('.gb11200 [data-geq]'); return o; });
        await P(() => document.querySelector('#bBag').click()); await sleep(700);
        const b1 = await bagAudit();
        await P(() => { document.querySelector('#bagP').classList.remove('open'); document.querySelector('#bBag').click(); }); await sleep(700);
        const b2 = await bagAudit(); sInfo.bag = b2.rows;
        if (!b1.rows.length) sBad.push('버튼 두 개 줄 없음(새총이 없나?)');
        for (const r of [...b1.rows, ...b2.rows]) { if (!r.wrap || r.nW !== 1 || r.direct || !r.bIn || !r.below || r.tw < 150) sBad.push('가방 줄 ' + JSON.stringify(r)); }
        const eq = await P(() => { const b = document.querySelector('#bagP .gb11200 [data-geq]:not([disabled])'); if (!b) return { skip: 1 }; const k = b.dataset.geq; b.click(); return { k, eq: window.__dbg.save.home.gad.eq }; });
        sInfo.eq = eq; if (!eq.skip && eq.eq !== eq.k) sBad.push('장착 버튼 동작 안 함 ' + JSON.stringify(eq));
        await closeAll(); await sleep(300);
        await P(() => document.querySelector('#bQuest').click()); await sleep(900);
        const q = await P(() => { const narrow = innerWidth <= 560, o = { n: 0, bad: [] };
          for (const r of document.querySelectorAll('#quest .qi')) { const ch = [...r.children]; const qt = ch.find(c => c.classList.contains('qt')), rw = ch.find(c => c.classList.contains('rw')), bt = ch.find(c => c.tagName === 'BUTTON');
            if (!qt || !rw || !bt || ch.length !== 3) continue; o.n++;
            const a = qt.getBoundingClientRect(), w = rw.getBoundingClientRect(), b = bt.getBoundingClientRect(), R = r.getBoundingClientRect();
            if (!r.classList.contains('qw11200')) o.bad.push('표시 없음');
            if (narrow && (w.top < a.bottom - 2 || a.width < 180)) o.bad.push('좁은 화면 보상 위치 ' + Math.round(a.width) + ' ' + (qt.innerText || '').slice(0, 10));
            if (!narrow && Math.abs((w.top + w.bottom) / 2 - (b.top + b.bottom) / 2) > 24) o.bad.push('넓은 화면 배치 바뀜');
            if (b.right > R.right + 1 || b.height < 40) o.bad.push('버튼 ' + Math.round(b.right) + '/' + Math.round(R.right)); }
          return o; });
        sInfo.qi = q.n; if (!q.n || q.bad.length) sBad.push('미션 줄 ' + q.n + ' ' + q.bad.slice(0, 3).join(', '));
        const go = await P(() => { const b = document.querySelector('#quest .qi.g1300-quiz.qw11200>button'); if (!b) return 'none'; b.click(); return 'ok'; }); await sleep(900);
        const on = await P(() => [...document.querySelectorAll('.ov.on')].map(o => o.id).join(','));
        sInfo.go = on; if (go !== 'ok' || !/dex/.test(on)) sBad.push('미션 퀴즈 버튼 ' + go + ' ' + on);
        const er = await P(() => window.__dbg.LR11200.err); if (er) sBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`세로 폰 줄 정리 (v1.120) ${tag}: 가방 도구 줄 버튼은 이름 아래 한 줄(이름 칸 150px 이상·버튼이 가방 칸 안·다시 열어도 한 번만), 장착 동작, 미션 줄 보상 글은 좁은 화면에서 제목 아래·넓은 화면은 그대로, 버튼 동작`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }
  if (!QUICK && (!PART || PART === 13)) {
    // v1.121 세로 폰 다듬기 2: 업적 창 머리 줄(좁은 화면에서 자랑 카드 버튼을 다음 줄로 — 가운데 글이 44px로 눌려 다섯 줄로 쌓이던 것),
    // 장비점 탈것 강화 버튼 줄을 탈것 줄 아래 전체 폭으로(이름 칸 안에 갇혀 버튼 글이 삐져나오던 것), 설정 버튼 묶음 줄은 좁은 화면에서 글 위·버튼 아래(쉬는 시간 알림 글이 25px).
    for (const vp of [{ width: 360, height: 640 }, { width: 800, height: 360 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1500); await closeAll();
        const narrow = vp.width <= 560;
        // 업적 머리 줄
        await P(() => { document.querySelector('#bMenu')?.click(); document.querySelector('#bAch')?.click(); });
        await page.waitForFunction(() => !!document.querySelector('#achO.on #achTop .achsum'), null, { timeout: 8000 });
        const ach = await P(() => { const s = document.querySelector('#achTop .achsum'), sp = s.querySelector('span'), bt = s.querySelector('button'); const a = sp.getBoundingClientRect(), b = bt.getBoundingClientRect(), r = s.getBoundingClientRect();
          return { mk: s.classList.contains('as11210'), sw: Math.round(a.width), sh: Math.round(a.height), bRight: Math.round(b.right), sRight: Math.round(r.right), bBelow: b.top >= a.bottom - 2 }; });
        sInfo.ach = ach;
        if (!ach.mk || ach.sw < 110 || ach.sh > 48 || ach.bRight > ach.sRight + 1 || (narrow && !ach.bBelow) || (!narrow && ach.bBelow)) sBad.push('업적 머리 ' + JSON.stringify(ach));
        await P(() => document.querySelector('#bCard2')?.click()); await sleep(800);
        const card = await P(() => !!document.querySelector('#cardO.on')); if (!card) sBad.push('자랑 카드 버튼 동작 안 함');
        await closeAll(); await sleep(300);
        // 장비점 탈것
        await P(() => { window.__dbg.save.coins = Math.max(window.__dbg.save.coins, 5000); document.querySelector('#bMenu')?.click(); document.querySelector('#bShop')?.click(); }); await sleep(800);
        await P(() => document.querySelector('#sTabs button[data-t=veh]')?.click());
        await page.waitForFunction(() => document.querySelectorAll('#sBody .gi>.vst.vs11210').length > 0, null, { timeout: 8000 }).catch(() => {});
        const veh = await P(() => { const o = { n: 0, inTx: document.querySelectorAll('#sBody .tx>.vst').length, bad: [] };
          for (const gi of document.querySelectorAll('#sBody .gi')) { const v = gi.querySelector(':scope>.vst'); if (!v) continue; o.n++; const G = gi.getBoundingClientRect(), t = gi.querySelector('.tx').getBoundingClientRect();
            for (const b of v.querySelectorAll('button')) { const x = b.getBoundingClientRect(); if (x.left < G.left - 1 || x.right > G.right + 1 || b.scrollWidth > b.clientWidth + 1 || x.height < 40 || x.top < t.bottom - 2) o.bad.push((b.innerText || '').slice(0, 10) + ' ' + [x.left, x.right, x.top, b.scrollWidth, b.clientWidth].map(Math.round).join(':') + ' g' + Math.round(G.left) + ':' + Math.round(G.right)); } }
          return o; });
        sInfo.veh = { n: veh.n, inTx: veh.inTx };
        if (!veh.n || veh.inTx || veh.bad.length) sBad.push('탈것 줄 ' + veh.n + ' ' + veh.inTx + ' ' + veh.bad.slice(0, 2).join(', '));
        const up = await P(() => { const b = document.querySelector('#sBody .gi>.vst button[data-vup]:not([disabled])'); if (!b) return { none: 1 }; const [id, k] = b.dataset.vup.split(':'); const s = window.__dbg.save, l0 = s.veh.own[id][k]; b.click(); return { l0, l1: s.veh.own[id][k], again: document.querySelectorAll('#sBody .gi .vst').length === document.querySelectorAll('#sBody .gi>.vst.vs11210').length }; });
        await sleep(300);
        const up2 = await P(() => ({ inTx: document.querySelectorAll('#sBody .tx>.vst').length, wrapped: document.querySelectorAll('#sBody .gi>.vst.vs11210').length }));
        sInfo.up = up; if (up.none || up.l1 !== up.l0 + 1 || up2.inTx || !up2.wrapped) sBad.push('강화 버튼 ' + JSON.stringify(up) + JSON.stringify(up2));
        await closeAll(); await sleep(300);
        // 설정 버튼 묶음 줄
        await P(() => { document.querySelector('#bMenu')?.click(); document.querySelector('#bSet')?.click(); }); await sleep(800);
        const set = await P(() => [...document.querySelectorAll('.srow')].filter(r => r.querySelector(':scope>.seg') && r.offsetParent).map(r => { const s = r.querySelector(':scope>span'), g = r.querySelector(':scope>.seg'); const a = s.getBoundingClientRect(), b = g.getBoundingClientRect(), R = r.getBoundingClientRect();
          return { t: (s.innerText || '').split('\n')[0], sw: Math.round(a.width), below: b.top >= a.bottom - 2, in: b.right <= R.right + 1, bmin: Math.min(...[...g.children].map(x => Math.round(x.getBoundingClientRect().width))) }; }));
        sInfo.set = set.map(s => s.t + ':' + s.sw);
        const rest = set.find(s => /쉬는 시간/.test(s.t));
        if (!rest) sBad.push('쉬는 시간 알림 줄 없음');
        for (const s of set) { if (s.sw < 70 || !s.in || s.bmin < 40 || (narrow && !s.below)) sBad.push('설정 줄 ' + JSON.stringify(s)); }
        const rb = await P(() => { const g = document.querySelector('#rest118'), b = g.querySelector('button[data-v="30"]'); b.click(); return g.querySelector('button.on')?.dataset.v; });
        if (rb !== '30') sBad.push('쉬는 시간 버튼 ' + rb);
        const er = await P(() => window.__dbg.LR11210.err); if (er) sBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`세로 폰 다듬기 2 (v1.121) ${tag}: 업적 머리 글 칸 110px+·좁은 화면은 자랑 카드 버튼 아래 줄, 탈것 강화 버튼은 탈것 줄 아래(버튼 글 안 잘림·누르면 Lv+1·다시 그려도 그대로), 설정 버튼 묶음 줄은 좁은 화면에서 글 위·버튼 아래(쉬는 시간 30분 누르기)`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }

  if (!QUICK && (!PART || PART === 13)) {
    // v1.122 세로 폰 다듬기 3: 잡았다 카드 버튼 줄을 세로 화면에서 카드 아래에 붙여 항상 보이게(360×640에서 반쯤·전부 가려지던 것),
    // 채집통 꾸미기 창 폭이 화면 양쪽 여백 안으로(오른쪽 끝이 화면에 붙던 것), 한살이 알 고르기 이름이 낱말 중간에서 안 꺾이게.
    for (const vp of [{ width: 360, height: 640 }, { width: 800, height: 360 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1500); await closeAll();
        const narrow = vp.width <= 560;
        // 잡았다 카드(처음 발견·희귀한 색·대물 — 글이 가장 긴 경우)
        const sp = await P(() => { const S = window.__dbg.SPECIES; const s = S.find(x => x.rare && x.rare.name && x.tier <= 3) || window.__dbg.SPI.strider; delete window.__dbg.save.dex[s.id]; window.__dbg.openCatch({ sp: s, size: s.max, rare: !!s.rare }); return s.id; });
        await page.waitForFunction(() => document.querySelector('#catch.on') && document.querySelector('#catch .card').scrollHeight > 0, null, { timeout: 8000 });
        await sleep(600);
        const cat = await P(() => { const c = document.querySelector('#catch .card'), k = document.getElementById('bKeep'), row = k.closest('.row2'), A = c.getBoundingClientRect(), B = k.getBoundingClientRect();
          const x = (B.left + B.right) / 2, y = (B.top + B.bottom) / 2, h = document.elementFromPoint(x, y);
          return { pos: getComputedStyle(row).position, seen: B.top >= A.top - 1 && B.bottom <= A.bottom + 1, hit: !!h && (h === k || k.contains(h)), scroll: c.scrollHeight > c.clientHeight + 2 }; });
        sInfo.cat = Object.assign({ sp }, cat);
        if (!cat.seen || !cat.hit || (narrow && cat.pos !== 'sticky') || (!narrow && cat.pos === 'sticky')) sBad.push('잡았다 카드 버튼 ' + JSON.stringify(cat));
        if (narrow) {
          const end = await P(() => { const c = document.querySelector('#catch .card'); c.scrollTop = c.scrollHeight; return 1; });
          await sleep(300);
          const e2 = await P(() => { const c = document.querySelector('#catch .card'), k = document.getElementById('bKeep'), row = k.closest('.row2'), t = document.getElementById('cTags'), f = document.getElementById('cFact'), A = c.getBoundingClientRect(), B = k.getBoundingClientRect(), R = row.getBoundingClientRect();
            const last = [t, f].filter(e => e && e.offsetParent && e.getBoundingClientRect().height > 0).map(e => Math.round(e.getBoundingClientRect().bottom));
            return { seen: B.bottom <= A.bottom + 1, rowTop: Math.round(R.top), last }; });
          sInfo.end = e2; if (!e2.seen || e2.last.some(b => b > e2.rowTop + 1)) sBad.push('끝까지 밀었을 때 ' + JSON.stringify(e2));
          await P(() => { document.querySelector('#catch .card').scrollTop = 0; });
        }
        await P(() => document.getElementById('bFree').click()); await sleep(900);
        const closed = await P(() => !document.querySelector('#catch.on')); if (!closed) sBad.push('놓아주기 눌러도 안 닫힘');
        await closeAll(); await sleep(300);
        // 채집통 꾸미기 창 폭
        await P(() => { window.__dbg.openPets(); document.querySelector('#bDeco').click(); });
        await page.waitForFunction(() => !!document.querySelector('#deco.on'), null, { timeout: 8000 });
        await sleep(400);
        const dc = await P(() => { const b = document.querySelector('#deco .card').getBoundingClientRect(); return { l: Math.round(b.left), r: Math.round(innerWidth - b.right) }; });
        sInfo.deco = dc; if (dc.l < 10 || dc.r < 10 || Math.abs(dc.l - dc.r) > 2) sBad.push('꾸미기 창 여백 ' + JSON.stringify(dc));
        await closeAll(); await sleep(300);
        // 한살이 알 고르기
        await P(() => window.__dbg.openLc());
        await page.waitForFunction(() => document.querySelectorAll('#lcO.on button[data-lc]').length > 0, null, { timeout: 8000 });
        await sleep(400);
        const lc = await P(() => [...document.querySelectorAll('#lcO button[data-lc]')].filter(b => b.offsetParent).map(b => { const s = b.querySelector('span'), tn = s && [...s.childNodes].find(n => n.nodeType === 3); if (!tn) return { id: b.dataset.lc, none: 1 }; const r = document.createRange(); r.selectNodeContents(tn); const tops = new Set([...r.getClientRects()].map(q => Math.round(q.top)));
          const B = b.getBoundingClientRect(); return { id: b.dataset.lc, t: tn.textContent.trim(), lines: tops.size, sw: Math.round(s.getBoundingClientRect().width), col: getComputedStyle(b).flexDirection, inside: s.scrollWidth <= s.clientWidth + 1 && B.width > 0 }; }));
        sInfo.lc = lc.map(x => x.t + ':' + x.lines);
        if (!lc.length) sBad.push('알 고르기 버튼 없음');
        for (const x of lc) { if (x.none || !x.inside || (narrow && (x.col !== 'column' || x.lines > (x.t.length > 7 ? 2 : 1))) || (!narrow && x.col === 'column')) sBad.push('알 이름 ' + JSON.stringify(x)); }
        const er = await P(() => window.__dbg.LR11220.err); if (er) sBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`세로 폰 다듬기 3 (v1.122) ${tag}: 잡았다 카드 '사육장에 넣기' 버튼이 처음부터 보이고 눌림(세로 화면은 카드 아래에 붙음·끝까지 밀어도 글을 안 가림, 폰 가로는 예전 배치), 놓아주기로 닫힘, 채집통 꾸미기 창 양쪽 여백 같음, 한살이 알 이름이 낱말 중간에서 안 꺾임`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }

  if (!QUICK && (!PART || PART === 13)) {
    // v1.123 세로 폰 다듬기 4: 창 위에 창이 열리면 뒤 창 ✕(앞 창에 가려 눌리지 않는 것)는 숨겨서 ✕가 하나만 보이게,
    // 앞 창을 닫으면 뒤 창 ✕가 다시 보이고 눌림. 문제 알리기 버튼 글이 세로 폰에서 한 줄.
    for (const vp of [{ width: 360, height: 640 }, { width: 800, height: 360 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1500); await closeAll(); await sleep(300);
        const xs = () => P(() => [...document.querySelectorAll('.ov.on button, #pc192.on button')].filter(b => /^\s*✕\s*$/.test(b.textContent || '') && b.offsetParent && getComputedStyle(b).visibility !== 'hidden').map(b => { const r = b.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return (b.id || b.className) + (h && (h === b || b.contains(h)) ? ':hit' : ':under'); }));
        const vis = id => P(id => { const b = document.getElementById(id); if (!b) return 'none'; const r = b.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return getComputedStyle(b).visibility + (h && (h === b || b.contains(h)) ? ':hit' : ':under'); }, id);
        // 사육장 → 친구 카드
        await P(() => { const d = window.__dbg, p = d.save.pets[0]; if (p && !p.nm) d.nmSet190(p, '콩이'); d.openPets(); const u = d.pcList192()[0]; d.pcOpen192(u && (u.uid ?? u)); });
        await page.waitForFunction(() => !!document.querySelector('#pc192.on') && getComputedStyle(document.getElementById('bPetX')).visibility === 'hidden', null, { timeout: 8000 }).catch(() => {});
        const a1 = await xs(); sInfo.card = a1;
        if (a1.length !== 1 || !/:hit$/.test(a1[0])) sBad.push('카드 위 ✕ ' + JSON.stringify(a1));
        await P(() => document.querySelector('#pc192 button.x').click());
        await page.waitForFunction(() => !document.querySelector('#pc192.on') && getComputedStyle(document.getElementById('bPetX')).visibility === 'visible', null, { timeout: 8000 }).catch(() => {});
        const p1 = await vis('bPetX'); sInfo.petX = p1; if (p1 !== 'visible:hit') sBad.push('카드 닫은 뒤 사육장 ✕ ' + p1);
        await page.click('#bPetX'); await sleep(600);
        if (await P(() => !!document.querySelector('#pets.on'))) sBad.push('사육장 ✕로 안 닫힘');
        await closeAll(); await sleep(300);
        // 설정 → 보호자 확인
        await P(() => { document.querySelector('#bSet')?.click(); window.__dbg.guardOpen1250(); });
        await page.waitForFunction(() => !!document.querySelector('#guardO.on') && !!document.querySelector('#settings.on') && getComputedStyle(document.getElementById('bSetX')).visibility === 'hidden', null, { timeout: 8000 }).catch(() => {});
        const a2 = await xs(); sInfo.guard = a2;
        if (a2.length !== 1 || !/bGuardX:hit/.test(a2[0])) sBad.push('보호자 확인 위 ✕ ' + JSON.stringify(a2));
        await P(() => document.getElementById('bGuardNo').click());
        await page.waitForFunction(() => !document.querySelector('#guardO.on') && getComputedStyle(document.getElementById('bSetX')).visibility === 'visible', null, { timeout: 8000 }).catch(() => {});
        const p2 = await vis('bSetX'); sInfo.setX = p2; if (p2 !== 'visible:hit') sBad.push('보호자 닫은 뒤 설정 ✕ ' + p2);
        await closeAll(); await sleep(300);
        // 문제 알리기 버튼 한 줄
        await P(() => window.__dbg.bugOpen());
        await page.waitForFunction(() => !!document.querySelector('#bugO.on'), null, { timeout: 8000 });
        await sleep(400);
        const bb = await P(() => [...document.querySelectorAll('#bugO .perfBtns button')].filter(b => b.offsetParent).map(b => { const r = document.createRange(); r.selectNodeContents(b); const T = [...r.getClientRects()].filter(q => q.width > 2).map(q => q.top); const f = parseFloat(getComputedStyle(b).fontSize); return { t: (b.textContent || '').trim(), one: T.length > 0 && Math.max(...T) - Math.min(...T) < f * 0.8, fit: b.scrollWidth <= b.clientWidth + 1 }; }));
        sInfo.bug = bb.map(x => x.t + (x.one ? ':1' : ':2+'));
        if (bb.length < 2 || bb.some(x => !x.one || !x.fit)) sBad.push('문제 알리기 버튼 ' + JSON.stringify(bb));
        const er = await P(() => window.__dbg.XU11230.err); if (er) sBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`세로 폰 다듬기 4 (v1.123) ${tag}: 친구 카드·보호자 확인처럼 창 위에 창이 열리면 ✕가 하나만 보이고 눌림, 앞 창을 닫으면 뒤 창 ✕가 다시 보이고 눌려 닫힘, 문제 알리기 버튼 글 한 줄`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }

  if (!QUICK && (!PART || PART === 13)) {
    // v1.124 세로 폰 다듬기 5: 창 제목이 두 줄이 되면 글자를 줄여 한 줄로(기록 백업·한살이 상자·채집통 꾸미기),
    // 나란히 있는 큰 버튼은 줄여서 한 줄이 되면 같은 크기로, 안 되면 괄호 설명을 작은 둘째 줄로(먹이 주기 (귀뚜라미)).
    for (const vp of [{ width: 360, height: 640 }, { width: 800, height: 360 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1500); await closeAll(); await sleep(300);
        const tl = sel => page.waitForFunction(sel => { const h = document.querySelector(sel); if (!h || !h.offsetParent) return false; const L = window.__dbg.ftLines11240(h); return L === 1 ? { L, f: getComputedStyle(h).fontSize, st: h.style.fontSize } : false; }, sel, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => P(sel => { const h = document.querySelector(sel); return h ? { L: window.__dbg.ftLines11240(h), f: getComputedStyle(h).fontSize, st: h.style.fontSize } : null; }, sel));
        // 기록 백업
        await P(() => document.getElementById('bCloud').click());
        await page.waitForFunction(() => !!document.querySelector('#cloudO.on'), null, { timeout: 8000 });
        const t1 = await tl('#cloudO .dh>h2'); sInfo.cloud = t1;
        if (!t1 || t1.L !== 1) sBad.push('기록 백업 제목 ' + JSON.stringify(t1));
        if (vp.width > 600 && t1 && t1.st) sBad.push('폰 가로에서 기록 백업 제목이 바뀜 ' + JSON.stringify(t1));
        if (t1 && parseFloat(t1.f) < 20) sBad.push('제목 너무 작음 ' + t1.f);
        await closeAll(); await sleep(300);
        // 한살이 상자
        await P(() => window.__dbg.openLc());
        await page.waitForFunction(() => !!document.querySelector('#lcO.on'), null, { timeout: 8000 });
        const t2 = await tl('#lcO .dh>h2'); sInfo.lc = t2;
        if (!t2 || t2.L !== 1 || parseFloat(t2.f) < 20) sBad.push('한살이 제목 ' + JSON.stringify(t2));
        await closeAll(); await sleep(300);
        // 채집통 꾸미기
        await P(() => { window.__dbg.openPets(); document.querySelector('#bDeco')?.click(); });
        await page.waitForFunction(() => !!document.querySelector('#deco.on'), null, { timeout: 8000 });
        const t3 = await tl('#deco .dh>h2'); sInfo.deco = t3;
        if (!t3 || t3.L !== 1 || parseFloat(t3.f) < 20) sBad.push('꾸미기 제목 ' + JSON.stringify(t3));
        await closeAll(); await sleep(300);
        // 사육장 먹이 주기 버튼
        await P(() => window.__dbg.openPets());
        await page.waitForFunction(() => { const b = [...document.querySelectorAll('#pets button.big')].find(b => b.offsetParent && /먹이 주기/.test(b.textContent)); return b && (b.querySelector('.ps11240') || window.__dbg.ftLines11240(b) === 1); }, null, { timeout: 8000 }).catch(() => {});
        const fb = await P(() => { const b = [...document.querySelectorAll('#pets button.big')].find(b => b.offsetParent && /먹이 주기/.test(b.textContent)); if (!b) return null; const sm = b.querySelector('.ps11240'); return { t: b.textContent, sp: !!sm, L: window.__dbg.ftLines11240(b), f: getComputedStyle(b).fontSize }; });
        sInfo.feed = fb && { sp: fb.sp, L: fb.L, f: fb.f };
        if (!fb) sBad.push('먹이 주기 버튼 없음');
        else {
          if (!/^먹이 주기 \(.+\)$/.test(fb.t)) sBad.push('먹이 주기 글이 바뀜 ' + fb.t);
          if (!fb.sp && fb.L !== 1) sBad.push('먹이 주기 버튼 글 꺾임 ' + JSON.stringify(fb));
          if (vp.width < 400 && !fb.sp) sBad.push('세로 폰 괄호 둘째 줄 아님 ' + JSON.stringify(fb));
        }
        // 클릭해도 동작 그대로(먹이 주기)
        const c0 = await P(() => [...document.querySelectorAll('#pets button.big')].map(b => b.textContent).join('|'));
        await P(() => [...document.querySelectorAll('#pets button.big')].find(b => b.offsetParent && /먹이 주기/.test(b.textContent))?.click()); await sleep(800);
        const c1 = await P(() => [...document.querySelectorAll('#pets button.big')].map(b => b.textContent).join('|'));
        sInfo.fedChanged = c0 !== c1;
        await closeAll(); await sleep(300);
        // 문제 알리기 버튼: 한 줄·같은 크기
        await P(() => window.__dbg.bugOpen());
        await page.waitForFunction(() => !!document.querySelector('#bugO.on'), null, { timeout: 8000 }); await sleep(900);
        const bb = await P(() => [...document.querySelectorAll('#bugO .perfBtns button')].filter(b => b.offsetParent).map(b => ({ t: b.textContent.trim(), L: window.__dbg.ftLines11240(b), f: parseFloat(getComputedStyle(b).fontSize) })));
        sInfo.bug = bb.map(x => x.f + ':' + x.L);
        if (bb.length < 2 || bb.some(x => x.L !== 1) || bb[0].f !== bb[1].f || bb[0].f < 15) sBad.push('문제 알리기 버튼 ' + JSON.stringify(bb));
        if (vp.width < 400 && bb[0] && bb[0].f < 16) sBad.push('세로 폰 문제 알리기 글자 작음 ' + bb[0].f);
        const er = await P(() => window.__dbg.FT11240.err); if (er) sBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`세로 폰 다듬기 5 (v1.124) ${tag}: 창 제목(기록 백업·한살이 상자·채집통 꾸미기) 한 줄, 먹이 주기 버튼은 한 줄이거나 괄호 설명이 작은 둘째 줄(글 내용 그대로), 문제 알리기 버튼 한 줄·같은 크기`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }

  if (!QUICK && (!PART || PART === 13)) {
    // v1.125 세로 폰 다듬기 6: 나란한 큰 버튼이 16px로도 두 줄이면 위아래로 쌓아 한 줄(도감 자랑 카드 저장·보내기),
    // 화면이 넓어지면 다시 나란히. 설정 '☁️ 기록 백업·불러오기' 버튼 한 줄(모든 화면).
    for (const vp of [{ width: 360, height: 640 }, { width: 800, height: 360 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1500); await closeAll(); await sleep(300);
        const cb = () => P(() => { const B = [...document.querySelectorAll('#cardBody .cardb button')]; return { st: !!document.querySelector('.cardb.bs11250'), b: B.map(b => { const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { t: b.textContent.trim(), L: window.__dbg.ftLines11240(b), f: parseFloat(getComputedStyle(b).fontSize), top: Math.round(r.top), hit: e === b || b.contains(e) }; }) }; });
        // 도감 자랑 카드
        await P(() => document.getElementById('bCard').click());
        await page.waitForFunction(() => document.querySelectorAll('#cardBody .cardb button').length === 2, null, { timeout: 20000 });
        await page.waitForFunction(() => [...document.querySelectorAll('#cardBody .cardb button')].every(b => window.__dbg.ftLines11240(b) === 1), null, { timeout: 8000 }).catch(() => {});
        const c1 = await cb(); sInfo.card = { st: c1.st, f: c1.b.map(x => x.f + ':' + x.L) };
        if (c1.b.length !== 2) sBad.push('카드 버튼 ' + c1.b.length);
        else {
          if (c1.b[0].t !== '📥 사진으로 저장' || c1.b[1].t !== '📤 친구에게 보내기') sBad.push('카드 버튼 글 바뀜 ' + c1.b.map(x => x.t));
          if (c1.b.some(x => x.L !== 1)) sBad.push('카드 버튼 글 꺾임 ' + JSON.stringify(c1));
          if (c1.b.some(x => !x.hit)) sBad.push('카드 버튼이 가려짐 ' + JSON.stringify(c1));
          if (vp.width < 400 && (!c1.st || c1.b[0].f < 20 || c1.b[1].top <= c1.b[0].top)) sBad.push('세로 폰 쌓기 아님 ' + JSON.stringify(c1));
          if (vp.width > 600 && (c1.st || c1.b[0].top !== c1.b[1].top)) sBad.push('폰 가로인데 쌓임 ' + JSON.stringify(c1));
        }
        if (vp.width < 400) { // 화면이 넓어지면 다시 나란히
          await page.setViewportSize({ width: 800, height: 360 });
          await page.waitForFunction(() => !document.querySelector('.cardb.bs11250'), null, { timeout: 8000 }).catch(() => {});
          await sleep(700); const c2 = await cb(); sInfo.wide = { st: c2.st, f: c2.b.map(x => x.f + ':' + x.L) };
          if (c2.st || c2.b.length !== 2 || c2.b[0].top !== c2.b[1].top || c2.b.some(x => x.L !== 1)) sBad.push('넓어진 뒤 나란히 아님 ' + JSON.stringify(c2));
          await page.setViewportSize(vp); await sleep(400);
        }
        await closeAll(); await sleep(300);
        // 설정 기록 백업 버튼
        await P(() => { if (!document.getElementById('bSet').offsetParent) document.getElementById('bMenu').click(); document.getElementById('bSet').click(); });
        await page.waitForFunction(() => !!document.querySelector('#settings.on'), null, { timeout: 8000 }); await sleep(500);
        const sb = await P(() => [...document.querySelectorAll('#settings .info14 button')].map(b => ({ id: b.id, L: window.__dbg.ftLines11240(b), w: Math.round(b.getBoundingClientRect().width) })));
        sInfo.set = sb.map(x => x.id.replace('bSet', '') + ':' + x.L);
        if (sb.length !== 4 || sb.some(x => x.L !== 1)) sBad.push('설정 버튼 ' + JSON.stringify(sb));
        const er = await P(() => window.__dbg.BS11250.err); if (er) sBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`세로 폰 다듬기 6 (v1.125) ${tag}: 도감 자랑 카드 저장·보내기 버튼 한 줄(세로 폰은 위아래로, 넓어지면 다시 나란히, 눌림 그대로), 설정 기록 버튼 4개 한 줄`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }

  if (!QUICK && (!PART || PART === 13)) {
    // v1.126 나무 줄기 매미 허물 찾기: 자동 점검에선 저절로 안 나옴(noAuto) → 켜면 나무에 붙음, 가까이 가면 줍기(기록·코인),
    // 날개돋이는 보기만(허물 수에 안 셈), 오늘 5개면 보너스, 길잡이·허물 찾기, 다른 지역(알프스)으로 가면 정리.
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1500); await closeAll(); await sleep(300);
        const st0 = await P(() => { const D = window.__dbg; return { noAuto: D.CS1126.noAuto, ok: D.csPlaceOk1126(), n: D.CS1126.list.length }; });
        sInfo.st0 = st0; if (!st0.noAuto || st0.n) sBad.push('자동 점검인데 저절로 나옴 ' + JSON.stringify(st0)); if (!st0.ok) sBad.push('아웃백인데 자리 안 됨');
        sInfo.stand = await P(() => window.__dbg.csStand1126(9)); if (!sInfo.stand) sBad.push('나무 옆에 못 섬'); await sleep(300);
        // 저절로 나오기(낮)
        await P(() => { const D = window.__dbg; if (D.isNight1106 && D.isNight1106()) document.getElementById('bTime')?.click(); D.CS1126.noAuto = false; D.CS1126.next = 0; });
        const auto = await page.waitForFunction(() => window.__dbg.CS1126.list.length >= 1, null, { timeout: 25000 }).then(() => true).catch(() => false);
        sInfo.auto = await P(() => window.__dbg.CS1126.list.map(s => s.k.id + ':' + s.t.kind + ':' + Math.round(Math.hypot(s.x - window.__dbg.player.x, s.z - window.__dbg.player.z))));
        if (!auto) sBad.push('저절로 안 나옴 ' + JSON.stringify(await P(() => ({ n: window.__dbg.CS1126.n, err: window.__dbg.CS1126.err }))));
        const c0 = await P(() => window.__dbg.save.coins);
        // 줍기
        const sp = await P(() => { const D = window.__dbg; D.CS1126.noAuto = true; D.csClear1126(); const s = D.csSpawn1126({ kind: 'cham', dist: 7, face: 1, h: 1.05 }); if (!s) return null; const p = D.player, dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz); p.x = s.x + dx / d * 2.3; p.z = s.z + dz / d * 2.3; D.csAim1126(s); return { k: s.t.kind, y: +(s.y - s.t.y).toFixed(2) }; });
        if (!sp) sBad.push('허물 안 붙음');
        else {
          sInfo.sp = sp;
          const lab = await page.waitForFunction(() => window.__dbg.CS1126.lab, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
          sInfo.lab = lab && lab.t; if (!lab || !/나무 줄기에 뭔가/.test(lab.t)) sBad.push('이름표 ' + JSON.stringify(lab));
          const sc = await P(() => { const s = window.__dbg.CS1126.list[0]; return window.__dbg.csScr1126(s); }); if (!sc || sc.y < vp.height * 0.4 || sc.y > vp.height * 0.95) sBad.push('허물이 화면 가운데 아래에 안 보임 ' + JSON.stringify(sc));
          await P(() => { const D = window.__dbg, s = D.CS1126.list[0], p = D.player, dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz); p.x = s.x + dx / d * 1.2; p.z = s.z + dz / d * 1.2; });
          const got = await page.waitForFunction(() => { const r = window.__dbg.save.trk.cs1126; return r && r.N === 1 && r.k.cham ? r : null; }, null, { timeout: 10000 }).then(h => h.jsonValue()).catch(() => null);
          if (!got) sBad.push('줍기 안 됨 ' + JSON.stringify(await P(() => ({ r: window.__dbg.save.trk.cs1126, n: window.__dbg.CS1126.n }))));
          const c1 = await P(() => window.__dbg.save.coins); sInfo.coin = c1 - c0; if (c1 - c0 < 10) sBad.push('새 허물 코인 ' + (c1 - c0));
          if (await P(() => window.__dbg.CS1126.list.length)) sBad.push('주운 허물이 남음');
          // 날개돋이: 보기만, 허물 수에 안 셈
          await P(() => { const D = window.__dbg, s = D.csSpawn1126({ kind: 'emerge', dist: 6, face: 1, h: 1.1, force: 1 }); const p = D.player, dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz); p.x = s.x + dx / d * 2.0; p.z = s.z + dz / d * 2.0; D.csAim1126(s); });
          const em = await page.waitForFunction(() => { const r = window.__dbg.save.trk.cs1126; return r && r.k.emerge ? r : null; }, null, { timeout: 10000 }).then(h => h.jsonValue()).catch(() => null);
          if (!em || em.N !== 1 || em.n !== 1) sBad.push('날개돋이 ' + JSON.stringify(em));
          if ((await P(() => window.__dbg.CS1126.list.filter(s => s.k.rare).length)) !== 1) sBad.push('날개돋이가 떼어짐');
          // 오늘 5개 보너스
          await P(() => { const D = window.__dbg; D.save.trk.cs1126.n = 4; D.csClear1126(); const s = D.csSpawn1126({ kind: 'ae', dist: 7, face: 1, force: 1 }); const p = D.player, dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz); p.x = s.x + dx / d * 1.2; p.z = s.z + dz / d * 1.2; });
          const bo = await page.waitForFunction(() => { const r = window.__dbg.save.trk.cs1126; return r && r.b ? { r, last: window.__dbg.CS1126.last } : null; }, null, { timeout: 10000 }).then(h => h.jsonValue()).catch(() => null);
          sInfo.bonus = bo && bo.last; if (!bo || !/완료/.test(bo.last) || bo.r.n !== 5 || Object.keys(bo.r.k).length !== 3) sBad.push('오늘 보너스 ' + JSON.stringify(bo));
          // 길잡이(보너스 받은 날은 안 나옴 → 날짜 지우고)
          await P(() => { const D = window.__dbg; D.save.trk.cs1126.b = ''; D.csSpawn1126({ kind: 'mal', dist: 14, force: 1 }); });
          const g = await P(() => window.__dbg.goals1126().filter(x => x.k === 'cs1126').map(x => x.t + '|' + x.btn)); sInfo.goal = g;
          if (g.length !== 1 || !/허물 찾기/.test(g[0])) sBad.push('길잡이 ' + JSON.stringify(g));
          const yaw = await P(() => { const D = window.__dbg; D.player.yaw += 2; const y0 = D.player.yaw; D.goGo1126('cs1126'); return Math.abs(D.player.yaw - y0); }); if (yaw < 0.01) sBad.push('허물 찾기가 방향을 안 바꿈');
        }
        if (vp.width > 600) { // 다른 지역(알프스)으로 가면 정리
          await P(() => window.__dbg.travel('alps'));
          const cl = await page.waitForFunction(() => !window.__dbg.csPlaceOk1126() && window.__dbg.CS1126.list.length === 0, null, { timeout: 40000 }).then(() => true).catch(() => false);
          if (!cl) sBad.push('알프스로 갔는데 남음 ' + JSON.stringify(await P(() => ({ ok: window.__dbg.csPlaceOk1126(), n: window.__dbg.CS1126.list.length }))));
        }
        const er = await P(() => window.__dbg.CS1126.err); if (er) sBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`매미 허물 찾기 (v1.126) ${tag}: 자동 점검에선 안 나오고 켜면 나무 줄기에 붙음, 이름표·가까이 가면 줍기(기록·🪙10), 날개돋이는 보기만, 오늘 5개 보너스, 길잡이 허물 찾기, 알프스에선 정리`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }

  if (!QUICK && (!PART || PART === 13)) {
    // v1.127 허물 상자: 허물을 모은 뒤 도감 '🐛 허물' 탭(4칸: 허물 3가지 + 날개돋이), 처음 모은 날 f·모은 수 c는 새로 모을 때만(옛 기록은 칸만 비움),
    // 근처 안 주운 허물이 있으면 '허물 찾기' → 도감 닫고 그쪽 보기(800×360), 카드 누르면 크게 보기(크기·모은 수·처음 날)·화면 안·가로 넘침 없음(360×640), 길잡이 '허물 상자', 탭 열어도 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1500); await closeAll();
        await P(() => window.__dbg.csStand1126(9)); await sleep(300);
        await P(() => { const D = window.__dbg; if (D.isNight1106 && D.isNight1106()) document.getElementById('bTime')?.click(); D.CS1126.noAuto = true; D.csClear1126(); });
        await P(() => window.__dbg.goGo1127('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => ({ dex: !!document.querySelector('#dex.on'), tab: !!document.querySelector('#dTabs [data-r="cs1127"]') })); await P(() => window.__dbg.closeDex1127()); await closeAll();
        if (!t0.dex || t0.tab) sBad.push('처음 ' + JSON.stringify(t0));
        // 옛 기록(참매미, 날짜·수 없음) + 말매미 줍기
        const sp = await P(() => { const D = window.__dbg; D.save.trk.cs1126 = { k: { cham: 1 }, N: 3, d: '2026-12-01', n: 3 }; const s = D.csSpawn1126({ kind: 'mal', dist: 7, face: 1, h: 1.05 }); if (!s) return null; const p = D.player, dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz); p.x = s.x + dx / d * 1.2; p.z = s.z + dz / d * 1.2; return 1; });
        if (!sp) sBad.push('허물 안 붙음');
        const r1 = await page.waitForFunction(() => { const r = window.__dbg.save.trk.cs1126; return r && r.k.mal ? JSON.parse(JSON.stringify(r)) : null; }, null, { timeout: 10000 }).then(h => h.jsonValue()).catch(() => null);
        sInfo.r1 = r1;
        if (!r1 || !/^\d{4}-\d{2}-\d{2}$/.test((r1.f || {}).mal || '') || (r1.c || {}).mal !== 1 || (r1.f || {}).cham || (r1.c || {}).cham || r1.N !== 4) sBad.push('기록 ' + JSON.stringify(r1));
        const goal = await P(() => window.__dbg.goals1127().filter(x => x.k === 'csbox1127').map(x => x.t + '|' + x.go)); sInfo.goal = goal;
        if (goal.length !== 1 || !/허물 상자 2\/4/.test(goal[0])) sBad.push('길잡이 ' + JSON.stringify(goal));
        if (vp.width > vp.height) await P(() => { window.__dbg.csSpawn1126({ kind: 'ae', dist: 10, force: 1 }); });
        await closeAll(); await P(() => window.__dbg.goGo1127('dex:cs1127'));
        await page.waitForFunction(() => !!document.querySelector('#dex.on .cbIntro'), null, { timeout: 15000 }).catch(() => {});
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        const a = await P(() => { const rc = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
          return { cards: document.querySelectorAll('.cbC1127').length, ok: document.querySelectorAll('.cbC1127.ok').length, btn: rc(document.querySelector('[data-cb1127go]')), tab: !!document.querySelector('#dTabs [data-r="cs1127"].on'), stat: document.querySelector('#dStat').textContent, sw: document.querySelector('#dGrid').scrollWidth, cw: document.querySelector('#dGrid').clientWidth }; });
        sInfo.a = a;
        if (a.cards !== 4 || a.ok !== 2 || !a.tab || !/허물 2\/4/.test(a.stat) || a.sw > a.cw + 1) sBad.push('상자 ' + JSON.stringify(a));
        if (vp.width > vp.height) {
          if (!a.btn || a.btn[3] > vp.height || a.btn[3] - a.btn[1] < 44) sBad.push('허물 찾기 버튼 ' + JSON.stringify(a.btn));
          else {
            const y0 = await P(() => { window.__dbg.player.yaw += 2; return window.__dbg.player.yaw; });
            await page.click('[data-cb1127go]');
            await page.waitForFunction(() => !document.querySelector('#dex.on'), null, { timeout: 8000 }).catch(() => {});
            const b = await P(y0 => ({ dex: !!document.querySelector('#dex.on'), go: window.__dbg.CB1127.n.go, dy: Math.abs(window.__dbg.player.yaw - y0) }), y0);
            sInfo.b = b; if (b.dex || b.go !== 1 || b.dy < 0.01) sBad.push('허물 찾기 ' + JSON.stringify(b));
          }
        } else {
          if (a.btn) sBad.push('근처 허물 없는데 버튼');
          await page.click('.cbC1127[data-cb1127="1"]');
          await page.waitForFunction(() => { const b = document.querySelector('.cbBig1127'); if (!b) return false; const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; }, null, { timeout: 8000, polling: 200 }).catch(() => {});
          const c = await P(() => { const b = document.querySelector('.cbBig1127'), r = b && b.getBoundingClientRect(); return { t: b && b.innerText.replace(/\n/g, ' '), r: r && [r.left, r.top, r.right, r.bottom].map(Math.round) }; });
          sInfo.c = c.r;
          if (!c.t || !/말매미 허물/.test(c.t) || !/모은 수 1개/.test(c.t) || !/처음 모은 날/.test(c.t) || !/가장 커요/.test(c.t)) sBad.push('크게 보기 ' + JSON.stringify(c));
          else if (c.r[1] < 0 || c.r[3] > vp.height + 1 || c.r[0] < 0 || c.r[2] > vp.width) sBad.push('크게 보기 화면 밖 ' + JSON.stringify(c.r));
          await page.click('.cbC1127[data-cb1127="0"]');
          const d = await P(() => { const b = document.querySelector('.cbBig1127'); return b && b.innerText.replace(/\n/g, ' '); });
          if (!d || !/참매미 허물/.test(d) || /처음|모은 수/.test(d)) sBad.push('옛 기록 크게 보기 ' + d);
          await page.click('.cbBig1127 [data-cbx1127]');
          if (await P(() => !!document.querySelector('.cbBig1127'))) sBad.push('닫기 안 됨');
          const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
          if (sv0 && sv1) { const j0 = JSON.parse(sv0), j1 = JSON.parse(sv1); if (JSON.stringify(j0.trk && j0.trk.cs1126) !== JSON.stringify(j1.trk && j1.trk.cs1126) || j0.coins !== j1.coins) sBad.push('탭 열었는데 저장 바뀜'); }
        }
        const er = await P(() => window.__dbg.CB1127.err || window.__dbg.CS1126.err); if (er) sBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`허물 상자 (v1.127) ${tag}: 모은 뒤 도감 탭·4칸·처음 모은 날·모은 수(옛 기록은 비움)·길잡이, ${vp.width > vp.height ? '근처 허물 있으면 허물 찾기 → 도감 닫고 그쪽 보기' : '크게 보기(크기·모은 수·처음 날)·화면 안·가로 넘침 없음·닫기·탭 열어도 저장 그대로'}`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }
  if (!QUICK && (!PART || PART === 14)) {
    // v1.128 매미 소리 따라 허물 찾기: 자동 점검에선 저절로 안 울고(noAuto), 멀리(12~45m) 허물 쪽에서 울면 말풍선(앞이면 나무 위·옆이면 화면 옆 ◀/▶·뒤면 '뒤에서'),
    // 버튼과 안 겹침, 가까운(12m 안) 허물·날개돋이는 안 울음, 소리를 들은 허물을 주우면 sf+1(처음 🪙20), 저절로 울기(force), 허물 상자 한 줄
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1500); await closeAll();
        await P(() => window.__dbg.csStand1126(9)); await sleep(300);
        await P(() => { const D = window.__dbg; if (D.isNight1106 && D.isNight1106()) document.getElementById('bTime')?.click(); D.CS1126.noAuto = true; D.csClear1126(); });
        const sp = await P(() => { const D = window.__dbg; const s = D.csSpawn1126({ kind: 'cham', dist: 25, face: 1, force: 1, min: 14 }); if (!s) return null; D.player.yaw = Math.atan2(-(s.x - D.player.x), -(s.z - D.player.z)); D.player.pitch = 0.05; D.SG1128.next = 0; return Math.round(Math.hypot(s.x - D.player.x, s.z - D.player.z)); });
        sInfo.d = sp; if (!sp || sp < 12) sBad.push('허물이 멀리 안 붙음 ' + sp);
        await sleep(2500);
        if (await P(() => window.__dbg.SG1128.n.song)) sBad.push('자동 점검인데 저절로 울음');
        const vis = () => P(() => { const el = document.querySelector('#sg1128'), r = el.getBoundingClientRect(), v = window.__dbg.SG1128.vis; if (!v || !el.classList.contains('on')) return null;
          let hit = null; for (const b of document.querySelectorAll('button,[role=button]')) { if (b.closest('.ov')) continue; const br = b.getBoundingClientRect(); if (br.width < 2 || br.height < 2) continue; const cs = getComputedStyle(b); if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.display === 'none' || cs.pointerEvents === 'none') continue; if (r.left < br.right && br.left < r.right && r.top < br.bottom && br.top < r.bottom) hit = b.id || b.className; }
          return { mode: v.mode, t: v.t, r: [r.left, r.top, r.right, r.bottom].map(Math.round), hit, inV: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; });
        // 앞쪽: 나무 위 말풍선
        // 알림(곤충 주간 축제 등)이 떠 있으면 가운데 자리가 다 막혀 말풍선이 숨을 수 있어요 → 알림을 닫고 최대 3번 다시 울려요
        let c1 = null, v1 = null;
        for (let k = 0; k < 3 && !(v1 && v1.mode === 'in'); k++) {
          c1 = await P(() => { document.querySelector('#toast')?.classList.remove('on'); const D = window.__dbg; D.SG1128.cue = null; D.SG1128.obsT = 0; return D.sgCue1128({ quiet: 1 }); });
          v1 = await page.waitForFunction(() => window.__dbg.SG1128.vis, null, { timeout: 4000 }).then(() => vis()).catch(() => null);
        }
        sInfo.c1 = c1 && c1.k; sInfo.v1 = v1 && v1.mode;
        const sideOk1 = !!v1 && v1.mode === 'edge' && (await P(() => window.__dbg.SG1128.n.side || 0)) > 0; // 가운데가 다 막히면 화면 옆으로(v1.131.1)
        if (!c1 || c1.k !== 'cham' || !v1 || (v1.mode !== 'in' && !sideOk1) || !/맴맴맴/.test(v1.t) || v1.hit || !v1.inV) sBad.push('앞쪽 말풍선 ' + JSON.stringify({ c1, v1, why: await P(() => window.__dbg.SG1128.hidWhy) }));
        // 오른쪽으로 돌면(나무가 왼쪽) 화면 왼쪽 ◀
        await P(() => { window.__dbg.SG1128.cue = null; window.__dbg.player.yaw -= 1.4; });
        await page.waitForFunction(() => Math.abs(window.__dbg.sgDir1128(window.__dbg.CS1126.list[0]).pan) > 0.5, null, { timeout: 4000 }).catch(() => {});
        // 카메라는 다음 화면에 돌아서, 울린 그 순간엔 아직 앞(가운데가 막히면 화살표 없는 옆자리)일 수 있어요 → 화살표 ◀ 말풍선이 될 때까지 최대 3번 다시 울려요
        let v2 = null;
        for (let k = 0; k < 5 && !(v2 && v2.mode === 'edge' && /^◀/.test(v2.t)); k++) { // v1.133: 느린 CI에서 3번 모두 숨은 적 있어 5번·6초
          await P(() => { const D = window.__dbg; D.SG1128.cue = null; D.SG1128.obsT = 0; document.querySelector('#toast')?.classList.remove('on'); return D.sgCue1128({ quiet: 1 }); });
          v2 = await page.waitForFunction(() => { const v = window.__dbg.SG1128.vis; return v && v.mode === 'edge' && /[◀▶]/.test(v.t); }, null, { timeout: 6000 }).then(() => vis()).catch(() => vis());
        }
        sInfo.v2 = v2 && v2.t;
        if (!v2 || v2.mode !== 'edge' || !/^◀/.test(v2.t) || v2.hit || !v2.inV || v2.r[0] > vp.width / 2) sBad.push('옆 말풍선 ' + JSON.stringify({ v2, why: await P(() => window.__dbg.SG1128.hidWhy), pan: await P(() => window.__dbg.sgDir1128(window.__dbg.CS1126.list[0]).pan) }));
        // 가까운 허물·날개돋이는 안 울음
        const near = await P(() => { const D = window.__dbg, keep = D.CS1126.list.slice(); D.CS1126.list.length = 0; D.csSpawn1126({ kind: 'mal', dist: 7, force: 1, max: 9 }); D.csSpawn1126({ kind: 'emerge', dist: 25, force: 1, min: 14 }); const pk = D.sgPick1128(); const extra = D.CS1126.list.slice(); D.csClear1126(); keep.forEach(s => D.CS1126.list.push(s)); return { pk: pk && pk.s.k.id, n: extra.length }; });
        sInfo.near = near; if (near.pk || near.n < 1) sBad.push('가까운·날개돋이 ' + JSON.stringify(near));
        // 걸어가서 줍기 → 소리 따라 찾기
        const c0 = await P(() => window.__dbg.save.coins);
        await P(() => { const D = window.__dbg, s = D.CS1126.list[0], p = D.player, dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz); p.x = s.x + dx / d * 1.2; p.z = s.z + dz / d * 1.2; });
        const r1 = await page.waitForFunction(() => { const r = window.__dbg.save.trk.cs1126; return r && r.sf === 1 ? JSON.parse(JSON.stringify(r)) : null; }, null, { timeout: 10000 }).then(h => h.jsonValue()).catch(() => null);
        const c1b = await P(() => window.__dbg.save.coins); sInfo.coin = c1b - c0;
        if (!r1 || !r1.k.cham) sBad.push('소리 따라 찾기 기록 ' + JSON.stringify(await P(() => ({ r: window.__dbg.save.trk.cs1126, n: window.__dbg.SG1128.n }))));
        if (c1b - c0 < 30) sBad.push('코인 ' + (c1b - c0));
        if (!/소리를 따라 찾았어요/.test(await P(() => window.__dbg.SG1128.last || ''))) sBad.push('알림 ' + await P(() => window.__dbg.SG1128.last));
        // 두 번째: 소리 안 들은 허물은 안 셈, 들은 허물은 2번째
        await P(() => { const D = window.__dbg, s = D.csSpawn1126({ kind: 'ae', dist: 7, face: 1, force: 1 }), p = D.player, dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz); p.x = s.x + dx / d * 1.2; p.z = s.z + dz / d * 1.2; });
        await page.waitForFunction(() => window.__dbg.save.trk.cs1126.k.ae, null, { timeout: 10000 }).catch(() => {});
        if ((await P(() => window.__dbg.save.trk.cs1126.sf)) !== 1) sBad.push('소리 안 들은 허물도 셈');
        if (vp.width > vp.height) { // 저절로 울기(force)
          await P(() => { const D = window.__dbg; D.csSpawn1126({ kind: 'mal', dist: 22, force: 1, min: 14 }); D.SG1128.cue = null; D.SG1128.force = true; D.SG1128.next = 0; });
          const au = await page.waitForFunction(() => window.__dbg.SG1128.lastK === 'mal', null, { timeout: 8000 }).then(() => true).catch(() => false);
          if (!au) sBad.push('저절로 안 울음 ' + JSON.stringify(await P(() => window.__dbg.SG1128.n)));
          await P(() => { window.__dbg.SG1128.force = false; });
        } else { // 허물 상자 한 줄
          await closeAll(); await P(() => window.__dbg.goGo1127('dex:cs1127'));
          const ln = await page.waitForFunction(() => document.querySelector('#dex.on .sgLine1128')?.textContent, null, { timeout: 15000 }).then(h => h.jsonValue()).catch(() => null);
          sInfo.line = ln; if (!ln || !/소리 따라 찾은 허물 1번/.test(ln)) sBad.push('허물 상자 줄 ' + ln);
        }
        const er = await P(() => window.__dbg.SG1128.err || window.__dbg.CS1126.err); if (er) sBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`매미 소리 따라 허물 찾기 (v1.128) ${tag}: 자동 점검에선 안 울고, 멀리 허물 쪽에서 울면 말풍선(앞이면 나무 위·옆이면 ◀ 화면 옆, 버튼과 안 겹침), 가까운 허물·날개돋이는 안 울음, 들은 허물을 주우면 소리 따라 찾기 기록·🪙20, ${vp.width > vp.height ? '저절로 울기' : '허물 상자 한 줄'}`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }
  if (!QUICK && (!PART || PART === 14)) {
    // v1.129 반딧불이 빛 신호: 자동 점검에선 저절로 안 뜨고(noAuto), 밤에 10m 안 반딧불이 위 '빛으로 인사' 버튼(화면 안·버튼과 안 겹침) → 깜빡임(show) → 내 차례(wait),
    // 틀리면 갸웃(기록 없음), 맞히면 대답(ok)·코앞으로 날아옴·기록 N·처음 🪙30, 길잡이(가로)·오늘 두 번째(세로)
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const fBad = [], fInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => window.__dbg.setNight(true)); await sleep(800); await closeAll();
        const box = () => P(() => { const el = document.querySelector('#ff1129'), r = el.getBoundingClientRect(), F = window.__dbg.FF1129; if (!el.classList.contains('on')) return { st: F.st, on: false };
          let hit = null; for (const b of document.querySelectorAll('button,[role=button]')) { if (b === el || b.closest('.ov')) continue; const br = b.getBoundingClientRect(); if (br.width < 2 || br.height < 2) continue; const cs = getComputedStyle(b); if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.display === 'none' || cs.pointerEvents === 'none') continue;
            if (r.left < br.right && br.left < r.right && r.top < br.bottom && br.top < r.bottom) { hit = b.id || b.className; break; } }
          return { st: F.st, on: true, t: el.textContent, hit, r: [r.left, r.top, r.right, r.bottom].map(Math.round), inV: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, h: Math.round(r.height), cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2 }; });
        const press = async () => { const b = await box(); if (!b.on) return false; await page.mouse.click(b.cx, b.cy); return true; };
        const mk = () => P(() => { const D = window.__dbg; D.player.pitch = 0; const c = D.ffSpawn1129(5); window.__ffc = c; return !!c; });
        if (!(await mk())) fBad.push('반딧불이 못 만듦');
        await sleep(1200);
        if (await P(() => !!window.__dbg.FF1129.vis)) fBad.push('자동 점검인데 저절로 뜸');
        if (vp.width > vp.height) { // 길잡이
          await P(() => { window.__dbg.FF1129.force = true; });
          const g = await P(() => window.__dbg.goals1129().map(x => x.k)); fInfo.g = g.slice(0, 2);
          if (!g.includes('ff1129')) fBad.push('길잡이 없음 ' + JSON.stringify(g.slice(0, 4)));
          // 다른 알림(곤충 주간 축제 등)이 바로 덮어쓸 수 있어서, #toast 글 바뀜을 모두 기록해 그중에 반딧불이 안내가 있는지 봐요
          await P(() => { window.__tl1129 = []; const el = document.querySelector('#toast'); new MutationObserver(() => window.__tl1129.push(el.textContent)).observe(el, { childList: true, characterData: true, subtree: true }); window.__dbg.player.yaw += 1.2; window.__dbg.goGo1129('ff1129'); });
          const tt = await page.waitForFunction(() => [...(window.__tl1129 || []), document.querySelector('#toast').textContent].some(t => /반딧불이/.test(t)), null, { timeout: 3000 }).then(() => '').catch(() => P(() => JSON.stringify(window.__tl1129 || []))); if (tt) fBad.push('길잡이 이동 알림 ' + tt);
          await page.waitForFunction(() => { const D = window.__dbg, c = window.__ffc; return c && Math.abs(Math.atan2(Math.sin(D.player.yaw - Math.atan2(-(c.pos.x - D.player.x), -(c.pos.z - D.player.z))), 1)) < 0.2; }, null, { timeout: 3000 }).catch(() => fBad.push('길잡이가 반딧불이 쪽을 안 봄'));
          await P(() => { window.__dbg.player.pitch = 0; });
        }
        await P(() => { window.__dbg.FF1129.force = true; });
        const b1 = await page.waitForFunction(() => window.__dbg.FF1129.vis?.mode === 'idle', null, { timeout: 6000 }).then(() => box()).catch(() => box()); fInfo.b1 = b1.r;
        if (!b1.on || b1.st !== 'idle' || !/빛으로 인사/.test(b1.t) || b1.hit || !b1.inV || b1.h < 44) fBad.push('인사 버튼 ' + JSON.stringify({ b1, why: await P(() => window.__dbg.FF1129.hidWhy) }));
        // 1차: 틀리게
        await sleep(700); await press();
        const s1 = await page.waitForFunction(() => window.__dbg.FF1129.st === 'show', null, { timeout: 3000 }).then(() => P(() => ({ pat: window.__dbg.FF1129.pat, hold: !!window.__ffc.ffHold1129 }))).catch(() => null); fInfo.pat = s1 && s1.pat;
        if (!s1 || !(s1.pat >= 2 && s1.pat <= 4) || !s1.hold) fBad.push('깜빡임 시작 ' + JSON.stringify(s1));
        const w1 = await page.waitForFunction(() => window.__dbg.FF1129.st === 'wait', null, { timeout: 8000 }).then(() => box()).catch(() => box());
        if (!w1.on || w1.st !== 'wait' || !/내 차례/.test(w1.t) || w1.hit || !w1.inV) fBad.push('내 차례 ' + JSON.stringify(w1));
        for (let i = 0; i <= (s1 ? s1.pat : 2); i++) { await press(); await sleep(150); }
        const n1 = await page.waitForFunction(() => window.__dbg.FF1129.st === 'no', null, { timeout: 5000 }).then(() => box()).catch(() => box());
        if (n1.st !== 'no' || !/갸웃/.test(n1.t)) fBad.push('틀렸을 때 ' + JSON.stringify({ n1, log: await P(() => window.__dbg.FF1129.log) }));
        if (await P(() => !!window.__dbg.save.trk.ff1129)) fBad.push('틀렸는데 기록');
        // 2차: 맞게
        const c0 = await P(() => window.__dbg.save.coins);
        await page.waitForFunction(() => window.__dbg.FF1129.vis?.mode === 'idle', null, { timeout: 9000 }).catch(() => {}); await sleep(300); await press();
        await page.waitForFunction(() => window.__dbg.FF1129.st === 'wait', null, { timeout: 9000 }).catch(() => {});
        const pat2 = await P(() => window.__dbg.FF1129.pat);
        for (let i = 0; i < pat2; i++) { await press(); await sleep(150); }
        const ok = await page.waitForFunction(() => window.__dbg.FF1129.st === 'ok', null, { timeout: 5000 }).then(() => true).catch(() => false);
        if (!ok) fBad.push('맞혔을 때 ' + JSON.stringify({ st: await P(() => window.__dbg.FF1129.st), pat2, log: await P(() => window.__dbg.FF1129.log), n: await P(() => window.__dbg.FF1129.n) }));
        const rec = await P(() => window.__dbg.save.trk.ff1129 ? JSON.parse(JSON.stringify(window.__dbg.save.trk.ff1129)) : null); fInfo.rec = rec && rec.N;
        if (!rec || rec.N !== 1 || rec.n !== 1 || rec.b !== pat2 || !rec.f) fBad.push('기록 ' + JSON.stringify(rec));
        const dc = (await P(() => window.__dbg.save.coins)) - c0; fInfo.coin = dc; if (dc < 30) fBad.push('코인 ' + dc);
        const near = await page.waitForFunction(() => { const f = window.__dbg.ffFriend1129(window.__ffc); return f && f.on && f.tgt < 1.7 && f.min < f.d0 - 0.3; }, null, { timeout: 14000 }).then(() => true).catch(() => false);
        if (!near) fBad.push('코앞으로 안 옴 ' + JSON.stringify(await P(() => window.__dbg.ffFriend1129(window.__ffc))));
        if (vp.width < vp.height) { // 오늘 두 번째: 다른 반딧불이, 코인 없음, 모두 2번
          await page.waitForFunction(() => window.__dbg.FF1129.st === 'idle', null, { timeout: 8000 }).catch(() => {});
          await P(() => { const D = window.__dbg; D.player.yaw += 2.2; D.player.pitch = 0; window.__ffc = D.ffSpawn1129(5); D.FF1129.cool = 0; });
          const c2 = await P(() => window.__dbg.save.coins);
          const r2 = await P(() => window.__dbg.ffStart1129(window.__ffc, 3));
          await page.waitForFunction(() => window.__dbg.FF1129.st === 'wait', null, { timeout: 8000 }).catch(() => {});
          for (let i = 0; i < 3; i++) { await press(); await sleep(150); }
          await page.waitForFunction(() => window.__dbg.FF1129.st === 'ok', null, { timeout: 5000 }).catch(() => {});
          await sleep(2900);
          const rr = await P(() => ({ N: window.__dbg.save.trk.ff1129.N, n: window.__dbg.save.trk.ff1129.n, b: window.__dbg.save.trk.ff1129.b, last: window.__dbg.FF1129.last })); fInfo.r2 = rr.N;
          if (!r2 || rr.N !== 2 || rr.n !== 2 || rr.b !== Math.max(3, pat2) || !/모두 2번/.test(rr.last || '')) fBad.push('두 번째 ' + JSON.stringify(rr));
          if ((await P(() => window.__dbg.save.coins)) - c2 !== 0) fBad.push('두 번째 코인');
        }
        const er = await P(() => window.__dbg.FF1129.err); if (er) fBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) fBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { fBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`반딧불이 빛 신호 (v1.129) ${tag}: 자동 점검에선 안 뜨고, 밤 10m 안 반딧불이에 '빛으로 인사'(화면 안·버튼과 안 겹침), 깜빡임 → 내 차례, 틀리면 갸웃(기록 없음), 맞히면 대답·코앞으로 옴·기록·처음 🪙30, ${vp.width > vp.height ? '길잡이' : '오늘 두 번째(코인 없음)'}`, !fBad.length, fBad.length ? fBad.slice(0, 4).join(' / ') : JSON.stringify(fInfo));
    }
  }
  if (!QUICK && (!PART || PART === 14)) {
    // v1.130 반딧불이 박자 신호: 빛 신호 3번 뒤(N≥3) 박자 신호(짧게 ●·길게 ▬) → 반딧불이 박자(rshow, 그림 칸 = 박자 수) → 내 차례(rwait),
    // 전부 짧게 누르면 갸웃(rno, 두 줄: 반딧불이·내 빛, 기록 없음) → 같은 박자(꾹 750ms)로 누르면 대답(rok)·코앞으로 옴·기록 r·처음 🪙30 ✨1 더,
    // 가로: 신호 중 알림은 미뤘다가 끝나면 보여 줌 · 두 번 틀리면 수 세기로 / 세로: 꾹 누르는 동안 긴 막대가 바로 보임
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const rBad = [], rInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => window.__dbg.setNight(true)); await sleep(800); await closeAll();
        await P(() => { const D = window.__dbg; D.save.trk.ff1129 = { N: 3, d: '2026-12-19', n: 1, b: 3, f: '2026-12-18' }; D.FF11300.force = 'r'; });
        const box = () => P(() => { const el = document.querySelector('#ff1129'), r = el.getBoundingClientRect(), F = window.__dbg.FF1129; if (!el.classList.contains('on')) return { st: F.st, on: false };
          let hit = null; for (const b of document.querySelectorAll('button,[role=button]')) { if (b === el || b.closest('.ov')) continue; const br = b.getBoundingClientRect(); if (br.width < 2 || br.height < 2) continue; const cs = getComputedStyle(b); if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.display === 'none' || cs.pointerEvents === 'none') continue;
            if (r.left < br.right && br.left < r.right && r.top < br.bottom && br.top < r.bottom) { hit = b.id || b.className; break; } }
          return { st: F.st, on: true, t: el.textContent, hit, bars: el.querySelectorAll('.dots i').length, longs: el.querySelectorAll('.dots i.l').length, rows: el.querySelectorAll('.dots .fr11300r').length, cur: el.querySelector('.dots i.cur')?.className || '',
            r: [r.left, r.top, r.right, r.bottom].map(Math.round), inV: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2 }; });
        const hold = async (ms, mid) => { const b = await box(); if (!b.on) return null; await page.mouse.move(b.cx, b.cy); await page.mouse.down(); let m = null; if (mid) { await sleep(mid); m = await box(); await sleep(Math.max(0, ms - mid)); } else await sleep(ms); await page.mouse.up(); await sleep(260); return m || true; };
        const spawn = () => P(() => { const D = window.__dbg; D.player.pitch = 0; const c = D.ffSpawn1129(5); window.__ffc = c; D.FF1129.force = true; D.FF1129.cool = 0; return !!c; });
        const idle = async () => { let ok = await page.waitForFunction(() => window.__dbg.FF1129.vis?.mode === 'idle', null, { timeout: 9000 }).then(() => true).catch(() => false);
          if (!ok) { await P(() => { window.__dbg.player.yaw += 1.6; }); await spawn(); ok = await page.waitForFunction(() => window.__dbg.FF1129.vis?.mode === 'idle', null, { timeout: 8000 }).then(() => true).catch(() => false); } return ok; };
        if (!(await spawn())) rBad.push('반딧불이 못 만듦');
        if (!(await idle())) rBad.push('인사 버튼 안 뜸 ' + JSON.stringify(await P(() => window.__dbg.FF1129.hidWhy)));
        // 1차: 전부 짧게 → 갸웃
        await sleep(400); { const b = await box(); await page.mouse.click(b.cx, b.cy); }
        const s1 = await page.waitForFunction(() => window.__dbg.FF1129.st === 'rshow', null, { timeout: 3000 }).then(() => P(() => ({ seq: window.__dbg.FF11300.seq.join(''), hold: !!window.__ffc.ffHold1129 }))).catch(() => null); rInfo.seq1 = s1 && s1.seq;
        if (!s1 || !/^(SL|LS)$/.test(s1.seq) || !s1.hold) rBad.push('박자 시작 ' + JSON.stringify({ s1, st: await P(() => window.__dbg.FF1129.st) }));
        // 느린 CI는 한 화면이 길어 '박자를 다 보여 준 순간'을 폴링으로 놓칠 수 있어요 → 말풍선이 바뀔 때마다(MutationObserver) 확인해 기록해요
        await P(() => { window.__shRec = null; const el = document.querySelector('#ff1129'); const f = () => { if (window.__shRec) return; if (window.__dbg.FF1129.st !== 'rshow' || !el.classList.contains('on') || el.querySelectorAll('.dots i.u').length) return; const n = el.querySelectorAll('.dots i').length; if (!n) return; const r = el.getBoundingClientRect(); window.__shRec = { bars: n, longs: el.querySelectorAll('.dots i.l').length, inV: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; };
          if (window.__shObs) window.__shObs.disconnect(); window.__shObs = new MutationObserver(f); window.__shObs.observe(el, { subtree: true, childList: true, attributes: true, characterData: true }); f(); });
        const sh = await page.waitForFunction(() => window.__shRec, null, { timeout: 8000, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
        if (!sh || sh.bars !== 2 || sh.longs !== 1 || !sh.inV) rBad.push('박자 보여 주기 ' + JSON.stringify({ sh, b: await box() }));
        const w1 = await page.waitForFunction(() => window.__dbg.FF1129.st === 'rwait', null, { timeout: 8000 }).then(() => sleep(200)).then(() => box()).catch(() => box());
        if (!w1.on || w1.st !== 'rwait' || !/내 차례/.test(w1.t) || w1.hit || !w1.inV) rBad.push('내 차례 ' + JSON.stringify(w1));
        await hold(110); await hold(110);
        const n1 = await page.waitForFunction(() => window.__dbg.FF1129.st === 'rno', null, { timeout: 5000 }).then(() => box()).catch(() => box());
        if (n1.st !== 'rno' || !/갸웃/.test(n1.t) || n1.rows !== 2 || !n1.inV) rBad.push('틀렸을 때 ' + JSON.stringify({ n1, log: await P(() => window.__dbg.FF11300.log) }));
        if (await P(() => window.__dbg.save.trk.ff1129.r || window.__dbg.save.trk.ff1129.N !== 3)) rBad.push('틀렸는데 기록');
        if (vp.width > vp.height) { // 신호 중 알림은 미뤘다가
          await P(() => { window.__th130 = []; new MutationObserver(() => window.__th130.push(document.querySelector('#toast').textContent)).observe(document.querySelector('#toast'), { childList: true, characterData: true, subtree: true }); window.__dbg.toast('🧪 박자 점검 알림', 2); });
          if (/박자 점검 알림/.test(await P(() => document.querySelector('#toast').textContent))) rBad.push('신호 중인데 알림이 바로 뜸');
          const tq = await page.waitForFunction(() => window.__th130.some(x => /박자 점검 알림/.test(x)), null, { timeout: 16000 }).then(() => true).catch(() => false);
          if (!tq) rBad.push('미룬 알림이 안 뜸 ' + JSON.stringify(await P(() => ({ st: window.__dbg.FF1129.st, q: window.__dbg.FF11300.tq.map(x => x[0]), h: window.__th130.slice(-4) }))));
        }
        // 2차: 같은 박자 → 대답
        const c0 = await P(() => window.__dbg.save.coins), d0 = await P(() => window.__dbg.save.dust);
        if (!(await idle())) rBad.push('다시 인사 버튼 안 뜸');
        await sleep(300); { const b = await box(); await page.mouse.click(b.cx, b.cy); }
        await page.waitForFunction(() => window.__dbg.FF1129.st === 'rwait', null, { timeout: 10000 }).catch(() => {}); await sleep(150);
        const seq2 = await P(() => window.__dbg.FF11300.seq.slice()); rInfo.seq2 = seq2.join('');
        for (const k of seq2) { const m = await hold(k === 'L' ? 750 : 110, k === 'L' && vp.width < vp.height ? 600 : 0); if (m && m !== true) { rInfo.cur = m.cur; if (!/\bl\b/.test(m.cur) || !/길게/.test(m.t)) rBad.push('꾹 누르는 중 긴 막대 ' + JSON.stringify(m)); } }
        const ok = await page.waitForFunction(() => window.__dbg.FF1129.st === 'rok', null, { timeout: 5000 }).then(() => true).catch(() => false);
        if (!ok) rBad.push('맞혔을 때 ' + JSON.stringify({ st: await P(() => window.__dbg.FF1129.st), seq2, log: await P(() => window.__dbg.FF11300.log), n: await P(() => window.__dbg.FF11300.n) }));
        const rec = await P(() => JSON.parse(JSON.stringify(window.__dbg.save.trk.ff1129))); rInfo.rec = rec && [rec.N, rec.r, rec.rb];
        if (!rec || rec.N !== 4 || rec.r !== 1 || rec.rb !== 2) rBad.push('기록 ' + JSON.stringify(rec));
        const dc = (await P(() => window.__dbg.save.coins)) - c0, dd = (await P(() => window.__dbg.save.dust)) - d0; rInfo.coin = dc; if (dc < 50 || dd < 1) rBad.push('보상 ' + dc + '/' + dd);
        const near = await page.waitForFunction(() => { const f = window.__dbg.ffFriend1129(window.__ffc); return f && f.on && f.tgt < 1.7 && f.min < f.d0 - 0.3; }, null, { timeout: 14000 }).then(() => true).catch(() => false);
        if (!near) rBad.push('코앞으로 안 옴 ' + JSON.stringify(await P(() => window.__dbg.ffFriend1129(window.__ffc))));
        if (vp.width > vp.height) { // 두 번 틀리면 수 세기로
          await page.waitForFunction(() => window.__dbg.FF1129.st === 'idle', null, { timeout: 8000 }).catch(() => {});
          const fb = await P(() => { const D = window.__dbg; D.FF11300.force = null; D.FF11300.fail = 2; D.player.yaw += 2.2; const c = D.ffSpawn1129(5); D.FF1129.cool = 0; const r = D.ffStart11300(c); return { r, st: D.FF1129.st, fail: D.FF11300.fail, back: D.FF11300.n.back }; });
          rInfo.fb = fb.st; if (fb.st !== 'show' || fb.fail !== 0 || fb.back !== 1) rBad.push('두 번 틀린 뒤 ' + JSON.stringify(fb));
        }
        const er = await P(() => window.__dbg.FF11300.err || window.__dbg.FF1129.err); if (er) rBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) rBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { rBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`반딧불이 박자 신호 (v1.130) ${tag}: 빛 신호 3번 뒤 박자 신호(짧게·길게 그림 2칸, 버튼과 안 겹침) → 내 차례, 전부 짧게면 갸웃(두 줄·기록 없음), 같은 박자(꾹)면 대답·코앞으로 옴·기록 r·보상, ${vp.width > vp.height ? '신호 중 알림 미루기·두 번 틀리면 수 세기' : '꾹 누르는 동안 긴 막대'}`, !rBad.length, rBad.length ? rBad.slice(0, 4).join(' / ') : JSON.stringify(rInfo));
    }
  }
  if (!QUICK && (!PART || PART === 14)) {
    // v1.131 밤 귀뚜라미 소리 따라가기: 자동 점검에선 저절로 안 울고(noAuto), 노래하면 말풍선(앞 = 곤충 위·화면 안·버튼과 안 겹침, 뒤 = '뒤에서'),
    // 가로: 10m 안에서 뛰면 노래 멈춤(쉿·6초 조용) → 잡으면 기록 N·처음 🪙20 ✨1(살금살금 아님) / 세로: 옆(◀▶) 말풍선, 살금살금 다가가 잡으면 '살금살금 성공'
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const cBad = [], cInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => window.__dbg.setNight(true)); await sleep(800); await closeAll();
        const bub = () => P(() => { const el = document.querySelector('#cr1131'), r = el.getBoundingClientRect(), C = window.__dbg.CR1131; if (!el.classList.contains('on')) return { on: false, vis: C.vis, why: C.hidWhy };
          let hit = null; for (const b of document.querySelectorAll('button,[role=button]')) { if (b.closest('.ov')) continue; const br = b.getBoundingClientRect(); if (br.width < 2 || br.height < 2) continue; const cs = getComputedStyle(b); if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.display === 'none' || cs.pointerEvents === 'none') continue;
            if (r.left < br.right && br.left < r.right && r.top < br.bottom && br.top < r.bottom) { hit = b.id || b.className; break; } }
          return { on: true, mode: C.vis && C.vis.mode, t: el.textContent, hit, inV: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, r: [r.left, r.top, r.right, r.bottom].map(Math.round) }; });
        // 다른 노래 곤충은 치우고, 앞 14m에 왕귀뚜라미
        const mk = d => P(d => { const D = window.__dbg; D.player.pitch = 0; for (const c of [...D.crs()]) if (c.sp && /^(cricket|indkaty|weta)$/.test(c.sp.id)) D.removeCreature(c); const c = D.crSpawn1131('cricket', d); window.__crc = c; return !!c; }, d);
        if (!(await mk(14))) cBad.push('귀뚜라미 못 만듦');
        await sleep(1600);
        if (await P(() => window.__dbg.CR1131.n.song)) cBad.push('자동 점검인데 저절로 울음');
        const q1 = await P(() => window.__dbg.crCue1131({ c: window.__crc, quiet: true })); cInfo.q1 = q1 && q1.d;
        if (!q1 || q1.id !== 'cricket' || Math.abs(q1.pan) > 0.2) cBad.push('노래 ' + JSON.stringify(q1));
        const b1 = await page.waitForFunction(() => window.__dbg.CR1131.vis?.mode === 'in', null, { timeout: 4000 }).then(() => bub()).catch(() => bub()); cInfo.b1 = b1.r;
        const sideOk1 = b1.on && b1.mode === 'edge' && (await P(() => window.__dbg.CR1131.n.side || 0)) > 0; // 가운데가 다 막히면 화면 옆으로
        if (!b1.on || (b1.mode !== 'in' && !sideOk1) || !/귀뚤귀뚤/.test(b1.t) || b1.hit || !b1.inV) cBad.push('앞 말풍선 ' + JSON.stringify(b1));
        // 뒤 / 옆
        await P(() => { window.__dbg.player.yaw += Math.PI; window.__dbg.CR1131.cue = null; });
        // 알림이 떠 있으면 자리가 막혀 숨을 수 있어요 → 알림을 닫고 최대 3번 다시 노래
        let b2 = null;
        for (let k = 0; k < 3 && !(b2 && b2.on && b2.mode === 'back'); k++) {
          await sleep(400); await P(() => { document.querySelector('#toast')?.classList.remove('on'); const C = window.__dbg.CR1131; C.cue = null; C.obsT = 0; return window.__dbg.crCue1131({ c: window.__crc, quiet: true }); });
          b2 = await page.waitForFunction(() => window.__dbg.CR1131.vis && window.__dbg.CR1131.vis.mode !== 'in', null, { timeout: 4000 }).then(() => bub()).catch(() => bub());
        }
        if (!b2.on || b2.mode !== 'back' || !/뒤에서/.test(b2.t) || b2.hit || !b2.inV) cBad.push('뒤 말풍선 ' + JSON.stringify(b2));
        await P(() => { window.__dbg.player.yaw -= Math.PI / 2; window.__dbg.CR1131.cue = null; });
        await sleep(400); await P(() => window.__dbg.crCue1131({ c: window.__crc, quiet: true }));
        const b3 = await page.waitForFunction(() => window.__dbg.CR1131.vis?.mode === 'edge' && /[◀▶]/.test(window.__dbg.CR1131.vis.t), null, { timeout: 4000 }).then(() => bub()).catch(() => bub()); cInfo.b3 = b3.t;
        if (!b3.on || b3.mode !== 'edge' || !/[◀▶]/.test(b3.t) || b3.hit || !b3.inV) cBad.push('옆 말풍선 ' + JSON.stringify(b3));
        // 다시 곤충을 바라보고 7m 앞으로
        await P(() => { const D = window.__dbg, c = window.__crc; D.CR1131.cue = null; const dx = c.pos.x - D.player.x, dz = c.pos.z - D.player.z, d = Math.hypot(dx, dz); D.player.yaw = Math.atan2(-dx, -dz); D.player.pitch = -0.25; D.player.x = c.pos.x - dx / d * 7; D.player.z = c.pos.z - dz / d * 7; });
        await sleep(500);
        const q2 = await P(() => window.__dbg.crCue1131({ c: window.__crc, quiet: true }));
        if (!q2 || q2.d > 8) cBad.push('가까이 노래 ' + JSON.stringify(q2));
        if (await P(() => window.__crc.crHush1131 !== 0)) cBad.push('가까이 들었는데 살금 표시 없음');
        if (vp.width > vp.height) { // 뛰면 멈춤
          await page.keyboard.down('KeyW');
          const hu = await page.waitForFunction(() => window.__dbg.CR1131.n.hush >= 1, null, { timeout: 5000 }).then(() => true).catch(() => false);
          await page.keyboard.up('KeyW');
          await page.waitForFunction(() => window.__dbg.CR1131.vis?.hush, null, { timeout: 2000 }).catch(() => {});
          const hs = await P(() => { const C = window.__dbg.CR1131; return { n: C.n.hush, quiet: C.quiet - performance.now(), h: window.__crc.crHush1131, vis: C.vis, sp: window.__dbg.player.speed, why: C.hidWhy, cue: !!C.cue, hide: C.n.hide }; }); cInfo.hush = hs.n;
          if (!hu || hs.n !== 1 || hs.quiet < 3000 || hs.h !== 1 || !(hs.vis && hs.vis.hush && /쉿/.test(hs.vis.t))) cBad.push('뛰면 멈춤 ' + JSON.stringify(hs));
          const s0 = await P(() => window.__dbg.CR1131.n.song); await P(() => { window.__dbg.CR1131.force = true; window.__dbg.CR1131.next = 0; window.__dbg.crTick1131(); });
          if ((await P(() => window.__dbg.CR1131.n.song)) !== s0) cBad.push('조용한 동안 노래함');
          await P(() => { window.__dbg.CR1131.force = false; });
        }
        // 잡기
        const c0 = await P(() => [window.__dbg.save.coins, window.__dbg.save.dust || 0]);
        const gk = await P(() => { const D = window.__dbg, c = window.__crc; if (!c || c.gone) return false; c.rare = false; D.gotIt(c, 'swing'); return true; });
        if (!gk) cBad.push('잡을 귀뚜라미 없음');
        await page.waitForFunction(() => { const cn = window.__dbg.cine; if (cn && cn.t > 0.3) cn.skip = true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return window.__dbg.CR1131.n.find >= 1; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        const rec = await P(() => { const D = window.__dbg, r = D.save.trk.cr1131; return r ? { N: r.N, n: r.n, s: r.s, b: r.b, last: D.CR1131.last } : null; }); cInfo.rec = rec && [rec.N, rec.s, rec.b];
        const sneak = vp.width < vp.height;
        if (!rec || rec.N !== 1 || rec.n !== 1 || rec.s !== (sneak ? 1 : 0) || !(rec.b >= 6) || !/소리를 따라/.test(rec.last || '') || /살금살금 성공/.test(rec.last || '') !== sneak) cBad.push('기록 ' + JSON.stringify(rec));
        const c1 = await P(() => [window.__dbg.save.coins, window.__dbg.save.dust || 0]); cInfo.coin = c1[0] - c0[0];
        if (c1[0] - c0[0] < 20 || c1[1] - c0[1] < 1) cBad.push('보상 ' + JSON.stringify([c0, c1]));
        if (await P(() => window.__dbg.CR1131.tgt === window.__crc)) cBad.push('잡은 뒤에도 따라가는 곤충');
        const er = await P(() => window.__dbg.CR1131.err); if (er) cBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) cBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { cBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`밤 귀뚜라미 소리 따라가기 (v1.131) ${tag}: 자동 점검에선 안 울고, 노래하면 말풍선(앞·뒤·옆, 화면 안·버튼과 안 겹침), ${vp.width > vp.height ? '10m 안에서 뛰면 노래 멈춤(쉿)' : '살금살금 다가가기'}, 잡으면 기록·처음 🪙20 ✨1`, !cBad.length, cBad.length ? cBad.slice(0, 4).join(' / ') : JSON.stringify(cInfo));
    }
  }
  if (!QUICK && (!PART || PART === 14)) {
    // v1.132 곤충 노래 수첩: 노래를 듣기 전엔 탭 없음, 매미(낮)·귀뚜라미(밤) 노래가 울리면 처음 들은 날 h, 소리 따라 찾으면 f·c, 길잡이 '노래 수첩 n/6',
    // 도감 '🎵 노래' 탭 6칸(들은 2·찾은 1), ▶ 들어 보기 → 막대 움직임(.play)·저장 그대로, 크게 보기(처음 들은 날·이야기)·못 들은 칸 힌트·화면 안·가로 넘침 없음
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const nBad = [], nInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => window.__dbg.goGo1127('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => ({ dex: !!document.querySelector('#dex.on'), tab: !!document.querySelector('#dTabs [data-r="sn1132"]') })); await P(() => window.__dbg.closeDex1127()); await closeAll();
        if (!t0.dex || t0.tab) nBad.push('처음 ' + JSON.stringify(t0));
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.CR1131.noAuto = true; D.csClear1126(); }); await sleep(400);
        const sg = await P(() => { const D = window.__dbg; const s = D.csSpawn1126({ kind: 'mal', dist: 20, force: 1 }); if (!s) return null; return D.sgCue1132({ s, quiet: 1 }); });
        await P(() => window.__dbg.setNight(true)); await sleep(400);
        const cr = await P(() => { const D = window.__dbg; const c = D.crSpawn1131('cricket', 12, 0); if (!c) return null; const r = D.crCue1132({ c, quiet: 1 }); const f = D.crFound1132(c); return { r, f: !!f }; });
        const rec = await P(() => JSON.parse(JSON.stringify(window.__dbg.save.trk.sn1132 || null)));
        nInfo.rec = rec;
        const dre = /^\d{4}-\d{2}-\d{2}$/;
        if (!sg || sg.k !== 'mal' || !cr || !cr.r || cr.r.id !== 'cricket' || !rec || !dre.test((rec.h || {}).mal || '') || !dre.test((rec.h || {}).cricket || '') || !dre.test((rec.f || {}).cricket || '') || (rec.c || {}).cricket !== 1 || (rec.f || {}).mal || Object.keys(rec.h || {}).length !== 2)
          nBad.push('기록 ' + JSON.stringify({ sg, cr, rec }));
        const goal = await P(() => window.__dbg.goals1127().filter(x => x.k === 'snbook1132').map(x => x.t + '|' + x.go)); nInfo.goal = goal;
        if (goal.length !== 1 || !/노래 수첩 2\/6/.test(goal[0])) nBad.push('길잡이 ' + JSON.stringify(goal));
        await sleep(2500); await closeAll(); await P(() => window.__dbg.goGo1127('dex:sn1132'));
        await page.waitForFunction(() => !!document.querySelector('#dex.on .snIntro'), null, { timeout: 15000 }).catch(() => {});
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        const a = await P(() => ({ cards: document.querySelectorAll('.snC1132').length, ok: document.querySelectorAll('.snC1132.ok').length, got: document.querySelectorAll('.snC1132.got').length, play: document.querySelectorAll('.snC1132 .snP').length,
          tab: !!document.querySelector('#dTabs [data-r="sn1132"].on'), stat: document.querySelector('#dStat').textContent, sw: document.querySelector('#dGrid').scrollWidth, cw: document.querySelector('#dGrid').clientWidth }));
        nInfo.a = a;
        if (a.cards !== 6 || a.ok !== 2 || a.got !== 1 || a.play !== 2 || !a.tab || !/노래 2\/6/.test(a.stat) || a.sw > a.cw + 1) nBad.push('수첩 ' + JSON.stringify(a));
        await page.click('.snC1132[data-snc="3"] .snP');
        const pl = await page.waitForFunction(() => { const c = document.querySelector('.snC1132[data-snc="3"]'); return c && c.classList.contains('play') ? window.__dbg.SN1132.n.play : 0; }, null, { timeout: 3000, polling: 50 }).then(h => h.jsonValue()).catch(() => 0);
        nInfo.play = pl; if (pl !== 1) nBad.push('들어 보기 ' + pl);
        await page.click('.snC1132[data-snc="1"] .snO');
        await page.waitForFunction(() => { const b = document.querySelector('.snBig1132'); if (!b) return false; const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; }, null, { timeout: 8000, polling: 200 }).catch(() => {});
        const c = await P(() => { const b = document.querySelector('.snBig1132'), r = b && b.getBoundingClientRect(); return { t: b && b.innerText.replace(/\n/g, ' '), r: r && [r.left, r.top, r.right, r.bottom].map(Math.round), p: !!(b && b.querySelector('[data-snp1132]')) }; });
        nInfo.c = c.r;
        if (!c.t || !/말매미/.test(c.t) || !/처음 들은 날/.test(c.t) || !/가장 큰 매미/.test(c.t) || !c.p) nBad.push('크게 보기 ' + JSON.stringify(c));
        else if (c.r[1] < 0 || c.r[3] > vp.height + 1 || c.r[0] < 0 || c.r[2] > vp.width) nBad.push('크게 보기 화면 밖 ' + JSON.stringify(c.r));
        await page.click('.snC1132[data-snc="5"] .snO');
        const d = await P(() => { const b = document.querySelector('.snBig1132'); return b && b.innerText.replace(/\n/g, ' '); });
        if (!d || !/아직 못 들은 노래/.test(d) || !/뉴질랜드/.test(d) || /들어 보기/.test(d)) nBad.push('못 들은 칸 ' + d);
        await page.click('.snBig1132 [data-snx1132]');
        if (await P(() => !!document.querySelector('.snBig1132'))) nBad.push('닫기 안 됨');
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (sv0 && sv1) { const j0 = JSON.parse(sv0), j1 = JSON.parse(sv1); if (JSON.stringify(j0.trk && j0.trk.sn1132) !== JSON.stringify(j1.trk && j1.trk.sn1132) || j0.coins !== j1.coins) nBad.push('수첩 열었는데 저장 바뀜'); }
        const er = await P(() => window.__dbg.SN1132.err || window.__dbg.CR1131.err); if (er) nBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`곤충 노래 수첩 (v1.132) ${tag}: 들은 뒤 도감 '노래' 탭·6칸·처음 들은 날·소리 따라 찾은 수·길잡이, 들어 보기(막대 움직임·저장 그대로), 크게 보기(이야기)·못 들은 칸 힌트·화면 안·닫기`, !nBad.length, nBad.length ? nBad.slice(0, 4).join(' / ') : JSON.stringify(nInfo));
    }
  }
  if (!QUICK && (!PART || PART === 14)) {
    // v1.133 숲속 거미줄 관찰: 자동 점검에선 저절로 안 나오고, 나무 옆 거미줄(이름표 '반짝이는 게 있어요'·화면 안·버튼/왼쪽 위와 안 겹침),
    // 3m 안이면 살펴보기(처음 🪙10·기록 k·N), 산왕거미는 가운데로 달려옴, 그물 짜는 거미는 조금씩 짜다 다 짬, 길잡이·거미줄 찾기, 지역 바꾸면 정리
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const wBad = [], wInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.csClear1126(); D.wbClear1133(); }); await sleep(2500);
        const auto = await P(() => ({ n: window.__dbg.WB1133.list.length, noAuto: window.__dbg.WB1133.noAuto }));
        if (auto.n || !auto.noAuto) wBad.push('자동 ' + JSON.stringify(auto));
        const put = (id, dd) => P(([id, dd]) => { const D = window.__dbg, S = D.WB1133.list.find(q => q.id === id); if (!S) return -1; const p = D.player, a = -S.grp.rotation.y;
          const nx = -Math.sin(a), nz = Math.cos(a), sg = ((p.x - S.x) * nx + (p.z - S.z) * nz) >= 0 ? 1 : -1; p.x = S.x + nx * sg * dd; p.z = S.z + nz * sg * dd; D.wbAim1133(S); return Math.hypot(p.x - S.x, p.z - S.z); }, [id, dd]);
        const spawn = k => P(k => { const s = window.__dbg.wbSpawn1133({ kind: k, dist: 8, face: 1, force: 1 }); return s ? s.id : 0; }, k);
        const c0 = await P(() => window.__dbg.save.coins);
        const t1 = await spawn('tiger'); await put(t1, 6);
        const lab = await page.waitForFunction(() => { const D = window.__dbg, l = D.WB1133.lab, el = document.querySelector('#wb1133.on'); if (!l || !el) return null; const r = el.getBoundingClientRect(); return { t: l.t, r: [r.left, r.top, r.right, r.bottom].map(Math.round) }; }, null, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        wInfo.lab = lab;
        if (!lab || !/반짝이는 게 있어요/.test(lab.t) || lab.r[0] < 0 || lab.r[1] < 0 || lab.r[2] > vp.width || lab.r[3] > vp.height) wBad.push('이름표 ' + JSON.stringify(lab));
        else { const hit = await P(r => { const out = []; for (const q of [...document.querySelectorAll('button,[role=button]'), document.querySelector('#tl')]) { if (!q || q.closest('.ov')) continue; const b = q.getBoundingClientRect(), cs = getComputedStyle(q); if (b.width < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue; if (r[0] < b.right && b.left < r[2] && r[1] < b.bottom && b.top < r[3]) out.push(q.id || q.className); } return out; }, lab.r); if (hit.length) wBad.push('이름표 겹침 ' + hit.join(',')); }
        await put(t1, 1.8);
        const r1 = await page.waitForFunction(() => { const r = window.__dbg.save.trk.wb1133; return r && r.k && r.k.tiger ? JSON.parse(JSON.stringify(r)) : null; }, null, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        const c1 = await P(() => window.__dbg.save.coins); wInfo.r1 = r1; wInfo.dc = c1 - c0;
        if (!r1 || !/^\d{4}-\d{2}-\d{2}$/.test(r1.k.tiger) || r1.N !== 1 || r1.n !== 1 || c1 - c0 < 10) wBad.push('살펴보기 ' + JSON.stringify({ r1, dc: c1 - c0 }));
        const g1 = await spawn('garden'); await put(g1, 5); await sleep(400);
        const e0 = await P(id => { const s = window.__dbg.WB1133.list.find(q => q.id === id); return s ? Math.hypot(s.sp.position.x, s.sp.position.y) : -1; }, g1);
        await put(g1, 1.8);
        // 느린 CI(소프트웨어 WebGL)는 게임 시간이 아주 느리게 가요 → 달려오기 시작(run)·조금 움직임을 본 뒤, 남은 달리기는 시간을 당겨 끝까지
        const eR = await page.waitForFunction(id => { const s = window.__dbg.WB1133.list.find(q => q.id === id); if (!s || !s.obs) return null; return s.run != null || Math.hypot(s.sp.position.x, s.sp.position.y) < 0.02 ? { run: s.run != null } : null; }, g1, { timeout: 15000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
        const eM = eR ? await page.waitForFunction(([id, e0]) => { const s = window.__dbg.WB1133.list.find(q => q.id === id); const d = Math.hypot(s.sp.position.x, s.sp.position.y); return d < e0 - 0.01 ? d + 0.001 : null; }, [g1, e0], { timeout: 20000, polling: 100 }).then(h => h.jsonValue()).catch(() => null) : null;
        await P(id => { const s = window.__dbg.WB1133.list.find(q => q.id === id); if (s && s.run != null) s.run -= 5; }, g1);
        const e1 = await page.waitForFunction(id => { const s = window.__dbg.WB1133.list.find(q => q.id === id); if (!s || !s.obs) return null; const d = Math.hypot(s.sp.position.x, s.sp.position.y); return d < 0.02 ? d + 0.001 : null; }, g1, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        wInfo.edge = [e0, eR, eM, e1];
        if (!(e0 > 0.5) || !eR || eM == null || e1 == null) wBad.push('산왕거미 ' + JSON.stringify([e0, eR, eM, e1, await P(id => { const s = window.__dbg.WB1133.list.find(q => q.id === id); return s ? { obs: s.obs, run: s.run, now: window.__dbg.now } : null; }, g1)]));
        if (vp.width > vp.height) {
          await P(() => window.__dbg.WB1133.list.forEach(s => { if (!s.obs) s.obs = true; }));
          const j1 = await P(() => { const s = window.__dbg.wbSpawn1133({ kind: 'joro', dist: 14, force: 1 }); return s ? s.id : 0; });
          const goal = await P(() => window.__dbg.goals1127().filter(x => x.k === 'wb1133').map(x => x.t + '|' + x.go)); wInfo.goal = goal;
          if (!j1 || goal.length !== 1 || !/거미줄 2\/4/.test(goal[0])) wBad.push('길잡이 ' + JSON.stringify(goal));
          await P(() => { window.__dbg.player.yaw += 2; window.__dbg.goGo1127('wb1133'); });
          const aim = await P(id => { const D = window.__dbg, s = D.WB1133.list.find(q => q.id === id), p = D.player; const y = Math.atan2(-(s.x - p.x), -(s.z - p.z)); return Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))); }, j1);
          if (!(aim < 0.05)) wBad.push('거미줄 찾기 ' + aim);
        }
        const s1 = await spawn('spin'); await put(s1, 6);
        await P(id => { const s = window.__dbg.WB1133.list.find(q => q.id === id); s.born -= 30; }, s1);
        const sp0 = await page.waitForFunction(id => { const s = window.__dbg.WB1133.list.find(q => q.id === id); if (!s || s.prog <= 0.35 || s.prog >= 1) return null; const dr = s.W.geo.drawRange.count; return dr > s.W.radialV && dr < s.W.total ? { p: s.prog, dr, t: s.W.total } : null; }, s1, { timeout: 10000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
        await P(id => { const s = window.__dbg.WB1133.list.find(q => q.id === id); s.born -= 200; }, s1);
        const sp1 = await page.waitForFunction(id => { const s = window.__dbg.WB1133.list.find(q => q.id === id); return s && s.prog >= 1 && s.dew.visible ? { spun: window.__dbg.WB1133.n.spun, dr: s.W.geo.drawRange.count, t: s.W.total } : null; }, s1, { timeout: 10000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
        wInfo.spin = [sp0, sp1];
        if (!sp0 || !sp1 || sp1.spun < 1 || sp1.dr < sp1.t) wBad.push('그물 짜기 ' + JSON.stringify([sp0, sp1]));
        if (vp.width > vp.height) {
          await P(() => window.__dbg.travel('alps')); await sleep(3000);
          const left = await P(() => window.__dbg.WB1133.list.length); if (left) wBad.push('지역 바꿔도 남음 ' + left);
        }
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1') || '{}'); return j.trk && j.trk.wb1133 ? Object.keys(j.trk.wb1133.k || {}) : null; }); wInfo.sv = sv;
        if (!sv || !sv.includes('tiger') || !sv.includes('garden')) wBad.push('저장 ' + JSON.stringify(sv));
        const er = await P(() => window.__dbg.WB1133.err); if (er) wBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) wBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { wBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`숲속 거미줄 관찰 (v1.133) ${tag}: 자동 점검에선 안 나오고, 나무 옆 거미줄 이름표(화면 안·버튼과 안 겹침), 3m 안 살펴보기(처음 🪙10·기록), 산왕거미 가운데로, 그물 짜는 거미가 조금씩 짜서 다 짬${vp.width > vp.height ? ', 길잡이·거미줄 찾기·지역 바꾸면 정리' : ''}`, !wBad.length, wBad.length ? wBad.slice(0, 4).join(' / ') : JSON.stringify(wInfo));
    }
  }
  if (!QUICK && (!PART || PART === 15)) {
    // v1.134 거미줄 노트: 거미줄을 보기 전엔 탭 없음, 살펴보면 본 수 c가 채워지고(옛 기록 그대로), 도감 '🕸️ 거미줄' 탭 4칸(본 2·못 본 2),
    // 크게 보기(처음 본 날·본 수)·그물 짜는 순서 애니메이션, 근처 거미줄이면 '거미줄 찾기', 길잡이, 탭을 열어도 저장 그대로, 넘침 없음
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const nBad = [], nInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.WB1133.noAuto = true; D.csClear1126(); D.wbClear1133(); }); await sleep(500);
        await P(() => window.__dbg.goGo1134('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => !!document.querySelector('#dTabs [data-r="wb1134"]')); if (t0) nBad.push('보기 전 탭 있음');
        await P(() => window.__dbg.closeDex1134()); await closeAll();
        await P(() => { window.__dbg.save.trk.wb1133 = { k: { tiger: '2026-12-01' }, N: 2, d: '2000-01-01', n: 2 }; });
        await P(() => { const D = window.__dbg, s = D.wbSpawn1133({ kind: 'joro', dist: 8, face: 1, force: 1 }), p = D.player, dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz); p.x = s.x + dx / d * 1.8; p.z = s.z + dz / d * 1.8; });
        const r1 = await page.waitForFunction(() => { const r = window.__dbg.save.trk.wb1133; return r && r.k && r.k.joro ? JSON.parse(JSON.stringify(r)) : null; }, null, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.r1 = r1;
        if (!r1 || r1.k.tiger !== '2026-12-01' || !r1.c || r1.c.joro !== 1 || r1.c.tiger || r1.N !== 3) nBad.push('기록 ' + JSON.stringify(r1));
        const goal = await P(() => window.__dbg.goals1134().filter(x => x.k === 'wnbook1134').map(x => x.t + '|' + x.go)); nInfo.goal = goal;
        if (goal.length !== 1 || !/거미줄 노트 2\/4\|dex:wb1134/.test(goal[0])) nBad.push('길잡이 ' + JSON.stringify(goal));
        await P(() => { const D = window.__dbg; D.wbClear1133(); D.csStand1126(9); D.wbSpawn1133({ kind: 'garden', dist: 12, force: 1 }); });
        await closeAll(); await P(() => window.__dbg.goGo1134('dex:wb1134'));
        const box = await page.waitForFunction(() => { if (!document.querySelector('#dex.on .wnIntro')) return null; const g = document.querySelector('#dGrid'); return { cards: document.querySelectorAll('.wnC1134').length, ok: document.querySelectorAll('.wnC1134.ok').length, tab: !!document.querySelector('#dTabs [data-r="wb1134"].on'), go: !!document.querySelector('[data-wn1134go]'), over: g.scrollWidth - g.clientWidth }; }, null, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.box = box;
        if (!box || box.cards !== 4 || box.ok !== 2 || !box.tab || !box.go || box.over > 1) nBad.push('노트 ' + JSON.stringify(box));
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await page.click('.wnC1134[data-wn1134="1"]');
        const big = await page.waitForFunction(() => { const b = document.querySelector('.wnBig1134.ok'); return b ? b.innerText.replace(/\n/g, ' ') : null; }, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.big = big && big.slice(0, 60);
        if (!big || !/무당거미 그물/.test(big) || !/본 수 1번/.test(big) || !/처음 본 날 \d+월 \d+일/.test(big)) nBad.push('크게 보기 ' + big);
        await page.click('[data-wnd1134]');
        const dr = await page.waitForFunction(() => { const b = document.querySelector('.wnBig1134.draw'); if (!b) return null; const o = parseFloat(getComputedStyle(b.querySelector('.wnRad')).strokeDashoffset); return o > 0.5 && o < 99.5 ? o : null; }, null, { timeout: 8000, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.draw = dr; if (dr == null) nBad.push('그물 짜는 순서 안 그려짐');
        await page.click('.wnC1134[data-wn1134="3"]'); await sleep(300);
        const b3 = await P(() => ({ no: !!document.querySelector('.wnBig1134.no'), draw: !!document.querySelector('[data-wnd1134]') }));
        if (!b3.no || b3.draw) nBad.push('못 본 칸 ' + JSON.stringify(b3));
        await P(() => document.querySelector('#dTabs button[data-r="korea"]')?.click()); await sleep(300);
        const k1 = await P(() => ({ on: document.body.classList.contains('wb1134on'), intro: !!document.querySelector('.wnIntro') })); if (k1.on || k1.intro) nBad.push('다른 탭 ' + JSON.stringify(k1));
        await P(() => document.querySelector('#dTabs button[data-r="wb1134"]')?.click()); await sleep(300);
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1')); if (sv0 !== sv1) nBad.push('탭 열면 저장 바뀜');
        if (vp.width > vp.height) {
          const y0 = await P(() => { window.__dbg.player.yaw += 2; return window.__dbg.player.yaw; });
          await page.click('[data-wn1134go]'); await sleep(400);
          const go = await P(() => { const D = window.__dbg, s = D.WB1133.list[0], p = D.player, y = Math.atan2(-(s.x - p.x), -(s.z - p.z)); return { dex: !!document.querySelector('#dex.on'), aim: Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))) }; });
          nInfo.go = go; if (go.dex || !(go.aim < 0.05)) nBad.push('거미줄 찾기 ' + JSON.stringify(go));
        }
        const er = await P(() => window.__dbg.WN1134.err || window.__dbg.WB1133.err); if (er) nBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`거미줄 노트 (v1.134) ${tag}: 보기 전 탭 없음, 살펴보면 본 수 기록(옛 기록 그대로), 도감 거미줄 탭 4칸·크게 보기(처음 본 날·본 수)·그물 짜는 순서, 못 본 칸 힌트, 길잡이, 탭 열어도 저장 그대로${vp.width > vp.height ? ', 거미줄 찾기' : ''}`, !nBad.length, nBad.length ? nBad.slice(0, 4).join(' / ') : JSON.stringify(nInfo));
    }
  }
  if (!QUICK && (!PART || PART === 15)) {
    // v1.135 개미 행렬 따라가기: 자동 점검에선 저절로 안 나오고, 내 앞 땅에 개미 행렬(이름표 '개미 행렬이 있어요'·화면 안·버튼/왼쪽 위와 안 겹침), 개미가 움직임,
    // 행렬을 따라 걸으면 체크포인트·개미집 ✓, 두 끝을 다 보고 3/4 넘게 따라가면 성공(처음 🪙15·기록 k·c), 길잡이·개미 행렬 찾기, 지역 바꾸면 정리
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const aBad = [], aInfo = {}, tag = vp.width + 'x' + vp.height, kind = vp.width > vp.height ? 'crumb' : 'aphid';
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.WB1133.noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); }); await sleep(2500);
        const auto = await P(() => ({ n: window.__dbg.AT1135.list.length, noAuto: window.__dbg.AT1135.noAuto }));
        if (auto.n || !auto.noAuto) aBad.push('자동 ' + JSON.stringify(auto));
        const c0 = await P(() => window.__dbg.save.coins);
        const sp = await P(k => { const D = window.__dbg, s = D.atSpawn1135({ kind: k, dist: 7, face: 1, force: 1 }); if (!s) return null; D.atAim1135(s); D.player.pitch = -0.35; return { id: s.id, L: Math.round(s.P.L * 10) / 10, N: s.N }; }, kind);
        aInfo.sp = sp;
        if (!sp || sp.N < 16 || !(sp.L > 8)) aBad.push('행렬 ' + JSON.stringify(sp));
        else {
          const lab = await page.waitForFunction(() => { const D = window.__dbg, l = D.AT1135.lab, el = document.querySelector('#at1135.on'); if (!l || !el) return null; const r = el.getBoundingClientRect(); return { t: l.t, r: [r.left, r.top, r.right, r.bottom].map(Math.round) }; }, null, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          aInfo.lab = lab;
          if (!lab || !/개미 행렬이 있어요/.test(lab.t) || lab.r[0] < 0 || lab.r[1] < 0 || lab.r[2] > vp.width || lab.r[3] > vp.height) aBad.push('이름표 ' + JSON.stringify(lab));
          else { const hit = await P(r => { const out = []; for (const q of [...document.querySelectorAll('button,[role=button]'), document.querySelector('#tl')]) { if (!q || q.closest('.ov')) continue; const b = q.getBoundingClientRect(), cs = getComputedStyle(q); if (b.width < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue; if (r[0] < b.right && b.left < r[2] && r[1] < b.bottom && b.top < r[3]) out.push(q.id || q.className); } return out; }, lab.r); if (hit.length) aBad.push('이름표 겹침 ' + hit.join(',')); }
          // 개미가 움직여요(느린 CI는 게임 시간이 느려서 조금만 움직여도 인정)
          const m0 = await P(() => window.__dbg.AT1135.list[0].moved);
          const m1 = await page.waitForFunction(m0 => { const s = window.__dbg.AT1135.list[0]; return s && s.moved > m0 + 0.01 ? s.moved : null; }, m0, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          aInfo.moved = [m0, m1]; if (m1 == null) aBad.push('개미가 안 움직임 ' + m0);
          // 행렬을 따라 걸어요(체크포인트 24개)
          let miss = -1, mid = null;
          for (let i = 0; i < 24; i++) {
            await P(i => { const D = window.__dbg, s = D.AT1135.list[0], c = s.P.cp[i]; D.player.x = c.x + 0.8; D.player.z = c.z; }, i);
            const ok = await page.waitForFunction(i => { const s = window.__dbg.AT1135.list[0]; return s && (s.vis[i] || s.done) ? true : null; }, i, { timeout: 10000, polling: 100 }).then(() => true).catch(() => false);
            if (!ok) { miss = i; break; }
            if (await P(() => window.__dbg.AT1135.list[0].done)) { aInfo.doneAt = i; break; }
            if (i === 12) mid = await P(() => { const s = window.__dbg.AT1135.list[0]; return { vc: s.vc, endN: s.endN, endF: s.endF, done: s.done }; });
          }
          aInfo.mid = mid;
          if (miss >= 0) aBad.push('따라가기 멈춤 ' + miss + ' ' + JSON.stringify(await P(() => { const D = window.__dbg, s = D.AT1135.list[0]; return s ? { vc: s.vc, p: [D.player.x, D.player.z], y: D.camera.position.y } : null; })));
          if (!mid || mid.vc < 13 || mid.vc >= 24 || !mid.endN || mid.endF || mid.done) aBad.push('중간 ' + JSON.stringify(mid));
          const rec = await page.waitForFunction(k => { const r = window.__dbg.save.trk.at1135; return r && r.k && r.k[k] ? JSON.parse(JSON.stringify(r)) : null; }, kind, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          const c1 = await P(() => window.__dbg.save.coins); aInfo.rec = rec; aInfo.dc = c1 - c0;
          if (!rec || !/^\d{4}-\d{2}-\d{2}$/.test(rec.k[kind]) || rec.N !== 1 || rec.n !== 1 || !rec.c || rec.c[kind] !== 1 || c1 - c0 < 15) aBad.push('성공 ' + JSON.stringify({ rec, dc: c1 - c0 }));
          // 성공 이름표: 먹이 쪽 끝을 보고(방향이 옆이면 화면 밖), 성공 알림·첫 안내 창이 가리면 닫으며 최대 20초 기다려요
          await P(() => { const D = window.__dbg, s = D.AT1135.list[0], c = s.P.cp[23], c2 = s.P.cp[19], p = D.player; p.x = c2.x; p.z = c2.z; p.yaw = Math.atan2(-(c.x - p.x), -(c.z - p.z)); p.pitch = -0.3; });
          let lab2 = null;
          for (let k = 0; k < 20 && !lab2; k++) {
            lab2 = await page.waitForFunction(() => { const l = window.__dbg.AT1135.lab; return l && l.done ? l.t : null; }, null, { timeout: 1000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
            if (!lab2) await P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); });
          }
          if (!lab2) aInfo.lab2why = await P(() => { const D = window.__dbg, s = D.AT1135.list[0], el = document.querySelector('#at1135'); return { done: s && s.done, hide: D.AT1135.hudHide, cls: el && el.className, toast: (document.querySelector('#toast') || {}).textContent, ov: [...document.querySelectorAll('.ov.on')].map(o => o.id) }; });
          aInfo.lab2 = lab2;
          if (vp.width > vp.height) {
            if (!lab2 || !/과자 부스러기 나르기 ✓/.test(lab2)) aBad.push('성공 이름표 ' + lab2 + ' ' + JSON.stringify(aInfo.lab2why));
            const s2 = await P(() => { const s = window.__dbg.atSpawn1135({ kind: 'seed', dist: 14, force: 1 }); return s ? s.id : 0; });
            const goal = await P(() => window.__dbg.goals1127().filter(x => x.k === 'at1135').map(x => x.t + '|' + x.go)); aInfo.goal = goal;
            if (!s2 || goal.length !== 1 || !/개미 행렬 1\/2\|at1135/.test(goal[0])) aBad.push('길잡이 ' + JSON.stringify(goal));
            await P(() => { window.__dbg.player.yaw += 2; window.__dbg.goGo1127('at1135'); });
            const aim = await P(id => { const D = window.__dbg, s = D.AT1135.list.find(q => q.id === id), p = D.player; let bd = 1e9, bc = null; s.P.cp.forEach((c, i) => { if (s.vis[i]) return; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd) { bd = d; bc = c; } });
              const y = Math.atan2(-(bc.x - p.x), -(bc.z - p.z)); return Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))); }, s2);
            if (!(aim < 0.05)) aBad.push('개미 행렬 찾기 ' + aim);
            await P(() => window.__dbg.travel('alps')); await sleep(3000);
            const left = await P(() => window.__dbg.AT1135.list.length); if (left) aBad.push('지역 바꿔도 남음 ' + left);
          }
        }
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1') || '{}'); return j.trk && j.trk.at1135 ? Object.keys(j.trk.at1135.k || {}) : null; }); aInfo.sv = sv;
        if (!sv || !sv.includes(kind)) aBad.push('저장 ' + JSON.stringify(sv));
        const er = await P(() => window.__dbg.AT1135.err); if (er) aBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) aBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { aBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`개미 행렬 따라가기 (v1.135) ${tag}: 자동 점검에선 안 나오고, 내 앞 땅 개미 행렬 이름표(화면 안·버튼과 안 겹침), 개미가 움직임, 따라 걸으면 개미집 ✓, 두 끝+3/4 따라가면 성공(처음 🪙15·기록)${vp.width > vp.height ? ', 길잡이·개미 행렬 찾기·지역 바꾸면 정리' : ''}`, !aBad.length, aBad.length ? aBad.slice(0, 4).join(' / ') : JSON.stringify(aInfo));
    }
  }
  if (!QUICK && (!PART || PART === 15)) {
    // v1.136 새총 조준 토글·조준하면서 걷기: 왼손 조이스틱으로 걷는 중 🪨 톡 → 조준 모드(확대·발사/✕ 버튼, 걷기 안 끊김), 오른손 끌기 = 확대만큼 느린 조준,
    // 발사 버튼·🪨 다시 누르기 = 발사, 돌 끼우는 중엔 조준 유지, ✕·Esc = 쏘지 않고 그만두기, G 키는 누르는 동안 확대(WASD로 걷기)·떼면 발사
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height, wide = vp.width > vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1000);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll();
        await P(() => { const D = window.__dbg; D.setWx('clear', true); D.setNight(false); D.G111.cd = 0; }); await sleep(500); await closeAll();
        const st = () => P(() => { const D = window.__dbg, S = D.SL1120, f = document.querySelector('#slF1136'), x = document.querySelector('#slX1136'); return { aim: S.aim, id: S.id, tog: D.SL1136.tog, fov: +D.camera.fov.toFixed(1), fire: D.V1120.stat.slFire, f: getComputedStyle(f).display, x: getComputedStyle(x).display, act: getComputedStyle(document.querySelector('#act')).visibility, joy: D.joy1136() }; });
        const ctr = sel => P(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width]; }, sel);
        const ready = () => P(() => { window.__dbg.G111.cd = 0; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); try { window.__dbg.cine.skip = true; } catch (e) {} });
        const finger = (type, id, x, y) => P(([type, id, x, y]) => { document.querySelector('#touch').dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 71, clientX: x, clientY: y, bubbles: true, cancelable: true })); }, [type, id, x, y]);
        const pos = () => P(() => [window.__dbg.player.x, window.__dbg.player.z]);
        const movedFrom = (p0, d) => page.waitForFunction(([p0, d]) => { const p = window.__dbg.player; return Math.hypot(p.x - p0[0], p.z - p0[1]) > d ? Math.hypot(p.x - p0[0], p.z - p0[1]) : null; }, [p0, d], { timeout: 15000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
        const gb = await ctr('#bGad');
        if (!(gb[2] > 40)) sBad.push('새총 버튼 ' + gb[2]);
        else {
          // 1) 왼손 조이스틱으로 앞으로 걷는 중에 🪨 톡 → 조준 모드, 걷기는 그대로
          const jx = Math.round(vp.width * 0.16), jy = Math.round(vp.height * 0.72);
          await finger('pointerdown', 71, jx, jy); await finger('pointermove', 71, jx, jy - 60);
          const j0 = await P(() => window.__dbg.joy1136());
          if (j0.id !== 71 || !(j0.y < -0.8)) sBad.push('조이스틱 ' + JSON.stringify(j0));
          const f0 = (await st()).fire;
          await page.mouse.click(gb[0], gb[1]);
          await page.waitForFunction(() => window.__dbg.SL1120.aim && window.__dbg.SL1136.tog && window.__dbg.camera.fov < 45, null, { timeout: 10000, polling: 100 }).catch(() => {});
          const s1 = await st(); sInfo.tog = s1;
          if (!s1.aim || !s1.tog || s1.id !== 'tog' || s1.fov > 45 || s1.f !== 'grid' || s1.x !== 'grid' || s1.act !== 'hidden' || s1.fire !== f0) sBad.push('톡 = 조준 모드 ' + JSON.stringify(s1));
          if (s1.joy.id !== 71 || !(s1.joy.y < -0.8)) sBad.push('조준 시작에 조이스틱 끊김 ' + JSON.stringify(s1.joy));
          const p0 = await pos(); const mv = await movedFrom(p0, 0.6); const s1b = await st(); sInfo.walk = mv && +mv.toFixed(2);
          if (mv == null || !s1b.aim) sBad.push('조준 중 걷기 ' + JSON.stringify({ mv, aim: s1b.aim, joy: s1b.joy }));
          // 발사·취소 버튼: 화면 안, 다른 보이는 버튼과 안 겹침, 48px 이상
          const lay = await P(() => { const out = [], me = ['slF1136', 'slX1136'].map(i => document.getElementById(i)), R = me.map(e => e.getBoundingClientRect());
            R.forEach((r, i) => { if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push(me[i].id + ' 화면 밖'); if (Math.min(r.width, r.height) < 47.5) out.push(me[i].id + ' 작음 ' + Math.round(r.width)); });
            for (const q of document.querySelectorAll('button,[role=button]')) { if (me.includes(q) || q.closest('.ov')) continue; const b = q.getBoundingClientRect(), cs = getComputedStyle(q); if (b.width < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
              R.forEach((r, i) => { if (Math.min(r.right, b.right) - Math.max(r.left, b.left) > 2 && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 2) out.push(me[i].id + '×' + (q.id || q.className)); }); }
            return out; });
          if (lay.length) sBad.push('버튼 자리 ' + lay.join(','));
          // 2) 오른손으로 화면 끌기 = 조준(확대 중이라 덜 돌아요)
          const y0 = await P(() => window.__dbg.player.yaw), lx = Math.round(vp.width * 0.62), ly = Math.round(vp.height * 0.4);
          await finger('pointerdown', 72, lx, ly); await finger('pointermove', 72, lx + 40, ly); await finger('pointerup', 72, lx + 40, ly);
          const dy = Math.abs((await P(() => window.__dbg.player.yaw)) - y0); sInfo.look = +dy.toFixed(3);
          if (!(dy > 0.03 && dy < 0.2)) sBad.push('조준 끌기 ' + dy.toFixed(3));
          const s2 = await st(); if (!s2.aim || s2.joy.id !== 71) sBad.push('끌기 뒤 ' + JSON.stringify(s2));
          // 3) 발사 버튼 → 발사·확대 풀림, 걷기는 그대로
          const fb = await ctr('#slF1136');
          await page.mouse.click(fb[0], fb[1]);
          await page.waitForFunction(() => !window.__dbg.SL1120.aim && window.__dbg.camera.fov > 70, null, { timeout: 10000, polling: 100 }).catch(() => {});
          const s3 = await st(); sInfo.fireBtn = { fire: s3.fire - f0, fov: s3.fov };
          if (s3.aim || s3.fire !== f0 + 1 || s3.fov < 70 || s3.f !== 'none' || s3.x !== 'none' || s3.act === 'hidden') sBad.push('발사 버튼 ' + JSON.stringify(s3));
          if (s3.joy.id !== 71) sBad.push('발사 뒤 조이스틱 ' + JSON.stringify(s3.joy));
          await finger('pointerup', 71, jx, jy - 60);
          const j1 = await P(() => window.__dbg.joy1136()); if (j1.id !== null || j1.y !== 0) sBad.push('조이스틱 놓기 ' + JSON.stringify(j1));
          // 4) 🪨 톡 → 🪨 다시 톡 = 발사
          await ready(); await page.mouse.click(gb[0], gb[1]);
          await page.waitForFunction(() => window.__dbg.SL1136.tog, null, { timeout: 8000, polling: 100 }).catch(() => {});
          const s4a = await st();
          await page.mouse.click(gb[0], gb[1]); await sleep(300);
          const s4 = await st(); sInfo.again = { a: s4a.tog, fire: s4.fire - s3.fire };
          if (!s4a.tog || s4.aim || s4.fire !== s3.fire + 1) sBad.push('🪨 다시 = 발사 ' + JSON.stringify([s4a, s4]));
          // 5) 돌 끼우는 중 발사 → 조준 유지, ✕ → 쏘지 않고 그만두기
          await page.waitForFunction(() => window.__dbg.camera.fov > 70, null, { timeout: 10000, polling: 100 }).catch(() => {});
          await ready(); await page.mouse.click(gb[0], gb[1]);
          await page.waitForFunction(() => window.__dbg.SL1136.tog, null, { timeout: 8000, polling: 100 }).catch(() => {});
          await P(() => { window.__dbg.G111.cd = 5; }); await page.mouse.click(fb[0], fb[1]); await sleep(200);
          const s5a = await st(); await P(() => { window.__dbg.G111.cd = 0; });
          if (!s5a.aim || !s5a.tog || s5a.fire !== s4.fire) sBad.push('돌 끼우는 중 ' + JSON.stringify(s5a));
          const xb = await ctr('#slX1136'); await page.mouse.click(xb[0], xb[1]);
          await page.waitForFunction(() => !window.__dbg.SL1120.aim && window.__dbg.camera.fov > 70, null, { timeout: 10000, polling: 100 }).catch(() => {});
          const s5 = await st(); sInfo.cancel = { aim: s5.aim, fire: s5.fire - s4.fire, fov: s5.fov };
          if (s5.aim || s5.fire !== s4.fire || s5.fov < 70 || s5.f !== 'none') sBad.push('✕ 그만두기 ' + JSON.stringify(s5));
          if (wide) {
            // 6) 컴퓨터: 조준 모드에서 Esc = 그만두기, G 키 누르는 동안 확대 + WASD 걷기 → 떼면 발사
            await ready(); await page.mouse.click(gb[0], gb[1]);
            await page.waitForFunction(() => window.__dbg.SL1136.tog, null, { timeout: 8000, polling: 100 }).catch(() => {});
            await page.keyboard.press('Escape'); await sleep(200);
            const s6a = await st(); if (s6a.aim || s6a.fire !== s5.fire) sBad.push('Esc ' + JSON.stringify(s6a));
            await page.waitForFunction(() => window.__dbg.camera.fov > 70, null, { timeout: 10000, polling: 100 }).catch(() => {});
            await ready(); await page.keyboard.down('g');
            await page.waitForFunction(() => window.__dbg.SL1120.aim && window.__dbg.SL1120.id === 'key' && window.__dbg.camera.fov < 45, null, { timeout: 10000, polling: 100 }).catch(() => {});
            const s6b = await st(); const p1 = await pos(); await page.keyboard.down('w'); const mk = await movedFrom(p1, 0.6); await page.keyboard.up('w');
            const s6c = await st(); await page.keyboard.up('g'); await sleep(300); const s6 = await st();
            sInfo.key = { aim: s6b.aim, id: s6b.id, mv: mk && +mk.toFixed(2), fire: s6.fire - s5.fire };
            if (!s6b.aim || s6b.id !== 'key' || s6b.f !== 'none' || mk == null || !s6c.aim || s6.aim || s6.fire !== s5.fire + 1) sBad.push('G 키 ' + JSON.stringify([s6b, mk, s6c.aim, s6]));
          }
          sInfo.n = await P(() => window.__dbg.SL1136.n);
        }
        const er = await P(() => window.__dbg.SL1136.err || window.__dbg.V1120.err); if (er) sBad.push('오류 ' + String(er).slice(0, 200));
        const sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1') || '{}').v); if (sv !== 13) sBad.push('저장 v ' + sv);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`새총 조준 토글·조준하면서 걷기 (v1.136) ${tag}: 걷는 중 🪨 톡 = 조준 모드(걷기 안 끊김·발사/✕ 버튼), 오른손 끌기 조준, 발사 버튼·🪨 다시 = 발사, 돌 끼우는 중 조준 유지, ✕ = 그만두기${wide ? ', Esc·G 키 누르는 동안 WASD 걷기·떼면 발사' : ''}`, !sBad.length, sBad.length ? sBad.slice(0, 5).join(' / ') : JSON.stringify(sInfo));
    }
  }
  if (!QUICK && (!PART || PART === 15)) {
    // v1.137 개미 행렬 노트: 행렬을 따라가기 전엔 탭 없음, 다 따라가면 기록(옛 기록 그대로·따라간 수), 도감 '🐜 개미' 탭 4칸(본 2·못 본 2),
    // 크게 보기(나르는 것·따라간 수·처음 본 날)·개미 행렬 보기(그림 속 개미가 움직임), 못 본 칸 힌트, 근처 행렬이면 '개미 행렬 찾기', 길잡이, 탭을 열어도 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const nBad = [], nInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.WB1133.noAuto = true; D.AT1135.noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); }); await sleep(500);
        await P(() => window.__dbg.goGo1137('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => !!document.querySelector('#dTabs [data-r="at1137"]')); if (t0) nBad.push('따라가기 전 탭 있음');
        await P(() => window.__dbg.closeDex1137()); await closeAll();
        await P(() => { window.__dbg.save.trk.at1135 = { k: { crumb: '2026-12-01' }, c: { crumb: 2 }, N: 2, d: '2000-01-01', n: 2 }; });
        const r1 = await P(() => { const D = window.__dbg, s = D.atSpawn1135({ kind: 'seed', dist: 8, face: 1, force: 1 }); if (!s) return null; D.atDone1135(s); return JSON.parse(JSON.stringify(D.save.trk.at1135)); });
        nInfo.r1 = r1;
        if (!r1 || r1.k.crumb !== '2026-12-01' || !r1.k.seed || !r1.c || r1.c.seed !== 1 || r1.c.crumb !== 2 || r1.N !== 3) nBad.push('기록 ' + JSON.stringify(r1));
        const goal = await P(() => window.__dbg.goals1137().filter(x => x.k === 'atbook1137').map(x => x.t + '|' + x.go)); nInfo.goal = goal;
        if (goal.length !== 1 || !/개미 노트 2\/4\|dex:at1137/.test(goal[0])) nBad.push('길잡이 ' + JSON.stringify(goal));
        await P(() => { const D = window.__dbg; D.atClear1135(); D.csStand1126(9); D.atSpawn1135({ kind: 'crumb', dist: 10, force: 1 }); });
        await closeAll(); await P(() => window.__dbg.goGo1137('dex:at1137'));
        const box = await page.waitForFunction(() => { if (!document.querySelector('#dex.on .anIntro')) return null; const g = document.querySelector('#dGrid'); return { cards: document.querySelectorAll('.anC1137').length, ok: document.querySelectorAll('.anC1137.ok').length, tab: !!document.querySelector('#dTabs [data-r="at1137"].on'), go: !!document.querySelector('[data-an1137go]'), over: g.scrollWidth - g.clientWidth }; }, null, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.box = box;
        if (!box || box.cards !== 4 || box.ok !== 2 || !box.tab || !box.go || box.over > 1) nBad.push('노트 ' + JSON.stringify(box));
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await page.click('.anC1137[data-an1137="1"]');
        const big = await page.waitForFunction(() => { const b = document.querySelector('.anBig1137.ok'); return b ? b.innerText.replace(/\n/g, ' ') : null; }, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.big = big && big.slice(0, 60);
        if (!big || !/제비꽃 씨앗 나르기/.test(big) || !/따라간 수 1번/.test(big) || !/처음 본 날 \d+월 \d+일/.test(big)) nBad.push('크게 보기 ' + big);
        const tf0 = await P(() => document.querySelector('.anBig1137 .anA')?.getAttribute('transform'));
        await page.click('[data-anm1137]');
        const mv = await page.waitForFunction(t0 => { const a = document.querySelector('.anBig1137.march .anA'); if (!a) return null; const t = a.getAttribute('transform'); return t !== t0 ? t : null; }, tf0, { timeout: 8000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.march = mv; if (!mv) nBad.push('개미 행렬 보기 안 움직임');
        await page.click('.anC1137[data-an1137="3"]'); await sleep(300);
        const b3 = await P(() => ({ no: !!document.querySelector('.anBig1137.no'), m: !!document.querySelector('[data-anm1137]'), raf: window.__dbg.AN1137.raf }));
        if (!b3.no || b3.m || b3.raf) nBad.push('못 본 칸 ' + JSON.stringify(b3));
        await P(() => document.querySelector('#dTabs button[data-r="korea"]')?.click()); await sleep(300);
        const k1 = await P(() => ({ on: document.body.classList.contains('at1137on'), intro: !!document.querySelector('.anIntro') })); if (k1.on || k1.intro) nBad.push('다른 탭 ' + JSON.stringify(k1));
        await P(() => document.querySelector('#dTabs button[data-r="at1137"]')?.click()); await sleep(300);
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1')); if (sv0 !== sv1) nBad.push('탭 열면 저장 바뀜');
        if (vp.width > vp.height) {
          await P(() => { window.__dbg.player.yaw += 2; });
          await page.click('[data-an1137go]'); await sleep(400);
          const go = await P(() => { const D = window.__dbg, s = D.AT1135.list[0], p = D.player; let bd = 1e9, bc = null; s.P.cp.forEach((c, i) => { if (s.vis[i]) return; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd) { bd = d; bc = c; } }); const y = Math.atan2(-(bc.x - p.x), -(bc.z - p.z)); return { dex: !!document.querySelector('#dex.on'), aim: Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))) }; });
          nInfo.go = go; if (go.dex || !(go.aim < 0.05)) nBad.push('개미 행렬 찾기 ' + JSON.stringify(go));
        }
        const er = await P(() => window.__dbg.AN1137.err || window.__dbg.AT1135.err); if (er) nBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`개미 행렬 노트 (v1.137) ${tag}: 따라가기 전 탭 없음, 다 따라가면 기록(옛 기록 그대로·따라간 수), 도감 개미 탭 4칸·크게 보기(나르는 것·따라간 수·처음 본 날)·개미 행렬 보기, 못 본 칸 힌트, 길잡이, 탭 열어도 저장 그대로${vp.width > vp.height ? ', 개미 행렬 찾기' : ''}`, !nBad.length, nBad.length ? nBad.slice(0, 4).join(' / ') : JSON.stringify(nInfo));
    }
  }
  if (!QUICK && (!PART || PART === 15)) {
    // v1.138 물웅덩이 나비: 자동 점검에선 저절로 안 나오고, 내 앞 젖은 흙에 나비 무리(이름표 '나비들이 물을 마셔요'·화면 안·버튼과 안 겹침), 날개가 움직임,
    // (가로 폰) 뛰어가면 놀라 날아감(기록 f) → 다시 돌아옴, 살금살금(Shift+W) 다가가 멈추면 관찰 성공(처음 🪙15·기록 k·c), 길잡이·나비 웅덩이 찾기, 지역 바꾸면 정리
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const pBad = [], pInfo = {}, tag = vp.width + 'x' + vp.height, wide = vp.width > vp.height, kind = wide ? 'swallow' : 'blue';
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.WB1133.noAuto = true; D.AT1135.noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); }); await sleep(2500);
        const auto = await P(() => ({ n: window.__dbg.PD1138.list.length, noAuto: window.__dbg.PD1138.noAuto }));
        if (auto.n || !auto.noAuto) pBad.push('자동 ' + JSON.stringify(auto));
        const dist = () => P(() => { const D = window.__dbg, s = D.PD1138.list[0]; return s ? Math.hypot(D.player.x - s.P.x, D.player.z - s.P.z) : -1; });
        const c0 = await P(() => window.__dbg.save.coins);
        const sp = await P(k => { const D = window.__dbg, s = D.pdSpawn1138({ kind: k, dist: 10, face: 1, force: 1 }); if (!s) return null; D.pdAim1138(s); return { id: s.id, n: s.bs.length }; }, kind);
        pInfo.sp = sp;
        if (!sp || sp.n < 2) pBad.push('웅덩이 ' + JSON.stringify(sp));
        else {
          const lab = await page.waitForFunction(() => { const D = window.__dbg, l = D.PD1138.lab, el = document.querySelector('#pd1138.on'); if (!l || !el) return null; const r = el.getBoundingClientRect(); return { t: l.t, r: [r.left, r.top, r.right, r.bottom].map(Math.round) }; }, null, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          pInfo.lab = lab;
          if (!lab || !/나비들이 물을 마셔요/.test(lab.t) || lab.r[0] < 0 || lab.r[1] < 0 || lab.r[2] > vp.width || lab.r[3] > vp.height) pBad.push('이름표 ' + JSON.stringify(lab));
          else { const hit = await P(r => { const out = []; for (const q of [...document.querySelectorAll('button,[role=button]'), document.querySelector('#tl')]) { if (!q || q.closest('.ov')) continue; const b = q.getBoundingClientRect(), cs = getComputedStyle(q); if (b.width < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue; if (r[0] < b.right && b.left < r[2] && r[1] < b.bottom && b.top < r[3]) out.push(q.id || q.className); } return out; }, lab.r); if (hit.length) pBad.push('이름표 겹침 ' + hit.join(',')); }
          // 날개가 움직여요(느린 CI는 게임 시간이 느려서 조금만 바뀌어도 인정)
          const w0 = await P(() => window.__dbg.PD1138.list[0].bs.map(b => b.wings[0].rotation.z));
          const w1 = await page.waitForFunction(w0 => { const s = window.__dbg.PD1138.list[0]; return s && s.bs.some((b, i) => Math.abs(b.wings[0].rotation.z - w0[i]) > 0.005) ? true : null; }, w0, { timeout: 15000, polling: 200 }).then(() => true).catch(() => false);
          if (!w1) pBad.push('날개가 안 움직임');
          if (wide) {
            // 뛰어가면 놀라 날아가요
            await page.keyboard.down('KeyW'); const t0 = Date.now(); let fly = 0; while (Date.now() - t0 < 25000) { fly = await P(() => window.__dbg.PD1138.list[0].fly); if (fly) break; await sleep(100); } await page.keyboard.up('KeyW');
            const sc = await P(() => ({ f: (window.__dbg.save.trk.pd1138 || {}).f, n: window.__dbg.PD1138.n.scare, done: window.__dbg.PD1138.list[0].done })); pInfo.scare = sc;
            if (!fly || sc.f !== 1 || sc.n !== 1 || sc.done) pBad.push('놀라기 ' + JSON.stringify(sc));
            await P(() => { const D = window.__dbg, s = D.PD1138.list[0], p = D.player; s.back = 0; D.pdAim1138(s); });
            // 돌아오기 시작을 본 뒤 내려앉는 연출(게임 시간 2.2초)은 시간을 당겨 끝까지(느린 CI)
            const land = await page.waitForFunction(() => { const s = window.__dbg.PD1138.list[0]; return s && !s.fly && s.landT != null ? true : null; }, null, { timeout: 15000, polling: 100 }).then(() => true).catch(() => false);
            if (!land) pBad.push('돌아오기 시작 안 함');
            await P(() => { const s = window.__dbg.PD1138.list[0]; if (s.landT != null) s.landT -= 5; });
            const back = await page.waitForFunction(() => { const s = window.__dbg.PD1138.list[0]; return s && !s.fly && s.landT == null ? true : null; }, null, { timeout: 15000, polling: 200 }).then(() => true).catch(() => false);
            if (!back) pBad.push('안 돌아옴 ' + JSON.stringify(await P(() => { const s = window.__dbg.PD1138.list[0]; return { fly: s.fly, land: s.landT, back: s.back }; })));
          }
          // 살금살금 다가가 멈추기
          await P(() => { const D = window.__dbg, s = D.PD1138.list[0], p = D.player; const a = Math.atan2(p.x - s.P.x, p.z - s.P.z); p.x = s.P.x + Math.sin(a) * 3.3; p.z = s.P.z + Math.cos(a) * 3.3; D.pdAim1138(s); });
          await closeAll(); await sleep(300);
          const wary = await page.waitForFunction(() => { const l = window.__dbg.PD1138.lab; return l && l.st === 'wary' ? l.t : null; }, null, { timeout: 8000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          pInfo.wary = wary; if (!wary || !/살금살금/.test(wary)) pBad.push('살금살금 이름표 ' + wary);
          await page.keyboard.down('Shift'); await page.keyboard.down('KeyW'); const t1 = Date.now(); let dd = 9, maxSp = 0;
          while (Date.now() - t1 < 30000) { const o = await P(() => { const D = window.__dbg, s = D.PD1138.list[0]; return { d: Math.hypot(D.player.x - s.P.x, D.player.z - s.P.z), sp: D.player.speed }; }); dd = o.d; maxSp = Math.max(maxSp, o.sp); if (dd < 2.2) break; await sleep(50); }
          await page.keyboard.up('KeyW'); await page.keyboard.up('Shift'); pInfo.sneak = [Math.round(dd * 100) / 100, Math.round(maxSp * 100) / 100]; if (!(maxSp > 0.5 && maxSp < 2.2)) pBad.push('살금살금 속도 ' + maxSp);
          const done = await page.waitForFunction(() => window.__dbg.PD1138.list[0].done ? true : null, null, { timeout: 15000, polling: 200 }).then(() => true).catch(() => false);
          if (!done) pBad.push('관찰 ' + JSON.stringify(await P(() => { const D = window.__dbg, s = D.PD1138.list[0]; return { d: Math.hypot(D.player.x - s.P.x, D.player.z - s.P.z), hold: s.hold, fly: s.fly, sp: D.player.speed }; })));
          const rec = await page.waitForFunction(k => { const r = window.__dbg.save.trk.pd1138; return r && r.k && r.k[k] ? JSON.parse(JSON.stringify(r)) : null; }, kind, { timeout: 8000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          const c1 = await P(() => window.__dbg.save.coins); pInfo.rec = rec; pInfo.dc = c1 - c0;
          if (!rec || !/^\d{4}-\d{2}-\d{2}$/.test(rec.k[kind]) || rec.N !== 1 || rec.n !== 1 || !rec.c || rec.c[kind] !== 1 || c1 - c0 < 15 || (wide ? rec.f !== 1 : rec.f)) pBad.push('성공 ' + JSON.stringify({ rec, dc: c1 - c0 }));
          let lab2 = null;
          for (let k = 0; k < 15 && !lab2; k++) {
            lab2 = await page.waitForFunction(() => { const l = window.__dbg.PD1138.lab; return l && l.done ? l.t : null; }, null, { timeout: 1000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
            if (!lab2) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.PD1138.list[0], p = D.player; if (k >= 4) { const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = k >= 9 ? 4.5 : 3.4; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; } if (k >= 1) { try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } } D.pdAim1138(s); }, k);
          }
          pInfo.lab2 = lab2;
          if (!lab2 || !new RegExp((wide ? '호랑나비' : '부전나비') + ' 물 마시기 ✓').test(lab2)) pBad.push('성공 이름표 ' + lab2 + ' ' + JSON.stringify(await P(() => ({ hide: window.__dbg.PD1138.hudHide, cls: document.querySelector('#pd1138').className, toast: (document.querySelector('#toast') || {}).textContent, why: window.__dbg.PD1138.hidWhy }))));
          if (wide) {
            const s2 = await P(() => { const s = window.__dbg.pdSpawn1138({ kind: 'sulphur', dist: 14, force: 1 }); return s ? s.id : 0; });
            const goal = await P(() => window.__dbg.goals1127().filter(x => x.k === 'pd1138').map(x => x.t + '|' + x.go)); pInfo.goal = goal;
            if (!s2 || goal.length !== 1 || !/물웅덩이 나비 1\/2\|pd1138/.test(goal[0])) pBad.push('길잡이 ' + JSON.stringify(goal));
            await P(() => { window.__dbg.player.yaw += 2; window.__dbg.goGo1127('pd1138'); });
            const aim = await P(id => { const D = window.__dbg, s = D.PD1138.list.find(q => q.id === id), p = D.player; const y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))); }, s2);
            if (!(aim < 0.05)) pBad.push('나비 웅덩이 찾기 ' + aim);
            await P(() => window.__dbg.travel('alps')); await sleep(3000);
            const left = await P(() => window.__dbg.PD1138.list.length); if (left) pBad.push('지역 바꿔도 남음 ' + left);
          }
        }
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1') || '{}'); return j.trk && j.trk.pd1138 ? Object.keys(j.trk.pd1138.k || {}) : null; }); pInfo.sv = sv;
        if (!sv || !sv.includes(kind)) pBad.push('저장 ' + JSON.stringify(sv));
        const er = await P(() => window.__dbg.PD1138.err); if (er) pBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) pBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { pBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`물웅덩이 나비 (v1.138) ${tag}: 자동 점검에선 안 나오고, 내 앞 젖은 흙 나비 무리 이름표(화면 안·버튼과 안 겹침), 날개가 움직임${wide ? ', 뛰면 놀라 날아갔다 돌아옴' : ''}, 살금살금 다가가 멈추면 관찰 성공(처음 🪙15·기록)${wide ? ', 길잡이·나비 웅덩이 찾기·지역 바꾸면 정리' : ''}`, !pBad.length, pBad.length ? pBad.slice(0, 4).join(' / ') : JSON.stringify(pInfo));
    }
  }

  if (!QUICK && (!PART || PART === 16)) {
    // v1.141 나비 웅덩이 노트: 관찰 전엔 탭 없음, 관찰하면 기록(옛 기록 그대로·관찰 수), 도감 '🦋 웅덩이' 탭 4칸(본 2·못 본 2)·놀라 날아간 수,
    // 크게 보기(나비 이름·관찰 수·처음 본 날)·날개 펴고 접기(그림 속 날개 움직임), 못 본 칸 힌트, 근처 웅덩이면 '나비 웅덩이 찾기', 길잡이, 탭을 열어도 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const nBad = [], nInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.WB1133.noAuto = true; D.AT1135.noAuto = true; D.PD1138.noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); }); await sleep(500);
        await P(() => window.__dbg.goGo1141('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => !!document.querySelector('#dTabs [data-r="pd1141"]')); if (t0) nBad.push('관찰 전 탭 있음');
        await P(() => window.__dbg.closeDex1141()); await closeAll();
        await P(() => { window.__dbg.save.trk.pd1138 = { k: { sulphur: '2026-12-01' }, c: { sulphur: 2 }, N: 2, d: '2000-01-01', n: 2, f: 3 }; });
        const r1 = await P(() => { const D = window.__dbg, s = D.pdSpawn1138({ kind: 'swallow', dist: 8, face: 1, force: 1 }); if (!s) return null; D.pdDone1138(s); return JSON.parse(JSON.stringify(D.save.trk.pd1138)); });
        nInfo.r1 = r1;
        if (!r1 || r1.k.sulphur !== '2026-12-01' || !r1.k.swallow || !r1.c || r1.c.swallow !== 1 || r1.c.sulphur !== 2 || r1.N !== 3 || r1.f !== 3) nBad.push('기록 ' + JSON.stringify(r1));
        const goal = await P(() => window.__dbg.goals1141().filter(x => x.k === 'pdbook1141').map(x => x.t + '|' + x.go)); nInfo.goal = goal;
        if (goal.length !== 1 || !/나비 웅덩이 노트 2\/4\|dex:pd1141/.test(goal[0])) nBad.push('길잡이 ' + JSON.stringify(goal));
        await P(() => { const D = window.__dbg; D.pdClear1138(); D.csStand1126(9); D.pdSpawn1138({ kind: 'blue', dist: 10, force: 1 }); });
        await closeAll(); await P(() => window.__dbg.goGo1141('dex:pd1141'));
        const box = await page.waitForFunction(() => { const i = document.querySelector('#dex.on .pbIntro'); if (!i) return null; const g = document.querySelector('#dGrid'); return { cards: document.querySelectorAll('.pbC1141').length, ok: document.querySelectorAll('.pbC1141.ok').length, tab: !!document.querySelector('#dTabs [data-r="pd1141"].on'), go: !!document.querySelector('[data-pb1141go]'), f: /놀라 날아간 적 3번/.test(i.textContent), over: g.scrollWidth - g.clientWidth }; }, null, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.box = box;
        if (!box || box.cards !== 4 || box.ok !== 2 || !box.tab || !box.go || !box.f || box.over > 1) nBad.push('노트 ' + JSON.stringify(box));
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await page.click('.pbC1141[data-pb1141="0"]');
        const big = await page.waitForFunction(() => { const b = document.querySelector('.pbBig1141.ok'); return b ? b.innerText.replace(/\n/g, ' ') : null; }, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.big = big && big.slice(0, 60);
        if (!big || !/호랑나비 물 마시기/.test(big) || !/관찰 1번/.test(big) || !/처음 본 날 \d+월 \d+일/.test(big)) nBad.push('크게 보기 ' + big);
        await page.click('[data-pbf1141]');
        const fl = await page.waitForFunction(() => { const b = document.querySelector('.pbBig1141.flap'); if (!b) return null; const w = [...b.querySelectorAll('.pbW')]; if (!w.length) return null; const cs = w.map(e => getComputedStyle(e)); const moving = cs.filter(c => c.transform && c.transform !== 'none' && !/^matrix\(1, 0, 0, 1, 0, 0\)$/.test(c.transform)).length; return cs[0].animationName === 'pbFlap1141' && moving ? { n: w.length, moving } : null; }, null, { timeout: 8000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.flap = fl; if (!fl) nBad.push('날개 펴고 접기 안 움직임');
        await page.click('.pbC1141[data-pb1141="3"]'); await sleep(300);
        const b3 = await P(() => ({ no: !!document.querySelector('.pbBig1141.no'), m: !!document.querySelector('[data-pbf1141]'), tm: window.__dbg.PB1141.tm, flap: !!document.querySelector('.pbBig1141.flap'), t: (document.querySelector('.pbBig1141.no') || {}).innerText }));
        if (!b3.no || b3.m || b3.tm || b3.flap || !/보랏빛/.test(b3.t || '')) nBad.push('못 본 칸 ' + JSON.stringify(b3));
        await P(() => document.querySelector('#dTabs button[data-r="korea"]')?.click()); await sleep(300);
        const k1 = await P(() => ({ on: document.body.classList.contains('pd1141on'), intro: !!document.querySelector('.pbIntro') })); if (k1.on || k1.intro) nBad.push('다른 탭 ' + JSON.stringify(k1));
        await P(() => document.querySelector('#dTabs button[data-r="at1137"]')?.click()); await sleep(200);
        await P(() => document.querySelector('#dTabs button[data-r="pd1141"]')?.click()); await sleep(300);
        const k2 = await P(() => ({ on: document.body.classList.contains('pd1141on'), intro: !!document.querySelector('.pbIntro') })); if (!k2.on || !k2.intro) nBad.push('다시 탭 ' + JSON.stringify(k2));
        // 탭을 여는 동안 게임의 다른 자동 저장(시간 기록 등)이 끼어들 수 있어요(CI에서 한 번) → 나비 기록·코인·도감·사육장이 그대로인지 봐요
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (sv0 !== sv1) { const sd = await P(([a, b]) => { const A = JSON.parse(a || '{}'), B = JSON.parse(b || '{}'), ch = []; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) ch.push(k); const tk = []; for (const k of new Set([...Object.keys(A.trk || {}), ...Object.keys(B.trk || {})])) if (JSON.stringify((A.trk || {})[k]) !== JSON.stringify((B.trk || {})[k])) tk.push(k); return { ch, tk }; }, [sv0, sv1]); nInfo.svDiff = sd;
          if (sd.tk.includes('pd1138') || sd.ch.some(k => ['coins', 'dex', 'pets', 'stars'].includes(k))) nBad.push('탭 열면 저장 바뀜 ' + JSON.stringify(sd)); }
        if (vp.width > vp.height) {
          await P(() => { window.__dbg.player.yaw += 2; });
          await page.click('[data-pb1141go]'); await sleep(400);
          const go = await P(() => { const D = window.__dbg, s = D.PD1138.list[0], p = D.player, y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return { dex: !!document.querySelector('#dex.on'), aim: Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))) }; });
          nInfo.go = go; if (go.dex || !(go.aim < 0.05)) nBad.push('나비 웅덩이 찾기 ' + JSON.stringify(go));
        }
        const er = await P(() => window.__dbg.PB1141.err || window.__dbg.PD1138.err); if (er) nBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`나비 웅덩이 노트 (v1.141) ${tag}: 관찰 전 탭 없음, 관찰하면 기록(옛 기록 그대로·관찰 수), 도감 웅덩이 탭 4칸·놀라 날아간 수·크게 보기(나비·관찰 수·처음 본 날)·날개 펴고 접기, 못 본 칸 힌트, 길잡이, 탭 열어도 저장 그대로${vp.width > vp.height ? ', 나비 웅덩이 찾기' : ''}`, !nBad.length, nBad.length ? nBad.slice(0, 4).join(' / ') : JSON.stringify(nInfo));
    }
  }

  if (!QUICK && (!PART || PART === 16)) {
    // v1.142 소금쟁이 물결 신호: 자동 점검에선 저절로 안 나오고, 내 앞 작은 웅덩이에 소금쟁이(멀리선 이름표 '물 위를 미끄러져요', 4.5m 안에선 '톡! 물결 보내기' 버튼·화면 안·다른 버튼과 안 겹침),
    // 소금쟁이가 스스로 움직임, 버튼을 누르면 물결 고리가 퍼지고(다른 동작 없이) 소금쟁이가 모여 관찰 성공(처음 🪙15·기록 k·c·r), 성공 이름표, (가로 폰) 길잡이·소금쟁이 웅덩이 찾기·지역 바꾸면 정리
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const pBad = [], pInfo = {}, tag = vp.width + 'x' + vp.height, wide = vp.width > vp.height, kind = wide ? 'strider' : 'giant';
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.WB1133.noAuto = true; D.AT1135.noAuto = true; D.PD1138.noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); }); await sleep(2500);
        const auto = await P(() => ({ n: window.__dbg.WS1142.list.length, noAuto: window.__dbg.WS1142.noAuto }));
        if (auto.n || !auto.noAuto) pBad.push('자동 ' + JSON.stringify(auto));
        const c0 = await P(() => window.__dbg.save.coins);
        // 멀리서: 이름표만(버튼 아님)
        const sp = await P(k => { const D = window.__dbg, s = D.wsSpawn1142({ kind: k, dist: 9, face: 1, force: 1 }); if (!s) return null; D.wsAim1142(s); return { id: s.id, n: s.bs.length, need: s.need }; }, kind);
        pInfo.sp = sp;
        if (!sp || sp.n < 2 || sp.need !== Math.min(3, sp.n)) pBad.push('웅덩이 ' + JSON.stringify(sp));
        else {
          const far = await page.waitForFunction(() => { const l = window.__dbg.WS1142.lab, el = document.querySelector('#ws1142.on'); if (!l || !el) return null; return { st: l.st, t: l.t, pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          pInfo.far = far;
          if (!far || far.st !== 'far' || !/물 위를 미끄러져요/.test(far.t) || far.pe !== 'none') pBad.push('먼 이름표 ' + JSON.stringify(far));
          // 소금쟁이가 스스로 움직여요(느린 CI는 조금만 바뀌어도 인정)
          await closeAll();
          // 느린 CI는 화면이 1초에 한 번쯤만 그려질 때가 있어 다음 노 젓기를 바로 당겨서 봐요(움직임 자체만 확인)
          const m0 = await P(() => { const s = window.__dbg.WS1142.list[0]; for (const q of s.bs) q.nextS = 0; return s.moved; });
          const mv = await page.waitForFunction(m0 => { const s = window.__dbg.WS1142.list[0]; if (!s) return null; if (s.moved > m0 + 0.02) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return null; }, m0, { timeout: 15000, polling: 200 }).then(() => true).catch(() => false);
          if (!mv) pBad.push('소금쟁이가 안 움직임 ' + JSON.stringify(await P(() => { const D = window.__dbg, s = D.WS1142.list[0]; return { moved: s.moved, vis: s.grp.visible, d: s.dmin, st: D.WS1142.n.stroke, now: D.wsNow1142, nS: s.bs.map(b => b.nextS), fr: D.WS1142.fr, ov: [...document.querySelectorAll('.ov.on')].map(o => o.id), pz: D.paused ? D.paused() : null }; })));
          // 가까이: 버튼
          await P(() => { const D = window.__dbg, s = D.WS1142.list[0], p = D.player; const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = s.R + 2.6; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; D.wsAim1142(s); });
          await closeAll(); await sleep(300);
          let btn = null;
          for (let k = 0; k < 8 && !btn; k++) {
            btn = await page.waitForFunction(() => { const l = window.__dbg.WS1142.lab, el = document.querySelector('#ws1142.on.tap'); if (!l || !el || l.st !== 'tap') return null; const r = el.getBoundingClientRect(); return { t: l.t, r: [r.left, r.top, r.right, r.bottom].map(Math.round), pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 1500, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
            if (!btn) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.WS1142.list[0]; if (k >= 1) { try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } } D.wsAim1142(s); }, k);
          }
          pInfo.btn = btn;
          if (!btn || !/톡! 물결 보내기/.test(btn.t) || btn.pe !== 'auto' || btn.r[0] < 0 || btn.r[1] < 0 || btn.r[2] > vp.width || btn.r[3] > vp.height) pBad.push('버튼 ' + JSON.stringify(btn) + ' ' + JSON.stringify(await P(() => window.__dbg.WS1142.hidWhy)));
          else {
            const hit = await P(r => { const out = []; for (const q of [...document.querySelectorAll('button,[role=button]'), document.querySelector('#tl')]) { if (!q || q.id === 'ws1142' || q.closest('.ov')) continue; const b = q.getBoundingClientRect(), cs = getComputedStyle(q); if (b.width < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue; if (r[0] < b.right && b.left < r[2] && r[1] < b.bottom && b.top < r[3]) out.push(q.id || q.className); } return out; }, btn.r);
            if (hit.length) pBad.push('버튼 겹침 ' + hit.join(','));
            // 눌러서 물결 보내기(그물 휘두르기 같은 다른 동작은 안 함)
            const sw0 = await P(() => { const D = window.__dbg; return { rip: D.WS1142.n.rip }; });
            let done = false, taps = 0, ring = 0;
            for (let i = 0; i < 8 && !done; i++) {
              const r = await P(() => { const e = document.querySelector('#ws1142.on.tap'); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
              // 마지막 물결 뒤 모임 판정이 2.5초보다 늦으면(느린 화면) 버튼이 이미 성공 이름표로 바뀌어 있어요 → 성공이면 끝
              if (!r && await P(() => !!(window.__dbg.WS1142.list[0] && window.__dbg.WS1142.list[0].done))) { done = true; break; }
              if (!r) { await P(() => { const D = window.__dbg; D.wsAim1142(D.WS1142.list[0]); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); }); await sleep(600); continue; }
              await page.mouse.click(r[0], r[1]); taps++;
              const rg = await page.waitForFunction(() => { const s = window.__dbg.WS1142.list[0]; return s && (s.rings.length || s.done) ? s.rings.length : null; }, null, { timeout: 3000, polling: 50 }).then(h => h.jsonValue()).catch(() => 0);
              ring = Math.max(ring, rg || 0);
              await page.waitForFunction(() => { const s = window.__dbg.WS1142.list[0]; return s && (s.done || !s.rings.length) ? true : null; }, null, { timeout: 12000, polling: 100 }).catch(() => {});
              done = await page.waitForFunction(() => window.__dbg.WS1142.list[0].done ? true : null, null, { timeout: 2500, polling: 100 }).then(() => true).catch(() => false);
            }
            const sw1 = await P(() => ({ rip: window.__dbg.WS1142.n.rip, s: (() => { const s = window.__dbg.WS1142.list[0]; return { rip: s.rip, gath: s.gath, need: s.need, done: s.done }; })() }));
            pInfo.tap = { taps, ring, ...sw1 };
            if (!done) pBad.push('관찰 ' + JSON.stringify(pInfo.tap));
            if (!(sw1.rip > sw0.rip) || !ring) pBad.push('물결 ' + JSON.stringify({ sw0, sw1, ring }));
            const rec = await page.waitForFunction(k => { const r = window.__dbg.save.trk.ws1142; return r && r.k && r.k[k] ? JSON.parse(JSON.stringify(r)) : null; }, kind, { timeout: 8000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
            const c1 = await P(() => window.__dbg.save.coins); pInfo.rec = rec; pInfo.dc = c1 - c0;
            if (!rec || !/^\d{4}-\d{2}-\d{2}$/.test(rec.k[kind]) || rec.N !== 1 || rec.n !== 1 || !rec.c || rec.c[kind] !== 1 || !(rec.r >= 1) || c1 - c0 < 15) pBad.push('성공 ' + JSON.stringify({ rec, dc: c1 - c0 }));
            let lab2 = null;
            for (let k = 0; k < 12 && !lab2; k++) {
              lab2 = await page.waitForFunction(() => { const l = window.__dbg.WS1142.lab; return l && l.done ? l.t : null; }, null, { timeout: 1000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!lab2) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.WS1142.list[0], p = D.player; if (k >= 4) { const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = s.R + (k >= 8 ? 3.6 : 2.8); p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; } try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } D.wsAim1142(s); }, k);
            }
            pInfo.lab2 = lab2;
            if (!lab2 || !new RegExp((wide ? '소금쟁이' : '왕소금쟁이') + ' ✓').test(lab2)) pBad.push('성공 이름표 ' + lab2 + ' ' + JSON.stringify(await P(() => ({ hide: window.__dbg.WS1142.hudHide, cls: document.querySelector('#ws1142').className, why: window.__dbg.WS1142.hidWhy }))));
          }
          if (wide) {
            const s2 = await P(() => { const s = window.__dbg.wsSpawn1142({ kind: 'small', dist: 14, force: 1 }); return s ? s.id : 0; });
            const goal = await P(() => window.__dbg.goals1127().filter(x => x.k === 'ws1142').map(x => x.t + '|' + x.go)); pInfo.goal = goal;
            if (!s2 || goal.length !== 1 || !/소금쟁이 물결 1\/2\|ws1142/.test(goal[0])) pBad.push('길잡이 ' + JSON.stringify(goal));
            await P(() => { window.__dbg.player.yaw += 2; window.__dbg.goGo1127('ws1142'); });
            const aim = await P(id => { const D = window.__dbg, s = D.WS1142.list.find(q => q.id === id), p = D.player; const y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))); }, s2);
            if (!(aim < 0.05)) pBad.push('소금쟁이 웅덩이 찾기 ' + aim);
            await P(() => window.__dbg.travel('alps')); await sleep(3000);
            const left = await P(() => window.__dbg.WS1142.list.length); if (left) pBad.push('지역 바꿔도 남음 ' + left);
          }
        }
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1') || '{}'); return j.trk && j.trk.ws1142 ? Object.keys(j.trk.ws1142.k || {}) : null; }); pInfo.sv = sv;
        if (!sv || !sv.includes(kind)) pBad.push('저장 ' + JSON.stringify(sv));
        const er = await P(() => window.__dbg.WS1142.err); if (er) pBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) pBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { pBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`소금쟁이 물결 신호 (v1.142) ${tag}: 자동 점검에선 안 나오고, 멀리선 이름표·가까이선 '톡! 물결 보내기' 버튼(화면 안·버튼과 안 겹침), 소금쟁이가 움직임, 누르면 물결이 퍼지고 모여 관찰 성공(처음 🪙15·기록)${wide ? ', 길잡이·소금쟁이 웅덩이 찾기·지역 바꾸면 정리' : ''}`, !pBad.length, pBad.length ? pBad.slice(0, 4).join(' / ') : JSON.stringify(pInfo));
    }
  }

  if (!QUICK && (!PART || PART === 16)) {
    // v1.143 소금쟁이 노트: 관찰 전엔 탭 없음, 관찰하면 기록(옛 기록 그대로·모은 수·물결 수), 도감 '💧 소금쟁이' 탭 4칸(본 2·못 본 2)·보낸 물결 수,
    // 크게 보기(이름·모은 수·처음 본 날)·톡! 물결 보내기(물결 고리·소금쟁이가 다가옴), 못 본 칸 힌트, 근처 웅덩이면 '소금쟁이 웅덩이 찾기', 길잡이, 탭을 열어도 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const nBad = [], nInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.WB1133.noAuto = true; D.AT1135.noAuto = true; D.PD1138.noAuto = true; D.WS1142.noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); }); await sleep(500);
        await P(() => window.__dbg.goGo1143('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => !!document.querySelector('#dTabs [data-r="ws1143"]')); if (t0) nBad.push('관찰 전 탭 있음');
        await P(() => window.__dbg.closeDex1143()); await closeAll();
        await P(() => { window.__dbg.save.trk.ws1142 = { k: { small: '2026-12-01' }, c: { small: 2 }, N: 2, d: '2000-01-01', n: 2, r: 5 }; });
        const r1 = await P(() => { const D = window.__dbg, s = D.wsSpawn1142({ kind: 'strider', dist: 8, face: 1, force: 1 }); if (!s) return null; s.rip = 3; D.wsDone1142(s); return JSON.parse(JSON.stringify(D.save.trk.ws1142)); });
        nInfo.r1 = r1;
        if (!r1 || r1.k.small !== '2026-12-01' || !r1.k.strider || !r1.c || r1.c.strider !== 1 || r1.c.small !== 2 || r1.N !== 3 || r1.r !== 8) nBad.push('기록 ' + JSON.stringify(r1));
        const goal = await P(() => window.__dbg.goals1143().filter(x => x.k === 'wsbook1143').map(x => x.t + '|' + x.go)); nInfo.goal = goal;
        if (goal.length !== 1 || !/소금쟁이 노트 2\/4\|dex:ws1143/.test(goal[0])) nBad.push('길잡이 ' + JSON.stringify(goal));
        await P(() => { const D = window.__dbg; D.wsClear1142(); D.csStand1126(9); D.wsSpawn1142({ kind: 'redback', dist: 10, force: 1 }); });
        await closeAll(); await P(() => window.__dbg.goGo1143('dex:ws1143'));
        const box = await page.waitForFunction(() => { const i = document.querySelector('#dex.on .sjIntro'); if (!i) return null; const g = document.querySelector('#dGrid'); return { cards: document.querySelectorAll('.sjC1143').length, ok: document.querySelectorAll('.sjC1143.ok').length, tab: !!document.querySelector('#dTabs [data-r="ws1143"].on'), go: !!document.querySelector('[data-sj1143go]'), f: /보낸 물결 8번\(웅덩이 하나에 평균 2\.7번\)/.test(i.textContent), over: g.scrollWidth - g.clientWidth }; }, null, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.box = box;
        if (!box || box.cards !== 4 || box.ok !== 2 || !box.tab || !box.go || !box.f || box.over > 1) nBad.push('노트 ' + JSON.stringify(box));
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await page.click('.sjC1143[data-sj1143="0"]');
        const big = await page.waitForFunction(() => { const b = document.querySelector('.sjBig1143.ok'); return b ? b.innerText.replace(/\n/g, ' ') : null; }, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.big = big && big.slice(0, 60);
        if (!big || !/소금쟁이/.test(big) || !/모은 1번/.test(big) || !/처음 본 날 \d+월 \d+일/.test(big)) nBad.push('크게 보기 ' + big);
        // 느린 CI(소프트웨어 WebGL)에선 화면이 몇 초에 한 번만 그려져 CSS 움직임 시간이 거의 안 흘러요(로컬에서도 재현) →
        // 움직임이 붙었는지 보고, 그 움직임의 시각을 2.6초(소금쟁이가 물결 쪽에 모인 때)·0.3초(고리 퍼질 때)로 옮겨 모양을 확인해요
        await page.click('[data-sjr1143]');
        const fl = await page.waitForFunction(() => { const b = document.querySelector('.sjBig1143.rip'); if (!b) return null; const A = b.getAnimations({ subtree: true }), come = A.filter(a => a.animationName === 'sjCome1143'), ring = A.filter(a => a.animationName === 'sjRing1143'); if (!come.length || !ring.length) return null;
          for (const a of come) a.currentTime = 2600; for (const a of ring) a.currentTime = 300; const w = [...b.querySelectorAll('.sjM')], rg = [...b.querySelectorAll('.sjRg')];
          const moving = w.filter(e => { const t = getComputedStyle(e).transform; return t && t !== 'none' && !/^matrix\(1, 0, 0, 1, 0, 0\)$/.test(t); }).length, rv = rg.filter(e => +getComputedStyle(e).opacity > 0.05).length;
          return moving && rv ? { n: w.length, moving, ring: rv, anims: come.length + '/' + ring.length } : null; }, null, { timeout: 9000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        if (!fl) nInfo.ripRec = await P(() => { const b = document.querySelector('.sjBig1143'); return b ? { rip: b.classList.contains('rip'), an: b.getAnimations({ subtree: true }).map(a => a.animationName).slice(0, 12) } : null; });
        nInfo.rip = fl; if (!fl) nBad.push('톡! 물결 보내기 안 움직임 ' + JSON.stringify(nInfo.ripRec));
        await page.click('.sjC1143[data-sj1143="3"]'); await sleep(300);
        const b3 = await P(() => ({ no: !!document.querySelector('.sjBig1143.no'), m: !!document.querySelector('[data-sjr1143]'), tm: window.__dbg.SJ1143.tm, flap: !!document.querySelector('.sjBig1143.rip'), t: (document.querySelector('.sjBig1143.no') || {}).innerText }));
        if (!b3.no || b3.m || b3.tm || b3.flap || !/커다란 소금쟁이/.test(b3.t || '')) nBad.push('못 본 칸 ' + JSON.stringify(b3));
        await P(() => document.querySelector('#dTabs button[data-r="korea"]')?.click()); await sleep(300);
        const k1 = await P(() => ({ on: document.body.classList.contains('ws1143on'), intro: !!document.querySelector('.sjIntro') })); if (k1.on || k1.intro) nBad.push('다른 탭 ' + JSON.stringify(k1));
        await P(() => document.querySelector('#dTabs button[data-r="pd1141"]')?.click()); await sleep(200);
        await P(() => document.querySelector('#dTabs button[data-r="ws1143"]')?.click()); await sleep(300);
        const k2 = await P(() => ({ on: document.body.classList.contains('ws1143on'), intro: !!document.querySelector('.sjIntro') })); if (!k2.on || !k2.intro) nBad.push('다시 탭 ' + JSON.stringify(k2));
        // 탭을 여는 동안 게임의 다른 자동 저장(시간 기록 등)이 끼어들 수 있어요 → 소금쟁이 기록·코인·도감·사육장이 그대로인지 봐요
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (sv0 !== sv1) { const sd = await P(([a, b]) => { const A = JSON.parse(a || '{}'), B = JSON.parse(b || '{}'), ch = []; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) ch.push(k); const tk = []; for (const k of new Set([...Object.keys(A.trk || {}), ...Object.keys(B.trk || {})])) if (JSON.stringify((A.trk || {})[k]) !== JSON.stringify((B.trk || {})[k])) tk.push(k); return { ch, tk }; }, [sv0, sv1]); nInfo.svDiff = sd;
          if (sd.tk.includes('ws1142') || sd.ch.some(k => ['coins', 'dex', 'pets', 'stars'].includes(k))) nBad.push('탭 열면 저장 바뀜 ' + JSON.stringify(sd)); }
        if (vp.width > vp.height) {
          await P(() => { window.__dbg.player.yaw += 2; });
          await page.click('[data-sj1143go]'); await sleep(400);
          const go = await P(() => { const D = window.__dbg, s = D.WS1142.list[0], p = D.player, y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return { dex: !!document.querySelector('#dex.on'), aim: Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))) }; });
          nInfo.go = go; if (go.dex || !(go.aim < 0.05)) nBad.push('소금쟁이 웅덩이 찾기 ' + JSON.stringify(go));
        }
        const er = await P(() => window.__dbg.SJ1143.err || window.__dbg.WS1142.err); if (er) nBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`소금쟁이 노트 (v1.143) ${tag}: 관찰 전 탭 없음, 관찰하면 기록(옛 기록 그대로·모은 수·물결 수), 도감 소금쟁이 탭 4칸·보낸 물결 수·크게 보기(이름·모은 수·처음 본 날)·톡! 물결 보내기(고리·다가옴), 못 본 칸 힌트, 길잡이, 탭 열어도 저장 그대로${vp.width > vp.height ? ', 소금쟁이 웅덩이 찾기' : ''}`, !nBad.length, nBad.length ? nBad.slice(0, 4).join(' / ') : JSON.stringify(nInfo));
    }
  }


  if (!QUICK && (!PART || PART === 17)) {
    // v1.144 잠자리 알 낳기 관찰: 자동 점검에선 저절로 안 나오고, 내 앞 작은 연못 위에 잠자리(멀리선 이름표 '연못 위를 맴돌아요'), 잠자리가 날아다니며 가끔 꼬리로 물을 톡(물결),
    // 5m 안에선 '알 낳기 지켜보기' 버튼(화면 안·다른 버튼과 안 겹침) → 누르면 꼬리로 3~6번 톡톡(톡마다 물결) → '몇 번 톡톡 쳤을까요?' 답 버튼 3개(화면 안·48px 이상)
    // (가로 폰) 틀린 답 → '아쉬워요! n번이었어요' 뒤 다시 지켜보기, (세로 폰) 지켜보는 중 걸으면 놀라 날아오름 → 다시, 맞는 답 → 관찰 성공(처음 🪙15·기록 k·c·e), 성공 이름표, (가로 폰) 길잡이·잠자리 연못 찾기·지역 바꾸면 정리
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const pBad = [], pInfo = {}, tag = vp.width + 'x' + vp.height, wide = vp.width > vp.height, kind = wide ? 'red' : 'giant';
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.WB1133.noAuto = true; D.AT1135.noAuto = true; D.PD1138.noAuto = true; D.WS1142.noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); }); await sleep(2500);
        const auto = await P(() => ({ n: window.__dbg.DF1144.list.length, noAuto: window.__dbg.DF1144.noAuto }));
        if (auto.n || !auto.noAuto) pBad.push('자동 ' + JSON.stringify(auto));
        const c0 = await P(() => window.__dbg.save.coins);
        const sp = await P(k => { const D = window.__dbg, s = D.dfSpawn1144({ kind: k, dist: 9, face: 1, force: 1 }); if (!s) return null; D.dfAim1144(s); return { id: s.id, k: s.k.id, R: s.R }; }, kind);
        pInfo.sp = sp;
        if (!sp || sp.k !== kind) pBad.push('연못 ' + JSON.stringify(sp));
        else {
          const far = await page.waitForFunction(() => { const l = window.__dbg.DF1144.lab, el = document.querySelector('#df1144.on'); if (!l || !el) return null; return { st: l.st, t: l.t, pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          pInfo.far = far;
          if (!far || far.st !== 'far' || !/연못 위를 맴돌아요/.test(far.t) || far.pe !== 'none') pBad.push('먼 이름표 ' + JSON.stringify(far));
          // 혼자서도 날아다니고 가끔 꼬리로 물을 톡(실제 시간 기준이라 느린 화면에서도 물결이 생겨요)
          const amb = await page.waitForFunction(() => { const s = window.__dbg.DF1144.list[0]; if (!s) return null; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return s.ringN > 0 && s.moved > 0.02 ? { ring: s.ringN, mv: s.moved } : null; }, null, { timeout: 20000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          pInfo.amb = amb;
          if (!amb) pBad.push('혼자 톡·날기 ' + JSON.stringify(await P(() => { const D = window.__dbg, s = D.DF1144.list[0]; return { ring: s.ringN, mv: s.moved, vis: s.grp.visible, d: s.dmin, fr: D.DF1144.fr, n: D.DF1144.n }; })));
          // 가까이: 버튼
          await P(() => { const D = window.__dbg, s = D.DF1144.list[0], p = D.player; const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = s.R + 2.6; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; D.dfAim1144(s); });
          await closeAll(); await sleep(300);
          const waitTap = async () => {
            let b = null;
            for (let k = 0; k < 10 && !b; k++) {
              b = await page.waitForFunction(() => { const l = window.__dbg.DF1144.lab, el = document.querySelector('#df1144.on.tap'); if (!l || !el || l.st !== 'tap') return null; const r = el.getBoundingClientRect(); return { t: l.t, r: [r.left, r.top, r.right, r.bottom].map(Math.round), pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 1500, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!b) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.DF1144.list[0]; if (k >= 1) { try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } } D.dfAim1144(s); }, k);
            }
            return b;
          };
          const overlap = r => P(r => { const out = []; for (const q of [...document.querySelectorAll('button,[role=button]'), document.querySelector('#tl')]) { if (!q || q.closest('#df1144') || q.closest('.ov')) continue; const b = q.getBoundingClientRect(), cs = getComputedStyle(q); if (b.width < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue; if (r[0] < b.right && b.left < r[2] && r[1] < b.bottom && b.top < r[3]) out.push(q.id || q.className); } return out; }, r);
          // 지켜보기 → 다 세면 답 버튼(중간에 창이 떠 멈추면 다시 눌러요)
          const watchToChoose = async (label, scare) => {
            for (let a = 0; a < 3; a++) {
              const b = await waitTap();
              if (!b) { pBad.push(label + ' 버튼 ' + JSON.stringify(await P(() => ({ why: window.__dbg.DF1144.hidWhy, st: window.__dbg.DF1144.list[0] && window.__dbg.DF1144.list[0].st })))); return null; }
              if (a === 0 && label === '첫') { pInfo.btn = b; if (!/알 낳기 지켜보기/.test(b.t) || b.pe !== 'auto' || b.r[0] < 0 || b.r[1] < 0 || b.r[2] > vp.width || b.r[3] > vp.height) pBad.push('버튼 ' + JSON.stringify(b)); const h = await overlap(b.r); if (h.length) pBad.push('버튼 겹침 ' + h.join(',')); }
              await page.mouse.click((b.r[0] + b.r[2]) / 2, (b.r[1] + b.r[3]) / 2);
              const w = await page.waitForFunction(() => { const s = window.__dbg.DF1144.list[0]; return s && s.st === 'watch' ? true : null; }, null, { timeout: 3000, polling: 50 }).then(() => true).catch(() => false);
              if (!w) continue;
              if (scare) {
                const wl = await P(() => { const l = window.__dbg.DF1144.lab, el = document.querySelector('#df1144'); return l ? { st: l.st, t: l.t, pe: getComputedStyle(el).pointerEvents } : null; }); pInfo.wl = wl;
                if (!wl || wl.st !== 'watch' || !/몇 번 칠까/.test(wl.t) || wl.pe !== 'none' || /\d/.test(wl.t)) pBad.push('지켜보기 이름표 ' + JSON.stringify(wl));
                await page.keyboard.down('KeyW'); await page.waitForFunction(() => window.__dbg.DF1144.n.scare > 0 ? true : null, null, { timeout: 3000, polling: 50 }).catch(() => {}); await page.keyboard.up('KeyW');
                const sc = await P(() => ({ n: window.__dbg.DF1144.n.scare, st: window.__dbg.DF1144.list[0].st }));
                pInfo.scare = sc;
                if (!(sc.n > 0)) pBad.push('놀람 ' + JSON.stringify(sc));
                const sl = await page.waitForFunction(() => { const l = window.__dbg.DF1144.lab; return l && l.st === 'scare' ? l.t : null; }, null, { timeout: 2000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
                if (sc.n > 0 && !/놀랐어요/.test(sl || '')) pBad.push('놀람 이름표 ' + sl);
                // 원래 자리(4m 안)로 돌아가 다시
                await P(() => { const D = window.__dbg, s = D.DF1144.list[0], p = D.player; const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = s.R + 2.6; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; D.dfAim1144(s); });
                await sleep(1500); scare = false; a--; continue;
              }
              const ch = await page.waitForFunction(() => { const s = window.__dbg.DF1144.list[0]; if (!s) return null; if (s.st === 'idle' || s.st === 'scare') return { back: s.st }; if (s.st !== 'choose') return null; const l = window.__dbg.DF1144.lab, bs = [...document.querySelectorAll('#df1144.on.cho .ch button')]; if (!l || l.st !== 'choose' || bs.length !== 3) return null; return { ans: s.ans, cnt: s.cnt, rings: s.ringN - s.ring0, ch: s.ch, bs: bs.map(b => { const r = b.getBoundingClientRect(); return { n: +b.dataset.n, r: [r.left, r.top, r.right, r.bottom].map(Math.round) }; }) }; }, null, { timeout: 20000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
              if (ch && ch.back) continue;
              return ch;
            }
            return null;
          };
          let ch = await watchToChoose('첫', !wide);
          pInfo.ch = ch;
          if (!ch) pBad.push('답 고르기 안 나옴 ' + JSON.stringify(await P(() => { const s = window.__dbg.DF1144.list[0]; return s ? { st: s.st, cnt: s.cnt, plan: s.plan && s.plan.length, n: window.__dbg.DF1144.n } : null; })));
          else {
            if (!(ch.ans >= 3 && ch.ans <= 6) || ch.cnt !== ch.ans || ch.rings < ch.ans || !ch.ch.includes(ch.ans)) pBad.push('톡톡 ' + JSON.stringify(ch));
            for (const b of ch.bs) { if (b.r[0] < 0 || b.r[1] < 0 || b.r[2] > vp.width || b.r[3] > vp.height || b.r[3] - b.r[1] < 46 || b.r[2] - b.r[0] < 46) pBad.push('답 버튼 ' + JSON.stringify(b)); }
            const h = await overlap([Math.min(...ch.bs.map(b => b.r[0])), Math.min(...ch.bs.map(b => b.r[1])), Math.max(...ch.bs.map(b => b.r[2])), Math.max(...ch.bs.map(b => b.r[3]))]); if (h.length) pBad.push('답 버튼 겹침 ' + h.join(','));
            if (wide) {
              const wb = ch.bs.find(b => b.n !== ch.ans);
              await page.mouse.click((wb.r[0] + wb.r[2]) / 2, (wb.r[1] + wb.r[3]) / 2);
              const wr = await page.waitForFunction(() => { const l = window.__dbg.DF1144.lab, s = window.__dbg.DF1144.list[0]; return s && s.st === 'wrong' && l && l.st === 'wrong' ? { t: l.t, w: window.__dbg.save.trk.df1144 && window.__dbg.save.trk.df1144.w, done: s.done } : null; }, null, { timeout: 3000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
              pInfo.wrong = wr;
              if (!wr || !new RegExp('아쉬워요! ' + ch.ans + '번이었어요').test(wr.t) || wr.w !== 1 || wr.done) pBad.push('틀린 답 ' + JSON.stringify(wr));
              ch = await watchToChoose('다시', false);
              pInfo.ch2 = ch && { ans: ch.ans, cnt: ch.cnt };
              if (!ch) pBad.push('다시 지켜보기 안 됨');
            }
          }
          if (ch) {
            const cb = ch.bs.find(b => b.n === ch.ans);
            await page.mouse.click((cb.r[0] + cb.r[2]) / 2, (cb.r[1] + cb.r[3]) / 2);
            const done = await page.waitForFunction(() => window.__dbg.DF1144.list[0] && window.__dbg.DF1144.list[0].done ? true : null, null, { timeout: 3000, polling: 100 }).then(() => true).catch(() => false);
            if (!done) pBad.push('맞는 답 ' + JSON.stringify(await P(() => window.__dbg.DF1144.list[0].st)));
            const rec = await page.waitForFunction(k => { const r = window.__dbg.save.trk.df1144; return r && r.k && r.k[k] ? JSON.parse(JSON.stringify(r)) : null; }, kind, { timeout: 8000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
            const c1 = await P(() => window.__dbg.save.coins); pInfo.rec = rec; pInfo.dc = c1 - c0;
            if (!rec || !/^\d{4}-\d{2}-\d{2}$/.test(rec.k[kind]) || rec.N !== 1 || rec.n !== 1 || !rec.c || rec.c[kind] !== 1 || rec.e !== ch.ans || c1 - c0 < 15) pBad.push('성공 ' + JSON.stringify({ rec, dc: c1 - c0 }));
            let lab2 = null;
            for (let k = 0; k < 12 && !lab2; k++) {
              lab2 = await page.waitForFunction(() => { const l = window.__dbg.DF1144.lab; return l && l.done ? l.t : null; }, null, { timeout: 1000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!lab2) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.DF1144.list[0], p = D.player; if (k >= 4) { const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = s.R + (k >= 8 ? 4 : 3); p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; } try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } D.dfAim1144(s); }, k);
            }
            pInfo.lab2 = lab2;
            if (!lab2 || !new RegExp((wide ? '고추잠자리' : '장수잠자리') + ' ✓').test(lab2)) pBad.push('성공 이름표 ' + lab2 + ' ' + JSON.stringify(await P(() => ({ hide: window.__dbg.DF1144.hudHide, cls: document.querySelector('#df1144').className, why: window.__dbg.DF1144.hidWhy }))));
          }
          if (wide) {
            const s2 = await P(() => { const s = window.__dbg.dfSpawn1144({ kind: 'wander', dist: 14, force: 1 }); return s ? s.id : 0; });
            const goal = await P(() => window.__dbg.goals1127().filter(x => x.k === 'df1144').map(x => x.t + '|' + x.go)); pInfo.goal = goal;
            if (!s2 || goal.length !== 1 || !/잠자리 알 낳기 1\/2\|df1144/.test(goal[0])) pBad.push('길잡이 ' + JSON.stringify(goal));
            await P(() => { window.__dbg.player.yaw += 2; window.__dbg.goGo1127('df1144'); });
            const aim = await P(id => { const D = window.__dbg, s = D.DF1144.list.find(q => q.id === id), p = D.player; const y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))); }, s2);
            if (!(aim < 0.05)) pBad.push('잠자리 연못 찾기 ' + aim);
            await P(() => window.__dbg.travel('alps')); await sleep(3000);
            const left = await P(() => window.__dbg.DF1144.list.length); if (left) pBad.push('지역 바꿔도 남음 ' + left);
          }
        }
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1') || '{}'); return j.trk && j.trk.df1144 ? Object.keys(j.trk.df1144.k || {}) : null; }); pInfo.sv = sv;
        if (!sv || !sv.includes(kind)) pBad.push('저장 ' + JSON.stringify(sv));
        const er = await P(() => window.__dbg.DF1144.err); if (er) pBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) pBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { pBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`잠자리 알 낳기 관찰 (v1.144) ${tag}: 자동 점검에선 안 나오고, 멀리선 이름표·잠자리가 날며 가끔 꼬리로 톡(물결), 가까이선 '알 낳기 지켜보기' 버튼(화면 안·버튼과 안 겹침), 누르면 꼬리로 3~6번 톡톡·답 버튼 3개(화면 안·48px)${wide ? ', 틀린 답 → 몇 번이었는지 알려 주고 다시 지켜보기' : ', 지켜보는 중 걸으면 놀라 날아오름 → 다시'}, 맞는 답 → 관찰 성공(처음 🪙15·기록)${wide ? ', 길잡이·잠자리 연못 찾기·지역 바꾸면 정리' : ''}`, !pBad.length, pBad.length ? pBad.slice(0, 4).join(' / ') : JSON.stringify(pInfo));
    }
  }

  if (!QUICK && (!PART || PART === 17)) {
    // v1.145 잠자리 노트: 관찰 전엔 탭 없음, 관찰하면 기록(옛 기록 그대로·본 수·센 톡톡 수), 도감 '🪷 잠자리' 탭 4칸(본 2·못 본 2)·센 톡톡 수,
    // 크게 보기(이름·본 수·처음 본 날·알→학배기 한 줄)·톡톡 알 낳기 보기(꼬리 내림·물결), 못 본 칸 힌트, 근처 연못이면 '잠자리 연못 찾기', 길잡이, 탭을 열어도 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const nBad = [], nInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.WB1133.noAuto = true; D.AT1135.noAuto = true; D.PD1138.noAuto = true; D.WS1142.noAuto = true; D.DF1144.noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); }); await sleep(500);
        await P(() => window.__dbg.goGo1145('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => !!document.querySelector('#dTabs [data-r="df1145"]')); if (t0) nBad.push('관찰 전 탭 있음');
        await P(() => window.__dbg.closeDex1145()); await closeAll();
        await P(() => { window.__dbg.save.trk.df1144 = { k: { red: '2026-12-01' }, c: { red: 2 }, N: 2, d: '2000-01-01', n: 2, e: 9, w: 1 }; });
        const r1 = await P(() => { const D = window.__dbg, s = D.dfSpawn1144({ kind: 'shiokara', dist: 8, face: 1, force: 1 }); if (!s) return null; s.ans = 4; D.dfDone1144(s); return JSON.parse(JSON.stringify(D.save.trk.df1144)); });
        nInfo.r1 = r1;
        if (!r1 || r1.k.red !== '2026-12-01' || !r1.k.shiokara || !r1.c || r1.c.shiokara !== 1 || r1.c.red !== 2 || r1.N !== 3 || r1.e !== 13 || r1.w !== 1) nBad.push('기록 ' + JSON.stringify(r1));
        const goal = await P(() => window.__dbg.goals1145().filter(x => x.k === 'dfbook1145').map(x => x.t + '|' + x.go)); nInfo.goal = goal;
        if (goal.length !== 1 || !/잠자리 노트 2\/4\|dex:df1145/.test(goal[0])) nBad.push('길잡이 ' + JSON.stringify(goal));
        await P(() => { const D = window.__dbg; D.dfClear1144(); D.csStand1126(9); D.dfSpawn1144({ kind: 'wander', dist: 10, force: 1 }); });
        await closeAll(); await P(() => window.__dbg.goGo1145('dex:df1145'));
        const box = await page.waitForFunction(() => { const i = document.querySelector('#dex.on .dnIntro1145'); if (!i) return null; const g = document.querySelector('#dGrid'); return { cards: document.querySelectorAll('.dnC1145').length, ok: document.querySelectorAll('.dnC1145.ok').length, tab: !!document.querySelector('#dTabs [data-r="df1145"].on'), go: !!document.querySelector('[data-dn1145go]'), f: /센 톡톡 13번\(연못 하나에 평균 4\.3번\)/.test(i.textContent), over: g.scrollWidth - g.clientWidth }; }, null, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.box = box;
        if (!box || box.cards !== 4 || box.ok !== 2 || !box.tab || !box.go || !box.f || box.over > 1) nBad.push('노트 ' + JSON.stringify(box));
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await page.click('.dnC1145[data-dn1145="0"]');
        const big = await page.waitForFunction(() => { const b = document.querySelector('.dnBig1145.ok'); return b ? b.innerText.replace(/\n/g, ' ') : null; }, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.big = big && big.slice(0, 60);
        if (!big || !/밀잠자리/.test(big) || !/1번 관찰/.test(big) || !/처음 본 날 \d+월 \d+일/.test(big) || !/학배기/.test(big)) nBad.push('크게 보기 ' + big);
        // 느린 CI에선 CSS 움직임 시간이 거의 안 흘러요 → 움직임이 붙었는지 보고, 시각을 첫 톡(0.9초)·첫 물결(0.9+0.3초)로 옮겨 모양을 확인해요
        await page.click('[data-dnp1145]');
        const fl = await page.waitForFunction(() => { const b = document.querySelector('.dnBig1145.lay'); if (!b) return null; const A = b.getAnimations({ subtree: true }), dip = A.filter(a => a.animationName === 'dnDip1145'), ring = A.filter(a => a.animationName === 'dnRing1145'); if (!dip.length || ring.length < 3) return null;
          for (const a of dip) a.currentTime = 900; for (const a of ring) a.currentTime = (a.effect.getTiming().delay || 0) + 300; const m = b.querySelector('.dnM1145'), rg = [...b.querySelectorAll('.dnRg1145')];
          const t = getComputedStyle(m).transform, moving = t && t !== 'none' && !/^matrix\(1, 0, 0, 1, 0, 0\)$/.test(t), rv = rg.filter(e => +getComputedStyle(e).opacity > 0.05).length;
          return moving && rv >= 3 ? { t, ring: rv, anims: dip.length + '/' + ring.length } : null; }, null, { timeout: 9000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        if (!fl) nInfo.layRec = await P(() => { const b = document.querySelector('.dnBig1145'); return b ? { lay: b.classList.contains('lay'), an: b.getAnimations({ subtree: true }).map(a => a.animationName).slice(0, 14) } : null; });
        nInfo.lay = fl; if (!fl) nBad.push('톡톡 알 낳기 보기 안 움직임 ' + JSON.stringify(nInfo.layRec));
        await page.click('.dnC1145[data-dn1145="3"]'); await sleep(300);
        const b3 = await P(() => ({ no: !!document.querySelector('.dnBig1145.no'), m: !!document.querySelector('[data-dnp1145]'), tm: window.__dbg.DN1145.tm, lay: !!document.querySelector('.dnBig1145.lay'), t: (document.querySelector('.dnBig1145.no') || {}).innerText }));
        if (!b3.no || b3.m || b3.tm || b3.lay || !/커다란 잠자리/.test(b3.t || '')) nBad.push('못 본 칸 ' + JSON.stringify(b3));
        await P(() => document.querySelector('#dTabs button[data-r="korea"]')?.click()); await sleep(300);
        const k1 = await P(() => ({ on: document.body.classList.contains('df1145on'), intro: !!document.querySelector('.dnIntro1145') })); if (k1.on || k1.intro) nBad.push('다른 탭 ' + JSON.stringify(k1));
        await P(() => document.querySelector('#dTabs button[data-r="ws1143"]')?.click()); await sleep(200);
        const k3 = await P(() => ({ on: document.body.classList.contains('df1145on'), ws: document.body.classList.contains('ws1143on') })); if (k3.on) nBad.push('소금쟁이 탭 ' + JSON.stringify(k3));
        await P(() => document.querySelector('#dTabs button[data-r="df1145"]')?.click()); await sleep(300);
        const k2 = await P(() => ({ on: document.body.classList.contains('df1145on'), ws: document.body.classList.contains('ws1143on'), intro: !!document.querySelector('.dnIntro1145') })); if (!k2.on || k2.ws || !k2.intro) nBad.push('다시 탭 ' + JSON.stringify(k2));
        // 탭을 여는 동안 다른 자동 저장이 끼어들 수 있어요 → 잠자리 기록·코인·도감·사육장이 그대로인지 봐요
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (sv0 !== sv1) { const sd = await P(([a, b]) => { const A = JSON.parse(a || '{}'), B = JSON.parse(b || '{}'), ch = []; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) ch.push(k); const tk = []; for (const k of new Set([...Object.keys(A.trk || {}), ...Object.keys(B.trk || {})])) if (JSON.stringify((A.trk || {})[k]) !== JSON.stringify((B.trk || {})[k])) tk.push(k); return { ch, tk }; }, [sv0, sv1]); nInfo.svDiff = sd;
          if (sd.tk.includes('df1144') || sd.ch.some(k => ['coins', 'dex', 'pets', 'stars'].includes(k))) nBad.push('탭 열면 저장 바뀜 ' + JSON.stringify(sd)); }
        if (vp.width > vp.height) {
          await P(() => { window.__dbg.player.yaw += 2; });
          await page.click('[data-dn1145go]'); await sleep(400);
          const go = await P(() => { const D = window.__dbg, s = D.DF1144.list[0], p = D.player, y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return { dex: !!document.querySelector('#dex.on'), aim: Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))) }; });
          nInfo.go = go; if (go.dex || !(go.aim < 0.05)) nBad.push('잠자리 연못 찾기 ' + JSON.stringify(go));
        }
        const er = await P(() => window.__dbg.DN1145.err || window.__dbg.DF1144.err); if (er) nBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`잠자리 노트 (v1.145) ${tag}: 관찰 전 탭 없음, 관찰하면 기록(옛 기록 그대로·본 수·센 톡톡 수), 도감 잠자리 탭 4칸·센 톡톡 수·크게 보기(이름·본 수·처음 본 날·알→학배기)·톡톡 알 낳기 보기(꼬리 내림·물결), 못 본 칸 힌트, 소금쟁이 탭과 오가기, 길잡이, 탭 열어도 저장 그대로${vp.width > vp.height ? ', 잠자리 연못 찾기' : ''}`, !nBad.length, nBad.length ? nBad.slice(0, 4).join(' / ') : JSON.stringify(nInfo));
    }
  }

  if (!QUICK && (!PART || PART === 17)) {
    // v1.146 물방개 숨쉬기 관찰: 자동 점검에선 저절로 안 나오고, 내 앞 맑은 연못 속에 물속 곤충(멀리선 이름표 '물속 곤충이 헤엄쳐요'), 혼자서도 헤엄치며 가끔 물 위로 올라와 숨(물결),
    // 5m 안에선 '숨쉬기 지켜보기' 버튼(화면 안·다른 버튼과 안 겹침) → 누르면 '올라오면 톡!' 버튼(화면 안·46px 이상) → (가로 폰) 물속일 때 누르면 '아직 물속이에요!'
    // (세로 폰) 지켜보는 중 걸으면 놀라 숨음 → 다시, 올라와 숨 쉬는 순간에 세 번 누르면 관찰 성공(처음 🪙15·기록 k·c·h·m), 성공 이름표, (가로 폰) 길잡이·물방개 연못 찾기·지역 바꾸면 정리
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const pBad = [], pInfo = {}, tag = vp.width + 'x' + vp.height, wide = vp.width > vp.height, kind = wide ? 'gengoro' : 'hydro';
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.WB1133.noAuto = true; D.AT1135.noAuto = true; D.PD1138.noAuto = true; D.WS1142.noAuto = true; D.DF1144.noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); D.dbClear1146(); }); await sleep(2500);
        const auto = await P(() => ({ n: window.__dbg.DB1146.list.length, noAuto: window.__dbg.DB1146.noAuto }));
        if (auto.n || !auto.noAuto) pBad.push('자동 ' + JSON.stringify(auto));
        const c0 = await P(() => window.__dbg.save.coins);
        const sp = await P(k => { const D = window.__dbg, s = D.dbSpawn1146({ kind: k, dist: 9, face: 1, force: 1 }); if (!s) return null; D.dbAim1146(s); return { id: s.id, k: s.k.id, R: s.R }; }, kind);
        pInfo.sp = sp;
        if (!sp || sp.k !== kind) pBad.push('연못 ' + JSON.stringify(sp));
        else {
          const far = await page.waitForFunction(() => { const l = window.__dbg.DB1146.lab, el = document.querySelector('#db1146.on'); if (!l || !el) return null; return { st: l.st, t: l.t, pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          pInfo.far = far;
          if (!far || far.st !== 'far' || !/물속 곤충이 헤엄쳐요/.test(far.t) || far.pe !== 'none') pBad.push('먼 이름표 ' + JSON.stringify(far));
          // 혼자서도 헤엄치고 가끔 물 위로 올라와 숨(실제 시간 기준)
          await P(() => { window.__dbg.DB1146.list[0].nextUpMs = 0; });
          const amb = await page.waitForFunction(() => { const s = window.__dbg.DB1146.list[0]; if (!s) return null; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return s.upN > 0 && window.__dbg.DB1146.n.ring > 0 && s.moved > 0.02 ? { up: s.upN, ring: window.__dbg.DB1146.n.ring, mv: s.moved } : null; }, null, { timeout: 20000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          pInfo.amb = amb;
          if (!amb) pBad.push('혼자 헤엄·숨 ' + JSON.stringify(await P(() => { const D = window.__dbg, s = D.DB1146.list[0]; return { up: s.upN, mv: s.moved, vis: s.grp.visible, d: s.dmin, fr: D.DB1146.fr, n: D.DB1146.n }; })));
          const near = () => P(() => { const D = window.__dbg, s = D.DB1146.list[0], p = D.player; const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = s.R + 2.6; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; D.dbAim1146(s); });
          await near(); await closeAll(); await sleep(300);
          const waitTap = async () => {
            let b = null;
            for (let k = 0; k < 12 && !b; k++) {
              b = await page.waitForFunction(() => { const l = window.__dbg.DB1146.lab, el = document.querySelector('#db1146.on.tap'); if (!l || !el || l.st !== 'tap') return null; const r = el.getBoundingClientRect(); return { t: l.t, r: [r.left, r.top, r.right, r.bottom].map(Math.round), pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 1500, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!b) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.DB1146.list[0]; if (k >= 1) { try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } } D.dbAim1146(s); }, k);
            }
            return b;
          };
          const overlap = r => P(r => { const out = []; for (const q of [...document.querySelectorAll('button,[role=button]'), document.querySelector('#tl')]) { if (!q || q.closest('#db1146') || q.closest('.ov')) continue; const b = q.getBoundingClientRect(), cs = getComputedStyle(q); if (b.width < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue; if (r[0] < b.right && b.left < r[2] && r[1] < b.bottom && b.top < r[3]) out.push(q.id || q.className); } return out; }, r);
          const wtBox = () => P(() => { const l = window.__dbg.DB1146.lab, el = document.querySelector('#db1146.on.wt'); if (!l || !el) return null; const r = el.getBoundingClientRect(); return { t: l.t, s: l.s, fx: l.fx, r: [r.left, r.top, r.right, r.bottom].map(Math.round), pe: getComputedStyle(el).pointerEvents }; });
          // 지켜보기 시작(중간에 창이 떠 멈추면 다시 눌러요)
          const startWatch = async (first) => {
            for (let a = 0; a < 3; a++) {
              const b = await waitTap();
              if (!b) { pBad.push('지켜보기 버튼 ' + JSON.stringify(await P(() => ({ why: window.__dbg.DB1146.hidWhy, st: window.__dbg.DB1146.list[0] && window.__dbg.DB1146.list[0].st })))); return false; }
              if (first && a === 0) { pInfo.btn = b; if (!/숨쉬기 지켜보기/.test(b.t) || b.pe !== 'auto' || b.r[0] < 0 || b.r[1] < 0 || b.r[2] > vp.width || b.r[3] > vp.height) pBad.push('버튼 ' + JSON.stringify(b)); const h = await overlap(b.r); if (h.length) pBad.push('버튼 겹침 ' + h.join(',')); }
              await page.mouse.click((b.r[0] + b.r[2]) / 2, (b.r[1] + b.r[3]) / 2);
              const w = await page.waitForFunction(() => { const s = window.__dbg.DB1146.list[0]; return s && s.st === 'watch' ? true : null; }, null, { timeout: 3000, polling: 50 }).then(() => true).catch(() => false);
              if (w) return true;
            }
            return false;
          };
          // 느린 화면에서도 점검이 올라온 순간을 놓치지 않게: 올라와 있는 시간 4초, (가로 폰) 첫 올라오기는 6초 뒤
          await P(w => { const D = window.__dbg; D.DB1146.upMs = 4000; D.DB1146.first = w ? 6000 : null; }, wide);
          let ok = await startWatch(true);
          if (ok) {
            // '올라오면 톡!' 버튼 확인
            await sleep(400);
            const wb = await wtBox(); pInfo.wt = wb;
            if (!wb || !/올라오면 톡/.test(wb.t) || !/○○○/.test(wb.s) || wb.pe !== 'auto' || wb.r[0] < 0 || wb.r[1] < 0 || wb.r[2] > vp.width || wb.r[3] > vp.height || wb.r[3] - wb.r[1] < 46) pBad.push('톡 버튼 ' + JSON.stringify(wb));
            else { const h = await overlap(wb.r); if (h.length) pBad.push('톡 버튼 겹침 ' + h.join(',')); }
            if (wide && wb) {
              // 느린 러너에선 이름표가 읽은 뒤 움직여 톡이 빗나갈 때가 있어요(CI store #467: 톡이 안 들어가 m 0) → 누르기 직전 자리를 다시 읽고, 안 들어갔으면 최대 3번
              let ms = null; const mTry = [];
              for (let a = 0; a < 3 && !ms; a++) {
                const b2 = (await wtBox()) || wb, x = (b2.r[0] + b2.r[2]) / 2, y = (b2.r[1] + b2.r[3]) / 2;
                mTry.push(await P(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('#db1146') ? 'db' : (e.id || String(e.className) || e.tagName)) : null; }, [x, y]));
                await page.mouse.click(x, y);
                ms = await page.waitForFunction(() => { const l = window.__dbg.DB1146.lab, s = window.__dbg.DB1146.list[0]; return s && s.miss >= 1 && l && l.fx === 'miss' ? { t: l.t, st: s.st, hits: s.hits, miss: s.miss } : null; }, null, { timeout: 2500, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
              }
              pInfo.miss = ms; pInfo.mTry = mTry;
              if (!ms || !/아직 물속이에요/.test(ms.t) || ms.st !== 'watch' || ms.hits !== 0) pBad.push('물속일 때 톡 ' + JSON.stringify(ms) + ' ' + JSON.stringify(mTry) + ' ' + JSON.stringify(await P(() => { const s = window.__dbg.DB1146.list[0]; return s ? { st: s.st, miss: s.miss, hits: s.hits, n: window.__dbg.DB1146.n } : null; })));
            }
            if (!wide) {
              await page.keyboard.down('KeyW'); await page.waitForFunction(() => window.__dbg.DB1146.n.scare > 0 ? true : null, null, { timeout: 3000, polling: 50 }).catch(() => {}); await page.keyboard.up('KeyW');
              const sc = await P(() => ({ n: window.__dbg.DB1146.n.scare, st: window.__dbg.DB1146.list[0].st }));
              pInfo.scare = sc;
              if (!(sc.n > 0)) pBad.push('놀람 ' + JSON.stringify(sc));
              const sl = await page.waitForFunction(() => { const l = window.__dbg.DB1146.lab; return l && l.st === 'scare' ? l.t : null; }, null, { timeout: 2000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
              if (sc.n > 0 && !/놀라서 숨었어요/.test(sl || '')) pBad.push('놀람 이름표 ' + sl);
              await near(); await sleep(1500);
              ok = await startWatch(false);
              if (!ok) pBad.push('다시 지켜보기 안 됨');
            }
          } else pBad.push('지켜보기 안 됨');
          // 올라와 숨 쉬는 순간에 세 번 톡
          let hits = 0, tries = 0;
          while (ok && hits < 3 && tries < 8) {
            tries++;
            const up = await page.waitForFunction(() => { const D = window.__dbg, s = D.DB1146.list[0]; if (!s || s.st !== 'watch') return s ? { st: s.st } : null; const f = s.f; if (!f.up) return null; const p = (performance.now() - f.up.t0) / (D.DB1146.upMs || 1800); if (p < 0.15 || p > 0.7 || !D.dbUpOk1146(s)) return null; const el = document.querySelector('#db1146.on.wt'); if (!el) return null; const r = el.getBoundingClientRect(); return { r: [r.left, r.top, r.right, r.bottom].map(Math.round), p }; }, null, { timeout: 15000, polling: 40 }).then(h => h.jsonValue()).catch(() => null);
            if (!up || up.st) { pInfo.upFail = up || await P(() => { const D = window.__dbg, s = D.DB1146.list[0]; return { st: s.st, cnt: s.cnt, plan: s.plan && s.plan.length, why: D.DB1146.hidWhy, hits: s.hits, miss: s.miss, lab: D.DB1146.lab, cls: document.querySelector('#db1146').className, hide: D.DB1146.hudHide, d: s.dmin }; }); break; }
            await page.mouse.click((up.r[0] + up.r[2]) / 2, (up.r[1] + up.r[3]) / 2);
            hits = await P(() => { const s = window.__dbg.DB1146.list[0]; return s.hits; });
          }
          pInfo.hits = hits; pInfo.tries = tries;
          const done = await page.waitForFunction(() => window.__dbg.DB1146.list[0] && window.__dbg.DB1146.list[0].done ? true : null, null, { timeout: 3000, polling: 100 }).then(() => true).catch(() => false);
          if (!done) pBad.push('세 번 톡 ' + JSON.stringify({ hits, tries, up: pInfo.upFail, n: await P(() => window.__dbg.DB1146.n) }));
          else {
            const rec = await page.waitForFunction(k => { const r = window.__dbg.save.trk.db1146; return r && r.k && r.k[k] ? JSON.parse(JSON.stringify(r)) : null; }, kind, { timeout: 8000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
            const c1 = await P(() => window.__dbg.save.coins); pInfo.rec = rec; pInfo.dc = c1 - c0;
            if (!rec || !/^\d{4}-\d{2}-\d{2}$/.test(rec.k[kind]) || rec.N !== 1 || rec.n !== 1 || !rec.c || rec.c[kind] !== 1 || rec.h !== 3 || rec.m !== (wide ? 1 : 0) || c1 - c0 < 15) pBad.push('성공 ' + JSON.stringify({ rec, dc: c1 - c0 }));
            let lab2 = null;
            for (let k = 0; k < 12 && !lab2; k++) {
              lab2 = await page.waitForFunction(() => { const l = window.__dbg.DB1146.lab; return l && l.done ? l.t : null; }, null, { timeout: 1000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!lab2) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.DB1146.list[0], p = D.player; if (k >= 4) { const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = s.R + (k >= 8 ? 4 : 3); p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; } try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } D.dbAim1146(s); }, k);
            }
            pInfo.lab2 = lab2;
            if (!lab2 || !new RegExp((wide ? '물방개' : '물땡땡이') + ' ✓').test(lab2)) pBad.push('성공 이름표 ' + lab2 + ' ' + JSON.stringify(await P(() => ({ hide: window.__dbg.DB1146.hudHide, cls: document.querySelector('#db1146').className, why: window.__dbg.DB1146.hidWhy }))));
          }
          if (wide) {
            const s2 = await P(() => { const s = window.__dbg.dbSpawn1146({ kind: 'small', dist: 14, force: 1 }); return s ? s.id : 0; });
            const goal = await P(() => window.__dbg.goals1146().filter(x => x.k === 'db1146').map(x => x.t + '|' + x.go)); pInfo.goal = goal;
            if (!s2 || goal.length !== 1 || !/물속 숨쉬기 1\/2\|db1146/.test(goal[0])) pBad.push('길잡이 ' + JSON.stringify(goal));
            await P(() => { window.__dbg.player.yaw += 2; window.__dbg.goGo1146('db1146'); });
            const aim = await P(id => { const D = window.__dbg, s = D.DB1146.list.find(q => q.id === id), p = D.player; const y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))); }, s2);
            if (!(aim < 0.05)) pBad.push('물방개 연못 찾기 ' + aim);
            await P(() => window.__dbg.travel('alps')); await sleep(3000);
            const left = await P(() => window.__dbg.DB1146.list.length); if (left) pBad.push('지역 바꿔도 남음 ' + left);
          }
        }
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1') || '{}'); return j.trk && j.trk.db1146 ? Object.keys(j.trk.db1146.k || {}) : null; }); pInfo.sv = sv;
        if (!sv || !sv.includes(kind)) pBad.push('저장 ' + JSON.stringify(sv));
        const er = await P(() => window.__dbg.DB1146.err); if (er) pBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) pBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { pBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`물방개 숨쉬기 관찰 (v1.146) ${tag}: 자동 점검에선 안 나오고, 멀리선 이름표·혼자 헤엄치며 가끔 올라와 숨(물결), 가까이선 '숨쉬기 지켜보기' 버튼(화면 안·버튼과 안 겹침), 누르면 '올라오면 톡!' 버튼(화면 안·46px)${wide ? ', 물속일 때 누르면 아직 물속이에요' : ', 지켜보는 중 걸으면 놀라 숨음 → 다시'}, 올라와 숨 쉬는 순간에 세 번 톡 → 관찰 성공(처음 🪙15·기록)${wide ? ', 길잡이·물방개 연못 찾기·지역 바꾸면 정리' : ''}`, !pBad.length, pBad.length ? pBad.slice(0, 4).join(' / ') : JSON.stringify(pInfo));
    }
  }

  if (!QUICK && (!PART || PART === 17)) {
    // v1.147 물방개 노트: 관찰 전엔 탭 없음, 관찰하면 기록(옛 기록 그대로·본 수·맞힌 톡·틀린 톡), 도감 '🫧 물방개' 탭 4칸(본 2·못 본 2)·맞힌 톡 수,
    // 크게 보기(이름·본 수·처음 본 날·숨 쉬는 곳·한살이 한 줄)·숨쉬기 보기(올라옴·물결·'숨!'), 못 본 칸 힌트, 근처 연못이면 '물방개 연못 찾기', 잠자리 탭과 오가기, 길잡이, 탭을 열어도 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const nBad = [], nInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); D.CS1126.noAuto = true; D.WB1133.noAuto = true; D.AT1135.noAuto = true; D.PD1138.noAuto = true; D.WS1142.noAuto = true; D.DF1144.noAuto = true; D.DB1146.noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); D.dbClear1146(); }); await sleep(500);
        await P(() => window.__dbg.goGo1147('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => !!document.querySelector('#dTabs [data-r="db1147"]')); if (t0) nBad.push('관찰 전 탭 있음');
        await P(() => window.__dbg.closeDex1147()); await closeAll();
        await P(() => { const D = window.__dbg; D.save.trk.db1146 = { k: { small: '2026-12-01' }, c: { small: 2 }, N: 2, d: '2000-01-01', n: 2, h: 7, m: 1 }; D.save.trk.df1144 = { k: { red: '2026-12-01' }, c: { red: 1 }, N: 1, d: '2000-01-01', n: 1, e: 4, w: 0 }; });
        const r1 = await P(() => { const D = window.__dbg, s = D.dbSpawn1146({ kind: 'gengoro', dist: 8, face: 1, force: 1 }); if (!s) return null; s.hits = 3; s.missTot = 2; D.dbDone1146(s); return JSON.parse(JSON.stringify(D.save.trk.db1146)); });
        nInfo.r1 = r1;
        if (!r1 || r1.k.small !== '2026-12-01' || !r1.k.gengoro || !r1.c || r1.c.gengoro !== 1 || r1.c.small !== 2 || r1.N !== 3 || r1.h !== 10 || r1.m !== 3) nBad.push('기록 ' + JSON.stringify(r1));
        const goal = await P(() => window.__dbg.goals1147().filter(x => x.k === 'dbbook1147').map(x => x.t + '|' + x.go)); nInfo.goal = goal;
        if (goal.length !== 1 || !/물방개 노트 2\/4\|dex:db1147/.test(goal[0])) nBad.push('길잡이 ' + JSON.stringify(goal));
        await P(() => { const D = window.__dbg; D.dbClear1146(); D.csStand1126(9); D.dbSpawn1146({ kind: 'hydro', dist: 10, force: 1 }); });
        await closeAll(); await P(() => window.__dbg.goGo1147('dex:db1147'));
        const box = await page.waitForFunction(() => { const i = document.querySelector('#dex.on .dbnIntro1147'); if (!i) return null; const g = document.querySelector('#dGrid'); return { cards: document.querySelectorAll('.dbnC1147').length, ok: document.querySelectorAll('.dbnC1147.ok').length, tab: !!document.querySelector('#dTabs [data-r="db1147"].on'), go: !!document.querySelector('[data-dbn1147go]'), f: /맞힌 톡 10번\(연못 하나에 평균 3\.3번\)/.test(i.textContent) && /물속일 때 누른 톡 3번/.test(i.textContent), over: g.scrollWidth - g.clientWidth }; }, null, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.box = box;
        if (!box || box.cards !== 4 || box.ok !== 2 || !box.tab || !box.go || !box.f || box.over > 1) nBad.push('노트 ' + JSON.stringify(box));
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await page.click('.dbnC1147[data-dbn1147="0"]');
        const big = await page.waitForFunction(() => { const b = document.querySelector('.dbnBig1147.ok'); return b ? b.innerText.replace(/\n/g, ' ') : null; }, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.big = big && big.slice(0, 60);
        if (!big || !/물방개/.test(big) || !/1번 관찰/.test(big) || !/처음 본 날 \d+월 \d+일/.test(big) || !/꽁무니로 숨/.test(big) || !/번데기/.test(big)) nBad.push('크게 보기 ' + big);
        // 세로 폰에선 버튼이 목록 아래 끝에 걸칠 수 있어요 → 가운데로 굴린 뒤 눌러요
        await P(() => document.querySelector('[data-dbnp1147]')?.scrollIntoView({ block: 'center' })); await sleep(400);
        // 느린 CI에선 CSS 움직임 시간이 거의 안 흘러요 → 움직임이 붙었는지 보고, 시각을 물 위에 올라온 때(2초)·첫 물결(1.6+0.3초)로 옮겨 모양을 확인해요
        await page.click('[data-dbnp1147]');
        const fl = await page.waitForFunction(() => { const b = document.querySelector('.dbnBig1147.lay'); if (!b) return null; const A = b.getAnimations({ subtree: true }), rise = A.filter(a => a.animationName === 'dbnRise1147'), ring = A.filter(a => a.animationName === 'dbnRing1147'), tx = A.filter(a => a.animationName === 'dbnTxA1147'); if (!rise.length || ring.length < 2 || !tx.length) return null;
          for (const a of rise) a.currentTime = 2000; for (const a of tx) a.currentTime = 2000; for (const a of ring) a.currentTime = (a.effect.getTiming().delay || 0) + 300; const m = b.querySelector('.dbnM1147'), rg = [...b.querySelectorAll('.dbnRg1147')], te = b.querySelector('.dbnTx1147');
          const t = getComputedStyle(m).transform, moving = t && t !== 'none' && !/^matrix\(1, 0, 0, 1, 0, 0\)$/.test(t), rv = rg.filter(e => +getComputedStyle(e).opacity > 0.05).length, to = +getComputedStyle(te).opacity;
          return moving && rv >= 2 && to > 0.5 ? { t, ring: rv, to, anims: rise.length + '/' + ring.length } : null; }, null, { timeout: 9000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        if (!fl) nInfo.layRec = await P(() => { const b = document.querySelector('.dbnBig1147'); return b ? { lay: b.classList.contains('lay'), play: window.__dbg.DBN1147.n.play, an: b.getAnimations({ subtree: true }).map(a => a.animationName).slice(0, 14) } : null; });
        nInfo.lay = fl; if (!fl) nBad.push('숨쉬기 보기 안 움직임 ' + JSON.stringify(nInfo.layRec));
        await page.click('.dbnC1147[data-dbn1147="3"]'); await sleep(300);
        const b3 = await P(() => ({ no: !!document.querySelector('.dbnBig1147.no'), m: !!document.querySelector('[data-dbnp1147]'), tm: window.__dbg.DBN1147.tm, lay: !!document.querySelector('.dbnBig1147.lay'), t: (document.querySelector('.dbnBig1147.no') || {}).innerText }));
        if (!b3.no || b3.m || b3.tm || b3.lay || !/커다란 물속 곤충/.test(b3.t || '')) nBad.push('못 본 칸 ' + JSON.stringify(b3));
        await P(() => document.querySelector('#dTabs button[data-r="korea"]')?.click()); await sleep(300);
        const k1 = await P(() => ({ on: document.body.classList.contains('db1147on'), intro: !!document.querySelector('.dbnIntro1147') })); if (k1.on || k1.intro) nBad.push('다른 탭 ' + JSON.stringify(k1));
        await P(() => document.querySelector('#dTabs button[data-r="df1145"]')?.click()); await sleep(300);
        const k3 = await P(() => ({ on: document.body.classList.contains('db1147on'), df: document.body.classList.contains('df1145on'), dn: !!document.querySelector('.dnIntro1145') })); if (k3.on || !k3.df || !k3.dn) nBad.push('잠자리 탭 ' + JSON.stringify(k3));
        await P(() => document.querySelector('#dTabs button[data-r="db1147"]')?.click()); await sleep(300);
        const k2 = await P(() => ({ on: document.body.classList.contains('db1147on'), df: document.body.classList.contains('df1145on'), intro: !!document.querySelector('.dbnIntro1147') })); if (!k2.on || k2.df || !k2.intro) nBad.push('다시 탭 ' + JSON.stringify(k2));
        // 탭을 여는 동안 다른 자동 저장이 끼어들 수 있어요 → 물방개 기록·코인·도감·사육장이 그대로인지 봐요
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (sv0 !== sv1) { const sd = await P(([a, b]) => { const A = JSON.parse(a || '{}'), B = JSON.parse(b || '{}'), ch = []; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) ch.push(k); const tk = []; for (const k of new Set([...Object.keys(A.trk || {}), ...Object.keys(B.trk || {})])) if (JSON.stringify((A.trk || {})[k]) !== JSON.stringify((B.trk || {})[k])) tk.push(k); return { ch, tk }; }, [sv0, sv1]); nInfo.svDiff = sd;
          if (sd.tk.includes('db1146') || sd.ch.some(k => ['coins', 'dex', 'pets', 'stars'].includes(k))) nBad.push('탭 열면 저장 바뀜 ' + JSON.stringify(sd)); }
        if (vp.width > vp.height) {
          await P(() => { window.__dbg.player.yaw += 2; });
          await page.click('[data-dbn1147go]'); await sleep(400);
          const go = await P(() => { const D = window.__dbg, s = D.DB1146.list[0], p = D.player, y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return { dex: !!document.querySelector('#dex.on'), aim: Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))) }; });
          nInfo.go = go; if (go.dex || !(go.aim < 0.05)) nBad.push('물방개 연못 찾기 ' + JSON.stringify(go));
        }
        const er = await P(() => window.__dbg.DBN1147.err || window.__dbg.DB1146.err); if (er) nBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`물방개 노트 (v1.147) ${tag}: 관찰 전 탭 없음, 관찰하면 기록(옛 기록 그대로·본 수·맞힌 톡·틀린 톡), 도감 물방개 탭 4칸·맞힌 톡 수·크게 보기(이름·본 수·처음 본 날·숨 쉬는 곳·한살이)·숨쉬기 보기(올라옴·물결·숨!), 못 본 칸 힌트, 잠자리 탭과 오가기, 길잡이, 탭 열어도 저장 그대로${vp.width > vp.height ? ', 물방개 연못 찾기' : ''}`, !nBad.length, nBad.length ? nBad.slice(0, 4).join(' / ') : JSON.stringify(nInfo));
    }
  }

  if (!QUICK && (!PART || PART === 18)) {
    // v1.148 꿀벌 8자 춤: 자동 점검에선 저절로 안 나오고, 내 앞 벌통(멀리선 이름표 '벌통에 꿀벌이 붕붕'), 5m 안에선 '꿀벌 춤 보기' 버튼(화면 안·다른 버튼과 안 겹침)
    // → 누르면 벌집 안 창(화면 안·버튼·지도·조이스틱과 안 겹침)에서 꿀벌이 8자 춤(움직임) → (세로 폰) 지켜보는 중 걸으면 벌들이 놀라 창 닫힘 → 다시
    // → 춤이 끝나면 화살표 3개(48px 이상) → (가로 폰) 틀린 화살표면 '아쉬워요' 뒤 다시 춤 → 맞는 화살표면 꽃밭 성공(처음 🪙15·기록 k·c·w),
    // 춤 방향(해 쪽 기준)으로 꽃밭이 생기고 벌 4마리가 오감, 성공 이름표, (가로 폰) 길잡이·벌통 찾기·지역 바꾸면 정리
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const pBad = [], pInfo = {}, tag = vp.width + 'x' + vp.height, wide = vp.width > vp.height, kind = wide ? 'sun' : 'clover';
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); for (const k of ['CS1126', 'WB1133', 'AT1135', 'PD1138', 'WS1142', 'DF1144', 'DB1146']) D[k].noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); D.dbClear1146(); D.bwClear1148(); }); await sleep(2500);
        const auto = await P(() => ({ n: window.__dbg.BW1148.list.length, noAuto: window.__dbg.BW1148.noAuto }));
        if (auto.n || !auto.noAuto) pBad.push('자동 ' + JSON.stringify(auto));
        const c0 = await P(() => window.__dbg.save.coins);
        const sp = await P(k => { const D = window.__dbg, s = D.bwSpawn1148({ kind: k, dist: 9, face: 1, force: 1 }); if (!s) return null; D.bwAim1148(s); return { id: s.id, k: s.k.id }; }, kind);
        pInfo.sp = sp;
        if (!sp || sp.k !== kind) pBad.push('벌통 ' + JSON.stringify(sp));
        else {
          const far = await page.waitForFunction(() => { const l = window.__dbg.BW1148.lab, el = document.querySelector('#bw1148.on'); if (!l || !el) return null; return { st: l.st, t: l.t, pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          pInfo.far = far;
          if (!far || far.st !== 'far' || !/꿀벌이 붕붕/.test(far.t) || far.pe !== 'none') pBad.push('먼 이름표 ' + JSON.stringify(far));
          const near = () => P(() => { const D = window.__dbg, s = D.BW1148.list[0], p = D.player; const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = 3.4; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; D.bwAim1148(s); });
          await near(); await closeAll(); await sleep(300);
          const waitTap = async () => {
            let b = null;
            for (let k = 0; k < 12 && !b; k++) {
              b = await page.waitForFunction(() => { const l = window.__dbg.BW1148.lab, el = document.querySelector('#bw1148.on.tap'); if (!l || !el || l.st !== 'tap') return null; const r = el.getBoundingClientRect(); return { t: l.t, r: [r.left, r.top, r.right, r.bottom].map(Math.round), pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 1500, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!b) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.BW1148.list[0]; if (k >= 1) { try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } } D.bwAim1148(s); }, k);
            }
            return b;
          };
          const overlap = (r, self) => P(([r, self]) => { const out = []; for (const q of [...document.querySelectorAll('button,[role=button]'), document.querySelector('#tl'), document.querySelector('#joy')]) { if (!q || q.closest(self) || q.closest('.ov')) continue; const b = q.getBoundingClientRect(), cs = getComputedStyle(q); if (b.width < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue; if (r[0] < b.right && b.left < r[2] && r[1] < b.bottom && b.top < r[3]) out.push(q.id || q.className); } return out; }, [r, self]);
          const panBox = () => P(() => { const el = document.querySelector('#bw1148p.on'); if (!el) return null; const r = el.getBoundingClientRect(); return { r: [r.left, r.top, r.right, r.bottom].map(Math.round), b: el.querySelector('b').textContent, st: el.dataset.st }; });
          const startWatch = async (first) => {
            for (let a = 0; a < 3; a++) {
              const b = await waitTap();
              if (!b) { pBad.push('춤 보기 버튼 ' + JSON.stringify(await P(() => ({ why: window.__dbg.BW1148.hidWhy, st: window.__dbg.BW1148.list[0] && window.__dbg.BW1148.list[0].st })))); return false; }
              if (first && a === 0) { pInfo.btn = b; if (!/꿀벌 춤 보기/.test(b.t) || b.pe !== 'auto' || b.r[0] < 0 || b.r[1] < 0 || b.r[2] > vp.width || b.r[3] > vp.height) pBad.push('버튼 ' + JSON.stringify(b)); const h = await overlap(b.r, '#bw1148'); if (h.length) pBad.push('버튼 겹침 ' + h.join(',')); }
              await page.mouse.click((b.r[0] + b.r[2]) / 2, (b.r[1] + b.r[3]) / 2);
              const w = await page.waitForFunction(() => { const s = window.__dbg.BW1148.list[0]; return s && s.st === 'watch' && document.querySelector('#bw1148p.on') ? true : null; }, null, { timeout: 3000, polling: 50 }).then(() => true).catch(() => false);
              if (w) return true;
            }
            return false;
          };
          let ok = await startWatch(true);
          if (ok) {
            await sleep(500);
            const pb = await panBox(); pInfo.pan = pb;
            if (!pb || !/8자 춤/.test(pb.b) || pb.r[0] < 0 || pb.r[1] < 0 || pb.r[2] > vp.width || pb.r[3] > vp.height) pBad.push('춤 창 ' + JSON.stringify(pb));
            else { const h = await overlap(pb.r, '#bw1148p'); if (h.length) pBad.push('춤 창 겹침 ' + h.join(',') + ' ' + JSON.stringify(pb.r) + ' ' + JSON.stringify(await P(() => ({ pass: window.__dbg.BW1148.pass, why: window.__dbg.BW1148.why, tl: document.querySelector('#tl').getBoundingClientRect().bottom })))); }
            // 춤추는 꿀벌이 움직여요(창 안 그림 위치가 바뀜)
            const q1 = await P(() => window.__dbg.BW1148.pan); await sleep(450); await page.waitForFunction(q => { const p = window.__dbg.BW1148.pan; return !q || (p && (p.x !== q.x || p.y !== q.y)) ? true : null; }, q1, { timeout: 5000, polling: 100 }).catch(() => {}); /* 느린 CI에선 창 그림이 늦게 바뀌어요(최대 5초) */ const q2 = await P(() => window.__dbg.BW1148.pan);
            pInfo.dance = [q1 && [q1.x, q1.y], q2 && [q2.x, q2.y]];
            if (!q1 || !q2 || (q1.x === q2.x && q1.y === q2.y)) pBad.push('춤 안 움직임 ' + JSON.stringify(pInfo.dance));
            if (!wide) {
              await page.keyboard.down('KeyW'); await page.waitForFunction(() => window.__dbg.BW1148.n.scare > 0 ? true : null, null, { timeout: 3000, polling: 50 }).catch(() => {}); await page.keyboard.up('KeyW');
              const sc = await P(() => ({ n: window.__dbg.BW1148.n.scare, st: window.__dbg.BW1148.list[0].st, pan: !!document.querySelector('#bw1148p.on') }));
              pInfo.scare = sc;
              if (!(sc.n > 0) || sc.pan) pBad.push('놀람 ' + JSON.stringify(sc));
              const sl = await page.waitForFunction(() => { const l = window.__dbg.BW1148.lab; return l && l.st === 'scare' ? l.t : null; }, null, { timeout: 2500, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
              if (sc.n > 0 && !/놀랐어요/.test(sl || '')) pBad.push('놀람 이름표 ' + sl);
              await near(); await sleep(3200);
              ok = await startWatch(false);
              if (!ok) pBad.push('다시 춤 보기 안 됨');
            }
          } else pBad.push('춤 보기 안 됨');
          // 춤이 끝나면 화살표 3개
          const choose = async () => {
            await P(() => { window.__dbg.BW1148.list[0].untilMs = 0; });
            return page.waitForFunction(() => { const s = window.__dbg.BW1148.list[0]; if (!s || s.st !== 'choose') return null; const bs = [...document.querySelectorAll('#bw1148p.on.cho .ch button[data-k]')]; if (bs.length !== 3) return null; return { ans: s.ans, bs: bs.map(b => { const r = b.getBoundingClientRect(); return { k: +b.dataset.k, r: [r.left, r.top, r.right, r.bottom].map(Math.round) }; }) }; }, null, { timeout: 4000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
          };
          let ch = ok ? await choose() : null;
          pInfo.ch = ch;
          if (ok && !ch) pBad.push('화살표 ' + JSON.stringify(await P(() => ({ st: window.__dbg.BW1148.list[0].st, pan: window.__dbg.BW1148.pan }))));
          if (ch) {
            for (const b of ch.bs) if (b.r[2] - b.r[0] < 48 || b.r[3] - b.r[1] < 44 || b.r[0] < 0 || b.r[2] > vp.width || b.r[3] > vp.height) pBad.push('화살표 크기 ' + JSON.stringify(b));
            if (!ch.bs.some(b => b.k === ch.ans)) pBad.push('정답 화살표 없음 ' + JSON.stringify(ch));
            if (wide) {
              const wb = ch.bs.find(b => b.k !== ch.ans);
              await page.mouse.click((wb.r[0] + wb.r[2]) / 2, (wb.r[1] + wb.r[3]) / 2);
              const wr = await page.waitForFunction(() => { const s = window.__dbg.BW1148.list[0], el = document.querySelector('#bw1148p.on'); return s && s.st === 'wrong' && el ? { b: el.querySelector('b').textContent, w: window.__dbg.save.trk.bw1148 && window.__dbg.save.trk.bw1148.w } : null; }, null, { timeout: 3000, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
              pInfo.wrong = wr;
              if (!wr || !/아쉬워요/.test(wr.b) || wr.w !== 1) pBad.push('틀린 화살표 ' + JSON.stringify(wr));
              await P(() => { window.__dbg.BW1148.list[0].untilMs = 0; });
              const rw = await page.waitForFunction(() => { const s = window.__dbg.BW1148.list[0]; return s && s.st === 'watch' ? true : null; }, null, { timeout: 10000, polling: 50 }).then(() => true).catch(() => false); /* 느린 CI(APK 빌드 안 18부 동시 실행)에선 화면이 드물게 그려져 3초로는 모자랐어요 */
              if (!rw) pBad.push('틀린 뒤 다시 춤 안 됨 ' + JSON.stringify(await P(() => { const s = window.__dbg.BW1148.list[0]; return s && { st: s.st, u: s.untilMs, fr: window.__dbg.BW1148.fr }; })));
              ch = await choose(); pInfo.ch2 = ch;
              if (!ch) pBad.push('다시 화살표 안 됨');
            }
          }
          if (ch) {
            const rb = ch.bs.find(b => b.k === ch.ans);
            await page.mouse.click((rb.r[0] + rb.r[2]) / 2, (rb.r[1] + rb.r[3]) / 2);
          }
          const done = await page.waitForFunction(() => window.__dbg.BW1148.list[0] && window.__dbg.BW1148.list[0].done ? true : null, null, { timeout: 3000, polling: 100 }).then(() => true).catch(() => false);
          if (!done) pBad.push('맞는 화살표 ' + JSON.stringify(await P(() => ({ st: window.__dbg.BW1148.list[0].st, n: window.__dbg.BW1148.n }))));
          else {
            const rec = await page.waitForFunction(k => { const r = window.__dbg.save.trk.bw1148; return r && r.k && r.k[k] ? JSON.parse(JSON.stringify(r)) : null; }, kind, { timeout: 8000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
            const c1 = await P(() => window.__dbg.save.coins); pInfo.rec = rec; pInfo.dc = c1 - c0;
            if (!rec || !/^\d{4}-\d{2}-\d{2}$/.test(rec.k[kind]) || rec.N !== 1 || rec.n !== 1 || !rec.c || rec.c[kind] !== 1 || (+rec.w || 0) !== (wide ? 1 : 0) || c1 - c0 < 15) pBad.push('성공 ' + JSON.stringify({ rec, dc: c1 - c0 }));
            // 꽃밭이 춤 방향(해 쪽 기준)으로 생기고 벌 4마리가 오가요
            const fp = await P(() => { const D = window.__dbg, s = D.BW1148.list[0]; if (!s.fp || !s.patch) return null; const dv = D.bwDirXZ1148(s.ans), a = Math.atan2(s.fp.z - s.P.z, s.fp.x - s.P.x), b = Math.atan2(dv.z, dv.x); return { d: +Math.hypot(s.fp.x - s.P.x, s.fp.z - s.P.z).toFixed(2), da: +Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))).toFixed(3), vis: s.patch.visible, fly: s.bees.filter(q => q.fly).length, pan: !!document.querySelector('#bw1148p.on') }; });
            pInfo.fp = fp;
            if (!fp || fp.d < 3.9 || fp.d > 9.1 || fp.da > 0.05 || !fp.vis || fp.fly !== 4 || fp.pan) pBad.push('꽃밭 ' + JSON.stringify(fp));
            let lab2 = null;
            for (let k = 0; k < 12 && !lab2; k++) {
              lab2 = await page.waitForFunction(() => { const l = window.__dbg.BW1148.lab; return l && l.done ? l.t : null; }, null, { timeout: 1000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!lab2) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.BW1148.list[0], p = D.player; if (k >= 4) { const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = k >= 8 ? 5 : 4; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; } try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } D.bwAim1148(s); }, k);
            }
            pInfo.lab2 = lab2;
            if (!lab2 || !new RegExp((wide ? '해바라기' : '토끼풀꽃') + '밭을 찾았어요 ✓').test(lab2)) pBad.push('성공 이름표 ' + lab2 + ' ' + JSON.stringify(await P(() => ({ hide: window.__dbg.BW1148.hudHide, cls: document.querySelector('#bw1148').className, why: window.__dbg.BW1148.hidWhy }))));
          }
          if (wide) {
            const s2 = await P(() => { const s = window.__dbg.bwSpawn1148({ kind: 'rape', dist: 14, force: 1 }); return s ? s.id : 0; });
            const goal = await P(() => window.__dbg.goals1148().filter(x => x.k === 'bw1148').map(x => x.t + '|' + x.go)); pInfo.goal = goal;
            if (!s2 || goal.length !== 1 || !/꿀벌 춤 1\/2\|bw1148/.test(goal[0])) pBad.push('길잡이 ' + JSON.stringify(goal));
            await P(() => { window.__dbg.player.yaw += 2; window.__dbg.goGo1148('bw1148'); });
            const aim = await P(id => { const D = window.__dbg, s = D.BW1148.list.find(q => q.id === id), p = D.player; const y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))); }, s2);
            if (!(aim < 0.05)) pBad.push('벌통 찾기 ' + aim);
            await P(() => window.__dbg.travel('alps')); await sleep(3000);
            const left = await P(() => window.__dbg.BW1148.list.length); if (left) pBad.push('지역 바꿔도 남음 ' + left);
          }
        }
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1') || '{}'); return j.trk && j.trk.bw1148 ? Object.keys(j.trk.bw1148.k || {}) : null; }); pInfo.sv = sv;
        if (!sv || !sv.includes(kind)) pBad.push('저장 ' + JSON.stringify(sv));
        const er = await P(() => window.__dbg.BW1148.err); if (er) pBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) pBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { pBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`꿀벌 8자 춤 (v1.148) ${tag}: 자동 점검에선 안 나오고, 멀리선 이름표, 가까이선 '꿀벌 춤 보기' 버튼(화면 안·버튼과 안 겹침), 누르면 벌집 안 창(화면 안·안 겹침)에서 꿀벌 8자 춤${wide ? ', 틀린 화살표면 아쉬워요 → 다시 춤' : ', 지켜보는 중 걸으면 벌들이 놀람 → 다시'}, 화살표 3개(48px) 중 맞는 쪽 → 꽃밭 성공(처음 🪙15·기록), 춤 방향(해 쪽 기준)에 꽃밭·벌 4마리 오감, 성공 이름표${wide ? ', 길잡이·벌통 찾기·지역 바꾸면 정리' : ''}`, !pBad.length, pBad.length ? pBad.slice(0, 4).join(' / ') : JSON.stringify(pInfo));
    }
  }

  if (!QUICK && (!PART || PART === 18)) {
    // v1.149 꿀벌 노트: 꽃밭 찾기 전엔 탭 없음, 찾으면 기록(옛 기록 그대로·찾은 수·틀린 수), 도감 '🐝 꿀벌' 탭 4칸(찾은 2·못 찾은 2)·다시 고른 화살표 수,
    // 크게 보기(이름·찾은 수·처음 찾은 날·꽃 키·이 꽃밭을 알리는 춤 방향)·8자 춤 보기(흔들며 꽃밭 쪽으로 감, JS 타이머로 움직임), 못 찾은 칸 힌트,
    // 근처 벌통이면 '벌통 찾기', 물방개 탭과 오가기, 길잡이, 탭을 열어도 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const nBad = [], nInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); for (const k of ['CS1126', 'WB1133', 'AT1135', 'PD1138', 'WS1142', 'DF1144', 'DB1146', 'BW1148']) D[k].noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); D.dbClear1146(); D.bwClear1148(); }); await sleep(500);
        await P(() => window.__dbg.goGo1149('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => !!document.querySelector('#dTabs [data-r="bw1149"]')); if (t0) nBad.push('찾기 전 탭 있음');
        await P(() => window.__dbg.closeDex1149()); await closeAll();
        await P(() => { const D = window.__dbg; D.save.trk.bw1148 = { k: { clover: '2026-12-01' }, c: { clover: 2 }, N: 2, d: '2000-01-01', n: 0, w: 1 }; D.save.trk.db1146 = { k: { small: '2026-12-01' }, c: { small: 1 }, N: 1, d: '2000-01-01', n: 1, h: 3, m: 0 }; });
        const r1 = await P(() => { const D = window.__dbg, s = D.bwSpawn1148({ kind: 'sun', dist: 9, face: 1, force: 1 }); if (!s) return null; D.bwWatch1148(s, { k: 3 }); s.st = 'choose'; s.ch = [3, 6, 0]; const ok = D.bwAnswer1148(s, 3); return { ok, r: JSON.parse(JSON.stringify(D.save.trk.bw1148)) }; });
        nInfo.r1 = r1;
        if (!r1 || !r1.ok || r1.r.k.clover !== '2026-12-01' || !r1.r.k.sun || r1.r.c.sun !== 1 || r1.r.c.clover !== 2 || r1.r.N !== 3 || r1.r.w !== 1) nBad.push('기록 ' + JSON.stringify(r1));
        const goal = await P(() => window.__dbg.goals1149().filter(x => x.k === 'bwbook1149').map(x => x.t + '|' + x.go)); nInfo.goal = goal;
        if (goal.length !== 1 || !/꿀벌 노트 2\/4\|dex:bw1149/.test(goal[0])) nBad.push('길잡이 ' + JSON.stringify(goal));
        await P(() => { const D = window.__dbg; D.bwClear1148(); D.csStand1126(9); D.bwSpawn1148({ kind: 'rape', dist: 10, force: 1 }); });
        await closeAll(); await P(() => window.__dbg.goGo1149('dex:bw1149'));
        const box = await page.waitForFunction(() => { const i = document.querySelector('#dex.on .bnIntro1149'); if (!i) return null; const g = document.querySelector('#dGrid'); return { cards: document.querySelectorAll('.bnC1149').length, ok: document.querySelectorAll('.bnC1149.ok').length, tab: !!document.querySelector('#dTabs [data-r="bw1149"].on'), go: !!document.querySelector('[data-bn1149go]'), f: /찾은 꽃밭 3곳/.test(i.textContent) && /다시 고른 화살표 1번/.test(i.textContent) && /위쪽 = 해 쪽/.test(i.textContent), over: g.scrollWidth - g.clientWidth }; }, null, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.box = box;
        if (!box || box.cards !== 4 || box.ok !== 2 || !box.tab || !box.go || !box.f || box.over > 1) nBad.push('노트 ' + JSON.stringify(box));
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await P(() => document.querySelector('.bnC1149[data-bn1149="2"]')?.scrollIntoView({ block: 'center' })); await sleep(300);
        await page.click('.bnC1149[data-bn1149="2"]');
        const big = await page.waitForFunction(() => { const b = document.querySelector('.bnBig1149.ok'); return b ? b.innerText.replace(/\n/g, ' ') : null; }, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.big = big && big.slice(0, 60);
        if (!big || !/해바라기밭/.test(big) || !/1번 찾음/.test(big) || !/처음 찾은 날 \d+월 \d+일/.test(big) || !/키 큰 꽃/.test(big) || !/해 쪽에서 오른쪽으로 비스듬히/.test(big)) nBad.push('크게 보기 ' + big);
        // 춤 모양: 흔드는 동안(1.1초) 벌이 꽃밭 쪽(해바라기 = 해 쪽에서 오른쪽 45°)으로 가 있어요
        const pose = await P(() => { const q = window.__dbg.bnAt1149(1100), D = document.querySelector('.bnD1149'); if (!q) return null; const th = q.k * Math.PI / 4; return { k: q.k, wag: q.wag, along: +(q.x * Math.sin(th) - q.y * Math.cos(th)).toFixed(1), tf: D ? D.getAttribute('transform') : '' }; });
        nInfo.pose = pose;
        if (!pose || pose.k !== 1 || !pose.wag || !(pose.along > 10) || !/translate\(/.test(pose.tf)) nBad.push('춤 모양 ' + JSON.stringify(pose));
        // 세로 폰에선 버튼이 목록 아래 끝에 걸칠 수 있어요 → 가운데로 굴린 뒤 눌러요
        await P(() => document.querySelector('[data-bnp1149]')?.scrollIntoView({ block: 'center' })); await sleep(400);
        await page.click('[data-bnp1149]');
        const pl = await page.waitForFunction(() => { const b = document.querySelector('.bnBig1149.lay'), p = window.__dbg.BN1149.pos; if (!b || !p || p.ms < 150) return null; return { ms: p.ms, x: p.x, y: p.y, step: window.__dbg.BN1149.n.step }; }, null, { timeout: 9000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
        if (!pl) nInfo.plRec = await P(() => ({ lay: !!document.querySelector('.bnBig1149.lay'), n: window.__dbg.BN1149.n, pos: window.__dbg.BN1149.pos, tm: !!window.__dbg.BN1149.tm }));
        nInfo.play = pl; if (!pl || (pl.x === 0 && pl.y === 0)) nBad.push('8자 춤 보기 안 움직임 ' + JSON.stringify(nInfo.plRec || pl));
        await P(() => document.querySelector('.bnC1149[data-bn1149="3"]')?.scrollIntoView({ block: 'center' })); await sleep(300);
        await page.click('.bnC1149[data-bn1149="3"]'); await sleep(300);
        const b3 = await P(() => ({ no: !!document.querySelector('.bnBig1149.no'), m: !!document.querySelector('[data-bnp1149]'), tm: window.__dbg.BN1149.tm, lay: !!document.querySelector('.bnBig1149.lay'), t: (document.querySelector('.bnBig1149.no') || {}).innerText }));
        if (!b3.no || b3.m || b3.tm || b3.lay || !/보랏빛/.test(b3.t || '')) nBad.push('못 찾은 칸 ' + JSON.stringify(b3));
        await P(() => document.querySelector('#dTabs button[data-r="korea"]')?.click()); await sleep(300);
        const k1 = await P(() => ({ on: document.body.classList.contains('bw1149on'), intro: !!document.querySelector('.bnIntro1149') })); if (k1.on || k1.intro) nBad.push('다른 탭 ' + JSON.stringify(k1));
        await P(() => document.querySelector('#dTabs button[data-r="db1147"]')?.click()); await sleep(300);
        const k3 = await P(() => ({ on: document.body.classList.contains('bw1149on'), db: document.body.classList.contains('db1147on'), dn: !!document.querySelector('.dbnIntro1147') })); if (k3.on || !k3.db || !k3.dn) nBad.push('물방개 탭 ' + JSON.stringify(k3));
        await P(() => document.querySelector('#dTabs button[data-r="bw1149"]')?.click()); await sleep(300);
        const k2 = await P(() => ({ on: document.body.classList.contains('bw1149on'), db: document.body.classList.contains('db1147on'), intro: !!document.querySelector('.bnIntro1149') })); if (!k2.on || k2.db || !k2.intro) nBad.push('다시 탭 ' + JSON.stringify(k2));
        // 탭을 여는 동안 다른 자동 저장이 끼어들 수 있어요 → 꿀벌 기록·코인·도감·사육장이 그대로인지 봐요
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (sv0 !== sv1) { const sd = await P(([a, b]) => { const A = JSON.parse(a || '{}'), B = JSON.parse(b || '{}'), ch = []; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) ch.push(k); const tk = []; for (const k of new Set([...Object.keys(A.trk || {}), ...Object.keys(B.trk || {})])) if (JSON.stringify((A.trk || {})[k]) !== JSON.stringify((B.trk || {})[k])) tk.push(k); return { ch, tk }; }, [sv0, sv1]); nInfo.svDiff = sd;
          if (sd.tk.includes('bw1148') || sd.ch.some(k => ['coins', 'dex', 'pets', 'stars'].includes(k))) nBad.push('탭 열면 저장 바뀜 ' + JSON.stringify(sd)); }
        if (vp.width > vp.height) {
          await P(() => { window.__dbg.player.yaw += 2; });
          await page.click('[data-bn1149go]'); await sleep(400);
          const go = await P(() => { const D = window.__dbg, s = D.BW1148.list[0], p = D.player, y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return { dex: !!document.querySelector('#dex.on'), aim: Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))), tm: window.__dbg.BN1149.tm }; });
          nInfo.go = go; if (go.dex || !(go.aim < 0.05) || go.tm) nBad.push('벌통 찾기 ' + JSON.stringify(go));
        }
        const er = await P(() => window.__dbg.BN1149.err || window.__dbg.BW1148.err); if (er) nBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`꿀벌 노트 (v1.149) ${tag}: 찾기 전 탭 없음, 꽃밭 찾으면 기록(옛 기록 그대로·찾은 수·틀린 수), 도감 꿀벌 탭 4칸·다시 고른 화살표 수·춤 읽는 법·크게 보기(이름·찾은 수·처음 찾은 날·꽃 키·춤 방향)·8자 춤 보기(흔들며 꽃밭 쪽으로·움직임), 못 찾은 칸 힌트, 물방개 탭과 오가기, 길잡이, 탭 열어도 저장 그대로${vp.width > vp.height ? ', 벌통 찾기' : ''}`, !nBad.length, nBad.length ? nBad.slice(0, 4).join(' / ') : JSON.stringify(nInfo));
    }
  }

  if (!QUICK && (!PART || PART === 18)) {
    // v1.150 개구리 알 연못: 자동 점검에선 저절로 안 나오고, 내 앞 연못(멀리선 이름표 '연못에 개구리 알이 있어요'), 5m 안에선 '자라는 순서 맞히기' 버튼(화면 안·버튼과 안 겹침)
    // → 누르면 카드 4장 창(화면 안·버튼·지도·조이스틱과 안 겹침, 카드 48px 이상, 순서가 섞임) → 틀린 카드면 '아직이에요'·흔들림·틀린 수 기록
    // → (세로 폰) 고르는 중 걸으면 올챙이가 숨어 창 닫힘 → 다시, 두 번 틀리면 다음 카드 반짝 → 차례로 다 맞히면 성공(처음 🪙15·기록 k·c·w), 아기 개구리 폴짝,
    // 맞힌 순서 줄, 창 닫힌 뒤 성공 이름표, (가로 폰) 길잡이·연못 찾기·지역 바꾸면 정리
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const fBad = [], fInfo = {}, tag = vp.width + 'x' + vp.height, wide = vp.width > vp.height, kind = wide ? 'cham' : 'toad', knm = wide ? '참개구리' : '두꺼비';
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); for (const k of ['CS1126', 'WB1133', 'AT1135', 'PD1138', 'WS1142', 'DF1144', 'DB1146', 'BW1148']) D[k].noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); D.dbClear1146(); D.bwClear1148(); D.fgClear1150(); }); await sleep(2500);
        const auto = await P(() => ({ n: window.__dbg.FG1150.list.length, noAuto: window.__dbg.FG1150.noAuto }));
        if (auto.n || !auto.noAuto) fBad.push('자동 ' + JSON.stringify(auto));
        const c0 = await P(() => window.__dbg.save.coins);
        const sp = await P(k => { const D = window.__dbg, s = D.fgSpawn1150({ kind: k, dist: 9, face: 1, force: 1 }); if (!s) return null; D.fgAim1150(s); return { id: s.id, k: s.k.id, tads: s.tads.length }; }, kind);
        fInfo.sp = sp;
        if (!sp || sp.k !== kind || sp.tads !== 5) fBad.push('연못 ' + JSON.stringify(sp));
        else {
          const far = await page.waitForFunction(() => { const l = window.__dbg.FG1150.lab, el = document.querySelector('#fg1150.on'); if (!l || !el) return null; return { st: l.st, t: l.t, pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          fInfo.far = far;
          if (!far || far.st !== 'far' || !/개구리 알이 있어요/.test(far.t) || far.pe !== 'none') fBad.push('먼 이름표 ' + JSON.stringify(far));
          const near = () => P(() => { const D = window.__dbg, s = D.FG1150.list[0], p = D.player; const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = 3.2; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; D.fgAim1150(s); });
          await near(); await closeAll(); await sleep(300);
          const waitTap = async () => {
            let b = null;
            for (let k = 0; k < 12 && !b; k++) {
              b = await page.waitForFunction(() => { const l = window.__dbg.FG1150.lab, el = document.querySelector('#fg1150.on.tap'); if (!l || !el || l.st !== 'tap') return null; const r = el.getBoundingClientRect(); return { t: l.t, r: [r.left, r.top, r.right, r.bottom].map(Math.round), pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 1500, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!b) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.FG1150.list[0]; if (k >= 1) { try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } } D.fgAim1150(s); }, k);
            }
            return b;
          };
          const overlap = (r, self) => P(([r, self]) => { const out = []; for (const q of [...document.querySelectorAll('button,[role=button]'), document.querySelector('#tl'), document.querySelector('#joy')]) { if (!q || q.closest(self) || q.closest('.ov')) continue; const b = q.getBoundingClientRect(), cs = getComputedStyle(q); if (b.width < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue; if (r[0] < b.right && b.left < r[2] && r[1] < b.bottom && b.top < r[3]) out.push(q.id || q.className); } return out; }, [r, self]);
          const cards = () => P(() => { const el = document.querySelector('#fg1150p.on'); if (!el) return null; const r = el.getBoundingClientRect(); return { r: [r.left, r.top, r.right, r.bottom].map(Math.round), b: el.querySelector('b').textContent, st: el.dataset.st, cs: [...el.querySelectorAll('.cs button[data-g]')].map(b => { const q = b.getBoundingClientRect(); return { g: +b.dataset.g, r: [q.left, q.top, q.right, q.bottom].map(Math.round), c: b.className }; }) }; });
          const click = async (cs0, g) => { const cs = (await cards()) || cs0; const c = cs.cs.find(x => x.g === g); const x = (c.r[0] + c.r[2]) / 2, y = (c.r[1] + c.r[3]) / 2; const hit = await P(([x, y]) => { const e = document.elementFromPoint(x, y); const b = e && e.closest('#fg1150p button[data-g]'); return b ? +b.dataset.g : (e ? (e.id || e.className || e.tagName) + '' : null); }, [x, y]); if (hit !== g) (fInfo.miss = fInfo.miss || []).push([g, hit]); await page.mouse.click(x, y); await sleep(120); };
          const open = async (first) => {
            for (let a = 0; a < 3; a++) {
              const b = await waitTap();
              if (!b) { fBad.push('순서 맞히기 버튼 ' + JSON.stringify(await P(() => ({ why: window.__dbg.FG1150.hidWhy, st: window.__dbg.FG1150.list[0] && window.__dbg.FG1150.list[0].st })))); return false; }
              if (first && a === 0) { fInfo.btn = b; if (!/자라는 순서 맞히기/.test(b.t) || b.pe !== 'auto' || b.r[0] < 0 || b.r[1] < 0 || b.r[2] > vp.width || b.r[3] > vp.height) fBad.push('버튼 ' + JSON.stringify(b)); const h = await overlap(b.r, '#fg1150'); if (h.length) fBad.push('버튼 겹침 ' + h.join(',')); }
              await page.mouse.click((b.r[0] + b.r[2]) / 2, (b.r[1] + b.r[3]) / 2);
              const w = await page.waitForFunction(() => { const s = window.__dbg.FG1150.list[0]; return s && s.st === 'order' && document.querySelector('#fg1150p.on') ? true : null; }, null, { timeout: 3000, polling: 50 }).then(() => true).catch(() => false);
              if (w) return true;
            }
            return false;
          };
          let ok = await open(true);
          let cs = null;
          if (ok) {
            await sleep(300);
            cs = await cards(); fInfo.pan = cs && { r: cs.r, b: cs.b };
            const seq = await P(() => window.__dbg.FG1150.list[0].seq);
            if (!cs || !/어떤 순서로/.test(cs.b) || cs.cs.length !== 4 || cs.r[0] < 0 || cs.r[1] < 0 || cs.r[2] > vp.width || cs.r[3] > vp.height || !seq || seq.join('') === '0123') fBad.push('카드 창 ' + JSON.stringify({ cs, seq }));
            else {
              const h = await overlap(cs.r, '#fg1150p'); if (h.length) fBad.push('카드 창 겹침 ' + h.join(',') + ' ' + JSON.stringify(cs.r) + ' ' + JSON.stringify(await P(() => ({ pass: window.__dbg.FG1150.pass, why: window.__dbg.FG1150.why }))));
              for (const c of cs.cs) if (c.r[2] - c.r[0] < 48 || c.r[3] - c.r[1] < 48 || c.r[0] < 0 || c.r[2] > vp.width || c.r[3] > vp.height) fBad.push('카드 크기 ' + JSON.stringify(c));
            }
            if (!wide) {
              await page.keyboard.down('KeyW'); await page.waitForFunction(() => window.__dbg.FG1150.n.scare > 0 ? true : null, null, { timeout: 3000, polling: 50 }).catch(() => {}); await page.keyboard.up('KeyW');
              const sc = await P(() => ({ n: window.__dbg.FG1150.n.scare, st: window.__dbg.FG1150.list[0].st, pan: !!document.querySelector('#fg1150p.on') }));
              fInfo.scare = sc;
              if (!(sc.n > 0) || sc.pan) fBad.push('놀람 ' + JSON.stringify(sc));
              const sl = await page.waitForFunction(() => { const l = window.__dbg.FG1150.lab; return l && l.st === 'scare' ? l.t : null; }, null, { timeout: 2500, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
              if (sc.n > 0 && !/숨었어요/.test(sl || '')) fBad.push('놀람 이름표 ' + sl);
              await near(); await sleep(3200);
              ok = await open(false);
              if (!ok) fBad.push('다시 순서 맞히기 안 됨');
              else { await sleep(300); cs = await cards(); }
            }
          } else fBad.push('순서 맞히기 안 됨');
          if (ok && cs) {
            // 틀린 카드: 아직이에요·흔들림·틀린 수
            await click(cs, 2);
            const wr = await page.waitForFunction(() => { const el = document.querySelector('#fg1150p.on'), r = window.__dbg.save.trk.fg1150; const b = el && el.querySelector('.cs button[data-g="2"]'); return el && b ? { b: el.querySelector('b').textContent, no: b.classList.contains('no'), w: r && r.w } : null; }, null, { timeout: 3000, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
            fInfo.wrong = wr;
            if (!wr || !/아직이에요/.test(wr.b) || !wr.no || wr.w !== 1) fBad.push('틀린 카드 ' + JSON.stringify(wr));
            if (!wide) {
              await click(cs, 3);
              const hi = await page.waitForFunction(() => { const s = window.__dbg.FG1150.list[0], b = document.querySelector('#fg1150p.on .cs button.hint'); return s && s.hint && b ? 'g' + b.dataset.g : null; }, null, { timeout: 3000, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
              fInfo.hint = hi;
              if (hi !== 'g0') fBad.push('반짝 힌트 ' + hi + ' ' + JSON.stringify(await P(() => ({ pan: window.__dbg.FG1150.pan, n: window.__dbg.FG1150.n, w: window.__dbg.save.trk.fg1150 && window.__dbg.save.trk.fg1150.w }))) + ' ' + JSON.stringify(fInfo.miss || []));
            }
            for (const g of [0, 1, 2]) await click(cs, g);
            const mid = await P(() => ({ got: window.__dbg.FG1150.list[0].got, pr: [...document.querySelectorAll('#fg1150p .pr span.on')].map(x => x.textContent), nums: [...document.querySelectorAll('#fg1150p .cs button.ok i')].map(x => x.textContent).sort().join('') }));
            fInfo.mid = mid;
            if (mid.got !== 3 || mid.pr.join(',') !== '알,올챙이,뒷다리' || mid.nums !== '123') fBad.push('차례 ' + JSON.stringify(mid));
            await click(cs, 3);
          }
          const done = await page.waitForFunction(() => { const s = window.__dbg.FG1150.list[0], el = document.querySelector('#fg1150p.on'); return s && s.done && s.st === 'ok' && el ? el.querySelector('b').textContent : null; }, null, { timeout: 3000, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
          fInfo.done = done;
          if (!done || !new RegExp('맞았어요! ' + knm).test(done)) fBad.push('다 맞힘 ' + JSON.stringify(await P(() => ({ st: window.__dbg.FG1150.list[0].st, n: window.__dbg.FG1150.n, done }))));
          else {
            const rec = await page.waitForFunction(k => { const r = window.__dbg.save.trk.fg1150; return r && r.k && r.k[k] ? JSON.parse(JSON.stringify(r)) : null; }, kind, { timeout: 8000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
            const c1 = await P(() => window.__dbg.save.coins); fInfo.rec = rec; fInfo.dc = c1 - c0;
            if (!rec || !/^\d{4}-\d{2}-\d{2}$/.test(rec.k[kind]) || rec.N !== 1 || rec.n !== 1 || !rec.c || rec.c[kind] !== 1 || (+rec.w || 0) !== (wide ? 1 : 2) || c1 - c0 < 15) fBad.push('성공 ' + JSON.stringify({ rec, dc: c1 - c0 }));
            // 아기 개구리가 연못가로 폴짝(물 밖 R+0.32)
            const hop = await page.waitForFunction(() => { const s = window.__dbg.FG1150.list[0]; if (!s.hop || !s.hop.end) return null; const f = s.frog.position; return { d: +Math.hypot(f.x, f.z).toFixed(2), R: +s.R.toFixed(2) }; }, null, { timeout: 8000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
            fInfo.hop = hop;
            if (!hop || hop.d < hop.R + 0.2) fBad.push('폴짝 ' + JSON.stringify(hop || await P(() => window.__dbg.FG1150.list[0].hop)));
            await P(() => { window.__dbg.FG1150.list[0].untilMs = 0; });
            const cl = await page.waitForFunction(() => !document.querySelector('#fg1150p.on') && window.__dbg.FG1150.list[0].st === 'done' ? true : null, null, { timeout: 3000, polling: 50 }).then(() => true).catch(() => false);
            if (!cl) fBad.push('창 안 닫힘');
            let lab2 = null;
            for (let k = 0; k < 12 && !lab2; k++) {
              lab2 = await page.waitForFunction(() => { const l = window.__dbg.FG1150.lab; return l && l.done ? l.t : null; }, null, { timeout: 1000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!lab2) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.FG1150.list[0], p = D.player; if (k >= 4) { const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = k >= 8 ? 5 : 4; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; } try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } D.fgAim1150(s); }, k);
            }
            fInfo.lab2 = lab2;
            if (!lab2 || !new RegExp(knm + ' 연못 ✓').test(lab2)) fBad.push('성공 이름표 ' + lab2 + ' ' + JSON.stringify(await P(() => ({ hide: window.__dbg.FG1150.hudHide, cls: document.querySelector('#fg1150').className, why: window.__dbg.FG1150.hidWhy }))));
          }
          if (wide) {
            const s2 = await P(() => { const s = window.__dbg.fgSpawn1150({ kind: 'cheong', dist: 14, force: 1 }); return s ? s.id : 0; });
            const goal = await P(() => window.__dbg.goals1150().filter(x => x.k === 'fg1150').map(x => x.t + '|' + x.go)); fInfo.goal = goal;
            if (!s2 || goal.length !== 1 || !/개구리 연못 1\/2\|fg1150/.test(goal[0])) fBad.push('길잡이 ' + JSON.stringify(goal));
            await P(() => { window.__dbg.player.yaw += 2; window.__dbg.goGo1150('fg1150'); });
            const aim = await P(id => { const D = window.__dbg, s = D.FG1150.list.find(q => q.id === id), p = D.player; const y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))); }, s2);
            if (!(aim < 0.05)) fBad.push('연못 찾기 ' + aim);
            await P(() => window.__dbg.travel('alps')); await sleep(3000);
            const left = await P(() => window.__dbg.FG1150.list.length); if (left) fBad.push('지역 바꿔도 남음 ' + left);
          }
        }
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1') || '{}'); return j.trk && j.trk.fg1150 ? Object.keys(j.trk.fg1150.k || {}) : null; }); fInfo.sv = sv;
        if (!sv || !sv.includes(kind)) fBad.push('저장 ' + JSON.stringify(sv));
        const er = await P(() => window.__dbg.FG1150.err); if (er) fBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) fBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { fBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`개구리 알 연못 (v1.150) ${tag}: 자동 점검에선 안 나오고, 멀리선 이름표, 가까이선 '자라는 순서 맞히기' 버튼(화면 안·버튼과 안 겹침), 누르면 섞인 카드 4장 창(화면 안·안 겹침·48px), 틀린 카드면 아직이에요·흔들림·틀린 수${wide ? '' : ', 고르는 중 걸으면 올챙이가 숨음 → 다시, 두 번 틀리면 다음 카드 반짝'}, 차례로 다 맞히면 성공(처음 🪙15·기록)·맞힌 순서 줄·아기 개구리 폴짝·창 닫힘·성공 이름표${wide ? ', 길잡이·연못 찾기·지역 바꾸면 정리' : ''}`, !fBad.length, fBad.length ? fBad.slice(0, 4).join(' / ') : JSON.stringify(fInfo));
    }
  }

  if (!QUICK && (!PART || PART === 18)) {
    // v1.151 개구리 노트: 순서 맞히기 전엔 탭 없음, 맞히면 기록(옛 기록 그대로·맞힌 수·틀린 수), 도감 '🐸 개구리' 탭 4칸(만난 2·못 만난 2)·다시 고른 카드 수·탈바꿈 한 줄,
    // 크게 보기(이름·맞힌 수·처음 만난 날·알 모양·한살이 동그라미 4단계)·자라는 모습 보기(단계별로 불 켜짐·설명 바뀜, JS 타이머로 진행), 못 만난 칸 힌트,
    // 근처 연못이면 '연못 찾기', 꿀벌 탭과 오가기, 길잡이, 탭을 열어도 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const nBad = [], nInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); for (const k of ['CS1126', 'WB1133', 'AT1135', 'PD1138', 'WS1142', 'DF1144', 'DB1146', 'BW1148', 'FG1150']) D[k].noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); D.dbClear1146(); D.bwClear1148(); D.fgClear1150(); }); await sleep(500);
        await P(() => window.__dbg.goGo1151('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => !!document.querySelector('#dTabs [data-r="fg1151"]')); if (t0) nBad.push('맞히기 전 탭 있음');
        await P(() => window.__dbg.closeDex1151()); await closeAll();
        await P(() => { const D = window.__dbg; D.save.trk.fg1150 = { k: { cham: '2026-12-01' }, c: { cham: 2 }, N: 2, d: '2000-01-01', n: 0, w: 1 }; D.save.trk.bw1148 = { k: { clover: '2026-12-01' }, c: { clover: 1 }, N: 1, d: '2000-01-01', n: 0, w: 0 }; });
        const r1 = await P(() => { const D = window.__dbg, s = D.fgSpawn1150({ kind: 'toad', dist: 9, face: 1, force: 1 }); if (!s) return null; const o = D.fgOpen1150(s, { seq: [2, 0, 3, 1] }); const p = [0, 1, 2, 3].map(g => D.fgPick1150(s, g)); return { o, p, r: JSON.parse(JSON.stringify(D.save.trk.fg1150)) }; });
        nInfo.r1 = r1;
        if (!r1 || !r1.o || r1.p.join() !== 'true,true,true,true' || r1.r.k.cham !== '2026-12-01' || !r1.r.k.toad || r1.r.c.toad !== 1 || r1.r.c.cham !== 2 || r1.r.N !== 3 || r1.r.w !== 1) nBad.push('기록 ' + JSON.stringify(r1));
        const goal = await P(() => window.__dbg.goals1151().filter(x => x.k === 'fgbook1151').map(x => x.t + '|' + x.go)); nInfo.goal = goal;
        if (goal.length !== 1 || !/개구리 노트 2\/4\|dex:fg1151/.test(goal[0])) nBad.push('길잡이 ' + JSON.stringify(goal));
        await sleep(3200);
        await P(() => { const D = window.__dbg; D.fgClear1150(); D.csStand1126(9); D.fgSpawn1150({ kind: 'cheong', dist: 10, force: 1 }); });
        await closeAll(); await P(() => window.__dbg.goGo1151('dex:fg1151'));
        const box = await page.waitForFunction(() => { const i = document.querySelector('#dex.on .fnIntro1151'); if (!i) return null; const g = document.querySelector('#dGrid'); return { cards: document.querySelectorAll('.fnC1151').length, ok: document.querySelectorAll('.fnC1151.ok').length, tab: !!document.querySelector('#dTabs [data-r="fg1151"].on'), go: !!document.querySelector('[data-fn1151go]'), f: /맞힌 연못 3곳/.test(i.textContent) && /다시 고른 카드 1번/.test(i.textContent) && /탈바꿈/.test(i.textContent), over: g.scrollWidth - g.clientWidth }; }, null, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.box = box;
        if (!box || box.cards !== 4 || box.ok !== 2 || !box.tab || !box.go || !box.f || box.over > 1) nBad.push('노트 ' + JSON.stringify(box));
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await P(() => document.querySelector('.fnC1151[data-fn1151="2"]')?.scrollIntoView({ block: 'center' })); await sleep(300);
        await page.click('.fnC1151[data-fn1151="2"]');
        const big = await page.waitForFunction(() => { const b = document.querySelector('.fnBig1151.ok'); return b ? { t: b.innerText.replace(/\n/g, ' '), st: b.querySelectorAll('.fnSt1151').length, aw: b.querySelectorAll('.fnAw1151').length } : null; }, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.big = big && { t: big.t.slice(0, 60), st: big.st, aw: big.aw };
        if (!big || big.st !== 4 || big.aw !== 4 || !/두꺼비/.test(big.t) || !/1번 맞힘/.test(big.t) || !/처음 만난 날 \d+월 \d+일/.test(big.t) || !/끈처럼 긴 알/.test(big.t) || !/뒷다리 올챙이/.test(big.t)) nBad.push('크게 보기 ' + JSON.stringify(big));
        // 단계 모양: 2단계(뒷다리)면 그 칸만 켜지고 올챙이→뒷다리 화살표가 켜져요
        const pose = await P(() => { const q = window.__dbg.fnAt1151(2), aw = [...document.querySelectorAll('.fnBig1151 .fnAw1151.on')].map(p => +p.dataset.a); window.__dbg.fnAt1151(-1); return q ? { on: q.on, cap: q.cap, aw } : null; });
        nInfo.pose = pose;
        if (!pose || pose.on.join() !== '2' || pose.aw.join() !== '1' || !/뒷다리/.test(pose.cap)) nBad.push('단계 모양 ' + JSON.stringify(pose));
        // 세로 폰에선 버튼이 목록 아래 끝에 걸칠 수 있어요 → 가운데로 굴린 뒤 눌러요
        await P(() => document.querySelector('[data-fnp1151]')?.scrollIntoView({ block: 'center' })); await sleep(400);
        await page.click('[data-fnp1151]');
        const pl = await page.waitForFunction(() => { const b = document.querySelector('.fnBig1151.lay'), F = window.__dbg.FN1151; if (!b || F.step < 1) return null; const on = [...b.querySelectorAll('.fnSt1151.on')].map(g => +g.dataset.g); return { step: F.step, on, cap: (b.querySelector('.fnCap1151') || {}).textContent }; }, null, { timeout: 12000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
        if (!pl) nInfo.plRec = await P(() => ({ lay: !!document.querySelector('.fnBig1151.lay'), n: window.__dbg.FN1151.n, step: window.__dbg.FN1151.step, tm: !!window.__dbg.FN1151.tm }));
        nInfo.play = pl; if (!pl || !pl.on.includes(pl.step === 4 ? 0 : pl.step) || !pl.cap) nBad.push('자라는 모습 보기 안 움직임 ' + JSON.stringify(nInfo.plRec || pl));
        await P(() => document.querySelector('.fnC1151[data-fn1151="3"]')?.scrollIntoView({ block: 'center' })); await sleep(300);
        await page.click('.fnC1151[data-fn1151="3"]'); await sleep(300);
        const b3 = await P(() => ({ no: !!document.querySelector('.fnBig1151.no'), m: !!document.querySelector('[data-fnp1151]'), tm: window.__dbg.FN1151.tm, lay: !!document.querySelector('.fnBig1151.lay'), t: (document.querySelector('.fnBig1151.no') || {}).innerText }));
        if (!b3.no || b3.m || b3.tm || b3.lay || !/금빛/.test(b3.t || '')) nBad.push('못 만난 칸 ' + JSON.stringify(b3));
        await P(() => document.querySelector('#dTabs button[data-r="korea"]')?.click()); await sleep(300);
        const k1 = await P(() => ({ on: document.body.classList.contains('fg1151on'), intro: !!document.querySelector('.fnIntro1151') })); if (k1.on || k1.intro) nBad.push('다른 탭 ' + JSON.stringify(k1));
        await P(() => document.querySelector('#dTabs button[data-r="bw1149"]')?.click()); await sleep(300);
        const k3 = await P(() => ({ on: document.body.classList.contains('fg1151on'), bw: document.body.classList.contains('bw1149on'), bn: !!document.querySelector('.bnIntro1149') })); if (k3.on || !k3.bw || !k3.bn) nBad.push('꿀벌 탭 ' + JSON.stringify(k3));
        await P(() => document.querySelector('#dTabs button[data-r="fg1151"]')?.click()); await sleep(300);
        const k2 = await P(() => ({ on: document.body.classList.contains('fg1151on'), bw: document.body.classList.contains('bw1149on'), intro: !!document.querySelector('.fnIntro1151') })); if (!k2.on || k2.bw || !k2.intro) nBad.push('다시 탭 ' + JSON.stringify(k2));
        // 탭을 여는 동안 다른 자동 저장이 끼어들 수 있어요 → 개구리 기록·코인·도감·사육장이 그대로인지 봐요
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (sv0 !== sv1) { const sd = await P(([a, b]) => { const A = JSON.parse(a || '{}'), B = JSON.parse(b || '{}'), ch = []; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) ch.push(k); const tk = []; for (const k of new Set([...Object.keys(A.trk || {}), ...Object.keys(B.trk || {})])) if (JSON.stringify((A.trk || {})[k]) !== JSON.stringify((B.trk || {})[k])) tk.push(k); return { ch, tk }; }, [sv0, sv1]); nInfo.svDiff = sd;
          if (sd.tk.includes('fg1150') || sd.ch.some(k => ['coins', 'dex', 'pets', 'stars'].includes(k))) nBad.push('탭 열면 저장 바뀜 ' + JSON.stringify(sd)); }
        if (vp.width > vp.height) {
          await P(() => { window.__dbg.player.yaw += 2; });
          await page.click('[data-fn1151go]'); await sleep(400);
          const go = await P(() => { const D = window.__dbg, s = D.FG1150.list[0], p = D.player, y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return { dex: !!document.querySelector('#dex.on'), aim: Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))), tm: window.__dbg.FN1151.tm }; });
          nInfo.go = go; if (go.dex || !(go.aim < 0.05) || go.tm) nBad.push('연못 찾기 ' + JSON.stringify(go));
        }
        const er = await P(() => window.__dbg.FN1151.err || window.__dbg.FG1150.err); if (er) nBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`개구리 노트 (v1.151) ${tag}: 맞히기 전 탭 없음, 순서 맞히면 기록(옛 기록 그대로·맞힌 수·틀린 수), 도감 개구리 탭 4칸·다시 고른 카드 수·탈바꿈·크게 보기(이름·맞힌 수·처음 만난 날·알 모양·한살이 4단계)·자라는 모습 보기(단계별 불 켜짐), 못 만난 칸 힌트, 꿀벌 탭과 오가기, 길잡이, 탭 열어도 저장 그대로${vp.width > vp.height ? ', 연못 찾기' : ''}`, !nBad.length, nBad.length ? nBad.slice(0, 4).join(' / ') : JSON.stringify(nInfo));
    }
  }

  if (!QUICK && (!PART || PART === 18)) {
    // v1.152 애벌레 먹이 맞히기 + 관찰 자리가 활주로 피하기: 자동 점검에선 저절로 안 나오고, 내 앞 줄기(멀리선 '줄기에 애벌레가 있어요'), 4m 안에선 '애벌레에게 잎 주기' 버튼(화면 안·버튼과 안 겹침)
    // → 누르면 잎 카드 3장 창(화면 안·버튼·지도·조이스틱과 안 겹침, 카드 48px 이상, 맞는 잎 1장 포함) → 틀린 잎이면 '안 먹어요'·흔들림·틀린 수 기록
    // → (세로 폰) 두 번 틀리면 맞는 잎이 반짝 → 맞는 잎이면 냠냠(처음 🪙15·기록 k·c·w), 줄기에 잎이 생겨 먹고 애벌레가 커짐, 창 닫힌 뒤 성공 이름표,
    // (가로 폰) 길잡이·애벌레 찾기·지역 바꾸면 정리, 활주로 위 점은 거부·활주로 쪽을 보고 만든 웅덩이·연못이 활주로에 안 걸침
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const cBad = [], cInfo = {}, tag = vp.width + 'x' + vp.height, wide = vp.width > vp.height, kind = wide ? 'yswal' : 'tail', knm = wide ? '산호랑나비 애벌레' : '꼬리명주나비 애벌레', leaf = wide ? 'car' : 'ari';
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); for (const k of ['CS1126', 'WB1133', 'AT1135', 'PD1138', 'WS1142', 'DF1144', 'DB1146', 'BW1148', 'FG1150']) D[k].noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); D.dbClear1146(); D.bwClear1148(); D.fgClear1150(); D.cpClear1152(); }); await sleep(2500);
        const auto = await P(() => ({ n: window.__dbg.CP1152.list.length, noAuto: window.__dbg.CP1152.noAuto }));
        if (auto.n || !auto.noAuto) cBad.push('자동 ' + JSON.stringify(auto));
        if (wide) {
          const rw = await P(() => { const D = window.__dbg, W = D.W, pl = D.player; const ax = W.plane.x, az = W.plane.z, ry = Math.atan2(-ax, -az), cs = Math.cos(ry), sn = Math.sin(ry);
            const L = (lx, lz) => [ax + lx * cs + lz * sn, az - lx * sn + lz * cs], inRw = (x, z, r) => { const dx = x - ax, dz = z - az, lx = dx * cs - dz * sn, lz = dx * sn + dz * cs; return Math.abs(lx) < 2.6 + r && lz > -16.2 - r && lz < 8.2 + r; };
            const hit = [[0, -4], [0, -15], [2, 6]].map(([lx, lz]) => { const [x, z] = L(lx, lz); return D.rwHit1152(x, z, 0) && !D.wsGroundOk1152(x, z, 1.4) && !D.fgGroundOk1152(x, z, 1.4); });
            const sx = L(0, -24), tx = L(0, -6); const keep = { x: pl.x, z: pl.z, yaw: pl.yaw }; pl.x = sx[0]; pl.z = sx[1]; pl.yaw = Math.atan2(-(tx[0] - sx[0]), -(tx[1] - sx[1]));
            let on = 0, made = 0; for (let i = 0; i < 12; i++) { D.wsClear1142(); D.fgClear1150(); D.cpClear1152(); for (const s of [D.wsSpawn1142({}), D.fgSpawn1150({}), D.cpSpawn1152({})]) if (s) { made++; if (inRw(s.P.x, s.P.z, s.R || 0.6)) on++; } }
            D.wsClear1142(); D.fgClear1150(); D.cpClear1152(); pl.x = keep.x; pl.z = keep.z; pl.yaw = keep.yaw; return { hit, made, on, n: D.RW1152.n }; });
          cInfo.rw = rw;
          if (rw.hit.some(h => !h) || rw.made < 10 || rw.on) cBad.push('활주로 피하기 ' + JSON.stringify(rw));
        }
        const c0 = await P(() => window.__dbg.save.coins);
        const sp = await P(k => { const D = window.__dbg, s = D.cpSpawn1152({ kind: k, dist: 8, face: 1, force: 1 }); if (!s) return null; D.cpAim1152(s); return { id: s.id, k: s.k.id, segs: s.bug.segs.length }; }, kind);
        cInfo.sp = sp;
        if (!sp || sp.k !== kind || sp.segs !== 9) cBad.push('줄기 ' + JSON.stringify(sp));
        else {
          const far = await page.waitForFunction(() => { const l = window.__dbg.CP1152.lab, el = document.querySelector('#cp1152.on'); if (!l || !el) return null; return { st: l.st, t: l.t, pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          cInfo.far = far;
          if (!far || far.st !== 'far' || !/줄기에 애벌레가 있어요/.test(far.t) || far.pe !== 'none') cBad.push('먼 이름표 ' + JSON.stringify(far));
          const near = (r) => P(r => { const D = window.__dbg, s = D.CP1152.list[0], p = D.player; const a = Math.atan2(p.x - s.P.x, p.z - s.P.z); p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; D.cpAim1152(s); }, r);
          await near(3); await closeAll(); await sleep(300);
          const waitTap = async () => {
            let b = null;
            for (let k = 0; k < 12 && !b; k++) {
              b = await page.waitForFunction(() => { const l = window.__dbg.CP1152.lab, el = document.querySelector('#cp1152.on.tap'); if (!l || !el || l.st !== 'tap') return null; const r = el.getBoundingClientRect(); return { t: l.t, r: [r.left, r.top, r.right, r.bottom].map(Math.round), pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 1500, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!b) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.CP1152.list[0], p = D.player; if (k >= 6) { const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = k >= 9 ? 2.2 : 2.6; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; } if (k >= 1) { try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } } D.cpAim1152(s); }, k);
            }
            return b;
          };
          const overlap = (r, self) => P(([r, self]) => { const out = []; for (const q of [...document.querySelectorAll('button,[role=button]'), document.querySelector('#tl'), document.querySelector('#joy')]) { if (!q || q.closest(self) || q.closest('.ov')) continue; const b = q.getBoundingClientRect(), cs = getComputedStyle(q); if (b.width < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue; if (r[0] < b.right && b.left < r[2] && r[1] < b.bottom && b.top < r[3]) out.push(q.id || q.className); } return out; }, [r, self]);
          const cards = () => P(() => { const el = document.querySelector('#cp1152p.on'); if (!el) return null; const r = el.getBoundingClientRect(); return { r: [r.left, r.top, r.right, r.bottom].map(Math.round), b: el.querySelector('b').textContent, st: el.dataset.st, cs: [...el.querySelectorAll('.cs button[data-l]')].map(b => { const q = b.getBoundingClientRect(); return { l: b.dataset.l, r: [q.left, q.top, q.right, q.bottom].map(Math.round), c: b.className }; }) }; });
          const click = async (l) => {
            for (let t = 0; t < 3; t++) {
              const cs = await cards(); if (!cs) return; const c = cs.cs.find(x => x.l === l); if (!c) return; const x = (c.r[0] + c.r[2]) / 2, y = (c.r[1] + c.r[3]) / 2;
              const hit = await P(([x, y]) => { const e = document.elementFromPoint(x, y); const b = e && e.closest('#cp1152p button[data-l]'); return b ? b.dataset.l : (e ? (e.id || e.className || e.tagName) + '' : null); }, [x, y]);
              if (hit !== l) { (cInfo.miss = cInfo.miss || []).push([l, hit]); await sleep(200); continue; }
              const n0 = await P(() => window.__dbg.CP1152.n.pick); await page.mouse.click(x, y); await sleep(150);
              if ((await P(() => window.__dbg.CP1152.n.pick)) > n0) return; (cInfo.miss = cInfo.miss || []).push([l, 'nopick']);
            }
          };
          let ok = false;
          for (let a = 0; a < 3 && !ok; a++) {
            const b = await waitTap();
            if (!b) { cBad.push('잎 주기 버튼 ' + JSON.stringify(await P(() => ({ why: window.__dbg.CP1152.hidWhy, st: window.__dbg.CP1152.list[0] && window.__dbg.CP1152.list[0].st })))); break; }
            if (a === 0) { cInfo.btn = b; if (!/애벌레에게 잎 주기/.test(b.t) || b.pe !== 'auto' || b.r[0] < 0 || b.r[1] < 0 || b.r[2] > vp.width || b.r[3] > vp.height) cBad.push('버튼 ' + JSON.stringify(b)); const h = await overlap(b.r, '#cp1152'); if (h.length) cBad.push('버튼 겹침 ' + h.join(',')); }
            await page.mouse.click((b.r[0] + b.r[2]) / 2, (b.r[1] + b.r[3]) / 2);
            ok = await page.waitForFunction(() => { const s = window.__dbg.CP1152.list[0]; return s && s.st === 'choose' && document.querySelector('#cp1152p.on') ? true : null; }, null, { timeout: 3000, polling: 50 }).then(() => true).catch(() => false);
          }
          if (!ok) cBad.push('잎 카드 창 안 열림');
          else {
            await sleep(300);
            const cs = await cards(); cInfo.pan = cs && { r: cs.r, b: cs.b, ch: cs.cs.map(c => c.l) };
            if (!cs || !/무슨 잎을 먹을까요/.test(cs.b) || cs.cs.length !== 3 || !cs.cs.some(c => c.l === leaf) || cs.r[0] < 0 || cs.r[1] < 0 || cs.r[2] > vp.width || cs.r[3] > vp.height) cBad.push('카드 창 ' + JSON.stringify(cs));
            else {
              const h = await overlap(cs.r, '#cp1152p'); if (h.length) cBad.push('카드 창 겹침 ' + h.join(',') + ' ' + JSON.stringify(cs.r) + ' ' + JSON.stringify(await P(() => ({ pass: window.__dbg.CP1152.pass, why: window.__dbg.CP1152.why }))));
              for (const c of cs.cs) if (c.r[2] - c.r[0] < 48 || c.r[3] - c.r[1] < 48 || c.r[0] < 0 || c.r[2] > vp.width || c.r[3] > vp.height) cBad.push('카드 크기 ' + JSON.stringify(c));
              const wrongs = cs.cs.filter(c => c.l !== leaf).map(c => c.l);
              await P(() => { window.__cpW1152 = { t: [], no: [] }; const el = document.querySelector('#cp1152p'); if (el) new MutationObserver(() => { const b = el.querySelector('b'); if (b) window.__cpW1152.t.push(b.textContent); for (const q of el.querySelectorAll('.cs button.no')) window.__cpW1152.no.push(q.dataset.l); }).observe(el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] }); });
              await click(wrongs[0]);
              const wrF = l => { const el = document.querySelector('#cp1152p.on'), r = window.__dbg.save.trk.cp1152; const b = el && el.querySelector('.cs button[data-l="' + l + '"]'); return el && b ? { b: el.querySelector('b').textContent, no: b.classList.contains('no'), w: r && r.w } : null; };
              // 느린 화면에선 '안 먹어요'(0.65초)가 확인하기 전에 지나갈 수 있어요 → 누르기 전부터 창 글·흔들린 카드를 지켜봐요
              const wr = await page.waitForFunction(l => { const W = window.__cpW1152 || { t: [], no: [] }, r = window.__dbg.save.trk.cp1152, tx = W.t.find(t => /안 먹어요/.test(t)); return tx && W.no.includes(l) && r && r.w ? { b: tx, no: true, w: r.w } : null; }, wrongs[0], { timeout: 5000, polling: 50 }).then(h => h.jsonValue()).catch(() => P(wrF, wrongs[0]));
              cInfo.wrong = wr;
              if (!wr || !/안 먹어요/.test(wr.b) || !wr.no || wr.w !== 1) cBad.push('틀린 잎 ' + JSON.stringify(wr) + ' ' + JSON.stringify(cInfo.miss || []));
              if (!wide) {
                await click(wrongs[1]);
                const hi = await page.waitForFunction(() => { const s = window.__dbg.CP1152.list[0], b = document.querySelector('#cp1152p.on .cs button.hint'); return s && s.hint && b ? 'l' + b.dataset.l : null; }, null, { timeout: 3000, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
                cInfo.hint = hi;
                if (hi !== 'l' + leaf) cBad.push('반짝 힌트 ' + hi + ' ' + JSON.stringify(await P(() => ({ pan: window.__dbg.CP1152.pan, n: window.__dbg.CP1152.n }))) + ' ' + JSON.stringify(cInfo.miss || []));
              }
              // 느린 화면에선 click이 오래 걸려 1.8초 '냠냠' 창이 지난 뒤에야 확인할 수 있어요 → 창 글을 미리 지켜봐요
              await P(() => { window.__cpSeen1152 = []; const el = document.querySelector('#cp1152p'); if (el) new MutationObserver(() => { const b = el.querySelector('b'); if (b && el.classList.contains('on')) window.__cpSeen1152.push(b.textContent); }).observe(el, { subtree: true, childList: true, characterData: true, attributes: true }); });
              await click(leaf);
            }
          }
          const done = await page.waitForFunction(() => { const s = window.__dbg.CP1152.list[0], el = document.querySelector('#cp1152p.on'); return s && s.done && s.st === 'ok' && el ? el.querySelector('b').textContent : (s && s.done && (window.__cpSeen1152 || []).some(t => /냠냠/.test(t)) ? (window.__cpSeen1152 || []).find(t => /냠냠/.test(t)) : null); }, null, { timeout: 3000, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
          cInfo.done = done;
          if (!done || !/냠냠/.test(done)) cBad.push('맞힘 ' + JSON.stringify(await P(() => ({ st: window.__dbg.CP1152.list[0] && window.__dbg.CP1152.list[0].st, n: window.__dbg.CP1152.n }))));
          else {
            const rec = await page.waitForFunction(k => { const r = window.__dbg.save.trk.cp1152; return r && r.k && r.k[k] ? JSON.parse(JSON.stringify(r)) : null; }, kind, { timeout: 8000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
            const c1 = await P(() => window.__dbg.save.coins); cInfo.rec = rec; cInfo.dc = c1 - c0;
            if (!rec || !/^\d{4}-\d{2}-\d{2}$/.test(rec.k[kind]) || rec.N !== 1 || rec.n !== 1 || !rec.c || rec.c[kind] !== 1 || (+rec.w || 0) !== (wide ? 1 : 2) || c1 - c0 < 15) cBad.push('성공 ' + JSON.stringify({ rec, dc: c1 - c0 }));
            // 줄기에 잎이 생기고 먹기 시작(느린 CI: 시작·잎 줄어듦만 보고 시간을 당겨 끝을 봐요)
            const eat0 = await P(() => { const s = window.__dbg.CP1152.list[0]; return { leaf: !!s.leaf, eat: !!s.eat }; });
            await P(() => { const s = window.__dbg.CP1152.list[0]; if (s.eat) s.eat.t0 -= 1500; });
            const mid = await page.waitForFunction(() => { const s = window.__dbg.CP1152.list[0]; return s.leaf && s.leaf.scale.x < 1.45 ? 'm' + s.leaf.scale.x.toFixed(3) : null; }, null, { timeout: 8000, polling: 50 }).then(h => h.jsonValue()).then(v => +v.slice(1)).catch(() => null);
            await P(() => { const s = window.__dbg.CP1152.list[0]; if (s.eat) s.eat.t0 -= 10000; });
            const eat = await page.waitForFunction(() => { const s = window.__dbg.CP1152.list[0]; return s.eat && s.eat.end ? { grow: s.grow, vis: s.leaf ? s.leaf.visible : null } : null; }, null, { timeout: 8000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
            cInfo.eat = { eat0, mid, eat };
            // 아주 느린 화면에선 줄어드는 중간 화면 없이 바로 끝날 수 있어요 → 중간 값은 있을 때만 봐요(끝: 잎 사라짐·애벌레 커짐은 꼭 봐요)
            if (!eat0.leaf || !eat0.eat || (mid != null && !(mid > 0 && mid < 1.5)) || !eat || !(eat.grow > 1.1) || eat.vis !== false) cBad.push('냠냠 ' + JSON.stringify(cInfo.eat));
            await P(() => { window.__dbg.CP1152.list[0].untilMs = 0; });
            const cl = await page.waitForFunction(() => !document.querySelector('#cp1152p.on') && window.__dbg.CP1152.list[0].st === 'done' ? true : null, null, { timeout: 3000, polling: 50 }).then(() => true).catch(() => false);
            if (!cl) cBad.push('창 안 닫힘');
            let lab2 = null;
            for (let k = 0; k < 12 && !lab2; k++) {
              lab2 = await page.waitForFunction(() => { const l = window.__dbg.CP1152.lab; return l && l.done ? l.t : null; }, null, { timeout: 1000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!lab2) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.CP1152.list[0], p = D.player; if (k >= 4) { const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = k >= 8 ? 5 : 4; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; } try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } D.cpAim1152(s); }, k);
            }
            cInfo.lab2 = lab2;
            if (!lab2 || !new RegExp(knm + ' ✓').test(lab2)) cBad.push('성공 이름표 ' + lab2 + ' ' + JSON.stringify(await P(() => ({ hide: window.__dbg.CP1152.hudHide, cls: document.querySelector('#cp1152').className, why: window.__dbg.CP1152.hidWhy }))));
          }
          if (wide) {
            const s2 = await P(() => { const s = window.__dbg.cpSpawn1152({ kind: 'cabw', dist: 14, force: 1 }); return s ? s.id : 0; });
            const goal = await P(() => window.__dbg.goals1152().filter(x => x.k === 'cp1152').map(x => x.t + '|' + x.go)); cInfo.goal = goal;
            if (!s2 || goal.length !== 1 || !/애벌레 먹이 1\/2\|cp1152/.test(goal[0])) cBad.push('길잡이 ' + JSON.stringify(goal));
            await P(() => { window.__dbg.player.yaw += 2; window.__dbg.goGo1152('cp1152'); });
            const aim = await P(id => { const D = window.__dbg, s = D.CP1152.list.find(q => q.id === id), p = D.player; const y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))); }, s2);
            if (!(aim < 0.05)) cBad.push('애벌레 찾기 ' + aim);
            await P(() => window.__dbg.travel('alps')); await sleep(3000);
            const left = await P(() => window.__dbg.CP1152.list.length); if (left) cBad.push('지역 바꿔도 남음 ' + left);
          }
        }
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1') || '{}'); return j.trk && j.trk.cp1152 ? Object.keys(j.trk.cp1152.k || {}) : null; }); cInfo.sv = sv;
        if (!sv || !sv.includes(kind)) cBad.push('저장 ' + JSON.stringify(sv));
        const er = await P(() => window.__dbg.CP1152.err); if (er) cBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) cBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { cBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`애벌레 먹이 맞히기 (v1.152) ${tag}: 자동 점검에선 안 나오고, 멀리선 이름표, 가까이선 '애벌레에게 잎 주기' 버튼(화면 안·버튼과 안 겹침), 누르면 잎 카드 3장 창(화면 안·안 겹침·48px·맞는 잎 포함), 틀린 잎이면 안 먹어요·흔들림·틀린 수${wide ? '' : ', 두 번 틀리면 맞는 잎 반짝'}, 맞히면 냠냠(처음 🪙15·기록)·줄기에 잎이 생겨 먹고 애벌레가 커짐·창 닫힘·성공 이름표${wide ? ', 길잡이·애벌레 찾기·지역 바꾸면 정리, 활주로 위 점 거부·활주로 쪽을 보고 만든 웅덩이·연못·줄기가 활주로에 안 걸침' : ''}`, !cBad.length, cBad.length ? cBad.slice(0, 4).join(' / ') : JSON.stringify(cInfo));
    }
    // v1.153 애벌레 노트: 먹이기 전엔 탭 없음, 맞는 잎을 주면 기록(옛 기록 그대로·먹인 수·틀린 수), 도감 '🐛 애벌레' 탭 4칸(만난 2·못 만난 2)·알아낸 먹이 짝·다시 고른 카드 수,
    // 크게 보기(이름·먹는 잎·먹인 수·처음 먹인 날·한살이 동그라미 4단계)·나비가 되는 모습 보기(단계별로 불 켜짐·설명 바뀜, JS 타이머로 진행), 못 만난 칸 힌트,
    // 근처 애벌레면 '애벌레 찾기', 개구리 탭과 오가기, 길잡이, 탭을 열어도 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const nBad = [], nInfo = {}, tag = vp.width + 'x' + vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); for (const k of ['CS1126', 'WB1133', 'AT1135', 'PD1138', 'WS1142', 'DF1144', 'DB1146', 'BW1148', 'FG1150', 'CP1152']) D[k].noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); D.dbClear1146(); D.bwClear1148(); D.fgClear1150(); D.cpClear1152(); }); await sleep(500);
        await P(() => window.__dbg.goGo1153('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => !!document.querySelector('#dTabs [data-r="cp1153"]')); if (t0) nBad.push('먹이기 전 탭 있음');
        await P(() => window.__dbg.closeDex1153()); await closeAll();
        await P(() => { const D = window.__dbg; D.save.trk.cp1152 = { k: { cabw: '2026-12-01' }, c: { cabw: 2 }, N: 2, d: '2000-01-01', n: 0, w: 1 }; D.save.trk.fg1150 = { k: { cham: '2026-12-01' }, c: { cham: 1 }, N: 1, d: '2000-01-01', n: 0, w: 0 }; });
        const r1 = await P(() => { const D = window.__dbg, s = D.cpSpawn1152({ kind: 'swal', dist: 9, face: 1, force: 1 }); if (!s) return null; const o = D.cpOpen1152(s); const p = D.cpPick1152(s, 'cit'); return { o, p, r: JSON.parse(JSON.stringify(D.save.trk.cp1152)) }; });
        nInfo.r1 = r1;
        if (!r1 || !r1.o || r1.p !== true || r1.r.k.cabw !== '2026-12-01' || !r1.r.k.swal || r1.r.c.swal !== 1 || r1.r.c.cabw !== 2 || r1.r.N !== 3 || r1.r.w !== 1) nBad.push('기록 ' + JSON.stringify(r1));
        const goal = await P(() => window.__dbg.goals1153().filter(x => x.k === 'cpbook1153').map(x => x.t + '|' + x.go)); nInfo.goal = goal;
        if (goal.length !== 1 || !/애벌레 노트 2\/4\|dex:cp1153/.test(goal[0])) nBad.push('길잡이 ' + JSON.stringify(goal));
        await sleep(3200);
        await P(() => { const D = window.__dbg; D.cpClear1152(); D.csStand1126(9); D.cpSpawn1152({ kind: 'cabw', dist: 10, force: 1 }); });
        await closeAll(); await P(() => window.__dbg.goGo1153('dex:cp1153'));
        const box = await page.waitForFunction(() => { const i = document.querySelector('#dex.on .cnIntro1153'); if (!i) return null; const g = document.querySelector('#dGrid'); return { cards: document.querySelectorAll('.cnC1153').length, ok: document.querySelectorAll('.cnC1153.ok').length, tab: !!document.querySelector('#dTabs [data-r="cp1153"].on'), go: !!document.querySelector('[data-cn1153go]'), f: /먹인 애벌레 3마리/.test(i.textContent) && /다시 고른 카드 1번/.test(i.textContent) && /배추흰나비-배추/.test(i.textContent) && /호랑나비-귤나무/.test(i.textContent), over: g.scrollWidth - g.clientWidth }; }, null, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.box = box;
        if (!box || box.cards !== 4 || box.ok !== 2 || !box.tab || !box.go || !box.f || box.over > 1) nBad.push('노트 ' + JSON.stringify(box));
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        await P(() => document.querySelector('.cnC1153[data-cn1153="1"]')?.scrollIntoView({ block: 'center' })); await sleep(300);
        await page.click('.cnC1153[data-cn1153="1"]');
        const big = await page.waitForFunction(() => { const b = document.querySelector('.cnBig1153.ok'); return b ? { t: b.innerText.replace(/\n/g, ' '), st: b.querySelectorAll('.cnSt1153').length, aw: b.querySelectorAll('.cnAw1153').length } : null; }, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.big = big && { t: big.t.slice(0, 60), st: big.st, aw: big.aw };
        if (!big || big.st !== 4 || big.aw !== 4 || !/호랑나비 애벌레/.test(big.t) || !/1번 먹임/.test(big.t) || !/처음 먹인 날 \d+월 \d+일/.test(big.t) || !/귤나무 잎/.test(big.t) || !/번데기/.test(big.t)) nBad.push('크게 보기 ' + JSON.stringify(big));
        // 단계 모양: 2단계(번데기)면 그 칸만 켜지고 애벌레→번데기 화살표가 켜져요
        const pose = await P(() => { const q = window.__dbg.cnAt1153(2), aw = [...document.querySelectorAll('.cnBig1153 .cnAw1153.on')].map(p => +p.dataset.a); window.__dbg.cnAt1153(-1); return q ? { on: q.on, cap: q.cap, aw } : null; });
        nInfo.pose = pose;
        if (!pose || pose.on.join() !== '2' || pose.aw.join() !== '1' || !/번데기/.test(pose.cap)) nBad.push('단계 모양 ' + JSON.stringify(pose));
        // 세로 폰에선 버튼이 목록 아래 끝에 걸칠 수 있어요 → 가운데로 굴린 뒤 눌러요
        await P(() => document.querySelector('[data-cnp1153]')?.scrollIntoView({ block: 'center' })); await sleep(400);
        await page.click('[data-cnp1153]');
        const pl = await page.waitForFunction(() => { const b = document.querySelector('.cnBig1153.lay'), F = window.__dbg.CN1153; if (!b || F.step < 1) return null; const on = [...b.querySelectorAll('.cnSt1153.on')].map(g => +g.dataset.g); return { step: F.step, on, cap: (b.querySelector('.cnCap1153') || {}).textContent }; }, null, { timeout: 15000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
        if (!pl) nInfo.plRec = await P(() => ({ lay: !!document.querySelector('.cnBig1153.lay'), n: window.__dbg.CN1153.n, step: window.__dbg.CN1153.step, tm: !!window.__dbg.CN1153.tm }));
        nInfo.play = pl; if (!pl || !pl.on.includes(pl.step === 4 ? 0 : pl.step) || !pl.cap) nBad.push('나비가 되는 모습 보기 안 움직임 ' + JSON.stringify(nInfo.plRec || pl));
        await P(() => document.querySelector('.cnC1153[data-cn1153="3"]')?.scrollIntoView({ block: 'center' })); await sleep(300);
        await page.click('.cnC1153[data-cn1153="3"]'); await sleep(300);
        const b3 = await P(() => ({ no: !!document.querySelector('.cnBig1153.no'), m: !!document.querySelector('[data-cnp1153]'), tm: window.__dbg.CN1153.tm, lay: !!document.querySelector('.cnBig1153.lay'), t: (document.querySelector('.cnBig1153.no') || {}).innerText }));
        if (!b3.no || b3.m || b3.tm || b3.lay || !/주황 가시/.test(b3.t || '')) nBad.push('못 만난 칸 ' + JSON.stringify(b3));
        await P(() => document.querySelector('#dTabs button[data-r="korea"]')?.click()); await sleep(300);
        const k1 = await P(() => ({ on: document.body.classList.contains('cp1153on'), intro: !!document.querySelector('.cnIntro1153') })); if (k1.on || k1.intro) nBad.push('다른 탭 ' + JSON.stringify(k1));
        await P(() => document.querySelector('#dTabs button[data-r="fg1151"]')?.click()); await sleep(300);
        const k3 = await P(() => ({ on: document.body.classList.contains('cp1153on'), fg: document.body.classList.contains('fg1151on'), fn: !!document.querySelector('.fnIntro1151') })); if (k3.on || !k3.fg || !k3.fn) nBad.push('개구리 탭 ' + JSON.stringify(k3));
        await P(() => document.querySelector('#dTabs button[data-r="cp1153"]')?.click()); await sleep(300);
        const k2 = await P(() => ({ on: document.body.classList.contains('cp1153on'), fg: document.body.classList.contains('fg1151on'), intro: !!document.querySelector('.cnIntro1153') })); if (!k2.on || k2.fg || !k2.intro) nBad.push('다시 탭 ' + JSON.stringify(k2));
        // 탭을 여는 동안 다른 자동 저장이 끼어들 수 있어요 → 애벌레 기록·코인·도감·사육장이 그대로인지 봐요
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (sv0 !== sv1) { const sd = await P(([a, b]) => { const A = JSON.parse(a || '{}'), B = JSON.parse(b || '{}'), ch = []; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) ch.push(k); const tk = []; for (const k of new Set([...Object.keys(A.trk || {}), ...Object.keys(B.trk || {})])) if (JSON.stringify((A.trk || {})[k]) !== JSON.stringify((B.trk || {})[k])) tk.push(k); return { ch, tk }; }, [sv0, sv1]); nInfo.svDiff = sd;
          if (sd.tk.includes('cp1152') || sd.ch.some(k => ['coins', 'dex', 'pets', 'stars'].includes(k))) nBad.push('탭 열면 저장 바뀜 ' + JSON.stringify(sd)); }
        if (vp.width > vp.height) {
          await P(() => { window.__dbg.player.yaw += 2; });
          await page.click('[data-cn1153go]'); await sleep(400);
          const go = await P(() => { const D = window.__dbg, s = D.CP1152.list[0], p = D.player, y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return { dex: !!document.querySelector('#dex.on'), aim: Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))), tm: window.__dbg.CN1153.tm }; });
          nInfo.go = go; if (go.dex || !(go.aim < 0.05) || go.tm) nBad.push('애벌레 찾기 ' + JSON.stringify(go));
        }
        const er = await P(() => window.__dbg.CN1153.err || window.__dbg.CP1152.err); if (er) nBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`애벌레 노트 (v1.153) ${tag}: 먹이기 전 탭 없음, 맞는 잎 주면 기록(옛 기록 그대로·먹인 수·틀린 수), 도감 애벌레 탭 4칸·먹이 짝·다시 고른 카드 수·크게 보기(이름·먹는 잎·먹인 수·처음 먹인 날·한살이 4단계)·나비가 되는 모습 보기(단계별 불 켜짐), 못 만난 칸 힌트, 개구리 탭과 오가기, 길잡이, 탭 열어도 저장 그대로${vp.width > vp.height ? ', 애벌레 찾기' : ''}`, !nBad.length, nBad.length ? nBad.slice(0, 4).join(' / ') : JSON.stringify(nInfo));
    }
  }

  if (!QUICK && (!PART || PART === 18)) {
    // v1.154 밤 수액 나무 손전등 찾기: 자동 점검에선 저절로 안 나오고, 밤에 내 앞 수액 나무(멀리선 '수액 나무에 누가 왔을까?'), 4m 안에선 '손전등으로 비춰 보기' 버튼(화면 안·버튼과 안 겹침)
    // → 누르면 깜깜한 나무 창(화면 안·버튼·지도·조이스틱과 안 겹침, ❓ 3칸, 처음 빛에는 아무도 안 걸림) → 빛을 곤충에 대면 '찾았다!'(가로 = 마우스로 비춤, 세로 = 오래 못 찾으면 눈 반짝 힌트 → 손가락 끌기로 비춤)
    // → 3마리 다 찾으면 '다 찾았어요'·기록 k·c·N·n·처음 🪙15 → 창 닫힌 뒤 성공 이름표, (가로) 길잡이·수액 나무 찾기·아침이 되면 정리
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const sBad = [], sInfo = {}, tag = vp.width + 'x' + vp.height, wide = vp.width > vp.height, kinds = wide ? ['flat', 'rhino', 'moth'] : ['oo', 'saw', 'chafer'];
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(true); D.csStand1126(9); for (const k of ['CS1126', 'WB1133', 'AT1135', 'PD1138', 'WS1142', 'DF1144', 'DB1146', 'BW1148', 'FG1150', 'CP1152', 'SA1154']) D[k].noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); D.dbClear1146(); D.bwClear1148(); D.fgClear1150(); D.cpClear1152(); D.saClear1154(); }); await sleep(2500);
        const auto = await P(() => ({ n: window.__dbg.SA1154.list.length, noAuto: window.__dbg.SA1154.noAuto }));
        if (auto.n || !auto.noAuto) sBad.push('자동 ' + JSON.stringify(auto));
        const c0 = await P(() => window.__dbg.save.coins);
        const sp = await P(k => { const D = window.__dbg, s = D.saSpawn1154({ kinds: k, dist: 8, face: 1, force: 1 }); if (!s) return null; D.saAim1154(s); return { id: s.id, k: s.kinds.map(q => q.id), slots: s.slots.map(i => D.SAS1154[i]) }; }, kinds);
        sInfo.sp = sp;
        if (!sp || sp.k.join() !== kinds.join() || sp.slots.length !== 3) sBad.push('수액 나무 ' + JSON.stringify(sp));
        else {
          const far = await page.waitForFunction(() => { const l = window.__dbg.SA1154.lab, el = document.querySelector('#sa1154.on'); if (!l || !el) return null; return { st: l.st, t: l.t, pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          sInfo.far = far;
          if (!far || far.st !== 'far' || !/수액 나무에 누가 왔을까/.test(far.t) || far.pe !== 'none') sBad.push('먼 이름표 ' + JSON.stringify(far));
          const near = (r) => P(r => { const D = window.__dbg, s = D.SA1154.list[0], p = D.player; const a = Math.atan2(p.x - s.P.x, p.z - s.P.z); p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; D.saAim1154(s); }, r);
          await near(3); await closeAll(); await sleep(300);
          const waitTap = async () => {
            let b = null;
            for (let k = 0; k < 12 && !b; k++) {
              b = await page.waitForFunction(() => { const l = window.__dbg.SA1154.lab, el = document.querySelector('#sa1154.on.tap'); if (!l || !el || l.st !== 'tap') return null; const r = el.getBoundingClientRect(); return { t: l.t, r: [r.left, r.top, r.right, r.bottom].map(Math.round), pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 1500, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (b) { await sleep(250); const b2 = await P(() => { const el = document.querySelector('#sa1154.on.tap'); if (!el) return null; const r = el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }); if (!b2) b = null; else b.r = b2; }
              if (!b) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.SA1154.list[0], p = D.player; if (k >= 6) { const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = k >= 9 ? 2.2 : 2.6; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; } if (k >= 1) { try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } } D.saAim1154(s); }, k);
            }
            return b;
          };
          const overlap = (r, self) => P(([r, self]) => { const out = []; for (const q of [...document.querySelectorAll('button,[role=button]'), document.querySelector('#tl'), document.querySelector('#joy')]) { if (!q || q.closest(self) || q.closest('.ov')) continue; const b = q.getBoundingClientRect(), cs = getComputedStyle(q); if (b.width < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue; if (r[0] < b.right && b.left < r[2] && r[1] < b.bottom && b.top < r[3]) out.push(q.id || q.className); } return out; }, [r, self]);
          const pan = () => P(() => { const el = document.querySelector('#sa1154p.on'); if (!el) return null; const r = el.getBoundingClientRect(), v = el.querySelector('.sv svg'), q = v ? v.getBoundingClientRect() : null; return { r: [r.left, r.top, r.right, r.bottom].map(Math.round), v: q ? [q.left, q.top, q.width, q.height] : null, b: el.querySelector('b').textContent, st: el.dataset.st, fd: [...el.querySelectorAll('.fd span')].map(s => s.textContent) }; });
          const svgXY = async (x, y) => { const p = await pan(); if (!p || !p.v) return null; return [p.v[0] + x / 300 * p.v[2], p.v[1] + y / 170 * p.v[3]]; };
          const waitFound = (i) => page.waitForFunction(i => { const s = window.__dbg.SA1154.list[0]; return s && s.found[i] ? 'f' + i : null; }, i, { timeout: 5000, polling: 50 }).then(() => true).catch(() => false);
          let ok = false;
          for (let a = 0; a < 3 && !ok; a++) {
            const b = await waitTap();
            if (!b) { sBad.push('비춰 보기 버튼 ' + JSON.stringify(await P(() => ({ why: window.__dbg.SA1154.hidWhy, st: window.__dbg.SA1154.list[0] && window.__dbg.SA1154.list[0].st })))); break; }
            if (a === 0) { sInfo.btn = b; if (!/손전등으로 비춰 보기/.test(b.t) || b.pe !== 'auto' || b.r[0] < 0 || b.r[1] < 0 || b.r[2] > vp.width || b.r[3] > vp.height) sBad.push('버튼 ' + JSON.stringify(b)); const h = await overlap(b.r, '#sa1154'); if (h.length) sBad.push('버튼 겹침 ' + h.join(',')); }
            await page.mouse.click((b.r[0] + b.r[2]) / 2, (b.r[1] + b.r[3]) / 2);
            ok = await page.waitForFunction(() => { const s = window.__dbg.SA1154.list[0]; return s && s.st === 'look' && document.querySelector('#sa1154p.on') ? true : null; }, null, { timeout: 3000, polling: 50 }).then(() => true).catch(() => false);
          }
          if (!ok) sBad.push('손전등 창 안 열림');
          else {
            if (!wide) await P(() => { window.__dbg.SA1154.hintMs = 1500; });
            await sleep(900);
            const p0 = await pan(); sInfo.pan = p0 && { r: p0.r, b: p0.b, fd: p0.fd };
            const f0 = await P(() => window.__dbg.SA1154.list[0].found.filter(Boolean).length);
            if (!p0 || !/숨은 곤충 찾기 0\/3|눈이 반짝/.test(p0.b) || p0.fd.length !== 3 || p0.fd.some(t => t !== '❓') || !p0.v || p0.r[0] < 0 || p0.r[1] < 0 || p0.r[2] > vp.width || p0.r[3] > vp.height || f0) sBad.push('손전등 창 ' + JSON.stringify({ p0, f0 }));
            else {
              const h = await overlap(p0.r, '#sa1154p'); if (h.length) sBad.push('창 겹침 ' + h.join(',') + ' ' + JSON.stringify(p0.r) + ' ' + JSON.stringify(await P(() => ({ pass: window.__dbg.SA1154.pass, why: window.__dbg.SA1154.why, obs: window.__dbg.saObs1154() }))));
              // 느린 화면에선 '찾았다!' 글(2.6초)이 확인하기 전에 지나갈 수 있어요 → 창 글을 미리 지켜봐요
              await P(() => { window.__saSeen1154 = []; const el = document.querySelector('#sa1154p'); if (el) new MutationObserver(() => { const b = el.querySelector('b'); if (b) window.__saSeen1154.push(b.textContent); }).observe(el, { subtree: true, childList: true, characterData: true }); });
              let first = 0;
              if (wide) {
                const q = await svgXY(sp.slots[0][0], sp.slots[0][1]); await page.mouse.move(q[0] - 40, q[1], { steps: 2 }); await page.mouse.move(q[0], q[1], { steps: 4 });
                if (!(await waitFound(0))) sBad.push('마우스로 비춤 ' + JSON.stringify(await P(() => ({ lt: window.__dbg.SA1154.lt, n: window.__dbg.SA1154.n }))));
              } else {
                const tw = await page.waitForFunction(() => { const s = window.__dbg.SA1154.list[0]; return s && s.tw >= 0 && document.querySelector('#sa1154p.on .saStar') ? 't' + s.tw : null; }, null, { timeout: 6000, polling: 100 }).then(h => h.jsonValue()).then(v => +v.slice(1)).catch(() => null);
                sInfo.tw = tw;
                if (tw == null) sBad.push('눈 반짝 힌트 ' + JSON.stringify(await P(() => window.__dbg.SA1154.pan)));
                else {
                  first = tw; const q = await svgXY(sp.slots[tw][0], sp.slots[tw][1]), q0 = await svgXY(150, 84); sInfo.drag = [q0, q].map(a => a.map(Math.round));
                  await P(([a, b]) => { const sv = document.querySelector('#sa1154p .sv svg'); const o = { bubbles: true, cancelable: true, pointerId: 91, pointerType: 'touch', isPrimary: true, buttons: 1 }; sv.dispatchEvent(new PointerEvent('pointerdown', { ...o, clientX: a[0], clientY: a[1] })); for (let k = 1; k <= 6; k++) sv.dispatchEvent(new PointerEvent('pointermove', { ...o, clientX: a[0] + (b[0] - a[0]) * k / 6, clientY: a[1] + (b[1] - a[1]) * k / 6 })); }, [q0, q]);
                  if (!(await waitFound(tw))) sBad.push('손가락 끌기 ' + JSON.stringify(await P(() => ({ lt: window.__dbg.SA1154.lt, n: window.__dbg.SA1154.n }))) + ' ' + JSON.stringify(sInfo.drag));
                  await P(() => { const sv = document.querySelector('#sa1154p .sv svg'); sv.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 91, pointerType: 'touch' })); });
                }
              }
              const say = await pan(); sInfo.say = say && { b: say.b, fd: say.fd };
              const seen = await P(() => (window.__saSeen1154 || []).some(t => /찾았다! \(1\/3\)/.test(t))); sInfo.seen = seen;
              if (!say || !(/찾았다! \(1\/3\)/.test(say.b) || seen) || say.fd.filter(t => t !== '❓').length !== 1) sBad.push('찾았다 ' + JSON.stringify(say) + ' seen ' + seen);
              for (let i = 0; i < 3; i++) { if (i === first) continue; const q = await svgXY(sp.slots[i][0], sp.slots[i][1]); if (!q) break; await page.mouse.move(q[0], q[1], { steps: 4 }); if (!(await waitFound(i))) sBad.push('비춤 ' + i); }
            }
          }
          const done = await page.waitForFunction(() => { const s = window.__dbg.SA1154.list[0], el = document.querySelector('#sa1154p.on'); return s && s.done && s.st === 'ok' && el ? el.querySelector('b').textContent : null; }, null, { timeout: 3000, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
          sInfo.done = done;
          if (!done || !/다 찾았어요/.test(done)) sBad.push('다 찾음 ' + JSON.stringify(await P(() => ({ st: window.__dbg.SA1154.list[0] && window.__dbg.SA1154.list[0].st, n: window.__dbg.SA1154.n }))));
          else {
            const rec = await P(() => JSON.parse(JSON.stringify(window.__dbg.save.trk.sa1154 || null))), c1 = await P(() => window.__dbg.save.coins); sInfo.rec = rec; sInfo.dc = c1 - c0;
            if (!rec || kinds.some(k => !/^\d{4}-\d{2}-\d{2}$/.test(rec.k[k]) || rec.c[k] !== 1) || rec.N !== 1 || rec.n !== 1 || c1 - c0 < 15) sBad.push('성공 ' + JSON.stringify({ rec, dc: c1 - c0 }));
            await P(() => { window.__dbg.SA1154.list[0].untilMs = 0; });
            const cl = await page.waitForFunction(() => !document.querySelector('#sa1154p.on') && window.__dbg.SA1154.list[0].st === 'done' ? true : null, null, { timeout: 8000, polling: 50 }).then(() => true).catch(() => false);
            if (!cl) sBad.push('창 안 닫힘');
            let lab2 = null;
            for (let k = 0; k < 12 && !lab2; k++) {
              lab2 = await page.waitForFunction(() => { const l = window.__dbg.SA1154.lab; return l && l.done ? l.t + '|' + l.s : null; }, null, { timeout: 1000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!lab2) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.SA1154.list[0], p = D.player; if (k >= 4) { const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = k >= 8 ? 5 : 4; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; } try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } D.saAim1154(s); }, k);
            }
            sInfo.lab2 = lab2;
            if (!lab2 || !/수액 나무 ✓/.test(lab2)) sBad.push('성공 이름표 ' + lab2 + ' ' + JSON.stringify(await P(() => ({ hide: window.__dbg.SA1154.hudHide, cls: document.querySelector('#sa1154').className, why: window.__dbg.SA1154.hidWhy }))));
          }
          if (wide) {
            const s2 = await P(() => { const s = window.__dbg.saSpawn1154({ dist: 14, force: 1 }); return s ? s.id : 0; });
            const goal = await P(() => window.__dbg.goals1154().filter(x => x.k === 'sa1154').map(x => x.t + '|' + x.go)); sInfo.goal = goal;
            if (!s2 || goal.length !== 1 || !/수액 나무 1\/2\|sa1154/.test(goal[0])) sBad.push('길잡이 ' + JSON.stringify(goal));
            await P(() => { window.__dbg.player.yaw += 2; window.__dbg.goGo1154('sa1154'); });
            const aim = await P(id => { const D = window.__dbg, s = D.SA1154.list.find(q => q.id === id), p = D.player; if (!s) return 9; const y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))); }, s2);
            if (!(aim < 0.05)) sBad.push('수액 나무 찾기 ' + aim);
            await P(() => window.__dbg.setNight(false));
            const left = await page.waitForFunction(() => window.__dbg.SA1154.list.length === 0 && !document.querySelector('#sa1154.on') ? true : null, null, { timeout: 12000, polling: 100 }).then(() => 0).catch(() => -1);
            if (left) sBad.push('아침이 돼도 남음 ' + await P(() => window.__dbg.SA1154.list.length));
          }
        }
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1') || '{}'); return j.trk && j.trk.sa1154 ? Object.keys(j.trk.sa1154.k || {}) : null; }); sInfo.sv = sv;
        if (!sv || kinds.some(k => !sv.includes(k))) sBad.push('저장 ' + JSON.stringify(sv));
        const er = await P(() => window.__dbg.SA1154.err); if (er) sBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) sBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { sBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`밤 수액 나무 손전등 찾기 (v1.154) ${tag}: 자동 점검에선 안 나오고, 멀리선 이름표, 가까이선 '손전등으로 비춰 보기' 버튼(화면 안·버튼과 안 겹침), 누르면 깜깜한 나무 창(화면 안·안 겹침·❓ 3칸·처음엔 아무도 안 보임), ${wide ? '마우스로 비춰 찾기' : '눈 반짝 힌트·손가락 끌기로 비춰 찾기'}·찾았다(1/3), 3마리 다 찾으면 기록·처음 🪙15·창 닫힘·성공 이름표${wide ? ', 길잡이·수액 나무 찾기·아침이 되면 정리' : ''}`, !sBad.length, sBad.length ? sBad.slice(0, 4).join(' / ') : JSON.stringify(sInfo));
    }
  }

  if (!QUICK && (!PART || PART === 19)) {
    // v1.155 수액 나무 노트: 찾기 전엔 탭 없음, 수액 나무를 다 비추면 기록(옛 기록 그대로·본 수·비춰 본 나무 수), 도감 '🔦 수액' 탭 6칸(찾은 3·못 찾은 3)·가장 자주 온 손님,
    // 크게 보기(이름·크기·본 수·처음 본 날·이야기)·다시 비춰 보기(가로 = 마우스로 비춤, 세로 = 눈 반짝 힌트 → 손가락 끌기)·또 숨기(다른 자리), 못 찾은 칸 힌트,
    // 근처 수액 나무면 '수액 나무 찾기', 다른 탭과 오가기, 길잡이, 탭을 열고 비춰 봐도 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const nBad = [], nInfo = {}, tag = vp.width + 'x' + vp.height, wide = vp.width > vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(true); D.csStand1126(9); for (const k of ['CS1126', 'WB1133', 'AT1135', 'PD1138', 'WS1142', 'DF1144', 'DB1146', 'BW1148', 'FG1150', 'CP1152', 'SA1154']) D[k].noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); D.dbClear1146(); D.bwClear1148(); D.fgClear1150(); D.cpClear1152(); D.saClear1154(); }); await sleep(500);
        await P(() => window.__dbg.goGo1155('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => !!document.querySelector('#dTabs [data-r="sa1155"]')); if (t0) nBad.push('찾기 전 탭 있음');
        await P(() => window.__dbg.closeDex1155()); await closeAll();
        await P(() => { const D = window.__dbg; D.save.trk.sa1154 = { k: { flat: '2026-12-01' }, c: { flat: 2 }, N: 1, d: '2000-01-01', n: 0 }; });
        // 실제 수액 나무 하나를 다 비춰 찾아요(기록은 v1.154가 씀)
        const r1 = await P(() => { const D = window.__dbg, s = D.saSpawn1154({ kinds: ['rhino', 'chafer', 'flat'], dist: 8, face: 1, force: 1 }); if (!s) return null; const o = D.saOpen1154(s); for (let i = 0; i < 3; i++) D.saFind1154(s, i); return { o, done: s.done, r: JSON.parse(JSON.stringify(D.save.trk.sa1154)) }; });
        nInfo.r1 = r1 && { o: r1.o, done: r1.done, c: r1.r.c, N: r1.r.N };
        if (!r1 || !r1.o || !r1.done || r1.r.k.flat !== '2026-12-01' || !r1.r.k.rhino || !r1.r.k.chafer || r1.r.c.flat !== 3 || r1.r.c.rhino !== 1 || r1.r.N !== 2) nBad.push('기록 ' + JSON.stringify(r1));
        const goal = await P(() => window.__dbg.goals1155().filter(x => x.k === 'sabook1155').map(x => x.t + '|' + x.go)); nInfo.goal = goal;
        if (goal.length !== 1 || !/수액 나무 노트 3\/6\|dex:sa1155/.test(goal[0])) nBad.push('길잡이 ' + JSON.stringify(goal));
        await sleep(2800);
        await P(() => { const D = window.__dbg; D.saClear1154(); D.csStand1126(9); D.setNight(true); D.saSpawn1154({ kinds: ['saw', 'moth', 'flat'], dist: 9, force: 1 }); });
        await closeAll(); await P(() => window.__dbg.goGo1155('dex:sa1155'));
        const box = await page.waitForFunction(() => { const i = document.querySelector('#dex.on .snIntro1155'); if (!i) return null; const g = document.querySelector('#dGrid'); return { cards: document.querySelectorAll('.snC1155').length, ok: document.querySelectorAll('.snC1155.ok').length, tab: !!document.querySelector('#dTabs [data-r="sa1155"].on'), go: !!document.querySelector('[data-sn1155go]'), f: /비춰 본 나무 2그루/.test(i.textContent) && /가장 자주 온 손님: 넓적사슴벌레\(3번\)/.test(i.textContent) && /3\/6/.test(i.textContent), size: /cm/.test((document.querySelector('.snC1155.ok') || {}).textContent || ''), over: g.scrollWidth - g.clientWidth }; }, null, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.box = box;
        if (!box || box.cards !== 6 || box.ok !== 3 || !box.tab || !box.go || !box.f || !box.size || box.over > 1) nBad.push('노트 ' + JSON.stringify(box));
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (!wide) await P(() => { window.__dbg.SN1155.hintMs = 1500; });
        await P(() => document.querySelector('.snC1155[data-sn1155="0"]')?.scrollIntoView({ block: 'center' })); await sleep(300);
        await page.click('.snC1155[data-sn1155="0"]');
        const big = await page.waitForFunction(() => { const b = document.querySelector('.snBig1155.ok'); return b && b.querySelector('svg.snP1155') ? { t: b.innerText.replace(/\n/g, ' '), tm: !!window.__dbg.SN1155.tm, found: window.__dbg.SN1155.found } : null; }, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.big = big && { t: big.t.slice(0, 60), tm: big.tm };
        if (!big || !big.tm || big.found || !/넓적사슴벌레/.test(big.t) || !/3번 봤어요/.test(big.t) || !/처음 본 날 \d+월 \d+일/.test(big.t) || !/cm/.test(big.t) || !/숨어 있어요/.test(big.t)) nBad.push('크게 보기 ' + JSON.stringify(big));
        await P(() => document.querySelector('.snBig1155 svg.snP1155')?.scrollIntoView({ block: 'center' })); await sleep(400);
        // 처음 빛(수액 가운데)에는 안 걸려요
        await sleep(700);
        const f0 = await P(() => window.__dbg.SN1155.found); if (f0) nBad.push('처음 빛에 찾음');
        let fd = null;
        if (wide) {
          for (let k = 0; k < 3 && !fd; k++) {
            const g = await P(() => { const r = document.querySelector('.snBig1155 svg.snP1155').getBoundingClientRect(), sp = window.__dbg.snSpot1155(); return { x: r.left + sp[0] / 300 * r.width, y: r.top + sp[1] / 170 * r.height }; });
            await page.mouse.move(g.x - 30, g.y); await page.mouse.move(g.x, g.y, { steps: 5 });
            fd = await page.waitForFunction(() => window.__dbg.SN1155.found ? { cap: document.querySelector('.snCap1155').textContent, ok: document.querySelectorAll('.snBig1155 .snOk text').length, btn: document.querySelector('[data-sna1155]').textContent } : null, null, { timeout: 5000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
          }
        } else {
          const hint = await page.waitForFunction(() => window.__dbg.SN1155.tw && document.querySelectorAll('.snBig1155 .snStar').length === 2 ? document.querySelector('.snCap1155').textContent : null, null, { timeout: 10000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
          nInfo.hint = hint; if (!hint || !/반짝/.test(hint)) nBad.push('눈 반짝 힌트 ' + JSON.stringify(hint));
          for (let k = 0; k < 3 && !fd; k++) {
            await P(async () => { const sv = document.querySelector('.snBig1155 svg.snP1155'), r = sv.getBoundingClientRect(), sp = window.__dbg.snSpot1155();
              const at = (x, y) => ({ clientX: r.left + x / 300 * r.width, clientY: r.top + y / 170 * r.height, pointerId: 91, pointerType: 'touch', bubbles: true, cancelable: true });
              sv.dispatchEvent(new PointerEvent('pointerdown', at(150, 84)));
              for (let i = 1; i <= 10; i++) { sv.dispatchEvent(new PointerEvent('pointermove', at(150 + (sp[0] - 150) * i / 10, 84 + (sp[1] - 84) * i / 10))); await new Promise(q => setTimeout(q, 40)); } });
            fd = await page.waitForFunction(() => window.__dbg.SN1155.found ? { cap: document.querySelector('.snCap1155').textContent, ok: document.querySelectorAll('.snBig1155 .snOk text').length, btn: document.querySelector('[data-sna1155]').textContent } : null, null, { timeout: 5000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
            await P(() => { const sv = document.querySelector('.snBig1155 svg.snP1155'); if (sv) sv.dispatchEvent(new PointerEvent('pointerup', { pointerId: 91, pointerType: 'touch', bubbles: true })); });
          }
        }
        if (!fd) nInfo.fRec = await P(() => ({ lt: window.__dbg.SN1155.lt, sp: window.__dbg.snSpot1155(), lit: window.__dbg.SN1155.lit, n: window.__dbg.SN1155.n, tm: !!window.__dbg.SN1155.tm }));
        nInfo.fd = fd; if (!fd || !/찾았다/.test(fd.cap) || fd.ok !== 1 || !/또 숨기/.test(fd.btn)) nBad.push('비춰 찾기 ' + JSON.stringify(nInfo.fRec || fd));
        if (fd) {
          const s0 = await P(() => window.__dbg.snSpot1155().join());
          await P(() => document.querySelector('[data-sna1155]')?.scrollIntoView({ block: 'center' })); await sleep(300);
          await page.click('[data-sna1155]'); await sleep(300);
          const ag = await P(() => ({ found: window.__dbg.SN1155.found, sp: window.__dbg.snSpot1155().join(), tm: !!window.__dbg.SN1155.tm, ok: document.querySelectorAll('.snBig1155 .snOk text').length, btn: (document.querySelector('[data-sna1155]') || {}).textContent }));
          nInfo.again = ag; if (ag.found || ag.sp === s0 || !ag.tm || ag.ok || !/처음부터/.test(ag.btn || '')) nBad.push('또 숨기 ' + JSON.stringify(ag));
        }
        await P(() => document.querySelector('.snC1155[data-sn1155="5"]')?.scrollIntoView({ block: 'center' })); await sleep(300);
        await page.click('.snC1155[data-sn1155="5"]'); await sleep(300);
        const b5 = await P(() => ({ no: !!document.querySelector('.snBig1155.no'), play: !!document.querySelector('svg.snP1155'), tm: window.__dbg.SN1155.tm, t: (document.querySelector('.snBig1155.no') || {}).innerText }));
        if (!b5.no || b5.play || b5.tm || !/큰 턱/.test(b5.t || '')) nBad.push('못 찾은 칸 ' + JSON.stringify(b5));
        await P(() => document.querySelector('#dTabs button[data-r="korea"]')?.click()); await sleep(300);
        const k1 = await P(() => ({ on: document.body.classList.contains('sa1155on'), intro: !!document.querySelector('.snIntro1155') })); if (k1.on || k1.intro) nBad.push('다른 탭 ' + JSON.stringify(k1));
        await P(() => document.querySelector('#dTabs button[data-r="sa1155"]')?.click()); await sleep(300);
        const k2 = await P(() => ({ on: document.body.classList.contains('sa1155on'), intro: !!document.querySelector('.snIntro1155') })); if (!k2.on || !k2.intro) nBad.push('다시 탭 ' + JSON.stringify(k2));
        // 탭을 여는 동안 다른 자동 저장이 끼어들 수 있어요 → 수액 나무 기록·코인·도감·사육장이 그대로인지 봐요
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (sv0 !== sv1) { const sd = await P(([a, b]) => { const A = JSON.parse(a || '{}'), B = JSON.parse(b || '{}'), ch = []; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) ch.push(k); const tk = []; for (const k of new Set([...Object.keys(A.trk || {}), ...Object.keys(B.trk || {})])) if (JSON.stringify((A.trk || {})[k]) !== JSON.stringify((B.trk || {})[k])) tk.push(k); return { ch, tk }; }, [sv0, sv1]); nInfo.svDiff = sd;
          if (sd.tk.includes('sa1154') || sd.ch.some(k => ['coins', 'dex', 'pets', 'stars'].includes(k))) nBad.push('탭 열면 저장 바뀜 ' + JSON.stringify(sd)); }
        if (wide) {
          await P(() => { window.__dbg.player.yaw += 2; });
          await page.click('[data-sn1155go]'); await sleep(400);
          const go = await P(() => { const D = window.__dbg, s = D.SA1154.list[0], p = D.player, y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return { dex: !!document.querySelector('#dex.on'), aim: Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))), tm: window.__dbg.SN1155.tm }; });
          nInfo.go = go; if (go.dex || !(go.aim < 0.05) || go.tm) nBad.push('수액 나무 찾기 ' + JSON.stringify(go));
        }
        const er = await P(() => window.__dbg.SN1155.err || window.__dbg.SA1154.err); if (er) nBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`수액 나무 노트 (v1.155) ${tag}: 찾기 전 탭 없음, 다 비추면 기록(옛 기록 그대로·본 수·비춰 본 나무 수), 도감 수액 탭 6칸·가장 자주 온 손님·크게 보기(이름·크기·본 수·처음 본 날)·다시 비춰 보기(${wide ? '마우스로 비춤' : '눈 반짝 힌트·손가락 끌기'})·또 숨기, 못 찾은 칸 힌트, 다른 탭과 오가기, 길잡이, 탭 열어도 저장 그대로${wide ? ', 수액 나무 찾기' : ''}`, !nBad.length, nBad.length ? nBad.slice(0, 4).join(' / ') : JSON.stringify(nInfo));
    }
  }

  if (!QUICK && (!PART || PART === 19)) {
    // v1.156 물속 숨바꼭질: 자동 점검에선 저절로 안 나오고, 낮에 내 앞 물웅덩이(멀리선 '고인 물에 누가 숨었을까?'), 가까이선 '물속 자세히 보기' 버튼(화면 안·버튼과 안 겹침)
    // → 누르면 물속 창(화면 안·안 겹침·❓ 3칸) → 곤충만 꼼지락(가짜는 안 움직임) → (가로) 낙엽 톡 = '그냥 …예요'·두 번 틀리면 노란 동그라미 힌트 / (세로) 오래 못 찾으면 힌트 → 손가락 톡
    // → 3마리 다 찾으면 '다 찾았어요'·기록 k·c·N·n·w·처음 🪙15 → 창 닫힌 뒤 성공 이름표, (가로) 길잡이·물웅덩이 찾기
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const jBad = [], jInfo = {}, tag = vp.width + 'x' + vp.height, wide = vp.width > vp.height, kinds = wide ? ['jang', 'gea', 'mulja'] : ['mech', 'song', 'mulb'];
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); for (const k of ['CS1126', 'WB1133', 'AT1135', 'PD1138', 'WS1142', 'DF1144', 'DB1146', 'BW1148', 'FG1150', 'CP1152', 'SA1154', 'JG1156']) D[k].noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); D.dbClear1146(); D.bwClear1148(); D.fgClear1150(); D.cpClear1152(); D.saClear1154(); D.jgClear1156(); }); await sleep(2500);
        const auto = await P(() => ({ n: window.__dbg.JG1156.list.length, noAuto: window.__dbg.JG1156.noAuto }));
        if (auto.n || !auto.noAuto) jBad.push('자동 ' + JSON.stringify(auto));
        const c0 = await P(() => window.__dbg.save.coins);
        const sp = await P(k => { const D = window.__dbg, s = D.jgSpawn1156({ kinds: k, dist: 7, face: 1, force: 1 }); if (!s) return null; D.jgAim1156(s); return { id: s.id, k: s.kinds.map(q => q.id), pos: s.pos.map(p => [p.x, p.y]), dec: s.dec.map(d => [d.x, d.y, d.t]) }; }, kinds);
        jInfo.sp = sp && { k: sp.k, nd: sp.dec.length };
        if (!sp || sp.k.join() !== kinds.join() || sp.pos.length !== 3 || sp.dec.length !== 9) jBad.push('물웅덩이 ' + JSON.stringify(sp));
        else {
          const far = await page.waitForFunction(() => { const l = window.__dbg.JG1156.lab, el = document.querySelector('#jg1156.on'); if (!l || !el) return null; return { st: l.st, t: l.t, pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 12000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
          jInfo.far = far;
          if (!far || far.st !== 'far' || !/고인 물에 누가 숨었을까/.test(far.t) || far.pe !== 'none') jBad.push('먼 이름표 ' + JSON.stringify(far));
          const near = (r) => P(r => { const D = window.__dbg, s = D.JG1156.list[0], p = D.player; const a = Math.atan2(p.x - s.P.x, p.z - s.P.z); p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; D.jgAim1156(s); }, r);
          await near(3); await closeAll(); await sleep(300);
          const waitTap = async () => {
            let b = null;
            for (let k = 0; k < 12 && !b; k++) {
              b = await page.waitForFunction(() => { const l = window.__dbg.JG1156.lab, el = document.querySelector('#jg1156.on.tap'); if (!l || !el || l.st !== 'tap') return null; const r = el.getBoundingClientRect(); return { t: l.t, r: [r.left, r.top, r.right, r.bottom].map(Math.round), pe: getComputedStyle(el).pointerEvents }; }, null, { timeout: 1500, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (b) { await sleep(250); const b2 = await P(() => { const el = document.querySelector('#jg1156.on.tap'); if (!el) return null; const r = el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }); if (!b2) b = null; else b.r = b2; }
              if (!b) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.JG1156.list[0], p = D.player; if (k >= 6) { const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = k >= 9 ? 2.2 : 2.6; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; } if (k >= 1) { try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } } D.jgAim1156(s); }, k);
            }
            return b;
          };
          const overlap = (r, self) => P(([r, self]) => { const out = []; for (const q of [...document.querySelectorAll('button,[role=button]'), document.querySelector('#tl'), document.querySelector('#joy')]) { if (!q || q.closest(self) || q.closest('.ov')) continue; const b = q.getBoundingClientRect(), cs = getComputedStyle(q); if (b.width < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue; if (r[0] < b.right && b.left < r[2] && r[1] < b.bottom && b.top < r[3]) out.push(q.id || q.className); } return out; }, [r, self]);
          const pan = () => P(() => { const el = document.querySelector('#jg1156p.on'); if (!el) return null; const r = el.getBoundingClientRect(), v = el.querySelector('.sv svg'), q = v ? v.getBoundingClientRect() : null; return { r: [r.left, r.top, r.right, r.bottom].map(Math.round), v: q ? [q.left, q.top, q.width, q.height] : null, b: el.querySelector('b').textContent, st: el.dataset.st, fd: [...el.querySelectorAll('.fd span')].map(s => s.textContent) }; });
          const svgXY = async (x, y) => { const p = await pan(); if (!p || !p.v) return null; return [p.v[0] + x / 300 * p.v[2], p.v[1] + y / 170 * p.v[3]]; };
          const waitFound = (i) => page.waitForFunction(i => { const s = window.__dbg.JG1156.list[0]; return s && s.found[i] ? 'f' + i : null; }, i, { timeout: 5000, polling: 50 }).then(() => true).catch(() => false);
          let ok = false;
          for (let a = 0; a < 3 && !ok; a++) {
            const b = await waitTap();
            if (!b) { jBad.push('자세히 보기 버튼 ' + JSON.stringify(await P(() => ({ why: window.__dbg.JG1156.hidWhy, st: window.__dbg.JG1156.list[0] && window.__dbg.JG1156.list[0].st })))); break; }
            if (a === 0) { jInfo.btn = b; if (!/물속 자세히 보기/.test(b.t) || b.pe !== 'auto' || b.r[0] < 0 || b.r[1] < 0 || b.r[2] > vp.width || b.r[3] > vp.height) jBad.push('버튼 ' + JSON.stringify(b)); const h = await overlap(b.r, '#jg1156'); if (h.length) jBad.push('버튼 겹침 ' + h.join(',')); }
            await page.mouse.click((b.r[0] + b.r[2]) / 2, (b.r[1] + b.r[3]) / 2);
            ok = await page.waitForFunction(() => { const s = window.__dbg.JG1156.list[0]; return s && s.st === 'look' && document.querySelector('#jg1156p.on') ? true : null; }, null, { timeout: 3000, polling: 50 }).then(() => true).catch(() => false);
          }
          if (!ok) jBad.push('물속 창 안 열림');
          else {
            await P(D => { window.__dbg.JG1156.hintMs = 60000; }, null);
            if (!wide) await P(() => { window.__dbg.JG1156.hintMs = 1500; });
            // '그냥 낙엽이에요'·'찾았다!' 글은 잠깐만 떠요 → 창 글을 미리 지켜봐요
            await P(() => { window.__jgSeen1156 = []; const el = document.querySelector('#jg1156p'); if (el) new MutationObserver(() => { const b = el.querySelector('b'); if (b) window.__jgSeen1156.push(b.textContent); }).observe(el, { subtree: true, childList: true, characterData: true }); });
            await sleep(600);
            const p0 = await pan(); jInfo.pan = p0 && { r: p0.r, b: p0.b, fd: p0.fd };
            if (!p0 || !/숨은 곤충 찾기 0\/3|물결이 자꾸/.test(p0.b) || p0.fd.length !== 3 || p0.fd.some(t => t !== '❓') || !p0.v || p0.r[0] < 0 || p0.r[1] < 0 || p0.r[2] > vp.width || p0.r[3] > vp.height) jBad.push('물속 창 ' + JSON.stringify(p0));
            else {
              const h = await overlap(p0.r, '#jg1156p'); if (h.length) jBad.push('창 겹침 ' + h.join(',') + ' ' + JSON.stringify(p0.r) + ' ' + JSON.stringify(await P(() => ({ pass: window.__dbg.JG1156.pass, why: window.__dbg.JG1156.why }))));
              // 곤충만 꼼지락(가짜는 절대 안 움직여요)
              const cue = await page.waitForFunction(() => { const el = document.querySelector('#jg1156p.on'); if (!el) return null; window.__jgDm1156 = (window.__jgDm1156 || 0) + el.querySelectorAll('.jgD.mv').length; return el.querySelector('.jgB.mv') ? 'c' + el.querySelectorAll('.jgB.mv').length : null; }, null, { timeout: 6000, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
              const dm = await P(() => window.__jgDm1156 || 0); jInfo.cue = cue;
              if (!cue || dm) jBad.push('꼼지락 ' + JSON.stringify({ cue, dm, n: await P(() => window.__dbg.JG1156.n) }));
              let first = -1;
              if (wide) {
                const lf = sp.dec.findIndex(d => d[2] === 'leaf'), o2 = sp.dec.findIndex((d, i) => i !== lf);
                let q = await svgXY(sp.dec[lf][0], sp.dec[lf][1]); await page.mouse.click(q[0], q[1]);
                const w1 = await page.waitForFunction(() => { const s = window.__dbg.JG1156.list[0]; return s && s.wrong === 1 ? 'w' + s.wrongNow : null; }, null, { timeout: 3000, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
                const seenW = await P(() => (window.__jgSeen1156 || []).some(t => /그냥 낙엽이에요/.test(t)));
                if (!w1 || !seenW) jBad.push('낙엽 톡 ' + JSON.stringify({ w1, seenW, seen: await P(() => (window.__jgSeen1156 || []).slice(-3)) }));
                const tw0 = await P(() => window.__dbg.JG1156.list[0].tw);
                if (tw0 >= 0) jBad.push('한 번 틀렸는데 힌트 ' + tw0);
                q = await svgXY(sp.dec[o2][0], sp.dec[o2][1]); await page.mouse.click(q[0], q[1]);
                const tw = await page.waitForFunction(() => { const s = window.__dbg.JG1156.list[0]; return s && s.wrong === 2 && s.tw >= 0 && document.querySelector('#jg1156p.on .jgHt') ? 't' + s.tw : null; }, null, { timeout: 3000, polling: 50 }).then(h => h.jsonValue()).then(v => +v.slice(1)).catch(() => null);
                jInfo.tw = tw;
                if (tw == null) jBad.push('두 번 틀리면 힌트 ' + JSON.stringify(await P(() => window.__dbg.JG1156.pan)));
                else first = tw;
                if (first >= 0) { q = await svgXY(sp.pos[first][0], sp.pos[first][1]); await page.mouse.click(q[0], q[1]); if (!(await waitFound(first))) jBad.push('마우스 톡 ' + first); }
              } else {
                const tw = await page.waitForFunction(() => { const s = window.__dbg.JG1156.list[0]; return s && s.tw >= 0 && document.querySelector('#jg1156p.on .jgHt') ? 't' + s.tw : null; }, null, { timeout: 6000, polling: 100 }).then(h => h.jsonValue()).then(v => +v.slice(1)).catch(() => null);
                jInfo.tw = tw;
                if (tw == null) jBad.push('오래 못 찾으면 힌트 ' + JSON.stringify(await P(() => window.__dbg.JG1156.pan)));
                else {
                  first = tw; const q = await svgXY(sp.pos[tw][0], sp.pos[tw][1]);
                  await P(a => { const sv = document.querySelector('#jg1156p .sv svg'); const o = { bubbles: true, cancelable: true, pointerId: 92, pointerType: 'touch', isPrimary: true, buttons: 1, clientX: a[0], clientY: a[1] }; sv.dispatchEvent(new PointerEvent('pointerdown', o)); sv.dispatchEvent(new PointerEvent('pointerup', o)); }, q);
                  if (!(await waitFound(tw))) jBad.push('손가락 톡 ' + JSON.stringify(await P(() => window.__dbg.JG1156.n)));
                }
              }
              const say = await pan(); jInfo.say = say && { b: say.b, fd: say.fd };
              const seen = await P(() => (window.__jgSeen1156 || []).some(t => /찾았다! \(1\/3\)/.test(t))); jInfo.seen = seen;
              if (!say || !(/찾았다! \(1\/3\)/.test(say.b) || seen) || (wide && say.fd.filter(t => t !== '❓').length !== 1)) jBad.push('찾았다 ' + JSON.stringify(say) + ' seen ' + seen);
              for (let i = 0; i < 3; i++) { if (i === first) continue; const q = await svgXY(sp.pos[i][0], sp.pos[i][1]); if (!q) break; await page.mouse.click(q[0], q[1]); if (!(await waitFound(i))) jBad.push('톡 ' + i); }
            }
          }
          const done = await page.waitForFunction(() => { const s = window.__dbg.JG1156.list[0], el = document.querySelector('#jg1156p.on'); return s && s.done && s.st === 'ok' && el ? el.querySelector('b').textContent : null; }, null, { timeout: 3000, polling: 50 }).then(h => h.jsonValue()).catch(() => null);
          jInfo.done = done;
          if (!done || !/다 찾았어요/.test(done)) jBad.push('다 찾음 ' + JSON.stringify(await P(() => ({ st: window.__dbg.JG1156.list[0] && window.__dbg.JG1156.list[0].st, n: window.__dbg.JG1156.n }))));
          else {
            const rec = await P(() => JSON.parse(JSON.stringify(window.__dbg.save.trk.jg1156 || null))), c1 = await P(() => window.__dbg.save.coins); jInfo.rec = rec; jInfo.dc = c1 - c0;
            if (!rec || kinds.some(k => !/^\d{4}-\d{2}-\d{2}$/.test(rec.k[k]) || rec.c[k] !== 1) || rec.N !== 1 || rec.n !== 1 || rec.w !== (wide ? 2 : 0) || c1 - c0 < 15) jBad.push('성공 ' + JSON.stringify({ rec, dc: c1 - c0 }));
            await P(() => { window.__dbg.JG1156.list[0].untilMs = 0; });
            const cl = await page.waitForFunction(() => !document.querySelector('#jg1156p.on') && window.__dbg.JG1156.list[0].st === 'done' ? true : null, null, { timeout: 8000, polling: 50 }).then(() => true).catch(() => false);
            if (!cl) jBad.push('창 안 닫힘');
            let lab2 = null;
            for (let k = 0; k < 12 && !lab2; k++) {
              lab2 = await page.waitForFunction(() => { const l = window.__dbg.JG1156.lab; return l && l.done ? l.t + '|' + l.s : null; }, null, { timeout: 1000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
              if (!lab2) await P(k => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); const D = window.__dbg, s = D.JG1156.list[0], p = D.player; if (k >= 4) { const a = Math.atan2(p.x - s.P.x, p.z - s.P.z), r = k >= 8 ? 5 : 4; p.x = s.P.x + Math.sin(a) * r; p.z = s.P.z + Math.cos(a) * r; } try { for (const c of D.crs().slice()) if (!c.gone && Math.hypot(c.pos.x - s.P.x, c.pos.z - s.P.z) < 14) D.removeCreature(c); } catch (e) { } D.jgAim1156(s); }, k);
            }
            jInfo.lab2 = lab2;
            if (!lab2 || !/물웅덩이 ✓/.test(lab2)) jBad.push('성공 이름표 ' + lab2 + ' ' + JSON.stringify(await P(() => ({ hide: window.__dbg.JG1156.hudHide, cls: document.querySelector('#jg1156').className, why: window.__dbg.JG1156.hidWhy }))));
          }
          if (wide) {
            const s2 = await P(() => { const s = window.__dbg.jgSpawn1156({ dist: 14, force: 1 }); return s ? s.id : 0; });
            const goal = await P(() => window.__dbg.goals1156().filter(x => x.k === 'jg1156').map(x => x.t + '|' + x.go)); jInfo.goal = goal;
            if (!s2 || goal.length !== 1 || !/물속 숨바꼭질 1\/2\|jg1156/.test(goal[0])) jBad.push('길잡이 ' + JSON.stringify(goal));
            await P(() => { window.__dbg.player.yaw += 2; window.__dbg.goGo1156('jg1156'); });
            const aim = await P(id => { const D = window.__dbg, s = D.JG1156.list.find(q => q.id === id), p = D.player; if (!s) return 9; const y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))); }, s2);
            if (!(aim < 0.05)) jBad.push('물웅덩이 찾기 ' + aim);
          }
        }
        const sv = await P(() => { const j = JSON.parse(localStorage.getItem('summer-catch-v1') || '{}'); return j.trk && j.trk.jg1156 ? Object.keys(j.trk.jg1156.k || {}) : null; }); jInfo.sv = sv;
        if (!sv || kinds.some(k => !sv.includes(k))) jBad.push('저장 ' + JSON.stringify(sv));
        const er = await P(() => window.__dbg.JG1156.err); if (er) jBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) jBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { jBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`물속 숨바꼭질 (v1.156) ${tag}: 자동 점검에선 안 나오고, 멀리선 이름표, 가까이선 '물속 자세히 보기' 버튼(화면 안·버튼과 안 겹침), 누르면 물속 창(화면 안·안 겹침·❓ 3칸), 곤충만 꼼지락(가짜는 안 움직임), ${wide ? "낙엽 톡 = '그냥 낙엽이에요'·두 번 틀리면 힌트·마우스 톡" : '오래 못 찾으면 힌트·손가락 톡'}·찾았다(1/3), 3마리 다 찾으면 기록(틀린 톡 포함)·처음 🪙15·창 닫힘·성공 이름표${wide ? ', 길잡이·물웅덩이 찾기' : ''}`, !jBad.length, jBad.length ? jBad.slice(0, 4).join(' / ') : JSON.stringify(jInfo));
    }
  }

  if (!QUICK && (!PART || PART === 19)) {
    // v1.157 물속 숨바꼭질 노트: 찾기 전엔 탭 없음, 물웅덩이를 다 찾으면 기록(옛 기록 그대로·찾은 수·들여다본 웅덩이 수), 도감 '🔍 물속' 탭 6칸(찾은 3·못 찾은 3)·가장 자주 찾은 곤충,
    // 크게 보기(이름·크기·찾은 수·처음 본 날·이야기)·다시 찾기(곤충만 꼼지락, 가로 = 가짜 두 번 톡 → 힌트 → 마우스 톡, 세로 = 시간 힌트 → 손가락 톡)·또 숨기(다른 자리), 못 찾은 칸 힌트,
    // 근처 물웅덩이면 '물웅덩이 찾기', 다른 탭과 오가기, 길잡이, 탭을 열고 다시 찾아도 저장 그대로
    for (const vp of [{ width: 800, height: 360 }, { width: 360, height: 640 }]) {
      const nBad = [], nInfo = {}, tag = vp.width + 'x' + vp.height, wide = vp.width > vp.height;
      const { page, errs, ctx } = await newPage(browser, url, vp);
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bagP')?.classList.remove('open'); try { window.__dbg.cine.skip = true; } catch (e) {} });
        await closeAll(); await sleep(1200);
        await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await sleep(500);
        await P(() => { const D = window.__dbg; D.setNight(false); D.csStand1126(9); for (const k of ['CS1126', 'WB1133', 'AT1135', 'PD1138', 'WS1142', 'DF1144', 'DB1146', 'BW1148', 'FG1150', 'CP1152', 'SA1154', 'JG1156']) D[k].noAuto = true; D.csClear1126(); D.wbClear1133(); D.atClear1135(); D.pdClear1138(); D.wsClear1142(); D.dfClear1144(); D.dbClear1146(); D.bwClear1148(); D.fgClear1150(); D.cpClear1152(); D.saClear1154(); D.jgClear1156(); }); await sleep(500);
        await P(() => window.__dbg.goGo1157('dex:under')); await page.waitForFunction(() => !!document.querySelector('#dex.on'), null, { timeout: 15000 }).catch(() => {});
        const t0 = await P(() => !!document.querySelector('#dTabs [data-r="jg1157"]')); if (t0) nBad.push('찾기 전 탭 있음');
        await P(() => window.__dbg.closeDex1157()); await closeAll();
        await P(() => { const D = window.__dbg; D.save.trk.jg1156 = { k: { jang: '2026-12-01' }, c: { jang: 2 }, N: 1, d: '2000-01-01', n: 0, w: 1 }; });
        // 실제 물웅덩이 하나를 다 찾아요(기록은 v1.156이 씀)
        const r1 = await P(() => { const D = window.__dbg, s = D.jgSpawn1156({ kinds: ['gea', 'mulja', 'jang'], dist: 3, face: 1, force: 1 }); if (!s) return null; const o = D.jgOpen1156(s); for (let i = 0; i < 3; i++) D.jgFind1156(s, i); return { o, done: s.done, r: JSON.parse(JSON.stringify(D.save.trk.jg1156)) }; });
        nInfo.r1 = r1 && { o: r1.o, done: r1.done, c: r1.r.c, N: r1.r.N };
        if (!r1 || !r1.o || !r1.done || r1.r.k.jang !== '2026-12-01' || !r1.r.k.gea || !r1.r.k.mulja || r1.r.c.jang !== 3 || r1.r.c.gea !== 1 || r1.r.N !== 2) nBad.push('기록 ' + JSON.stringify(r1));
        const goal = await P(() => window.__dbg.goals1157().filter(x => x.k === 'jgbook1157').map(x => x.t + '|' + x.go)); nInfo.goal = goal;
        if (goal.length !== 1 || !/물속 숨바꼭질 노트 3\/6\|dex:jg1157/.test(goal[0])) nBad.push('길잡이 ' + JSON.stringify(goal));
        await sleep(2800);
        await P(() => { const D = window.__dbg; D.jgClear1156(); D.csStand1126(9); D.setNight(false); D.jgSpawn1156({ kinds: ['song', 'mulb', 'jang'], dist: 9, force: 1 }); });
        await closeAll(); await P(() => window.__dbg.goGo1157('dex:jg1157'));
        const box = await page.waitForFunction(() => { const i = document.querySelector('#dex.on .jnIntro1157'); if (!i) return null; const g = document.querySelector('#dGrid'); return { cards: document.querySelectorAll('.jnC1157').length, ok: document.querySelectorAll('.jnC1157.ok').length, tab: !!document.querySelector('#dTabs [data-r="jg1157"].on'), go: !!document.querySelector('[data-jn1157go]'), f: /들여다본 웅덩이 2곳/.test(i.textContent) && /가장 자주 찾은 곤충: 장구애비\(3번\)/.test(i.textContent) && /3\/6/.test(i.textContent), size: /cm/.test((document.querySelector('.jnC1157.ok') || {}).textContent || ''), over: g.scrollWidth - g.clientWidth }; }, null, { timeout: 15000, polling: 200 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.box = box;
        if (!box || box.cards !== 6 || box.ok !== 3 || !box.tab || !box.go || !box.f || !box.size || box.over > 1) nBad.push('노트 ' + JSON.stringify(box));
        const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (!wide) await P(() => { window.__dbg.JN1157.hintMs = 1500; });
        await P(() => document.querySelector('.jnC1157[data-jn1157="0"]')?.scrollIntoView({ block: 'center' })); await sleep(300);
        await page.click('.jnC1157[data-jn1157="0"]');
        const big = await page.waitForFunction(() => { const b = document.querySelector('.jnBig1157.ok'); return b && b.querySelector('svg.jnP1157') ? { t: b.innerText.replace(/\n/g, ' '), tm: !!window.__dbg.JN1157.tm, found: window.__dbg.JN1157.found, dec: b.querySelectorAll('.jnD1157').length, bug: b.querySelectorAll('.jnB1157').length } : null; }, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
        nInfo.big = big && { t: big.t.slice(0, 60), tm: big.tm, dec: big.dec };
        if (!big || !big.tm || big.found || big.dec !== 5 || big.bug !== 1 || !/장구애비/.test(big.t) || !/3번 찾았어요/.test(big.t) || !/처음 본 날 \d+월 \d+일/.test(big.t) || !/cm/.test(big.t) || !/숨어 있어요/.test(big.t)) nBad.push('크게 보기 ' + JSON.stringify(big));
        await P(() => document.querySelector('.jnBig1157 svg.jnP1157')?.scrollIntoView({ block: 'center' })); await sleep(400);
        // 곤충만 꼼지락(가짜는 안 움직임) — 4초 동안 지켜봐요
        const cue = await P(async () => { let b = 0, d = 0; const t = performance.now(); while (performance.now() - t < 4000) { if (document.querySelector('.jnBig1157 .jnB1157.mv')) b++; if (document.querySelector('.jnBig1157 .jnD1157.mv,.jnBig1157 .jnD1157.no')) d++; await new Promise(q => setTimeout(q, 50)); } return { b, d, n: window.__dbg.JN1157.n.cue }; });
        nInfo.cue = cue; if (!(cue.b > 0) || cue.d || !(cue.n > 0)) nBad.push('꼼지락 ' + JSON.stringify(cue));
        const xy = (p) => P((q) => { const r = document.querySelector('.jnBig1157 svg.jnP1157').getBoundingClientRect(); return { x: r.left + q.x / 300 * r.width, y: r.top + q.y / 170 * r.height }; }, p);
        let fd = null;
        if (wide) {
          const dec = await P(() => window.__dbg.jnDec1157());
          for (let k = 0; k < 2; k++) { const g = await xy(dec[k]); await page.mouse.click(g.x, g.y); await sleep(250); }
          const wr = await P(() => ({ w: window.__dbg.JN1157.wrong, tw: window.__dbg.JN1157.tw, ht: document.querySelectorAll('.jnBig1157 .jnHt1157').length, cap: document.querySelector('.jnCap1157').textContent, found: window.__dbg.JN1157.found }));
          nInfo.wrong = wr; if (wr.w !== 2 || !wr.tw || wr.ht !== 1 || wr.found || !/그냥 (낙엽|나뭇가지|돌멩이)/.test(wr.cap)) nBad.push('가짜 톡·힌트 ' + JSON.stringify(wr));
          for (let k = 0; k < 3 && !fd; k++) {
            const g = await xy(await P(() => window.__dbg.jnSpot1157())); await page.mouse.click(g.x, g.y);
            fd = await page.waitForFunction(() => window.__dbg.JN1157.found ? { cap: document.querySelector('.jnCap1157').textContent, ok: document.querySelectorAll('.jnBig1157 .jnOk text').length, btn: document.querySelector('[data-jna1157]').textContent } : null, null, { timeout: 4000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
          }
        } else {
          const hint = await page.waitForFunction(() => window.__dbg.JN1157.tw && document.querySelectorAll('.jnBig1157 .jnHt1157').length === 1 ? document.querySelector('.jnCap1157').textContent : null, null, { timeout: 10000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
          nInfo.hint = hint; if (!hint || !/노란 동그라미/.test(hint)) nBad.push('시간 힌트 ' + JSON.stringify(hint));
          for (let k = 0; k < 3 && !fd; k++) {
            await P(() => { const sv = document.querySelector('.jnBig1157 svg.jnP1157'), r = sv.getBoundingClientRect(), sp = window.__dbg.jnSpot1157();
              sv.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + sp.x / 300 * r.width, clientY: r.top + sp.y / 170 * r.height, pointerId: 92, pointerType: 'touch', bubbles: true, cancelable: true })); });
            fd = await page.waitForFunction(() => window.__dbg.JN1157.found ? { cap: document.querySelector('.jnCap1157').textContent, ok: document.querySelectorAll('.jnBig1157 .jnOk text').length, btn: document.querySelector('[data-jna1157]').textContent } : null, null, { timeout: 4000, polling: 100 }).then(h => h.jsonValue()).catch(() => null);
          }
        }
        if (!fd) nInfo.fRec = await P(() => ({ sp: window.__dbg.jnSpot1157(), n: window.__dbg.JN1157.n, tm: !!window.__dbg.JN1157.tm }));
        nInfo.fd = fd; if (!fd || !/찾았다/.test(fd.cap) || fd.ok !== 1 || !/또 숨기/.test(fd.btn)) nBad.push('톡 찾기 ' + JSON.stringify(nInfo.fRec || fd));
        if (fd) {
          const s0 = await P(() => { const p = window.__dbg.jnSpot1157(); return Math.round(p.x) + ',' + Math.round(p.y); });
          await P(() => document.querySelector('[data-jna1157]')?.scrollIntoView({ block: 'center' })); await sleep(300);
          await page.click('[data-jna1157]'); await sleep(300);
          const ag = await P(() => { const p = window.__dbg.jnSpot1157(); return { found: window.__dbg.JN1157.found, tw: window.__dbg.JN1157.tw, sp: Math.round(p.x) + ',' + Math.round(p.y), tm: !!window.__dbg.JN1157.tm, ok: document.querySelectorAll('.jnBig1157 .jnOk text').length, btn: (document.querySelector('[data-jna1157]') || {}).textContent }; });
          nInfo.again = ag; if (ag.found || ag.tw || ag.sp === s0 || !ag.tm || ag.ok || !/처음부터/.test(ag.btn || '')) nBad.push('또 숨기 ' + JSON.stringify(ag));
        }
        await P(() => document.querySelector('.jnC1157[data-jn1157="5"]')?.scrollIntoView({ block: 'center' })); await sleep(300);
        await page.click('.jnC1157[data-jn1157="5"]'); await sleep(300);
        const b5 = await P(() => ({ no: !!document.querySelector('.jnBig1157.no'), play: !!document.querySelector('svg.jnP1157'), tm: window.__dbg.JN1157.tm, t: (document.querySelector('.jnBig1157.no') || {}).innerText }));
        if (!b5.no || b5.play || b5.tm || !/둥글/.test(b5.t || '')) nBad.push('못 찾은 칸 ' + JSON.stringify(b5));
        await P(() => document.querySelector('#dTabs button[data-r="korea"]')?.click()); await sleep(300);
        const k1 = await P(() => ({ on: document.body.classList.contains('jg1157on'), intro: !!document.querySelector('.jnIntro1157') })); if (k1.on || k1.intro) nBad.push('다른 탭 ' + JSON.stringify(k1));
        await P(() => document.querySelector('#dTabs button[data-r="jg1157"]')?.click()); await sleep(300);
        const k2 = await P(() => ({ on: document.body.classList.contains('jg1157on'), intro: !!document.querySelector('.jnIntro1157') })); if (!k2.on || !k2.intro) nBad.push('다시 탭 ' + JSON.stringify(k2));
        // 탭을 여는 동안 다른 자동 저장이 끼어들 수 있어요 → 물속 숨바꼭질 기록·코인·도감·사육장이 그대로인지 봐요
        const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
        if (sv0 !== sv1) { const sd = await P(([a, b]) => { const A = JSON.parse(a || '{}'), B = JSON.parse(b || '{}'), ch = []; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) ch.push(k); const tk = []; for (const k of new Set([...Object.keys(A.trk || {}), ...Object.keys(B.trk || {})])) if (JSON.stringify((A.trk || {})[k]) !== JSON.stringify((B.trk || {})[k])) tk.push(k); return { ch, tk }; }, [sv0, sv1]); nInfo.svDiff = sd;
          if (sd.tk.includes('jg1156') || sd.ch.some(k => ['coins', 'dex', 'pets', 'stars'].includes(k))) nBad.push('탭 열면 저장 바뀜 ' + JSON.stringify(sd)); }
        if (wide) {
          await P(() => { window.__dbg.player.yaw += 2; });
          await page.click('[data-jn1157go]'); await sleep(400);
          const go = await P(() => { const D = window.__dbg, s = D.JG1156.list[0], p = D.player, y = Math.atan2(-(s.P.x - p.x), -(s.P.z - p.z)); return { dex: !!document.querySelector('#dex.on'), aim: Math.abs(Math.atan2(Math.sin(y - p.yaw), Math.cos(y - p.yaw))), tm: window.__dbg.JN1157.tm }; });
          nInfo.go = go; if (go.dex || !(go.aim < 0.05) || go.tm) nBad.push('물웅덩이 찾기 ' + JSON.stringify(go));
        }
        const er = await P(() => window.__dbg.JN1157.err || window.__dbg.JG1156.err); if (er) nBad.push('오류 ' + er);
        const e = errDelta(errs, 0); if (e.length) nBad.push('오류 ' + e.slice(0, 3).join(' / '));
      } catch (e) { nBad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check(`물속 숨바꼭질 노트 (v1.157) ${tag}: 찾기 전 탭 없음, 다 찾으면 기록(옛 기록 그대로·찾은 수·들여다본 웅덩이 수), 도감 물속 탭 6칸·가장 자주 찾은 곤충·크게 보기(이름·크기·찾은 수·처음 본 날)·다시 찾기(곤충만 꼼지락, ${wide ? '가짜 두 번 톡 → 힌트 → 마우스 톡' : '시간 힌트 → 손가락 톡'})·또 숨기, 못 찾은 칸 힌트, 다른 탭과 오가기, 길잡이, 탭 열어도 저장 그대로${wide ? ', 물웅덩이 찾기' : ''}`, !nBad.length, nBad.length ? nBad.slice(0, 4).join(' / ') : JSON.stringify(nInfo));
    }
  }

  // ---------- 1-4) HUD 배치 (v1.22, D2): 화면 6종 × 상황 11가지에서 HUD가 안전 영역 안·서로 안 겹침·알림이 아무것도 안 가림 ----------
  // 화면: 폰 가로 800×360, 20:9 폰 915×412(왼쪽 노치 34·아래 20), 노트북 1280×720, 태블릿 1024×768, 세로 폰 390×844(위 36·아래 24), 세로 태블릿 800×1280
  // 상황: 기본·메뉴·탈것·물 위·물속·흙 둔덕 앞·땅 파는 중·땅속 보기·집 안·이상 공간·쌍안경(v1.34). 매번 긴 알림을 띄워 자리 잡기도 함께 봐요.
  if (!QUICK && (!PART || PART === 4)) {
    const VPS = [{ n: '폰 가로', width: 800, height: 360 }, { n: '20:9 폰', width: 915, height: 412, sa: { left: 34, bottom: 20 } }, { n: '노트북', width: 1280, height: 720 },
      { n: '태블릿', width: 1024, height: 768 }, { n: '세로 폰', width: 390, height: 844, sa: { top: 36, bottom: 24 } }, { n: '세로 태블릿', width: 800, height: 1280 }];
    const LONG = '🏆 업적 달성! 첫 잠수 · 메뉴 → 업적에서 보상 받기 · 가방에서 삽을 강화하면 더 빨리 깊이 파요';
    const bad = [], seen = new Set(), picks = {};
    const hbBad = [], hbSeen = new Set(); // v1.70 HUD 버튼 모양 토큰·누름
    const { page, errs, ctx } = await newPage(browser, url, { width: 915, height: 412 });
    try {
      await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v10.json'), 'utf8') });
      await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
      await page.click('#bStart');
      await sleep(1500);
      if (process.env.SMOKE_NOPLACE) await page.evaluate(() => { __dbg.HUD1220.on = 0; const t = document.getElementById('toast'); for (const k of ['left', 'top', 'maxWidth', 'transform']) t.style[k] = ''; }); // 고치기 전 비교용
      const P = (f, a) => page.evaluate(f, a);
      const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
      await closeAll();
      const sizes = async st => {
        for (const vp of VPS) {
          await page.setViewportSize({ width: vp.width, height: vp.height });
          await P(sa => { for (const k of ['top', 'left', 'right', 'bottom']) document.documentElement.style.setProperty('--safe-area-inset-' + k, (sa[k] || 0) + 'px'); }, vp.sa || {});
          await P(() => { const a = document.querySelector('#att.on'); if (a) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
          await P(t => __dbg.toast(t, 60), LONG);
          await sleep(450);
          const a = await P(() => __dbg.hudAudit1220());
          seen.add(st + '/' + vp.n); if (a.toast) picks[a.toast.at] = (picks[a.toast.at] || 0) + 1;
          if (a.bad.length) bad.push(`${vp.n} ${st}: ${a.bad.slice(0, 4).join(', ')}`);
          const hb = await P(() => window.__dbg.hudBtnAudit1700 ? __dbg.hudBtnAudit1700() : { bad: ['hudBtnAudit1700 없음'], seen: [] });
          hb.seen.forEach(i => hbSeen.add(i)); if (hb.bad.length) hbBad.push(`${vp.n} ${st}: ${hb.bad.slice(0, 4).join(', ')}`);
          if (SHOTS && (vp.n === '세로 폰' || vp.n === '20:9 폰')) await page.screenshot({ path: path.join(SHOTS, `hud-${st}-${vp.width}.jpg`), type: 'jpeg', quality: 55 }).catch(() => {});
        }
        await page.setViewportSize({ width: 915, height: 412 });
      };
      const go = async (st, setup) => { try { await setup(); await sizes(st); } catch (e) { bad.push(`${st}: ${e.message.split('\n')[0]}`); } };
      await go('기본', async () => {});
      await go('메뉴', async () => { await P(() => document.querySelector('#bMenu').click()); await sleep(300); });
      await P(() => { if (document.querySelector('#menuP.open')) document.querySelector('#bMenu').click(); }); await closeAll();
      // 가방 창이 위쪽 버튼(미션·도감…)·왼쪽 정보 칸·큰 버튼·조이스틱 밑에 깔리지 않는지(v1.33: 폰 가로에서 가방 위가 버튼에 가려짐)
      for (const vp of VPS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await P(sa => { for (const k of ['top', 'left', 'right', 'bottom']) document.documentElement.style.setProperty('--safe-area-inset-' + k, (sa[k] || 0) + 'px'); }, vp.sa || {});
        await P(() => { if (!document.querySelector('#bagP.open')) document.querySelector('#bBag').click(); }); await sleep(900);
        const ov = await P(() => { const bp = document.getElementById('bagP'); if (!bp || !bp.classList.contains('open')) return ['가방이 안 열림'];
          const b = bp.getBoundingClientRect(), out = [];
          if (b.top < -1 || b.bottom > innerHeight + 1 || b.height < 120) out.push('가방 크기·위치 ' + Math.round(b.top) + '~' + Math.round(b.bottom));
          for (const sel of ['#tr button', '#tl > *', '#bRide', '#bBag', '#shoot', '#act', '#joy']) for (const e of document.querySelectorAll(sel)) {
            const r = e.getBoundingClientRect(); if (r.width < 2 || getComputedStyle(e).display === 'none' || getComputedStyle(e).visibility === 'hidden') continue;
            const ix = Math.min(b.right, r.right) - Math.max(b.left, r.left), iy = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top);
            if (ix > 4 && iy > 4) out.push('가방×' + (e.id || sel)); }
          return out; });
        if (ov.length) bad.push(`${vp.n} 가방: ${ov.slice(0, 4).join(', ')}`);
        seen.add('가방/' + vp.n);
        await P(() => { if (document.querySelector('#bagP.open')) document.querySelector('#bBag').click(); }); await sleep(200);
      }
      await page.setViewportSize({ width: 915, height: 412 }); await closeAll();
      await go('탈것', async () => { await P(() => __dbg.rideToggle()); await page.waitForFunction(() => document.querySelector('#bRide.on'), null, { timeout: 15000 }); });
      await P(() => { if (document.querySelector('#bRide.on')) __dbg.rideToggle(); }); await closeAll(); await sleep(800);
      // 연못 화면 6종을 재는 동안 포털 중앙에 머물러 깊은 바다로 넘어가지 않게 해요. 바다 이동은 v1.42에서 따로 확인해요.
      await P(() => { __dbg.SEA.cool = 180; });
      await go('물 위', async () => { await P(() => { const p = __dbg.DP.pools[0]; const Pl = __dbg.player; Pl.x = p.x; Pl.z = p.z; }); await page.waitForFunction(() => __dbg.SW.on, null, { timeout: 15000 }); });
      await go('물속', async () => { await closeAll(); await P(() => { const p = __dbg.DP.pools[0]; const Pl = __dbg.player; Pl.x = p.x; Pl.z = p.z; }); await page.waitForFunction(() => __dbg.SW.on, null, { timeout: 15000 }); await page.keyboard.down('c'); await page.waitForFunction(() => __dbg.SW.under, null, { timeout: 30000 }); });
      await page.keyboard.up('c'); await page.keyboard.down('e'); await page.waitForFunction(() => !__dbg.SW.under, null, { timeout: 30000 }).catch(() => {}); await page.keyboard.up('e');
      const nearMound = () => P(() => { const U = __dbg.UND; const s = U.spots.find(s => !s.special && !s.hole) || U.spots[0]; const Pl = __dbg.player; Pl.x = s.x + 0.4; Pl.z = s.z; return s.x; });
      await go('흙 둔덕 앞', async () => { await nearMound(); await sleep(900); });
      await go('땅 파는 중', async () => { await nearMound(); await P(() => { const U = __dbg.UND; const s = U.spots.find(s => !s.special && !s.hole) || U.spots[0]; __dbg.digStart(s); }); await page.waitForFunction(() => __dbg.UND.act, null, { timeout: 15000 }); });
      await go('땅속 보기', async () => { const end = Date.now() + 90000; while (Date.now() < end) { const v = await P(() => { const U = __dbg.UND; if (U.view) return true; if (!U.act) { const s = U.spots.find(s => !s.special && !s.hole) || U.spots[0]; const Pl = __dbg.player; Pl.x = s.x + 0.4; Pl.z = s.z; __dbg.digStart(s); } else { const Pl = __dbg.player; Pl.x = U.act.s.x + 0.4; Pl.z = U.act.s.z; } return false; }); if (v) break; await sleep(150); } await page.waitForFunction(() => __dbg.UND.view, null, { timeout: 5000 }); });
      await page.waitForFunction(() => !__dbg.UND.view, null, { timeout: 30000 }).catch(() => {}); await closeAll();
      await go('집 안', async () => { await P(() => __dbg.homeEnter(__dbg.HOMES[0])); await page.waitForFunction(() => __dbg.HOME.on, null, { timeout: 15000 }); await sleep(800); });
      await P(() => __dbg.homeLeave(true)); await sleep(1200); await closeAll();
      await go('이상 공간', async () => { await P(() => __dbg.anomEnter()); await page.waitForFunction(() => __dbg.ANOM.on, null, { timeout: 15000 }); await sleep(800); });
      await P(() => __dbg.anomExit()); await sleep(800);
      // v1.34 쌍안경: 내리기·배율 버튼이 잡기·그물 자리에, 다른 버튼과 안 겹침
      await go('쌍안경', async () => { await closeAll(); await P(() => { const o = __dbg.save.gear.own; o.bino = 1; o.bino2 = 1; __dbg.binoOn134(); }); await page.waitForFunction(() => __dbg.B134.on, null, { timeout: 10000 }); await sleep(500); });
      await P(() => __dbg.binoOff134(true)); await sleep(300);
      // 창 안 탭 줄이 낮은 화면에서 눌려 잘리지 않는지(v1.22: 800×360 상점 탭이 36px 칸에 48px 버튼)
      await page.setViewportSize({ width: 800, height: 360 });
      for (const id of ['bQuest', 'bDex', 'bPet', 'bBrag', 'bAch', 'bLb', 'bCard', 'bCloud', 'bShop', 'bMet', 'bSet']) {
        await closeAll(); await P(i => document.getElementById(i)?.click(), id); await sleep(350);
        const c = await P(() => { const ov = [...document.querySelectorAll('.ov.on')].filter(o => o.id !== 'start').pop(); if (!ov) return null; const out = [];
          for (const e of ov.querySelectorAll('.tabs,.seg')) { if (!e.offsetParent) continue; const mx = Math.max(0, ...[...e.children].map(c => c.offsetHeight)); if (e.clientHeight + 1 < mx) out.push(ov.id + ' ' + (e.id || e.className) + ' ' + e.clientHeight + '<' + mx); }
          return out; });
        if (c && c.length) bad.push('탭 줄 잘림 ' + c.join(', '));
      }
      // 상황에 따라 가끔만 뜨는 버튼(도구·날기·배에서 뛰어들기·구역·균열·바다 돌아가기)은 잠깐 보이게 해서 같은 점검을 해요(같은 evaluate 안이라 화면은 안 바뀜)
      try { const hx = await page.evaluate(() => { const ids = ['bGad', 'fly139', 'bDive', 'bZone', 'bRift', 'seaBack'], keep = ids.map(i => { const e = document.getElementById(i); if (!e) return null; const d = e.style.getPropertyValue('display'); e.style.setProperty('display', i === 'bGad' || i === 'fly139' || i === 'bDive' ? 'grid' : 'block', 'important'); return [e, d]; });
        const r = __dbg.hudBtnAudit1700(); const sb = document.getElementById('seaBack'), h = sb ? sb.getBoundingClientRect().height : 0; keep.forEach(k => { if (k) { k[0].style.removeProperty('display'); if (k[1]) k[0].style.setProperty('display', k[1]); } }); return { ...r, seaH: h }; });
        hx.seen.forEach(i => hbSeen.add(i)); if (hx.bad.length) hbBad.push('가끔 뜨는 버튼: ' + hx.bad.slice(0, 4).join(', ')); if (hx.seaH < 47.5) hbBad.push('바다 돌아가기 높이 ' + hx.seaH); } catch (e) { hbBad.push('가끔 뜨는 버튼 ' + e.message.split('\n')[0]); }
      await closeAll();
      const e = errDelta(errs, 0);
      if (e.length) bad.push(`오류 ${e.slice(0, 3).join(' / ')}`);
    } catch (e) { bad.push(e.message.split('\n')[0]); }
    await ctx.close();
    check('HUD 배치: 화면 6종·상황 11가지 안전 영역·겹침·알림 자리·창 탭 줄·가방 자리', !bad.length && seen.size >= 66, bad.length ? bad.slice(0, 6).join(' / ') : JSON.stringify({ 검사: seen.size, 알림자리: picks }));
    // v1.70: 모든 HUD 버튼이 토큰 모양(역할 색·아랫단 두께·모서리·Jua)이고 누르면 아랫단 두께만큼 내려감, 목록 밖 입체 버튼 없음 — docs/DESIGN.md 12장
    check('HUD 버튼 모양: 토큰·누름 표현 같음(화면 6종·상황 11가지)', !hbBad.length && hbSeen.size >= 14, hbBad.length ? hbBad.slice(0, 6).join(' / ') : JSON.stringify({ 버튼: [...hbSeen] }));

    // ---------- 1-5) 연출 일관성 (v1.23, D6): 장소 6곳 잡았다 카드 배경·장소 표시, 도감 장소 탭 6개 자세히 보기, 업적 축하 알림 ----------
    {
      const bad5 = [], seen5 = [];
      const { page, errs, ctx } = await newPage(browser, url, { width: 1280, height: 720 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v10.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await closeAll();
        const IDS = { field: 'mantis', water: 'medaka', home: 'housegecko', under: 'mole', deep: 'eel', rift: 'starfox' };
        for (const [k, id] of Object.entries(IDS)) for (const vp of [{ width: 1280, height: 720 }, { width: 800, height: 360 }]) {
          try {
            await page.setViewportSize(vp);
            await P(id => { const sp = __dbg.SPI[id]; __dbg.openCatch({ sp, size: (sp.min + sp.max) / 2, rare: false }); }, id);
            await page.waitForFunction(() => __dbg.DIO.on, null, { timeout: 15000 }).catch(() => {});
            await sleep(400);
            const a = await P(() => window.__dbg.d6Audit1230 ? __dbg.d6Audit1230() : { bad: ['d6Audit1230 없음'] });
            if (a.k !== undefined && a.k !== k) a.bad.push(`장소 ${a.k} (기대 ${k})`);
            if (a.bad.length) bad5.push(`${k} ${vp.width}: ${a.bad.join(', ')}`); else seen5.push(k + vp.width);
            if (SHOTS && vp.width === 800) await page.screenshot({ path: path.join(SHOTS, `d6-catch-${k}.jpg`), type: 'jpeg', quality: 55 }).catch(() => {});
            await P(() => document.querySelector('#bFree').click()); await sleep(300); await closeAll();
          } catch (e) { bad5.push(`${k} ${vp.width}: ${e.message.split('\n')[0]}`); }
        }
        await page.setViewportSize({ width: 1280, height: 720 });
        for (const [k, id] of Object.entries(IDS)) {
          const e0 = errs.length;
          const r = await P(({ k, id }) => { const reg = { field: 'korea', water: 'korea' }[k] || k; document.querySelector('#bDex').click(); document.querySelector(`#dTabs [data-r="${reg}"]`)?.click(); const c = document.querySelector(`#dGrid .dc[data-s="${id}"]`); if (!c) return 'no cell'; c.click();
            const dd = document.querySelector('#dd'), pl = document.querySelector('#ddPlace'); let out = dd.classList.contains('on') ? (pl && pl.textContent.trim() ? 'ok' : '장소 없음') : '안 열림'; if (out === 'ok' && k === 'under' && !document.querySelector('#ddRow').textContent.includes('땅 파기')) out = '잡는 도구 틀림'; dd.classList.remove('on'); document.querySelector('#dex').classList.remove('on'); return out; }, { k, id }).catch(e => e.message.split('\n')[0]);
          const e = errDelta(errs, e0);
          if (r !== 'ok' || e.length) bad5.push(`도감 ${k}: ${r}${e.length ? ' / ' + e[0].slice(0, 120) : ''}`); else seen5.push('dd-' + k);
        }
        const cele = await P(() => { __dbg.toast('🏆 업적 달성! 첫 잠수 · 메뉴 → 업적에서 보상 받기', 3); const a = document.querySelector('#toast').classList.contains('cele'); __dbg.toast('보통 알림', 1); const b = document.querySelector('#toast').classList.contains('cele'); return a && !b; });
        if (!cele) bad5.push('업적 축하 알림 모양 없음'); else seen5.push('cele');
        const e = errDelta(errs, 0);
        if (e.length) bad5.push(`오류 ${e.slice(0, 2).join(' / ')}`);
      } catch (e) { bad5.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('연출 일관성: 장소 6곳 잡았다 카드 배경·장소 표시, 도감 장소 탭 6개, 업적 축하 알림', !bad5.length && seen5.length >= 19, bad5.length ? bad5.slice(0, 6).join(' / ') : JSON.stringify({ 검사: seen5.length }));
    }

    // ---------- 1-6) 물가 시야·빌린 모델 (v1.24, D3·#5): 웅덩이 한가운데 수면에서 물풀 그림이 화면을 덮지 않고, 잡았다 카드에 다른 동물 모양 절차 모델이 안 보임 ----------
    {
      const bad6 = [], got6 = {};
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await page.route('**/art/**', async r => { const u = r.request().url(); if (/\/sp\/strider\./.test(u)) await sleep(4000); await r.continue(); }); // 그림이 늦게 오는 폰 흉내
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v10.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        await P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        // (가) 수면 시야: 웅덩이마다 한가운데로 가서 떠 있을 때 카메라 바로 앞 서 있는 그림이 없는지
        const pools = await P(() => __dbg.DP.pools.length);
        for (let i = 0; i < Math.min(pools, 3); i++) {
          await P(i => { const p = __dbg.DP.pools[i]; const Pl = __dbg.player; Pl.x = p.x; Pl.z = p.z; }, i);
          const on = await page.waitForFunction(() => __dbg.SW.on === true, null, { timeout: 20000 }).then(() => true).catch(() => false);
          await sleep(700); await P(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
          const near = await P(() => window.__dbg.nearAudit1240 ? __dbg.nearAudit1240() : null);
          got6['pool' + i] = { on, near: near && near.length, hid: await P(() => window.__dbg.V1240 ? __dbg.V1240.n : null) };
          if (!on) bad6.push(`웅덩이 ${i}: 물에 안 뛸`); else if (!near) bad6.push('nearAudit1240 없음'); else if (near.length) bad6.push(`웅덩이 ${i}: 카메라 앞 그림 ${near.length}개 (${JSON.stringify(near[0])})`);
          if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `pool-surface-${i}.jpg`), type: 'jpeg', quality: 55 }).catch(() => {});
        }
        // (나) 잡았다 카드: 그림이 오기 전에는 자리 표시만, 오면 3D 카드
        await P(() => { const sp = __dbg.SPI.strider; __dbg.openCatch({ sp, size: (sp.min + sp.max) / 2, rare: false }); });
        await sleep(300);
        const s0 = await P(() => window.__dbg.pvState1240 ? __dbg.pvState1240() : { model: !!(window.__dbg.pvModel ?? true), wait: false });
        await page.waitForFunction(() => __dbg.DIO.on, null, { timeout: 20000 }).catch(() => {});
        await sleep(300);
        const s1 = await P(() => window.__dbg.pvState1240 ? __dbg.pvState1240() : null);
        got6.card = { before: s0, after: s1 };
        if (s0.model) bad6.push('그림 오기 전 절차 모델이 보임');
        if (!s0.wait && !s0.dio) bad6.push('그림 오기 전 자리 표시 없음');
        if (!s1 || !s1.dio || s1.wait) bad6.push('그림이 온 뒤 3D 카드로 안 바뀜 ' + JSON.stringify(s1));
        await P(() => document.querySelector('#bFree').click()); await sleep(300);
        // (다) 도감 그림을 못 읽을 때 대신 보여 주는 그림이 절차 모델 사진이 아닌지
        const th = await P(() => ['strider', 'waterbug', 'diving'].map(id => String(window.__th(id)).slice(0, 40)));
        got6.thumb = th;
        if (th.some(u => u.startsWith('data:'))) bad6.push('도감 대체 그림이 절차 모델: ' + th.join(', '));
        const e = errDelta(errs, 0);
        if (e.length) bad6.push(`오류 ${e.slice(0, 2).join(' / ')}`);
      } catch (e) { bad6.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('물가 시야·빌린 모델: 웅덩이 수면 앞 그림 없음, 잡았다 카드 절차 모델 없음, 도감 대체 그림', !bad6.length, bad6.length ? bad6.slice(0, 5).join(' / ') : JSON.stringify(got6).slice(0, 300));
    }

    // ---------- 1-6b) 물속 화면 (v1.28, D3): 잠수하면 세상에 고정된 3D 빛기둥·떠다니는 알갱이가 보이고(화면에 붙은 줄무늬는 꺼짐), 얕은 곳엔 빛기둥 없음, 물 위로 오면 모두 꺼짐 ----------
    {
      const badU = [], gotU = {};
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v10.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        await P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.setNight && __dbg.setNight(false); });
        const audit = () => P(() => window.__dbg.uwAudit1280 ? __dbg.uwAudit1280() : null);
        await P(() => { const p = __dbg.DP.pools[0]; const Pl = __dbg.player; Pl.x = p.x; Pl.z = p.z; Pl.pitch = -0.1; __dbg.SEA.cool = 180; __dbg.setWx('clear'); });
        await page.waitForFunction(() => __dbg.SW.on === true, null, { timeout: 20000 });
        // 느린 PC(CI 소프트웨어 WebGL)에서는 늦게 뜨는 창이 게임을 멈춰 잠수가 안 될 수 있어요: 창을 닫으면서 ⬇️ 버튼을 누른 상태로 두고 기다려요(최대 60초)
        const closeOv = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.SW.dn = true; __dbg.SW.up = false; return __dbg.SW.under === true; });
        let dove = false; const endD = Date.now() + 60000;
        while (Date.now() < endD) { if (await closeOv()) { dove = true; break; } await sleep(400); }
        await sleep(1200); await P(() => { __dbg.SW.dn = false; }); await sleep(2500);
        if (dove) await page.waitForFunction(() => __dbg.uwAudit1280().rays >= 3, null, {timeout:10000, polling:150}).catch(()=>{});
        const a1 = await audit(); gotU.under = a1;
        if (!dove) badU.push('잠수가 안 됨');
        else if (!a1) badU.push('uwAudit1280 없음 (3D 물속 화면 없음)');
        else {
          if (a1.rays < 3) badU.push(`물속 빛기둥 ${a1.rays}개 (3개 이상이어야 함)`);
          if (!a1.pts || a1.ptsOp < 0.2) badU.push('물속 알갱이가 안 보임');
          if (a1.cssRays !== 'none') badU.push('화면에 붙은 줄무늬 빛줄기가 그대로 보임');
          if (a1.shallow) badU.push(`얕은 곳에 빛기둥 ${a1.shallow}개`);
          // 고개를 돌려도 빛기둥은 세상 같은 자리에 있어야 해요
          await P(() => { __dbg.player.yaw += 1.4; }); await sleep(400);
          const a2 = await audit(); gotU.turned = a2 && a2.pos.slice(0, 3);
          const same = a2 && a1.pos.filter(p => a2.pos.some(q => Math.abs(q[0] - p[0]) < 0.6 && Math.abs(q[1] - p[1]) < 0.01)).length;
          if (!a2 || same < Math.min(2, a1.pos.length)) badU.push('고개를 돌리니 빛기둥이 따라 움직임');
          if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'underwater-1280.jpg'), type: 'jpeg', quality: 55 }).catch(() => {});
        }
        // 밤에는 약해져요
        await P(() => __dbg.setNight && __dbg.setNight(true));
        if (a1) await page.waitForFunction(l => __dbg.UW1280.lvl < l * 0.5, a1.lvl, { timeout: 30000 }).catch(() => {});
        const an = await audit(); gotU.night = an && an.lvl;
        if (an && a1 && !(an.lvl < a1.lvl * 0.5)) badU.push(`밤인데 빛기둥이 안 약해짐 (${a1.lvl} → ${an.lvl})`);
        await P(() => __dbg.setNight && __dbg.setNight(false));
        // 물 위로 올라오면 모두 꺼져요
        await P(() => { __dbg.SW.up = true; });
        await page.waitForFunction(() => __dbg.SW.under === false, null, { timeout: 40000 }).catch(() => {});
        await P(() => { __dbg.SW.up = false; }); await sleep(600);
        const a3 = await audit(); gotU.surface = a3 && { on: a3.on, rays: a3.rays, pts: a3.pts };
        if (a3 && (a3.on || a3.rays || a3.pts)) badU.push('물 위인데 물속 빛기둥·알갱이가 남음');
        const e = errDelta(errs, 0);
        if (e.length) badU.push(`오류 ${e.slice(0, 2).join(' / ')}`);
      } catch (e) { badU.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('물속 화면: 세상에 고정된 빛기둥·알갱이, 얕은 곳 없음, 밤에 약해짐, 물 위에서 꺼짐', !badU.length, badU.length ? badU.slice(0, 5).join(' / ') : JSON.stringify(gotU).slice(0, 300));
    }

    // ---------- 1-6c) 밸런스 1단계 (v1.29, C3): 오래 못 만난 아주 희귀·전설 친구 보정, 기기 안 놀이 통계(나타남·잡음·노림·코인), 설정 창·문제 알리기 ----------
    {
      const badB = [], gotB = {};
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v10.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        await P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); __dbg.setNight && __dbg.setNight(false); });
        if (!(await P(() => !!window.__dbg.BAL1290))) throw new Error('BAL1290 없음 (밸런스 보정 없음)');
        await P(() => __dbg.travel('korea')); await page.waitForFunction(() => __dbg.REG && __dbg.REG.id === 'korea' && __dbg.creaturesNow.length > 5, null, { timeout: 40000 }).catch(() => {}); await sleep(1500);
        // 1) 계산: 전설(30초 판 2%) 평균 25분 → 15분 이하, 운 나쁜 10% 57분 → 30분 이하. 보정을 끄면(a=0) 그대로
        gotB.ex = await P(() => ({ off: __dbg.bal1290Expect(0.02, 0), on: __dbg.bal1290Expect(0.02), vr: __dbg.bal1290Expect(0.08) }));
        if (!(gotB.ex.off.mean > 24 && gotB.ex.off.p90 > 50)) badB.push('보정 끈 계산이 이상함 ' + JSON.stringify(gotB.ex.off));
        if (!(gotB.ex.on.mean <= 15 && gotB.ex.on.p90 <= 30)) badB.push('전설 기다림이 줄지 않음 ' + JSON.stringify(gotB.ex.on));
        // 2) 실제 판: 반달가슴곰(한국·전설)이 판에서 못 나오면 기다린 판 수가 늘고, 확률이 올라가고, 나타나면 처음으로
        gotB.live = await P(() => {
          const d = __dbg, sp = d.SPI.bear, r = {};
          if (d.REG.id !== 'korea') return { skip: d.REG.id };
          for (const c of [...d.creaturesNow]) if (c.sp === sp) d.removeCreature ? d.removeCreature(c) : 0;
          const rnd = Math.random; d.BAL1290.miss.bear = 0;
          try { Math.random = () => 0.999; for (let i = 0; i < 3; i++) { sp._rt = 0; d.bal1290Pre(); } } finally { Math.random = rnd; }
          r.miss3 = d.BAL1290.miss.bear; r.extra = sp._extra;
          r.pe0 = d.bal1290Pe(0.02, 0); r.pe20 = d.bal1290Pe(0.02, 20); r.peCap = d.bal1290Pe(0.02, 9999);
          r.common = d.SPI.redfly._rt; // ★1은 손대지 않음(판 시각을 바꾸지 않음)
          return r;
        });
        const L = gotB.live;
        if (L.skip) badB.push('한국에서 시작하지 않음 ' + L.skip);
        else {
          if (L.miss3 !== 3 || L.extra !== false) badB.push(`못 나온 판 수가 안 늘어남 ${JSON.stringify(L)}`);
          if (!(Math.abs(L.pe20 - 0.04) < 1e-6 && L.pe0 === 0.02 && L.peCap === 0.5)) badB.push(`보정 확률이 이상함 ${JSON.stringify(L)}`);
        }
        // 나타나면 처음으로: 곰 자리 근처로 가서 판을 '나옴'으로 만들고 manage
        gotB.reset = await P(() => {
          const d = __dbg, sp = d.SPI.bear, sps = d.spotsFor(sp); if (!sps.length) return { spots: 0 };
          const s = sps[0], Pl = d.player; Pl.x = s.p.x + 25; Pl.z = s.p.z; const rnd = Math.random;
          d.BAL1290.miss.bear = 7;
          try { Math.random = () => 0.0001; sp._rt = 0; d.manage(false); } finally { Math.random = rnd; }
          return { spots: sps.length, has: d.creaturesNow.some(c => c.sp === sp), miss: d.BAL1290.miss.bear ?? 0, log: d.BAL1290.log.slice(-1)[0] };
        });
        if (gotB.reset.spots && gotB.reset.has && gotB.reset.miss !== 0) badB.push('나타났는데 기다린 판 수가 그대로 ' + JSON.stringify(gotB.reset));
        if (gotB.reset.spots && !gotB.reset.has) badB.push('판이 나옴인데 곰이 안 나타남 ' + JSON.stringify(gotB.reset));
        // 3) 놀이 통계: 코인 들어옴·씀, 잡은 친구, 나타난 친구
        gotB.st = await P(async () => {
          const d = __dbg; d.stat1290Tick(); const s0 = JSON.parse(JSON.stringify(d.STAT1290));
          d.addCur(25); d.stat1290Tick(); const s1 = JSON.parse(JSON.stringify(d.STAT1290));
          d.save.coins -= 10; d.stat1290Tick(); const s2 = JSON.parse(JSON.stringify(d.STAT1290));
          const c = d.creaturesNow.find(c => c.sp.mode !== 'beast' && c.sp.mode !== 'bird' && !c.rare && (c.sp.tier || 1) < 3 && !(c.sp.mode === 'swim' && (c.sp.tier || 1) === 2)); let got = null; // 희귀 색·★3 이상은 미니게임으로 가서 바로 안 잡힘(가끔 실패하던 원인). v1.114부터 ★2 물고기도 릴 감기
          if (c) { const t = Math.min(5, Math.max(1, c.sp.tier || 1)); d.gotIt(c, 'swing'); got = { t, before: s0.got[t], after: d.STAT1290.got[t], how: d.STAT1290.how.swing || 0 }; }
          return { cin: s1.coinIn - s0.coinIn, cout: s2.coinOut - s1.coinOut, seen: s0.seen.reduce((a, b) => a + b, 0), got };
        });
        const S = gotB.st;
        if (S.cin !== 25) badB.push('코인 들어옴이 안 셈 ' + S.cin);
        if (S.cout !== 10) badB.push('코인 씀이 안 셈 ' + S.cout);
        if (!(S.seen > 0)) badB.push('나타난 친구를 안 셈');
        if (!S.got || S.got.after !== S.got.before + 1 || !S.got.how) badB.push('잡은 친구를 안 셈 ' + JSON.stringify(S.got));
        await sleep(2500);
        await P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bFree')?.click(); });
        await sleep(800);
        // 4) 화면: 설정 → 📈 통계 버튼, 창 표 5줄, 복사 글, 문제 알리기 한 줄, 기기에 저장(게임 기록과 따로)
        gotB.ui = await P(() => {
          const b = document.getElementById('bStat1290'); if (!b) return { btn: false };
          b.click(); const o = document.getElementById('statO'), rows = o ? o.querySelectorAll('.st1290T tbody tr').length : 0;
          const vis = !!o && o.classList.contains('on') && o.offsetWidth > 0;
          const bh = document.getElementById('statCopy')?.offsetHeight || 0;
          const txt = __dbg.stat1290Text(), bug = (window.__dbg.bugText ? __dbg.bugText() : '');
          __dbg.stat1290Save(); const ls = localStorage.getItem('summer-catch-stats') || '';
          const sv = localStorage.getItem('summer-catch-v1') || '';
          o && o.classList.remove('on');
          return { btn: true, vis, rows, bh, txt: txt.split('\n')[0], bugHas: /놀이 통계:/.test(bug), ls: ls.length, saveHasStats: /coinIn/.test(sv) };
        });
        const U = gotB.ui;
        if (!U.btn) badB.push('설정에 📈 통계 버튼 없음');
        else {
          if (!U.vis || U.rows !== 5) badB.push(`통계 창이 안 열리거나 표가 5줄이 아님 ${JSON.stringify(U)}`);
          if (U.bh < 47.5) badB.push('복사 버튼이 48dp보다 작음 ' + U.bh);
          if (!/놀이 통계/.test(U.txt)) badB.push('복사 글 머리말 없음');
          if (!U.bugHas) badB.push('문제 알리기에 놀이 통계 줄 없음');
          if (!(U.ls > 50)) badB.push('놀이 통계가 기기에 저장되지 않음');
          if (U.saveHasStats) badB.push('놀이 통계가 게임 기록에 섞임');
        }
        const e = errDelta(errs, 0);
        if (e.length) badB.push(`오류 ${e.slice(0, 2).join(' / ')}`);
      } catch (e) { badB.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('밸런스 1단계: 오래 못 만난 친구 보정·놀이 통계(나타남·잡음·코인)·설정 창', !badB.length, badB.length ? badB.slice(0, 5).join(' / ') : JSON.stringify({ ex: gotB.ex.on, live: gotB.live, reset: gotB.reset, st: gotB.st, ui: gotB.ui }).slice(0, 360));
    }

    // ---------- 1-6d) 다음 목표 길잡이 (v1.30, C1): 미션 창 맨 위 '다음 목표' 3줄(업적·모으는 물건·새 친구/반짝이), 가기 버튼, 저장 그대로 ----------
    {
      const badG = [], gotG = {};
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v10.json'), 'utf8') });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await closeAll();
        if (!(await P(() => !!(window.__dbg.goal1300 && window.__dbg.prog1300)))) throw new Error('goal1300 없음 (길잡이 없음)');
        await P(() => __dbg.travel('korea')); await page.waitForFunction(() => __dbg.REG && __dbg.REG.id === 'korea', null, { timeout: 40000 }).catch(() => {}); await sleep(1200); await closeAll();
        const snap = () => P(() => { const s = __dbg.save; return JSON.stringify({ c: s.coins, d: s.dust, dex: Object.keys(s.dex).length, pets: s.pets.length, ach: Object.keys(s.ach || {}).length, gear: s.gear, up: s.up, furn: s.furn }); });
        const before = await snap();
        const open = async () => { await closeAll(); await page.click('#bQuest'); await page.waitForFunction(() => !!document.querySelector('#quest.on #g1300'), null, { timeout: 8000 }); await sleep(300); };
        await open();
        gotG.ui = await P(() => { const g = document.querySelector('#g1300'), qb = document.querySelector('#qBody'), rows = [...g.querySelectorAll('.g1300')];
          return { first: qb.firstElementChild && qb.firstElementChild.id, n: rows.length, kinds: rows.map(r => [...r.classList].find(c => c.startsWith('g1300-'))), small: [...g.querySelectorAll('button')].filter(b => b.offsetHeight < 48 || b.offsetWidth < 48).length,
            ov: qb.scrollWidth - qb.clientWidth, txt: rows.map(r => r.innerText.split('\n')[0]) }; });
        if (gotG.ui.first !== 'g1300') badG.push('길잡이가 미션 창 맨 위가 아님: ' + gotG.ui.first);
        if (gotG.ui.n < 3) badG.push('목표 줄이 3개보다 적음: ' + gotG.ui.n);
        if (gotG.ui.small) badG.push('48dp보다 작은 버튼 ' + gotG.ui.small);
        if (gotG.ui.ov > 1) badG.push('가로로 넘침 ' + gotG.ui.ov);
        // 모으는 물건 = 아직 안 산 것 중 가장 싼 것, 가기 버튼으로 그 상점 탭이 열림
        gotG.buy = await P(() => { const b = __dbg.goal1300.buy(), all = b.map(x => x.c), row = document.querySelector('#g1300 .g1300-buy'); return { n: b.length, first: b[0] && b[0].n, go: b[0] && b[0].go, sorted: all.every((c, i) => !i || all[i - 1] <= c), shown: row ? row.innerText.includes(b[0].n) : false }; });
        if (!gotG.buy.n || !gotG.buy.sorted || !gotG.buy.shown) badG.push('모으는 물건 줄이 이상함 ' + JSON.stringify(gotG.buy));
        gotG.go = await P(() => { document.querySelector('#g1300 .g1300-buy button').click(); return { shop: document.querySelector('#shop').classList.contains('on'), tab: (document.querySelector('#sTabs button.on') || {}).dataset?.t, quest: document.querySelector('#quest').classList.contains('on') }; });
        if (!gotG.go.shop || gotG.go.quest || ('shop:' + gotG.go.tab) !== gotG.buy.go) badG.push('사러 가기 → 상점 탭이 안 열림 ' + JSON.stringify(gotG.go) + ' 기대 ' + gotG.buy.go);
        await open();
        gotG.ach = await P(() => { const r = document.querySelector('#g1300 .g1300-claim, #g1300 .g1300-ach'); if (!r) return { none: true }; r.querySelector('button').click(); return { ach: document.querySelector('#achO').classList.contains('on') }; });
        if (!gotG.ach.ach) badG.push('업적 줄 → 업적 창이 안 열림 ' + JSON.stringify(gotG.ach));
        await open();
        gotG.dex = await P(() => { const r = document.querySelector('#g1300 .g1300-dex'); if (!r) return { none: true }; const t = r.innerText; r.querySelector('button').click(); return { t: t.split('\n')[0], dex: document.querySelector('#dex').classList.contains('on') }; });
        if (!gotG.dex.dex || !/새 친구 찾기/.test(gotG.dex.t || '')) badG.push('새 친구 줄 → 도감이 안 열림 ' + JSON.stringify(gotG.dex));
        const after = await snap();
        if (before !== after) badG.push('길잡이를 열고 눌렀는데 기록이 바뀜');
        // 현실 도감을 다 모으면 반짝이 색 친구 진행
        await P(() => { const s = __dbg.save; for (const sp of __dbg.SPECIES) if (!s.dex[sp.id]) s.dex[sp.id] = { n: 1, best: 1, rare: false }; });
        await open();
        gotG.shiny = await P(() => { const r = document.querySelector('#g1300 .g1300-dex'); return r ? r.innerText.split('\n')[0] : ''; });
        if (!/반짝이 색 친구 \d+\/\d+/.test(gotG.shiny)) badG.push('도감을 다 모았는데 반짝이 진행이 없음: ' + gotG.shiny);
        // v1.32 반짝이 도감: 길잡이 반짝이 버튼 → 도감 '✨ 반짝이' 탭, 15종 카드(못 만난 건 그림자), 진행·보상 칸, 자세히 보기, 업적 5종·전체
        {
          const badS = [];
          try {
            if (!(await P(() => !!window.__dbg.SH1320))) throw new Error('SH1320 없음 (반짝이 도감 없음)');
            const snapS = await snap();
            gotG.sh = await P(() => { const r = document.querySelector('#g1300 .g1300-dex'); r.querySelector('button').click(); const tab = document.querySelector('#dTabs button.on');
              const cards = [...document.querySelectorAll('#dGrid .dc[data-sh]')]; const tb = document.querySelector('#dTabs [data-r="shiny"]');
              return { dex: document.querySelector('#dex').classList.contains('on'), tab: tab && tab.dataset.r, n: cards.length, N: __dbg.SH1320.length, sil: cards.filter(c => c.querySelector('img.sil')).length,
                got: __dbg.shinyDex1320(), head: (document.querySelector('.shHead') || {}).innerText || '', ms: document.querySelectorAll('.shMs span').length, tabH: tb ? tb.offsetHeight : 0,
                ov: document.querySelector('#dGrid').scrollWidth - document.querySelector('#dGrid').clientWidth }; });
            if (!gotG.sh.dex || gotG.sh.tab !== 'shiny') badS.push('반짝이 버튼 → 반짝이 탭이 안 열림 ' + JSON.stringify(gotG.sh));
            if (gotG.sh.N < 15 || gotG.sh.n !== gotG.sh.N) badS.push('반짝이 카드 수가 다름 ' + gotG.sh.n + '/' + gotG.sh.N);
            if (gotG.sh.sil !== gotG.sh.N - gotG.sh.got) badS.push('못 만난 반짝이 그림자 수가 다름 ' + gotG.sh.sil + ' 기대 ' + (gotG.sh.N - gotG.sh.got));
            if (gotG.sh.ms !== 4 || !new RegExp(gotG.sh.got + '/' + gotG.sh.N).test(gotG.sh.head)) badS.push('진행·보상 칸이 이상함 ' + gotG.sh.head.slice(0, 60) + ' ms ' + gotG.sh.ms);
            if (gotG.sh.tabH < 48) badS.push('반짝이 탭 버튼이 48dp보다 작음 ' + gotG.sh.tabH);
            if (gotG.sh.ov > 1) badS.push('반짝이 도감이 가로로 넘침 ' + gotG.sh.ov);
            // 반짝이 6종을 모은 기록으로: 진행 6/N, 5종 업적 달성 값, 카드 자세히 보기(원래 색과 비교)
            gotG.sh2 = await P(() => { const s = __dbg.save; __dbg.SH1320.forEach((sp, i) => { s.dex[sp.id].rare = i < 6; }); __dbg.renderShinyDex1320();
              const a5 = __dbg.ACH.find(a => a.id === 'rare5'), aa = __dbg.ACH.find(a => a.id === 'rareall'); const c = document.querySelector('#dGrid .dc.has[data-sh]'); c.click();
              return { got: __dbg.shinyDex1320(), head: document.querySelector('.shHead').innerText.split('\n')[0], ok5: !!a5 && a5.f() >= a5.g, okAll: !!aa && aa.f() < aa.g && aa.ti === '무지개 도감 박사',
                dd: document.querySelector('#dd').classList.contains('on'), name: document.querySelector('#ddName').textContent, cmp: document.querySelectorAll('#ddCmp1320.on img').length }; });
            if (gotG.sh2.got !== 6 || !/6\/\d+/.test(gotG.sh2.head)) badS.push('반짝이 6종 진행이 안 보임 ' + JSON.stringify(gotG.sh2));
            if (!gotG.sh2.ok5 || !gotG.sh2.okAll) badS.push('반짝이 업적(5종·전체)이 이상함 ' + JSON.stringify(gotG.sh2));
            if (!gotG.sh2.dd || !/^✨ /.test(gotG.sh2.name) || /\?\?\?/.test(gotG.sh2.name) || gotG.sh2.cmp !== 2) badS.push('반짝이 자세히 보기가 이상함 ' + JSON.stringify(gotG.sh2));
            // 다른 지역 탭으로 돌아가 일반 카드를 누르면 비교 칸이 숨고 원래 자세히 보기
            gotG.sh3 = await P(() => { document.querySelector('#dd').classList.remove('on'); document.querySelector('#dTabs [data-r="korea"]').click(); const c = document.querySelector('#dGrid .dc[data-s]'); c.click();
              return { tab: (document.querySelector('#dTabs button.on') || {}).dataset?.r, dd: document.querySelector('#dd').classList.contains('on'), cmp: document.querySelectorAll('#ddCmp1320.on').length, sh: !!document.querySelector('#dTabs [data-r="shiny"]') }; });
            if (gotG.sh3.tab !== 'korea' || !gotG.sh3.dd || gotG.sh3.cmp || !gotG.sh3.sh) badS.push('반짝이 탭 뒤 일반 도감이 이상함 ' + JSON.stringify(gotG.sh3));
            if (errs.length) badS.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
            void snapS;
          } catch (e) { badS.push(e.message.split('\n')[0]); }
          // v1.32 폰 가로(800×360) 힘겨루기·릴 감기 미니게임: '지금!/감기!' 버튼이 화면 안에 다 보이고 48dp 이상 (고치기 전: 아래로 16~36px 잘림)
          {
            const badM = []; let mgR = null;
            try {
              await P(() => { document.querySelector('#dd').classList.remove('on'); document.querySelector('#dex').classList.remove('on'); });
              mgR = await P(() => { const out = {}; for (const how of ['swing', 'scoop']) { const c = __dbg.crs().find(c => !c.gone && (how === 'scoop' ? c.sp.mode === 'swim' : c.sp.mode !== 'swim')) || __dbg.crs()[0];
                __dbg.MG.on = false; __dbg.startMG(c, how); const b = document.querySelector('#mgTap').getBoundingClientRect(), cd = document.querySelector('#mg .card').getBoundingClientRect();
                out[how] = { top: Math.round(b.top), bottom: Math.round(b.bottom), h: Math.round(b.height), card: Math.round(cd.bottom), vh: innerHeight };
                __dbg.MG.on = false; document.querySelector('#mg').classList.remove('on'); } return out; });
              for (const k of ['swing', 'scoop']) { const r = mgR[k]; if (r.top < 0 || r.bottom > r.vh || r.h < 48 || r.card > r.vh) badM.push(k + ' 버튼이 잘림 ' + JSON.stringify(r)); }
            } catch (e) { badM.push(e.message.split('\n')[0]); }
            check('미니게임 800×360: 힘겨루기·릴 감기 버튼이 화면 안·48dp', !badM.length, badM.length ? badM.join(' / ') : JSON.stringify(mgR));
          }
          check('반짝이 도감: 길잡이 → ✨ 반짝이 탭·카드·그림자·진행과 보상 칸·자세히 보기·업적 5종/전체', !badS.length, badS.length ? badS.slice(0, 4).join(' / ') : JSON.stringify({ n: gotG.sh.n, sil: gotG.sh.sil, head: gotG.sh2.head, name: gotG.sh2.name }).slice(0, 300));
        }
        // 진행 데이터 내보내기(test/progress.mjs용)
        gotG.prog = await P(() => { const d = __dbg.prog1300(); return { sp: d.sp.length, ach: d.ach.length, ups: d.ups.length, veh: d.veh.length }; });
        if (!(gotG.prog.sp > 100 && gotG.prog.ach > 50 && gotG.prog.ups >= 4 && gotG.prog.veh >= 6)) badG.push('prog1300 데이터가 이상함 ' + JSON.stringify(gotG.prog));
        if (errs.length) badG.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
      } catch (e) { badG.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('다음 목표 길잡이: 미션 창 맨 위·가장 가까운 업적·모으는 물건·새 친구/반짝이·가기 버튼·기록 그대로', !badG.length, badG.length ? badG.slice(0, 5).join(' / ') : JSON.stringify({ kinds: gotG.ui.kinds, buy: gotG.buy.first, tab: gotG.go.tab, shiny: gotG.shiny, prog: gotG.prog }).slice(0, 360));
    }

    // ---------- 1-7) 보호자 확인·온라인 안전 (v1.25, S4·#10): 새 설치는 온라인 기능 꺼짐, 보호자 확인 뒤 켜짐, 설정에서 끄기, 예전 사용자는 그대로, 글 거르기 ----------
    {
      const bad7 = [], got7 = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v10.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        got7.fresh = await P(() => ({ on: __dbg.guardOn(), online: __dbg.feedOnline() }));
        if (got7.fresh.on) bad7.push('새 설치인데 온라인 기능이 켜져 있음');
        await P(() => __dbg.openFeed()); await sleep(600);
        got7.feed = await P(() => ({ lock: !!document.querySelector('#profBar .lock1250'), roomBtn: !!document.querySelector('#bRoomNew') }));
        if (!got7.feed.lock || got7.feed.roomBtn) bad7.push('꺼져 있을 때 친구 방 만들기가 보임');
        await page.click('#bGuardFeed'); await sleep(300);
        if (!(await P(() => document.querySelector('#guardO').classList.contains('on')))) bad7.push('보호자 확인 창이 안 열림');
        const sz = await P(() => [...document.querySelectorAll('#guardO button,#guardO input')].filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect(); return [e.id, Math.round(Math.min(r.width, r.height)), Math.round(r.bottom)]; }));
        for (const [id, m, bt] of sz) { if (m < 47) bad7.push(`${id} 작음 ${m}px`); if (bt > 360) bad7.push(`${id} 화면 밖 ${bt}`); }
        await page.fill('#gYear', '2017'); await page.fill('#gAns', '1'); await page.click('#bGuardOk'); await sleep(200);
        if (await P(() => __dbg.guardOn())) bad7.push('아이 나이·틀린 답으로 켜짐');
        const ans = await P(() => __dbg.G1250.q.ans);
        await page.fill('#gYear', '1984'); await page.fill('#gAns', String(ans)); await page.click('#bGuardOk'); await sleep(500);
        got7.after = await P(() => ({ on: __dbg.guardOn(), roomBtn: !!document.querySelector('#bRoomNew') }));
        if (!got7.after.on || !got7.after.roomBtn) bad7.push('맞게 답해도 안 켜짐');
        await page.click('#bRoomNew'); await sleep(800);
        got7.room = await P(() => ({ online: __dbg.feedOnline(), safe: !!document.querySelector('#profBar .safe1250') }));
        if (!got7.room.online || !got7.room.safe) bad7.push('친구 방 연결·안전 안내 없음');
        await P(() => { document.querySelector('#feed').classList.remove('on'); document.querySelector('#settings').classList.add('on'); });
        await page.click('#on1250 button[data-v="0"]'); await sleep(300);
        got7.off = await P(() => ({ on: __dbg.guardOn(), online: __dbg.feedOnline(), room: !!localStorage.getItem('summer-catch-room') }));
        if (got7.off.on || got7.off.online || !got7.off.room) bad7.push('설정에서 끄기 실패 또는 방 코드가 지워짐 ' + JSON.stringify(got7.off));
        if (await P(async () => await __dbg.lbSync()) !== false) bad7.push('꺼져 있는데 랭킹을 보냄');
        got7.txt = await P(() => ['우리집 010-1234-5678', 'a.b@naver.com 연락', '병 신', '새끼 고양이'].map(s => __dbg.safeText1250(s).t));
        if (/\d{4}/.test(got7.txt[0]) || /@/.test(got7.txt[1]) || /병/.test(got7.txt[2]) || got7.txt[3] !== '새끼 고양이') bad7.push('글 거르기: ' + got7.txt.join(' | '));
        const e = errDelta(errs, 0).filter(x => !/ERR_FAILED/.test(x));
        if (e.length) bad7.push(`오류 ${e.slice(0, 2).join(' / ')}`);
        // 예전부터 친구 방·랭킹을 쓰던 기기는 켜진 채로
        await bootWith(page, url, { 'summer-catch-v1': fx, 'summer-catch-room': 'ABCD23' });
        const s2 = JSON.parse(fx); s2.lb = { on: true, name: '테스트' };
        got7.oldRoom = await P(() => __dbg.guardOn());
        await bootWith(page, url, { 'summer-catch-v1': JSON.stringify(s2) });
        got7.oldLb = await P(() => __dbg.guardOn());
        if (!got7.oldRoom || !got7.oldLb) bad7.push('예전 사용자인데 꺼짐');
      } catch (e) { bad7.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('보호자 확인·온라인 안전: 새 설치 꺼짐, 확인 뒤 켜짐, 설정 끄기, 예전 사용자 유지, 글 거르기', !bad7.length, bad7.length ? bad7.slice(0, 5).join(' / ') : JSON.stringify(got7).slice(0, 300));
    }

    // ---------- 1-8) 진짜 계절 친구 (v1.26, C2): 달에 따라 제철 친구·계절 날씨, 처음 잡으면 칸 채움, 미션 보상·도장, 도감 표시, 설정 끄기 ----------
    {
      const bad8 = [], got8 = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v11.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        await P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await P(() => __dbg.travel('korea')); await sleep(4000);
        got8.mig = await P(() => { const o = JSON.parse(localStorage.getItem('summer-catch-v1')); return { v: o.v, ssn: !!o.ssn && typeof o.ssn.got === 'object' }; });
        if (!got8.mig.ssn) bad8.push('save.ssn 칸이 안 생김');
        await P(() => __dbg.setWx('clear')); // 비가 오면 계절 날씨는 쉬어요(날씨는 무작위라 맑게 고정)
        const seasons = [];
        // 계절 날씨는 화면 한 장면이 그려질 때 바뀌어요. 느린 PC(CI 소프트웨어 WebGL)를 위해 바뀔 때까지 기다려요
        for (const [m, k] of [[4, 'petal'], [7, null], [10, 'leaf'], [1, 'snow']]) {
          await P(m => __dbg.ssnSet(m), m);
          // 날짜가 바뀌면 출석 창 같은 창이 늦게 떠서 게임이 멈춰요. 기다리는 동안 열린 창을 닫아요
          await page.waitForFunction(k => { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); const f = __dbg.sfx126(); return k ? f.kind === k && f.vis : !f.vis; }, k, { timeout: 30000, polling: 300 }).catch(() => {});
          seasons.push(await P(() => ({ i: __dbg.ssnIdx(), k: __dbg.ssnKey(), fx: __dbg.sfx126(), wx: __dbg.WX.id })));
        }
        got8.seasons = seasons.map(x => x.i + ':' + x.fx.kind + (x.fx.vis ? '+' : '-'));
        await P(() => __dbg.setWx('rain'));
        await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); return !__dbg.sfx126().vis; }, null, { timeout: 30000, polling: 300 }).catch(() => {});
        got8.rain = await P(() => __dbg.sfx126().vis);
        if (got8.rain) bad8.push('비 올 때도 계절 날씨가 보임');
        await P(() => __dbg.setWx('clear'));
        if (seasons.map(x => x.i).join() !== '0,1,2,3') bad8.push('달→계절 계산 틀림 ' + got8.seasons);
        if (!seasons[0].fx.vis || seasons[1].fx.vis || !seasons[2].fx.vis) bad8.push('계절 날씨 표시 틀림 ' + got8.seasons + ' 날씨 ' + seasons[0].wx);
        if (!/^\d{4}-winter$/.test(seasons[3].k) || +seasons[3].k.slice(0, 4) !== new Date().getFullYear() - 1) bad8.push('1월 겨울 열쇠가 지난해가 아님 ' + seasons[3].k);
        await P(() => __dbg.ssnSet(12));
        got8.hit = await P(() => ['boar', 'otter', 'redfly', 'herc'].map(id => __dbg.ssnHit(__dbg.SPI[id])).join());
        if (got8.hit !== 'true,true,false,false') bad8.push('제철 판단 틀림 ' + got8.hit);
        for (const id of ['boar', 'gorani', 'medaka', 'boar']) { await P(id => { const sp = __dbg.SPI[id]; __dbg.ssnCatch({ sp, size: (sp.min + sp.max) / 2, rare: false }); }, id); await sleep(300); await P(() => { const b = document.querySelector('#bFree'); b && b.click(); }); await sleep(200); }
        got8.n = await P(() => __dbg.ssnN());
        if (got8.n !== 3) bad8.push('같은 친구를 두 번 세거나 못 셈 n=' + got8.n);
        // 느린 PC(CI)에서는 잡았다 카드·연출이 늦게 닫혀서, 창이 다 닫힐 때까지 기다렸다가 미션 창을 열어요
        await page.waitForFunction(() => { const c = document.querySelector('#catch'); if (c && c.classList.contains('on')) { const b = document.querySelector('#bFree'); if (b) b.click(); return false; }
          document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'quest') o.classList.remove('on'); });
          const q = document.querySelector('#quest'); if (!q.classList.contains('on')) document.querySelector('#bQuest').click(); return q.classList.contains('on') && !!document.querySelector('#qBody .ssn126'); }, null, { timeout: 45000, polling: 500 }).catch(() => {});
        got8.q = await P(() => ({ box: !!document.querySelector('#qBody .ssn126'), chips: document.querySelectorAll('#qBody .ssn126 .ch').length, ok: [...document.querySelectorAll('#qBody button[data-ssn]')].map(b => b.disabled ? 0 : 1).join('') }));
        if (!got8.q.box || got8.q.chips !== 6 || got8.q.ok !== '100') bad8.push('미션 창 계절 카드 ' + JSON.stringify(got8.q));
        const c0 = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).coins);
        await page.click('#qBody button[data-ssn="0"]'); await sleep(300);
        await P(() => { const s = __dbg.ssnSave(); for (const id of Object.keys(__dbg.SSN_DEF[3].ids)) s.got[id] = 1; __dbg.renderQuest ? __dbg.renderQuest() : (document.querySelector('#quest').classList.remove('on'), document.querySelector('#bQuest').click()); }); await sleep(400);
        await page.waitForFunction(() => { const q = document.querySelector('#quest'); if (!q.classList.contains('on')) document.querySelector('#bQuest').click(); const b = document.querySelector('#qBody button[data-ssn="1"]'); return b && !b.disabled; }, null, { timeout: 20000, polling: 500 }).catch(() => {});
        await page.click('#qBody button[data-ssn="1"]'); await sleep(300); await page.click('#qBody button[data-ssn="2"]'); await sleep(300);
        got8.rw = await P(c0 => { const o = JSON.parse(localStorage.getItem('summer-catch-v1')); return { dc: o.coins - c0, c: o.ssn.c.join(''), st: o.ssn.st }; }, c0);
        const yk = (new Date().getMonth() < 2 ? new Date().getFullYear() - 1 : new Date().getFullYear()) + '-winter';
        if (got8.rw.dc !== 2600 || got8.rw.c !== '111' || got8.rw.st[yk] !== 2) bad8.push('보상·도장 ' + JSON.stringify(got8.rw));
        await P(() => { document.querySelector('#quest').classList.remove('on'); document.querySelector('#bDex').click(); document.querySelector('#dTabs button[data-r="korea"]').click(); }); await sleep(500);
        await P(() => document.querySelector('#dGrid .dc[data-s="boar"]').click()); await sleep(300);
        got8.dex = await P(() => ({ marks: document.querySelectorAll('#dGrid .sb126').length, dd: (document.querySelector('#dd .ssnF126') || {}).textContent || '' }));
        if (got8.dex.marks < 1 || !/겨울/.test(got8.dex.dd)) bad8.push('도감 계절 표시 ' + JSON.stringify(got8.dex));
        await P(() => { document.querySelector('#dd').classList.remove('on'); document.querySelector('#dex').classList.remove('on'); });
        await P(() => { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); document.querySelector('#tSsn').click(); });
        await page.waitForFunction(() => !__dbg.sfx126().vis, null, { timeout: 15000, polling: 300 }).catch(() => {});
        got8.off = await P(() => ({ fx: __dbg.sfx126().vis, ux: JSON.parse(localStorage.getItem('summer-catch-settings')).ssnFx, open: [...document.querySelectorAll('.ov.on')].map(o => o.id).join() }));
        if (got8.off.fx || got8.off.ux !== false) bad8.push('설정에서 계절 날씨 끄기 실패 ' + JSON.stringify(got8.off));
        await P(() => document.querySelector('#tSsn').click());
        const e = errDelta(errs, 0).filter(x => !/ERR_FAILED/.test(x));
        if (e.length) bad8.push(`오류 ${e.slice(0, 2).join(' / ')}`);
        if (await P(() => __dbg.SSN.err || __dbg.SSN.fxErr || null)) bad8.push('계절 코드 오류 ' + await P(() => __dbg.SSN.err || __dbg.SSN.fxErr));
      } catch (e) { bad8.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('진짜 계절 친구: 달→계절, 제철 판단, 처음 잡을 때만 칸 채움, 보상·도장, 도감 표시, 계절 날씨 끄기', !bad8.length, bad8.length ? bad8.slice(0, 5).join(' / ') : JSON.stringify(got8).slice(0, 300));
    }

    // ---------- 1-9) 탐험 업데이트 (v1.27): 큰 동물이 숨고, 발자국을 따라가 살금살금 다가가면 나와요. 새 채집채 모양 ----------
    {
      const bad9 = [], got9 = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500);
        await P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await P(() => __dbg.travel('korea')); await sleep(4000);
        await P(() => __dbg.setWx('clear'));
        got9.mig = await P(() => { const o = JSON.parse(localStorage.getItem('summer-catch-v1')); return { v: o.v, trk: !!o.trk && o.trk.n === 0 }; });
        if (got9.mig.v !== 13 || !got9.mig.trk) bad9.push('저장 이전 v13 ' + JSON.stringify(got9.mig));
        // 채집채 모양: 장비를 바꾸면 모양도 바뀌어요
        await P(() => { __dbg.save.gear.net = 'gold'; });
        await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); return __dbg.NET127.fly === 'gold'; }, null, { timeout: 20000, polling: 300 }).catch(() => {});
        got9.net = await P(() => ({ fly: __dbg.NET127.fly, scoop: __dbg.NET127.scoop, err: __dbg.NET127.err }));
        await P(() => { __dbg.save.gear.net = 'basic'; });
        if (got9.net.fly !== 'gold' || got9.net.scoop !== 'basic' || got9.net.err) bad9.push('채집채 모양 ' + JSON.stringify(got9.net));
        // 숨은 멧돼지 하나: 레이더에도 안 잡혀요
        // 흔적 시작점이 굴에서 12m 이상 떨어진 것만 써요(가까우면 시작점에 서자마자 놀라서 뛰쳐나와 발자국 찾기를 못 봄). 안 맞는 건 지워요
        let s = null; for (let i = 0; i < 12 && !s; i++) { s = await P(() => __dbg.hidSpawn127('boar')); if (s && Math.hypot(s.sx - s.x, s.sz - s.z) < 12) { await P(() => { __dbg.rmLast127(); __dbg.H127.last = null; }); s = null; } }
        if (!s) throw new Error('숨은 멧돼지를 못 만듦');
        got9.h0 = await P(() => __dbg.last127());
        if (!got9.h0.hid || got9.h0.vis || got9.h0.radar || !got9.h0.den || !got9.h0.tr) bad9.push('숨기 ' + JSON.stringify(got9.h0));
        const c0 = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).coins);
        // 흔적 시작점에 서면 발자국을 찾아요
        await P(s => { const pl = __dbg.player; pl.x = s.sx; pl.z = s.sz; }, s);
        await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); return __dbg.last127().picked; }, null, { timeout: 20000, polling: 300 }).catch(() => {});
        got9.pick = await P(() => __dbg.last127().picked);
        if (!got9.pick) bad9.push('발자국을 못 찾음');
        // 11m 떨어져 멈춰 있으면 아직 숨어 있어요
        await P(s => { const pl = __dbg.player, a = Math.atan2(s.sx - s.x, s.sz - s.z); pl.x = s.x + Math.sin(a) * 11; pl.z = s.z + Math.cos(a) * 11; }, s); await sleep(2000);
        got9.far = await P(() => __dbg.last127().hid);
        if (!got9.far) bad9.push('멀리서도 나와 버림');
        // 6m까지 조용히 다가가면 고개를 내밀어요 + 보상 (근처에 저절로 숨은 고라니 등이 같이 나올 수 있어 전체 수는 1 이상으로 봐요)
        await P(s => { const pl = __dbg.player, a = Math.atan2(s.sx - s.x, s.sz - s.z); pl.x = s.x + Math.sin(a) * 6; pl.z = s.z + Math.cos(a) * 6; }, s);
        await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); return !__dbg.last127().hid; }, null, { timeout: 20000, polling: 300 }).catch(() => {});
        await sleep(600);
        got9.rev = await P(c0 => { const o = JSON.parse(localStorage.getItem('summer-catch-v1')), h = __dbg.last127(); return { hid: h.hid, vis: h.vis, radar: h.radar, out: Math.hypot(h.x - __dbg.player.x, h.z - __dbg.player.z) < 6, dc: o.coins - c0, trk: o.trk }; }, c0);
        if (got9.rev.hid || !got9.rev.vis || got9.rev.dc < 80 || got9.rev.trk.n < 1 || !(got9.rev.trk.sp.boar >= 1)) bad9.push('조용히 나오기·보상 ' + JSON.stringify(got9.rev));
        // 뛰어서 바짝 다가가면 놀라 뛰쳐나와요(보상 없음)
        // 주변에 저절로 숨은 다른 동물을 찾아 보상이 섞일 수 있어서 고라니 기록(trk.sp.gorani)으로 확인해요. 흔적을 밟기 전에 곧장 숨은 곳 옆으로 가요(만들기와 같은 순간)
        await sleep(1500); const c1 = await P(() => ({ c: __dbg.save.coins, n: __dbg.save.trk.sp.gorani || 0 }));
        // 저절로 숨은 다른 고라니가 조용히 나와 보상(고라니 기록)이 섞이지 않게, 시험용 고라니 말고 다른 숨은 고라니는 치워요
        const rmOtherGorani = () => P(() => { for (const c of [...__dbg.crs()]) if (c !== __dbg.H127.last && c.sp && c.sp.id === 'gorani' && c.h127 && c.h127.hid) __dbg.removeCreature(c); });
        await rmOtherGorani();
        // v1.83: 느린 CI에서 플레이어가 2.2m 밖으로 밀리면 멈춰 있는 것으로 보고 '조용히 나오기'(보상)가 되었어요(#205 dn 1·picked).
        // 뛰어서 다가가는 흐름이니 W를 누른 채(속도 2.05 초과면 10m 안에서 뛰쳐나와요) 숨은 곳 쪽을 보고 서요.
        await page.keyboard.down('KeyW');
        // v1.85: 느린 CI에서 다음 화면 전에 밀려 '조용히 나오기'가 되던 흔들림(#210) → 만든 그 evaluate 안에서 바로 옆(1.7m)에 서서 숮은 동물 판정을 한 번 돌려요(2.2m 안이면 뛰쳨나오기).
        let g = null; for (let i = 0; i < 6 && !g; i++) g = await P(() => { const r = __dbg.hidSpawn127('gorani'); if (r) { const pl = __dbg.player; pl.x = r.x + 1.2; pl.z = r.z + 1.2; const hh = __dbg.last127(); pl.yaw = Math.atan2(-(hh.x - pl.x), -(hh.z - pl.z)); pl.speed = Math.max(pl.speed || 0, 5); try { const c = __dbg.H127.last; pl.x = c.pos.x + 1.2; pl.z = c.pos.z + 1.2; if (__dbg.hid127Tick && c.h127 && c.h127.hid) __dbg.hid127Tick(c, 0.016); } catch (e) {} } return r; });
        if (!g) await page.keyboard.up('KeyW');
        if (g) {
          // 느린 CI에서는 다음 판정 전에 플레이어가 밀려 2.2m 밖(조용히 나오기 거리)으로 나갈 수 있어요. 나올 때까지 숨은 곳 바로 옆에 다시 세워요.
          await page.waitForFunction(g => { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); for (const c of [...__dbg.crs()]) if (c !== __dbg.H127.last && c.sp && c.sp.id === 'gorani' && c.h127 && c.h127.hid) __dbg.removeCreature(c); const h = __dbg.last127(); if (h.hid) { const pl = __dbg.player; pl.x = g.x + 1.2; pl.z = g.z + 1.2; pl.yaw = Math.atan2(-(h.x - pl.x), -(h.z - pl.z)); pl.speed = Math.max(pl.speed || 0, 5); } return !h.hid; }, { x: g.x, z: g.z }, { timeout: 20000, polling: 100 }).catch(() => {});
          await page.keyboard.up('KeyW');
          got9.burst = await P(c1 => { const h = __dbg.last127(); return { hid: h.hid, st: h.st, dc: __dbg.save.coins - c1.c, dn: (__dbg.save.trk.sp.gorani || 0) - c1.n, picked: h.picked }; }, c1);
          if (got9.burst.hid || got9.burst.st !== 'flee' || got9.burst.dn !== 0 || got9.burst.picked) bad9.push('뛰쳐나오기 ' + JSON.stringify(got9.burst));
          // 없어지면 덤불·발자국도 치워요
          got9.clean = await P(() => { __dbg.rmLast127(); const h2 = __dbg.last127(); return { gone: h2.gone, den: h2.den, tr: h2.tr }; });
          if (!got9.clean.gone || got9.clean.den || got9.clean.tr) bad9.push('치우기 ' + JSON.stringify(got9.clean));
        } else bad9.push('숨은 고라니를 못 만듦');
        // 도감: 숨는 동물 안내
        await P(() => { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); document.querySelector('#bDex').click(); document.querySelector('#dTabs button[data-r="korea"]').click(); }); await sleep(500);
        await P(() => document.querySelector('#dGrid .dc[data-s="boar"]').click()); await sleep(300);
        got9.dex = await P(() => (document.querySelector('#dd .trk127') || {}).textContent || '');
        if (!/숨는 동물/.test(got9.dex) || !/[1-9]\d*번/.test(got9.dex)) bad9.push('도감 숨는 동물 ' + got9.dex);
        const e = errDelta(errs, 0).filter(x => !/ERR_FAILED/.test(x));
        if (e.length) bad9.push(`오류 ${e.slice(0, 2).join(' / ')}`);
        if (await P(() => __dbg.H127.err || null)) bad9.push('탐험 코드 오류 ' + await P(() => __dbg.H127.err));
      } catch (e) { bad9.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('탐험 업데이트: 큰 동물 숨기, 발자국 찾기, 조용히 다가가면 나오기·보상, 뛰면 뛰쳐나오기, 치우기, 도감 안내, 채집채 모양', !bad9.length, bad9.length ? bad9.slice(0, 5).join(' / ') : JSON.stringify(got9).slice(0, 300));
    }

    // ---------- 1-9b) 쌍안경 (v1.34, 탐험 더하기): 장비점에서 사고, 가방에서 꺼내 확대, 멀리 있는 친구 이름·거리, 숨은 동물 찾기, 배율, 내리기 ----------
    {
      const badB = [], gotB = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('korea')); await sleep(4000); await closeOv();
        await P(() => __dbg.setWx('clear'));
        if (!(await P(() => !!window.__dbg.B134))) throw new Error('B134 없음 (쌍안경 없음)');
        // 장비점 아이템 탭: 쌍안경 → 탐험가 쌍안경
        gotB.shop = await P(() => { const s = __dbg.save; s.coins = 5000; s.dust = 60; document.querySelector('#bShop').click(); document.querySelector('#sTabs [data-t="item"]').click();
          const b = document.querySelector('#sBody button[data-bino134b]'); const t = b ? b.textContent : ''; const c0 = s.coins; b && b.click();
          const b2 = document.querySelector('#sBody button[data-bino134b]'); const t2 = b2 ? b2.textContent : ''; b2 && b2.click();
          const own = document.querySelector('#sBody .bino134 .eqb'); return { t, t2, lv: __dbg.binoLv134(), dc: c0 - s.coins, own: !!own, saved: JSON.parse(localStorage.getItem('summer-catch-v1')).gear.own }; });
        if (!/600/.test(gotB.shop.t) || !/2,400/.test(gotB.shop.t2) || gotB.shop.lv !== 2 || gotB.shop.dc !== 3000 || !gotB.shop.own || !gotB.shop.saved.bino || !gotB.shop.saved.bino2) badB.push('장비점 구매 ' + JSON.stringify(gotB.shop));
        await closeOv();
        // 가방 → 보기
        gotB.on = await P(() => { document.querySelector('#bBag').click(); const b = document.querySelector('#bagP button[data-bino134]'); const ok = !!b; b && b.click();
          const x = document.querySelector('#binoX').getBoundingClientRect(), z = document.querySelector('#binoZ').getBoundingClientRect(), a = document.querySelector('#act');
          return { btn: ok, on: __dbg.B134.on, x: [Math.round(x.width), Math.round(x.bottom)], z: [Math.round(z.width), Math.round(z.right)], act: getComputedStyle(a).display, vh: innerHeight, vw: innerWidth }; });
        await sleep(1200);
        gotB.fov = await P(() => Math.round(__dbg.camera ? __dbg.camera.fov : 0));
        if (!gotB.on.btn || !gotB.on.on || gotB.on.act !== 'none' || gotB.on.x[0] < 48 || gotB.on.z[0] < 48 || gotB.on.x[1] > gotB.on.vh || gotB.on.z[1] > gotB.on.vw) badB.push('가방 → 쌍안경 켜기 ' + JSON.stringify(gotB.on));
        // 숨은 멧돼지: 멀리서(20~45m) 숨은 곳을 살펴보면 찾아요 → 흔적 보상 대상, 기록 1
        let sp = null;
        // 느린 PC에서는 앞 시도에서 늦게 찾아져 찾은 횟수만 먼저 오를 수 있어요 → 지금 만든 동물이 찾아졌는지(picked)로 봐요
        for (let k = 0; k < 3 && !(sp && sp.picked && sp.n >= 1); k++) { // 언덕에 가려 안 보이는 자리면 다른 자리에 다시 만들어요
          await P(() => __dbg.rmLast127());
          let s = null; for (let i = 0; i < 6 && !s; i++) s = await P(() => __dbg.hidSpawn127('boar'));
          if (!s) continue;
          const end = Date.now() + 8000;
          while (Date.now() < end) { sp = await P(s => { __dbg.binoAim134(s.x, __dbg.heightAt(s.x, s.z) + s.r * 0.45, s.z); const h = __dbg.last127(); return { try: 0, picked: h.picked, hid: h.hid, n: __dbg.binoN134(), last: __dbg.B134.last, lb: document.querySelector('#tlabel').innerText }; }, s); sp.try = k + 1; if (sp.picked && sp.n >= 1) break; await sleep(250); }
        }
        gotB.spot = sp;
        if (!sp || sp.n < 1 || !sp.picked || !sp.hid || !/덤불|굴|갈대|바위/.test(sp.lb || '')) badB.push('숨은 동물 찾기 ' + JSON.stringify(sp));
        gotB.saveSpot = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).trk.bino);
        if (!sp || gotB.saveSpot !== sp.n) badB.push('찾은 횟수 저장 ' + gotB.saveSpot);
        // 멀리 보이는 친구: 이름·별·거리
        gotB.cr = await P(() => { const cs = __dbg.crs().filter(c => !c.gone && c.mesh.visible && c.sp.mode !== 'swim' && c.sp.mode !== 'fly' && !(c.h127 && c.h127.hid)); const pl = __dbg.player;
          const c = cs.map(c => ({ c, d: Math.hypot(c.pos.x - pl.x, c.pos.z - pl.z) })).filter(o => o.d > 8 && o.d < 60).sort((a, b) => a.d - b.d)[0]; if (!c) return null;
          __dbg.binoAim134(c.c.pos.x, c.c.pos.y + (c.c.h || 0.3) * 0.45, c.c.pos.z); return { id: c.c.sp.id, d: Math.round(c.d) }; });
        if (gotB.cr) {
          // 느린 PC(소프트웨어 그리기)에서는 몇 초에 한 화면만 그려져서, 그 친구를 계속 겨누며 이름표가 바뀔 때까지 기다려요
          await page.waitForFunction(id => { const t = __dbg.crs().find(c => c.sp.id === id && !c.gone); if (t) { const p = t.mesh.position.clone().setFromMatrixPosition(t.mesh.matrixWorld); __dbg.binoAim134(p.x, p.y + (t.h || 0.3) * 0.45, p.z); } const lb = document.querySelector('#tlabel').innerText; return /★/.test(lb) && /\d+m/.test(lb) && !/덤불|굴|갈대|바위/.test(lb); }, gotB.cr.id, { timeout: 20000, polling: 300 }).catch(() => {});

          gotB.lb = await P(() => ({ lb: document.querySelector('#tlabel').innerText, last: __dbg.B134.last }));
          if (!/★/.test(gotB.lb.lb) || !/\d+m/.test(gotB.lb.lb)) badB.push('친구 이름표 ' + JSON.stringify(gotB.lb));
        } else gotB.cr = '멀리 있는 친구 없음(건너뜀)';
        // 배율 바꾸기: 3배 → 6배
        await P(() => document.querySelector('#binoZ').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await page.waitForFunction(() => __dbg.camera.fov < 14, null, { timeout: 20000, polling: 300 }).catch(() => {});
        gotB.z6 = await P(() => ({ fov: Math.round(__dbg.camera.fov), t: document.querySelector('#binoT').textContent }));
        if (gotB.z6.fov > 14 || !/×6/.test(gotB.z6.t)) badB.push('6배 ' + JSON.stringify(gotB.z6));
        // 내리기
        await P(() => document.querySelector('#binoX').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await sleep(400);
        gotB.off = await P(() => ({ on: __dbg.B134.on, fov: Math.round(__dbg.camera.fov), act: getComputedStyle(document.querySelector('#act')).display, cls: document.body.classList.contains('bino134') }));
        if (gotB.off.on || gotB.off.fov !== 72 || gotB.off.act === 'none' || gotB.off.cls) badB.push('내리기 ' + JSON.stringify(gotB.off));
        // 잡기(스페이스)를 누르면 휘두르지 않고 내려요, 탈것을 타면 못 켜요
        await P(() => __dbg.binoOn134()); await sleep(300); await page.keyboard.press('Space'); await sleep(300);
        gotB.space = await P(() => __dbg.B134.on);
        if (gotB.space) badB.push('스페이스로 안 내려짐');
        await page.keyboard.press('KeyV'); await sleep(300);
        gotB.key = await P(() => __dbg.B134.on); await page.keyboard.press('KeyV'); await sleep(300);
        if (!gotB.key) badB.push('V 키로 안 켜짐');
        // v1.78 밤 관찰: 밤에 쌍안경을 들면 달빛 렌즈로 밝게, 친구를 가운데 맞춰 두면 관찰 기록(저장), 내리거나 낮이면 원래 밝기
        {
          const gotN = {};
          await P(() => { if (!__dbg.night178) __dbg.toggleNight(); }); await sleep(1500); await closeOv();
          await P(() => __dbg.binoOn134());
          await page.waitForFunction(() => __dbg.B178.lastK > 1.5 && document.body.classList.contains('bn178'), null, { timeout: 20000, polling: 300 }).catch(() => {});
          gotN.on = await P(() => ({ k: __dbg.B178.lastK, cls: document.body.classList.contains('bn178'), zt: document.querySelector('#binoT').textContent, night: __dbg.night178 }));
          if (!(gotN.on.k >= 2) || !gotN.on.cls || !/🌙/.test(gotN.on.zt)) badB.push('밤 달빛 렌즈 ' + JSON.stringify(gotN.on));
          // v1.82 탐험 미션: 실제로 겨눠 살펴보면 '쌍안경으로 살펴보기'·'밤에 쌍안경으로 살펴보기'가, 눈빛을 따라 만나면 '눈빛 따라가기'가 올라가요(목표 9라 끝나지 않음)
          await P(() => { __dbg.save.q.list = [{ k: 'bino', g: 9, n: 0, c: false }, { k: 'nbino', g: 9, n: 0, c: false }, { k: 'eyeF', g: 9, n: 0, c: false }]; });
          gotN.n0 = await P(() => __dbg.obsN178());
          // 밤에도 머무는(낮 전용 아님) 땅 친구를 골라요: 낮 친구는 밤이 되면 떠나고, 나는 친구는 가운데에서 금방 벗어나요
          gotN.cr = await P(() => { const pl = __dbg.player; const o = __dbg.crs().filter(c => !c.gone && c.mesh.visible && c.sp.mode !== 'swim' && c.sp.mode !== 'fly' && c.sp.time !== 'day' && !(c.h127 && c.h127.hid) && !(__dbg.save.trk.obs || {})[c.sp.id]).map(c => ({ c, d: Math.hypot(c.pos.x - pl.x, c.pos.z - pl.z) })).filter(o => o.d > 8 && o.d < 45).sort((a, b) => a.d - b.d)[0];
            if (!o) return null; window.__t178 = o.c; return { id: o.c.sp.id, d: Math.round(o.d) }; });
          if (gotN.cr) {
            // 느린 PC에서도 그 친구를 계속 겨누며 기록될 때까지 기다려요
            await page.waitForFunction(id => { const c = window.__t178; if (c && !c.gone) { const p = c.mesh.position.clone().setFromMatrixPosition(c.mesh.matrixWorld); __dbg.binoAim134(p.x, p.y + (c.h || 0.3) * 0.45, p.z); } return !!(__dbg.save.trk.obs || {})[id]; }, gotN.cr.id, { timeout: 40000, polling: 300 }).catch(() => {});
            gotN.obs = await P(id => ({ has: !!(__dbg.save.trk.obs || {})[id], n: __dbg.obsN178(), saved: !!((JSON.parse(localStorage.getItem('summer-catch-v1')).trk || {}).obs || {})[id] }), gotN.cr.id);
            if (!gotN.obs.has || !gotN.obs.saved || gotN.obs.n < 1) badB.push('관찰 기록 ' + JSON.stringify(gotN));
            gotN.q182 = await P(() => __dbg.save.q.list.map(m => m.k + ':' + m.n).join());
            if (gotN.obs.has && !/bino:[1-9],nbino:[1-9]/.test(gotN.q182)) badB.push('탐험 미션 살펴보기(v1.82) ' + gotN.q182);
            // v1.80 밤 눈빛: 겨눈 친구(밤에 깨어 있는 땅 친구)의 눈이 렌즈 안에서 반짝이고, 위쪽에 '반짝이는 눈 n'
            // v1.149 보강: 친구가 덤불·굴에 숨으면(h127.hid) 눈빛이 없으니 건너뛰고, 언덕·나무에 가렸거나 너무 가까워졌으면 친구 둘레 9m 다른 자리로 옮겨 다시 겨눠요(최대 3곳)
            const eyeWait = (ms) => page.waitForFunction(id => { const c = window.__t178; if (c && !c.gone) { const p = c.mesh.position.clone().setFromMatrixPosition(c.mesh.matrixWorld); __dbg.binoAim134(p.x, p.y + (c.h || 0.3) * 0.45, p.z); } const e = __dbg.eye180(); return (c && (c.gone || (c.h127 && c.h127.hid))) || (e.list.some(x => x.id === id) && e.vis >= 1 && e.cls); }, gotN.cr.id, { timeout: ms, polling: 300 }).catch(() => {});
            const eyeGet = () => P(id => { const e = __dbg.eye180(), c = window.__t178, pl = __dbg.player; return { n: e.n, vis: e.vis, has: e.list.some(x => x.id === id), cls: e.cls, txt: e.txt, gone: !!(c && (c.gone || (c.h127 && c.h127.hid))), d: c ? Math.round(Math.hypot(c.pos.x - pl.x, c.pos.z - pl.z)) : -1, k: c && __dbg.eyeKind180 ? __dbg.eyeKind180(c) : -1, mv: c ? !!c.mesh.visible : null, night: __dbg.night178, on: __dbg.B134.on }; }, gotN.cr.id);
            await eyeWait(20000); gotN.eye = await eyeGet();
            for (const da of [0, 2.1, -2.1]) {
              if (gotN.eye.gone || gotN.eye.has) break;
              (gotN.eyeTry = gotN.eyeTry || []).push(gotN.eye);
              await P(da => { const c = window.__t178, pl = __dbg.player; if (!c || c.gone) return; const a = Math.atan2(pl.z - c.pos.z, pl.x - c.pos.x) + da; pl.x = c.pos.x + Math.cos(a) * 9; pl.z = c.pos.z + Math.sin(a) * 9; __dbg.binoOn134(); }, da);
              await eyeWait(12000); gotN.eye = await eyeGet();
            }
            if (!gotN.eye.gone && (!gotN.eye.has || gotN.eye.vis < 1 || !gotN.eye.cls || !/반짝이는 눈 \d+/.test(gotN.eye.txt))) badB.push('밤 눈빛 ' + JSON.stringify(gotN.eye));
            // v1.81 눈빛 따라가기: 눈빛을 1초 겨누면 표시 → 쌍안경을 내려도 그 눈만 반짝 + 위쪽 화살표·거리 → 가까이 가면 만남(+🪙15, 저장 trk.eyeF)
            if (!gotN.eye.gone) {
              await page.waitForFunction(() => { const c = window.__t178; if (c && !c.gone) { const p = c.mesh.position.clone().setFromMatrixPosition(c.mesh.matrixWorld); __dbg.binoAim134(p.x, p.y + (c.h || 0.3) * 0.45, p.z); } return !!c && (__dbg.E181.c === c || c.gone); }, null, { timeout: 20000, polling: 300 }).catch(() => {});
              gotN.ef = await P(() => ({ ...__dbg.eyeF181(), same: __dbg.E181.c === window.__t178, gone: !!(window.__t178 && window.__t178.gone) }));
              if (!gotN.ef.gone) {
                if (!gotN.ef.same) badB.push('눈빛 표시 ' + JSON.stringify(gotN.ef));
                await P(() => __dbg.binoOff134(true));
                await page.waitForFunction(() => { const e = __dbg.eyeF181(); return !__dbg.E181.c || (e.vis && e.cls && e.chip && e.chip.disp === 'flex'); }, null, { timeout: 15000, polling: 300 }).catch(() => {});
                gotN.efOff = await P(() => __dbg.eyeF181());
                if (gotN.efOff.id && (!gotN.efOff.vis || !gotN.efOff.cls || !gotN.efOff.chip || gotN.efOff.chip.disp !== 'flex' || gotN.efOff.chip.w < 60 || !/따라가기 \d+m/.test(gotN.efOff.txt))) badB.push('눈빛 따라가기 화살표 ' + JSON.stringify(gotN.efOff));
                if (gotN.efOff.id) {
                  gotN.efC0 = await P(() => ({ c: __dbg.save.coins, n: __dbg.eyeN181() }));
                  await page.waitForFunction(() => { const c = window.__t178, pl = __dbg.player; if (__dbg.E181.c && c && !c.gone) { pl.x = c.pos.x + 2; pl.z = c.pos.z + 2; } return !__dbg.E181.c; }, null, { timeout: 20000, polling: 300 }).catch(() => {});
                  gotN.efWin = await P(() => ({ ...__dbg.eyeF181(), coins: __dbg.save.coins, saved: (JSON.parse(localStorage.getItem('summer-catch-v1')).trk || {}).eyeF | 0 }));
                  if (gotN.efWin.last === 'ok' && (gotN.efWin.n !== gotN.efC0.n + 1 || gotN.efWin.saved !== gotN.efWin.n || gotN.efWin.coins - gotN.efC0.c < 15 || gotN.efWin.cls)) badB.push('눈빛 따라가 만나기 ' + JSON.stringify(gotN.efWin));
                  if (gotN.efWin.last !== 'ok' && gotN.efWin.last !== 'lost') badB.push('눈빛 따라가 만나기 끝 ' + JSON.stringify(gotN.efWin));
                  gotN.q182e = await P(() => __dbg.save.q.list.map(m => m.k + ':' + m.n).join());
                  if (gotN.efWin.last === 'ok' && !/eyeF:[1-9]/.test(gotN.q182e)) badB.push('탐험 미션 눈빛(v1.82) ' + gotN.q182e);
                }
                await P(() => __dbg.binoOn134());
              }
              if (await P(() => __dbg.E181.err)) badB.push('눈빛 따라가기 코드 오류 ' + await P(() => __dbg.E181.err));
            }
          } else gotN.cr = '가까운 친구 없음(건너뜀)';
          // 밤 친구 5종 기록 → 밤 친구 수·가방 줄
          gotN.nt = await P(() => { const c0 = __dbg.save.coins; const ids = __dbg.SPECIES.filter(s => s.time === 'night' && !(__dbg.save.trk.obs || {})[s.id]).slice(0, 5).map(s => s.id); ids.forEach(id => __dbg.obsRec178({ sp: __dbg.SPI[id] }));
            __dbg.binoOff134(true); document.querySelector('#bBag').click(); const row = document.querySelector('#bagP .bino134'); const bt = document.querySelector('#bagP button[data-obs178]'); bt && bt.click();
            const l = document.querySelector('#bagP .obs178l'); const r = { nn: __dbg.obsNightN178(), dc: __dbg.save.coins - c0, row: row ? row.innerText.replace(/\s+/g, ' ') : '', list: l ? l.classList.contains('on') && l.querySelectorAll('span.n').length : -1, bw: bt ? bt.offsetWidth : 0 };
            document.querySelector('#bagP').classList.remove('open'); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return r; });
          if (gotN.nt.nn < 5 || gotN.nt.dc !== 100 || !/관찰 기록 \d+종/.test(gotN.nt.row) || gotN.nt.list < 5 || gotN.nt.bw < 48) badB.push('밤 친구 기록·가방 ' + JSON.stringify(gotN.nt));
          await page.waitForFunction(() => !document.body.classList.contains('bn178') && __dbg.B178.lastK === 1, null, { timeout: 10000, polling: 300 }).catch(() => {});
          gotN.off = await P(() => ({ k: __dbg.B178.lastK, cls: document.body.classList.contains('bn178') }));
          if (gotN.off.k !== 1 || gotN.off.cls) badB.push('내리면 원래 밝기 ' + JSON.stringify(gotN.off));
          gotN.eyeOff = await P(() => __dbg.eye180()); if (gotN.eyeOff.vis || gotN.eyeOff.cls) badB.push('내리면 눈빛 꺼짐 ' + JSON.stringify(gotN.eyeOff));
          // 낮에는 밝게 하지 않아요
          await P(() => { if (__dbg.night178) __dbg.toggleNight(); __dbg.binoOn134(); }); await sleep(1200);
          gotN.day = await P(() => ({ k: __dbg.B178.lastK, cls: document.body.classList.contains('bn178'), zt: document.querySelector('#binoT').textContent, on: __dbg.B134.on }));
          if (gotN.day.k !== 1 || gotN.day.cls || /🌙/.test(gotN.day.zt)) badB.push('낮 쌍안경 ' + JSON.stringify(gotN.day));
          gotN.eyeDay = await P(() => __dbg.eye180()); if (gotN.eyeDay.vis || gotN.eyeDay.cls) badB.push('낮에는 눈빛 없음 ' + JSON.stringify(gotN.eyeDay));
          if (await P(() => __dbg.B180.err)) badB.push('밤 눈빛 코드 오류 ' + await P(() => __dbg.B180.err));
          await P(() => __dbg.binoOff134(true));
          if (await P(() => __dbg.B178.err)) badB.push('밤 관찰 코드 오류 ' + await P(() => __dbg.B178.err));
          gotB.night = gotN;
        }
        if (errs.length) badB.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        if (await P(() => __dbg.B134.err || __dbg.H127.err || null)) badB.push('쌍안경 코드 오류 ' + await P(() => __dbg.B134.err || __dbg.H127.err));
        gotB.v = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotB.v !== 13) badB.push('저장 버전 ' + gotB.v);
      } catch (e) { badB.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('쌍안경: 장비점 구매·가방에서 켜기·숨은 동물 찾기·이름표·6배·내리기·스페이스/V·밤 관찰(v1.78)', !badB.length, badB.length ? badB.slice(0, 5).join(' / ') : JSON.stringify(gotB).slice(0, 360));
    }
    // ---------- 1-9c) 뽑기 표 보정·길잡이 (v1.35, C3): 돌 들추기·땅 파기·잠수 뽑기에서 ★3 이상을 오래 못 만나면 몫이 커지고, 들판 도감을 다 모은 지역은 땅속·물속 친구를 알려 줘요 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeAll = () => P(() => { if (document.querySelector('#att.on')) document.querySelector('#bAtt')?.click(); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeAll();
        if (!(await P(() => !!window.__dbg.PICK1350))) throw new Error('PICK1350 없음 (뽑기 표 보정 없음)');
        await P(() => __dbg.travel('korea')); await page.waitForFunction(() => __dbg.REG && __dbg.REG.id === 'korea', null, { timeout: 40000 }).catch(() => {}); await sleep(1200); await closeAll();
        // 보정 배수: 못 만난 횟수 30 → 4배(최대), 0 → 그대로, ★1~2·꽝은 그대로
        gotK.boost = await P(() => { const K = __dbg.PICK1350, L = __dbg.PICKT1350.stone.korea; K.miss = { carabus: 30, pillbug: 30 };
          const B = __dbg.pickBoost1350(L), w = id => (B.find(x => x[0] === id) || [])[1], w0 = id => (L.find(x => x[0] === id) || [])[1];
          K.miss = { carabus: 5 }; const B5 = __dbg.pickBoost1350(L);
          return { car: w('carabus') / w0('carabus'), pill: w('pillbug') / w0('pillbug'), nul: w(null) / w0(null), car5: Math.round((B5.find(x => x[0] === 'carabus')[1] / w0('carabus')) * 100) / 100, same: L.find(x => x[0] === 'carabus')[1] === w0('carabus') }; });
        if (gotK.boost.car !== 4 || gotK.boost.pill !== 1 || gotK.boost.nul !== 1 || gotK.boost.car5 !== 1.5 || !gotK.boost.same) badK.push('보정 배수 ' + JSON.stringify(gotK.boost));
        // 뽑기 뒤 기다림: 안 나오면 +1, 나오면 처음으로 (돌 들추기·잠수 모두)
        gotK.roll = await P(() => { const K = __dbg.PICK1350, L = __dbg.PICKT1350.stone.korea, D = __dbg.PICKT1350.deep.jungle, R = Math.random; K.miss = {};
          try { Math.random = () => 0; const a = __dbg.rollT(L), m1 = K.miss.carabus | 0; const b = __dbg.rollT([['carabus', 1]]), m2 = K.miss.carabus | 0;
            const c = __dbg.deepRoll(D), m3 = K.miss.arapaima | 0, e3 = K.miss.eeleel | 0;
            return { a, m1, b, m2, c, m3, e3 }; } finally { Math.random = R; } });
        if (gotK.roll.a !== 'pillbug' || gotK.roll.m1 !== 1 || gotK.roll.b !== 'carabus' || gotK.roll.m2 !== 0 || gotK.roll.c !== 'arapaima' || gotK.roll.m3 !== 0 || gotK.roll.e3 !== 1) badK.push('뽑기 뒤 기다림 ' + JSON.stringify(gotK.roll));
        await page.waitForFunction(() => { try { return JSON.parse(localStorage.getItem('summer-catch-bal2')).miss.eeleel === 1; } catch (e) { return false; } }, null, { timeout: 12000 }).catch(() => {});
        gotK.ls = await P(() => localStorage.getItem('summer-catch-bal2'));
        if (!/eeleel/.test(gotK.ls || '')) badK.push('기기 저장 안 됨 ' + gotK.ls);
        // 점검 표: 가장 오래 걸리던 ★3 이상이 바꾼 뒤 더 빨라짐
        gotK.rep = await P(() => { const R = __dbg.pickReport1350({ runs: 300 }), t3 = R.filter(x => x.tier >= 3), worst = t3.slice().sort((a, b) => b.before.mean - a.before.mean)[0];
          return { n: R.length, kinds: [...new Set(R.map(x => x.kind))].join(','), worst: worst && { id: worst.id, kind: worst.kind, b: worst.before.mean, a: worst.after.mean }, low: t3.filter(x => x.after.mean > x.before.mean * 1.3).map(x => x.id) }; });
        if (gotK.rep.n < 20 || gotK.rep.kinds !== 'stone,dig,deep' || !gotK.rep.worst || !(gotK.rep.worst.a < gotK.rep.worst.b * 0.85) || gotK.rep.low.length) badK.push('점검 표 ' + JSON.stringify(gotK.rep));
        // 길잡이: 한국 들판 도감을 다 모으면 땅속·물속 친구 줄 → 도감 그 탭
        const before = await P(() => JSON.stringify({ c: __dbg.save.coins, d: __dbg.save.dust, pets: __dbg.save.pets.length }));
        await P(() => { const s = __dbg.save; for (const sp of __dbg.SPECIES) if (sp.reg === 'korea' && !s.dex[sp.id]) s.dex[sp.id] = { n: 1, best: 1, rare: false }; });
        await closeAll(); await page.click('#bQuest'); await page.waitForFunction(() => !!document.querySelector('#quest.on #g1300'), null, { timeout: 8000 }); await sleep(300);
        gotK.goal = await P(() => { const r = document.querySelector('#g1300 .g1300-hid'); if (!r) return { none: true, rows: [...document.querySelectorAll('#g1300 .g1300')].map(x => x.innerText.split('\n')[0]) };
          const t = r.innerText.split('\n'), b = r.querySelector('button'), small = b.offsetHeight < 48 || b.offsetWidth < 48, ov = document.querySelector('#qBody').scrollWidth - document.querySelector('#qBody').clientWidth;
          b.click(); const on = document.querySelector('#dTabs button.on'); return { t: t[0], sub: t[1], small, ov, dex: document.querySelector('#dex').classList.contains('on'), tab: on && on.dataset.r, quest: document.querySelector('#quest').classList.contains('on') }; });
        if (gotK.goal.none || !/(땅속|물속) 친구 찾기/.test(gotK.goal.t || '') || !/도감 \d+\/\d+종/.test(gotK.goal.sub || '') || gotK.goal.small || gotK.goal.ov > 1 || !gotK.goal.dex || gotK.goal.quest || !/^(under|deep)$/.test(gotK.goal.tab || '')) badK.push('길잡이 땅속·물속 줄 ' + JSON.stringify(gotK.goal));
        const after = await P(() => JSON.stringify({ c: __dbg.save.coins, d: __dbg.save.dust, pets: __dbg.save.pets.length }));
        if (before !== after) badK.push('길잡이를 눌렀는데 기록이 바뀜');
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.v = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.v !== 13) badK.push('저장 버전 ' + gotK.v);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('뽑기 표 보정·길잡이: ★3 이상 몫 커짐(최대 4배)·뽑으면 처음으로·기기 저장·점검 표·땅속/물속 친구 줄 → 도감 탭', !badK.length, badK.length ? badK.slice(0, 5).join(' / ') : JSON.stringify(gotK).slice(0, 360));
    }
    // ---------- 1-9d) 잘 보이는 친구들 (v1.36): 등 뒤 친구는 잡기 대상 아님, 바라보면 동그라미, 작은 곤충 크게, 손 도구=장비, 새총으로 새 잡기, 신비한 친구 그림, 폴드·태블릿 사육장 놓아주기 ----------
    {
      const badV = [], gotV = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('korea')); await sleep(4000); await closeOv();
        await P(() => __dbg.setWx && __dbg.setWx('clear'));
        if (!(await P(() => !!window.__dbg.V135))) throw new Error('V135 없음');
        await page.waitForFunction(() => __dbg.crs().filter(c => !c.gone && c.sp.mode !== 'beast' && c.sp.mode !== 'bird').length >= 4, null, { timeout: 20000 }).catch(() => {});
        // 작은 친구 크기·손 도구
        gotV.a = await P(() => __dbg.audit135());
        if (gotV.a.small.length) badV.push('작게 보이는 친구 ' + gotV.a.small.slice(0, 5).join(','));
        if (!gotV.a.boost) badV.push('작은 친구 크게 보이기 0마리');
        if (!gotV.a.gun || gotV.a.gun.id !== gotV.a.gun.want || gotV.a.gun.old) badV.push('손 도구 ' + JSON.stringify(gotV.a.gun));
        await P(() => { __dbg.save.gear.gun = 'sticky'; }); await page.waitForFunction(() => { const g = __dbg.audit135().gun; return g && g.id === 'sticky'; }, null, { timeout: 8000 }).catch(() => {});
        gotV.sticky = await P(() => __dbg.audit135().gun);
        if (!gotV.sticky || gotV.sticky.id !== 'sticky') badV.push('장비 바꿔도 손 도구 그대로 ' + JSON.stringify(gotV.sticky));
        await P(() => { __dbg.save.gear.gun = 'basic'; }); await page.waitForFunction(() => __dbg.V135.gr < 0.05 && __dbg.audit135().gun.id === 'basic', null, { timeout: 8000 }).catch(() => {});
        gotV.gr = await P(() => +__dbg.V135.gr.toFixed(2));
        if (gotV.gr > 0.05) badV.push('평소에도 그물 발사기를 들고 있음 ' + gotV.gr);
        // 등 뒤 친구 → 잡기 대상 아님 / 바라보면 노란 동그라미
        gotV.t = await P(() => {
          const ok = c => !c.gone && c.mesh.visible && ['hop', 'walk', 'run', 'perch'].includes(c.sp.mode) && !c.h127 && c.pos.y - __dbg.heightAt(c.pos.x, c.pos.z) < 0.4 && (__dbg.isWater ? !__dbg.isWater(c.pos.x, c.pos.z) : true);
          const all = __dbg.crs().filter(ok).sort((a, b) => a.dist - b.dist); const c2 = all[0]; if (!c2) return null; const c = c2;
          if (!c) return null; c.sp = Object.assign(Object.create(c.sp), { near: 0, far: 0, perch: 0 }); c._still = 1; window.__t135 = c; return { id: c.sp.id }; });
        if (!gotV.t) badV.push('시험할 곤충 없음');
        else {
          const aim = back => P(b => { const c = window.__t135, p = __dbg.player, cam = __dbg.camera.position; if (!c.__a || Math.hypot(p.x - c.pos.x, p.z - c.pos.z) > 2.2) { c.__a = (c.__a || 0) + 1.3; p.x = c.pos.x + Math.sin(c.__a) * 1.4; p.z = c.pos.z + Math.cos(c.__a) * 1.4; } const dx = c.pos.x - p.x, dz = c.pos.z - p.z;
            p.yaw = Math.atan2(-dx, -dz) + (b ? Math.PI : 0); p.pitch = b ? 0 : Math.max(-1.2, Math.atan2(c.pos.y + (c.h || 0.3) * 0.5 - cam.y, Math.max(0.5, Math.hypot(dx, dz)))); }, back);
          for (let k = 0; k < 6; k++) { await aim(true); await sleep(250); }
          gotV.back = await P(() => ({ f: __dbg.findTarget(3.3, 0.7) === window.__t135, focus: __dbg.focusNow() === window.__t135, tg: __dbg.tg135() }));
          if (gotV.back.f || gotV.back.focus) badV.push('등 뒤 친구가 잡기 대상 ' + JSON.stringify(gotV.back));
          // 옆에 있던 다른 친구가 먼저 잡히지 않게 시험할 곤충 둘레 친구들을 멀리 옮겨요
          await P(() => { const t = window.__t135; for (const o of __dbg.crs()) if (o !== t && !o.gone && Math.hypot(o.pos.x - t.pos.x, o.pos.z - t.pos.z) < 8) { o.pos.x += 45; o.pos.z += 45; if (o.mesh) o.mesh.position.copy(o.pos); } });
          for (let k = 0; k < 16; k++) { await aim(false); await sleep(250); if (await P(() => __dbg.focusNow() === window.__t135)) break; if (k % 4 === 3) await P(() => { window.__t135.__a += 1.3; const c = window.__t135, p = __dbg.player; p.x = c.pos.x + Math.sin(c.__a) * 1.4; p.z = c.pos.z + Math.cos(c.__a) * 1.4; }); }
          await sleep(300);
          gotV.front = await P(() => { const c = window.__t135, p = __dbg.player; return { focus: __dbg.focusNow() === c, scr: __dbg.onScr135(c, 0.97), los: __dbg.los135(c), d: +Math.hypot(p.x - c.pos.x, p.z - c.pos.z).toFixed(2), dy: +(c.pos.y - __dbg.camera.position.y).toFixed(2), tg: __dbg.tg135() }; });
          if (!gotV.front.focus || !/hot/.test(gotV.front.tg.cls) || parseInt(gotV.front.tg.s) < 44) badV.push('바라봐도 동그라미 없음 ' + JSON.stringify(gotV.front));
          await shot('v135-ring');
        }
        // 새총으로 새 맞히기 → 어질어질 내려앉음 → 다가가 잡기
        gotV.sl = await P(() => { const s = __dbg.save; s.home.gad.own.sling = 1; s.home.gad.lv.sling = 1; s.home.gad.eq = 'sling'; __dbg.G111.cd = 0;
          let c = __dbg.crs().find(c => !c.gone && c.sp.mode === 'bird' && !c.sp.b.big && c.mesh.visible);
          const p = __dbg.player, cam = __dbg.camera;
          if (!c) { const all = Object.values(__dbg.SPI || {}).filter(x => x && x.mode === 'bird' && x.b && !x.b.big).sort((a, b) => (b.reg === 'korea') - (a.reg === 'korea'));
            if (!all.length) return { none: 1 }; const q = cam.position.clone(); q.x += 6; q.y = __dbg.heightAt(q.x, q.z) + 3; c = __dbg.makeCreature(all[0], { p: q }); }
          window.__b135 = c; c.cool = 99; return { id: c.sp.id }; });
        if (gotV.sl.none) badV.push('새 없음');
        else {
          let ok = false;
          for (let k = 0; k < 6 && !ok; k++) {
            await P(() => { const c = window.__b135, p = __dbg.player, cam = __dbg.camera.position; const a = Math.atan2(c.pos.x - p.x, c.pos.z - p.z), d0 = Math.hypot(c.pos.x - p.x, c.pos.z - p.z);
              if (d0 > 12 || d0 < 3) { p.x = c.pos.x - Math.sin(a) * 7; p.z = c.pos.z - Math.cos(a) * 7; } });
            for (let j = 0; j < 4; j++) { await P(() => { const c = window.__b135, p = __dbg.player, cam = __dbg.camera.position; const dx = c.pos.x - p.x, dz = c.pos.z - p.z; p.yaw = Math.atan2(-dx, -dz); p.pitch = Math.atan2(c.pos.y + c.h * 0.45 - cam.y, Math.hypot(dx, dz)); }); await sleep(120); }
            // v1.74: 새와 나 사이에 다른 친구가 있으면 돌이 그 친구에게 가요. 둘레 친구들을 멀리 옮기고,
            // 두 번 빗나가면 새를 내 앞 탁 트인 곳(6m, 땅 위 1.2m)으로 옮겨 맞히는 흐름만 봐요
            await P(kk => { const b = window.__b135, p = __dbg.player; for (const o of __dbg.crs()) if (o !== b && !o.gone && (Math.hypot(o.pos.x - b.pos.x, o.pos.z - b.pos.z) < 12 || Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 12)) { o.pos.x += 45; o.pos.z += 45; if (o.mesh) o.mesh.position.copy(o.pos); }
              if (kk >= 2) { const a = p.yaw, q = { x: p.x - Math.sin(a) * 6, z: p.z - Math.cos(a) * 6 }; b.pos.set(q.x, __dbg.heightAt(q.x, q.z) + 1.2, q.z); b.cool = 99; if (b.mesh) b.mesh.position.copy(b.pos); } }, k);
            if (k >= 2) for (let j = 0; j < 3; j++) { await P(() => { const c = window.__b135, p = __dbg.player, cam = __dbg.camera.position; const dx = c.pos.x - p.x, dz = c.pos.z - p.z; p.yaw = Math.atan2(-dx, -dz); p.pitch = Math.atan2(c.pos.y + c.h * 0.45 - cam.y, Math.hypot(dx, dz)); }); await sleep(150); }
            // 느린 CI에서 새가 날아가 버리지 않게 잠깐 제자리에 붙잡아 둬요(맞으면 어질어질 흐름만 봐요)
            await P(() => { const c = window.__b135, pin = c.pos.clone(), t0 = performance.now(); (function f() { if (c.gone || c.stun > 0 || performance.now() - t0 > 1600) return; c.pos.copy(pin); if (c.mesh) c.mesh.position.copy(pin); requestAnimationFrame(f); })(); });
            await P(() => { __dbg.G111.cd = 0; __dbg.fireSling(); }); await sleep(1300);
            if (!(await P(() => window.__b135.stun > 0))) await sleep(900);
            ok = await P(() => { if (window.__b135.stun > 0) return true; const o = (__dbg.crs() || []).find(c => c.sl135 && c.stun > 0 && !c.gone); if (o) { window.__b135 = o; return true; } return false; });
          }
          gotV.slHit = await P(() => ({ stun: +window.__b135.stun.toFixed(1), hit: __dbg.V135.sl.hit, hand: !!(__dbg.V135.sl.m) }));
          if (!ok) badV.push('새총으로 새가 안 맞음 ' + JSON.stringify(gotV.slHit));
          else {
            await sleep(400);
            for (let k = 0; k < 6 && !(await page.isVisible('#catch.on')); k++) {
              // 느린 CI에서 다가가는 사이에 어지러움이 풀리지 않게, 시도마다 맞은 상태를 이어 줘요(맞은 새를 잡는 흐름만 봐요)
              await P(() => { const c = window.__b135; if (c && !c.gone && c.stun > 0) c.stun = Math.max(c.stun, 5); });
              for (let j = 0; j < 4; j++) { await P(() => { const c = window.__b135, p = __dbg.player, cam = __dbg.camera.position; if (c.gone) return; p.x = c.pos.x + 1.4; p.z = c.pos.z; const dx = c.pos.x - p.x, dz = c.pos.z - p.z; p.yaw = Math.atan2(-dx, -dz); p.pitch = Math.atan2(c.pos.y + c.h * 0.4 - cam.y, Math.hypot(dx, dz)); }); await sleep(150); }
              await closeOv(); await page.keyboard.press('Space'); await page.waitForSelector('#catch.on, #mg.on', { timeout: 12000 }).catch(() => {});
              if (await page.isVisible('#mg.on')) { gotV.slMg = 1; break; }
            }
            await page.waitForFunction(() => document.querySelector('#catch.on') || document.querySelector('#mg.on'), null, { timeout: 20000, polling: 300 }).catch(() => {});
            if (await page.isVisible('#mg.on')) gotV.slMg = 1;
            gotV.slCaught = (await page.isVisible('#catch.on')) || !!gotV.slMg;
            if (!gotV.slCaught) {
              // 못 잡았으면 왜 그런지 적어 두고, 새를 발 앞 땅 높이로 내려 한 번 더 잡아 봐요(어질어질한 새를 잡는 흐름만 봐요)
              gotV.slMiss = await P(() => { const c = window.__b135, p = __dbg.player; return c ? { gone: !!c.gone, stun: +(c.stun || 0).toFixed(1), y: +c.pos.y.toFixed(2), gy: +__dbg.heightAt(c.pos.x, c.pos.z).toFixed(2), d: +Math.hypot(c.pos.x - p.x, c.pos.z - p.z).toFixed(2), ov: [...document.querySelectorAll('.ov.on')].map(o => o.id).join(','), vis: !!(c && c.mesh && c.mesh.visible), cst: c && c.state, tg: (document.querySelector('#tg135') || {}).className || '' } : null; }).catch(e => String(e));
              for (let k = 0; k < 3 && !(await page.isVisible('#catch.on')) && !(await page.isVisible('#mg.on')); k++) {
                await P(() => { let c = window.__b135; const p = __dbg.player;
                  // v1.83: 느린 CI에서 맞은 새가 그사이 사라졌어요(gone) → 다른 작은 새를 발 앞에 어질어질한 채로 옮겨 놓아요(__dbg.makeCreature는 없음)
                  if (!c || c.gone) { const o = (__dbg.crs() || []).find(o => !o.gone && o.sp && o.sp.mode === 'bird' && o.sp.b && !o.sp.b.big && !o.tut); if (!o) return; c = o; window.__b135 = c; c.cool = 99; c.stun = 5; c.sl135 = 1; if (c.vel) c.vel.set(0, 0, 0); c.hop = null; c.dash = null; c.goPerch = null; }
                  c.stun = Math.max(c.stun, 5); const fx = p.x - Math.sin(p.yaw) * 1.2, fz = p.z - Math.cos(p.yaw) * 1.2; c.pos.set(fx, __dbg.heightAt(fx, fz) + 0.3, fz); if (c.mesh) c.mesh.position.copy(c.pos); p.x = c.pos.x + 1.2; p.z = c.pos.z; const cam = __dbg.camera.position; p.yaw = Math.atan2(-(c.pos.x - p.x), -(c.pos.z - p.z)); p.pitch = Math.atan2(c.pos.y + c.h * 0.4 - cam.y, 1.2); });
                await closeOv(); await sleep(300); await page.keyboard.press('Space'); await page.waitForSelector('#catch.on, #mg.on', { timeout: 8000 }).catch(() => {});
              }
              if (await page.isVisible('#mg.on')) gotV.slMg = 1;
              gotV.slCaught = (await page.isVisible('#catch.on')) || !!gotV.slMg;
            }
            await shot('v135-sling');
            if (!gotV.slCaught) badV.push('어질어질한 새를 못 잡음 ' + JSON.stringify(gotV.slMiss));
            await closeOv(); await P(() => { try { __dbg.closeCatch && __dbg.closeCatch(); } catch (e) {} });
          }
        }
        // 신비한 친구 그림 모습
        await P(() => __dbg.anomEnter()); await page.waitForFunction(() => __dbg.FAIRY.on, null, { timeout: 20000 }).catch(() => {}); await sleep(1500);
        gotV.myth = await P(() => { const out = {}; for (const id of ['unicorn', 'pegasus', 'babydragon']) { let c = __dbg.crs().find(c => c.sp.id === id && !c.gone); if (!c) { __dbg.mythSpawn(id); c = __dbg.crs().find(c => c.sp.id === id && !c.gone); } out[id] = c ? !!c.art : null; } return out; });
        if (Object.values(gotV.myth).some(v => v !== true)) badV.push('신비한 친구가 그림 모습 아님 ' + JSON.stringify(gotV.myth));
        await sleep(1500); await shot('v135-myth');
        await P(() => __dbg.anomExit()); await sleep(1500); await closeOv();
        // 사육장 놓아주기: 폴드 펼침·태블릿은 스크롤 없이, 폰은 스크롤하면 눌려요
        gotV.pets = [];
        for (const vp of [{ n: '폴드 펼침 세로', width: 690, height: 829 }, { n: '폴드 펼침 가로', width: 829, height: 690 }, { n: '태블릿', width: 1024, height: 768 }, { n: '세로 태블릿', width: 800, height: 1280 }, { n: '폰 가로', width: 800, height: 360, scroll: 1 }, { n: '세로 폰', width: 390, height: 844, scroll: 1 }]) {
          await page.setViewportSize({ width: vp.width, height: vp.height }); await sleep(300); await closeOv();
          await P(() => document.querySelector('#bPet').click()); await sleep(1500);
          const r = await P(sc => { const b = document.querySelector('#pList .pr button[data-u]'); if (!b) return { none: 1, on: !!document.querySelector('#pets.on') }; if (sc) b.scrollIntoView({ block: 'center' });
            const q = b.getBoundingClientRect(), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
            const card = document.querySelector('#tv').parentElement;
            return { hit: !!h && (h === b || b.contains(h)), h: Math.round(q.height), top: Math.round(q.top), in: q.top >= 0 && q.bottom <= innerHeight && q.left >= 0 && q.right <= innerWidth, tv: Math.round(document.querySelector('#tv').getBoundingClientRect().height),
              at: h ? (h.tagName + '#' + h.id + '.' + String(h.className).slice(0, 20)) : null, card: Math.round(card.getBoundingClientRect().height), kids: [...card.children].map(e => (e.id || e.className || e.tagName).toString().slice(0, 8) + ':' + Math.round(e.getBoundingClientRect().height)).join(',') }; }, !!vp.scroll);
          gotV.pets.push(vp.n + ':' + (r.none ? '없음' : (r.hit && r.in ? 'ok' : 'X') + r.h + '/' + r.tv));
          if (r.none || !r.hit || !r.in || r.h < 44) badV.push(`${vp.n} ${vp.width}x${vp.height} 놓아주기 ${JSON.stringify(r)}`);
          if (vp.n === '폴드 펼침 세로') await shot('v135-pets-fold');
          await closeOv();
        }
        await page.setViewportSize({ width: 800, height: 360 });
        if (errs.length) badV.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        const e135 = await P(() => __dbg.V135.err); if (e135) badV.push('v1.36 코드 오류 ' + String(e135).slice(0, 200));
        gotV.v = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotV.v !== 13) badV.push('저장 버전 ' + gotV.v);
      } catch (e) { badV.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('잘 보이는 친구들(v1.36): 등 뒤 친구 안 잡힘·바라보면 동그라미·작은 곤충 크게·손 도구=장비·새총으로 새 잡기·신비한 친구 그림·폴드/태블릿 사육장 놓아주기', !badV.length, badV.length ? badV.join(' / ').slice(0, 2000) : JSON.stringify(gotV).slice(0, 420));
      console.log('  v1.36 점검 값 ' + JSON.stringify(gotV).slice(0, 1500));
    }
    // ---------- 1-9e) 손에 닿는 세상 (v1.37): 풀 눕기·덤불/나무 흔들림, 돌 충돌, 집 문 열고 닫기, 신비한 세계 버섯 ----------
    {
      const badW = [], gotW = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('korea')); await sleep(4000); await closeOv();
        if (!(await P(() => !!window.__dbg.S136))) throw new Error('S136 없음');
        gotW.sh = await P(() => ({ grass: __dbg.S136.grass, leaf: __dbg.S136.leaf, doors: __dbg.S136.doorOut }));
        if (!gotW.sh.grass || !gotW.sh.leaf) badW.push('풀·잎 흔들림 셰이더 ' + JSON.stringify(gotW.sh));
        await sleep(600);
        gotW.pl = await P(() => { const u = __dbg.U136.pl.value, p = __dbg.player; return +(Math.hypot(u.x - p.x, u.y - p.z)).toFixed(2); });
        if (!(gotW.pl < 0.5)) badW.push('풀에 플레이어 위치 안 감 ' + gotW.pl);
        // 나무 쪽으로 걸어가 부딪히면 흔들려요
        const sh0 = await P(() => __dbg.S136.shk);
        gotW.tree = await P(() => { const p = __dbg.player; const ts = __dbg.trees().filter(t => !__dbg.isWater(t.x, t.z)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); const t = ts[0]; if (!t) return null;
          p.x = t.x + (t.rb || 0.4) + 0.6; p.z = t.z; p.yaw = Math.atan2(1, 0); p.pitch = 0; return { kind: t.kind, rb: t.rb }; });
        if (!gotW.tree) badW.push('나무 없음');
        else {
          // v1.83: 느린 환경에서 8초 안에 못 닿거나(몇 초에 한 화면) 창이 떠 멈춰 흔들림을 놓쳤어요 → 0.6m 앞에서, 창을 닫으며 20초까지
          await page.keyboard.down('KeyW'); await page.waitForFunction(s => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return __dbg.S136.shk > s; }, sh0, { timeout: 20000, polling: 200 }).catch(() => {}); await page.keyboard.up('KeyW');
          gotW.shk = await P(() => __dbg.S136.shk);
          if (!(gotW.shk > sh0)) badW.push('나무에 부딪혀도 안 흔들림');
          await sleep(400); await shot('v136-tree');
        }
        // 돌 위에 서면 밀려나요
        gotW.stone = await P(() => { const L = __dbg.stones().filter(s => s.lift === 0 && s.mesh.visible), far = s => L.every(o => o === s || Math.hypot(o.x - s.x, o.z - s.z) > 2.5) && __dbg.W.trees.every(t => Math.hypot(t.x - s.x, t.z - s.z) > 2.5); const s = L.find(far) || L[0]; if (!s) return null; const p = __dbg.player; p.x = s.x + 0.05; p.z = s.z; window.__s136 = s; return { r: +s.r.toFixed(2) }; });
        if (!gotW.stone) badW.push('들출 수 있는 돌 없음');
        else {
          await closeOv();
          await page.waitForFunction(() => { const s = window.__s136, p = __dbg.player; return Math.hypot(p.x - s.x, p.z - s.z) >= s.r * 0.75 + 0.18; }, null, { timeout: 8000, polling: 200 }).catch(() => {});
          gotW.stoneP = await P(() => __dbg.paused());
          gotW.stoneD = await P(() => { const s = window.__s136, p = __dbg.player; return +Math.hypot(p.x - s.x, p.z - s.z).toFixed(2); });
          if (gotW.stoneD < 0.3) gotW.stoneD2 = await P(() => { const s = window.__s136, p = __dbg.player; p.x = s.x + 0.05; p.z = s.z; __dbg.collide(); return +Math.hypot(p.x - s.x, p.z - s.z).toFixed(2); });
          if (!(gotW.stoneD >= gotW.stone.r * 0.75 + 0.18)) badW.push('돌을 그냥 통과 ' + JSON.stringify(gotW));
        }
        // 집 문: 들어갈 때 바깥 문이 열리고, 안에서 미닫이가 닫히고, 나올 때 열리고, 밖에서 문이 닫혀요
        const hi = await P(() => __dbg.HOMES.findIndex(h => h.type === 'house' && h.door136));
        if (hi < 0) badW.push('문 달린 집 없음 ' + JSON.stringify(gotW.sh));
        else {
          await P(i => { const h = __dbg.HOMES[i], p = __dbg.player; p.x = h.door.x; p.z = h.door.z; p.yaw = h.ry + Math.PI; __dbg.homeEnter(h); }, hi);
          await page.waitForFunction(i => __dbg.HOMES[i].door136.rotation.y < -0.2, hi, { timeout: 12000 }).catch(() => {});
          gotW.open = await P(i => +__dbg.HOMES[i].door136.rotation.y.toFixed(2), hi);
          if (!(gotW.open < -0.2)) badW.push('들어갈 때 문이 안 열림 ' + gotW.open);
          await shot('v136-door-open');
          await page.waitForFunction(() => __dbg.HOME.on, null, { timeout: 15000 });
          await page.waitForFunction(() => __dbg.S136.doorIn > 0, null, { timeout: 5000 }).catch(() => {});
          await page.waitForFunction(() => { const d = __dbg.HOME.I && __dbg.HOME.I.d136; return d && Math.abs(d[0].position.x - d[0].userData.x136) <= 0.05; }, null, { timeout: 15000, polling: 200 }).catch(() => {});
          gotW.inside = await P(() => { const d = __dbg.HOME.I && __dbg.HOME.I.d136; return d ? +Math.abs(d[0].position.x - d[0].userData.x136).toFixed(2) : null; });
          if (gotW.inside === null || gotW.inside > 0.05) badW.push('집 안 미닫이문이 안 닫힘 ' + gotW.inside);
          // v1.83: 느린 환경에서는 문이 열린 화면과 집이 치워지는 화면 사이를 못 읽어 null이 나왔어요 → 페이지 안에서 30ms마다 가장 크게 열린 값을 기록
          await P(() => { window.__sl137 = null; const t0 = performance.now(); const f = () => { const d = __dbg.HOME.I && __dbg.HOME.I.d136; if (d) window.__sl137 = Math.max(window.__sl137 || 0, Math.abs(d[0].position.x - d[0].userData.x136)); if (!(window.__sl137 > 0.1) && performance.now() - t0 < 15000) setTimeout(f, 30); }; f(); __dbg.homeLeave(); });
          await page.waitForFunction(() => window.__sl137 > 0.1 || !__dbg.HOME.on, null, { timeout: 15000, polling: 100 }).catch(() => {});
          await page.waitForFunction(() => window.__sl137 > 0.1, null, { timeout: 3000, polling: 100 }).catch(() => {});
          gotW.slide = await P(() => window.__sl137 == null ? null : +window.__sl137.toFixed(3));
          // 위에서 0.1을 넘을 때까지 기다렸으니, 반올림 때문에 딱 0.1로 보여도 열린 거예요
          if (!(gotW.slide >= 0.09)) badW.push('나갈 때 미닫이문이 안 열림 ' + gotW.slide);
          await page.waitForFunction(() => !__dbg.HOME.on, null, { timeout: 15000 });
          await sleep(200);
          gotW.outOpen = await P(i => +__dbg.HOMES[i].door136.rotation.y.toFixed(2), hi);
          await page.waitForFunction(i => Math.abs(__dbg.HOMES[i].door136.rotation.y) < 0.05, hi, { timeout: 8000 }).catch(() => {});
          gotW.outClosed = await P(i => +__dbg.HOMES[i].door136.rotation.y.toFixed(2), hi);
          if (!(gotW.outOpen < -0.2) || Math.abs(gotW.outClosed) > 0.05) badW.push('나온 뒤 바깥 문 열림→닫힘 아님 ' + gotW.outOpen + '→' + gotW.outClosed);
        }
        // 신비한 세계 버섯
        await P(() => __dbg.anomEnter()); await page.waitForFunction(() => __dbg.FAIRY.on, null, { timeout: 20000 }).catch(() => {}); await sleep(1500);
        gotW.mush = await P(() => __dbg.S136.mush);
        if (!(gotW.mush >= 10)) badW.push('새 버섯 ' + gotW.mush);
        await P(() => { const p = __dbg.player; p.x = -58; p.z = -56; p.yaw = 0.6; p.pitch = 0.05; }); await sleep(1500); await shot('v136-mushroom');
        await P(() => __dbg.anomExit()); await sleep(1500);
        if (errs.length) badW.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        const e136 = await P(() => __dbg.S136.err); if (e136) badW.push('v1.37 코드 오류 ' + String(e136).slice(0, 1000));
        gotW.v = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotW.v !== 13) badW.push('저장 버전 ' + gotW.v);
      } catch (e) { badW.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('손에 닿는 세상(v1.37): 풀·잎 흔들림·나무에 부딪히면 흔들림·돌 충돌·집 문 열고 닫기·신비한 세계 버섯', !badW.length, badW.length ? badW.join(' / ').slice(0, 1600) : JSON.stringify(gotW).slice(0, 420));
      console.log('  v1.37 점검 값 ' + JSON.stringify(gotW).slice(0, 1200));
    }
    // ---------- 1-9f) 두근두근 보물 파기 (v1.38): 등급 뽑기 비율·14번 보장, 흙덩이 빛 오르기, 보물 카드, 빛기둥, 같은 보물 코인, 보물 상자, 여러 화면 ----------
    {
      const badX = [], gotX = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('korea')); await sleep(4000); await closeOv();
        if (!(await P(() => !!window.__dbg.V137))) throw new Error('V137 없음');
        // 비율과 보장(저장은 되돌려요)
        gotX.roll = await P(() => { const save0 = JSON.parse(localStorage.getItem('summer-catch-v1')); const cnt = [0, 0, 0, 0, 0, 0]; let run = 0, maxRun = 0;
          for (let i = 0; i < 3000; i++) { const r = __dbg.trRoll(null); cnt[r.it.t]++; if (r.it.t >= 3) run = 0; else { run++; maxRun = Math.max(maxRun, run); } }
          localStorage.setItem('summer-catch-v1', JSON.stringify(save0)); return { cnt, maxRun, pool: __dbg.trPool().length, all: __dbg.TR137.length }; });
        const c = gotX.roll.cnt;
        if (!(c[1] > c[2] && c[2] > c[3] && c[3] > c[4] && c[4] >= c[5] && c[5] > 0)) badX.push('등급 비율 ' + JSON.stringify(c));
        if (!(gotX.roll.maxRun <= 14)) badX.push('14번 보장 안 됨 ' + gotX.roll.maxRun);
        await P(() => { __dbg.V137.force = null; });
        // 둔덕 하나를 골라 아주 희귀 보물을 꺼내요
        const spot = await P(() => { const p = __dbg.player; const L = __dbg.UND.spots.filter(s => !s.hole).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); const s = L[0]; if (!s) return null; p.x = s.x + 1.2; p.z = s.z; p.yaw = Math.PI / 2; return { x: +s.x.toFixed(1), z: +s.z.toFixed(1), i: __dbg.UND.spots.indexOf(s) }; });
        if (!spot) throw new Error('흙 둔덕 없음');
        const coin0 = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).coins);
        await P(i => { __dbg.V137.force = { t: 4 }; __dbg.digDone(__dbg.UND.spots[i]); __dbg.V137.force = null; }, spot.i);
        gotX.v = await P(() => { const V = __dbg.UND.view; return V && V.tr ? { id: V.tr.id, t: V.tr.t, isNew: V.isNew, dur: +V.dur.toFixed(2) } : null; });
        if (!gotX.v || gotX.v.t !== 4) badX.push('보물 흙덩이 안 나옴 ' + JSON.stringify(gotX.v));
        // v1.83: 첫 보물 업적 창 등이 뜨면 paused()라 땅속 보기 시간이 멈춰 카드가 안 떴어요(#tr137 show false·옛 NEW 글) → 기다리는 동안 창을 닫아요
        await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const V = __dbg.UND.view; return !V || V.shown >= 2; }, null, { timeout: 60000, polling: 200 }).catch(() => {});
        gotX.mid = await P(() => { const V = __dbg.UND.view; return V ? { shown: V.shown, on: document.querySelector('#digV').classList.contains('on') } : null; });
        if (!gotX.mid || !(gotX.mid.shown >= 2) || !gotX.mid.on) badX.push('빛 등급 오르기 ' + JSON.stringify(gotX.mid));
        await shot('v137-dig-suspense');
        // v1.83: 느린 CI는 한 화면 dt가 짧게 잘려 땅속 보기(약 4.8초)가 90초 넘게 걸리기도 했어요. 빛 오르기는 위에서 봤으니 끝 무렵으로 넘겨요(열림·빛기둥·카드는 게임이 그대로 해요)
        await P(() => { const V = __dbg.UND.view; if (V && V.tr) V.t = Math.max(V.t, V.dur); });
        // 보이는 프레임에서 바로 읽어 느린 환경에서도 카드를 놓치지 않아요.
        const cardHandle = await page.waitForFunction(() => {
          document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); });
          const el = document.querySelector('#tr137'); if (!el.classList.contains('show') || !el.textContent) return false;
          const r = el.getBoundingClientRect(); return { show: true, txt: el.textContent.slice(0,60), beams: __dbg.V137.beams.length, x0: Math.round(r.left), y0: Math.round(r.top), x1: Math.round(r.right), y1: Math.round(r.bottom), vw: innerWidth, vh: innerHeight };
        }, null, { timeout: 90000, polling: 100 });
        gotX.card = await cardHandle.jsonValue(); await cardHandle.dispose();
        if (!gotX.card.show || !gotX.card.txt.includes('NEW')) badX.push('보물 카드 ' + JSON.stringify(gotX.card));
        if (!(gotX.card.beams > 0)) badX.push('빛기둥 없음');
        await shot('v137-dig-card');
        gotX.saved = await P(id => (JSON.parse(localStorage.getItem('summer-catch-v1')).dig.tr || {})[id] | 0, gotX.v && gotX.v.id);
        if (gotX.saved !== 1) badX.push('보물 저장 ' + gotX.saved);
        await page.waitForFunction(() => !document.querySelector('#tr137').classList.contains('on'), null, { timeout: 30000 }).catch(() => badX.push('보물 카드가 안 사라짐'));
        // 같은 보물이 또 나오면 코인
        if (gotX.v) {
          // 느린 환경에서는 첫 카드의 show가 남아 있어 아래 기다림이 옛 카드(NEW)를 읽었음(v1.67) → 먼저 숨기고 시작
          await P(() => __dbg.trCardHide()); await page.waitForFunction(() => !document.querySelector('#tr137').classList.contains('show'), null, { timeout: 10000 }).catch(() => {});
          await closeOv(); await page.waitForFunction(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return !__dbg.paused(); }, null, { timeout: 20000, polling: 200 }).catch(() => {});
          await P(({ i, id }) => { __dbg.V137.force = { t: 4, id }; __dbg.digDone(__dbg.UND.spots[i]); __dbg.V137.force = null; const V = __dbg.UND.view; if (V && V.tr) V.t = Math.max(V.t, V.dur); }, { i: spot.i, id: gotX.v.id });
          // v1.71: 느린 환경에서 show가 켜진 뒤 글이 늦게 바뀌어 옛 카드(NEW)를 읽었음 → 저장이 2가 되고 글에서 NEW가 빠질 때까지 기다림(진짜로 NEW가 남으면 시간이 지나 실패)
          // v1.83: 느린 환경에서는 저장(localStorage)이 카드보다 늦게 써져 둘을 같은 순간에 못 봤어요 → 게임 안 기록으로 보고, 카드가 보이면 숨는 시간을 늘려 놓쳐도 다시 읽게 해요(저장은 아래에서 따로 확인)
          await page.waitForFunction(id => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); const c = document.querySelector('#tr137'); const n = (__dbg.save.dig.tr || {})[id] | 0; if (c.classList.contains('show') && __dbg.V137.card) __dbg.V137.card.ms = 60000; return c.classList.contains('show') && n === 2 && !c.textContent.includes('NEW'); }, gotX.v.id, { timeout: 90000, polling: 100 }).catch(() => {});
          await page.waitForFunction(id => (JSON.parse(localStorage.getItem('summer-catch-v1')).dig.tr || {})[id] === 2, gotX.v.id, { timeout: 30000, polling: 200 }).catch(() => {});
          gotX.dup = await P(id => { const s = JSON.parse(localStorage.getItem('summer-catch-v1')); return { n: s.dig.tr[id] | 0, coins: s.coins, txt: document.querySelector('#tr137').textContent.slice(0, 80) }; }, gotX.v.id);
          if (gotX.dup.n !== 2 || !(gotX.dup.coins - coin0 >= 40) || gotX.dup.txt.includes('NEW')) badX.push('같은 보물 ' + JSON.stringify(gotX.dup) + ' coin0 ' + coin0);
          await P(() => __dbg.trCardHide()); await sleep(400);
        }
        // 여러 화면에서 카드가 화면 안에 다 보여요
        gotX.vp = [];
        for (const vp of [{ width: 690, height: 829 }, { width: 829, height: 690 }, { width: 1024, height: 768 }, { width: 800, height: 1280 }, { width: 360, height: 780 }, { width: 780, height: 360 }]) {
          await page.setViewportSize(vp); await sleep(500);
          const r = await P(() => { __dbg.trCard({ tr: __dbg.TR137.find(x => x.t === 5), isNew: true, dup: 0, set: { c: 3000, s: 60 } }); if (__dbg.V137.card) __dbg.V137.card.ms = 60000; const el = document.querySelector('#tr137'), t0 = performance.now(); return new Promise(res => { const f = () => { const e = el.getBoundingClientRect(); if (e.width < el.offsetWidth * 0.97 && performance.now() - t0 < 10000) return setTimeout(f, 150); res({ x0: Math.round(e.left), y0: Math.round(e.top), x1: Math.round(e.right), y1: Math.round(e.bottom), vw: innerWidth, vh: innerHeight }); }; setTimeout(f, 300); }); });
          const ok = r.x0 >= 0 && r.y0 >= 0 && r.x1 <= r.vw && r.y1 <= r.vh && r.x1 - r.x0 >= 200;
          gotX.vp.push(vp.width + 'x' + vp.height + (ok ? ' ok' : ' ' + JSON.stringify(r)));
          if (!ok) badX.push('카드 화면 밖 ' + vp.width + 'x' + vp.height + ' ' + JSON.stringify(r));
          if (vp.width === 780) await shot('v137-card-landscape');
          await P(() => __dbg.trCardHide()); await sleep(350);
        }
        await page.setViewportSize({ width: 800, height: 360 }); await sleep(400);
        // 도감 땅속 탭 아래 보물 상자
        gotX.dex = await P(() => { document.querySelector('#bDex').click(); document.querySelector('#dTabs [data-r="under"]')?.click(); const all = document.querySelectorAll('#dGrid .trC').length, has = document.querySelectorAll('#dGrid .trC:not(.no)').length; return { box: !!document.querySelector('#dGrid .trBox'), all, has, n: __dbg.TR137.length }; });
        if (!gotX.dex.box || gotX.dex.all !== gotX.dex.n || gotX.dex.has < 1) badX.push('보물 상자 ' + JSON.stringify(gotX.dex));
        await shot('v137-dex-box'); await closeOv();
        if (errs.length) badX.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        const e137 = await P(() => __dbg.V137.err); if (e137) badX.push('v1.38 코드 오류 ' + String(e137).slice(0, 300));
        gotX.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotX.sv !== 13) badX.push('저장 버전 ' + gotX.sv);
      } catch (e) { badX.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('두근두근 보물 파기(v1.38): 등급 비율·14번 보장·빛 오르기·보물 카드·빛기둥·같은 보물 코인·보물 상자·여러 화면', !badX.length, badX.length ? badX.join(' / ').slice(0, 1600) : JSON.stringify(gotX).slice(0, 420));
      console.log('  v1.38 점검 값 ' + JSON.stringify(gotX).slice(0, 1400));
    }
    // ---------- 1-9g) 하늘 마을 가는 길 (v1.39): 통통 버섯 계단 → 하늘 마을, 요정 날개, 날기·내려앉기, 무지개 미끄럼틀, 날기 버튼 여러 화면 ----------
    {
      const badY = [], gotY = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('korea')); await sleep(3000); await closeOv();
        if (!(await P(() => !!window.__dbg.SKY))) throw new Error('SKY 없음');
        gotY.realNo = await P(() => ({ isl: !!__dbg.SKY.isl, btn: getComputedStyle(document.querySelector('#fly139')).display }));
        if (gotY.realNo.isl || gotY.realNo.btn !== 'none') badY.push('현실 지역에 하늘 마을·날기 버튼 ' + JSON.stringify(gotY.realNo));
        await P(() => __dbg.anomEnter()); await page.waitForFunction(() => __dbg.FAIRY.on && __dbg.SKY.isl, null, { timeout: 25000 }).catch(() => {}); await sleep(1500); await closeOv();
        gotY.build = await P(() => ({ isl: !!__dbg.SKY.isl, caps: __dbg.SKY.caps.length, gate: !!__dbg.SKY.gate, shrine: !!__dbg.SKY.shrine, curve: !!__dbg.SKY.curve }));
        if (!gotY.build.isl || gotY.build.caps !== 8 || !gotY.build.gate || !gotY.build.shrine) badY.push('하늘 마을 만들기 ' + JSON.stringify(gotY.build));
        // 첫 버섯 발판에 올라서면 통통 → 하늘 마을
        await P(() => { const c = __dbg.SKY.caps[0], p = __dbg.player; p.x = c.x - 3; p.z = c.z; p.yaw = Math.atan2(-(c.x - p.x), -(c.z - p.z)); p.pitch = 0.1; }); await sleep(600); await shot('v139-stairs');
        await P(() => { const c = __dbg.SKY.caps[0], p = __dbg.player; p.x = c.x; p.z = c.z; });
        await page.waitForFunction(() => __dbg.SKY.stand === 'isl', null, { timeout: 40000 }).catch(() => {});
        gotY.up = await P(() => ({ stand: __dbg.SKY.stand, b: __dbg.SKY.bounce, camY: +__dbg.camera.position.y.toFixed(1), top: __dbg.SKYV.y }));
        if (gotY.up.stand !== 'isl' || gotY.up.b < 8 || Math.abs(gotY.up.camY - gotY.up.top - 1.3) > 0.6) badY.push('통통 계단으로 하늘 마을 ' + JSON.stringify(gotY.up));
        await sleep(800); await shot('v139-village');
        // 섬 밖으로 걸어 나가도 안 떨어져요
        gotY.edge = await P(() => { const V = __dbg.SKYV, G = __dbg.SKY.gate, p = __dbg.player; const a = Math.atan2(G.z - V.z, G.x - V.x) + Math.PI / 2; p.x = V.x + Math.cos(a) * (V.r + 3); p.z = V.z + Math.sin(a) * (V.r + 3); return 1; });
        await sleep(700); /* 느린 CI에서는 몇 프레임 늦게 안쪽으로 돌아와요 */
        await page.waitForFunction(() => Math.hypot(__dbg.player.x - __dbg.SKYV.x, __dbg.player.z - __dbg.SKYV.z) <= 14.2, null, { timeout: 10000, polling: 200 }).catch(() => {});
        gotY.edgeD = await P(() => +Math.hypot(__dbg.player.x - __dbg.SKYV.x, __dbg.player.z - __dbg.SKYV.z).toFixed(1));
        if (!(gotY.edgeD <= 14.2)) badY.push('하늘 마을 밖으로 떨어짐 ' + gotY.edgeD);
        // 요정 날개 나무
        await P(() => { const s = __dbg.SKY.shrine, p = __dbg.player; p.x = s.x + 1.6; p.z = s.z; });
        await page.waitForFunction(() => JSON.parse(localStorage.getItem('summer-catch-v1')).sky139?.wing === 1, null, { timeout: 8000 }).catch(() => {});
        gotY.wing = await P(() => ({ save: JSON.parse(localStorage.getItem('summer-catch-v1')).sky139, btn: getComputedStyle(document.querySelector('#fly139')).display }));
        if (!gotY.wing.save || gotY.wing.save.wing !== 1 || gotY.wing.btn === 'none') badY.push('요정 날개 받기 ' + JSON.stringify(gotY.wing));
        // 날기: 위를 보며 앞으로 → 높이 올라가요
        await closeOv();
        await P(() => document.querySelector('#fly139').click()); await sleep(300);
        const y0 = await P(() => __dbg.SKY.py);
        await P(() => { const p = __dbg.player, V = __dbg.SKYV; p.yaw = Math.atan2(-(V.x - p.x), -(V.z - p.z)) + Math.PI; p.pitch = 0.7; });
        await page.keyboard.down('KeyW'); await sleep(2500); await page.keyboard.up('KeyW');
        gotY.fly = await P(() => ({ on: __dbg.SKY.fly, py: +__dbg.SKY.py.toFixed(1), btn: document.querySelector('#fly139').textContent }));
        gotY.y0 = +y0.toFixed(1);
        if (!gotY.fly.on || !(gotY.fly.py > y0 + 0.8) || !gotY.fly.btn.includes('내리기')) badY.push('날기 ' + JSON.stringify(gotY.fly) + ' y0 ' + gotY.y0);
        await shot('v139-flying');
        // 내리기: 땅 위면 땅으로
        await P(() => { const p = __dbg.player; p.x = -10; p.z = 30; }); await sleep(300);
        await P(() => document.querySelector('#fly139').click());
        await page.waitForFunction(() => !__dbg.SKY.anim && !__dbg.SKY.fly, null, { timeout: 8000 }).catch(() => {});
        // 느린 CI에서는 눈높이가 땅에 맞춰 내려오는 데 시간이 더 걸려요
        await page.waitForFunction(() => Math.abs(__dbg.camera.position.y - __dbg.gT139(__dbg.player.x, __dbg.player.z) - 1.3) < 0.35, null, { timeout: 6000, polling: 200 }).catch(() => {});
        gotY.land = await P(() => ({ fly: __dbg.SKY.fly, stand: __dbg.SKY.stand, dy: +(__dbg.camera.position.y - __dbg.gT139(__dbg.player.x, __dbg.player.z)).toFixed(2) }));
        if (gotY.land.fly || gotY.land.stand !== null || Math.abs(gotY.land.dy - 1.3) > 0.4) badY.push('내려앉기 ' + JSON.stringify(gotY.land));
        // 무지개 미끄럼틀: 하늘 마을 무지개 문 → 땅
        await P(() => { const c = __dbg.SKY.caps[0], p = __dbg.player; p.x = c.x; p.z = c.z; });
        await page.waitForFunction(() => __dbg.SKY.stand === 'isl', null, { timeout: 40000 }).catch(() => {});
        await P(() => { const G = __dbg.SKY.gate, V = __dbg.SKYV, p = __dbg.player; p.x = V.x + (G.x - V.x) * 0.95; p.z = V.z + (G.z - V.z) * 0.95; });
        await page.waitForFunction(() => __dbg.SKY.anim && __dbg.SKY.anim.k === 'slide', null, { timeout: 5000 }).catch(() => {});
        gotY.slideOn = await P(() => !!(__dbg.SKY.anim && __dbg.SKY.anim.k === 'slide'));
        await sleep(1500); await shot('v139-slide');
        await page.waitForFunction(() => !__dbg.SKY.anim && __dbg.SKY.stand === null, null, { timeout: 60000 }).catch(() => {});
        await page.waitForFunction(() => Math.abs(__dbg.camera.position.y - __dbg.gT139(__dbg.player.x, __dbg.player.z) - 1.3) < 0.4, null, { timeout: 20000, polling: 200 }).catch(() => {});
        gotY.down = await P(() => ({ stand: __dbg.SKY.stand, dy: +(__dbg.camera.position.y - __dbg.gT139(__dbg.player.x, __dbg.player.z)).toFixed(2), slide: JSON.parse(localStorage.getItem('summer-catch-v1')).sky139.slide }));
        if (!gotY.slideOn || gotY.down.stand !== null || Math.abs(gotY.down.dy - 1.3) > 0.4 || !(gotY.down.slide >= 1)) badY.push('무지개 미끄럼틀 ' + JSON.stringify(gotY.down) + ' on ' + gotY.slideOn);
        // 날기 버튼: 여러 화면에서 보이고 잡기·그물 버튼과 안 겹쳐요
        gotY.vp = [];
        for (const vp of [{ width: 780, height: 360 }, { width: 360, height: 780 }, { width: 690, height: 829 }, { width: 829, height: 690 }, { width: 1024, height: 768 }, { width: 800, height: 1280 }]) {
          await page.setViewportSize(vp); await sleep(500);
          const r = await P(() => { const R = s => { const e = document.querySelector(s); if (!e || getComputedStyle(e).display === 'none') return null; const b = e.getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }; };
            const f = R('#fly139'), others = ['#act', '#shoot', '#bBag', '#mini', '#joy'].map(s => [s, R(s)]).filter(x => x[1]);
            const hit = others.filter(([s, o]) => f && !(f.x1 <= o.x0 || o.x1 <= f.x0 || f.y1 <= o.y0 || o.y1 <= f.y0)).map(x => x[0]);
            return { f, hit, vw: innerWidth, vh: innerHeight }; });
          const ok = r.f && r.f.x0 >= 0 && r.f.y0 >= 0 && r.f.x1 <= r.vw && r.f.y1 <= r.vh && !r.hit.length;
          gotY.vp.push(vp.width + 'x' + vp.height + (ok ? ' ok' : ' ' + JSON.stringify(r)));
          if (!ok) badY.push('날기 버튼 ' + vp.width + 'x' + vp.height + ' ' + JSON.stringify(r));
        }
        await page.setViewportSize({ width: 800, height: 360 }); await sleep(300);
        await P(() => __dbg.anomExit()); await sleep(2000);
        gotY.after = await P(() => ({ fly: __dbg.SKY.fly, stand: __dbg.SKY.stand, btn: getComputedStyle(document.querySelector('#fly139')).display }));
        if (gotY.after.fly || gotY.after.stand !== null || gotY.after.btn !== 'none') badY.push('현실로 돌아온 뒤 ' + JSON.stringify(gotY.after));
        if (errs.length) badY.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        const e139 = await P(() => __dbg.SKY.err); if (e139) badY.push('v1.39 코드 오류 ' + String(e139).slice(0, 300));
        gotY.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotY.sv !== 13) badY.push('저장 버전 ' + gotY.sv);
      } catch (e) { badY.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('하늘 마을 가는 길(v1.39): 통통 버섯 계단·하늘 마을·섬 가장자리·요정 날개·날기/내려앉기·무지개 미끄럼틀·날기 버튼 여러 화면', !badY.length, badY.length ? badY.join(' / ').slice(0, 1600) : JSON.stringify(gotY).slice(0, 420));
      console.log('  v1.39 점검 값 ' + JSON.stringify(gotY).slice(0, 1400));
    }
    // ---------- 1-9h) 하늘 드래곤 (v1.40): 하늘 마을 둘레에 2마리, 땅에서는 못 잡음, 세 번째 달아나면 숨 고르기, 날아가서 잡기, 도감 8종 ----------
    {
      const badD = [], gotD = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('korea')); await sleep(3000); await closeOv();
        gotD.myth = await P(() => ({ n: __dbg.MYTH.length, sk: !!__dbg.MYTH.find(s => s.id === 'skydragon'), ach: __dbg.SKD ? 1 : 0 }));
        if (gotD.myth.n < 8 || !gotD.myth.sk) badD.push('신비한 친구 8종 ' + JSON.stringify(gotD.myth));
        await P(() => __dbg.anomEnter()); await page.waitForFunction(() => __dbg.FAIRY.on && __dbg.SKY.isl, null, { timeout: 25000 }).catch(() => {}); await sleep(1500); await closeOv();
        // 하늘 마을 근처로 가면 하늘 드래곤 2마리가 높은 하늘에
        await P(() => { const p = __dbg.player; p.x = __dbg.SKD.cx + 4; p.z = __dbg.SKD.cz + 36; __dbg.manage(false); });
        await page.waitForFunction(() => __dbg.crs().filter(c => c.sk140 && !c.gone).length >= 2, null, { timeout: 10000 }).catch(() => {});
        await sleep(1500);
        gotD.sky = await P(() => { const L = __dbg.crs().filter(c => c.sk140 && !c.gone); return { n: L.length, minY: L.length ? +Math.min(...L.map(c => c.pos.y)).toFixed(1) : 0, top: __dbg.SKYV.y, art: !!(L[0] && L[0].art), len: L[0] ? +L[0].len.toFixed(2) : 0 }; });
        if (gotD.sky.n < 2 || gotD.sky.minY < gotD.sky.top - 10) badD.push('하늘 드래곤 2마리 높은 하늘 ' + JSON.stringify(gotD.sky));
        await P(() => { const V = __dbg.SKYV, L = __dbg.crs().filter(c => c.sk140 && !c.gone).sort((a, b) => Math.hypot(b.pos.x - V.x, b.pos.z - V.z) - Math.hypot(a.pos.x - V.x, a.pos.z - V.z)); window.__d140 = L[0] || null; if (L[0]) { L[0].sk140.tired = 600; L[0].vel.set(0, 0, 0); L[0].target.copy(L[0].pos); } });
        await P(() => { const c = (window.__d140 && !window.__d140.gone ? window.__d140 : null); if (!c) return; const p = __dbg.player; p.yaw = Math.atan2(-(c.pos.x - p.x), -(c.pos.z - p.z)); p.pitch = Math.atan2(c.pos.y - __dbg.camera.position.y, Math.hypot(c.pos.x - p.x, c.pos.z - p.z)); }); await sleep(800); await shot('v140-sky');
        // 땅에서는 너무 높아 못 잡아요
        gotD.ground = await P(() => { const c = (window.__d140 && !window.__d140.gone ? window.__d140 : null); if (!c) return null; const p = __dbg.player; p.x = c.pos.x; p.z = c.pos.z + 1; return 1; });
        await sleep(800);
        gotD.gFocus = await P(() => { const t = __dbg.findTarget(3.3, -1); return !!(t && t.sk140); });
        if (gotD.gFocus) badD.push('땅에서 하늘 드래곤이 잡힘');
        // 날개를 받고 날아올라 드래곤 옆으로 → 세 번째 달아날 때 숨 고르기 → 잡기
        await P(() => { __dbg.save.sky139.wing = 1; if (!__dbg.SKY.fly) __dbg.skyFlyToggle(); });
        await page.waitForFunction(() => __dbg.SKY.fly && !__dbg.SKY.anim, null, { timeout: 8000 }).catch(() => {});
        await P(() => { const c = (window.__d140 && !window.__d140.gone ? window.__d140 : null), p = __dbg.player; if (!c) return; c.sk140.tired = 60; c.vel.set(0, 0, 0); c.target.copy(c.pos); p.x = c.pos.x + 2; p.z = c.pos.z; __dbg.SKY.py = c.pos.y - 1.3; });
        await page.waitForFunction(() => { const c = (window.__d140 && !window.__d140.gone ? window.__d140 : null); return c && Math.abs(__dbg.camera.position.y - c.pos.y) < 2; }, null, { timeout: 8000 }).catch(() => {});
        gotD.flee = await P(() => { const c = (window.__d140 && !window.__d140.gone ? window.__d140 : null), p = __dbg.player; if (!c) return null; p.x = c.pos.x + 2; p.z = c.pos.z;
          const r = []; for (let i = 0; i < 3; i++) { c.cool = 0; c.sk140.tired = 0; __dbg.sk140Flee(c); r.push(c.sk140.tired > 0 ? 'T' : c.flee > 0 ? 'F' : '-'); if (i < 2) { c.flee = 0; } } return r.join(''); });
        if (gotD.flee !== 'FFT') badD.push('달아나기·숨 고르기 ' + gotD.flee);
        for (let k = 0; k < 6 && !(await P(() => !!document.querySelector('#catch.on,#mg.on'))); k++) {
          await P(k => { const c = (window.__d140 && !window.__d140.gone ? window.__d140 : null), p = __dbg.player; if (!c) return; if (!c._still) { c.sp = Object.assign(Object.create(c.sp), { catch: 1 }); c._still = 1; } for (const o of [...__dbg.crs()]) if (o !== c && !o.gone && Math.hypot(o.pos.x - c.pos.x, o.pos.z - c.pos.z) < 25) __dbg.removeCreature(o); c.sk140.tired = 60; c.vel.set(0, 0, 0); c.target.copy(c.pos);
            const a = k * 1.047 + 0.3; p.x = c.pos.x + Math.sin(a) * 1.6; p.z = c.pos.z + Math.cos(a) * 1.6;
            /* 하늘 섬 땅보다 충분히 높은 곳에서 시험해요(섬 땅이 눈과 드래곤 사이를 가리면 못 잡는 게 맞아요) */
            let gh = -99; for (let t = 0; t <= 4; t++) { const x = p.x + (c.pos.x - p.x) * t / 4, z = p.z + (c.pos.z - p.z) * t / 4; gh = Math.max(gh, __dbg.heightAt(x, z)); }
            if (c.pos.y < gh + 3.5) { c.pos.y = gh + 3.5; c.target.copy(c.pos); }
            __dbg.SKY.py = c.pos.y + c.h * 0.45 - 1.3; }, k);
          for (let j = 0; j < 25; j++) {
            const f = await P(() => { const c = (window.__d140 && !window.__d140.gone ? window.__d140 : null), p = __dbg.player, cam = __dbg.camera.position; if (!c) return 'gone'; c.vel.set(0, 0, 0); for (const o of [...__dbg.crs()]) if (o !== c && !o.gone && Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 25) __dbg.removeCreature(o); const dx = c.pos.x - p.x, dz = c.pos.z - p.z, d = Math.hypot(dx, dz); p.yaw = Math.atan2(-dx, -dz); p.pitch = Math.max(-1.2, Math.min(1.2, Math.atan2(c.pos.y + c.h * 0.45 - cam.y, Math.max(0.5, d)))); return __dbg.focus === c ? 'ok' : ''; });
            if (f) break; await sleep(300);
          }
          await shot('v140-near');
          await page.keyboard.press('Space');
          await page.waitForFunction(() => !!document.querySelector('#catch.on,#mg.on'), null, { timeout: 9000 }).catch(() => {});
          if (await P(() => !!document.querySelector('#catch.on') && !/드래곤/.test(document.querySelector('#cName')?.textContent || ''))) { gotD.other = (gotD.other || '') + (await P(() => document.querySelector('#cName')?.textContent || '')) + ' '; await page.click('#bFree').catch(() => P(() => document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')))); await sleep(600); }
        }
        gotD.caught = await P(() => document.querySelector('#catch.on') ? 'catch' : document.querySelector('#mg.on') ? 'mg' : '');
        if (!gotD.caught) badD.push('날아가서 하늘 드래곤 잡기 실패 ' + JSON.stringify(await P(() => { const c = (window.__d140 && !window.__d140.gone ? window.__d140 : null); const cam = __dbg.camera.position; return { focus: !!(__dbg.focus && __dbg.focus.sk140), fly: __dbg.SKY.fly, py: +__dbg.SKY.py.toFixed(1), cy: c ? +c.pos.y.toFixed(1) : null, camY: +cam.y.toFixed(1), camG: +__dbg.heightAt(cam.x, cam.z).toFixed(1), cG: c ? +__dbg.heightAt(c.pos.x, c.pos.z).toFixed(1) : null, st: c ? c.state : null, vis: c ? c.mesh.visible : null }; })));
        if (gotD.caught === 'catch') { gotD.cname = await P(() => document.querySelector('#cName')?.textContent || ''); await sleep(500); await shot('v140-caught'); await page.click('#bKeep').catch(() => {}); await sleep(800); gotD.dex = await P(() => !!__dbg.save.dex.skydragon); if (!gotD.dex) badD.push('도감에 하늘 드래곤 없음 (잡은 친구: ' + gotD.cname + ')'); }
        await closeOv();
        // 도감 신비한 친구 그림
        gotD.img = await P(() => new Promise(res => { const im = new Image(); im.onload = () => res(im.naturalWidth); im.onerror = () => res(0); im.src = 'art/rift/sp/skydragon.webp'; }));
        if (!(gotD.img > 100)) badD.push('하늘 드래곤 그림 ' + gotD.img);
        await P(() => { if (__dbg.SKY.fly) __dbg.skyFlyToggle(); }); await sleep(1500);
        await P(() => __dbg.anomExit()); await sleep(2000);
        gotD.after = await P(() => __dbg.crs().filter(c => c.sk140 && !c.gone).length);
        if (gotD.after) badD.push('현실로 돌아와도 하늘 드래곤 남음 ' + gotD.after);
        if (errs.length) badD.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        const e140 = await P(() => __dbg.SKD.err); if (e140) badD.push('v1.40 코드 오류 ' + String(e140).slice(0, 600));
        gotD.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotD.sv !== 13) badD.push('저장 버전 ' + gotD.sv);
      } catch (e) { badD.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('하늘 드래곤(v1.40): 하늘 마을 둘레 2마리·땅에서는 못 잡음·숨 고르기·날아가서 잡기·도감 8종·그림', !badD.length, badD.length ? badD.join(' / ').slice(0, 1600) : JSON.stringify(gotD).slice(0, 420));
      console.log('  v1.40 점검 값 ' + JSON.stringify(gotD).slice(0, 1400));
    }
    // ---------- 1-9i) 무지개 호수 물속 친구 (v1.41): 신비한 세계 물속에는 신비한 물속 친구 5종, 빛 방울, 도감 13종, 그림 ----------
    {
      const badW = [], gotW = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('korea')); await sleep(3000); await closeOv();
        gotW.sp = await P(() => { const ids = __dbg.FW141_IDS; return { n: __dbg.MYTH.length, ids: ids.filter(id => __dbg.MYTH.some(s => s.id === id) && __dbg.SPI[id] && __dbg.SPI[id].deep).length, ach: !!__dbg.ACH_BY.fwater };});
        if (gotW.sp.n !== 13 || gotW.sp.ids !== 5 || !gotW.sp.ach) badW.push('신비한 친구 13종·물속 5종 ' + JSON.stringify(gotW.sp));
        // 현실 세계에서는 원래 물속 표 그대로
        gotW.real = await P(() => { let k = 0; for (let i = 0; i < 60; i++) { const id = __dbg.deepRoll(__dbg.DEEP_T ? __dbg.DEEP_T.korea : [['mandarin', 1]]); if (__dbg.FW141_IDS.includes(id)) k++; } return k; });
        if (gotW.real) badW.push('현실 물속에 신비한 친구 ' + gotW.real);
        // 그림 10장(도감·들판)
        gotW.art = await P(() => Promise.all(__dbg.FW141_IDS.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(im.naturalWidth >= 256 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/rift/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotW.art !== 10) badW.push('그림 ' + gotW.art + '/10');
        await P(() => __dbg.anomEnter()); await page.waitForFunction(() => __dbg.FAIRY.on, null, { timeout: 25000 }).catch(() => {}); await sleep(1500); await closeOv();
        gotW.pools = await P(() => __dbg.DP.pools.map(p => ({ r: p.r, d: +__dbg.depthAt(p.x, p.z).toFixed(2) })));
        if (!gotW.pools.length || !(gotW.pools[0].d >= 1.3)) badW.push('신비한 세계 깊은 물 ' + JSON.stringify(gotW.pools));
        // 신비한 세계 물속 뽑기는 신비한 물속 친구만
        gotW.roll = await P(() => { const c = {}; for (let i = 0; i < 400; i++) { const id = __dbg.deepRoll(__dbg.DEEP_T ? __dbg.DEEP_T.korea : []); c[id] = (c[id] || 0) + 1; } return c; });
        const rk = Object.keys(gotW.roll);
        if (!rk.length || rk.some(k => !['prismdiscus', 'pearlclam', 'starsnail', 'moonarapaima', 'waterdragon'].includes(k)) || rk.length < 4) badW.push('뽑기 ' + JSON.stringify(gotW.roll));
        // 연못에 가서 물속 친구가 나오고, 빛 방울이 올라와요
        await P(() => { const p = __dbg.DP.pools[0], Pl = __dbg.player; Pl.x = p.x + p.r * 0.3; Pl.z = p.z; });
        await page.waitForFunction(() => __dbg.SW.on, null, { timeout: 30000 }).catch(() => {});
        await P(() => { for (let i = 0; i < 40 && __dbg.DP.list.filter(c => !c.gone && c.sp.myth).length < 4; i++) __dbg.deepSpawn(); });
        gotW.list = await P(() => { const L = __dbg.DP.list.filter(c => !c.gone); return { n: L.length, myth: L.filter(c => c.sp.myth).length, real: L.filter(c => !c.sp.myth).length, glow: L.filter(c => c.sp.glow && c.glow).length, glowSp: L.filter(c => c.sp.glow).length, art: L.filter(c => c.art).length, made: __dbg.FW141.made }; });
        if (!(gotW.list.myth >= 1) || gotW.list.real) badW.push('물속 친구 ' + JSON.stringify(gotW.list));
        if (gotW.list.glowSp && gotW.list.glow !== gotW.list.glowSp) badW.push('빛나는 친구가 안 빛남 ' + JSON.stringify(gotW.list));
        await page.waitForFunction(() => __dbg.FW141.bub.length > 0, null, { timeout: 40000, polling: 300 }).catch(() => badW.push('빛 방울 없음'));
        gotW.tip = await P(() => !!JSON.parse(localStorage.getItem('summer-catch-v1')).tips.fw141);
        if (!gotW.tip) badW.push('호숫가 알림 없음');
        await shot('v141-lake');
        // 도감 이상 탭: 신비한 친구 13칸
        gotW.dex = await P(() => { __dbg.save.dex.pearlclam = __dbg.save.dex.pearlclam || { n: 1, best: 10, rare: false }; document.querySelector('#bDex').click(); document.querySelector('#dTabs [data-r="rift"]')?.click(); const head = document.querySelector('#dGrid .mythHead'); return { head: head ? head.textContent : '', fw: __dbg.fw141Dex() }; });
        if (!/13/.test(gotW.dex.head) || gotW.dex.fw < 1) badW.push('도감 ' + JSON.stringify(gotW.dex));
        await shot('v141-dex'); await closeOv();
        await P(() => __dbg.anomExit()); await sleep(2000);
        gotW.after = await P(() => ({ bub: __dbg.FW141.bub.length, fairy: __dbg.FAIRY.on }));
        if (gotW.after.bub || gotW.after.fairy) badW.push('나온 뒤 ' + JSON.stringify(gotW.after));
        gotW.err = await P(() => __dbg.FW141.err);
        if (gotW.err) badW.push('오류 ' + String(gotW.err).slice(0, 600));
        if (errs.length) badW.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotW.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotW.sv !== 13) badW.push('저장 버전 ' + gotW.sv);
      } catch (e) { badW.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('무지개 호수 물속 친구(v1.41): 신비한 세계 물속 5종·현실 물속 그대로·빛 방울·호숫가 알림·도감 13종·그림', !badW.length, badW.length ? badW.join(' / ').slice(0, 1600) : JSON.stringify(gotW).slice(0, 420));
      console.log('  v1.41 점검 값 ' + JSON.stringify(gotW).slice(0, 1400));
    }
    // ---------- 1-9j) 깊은 바다 세계 (v1.42): 연못 바닥 소용돌이 → 바다 지도, 바다 친구 8종, 거품 마법, 돌아오기, 도감 ----------
    {
      const badS = [], gotS = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('korea')); await sleep(3000); await closeOv();
        gotS.sp = await P(() => ({ n: __dbg.SEA_L.length, sea: __dbg.SEA_L.filter(s => s.reg === 'sea' && s.deep && s.mode === 'swim').length, ach: !!(__dbg.ACH_BY.sea1 && __dbg.ACH_BY.seaall) }));
        if (gotS.sp.n !== 8 || gotS.sp.sea !== 8 || !gotS.sp.ach) badS.push('바다 친구 8종 ' + JSON.stringify(gotS.sp));
        gotS.art = await P(() => Promise.all(__dbg.SEA_IDS.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(im.naturalWidth >= 256 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/sea/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotS.art !== 16) badS.push('그림 ' + gotS.art + '/16');
        gotS.roll = await P(() => { const c = {}; for (let i = 0; i < 300; i++) { const id = __dbg.deepRoll(__dbg.SEA_T); c[id] = (c[id] || 0) + 1; } return c; });
        const sk = Object.keys(gotS.roll);
        if (sk.length < 5 || sk.some(k => !['moonjelly', 'butterflyfish', 'bluecrab', 'cleanershrimp', 'lobster', 'lanternfish', 'tuna', 'beluga'].includes(k))) badS.push('뽑기 ' + JSON.stringify(gotS.roll));
        gotS.portal = await P(() => { const o = __dbg.SEA.portal; return o ? { x: +o.x.toFixed(1), z: +o.z.toFixed(1), d: +__dbg.depthAt(o.x, o.z).toFixed(2) } : null; });
        if (!gotS.portal || !(gotS.portal.d >= 1.4)) badS.push('연못 소용돌이 ' + JSON.stringify(gotS.portal));
        // 소용돌이까지 잠수하면 깊은 바다로
        await P(() => { const o = __dbg.SEA.portal, Pl = __dbg.player; Pl.x = o.x + 0.3; Pl.z = o.z; });
        await page.waitForFunction(() => { const S = __dbg.SW; if (S.on) { S.d = 4; S.dn = 1; } return __dbg.SEA.on; }, null, { timeout: 120000, polling: 400 }).catch(() => badS.push('소용돌이로 못 들어감'));
        await P(() => { __dbg.SW.dn = 0; }); await sleep(2500); await closeOv();
        const vpSea = page.viewportSize();
        await page.setViewportSize({width:390, height:844});
        await page.waitForSelector('#seaBack.on', {state:'visible',timeout:20000});
        // 세로 전환 직후에는 가로 화면의 알림 위치가 남을 수 있어요. 긴 알림을 실제로 띄우고 세로 배치 완료를 기다려요.
        await P(() => __dbg.toast('깊은 바다에서 만난 친구를 도감에서 보고 연못으로 돌아가요', 30));
        await page.waitForFunction(() => __dbg.HUD1220.last.startsWith('390x844|') && __dbg.hudAudit1220().toast, null, {timeout:10000});
        const overlapped = await P(() => __dbg.hudAudit1220().bad.filter(x=>x.includes('#seaBack')));
        if(overlapped.length) badS.push(...overlapped);
        await page.setViewportSize(vpSea);
        gotS.in = await P(() => { const R = __dbg.reg(), Pl = __dbg.player, L = __dbg.crs().filter(c => !c.gone); return { sea: !!R.sea, terr: R.terrain, dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), land: L.filter(c => !c.sea142).length, seaN: L.filter(c => c.sea142).length, gate: !!__dbg.SEA.gate, btn: document.querySelector('#seaBack').classList.contains('on'), tipA: !!__dbg.save.tips.sea142a }; });
        if (!gotS.in.sea || gotS.in.terr !== 'sea' || !(gotS.in.dep > 3) || gotS.in.land || !gotS.in.gate || !gotS.in.btn) badS.push('깊은 바다 ' + JSON.stringify(gotS.in));
        if (!gotS.in.tipA) badS.push('소용돌이 알림 없음');
        await P(() => { for (let i = 0; i < 30; i++) __dbg.seaSpawn(); });
        gotS.list = await P(() => { const L = __dbg.DP.list.filter(c => !c.gone); return { n: L.length, sea: L.filter(c => c.sp.sea).length, other: L.filter(c => !c.sp.sea).length, glowSp: L.filter(c => c.sp.glow).length, glow: L.filter(c => c.sp.glow && c.glow).length, bot: L.filter(c => c.sp.bot).length }; });
        if (!(gotS.list.sea >= 6) || gotS.list.other) badS.push('바다 친구 나오기 ' + JSON.stringify(gotS.list));
        if (gotS.list.glowSp && gotS.list.glow !== gotS.list.glowSp) badS.push('빛나는 친구가 안 빛남 ' + JSON.stringify(gotS.list));
        await page.waitForFunction(() => __dbg.SW.under, null, { timeout: 40000 }).catch(() => badS.push('물속이 아님'));
        await sleep(4000);
        gotS.br = await P(() => ({ br: __dbg.SW.br, t: document.querySelector('#brT').textContent, bub: __dbg.SEA.bub.length }));
        if (gotS.br.br < 24) badS.push('거품 마법 ' + JSON.stringify(gotS.br));
        await shot('v142-sea');
        // 도감: 물속 탭 아래 깊은 바다 칸
        gotS.dex = await P(() => { __dbg.save.dex.moonjelly = __dbg.save.dex.moonjelly || { n: 1, best: 20, rare: false }; document.querySelector('#bDex').click(); document.querySelector('#dTabs [data-r="deep"]')?.click(); const h = document.querySelector('#dGrid .seaHead'); return { head: h ? h.textContent : '', cards: __dbg.SEA_IDS.filter(id => document.querySelector('#dGrid [data-s="' + id + '"]')).length, tab: document.querySelector('#dTabs [data-r="deep"]')?.textContent || '' }; });
        if (!/1\/8/.test(gotS.dex.head) || gotS.dex.cards !== 8) badS.push('도감 ' + JSON.stringify(gotS.dex));
        await shot('v142-dex'); await closeOv();
        // 돌아가기 버튼 → 연못가 땅 위
        await P(() => document.querySelector('#seaBack').click());
        await page.waitForFunction(() => !__dbg.SEA.on, null, { timeout: 30000 }).catch(() => badS.push('못 돌아옴'));
        await sleep(2500); await closeOv();
        gotS.back = await P(() => { const Pl = __dbg.player, R = __dbg.reg(); return { terr: R.terrain, sea: !!R.sea, land: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), portal: !!__dbg.SEA.portal, btn: document.querySelector('#seaBack').classList.contains('on'), fairy: __dbg.FAIRY.on }; });
        if (gotS.back.terr !== 'korea' || gotS.back.sea || gotS.back.land > 0 || !gotS.back.portal || gotS.back.btn || gotS.back.fairy) badS.push('돌아온 뒤 ' + JSON.stringify(gotS.back));
        // 바다에서 다른 지역으로 가면 바다가 풀려요
        await P(() => __dbg.seaEnter()); await page.waitForFunction(() => __dbg.SEA.on, null, { timeout: 20000 }).catch(() => badS.push('다시 못 들어감'));
        await sleep(1500); await P(() => __dbg.travel('jungle')); await sleep(3000); await closeOv();
        gotS.trav = await P(() => ({ on: __dbg.SEA.on, terr: __dbg.reg().terrain, portal: !!__dbg.SEA.portal }));
        if (gotS.trav.on || gotS.trav.terr !== 'jungle') badS.push('지역 이동 ' + JSON.stringify(gotS.trav));
        gotS.err = await P(() => __dbg.SEA.err);
        if (gotS.err) badS.push('오류 ' + String(gotS.err).slice(0, 600));
        if (errs.length) badS.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotS.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotS.sv !== 13) badS.push('저장 버전 ' + gotS.sv);
      } catch (e) { badS.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('깊은 바다 세계(v1.42): 연못 소용돌이·바다 지도·바다 친구 8종·거품 마법·돌아오기·지역 이동·도감·그림', !badS.length, badS.length ? badS.join(' / ').slice(0, 1600) : JSON.stringify(gotS).slice(0, 420));
      console.log('  v1.42 점검 값 ' + JSON.stringify(gotS).slice(0, 1400));
    }
  }

  // ---------- 5부) 지역마다 붙는 점검 (v1.43 로키부터): CI에서 4부와 나란히 돌아요(v1.64, 점검이 길어져서 나눔) ----------
  if (!QUICK && (!PART || PART === 5)) {
    // ---------- 1-9k) 캐나다 로키 산맥 (v1.43): 여섯 번째 지역, 친구 13종, 가문비나무 숲, 오두막, 캠프 사람 2명, 작은 구역 2곳 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['grizzly', 'dallsheep', 'beaver', 'graywolf', 'elk', 'marmot', 'amredsq', 'stellerjay', 'greatgrayowl', 'woodfrog', 'tigerswallow', 'trout', 'sockeye'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('rockies')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.RK143, sp = __dbg.SPECIES.filter(s => s.reg === 'rockies');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.filter(t => t.kind === 'spruce').length, snow: K.snow, peaks: K.peaks, cabin: K.cabin,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'rockies').length, zones: (__dbg.ZONES19.rockies || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="rockies"]'); const ok = !!b && /\/1[3-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'rockies' || g.terr !== 'rockies' || g.sp !== 13 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.trees >= 60) || !(g.peaks >= 10) || g.cabin < 1) badK.push('숲·봉우리·오두막 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/rockies/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/rockies/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        if (gotK.art !== 30) badK.push('그림 ' + gotK.art + '/30');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'rockies'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'rockies').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'rockies').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'rockies' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 나무와 오두막은 부딪혀요
        await shot('v143-rockies');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('rockies', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'rockies' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v143-zone' + k);
        }
        gotK.err = await P(() => __dbg.RK143.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('캐나다 로키 산맥(v1.43): 지역·친구 13종·그림·가문비 숲·봉우리·오두막·캠프 사람·작은 구역 2곳·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.43 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9l) 로키 다듬기 (v1.44): 로키 물속 친구 3종, 로키 보물 2가지, 카누 ----------
    {
      const badL = [], gotL = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('rockies')); await sleep(3500); await closeOv();
        gotL.d = await P(() => { const c = {}; for (let i = 0; i < 400; i++) { const id = __dbg.deepRoll(__dbg.DEEP_T.rockies); c[id] = (c[id] || 0) + 1; } const sp = ['laketrout', 'burbot', 'signalcray'].map(id => __dbg.SPI && __dbg.SPI[id] ? __dbg.SPI[id].reg : null); return { c, sp }; });
        if (!['laketrout', 'burbot', 'signalcray'].every(id => gotL.d.c[id] > 0)) badL.push('물속 뽑기 ' + JSON.stringify(gotL.d));
        gotL.art = await P(() => Promise.all(['laketrout', 'burbot', 'signalcray'].flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/deep/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotL.art !== 6) badL.push('물속 그림 ' + gotL.art + '/6');
        gotL.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return { antler: ids.includes('antler'), gold: ids.includes('goldnug'), n: __dbg.TR137.length }; });
        if (!gotL.tr.antler || !gotL.tr.gold) badL.push('로키 보물 ' + JSON.stringify(gotL.tr));
        gotL.veh = await P(() => ({ rk: __dbg.vehOf ? __dbg.vehOf('rockies') : null, jg: __dbg.vehOf ? __dbg.vehOf('jungle') : null, btn: getComputedStyle(document.querySelector('#bRide')).display }));
        if (!gotL.veh.rk || !gotL.veh.rk.includes('canoe') || !gotL.veh.jg.includes('canoe') || gotL.veh.btn === 'none') badL.push('카누 ' + JSON.stringify(gotL.veh));
        await P(() => __dbg.travel('jungle')); await sleep(2500); await closeOv();
        gotL.jtr = await P(() => __dbg.trPool().some(x => x.id === 'antler'));
        if (gotL.jtr) badL.push('정글에서 로키 보물이 나옴');
        if (errs.length) badL.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
      } catch (e) { badL.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('로키 다듬기(v1.44): 물속 친구 3종·그림·로키 보물 2가지·카누', !badL.length, badL.length ? badL.join(' / ').slice(0, 1600) : JSON.stringify(gotL).slice(0, 420));
    }
    // ---------- 1-9m) 지역 자연 소리 (v1.45): 소리 목록이 모두 있고, 하나씩 울려도 오류가 없고, 시간이 되면 저절로 울림 ----------
    {
      const badM = [], gotM = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('rockies')); await sleep(3000); await closeOv();
        gotM.lists = await P(() => { const miss = []; for (const [w, T] of Object.entries(__dbg.T145)) for (const k of ['d', 'n']) for (const it of T[k]) if (!__dbg.S145[it[0]]) miss.push(w + '.' + it[0]); return { miss, where: __dbg.amb145Where(), regs: Object.keys(__dbg.T145).length }; });
        if (gotM.lists.miss.length) badM.push('없는 소리 ' + gotM.lists.miss.join(','));
        if (gotM.lists.where !== 'rockies') badM.push('지역 ' + gotM.lists.where);
        gotM.play = await P(async () => { const r = {}; for (const k of Object.keys(__dbg.S145)) { r[k] = __dbg.amb145Play(k); await new Promise(z => setTimeout(z, 30)); } return r; });
        gotM.n0 = await P(() => __dbg.AMB145.n);
        const anyPlayed = Object.values(gotM.play).some(Boolean);
        if (anyPlayed) {
          await P(() => { __dbg.AMB145.t = 0; });
          await sleep(1500);
          gotM.n1 = await P(() => __dbg.AMB145.n);
          if (!(gotM.n1 > gotM.n0)) badM.push('저절로 울리지 않음 ' + gotM.n0 + '→' + gotM.n1);
        } else gotM.note = '이 브라우저에선 소리 장치 없음';
        gotM.err = await P(() => __dbg.AMB145.err);
        if (gotM.err) badM.push('소리 오류 ' + gotM.err.slice(0, 300));
        if (errs.length) badM.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
      } catch (e) { badM.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('지역 자연 소리(v1.45): 9곳 소리 목록·하나씩 울림·저절로 울림', !badM.length, badM.length ? badM.join(' / ').slice(0, 1600) : JSON.stringify(gotM).slice(0, 420));
    }
    // ---------- 1-9n) 소리 균형 (v1.46): 집 안은 바깥 소리가 먹먹하게, 깊은 바다는 숲 소리 끔, 나오면 원래대로 ----------
    {
      const badN = [], gotN = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(2000); await closeOv();
        const rd = () => P(() => { const A = __dbg.AUD146; return { mode: A.mode, have: !!A.lp, f: A.lp ? Math.round(A.lp.frequency.value) : null, v: A.g ? +A.g.gain.value.toFixed(2) : null, fg: A.fg ? +A.fg.gain.value.toFixed(2) : null, want: __dbg.aud146Mode(), err: A.err }; });
        gotN.out = await rd();
        if (gotN.out.want !== 'out') badN.push('밖 ' + JSON.stringify(gotN.out));
        await P(() => __dbg.homeEnter(__dbg.HOMES[0])); await page.waitForFunction(() => __dbg.HOME.on, null, { timeout: 15000 }).catch(() => badN.push('집에 못 들어감'));
        await sleep(2500); gotN.in = await rd();
        if (gotN.in.want !== 'in') badN.push('집 안 모드 ' + JSON.stringify(gotN.in));
        if (gotN.in.have && !(gotN.in.f < 2000 && gotN.in.v < 0.7)) badN.push('집 안 소리 ' + JSON.stringify(gotN.in));
        await P(() => __dbg.homeLeave(true)); await page.waitForFunction(() => !__dbg.HOME.on, null, { timeout: 15000 }).catch(() => badN.push('집에서 못 나옴'));
        await sleep(2500); await closeOv(); gotN.back = await rd();
        if (gotN.back.want !== 'out' || (gotN.back.have && !(gotN.back.f > 10000 && gotN.back.v > 0.9))) badN.push('나온 뒤 ' + JSON.stringify(gotN.back));
        await P(() => __dbg.seaEnter()); await page.waitForFunction(() => __dbg.SEA.on, null, { timeout: 20000 }).catch(() => badN.push('바다에 못 들어감'));
        await sleep(2500); await closeOv(); gotN.sea = await rd();
        if (gotN.sea.want !== 'sea' || (gotN.sea.have && !(gotN.sea.fg < 0.2))) badN.push('바다 ' + JSON.stringify(gotN.sea));
        await P(() => document.querySelector('#seaBack').click()); await page.waitForFunction(() => !__dbg.SEA.on, null, { timeout: 30000 }).catch(() => badN.push('바다에서 못 돌아옴'));
        await sleep(2500); await closeOv(); gotN.land = await rd();
        if (gotN.land.have && !(gotN.land.fg > 0.8)) badN.push('돌아온 뒤 ' + JSON.stringify(gotN.land));
        const e = await P(() => __dbg.AUD146.err); if (e) badN.push('소리 오류 ' + e.slice(0, 300));
        if (errs.length) badN.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
      } catch (e) { badN.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('소리 균형(v1.46): 집 안 먹먹하게·깊은 바다 숲 소리 끔·나오면 원래대로', !badN.length, badN.length ? badN.join(' / ').slice(0, 1600) : JSON.stringify(gotN).slice(0, 420));
    }
    // ---------- 1-9o) 북극 툰드라 (v1.47): 일곱 번째 지역, 친구 13종, 덤불·눈 더미·얼음 조각, 연구소, 이누크슈크, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['polarbear', 'arcticfox', 'arctichare', 'caribou', 'muskox', 'lemming', 'wolfspider', 'arcticsulphur', 'arcticchar', 'grayling', 'ptarmigan', 'snowbunting', 'snowyowl'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('arctic')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.AR147, sp = __dbg.SPECIES.filter(s => s.reg === 'arctic');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.filter(t => t.kind === 'shrub').length, snow: K.snow, floes: K.floes, peaks: K.peaks, cabin: K.station, inuk: K.inuk,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'arctic').length, zones: (__dbg.ZONES19.arctic || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="arctic"]'); const ok = !!b && /\/1[3-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'arctic' || g.terr !== 'arctic' || g.sp !== 13 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.trees >= 40) || !(g.snow >= 10) || !(g.floes >= 4) || !(g.peaks >= 8) || g.cabin < 1 || !(g.inuk >= 2)) badK.push('덤불·눈·얼음·빙하·연구소·이누크슈크 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/arctic/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/arctic/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        if (gotK.art !== 30) badK.push('그림 ' + gotK.art + '/30');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'arctic'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'arctic').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'arctic').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'arctic' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 나무와 오두막은 부딪혀요
        await shot('v147-arctic');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('arctic', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'arctic' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v147-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('mammoth') && ids.includes('seapebble'); });
        if (!gotK.tr) badK.push('북극 보물');
        gotK.amb = await P(() => !!__dbg.T145.arctic && __dbg.amb145Where() === 'arctic');
        if (!gotK.amb) badK.push('북극 자연 소리');
        gotK.err = await P(() => __dbg.AR147.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('북극 툰드라(v1.47): 지역·친구 13종·그림·덤불·눈·얼음 조각·빙하·연구소·이누크슈크·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.47 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9p) 갈라파고스 제도 (v1.48): 여덟 번째 지역, 친구 13종, 선인장·팔로산토·맹그로브, 연구소, 거북 울타리, 먼 섬, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['gtortoise', 'mariguana', 'landiguana', 'sealion', 'lavalizard', 'lightfoot', 'paintlocust', 'kingangel', 'booby', 'finch', 'amflamingo', 'frigate', 'galhawk'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart', { timeout: 90000 }); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('galapagos')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.GP148, sp = __dbg.SPECIES.filter(s => s.reg === 'galapagos');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.filter(t => ['cactus', 'palo', 'mangrove'].includes(t.kind)).length, cactus: K.cactus, palo: K.palo, mang: K.mangrove, isl: K.islands, cabin: K.station, pen: K.pen,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'galapagos').length, zones: (__dbg.ZONES19.galapagos || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="galapagos"]'); const ok = !!b && /\/1[3-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'galapagos' || g.terr !== 'galapagos' || g.sp !== 13 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.trees >= 40) || !(g.cactus >= 15) || !(g.palo >= 8) || !(g.mang >= 3) || !(g.isl >= 6) || g.cabin < 1 || g.pen < 1) badK.push('선인장·팔로산토·맹그로브·먼 섬·연구소·울타리 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/galapagos/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/galapagos/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        if (gotK.art !== 30) badK.push('그림 ' + gotK.art + '/30');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'galapagos'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'galapagos').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'galapagos').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'galapagos' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 나무와 오두막은 부딪혀요
        await shot('v148-galapagos');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('galapagos', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'galapagos' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v148-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('lavaglass') && ids.includes('tortshell'); });
        if (!gotK.tr) badK.push('갈라파고스 보물');
        gotK.amb = await P(() => !!__dbg.T145.galapagos && __dbg.amb145Where() === 'galapagos');
        if (!gotK.amb) badK.push('갈라파고스 자연 소리');
        gotK.err = await P(() => __dbg.GP148.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('갈라파고스 제도(v1.48): 지역·친구 13종·그림·선인장·팔로산토·맹그로브·먼 섬·연구소·울타리·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.48 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9q) 마다가스카르 (v1.49): 아홉 번째 지역, 친구 13종, 바오바브 길·북쪽 숲·가시나무 숲, 연구 오두막, 먼 칭기, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['ringtail', 'sifaka', 'fossa', 'tenrec', 'radtortoise', 'pchameleon', 'tomatofrog', 'giraffeweevil', 'cometmoth', 'leaftail', 'bedotia', 'fody', 'fisheagle'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('madagascar')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.MG149, sp = __dbg.SPECIES.filter(s => s.reg === 'madagascar');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, baobab: __dbg.W.trees.filter(t => t.kind === 'baobab').length, forest: K.forest, palm: K.palm, spiny: K.spiny, tsingy: K.tsingy, cabin: K.station,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'madagascar').length, zones: (__dbg.ZONES19.madagascar || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="madagascar"]'); const ok = !!b && /\/1[3-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'madagascar' || g.terr !== 'madagascar' || g.sp !== 13 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.trees >= 60) || !(g.baobab >= 12) || !(g.forest >= 40) || !(g.palm >= 4) || !(g.spiny >= 10) || !(g.tsingy >= 6) || g.cabin < 1) badK.push('바오바브·숲·야자·가시나무·칭기·오두막 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/madagascar/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/madagascar/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        if (gotK.art !== 30) badK.push('그림 ' + gotK.art + '/30');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'madagascar'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'madagascar').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'madagascar').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'madagascar' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 나무와 오두막은 부딪혀요
        await shot('v149-madagascar');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('madagascar', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'madagascar' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v149-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('baobabseed') && ids.includes('sapphire'); });
        if (!gotK.tr) badK.push('마다가스카르 보물');
        gotK.amb = await P(() => !!__dbg.T145.madagascar && __dbg.amb145Where() === 'madagascar');
        if (!gotK.amb) badK.push('마다가스카르 자연 소리');
        gotK.err = await P(() => __dbg.MG149.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('마다가스카르(v1.49): 지역·친구 13종·그림·바오바브 길·숲·가시나무·칭기·오두막·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.49 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9r) 보르네오 정글 (v1.50): 열 번째 지역, 친구 13종, 거대한 수액 나무·강가 니파야자, 롱하우스, 먼 키나발루산, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['redleaf', 'sunbear', 'cloudleopard', 'pygmyele', 'birdwing', 'atlasmoth', 'atlasbeetle', 'flyingfrog', 'monitor', 'redarowana', 'rasbora', 'forestscorp', 'hornbill'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('borneo')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.BN150, sp = __dbg.SPECIES.filter(s => s.reg === 'borneo');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, giant: __dbg.W.trees.filter(t => t.giant).length, oak: __dbg.W.trees.filter(t => t.kind === 'oak').length, nipa: K.nipa, kina: K.kina, cabin: K.house, oakZ: (__dbg.W.ZS.oak || []).length,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'borneo').length, zones: (__dbg.ZONES19.borneo || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="borneo"]'); const ok = !!b && /\/1[3-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'borneo' || g.terr !== 'jungle' || g.sp !== 13 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.trees >= 150) || !(g.giant >= 8) || !(g.oak >= 8) || !(g.nipa >= 8) || g.kina !== 1 || g.cabin < 1) badK.push('수액 나무·니파야자·키나발루산·롱하우스 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/borneo/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/borneo/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        if (gotK.art !== 30) badK.push('그림 ' + gotK.art + '/30');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'borneo'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'borneo').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'borneo').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'borneo' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 나무와 오두막은 부딪혀요
        await shot('v150-borneo');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('borneo', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'borneo' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v150-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('hornbillfeather') && ids.includes('amber'); });
        if (!gotK.tr) badK.push('보르네오 보물');
        gotK.amb = await P(() => !!__dbg.T145.borneo && __dbg.amb145Where() === 'borneo');
        if (!gotK.amb) badK.push('보르네오 자연 소리');
        gotK.err = await P(() => __dbg.BN150.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('보르네오(v1.50): 지역·친구 13종·그림·수액 나무·니파야자·키나발루산·롱하우스·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.50 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9s) 앱 가볍게 (v1.51): 땅 무늬 768·대표 그림 1280·하늘 1536 이하, 그림이 모두 열려요 ----------
    {
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      let got = {}; const bad = [];
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        await page.waitForFunction(() => window.__dbg && __dbg.LIGHT151, null, { timeout: 90000 });
        got = await page.evaluate(() => { const L = __dbg.LIGHT151, regs = ['korea', 'jungle', 'desert', 'savanna', 'outback', 'rockies', 'arctic', 'galapagos', 'madagascar', 'borneo', 'mudflat', 'mongolia', 'jeju', 'glades', 'sichuan', 'alps', 'india', 'costarica', 'congo', 'hawaii', 'patagonia', 'newzealand', 'komodo', 'hokkaido'];
          const one = (src) => new Promise(res => { const im = new Image(); im.onload = () => res([im.naturalWidth, im.naturalHeight]); im.onerror = () => res(null); im.src = src; });
          return Promise.all(regs.flatMap(r => [['tex_grass', L.tex], ['key_main', L.key], ['sky_day', L.sky]].map(async ([k, mx]) => { const d = await one('art/' + r + '/env/' + (k === 'key_main' && r === 'korea' ? 'key_pond' : k) + '.webp'); return { r, k, d, ok: !!d && d[0] <= mx && d[0] >= 256 }; })))
            .then(a => ({ n: a.length, ok: a.filter(x => x.ok).length, bad: a.filter(x => !x.ok).map(x => x.r + '/' + x.k + ':' + (x.d || 'x')) })); });
        if (got.n !== 72 || got.ok !== 72) bad.push(JSON.stringify(got));
        if (errs.length) bad.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
      } catch (e) { bad.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('앱 가볍게(v1.51): 땅 무늬·대표 그림·하늘 그림 크기 줄이고 14곳 모두 열림', !bad.length, bad.length ? bad.join(' / ').slice(0, 800) : JSON.stringify(got));
    }
    // ---------- 1-9t) 서해 갯벌 (v1.52): 열한 번째 지역, 친구 13종, 곰솔 숲·칠면초·나무 데크 길, 체험관·염전, 먼 섬·등대, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['fiddler', 'chilge', 'bangge', 'mudskipper', 'hermit', 'sealouse', 'mullet', 'wanderglider', 'seahopper', 'spottedseal', 'spoonbill', 'oystercatcher', 'bkgull'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('mudflat')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.MF152, sp = __dbg.SPECIES.filter(s => s.reg === 'mudflat');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, pine: __dbg.W.trees.filter(t => t.kind === 'pine').length, marsh: K.marsh, deck: K.deck, house: K.house, salt: K.salt, isl: K.islands, light: K.light,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'mudflat').length, zones: (__dbg.ZONES19.mudflat || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="mudflat"]'); const ok = !!b && /\/1[3-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'mudflat' || g.terr !== 'galapagos' || g.sp !== 13 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.pine >= 20) || !(g.marsh >= 60) || !(g.deck >= 20) || g.house < 1 || g.salt < 1 || !(g.isl >= 5) || g.light !== 1) badK.push('곰솔·칠면초·데크 길·체험관·염전·섬 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/mudflat/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/mudflat/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        if (gotK.art !== 30) badK.push('그림 ' + gotK.art + '/30');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'mudflat'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'mudflat').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'mudflat').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'mudflat' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 소금 더미와 창고는 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 3)) badK.push('부딪히는 물건 ' + gotK.solid);
        await shot('v152-mudflat');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('mudflat', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'mudflat' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v152-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('saltcrystal') && ids.includes('conchshell'); });
        if (!gotK.tr) badK.push('갯벌 보물');
        gotK.amb = await P(() => !!__dbg.T145.mudflat && __dbg.amb145Where() === 'mudflat');
        if (!gotK.amb) badK.push('갯벌 자연 소리');
        gotK.err = await P(() => __dbg.MF152.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('서해 갯벌(v1.52): 지역·친구 13종·그림·곰솔·칠면초·데크 길·체험관·염전·섬·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.52 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9u) 몽골 초원 (v1.54): 열두 번째 지역, 친구 14종, 낙엽송·자작나무, 게르 2채·어워·말 기둥, 먼 알타이산, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['snowleopard', 'mggazelle', 'tarbagan', 'mgwolf', 'manul', 'tolai', 'grasshop', 'sotdong', 'darkling', 'mglizard', 'apollo', 'taimen', 'demoiselle', 'goldeagle'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('mongolia')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.MG154, sp = __dbg.SPECIES.filter(s => s.reg === 'mongolia');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, pine: __dbg.W.trees.filter(t => t.kind === 'pine').length, larch: K.larch, birch: K.birch, ger: K.ger, ovoo: K.ovoo, post: K.post, peaks: K.peaks, hills: K.hills,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'mongolia').length, zones: (__dbg.ZONES19.mongolia || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="mongolia"]'); const ok = !!b && /\/1[3-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'mongolia' || g.terr !== 'savanna' || g.sp !== 14 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.pine >= 20) || !(g.larch >= 20) || !(g.birch >= 3) || g.ger < 2 || g.ovoo < 1 || g.post < 1 || !(g.peaks >= 8) || !(g.hills >= 5)) badK.push('낙엽송·자작나무·게르·어워·먼 산 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/mongolia/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/mongolia/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        if (gotK.art !== 32) badK.push('그림 ' + gotK.art + '/32');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'mongolia'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'mongolia').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'mongolia').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'mongolia' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 게르와 어워는 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 3)) badK.push('부딪히는 물건 ' + gotK.solid);
        await shot('v154-mongolia');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('mongolia', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'mongolia' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v154-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('bluescarf') && ids.includes('dinoegg'); });
        if (!gotK.tr) badK.push('몽골 보물');
        gotK.amb = await P(() => !!__dbg.T145.mongolia && __dbg.amb145Where() === 'mongolia');
        if (!gotK.amb) badK.push('몽골 자연 소리');
        gotK.err = await P(() => __dbg.MG154.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('몽골 초원(v1.54): 지역·친구 14종·그림·낙엽송·자작나무·게르·어워·먼 산·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.54 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9v) 제주도 (v1.55): 열세 번째 지역, 친구 13종, 한라산 숲·참나무·곰솔·귤밭·돌담·유채꽃, 해녀의 집·돌하르방, 먼 섬, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['noru', 'badger', 'twostag', 'sangul', 'wangnabi', 'bibari', 'jsal', 'eunieo', 'aegidung', 'pitta', 'jflycatcher', 'peregrine', 'jbat'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('jeju')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.JJ155, sp = __dbg.SPECIES.filter(s => s.reg === 'jeju');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, oak: __dbg.W.trees.filter(t => t.sap).length, forest: K.forest, pines: K.pines, citrus: K.citrus, walls: K.walls, canola: K.canola, house: K.house, harubang: K.harubang, isl: K.islands,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'jeju').length, zones: (__dbg.ZONES19.jeju || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="jeju"]'); const ok = !!b && /\/1[3-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'jeju' || g.terr !== 'galapagos' || g.sp !== 13 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.oak >= 6) || !(g.forest >= 60) || !(g.pines >= 10) || !(g.citrus >= 12) || !(g.walls >= 6) || !(g.canola >= 80) || g.house !== 1 || g.harubang !== 2 || !(g.isl >= 3)) badK.push('숲·참나무·곰솔·귤밭·돌담·유채꽃·해녀의 집·돌하르방·섬 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/jeju/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/jeju/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        if (gotK.art !== 30) badK.push('그림 ' + gotK.art + '/30');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'jeju'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'jeju').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'jeju').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'jeju' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 해녀의 집·돌하르방·돌담·귤나무는 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 30)) badK.push('부딪히는 물건 ' + gotK.solid);
        await shot('v155-jeju');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('jeju', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'jeju' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v155-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('harubang') && ids.includes('tewak'); });
        if (!gotK.tr) badK.push('제주 보물');
        gotK.amb = await P(() => !!__dbg.T145.jeju && __dbg.amb145Where() === 'jeju');
        if (!gotK.amb) badK.push('제주 자연 소리');
        gotK.err = await P(() => __dbg.JJ155.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('제주도(v1.55): 지역·친구 13종·그림·숲·귤밭·돌담·유채꽃·해녀의 집·돌하르방·섬·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.55 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9w) 에버글레이즈 습지 (v1.56): 열네 번째 지역, 친구 14종, 사이프러스 숲 섬·맹그로브·사발야자·나무 데크 길, 레인저 사무소·에어보트, 먼 숲 섬, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['gator', 'evpuma', 'raccoon', 'wtdeer', 'slider', 'anole', 'palamedes', 'lubber', 'bullfrog', 'gar', 'swampcray', 'roseate', 'gbheron', 'osprey'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('glades')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.GL156, sp = __dbg.SPECIES.filter(s => s.reg === 'glades');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, cyp: K.cypress, domes: K.domes, mang: K.mangrove, palm: K.palm, deck: K.deck, station: K.station, boat: K.boat, hor: K.horizon,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'glades').length, zones: (__dbg.ZONES19.glades || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="glades"]'); const ok = !!b && /\/1[4-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'glades' || g.terr !== 'galapagos' || g.sp !== 14 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.cyp >= 30) || !(g.domes >= 4) || !(g.mang >= 6) || !(g.palm >= 6) || !(g.deck >= 40) || g.station !== 1 || g.boat !== 1 || !(g.hor >= 20)) badK.push('사이프러스·맹그로브·야자·데크·사무소·에어보트·먼 숲 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/glades/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/glades/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        if (gotK.art !== 32) badK.push('그림 ' + gotK.art + '/32');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'glades'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'glades').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'glades').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'glades' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 레인저 사무소·에어보트·나무 줄기는 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 2)) badK.push('부딪히는 물건 ' + gotK.solid);
        await shot('v156-glades');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('glades', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'glades' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v156-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('gatortooth') && ids.includes('pinkfeather'); });
        if (!gotK.tr) badK.push('습지 보물');
        gotK.amb = await P(() => !!__dbg.T145.glades && __dbg.amb145Where() === 'glades');
        if (!gotK.amb) badK.push('습지 자연 소리');
        gotK.err = await P(() => __dbg.GL156.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('에버글레이즈 습지(v1.56): 지역·친구 14종·그림·사이프러스 숲·맹그로브·야자·데크 길·레인저 사무소·에어보트·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.56 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9y) 나비 한살이 관찰 상자 (v1.57): 알 → 애벌레(잎 5장) → 번데기 준비 → 번데기 → 나비, 날려 보내기·사육장, 관찰 일기, 화면 3종 배치 ----------
    {
      const badL = [], gotL = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        // 도감에 없는 나비는 고를 수 없어요
        await P(() => { const S = __dbg.save; delete S.dex.swallow; S.dex.white = S.dex.white || { n: 1, best: 3, rare: false }; S.lc = null; });
        await page.waitForFunction(() => { if (document.querySelector('#lcO').classList.contains('on')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bPet').click(); document.querySelector('#bLc').click(); return document.querySelector('#lcO').classList.contains('on'); }, null, { timeout: 15000, polling: 500 }).catch(() => {});
        gotL.pick0 = await P(() => {
          const bw = document.querySelector('#lcPick [data-lc="white"]'), bs = document.querySelector('#lcPick [data-lc="swallow"]');
          return { open: document.querySelector('#lcO').classList.contains('on'), white: !!bw && !bw.disabled, swallow: !!bs && bs.disabled }; });
        if (!gotL.pick0.open || !gotL.pick0.white || !gotL.pick0.swallow) badL.push('고르기 ' + JSON.stringify(gotL.pick0));
        { const sel = '#lcPick [data-lc="white"]'; const cov = await P(s => { const b = document.querySelector(s); if (!b) return 'none'; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e && (e === b || b.contains(e)) ? '' : ((e ? (e.id || String(e.className) || e.tagName) : 'off') + ' ' + JSON.stringify([r.x, r.y, r.width, r.height].map(Math.round)) + ' ' + innerWidth + 'x' + innerHeight); }, sel); if (cov) { console.log('  관찰 상자 고르기 버튼 가림 ' + cov); if (!/toast|tip/i.test(cov)) badL.push('고르기 버튼 가림 ' + cov); } await page.click(sel, { timeout: 8000 }).catch(() => P(s => document.querySelector(s).click(), sel)); } await sleep(400);
        const step = () => P(() => { const L = __dbg.save.lc; return L ? { st: L.st, fed: L.fed, log: L.log.filter(x => x != null).length, txt: document.querySelector('#lcSt').textContent, feed: !!document.querySelector('#bLcFeed'), feedOn: !!document.querySelector('#bLcFeed:not([disabled])') } : null; });
        gotL.s0 = await step(); if (!gotL.s0 || gotL.s0.st !== 0 || !/알/.test(gotL.s0.txt)) badL.push('알 ' + JSON.stringify(gotL.s0));
        // 시간을 앞으로: 알 → 애벌레
        await P(() => { const L = __dbg.save.lc; L.t -= __dbg.LC_T.egg + 1000; L.log[0] = L.t; __dbg.lcRender(); }); await sleep(700);
        gotL.s1 = await step(); if (!gotL.s1 || gotL.s1.st !== 1 || gotL.s1.fed !== 1 || !gotL.s1.feed || gotL.s1.feedOn) badL.push('애벌레 ' + JSON.stringify(gotL.s1));
        // 잎을 다 먹으면 새 잎 주기 → 5장
        for (let k = 0; k < 4; k++) {
          await P(() => { const L = __dbg.save.lc; L.leafT -= __dbg.LC_T.leaf + 500; __dbg.lcRender(); }); await sleep(300);
          { const sel = '#bLcFeed'; const cov = await P(s => { const b = document.querySelector(s); if (!b) return 'none'; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e && (e === b || b.contains(e)) ? '' : ((e ? (e.id || String(e.className) || e.tagName) : 'off') + ' ' + JSON.stringify([r.x, r.y, r.width, r.height].map(Math.round)) + ' ' + innerWidth + 'x' + innerHeight); }, sel);
            if (cov) { gotL.feedCov = cov; if (!/toast|tip/i.test(cov)) badL.push('잎 주기 버튼 가림 ' + cov); }
            await page.click(sel, { timeout: 6000 }).catch(() => P(s => { const b = document.querySelector(s); if (b) b.click(); }, sel)); } await sleep(300);
        }
        gotL.fed = await step(); if (!gotL.fed || gotL.fed.fed !== 5 || gotL.fed.st !== 1) badL.push('잎 5장 ' + JSON.stringify(gotL.fed));
        await P(() => { const L = __dbg.save.lc; L.leafT -= __dbg.LC_T.leaf + 500; __dbg.lcRender(); }); await sleep(400);
        gotL.s2 = await step(); if (!gotL.s2 || gotL.s2.st !== 2) badL.push('번데기 준비 ' + JSON.stringify(gotL.s2));
        await P(() => { const L = __dbg.save.lc; L.t -= __dbg.LC_T.pre + 500; __dbg.lcRender(); }); await sleep(400);
        gotL.s3 = await step(); if (!gotL.s3 || gotL.s3.st !== 3) badL.push('번데기 ' + JSON.stringify(gotL.s3));
        await P(() => { const L = __dbg.save.lc; L.t -= __dbg.LC_T.pupa + 500; __dbg.lcRender(); }); await sleep(600);
        gotL.s4 = await step(); if (!gotL.s4 || gotL.s4.st !== 4 || gotL.s4.log !== 5) badL.push('나비 ' + JSON.stringify(gotL.s4));
        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'v157-lc-land.jpg'), type: 'jpeg', quality: 60 }).catch(() => {});
        // 화면 3종: 폰 세로·폰 가로·태블릿에서 그림·일기·버튼이 다 보이고 옆으로 넘치지 않아요
        gotL.lay = {};
        for (const [w, h, n] of [[360, 740, 'port'], [800, 360, 'land'], [1280, 800, 'tab'], [673, 841, 'fold']]) {
          await page.setViewportSize({ width: w, height: h }); await sleep(500);
          gotL.lay[n] = await P(() => { const c = document.querySelector('#lcO .card'); c.scrollTop = c.scrollHeight; const vis = el => { const r = el.getBoundingClientRect(); return r.width > 20 && r.height > 20 && r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
            const out = { over: c.scrollWidth > c.clientWidth + 2, free: vis(document.querySelector('#bLcFree')), keep: vis(document.querySelector('#bLcKeep')) }; c.scrollTop = 0; out.cv = vis(document.querySelector('#lcCv')); out.x = vis(document.querySelector('#bLcX')); return out; });
          const L2 = gotL.lay[n]; if (L2.over || !L2.free || !L2.keep || !L2.cv || !L2.x) badL.push('화면 ' + n + ' ' + JSON.stringify(L2));
          if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'v157-lc-' + n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {});
        }
        await page.setViewportSize({ width: 800, height: 360 }); await sleep(400);
        // 날려 보내기: 코인 +300, 관찰 1번, 상자 비움
        gotL.free = await P(() => { const S = __dbg.save, c0 = S.coins; document.querySelector('#bLcFree').click(); return { dc: S.coins - c0, done: S.lcDone, lc: S.lc }; });
        if (gotL.free.dc !== 300 || gotL.free.done !== 1 || gotL.free.lc !== null) badL.push('날려 보내기 ' + JSON.stringify(gotL.free));
        // 한 번 더(호랑나비) → 사육장에 넣기
        gotL.keep = await P(() => { const S = __dbg.save; S.dex.swallow = { n: 1, best: 3, rare: false }; __dbg.lcRender(); const ok = __dbg.lcStart('swallow'); const L = S.lc; L.t -= 1e9; L.log[0] = L.t; __dbg.lcAdvance(Date.now());
          for (let k = 0; k < 5 && L.st === 1; k++) { L.leafT -= 1e8; if (L.fed < 5) __dbg.lcFeed(); __dbg.lcAdvance(Date.now()); }
          L.leafT -= 1e8; __dbg.lcAdvance(Date.now()); L.t -= 1e9; __dbg.lcAdvance(Date.now()); L.t -= 1e9; __dbg.lcAdvance(Date.now()); __dbg.lcRender();
          const st = L.st, n0 = S.pets.filter(p => p.id === 'swallow').length; document.querySelector('#bLcKeep').click();
          return { ok, st, pets: S.pets.filter(p => p.id === 'swallow').length - n0, done: S.lcDone, lc: S.lc }; });
        if (!gotL.keep.ok || gotL.keep.st !== 4 || gotL.keep.pets !== 1 || gotL.keep.done !== 2 || gotL.keep.lc !== null) badL.push('사육장에 넣기 ' + JSON.stringify(gotL.keep));
        // 게임을 꺼도 시간이 흘러요: 저장된 상자를 다시 불러 단계가 넘어가요
        await P(() => { const S = __dbg.save; __dbg.lcStart('white'); S.lc.t -= __dbg.LC_T.egg + 5000; S.lc.log[0] = S.lc.t; document.querySelector('#bLcX').click(); });
        await sleep(4500);
        gotL.bg = await P(() => ({ st: __dbg.save.lc && __dbg.save.lc.st, dot: document.querySelector('#bPet').classList.contains('dot'), saved: JSON.parse(localStorage.getItem('summer-catch-v1')).lc.st }));
        if (gotL.bg.st !== 1 || gotL.bg.saved !== 1) badL.push('시간 흐름 ' + JSON.stringify(gotL.bg));
        gotL.img = await P(() => Promise.all(['leaf_white', 'leaf_swallow', 'egg_white', 'egg_swallow', 'larva_white', 'larva_swallow', 'pupa_white', 'pupa_swallow'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(im.naturalWidth >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/lc/' + k + '.webp'; }))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotL.img !== 8) badL.push('그림 ' + gotL.img + '/8');
        gotL.ach = await P(() => ['lc1', 'lc3'].every(id => __dbg.ACH_BY ? !!__dbg.ACH_BY[id] : true));
        gotL.err = await P(() => __dbg.LC157.err); if (gotL.err) badL.push('오류 ' + String(gotL.err).slice(0, 600));
        if (errs.length) badL.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotL.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v); if (gotL.sv !== 13) badL.push('저장 버전 ' + gotL.sv);
      } catch (e) { badL.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('나비 한살이 관찰 상자(v1.57): 고르기·알·애벌레·잎 5장·번데기·나비·날려 보내기·사육장·시간 흐름·화면 4종', !badL.length, badL.length ? badL.join(' / ').slice(0, 1600) : JSON.stringify(gotL).slice(0, 420));
      console.log('  v1.57 점검 값 ' + JSON.stringify(gotL).slice(0, 1400));
    }
    // ---------- 1-9z) 장수풍뎅이·잠자리 한살이 (v1.58): 고르기 4종, 흙·물 상자 그림, 단계 이름, 불완전 탈바꿈, 놓아주기·사육장, 업적, 화면 4종 ----------
    {
      const badZ = [], gotZ = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => { const S = __dbg.save; for (const id of ['white', 'swallow', 'rhino', 'redfly']) S.dex[id] = S.dex[id] || { n: 1, best: 3, rare: false }; S.lc = null; S.lcDone = 0; delete S.lcKinds; });
        // 시작 뒤 늦게 뜨는 안내 창이 있으면 관찰 상자가 안 열려요. 창을 닫고 열릴 때까지 다시 눌러요
        await page.waitForFunction(() => { if (document.querySelector('#lcO').classList.contains('on')) return true; document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); document.querySelector('#bPet').click(); document.querySelector('#bLc').click(); return document.querySelector('#lcO').classList.contains('on'); }, null, { timeout: 15000, polling: 500 }).catch(() => {});
        gotZ.pick = await P(() => {
          const bs = [...document.querySelectorAll('#lcPick button[data-lc]')];
          return { open: document.querySelector('#lcO').classList.contains('on'), n: bs.length, on: bs.filter(b => !b.disabled).map(b => b.dataset.lc).join(','), st: document.querySelector('#lcSt').textContent, h2: document.querySelector('#lcO h2').textContent }; });
        if (!gotZ.pick.open || gotZ.pick.n !== 4 || gotZ.pick.on !== 'white,swallow,rhino,redfly' || !/곤충/.test(gotZ.pick.st + gotZ.pick.h2)) badZ.push('고르기 ' + JSON.stringify(gotZ.pick));
        // 고르기 화면도 화면 4종에서 버튼이 다 보여요
        gotZ.layP = {};
        for (const [w, h, n] of [[360, 740, 'port'], [800, 360, 'land'], [1280, 800, 'tab'], [673, 841, 'fold']]) {
          await page.setViewportSize({ width: w, height: h }); await sleep(400);
          gotZ.layP[n] = await P(() => { const c = document.querySelector('#lcO .card'); const vis = el => { el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return r.width > 20 && r.height > 20 && r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
            const out = { over: c.scrollWidth > c.clientWidth + 2, btn: [...document.querySelectorAll('#lcPick button')].filter(vis).length }; c.scrollTop = 0; out.x = vis(document.querySelector('#bLcX')); return out; });
          const L2 = gotZ.layP[n]; if (L2.over || L2.btn !== 4 || !L2.x) badZ.push('고르기 화면 ' + n + ' ' + JSON.stringify(L2));
          if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'v158-pick-' + n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {});
        }
        await page.setViewportSize({ width: 800, height: 360 }); await sleep(400);
        const step = () => P(() => { const L = __dbg.save.lc; return L ? { st: L.st, fed: L.fed, txt: document.querySelector('#lcSt').textContent, tx: document.querySelector('#lcTx').textContent, tl: document.querySelector('#lcTl').textContent, tlImg: !!document.querySelector('#lcTl img'), feed: (document.querySelector('#bLcFeed') || {}).textContent || '', free: (document.querySelector('#bLcFree') || {}).textContent || '' } : null; });
        const px = (x, y) => P(([x, y]) => { const d = document.querySelector('#lcCv').getContext('2d').getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; }, [x, y]);
        // ── 장수풍뎅이: 알 → 굼벵이(톱밥 5번) → 번데기방 → 번데기 → 어른벌레
        { const sel = '#lcPick [data-lc="rhino"]'; const cov = await P(s => { const b = document.querySelector(s); if (!b) return 'none'; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e && (e === b || b.contains(e)) ? '' : ((e ? (e.id || String(e.className) || e.tagName) : 'off') + ' ' + JSON.stringify([r.x, r.y, r.width, r.height].map(Math.round)) + ' ' + innerWidth + 'x' + innerHeight); }, sel); if (cov) { console.log('  관찰 상자 고르기 버튼 가림 ' + cov); if (!/toast|tip/i.test(cov)) badZ.push('고르기 버튼 가림 ' + cov); } await page.click(sel, { timeout: 8000 }).catch(() => P(s => document.querySelector(s).click(), sel)); } await sleep(500);
        gotZ.b0 = await step(); if (!gotZ.b0 || gotZ.b0.st !== 0 || !/장수풍뎅이/.test(gotZ.b0.txt) || !gotZ.b0.tlImg) badZ.push('풍뎅이 알 ' + JSON.stringify(gotZ.b0));
        await P(() => { const L = __dbg.save.lc; L.t -= 1e9; L.log[0] = L.t; __dbg.lcRender(); }); await sleep(700);
        gotZ.b1 = await step(); if (!gotZ.b1 || gotZ.b1.st !== 1 || !/굼벵이/.test(gotZ.b1.txt) || !/톱밥/.test(gotZ.b1.feed)) badZ.push('굼벵이 ' + JSON.stringify(gotZ.b1));
        gotZ.soilPx = await px(30, 300); if (!(gotZ.soilPx[0] > gotZ.soilPx[2] + 15)) badZ.push('흙 그림 ' + gotZ.soilPx);
        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'v158-beetle-larva.jpg'), type: 'jpeg', quality: 60 }).catch(() => {});
        for (let k = 0; k < 4; k++) { await P(() => { const L = __dbg.save.lc; L.leafT -= 1e8; __dbg.lcRender(); }); await sleep(250); await page.click('#bLcFeed', { timeout: 6000 }).catch(() => P(() => { const b = document.querySelector('#bLcFeed'); if (b) b.click(); })); await sleep(250); }
        gotZ.bfed = (await step()).fed; if (gotZ.bfed !== 5) badZ.push('톱밥 ' + gotZ.bfed);
        await P(() => { const L = __dbg.save.lc; L.leafT -= __dbg.lcT(L, 'leaf') + 500; __dbg.lcRender(); }); await sleep(500);
        gotZ.b2 = await step(); if (!gotZ.b2 || gotZ.b2.st !== 2 || !/번데기방/.test(gotZ.b2.txt)) badZ.push('번데기방 ' + JSON.stringify(gotZ.b2));
        await P(() => { const L = __dbg.save.lc; L.t -= __dbg.lcT(L, 'pre') + 500; __dbg.lcRender(); }); await sleep(500);
        gotZ.b3 = await step(); if (!gotZ.b3 || gotZ.b3.st !== 3 || !/번데기/.test(gotZ.b3.txt)) badZ.push('풍뎅이 번데기 ' + JSON.stringify(gotZ.b3));
        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'v158-beetle-pupa.jpg'), type: 'jpeg', quality: 60 }).catch(() => {});
        await P(() => { const L = __dbg.save.lc; L.t -= __dbg.lcT(L, 'pupa') + 500; __dbg.lcRender(); }); await sleep(700);
        gotZ.b4 = await step(); if (!gotZ.b4 || gotZ.b4.st !== 4 || !/어른벌레/.test(gotZ.b4.txt) || !/숲에 놓아주기/.test(gotZ.b4.free) || !/완전 탈바꿈/.test(gotZ.b4.tx)) badZ.push('어른벌레 ' + JSON.stringify(gotZ.b4));
        gotZ.lay = {};
        for (const [w, h, n] of [[360, 740, 'port'], [800, 360, 'land'], [1280, 800, 'tab'], [673, 841, 'fold']]) {
          await page.setViewportSize({ width: w, height: h }); await sleep(450);
          gotZ.lay[n] = await P(() => { const c = document.querySelector('#lcO .card'); c.scrollTop = c.scrollHeight; const vis = el => { const r = el.getBoundingClientRect(); return r.width > 20 && r.height > 20 && r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
            const out = { over: c.scrollWidth > c.clientWidth + 2, free: vis(document.querySelector('#bLcFree')), keep: vis(document.querySelector('#bLcKeep')) }; c.scrollTop = 0; out.cv = vis(document.querySelector('#lcCv')); out.x = vis(document.querySelector('#bLcX')); return out; });
          const L2 = gotZ.lay[n]; if (L2.over || !L2.free || !L2.keep || !L2.cv || !L2.x) badZ.push('화면 ' + n + ' ' + JSON.stringify(L2));
          if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'v158-beetle-' + n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {});
        }
        await page.setViewportSize({ width: 800, height: 360 }); await sleep(400);
        gotZ.bfree = await P(() => { const S = __dbg.save, c0 = S.coins; document.querySelector('#bLcFree').click(); return { dc: S.coins - c0, done: S.lcDone, k: S.lcKinds, lc: S.lc }; });
        if (gotZ.bfree.dc !== 300 || gotZ.bfree.done !== 1 || !gotZ.bfree.k || gotZ.bfree.k.beetle !== 1 || gotZ.bfree.lc !== null) badZ.push('놓아주기 ' + JSON.stringify(gotZ.bfree));
        // ── 고추잠자리: 물속 알 → 수채(장구벌레) → 물 밖으로 → 날개돋이 → 잠자리 (번데기 없음)
        await sleep(300); { const sel = '#lcPick [data-lc="redfly"]'; const cov = await P(s => { const b = document.querySelector(s); if (!b) return 'none'; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e && (e === b || b.contains(e)) ? '' : ((e ? (e.id || String(e.className) || e.tagName) : 'off') + ' ' + JSON.stringify([r.x, r.y, r.width, r.height].map(Math.round)) + ' ' + innerWidth + 'x' + innerHeight); }, sel); if (cov) { console.log('  관찰 상자 고르기 버튼 가림 ' + cov); if (!/toast|tip/i.test(cov)) badZ.push('고르기 버튼 가림 ' + cov); } await page.click(sel, { timeout: 8000 }).catch(() => P(s => document.querySelector(s).click(), sel)); } await sleep(500);
        gotZ.f0 = await step(); if (!gotZ.f0 || gotZ.f0.st !== 0 || /번데기/.test(gotZ.f0.tl) || !/날개돋이/.test(gotZ.f0.tl)) badZ.push('잠자리 알 ' + JSON.stringify(gotZ.f0));
        gotZ.fT = await P(() => [__dbg.lcT(__dbg.save.lc, 'egg'), __dbg.lcT(__dbg.save.lc, 'pupa'), __dbg.lcT(__dbg.save.lc, 'pre')]); if (gotZ.fT[0] !== 60000 || gotZ.fT[1] !== 60000 || gotZ.fT[2] !== 30000) badZ.push('잠자리 시간 ' + gotZ.fT);
        await P(() => { const L = __dbg.save.lc; L.t -= 1e9; L.log[0] = L.t; __dbg.lcRender(); }); await sleep(700);
        gotZ.f1 = await step(); if (!gotZ.f1 || gotZ.f1.st !== 1 || !/수채/.test(gotZ.f1.txt) || !/장구벌레/.test(gotZ.f1.feed)) badZ.push('수채 ' + JSON.stringify(gotZ.f1));
        gotZ.waterPx = await px(30, 220); if (!(gotZ.waterPx[2] > gotZ.waterPx[0] + 15)) badZ.push('물 그림 ' + gotZ.waterPx);
        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'v158-fly-nymph.jpg'), type: 'jpeg', quality: 60 }).catch(() => {});
        for (let k = 0; k < 4; k++) { await P(() => { const L = __dbg.save.lc; L.leafT -= 1e8; __dbg.lcRender(); }); await sleep(250); await page.click('#bLcFeed', { timeout: 6000 }).catch(() => P(() => { const b = document.querySelector('#bLcFeed'); if (b) b.click(); })); await sleep(250); }
        await P(() => { const L = __dbg.save.lc; L.leafT -= __dbg.lcT(L, 'leaf') + 500; __dbg.lcRender(); }); await sleep(500);
        gotZ.f2 = await step(); if (!gotZ.f2 || gotZ.f2.st !== 2 || !/물 밖으로/.test(gotZ.f2.txt)) badZ.push('물 밖으로 ' + JSON.stringify(gotZ.f2));
        await P(() => { const L = __dbg.save.lc; L.t -= __dbg.lcT(L, 'pre') + 500; __dbg.lcRender(); }); await sleep(500);
        gotZ.f3 = await step(); if (!gotZ.f3 || gotZ.f3.st !== 3 || !/날개돋이/.test(gotZ.f3.txt) || /번데기/.test(gotZ.f3.txt)) badZ.push('날개돋이 ' + JSON.stringify(gotZ.f3));
        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'v158-fly-emerge.jpg'), type: 'jpeg', quality: 60 }).catch(() => {});
        await P(() => { const L = __dbg.save.lc; L.t -= __dbg.lcT(L, 'pupa') + 500; __dbg.lcRender(); }); await sleep(700);
        gotZ.f4 = await step(); if (!gotZ.f4 || gotZ.f4.st !== 4 || !/불완전 탈바꿈/.test(gotZ.f4.tx) || !/날려 보내기/.test(gotZ.f4.free)) badZ.push('잠자리 ' + JSON.stringify(gotZ.f4));
        gotZ.fkeep = await P(() => { const S = __dbg.save; S.pets = S.pets.filter(p => p.id !== 'redfly').slice(0, 3); const n0 = S.pets.filter(p => p.id === 'redfly').length; document.querySelector('#bLcKeep').click(); return { pets: S.pets.filter(p => p.id === 'redfly').length - n0, k: S.lcKinds, n: __dbg.lcKindsN() }; });
        if (gotZ.fkeep.pets !== 1 || !gotZ.fkeep.k || gotZ.fkeep.k.fly !== 1 || gotZ.fkeep.n !== 2) badZ.push('사육장 ' + JSON.stringify(gotZ.fkeep));
        // 예전에 나비만 본 기록도 1종으로 쳐서 업적 '탈바꿈 박사'
        gotZ.ach = await P(() => { const S = __dbg.save; S.lcDone = (S.lcDone || 0) + 1; const a = __dbg.ACH_BY && __dbg.ACH_BY.lc_kinds; return { has: !a || !!a, n: __dbg.lcKindsN() }; });
        if (gotZ.ach.n !== 3) badZ.push('업적 ' + JSON.stringify(gotZ.ach));
        gotZ.draws = await P(() => __dbg.LC158.draws); if (!(gotZ.draws > 10)) badZ.push('그리기 ' + gotZ.draws);
        gotZ.img = await P(() => Promise.all(['soil', 'water', 'egg_rhino', 'larva_rhino', 'pupa_rhino', 'egg_redfly', 'larva_redfly', 'pupa_redfly'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(im.naturalWidth >= 100 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/lc/' + k + '.webp'; }))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotZ.img !== 8) badZ.push('그림 ' + gotZ.img + '/8');
        gotZ.err = await P(() => __dbg.LC158.err || __dbg.LC157.err); if (gotZ.err) badZ.push('오류 ' + String(gotZ.err).slice(0, 600));
        if (errs.length) badZ.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotZ.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v); if (gotZ.sv !== 13) badZ.push('저장 버전 ' + gotZ.sv);
      } catch (e) { badZ.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('장수풍뎅이·잠자리 한살이(v1.58): 고르기 4종·흙/물 그림·굼벵이·번데기방·수채·날개돋이(번데기 없음)·놓아주기·사육장·업적·화면 4종', !badZ.length, badZ.length ? badZ.join(' / ').slice(0, 1600) : JSON.stringify(gotZ).slice(0, 420));
      console.log('  v1.58 점검 값 ' + JSON.stringify(gotZ).slice(0, 1400));
    }
    // ---------- 1-9AA) 밤 불빛 채집 (v1.59): 장비점 구매, 낮에는 못 펴요, 가방 → 펴기, 천·등불, 곤충이 모여요(첫 손님 긴꼬리산누에나방), 5마리까지, 아침·멀어지면 접기, 업적, 화면 4종 ----------
    {
      const badL = [], gotL = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('korea')); await sleep(4000); await closeOv();
        await P(() => { __dbg.setWx('clear'); __dbg.setNight(false); });
        if (!(await P(() => !!window.__dbg.LAMP159))) throw new Error('LAMP159 없음 (불빛 채집 없음)');
        // 긴꼬리산누에나방: 한국 밤 친구, 지도에 자리가 없어서 저절로는 안 나와요
        gotL.sp = await P(() => { const sp = __dbg.SPI.actias; return sp ? { reg: sp.reg, t: sp.time, spots: __dbg.spotsFor(sp).length, cand: __dbg.lampCands159().map(s => s.id) } : null; });
        if (!gotL.sp || gotL.sp.reg !== 'korea' || gotL.sp.t !== 'night' || gotL.sp.spots !== 0 || !gotL.sp.cand.includes('actias') || !gotL.sp.cand.includes('rhino') || gotL.sp.cand.includes('firefly')) badL.push('새 친구 ' + JSON.stringify(gotL.sp));
        // 장비점 아이템 탭에서 사요
        gotL.shop = await P(() => { const s = __dbg.save; s.coins = 5000; document.querySelector('#bShop').click(); document.querySelector('#sTabs [data-t="item"]').click();
          const b = document.querySelector('#sBody button[data-lamp159b]'); const t = b ? b.textContent : ''; const c0 = s.coins; b && b.click();
          const own = document.querySelector('#sBody .lamp159 .eqb'); return { t, dc: c0 - s.coins, own: !!own, saved: !!JSON.parse(localStorage.getItem('summer-catch-v1')).gear.own.lamp }; });
        if (!/900/.test(gotL.shop.t) || gotL.shop.dc !== 900 || !gotL.shop.own || !gotL.shop.saved) badL.push('장비점 구매 ' + JSON.stringify(gotL.shop));
        await closeOv();
        // 낮에는 펴지지 않아요
        gotL.day = await P(() => { const ok = __dbg.lampOn159(); return { ok, on: __dbg.LAMP159.on, why: __dbg.lampWhy159() }; });
        if (gotL.day.ok || gotL.day.on || !/밤/.test(gotL.day.why)) badL.push('낮에 펴기 ' + JSON.stringify(gotL.day));
        // 밤 → 가방 → 펴기
        await P(() => __dbg.setNight(true)); await sleep(300);
        gotL.on = await P(() => { document.querySelector('#bBag').click(); const b = document.querySelector('#bagP button[data-lamp159]'); const t = b ? b.textContent : ''; b && b.click();
          const L = __dbg.LAMP159, pl = __dbg.player; return { btn: t, on: L.on, scene: !!(L.g && L.g.parent), d: L.pos ? +Math.hypot(L.pos.x - pl.x, L.pos.z - pl.z).toFixed(2) : -1, bag: document.querySelector('#bagP').classList.contains('open'), trk: __dbg.save.trk.lamp }; });
        if (gotL.on.btn !== '펴기' || !gotL.on.on || !gotL.on.scene || !(gotL.on.d > 1.5 && gotL.on.d < 3.6) || gotL.on.bag || gotL.on.trk < 1) badL.push('가방 → 펴기 ' + JSON.stringify(gotL.on));
        // 첫 손님은 저절로(4초쯤) 날아와요: 긴꼬리산누에나방, 등불 근처를 맴돌아요
        await page.waitForFunction(() => __dbg.LAMP159.spawned >= 1, null, { timeout: 20000, polling: 300 }).catch(() => {});
        await sleep(2500);
        gotL.first = await P(() => { const L = __dbg.LAMP159, c = L.cs[0]; if (!c) return null; const q = L.lant.getWorldPosition(c.pos.clone());
          return { id: c.sp.id, art: !!c.art, vis: c.mesh.visible, dl: +c.pos.distanceTo(q).toFixed(2), dSheet: +Math.hypot(c.pos.x - L.pos.x, c.pos.z - L.pos.z).toFixed(2) }; });
        if (!gotL.first || gotL.first.id !== 'actias' || !gotL.first.art || !(gotL.first.dl < 3.5) || !(gotL.first.dSheet < 4)) badL.push('첫 손님 ' + JSON.stringify(gotL.first));
        // 천에는 5마리까지, 천에 붙는 곤충은 천 위에 있어요
        gotL.many = await P(() => { const L = __dbg.LAMP159; for (let i = 0; i < 12; i++) __dbg.lampSpawn159(); const cs = L.cs.filter(c => !c.gone);
          const per = cs.filter(c => c.sp.mode === 'perch'), onSheet = per.filter(c => { const dx = c.pos.x - L.pos.x, dz = c.pos.z - L.pos.z; return Math.hypot(dx, dz) < 1.6 && c.pos.y > L.pos.y + 0.3 && c.pos.y < L.pos.y + 2.2; });
          return { n: cs.length, ids: [...new Set(cs.map(c => c.sp.id))], per: per.length, onSheet: onSheet.length, inCrs: cs.every(c => __dbg.crs().includes(c)) }; });
        if (gotL.many.n !== 5 || gotL.many.onSheet !== gotL.many.per || !gotL.many.inCrs) badL.push('여러 마리 ' + JSON.stringify(gotL.many));
        // 가방 줄: 접기 버튼, 화면 4종 안에 보여요
        gotL.vp = [];
        for (const [w, h, k] of [[360, 740, 'port'], [800, 360, 'land'], [673, 841, 'fold'], [1280, 800, 'tab']]) {
          await page.setViewportSize({ width: w, height: h }); await sleep(500);
          const r = await P(() => { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); const bp = document.querySelector('#bagP'); if (!bp.classList.contains('open')) document.querySelector('#bBag').click();
            const b = document.querySelector('#bagP button[data-lamp159]'); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const q = b.getBoundingClientRect();
            return { t: b.textContent, x: Math.round(q.left), r: Math.round(q.right), y: Math.round(q.top), b: Math.round(q.bottom), w: Math.round(q.width), h: Math.round(q.height), vw: innerWidth, vh: innerHeight }; });
          gotL.vp.push([k, r]);
          if (!r || r.t !== '접기' || r.x < 0 || r.r > r.vw || r.y < 0 || r.b > r.vh || r.w < 40 || r.h < 28) badL.push(k + ' 가방 접기 버튼 ' + JSON.stringify(r));
        }
        await page.setViewportSize({ width: 800, height: 360 }); await sleep(300); await P(() => { const bp = document.querySelector('#bagP'); bp.classList.remove('open'); });
        // 아침이 되면 저절로 접혀요
        await P(() => __dbg.setNight(false)); await sleep(300);
        // 느린 러너에서는 프레임 점검이 늦게 돌아요(최대 5초 기다려요, v1.68)
        await page.waitForFunction(() => !__dbg.LAMP159.on && !__dbg.LAMP159.g, null, { timeout: 5000, polling: 200 }).catch(() => {});
        gotL.dawn = await P(() => ({ on: __dbg.LAMP159.on, g: !!__dbg.LAMP159.g }));
        if (gotL.dawn.on || gotL.dawn.g) badL.push('아침에 접기 ' + JSON.stringify(gotL.dawn));
        // 다시 밤에 펴고 멀리(70m) 가면 접혀요
        await P(() => __dbg.setNight(true)); await sleep(300);
        gotL.far = await P(() => { const ok = __dbg.lampOn159(); const L = __dbg.LAMP159, pl = __dbg.player; pl.x = L.pos.x + (L.pos.x > 0 ? -70 : 70); return { ok }; });
        // 느린·빠른 러너 모두에서 다음 프레임 점검을 기다려요(최대 5초)
        await page.waitForFunction(() => !__dbg.LAMP159.on, null, { timeout: 5000, polling: 200 }).catch(() => {});
        gotL.far.on = await P(() => __dbg.LAMP159.on); gotL.far.trk = await P(() => __dbg.save.trk.lamp);
        if (gotL.far.on) gotL.far.why = await P(() => { const L = __dbg.LAMP159, pl = __dbg.player; return { d: L.pos ? +Math.hypot(pl.x - L.pos.x, pl.z - L.pos.z).toFixed(1) : null, ov: [...document.querySelectorAll('.ov.on')].map(o => o.id).join(','), bag: !!document.querySelector('#bagP.open') }; });
        if (!gotL.far.ok || gotL.far.on || gotL.far.trk < 2) badL.push('멀어지면 접기 ' + JSON.stringify(gotL.far));
        // 업적: 등불 채집가 · 옥색 요정
        gotL.ach = await P(() => { const S = __dbg.save; S.dex.actias = S.dex.actias || { n: 1, best: 11, rare: false }; const A = __dbg.ACH_BY || {}; return { lamp: !!A.lamp1, actias: !!A.actias1, d: !!S.dex.actias }; });
        if (!gotL.ach.lamp || !gotL.ach.actias) badL.push('업적 ' + JSON.stringify(gotL.ach));
        gotL.img = await P(() => Promise.all(['sp/actias', 'sp/actias__rare', 'field/actias', 'field/actias__rare'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(im.naturalWidth >= 100 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/korea/' + k + '.webp'; }))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotL.img !== 4) badL.push('그림 ' + gotL.img + '/4');
        gotL.err = await P(() => __dbg.LAMP159.err); if (gotL.err) badL.push('오류 ' + String(gotL.err).slice(0, 600));
        if (errs.length) badL.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotL.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v); if (gotL.sv !== 13) badL.push('저장 버전 ' + gotL.sv);
      } catch (e) { badL.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('밤 불빛 채집(v1.59): 장비점 구매·낮에는 못 펴기·가방 펴기·천과 등불·첫 손님 긴꼬리산누에나방·5마리까지·아침/멀어지면 접기·업적·화면 4종', !badL.length, badL.length ? badL.join(' / ').slice(0, 1600) : JSON.stringify(gotL).slice(0, 420));
      console.log('  v1.59 점검 값 ' + JSON.stringify(gotL).slice(0, 1400));
    }
    // ---------- 1-9AB) 쓰촨 대나무 숲 (v1.60): 열다섯 번째 지역, 친구 15종, 대나무 숲·산비탈 숲·참나무, 판다 연구소·대나무 먹이 단, 먼 산, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['panda', 'redpanda', 'goldmonkey', 'takin', 'bamboorat', 'redflysq', 'giantsal', 'bhutan', 'bamlocust', 'bamstick', 'hopei', 'sturgeon', 'mitten', 'goldpheas', 'bluemag'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('sichuan')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.SC160, sp = __dbg.SPECIES.filter(s => s.reg === 'sichuan');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, bam: K.bamboo, groves: K.groves, forest: K.forest, oak: __dbg.W.trees.filter(t => t.sap).length, station: K.station, plat: K.platform, hor: K.horizon,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'sichuan').length, zones: (__dbg.ZONES19.sichuan || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="sichuan"]'); const ok = !!b && /\/1[5-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'sichuan' || g.terr !== 'galapagos' || g.sp !== 15 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.bam >= 150) || !(g.groves >= 6) || !(g.forest >= 60) || !(g.oak >= 6) || g.station !== 1 || g.plat !== 1 || !(g.hor >= 20)) badK.push('대나무·숲·참나무·연구소·먹이 단·먼 산 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/sichuan/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/sichuan/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        gotK.deep = await P(() => Promise.all(['banded', 'yafish'].flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/deep/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotK.deep !== 4) badK.push('잠수 친구 그림 ' + gotK.deep + '/4');
        if (gotK.art !== 34) badK.push('그림 ' + gotK.art + '/34');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'sichuan'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'sichuan').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'sichuan').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'sichuan' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 판다 연구소·먹이 단·대나무 덤불은 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 40)) badK.push('부딪히는 물건 ' + gotK.solid);
        await shot('v160-sichuan');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('sichuan', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'sichuan' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v160-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('bamboocup') && ids.includes('pandabamboo'); });
        if (!gotK.tr) badK.push('쓰촨 보물');
        gotK.amb = await P(() => !!__dbg.T145.sichuan && __dbg.amb145Where() === 'sichuan');
        if (!gotK.amb) badK.push('쓰촨 자연 소리');
        gotK.err = await P(() => __dbg.SC160.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('쓰촨 대나무 숲(v1.60): 지역·친구 15종·그림·대나무 숲·산 숲·참나무·판다 연구소·먹이 단·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.60 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9AC) 스위스 알프스 (v1.61): 열여섯 번째 지역, 친구 15종, 눈 덮인 산·가문비나무 숲·참나무, 나무 산장·우유통 단, 먼 눈 봉우리, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['ibex', 'chamois', 'alpmarmot', 'redfox', 'mtnhare', 'eusquirrel', 'alpsal', 'alpapollo', 'alpgrass', 'rosalia', 'eustag', 'browntrout', 'noblecray', 'lammer', 'chough'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('alps')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.AL161, sp = __dbg.SPECIES.filter(s => s.reg === 'alps');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, forest: K.forest, oak: __dbg.W.trees.filter(t => t.sap).length, chalet: K.chalet, milk: K.milk, hor: K.horizon, snow: +Math.max(...[-80, -60, -40, 0, 40].map(x => __dbg.heightAt(x, -84))).toFixed(2),
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'alps').length, zones: (__dbg.ZONES19.alps || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="alps"]'); const ok = !!b && /\/1[5-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'alps' || g.terr !== 'galapagos' || g.sp !== 15 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.forest >= 60) || !(g.oak >= 6) || g.chalet !== 1 || g.milk !== 1 || !(g.hor >= 30) || !(g.snow >= 6)) badK.push('숲·참나무·산장·우유통 단·먼 봉우리·높은 산 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/alps/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/alps/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        gotK.deep = await P(() => Promise.all(['alpchar', 'huchen'].flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/deep/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotK.deep !== 4) badK.push('잠수 친구 그림 ' + gotK.deep + '/4');
        if (gotK.art !== 34) badK.push('그림 ' + gotK.art + '/34');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'alps'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'alps').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'alps').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'alps' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 나무 산장·우유통 단·캠프 물건은 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 4)) badK.push('부딪히는 물건 ' + gotK.solid);
        gotK.dupIds = await P(() => { const seen = new Set(), d = []; for (const sp of __dbg.SPECIES) { if (seen.has(sp.id)) d.push(sp.id); seen.add(sp.id); } return d; });
        if (gotK.dupIds.length) badK.push('친구 id 겹침 ' + gotK.dupIds.join(','));
        gotK.snowFl = await P(() => (__dbg.W.flowers || []).filter(f => __dbg.heightAt(f.x, f.z) > 5.2).length);
        if (gotK.snowFl > 0) badK.push('눈 위 꽃 ' + gotK.snowFl);
        await shot('v161-alps');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('alps', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'alps' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v161-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('cowbell') && ids.includes('edelweiss'); });
        if (!gotK.tr) badK.push('알프스 보물');
        gotK.amb = await P(() => !!__dbg.T145.alps && __dbg.amb145Where() === 'alps');
        if (!gotK.amb) badK.push('알프스 자연 소리');
        gotK.err = await P(() => __dbg.AL161.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('스위스 알프스(v1.61): 지역·친구 15종·그림·눈 덮인 산·가문비나무 숲·참나무·나무 산장·우유통 단·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.61 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9AD) 인도 정글 (v1.62): 열일곱 번째 지역, 친구 15종, 넓은잎나무 숲·참나무, 관찰 망루·나무 수레, 먼 초록 언덕, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['tiger', 'asianele', 'slothbear', 'langur', 'chital', 'mongoose', 'kingcobra', 'bluemormon', 'jewel', 'indkaty', 'mahseer', 'mugger', 'indcrab', 'peacock', 'parakeet'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('india')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.IN162, sp = __dbg.SPECIES.filter(s => s.reg === 'india');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, forest: K.forest, oak: __dbg.W.trees.filter(t => t.sap).length, machan: K.machan, cart: K.cart, hor: K.horizon,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'india').length, zones: (__dbg.ZONES19.india || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="india"]'); const ok = !!b && /\/1[5-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'india' || g.terr !== 'galapagos' || g.sp !== 15 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.forest >= 60) || !(g.oak >= 6) || g.machan !== 1 || g.cart !== 1 || !(g.hor >= 30)) badK.push('숲·참나무·망루·수레·먼 언덕 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/india/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/india/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        gotK.deep = await P(() => Promise.all(['giantgourami', 'goonch'].flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/deep/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotK.deep !== 4) badK.push('잠수 친구 그림 ' + gotK.deep + '/4');
        if (gotK.art !== 34) badK.push('그림 ' + gotK.art + '/34');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'india'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'india').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'india').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'india' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 관찰 망루·나무 수레·캠프 물건은 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 4)) badK.push('부딪히는 물건 ' + gotK.solid);
        gotK.dupIds = await P(() => { const seen = new Set(), d = []; for (const sp of __dbg.SPECIES) { if (seen.has(sp.id)) d.push(sp.id); seen.add(sp.id); } return d; });
        if (gotK.dupIds.length) badK.push('친구 id 겹침 ' + gotK.dupIds.join(','));
        // 망루 안쪽으로는 못 들어가요(기둥 사이 막힘)
        gotK.mach = await P(() => __dbg.W.solids.some(o => o.hx >= 1.7 && o.hx <= 1.9 && o.hz >= 1.7 && o.hz <= 1.9));
        if (!gotK.mach) badK.push('망루 부딪힘');
        await shot('v162-india');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('india', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'india' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v162-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('peafeather') && ids.includes('mangoseed'); });
        if (!gotK.tr) badK.push('인도 보물');
        gotK.amb = await P(() => !!__dbg.T145.india && __dbg.amb145Where() === 'india');
        if (!gotK.amb) badK.push('인도 자연 소리');
        gotK.err = await P(() => __dbg.IN162.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('인도 정글(v1.62): 지역·친구 15종·그림·숲·참나무·관찰 망루·나무 수레·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.62 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9AE) 코스타리카 구름숲 (v1.63): 열여덟 번째 지역, 친구 15종, 이끼 숲·참나무, 비 쉼터·벌새 꿀물 기둥, 먼 산과 구름띠, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['twotoed', 'howler', 'coati', 'agouti', 'eyelashviper', 'redeyefrog', 'strawfrog', 'glasswing', 'elephantbeetle', 'rainbowhopper', 'guapote', 'crcrab', 'quetzal', 'motmot', 'sabrewing'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('costarica')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.CR163, sp = __dbg.SPECIES.filter(s => s.reg === 'costarica');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, forest: K.forest, oak: __dbg.W.trees.filter(t => t.sap).length, shelter: K.shelter, feeder: K.feeder, hor: K.horizon,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'costarica').length, zones: (__dbg.ZONES19.costarica || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="costarica"]'); const ok = !!b && /\/1[5-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'costarica' || g.terr !== 'galapagos' || g.sp !== 15 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.forest >= 60) || !(g.oak >= 6) || g.shelter !== 1 || g.feeder !== 1 || !(g.hor >= 30)) badK.push('숲·참나무·비 쉼터·꿀물 기둥·먼 산 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/costarica/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/costarica/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        gotK.deep = await P(() => Promise.all(['tropgar', 'tarpon'].flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/deep/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotK.deep !== 4) badK.push('잠수 친구 그림 ' + gotK.deep + '/4');
        if (gotK.art !== 34) badK.push('그림 ' + gotK.art + '/34');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'costarica'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'costarica').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'costarica').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'costarica' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 비 쉼터·꿀물 기둥·캠프 물건은 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 4)) badK.push('부딪히는 물건 ' + gotK.solid);
        gotK.dupIds = await P(() => { const seen = new Set(), d = []; for (const sp of __dbg.SPECIES) { if (seen.has(sp.id)) d.push(sp.id); seen.add(sp.id); } return d; });
        if (gotK.dupIds.length) badK.push('친구 id 겹침 ' + gotK.dupIds.join(','));
        // 비 쉼터 안쪽으로는 못 들어가요(기둥 사이 막힘)
        gotK.shel = await P(() => __dbg.W.solids.some(o => o.hx >= 1.75 && o.hx <= 1.85 && o.hz >= 1.35 && o.hz <= 1.45));
        if (!gotK.shel) badK.push('비 쉼터 부딪힘');
        await shot('v163-costarica');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('costarica', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'costarica' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v163-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('quetzalfeather') && ids.includes('oxcart'); });
        if (!gotK.tr) badK.push('코스타리카 보물');
        gotK.amb = await P(() => !!__dbg.T145.costarica && __dbg.amb145Where() === 'costarica');
        if (!gotK.amb) badK.push('코스타리카 자연 소리');
        gotK.err = await P(() => __dbg.CR163.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('코스타리카 구름숲(v1.63): 지역·친구 15종·그림·이끼 숲·참나무·비 쉼터·꿀물 기둥·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.63 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9AF) 콩고 열대우림 (v1.64): 열아홉 번째 지역, 친구 15종, 빽빽한 숲·참나무, 풀 지붕 오두막·통나무 카누, 먼 숲 언덕과 물안개, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['okapi', 'forestele', 'bongo', 'redhog', 'colobus', 'dwarfcroc', 'goliathfrog', 'gaboonviper', 'afroswallow', 'afrochafer', 'congotetra', 'congocrab', 'greyparrot', 'turaco', 'congopeafowl'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('congo')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.CG164, sp = __dbg.SPECIES.filter(s => s.reg === 'congo');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, forest: K.forest, oak: __dbg.W.trees.filter(t => t.sap).length, hut: K.hut, canoe: K.canoe, hor: K.horizon,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'congo').length, zones: (__dbg.ZONES19.congo || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="congo"]'); const ok = !!b && /\/1[5-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'congo' || g.terr !== 'galapagos' || g.sp !== 15 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.forest >= 60) || !(g.oak >= 6) || g.hut !== 1 || g.canoe !== 1 || !(g.hor >= 30)) badK.push('숲·참나무·오두막·카누·먼 언덕 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/congo/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/congo/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        gotK.deep = await P(() => Promise.all(['bichir', 'elephantnose'].flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/deep/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotK.deep !== 4) badK.push('잠수 친구 그림 ' + gotK.deep + '/4');
        if (gotK.art !== 34) badK.push('그림 ' + gotK.art + '/34');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'congo'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'congo').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'congo').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'congo' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 오두막·카누·캠프 물건은 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 4)) badK.push('부딪히는 물건 ' + gotK.solid);
        gotK.dupIds = await P(() => { const seen = new Set(), d = []; for (const sp of __dbg.SPECIES) { if (seen.has(sp.id)) d.push(sp.id); seen.add(sp.id); } return d; });
        if (gotK.dupIds.length) badK.push('친구 id 겹침 ' + gotK.dupIds.join(','));
        // 오두막과 카누에는 부딪혀요
        gotK.hut = await P(() => __dbg.W.solids.some(o => o.hx >= 1.8 && o.hx <= 1.9 && o.hz >= 1.8 && o.hz <= 1.9) && __dbg.W.solids.some(o => o.hx === 1.5 && o.hz === 0.7));
        if (!gotK.hut) badK.push('오두막·카누 부딪힘');
        await shot('v164-congo');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('congo', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'congo' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v164-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('parrotfeather') && ids.includes('kolanut'); });
        if (!gotK.tr) badK.push('콩고 보물');
        gotK.amb = await P(() => !!__dbg.T145.congo && __dbg.amb145Where() === 'congo');
        if (!gotK.amb) badK.push('콩고 자연 소리');
        gotK.err = await P(() => __dbg.CG164.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('콩고 열대우림(v1.64): 지역·친구 15종·그림·빽빽한 숲·참나무·오두막·카누·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.64 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9AG) 하와이 화산섬 (v1.65): 스무 번째 지역, 친구 15종, 숲·참나무, 하레 오두막·서핑보드 거치대, 연기 나는 큰 화산, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['honu', 'kahuli', 'happyface', 'kamehameha', 'jchameleon', 'daygecko', 'koabug', 'pinao', 'oopu', 'ghostcrab', 'hawaiihawk', 'pueo', 'iiwi', 'hoarybat', 'hawaiistilt'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('hawaii')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.HW165, sp = __dbg.SPECIES.filter(s => s.reg === 'hawaii');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, forest: K.forest, oak: __dbg.W.trees.filter(t => t.sap).length, hale: K.hale, rack: K.rack, vol: K.volcano, hor: K.horizon,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'hawaii').length, zones: (__dbg.ZONES19.hawaii || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="hawaii"]'); const ok = !!b && /\/1[5-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'hawaii' || g.terr !== 'galapagos' || g.sp !== 15 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.forest >= 60) || !(g.oak >= 6) || g.hale !== 1 || g.rack !== 1 || g.vol !== 1 || !(g.hor >= 20)) badK.push('숲·참나무·하레·거치대·화산 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/hawaii/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/hawaii/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        gotK.deep = await P(() => Promise.all(['yellowtang', 'humuhumu'].flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/deep/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotK.deep !== 4) badK.push('잠수 친구 그림 ' + gotK.deep + '/4');
        if (gotK.art !== 34) badK.push('그림 ' + gotK.art + '/34');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'hawaii'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'hawaii').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'hawaii').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'hawaii' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 하레 오두막·서핑보드 거치대·캠프 물건은 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 4)) badK.push('부딪히는 물건 ' + gotK.solid);
        gotK.dupIds = await P(() => { const seen = new Set(), d = []; for (const sp of __dbg.SPECIES) { if (seen.has(sp.id)) d.push(sp.id); seen.add(sp.id); } return d; });
        if (gotK.dupIds.length) badK.push('친구 id 겹침 ' + gotK.dupIds.join(','));
        // 하레 오두막과 서핑보드 거치대에는 부딪혀요
        gotK.hale = await P(() => __dbg.W.solids.some(o => Math.abs(o.hx - 1.75) < 0.01 && Math.abs(o.hz - 1.85) < 0.01) && __dbg.W.solids.some(o => Math.abs(o.hx - 1.45) < 0.01 && Math.abs(o.hz - 0.55) < 0.01));
        if (!gotK.hale) badK.push('하레·거치대 부딪힘');
        await shot('v165-hawaii');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('hawaii', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'hawaii' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v165-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('flowerlei') && ids.includes('olivinesand'); });
        if (!gotK.tr) badK.push('하와이 보물');
        gotK.amb = await P(() => !!__dbg.T145.hawaii && __dbg.amb145Where() === 'hawaii');
        if (!gotK.amb) badK.push('하와이 자연 소리');
        gotK.err = await P(() => __dbg.HW165.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('하와이 화산섬(v1.65): 지역·친구 15종·그림·숲·참나무·하레 오두막·서핑보드 거치대·화산·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.65 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9AH) 파타고니아 (v1.66): 스물한 번째 지역, 친구 15종, 숲·참나무, 양털 창고·말 매는 난간, 뾰족한 화강암 봉우리, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['guanaco', 'rhea', 'condor', 'mara', 'pudu', 'grayfox', 'andeancat', 'darwinfrog', 'chflamingo', 'chstag', 'caracara', 'burowl', 'liolaemus', 'patbutter', 'aegla'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('patagonia')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.PT166, sp = __dbg.SPECIES.filter(s => s.reg === 'patagonia');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, forest: K.forest, oak: __dbg.W.trees.filter(t => t.sap).length, shed: K.shed, rail: K.rail, peaks: K.peaks, hor: K.horizon,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'patagonia').length, zones: (__dbg.ZONES19.patagonia || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="patagonia"]'); const ok = !!b && /\/1[5-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'patagonia' || g.terr !== 'galapagos' || g.sp !== 15 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.forest >= 60) || !(g.oak >= 6) || g.shed !== 1 || g.rail !== 1 || !(g.peaks >= 8) || !(g.hor >= 20)) badK.push('숲·참나무·창고·난간·봉우리 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/patagonia/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/patagonia/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        gotK.deep = await P(() => Promise.all(['patperch', 'puyen'].flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/deep/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotK.deep !== 4) badK.push('잠수 친구 그림 ' + gotK.deep + '/4');
        if (gotK.art !== 34) badK.push('그림 ' + gotK.art + '/34');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'patagonia'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'patagonia').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'patagonia').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'patagonia' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 양털 창고·말 매는 난간·캠프 물건은 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 4)) badK.push('부딪히는 물건 ' + gotK.solid);
        gotK.dupIds = await P(() => { const seen = new Set(), d = []; for (const sp of __dbg.SPECIES) { if (seen.has(sp.id)) d.push(sp.id); seen.add(sp.id); } return d; });
        if (gotK.dupIds.length) badK.push('친구 id 겹침 ' + gotK.dupIds.join(','));
        // 양털 창고와 말 매는 난간에는 부딪혀요
        gotK.shed = await P(() => __dbg.W.solids.some(o => Math.abs(o.hx - 1.8) < 0.01 && Math.abs(o.hz - 1.4) < 0.01) && __dbg.W.solids.some(o => Math.abs(o.hx - 1.55) < 0.01 && Math.abs(o.hz - 0.35) < 0.01));
        if (!gotK.shed) badK.push('창고·난간 부딪힘');
        await shot('v166-patagonia');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('patagonia', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'patagonia' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v166-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('calafateberry') && ids.includes('glacierice'); });
        if (!gotK.tr) badK.push('파타고니아 보물');
        gotK.amb = await P(() => !!__dbg.T145.patagonia && __dbg.amb145Where() === 'patagonia');
        if (!gotK.amb) badK.push('파타고니아 자연 소리');
        gotK.err = await P(() => __dbg.PT166.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('파타고니아(v1.66): 지역·친구 15종·그림·숲·참나무·양털 창고·말 매는 난간·봉우리·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.66 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9AI) 뉴질랜드 (v1.69): 스물두 번째 지역, 친구 15종, 나무고사리 숲·참나무, 빨간 지붕 산장·카약 걸이, 눈 덮인 남알프스, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['kiwi', 'kakapo', 'takahe', 'tuatara', 'jewelgecko', 'hamfrog', 'weta', 'puriri', 'nzadmiral', 'koura', 'karearea', 'kea', 'morepork', 'tui', 'fantail'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('newzealand')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.NZ167, sp = __dbg.SPECIES.filter(s => s.reg === 'newzealand');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, forest: K.forest, oak: __dbg.W.trees.filter(t => t.sap).length, hut: K.hut, kayak: K.kayak, alps: K.alps, hor: K.horizon,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'newzealand').length, zones: (__dbg.ZONES19.newzealand || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="newzealand"]'); const ok = !!b && /\/1[5-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'newzealand' || g.terr !== 'galapagos' || g.sp !== 15 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.forest >= 60) || !(g.oak >= 6) || g.hut !== 1 || g.kayak !== 1 || !(g.alps >= 8) || !(g.hor >= 20)) badK.push('숲·참나무·산장·카약·남알프스 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/newzealand/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/newzealand/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        gotK.deep = await P(() => Promise.all(['kokopu', 'longfineel'].flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/deep/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotK.deep !== 4) badK.push('잠수 친구 그림 ' + gotK.deep + '/4');
        if (gotK.art !== 34) badK.push('그림 ' + gotK.art + '/34');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'newzealand'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'newzealand').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'newzealand').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'newzealand' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 산장·카약 걸이·캠프 물건은 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 4)) badK.push('부딪히는 물건 ' + gotK.solid);
        gotK.dupIds = await P(() => { const seen = new Set(), d = []; for (const sp of __dbg.SPECIES) { if (seen.has(sp.id)) d.push(sp.id); seen.add(sp.id); } return d; });
        if (gotK.dupIds.length) badK.push('친구 id 겹침 ' + gotK.dupIds.join(','));
        // 산장과 카약 걸이에는 부딪혀요
        gotK.hut = await P(() => __dbg.W.solids.some(o => Math.abs(o.hx - 1.9) < 0.01 && Math.abs(o.hz - 1.5) < 0.01) && __dbg.W.solids.some(o => Math.abs(o.hx - 1.6) < 0.01 && Math.abs(o.hz - 0.45) < 0.01));
        if (!gotK.hut) badK.push('산장·카약 부딪힘');
        await shot('v167-newzealand');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('newzealand', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'newzealand' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v167-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('silverfern') && ids.includes('pounamu'); });
        if (!gotK.tr) badK.push('뉴질랜드 보물');
        gotK.amb = await P(() => !!__dbg.T145.newzealand && __dbg.amb145Where() === 'newzealand');
        if (!gotK.amb) badK.push('뉴질랜드 자연 소리');
        gotK.err = await P(() => __dbg.NZ167.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('뉴질랜드(v1.69): 지역·친구 15종·그림·고사리 숲·참나무·산장·카약 걸이·남알프스·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.67 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9AJ) 코모도 섬 (v1.73): 스물세 번째 지역, 친구 12종, 나무·야자·참나무, 레인저 초소·고깃배, 바다 건너 섬들, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['komodo', 'timordeer', 'macaque', 'timorpython', 'draco', 'giraffastag', 'appias', 'landhermit', 'seaeagle', 'elegantpitta', 'collaredkf', 'flyingfox'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('komodo')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.KM173, sp = __dbg.SPECIES.filter(s => s.reg === 'komodo');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, forest: K.trees + K.palm, palm: K.palm, oak: __dbg.W.trees.filter(t => t.sap).length, hut: K.station, kayak: K.boat, alps: K.isles, hor: K.horizon,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'komodo').length, zones: (__dbg.ZONES19.komodo || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="komodo"]'); const ok = !!b && /\/1[2-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'komodo' || g.terr !== 'galapagos' || g.sp !== 12 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.forest >= 50) || !(g.palm >= 10) || !(g.oak >= 6) || g.hut !== 1 || g.kayak !== 1 || !(g.alps >= 8) || !(g.hor >= 20)) badK.push('나무·야자·참나무·초소·고깃배·섬 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/komodo/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/komodo/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        gotK.deep = await P(() => Promise.all(['clownfish', 'napoleon'].flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/deep/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotK.deep !== 4) badK.push('잠수 친구 그림 ' + gotK.deep + '/4');
        if (gotK.art !== 28) badK.push('그림 ' + gotK.art + '/28');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'komodo'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'komodo').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'komodo').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'komodo' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 초소·고깃배·캠프 물건은 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 4)) badK.push('부딪히는 물건 ' + gotK.solid);
        gotK.dupIds = await P(() => { const seen = new Set(), d = []; for (const sp of __dbg.SPECIES) { if (seen.has(sp.id)) d.push(sp.id); seen.add(sp.id); } return d; });
        if (gotK.dupIds.length) badK.push('친구 id 겹침 ' + gotK.dupIds.join(','));
        // 레인저 초소와 고깃배에는 부딪혀요
        gotK.hut = await P(() => __dbg.W.solids.some(o => Math.abs(o.hx - 2.05) < 0.01 && Math.abs(o.hz - 1.65) < 0.01) && __dbg.W.solids.some(o => Math.abs(o.hx - 1.75) < 0.01 && Math.abs(o.hz - 0.55) < 0.01));
        if (!gotK.hut) badK.push('초소·고깃배 부딪힘');
        await shot('v173-komodo');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('komodo', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'komodo' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v173-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('pinksand') && ids.includes('seapearl'); });
        if (!gotK.tr) badK.push('코모도 섬 보물');
        gotK.amb = await P(() => !!__dbg.T145.komodo && __dbg.amb145Where() === 'komodo');
        if (!gotK.amb) badK.push('코모도 섬 자연 소리');
        gotK.err = await P(() => __dbg.KM173.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('코모도 섬(v1.73): 지역·친구 12종·그림·나무·야자·참나무·레인저 초소·고깃배·섬·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.73 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
    // ---------- 1-9AK) 홋카이도 (v1.74): 스물네 번째 지역, 친구 12종, 자작나무·가문비 숲·호숫가 나무·참나무, 농장 창고·라벤더 꽃수레, 눈 덮인 화산, 캠프 사람 2명, 작은 구역 2곳, 보물 2가지 ----------
    {
      const badK = [], gotK = {};
      const fx = fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8');
      const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
      const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
      const RK = ['higuma', 'ezosika', 'kitakitsune', 'ezorisu', 'momonga', 'miyamastag', 'omurasaki', 'ezofrog', 'ezosal', 'fishowl', 'tancho', 'shimaenaga'];
      try {
        await bootWith(page, url, { 'summer-catch-v1': fx });
        const P = (f, a) => page.evaluate(f, a);
        const closeOv = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); });
        await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
        await page.click('#bStart'); await sleep(1500); await closeOv();
        await P(() => __dbg.travel('hokkaido')); await sleep(3500); await closeOv();
        gotK.reg = await P(rk => { const R = __dbg.reg(), Pl = __dbg.player, K = __dbg.HK174, sp = __dbg.SPECIES.filter(s => s.reg === 'hokkaido');
          return { id: R.id, terr: R.terrain, sp: sp.length, ids: rk.every(id => sp.some(s => s.id === id)), trees: __dbg.W.trees.length, forest: K.trees + K.lake, lake: K.lake, oak: __dbg.W.trees.filter(t => t.sap).length, hut: K.barn, kayak: K.cart, alps: K.peaks, hor: K.horizon,
            dep: +__dbg.depthAt(Pl.x, Pl.z).toFixed(2), h: +__dbg.heightAt(Pl.x, Pl.z).toFixed(2), npc: __dbg.NPCS.filter(d => d.reg === 'hokkaido').length, zones: (__dbg.ZONES19.hokkaido || []).length,
            dexTab: (() => { document.querySelector('#bDex').click(); const b = document.querySelector('#dTabs [data-r="hokkaido"]'); const ok = !!b && /\/1[2-9]/.test(b.textContent); document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); return ok; })() }; }, RK);
        const g = gotK.reg;
        if (g.id !== 'hokkaido' || g.terr !== 'galapagos' || g.sp !== 12 || !g.ids) badK.push('지역·친구 ' + JSON.stringify(g));
        if (!(g.forest >= 50) || !(g.lake >= 6) || !(g.oak >= 6) || g.hut !== 1 || g.kayak !== 1 || !(g.alps >= 6) || !(g.hor >= 20)) badK.push('숲·호숫가 나무·참나무·창고·꽃수레·화산 ' + JSON.stringify(g));
        if (g.dep > 0 || g.npc !== 2 || g.zones !== 3 || !g.dexTab) badK.push('도착·사람·구역·도감 ' + JSON.stringify(g));
        gotK.art = await P(rk => Promise.all(rk.flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(Math.max(im.naturalWidth, im.naturalHeight) >= 128 ? 1 : 0); im.onerror = () => res(0); im.src = 'art/hokkaido/' + k + '/' + id + '.webp'; })))
          .concat(['key_main', 'tree_a', 'sky_day', 'tex_grass'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/hokkaido/env/' + k + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)), RK);
        gotK.deep = await P(() => Promise.all(['himemasu', 'ito'].flatMap(id => ['sp', 'field'].map(k => new Promise(res => { const im = new Image(); im.onload = () => res(1); im.onerror = () => res(0); im.src = 'art/deep/' + k + '/' + id + '.webp'; })))).then(a => a.reduce((x, y) => x + y, 0)));
        if (gotK.deep !== 4) badK.push('잠수 친구 그림 ' + gotK.deep + '/4');
        if (gotK.art !== 28) badK.push('그림 ' + gotK.art + '/28');
        // 친구가 실제로 나와요(낮)
        await page.waitForFunction(() => { const L = __dbg.crs().filter(c => !c.gone && c.sp.reg === 'hokkaido'); return L.length >= 6 && new Set(L.map(c => c.sp.id)).size >= 4; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
        gotK.crs = await P(() => { const L = __dbg.crs().filter(c => !c.gone); const k = new Set(L.filter(c => c.sp.reg === 'hokkaido').map(c => c.sp.id)); return { n: L.length, rk: L.filter(c => c.sp.reg === 'hokkaido').length, kinds: k.size, other: L.filter(c => c.sp.reg && c.sp.reg !== 'hokkaido' && !c.sp.myth && !c.sp.anyReg).length }; });
        if (!(gotK.crs.rk >= 6) || !(gotK.crs.kinds >= 3)) badK.push('친구 나오기 ' + JSON.stringify(gotK.crs));
        // 창고·꽃수레·캠프 물건은 부딪혀요
        gotK.solid = await P(() => __dbg.W.solids.length); if (!(gotK.solid >= 4)) badK.push('부딪히는 물건 ' + gotK.solid);
        gotK.dupIds = await P(() => { const seen = new Set(), d = []; for (const sp of __dbg.SPECIES) { if (seen.has(sp.id)) d.push(sp.id); seen.add(sp.id); } return d; });
        if (gotK.dupIds.length) badK.push('친구 id 겹침 ' + gotK.dupIds.join(','));
        // 농장 창고와 라벤더 꽃수레에는 부딪혀요
        gotK.hut = await P(() => __dbg.W.solids.some(o => Math.abs(o.hx - 2.2) < 0.01 && Math.abs(o.hz - 1.7) < 0.01) && __dbg.W.solids.some(o => Math.abs(o.hx - 1.1) < 0.01 && Math.abs(o.hz - 0.6) < 0.01));
        if (!gotK.hut) badK.push('창고·꽃수레 부딪힘');
        await shot('v174-hokkaido');
        // 작은 구역 2곳
        for (const k of [1, 2]) {
          await P(k => __dbg.zoneLoad('hokkaido', k), k);
          const z = await page.waitForFunction(k => { const c = __dbg.crs().filter(c => !c.gone); return __dbg.ZN.k === k && c.length > 0 ? { k: __dbg.ZN.k, n: c.length, dep: +__dbg.depthAt(__dbg.player.x, __dbg.player.z).toFixed(2), reg: __dbg.reg().id } : null; }, k, { timeout: 60000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
          gotK['z' + k] = z; if (!z || z.reg !== 'hokkaido' || z.dep > 0) badK.push('작은 구역 ' + k + ' ' + JSON.stringify(z));
          await sleep(1200); await closeOv(); await shot('v174-zone' + k);
        }
        gotK.tr = await P(() => { const ids = __dbg.trPool().map(x => x.id); return ids.includes('lavsachet') && ids.includes('marimo'); });
        if (!gotK.tr) badK.push('홋카이도 보물');
        gotK.amb = await P(() => !!__dbg.T145.hokkaido && __dbg.amb145Where() === 'hokkaido');
        if (!gotK.amb) badK.push('홋카이도 자연 소리');
        gotK.err = await P(() => __dbg.HK174.err);
        if (gotK.err) badK.push('오류 ' + String(gotK.err).slice(0, 600));
        if (errs.length) badK.push('콘솔 오류 ' + errs.slice(0, 2).join(' / '));
        gotK.sv = await P(() => JSON.parse(localStorage.getItem('summer-catch-v1')).v);
        if (gotK.sv !== 13) badK.push('저장 버전 ' + gotK.sv);
      } catch (e) { badK.push(e.message.split('\n')[0]); }
      await ctx.close();
      check('홋카이도(v1.74): 지역·친구 12종·그림·숲·호숫가 나무·참나무·농장 창고·라벤더 꽃수레·화산·캠프 사람·작은 구역 2곳·보물·소리·도감', !badK.length, badK.length ? badK.join(' / ').slice(0, 1600) : JSON.stringify(gotK).slice(0, 420));
      console.log('  v1.74 점검 값 ' + JSON.stringify(gotK).slice(0, 1400));
    }
  }

  // ---------- 2) 저장 이전 ----------
  const fxDir = path.join(HERE, 'fixtures');
  const fixtures = fs.readdirSync(fxDir).filter(f => /^save-v\d+.*\.json$/.test(f)).sort((a, b) => parseInt(a.slice(6)) - parseInt(b.slice(6)));
  for (const f of (PART && PART !== 2 ? [] : fixtures)) {
    const src = JSON.parse(fs.readFileSync(path.join(fxDir, f), 'utf8'));
    const { page, errs, ctx } = await newPage(browser, url);
    await bootWith(page, url, { 'summer-catch-v1': src });
    await page.waitForFunction(v => { try { return JSON.parse(localStorage.getItem('summer-catch-v1')).v === v; } catch (e) { return false; } }, SAVE_V, { timeout: 30000 }).catch(() => {});
    await sleep(1000);
    const out = await page.evaluate(() => JSON.parse(localStorage.getItem('summer-catch-v1')));
    const diffs = [];
    for (const k of Object.keys(src)) {
      if (VOLATILE.has(k)) continue;
      diffs.push(...contained(src[k], out[k], k));
    }
    const coreLost = CORE.filter(k => k in src && !(k in out));
    check(`저장 이전 ${f}: v${src.v} → v${out.v}`, out.v === SAVE_V, `코인 ${src.coins}→${out.coins}, 도감 ${Object.keys(src.dex).length}→${Object.keys(out.dex).length}, 사육장 ${src.pets.length}→${out.pets.length}`);
    check(`저장 이전 ${f}: 기록 그대로`, !diffs.length && !coreLost.length, [...coreLost.map(k => k + ' 사라짐'), ...diffs].slice(0, 6).join(' / '));
    const e = errDelta(errs, 0);
    check(`저장 이전 ${f}: 오류 0`, !e.length, e.slice(0, 5).join(' / '));
    await ctx.close();
  }

  // ---------- 2-2) 저장 안전 (v1.17: 망가진 기록 되살리기·기기 안 백업) ----------
  if (!PART || PART === 2) {
    const last = fixtures[fixtures.length - 1];
    const good = JSON.parse(fs.readFileSync(path.join(fxDir, last), 'utf8'));
    const BROKEN = '{"dex":{"redfly":{"n":9,"be';
    const nDex = Object.keys(good.dex).length;
    // (가) 기록 파일이 깨졌고 백업이 있음 → 백업으로 되살림
    {
      const { page, errs, ctx } = await newPage(browser, url);
      await bootWith(page, url, { 'summer-catch-v1': BROKEN, 'summer-catch-bak:summer-catch-v1': JSON.stringify([{ at: Date.now() - 3600e3, v: good.v, n: nDex, t: good.total, s: JSON.stringify(good) }]) });
      await page.waitForFunction(v => { try { return JSON.parse(localStorage.getItem('summer-catch-v1')).v === v; } catch (e) { return false; } }, SAVE_V, { timeout: 30000 }).catch(() => {});
      const r = await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('summer-catch-v1')); const br = Object.keys(localStorage).filter(k => k.startsWith('summer-catch-v1:broken:')); return { rec: __dbg.SAVE_RECOVER, dex: Object.keys(o.dex).length, pets: o.pets.length, coins: o.coins, v: o.v, broken: br.length, brokenSame: br.length ? localStorage.getItem(br[0]) : null }; });
      const ok = r.rec && r.rec.from === 'bak' && r.dex === nDex && r.pets === good.pets.length && r.coins === good.coins && r.v === SAVE_V && r.broken === 1 && r.brokenSame === BROKEN;
      const e = errDelta(errs, 0);
      check('저장 안전: 망가진 기록 → 백업으로 되살림·망가진 파일 보관', ok && !e.length, JSON.stringify({ ...r, brokenSame: r.brokenSame === BROKEN }) + (e.length ? ' / ' + e.slice(0, 3).join(' / ') : ''));
      await ctx.close();
    }
    // (나) 백업도 없음 → 새로 시작하되 망가진 파일은 지우지 않음
    {
      const { page, errs, ctx } = await newPage(browser, url);
      await bootWith(page, url, { 'summer-catch-v1': BROKEN });
      await sleep(2500);
      const r = await page.evaluate(() => { const br = Object.keys(localStorage).filter(k => k.startsWith('summer-catch-v1:broken:')); return { rec: __dbg.SAVE_RECOVER, broken: br.length, kept: br.length ? localStorage.getItem(br[0]) : null, v: __dbg.save.v }; });
      const e = errDelta(errs, 0);
      check('저장 안전: 백업 없이 망가짐 → 새로 시작·망가진 파일 보관', r.rec && r.rec.from === 'none' && r.broken === 1 && r.kept === BROKEN && r.v === SAVE_V && !e.length, JSON.stringify({ ...r, kept: r.kept === BROKEN }) + (e.length ? ' / ' + e.slice(0, 3).join(' / ') : ''));
      await ctx.close();
    }
    // (다) 자동 백업: 최근 3개 + 잡은 수가 줄어든 기록이 계속 들어와도 가장 좋았던 백업은 남음
    {
      const { page, errs, ctx } = await newPage(browser, url);
      await bootWith(page, url, { 'summer-catch-v1': good });
      await sleep(1500);
      const r = await page.evaluate(() => {
        const S = __dbg.save, t0 = S.total, d0 = JSON.stringify(S.dex);
        __dbg.bakTake117(true);
        for (let i = 0; i < 4; i++) { S.total = i; S.dex = {}; __dbg.bakTake117(true); }
        const a = __dbg.bakList117();
        S.total = t0; S.dex = JSON.parse(d0);
        return { len: a.length, recent: a.filter(b => !b.best).length, best: a.filter(b => b.best).map(b => b.t), t0, line: __dbg.bakLine117() };
      });
      const e = errDelta(errs, 0);
      check('저장 안전: 자동 백업 최근 3개 + 최고 기록 보관', r.recent === 3 && r.best.length === 1 && r.best[0] === r.t0 && !e.length, JSON.stringify(r));
      await ctx.close();
    }
  }

  // ---------- 3) 한 바퀴 (v1.106부터 10부: 2부가 로컬에서 10분을 넘어 나눔) ----------
  if (!QUICK && (!PART || PART === 10)) {
    const last = fixtures[fixtures.length - 1];
    const src = JSON.parse(fs.readFileSync(path.join(fxDir, last), 'utf8'));
    const { page, errs, ctx } = await newPage(browser, url);
    await bootWith(page, url, { 'summer-catch-v1': src });
    await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
    await page.click('#bStart');
    await sleep(2000);
    // 출석 보상 창 같은 팝업이 떠 있으면 게임이 멈춰 있어요. 실제로 받기 버튼을 누르고, 나머지는 닫아요.
    const clearPopups = async () => {
      if (await page.evaluate(() => document.querySelector('#att').classList.contains('on'))) { await page.click('#bAtt').catch(() => {}); await sleep(800); }
      await page.evaluate(() => document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }));
    };
    await clearPopups();
    const shot = async n => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 70 }); } };
    let mark = errs.length;
    const step = async (name, fn, okFn) => {
      let info = '';
      await clearPopups();
      try { info = await fn(); } catch (e) { info = '예외: ' + e.message.split('\n')[0]; errs.push('[step] ' + name + ' ' + info); }
      const ok = okFn ? await okFn(info) : true;
      const e = errDelta(errs, mark); mark = errs.length;
      check(name, ok && !e.length, [typeof info === 'string' ? info : JSON.stringify(info), ...e.slice(0, 4)].filter(Boolean).join(' / '));
    };

    // 조건이 참이 될 때까지 기다린다(느린 CI에서도 고정 대기 대신 상태로 판단). 마지막 값을 돌려준다.
    const until = async (fn, arg, ok, ms = 20000) => {
      const end = Date.now() + ms; let v;
      for (;;) { v = await page.evaluate(fn, arg); if (ok(v) || Date.now() > end) return v; await sleep(300); }
    };
    const regInfo = () => ({ reg: __dbg.reg().id, zk: __dbg.ZN.k, crs: __dbg.crs().length, spots: __dbg.UND.spots.length, pools: __dbg.DP.pools.length });

    for (const r of ['korea', 'jungle', 'desert', 'savanna', 'outback', 'rockies', 'arctic', 'galapagos', 'madagascar', 'borneo', 'mudflat', 'mongolia', 'jeju', 'glades', 'sichuan', 'alps', 'india', 'costarica', 'congo', 'hawaii', 'patagonia', 'newzealand', 'komodo', 'hokkaido']) {
      await step(`지역 ${r}`, async () => {
        await page.evaluate(r => __dbg.travel(r), r);
        const i = await until(regInfo, null, i => i.reg === r && i.crs > 0 && i.spots > 0 && i.pools > 0);
        await sleep(800); await shot('reg-' + r);
        return i;
      }, i => i.reg === r && i.crs > 0 && i.spots > 0 && i.pools > 0);
      const nz = await page.evaluate(r => (__dbg.ZONES19[r] || []).length, r);
      for (let k = 1; k < nz; k++) {
        await step(`  숨은 구역 ${r}:${k}`, async () => {
          await page.evaluate(([r, k]) => __dbg.zoneLoad(r, k), [r, k]);
          return until(regInfo, null, i => i.zk === k && i.crs > 0);
        }, i => i.zk === k && i.crs > 0);
      }
    }
    const goKorea = async () => { await page.evaluate(() => __dbg.travel('korea')); await until(regInfo, null, i => i.reg === 'korea' && !i.zk && i.spots > 0); await sleep(500); };
    await step('이상 공간 들어갔다 나오기', async () => {
      await goKorea();
      await page.evaluate(() => __dbg.anomEnter());
      const a = await until(() => __dbg.ANOM.on, null, v => v === true);
      // v1.31: 균열 너머는 신비한 세계. 지형이 바뀌고, 저장된 지역은 그대로이며, 신비한 친구가 여러 종 나와야 해요.
      const f = await until(() => { const cr = __dbg.crs() || [], ids = new Set(), my = cr.filter(c => c.sp.myth); my.forEach(c => ids.add(c.sp.id));
        return { fairy: __dbg.FAIRY.on, ter: __dbg.reg().terrain, sr: __dbg.save.region, myth: my.length, kinds: ids.size }; }, null, v => v.fairy && v.myth >= 5);
      await sleep(1500); await shot('anom');
      await page.evaluate(() => __dbg.anomExit());
      const b = await until(() => __dbg.ANOM.on, null, v => v === false);
      await sleep(1200);
      const back = await page.evaluate(() => ({ fairy: __dbg.FAIRY.on, ter: __dbg.reg().terrain, sr: __dbg.save.region }));
      return { inside: a, ...f, after: b, back };
    }, i => i.inside === true && i.fairy === true && i.ter === 'fairy' && i.sr === 'korea' && i.myth >= 5 && i.kinds >= 4 && i.after === false && i.back.fairy === false && i.back.ter === 'korea' && i.back.sr === 'korea');
    await step('집 안 들어갔다 나오기', async () => {
      await goKorea();
      const n = await page.evaluate(() => __dbg.HOMES.length);
      await page.evaluate(() => __dbg.homeEnter(__dbg.HOMES[0]));
      const a = await until(() => __dbg.HOME.on, null, v => v === true);
      await sleep(1500); await shot('home');
      await page.evaluate(() => __dbg.homeLeave(true));
      const b = await until(() => __dbg.HOME.on, null, v => v === false);
      await sleep(1500);
      return { homes: n, inside: a, after: b };
    }, i => i.homes > 0 && i.inside === true && i.after === false);
    await step('땅 파기', async () => {
      await goKorea();
      const n0 = await page.evaluate(() => __dbg.save.dig.n);
      // 느린 CI에서는 지역 이동 연출(cine)이 남아 있으면 digStart가 무시되거나, 파는 중에 플레이어가 밀려 멈출 수 있어요.
      // 파기가 진행 중이 아니면 둔덕 옆에 다시 세우고 다시 누른다(최대 60초).
      const dig = () => page.evaluate(n0 => { const U = __dbg.UND; if (__dbg.save.dig.n > n0) return { n: __dbg.save.dig.n };
        const s = (U.act && U.act.s) || U.spots.find(s => !s.special && !s.hole) || U.spots[0]; const P = __dbg.player; P.x = s.x + 0.4; P.z = s.z;
        if (!U.act) { __dbg.digStart(s); U._starts = (U._starts || 0) + 1; } return { n: __dbg.save.dig.n, act: !!U.act, t: U.act ? +U.act.t.toFixed(2) : 0, dur: U.act ? U.act.dur : 0, starts: U._starts || 0 }; }, n0);
      // 둔덕 옆에 자주(0.15초마다) 다시 세워서 지나가는 동물·NPC에 밀려 파기가 끊기지 않게 해요(최대 90초)
      let n1 = n0, last = null, polls = 0; const end = Date.now() + 90000;
      while (Date.now() < end) { last = await dig(); polls++; n1 = last.n; if (n1 > n0) break; await sleep(150); }
      if (last) last.polls = polls;
      await shot('dig');
      await until(() => !!__dbg.UND.view, null, v => v === false, 20000);
      return { before: n0, after: n1, last };
    }, i => i.after === i.before + 1);
    await step('깊은 물 잠수', async () => {
      await page.evaluate(() => { const p = __dbg.DP.pools[0]; const P = __dbg.player; P.x = p.x; P.z = p.z; });
      const on = await until(() => __dbg.SW.on, null, v => v === true);
      await page.keyboard.down('c');
      const under = await until(() => __dbg.SW.under, null, v => v === true);
      await shot('swim');
      await page.keyboard.up('c');
      await page.keyboard.down('e');
      const up = await until(() => __dbg.SW.under, null, v => v === false, 30000);
      await page.keyboard.up('e');
      const n = await page.evaluate(() => __dbg.save.swim.n);
      return { float: on, under, surfaced: !up, dives: n };
    }, i => i.float === true && i.under === true && i.surfaced === true);
    await step('성능 측정 모드 (10초)', async () => {
      await goKorea();
      const zn0 = await page.evaluate(() => JSON.stringify(__dbg.save.zn));
      // 잠수·카드 연출이 끝난 뒤에 시작(바깥 땅 위에서만 쟴요). 시작을 거절하면 이유를 남기고 한 번 더
      const pre = await until(() => ({ sw: !!__dbg.SW.on, cine: !!__dbg.cine, home: !!(__dbg.HOME && __dbg.HOME.on), anom: !!(__dbg.ANOM && __dbg.ANOM.on), perf: !!__dbg.PERF.on }), null, v => !v.sw && !v.cine && !v.home && !v.anom && !v.perf, 20000);
      await page.evaluate(() => { __dbg.perfRun(10); });
      const started = await until(() => __dbg.PERF.on || !!__dbg.PERF.res, null, v => v, 3000);
      if (!started) { errs.push('[perf] 시작 안 됨 ' + JSON.stringify(pre) + ' ' + await page.evaluate(() => JSON.stringify({ sw: !!__dbg.SW.on, cine: !!__dbg.cine, reg: __dbg.reg().id }))); await page.evaluate(() => { __dbg.perfRun(10); }); }
      // 21개 지역을 차례로 지어서 재기 때문에 느린 환경에서는 2분을 넘기도 해요(v1.67: 120초 → 240초)
      const r = await until(() => (__dbg.PERF.res && !__dbg.PERF.on) ? __dbg.PERF.res : null, null, v => !!v, 240000);
      await sleep(800); await shot('perf');
      const st = await page.evaluate(() => ({ reg: __dbg.reg().id, card: document.querySelector('#perfO').classList.contains('on'), zn: JSON.stringify(__dbg.save.zn), btn: !!document.querySelector('#bPerf') }));
      await page.evaluate(() => document.querySelector('#perfO').classList.remove('on'));
      return { regions: r && r.regions.length, fps: r && r.total.fps, back: st.reg, card: st.card, btn: st.btn, znSame: st.zn === zn0 };
    }, i => i.regions === 25 && i.back === 'korea' && i.card && i.btn && i.znSame);
    await step('문제 알리기 (기기·버전·최근 오류 복사)', async () => {
      await page.evaluate(() => { const s = document.createElement('script'); s.textContent = "console.warn('smoke-v115-check')"; document.head.appendChild(s); });
      await page.evaluate(() => { document.querySelector('#bBug').click(); document.querySelector('#bugNote').value = '스모크 점검'; document.querySelector('#bugNote').dispatchEvent(new Event('input')); });
      await sleep(400); await shot('bug');
      const r = await page.evaluate(() => ({ open: document.querySelector('#bugO').classList.contains('on'), txt: document.querySelector('#bugPre').textContent }));
      await page.evaluate(() => document.querySelector('#bugO').classList.remove('on'));
      const has = k => r.txt.includes(k);
      return { open: r.open, ver: has(APP_VER), note: has('무슨 일: 스모크 점검'), err: has('smoke-v115-check'), save: has('저장 버전 ' + SAVE_V), lines: r.txt.split('\n').length };
    }, i => i.open && i.ver && i.note && i.err && i.save);
    await step('화면 버그 정리 (하늘 이음새·겹친 풀·창문·이름표)', async () => {
      const r = await page.evaluate(() => {
        const D = __dbg, A = D.artSprites.filter(s => s.parent && s.visible !== false);
        let dup = 0; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) if (Math.hypot(A[i].position.x - A[j].position.x, A[i].position.z - A[j].position.z) < 0.3) dup++;
        const tags = D.NPC.list.map(e => e.o && e.o.tag && e.o.tag.material.depthTest);
        let sh = ''; D.scene.traverse(o => { if (o.material && o.material.uniforms && o.material.uniforms.panOn && o.material.uniforms.overc) sh = o.material.fragmentShader; });
        return { sky: D.V116.sky, water: D.V116.water, dup, sprites: A.length, moved: D.V116.lastMoved, tagsHidden: tags.filter(Boolean).length, npc: tags.length, skyFn: sh.includes('pan116(') };
      });
      return r;
    }, i => i.sky === 1 && i.water === 1 && i.skyFn && i.dup === 0 && i.sprites > 50 && i.tagsHidden === 0);
    await step('물고기 그림자·이번 주 축제', async () => {
      await goKorea();
      await page.evaluate(() => { const c = __dbg.crs().find(c => c.sp.mode === 'swim' && !c.gone); if (c) { const P = __dbg.player; P.x = c.pos.x + 1.5; P.z = c.pos.z; } });
      const fsh = await until(() => __dbg.FSH.n, null, v => v > 0, 8000);
      await shot('fish-shadow');
      const r = await page.evaluate(() => {
        const D = __dbg; D.festSet(0); const sw = D.festHit(D.SPI.medaka), bug = D.festHit(D.SPI.redfly);
        D.festSet(1); const sw1 = D.festHit(D.SPI.medaka), bug1 = D.festHit(D.SPI.redfly); D.festSet(null);
        const f = D.festSave(); document.querySelector('#bQuest').click();
        const box = !!document.querySelector('#qBody .fest119'), btns = document.querySelectorAll('#qBody button[data-fest]').length;
        document.querySelector('#quest').classList.remove('on');
        return { sw, bug, sw1, bug1, w: f.w, n: f.n, box, btns, err: D.FSH.err || null };
      });
      return { fsh, ...r };
    }, i => i.fsh > 0 && i.sw && !i.bug && !i.sw1 && i.bug1 && i.box && i.btns === 2 && !i.err);
    await step('잠자리 날개 보이기·도감 축제 표시', async () => {
      await goKorea();
      const gl = await until(() => __dbg.GL120.n, null, v => v > 0, 8000);
      const r = await page.evaluate(() => {
        const D = __dbg; D.festSet(0); document.querySelector('#bDex').click();
        const k = document.querySelector('#dTabs button[data-r="korea"]'); if (k) k.click();
        const marks = document.querySelectorAll('#dGrid .fb120').length, legend = !!document.querySelector('#dex .fl120');
        D.festSet(null); document.querySelector('#dex').classList.remove('on');
        return { marks, legend, err: D.GL120.err || null };
      });
      return { gl, ...r };
    }, i => i.gl > 0 && i.marks > 0 && i.legend && !i.err);
    // v1.67: 새 지역(★3~★5가 많은 곳)도 처음 다섯 지역만큼 친구가 보이게 ★1~★3 출현을 늘림. 처음 다섯 지역·★4~5는 그대로
    await step('새 지역 북적이게(출현 밀도)', async () => {
      const night0 = await page.evaluate(() => { const n = __dbg.isNight; __dbg.setNight(false); return n; });
      await page.evaluate(() => __dbg.travel('hawaii'));
      await until(regInfo, null, i => i.reg === 'hawaii' && !i.zk && i.spots > 0);
      const t = await page.evaluate(() => { const T = __dbg.crowd167(), g = id => T.find(x => x.id === id) || {}; return { hw: g('hawaii'), pt: g('patagonia'), sv: g('savanna'), kr: g('korea'), err: __dbg.CR167.err }; });
      // v1.146.1: 느린 CI에서는 40초에 15마리까지만 나오기도 해서(게임 시간으로 늘어남) 75초 기다리고, 예전 밀도(before)의 2배 넘게(12마리+) 보이면 통과
      const n = await until(() => __dbg.crs().filter(c => !c.gone && c.sp.reg === 'hawaii').length, null, v => v >= 16, 75000);
      await page.evaluate(n => __dbg.setNight(n), night0);
      await goKorea();
      return { ...t, n };
    }, i => i.hw && i.hw.mul > 1 && i.hw.after > i.hw.before && i.pt.mul > 1 && i.sv.mul === 1 && i.kr.mul === 1 && i.n >= Math.max(12, Math.ceil(i.hw.before * 2)) && !i.err);
    await step('한 바퀴 뒤 기록 그대로', async () => {
      const out = await page.evaluate(() => JSON.parse(localStorage.getItem('summer-catch-v1')));
      const d = ['coins', 'dex', 'pets', 'veh', 'furn', 'ach'].flatMap(k => k in src ? contained(src[k], out[k], k) : []);
      // 땅 파기·잠수로 코인이 늘 수는 있으니 코인은 '줄지 않음'만 본다
      return d.filter(x => !x.startsWith('coins') && !x.startsWith('dex') && !x.startsWith('ach')).concat(out.coins < src.coins ? ['코인 줄어듦'] : []);
    }, d => !d.length);
    await ctx.close();
  }
  if (!QUICK && (!PART || PART === 15)) {
    // v1.139 그래픽 고도화 1단계: 땅·물·하늘 셰이더가 세 화질 모두 오류 없이 컴파일, 굽기 그림(접지 그늘·물가) 만들어짐, 노을·아침 시간대 빛(강제) 적용·해제, 접지 그림자 판, 저장 그대로
    const gBad = [], gInfo = {};
    const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
    try {
      await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
      await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
      await page.click('#bStart'); await sleep(1500);
      const P = (f, a) => page.evaluate(f, a);
      const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); try { window.__dbg.cine.skip = true; } catch (e) { } });
      await closeAll(); await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll();
      const n0 = errs.length;
      const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
      const qs = [];
      for (let i = 0; i < 3; i++) { await P(() => document.querySelector('#bQ').click()); await sleep(1800); qs.push(await P(() => window.__dbg.QL)); }
      gInfo.qs = qs;
      if (new Set(qs).size < 3) gBad.push('화질 3단계 ' + qs.join(','));
      const g = await P(() => { const D = window.__dbg, G = D.GX1; return G ? { err: G.err, bakes: G.bakes, last: G.lastBake } : null; });
      gInfo.g = g;
      if (!g || g.err || !(g.bakes > 0) || !/^korea:\d+/.test(g.last) || +g.last.split(':')[1] < 1) gBad.push('굽기 ' + JSON.stringify(g));
      const ph = await P(() => { const D = window.__dbg; D.setNight(false); try { D.setWx('clear', true); D.WX.ck = 0; D.WX.rk = 0; D.WX.fk = 0; } catch (e) { } const r = {}; const w1 = D.gfxPhase('dusk'); const f = D.GX1U; r.dusk = { w: w1.dusk, phw: f.phw.value, sunY: +f.sunD.value.y.toFixed(3) };
        const w2 = D.gfxPhase('dawn'); r.dawn = { w: w2.dawn, phw: f.phw.value }; const w3 = D.gfxPhase('day'); r.day = { w: w3.dawn + w3.dusk, phw: f.phw.value, sunY: +f.sunD.value.y.toFixed(3) }; D.gfxPhase(null); return r; });
      gInfo.ph = ph;
      if (!(ph.dusk.w > 0.5 && ph.dusk.phw > 0.5 && ph.dawn.w > 0.5 && ph.day.w === 0 && ph.day.phw === 0 && ph.dusk.sunY < ph.day.sunY)) gBad.push('시간대 ' + JSON.stringify(ph));
      // 접지 그림자: 30m 안에 땅 위 친구가 있으면 판이 깔려요(15초 안)
      let bl = null;
      for (let k = 0; k < 15; k++) { bl = await P(() => { const D = window.__dbg, pl = D.player; const near = D.crs().filter(c => !c.gone && c.mesh && c.mesh.visible && c.sp.mode !== 'swim' && c.sp.mode !== 'fish' && Math.hypot(c.mesh.position.x - pl.x, c.mesh.position.z - pl.z) < 22 && (!c.normal || c.normal.y >= 0.6) && D.heightAt(c.mesh.position.x, c.mesh.position.z) > D.WATER_Y && c.mesh.position.y - D.heightAt(c.mesh.position.x, c.mesh.position.z) < 2).length; return { near, blobs: D.GX1.blobs, im: D.GX1S.m.count }; }); if (bl.near && bl.blobs) break; await sleep(1000); }
      gInfo.bl = bl;
      if (bl.near && !bl.blobs) gBad.push('접지 그림자 ' + JSON.stringify(bl));
      // 밤으로 바꿔도 오류 없음(노을빛을 지나감)
      await P(() => window.__dbg.setNight(true)); await sleep(1500); await P(() => window.__dbg.setNight(false)); await sleep(1500);
      const e = errDelta(errs, n0).filter(x => !/favicon/.test(x));
      if (e.length) gBad.push('오류 ' + e.slice(0, 3).join(' / '));
      const g2 = await P(() => window.__dbg.GX1.err);
      if (g2) gBad.push('gx1 ' + g2.slice(0, 300));
      const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
      try { const a = JSON.parse(sv0), b = JSON.parse(sv1); const diff = CORE.filter(k => k in a && JSON.stringify(a[k]) !== JSON.stringify(b[k])); if (diff.length || b.v !== SAVE_V) gBad.push('저장 ' + diff.join(',') + ' v' + b.v); } catch (x) { gBad.push('저장 읽기 ' + x.message); }
    } catch (x) { gBad.push('실행 ' + x.message.split('\n')[0]); }
    check('그래픽 고도화 1단계(땅·물·시간대 빛·접지 그림자, 화질 3단계)', !gBad.length, (gBad.length ? gBad.join(' | ') + ' · ' : '') + JSON.stringify(gInfo).slice(0, 700));
    await ctx.close();
  }
  if (!QUICK && (!PART || PART === 15)) {
    // v1.140 그래픽 고도화 2단계: 그림 스프라이트 바람·둥근 잎 출렁임 셰이더, 지역 환경 입자(나뭇잎·꽃가루 솜털·반딧불·모래 바람·물보라), 생물 그림 재질(광택·날개 반투명)이 세 화질에서 오류 없이 돌고, 저장 그대로
    const gBad = [], gInfo = {};
    const { page, errs, ctx } = await newPage(browser, url, { width: 800, height: 360 });
    try {
      await bootWith(page, url, { 'summer-catch-v1': fs.readFileSync(path.join(HERE, 'fixtures', 'save-v12.json'), 'utf8') });
      await page.waitForFunction(() => !document.querySelector('#bStart').disabled, null, { timeout: 90000 });
      await page.click('#bStart'); await sleep(1500);
      const P = (f, a) => page.evaluate(f, a);
      const closeAll = () => P(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'start') o.classList.remove('on'); }); try { window.__dbg.cine.skip = true; } catch (e) { } });
      const clear = () => P(() => { const D = window.__dbg; try { D.setWx('clear', true); D.WX.ck = 0; D.WX.rk = 0; D.WX.fk = 0; D.WX.t = 1e9; } catch (e) { } });
      await closeAll(); await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll(); await clear();
      const n0 = errs.length;
      const sv0 = await P(() => localStorage.getItem('summer-catch-v1'));
      const qs = [];
      for (let i = 0; i < 3; i++) { await P(() => document.querySelector('#bQ').click()); await sleep(1800); qs.push(await P(() => window.__dbg.QL)); }
      gInfo.qs = qs; await closeAll(); await sleep(800);
      await P(() => window.__dbg.setNight(false)); await closeAll(); await sleep(2500); await closeAll();
      const day = await P(() => { try { window.__dbg.gx2Frame(0.016); } catch (e) { } return Object.assign(window.__dbg.gx2Diag(), { t: +window.__dbg.GX2U.t.value.toFixed(1), ov: [...document.querySelectorAll('.ov.on')].map(o => o.id).join(',') }); }); gInfo.day = day;
      if (!day || day.err || !(day.sw > 0) || !(day.fa > 0) || !(day.leaf > 0) || !(day.fluff > 0) || day.fly !== 0 || !(day.canopy > 0) || !(day.parts > 0)) gBad.push('낮 ' + JSON.stringify(day));
      await P(() => window.__dbg.setNight(true)); await closeAll(); await sleep(2500); await closeAll();
      const nt = await P(() => { try { window.__dbg.gx2Frame(0.016); } catch (e) { } return Object.assign(window.__dbg.gx2Diag(), { t: +window.__dbg.GX2U.t.value.toFixed(1), ov: [...document.querySelectorAll('.ov.on')].map(o => o.id).join(',') }); }); gInfo.night = { fly: nt.fly, fluff: nt.fluff, t: nt.t, ov: nt.ov };
      if (!(nt.fly > 0) || nt.fluff > 0.05) gBad.push('밤 ' + JSON.stringify(nt));
      await P(() => window.__dbg.setNight(false));
      await P(() => window.__dbg.travel('desert')); await sleep(3000); await closeAll(); await clear(); await sleep(1500);
      const ds = await P(() => { try { window.__dbg.gx2Frame(0.016); } catch (e) { } return window.__dbg.gx2Diag(); }); gInfo.desert = { sand: ds.sand, leaf: ds.leaf };
      if (!(ds.sand > 0) || ds.leaf > 0) gBad.push('사막 ' + JSON.stringify(ds));
      await P(() => window.__dbg.travel('korea')); await sleep(3000); await closeAll();
      const e = errDelta(errs, n0).filter(x => !/favicon/.test(x));
      if (e.length) gBad.push('오류 ' + e.slice(0, 3).join(' / '));
      const g2 = await P(() => (window.__dbg.GX2.err || '') + (window.__dbg.GX1.err || ''));
      if (g2) gBad.push('gx ' + g2.slice(0, 300));
      const sv1 = await P(() => localStorage.getItem('summer-catch-v1'));
      try { const a = JSON.parse(sv0), b = JSON.parse(sv1); const diff = CORE.filter(k => k !== 'zn' && k in a && JSON.stringify(a[k]) !== JSON.stringify(b[k])); if (diff.length || b.v !== SAVE_V) gBad.push('저장 ' + diff.join(',') + ' v' + b.v); } catch (x) { gBad.push('저장 읽기 ' + x.message); }
    } catch (x) { gBad.push('실행 ' + x.message.split('\n')[0]); }
    check('그래픽 고도화 2단계(식생 바람·환경 입자·생물 재질, 화질 3단계)', !gBad.length, (gBad.length ? gBad.join(' | ') + ' · ' : '') + JSON.stringify(gInfo).slice(0, 700));
    await ctx.close();
  }} catch (e) {
  check('테스트 실행', false, e.message.split('\n')[0]);
} finally {
  await browser.close(); srv.close();
}
const bad = results.filter(r => !r.ok);
console.log(`\n결과: ${results.length - bad.length}/${results.length} 통과 · ${Math.round((Date.now() - t0) / 1000)}초`);
fs.mkdirSync(path.join(HERE, 'out'), { recursive: true });
if (!bad.length && !QUICK && results.length) fs.writeFileSync(path.join(HERE, 'out', `smoke-pass-${PART || 'all'}.json`), JSON.stringify({ ver: APP_VER, part: PART || 'all', hash: crypto.createHash('sha1').update(HTML).digest('hex'), n: results.length, at: new Date().toISOString() }));
fs.writeFileSync(path.join(HERE, 'out', 'smoke-result.json'), JSON.stringify({ ver: APP_VER, save: SAVE_V, at: new Date().toISOString(), results }, null, 1));
// GitHub Actions: 실패 항목을 주석(로그인 없이도 보임)과 요약으로 남긴다
if (process.env.GITHUB_ACTIONS) {
  for (const r of bad.slice(0, 10)) console.log(`::error title=스모크 실패::${(r.name + ' · ' + r.detail).replace(/[\r\n]+/g, ' ').slice(0, 900)}`);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## 스모크 테스트 ${APP_VER}: ${results.length - bad.length}/${results.length} 통과\n\n| 결과 | 점검 | 내용 |\n|-|-|-|\n` + results.map(r => `| ${r.ok ? '✅' : '❌'} | ${r.name.trim()} | ${String(r.detail).replace(/\|/g, '/').slice(0, 200)} |`).join('\n') + '\n');
}
process.exit(bad.length ? 1 : 0);
