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
  completeGardenJob,
  deleteGardenJob,
  deleteGardenPlant,
  deletePlantCareEvent,
  fetchGardenState,
  insertGardenJob,
  insertGardenPlant,
  insertPlantCareEvent,
  updateGardenPlant,
} from '../lib/gardenDb';
import type {
  GardenJob,
  GardenJobInput,
  GardenPlant,
  GardenPlantInput,
  PlantCareEvent,
  PlantCareInput,
} from '../types/garden';
import {
  buildTodayTasks,
  historyJobs,
  openJobs,
  plantCareHistory,
} from '../utils/garden';

interface GardenContextValue {
  plants: GardenPlant[];
  jobs: GardenJob[];
  careEvents: PlantCareEvent[];
  upcomingJobs: GardenJob[];
  completedJobs: GardenJob[];
  todayTasks: ReturnType<typeof buildTodayTasks>;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getPlantById: (id: string) => GardenPlant | undefined;
  getPlantCareHistory: (plantId: string) => PlantCareEvent[];
  addPlant: (input: GardenPlantInput) => Promise<GardenPlant>;
  savePlant: (id: string, input: GardenPlantInput) => Promise<GardenPlant>;
  removePlant: (id: string) => Promise<void>;
  markWatered: (id: string) => Promise<void>;
  logPlantCare: (input: PlantCareInput) => Promise<PlantCareEvent>;
  removeCareEvent: (id: string) => Promise<void>;
  addJob: (input: GardenJobInput) => Promise<GardenJob>;
  completeJob: (id: string) => Promise<void>;
  removeJob: (id: string) => Promise<void>;
}

const GardenContext = createContext<GardenContextValue | null>(null);

export function GardenProvider({ children }: { children: ReactNode }) {
  const [plants, setPlants] = useState<GardenPlant[]>([]);
  const [jobs, setJobs] = useState<GardenJob[]>([]);
  const [careEvents, setCareEvents] = useState<PlantCareEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await fetchGardenState();
      setPlants(next.plants);
      setJobs(next.jobs);
      setCareEvents(next.careEvents);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Không tải được dữ liệu vườn từ Supabase.';
      setError(message);
      console.error('[garden]', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const todayTasks = useMemo(
    () => buildTodayTasks({ plants, jobs, careEvents }),
    [plants, jobs, careEvents],
  );
  const upcomingJobs = useMemo(() => openJobs(jobs), [jobs]);
  const completedJobs = useMemo(() => historyJobs(jobs), [jobs]);

  const getPlantById = useCallback(
    (id: string) => plants.find((plant) => plant.id === id),
    [plants],
  );

  const getPlantCareHistory = useCallback(
    (plantId: string) => plantCareHistory(careEvents, plantId),
    [careEvents],
  );

  const addPlant = useCallback(async (input: GardenPlantInput) => {
    const plant = await insertGardenPlant(input);
    setPlants((prev) => [plant, ...prev.filter((existing) => existing.id !== plant.id)]);
    setError(null);
    return plant;
  }, []);

  const savePlant = useCallback(async (id: string, input: GardenPlantInput) => {
    const plant = await updateGardenPlant(id, input);
    setPlants((prev) => prev.map((existing) => (existing.id === id ? plant : existing)));
    setError(null);
    return plant;
  }, []);

  const removePlant = useCallback(async (id: string) => {
    await deleteGardenPlant(id);
    setPlants((prev) => prev.filter((plant) => plant.id !== id));
    setCareEvents((prev) => prev.filter((event) => event.plantId !== id));
    setError(null);
  }, []);

  const logPlantCare = useCallback(async (input: PlantCareInput) => {
    const { event, plant } = await insertPlantCareEvent(input);
    setCareEvents((prev) => [event, ...prev.filter((existing) => existing.id !== event.id)]);
    if (plant) {
      setPlants((prev) =>
        prev.map((existing) => (existing.id === plant.id ? plant : existing)),
      );
    }
    setError(null);
    return event;
  }, []);

  const markWatered = useCallback(
    async (id: string) => {
      await logPlantCare({ plantId: id, kind: 'water' });
    },
    [logPlantCare],
  );

  const removeCareEvent = useCallback(async (id: string) => {
    await deletePlantCareEvent(id);
    setCareEvents((prev) => prev.filter((event) => event.id !== id));
    setError(null);
  }, []);

  const addJob = useCallback(async (input: GardenJobInput) => {
    const job = await insertGardenJob(input);
    setJobs((prev) => [job, ...prev.filter((existing) => existing.id !== job.id)]);
    setError(null);
    return job;
  }, []);

  const completeJob = useCallback(async (id: string) => {
    const job = await completeGardenJob(id);
    setJobs((prev) => prev.map((existing) => (existing.id === id ? job : existing)));
    setError(null);
  }, []);

  const removeJob = useCallback(async (id: string) => {
    await deleteGardenJob(id);
    setJobs((prev) => prev.filter((job) => job.id !== id));
    setError(null);
  }, []);

  const value = useMemo<GardenContextValue>(
    () => ({
      plants,
      jobs,
      careEvents,
      upcomingJobs,
      completedJobs,
      todayTasks,
      loading,
      error,
      refresh,
      getPlantById,
      getPlantCareHistory,
      addPlant,
      savePlant,
      removePlant,
      markWatered,
      logPlantCare,
      removeCareEvent,
      addJob,
      completeJob,
      removeJob,
    }),
    [
      plants,
      jobs,
      careEvents,
      upcomingJobs,
      completedJobs,
      todayTasks,
      loading,
      error,
      refresh,
      getPlantById,
      getPlantCareHistory,
      addPlant,
      savePlant,
      removePlant,
      markWatered,
      logPlantCare,
      removeCareEvent,
      addJob,
      completeJob,
      removeJob,
    ],
  );

  return <GardenContext.Provider value={value}>{children}</GardenContext.Provider>;
}

export function useGarden() {
  const ctx = useContext(GardenContext);
  if (!ctx) throw new Error('useGarden must be used within GardenProvider');
  return ctx;
}
