import type { CareTaskKind, GardenPlant, GardenState, MowSchedule, PlantKind } from '../types/garden';
import { todayIso } from './labels';

export const plantKindLabel: Record<PlantKind, string> = {
  flower: 'Hoa',
  tree: 'Cây',
  herb: 'Rau / thảo',
  lawn: 'Thảm cỏ',
  other: 'Khác',
};

export function createGardenId(prefix: string) {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}`;
}

export function addDaysIso(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso}T12:00:00`).getTime();
  const b = new Date(`${toIso}T12:00:00`).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function nextWaterDate(plant: GardenPlant): string | undefined {
  if (!plant.lastWateredAt) return todayIso();
  return addDaysIso(plant.lastWateredAt, plant.waterEveryDays);
}

export function isWaterDue(plant: GardenPlant, today = todayIso()): boolean {
  const next = nextWaterDate(plant);
  return Boolean(next && next <= today);
}

export function nextMowDate(mow: MowSchedule): string {
  if (!mow.lastMowedAt) return todayIso();
  return addDaysIso(mow.lastMowedAt, mow.everyDays);
}

export function isMowDue(mow: MowSchedule, today = todayIso()): boolean {
  return nextMowDate(mow) <= today;
}

export interface GardenTask {
  id: string;
  kind: CareTaskKind;
  title: string;
  subtitle: string;
  plantId?: string;
}

export function buildTodayTasks(state: GardenState, today = todayIso()): GardenTask[] {
  const tasks: GardenTask[] = [];

  if (isMowDue(state.mow, today)) {
    tasks.push({
      id: 'mow',
      kind: 'mow',
      title: 'Cắt cỏ',
      subtitle: state.mow.lastMowedAt
        ? `Đến hạn · lần trước ${state.mow.lastMowedAt}`
        : 'Chưa ghi lần cắt nào',
    });
  }

  for (const plant of state.plants) {
    if (isWaterDue(plant, today)) {
      tasks.push({
        id: `water-${plant.id}`,
        kind: 'water',
        title: `Tưới: ${plant.name}`,
        subtitle: plant.spot || plantKindLabel[plant.kind],
        plantId: plant.id,
      });
    }
  }

  return tasks;
}

export function defaultGardenState(): GardenState {
  const today = todayIso();
  return {
    mow: {
      everyDays: 10,
      lastMowedAt: addDaysIso(today, -12),
      note: 'Cắt cao khoảng 4–5cm, tránh cắt quá sát khi nắng gắt.',
    },
    plants: [
      {
        id: createGardenId('plant'),
        name: 'Hồng tỉ muội',
        kind: 'flower',
        spot: 'Sân sau · Bồn phải',
        waterEveryDays: 2,
        lastWateredAt: addDaysIso(today, -3),
        careTip: 'Tưới gốc, tránh ướt lá buổi tối. Bón NPK nhẹ mỗi 3–4 tuần.',
        createdAt: today,
        updatedAt: today,
      },
      {
        id: createGardenId('plant'),
        name: 'Mai vàng chậu',
        kind: 'tree',
        spot: 'Sân trước',
        waterEveryDays: 3,
        lastWateredAt: today,
        careTip: 'Giữ đất ẩm vừa, không úng. Tỉa cành vượt sau Tết.',
        createdAt: today,
        updatedAt: today,
      },
      {
        id: createGardenId('plant'),
        name: 'Húng quế',
        kind: 'herb',
        spot: 'Góc bếp ngoài trời',
        waterEveryDays: 1,
        lastWateredAt: addDaysIso(today, -1),
        careTip: 'Thích nắng sáng. Ngắt ngọn thường xuyên để ra lá mới.',
        createdAt: today,
        updatedAt: today,
      },
    ],
    notes: [
      {
        id: createGardenId('note'),
        title: 'Mùa mưa — chú ý úng',
        body: 'Sau mưa lớn, kiểm tra chậu hồng tỉ muội có đọng nước không. Xới mặt đất nhẹ nếu bị nén.',
        createdAt: addDaysIso(today, -2),
      },
      {
        id: createGardenId('note'),
        plantId: undefined,
        title: 'Lịch cắt cỏ cuối tuần',
        body: 'Cắt buổi sáng sớm, lưỡi máy sắc. Gom cỏ bỏ thùng compost góc sân.',
        createdAt: addDaysIso(today, -5),
      },
    ],
  };
}
