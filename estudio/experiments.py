"""Testes editoriais ligados a uma medição escolhida, sem atualizar a referência a cada coleta."""

from .db import clean, require, now, ident, json, date, dt, stamp
from .performance import indicators, LABELS

METRICS = {
    **LABELS,
    **{
        k + "PerK" + suffix: f"{label} por mil {denominator}"
        for k, label in (("shares", "envios"), ("follows", "seguidores"), ("saves", "salvos"))
        for suffix, denominator in (
            ("Viewers", "espectadores"),
            ("Views", "visualizações"),
            ("", "contas alcançadas"),
        )
    },
}
METRICS.pop("curve")


def baseline(c, mid, metric, e):
    r = c.one(
        """SELECT m.id,m.data,m.post,m.observed,m.hours,p.account,p.edition,p.state,p.network,
                 v.meta,b.format,a.title FROM measurements m JOIN posts p ON p.id=m.post
                 JOIN versions v ON v.id=p.version JOIN editions b ON b.id=p.edition
                 JOIN projects a ON a.id=b.project WHERE m.id=?""",
        mid,
    )
    require(
        r and r["account"] == e["account"] and r["format"] == e["format"],
        "Escolha uma referência do mesmo perfil e formato.",
    )
    require(metric in METRICS, "Selecione uma métrica válida.")
    r["seconds"] = json.loads(r.pop("meta"))["duration"]
    values = indicators(json.loads(r.pop("data")), r["seconds"])
    require(metric in values and r["hours"] is not None, "Falta a métrica ou o horário nesta leitura.")
    r["value"] = values[metric]
    return r


def register(c, eid, d):
    e = c.get_edition(eid)
    m = clean(d.get("baseline"), 100, "medição", 3)
    k = clean(d.get("metric"), 48, "métrica", 1)
    src = baseline(c, m, k, e)
    require(src["state"] == "published", "Use uma leitura de vídeo publicado.")
    require(e["goal"] and len(e["goal"]) >= 5, "Escreva a mudança que pretende testar.")
    c.insert("experiments", edition=eid, measurement=m, metric=k, created=now())
    c.insert("hypotheses", id=ident("h"), edition=eid, body=e["goal"], created=now())
    c.event(eid, "Teste editorial", f"Referência de {METRICS[k]} no {src['network']} · {src['title']}.")
    c.event(
        src["edition"],
        "Teste editorial",
        f"A pauta “{e['title']}” usa esta medição como referência de {METRICS[k]}.",
    )


def compare(c, e):
    test = c.one("SELECT * FROM experiments WHERE edition=?", e["id"])
    if not test:
        return None
    k = test["metric"]
    b = baseline(c, test["measurement"], k, e)
    margin = min(24, max(0.5, b["hours"] * 0.2))
    out = dict(metric=k, label=METRICS[k], reference=b, margin=round(margin, 3), candidate=None)
    if b["state"] != "published":
        return dict(out, reason="Confira o estado atual da publicação de referência.")
    p = c.one(
        """SELECT p.id,p.published,v.meta FROM posts p JOIN versions v ON v.id=p.version
         WHERE p.edition=? AND p.network=? AND p.account=? AND p.state='published'""",
        e["id"],
        b["network"],
        e["account"],
    )
    if not p:
        return dict(out, reason="Depois da publicação, registre o mesmo indicador nessa rede e janela.")
    if p["published"]:
        out["due"] = stamp(date(p["published"]) + dt.timedelta(hours=b["hours"]))
    seconds = json.loads(p["meta"])["duration"]
    if abs(seconds - b["seconds"]) > b["seconds"] * 0.25:
        return dict(
            out, reason="As durações diferem em mais de 25%. Veja os resultados de cada vídeo separadamente."
        )
    candidates = c.all(
        """SELECT * FROM measurements WHERE post=? AND hours IS NOT NULL
        AND abs(hours-?)<=? ORDER BY abs(hours-?),observed DESC""",
        p["id"],
        b["hours"],
        margin,
        b["hours"],
    )
    for m in candidates:
        v = indicators(json.loads(m["data"]), seconds)
        if k in v:
            out["candidate"] = dict(
                id=m["id"],
                edition=e["id"],
                hours=m["hours"],
                post=m["post"],
                value=v[k],
                observed=m["observed"],
            )
            out["delta"] = round(v[k] - b["value"], 3)
            return dict(
                out,
                reason="Compare também o assunto, a capa e a distribuição. A diferença sozinha não explica a causa.",
            )
    if candidates:
        return dict(
            out, reason="Há medições nesta janela. Falta o mesmo indicador, com a mesma base de cálculo."
        )
    return dict(out, reason="Ainda não há uma medição dentro da janela da referência.")


def related(c, eid):
    return c.all(
        """SELECT e.id,p.title,t.metric,t.measurement FROM experiments t
            JOIN measurements m ON m.id=t.measurement JOIN posts a ON a.id=m.post
            JOIN editions e ON e.id=t.edition JOIN projects p ON p.id=e.project
            WHERE a.edition=? AND p.archived=0 ORDER BY t.created DESC""",
        eid,
    )
