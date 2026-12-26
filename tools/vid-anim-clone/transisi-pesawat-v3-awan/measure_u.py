import cv2, numpy as np, os, glob, math
W = r'C:\laragon\www\Acterra\tools\vid-anim-clone\transisi-pesawat-v3-awan'

def analyze(tag):
    print('====', tag)
    for p in sorted(glob.glob(os.path.join(W, 'analysis', 'frames', tag, 'u*.png'))):
        u = int(os.path.basename(p)[1:4]) / 100
        img = cv2.imread(p)
        b, g, r = img[:, :, 0].astype(int), img[:, :, 1].astype(int), img[:, :, 2].astype(int)
        pm = ((np.abs(b - 214) < 12) & (np.abs(g - 87) < 12) & (np.abs(r - 36) < 12)).astype(np.uint8)
        n, lab, stats, cents = cv2.connectedComponentsWithStats(pm, 8)
        plane = None
        for k in range(1, n):
            x, y, w, h, a = stats[k]
            if w > 80 and h > 30 and 200 < y < 500:
                if plane is None or a > plane[4]:
                    plane = (int(x), int(y), int(w), int(h), int(a), round(float(cents[k][0]) / 12.8, 1), round(float(cents[k][1]) / 7.2, 1))
        dm = ((np.abs(b - 79) < 18) & (np.abs(g - 38) < 18) & (np.abs(r - 18) < 18)).astype(np.uint8)
        n2, lab2, stats2, cents2 = cv2.connectedComponentsWithStats(dm, 8)
        dots = []
        for k in range(1, n2):
            x, y, w, h, a = stats2[k]
            if 8 <= w <= 40 and 8 <= h <= 40 and 0.5 < w / max(h, 1) < 2.0 and a > 60 and 60 < y < 660:
                dots.append((round(float(cents2[k][0]) / 12.8, 1), round(float(cents2[k][1]) / 7.2, 1), int(w)))
        print(f"u={u:.2f} plane={plane} dots={dots[:3]}")
analyze('fwd')
analyze('rev')
