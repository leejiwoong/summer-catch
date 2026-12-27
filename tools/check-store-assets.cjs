#!/usr/bin/env node
// 스토어 그림 규격과 등록 문구 글자 수를 자동으로 점검해요. 설치할 것 없이 node만 있으면 돼요.
//   node tools/check-store-assets.cjs          → 표를 화면에 보여 줘요(문제가 있으면 종료 코드 1)
//   node tools/check-store-assets.cjs --md     → 문서에 붙일 마크다운 표로 보여 줘요
// 규격 근거(Play Console 고객센터, 2026-12-27 확인):
//   그림  https://support.google.com/googleplay/android-developer/answer/9866151
//   글자  https://support.google.com/googleplay/android-developer/answer/9859152
// 게임 파일과 빌드는 건드리지 않아요. 읽기만 해요.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const STORE = path.join(ROOT, 'store');
const asMd = process.argv.includes('--md');

function readPng(buf) {
  const sig = '89504e470d0a1a0a';
  if (buf.subarray(0, 8).toString('hex') !== sig) return null;
  const colorType = buf[25];
  const names = { 0: '회색', 2: 'RGB', 3: '색상표', 4: '회색+투명', 6: 'RGBA' };
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType];
  return {
    type: 'PNG', width: buf.readUInt32BE(16), height: buf.readUInt32BE(20),
    bitDepth: buf[24], colorType, alpha: colorType === 4 || colorType === 6,
    bitsPerPixel: buf[24] * channels, detail: `${buf[24]}비트 ${names[colorType] || colorType}`,
  };
}

function readJpeg(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
    const len = buf.readUInt16BE(i + 2);
    const isSof = m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc;
    if (isSof) {
      const comps = buf[i + 9];
      return {
        type: 'JPEG', height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7),
        alpha: false, components: comps, detail: `${comps}채널${m === 0xc2 ? ', 점진식' : ''}`,
      };
    }
    i += 2 + len;
  }
  return null;
}

function info(file) {
  const buf = fs.readFileSync(file);
  const r = readPng(buf) || readJpeg(buf);
  if (!r) return { type: '알 수 없음', width: 0, height: 0, bytes: buf.length, detail: '' };
  r.bytes = buf.length;
  return r;
}

const kb = (n) => `${Math.round(n / 1024).toLocaleString('en-US')}KB`;
const rows = [];
let bad = 0;
function add(name, rule, actual, problems) {
  if (problems.length) bad++;
  rows.push([name, rule, actual, problems.length ? `맞지 않음: ${problems.join(', ')}` : '맞음']);
}

// 1. 아이콘: 512x512, 32비트 PNG(알파 포함), 1,024KB 이하
{
  const f = path.join(STORE, 'icon-512.png');
  if (!fs.existsSync(f)) add('icon-512.png', '512×512, 32비트 PNG, 1,024KB 이하', '파일 없음', ['파일 없음']);
  else {
    const a = info(f); const p = [];
    if (a.type !== 'PNG') p.push('PNG가 아님');
    if (a.width !== 512 || a.height !== 512) p.push('크기');
    if (a.type === 'PNG' && a.bitsPerPixel !== 32) p.push('32비트가 아님');
    if (a.bytes > 1024 * 1024) p.push('1,024KB 넘음');
    add('icon-512.png', '512×512, 32비트 PNG, 1,024KB 이하', `${a.width}×${a.height} ${a.type}(${a.detail}), ${kb(a.bytes)}`, p);
  }
}

// 2. 그래픽 이미지: 1024x500, JPEG 또는 24비트 PNG(알파 없음)
{
  const cand = fs.readdirSync(STORE).filter((n) => /^feature-1024x500\.(jpe?g|png)$/i.test(n));
  if (!cand.length) add('feature-1024x500', '1024×500, JPEG 또는 24비트 PNG(투명 없음)', '파일 없음', ['파일 없음']);
  for (const n of cand) {
    const a = info(path.join(STORE, n)); const p = [];
    if (a.width !== 1024 || a.height !== 500) p.push('크기');
    if (a.type === 'PNG' && (a.alpha || a.bitsPerPixel !== 24)) p.push('24비트 PNG가 아님(투명 있음)');
    if (a.type !== 'PNG' && a.type !== 'JPEG') p.push('형식');
    add(n, '1024×500, JPEG 또는 24비트 PNG(투명 없음)', `${a.width}×${a.height} ${a.type}(${a.detail}), ${kb(a.bytes)}`, p);
  }
}

