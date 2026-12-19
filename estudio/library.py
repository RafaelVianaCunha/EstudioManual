"""Índice incremental da videoteca. Nenhum arquivo legado é reescrito."""

import urllib.parse as url
from .db import *
from . import history

# IDs estáveis do catálogo original. O caminho também é conferido antes de agrupar.
EXTRAS = {
    "CotoneteJS": [
        "POC1",
        "POC-Completa",
        "FullHD",
        "FullHD-Perfil",
        "FullHD-Sutil",
        "FullHD-Corrigido",
        "FullHD-Timpano",
        "FullHD-Abertura",
    ],
    "MosquitoJS": ["POC1", "POC-Completa", "POC-Voz2", "FullHD", "Vertical-Nicolas"],
    "MpoxJS": ["POC1", "POC2", "POC3", "FullHD-Nicolas"],
    "DengueJS": ["POC1", "POC2", "FullHD-Nicolas"],
    "CovidJS": ["POC1", "POC2", "FullHD-Nicolas"],
    "DestinoDaGorduraJS": ["POC1", "POC2", "FullHD-Nicolas"],
}
for title in ("Broncoaspiracao", "Bronzeamento", "Esporotricose", "Piolhos", "Retatrutida", "VacinaMpox"):
    EXTRAS[title + "JS"] = ["POC1", "POC2", "POC3"]
CHANNELS = {"UCixJ363mMhn_x4mgUf061SA": "youtube"}
_channel_file = BASE / "canais-locais.json"
if _channel_file.is_file():
    for channel, network in json.loads(_channel_file.read_text()).items():
        if re.fullmatch("[a-f0-9]{24}", channel) and network in NETWORKS:
            CHANNELS[channel] = network


def catalog():
    raw = (VIDEOS / "Abrir.html").read_text(encoding="utf-8")
    return json.loads(raw.split('<script id="catalog" type="application/json">', 1)[1].split("</script>", 1)[0])


def signatures(items):
    def signature(x):
        # No painel basta stat. A sincronização compara o conteúdo de fato.
        values = [x.get(k) for k in ("f", "c", "l", "v", "t", "texto")]
        try:
            path = catalog_file(x, "f")
            paths = {path, catalog_file(x, "c"), catalog_file(x, "l")}
            if path and not path.is_relative_to(DATA):
                paths.update(
                    path.parent / name
                    for name in (
                        "Capa.jpg",
                        "TikTok.txt",
                        "YouTube-Shorts.txt",
                        "Descricao-YouTube.txt",
                        "Legenda-Post.txt",
                        "Legenda-guia.srt",
                        "roteiro.txt",
                        "voz/lines.json",
                        "voz/tempos.json",
                        "Distribuicao",
                        "Distribuicao/texto-instagram.txt",
                        "Distribuicao/texto-tiktok.txt",
                        "Distribuicao/texto-youtube.txt",
                        "Agenda-Buffer.txt",
                        "Agenda-YT.txt",
                    )
                )
            for file in sorted(p for p in paths if p):
                try:
                    st = file.stat()
                    values.append([file.name, st.st_size, st.st_mtime_ns, st.st_ino])
                except OSError:
                    values.append([file.name, None])
        except Problem:
            values.append("indisponível")
        return digest(values)

    return {str(x["id"]): signature(x) for x in items}


def changes(c):
    if not PROD:
        return []
    indexed = c.config("catalogo", {})
    if not indexed:
        return []
    try:
        items = catalog()
    except (OSError, ValueError, IndexError):
        return []
    snap = signatures(items)
    return [x["t"] for x in items if snap[str(x["id"])] != indexed.get(str(x["id"]))]


def catalog_file(row, k):
    if row.get(k):
        return local(url.unquote(row[k]), False)


