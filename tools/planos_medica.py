"""Converte os planos próprios de cólica em cenas limpas que o editor pode usar.
O render roda sobre uma cópia do projeto em output, nunca na produção original.
"""

from estudio.common import *
from estudio import scenes
import cv2, numpy as np, shutil, argparse

cv2.setNumThreads(2)
BUILD = BASE / "output" / "blender-medica"
SOURCE = VIDEOS / "Colica-Rafaela"
PLANS = {
    "s01": (2.5, "Útero, trompas e ovários por fora, contração leve em vista frontal"),
    "s02": (3.83333, "Útero em corte, aproximação à camada interna e à cavidade"),
    "s05": (6.4, "Sinais dourados aparecem no endométrio e o útero se contrai, em esquema"),
    "s06": (4.1, "Intestino grosso, de uma alça em detalhe à vista do cólon inteiro"),
    "s03": (4, "Parede muscular e terminações nervosas em corte ampliado"),
    "s08": (4, "Movimento da parede interna do intestino grosso em corte"),
    "s12": (6, "Água em azul no intestino, do detalhe à comparação de duas velocidades"),
}


def render(plan, dur):
    for directory in ("engine/blender", "projects/colica-v3"):
        target = BUILD / directory
        if not target.exists():
            shutil.copytree(SOURCE / directory, target, ignore=shutil.ignore_patterns("__pycache__"))
    env = {k: v for k, v in os.environ.items() if k in ("HOME", "PATH", "LANG", "TMPDIR", "USER")}
    with (BUILD / ("render-" + plan + ".log")).open("w") as out:
        subprocess.run(
            [
                "blender",
                "-b",
                "--factory-startup",
                "--python-exit-code",
                "2",
                "-P",
                "engine/blender/shots.py",
                "--",
                "--project",
                "projects/colica-v3",
                "--shot",
                plan,
                "--outdir",
                "frames/" + plan,
                "--seconds",
                str(dur),
                "--samples",
                "6",
            ],
            check=True,
            cwd=BUILD,
            env=env,
            timeout=1450,
            stdout=out,
            stderr=subprocess.STDOUT,
        )


def compose(plan):
    path = BUILD / "frames" / plan
    n = json.loads((path / "meta.json").read_text())["n"]
    output = BUILD / (plan + ".mp4")
    if output.is_file() and probe(output)["frames"] == n:
        return output
    # O enquadramento e os movimentos vêm dos modelos originais, em fundo vinho.
    rng = np.random.default_rng(118)
    y, x = np.mgrid[-1:1:480j, -1:1:270j].astype("f")
    q = np.exp(-(0.74 * x * x + 1.96 * (y + 0.056) ** 2))
    fog = cv2.resize(
        rng.uniform(-0.048, 0.048, (28, 20)).astype("f"), (270, 480), interpolation=cv2.INTER_CUBIC
    )
    q *= 1 + fog
    bg = np.stack([19 + q * 36, 5 + q * 26, 18 + q * 103], axis=2)
    dust = rng.random((60, 4))
    ff = [
        "ffmpeg",
        "-nostdin",
        "-v",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pixel_format",
        "bgr24",
        "-video_size",
        "1080x1920",
        "-framerate",
        "30",
        "-i",
        "-",
        "-vf",
        "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "11",
        "-colorspace",
        "bt709",
        "-color_trc",
        "bt709",
        "-color_primaries",
        "bt709",
        "-an",
        str(output),
    ]
    with subprocess.Popen(ff, stdin=subprocess.PIPE) as pipe:
        try:
            for i in range(n):
                img = cv2.imread(str(path / ("f_%05d.png" % i)), -1)
                assert img.shape == (1920, 1080, 4) and img.dtype == np.uint8
                m = np.zeros((480, 270), "f")
                for ax, ay, rad, phase in dust:
                    cv2.circle(
                        m,
                        (
                            round(270 * ax + 7 * np.sin(i / 65 + phase * 10)),
                            round((490 * ay - i * (0.09 + 0.29 * rad)) % 490 - 5),
                        ),
                        1 + int(rad**4 * 3),
                        float(11 + 24 * rad),
                        -1,
                    )
                mist = cv2.GaussianBlur(m, (0, 0), 1.6)
                bgr = cv2.resize((bg + mist[:, :, None]).astype("uint8"), (1080, 1920))
                if img[:, :, 3].min() == 255:
                    full = img[:, :, :3]
                else:
                    a = cv2.cvtColor(img[:, :, 3], cv2.COLOR_GRAY2BGR)
                    full = cv2.add(
                        cv2.multiply(img[:, :, :3], a, scale=1 / 255),
                        cv2.multiply(bgr, cv2.bitwise_not(a), scale=1 / 255),
                    )
                pipe.stdin.write(full.tobytes())
        finally:
            pipe.stdin.close()
        assert pipe.wait() == 0
    info = probe(output)
    assert info["frames"] == n and not info["audio"]
    return output


def register(plan, title, file):
    # Este adaptador registra só os sete modelos 3D do projeto revisado.
    # Um upload comum nunca se torna referência para o Codex.
    token = ident("u") + ".mp4"
    source = DATA / "entradas" / token
    shutil.copy2(file, source)
    row = scenes.clips.import_media(
        scenes.LIB, scenes.PACK_TIME, "rafaela", dict(own=True, file=token, title=title)
    )
    record = scenes.clips.folder(row["id"]) / "indice.json"
    obj = json.loads(record.read_text())
    obj["collection"] = "colica-v3"
    obj["sourceShot"] = plan
    write(record, obj)
    print(plan, title, row["id"], flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--gravar", action="store_true")
    parser.add_argument("--quadros-prontos", action="store_true")
    parser.add_argument("plans", nargs="*")
    opt = parser.parse_args()
    for plan in opt.plans or PLANS:
        dur, title = PLANS[plan]
        if not opt.quadros_prontos:
            render(plan, dur)
        f = compose(plan)
        if opt.gravar:
            register(plan, title, f)
        else:
            print(plan, probe(f)["frames"])
