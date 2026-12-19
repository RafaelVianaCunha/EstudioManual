"""Um episódio tem vários formatos. Cada decisão pertence a uma única versão."""

from . import scenes, design, sound, library, render, qc
from .db import *

KINDS = {
    "short": "POC curta",
    "full": "POC completa",
    "take": "Montagem com a médica",
    "final": "Full HD",
    "legacy": "Arquivo do acervo",
}
STEPS = {
    "script": {
        "hook": "A ação inicial revela uma pergunta que o vídeo responde.",
        "proof": "Conferi as afirmações, fontes e limites do que pode ser dito.",
        "return": "Há uma descoberta e um motivo real para enviar ou salvar.",
    },
    "short": {
        "silent": "Assisti sem som. O começo funciona sem capa parada.",
        "clear": "Entendi o que a imagem demonstra.",
        "delivery": "Ouvi a narração e revisei as palavras difíceis.",
    },
    "full": {
        "arc": "Acompanhei o vídeo inteiro. A promessa é resolvida.",
        "geometry": "Revisei cortes, anatomia, gestos e bordas.",
        "pace": "Conferi a voz, a trilha, a leitura e as pausas.",
        "proof": "As afirmações e as referências foram verificadas.",
    },
    "take": {
        "voice": "Ouvi a tomada inteira, inclusive o começo e o fim.",
        "sync": "A imagem acompanha a fala e o recorte está natural.",
        "doctor": "A Dra. Rafaela revisou e aprovou esta montagem.",
    },
    "final": {
        "sync": "Comparei o vídeo inteiro com a prévia aprovada.",
        "branding": "Conferi perfil, capa separada, legendas, créditos e direitos.",
        "audio": "Ouvi a voz, a trilha e a passagem do fim para o início.",
        "proof": "Revisei as informações de saúde, o contexto e as fontes.",
    },
}
ACTIVE_STATES = ("queued", "running", "cancelling")


def blank():
    return dict(
        hooks=[],
        promise="",
        audience="",
        question="",
        hypothesis="",
        takeaway="",
        sources=[],
        caption="",
        credits="",
        cover="",
        coverSec=0.8,
        medical=True,
        limits="",
        music="leve",
        shortSec=20,
        shortCount=0,
        shots=[],
    )


def normalize(raw):
    require(isinstance(raw, dict), "Roteiro inválido.")
    d = blank()
    for k in (
        "promise",
        "audience",
        "question",
        "hypothesis",
        "takeaway",
        "limits",
        "credits",
        "caption",
        "cover",
        "hook",
    ):
        d[k] = clean(raw.get(k, ""), 5000 if k == "caption" else 100 if k == "cover" else 2000, k)
    d["medical"] = raw.get("medical") is not False
    d["music"] = raw.get("music", "leve")
    require(d["music"] in ("leve", "calma", "pulso", "sem"), "Escolha uma trilha.")
    d["shortSec"] = number(raw.get("shortSec", 20), 5, 45, "tempo da POC")
    d["coverSec"] = number(raw.get("coverSec", 0.8), 0, 1200, "segundo da capa")
    hooks = raw.get("hooks", [])
    require(isinstance(hooks, list) and len(hooks) <= 8, "Revise a quantidade de ganchos.")
    d["hooks"] = [clean(x, 360, "gancho") for x in hooks]
    sources = raw.get("sources", [])
    require(isinstance(sources, list) and len(sources) <= 50, "Revise as referências.")
    for src in sources:
        require(isinstance(src, dict), "Confira o formato das fontes.")
        d["sources"].append(
            dict(url=hyperlink(src.get("url", "")), note=clean(src.get("note", ""), 1600, "fato e limite"))
        )
    rows = raw.get("shots", [])
    require(isinstance(rows, list) and len(rows) <= 300, "Use até 300 falas.")
    for i, a in enumerate(rows):
        require(isinstance(a, dict), "Confira a fala " + str(i + 1) + ".")
        r = {
            k: clean(a.get(k, ""), n, k)
            for k, n in [
                ("text", 520),
                ("action", 1300),
                ("spoken", 520),
                ("scene", 50),
                ("fx", 30),
                ("source", 130),
                ("label", 78),
            ]
        }
        require(
            r["scene"] in scenes.LIB or r["scene"] in ("", "novo"),
            "Selecione outra cena na fala " + str(i + 1) + ".",
        )
        require(r["fx"] in ("", "passagem", "toque", "batida", "bolha", "silencio"), "Confira os efeitos.")
        if r["scene"] == "novo" and a.get("design"):
            r["design"] = design.design(a["design"])
        if r["scene"] in scenes.LIB and a.get("in") is not None:
            s = scenes.LIB[r["scene"]]
            r["in"] = number(a["in"], s["start"] - 0.001, s["end"] - 0.019, "entrada do plano")
            r["out"] = number(a["out"], r["in"] + 0.018, s["end"] + 0.001, "saída do plano")
        orig = a.get("native")
        if (
            isinstance(orig, dict)
            and r["scene"] in scenes.LIB
            and orig.get("scene") == r["scene"]
            and a.get("in") is None
        ):
            require(
                not scenes.LIB[r["scene"]].get("imported"),
                "Use a entrada e a saída para recortar um plano importado.",
            )
            limit = scenes.PACK_TIME[scenes.LIB[r["scene"]]["pack"]]
            start = number(orig["start"], 0, limit - 0.025, "entrada da cena")
            end = number(orig["end"], start + 0.024, limit + 0.02, "saída da cena")
            r["native"] = {"scene": r["scene"], "start": start, "end": end}
        if a.get("focus") is not None:
            r["focus"] = number(a["focus"], 0, 1, "foco")
        if a.get("presenter"):
            require(a["presenter"] in ("on", "off"), "Escolha como exibir a médica.")
            r["presenter"] = a["presenter"]
        d["shots"].append(r)
    d["shortCount"] = int(number(raw.get("shortCount", 0), 0, len(rows), "falas da prévia"))
    return d


