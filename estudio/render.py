"""Produção em diretório novo. Relógio por índice de quadro e trilha sincronizada."""

import shutil, math, tempfile, bisect, threading
import numpy as np
from .db import *
from . import graphics, scenes, sound, music
from .design import design

FPS = 30


def frame_args(t, doc, tm, account, clean=False, cover=False):
    i = max(0, bisect.bisect_right(tm["cuts"], t) - 1)
    mark = tm["lines"][i]
    row = doc["shots"][i]
    cue = tm["cues"][max(0, bisect.bisect_right(tm["starts"], t) - 1)]
    a, b = mark["cut"], mark["stop"]
    src = row.get("scene", "")
    custom = src == "novo"
    if custom:
        pack, start, end = "novo", 0, 1
    else:
        info = scenes.timing(row)
        require(info, "Escolha uma cena para a fala " + str(i + 1) + ".")
        pack, start, end = info
    # Uma ação contínua que atravessa várias falas não volta ao início a cada legenda.
    if not custom and row.get("in") is None and not row.get("native"):
        prev = i
        while (
            prev > 0
            and doc["shots"][prev - 1].get("scene") == src
            and doc["shots"][prev - 1].get("in") is None
            and not doc["shots"][prev - 1].get("native")
        ):
            prev -= 1
        after = i
        while (
            after < len(tm["lines"]) - 1
            and doc["shots"][after + 1].get("scene") == src
            and doc["shots"][after + 1].get("in") is None
            and not doc["shots"][after + 1].get("native")
        ):
            after += 1
        a = tm["lines"][prev]["cut"]
        b = tm["lines"][after]["stop"]
    frac = min(1, max(0, (t - a) / max(0.001, b - a)))
    clock = start + (end - start) * frac
    preview = dict(
        t=round(t, 6),
        time=round(clock, 6),
        tag="" if cover else row.get("label", ""),
        info=row.get("label") or doc.get("question") or doc.get("cover", ""),
        handle=ACCOUNTS[account],
        clean=clean,
        age=max(0, t - cue["start"]),
        caption=cue["text"] if cue["start"] - 0.02 <= t < cue["end"] + 0.018 else "",
        accent=cue["accent"],
        cover=doc.get("cover", "") if cover else "",
        focus=row.get("focus", 0.5),
    )
    if custom:
        preview["design"] = row["design"]
    return pack, preview


def video_encoder(w, h, out):
    return subprocess.Popen(
        [
            "ffmpeg",
            "-nostdin",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "image2pipe",
            "-framerate",
            "30",
            "-vcodec",
            "mjpeg",
            "-i",
            "-",
            "-an",
            "-c:v",
            "libx264",
            "-preset",
            "fast" if max(w, h) > 1000 else "veryfast",
            "-crf",
            "16",
            "-vf",
            "scale=out_color_matrix=bt709:out_range=tv",
            "-pix_fmt",
            "yuv420p",
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-movflags",
            "+faststart",
            str(out),
        ],
        stdin=subprocess.PIPE,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
    )


