"""Ensaio interno com texto e módulos originais do Manual. Nenhuma ação de rede."""

from estudio.render import *
from estudio.library import legacy_script, gather


def mpox():
    p = PROJECTS / "MpoxJS/FullHD-Nicolas/Mpox-Nicolas.mp4"
    f = gather(p)
    d = legacy_script(f, read(f["caption"]))
    d.update(
        cover="Qual ainda transmite?",
        coverSec=1.13,
        question="Qual das duas?",
        promise="Voltar no tempo e comparar a mesma lesão em fases diferentes.",
        hypothesis="Conferir permanência no primeiro retorno, aos 5 s e aos 9 s.",
        audience="Quem tem dúvida ao ver a casquinha",
        shortCount=6,
    )
    # Roteiro literal. Continuidade da ação de comparação entre as três primeiras frases.
    for i, (r, n) in enumerate(
        zip(
            d["shots"],
            [
                1,
                1,
                1,
                3,
                4,
                5,
                5,
                6,
                9,
                10,
                11,
                12,
                13,
                13,
                13,
                14,
                14,
                7,
                15,
                15,
                7,
                16,
                16,
                17,
                17,
                17,
                17,
                18,
                18,
                7,
                19,
                20,
                11,
                11,
                15,
                21,
                21,
                21,
                21,
                22,
                22,
                8,
                23,
                4,
            ],
        )
    ):
        r.update(scene="mpox-" + str(n), action=scenes.LIB["mpox-" + str(n)]["name"], source="1")
        if i == 0:
            r["spoken"] = "Na éme póks, qual das duas ainda pode transmitir o vírus?"
        if i == 2:
            r["label"] = "As duas"
    return d


if __name__ == "__main__":
    from estudio import sound

    d = mpox()
    rows = d["shots"][:6]
    folder = BASE / "output/mpox"
    pcm, x, y, est = sound.faber(rows)
    tm = sound.timing(rows, pcm, x, y, est)
    print(tm["duration"], flush=True)
    sound.write_wav(folder / "voz.wav", pcm)
    assets(folder, d, tm, "manual", "Faber", "Mpox • teste interno", False)
    music.soundtrack(folder, tm, rows)
    music.encode(folder, tm["duration"])
    draw_animation(folder, d, tm, "manual", False, False, lambda i, s: print(i, s, flush=True))
    mux(
        folder / "animacao.mp4",
        folder / "mix.m4a",
        folder / "Video.mp4",
        tm["duration"],
        "Estúdio Manual • teste de abertura",
    )
