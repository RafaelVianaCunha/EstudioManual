from estudio.graphics import *
import cv2, numpy as np

dir = BASE / "public/planos"
dir.mkdir(exist_ok=True)
montage = []
failed = []
with Graphics(270, 480) as engine:
    for sid, s in LIB.items():
        if s.get("imported"):
            continue
        t = s["start"] + s["seconds"] * 0.44
        p = dir / (sid + ".jpg")
        try:
            if not p.exists():
                write(p, engine.frame(s["pack"], t, clean=True))
            img = cv2.imread(str(p))
            thumb = cv2.resize(img, (108, 192), interpolation=cv2.INTER_AREA)
            thumb = cv2.copyMakeBorder(thumb, 0, 18, 0, 0, cv2.BORDER_CONSTANT, value=(33, 27, 26))
            cv2.putText(thumb, sid, (6, 205), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (245, 240, 242), 1, cv2.LINE_AA)
            montage.append(thumb)
        except Exception as e:
            print(sid, str(e)[:260], flush=True)
            failed.append(sid)
            engine.errors.clear()
            if s["pack"] in engine.pages:
                engine.pages.pop(s["pack"]).close()
    print("OK", len(montage), "falhas", failed)
while len(montage) % 11:
    montage.append(np.zeros_like(montage[0]))
sheet = np.vstack([np.hstack(montage[n : n + 11]) for n in range(0, len(montage), 11)])
cv2.imwrite(str(BASE / "output/planos.jpg"), sheet)
