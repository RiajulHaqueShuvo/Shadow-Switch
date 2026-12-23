# Cuts the owner's character art (tools/art-src/*.webp) into rig parts and packs one atlas.
# Needs: pip install pillow numpy opencv-python-headless.   Run: python tools/build-art.py
import json, os, sys
import numpy as np, cv2
from PIL import Image
S = 4  # atlas pixels per game unit
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = {n: cv2.cvtColor(np.array(Image.open(f'{ROOT}/tools/art-src/{n}.webp').convert('RGB')), cv2.COLOR_RGB2BGR)[:, :, ::-1].astype(np.float32) for n in (1, 2, 3)}

# ---- background tests, one per picture area: True where a pixel looks like background
def purple(p): r, g, b = p[..., 0], p[..., 1], p[..., 2]; return ((b > 105) & (b > r * 1.12) & (g > 38) & (g < r * 1.25)) | ((b > 150) & (r > 120) & (g > 105) & (b > r * 1.04))
def navy(p): r, g, b = p[..., 0], p[..., 1], p[..., 2]; return (r < 34) & (g < 40) & (b > 26) & (b < 84) & (b > r * 1.9) & (b > g * 1.45)
def notred(p): r, g, b = p[..., 0], p[..., 1], p[..., 2]; return ~((g < 0.5 * np.maximum(r, b)) & (r > b * 0.92) & (r > 34)) & ~((r + g + b) < 95)
def none(p): return np.zeros(p.shape[:2], bool)

