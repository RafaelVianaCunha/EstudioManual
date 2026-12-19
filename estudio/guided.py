"""Pesquisa, roteiro e prova de abertura sob demanda. Nunca muda o roteiro ou aprova a versão."""

from .workflow import *
from . import editor
from .editorial import draft_notes


def draft_opening(job, e, doc, lessons, notes, opts):
    emit = opts["emit"]

    def stage(start, stop, title):
        def update(pct, detail):
            emit(start + (stop - start) * min(100, max(0, pct)) / 100, title + " · " + detail)

        return {**opts, "emit": update}

    work = normalize(doc)
    done = []

    def outcome(message, **more):
        return dict(proposal=work, steps=done, message=message, **more)

    if work["medical"] and not any(x["note"] and x["url"] for x in work["sources"]):
        emit(3, "Procurando referências públicas e alternativas de abertura")
        work = normalize(editor.research(e, work, lessons, **stage(3, 18, "Fontes"))["proposal"])
        done.append("Pesquisa")
        if not any(x["note"] and x["url"] for x in work["sources"]):
            return outcome("Faltou uma fonte para sustentar a explicação. Revise a pesquisa.")
    if not work["shots"]:
        emit(20, "Montando o roteiro e escolhendo planos")
        if not work.get("hook") and work["hooks"]:
            work["hook"] = work["hooks"][0]
        instructions = (
            notes
            + "\nUse o melhor gancho para uma prova curta. Entregue uma primeira resposta até 8 s. O primeiro bloco terá 12 a 23 s. Economize modelos inéditos usando planos do acervo quando forem precisos. Nunca atribua uma ação que o plano não contém. Não misture os dois perfis."
        )
        try:
            work = normalize(
                editor.generate_script(e, work, lessons, instructions, **stage(20, 35, "Roteiro"))["proposal"]
            )
        except Problem as ex:
            if done:
                return outcome("Pesquisa pronta. Revise antes de continuar. " + str(ex))
            raise
        done.append("Roteiro")
        corrections = draft_notes(work, e["target"])
        if corrections:
            emit(35, "Conferindo a fala, a imagem e a duração da primeira versão")
            try:
                next_doc = normalize(
                    editor.generate_script(
                        e,
                        work,
                        lessons,
                        instructions + "\nAjustes prioritários da revisão\n" + "\n".join(corrections),
                        **stage(35, 39, "Ajustando a sequência"),
                    )["proposal"]
                )
                if next_doc["shots"] and len(draft_notes(next_doc, e["target"])) < len(corrections):
                    work = next_doc
                    done.append("Remontagem")
            except Problem:
                pass
        auto = render.short_count(work, min(22, work.get("shortSec") or 20))
        work["shortCount"] = min(work["shortCount"] or auto, auto)
    first = render.preview_rows(work, "short")
    missing = [i for i, r in enumerate(first) if r.get("scene") == "novo" and not r.get("design")]
    for j, i in enumerate(missing[:3]):
        emit(36 + 7 * j, "Desenhando a ação da fala " + str(i + 1))
        try:
            work = normalize(
                editor.design_scene(e, work, [i], notes, **stage(36 + 7 * j, 42 + 7 * j, "Cena " + str(i + 1)))[
                    "proposal"
                ]
            )
        except Problem as ex:
            return outcome("A direção da fala " + str(i + 1) + " precisa de revisão. " + str(ex))
        done.append("Cena " + str(i + 1))
    first = render.preview_rows(work, "short")
    report = script_issues(dict(work, shots=first), e["account"])
    if report["blocked"]:
        reason = next(v["label"] for v in report["issues"] if v["level"] == "block")
        return outcome(
            "Prévia pausada. " + reason + " Confira os planos da abertura e repita com o rascunho ajustado."
        )
    if report["seconds"] > 46:
        return outcome("A prévia está longa. Diminua o número de falas da POC curta no Acabamento.")
    folder = DATA / "trabalhos" / job / "ensaio"
    emit(58, "Produzindo uma amostra separada com voz guia")
    try:
        voice, qa = render.generate(
            folder, work, "short", e["account"], e["format"], e["title"], stage(58, 91, "Prévia")["emit"]
        )
    except Problem as ex:
        return outcome("O roteiro foi preservado. " + str(ex))
    done += ["Animação", "Voz guia", "Verificação técnica"]
    details = dict(
        trial=dict(
            duration=qa["meta"]["duration"],
            count=len(first),
            voice=voice,
            issues=qa["issues"],
            blocked=qa["blocked"],
            sha=qa["hash"],
            signature=preview_signature(e, work),
            files={name: hashed(p) for name, p in render.files(folder).items()},
        )
    )
    details["watch"] = draft_notes(work, e["target"])
    emit(92, "Conferindo a proposta editorial com o Codex")
    try:
        details["critique"] = editor.critique(
            e,
            work,
            notes,
            {k: qa[k] for k in ("issues", "levels", "frames") if k in qa},
            **stage(92, 99, "Crítica de texto"),
        )
        done.append("Crítica editorial")
    except Problem as ex:
        details["warning"] = "A crítica de texto ficou pendente. " + str(ex)
    return outcome(
        "Amostra pronta para avaliar. O roteiro, as fontes e a imagem ainda precisam de revisão.", **details
    )
