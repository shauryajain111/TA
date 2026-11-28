export const CURRENT_SCHEMA_VERSION = 1;

export type TShirtColor = 'white' | 'black';
export type TShirtSide = 'front';
export type EditorMode = 'artwork' | 'preview';
export type LeftSidebarTab = 'uploads' | 'text' | 'elements';

export type DesignObjectType = 'image' | 'text' | 'shape';
export type ShapeKind = 'rect' | 'circle' | 'line' | 'triangle' | 'star' | 'polygon' | 'sticker';

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BaseDesignObject {
  id: string;
  type: DesignObjectType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  flipX: boolean;
  flipY: boolean;
  lockAspectRatio?: boolean;
}

export interface ImageObjectModel extends BaseDesignObject {
  type: 'image';
  assetId: string;
  originalAssetId: string;
  naturalWidth: number;
  naturalHeight: number;
  crop?: CropRect;
}

export interface TextObjectModel extends BaseDesignObject {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number | string;
  fill: string;
  textAlign: 'left' | 'center' | 'right';
  charSpacing: number;
  lineHeight: number;
}

export interface ShapeObjectModel extends BaseDesignObject {
  type: 'shape';
  shapeKind: ShapeKind;
  fill: string;
  stroke: string;
  strokeWidth: number;
  rx?: number;
  stickerId?: string;
}

export type DesignObjectModel = ImageObjectModel | TextObjectModel | ShapeObjectModel;

export interface UploadedAsset {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  width: number;
  height: number;
  createdAt: string;
  blob: Blob;
  thumbnailDataUrl: string;
  isDerived?: boolean;
  derivedFromAssetId?: string;
  derivationKind?: 'bg-removed' | 'cropped';
}

export interface AssetReference {
  id: string;
  name: string;
  mimeType: string;
  width: number;
  height: number;
  isDerived?: boolean;
  derivedFromAssetId?: string;
}

export interface PrintSpec {
  id: string;
  name: string;
  isPlaceholder: boolean;
  logicalWidth: number;
  logicalHeight: number;
  printMargin: number;
  physicalWidthInches: number;
  physicalHeightInches: number;
  dpi: number;
  colorProfile: 'sRGB';
  acceptedFormats: ('png')[];
  minTextSizePx: number;
  minLineThicknessPx: number;
  minEffectiveDpi: number;
}

export interface DesignDocument {
  schemaVersion: number;
  projectId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  canvas: {
    width: number;
    height: number;
    background: 'transparent';
  };
  product: {
    type: 'basic-tshirt';
    color: TShirtColor;
    side: TShirtSide;
  };
  assets: AssetReference[];
  objects: DesignObjectModel[];
  /** Reserved for future cloud/AI migration; unused in V1 */
  futureMeta?: {
    ownerId?: string;
    aiStyleTag?: string;
  };
}

export interface StoredProject {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  thumbnailDataUrl: string;
  tshirtColor: TShirtColor;
  document: DesignDocument;
}

export interface PrintValidationWarning {
  id: string;
  objectId?: string;
  objectName?: string;
  severity: 'warning' | 'error';
  code: 'OUT_OF_BOUNDS' | 'LOW_RESOLUTION' | 'SMALL_TEXT' | 'THIN_STROKE' | 'EMPTY_CANVAS';
  message: string;
}

export type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';
