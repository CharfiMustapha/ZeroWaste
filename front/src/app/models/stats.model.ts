export interface Hero {
  itemsToUseSoon: number;
  recipesFound: number;
  itemsCoveredByRecipes: number;
  wasteRate: number;
  saveRate: number;
  noWasteStreakDays: number;
}

export interface Overview {
  totalActive: number;
  urgent: number;
  high: number;
  medium: number;
  low: number;
  wasted: number;
  expiringIn48h: number;
  expiringIn7Days: number;
  expired: number;
}

export interface ExpiryBucket {
  date: string;
  count: number;
}

export interface AtRiskItem {
  id: number;
  name: string;
  quantity: number;
  unit: string;
  expirationDate: string;
  priority: string;
  daysLeft: number;
}

export interface WasteWeek {
  weekStart: string;
  count: number;
}

export interface TopIngredient {
  name: string;
  recipes: number;
}

export interface DashboardStats {
  hero: Hero;
  overview: Overview;
  expiryTimeline: ExpiryBucket[];
  atRiskItems: AtRiskItem[];
  wasteTrend: WasteWeek[];
  totalRecipes: number;
  topIngredients: TopIngredient[];
}