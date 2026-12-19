"""Guia contínua de validação, voz final vinculada ao texto e legendas pelo áudio efetivo."""

import base64, importlib.util, wave, math, shutil
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt
from scipy.io import wavfile
from .db import *

RATE = 48000
VOICE_ID = "kdBvFJn5XMQbpBUY1Z4M"
NIC_PROFILE = {
    "language_code": "pt",
    "model_id": "eleven_v4",
    "seed": 13412,
    "voice_settings": {"stability": 0.50, "similarity_boost": 0.78, "speed": 1.08},
}


def write_wav(f, a):
    wavfile.write(f, RATE, (np.clip(a, -0.999, 0.999) * 32767).astype(np.int16))


def words(rows):
    return [r.get("spoken", "").strip() or r["text"].strip() for r in rows]


def narration(rows):
    text = ""
    spans = []
    for line in words(rows):
        if text:
            text += " "
        start = len(text)
        text += line
        spans.append((start, len(text)))
    return text, spans


def read_pcm(path, offset=0, seconds=None):
    cmd = ["ffmpeg", "-v", "error", "-nostdin", "-ss", str(offset), "-i", str(path), "-vn", "-map", "0:a:0"]
    if seconds:
        cmd += ["-t", str(seconds)]
    r = subprocess.run(
        cmd + ["-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, timeout=110
    )
    require(r.returncode == 0 and len(r.stdout) > 10000, "Áudio sem voz ou ilegível.")
    return np.frombuffer(r.stdout, np.float32).copy()


def envelope(a):
    n = len(a) // 480
    return np.sqrt(np.mean(a[: n * 480].reshape(n, 480) ** 2, axis=1))


def weights(text):
    return (
        sum(
            1.17 if ch in "aeiouáéíóúâêôãõ" else 0.23 if ch == " " else 4.5 if ch in ",.!?:" else 0.81
            for ch in text.lower()
        )
        + 1
    )


def estimated_starts(a, rows):
    env = envelope(a)
    w = np.array([weights(x) for x in words(rows)])
    centers = np.cumsum(w)[:-1] / sum(w) * len(env)
    starts = [0.0]
    for i, center in enumerate(centers):
        left = max(round(starts[-1] * 100) + 12, round(center - 52))
        right = min(len(env), round(center + 52))
        if right <= left:
            return [0] + [round(c * 0.01, 3) for c in centers]
        x = np.arange(left, right)
        idx = x[np.argmin(np.clip(env[left:right] * 7, 0, 1) + 0.00048 * (x - center) ** 2)]
        starts.append(idx * 0.01)
    return starts


def group_phrases(reader, texts, chunks, starts, ends):
    """Preserva a leitura corrida e remonta os tempos exatos por fala do editor."""
    cursor = 0
    grouped_starts = []
    grouped_ends = []
    for line in texts:
        sentences = reader.phonemize(line)
        stop = cursor + len(sentences)
        if not sentences or chunks[cursor:stop] != sentences:
            # Ex.: uma frase sem ponto final continuou na fala seguinte.
            # Não apresentar tempos aproximados como se viessem do sintetizador.
            return None
        grouped_starts.append(starts[cursor])
        grouped_ends.append(ends[stop - 1])
        cursor = stop
    if cursor != len(chunks):
        return None
    return grouped_starts, grouped_ends


def faber(rows, emit=lambda *a: None):
    os.environ["SHORTS_LANG"] = "pt-BR"
    home = PROJECTS.parent
    if str(home) not in sys.path:
        sys.path.insert(0, str(home))
    spec = importlib.util.spec_from_file_location("_estudio_canal", home / "estudio.py")
    studio = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(studio)
    studio.verificar_faber()
    from piper_tts import PiperVoice, SynthesisConfig

    origin = studio.TTS.parents[2] / "assets/voices/pt_BR-faber-medium.onnx"
    texts = words(rows)
    h = digest(["pt_BR-faber-medium", 1.02, 0, "rev4", texts])
    cache = DATA / "cache" / ("leitura-" + h + ".npz")
    if cache.exists():
        with np.load(cache, allow_pickle=False) as f:
            return f["pcm"], list(f["starts"]), list(f["ends"]), bool(f["estimated"])
    reader = PiperVoice.load(str(origin))
    # Leitura em uma só passagem, independente do tamanho dos blocos de legenda.
    chunks = []
    phonemes = []
    for i, a in enumerate(
        reader.synthesize(" ".join(texts), SynthesisConfig(speaker_id=0, length_scale=1 / 1.02))
    ):
        g = math.gcd(RATE, a.sample_rate)
        x = resample_poly(a.audio_float_array, RATE // g, a.sample_rate // g).astype("float32")
        active = np.flatnonzero(np.abs(x) > 0.003)
        if len(active):
            x = x[max(0, active[0] - 3100) : active[-1] + 3300]
            fade = min(len(x) // 4, 510)
            if fade:
                x[:fade] *= np.linspace(0, 1, fade)
                x[-fade:] *= np.linspace(1, 0, fade)
            chunks.append(x)
            phonemes.append(a.phonemes)
        if i % 3 == 0:
            emit(min(16, 4 + round(12 * i / len(rows))), "Faber está lendo o roteiro em português")
    require(chunks, "Nenhuma fala foi gerada.")
    parts = [np.zeros(2160, "f")]
    starts = []
    ends = []
    n = 2160
    for i, a in enumerate(chunks):
        starts.append(round(n / RATE, 4))
        n += len(a)
        ends.append(round(n / RATE, 4))
        silence = np.zeros(round((0.152 if "?" in phonemes[i][-3:] else 0.102) * RATE), "f")
        parts.extend([a, silence])
        n += len(silence)
    pcm = np.concatenate(parts + [np.zeros(12500, "f")])
    exact = group_phrases(reader, texts, phonemes, starts, ends)
    estimated = exact is None
    if exact:
        starts, ends = exact
    else:
        starts = estimated_starts(pcm, rows)
        ends = [max(s + 0.04, t - 0.05) for s, t in zip(starts, starts[1:] + [len(pcm) / RATE - 0.21])]
    np.savez_compressed(cache, pcm=pcm, starts=starts, ends=ends, estimated=estimated)
    return pcm, starts, ends, estimated


def nic_key(rows):
    return digest([VOICE_ID, NIC_PROFILE, words(rows)])


def original_assets(folder):
    if folder.parent.parent.name == "MosquitoJS":
        return folder / (
            "Nicolas.wav" if folder.parent.name == "YouTube-Nicolas" else "voice.wav"
        ), folder / "cenas.json"
    return folder / "voice.wav", folder / "lines.json"


def existing_voice(rows):
    h = nic_key(rows)
    p = DATA / "cache" / "nicolas" / h
    if all((p / x).is_file() for x in ["voice.mp3", "timing.json"]):
        return "Estúdio Manual", p
    if all(not r.get("spoken") for r in rows):
        exact = words(rows)
        for path in sorted(PROJECTS.glob("*JS/FullHD-Nicolas")) + [
            PROJECTS / "MosquitoJS" / v for v in ("Vertical-Nicolas", "YouTube-Nicolas")
        ]:
            folder = path / "voz"
            try:
                if (
                    not folder.resolve().is_relative_to(PROJECTS)
                    or read(path / "roteiro.txt", 220000).splitlines() != exact
                ):
                    continue
                audio, marks = original_assets(folder)
                if not audio.is_file() or not marks.is_file():
                    continue
                if any(f.is_symlink() for f in (marks, audio)):
                    continue
                if path.parent.name == "MosquitoJS":
                    if VOICE_ID not in read(folder / "Abertura.json", 150000):
                        continue
                elif json.loads(read(folder / "perfil.json", 180000))["id_voz"] != VOICE_ID:
                    continue
                timing = json.loads(read(marks, 800000))["lines"]
                if [f["text"].strip() for f in timing] != exact or not timing:
                    continue
                if not all(
                    0 <= r["start"] < r["end"] and (not i or r["start"] > timing[i - 1]["start"])
                    for i, r in enumerate(timing)
                ):
                    continue
                # Não reutilize uma faixa ainda em escrita por outra estação.
                rate, samples = wavfile.read(audio, mmap=True)
                duration = len(samples) / rate
                del samples
                if not -0.02 <= duration - timing[-1]["end"] <= 6:
                    continue
                return "Nicolas existente • " + path.parent.name, folder
            except (ValueError, OSError, EOFError, KeyError, TypeError, AttributeError, IndexError):
                continue
    return None, None


def buy_voice(edition, script, rows, expected):
    # Apenas após confirmação explícita da locução específica. Não há repetição automática.
    require(PROD, "O ambiente de teste não permite consumir créditos.")
    import requests

    signature = nic_key(rows)
    text, spans = narration(rows)
    require(
        0 < len(text) <= 5000 and signature == expected,
        "O texto mudou ou excede o limite de uma tomada. Confira a narração.",
    )
    if existing_voice(rows)[0]:
        return
    keyfile = Path.home() / ".config/elevenlabs/key"
    api = read(keyfile, 250) or os.getenv("ELEVENLABS_API_KEY")
    require(api, "Configure a chave do ElevenLabs no Mac.")
    d = DATA / "cache" / "nicolas" / signature
    d.mkdir(mode=0o700, parents=True, exist_ok=True)
    with db(True) as c:
        require(
            not c.one(
                "SELECT * FROM voices WHERE signature=? AND state IN ('requesting','uncertain','received')",
                signature,
            ),
            "Há uma solicitação anterior para esta mesma narração. Confira os créditos antes de tentar novamente.",
        )
        voice = c.insert(
            "voices",
            id=ident("voice"),
            edition=edition,
            script=script,
            signature=signature,
            state="requesting",
            created=now(),
        )
    state = "uncertain"
    try:
        response = requests.post(
            "https://api.elevenlabs.io/v1/text-to-speech/" + VOICE_ID + "/with-timestamps",
            headers={"xi-api-key": api},
            params={"output_format": "mp3_44100_128"},
            json=dict(text=text, **NIC_PROFILE),
            timeout=(12, 360),
            allow_redirects=False,
        )
        if response.status_code in (400, 401, 402, 403, 422, 429):
            state = "refused"
        require(
            response.status_code == 200,
            f"ElevenLabs respondeu HTTP {response.status_code}. Consulte o histórico da conta.",
        )
        obj = response.json()
        mp3 = base64.b64decode(obj["audio_base64"], validate=True)
        write(d / "voice.mp3", mp3)
        alignment = obj["alignment"]
        write(d / "marcas.json", alignment)
        credits = response.headers.get("character-cost", "")
        require(
            "".join(alignment["characters"]) == text,
            "A fala foi recebida, mas as marcações precisam de revisão. O áudio está salvo.",
        )
        write(
            d / "timing.json",
            dict(
                starts=[alignment["character_start_times_seconds"][a] for a, b in spans],
                ends=[alignment["character_end_times_seconds"][b - 1] for a, b in spans],
                text=text,
                profile=NIC_PROFILE,
                idVoice=VOICE_ID,
                hash=hashed(d / "voice.mp3"),
                credits=credits,
            ),
        )
        state = "received"
        with db(True) as c:
            c.set("voices", voice, file=relative(d / "voice.mp3"), credits=str(credits), state=state)
            c.event(
                edition,
                "Nicolas",
                "Locução recebida. "
                + (str(credits) + " créditos." if credits else "Consulte o consumo no ElevenLabs."),
            )
    except Problem:
        raise
    except Exception:
        raise Problem("Resposta incerta do ElevenLabs. Consulte o histórico de uso antes de um novo pedido.")
    finally:
        if state != "received":
            with db(True) as c:
                c.set("voices", voice, state=state)


def nicolas(rows):
    label, p = existing_voice(rows)
    require(p, "Não encontrei uma locução do Nicolas com este texto. Confirme o uso de créditos primeiro.")
    if (p / "timing.json").exists():
        info = json.loads((p / "timing.json").read_text())
        require(
            hashed(p / "voice.mp3") == info["hash"] and info["text"] == narration(rows)[0],
            "O áudio ou o texto do Nicolas mudou. Confira a versão.",
        )
        audio = read_pcm(p / "voice.mp3")
        return np.pad(audio, (0, 12000)), info["starts"], info["ends"], False
    audio, marks = original_assets(p)
    info = json.loads(marks.read_text())["lines"]
    require(
        [s["text"].strip() for s in info] == words(rows),
        "O roteiro desta gravação mudou. Confira a locução original.",
    )
    return read_pcm(audio), [s["start"] for s in info], [s["end"] for s in info], False


def frame_time(n):
    return int(math.ceil(n / 1600)) / 30


def cues_for(row, a, start, end, idx):
    line = row["text"]
    chunks = []
    words_ = line.split()
    for word in words_:
        if (
            not chunks
            or (len(chunks[-1]) + len(word) > 16 or len(chunks[-1].split()) >= 3)
            and len(chunks[-1]) > 3
        ):
            chunks.append(word)
        else:
            chunks[-1] += " " + word
    if len(chunks) > 1 and len(chunks[-1]) <= 4 and len(chunks[-2]) < 14:
        chunks[-2:] = [" ".join(chunks[-2:])]
    while len(chunks) > 1 and (end - start) / len(chunks) < 0.28:
        k = min(range(len(chunks) - 1), key=lambda i: len(chunks[i]) + len(chunks[i + 1]))
        chunks[k : k + 2] = [" ".join(chunks[k : k + 2])]
    env = envelope(a[int(start * RATE) : int(end * RATE)])
    w = np.array([weights(x) for x in chunks])
    begins = [start]
    for i, q in enumerate(np.cumsum(w)[:-1] / sum(w)):
        pos = q * (end - start)
        x = max(int((pos - 0.135) * 100), int((begins[-1] - start + 0.14) * 100))
        y = min(int((pos + 0.136) * 100), len(env))
        mark = start + pos
        if y > x:
            j = np.arange(x, y)
            mark = start + 0.01 * j[np.argmin(52 * (j * 0.01 - pos) ** 2 + np.minimum(env[j] * 4, 1))]
        begins.append(min(end - 0.07, max(begins[-1] + 0.08, mark)))
    return [
        dict(
            text=chunk,
            start=round(max(0, b - 0.041), 3),
            end=round(max(b + 0.015, e - 0.02), 3),
            line=idx,
            accent=bool(j == len(chunks) - 1 and (row.get("label") or chunk.endswith(("?", "!")))),
        )
        for j, (chunk, b, e) in enumerate(zip(chunks, begins, begins[1:] + [end]))
    ]


def timing(rows, pcm, starts, ends, estimated=False):
    require(
        len(rows) == len(starts) == len(ends), "O roteiro e a marcação precisam da mesma quantidade de falas."
    )
    duration = frame_time(len(pcm))
    lines = []
    cues = []
    for i, r in enumerate(rows):
        start, end = starts[i], ends[i]
        require(
            0 <= start < end <= duration + 0.04 and (not i or start > starts[i - 1]),
            "Confira a ordem das falas na marcação.",
        )
        cut = 0 if i == 0 else max(start - 0.063, (ends[i - 1] + start) * 0.5)
        lines.append(dict(id=i, text=r["text"], start=round(start, 4), end=round(end, 4), cut=round(cut, 4)))
        cues += cues_for(r, pcm, start, end, i)
    for c, n in zip(cues, cues[1:]):
        c["end"] = min(c["end"] + 0.075, n["start"])
    for j, line in enumerate(lines):
        line["stop"] = lines[j + 1]["cut"] if j + 1 < len(lines) else duration
    return dict(duration=duration, nframes=round(duration * 30), lines=lines, cues=cues, estimated=estimated)


def srt(tm, wide):
    def stamp_(t):
        t = round(t * 1000)
        return f"{t // 3600000:02}:{(t // 60000) % 60:02}:{(t // 1000) % 60:02},{t % 1000:03}"

    rows = tm["lines"] if wide else tm["cues"]

    def wrap_(txt):
        import textwrap

        return "\n".join(textwrap.wrap(txt, 44, break_long_words=False)) if wide else txt

    return "\n".join(
        f"{i + 1}\n{stamp_(r['start'])} --> {stamp_(r['end'])}\n{wrap_(r['text'])}\n"
        for i, r in enumerate(rows)
    )
