import type { LocationKind } from './inventory';

export interface Category {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
}

export type CategoryInput = Omit<Category, 'id' | 'sortOrder'> & {
  id?: string;
  sortOrder?: number;
};

export interface DeviceLocation {
  id: string;
  kind: LocationKind;
  label: string;
  description: string;
  sortOrder: number;
}

export type DeviceLocationInput = Omit<DeviceLocation, 'id' | 'sortOrder'> & {
  id?: string;
  sortOrder?: number;
};
