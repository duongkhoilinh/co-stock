export type PlantKind = 'flower' | 'tree' | 'herb' | 'lawn' | 'other';

export type CareTaskKind = 'water' | 'fertilize' | 'prune' | 'mow' | 'other';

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
  createdAt: string;
  updatedAt: string;
}

export interface GardenNote {
  id: string;
  plantId?: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface MowSchedule {
  /** Days between mows */
  everyDays: number;
  lastMowedAt?: string;
  note?: string;
}

export interface GardenState {
  plants: GardenPlant[];
  notes: GardenNote[];
  mow: MowSchedule;
}

export type GardenPlantInput = Omit<GardenPlant, 'id' | 'createdAt' | 'updatedAt'> & {
  id?: string;
};

export type GardenNoteInput = Omit<GardenNote, 'id' | 'createdAt'> & {
  id?: string;
};
