import sys, cv2, numpy as np

video = sys.argv[1]
cap = cv2.VideoCapture(video)
i = 0
rows = []
prev_gray = None
while True:
    ok, img = cap.read()
    if not ok:
        break
    h, w = img.shape[:2]
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    # plane blue: BGR around (214,87,36) => hue ~ 111 in OpenCV
    mask = cv2.inRange(hsv, (100, 120, 120), (125, 255, 255))
    n, labels, stats, cents = cv2.connectedComponentsWithStats(mask, 8)
    best = None
    for k in range(1, n):
        x, y, ww, hh, area = stats[k]
        if area > 120 and ww > hh * 0.9 and ww > 18:
            if best is None or area > best[4]:
                best = (x, y, ww, hh, area, cents[k][0], cents[k][1])
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    # mean brightness of left/right bands at middle rows to locate tear/dim
    lm = gray[100:620, 0:600].mean()
    rm = gray[100:620, 680:1280].mean()
    rows.append((i, best, round(float(lm), 1), round(float(rm), 1)))
    i += 1
cap.release()

# print condensed: only frames with a plane or brightness change
print('frames', i)
last_state = None
for r in rows:
    f, b, lm, rm = r
    has = b is not None
    state = (has, round((lm - rm) / 20))
    if state != last_state or f % 10 == 0:
        if b:
            x, y, ww, hh, area, cx, cy = b[0], b[1], b[2], b[3], b[4], round(b[5]), round(b[6])
            print(f'f{f}: plane bbox=({x},{y},{ww},{hh}) centroid=({cx},{cy}) area={area} lum L={lm} R={rm}')
        else:
            print(f'f{f}: no plane lum L={lm} R={rm}')
        last_state = state
