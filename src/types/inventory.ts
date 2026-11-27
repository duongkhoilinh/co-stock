export type LocationKind = 'warehouse' | 'room' | 'garden';

export type ItemCondition = 'good' | 'needs_care' | 'broken';

/** Tình trạng sở hữu / sử dụng — tách khỏi tình trạng vật lý (condition). */
export type AvailabilityStatus = 'available' | 'borrowed';

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  locationKind: LocationKind;
  locationLabel: string;
  quantity: number;
  unit: string;
  condition: ItemCondition;
  availability: AvailabilityStatus;
  borrowedBy?: string;
  borrowedAt?: string;
  notes?: string;
  /** Local data-URL (form preview) or remote Supabase Storage URL after save. */
  photoDataUrl?: string;
  updatedAt: string;
}

export type InventoryItemInput = Omit<InventoryItem, 'id' | 'updatedAt'> & {
  id?: string;
};

export interface LocationSummary {
  id: string;
  kind: LocationKind;
  label: string;
  itemCount: number;
  description: string;
}
