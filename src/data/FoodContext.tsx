import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  deleteFoodItem,
  fetchFoodItems,
  insertFoodItem,
  updateFoodItem,
} from '../lib/foodDb';
import type { FoodItem, FoodItemInput, FoodPlace } from '../types/food';
import { sortFoodItems } from '../utils/food';

interface FoodContextValue {
  items: FoodItem[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getById: (id: string) => FoodItem | undefined;
  getByPlace: (place: FoodPlace) => FoodItem[];
  placeCounts: Record<FoodPlace, number>;
  addItem: (input: FoodItemInput) => Promise<FoodItem>;
  saveItem: (id: string, input: FoodItemInput) => Promise<FoodItem>;
  removeItem: (id: string) => Promise<void>;
}

const FoodContext = createContext<FoodContextValue | null>(null);

export function FoodProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await fetchFoodItems();
      setItems(next);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Không tải được thực phẩm từ Supabase.';
      setError(message);
      console.error('[food]', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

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

  const addItem = useCallback(async (input: FoodItemInput) => {
    const item = await insertFoodItem(input);
    setItems((prev) => sortFoodItems([item, ...prev.filter((existing) => existing.id !== item.id)]));
    setError(null);
    return item;
  }, []);

  const saveItem = useCallback(async (id: string, input: FoodItemInput) => {
    const item = await updateFoodItem(id, input);
    setItems((prev) =>
      sortFoodItems(prev.map((existing) => (existing.id === id ? item : existing))),
    );
    setError(null);
    return item;
  }, []);

  const removeItem = useCallback(async (id: string) => {
    await deleteFoodItem(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
    setError(null);
  }, []);

  const value = useMemo<FoodContextValue>(
    () => ({
      items,
      loading,
      error,
      refresh,
      getById,
      getByPlace,
      placeCounts,
      addItem,
      saveItem,
      removeItem,
    }),
    [
      items,
      loading,
      error,
      refresh,
      getById,
      getByPlace,
      placeCounts,
      addItem,
      saveItem,
      removeItem,
    ],
  );

  return <FoodContext.Provider value={value}>{children}</FoodContext.Provider>;
}

export function useFood() {
  const ctx = useContext(FoodContext);
  if (!ctx) throw new Error('useFood must be used within FoodProvider');
  return ctx;
}
