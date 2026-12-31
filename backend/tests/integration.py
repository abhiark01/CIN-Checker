"""Run against a new isolated schema on the configured development PostgreSQL server."""
import os
import subprocess
import sys
import time
import uuid
import json
from urllib.request import urlopen, Request
from urllib.error import HTTPError, URLError
from sqlalchemy.schema import CreateSchema, DropSchema
from app.db.session import engine


def request(path, cin=None):
    body = json.dumps({"cin": cin}).encode() if cin is not None else None
    req = Request("http://127.0.0.1:18001/api/v1/" + path, body, {"Content-Type":"application/json"})
    with urlopen(req, timeout=6) as response:
        return json.load(response)


schema = "test_" + uuid.uuid4().hex
env = dict(os.environ, PGOPTIONS="-c search_path=" + schema)
with engine.begin() as conn:
    conn.execute(CreateSchema(schema))
try:
    subprocess.run([sys.executable,"-m","alembic","upgrade","head"],env=env,check=True)
    server = subprocess.Popen([sys.executable,"-m","uvicorn","app.main:app","--port","18001"],env=env)
    try:
        for _ in range(50):
            time.sleep(.2)
            assert server.poll() is None
            try:
                assert request("health")["database"] == "connected"
                break
            except URLError:
                continue
        a = request("cin/validate"," u01234 mh 2001ptc000123 ")
        b = request("cin/validate","XYZ")
        assert a["extracted_components"]["registration_number"] == "000123"
        assert a["validation_status"] == "FORMAT_VALID_UNVERIFIED"
        assert b["validation_status"] == "INVALID_FORMAT"
        for result in (a, b):
            assert result["id"] is None
            assert result["searched_at"]
        for path, value, expected in [
            ("cin/validate", " ", 422),
            ("cin/history", None, 404),
            ("cin/history?page=0", None, 404),
            ("cin/statistics", None, 404),
        ]:
            try:
                request(path, value)
                raise AssertionError(f"Expected {expected}")
            except HTTPError as error:
                assert error.code == expected
        with engine.connect() as conn:
            count = conn.exec_driver_sql(f'SELECT count(*) FROM "{schema}".search_history')
            assert count.scalar_one() == 0
        print("Integration checks passed")
    finally:
        server.terminate()
        server.wait()
finally:
    with engine.begin() as conn:
        conn.execute(DropSchema(schema, cascade=True))
