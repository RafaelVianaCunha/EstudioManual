"""A tomada é local. O MOV já tem a voz, o WAV equivalente nunca entra em duplicidade."""

import functools, cv2, numpy as np, bisect
from .db import *
from . import sound


def call(*args):
    p = subprocess.run(
        [str(RECORDER / "voz"), *map(str, args)], cwd=RECORDER, capture_output=True, text=True, timeout=100
    )
    require(not p.returncode, "Voz em Cena • " + (p.stderr or p.stdout or "Confira o projeto.")[:350])
    return json.loads(p.stdout) if args[0] != "abrir" else {"message": "Voz em Cena aberto."}


def latest(e):
    require(e["account"] == "rafaela" and e["recorder"], "Cadastre a guia do Voz em Cena primeiro.")
    obj = call("ultima", e["recorder"])
    p = Path(obj["tomada"]).resolve()
    require(
        p.is_relative_to((RECORDER / "Gravacoes").resolve()) and p.suffix.lower() in (".mov", ".wav"),
        "Tomada fora do projeto.",
    )
    marks = Path(obj["sincronia"]) if obj.get("sincronia") else None
    events = json.loads(read(marks)) if marks and marks.exists() else []
    start = next((m["segundoVoz"] for m in events if m.get("evento") == "animação"), 0)
    length = float(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-of", "csv=p=0", "-show_entries", "format=duration", str(p)]
        )
    )
    return dict(
        path=relative(p),
        name=p.name,
        mov=p.suffix.lower() == ".mov",
        marks=relative(marks) if marks and marks.is_file() else "",
        offset=round(start, 3),
        duration=length,
        until=min(round(length, 3), round(start + obj["segundos"], 3)),
        guide=obj["id"],
        note="Confira o primeiro e o último som. Os tempos do teleprompter são uma guia para a montagem.",
    )


def guide(e, v):
    require(
        e["account"] == "rafaela" and v["kind"] == "full" and v["origin"] == "Estúdio",
        "Use uma prévia completa criada no Estúdio para preparar a gravação.",
    )
    valid_version(v)
    files = json.loads(v["files"])
    name = "estudio-" + e["id"][2:10] + "-" + v["id"][2:9]
    args = [
        "--id",
        name,
        "--titulo",
        e["title"],
        "--video",
        str(local(files["guide"])),
        "--roteiro",
        str(local(files["timeline"])),
        "--ritmo",
        "1.0",
    ]
    if not (RECORDER / "Projetos" / name).is_dir():
        call("validar", *args)
        call("criar", *args)
    result = call("verificar", name)
    require(result["id"] == name, "O Voz em Cena devolveu outra guia.")
    with db(True) as c:
        c.touch(e["id"], recorder=name, take="")
        c.event(e["id"], "Guia", f"Guia {name} com {result['falas']} falas preparada para gravação.")
    return dict(message="Guia pronta no Voz em Cena.", id=name)


def choose(e, d):
    obj = latest(e)
    require(d.get("name") == obj["name"], "Há outra gravação mais recente. Confira a tomada.")
    p = local(obj["path"])
    obj["offset"] = number(d.get("offset", obj["offset"]), 0, obj["duration"] - 0.5, "início da tomada")
    obj["until"] = number(
        d.get("until", obj["until"]), obj["offset"] + 0.45, obj["duration"] + 0.01, "fim da tomada"
    )
    obj["hash"] = hashed(p)
    obj["light"] = bool(d.get("light", True))
    obj["center"] = number(d.get("center", 0.5), 0.15, 0.85, "centro da câmera")
    obj["traces"] = d.get("traces") or []
    require(isinstance(obj["traces"], list) and len(obj["traces"]) <= 300, "Ajustes de tempo inválidos.")
    obj["traces"] = [number(x, 0, obj["until"] - obj["offset"], "início da fala") for x in obj["traces"]]
    require(all(b > a for a, b in zip(obj["traces"], obj["traces"][1:])), "A ordem das falas é crescente.")
    return obj


def performance_audio(rows, take):
    p = local(take["path"])
    require(hashed(p) == take["hash"], "A tomada mudou. Selecione a gravação de novo.")
    pcm = sound.read_pcm(p, take["offset"], take["until"] - take["offset"])
    doc = json.loads(read(RECORDER / "Projetos" / take["guide"] / "falas.json", 100000))
    matches = [r["text"].strip() for r in rows] == [r["text"].strip() for r in doc["lines"]]
    duration = len(pcm) / sound.RATE
    if take.get("traces"):
        require(len(take["traces"]) == len(rows), "Indique um tempo para cada fala.")
        starts = take["traces"]
    elif matches:
        points = json.loads(read(local(take["marks"]), 150000)) if take.get("marks") else []
        actual = [
            (float(v["segundoGuia"]), float(v["segundoVoz"]) - take["offset"])
            for v in points
            if v.get("evento") not in ("início", "fim")
        ]
        if len(actual) > 1 and all(a[0] < b[0] and a[1] < b[1] for a, b in zip(actual, actual[1:])):
            starts = [float(np.interp(x["start"], *[list(y) for y in zip(*actual)])) for x in doc["lines"]]
            starts[0] = max(0, starts[0])
        else:
            starts = [duration * line["start"] / doc["duration"] for line in doc["lines"]]
    else:
        raise Problem("A tomada pertence a outro roteiro. Confira as falas ou indique os tempos manualmente.")
    ends = [t - 0.048 for t in starts[1:]] + [duration - 0.016]
    return pcm, starts, ends, not bool(take.get("traces"))


