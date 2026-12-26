import cv2, numpy as np, json, os, sys
W = r'C:\laragon\www\Acterra\tools\vid-anim-clone\transisi-pesawat-v3-awan'
for tag, cols in [('fwd', 8), ('rev', 8)]:
    m = json.load(open(os.path.join(W, 'analysis', 'capture', tag, 'manifest.json')))
    co = m['clickOffset']
    fr = [f for f in m['frames'] if f['t'] >= co - 30]
    tw, thh = 240, 135
    tiles = []
    for f in fr:
        im = cv2.imread(f['file'])
        sm = cv2.resize(im, (tw, thh))
        lbl = f"{f['idx']} {f['t']-co}ms"
        cv2.putText(sm, lbl, (4, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 3)
        cv2.putText(sm, lbl, (4, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 255), 1)
        tiles.append(sm)
    while len(tiles) % cols:
        tiles.append(np.zeros((thh, tw, 3), np.uint8))
    sheet = np.vstack([np.hstack(tiles[i:i+cols]) for i in range(0, len(tiles), cols)])
    out = os.path.join(W, 'analysis', f'cs_{tag}.jpg')
    cv2.imwrite(out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
    print(out, sheet.shape, len(fr))
