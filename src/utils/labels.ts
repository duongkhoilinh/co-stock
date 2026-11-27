import type { AvailabilityStatus, ItemCondition, LocationKind } from '../types/inventory';

export const locationKindLabel: Record<LocationKind, string> = {
  warehouse: 'Nhà kho',
  room: 'Trong nhà',
  garden: 'Làm vườn',
};

export const conditionLabel: Record<ItemCondition, string> = {
  good: 'Tốt',
  needs_care: 'Cần bảo trì',
  broken: 'Hỏng',
};

export const availabilityLabel: Record<AvailabilityStatus, string> = {
  available: 'Sẵn sàng',
  borrowed: 'Đang cho mượn',
};

export function conditionChipClass(condition: ItemCondition): string {
  switch (condition) {
    case 'good':
      return 'ql-chip ql-chip--ok';
    case 'needs_care':
      return 'ql-chip ql-chip--warn';
    case 'broken':
      return 'ql-chip ql-chip--danger';
  }
}

export function availabilityChipClass(status: AvailabilityStatus): string {
  return status === 'borrowed' ? 'ql-chip ql-chip--borrow' : 'ql-chip ql-chip--neutral';
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function createItemId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `item-${crypto.randomUUID()}`;
  }
  return `item-${Date.now()}`;
}
