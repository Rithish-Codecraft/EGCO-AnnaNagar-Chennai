export type DietaryType = 'veg' | 'egg' | 'non-veg';
export type SourceBrand = 'Egg & Kitchen' | 'Coffee Bar';
export type TimeWindow = 'all_day' | 'breakfast' | 'lunch_dinner';
export type OrderStatus = 'received' | 'in_kitchen' | 'delivered';
export type TableShape = 'rect' | 'round';
export type TableZone = 'indoor' | 'courtyard';
export type ReportWindow = 'today' | 'yesterday' | 'last_7_days';

export type ColumnSortMode =
  | 'last_order'
  | 'first_order'
  | 'big_order'
  | 'small_order'
  | 'most_items'
  | 'table_no';

export interface ShopSettings {
  id: string;
  shopName: string;
  shortMark: string;
  tagline: string;
  address: string;
  phone: string;
  timezone: string;
  openTime: string;
  closeTime: string;
  currencySymbol: string;
  loyaltyThreshold: number;
  loyaltyProgramName: string;
  staffAuthPaused: boolean;
}

export interface MenuAddon {
  id: string;
  name: string;
  price: number;
}

export interface MenuCategory {
  id: string;
  slug: string;
  code: string;
  name: string;
  source_brand: SourceBrand;
  description: string;
  image_path?: string | null;
  sort_order: number;
}

export interface MenuItem {
  id: string;
  slug: string;
  category_id: string;
  source_brand: SourceBrand;
  name: string;
  short_tag?: string | null;
  description: string;
  price: number;
  dietary: DietaryType;
  time_window: TimeWindow;
  is_signature: boolean;
  is_combo: boolean;
  is_beverage: boolean;
  in_stock: boolean;
  image_path: string;
  addons: MenuAddon[];
  sort_order: number;
}

export interface CartItem {
  cartKey: string;
  item: MenuItem;
  categoryName: string;
  quantity: number;
  selectedAddons: MenuAddon[];
  notes: string;
}

export interface FloorTable {
  id?: string;
  code: string;
  label: string;
  capacity: number;
  zone: TableZone;
  x: number;
  y: number;
  width: number;
  depth: number;
  rotation: number;
  shape: TableShape;
  aligned_wall?: string | null;
  is_locked: boolean;
  sort_order: number;
}

export interface TableSession {
  id: string;
  table_code: string;
  guest_count: number;
  guest_name?: string | null;
  guest_phone?: string | null;
  status: 'active' | 'vacated';
  seated_at: string;
  vacated_at?: string | null;
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  menu_item_id: string | null;
  item_name: string;
  source_brand: SourceBrand;
  category_name: string;
  dietary: DietaryType;
  unit_price: number;
  quantity: number;
  addons: MenuAddon[];
  line_total: number;
  notes?: string | null;
}

export interface Order {
  id: string;
  order_number: string;
  session_id?: string | null;
  table_code: string;
  guest_count: number;
  guest_name?: string | null;
  guest_phone?: string | null;
  notes?: string | null;
  status: OrderStatus;
  subtotal: number;
  total: number;
  loyalty_unlocked: boolean;
  created_at: string;
  updated_at: string;
  delivered_at?: string | null;
  deleted_at?: string | null;
  items: OrderItem[];
}

export interface CustomerTableState {
  table_code: string;
  session: TableSession | null;
  orders: Order[];
  running_bill: number;
}

export interface LoyaltyMember {
  id: string;
  phone: string;
  name: string;
  visits: number;
  total_spend: number;
  last_visit_at: string;
}

export interface PlaceOrderPayload {
  tableCode: string;
  guestCount: number;
  cartItems: CartItem[];
  notes?: string;
  guestName?: string;
  guestPhone?: string;
}

export type FloorTableStatus = 'free' | 'active' | 'delivered';
