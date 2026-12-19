import contextlib, sqlite3, json
from .common import *


class Conn(sqlite3.Connection):
    def one(self, q, *args):
        row = self.execute(q, args).fetchone()
        return dict(row) if row is not None else None

    def all(self, q, *args):
        return [dict(x) for x in self.execute(q, args)]

    def get(self, table, i):
        row = self.one("SELECT * FROM " + table + " WHERE id=?", i)
        require(row, "Não encontrei este item. Atualize a tela.")
        return row

    def insert(self, table, **kw):
        self.execute(
            f"INSERT INTO {table} ({','.join(kw)}) VALUES ({','.join('?' for _ in kw)})", list(kw.values())
        )
        return kw.get("id")

    def set(self, table, pk, **kw):
        self.execute(
            "UPDATE " + table + " SET " + ",".join(k + "=?" for k in kw) + " WHERE id=?",
            list(kw.values()) + [pk],
        )

    def event(self, e, action, text):
        self.insert("events", edition=e, action=action, text=text, created=now())

    def config(self, k, default=None):
        row = self.one("SELECT value FROM config WHERE k=?", k)
        return json.loads(row["value"]) if row else default

    def store(self, k, value):
        self.execute("INSERT OR REPLACE INTO config VALUES(?,?)", (k, dump(value)))

    def touch(self, e, **fields):
        self.execute("UPDATE editions SET rev=rev+1,updated=? WHERE id=?", (now(), e))
        if fields:
            self.set("editions", e, **fields)

    def get_edition(self, e):
        r = self.one(
            """SELECT e.*,p.account,p.title,p.brief,p.ref,p.source,p.priority,p.owner,p.goal,p.due,p.archived
                      FROM editions e JOIN projects p ON p.id=e.project WHERE e.id=?""",
            e,
        )
        require(r, "A versão solicitada não existe.")
        return r

    def active(self, e, expected=None):
        row = self.get_edition(e)
        require(not row["archived"], "Reative esta pauta para continuar.")
        if expected is not None:
            require(row["rev"] == expected, "Esta produção mudou em outra janela. Atualize antes de continuar.")
        return row

    def review(self, item):
        return (
            self.one("SELECT * FROM reviews WHERE item=? ORDER BY rowid DESC LIMIT 1", item) if item else None
        )

    def approved(self, item):
        r = self.review(item)
        return bool(r and r["decision"] == "approved")


@contextlib.contextmanager
def db(write=False):
    conn = sqlite3.connect(DATA / "estudio.sqlite", timeout=45, factory=Conn, isolation_level=None)
    conn.row_factory = sqlite3.Row
    try:
        conn.execute("PRAGMA foreign_keys=ON")
        conn.execute("PRAGMA busy_timeout=45000")
        if write:
            conn.execute("BEGIN IMMEDIATE")
        yield conn
        if write:
            conn.commit()
    except BaseException:
        conn.rollback()
        raise
    finally:
        conn.close()


def setup(recover=False):
    DATA.mkdir(mode=0o700, parents=True, exist_ok=True)
    for sub in ("producoes", "cache", "backups", "entradas", "trabalhos"):
        (DATA / sub).mkdir(exist_ok=True, mode=0o700)
    with db() as c:
        c.execute("PRAGMA journal_mode=WAL")
        c.executescript((BASE / "estudio/schema.sql").read_text())
        if recover:
            c.execute(
                """UPDATE jobs SET state='interrupted',updated=?, message='O estúdio fechou durante a tarefa. Confira o histórico antes de tentar de novo.' WHERE state IN ('queued','running','cancelling')""",
                (now(),),
            )
            c.execute(
                """UPDATE posts SET state='uncertain',note='Conexão interrompida. Confira o destino antes de repetir.' WHERE state='sending'"""
            )
            c.execute("UPDATE voices SET state='uncertain' WHERE state='requesting'")


def backup():
    filename = (
        "estudio-" + dt.datetime.now(FORTALEZA).strftime("%Y%m%d-%H%M%S-") + secrets.token_hex(2) + ".sqlite"
    )
    p = DATA / "backups" / filename
    temp = p.with_suffix(".parcial")
    try:
        with db() as c, contextlib.closing(sqlite3.connect(temp)) as dest:
            c.backup(dest)
            # A cópia deve poder ser restaurada a partir de um arquivo só.
            require(
                dest.execute("PRAGMA journal_mode=delete").fetchone()[0] == "delete"
                and dest.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
                and dest.execute("PRAGMA foreign_key_check").fetchone() is None,
                "Falha ao verificar a cópia.",
            )
        temp.chmod(0o600)
        temp.replace(p)
    finally:
        temp.unlink(missing_ok=True)
    return filename