// 3. 스크린샷: 2~8장, JPEG 또는 24비트 PNG, 한 변 320~3,840px, 긴 변이 짧은 변의 2배 이하
//    게임 추천 노출 조건: 16:9 가로 1920×1080 이상(또는 9:16 세로 1080×1920 이상) 3장 이상
//    태블릿(큰 화면) 칸: 한 변 1,080~7,680px, 16:9 또는 9:16
const shotDir = path.join(STORE, 'screenshots');
const shots = fs.existsSync(shotDir) ? fs.readdirSync(shotDir).filter((n) => /\.(jpe?g|png)$/i.test(n)).sort() : [];
let promo = 0;
let tablet = 0;
for (const n of shots) {
  const a = info(path.join(shotDir, n)); const p = [];
  const lo = Math.min(a.width, a.height); const hi = Math.max(a.width, a.height);
  if (a.type !== 'PNG' && a.type !== 'JPEG') p.push('형식');
  if (a.type === 'PNG' && (a.alpha || a.bitsPerPixel !== 24)) p.push('24비트 PNG가 아님(투명 있음)');
  if (lo < 320) p.push('320px보다 작음');
  if (hi > 3840) p.push('3,840px보다 큼');
  if (hi > lo * 2) p.push('긴 변이 짧은 변의 2배 넘음');
  const is169 = a.width * 9 === a.height * 16 || a.width * 16 === a.height * 9;
  const okPromo = is169 && lo >= 1080 && hi >= 1920;
  if (okPromo) promo++;
  if (is169 && lo >= 1080 && hi <= 7680) tablet++;
  add(`screenshots/${n}`, 'JPEG 또는 24비트 PNG, 한 변 320~3,840px, 긴 변 ≤ 짧은 변×2',
    `${a.width}×${a.height} ${a.type}(${a.detail}), ${kb(a.bytes)}${okPromo ? ', 16:9' : ''}`, p);
}
{
  const p = [];
  if (shots.length < 2) p.push('2장보다 적음');
  if (shots.length > 8) p.push('8장보다 많음');
  add('스크린샷 장수', '폰 2~8장', `${shots.length}장`, p);
  add('게임 추천 노출 조건', '16:9(1920×1080 이상) 3장 이상 (권장)', `${promo}장`, promo >= 3 ? [] : ['3장보다 적음(권장 항목)']);
  rows.push(['태블릿 칸에 그대로 쓸 수 있는 장수', '16:9 또는 9:16, 한 변 1,080~7,680px, 4장 이상 권장 (선택)', `${tablet}장`, tablet >= 4 ? '맞음' : '선택 항목']);
}

// 4. 등록 문구 글자 수 (LISTING.md)
const limits = [['앱 이름', 30], ['짧은 설명', 80], ['자세한 설명', 4000]];
const textRows = [];
{
  const f = path.join(STORE, 'LISTING.md');
  const md = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n') : '';
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const [title, limit] of limits) {
    const m = md.match(new RegExp(`^## ${title}[^\\n]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm'));
    const body = m ? m[1].trim() : '';
    const points = [...body].length; // 유니코드 글자 수
    const units = body.length; // UTF-16 단위 수(그림 글자는 2로 세요)
    const worst = Math.max(points, units);
    const notes = [];
    if (!body) notes.push('문구를 찾지 못함');
    if (worst > limit) notes.push('글자 수 넘음');
    if (title !== '자세한 설명' && emojiRe.test(body)) notes.push('그림 글자 있음');
    if (notes.length) bad++;
    textRows.push([title, `${limit.toLocaleString('en-US')}자`, `${points.toLocaleString('en-US')}자`, `${units.toLocaleString('en-US')}`, notes.length ? `맞지 않음: ${notes.join(', ')}` : `맞음 (남은 글자 ${(limit - worst).toLocaleString('en-US')})`]);
  }
}

function table(head, body) {
  if (asMd) {
    return [`| ${head.join(' | ')} |`, `|${head.map(() => '-').join('|')}|`, ...body.map((r) => `| ${r.join(' | ')} |`)].join('\n');
  }
  return body.map((r) => r.join('  |  ')).join('\n');
}

console.log(asMd ? '' : '== 그림 ==');
console.log(table(['파일', 'Play 규격', '실제', '결과'], rows));
console.log(asMd ? '' : '\n== 등록 문구 글자 수 (store/LISTING.md) ==');
console.log(table(['항목', '한도', '글자 수', 'UTF-16 단위', '결과'], textRows));
console.log(asMd ? '' : `\n${bad ? `맞지 않는 항목 ${bad}개` : '모두 맞아요'}`);
process.exit(bad ? 1 : 0);