def cut(n, poly, bg=none, feather=0.8, up=4, depth=None):
    """Cuts a polygon, then eats background-coloured pixels inwards from its edge. Returns rgba at `up` times size and its offset."""
    P = np.array(poly, np.float32); x0, y0 = np.floor(P.min(0)).astype(int) - 3; x1, y1 = np.ceil(P.max(0)).astype(int) + 4
    x0 = max(0, x0); y0 = max(0, y0); im = src[n][y0:y1, x0:x1]; h, w = im.shape[:2]
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.round((P - [x0, y0]) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    b = (bg(im) & (m > 0)) | (m == 0); lab, L = cv2.connectedComponents(b.astype(np.uint8), connectivity=4); keep = {L[0, 0]} | set(np.unique(L[m == 0]))
    out = np.isin(L, list(keep)) & b
    if bg is navy and depth is None: depth = 3
    if depth: out &= cv2.distanceTransform((m > 127).astype(np.uint8), cv2.DIST_L2, 5) <= depth  # dark armour looks like the dark backdrop: only trim the rim
    a = np.where(out, 0, m).astype(np.uint8)
    cnt, lb, st, _ = cv2.connectedComponentsWithStats((a > 40).astype(np.uint8), connectivity=8)  # drop loose specks
    for i in range(1, cnt):
        if st[i, 4] < 26: a[lb == i] = 0
    fill = im.copy(); solid = cv2.erode((a > 200).astype(np.uint8), np.ones((2, 2)))  # spread clean colour outwards so edges carry no background
    k = cv2.GaussianBlur(solid.astype(np.float32), (0, 0), 1.6); c = cv2.GaussianBlur(im * solid[..., None], (0, 0), 1.6) / np.maximum(k, 1e-3)[..., None]
    edge = (solid == 0) & (k > 0.01); fill[edge] = c[edge] * 0.8
    B = cv2.resize(fill, None, fx=up, fy=up, interpolation=cv2.INTER_LANCZOS4); A = cv2.resize(a, None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC)
    A = cv2.GaussianBlur(A.astype(np.float32), (0, 0), feather * up * 0.5); A = np.clip((A - 70) / 115, 0, 1) * 255
    return [np.dstack([np.clip(B, 0, 255), A]).astype(np.float32), x0, y0, up]

def place(layers, box):
    """layers: (cutout, pivot, tip or None, target length or scale, dx, dy, sx). Returns a canvas (l,t,r,b units) with the pivot at 0,0."""
    l, t, r, b = box; W, H = round((r - l) * S), round((b - t) * S); out = np.zeros((H, W, 4), np.float32)
    for c, piv, tip, size, dx, dy, sx in layers:
        rgba, x0, y0, up = c
        if tip: v = np.array(tip, float) - piv; k = size / np.hypot(*v); a = np.pi / 2 - np.arctan2(v[1], v[0])
        else: k = size; a = 0
        co, si = np.cos(a), np.sin(a); R = np.array([[co * sx, -si * sx], [si, co]]) * k * S / up
        p = (np.array(piv, float) - [x0, y0]) * up; o = np.array([(dx - l) * S, (dy - t) * S]) - R @ p; M = np.hstack([R, o[:, None]])
        pre = rgba.copy(); pre[..., :3] *= pre[..., 3:] / 255; f = k * S / up
        if f < 0.7: pre = cv2.GaussianBlur(pre, (0, 0), 0.42 / f)
        w = cv2.warpAffine(pre, M, (W, H), flags=cv2.INTER_CUBIC if f > 0.7 else cv2.INTER_LINEAR); w = np.clip(w, 0, 255); al = w[..., 3:] / 255
        out = w + out * (1 - al)
    rgb = out[..., :3] / np.maximum(out[..., 3:] / 255, 1e-3); return np.dstack([np.clip(rgb, 0, 255), out[..., 3]]), -l, -t

# ---- colour grading
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
def ramp(im, stops, glow=None, gain=1.0, mix=1.0, keep_skin=False):
    c = im[..., :3]; lum = np.clip((c @ np.array([0.35, 0.5, 0.15], np.float32)) * gain / 255, 0, 1); xs = [s[0] for s in stops]; cols = [hexc(s[1]) for s in stops]
    g = np.dstack([np.interp(lum, xs, [k[i] for k in cols]) for i in range(3)]); mx = c.max(-1); sat = (mx - c.min(-1)) / np.maximum(mx, 1)
    if glow: # bright violet areas become the glow colour
        m = np.clip((sat - 0.42) * 4, 0, 1) * np.clip((mx - 120) / 70, 0, 1) * (c[..., 2] > c[..., 1] * 1.35); g = g * (1 - m[..., None]) + (hexc(glow) * (0.45 + 0.75 * lum[..., None]) + 40 * lum[..., None]) * m[..., None]
    k = np.full(lum.shape, mix, np.float32)
    if keep_skin: k *= 1 - np.clip((c[..., 0] - c[..., 2] - 18) / 25, 0, 1) * (lum > 0.3)
    out = im.copy(); out[..., :3] = np.clip(c * (1 - k[..., None]) + g * k[..., None], 0, 255); return out
R = {
  'guardian': dict(stops=[(0, '#0c0b16'), (.14, '#2f3246'), (.4, '#8d93ad'), (.75, '#e6e8f4'), (1, '#ffffff')], gain=1.5),
  'hunter': dict(stops=[(0, '#0a0614'), (.15, '#2b1c4c'), (.42, '#6a45b8'), (.75, '#cfa6ff'), (1, '#ffffff')], gain=1.25),
  'eclipse': dict(stops=[(0, '#0f0a0c'), (.14, '#4a2c14'), (.38, '#b97a26'), (.7, '#ffd37a'), (1, '#fff8e0')], gain=1.45),
  'void': dict(stops=[(0, '#05030f'), (.18, '#1a1240'), (.45, '#5636c8'), (.75, '#b98cff'), (1, '#ffffff')], glow='#a04dff'),
  'soldier': dict(stops=[(0, '#0a0710'), (.2, '#2c2338'), (.5, '#75657f'), (.8, '#cdbcc8'), (1, '#ffffff')], glow='#ff3350'),
  'nightHunter': dict(stops=[(0, '#050d12'), (.2, '#12303a'), (.5, '#2f7480'), (.8, '#a4f0e4'), (1, '#ffffff')], glow='#35ffd8'),
  'archer': dict(stops=[(0, '#0e0a06'), (.2, '#3a2c16'), (.5, '#86692e'), (.8, '#e8d08a'), (1, '#fffbe6')], glow='#ffd23c'),
  'knight': dict(stops=[(0, '#07080e'), (.2, '#232839'), (.5, '#5f6b88'), (.8, '#c3cee6'), (1, '#ffffff')], glow='#ff3a44'),
  'elite': dict(stops=[(0, '#120806'), (.2, '#4d1c16'), (.5, '#b0652a'), (.8, '#ffcf80'), (1, '#fff6e0')], glow='#ff6a2a'),
  'orin': dict(stops=[(0, '#141420'), (.18, '#46506c'), (.45, '#a8b4d0'), (.75, '#f2f4ff'), (1, '#ffffff')], gain=1.4),
  'leather': dict(stops=[(0, '#0f0907'), (.18, '#3c2618'), (.45, '#86603c'), (.8, '#dcb889'), (1, '#fff3dc')], gain=1.25),
  'dress': dict(stops=[(0, '#0c1424'), (.16, '#33527c'), (.42, '#82aede'), (.75, '#dcefff'), (1, '#ffffff')], gain=1.5),
}

# ---- cut the pieces -------------------------------------------------------
HEAD = cut(1, [(352, 76), (364, 52), (384, 43), (424, 41), (440, 52), (458, 72), (458, 96), (444, 118), (428, 118), (420, 124), (411, 131), (402, 126), (396, 134), (384, 124), (378, 117), (358, 112), (356, 94)], purple, 0.6)
TORSO = cut(3, [(350, 99), (380, 104), (398, 118), (412, 119), (424, 122), (433, 128), (429, 137), (429, 152), (427, 158), (433, 168), (432, 205), (428, 236), (434, 250), (430, 262), (356, 260), (357, 238), (366, 232), (369, 220), (354, 198), (346, 180), (344, 140), (348, 118)], purple)
UARM = cut(3, [(318, 146), (322, 130), (336, 112), (352, 113), (366, 126), (372, 149), (362, 160), (352, 160), (359, 172), (352, 192), (342, 210), (338, 228), (322, 217), (304, 203), (314, 184), (318, 174), (306, 178), (313, 160)], notred if False else purple)
SLEEVE = cut(3, [(320, 166), (344, 164), (359, 166), (359, 178), (352, 192), (342, 210), (338, 228), (322, 217), (304, 203), (314, 184)], purple)
FARM = cut(3, [(292, 196), (300, 208), (318, 205), (329, 219), (333, 232), (325, 246), (321, 262), (318, 278), (321, 290), (317, 302), (322, 318), (317, 339), (303, 345), (286, 332), (274, 318), (276, 302), (283, 290), (283, 276), (290, 262), (287, 241), (293, 232), (287, 221), (294, 214)], purple)
THIGH = cut(3, [(405, 366), (414, 345), (448, 345), (462, 372), (474, 402), (477, 432), (470, 458), (420, 458), (409, 432), (410, 400)], purple)
SHIN = cut(3, [(408, 452), (424, 440), (446, 446), (456, 438), (476, 435), (476, 470), (470, 498), (470, 530), (470, 588), (480, 610), (460, 616), (438, 614), (434, 590), (424, 552), (410, 536), (411, 500), (416, 480), (408, 464)], purple)
FOOT = cut(3, [(434, 600), (470, 588), (481, 612), (479, 626), (498, 646), (528, 655), (533, 672), (520, 679), (484, 673), (462, 662), (450, 666), (432, 662), (434, 640), (438, 622)], purple)
COATN = cut(3, [(356, 252), (434, 254), (420, 264), (410, 300), (399, 330), (376, 358), (346, 392), (318, 422), (298, 452), (281, 490), (260, 526), (262, 490), (275, 445), (299, 408), (311, 380), (313, 346), (332, 342), (338, 330), (330, 318), (332, 295), (344, 270)], purple)
COATF = cut(3, [(414, 256), (440, 256), (458, 296), (474, 340), (484, 385), (502, 430), (514, 466), (512, 500), (491, 529), (489, 490), (478, 464), (470, 424), (468, 392), (450, 350), (432, 310), (418, 272)], purple)
TAIL = cut(3, [(384, 372), (403, 380), (393, 440), (382, 456), (391, 490), (384, 514), (376, 500), (358, 478), (343, 462), (358, 430), (372, 398)], purple)
SWORD = cut(1, [(58, 700), (72, 655), (97, 598), (112, 558), (140, 530), (176, 478), (192, 450), (199, 424), (214, 402), (224, 385), (246, 384), (248, 360), (262, 366), (270, 376), (282, 368), (284, 392), (296, 402), (290, 430), (278, 428), (272, 440), (240, 470), (214, 500), (186, 540), (160, 590), (138, 618), (104, 660)], lambda p: purple(p) & ((p[..., 2] - p[..., 1]) < 118) & (p[..., 1] > 60) & ~((p[..., 0] > 185) & (p[..., 1] > 120)), 0.7)
CAPE = cut(3, [(318, 134), (290, 158), (240, 192), (150, 210), (60, 192), (30, 206), (66, 222), (20, 300), (40, 318), (70, 332), (90, 300), (96, 368), (165, 380), (205, 336), (262, 340), (292, 262), (286, 210), (300, 196), (306, 178), (312, 160)], notred, 0.7)
B1 = dict(pad=cut(1, [(1364, 180), (1370, 168), (1371, 152), (1380, 142), (1389, 134), (1397, 134), (1412, 157), (1405, 171), (1394, 172), (1386, 181)], navy),
          torso=cut(1, [(1392, 118), (1408, 120), (1424, 127), (1440, 130), (1454, 132), (1450, 144), (1454, 150), (1464, 164), (1458, 178), (1455, 212), (1403, 212), (1402, 196), (1398, 180), (1408, 158), (1398, 138), (1388, 134), (1394, 126)], navy), neck=(1424, 128), hip=(1430, 226))
B2 = dict(pad=cut(1, [(1349, 339), (1361, 320), (1362, 310), (1378, 303), (1386, 297), (1396, 308), (1406, 325), (1397, 334), (1390, 327), (1376, 335)], navy),
          torso=cut(1, [(1386, 285), (1404, 288), (1430, 304), (1446, 302), (1459, 300), (1454, 310), (1457, 330), (1455, 350), (1452, 379), (1400, 379), (1396, 360), (1398, 336), (1404, 322), (1394, 304), (1390, 294)], navy), neck=(1424, 300), hip=(1428, 396),
          head=cut(1, [(1398, 264), (1411, 249), (1426, 249), (1441, 256), (1453, 272), (1455, 285), (1445, 293), (1439, 303), (1428, 301), (1414, 294), (1403, 292), (1398, 278)], navy, 0.6))
B3 = dict(pad=cut(1, [(1360, 487), (1370, 475), (1384, 468), (1387, 464), (1400, 477), (1407, 490), (1400, 499), (1389, 500), (1375, 509), (1356, 512), (1364, 500)], navy),
          torso=cut(1, [(1394, 459), (1412, 460), (1432, 470), (1450, 468), (1449, 480), (1454, 494), (1454, 520), (1452, 562), (1400, 562), (1400, 530), (1398, 505), (1405, 488), (1396, 472)], navy), neck=(1424, 466), hip=(1426, 562))
B4 = dict(pad=cut(1, [(1362, 681), (1370, 668), (1367, 656), (1378, 647), (1390, 639), (1401, 652), (1405, 662), (1398, 673), (1386, 677)], navy),
          torso=cut(1, [(1397, 632), (1414, 634), (1424, 640), (1440, 646), (1454, 643), (1452, 656), (1457, 672), (1458, 692), (1453, 712), (1452, 738), (1399, 738), (1402, 712), (1397, 690), (1405, 668), (1398, 650)], navy), neck=(1424, 642), hip=(1426, 740),
          head=cut(1, [(1407, 616), (1414, 597), (1430, 598), (1440, 597), (1452, 602), (1453, 620), (1447, 636), (1439, 648), (1424, 642), (1416, 634), (1413, 622)], navy, 0.6))

# hide the near arm that is painted over the torso, so the arm can swing
def clean_torso(c):
    im, x0, y0, up = c; yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]]; X = xx / up + x0; Y = yy / up + y0; lim = np.interp(Y, [112, 124, 150, 166, 200, 212], [352, 367, 376, 366, 354, 340]); m = np.clip((lim - X) / 3, 0, 1) * (Y > 112) * (Y < 214)
    fold = 14 * np.exp(-((X - 356 + (Y - 170) * 0.12) / 3.0) ** 2) + 9 * np.exp(-((Y - 176 - (X - 350) * 0.7) / 4) ** 2); dark = np.dstack([18 + fold, 15 + fold, 25 + fold * 1.2]); im = im.copy(); im[..., :3] = im[..., :3] * (1 - m[..., None]) + dark * m[..., None]; return [im, x0, y0, up]
