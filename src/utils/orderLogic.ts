import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  MOODS_IMAGES,
  type MenuCategory,
  type MenuCategoryId,
  type MenuItem,
  type OrderType,
} from '../config/restaurantConfig';
import {generatedMenuPhoto} from './menuPhotos';

export interface CartItem {
  item: MenuItem;
  quantity: number;
  note: string;
}

export interface PickedLocation {
  lat: number;
  lng: number;
}

export interface CustomerForm {
  name: string;
  phone: string;
  address: string;
  tableNumber: string;
  notes: string;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
}

export interface BilingualMessage {
  ar: string;
  en: string;
}

export type CheckoutErrorField = 'name' | 'phone' | 'address' | 'cart';

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<CheckoutErrorField, BilingualMessage>>;
}

export type OrderStatusArabic =
  | 'جديد'
  | 'بيتحضّر'
  | 'جاهز'
  | 'في الطريق'
  | 'تم التسليم'
  | 'ملغي';

export const ACTIVE_ORDER_STATUS_STEPS: OrderStatusArabic[] = [
  'جديد',
  'بيتحضّر',
  'جاهز',
  'في الطريق',
  'تم التسليم',
];

export interface ActiveOrder {
  orderNumber: string;
  orderType: OrderType;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatusArabic;
  customer: CustomerForm;
  pickedLocation: PickedLocation | null;
  whatsappUrl: string;
  whatsappMessage: string;
  createdAtMs: number;
}

export type BackendOrderType = 'توصيل' | 'استلام' | 'داخل المطعم';

export interface OrderPostItemPayload {
  id: string;
  qty: number;
  note: string;
}

export interface OrderPostPayload {
  type: BackendOrderType;
  name: string;
  phone: string;
  address: string;
  lat: number | null;
  lng: number | null;
  note: string;
  zone: string;
  deliveryFee: number;
  items: OrderPostItemPayload[];
}

export interface DeliveryZone {
  name: string;
  fee: number;
  radiusKm: number;
  active: boolean;
}

export interface ResolvedDeliveryZoneResult {
  hasActiveZones: boolean;
  matchedZone: DeliveryZone | null;
  deliveryFee: number;
  outsideZones: boolean;
  distanceKm: number | null;
}

export interface SheetMenuItemRaw {
  id: string | number;
  name: string;
  desc?: string;
  price: number | string;
  cat?: string;
  img?: string;
  on?: boolean | string | number;
}

export interface SheetZoneRaw {
  name?: unknown;
  fee?: unknown;
  radiusKm?: unknown;
  active?: unknown;
}

export interface SheetHoursRange {
  open: string;
  close: string;
}

export interface SheetHours {
  weekdays: SheetHoursRange | null;
  weekend: SheetHoursRange | null;
}

export interface ParsedSheetMenu {
  menu: MenuItem[];
  categories: MenuCategory[];
  deliveryFee: number | null;
  minOrder: number | null;
  zones: DeliveryZone[];
  open: boolean;
  hours: SheetHours | null;
  forceOpen: boolean;
  prepMinutes: number | null;
}

