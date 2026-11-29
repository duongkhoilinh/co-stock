/** Vị trí lưu thực phẩm */
export type FoodPlace = 'shelf' | 'fridge' | 'freezer' | 'pantry' | 'other';

export interface FoodItem {
  id: string;
  name: string;
  /** Công dụng / dùng để làm gì (tuỳ chọn) */
  purpose?: string;
  /** Hạn sử dụng YYYY-MM-DD; thiếu = không hết hạn */
  expiresAt?: string;
  place: FoodPlace;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export type FoodItemInput = Omit<FoodItem, 'id' | 'createdAt' | 'updatedAt'> & {
  id?: string;
};
