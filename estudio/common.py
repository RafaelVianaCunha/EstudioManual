"""Arquivos, relógio e limites comuns. O servidor nunca aceita um caminho livre."""

from pathlib import Path
import json, hashlib, os, datetime as dt, urllib.parse as url, re, unicodedata, secrets, sys, subprocess
from zoneinfo import ZoneInfo

BASE = Path(__file__).resolve().parents[1]
VIDEOS = BASE.parent
PROJECTS = VIDEOS / "CorpoOculto-Blender/Estudio/Projetos"
GALERIA = VIDEOS / "Galeria"
RECORDER = VIDEOS / "EstudioVoz"
DATA = Path(os.environ.get("ESTUDIO_DATA", BASE / "dados")).expanduser().resolve()
PROD = DATA == (BASE / "dados").resolve()
FORTALEZA = ZoneInfo("America/Fortaleza")
ACCOUNTS = {"manual": "@manualdeserhumano", "rafaela": "@drarafaelatinoco"}
NETWORKS = ("instagram", "tiktok", "youtube")
FIRST = "Siga @manualdeserhumano"
MEDIA_TYPES = {
    ".mp4",
    " .m4v".strip(),
    ".mov",
    ".wav",
    ".mp3",
    ".m4a",
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".srt",
    ".vtt",
    ".txt",
    ".md",
    ".json",
}
sys.path.insert(0, str(GALERIA))
if sys.version_info[:2] == (3, 9):
    # Somente o ambiente legado usa o Pillow compilado para Python 3.9.
    sys.path.insert(0, str(BASE / "vendor"))


class Problem(Exception):
    """Erro com explicação segura para quem usa a interface."""


def require(cond, explanation):
    if not cond:
        raise Problem(explanation)


def now():
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def stamp(date):
    return date.astimezone(dt.timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def date(value):
    try:
        d = dt.datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        if not d.tzinfo:
            d = d.replace(tzinfo=FORTALEZA)
        return d.astimezone(dt.timezone.utc)
    except (ValueError, OverflowError):
        raise Problem("Confira a data e o horário de Fortaleza.")


def ident(tag):
    return tag + "_" + secrets.token_hex(8)


def dump(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":"), sort_keys=True, allow_nan=False)


def digest(obj):
    return hashlib.sha256(dump(obj).encode()).hexdigest()


def hashed(p):
    h = hashlib.sha256()
    with Path(p).open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def write(p, txt):
    p = Path(p)
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_name("." + p.name + "." + ident("tmp"))
    if isinstance(txt, bytes):
        tmp.write_bytes(txt)
    else:
        tmp.write_text(
            txt if isinstance(txt, str) else json.dumps(txt, ensure_ascii=False, indent=2), encoding="utf8"
        )
    tmp.replace(p)


def relative(p):
    if not p:
        return ""
    p = Path(p).resolve()
    if p.is_relative_to(DATA):
        return "$/" + p.relative_to(DATA).as_posix()
    require(p.is_relative_to(VIDEOS), "O arquivo deve ficar dentro da pasta Videos.")
    return p.relative_to(VIDEOS).as_posix()


def local(value, needed=True):
    require(isinstance(value, str) and value and "\x00" not in value, "Arquivo não informado.")
    root = DATA if value.startswith("$/") else VIDEOS
    p = (root / (value[2:] if value.startswith("$/") else value)).resolve()
    require(p.is_relative_to(root) and p.suffix.lower() in MEDIA_TYPES, "Caminho fora do acervo.")
    if needed:
        require(p.is_file(), "O arquivo saiu do lugar. Confira a pasta e atualize o acervo.")
    return p


def read(p, limit=35000):
    if not p or not p.is_file():
        return ""
    with p.open(encoding="utf-8-sig", errors="replace") as f:
        return f.read(limit).strip()


def clean(s, limit=1200, label="texto", minimum=0):
    require(isinstance(s, str), "Confira o campo de " + label + ".")
    t = s.replace("\r\n", "\n").replace("\x00", "").strip()
    require(minimum <= len(t) <= limit, f"Confira {label}. Use entre {minimum} e {limit} caracteres.")
    return t


def number(v, lo, hi, label="valor"):
    try:
        x = float(v)
    except (ValueError, TypeError):
        raise Problem("Confira o campo " + label + ".")
    require(lo <= x <= hi, f"{label.capitalize()} deve ficar entre {lo} e {hi}.")
    return x


def key(s):
    return re.sub(
        "[^a-z0-9]+", " ", unicodedata.normalize("NFKD", str(s)).encode("ascii", "ignore").decode().lower()
    ).strip()


def hyperlink(s, optional=True):
    s = clean(s, 3000, "link")
    if not s and optional:
        return ""
    try:
        o = url.urlsplit(s)
        require(
            o.scheme == "https"
            and o.hostname
            and "." in o.hostname
            and not o.username
            and not o.password
            and not re.search(r"\s", s),
            "Use um link https válido.",
        )
    except ValueError:
        raise Problem("Confira o link.")
    return s


def probe(p):
    try:
        d = json.loads(
            subprocess.check_output(
                [
                    "ffprobe",
                    "-v",
                    "error",
                    "-show_entries",
                    "format=duration:stream=codec_type,codec_name,width,height,nb_frames,sample_rate,channels,avg_frame_rate,duration,color_space,pix_fmt",
                    "-of",
                    "json",
                    str(p),
                ],
                stderr=subprocess.DEVNULL,
                timeout=35,
            )
        )
        v = next(x for x in d["streams"] if x["codec_type"] == "video")
        a = next((x for x in d["streams"] if x["codec_type"] == "audio"), {})
        x, y = map(int, v["avg_frame_rate"].split("/"))
        return dict(
            width=v["width"],
            height=v["height"],
            duration=round(float(v.get("duration") or d["format"]["duration"]), 4),
            frames=int(v.get("nb_frames") or 0),
            fps=round(x / (y or 1), 4),
            codec=v["codec_name"],
            audio=a.get("codec_name", ""),
            sampleRate=int(a.get("sample_rate", 0)),
            channels=a.get("channels", 0),
            audioDuration=float(a.get("duration", 0)),
            colors=v.get("color_space", ""),
            pix=v.get("pix_fmt", ""),
        )
    except Exception:
        raise Problem("Não consegui ler a duração e as faixas do arquivo " + p.name + ".")


def path_for_codex():
    import shutil

    return (
        shutil.which("codex")
        or "/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex"
    )