export function parseSheetPrepMinutes(raw: unknown): number | null {
  if (raw === null || raw === undefined || typeof raw === 'boolean') {
    return null;
  }
  if (typeof raw === 'object') {
    return null;
  }
  const normalized = normalizeArabicDigits(String(raw)).trim();
  if (!normalized) {
    return null;
  }
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

export function isScriptConfigured(scriptUrl: string): boolean {
  const trimmed = (scriptUrl ?? '').trim();
  return Boolean(trimmed && trimmed !== 'PASTE_WEB_APP_URL_HERE');
}

export function normalizeArabicDigits(input: string): string {
  return input
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function normalizeEgyptianPhone(phone: string): string {
  return normalizeArabicDigits(phone).replace(/[\s\-()]/g, '').trim();
}

export function isValidEgyptianMobile(phone: string): boolean {
  const normalized = normalizeEgyptianPhone(phone);
  return /^01[0125]\d{8}$/.test(normalized);
}

export function addItemToCart(
  cart: CartItem[],
  item: MenuItem,
  note?: string
): CartItem[] {
  const existingIndex = cart.findIndex((entry) => entry.item.id === item.id);
  if (existingIndex === -1) {
    return [
      ...cart,
      {
        item,
        quantity: 1,
        note: (note ?? '').trim(),
      },
    ];
  }
  return cart.map((entry, idx) =>
    idx === existingIndex
      ? {
          ...entry,
          quantity: entry.quantity + 1,
          note: note !== undefined && note.trim() ? note.trim() : entry.note,
        }
      : entry
  );
}

export function updateCartItemQuantity(
  cart: CartItem[],
  itemId: string,
  delta: number
): CartItem[] {
  return cart
    .map((entry) =>
      entry.item.id === itemId
        ? { ...entry, quantity: entry.quantity + delta }
        : entry
    )
    .filter((entry) => entry.quantity > 0);
}

export function updateCartItemNote(
  cart: CartItem[],
  itemId: string,
  note: string
): CartItem[] {
  return cart.map((entry) =>
    entry.item.id === itemId ? { ...entry, note } : entry
  );
}

export function removeCartItem(cart: CartItem[], itemId: string): CartItem[] {
  return cart.filter((entry) => entry.item.id !== itemId);
}

export function calculateCartTotals(
  cart: CartItem[],
  orderType: OrderType,
  deliveryFeeEgp: number
): CartTotals {
  const itemCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = cart.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );
  const deliveryFee =
    itemCount > 0 && orderType === 'delivery' ? deliveryFeeEgp : 0;
  const total = subtotal + deliveryFee;

  return {
    itemCount,
    subtotal,
    deliveryFee,
    total,
  };
}

export function filterMenuItems(
  items: MenuItem[],
  activeCategory: MenuCategoryId,
  searchQuery: string
): MenuItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  if (!normalizedQuery) {
    return items.filter((item) => item.category === activeCategory);
  }
  return items.filter(
    (item) =>
      item.nameAr.toLowerCase().includes(normalizedQuery) ||
      item.nameEn.toLowerCase().includes(normalizedQuery) ||
      item.descriptionAr.toLowerCase().includes(normalizedQuery) ||
      item.descriptionEn.toLowerCase().includes(normalizedQuery)
  );
}

export type OpeningDayKey =
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday';

export interface OpeningHoursScheduleEntry {
  open: string;
  close: string;
  labelAr: string;
  labelEn: string;
}

export interface OpeningHoursConfig {
  timezone: string;
  manualOverride: 'auto' | 'open' | 'closed';
  schedule: Record<OpeningDayKey, OpeningHoursScheduleEntry>;
}

export interface DeliveryRadiusCheckResult {
  withinRadius: boolean;
  distanceKm: number | null;
}

const DAY_KEYS: OpeningDayKey[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

const WEEKDAY_NAME_TO_INDEX: Record<string, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

export function calculateDistanceKm(
  a: PickedLocation,
  b: PickedLocation
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return earthRadiusKm * c;
}

export function checkDeliveryRadius(
  customerLoc: PickedLocation | null,
  restaurantLoc: PickedLocation,
  radiusKm: number
): DeliveryRadiusCheckResult {
  if (
    !customerLoc ||
    !Number.isFinite(customerLoc.lat) ||
    !Number.isFinite(customerLoc.lng)
  ) {
    return { withinRadius: true, distanceKm: null };
  }

  const distanceKm = Number(
    calculateDistanceKm(customerLoc, restaurantLoc).toFixed(2)
  );
  return {
    withinRadius: distanceKm <= radiusKm,
    distanceKm,
  };
}

export function resolveDeliveryZone(params: {
  pickedLocation: PickedLocation | null;
  restaurantLocation: PickedLocation;
  zones: DeliveryZone[];
  fallbackFeeEgp: number;
}): ResolvedDeliveryZoneResult {
  const { pickedLocation, restaurantLocation, zones, fallbackFeeEgp } = params;

  const hasValidCoords =
    pickedLocation !== null &&
    Number.isFinite(pickedLocation.lat) &&
    Number.isFinite(pickedLocation.lng);

  const distanceKm = hasValidCoords
    ? Number(calculateDistanceKm(pickedLocation, restaurantLocation).toFixed(2))
    : null;

  const activeZones = (zones ?? [])
    .filter(
      (z) =>
        z.active &&
        Boolean(z.name.trim()) &&
        Number.isFinite(z.fee) &&
        z.fee >= 0 &&
        Number.isFinite(z.radiusKm) &&
        z.radiusKm > 0
    )
    .slice()
    .sort((a, b) => a.radiusKm - b.radiusKm);

  if (activeZones.length === 0) {
    return {
      hasActiveZones: false,
      matchedZone: null,
      deliveryFee: fallbackFeeEgp,
      outsideZones: false,
      distanceKm,
    };
  }

  if (!hasValidCoords || distanceKm === null) {
    return {
      hasActiveZones: true,
      matchedZone: null,
      deliveryFee: fallbackFeeEgp,
      outsideZones: false,
      distanceKm: null,
    };
  }

  const matchedZone = activeZones.find((z) => distanceKm <= z.radiusKm) ?? null;
  if (matchedZone) {
    return {
      hasActiveZones: true,
      matchedZone,
      deliveryFee: matchedZone.fee,
      outsideZones: false,
      distanceKm,
    };
  }

  return {
    hasActiveZones: true,
    matchedZone: null,
    deliveryFee: 0,
    outsideZones: true,
    distanceKm,
  };
}

export function parseTimeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return ((h % 24) + 24) % 24 * 60 + m;
}

