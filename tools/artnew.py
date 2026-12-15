# 새로 넣은 그림만 v1.68.0(art1680.py)과 같은 기준으로 다시 저장한다(앱 크기 유지 규칙, v1.71.0).
# 사용: python tools/artnew.py <기준 커밋>          -> 그 커밋 뒤 새로 생기거나 바뀐 www/art/**.webp 중 아직 안 줄인 것만 out에 만들어 보고
#       python tools/artnew.py <기준 커밋> --apply  -> out 결과를 www/art에 덮어씀
# 이미 줄인 그림은 tools/art-done.txt(경로 목록)에 적혀 있어 다시 줄이지 않는다(두 번 줄이면 화질이 또 떨어짐).
import os,sys,json,subprocess
from multiprocessing import Pool
sys.path.insert(0,os.path.dirname(__file__))
import art1680
ROOT=os.path.normpath(os.path.join(os.path.dirname(__file__),'..'))
OUT=os.path.join(ROOT,'test','out','artnew')
DONE=os.path.join(ROOT,'tools','art-done.txt')
def init():
  art1680.OUT=OUT
def done_set():
  if not os.path.exists(DONE): return set()
  return set(l.strip() for l in open(DONE,encoding='utf8') if l.strip() and not l.startswith('#'))
if __name__=='__main__':
  since=sys.argv[1]
  if '--apply' in sys.argv:
    n=0; rels=[]
    for r,ds,fs in os.walk(OUT):
      for f in fs:
        s=os.path.join(r,f); rel=os.path.relpath(s,OUT); os.replace(s,os.path.join(art1680.BASE,rel)); n+=1
    # 처리한 그림(바꿨든 기준 미달로 그대로 뒀든)은 art-done.txt에 적어 다음에 건너뜀
    res=json.load(open(os.path.join(ROOT,'test','out','artnew.json')))
    with open(DONE,'a',encoding='utf8') as f:
      for r in res: f.write('www/art/'+r['rel'].replace('\\','/')+'\n')
    print('applied',n,'done+',len(res)); sys.exit()
  out=subprocess.run(['git','diff','--name-only','--diff-filter=AM',since,'HEAD','--','www/art'],cwd=ROOT,capture_output=True,text=True).stdout.split()
  ds=done_set()
  rels=[os.path.relpath(os.path.join(ROOT,p),art1680.BASE) for p in out if p.endswith('.webp') and p not in ds and os.path.exists(os.path.join(ROOT,p))]
  with Pool(9,initializer=init) as pool: res=pool.map(art1680.job,rels,chunksize=4)
  json.dump(res,open(os.path.join(ROOT,'test','out','artnew.json'),'w'))
  o=sum(r['old'] for r in res); nw=sum(r['new'] for r in res)
  print('files',len(res),'changed',sum(r['ok'] for r in res),'old %d new %d save %d'%(o,nw,o-nw))
  for r in sorted(res,key=lambda r:r['psnr'])[:5]: print('lowPSNR',r['rel'],r['psnr'],r['ok'])
