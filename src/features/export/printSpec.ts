import type { DesignObjectModel, PrintSpec, PrintValidationWarning } from '@/types/design';

/**
 * Default placeholder PrintSpec.
 * NOTE: Physical dimensions and DPI are placeholders until supplier print
 * specifications are finalized and tested.
 */
export const DEFAULT_PRINT_SPEC: PrintSpec = {
  id: 'basic-tshirt-front-placeholder',
  name: 'Standard Front Print (Placeholder)',
  isPlaceholder: true,
  logicalWidth: 600,
  logicalHeight: 800,
  printMargin: 32,
  physicalWidthInches: 12,
  physicalHeightInches: 16,
  dpi: 300,
  colorProfile: 'sRGB',
  acceptedFormats: ['png'],
  minTextSizePx: 14,
  minLineThicknessPx: 2,
  minEffectiveDpi: 150,
};

export function getExportPixelDimensions(spec: PrintSpec = DEFAULT_PRINT_SPEC) {
  return {
    width: Math.round(spec.physicalWidthInches * spec.dpi),
    height: Math.round(spec.physicalHeightInches * spec.dpi),
    scaleMultiplier: (spec.physicalWidthInches * spec.dpi) / spec.logicalWidth,
  };
}

export function validateDesignForPrint(
  objects: DesignObjectModel[],
  spec: PrintSpec = DEFAULT_PRINT_SPEC
): PrintValidationWarning[] {
  const warnings: PrintValidationWarning[] = [];
  const visibleObjects = objects.filter((o) => o.visible);

  if (visibleObjects.length === 0) {
    warnings.push({
      id: 'empty-canvas',
      severity: 'error',
      code: 'EMPTY_CANVAS',
      message: 'Your design canvas has no visible objects to export.',
    });
    return warnings;
  }

  const minX = spec.printMargin;
  const minY = spec.printMargin;
  const maxX = spec.logicalWidth - spec.printMargin;
  const maxY = spec.logicalHeight - spec.printMargin;
  const scaleMultiplier = (spec.physicalWidthInches * spec.dpi) / spec.logicalWidth;

  for (const obj of visibleObjects) {
    const right = obj.x + obj.width;
    const bottom = obj.y + obj.height;

    if (obj.x < minX || obj.y < minY || right > maxX || bottom > maxY) {
      warnings.push({
        id: `bounds-${obj.id}`,
        objectId: obj.id,
        objectName: obj.name,
        severity: 'warning',
        code: 'OUT_OF_BOUNDS',
        message: `"${obj.name}" extends beyond the safe print boundary.`,
      });
    }

    if (obj.type === 'image') {
      const targetPrintWidthPx = obj.width * scaleMultiplier;
      const targetPrintHeightPx = obj.height * scaleMultiplier;
      const effectiveDpiW = (obj.naturalWidth / targetPrintWidthPx) * spec.dpi;
      const effectiveDpiH = (obj.naturalHeight / targetPrintHeightPx) * spec.dpi;
      const effectiveDpi = Math.min(effectiveDpiW, effectiveDpiH);

      if (effectiveDpi < spec.minEffectiveDpi) {
        warnings.push({
          id: `lowres-${obj.id}`,
          objectId: obj.id,
          objectName: obj.name,
          severity: 'warning',
          code: 'LOW_RESOLUTION',
          message: `"${obj.name}" has ~${Math.round(effectiveDpi)} effective DPI (recommended ≥ ${spec.minEffectiveDpi} DPI) and may print softly.`,
        });
      }
    }

    if (obj.type === 'text') {
      const approxScaleY = obj.height > 0 && obj.fontSize > 0 ? obj.fontSize : obj.fontSize;
      if (approxScaleY < spec.minTextSizePx) {
        warnings.push({
          id: `smalltext-${obj.id}`,
          objectId: obj.id,
          objectName: obj.name,
          severity: 'warning',
          code: 'SMALL_TEXT',
          message: `"${obj.name}" font size (${Math.round(approxScaleY)}pt) may be too small to print crisply.`,
        });
      }
    }

    if (obj.type === 'shape' && obj.stroke && obj.stroke !== 'transparent' && obj.strokeWidth > 0) {
      if (obj.strokeWidth < spec.minLineThicknessPx) {
        warnings.push({
          id: `thinstroke-${obj.id}`,
          objectId: obj.id,
          objectName: obj.name,
          severity: 'warning',
          code: 'THIN_STROKE',
          message: `"${obj.name}" stroke width (${obj.strokeWidth}px) is very thin for apparel printing.`,
        });
      }
    }
  }

  return warnings;
}
