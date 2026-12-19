"""Planejamento local, cópia de distribuição e conectores. Uma autorização por destino."""

from .workflow import *
from .connections import *
from .library import CHANNELS
import cv2, numpy as np, hashlib, tempfile


def eligible(c, e, net, require_review=True):
    require(net in NETWORKS, "Selecione uma rede.")
    require(net == "youtube" or e["format"] == "vertical", "O formato horizontal tem como destino o YouTube.")
    require(e.get("current") and not e["archived"], "Confira a edição ativa.")
    v = c.get("versions", e["current"])
    require(v["kind"] in ("final", "legacy"), "Só é possível distribuir o arquivo final aprovado.")
    if require_review:
        assert_approved(c, e, v["id"])
        q = json.loads(v["qa"])
        require(
            q.get("hash") == v["hash"] and q.get("checked") and not q.get("blocked"),
            "Refaça a conferência do arquivo atual.",
        )
    meta = json.loads(v["meta"])
    require(
        (meta["width"], meta["height"]) == ((1080, 1920) if e["format"] == "vertical" else (1920, 1080)),
        "O arquivo precisa estar em Full HD no formato da edição.",
    )
    files = json.loads(v["files"])
    require("cover" in files, "Anexe a capa separada antes de planejar a publicação.")
    if e["format"] == "horizontal":
        require("cc" in files, "Inclua as legendas opcionais em SRT para o YouTube horizontal.")
    return v


def options(c, e, d, network):
    mode = d.get("mode", "draft")
    require(mode in ("draft", "schedule", "now", "manual"), "Escolha como preparar o envio.")
    if e["account"] == "rafaela":
        require(
            mode == "manual", "A conta da Dra. Rafaela usa publicação manual, sem acesso aos canais do Manual."
        )
    due = stamp(date(d["due"])) if d.get("due") and mode in ("schedule", "manual") else ""
    if mode == "schedule":
        require(
            due and date(due) > date(now()) + dt.timedelta(minutes=5),
            "Escolha um horário com mais de 5 minutos de antecedência.",
        )
    title = clean(d.get("title", e["title"]), 100 if network == "youtube" else 180, "título", 2)
    cap = clean(d.get("caption", ""), 5000 if network == "youtube" else 2200, "legenda", 3)
    if e["account"] == "manual":
        require(
            cap.startswith(FIRST + "\n\n") and len(cap) > len(FIRST) + 2,
            "Use “Siga @manualdeserhumano” na primeira linha, uma linha em branco e a legenda.",
        )
    require("@corpooculto3d" not in cap.lower(), "A legenda contém o perfil antigo.")
    if e["account"] == "rafaela":
        require("@manualdeserhumano" not in cap.lower(), "Confira a conta da Dra. Rafaela.")
    if e["account"] == "manual":
        require("@drarafaelatinoco" not in cap.lower(), "Confira a conta do Manual.")
    if network == "youtube":
        require(not any(x in cap + title for x in "<>"), "O YouTube não aceita os sinais < ou > no texto.")
    if e["script"] and any(
        x.get("scene", "").startswith("pelve-") for x in script_data(c, e["script"])["shots"]
    ):
        require("10.48539/HBM853.VCFM.778" in cap, "Preserve o crédito da pelve na legenda.")
    synthetic = d.get("synthetic")
    require(synthetic in ("yes", "no", "review"), "Confira a declaração sobre mídia alterada ou sintética.")
    return dict(
        mode=mode,
        due=due,
        caption=cap,
        title=title,
        synthetic=synthetic,
        cover=e["format"] == "vertical",
        audience=d.get("audience") is True,
        cc=e["format"] == "horizontal",
        handle=ACCOUNTS[e["account"]],
    )


