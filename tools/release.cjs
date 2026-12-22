// 릴리즈 한 명령 (ROADMAP F6)
// 사용: node tools/release.cjs <x.y.z> [--block=117] [--add=경로,경로] [--msg="커밋 설명"] [--no-smoke] [--dry] [--wait]
//  1) main 브랜치인지 확인
//  2) --block이 있으면 tools/v{block}.js 를 index.html에 주입(injectv)
//  3) 버전 올리기(bump) → RELEASE_NOTES.md에 새 버전이 적혀 있는지 확인
//  4) 게임 스크립트 문법 검사(node --check)
//  5) 스모크 테스트(test/smoke.mjs) — 하나라도 실패하면 여기서 멈춤
//  6) 커밋(추적 중인 파일 변경 + tools/v{block}.js + --add 파일) → git push origin main
//  7) store-api36 worktree에 main 병합 → push (충돌이면 병합 취소하고 멈춤)
//  8) --wait: 두 브랜치 GitHub Actions 결과를 기다려 보여 줌
// --dry: 커밋·푸시 없이 1~5만 확인. 실패하면 종료 코드 1.
// 다른 사람이 만든 추적 안 하는 파일(tools/cine3d.js 등)은 절대 커밋하지 않아요(git add -u + 지정 파일만).
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const API36 = process.env.API36_DIR || path.join(ROOT, '..', 'summer-catch-api36');
const REPO = 'leejiwoong/summer-catch';
const argv = process.argv.slice(2);
const ver = argv.find(a => /^\d+\.\d+\.\d+$/.test(a));
const opt = k => { const a = argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const flag = k => argv.includes('--' + k);
if (!ver) { console.error('사용: node tools/release.cjs <x.y.z> [--block=117] [--add=a,b] [--msg="..."] [--no-smoke] [--dry] [--wait]'); process.exit(1); }
const block = opt('block'), adds = (opt('add') || '').split(',').filter(Boolean), msg = opt('msg') || '';
const DRY = flag('dry');
let step = 0;
const say = s => console.log(`\n[${++step}] ${s}`);
const die = s => { console.error(`\n✗ 멈춤: ${s}`); process.exit(1); };
const run = (cmd, args, o = {}) => { const r = cp.spawnSync(cmd, args, { cwd: o.cwd || ROOT, stdio: o.quiet ? 'pipe' : 'inherit', encoding: 'utf8', shell: process.platform === 'win32' && cmd === 'npm' }); if (r.status !== 0 && !o.soft) die(`${cmd} ${args.join(' ')} (종료 코드 ${r.status})\n${(r.stderr || '').slice(-800)}`); return r; };
const git = (args, o = {}) => (run('git', args, { quiet: true, ...o }).stdout || '').trim();

say('브랜치 확인');
const br = git(['rev-parse', '--abbrev-ref', 'HEAD']);
if (br !== 'main') die(`지금 브랜치가 ${br}예요. main에서 실행해 주세요.`);
console.log('main ✓');

if (block) {
  say(`버전 블록 주입: tools/v${block}.js`);
  if (!fs.existsSync(path.join(ROOT, 'tools', `v${block}.js`))) die(`tools/v${block}.js 가 없어요`);
  run('node', [path.join('tools', 'injectv.cjs'), block]);
}

say(`버전 올리기 → ${ver}`);
run('node', [path.join('tools', 'bump.cjs'), ver]);
const notes = fs.readFileSync(path.join(ROOT, 'RELEASE_NOTES.md'), 'utf8');
if (!notes.includes(ver)) die(`RELEASE_NOTES.md에 ${ver} 이 없어요. 이번 버전 내용으로 다시 써 주세요.`);
console.log('RELEASE_NOTES.md ✓');

say('문법 검사');
const html = fs.readFileSync(path.join(ROOT, 'www', 'index.html'), 'utf8');
if (!html.includes(`const APP_VER='${ver}'`)) die('index.html의 APP_VER가 바뀌지 않았어요');
const a = html.indexOf('<script type="module">'), b = html.indexOf('</script>', a);
const tmp = path.join(os.tmpdir(), `summer-catch-${ver}.mjs`);
fs.writeFileSync(tmp, html.slice(a + '<script type="module">'.length, b));
run('node', ['--check', tmp]);
console.log('문법 ✓');

if (!flag('no-smoke')) {
  say('스모크 테스트 (약 12분, 나눠 실행했으면 건너뜀)');
  const T = path.join(ROOT, 'test');
  if (!fs.existsSync(path.join(T, 'node_modules', 'playwright-core'))) run('npm', ['ci'], { cwd: T });
  // 스모크가 도구 시간 제한(10분)보다 길 때: node smoke.mjs --part=1 / --part=2 / --part=3 / --part=4 / --part=5 / --part=6 / --part=7 / --part=8 / --part=9 / --part=10 / --part=11 을 따로 돌려 통과 표시를 남긴 뒤 다시 실행하면 같은 index.html은 건너뜀
  const hh = require('crypto').createHash('sha1').update(fs.readFileSync(path.join(ROOT, 'www', 'index.html'), 'utf8')).digest('hex');
  const okm = k => { try { return JSON.parse(fs.readFileSync(path.join(T, 'out', `smoke-pass-${k}.json`), 'utf8')).hash === hh; } catch (e) { return false; } };
  if (okm('all') || (okm('1') && okm('2') && okm('3') && okm('4') && okm('5') && okm('6') && okm('7') && okm('8') && okm('9') && okm('10') && okm('11') && okm('12') && okm('13') && okm('14') && okm('15') && okm('16') && okm('17') && okm('18') && okm('19') && okm('20'))) console.log('스모크 ✓ (같은 index.html로 이미 통과: test/out/smoke-pass-*.json)');
  else { run('node', ['smoke.mjs'], { cwd: T }); console.log('스모크 ✓'); }
} else console.log('\n(스모크 건너뜀 --no-smoke)');

if (DRY) { console.log('\n--dry: 커밋·푸시는 하지 않았어요. 모든 확인 통과.'); process.exit(0); }

say('커밋 · main 푸시');
git(['add', '-u']);
const extra = [...adds]; if (block) extra.push(path.join('tools', `v${block}.js`));
for (const f of extra) { if (!fs.existsSync(path.join(ROOT, f))) die(`--add 파일이 없어요: ${f}`); git(['add', '--', f]); }
const staged = git(['diff', '--cached', '--name-only']);
if (!staged) die('커밋할 변경이 없어요');
console.log(staged.split('\n').map(s => '  ' + s).join('\n'));
const left = git(['status', '--short']).split('\n').filter(l => l && !l.startsWith('??') && !/^[MADR] /.test(l));
if (left.length) console.log('주의: 커밋에 안 들어간 변경\n' + left.join('\n'));
run('git', ['commit', '-q', '-m', `v${ver}${msg ? ' ' + msg : ''}`]);
const sha = git(['rev-parse', 'HEAD']);
run('git', ['push', 'origin', 'main']);
console.log(`main ${sha.slice(0, 7)} ✓`);

say('store-api36 병합 · 푸시');
if (!fs.existsSync(API36)) die(`store worktree가 없어요: ${API36} (API36_DIR로 지정 가능)`);
const dirty = git(['status', '--short', '--untracked-files=no'], { cwd: API36 });
if (dirty) die(`store worktree에 커밋 안 된 변경이 있어요:\n${dirty}`);
run('git', ['fetch', 'origin'], { cwd: API36 });
const m = run('git', ['merge', '--no-edit', 'origin/main'], { cwd: API36, soft: true });
if (m.status !== 0) { run('git', ['merge', '--abort'], { cwd: API36, soft: true }); die('store-api36 병합 충돌 → 병합을 취소했어요. 직접 해결해 주세요.'); }
run('git', ['push', 'origin', 'store-api36'], { cwd: API36 });
const ssha = git(['rev-parse', 'HEAD'], { cwd: API36 });
console.log(`store-api36 ${ssha.slice(0, 7)} ✓`);

if (flag('wait')) {
  say('GitHub Actions 기다리기 (최대 25분)');
  (async () => {
    const until = Date.now() + 25 * 60e3;
    while (Date.now() < until) {
      const res = await Promise.all([sha, ssha].map(h => fetch(`https://api.github.com/repos/${REPO}/actions/runs?head_sha=${h}`, { headers: { 'User-Agent': 'release.cjs' } }).then(r => r.json()).catch(() => ({}))));
      const runs = res.flatMap(r => r.workflow_runs || []);
      const line = runs.map(r => `${r.head_branch}/${r.name}: ${r.status}${r.conclusion ? '·' + r.conclusion : ''}`).join(' | ');
      console.log(new Date().toLocaleTimeString(), line || '(아직 없음)');
      if (runs.length >= 2 && runs.every(r => r.status === 'completed')) {
        if (runs.some(r => r.conclusion !== 'success')) die('실패한 Actions가 있어요: ' + line);
        console.log('\n✓ 끝. APK: https://github.com/' + REPO + '/releases/latest/download/summer-catch.apk');
        return;
      }
      await new Promise(r => setTimeout(r, 30000));
    }
    die('25분 안에 Actions가 끝나지 않았어요');
  })();
} else console.log(`\n✓ 푸시 끝. Actions: https://github.com/${REPO}/actions (--wait로 기다릴 수 있어요)`);
