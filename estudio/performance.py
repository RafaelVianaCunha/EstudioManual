"""Leituras cumulativas, janelas independentes, retenção e aprendizado por publicação."""

import statistics, csv, io
from .db import *

COUNTS = (
    "views",
    "reach",
    "likes",
    "comments",
    "shares",
    "saves",
    "followers",
    "impressions",
    "viewers",
    "interactions",
    "engaged",
    "profileActivity",
)
PCT = (
    "retention3",
    "retention5",
    "retention9",
    "retention15",
    "completion",
    "ctr",
    "skip",
    "avgPercent",
    "nonFollowers",
    "nonFollowerInteractions",
)
MEASURES = (
    COUNTS
    + PCT
    + (
        "watchSec",
        "curve",
    )
)
LABELS = dict(
    views="visualizações",
    reach="contas alcançadas",
    likes="curtidas",
    comments="comentários",
    shares="compartilhamentos",
    saves="salvamentos",
    followers="seguidores",
    impressions="impressões",
    watchSec="tempo médio em segundos",
    retention3="retenção aos 3 s",
    retention5="retenção aos 5 s",
    retention9="retenção aos 9 s",
    retention15="retenção aos 15 s",
    avgPercent="porcentagem média vista",
    completion="conclusão",
    ctr="taxa de cliques",
    skip="taxa de pulo",
    curve="curva",
    viewers="espectadores",
    interactions="interações",
    engaged="contas com engajamento",
    profileActivity="atividade no perfil",
    nonFollowers="visualizações de não seguidores",
    nonFollowerInteractions="interações de não seguidores",
)


def normalize_metrics(data, seconds):
    require(isinstance(data, dict), "Informe os dados da rede.")
    out = {}
    for k in MEASURES:
        v = data.get(k)
        if v is None or v == "":
            continue
        if k == "curve":
            require(isinstance(v, list) and 2 <= len(v) <= 800, "Use pelo menos dois pontos na curva.")
            curve = []
            for xy in v:
                require(isinstance(xy, list) and len(xy) == 2, "Use pares de segundo e porcentagem.")
                sec = number(xy[0], 0, seconds + 0.25, "segundo")
                y = number(xy[1], 0, 10000, "porcentagem")
                require(not curve or sec > curve[-1][0], "Ordene a curva por tempo, sem segundos repetidos.")
                curve.append([round(sec, 3), round(y, 3)])
            out[k] = curve
        elif k in COUNTS:
            x = number(v, 0, 1e13, LABELS[k])
            require(x.is_integer(), "Use números inteiros para " + LABELS[k] + ".")
            out[k] = int(x)
        else:
            out[k] = round(
                number(
                    v,
                    0,
                    100
                    if k in ("skip", "ctr", "completion", "nonFollowers", "nonFollowerInteractions")
                    else 10000,
                    LABELS[k],
                ),
                3,
            )
    require(out, "Informe pelo menos uma métrica. Se a rede não informar um valor, deixe o campo vazio.")
    return out


def measure(c, pid, observed, data, origin="Manual", hours=None):
    p = c.get("posts", pid)
    require(p["state"] == "published", "Vincule as métricas a uma publicação confirmada.")
    v = c.get("versions", p["version"])
    obs = date(observed) if observed else date(now())
    require(obs < date(now()) + dt.timedelta(minutes=5), "Uma medição não pode ser feita no futuro.")
    if p["published"]:
        hours = (obs - date(p["published"])).total_seconds() / 3600
    if hours is not None and hours != "":
        hours = round(number(hours, 0, 1e6, "horas no ar"), 3)
    else:
        hours = None
    vals = normalize_metrics(data, json.loads(v["meta"])["duration"])
    obs = stamp(obs)
    old = c.one("select * from measurements where post=? and observed=?", pid, obs)
    if old:
        if dump(vals) == old["data"]:
            return old["id"]
        raise Problem("Já existe uma medição nesse instante. Confira o horário ou registre uma leitura nova.")
    return c.insert(
        "measurements",
        id=ident("m"),
        post=pid,
        observed=obs,
        hours=hours,
        data=dump(vals),
        origin=origin,
        created=now(),
    )


