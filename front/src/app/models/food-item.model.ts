/** Backend enums (exactly as in Spring) */
export type FoodPriorityApi = 'WASTED' | 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
export type FoodUnit = 'KG' | 'G' | 'L' | 'ML' | 'PIECES';

export const FOOD_UNITS: FoodUnit[] = ['KG', 'G', 'L', 'ML', 'PIECES'];

export const UNIT_LABELS: Record<FoodUnit, string> = {
  KG: 'kg',
  G: 'g',
  L: 'L',
  ML: 'ml',
  PIECES: 'pcs',
};

/** UI priority (lowercase, used as CSS class names) */
export type Priority = 'wasted' | 'urgent' | 'high' | 'medium' | 'low';
export const PRIORITIES: Priority[] = ['wasted', 'urgent', 'high', 'medium', 'low'];

/** Shape exchanged with Spring Boot (mirrors the FoodItem entity) */
export interface FoodItemDto {
  id?: number;
  name: string;
  quantity: number;
  unit: FoodUnit;
  expirationDate: string; // yyyy-MM-dd
  priority?: FoodPriorityApi | null;
  user?: { id: number };
}

/** Model used by the UI */
export interface FoodItem {
  id: number;
  name: string;
  quantity: number;
  unit: FoodUnit;
  expirationDate: string;
  daysLeft: number;
  priority: Priority;
}

/** Values coming from the add/edit form */
export interface FoodForm {
  name: string;
  quantity: number;
  unit: FoodUnit;
  expirationDate: string;
}