def plan(c, e, d):
    net = d.get("network")
    v = eligible(c, e, net)
    data = options(c, e, d, net)
    existing = c.one(
        "SELECT * FROM posts WHERE edition=? and network=? and state not in ('cancelled','superseded')",
        e["id"],
        net,
    )
    if existing:
        require(
            existing["state"] == "planned" and existing["id"] == d.get("id"),
            "Já existe um registro para este vídeo nessa rede. Confira a agenda.",
        )
        c.set("posts", existing["id"], state="superseded", updated=now())
    if data["due"]:
        require(
            not c.one(
                "select id from posts where account=? and network=? and due=? and state in ('scheduled','planned','sending','uncertain')",
                e["account"],
                net,
                data["due"],
            ),
            "Já existe outra publicação nesse mesmo horário e canal.",
        )
    hashes = [v["hash"], json.loads(v["checksums"]).get("dist", "")]
    require(
        not c.one(
            """select p.id from posts p join versions original on original.id=p.version
        where p.account=? and p.network=? and original.hash=? and p.state not in ('cancelled','superseded')""",
            e["account"],
            net,
            v["hash"],
        ),
        "O mesmo vídeo já entrou nesta rede, inclusive em uma cópia com a capa no fim.",
    )
    for h in hashes:
        if not h:
            continue
        require(
            not c.one(
                "select id from posts where network=? and account=? and hash=? and state not in ('cancelled','superseded')",
                net,
                e["account"],
                h,
            ),
            "Esse mesmo vídeo já está registrado na rede.",
        )
        if e["account"] == "manual":
            require(
                not c.one("select * from receipts where network=? and hash=?", net, h),
                "Há um recibo anterior do mesmo arquivo. Confira no painel da rede.",
            )
    pid = c.insert(
        "posts",
        id=ident("post"),
        edition=e["id"],
        version=v["id"],
        account=e["account"],
        network=net,
        state="planned",
        origin="Agenda local",
        due=data["due"],
        caption=data["caption"],
        title=data["title"],
        hash=v["hash"],
        request=dump(data),
        created=now(),
        updated=now(),
    )
    c.event(e["id"], "Agenda", net.capitalize() + " • plano local salvo, sem envio.")
    return pid


def cancel(c, pid):
    p = c.get("posts", pid)
    require(
        p["state"] == "planned", "Somente planos locais podem ser desfeitos aqui. Confira o painel da rede."
    )
    c.set("posts", pid, state="cancelled", updated=now())
    c.event(p["edition"], "Agenda", "Plano local cancelado para " + p["network"] + ".")


def checked_link(network, link, account):
    x = url.urlsplit(hyperlink(link, False))
    if network == "youtube":
        vid = yt_id(link)
        require(re.fullmatch(r"[\w-]{11}", vid), "Informe o link público do vídeo ou Short.")
        return "https://www.youtube.com/watch?v=" + vid
    if network == "instagram":
        path = x.path.removeprefix("/" + ACCOUNTS[account].lstrip("@") + "/")
        path = "/" + path.lstrip("/")
        require(
            x.hostname in ("instagram.com", "www.instagram.com")
            and re.fullmatch(r"/(reel|p|tv)/[A-Za-z0-9_-]{5,}/?", path),
            "Informe o link direto do Reel deste perfil.",
        )
        return "https://www.instagram.com/reel/" + path.rstrip("/").split("/")[-1] + "/"
    require(
        network == "tiktok"
        and x.hostname in ("www.tiktok.com", "tiktok.com")
        and re.fullmatch("/" + ACCOUNTS[account] + r"/video/\d{8,}/?", x.path),
        "Use o link completo do vídeo no perfil correspondente do TikTok.",
    )
    return "https://www.tiktok.com" + x.path.rstrip("/")


