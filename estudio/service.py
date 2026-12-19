"""Operações locais. Escritas explícitas, rascunhos recuperáveis e aprovação por conteúdo."""

from .jobs import *
from . import performance as metrics
from . import playback
import shutil

_AUTH = {}
_LOCK = threading.Lock()


def offer(kind, d):
    with db() as c:
        e = c.active(d.get("edition"), d.get("rev"))
        require(d.get("rev") == e["rev"], "Reabra a edição.")
        task = dict(edition=e["id"], rev=e["rev"])
        if kind == "send":
            preview = distribution.prepare(c, d.get("post"), True)
            require(c.get("posts", preview["id"])["edition"] == e["id"], "Esta publicação é de outra produção.")
            signature = digest(preview)
            task.update(post=preview["id"])
        else:
            require(
                PROD and e["account"] == "manual", "A nova locução só pode ser autorizada no estúdio principal."
            )
            allowed(c, e, "final")
            rows = normalize(script_data(c, e["script"]))["shots"]
            require(
                not sound.existing_voice(rows)[0],
                "Já existe uma voz correspondente. Gere o Full HD sem comprar outra.",
            )
            require(
                connections.link_status()["nicolas"], "A chave do ElevenLabs não está configurada neste Mac."
            )
            text = sound.narration(rows)[0]
            require(0 < len(text) <= 5000, "A locução excede o limite de uma tomada. Divida o roteiro.")
            preview = dict(title=e["title"], characters=len(text), text=text, account=ACCOUNTS[e["account"]])
            signature = sound.nic_key(rows)
    token = secrets.token_urlsafe(28)
    with _LOCK:
        for k in list(_AUTH):
            if _AUTH[k][0] < time.monotonic():
                del _AUTH[k]
        _AUTH[token] = (time.monotonic() + 180, kind, task, signature)
    return dict(token=token, kind=kind, preview=preview)


def commit(d):
    require(d.get("confirmed") is True, "Confirme esta operação.")
    with _LOCK:
        cached = _AUTH.pop(d.get("token"), None)
    require(
        cached and cached[0] > time.monotonic() and cached[1] == d.get("kind"),
        "A confirmação expirou ou já foi usada. Confira a operação outra vez.",
    )
    _, kind, task, signature = cached
    return enqueue(kind, task, signature)


def media(c, vid, which):
    v = c.get("versions", vid)
    if which == "video":
        return local(v["video"])
    if which in ("social", "poster"):
        folder = distribution.package_dir(v)
        require((folder / "pacote.json").is_file(), "A cópia para redes ainda não está pronta.")
        return local(relative(folder / ("Redes.mp4" if which == "social" else "quadro.jpg")))
    f = json.loads(v["files"])
    require(which in f, "Anexo ausente.")
    return local(f[which])


def get(parts):
    name = parts[0]
    who = parts[1] if len(parts) == 2 else None
    with db() as c:
        if name == "overview":
            return overview(c)
        if name == "examples":
            return playback.examples()
        if name == "ritmo":
            return playback.timing(c.get("versions", who))
        if name == "edition":
            detailinfo = detail(c, who)
            v = detailinfo["current"]
            if v:
                row = c.get("versions", v["id"])
                report = distribution.package_dir(row) / "pacote.json"
                if report.is_file() and (report.parent / "Redes.mp4").is_file():
                    info = json.loads(report.read_text())
                    if info.get("source") == review_key(row):
                        detailinfo["dist"] = info
            for p in detailinfo["posts"]:
                req = json.loads(c.get("posts", p["id"])["request"])
                p.update({k: req[k] for k in ("mode", "synthetic", "audience") if k in req})
            return detailinfo
        if name == "script":
            return script_data(c, who)
        if name == "jobs":
            return live_jobs(c)
        if name == "job":
            j = c.get("jobs", who)
            out = job_public(j, True)
            out["params"] = json.loads(j["spec"])
            return out
        if name == "scenes":
            return scenes.profile()
        if name == "radar":
            r = radar.radar(c)
            r["pitches"] = [
                job_public(j, True)
                for j in c.all(
                    "select * from jobs where kind='pitch' and state='done' order by updated desc limit 6"
                )
            ]
            for j in r["pitches"]:
                result = j["result"]
                result["pitches"] = [
                    x for x in result.get("pitches", []) if editor.on_brand(x, result.get("account"))
                ]
            r["pitches"] = [j for j in r["pitches"] if j["result"]["pitches"]]
            return r
        if name == "metrics":
            return dict(
                rows=metrics.performance(c),
                labels=metrics.LABELS,
                tests=c.all("select * from hypotheses order by created desc"),
            )
        if name == "settings":
            return settings(c)
        if name == "latest":
            e = c.active(who)
            r = recorder.latest(e)
            return {k: x for k, x in r.items() if k not in ("path", "marks")}
    raise Problem("Esta área não existe.")