def script_issues(d, account):
    issues = []

    def issue(reason, line=None, block=False):
        issues.append(dict(label=reason, line=line, level="block" if block else "review"))

    if not d.get("shots"):
        issue("Insira as falas e a ação de cada plano.", block=True)
    if d.get("medical", True) and not any(s["url"] and s["note"] for s in d.get("sources", [])):
        issue("Registre ao menos uma fonte e a afirmação que ela sustenta.", block=True)
    if not d.get("cover"):
        issue("Escreva a pergunta da capa.", block=True)
    if not d.get("promise"):
        issue("Resuma a descoberta prometida.", block=True)
    if not d.get("hypothesis"):
        issue("Qual mudança você pretende testar e como vai medir?")
    if not d.get("audience"):
        issue("Defina quem teria motivo para compartilhar.")
    sections = []
    count = 0
    cta = 0
    seq = 0
    for i, r in enumerate(d.get("shots", [])):
        line = i + 1
        if not r["text"]:
            issue("Falta a fala.", line, True)
        if not r.get("action"):
            issue("Descreva a ação visível.", line, True)
        if not r.get("scene"):
            issue("Escolha um plano ou indique uma cena nova.", line, True)
        plan = scenes.LIB.get(r.get("scene"))
        if plan and plan.get("imported"):
            if account != plan["account"]:
                issue("Este plano pertence a outro perfil. Escolha outra imagem.", line, True)
            if min(plan["width"], plan["height"]) < 1080:
                issue("A cena veio de um arquivo com resolução abaixo de Full HD. Confira a nitidez.", line)
            secs = r.get("out", plan["end"]) - r.get("in", 0)
            if secs * 1.9 < len(r["text"].split()) / 2.64:
                issue("O trecho é curto para a fala. Verifique se o movimento ficou lento.", line)
        if r.get("scene") == "novo" and not r.get("design"):
            issue("Cena autoral ainda sem modelo 3D.", line, True)
        if len(r["text"].split()) > 22:
            issue("Fala longa. Faça o teste de leitura em voz alta.", line)
        if r["text"] and key(r["text"]) in sections:
            issue("A mesma fala já apareceu. Confirme se é uma retomada intencional.", line)
        sections.append(key(r["text"]))
        if re.search(
            r"\b(siga|segue|salva|salve|compartilh[ae]|manda|mande|curta|comenta|inscreva)\b", key(r["text"])
        ):
            cta += 1
        if i == 0 and re.search(
            r"^(oi |ola |bom dia|voce sabia|no video de hoje|siga |segue )", key(r["text"])
        ):
            issue("Teste abrir com o gesto ou a consequência.", line)
        if r.get("source") and any(
            int(n) > len(d["sources"]) or int(n) < 1 for n in re.findall(r"\d+", r["source"])
        ):
            issue("A referência indicada não corresponde à lista.", line)
        if d.get("medical", True) and not r.get("source") and re.search(r"\d", r["text"]):
            issue("Associe esta informação numérica à fonte.", line)
        seq = (
            seq + 1
            if i and d["shots"][i - 1].get("scene") == r.get("scene") and r.get("scene") != "novo"
            else 1
        )
        if seq == 4:
            issue("Quatro falas no mesmo plano. Confira se há uma transformação.", line)
        count += len(r["text"].split())
    if cta > 1:
        issue("Há mais de um convite. Confira se vale manter todos.")
    from .editorial import alignments

    for line, message in alignments(d):
        issue(message, line)
    if "@corpooculto3d" in d.get("caption", "").lower():
        issue("A legenda menciona o perfil antigo.", block=True)
    if account == "rafaela" and "@manualdeserhumano" in d.get("caption", "").lower():
        issue("A legenda traz o perfil de outro canal.", block=True)
    if account == "manual" and "@drarafaelatinoco" in d.get("caption", "").lower():
        issue("A legenda traz o perfil de outro canal.", block=True)
    from .editor import on_brand

    if not on_brand([d.get("caption"), d.get("shots"), d.get("cover")], account):
        issue(
            "Este roteiro mistura a identidade das duas contas. Confira as falas e a descrição das cenas.",
            block=True,
        )
    return dict(
        words=count,
        seconds=round(count / 2.64 + len(d.get("shots", [])) * 0.16, 1),
        issues=issues,
        blocked=any(x["level"] == "block" for x in issues),
    )


