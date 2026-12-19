"""Consultas aos canais. Ler não abre consentimento, publica nem modifica vídeos."""

from .db import *
from .performance import measure
import functools

YT_ANALYTICS = "https://www.googleapis.com/auth/yt-analytics.readonly"
YT_CAPTIONS = "https://www.googleapis.com/auth/youtube.force-ssl"
BSERVICE = "ManualDeSerHumano.Buffer"
BUFFER_METRICS = "metrics { type name value unit } metricsUpdatedAt"
BUFFER_POST = "id channelId channelService status sentAt dueAt text externalLink"
API_KEY = None


def youtube_creds():
    require(PROD, "Consulta ao canal desativada na base de testes.")
    import youtube_direto as y

    s = y.keyring.get_password(y.SERVICE, y.CHANNEL)
    require(s, "Conecte o YouTube em Ajustes.")
    cred = y.Credentials.from_authorized_user_info(json.loads(s))
    if not cred.valid:
        try:
            cred.refresh(y.Request())
        except Exception:
            raise Problem("O acesso ao YouTube expirou. Reconecte o canal em Ajustes.")
    return cred


def youtube():
    import youtube_direto as y

    cred = youtube_creds()
    api = y.build("youtube", "v3", credentials=cred, cache_discovery=False)
    channels = api.channels().list(part="id,contentDetails", mine=True).execute()["items"]
    require(
        len(channels) == 1 and channels[0]["id"] == y.CHANNEL,
        "Selecione o canal Manual de Ser Humano no Google.",
    )
    return api, channels[0]["contentDetails"]["relatedPlaylists"]["uploads"], cred


def authorize_youtube(analytics=False, cc=False):
    import youtube_direto as y

    require(y.CLIENT.is_file(), "Cadastre o cliente de desktop em Galeria/YouTube.md.")
    if not analytics and not cc:
        y.connect()
    else:
        scopes = list(y.SCOPES)
        if analytics:
            scopes.append(YT_ANALYTICS)
        if cc:
            scopes.append(YT_CAPTIONS)
        flow = y.InstalledAppFlow.from_client_config(
            json.loads(y.CLIENT.read_text()), scopes, autogenerate_code_verifier=True
        )
        cred = flow.run_local_server(
            host="127.0.0.1",
            port=0,
            prompt="consent",
            timeout_seconds=240,
            authorization_prompt_message="Selecione Manual de Ser Humano.",
            success_message="Volte ao Estúdio Manual.",
        )
        rows = (
            y.build("youtube", "v3", credentials=cred, cache_discovery=False)
            .channels()
            .list(part="id", mine=True)
            .execute()["items"]
        )
        require(
            len(rows) == 1 and rows[0]["id"] == y.CHANNEL, "Canal incorreto. O acesso anterior foi preservado."
        )
        require(
            set(scopes) <= set(cred.granted_scopes or cred.scopes),
            "Faltaram permissões. O acesso anterior foi preservado.",
        )
        y.keyring.set_password(y.SERVICE, y.CHANNEL, cred.to_json())
    return dict(message="YouTube conectado ao Manual de Ser Humano.")


def buffer_key():
    if not PROD:
        return None
    import keyring

    return API_KEY or os.environ.get("BUFFER_API_KEY") or keyring.get_password(BSERVICE, "manualdeserhumano")


def set_buffer(s, save):
    import manual_buffer as b, keyring

    global API_KEY
    require(PROD, "Conexão disponível somente no estúdio principal.")
    s = clean(s, 1024, "chave", 8)
    try:
        b.channels(s)
    except Exception:
        raise Problem(
            "Não foi possível confirmar os dois canais do Manual no Buffer. Confira a chave e as filas."
        )
    if save:
        keyring.set_password(BSERVICE, "manualdeserhumano", s)
    API_KEY = s
    return dict(message="Instagram e TikTok confirmados no Buffer.")


