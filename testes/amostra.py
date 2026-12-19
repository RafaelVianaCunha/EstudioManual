"""Repete a prévia editorial revista em dados separados, sem serviços pagos."""

from pathlib import Path
import sys, os

root = Path(__file__).resolve().parents[1]
os.environ["ESTUDIO_DATA"] = str(root / "output" / "prova-tema")
sys.path.insert(0, str(root))
from estudio.workflow import *

assert not PROD


def roteiro():
    plano = [
        (
            "Sua bexiga nem encheu. Por que já deu vontade de fazer xixi?",
            3,
            8.35,
            10.18,
            "Urina se acumulando dentro da bexiga, com espaço acima.",
            "2",
            "",
        ),
        (
            "Olha como a parede dela se estica.",
            6,
            20.35,
            22.35,
            "A câmera contorna a parede muscular se expandindo.",
            "1",
            "",
        ),
        (
            "Enquanto enche, a bexiga já manda sinais pro cérebro.",
            4,
            12,
            15.99,
            "Pulsos sobem em direção ao cérebro. Ainda há espaço na bexiga.",
            "1, 2",
            "toque",
        ),
        (
            "E de onde vem todo esse xixi?",
            1,
            0,
            1.55,
            "Os dois rins aparecem ligados à bexiga.",
            "1",
            "passagem",
        ),
        (
            "Os rins filtram o sangue e produzem a urina.",
            1,
            1.55,
            3.99,
            "Enquadramento dos rins se aproxima.",
            "1",
            "",
        ),
        (
            "Ela desce por esses dois tubos até a bexiga.",
            2,
            4,
            7.99,
            "A câmera segue uma gota pelo ureter até a bexiga.",
            "1",
            "bolha",
        ),
        (
            "E o aviso pode chegar bem antes de ela ficar cheia.",
            4,
            12.12,
            15.98,
            "A câmera volta a mostrar os sinais e o espaço restante.",
            "1, 2",
            "silencio",
        ),
    ]
    shots = [
        dict(text=t, scene="urina-" + str(n), action=a, source=s, fx=fx, **{"in": b, "out": e})
        for t, n, b, e, a, s, fx in plano
    ]
    return normalize(
        dict(
            blank(),
            shots=shots,
            hook=shots[0]["text"],
            shortCount=len(shots),
            cover="Já deu vontade?",
            audience="Quem já se perguntou por que sente vontade de fazer xixi com espaço na bexiga.",
            promise="Mostrar o sinal que começa enquanto a bexiga está enchendo e o caminho da urina.",
            question="Por que pode dar vontade antes de a bexiga ficar cheia?",
            hypothesis="Mostrar o espaço vazio junto com o primeiro sinal pode segurar a atenção até a resposta. Conferir a retenção entre 3 e 9 s.",
            sources=[
                dict(
                    url="https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works",
                    note="Os rins produzem urina, os ureteres a levam à bexiga, que se expande e envia sinais ao cérebro durante o enchimento.",
                ),
                dict(
                    url="https://dynamichealth.nhs.uk/help-and-advice/pelvic-health/bladder-health/",
                    note="A vontade costuma surgir antes da capacidade total. O volume e a sensação variam.",
                ),
            ],
            limits="Representação esquemática. Não diagnosticar urgência nem recomendar tempo para segurar a urina.",
            caption="Siga @manualdeserhumano\n\nPor que a vontade pode chegar antes de a bexiga encher? Acompanhe o caminho do xixi desde os rins.",
        )
    )


if __name__ == "__main__":
    setup()
    doc = roteiro()
    assert not script_issues(doc, "manual")["blocked"]
    folder = DATA / ("amostra-" + ident("m"))
    print(folder, flush=True)
    voice, qa = render.generate(folder, doc, "short", "manual", "vertical", doc["question"])
    print(qa["meta"]["duration"], qa["issues"], voice)
    assert not qa["blocked"] and not json.loads(read(folder / "falas.json")).get("estimated")
    write(DATA / "aprovacao-tecnica.txt", folder.name)
