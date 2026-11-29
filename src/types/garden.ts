export type PlantKind = 'flower' | 'tree' | 'herb' | 'lawn' | 'other';

export type CareTaskKind = 'water' | 'fertilize' | 'prune' | 'job' | 'other';

/** Loại sự kiện chăm sóc ghi vào lịch sử từng cây/hoa */
export type PlantCareKind = 'water' | 'fertilize' | 'prune' | 'other';

export interface GardenPlant {
  id: string;
  name: string;
  kind: PlantKind;
  /** Spot in the yard, e.g. "Sân sau · Góc tường" */
  spot: string;
  /** Days between waterings */
  waterEveryDays: number;
  lastWateredAt?: string;
  careTip?: string;
  /** Public URL or local data URL preview */
  photoDataUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlantCareEvent {
  id: string;
  plantId: string;
  kind: PlantCareKind;
  /** Ngày thực hiện (YYYY-MM-DD) */
  at: string;
  /** Tên việc tự nhập khi kind = other */
  action?: string;
  note?: string;
  createdAt: string;
}

/** Công việc lịch vườn — sắp làm hoặc đã xong (lịch sử). */
export interface GardenJob {
  id: string;
  title: string;
  detail?: string;
  /** Ngày dự kiến làm (YYYY-MM-DD) */
  dueAt: string;
  createdAt: string;
  /** Có giá trị = đã hoàn thành, đưa vào lịch sử */
  completedAt?: string;
}

export interface GardenState {
  plants: GardenPlant[];
  jobs: GardenJob[];
  careEvents: PlantCareEvent[];
}

export type GardenPlantInput = Omit<GardenPlant, 'id' | 'createdAt' | 'updatedAt'> & {
  id?: string;
};

export type GardenJobInput = {
  id?: string;
  title: string;
  detail?: string;
  dueAt: string;
};

export type PlantCareInput = {
  id?: string;
  plantId: string;
  kind: PlantCareKind;
  at?: string;
  action?: string;
  note?: string;
};
