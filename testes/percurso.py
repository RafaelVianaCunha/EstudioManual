"""Fluxo de uso no navegador. O texto de exemplo é local e as prévias e verificações são reais."""

from pathlib import Path
import tempfile, sys, os, threading, re, json
from unittest.mock import patch
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / "output" / "percurso"
out.mkdir(parents=True, exist_ok=True)
temp = tempfile.TemporaryDirectory(dir=out)
os.environ["ESTUDIO_DATA"] = str(Path(temp.name) / "dados")
sys.path.insert(0, str(root))
from estudio import server, service, jobs, workflow, editor, sound, distribution
from estudio.db import *

assert not PROD and DATA.is_relative_to(out)
fonte = "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/m/mpox/faq/como-a-mpox-e-transmitida"


def fixture():
    doc = workflow.blank()
    doc.update(
        cover="Qual é a sua toalha?",
        audience="Famílias que compartilham o banheiro.",
        promise="Entender o risco de dividir uma toalha.",
        hypothesis="A escolha visual ajuda a reter até a primeira resposta?",
        shortCount=3,
        takeaway="Separe as toalhas.",
        question="Por que separar as toalhas?",
        sources=[
            dict(
                note="O contato direto é a principal via. Toalhas recentemente contaminadas são uma via possível.",
                url=fonte,
            )
        ],
        shots=[
            dict(scene=s, text=t, action=a, source="1")
            for s, t, a in [
                ("banho-1", "Você sabe qual dessas toalhas é a sua?", "Duas toalhas, uma amarela e uma azul."),
                (
                    "banho-2",
                    "Se alguém em casa está com mpox, essa pergunta faz diferença.",
                    "A câmera se aproxima do tecido.",
                ),
                (
                    "mpox-9",
                    "O vírus passa principalmente pelo contato físico próximo e direto.",
                    "Contato de pele em detalhe.",
                ),
                (
                    "banho-3",
                    "Uma toalha que acabou de ser contaminada também pode transmitir o vírus.",
                    "Ampliação da superfície da toalha.",
                ),
                (
                    "banho-4",
                    "Por isso, se houver suspeita de mpox, cada pessoa usa a sua.",
                    "As duas toalhas ficam separadas.",
                ),
            ]
        ],
    )
    return doc


