from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from .config import settings
from .inference import engine

app = FastAPI(
    title="TiriAdda Local Background Removal Service",
    version="0.1.0",
    description="Fully offline background removal API for TiriAdda Studio.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "background-removal"}


@app.get("/model-status")
def model_status() -> dict:
    return engine.status()


@app.post("/remove-background")
async def remove_background(file: UploadFile = File(...)) -> Response:
    if file.content_type not in settings.allowed_mime_types:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{file.content_type}'. Allowed: PNG, JPG, JPEG, WebP.",
        )

    raw_bytes = await file.read()
    if len(raw_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(raw_bytes) > settings.max_file_size_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds maximum size of {settings.max_file_size_bytes // (1024 * 1024)} MB.",
        )

    if not engine.model.weights_loaded:
        raise HTTPException(
            status_code=503,
            detail=engine.status()["message"],
        )

    try:
        png_bytes = engine.remove_background(raw_bytes)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Inference error: {exc}") from exc

    return Response(content=png_bytes, media_type="image/png")