def indicators(m, seconds):
    obj = m.copy()
    for base, suffix in [("reach", "PerK"), ("viewers", "PerKViewers"), ("views", "PerKViews")]:
        if m.get(base, 0) > 0:
            for k, metric in [("shares", "shares"), ("followers", "follows"), ("saves", "saves")]:
                if k in m:
                    obj[metric + suffix] = round(m[k] * 1000 / m[base], 3)
    if "watchSec" in m and seconds and "avgPercent" not in m:
        obj["avgPercent"] = round(100 * m["watchSec"] / seconds, 2)
    if m.get("curve"):
        curve = m["curve"]
        for t in (3, 5, 9, 15):
            x, y = min(curve, key=lambda xy: abs(xy[0] - t))
            if abs(x - t) <= 0.6:
                obj.setdefault("retention" + str(t), y)
        segments = [
            dict(start=x, end=b, points=round(y - r, 2)) for (x, y), (b, r) in zip(curve, curve[1:]) if y > r
        ]
        if segments:
            obj["drop"] = max(segments, key=lambda v: v["points"])
    return obj


def performance(c):
    links = c.config("insight_links", {})
    data = c.all("""SELECT m.*,p.network,p.account,p.edition,p.published,p.version,p.url,e.format,e.catalog,
        projects.title,v.meta FROM measurements m JOIN posts p ON p.id=m.post JOIN versions v ON v.id=p.version
        JOIN editions e ON e.id=p.edition JOIN projects ON projects.id=e.project WHERE p.state='published'
        ORDER BY m.observed DESC""")
    for d in data:
        d["insight"] = links.get(d["post"], "")
        d["seconds"] = json.loads(d.pop("meta"))["duration"]
        d["data"] = json.loads(d["data"])
        d["values"] = indicators(d["data"], d["seconds"])
    for a in data:
        # Cada vídeo comparável participa no máximo uma vez, na idade mais próxima.
        others = {}
        if a["hours"] is not None:
            for b in data:
                if b["post"] == a["post"] or b["hours"] is None:
                    continue
                if any(a[k] != b[k] for k in ("account", "network", "format")):
                    continue
                if abs(a["seconds"] - b["seconds"]) > a["seconds"] * 0.25:
                    continue
                gap = abs(a["hours"] - b["hours"])
                if gap > max(0.5, min(24, a["hours"] * 0.2)):
                    continue
                if b["post"] not in others or others[b["post"]][0] > gap:
                    others[b["post"]] = (gap, b)
        a["peers"] = [b["id"] for _, b in others.values()]
        a["comparison"] = {}
        for k, v in a["values"].items():
            if not isinstance(v, (float, int)):
                continue
            sample = [b["values"][k] for _, b in others.values() if k in b["values"]]
            if len(sample) >= 2:
                med = statistics.median(sample)
                a["comparison"][k] = dict(n=len(sample), median=round(med, 3), diff=round(v - med, 3))
        a["note"] = lesson(a)
    return data


def lesson(m):
    vals = m["values"]
    diff = m["comparison"]
    if vals.get("drop"):
        r = vals["drop"]
        return f"A maior queda entre dois pontos foi de {r['points']:g} p.p. entre {r['start']:g} e {r['end']:g} s. Reveja esse trecho com e sem áudio."
    if any(diff.get(k, {}).get("diff", 0) < -4 for k in ("retention3", "retention5", "retention9")):
        return "A permanência inicial ficou abaixo da mediana. Teste mostrar o efeito já no primeiro gesto."
    if "sharesPerK" in diff and diff["sharesPerK"]["diff"] < 0:
        return (
            "Houve menos envios por mil pessoas alcançadas. Teste um exemplo com uma utilidade mais específica."
        )
    if "followsPerK" in diff and diff["followsPerK"]["diff"] < 0:
        return "A conversão em seguidores ficou abaixo da mediana. Teste ligar o convite à próxima dúvida."
    if "sharesPerKViewers" in vals and "followsPerKViewers" in vals:
        label = lambda x: f"{x:.1f}".replace(".", ",")
        return (
            f"Para cada mil espectadores, houve {label(vals['sharesPerKViewers'])} envios e {label(vals['followsPerKViewers'])} novos seguidores."
            + (
                " Falta a curva para avaliar quais cenas mantiveram a atenção."
                if not any(k in vals for k in ("retention3", "retention5", "curve"))
                else ""
            )
        )
    if not any(k in vals for k in ("retention3", "retention5", "completion", "avgPercent", "curve")):
        return "Falta a retenção para avaliar o gancho. Visualizações sozinhas não mostram em que segundo o público saiu."
    if m["hours"] is None:
        return "Informe há quanto tempo o vídeo estava no ar para comparar com os demais."
    if not diff:
        return "Ainda não há outros dois vídeos com leituras comparáveis nesta janela."
    return "Compare a abertura dos filmes da mesma janela. Mude uma variável de cada vez."


