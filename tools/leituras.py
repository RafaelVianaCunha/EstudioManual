"""Incorpora conferências locais por catálogo e link verificados. Nenhuma chamada externa."""

import argparse
from estudio.performance import measure
from estudio.distribution import confirm_link, checked_link
from estudio.db import *


def ingest(c, doc):
    account = next((k for k, v in ACCOUNTS.items() if v == doc.get("perfil")), None)
    require(account, "Confira o perfil.")
    links = c.config("insight_links", {})
    log = []

    def register(n, network, link, pub, when, stats, origin, insight=""):
        edition = c.one("SELECT id FROM editions WHERE catalog=?", n)
        require(edition, "Confira o número na videoteca.")
        e = c.get_edition(edition["id"])
        require(e["account"] == account and e["format"] == "vertical", "Confira o vínculo com o perfil.")
        p = c.one(
            "select * from posts where edition=? and network=? and state not in ('cancelled','superseded')",
            e["id"],
            network,
        )
        if p:
            require(
                not p["url"] or checked_link(network, p["url"], account) == link, "O link diverge do catálogo."
            )
            if pub and p["published"]:
                require(date(pub) == date(p["published"]), "Data de publicação divergente.")
        if not p or p["state"] != "published" or pub and not p["published"]:
            pid = confirm_link(c, e, dict(network=network, url=link, published=pub))
        else:
            pid = p["id"]
        if insight:
            require(insight.isdigit() and 6 < len(insight) < 30, "ID de mídia inválido.")
            page = "https://www.instagram.com/insights/media/" + insight + "/"
            require(links.get(pid, page) == page, "ID de mídia divergente.")
            links[pid] = page
        if not c.one("SELECT * FROM measurements WHERE post=? and observed=?", pid, stamp(date(when))):
            c.set(
                "posts",
                pid,
                origin=origin,
                updated=now(),
                note="Link conferido no perfil pela publicação e pela legenda. O arquivo original enviado à rede pode ser uma edição anterior.",
            )
            c.event(e["id"], "Medição", "Leitura registrada via " + origin + ".")
        mid = measure(c, pid, when, stats, origin)
        log.append((n, network, mid, pid))

    for n, code, mediaid, pub, when, stats in doc.get("instagram", []):
        require(len(doc["campos"]) == len(stats), "Confira o cabeçalho.")
        register(
            n,
            "instagram",
            f"https://www.instagram.com/reel/{code}/",
            pub,
            when,
            dict(zip(doc["campos"], stats)),
            "Instagram · Insights",
            mediaid,
        )
    for n, code, pub, when, stats in doc.get("tiktok", []):
        register(
            n,
            "tiktok",
            f"https://www.tiktok.com/{ACCOUNTS[account]}/video/{code}",
            pub,
            when,
            stats,
            "TikTok Studio" if "likes" in stats else "TikTok · Perfil",
        )
    c.store("insight_links", links)
    return log


if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument("entrada")
    a.add_argument("--confirmar", action="store_true")
    opt = a.parse_args()
    with db(True) as c:
        print(ingest(c, json.loads(Path(opt.entrada).read_text())))
        if not opt.confirmar:
            c.rollback()
            print("Simulação. Nenhum indicador salvo.")
