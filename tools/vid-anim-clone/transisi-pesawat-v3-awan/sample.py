import sys, cv2, numpy as np

video, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3])
frames = [int(x) for x in sys.argv[4].split(',')]
cap = cv2.VideoCapture(video)
want = set(frames)
got = {}
idx = 0
maxf = max(frames)
while idx <= maxf:
    ok, img = cap.read()
    if not ok:
        break
    if idx in want:
        img = cv2.resize(img, (426, 240), interpolation=cv2.INTER_AREA)
        cv2.rectangle(img, (0, 0), (92, 26), (0, 0, 0), -1)
        cv2.putText(img, f'f{idx}', (6, 19), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2, cv2.LINE_AA)
        got[idx] = img
    idx += 1
cap.release()
tiles = [got[f] for f in frames if f in got]
rows = (len(tiles) + cols - 1) // cols
canvas = np.zeros((rows * 240, cols * 426, 3), dtype=np.uint8)
for i, t in enumerate(tiles):
    r, c = divmod(i, cols)
    canvas[r * 240:(r + 1) * 240, c * 426:(c + 1) * 426] = t
cv2.imwrite(out, canvas, [cv2.IMWRITE_JPEG_QUALITY, 85])
print('wrote', out, len(tiles), 'frames', rows, 'rows')
