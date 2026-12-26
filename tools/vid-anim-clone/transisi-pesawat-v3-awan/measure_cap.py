import cv2, numpy as np, glob, os, json
W = r'C:\laragon\www\Acterra\tools\vid-anim-clone\transisi-pesawat-v3-awan'

def analyze(tag):
    m = json.load(open(os.path.join(W, 'analysis', 'capture', tag, 'manifest.json')))
    co = m['clickOffset']
    print('====', tag)
    for f in m['frames']:
        t = f['t'] - co
        if t < 0 or t > 1800: continue
        img = cv2.imread(f['file'])
        b, g, r = img[:, :, 0].astype(int), img[:, :, 1].astype(int), img[:, :, 2].astype(int)
        # plane blue around rgb(36,87,214)
        pm = ((np.abs(b - 214) < 40) & (np.abs(g - 87) < 40) & (np.abs(r - 36) < 40)).astype(np.uint8)
        n, lab, stats, cents = cv2.connectedComponentsWithStats(pm, 8)
        plane = None
        for k in range(1, n):
            x, y, w, h, a = stats[k]
            if 100 < w < 260 and 40 < h < 110 and 250 < y < 450:
                plane = (int(x), int(y), int(w), int(h), int(cents[k][0]), int(cents[k][1]))
        # navy dots rgb(18,38,79)
        nm = ((np.abs(b - 79) < 25) & (np.abs(g - 38) < 25) & (np.abs(r - 18) < 25)).astype(np.uint8)
        n2, lab2, stats2, cents2 = cv2.connectedComponentsWithStats(nm, 8)
        dots = []
        for k in range(1, n2):
            x, y, w, h, a = stats2[k]
            if 8 <= w <= 30 and 8 <= h <= 30 and 0.6 < w / max(h, 1) < 1.6 and 15 < a < 700 and y < 620:
                dots.append((int(cents2[k][0]), int(cents2[k][1]), int(w), int(a)))
        dots = sorted(dots, key=lambda d: -d[3])[:4]
        print(f"{f['idx']} t={t:4d} plane={plane} dots={dots}")

analyze('fwd')
analyze('rev')
