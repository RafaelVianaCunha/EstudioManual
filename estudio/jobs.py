"""Uma fila local serializada. A autorização de voz ou de postagem nunca vai ao disco."""

import queue, threading, time, traceback
from .views import *
from . import connections, recorder, radar, editor, graphics, distribution

TASKS = {
    "sync": "Indexar a videoteca",
    "youtube": "Atualizar YouTube",
    "buffer": "Conferir Buffer",
    "analytics": "Ler retenção do YouTube",
    "connect": "Conectar YouTube",
    "news": "Atualizar buscas",
    "search": "Buscar vídeos no YouTube",
    "pitch": "Criar ideias com os sinais",
    "research": "Pesquisar a pauta",
    "script": "Propor roteiro",
    "critique": "Revisar com o Codex",
    "design": "Criar cena 3D",
    "frames": "Prévia do plano",
    "qc": "Conferir arquivo",
    "guide": "Preparar Voz em Cena",
    "short": "Renderizar POC curta",
    "full": "Renderizar POC completa",
    "take": "Montar com a gravação",
    "final": "Gerar Full HD",
    "dist": "Conferir cópia com capa",
    "send": "Enviar para a rede",
    "backup": "Copiar banco de dados",
    "gallery": "Incluir na videoteca",
    "batch": "Preparar prévia de abertura",
}
TASKS["guided"] = "Da pauta à prévia"
GENERAL = {"sync", "youtube", "buffer", "news", "search", "pitch", "connect", "backup"}
PROTECTED = {"send", "final", "guide", "connect", "gallery", "backup"}
AI = {"research", "script", "critique", "design", "pitch", "batch", "guided"}
Q = queue.Queue()
_THREAD = None


class Cancelled(Exception):
    pass


def start():
    global _THREAD
    if not _THREAD or not _THREAD.is_alive():
        _THREAD = threading.Thread(target=worker, daemon=True, name="fila-local")
        _THREAD.start()


def enqueue(kind, data, secret=None):
    require(kind in TASKS, "Tarefa desconhecida.")
    require(kind != "send" or secret, "A postagem precisa de confirmação individual.")
    eid = data.get("edition") if kind not in GENERAL else None
    jid = ident("j")
    with db(True) as c:
        block = c.one(
            "select id from jobs where kind=? and edition is ? and state in ('queued','running','cancelling')",
            kind,
            eid,
        )
        require(not block, "Já há uma tarefa deste tipo na fila. Acompanhe em Tarefas.")
        if kind not in GENERAL:
            e = c.active(eid, data.get("rev"))
            require(e["rev"] == data.get("rev"), "Atualize a tela antes de continuar.")
            if kind in ("short", "full", "take", "final"):
                allowed(c, e, kind)
                if kind == "final" and e["account"] == "manual":
                    rows = script_data(c, e["script"])["shots"]
                    require(
                        sound.existing_voice(rows)[0] or secret and secret == sound.nic_key(rows),
                        "Confirme a voz do Nicolas primeiro.",
                    )
            if kind in ("qc", "dist", "gallery"):
                v = c.get("versions", data.get("version"))
                require(v["edition"] == eid, "O arquivo pertence a outra pauta.")
                if kind in ("dist", "gallery"):
                    require(v["id"] == e["current"], "Use a versão atual.")
                    assert_approved(c, e, v["id"])
                    if kind == "dist":
                        distribution.eligible(c, e, "instagram")
            if kind == "guide":
                assert_approved(c, e, e["current"])
            if kind in AI or kind == "frames":
                require(not data.get("doc") or isinstance(data.get("doc"), dict), "Falta o roteiro.")
                if "doc" in data:
                    data["doc"] = normalize(data["doc"])
            if kind in ("send", "analytics"):
                require(c.get("posts", data.get("post"))["edition"] == eid, "Confira o vínculo da publicação.")
        spec = {
            k: data[k]
            for k in ("version", "post", "rev", "model", "line", "term", "account", "draftStamp")
            if k in data
        }
        if "doc" in data:
            spec["base"] = digest(data["doc"])
        if secret:
            spec["protected"] = True
        c.insert(
            "jobs",
            id=jid,
            kind=kind,
            edition=eid,
            state="queued",
            progress=0,
            message=TASKS[kind],
            created=now(),
            updated=now(),
            spec=dump(spec),
        )
    Q.put((jid, kind, data, secret))
    return dict(job=jid, message="Tarefa na fila.")


