import {
  Canvas,
  Circle,
  FabricImage,
  FabricObject,
  IText,
  Line,
  Path,
  Polygon,
  Rect,
  Triangle,
} from 'fabric';
import type {
  CropRect,
  DesignObjectModel,
  ImageObjectModel,
  ShapeKind,
  ShapeObjectModel,
  TextObjectModel,
} from '@/types/design';
import { DEFAULT_PRINT_SPEC } from '@/features/export/printSpec';
import { createId } from '@/utils/id';

export interface FabricObjectMeta {
  id: string;
  objectType: 'image' | 'text' | 'shape';
  name: string;
  assetId?: string;
  originalAssetId?: string;
  naturalWidth?: number;
  naturalHeight?: number;
  shapeKind?: ShapeKind;
  stickerId?: string;
  lockAspectRatio?: boolean;
  crop?: CropRect;
}

type FabricObjectWithMeta = FabricObject & { customMeta?: FabricObjectMeta };

export function getObjectMeta(obj: FabricObject): FabricObjectMeta | undefined {
  return (obj as FabricObjectWithMeta).customMeta;
}

export function setObjectMeta(obj: FabricObject, meta: FabricObjectMeta): void {
  (obj as FabricObjectWithMeta).customMeta = meta;
}

export function configureFabricDefaults(): void {
  FabricObject.ownDefaults.transparentCorners = false;
  FabricObject.ownDefaults.cornerColor = '#D7F36B';
  FabricObject.ownDefaults.cornerStrokeColor = '#191919';
  FabricObject.ownDefaults.borderColor = '#191919';
  FabricObject.ownDefaults.cornerSize = 9;
  FabricObject.ownDefaults.cornerStyle = 'rect';
  FabricObject.ownDefaults.borderScaleFactor = 1.5;
  FabricObject.ownDefaults.padding = 4;
}

export function createStarPoints(outerRadius = 50, innerRadius = 22, points = 5) {
  const result: { x: number; y: number }[] = [];
  const step = Math.PI / points;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = i * step - Math.PI / 2;
    result.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
  }
  return result;
}

export function serializeFabricObject(obj: FabricObject): DesignObjectModel | null {
  const meta = getObjectMeta(obj);
  if (!meta) return null;

  const scaleX = obj.scaleX ?? 1;
  const scaleY = obj.scaleY ?? 1;
  const width = Math.max(1, (obj.width ?? 0) * scaleX);
  const height = Math.max(1, (obj.height ?? 0) * scaleY);

  const base = {
    id: meta.id,
    name: meta.name,
    x: Math.round(obj.left ?? 0),
    y: Math.round(obj.top ?? 0),
    width: Math.round(width),
    height: Math.round(height),
    rotation: Math.round((obj.angle ?? 0) * 10) / 10,
    opacity: Math.round((obj.opacity ?? 1) * 100) / 100,
    visible: obj.visible !== false,
    locked: Boolean(obj.lockMovementX && obj.lockMovementY),
    flipX: Boolean(obj.flipX),
    flipY: Boolean(obj.flipY),
    lockAspectRatio: meta.lockAspectRatio ?? true,
  };

  if (meta.objectType === 'image') {
    return {
      ...base,
      type: 'image',
      assetId: meta.assetId ?? '',
      originalAssetId: meta.originalAssetId ?? meta.assetId ?? '',
      naturalWidth: meta.naturalWidth ?? Math.round(width),
      naturalHeight: meta.naturalHeight ?? Math.round(height),
      crop: meta.crop,
    } satisfies ImageObjectModel;
  }

  if (meta.objectType === 'text') {
    const textObj = obj as IText;
    return {
      ...base,
      type: 'text',
      text: textObj.text ?? '',
      fontFamily: textObj.fontFamily ?? 'Manrope',
      fontSize: Math.round((textObj.fontSize ?? 32) * scaleY),
      fontWeight: textObj.fontWeight ?? 700,
      fill: typeof textObj.fill === 'string' ? textObj.fill : '#191919',
      textAlign: (textObj.textAlign as 'left' | 'center' | 'right') ?? 'center',
      charSpacing: textObj.charSpacing ?? 0,
      lineHeight: textObj.lineHeight ?? 1.2,
    } satisfies TextObjectModel;
  }

  return {
    ...base,
    type: 'shape',
    shapeKind: meta.shapeKind ?? 'rect',
    fill: typeof obj.fill === 'string' ? obj.fill : '#191919',
    stroke: typeof obj.stroke === 'string' ? obj.stroke : 'transparent',
    strokeWidth: obj.strokeWidth ?? 0,
    stickerId: meta.stickerId,
  } satisfies ShapeObjectModel;
}

