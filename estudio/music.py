"""Trilha original procedural. Ritmo de fundo contínuo e acentos nos cortes do roteiro."""

import numpy as np, math, json, subprocess, re
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
from .common import *

SR = 48000


def soundtrack(folder, tm, rows, music="leve"):
    seconds = tm["duration"]
    n = tm["nframes"] * 1600
    rng = np.random.default_rng(2206)
    bed = np.zeros((n, 2), dtype="float32")

    def span(start, length):
        a = max(0, round(SR * start))
        b = min(n, a + round(SR * length))
        return slice(a, b), np.arange(max(b - a, 0), dtype="float32") / SR

    def add(sl, track, pan=0.0):
        bed[sl, 0] += track * np.sqrt(1 - pan)
        bed[sl, 1] += track * np.sqrt(1 + pan)

    def bells(start, num, d=0.48, power=0.044, pan=0.0, soft=False):
        sl, t = span(start, d)
        phase = 2 * np.pi * 440 * 2 ** ((num - 69) / 12) * t
        env = (1 - np.exp(-t * (14 if soft else 280))) * np.exp(-t * 4.4 / d) * np.minimum(1, (d - t) * 44)
        add(
            sl,
            power
            * (
                np.sin(phase)
                + 0.23 * np.sin(phase * 2.004) * np.exp(-t * 6)
                + 0.091 * np.sin(phase * 3.98) * np.exp(-t * 9)
            )
            * env,
            pan,
        )

    def brush(start, d=0.16, vol=0.026, pan=0.04, freq=2600):
        sl, t = span(start, d)
        if not len(t):
            return
        ns = sosfilt(
            butter(3, [int(freq * 0.3), freq], fs=SR, btype="bandpass", output="sos"),
            rng.standard_normal(len(t)),
        )
        add(sl, np.sin(t * np.pi / d) ** 2 * ns * vol, np.linspace(-pan, pan, len(t)))

    def beat(start, vol=0.08):
        sl, t = span(start, 0.32)
        add(
            sl,
            np.sin(2 * np.pi * (54 * t + 3.3 * (1 - np.exp(-36 * t))))
            * (1 - np.exp(-t * 290))
            * np.exp(-18 * t)
            * vol,
        )

    step = 60 / ({"leve": 123, "pulso": 132, "calma": 94}.get(music, 119))
    if music != "sem":
        chords = [(45, 52, 60, 64), (41, 53, 57, 64), (48, 55, 59, 64), (43, 50, 59, 62)]
        for i in range(math.ceil(seconds / (step * 4))):
            a = i * 4 * step
            chord = chords[(i // 2 + i % 2) % len(chords)]
            for j, num in enumerate(chord):
                bells(a + 0.009 * j, num, step * 4, 0.025 if j else 0.05, (-1) ** j * 0.23, True)
            for j in (0, 3, 6) if i % 2 == 0 else (1, 4, 7):
                k = a + j * 0.5 * step
                bells(
                    k, chord[(j + i) % 3 + 1] + 12, 0.44, 0.022 if music == "calma" else 0.033, (-1) ** j * 0.22
                )
            if music != "calma":
                for f in (0, 2, 3.5) if music == "pulso" else (0, 2):
                    beat(a + step * f, 0.067)
                for f in (1, 3):
                    brush(a + step * f, 0.106, 0.031, 0.25, 5400)
        for i, (line, row) in enumerate(zip(tm["lines"], rows)):
            t = line["cut"]
            fx = row.get("fx", "")
            if fx == "silencio":
                continue
            if fx == "passagem" or (not fx and i and rows[i - 1]["scene"] != row["scene"] and i % 3 == 1):
                brush(max(0, t - 0.095), 0.261, 0.103, (-1) ** i * 0.62, 3360)
            if fx == "toque" or (not fx and row.get("label")):
                bells(t, 81, 0.36, 0.093, -0.15)
                bells(t + 0.089, 88, 0.34, 0.063, 0.21)
            if fx == "batida":
                beat(t, 0.18)
            if fx == "bolha":
                sl, x = span(t, 0.12)
                add(sl, 0.108 * np.sin(2 * np.pi * (366 * x + 1760 * x * x)) * np.sin(np.pi * x / 0.12) ** 2)
    # Ducking suave para preservar a voz, fade antes do último quadro.
    volume = np.ones(len(bed) // 480 + 1, dtype=np.float32)
    for line in tm["lines"]:
        volume[max(0, int(line["start"] * 100) - 8) : int(line["end"] * 100) + 7] = 0.72
    volume = np.convolve(volume, np.ones(18) / 18, mode="same")
    bed *= np.repeat(volume, 480)[:n, None]
    fade = min(n // 4, round(SR * 0.3))
    bed[-fade:] *= np.linspace(1, 0, fade)[:, None]
    wavfile.write(folder / "trilha.wav", SR, (np.clip(bed, -1, 1) * 32767).astype(np.int16))


def encode(folder, seconds):
    # Mede no mesmo grafo usado na segunda passagem. Inclui o áudio em estéreo.
    cmd = [
        "ffmpeg",
        "-nostdin",
        "-hide_banner",
        "-nostats",
        "-y",
        "-i",
        str(folder / "voz.wav"),
        "-i",
        str(folder / "trilha.wav"),
        "-filter_complex",
    ]
    graph = "[0:a]aresample=48000,highpass=f=66,acompressor=threshold=0.17:ratio=1.8:attack=15:release=200:makeup=1.35,pan=stereo|c0=c0|c1=c0[v];[1:a]volume=0.48[m];[v][m]amix=inputs=2:duration=longest:normalize=0,"
    norm = "loudnorm=I=-15:TP=-1.8:LRA=8:print_format=json"
    r = subprocess.run(cmd + [graph + norm, "-f", "null", "-"], capture_output=True, text=True, timeout=300)
    require(r.returncode == 0, "Falha na medição de volume.")
    q = json.JSONDecoder().raw_decode(r.stderr[r.stderr.rfind("{") :])[0]
    require(q["input_i"] != "-inf", "A faixa de áudio está silenciosa.")
    params = ":".join("measured_" + k + "=" + q["input_" + k] for k in ["i", "tp", "lra", "thresh"])
    full = graph + norm + ":" + params + ":offset=" + q["target_offset"] + ":linear=false,aresample=48000,apad"
    r = subprocess.run(
        cmd
        + [full, "-t", str(seconds), "-c:a", "aac", "-b:a", "224k", "-ar", "48000", str(folder / "mix.m4a")],
        capture_output=True,
        text=True,
        timeout=300,
    )
    require(r.returncode == 0, "O FFmpeg não conseguiu finalizar a mixagem.")
    write(folder / "volume.json", q)
