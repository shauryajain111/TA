# TiriAdda Studio — *Wear Your Ideas.*

A local-first browser-based custom T-shirt design studio built with **React, TypeScript, Tailwind CSS, Fabric.js, IndexedDB (Dexie), and a local FastAPI background-removal service**.

No sign-in, no cloud database, and no external image-processing APIs are required in V1.

---

## Features (V1)

- **Design Dashboard (`/`):** Create, open, rename, duplicate, and delete designs stored locally in IndexedDB with live T-shirt thumbnails.
- **Fabric.js Design Studio (`/studio/:projectId`):**
  - **Image Uploads:** Drag-and-drop & multi-file upload (PNG, JPG, JPEG, WebP), reusable asset library, original asset preservation.
  - **Image Editing:** Move, resize, rotate, non-destructive crop, flip H/V, opacity, aspect-ratio lock, duplicate, delete, lock, and hide.
  - **Text Editor:** Heading, subheading, and body presets, inline canvas editing, font family (`Manrope`, `Inter`, `Space Grotesk`, `Playfair Display`, `JetBrains Mono`), font size, weight, color, alignment, letter spacing, and line height.
  - **Shapes & Elements:** Rectangle, circle, line, triangle, star, and SVG stickers with fill/stroke controls.
  - **Layer Manager:** Reorder z-index, rename layers, toggle visibility/lock, delete, and select from the list.
  - **Canvas Controls:** Center snap guides, safe-print boundary, zoom/fit, pan mode, undo/redo history, and keyboard shortcuts (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`, `Ctrl/Cmd+D`, `Ctrl/Cmd+A`, `Ctrl/Cmd+S`, `Del`, `Esc`).
- **T-Shirt Mockup Preview:** Switch seamlessly between **Artwork** mode and **T-shirt Preview** mode (White & Black heavyweight front view) without flattening or modifying editable layers.
- **Print Validation & Export:** Configurable `PrintSpec` (placeholder `12 × 16 in @ 300 DPI` = `3600 × 4800 px`), boundary/resolution/text/stroke warnings, transparent PNG export (garment excluded), and `.tiriadda.json` design document download.
- **Offline Background Removal Service (`services/background-removal/`):** Local FastAPI + PyTorch adapter for **RMBG-2.0** or **BiRefNet** (requires local weights).

---

## Running the Frontend

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

### Run Type-Check, Build, and Tests

```bash
npm test
npm run build
```

---

## Running the Local Background-Removal Service

See [`services/background-removal/README.md`](services/background-removal/README.md) for full setup instructions.

```bash
cd services/background-removal
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

---

## Known V1 Limitations

- **Placeholder PrintSpec:** Physical print dimensions (`12 × 16 in @ 300 DPI`) are placeholders until supplier specifications are finalized.
- **Front-side mockup only:** White and Black front T-shirt views are included in V1; back/sleeve views are deferred.
- **Background-removal weights:** Local model weights (`RMBG-2.0` or `BiRefNet`) are not bundled in the repository and must be placed in `services/background-removal/weights/` after reviewing model licensing.
- **Manual brush refinement:** The mask processor includes `apply_manual_mask_delta` architecture hooks, while interactive canvas erase/restore brush UI is deferred.