def cached_meta(c, p):
    st = p.stat()
    sig = f"{st.st_mtime_ns}-{st.st_size}-{st.st_ino}"
    path = relative(p)
    old = c.one("select * from media_cache where path=?", path)
    if old and old["stamp"] == sig:
        return old["hash"], json.loads(old["meta"])
    h = hashed(p)
    meta = probe(p) if p.suffix.lower() in (".mp4", ".mov", ".m4v") else {}
    c.execute("INSERT OR REPLACE INTO media_cache VALUES(?,?,?,?)", (path, sig, h, dump(meta)))
    return h, meta


def add_version(
    c,
    e,
    kind,
    p,
    files,
    title,
    voice,
    origin,
    script=None,
    parent=None,
    notes="",
    qa=None,
    activate=True,
    created=None,
):
    h, meta = cached_meta(c, p)
    files = {k: relative(v) for k, v in files.items() if v and v.is_file()}
    sums = {
        k: cached_meta(c, local(v))[0]
        for k, v in files.items()
        if k not in ("thumb", "project", "status", "sheet", "qa", "script", "timeline", "plan")
    }
    n = c.one("select coalesce(max(seq),0)+1 n from versions where edition=?", e)["n"]
    v = c.insert(
        "versions",
        id=ident("v"),
        edition=e,
        kind=kind,
        seq=n,
        title=title,
        script=script,
        parent=parent,
        voice=voice,
        origin=origin,
        video=relative(p),
        hash=h,
        meta=dump(meta),
        files=dump(files),
        checksums=dump(sums),
        notes=notes,
        qa=dump(qa or {}),
        created=created or now(),
    )
    if activate:
        c.touch(e, current=v)
    return v


def review_key(v):
    return digest([v["hash"], v["checksums"], v["script"], v["parent"], v["voice"], v["kind"]])


def valid_version(v, all_files=True):
    require(hashed(local(v["video"])) == v["hash"], "O vídeo mudou após a revisão. Registre outra versão.")
    files = json.loads(v["files"])
    if all_files:
        for k, h in json.loads(v["checksums"]).items():
            require(hashed(local(files[k])) == h, "Um anexo aprovado mudou. Registre outra versão.")
    return local(v["video"])


def record_script(c, e, data, origin, created=None, activate=True):
    n = c.one("select coalesce(max(seq),0)+1 n from scripts where edition=?", e)["n"]
    sid = c.insert(
        "scripts",
        id=ident("s"),
        edition=e,
        seq=n,
        body=dump(data),
        hash=digest(data),
        origin=origin,
        created=created or now(),
    )
    if activate:
        c.execute(
            "update posts set state='superseded',updated=? where edition=? and state='planned'", (now(), e)
        )
        c.touch(e, script=sid, current=None, take="")
        c.execute("delete from drafts where edition=?", (e,))
        c.event(e, "Roteiro", f"Versão {n} salva. {origin}")
    return sid


def create(
    c,
    title,
    account,
    fmt,
    target,
    brief="",
    ref="",
    source="",
    origin="studio",
    project=None,
    catalog=None,
    label="",
    created=None,
    priority=1,
    goal="",
):
    require(account in ACCOUNTS, "Selecione o perfil.")
    require(fmt in ("horizontal", "vertical"), "Escolha o formato.")
    target = int(number(target, 5, 1200, "duração"))
    created = created or now()
    title = clean(title, 180, "título", 2)
    if not project:
        project = c.insert(
            "projects",
            id=ident("p"),
            account=account,
            title=title,
            brief=clean(brief, 10000, "ideia"),
            ref=hyperlink(ref),
            source=source,
            created=created,
            updated=created,
            priority=priority,
            goal=clean(goal, 600, "objetivo"),
        )
    else:
        require(c.get("projects", project)["account"] == account, "A pauta pertence a outro perfil.")
        require(
            not c.one("select 1 from editions where project=? and format=? and label=?", project, fmt, label),
            "Esta pauta já tem uma versão nesse formato.",
        )
    eid = c.insert(
        "editions",
        id=ident("e"),
        project=project,
        format=fmt,
        target=target,
        origin=origin,
        catalog=catalog,
        created=created,
        updated=created,
        label=label,
    )
    if origin == "studio":
        c.event(eid, "Pauta", f"{title} • {target} s")
    return eid
