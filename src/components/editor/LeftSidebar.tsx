import { useRef, useState } from 'react';
import {
  CloudUpload,
  ImagePlus,
  Search,
  Shapes,
  Sparkles,
  Trash2,
  Type,
  Wand2,
} from 'lucide-react';
import type { LeftSidebarTab, UploadedAsset } from '@/types/design';
import { ELEMENT_PRESETS, TEXT_PRESETS, type ElementPreset } from '@/features/elements/elementPresets';
import { cn } from '@/utils/cn';
import type { BgRemovalModelStatus } from '@/services/background-removal/client';

interface LeftSidebarProps {
  activeTab: LeftSidebarTab;
  onTabChange: (tab: LeftSidebarTab) => void;
  assets: UploadedAsset[];
  selectedImageAssetId?: string;
  onUploadFiles: (files: FileList | File[]) => void;
  onAddAssetToCanvas: (asset: UploadedAsset) => void;
  onRemoveAsset: (assetId: string) => void;
  onAddTextPreset: (preset: (typeof TEXT_PRESETS)[number]) => void;
  onAddElement: (preset: ElementPreset) => void;
  onRemoveBackground: () => void;
  bgServiceStatus: BgRemovalModelStatus | null;
  isRemovingBg: boolean;
  uploadError: string | null;
}

