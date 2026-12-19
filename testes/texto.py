"""Ensaio optativo com a sessão local do CLI. Nunca solicita credenciais ou envia vídeos."""

from pathlib import Path
import os, sys

root = Path(__file__).resolve().parents[1]
os.environ["ESTUDIO_DATA"] = str(root / "output" / "prova-texto")
sys.path.insert(0, str(root))
from estudio.jobs import *

setup()
stamp_id = ident("teste")
with db(True) as c:
    eid = create(
        c,
        "Por que uma toalha aparece no vídeo da mpox?",
        "manual",
        "vertical",
        28,
        "Ensaio de roteiro original. Comece com a toalha no banheiro. Use ação 3D de fibras e uma resposta prática sem alarmismo. Mantenha a pergunta do título e o contexto do contato próximo.",
    )
    e = c.get_edition(eid)
d = blank()
for kind in ("research", "script", "design", "critique"):
    print(now(), kind, flush=True)
    args = dict(rev=e["rev"], edition=eid, doc=d, model="luna", notes="")
    if kind == "design":
        index = next((i for i, x in enumerate(d["shots"]) if x["scene"] == "novo"), None)
        if index is None:
            args.update(
                line=1,
                notes="Apenas para estudo visual, mostre a toalha amarela pendurada em um gancho no banheiro.",
            )
        else:
            args.update(line=index + 1)
    try:
        r = run(stamp_id, kind, args, None, lambda n, text: print(n, text, flush=True))
        write(DATA / (kind + ".json"), r)
        if "proposal" in r:
            d = r["proposal"]
        print(len(d["sources"]), len(d["shots"]), r.get("message"), flush=True)
    except Exception as ex:
        print(type(ex).__name__, str(ex)[:300], flush=True)
        if kind in ("research", "script"):
            raise
print(stamp_id, flush=True)
