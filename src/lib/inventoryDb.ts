import { supabase } from './supabase';
import type {
  AvailabilityStatus,
  InventoryItem,
  InventoryItemInput,
  ItemCondition,
  LocationKind,
} from '../types/inventory';
import { createItemId, todayIso } from '../utils/labels';

export type InventoryItemRow = {
  id: string;
  name: string;
  category: string;
  location_kind: LocationKind;
  location_label: string;
  quantity: number;
  unit: string;
  condition: ItemCondition;
  availability: AvailabilityStatus;
  borrowed_by: string | null;
  borrowed_at: string | null;
  notes: string | null;
  tags: string[] | null;
  photo_data_url: string | null;
  updated_at: string;
};

export function rowToItem(row: InventoryItemRow): InventoryItem {
  const availability: AvailabilityStatus =
    row.availability === 'borrowed' || row.borrowed_by ? 'borrowed' : 'available';

  return {
    id: row.id,
    name: row.name,
    category: row.category || 'Chung',
    locationKind: row.location_kind,
    locationLabel: row.location_label || '',
    quantity: Number(row.quantity) > 0 ? Number(row.quantity) : 1,
    unit: row.unit?.trim() || 'cái',
    condition: row.condition,
    availability,
    borrowedBy: availability === 'borrowed' ? row.borrowed_by?.trim() || 'Không rõ' : undefined,
    borrowedAt: availability === 'borrowed' ? row.borrowed_at || todayIso() : undefined,
    notes: row.notes?.trim() || undefined,
    tags: Array.isArray(row.tags) ? row.tags.filter(Boolean) : [],
    photoDataUrl:
      typeof row.photo_data_url === 'string' && row.photo_data_url.startsWith('data:image')
        ? row.photo_data_url
        : undefined,
    updatedAt: row.updated_at || todayIso(),
  };
}

export function itemToRow(item: InventoryItem): InventoryItemRow {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    location_kind: item.locationKind,
    location_label: item.locationLabel,
    quantity: item.quantity,
    unit: item.unit,
    condition: item.condition,
    availability: item.availability,
    borrowed_by: item.availability === 'borrowed' ? item.borrowedBy ?? null : null,
    borrowed_at: item.availability === 'borrowed' ? item.borrowedAt ?? null : null,
    notes: item.notes ?? null,
    tags: item.tags,
    photo_data_url: item.photoDataUrl ?? null,
    updated_at: item.updatedAt,
  };
}

function normalizeInput(
  input: InventoryItemInput,
  id: string,
  updatedAt: string,
): InventoryItem {
  const availability: AvailabilityStatus =
    input.availability === 'borrowed' || input.borrowedBy ? 'borrowed' : 'available';

  return {
    id,
    name: input.name,
    category: input.category ?? 'Chung',
    locationKind: input.locationKind ?? 'warehouse',
    locationLabel: input.locationLabel ?? '',
    quantity: Number(input.quantity) > 0 ? Number(input.quantity) : 1,
    unit: input.unit?.trim() || 'cái',
    condition: input.condition ?? 'good',
    availability,
    borrowedBy: availability === 'borrowed' ? input.borrowedBy?.trim() || 'Không rõ' : undefined,
    borrowedAt: availability === 'borrowed' ? input.borrowedAt || todayIso() : undefined,
    notes: input.notes?.trim() || undefined,
    tags: Array.isArray(input.tags) ? input.tags.filter(Boolean) : [],
    photoDataUrl:
      typeof input.photoDataUrl === 'string' && input.photoDataUrl.startsWith('data:image')
        ? input.photoDataUrl
        : undefined,
    updatedAt,
  };
}

export async function fetchInventoryItems(): Promise<InventoryItem[]> {
  const { data, error } = await supabase
    .from('inventory_items')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return (data as InventoryItemRow[]).map(rowToItem);
}

export async function insertInventoryItem(input: InventoryItemInput): Promise<InventoryItem> {
  const item = normalizeInput(input, createItemId(), todayIso());
  const { data, error } = await supabase
    .from('inventory_items')
    .insert(itemToRow(item))
    .select('*')
    .single();

  if (error) throw error;
  return rowToItem(data as InventoryItemRow);
}

export async function updateInventoryItem(
  id: string,
  input: InventoryItemInput,
): Promise<InventoryItem> {
  const item = normalizeInput(input, id, todayIso());
  const { data, error } = await supabase
    .from('inventory_items')
    .update(itemToRow(item))
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return rowToItem(data as InventoryItemRow);
}

export async function deleteInventoryItem(id: string): Promise<boolean> {
  const { error } = await supabase.from('inventory_items').delete().eq('id', id);
  if (error) throw error;
  return true;
}

export async function patchBorrowStatus(
  id: string,
  availability: AvailabilityStatus,
  borrowedBy?: string,
): Promise<InventoryItem> {
  const patch =
    availability === 'borrowed'
      ? {
          availability: 'borrowed' as const,
          borrowed_by: borrowedBy?.trim() || 'Không rõ',
          borrowed_at: todayIso(),
          updated_at: todayIso(),
        }
      : {
          availability: 'available' as const,
          borrowed_by: null,
          borrowed_at: null,
          updated_at: todayIso(),
        };

  const { data, error } = await supabase
    .from('inventory_items')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return rowToItem(data as InventoryItemRow);
}