def gather(p, row=None):
    d = p.parent

    def pick(*patterns):
        return next((f for pat in patterns for f in sorted(d.glob(pat)) if f.is_file()), None)

    result = dict(
        cover=pick("Capa.jpg", "Capa-corpooculto3d.jpg"),
        sheet=pick("resumo.jpg", "Quadros.jpg", "contato.jpg"),
        cc=pick("*-pt-BR.srt", "Legenda-guia.srt", "*.srt"),
        caption=pick("Legenda-Post.txt", "Legenda.txt"),
        tiktok=pick("TikTok.txt"),
        youtube=pick("YouTube-Shorts.txt", "Descricao-YouTube.txt"),
        project=pick("Projeto.md", "brief.md"),
        status=pick("Estado.md"),
        script=pick("roteiro.txt", "script.txt", "Roteiro.txt"),
        timeline=pick("voz/lines.json", "voz/tempos.json"),
        qa=pick("qa.json"),
        dist=pick("Distribuicao/*-Redes.mp4"),
        guide=pick("Guia.mp4"),
    )
    for k, f in [("instagram", "Legenda-Post"), ("tiktok", "TikTok"), ("youtube", "YouTube-Shorts")]:
        alt = pick("Distribuicao/texto-" + k + ".txt", "Distribuicao/" + f + ".txt")
        if alt:
            result[k] = alt
    if row:
        for k, t in [("cover", "c"), ("caption", "l"), ("thumb", "p")]:
            f = catalog_file(row, t)
            if f and f.is_file():
                result[k] = f
    for folder, project in [("Colica-Rafaela", "colica-v3"), ("Herpes-Rafaela", "herpes-v5")]:
        if folder in p.parts and project in p.parts:
            b = VIDEOS / folder / "projects" / project
            result.update(script=b / "script.txt", project=b / "brief.md")
    return {k: v for k, v in result.items() if v and v.is_file()}


def related(p):
    name = p.parent.parent.name
    # Os projetos Three.js podem ganhar novas revisões fora do Estúdio.
    # Leia apenas a sequência até a entrega indicada em Abrir.html.
    if (
        p.parent.parent.parent == PROJECTS
        and name.endswith("JS")
        and (re.fullmatch(r"POC\d+", p.parent.name) or p.parent.name == "FullHD-Nicolas")
    ):
        maximum = int(p.parent.name[3:]) if p.parent.name.startswith("POC") else 1_000_000
        for n in sorted(
            int(q.name[3:])
            for q in p.parent.parent.iterdir()
            if re.fullmatch(r"POC[1-9]\d{0,4}", q.name) and q.is_dir() and not q.is_symlink()
        ):
            if n >= maximum:
                continue
            folder = p.parent.parent / ("POC" + str(n))
            exact = folder / (name[:-2] + "-POC" + str(n) + ".mp4")
            choices = [
                f
                for f in folder.glob("*.mp4")
                if not f.name.startswith(("Trecho", "Teste", "Convites", "Novo-"))
            ]
            if exact.is_file():
                yield exact
            elif len(choices) == 1:
                yield choices[0]
        yield p
        return
    if name in EXTRAS:
        folders = list(EXTRAS[name])
        if p.parent.name in folders:
            folders = folders[: folders.index(p.parent.name) + 1] if name != "CotoneteJS" else folders
        if name == "MosquitoJS" and "YouTube" in p.parent.name:
            folders = ["YouTube-POC", "YouTube-FullHD", "YouTube-Nicolas", "YouTube-Nicolas-CC"]
        for folder in folders:
            other = next(
                (
                    f
                    for f in sorted((p.parent.parent / folder).glob("*.mp4"))
                    if not f.name.startswith(("Trecho", "Teste", "Convites", "Novo-"))
                ),
                None,
            )
            if other:
                yield other
    elif "Colica-Rafaela" in p.parts:
        for folder in ("POC", "POC-Rafaela", "POC-Rafaela-2", "POC-Rafaela-Luz"):
            yield from sorted((p.parent.parent / folder).glob("Colica*.mp4"))
    elif "Herpes-Rafaela" in p.parts:
        for folder in ("herpes", "herpes-completa", "herpes-v3", "herpes-v4"):
            yield from sorted((p.parents[2] / folder / "POC").glob("Herpes*.mp4"))
    yield p