TORSO = clean_torso(TORSO)
def crop_y(c, y0src, soft=3):  # keep only what is below this row
    im, x0, y0, up = c; Y = np.arange(im.shape[0]) / up + y0; k = np.clip((Y - y0src) / soft, 0, 1); im = im.copy(); im[..., 3] *= k[:, None]; return [im, x0, y0, up]
WAIST = crop_y(TORSO, 205)

parts = {}
def add(key, layers, box, grade=None, **kw):
    im, px, py = place(layers, box); parts[key] = (ramp(im, **{**R[grade], **kw}) if grade else im, px, py)
def smooth(pts, closed=True):
    P = np.array(pts, float); n = len(P); out = []
    for i in range(n if closed else n - 1):
        g = (lambda j: P[j % n]) if closed else (lambda j: P[min(max(j, 0), n - 1)]); a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for t in np.linspace(0, 1, 8, endpoint=False): out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return out
def shape(im, px, py, pts, col, line='#0a0612', lw=1.0, hi=None, soft=False, strands=()):
    """Paints a flat inked shape in game units on top of a part."""
    if soft: pts = smooth(pts)
    k = 4; big = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC); P = np.round((np.array(pts, float) + [px, py]) * S * k * 16).astype(np.int32); lay = np.zeros(big.shape[:2], np.uint8); cv2.fillPoly(lay, [P], 255, cv2.LINE_AA, 4); m = lay[..., None] / 255
    y = np.linspace(1.25, 0.72, big.shape[0])[:, None, None]; ys = np.where(lay.max(1) > 0)[0]
    if len(ys): y = np.interp(np.arange(big.shape[0]), [ys[0], ys[-1]], [1.35, 0.6])[:, None, None]
    big[..., :3] = big[..., :3] * (1 - m) + np.clip(hexc(col) * y, 0, 255) * m; big[..., 3:] = np.maximum(big[..., 3:], lay[..., None])
    for st in strands:
        l3 = np.zeros(big.shape[:2], np.uint8); cv2.polylines(l3, [np.round((np.array(smooth(st, False)) + [px, py]) * S * k * 16).astype(np.int32)], False, 255, max(1, round(0.5 * S * k)), cv2.LINE_AA, 4); m3 = (l3 * m[..., 0])[..., None] / 255; big[..., :3] = big[..., :3] * (1 - m3) + hexc(line) * m3
    for c, w in ((line, lw),) + (((hi, lw * 0.45),) if hi else ()):
        l2 = np.zeros(big.shape[:2], np.uint8); cv2.polylines(l2, [P], True, 255, max(1, round(w * S * k * 0.5)), cv2.LINE_AA, 4); m2 = l2[..., None] / 255; big[..., :3] = big[..., :3] * (1 - m2) + hexc(c) * m2; big[..., 3:] = np.maximum(big[..., 3:], l2[..., None])
    return np.clip(cv2.resize(big, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_AREA), 0, 255)

