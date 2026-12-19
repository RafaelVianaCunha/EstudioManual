"""Consultas para a mesa de trabalho. Etapa e próximo passo derivados dos arquivos e aprovações."""

from .workflow import *
from .performance import performance
from . import experiments


def post_view(p):
    result = {**p}
    result["status"] = (
        "check" if p["state"] == "scheduled" and p["due"] and date(p["due"]) <= date(now()) else p["state"]
    )
    for k in ("request", "hash"):
        result.pop(k, None)
    return result


def step(e, v, posts, decision):
    ok = decision == "approved"
    if decision == "changes":
        return "changes", "Revisar ajustes"
    if not v:
        if not e["script"]:
            return "idea", "Desenvolver a pauta"
        return ("script", "Gerar a POC curta" if ok else "Revisar o roteiro")
    k = v["kind"]
    if k == "short":
        return "short", "Produzir a POC completa" if ok else "Avaliar a abertura"
    if k == "full":
        if not ok:
            return "full", "Revisar a POC completa"
        if e["account"] == "rafaela":
            return "record", "Montar a gravação" if e["take"].startswith("{") else "Gravar no Voz em Cena"
        return "full", "Gerar o Full HD"
    if k == "take":
        return "record", "Gerar o Full HD" if ok and next_kind(e, v, ok) == "final" else "Revisar a montagem"
    statuses = {p["status"] for p in posts}
    if statuses & {"check", "uncertain", "failed", "sending_remote", "sending"}:
        return "check", "Conferir na rede"
    if "scheduled" in statuses:
        return "scheduled", "Ver horários por rede"
    if "planned" in statuses:
        return "planned", "Confirmar o envio"
    if "published" in statuses:
        return "published", "Analisar o resultado"
    if statuses & {"draft", "private", "remote_sent"}:
        return "check", "Conferir o envio"
    if ok:
        return "ready", "Planejar publicação"
    if k == "legacy":
        return "legacy", "Conferir o acervo"
    return "final", "Revisar o arquivo final"


def preview(v):
    if not v:
        return None
    f = json.loads(v["files"])
    m = json.loads(v["meta"])
    p = local(v["video"], False)
    return dict(
        id=v["id"],
        kind=v["kind"],
        title=v["title"],
        voice=v["voice"],
        seq=v["seq"],
        width=m["width"],
        height=m["height"],
        duration=m["duration"],
        fps=m["fps"],
        thumb=next((x for x in ("thumb", "cover", "sheet") if x in f), ""),
        available=p.exists(),
        hash=v["hash"][:12],
    )


def version(v):
    files = json.loads(v["files"])
    qa = json.loads(v["qa"])
    out = preview(v)
    out.update(
        files={k: Path(s).name for k, s in files.items()},
        meta=json.loads(v["meta"]),
        qa=qa,
        created=v["created"],
        notes=v["notes"],
        origin=v["origin"],
        script=v["script"],
        parent=v["parent"],
        filename=Path(v["video"]).name,
    )
    return out


def job_public(row, detail=False):
    r = dict(row)
    r.pop("spec", None)
    if detail:
        r["result"] = json.loads(r.get("result") or "{}")
    else:
        r.pop("result", None)
    return r


def live_jobs(c):
    return [
        job_public(r)
        for r in c.all(
            "select * from jobs order by state IN ('queued','running','cancelling') DESC,updated desc limit 30"
        )
    ]


def overview(c):
    now_ = now()
    rows = c.all("""SELECT e.*,p.account,p.title,p.priority,p.goal,p.owner,p.due,p.archived,p.ref,
        (select count(*) from versions where edition=e.id) versions,
        (select count(*) from comments where edition=e.id and resolved=0) unresolved,
        (select decision from reviews where item=coalesce(e.current,e.script) order by rowid desc limit 1) decision,
        (select updated from drafts where edition=e.id) draft
        FROM editions e JOIN projects p ON e.project=p.id ORDER BY p.priority DESC,e.updated DESC""")
    active = {v["id"]: v for v in c.all("select * from versions where id in (select current from editions)")}
    posts = [
        post_view(x)
        for x in c.all(
            "select * from posts where state not in ('cancelled','superseded') order by due,published desc"
        )
    ]
    for p in posts:
        p.pop("caption", None)
    for e in rows:
        v = active.get(e["current"])
        e["destinations"] = [
            {"network": x["network"], "status": x["status"], "id": x["id"]}
            for x in posts
            if x["edition"] == e["id"]
        ]
        e["stage"], e["next"] = step(e, v, e["destinations"], e["decision"])
        e["asset"] = preview(v)
        e["siblings"] = [
            dict(id=o["id"], format=o["format"], label=o["label"])
            for o in rows
            if o["project"] == e["project"] and o["id"] != e["id"]
        ]
        e.pop("take")
    return dict(
        items=rows,
        posts=posts,
        clock=now_,
        channels=ACCOUNTS,
        jobs=live_jobs(c),
        sync=c.config("sync"),
        catalogChanges=library.changes(c),
        youtube=c.config("youtube"),
        buffer=c.config("buffer"),
        radar=c.config("radar"),
        test=not PROD,
        events=c.all('select * from events where action!="Importação" order by id desc limit 10'),
    )