def confirm_link(c, e, d):
    net = d.get("network")
    require(net in NETWORKS, "Confira a plataforma.")
    link = checked_link(net, d.get("url", ""), e["account"])
    for other in c.all(
        "select url,account from posts where network=? and url!='' and edition!=? and state not in ('cancelled','superseded')",
        net,
        e["id"],
    ):
        try:
            other_link = checked_link(net, other["url"], other["account"])
        except Problem:
            continue
        require(other_link != link, "Esse link já pertence a outra edição.")
    pub = stamp(date(d["published"])) if d.get("published") else ""
    if pub:
        require(date(pub) <= date(now()) + dt.timedelta(minutes=2), "A publicação ainda está no futuro.")
    p = c.one(
        "select * from posts where edition=? and network=? and state not in ('cancelled','superseded')",
        e["id"],
        net,
    )
    if not p:
        require(e["current"], "Selecione uma versão com vídeo.")
        v = c.get("versions", e["current"])
        require(
            v["kind"] in ("legacy", "final"),
            "Só registre um vídeo já distribuído a partir de uma versão final.",
        )
        if v["origin"] == "Estúdio":
            assert_approved(c, e, v["id"])
        pid = c.insert(
            "posts",
            id=ident("post"),
            edition=e["id"],
            version=v["id"],
            account=e["account"],
            network=net,
            state="published",
            origin="Conferência manual",
            title=e["title"],
            hash=v["hash"],
            url=link,
            published=pub,
            created=now(),
            updated=now(),
            note="Link informado pelo responsável. Sem verificação pela API.",
        )
    else:
        require(p["state"] != "sending", "Aguarde o fim do envio atual.")
        if p["url"] and p["state"] == "published":
            require(
                checked_link(net, p["url"], p["account"]) == link,
                "A publicação já tem outro link. Preserve o histórico.",
            )
        pid = p["id"]
        c.set(
            "posts",
            pid,
            state="published",
            origin="Conferência manual",
            url=link,
            published=p["published"] or pub,
            updated=now(),
            note="Link informado pelo responsável. Sem verificação pela API.",
        )
        if pub and not p["published"]:
            for m in c.all("select id,observed from measurements where post=? and hours is null", pid):
                if date(m["observed"]) >= date(pub):
                    c.set(
                        "measurements",
                        m["id"],
                        hours=round((date(m["observed"]) - date(pub)).total_seconds() / 3600, 3),
                    )
    c.event(e["id"], "Publicação", "Link registrado manualmente em " + net + ".")
    return pid


def package_dir(v):
    return DATA / "producoes" / v["edition"] / "distribuicao" / v["id"]