def vision_path():
    binary = DATA / "cache" / "recorte"
    src = BASE / "motor/recorte.swift"
    if not binary.exists() or binary.stat().st_mtime < src.stat().st_mtime:
        r = subprocess.run(
            ["xcrun", "swiftc", "-O", str(src), "-o", str(binary)], capture_output=True, timeout=150
        )
        require(r.returncode == 0, "Confira o compilador Swift para ativar o recorte no Mac.")
    return binary


class Portrait:
    def __init__(self, take, final, duration):
        w, h = (1152, 810) if final else (576, 405)
        self.w, self.h = w, h
        path = local(take["path"])
        meta = probe(path)
        self.light = take["light"]
        filt = f"fps=30,scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h}:max(0\\,min(iw-ow\\,iw*{take['center']}-ow/2)):max(0\\,(ih-oh)*0.28),format=bgra"
        self.mask = subprocess.Popen(
            [str(vision_path()), str(w), str(h)],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            bufsize=w * h * 4,
        )
        self.cam = subprocess.Popen(
            [
                "ffmpeg",
                "-v",
                "error",
                "-nostdin",
                "-ss",
                str(take["offset"]),
                "-i",
                str(path),
                "-t",
                str(duration),
                "-an",
                "-vf",
                filt,
                "-f",
                "rawvideo",
                "-",
            ],
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
        )
        self.last = None

    def close(self):
        for proc in (self.mask, self.cam):
            if proc.poll() is None:
                proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
            if proc.stdin:
                proc.stdin.close()
            proc.stdout.close()

    def frame(self):
        w, h = self.w, self.h
        raw = self.cam.stdout.read(w * h * 4)
        if not raw and self.last is not None:
            return self.last
        require(len(raw) == w * h * 4, "Confira o enquadramento da câmera e a duração da tomada.")
        self.mask.stdin.write(raw)
        self.mask.stdin.flush()
        mask = self.mask.stdout.read(w * h)
        require(len(mask) == w * h, "O recorte da câmera parou. Confira a tomada no Voz em Cena.")
        alpha = np.frombuffer(mask, np.uint8).reshape(h, w)
        size = 3 if w < 1000 else 5
        alpha = cv2.GaussianBlur(cv2.erode(alpha, np.ones((size, size), np.uint8)), (5, 5), 1.15)
        rgb = np.frombuffer(raw, np.uint8).reshape(h, w, 4)[:, :, :3].copy()
        if self.light:
            soft = cv2.bilateralFilter(rgb, 7, 24, 9)
            rgb = cv2.addWeighted(rgb, 0.77, soft, 0.23, 0)
            val = rgb.astype(np.float32)
            val = val * np.array([1.015, 1.012, 1.027], "f") + 8.5 * np.sin(np.pi * np.clip(val / 260, 0, 1))
            rgb = np.clip(val, 0, 255).astype(np.uint8)
        self.last = (rgb, alpha)
        return self.last


def speaker_layout(frame):
    """Abre espaço para a médica sem repetir a última linha da imagem."""
    h, w = frame.shape[:2]
    shift = round(0.129 * h)
    length = round(0.24 * h)
    split = h - shift - length
    out = np.empty_like(frame)
    out[:split] = frame[shift : shift + split]
    # A figura pode tocar a borda. Dissolver a parte de baixo antes de chegar ao fim do quadro.
    shade = cv2.resize(frame, (3, 5), interpolation=cv2.INTER_AREA)
    bg = cv2.resize(shade[2:], (w, h - split), interpolation=cv2.INTER_LINEAR).astype("float32")
    k = np.linspace(0, 1, h - split, dtype="f")[:, None, None]
    bg = bg * (0.50 - 0.28 * k) + np.array([10, 4, 7], "f")
    mix = np.linspace(0, 1, length, dtype="f")[:, None, None]
    mix = mix * mix * (3 - 2 * mix)
    bg[:length] = mix * bg[:length] + (1 - mix) * frame[-length:]
    out[split:] = np.clip(bg, 0, 255).astype("uint8")
    return out


def speaker_modes(rows, tm):
    # A câmera só muda na passagem entre falas, mesmo se a locução ficou mais rápida.
    out = []
    for i, line in enumerate(tm["lines"]):
        t = line["cut"]
        value = rows[i].get("presenter") if rows else None
        auto = t < 4.5 or line["stop"] > tm["duration"] - 4.4 or (t >= 10 and (t - 10) % 15 < 4)
        out.append(value == "on" if value else auto)
    return out


