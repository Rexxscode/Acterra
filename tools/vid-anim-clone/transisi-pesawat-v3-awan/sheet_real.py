import cv2, numpy as np, os, json
W = r'C:\laragon\www\Acterra\tools\vid-anim-clone\transisi-pesawat-v3-awan'
for tag, cols in [('fwd', 4), ('rev', 4)]:
    m = json.load(open(os.path.join(W, 'analysis', 'real', tag, 'manifest.json')))
    tiles = []
    for f in m['frames']:
        img = cv2.imread(os.path.join(W, 'analysis', 'real', tag, f"f{f['idx']}.png"))
        # measurement
        b, g, r = img[:, :, 0].astype(int), img[:, :, 1].astype(int), img[:, :, 2].astype(int)
        pm = ((b > 180) & (b < 240) & (g > 65) & (g < 125) & (r > 15) & (r < 70)).astype(np.uint8)
        n, lab, stats, cents = cv2.connectedComponentsWithStats(pm, 8)
        plane = None
        for k in range(1, n):
            x, y, w, h, a = stats[k]
            if 4000 < a < 9500 and 100 < w < 230 and 25 < h < 100 and 250 < y < 500:
                if plane is None or a > plane[0]:
                    plane = (int(a), round(float(cents[k][0]) / 12.8, 1), round(float(cents[k][1]) / 7.2, 1))
        print(tag, f['idx'], 'u', f['u'], 'plane', plane)
        sm = cv2.resize(img, (480, 270))
        lbl = f"{f['idx']} u={f['u']}"
        cv2.putText(sm, lbl, (8, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 4)
        cv2.putText(sm, lbl, (8, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
        tiles.append(sm)
    while len(tiles) % cols:
        tiles.append(np.zeros((270, 480, 3), np.uint8))
    sheet = np.vstack([np.hstack(tiles[i:i+cols]) for i in range(0, len(tiles), cols)])
    out = os.path.join(W, 'analysis', f'rsheet_{tag}.jpg')
    cv2.imwrite(out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 90])
    print(out, sheet.shape)
