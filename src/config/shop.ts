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
  // Indoor 5m × 8m (x ∈ [0, 5], clear of Back Door, Main Entrance, Kitchen Entrance & Triangular Counter)
  { code: 'T01', label: 'T01', capacity: 2, zone: 'indoor', x: 0.95, y: 1.15, width: 0.75, depth: 0.75, rotation: 0, shape: 'round', aligned_wall: 'A-D', is_locked: false, sort_order: 1 },
  { code: 'T02', label: 'T02', capacity: 4, zone: 'indoor', x: 1.05, y: 2.65, width: 1.1, depth: 0.75, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 2 },
  { code: 'T03', label: 'T03', capacity: 2, zone: 'indoor', x: 2.45, y: 2.0, width: 0.75, depth: 0.75, rotation: 0, shape: 'round', aligned_wall: null, is_locked: false, sort_order: 3 },
  { code: 'T04', label: 'T04', capacity: 4, zone: 'indoor', x: 4.05, y: 1.15, width: 1.1, depth: 0.75, rotation: 0, shape: 'rect', aligned_wall: 'A-B', is_locked: false, sort_order: 4 },
  { code: 'T05', label: 'T05', capacity: 4, zone: 'indoor', x: 4.05, y: 2.65, width: 1.1, depth: 0.75, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 5 },
  { code: 'T06', label: 'T06', capacity: 2, zone: 'indoor', x: 2.55, y: 4.65, width: 0.75, depth: 0.75, rotation: 0, shape: 'round', aligned_wall: null, is_locked: false, sort_order: 6 },
  { code: 'T07', label: 'T07', capacity: 6, zone: 'indoor', x: 4.2, y: 5.15, width: 1.5, depth: 0.8, rotation: 90, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 7 },
  { code: 'T08', label: 'T08', capacity: 4, zone: 'indoor', x: 3.95, y: 6.95, width: 1.1, depth: 0.75, rotation: 0, shape: 'rect', aligned_wall: 'D-C', is_locked: false, sort_order: 8 },
  // Outdoor 3m × 8m (x ∈ [5, 8])
  { code: 'T09', label: 'T09', capacity: 2, zone: 'courtyard', x: 6.5, y: 1.15, width: 0.75, depth: 0.75, rotation: 0, shape: 'round', aligned_wall: null, is_locked: false, sort_order: 9 },
  { code: 'T10', label: 'T10', capacity: 4, zone: 'courtyard', x: 6.5, y: 2.85, width: 1.15, depth: 0.75, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 10 },
  { code: 'T11', label: 'T11', capacity: 6, zone: 'courtyard', x: 6.65, y: 5.0, width: 1.55, depth: 0.8, rotation: 90, shape: 'rect', aligned_wall: 'B-C', is_locked: false, sort_order: 11 },
  { code: 'T12', label: 'T12', capacity: 4, zone: 'courtyard', x: 6.5, y: 6.95, width: 1.15, depth: 0.75, rotation: 0, shape: 'rect', aligned_wall: 'D-C', is_locked: false, sort_order: 12 },
];

export const DEFAULT_CATEGORIES: MenuCategory[] = PRINTED_CATEGORIES;
export const DEFAULT_MENU_ITEMS: MenuItem[] = PRINTED_MENU_ITEMS;
