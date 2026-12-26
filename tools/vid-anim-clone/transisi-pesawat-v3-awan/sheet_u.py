import cv2, numpy as np, glob, os
W = r'C:\laragon\www\Acterra\tools\vid-anim-clone\transisi-pesawat-v3-awan'
for tag, cols in [('fwd', 4), ('rev', 4)]:
    files = sorted(glob.glob(os.path.join(W, 'analysis', 'frames', tag, 'u*.png')))
    tw, thh = 480, 270
    tiles = []
    for f in files:
        im = cv2.imread(f)
        sm = cv2.resize(im, (tw, thh))
        lbl = os.path.basename(f)[1:4]
        cv2.putText(sm, lbl, (8, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 4)
        cv2.putText(sm, lbl, (8, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
        tiles.append(sm)
    while len(tiles) % cols:
        tiles.append(np.zeros((thh, tw, 3), np.uint8))
    sheet = np.vstack([np.hstack(tiles[i:i+cols]) for i in range(0, len(tiles), cols)])
    out = os.path.join(W, 'analysis', f'usheet_{tag}.jpg')
    cv2.imwrite(out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
    print(out, sheet.shape)
