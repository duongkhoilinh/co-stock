import { supabase } from './supabase';
import type { FoodItem, FoodItemInput, FoodPlace } from '../types/food';
import { createFoodId, sortFoodItems } from '../utils/food';
import { todayIso } from '../utils/labels';

type FoodItemRow = {
  id: string;
  name: string;
  purpose: string | null;
  expires_at: string | null;
  place: FoodPlace;
  note: string | null;
  created_at: string;
  updated_at: string;
};

function rowToItem(row: FoodItemRow): FoodItem {
  return {
    id: row.id,
    name: row.name,
    purpose: row.purpose?.trim() || undefined,
    expiresAt: row.expires_at?.trim() || undefined,
    place: row.place,
    note: row.note?.trim() || undefined,
    createdAt: row.created_at || todayIso(),
    updatedAt: row.updated_at || todayIso(),
  };
}

function itemToRow(item: FoodItem): FoodItemRow {
  return {
    id: item.id,
    name: item.name,
    purpose: item.purpose ?? null,
    expires_at: item.expiresAt?.trim() || null,
    place: item.place,
    note: item.note ?? null,
    created_at: item.createdAt,
    updated_at: item.updatedAt,
  };
}

export async function fetchFoodItems(): Promise<FoodItem[]> {
  const { data, error } = await supabase
    .from('food_items')
    .select('*')
    .order('expires_at', { ascending: true });

  if (error) throw error;
  return sortFoodItems((data as FoodItemRow[]).map(rowToItem));
}

export async function insertFoodItem(input: FoodItemInput): Promise<FoodItem> {
  const now = todayIso();
  const item: FoodItem = {
    id: input.id ?? createFoodId(),
    name: input.name.trim(),
    purpose: input.purpose?.trim() || undefined,
    expiresAt: input.expiresAt?.trim() || undefined,
    place: input.place,
    note: input.note?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };

  const { data, error } = await supabase
    .from('food_items')
    .insert(itemToRow(item))
    .select('*')
    .single();

  if (error) throw error;
  return rowToItem(data as FoodItemRow);
}

export async function updateFoodItem(id: string, input: FoodItemInput): Promise<FoodItem> {
  const now = todayIso();
  const { data: existing, error: fetchError } = await supabase
    .from('food_items')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) throw fetchError;
  if (!existing) throw new Error('Không tìm thấy thực phẩm để cập nhật.');

  const prev = rowToItem(existing as FoodItemRow);
  const next: FoodItem = {
    ...prev,
    name: input.name.trim(),
    purpose: input.purpose?.trim() || undefined,
    expiresAt: input.expiresAt?.trim() || undefined,
    place: input.place,
    note: input.note?.trim() || undefined,
    updatedAt: now,
  };

  const { data, error } = await supabase
    .from('food_items')
    .update(itemToRow(next))
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return rowToItem(data as FoodItemRow);
}

export async function deleteFoodItem(id: string): Promise<void> {
  const { error } = await supabase.from('food_items').delete().eq('id', id);
  if (error) throw error;
}
