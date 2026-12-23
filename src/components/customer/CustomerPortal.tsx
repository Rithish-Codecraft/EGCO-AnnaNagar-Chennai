import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Users, X } from 'lucide-react';
import { SHOP_CONFIG } from '../../config/shop';
import {
  fetchCustomerTableState,
  fetchMenu,
  fetchShopSettings,
  placeTableOrder,
  subscribeRealtime,
} from '../../lib/dataStore';
import { formatShopHours12h, formatTime12h, getActiveMealWindow, getShopNow, isShopOpenNow } from '../../lib/time';
import type { CartItem, MenuAddon, MenuCategory, MenuItem, Order, SourceBrand } from '../../types';
import { CartDrawer } from './CartDrawer';
import { CategoryFooterBar } from './CategoryFooterBar';
import { CategoryShowcase } from './CategoryShowcase';
import { CustomerFooter } from './CustomerFooter';
import { CustomerHeader } from './CustomerHeader';
import { DishCard } from './DishCard';
import { DishDetailModal } from './DishDetailModal';
import { HeroBanner } from './HeroBanner';
import { NavigationGuideModal } from './NavigationGuideModal';
import { OrderStepGuide } from './OrderStepGuide';
import { OrderTracker } from './OrderTracker';
import { SignaturesCarousel } from './SignaturesCarousel';
import { StickyCartBar } from './StickyCartBar';
import { StickyMenuControls, type QuickFilter } from './StickyMenuControls';

interface CustomerPortalProps {
  onNavigate: (path: string) => void;
}

function getInitialTableCode(): string {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('table')?.trim().toUpperCase();
  if (raw) {
    if (/^\d+$/.test(raw)) return String(parseInt(raw, 10));
    return raw;
  }
  return localStorage.getItem('egco_last_table') || '1';
}