def link_status():
    s = dict(youtube=False, analytics=False, cc=False, buffer=False)
    if PROD:
        try:
            import youtube_direto as y

            raw = y.keyring.get_password(y.SERVICE, y.CHANNEL)
            scopes = json.loads(raw).get("scopes", []) if raw else []
            s.update(youtube=bool(raw), analytics=YT_ANALYTICS in scopes, cc=YT_CAPTIONS in scopes)
        except Exception:
            pass
        try:
            s["buffer"] = bool(buffer_key())
        except Exception:
            pass
    s.update(
        nicolas=PROD
        and ((Path.home() / ".config/elevenlabs/key").is_file() or bool(os.environ.get("ELEVENLABS_API_KEY"))),
        faber=(VIDEOS.parent / "3d-shorts-claude-skill/assets/voices/pt_BR-faber-medium.onnx").is_file(),
        codex=Path(path_for_codex()).is_file(),
        recorder=(RECORDER / "voz").exists(),
        ffmpeg=bool(__import__("shutil").which("ffmpeg")),
    )
    return s


def yt_id(s):
    x = url.urlsplit(s)
    if x.hostname == "youtu.be":
        return x.path.strip("/")
    if x.hostname in ("www.youtube.com", "youtube.com", "studio.youtube.com", "m.youtube.com"):
        if "/shorts/" in x.path or "/video/" in x.path:
            return x.path.split("/")[2]
        return url.parse_qs(x.query).get("v", [""])[0]
    return ""


def duration(iso):
    m = re.fullmatch(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso or "")
    if m:
        return sum(int(n or 0) * scale for n, scale in zip(m.groups(), (3600, 60, 1)))
    return 0


def yt_uploads(max_pages=4):
    api, playlist, cred = youtube()
    rows = []
    token = None
    for i in range(max_pages):
        data = (
            api.playlistItems()
            .list(part="contentDetails", playlistId=playlist, maxResults=50, pageToken=token)
            .execute()
        )
        ids = [x["contentDetails"]["videoId"] for x in data["items"]]
        if ids:
            rows.extend(
                api.videos()
                .list(part="snippet,status,statistics,contentDetails", id=",".join(ids))
                .execute()["items"]
            )
        token = data.get("nextPageToken")
        if not token:
            break
    return rows, cred


def match_youtube(c, rows, when):
    import youtube_direto as y

    posts = c.all(
        "select p.* from posts p where p.network='youtube' and p.account='manual' and p.state not in ('cancelled','superseded')"
    )
    indexed = {k: p for p in posts for k in (p["remote"], yt_id(p["url"])) if k}
    unmatched = []
    result = dict(at=when, matched=0, public=0, readings=0)
    for item in rows:
        info = item["snippet"]
        if info["channelId"] != y.CHANNEL:
            continue
        stat = item["status"]
        dur = duration(item["contentDetails"]["duration"])
        vid = item["id"]
        p = indexed.get(vid)
        remote_state = stat.get("privacyStatus")
        pub = remote_state == "public"
        if not p and pub:
            # O envio anterior de Lipedema no Buffer não registrou o ID público do YouTube.
            # Só reconciliar quando o ID, título e duração batem com a leitura do canal.
            drafts = [
                v for v in posts if v["state"] == "draft" and c.get_edition(v["edition"])["catalog"] == 26
            ]
            if (
                vid == "aI8UDckLtuc"
                and len(drafts) == 1
                and "lipedema" in key(info["title"])
                and 26 <= dur <= 30
            ):
                p = drafts[0]
        if not p:
            unmatched.append(
                dict(id=vid, title=info["title"], duration=dur, privacy=remote_state, date=info["publishedAt"])
            )
            continue
        state = "published" if pub else "scheduled" if stat.get("publishAt") else "private"
        if stat.get("uploadStatus") in ("rejected", "failed", "deleted"):
            state = "failed"
        result["matched"] += 1
        url_ = "https://www.youtube.com/watch?v=" + vid if pub else ""
        published = info["publishedAt"] if pub else ""
        note = "Situação consultada no canal. " + (
            "Vínculo histórico por título, duração e ID público. Arquivo do envio não confirmado."
            if vid == "aI8UDckLtuc"
            else ""
        )
        if p["state"] != state:
            c.event(p["edition"], "YouTube", "Situação atualizada pela API do canal.")
        c.set(
            "posts",
            p["id"],
            state=state,
            origin="YouTube • API",
            remote=vid,
            url=url_,
            published=published,
            updated=when,
            title=info["title"],
            caption=info.get("description", ""),
            note=note,
            due=stat.get("publishAt") or p["due"],
        )
        if pub:
            stats = item.get("statistics", {})
            result["public"] += 1
            data = {
                localname: int(stats[field])
                for localname, field in [
                    ("views", "viewCount"),
                    ("comments", "commentCount"),
                    ("likes", "likeCount"),
                ]
                if field in stats
            }
            if data:
                measure(c, p["id"], when, data, "YouTube Data API")
                result["readings"] += 1
    result["unmatched"] = unmatched
    c.store("youtube", result)
    return result


