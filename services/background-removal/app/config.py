import os
from pathlib import Path
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    model_name: str = os.getenv("BG_REMOVAL_MODEL", "rmbg-1.4")
    weights_dir: Path = Path(os.getenv("BG_REMOVAL_WEIGHTS_DIR", str(Path(__file__).parent.parent / "weights")))
    max_file_size_bytes: int = int(os.getenv("BG_REMOVAL_MAX_BYTES", str(25 * 1024 * 1024)))
    allowed_mime_types: tuple[str, ...] = ("image/png", "image/jpeg", "image/webp")
    cors_origins: tuple[str, ...] = tuple(
        os.getenv("BG_REMOVAL_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    )


settings = Settings()
