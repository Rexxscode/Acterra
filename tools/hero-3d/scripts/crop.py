import sys
from PIL import Image

src = sys.argv[1]
out = sys.argv[2]
im = Image.open(src)
x0, y0, x1, y1 = (int(v) for v in sys.argv[3:7])
scale = float(sys.argv[7]) if len(sys.argv) > 7 else 1.0
crop = im.crop((x0, y0, x1, y1))
if scale != 1.0:
    crop = crop.resize((int(crop.width * scale), int(crop.height * scale)), Image.LANCZOS)
crop.save(out)
print(out, crop.size)
