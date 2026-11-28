import {
  AlignCenter,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignHorizontalJustifyStart,
  AlignLeft,
  AlignRight,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignVerticalJustifyStart,
  ArrowDown,
  ArrowUp,
  Copy,
  Crop,
  Eye,
  EyeOff,
  FlipHorizontal2,
  FlipVertical2,
  Image as ImageIcon,
  Lock,
  RotateCcw,
  RotateCw,
  Shapes,
  Trash2,
  Type,
  Unlock,
  Wand2,
} from 'lucide-react';
import { useState } from 'react';
import type { DesignObjectModel } from '@/types/design';
import { AVAILABLE_FONTS } from '@/features/elements/elementPresets';
import { cn } from '@/utils/cn';
import type { BgRemovalModelStatus } from '@/services/background-removal/client';

export type AlignDirection = 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom';

interface RightInspectorProps {
  objects: DesignObjectModel[];
  selectedObject: DesignObjectModel | null;
  onSelectObject: (id: string) => void;
  onUpdateObject: (id: string, patch: Partial<DesignObjectModel>) => void;
  onDuplicateObject: (id: string) => void;
  onDeleteObject: (id: string) => void;
  onAlignObject: (id: string, direction: AlignDirection) => void;
  onReorderLayer: (id: string, action: 'up' | 'down' | 'front' | 'back') => void;
  onRenameLayer: (id: string, name: string) => void;
  onOpenCropModal: () => void;
  onRestoreOriginalImage: (id: string) => void;
  onRemoveBackground: () => void;
  onCancelRemoveBackground: () => void;
  isRemovingBg: boolean;
  bgError: string | null;
  bgServiceStatus: BgRemovalModelStatus | null;
}

