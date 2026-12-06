"""앱 아이콘·스플래시 이미지를 그려서 안드로이드 리소스 폴더에 넣는 스크립트 (python3 tools/make_icons.py)"""
import math, os
from PIL import Image, ImageDraw, ImageFilter
ROOT=os.path.join(os.path.dirname(__file__),'..')
RES=os.path.join(ROOT,'android/app/src/main/res')
SKY_TOP,SKY_BOT=(95,178,238),(214,236,247)

def sky(size):
    im=Image.new('RGBA',(size,size))
    d=ImageDraw.Draw(im)
    for y in range(size):
        t=y/size;c=tuple(int(SKY_TOP[i]+(SKY_BOT[i]-SKY_TOP[i])*t) for i in range(3))
        d.line([(0,y),(size,y)],fill=c+(255,))
    return im

def art(S):
    """S: 정사각 캔버스 크기. 투명 배경 위에 언덕·해·잠자리를 그림"""
    im=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(im)
    k=S/1000
    d.ellipse([700*k,120*k,860*k,280*k],fill=(255,214,63,255))                       # 해
    d.ellipse([-300*k,640*k,1300*k,1500*k],fill=(111,181,58,255))                    # 언덕
    d.ellipse([-200*k,700*k,700*k,1300*k],fill=(138,201,74,255))
    for i,x in enumerate(range(80,960,55)):                                          # 풀잎
        h=(60+(i*37)%70)*k;d.polygon([(x*k,760*k),((x+14)*k,760*k-h),((x+26)*k,760*k)],fill=(79,150,48,255))
    # 잠자리 (대각선)
    cx,cy,ang=500*k,470*k,math.radians(-35)
    def rot(x,y):return (cx+x*math.cos(ang)-y*math.sin(ang),cy+x*math.sin(ang)+y*math.cos(ang))
    def ell(x,y,w,h,col,a=0,outline=None,width=0):
        layer=Image.new('RGBA',(S,S),(0,0,0,0));ld=ImageDraw.Draw(layer)
        pts=[(x+w*math.cos(t)*math.cos(a)-h*math.sin(t)*math.sin(a),y+w*math.cos(t)*math.sin(a)+h*math.sin(t)*math.cos(a)) for t in [i/60*2*math.pi for i in range(60)]]
        pts=[rot(px,py) for px,py in pts];ld.polygon(pts,fill=col,outline=outline,width=width);im.alpha_composite(layer)
    for sx,sy,a in [(-1,1,0.35),(1,1,-0.35)]:
        for off,w in [(-40,230),(30,200)]:
            ell(sx*w*0.55*k,(off+sy*5)*k-20*k,w*0.55*k,48*k,(235,248,255,215),a*sx if False else (0.25 if sx>0 else -0.25)+ (0.15 if off>0 else -0.1)*sx,outline=(60,90,120,255),width=max(2,int(5*k)))
    # 몸통
    for i in range(9):
        r=(34-i*1.6)*k;yy=(120+i*42)*k
        ell(0,yy,r,24*k,(220,64,28,255))
    ell(0,40*k,52*k,58*k,(205,58,24,255))                                            # 가슴
    ell(0,-40*k,46*k,40*k,(220,64,28,255))                                           # 머리
    for sx in(-1,1):
        ell(sx*34*k,-62*k,32*k,32*k,(120,26,10,255))                                 # 큰 눈
        ell(sx*26*k,-74*k,10*k,10*k,(255,255,255,255))                               # 눈 반짝
    return im

def compose(size,bg=True,scale=1.0,round_mask=False):
    big=size*4
    base=sky(big) if bg else Image.new('RGBA',(big,big),(0,0,0,0))
    a=art(int(big*scale));off=(big-a.size[0])//2
    base.alpha_composite(a,(off,off))
    if round_mask or bg:
        m=Image.new('L',(big,big),0);md=ImageDraw.Draw(m)
        if round_mask: md.ellipse([0,0,big,big],fill=255)
        else: md.rounded_rectangle([0,0,big,big],radius=int(big*0.18),fill=255)
        base.putalpha(m)
    return base.resize((size,size),Image.LANCZOS)

dens={'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}
for name,f in dens.items():
    d=os.path.join(RES,'mipmap-'+name)
    compose(int(48*f)).save(os.path.join(d,'ic_launcher.png'))
    compose(int(48*f),round_mask=True).save(os.path.join(d,'ic_launcher_round.png'))
    # 적응형 아이콘 전경: 108dp 중 가운데 72dp 안전 영역에 맞춤
    fg=Image.new('RGBA',(int(108*f*4),int(108*f*4)),(0,0,0,0));a=art(int(108*f*4*0.74));o=(fg.size[0]-a.size[0])//2
    m=Image.new('L',a.size,0);ImageDraw.Draw(m).ellipse([0,0,a.size[0],a.size[1]],fill=255);a.putalpha(Image.composite(a.getchannel('A'),m,m))
    fg.alpha_composite(a,(o,o));fg.resize((int(108*f),int(108*f)),Image.LANCZOS).save(os.path.join(d,'ic_launcher_foreground.png'))
open(os.path.join(RES,'values/ic_launcher_background.xml'),'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#7EC3EF</color>\n</resources>\n')
# 스플래시: 하늘 배경 + 가운데 아이콘
for root,_,files in os.walk(RES):
    for fn in files:
        if fn=='splash.png':
            p=os.path.join(root,fn);w,h=Image.open(p).size
            sp=Image.new('RGBA',(w,h));sd=ImageDraw.Draw(sp)
            for y in range(h):
                t=y/h;sd.line([(0,y),(w,y)],fill=tuple(int(SKY_TOP[i]+(SKY_BOT[i]-SKY_TOP[i])*t) for i in range(3))+(255,))
            ic=compose(int(min(w,h)*0.42),round_mask=True);sp.alpha_composite(ic,((w-ic.size[0])//2,(h-ic.size[1])//2))
            sp.convert('RGB').save(p)
# 웹용 아이콘
compose(192,round_mask=True).save(os.path.join(ROOT,'www/icon.png'))
compose(512).save(os.path.join(ROOT,'docs/icon.png'))
print('icons done')
