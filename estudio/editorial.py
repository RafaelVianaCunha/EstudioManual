"""Sinais de montagem para revisão. As pistas nunca atribuem uma nota de viralização."""

from .common import key
from . import scenes
import re


# Vocabulário literal das imagens. Não classifica pessoas, diagnósticos ou condições.
def tokens(text):
    tokens = set()
    for word in key(text).split():
        if word in {
            "outra",
            "outro",
            "ainda",
            "quando",
            "muito",
            "falar",
            "duas",
            "aqui",
            "apenas",
            "pode",
            "deixar",
            "como",
            "esse",
            "essa",
            "entre",
            "estava",
            "partir",
            "antes",
            "fazem",
            "depois",
            "fazer",
            "voce",
            "tambem",
            "vamos",
            "mesmo",
            "mesma",
            "desde",
            "estiver",
            "maior",
            "pessoa",
            "parte",
            "tempo",
            "primeiro",
            "segundo",
            "dentro",
            "olhar",
            "saber",
            "dividir",
            "junto",
            "assim",
            "esquerda",
            "direita",
            "pouco",
            "onde",
            "cada",
            "fora",
            "mais",
            "perto",
            "volta",
            "tudo",
            "agora",
            "assim",
            "seguir",
            "essa",
            "outra",
            "saude",
            "deve",
            "mostrar",
            "todos",
            "fica",
            "conta",
            "sinal",
            "forma",
            "contrario",
            "atraves",
        }:
            continue
        if word.endswith("oes"):
            word = word[:-3] + "ao"
        if len(word) > 4:
            word = word.removesuffix("s")
        if len(word) >= 4 or word in (
            "mao",
            "sol",
            "mar",
            "sai",
            "dor",
            "gás",
            "ovo",
            "gato",
            "dente",
            "tosse",
        ):
            tokens.add(word)
    return tokens


def alignments(doc):
    shots = doc.get("shots", [])
    content = []
    cues = []
    for shot in shots:
        content.append(tokens(shot.get("text", "")))
        name = scenes.LIB.get(shot.get("scene"), {}).get("name", "")
        cues.append(tokens(name + " " + shot.get("action", "")))
    issues = []
    for i, words in enumerate(content):
        if not words or words & cues[i] or shots[i].get("native"):
            continue
        for j in (i + 1, i - 1):
            if j < 0 or j >= len(shots) or shots[i].get("scene") == shots[j].get("scene"):
                continue
            if words & cues[j] and content[j] & cues[i] and not content[j] & cues[j]:
                if j > i:
                    issues.append(
                        (
                            i + 1,
                            f"Confira se as imagens das falas {i + 1} e {j + 1} foram trocadas. A fala cita “{sorted(words & cues[j])[0]}” no plano vizinho.",
                        )
                    )
                break
    return issues


def draft_notes(doc, target):
    shots = doc["shots"]
    notes = [msg for _, msg in alignments(doc)]
    n = sum(len(s["text"].split()) for s in shots)
    if n < target * 1.83:
        notes.append(
            f"As {n} palavras ficaram curtas para {target} s. Mire {round(target * 2.45)} palavras se houver informação nova útil nas fontes. Evite repetir ou esticar."
        )
    if n > target * 3.02:
        notes.append(
            "O texto está longo para a duração desejada. Corte repetições e mantenha as ressalvas essenciais."
        )
    for i, s in enumerate(shots):
        if re.search(
            r"\b(quantificad[oa]|ministerio da saude aponta|de acordo com|nao e possivel quantificar|dados disponibilizados|as evidencias indicam|a literatura|nao ha dados suficientes|possibilidade de transmissao|a resposta curta e)\b",
            key(s["text"]),
        ):
            notes.append(
                f"Fala {i + 1} soa como um relatório. Reescreva em palavras do dia a dia sem esconder limites importantes."
            )
    if any(len(s["text"].split()) > 17 for s in shots):
        notes.append("Divida as frases compridas em pensamentos curtos que acompanhem as ações.")
    return notes
