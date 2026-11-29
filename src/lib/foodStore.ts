import type { FoodItem, FoodPlace } from '../types/food';
import { defaultFoodItems } from '../utils/food';

const STORAGE_KEY = 'ql-food-pantry-v1';

const PLACES = new Set<FoodPlace>(['shelf', 'fridge', 'freezer', 'pantry', 'other']);

function normalizeFood(raw: unknown): FoodItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Partial<FoodItem>;
  if (
    typeof item.id !== 'string' ||
    typeof item.name !== 'string' ||
    typeof item.place !== 'string' ||
    !PLACES.has(item.place as FoodPlace)
  ) {
    return null;
  }
  const expiresAt =
    typeof item.expiresAt === 'string' && item.expiresAt.trim() ? item.expiresAt : undefined;
  const fallbackDate = expiresAt || new Date().toISOString().slice(0, 10);
  return {
    id: item.id,
    name: item.name,
    purpose: typeof item.purpose === 'string' && item.purpose.trim() ? item.purpose : undefined,
    expiresAt,
    place: item.place as FoodPlace,
    note: typeof item.note === 'string' && item.note.trim() ? item.note : undefined,
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : fallbackDate,
    updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : fallbackDate,
  };
}

export function loadFoodItems(): FoodItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = defaultFoodItems();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return defaultFoodItems();
    return parsed.map(normalizeFood).filter((item): item is FoodItem => Boolean(item));
  } catch {
    return defaultFoodItems();
  }
}

export function saveFoodItems(items: FoodItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
