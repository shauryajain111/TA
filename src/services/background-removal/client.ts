export interface BgRemovalHealth {
  status: 'ok' | 'offline';
  service: string;
}

export interface BgRemovalModelStatus {
  available: boolean;
  modelName: string;
  weightsLoaded: boolean;
  device: string;
  message: string;
}

const DEFAULT_API_URL = import.meta.env.VITE_BG_REMOVAL_API_URL || 'http://localhost:8000';

export async function checkBgRemovalHealth(apiUrl = DEFAULT_API_URL): Promise<BgRemovalHealth> {
  try {
    const res = await fetch(`${apiUrl}/health`, { method: 'GET' });
    if (!res.ok) {
      return { status: 'offline', service: 'background-removal' };
    }
    const data = await res.json();
    return { status: data.status === 'ok' ? 'ok' : 'offline', service: data.service || 'background-removal' };
  } catch {
    return { status: 'offline', service: 'background-removal' };
  }
}

export async function getBgRemovalModelStatus(
  apiUrl = DEFAULT_API_URL
): Promise<BgRemovalModelStatus> {
  try {
    const res = await fetch(`${apiUrl}/model-status`, { method: 'GET' });
    if (!res.ok) {
      return {
        available: false,
        modelName: 'none',
        weightsLoaded: false,
        device: 'cpu',
        message: 'Local background removal service returned an error.',
      };
    }
    return (await res.json()) as BgRemovalModelStatus;
  } catch {
    return {
      available: false,
      modelName: 'none',
      weightsLoaded: false,
      device: 'cpu',
      message: 'Local background-removal service is not running on ' + apiUrl,
    };
  }
}

export async function removeBackgroundLocally(
  imageBlob: Blob,
  filename: string,
  signal?: AbortSignal,
  apiUrl = DEFAULT_API_URL
): Promise<Blob> {
  const formData = new FormData();
  formData.append('file', imageBlob, filename);

  const res = await fetch(`${apiUrl}/remove-background`, {
    method: 'POST',
    body: formData,
    signal,
  });

  if (!res.ok) {
    let detail = `Background removal failed (${res.status}).`;
    try {
      const errJson = await res.json();
      if (errJson.detail) detail = errJson.detail;
    } catch {
      // ignore non-json error body
    }
    throw new Error(detail);
  }

  return await res.blob();
}
