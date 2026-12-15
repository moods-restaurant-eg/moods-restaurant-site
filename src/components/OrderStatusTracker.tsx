import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChefHat,
  PackageCheck,
  Truck,
  Sparkles,
  XCircle,
  Clock,
  MessageCircle,
  Copy,
  Check,
  RotateCcw,
} from 'lucide-react';
import {
  RESTAURANT_CONFIG,
  type Language,
} from '../config/restaurantConfig';
import { getCopy } from '../config/translations';
import {
  ACTIVE_ORDER_STATUS_STEPS,
  fetchOrderStatusFromScript,
  getOrderStatusStepIndex,
  isTerminalOrderStatus,
  type ActiveOrder,
  type OrderStatusArabic,
} from '../utils/orderLogic';

interface OrderStatusTrackerProps {
  lang: Language;
  activeOrder: ActiveOrder;
  prepMinutes?: number | null;
  onStartNewOrder: () => void;
}

const THREE_HOURS_MS = 3 * 60 * 60 * 1000;
const POLL_INTERVAL_MS = 5000;

export function OrderStatusTracker({
  lang,
  activeOrder,
  prepMinutes = null,
  onStartNewOrder,
}: OrderStatusTrackerProps) {
  const copy = getCopy(lang);
  const [status, setStatus] = useState<OrderStatusArabic>(activeOrder.status);
  const [isPolling, setIsPolling] = useState<boolean>(
    !isTerminalOrderStatus(activeOrder.status)
  );
  const [copied, setCopied] = useState(false);

  // Poll SCRIPT_URL + "?action=status&id=ORDER_ID" every 5 seconds until terminal or 3 hours
  useEffect(() => {
    setStatus(activeOrder.status);
    if (isTerminalOrderStatus(activeOrder.status)) {
      setIsPolling(false);
      return;
    }

    setIsPolling(true);
    let stopped = false;

    const pollOnce = async () => {
      if (stopped) return;
      if (Date.now() - activeOrder.createdAtMs >= THREE_HOURS_MS) {
        stopped = true;
        setIsPolling(false);
        return;
      }

      try {
        const latest = await fetchOrderStatusFromScript(
          RESTAURANT_CONFIG.SCRIPT_URL,
          activeOrder.orderNumber
        );
        if (stopped || !latest) return;
        setStatus(latest);
        if (isTerminalOrderStatus(latest)) {
          stopped = true;
          setIsPolling(false);
        }
      } catch {
        // Keep polling quietly on transient network hiccups until 3-hour cap
      }
    };

    const intervalId = window.setInterval(pollOnce, POLL_INTERVAL_MS);
    const maxTimeoutId = window.setTimeout(() => {
      stopped = true;
      setIsPolling(false);
      window.clearInterval(intervalId);
    }, THREE_HOURS_MS);

    return () => {
      stopped = true;
      window.clearInterval(intervalId);
      window.clearTimeout(maxTimeoutId);
    };
  }, [activeOrder.orderNumber, activeOrder.createdAtMs, activeOrder.status]);

  const hasPrepMinutes =
    typeof prepMinutes === 'number' &&
    Number.isFinite(prepMinutes) &&
    prepMinutes > 0;

  const isCancelled = status === 'ملغي';
  const activeStepIndex = getOrderStatusStepIndex(status);

  const stepLabels: Record<
    Exclude<OrderStatusArabic, 'ملغي'>,
    { label: string; Icon: typeof CheckCircle2 }
  > = {
    جديد: { label: copy.tracker.statusNew, Icon: CheckCircle2 },
    بيتحضّر: { label: copy.tracker.statusPreparing, Icon: ChefHat },
    جاهز: { label: copy.tracker.statusReady, Icon: PackageCheck },
    'في الطريق': { label: copy.tracker.statusOnTheWay, Icon: Truck },
    'تم التسليم': { label: copy.tracker.statusDelivered, Icon: Sparkles },
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeOrder.whatsappMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <section
      id="order-tracker"
      data-testid="order-status-tracker"
      aria-labelledby="order-tracker-heading"
      className="bg-[#1B1B1F] text-[#FFF6E9] py-10 sm:py-14 border-y border-white/10"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="bg-[#24242A] rounded-2xl p-5 sm:p-7 border border-white/10 space-y-5 shadow-lg">
          {/* Top Line: Order ID & Total & optional Prep Time */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-white/80">
              <span>
                {copy.tracker.orderNumberLabel}:{' '}
                <strong data-testid="tracker-order-id" className="text-white font-extrabold tabular-nums">
                  {activeOrder.orderNumber}
                </strong>
              </span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span>
                {copy.tracker.totalLabel}:{' '}
                <strong data-testid="tracker-order-total" className="text-white font-extrabold tabular-nums">
                  {activeOrder.total} {copy.menu.currency}
                </strong>
              </span>
            </div>

            {hasPrepMinutes && (
              <div
                data-testid="tracker-prep-time"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-white/85"
              >
                <Clock className="w-3.5 h-3.5 text-[#DF3E20]" aria-hidden="true" />
                <span>{copy.tracker.estimatedTimeLabel}:</span>
                <strong className="text-[#DF3E20] font-bold tabular-nums">
                  {prepMinutes} {copy.tracker.minutes}
                </strong>
              </div>
            )}
          </div>

          {/* Single Calm Status Line */}
          {isCancelled ? (
            <div
              role="alert"
              data-testid="tracker-cancelled-state"
              className="rounded-xl bg-[#DF3E20]/15 border border-[#DF3E20]/30 p-4 flex items-center gap-3"
            >
              <XCircle className="w-6 h-6 text-[#DF3E20] shrink-0" aria-hidden="true" />
              <div className="text-xs sm:text-sm">
                <p className="font-bold text-white">
                  {copy.tracker.statusCancelled}
                </p>
                <p className="text-white/70 mt-0.5">
                  {copy.tracker.cancelledMessage}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Status Header: Title + Current Status badge */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#DF3E20] shrink-0 animate-pulse" aria-hidden="true" />
                  <h2 id="order-tracker-heading" className="font-display text-base sm:text-lg font-bold text-white">
                    {copy.tracker.sectionTitle}
                  </h2>
                </div>

                <div className="inline-flex items-center gap-2 text-xs">
                  <span
                    data-testid="tracker-current-status"
                    className="px-2.5 py-1 rounded-md bg-[#DF3E20] text-white font-extrabold text-xs"
                  >
                    {status}
                  </span>
                  <span className="text-white/50 text-[11px] hidden sm:inline">
                    {isPolling ? copy.tracker.pollingActive : copy.tracker.pollingStopped}
                  </span>
                </div>
              </div>

              {/* Clean compact stages list */}
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2 pt-1">
                {ACTIVE_ORDER_STATUS_STEPS.map((stepKey, idx) => {
                  const { label } =
                    stepLabels[stepKey as Exclude<OrderStatusArabic, 'ملغي'>];
                  const isCompleted = activeStepIndex >= idx;
                  const isCurrent = activeStepIndex === idx;

                  return (
                    <div
                      key={stepKey}
                      data-testid={`tracker-step-${idx}`}
                      className="flex flex-col items-center gap-1.5 text-center"
                    >
                      <div
                        className={`h-1.5 w-full rounded-full transition-all duration-300 ${
                          isCurrent
                            ? 'bg-[#DF3E20]'
                            : isCompleted
                              ? 'bg-white'
                              : 'bg-white/15'
                        }`}
                      />
                      <span
                        className={`text-[10px] sm:text-xs font-semibold truncate max-w-full ${
                          isCurrent
                            ? 'text-[#DF3E20] font-bold'
                            : isCompleted
                              ? 'text-white'
                              : 'text-white/40'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Single Dominant Next Action + Secondary links */}
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-2.5">
            <a
              href={activeOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="tracker-whatsapp-link"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#DF3E20] hover:bg-[#C93216] text-white text-xs sm:text-sm font-bold transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{copy.tracker.openWhatsappBtn}</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{copied ? copy.tracker.copiedMsg : copy.tracker.copyMsgBtn}</span>
            </button>

            <button
              type="button"
              onClick={onStartNewOrder}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-white/60 hover:text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer ms-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.tracker.newOrderBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