SETS = ['base'] + list(R); BUST = {'guardian': B1, 'hunter': B2, 'eclipse': B3, 'void': B4, 'soldier': B4, 'nightHunter': B2, 'archer': B2, 'knight': B3, 'elite': B3, 'orin': B1}
OWN = {'guardian', 'hunter', 'eclipse', 'void'}  # already painted in their own colours
for s in SETS:
    g = None if s == 'base' else s; b = BUST.get(s); gb = None if s in OWN else g
    sleeve = [(UARM if s == 'base' else SLEEVE, (346, 142), (323, 212), 16, 0, 0, 1.0)]
    im, px, py = place(sleeve, (-14, -11, 14, 24)); cloth = {'guardian': 0, 'eclipse': 0, 'hunter': 0, 'void': 0}.get(s, 0.9)
    if g and cloth: im = ramp(im, **{**R[g], 'mix': cloth, 'gain': 1.1})
    if b:
        p2, _, _ = place([(b['pad'], {'guardian': (1396, 152), 'orin': (1396, 152)}.get(s, {id(B2): (1389, 318), id(B3): (1390, 484), id(B4): (1388, 658)}.get(id(b), (1396, 152))), None, 0.315, 0, 0, 1)], (-14, -11, 14, 24))
        if gb: p2 = ramp(p2, **R[gb])
        a = p2[..., 3:] / 255; o = a + im[..., 3:] / 255 * (1 - a); im = np.dstack([(p2[..., :3] * a + im[..., :3] * im[..., 3:] / 255 * (1 - a)) / np.maximum(o, 1e-3), o * 255])
    parts[f'uarm:{s}'] = (im, px, py)
    add(f'farm:{s}', [(FARM, (314, 214), (298, 312), 18, 0, 0, 1.08)], (-10, -7, 10, 28), g)
    add(f'thigh:{s}', [(THIGH, (436, 352), (446, 462), 27, 0, 0, 0.82)], (-10, -4, 11, 31), g if s in ('soldier', 'nightHunter', 'archer', 'knight', 'elite', 'leather', 'dress', 'orin') else None, **({'mix': 0.75, 'gain': 1} if g else {}))
    add(f'shin:{s}', [(SHIN, (446, 460), (458, 612), 25, 0, 0, 1.18)], (-10, -7, 11, 29), g)
    add(f'foot:{s}', [(FOOT, (458, 612), None, 0.165, 0, 0, 1)], (-7, -5, 15, 12), g)
    box = (-20, -40, 20, 6); waist = (WAIST, (396, 268), None, 0.207, 0, 0, 1)
    if s in ('base', 'leather', 'dress'): add(f'torso:{s}', [(TORSO, (396, 268), None, 0.207, 0, 0, 1)], box, g, **({'mix': .85} if g else {}))
    else:
        k = 31 / (b['hip'][1] - b['neck'][1]); im, px, py = place([waist, (b['torso'], b['hip'], None, k, 0, 0, 1)], box); parts[f'torso:{s}'] = (ramp(im, **R[gb]) if gb else im, px, py)
    cg = {'guardian': None, 'eclipse': None}.get(s, g); kw = {'mix': 0.8} if cg else {}
    add(f'coatN:{s}', [(COATN, (394, 262), None, 0.185, 0, 0, 1)], (-27, -4, 10, 52), cg, **kw); add(f'coatF:{s}', [(COATF, (420, 262), None, 0.185, 0, 0, 1)], (-4, -4, 21, 52), cg, **kw); add(f'tail:{s}', [(TAIL, (394, 372), None, 0.24, 0, 0, 1)], (-15, -2, 5, 38), cg, **kw)