def make_dist(v, emit=lambda *args: None):
    """A capa é anexada em seis quadros. O mestre e o áudio permanecem idênticos."""
    src = valid_version(v)
    f = json.loads(v["files"])
    m = json.loads(v["meta"])
    cover = local(f["cover"])
    require(
        m["fps"] == 30 and m["width"] == 1080 and m["height"] == 1920 and m["frames"] > 0,
        "A cópia vertical requer mestre 1080 × 1920 a 30 fps.",
    )
    folder = package_dir(v)
    folder.mkdir(parents=True, exist_ok=True)
    out = folder / "Redes.mp4"
    info = folder / "pacote.json"
    if out.is_file() and info.is_file():
        q = json.loads(info.read_text())
        if q["source"] == review_key(v) and q["hash"] == hashed(out):
            return q

    def run(*args):
        r = subprocess.run(
            ["ffmpeg", "-nostdin", "-loglevel", "error", "-y", *map(str, args)],
            capture_output=True,
            timeout=300,
        )
        require(r.returncode == 0, "Não consegui montar a cópia para redes. O arquivo original foi preservado.")

    ref = cv2.imread(str(cover))
    require(ref is not None and ref.shape[:2] == (1920, 1080), "A capa precisa ter 1080 × 1920.")
    n = m["frames"]
    with tempfile.TemporaryDirectory(dir=folder) as temp:
        tmp = Path(temp)
        emit(16, "Separando a animação do mestre")
        run("-i", src, "-map", "0:v:0", "-c:v", "copy", "-an", tmp / "base.mp4")
        run(
            "-loop",
            "1",
            "-framerate",
            "30",
            "-i",
            cover,
            "-frames:v",
            "6",
            "-an",
            "-c:v",
            "libx264",
            "-preset",
            "fast",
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
            tmp / "capa.mp4",
        )
        write(tmp / "lista.txt", f"file base.mp4\nduration {n / 30:.9f}\nfile capa.mp4\n")
        dest = tmp / "montagem.mp4"
        run(
            "-f",
            "concat",
            "-safe",
            "1",
            "-i",
            tmp / "lista.txt",
            "-i",
            src,
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            "-map_metadata",
            "1",
            "-c",
            "copy",
            "-movflags",
            "+faststart",
            dest,
        )
        emit(48, "Comparando os quadros com o original")
        require(
            probe(dest)["frames"] == n + 6, "A cópia de distribuição não tem exatamente seis quadros a mais."
        )

        def hashes(path):
            result = subprocess.check_output(
                [
                    "ffmpeg",
                    "-nostdin",
                    "-v",
                    "error",
                    "-xerror",
                    "-i",
                    str(path),
                    "-map",
                    "0:v",
                    "-f",
                    "framemd5",
                    "-",
                ],
                timeout=400,
            )
            return [v.split(",")[-1].strip() for v in result.decode().splitlines() if not v.startswith("#")]

        def aud(path):
            return subprocess.check_output(
                [
                    "ffmpeg",
                    "-nostdin",
                    "-v",
                    "error",
                    "-i",
                    str(path),
                    "-map",
                    "0:a",
                    "-c",
                    "copy",
                    "-f",
                    "md5",
                    "-",
                ],
                timeout=90,
            )

        a = hashes(src)
        b = hashes(dest)
        require(
            len(a) == n and a == b[:n] and aud(src) == aud(dest),
            "A cópia diferiu do mestre em imagem ou áudio. Não foi liberada.",
        )
        emit(82, "Decodificando o quadro exato da capa")
        sample = cv2.VideoCapture(str(dest))
        try:
            sample.set(cv2.CAP_PROP_POS_FRAMES, n)
            for i in range(6):
                ok, frame = sample.read()
                require(
                    ok and np.abs(cv2.absdiff(ref, frame)).mean() < 7,
                    "A imagem final não corresponde à capa selecionada.",
                )
                if i == 3:
                    cv2.imwrite(
                        str(folder / "quadro.jpg"), cv2.resize(frame, (360, 640), interpolation=cv2.INTER_AREA)
                    )
        finally:
            sample.release()
        dest.replace(out)
    report = dict(
        hash=hashed(out), source=review_key(v), offset=round((n + 3) * 1000 / 30), frames=n + 6, checked=now()
    )
    write(info, report)
    return report


def package(c, p):
    v = c.get("versions", p["version"])
    r = json.loads(p["request"])
    if r.get("cover"):
        folder = package_dir(v)
        require((folder / "pacote.json").is_file(), "Prepare a cópia para redes com a capa no fim.")
        q = json.loads((folder / "pacote.json").read_text())
        path = folder / "Redes.mp4"
        require(
            q["source"] == review_key(v) and path.exists() and hashed(path) == q["hash"],
            "Prepare a cópia novamente. Os arquivos mudaram.",
        )
        return path, q["hash"], q["offset"]
    return local(v["video"]), v["hash"], None


def payload(p, offset):
    import manual_buffer as b, youtube_direto as y

    r = json.loads(p["request"])
    req = {
        "networks": [p["network"]],
        p["network"]: p["caption"],
        "title": p["title"],
        "due": r.get("due") or None,
        "thumbnailOffset": offset,
        "isAiGenerated": r["synthetic"] == "yes",
        "containsSyntheticMedia": r["synthetic"] == "yes",
        "publishNow": r["mode"] == "now",
    }
    try:
        if p["network"] == "youtube":
            return req, y.metadata(req)
        body = b.build(req)[p["network"]]
        if req["publishNow"]:
            body.update(mode="shareNow", saveToDraft=False)
        return req, body
    except b.Stop as ex:
        raise Problem(str(ex))


