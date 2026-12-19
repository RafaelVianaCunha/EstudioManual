"""Sinais datados. Buscas, manchetes e contadores observados permanecem separados."""

from email.utils import parsedate_to_datetime
from concurrent.futures import ThreadPoolExecutor, as_completed
from xml.etree import ElementTree as XML
from .db import *
import requests

TRENDS = "https://trends.google.com/trending/rss?geo=BR"
TEMAS = {
    "Sono e rotina": "sono OR insônia OR cansaço OR ronco",
    "Corpo e hábitos": "corpo humano OR pele OR hábitos OR intestino",
    "Saúde da mulher": "menopausa OR menstruação OR ginecologia OR gravidez",
    "Saúde pública": "dengue OR mpox OR gripe OR vacinação",
    "Atividade física": "exercício OR caminhada OR saúde cardiovascular",
    "Alimentação": "nutrição OR metabolismo OR alimentação saudável",
}


def feed(term):
    if term == "@trends":
        return TRENDS
    query = url.urlencode(dict(q="(" + term + ") when:7d", hl="pt-BR", gl="BR", ceid="BR:pt-419"))
    return "https://news.google.com/rss/search?" + query


def load_rss(term):
    res = requests.get(
        feed(term),
        timeout=(6, 14),
        headers={"User-Agent": "EstudioManual/1.0 (RSS reader)"},
        allow_redirects=False,
    )
    res.raise_for_status()
    raw = res.content
    require(
        len(raw) <= 2_500_000 and b"<!ENTITY" not in raw.upper() and b"<!DOCTYPE" not in raw.upper(),
        "Feed inválido.",
    )
    out = []
    for a in XML.fromstring(raw).findall("./channel/item")[:45]:
        title = " ".join(a.findtext("title", "").split())[:400]
        src = a.findtext("source", "")[:120]
        if src and title.endswith(" - " + src):
            title = title[: -len(src) - 3]
        link = a.findtext("link", "")
        if term == "@trends":
            src = "Google Trends Brasil"
            link = "https://trends.google.com/trends/explore?geo=BR&q=" + url.quote(title)
        if (
            not title
            or not link.startswith(("https://news.google.com/", "https://trends.google.com/"))
            or len(link) > 2900
        ):
            continue
        try:
            published = stamp(parsedate_to_datetime(a.findtext("pubDate")))
        except Exception:
            continue
        if date(published) > date(now()) + dt.timedelta(minutes=10):
            continue
        heat = a.findtext("{https://trends.google.com/trending/rss}approx_traffic", "")
        out.append(
            dict(
                title=title,
                source=src,
                url=link,
                published=published,
                heat=heat,
                feed="trends" if term == "@trends" else "news",
            )
        )
    return out


def save_rows(c, term, rows):
    t = now()
    for row in rows:
        extra = row.get("extra", {})
        sid = "r_" + digest(row["url"])[:22]
        old = c.one("SELECT * FROM signals WHERE id=?", sid)
        terms = sorted(set((old["term"].split("|") if old else []) + [term]))
        c.execute(
            """INSERT INTO signals(id,feed,term,title,url,source,published,heat,found,last,extra) VALUES(?,?,?,?,?,?,?,?,?,?,?)
                    ON CONFLICT(id) DO UPDATE SET last=excluded.last,term=excluded.term,heat=excluded.heat,extra=excluded.extra,title=excluded.title,published=excluded.published""",
            (
                sid,
                row["feed"],
                "|".join(terms),
                row["title"],
                row["url"],
                row["source"],
                row["published"],
                row["heat"],
                t,
                t,
                dump(extra),
            ),
        )
        if "views" in extra:
            c.execute("INSERT OR IGNORE INTO samples VALUES(?,?,?)", (sid, t, extra["views"]))
    return len(rows)


def refresh(term="", emit=lambda *a: None):
    term = clean(term, 110, "assunto")
    if term:
        require("|" not in term, "Busque um tema por vez.")
    jobs = {term: term} if term else {"Buscas no Brasil": "@trends", **TEMAS}
    report = dict(at=now(), counts={}, errors=[], term=term)
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = {pool.submit(load_rss, q): label for label, q in jobs.items()}
        for i, f in enumerate(as_completed(futures)):
            label = futures[f]
            emit(6 + i * 88 / len(jobs), "Consultando " + label)
            try:
                rows = f.result()
            except Exception:
                try:
                    rows = load_rss(jobs[label])
                except Exception:
                    report["errors"].append(label)
                    continue
            with db(True) as c:
                report["counts"][label] = save_rows(c, label, rows)
    require(report["counts"], "As fontes não responderam. Os resultados anteriores foram mantidos.")
    with db(True) as c:
        c.store("search" if term else "radar", report)
    report["message"] = f"{len(report['counts'])} consultas concluídas. " + (
        "Confira as fontes indisponíveis." if report["errors"] else "Sinais atualizados."
    )
    return report


