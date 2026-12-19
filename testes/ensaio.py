"""Prova optativa com a autenticação local do Codex. Sem ElevenLabs ou postagem."""

from pathlib import Path
import os, sys

root = Path(__file__).resolve().parents[1]
os.environ["ESTUDIO_DATA"] = str(root / "output" / "prova-guiada")
sys.path.insert(0, str(root))
from estudio.jobs import *

assert not PROD and DATA.parent == BASE / "output"
setup()
with db(True) as c:
    eid = create(
        c,
        "Uma toalha pode transmitir mpox?",
        "manual",
        "vertical",
        32,
        brief="Abre com uma toalha de banho amarela e outra azul em suportes separados. O que muda se a gente dividir a toalha? Mostrar o tecido em detalhe e distinguir do contato direto, a via principal. Fechar com uma única orientação prática sem alarmismo. Não associar uma cor à possibilidade de transmitir. Não colocar números de risco. No banheiro usar os planos banho-1, banho-2, banho-3 ou banho-4 conforme a ação. Para contato direto usar mpox-9. Use apenas os planos que têm ação correspondente.",
    )
    e = c.get_edition(eid)
print(eid, flush=True)
d = dict(
    rev=e["rev"],
    edition=eid,
    doc=blank(),
    model="luna",
    notes="Conferir orientações do Ministério da Saúde brasileiro. Uma frase curta por plano, no máximo 8 falas de 8 a 14 palavras. Nunca repetir a resposta.",
)
r = enqueue("guided", d)
print(r, flush=True)
start()
Q.join()
with db() as c:
    result = c.get("jobs", r["job"])
    print(result["state"], result["message"])
    x = json.loads(result["result"])
    if x:
        write(DATA / "teste.json", x)
        for s in x["proposal"]["shots"]:
            print(s["scene"], s["text"])
        print(x.get("trial"))
        print(DATA / "trabalhos" / r["job"] / "ensaio" / "Video.mp4")
    assert x.get("trial") and not x["trial"]["blocked"]
    assert not c.one("select 1 from posts") and not c.one("select 1 from voices")
    assert not c.one("select 1 from versions") and not c.one("select 1 from reviews")