# heads
hb = (-16, -26, 19, 8); base = [(HEAD, (397, 121), None, 0.236, 0, 0, 1)]; HK = place(base, hb); parts['head:kael:base'] = HK
skin = lambda im: np.clip((im[..., 0] - im[..., 2] - 14) / 22, 0, 1) * np.clip((im[..., :3].mean(-1) - 60) / 30, 0, 1)
def person(name, stops, tone, gain=1.6):
    im, px, py = HK; k = cv2.GaussianBlur(cv2.morphologyEx(skin(im).astype(np.float32), cv2.MORPH_CLOSE, np.ones((5, 5))), (0, 0), 1.0)[..., None]; hair = ramp(im, stops=stops, gain=gain); out = im.copy(); out[..., :3] = hair[..., :3] * (1 - k) + np.clip(im[..., :3] * np.array(tone, np.float32), 0, 255) * k; return out, px, py
def framed(p, box):
    im, px, py = p; l, t, r, b = box; o = np.zeros((round((b - t) * S), round((r - l) * S), 4), np.float32); x = round((-l - px) * S); y = round((-t - py) * S); o[y:y + im.shape[0], x:x + im.shape[1]] = im; return o, -l, -t
def under(p, pts, **k):  # paint behind the head
    im, px, py = p; back = shape(np.zeros_like(im), px, py, pts, **k); a = im[..., 3:] / 255; o = a + back[..., 3:] / 255 * (1 - a); return np.dstack([(im[..., :3] * a + back[..., :3] * back[..., 3:] / 255 * (1 - a)) / np.maximum(o, 1e-3), o * 255]), px, py
