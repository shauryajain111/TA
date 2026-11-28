# TiriAdda Studio — Design System

> **Brand:** TiriAdda (`TiriAdda.com`) — *Wear Your Ideas.*  
> **Source of Truth:** Retrieved from Google Stitch project `TiriAdda T-Shirt Design Studio` (`projects/13203997358914939668`) and design system `TiriAdda Studio` (`assets/dd16f73498b04d899e3da1a8d9968469`).

---

## 1. Brand & Visual Philosophy

TiriAdda Studio pairs **Editorial Minimalism** with a **structured desktop creative workspace**. The interface steps back so the user's artwork and garment silhouette remain the focal point.

- **Emotional Tone:** Calm focus, creative confidence, tactile satisfaction.
- **Rules:** Generous whitespace, crisp `1px` borders, subtle ambient shadows, opaque surfaces (no glassmorphism on workspace panels so garment colors remain accurate), no heavy gradients, no visual clutter.

---

## 2. Color Palette

| Token | Hex | Role |
|-------|-----|------|
| `background` / `surface` | `#F7F7F4` / `#F9F9F6` | Warm off-white primary application backdrop |
| `surface-container-lowest` | `#FFFFFF` | Cards, top bar, side panels, modals, canvas artboard |
| `surface-container-low` | `#F4F4F1` | Workspace canvas backdrop, subtle input/control fills |
| `surface-container` | `#EEEEEB` | Active layer rows, badge pills, checkerboard tint |
| `surface-container-high` | `#E8E8E5` | Dividers, borders (`#E8E8E4` / `#E8E8E5`) |
| `on-surface` / Ink | `#191919` / `#1A1C1B` | Primary typography, active icons, dark buttons |
| `on-surface-variant` | `#777777` / `#454837` | Secondary text, helper labels, inactive icons |
| `primary-container` (Accent Lime) | `#D7F36B` | Primary CTAs, active tool tab, selection handles, badges |
| `on-primary-fixed` | `#171E00` / `#191919` | High-contrast text/icons on lime `#D7F36B` |
| `primary` | `#546500` | Status dot / saved indicator icon |
| `primary-fixed` | `#D3EF67` | Hover state for primary lime buttons |
| `outline` | `#767965` | Dashed safe-print boundary |
| `outline-variant` | `#C6C8B2` | Subtle structural outlines |
| `error` | `#BA1A1A` | Destructive actions, print warnings |
| `error-container` | `#FFDAD6` | Error badge/hover tint |

---

## 3. Typography

- **Headlines:** `Manrope` (weights `600`, `700`) with tight negative letter-spacing.
- **UI & Body:** `Inter` (weights `400`, `500`, `600`). Use `font-variant-numeric: tabular-nums` for coordinates, dimensions, zoom %, and DPI values.

| Scale | Font | Size / Line Height | Weight | Tracking |
|-------|------|--------------------|--------|----------|
| `display-lg` | Manrope | `48px / 56px` (mobile `32px / 40px`) | 700 | `-0.02em` |
| `headline-lg` | Manrope | `36px / 44px` (mobile `28px / 36px`) | 700 | `-0.015em` |
| `headline-md` | Manrope | `24px / 32px` | 600 | `-0.01em` |
| `headline-sm` | Manrope | `20px / 28px` | 600 | `-0.005em` |
| `title-md` | Manrope | `16px / 24px` | 600 | `0` |
| `body-lg` | Inter | `16px / 24px` | 400 | `0` |
| `body-md` | Inter | `14px / 20px` | 400 | `0` |
| `body-sm` | Inter | `12px / 18px` | 400 | `0` |
| `label-lg` | Inter | `14px / 20px` | 500 | `0` |
| `label-md` | Inter | `12px / 16px` | 500 | `0.01em` |
| `label-sm` | Inter | `11px / 14px` | 600 | `0.03em` |

---

## 4. Spacing, Radii & Elevation

