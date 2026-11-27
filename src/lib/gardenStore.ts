import type { GardenState } from '../types/garden';
import { defaultGardenState } from '../utils/garden';

const STORAGE_KEY = 'ql-garden-care-v1';

export function loadGardenState(): GardenState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = defaultGardenState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<GardenState>;
    return {
      plants: Array.isArray(parsed.plants) ? parsed.plants : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      mow: {
        everyDays: Math.max(1, Number(parsed.mow?.everyDays) || 10),
        lastMowedAt: parsed.mow?.lastMowedAt,
        note: parsed.mow?.note,
      },
    };
  } catch {
    return defaultGardenState();
  }
}

export function saveGardenState(state: GardenState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