export function getCairoClockParts(
  timezone: string,
  now: Date = new Date()
): { dayIndex: number; dayKey: OpeningDayKey; minutesOfDay: number } {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const weekdayPart =
    parts.find((p) => p.type === 'weekday')?.value.toLowerCase() ?? 'saturday';
  const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');

  const dayIndex = WEEKDAY_NAME_TO_INDEX[weekdayPart] ?? 6;
  const hour = ((rawHour % 24) + 24) % 24;

  return {
    dayIndex,
    dayKey: DAY_KEYS[dayIndex],
    minutesOfDay: hour * 60 + minute,
  };
}

export function isRestaurantOpenFromSchedule(
  openingHours: OpeningHoursConfig,
  now: Date = new Date()
): boolean {
  if (openingHours.manualOverride === 'open') return true;
  if (openingHours.manualOverride === 'closed') return false;

  const { dayIndex, dayKey, minutesOfDay } = getCairoClockParts(
    openingHours.timezone,
    now
  );

  // 1. Check today's shift
  const todayShift = openingHours.schedule[dayKey];
  const todayOpen = parseTimeToMinutes(todayShift.open);
  const todayClose = parseTimeToMinutes(todayShift.close);

  if (todayOpen < todayClose) {
    if (minutesOfDay >= todayOpen && minutesOfDay < todayClose) {
      return true;
    }
  } else {
    // Shift spans midnight into the next day
    if (minutesOfDay >= todayOpen) {
      return true;
    }
  }

  // 2. Check yesterday's after-midnight spillover into today's early morning
  const yesterdayKey = DAY_KEYS[(dayIndex + 6) % 7];
  const yesterdayShift = openingHours.schedule[yesterdayKey];
  const yOpen = parseTimeToMinutes(yesterdayShift.open);
  const yClose = parseTimeToMinutes(yesterdayShift.close);

  if (yClose <= yOpen && minutesOfDay < yClose) {
    return true;
  }

  return false;
}

export function resolveRestaurantOpenStatus(
  serverOpen: boolean | null,
  openingHours: OpeningHoursConfig,
  now: Date = new Date()
): boolean {
  if (openingHours.manualOverride === 'open') return true;
  if (openingHours.manualOverride === 'closed') return false;
  if (serverOpen !== null) return serverOpen;
  return isRestaurantOpenFromSchedule(openingHours, now);
}

export function parseHoursRange(rawRange: unknown): SheetHoursRange | null {
  if (typeof rawRange !== 'string') return null;
  const normalized = normalizeArabicDigits(rawRange).trim();
  const match = /^(\d{1,2}):(\d{2})\s*[-–—]\s*(\d{1,2}):(\d{2})$/.exec(normalized);
  if (!match) return null;

  const openH = Number(match[1]);
  const openM = Number(match[2]);
  const rawCloseH = Number(match[3]);
  const closeM = Number(match[4]);

  if (
    !Number.isInteger(openH) ||
    !Number.isInteger(openM) ||
    !Number.isInteger(rawCloseH) ||
    !Number.isInteger(closeM) ||
    openH < 0 ||
    openH > 23 ||
    openM < 0 ||
    openM > 59 ||
    rawCloseH < 0 ||
    rawCloseH > 24 ||
    closeM < 0 ||
    closeM > 59 ||
    (rawCloseH === 24 && closeM !== 0)
  ) {
    return null;
  }

  const closeH = rawCloseH === 24 ? 0 : rawCloseH;
  if (openH === closeH && openM === closeM) return null;

  return {
    open: `${String(openH).padStart(2, '0')}:${String(openM).padStart(2, '0')}`,
    close: `${String(closeH).padStart(2, '0')}:${String(closeM).padStart(2, '0')}`,
  };
}

export function parseSheetHours(rawHours: unknown): SheetHours | null {
  if (!rawHours || typeof rawHours !== 'object') return null;
  const h = rawHours as { weekdays?: unknown; weekend?: unknown };
  const weekdays = parseHoursRange(h.weekdays);
  const weekend = parseHoursRange(h.weekend);
  if (!weekdays && !weekend) return null;
  return { weekdays, weekend };
}