export function serializeCanvas(canvas: Canvas): DesignObjectModel[] {
  const models: DesignObjectModel[] = [];
  for (const obj of canvas.getObjects()) {
    const model = serializeFabricObject(obj);
    if (model) models.push(model);
  }
  return models;
}

export function applyLockState(obj: FabricObject, locked: boolean): void {
  obj.set({
    lockMovementX: locked,
    lockMovementY: locked,
    lockRotation: locked,
    lockScalingX: locked,
    lockScalingY: locked,
    hasControls: !locked,
    selectable: !locked,
    evented: !locked,
  });
}

export async function createFabricObjectFromModel(
  model: DesignObjectModel,
  resolveAssetUrl: (assetId: string) => Promise<string | null>
): Promise<FabricObject | null> {
  if (model.type === 'image') {
    const url = await resolveAssetUrl(model.assetId);
    if (!url) return null;
    const img = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' });
    const natW = img.width || model.naturalWidth || 200;
    const natH = img.height || model.naturalHeight || 200;

    if (model.crop) {
      img.set({
        cropX: model.crop.x,
        cropY: model.crop.y,
        width: model.crop.width,
        height: model.crop.height,
      });
    }

    const baseW = model.crop ? model.crop.width : natW;
    const baseH = model.crop ? model.crop.height : natH;

    img.set({
      left: model.x,
      top: model.y,
      scaleX: model.width / Math.max(1, baseW),
      scaleY: model.height / Math.max(1, baseH),
      angle: model.rotation,
      opacity: model.opacity,
      visible: model.visible,
      flipX: model.flipX,
      flipY: model.flipY,
    });
    setObjectMeta(img, {
      id: model.id,
      objectType: 'image',
      name: model.name,
      assetId: model.assetId,
      originalAssetId: model.originalAssetId,
      naturalWidth: model.naturalWidth || natW,
      naturalHeight: model.naturalHeight || natH,
      lockAspectRatio: model.lockAspectRatio ?? true,
      crop: model.crop,
    });
    applyLockState(img, model.locked);
    return img;
  }

  if (model.type === 'text') {
    const text = new IText(model.text, {
      left: model.x,
      top: model.y,
      fontFamily: model.fontFamily,
      fontSize: model.fontSize,
      fontWeight: model.fontWeight,
      fill: model.fill,
      textAlign: model.textAlign,
      charSpacing: model.charSpacing,
      lineHeight: model.lineHeight,
      angle: model.rotation,
      opacity: model.opacity,
      visible: model.visible,
      flipX: model.flipX,
      flipY: model.flipY,
    });
    setObjectMeta(text, {
      id: model.id,
      objectType: 'text',
      name: model.name,
      lockAspectRatio: model.lockAspectRatio ?? true,
    });
    applyLockState(text, model.locked);
    return text;
  }

  let shape: FabricObject;
  const common = {
    left: model.x,
    top: model.y,
    angle: model.rotation,
    opacity: model.opacity,
    visible: model.visible,
    flipX: model.flipX,
    flipY: model.flipY,
    fill: model.fill,
    stroke: model.stroke === 'transparent' ? undefined : model.stroke,
    strokeWidth: model.strokeWidth,
    strokeUniform: true,
  };

  if (model.shapeKind === 'circle') {
    const radius = Math.max(10, Math.min(model.width, model.height) / 2);
    shape = new Circle({
      ...common,
      radius,
      scaleX: model.width / (radius * 2),
      scaleY: model.height / (radius * 2),
    });
  } else if (model.shapeKind === 'line') {
    shape = new Line([0, 0, model.width, 0], {
      ...common,
      fill: undefined,
      stroke: model.stroke === 'transparent' ? '#191919' : model.stroke,
      strokeWidth: Math.max(2, model.strokeWidth),
    });
  } else if (model.shapeKind === 'triangle') {
    shape = new Triangle({
      ...common,
      width: model.width,
      height: model.height,
    });
  } else if (model.shapeKind === 'star') {
    const starPts = createStarPoints(50, 22, 5);
    shape = new Polygon(starPts, {
      ...common,
      scaleX: model.width / 100,
      scaleY: model.height / 100,
    });
  } else if (model.shapeKind === 'sticker' && model.stickerId) {
    const pathStr = getStickerSvgPath(model.stickerId);
    shape = new Path(pathStr, {
      ...common,
    });
    const bounds = shape.getBoundingRect();
    shape.set({
      scaleX: model.width / Math.max(1, bounds.width),
      scaleY: model.height / Math.max(1, bounds.height),
    });
  } else {
    shape = new Rect({
      ...common,
      width: model.width,
      height: model.height,
      rx: model.rx ?? 4,
      ry: model.rx ?? 4,
    });
  }

  setObjectMeta(shape, {
    id: model.id,
    objectType: 'shape',
    name: model.name,
    shapeKind: model.shapeKind,
    stickerId: model.stickerId,
    lockAspectRatio: model.lockAspectRatio ?? false,
  });
  applyLockState(shape, model.locked);
  return shape;
}

