"""Entrega local para Videos/Abrir.html. Não altera os diretórios de projetos anteriores."""

from .distribution import eligible
from .library import catalog, catalog_file
from .db import *
import fcntl


def entry(e, v, number):
    fields = json.loads(v["files"])
    meta = json.loads(v["meta"])

    def ref(x):
        p = local(x)
        require(p.is_relative_to(DATA / "producoes" / e["id"]), "O arquivo não pertence à produção.")
        return p.relative_to(VIDEOS).as_posix()

    return dict(
        id=number,
        edition=e["id"],
        vid=v["id"],
        title=e["title"],
        group="Com apresentadora" if e["account"] == "rafaela" else "Anatomia 3D",
        version="Full HD • " + ("16:9 • " if e["format"] == "horizontal" else "") + v["voice"],
        video=ref(v["video"]),
        cover=ref(fields["cover"]),
        caption=ref(fields["caption"]) if "caption" in fields else "",
        poster=ref(fields["thumb"]) if "thumb" in fields else "",
        seconds=meta["duration"],
        fps=meta["fps"],
    )


def rebuild():
    r = subprocess.run(
        [sys.executable, str(GALERIA / "gerar.py")], cwd=VIDEOS, capture_output=True, timeout=240
    )
    require(r.returncode == 0, "Não foi possível gerar a videoteca. Confira os arquivos de Galeria/gerar.py.")


def assemble(c, e, v, prior, rows):
    """Vincula uma entrega ao arquivo que ela revisa. O número isolado não confirma a origem."""
    previous = next((a for a in prior if a["edition"] == e["id"]), None)
    number = e["catalog"] or (previous["id"] if previous else max([10000] + [x["id"] for x in prior]) + 1)
    item = entry(e, v, number)
    require(
        item["caption"], "Falta o arquivo de legenda do post. Anexe a legenda antes de entrar na videoteca."
    )
    if e["catalog"]:
        row = next((a for a in rows if a["id"] == number), None)
        require(row, "A posição mudou na videoteca. Atualize o acervo antes de continuar.")
        current = catalog_file(row, "f")
        require(current and current.is_file(), "A entrega anterior saiu do lugar.")
        if previous:
            require(
                number == previous["id"] and current == VIDEOS / previous["video"],
                "A videoteca recebeu outra revisão. Confira a edição mais recente.",
            )
            if previous.get("substitui"):
                item["substitui"] = previous["substitui"]
        else:
            base = c.one(
                "select * from versions where edition=? and video=? and origin='Videoteca' order by seq desc limit 1",
                e["id"],
                relative(current),
            )
            require(
                base and base["hash"] == hashed(current),
                "A origem mudou. Atualize o acervo e confira antes de substituir a versão.",
            )
            parent = v.get("parent")
            while parent and parent != base["id"]:
                ancestor = c.get("versions", parent)
                require(ancestor["edition"] == e["id"], "Versão anterior de outra pauta.")
                parent = ancestor["parent"]
            require(
                parent == base["id"],
                "Já existe uma entrega diferente na videoteca. Confira qual revisão deve ser usada.",
            )
            item["substitui"] = row["f"]
            item["group"] = row.get("g") or item["group"]
    entries = [x for x in prior if x["edition"] != e["id"]] + [item]
    entries.sort(key=lambda x: x["id"])
    return item, entries


def register(e, v, emit):
    require(PROD, "A videoteca externa só é atualizada na base principal.")
    require(
        v and v["kind"] == "final" and v["video"].startswith("$/producoes/"),
        "Escolha um mestre aprovado do Estúdio.",
    )
    emit(7, "Conferindo a versão aprovada")
    manifest = DATA / "videoteca.json"
    with (DATA / "galeria.lock").open("a+") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        prior = json.loads(manifest.read_text()) if manifest.exists() else []
        with db() as c:
            current = c.active(e["id"], e["rev"])
            require(eligible(c, current, "youtube")["id"] == v["id"], "Selecione o mestre atual.")
            item, entries = assemble(c, e, v, prior, catalog())
        number = item["id"]
        emit(32, "Atualizando a videoteca sem mudar a ordem dos originais")
        write(manifest, entries)
        try:
            rebuild()
            row = next((x for x in catalog() if x["id"] == number), None)
            require(row, "O item não apareceu na videoteca.")
            for k, f in [("f", "video"), ("c", "cover"), ("l", "caption")]:
                if item[f]:
                    require(
                        catalog_file(row, k) == VIDEOS / item[f] and catalog_file(row, k).is_file(),
                        "Um link da videoteca não corresponde à entrega.",
                    )
            with db(True) as c:
                current = c.active(e["id"], e["rev"])
                require(eligible(c, current, "youtube")["id"] == v["id"], "A versão aprovada mudou.")
                c.touch(e["id"], catalog=number)
                c.store("gallery-" + e["id"], v["id"])
                c.event(e["id"], "Videoteca", "Arquivo registrado no item " + str(number) + ".")
                sync = c.config("sync", {})
                sync.update(
                    catalog=len(catalog()),
                    linked=c.one("select count(*) n from editions where catalog is not null")["n"],
                )
                c.store("sync", sync)
        except BaseException:
            write(manifest, prior)
            with contextlib.suppress(Exception):
                rebuild()
            raise
    return dict(message="Vídeo e capa conferidos na videoteca original.", catalog=number)