def create_topic(c, d):
    acct = d.get("account", "manual")
    title = d.get("title", "")
    existing = c.all("select title from projects where account=? and archived=0", acct)
    require(
        not any(key(x["title"]) == key(title) for x in existing),
        "Esta pauta já existe. Abra a produção para criar outro formato ou uma revisão.",
    )
    signal = d.get("signal")
    ref = d.get("ref", "")
    if signal:
        ref = c.get("signals", signal)["url"]
    eid = create(
        c,
        title,
        acct,
        d.get("format", "vertical"),
        d.get("target", 60),
        d.get("brief", ""),
        ref,
        signal or "",
        goal=d.get("goal", ""),
    )
    if d.get("baseline"):
        from .experiments import register

        register(c, eid, d)
    return eid


def fork(c, e, d):
    fmt = d.get("format", e["format"])
    target = d.get("target", e["target"])
    isnew = d.get("newTopic", False)
    label = clean(d.get("label", ""), 60, "identificação")
    if not isnew and fmt == e["format"] and not label:
        label = "Revisão " + str(c.one("select count(1) n from editions where project=?", e["project"])["n"])
    new = create(
        c,
        d.get("title", e["title"]),
        e["account"],
        fmt,
        target,
        d.get("brief", e["brief"]),
        e["ref"],
        source=e["id"],
        project=None if isnew else e["project"],
        label=label,
        goal=e["goal"],
    )
    if d.get("copyScript", True) and e["script"]:
        record_script(c, new, script_data(c, e["script"]), "Cópia para revisão")
    return new


def edit_topic(c, e, d):
    title = clean(d.get("title", e["title"]), 180, "título", 2)
    timestr = d.get("due", "")
    c.set(
        "projects",
        e["project"],
        title=title,
        brief=clean(d.get("brief", e["brief"]), 10000, "ideia"),
        ref=hyperlink(d.get("ref", e["ref"])),
        priority=int(number(d.get("priority", e["priority"]), 0, 2)),
        owner=clean(d.get("owner", ""), 90, "responsável"),
        goal=clean(d.get("goal", ""), 600, "meta"),
        due=stamp(date(timestr)) if timestr else "",
        updated=now(),
    )
    c.execute("update editions set rev=rev+1,updated=? where project=?", (now(), e["project"]))
    c.set("editions", e["id"], target=int(number(d.get("target", e["target"]), 5, 1200, "duração")))
    c.event(e["id"], "Pauta", "Dados da pauta atualizados. O título e o briefing valem para todos os formatos.")


def script_data(c, sid):
    if not sid:
        return blank()
    s = c.get("scripts", sid)
    body = {**blank(), **json.loads(s["body"])}
    if s["origin"] in ("Videoteca", "Projeto original"):
        v = c.one("select * from versions where script=?", sid)
        if v:
            enrich_legacy(body, v, c.get_edition(s["edition"]))
    return body


