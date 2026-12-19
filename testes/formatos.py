"""Prova de proporções e montagem em área separada, sem alterar o projeto da médica."""

from pathlib import Path
import json, os, sys, shutil

root = Path(__file__).resolve().parents[1]
os.environ["ESTUDIO_DATA"] = str(root / "output" / "prova-formatos")
sys.path.insert(0, str(root))
from estudio import recorder, editor
from estudio.workflow import *

assert not PROD and DATA.parent == BASE / "output"


def wide():
    source = PROJECTS / "MosquitoJS" / "YouTube-Nicolas-CC" / "roteiro.txt"
    lines = read(source).splitlines()[:6]
    shots = [
        dict(text=s, scene="wide-" + ("1" if i < 4 else "2"), action="Mosquito e casal")
        for i, s in enumerate(lines)
    ]
    doc = normalize(dict(blank(), shots=shots, shortCount=len(lines), cover="Por que ele escolhe você?"))
    folder = DATA / ident("horizontal")
    print(folder, flush=True)
    voice, qa = render.generate(folder, doc, "short", "manual", "horizontal", "Formato horizontal")
    print("Horizontal", voice, qa["meta"], qa["issues"], flush=True)
    assert voice == "Faber" and not qa["blocked"] and qa["meta"]["width"] > qa["meta"]["height"]
    assert read(folder / "pt-BR.srt").count("-->") == len(shots)
    write(DATA / "horizontal.txt", folder.name)


def portrait():
    shots = {}
    for m in (root / "dados" / "planos").glob("clipe-*/indice.json"):
        index = json.loads(m.read_text())
        if index.get("collection") != "colica-v3":
            continue
        dest = scenes.clips.folder(index["id"])
        if not dest.exists():
            shutil.copytree(m.parent, dest)
        row = scenes.clips.register(scenes.LIB, scenes.PACK_TIME, index["id"])
        shots[index["sourceShot"]] = row["id"]
    assert len(shots) >= 3
    for acct in ACCOUNTS:
        offer = editor.editorial_plans(dict(account=acct, format="vertical"))
        assert {r["id"] for r in offer if r.get("curated")} == (
            set(shots.values()) if acct == "rafaela" else set()
        )
    e = dict(account="rafaela", recorder="Colica")
    meta = recorder.latest(e)
    require(
        meta["mov"] and "9DEB8" in meta["name"],
        "A gravação atual já não é a da prova. Preserve a nova gravação.",
    )
    take = recorder.choose(e, dict(name=meta["name"], offset=1, until=8.45, traces=[0, 2.74, 4.53], light=True))
    text = [
        "Por que a menstruação desce e o intestino solta?",
        "A pista tá na cólica.",
        "Olha o que acontece antes mesmo da primeira gota de sangue.",
    ]
    doc = normalize(
        dict(
            blank(),
            shots=[
                dict(text=s, scene=shots[k], action="Modelo em movimento")
                for s, k in zip(text, ["s06", "s01", "s02"])
            ],
            cover="Cólica e intestino?",
        )
    )
    folder = DATA / ident("camera")
    print(folder, flush=True)
    voice, qa = render.generate(
        folder, doc, "take", "rafaela", "vertical", "Exercício de composição da médica", take=take
    )
    print("Montagem", voice, qa["meta"], qa["issues"], flush=True)
    assert voice == "Dra. Rafaela" and not qa["blocked"] and qa["meta"]["height"] > qa["meta"]["width"]
    write(DATA / "camera.txt", folder.name)


if __name__ == "__main__":
    os.umask(0o077)
    setup()
    if "camera" not in sys.argv:
        wide()
    if "horizontal" not in sys.argv:
        portrait()
