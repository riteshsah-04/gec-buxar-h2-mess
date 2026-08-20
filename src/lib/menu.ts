import type { Meal } from './types';

export interface DayMenu {
  day: string;
  breakfast: string;
  lunch: string;
  snack: string;
  dinner: string;
}

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export const MEALS: { key: Meal; label: string; time: string }[] = [
  { key: 'breakfast', label: 'Breakfast', time: '8:00 – 9:30 AM' },
  { key: 'lunch', label: 'Lunch', time: '12:30 – 2:00 PM' },
  { key: 'snack', label: 'Snack', time: '5:30 – 6:00 PM' },
  { key: 'dinner', label: 'Dinner', time: '8:00 – 9:30 PM' },
];

export const WEEKLY_MENU: DayMenu[] = [
  {
    day: 'Monday',
    breakfast: '3 Banana + Bread (2pcs) Jam / Non-Veg: 2 Boiled Egg, 1 Banana',
    lunch: 'Roti + Chawal + Rajma + Aloo Bhujia + Chips + Salad',
    snack: 'Haldiram Roasted Peanut (₹10)',
    dinner: 'Roti + Rice + Aloo Soyabean + Tadka + Halwa',
  },
  {
    day: 'Tuesday',
    breakfast: 'Idli (4pcs) + Shambhar + Badam Chutney',
    lunch: 'Roti + Chawal + Dal + Kofta (4pcs) + Dahi + Salad',
    snack: 'Maggi + Tea',
    dinner: 'Roti + Pulaw + Daal Tabka + Chhola + Sewai/Kheer',
  },
  {
    day: 'Wednesday',
    breakfast: 'Puri (5) + Chana Sabji + 2 pcs Jalebi',
    lunch: 'Rice + Roti + Besan ka Sabji + Salad + Chips',
    snack: 'Misti Dahi / Paper Boat / Amul Lassi',
    dinner: 'Chicken Biryani (3pcs) / Veg Biryani + Onion + Raita + Nimbu',
  },
  {
    day: 'Thursday',
    breakfast: 'Besan Chila (3pcs) + Sauce',
    lunch: 'Roti + Chawal + Curry Pakora + Aloo Bhujia + Salad',
    snack: 'Bhujiya + Biscuit',
    dinner: 'Rice + Roti + Daal + Sabji Seasonal + Gulab Jamun',
  },
  {
    day: 'Friday',
    breakfast: 'Chhola Bhatura (2pcs) + Onion + Pickle',
    lunch: 'Roti + Rice + Dal + Aloo Soyabean + Salad + Chips',
    snack: 'Noodles + Manchuriyan (2pcs)',
    dinner: 'Rice + Roti + Egg (Curry) / Mushroom + Salad + (Nimbu)',
  },
  {
    day: 'Saturday',
    breakfast: 'Aaloo Pratha (2pcs) + Dahi + Tomato Chatni',
    lunch: 'Roti + Chawal + Dal + Chokha + Chips + Dahi',
    snack: 'Haldiram Roasted Chana (₹10)',
    dinner: 'Rice + Roti + Daal + Bhujiya + Salad + Chips',
  },
  {
    day: 'Sunday',
    breakfast: 'Dosa (2) + Sambhar + Badam Chatni',
    lunch: 'Roti + Rice + Dal Tadka + Chana Sabji + Chips',
    snack: 'Samosa + Chatni + Tea',
    dinner: 'Roti + Rice + Chicken Curry (3pcs) / Sahi Paneer + Salad + Nimbu',
  },
];

export function getMenuForDay(day: string): DayMenu | undefined {
  return WEEKLY_MENU.find((d) => d.day === day);
}

export function getTodayName(): string {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  return today;
}
