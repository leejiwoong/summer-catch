# 단색 배경(마젠타·초록·하늘색) AI 그림을 투명 webp로 바꿔요 (v1.103 바다 그림용)
# 사용: python tools/artkey.py <job.json>
#   job.json = [{"src":"원본.png","dst":"www/art/ocean/sp/mola.webp","max":512,"q":80}, ...]
# 가장자리 색으로 배경색을 잡고, 색 거리로 알파를 만든 뒤(가장자리와 이어진 곳만), 남은 배경색 번짐을 빼고 잘라내요.
import sys, json, os
import numpy as np
from PIL import Image
from collections import deque

def key(src, dst, mx=512, q=80, spill=None):
    im = Image.open(src).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    H, W, _ = a.shape
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(edge, axis=0)
    d = np.sqrt(((a - bg) ** 2).sum(axis=2))
    lo, hi = 38.0, 110.0
    alpha = np.clip((d - lo) / (hi - lo), 0, 1)
    # 가장자리와 이어진 배경만 투명하게(몸 안쪽 비슷한 색은 남김)
    bgmask = d < hi
    seen = np.zeros((H, W), bool)
    dq = deque()
    for x in range(W):
        for y in (0, H - 1):
            if bgmask[y, x] and not seen[y, x]: seen[y, x] = True; dq.append((y, x))
    for y in range(H):
        for x in (0, W - 1):
            if bgmask[y, x] and not seen[y, x]: seen[y, x] = True; dq.append((y, x))
    while dq:
        y, x = dq.popleft()
        for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= yy < H and 0 <= xx < W and not seen[yy, xx] and bgmask[yy, xx]:
                seen[yy, xx] = True; dq.append((yy, xx))
    alpha = np.where(seen, alpha, 1.0)
    # 번짐 빼기: 반투명 가장자리에서 배경색 성분 제거
    al = alpha[..., None]
    rgb = np.where(al > 0.02, (a - bg * (1 - al)) / np.maximum(al, 0.02), a)
    rgb = np.clip(rgb, 0, 255)
    if spill == 'g2':  # 반투명 몸(해파리): 초록이 강한 점은 비치게
        gx = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
        alpha = alpha * np.clip(1 - (gx - 30) / 110, 0, 1)
        spill = 'g'
    if spill == 'g':  # 초록 배경 번짐: 초록이 빨강·파랑보다 세지 않게
        rgb[..., 1] = np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2]) * 1.02)
    if spill == 'c':  # 하늘색 배경 번짐: 청록빛 점은 지워요
        r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        cy = ((b_ - r_) > 70) & ((g_ - r_) > 40) & (b_ > g_ - 20)
        alpha = np.where(cy, 0.0, alpha)
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    img = Image.fromarray(out, 'RGBA')
    ys, xs = np.where(alpha > 0.08)
    pad = 6
    box = (max(0, xs.min() - pad), max(0, ys.min() - pad), min(W, xs.max() + pad + 1), min(H, ys.max() + pad + 1))
    img = img.crop(box)
    s = min(1.0, mx / max(img.size))
    if s < 1: img = img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    img.save(dst, 'WEBP', quality=q, alpha_quality=80, method=6)
    return img.width, img.height

if __name__ == '__main__':
    jobs = json.load(open(sys.argv[1], encoding='utf8'))
    res = {}
    for j in jobs:
        w, h = key(j['src'], j['dst'], j.get('max', 512), j.get('q', 80), j.get('spill'))
        res[j['dst']] = round(w / h, 3)
        print(j['dst'], w, h, round(w / h, 3))
    json.dump(res, open(sys.argv[1] + '.out.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