def validate(d):
    e = d.get("account", "manual")
    doc = normalize(d.get("doc"))
    return validation(doc, e)


def action(name, d):
    require(isinstance(d, dict), "Confira os campos enviados.")
    if name == "job":
        require(d.get("kind") != "send", "Revise a postagem primeiro.")
        return enqueue(d.get("kind"), d)
    if name == "stop":
        cancel(d.get("id"))
        return dict(message="Cancelamento solicitado.")
    if name == "challenge":
        require(d.get("kind") in ("send", "final"), "Confira a operação.")
        return offer(d["kind"], d)
    if name == "commit":
        return commit(d)
    if name == "check":
        return validate(d)
    if name == "clip":
        with db() as c:
            e = c.active(d.get("edition"), d.get("rev"))
            require(
                not e["catalog"]
                and not c.one(
                    "select id from posts where edition=? and state not in ('planned','cancelled','superseded')",
                    e["id"],
                ),
                "Abra uma edição de trabalho para adicionar um plano.",
            )
        plan = scenes.clips.import_media(scenes.LIB, scenes.PACK_TIME, e["account"], d)
        return dict(plan=plan, message="Plano importado sem áudio. Confira a ação, a entrada e a saída.")
    if name == "insights":
        return dict(data=metrics.paste_insights(d.get("text", "")))
    if name == "buffer-key":
        require(PROD, "Use a base principal para conectar.")
        try:
            return connections.set_buffer(clean(d.get("key"), 400, "chave", 12), d.get("save") is True)
        except Problem:
            raise
        except Exception:
            raise Problem("O Buffer não confirmou os dois perfis. Confira a chave e a conexão.")
    if name == "show":
        require(PROD, "Abertura de aplicativos desativada nesta base.")
        what = d.get("what")
        with db() as c:
            if what == "gallery":
                args = [str(VIDEOS / "Abrir.html")]
            elif what == "backup":
                args = [str(DATA / "backups")]
            elif what == "recorder":
                e = c.get_edition(d.get("edition"))
                require(e["account"] == "rafaela" and e["recorder"], "Prepare a guia no Voz em Cena.")
                return recorder.call("abrir", e["recorder"])
            elif what == "video":
                args = ["-R", str(media(c, d.get("version"), "video"))]
            elif what == "renew":
                args = [str(BASE / "README.md")]
            else:
                raise Problem("Selecione uma pasta da videoteca.")
        require(
            subprocess.run(["/usr/bin/open", *args], capture_output=True).returncode == 0,
            "O Mac não abriu o arquivo.",
        )
        return dict(message="Aberto no Mac.")
    if name == "simulate":
        with db() as c:
            return distribution.prepare(c, d.get("post"))
    if name == "take":
        with db() as c:
            e = c.active(d.get("edition"), d.get("rev"))
            v = c.get("versions", e["current"])
            require(v["kind"] in ("full", "take"), "Use a guia atual antes de importar a gravação.")
            if v["kind"] == "full":
                assert_approved(c, e, v["id"])
        taken = recorder.choose(e, d)
        with db(True) as c:
            c.active(e["id"], e["rev"])
            c.touch(e["id"], take=dump(taken))
            c.event(e["id"], "Tomada", "Selecionada " + taken["name"] + ". A gravação anterior foi preservada.")
            return dict(message="Gravação selecionada. Revise a montagem antes de finalizar.")
    with db(True) as c:
        if name == "sample":
            playback.sample("bexiga")
            doc = normalize(json.loads(read(local("$/exemplos/bexiga.json"), 800000)))
            title = doc["question"]
            found = c.one(
                "select e.id from editions e join projects p on p.id=e.project where p.archived=0 and p.title=? and p.account=? order by e.created limit 1",
                title,
                "manual",
            )
            if found:
                return dict(edition=found["id"], message="Aberta a pauta já existente.")
            eid = create_topic(
                c,
                dict(
                    account="manual",
                    format="vertical",
                    target=20,
                    title=title,
                    brief="Exercício de edição com os planos de rins e bexiga.",
                    ref=doc["sources"][0]["url"],
                ),
            )
            save_script(c, c.get_edition(eid), doc, "Demonstração de edição")
            return dict(edition=eid, message="Cópia aberta para edição. Nenhuma etapa foi aprovada.")
        if name == "topic":
            eid = create_topic(c, d)
            return dict(edition=eid, message="Pauta criada.")
        if name == "restore":
            project = c.get("projects", d.get("project"))
            c.set("projects", project["id"], archived=0, updated=now())
            c.execute("update editions set rev=rev+1 where project=?", (project["id"],))
            return dict(message="Produção reativada.")
        if name == "star":
            row = c.get("signals", d.get("id"))
            c.set("signals", row["id"], saved=int(not row["saved"]))
            return dict(saved=not row["saved"])
        if name == "measure":
            mid = metrics.measure(c, d.get("post"), d.get("observed"), d.get("data"), hours=d.get("hours"))
            p = c.get("posts", d["post"])
            c.event(p["edition"], "Medição", p["network"].capitalize() + " • indicadores registrados.")
            return dict(id=mid, message="Medição salva.")
        if name == "csv":
            rows = metrics.csv_rows(c, d.get("csv", ""), d.get("observed", ""), d.get("confirm") is True)
            return dict(
                rows=rows,
                message=str(len(rows))
                + " leituras "
                + ("registradas." if d.get("confirm") else "para conferir."),
            )
        if name == "cancel":
            distribution.cancel(c, d.get("post"))
            return dict(message="Plano local cancelado.")
        e = c.active(d.get("edition"), d.get("rev"))
        require(e["rev"] == d.get("rev"), "Atualize a produção antes de prosseguir.")
        eid = e["id"]
        if name == "edit":
            edit_topic(c, e, d)
            return dict(message="Pauta atualizada.")
        if name == "archive":
            require(
                not c.one(
                    "select p.id from posts p join editions e on p.edition=e.id where e.project=? and p.state in ('planned','scheduled','sending','uncertain')",
                    e["project"],
                ),
                "Confira a agenda e os recibos antes de arquivar.",
            )
            c.set("projects", e["project"], archived=1, updated=now())
            c.execute("update editions set rev=rev+1 where project=?", (e["project"],))
            c.event(eid, "Arquivo", "Pauta arquivada com todas as edições.")
            return dict(message="Arquivada. Para reativar, abra Ajustes.")
        if name == "fork":
            new = fork(c, e, d)
            c.event(eid, "Outra edição", "Uma cópia foi criada para trabalhar sem alterar a original.")
            return dict(edition=new, message="Nova edição criada em separado.")
        if name in ("draft", "discard", "save", "upload"):
            require(
                not c.one(
                    "select id from posts where edition=? and state not in ('planned','cancelled','superseded')",
                    eid,
                ),
                "Preserve o material já enviado. Abra outra edição para trabalhar.",
            )
            if name != "discard":
                require(not e["catalog"], "Crie uma revisão do acervo para editar o roteiro.")
            existing = c.one("select * from drafts where edition=?", eid)
            require(
                not existing or existing["updated"] == d.get("draftStamp"),
                "O rascunho mudou em outra janela. Reabra a produção antes de editar.",
            )
            if name == "discard":
                c.execute("delete from drafts where edition=?", (eid,))
                return dict(message="O roteiro salvo foi preservado.")
            if name == "draft":
                doc = d.get("doc")
                require(
                    isinstance(doc, dict) and isinstance(doc.get("shots"), list) and len(doc["shots"]) <= 300,
                    "Rascunho inválido.",
                )
                stamp = now()
                c.execute(
                    "insert or replace into drafts values(?,?,?,?)", (eid, e["script"] or "", dump(doc), stamp)
                )
                return dict(updated=stamp)
            if name == "upload":
                return attach(c, e, d)
            sid = save_script(c, e, d.get("doc"), "Revisão no Estúdio")
            return dict(script=sid, message="Roteiro salvo no histórico.")
        if name == "review":
            review(c, e, d)
            return dict(
                message="Versão aprovada." if d.get("decision") == "approved" else "Ajustes registrados."
            )
        if name == "note":
            comment(c, e, d)
            return dict(message="Observação salva.")
        if name == "resolve":
            r = c.get("comments", d.get("id"))
            require(r["edition"] == eid, "Esta observação pertence a outro vídeo.")
            c.set("comments", r["id"], resolved=int(not r["resolved"]))
            if r["resolved"] and c.approved(r["item"]):
                c.insert(
                    "reviews",
                    id=ident("a"),
                    edition=eid,
                    item=r["item"],
                    decision="changes",
                    checks="[]",
                    hash="",
                    text="Observação reaberta.",
                    created=now(),
                )
                c.execute(
                    "update posts set state='superseded',updated=? where version=? and state='planned'",
                    (now(), r["item"]),
                )
            c.touch(eid)
            return dict(message="Observação reaberta." if r["resolved"] else "Observação resolvida.")
        if name == "plan":
            nets = d.get("networks", [d.get("network")])
            require(
                isinstance(nets, list) and 1 <= len(nets) <= 3 and len(nets) == len(set(nets)),
                "Confira os destinos.",
            )
            pids = [distribution.plan(c, e, dict(d, network=net)) for net in nets]
            return dict(id=pids[0], ids=pids, message="Agenda local atualizada. Nada foi enviado.")
        if name == "link":
            pid = distribution.confirm_link(c, e, d)
            return dict(id=pid, message="Publicação vinculada.")
        if name == "test":
            body = clean(d.get("body"), 1800, "hipótese", 3)
            result = clean(d.get("result", ""), 1800, "conclusão")
            if d.get("id"):
                existing = c.get("hypotheses", d["id"])
                require(existing["edition"] == eid, "O teste pertence a outra pauta.")
                c.set("hypotheses", existing["id"], body=body, result=result)
            else:
                pid = d.get("post") or None
                if pid:
                    require(c.get("posts", pid)["edition"] == eid, "A publicação pertence a outra edição.")
                c.insert(
                    "hypotheses", id=ident("h"), edition=eid, post=pid, body=body, result=result, created=now()
                )
            c.event(eid, "Aprendizado", result or body)
            return dict(message="Teste salvo. A conclusão poderá orientar novos roteiros.")
    raise Problem("Operação não disponível.")