def legacy_script(files, caption):
    txt = read(files.get("script"))
    project = read(files.get("project"))
    if not txt:
        return None
    lines = [l for l in txt.splitlines() if l.strip() and not l.startswith("#")][:300]
    sources = []
    for line in project.splitlines():
        m = re.search(r"https://[^\s)\]>]+", line)
        if m:
            link = m[0].rstrip(".,")
            if any(x["url"] == link for x in sources):
                continue
            sources.append(
                dict(
                    url=link,
                    note=re.sub(r"\s+", " ", line.replace(m[0], "").replace("]()", "").strip("- [").strip())[
                        :470
                    ],
                )
            )
    return dict(
        hooks=[],
        hypothesis="",
        audience="",
        promise="",
        sources=sources[:28],
        caption=caption,
        shots=[dict(text=l.strip(), action="", scene="", label="", source="") for l in lines],
        cover="",
        question="",
        medical=True,
        credits="",
        takeaway="",
    )


def imported_kind(p, row, meta):
    desc = key(row.get("v", "") + " " + p.parent.name + " " + p.stem)
    if any(x in desc for x in ("poc", "previa")):
        return "full" if "completa" in desc or meta["duration"] > 42 else "short"
    if (
        "fullhd" in desc
        or "full hd" in desc
        or "final" in desc
        or "manual de ser humano" in desc
        or "manual lote" in key(str(p))
    ):
        return "final"
    return "legacy"


def imported_voice(p, row):
    txt = key(row.get("v", "") + " " + p.parent.name + " " + p.name)
    if "nicolas" in txt:
        return "Nicolas"
    if "faber" in txt or ("poc" in txt and "Projetos" in p.parts and (p.parent / "guia.py").exists()):
        return "Faber"
    if "Colica-Rafaela" in p.parts and p.parent.name != "POC":
        return "Dra. Rafaela"
    if "Herpes-Rafaela" in p.parts and "herpes-v5" in p.parts:
        return "Dra. Rafaela"
    if "CotoneteJS" in p.parts:
        return "Faber"
    if "gravacao original" in txt:
        return "Gravação original"
    return "A conferir"