def detail(c, eid):
    e = c.get_edition(eid)
    v = c.get("versions", e["current"]) if e["current"] else None
    doc = script_data(c, e["script"])
    e["canRegister"] = bool(
        v
        and v["kind"] == "final"
        and v["video"].startswith("$/producoes/")
        and c.config("gallery-" + eid) != v["id"]
    )
    posts = [
        post_view(r)
        for r in c.all("select * from posts where edition=? and state not in ('cancelled','superseded')", eid)
    ]
    decision = c.review(e["current"] or e["script"])
    ok = bool(decision and decision["decision"] == "approved")
    gate = review_requirements(e, v)
    e["stage"], e["next"] = step(e, v, posts, decision["decision"] if decision else None)
    e["action"] = next_kind(e, v, ok)
    e["reuseTrial"] = bool(e["action"] == "short" and matching_trial(c, e, doc))
    if e["script"] and not v:
        opening = approved_prefix(c, e, doc)
        if opening:
            e["acceptedOpening"] = opening["id"]
            if ok:
                e["action"] = "full"
                e["next"] = "Produzir a POC completa"
    e["takeInfo"] = (
        json.loads(e["take"])
        if e["take"].startswith("{")
        else ({"name": Path(e["take"]).name} if e["take"] else None)
    )
    if e["takeInfo"]:
        for f in ("path", "marks", "hash"):
            e["takeInfo"].pop(f, None)
    e.pop("take")
    takecheck = e["account"] == "rafaela" and e["action"] == "take"
    files = json.loads(v["files"]) if v else {}
    if not e["script"]:
        doc["caption"] = read(local(files["caption"], False)) if "caption" in files else ""

    def filecontent(k, lim=4400):
        return read(local(files[k], False), lim) if k in files else ""

    captions = {}
    for net in NETWORKS:
        txt = filecontent(net, 5200) or filecontent("caption", 5200)
        if net == "youtube" and ("YouTube-Shorts" in files.get(net, "") or txt.startswith(e["title"] + "\n")):
            txt = txt.partition("\n")[-1].strip()
        if e["account"] == "manual" and txt and not txt.startswith(FIRST):
            txt = FIRST + "\n\n" + txt
        captions[net] = txt
    jobresults = []
    for j in c.all("select * from jobs where edition=? order by created desc limit 24", eid):
        if j["state"] == "done" and j["kind"] in (
            "critique",
            "research",
            "script",
            "design",
            "frames",
            "batch",
            "guided",
        ):
            pub = job_public(j)
            pub["rev"] = json.loads(j["spec"]).get("rev")
            jobresults.append(pub)
    draft = c.one("select * from drafts where edition=?", eid)
    if draft:
        draft["doc"] = json.loads(draft["doc"])
    narrative = doc.get("shots", [])
    nic = None
    if e["account"] == "manual" and narrative and e["action"] == "final":
        nic = dict(
            existing=sound.existing_voice(narrative)[0] or "", characters=len(sound.narration(narrative)[0])
        )
    return dict(
        edition=e,
        experiment=experiments.compare(c, e),
        related=experiments.related(c, e["id"]),
        doc=doc,
        draft=draft,
        analysis=validation(doc, e["account"]),
        current=version(v) if v else None,
        approved=ok,
        checks=gate,
        posts=posts,
        captions=captions,
        nicolas=nic,
        status=filecontent("status", 3500),
        project=filecontent("project", 9500),
        versions=[version(x) for x in c.all("select * from versions where edition=? order by seq desc", eid)],
        scripts=c.all("select id,seq,origin,created,hash from scripts where edition=? order by seq desc", eid),
        reviews=c.all("select * from reviews where edition=? order by rowid desc", eid),
        comments=c.all("select * from comments where edition=? order by resolved,sec,created desc", eid),
        events=c.all("select * from events where edition=? order by id desc limit 80", eid),
        siblings=c.all("select id,format,label from editions where project=?", e["project"]),
        jobs=jobresults,
        hypotheses=c.all("select * from hypotheses where edition=? order by created desc", eid),
        voices=c.all("select id,state,credits,created from voices where edition=? order by created desc", eid),
    )


def settings(c):
    from .connections import link_status

    return dict(
        services=link_status(),
        receipts=c.all(
            "select network,substr(hash,1,12) hash,value,note from receipts where edition is null or note!=''"
        ),
        backup=c.config("backup"),
        free=round(__import__("shutil").disk_usage(DATA).free / 1024**3),
        archived=c.all("select id,title from projects where archived=1"),
    )
