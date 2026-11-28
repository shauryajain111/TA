import io
from PIL import Image


def decode_image_bytes(data: bytes) -> Image.Image:
    image = Image.open(io.BytesIO(data))
    image.load()
    return image.convert("RGBA")


def compose_transparent_png(image: Image.Image, alpha_mask: Image.Image) -> bytes:
    rgba = image.convert("RGBA")
    rgba.putalpha(alpha_mask.convert("L").resize(rgba.size, Image.Resampling.BILINEAR))
    out = io.BytesIO()
    rgba.save(out, format="PNG")
    return out.getvalue()