def video_search(term, emit=lambda *a: None):
    from .connections import youtube, duration

    term = clean(term, 110, "assunto", 2)
    emit(5, "Validando o acesso do canal")
    api = youtube()[0]
    after = stamp(date(now()) - dt.timedelta(days=7))
    emit(20, "Procurando vídeos recentes em português")
    res = (
        api.search()
        .list(
            part="id",
            q=term,
            regionCode="BR",
            relevanceLanguage="pt",
            order="viewCount",
            type="video",
            maxResults=24,
            publishedAfter=after,
            safeSearch="strict",
        )
        .execute()
    )
    ids = [row["id"]["videoId"] for row in res["items"]]
    rows = []
    if ids:
        emit(68, "Buscando duração e visualizações")
        for item in (
            api.videos().list(part="statistics,snippet,contentDetails", id=",".join(ids)).execute()["items"]
        ):
            s = item["snippet"]
            stat = item.get("statistics", {})
            if "viewCount" not in stat or s.get("liveBroadcastContent") != "none":
                continue
            rows.append(
                dict(
                    feed="youtube",
                    title=s["title"],
                    url="https://www.youtube.com/watch?v=" + item["id"],
                    published=s["publishedAt"],
                    source=s["channelTitle"],
                    heat="",
                    extra=dict(
                        views=int(stat["viewCount"]), seconds=duration(item["contentDetails"]["duration"])
                    ),
                )
            )
    with db(True) as c:
        save_rows(c, term, rows)
    return dict(
        message=f"{len(rows)} vídeos públicos na busca do YouTube. Filtro Brasil, com preferência por português.",
        term=term,
    )


def radar(c):
    rows = c.all(
        "SELECT * FROM signals WHERE saved=1 OR published>=? ORDER BY saved DESC,published DESC LIMIT 900",
        stamp(date(now()) - dt.timedelta(days=14)),
    )
    eps = c.all("select p.title,p.ref,e.id from projects p join editions e on p.id=e.project")
    seen = set()
    unique = []
    for row in rows:
        row["extra"] = json.loads(row["extra"])
        k = key(row["title"])
        if (row["feed"], k) in seen and not row["saved"]:
            continue
        seen.add((row["feed"], k))
        row["topics"] = row["term"].split("|")
        row["exists"] = next((e["id"] for e in eps if e["ref"] == row["url"] or key(e["title"]) == k), None)
        if row["feed"] == "youtube":
            history = c.all("select at,views from samples where signal=? order by at desc limit 120", row["id"])
            if history:
                latest = history[0]
                older = next(
                    (m for m in history[1:] if (date(latest["at"]) - date(m["at"])).total_seconds() >= 1800),
                    None,
                )
                if older:
                    delta = (date(latest["at"]) - date(older["at"])).total_seconds() / 3600
                    row["extra"]["rate"] = round((latest["views"] - older["views"]) / delta)
                    row["extra"]["span"] = round(delta, 1)
        unique.append(row)
    return dict(items=unique, last=c.config("radar"), terms=list(TEMAS), groups=clusters(unique))


SUBJECTS = [
    ("Saúde urinária", "urinari|urina|xixi|bexiga|cistite|incontinencia"),
    ("Menopausa", "menopausa|climaterio|terapia hormonal|perimenopausa"),
    ("Ciclo menstrual", "menstrua|endometriose|colica|ovula|mioma|sindrome dos ovarios"),
    (
        "Gravidez e fertilidade",
        "fertilidade|embriao|gravidez|gravid[ao]|engravid|gestante|gestacao|ovulos|parto normal|fertilizacao",
    ),
    ("Saúde íntima", "vulva|vagin|candidiase|herpes genital|hpv|lubrificacao|ginecolog"),
    (
        "Contágio e prevenção",
        "mpox|variola dos macacos|virus|vacin|contagio|covid|herpes|bronquiolite|sarampo|coqueluche|influenza",
    ),
    ("Insetos e picadas", "mosquito|picada|dengue|zika|piolho|chikungunya|aedes|borrachudo"),
    (
        "Alimentação",
        "proteina|nutriente|alimento|alimentacao|fibras|frutas|refrigerante|bebida|fome|acucar|calorias|dieta|vitamina|ultraprocessad",
    ),
    ("Sono", "insonia|sono|dormir|ronco|acordar|cochilo|apneia|exaustao"),
    (
        "Peso e metabolismo",
        "perder peso|emagrec|gordura|obesidade|tireoide|retatrutida|semaglutida|tirzepatida|diabetes|glicose|metaboli",
    ),
    (
        "Coração e circulação",
        "hipertensao|infarto|coracao|vasos sanguineos|circulacao|avc|pressao arterial|arritmia|cardiovascular",
    ),
    (
        "Pele e cabelo",
        "pele|cabelo|espinha|espinho|queimadura|exposicao solar|bronzeamento|suor|melanoma|protetor solar",
    ),
    (
        "Movimento e exercício",
        "exercicio|musculacao|joelho|caminhada|atividade fisica|sedentarismo|treino|corrida|postura|coluna|reflexo",
    ),
    (
        "Cérebro e sentidos",
        "cerebro|memoria|dor de cabeca|enxaqueca|neurolog|olfato|vertigem|labirintite|ouvido|tontura|nariz|visao|audicao",
    ),
    ("Digestão", "intestin|gastrit|estomago|refluxo|digestao|microbiota|prisao de ventre|figado|enjoo"),
    (
        "Curiosidades do corpo",
        "corpo humano|corpohumano|anatomia|reflexo|saliva|sangue|ossos|pele humana|respiracao|antibiotico",
    ),
]


def subject(title):
    t = key(title)
    return next((title for title, expr in SUBJECTS if re.search(r"\b(?:" + expr + ")", t)), "Outros assuntos")


def clusters(rows):
    groups = {}
    for row in rows:
        title = subject(row["title"])
        row["subject"] = title
        if title == "Outros assuntos":
            continue
        group = groups.setdefault(
            title, dict(title=title, feeds=set(), sources=set(), signals=[], last=row["published"])
        )
        group["feeds"].add(row["feed"])
        group["sources"].add(row["source"].strip().lower())
        group["signals"].append(row["id"])
        group["last"] = max(group["last"], row["published"])
    result = [{**g, "feeds": sorted(g["feeds"]), "sources": len(g["sources"])} for g in groups.values()]
    return sorted(result, key=lambda g: (len(g["feeds"]), g["sources"], g["last"]), reverse=True)
