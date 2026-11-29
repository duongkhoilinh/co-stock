import type { FoodItem, FoodPlace } from '../types/food';
import { todayIso } from './labels';

export const foodPlaceLabel: Record<FoodPlace, string> = {
  shelf: 'Kệ',
  fridge: 'Tủ lạnh',
  freezer: 'Tủ đông',
  pantry: 'Tủ khô',
  other: 'Khác',
};

export const foodPlaceOptions = (
  Object.entries(foodPlaceLabel) as [FoodPlace, string][]
).map(([value, label]) => ({ value, label }));

export const foodPlaceDescription: Record<FoodPlace, string> = {
  shelf: 'Gia vị, đồ khô để ngoài kệ.',
  fridge: 'Thực phẩm cần làm mát.',
  freezer: 'Đồ đông lạnh lâu ngày.',
  pantry: 'Thực phẩm khô trong tủ.',
  other: 'Chỗ khác trong nhà.',
};

export function createFoodId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `food-${crypto.randomUUID()}`;
  }
  return `food-${Date.now()}`;
}

export function addDaysIso(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysUntilExpiry(expiresAt: string, today = todayIso()): number {
  const a = new Date(`${today}T12:00:00`).getTime();
  const b = new Date(`${expiresAt}T12:00:00`).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export type FoodExpiryStatus = 'ok' | 'soon' | 'expired' | 'none';

export function foodExpiryStatus(
  expiresAt?: string,
  today = todayIso(),
  soonDays = 7,
): FoodExpiryStatus {
  if (!expiresAt?.trim()) return 'none';
  const days = daysUntilExpiry(expiresAt, today);
  if (days < 0) return 'expired';
  if (days <= soonDays) return 'soon';
  return 'ok';
}

export function foodExpiryLabel(expiresAt?: string, today = todayIso()): string {
  if (!expiresAt?.trim()) return 'Không hết hạn';
  const days = daysUntilExpiry(expiresAt, today);
  if (days < 0) return `Hết hạn ${Math.abs(days)} ngày`;
  if (days === 0) return 'Hết hạn hôm nay';
  if (days === 1) return 'Còn 1 ngày';
  if (days <= 7) return `Còn ${days} ngày`;
  return 'Còn hạn';
}

export function sortFoodItems(items: FoodItem[]): FoodItem[] {
  return items.slice().sort((a, b) => {
    const aExp = a.expiresAt?.trim() || '';
    const bExp = b.expiresAt?.trim() || '';
    if (aExp && bExp) {
      const byExpiry = aExp.localeCompare(bExp);
      if (byExpiry !== 0) return byExpiry;
    } else if (aExp && !bExp) {
      return -1;
    } else if (!aExp && bExp) {
      return 1;
    }
    return a.name.localeCompare(b.name, 'vi');
  });
}

export function defaultFoodItems(): FoodItem[] {
  const today = todayIso();
  return [
    {
      id: createFoodId(),
      name: 'Sữa tươi',
      purpose: 'Uống / pha cà phê',
      expiresAt: addDaysIso(today, 4),
      place: 'fridge',
      createdAt: today,
      updatedAt: today,
    },
    {
      id: createFoodId(),
      name: 'Thịt heo xay',
      purpose: 'Nấu canh, xào',
      expiresAt: addDaysIso(today, -1),
      place: 'freezer',
      note: 'Chia sẵn từng phần.',
      createdAt: today,
      updatedAt: today,
    },
    {
      id: createFoodId(),
      name: 'Nước mắm',
      purpose: 'Gia vị nêm',
      expiresAt: addDaysIso(today, 180),
      place: 'shelf',
      createdAt: today,
      updatedAt: today,
    },
    {
      id: createFoodId(),
      name: 'Gạo ST25',
      purpose: 'Nấu cơm hàng ngày',
      expiresAt: addDaysIso(today, 90),
      place: 'pantry',
      createdAt: today,
      updatedAt: today,
    },
  ];
}
