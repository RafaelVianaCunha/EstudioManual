"""Chrome/WebGL isolado. Recursos empacotados em memória, sem rede, arquivo local ou servidor externo."""

import base64, os
from .scenes import *
from playwright.sync_api import sync_playwright

MOTOR = BASE / "motor"


class Graphics:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.pages = {}
        self.reader = None
        self.errors = []

    def __enter__(self):
        self.pw = sync_playwright().start()
        env = {
            k: v
            for k, v in os.environ.items()
            if k in ("LANG", "HOME", "PATH", "TMPDIR", "USER", "LOGNAME", "SHELL")
        }
        self.chrome = self.pw.chromium.launch(
            channel="chrome",
            headless=True,
            env=env,
            args=["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-background-networking"],
        )
        return self

    def __exit__(self, *args):
        if self.reader:
            self.reader.close()
        try:
            self.chrome.close()
        finally:
            self.pw.stop()

    def route(self, r):
        u = url.urlsplit(r.request.url)
        if u.netloc != "studio.invalid" or u.scheme != "https":
            return r.abort()
        path = u.path.strip("/")
        if path in ("indices.bin", "pelve.bin"):
            path = "acervo/pelve/" + path
        base = BASE / "public" if path.startswith("fonts/") or path == "Selo.png" else MOTOR
        f = (base / path).resolve()
        mime = {
            ".png": "image/png",
            ".html": "text/html",
            ".js": "text/javascript",
            ".bin": "application/octet-stream",
            ".woff2": "font/woff2",
        }
        if not f.is_relative_to(base) or f.suffix not in mime or not f.is_file():
            return r.abort()
        r.fulfill(
            body=f.read_bytes(),
            content_type=mime[f.suffix],
            headers={
                "Content-Security-Policy": "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'"
            },
        )

    def page(self, pack):
        require(pack in {x["pack"] for x in profile()} | {"novo"}, "Conjunto de cenas ausente.")
        if pack in self.pages:
            self.pages[pack] = self.pages.pop(pack)
            return self.pages[pack]
        if len(self.pages) >= 2:
            self.pages.pop(next(iter(self.pages))).close()
        page = self.chrome.new_page(
            viewport={"width": 540, "height": 960}, service_workers="block", accept_downloads=False
        )
        page.route("**/*", self.route)
        page.on("pageerror", lambda e: self.errors.append(str(e)[:500]))
        page.on("console", lambda m: self.errors.append(m.text[:500]) if m.type == "error" else None)
        page.add_init_script("window.config=" + dump(dict(pack=pack, w=self.w, h=self.h)) + ";")
        page.goto("https://studio.invalid/screen.html")
        if not self.errors:
            page.locator("html[data-ready]").wait_for(state="attached", timeout=18000)
        require(not self.errors, "Erro na cena " + pack + ". " + str(self.errors[:1])[:360])
        self.pages[pack] = page
        return page

    def batch(self, pack, frames):
        page = self.page(pack)
        if pack.startswith("clipe-"):
            if not self.reader or self.reader.sid != pack:
                if self.reader:
                    self.reader.close()
                self.reader = clips.Reader(pack)
            data = [dict(row, image=self.reader.frame(row["time"], self.w, self.h)) for row in frames]
            images = page.evaluate(
                "async items=>{const out=[]; for(const row of items)out.push(await window.importFrame(row));return out}",
                data,
            )
        else:
            images = page.evaluate("(items)=>items.map(window.compose)", frames)
        require(not self.errors, "Erro de renderização em " + pack + ". " + str(self.errors[:1])[:360])
        return [base64.b64decode(img) for img in images]

    def frame(self, pack, t, **kw):
        return self.batch(pack, [dict(time=t, t=t, **kw)])[0]
