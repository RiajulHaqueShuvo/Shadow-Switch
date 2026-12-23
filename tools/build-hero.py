# Makes the title picture and Kael's portrait from the owner's art. Needs pillow, numpy, opencv-python-headless.
# Run: python tools/build-hero.py
import os, numpy as np, cv2
from PIL import Image, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); im = Image.open(f'{R}/tools/art-src/1.webp').convert('RGB'); os.makedirs(f'{R}/src/ui/art', exist_ok=True)
src = im.crop((0, 0, 545, 747)); a = np.array(src)[:, :, ::-1].copy(); H, W = a.shape[:2]
# cut the figure out: sure figure and sure background are marked by hand, GrabCut finds the edge
m = np.full((H, W), cv2.GC_PR_BGD, np.uint8); P = lambda pts, v: cv2.fillPoly(m, [np.array(pts, np.int32) // 2], int(v))
P([(80, 370), (320, 350), (600, 250), (700, 80), (900, 80), (930, 300), (960, 560), (1030, 800), (1020, 1120), (960, 1200), (1070, 1494), (100, 1494), (90, 1360), (380, 880), (240, 870), (220, 680), (90, 640)], cv2.GC_PR_FGD)
P([(740, 130), (880, 130), (880, 230), (870, 340), (890, 520), (930, 640), (900, 720), (930, 1000), (920, 1300), (900, 1420), (860, 1300), (830, 900), (780, 780), (690, 1000), (560, 1290), (540, 1200), (620, 900), (640, 800), (590, 700), (580, 560), (660, 420), (640, 300), (740, 230)], cv2.GC_FGD)
P([(230, 400), (500, 420), (600, 330), (600, 480), (400, 650), (270, 720), (300, 560), (130, 600), (130, 540)], cv2.GC_FGD); P([(480, 800), (560, 830), (200, 1310), (150, 1360), (400, 1000)], cv2.GC_FGD); P([(380, 1310), (1000, 1470), (1000, 1494), (250, 1494)], cv2.GC_FGD)
P([(0, 0), (580, 0), (580, 220), (300, 340), (0, 360)], cv2.GC_BGD); P([(600, 0), (1090, 0), (1090, 1380), (1070, 900), (1000, 500), (930, 80), (700, 70)], cv2.GC_BGD); P([(0, 700), (180, 700), (200, 900), (340, 900), (120, 1300), (0, 1300)], cv2.GC_BGD)
cv2.grabCut(a, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 7, cv2.GC_INIT_WITH_MASK); k = ((m == 1) | (m == 3)).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(k); keep = np.zeros_like(k)
for i in range(1, n):
    if st[i][4] > 500: keep[lab == i] = 1
# leftover pockets of sky: large light blue patches away from the sword and the glowing arm
b_, g_, r_ = [a[:, :, i].astype(int) for i in range(3)]; sky = ((b_ > 92) & (b_ > r_ + 24)).astype(np.uint8); hold = np.zeros_like(sky); cv2.fillPoly(hold, [np.array([(560, 420), (680, 460), (670, 780), (600, 900), (120, 1420), (60, 1390), (380, 860), (440, 730), (540, 700)], np.int32) // 2], 1); sky[hold == 1] = 0
n, lab, st, _ = cv2.connectedComponentsWithStats(sky)
for i in range(1, n):
    if st[i][4] > 130: keep[lab == i] = 0
al = cv2.GaussianBlur(cv2.resize(keep.astype(np.float32), (1090, 1494), interpolation=cv2.INTER_CUBIC), (0, 0), 2.2); al = np.clip((al - 0.42) / 0.3, 0, 1)
# a violet glow of the original light stays around him and fades out
halo = cv2.GaussianBlur(cv2.resize(keep.astype(np.float32), (1090, 1494)), (0, 0), 34) * 0.62; y, x = np.mgrid[0:1494, 0:1090]; logo = np.clip((np.maximum(x - 540, (y - 330) * 1.0) + 10) / 60, 0, 1); side = np.clip((1090 - x) / 90, 0, 1) * np.clip(x / 60, 0, 1); al = np.maximum(al, halo * logo * side)
h = np.array(src.resize((1090, 1494), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2)))
Image.fromarray(np.dstack([h, (al * 255).astype(np.uint8)]), 'RGBA').save(f'{R}/src/ui/art/hero.webp', quality=86, method=6)
im.crop((30, 790, 309, 994)).resize((558, 408), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4, 50, 2)).save(f'{R}/src/ui/art/kael.webp', quality=88, method=6)
