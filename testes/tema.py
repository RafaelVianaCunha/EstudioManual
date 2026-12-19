"""Ensaio opcional com um tema vindo da descoberta, sem depender de um vídeo pronto."""

from pathlib import Path
import os, sys

root = Path(__file__).resolve().parents[1]
os.environ["ESTUDIO_DATA"] = str(root / "output" / "prova-tema")
sys.path.insert(0, str(root))
from estudio.jobs import *

assert not PROD and DATA.parent == BASE / "output"
setup()
with db(True) as c:
    eid = create(
        c,
        "Por que dá vontade de fazer xixi antes de a bexiga encher?",
        "manual",
        "vertical",
        35,
        brief="Comece dentro de uma bexiga que ainda tem espaço e já manda um sinal. Volte até os rins e acompanhe a urina pelo ureter. Foque na comunicação com o cérebro. Evite estatísticas, tratamentos e recomendações de tempo. Use o acervo Rins e bexiga, sem um corte para o apresentador.",
        ref="https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works",
    )
    e = c.get_edition(eid)
d = dict(
    rev=e["rev"],
    edition=eid,
    doc=blank(),
    model="luna",
    notes="Máximo de 9 falas, com linguagem brasileira natural. Identifique xixi e bexiga no primeiro plano. Não atribua sintomas a um diagnóstico. Use urina-3 e urina-4 para mostrar o enchimento e os sinais. Não acrescente números fictícios.",
)
r = enqueue("guided", d)
print(eid, r, flush=True)
start()
Q.join()
with db() as c:
    j = c.get("jobs", r["job"])
    doc = json.loads(j["result"])
    print(j["message"])
    write(DATA / "resultado.json", doc)
    if doc.get("proposal"):
        for i, s in enumerate(doc["proposal"]["shots"]):
            print(i + 1, s["scene"], s["text"])
    print("Sinais", doc.get("watch"), doc.get("warning", ""))
    print("Abertura", doc.get("trial", {}).get("duration"))
    assert not c.one("select 1 from posts") and not c.one("select 1 from voices")
    assert not c.one("select 1 from versions") and not c.one("select 1 from reviews")
    assert doc.get("trial") and not doc["trial"]["blocked"]
