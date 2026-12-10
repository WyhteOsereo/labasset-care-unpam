import type { LabAsset } from '../types/asset';
import { createSeedAssets } from '../data/seedAssets';

const STORAGE_KEY = 'labasset_care_unpam_v1';

export function loadAssetsFromStorage(): LabAsset[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedAssets();
      saveAssetsToStorage(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seeded = createSeedAssets();
      saveAssetsToStorage(seeded);
      return seeded;
    }
    return parsed as LabAsset[];
  } catch {
    return createSeedAssets();
  }
}

export function saveAssetsToStorage(assets: LabAsset[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetAssetsInStorage(): LabAsset[] {
  const seeded = createSeedAssets();
  saveAssetsToStorage(seeded);
  return seeded;
}
