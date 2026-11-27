import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { loadFoodItems, saveFoodItems } from '../lib/foodStore';
import type { FoodItem, FoodItemInput, FoodPlace } from '../types/food';
import { createFoodId, sortFoodItems } from '../utils/food';
import { todayIso } from '../utils/labels';

interface FoodContextValue {
  items: FoodItem[];
  getById: (id: string) => FoodItem | undefined;
  getByPlace: (place: FoodPlace) => FoodItem[];
  placeCounts: Record<FoodPlace, number>;
  addItem: (input: FoodItemInput) => FoodItem;
  saveItem: (id: string, input: FoodItemInput) => FoodItem;
  removeItem: (id: string) => void;
}

const FoodContext = createContext<FoodContextValue | null>(null);

function persist(items: FoodItem[]) {
  const next = sortFoodItems(items);
  saveFoodItems(next);
  return next;
}

export function FoodProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<FoodItem[]>(() => loadFoodItems());

  const getById = useCallback(
    (id: string) => items.find((item) => item.id === id),
    [items],
  );

  const getByPlace = useCallback(
    (place: FoodPlace) => items.filter((item) => item.place === place),
    [items],
  );

  const placeCounts = useMemo(() => {
    const counts: Record<FoodPlace, number> = {
      shelf: 0,
      fridge: 0,
      freezer: 0,
      pantry: 0,
      other: 0,
    };
    for (const item of items) counts[item.place] += 1;
    return counts;
  }, [items]);

  const addItem = useCallback((input: FoodItemInput) => {
    const now = todayIso();
    const item: FoodItem = {
      id: input.id ?? createFoodId(),
      name: input.name.trim(),
      purpose: input.purpose?.trim() || undefined,
      expiresAt: input.expiresAt,
      place: input.place,
      note: input.note?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };
    setItems((prev) => persist([item, ...prev]));
    return item;
  }, []);

  const saveItem = useCallback((id: string, input: FoodItemInput) => {
    const now = todayIso();
    let saved: FoodItem | undefined;
    setItems((prev) => {
      const next = prev.map((item) => {
        if (item.id !== id) return item;
        saved = {
          ...item,
          name: input.name.trim(),
          purpose: input.purpose?.trim() || undefined,
          expiresAt: input.expiresAt,
          place: input.place,
          note: input.note?.trim() || undefined,
          updatedAt: now,
        };
        return saved;
      });
      return persist(next);
    });
    if (!saved) throw new Error('Không tìm thấy thực phẩm để cập nhật.');
    return saved;
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => persist(prev.filter((item) => item.id !== id)));
  }, []);

  const value = useMemo<FoodContextValue>(
    () => ({
      items,
      getById,
      getByPlace,
      placeCounts,
      addItem,
      saveItem,
      removeItem,
    }),
    [items, getById, getByPlace, placeCounts, addItem, saveItem, removeItem],
  );

  return <FoodContext.Provider value={value}>{children}</FoodContext.Provider>;
}

export function useFood() {
  const ctx = useContext(FoodContext);
  if (!ctx) throw new Error('useFood must be used within FoodProvider');
  return ctx;
}