def index_item(c, row):
    p = catalog_file(row, "f")
    require(p and p.is_file(), f"Item {row['id']} indisponível.")
    if p.is_relative_to(DATA):
        v = c.one("select edition from versions where video=?", relative(p))
        require(
            v, "O item " + str(row["id"]) + " é do Estúdio e não consta nesta cópia do banco. Confira o backup."
        )
        c.set("editions", v["edition"], catalog=row["id"])
        return
    n = row["id"]
    old = c.one("select * from editions where catalog=?", n)
    h, meta = cached_meta(c, p)
    fmt = "vertical" if meta["height"] > meta["width"] else "horizontal"
    acct = (
        "manual"
        if "manual de ser humano" in key(row.get("v", ""))
        else "rafaela"
        if ("rafaela" in key(row["t"]) or row["g"] == "Com apresentadora")
        else "manual"
    )
    if old and n == 43 and "manual de ser humano" in key(row.get("v", "")):
        c.execute("UPDATE projects SET account='manual' WHERE id=?", (old["project"],))
        c.execute("UPDATE posts SET account='manual' WHERE edition=?", (old["id"],))
    prj = None
    if n == 45 and "MosquitoJS" in p.parts:
        sibling = c.one("select * from editions where catalog=44")
        prj = sibling["project"] if sibling else None
    t = stamp(dt.datetime.fromtimestamp(p.stat().st_mtime, dt.timezone.utc))
    eid = (
        old["id"]
        if old
        else create(
            c,
            row["t"],
            acct,
            fmt,
            max(5, round(meta["duration"])),
            origin="catalog",
            project=prj,
            catalog=n,
            created=t,
            priority=0,
        )
    )
    previous = None
    # A entrega de Cotonete tem uma abertura corrigida fora da entrada antiga.
    ordered = list(dict.fromkeys(related(p)))
    chosen = ordered[-1] if "CotoneteJS" in p.parts and "FullHD-Sutil" in p.parts else p
    new = False
    for file in ordered:
        checksum, info = cached_meta(c, file)
        link = history.prior(c, eid, file, checksum)
        tagged = row if file == p else {}
        orig = gather(file, tagged)
        changed = history.update(c, link, orig) if link else []
        if link and not changed:
            previous = link["id"]
            continue
        f = history.snapshot(c, orig)
        dtm = now() if changed else stamp(dt.datetime.fromtimestamp(file.stat().st_mtime, dt.timezone.utc))
        origin = "Videoteca" if file == p else "Projeto original"
        data = legacy_script(f, read(f.get("caption")))
        s = record_script(c, eid, data, origin, created=dtm, activate=False) if data else None
        label = tagged.get("v") or file.parent.name.replace("-", " ")
        notes = ""
        if "FullHD-Abertura" in file.parts and "CotoneteJS" in file.parts:
            label = "Full HD • Abertura corrigida"
            notes = (
                "Corrige o enquadramento do ouvido e a abertura. A cópia de distribuição leva a capa no fim."
            )
        if n == 53 and file == p:
            notes = "Tomada 9DEB8 com luz suave. Conferir a revisão médica em uma remontagem."
        if changed:
            details = {
                "caption": "legenda",
                "cc": "legendas opcionais",
                "instagram": "Instagram",
                "tiktok": "TikTok",
                "youtube": "YouTube",
                "cover": "capa",
                "script": "roteiro",
                "timeline": "tempos de fala",
                "dist": "cópia de distribuição",
            }
            fields = ", ".join(details[k] for k in changed)
            notes = (notes + " Mesmo vídeo, novos anexos de " + fields + ".").strip()
            previous = link["id"]
            label += " • " + ("Textos atualizados" if set(changed) <= history.TEXTS else "Anexos atualizados")
        previous = add_version(
            c,
            eid,
            imported_kind(file, tagged, info),
            file,
            f,
            label,
            imported_voice(file, tagged),
            origin,
            s,
            previous,
            notes=notes,
            created=dtm,
            activate=False,
        )
        if changed:
            history.inherit_checks(c, link, previous, changed)
            c.event(
                eid,
                "Videoteca",
                "Nova versão com alterações em " + fields + ". A versão anterior foi preservada.",
            )
        if file == chosen:
            new = True
            protected = old and (
                not old["current"]
                or c.review(old["current"])
                or c.one("SELECT 1 FROM comments WHERE item=? AND resolved=0", old["current"])
                or c.one("SELECT 1 FROM drafts WHERE edition=?", eid)
                or c.one("SELECT 1 FROM posts WHERE edition=? AND state NOT IN ('cancelled','superseded')", eid)
            )
            if not protected and (
                not old or c.get("versions", old["current"])["origin"] in ("Videoteca", "Projeto original")
            ):
                c.set(
                    "editions",
                    eid,
                    current=previous,
                    script=s,
                    updated=dtm,
                    target=max(5, round(info["duration"])),
                    rev=old["rev"] + 1 if old else 1,
                )
                if old and old["origin"] == "catalog" and n not in (44, 45):
                    project = c.get("projects", old["project"])
                    if project["updated"] == project["created"]:
                        c.set("projects", old["project"], title=row["t"])
        if n == 51 and file == p and not old:
            c.insert(
                "hypotheses",
                id=ident("h"),
                edition=eid,
                body="A escolha entre duas imagens, a primeira resposta aos 5 s e a segunda pergunta aos 9 s podem sustentar a atenção. Conferir a curva em 5, 9 e 15 s e testar só o tempo da segunda pergunta.",
                created=dtm,
            )
    if not old:
        if n in (53, 55):
            c.set("editions", eid, recorder="Colica" if n == 53 else "Herpes")
            if n == 53:
                take = next((RECORDER / "Gravacoes").glob("*9DEB8.mov"), None)
                if take:
                    c.set("editions", eid, take=relative(take))
        c.event(
            eid,
            "Importação",
            f"Item {n} da videoteca. As aprovações novas ficam vinculadas ao arquivo revisado.",
        )
    elif new:
        c.event(eid, "Acervo", "Nova entrega localizada na videoteca. O histórico foi preservado.")


