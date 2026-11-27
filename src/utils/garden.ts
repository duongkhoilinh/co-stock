import type {
  CareTaskKind,
  GardenJob,
  GardenPlant,
  GardenState,
  PlantCareEvent,
  PlantCareKind,
  PlantKind,
} from '../types/garden';
import { todayIso } from './labels';

export const plantKindLabel: Record<PlantKind, string> = {
  flower: 'Hoa',
  tree: 'Cây',
  herb: 'Rau / thảo',
  lawn: 'Thảm cỏ',
  other: 'Khác',
};

export const plantCareKindLabel: Record<PlantCareKind, string> = {
  water: 'Tưới nước',
  fertilize: 'Bón phân',
  prune: 'Tỉa cành',
  other: 'Chăm sóc khác',
};

export const plantKindOptions = (
  Object.entries(plantKindLabel) as [PlantKind, string][]
).map(([value, label]) => ({ value, label }));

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

export function isJobOpen(job: GardenJob): boolean {
  return !job.completedAt;
}

export function isJobDue(job: GardenJob, today = todayIso()): boolean {
  return isJobOpen(job) && job.dueAt <= today;
}

export function openJobs(jobs: GardenJob[]): GardenJob[] {
  return jobs
    .filter(isJobOpen)
    .slice()
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt) || a.createdAt.localeCompare(b.createdAt));
}

export function historyJobs(jobs: GardenJob[]): GardenJob[] {
  return jobs
    .filter((job) => Boolean(job.completedAt))
    .slice()
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));
}

export function plantCareHistory(
  events: PlantCareEvent[],
  plantId: string,
): PlantCareEvent[] {
  return events
    .filter((event) => event.plantId === plantId)
    .slice()
    .sort((a, b) => b.at.localeCompare(a.at) || b.createdAt.localeCompare(a.createdAt));
}

export interface GardenTask {
  id: string;
  kind: CareTaskKind;
  title: string;
  subtitle: string;
  plantId?: string;
  jobId?: string;
}

export function buildTodayTasks(state: GardenState, today = todayIso()): GardenTask[] {
  const tasks: GardenTask[] = [];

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

  for (const job of openJobs(state.jobs)) {
    if (!isJobDue(job, today)) continue;
    tasks.push({
      id: `job-${job.id}`,
      kind: 'job',
      title: job.title,
      subtitle: job.dueAt < today ? `Quá hạn · ${job.dueAt}` : 'Đến hạn hôm nay',
      jobId: job.id,
    });
  }

  return tasks;
}

export function defaultGardenState(): GardenState {
  const today = todayIso();
  const roseId = createGardenId('plant');
  const maiId = createGardenId('plant');
  const basilId = createGardenId('plant');

  return {
    plants: [
      {
        id: roseId,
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
        id: maiId,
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
        id: basilId,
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
    jobs: [
      {
        id: createGardenId('job'),
        title: 'Cắt cỏ sân sau',
        detail: 'Cắt buổi sáng sớm, lưỡi máy sắc. Gom cỏ bỏ thùng compost.',
        dueAt: addDaysIso(today, 2),
        createdAt: today,
      },
      {
        id: createGardenId('job'),
        title: 'Bón phân hồng tỉ muội',
        detail: 'NPK nhẹ, tưới đẫm sau khi bón.',
        dueAt: addDaysIso(today, 5),
        createdAt: today,
      },
      {
        id: createGardenId('job'),
        title: 'Tỉa cành mai vàng',
        detail: 'Bỏ cành vượt, giữ dáng cân.',
        dueAt: addDaysIso(today, -3),
        createdAt: addDaysIso(today, -10),
        completedAt: addDaysIso(today, -2),
      },
    ],
    careEvents: [
      {
        id: createGardenId('care'),
        plantId: roseId,
        kind: 'other',
        action: 'Bắt sâu',
        at: today,
        createdAt: today,
      },
      {
        id: createGardenId('care'),
        plantId: roseId,
        kind: 'water',
        at: today,
        createdAt: today,
      },
      {
        id: createGardenId('care'),
        plantId: roseId,
        kind: 'prune',
        at: today,
        createdAt: today,
      },
      {
        id: createGardenId('care'),
        plantId: roseId,
        kind: 'fertilize',
        at: today,
        note: 'NPK nhẹ.',
        createdAt: today,
      },
      {
        id: createGardenId('care'),
        plantId: roseId,
        kind: 'water',
        at: addDaysIso(today, -1),
        createdAt: addDaysIso(today, -1),
      },
      {
        id: createGardenId('care'),
        plantId: roseId,
        kind: 'other',
        action: 'Xới đất mặt',
        at: addDaysIso(today, -1),
        note: 'Sau mưa đất bị nén.',
        createdAt: addDaysIso(today, -1),
      },
      {
        id: createGardenId('care'),
        plantId: roseId,
        kind: 'fertilize',
        at: addDaysIso(today, -5),
        note: 'Bón hữu cơ quanh gốc.',
        createdAt: addDaysIso(today, -5),
      },
      {
        id: createGardenId('care'),
        plantId: roseId,
        kind: 'prune',
        at: addDaysIso(today, -5),
        note: 'Cắt cành già, lá vàng.',
        createdAt: addDaysIso(today, -5),
      },
      {
        id: createGardenId('care'),
        plantId: maiId,
        kind: 'water',
        at: today,
        createdAt: today,
      },
      {
        id: createGardenId('care'),
        plantId: maiId,
        kind: 'prune',
        at: addDaysIso(today, -1),
        note: 'Bỏ cành vượt.',
        createdAt: addDaysIso(today, -1),
      },
      {
        id: createGardenId('care'),
        plantId: basilId,
        kind: 'water',
        at: addDaysIso(today, -1),
        createdAt: addDaysIso(today, -1),
      },
      {
        id: createGardenId('care'),
        plantId: basilId,
        kind: 'other',
        action: 'Ngắt ngọn',
        at: addDaysIso(today, -5),
        createdAt: addDaysIso(today, -5),
      },
    ],
  };
}
