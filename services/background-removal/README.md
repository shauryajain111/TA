# TiriAdda Local Background Removal Service

Fully offline FastAPI service for removing image backgrounds locally using **RMBG-2.0** or **BiRefNet**.

No images are ever sent to external APIs or cloud services.

## Setup

```bash
cd services/background-removal
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

## Model Weights (Manual / Offline)

Weights are **not** downloaded automatically so you can verify model licensing and commercial usage terms first:

1. Choose a model (`rmbg-2.0` or `birefnet`) and review its license.
2. Place the local model weights directory inside:
   - `services/background-removal/weights/rmbg-2.0/` (default), or
   - `services/background-removal/weights/birefnet/`
3. Set `BG_REMOVAL_MODEL=rmbg-2.0` or `BG_REMOVAL_MODEL=birefnet`.

## Run the Service

```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

## Endpoints

- `GET /health` — Service liveness check.
- `GET /model-status` — Reports whether local model weights are loaded and active device (`cpu` / `cuda`).
- `POST /remove-background` — Accepts multipart `file` (PNG/JPG/JPEG/WebP) and returns a transparent RGBA PNG.