def test():
    setup()
    http = server.Local(("127.0.0.1", 0), server.HTTP)
    host = "http://127.0.0.1:" + str(http.server_port) + "/"
    threading.Thread(target=http.serve_forever, daemon=True).start()
    jobs.start()
    with (
        patch.object(
            editor,
            "research",
            return_value=dict(proposal={**workflow.blank(), "sources": fixture()["sources"]}),
        ),
        patch.object(editor, "generate_script", return_value=dict(proposal=fixture())),
        patch.object(
            editor,
            "critique",
            return_value={"checks": [], "firstChange": "Conferir a transição da toalha para o contato."},
        ),
        patch.object(sound, "buy_voice", side_effect=AssertionError("Gasto")) as buy,
        patch.object(distribution, "dispatch", side_effect=AssertionError("Envio")) as send,
        sync_playwright() as pw,
    ):
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(viewport={"width": 1366, "height": 900})
        page.set_default_timeout(10500)
        errors = []

        def error(ex):
            errors.append(str(ex))
            print("Erro na tela:", str(ex)[:240], flush=True)

        page.on("pageerror", error)
        page.on("response", lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
        page.route(
            "**/*", lambda route: route.continue_() if route.request.url.startswith(host) else route.abort()
        )

        def btn(name):
            return page.get_by_role("button", name=name, exact=isinstance(name, str)).first

        def stage(name):
            print(name, flush=True)
            page.screenshot(path=str(out / (name + ".png")), animations="disabled")

        def review(label):
            btn(label).wait_for()
            fields = page.locator(".toggle input[type=checkbox]:visible")
            assert fields.count() >= 3, fields.count()
            for field in fields.all():
                field.check()
            btn(label).click()

        try:
            page.goto(host)
            btn("Nova pauta").click()
            page.get_by_label("Título provisório").fill("Qual é a sua toalha?")
            page.get_by_label("Duração prevista em segundos").fill("24")
            page.get_by_label("Ideia e primeira imagem").fill("Duas toalhas. Uma amarela e uma azul.")
            page.get_by_role("dialog").get_by_role("button", name="Criar pauta", exact=True).click()
            btn("Da pauta à prévia").click()
            btn("Criar prévia com Faber").click()
            btn("Aplicar ao rascunho").wait_for(timeout=123000)
            page.wait_for_function("()=>document.querySelector('dialog video')?.readyState>=2")
            stage("01-ensaio")
            with db() as c:
                assert not c.one("select id from scripts") and not c.one("select id from versions")
            btn("Aplicar ao rascunho").click()
            page.get_by_text("Rascunho salvo neste Mac", exact=True).first.wait_for()
            page.reload()
            btn("Salvar versão").wait_for()
            assert page.locator("textarea").first.is_visible()
            stage("02-roteiro")
            btn("Salvar versão").click()
            review("Aprovar roteiro")
            btn("Usar a prévia como POC curta").click()
            btn("Aprovar versão").wait_for(timeout=125000)
            page.wait_for_function("()=>document.querySelector('video')?.readyState>=1")
            page.locator("video").first.evaluate("(v)=>{v.pause();v.currentTime=2.75}")
            btn(re.compile("^Notas")).click()
            btn("Marcar este segundo").click()
            page.get_by_placeholder("O que você gostaria de ajustar?").fill(
                "Conferir o detalhe aos 2,75 segundos."
            )
            btn("Salvar nota").click()
            btn("Marcar como resolvida").wait_for()
            stage("03-observacao")
            btn("Marcar como resolvida").click()
            btn("Reabrir").wait_for()
            btn("Decisão").click()
            review("Aprovar versão")
            btn("Gerar POC completa com Faber").click()
            page.wait_for_function(
                "()=>document.querySelector('video')?.duration>16 && document.body.innerText.includes('Aprovar versão')",
                timeout=126000,
            )
            stage("04-completa")
            with db() as c:
                shots = c.all("select kind,voice,meta,qa from versions order by rowid")
                assert json.loads(c.one("select result from jobs where kind='short'")["result"])["reused"]
                assert [s["kind"] for s in shots] == ["short", "full"], shots
                assert not c.one("select 1 from posts") and not c.one("select 1 from voices")
                assert not c.one("select * from drafts")
                note = c.one("select * from comments")
                assert note["resolved"] and abs(note["sec"] - 2.75) < 0.05, note
                assert c.one("select count(*) n from reviews")["n"] == 2
                for s in shots:
                    assert s["voice"] == "Faber" and not json.loads(s["qa"])["blocked"]
                    print(s["kind"], json.loads(s["meta"])["duration"], "s")
            # Exercício de resultados somente na base temporária e sem chamadas externas.
            from estudio.performance import measure

            def leitura(eid, n, viewers, shares):
                with db(True) as c:
                    path = local(c.one("select video from versions where kind='full' limit 1")["video"])
                    vid = add_version(
                        c, eid, "legacy", path, {}, "Medição simulada", "Faber", "Arquivo externo"
                    )
                    c.set("versions", vid, hash=digest(["exemplo de teste", n]))
                    pid = distribution.confirm_link(
                        c,
                        c.get_edition(eid),
                        dict(
                            network="instagram",
                            url="https://www.instagram.com/reel/TESTELOCAL" + str(n) + "/",
                            published=stamp(date(now()) - dt.timedelta(hours=24)),
                        ),
                    )
                    return measure(c, pid, now(), dict(viewers=viewers, shares=shares))

            with db(True) as c:
                eid = create(c, "Referência de teste", "manual", "vertical", 17)
            first = leitura(eid, 1, 1000, 24)
            page.goto(host + "#video/" + eid + "/resultado")
            page.reload()
            btn("Testar em outra pauta").click()
            page.get_by_label("Título provisório").fill("Uma segunda ideia sem copiar o roteiro")
            page.get_by_role("dialog").get_by_role("button", name="Criar pauta", exact=True).click()
            page.get_by_text("Ver referência de envios por mil espectadores").click()
            page.get_by_text("Depois da publicação", exact=False).first.wait_for()
            with db() as c:
                new = c.one("select edition from experiments where measurement=?", first)["edition"]
                assert new != eid and not c.get_edition(new)["script"] and not c.get_edition(new)["current"]
            second = leitura(new, 2, 2000, 60)
            page.reload()
            page.get_by_text("Diferença de +6", exact=True).first.wait_for()
            stage("05-referencia")
            page.get_by_role("link", name="Ver medição", exact=True).first.click()
            page.wait_for_function("(id)=>location.hash.endsWith('/'+id)", arg=second)
            assert not errors, errors
            assert not send.called and not buy.called
            print("OK: pesquisa e texto de teste, interface, revisão e produção local.")
        except Exception:
            stage("erro")
            print(page.locator("body").inner_text()[-800:], flush=True)
            print("erros", errors, flush=True)
            with db() as c:
                print(c.all("select kind,state,message from jobs"), flush=True)
            raise
        finally:
            browser.close()
            http.shutdown()
            http.server_close()
            jobs.Q.join()
            temp.cleanup()


if __name__ == "__main__":
    test()
