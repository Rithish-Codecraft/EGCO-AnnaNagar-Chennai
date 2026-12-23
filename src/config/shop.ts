import type { FloorTable, MenuCategory, MenuItem, ShopSettings } from '../types';
import { PRINTED_CATEGORIES, PRINTED_MENU_ITEMS } from './printedMenu';

export const STAFF_AUTH_PAUSED = true;

export const SHOP_CONFIG: ShopSettings = {
  id: 'egco-anna-nagar-east',
  shopName: 'EGCO — Anna Nagar East',
  shortMark: 'EGCO',
  tagline: 'Eggs & Specialty Coffee · All-Day Cafe & Continental Kitchen',
  address: 'No. 18/81, F Block, 2nd Main Road, Anna Nagar East, Chennai – 600102',
  phone: '+91 44 4800 2026',
  timezone: 'Asia/Kolkata',
  openTime: '07:30',
  closeTime: '23:30',
  currencySymbol: '₹',
  loyaltyThreshold: 600,
  loyaltyProgramName: 'EGCO Club',
  staffAuthPaused: STAFF_AUTH_PAUSED,
};

export const MENU_TIME_WINDOWS = {
  breakfast: { label: 'Breakfast', range: 'Before 12 PM' },
  lunch_dinner: { label: 'Mains', range: 'After 12 PM' },
  all_day: { label: 'All Day', range: '07:30 – 23:30' },
} as const;

export const DEFAULT_TABLES: FloorTable[] = [
  // Indoor 8m × 5m (6 tables, 4-seat square 0.90m × 0.90m, numbered 1–6)
  { code: '1', label: '1', capacity: 4, zone: 'indoor', x: 1.5, y: 4.5, width: 0.9, depth: 0.9, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 1 },
  { code: '2', label: '2', capacity: 4, zone: 'indoor', x: 3.25, y: 4.5, width: 0.9, depth: 0.9, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 2 },
  { code: '3', label: '3', capacity: 4, zone: 'indoor', x: 5.0, y: 4.5, width: 0.9, depth: 0.9, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 3 },
  { code: '4', label: '4', capacity: 4, zone: 'indoor', x: 7.0, y: 4.5, width: 0.9, depth: 0.9, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 4 },
  { code: '5', label: '5', capacity: 4, zone: 'indoor', x: 1.5, y: 6.0, width: 0.9, depth: 0.9, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 5 },
  { code: '6', label: '6', capacity: 4, zone: 'indoor', x: 3.25, y: 6.0, width: 0.9, depth: 0.9, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 6 },
  // Outdoor 8m × 3m (5 tables, 4-seat square 0.90m × 0.90m, numbered 7–11)
  { code: '7', label: '7', capacity: 4, zone: 'courtyard', x: 1.25, y: 1.5, width: 0.9, depth: 0.9, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 7 },
  { code: '8', label: '8', capacity: 4, zone: 'courtyard', x: 2.75, y: 1.5, width: 0.9, depth: 0.9, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 8 },
  { code: '9', label: '9', capacity: 4, zone: 'courtyard', x: 4.25, y: 1.5, width: 0.9, depth: 0.9, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 9 },
  { code: '10', label: '10', capacity: 4, zone: 'courtyard', x: 5.5, y: 1.5, width: 0.9, depth: 0.9, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 10 },
  { code: '11', label: '11', capacity: 4, zone: 'courtyard', x: 6.95, y: 1.5, width: 0.9, depth: 0.9, rotation: 0, shape: 'rect', aligned_wall: 'B-C', is_locked: false, sort_order: 11 },
];

export const DEFAULT_CATEGORIES: MenuCategory[] = PRINTED_CATEGORIES;
export const DEFAULT_MENU_ITEMS: MenuItem[] = PRINTED_MENU_ITEMS;