def enrich_legacy(d, v, e):
    # Vínculo pelo diretório de projeto, nunca por palpite a partir de texto.
    packs = json.loads((BASE / "motor/acervo/index.json").read_text())
    files = json.loads(v["files"])
    pack = next((k for k, sub in packs.items() if "/" + sub + "/" in v["video"]), None)
    marks = []
    # A animação tem seu próprio relógio. O áudio da versão final pode ter outra duração.
    if not pack and "/FullHD-Nicolas/" in v["video"]:
        for k, sub in packs.items():
            if not k.endswith("4") or "/" + sub.split("/")[0] + "/FullHD-Nicolas/" not in v["video"]:
                continue
            data = scenes.NEW.get(k, {}).get("timeline", [])
            if data and [m["digest"] for m in data] == [digest(m["text"].strip()) for m in d["shots"]]:
                pack = k
    if "/MosquitoJS/Vertical-Nicolas/" in v["video"]:
        pack = "mos"
    if pack and scenes.NEW.get(pack, {}).get("timeline"):
        info = scenes.NEW[pack]["timeline"]
        if [m["digest"] for m in info] == [digest(m["text"].strip()) for m in d["shots"]]:
            marks = [dict(t, text=r["text"]) for t, r in zip(info, d["shots"])]
        else:
            pack = None
    elif pack in ("mos", "wide"):
        loc = (
            PROJECTS
            / "MosquitoJS"
            / ("Vertical-Nicolas" if pack == "mos" else "YouTube-Nicolas")
            / "voz/cenas.json"
        )
        try:
            marks = json.loads(read(loc, 500000))["lines"]
        except (ValueError, KeyError, Problem):
            marks = []
        if [m["text"].strip() for m in marks] != [r["text"].strip() for r in d["shots"]]:
            marks = []
        if marks:
            d.update(
                cover="Por que ele escolhe você?", promise=e["title"], shortCount=render.short_count(d, 20)
            )
    elif pack in scenes.PACK_TIME and "timeline" in files:
        try:
            marks = json.loads(read(local(files["timeline"]), 500000))["lines"]
        except (ValueError, KeyError, Problem):
            marks = []
    if pack in scenes.PACK_TIME and marks:
        options = [x for x in scenes.LIB.values() if x["pack"] == pack]
        for idx, (r, m) in enumerate(zip(d["shots"], marks)):
            if r["text"].strip() != m["text"].strip():
                continue
            scene = min(
                options,
                key=lambda x: min(abs(m["start"] - x["start"]), abs(m["start"] - x["end"]))
                if not x["start"] <= m["start"] <= x["end"]
                else -1,
            )
            r.update(scene=scene["id"], action=scene["name"])
            limit = scenes.PACK_TIME[pack]
            # Vínculo à linha de tempo do original. Mantém também cortes internos de uma fala.
            start = max(m["start"] - 0.063, (marks[idx - 1]["end"] + m["start"]) * 0.5) if idx else 0
            stop = (
                max(marks[idx + 1]["start"] - 0.063, (m["end"] + marks[idx + 1]["start"]) * 0.5)
                if idx + 1 < len(marks)
                else limit
            )
            if start < stop <= limit + 0.01:
                r["native"] = dict(scene=scene["id"], start=round(start, 4), end=round(stop, 4))
    if e["catalog"] == 51 and v["kind"] == "final":
        d.update(
            shortCount=6,
            cover="Qual ainda transmite?",
            promise="Comparar fases de uma mesma lesão ao longo do tempo.",
            audience="Quem tem dúvida ao ver a casquinha.",
            hypothesis="Conferir a retenção após a resposta aos 5 segundos e a segunda pergunta aos 9 segundos.",
        )
    if pack in scenes.NEW:
        c = scenes.NEW[pack]["cover"]
        d.update(
            cover=" ".join(c[:2]),
            coverSec=float(c[2]),
            promise=e["title"],
            shortCount=render.short_count(d, 22),
        )
    elif e["catalog"] in (56, 57, 58, 59, 60, 61):
        d.update(
            cover=e["title"].split("•")[-1].strip(), promise=e["title"], shortCount=min(len(d["shots"]), 18)
        )


