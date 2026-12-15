import { useEffect, useState, type FormEvent } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Send,
  AlertCircle,
  Loader2,
  MessageCircle,
} from 'lucide-react';
import {
  RESTAURANT_CONFIG,
  type Language,
  type OrderType,
} from '../config/restaurantConfig';
import { getCopy } from '../config/translations';
import {
  buildOrderPayload,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateCartTotals,
  computeRestaurantOpenFromSheet,
  fetchMenuFromScript,
  getNextOpeningMessage,
  resolveDeliveryZone,
  submitOrderToScript,
  validateCheckout,
  type ActiveOrder,
  type CartItem,
  type CheckoutErrorField,
  type CustomerForm,
  type DeliveryZone,
  type OpeningHoursConfig,
  type PickedLocation,
} from '../utils/orderLogic';
import { SafeImage } from './SafeImage';
import { LocationPicker } from './LocationPicker';

interface CartDrawerProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  orderType: OrderType;
  deliveryFeeEgp: number;
  minOrderEgp: number;
  zones: DeliveryZone[];
  isRestaurantOpen: boolean;
  nextOpenText: string;
  onUpdateOpenStatus: (open: boolean, hours?: OpeningHoursConfig) => void;
  pickedLocation: PickedLocation | null;
  onChangeLocation: (coords: PickedLocation) => void;
  addressText: string;
  onChangeAddressText: (text: string) => void;
  onSelectOrderType: (type: OrderType) => void;
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onUpdateNote: (itemId: string, note: string) => void;
  onRemoveItem: (itemId: string) => void;
  onOrderSubmitted: (order: ActiveOrder) => void;
}

const INITIAL_CUSTOMER: Omit<CustomerForm, 'address'> = {
  name: '',
  phone: '',
  tableNumber: '',
  notes: '',
};

