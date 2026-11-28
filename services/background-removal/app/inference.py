from pathlib import Path
from PIL import Image

from .config import settings
from .model_interface import BackgroundRemovalModel
from .processors.image import compose_transparent_png, decode_image_bytes
from .processors.mask import refine_alpha_mask


class LocalWeightsModelAdapter(BackgroundRemovalModel):
    """
    Adapter for local RMBG-2.0 / BiRefNet weights.
    Does not auto-download weights so licenses and local paths stay explicit.
    """

    def __init__(self, model_name: str):
        self.name = model_name
        self.weights_loaded = False
        self.device = "cpu"
        self._model = None

    def load(self, weights_dir: Path) -> None:
        target_dir = weights_dir / self.name
        if not target_dir.exists() or not any(target_dir.iterdir()):
            self.weights_loaded = False
            return

        # Lazy import PyTorch & Transformers only when local weights are present
        import torch
        from transformers import AutoModelForImageSegmentation

        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self._model = AutoModelForImageSegmentation.from_pretrained(
            str(target_dir),
            local_files_only=True,
            trust_remote_code=True,
        ).to(self.device)
        self._model.eval()
        self.weights_loaded = True

    def predict_mask(self, image: Image.Image) -> Image.Image:
        if not self.weights_loaded or self._model is None:
            raise RuntimeError(
                f"Local weights for '{self.name}' are not installed in '{settings.weights_dir / self.name}'."
            )

        import torch
        from torchvision import transforms

        transform = transforms.Compose(
            [
                transforms.Resize((1024, 1024)),
                transforms.ToTensor(),
                transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
            ]
        )
        input_tensor = transform(image.convert("RGB")).unsqueeze(0).to(self.device)

        with torch.no_grad():
            output = self._model(input_tensor)
            if isinstance(output, (list, tuple)):
                pred = output[0]
            else:
                pred = output
            if isinstance(pred, (list, tuple)):
                pred = pred[0]
            if hasattr(pred, "sigmoid"):
                pred = pred.sigmoid()
            pred = pred.squeeze().cpu()

        mask = transforms.ToPILImage()(pred).resize(image.size, Image.Resampling.BILINEAR)
        return mask


class InferenceEngine:
    def __init__(self) -> None:
        self.model: BackgroundRemovalModel = LocalWeightsModelAdapter(settings.model_name)
        try:
            self.model.load(settings.weights_dir)
        except Exception:
            self.model.weights_loaded = False

    def status(self) -> dict:
        if self.model.weights_loaded:
            msg = f"Local model '{self.model.name}' loaded on {self.model.device}."
        else:
            msg = (
                f"Local weights for '{self.model.name}' not found in "
                f"{settings.weights_dir / self.model.name}. See services/background-removal/README.md."
            )
        return {
            "available": self.model.weights_loaded,
            "modelName": self.model.name,
            "weightsLoaded": self.model.weights_loaded,
            "device": self.model.device,
            "message": msg,
        }

    def remove_background(self, raw_bytes: bytes) -> bytes:
        image = decode_image_bytes(raw_bytes)
        raw_mask = self.model.predict_mask(image)
        refined_mask = refine_alpha_mask(raw_mask)
        return compose_transparent_png(image, refined_mask)


engine = InferenceEngine()
