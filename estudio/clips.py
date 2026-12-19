"""Planos trazidos de uma renderização própria. Vídeo sem som, índice imutável e seleção por perfil."""

import base64, tempfile, shutil, threading
from .common import *

ROOT = DATA / "planos"
ID = r"clipe-[a-f0-9]{32}"
LOCK = threading.RLock()


def folder(sid):
    require(isinstance(sid, str) and re.fullmatch(ID, sid), "Identificador de plano inválido.")
    p = ROOT / sid
    require(ROOT.resolve().parent == DATA and not p.is_symlink(), "Confira a pasta de planos.")
    return p


def metadata(sid):
    p = folder(sid)
    record = json.loads((p / "indice.json").read_text())
    require(record["id"] == sid and record.get("account") in ACCOUNTS, "Índice de plano inválido.")
    require(re.fullmatch("[a-f0-9]{64}", record["hash"]), "Assinatura de plano inválida.")
    require(sid == "clipe-" + digest([record["account"], record["original"]])[:32], "A pasta do plano mudou.")
    meta = record["meta"]
    title = clean(record["title"], 135, "nome do plano", 2)
    require(
        meta["fps"] == 30 and meta["frames"] >= 6 and not meta["audio"], "Reconverta o plano antes de usar."
    )
    for name in ("Plano.mp4", "Quadro.jpg"):
        require((p / name).is_file() and not (p / name).is_symlink(), "O plano importado foi movido.")
    sec = round(meta["frames"] / 30, 4)
    curated = (
        record.get("collection") == "colica-v3"
        and record["account"] == "rafaela"
        and record.get("sourceShot") in ("s01", "s02", "s03", "s05", "s06", "s08", "s12")
    )
    return dict(
        id=sid,
        pack=sid,
        name=title,
        group="Útero e intestino" if curated else "Meus planos",
        curated=curated,
        start=0,
        end=sec,
        seconds=sec,
        account=record["account"],
        width=meta["width"],
        height=meta["height"],
        wide=meta["width"] > meta["height"],
        fps=30,
        imported=True,
        credit="",
    )


def register(lib, times, sid):
    row = metadata(sid)
    with LOCK:
        times[sid] = row["seconds"]
        lib[sid] = row
    return row


def load(lib, times):
    if not ROOT.is_dir():
        return
    for p in sorted(ROOT.glob("clipe-*/indice.json")):
        try:
            register(lib, times, p.parent.name)
        except (Problem, OSError, ValueError, KeyError, TypeError):
            print("Plano local incompleto. Confira a pasta de planos no Estúdio.", file=sys.stderr)


def file_for(sid, name):
    require(name in ("Plano.mp4", "Quadro.jpg"), "Selecione um arquivo do plano.")
    metadata(sid)
    return folder(sid) / name


def verified(sid):
    file = file_for(sid, "Plano.mp4")
    require(
        hashed(file) == json.loads((file.parent / "indice.json").read_text())["hash"],
        "O vídeo do plano foi alterado. Importe uma nova cópia antes de gerar.",
    )
    return file


