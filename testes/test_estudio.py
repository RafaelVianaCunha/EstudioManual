"""Regressão offline. Cada execução usa banco, mídias e planos descartáveis."""

from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
import unittest, threading, sys, os, http.client, re, datetime as dt, subprocess, shutil, json

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
tmp = TemporaryDirectory(prefix="estudio-teste-")
sandbox = Path(tmp.name).resolve()
os.environ["ESTUDIO_DATA"] = str(sandbox / "Videos" / "EstudioManual" / "dados")
from estudio import (
    service as app,
    distribution,
    jobs,
    gallery,
    workflow,
    sound,
    server,
    editorial,
    performance,
    connections,
    render,
)
from estudio.db import *
from estudio_catalogo import gravar
from PIL import Image

assert not PROD and DATA.is_relative_to(sandbox)


def run(*cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, timeout=120)


def setUpModule():
    setup()
    for fmt, w, h in [("vertical", 1080, 1920), ("horizontal", 1920, 1080)]:
        d = sandbox / fmt
        d.mkdir()
        run(
            "ffmpeg",
            "-hide_banner",
            "-nostdin",
            "-v",
            "error",
            "-f",
            "lavfi",
            "-i",
            f"testsrc2=s={w}x{h}:r=30:d=2",
            "-f",
            "lavfi",
            "-i",
            "sine=frequency=310:sample_rate=48000:duration=2",
            "-vf",
            "format=yuv420p",
            "-c:v",
            "libx264",
            "-preset",
            "ultrafast",
            "-crf",
            "24",
            "-colorspace",
            "bt709",
            "-ac",
            "2",
            "-c:a",
            "aac",
            "-movflags",
            "faststart",
            str(d / "Video.mp4"),
        )
        Image.new("RGB", (w, h), "#E69A23").save(d / "Capa.jpg")
        write(d / "Legenda-Post.txt", FIRST + "\n\nO que aconteceu?")
        write(d / "pt-BR.srt", "1\n00:00:00,000 --> 00:00:01,600\nTeste de voz\n")


def tearDownModule():
    tmp.cleanup()


def topic(fmt="vertical", account="manual"):
    return app.action(
        "topic", dict(account=account, title="Produção " + ident("video"), format=fmt, target=35)
    )["edition"]


def ed(eid):
    with db() as c:
        return c.get_edition(eid)


def action(eid, name, **kw):
    return app.action(name, dict(edition=eid, rev=ed(eid)["rev"], **kw))


def doc():
    return {
        **workflow.blank(),
        "promise": "Veja o que acontece no tecido",
        "cover": "Qual é a diferença?",
        "sources": [dict(url="https://example.org/fonte", note="Ponto de teste sem afirmação médica.")],
        "hypothesis": "Avaliar o gesto aos três segundos.",
        "audience": "Quem já fez isso.",
        "shortCount": 1,
        "shots": [
            dict(text="Qual é a toalha?", action="Zoom na toalha", scene="banho-1"),
            dict(text="Olhe a trama de perto.", action="Zoom no tecido", scene="banho-2"),
        ],
    }


def approve(eid):
    d = app.get(["edition", eid])
    e = d["edition"]
    return action(
        eid,
        "review",
        item=e["current"] or e["script"],
        decision="approved",
        checks={k: True for k in d["checks"]},
    )


def source(eid, kind="final", real=False):
    fmt = ed(eid)["format"]
    folder = DATA / "producoes" / eid / ident("take")
    shutil.copytree(sandbox / fmt, folder)
    with db(True) as c:
        e = c.active(eid)
        vid = add_version(
            c,
            eid,
            kind,
            folder / "Video.mp4",
            dict(cover=folder / "Capa.jpg", caption=folder / "Legenda-Post.txt", cc=folder / "pt-BR.srt"),
            "Teste",
            "Teste local",
            "Arquivo externo",
            e["script"],
            e["current"],
        )
        if not real:
            c.set(
                "versions",
                vid,
                qa=dump(dict(hash=c.get("versions", vid)["hash"], checked=now(), blocked=False, issues=[])),
            )
    return vid


def plan(eid, network="youtube", **kw):
    args = dict(
        network=network,
        mode="draft",
        title=ed(eid)["title"],
        caption=FIRST + "\n\nPor que isso acontece?",
        synthetic="no",
        audience=True,
    )
    args.update(kw)
    return action(eid, "plan", **args)


def old(hours):
    return stamp(date(now()) - dt.timedelta(hours=hours))


