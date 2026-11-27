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
  deleteCategory,
  deleteLocation,
  fetchCategories,
  fetchLocations,
  insertCategory,
  insertLocation,
  updateCategory,
  updateLocation,
} from '../lib/catalogDb';
import type {
  Category,
  CategoryInput,
  DeviceLocation,
  DeviceLocationInput,
} from '../types/catalog';
import type { LocationKind } from '../types/inventory';

interface CatalogContextValue {
  categories: Category[];
  locations: DeviceLocation[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getLocationsByKind: (kind: LocationKind) => DeviceLocation[];
  createCategory: (input: CategoryInput) => Promise<Category>;
  updateCategoryById: (id: string, input: CategoryInput) => Promise<Category>;
  removeCategory: (id: string) => Promise<void>;
  createLocation: (input: DeviceLocationInput) => Promise<DeviceLocation>;
  updateLocationById: (id: string, input: DeviceLocationInput) => Promise<DeviceLocation>;
  removeLocation: (id: string) => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<DeviceLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [nextCategories, nextLocations] = await Promise.all([
        fetchCategories(),
        fetchLocations(),
      ]);
      setCategories(nextCategories);
      setLocations(nextLocations);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Không tải được danh mục / vị trí từ Supabase.';
      setError(message);
      console.error('[catalog]', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const getLocationsByKind = useCallback(
    (kind: LocationKind) => locations.filter((location) => location.kind === kind),
    [locations],
  );

  const createCategory = useCallback(async (input: CategoryInput) => {
    const created = await insertCategory(input);
    setCategories((prev) =>
      [...prev.filter((item) => item.id !== created.id), created].sort(
        (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
      ),
    );
    return created;
  }, []);

  const updateCategoryById = useCallback(async (id: string, input: CategoryInput) => {
    const updated = await updateCategory(id, input);
    setCategories((prev) =>
      prev
        .map((item) => (item.id === id ? updated : item))
        .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)),
    );
    return updated;
  }, []);

  const removeCategory = useCallback(async (id: string) => {
    await deleteCategory(id);
    setCategories((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const createLocation = useCallback(async (input: DeviceLocationInput) => {
    const created = await insertLocation(input);
    setLocations((prev) =>
      [...prev.filter((item) => item.id !== created.id), created].sort(
        (a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label),
      ),
    );
    return created;
  }, []);

  const updateLocationById = useCallback(async (id: string, input: DeviceLocationInput) => {
    const updated = await updateLocation(id, input);
    setLocations((prev) =>
      prev
        .map((item) => (item.id === id ? updated : item))
        .sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label)),
    );
    return updated;
  }, []);

  const removeLocation = useCallback(async (id: string) => {
    await deleteLocation(id);
    setLocations((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      categories,
      locations,
      loading,
      error,
      refresh,
      getLocationsByKind,
      createCategory,
      updateCategoryById,
      removeCategory,
      createLocation,
      updateLocationById,
      removeLocation,
    }),
    [
      categories,
      locations,
      loading,
      error,
      refresh,
      getLocationsByKind,
      createCategory,
      updateCategoryById,
      removeCategory,
      createLocation,
      updateLocationById,
      removeLocation,
    ],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used within CatalogProvider');
  }
  return ctx;
}
