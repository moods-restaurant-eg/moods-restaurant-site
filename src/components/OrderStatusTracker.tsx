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

  const progressPercent =
    activeStepIndex <= 0
      ? '20%'
      : activeStepIndex === 1
        ? '40%'
        : activeStepIndex === 2
          ? '60%'
          : activeStepIndex === 3
            ? '80%'
            : '100%';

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
      className="bg-[#1B1B1F] text-[#FFF6E9] py-12 sm:py-14 border-y border-[#F5B700]/30"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 animate-fade-up">
        <div className="bg-[#25252B] rounded-2xl p-6 sm:p-8 border border-white/10 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-bold text-[#F5B700] mb-1.5">
                <span>
                  {copy.tracker.orderNumberLabel}:{' '}
                  <span data-testid="tracker-order-id" className="tabular-nums">
                    {activeOrder.orderNumber}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {copy.tracker.totalLabel}:{' '}
                  <span data-testid="tracker-order-total" className="tabular-nums">
                    {activeOrder.total} {copy.menu.currency}
                  </span>
                </span>
              </div>
              <h2
                id="order-tracker-heading"
                className="font-display text-2xl sm:text-3xl font-extrabold text-[#FFF6E9]"
              >
                {copy.tracker.sectionTitle}
              </h2>
            </div>

            {hasPrepMinutes && (
              <div
                data-testid="tracker-prep-time"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B1B1F] border border-white/10 text-sm shrink-0"
              >
                <Clock className="w-4 h-4 text-[#FF5A3C]" aria-hidden="true" />
                <span className="text-[#FFF6E9]/80">
                  {copy.tracker.estimatedTimeLabel}:
                </span>
                <strong className="tabular-nums text-[#F5B700]">
                  {prepMinutes} {copy.tracker.minutes}
                </strong>
              </div>
            )}
          </div>

          {/* 5-Stage Progress Bar or Cancelled State */}
          {isCancelled ? (
            <div
              role="alert"
              data-testid="tracker-cancelled-state"
              className="my-8 rounded-2xl bg-[#DF3E20]/15 border border-[#DF3E20]/40 p-6 flex items-center gap-4"
            >
              <XCircle className="w-10 h-10 text-[#FF5A3C] shrink-0" aria-hidden="true" />
              <div>
                <p className="font-display text-xl font-bold text-[#FFF6E9]">
                  {copy.tracker.statusCancelled}
                </p>
                <p className="text-sm text-[#FFF6E9]/80 mt-1">
                  {copy.tracker.cancelledMessage}
                </p>
              </div>
            </div>
          ) : (
            <div className="py-8">
              <div className="grid grid-cols-5 gap-2 sm:gap-4 relative">
                {ACTIVE_ORDER_STATUS_STEPS.map((stepKey, idx) => {
                  const { label, Icon } =
                    stepLabels[stepKey as Exclude<OrderStatusArabic, 'ملغي'>];
                  const isCompleted = activeStepIndex >= idx;
                  const isCurrent = activeStepIndex === idx;
                  return (
                    <div
                      key={stepKey}
                      data-testid={`tracker-step-${idx}`}
                      className="flex flex-col items-center text-center relative"
                    >
                      <div
                        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center mb-2.5 transition-all duration-300 ${
                          isCurrent
                            ? 'bg-[#DF3E20] text-white ring-4 ring-[#FF5A3C]/25 scale-105'
                            : isCompleted
                              ? 'bg-[#F5B700] text-[#1B1B1F]'
                              : 'bg-[#1B1B1F] text-[#FFF6E9]/40 border border-white/10'
                        }`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span
                        className={`text-[11px] sm:text-sm font-bold leading-snug ${
                          isCompleted ? 'text-[#FFF6E9]' : 'text-[#FFF6E9]/45'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Progress track bar */}
              <div className="mt-5 h-2 rounded-full bg-[#1B1B1F] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#DF3E20] to-[#F5B700] transition-all duration-500"
                  style={{ width: progressPercent }}
                />
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#FFF6E9]/70">
                <span data-testid="tracker-current-status" className="font-bold text-[#F5B700]">
                  {status}
                </span>
                <span>
                  {isPolling
                    ? copy.tracker.pollingActive
                    : copy.tracker.pollingStopped}
                </span>
              </div>
            </div>
          )}

          {/* Secondary backup WhatsApp confirmation + Copy + New order */}
          <div className="pt-5 border-t border-white/10 flex flex-wrap items-center gap-3">
            <a
              href={activeOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="tracker-whatsapp-link"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1B1B1F] hover:bg-black/60 border border-[#F5B700]/40 text-[#F5B700] text-sm font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{copy.tracker.openWhatsappBtn}</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1B1B1F] hover:bg-black/60 border border-white/15 text-[#FFF6E9] text-sm font-semibold transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 text-[#F5B700]" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{copied ? copy.tracker.copiedMsg : copy.tracker.copyMsgBtn}</span>
            </button>

            <button
              type="button"
              onClick={onStartNewOrder}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-[#FFF6E9]/75 hover:text-[#FFF6E9] text-sm font-semibold transition-colors cursor-pointer ms-auto"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{copy.tracker.newOrderBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