export function parseForceOpenFlag(rawForceOpen: unknown): boolean {
  if (rawForceOpen === true || rawForceOpen === 1) return true;
  if (typeof rawForceOpen === 'string') {
    const normalized = rawForceOpen.trim().toLowerCase();
    return (
      normalized === 'true' ||
      normalized === 'نعم' ||
      normalized === 'yes' ||
      normalized === '1'
    );
  }
  return false;
}

export function buildOpeningHoursFromSheet(
  baseOpeningHours: OpeningHoursConfig,
  sheetHours: SheetHours | null
): OpeningHoursConfig {
  if (!sheetHours) return baseOpeningHours;

  const applyRange = (
    entry: OpeningHoursScheduleEntry,
    range: SheetHoursRange | null
  ): OpeningHoursScheduleEntry =>
    range ? { ...entry, open: range.open, close: range.close } : entry;

  return {
    timezone: baseOpeningHours.timezone,
    manualOverride: baseOpeningHours.manualOverride,
    schedule: {
      saturday: applyRange(baseOpeningHours.schedule.saturday, sheetHours.weekdays),
      sunday: applyRange(baseOpeningHours.schedule.sunday, sheetHours.weekdays),
      monday: applyRange(baseOpeningHours.schedule.monday, sheetHours.weekdays),
      tuesday: applyRange(baseOpeningHours.schedule.tuesday, sheetHours.weekdays),
      wednesday: applyRange(baseOpeningHours.schedule.wednesday, sheetHours.weekdays),
      thursday: applyRange(baseOpeningHours.schedule.thursday, sheetHours.weekend),
      friday: applyRange(baseOpeningHours.schedule.friday, sheetHours.weekend),
    },
  };
}

export function computeRestaurantOpenFromSheet(params: {
  parsedMenu: Pick<ParsedSheetMenu, 'hours' | 'forceOpen'> | null;
  baseOpeningHours: OpeningHoursConfig;
  now?: Date;
}): { open: boolean; effectiveOpeningHours: OpeningHoursConfig } {
  const { parsedMenu, baseOpeningHours, now = new Date() } = params;
  const effectiveOpeningHours = buildOpeningHoursFromSheet(
    baseOpeningHours,
    parsedMenu?.hours ?? null
  );

  if (baseOpeningHours.manualOverride === 'closed') {
    return { open: false, effectiveOpeningHours };
  }
  if (baseOpeningHours.manualOverride === 'open' || parsedMenu?.forceOpen === true) {
    return { open: true, effectiveOpeningHours };
  }

  return {
    open: isRestaurantOpenFromSchedule(effectiveOpeningHours, now),
    effectiveOpeningHours,
  };
}

export function formatOpeningTimeLabel(
  hhmm: string,
  lang: 'ar' | 'en'
): string {
  const [hStr, mStr] = hhmm.split(':');
  const hour24 = ((Number(hStr) % 24) + 24) % 24;
  const minute = String(Number(mStr) || 0).padStart(2, '0');
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

  if (lang === 'en') {
    const suffix = hour24 < 12 ? 'AM' : 'PM';
    return `${hour12}:${minute} ${suffix}`;
  }

  if (hour24 < 5) {
    return `${hour12}:${minute} بعد منتصف الليل`;
  }
  if (hour24 < 12) {
    return `${hour12}:${minute} صباحاً`;
  }
  return `${hour12}:${minute} مساءً`;
}

export function getNextOpeningMessage(
  openingHours: OpeningHoursConfig,
  lang: 'ar' | 'en',
  now: Date = new Date()
): string {
  const { dayIndex, dayKey, minutesOfDay } = getCairoClockParts(
    openingHours.timezone,
    now
  );
  const todayShift = openingHours.schedule[dayKey];
  const todayOpenMin = parseTimeToMinutes(todayShift.open);

  if (openingHours.manualOverride === 'closed') {
    const openLabel = formatOpeningTimeLabel(todayShift.open, lang);
    return lang === 'ar'
      ? `مغلق مؤقتاً — مواعيد العمل المعتادة تبدأ الساعة ${openLabel}`
      : `Temporarily closed — regular hours start at ${openLabel}`;
  }

  if (minutesOfDay < todayOpenMin) {
    const openLabel = formatOpeningTimeLabel(todayShift.open, lang);
    return lang === 'ar'
      ? `يفتح اليوم الساعة ${openLabel}`
      : `Opens today at ${openLabel}`;
  }

  const tomorrowKey = DAY_KEYS[(dayIndex + 1) % 7];
  const tomorrowShift = openingHours.schedule[tomorrowKey];
  const tomorrowOpenLabel = formatOpeningTimeLabel(tomorrowShift.open, lang);

  return lang === 'ar'
    ? `يفتح غداً (${tomorrowShift.labelAr}) الساعة ${tomorrowOpenLabel}`
    : `Opens tomorrow (${tomorrowShift.labelEn}) at ${tomorrowOpenLabel}`;
}

