"""Preserva por conteúdo os insumos da videoteca que outros editores podem substituir."""

import json, re, shutil, subprocess, sys
from .db import DATA, VIDEOS, cached_meta, local, relative, hashed, require, ident, dump

WATCH = {"caption", "instagram", "tiktok", "youtube", "cc", "cover", "dist", "script", "timeline"}
COPY_ONLY = {"project", "thumb", "status"}
TEXTS = {"caption", "instagram", "tiktok", "youtube"}


def target(path, h, master=False):
    require(re.fullmatch("[0-9a-f]{64}", h), "Assinatura do arquivo inválida.")
    root = DATA / "historico" / h[:2] / h
    dest = root / ("videos" if master else "anexos")
    dest = dest / (path.relative_to(VIDEOS) if master and path.is_relative_to(VIDEOS) else path.name)
    require(dest.resolve().is_relative_to((DATA / "historico").resolve()), "Pasta de histórico inválida.")
    return dest


def freeze(c, path, h, master=False):
    # Os originais nunca são movidos ou ligados por hard link. No APFS a cópia
    # compartilhada é independente de gravações posteriores no caminho antigo.
    dest = target(path, h, master)
    if dest.is_file():
        require(cached_meta(c, dest)[0] == h, "Uma cópia no histórico mudou. Confira o backup.")
        return dest
    require(
        path.is_file() and cached_meta(c, path)[0] == h,
        "Um original mudou antes da cópia. Restaure a versão anterior do backup.",
    )
    dest.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    tmp = dest.with_name(ident("copia") + dest.suffix)
    try:
        if sys.platform == "darwin" and path.stat().st_size > 65536:
            subprocess.run(["/bin/cp", "-c", str(path), str(tmp)], capture_output=True, timeout=120)
        if not tmp.is_file():
            require(
                shutil.disk_usage(DATA).free > path.stat().st_size + 400_000_000,
                "Libere espaço para o histórico da videoteca.",
            )
            shutil.copyfile(path, tmp)
        require(hashed(tmp) == h, "O conteúdo mudou durante a importação. Atualize o acervo novamente.")
        tmp.chmod(0o600)
        tmp.replace(dest)
    finally:
        tmp.unlink(missing_ok=True)
    return dest


def prior(c, eid, file, h):
    previous = None
    for row in c.all(
        """select * from versions where edition=? and video=?
            and origin in ('Videoteca','Projeto original') order by seq desc""",
        eid,
        relative(file),
    ):
        if row["hash"] != h:
            # A entrega foi substituída no mesmo caminho. Redirecione as versões
            # antigas à mídia congelada sem mudar o conteúdo aprovado.
            copy = freeze(c, file, row["hash"], True)
            c.set("versions", row["id"], video=relative(copy))
        elif not previous:
            previous = row
    freeze(c, file, h, True)
    return previous


def moved_files(c):
    """O usuário pode mover o original junto com a próxima entrega da galeria."""
    for row in c.all("""SELECT id,edition,video,hash FROM versions WHERE video NOT LIKE '$/%'
            AND origin IN ('Videoteca','Projeto original')"""):
        path = local(row["video"], False)
        if not path.is_file() and target(path, row["hash"], True).is_file():
            copy = freeze(c, path, row["hash"], True)
            c.set("versions", row["id"], video=relative(copy))
            c.event(
                row["edition"],
                "Videoteca",
                "Original movido. A versão segue disponível na cópia verificada do histórico.",
            )


def snapshot(c, files):
    return {
        k: freeze(c, path, cached_meta(c, path)[0]) if k in WATCH | COPY_ONLY else path
        for k, path in files.items()
    }


def update(c, old, files):
    """A primeira leitura também migra os anexos de instalações anteriores."""
    state = json.loads(old["files"])
    before = json.loads(old["checksums"])
    diff = []
    for k in WATCH | COPY_ONLY:
        h = None
        if k in state:
            prev = local(state[k], False)
            h = before.get(k) or cached_meta(c, prev)[0]
            if not prev.is_relative_to(DATA / "historico"):
                state[k] = relative(freeze(c, prev, h))
        if k in WATCH and h != (cached_meta(c, files[k])[0] if k in files else None):
            diff.append(k)
    if state != json.loads(old["files"]):
        c.set("versions", old["id"], files=dump(state))
    return sorted(diff)


def inherit_checks(c, old, newid, diff):
    if not old or not set(diff) <= TEXTS:
        return
    q = json.loads(old["qa"])
    if not q.get("checked") or q.get("hash") != old["hash"]:
        return
    # O mestre, a capa e o áudio continuam idênticos. Somente a triagem
    # técnica se aplica ao novo conjunto. Uma decisão humana nunca é copiada.
    files = json.loads(c.get("versions", newid)["files"])
    for k, v in json.loads(old["files"]).items():
        if k in ("sheet", "start", "loop", "qa") or k.startswith("qc_"):
            files[k] = v
    c.set("versions", newid, qa=old["qa"], files=dump(files))
