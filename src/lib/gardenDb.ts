import { supabase } from './supabase';
import { deleteStoredPhoto, resolvePhotoForSave } from './storage';
import type {
  GardenJob,
  GardenJobInput,
  GardenPlant,
  GardenPlantInput,
  PlantCareEvent,
  PlantCareInput,
  PlantCareKind,
  PlantKind,
} from '../types/garden';
import { createGardenId } from '../utils/garden';
import { todayIso } from '../utils/labels';

type GardenPlantRow = {
  id: string;
  name: string;
  kind: PlantKind;
  spot: string;
  water_every_days: number;
  last_watered_at: string | null;
  care_tip: string | null;
  photo_data_url: string | null;
  created_at: string;
  updated_at: string;
};

function normalizePhotoValue(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed || undefined;
}

type GardenJobRow = {
  id: string;
  title: string;
  detail: string | null;
  due_at: string;
  created_at: string;
  completed_at: string | null;
};

type GardenCareEventRow = {
  id: string;
  plant_id: string;
  kind: PlantCareKind;
  at: string;
  action: string | null;
  note: string | null;
  created_at: string;
};

function rowToPlant(row: GardenPlantRow): GardenPlant {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    spot: row.spot || '',
    waterEveryDays: Math.max(1, Number(row.water_every_days) || 2),
    lastWateredAt: row.last_watered_at || undefined,
    careTip: row.care_tip?.trim() || undefined,
    photoDataUrl: normalizePhotoValue(row.photo_data_url),
    createdAt: row.created_at || todayIso(),
    updatedAt: row.updated_at || todayIso(),
  };
}

function plantToRow(plant: GardenPlant): GardenPlantRow {
  return {
    id: plant.id,
    name: plant.name,
    kind: plant.kind,
    spot: plant.spot,
    water_every_days: plant.waterEveryDays,
    last_watered_at: plant.lastWateredAt ?? null,
    care_tip: plant.careTip ?? null,
    photo_data_url: plant.photoDataUrl ?? null,
    created_at: plant.createdAt,
    updated_at: plant.updatedAt,
  };
}

function rowToJob(row: GardenJobRow): GardenJob {
  return {
    id: row.id,
    title: row.title,
    detail: row.detail?.trim() || undefined,
    dueAt: row.due_at,
    createdAt: row.created_at || todayIso(),
    completedAt: row.completed_at || undefined,
  };
}

function jobToRow(job: GardenJob): GardenJobRow {
  return {
    id: job.id,
    title: job.title,
    detail: job.detail ?? null,
    due_at: job.dueAt,
    created_at: job.createdAt,
    completed_at: job.completedAt ?? null,
  };
}

function rowToCareEvent(row: GardenCareEventRow): PlantCareEvent {
  return {
    id: row.id,
    plantId: row.plant_id,
    kind: row.kind,
    at: row.at,
    action: row.action?.trim() || undefined,
    note: row.note?.trim() || undefined,
    createdAt: row.created_at || todayIso(),
  };
}

function careEventToRow(event: PlantCareEvent): GardenCareEventRow {
  return {
    id: event.id,
    plant_id: event.plantId,
    kind: event.kind,
    at: event.at,
    action: event.action ?? null,
    note: event.note ?? null,
    created_at: event.createdAt,
  };
}

export async function fetchGardenState(): Promise<{
  plants: GardenPlant[];
  jobs: GardenJob[];
  careEvents: PlantCareEvent[];
}> {
  const [plantsRes, jobsRes, careRes] = await Promise.all([
    supabase.from('garden_plants').select('*').order('updated_at', { ascending: false }),
    supabase.from('garden_jobs').select('*').order('due_at', { ascending: true }),
    supabase.from('garden_care_events').select('*').order('at', { ascending: false }),
  ]);

  if (plantsRes.error) throw plantsRes.error;
  if (jobsRes.error) throw jobsRes.error;
  if (careRes.error) throw careRes.error;

  return {
    plants: (plantsRes.data as GardenPlantRow[]).map(rowToPlant),
    jobs: (jobsRes.data as GardenJobRow[]).map(rowToJob),
    careEvents: (careRes.data as GardenCareEventRow[]).map(rowToCareEvent),
  };
}

export async function insertGardenPlant(input: GardenPlantInput): Promise<GardenPlant> {
  const now = todayIso();
  const id = input.id ?? createGardenId('plant');
  const photoUrl = await resolvePhotoForSave(id, input.photoDataUrl);
  const plant: GardenPlant = {
    id,
    name: input.name.trim(),
    kind: input.kind,
    spot: input.spot.trim(),
    waterEveryDays: Math.max(1, Number(input.waterEveryDays) || 2),
    lastWateredAt: input.lastWateredAt,
    careTip: input.careTip?.trim() || undefined,
    photoDataUrl: photoUrl ?? undefined,
    createdAt: now,
    updatedAt: now,
  };

  const { data, error } = await supabase
    .from('garden_plants')
    .insert(plantToRow(plant))
    .select('*')
    .single();

  if (error) {
    if (photoUrl) await deleteStoredPhoto(photoUrl);
    throw error;
  }
  return rowToPlant(data as GardenPlantRow);
}

