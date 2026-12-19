"""Inventário e integridade da instalação. Somente leitura e sem acesso às redes."""

from collections import Counter
from estudio import service as app
from estudio.db import *
import argparse, shutil


def run(integral=False):
    require((DATA / "estudio.sqlite").exists(), "Abra o Estúdio uma vez antes de conferir o acervo.")
    failures = []
    report = {}

    def inspect(name, fn, *args):
        try:
            return fn(*args)
        except Exception as ex:
            failures.append(f"{name} — {str(ex)[:190]}")

    with db() as c:
        c.execute("pragma query_only=on")
        report["integridade"] = c.execute("pragma integrity_check").fetchone()[0]
        assert report["integridade"] == "ok" and not c.all("pragma foreign_key_check")
        for name in (
            "projects",
            "editions",
            "versions",
            "scripts",
            "posts",
            "measurements",
            "signals",
            "receipts",
        ):
            report[name] = c.one(f"select count(*) n from {name}")["n"]
        report["publicacoes"] = dict(Counter(x["state"] for x in c.all("select state from posts")))
        report["por_rede"] = dict(
            Counter(x["network"] for x in c.all("select network from posts where state='published'"))
        )
        report["agendadas_por_rede"] = dict(
            Counter(x["network"] for x in c.all("select network from posts where state='scheduled'"))
        )
        report["com_medicao"] = c.one(
            "select count(distinct m.post) n from measurements m join posts p on p.id=m.post where p.state='published'"
        )["n"]
        report["por_fonte"] = dict(Counter(x["feed"] for x in c.all("select feed from signals")))
        report["recibos_pendentes"] = c.one("select count(1) n from receipts where edition is null")["n"]
        pacotes = c.config("pacotes_externos", {})
        report["pacotes_externos"] = len(pacotes)
        for checksum, entry in pacotes.items():
            path = inspect("Cópia de distribuição", local, entry["path"])
            if path and integral and hashed(path) != checksum:
                failures.append("Cópia de distribuição alterada " + checksum[:12])
        report["edicoes_sem_vinculo"] = len(app.library.changes(c))
        links = 0
        for item in app.library.catalog():
            for col in ("f", "p", "l", "c"):
                if not item.get(col):
                    continue
                links += 1
                f = app.library.catalog_file(item, col)
                if not f or not f.is_file():
                    failures.append(f"Videoteca, item {item['id']} {col}")
        report["links_locais"] = links
        report["itens_na_videoteca"] = len(app.library.catalog())
        for e in c.all("select id from editions"):
            info = inspect(e["id"], app.get, ["edition", e["id"]])
            if info and info["current"]:
                assert info["current"]["id"] == info["edition"]["current"]
        lines = 0
        checked = 0
        for v in c.all("select * from versions"):
            files = json.loads(v["files"])
            inspect(v["id"], valid_version if integral else local, v if integral else v["video"])
            for field, path in files.items():
                inspect(f"{v['id']} {field}", local, path)
            if {"timeline", "cc"} & files.keys():
                if inspect(v["id"], app.playback.timing, v):
                    lines += 1
            if json.loads(v["qa"]).get("checked"):
                checked += 1
        report.update(versoes_com_tempo=lines, versoes_conferidas=checked)
        lib = app.scenes.profile()
        for plan in lib:
            if plan.get("imported"):
                if integral:
                    inspect(plan["id"], app.scenes.clips.verified, plan["id"])
                continue
            if not (BASE / "public/planos" / (plan["id"] + ".jpg")).is_file():
                failures.append(plan["id"] + " sem imagem")
            if not (BASE / "motor/acervo" / plan["pack"] / "film.js").is_file():
                failures.append(plan["id"] + " sem módulo")
        report["planos"] = len(lib)
        report["nativos"] = sum(not x.get("imported") for x in lib)
        report["amostras"] = app.playback.examples()
        for slug in report["amostras"]:
            file = inspect(slug, app.playback.sample, slug)
            if file:
                inspect(slug, probe, file)
        if integral:
            archive = DATA / "historico"
            count = 0
            total = 0
            for file in archive.glob("*/*/*/**/*"):
                if file.is_symlink():
                    failures.append("Atalho indevido no histórico " + file.name)
                    continue
                if not file.is_file() or file.name == ".DS_Store":
                    continue
                checksum = file.relative_to(archive).parts[1]
                if inspect("Histórico " + checksum[:12], hashed, file) != checksum:
                    failures.append("Conteúdo divergente no histórico " + checksum[:12])
                count += 1
                total += file.stat().st_size
            report["arquivos_historicos"] = count
            report["bytes_logicos_historico"] = total
            manifest = DATA / "exemplos/assinaturas.json"
            if manifest.is_file():
                for slug, checksum in json.loads(manifest.read_text()).items():
                    if slug not in report["amostras"] or hashed(app.playback.sample(slug)) != checksum:
                        failures.append("Demonstração ausente ou alterada " + slug)
        for command in ("ffmpeg", "ffprobe", "xcrun"):
            if not shutil.which(command):
                failures.append(command + " indisponível")
        for path in (
            "public/index.html",
            "public/app.js",
            "public/app.css",
            "motor/screen.html",
            "../Estudio.command",
        ):
            if not (BASE / path).is_file():
                failures.append(path)
        report["falhas"] = failures
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--integral", action="store_true", help="Reler e comparar as assinaturas dos vídeos e anexos."
    )
    r = run(parser.parse_args().integral)
    print(json.dumps(r, indent=2, ensure_ascii=False))
    if r["falhas"]:
        sys.exit(1)
