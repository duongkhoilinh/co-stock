import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useCatalog } from './CatalogContext';
import {
  deleteInventoryItem,
  fetchInventoryItems,
  insertInventoryItem,
  patchBorrowStatus,
  updateInventoryItem,
} from '../lib/inventoryDb';
import type {
  AvailabilityStatus,
  InventoryItem,
  InventoryItemInput,
  LocationKind,
  LocationSummary,
} from '../types/inventory';

interface InventoryContextValue {
  items: InventoryItem[];
  locations: LocationSummary[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getItemById: (id: string) => InventoryItem | undefined;
  getItemsByKind: (kind: LocationKind) => InventoryItem[];
  getLocationsByKind: (kind: LocationKind) => LocationSummary[];
  createItem: (input: InventoryItemInput) => Promise<InventoryItem>;
  updateItem: (id: string, input: InventoryItemInput) => Promise<InventoryItem | undefined>;
  deleteItem: (id: string) => Promise<boolean>;
  setBorrowStatus: (
    id: string,
    availability: AvailabilityStatus,
    borrowedBy?: string,
  ) => Promise<InventoryItem | undefined>;
}

const InventoryContext = createContext<InventoryContextValue | null>(null);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const { locations: catalogLocations } = useCatalog();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await fetchInventoryItems();
      setItems(next);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Không tải được dữ liệu từ Supabase.';
      setError(message);
      console.error('[inventory]', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const locations = useMemo<LocationSummary[]>(
    () =>
      catalogLocations.map((location) => ({
        id: location.id,
        kind: location.kind,
        label: location.label,
        description: location.description,
        itemCount: items.filter((item) => {
          if (item.locationKind !== location.kind) return false;
          return item.locationLabel.toLowerCase().includes(location.label.toLowerCase());
        }).length,
      })),
    [catalogLocations, items],
  );

  const getItemById = useCallback(
    (id: string) => items.find((item) => item.id === id),
    [items],
  );

  const getItemsByKind = useCallback(
    (kind: LocationKind) => items.filter((item) => item.locationKind === kind),
    [items],
  );

  const getLocationsByKind = useCallback(
    (kind: LocationKind) => locations.filter((location) => location.kind === kind),
    [locations],
  );

  const createItem = useCallback(async (input: InventoryItemInput) => {
    const item = await insertInventoryItem(input);
    setItems((prev) => [item, ...prev.filter((existing) => existing.id !== item.id)]);
    setError(null);
    return item;
  }, []);

  const updateItem = useCallback(async (id: string, input: InventoryItemInput) => {
    const item = await updateInventoryItem(id, input);
    setItems((prev) => prev.map((existing) => (existing.id === id ? item : existing)));
    setError(null);
    return item;
  }, []);

  const deleteItem = useCallback(async (id: string) => {
    const removed = await deleteInventoryItem(id);
    if (removed) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
    setError(null);
    return removed;
  }, []);

  const setBorrowStatus = useCallback(
    async (id: string, availability: AvailabilityStatus, borrowedBy?: string) => {
      const item = await patchBorrowStatus(id, availability, borrowedBy);
      setItems((prev) => prev.map((existing) => (existing.id === id ? item : existing)));
      setError(null);
      return item;
    },
    [],
  );

  const value = useMemo(
    () => ({
      items,
      locations,
      loading,
      error,
      refresh,
      getItemById,
      getItemsByKind,
      getLocationsByKind,
      createItem,
      updateItem,
      deleteItem,
      setBorrowStatus,
    }),
    [
      items,
      locations,
      loading,
      error,
      refresh,
      getItemById,
      getItemsByKind,
      getLocationsByKind,
      createItem,
      updateItem,
      deleteItem,
      setBorrowStatus,
    ],
  );

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) {
    throw new Error('useInventory must be used within InventoryProvider');
  }
  return ctx;
}