export async function updateGardenPlant(
  id: string,
  input: GardenPlantInput,
): Promise<GardenPlant> {
  const now = todayIso();
  const { data: existing, error: fetchError } = await supabase
    .from('garden_plants')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) throw fetchError;
  if (!existing) throw new Error('Không tìm thấy cây / hoa để cập nhật.');

  const prev = rowToPlant(existing as GardenPlantRow);
  const photoUrl = await resolvePhotoForSave(id, input.photoDataUrl, prev.photoDataUrl);
  const next: GardenPlant = {
    ...prev,
    name: input.name.trim(),
    kind: input.kind,
    spot: input.spot.trim(),
    waterEveryDays: Math.max(1, Number(input.waterEveryDays) || 2),
    lastWateredAt: input.lastWateredAt,
    careTip: input.careTip?.trim() || undefined,
    photoDataUrl: photoUrl ?? undefined,
    updatedAt: now,
  };

  const { data, error } = await supabase
    .from('garden_plants')
    .update(plantToRow(next))
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return rowToPlant(data as GardenPlantRow);
}

export async function patchGardenPlant(
  id: string,
  patch: Partial<Pick<GardenPlant, 'lastWateredAt' | 'updatedAt'>>,
): Promise<GardenPlant> {
  const rowPatch: Partial<GardenPlantRow> = {
    updated_at: patch.updatedAt ?? todayIso(),
  };
  if ('lastWateredAt' in patch) {
    rowPatch.last_watered_at = patch.lastWateredAt ?? null;
  }

  const { data, error } = await supabase
    .from('garden_plants')
    .update(rowPatch)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return rowToPlant(data as GardenPlantRow);
}

export async function deleteGardenPlant(id: string): Promise<void> {
  const { data: existing } = await supabase
    .from('garden_plants')
    .select('photo_data_url')
    .eq('id', id)
    .maybeSingle();

  const { error } = await supabase.from('garden_plants').delete().eq('id', id);
  if (error) throw error;

  const photo = (existing as { photo_data_url?: string | null } | null)?.photo_data_url;
  await deleteStoredPhoto(photo);
}

export async function insertGardenJob(input: GardenJobInput): Promise<GardenJob> {
  const job: GardenJob = {
    id: input.id ?? createGardenId('job'),
    title: input.title.trim(),
    detail: input.detail?.trim() || undefined,
    dueAt: input.dueAt,
    createdAt: todayIso(),
  };

  const { data, error } = await supabase
    .from('garden_jobs')
    .insert(jobToRow(job))
    .select('*')
    .single();

  if (error) throw error;
  return rowToJob(data as GardenJobRow);
}

export async function completeGardenJob(id: string): Promise<GardenJob> {
  const { data, error } = await supabase
    .from('garden_jobs')
    .update({ completed_at: todayIso() })
    .eq('id', id)
    .is('completed_at', null)
    .select('*')
    .single();

  if (error) throw error;
  return rowToJob(data as GardenJobRow);
}

export async function deleteGardenJob(id: string): Promise<void> {
  const { error } = await supabase.from('garden_jobs').delete().eq('id', id);
  if (error) throw error;
}

export async function insertPlantCareEvent(
  input: PlantCareInput,
): Promise<{ event: PlantCareEvent; plant?: GardenPlant }> {
  const now = todayIso();
  const at = input.at?.trim() || now;
  const event: PlantCareEvent = {
    id: input.id ?? createGardenId('care'),
    plantId: input.plantId,
    kind: input.kind,
    at,
    action: input.action?.trim() || undefined,
    note: input.note?.trim() || undefined,
    createdAt: now,
  };

  const { data, error } = await supabase
    .from('garden_care_events')
    .insert(careEventToRow(event))
    .select('*')
    .single();

  if (error) throw error;

  let plant: GardenPlant | undefined;
  if (input.kind === 'water') {
    const { data: existing, error: fetchError } = await supabase
      .from('garden_plants')
      .select('*')
      .eq('id', input.plantId)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (existing) {
      const current = rowToPlant(existing as GardenPlantRow);
      const nextWatered =
        !current.lastWateredAt || at >= current.lastWateredAt ? at : current.lastWateredAt;
      plant = await patchGardenPlant(input.plantId, {
        lastWateredAt: nextWatered,
        updatedAt: now,
      });
    }
  } else {
    plant = await patchGardenPlant(input.plantId, { updatedAt: now });
  }

  return { event: rowToCareEvent(data as GardenCareEventRow), plant };
}

export async function deletePlantCareEvent(id: string): Promise<void> {
  const { error } = await supabase.from('garden_care_events').delete().eq('id', id);
  if (error) throw error;
}
