import { useState } from 'react';
import { Crop, RotateCcw, X } from 'lucide-react';
import type { CropRect, ImageObjectModel } from '@/types/design';

interface CropModalProps {
  imageObject: ImageObjectModel;
  imageUrl: string;
  onApplyCrop: (crop: CropRect | undefined) => void;
  onClose: () => void;
}

export function CropModal({ imageObject, imageUrl, onApplyCrop, onClose }: CropModalProps) {
  const natW = Math.max(1, imageObject.naturalWidth);
  const natH = Math.max(1, imageObject.naturalHeight);
  const initial = imageObject.crop ?? { x: 0, y: 0, width: natW, height: natH };

  const [leftPct, setLeftPct] = useState(Math.round((initial.x / natW) * 100));
  const [topPct, setTopPct] = useState(Math.round((initial.y / natH) * 100));
  const [rightPct, setRightPct] = useState(
    Math.round(((natW - (initial.x + initial.width)) / natW) * 100)
  );
  const [bottomPct, setBottomPct] = useState(
    Math.round(((natH - (initial.y + initial.height)) / natH) * 100)
  );

  const safeW = Math.max(5, 100 - leftPct - rightPct);
  const safeH = Math.max(5, 100 - topPct - bottomPct);

  const handleApply = () => {
    const x = Math.round((leftPct / 100) * natW);
    const y = Math.round((topPct / 100) * natH);
    const width = Math.max(20, Math.round((safeW / 100) * natW));
    const height = Math.max(20, Math.round((safeH / 100) * natH));
    if (leftPct === 0 && topPct === 0 && rightPct === 0 && bottomPct === 0) {
      onApplyCrop(undefined);
    } else {
      onApplyCrop({ x, y, width, height });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-ambient w-full max-w-lg p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crop className="w-5 h-5 text-on-surface" />
            <h3 className="font-display font-semibold text-lg text-on-surface">
              Crop Image (Non-destructive)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Visual Crop Preview */}
        <div className="relative w-full h-64 bg-checkerboard border border-outline-variant rounded-lg overflow-hidden flex items-center justify-center p-4">
          <div className="relative max-w-full max-h-full inline-block">
            <img src={imageUrl} alt={imageObject.name} className="max-h-56 object-contain block" />
            <div
              className="absolute border-2 border-primary-container bg-primary-container/10 shadow-[0_0_0_9999px_rgba(25,25,25,0.45)] pointer-events-none"
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                width: `${safeW}%`,
                height: `${safeH}%`,
              }}
            />
          </div>
        </div>

        {/* Trim Sliders */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="flex flex-col gap-1">
            <span className="text-on-surface-variant">Left Trim ({leftPct}%)</span>
            <input
              type="range"
              min={0}
              max={45}
              value={leftPct}
              onChange={(e) => setLeftPct(Number(e.target.value))}
              className="accent-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-on-surface-variant">Right Trim ({rightPct}%)</span>
            <input
              type="range"
              min={0}
              max={45}
              value={rightPct}
              onChange={(e) => setRightPct(Number(e.target.value))}
              className="accent-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-on-surface-variant">Top Trim ({topPct}%)</span>
            <input
              type="range"
              min={0}
              max={45}
              value={topPct}
              onChange={(e) => setTopPct(Number(e.target.value))}
              className="accent-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-on-surface-variant">Bottom Trim ({bottomPct}%)</span>
            <input
              type="range"
              min={0}
              max={45}
              value={bottomPct}
              onChange={(e) => setBottomPct(Number(e.target.value))}
              className="accent-on-surface"
            />
          </label>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
          <button
            type="button"
            onClick={() => {
              setLeftPct(0);
              setTopPct(0);
              setRightPct(0);
              setBottomPct(0);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-outline-variant text-xs font-medium text-on-surface hover:bg-surface-container-low"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Crop</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-outline-variant text-xs font-medium text-on-surface hover:bg-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-4 py-2 rounded-lg bg-primary-container text-on-primary-fixed text-xs font-semibold hover:bg-primary-fixed"
            >
              Apply Crop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