def recorded(c, eid, vid, net, state, origin, h, remote="", link="", due="", pub="", note="", priority=False):
    if not vid:
        return
    existing = c.one(
        "select * from posts where edition=? and network=? and state not in ('cancelled','superseded')",
        eid,
        net,
    )
    if existing:
        if (
            existing["origin"] == origin
            and origin in ("Buffer • recibo", "YouTube • recibo")
            and existing["hash"] == h
            and existing["state"] in ("uncertain", "draft", "private")
            and state in ("scheduled", "published")
            and remote
            and (not existing["remote"] or existing["remote"] == remote)
        ):
            c.set(
                "posts",
                existing["id"],
                state=state,
                due=due,
                remote=remote,
                url=link,
                published=pub,
                note=note,
                updated=now(),
            )
            c.event(eid, "Recibo", "O recibo de " + net + " confirmou o envio pendente.")
            return
        if (
            not priority
            or existing["origin"] not in ("Buffer • recibo", "YouTube • recibo")
            or existing["state"] == "published"
        ):
            return
        c.set(
            "posts",
            existing["id"],
            state=state,
            origin=origin,
            remote=remote or existing["remote"],
            url=link or existing["url"],
            published=pub,
            note=note,
            updated=now(),
        )
        return
    v = c.get("versions", vid)
    files = json.loads(v["files"])
    cap = (
        read(local(files[net], False))
        if net in files
        else read(local(files["caption"], False))
        if "caption" in files
        else ""
    )
    ed = c.get_edition(eid)
    if net == "youtube" and not cap.startswith(FIRST) and "\n" + FIRST in cap:
        cap = cap[cap.index(FIRST) :]
    c.insert(
        "posts",
        id=ident("post"),
        edition=eid,
        version=vid,
        account=ed["account"],
        network=net,
        state=state,
        origin=origin,
        due=due,
        published=pub,
        remote=remote,
        url=link,
        note=note,
        caption=cap,
        title=ed["title"],
        hash=h,
        created=now(),
        updated=now(),
    )


def same_streams(master, copy, n):
    """Compara os pacotes H.264 normalizados até o último quadro do mestre e todo o áudio."""

    def signature(file, kind):
        args = [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-xerror",
            "-i",
            str(file),
            "-map",
            "0:" + kind + ":0",
            "-c",
            "copy",
        ]
        if kind == "v":
            args += ["-bsf:v", "h264_mp4toannexb", "-frames:v", str(n)]
        result = subprocess.run(args + ["-f", "hash", "-"], capture_output=True, timeout=90, text=True)
        if result.returncode or not re.fullmatch(r"SHA256=[a-f0-9]{64}", result.stdout.strip()):
            raise Problem("Não foi possível confirmar os fluxos do pacote de redes.")
        return result.stdout.strip()

    return n > 0 and all(signature(master, kind) == signature(copy, kind) for kind in ("v", "a"))