def cancel(jid):
    with db(True) as c:
        j = c.get("jobs", jid)
        require(j["state"] in ("queued", "running"), "A tarefa já terminou.")
        require(j["kind"] not in PROTECTED, "A operação já foi autorizada. Aguarde a confirmação.")
        if j["state"] == "queued":
            c.set("jobs", jid, state="cancelled", message="Retirada da fila.", updated=now())
        else:
            c.set("jobs", jid, state="cancelling", message="Parando no próximo ponto seguro…", updated=now())


def worker():
    while True:
        jid, kind, data, secret = Q.get()

        def emit(n, txt):
            with db(True) as c:
                j = c.get("jobs", jid)
                if j["state"] in ("cancelling", "cancelled"):
                    raise Cancelled()
                c.set(
                    "jobs",
                    jid,
                    state="running",
                    progress=min(99, max(j["progress"], round(n, 2))),
                    message=txt,
                    updated=now(),
                )

        state = "done"
        result = {}
        msg = "Tarefa concluída."
        try:
            emit(1, TASKS[kind])
            result = run(jid, kind, data, secret, emit) or {}
            msg = result.get("message", msg)
        except Cancelled:
            state = "cancelled"
            msg = "Tarefa cancelada. As versões anteriores foram mantidas."
        except Exception as ex:
            state = "error"
            result = {}
            if isinstance(ex, Problem):
                msg = str(ex)[:600]
            else:
                loc = traceback.extract_tb(ex.__traceback__)[-1]
                print(
                    f"{jid} • {kind} • {type(ex).__name__} em {Path(loc.filename).name}:{loc.lineno}",
                    file=sys.stderr,
                    flush=True,
                )
                msg = (
                    "Não consegui concluir. Confira a conexão e as permissões."
                    if kind in ("news", "search", "connect", "youtube", "analytics", "buffer")
                    else "Não foi possível terminar. As versões anteriores foram preservadas. Código "
                    + jid[-6:]
                    + "."
                )
        finally:
            try:
                with db(True) as c:
                    c.set(
                        "jobs",
                        jid,
                        state=state,
                        progress=100 if state == "done" else c.get("jobs", jid)["progress"],
                        message=msg,
                        result=dump(result),
                        updated=now(),
                    )
            except Exception as ex:
                print(jid, type(ex).__name__, file=sys.stderr, flush=True)
            data = {}
            secret = None
            Q.task_done()


