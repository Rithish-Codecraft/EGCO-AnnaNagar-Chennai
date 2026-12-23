import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenterHorizontal,
  Copy,
  Grid,
  Hash,
  Lock,
  Magnet,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  Trash2,
  Undo2,
  Unlock,
  Users,
  CheckCircle2,
  ArrowRight,
  LogOut,
} from 'lucide-react';
import { DEFAULT_TABLES } from '../../config/shop';
import {
  ARCHITECTURAL_OPENINGS,
  BACK_PATHWAY_RECT,
  COUNTER_LABEL_POS,
  COUNTER_RECT,
  FLOOR_CORNERS,
  FRONT_PATHWAY_RECT,
  INDOOR_OUTDOOR_SPLIT_Y,
  alignTableToWall,
  clampTableInsideFloor,
  createTablePreset,
  getOpeningCoords,
  getPolygonPathD,
  renumberTablesSequential,
  snapTablePosition,
} from '../../lib/floorGeometry';
import { hasPendingLayoutSave } from '../../lib/dataStore';
import { isEditableEventTarget } from '../../lib/keyboard';
import { formatINR } from '../../lib/time';
import type { FloorTable, FloorTableStatus, Order, OrderStatus, TableSession } from '../../types';

interface FloorMapTabProps {
  tables: FloorTable[];
  orders: Order[];
  sessions: TableSession[];
  onSaveLayout: (next: FloorTable[]) => Promise<FloorTable[]>;
  onSeatTable: (tableCode: string, guestCount: number, guestName?: string) => Promise<void>;
  onVacateTable: (tableCode: string) => Promise<void>;
  onAdvanceOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
}

const STATUS_STYLE: Record<
  FloorTableStatus,
  { fill: string; stroke: string; badgeBg: string; label: string; text: string }
> = {
  free: {
    fill: '#DCFCE7',
    stroke: '#16A34A',
    badgeBg: 'bg-emerald-100 text-emerald-800',
    label: 'Free',
    text: '#14532D',
  },
  active: {
    fill: '#FEF3C7',
    stroke: '#D97706',
    badgeBg: 'bg-amber-100 text-amber-800',
    label: 'Order Active',
    text: '#78350F',
  },
  delivered: {
    fill: '#DBEAFE',
    stroke: '#2563EB',
    badgeBg: 'bg-sky-100 text-sky-800',
    label: 'Delivered',
    text: '#1E3A8A',
  },
};

const MAP_ROTATION_KEY = 'egco_floor_map_rotation';
type MapRotation = 0 | 90 | 180 | 270;

function loadMapRotation(): MapRotation {
  try {
    const raw = Number(localStorage.getItem(MAP_ROTATION_KEY));
    if (raw === 0 || raw === 90 || raw === 180 || raw === 270) return raw;
  } catch {
    // ignore storage errors
  }
  return 0;
}

/** Keeps wall/pathway/door text upright and readable at every 90° map orientation. */
function getWallLabelAngle(baseDeg: number, mapRot: MapRotation): number {
  const eff = (((baseDeg + mapRot) % 360) + 360) % 360;
  return eff > 90 && eff < 270 ? baseDeg + 180 : baseDeg;
}