def attach(c, e, d):
    """Importação de uma etapa já produzida por fora deste aplicativo."""
    kind = d.get("stage")
    require(kind in ("short", "full", "final"), "Escolha o estágio do arquivo.")
    require(
        not c.one("select id from editions where id=? and catalog is not null", e["id"]),
        "Crie uma revisão do vídeo original.",
    )

    def path(k, types):
        name = d.get(k, "")
        require(
            re.fullmatch(r"u_[0-9a-f]{16}\.[a-z0-9]{3,4}", name or "") and Path(name).suffix in types,
            "Selecione o arquivo de " + k + ".",
        )
        p = DATA / "entradas" / name
        require(
            p.is_file() and p.resolve().parent == DATA / "entradas",
            "Anexo ausente. Escolha o arquivo novamente.",
        )
        return p

    p = path("video", {".mp4", ".m4v", ".mov"})
    meta = probe(p)
    require(
        1 <= meta["duration"] <= 1500 and (meta["height"] > meta["width"]) == (e["format"] == "vertical"),
        "Confira a orientação e a duração do arquivo.",
    )
    if kind == "final":
        require(d.get("external") is True, "Confirme a procedência da versão já finalizada.")
        require(
            (meta["width"], meta["height"]) in ((1080, 1920), (1920, 1080)), "Selecione o mestre em Full HD."
        )
    folder = DATA / "producoes" / e["id"] / ident("importado")
    folder.mkdir(parents=True)

    def transfer(s, dest):
        try:
            os.link(s, dest)
        except OSError:
            shutil.copy2(s, dest)
        return dest

    video = transfer(p, folder / ("Video" + p.suffix))
    files = {}
    if d.get("cover"):
        from PIL import Image

        src = path("cover", {".jpg", ".jpeg", ".png"})
        try:
            with Image.open(src) as img:
                require(
                    img.size == ((1080, 1920) if e["format"] == "vertical" else (1920, 1080)),
                    "Confira as dimensões Full HD da capa.",
                )
                img.verify()
        except OSError:
            raise Problem("A imagem selecionada está incompleta.")
        files["cover"] = transfer(src, folder / ("Capa" + src.suffix))
        files["thumb"] = files["cover"]
    if d.get("cc"):
        cc = path("cc", {".srt"})
        require(" --> " in read(cc, 6000), "Confira o formato SRT das legendas.")
        files["cc"] = transfer(cc, folder / "pt-BR.srt")
    if kind == "final":
        require("cover" in files, "Inclua a capa em Full HD.")
        if e["format"] == "horizontal":
            require("cc" in files, "Inclua as legendas em SRT da versão horizontal.")
    if kind == "final" or d.get("caption"):
        caption = clean(d.get("caption", ""), 5000, "legenda") or e["title"]
        if e["account"] == "manual" and not caption.startswith(FIRST + "\n"):
            caption = FIRST + "\n\n" + caption.removeprefix(FIRST).strip()
        write(folder / "Legenda-Post.txt", caption + "\n")
        files["caption"] = folder / "Legenda-Post.txt"
    if "thumb" not in files:
        thumb = folder / "Quadro.jpg"
        subprocess.run(
            [
                "ffmpeg",
                "-nostdin",
                "-loglevel",
                "error",
                "-y",
                "-ss",
                "0.5",
                "-i",
                str(video),
                "-frames:v",
                "1",
                "-vf",
                "scale=360:-2",
                str(thumb),
            ],
            capture_output=True,
            timeout=20,
        )
        if thumb.exists():
            files["thumb"] = thumb
    vid = add_version(
        c,
        e["id"],
        kind,
        video,
        files,
        KINDS[kind],
        clean(d.get("voice", "Externa"), 90, "voz"),
        "Arquivo externo",
        e["script"],
        e["current"],
    )
    c.execute(
        "update posts set state='superseded',updated=? where edition=? and state='planned'", (now(), e["id"])
    )
    c.event(e["id"], "Importação externa", "Versão adicionada para conferência. " + KINDS[kind])
    return dict(version=vid, message="Arquivo vinculado. Confira o vídeo antes de aprovar.")
