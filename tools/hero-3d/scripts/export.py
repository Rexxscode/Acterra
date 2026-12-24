"""Export the 2816x1536 SwiftShader capture to web formats under public/images/.

Usage: python -X utf8 scripts/export.py <capture.png> <out_dir>
"""
import hashlib
import sys
from pathlib import Path

from PIL import Image

src = Path(sys.argv[1])
out_dir = Path(sys.argv[2])
out_dir.mkdir(parents=True, exist_ok=True)

im = Image.open(src).convert("RGB")
assert im.size == (2816, 1536), im.size

jpg = out_dir / "hero-expedition-3d.jpg"
im.save(jpg, "JPEG", quality=88, optimize=True, progressive=True, subsampling=1)

webp = out_dir / "hero-expedition-3d.webp"
im.save(webp, "WEBP", quality=86, method=6)

for path in (src, jpg, webp):
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    print(f"{path} | {path.stat().st_size} bytes | sha256 {digest}")