export function FloorMapTab({
  tables: remoteTables,
  orders,
  sessions,
  onSaveLayout,
  onSeatTable,
  onVacateTable,
  onAdvanceOrderStatus,
}: FloorMapTabProps) {
  const [mode, setMode] = useState<'live' | 'edit'>('live');
  const [draftTables, setDraftTables] = useState<FloorTable[]>(remoteTables);
  const [history, setHistory] = useState<FloorTable[][]>([]);
  const [future, setFuture] = useState<FloorTable[][]>([]);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);

  const [gridSnap, setGridSnap] = useState(true);
  const [wallSnap, setWallSnap] = useState(true);
  const [mapRotation, setMapRotation] = useState<MapRotation>(loadMapRotation);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [autoSaveState, setAutoSaveState] = useState<'idle' | 'pending' | 'saving' | 'saved' | 'error'>('idle');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Live walk-in seating controls
  const [walkInGuests, setWalkInGuests] = useState(2);
  const [walkInName, setWalkInName] = useState('');

  // Anti-snap-back guards for drag, serialized auto-save & post-save cooldown
  const svgRef = useRef<SVGSVGElement | null>(null);
  const mapGroupRef = useRef<SVGGElement | null>(null);
  const isDraggingRef = useRef(false);
  const isSavingRef = useRef(false);
  const lastSavedAtRef = useRef(0);
  const latestDraftRef = useRef<FloorTable[]>(remoteTables);
  const editVersionRef = useRef(0);
  const dirtyRef = useRef(false);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queuedSaveRef = useRef(false);
  const onSaveLayoutRef = useRef(onSaveLayout);
  onSaveLayoutRef.current = onSaveLayout;
  dirtyRef.current = dirty;
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const dragStartSnapshotRef = useRef<FloorTable[] | null>(null);

  useEffect(() => {
    const cooldownActive = Date.now() - lastSavedAtRef.current < 2500;
    if (
      mode === 'edit' && dirty
    ) {
      return;
    }
    if (isDraggingRef.current || isSavingRef.current || hasPendingLayoutSave() || cooldownActive) {
      return;
    }
    latestDraftRef.current = remoteTables;
    setDraftTables(remoteTables);
  }, [remoteTables, mode, dirty]);

  const showToast = useCallback((msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback((prev) => (prev === msg ? null : prev)), 2400);
  }, []);

  const scheduleAutoSaveRef = useRef<(delayMs?: number) => void>(() => {});

  const flushAutoSave = useCallback(async () => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    if (isDraggingRef.current) return;
    if (isSavingRef.current) {
      queuedSaveRef.current = true;
      return;
    }

    const versionAtStart = editVersionRef.current;
    const snapshot = latestDraftRef.current;

    setSaving(true);
    isSavingRef.current = true;
    setAutoSaveState('saving');
    try {
      await onSaveLayoutRef.current(snapshot);
      lastSavedAtRef.current = Date.now();
      // Keep undo/redo history intact and never overwrite newer edits made mid-flight
      if (editVersionRef.current === versionAtStart) {
        setDirty(false);
        setAutoSaveState('saved');
      }
    } catch (err) {
      setAutoSaveState('error');
      showToast(err instanceof Error ? err.message : 'Auto-save failed — click Retry');
    } finally {
      isSavingRef.current = false;
      setSaving(false);
      if (queuedSaveRef.current || editVersionRef.current !== versionAtStart) {
        queuedSaveRef.current = false;
        scheduleAutoSaveRef.current(150);
      }
    }
  }, [showToast]);

  const scheduleAutoSave = useCallback(
    (delayMs = 400) => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
      setAutoSaveState('pending');
      autoSaveTimerRef.current = setTimeout(() => {
        autoSaveTimerRef.current = null;
        void flushAutoSave();
      }, delayMs);
    },
    [flushAutoSave]
  );

  scheduleAutoSaveRef.current = scheduleAutoSave;

  // Flush any pending unsaved layout best-effort on unmount (e.g. switching tabs)
  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
      if (dirtyRef.current && !isSavingRef.current) {
        void onSaveLayoutRef.current(latestDraftRef.current);
      }
    };
  }, []);

  const tableLiveMap = useMemo(() => {
    const map: Record<
      string,
      { status: FloorTableStatus; session: TableSession | null; orders: Order[]; bill: number }
    > = {};
    for (const t of draftTables) {
      const activeSession =
        sessions.find((s) => s.table_code === t.code && s.status === 'active') || null;
      const tOrders = activeSession
        ? orders.filter((o) => o.session_id === activeSession.id && !o.deleted_at)
        : orders.filter(
            (o) =>
              o.table_code === t.code &&
              !o.deleted_at &&
              o.status !== 'delivered'
          );
      const hasUnfinished = tOrders.some((o) => o.status !== 'delivered');
      const hasDelivered = tOrders.length > 0 && tOrders.every((o) => o.status === 'delivered');

      let status: FloorTableStatus = 'free';
      if (hasUnfinished) status = 'active';
      else if (hasDelivered) status = 'delivered';
      else if (activeSession) status = 'active';

      const bill = tOrders.reduce((s, o) => s + o.total, 0);
      map[t.code] = { status, session: activeSession, orders: tOrders, bill };
    }
    return map;
  }, [draftTables, orders, sessions]);

  const selectedTable = useMemo(
    () => draftTables.find((t) => t.code === selectedCode) || null,
    [draftTables, selectedCode]
  );

  function pushHistory(prev: FloorTable[]) {
    setHistory((h) => [...h.slice(-24), prev]);
    setFuture([]);
  }

  function updateDraft(next: FloorTable[], recordHistory = true, saveDelayMs = 350) {
    if (recordHistory) pushHistory(latestDraftRef.current);
    editVersionRef.current += 1;
    latestDraftRef.current = next;
    setDraftTables(next);
    setDirty(true);
    scheduleAutoSave(saveDelayMs);
  }

  function setAndPersistMapRotation(next: MapRotation) {
    setMapRotation(next);
    try {
      localStorage.setItem(MAP_ROTATION_KEY, String(next));
    } catch {
      // ignore storage errors
    }
  }

  function rotateMapBy(delta: -90 | 90) {
    const next = ((((mapRotation + delta) % 360) + 360) % 360) as MapRotation;
    setAndPersistMapRotation(next);
  }

  function clientToSvgMeters(clientX: number, clientY: number): { x: number; y: number } {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    // Transform into the rotated floorplan group so dragging works accurately at 0°/90°/180°/270°
    const ctm = mapGroupRef.current?.getScreenCTM() ?? svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const res = pt.matrixTransform(ctm.inverse());
    return { x: res.x, y: res.y };
  }

  function handlePointerDownTable(e: React.PointerEvent, table: FloorTable) {
    e.stopPropagation();
    setSelectedCode(table.code);
    setWalkInGuests(table.capacity >= 4 ? 4 : table.capacity);

    if (mode !== 'edit' || table.is_locked) return;

    const svgPt = clientToSvgMeters(e.clientX, e.clientY);
    dragOffsetRef.current = { dx: table.x - svgPt.x, dy: table.y - svgPt.y };
    dragStartSnapshotRef.current = draftTables;
    isDraggingRef.current = true;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  }

  function handlePointerMoveTable(e: React.PointerEvent, table: FloorTable) {
    if (!isDraggingRef.current || mode !== 'edit' || table.is_locked) return;
    const svgPt = clientToSvgMeters(e.clientX, e.clientY);
    const targetX = svgPt.x + dragOffsetRef.current.dx;
    const targetY = svgPt.y + dragOffsetRef.current.dy;
    const snapped = snapTablePosition(table, targetX, targetY, { gridSnap, wallSnap });
    setDraftTables((prev) => {
      const next = prev.map((t) => (t.code === table.code ? snapped : t));
      latestDraftRef.current = next;
      return next;
    });
    editVersionRef.current += 1;
    setDirty(true);
    setAutoSaveState('pending');
  }

  function handlePointerUpTable(e: React.PointerEvent) {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (dragStartSnapshotRef.current) {
      pushHistory(dragStartSnapshotRef.current);
      dragStartSnapshotRef.current = null;
    }
    try {
      (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    scheduleAutoSave(250);
  }

  function handleUndo() {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [latestDraftRef.current, ...f]);
    editVersionRef.current += 1;
    latestDraftRef.current = prev;
    setDraftTables(prev);
    setDirty(true);
    scheduleAutoSave(300);
  }

  function handleRedo() {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, latestDraftRef.current]);
    editVersionRef.current += 1;
    latestDraftRef.current = next;
    setDraftTables(next);
    setDirty(true);
    scheduleAutoSave(300);
  }

  function handleAddPreset(capacity: 2 | 4 | 6 | 8, shape: 'rect' | 'round') {
    const added = createTablePreset(capacity, shape, draftTables);
    updateDraft([...draftTables, added]);
    setSelectedCode(added.code);
  }

  function handleDuplicateSelected() {
    if (!selectedTable) return;
    const dup = createTablePreset(
      (selectedTable.capacity as 2 | 4 | 6 | 8) || 4,
      selectedTable.shape,
      draftTables
    );
    const clamped = clampTableInsideFloor({
      x: selectedTable.x + 0.85,
      y: selectedTable.y + 0.45,
      width: selectedTable.width,
      depth: selectedTable.depth,
      rotation: selectedTable.rotation,
      shape: selectedTable.shape,
    });
    const placed = {
      ...dup,
      x: clamped.x,
      y: clamped.y,
      zone: clamped.y < INDOOR_OUTDOOR_SPLIT_Y ? ('courtyard' as const) : ('indoor' as const),
      width: selectedTable.width,
      depth: selectedTable.depth,
      rotation: selectedTable.rotation,
    };
    updateDraft([...draftTables, placed]);
    setSelectedCode(placed.code);
  }

  function handleDeleteSelected() {
    if (!selectedTable) return;
    if (selectedTable.is_locked) {
      showToast(`Table ${selectedTable.code} is locked — unlock it before deleting`);
      return;
    }
    if (draftTables.length <= 1) {
      showToast('At least 1 table is required on the floor');
      return;
    }
    const deletedCode = selectedTable.code;
    updateDraft(draftTables.filter((t) => t.code !== deletedCode));
    setSelectedCode(null);
    showToast(`Deleted Table ${deletedCode} — auto-saving (Ctrl+Z to undo)`);
  }

  function handleNudgeSelected(dx: number, dy: number) {
    if (!selectedTable || selectedTable.is_locked) return;
    const clamped = clampTableInsideFloor({
      x: selectedTable.x + dx,
      y: selectedTable.y + dy,
      width: selectedTable.width,
      depth: selectedTable.depth,
      rotation: selectedTable.rotation,
      shape: selectedTable.shape,
    });
    updateDraft(
      draftTables.map((t) =>
        t.code === selectedTable.code
          ? {
              ...t,
              x: clamped.x,
              y: clamped.y,
              aligned_wall: null,
              zone: clamped.y < INDOOR_OUTDOOR_SPLIT_Y ? 'courtyard' : 'indoor',
            }
          : t
      )
    );
  }

  function handleAlignSelectedWall() {
    if (!selectedTable || selectedTable.is_locked) return;
    const aligned = alignTableToWall(selectedTable);
    updateDraft(draftTables.map((t) => (t.code === aligned.code ? aligned : t)));
    showToast(`Aligned ${aligned.code} to wall ${aligned.aligned_wall || ''}`);
  }

  function handleToggleLock() {
    if (!selectedTable) return;
    updateDraft(
      draftTables.map((t) =>
        t.code === selectedTable.code ? { ...t, is_locked: !t.is_locked } : t
      )
    );
  }

  function handleRotate(angle: number) {
    if (!selectedTable || selectedTable.is_locked) return;
    updateDraft(
      draftTables.map((t) =>
        t.code === selectedTable.code ? { ...t, rotation: angle, aligned_wall: null } : t
      ),
      false,
      450
    );
  }

  function handleResetDefaults() {
    updateDraft(DEFAULT_TABLES.map((t) => ({ ...t })));
    showToast('Reset to EGCO default layout — auto-saving');
  }

  function handleRenumberSequential() {
    const next = renumberTablesSequential(draftTables);
    updateDraft(next);
    setSelectedCode(null);
    showToast(`Renumbered tables 1–${next.length} — auto-saving`);
  }

  async function handleSave() {
    await flushAutoSave();
  }

  const keydownHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keydownHandlerRef.current = (e: KeyboardEvent) => {
    if (isEditableEventTarget(e.target)) return;

    if (e.key === 'Escape') {
      if (selectedCode !== null) setSelectedCode(null);
      return;
    }

    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (!selectedTable) return;
      if (mode !== 'edit') {
        showToast('Switch to Edit Layout mode to delete tables');
        return;
      }
      e.preventDefault();
      handleDeleteSelected();
      return;
    }

    if (mode !== 'edit') return;

    const mod = e.ctrlKey || e.metaKey;
    const keyLower = e.key.toLowerCase();

    if (mod && !e.shiftKey && keyLower === 'z') {
      e.preventDefault();
      handleUndo();
      return;
    }
    if ((mod && keyLower === 'y') || (mod && e.shiftKey && keyLower === 'z')) {
      e.preventDefault();
      handleRedo();
      return;
    }
    if (mod && keyLower === 's') {
      e.preventDefault();
      if (!saving) void handleSave();
      return;
    }
    if (mod && keyLower === 'd' && selectedTable) {
      e.preventDefault();
      handleDuplicateSelected();
      return;
    }

    if (selectedTable && !selectedTable.is_locked) {
      const step = e.shiftKey ? 0.05 : 0.25;
      let sx = 0;
      let sy = 0;
      if (e.key === 'ArrowUp') sy = -step;
      else if (e.key === 'ArrowDown') sy = step;
      else if (e.key === 'ArrowLeft') sx = -step;
      else if (e.key === 'ArrowRight') sx = step;

      if (sx !== 0 || sy !== 0) {
        e.preventDefault();
        let dx = sx;
        let dy = sy;
        if (mapRotation === 90) {
          dx = sy;
          dy = -sx;
        } else if (mapRotation === 180) {
          dx = -sx;
          dy = -sy;
        } else if (mapRotation === 270) {
          dx = -sy;
          dy = sx;
        }
        handleNudgeSelected(dx, dy);
      }
    }
  };

  useEffect(() => {
    const listener = (e: KeyboardEvent) => keydownHandlerRef.current(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  const statusCounts = useMemo(() => {
    let free = 0;
    let active = 0;
    let delivered = 0;
    for (const t of draftTables) {
      const st = tableLiveMap[t.code]?.status || 'free';
      if (st === 'free') free++;
      else if (st === 'active') active++;
      else delivered++;
    }
    return { free, active, delivered };
  }, [draftTables, tableLiveMap]);

  const viewBox =
    mapRotation === 90 || mapRotation === 270
      ? '-0.85 -1.35 9.7 10.7'
      : '-1.35 -0.85 10.7 9.7';

  return (
    <div className="space-y-4">
      {/* Top Controls Bar */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Mode Switch */}
          <div className="inline-flex rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] p-1">
            <button
              type="button"
              onClick={() => {
                if (dirty || autoSaveState === 'pending') {
                  void flushAutoSave();
                }
                setMode('live');
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                mode === 'live' ? 'bg-[#1C1510] text-[#F2DFC4]' : 'text-[#6C5D50]'
              }`}
            >
              Live Booking
            </button>
            <button
              type="button"
              onClick={() => setMode('edit')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                mode === 'edit' ? 'bg-[#6B3E26] text-white' : 'text-[#6C5D50]'
              }`}
            >
              Edit Layout
            </button>
          </div>

          {/* 3-Color Live Status Legend */}
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1.5 text-emerald-800">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Free ({statusCounts.free})
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-800">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Order ({statusCounts.active})
            </span>
            <span className="inline-flex items-center gap-1.5 text-sky-800">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
              Delivered ({statusCounts.delivered})
            </span>
          </div>

          {/* Entire Map View Rotation (Live + Edit modes) */}
          <div className="inline-flex items-center overflow-hidden rounded-xl border border-[#E7DFD1] bg-[#FAF7F2]">
            <button
              type="button"
              onClick={() => rotateMapBy(-90)}
              className="p-1.5 text-[#6C5D50] transition hover:bg-white hover:text-[#1C1510]"
              title="Rotate entire map 90° left"
              aria-label="Rotate entire map 90 degrees left"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setAndPersistMapRotation(0)}
              className="min-w-[40px] border-x border-[#E7DFD1] px-2 py-1 tabular-nums text-[11px] font-bold text-[#1C1510] transition hover:bg-white"
              title="Click to reset map orientation to 0°"
            >
              {mapRotation}°
            </button>
            <button
              type="button"
              onClick={() => rotateMapBy(90)}
              className="p-1.5 text-[#6C5D50] transition hover:bg-white hover:text-[#1C1510]"
              title="Rotate entire map 90° right"
              aria-label="Rotate entire map 90 degrees right"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Edit Mode Actions */}
        {mode === 'edit' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setGridSnap((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold ${
                gridSnap
                  ? 'border-[#6B3E26] bg-[#FBF5EC] text-[#6B3E26]'
                  : 'border-[#E7DFD1] bg-white text-[#6C5D50]'
              }`}
            >
              <Grid className="h-3.5 w-3.5" /> 0.25m Grid
            </button>
            <button
              type="button"
              onClick={() => setWallSnap((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold ${
                wallSnap
                  ? 'border-[#6B3E26] bg-[#FBF5EC] text-[#6B3E26]'
                  : 'border-[#E7DFD1] bg-white text-[#6C5D50]'
              }`}
            >
              <Magnet className="h-3.5 w-3.5" /> Wall Snap
            </button>
            <button
              type="button"
              disabled={history.length === 0}
              onClick={handleUndo}
              className="rounded-lg border border-[#E7DFD1] bg-white p-1.5 text-[#1C1510] disabled:opacity-35"
              title="Undo"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={future.length === 0}
              onClick={handleRedo}
              className="rounded-lg border border-[#E7DFD1] bg-white p-1.5 text-[#1C1510] disabled:opacity-35"
              title="Redo"
            >
              <Redo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleRenumberSequential}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E7DFD1] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#6C5D50] hover:text-[#1C1510]"
              title="Renumber tables 1 to N without moving them"
            >
              <Hash className="h-3.5 w-3.5" /> Renumber 1–N
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E7DFD1] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#6C5D50] hover:text-[#1C1510]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              title={
                autoSaveState === 'error'
                  ? 'Click to retry auto-save'
                  : 'Changes auto-save automatically (Ctrl+S to force save now)'
              }
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition disabled:opacity-75 ${
                autoSaveState === 'error'
                  ? 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100'
                  : autoSaveState === 'saving' || autoSaveState === 'pending'
                    ? 'border-[#D49A45] bg-[#FBF5EC] text-[#6B3E26]'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              {autoSaveState === 'error' ? (
                <Save className="h-3.5 w-3.5" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              {autoSaveState === 'error'
                ? 'Save failed · Retry'
                : autoSaveState === 'saving' || autoSaveState === 'pending'
                  ? 'Auto-saving...'
                  : autoSaveState === 'saved'
                    ? 'Auto-saved'
                    : 'Auto-save On'}
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1510] px-4 py-1.5 text-xs font-semibold text-[#F2DFC4]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#D49A45]" />
          {feedback}
        </div>
      )}

      {/* Main Split: 2D SVG Floor Canvas + Right Inspector Panel */}
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        {/* SVG Canvas */}
        <div className="surface-card overflow-hidden rounded-3xl bg-[#FBF8F3] p-3 sm:p-5">
          <svg
            ref={svgRef}
            viewBox={viewBox}
            className="h-auto w-full select-none touch-none"
            onClick={() => setSelectedCode(null)}
          >
            <defs>
              <pattern id="egco-grid" width="0.5" height="0.5" patternUnits="userSpaceOnUse">
                <path
                  d="M 0.5 0 L 0 0 0 0.5"
                  fill="none"
                  stroke="#E7DFD1"
                  strokeWidth="0.025"
                />
              </pattern>
            </defs>

            <g ref={mapGroupRef} transform={`rotate(${mapRotation} 4 4)`}>
            {/* Full-Length 1m Back Pathway (x ∈ [-1, 0], y ∈ [0, 8]) */}
            <g pointerEvents="none">
              <rect
                x={BACK_PATHWAY_RECT.x}
                y={BACK_PATHWAY_RECT.y}
                width={BACK_PATHWAY_RECT.width}
                height={BACK_PATHWAY_RECT.height}
                fill="#EFE9DF"
                stroke="#C9BCA8"
                strokeWidth="0.045"
                strokeDasharray="0.16 0.12"
              />
              <line
                x1={BACK_PATHWAY_RECT.x + BACK_PATHWAY_RECT.width / 2}
                y1={0.25}
                x2={BACK_PATHWAY_RECT.x + BACK_PATHWAY_RECT.width / 2}
                y2={BACK_PATHWAY_RECT.height - 0.25}
                stroke="#C9BCA8"
                strokeWidth="0.025"
                strokeDasharray="0.2 0.2"
              />
              <text
                x={-0.5}
                y={1.9}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#6C5D50"
                fontSize="0.2"
                fontWeight="700"
                letterSpacing="0.03"
                transform={`rotate(${getWallLabelAngle(-90, mapRotation)} -0.5 1.9)`}
              >
                Back Pathway (1m)
              </text>
            </g>

            {/* Full-Length 1m Front Pathway (x ∈ [8, 9], y ∈ [0, 8]) */}
            <g pointerEvents="none">
              <rect
                x={FRONT_PATHWAY_RECT.x}
                y={FRONT_PATHWAY_RECT.y}
                width={FRONT_PATHWAY_RECT.width}
                height={FRONT_PATHWAY_RECT.height}
                fill="#EFE9DF"
                stroke="#C9BCA8"
                strokeWidth="0.045"
                strokeDasharray="0.16 0.12"
              />
              <line
                x1={FRONT_PATHWAY_RECT.x + FRONT_PATHWAY_RECT.width / 2}
                y1={0.25}
                x2={FRONT_PATHWAY_RECT.x + FRONT_PATHWAY_RECT.width / 2}
                y2={FRONT_PATHWAY_RECT.height - 0.25}
                stroke="#C9BCA8"
                strokeWidth="0.025"
                strokeDasharray="0.2 0.2"
              />
              <text
                x={8.5}
                y={1.9}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#6C5D50"
                fontSize="0.2"
                fontWeight="700"
                letterSpacing="0.03"
                transform={`rotate(${getWallLabelAngle(90, mapRotation)} 8.5 1.9)`}
              >
                Front Pathway (1m)
              </text>
            </g>

            {/* Floor Polygon Interior (8m × 8m) */}
            <path
              d={getPolygonPathD()}
              fill={mode === 'edit' ? 'url(#egco-grid)' : '#FFFFFF'}
              stroke="#1C1510"
              strokeWidth="0.1"
              strokeLinejoin="round"
            />
            {mode === 'edit' && (
              <path
                d={getPolygonPathD()}
                fill="#FFFFFF"
                fillOpacity="0.4"
                stroke="#1C1510"
                strokeWidth="0.1"
                strokeLinejoin="round"
                pointerEvents="none"
              />
            )}

            {/* Outdoor Zone Wash (top 8m × 3m, y = 0..3) */}
            <rect
              x={0.05}
              y={0.05}
              width={FLOOR_CORNERS.B.x - 0.1}
              height={INDOOR_OUTDOOR_SPLIT_Y - 0.05}
              fill="#F3EFE7"
              fillOpacity="0.72"
              pointerEvents="none"
            />

            {/* Outdoor Side-Wall Pathway Access Openings (connect Outdoor to 1m Back/Front Pathways) */}
            <g pointerEvents="none">
              <line x1={0} y1={0.8} x2={0} y2={2.2} stroke="#EFE9DF" strokeWidth="0.18" />
              <line x1={0} y1={0.8} x2={0} y2={2.2} stroke="#B5883B" strokeWidth="0.065" strokeDasharray="0.14 0.08" />
              <line x1={8} y1={0.8} x2={8} y2={2.2} stroke="#EFE9DF" strokeWidth="0.18" />
              <line x1={8} y1={0.8} x2={8} y2={2.2} stroke="#B5883B" strokeWidth="0.065" strokeDasharray="0.14 0.08" />
            </g>

            {/* Solid Full-Width Indoor / Outdoor Dividing Wall (NO direct indoor ↔ outdoor passage) */}
            <line
              x1={0}
              y1={INDOOR_OUTDOOR_SPLIT_Y}
              x2={FLOOR_CORNERS.B.x}
              y2={INDOOR_OUTDOOR_SPLIT_Y}
              stroke="#1C1510"
              strokeWidth="0.1"
              pointerEvents="none"
            />

            {/* Rectangular Counter (3.15m × 1.75m) in bottom-right corner */}
            <g pointerEvents="none">
              <rect
                x={COUNTER_RECT.x}
                y={COUNTER_RECT.y}
                width={COUNTER_RECT.width}
                height={COUNTER_RECT.height}
                rx={0.08}
                fill="#2A1F17"
                stroke="#B5883B"
                strokeWidth="0.065"
              />
              {/* Burnished brass L-shaped inner service edge (left & top) */}
              <path
                d={`M ${COUNTER_RECT.x + 0.12} ${COUNTER_RECT.y + COUNTER_RECT.height - 0.14} L ${COUNTER_RECT.x + 0.12} ${COUNTER_RECT.y + 0.12} L ${COUNTER_RECT.x + COUNTER_RECT.width - 0.14} ${COUNTER_RECT.y + 0.12}`}
                fill="none"
                stroke="#D49A45"
                strokeWidth="0.03"
                strokeOpacity="0.78"
              />
              <text
                x={COUNTER_LABEL_POS.x}
                y={COUNTER_LABEL_POS.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#F2DFC4"
                fontSize="0.24"
                fontWeight="800"
                letterSpacing="0.04"
                transform={`rotate(${-mapRotation} ${COUNTER_LABEL_POS.x} ${COUNTER_LABEL_POS.y})`}
              >
                COUNTER
              </text>
            </g>

            {/* Zone Watermark Labels */}
            <text
              x={4.0}
              y={0.55}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#9A8B7C"
              fontSize="0.22"
              fontWeight="700"
              letterSpacing="0.06"
              pointerEvents="none"
              transform={`rotate(${-mapRotation} 4 0.55)`}
            >
              OUTDOOR
            </text>
            <text
              x={4.0}
              y={3.55}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#9A8B7C"
              fontSize="0.22"
              fontWeight="700"
              letterSpacing="0.06"
              pointerEvents="none"
              transform={`rotate(${-mapRotation} 4 3.55)`}
            >
              INDOOR
            </text>

            {/* Architectural Openings (Clean labels, NO outer meter clutter) */}
            {ARCHITECTURAL_OPENINGS.map((op) => {
              const geo = getOpeningCoords(op);
              const color =
                op.kind === 'entrance'
                  ? '#B5883B'
                  : op.kind === 'kitchen'
                    ? '#6B3E26'
                    : '#475569';
              const labelPos =
                op.kind === 'back_door'
                  ? { x: geo.center.x - 0.44, y: geo.center.y }
                  : op.kind === 'entrance'
                    ? { x: geo.center.x + 0.46, y: geo.center.y }
                    : { x: geo.center.x, y: geo.center.y + 0.46 };

              const baseAngle =
                op.kind === 'back_door' ? -90 : op.kind === 'entrance' ? 90 : 0;
              const labelRotate = `rotate(${getWallLabelAngle(baseAngle, mapRotation)} ${labelPos.x} ${labelPos.y})`;

              return (
                <g key={op.id} pointerEvents="none">
                  <line
                    x1={geo.p1.x}
                    y1={geo.p1.y}
                    x2={geo.p2.x}
                    y2={geo.p2.y}
                    stroke="#FAF7F2"
                    strokeWidth="0.18"
                  />
                  <line
                    x1={geo.p1.x}
                    y1={geo.p1.y}
                    x2={geo.p2.x}
                    y2={geo.p2.y}
                    stroke={color}
                    strokeWidth="0.075"
                    strokeDasharray={op.kind === 'entrance' ? undefined : '0.14 0.08'}
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={color}
                    fontSize="0.22"
                    fontWeight="700"
                    transform={labelRotate}
                  >
                    {op.shortLabel}
                  </text>
                </g>
              );
            })}

            {/* Interactive Tables */}
            {draftTables.map((table) => {
              const live = tableLiveMap[table.code] || {
                status: 'free' as FloorTableStatus,
                session: null,
                orders: [],
                bill: 0,
              };
              const st = STATUS_STYLE[live.status];
              const isSelected = selectedCode === table.code;

              return (
                <g
                  key={table.code}
                  transform={`translate(${table.x}, ${table.y}) rotate(${table.rotation})`}
                  onPointerDown={(e) => handlePointerDownTable(e, table)}
                  onPointerMove={(e) => handlePointerMoveTable(e, table)}
                  onPointerUp={handlePointerUpTable}
                  onPointerCancel={handlePointerUpTable}
                  onClick={(e) => e.stopPropagation()}
                  className={
                    mode === 'edit'
                      ? table.is_locked
                        ? 'cursor-not-allowed'
                        : 'cursor-grab active:cursor-grabbing'
                      : 'cursor-pointer'
                  }
                >
                  {table.shape === 'round' ? (
                    <circle
                      r={table.width / 2}
                      fill={st.fill}
                      stroke={isSelected ? '#1C1510' : st.stroke}
                      strokeWidth={isSelected ? 0.08 : 0.05}
                    />
                  ) : (
                    <rect
                      x={-table.width / 2}
                      y={-table.depth / 2}
                      width={table.width}
                      height={table.depth}
                      rx={0.14}
                      fill={st.fill}
                      stroke={isSelected ? '#1C1510' : st.stroke}
                      strokeWidth={isSelected ? 0.08 : 0.05}
                    />
                  )}

                  {/* Counter-rotate label for readability */}
                  <g transform={`rotate(${-table.rotation - mapRotation})`}>
                    <text
                      y={-0.06}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={st.text}
                      fontSize="0.22"
                      fontWeight="800"
                    >
                      {table.label}
                    </text>
                    <text
                      y={0.16}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={st.text}
                      fontSize="0.14"
                      fontWeight="600"
                      opacity="0.82"
                    >
                      {table.capacity}S{table.is_locked && mode === 'edit' ? ' · 🔒' : ''}
                    </text>
                  </g>
                </g>
              );
            })}
            </g>
          </svg>
        </div>

        {/* Right Inspector Drawer */}
        <div className="space-y-4">
          {mode === 'edit' && (
            <div className="surface-card rounded-2xl p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A5B32]">
                Add Table Presets
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {([
                  { cap: 2, shape: 'round', label: '2-Seat Round' },
                  { cap: 4, shape: 'rect', label: '4-Seat Square' },
                  { cap: 6, shape: 'rect', label: '6-Seat Rect' },
                  { cap: 8, shape: 'rect', label: '8-Seat Group' },
                ] as const).map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => handleAddPreset(p.cap, p.shape)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] px-2.5 py-2 text-[11px] font-bold text-[#1C1510] transition hover:border-[#D49A45]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#6B3E26]" />
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!selectedTable ? (
            <div className="surface-card rounded-2xl p-6 text-center">
              <p className="font-display text-lg font-semibold text-[#1C1510]">
                Select a Table
              </p>
              <p className="mt-1 text-xs text-[#6C5D50]">
                {mode === 'live'
                  ? 'Click any table to seat walk-in guests, inspect live orders, or vacate.'
                  : 'Drag tables anywhere inside the floorplan or click one to rotate, align, or lock.'}
              </p>
            </div>
          ) : mode === 'live' ? (
            (() => {
              const info = tableLiveMap[selectedTable.code];
              const st = STATUS_STYLE[info.status];
              return (
                <div className="surface-card space-y-4 rounded-2xl p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-[#1C1510]">
                        Table {selectedTable.code}
                      </h3>
                      <p className="text-xs text-[#6C5D50] capitalize">
                        {selectedTable.capacity} seats · {selectedTable.zone}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${st.badgeBg}`}>
                      {st.label}
                    </span>
                  </div>

                  {info.session && (
                    <div className="rounded-xl bg-[#FAF7F2] p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 font-bold text-[#1C1510]">
                          <Users className="h-3.5 w-3.5 text-[#6B3E26]" />
                          {info.session.guest_count} Guests
                        </span>
                        <span className="tabular-nums text-sm font-extrabold text-[#6B3E26]">
                          {formatINR(info.bill)}
                        </span>
                      </div>
                      {info.session.guest_name && (
                        <p className="mt-1 text-[#6C5D50]">Guest: {info.session.guest_name}</p>
                      )}
                    </div>
                  )}

                  {info.orders.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A5B32]">
                        Active Tickets ({info.orders.length})
                      </p>
                      {info.orders.map((ord) => (
                        <div key={ord.id} className="rounded-xl border border-[#E7DFD1] p-2.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="tabular-nums font-bold text-[#1C1510]">
                              {ord.order_number}
                            </span>
                            <span className="tabular-nums font-bold text-[#6B3E26]">
                              {formatINR(ord.total)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#6C5D50]">
                            {ord.items.map((i) => `${i.quantity}× ${i.item_name}`).join(', ')}
                          </p>
                          {ord.status !== 'delivered' && (
                            <button
                              type="button"
                              onClick={() =>
                                void onAdvanceOrderStatus(
                                  ord.id,
                                  ord.status === 'received' ? 'in_kitchen' : 'delivered'
                                )
                              }
                              className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-[#6B3E26] py-1.5 text-[11px] font-bold text-white"
                            >
                              {ord.status === 'received' ? 'Send to Kitchen' : 'Mark Delivered'}
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {info.status === 'free' ? (
                    <div className="space-y-2.5 border-t border-[#E7DFD1] pt-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A5B32]">
                        Seat Walk-In Guests
                      </p>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={16}
                          value={walkInGuests}
                          onChange={(e) => setWalkInGuests(Math.max(1, parseInt(e.target.value, 10) || 1))}
                          className="w-20 rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] px-3 py-2 tabular-nums text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={walkInName}
                          onChange={(e) => setWalkInName(e.target.value)}
                          placeholder="Guest name (opt)"
                          className="flex-1 rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] px-3 py-2 text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await onSeatTable(selectedTable.code, walkInGuests, walkInName);
                          setWalkInName('');
                          showToast(`Seated ${walkInGuests}G at ${selectedTable.code}`);
                        }}
                        className="w-full rounded-xl bg-emerald-700 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                      >
                        Seat Walk-In Party
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={async () => {
                        await onVacateTable(selectedTable.code);
                        showToast(`Table ${selectedTable.code} cleared & free`);
                      }}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Vacate &amp; Clear Table
                    </button>
                  )}
                </div>
              );
            })()
          ) : (
            <div className="surface-card space-y-4 rounded-2xl p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#1C1510]">
                    {selectedTable.code}
                  </h3>
                  <p className="tabular-nums text-[11px] text-[#6C5D50]">
                    x:{selectedTable.x.toFixed(2)}m · y:{selectedTable.y.toFixed(2)}m
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleLock}
                  className={`rounded-lg p-2 ${
                    selectedTable.is_locked
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-[#FAF7F2] text-[#6C5D50]'
                  }`}
                  title={selectedTable.is_locked ? 'Unlock table' : 'Lock table'}
                >
                  {selectedTable.is_locked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                </button>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span className="text-[#6C5D50]">Rotation (0°–180°)</span>
                  <span className="tabular-nums text-[#6B3E26]">{selectedTable.rotation.toFixed(1)}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={180}
                  step={1}
                  disabled={selectedTable.is_locked}
                  value={selectedTable.rotation}
                  onChange={(e) => handleRotate(parseFloat(e.target.value))}
                  className="w-full accent-[#6B3E26]"
                />
              </div>

              <button
                type="button"
                disabled={selectedTable.is_locked}
                onClick={handleAlignSelectedWall}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FBF5EC] py-2 text-xs font-bold text-[#6B3E26] ring-1 ring-[#D49A45]/50 hover:bg-[#F2DFC4] disabled:opacity-40"
              >
                <AlignCenterHorizontal className="h-4 w-4" />
                Align to Nearest Wall
              </button>

              <div className="grid grid-cols-2 gap-2 border-t border-[#E7DFD1] pt-3">
                <button
                  type="button"
                  onClick={handleDuplicateSelected}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] py-2 text-xs font-bold text-[#1C1510]"
                >
                  <Copy className="h-3.5 w-3.5" /> Duplicate
                </button>
                <button
                  type="button"
                  onClick={handleDeleteSelected}
                  disabled={selectedTable.is_locked || draftTables.length <= 1}
                  title="Remove table (Delete)"
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 py-2 text-xs font-bold text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove (Del)
                </button>
              </div>
              <p className="text-center text-[10px] font-medium leading-relaxed text-[#9A8B7C]">
                Del remove · Arrows nudge · Ctrl+D duplicate · Ctrl+Z undo · Auto-save on
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
