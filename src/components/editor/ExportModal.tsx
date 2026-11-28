import { AlertTriangle, CheckCircle2, Download, FileJson, X } from 'lucide-react';
import type { DesignDocument, PrintSpec, PrintValidationWarning } from '@/types/design';
import { getExportPixelDimensions } from '@/features/export/printSpec';

interface ExportModalProps {
  projectName: string;
  spec: PrintSpec;
  warnings: PrintValidationWarning[];
  document: DesignDocument;
  onExportPng: () => void;
  onClose: () => void;
}

export function ExportModal({
  projectName,
  spec,
  warnings,
  document: designDoc,
  onExportPng,
  onClose,
}: ExportModalProps) {
  const { width, height } = getExportPixelDimensions(spec);
  const hasBlockingError = warnings.some((w) => w.severity === 'error');

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(designDoc, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `${projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'design'}.tiriadda.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-ambient w-full max-w-md p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-lg text-on-surface">
            Export Artwork
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Spec Summary */}
        <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-on-surface-variant">Output Resolution</span>
            <span className="font-semibold text-on-surface tabular-nums">
              {width} × {height} px (Transparent PNG)
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-on-surface-variant">Print Spec</span>
            <span className="font-medium text-on-surface tabular-nums">
              {spec.physicalWidthInches} × {spec.physicalHeightInches} in · {spec.dpi} DPI
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-on-surface-variant">Mockup Garment</span>
            <span className="font-medium text-primary">Excluded from export</span>
          </div>
          {spec.isPlaceholder && (
            <p className="text-[11px] text-on-surface-variant pt-1 border-t border-outline-variant mt-1">
              Note: Print dimensions use placeholder PrintSpec values until supplier requirements are finalized.
            </p>
          )}
        </div>

        {/* Validation Status */}
        {warnings.length === 0 ? (
          <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant flex items-center gap-2 text-xs text-on-surface">
            <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
            <span>All print-boundary and resolution checks passed.</span>
          </div>
        ) : (
          <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
            {warnings.map((w) => (
              <div
                key={w.id}
                className="p-2.5 rounded-lg bg-error-container/50 border border-error/20 flex items-start gap-2 text-xs text-on-error-container"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{w.message}</span>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant">
          <button
            type="button"
            disabled={hasBlockingError}
            onClick={() => {
              onExportPng();
              onClose();
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-primary-container text-on-primary-fixed text-xs font-semibold hover:bg-primary-fixed disabled:opacity-45 disabled:pointer-events-none flex items-center justify-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export Transparent PNG ({width}×{height})</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="w-full py-2 px-4 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface text-xs font-medium hover:bg-surface-container-low flex items-center justify-center gap-2"
          >
            <FileJson className="w-4 h-4 text-on-surface-variant" />
            <span>Download Design JSON (.tiriadda.json)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