export function CustomerPortal({ onNavigate }: CustomerPortalProps) {
  const [tableCode, setTableCode] = useState<string>(getInitialTableCode);
  const [guestCount, setGuestCount] = useState<number>(() => {
    const saved = parseInt(localStorage.getItem('egco_last_guests') || '2', 10);
    return Number.isFinite(saved) && saved > 0 ? saved : 2;
  });

  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<MenuCategory | null>(null);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'All' | SourceBrand>('All');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [shopHours, setShopHours] = useState({
    openTime: SHOP_CONFIG.openTime,
    closeTime: SHOP_CONFIG.closeTime,
  });
  const [closedPopupOpen, setClosedPopupOpen] = useState(() => !isShopOpenNow());

  const [tableOrders, setTableOrders] = useState<Order[]>([]);
  const [runningBill, setRunningBill] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const [checkInTableInput, setCheckInTableInput] = useState(tableCode);
  const [checkInGuestInput, setCheckInGuestInput] = useState(guestCount);

  const shopOpen = isShopOpenNow(shopHours.openTime, shopHours.closeTime);
  const mealWindow = getActiveMealWindow();
  const mealWindowLabel = mealWindow === 'breakfast' ? 'Breakfast Menu Active' : 'All-Day & Lunch/Dinner';
  const shopNow = getShopNow();

  useEffect(() => {
    void fetchShopSettings().then((s) => {
      setShopHours({ openTime: s.openTime, closeTime: s.closeTime });
      setClosedPopupOpen(!isShopOpenNow(s.openTime, s.closeTime));
    });
  }, []);

  const loadMenu = useCallback(async () => {
    const res = await fetchMenu();
    setCategories(res.categories);
    setItems(res.items);
  }, []);

  const loadTableState = useCallback(async () => {
    const state = await fetchCustomerTableState(tableCode);
    setTableOrders(state.orders);
    setRunningBill(state.running_bill);
    if (state.session && state.session.guest_count) {
      setGuestCount(state.session.guest_count);
    }
  }, [tableCode]);

  useEffect(() => {
    void loadMenu();
    void loadTableState();
  }, [loadMenu, loadTableState]);

  useEffect(() => {
    const unsub = subscribeRealtime(['menu_items', 'orders', 'order_items', 'table_sessions'], (tbl) => {
      if (tbl === 'menu_items' || tbl === 'menu') {
        void loadMenu();
      } else {
        void loadTableState();
      }
    });
    return unsub;
  }, [loadMenu, loadTableState]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3200);
  }, []);

  const signatureItems = useMemo(() => items.filter((i) => i.is_signature), [items]);

  const itemCountsByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const it of items) {
      map[it.category_id] = (map[it.category_id] || 0) + 1;
    }
    return map;
  }, [items]);

  const isFiltering =
    search.trim().length > 0 || sourceFilter !== 'All' || quickFilter !== 'all' || activeCategory !== null;

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory && item.category_id !== activeCategory.id) return false;
      if (sourceFilter !== 'All' && item.source_brand !== sourceFilter) return false;
      if (quickFilter === 'signatures' && !item.is_signature) return false;
      if (quickFilter === 'combos' && !item.is_combo) return false;
      if (quickFilter === 'beverages' && !item.is_beverage) return false;
      if (quickFilter === 'veg' && item.dietary !== 'veg') return false;
      if (quickFilter === 'egg' && item.dietary !== 'egg') return false;
      if (quickFilter === 'non-veg' && item.dietary !== 'non-veg') return false;
      if (q) {
        const hay = `${item.name} ${item.description} ${item.short_tag || ''} ${item.source_brand}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, activeCategory, sourceFilter, quickFilter, search]);

  const cartCount = useMemo(() => cart.reduce((s, c) => s + c.quantity, 0), [cart]);
  const cartTotal = useMemo(
    () =>
      cart.reduce((s, c) => {
        const addonSum = c.selectedAddons.reduce((a, x) => a + x.price, 0);
        return s + (c.item.price + addonSum) * c.quantity;
      }, 0),
    [cart]
  );

  const getCartQtyForDish = useCallback(
    (itemId: string) =>
      cart.filter((c) => c.item.id === itemId).reduce((s, c) => s + c.quantity, 0),
    [cart]
  );

  function addToCart(
    item: MenuItem,
    quantity = 1,
    selectedAddons: MenuAddon[] = [],
    notes = '',
    openCartAfter = false
  ) {
    const addonKey = selectedAddons
      .map((a) => a.id)
      .sort()
      .join(',');
    const cartKey = `${item.id}::${addonKey}::${notes.trim()}`;
    const catName = categories.find((c) => c.id === item.category_id)?.name || 'Specialty';

    setCart((prev) => {
      const existing = prev.find((c) => c.cartKey === cartKey);
      if (existing) {
        return prev.map((c) =>
          c.cartKey === cartKey ? { ...c, quantity: c.quantity + quantity } : c
        );
      }
      return [...prev, { cartKey, item, categoryName: catName, quantity, selectedAddons, notes: notes.trim() }];
    });

    setSelectedDish(null);
    if (openCartAfter) {
      setCartOpen(true);
    } else {
      showToast(`Added ${item.name} to tray`);
    }
  }

  function decrementDish(item: MenuItem) {
    setCart((prev) => {
      const idx = [...prev].reverse().findIndex((c) => c.item.id === item.id);
      if (idx === -1) return prev;
      const realIdx = prev.length - 1 - idx;
      const target = prev[realIdx];
      if (target.quantity <= 1) return prev.filter((_, i) => i !== realIdx);
      return prev.map((c, i) => (i === realIdx ? { ...c, quantity: c.quantity - 1 } : c));
    });
  }

  function updateCartQty(cartKey: string, delta: number) {
    setCart((prev) =>
      prev
        .map((c) => (c.cartKey === cartKey ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }

  function removeCartItem(cartKey: string) {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  }

  async function handleSubmitOrder(payload: {
    notes: string;
    guestName: string;
    guestPhone: string;
  }) {
    setSubmitting(true);
    setOrderError('');
    try {
      const placed = await placeTableOrder({
        tableCode,
        guestCount,
        cartItems: cart,
        notes: payload.notes,
        guestName: payload.guestName,
        guestPhone: payload.guestPhone,
      });
      setCart([]);
      setCartOpen(false);
      await loadTableState();
      setTrackerOpen(true);
      showToast(`Order ${placed.order_number} sent to kitchen!`);
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : 'Unable to book order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleSaveCheckIn(e: React.FormEvent) {
    e.preventDefault();
    const clean = checkInTableInput.trim().toUpperCase() || '1';
    const normalized = /^\d+$/.test(clean) ? String(parseInt(clean, 10)) : clean;
    setTableCode(normalized);
    setGuestCount(checkInGuestInput);
    localStorage.setItem('egco_last_table', normalized);
    localStorage.setItem('egco_last_guests', String(checkInGuestInput));
    setCheckInOpen(false);
    showToast(`Checked in to Table ${normalized} · ${checkInGuestInput}G`);
  }

  const scrollToMenu = () => {
    document.getElementById('menu-anchor')?.scrollIntoView({ behavior: 'smooth' });
  };

  const nextCategory = useMemo(() => {
    if (!activeCategory) return null;
    const idx = categories.findIndex((c) => c.id === activeCategory.id);
    if (idx === -1 || idx === categories.length - 1) return categories[0] || null;
    return categories[idx + 1];
  }, [activeCategory, categories]);

  const activeUnfinishedCount = tableOrders.filter((o) => o.status !== 'delivered').length;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1510]">
      <CustomerHeader
        tableCode={tableCode}
        guestCount={guestCount}
        activeOrdersCount={activeUnfinishedCount || (tableOrders.length > 0 ? tableOrders.length : 0)}
        onOpenCheckIn={() => {
          setCheckInTableInput(tableCode);
          setCheckInGuestInput(guestCount);
          setCheckInOpen(true);
        }}
        onOpenGuide={() => setGuideOpen(true)}
        onOpenTracker={() => setTrackerOpen(true)}
      />

      <HeroBanner
        onStartOrdering={scrollToMenu}
        mealWindowLabel={mealWindowLabel}
        openTime={shopHours.openTime}
        closeTime={shopHours.closeTime}
      />

      <main id="menu-anchor" className={cartCount > 0 ? 'pb-24' : 'pb-8'}>
        {!shopOpen && (
          <div className="mx-auto max-w-6xl px-4 pt-3 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-950">
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-700" />
                Currently closed · Ordering opens daily at{' '}
                <strong className="tabular-nums">{formatTime12h(shopHours.openTime)}</strong>{' '}
                ({formatShopHours12h(shopHours.openTime, shopHours.closeTime)} IST)
              </span>
              <span className="text-[11px] font-medium text-amber-800">Browse-only mode</span>
            </div>
          </div>
        )}
        {shopNow.isOverride && (
          <div className="mx-auto max-w-6xl px-4 pt-3 sm:px-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold text-amber-900">
              <Clock className="h-3.5 w-3.5" />
              Dev Clock Override Active: {shopNow.hhmm} IST
            </div>
          </div>
        )}

        <OrderStepGuide
          tableCode={tableCode}
          guestCount={guestCount}
          cartCount={cartCount}
          cartTotal={cartTotal}
          onOpenCheckIn={() => {
            setCheckInTableInput(tableCode);
            setCheckInGuestInput(guestCount);
            setCheckInOpen(true);
          }}
          onPickDishes={() => {
            setActiveCategory(null);
            document.getElementById('courses-grid')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenCart={() => setCartOpen(true)}
          onOpenGuide={() => setGuideOpen(true)}
        />

        <StickyMenuControls
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            if (val.trim()) setActiveCategory(null);
          }}
          sourceFilter={sourceFilter}
          onSourceChange={setSourceFilter}
          quickFilter={quickFilter}
          onQuickFilterChange={setQuickFilter}
        />

        {!isFiltering && (
          <>
            <SignaturesCarousel
              items={signatureItems}
              openTime={shopHours.openTime}
              closeTime={shopHours.closeTime}
              onViewDish={setSelectedDish}
              onQuickAdd={(item) => addToCart(item, 1, [], '', false)}
            />
            <CategoryShowcase
              categories={categories}
              itemCounts={itemCountsByCategory}
              onSelectCategory={(cat) => {
                setActiveCategory(cat);
                window.scrollTo({ top: 460, behavior: 'smooth' });
              }}
            />
          </>
        )}

        {isFiltering && (
          <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                {activeCategory && (
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A5B32]">
                    Course {activeCategory.code} · {activeCategory.source_brand}
                  </p>
                )}
                <h2 className="font-display mt-1 text-2xl font-semibold text-[#1C1510] sm:text-3xl">
                  {activeCategory ? activeCategory.name : 'Filtered Menu'}
                </h2>
                {activeCategory?.description && (
                  <p className="mt-1 max-w-2xl text-xs text-[#6C5D50] sm:text-sm">
                    {activeCategory.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory(null);
                  setSearch('');
                  setSourceFilter('All');
                  setQuickFilter('all');
                }}
                className="rounded-full border border-[#E7DFD1] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-bold text-[#6B3E26] transition hover:border-[#D49A45]"
              >
                ← All Courses
              </button>
            </div>

            {filteredItems.length === 0 ? (
              <div className="surface-card rounded-2xl p-10 text-center">
                <p className="font-display text-xl font-semibold text-[#1C1510]">
                  No dishes match those filters
                </p>
                <p className="mt-1 text-xs text-[#6C5D50]">
                  Try clearing your search or switching back to All Menu.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                {filteredItems.map((item) => (
                  <DishCard
                    key={item.id}
                    item={item}
                    cartQty={getCartQtyForDish(item.id)}
                    openTime={shopHours.openTime}
                    closeTime={shopHours.closeTime}
                    onView={setSelectedDish}
                    onAdd={(it) => addToCart(it, 1, [], '', false)}
                    onDecrement={decrementDish}
                  />
                ))}
              </div>
            )}

            {activeCategory && (
              <CategoryFooterBar
                nextCategory={nextCategory}
                cartCount={cartCount}
                onBackToAll={() => {
                  setActiveCategory(null);
                  document.getElementById('courses-grid')?.scrollIntoView({ behavior: 'smooth' });
                }}
                onNextCategory={(cat) => {
                  setActiveCategory(cat);
                  window.scrollTo({ top: 460, behavior: 'smooth' });
                }}
                onOpenCart={() => setCartOpen(true)}
              />
            )}
          </section>
        )}
      </main>

      <CustomerFooter onNavigate={onNavigate} />

      <StickyCartBar
        tableCode={tableCode}
        count={cartCount}
        total={cartTotal}
        onOpenCart={() => setCartOpen(true)}
      />

      <DishDetailModal
        item={selectedDish}
        openTime={shopHours.openTime}
        closeTime={shopHours.closeTime}
        onClose={() => setSelectedDish(null)}
        onAddToCart={addToCart}
      />

      <CartDrawer
        open={cartOpen}
        tableCode={tableCode}
        guestCount={guestCount}
        cartItems={cart}
        runningTableBill={runningBill}
        submitting={submitting}
        error={orderError}
        openTime={shopHours.openTime}
        closeTime={shopHours.closeTime}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeCartItem}
        onSubmitOrder={handleSubmitOrder}
      />

      <OrderTracker
        open={trackerOpen}
        tableCode={tableCode}
        orders={tableOrders}
        runningBill={runningBill}
        onClose={() => setTrackerOpen(false)}
      />

      <NavigationGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      {/* Table & Guest Check-In Modal */}
      {checkInOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1510]/65 p-4 backdrop-blur-sm">
          <form onSubmit={handleSaveCheckIn} className="surface-card w-full max-w-sm rounded-3xl p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A5B32]">
                  Step 1 of 3
                </p>
                <h2 className="font-display mt-0.5 text-2xl font-semibold text-[#1C1510]">
                  Table Check-In
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCheckInOpen(false)}
                className="rounded-full p-1 text-[#6C5D50] hover:bg-[#FAF7F2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#6C5D50]">
                  Table Number
                </label>
                <input
                  type="text"
                  value={checkInTableInput}
                  onChange={(e) => setCheckInTableInput(e.target.value)}
                  className="w-full rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] px-4 py-2.5 text-sm font-bold uppercase text-[#1C1510] outline-none focus:border-[#9A5B32]"
                  placeholder="1"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#6C5D50]">
                  <Users className="h-3.5 w-3.5" />
                  Party Size
                </label>
                <div className="grid grid-cols-6 gap-1.5">
                  {[1, 2, 3, 4, 6, 8].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setCheckInGuestInput(n)}
                      className={`rounded-xl py-2 tabular-nums text-sm font-bold transition ${
                        checkInGuestInput === n
                          ? 'bg-[#6B3E26] text-white'
                          : 'border border-[#E7DFD1] bg-[#FAF7F2] text-[#1C1510] hover:border-[#D49A45]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#6B3E26] py-3 text-sm font-bold text-white transition hover:bg-[#56301C]"
            >
              Confirm Table <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Closed Hours Popup */}
      {closedPopupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1510]/70 p-4 backdrop-blur-sm">
          <div className="surface-card w-full max-w-sm rounded-3xl p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBF5EC] text-[#6B3E26] ring-1 ring-[#D49A45]/40">
              <Clock className="h-6 w-6" />
            </div>
            <h2 className="font-display mt-4 text-2xl font-semibold text-[#1C1510]">
              We&apos;re Currently Resting
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6C5D50]">
              {SHOP_CONFIG.shopName} serves daily from{' '}
              <strong className="tabular-nums text-[#1C1510]">
                {formatShopHours12h(shopHours.openTime, shopHours.closeTime)} IST
              </strong>
              . You&apos;re welcome to preview our menu now!
            </p>
            <button
              type="button"
              onClick={() => setClosedPopupOpen(false)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6B3E26] py-2.5 text-xs font-bold text-white"
            >
              Preview Menu <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed left-1/2 top-[72px] z-50 -translate-x-1/2">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#1C1510] px-4 py-2 text-xs font-semibold text-[#F2DFC4] shadow-xl ring-1 ring-[#D49A45]/40">
            <CheckCircle2 className="h-4 w-4 text-[#D49A45]" />
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