def prepare(c, pid, live=False):
    p = c.get("posts", pid)
    require(p["state"] == "planned", "Este registro já saiu da fila local. Confira o estado atual.")
    e = c.get_edition(p["edition"])
    net = p["network"]
    v = eligible(c, e, net)
    require(v["id"] == p["version"], "O plano se refere a outro arquivo. Planeje a nova versão.")
    r = json.loads(p["request"])
    require(
        e["account"] == "manual" and r["mode"] != "manual", "Esta conta utiliza o pacote de postagem manual."
    )
    path, h, offset = package(c, p)
    require(
        r.get("synthetic") in ("yes", "no") and r.get("audience") is True,
        "Revise o aviso de mídia sintética e a classificação de público.",
    )
    if net == "instagram" and r["synthetic"] == "yes":
        raise Problem(
            "Defina o aviso de conteúdo sintético pelo editor nativo do Instagram. A API deste conector não oferece essa escolha."
        )
    if r["due"]:
        require(
            date(r["due"]) > date(now()) + dt.timedelta(minutes=5),
            "O horário de envio está próximo ou passou. Ajuste o plano.",
        )
    req, body = payload(p, offset)
    require(
        not c.one(
            "select id from posts where id<>? and network=? and account=? and hash=? and state not in ('cancelled','superseded')",
            pid,
            net,
            p["account"],
            h,
        ),
        "Outra postagem tem o mesmo arquivo.",
    )
    require(
        not c.one("select id from receipts where hash=? and network=?", h, net),
        "Já há um recibo para esse envio.",
    )
    if live:
        require(PROD, "Envios desativados neste ambiente de teste.")
        if net == "youtube":
            require(link_status()["youtube"], "Conecte o YouTube em Ajustes.")
            if r["cc"]:
                require(link_status()["cc"], "Ative o envio de CC em Ajustes ou use o envio manual.")
        else:
            require(buffer_key(), "Conecte o Buffer em Ajustes.")
    return dict(
        id=pid,
        network=net,
        account=r["handle"],
        mode=r["mode"],
        title=p["title"],
        caption=p["caption"],
        due=r["due"],
        offset=offset,
        hash=h,
        version=p["version"],
        synthetic=r["synthetic"],
        cc=r["cc"],
        filename=path.name,
    )


def youtube_extras(api, videoid, v):
    import youtube_direto as y

    f = json.loads(v["files"])
    cover = local(f["cover"])
    cc = local(f["cc"])
    api.thumbnails().set(
        videoId=videoid,
        media_body=y.MediaFileUpload(
            str(cover), mimetype="image/png" if cover.suffix.lower() == ".png" else "image/jpeg"
        ),
    ).execute()
    api.captions().insert(
        part="snippet",
        body={"snippet": dict(videoId=videoid, language="pt-BR", name="Português (Brasil)", isDraft=False)},
        media_body=y.MediaFileUpload(str(cc), mimetype="application/octet-stream"),
    ).execute()


