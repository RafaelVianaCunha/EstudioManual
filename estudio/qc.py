"""Triagem local. Os alertas têm tempo e localização. A revisão humana permanece separada."""

import cv2, numpy as np, math
from .common import *


def slice_video(video, start, duration, out):
    r = subprocess.run(
        [
            "ffmpeg",
            "-nostdin",
            "-y",
            "-v",
            "error",
            "-ss",
            str(max(start, 0)),
            "-i",
            str(video),
            "-t",
            str(duration),
            "-vf",
            "scale='min(540,iw)':-2",
            "-c:v",
            "libx264",
            "-crf",
            "19",
            "-preset",
            "veryfast",
            "-c:a",
            "aac",
            "-movflags",
            "+faststart",
            str(out),
        ],
        capture_output=True,
        timeout=65,
    )
    return r.returncode == 0


def audio_levels(video):
    r = subprocess.run(
        [
            "ffmpeg",
            "-nostdin",
            "-v",
            "info",
            "-nostats",
            "-i",
            str(video),
            "-vn",
            "-af",
            "silencedetect=noise=-49dB:d=1.2,loudnorm=I=-15:TP=-1.8:LRA=8:print_format=json",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        timeout=300,
    )
    if r.returncode or "{" not in r.stderr:
        return {}
    try:
        result = json.JSONDecoder().raw_decode(r.stderr[r.stderr.rfind("{") :])[0]
        lu = float(result["input_i"])
        peak = float(result["input_tp"])
        if not math.isfinite(lu) or not math.isfinite(peak):
            return {}
        return dict(
            lufs=lu,
            peak=peak,
            silence=[round(float(s), 2) for s in re.findall(r"silence_start: ([0-9.]+)", r.stderr)],
        )
    except Exception:
        return {}


def edge(x):
    # Uma tira azul esverdeada que atravessa a altura de um corte quente é suspeita.
    # Não acusa o fundo azul intencional de uma cena inteira.
    p = x[:, : max(2, x.shape[1] // 45), :].astype("int16")
    b, g, r = np.moveaxis(p, 2, 0)
    if np.mean((b > r + 29) & (g > r + 20) & (b < 155) & (g < 150)) < 0.91:
        return False
    if np.mean(p.std(axis=(0, 1))) > 19:
        return False
    near = x[:, x.shape[1] // 9 : x.shape[1] // 3, :].astype("int16")
    return bool(np.mean(near[:, :, 2] - near[:, :, 0] > 54) > 0.54)


def runs(flags, fps, minimum):
    if not flags:
        return []
    cuts = np.flatnonzero(np.diff(np.r_[0, np.array(flags, dtype="int8"), 0])).reshape(-1, 2)
    return [[round(a / fps, 3), round(b / fps, 3)] for a, b in cuts if (b - a) / fps >= minimum]


def inspect(video, folder, cover=None, tm=None, final=False, wide=False, emit=lambda *a: None):
    folder.mkdir(parents=True, exist_ok=True)
    m = probe(video)
    levels = audio_levels(video)
    fps = m["fps"]
    require(fps > 0, "Taxa de quadros ilegível.")
    width, height = (192, 108) if wide else (108, 192)
    duration = m["duration"]
    issues = []

    def issue(label, start=None, end=None, level="review"):
        issues.append(dict(label=label, at=start, end=end, level=level))

    if final and ((m["width"], m["height"]) != ((1920, 1080) if wide else (1080, 1920))):
        issue("Dimensões diferentes do Full HD previsto.", level="block")
    if abs(fps - 30) > 0.02:
        issue("Taxa diferente de 30 fps.", level="block" if final else "review")
    if m["codec"] != "h264" or m["audio"] != "aac":
        issue("Confira os codecs H.264 e AAC.", level="block")
    if m["sampleRate"] != 48000 or m["channels"] != 2:
        issue("Confira o áudio em estéreo a 48 kHz.", level="block" if final else "review")
    if m["colors"] != "bt709" and final:
        issue("Confira o espaço de cor BT.709.")
    if not levels:
        issue("Sem áudio mensurável.", level="block")
    else:
        if abs(levels["lufs"] + 15) > 1:
            issue("Volume integrado fora da faixa de −16 a −14 LUFS.")
        if levels["peak"] > -1.0:
            issue("Pico de áudio acima de −1 dBTP.")
        for x in levels["silence"][:10]:
            issue("Confira esta pausa de áudio.", x)
    if m["audioDuration"] and abs(duration - m["audioDuration"]) > 0.1:
        issue("Durações do vídeo e do áudio divergentes.", level="block")
    if tm:
        if m["frames"] and abs(tm["nframes"] - m["frames"]) > 1:
            issue("O total de quadros mudou em relação à montagem.", level="block")
        if tm.get("estimated"):
            issue("Confira a divisão das falas. Os tempos foram estimados pela energia da voz.")
        if any(c["end"] > duration + 0.04 or c["end"] <= c["start"] for c in tm.get("cues", [])):
            issue("Há legendas fora do tempo.", level="block")
    times = sorted(
        set(
            min(int(max(duration - 0.07, 0) * fps), round(v * fps))
            for v in [0, 0.34, 1, 1.65, 2.33, 3.5, 5, 9, 12, *np.linspace(0, duration, 17)]
        )
    )
    cap = cv2.imread(str(cover)) if cover and cover.exists() else None
    if cap is None:
        issue("Falta a capa separada.", level="block" if final else "review")
    else:
        if (cap.shape[1] > cap.shape[0]) != wide:
            issue("Capa e vídeo têm orientações diferentes.", level="block")
        cap = cv2.resize(cap, (width, height), interpolation=cv2.INTER_AREA)
    p = subprocess.Popen(
        [
            "ffmpeg",
            "-v",
            "error",
            "-xerror",
            "-nostdin",
            "-i",
            str(video),
            "-an",
            "-vf",
            f"scale={width}:{height}:flags=area",
            "-fps_mode",
            "passthrough",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "bgr24",
            "-",
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
    )
    prior = None
    f = 0
    still = []
    blue = []
    black = []
    samples = []
    matches = []
    cuts = []
    try:
        while True:
            raw = p.stdout.read(width * height * 3)
            if not raw:
                break
            require(len(raw) == width * height * 3, "O arquivo terminou no meio de um quadro.")
            x = np.frombuffer(raw, dtype=np.uint8).reshape((height, width, 3))
            t = f / fps
            lum = cv2.cvtColor(x, cv2.COLOR_BGR2GRAY)
            black.append(cv2.mean(lum)[0] < 6)
            if f % 3 == 0:
                blue.append(edge(x))
            if cap is not None and (t < 3 or t > duration - 0.55):
                if np.mean(cv2.absdiff(x, cap)) < 4.3:
                    matches.append(round(t, 3))
            if prior is not None:
                delta = cv2.mean(cv2.absdiff(prior, lum))[0]
                if delta > 27:
                    cuts.append(round(t, 3))
                still.append(delta < 0.085)
            if f in times:
                samples.append((t, x.copy()))
            if f % 300 == 0:
                emit(
                    min(98, 86 + round(11 * t / duration)),
                    "Conferindo a imagem em " + str(round(t, 1)).replace(".", ",") + " s",
                )
            prior = lum
            f += 1
        require(p.wait(timeout=25) == 0 and f > 0, "Falha ao decodificar o vídeo inteiro. Verifique o MP4.")
    finally:
        if p.poll() is None:
            p.kill()
            p.wait()
        p.stdout.close()
    if m["frames"] and m["frames"] != f:
        issue("O contêiner e o vídeo têm quantidades diferentes de quadros.", level="block")
    if abs(f / fps - duration) > 0.061:
        issue("Duração irregular. Confira a cadência de reprodução.")
    for a, b in runs(still, fps, 0.285)[:14]:
        issue("Pouco ou nenhum movimento por " + str(round(b - a, 2)).replace(".", ",") + " s.", a, b)
    for a, b in runs(blue, fps / 3, 0.2)[:8]:
        issue("Faixa azul contínua na borda esquerda. Confira se falta parte do cenário.", a, b)
    for a, b in runs(black, fps, 0.098)[:8]:
        issue("Quadros escuros.", a, b)
    if any(t < 2.5 for t in matches):
        issue("A capa parece estar na abertura.", min(matches), level="block")
    if any(t > duration - 0.5 for t in matches):
        issue("A capa aparece no final do arquivo mestre. Use uma cópia para distribuição.", matches[-1])
    tiles = []
    for t, x in samples:
        y = cv2.copyMakeBorder(x, 0, 22, 0, 0, cv2.BORDER_CONSTANT, value=(38, 24, 23))
        cv2.putText(
            y, f"{t:.2f} s", (5, height + 15), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (249, 250, 250), 1, cv2.LINE_AA
        )
        tiles.append(y)
    per = 5 if wide else 7
    while len(tiles) % per:
        tiles.append(np.full_like(tiles[0], 26))
    sheet = np.vstack([np.hstack(tiles[i : i + per]) for i in range(0, len(tiles), per)])
    cv2.imwrite(str(folder / "resumo.jpg"), sheet)
    slice_video(video, 0, min(4.5, duration), folder / "abertura.mp4")
    if duration > 6:
        r = subprocess.run(
            [
                "ffmpeg",
                "-loglevel",
                "error",
                "-nostdin",
                "-y",
                "-ss",
                str(duration - 2),
                "-i",
                str(video),
                "-t",
                "2",
                "-i",
                str(video),
                "-filter_complex",
                "[0:v]setpts=PTS-STARTPTS[v0];[1:v]setpts=PTS-STARTPTS[v1];[0:a]asetpts=PTS-STARTPTS[a0];[1:a]asetpts=PTS-STARTPTS[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a];[v]scale='min(540,iw)':-2[s]",
                "-map",
                "[s]",
                "-map",
                "[a]",
                "-c:v",
                "libx264",
                "-preset",
                "veryfast",
                "-crf",
                "20",
                "-c:a",
                "aac",
                str(folder / "loop.mp4"),
            ],
            capture_output=True,
            timeout=65,
        )
        if r.returncode:
            issue("Confira a emenda do fim com o início no arquivo principal.")
    return dict(
        checked=now(),
        meta=m,
        levels=levels,
        issues=issues,
        frames=f,
        cuts=cuts[:180],
        similarFrames=sum(still),
        coverMatches=matches,
        blocked=any(x["level"] == "block" for x in issues),
        sampleTimes=[round(x[0], 2) for x in samples],
        hash=hashed(video),
    )
