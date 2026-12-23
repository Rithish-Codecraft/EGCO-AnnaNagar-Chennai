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
  { code: 'T01', label: 'T01', capacity: 2, zone: 'indoor', x: 2.6, y: 1.35, width: 1.0, depth: 1.0, rotation: 0, shape: 'round', aligned_wall: 'A-B', is_locked: false, sort_order: 1 },
  { code: 'T02', label: 'T02', capacity: 2, zone: 'indoor', x: 4.45, y: 1.35, width: 1.0, depth: 1.0, rotation: 0, shape: 'round', aligned_wall: 'A-B', is_locked: false, sort_order: 2 },
  { code: 'T03', label: 'T03', capacity: 4, zone: 'indoor', x: 6.8, y: 1.4, width: 1.5, depth: 1.0, rotation: 0, shape: 'rect', aligned_wall: 'A-B', is_locked: false, sort_order: 3 },
  { code: 'T04', label: 'T04', capacity: 4, zone: 'indoor', x: 9.1, y: 1.4, width: 1.5, depth: 1.0, rotation: 0, shape: 'rect', aligned_wall: 'A-B', is_locked: false, sort_order: 4 },
  { code: 'T05', label: 'T05', capacity: 6, zone: 'indoor', x: 12.1, y: 1.55, width: 2.2, depth: 1.15, rotation: 0, shape: 'rect', aligned_wall: 'A-B', is_locked: false, sort_order: 5 },
  { code: 'T06', label: 'T06', capacity: 4, zone: 'indoor', x: 3.55, y: 3.65, width: 1.5, depth: 1.0, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 6 },
  { code: 'T07', label: 'T07', capacity: 4, zone: 'indoor', x: 6.2, y: 3.65, width: 1.5, depth: 1.0, rotation: 0, shape: 'rect', aligned_wall: null, is_locked: false, sort_order: 7 },
  { code: 'T08', label: 'T08', capacity: 2, zone: 'indoor', x: 8.85, y: 3.65, width: 1.05, depth: 1.05, rotation: 0, shape: 'round', aligned_wall: null, is_locked: false, sort_order: 8 },
  { code: 'T09', label: 'T09', capacity: 8, zone: 'courtyard', x: 12.35, y: 4.15, width: 2.4, depth: 1.25, rotation: 90, shape: 'rect', aligned_wall: 'B-C', is_locked: false, sort_order: 9 },
  { code: 'T10', label: 'T10', capacity: 4, zone: 'indoor', x: 3.1, y: 6.05, width: 1.5, depth: 1.0, rotation: 7.59, shape: 'rect', aligned_wall: 'D-C', is_locked: false, sort_order: 10 },
  { code: 'T11', label: 'T11', capacity: 2, zone: 'indoor', x: 5.25, y: 6.35, width: 1.0, depth: 1.0, rotation: 0, shape: 'round', aligned_wall: null, is_locked: false, sort_order: 11 },
  { code: 'T12', label: 'T12', capacity: 4, zone: 'courtyard', x: 9.95, y: 6.8, width: 1.5, depth: 1.0, rotation: 7.59, shape: 'rect', aligned_wall: 'D-C', is_locked: false, sort_order: 12 },
  { code: 'T13', label: 'T13', capacity: 6, zone: 'courtyard', x: 12.4, y: 7.2, width: 2.1, depth: 1.1, rotation: 7.59, shape: 'rect', aligned_wall: 'D-C', is_locked: false, sort_order: 13 },
  { code: 'T14', label: 'T14', capacity: 2, zone: 'courtyard', x: 9.95, y: 4.45, width: 1.05, depth: 1.05, rotation: 0, shape: 'round', aligned_wall: null, is_locked: false, sort_order: 14 },
];

export const DEFAULT_CATEGORIES: MenuCategory[] = PRINTED_CATEGORIES;
export const DEFAULT_MENU_ITEMS: MenuItem[] = PRINTED_MENU_ITEMS;
