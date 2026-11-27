import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { loadGardenState, saveGardenState } from '../lib/gardenStore';
import type {
  GardenNote,
  GardenNoteInput,
  GardenPlant,
  GardenPlantInput,
  GardenState,
  MowSchedule,
} from '../types/garden';
import { buildTodayTasks, createGardenId } from '../utils/garden';
import { todayIso } from '../utils/labels';

interface GardenContextValue {
  plants: GardenPlant[];
  notes: GardenNote[];
  mow: MowSchedule;
  todayTasks: ReturnType<typeof buildTodayTasks>;
  addPlant: (input: GardenPlantInput) => GardenPlant;
  updatePlant: (id: string, patch: Partial<GardenPlant>) => void;
  removePlant: (id: string) => void;
  markWatered: (id: string) => void;
  addNote: (input: GardenNoteInput) => GardenNote;
  removeNote: (id: string) => void;
  updateMow: (patch: Partial<MowSchedule>) => void;
  markMowed: () => void;
}

const GardenContext = createContext<GardenContextValue | null>(null);

function persist(next: GardenState) {
  saveGardenState(next);
  return next;
}

export function GardenProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GardenState>(() => loadGardenState());

  const todayTasks = useMemo(() => buildTodayTasks(state), [state]);

  const addPlant = useCallback((input: GardenPlantInput) => {
    const now = todayIso();
    const plant: GardenPlant = {
      id: input.id ?? createGardenId('plant'),
      name: input.name.trim(),
      kind: input.kind,
      spot: input.spot.trim(),
      waterEveryDays: Math.max(1, Number(input.waterEveryDays) || 2),
      lastWateredAt: input.lastWateredAt,
      careTip: input.careTip?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => persist({ ...prev, plants: [plant, ...prev.plants] }));
    return plant;
  }, []);

  const updatePlant = useCallback((id: string, patch: Partial<GardenPlant>) => {
    setState((prev) =>
      persist({
        ...prev,
        plants: prev.plants.map((plant) =>
          plant.id === id ? { ...plant, ...patch, updatedAt: todayIso() } : plant,
        ),
      }),
    );
  }, []);

  const removePlant = useCallback((id: string) => {
    setState((prev) =>
      persist({
        ...prev,
        plants: prev.plants.filter((plant) => plant.id !== id),
        notes: prev.notes.map((note) =>
          note.plantId === id ? { ...note, plantId: undefined } : note,
        ),
      }),
    );
  }, []);

  const markWatered = useCallback((id: string) => {
    updatePlant(id, { lastWateredAt: todayIso() });
  }, [updatePlant]);

  const addNote = useCallback((input: GardenNoteInput) => {
    const note: GardenNote = {
      id: input.id ?? createGardenId('note'),
      plantId: input.plantId,
      title: input.title.trim(),
      body: input.body.trim(),
      createdAt: todayIso(),
    };
    setState((prev) => persist({ ...prev, notes: [note, ...prev.notes] }));
    return note;
  }, []);

  const removeNote = useCallback((id: string) => {
    setState((prev) => persist({ ...prev, notes: prev.notes.filter((note) => note.id !== id) }));
  }, []);

  const updateMow = useCallback((patch: Partial<MowSchedule>) => {
    setState((prev) =>
      persist({
        ...prev,
        mow: {
          ...prev.mow,
          ...patch,
          everyDays: Math.max(1, Number(patch.everyDays ?? prev.mow.everyDays) || 10),
        },
      }),
    );
  }, []);

  const markMowed = useCallback(() => {
    updateMow({ lastMowedAt: todayIso() });
  }, [updateMow]);

  const value = useMemo<GardenContextValue>(
    () => ({
      plants: state.plants,
      notes: state.notes,
      mow: state.mow,
      todayTasks,
      addPlant,
      updatePlant,
      removePlant,
      markWatered,
      addNote,
      removeNote,
      updateMow,
      markMowed,
    }),
    [
      state.plants,
      state.notes,
      state.mow,
      todayTasks,
      addPlant,
      updatePlant,
      removePlant,
      markWatered,
      addNote,
      removeNote,
      updateMow,
      markMowed,
    ],
  );

  return <GardenContext.Provider value={value}>{children}</GardenContext.Provider>;
}

export function useGarden() {
  const ctx = useContext(GardenContext);
  if (!ctx) throw new Error('useGarden must be used within GardenProvider');
  return ctx;
}
