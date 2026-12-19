"""Leitura e regressão visual de todas as páginas da aplicação local. Não executa ações de rede."""

from pathlib import Path
import json, os, re, sys, urllib.request
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parents[1]
root = "http://127.0.0.1:" + os.environ.get("PORTA", "17871") + "/"
folder = base / "output/playwright"
folder.mkdir(parents=True, exist_ok=True)


def get(p):
    return json.load(urllib.request.urlopen(root + p, timeout=10))


def main():
    assert get("health")["app"] == "EstudioManual"
    episodes = {x["catalog"]: x for x in get("api/overview")["items"]}
    a = episodes[51]["id"]
    b = episodes[61]["id"]
    options = [
        ("producao", "producao", ".hero"),
        ("resultado", "resultados", ".metricFeature"),
        ("mpox", "video/" + a + "/resultado", ".metricsGrid"),
        ("pauta", "radar", "h2"),
        ("agenda", "agenda", ".calendar"),
        ("historico", "agenda/historico", ".calrow"),
        ("revisao", "video/" + b + "/revisao", "video"),
        ("roteiro", "video/" + b + "/roteiro", ".writerGrid"),
        ("entrega", "video/" + a + "/publicar", ".publayout"),
        ("log", "video/" + a + "/historico", "h2"),
        ("acervo", "videoteca/planos", ".scenes"),
        ("videos", "videoteca/videos", ".librarygrid"),
        ("ajustes", "ajustes", ".settings"),
        ("tarefas", "tarefas", "h1"),
        ("ajuda", "ajuda", "h1"),
        ("amostras", "ajuda/exemplos", ".sampleGrid video"),
        ("ritmo", "video/" + a + "/revisao", ".rightwatch"),
    ]
    wanted = sys.argv[1:]
    if wanted:
        options = [o for o in options if o[0] in wanted]
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page()
        page.on("pageerror", lambda e: errors.append([page.url, str(e)[:190]]))
        page.on("console", lambda m: errors.append([page.url, m.text[:105]]) if m.type == "error" else None)
        page.on("response", lambda r: errors.append([r.status, r.url]) if r.status >= 400 else None)
        page.route(
            "**/*",
            lambda route: route.continue_()
            if route.request.url.startswith(root) and route.request.method == "GET"
            else route.abort(),
        )
        for w, h in [(1366, 882), (390, 844)]:
            page.set_viewport_size(dict(width=w, height=h))
            for name, route, sel in options:
                page.goto(root + "#" + route)
                page.wait_for_function("(r)=>location.hash.slice(1)===r", arg=route)
                try:
                    page.wait_for_selector(sel, timeout=3500)
                except Exception:
                    print("REVER SELETOR", name, sel, page.locator("body").inner_text()[:190], flush=True)
                    if not page.locator("h1,h2").count():
                        errors.append((name, "página vazia"))
                if name == "mpox":
                    page.get_by_role("button", name="Testar em outra pauta", exact=True).click()
                    dialog = page.locator("dialog[open]")
                    dialog.wait_for()
                    assert "Envios por mil espectadores" in dialog.inner_text()
                    assert dialog.locator('input[type="number"]').input_value() == "120"
                    assert dialog.locator("select:disabled").count() == 2
                    assert dialog.locator("input[maxlength='180']").input_value() == ""
                    dialog.get_by_role("button", name="Cancelar", exact=True).click()
                    page.evaluate("window.scrollTo(0,0)")
                if name == "amostras":
                    for slug in ("mpox-curta", "mpox-completa", "mpox-final", "bexiga"):
                        page.locator('.sampleList a[href$="/' + slug + '"]').click(timeout=3000)
                        page.wait_for_function(
                            '(name)=>{const v=document.querySelector(".sampleGrid video");return v?.src.endsWith(name)&&v.readyState>=2&&v.duration>10}',
                            arg=slug,
                            timeout=5000,
                        )
                        if page.locator(".sampleGrid video").evaluate("(v)=>v.videoHeight") < 480:
                            errors.append("amostra ausente")
                if name == "ritmo":
                    page.get_by_role("button", name="Ritmo", exact=True).click(timeout=4000)
                    page.wait_for_selector(".transcript button", timeout=3000)
                    lines = page.locator(".transcript button")
                    assert lines.count() == 44
                    lines.nth(2).click()
                    page.wait_for_function(
                        'document.querySelector(".player video").currentTime>4', timeout=3000
                    )
                    page.locator(".paceFilter input[type=search]").fill("mpox")
                    assert 0 < lines.count() < 44
                    page.locator(".paceFilter input[type=search]").fill("")
                page.evaluate("document.fonts.ready")
                page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
                page.screenshot(
                    path=str(folder / (name + ("-movel" if w < 600 else "") + ".png")), animations="disabled"
                )
                info = page.evaluate(
                    """()=>({extra:document.documentElement.scrollWidth-innerWidth,top:document.querySelector('h1')?.innerText,images:Array.from(document.images).filter(x=>x.complete&&!x.naturalWidth).length})"""
                )
                if info["extra"] > 1 or info["images"]:
                    errors.append((w, name, info))
                print(w, name, info["extra"], info.get("top", "")[:36], flush=True)
        browser.close()
    print("FALHAS", errors[:20], flush=True)
    if errors:
        raise AssertionError(len(errors))


if __name__ == "__main__":
    main()