def match_packages(c, idx, hashes):
    # O fluxo da videoteca anterior põe a cópia de envio em cache. A pasta
    # sozinha não estabelece um vínculo. Conferir o arquivo, os fluxos e o recibo.
    known = c.config("pacotes_externos", {})
    for h, item in list(known.items()):
        v = c.one("select * from versions where id=?", item["version"])
        if v and v["hash"] == item["source"] and local(item["path"], False).is_file():
            idx[h] = v
    if not hashes.difference(idx):
        return
    inspected = set()
    for v in c.all("""select v.* from versions v join editions e on e.id=v.edition
             join projects p on p.id=e.project where v.origin='Videoteca' and v.kind='final'
             and p.account='manual' and e.format='vertical' order by v.seq desc"""):
        if v["video"] in inspected:
            continue
        inspected.add(v["video"])
        master = local(v["video"], False)
        if not master.is_file() or not master.stem.endswith("-Nicolas"):
            continue
        copy = master.parent / "cache" / (master.stem.removesuffix("-Nicolas") + "-Post.mp4")
        if not copy.is_file() or copy.is_symlink() or not copy.resolve().is_relative_to(master.parent):
            continue
        try:
            h, meta = cached_meta(c, copy)
            src = json.loads(v["meta"])
            if h in idx or h not in hashes or meta["frames"] != src["frames"] + 6:
                continue
            if not all(meta[k] == src[k] for k in ("width", "height", "fps", "codec", "audio")):
                continue
            if cached_meta(c, master)[0] != v["hash"] or not same_streams(master, copy, src["frames"]):
                continue
            dest = history.freeze(c, copy, h)
            known[h] = dict(version=v["id"], source=v["hash"], path=relative(dest))
            idx[h] = v
            c.event(
                v["edition"],
                "Recibo",
                "Cópia enviada identificada pelo vídeo, pelo áudio e pelos seis quadros finais extras.",
            )
        except (OSError, ValueError, Problem, subprocess.TimeoutExpired):
            continue
    c.store("pacotes_externos", known)


