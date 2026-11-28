import numpy as np
from PIL import Image

try:
    import cv2
except ImportError:  # pragma: no cover
    cv2 = None


def refine_alpha_mask(
    mask: Image.Image,
    feather_radius: int = 1,
    smooth_edges: bool = True,
) -> Image.Image:
    """
    Post-process a grayscale ('L') segmentation mask.
    Prepares the pipeline for future manual erase/restore brush mask merging.
    """
    arr = np.array(mask.convert("L"), dtype=np.uint8)

    if cv2 is not None and smooth_edges:
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
        arr = cv2.morphologyEx(arr, cv2.MORPH_OPEN, kernel, iterations=1)

    if cv2 is not None and feather_radius > 0:
        ksize = feather_radius * 2 + 1
        arr = cv2.GaussianBlur(arr, (ksize, ksize), 0)

    return Image.fromarray(arr, mode="L")


def apply_manual_mask_delta(
    base_mask: Image.Image,
    restore_mask: Image.Image | None = None,
    erase_mask: Image.Image | None = None,
) -> Image.Image:
    """Architecture hook for manual erase/restore brush refinement."""
    result = np.array(base_mask.convert("L"), dtype=np.uint8)
    if restore_mask is not None:
        restore = np.array(restore_mask.convert("L"), dtype=np.uint8)
        result = np.maximum(result, restore)
    if erase_mask is not None:
        erase = np.array(erase_mask.convert("L"), dtype=np.uint8)
        result = np.minimum(result, 255 - erase)
    return Image.fromarray(result, mode="L")