class Studio(unittest.TestCase):
    def test_videoteca_congela_anexo_e_mestre_mesmo_nome(self):
        from estudio import library, history

        (ROOT / "output").mkdir(exist_ok=True)
        with TemporaryDirectory(dir=ROOT / "output") as folder:
            path = Path(folder)
            video = path / "Video.mp4"
            txt = path / "Legenda-Post.txt"
            shutil.copyfile(sandbox / "vertical" / "Video.mp4", video)
            write(txt, "Legenda A")
            row = dict(
                id=71717, f=relative(video), t="Edição externa", g="Anatomia 3D", v="Full HD", l=relative(txt)
            )
            a = library.signatures([row])
            with db(True) as c:
                library.index_item(c, row)
                orig = c.one("select * from versions where origin='Videoteca'")
                self.assertEqual(read(local(json.loads(orig["files"])["caption"])), "Legenda A")
                write(txt, "Legenda B")
                self.assertNotEqual(a, library.signatures([row]))
                library.index_item(c, row)
                library.index_item(c, row)
                v = c.all("select * from versions order by seq")
                self.assertEqual(len(v), 2)
                self.assertEqual(c.get_edition(orig["edition"])["current"], v[1]["id"])
                self.assertEqual(read(local(json.loads(v[0]["files"])["caption"])), "Legenda A")
                self.assertEqual(read(local(json.loads(v[1]["files"])["caption"])), "Legenda B")
                self.assertNotEqual(review_key(v[0]), review_key(v[1]))
                with video.open("ab") as out:
                    out.write(b"\x00\x00\x00\x08free")
                library.index_item(c, row)
                later = c.all("select * from versions order by seq")
                self.assertEqual(len(later), 3)
                self.assertEqual(later[0]["hash"], v[0]["hash"])
                self.assertNotEqual(later[0]["hash"], later[-1]["hash"])
                self.assertEqual(later[0]["video"], later[1]["video"])
                video.rename(path / "Movido.mp4")
                history.moved_files(c)
                for item in c.all("select * from versions"):
                    self.assertTrue(valid_version(item).is_relative_to(DATA / "historico"))

    def test_buffer_lista_por_link_exato_e_preserva_fila_antiga(self):
        from estudio.library import CHANNELS

        yt = "a" * 24
        override = patch.dict(CHANNELS, {yt: "youtube"})
        override.start()
        self.addCleanup(override.stop)
        eid = topic()
        source(eid)
        ig = action(
            eid,
            "link",
            network="instagram",
            url="https://www.instagram.com/reel/VERIFICADA_1/",
            published=old(24),
        )["id"]
        y = action(eid, "link", network="youtube", url="https://www.youtube.com/shorts/TTTTTTTTTT1")["id"]
        with db(True) as c:
            c.set("posts", y, state="scheduled", origin="Buffer • recibo", url="", remote="5" * 24)
        new = dict(
            id="a" * 24,
            channelId="inst",
            channelService="instagram",
            status="sent",
            sentAt=old(24),
            externalLink="https://instagram.com/p/VERIFICADA_1/?consulta=1",
            metricsUpdatedAt=now(),
            metrics=[dict(type="reactions", value=98), dict(type="averageTimeWatched", value=1.72)],
        )
        oldyt = dict(
            id="5" * 24,
            channelId=yt,
            channelService="youtube",
            status="sent",
            sentAt=old(5),
            externalLink="https://youtube.com/shorts/TTTTTTTTTT1",
        )

        def page(*rows, cursor=None):
            return dict(
                posts=dict(
                    edges=[dict(node=v) for v in rows],
                    pageInfo=dict(hasNextPage=bool(cursor), endCursor=cursor),
                )
            )

        with (
            patch("manual_buffer.channels", return_value=("org", dict(instagram="inst", tiktok="tt"))),
            patch.object(connections, "buffer_key", return_value="test"),
            patch.object(connections, "buffer_post", return_value=oldyt),
            patch(
                "manual_buffer.request",
                side_effect=[page({**new, "channelId": "outro"}, cursor="next"), page(new)],
            ) as read,
        ):
            r = connections.sync_buffer()
            self.assertEqual(read.call_args_list[-1].args[-1]["after"], "next")
            self.assertEqual(r["linked"], 1)
            self.assertEqual(r["checked"], 2)
            self.assertEqual(r["readings"], 1)
            self.assertEqual(r["failed"], 0)
        with db() as c:
            self.assertEqual(c.get("posts", ig)["remote"], new["id"])
            self.assertEqual(c.get("posts", y)["state"], "published")
            self.assertEqual(
                json.loads(c.one("select data from measurements where post=?", ig)["data"]),
                {"likes": 98, "watchSec": 1.72},
            )
        with patch("manual_buffer.request", return_value=page(new, {**new, "id": "b" * 24})):
            _, links = connections.recent_buffer(
                "dummy", "org", dict(instagram="inst", tiktok="tt"), dict(metrics=True)
            )
            self.assertIsNone(next(iter(links.values())))

    def test_referencia_fixa_compara_o_mesmo_indicador(self):
        from estudio.editor import comparable_notes

        def post(eid, n):
            vid = source(eid)
            with db(True) as c:
                c.set("versions", vid, hash=digest(["experimento", n]))
            return action(
                eid,
                "link",
                network="instagram",
                url="https://www.instagram.com/reel/TESTEABERTURA" + str(n) + "/",
                published=old(50),
            )["id"]

        a = topic()
        p = post(a, 1)
        with db(True) as c:
            first = performance.measure(c, p, old(26), dict(viewers=1000, shares=20))
            performance.measure(c, p, old(13), dict(viewers=2000, shares=90))
        fields = dict(
            title="Outro assunto " + ident("t"),
            goal="Testar a escolha visual.",
            metric="sharesPerKViewers",
            baseline=first,
        )
        for patch in (
            dict(account="rafaela"),
            dict(format="horizontal"),
            dict(metric="retention9"),
            dict(goal=""),
        ):
            with self.assertRaises(Problem):
                app.action("topic", {**fields, **patch})
        b = app.action("topic", fields)["edition"]
        self.assertEqual(app.get(["edition", a])["related"][0]["id"], b)
        q = post(b, 2)

        def result():
            return app.get(["edition", b])["experiment"]

        with db(True) as c:
            performance.measure(c, q, old(26), dict(views=1000, shares=36))
            performance.measure(c, q, old(5), dict(viewers=1000, shares=300))
            performance.measure(c, p, old(2), dict(viewers=10000, shares=500))
            self.assertEqual(comparable_notes(c, c.get_edition(b))["teste_escolhido"]["valor"], 20)
        self.assertIsNone(result()["candidate"])
        with db(True) as c:
            performance.measure(c, q, old(25), dict(viewers=2000, shares=0))
        r = result()
        self.assertEqual(r["delta"], -20)
        self.assertEqual(r["candidate"]["value"], 0)
        self.assertEqual(r["reference"]["id"], first)
        self.assertEqual(r["candidate"]["edition"], b)
        with db(True) as c:
            c.set("versions", c.get_edition(b)["current"], meta=dump(dict(duration=9)))
            from estudio.experiments import compare

            self.assertIsNone(compare(c, c.get_edition(b))["candidate"])
            c.rollback()

    def test_troca_de_camera_no_corte(self):
        from estudio.recorder import speaker_modes, speaker_layout
        import numpy as np

        frames = [dict(start=i * 2, cut=i * 2, stop=i * 2 + 2) for i in range(12)]
        rows = [{} for i in frames]
        rows[0]["presenter"] = "off"
        rows[4]["presenter"] = "on"
        modes = speaker_modes(rows, dict(duration=24, lines=frames))
        self.assertFalse(modes[0])
        self.assertTrue(modes[4] and modes[1] and modes[-1])
        self.assertFalse(modes[3])
        img = np.full((960, 540, 3), 85, dtype="uint8")
        img[-1] = 220
        out = speaker_layout(img)
        self.assertEqual(out.shape, img.shape)
        self.assertLess(out[-20:].max(), 85)

    def test_acervo_nao_mistura_planos_particulares(self):
        from estudio import editor

        plans = [
            dict(id="p", wide=False),
            dict(id="r", wide=False, account="rafaela", imported=True, curated=True),
            dict(id="pessoal", wide=False, account="manual", imported=True),
        ]
        with patch("estudio.scenes.profile", return_value=plans):

            def read_ids(a):
                return [x["id"] for x in editor.editorial_plans(dict(account=a, format="vertical"))]

            self.assertEqual(["p"], read_ids("manual"))
            self.assertEqual(["p", "r"], read_ids("rafaela"))

    def test_poc_numerada_respeita_a_entrega(self):
        from estudio import library

        pr = sandbox / "projetos-teste"
        home = pr / "ExemploJS"
        for i in (2, 3, 9, 11, 15):
            write(home / ("POC" + str(i)) / ("Exemplo-POC" + str(i) + ".mp4"), b"videoteca")
        with patch.object(library, "PROJECTS", pr):
            p = home / "POC11" / "Exemplo-POC11.mp4"
            self.assertEqual([v.parent.name for v in library.related(p)], ["POC2", "POC3", "POC9", "POC11"])

    def test_nicolas_reaproveita_so_fala_e_perfil_identicos(self):
        import numpy as np

        pr = sandbox / "projetos-voz"
        p = pr / "FonteJS" / "FullHD-Nicolas"
        write(p / "roteiro.txt", "Você viu?")
        write(p / "voz/lines.json", dict(lines=[dict(text="Você viu?", start=0.1, end=0.8)]))
        sound.write_wav(p / "voz/voice.wav", np.zeros(48000))
        rows = [dict(text="Você viu?")]
        with patch.object(sound, "PROJECTS", pr):
            self.assertIsNone(sound.existing_voice(rows)[0])
            write(p / "voz/perfil.json", dict(id_voz=sound.VOICE_ID))
            self.assertEqual(sound.existing_voice(rows)[1], p / "voz")
            self.assertIsNone(sound.existing_voice([dict(text="Você viu?", spoken="Você viu.")])[0])
            self.assertIsNone(sound.existing_voice([dict(text="O que você viu?")])[0])
            write(p / "voz/perfil.json", dict(id_voz="outra"))
            self.assertIsNone(sound.existing_voice(rows)[0])

    def test_ritmo_da_versao(self):
        f = DATA / "entradas" / "marcacao.srt"
        write(
            f,
            "1\r\n00:00:00,350 --> 00:00:01.8\r\n<i>Primeiro</i> teste\r\n\r\n2\r\n00:00:02,100 --> 00:00:04,800\r\nÚltima\r\nfala",
        )
        v = dict(
            files=dump(dict(cc=relative(f), timeline="$/entradas/ausente.json")), meta=dump(dict(duration=3.5))
        )
        out = app.playback.timing(v)
        self.assertEqual(
            out["lines"],
            [dict(start=0.35, end=1.8, text="Primeiro teste"), dict(start=2.1, end=3.5, text="Última fala")],
        )
        self.assertRaises(Problem, app.playback.sample, "../entradas/marcacao")

    def test_amostra_so_entra_uma_vez_sem_aprovacao(self):
        base = DATA / "exemplos"
        write(
            base / "bexiga.json",
            dict(
                workflow.blank(),
                question="Pergunta de demonstração?",
                sources=[dict(url="https://example.org", note="teste")],
            ),
        )
        write(base / "bexiga.mp4", b"arquivo de ensaio")
        eid = app.action("sample", {})["edition"]
        self.assertEqual(app.action("sample", {})["edition"], eid)
        with db() as c:
            e = c.get_edition(eid)
            self.assertTrue(e["script"])
            self.assertFalse(e["current"])
            self.assertFalse(c.approved(e["script"]))
            self.assertFalse(c.one("select id from posts where edition=?", eid))

    def test_intervalos_de_fala_com_duas_frases(self):
        class Reader:
            def phonemize(self, s):
                return s.split("|")

        args = (Reader(), ["oi|e aí?", "tudo bem."])
        self.assertEqual(
            sound.group_phrases(*args, ["oi", "e aí?", "tudo bem."], [0, 2, 4], [1, 3, 5]), ([0, 4], [3, 5])
        )
        self.assertIsNone(sound.group_phrases(*args, ["oi", "e aí? tudo bem."], [0, 2], [1, 3]))

    def setUp(self):
        with db(True) as c:
            for table in [
                "drafts",
                "jobs",
                "voices",
                "experiments",
                "measurements",
                "hypotheses",
                "posts",
                "comments",
                "reviews",
                "events",
                "versions",
                "scripts",
                "editions",
                "projects",
                "receipts",
                "config",
            ]:
                c.execute("DELETE FROM " + table)

    def test_01_draft_concurrency(self):
        eid = topic()
        d = doc()
        saved = action(eid, "draft", doc=d)
        with self.assertRaises(Problem):
            action(eid, "draft", doc=d)
        with self.assertRaises(Problem):
            action(eid, "save", doc=d, draftStamp="old")
        version = action(eid, "save", doc=d, draftStamp=saved["updated"])["script"]
        self.assertEqual(app.get(["script", version])["shots"][0]["text"], d["shots"][0]["text"])
        self.assertIsNone(app.get(["edition", eid])["draft"])
        with self.assertRaises(Problem):
            app.action("draft", dict(edition=eid, rev=1, doc=d))
        with self.assertRaises(Problem):
            app.action("topic", dict(title=ed(eid)["title"].upper()))
        self.assertIsNotNone(action(eid, "fork", format="horizontal")["edition"])

    def test_02_checks_and_invalidations(self):
        eid = topic()
        d = doc()
        d["sources"] = []
        action(eid, "save", doc=d)
        with self.assertRaises(Problem):
            approve(eid)
        sid = action(eid, "save", doc=doc())["script"]
        with self.assertRaises(Problem):
            action(eid, "review", decision="approved", checks={}, item=sid)
        approve(eid)
        action(eid, "note", item=sid, text="Confira a palavra.")
        with db() as c:
            self.assertFalse(c.approved(sid))
            comment = c.one("select * from comments where item=?", sid)
        with self.assertRaises(Problem):
            approve(eid)
        action(eid, "resolve", id=comment["id"])
        approve(eid)
        with db() as c:
            workflow.allowed(c, c.active(eid), "short")
        with self.assertRaises(Problem):
            action(eid, "job", kind="final")
        with self.assertRaises(Problem):
            action(eid, "job", kind="full")

    def test_03_prefix(self):
        eid = topic()
        d = doc()
        d["shots"][1]["scene"] = "novo"
        action(eid, "save", doc=d)
        approve(eid)
        vid = source(eid, "short")
        with db(True) as c:
            c.set("versions", vid, origin="Estúdio")
        approve(eid)
        with self.assertRaises(Problem):
            action(eid, "job", kind="full")
        action(eid, "save", doc=doc())
        approve(eid)
        with db() as c:
            workflow.allowed(c, c.active(eid), "full")
        d = doc()
        d["shots"][0]["text"] = "Abertura nova?"
        action(eid, "save", doc=d)
        approve(eid)
        with self.assertRaises(Problem):
            action(eid, "job", kind="full")

    def test_04_mixed_accounts_and_geometry(self):
        d = doc()
        d["caption"] = "Siga @drarafaelatinoco"
        self.assertTrue(workflow.validation(d, "manual")["blocked"])
        d["caption"] = FIRST
        self.assertTrue(workflow.validation(d, "rafaela")["blocked"])
        with self.assertRaises(Problem):
            local("../arquivo.mp4")
        with self.assertRaises(Problem):
            local("$/estudio.sqlite")
        with self.assertRaises(Problem):
            workflow.design.design(dict(nodes=[dict(shape="script")]))
        with self.assertRaises(Problem):
            workflow.design.design(dict(nodes=[dict(shape="copo", count=30)]))
        with self.assertRaises(Problem):
            workflow.design.design(dict(nodes=[dict(shape="esfera", parent=0)]))
        d = doc()
        d["shots"] = [
            dict(text="O contato com a pele.", action="Duas toalhas na bancada", scene="banho-3"),
            dict(text="E a toalha?", action="Contato direto", scene="mpox-9"),
        ]
        self.assertTrue(editorial.alignments(d))

    def test_05_real_qc_cover_and_no_network(self):
        eid = topic()
        vid = source(eid, real=True)
        with self.assertRaises(Problem):
            approve(eid)
        jobs.inspect_version(vid)
        approve(eid)
        with db() as c:
            v = c.get("versions", vid)
        with self.assertRaises(Problem):
            plan(eid, caption="Não tem a linha correta")
        with self.assertRaises(Problem):
            plan(eid, mode="schedule", due=now())
        q = distribution.make_dist(v)
        self.assertEqual((q["frames"], q["offset"]), (66, 2100))
        packet = distribution.package_dir(v) / "Redes.mp4"
        self.assertTrue(app.library.same_streams(local(v["video"]), packet, 60))
        self.assertFalse(app.library.same_streams(sandbox / "horizontal/Video.mp4", packet, 60))
        pids = plan(eid, networks=["tiktok", "instagram", "youtube"], mode="now")["ids"]
        self.assertEqual(len(pids), 3)
        for pid in pids:
            check = app.action("simulate", dict(post=pid))
            self.assertEqual(check["offset"], 2100)
            self.assertEqual(check["hash"], q["hash"])
            with self.assertRaises(Problem):
                app.action("challenge", dict(edition=eid, rev=ed(eid)["rev"], kind="send", post=pid))
            with self.assertRaises(Problem):
                distribution.dispatch(pid, "sem-autorizacao")
        with self.assertRaises(Problem):
            action(eid, "job", kind="send", post=pids[0])
        with self.assertRaises(Problem):
            plan(eid)
        for pid in pids:
            app.action("cancel", dict(post=pid))
        with db() as c:
            self.assertEqual(c.one("select count(*) n from posts where state='planned'")["n"], 0)

    def test_06_horizontal_and_dupes(self):
        eid = topic("horizontal")
        vid = source(eid)
        approve(eid)
        with self.assertRaises(Problem):
            plan(eid, networks=["youtube", "tiktok"])
        with db() as c:
            self.assertFalse(c.one("select * from posts"))
        due = stamp(date(now()) + dt.timedelta(days=1))
        p = plan(eid, mode="schedule", due=due)["id"]
        r = app.action("simulate", dict(post=p))
        self.assertTrue(r["cc"])
        self.assertIsNone(r["offset"])
        second = topic("horizontal")
        source(second)
        approve(second)
        with self.assertRaises(Problem):
            plan(second)
        with db() as c:
            p0 = c.get("posts", p)
            request, body = distribution.payload(p0, None)
            self.assertEqual(body["status"]["privacyStatus"], "private")
            self.assertEqual(body["status"]["publishAt"], due)
            self.assertFalse(body["status"]["containsSyntheticMedia"])
        action(eid, "note", item=vid, sec=0.5, text="Mudar a pausa")
        with self.assertRaises(Problem):
            app.action("simulate", dict(post=p))

    def test_07_rafaela_separate(self):
        eid = topic(account="rafaela")
        source(eid)
        approve(eid)
        with self.assertRaises(Problem):
            plan(eid)
        with self.assertRaises(Problem):
            plan(eid, mode="manual")
        pid = plan(eid, mode="manual", caption="A dúvida de hoje. Veja o detalhe.")["id"]
        with self.assertRaises(Problem):
            app.action("simulate", dict(post=pid))
        with self.assertRaises(Problem):
            action(
                eid, "link", network="tiktok", url="https://www.tiktok.com/@manualdeserhumano/video/12345678912"
            )

    def test_08_tamper(self):
        eid = topic()
        vid = source(eid)
        approve(eid)
        with db() as c:
            v = c.get("versions", vid)
            path = local(json.loads(v["files"])["cover"])
        write(path, b"alterado")
        with self.assertRaises(Problem):
            plan(eid)
        with self.assertRaises(Problem):
            approve(eid)

    def test_creditos_da_edicao(self):
        draft = dict(doc(), caption="Veja a diferença.", credits="Direção de arte do Manual.")
        draft["shots"][1]["scene"] = "pelve-1"
        body = render.caption(draft, "manual", "Nicolas")
        self.assertTrue(body.startswith(FIRST + "\n\n" + draft["caption"]))
        self.assertIn(draft["credits"], body)
        self.assertIn("10.48539/HBM853.VCFM.778", body)
        self.assertNotIn("Nicolas", body)
        self.assertIn("Uso interno", render.caption(draft, "manual", "Faber"))
        draft["credits"] = "Narração • Nicolas (ElevenLabs)"
        self.assertIn(draft["credits"], render.caption(draft, "manual", "Nicolas"))

    def test_09_credits(self):
        eid = topic()
        action(eid, "save", doc=doc())
        approve(eid)
        source(eid, "full")
        approve(eid)
        with self.assertRaises(Problem):
            action(eid, "job", kind="final")
        with self.assertRaises(Problem):
            action(eid, "challenge", kind="final")
        with self.assertRaises(Problem):
            app.commit(dict(kind="final", token="errado", confirmed=True))
        with self.assertRaises(Problem):
            sound.buy_voice(eid, ed(eid)["script"], doc()["shots"], "nenhum")
        with db() as c:
            self.assertFalse(c.one("select 1 from voices"))

    def test_10_insights(self):
        p = performance.paste_insights(
            "Views\nViews\n25,600\nFollowers\n5.9%\nNon-followers\n94.1%\nViewers\n20,000\nInteractions\n2,400\nNon-followers\n98.5%\nShares\n1,000\nFollows\n120"
        )
        self.assertEqual(
            p,
            dict(
                views=25600,
                nonFollowers=94.1,
                viewers=20000,
                interactions=2400,
                nonFollowerInteractions=98.5,
                shares=1000,
                followers=120,
            ),
        )
        read = performance.indicators(p, 120)
        self.assertAlmostEqual(read["sharesPerKViewers"], 50.0, places=1)
        self.assertNotIn("sharesPerK", read)
        self.assertNotIn("retention3", read)
        q = performance.paste_insights(
            "Visualizações\n13,9 mil\nSeguidores 0,8%\nCurtidas 356\nComentários 0\nEnvios --\nEspectadores 2.100"
        )
        self.assertEqual(q, dict(likes=356, comments=0, viewers=2100))
        with self.assertRaises(Problem):
            performance.paste_insights("Shares 34\nLikes 2\nLikes 5")
        with self.assertRaises(Problem):
            performance.normalize_metrics(dict(nonFollowers=102), 70)
        with self.assertRaises(Problem):
            performance.normalize_metrics(dict(curve=[[5, 75], [4, 61]]), 70)
        with self.assertRaises(Problem):
            performance.normalize_metrics(dict(curve=[[0, 100], [80, 61]]), 70)
        x = performance.indicators(dict(curve=[[0, 100], [3, 89], [5, 59], [9, 48]]), 60)
        self.assertEqual(x["drop"], dict(start=3, end=5, points=30))

    def test_11_csv(self):
        self.assertAlmostEqual(performance.parse_value("watchSec", "01:03:27,6"), 3807.6)
        with self.assertRaises(ValueError):
            performance.parse_value("watchSec", "1:73")
        eid = topic()
        source(eid)
        canonical = "https://www.instagram.com/reel/ABCDEFGHIJK/"
        pid = action(
            eid,
            "link",
            network="instagram",
            url="https://www.instagram.com/manualdeserhumano/reel/ABCDEFGHIJK/?foo=bar",
            published=old(28),
        )["id"]
        txt = (
            "publicacao;coleta;visualizações;compartilhamentos;tempo médio s;espectadores\n"
            + canonical
            + ";"
            + old(4)
            + ";1.467;21;00:01,7;1.210"
        )
        r = app.action("csv", dict(csv=txt))
        self.assertEqual(r["rows"][0]["data"], dict(views=1467, shares=21, watchSec=1.7, viewers=1210))
        self.assertFalse(app.get(["metrics"])["rows"])
        app.action("csv", dict(csv=txt, confirm=True))
        app.action("csv", dict(csv=txt, confirm=True))
        rows = app.get(["metrics"])["rows"]
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["post"], pid)
        self.assertAlmostEqual(rows[0]["hours"], 24, places=2)
        with self.assertRaises(Problem):
            app.action("csv", dict(csv=txt.replace("1.467;", "3;"), confirm=True))
        with self.assertRaises(Problem):
            app.action("csv", dict(csv=txt.replace(canonical, "ausente")))
        with self.assertRaises(Problem):
            app.action("measure", dict(post=pid, observed=old(31), data=dict(views=6)))
        with self.assertRaises(Problem):
            app.action("measure", dict(post=pid, observed=old(-12), data=dict(views=6)))

    def test_12_comparison_window(self):
        ids = []
        for n, (account, hours, shares) in enumerate(
            [
                ("manual", 24, 10),
                ("manual", 22, 20),
                ("manual", 25, 40),
                ("manual", 90, 900),
                ("rafaela", 24, 500),
            ]
        ):
            eid = topic(account=account)
            vid = source(eid)
            with db(True) as c:
                c.set("versions", vid, hash=digest(n))
            pid = action(
                eid,
                "link",
                network="instagram",
                url="https://www.instagram.com/reel/VALIDOTESTE" + str(n),
                published=old(hours),
            )["id"]
            app.action("measure", dict(post=pid, data=dict(viewers=1000, shares=shares)))
            ids.append(pid)
        m = next(r for r in app.get(["metrics"])["rows"] if r["post"] == ids[0])
        self.assertEqual(len(m["peers"]), 2)
        self.assertEqual(m["comparison"]["sharesPerKViewers"], dict(n=2, median=30, diff=-20))

    def test_13_gallery(self):
        base = DATA.parents[1]
        (base / "Galeria").mkdir(exist_ok=True)
        shutil.copyfile(GALERIA / "modelo.html", base / "Galeria/modelo.html")
        before = [dict(id=1, t="Vídeo anterior", f="Anterior/Video.mp4")]
        eid = topic()
        v = source(eid)
        approve(eid)
        with db(True) as c:
            e = c.get_edition(eid)
            ver = c.get("versions", v)
        with self.assertRaises(Problem):
            gallery.register(e, ver, lambda *_: None)
        with patch.object(gallery, "VIDEOS", base):
            item = gallery.entry(e, ver, 10001)
        item["title"] = "Teste </script> nº 1"
        write(DATA / "videoteca.json", [item])
        self.assertEqual(gravar(before, base), 2)
        raw = (base / "Abrir.html").read_text()
        data = json.loads(
            raw.split('<script id="catalog" type="application/json">', 1)[1].split("</script>", 1)[0]
        )
        self.assertEqual(data[0], before[0])
        self.assertEqual(data[-1]["t"], item["title"])
        for k in ["f", "p", "c", "l"]:
            self.assertTrue((base / url.unquote(data[1][k])).is_file())
        write(DATA / "videoteca.json", [item, item])
        with self.assertRaises(ValueError):
            gravar(before, base)
        self.assertEqual((base / "Abrir.html").read_text(), raw)
        other = dict(id=2, t="Outro título", f="Anterior/Outro.mp4")
        p = base / "Anterior/Video.mp4"
        p.parent.mkdir(exist_ok=True)
        shutil.copyfile(sandbox / "vertical/Video.mp4", p)
        with patch("estudio.common.VIDEOS", base), patch.object(gallery, "VIDEOS", base), db(True) as c:
            before_version = add_version(c, eid, "full", p, {}, "Teste", "Guia", "Videoteca", activate=False)
            c.set("versions", v, parent=before_version)
            c.set("editions", eid, catalog=1)
            e = c.get_edition(eid)
            ver = c.get("versions", v)
            updated, entries = gallery.assemble(c, e, ver, [], before + [other])
            self.assertEqual(updated["id"], 1)
            self.assertEqual(updated["substitui"], before[0]["f"])
            write(DATA / "videoteca.json", entries)
            self.assertEqual(gravar(before + [other], base), 2)
            raw = (base / "Abrir.html").read_text()
            data = json.loads(
                raw.split('<script id="catalog" type="application/json">', 1)[1].split("</script>", 1)[0]
            )
            self.assertTrue(p.exists())
            self.assertEqual(data[0]["id"], 1)
            self.assertEqual(data[1], other)
            self.assertEqual(url.unquote(data[0]["f"]), updated["video"])
            with self.assertWarns(UserWarning):
                gravar([{**before[0], "f": "Outra/Versao.mp4"}, other], base)
            self.assertIn("Outra/Versao.mp4", (base / "Abrir.html").read_text())
            with self.assertRaises(Problem):
                gallery.assemble(c, e, {**ver, "parent": None}, [], before)
            with self.assertRaises(Problem):
                gallery.assemble(c, e, ver, entries, before)
        write(DATA / "videoteca.json", [])

    def test_14_server(self):
        http = server.Local(("127.0.0.1", 0), server.HTTP)
        threading.Thread(target=http.serve_forever, daemon=True).start()
        self.addCleanup(http.server_close)
        self.addCleanup(http.shutdown)

        def call(method, target, body=None, headers={}):
            cli = http_client.HTTPConnection("127.0.0.1", http.server_port, timeout=5)
            try:
                cli.request(method, target, body=body, headers=headers)
                r = cli.getresponse()
                return r.status, r.read()
            finally:
                cli.close()

        from http import client as http_client

        self.assertEqual(call("GET", "/health")[0], 200)
        self.assertEqual(call("GET", "/api/overview", headers={"Host": "unrelated.invalid"})[0], 403)
        self.assertEqual(call("GET", "/api/overview", headers={"Sec-Fetch-Site": "cross-site"})[0], 403)
        headers = {
            "X-Estudio": server.SESSION,
            "Origin": "http://127.0.0.1:" + str(http.server_port),
            "Content-Type": "application/json",
        }
        body = dump(dict(title="Ensaio")).encode("utf8")
        self.assertEqual(call("POST", "/api/topic", body)[0], 400)
        status, data = call("POST", "/api/topic", body, headers)
        self.assertEqual(status, 200)
        eid = json.loads(data)["edition"]
        file = sandbox / "vertical"
        up = {}
        for name, field in [("Video.mp4", "video"), ("Capa.jpg", "cover")]:
            payload = (file / name).read_bytes()
            st, r = call(
                "POST",
                "/upload/" + name.split(".")[-1],
                payload,
                {**headers, "Content-Type": "application/octet-stream"},
            )
            self.assertEqual(st, 200)
            up[field] = json.loads(r)["name"]
        vid = action(eid, "upload", **up, stage="final", external=True, caption=FIRST + "\n\nUm exemplo.")[
            "version"
        ]
        st, r = call("GET", "/media/" + vid + "/video", headers={"Range": "bytes=0-863"})
        self.assertEqual((st, r), (206, (file / "Video.mp4").read_bytes()[:864]))
        self.assertEqual(
            call("GET", "/media/" + vid + "/video", headers={"Range": "bytes=999999999-1000000000"})[0], 416
        )
        self.assertEqual(call("GET", "/dados/estudio.sqlite")[0], 404)

    def test_15_recovery_and_backup(self):
        eid = topic()
        vid = source(eid)
        approve(eid)
        pid = plan(eid)["id"]
        with db(True) as c:
            c.set("posts", pid, state="sending")
            c.insert(
                "jobs",
                id="j1",
                edition=eid,
                kind="short",
                state="running",
                progress=24,
                message="Teste",
                created=now(),
                updated=now(),
            )
        setup(recover=True)
        with db() as c:
            self.assertEqual(c.get("posts", pid)["state"], "uncertain")
            self.assertEqual(c.get("jobs", "j1")["state"], "interrupted")
        path = DATA / "backups" / backup()
        with contextlib.closing(sqlite3.connect(path.as_uri() + "?mode=ro&immutable=1", uri=True)) as copy:
            self.assertEqual(copy.execute("PRAGMA integrity_check").fetchone()[0], "ok")
            self.assertIsNone(copy.execute("PRAGMA foreign_key_check").fetchone())
            self.assertEqual(
                copy.execute("select state from posts where id=?", (pid,)).fetchone()[0], "uncertain"
            )
        self.assertFalse(Path(str(path) + "-wal").exists())
        self.assertFalse(Path(str(path) + "-shm").exists())

    def test_16_network_payloads(self):
        pid = "um-destino"
        for net in ("instagram", "tiktok"):
            for mode in ["now", "draft", "schedule"]:
                req = dict(mode=mode, synthetic="no", due=old(-1) if mode == "schedule" else None)
                p = dict(network=net, caption=FIRST + "\n\nTexto", title="Título", request=dump(req))
                data, body = distribution.payload(p, 19400)
                self.assertEqual(
                    body["mode"],
                    {"now": "shareNow", "draft": "addToQueue", "schedule": "customScheduled"}[mode],
                )
                self.assertEqual(body["saveToDraft"], mode == "draft")
                self.assertEqual(data["thumbnailOffset"], 19400)
                if net == "tiktok":
                    self.assertFalse(body["metadata"][net]["isAiGenerated"])
                else:
                    self.assertEqual(body["metadata"][net]["type"], "reel")

    def test_17_manual_receipts(self):
        self.assertEqual(
            connections.metric_map(
                [
                    {"type": "videoViews", "value": "2"},
                    {"type": "impressions", "value": None},
                    {"type": "saves", "value": 0},
                ]
            ),
            dict(views=2, saves=0),
        )
        with self.assertRaises(Problem):
            distribution.checked_link(
                "instagram", "https://www.instagram.com/drarafaelatinoco/reel/ABCDEFGHIJK/", "manual"
            )
        with self.assertRaises(Problem):
            distribution.checked_link("youtube", "https://example.com/watch?v=abcdefghijk", "manual")
        with self.assertRaises(Problem):
            distribution.checked_link("tiktok", "https://www.tiktok.com/@outro/video/999999999999", "manual")
        self.assertEqual(
            distribution.checked_link("youtube", "https://youtube.com/shorts/abcdefghijk?foo=1", "manual"),
            "https://www.youtube.com/watch?v=abcdefghijk",
        )

    def test_18_clip(self):
        from estudio import scenes, graphics

        eid = topic()
        file = ident("u") + ".mp4"
        shutil.copyfile(sandbox / "horizontal" / "Video.mp4", DATA / "entradas" / file)
        with self.assertRaises(Problem):
            action(eid, "clip", file="../fora.mp4", own=True, title="Cena")
        with self.assertRaises(Problem):
            action(eid, "clip", file=file, title="Cena")
        plan = action(eid, "clip", file=file, own=True, title="Cena em movimento")["plan"]
        sid = plan["id"]
        self.assertEqual(plan["account"], "manual")
        self.assertEqual(plan["seconds"], 2)
        self.assertTrue(plan["wide"])
        self.assertFalse((DATA / "entradas" / file).exists())
        local = {}
        scenes.clips.load(local, {})
        self.assertEqual(local[sid], plan)
        file = ident("u") + ".mp4"
        shutil.copyfile(sandbox / "horizontal" / "Video.mp4", DATA / "entradas" / file)
        self.assertEqual(action(eid, "clip", file=file, own=True, title="Mesma imagem")["plan"]["id"], sid)
        path = scenes.clips.verified(sid)
        self.assertFalse(probe(path)["audio"])
        v = doc()
        v["shots"][0].update({"scene": sid, "in": 0.2, "out": 1.7})
        v = workflow.normalize(v)
        self.assertFalse(workflow.script_issues(v, "manual")["blocked"])
        self.assertTrue(workflow.script_issues(v, "rafaela")["blocked"])
        self.assertEqual(scenes.timing(v["shots"][0]), [sid, 0.2, 1.7])
        with graphics.Graphics(270, 480) as g:
            a = g.frame(sid, 0.2, clean=True)
            b = g.frame(sid, 1.62, clean=True)
            c = g.frame(sid, 0.2, clean=True)
            self.assertEqual(a, c)
            self.assertNotEqual(a, b)
            self.assertEqual(Image.open(__import__("io").BytesIO(a)).size, (270, 480))
        path.write_bytes(b"incorreto")
        with self.assertRaises(Problem):
            scenes.clips.verified(sid)

    def test_base_de_ensaio_nao_abre_chaves(self):
        with patch("keyring.get_password", side_effect=AssertionError("Consulta fora do Estúdio")) as call:
            links = connections.link_status()
            self.assertFalse(any(links[k] for k in ("youtube", "analytics", "cc", "buffer", "nicolas")))
            self.assertIsNone(connections.buffer_key())
            with self.assertRaises(Problem):
                connections.youtube_creds()
            call.assert_not_called()

    def test_19_trial_key(self):
        e = ed(topic())
        original = workflow.normalize(doc())
        sig = workflow.preview_signature(e, original)
        w = workflow.normalize(original)
        self.assertEqual(sig, workflow.preview_signature(e, w))
        w["shots"][1]["text"] = "O final pode mudar."
        self.assertEqual(sig, workflow.preview_signature(e, w))
        w["shots"][0]["text"] = "Outra abertura."
        self.assertNotEqual(sig, workflow.preview_signature(e, w))
        self.assertNotEqual(sig, workflow.preview_signature({**e, "title": "Outro título"}, original))
        self.assertNotEqual(sig, workflow.preview_signature(e, {**original, "music": "sem"}))

    def test_20_confirmations_and_timeouts(self):
        # Teste isolado dos recibos. Os dois pontos de saída são substituídos pelo simulador.
        eid = topic("horizontal")
        source(eid)
        approve(eid)
        p = plan(eid, mode="now")["id"]
        with (
            patch.object(distribution, "send_youtube", side_effect=TimeoutError()) as youtube,
            patch.object(
                distribution, "send_buffer", side_effect=AssertionError("Buffer não deveria ser acionado")
            ) as buffer,
            patch.object(distribution, "link_status", return_value={"youtube": True, "cc": True}),
            patch.object(distribution, "PROD", True),
        ):
            self.assertFalse(PROD)
            auth = action(eid, "challenge", kind="send", post=p)
            with patch.object(app, "enqueue", return_value={"job": "simulado"}) as push:
                app.action("commit", dict(kind="send", token=auth["token"], confirmed=True))
                token = push.call_args[0][2]
                self.assertEqual(token, digest(auth["preview"]))
                with self.assertRaises(Problem):
                    app.action("commit", dict(kind="send", token=auth["token"], confirmed=True))
            with db(True) as c:
                c.set("posts", p, caption=FIRST + "\n\nUma legenda alterada.")
            with self.assertRaises(Problem):
                distribution.dispatch(p, token)
            self.assertFalse(youtube.called)
            with db() as c:
                self.assertEqual(c.get("posts", p)["state"], "planned")
                sig = digest(distribution.prepare(c, p, True))
            with self.assertRaises(Problem):
                distribution.dispatch(p, sig)
            self.assertEqual(youtube.call_count, 1)
            with db() as c:
                self.assertEqual(c.get("posts", p)["state"], "uncertain")
            with self.assertRaises(Problem):
                distribution.dispatch(p, sig)
            self.assertEqual(youtube.call_count, 1)
            self.assertFalse(buffer.called)
            with self.assertRaises(Problem):
                plan(eid)
            pid = action(eid, "link", network="youtube", url="https://youtu.be/abcdefghijk", published=old(1))[
                "id"
            ]
            self.assertEqual(pid, p)
            with db() as c:
                self.assertEqual(c.get("posts", p)["state"], "published")

    def test_21_links_insights(self):
        self.assertEqual(
            distribution.checked_link(
                "instagram", "https://instagram.com/p/AbCdEfGhIj/?utm_medium=ref", "manual"
            ),
            "https://www.instagram.com/reel/AbCdEfGhIj/",
        )
        eid = topic()
        source(eid)
        pid = action(
            eid,
            "link",
            network="instagram",
            url="https://www.instagram.com/reel/AbCdEfGhIj/",
            published=old(24),
        )["id"]
        other = topic()
        with self.assertRaises(Problem):
            action(other, "link", network="instagram", url="https://www.instagram.com/p/AbCdEfGhIj/")
        csv = "publicacao;coleta;envios\nhttps://www.instagram.com/p/AbCdEfGhIj/;" + now() + ";8"
        self.assertEqual(app.action("csv", {"csv": csv})["rows"][0]["post"], pid)
        with db(True) as c:
            c.set("posts", pid, remote="0" * 24)
        response = {
            "id": "0" * 24,
            "channelId": "test-channel",
            "channelService": "Instagram",
            "status": "SENT",
            "sentAt": old(24),
            "externalLink": "https://www.instagram.com/p/AbCdEfGhIj/",
            "metrics": [{"type": "videoViews", "value": 1221}],
            "metricsUpdatedAt": now(),
        }
        with (
            patch("manual_buffer.channels", return_value=("dummy", {"instagram": "test-channel"})),
            patch.object(connections, "buffer_key", return_value="test"),
            patch.object(connections, "buffer_post", return_value=response),
        ):
            self.assertEqual(connections.sync_buffer()["checked"], 1)
            self.assertEqual(connections.sync_buffer()["failed"], 0)
        with db() as c:
            self.assertEqual(c.get("posts", pid)["url"], "https://www.instagram.com/reel/AbCdEfGhIj/")
            self.assertEqual(c.one("select count(*) n from measurements")["n"], 1)