def save_script(c, e, raw, origin):
    body = normalize(raw)
    if e["script"] and digest(body) == c.get("scripts", e["script"])["hash"]:
        c.execute("delete from drafts where edition=?", (e["id"],))
        return e["script"]
    return record_script(c, e["id"], body, origin)


def validation(d, account):
    r = script_issues(d, account)
    first = render.preview_rows(d, "short")
    r["count"] = len(first)
    r["openingReady"] = not script_issues(dict(d, shots=first), account)["blocked"]
    return r


def approved_prefix(c, e, d):
    # Pode-se escrever a segunda metade sem perder a abertura já vista e aprovada.
    for v in c.all(
        "select * from versions where edition=? and kind='short' and origin='Estúdio' order by seq desc",
        e["id"],
    ):
        if not c.approved(v["id"]) or not v["script"]:
            continue
        before = normalize(script_data(c, v["script"]))
        first = render.preview_rows(before, "short")
        if (
            first
            and d["shots"][: len(first)] == first
            and before["music"] == d["music"]
            and len(d["shots"]) >= len(first)
        ):
            return v
    return None


def review_requirements(e, v):
    k = v["kind"] if v else "script"
    fields = dict(STEPS.get(k, STEPS["final"]))
    if k == "short":
        fields["image"] = "A imagem representa a ação da fala sem depender da legenda."
    if k == "full":
        fields["original"] = (
            "Cada cena tem função clara e reconhecível. Conferi as cenas novas e removi as genéricas."
        )
    if v and json.loads(v["qa"]).get("issues"):
        fields["alerts"] = "Assisti aos trechos sinalizados e conferi os avisos."
    if e["account"] == "rafaela" and k == "final":
        fields["doctor"] = "A Dra. Rafaela aprovou o vídeo e o uso desta tomada."
    if k == "full" and e["account"] == "manual":
        fields["render"] = "Autorizo finalizar esta versão em Full HD. O uso de créditos é confirmado à parte."
    if k == "take":
        fields["render"] = "Autorizo finalizar esta montagem em Full HD."
    return fields


def review(c, e, d):
    item = e["current"] or e["script"]
    require(item and item == d.get("item"), "A versão em revisão mudou. Abra a mais recente.")
    decision = d.get("decision")
    require(decision in ("approved", "changes"), "Escolha aprovar ou solicitar ajustes.")
    txt = clean(d.get("text", ""), 2200, "comentário", 3 if decision == "changes" else 0)
    v = c.get("versions", e["current"]) if e["current"] else None
    s = c.get("scripts", e["script"]) if e["script"] else None
    scope = review_requirements(e, v)
    if decision == "approved":
        require(
            not c.one("select edition from drafts where edition=?", e["id"]),
            "Há edições locais. Salve ou descarte as mudanças antes de aprovar.",
        )
        require(
            not c.one("select id from comments where item=? and resolved=0", item),
            "Resolva as observações abertas antes de aprovar.",
        )
        require(all(d.get("checks", {}).get(k) is True for k in scope), "Conclua a revisão desta versão.")
        if v:
            valid_version(v)
            qa = json.loads(v["qa"])
            if v["kind"] in ("legacy", "final"):
                require(
                    qa.get("checked") and qa.get("hash") == v["hash"],
                    "Rode a verificação do arquivo antes de aprovar.",
                )
            require(not qa.get("blocked"), "Resolva as falhas técnicas e gere uma nova versão.")
        else:
            report = validation(json.loads(s["body"]), e["account"])
            require(report["openingReady"], "Resolva as pendências da abertura e das fontes antes de aprovar.")
            if report["blocked"]:
                txt = ("Abertura aprovada para POC. O restante ainda tem pendências. " + txt).strip()
    else:
        c.execute(
            "update posts set state='superseded',updated=? where edition=? and state='planned'",
            (now(), e["id"]),
        )
    c.insert(
        "reviews",
        id=ident("a"),
        edition=e["id"],
        item=item,
        decision=decision,
        checks=dump(list(scope) if decision == "approved" else []),
        hash=review_key(v) if v else s["hash"],
        text=txt,
        created=now(),
    )
    c.touch(e["id"])
    stage = KINDS.get(v["kind"], "Vídeo") if v else "Roteiro"
    c.event(e["id"], stage, ("Aprovado. " if decision == "approved" else "Ajustes solicitados. ") + txt)


