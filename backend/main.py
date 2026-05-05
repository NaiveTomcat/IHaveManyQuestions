from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
import os
import json
import datetime
import uuid

app = FastAPI()

BASE_DIR = os.path.dirname(__file__)
SUBMISSIONS_DIR = os.path.join(BASE_DIR, "submissions")
os.makedirs(SUBMISSIONS_DIR, exist_ok=True)


@app.post("/submit")
async def submit(request: Request, questionnaire: str):
    """接受 POST 请求并将收到的数据与元数据存成文件。

    Query 参数:
    - questionnaire: 问卷名称（必需）
    """
    try:
        payload = await request.json()
    except Exception:
        # 如果无法解析为 JSON，保存为 None
        payload = None

    headers = dict(request.headers)
    client_host = None
    if request.client:
        client_host = request.client.host

    meta = {
        "questionnaire": questionnaire,
        "source_ip": client_host,
        "method": request.method,
        "path": str(request.url.path),
        "query": str(request.url.query),
        "headers": headers,
        "received_at": datetime.datetime.utcnow().isoformat() + "Z",
    }

    record = {
        "metadata": meta,
        "payload": payload,
    }

    timestamp = datetime.datetime.utcnow().strftime("%Y%m%dT%H%M%SZ")
    filename = f"{timestamp}_{questionnaire}_{uuid.uuid4().hex}.json"
    # 保证文件名安全
    safe_filename = "".join(c for c in filename if c.isalnum() or c in "._-")
    out_path = os.path.join(SUBMISSIONS_DIR, safe_filename)

    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(record, f, ensure_ascii=False, indent=2)

    return JSONResponse({"status": "ok", "saved_to": out_path})
