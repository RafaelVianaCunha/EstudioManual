"""Folha de inspeção de um pacote de cena. Use --gravar para registrar miniaturas do acervo."""

from estudio.graphics import *
import numpy as np, cv2
import argparse

opt = argparse.ArgumentParser()
opt.add_argument("pack")
opt.add_argument("--gravar", action="store_true")
opt.add_argument("--wide", action="store_true")
args = opt.parse_args()
shots = [v for v in profile() if v["pack"] == args.pack and not v.get("imported")]
assert shots
images = []
w, h = (640, 360) if args.wide else (360, 640)
with Graphics(w, h) as renderer:
    for shot in shots:
        frames = []
        for portion in (0.08, 0.52, 0.94):
            data = renderer.frame(args.pack, shot["start"] + shot["seconds"] * portion, clean=True)
            im = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_COLOR)
            assert im.shape[:2] == (h, w) and im.std() > 10
            frames.append(im)
            if portion == 0.52 and args.gravar and not args.wide:
                write(BASE / "public/planos" / (shot["id"] + ".jpg"), data)
        assert np.abs(cv2.absdiff(frames[0], frames[2])).mean() > 1, shot["id"]
        images.append(cv2.resize(np.hstack(frames), (w * 3 // 2, h // 2), interpolation=cv2.INTER_AREA))
if len(images) % 2 == 0 and not args.wide:
    result = np.hstack([np.vstack(images[: len(images) // 2]), np.vstack(images[len(images) // 2 :])])
else:
    result = np.vstack(images)
dest = BASE / "output" / (args.pack + ("-wide" if args.wide else "") + "-qa.jpg")
dest.parent.mkdir(exist_ok=True)
cv2.imwrite(str(dest), result)
print(dest)