export function RightInspector({
  objects,
  selectedObject,
  onSelectObject,
  onUpdateObject,
  onDuplicateObject,
  onDeleteObject,
  onAlignObject,
  onReorderLayer,
  onRenameLayer,
  onOpenCropModal,
  onRestoreOriginalImage,
  onRemoveBackground,
  onCancelRemoveBackground,
  isRemovingBg,
  bgError,
  bgServiceStatus,
}: RightInspectorProps) {
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [layerNameDraft, setLayerNameDraft] = useState('');

  const layersTopFirst = [...objects].reverse();

  return (
    <aside className="w-full lg:w-[308px] bg-surface-container-lowest border-l border-outline-variant p-4 flex flex-col gap-5 overflow-y-auto shrink-0">
      {/* Contextual Properties Inspector */}
      {selectedObject ? (
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-base text-on-surface">
              {selectedObject.type === 'image'
                ? 'Image Properties'
                : selectedObject.type === 'text'
                  ? 'Text Properties'
                  : 'Shape Properties'}
            </h2>
            <span className="text-[11px] font-semibold text-on-primary-fixed bg-primary-container px-2 py-0.5 rounded-full">
              Active
            </span>
          </div>

          {/* Position & Dimensions */}
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['W', 'width', selectedObject.width],
                ['H', 'height', selectedObject.height],
                ['X', 'x', selectedObject.x],
                ['Y', 'y', selectedObject.y],
              ] as const
            ).map(([label, key, val]) => (
              <label
                key={key}
                className="bg-surface-container-low border border-outline-variant rounded-lg px-2.5 py-1.5 flex items-center justify-between"
              >
                <span className="text-[11px] font-medium text-on-surface-variant">{label}</span>
                <input
                  type="number"
                  value={Math.round(val)}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (!Number.isNaN(num)) {
                      onUpdateObject(selectedObject.id, { [key]: num });
                    }
                  }}
                  className="w-16 text-right bg-transparent text-xs text-on-surface tabular-nums focus:outline-none"
                />
              </label>
            ))}
          </div>

          {/* Rotation & Aspect Lock */}
          <div className="flex items-center gap-2">
            <label className="flex-1 bg-surface-container-low border border-outline-variant rounded-lg px-2.5 py-1.5 flex items-center justify-between">
              <span className="text-[11px] font-medium text-on-surface-variant flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5" />
                Angle
              </span>
              <input
                type="number"
                value={Math.round(selectedObject.rotation)}
                onChange={(e) =>
                  onUpdateObject(selectedObject.id, { rotation: Number(e.target.value) || 0 })
                }
                className="w-14 text-right bg-transparent text-xs text-on-surface tabular-nums focus:outline-none"
              />
            </label>
            <button
              type="button"
              title="Toggle Aspect Ratio Lock"
              onClick={() =>
                onUpdateObject(selectedObject.id, {
                  lockAspectRatio: !selectedObject.lockAspectRatio,
                })
              }
              className={cn(
                'p-2 rounded-lg border transition-colors',
                selectedObject.lockAspectRatio
                  ? 'bg-on-surface text-surface border-on-surface'
                  : 'bg-surface-container-low text-on-surface-variant border-outline-variant'
              )}
            >
              {selectedObject.lockAspectRatio ? (
                <Lock className="w-4 h-4" />
              ) : (
                <Unlock className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Opacity Slider */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium">
              <span className="text-on-surface-variant">Opacity</span>
              <span className="text-on-surface tabular-nums">
                {Math.round(selectedObject.opacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(selectedObject.opacity * 100)}
              onChange={(e) =>
                onUpdateObject(selectedObject.id, { opacity: Number(e.target.value) / 100 })
              }
              className="w-full accent-on-surface cursor-pointer"
            />
          </div>

          {/* Text Controls */}
          {selectedObject.type === 'text' && (
            <div className="flex flex-col gap-2.5 pt-2 border-t border-outline-variant">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={selectedObject.fontFamily}
                  onChange={(e) =>
                    onUpdateObject(selectedObject.id, { fontFamily: e.target.value })
                  }
                  className="bg-surface-container-low border border-outline-variant rounded-lg px-2 py-1.5 text-xs text-on-surface focus:outline-none"
                >
                  {AVAILABLE_FONTS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
                <select
                  value={String(selectedObject.fontWeight)}
                  onChange={(e) =>
                    onUpdateObject(selectedObject.id, { fontWeight: Number(e.target.value) })
                  }
                  className="bg-surface-container-low border border-outline-variant rounded-lg px-2 py-1.5 text-xs text-on-surface focus:outline-none"
                >
                  <option value="400">Regular</option>
                  <option value="500">Medium</option>
                  <option value="600">Semibold</option>
                  <option value="700">Bold</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="bg-surface-container-low border border-outline-variant rounded-lg px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-[11px] text-on-surface-variant">Size</span>
                  <input
                    type="number"
                    min={8}
                    max={200}
                    value={selectedObject.fontSize}
                    onChange={(e) =>
                      onUpdateObject(selectedObject.id, {
                        fontSize: Math.max(8, Number(e.target.value) || 16),
                      })
                    }
                    className="w-12 text-right bg-transparent text-xs tabular-nums focus:outline-none"
                  />
                </label>
                <label className="bg-surface-container-low border border-outline-variant rounded-lg px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-[11px] text-on-surface-variant">Color</span>
                  <input
                    type="color"
                    value={selectedObject.fill}
                    onChange={(e) =>
                      onUpdateObject(selectedObject.id, { fill: e.target.value })
                    }
                    className="w-6 h-5 rounded cursor-pointer border-0 bg-transparent"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="bg-surface-container-low border border-outline-variant rounded-lg px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-[11px] text-on-surface-variant">Track</span>
                  <input
                    type="number"
                    step={10}
                    value={selectedObject.charSpacing}
                    onChange={(e) =>
                      onUpdateObject(selectedObject.id, {
                        charSpacing: Number(e.target.value) || 0,
                      })
                    }
                    className="w-12 text-right bg-transparent text-xs tabular-nums focus:outline-none"
                  />
                </label>
                <label className="bg-surface-container-low border border-outline-variant rounded-lg px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-[11px] text-on-surface-variant">Line H</span>
                  <input
                    type="number"
                    step={0.1}
                    min={0.7}
                    max={3}
                    value={selectedObject.lineHeight}
                    onChange={(e) =>
                      onUpdateObject(selectedObject.id, {
                        lineHeight: Math.max(0.7, Number(e.target.value) || 1.2),
                      })
                    }
                    className="w-12 text-right bg-transparent text-xs tabular-nums focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-1 bg-surface-container-low rounded-lg p-1">
                {(['left', 'center', 'right'] as const).map((align) => (
                  <button
                    key={align}
                    type="button"
                    onClick={() => onUpdateObject(selectedObject.id, { textAlign: align })}
                    className={cn(
                      'py-1.5 rounded flex items-center justify-center transition-colors',
                      selectedObject.textAlign === align
                        ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    )}
                  >
                    {align === 'left' && <AlignLeft className="w-3.5 h-3.5" />}
                    {align === 'center' && <AlignCenter className="w-3.5 h-3.5" />}
                    {align === 'right' && <AlignRight className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shape Controls */}
          {selectedObject.type === 'shape' && (
            <div className="flex flex-col gap-2.5 pt-2 border-t border-outline-variant">
              <div className="grid grid-cols-3 gap-2">
                {selectedObject.shapeKind !== 'line' && (
                  <label className="bg-surface-container-low border border-outline-variant rounded-lg px-2 py-1.5 flex items-center justify-between">
                    <span className="text-[11px] text-on-surface-variant">Fill</span>
                    <input
                      type="color"
                      value={selectedObject.fill === 'transparent' ? '#191919' : selectedObject.fill}
                      onChange={(e) =>
                        onUpdateObject(selectedObject.id, { fill: e.target.value })
                      }
                      className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                    />
                  </label>
                )}
                <label className="bg-surface-container-low border border-outline-variant rounded-lg px-2 py-1.5 flex items-center justify-between">
                  <span className="text-[11px] text-on-surface-variant">Stroke</span>
                  <input
                    type="color"
                    value={
                      selectedObject.stroke === 'transparent' ? '#191919' : selectedObject.stroke
                    }
                    onChange={(e) =>
                      onUpdateObject(selectedObject.id, {
                        stroke: e.target.value,
                        strokeWidth: Math.max(1, selectedObject.strokeWidth || 2),
                      })
                    }
                    className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                  />
                </label>
                <label className="bg-surface-container-low border border-outline-variant rounded-lg px-2 py-1.5 flex items-center justify-between">
                  <span className="text-[11px] text-on-surface-variant">Px</span>
                  <input
                    type="number"
                    min={0}
                    max={24}
                    value={selectedObject.strokeWidth}
                    onChange={(e) =>
                      onUpdateObject(selectedObject.id, {
                        strokeWidth: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-9 text-right bg-transparent text-xs tabular-nums focus:outline-none"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Flip, Crop & Quick Actions */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateObject(selectedObject.id, { flipX: !selectedObject.flipX })
              }
              className={cn(
                'py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1 transition-colors',
                selectedObject.flipX
                  ? 'bg-on-surface text-surface border-on-surface'
                  : 'bg-surface-container-low border-outline-variant hover:bg-surface-container text-on-surface'
              )}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              <span>Flip H</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateObject(selectedObject.id, { flipY: !selectedObject.flipY })
              }
              className={cn(
                'py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1 transition-colors',
                selectedObject.flipY
                  ? 'bg-on-surface text-surface border-on-surface'
                  : 'bg-surface-container-low border-outline-variant hover:bg-surface-container text-on-surface'
              )}
            >
              <FlipVertical2 className="w-3.5 h-3.5" />
              <span>Flip V</span>
            </button>
            {selectedObject.type === 'image' ? (
              <button
                type="button"
                onClick={onOpenCropModal}
                className="py-2 rounded-lg bg-surface-container-low border border-outline-variant hover:bg-surface-container text-on-surface text-xs font-medium flex items-center justify-center gap-1 transition-colors"
              >
                <Crop className="w-3.5 h-3.5" />
                <span>Crop</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onDuplicateObject(selectedObject.id)}
                className="py-2 rounded-lg bg-surface-container-low border border-outline-variant hover:bg-surface-container text-on-surface text-xs font-medium flex items-center justify-center gap-1 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </button>
            )}
          </div>

          {/* Alignment Row */}
          <div className="bg-surface-container-low border border-outline-variant rounded-lg p-1 flex items-center justify-between">
            {(
              [
                ['left', 'Align Left', AlignHorizontalJustifyStart],
                ['centerX', 'Center Horizontal', AlignHorizontalJustifyCenter],
                ['right', 'Align Right', AlignHorizontalJustifyEnd],
                ['top', 'Align Top', AlignVerticalJustifyStart],
                ['centerY', 'Center Vertical', AlignVerticalJustifyCenter],
                ['bottom', 'Align Bottom', AlignVerticalJustifyEnd],
              ] as const
            ).map(([dir, title, Icon]) => (
              <button
                key={dir}
                type="button"
                title={title}
                onClick={() => onAlignObject(selectedObject.id, dir)}
                className="p-1.5 rounded hover:bg-surface-container-lowest text-on-surface-variant hover:text-on-surface transition-colors"
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>

          {/* Local Background Removal (for Images) */}
          {selectedObject.type === 'image' && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isRemovingBg}
                  onClick={onRemoveBackground}
                  className="flex-1 py-2 px-3 rounded-lg bg-primary-container text-on-primary-fixed text-xs font-medium hover:bg-primary-fixed disabled:opacity-60 transition-colors flex items-center justify-between"
                >
                  <span className="flex items-center gap-1.5">
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>{isRemovingBg ? 'Processing locally...' : 'Remove Background'}</span>
                  </span>
                  <span className="text-[10px] opacity-80">Local</span>
                </button>
                {isRemovingBg && (
                  <button
                    type="button"
                    onClick={onCancelRemoveBackground}
                    className="px-2.5 py-2 rounded-lg border border-outline-variant text-xs text-on-surface hover:bg-surface-container-low"
                  >
                    Cancel
                  </button>
                )}
              </div>

              {selectedObject.assetId !== selectedObject.originalAssetId && (
                <button
                  type="button"
                  onClick={() => onRestoreOriginalImage(selectedObject.id)}
                  className="w-full py-1.5 px-3 rounded-lg border border-outline-variant text-xs text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Original Image</span>
                </button>
              )}

              {bgError && (
                <div className="p-2.5 rounded-lg bg-error-container text-on-error-container text-[11px] leading-snug">
                  {bgError}
                </div>
              )}

              {!bgError && bgServiceStatus && !bgServiceStatus.available && (
                <div className="p-2 rounded-lg bg-surface-container-low border border-outline-variant text-[11px] text-on-surface-variant leading-snug">
                  {bgServiceStatus.message}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant text-center">
          <p className="text-xs font-medium text-on-surface">No object selected</p>
          <p className="text-[11px] text-on-surface-variant mt-1">
            Click an element on the canvas or in Layers to edit its properties.
          </p>
        </div>
      )}

      {/* Layers Section */}
      <div className="flex flex-col gap-2.5 pt-3 border-t border-outline-variant flex-1 min-h-[180px]">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-sm text-on-surface">Layers</h3>
          <span className="text-[11px] font-medium text-on-surface-variant tabular-nums">
            {objects.length}
          </span>
        </div>

        {layersTopFirst.length === 0 ? (
          <div className="text-xs text-on-surface-variant py-4 text-center">
            Canvas is empty. Add images, text, or shapes.
          </div>
        ) : (
          <div className="flex flex-col gap-1.5 overflow-y-auto">
            {layersTopFirst.map((layer) => {
              const isSelected = selectedObject?.id === layer.id;
              return (
                <div
                  key={layer.id}
                  onClick={() => onSelectObject(layer.id)}
                  className={cn(
                    'h-10 px-2 rounded-lg flex items-center justify-between gap-1.5 cursor-pointer transition-colors border',
                    isSelected
                      ? 'bg-surface-container border-on-surface/30'
                      : 'bg-transparent border-transparent hover:bg-surface-container-low'
                  )}
                >
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-primary-container border border-on-surface/40 shrink-0" />
                    )}
                    {layer.type === 'image' && (
                      <ImageIcon className="w-3.5 h-3.5 text-on-surface-variant shrink-0" />
                    )}
                    {layer.type === 'text' && (
                      <Type className="w-3.5 h-3.5 text-on-surface-variant shrink-0" />
                    )}
                    {layer.type === 'shape' && (
                      <Shapes className="w-3.5 h-3.5 text-on-surface-variant shrink-0" />
                    )}

                    {editingLayerId === layer.id ? (
                      <input
                        type="text"
                        autoFocus
                        value={layerNameDraft}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => setLayerNameDraft(e.target.value)}
                        onBlur={() => {
                          if (layerNameDraft.trim()) onRenameLayer(layer.id, layerNameDraft.trim());
                          setEditingLayerId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            if (layerNameDraft.trim()) onRenameLayer(layer.id, layerNameDraft.trim());
                            setEditingLayerId(null);
                          }
                          if (e.key === 'Escape') setEditingLayerId(null);
                        }}
                        className="w-full px-1 py-0.5 text-xs bg-surface-container-lowest border border-on-surface rounded focus:outline-none"
                      />
                    ) : (
                      <span
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setEditingLayerId(layer.id);
                          setLayerNameDraft(layer.name);
                        }}
                        title="Double-click to rename"
                        className="text-xs font-medium text-on-surface truncate"
                      >
                        {layer.name}
                      </span>
                    )}
                  </div>

                  <div
                    className="flex items-center gap-0.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      title="Bring Forward"
                      onClick={() => onReorderLayer(layer.id, 'up')}
                      className="p-1 text-on-surface-variant hover:text-on-surface"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Send Backward"
                      onClick={() => onReorderLayer(layer.id, 'down')}
                      className="p-1 text-on-surface-variant hover:text-on-surface"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title={layer.visible ? 'Hide layer' : 'Show layer'}
                      onClick={() => onUpdateObject(layer.id, { visible: !layer.visible })}
                      className="p-1 text-on-surface-variant hover:text-on-surface"
                    >
                      {layer.visible ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-error" />
                      )}
                    </button>
                    <button
                      type="button"
                      title={layer.locked ? 'Unlock layer' : 'Lock layer'}
                      onClick={() => onUpdateObject(layer.id, { locked: !layer.locked })}
                      className="p-1 text-on-surface-variant hover:text-on-surface"
                    >
                      {layer.locked ? (
                        <Lock className="w-3.5 h-3.5 text-on-surface" />
                      ) : (
                        <Unlock className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      title="Delete layer"
                      onClick={() => onDeleteObject(layer.id)}
                      className="p-1 text-on-surface-variant hover:text-error"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