def import_media(lib, times, account, request):
    require(account in ACCOUNTS, "Falta o perfil do vídeo.")
    require(request.get("own") is True, "Use somente imagens próprias ou autorizadas para este vídeo.")
    title = clean(request.get("title"), 135, "nome da cena", 2)
    name = request.get("file", "")
    require(
        isinstance(name, str) and re.fullmatch(r"u_[a-f0-9]{16}\.(mp4|mov|m4v)", name),
        "Escolha um vídeo de cena.",
    )
    src = DATA / "entradas" / name
    require(
        src.resolve().parent == DATA / "entradas" and src.is_file() and not src.is_symlink(),
        "Escolha o arquivo novamente.",
    )
    meta = probe(src)
    require(
        0.2 <= meta["duration"] <= 1500 and min(meta["width"], meta["height"]) >= 180,
        "O plano precisa de 0,2 s a 25 min e pelo menos 180 pixels no lado menor.",
    )
    original = hashed(src)
    sid = "clipe-" + digest([account, original])[:32]
    path = folder(sid)
    if path.is_dir():
        verified(sid)
        row = register(lib, times, sid)
        src.unlink(missing_ok=True)
        return row
    ROOT.mkdir(parents=True, exist_ok=True)
    require(shutil.disk_usage(ROOT).free > 500 * 1024**2, "Libere espaço para converter o plano.")
    with tempfile.TemporaryDirectory(prefix=".preparando-", dir=ROOT) as tmp:
        d = Path(tmp)
        dest = d / "Plano.mp4"
        ff = [
            "ffmpeg",
            "-hide_banner",
            "-v",
            "error",
            "-nostdin",
            "-xerror",
            "-y",
            "-protocol_whitelist",
            "file,pipe",
        ]
        filt = "fps=30,scale=w='min(1920,iw)':h='min(1920,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1"
        result = subprocess.run(
            ff
            + [
                "-i",
                str(src),
                "-map",
                "0:v:0",
                "-an",
                "-sn",
                "-dn",
                "-map_metadata",
                "-1",
                "-map_chapters",
                "-1",
                "-vf",
                filt,
                "-pix_fmt",
                "yuv420p",
                "-c:v",
                "libx264",
                "-preset",
                "veryfast",
                "-crf",
                "12",
                "-g",
                "30",
                "-movflags",
                "+faststart",
                str(dest),
            ],
            timeout=1200,
            capture_output=True,
        )
        require(result.returncode == 0, "Não consegui converter o plano. Exporte em MP4 ou MOV.")
        real = probe(dest)
        require(
            abs(meta["duration"] - real["duration"]) < 0.35 and real["frames"] >= 6,
            "O plano parece incompleto. Confira a duração.",
        )
        r = subprocess.run(
            ff
            + [
                "-ss",
                str(real["duration"] * 0.39),
                "-i",
                str(dest),
                "-frames:v",
                "1",
                "-vf",
                "scale=360:-2",
                "-q:v",
                "2",
                str(d / "Quadro.jpg"),
            ],
            timeout=45,
            capture_output=True,
        )
        require(not r.returncode and (d / "Quadro.jpg").is_file(), "Não consegui ler a imagem do plano.")
        write(
            d / "indice.json",
            dict(
                id=sid,
                account=account,
                original=original,
                hash=hashed(dest),
                meta=real,
                title=title,
                created=now(),
            ),
        )
        with LOCK:
            if not path.exists():
                d.rename(path)
    row = register(lib, times, sid)
    src.unlink(missing_ok=True)
    return row


class Reader:
    """Leitura pelo índice do quadro. Não depende de play, do áudio nem da velocidade do navegador."""

    def __init__(self, sid):
        import cv2

        self.sid = sid
        self.info = metadata(sid)
        self.cap = cv2.VideoCapture(str(verified(sid)), cv2.CAP_FFMPEG)
        require(self.cap.isOpened(), "Não consegui abrir o plano importado.")
        self.limit = round(self.info["seconds"] * 30) - 1
        self.index = -1
        self.last = None

    def close(self):
        self.cap.release()

    def frame(self, t, width, height):
        import cv2

        wanted = max(0, min(self.limit, int(t * 30 + 1e-4)))
        if wanted != self.index:
            if wanted < self.index or wanted > self.index + 12:
                require(self.cap.set(cv2.CAP_PROP_POS_FRAMES, wanted), "Falha ao posicionar o vídeo importado.")
                self.index = wanted - 1
            while self.index < wanted:
                require(self.cap.grab(), "Falhou a leitura de um quadro do plano.")
                self.index += 1
            valid, img = self.cap.retrieve()
            require(valid and img is not None, "Não consegui decodificar o quadro do plano.")
            size = max(img.shape[:2])
            scale = min(1, max(width, height) / size)
            if scale < 1:
                img = cv2.resize(img, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
            ok, data = cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 97])
            require(ok, "O quadro do plano está danificado.")
            self.last = base64.b64encode(data).decode("ascii")
        return self.last
