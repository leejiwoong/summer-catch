# v1.68.0 앱 가볍게 3단계: www/art WebP를 같은 픽셀 크기로 품질 72(투명 가장자리 70, 불투명 그림은 68)로 다시 저장.
# 주의: 이미 v1.68.0에서 한 번 돌렸다. 다시 돌리면 같은 그림이 또 손실 압축돼 화질이 떨어지니, 새로 넣는 그림에만 쓴다.
# 5% 넘게 줄고 화질(PSNR)이 34dB 이상일 때만 바꾼다. 결과는 out 폴더에 먼저 쓰고 --apply 때 덮어쓴다.
import os,io,sys,json,math
from multiprocessing import Pool
from PIL import Image, ImageChops, ImageStat
BASE=r'C:\Users\misop\summer-catch\www\art'
OUT=r'C:\Users\misop\summer-catch\test\out\w1680\art'
def flat(im):
  bg=Image.new('RGBA',im.size,(128,128,128,255)); return Image.alpha_composite(bg,im.convert('RGBA')).convert('RGB')
def psnr(a,b):
  d=ImageStat.Stat(ImageChops.difference(a,b)); mse=sum(x*x for x in d.rms)/3
  return 99 if mse==0 else 10*math.log10(255*255/mse)
def job(rel):
  src=os.path.join(BASE,rel); old=os.path.getsize(src)
  im=Image.open(src); im.load()
  alpha=im.mode in('RGBA','LA') and im.getchannel('A').getextrema()[0]<255
  kw=dict(quality=72,method=5)
  if alpha: kw['alpha_quality']=70
  else: im=im.convert('RGB'); kw['quality']=68
  b=io.BytesIO(); im.save(b,'WEBP',**kw); new=b.tell()
  im2=Image.open(io.BytesIO(b.getvalue())); im2.load()
  aerr=0
  if alpha:
    # 반투명 면적이 보이는 면적의 8%를 넘고(날개 등) 그 픽셀의 투명도가 3단계 넘게 바뀌면 투명도는 손실 없이 저장
    a0=im.getchannel('A'); a1=im2.getchannel('A')
    m=a0.point(lambda v:255 if 8<v<247 else 0)
    cnt=ImageStat.Stat(m).sum[0]/255
    if cnt>0:
      aerr=ImageStat.Stat(ImageChops.difference(a0,a1),m).mean[0]
    vis=ImageStat.Stat(a0.point(lambda v:255 if v>8 else 0)).sum[0]/255
    semi=cnt/max(1,vis)
    if aerr>3 and semi>0.08:
      kw['alpha_quality']=100; b=io.BytesIO(); im.save(b,'WEBP',**kw); new=b.tell()
      im2=Image.open(io.BytesIO(b.getvalue())); im2.load()
  p=psnr(flat(im),flat(im2))
  ok=new<=old*0.95 and p>=(34 if alpha else 33)
  if ok:
    dst=os.path.join(OUT,rel); os.makedirs(os.path.dirname(dst),exist_ok=True)
    open(dst,'wb').write(b.getvalue())
  return dict(rel=rel,old=old,new=new if ok else old,cand=new,psnr=round(p,1),ok=ok,alpha=alpha,aerr=round(aerr,2),aq=kw.get('alpha_quality'))
if __name__=='__main__':
  if '--apply' in sys.argv:
    n=0
    for r,ds,fs in os.walk(OUT):
      for f in fs:
        s=os.path.join(r,f); rel=os.path.relpath(s,OUT); d=os.path.join(BASE,rel)
        os.replace(s,d); n+=1
    print('applied',n); sys.exit()
  rels=[os.path.relpath(os.path.join(r,f),BASE) for r,ds,fs in os.walk(BASE) for f in fs if f.endswith('.webp')]
  with Pool(9) as pool: res=pool.map(job,rels,chunksize=8)
  json.dump(res,open(r'C:\Users\misop\summer-catch\test\out\w1680\shrink.json','w'))
  o=sum(r['old'] for r in res); nw=sum(r['new'] for r in res)
  print('files',len(res),'changed',sum(r['ok'] for r in res),'oldMB %.2f newMB %.2f saveMB %.2f'%(o/1048576,nw/1048576,(o-nw)/1048576))
  low=sorted(res,key=lambda r:r['psnr'])[:8]
  for r in low: print('lowPSNR',r['rel'],r['psnr'],r['ok'])
  print('alpha lossless',sum(1 for r in res if r.get('aq')==100),'alpha70',sum(1 for r in res if r.get('aq')==70))




