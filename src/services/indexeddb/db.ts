import Dexie, { type Table } from 'dexie';
import {
  CURRENT_SCHEMA_VERSION,
  type DesignDocument,
  type StoredProject,
  type TShirtColor,
  type UploadedAsset,
} from '@/types/design';
import { createId } from '@/utils/id';

class TiriAddaStudioDB extends Dexie {
  projects!: Table<StoredProject, string>;
  assets!: Table<UploadedAsset, string>;

  constructor() {
    super('TiriAddaStudioDB');
    this.version(1).stores({
      projects: 'id, updatedAt, createdAt, name',
      assets: 'id, createdAt, name, derivedFromAssetId',
    });
  }
}

export const db = new TiriAddaStudioDB();

export class StorageQuotaError extends Error {
  constructor(message = 'Browser storage is full. Please delete unused designs or assets.') {
    super(message);
    this.name = 'StorageQuotaError';
  }
}

function handleStorageError(err: unknown): never {
  if (
    err instanceof DOMException &&
    (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  ) {
    throw new StorageQuotaError();
  }
  throw err;
}

export function migrateDesignDocument(doc: DesignDocument): DesignDocument {
  if (!doc.schemaVersion || doc.schemaVersion < CURRENT_SCHEMA_VERSION) {
    return {
      ...doc,
      schemaVersion: CURRENT_SCHEMA_VERSION,
    };
  }
  return doc;
}

export function createBlankDesignDocument(
  projectId: string,
  name = 'Untitled Design',
  color: TShirtColor = 'white'
): DesignDocument {
  const now = new Date().toISOString();
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    projectId,
    name,
    createdAt: now,
    updatedAt: now,
    canvas: {
      width: 600,
      height: 800,
      background: 'transparent',
    },
    product: {
      type: 'basic-tshirt',
      color,
      side: 'front',
    },
    assets: [],
    objects: [],
  };
}

export async function listProjects(): Promise<StoredProject[]> {
  return db.projects.orderBy('updatedAt').reverse().toArray();
}

export async function getProjectById(id: string): Promise<StoredProject | undefined> {
  const project = await db.projects.get(id);
  if (!project) return undefined;
  return {
    ...project,
    document: migrateDesignDocument(project.document),
  };
}

export async function createProject(name = 'Untitled Design', color: TShirtColor = 'white'): Promise<StoredProject> {
  const id = createId('proj');
  const now = new Date().toISOString();
  const document = createBlankDesignDocument(id, name, color);
  const project: StoredProject = {
    id,
    name,
    createdAt: now,
    updatedAt: now,
    thumbnailDataUrl: '',
    tshirtColor: color,
    document,
  };
  try {
    await db.projects.put(project);
    return project;
  } catch (err) {
    handleStorageError(err);
  }
}

export async function saveProject(project: StoredProject): Promise<StoredProject> {
  const updated: StoredProject = {
    ...project,
    updatedAt: new Date().toISOString(),
    document: {
      ...project.document,
      name: project.name,
      updatedAt: new Date().toISOString(),
    },
  };
  try {
    await db.projects.put(updated);
    return updated;
  } catch (err) {
    handleStorageError(err);
  }
}

export async function renameProject(id: string, newName: string): Promise<void> {
  const existing = await db.projects.get(id);
  if (!existing) return;
  const trimmed = newName.trim() || 'Untitled Design';
  await saveProject({
    ...existing,
    name: trimmed,
    document: {
      ...existing.document,
      name: trimmed,
    },
  });
}

export async function duplicateProject(id: string): Promise<StoredProject | undefined> {
  const existing = await db.projects.get(id);
  if (!existing) return undefined;
  const newId = createId('proj');
  const now = new Date().toISOString();
  const copyName = `${existing.name} (Copy)`;
  const duplicated: StoredProject = {
    ...existing,
    id: newId,
    name: copyName,
    createdAt: now,
    updatedAt: now,
    document: {
      ...existing.document,
      projectId: newId,
      name: copyName,
      createdAt: now,
      updatedAt: now,
    },
  };
  try {
    await db.projects.put(duplicated);
    return duplicated;
  } catch (err) {
    handleStorageError(err);
  }
}

export async function deleteProject(id: string): Promise<void> {
  await db.projects.delete(id);
}

export async function listAssets(): Promise<UploadedAsset[]> {
  return db.assets.orderBy('createdAt').reverse().toArray();
}

export async function getAssetById(id: string): Promise<UploadedAsset | undefined> {
  return db.assets.get(id);
}

export async function saveAsset(asset: UploadedAsset): Promise<UploadedAsset> {
  try {
    await db.assets.put(asset);
    return asset;
  } catch (err) {
    handleStorageError(err);
  }
}

export async function deleteAsset(id: string): Promise<void> {
  await db.assets.delete(id);
}