def sync_youtube(emit=lambda *args: None):
    emit(5, "Conferindo o ID do canal")
    rows, cred = yt_uploads()
    emit(60, "Comparando os IDs com o acervo")
    with db(True) as c:
        out = match_youtube(c, rows, now())
    out["message"] = f"{out['matched']} vídeos localizados no canal. {out['readings']} leituras de desempenho."
    return out


def sync_analytics(pid):
    import youtube_direto as y

    with db() as c:
        p = c.get("posts", pid)
        require(
            p["account"] == "manual"
            and p["network"] == "youtube"
            and p["state"] == "published"
            and p["published"],
            "Selecione um vídeo público com a data confirmada pelo YouTube.",
        )
        seconds = json.loads(c.get("versions", p["version"])["meta"])["duration"]
    api, _, cred = youtube()
    require(YT_ANALYTICS in cred.scopes, "Habilite a leitura do YouTube Analytics em Ajustes.")
    v = yt_id(p["url"])
    actual = api.videos().list(part="snippet", id=v).execute()["items"]
    require(actual and actual[0]["snippet"]["channelId"] == y.CHANNEL, "Confira o link do vídeo.")
    analytics = y.build("youtubeAnalytics", "v2", credentials=cred, cache_discovery=False)
    zone = ZoneInfo("America/Los_Angeles")
    args = dict(
        ids="channel==MINE",
        filters="video==" + v,
        startDate=date(p["published"]).astimezone(zone).date().isoformat(),
        endDate=dt.datetime.now(zone).date().isoformat(),
    )
    fields = {
        "views": "views",
        "averageViewDuration": "watchSec",
        "averageViewPercentage": "avgPercent",
        "shares": "shares",
        "subscribersGained": "followers",
        "likes": "likes",
        "comments": "comments",
    }
    try:
        r = analytics.reports().query(**args, metrics=",".join(fields)).execute()
    except Exception:
        raise Problem("Confira se a YouTube Analytics API está ativa no projeto e se a leitura foi autorizada.")
    require(r.get("rows"), "O YouTube ainda não devolveu dados para esse período.")
    data = {fields[col["name"]]: x for col, x in zip(r["columnHeaders"], r["rows"][0]) if col["name"] in fields}
    try:
        curve = (
            analytics.reports()
            .query(
                **args,
                dimensions="elapsedVideoTimeRatio",
                metrics="audienceWatchRatio",
                sort="elapsedVideoTimeRatio",
            )
            .execute()
        )
        if len(curve.get("rows", [])) > 1:
            data["curve"] = [[float(k) * seconds, 100 * y] for k, y in curve["rows"]]
    except Exception:
        pass
    with db(True) as c:
        measure(c, pid, now(), data, "YouTube Analytics • sujeito a atraso")
    return dict(
        message="Dados do Analytics salvos."
        + (" A curva ainda não está disponível." if "curve" not in data else " Curva de retenção incluída.")
    )


