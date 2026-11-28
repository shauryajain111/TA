from abc import ABC, abstractmethod
from pathlib import Path
from PIL import Image


class BackgroundRemovalModel(ABC):
    """Abstract interface allowing RMBG-2.0, BiRefNet, or other local models to be swapped."""

    name: str
    weights_loaded: bool = False
    device: str = "cpu"

    @abstractmethod
    def load(self, weights_dir: Path) -> None:
        """Load local model weights from disk without external network calls."""

    @abstractmethod
    def predict_mask(self, image: Image.Image) -> Image.Image:
        """Return a grayscale ('L') alpha mask matching the input image size."""
