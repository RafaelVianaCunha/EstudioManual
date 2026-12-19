"""Congela cópias dos módulos 3D criados pelo canal. Somente durante o desenvolvimento."""

from pathlib import Path
import shutil, re, json

base = Path(__file__).resolve().parents[1]
projects = base.parent / "CorpoOculto-Blender/Estudio/Projetos"
packs = {
    "pelve": "EncaixeJS/POC-Completa",
    "teste": "DoisRiscosJS/FullHD",
    "estomago": "EstomagoJS/FullHD",
    "mpox": "MpoxJS/FullHD-Nicolas",
    "cot": "CotoneteJS/FullHD-Abertura",
    "gord": "DestinoDaGorduraJS/FullHD-Nicolas",
    "mos": "MosquitoJS/POC-Voz2",
    "wide": "MosquitoJS/YouTube-Nicolas-CC",
    "deng": "DengueJS/FullHD-Nicolas",
    "covid": "CovidJS/FullHD-Nicolas",
    "bronq": "BroncoaspiracaoJS/POC1",
    "sol": "BronzeamentoJS/POC1",
    "gato": "EsporotricoseJS/POC1",
    "fio": "PiolhosJS/POC1",
    "sinal": "RetatrutidaJS/POC1",
    "vac": "VacinaMpoxJS/POC1",
}
for n in ["bronq", "sol", "gato", "fio", "sinal", "vac"]:
    packs[n + "2"] = packs[n].replace("/POC1", "/POC2")
    if n != "sol":
        packs[n + "3"] = packs[n].replace("/POC1", "/POC3")
    packs[n + "4"] = packs[n].replace("/POC1", "/POC4")
for name, src in packs.items():
    orig = projects / src
    dst = base / "motor/acervo" / name
    if (dst / "film.js").is_file():
        continue
    dst.mkdir(parents=True, exist_ok=True)
    todo = ["film.js"]
    done = set()
    while todo:
        file = todo.pop()
        if file in done:
            continue
        done.add(file)
        txt = (orig / file).read_text()
        if file == "texto.js":
            txt = (base / "motor/labels.js").read_text() if name == "wide" else "export const overlay=()=>{}"
            if name.endswith("4"):
                txt = (
                    "export function overlay(ctx,t,c,d){if(d.pintar){ctx.save();d.pintar(ctx,c);ctx.restore()}}"
                )
        txt = txt.replace("./node_modules/three/examples/jsm/", "three/addons/")
        if name in ("estomago", "teste") and file == "film.js":
            txt = (
                txt.split(" c.drawImage(R.domElement,0,0,W,H)")[0]
                + " c.drawImage(R.domElement,0,0,W,H)\n return out\n}\nwindow.ready=true\n"
            )
            txt = (
                txt.replace("import subs from './subs.js'", "")
                .replace("R.setPixelRatio(2)", "R.setPixelRatio(window.frameWidth/540)")
                .replace(
                    "out.width=W*2;out.height=H*2",
                    "out.width=window.frameWidth;out.height=window.frameWidth*16/9",
                )
                .replace("c.scale(2,2)", "c.scale(window.frameWidth/540,window.frameWidth/540)")
            )
        elif file == "film.js":
            txt, n = re.subn(r"return (can|canvas).toDataURL\([^\n]+", r"return \1", txt)
            assert n >= 1, (src, n)
        (dst / file).write_text(txt)
        todo += re.findall(r"""from\s*['"]\./([A-Za-z\d_-]+\.js)['"]""", txt)
    if name == "pelve":
        for f in ["indices.bin", "pelve.bin", "Credito.txt"]:
            shutil.copy2(orig / f, dst / f)
    print(name, len(done))
(base / "motor/acervo/index.json").write_text(json.dumps(packs, indent=2))
root = projects / "SecrecaoJS/node_modules/three"
for f in [
    "build/three.module.js",
    "build/three.core.js",
    "examples/jsm/geometries/RoundedBoxGeometry.js",
    "examples/jsm/utils/BufferGeometryUtils.js",
    "LICENSE",
]:
    dst = base / "motor/three" / f
    dst.parent.mkdir(exist_ok=True, parents=True)
    shutil.copy2(root / f, dst)