function getStickerSvgPath(stickerId: string): string {
  switch (stickerId) {
    case 'sticker-bolt':
      return 'M13 2L3 14h9l-1 8 10-12h-9l1-8z';
    case 'sticker-spark':
      return 'M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z';
    case 'sticker-heart':
      return 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
    case 'sticker-badge':
      return 'M2 19h20v2H2v-2zM2 7l5 5 5-7 5 7 5-5-2 10H4L2 7z';
    default:
      return 'M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z';
  }
}

export async function hydrateCanvasFromObjects(
  canvas: Canvas,
  objects: DesignObjectModel[],
  resolveAssetUrl: (assetId: string) => Promise<string | null>
): Promise<void> {
  canvas.discardActiveObject();
  canvas.clear();
  for (const model of objects) {
    const fabricObj = await createFabricObjectFromModel(model, resolveAssetUrl);
    if (fabricObj) {
      canvas.add(fabricObj);
    }
  }
  canvas.renderAll();
}

export function attachSnapGuides(canvas: Canvas): () => void {
  const SNAP_THRESHOLD = 8;
  let activeGuideX: number | null = null;
  let activeGuideY: number | null = null;

  const onMoving = (opt: { target?: FabricObject }) => {
    const target = opt.target;
    if (!target) return;
    const center = target.getCenterPoint();
    const canvasCenterX = DEFAULT_PRINT_SPEC.logicalWidth / 2;
    const canvasCenterY = DEFAULT_PRINT_SPEC.logicalHeight / 2;

    activeGuideX = null;
    activeGuideY = null;

    if (Math.abs(center.x - canvasCenterX) < SNAP_THRESHOLD) {
      target.setPositionByOrigin(
        { x: canvasCenterX, y: center.y } as never,
        'center',
        'center'
      );
      activeGuideX = canvasCenterX;
    }

    const updatedCenter = target.getCenterPoint();
    if (Math.abs(updatedCenter.y - canvasCenterY) < SNAP_THRESHOLD) {
      target.setPositionByOrigin(
        { x: updatedCenter.x, y: canvasCenterY } as never,
        'center',
        'center'
      );
      activeGuideY = canvasCenterY;
    }
  };

  const clearGuides = () => {
    if (activeGuideX !== null || activeGuideY !== null) {
      activeGuideX = null;
      activeGuideY = null;
      canvas.requestRenderAll();
    }
  };

  const onAfterRender = (opt: { ctx: CanvasRenderingContext2D }) => {
    if (activeGuideX === null && activeGuideY === null) return;
    const ctx = opt.ctx;
    ctx.save();
    ctx.strokeStyle = '#D7F36B';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    if (activeGuideX !== null) {
      ctx.beginPath();
      ctx.moveTo(activeGuideX, 0);
      ctx.lineTo(activeGuideX, DEFAULT_PRINT_SPEC.logicalHeight);
      ctx.stroke();
    }
    if (activeGuideY !== null) {
      ctx.beginPath();
      ctx.moveTo(0, activeGuideY);
      ctx.lineTo(DEFAULT_PRINT_SPEC.logicalWidth, activeGuideY);
      ctx.stroke();
    }
    ctx.restore();
  };

  canvas.on('object:moving', onMoving as never);
  canvas.on('object:modified', clearGuides);
  canvas.on('mouse:up', clearGuides);
  canvas.on('after:render', onAfterRender as never);

  return () => {
    canvas.off('object:moving', onMoving as never);
    canvas.off('object:modified', clearGuides);
    canvas.off('mouse:up', clearGuides);
    canvas.off('after:render', onAfterRender as never);
  };
}

export function exportCanvasToPngDataUrl(canvas: Canvas, multiplier = 6): string {
  const prevSelection = canvas.getActiveObject();
  canvas.discardActiveObject();
  canvas.renderAll();

  const dataUrl = canvas.toDataURL({
    format: 'png',
    multiplier,
    enableRetinaScaling: false,
  });

  if (prevSelection) {
    canvas.setActiveObject(prevSelection);
    canvas.renderAll();
  }
  return dataUrl;
}

export function generateCanvasThumbnail(canvas: Canvas): string {
  return exportCanvasToPngDataUrl(canvas, 0.5);
}

export function createNewObjectId(prefix: string): string {
  return createId(prefix);
}
