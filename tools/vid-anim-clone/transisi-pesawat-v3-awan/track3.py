import sys, cv2, numpy as np

video = sys.argv[1]
cap = cv2.VideoCapture(video)
frames = []
while True:
    ok, img = cap.read()
    if not ok:
        break
    frames.append(img)
cap.release()
print('total', len(frames))

def lum_row(img, y):
    row = img[y].astype(np.float32)
    return row.mean(axis=1)

# background brightness is ~245; dim overlay ~? inspect columns profile on representative frames
for f in [110, 120, 128, 132, 136, 140, 144, 148, 152, 156, 160]:
    img = frames[f]
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    # row 60 near top: find boundary where brightness dips into dim zone
    vals = g[60, :].astype(float)
    # smooth
    k = 21
    sm = np.convolve(vals, np.ones(k)/k, mode='same')
    # print min/max in left half vs right half
    print(f'f{f} row60: left_mean={sm[100:500].mean():.0f} mid={sm[500:800].mean():.0f} right_mean={sm[800:1200].mean():.0f} min={sm[100:1200].min():.0f} max={sm[100:1200].max():.0f}')
