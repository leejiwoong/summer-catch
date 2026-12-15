# v1.77.0 앱 가볍게 6단계(1): 바이트는 달라도 눈으로 구분이 안 되는 "거의 같은" 그림을 한 장만 남긴다.
# 지역을 만들 때 다른 지역 그림을 복사해 다시 저장한 env 그림(하늘·바위·땅 무늬 등)과, 같은 이름 sp 그림과 거의 같은 field 그림이 대상.
# 기준(엄격): 같은 픽셀 크기, 보이는 픽셀의 평균 차이 < 2.2/255, 24 넘게 다른 픽셀 < 1%.
# key_* 그림(CSS url로 씀)과 sp 그림은 지우지 않는다. 지운 주소는 index.html의 ART_ALIAS 표에 넣고
# 그다음 node tools/artdedupe.cjs --apply 로 표를 다시 쓴다(별칭 사슬 정리·대상 확인).
# 사용: python3 tools/artnear.py          -> 보고만
#       python3 tools/artnear.py --apply  -> 지우고 표에 넣기
import glob, os, re, json, sys, collections
from PIL import Image, ImageChops, ImageStat
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ART = os.path.join(ROOT, 'www', 'art'); F = os.path.join(ROOT, 'www', 'index.html')
def rel(p): return os.path.relpath(p, ART).replace(os.sep, '/')[:-5]
def parts(p): return rel(p).split('/')
cands = [p for p in glob.glob(os.path.join(ART, '*', '*', '*.webp'))
         if parts(p)[1] in ('env', 'field', 'sp') and not parts(p)[2].startswith('key_')]
bysize = collections.defaultdict(list)
for p in cands: bysize[Image.open(p).size].append(p)
def metric(a, b):
  A = Image.open(a).convert('RGBA'); B = Image.open(b).convert('RGBA')
  m = ImageChops.lighter(A.getchannel('A'), B.getchannel('A')).point(lambda v: 255 if v > 8 else 0)
  vis = ImageStat.Stat(m).sum[0] / 255
  if vis < 100: return 99, 99
  d = ImageChops.difference(A, B)
  mean = sum(ImageStat.Stat(d, m).mean) / 4
  r, g, bl = d.convert('RGB').split()
  mx = ImageChops.lighter(ImageChops.lighter(ImageChops.lighter(r, g), bl), d.getchannel('A'))
  big = ImageStat.Stat(ImageChops.multiply(mx.point(lambda v: 255 if v > 24 else 0), m)).sum[0] / 255 / vis
  return mean, big
pairs = []; done = set()
for sz, ps in bysize.items():
  if len(ps) < 2: continue
  sm = {p: Image.open(p).convert('RGBA').resize((24, 24)) for p in ps}
  ps.sort(key=lambda p: (parts(p)[1] != 'sp', parts(p)[0] != 'korea', rel(p)))
  for i, a in enumerate(ps):
    if a in done: continue
    for b in ps[i + 1:]:
      if b in done: continue
      ra, sa, fa = parts(a); rb, sb, fb = parts(b)
      if sb == 'sp': continue
      if sb == 'field' and not (sa == 'sp' and fa == fb and ra == rb): continue
      if sb == 'env' and sa != 'env': continue
      if sum(ImageStat.Stat(ImageChops.difference(sm[a], sm[b])).mean) / 4 > 3: continue
      mean, big = metric(a, b)
      if mean < 2.2 and big < 0.01:
        pairs.append((rel(b), rel(a), os.path.getsize(b))); done.add(b)
print('거의 같은 그림', len(pairs), '장', sum(s for _, _, s in pairs), 'bytes')
for d, k, s in pairs: print('  ' + d + ' -> ' + k)
if '--apply' not in sys.argv: sys.exit()
html = open(F, encoding='utf-8').read()
B = '<!-- ART_ALIAS (tools/artdedupe.cjs) -->'; E = '<!-- /ART_ALIAS -->'
i = html.index(B); j = html.index(E)
m = re.search(r'var A=(\{.*?\});', html[i:j], re.S)
A = json.loads(m.group(1))
for d, k, _ in pairs:
  A[d] = k
  os.remove(os.path.join(ART, d + '.webp'))
block = html[i:j]
block = block[:m.start(1)] + json.dumps(dict(sorted(A.items())), ensure_ascii=False, separators=(',', ':')) + block[m.end(1):]
open(F, 'w', encoding='utf-8', newline='').write(html[:i] + block + html[j:])
print('적용: 지움', len(pairs), '표', len(A), '-> 이제 node tools/artdedupe.cjs --apply')