big = (-24, -26, 19, 24)
ly = framed(person('lyra', [(0, '#39466e'), (.12, '#7d8fbd'), (.3, '#c9d6f2'), (.6, '#ffffff'), (1, '#ffffff')], (1.03, 1.03, 1.06), 1.5), big)
parts['head:lyra:base'] = under(ly, [(0, -14), (-8, -13), (-11, -3), (-10, 8), (-15, 20), (-9, 17), (-9, 22), (-4, 15), (-2, 19), (2, 4)], col='#c3cfee', line='#3b4a78', soft=True, strands=[[(-6, -8), (-8, 4), (-12, 16)], [(-3, -4), (-5, 8), (-8, 18)], [(-1, 0), (-2, 10), (-3, 16)]])
se = framed(person('seren', [(0, '#1c0806'), (.12, '#5a1c12'), (.3, '#a5432a'), (.6, '#f0a070'), (1, '#ffe0c0')], (.8, .68, .62)), big)
parts['head:seren:base'] = under(se, [(-5, -11), (-11, -13), (-17, -8), (-17, 2), (-21, 12), (-14, 8), (-11, 0), (-6, -6)], col='#9c3c26', line='#2a0c08', soft=True, strands=[[(-8, -9), (-13, -3), (-14, 5), (-18, 10)], [(-7, -7), (-11, -2), (-12, 4)]])
def beard(p, col, line):  # turns the lower face into beard, keeping the art's own shading
    im, px, py = p; k = cv2.GaussianBlur(skin(HK[0]).astype(np.float32), (0, 0), 1.0); Y = np.arange(im.shape[0])[:, None] / S - py; X = np.arange(im.shape[1])[None] / S - px
    m = k * np.clip((Y - (-3.1 + 0.9 * np.abs(X - 4) * 0.25)) * 2.5, 0, 1); str_ = 0.78 + 0.3 * np.sin(X * 5 + Y * 1.4); im = im.copy(); im[..., :3] = im[..., :3] * (1 - m[..., None]) + np.clip(hexc(col) * str_[..., None], 0, 255) * m[..., None]
    return shape(im, px, py, [(0, 1.2), (2, 1.8), (4.4, 1.4), (3.6, 4.2), (2.6, 5.4), (1.2, 3.6)], col, line, 0.5, soft=True), px, py
