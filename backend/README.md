# Questionare Backend

这是一个最小的 FastAPI 后端，用于接收问卷 POST 请求并把接收到的载荷与元数据保存为文件。

运行要求
- Python 3.9+
- 安装依赖: `pip install -r requirements.txt`

运行（开发模式）
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

接口
- POST `/submit?questionnaire=<name>`
  - 请求体: 任意 JSON
  - 会在 `submissions/` 目录下生成 JSON 文件，内容示例:
    - metadata: 包含 `questionnaire`, `source_ip`, `headers`, `received_at` 等
    - payload: 原始请求 JSON