def draw_animation(path, doc, tm, account, wide, final, emit, clean=False, interval=(21, 80)):
    w, h = (1080, 1920) if final else (540, 960)
    if wide:
        w, h = h, w
    tm = dict(tm, cuts=[l["cut"] for l in tm["lines"]], starts=[q["start"] for q in tm["cues"]])
    n = tm["nframes"]

    def render(g, e, pack, frames):
        for data in g.batch(pack, frames):
            e.stdin.write(data)

    with graphics.Graphics(w, h) as engine:
        process = video_encoder(w, h, path / "animacao.mp4")
        try:
            pack = None
            batch = []
            last = -1
            for f in range(n):
                name, args = frame_args(f / FPS, doc, tm, account, clean)
                if name != pack or len(batch) >= 6:
                    if batch:
                        render(engine, process, pack, batch)
                    batch.clear()
                    percent = int(interval[0] + (interval[1] - interval[0]) * f / n)
                    if percent != last or f % 90 == 0:
                        emit(percent, f"Animando o quadro {f + 1} de {n} • {w} × {h}")
                        last = percent
                pack = name
                batch.append(args)
            if batch:
                render(engine, process, pack, batch)
            process.stdin.close()
            require(process.wait(timeout=95) == 0, "O codificador não conseguiu gravar a animação.")
        finally:
            if process.poll() is None:
                process.kill()
                process.wait()
            process.stderr.close()
        emit(interval[1], "Preparando a capa separada")
        t = min((n - 1) / 30, max(0, doc.get("coverSec", 0.66)))
        cover_pack, args = frame_args(t, doc, tm, account, cover=True)
        if final:
            write(path / "Capa.jpg", engine.batch(cover_pack, [args])[0])
    if not final:
        with graphics.Graphics(*((1920, 1080) if wide else (1080, 1920))) as engine:
            write(path / "Capa.jpg", engine.batch(cover_pack, [args])[0])


def mux(animation, soundfile, result, seconds, title):
    r = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-nostdin",
            "-y",
            "-i",
            str(animation),
            "-i",
            str(soundfile),
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            "-c",
            "copy",
            "-movflags",
            "+faststart",
            "-t",
            str(seconds),
            "-metadata",
            "title=" + title,
            "-metadata:s:a:0",
            "language=por",
            str(result),
        ],
        capture_output=True,
        timeout=120,
    )
    require(r.returncode == 0, "O FFmpeg não conseguiu unir a trilha e a animação.")


def caption(doc, account, voice):
    body = doc.get("caption", "").strip()
    if account == "manual":
        body = body.removeprefix(FIRST).strip()
        body = FIRST + "\n\n" + body
    credits = doc.get("credits", "").strip()
    extra = []
    if voice == "Faber":
        extra.append("Prévia com voz guia • Faber. Uso interno.")
    if (
        any(r["scene"].startswith("pelve-") for r in doc["shots"])
        and "10.48539/HBM853.VCFM.778" not in body + credits
    ):
        extra.append(scenes.CREDIT)
    return "\n\n".join(x for x in [body, credits, "\n".join(extra)] if x).strip()


def assets(folder, doc, tm, account, voice, title, wide):
    txt = caption(doc, account, voice)
    write(folder / "Legenda-Post.txt", txt + "\n")
    write(folder / "TikTok.txt", txt + "\n")
    write(folder / "YouTube-Shorts.txt", title + "\n\n" + txt + "\n")
    write(folder / "roteiro.txt", "\n".join(r["text"] for r in doc["shots"]) + "\n")
    write(folder / "falas.json", tm)
    write(folder / "edicao.json", doc)
    write(folder / "pt-BR.srt", sound.srt(tm, wide))
    write(
        folder / "Projeto.md",
        "# "
        + title
        + "\n\nLocução • "
        + ("Nicolas (ElevenLabs, voz sintética)" if voice == "Nicolas" else voice)
        + "\n\n"
        + doc.get("promise", "")
        + "\n\n"
        + doc.get("hypothesis", "")
        + "\n\n## Fontes para conferência\n\n"
        + "\n".join("- " + r["note"] + " " + r["url"] for r in doc.get("sources", []))
        + "\n\n## Direção por fala\n\n"
        + "\n".join(
            f"- {l['cut']:.2f} s • {r.get('action', '')} ({r['scene']})"
            for r, l in zip(doc["shots"], tm["lines"])
        )
        + "\n",
    )


def short_count(doc, goal):
    count = 0
    n = 0
    for r in doc["shots"]:
        d = len(r["text"].split()) / 2.64 + 0.16
        if count >= 2 and n + d > goal + 1.5:
            break
        n += d
        count += 1
        if n >= goal:
            break
    return max(1, count)