ALIASES = {
    "post": [
        "post",
        "publicacao",
        "link",
        "url",
        "permalink",
        "link permanente",
        "post url",
        "video id",
        "identificacao da publicacao",
        "id da publicacao",
        "video",
        "video url",
    ],
    "observed": [
        "data da coleta",
        "observed",
        "coleta",
        "coletado em",
        "medicao",
        "capturado em",
        "data de medicao",
        "observado em",
    ],
    "hours": ["idade em horas", "horas no ar", "hours", "horas"],
    "views": [
        "views",
        "visualizacoes",
        "reproducoes",
        "video views",
        "plays",
        "exibicoes",
        "visualizacoes de video",
    ],
    "likes": ["likes", "curtidas", "gostos", "reacoes", "curtidas e reacoes"],
    "reach": ["alcance", "reach", "contas alcancadas", "accounts reached"],
    "viewers": ["espectadores", "visualizadores", "viewers"],
    "interactions": ["interacoes", "interactions"],
    "engaged": ["contas com engajamento", "contas engajadas", "accounts engaged"],
    "profileActivity": ["atividade no perfil", "profile activity", "atividade do perfil"],
    "nonFollowers": ["visualizacoes de nao seguidores", "non follower views"],
    "nonFollowerInteractions": ["interacoes de nao seguidores", "non follower interactions"],
    "saves": ["salvamentos", "saves", "itens salvos", "salvos", "saved"],
    "followers": [
        "seguidores",
        "seguidores ganhos",
        "follows",
        "novos seguidores",
        "inscritos",
        "subscribers gained",
    ],
    "shares": ["compartilhamentos", "envios", "shares", "shared"],
    "comments": ["comentarios", "comments"],
    "impressions": ["impressoes", "impressions"],
    "ctr": ["ctr", "taxa de cliques", "taxa de cliques de impressoes"],
    "completion": [
        "conclusao",
        "assistiram ate o fim",
        "conclusion",
        "watched full video",
        "taxa de conclusao",
    ],
    "watchSec": [
        "tempo medio s",
        "tempo medio assistido",
        "tempo medio de visualizacao",
        "average watch time",
        "duracao media da visualizacao",
        "tempo medio de reproducao",
    ],
    "avgPercent": ["porcentagem media vista", "porcentagem visualizada media", "average percentage viewed"],
    "skip": ["taxa de pulo", "skip rate", "taxa de pulos"],
    **{
        "retention" + str(t): [
            "retencao " + str(t) + "s",
            "retencao " + str(t) + " s",
            "retencao aos " + str(t) + " s",
            "retention" + str(t),
        ]
        for t in (3, 5, 9, 15)
    },
}


def parse_value(k, x):
    s = x.strip().replace("%", "").replace("\xa0", "").replace(" ", "")
    if not s or s in ("-", "—", "N/A", "--"):
        return None
    if k == "watchSec" and ":" in s:
        if not re.fullmatch(r"\d+:(?:[0-5]?\d:)?[0-5]?\d(?:[.,]\d+)?", s):
            raise ValueError("Tempo inválido")
        return sum(float(part) * 60**i for i, part in enumerate(reversed(s.replace(",", ".").split(":"))))
    if k in COUNTS and re.fullmatch(r"\d{1,3}([.,]\d{3})+", s):
        s = re.sub(r"[,.]", "", s)
    return float(s.replace(",", "."))


