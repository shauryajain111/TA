import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActiveSelection,
  Canvas,
  FabricImage,
  FabricObject,
  IText,
} from 'fabric';
import {
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  Hand,
  Loader2,
  Minus,
  Plus,
  Redo2,
  Save,
  Undo2,
} from 'lucide-react';
import type {
  CropRect,
  DesignObjectModel,
  EditorMode,
  ImageObjectModel,
  LeftSidebarTab,
  SaveStatus,
  StoredProject,
  TShirtColor,
  UploadedAsset,
} from '@/types/design';
import {
  attachSnapGuides,
  configureFabricDefaults,
  createFabricObjectFromModel,
  createNewObjectId,
  exportCanvasToPngDataUrl,
  generateCanvasThumbnail,
  getObjectMeta,
  hydrateCanvasFromObjects,
  serializeCanvas,
  setObjectMeta,
} from '@/features/canvas/fabricEngine';
import {
  createInitialHistory,
  pushHistorySnapshot,
  redoHistory,
  undoHistory,
  type HistoryState,
} from '@/features/history/historyManager';
import {
  DEFAULT_PRINT_SPEC,
  getExportPixelDimensions,
  validateDesignForPrint,
} from '@/features/export/printSpec';
import {
  deleteAsset as dbDeleteAsset,
  getAssetById,
  listAssets,
  saveAsset,
  saveProject,
} from '@/services/indexeddb/db';
import {
  createUploadedAssetFromFile,
  readImageDimensionsFromBlob,
  validateImageFile,
} from '@/utils/imageUtils';
import { createId } from '@/utils/id';
import {
  getBgRemovalModelStatus,
  removeBackgroundLocally,
  type BgRemovalModelStatus,
} from '@/services/background-removal/client';
import type { ElementPreset, TEXT_PRESETS } from '@/features/elements/elementPresets';
import { LeftSidebar } from './LeftSidebar';
import { RightInspector, type AlignDirection } from './RightInspector';
import { TShirtMockupPreview } from '@/components/preview/TShirtMockupPreview';
import { CropModal } from './CropModal';
import { ExportModal } from './ExportModal';
import { cn } from '@/utils/cn';

interface DesignStudioPageProps {
  project: StoredProject;
  onProjectSaved: (updated: StoredProject) => void;
}