def preview_rows(doc, kind):
    rows = doc["shots"]
    if kind == "short":
        n = doc.get("shortCount", 0) or short_count(doc, doc.get("shortSec", 20))
        return rows[:n]
    return rows


def generate(folder, doc, kind, account, fmt, title, emit=lambda *args: None, take=None):
    from .qc import inspect

    final = kind == "final"
    wide = fmt == "horizontal"
    folder.mkdir(parents=True, exist_ok=True)
    require(not (folder / "Video.mp4").exists(), "Esta versão já existe.")
    rows = preview_rows(doc, kind)
    require(rows, "Inclua uma fala antes de renderizar.")
    for row in rows:
        plan = scenes.LIB.get(row["scene"], {})
        if plan.get("imported"):
            require(account == plan["account"], "Um dos planos importados pertence a outro perfil.")
    require(
        all(r["scene"] in scenes.LIB or r["scene"] == "novo" and r.get("design") for r in rows),
        "Há uma cena sem modelo. Escolha um plano do acervo ou crie a animação 3D.",
    )
    require(
        shutil.disk_usage(folder).free > 1500 * 1024**2, "Separe pelo menos 1,5 GB de espaço para renderizar."
    )
    d = dict(doc, shots=rows)
    emit(3, "Conferindo o texto e a narração")
    if account == "rafaela" and (final or take):
        from .recorder import performance_audio

        require(take, "Escolha uma tomada gravada no Voz em Cena.")
        pcm, starts, ends, estimated = performance_audio(rows, take)
        voice = "Dra. Rafaela"
    elif final:
        pcm, starts, ends, estimated = sound.nicolas(rows)
        voice = "Nicolas"
    else:
        pcm, starts, ends, estimated = sound.faber(rows, emit)
        voice = "Faber"
    tm = sound.timing(rows, pcm, starts, ends, estimated)
    require(tm["duration"] <= 1250, "A narração excede o limite de 20 minutos desta estação.")
    sound.write_wav(folder / "voz.wav", pcm)
    del pcm
    assets(folder, d, tm, account, voice, title, wide)
    emit(17, "Sincronizando legendas, trilha e cortes")
    music.soundtrack(folder, tm, rows, d.get("music", "leve"))
    music.encode(folder, tm["duration"])
    presenter = account == "rafaela"
    draw_animation(folder, d, tm, account, wide, final, emit, clean=presenter)
    source = folder / "animacao.mp4"
    if presenter:
        from .recorder import compose_doctor

        emit(81, "Ajustando a guia e a câmera da Dra. Rafaela")
        source = compose_doctor(folder, tm, take, wide, final, rows)
    mux(source, folder / "mix.m4a", folder / "Video.mp4", tm["duration"], title)
    emit(85, "Verificando vídeo, áudio, resolução, bordas e fluidez")
    qa = inspect(folder / "Video.mp4", folder, folder / "Capa.jpg", tm, final, wide)
    write(folder / "qa.json", qa)
    write(
        folder / "Estado.md",
        f"# {title}\n\n{voice} • {tm['duration']:.2f} s • {tm['nframes']} quadros.\n\nVersão para revisão no Estúdio Manual. Sem autorização de postagem.\n",
    )
    return voice, qa


def files(folder):
    return {
        k: folder / name
        for k, name in {
            "cover": "Capa.jpg",
            "sheet": "resumo.jpg",
            "cc": "pt-BR.srt",
            "caption": "Legenda-Post.txt",
            "tiktok": "TikTok.txt",
            "youtube": "YouTube-Shorts.txt",
            "project": "Projeto.md",
            "status": "Estado.md",
            "script": "roteiro.txt",
            "timeline": "falas.json",
            "qa": "qa.json",
            "plan": "edicao.json",
            "voice": "voz.wav",
            "guide": "animacao.mp4",
            "start": "abertura.mp4",
            "loop": "loop.mp4",
        }.items()
        if (folder / name).is_file()
    }