parts['head:toren:base'] = beard(person('toren', [(0, '#1e1a22'), (.12, '#57525e'), (.3, '#9b96a4'), (.6, '#ece8f2'), (1, '#ffffff')], (.9, .78, .7)), '#a29cab', '#2a2530')
parts['head:orin:base'] = beard(person('orin', [(0, '#17131f'), (.12, '#3d3750'), (.3, '#7d7596'), (.6, '#d6cfe8'), (1, '#ffffff')], (.96, .88, .82)), '#5d566e', '#17131f')
def crown(col, hi, wing):  # helm worn over the hair: brow band and temple wing
    im, px, py = HK; im = shape(im, px, py, [(-6.4, -12.6), (0, -10.9), (6, -11.8), (10.6, -14.2), (11, -11.6), (6.4, -9), (0, -8.2), (-6.4, -10)], col, '#0a0612', .7, hi)
    im = shape(im, px, py, [(-1.2, -7.4), (-4.2, -9.4), (-10 - wing, -14 - wing), (-6.4, -13.8), (-7 - wing, -18 - wing), (-2.4, -13), (0.4, -9.6)], col, '#0a0612', .6, hi); return shape(im, px, py, [(6.8, -13.4), (8.2, -16.2), (9.4, -13.2), (8.2, -10.4)], '#9a4dff', '#0a0612', .4, '#e9c8ff'), px, py
parts['head:kael:guardian'] = crown('#a9afc6', '#ffffff', 0); parts['head:kael:eclipse'] = crown('#cf8f34', '#fff0b8', 2)
hh = [(B2['head'], (1424, 298), None, 0.40, 0, 0, 1)]; vh = [(B4['head'], (1428, 642), None, 0.44, 0, 0, 1)]
parts['head:kael:hunter'] = place(hh, hb); parts['head:kael:void'] = place(vh, hb)
for s in ('soldier', 'knight', 'elite'): add(f'head:enemy:{s}', vh, hb, s)
for s in ('nightHunter', 'archer'): add(f'head:enemy:{s}', hh, hb, s)
for s, c, h in (('knight', '#4a5470', '#dfe8ff'), ('elite', '#b0702c', '#ffe6b0')):
    im, px, py = framed(parts[f'head:enemy:{s}'], (-18, -34, 19, 8)); im = shape(im, px, py, [(-4, -14), (-10, -16), (-12.5, -25), (-7, -19.5), (-1, -17)], c, '#07050c', .8, h); parts[f'head:enemy:{s}'] = (shape(im, px, py, [(4, -17), (8, -19), (11.5, -26), (11, -17.5), (8, -13)], c, '#07050c', .8, h), px, py)

# swords: the painted crystal sword, regraded per weapon
def sword(key, length, w, g=None):
    im, px, py = place([(SWORD, (272, 384), (60, 698), length, 0, 0, w)], (-17, -9, 17, length + 4)); parts[f'wp:{key}'] = (ramp(im, **g) if g else im, px, py)
sword('guardian_sword', 62, .8)
sword('iron_blade', 62, .82, dict(stops=[(0, '#0b0d13'), (.2, '#3b4354'), (.45, '#8a97ac'), (.75, '#e4ecf7'), (1, '#ffffff')]))
sword('shadow_fang', 58, .7, dict(stops=[(0, '#12041a'), (.2, '#4a0f52'), (.45, '#c02fa8'), (.75, '#ff9be6'), (1, '#ffffff')]))
sword('eclipse_blade', 74, .95, dict(stops=[(0, '#140806'), (.2, '#5a1d0c'), (.45, '#e0701c'), (.75, '#ffd27a'), (1, '#ffffff')]))
sword('void_reaper', 72, .85, dict(stops=[(0, '#04081a'), (.2, '#102a6a'), (.45, '#1f8fe0'), (.75, '#9cf2ff'), (1, '#ffffff')]))
sword('jagged', 56, .75, dict(stops=[(0, '#0c080e'), (.2, '#3a2430'), (.45, '#8c4a58'), (.75, '#ffb0b0'), (1, '#ffffff')]))
sword('dagger', 38, .8, dict(stops=[(0, '#04100f'), (.2, '#10403f'), (.45, '#25a893'), (.75, '#a8fff0'), (1, '#ffffff')]))
sword('great', 76, 1.05, dict(stops=[(0, '#0a0b10'), (.2, '#30343f'), (.45, '#78706c'), (.75, '#ffd0b0'), (1, '#ffffff')]))