- **Spacing Scale (4px base):** `xs: 4px`, `sm: 8px`, `md: 16px`, `lg: 24px`, `xl: 32px`.
- **Border Radii:**
  - Standard controls (buttons, inputs, tiles): `8px` (`0.5rem`)
  - Cards, panels, modals, artboard: `12px` (`0.75rem`)
  - Pills, swatches, mode switchers: `9999px` (`full`)
- **Borders & Shadows:**
  - Structural panels: `1px solid #E8E8E4`
  - Ambient shadow on floating cards/artboard: `0 4px 16px rgba(25, 25, 25, 0.06)`

---

## 5. Layout Dimensions & Responsive Behavior

### Global Header (`64px` height)
- Left: TiriAdda wordmark + geometric mark.
- Center: Navigation pills (`My Designs`, `Design Studio`) — active pill uses `#D7F36B` background + `#191919` semibold text.
- Right: `Create New Design` primary lime CTA + local avatar placeholder.

### Dashboard Screen (`My Designs`)
- **Hero Section:** 12-column grid (`max-w-7xl mx-auto px-6 lg:px-12`), left column with local-storage pill badge, `display-lg` headline (*"Your ideas. Your T-shirt."*), supporting copy, `Start Designing` & `Browse Saved` CTAs; right column with editorial T-shirt preview card (`280 GSM` badge, `Bone White · Front Print Area` footer pill).
- **Recent Designs Grid:** 4-column responsive grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`) with square thumbnail, title, relative timestamp, and `⋮` menu (`Rename`, `Duplicate`, `Delete`).
- **Empty State:** Centered card with apparel icon, *"No designs yet"*, local-save explanation, and `Start Designing` CTA.

### Design Studio Screen (`1440 × 900` Desktop Target)
- **Studio Action Sub-Bar:** Project name inline input, `Saved locally` indicator, `Undo` / `Redo` pill group, `Preview` toggle, `Export Design` lime CTA.
- **Workspace Grid (`lg:grid-cols-[72px_296px_1fr_308px]`):**
  1. **Left Tool Rail (`72px`):** `Uploads`, `Text`, `Elements` vertical icon tabs (`56×56px` rounded-xl; active `#D7F36B`).
  2. **Asset Panel (`296px`):** Active tab content (Uploads dropzone + asset grid + local Remove Background button; Text presets + font pairings; Elements shapes & stickers).
  3. **Center Canvas Workspace (`1fr`):**
     - Top bar: `Artwork` / `T-shirt Preview` segmented pill + compact garment selector (`White` / `Black` swatches, `Front View`, `12 × 16 in · 300 DPI`).
     - Center: Logical print artboard (`600 × 800` logical units) with subtle checkerboard, dashed safe-print boundary, alignment snap guides, and Fabric.js interactive canvas (or realistic garment mockup in Preview mode).
     - Bottom bar: Zoom `-` / `%` / `+` / `Fit` pill, canvas physical spec, keyboard shortcut hint.
  4. **Right Inspector & Layers (`308px`):** Contextual properties (Position/Size `W/H/X/Y`, Angle, Aspect Lock, Opacity slider, Flip H/V, Crop, Align 6-way bar, Text typography controls, Shape fill/stroke controls, local Remove Background) + Layers list (`40px` rows with drag/reorder, active lime dot, type icon, name, visibility, lock, delete).
- **Responsive (< 1024px):** Sidebars collapse into accessible drawers/tabs so the center canvas is never obscured.

---

## 6. Component States

- **Primary Button:** `#D7F36B` fill, `#191919` text, `8px` radius; hover `#D3EF67`; disabled `opacity-50 pointer-events-none`.
- **Secondary Button:** `#FFFFFF` or `#F4F4F1` fill, `1px solid #E8E8E4`, `#191919` text; hover `#EEEEEB`.
- **Garment Color Swatch:** `20px–24px` circle; active swatch has `ring-2 ring-[#191919] ring-offset-2`.
- **Layer Row:** `40px` height, `8px` radius; active row `#EEEEEB` fill + `#D7F36B` indicator dot; hidden/locked icons toggle visually.