def metric_map(metrics):
    aliases = {
        "views": "views",
        "videoviews": "views",
        "plays": "views",
        "impressions": "impressions",
        "reach": "reach",
        "likes": "likes",
        "reactions": "likes",
        "averagetimewatched": "watchSec",
        "viewers": "viewers",
        "comments": "comments",
        "saves": "saves",
        "saved": "saves",
        "shares": "shares",
        "follows": "followers",
        "subscribersgained": "followers",
    }
    result = {}
    for m in metrics or []:
        k = aliases.get(key(m.get("type", "")).replace(" ", ""))
        if not k or m.get("value") is None:
            continue
        try:
            x = float(m["value"])
        except (ValueError, TypeError):
            continue
        if k == "watchSec" and 0 <= x <= 86400:
            result[k] = round(x, 3)
        elif x >= 0 and x.is_integer() and x <= 1e13:
            result[k] = int(x)
    return result


def buffer_post(token, postid, metrics=True):
    import manual_buffer as b

    query = (
        "query Post($id:PostId!){post(input:{id:$id}){"
        + BUFFER_POST
        + " "
        + (BUFFER_METRICS if metrics else "")
        + "}}"
    )
    return b.request(token, query, {"id": postid})["post"]


def recent_buffer(token, org, ids, results):
    """Apenas perfis verificados. Um link repetido não identifica um envio único."""
    import manual_buffer as b
    from .distribution import checked_link

    cursor = None
    seen = set()
    by_id, by_link = {}, {}
    for _ in range(5):
        var = {
            "input": {"organizationId": org, "filter": {"channelIds": [ids["instagram"], ids["tiktok"]]}},
            "after": cursor,
        }

        def page(metrics):
            query = (
                "query Recent($input:PostsInput!,$after:String){posts(input:$input,first:40,after:$after)"
                "{edges{node{"
                + BUFFER_POST
                + " "
                + (BUFFER_METRICS if metrics else "")
                + "}}pageInfo{hasNextPage endCursor}}}"
            )
            return b.request(token, query, var)["posts"]

        try:
            data = page(results["metrics"])
        except b.Stop:
            if not results["metrics"]:
                raise
            results["metrics"] = False
            data = page(False)
        for edge in data["edges"]:
            r = edge.get("node") or {}
            net = (r.get("channelService") or "").lower()
            rid = r.get("id")
            if not rid or net not in ("instagram", "tiktok") or ids[net] != r.get("channelId"):
                continue
            by_id[rid] = r
            if not r.get("externalLink") or r.get("status", "").lower() != "sent":
                continue
            try:
                k = (net, checked_link(net, r["externalLink"], "manual"))
            except Problem:
                continue
            if k in by_link and (by_link[k] or {}).get("id") != rid:
                by_link[k] = None
            else:
                by_link[k] = r
        cursor = data["pageInfo"].get("endCursor")
        if not data["pageInfo"].get("hasNextPage") or not cursor or cursor in seen:
            break
        seen.add(cursor)
    return by_id, by_link


