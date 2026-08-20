export type Meal = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export interface Student {
  id: string;
  hostel_id: string;
  room_number: string;
  name: string;
}

export interface AdminInfo {
  id: string;
  username: string;
  role: 'manager' | 'warden';
}

export interface Review {
  id: string;
  student_id: string;
  meal_date: string;
  day_of_week: string;
  meal: Meal;
  taste: number;
  quantity: number;
  hygiene: number;
  timing: number;
  comment: string;
  is_urgent: boolean;
  created_at: string;
  student_name?: string;
  review_replies?: ReviewReply[];
}

export interface ReviewReply {
  id: string;
  body: string;
  created_at: string;
}

export interface AnalyticsTotals {
  count: number;
  urgentCount: number;
  taste: number;
  quantity: number;
  hygiene: number;
  timing: number;
}

export interface CategoryAverages {
  taste: number;
  quantity: number;
  hygiene: number;
  timing: number;
  count: number;
}

export interface AnalyticsResponse {
  totals: AnalyticsTotals;
  byMeal: Record<string, CategoryAverages>;
  byDay: Record<string, CategoryAverages>;
  daily: Record<string, CategoryAverages>;
}