export function DesignStudioPage({ project, onProjectSaved }: DesignStudioPageProps) {
  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const assetUrlMapRef = useRef<Map<string, string>>(new Map());
  const isHydratingRef = useRef(false);
  const bgAbortRef = useRef<AbortController | null>(null);

  const [projectName, setProjectName] = useState(project.name);
  const [tshirtColor, setTshirtColor] = useState<TShirtColor>(project.tshirtColor);
  const [mode, setMode] = useState<EditorMode>('artwork');
  const [activeTab, setActiveTab] = useState<LeftSidebarTab>('uploads');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');

  const [assets, setAssets] = useState<UploadedAsset[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [objects, setObjects] = useState<DesignObjectModel[]>(project.document.objects);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryState>(() =>
    createInitialHistory(project.document.objects)
  );

  const [zoom, setZoom] = useState(0.65);
  const [panMode, setPanMode] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const isPanningRef = useRef(false);
  const lastPanPointRef = useRef({ x: 0, y: 0 });

  const [previewArtworkUrl, setPreviewArtworkUrl] = useState<string | null>(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropImageUrl, setCropImageUrl] = useState<string | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const [bgServiceStatus, setBgServiceStatus] = useState<BgRemovalModelStatus | null>(null);
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [bgError, setBgError] = useState<string | null>(null);

  const selectedObject = useMemo(
    () => objects.find((o) => o.id === selectedId) ?? null,
    [objects, selectedId]
  );

  const resolveAssetUrl = useCallback(async (assetId: string): Promise<string | null> => {
    const cached = assetUrlMapRef.current.get(assetId);
    if (cached) return cached;
    const asset = await getAssetById(assetId);
    if (!asset) return null;
    const url = URL.createObjectURL(asset.blob);
    assetUrlMapRef.current.set(assetId, url);
    return url;
  }, []);

  // Load assets and background removal service status on mount
  useEffect(() => {
    listAssets().then(setAssets).catch(console.error);
    getBgRemovalModelStatus().then(setBgServiceStatus).catch(console.error);

    return () => {
      for (const url of assetUrlMapRef.current.values()) {
        URL.revokeObjectURL(url);
      }
      assetUrlMapRef.current.clear();
    };
  }, []);

  const syncFromCanvas = useCallback((recordHistory = true) => {
    const canvas = fabricRef.current;
    if (!canvas || isHydratingRef.current) return;
    const nextObjects = serializeCanvas(canvas);
    setObjects(nextObjects);
    setSaveStatus('unsaved');
    if (recordHistory) {
      setHistory((prev) => pushHistorySnapshot(prev, nextObjects));
    }
  }, []);

  // Initialize Fabric.js Canvas
  useEffect(() => {
    if (!canvasElRef.current) return;
    configureFabricDefaults();

    const canvas = new Canvas(canvasElRef.current, {
      width: DEFAULT_PRINT_SPEC.logicalWidth,
      height: DEFAULT_PRINT_SPEC.logicalHeight,
      backgroundColor: 'transparent',
      preserveObjectStacking: true,
      selection: true,
    });
    fabricRef.current = canvas;

    const detachGuides = attachSnapGuides(canvas);

    const handleSelection = () => {
      const active = canvas.getActiveObject();
      if (!active) {
        setSelectedId(null);
        return;
      }
      const meta = getObjectMeta(active);
      setSelectedId(meta?.id ?? null);
    };

    const handleModified = () => syncFromCanvas(true);
    const handleTextChanged = () => syncFromCanvas(true);

    canvas.on('selection:created', handleSelection);
    canvas.on('selection:updated', handleSelection);
    canvas.on('selection:cleared', () => setSelectedId(null));
    canvas.on('object:modified', handleModified);
    canvas.on('text:changed', handleTextChanged);

    isHydratingRef.current = true;
    hydrateCanvasFromObjects(canvas, project.document.objects, resolveAssetUrl)
      .then(() => {
        isHydratingRef.current = false;
        setObjects(serializeCanvas(canvas));
      })
      .catch((err) => {
        console.error('Failed to hydrate canvas:', err);
        isHydratingRef.current = false;
      });

    return () => {
      detachGuides();
      canvas.dispose();
      fabricRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id]);

  // Persistence: Save helper
  const performSave = useCallback(
    async (
      currentObjects: DesignObjectModel[],
      currentName: string,
      currentColor: TShirtColor
    ) => {
      setSaveStatus('saving');
      try {
        const canvas = fabricRef.current;
        const thumbnailDataUrl = canvas ? generateCanvasThumbnail(canvas) : project.thumbnailDataUrl;

        const usedAssetIds = new Set(
          currentObjects
            .filter((o): o is ImageObjectModel => o.type === 'image')
            .flatMap((o) => [o.assetId, o.originalAssetId])
        );

        const assetRefs = assets
          .filter((a) => usedAssetIds.has(a.id))
          .map((a) => ({
            id: a.id,
            name: a.name,
            mimeType: a.mimeType,
            width: a.width,
            height: a.height,
            isDerived: a.isDerived,
            derivedFromAssetId: a.derivedFromAssetId,
          }));

        const updated = await saveProject({
          ...project,
          name: currentName.trim() || 'Untitled Design',
          tshirtColor: currentColor,
          thumbnailDataUrl,
          document: {
            ...project.document,
            name: currentName.trim() || 'Untitled Design',
            product: {
              ...project.document.product,
              color: currentColor,
            },
            assets: assetRefs,
            objects: currentObjects,
          },
        });
        setSaveStatus('saved');
        onProjectSaved(updated);
      } catch (err) {
        console.error(err);
        setSaveStatus('error');
      }
    },
    [assets, onProjectSaved, project]
  );

  // Debounced autosave
  useEffect(() => {
    if (saveStatus !== 'unsaved') return;
    const timer = window.setTimeout(() => {
      performSave(objects, projectName, tshirtColor);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [objects, projectName, tshirtColor, saveStatus, performSave]);

  // Switch between Artwork & T-Shirt Preview
  const handleModeSwitch = (nextMode: EditorMode) => {
    if (nextMode === 'preview' && fabricRef.current) {
      setPreviewArtworkUrl(exportCanvasToPngDataUrl(fabricRef.current, 1.5));
    }
    setMode(nextMode);
  };

  // Update preview artwork live if color changes while in preview mode
  useEffect(() => {
    if (mode === 'preview' && fabricRef.current) {
      setPreviewArtworkUrl(exportCanvasToPngDataUrl(fabricRef.current, 1.5));
    }
  }, [mode, objects]);

  // Apply History State (Undo / Redo)
  const applyHistoryState = useCallback(
    async (targetObjects: DesignObjectModel[]) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      isHydratingRef.current = true;
      await hydrateCanvasFromObjects(canvas, targetObjects, resolveAssetUrl);
      isHydratingRef.current = false;
      setObjects(targetObjects);
      setSelectedId(null);
      setSaveStatus('unsaved');
    },
    [resolveAssetUrl]
  );

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const next = undoHistory(prev);
      applyHistoryState(next.present);
      return next;
    });
  }, [applyHistoryState]);

  const handleRedo = useCallback(() => {
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const next = redoHistory(prev);
      applyHistoryState(next.present);
      return next;
    });
  }, [applyHistoryState]);

  // Upload multiple images
  const handleUploadFiles = async (fileList: FileList | File[]) => {
    setUploadError(null);
    const files = Array.from(fileList);
    const newAssets: UploadedAsset[] = [];

    for (const file of files) {
      const err = validateImageFile(file);
      if (err) {
        setUploadError(err);
        continue;
      }
      try {
        const asset = await createUploadedAssetFromFile(file);
        await saveAsset(asset);
        newAssets.push(asset);
      } catch (e) {
        setUploadError(e instanceof Error ? e.message : 'Failed to save uploaded image.');
      }
    }

    if (newAssets.length > 0) {
      setAssets((prev) => [...newAssets, ...prev]);
    }
  };

  const handleRemoveAsset = async (assetId: string) => {
    await dbDeleteAsset(assetId);
    const url = assetUrlMapRef.current.get(assetId);
    if (url) {
      URL.revokeObjectURL(url);
      assetUrlMapRef.current.delete(assetId);
    }
    setAssets((prev) => prev.filter((a) => a.id !== assetId));
  };

  // Add Image to Canvas
  const handleAddAssetToCanvas = async (asset: UploadedAsset) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    if (mode === 'preview') setMode('artwork');

    const url = await resolveAssetUrl(asset.id);
    if (!url) return;

    const img = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' });
    const maxInitialWidth = 280;
    const scale = Math.min(1, maxInitialWidth / Math.max(1, asset.width));
    const displayW = asset.width * scale;
    const displayH = asset.height * scale;

    img.set({
      left: (DEFAULT_PRINT_SPEC.logicalWidth - displayW) / 2,
      top: (DEFAULT_PRINT_SPEC.logicalHeight - displayH) / 2,
      scaleX: scale,
      scaleY: scale,
    });
    setObjectMeta(img, {
      id: createNewObjectId('img'),
      objectType: 'image',
      name: asset.name,
      assetId: asset.id,
      originalAssetId: asset.derivedFromAssetId || asset.id,
      naturalWidth: asset.width,
      naturalHeight: asset.height,
      lockAspectRatio: true,
    });

    canvas.add(img);
    canvas.setActiveObject(img);
    canvas.renderAll();
    syncFromCanvas(true);
  };

  // Add Text Preset
  const handleAddTextPreset = (preset: (typeof TEXT_PRESETS)[number]) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    if (mode === 'preview') setMode('artwork');

    const text = new IText(preset.text, {
      left: 120,
      top: 320,
      fontFamily: preset.fontFamily,
      fontSize: preset.fontSize,
      fontWeight: preset.fontWeight,
      fill: tshirtColor === 'black' ? '#FFFFFF' : '#191919',
      textAlign: 'center',
      charSpacing: preset.charSpacing,
      lineHeight: preset.lineHeight,
    });
    setObjectMeta(text, {
      id: createNewObjectId('txt'),
      objectType: 'text',
      name: preset.text.slice(0, 24),
      lockAspectRatio: true,
    });

    canvas.add(text);
    canvas.centerObjectH(text);
    canvas.setActiveObject(text);
    canvas.renderAll();
    syncFromCanvas(true);
  };

  // Add Shape or Sticker Element
  const handleAddElement = async (preset: ElementPreset) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    if (mode === 'preview') setMode('artwork');

    const model: DesignObjectModel = {
      id: createNewObjectId('shp'),
      type: 'shape',
      shapeKind: preset.kind,
      name: preset.label,
      x: 220,
      y: 320,
      width: preset.kind === 'line' ? 200 : 140,
      height: preset.kind === 'line' ? 4 : 140,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      flipX: false,
      flipY: false,
      fill: preset.defaultFill,
      stroke: preset.defaultStroke,
      strokeWidth: preset.defaultStrokeWidth,
      stickerId: preset.kind === 'sticker' ? preset.id : undefined,
    };

    const fabricObj = await createFabricObjectFromModel(model, resolveAssetUrl);
    if (!fabricObj) return;
    canvas.add(fabricObj);
    canvas.centerObjectH(fabricObj);
    canvas.setActiveObject(fabricObj);
    canvas.renderAll();
    syncFromCanvas(true);
  };

  const findFabricObjectById = (id: string): FabricObject | undefined => {
    return fabricRef.current?.getObjects().find((o) => getObjectMeta(o)?.id === id);
  };

  const handleSelectObject = (id: string) => {
    const canvas = fabricRef.current;
    const obj = findFabricObjectById(id);
    if (!canvas || !obj) return;
    if (obj.selectable) {
      canvas.setActiveObject(obj);
      canvas.renderAll();
    }
    setSelectedId(id);
  };

  const handleUpdateObject = async (id: string, patch: Partial<DesignObjectModel>) => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const updatedList = objects.map((o) =>
      o.id === id ? ({ ...o, ...patch } as DesignObjectModel) : o
    );
    const targetModel = updatedList.find((o) => o.id === id);
    if (!targetModel) return;

    const existingObj = findFabricObjectById(id);
    if (!existingObj) return;

    const index = canvas.getObjects().indexOf(existingObj);
    isHydratingRef.current = true;
    const replacement = await createFabricObjectFromModel(targetModel, resolveAssetUrl);
    if (replacement) {
      canvas.remove(existingObj);
      canvas.insertAt(index, replacement);
      if (!targetModel.locked && targetModel.visible) {
        canvas.setActiveObject(replacement);
      }
      canvas.renderAll();
    }
    isHydratingRef.current = false;
    setObjects(updatedList);
    setHistory((prev) => pushHistorySnapshot(prev, updatedList));
    setSaveStatus('unsaved');
  };

  const handleDuplicateObject = async (id: string) => {
    const canvas = fabricRef.current;
    const source = objects.find((o) => o.id === id);
    if (!canvas || !source) return;

    const clonedModel: DesignObjectModel = {
      ...structuredClone(source),
      id: createNewObjectId(source.type === 'image' ? 'img' : source.type === 'text' ? 'txt' : 'shp'),
      name: `${source.name} (Copy)`,
      x: source.x + 20,
      y: source.y + 20,
    };

    const fabricObj = await createFabricObjectFromModel(clonedModel, resolveAssetUrl);
    if (!fabricObj) return;
    canvas.add(fabricObj);
    canvas.setActiveObject(fabricObj);
    canvas.renderAll();
    syncFromCanvas(true);
  };

  const handleDeleteObject = (id: string) => {
    const canvas = fabricRef.current;
    const obj = findFabricObjectById(id);
    if (!canvas || !obj) return;
    canvas.remove(obj);
    canvas.discardActiveObject();
    canvas.renderAll();
    setSelectedId(null);
    syncFromCanvas(true);
  };

  const handleAlignObject = (id: string, direction: AlignDirection) => {
    const obj = objects.find((o) => o.id === id);
    if (!obj) return;
    const W = DEFAULT_PRINT_SPEC.logicalWidth;
    const H = DEFAULT_PRINT_SPEC.logicalHeight;
    const margin = DEFAULT_PRINT_SPEC.printMargin;

    let patch: Partial<DesignObjectModel> = {};
    if (direction === 'left') patch = { x: margin };
    if (direction === 'centerX') patch = { x: Math.round((W - obj.width) / 2) };
    if (direction === 'right') patch = { x: Math.round(W - margin - obj.width) };
    if (direction === 'top') patch = { y: margin };
    if (direction === 'centerY') patch = { y: Math.round((H - obj.height) / 2) };
    if (direction === 'bottom') patch = { y: Math.round(H - margin - obj.height) };

    handleUpdateObject(id, patch);
  };

  const handleReorderLayer = (id: string, action: 'up' | 'down' | 'front' | 'back') => {
    const canvas = fabricRef.current;
    const obj = findFabricObjectById(id);
    if (!canvas || !obj) return;
    if (action === 'up') canvas.bringObjectForward(obj);
    if (action === 'down') canvas.sendObjectBackwards(obj);
    if (action === 'front') canvas.bringObjectToFront(obj);
    if (action === 'back') canvas.sendObjectToBack(obj);
    canvas.renderAll();
    syncFromCanvas(true);
  };

  const handleRenameLayer = (id: string, name: string) => {
    const obj = findFabricObjectById(id);
    if (obj) {
      const meta = getObjectMeta(obj);
      if (meta) setObjectMeta(obj, { ...meta, name });
    }
    handleUpdateObject(id, { name });
  };

  // Crop Modal
  const handleOpenCropModal = async () => {
    if (!selectedObject || selectedObject.type !== 'image') return;
    const url = await resolveAssetUrl(selectedObject.assetId);
    if (!url) return;
    setCropImageUrl(url);
    setCropModalOpen(true);
  };

  const handleApplyCrop = async (crop: CropRect | undefined) => {
    if (!selectedObject || selectedObject.type !== 'image') return;
    await handleUpdateObject(selectedObject.id, { crop });
  };

  const handleRestoreOriginalImage = async (id: string) => {
    const obj = objects.find((o) => o.id === id);
    if (!obj || obj.type !== 'image') return;
    const origAsset = await getAssetById(obj.originalAssetId);
    if (!origAsset) return;
    await handleUpdateObject(id, {
      assetId: origAsset.id,
      naturalWidth: origAsset.width,
      naturalHeight: origAsset.height,
      crop: undefined,
    });
  };

  // Local Background Removal
  const handleRemoveBackground = async () => {
    if (!selectedObject || selectedObject.type !== 'image') return;
    setBgError(null);
    const asset = await getAssetById(selectedObject.assetId);
    if (!asset) {
      setBgError('Source asset not found in local storage.');
      return;
    }

    const controller = new AbortController();
    bgAbortRef.current = controller;
    setIsRemovingBg(true);

    try {
      const resultBlob = await removeBackgroundLocally(
        asset.blob,
        asset.name,
        controller.signal
      );
      const dims = await readImageDimensionsFromBlob(resultBlob);
      const derivedAsset: UploadedAsset = {
        id: createId('asset'),
        name: `${asset.name.replace(/\.[^.]+$/, '')}-nobg.png`,
        mimeType: 'image/png',
        size: resultBlob.size,
        width: dims.width,
        height: dims.height,
        createdAt: new Date().toISOString(),
        blob: resultBlob,
        thumbnailDataUrl: dims.thumbnailDataUrl,
        isDerived: true,
        derivedFromAssetId: selectedObject.originalAssetId,
        derivationKind: 'bg-removed',
      };
      await saveAsset(derivedAsset);
      setAssets((prev) => [derivedAsset, ...prev]);

      await handleUpdateObject(selectedObject.id, {
        assetId: derivedAsset.id,
        naturalWidth: derivedAsset.width,
        naturalHeight: derivedAsset.height,
        crop: undefined,
      });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setBgError(
          err instanceof Error
            ? err.message
            : 'Local background removal failed. Ensure the FastAPI service is running.'
        );
      }
    } finally {
      setIsRemovingBg(false);
      bgAbortRef.current = null;
    }
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const canvas = fabricRef.current;
      const activeObj = canvas?.getActiveObject();
      if (activeObj instanceof IText && activeObj.isEditing) {
        return;
      }

      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (mod && e.key.toLowerCase() === 'z' && e.shiftKey) {
        e.preventDefault();
        handleRedo();
      } else if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        performSave(objects, projectName, tshirtColor);
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        if (selectedId) handleDuplicateObject(selectedId);
      } else if (mod && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (canvas) {
          const allSelectable = canvas.getObjects().filter((o) => o.selectable);
          if (allSelectable.length > 0) {
            const sel = new ActiveSelection(allSelectable, { canvas });
            canvas.setActiveObject(sel);
            canvas.requestRenderAll();
          }
        }
      } else if (mod && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        setZoom((z) => Math.min(1.5, Math.round((z + 0.1) * 100) / 100));
      } else if (mod && e.key === '-') {
        e.preventDefault();
        setZoom((z) => Math.max(0.35, Math.round((z - 0.1) * 100) / 100));
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedId) {
          e.preventDefault();
          handleDeleteObject(selectedId);
        }
      } else if (e.key === 'Escape') {
        canvas?.discardActiveObject();
        canvas?.requestRenderAll();
        setSelectedId(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Print Export
  const handleExportPng = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const { scaleMultiplier } = getExportPixelDimensions(DEFAULT_PRINT_SPEC);
    const dataUrl = exportCanvasToPngDataUrl(canvas, scaleMultiplier);
    const link = window.document.createElement('a');
    link.href = dataUrl;
    link.download = `${projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'tiriadda-design'}.png`;
    link.click();
  };

  const printWarnings = useMemo(
    () => (exportModalOpen ? validateDesignForPrint(objects, DEFAULT_PRINT_SPEC) : []),
    [exportModalOpen, objects]
  );

  const exportDims = getExportPixelDimensions(DEFAULT_PRINT_SPEC);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-surface overflow-hidden">
      {/* Studio Action Sub-Bar */}
      <div className="w-full bg-surface-container-lowest border-b border-outline-variant px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 bg-surface-container-low border border-outline-variant px-3 py-1.5 rounded-lg">
            <Edit3 className="w-3.5 h-3.5 text-on-surface-variant shrink-0" />
            <input
              aria-label="Project Name"
              type="text"
              value={projectName}
              onChange={(e) => {
                setProjectName(e.target.value);
                setSaveStatus('unsaved');
              }}
              className="bg-transparent font-display font-semibold text-sm text-on-surface focus:outline-none w-36 sm:w-48 truncate"
            />
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-on-surface-variant">
            {saveStatus === 'saving' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                <span>Saving...</span>
              </>
            ) : saveStatus === 'error' ? (
              <span className="text-error font-medium">Save failed</span>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                <span>{saveStatus === 'unsaved' ? 'Unsaved changes' : 'Saved locally'}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-surface-container-low border border-outline-variant rounded-lg p-0.5 gap-0.5">
            <button
              type="button"
              disabled={history.past.length === 0}
              onClick={handleUndo}
              title="Undo (Ctrl+Z)"
              className="p-1.5 rounded-md text-on-surface-variant hover:bg-surface-container-lowest hover:text-on-surface disabled:opacity-35 transition-colors"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={history.future.length === 0}
              onClick={handleRedo}
              title="Redo (Ctrl+Shift+Z)"
              className="p-1.5 rounded-md text-on-surface-variant hover:bg-surface-container-lowest hover:text-on-surface disabled:opacity-35 transition-colors"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => performSave(objects, projectName, tshirtColor)}
            title="Save Now (Ctrl+S)"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface text-xs font-medium hover:bg-surface-container-low transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={() => handleModeSwitch(mode === 'artwork' ? 'preview' : 'artwork')}
            className={cn(
              'px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors border',
              mode === 'preview'
                ? 'bg-on-surface text-surface border-on-surface'
                : 'bg-surface-container-low border-outline-variant text-on-surface hover:bg-surface-container'
            )}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{mode === 'preview' ? 'Edit Artwork' : 'Preview'}</span>
          </button>

          <button
            type="button"
            onClick={() => setExportModalOpen(true)}
            className="px-4 py-1.5 rounded-lg bg-primary-container text-on-primary-fixed text-xs font-semibold hover:bg-primary-fixed transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Design</span>
          </button>
        </div>
      </div>

      {/* Main 3-Column Studio Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden bg-surface-container-low">
        <LeftSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          assets={assets}
          selectedImageAssetId={selectedObject?.type === 'image' ? selectedObject.assetId : undefined}
          onUploadFiles={handleUploadFiles}
          onAddAssetToCanvas={handleAddAssetToCanvas}
          onRemoveAsset={handleRemoveAsset}
          onAddTextPreset={handleAddTextPreset}
          onAddElement={handleAddElement}
          onRemoveBackground={handleRemoveBackground}
          bgServiceStatus={bgServiceStatus}
          isRemovingBg={isRemovingBg}
          uploadError={uploadError}
        />

        {/* Center Canvas Workspace */}
        <main className="flex-1 flex flex-col items-center justify-between p-4 lg:p-5 relative overflow-hidden min-w-0 min-h-[420px]">
          {/* Mode Switcher & Product Selector */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3 z-10 shrink-0">
            <div className="bg-surface-container-lowest border border-outline-variant p-1 rounded-full shadow-sm flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleModeSwitch('artwork')}
                className={cn(
                  'px-4 py-1 rounded-full text-xs font-medium transition-colors',
                  mode === 'artwork'
                    ? 'bg-on-surface text-surface'
                    : 'text-on-surface-variant hover:text-on-surface'
                )}
              >
                Artwork
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('preview')}
                className={cn(
                  'px-4 py-1 rounded-full text-xs font-medium transition-colors',
                  mode === 'preview'
                    ? 'bg-on-surface text-surface'
                    : 'text-on-surface-variant hover:text-on-surface'
                )}
              >
                T-shirt Preview
              </button>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant px-3.5 py-1.5 rounded-full shadow-sm flex items-center gap-3.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-on-surface-variant">Garment</span>
                <button
                  type="button"
                  aria-label="White T-shirt"
                  onClick={() => {
                    setTshirtColor('white');
                    setSaveStatus('unsaved');
                  }}
                  className={cn(
                    'w-5 h-5 rounded-full bg-[#F6F6F2] border border-outline-variant transition-all',
                    tshirtColor === 'white' && 'ring-2 ring-on-surface ring-offset-1'
                  )}
                />
                <button
                  type="button"
                  aria-label="Black T-shirt"
                  onClick={() => {
                    setTshirtColor('black');
                    setSaveStatus('unsaved');
                  }}
                  className={cn(
                    'w-5 h-5 rounded-full bg-[#1C1D1F] border border-outline-variant transition-all',
                    tshirtColor === 'black' && 'ring-2 ring-on-surface ring-offset-1'
                  )}
                />
              </div>
              <span className="text-xs font-medium text-on-surface hidden sm:inline">
                Front View
              </span>
              <span className="text-[11px] text-on-surface-variant bg-surface-container-low px-2 py-0.5 rounded-md tabular-nums">
                {DEFAULT_PRINT_SPEC.physicalWidthInches} × {DEFAULT_PRINT_SPEC.physicalHeightInches} in ·{' '}
                {DEFAULT_PRINT_SPEC.dpi} DPI
              </span>
            </div>
          </div>

          {/* Dominant Artboard Viewport */}
          <div
            className={cn(
              'flex-1 w-full flex items-center justify-center overflow-hidden my-3 relative',
              panMode && 'cursor-grab active:cursor-grabbing'
            )}
            onMouseDown={(e) => {
              if (!panMode) return;
              isPanningRef.current = true;
              lastPanPointRef.current = { x: e.clientX, y: e.clientY };
            }}
            onMouseMove={(e) => {
              if (!isPanningRef.current) return;
              const dx = e.clientX - lastPanPointRef.current.x;
              const dy = e.clientY - lastPanPointRef.current.y;
              lastPanPointRef.current = { x: e.clientX, y: e.clientY };
              setPanOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
            }}
            onMouseUp={() => {
              isPanningRef.current = false;
            }}
            onMouseLeave={() => {
              isPanningRef.current = false;
            }}
          >
            {/* Artwork Mode (Fabric.js Canvas) */}
            <div
              className={cn(
                'relative bg-checkerboard rounded-xl border border-outline-variant shadow-ambient origin-center transition-opacity',
                mode === 'preview' && 'hidden'
              )}
              style={{
                width: DEFAULT_PRINT_SPEC.logicalWidth,
                height: DEFAULT_PRINT_SPEC.logicalHeight,
                transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
                pointerEvents: panMode ? 'none' : 'auto',
              }}
            >
              {/* Safe Print Boundary */}
              <div
                className="absolute pointer-events-none border border-dashed border-outline/70 rounded-lg z-10"
                style={{
                  inset: DEFAULT_PRINT_SPEC.printMargin,
                }}
              />
              <canvas ref={canvasElRef} />
            </div>

            {/* T-Shirt Preview Mode */}
            {mode === 'preview' && (
              <div className="w-full max-w-[440px] h-full max-h-[540px] bg-surface-container-lowest border border-outline-variant rounded-xl shadow-ambient p-6 flex items-center justify-center">
                <TShirtMockupPreview
                  color={tshirtColor}
                  artworkDataUrl={previewArtworkUrl}
                  className="w-full h-full"
                  showPrintBoxGuide
                />
              </div>
            )}
          </div>

          {/* Bottom Canvas Toolbar */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3 z-10 shrink-0">
            <div className="bg-surface-container-lowest border border-outline-variant px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.35, Math.round((z - 0.1) * 100) / 100))}
                title="Zoom Out"
                className="p-1 rounded-full hover:bg-surface-container-low text-on-surface-variant hover:text-on-surface"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-medium text-on-surface w-11 text-center tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.5, Math.round((z + 0.1) * 100) / 100))}
                title="Zoom In"
                className="p-1 rounded-full hover:bg-surface-container-low text-on-surface-variant hover:text-on-surface"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(0.65);
                  setPanOffset({ x: 0, y: 0 });
                }}
                className="px-2.5 py-0.5 rounded-full bg-surface-container-low hover:bg-surface-container text-[11px] font-medium text-on-surface"
              >
                Fit
              </button>
              <button
                type="button"
                onClick={() => setPanMode((p) => !p)}
                title="Pan Canvas"
                className={cn(
                  'p-1 rounded-full transition-colors',
                  panMode
                    ? 'bg-primary-container text-on-primary-fixed'
                    : 'text-on-surface-variant hover:bg-surface-container-low'
                )}
              >
                <Hand className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-3 text-[11px] text-on-surface-variant">
              <span className="tabular-nums">
                Export: {exportDims.width} × {exportDims.height} px
              </span>
              <span className="bg-surface-container-lowest border border-outline-variant px-2.5 py-1 rounded-full shadow-sm">
                ⌘Z Undo · ⌘D Duplicate · Del Delete
              </span>
            </div>
          </div>
        </main>

        <RightInspector
          objects={objects}
          selectedObject={selectedObject}
          onSelectObject={handleSelectObject}
          onUpdateObject={handleUpdateObject}
          onDuplicateObject={handleDuplicateObject}
          onDeleteObject={handleDeleteObject}
          onAlignObject={handleAlignObject}
          onReorderLayer={handleReorderLayer}
          onRenameLayer={handleRenameLayer}
          onOpenCropModal={handleOpenCropModal}
          onRestoreOriginalImage={handleRestoreOriginalImage}
          onRemoveBackground={handleRemoveBackground}
          onCancelRemoveBackground={() => bgAbortRef.current?.abort()}
          isRemovingBg={isRemovingBg}
          bgError={bgError}
          bgServiceStatus={bgServiceStatus}
        />
      </div>

      {cropModalOpen && selectedObject?.type === 'image' && cropImageUrl && (
        <CropModal
          imageObject={selectedObject}
          imageUrl={cropImageUrl}
          onApplyCrop={handleApplyCrop}
          onClose={() => setCropModalOpen(false)}
        />
      )}

      {exportModalOpen && (
        <ExportModal
          projectName={projectName}
          spec={DEFAULT_PRINT_SPEC}
          warnings={printWarnings}
          document={{
            ...project.document,
            name: projectName,
            product: { ...project.document.product, color: tshirtColor },
            objects,
          }}
          onExportPng={handleExportPng}
          onClose={() => setExportModalOpen(false)}
        />
      )}
    </div>
  );
}