def inspect_version(vid, emit=lambda *a: None):
    with db() as c:
        v = c.get("versions", vid)
        e = c.get_edition(v["edition"])
    files = json.loads(v["files"])
    emit(3, "Lendo a versão original")
    p = valid_version(v, False)
    folder = DATA / "cache" / "conferencia" / vid / ident("q")
    cover = local(files["cover"], False) if files.get("cover") else None
    tm = None
    if "timeline" in files:
        try:
            tm = json.loads(read(local(files["timeline"], False), 2000000))
            if (
                not isinstance(tm, dict)
                or not isinstance(tm.get("nframes"), int)
                or not isinstance(tm.get("lines"), list)
            ):
                tm = None
            elif "cues" not in tm:
                tm["cues"] = tm["lines"]
        except ValueError:
            pass
    emit(12, "Decodificando o vídeo e medindo o volume")
    q = qc.inspect(
        p,
        folder,
        cover if cover and cover.exists() else None,
        tm,
        v["kind"] in ("final", "legacy"),
        e["format"] == "horizontal",
        lambda n, msg: emit(15 + (n - 86) * 6.7, msg),
    )
    require(q["hash"] == v["hash"], "O arquivo mudou durante a conferência. Atualize a produção.")
    old = json.loads(v["qa"])
    for k in ("takeKey", "take"):
        if k in old:
            q[k] = old[k]
    write(folder / "qa.json", q)
    emit(98, "Salvando a revisão")
    with db(True) as c:
        files = json.loads(c.get("versions", vid)["files"])
        for k, keyname in [
            ("sheet", "resumo.jpg"),
            ("start", "abertura.mp4"),
            ("loop", "loop.mp4"),
            ("qa", "qa.json"),
        ]:
            path = folder / keyname
            if path.is_file():
                files[k if k not in json.loads(v["checksums"]) else "qc_" + k] = relative(path)
        c.set("versions", vid, qa=dump(q), files=dump(files))
        if q["blocked"] and c.approved(vid):
            c.insert(
                "reviews",
                id=ident("a"),
                edition=e["id"],
                item=vid,
                decision="changes",
                checks="[]",
                hash="",
                text="Conferência técnica bloqueou o arquivo.",
                created=now(),
            )
            c.execute(
                "update posts set state='superseded',updated=? where version=? and state='planned'",
                (now(), vid),
            )
            c.touch(e["id"])
        msg = f"{q['frames']} quadros verificados. " + (
            f"{len(q['issues'])} pontos para revisar." if q["issues"] else "Nenhum alerta técnico."
        )
        c.event(e["id"], "Verificação", v["title"] + " • " + msg)
    return dict(version=vid, message=msg, issues=q["issues"])


def frames(jid, e, d, line, emit):
    i = int(number(line, 1, len(d["shots"]), "número da fala")) - 1
    s = d["shots"][i]
    custom = s.get("scene") == "novo"
    if custom:
        require(s.get("design"), "Desenhe esta cena primeiro.")
        pack, a, b = "novo", 0, 1
    else:
        require(scenes.timing(s), "Escolha um plano do acervo ou prepare uma cena nova.")
        pack, a, b = scenes.timing(s)
    dest = DATA / "trabalhos" / jid
    with graphics.Graphics(*((320, 568) if e["format"] == "vertical" else (568, 320))) as render3d:
        for j, portion in enumerate((0.04, 0.34, 0.67, 0.96)):
            emit(40 + 15 * j, "Renderizando o quadro " + str(j + 1) + " de 4")
            write(
                dest / (str(j) + ".jpg"),
                render3d.frame(
                    pack, a + (b - a) * portion, clean=True, focus=s.get("focus", 0.5), design=s.get("design")
                ),
            )
    return dict(frames=4, line=i + 1, message="Quatro momentos da cena para conferir.")


