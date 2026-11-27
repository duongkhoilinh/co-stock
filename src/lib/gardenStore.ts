import type { GardenJob, GardenState, PlantCareEvent, PlantCareKind } from '../types/garden';
import { defaultGardenState } from '../utils/garden';

const STORAGE_KEY = 'ql-garden-care-v3';

const CARE_KINDS = new Set<PlantCareKind>(['water', 'fertilize', 'prune', 'other']);

function normalizeJob(raw: unknown): GardenJob | null {
  if (!raw || typeof raw !== 'object') return null;
  const job = raw as Partial<GardenJob>;
  if (typeof job.id !== 'string' || typeof job.title !== 'string' || typeof job.dueAt !== 'string') {
    return null;
  }
  return {
    id: job.id,
    title: job.title,
    detail: typeof job.detail === 'string' && job.detail.trim() ? job.detail : undefined,
    dueAt: job.dueAt,
    createdAt: typeof job.createdAt === 'string' ? job.createdAt : job.dueAt,
    completedAt: typeof job.completedAt === 'string' ? job.completedAt : undefined,
  };
}

function normalizeCareEvent(raw: unknown): PlantCareEvent | null {
  if (!raw || typeof raw !== 'object') return null;
  const event = raw as Partial<PlantCareEvent>;
  if (
    typeof event.id !== 'string' ||
    typeof event.plantId !== 'string' ||
    typeof event.at !== 'string' ||
    typeof event.kind !== 'string' ||
    !CARE_KINDS.has(event.kind as PlantCareKind)
  ) {
    return null;
  }
  return {
    id: event.id,
    plantId: event.plantId,
    kind: event.kind as PlantCareKind,
    at: event.at,
    action: typeof event.action === 'string' && event.action.trim() ? event.action : undefined,
    note: typeof event.note === 'string' && event.note.trim() ? event.note : undefined,
    createdAt: typeof event.createdAt === 'string' ? event.createdAt : event.at,
  };
}

export function loadGardenState(): GardenState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = defaultGardenState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<GardenState>;
    const jobs = Array.isArray(parsed.jobs)
      ? parsed.jobs.map(normalizeJob).filter((job): job is GardenJob => Boolean(job))
      : [];
    const careEvents = Array.isArray(parsed.careEvents)
      ? parsed.careEvents
          .map(normalizeCareEvent)
          .filter((event): event is PlantCareEvent => Boolean(event))
      : [];
    return {
      plants: Array.isArray(parsed.plants) ? parsed.plants : [],
      jobs,
      careEvents,
    };
  } catch {
    return defaultGardenState();
  }
}

export function saveGardenState(state: GardenState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
