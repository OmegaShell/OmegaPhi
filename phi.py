"""Omega AI sandbox quota and transactional OpenMeter outbox."""
import datetime
import json
import math
import os
import sqlite3
import urllib.request
from contextlib import contextmanager


@contextmanager
def transaction():
    db = sqlite3.connect(os.getenv("PHI_DB", "phi.sqlite"), timeout=10)
    try:
        with db:
            db.execute("BEGIN IMMEDIATE")
            db.execute("""CREATE TABLE IF NOT EXISTS ai_requests(
                id TEXT PRIMARY KEY, subject TEXT NOT NULL, model TEXT NOT NULL,
                opened TEXT NOT NULL, status TEXT NOT NULL,
                event TEXT, exported INTEGER NOT NULL DEFAULT 0)""")
            db.execute("CREATE INDEX IF NOT EXISTS by_subject ON ai_requests(subject,status)")
            yield db
    finally:
        db.close()


def now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def summary(db, user):
    counts = dict(db.execute("""SELECT status,count(*) FROM ai_requests
                                WHERE subject=? GROUP BY status""", (user,)))
    used = counts.get("complete", 0)
    held = counts.get("held", 0)
    db.execute("CREATE TABLE IF NOT EXISTS trial_credit(subject TEXT PRIMARY KEY, added TEXT)")
    credit = 10 if db.execute("SELECT 1 FROM trial_credit WHERE subject=?", (user,)).fetchone() else 0
    return dict(balance=max(0, int(os.getenv("PHI_QUOTA", "100")) + credit - used - held),
                usage=used, held=held, failed=counts.get("failed", 0))


def account(user):
    with transaction() as db:
        return summary(db, user)


def reserve(user, request, model):
    if not all(isinstance(v, str) and v.strip() for v in (user, request, model)):
        raise ValueError("invalid reservation")
    with transaction() as db:
        if db.execute("SELECT 1 FROM ai_requests WHERE id=?", (request,)).fetchone():
            raise ValueError("duplicate request")
        if not summary(db, user)["balance"]:
            raise PermissionError("quota exhausted")
        db.execute("""INSERT INTO ai_requests(id,subject,model,opened,status)
                      VALUES(?,?,?,?,'held')""", (request, user, model, now()))
    return True


def settle(user, request, model, stats):
    with transaction() as db:
        row = db.execute("""SELECT status,opened FROM ai_requests
                            WHERE id=? AND subject=? AND model=?""",
                         (request, user, model)).fetchone()
        if not row:
            raise ValueError("unknown reservation")
        if row[0] != "held":
            return False
        status = "failed" if stats is None else "complete"
        data = dict(service="omega-ai", request=request, model=model,
                    status=status, started=row[1], requests=int(stats is not None))
        if stats is not None:
            for key in ("input", "output", "cost", "tools", "rpc", "mcp", "storage_bytes"):
                if stats.get(key) is None:
                    continue
                value = stats[key]
                if type(value) not in (int, float) or not math.isfinite(value) or value < 0:
                    raise ValueError("invalid usage")
                data[key] = value
        event = dict(specversion="1.0", source="urn:omega:ai", id=request,
                     subject=user, type="omega.ai.request.v1", time=now(),
                     datacontenttype="application/json", data=data)
        db.execute("UPDATE ai_requests SET status=?,event=? WHERE id=?",
                   (status, json.dumps(event), request))
    return True


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def flush():
    """Export a bounded batch. Replays after interruption keep CloudEvent source/id."""
    base = os.environ["OPENMETER_URL"].rstrip("/")
    if not base.startswith("https://") and not (os.getenv("OMEGA_LOOPBACK") == "1" and base == "http://127.0.0.1:18503"):
        raise ValueError("HTTPS required")
    headers = {"Content-Type": "application/cloudevents+json",
               "Authorization": "Bearer " + os.environ["OPENMETER_TOKEN"]}
    client = urllib.request.build_opener(NoRedirect())
    with transaction() as db:
        batch = db.execute("""SELECT id,event FROM ai_requests
                              WHERE event IS NOT NULL AND exported=0
                              ORDER BY rowid LIMIT 100""").fetchall()
    for key, payload in batch:
        req = urllib.request.Request(base + "/api/v1/events", payload.encode(), headers)
        with client.open(req, timeout=10) as response:
            if not 200 <= response.status < 300:
                raise RuntimeError("export rejected")
        with transaction() as db:
            db.execute("UPDATE ai_requests SET exported=1 WHERE id=?", (key,))
    return len(batch)


if __name__ == "__main__":
    print(flush())


def statement(user, claim=False):
    with transaction() as db:
        totals = summary(db, user)
        if claim and os.getenv('OMEGA_LOOPBACK') == '1':
            db.execute("INSERT OR IGNORE INTO trial_credit VALUES (?,?)", (user, now()))
            totals = summary(db, user)
        grant = db.execute("SELECT added FROM trial_credit WHERE subject=?", (user,)).fetchone()
        events = db.execute("""SELECT opened,model,status,exported FROM ai_requests
            WHERE subject=? ORDER BY rowid DESC LIMIT 15""", (user,)).fetchall()
        return dict(**totals, grant=grant and grant[0], events=events,
                    plan='OmegaLab', invoices=[], payments=[])