def csv_rows(c, txt, observed="", commit=False):
    text = clean(txt.lstrip("\ufeff"), 1_800_000, "CSV", 3)
    line = text.splitlines()[0]
    delim = max((";", ",", "\t"), key=line.count)
    rows = csv.DictReader(io.StringIO(text), delimiter=delim)
    fields = {key(y): k for k, ys in ALIASES.items() for y in ys + [k]}
    posts = c.all(
        "select posts.*,projects.title as episode from posts join editions on editions.id=posts.edition join projects on projects.id=editions.project where state='published'"
    )
    refs = {}
    for p in posts:
        for val in (
            p["id"],
            p["url"],
            p["remote"],
            url.urlsplit(p["url"]).path.rstrip("/").split("/")[-1]
            if p["url"] and p["network"] != "youtube"
            else "",
        ):
            if val:
                refs[val.rstrip("/")] = p
    out = []
    for i, row in enumerate(rows, 2):
        require(i <= 1001, "Importe no máximo mil linhas por vez.")
        vals = {fields[key(k)]: v for k, v in row.items() if k and key(k) in fields and v and v.strip()}
        ref = vals.pop("post", "").strip().rstrip("/")
        if ref.startswith("https://"):
            ref = ref.split("?")[0].rstrip("/") if "?v=" not in ref else ref.split("&")[0]
        p = refs.get(ref)
        if not p and ref.startswith("https://"):
            from .distribution import checked_link

            for p0 in posts:
                try:
                    canonical = checked_link(p0["network"], ref, p0["account"])
                except Problem:
                    continue
                if p0["url"] == canonical:
                    p = p0
                    break
        require(p, f"Linha {i}. Use o link ou ID de uma publicação já vinculada.")
        obs = vals.pop("observed", observed)
        require(obs, "Informe a data e hora da coleta.")
        hours = vals.pop("hours", None)
        try:
            numbers = {k: parse_value(k, v) for k, v in vals.items()}
        except ValueError:
            raise Problem(f"Linha {i}. Confira números, porcentagens e horários.")
        data = normalize_metrics(numbers, json.loads(c.get("versions", p["version"])["meta"])["duration"])
        item = dict(
            post=p["id"],
            title=p["episode"],
            network=p["network"],
            observed=stamp(date(obs)),
            hours=hours,
            data=data,
        )
        if commit:
            item["id"] = measure(c, p["id"], obs, data, "CSV", hours)
        out.append(item)
    require(out, "A planilha precisa de cabeçalho e pelo menos uma linha de dados.")
    return out


def paste_insights(txt):
    """Prévia bilíngue. Um número abreviado nunca vira valor exato."""
    raw = clean(txt, 90000, "texto dos Insights", 3)
    d = {}
    lookup = {key(name): field for field, items in ALIASES.items() if field in COUNTS for name in items}
    for label in ("seguidores", "followers"):
        lookup.pop(label, None)
    lookup.update(
        {
            "visualizacoes do video": "views",
            "contas que interagiram": "engaged",
            "reproducoes de video": "views",
            "comecaram a seguir": "followers",
            "seguidores obtidos": "followers",
            "pessoas que comecaram a seguir": "followers",
        }
    )
    section = None
    lines = [s.strip() for s in re.split(r"[\n\r\t:]+", raw) if s.strip()]
    pat = r"[-—]+|[0-9]+(?:[.,\u00a0 ][0-9]+)*\s*%?"
    for i, line in enumerate(lines):
        label = key(line)
        x = lines[i + 1] if i + 1 < len(lines) else ""
        m = re.fullmatch(r"(.+?)\s+(" + pat + ")", line)
        if m:
            label, x = key(m[1]), m[2]
        k = lookup.get(label)
        if k in ("interactions", "views"):
            section = k
        if label in ("nao seguidores", "non followers") and section:
            k = "nonFollowers" if section == "views" else "nonFollowerInteractions"
        if not k or not re.fullmatch(pat, x) or (k in PCT) != ("%" in x):
            continue
        if k in COUNTS and not re.fullmatch(r"\d+|\d{1,3}(?:[., \u00a0]\d{3})+", x):
            continue
        try:
            v = parse_value(k, x)
        except ValueError:
            continue
        if v is None:
            continue
        require(d.get(k, v) == v, "Há dois valores para " + LABELS[k] + ". Cole os dados de um único Reel.")
        d[k] = v
    require(
        len(d) >= 2,
        "Cole os nomes dos indicadores com os respectivos números. Valores abreviados ou ausentes ficam em branco.",
    )
    return normalize_metrics(d, 0)
