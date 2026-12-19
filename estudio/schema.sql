PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS config(k TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS projects(
 id TEXT PRIMARY KEY, account TEXT NOT NULL CHECK(account IN ('manual','rafaela')),
 title TEXT NOT NULL, brief TEXT NOT NULL DEFAULT '', ref TEXT NOT NULL DEFAULT '', source TEXT NOT NULL DEFAULT '',
 created TEXT NOT NULL, updated TEXT NOT NULL, archived INTEGER NOT NULL DEFAULT 0,
 priority INTEGER NOT NULL DEFAULT 0, owner TEXT NOT NULL DEFAULT '', goal TEXT NOT NULL DEFAULT '', due TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS editions(
 id TEXT PRIMARY KEY, project TEXT NOT NULL REFERENCES projects(id), format TEXT NOT NULL CHECK(format IN ('vertical','horizontal')),
 target INTEGER NOT NULL, origin TEXT NOT NULL, catalog INTEGER UNIQUE,
 script TEXT, current TEXT, recorder TEXT NOT NULL DEFAULT '', take TEXT NOT NULL DEFAULT '',
 created TEXT NOT NULL, updated TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 1, label TEXT NOT NULL DEFAULT '',
 UNIQUE(project,format,label)
);
CREATE TABLE IF NOT EXISTS scripts(
 id TEXT PRIMARY KEY, edition TEXT NOT NULL REFERENCES editions(id), seq INTEGER NOT NULL, body TEXT NOT NULL,
 hash TEXT NOT NULL, origin TEXT NOT NULL, created TEXT NOT NULL,
 UNIQUE(edition,seq)
);
CREATE TABLE IF NOT EXISTS versions(
 id TEXT PRIMARY KEY, edition TEXT NOT NULL REFERENCES editions(id), kind TEXT NOT NULL,
 script TEXT REFERENCES scripts(id), parent TEXT REFERENCES versions(id),
 seq INTEGER NOT NULL, title TEXT NOT NULL, origin TEXT NOT NULL, voice TEXT NOT NULL,
 video TEXT NOT NULL, hash TEXT NOT NULL, meta TEXT NOT NULL, files TEXT NOT NULL, checksums TEXT NOT NULL,
 notes TEXT NOT NULL DEFAULT '', qa TEXT NOT NULL DEFAULT '{}', created TEXT NOT NULL,
 UNIQUE(edition,seq)
);
CREATE INDEX IF NOT EXISTS identical ON versions(hash);
CREATE TABLE IF NOT EXISTS reviews(
 id TEXT PRIMARY KEY, edition TEXT NOT NULL REFERENCES editions(id), item TEXT NOT NULL, decision TEXT NOT NULL,
 checks TEXT NOT NULL, hash TEXT NOT NULL, text TEXT NOT NULL, created TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS review_item ON reviews(item);
CREATE TABLE IF NOT EXISTS comments(
 id TEXT PRIMARY KEY, edition TEXT NOT NULL REFERENCES editions(id), item TEXT NOT NULL, sec REAL, text TEXT NOT NULL,
 resolved INTEGER NOT NULL DEFAULT 0, created TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS events(
 id INTEGER PRIMARY KEY AUTOINCREMENT, edition TEXT, action TEXT NOT NULL, text TEXT NOT NULL, created TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS jobs(
 id TEXT PRIMARY KEY, edition TEXT, kind TEXT NOT NULL, state TEXT NOT NULL, progress REAL NOT NULL, message TEXT NOT NULL,
 result TEXT NOT NULL DEFAULT '{}', created TEXT NOT NULL, updated TEXT NOT NULL, spec TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS posts(
 id TEXT PRIMARY KEY, edition TEXT NOT NULL REFERENCES editions(id), version TEXT NOT NULL REFERENCES versions(id),
 account TEXT NOT NULL, network TEXT NOT NULL, state TEXT NOT NULL, origin TEXT NOT NULL, due TEXT NOT NULL DEFAULT '',
 published TEXT NOT NULL DEFAULT '', remote TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '',
 caption TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', hash TEXT NOT NULL DEFAULT '', request TEXT NOT NULL DEFAULT '{}',
 created TEXT NOT NULL, updated TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS active_destination ON posts(edition,network) WHERE state NOT IN ('cancelled','superseded');
CREATE UNIQUE INDEX IF NOT EXISTS active_hash ON posts(account,network,hash) WHERE hash!='' AND state NOT IN ('cancelled','superseded');
CREATE UNIQUE INDEX IF NOT EXISTS remote_post ON posts(network,remote) WHERE remote!='' AND state NOT IN ('cancelled','superseded');
CREATE UNIQUE INDEX IF NOT EXISTS confirmed_link ON posts(network,url) WHERE url!='' AND state NOT IN ('cancelled','superseded');
CREATE TABLE IF NOT EXISTS receipts(id TEXT PRIMARY KEY, network TEXT NOT NULL, hash TEXT NOT NULL, value TEXT NOT NULL, edition TEXT, note TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS measurements(
 id TEXT PRIMARY KEY, post TEXT NOT NULL REFERENCES posts(id), observed TEXT NOT NULL, hours REAL, data TEXT NOT NULL, origin TEXT NOT NULL,
 created TEXT NOT NULL, UNIQUE(post,observed)
);
CREATE TABLE IF NOT EXISTS hypotheses(
 id TEXT PRIMARY KEY, edition TEXT NOT NULL REFERENCES editions(id), post TEXT, body TEXT NOT NULL, result TEXT NOT NULL DEFAULT '', created TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS experiments(
 edition TEXT PRIMARY KEY REFERENCES editions(id),
 measurement TEXT NOT NULL REFERENCES measurements(id),
 metric TEXT NOT NULL, created TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS baseline_reference ON experiments(measurement);
CREATE TABLE IF NOT EXISTS signals(
 id TEXT PRIMARY KEY, feed TEXT NOT NULL, term TEXT NOT NULL, title TEXT NOT NULL, url TEXT NOT NULL, source TEXT NOT NULL, published TEXT NOT NULL, heat TEXT NOT NULL,
 found TEXT NOT NULL, last TEXT NOT NULL, saved INTEGER NOT NULL DEFAULT 0, extra TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS samples(signal TEXT NOT NULL REFERENCES signals(id), at TEXT NOT NULL, views INTEGER NOT NULL, PRIMARY KEY(signal,at));
CREATE TABLE IF NOT EXISTS media_cache(path TEXT PRIMARY KEY, stamp TEXT NOT NULL, hash TEXT NOT NULL, meta TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS voices(id TEXT PRIMARY KEY, edition TEXT NOT NULL REFERENCES editions(id), script TEXT NOT NULL, signature TEXT NOT NULL, state TEXT NOT NULL, file TEXT NOT NULL DEFAULT '', credits TEXT NOT NULL DEFAULT '', created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS drafts(edition TEXT PRIMARY KEY REFERENCES editions(id), base TEXT NOT NULL, doc TEXT NOT NULL, updated TEXT NOT NULL);
PRAGMA user_version=2;
