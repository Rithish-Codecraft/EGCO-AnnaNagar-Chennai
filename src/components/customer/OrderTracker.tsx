import { CheckCircle2, ChefHat, ClipboardCheck, ReceiptText, X } from 'lucide-react';
import { formatINR, formatISTTime } from '../../lib/time';
import type { Order, OrderStatus } from '../../types';

interface OrderTrackerProps {
  open: boolean;
  tableCode: string;
  orders: Order[];
  runningBill: number;
  onClose: () => void;
}

const STAGES: Array<{ id: OrderStatus; label: string; icon: typeof ClipboardCheck }> = [
  { id: 'received', label: 'Order Received', icon: ClipboardCheck },
  { id: 'in_kitchen', label: 'In Kitchen', icon: ChefHat },
  { id: 'delivered', label: 'Order Delivered', icon: CheckCircle2 },
];

function stageIndex(status: OrderStatus): number {
  return STAGES.findIndex((s) => s.id === status);
}

export function OrderTracker({ open, tableCode, orders, runningBill, onClose }: OrderTrackerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1C1510]/60 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAF7F2] shadow-2xl">
        <div className="brand-luxury-surface flex items-start justify-between px-5 py-4 text-[#FAF7F2]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D49A45]">
              Live Kitchen Sync
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold">
              Table {tableCode} Orders
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-1.5 text-white transition hover:bg-white/20"
            aria-label="Close tracker"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {orders.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center">
              <p className="font-display text-lg font-semibold text-[#1C1510]">No active tickets yet</p>
              <p className="mt-1 text-xs text-[#6C5D50]">
                Once you place an order, live status updates appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const idx = stageIndex(order.status);
                return (
                  <div key={order.id} className="surface-card rounded-2xl p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="tabular-nums text-sm font-extrabold text-[#1C1510]">
                          {order.order_number}
                        </span>
                        <span className="ml-2 tabular-nums text-[11px] text-[#6C5D50]">
                          {formatISTTime(order.created_at)}
                        </span>
                      </div>
                      <span className="tabular-nums text-sm font-extrabold text-[#6B3E26]">
                        {formatINR(order.total)}
                      </span>
                    </div>

                    {/* 3-Stage Live Stepper */}
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {STAGES.map((stage, sIdx) => {
                        const done = sIdx <= idx;
                        const active = sIdx === idx && order.status !== 'delivered';
                        return (
                          <div key={stage.id} className="flex flex-col items-center text-center">
                            <div
                              className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                                done
                                  ? active
                                    ? 'border-[#D49A45] bg-[#6B3E26] text-[#F2DFC4] ring-4 ring-[#D49A45]/25'
                                    : 'border-[#6B3E26] bg-[#6B3E26] text-white'
                                  : 'border-[#E7DFD1] bg-[#FAF7F2] text-[#9A8B7C]'
                              }`}
                            >
                              <stage.icon className="h-4 w-4" />
                            </div>
                            <span
                              className={`mt-1.5 text-[10px] font-bold leading-tight ${
                                done ? 'text-[#1C1510]' : 'text-[#9A8B7C]'
                              }`}
                            >
                              {stage.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Ordered items */}
                    <div className="mt-4 space-y-1.5 border-t border-[#E7DFD1] pt-3">
                      {order.items.map((it, i) => (
                        <div key={i} className="flex items-start justify-between gap-2 text-xs">
                          <span className="text-[#1C1510]">
                            <span className="mr-1.5 inline-flex h-4 min-w-[20px] items-center justify-center rounded bg-[#FBF5EC] px-1 tabular-nums text-[10px] font-bold text-[#6B3E26]">
                              {it.quantity}×
                            </span>
                            {it.item_name}
                          </span>
                          <span className="shrink-0 tabular-nums font-semibold text-[#6C5D50]">
                            {formatINR(it.line_total)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="border-t border-[#E7DFD1] bg-[#FFFFFF] px-5 py-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6C5D50]">
              <ReceiptText className="h-4 w-4 text-[#6B3E26]" />
              Running Table Bill
            </span>
            <span className="tabular-nums text-lg font-extrabold text-[#1C1510]">
              {formatINR(runningBill)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[#6C5D50]">
            Pay at the counter or with your host when ready.
          </p>
        </div>
      </div>
    </div>
  );
}
