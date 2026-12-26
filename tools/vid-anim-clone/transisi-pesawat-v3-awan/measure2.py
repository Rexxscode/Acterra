import cv2, numpy as np, os, json
W = r'C:\laragon\www\Acterra\tools\vid-anim-clone\transisi-pesawat-v3-awan'
m = json.load(open(os.path.join(W, 'analysis', 'capture', 'fwd', 'manifest.json')))
co = m['clickOffset']
for f in m['frames']:
    t = f['t'] - co
    if t < 0 or t > 900: continue
    img = cv2.imread(f['file'])
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    mask = cv2.inRange(hsv, (100, 130, 100), (120, 255, 255))
    n, lab, stats, cents = cv2.connectedComponentsWithStats(mask, 8)
    comps = []
    for k in range(1, n):
        x, y, w, h, a = stats[k]
        if a > 600:
            comps.append((int(a), int(x), int(y), int(w), int(h)))
    comps.sort(reverse=True)
    print(f['idx'], t, comps[:6])
