import cv2, numpy as np, os, json
W = r'C:\laragon\www\Acterra\tools\vid-anim-clone\transisi-pesawat-v3-awan'

def analyze(tag):
    print('====', tag)
    m = json.load(open(os.path.join(W, 'analysis', 'slow', tag, 'manifest.json')))
    for f in m['frames']:
        u = f['t'] * m['rate'] / m['duration']
        img = cv2.imread(f['file'])
        b, g, r = img[:, :, 0].astype(int), img[:, :, 1].astype(int), img[:, :, 2].astype(int)
        pm = ((b > 180) & (b < 240) & (g > 65) & (g < 125) & (r > 15) & (r < 70)).astype(np.uint8)
        n, lab, stats, cents = cv2.connectedComponentsWithStats(pm, 8)
        plane = None
        for k in range(1, n):
            x, y, w, h, a = stats[k]
            if 6200 < a < 9500 and 140 < w < 230 and 30 < h < 100 and 250 < y < 500:
                plane = (round(float(cents[k][0]) / 12.8, 1), round(float(cents[k][1]) / 7.2, 1), int(w), int(h))
        dm = ((b > 55) & (b < 100) & (g > 25) & (g < 65) & (r > 5) & (r < 50) & (b - r > 22)).astype(np.uint8)
        n2, lab2, stats2, cents2 = cv2.connectedComponentsWithStats(dm, 8)
        dots = []
        for k in range(1, n2):
            x, y, w, h, a = stats2[k]
            if 10 <= w <= 40 and 10 <= h <= 40 and 0.55 < w / max(h, 1) < 1.8 and a > 80 and 80 < y < 640:
                dots.append((round(float(cents2[k][0]) / 12.8, 1), round(float(cents2[k][1]) / 7.2, 1), int(w)))
        print(f"t={f['t']:5d} u={u:.3f} plane={plane} dots={dots[:4]}")

analyze('fwd')
analyze('rev')