def photograph(frame, pixels, matte, wide):
    h, w = frame.shape[:2]
    target = int(h * (0.81 if wide else 0.455))
    size = (round(pixels.shape[1] * target / pixels.shape[0]), target)
    center = int(w * (0.778 if wide else 0.5))
    left = center - size[0] // 2
    l = max(0, left)
    r = min(w, left + size[0])
    sel = slice(l - left, r - left)
    region = frame[h - target : h, l:r]
    img = cv2.resize(pixels, size, interpolation=cv2.INTER_CUBIC)[:, sel]
    alpha = cv2.resize(matte, size, interpolation=cv2.INTER_LINEAR)[:, sel, None].astype("float32") / 255
    shade = cv2.resize(alpha, (max(2, region.shape[1] // 8), max(2, target // 8)), interpolation=cv2.INTER_AREA)
    shade = cv2.resize(cv2.GaussianBlur(shade, (11, 11), 1.9), (region.shape[1], target))[:, :, None]
    under = region * (1 - 0.23 * shade)
    img = img.astype("float32") * (0.85 + 0.15 * alpha)
    region[:] = np.clip(under + alpha * (img - under), 0, 255).astype(np.uint8)


@functools.lru_cache(maxsize=120)
def subtitle(text, w, accent, brand):
    from PIL import Image, ImageDraw, ImageFont

    size = round(w * (0.032 if brand else 0.083))
    font = ImageFont.truetype("/System/Library/Fonts/Avenir Next.ttc", size, index=8)
    stroke = max(1, round(size * 0.089))
    pad = stroke + 4
    x, y, a, b = font.getbbox(text, stroke_width=stroke)
    img = Image.new("RGBA", (a - x + 2 * pad, b - y + 2 * pad))
    rgba = (255, 255, 255, 110) if brand else (255, 210, 151, 255) if accent else (255, 249, 238, 255)
    ImageDraw.Draw(img).text(
        (pad - x, pad - y),
        text,
        font=font,
        fill=rgba,
        stroke_width=stroke,
        stroke_fill=(35, 14, 32, 100 if brand else 245),
    )
    arr = np.array(img)
    if arr.shape[1] > w * 0.84:
        arr = cv2.resize(
            arr, (round(0.84 * w), round(arr.shape[0] * w * 0.84 / arr.shape[1])), interpolation=cv2.INTER_AREA
        )
    return arr[:, :, 2::-1], arr[:, :, 3:4].astype("f") / 255


def overlay(frame, text, y, accent=False, brand=False):
    h, w = frame.shape[:2]
    rgb, alpha = subtitle(text, min(w, 1080), accent, brand)
    x = round(w * 0.052) if brand else (w - rgb.shape[1]) // 2
    top = round(h * y)
    sub = frame[top : top + rgb.shape[0], x : x + rgb.shape[1]]
    sub[:] = np.clip(sub + alpha * (rgb.astype("f") - sub), 0, 255).astype("uint8")


def compose_doctor(folder, tm, take, wide, final, rows=None):
    from .render import video_encoder

    a = cv2.VideoCapture(str(folder / "animacao.mp4"))
    path = folder / "montagem.mp4"
    w, h = int(a.get(3)), int(a.get(4))
    cam = Portrait(take, final, tm["duration"]) if take and take["mov"] else None
    proc = video_encoder(w, h, path)
    cue_at = [v["start"] for v in tm["cues"]]
    transitions = [v["cut"] for v in tm["lines"]]
    modes = speaker_modes(rows, tm)
    try:
        for f in range(tm["nframes"]):
            ok, frame = a.read()
            require(ok, "Não foi possível reproduzir a guia da médica.")
            if cam:
                rgb, mask = cam.frame()
                # A fala e a câmera seguem contínuas mesmo nos momentos em que só a animação aparece.
                t = f / 30
                if modes[max(0, bisect.bisect_right(transitions, t) - 1)]:
                    if not wide:
                        frame = speaker_layout(frame)
                    photograph(frame, rgb, mask, wide)
            overlay(frame, ACCOUNTS["rafaela"], 0.103, brand=True)
            cue = tm["cues"][max(0, bisect.bisect_right(cue_at, f / 30) - 1)]
            if not wide and cue["start"] - 0.02 <= f / 30 < cue["end"] + 0.025:
                overlay(frame, cue["text"], 0.172 if cam else 0.695, cue["accent"])
            yes, data = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 97])
            require(yes, "Erro no quadro da médica.")
            proc.stdin.write(data.tobytes())
        proc.stdin.close()
        require(proc.wait(timeout=60) == 0, "Erro ao codificar a composição da médica.")
    finally:
        if cam:
            cam.close()
        a.release()
        if proc.poll() is None:
            proc.kill()
            proc.wait()
        proc.stderr.close()
    return path