export function CartDrawer({
  lang,
  isOpen,
  onClose,
  cart,
  orderType,
  deliveryFeeEgp,
  minOrderEgp,
  zones,
  isRestaurantOpen,
  nextOpenText,
  onUpdateOpenStatus,
  pickedLocation,
  onChangeLocation,
  addressText,
  onChangeAddressText,
  onSelectOrderType,
  onUpdateQuantity,
  onUpdateNote,
  onRemoveItem,
  onOrderSubmitted,
}: CartDrawerProps) {
  const copy = getCopy(lang);
  const [customerFields, setCustomerFields] = useState(INITIAL_CUSTOMER);
  const [errors, setErrors] = useState<
    Partial<Record<CheckoutErrorField, { ar: string; en: string }>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const zoneResolution =
    orderType === 'delivery'
      ? resolveDeliveryZone({
          pickedLocation,
          restaurantLocation: RESTAURANT_CONFIG.restaurantLocation,
          zones,
          fallbackFeeEgp: deliveryFeeEgp,
        })
      : {
          hasActiveZones: false,
          matchedZone: null,
          deliveryFee: 0,
          outsideZones: false,
          distanceKm: null,
        };

  const isMissingDeliveryLocation =
    orderType === 'delivery' &&
    (!pickedLocation ||
      !Number.isFinite(pickedLocation.lat) ||
      !Number.isFinite(pickedLocation.lng));

  const activeDeliveryFee =
    orderType === 'delivery'
      ? isMissingDeliveryLocation || zoneResolution.outsideZones
        ? 0
        : zoneResolution.matchedZone
          ? zoneResolution.matchedZone.fee
          : deliveryFeeEgp
      : 0;

  const totals = calculateCartTotals(cart, orderType, activeDeliveryFee);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isOutOfDeliveryRadius =
    orderType === 'delivery' && zoneResolution.outsideZones;

  const isBelowMinOrder =
    orderType === 'delivery' &&
    minOrderEgp > 0 &&
    totals.subtotal < minOrderEgp;

  const fullCustomer: CustomerForm = {
    ...customerFields,
    address: addressText,
  };

  const backupWhatsappMessage = buildWhatsAppOrderMessage({
    orderNumber: 'تأكيد مبدئي',
    orderType,
    items: cart,
    subtotal: totals.subtotal,
    deliveryFee: totals.deliveryFee,
    total: totals.total,
    customer: fullCustomer,
    pickedLocation,
  });
  const backupWhatsappUrl = buildWhatsAppUrl(
    RESTAURANT_CONFIG.whatsappNumber,
    backupWhatsappMessage
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !isRestaurantOpen ||
      isMissingDeliveryLocation ||
      isOutOfDeliveryRadius ||
      isBelowMinOrder ||
      isSubmitting
    ) {
      return;
    }

    setServerError(null);
    const validation = validateCheckout(
      fullCustomer,
      orderType,
      cart,
      pickedLocation,
      {
        restaurantLocation: RESTAURANT_CONFIG.restaurantLocation,
        zones,
        fallbackFeeEgp: deliveryFeeEgp,
        minOrderEgp,
      }
    );
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      // Re-check live open state at the moment of checkout before sending POST
      let latestMenu: Awaited<ReturnType<typeof fetchMenuFromScript>> | null =
        null;
      try {
        latestMenu = await fetchMenuFromScript(RESTAURANT_CONFIG.SCRIPT_URL);
      } catch {
        latestMenu = null;
      }

      const statusAtCheckout = computeRestaurantOpenFromSheet({
        parsedMenu: latestMenu,
        baseOpeningHours: RESTAURANT_CONFIG.openingHours,
      });

      if (!statusAtCheckout.open) {
        onUpdateOpenStatus(false, statusAtCheckout.effectiveOpeningHours);
        const latestNextOpen = getNextOpeningMessage(
          statusAtCheckout.effectiveOpeningHours,
          lang
        );
        setServerError(`${copy.cart.closedNotice} — ${latestNextOpen}`);
        return;
      }

      const payload = buildOrderPayload({
        orderType,
        customer: fullCustomer,
        pickedLocation,
        cart,
        zone: zoneResolution.matchedZone?.name ?? '',
        deliveryFee: totals.deliveryFee,
      });

      const result = await submitOrderToScript(
        RESTAURANT_CONFIG.SCRIPT_URL,
        payload
      );

      const finalTotal =
        Number.isFinite(result.total) && result.total > 0
          ? result.total
          : totals.total;

      const whatsappMessage = buildWhatsAppOrderMessage({
        orderNumber: result.id,
        orderType,
        items: cart,
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        total: finalTotal,
        customer: fullCustomer,
        pickedLocation,
      });

      const activeOrder: ActiveOrder = {
        orderNumber: result.id,
        orderType,
        items: cart,
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        total: finalTotal,
        status: 'جديد',
        customer: fullCustomer,
        pickedLocation,
        whatsappUrl: buildWhatsAppUrl(
          RESTAURANT_CONFIG.whatsappNumber,
          whatsappMessage
        ),
        whatsappMessage,
        createdAtMs: Date.now(),
      };

      setCustomerFields(INITIAL_CUSTOMER);
      onOrderSubmitted(activeOrder);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء إرسال الطلب، يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const orderTypeOptions: Array<{ value: OrderType; label: string }> = [
    { value: 'delivery', label: copy.orderType.deliveryTitle },
    { value: 'takeaway', label: copy.orderType.takeawayTitle },
    { value: 'dine-in', label: copy.orderType.dineInTitle },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      data-testid="cart-drawer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FFF6E9] text-[#1B1B1F] h-full shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="bg-[#1B1B1F] text-[#FFF6E9] px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F5B700]" aria-hidden="true" />
            <h2 id="cart-drawer-title" className="font-display text-xl font-bold">
              {copy.cart.title}
            </h2>
            <span className="tabular-nums text-xs font-bold bg-[#DF3E20] text-white px-2 py-0.5 rounded-md">
              {totals.itemCount}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.cart.close}
            className="p-2 rounded-lg text-[#FFF6E9]/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Content */}
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#1B1B1F]/10 flex items-center justify-center mb-4">
              <ShoppingBag className="w-8 h-8 text-[#DF3E20]" aria-hidden="true" />
            </div>
            <h3 className="font-display text-2xl font-bold mb-2">
              {copy.cart.emptyTitle}
            </h3>
            <p className="text-sm text-[#1B1B1F]/70 mb-6 max-w-xs">
              {copy.cart.emptyDesc}
            </p>
            <a
              href="#menu"
              onClick={onClose}
              className="px-6 py-3 rounded-xl bg-[#DF3E20] hover:bg-[#C93216] text-white font-bold text-sm transition-colors"
            >
              {copy.cart.browseMenu}
            </a>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {!isRestaurantOpen && (
              <div
                role="alert"
                data-testid="cart-closed-banner"
                className="rounded-xl bg-[#DF3E20]/15 border border-[#DF3E20]/35 px-4 py-3 text-sm font-bold text-[#9F240D] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {copy.cart.closedNotice} — {nextOpenText}
                </span>
              </div>
            )}

            {/* Order Type Segmented Switch inside Cart */}
            <div className="bg-white rounded-xl p-1.5 border border-[#1B1B1F]/10 grid grid-cols-3 gap-1">
              {orderTypeOptions.map((opt) => {
                const active = orderType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onSelectOrderType(opt.value);
                      if (opt.value !== 'delivery') {
                        setErrors((prev) => ({ ...prev, address: undefined }));
                      }
                    }}
                    className={`py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'bg-[#1B1B1F] text-[#F5B700]'
                        : 'text-[#1B1B1F]/75 hover:text-[#1B1B1F]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Cart Items List */}
            <div className="space-y-3" data-testid="cart-items-list">
              {cart.map((entry) => {
                const name =
                  lang === 'ar' ? entry.item.nameAr : entry.item.nameEn;
                const lineTotal = entry.item.price * entry.quantity;
                return (
                  <div
                    key={entry.item.id}
                    className="bg-white rounded-xl p-3.5 border border-[#1B1B1F]/10 shadow-xs space-y-2.5"
                  >
                    <div className="flex items-start gap-3">
                      <SafeImage
                        src={entry.item.image}
                        alt={
                          lang === 'ar'
                            ? `صورة توضيحية: ${name}`
                            : `Illustrative photo: ${name}`
                        }
                        width={64}
                        height={64}
                        loading="lazy"
                        className="w-16 h-16 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-sm text-[#1B1B1F] leading-snug">
                            {name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(entry.item.id)}
                            aria-label={`${copy.cart.removeItem} ${name}`}
                            className="text-[#1B1B1F]/45 hover:text-[#DF3E20] p-1 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-1 bg-[#FFF6E9] rounded-lg p-0.5 border border-[#1B1B1F]/10">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(entry.item.id, -1)}
                              aria-label={
                                lang === 'ar'
                                  ? `تقليل ${name}`
                                  : `Decrease ${name}`
                              }
                              className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-white cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="w-6 text-center text-xs font-extrabold tabular-nums">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={!isRestaurantOpen}
                              onClick={() => onUpdateQuantity(entry.item.id, 1)}
                              aria-label={
                                lang === 'ar'
                                  ? `زيادة ${name}`
                                  : `Increase ${name}`
                              }
                              className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="text-sm font-extrabold tabular-nums text-[#1B1B1F]">
                            {lineTotal} {copy.menu.currency}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Editable per-item note */}
                    <div>
                      <input
                        type="text"
                        value={entry.note}
                        onChange={(e) =>
                          onUpdateNote(entry.item.id, e.target.value)
                        }
                        placeholder={copy.menu.notePlaceholder}
                        aria-label={`${copy.cart.itemNoteLabel} - ${name}`}
                        className="w-full text-xs bg-[#FFF6E9]/70 border border-[#1B1B1F]/10 rounded-lg px-3 py-1.5 text-[#1B1B1F] placeholder:text-[#1B1B1F]/40 focus:outline-none focus:ring-1 focus:ring-[#FF5A3C]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Price Summary */}
            <div className="bg-white rounded-xl p-4 border border-[#1B1B1F]/10 space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#1B1B1F]/80">
                <span>{copy.cart.subtotal}</span>
                <span className="font-bold tabular-nums">
                  {totals.subtotal} {copy.menu.currency}
                </span>
              </div>
              {orderType === 'delivery' && zoneResolution.matchedZone && (
                <div
                  data-testid="cart-matched-zone"
                  className="flex items-center justify-between text-emerald-700 font-semibold"
                >
                  <span>{copy.cart.zoneLabel}</span>
                  <span>{zoneResolution.matchedZone.name}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-[#1B1B1F]/80">
                <span>{copy.cart.deliveryFee}</span>
                <span data-testid="cart-delivery-fee" className="font-bold tabular-nums">
                  {orderType === 'delivery'
                    ? isMissingDeliveryLocation
                      ? copy.cart.deliveryFeeByZone
                      : isOutOfDeliveryRadius
                        ? '—'
                        : `${totals.deliveryFee} ${copy.menu.currency}`
                    : copy.cart.free}
                </span>
              </div>
              <div className="pt-2 border-t border-[#1B1B1F]/10 flex items-center justify-between text-base font-extrabold text-[#1B1B1F]">
                <span>{copy.cart.total}</span>
                <span data-testid="cart-total-amount" className="tabular-nums text-[#DF3E20]">
                  {totals.total} {copy.menu.currency}
                </span>
              </div>
            </div>

            {/* Checkout Form */}
            <form
              id="checkout-form"
              onSubmit={handleSubmit}
              noValidate
              className="bg-white rounded-xl p-4 border border-[#1B1B1F]/10 space-y-4"
            >
              <h3 className="font-display text-lg font-bold text-[#1B1B1F]">
                {copy.cart.checkoutTitle}
              </h3>

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-bold text-[#1B1B1F] mb-1"
                >
                  {copy.cart.nameLabel}
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerFields.name}
                  onChange={(e) => {
                    setCustomerFields((prev) => ({ ...prev, name: e.target.value }));
                    if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                  }}
                  placeholder={copy.cart.namePlaceholder}
                  className="w-full rounded-xl bg-[#FFF6E9]/60 border border-[#1B1B1F]/15 px-3.5 py-2.5 text-sm text-[#1B1B1F] focus:outline-none focus:ring-2 focus:ring-[#FF5A3C]"
                />
                {errors.name && (
                  <p
                    role="alert"
                    className="mt-1 text-xs font-semibold text-[#DF3E20] flex items-center gap-1"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.name[lang]}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-bold text-[#1B1B1F] mb-1"
                >
                  {copy.cart.phoneLabel}
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  dir="ltr"
                  value={customerFields.phone}
                  onChange={(e) => {
                    setCustomerFields((prev) => ({ ...prev, phone: e.target.value }));
                    if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                  }}
                  placeholder={copy.cart.phonePlaceholder}
                  className="w-full rounded-xl bg-[#FFF6E9]/60 border border-[#1B1B1F]/15 px-3.5 py-2.5 text-sm text-[#1B1B1F] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#FF5A3C]"
                />
                {errors.phone && (
                  <p
                    role="alert"
                    className="mt-1 text-xs font-semibold text-[#DF3E20] flex items-center gap-1"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.phone[lang]}</span>
                  </p>
                )}
              </div>

              {orderType === 'dine-in' && (
                <div>
                  <label
                    htmlFor="checkout-table"
                    className="block text-xs font-bold text-[#1B1B1F] mb-1"
                  >
                    {copy.cart.tableLabel}
                  </label>
                  <input
                    id="checkout-table"
                    type="text"
                    value={customerFields.tableNumber}
                    onChange={(e) =>
                      setCustomerFields((prev) => ({
                        ...prev,
                        tableNumber: e.target.value,
                      }))
                    }
                    placeholder={copy.cart.tablePlaceholder}
                    className="w-full rounded-xl bg-[#FFF6E9]/60 border border-[#1B1B1F]/15 px-3.5 py-2.5 text-sm text-[#1B1B1F] focus:outline-none focus:ring-2 focus:ring-[#FF5A3C]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="checkout-notes"
                  className="block text-xs font-bold text-[#1B1B1F] mb-1"
                >
                  {copy.cart.notesLabel}
                </label>
                <input
                  id="checkout-notes"
                  type="text"
                  value={customerFields.notes}
                  onChange={(e) =>
                    setCustomerFields((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder={copy.cart.notesPlaceholder}
                  className="w-full rounded-xl bg-[#FFF6E9]/60 border border-[#1B1B1F]/15 px-3.5 py-2.5 text-sm text-[#1B1B1F] focus:outline-none focus:ring-2 focus:ring-[#FF5A3C]"
                />
              </div>

              {orderType === 'delivery' && (
                <LocationPicker
                  lang={lang}
                  pickedLocation={pickedLocation}
                  onChangeLocation={(coords) => {
                    onChangeLocation(coords);
                    if (errors.address) {
                      setErrors((p) => ({ ...p, address: undefined }));
                    }
                  }}
                  addressText={addressText}
                  onChangeAddressText={onChangeAddressText}
                  zones={zones}
                  fallbackDeliveryFee={deliveryFeeEgp}
                />
              )}

              {isMissingDeliveryLocation && (
                <div
                  role="alert"
                  data-testid="cart-missing-location-alert"
                  className="rounded-xl bg-[#DF3E20]/12 border border-[#DF3E20]/35 p-3 text-xs font-bold text-[#9F240D] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{copy.cart.missingLocationAlert}</span>
                </div>
              )}

              {isOutOfDeliveryRadius && (
                <div
                  role="alert"
                  data-testid="cart-out-of-radius-error"
                  className="rounded-xl bg-[#DF3E20]/15 border border-[#DF3E20]/35 p-3 text-xs font-bold text-[#9F240D] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p>{copy.cart.outsideZonesAlert}</p>
                    {zoneResolution.distanceKm !== null && (
                      <p className="font-semibold mt-0.5">
                        {copy.locationPicker.distanceFromRestaurant}:{' '}
                        <span className="tabular-nums">{zoneResolution.distanceKm}</span>{' '}
                        {copy.locationPicker.kmUnit}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {isBelowMinOrder && (
                <div
                  role="alert"
                  data-testid="cart-min-order-alert"
                  className="rounded-xl bg-[#DF3E20]/12 border border-[#DF3E20]/35 p-3 text-xs font-bold text-[#9F240D] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {copy.cart.minOrderAlertPrefix} {minOrderEgp} {copy.menu.currency}
                  </span>
                </div>
              )}

              {serverError && (
                <div
                  role="alert"
                  data-testid="checkout-server-error"
                  className="rounded-xl bg-[#DF3E20]/10 border border-[#DF3E20]/30 p-3 text-xs font-semibold text-[#9F240D] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{serverError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={
                  !isRestaurantOpen ||
                  isMissingDeliveryLocation ||
                  isOutOfDeliveryRadius ||
                  isBelowMinOrder ||
                  isSubmitting
                }
                data-testid="submit-order-button"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#DF3E20] hover:bg-[#C93216] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-base transition-colors cursor-pointer shadow-md shadow-[#FF5A3C]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B1B1F]"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {isSubmitting
                    ? copy.cart.submittingOrder
                    : copy.cart.submitOrder}
                </span>
              </button>

              {isRestaurantOpen &&
                !isMissingDeliveryLocation &&
                !isOutOfDeliveryRadius &&
                !isBelowMinOrder && (
                  <a
                    href={backupWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#1B1B1F]/15 hover:bg-[#FFF6E9] text-[#1B1B1F] text-xs font-bold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#DF3E20]" aria-hidden="true" />
                    <span>{copy.cart.whatsappBackupBtn}</span>
                  </a>
                )}

              <p className="text-xs text-center text-[#1B1B1F]/65">
                {copy.cart.whatsappHint}
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
