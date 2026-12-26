import cv2, numpy as np, os, json
W = r'C:\laragon\www\Acterra\tools\vid-anim-clone\transisi-pesawat-v3-awan'
m = json.load(open(os.path.join(W, 'analysis', 'capture', 'fwd', 'manifest.json')))
co = m['clickOffset']
fr = [f for f in m['frames'] if f['t'] - co >= -30]
prev = None
for f in fr:
    img = cv2.imread(f['file'])
    t = f['t'] - co
    if prev is not None:
        d = cv2.absdiff(img, prev).sum(axis=2)
        ys, xs = np.where(d > 40)
        if len(xs):
            print(f['idx'], t, 'changed px', len(xs), 'bbox', xs.min(), ys.min(), xs.max(), ys.max())
        else:
            print(f['idx'], t, 'no change')
    prev = img
