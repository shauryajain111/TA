import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PRINT_SPEC,
  getExportPixelDimensions,
  validateDesignForPrint,
} from '@/features/export/printSpec';
import type { DesignObjectModel } from '@/types/design';

describe('printSpec validation', () => {
  it('computes export pixel dimensions from placeholder PrintSpec', () => {
    const dims = getExportPixelDimensions(DEFAULT_PRINT_SPEC);
    expect(dims.width).toBe(3600);
    expect(dims.height).toBe(4800);
    expect(dims.scaleMultiplier).toBe(6);
  });

  it('flags empty canvas and out-of-bounds / low-res objects', () => {
    expect(validateDesignForPrint([])[0]?.code).toBe('EMPTY_CANVAS');

    const badImg: DesignObjectModel = {
      id: 'img_1',
      type: 'image',
      name: 'small-photo.jpg',
      assetId: 'a1',
      originalAssetId: 'a1',
      x: 10, // outside printMargin (32)
      y: 100,
      width: 300,
      height: 300,
      naturalWidth: 200, // low res for 1800px print
      naturalHeight: 200,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      flipX: false,
      flipY: false,
    };

    const warnings = validateDesignForPrint([badImg]);
    const codes = warnings.map((w) => w.code);
    expect(codes).toContain('OUT_OF_BOUNDS');
    expect(codes).toContain('LOW_RESOLUTION');
  });
});