def sync_buffer(emit=lambda *args: None):
    import manual_buffer as b
    from .distribution import checked_link
    from .library import CHANNELS

    token = buffer_key()
    require(token, "Conecte a chave pessoal do Buffer em Ajustes.")
    org, ids = b.channels(token)
    with db() as c:
        rows = c.all("""SELECT * FROM posts WHERE account='manual'
                    AND state NOT IN ('cancelled','superseded','planned','sending')
                    AND ((length(remote)=24 AND remote NOT GLOB '*[^0-9a-fA-F]*')
                        OR (network IN ('instagram','tiktok') AND remote='' AND url!='' AND state='published'))""")
    results = dict(at=now(), checked=0, readings=0, failed=0, metrics=True, linked=0, missing=0, metricErrors=0)
    by_id, by_link = {}, {}
    if any(not p["remote"] for p in rows) or len(rows) > 4:
        emit(3, "Conferindo links do Instagram e TikTok do Manual")
        try:
            by_id, by_link = recent_buffer(token, org, ids, results)
        except Exception:
            # O plano ou a conta pode permitir leitura individual sem listagem.
            results["listUnavailable"] = True
    for i, p in enumerate(rows):
        emit(5 + 90 * i / max(1, len(rows)), f"Consultando {i + 1} de {len(rows)} recibos")
        try:
            r = by_id.get(p["remote"])
            if not p["remote"]:
                r = by_link.get((p["network"], checked_link(p["network"], p["url"], "manual")))
                if not r:
                    results["missing"] += 1
                    continue
            if not r:
                try:
                    r = buffer_post(token, p["remote"], results["metrics"])
                except b.Stop:
                    if not results["metrics"]:
                        raise
                    results["metrics"] = False
                    r = buffer_post(token, p["remote"], False)
            # Os Shorts que ficaram na fila anterior podem ser conferidos na origem.
            # Nunca escolher um novo canal do YouTube nem fazer upload por este caminho.
            allowed_channel = (
                CHANNELS.get(r.get("channelId")) == "youtube" and len(r["channelId"]) == 24
                if p["network"] == "youtube"
                else r.get("channelId") == ids[p["network"]]
            )
            require(
                r
                and r["id"]
                and (not p["remote"] or p["remote"] == r["id"])
                and allowed_channel
                and r["channelService"].lower() == p["network"],
                "Conta divergente.",
            )
            state = {
                "scheduled": "scheduled",
                "sent": "published",
                "error": "failed",
                "failed": "failed",
                "draft": "draft",
                "sending": "sending_remote",
            }.get(r["status"].lower(), "uncertain")
            link = r.get("externalLink") or p["url"]
            if link:
                link = checked_link(p["network"], link, p["account"])
            if p["url"] and link:
                require(
                    checked_link(p["network"], p["url"], p["account"]) == link,
                    "Link público diferente do recibo.",
                )
            # Os envios feitos por outro caminho podem conviver com um rascunho antigo.
            if p["state"] == "published" and state != "published":
                continue
            if state == "published" and not link:
                state = "remote_sent"
            due = r.get("dueAt") or p["due"]
            published = (p["published"] or r.get("sentAt") or "") if state == "published" else ""
            with db(True) as c:
                current = c.get("posts", p["id"])
                require(current == p, "O vínculo mudou durante a leitura. Confira a publicação.")
                c.set(
                    "posts",
                    p["id"],
                    state=state,
                    origin="Buffer • API",
                    remote=r["id"],
                    url=link,
                    updated=now(),
                    due=stamp(date(due)) if due else "",
                    published=stamp(date(published)) if published else "",
                    caption=r.get("text") or p["caption"],
                    note="Confira o erro no Buffer." if state == "failed" else "Situação consultada no Buffer.",
                )
                if not p["remote"] or p["state"] != state:
                    c.event(
                        p["edition"],
                        "Buffer",
                        "Conferido no canal do Manual por " + ("recibo." if p["remote"] else "link exato."),
                    )
            results["checked"] += 1
            if not p["remote"]:
                results["linked"] += 1
            data = metric_map(r.get("metrics"))
            if data and state == "published" and r.get("metricsUpdatedAt"):
                try:
                    with db(True) as c:
                        measure(c, p["id"], r["metricsUpdatedAt"], data, "Buffer • métricas da rede")
                    results["readings"] += 1
                except Problem:
                    results["metricErrors"] += 1
        except (Exception,):
            results["failed"] += 1
    with db(True) as c:
        c.store("buffer", results)
    results["message"] = (
        f"{results['checked']} consultas, {results['readings']} leituras, {results['linked']} novos vínculos. "
        f"{results['failed'] + results['missing'] + results['metricErrors']} a conferir."
    )
    return results