def import_receipts(c):
    src = Path.home() / ".corpooculto3d/buffer.sqlite"
    if not src.is_file():
        return
    with contextlib.closing(sqlite3.connect(src.as_uri() + "?mode=ro", uri=True)) as ext:
        rows = ext.execute("select k,result from receipts").fetchall()
    idx = {}
    for v in c.all("select * from versions where origin IN ('Videoteca','Projeto original') order by seq"):
        idx[v["hash"]] = v
        d = json.loads(v["checksums"]).get("dist")
        if d:
            idx[d] = v
    match_packages(c, idx, {k.rsplit(":", 1)[-1] for k, _ in rows})
    # A cópia antiga do lote não é a abertura corrigida. Na conferência de
    # 19/12, o ID do primeiro envio já não aparecia na consulta do YouTube.
    history = {}
    prior = VIDEOS / "Manual-Lote/Cotonete/Cotonete.mp4"
    link = c.one(
        "SELECT e.id FROM editions e JOIN versions v ON v.edition=e.id "
        "WHERE e.catalog=42 AND v.video LIKE '%/CotoneteJS/%' LIMIT 1"
    )
    if link and prior.is_file() and not prior.is_symlink():
        signature, _ = cached_meta(c, prior)
        history[(signature, "Ulo5MA_Y-CI")] = link["id"]
    for k, r in rows:
        channel, h = k.split(":")[-2:]
        net = CHANNELS.get(channel)
        if not net or len(h) != 64:
            continue
        v = idx.get(h)
        ed = v["edition"] if v else None
        note = ""
        uid = re.search(r"/video/([\w-]{11})/", r)
        archived = history.get((h, uid[1])) if uid and net == "youtube" else None
        if archived:
            ed = archived
            note = "Cotonete do lote anterior. O YouTube não retornou o vídeo na conferência. Registro apenas histórico."
            if not c.one("SELECT 1 FROM events WHERE edition=? AND action=? AND text=?", ed, "Recibo", note):
                c.event(ed, "Recibo", note)
        if k.startswith("draft:"):
            note = "Agendamento antigo movido para rascunho."
        if not ed:
            note = "Arquivo exato ainda não localizado."
        c.execute("INSERT OR REPLACE INTO receipts VALUES(?,?,?,?,?,?)", (digest(k), net, h, r, ed, note))
        if not ed or archived or k.startswith("draft:"):
            continue
        yt = channel.startswith("UC")
        m = re.search(r"/video/([\w-]+)/", r)
        when = re.search(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z", r)
        remote = m[1] if m else (r.split(" • ")[-1] if " • " in r else "")
        link = "https://www.youtube.com/watch?v=" + remote if yt and m and r.startswith("público") else ""
        state = (
            "published"
            if link
            else "scheduled"
            if when
            else "draft"
            if r.startswith("rascunho")
            else "private"
            if r.startswith("privado")
            else "uncertain"
        )
        recorded(
            c,
            ed,
            v["id"],
            net,
            state,
            ("YouTube" if yt else "Buffer") + " • recibo",
            h,
            remote,
            link,
            when[0] if when else "",
            note="Histórico local. Confira o estado atual na rede.",
        )
    # As referências abaixo são registros assinados na entrega, e não inferências por data.
    refs = [
        (21, "tiktok", "Manual-Lote/Publicados-17-12.txt", "7720336134445763860", ""),
        (43, "tiktok", "Manual-Lote/Publicados-18-12.txt", "7720618121232420114", ""),
        (44, "instagram", "Manual-Lote/Publicados-18-12.txt", "DhFwpB3RXWa", ""),
        (44, "tiktok", "Manual-Lote/Publicados-18-12.txt", "7720620807226920212", ""),
        (51, "instagram", "Distribuicao/Publicados.txt", "DhGViw9hamm", ""),
        (51, "tiktok", "Publicado-TikTok.txt", "7720702565779852564", "2026-12-18T17:49:00Z"),
    ]
    for num, net, doc, external, pub in refs:
        e = c.one("select * from editions where catalog=?", num)
        if not e:
            continue
        v = c.one(
            "select * from versions where edition=? and origin='Videoteca' order by seq desc limit 1", e["id"]
        )
        if not v:
            continue
        path = (VIDEOS if doc.startswith("Manual-Lote") else local(v["video"], False).parent) / doc
        match = re.search(
            r"https://(?:www\.)?(?:instagram\.com/reel/|tiktok\.com/@manualdeserhumano/video/)"
            + re.escape(external)
            + r"/?",
            read(path),
        )
        if not match:
            continue
        h = (
            json.loads(v["checksums"]).get("dist", v["hash"])
            if not (num == 51 and net == "tiktok")
            else v["hash"]
        )
        recorded(
            c,
            e["id"],
            v["id"],
            net,
            "published",
            path.name,
            h,
            link=match[0],
            pub=pub,
            note="Link registrado na entrega original. Horário exato a confirmar."
            if not pub
            else "Link e horário registrados na entrega.",
            priority=True,
        )
    # Uma versão de agendamento antiga não prova que a publicação aconteceu.


def sync(emit=lambda *args: None):
    items = catalog()
    warnings = []
    with db(True) as c:
        tracked = c.config("catalogo", {})
        history.moved_files(c)
        snap = signatures(items)
        before = c.one("select count(*) n from versions")["n"]
        for i, item in enumerate(items):
            c.execute("SAVEPOINT each_video")
            try:
                index_item(c, item)
                tracked[str(item["id"])] = snap[str(item["id"])]
            except (Problem, OSError, ValueError, sqlite3.IntegrityError) as ex:
                c.execute("ROLLBACK TO each_video")
                warnings.append(f"Item {item['id']} • {str(ex)[:180]}")
            c.execute("RELEASE each_video")
        for p in sorted((VIDEOS / "Pautas/Dra-Rafaela").glob("*/brief.md")):
            ref = relative(p)
            if c.one("SELECT id FROM projects WHERE source=?", ref):
                continue
            brief = read(p, 9999)
            title = brief.splitlines()[0].split("|")[-1].strip("# ")
            if "edredom" in key(title):
                sibling = c.one("select project from editions where catalog=39")
                if sibling:
                    c.set("projects", sibling["project"], source=ref, brief=brief)
                continue
            create(c, title, "rafaela", "vertical", 40, brief=brief, source=ref, origin="brief", priority=0)
        import_receipts(c)
        result = dict(
            at=now(),
            catalog=len(items),
            linked=c.one("select count(*) n from editions where catalog is not null")["n"],
            versions=c.one("select count(*) n from versions")["n"],
            receipts=c.one("select count(*) n from receipts")["n"],
            unmatched=c.one("select count(*) n from receipts where edition is null")["n"],
            warnings=warnings,
        )
        result["added"] = result["versions"] - before
        c.store("catalogo", tracked)
        c.store("sync", result)
    return result
