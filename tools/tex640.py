# v1.77.0 앱 가볍게 6단계(2): 땅 무늬 그림(www/art/<지역>/env/tex_*.webp)을 768x768 -> 640x640으로 다시 저장.
# 땅 무늬는 5m마다 되풀이되는 잔무늬(지형 색 위에 얹는 결)라, 발 바로 앞 말고는 더 작은 밉맵을 쓰므로 눈에 띄는 차이가 거의 없다.
# 한 번만 돌린다(이미 640인 그림은 건드리지 않음). 새 지역의 땅 무늬도 640으로 만들면 된다.
import glob, io, os, sys
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
o = n = c = 0
for p in sorted(glob.glob(os.path.join(ROOT, 'www', 'art', '*', 'env', 'tex_*.webp'))):
  im = Image.open(p)
  if im.size != (768, 768): continue
  alpha = im.mode in ('RGBA', 'LA') and im.getchannel('A').getextrema()[0] < 255
  im = im.convert('RGBA' if alpha else 'RGB').resize((640, 640), Image.LANCZOS)
  b = io.BytesIO(); im.save(b, 'WEBP', quality=74, method=5)
  o += os.path.getsize(p); n += b.tell(); c += 1
  if '--apply' in sys.argv: open(p, 'wb').write(b.getvalue())
print('땅 무늬', c, '장', o, '->', n, 'bytes', '(적용)' if '--apply' in sys.argv else '(보고만)')
