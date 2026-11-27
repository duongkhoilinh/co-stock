import { supabase } from './supabase';
import type {
  Category,
  CategoryInput,
  DeviceLocation,
  DeviceLocationInput,
} from '../types/catalog';
import type { LocationKind } from '../types/inventory';

type CategoryRow = {
  id: string;
  name: string;
  description: string | null;
  sort_order: number;
};

type LocationRow = {
  id: string;
  kind: LocationKind;
  label: string;
  description: string | null;
  sort_order: number;
};

function newId(prefix: string) {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}`;
}

function rowToCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    description: row.description?.trim() || '',
    sortOrder: row.sort_order ?? 0,
  };
}

function rowToLocation(row: LocationRow): DeviceLocation {
  return {
    id: row.id,
    kind: row.kind,
    label: row.label,
    description: row.description?.trim() || '',
    sortOrder: row.sort_order ?? 0,
  };
}

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('inventory_categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw error;
  return (data as CategoryRow[]).map(rowToCategory);
}

export async function insertCategory(input: CategoryInput): Promise<Category> {
  const row = {
    id: input.id ?? newId('cat'),
    name: input.name.trim(),
    description: input.description?.trim() || '',
    sort_order: input.sortOrder ?? 0,
  };
  const { data, error } = await supabase.from('inventory_categories').insert(row).select('*').single();
  if (error) throw error;
  return rowToCategory(data as CategoryRow);
}

export async function updateCategory(id: string, input: CategoryInput): Promise<Category> {
  const row = {
    name: input.name.trim(),
    description: input.description?.trim() || '',
    sort_order: input.sortOrder ?? 0,
  };
  const { data, error } = await supabase
    .from('inventory_categories')
    .update(row)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return rowToCategory(data as CategoryRow);
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase.from('inventory_categories').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchLocations(): Promise<DeviceLocation[]> {
  const { data, error } = await supabase
    .from('inventory_locations')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('label', { ascending: true });

  if (error) throw error;
  return (data as LocationRow[]).map(rowToLocation);
}

export async function insertLocation(input: DeviceLocationInput): Promise<DeviceLocation> {
  const row = {
    id: input.id ?? newId('loc'),
    kind: input.kind,
    label: input.label.trim(),
    description: input.description?.trim() || '',
    sort_order: input.sortOrder ?? 0,
  };
  const { data, error } = await supabase.from('inventory_locations').insert(row).select('*').single();
  if (error) throw error;
  return rowToLocation(data as LocationRow);
}

export async function updateLocation(id: string, input: DeviceLocationInput): Promise<DeviceLocation> {
  const row = {
    kind: input.kind,
    label: input.label.trim(),
    description: input.description?.trim() || '',
    sort_order: input.sortOrder ?? 0,
  };
  const { data, error } = await supabase
    .from('inventory_locations')
    .update(row)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return rowToLocation(data as LocationRow);
}

export async function deleteLocation(id: string): Promise<void> {
  const { error } = await supabase.from('inventory_locations').delete().eq('id', id);
  if (error) throw error;
}