def run(jid, kind, data, secret, emit):
    eid = data.get("edition")
    rev = data.get("rev")
    term = clean(data.get("term", ""), 160, "termo")
    opts = dict(model=data.get("model", "luna"), emit=emit, refresh=data.get("refresh") is True)
    if kind == "sync":
        result = library.sync(emit)
        result["message"] = (
            f"{result['linked']} itens vinculados. {result['added']} versões adicionadas. {len(result['warnings'])} avisos."
        )
        return result
    if kind == "news":
        return radar.refresh(term, emit)
    if kind == "search":
        return radar.video_search(term, emit)
    if kind == "youtube":
        r = connections.sync_youtube(emit)
        return {
            **r,
            "message": f"YouTube atualizado. {r['matched']} vídeos vinculados e {r['readings']} medições.",
        }
    if kind == "buffer":
        r = connections.sync_buffer(emit)
        return {
            **r,
            "message": f"Buffer atualizado. {r['checked']} recibos conferidos e {r['readings']} leituras. {r['failed']} falhas.",
        }
    if kind == "analytics":
        return connections.sync_analytics(data["post"])
    if kind == "connect":
        require(PROD, "Esta é uma base de testes.")
        return connections.authorize_youtube(data.get("analytics") is True, data.get("cc") is True)
    if kind == "backup":
        name = backup()
        with db(True) as c:
            c.store("backup", dict(name=name, at=now()))
        return dict(message="Banco conferido e salvo em dados/backups/" + name)
    if kind == "send":
        return distribution.dispatch(data["post"], secret, emit)
    if kind == "pitch":
        ids = data.get("ids", [])
        require(1 <= len(ids) <= 22 and data.get("account") in ACCOUNTS, "Selecione entre 1 e 22 sinais.")
        with db() as c:
            available = {r["id"]: r for r in radar.radar(c)["items"]}
            rows = [available[i] for i in dict.fromkeys(ids) if i in available]
            require(rows, "Atualize a seleção de sinais do radar.")
        r = editor.pitch(rows, data["account"], **opts)
        return {**r, "account": data["account"], "message": "Ideias prontas para comparar."}
    if kind in ("short", "full", "take", "final"):
        return rendered(eid, rev, kind, emit, secret, data.get("rerender") is True)
    if kind == "qc":
        return inspect_version(data["version"], emit)
    with db() as c:
        e = c.active(eid, rev)
        v = c.get("versions", e["current"]) if e["current"] else None
        if kind == "dist":
            v = distribution.eligible(c, e, "instagram")
        if kind in ("guide", "gallery"):
            assert_approved(c, e, e["current"])
        if kind in AI or kind == "frames":
            doc = normalize(data["doc"]) if data.get("doc") else script_data(c, e["script"])
            lessons = editor.comparable_notes(c, e)
            notes = clean(data.get("notes", ""), 3000, "orientações")
    if kind == "guide":
        require(PROD, "Use o estúdio principal para criar uma guia no aplicativo.")
        return recorder.guide(e, v)
    if kind == "gallery":
        from .gallery import register

        return register(e, v, emit)
    if kind == "dist":
        q = distribution.make_dist(v, emit)
        return dict(**q, message="Cópia conferida. A capa aparece apenas nos seis quadros extras.")
    if kind == "frames":
        return frames(jid, e, doc, data.get("line"), emit)
    if kind == "guided":
        from .guided import draft_opening

        r = draft_opening(jid, e, doc, lessons, notes, opts)
    elif kind == "research":
        r = editor.research(e, doc, lessons, **opts)
    elif kind == "script":
        r = editor.generate_script(e, doc, lessons, notes, **opts)
    elif kind == "critique":
        qa = json.loads(v["qa"]) if v else {}
        if data.get("visual") is True:
            require(v and e["account"] == "manual", "Use revisão de texto para as gravações da médica.")
            f = json.loads(v["files"])
            require("sheet" in f, "Verifique o vídeo para preparar os quadros.")
            opts["attachment"] = local(f["sheet"])
        r = editor.critique(
            e, doc, notes, {k: qa[k] for k in ("issues", "levels", "frames") if k in qa}, **opts
        )
        r["message"] = "Revisão editorial pronta. Confira as sugestões."
    elif kind in ("design", "batch"):
        if kind == "design":
            i = int(number(data.get("line"), 1, len(doc["shots"]), "fala")) - 1
            r = editor.design_scene(e, doc, [i], notes, **opts)
            r.update(frames(jid, e, r["proposal"], i + 1, emit))
            r["message"] = "Cena desenhada. Confira a ação nos quatro quadros."
        else:
            missing = [i for i, s in enumerate(doc["shots"]) if s["scene"] == "novo" and not s.get("design")]
            require(missing, "Todas as cenas novas já têm modelo.")
            indices = missing[: min(10, int(number(data.get("limit", 3), 1, 10)))]
            proposal = doc
            for j, i in enumerate(indices):

                def update(n, text):
                    emit(8 + (j + n / 100) / len(indices) * 88, f"Plano {j + 1} de {len(indices)} • {text}")

                try:
                    proposal = editor.design_scene(e, proposal, [i], notes, **{**opts, "emit": update})[
                        "proposal"
                    ]
                except Problem as ex:
                    if not j:
                        raise
                    return dict(
                        proposal=proposal,
                        message=f"{j} planos prontos. A próxima cena precisa de revisão. " + str(ex),
                    )
            r = dict(proposal=proposal, message=f"{len(indices)} cenas prontas para revisar.")
    else:
        raise Problem("Tarefa desconhecida.")
    if "proposal" in r:
        r["proposal"] = normalize(r["proposal"])
    return r