def comment(c, e, d):
    item = d.get("item")
    v = c.one("select * from versions where id=? and edition=?", item, e["id"])
    require(
        v or c.one("select id from scripts where id=? and edition=?", item, e["id"]),
        "A versão não pertence a esta produção.",
    )
    sec = (
        number(d["sec"], 0, json.loads(v["meta"])["duration"] + 0.05, "segundo")
        if v and d.get("sec") is not None
        else None
    )
    c.insert(
        "comments",
        id=ident("n"),
        edition=e["id"],
        item=item,
        sec=sec,
        text=clean(d.get("text"), 2000, "nota", 1),
        created=now(),
    )
    if c.approved(item) and item in (e["current"], e["script"]):
        c.insert(
            "reviews",
            id=ident("a"),
            edition=e["id"],
            item=item,
            decision="changes",
            checks="[]",
            hash="",
            text="Nova observação após a aprovação.",
            created=now(),
        )
        c.execute(
            "update posts set state='superseded',updated=? where edition=? and state='planned'",
            (now(), e["id"]),
        )
    c.touch(e["id"])


def assert_approved(c, e, item):
    r = c.review(item)
    require(r and r["decision"] == "approved", "Aprove a versão atual antes de seguir.")
    if item.startswith("s_"):
        s = c.get("scripts", item)
        require(s["edition"] == e["id"] and s["hash"] == r["hash"], "O roteiro foi alterado.")
    else:
        v = c.get("versions", item)
        require(v["edition"] == e["id"] and review_key(v) == r["hash"], "A revisão pertence a outro arquivo.")
        valid_version(v)
    require(not c.one("select id from comments where item=? and resolved=0", item), "Há observações abertas.")
    require(
        not c.one("select edition from drafts where edition=?", e["id"]), "Há mudanças de roteiro sem salvar."
    )


def allowed(c, e, kind):
    require(not e["archived"], "Reative esta pauta para continuar.")
    sid = e["script"]
    v = c.get("versions", e["current"]) if e["current"] else None
    if kind == "short":
        require(sid and not v, "Salve uma nova versão do roteiro para produzir a abertura.")
        assert_approved(c, e, sid)
        return
    if kind == "full":
        require(sid, "Cadastre as falas e os planos antes de produzir.")
        doc = normalize(script_data(c, sid))
        require(
            not script_issues(doc, e["account"])["blocked"],
            "Conclua os planos da segunda parte antes da POC completa.",
        )
        if not v and sid:
            assert_approved(c, e, sid)
            v = approved_prefix(c, e, doc)
        require(v and v["kind"] == "short", "Produza e aprove a POC curta primeiro.")
    elif kind == "take":
        require(
            e["account"] == "rafaela" and v and v["kind"] in ("full", "take") and e["take"].startswith("{"),
            "Selecione uma gravação do Voz em Cena.",
        )
        if v["kind"] == "take":
            # Regravação com base na mesma guia. A montagem anterior não concede aprovação à nova.
            root = c.get("versions", v["parent"])
            while root["kind"] == "take":
                root = c.get("versions", root["parent"])
            require(root["kind"] == "full" and root["script"] == sid, "Confira a guia da gravação.")
            assert_approved(c, e, root["id"])
            return
    elif kind == "final":
        require(sid, "Inclua o roteiro e as cenas antes de finalizar.")
        require(
            not script_issues(normalize(script_data(c, sid)), e["account"])["blocked"],
            "Complete a direção de cena e as referências antes do Full HD.",
        )
        needed = "take" if e["account"] == "rafaela" else "full"
        require(v and v["kind"] == needed, "É preciso aprovar a prévia completa da montagem antes do Full HD.")
        if needed == "take":
            require(
                e["take"].startswith("{") and json.loads(v["qa"]).get("takeKey") == digest(e["take"]),
                "Confira a nova tomada na prévia antes de finalizar.",
            )
    else:
        raise Problem("Etapa inválida.")
    assert_approved(c, e, v["id"])


def next_kind(e, v, approved):
    if not approved:
        return ""
    if not v:
        return "short"
    if v["kind"] == "short":
        return "full"
    if v["kind"] == "full":
        return "take" if e["account"] == "rafaela" else "final"
    if v["kind"] == "take":
        return "final" if json.loads(v["qa"]).get("takeKey") == digest(e["take"]) else "take"
    return ""


