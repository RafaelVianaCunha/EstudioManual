"""Servidor local do Estúdio Manual. Faixas HTTP para o reprodutor do Safari e Chromium."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import argparse, mimetypes, traceback, threading, signal, fcntl, socket, urllib.request
from . import service as app
from .common import *
from .db import db, setup, sqlite3
from . import jobs

PUBLIC = (BASE / "public").resolve()
SESSION = secrets.token_urlsafe(32)
MIME = {
    ".mp4": "video/mp4",
    ".m4v": "video/mp4",
    ".mov": "video/quicktime",
    ".srt": "application/x-subrip",
    ".vtt": "text/vtt",
    ".js": "text/javascript",
    ".css": "text/css",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
    ".md": "text/plain",
    ".txt": "text/plain",
}


class Local(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 64
    allow_reuse_address = True


class HTTP(BaseHTTPRequestHandler):
    server_version = "Estudio"
    sys_version = ""
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        pass

    def setup(self):
        super().setup()
        self.connection.settimeout(100)

    def secure(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
        )

    def content(self, status, obj, mime="application/json; charset=utf-8"):
        b = obj if isinstance(obj, bytes) else dump(obj).encode()
        self.send_response(status)
        self.secure()
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(b)

    def file(self, p, attachment=False, public=False):
        if not p.is_file():
            return self.content(404, dict(error="Arquivo não encontrado."))
        size = p.stat().st_size
        rng = self.headers.get("Range", "")
        first, last = 0, size - 1
        if rng:
            m = re.fullmatch(r"bytes=(\d*)-(\d*)", rng)
            if not m or not (m[1] or m[2]):
                return self.content(416, dict(error="Trecho inválido."))
            if m[1]:
                first = int(m[1])
                if m[2]:
                    last = min(size - 1, int(m[2]))
            else:
                first = max(0, size - int(m[2]))
            if first > last or first < 0:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
        mime = MIME.get(p.suffix.lower()) or mimetypes.guess_type(str(p))[0] or "application/octet-stream"
        length = last - first + 1
        with p.open("rb") as file:
            self.send_response(206 if rng else 200)
            self.secure()
            self.send_header("Content-Type", mime + ("; charset=utf-8" if mime.startswith("text/") else ""))
            self.send_header("Content-Length", str(length))
            self.send_header("Accept-Ranges", "bytes")
            self.send_header(
                "Cache-Control",
                "private, max-age=86400"
                if public and p.suffix.lower() in (".woff2", ".jpg", ".svg", ".png")
                else "no-store",
            )
            if rng:
                self.send_header("Content-Range", f"bytes {first}-{last}/{size}")
            if attachment:
                self.send_header("Content-Disposition", "attachment; filename*=UTF-8''" + url.quote(p.name))
            self.end_headers()
            if self.command == "HEAD":
                return
            file.seek(first)
            while length > 0:
                chunk = file.read(min(256 * 1024, length))
                if not chunk:
                    break
                self.wfile.write(chunk)
                length -= len(chunk)

    def upload(self, path, size):
        require(0 < size <= 3_800_000_000, "Selecione um arquivo de até 3,8 GB.")
        require(
            app.shutil.disk_usage(DATA).free > size + 300 * 1024**2, "Libere espaço no Mac antes de importar."
        )
        ext = path.lower()
        require(ext in ("jpg", "jpeg", "png", "mp4", "m4v", "mov", "srt"), "Extensão não permitida.")
        name = ident("u") + "." + ext
        dest = DATA / "entradas" / name
        try:
            with dest.open("xb") as f:
                while size > 0:
                    b = self.rfile.read(min(262144, size))
                    require(b, "A cópia ficou incompleta.")
                    f.write(b)
                    size -= len(b)
            if ext in ("mp4", "m4v", "mov"):
                probe(dest)
        except Exception:
            dest.unlink(missing_ok=True)
            raise
        return self.content(200, dict(name=name))

    def route(self):
        host = "127.0.0.1:" + str(self.server.server_port)
        if self.headers.get("Host") != host:
            return self.content(403, dict(error="Abra o endereço local do Estúdio."))
        address = url.urlsplit(self.path)
        if (
            address.scheme
            or address.netloc
            or self.headers.get("Sec-Fetch-Site") not in ("same-origin", "none", None)
        ):
            return self.content(403, dict(error="Acesso local restrito."))
        path = url.unquote(address.path)
        a = path.strip("/").split("/")
        if self.command == "POST":
            self.close_connection = True
            require(
                self.headers.get("Origin") == "http://" + host
                and secrets.compare_digest(self.headers.get("X-Estudio", ""), SESSION),
                "A sessão mudou. Recarregue a página para continuar.",
            )
            require(not self.headers.get("Transfer-Encoding"), "Envie um arquivo com tamanho conhecido.")
            size = int(self.headers.get("Content-Length", "0"))
            if len(a) == 2 and a[0] == "upload":
                return self.upload(a[1], size)
            require(
                self.headers.get_content_type() == "application/json" and 0 < size <= 8_000_000,
                "Use JSON de até 8 MB.",
            )
            require(len(a) == 2 and a[0] == "api", "Operação desconhecida.")
            obj = json.loads(self.rfile.read(size))
            return self.content(200, app.action(a[1], obj))
        if path == "/health":
            return self.content(200, dict(app="EstudioManual", version=1, production=PROD))
        if path in ("/", "/index.html"):
            html = (PUBLIC / "index.html").read_text().replace("__LOCAL__", SESSION)
            return self.content(200, html.encode(), "text/html; charset=utf-8")
        if len(a) == 3 and a[0] == "media":
            with db() as c:
                file = app.media(c, a[1], a[2])
            return self.file(file, address.query == "baixar")
        if len(a) == 2 and a[0] == "exemplo":
            return self.file(app.playback.sample(a[1]), address.query == "baixar")
        if len(a) == 2 and a[0] == "planos" and a[1].startswith("clipe-") and a[1].endswith((".jpg", ".mp4")):
            name = "Quadro.jpg" if a[1].endswith(".jpg") else "Plano.mp4"
            return self.file(app.scenes.clips.file_for(a[1][:-4], name))
        if (
            len(a) == 3
            and a[0] == "frame"
            and re.fullmatch("j_[0-9a-f]{16}", a[1])
            and a[2] in ("0", "1", "2", "3")
        ):
            return self.file(DATA / "trabalhos" / a[1] / (a[2] + ".jpg"))
        if len(a) == 2 and a[0] == "previa" and re.fullmatch("j_[0-9a-f]{16}", a[1]):
            with db() as c:
                j = c.get("jobs", a[1])
                require(
                    j["kind"] == "guided" and j["state"] == "done" and json.loads(j["result"]).get("trial"),
                    "Esta prévia ainda não está disponível.",
                )
            return self.file(DATA / "trabalhos" / a[1] / "ensaio" / "Video.mp4", address.query == "baixar")
        if len(a) == 2 and a[0] == "recording":
            with db() as c:
                e = c.active(a[1])
            take = app.recorder.latest(e)
            require(url.parse_qs(address.query).get("nome", [""])[0] == take["name"], "A tomada mudou.")
            return self.file(local(take["path"]))
        if a[0] == "api" and len(a) in (2, 3):
            return self.content(200, app.get(a[1:]))
        pp = (PUBLIC / path.lstrip("/")).resolve()
        if pp.is_relative_to(PUBLIC) and pp.suffix.lower() in (
            ".jpg",
            ".png",
            ".svg",
            ".woff2",
            ".js",
            ".css",
            ".ico",
            ".txt",
        ):
            return self.file(pp, public=True)
        return self.content(404, dict(error="Página não encontrada."))

    def serve(self):
        try:
            self.route()
        except (ConnectionError, socket.timeout):
            self.close_connection = True
        except Problem as ex:
            self.content(400, dict(error=str(ex)[:1500]))
        except sqlite3.IntegrityError:
            self.content(
                409,
                dict(error="Já existe outro registro vinculado a esses dados. Confira as versões e a agenda."),
            )
        except (json.JSONDecodeError, ValueError, TypeError, KeyError, AttributeError) as ex:
            loc = traceback.extract_tb(ex.__traceback__)[-1]
            print(type(ex).__name__, Path(loc.filename).name, loc.lineno, flush=True)
            self.content(400, dict(error="Confira os campos e tente de novo."))
        except Exception as ex:
            loc = traceback.extract_tb(ex.__traceback__)[-1]
            print(type(ex).__name__, Path(loc.filename).name, loc.lineno, flush=True)
            self.content(500, dict(error="Falha local. Seus arquivos foram preservados."))

    do_HEAD = do_GET = do_POST = serve


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=17871)
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()
    require(1024 <= args.port <= 65535, "Porta fora do intervalo.")
    DATA.mkdir(parents=True, exist_ok=True, mode=0o700)
    lock = (DATA / "servidor.lock").open("a+")
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        lock.seek(0)
        port = int(lock.read() or args.port)
        dest = "http://127.0.0.1:" + str(port) + "/"
        r = json.load(urllib.request.urlopen(dest + "health", timeout=3))
        require(r.get("app") == "EstudioManual" and r.get("production") == PROD, "A porta local está ocupada.")
        if args.open:
            subprocess.run(["/usr/bin/open", dest])
        print("O estúdio já está aberto em " + dest)
        return
    with Local(("127.0.0.1", args.port), HTTP) as http:
        lock.truncate(0)
        lock.seek(0)
        lock.write(str(args.port))
        lock.flush()
        setup(recover=True)
        with db() as c:
            first = c.one("select count(*) n from editions")["n"] == 0
        if first and PROD:
            jobs.library.sync()
        jobs.start()
        dest = "http://127.0.0.1:" + str(args.port) + "/"
        print("Estúdio Manual em " + dest, flush=True)
        if args.open:
            subprocess.Popen(["/usr/bin/open", dest])
        try:
            http.serve_forever(poll_interval=0.3)
        except KeyboardInterrupt:
            pass
    lock.close()


if __name__ == "__main__":
    main()
