import { SHOP_CONFIG } from '../config/shop';
import type { ReportWindow, TimeWindow } from '../types';

export function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((v) => parseInt(v, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

/**
 * Returns the effective shop time in Asia/Kolkata, supporting `?time=HH:MM` query override for testing.
 */
export function getShopNow(): { date: Date; hours: number; minutes: number; totalMinutes: number; hhmm: string; isOverride: boolean } {
  const now = new Date();
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const override = params?.get('time');
  if (override && /^\d{1,2}:\d{2}$/.test(override.trim())) {
    const [oh, om] = override.trim().split(':').map((n) => parseInt(n, 10));
    if (oh >= 0 && oh <= 23 && om >= 0 && om <= 59) {
      return {
        date: now,
        hours: oh,
        minutes: om,
        totalMinutes: oh * 60 + om,
        hhmm: `${String(oh).padStart(2, '0')}:${String(om).padStart(2, '0')}`,
        isOverride: true,
      };
    }
  }

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: SHOP_CONFIG.timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const hours = parseInt(parts.find((p) => p.type === 'hour')?.value || '12', 10) % 24;
  const minutes = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
  return {
    date: now,
    hours,
    minutes,
    totalMinutes: hours * 60 + minutes,
    hhmm: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
    isOverride: false,
  };
}

export function formatTime12h(hhmm: string): string {
  const [rawH, rawM] = hhmm.split(':').map((v) => parseInt(v, 10));
  if (Number.isNaN(rawH) || Number.isNaN(rawM)) return hhmm;
  const period = rawH >= 12 ? 'PM' : 'AM';
  const h12 = rawH % 12 === 0 ? 12 : rawH % 12;
  return `${h12}:${String(rawM).padStart(2, '0')} ${period}`;
}

export function formatShopHours12h(
  openTime = SHOP_CONFIG.openTime,
  closeTime = SHOP_CONFIG.closeTime
): string {
  return `${formatTime12h(openTime)} – ${formatTime12h(closeTime)}`;
}

export function isShopOpenNow(
  openTime = SHOP_CONFIG.openTime,
  closeTime = SHOP_CONFIG.closeTime
): boolean {
  const { totalMinutes } = getShopNow();
  const open = parseTimeToMinutes(openTime);
  const close = parseTimeToMinutes(closeTime);
  return totalMinutes >= open && totalMinutes <= close;
}

export function getActiveMealWindow(): 'breakfast' | 'lunch_dinner' {
  const { totalMinutes } = getShopNow();
  // Breakfast at Egco: BEFORE 12 PM (07:30 - 12:00); Mains: AFTER 12 PM (12:00 - 23:30)
  if (totalMinutes < parseTimeToMinutes('12:00')) return 'breakfast';
  return 'lunch_dinner';
}

export function isItemAvailableInCurrentWindow(
  timeWindow: TimeWindow,
  openTime = SHOP_CONFIG.openTime,
  closeTime = SHOP_CONFIG.closeTime
): boolean {
  if (!isShopOpenNow(openTime, closeTime)) return false;
  if (timeWindow === 'all_day') return true;
  return timeWindow === getActiveMealWindow();
}

export function formatTimeWindowLabel(
  tw: TimeWindow,
  openTime = SHOP_CONFIG.openTime,
  closeTime = SHOP_CONFIG.closeTime
): string {
  if (tw === 'breakfast') return `${formatTime12h(openTime)} – 12:00 PM`;
  if (tw === 'lunch_dinner') return `12:00 PM – ${formatTime12h(closeTime)}`;
  return formatShopHours12h(openTime, closeTime);
}

export function formatISTTime(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: SHOP_CONFIG.timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

export function formatISTDateShort(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: SHOP_CONFIG.timezone,
    day: '2-digit',
    month: 'short',
  }).format(d);
}

export function getISTClockString(date = new Date()): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: SHOP_CONFIG.timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
}

export function getISTHour(iso: string): number {
  const d = new Date(iso);
  const h = new Intl.DateTimeFormat('en-GB', {
    timeZone: SHOP_CONFIG.timezone,
    hour: '2-digit',
    hour12: false,
  }).format(d);
  return parseInt(h, 10) % 24;
}

export function getElapsedMinutes(iso: string, nowMs = Date.now()): number {
  return Math.max(0, Math.floor((nowMs - new Date(iso).getTime()) / 60000));
}

export function formatElapsed(iso: string, nowMs = Date.now()): string {
  const mins = getElapsedMinutes(iso, nowMs);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

/**
 * Returns start/end UTC timestamps corresponding to IST calendar boundaries for analytics windows.
 */
export function getReportWindowBounds(window: ReportWindow): { startIso: string; endIso: string; label: string } {
  // Compute current date in IST as YYYY-MM-DD
  const istNowStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: SHOP_CONFIG.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  const startOfTodayIST = new Date(`${istNowStr}T00:00:00+05:30`);
  const endOfTodayIST = new Date(startOfTodayIST.getTime() + 24 * 60 * 60 * 1000);

  if (window === 'today') {
    return {
      startIso: startOfTodayIST.toISOString(),
      endIso: endOfTodayIST.toISOString(),
      label: 'Today Live',
    };
  }
  if (window === 'yesterday') {
    const startY = new Date(startOfTodayIST.getTime() - 24 * 60 * 60 * 1000);
    return {
      startIso: startY.toISOString(),
      endIso: startOfTodayIST.toISOString(),
      label: 'Yesterday',
    };
  }
  const start7 = new Date(startOfTodayIST.getTime() - 6 * 24 * 60 * 60 * 1000);
  return {
    startIso: start7.toISOString(),
    endIso: endOfTodayIST.toISOString(),
    label: 'Last 7 Days',
  };
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