# cape: straightened so its shoulder end is at the left; grey, so the game can tint it
im, x0, y0, up = CAPE; a = np.pi - 0.40; co, si = np.cos(a), np.sin(a); Rm = np.array([[co, si], [-si, co]]) * 1.0 / up; Rm[1] *= 1  # rotate the flow to +x
W, H = 330, 190; p = (np.array([306, 176.]) - [x0, y0]) * up; o = np.array([4, 80.]) - Rm @ p; pre = im.copy(); pre[..., :3] *= pre[..., 3:] / 255; pre = cv2.GaussianBlur(pre, (0, 0), 1.6); w = cv2.warpAffine(pre, np.hstack([Rm, o[:, None]]), (W, H)); cape = np.dstack([w[..., :3] / np.maximum(w[..., 3:] / 255, 1e-3), w[..., 3]])
parts['cape'] = (cape, 1, 20)
g = cape[..., :3].max(-1); g = np.clip(g * 1.12, 0, 255); parts['capeG'] = (np.dstack([g, g, g, cape[..., 3]]), 1, 20)

# ---- trim and pack
items = []
for k, (im, px, py) in parts.items():
    a = im[..., 3] > 3; ys = np.where(a.any(1))[0]; xs = np.where(a.any(0))[0]; t, b, l, r = max(0, ys[0] - 1), ys[-1] + 2, max(0, xs[0] - 1), xs[-1] + 2; items.append((k, im[t:b, l:r], px - l / S, py - t / S))
items.sort(key=lambda i: -i[1].shape[0]); W = 2048; x = y = row = 0; meta = {}
pos = []
for k, im, px, py in items:
    h, w = im.shape[:2]
    if x + w + 2 > W: x = 0; y += row + 2; row = 0
    pos.append((x, y)); meta[k] = [x, y, w, h, round(px, 2), round(py, 2)]; x += w + 2; row = max(row, h)
sheet = np.zeros((y + row, W, 4), np.uint8)
for (k, im, *_), (x, y) in zip(items, pos): sheet[y:y + im.shape[0], x:x + im.shape[1]] = np.clip(im, 0, 255).astype(np.uint8)
out = f'{ROOT}/src/art/atlas'; os.makedirs(out, exist_ok=True); Image.fromarray(sheet, 'RGBA').save(f'{out}/parts.webp', quality=92, alpha_quality=95, method=5)
json.dump({'scale': S, 'parts': meta}, open(f'{out}/parts.json', 'w'), separators=(',', ':')); print(len(items), 'parts', sheet.shape, os.path.getsize(f'{out}/parts.webp') // 1024, 'KB')

if '--sheet' in sys.argv:  # quick look at the pieces
    names = ['head:kael:base', 'torso:base', 'uarm:base', 'farm:base', 'thigh:base', 'shin:base', 'foot:base', 'coatN:base', 'coatF:base', 'tail:base', 'wp:guardian_sword', 'cape', 'torso:guardian', 'uarm:guardian', 'head:kael:guardian', 'torso:hunter', 'uarm:hunter', 'head:kael:hunter', 'torso:eclipse', 'uarm:eclipse', 'head:kael:eclipse', 'torso:void', 'uarm:void', 'head:kael:void', 'head:lyra:base', 'head:seren:base', 'head:toren:base', 'head:orin:base', 'head:enemy:soldier', 'head:enemy:knight', 'head:enemy:elite', 'head:enemy:nightHunter', 'farm:guardian', 'shin:eclipse', 'torso:soldier', 'torso:knight']
    can = Image.new('RGB', (1600, 1200), (92, 96, 130)); d = {i[0]: i[1] for i in items}; cx = cy = 0
    for n in names:
        im = Image.fromarray(np.clip(d[n], 0, 255).astype(np.uint8), 'RGBA'); k = min(1.6, 190 / im.height, 260 / im.width); im = im.resize((int(im.width * k), int(im.height * k)))
        if cx + im.width > 1590: cx = 0; cy += 200
        can.paste(im, (cx, cy), im); cx += im.width + 14
    can.save(f'{ROOT}/tools/out/pieces.png')