def preview_signature(e, doc):
    """O ensaio inclui a capa, os créditos e os dados da abertura. O restante pode evoluir."""
    source = dict(doc, shots=render.preview_rows(doc, "short"))
    return digest([e["id"], e["account"], e["format"], e["title"], source])


def matching_trial(c, e, doc):
    key = preview_signature(e, doc)
    for j in c.all(
        "select id,result from jobs where edition=? and kind='guided' and state='done' order by updated desc limit 24",
        e["id"],
    ):
        trial = json.loads(j["result"]).get("trial", {})
        if trial.get("blocked", True) or trial.get("signature") != key or trial.get("voice") != "Faber":
            continue
        folder = DATA / "trabalhos" / j["id"] / "ensaio"
        if (folder / "Video.mp4").is_file() and trial.get("files"):
            return dict(id=j["id"], trial=trial)


def preserve_trial(source, dest):
    from shutil import copy2

    src = DATA / "trabalhos" / source["id"] / "ensaio"
    trial = source["trial"]
    assets = render.files(src)
    sums = dict(trial["files"], video=trial["sha"])
    assets["video"] = src / "Video.mp4"
    if set(assets) != set(sums) or not {"qa", "cover", "voice", "plan", "timeline", "guide"} <= set(assets):
        return None
    if any(p.is_symlink() or not p.is_file() or hashed(p) != sums[name] for name, p in assets.items()):
        return None
    qa = json.loads(assets["qa"].read_text())
    if qa["hash"] != trial["sha"] or qa.get("blocked", True):
        return None
    dest.mkdir(parents=True, exist_ok=False)
    for name, p in assets.items():
        copy2(p, dest / p.name)
        require(
            hashed(dest / p.name) == sums[name],
            "O ensaio foi alterado durante a cópia. Gere uma POC novamente.",
        )
    return qa


def rendered(eid, rev, kind, emit, authorize=None, rerender=False):
    with db() as c:
        e = c.active(eid, rev)
        allowed(c, e, kind)
        require(e["script"], "Cadastre o roteiro e as cenas desta montagem.")
        doc = normalize(script_data(c, e["script"]))
        trial = matching_trial(c, e, doc) if kind == "short" and not rerender else None
        rows = render.preview_rows(doc, kind)
        parent = e["current"]
        if kind == "full" and not parent:
            parent = approved_prefix(c, e, doc)["id"]
        require(
            not script_issues(dict(doc, shots=rows), e["account"])["blocked"],
            "Complete a direção do roteiro. Para uma prévia antiga, abra uma revisão e indique os planos.",
        )
        take = json.loads(e["take"]) if e["take"].startswith("{") and kind in ("take", "final") else None
    if kind == "final" and e["account"] == "manual" and not sound.existing_voice(rows)[0]:
        require(
            authorize and authorize == sound.nic_key(rows),
            "Confirme a nova narração do Nicolas antes de finalizar.",
        )
        emit(2, "Solicitando a tomada autorizada do Nicolas")
        sound.buy_voice(eid, e["script"], rows, authorize)
    path = DATA / "producoes" / eid / ident(kind)
    review = None
    if trial:
        emit(15, "Verificando se cada arquivo coincide com o ensaio exibido")
        review = preserve_trial(trial, path)
    reused = bool(review)
    if reused:
        voice = "Faber"
    else:
        voice, review = render.generate(path, doc, kind, e["account"], e["format"], e["title"], emit, take)
    if take:
        review.update(takeKey=digest(e["take"]), take=take["name"])
        write(path / "qa.json", review)
    emit(99, "Registrando os arquivos e a revisão")
    with db(True) as c:
        current = c.get_edition(eid)
        active = (
            e["rev"] == current["rev"]
            and not current["archived"]
            and not c.one("select edition from drafts where edition=?", eid)
        )
        vid = add_version(
            c,
            eid,
            kind,
            path / "Video.mp4",
            render.files(path),
            KINDS[kind],
            voice,
            "Estúdio",
            e["script"],
            parent,
            qa=review,
            activate=active,
        )
        note = (
            "Amostra conferida e guardada como POC curta. Aguarda revisão."
            if reused
            else "Nova versão pronta para revisar."
        )
        c.event(
            eid,
            KINDS[kind],
            note if active else "Versão preservada no histórico. A pauta mudou durante o processamento.",
        )
    return dict(
        version=vid,
        active=active,
        reused=reused,
        message=note if active else "Nova versão no histórico. A edição ativa foi preservada.",
    )
