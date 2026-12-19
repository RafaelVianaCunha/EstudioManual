"""Teste de integração isolado. A narração já existe no projeto aprovado da mpox.
Os cliques simulados só funcionam na base temporária desta prova. Nenhum envio externo.
"""

import tempfile, os, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
os.environ["ESTUDIO_DATA"] = str(root / "output" / "prova-sincronia")
sys.path.insert(0, str(root))
from estudio.workflow import *

assert not PROD and DATA.parent == BASE / "output"
from unittest.mock import patch

setup()


def scenario():
    with db(True) as c:
        library.index_item(c, library.catalog()[50])
        other = c.one("select id from editions where catalog=51")["id"]
        old = c.get_edition(other)
        d = normalize(script_data(c, old["script"]))
        d["shortCount"] = 6
        d["coverSec"] = 1.04
        d["sources"] = [s for s in d["sources"] if s["url"]]
        e = c.one("select id from editions where origin='studio' order by rowid desc limit 1")
        if e:
            e = e["id"]
        else:
            e = create(c, "Prova técnica de integração com a mpox", "manual", "vertical", 120)
            record_script(c, e, d, "Ensaio em banco descartável")
        print("voz existente", sound.existing_voice(d["shots"])[0], flush=True)
        assert sound.existing_voice(d["shots"])[0] and all("native" in row for row in d["shots"])
    for target in ["short", "full", "final"]:
        with db(True) as c:
            current = c.active(e)
            v = c.get("versions", current["current"]) if current["current"] else None
            if v and ["short", "full", "final"].index(v["kind"]) >= ["short", "full", "final"].index(target):
                continue
            try:
                if not c.approved(current["current"] or current["script"]):
                    allowed(c, current, target)
                    assert False, "não deve iniciar sem revisão"
            except Problem:
                pass
            if not c.approved(current["current"] or current["script"]):
                review(
                    c,
                    current,
                    dict(
                        item=current["current"] or current["script"],
                        decision="approved",
                        checks={k: True for k in review_requirements(current, v)},
                        text="SIMULAÇÃO DE TESTE",
                    ),
                )
            rev = c.get_edition(e)["rev"]

        def progress(n, text):
            if n % 5 == 0:
                print(now(), target, n, text, flush=True)

        with patch("estudio.sound.buy_voice", side_effect=AssertionError("consumo desautorizado")):
            result = rendered(e, rev, target, progress)
        with db() as c:
            v = c.get("versions", result["version"])
            q = json.loads(v["qa"])
            m = q["meta"]
            print(now(), v["kind"], q["frames"], q["issues"][:4], q["levels"], flush=True)
            assert v["voice"] == ("Nicolas" if target == "final" else "Faber")
            assert not q["blocked"] and m["width"] == (1080 if target == "final" else 540)
            assert m["fps"] == 30 and len(q["coverMatches"]) == 0
            assert valid_version(v).is_file()
            if target == "final":
                assert q["frames"] == 3600
            assert not c.one("select * from posts") and not c.one("select * from voices")
            write(DATA / ("qualidade-" + target + ".json"), q)
    print("Ciclo técnico completo sem postagem e sem crédito novo.", flush=True)


if __name__ == "__main__":
    scenario()
