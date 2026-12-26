import sys, cv2, numpy as np

video = sys.argv[1]
cap = cv2.VideoCapture(video)
frames = []
while True:
    ok, img = cap.read()
    if not ok:
        break
    frames.append(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY))
cap.release()

rows = [20, 60, 120, 200, 280, 360, 440, 520, 600, 660, 700]

def boundary_x(g, y):
    # smooth row
    row = g[y].astype(np.float32)
    # smooth with box 15
    k = 15
    sm = np.convolve(row, np.ones(k)/k, mode='same')
    # find transition from dim (~180-220) to bright (>=228) scanning left→right, expect dim then bright
    # also handle clouds; look for index where sm crosses midpoint between local dim and bright
    # try every x: avg left 40px vs right 40px
    best = None
    bestscore = 0
    for x in range(60, 1220):
        l = sm[x-40:x].mean()
        r = sm[x:x+40].mean()
        d = r - l
        if d > 12 and r > 225 and l < 225:
            # boundary candidate, choose leftmost strong
            return x, round(float(l)), round(float(r))
    return None, None, None

for f in list(range(120, 162, 2)) + list(range(330, 382, 2)):
    g = frames[f]
    xs = []
    for y in rows:
        x, l, r = boundary_x(g, y)
        xs.append(x)
    nonnull = [(rows[i], xs[i]) for i in range(len(xs)) if xs[i] is not None]
    if len(nonnull) >= 4:
        ys = [float(y) for y, _ in nonnull]
        xv = [float(x) for _, x in nonnull]
        # fit quadratic x(y)
        coef = np.polyfit(ys, xv, 2)
        mid = np.polyval(coef, 360)
        top = np.polyval(coef, 20)
        bot = np.polyval(coef, 700)
        print(f'f{f}: n={len(nonnull)} mid_x={mid:.0f} top_x={top:.0f} bot_x={bot:.0f} bulge={mid-(top+bot)/2:.0f} samples={[(y,x) for y,x in nonnull]}')