def send_buffer(token, path, net, req, body, h):
    import manual_buffer as b

    org, ids = b.channels(token)
    require(
        ids[net] in [k for k, x in CHANNELS.items() if x == net],
        "Canal do Buffer divergente. Confira o perfil da marca.",
    )
    k = ids[net] + ":" + h
    with contextlib.closing(
        sqlite3.connect(b.PROFILE.parent / "buffer.sqlite", timeout=12, isolation_level=None)
    ) as ext:
        ext.execute("create table if not exists receipts(k text primary key,result text)")
        require(
            not ext.execute("select k from receipts where k=?", (k,)).fetchone(),
            "Envio já registrado na videoteca. Confira o Buffer.",
        )
        asset = b.upload(token, org, path)
        video = dict(id=asset, metadata={"thumbnailOffset": int(req["thumbnailOffset"])})
        body.update(channelId=ids[net], assets=[dict(video=video)])
        require(
            ext.execute(
                "insert or ignore into receipts values(?,?)", (k, "resultado incerto, confira no Buffer")
            ).rowcount,
            "Recibo já registrado.",
        )
        result = b.request(token, b.MUT, {"input": body})["createPost"]
        require(
            result.get("post", {}).get("id"),
            "O Buffer não confirmou o envio. Revise o painel antes de repetir.",
        )
        remote = result["post"]["id"]
        label = (
            (req["due"] or ("enviado para publicação" if req["publishNow"] else "rascunho")) + " • " + remote
        )
        ext.execute("update receipts set result=? where k=?", (label, k))
    return dict(
        remote=remote,
        state="scheduled" if req["due"] else "remote_sent" if req["publishNow"] else "draft",
        note="Registrado no Buffer. Atualize a situação para conferir o link público.",
    )


def send_youtube(path, p, req, v):
    import youtube_direto as y

    rows, _ = yt_uploads()
    require(
        not any(key(x["snippet"]["title"]) == key(p["title"]) for x in rows),
        "Já existe um vídeo com esse título no canal. Confira o Studio.",
    )
    res = y.send(path, req)
    m = re.search(r"/video/([\w-]{11})/", res)
    require(
        m and "bloqueado" not in res and "rejeitado" not in res,
        "Confira a resposta e a fila do YouTube Studio antes de repetir.",
    )
    vid = m[1]
    state = (
        "scheduled"
        if req.get("due") and "agendado para" in res
        else "remote_sent"
        if req.get("due")
        else "published"
        if "público" in res
        else "private"
    )
    note = "Selecione a capa pelo app do YouTube no quadro indicado."
    if json.loads(p["request"])["cc"]:
        try:
            api, _, _ = youtube()
            youtube_extras(api, vid, v)
            note = "Capa e CC enviados. Confira o processamento no YouTube Studio."
        except Exception:
            note = "O vídeo foi enviado. Confira a capa e o CC no Studio. Não repita o envio do vídeo."
    return dict(
        state=state,
        remote=vid,
        url=("https://www.youtube.com/watch?v=" + vid if state == "published" else ""),
        note=note,
    )


def dispatch(pid, signature, emit=lambda *a: None):
    require(PROD, "O ambiente de teste não tem acesso ao envio.")
    with db(True) as c:
        info = prepare(c, pid, True)
        require(digest(info) == signature, "O plano mudou. Faça uma nova conferência.")
        p = c.get("posts", pid)
        v = c.get("versions", p["version"])
        path, h, offset = package(c, p)
        req, body = payload(p, offset)
        c.set("posts", pid, state="sending", hash=h, updated=now())
        c.event(p["edition"], "Envio", "Autorizado para " + p["network"] + " • " + h[:12])
    emit(15, "Conferindo a conta e o histórico de envios")
    try:
        result = (
            send_youtube(path, p, req, v)
            if p["network"] == "youtube"
            else send_buffer(buffer_key(), path, p["network"], req, body, h)
        )
        with db(True) as c:
            c.set(
                "posts",
                pid,
                origin="YouTube • API" if p["network"] == "youtube" else "Buffer • API",
                updated=now(),
                **result,
            )
            c.event(p["edition"], "Envio", result["note"])
        return dict(message=result["note"])
    except Exception as exc:
        note = (
            str(exc)
            if isinstance(exc, Problem)
            else "O conector não confirmou o resultado. Consulte a rede antes de repetir."
        )
        with db(True) as c:
            c.set("posts", pid, state="uncertain", note=note, updated=now())
            c.event(p["edition"], "Conferir envio", note)
        raise Problem(note)