export function LeftSidebar({
  activeTab,
  onTabChange,
  assets,
  selectedImageAssetId,
  onUploadFiles,
  onAddAssetToCanvas,
  onRemoveAsset,
  onAddTextPreset,
  onAddElement,
  onRemoveBackground,
  bgServiceStatus,
  isRemovingBg,
  uploadError,
}: LeftSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const filteredAssets = assets.filter((a) =>
    a.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const tabs: { id: LeftSidebarTab; label: string; icon: typeof CloudUpload }[] = [
    { id: 'uploads', label: 'Uploads', icon: CloudUpload },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'elements', label: 'Elements', icon: Shapes },
  ];

  return (
    <div className="flex flex-col lg:flex-row h-full bg-surface-container-lowest border-r border-outline-variant shrink-0">
      {/* 1A. Vertical Icon Rail */}
      <aside className="lg:w-[72px] bg-surface-container-lowest border-b lg:border-b-0 lg:border-r border-outline-variant flex lg:flex-col items-center justify-center lg:justify-start py-2 lg:py-4 px-2 gap-2 shrink-0">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={cn(
                'w-14 h-14 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors',
                active
                  ? 'bg-primary-container text-on-primary-fixed font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </aside>

      {/* 1B. Adjacent Asset Panel */}
      <section className="w-full lg:w-[288px] p-4 flex flex-col gap-4 overflow-y-auto max-h-[340px] lg:max-h-none">
        {activeTab === 'uploads' && (
          <div className="flex flex-col gap-3.5 h-full">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base text-on-surface">Uploads</h2>
              <span className="text-[11px] font-medium text-on-surface-variant bg-surface-container-low px-2 py-0.5 rounded-full tabular-nums">
                {assets.length} {assets.length === 1 ? 'Asset' : 'Assets'}
              </span>
            </div>

            {/* Drag & Drop Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingOver(true);
              }}
              onDragLeave={() => setIsDraggingOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingOver(false);
                if (e.dataTransfer.files?.length) {
                  onUploadFiles(e.dataTransfer.files);
                }
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
              }}
              className={cn(
                'w-full rounded-xl border border-dashed p-4 flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-colors',
                isDraggingOver
                  ? 'bg-primary-container/25 border-on-surface'
                  : 'bg-surface-container-low border-outline-variant hover:bg-surface-container'
              )}
            >
              <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-fixed flex items-center justify-center">
                <ImagePlus className="w-5 h-5" />
              </div>
              <div className="text-xs font-medium text-on-surface">
                Drop images here or browse
              </div>
              <div className="text-[11px] text-on-surface-variant">
                PNG, JPG, JPEG, WebP · Multiple files
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    onUploadFiles(e.target.files);
                    e.target.value = '';
                  }
                }}
              />
            </div>

            {uploadError && (
              <div className="p-2.5 rounded-lg bg-error-container text-on-error-container text-xs">
                {uploadError}
              </div>
            )}

            {/* Search */}
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search uploaded assets..."
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-9 pr-3 py-1.5 text-xs text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-on-surface"
              />
            </div>

            {/* Asset Grid */}
            {filteredAssets.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-center py-6 text-xs text-on-surface-variant">
                {assets.length === 0
                  ? 'Upload photos or graphics to place them on your T-shirt.'
                  : 'No matching assets.'}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 overflow-y-auto pr-0.5">
                {filteredAssets.map((asset) => {
                  const isSelected = selectedImageAssetId === asset.id;
                  return (
                    <div
                      key={asset.id}
                      className={cn(
                        'group relative rounded-xl overflow-hidden bg-surface-container-low aspect-square p-1.5 border transition-all',
                        isSelected ? 'border-on-surface ring-1 ring-on-surface' : 'border-outline-variant'
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onAddAssetToCanvas(asset)}
                        className="w-full h-full rounded-lg overflow-hidden block"
                        title={`Add ${asset.name} (${asset.width}×${asset.height})`}
                      >
                        <img
                          src={asset.thumbnailDataUrl}
                          alt={asset.name}
                          className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform"
                        />
                      </button>

                      {asset.isDerived && (
                        <span className="absolute top-2 left-2 bg-primary-container text-on-primary-fixed text-[10px] font-semibold px-1.5 py-0.5 rounded">
                          No BG
                        </span>
                      )}

                      <button
                        type="button"
                        aria-label={`Remove ${asset.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveAsset(asset.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 w-6 h-6 rounded-md bg-surface-container-lowest/90 border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-error transition-opacity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="absolute bottom-1.5 left-1.5 right-1.5 px-1.5 py-0.5 rounded bg-on-surface/75 text-surface text-[10px] truncate pointer-events-none">
                        {asset.width}×{asset.height}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Local Background Removal Action */}
            <div className="mt-auto pt-2 border-t border-outline-variant flex flex-col gap-1.5">
              <button
                type="button"
                disabled={!selectedImageAssetId || isRemovingBg}
                onClick={onRemoveBackground}
                className="w-full py-2.5 px-3 rounded-xl bg-on-surface text-surface text-xs font-medium hover:bg-inverse-surface disabled:opacity-45 disabled:pointer-events-none transition-colors flex items-center justify-between gap-2 shadow-sm"
              >
                <span className="flex items-center gap-1.5">
                  <Wand2 className="w-4 h-4 text-primary-container" />
                  <span>{isRemovingBg ? 'Removing...' : 'Remove Background'}</span>
                </span>
                <span className="bg-primary-container text-on-primary-fixed text-[10px] font-semibold px-2 py-0.5 rounded-full">
                  Runs locally
                </span>
              </button>
              <div className="flex items-center justify-between text-[11px] text-on-surface-variant px-0.5">
                <span>Local AI service</span>
                <span className="flex items-center gap-1">
                  <span
                    className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      bgServiceStatus?.available ? 'bg-primary' : 'bg-outline'
                    )}
                  />
                  {bgServiceStatus?.available
                    ? bgServiceStatus.modelName
                    : 'Service offline'}
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'text' && (
          <div className="flex flex-col gap-4">
            <h2 className="font-display font-semibold text-base text-on-surface">Text</h2>
            <div className="flex flex-col gap-2.5">
              {TEXT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onAddTextPreset(preset)}
                  className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant hover:bg-surface-container text-left transition-colors"
                >
                  <div
                    className={cn(
                      'text-on-surface',
                      preset.id === 'heading' && 'font-display font-bold text-lg',
                      preset.id === 'subheading' && 'font-display font-semibold text-base',
                      preset.id === 'body' && 'text-sm font-medium'
                    )}
                  >
                    {preset.label}
                  </div>
                  <div className="text-xs text-on-surface-variant mt-0.5">{preset.subtitle}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'elements' && (
          <div className="flex flex-col gap-4">
            <h2 className="font-display font-semibold text-base text-on-surface">Elements</h2>
            <div>
              <div className="text-xs font-medium text-on-surface-variant mb-2">
                Basic Shapes &amp; Lines
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {ELEMENT_PRESETS.filter((p) => p.category === 'basic').map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onAddElement(preset)}
                    title={preset.label}
                    className="aspect-square rounded-xl bg-surface-container-low border border-outline-variant hover:bg-surface-container flex flex-col items-center justify-center gap-1 text-on-surface transition-colors p-2"
                  >
                    {preset.kind === 'rect' && <div className="w-7 h-7 bg-on-surface rounded-sm" />}
                    {preset.kind === 'circle' && <div className="w-7 h-7 bg-on-surface rounded-full" />}
                    {preset.kind === 'line' && <div className="w-9 h-1 bg-on-surface rounded-full" />}
                    {preset.kind === 'triangle' && (
                      <div
                        className="w-0 h-0"
                        style={{
                          borderLeft: '13px solid transparent',
                          borderRight: '13px solid transparent',
                          borderBottom: '22px solid #191919',
                        }}
                      />
                    )}
                    {preset.kind === 'star' && <Sparkles className="w-6 h-6" />}
                    <span className="text-[10px] text-on-surface-variant">{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-on-surface-variant mb-2">
                Decorative Stickers
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {ELEMENT_PRESETS.filter((p) => p.category === 'sticker').map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onAddElement(preset)}
                    title={preset.label}
                    className="aspect-square rounded-xl bg-surface-container-low border border-outline-variant hover:bg-surface-container flex flex-col items-center justify-center gap-1 text-on-surface transition-colors p-2"
                  >
                    <svg viewBox="0 0 24 24" className="w-6 h-6">
                      <path
                        d={preset.svgPath}
                        fill={preset.defaultFill}
                        stroke={preset.defaultStroke !== 'transparent' ? preset.defaultStroke : undefined}
                        strokeWidth={preset.defaultStrokeWidth}
                      />
                    </svg>
                    <span className="text-[10px] text-on-surface-variant">{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
