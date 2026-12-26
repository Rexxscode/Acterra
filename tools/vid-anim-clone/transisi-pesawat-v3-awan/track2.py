import sys, cv2, numpy as np

video = sys.argv[1]
cap = cv2.VideoCapture(video)
i = 0
out = []
while True:
    ok, img = cap.read()
    if not ok:
        break
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    mask = cv2.inRange(hsv, (100, 120, 120), (125, 255, 255))
    # exclude primary button rectangle zone (centered card buttons)
    n, labels, stats, cents = cv2.connectedComponentsWithStats(mask, 8)
    comps = []
    for k in range(1, n):
        x, y, w, h, area = stats[k]
        # skip button-like wide flat rects near center
        if area > 400 and w > 200 and h < 60 and 400 < x < 800:
            continue
        if area >= 40:
            comps.append((int(x), int(y), int(w), int(h), int(area), round(float(cents[k][0])), round(float(cents[k][1]))))
    out.append((i, comps))
    i += 1
cap.release()

for f, comps in out:
    if not comps:
        continue
    interesting = []
    for c in comps:
        x, y, w, h, area, cx, cy = c
        # ignore card text/button pieces, keep plane-ish and dots
        interesting.append(c)
    if (60 <= f <= 180) or (280 <= f <= 400):
        # print only frames where plane exists: any component width>40 or area>500
        plane = [c for c in comps if c[2] > 40 or c[4] > 500]
        if plane and (f % 4 == 0 or True):
            # condense: print all plane-ish comps
            print(f'f{f}:', plane[:4])
