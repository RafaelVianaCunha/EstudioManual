"""Tempos de revisão derivados da versão em tela. Não consulta o rascunho atual."""

from .common import DATA, local, read, require, Problem
import json, math, re

EXAMPLES = ("bexiga", "mpox-curta", "mpox-completa", "mpox-final")


def sample(slug):
    require(slug in EXAMPLES, "Escolha uma das demonstrações do Estúdio.")
    p = local("$/exemplos/" + slug + ".mp4", False)
    require(p.is_file(), "O vídeo de demonstração não está nesta instalação.")
    return p


def examples():
    return [x for x in EXAMPLES if (DATA / "exemplos" / (x + ".mp4")).is_file()]


def from_srt(raw):
    # Aceita vírgula e ponto nos milissegundos. Nunca converte a legenda em HTML.
    pattern = r"(\d{1,3}):([0-5]\d):([0-5]\d)[,.](\d{1,3})"

    def seconds(h, m, s, ms):
        return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) * 10 ** -len(ms)

    for part in re.split(r"\n\s*\n", raw.replace("\r", "").strip()):
        m = re.search(pattern + r"[ \t]*-->[ \t]*" + pattern + r"[^\n]*\n", part)
        if m:
            g = m.groups()
            text = re.sub("<[^>]{1,100}>", "", part[m.end() :])
            yield dict(start=seconds(*g[:4]), end=seconds(*g[4:]), text=text)


def timing(v):
    files = json.loads(v["files"])
    dur = float(json.loads(v["meta"])["duration"])
    for name in ("timeline", "cc"):
        if not files.get(name):
            continue
        try:
            raw = read(local(files[name]), 3_000_000)
            if name == "timeline":
                track = json.loads(raw)
                rows = track.get("lines", [])
                estimated = bool(track.get("estimated"))
            else:
                rows = from_srt(raw)
                estimated = False
            lines = []
            for r in rows:
                a = float(r["start"])
                b = float(r["end"])
                text = " ".join(str(r.get("text") or "").split())
                if not (math.isfinite(a) and math.isfinite(b) and 0 <= a < dur and b > a and text):
                    continue
                lines.append(dict(start=round(a, 4), end=round(min(b, dur), 4), text=text[:700]))
            if lines:
                lines.sort(key=lambda r: r["start"])
                return dict(source=name, estimated=estimated, lines=lines[:5000])
        except (ValueError, TypeError, AttributeError, KeyError, OSError, Problem):
            continue
    raise Problem("Esta versão não tem falas ou legendas com tempos legíveis.")