export function validateCheckout(
  customer: CustomerForm,
  orderType: OrderType,
  cart: CartItem[],
  pickedLocation: PickedLocation | null = null,
  deliveryRadiusOptions?: {
    restaurantLocation: PickedLocation;
    radiusKm?: number;
    zones?: DeliveryZone[];
    fallbackFeeEgp?: number;
    minOrderEgp?: number;
  }
): CheckoutValidationResult {
  const errors: Partial<Record<CheckoutErrorField, BilingualMessage>> = {};

  if (cart.length === 0) {
    errors.cart = {
      ar: 'السلة فارغة، أضف أصنافاً من المنيو أولاً.',
      en: 'Your cart is empty. Please add items from the menu first.',
    };
  } else if (
    orderType === 'delivery' &&
    deliveryRadiusOptions?.minOrderEgp &&
    deliveryRadiusOptions.minOrderEgp > 0
  ) {
    const subtotal = cart.reduce(
      (sum, entry) => sum + entry.item.price * entry.quantity,
      0
    );
    if (subtotal < deliveryRadiusOptions.minOrderEgp) {
      errors.cart = {
        ar: `الحد الأدنى لطلب التوصيل هو ${deliveryRadiusOptions.minOrderEgp} ج.م.`,
        en: `Minimum delivery order is ${deliveryRadiusOptions.minOrderEgp} EGP.`,
      };
    }
  }

  if (customer.name.trim().length < 2) {
    errors.name = {
      ar: 'يرجى كتابة الاسم (حرفان على الأقل).',
      en: 'Please enter your name (at least 2 characters).',
    };
  }

  if (!isValidEgyptianMobile(customer.phone)) {
    errors.phone = {
      ar: 'يرجى إدخال رقم موبايل مصري صحيح (11 رقماً يبدأ بـ 010 أو 011 أو 012 أو 015).',
      en: 'Please enter a valid Egyptian mobile number (010, 011, 012, or 015).',
    };
  }

  const hasPickedPin =
    pickedLocation !== null &&
    Number.isFinite(pickedLocation.lat) &&
    Number.isFinite(pickedLocation.lng);

  if (orderType === 'delivery' && !hasPickedPin) {
    errors.address = {
      ar: 'يرجى تحديد موقعك باستخدام زر GPS أو بتحريك الدبوس على الخريطة للتوصيل.',
      en: 'Please pick your location using GPS or by moving the pin on the map for delivery.',
    };
  } else if (orderType === 'delivery' && hasPickedPin && deliveryRadiusOptions) {
    if (deliveryRadiusOptions.zones !== undefined) {
      const zoneResult = resolveDeliveryZone({
        pickedLocation,
        restaurantLocation: deliveryRadiusOptions.restaurantLocation,
        zones: deliveryRadiusOptions.zones,
        fallbackFeeEgp: deliveryRadiusOptions.fallbackFeeEgp ?? 0,
      });
      if (zoneResult.outsideZones) {
        errors.address = {
          ar: 'الموقع بره مناطق التوصيل',
          en: 'Location is outside delivery zones',
        };
      }
    } else if (
      deliveryRadiusOptions.radiusKm !== undefined &&
      Number.isFinite(deliveryRadiusOptions.radiusKm)
    ) {
      const radiusCheck = checkDeliveryRadius(
        pickedLocation,
        deliveryRadiusOptions.restaurantLocation,
        deliveryRadiusOptions.radiusKm
      );
      if (!radiusCheck.withinRadius) {
        errors.address = {
          ar: `عذراً، هذا العنوان خارج نطاق التوصيل المتاح حالياً (${radiusCheck.distanceKm} كم من المطعم، والحد الأقصى ${deliveryRadiusOptions.radiusKm} كم).`,
          en: `Sorry, this address is outside our delivery radius (${radiusCheck.distanceKm} km away; max ${deliveryRadiusOptions.radiusKm} km).`,
        };
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function mapOrderTypeToBackend(orderType: OrderType): BackendOrderType {
  switch (orderType) {
    case 'delivery':
      return 'توصيل';
    case 'takeaway':
      return 'استلام';
    case 'dine-in':
      return 'داخل المطعم';
  }
}

export function buildOrderPayload(params: {
  orderType: OrderType;
  customer: CustomerForm;
  pickedLocation: PickedLocation | null;
  cart: CartItem[];
  zone?: string;
  deliveryFee?: number;
}): OrderPostPayload {
  const { orderType, customer, pickedLocation, cart, zone, deliveryFee } = params;
  const noteParts: string[] = [];
  if (orderType === 'dine-in' && customer.tableNumber.trim()) {
    noteParts.push(`طاولة: ${customer.tableNumber.trim()}`);
  }
  if (customer.notes.trim()) {
    noteParts.push(customer.notes.trim());
  }

  return {
    type: mapOrderTypeToBackend(orderType),
    name: customer.name.trim(),
    phone: normalizeEgyptianPhone(customer.phone),
    address: orderType === 'delivery' ? customer.address.trim() : '',
    lat: orderType === 'delivery' && pickedLocation ? pickedLocation.lat : null,
    lng: orderType === 'delivery' && pickedLocation ? pickedLocation.lng : null,
    note: noteParts.join(' | '),
    zone: orderType === 'delivery' ? (zone ?? '').trim() : '',
    deliveryFee:
      orderType === 'delivery' &&
      deliveryFee !== undefined &&
      Number.isFinite(deliveryFee)
        ? Number(deliveryFee)
        : 0,
    // Send ONLY item id, qty, and note — never prices
    items: cart.map((entry) => ({
      id: entry.item.id,
      qty: entry.quantity,
      note: entry.note.trim(),
    })),
  };
}

const BUILTIN_ITEM_IMAGE_BY_ID = new Map(
  MENU_ITEMS.map((item) => [item.id, item.image])
);

export function resolveFallbackMenuImage(
  id: string,
  categoryId: string,
  name: string
): string {
  const known = BUILTIN_ITEM_IMAGE_BY_ID.get(id);
  if (known) return known;

  const haystack = `${categoryId} ${name}`.toLowerCase();
  if (/(برجر|ساندوتش|تورتيلا|كلوب|burger|sandwich|wrap|club)/.test(haystack)) {
    return MOODS_IMAGES.smashBurger;
  }
  if (/(بيتزا|معجنات|كالزوني|pizza|calzone)/.test(haystack)) {
    return MOODS_IMAGES.artisanPizza;
  }
  if (
    /(حلويات|وافل|مولتن|كريب|تشيز كيك|سينابون|براونيز|مشروبات|كافيه|لاتيه|موهيتو|سموزي|ميلك شيك|كابتشينو|قهوة|dessert|waffle|cake|crepe|drink|latte|mojito|coffee)/.test(
      haystack
    )
  ) {
    return MOODS_IMAGES.dessertDrinks;
  }
  if (/(ستيك|فيليه|steak|fillet)/.test(haystack)) {
    return MOODS_IMAGES.heroFeast;
  }
  return MOODS_IMAGES.mainGrill;
}

export function parseSheetMenuResponse(raw: unknown): ParsedSheetMenu | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as {
    menu?: unknown;
    deliveryFee?: unknown;
    minOrder?: unknown;
    zones?: unknown;
    open?: unknown;
    hours?: unknown;
    forceOpen?: unknown;
    prepMinutes?: unknown;
    prepTimeMinutes?: unknown;
    estimatedPrepMinutes?: unknown;
    estimatedMinutes?: unknown;
    settings?: Record<string, unknown>;
    [key: string]: unknown;
  };

  if (!Array.isArray(data.menu)) return null;

  const menu: MenuItem[] = [];
  const categorySet = new Map<string, MenuCategory>();

  for (const row of data.menu) {
    if (!row || typeof row !== 'object') continue;
    const item = row as SheetMenuItemRaw;
    const onFlag = item.on;
    const isEnabled =
      onFlag !== false &&
      onFlag !== 0 &&
      String(onFlag).trim().toLowerCase() !== 'false' &&
      String(onFlag).trim() !== '0';
    if (!isEnabled) continue;

    const id = String(item.id ?? '').trim();
    const name = String(item.name ?? '').trim();
    if (!id || !name) continue;

    const categoryId = String(item.cat ?? 'عام').trim() || 'عام';
    const knownCat = MENU_CATEGORIES.find(
      (c) => c.id === categoryId || c.labelAr === categoryId || c.labelEn === categoryId
    );
    if (!categorySet.has(categoryId)) {
      categorySet.set(categoryId, {
        id: categoryId,
        labelAr: knownCat ? knownCat.labelAr : categoryId,
        labelEn: knownCat ? knownCat.labelEn : categoryId,
      });
    }

    const parsedPrice = Number(item.price);
    const trimmedImg = item.img ? String(item.img).trim() : '';
    menu.push({
      id,
      category: categoryId,
      nameAr: name,
      nameEn: name,
      descriptionAr: String(item.desc ?? '').trim(),
      descriptionEn: String(item.desc ?? '').trim(),
      price: Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0,
      image: trimmedImg || generatedMenuPhoto(name),
    });
  }

  const rawFee = Number(data.deliveryFee);
  const deliveryFee =
    data.deliveryFee !== undefined &&
    data.deliveryFee !== null &&
    data.deliveryFee !== '' &&
    Number.isFinite(rawFee) &&
    rawFee >= 0
      ? rawFee
      : null;

  const rawMinOrder = Number(data.minOrder);
  const minOrder =
    data.minOrder !== undefined &&
    data.minOrder !== null &&
    data.minOrder !== '' &&
    Number.isFinite(rawMinOrder) &&
    rawMinOrder >= 0
      ? rawMinOrder
      : null;

  const zones: DeliveryZone[] = [];
  if (Array.isArray(data.zones)) {
    for (const rawZone of data.zones) {
      if (!rawZone || typeof rawZone !== 'object') continue;
      const z = rawZone as SheetZoneRaw;
      const zoneName = String(z.name ?? '').trim();
      const zoneFee = Number(z.fee);
      const zoneRadiusKm = Number(z.radiusKm);
      const activeFlag = z.active;
      const isActive =
        activeFlag === undefined ||
        (activeFlag !== false &&
          activeFlag !== 0 &&
          String(activeFlag).trim().toLowerCase() !== 'false' &&
          String(activeFlag).trim() !== '0');

      if (
        zoneName &&
        Number.isFinite(zoneFee) &&
        zoneFee >= 0 &&
        Number.isFinite(zoneRadiusKm) &&
        zoneRadiusKm > 0
      ) {
        zones.push({
          name: zoneName,
          fee: zoneFee,
          radiusKm: zoneRadiusKm,
          active: isActive,
        });
      }
    }
  }

  const hours = parseSheetHours(data.hours);
  const forceOpen = parseForceOpenFlag(data.forceOpen);

  const settingsObj =
    data.settings && typeof data.settings === 'object' && !Array.isArray(data.settings)
      ? (data.settings as Record<string, unknown>)
      : null;
  const rawPrepValue =
    data['الوقت المتوقع للتحضير (دقيقة)'] ??
    data.estimatedPrepMinutes ??
    data.prepTimeMinutes ??
    data.prepMinutes ??
    data.estimatedMinutes ??
    settingsObj?.['الوقت المتوقع للتحضير (دقيقة)'] ??
    settingsObj?.estimatedPrepMinutes ??
    settingsObj?.prepTimeMinutes ??
    settingsObj?.prepMinutes;
  const prepMinutes = parseSheetPrepMinutes(rawPrepValue);

  const isClosed =
    !forceOpen &&
    (data.open === false ||
      data.open === 0 ||
      String(data.open).trim().toLowerCase() === 'false' ||
      String(data.open).trim() === '0');

  return {
    menu,
    categories: Array.from(categorySet.values()),
    deliveryFee,
    minOrder,
    zones,
    open: !isClosed,
    hours,
    forceOpen,
    prepMinutes,
  };
}

export function isTerminalOrderStatus(status: string): boolean {
  return status === 'تم التسليم' || status === 'ملغي';
}

export function getOrderStatusStepIndex(status: string): number {
  return ACTIVE_ORDER_STATUS_STEPS.indexOf(status as OrderStatusArabic);
}

export function normalizeBackendStatus(rawStatus: unknown): OrderStatusArabic {
  const s = String(rawStatus ?? '').trim();
  if (
    s === 'جديد' ||
    s === 'بيتحضّر' ||
    s === 'جاهز' ||
    s === 'في الطريق' ||
    s === 'تم التسليم' ||
    s === 'ملغي'
  ) {
    return s;
  }
  return 'جديد';
}

export async function fetchMenuFromScript(
  scriptUrl: string,
  timeoutMs = 5500,
  fetchFn: typeof fetch = fetch
): Promise<ParsedSheetMenu> {
  if (!isScriptConfigured(scriptUrl)) {
    throw new Error('SCRIPT_NOT_CONFIGURED');
  }

  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const separator = scriptUrl.includes('?') ? '&' : '?';
    const response = await fetchFn(`${scriptUrl}${separator}action=menu&t=${Date.now()}`, {
      method: 'GET',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }
    const json = await response.json();
    const parsed = parseSheetMenuResponse(json);
    if (!parsed || parsed.menu.length === 0) {
      throw new Error('EMPTY_SHEET_MENU');
    }
    return parsed;
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export async function submitOrderToScript(
  scriptUrl: string,
  payload: OrderPostPayload,
  fetchFn: typeof fetch = fetch
): Promise<{ ok: true; id: string; total: number }> {
  if (!isScriptConfigured(scriptUrl)) {
    throw new Error(
      'لم يتم ربط رابط السيرفر (SCRIPT_URL) بعد. يرجى إضافته أو التأكيد عبر واتساب.'
    );
  }

  const response = await fetchFn(scriptUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain',
    },
    body: JSON.stringify(payload),
  });

  let data: { ok?: boolean; id?: string | number; total?: number | string; error?: string } = {};
  try {
    data = (await response.json()) as typeof data;
  } catch {
    throw new Error('حدث خطأ غير متوقع أثناء قراءة رد السيرفر. حاول مرة أخرى.');
  }

  if (!response.ok || data.error || !data.ok) {
    throw new Error(
      data.error
        ? String(data.error)
        : 'تعذر إرسال الطلب حالياً. يرجى المحاولة مرة أخرى أو استخدام واتساب.'
    );
  }

  return {
    ok: true,
    id: String(data.id ?? ''),
    total: Number(data.total ?? 0),
  };
}

export async function fetchOrderStatusFromScript(
  scriptUrl: string,
  orderId: string,
  fetchFn: typeof fetch = fetch
): Promise<OrderStatusArabic | null> {
  if (!isScriptConfigured(scriptUrl) || !orderId) return null;
  const separator = scriptUrl.includes('?') ? '&' : '?';
  const url = `${scriptUrl}${separator}action=status&id=${encodeURIComponent(orderId)}&t=${Date.now()}`;
  const response = await fetchFn(url, { method: 'GET' });
  if (!response.ok) return null;
  const data = (await response.json()) as { status?: string; error?: string };
  if (data.error || !data.status) return null;
  return normalizeBackendStatus(data.status);
}

export function buildWhatsAppOrderMessage(params: {
  orderNumber: string;
  orderType: OrderType;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  customer: CustomerForm;
  pickedLocation?: PickedLocation | null;
}): string {
  const {
    orderNumber,
    orderType,
    items,
    subtotal,
    deliveryFee,
    total,
    customer,
    pickedLocation,
  } = params;

  const lines: string[] = [
    `*طلب جديد من MOODS Restaurant & Cafe*`,
    `رقم الطلب: *${orderNumber}*`,
    `نوع الطلب: ${mapOrderTypeToBackend(orderType)}`,
    ``,
    `*تفاصيل الأصناف:*`,
  ];

  items.forEach((entry, index) => {
    const lineTotal = entry.item.price * entry.quantity;
    lines.push(
      `${index + 1}. ${entry.quantity} × ${entry.item.nameAr} (${lineTotal} ج.م)`
    );
    if (entry.note.trim()) {
      lines.push(`   ↳ ملاحظة: ${entry.note.trim()}`);
    }
  });

  lines.push(``);
  lines.push(`المجموع الفرعي: ${subtotal} ج.م`);
  if (orderType === 'delivery') {
    lines.push(`رسوم التوصيل: حسب المنطقة`);
  }
  lines.push(`*الإجمالي المطلوب: ${total} ج.م*`);
  lines.push(``);
  lines.push(`*بيانات العميل:*`);
  lines.push(`الاسم: ${customer.name.trim()}`);
  lines.push(`رقم الموبايل: ${normalizeEgyptianPhone(customer.phone)}`);

  if (orderType === 'delivery' && customer.address.trim()) {
    lines.push(`العنوان: ${customer.address.trim()}`);
  }
  if (orderType === 'delivery' && pickedLocation) {
    lines.push(
      `الموقع على الخريطة: https://maps.google.com/?q=${pickedLocation.lat.toFixed(6)},${pickedLocation.lng.toFixed(6)}`
    );
  }
  if (orderType === 'dine-in' && customer.tableNumber.trim()) {
    lines.push(`رقم الطاولة: ${customer.tableNumber.trim()}`);
  }
  if (customer.notes.trim()) {
    lines.push(`ملاحظات إضافية: ${customer.notes.trim()}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(
  whatsappNumber: string,
  message: string
): string {
  const cleanNumber = whatsappNumber.replace(/[^0-9A-Za-z]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
