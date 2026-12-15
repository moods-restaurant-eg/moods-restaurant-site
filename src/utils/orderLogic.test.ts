import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addItemToCart,
  buildOrderPayload,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateCartTotals,
  calculateDistanceKm,
  checkDeliveryRadius,
  computeRestaurantOpenFromSheet,
  filterMenuItems,
  getNextOpeningMessage,
  getOrderStatusStepIndex,
  isRestaurantOpenFromSchedule,
  isTerminalOrderStatus,
  isValidEgyptianMobile,
  normalizeArabicDigits,
  normalizeEgyptianPhone,
  parseForceOpenFlag,
  parseHoursRange,
  parseSheetHours,
  parseSheetMenuResponse,
  parseSheetPrepMinutes,
  removeCartItem,
  resolveDeliveryZone,
  resolveRestaurantOpenStatus,
  submitOrderToScript,
  updateCartItemNote,
  updateCartItemQuantity,
  validateCheckout,
} from './orderLogic';
import { MENU_ITEMS, RESTAURANT_CONFIG } from '../config/restaurantConfig';

const sampleBurger = MENU_ITEMS.find((item) => item.id === 'burger-double-smash')!;
const sampleDrink = MENU_ITEMS.find((item) => item.id === 'drink-iced-caramel-latte')!;

test('menu contains at least 6 items for every single built-in category', () => {
  const categories = [
    'offers',
    'mains',
    'burgers',
    'pizza',
    'appetizers',
    'desserts',
    'drinks',
  ] as const;
  for (const cat of categories) {
    const count = MENU_ITEMS.filter((item) => item.category === cat).length;
    assert.ok(count >= 6, `Expected >= 6 items in ${cat}, got ${count}`);
  }
});

test('Egyptian mobile validation converts Arabic-Indic digits and enforces ^01[0125]\\d{8}$', () => {
  assert.equal(normalizeArabicDigits('٠١٠١٢٣٤٥٦٧٨'), '01012345678');
  assert.equal(isValidEgyptianMobile('01012345678'), true);
  assert.equal(isValidEgyptianMobile('٠١٢٩٨٧٦٥٤٣٢'), true);
  assert.equal(isValidEgyptianMobile('015-1122-3344'), true);
  assert.equal(isValidEgyptianMobile('01100001111'), true);
  // Invalid prefix (014) or wrong length
  assert.equal(isValidEgyptianMobile('01412345678'), false);
  assert.equal(isValidEgyptianMobile('0101234567'), false);
  assert.equal(isValidEgyptianMobile('0963339997'), false);
  assert.equal(normalizeEgyptianPhone('٠١٠ ١٢٣٤-٥٦٧٨'), '01012345678');
});

test('cart add, increment, decrement, note update, and removal work cleanly', () => {
  let cart = addItemToCart([], sampleBurger, 'بدون بصل');
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 1);
  assert.equal(cart[0].note, 'بدون بصل');

  cart = addItemToCart(cart, sampleBurger);
  assert.equal(cart[0].quantity, 2);

  cart = addItemToCart(cart, sampleDrink);
  assert.equal(cart.length, 2);

  cart = updateCartItemNote(cart, sampleDrink.id, 'سكر خفيف');
  assert.equal(cart[1].note, 'سكر خفيف');

  cart = updateCartItemQuantity(cart, sampleBurger.id, -1);
  assert.equal(cart[0].quantity, 1);

  cart = updateCartItemQuantity(cart, sampleBurger.id, -1);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].item.id, sampleDrink.id);

  cart = removeCartItem(cart, sampleDrink.id);
  assert.equal(cart.length, 0);
});

test('cart totals apply delivery fee only for delivery orders', () => {
  let cart = addItemToCart([], sampleBurger);
  cart = addItemToCart(cart, sampleDrink);

  const deliveryTotals = calculateCartTotals(cart, 'delivery', 25);
  assert.equal(deliveryTotals.itemCount, 2);
  assert.equal(deliveryTotals.subtotal, sampleBurger.price + sampleDrink.price);
  assert.equal(deliveryTotals.deliveryFee, 25);

  const takeawayTotals = calculateCartTotals(cart, 'takeaway', 25);
  assert.equal(takeawayTotals.deliveryFee, 0);
});

test('validateCheckout requires a picked location for delivery and allows delivery with pin even without address text', () => {
  const cart = addItemToCart([], sampleBurger);

  const missingBoth = validateCheckout(
    { name: 'كريم', phone: '٠١٠١٢٣٤٥٦٧٨', address: '', tableNumber: '', notes: '' },
    'delivery',
    cart,
    null
  );
  assert.equal(missingBoth.valid, false);
  assert.ok(missingBoth.errors.address);

  const missingPinWithTextOnly = validateCheckout(
    { name: 'كريم', phone: '01122334455', address: 'أمام المحطة', tableNumber: '', notes: '' },
    'delivery',
    cart,
    null
  );
  assert.equal(missingPinWithTextOnly.valid, false);
  assert.ok(missingPinWithTextOnly.errors.address);

  const validWithPinOnly = validateCheckout(
    { name: 'كريم', phone: '٠١٠١٢٣٤٥٦٧٨', address: '', tableNumber: '', notes: '' },
    'delivery',
    cart,
    { lat: 26.1551, lng: 32.7160 }
  );
  assert.equal(validWithPinOnly.valid, true);
});

test('delivery radius calculation blocks pins outside configured deliveryRadiusKm and allows pins inside', () => {
  const restaurantLoc = RESTAURANT_CONFIG.restaurantLocation;
  assert.equal(calculateDistanceKm(restaurantLoc, restaurantLoc), 0);

  const nearbyPin = { lat: 26.162, lng: 32.718 }; // < 1 km
  const nearCheck = checkDeliveryRadius(
    nearbyPin,
    restaurantLoc,
    RESTAURANT_CONFIG.deliveryRadiusKm
  );
  assert.equal(nearCheck.withinRadius, true);
  assert.ok(nearCheck.distanceKm !== null && nearCheck.distanceKm < 2);

  // Luxor-direction coordinates ~25km south
  const farPin = { lat: 25.95, lng: 32.712 };
  const farCheck = checkDeliveryRadius(
    farPin,
    restaurantLoc,
    RESTAURANT_CONFIG.deliveryRadiusKm
  );
  assert.equal(farCheck.withinRadius, false);
  assert.ok(farCheck.distanceKm !== null && farCheck.distanceKm > RESTAURANT_CONFIG.deliveryRadiusKm);

  const cart = addItemToCart([], sampleBurger);
  const blockedCheckout = validateCheckout(
    { name: 'كريم', phone: '01012345678', address: 'طريق الأقصر', tableNumber: '', notes: '' },
    'delivery',
    cart,
    farPin,
    {
      restaurantLocation: restaurantLoc,
      radiusKm: RESTAURANT_CONFIG.deliveryRadiusKm,
    }
  );
  assert.equal(blockedCheckout.valid, false);
  assert.ok(blockedCheckout.errors.address?.ar.includes('خارج نطاق التوصيل'));
});

test('Cairo opening hours schedule handles after-midnight spillover, closed hours, next opening message, and manual overrides', () => {
  // Note: Africa/Cairo is UTC+2 in standard time (Nov-Apr) / UTC+3 in DST (May-Oct).
  // 2026-01-17 is a Saturday in Cairo (UTC+2).
  // Saturday 01:30 Cairo time = 2026-01-16T23:30:00Z -> Friday's shift (open until 03:00 AM)!
  const satEarlyOpen = new Date('2026-01-16T23:30:00Z');
  assert.equal(isRestaurantOpenFromSchedule(RESTAURANT_CONFIG.openingHours, satEarlyOpen), true);

  // Thursday 02:30 Cairo time (2026-01-15T00:30:00Z) -> Wednesday's shift closed at 02:00 AM!
  const thuEarlyClosed = new Date('2026-01-15T00:30:00Z');
  assert.equal(isRestaurantOpenFromSchedule(RESTAURANT_CONFIG.openingHours, thuEarlyClosed), false);
  const nextMsgAr = getNextOpeningMessage(RESTAURANT_CONFIG.openingHours, 'ar', thuEarlyClosed);
  assert.ok(nextMsgAr.includes('10:00 صباحاً'));

  // Thursday 03:30 Cairo time (2026-01-15T01:30:00Z) -> Closed, opens today at 10:00 AM
  const thuMorningClosed = new Date('2026-01-15T01:30:00Z');
  assert.equal(isRestaurantOpenFromSchedule(RESTAURANT_CONFIG.openingHours, thuMorningClosed), false);

  // Saturday 15:00 Cairo time (2026-01-17T13:00:00Z) -> Open
  const satAfternoonOpen = new Date('2026-01-17T13:00:00Z');
  assert.equal(isRestaurantOpenFromSchedule(RESTAURANT_CONFIG.openingHours, satAfternoonOpen), true);

  // Manual override forces closed or open regardless of schedule/server
  assert.equal(
    resolveRestaurantOpenStatus(true, {
      ...RESTAURANT_CONFIG.openingHours,
      manualOverride: 'closed',
    }, satAfternoonOpen),
    false
  );
  assert.equal(
    resolveRestaurantOpenStatus(false, {
      ...RESTAURANT_CONFIG.openingHours,
      manualOverride: 'open',
    }, thuEarlyClosed),
    true
  );
  // Auto override trusts server open value when present
  assert.equal(
    resolveRestaurantOpenStatus(false, RESTAURANT_CONFIG.openingHours, satAfternoonOpen),
    false
  );
});

test('buildOrderPayload sends exact backend type strings, normalized phone, lat/lng, zone, deliveryFee, and item ids/qty without prices', () => {
  const cart = addItemToCart([], sampleBurger, 'بدون بصل');
  const payload = buildOrderPayload({
    orderType: 'delivery',
    customer: {
      name: 'أحمد علي',
      phone: '٠١٠١٢٣٤٥٦٧٨',
      address: 'شارع 23 يوليو',
      tableNumber: '',
      notes: 'رن الجرس',
    },
    pickedLocation: { lat: 26.1551, lng: 32.7160 },
    cart,
    zone: 'مركز قنا',
    deliveryFee: 25,
  });

  assert.equal(payload.type, 'توصيل');
  assert.equal(payload.phone, '01012345678');
  assert.equal(payload.lat, 26.1551);
  assert.equal(payload.lng, 32.7160);
  assert.equal(payload.zone, 'مركز قنا');
  assert.equal(payload.deliveryFee, 25);
  assert.deepEqual(payload.items, [
    { id: sampleBurger.id, qty: 1, note: 'بدون بصل' },
  ]);
  assert.equal('price' in payload.items[0], false);

  const takeawayPayload = buildOrderPayload({
    orderType: 'takeaway',
    customer: { name: 'سارة', phone: '01212345678', address: 'ignored', tableNumber: '', notes: '' },
    pickedLocation: { lat: 26.15, lng: 32.71 },
    cart,
    zone: 'مركز قنا',
    deliveryFee: 25,
  });
  assert.equal(takeawayPayload.type, 'استلام');
  assert.equal(takeawayPayload.lat, null);
  assert.equal(takeawayPayload.address, '');
  assert.equal(takeawayPayload.zone, '');
  assert.equal(takeawayPayload.deliveryFee, 0);

  const dineInPayload = buildOrderPayload({
    orderType: 'dine-in',
    customer: { name: 'خالد', phone: '01512345678', address: '', tableNumber: '7', notes: 'سريع' },
    pickedLocation: null,
    cart,
  });
  assert.equal(dineInPayload.type, 'داخل المطعم');
  assert.equal(dineInPayload.note, 'طاولة: 7 | سريع');
  assert.equal(dineInPayload.zone, '');
  assert.equal(dineInPayload.deliveryFee, 0);
});

test('submitOrderToScript uses Content-Type text/plain and handles success and error responses', async () => {
  let capturedHeaders: Record<string, string> | undefined;
  let capturedBody: string | undefined;

  const mockFetchOk = (async (_url: string | URL | Request, init?: RequestInit) => {
    capturedHeaders = init?.headers as Record<string, string>;
    capturedBody = String(init?.body ?? '');
    return new Response(JSON.stringify({ ok: true, id: 'ORD-901', total: 240 }), {
      status: 200,
    });
  }) as typeof fetch;

  const payload = buildOrderPayload({
    orderType: 'delivery',
    customer: { name: 'أحمد', phone: '01012345678', address: 'قنا', tableNumber: '', notes: '' },
    pickedLocation: null,
    cart: addItemToCart([], sampleBurger),
  });

  const res = await submitOrderToScript('https://script.google.com/macros/s/abc/exec', payload, mockFetchOk);
  assert.equal(capturedHeaders?.['Content-Type'], 'text/plain');
  assert.ok(capturedBody?.includes(sampleBurger.id));
  assert.equal(res.ok, true);
  assert.equal(res.id, 'ORD-901');
  assert.equal(res.total, 240);

  const mockFetchError = (async () => {
    return new Response(JSON.stringify({ error: 'المطعم مغلق الآن' }), { status: 200 });
  }) as typeof fetch;

  await assert.rejects(
    () => submitOrderToScript('https://script.google.com/macros/s/abc/exec', payload, mockFetchError),
    /المطعم مغلق الآن/
  );
});

test('parseSheetMenuResponse builds dynamic categories, filters off items, and parses open/deliveryFee/minOrder/zones', () => {
  const parsed = parseSheetMenuResponse({
    deliveryFee: 30,
    minOrder: 150,
    zones: [
      { name: 'مركز قنا', fee: 25, radiusKm: 5, active: true },
      { name: 'ضواحي قنا', fee: 45, radiusKm: 12, active: false },
    ],
    open: false,
    menu: [
      { id: '1', name: 'سماش برجر', desc: 'لحم طازج', price: 200, cat: 'برجر', img: '', on: true },
      { id: '2', name: 'صنف مخفي', desc: 'غير متاح', price: 100, cat: 'برجر', img: '', on: false },
      { id: '3', name: 'لاتيه', desc: 'بارد', price: 85, cat: 'كافيه', img: 'https://example.com/latte.jpg', on: 'true' },
    ],
  });

  assert.ok(parsed);
  assert.equal(parsed.deliveryFee, 30);
  assert.equal(parsed.minOrder, 150);
  assert.equal(parsed.zones.length, 2);
  assert.equal(parsed.zones[0].name, 'مركز قنا');
  assert.equal(parsed.zones[1].active, false);
  assert.equal(parsed.open, false);
  assert.equal(parsed.menu.length, 2);
  assert.equal(parsed.categories.length, 2);
  assert.equal(parsed.categories[0].labelAr, 'برجر');
  assert.equal(parsed.menu[0].image.includes('dish_smash_burger'), true);
  assert.equal(parsed.menu[1].image, 'https://example.com/latte.jpg');
});

test('resolveDeliveryZone matches tightest active zone, blocks outside all zones, and allows legacy fee when zones are empty', () => {
  const restaurantLoc = RESTAURANT_CONFIG.restaurantLocation;
  const zones = [
    { name: 'وسط قنا', fee: 20, radiusKm: 2, active: true },
    { name: 'مركز قنا', fee: 35, radiusKm: 6, active: true },
    { name: 'منطقة معطلة', fee: 50, radiusKm: 30, active: false },
  ];

  // Very close pin (< 1km) -> matches tightest zone (20 EGP)
  const closeResult = resolveDeliveryZone({
    pickedLocation: { lat: 26.162, lng: 32.718 },
    restaurantLocation: restaurantLoc,
    zones,
    fallbackFeeEgp: 25,
  });
  assert.equal(closeResult.hasActiveZones, true);
  assert.equal(closeResult.outsideZones, false);
  assert.equal(closeResult.matchedZone?.name, 'وسط قنا');
  assert.equal(closeResult.deliveryFee, 20);

  // Mid-range pin (~3.5km north) -> matches second zone (35 EGP)
  const midResult = resolveDeliveryZone({
    pickedLocation: { lat: 26.19, lng: 32.7127 },
    restaurantLocation: restaurantLoc,
    zones,
    fallbackFeeEgp: 25,
  });
  assert.equal(midResult.outsideZones, false);
  assert.equal(midResult.matchedZone?.name, 'مركز قنا');
  assert.equal(midResult.deliveryFee, 35);

  // Far pin (~23km south) -> outside active zones (inactive 30km zone ignored)
  const farPin = { lat: 25.95, lng: 32.712 };
  const farResult = resolveDeliveryZone({
    pickedLocation: farPin,
    restaurantLocation: restaurantLoc,
    zones,
    fallbackFeeEgp: 25,
  });
  assert.equal(farResult.hasActiveZones, true);
  assert.equal(farResult.outsideZones, true);
  assert.equal(farResult.matchedZone, null);

  // Checkout validation blocks farPin when active zones are present
  const cart = addItemToCart([], sampleBurger);
  const blockedCheckout = validateCheckout(
    { name: 'كريم', phone: '01012345678', address: 'طريق الأقصر', tableNumber: '', notes: '' },
    'delivery',
    cart,
    farPin,
    { restaurantLocation: restaurantLoc, zones, fallbackFeeEgp: 25 }
  );
  assert.equal(blockedCheckout.valid, false);
  assert.equal(blockedCheckout.errors.address?.ar, 'الموقع بره مناطق التوصيل');

  // Empty/missing zones -> falls back to legacy deliveryFee and does NOT block farPin
  const legacyResult = resolveDeliveryZone({
    pickedLocation: farPin,
    restaurantLocation: restaurantLoc,
    zones: [],
    fallbackFeeEgp: 25,
  });
  assert.equal(legacyResult.hasActiveZones, false);
  assert.equal(legacyResult.outsideZones, false);
  assert.equal(legacyResult.deliveryFee, 25);

  const legacyCheckout = validateCheckout(
    { name: 'كريم', phone: '01012345678', address: 'قنا', tableNumber: '', notes: '' },
    'delivery',
    cart,
    farPin,
    { restaurantLocation: restaurantLoc, zones: [], fallbackFeeEgp: 25 }
  );
  assert.equal(legacyCheckout.valid, true);
});

test('order tracker statuses map to progress steps and terminal states', () => {
  assert.equal(getOrderStatusStepIndex('جديد'), 0);
  assert.equal(getOrderStatusStepIndex('بيتحضّر'), 1);
  assert.equal(getOrderStatusStepIndex('جاهز'), 2);
  assert.equal(getOrderStatusStepIndex('في الطريق'), 3);
  assert.equal(getOrderStatusStepIndex('تم التسليم'), 4);
  assert.equal(getOrderStatusStepIndex('ملغي'), -1);

  assert.equal(isTerminalOrderStatus('تم التسليم'), true);
  assert.equal(isTerminalOrderStatus('ملغي'), true);
  assert.equal(isTerminalOrderStatus('في الطريق'), false);
});

test('filterMenuItems and buildWhatsAppUrl behave reliably', () => {
  const searchRes = filterMenuItems(MENU_ITEMS, 'offers', 'بيبروني');
  assert.ok(searchRes.some((i) => i.id === 'pizza-pepperoni'));

  const msg = buildWhatsAppOrderMessage({
    orderNumber: 'ORD-101',
    orderType: 'delivery',
    items: addItemToCart([], sampleBurger),
    subtotal: sampleBurger.price,
    deliveryFee: 25,
    total: sampleBurger.price + 25,
    customer: { name: 'محمود', phone: '01012345678', address: 'قنا', tableNumber: '', notes: '' },
    pickedLocation: { lat: 26.1551, lng: 32.7160 },
  });
  assert.ok(msg.includes('رسوم التوصيل: حسب المنطقة'));
  assert.equal(msg.includes('رسوم التوصيل: 25'), false);
  assert.ok(msg.includes('26.155100,32.716000'));
  assert.ok(buildWhatsAppUrl('20XXXXXXXXXX', msg).startsWith('https://wa.me/20XXXXXXXXXX?text='));
});

test('sheet hours and forceOpen parse Arabic/boolean flags and compute Cairo open status with config fallback', () => {
  assert.deepEqual(parseHoursRange('10:00-02:00'), { open: '10:00', close: '02:00' });
  assert.deepEqual(parseHoursRange('12:30 – 03:00'), { open: '12:30', close: '03:00' });
  assert.equal(parseHoursRange('invalid'), null);
  assert.equal(parseHoursRange('10:00-10:00'), null);

  assert.equal(parseForceOpenFlag('نعم'), true);
  assert.equal(parseForceOpenFlag(true), true);
  assert.equal(parseForceOpenFlag('true'), true);
  assert.equal(parseForceOpenFlag('لا'), false);
  assert.equal(parseForceOpenFlag(false), false);
  assert.equal(parseForceOpenFlag(undefined), false);

  const parsedWithHours = parseSheetMenuResponse({
    hours: { weekdays: '12:00-01:00', weekend: '12:00-03:00' },
    forceOpen: 'لا',
    menu: [{ id: '1', name: 'سماش برجر', price: 200, cat: 'برجر', on: true }],
  });
  assert.ok(parsedWithHours);
  assert.deepEqual(parsedWithHours.hours, {
    weekdays: { open: '12:00', close: '01:00' },
    weekend: { open: '12:00', close: '03:00' },
  });
  assert.equal(parsedWithHours.forceOpen, false);

  // Saturday 11:00 Cairo (2026-01-17T09:00:00Z):
  // Open in static config (10:00), CLOSED under sheet weekdays (12:00-01:00)!
  const satElevenAmCairo = new Date('2026-01-17T09:00:00Z');
  const statusSheetHours = computeRestaurantOpenFromSheet({
    parsedMenu: parsedWithHours,
    baseOpeningHours: RESTAURANT_CONFIG.openingHours,
    now: satElevenAmCairo,
  });
  assert.equal(statusSheetHours.open, false);
  assert.equal(
    getNextOpeningMessage(statusSheetHours.effectiveOpeningHours, 'ar', satElevenAmCairo).includes('12:00'),
    true
  );

  // When sheet hours is missing/invalid, falls back to RESTAURANT_CONFIG.openingHours (open at 11:00 AM Cairo!)
  const parsedNoHours = parseSheetMenuResponse({
    menu: [{ id: '1', name: 'سماش برجر', price: 200, cat: 'برجر', on: true }],
  });
  assert.ok(parsedNoHours);
  assert.equal(parsedNoHours.hours, null);
  const fallbackStatus = computeRestaurantOpenFromSheet({
    parsedMenu: parsedNoHours,
    baseOpeningHours: RESTAURANT_CONFIG.openingHours,
    now: satElevenAmCairo,
  });
  assert.equal(fallbackStatus.open, true);

  // Friday night -> Saturday 02:30 Cairo (2026-01-17T00:30:00Z): weekend shift until 03:00 -> OPEN!
  const satTwoThirtyAmCairo = new Date('2026-01-17T00:30:00Z');
  assert.equal(
    computeRestaurantOpenFromSheet({
      parsedMenu: parsedWithHours,
      baseOpeningHours: RESTAURANT_CONFIG.openingHours,
      now: satTwoThirtyAmCairo,
    }).open,
    true
  );

  // Saturday 04:30 Cairo (2026-01-17T02:30:00Z): outside all hours, BUT forceOpen: 'نعم' or true forces OPEN!
  const satFourThirtyAmCairo = new Date('2026-01-17T02:30:00Z');
  assert.equal(
    computeRestaurantOpenFromSheet({
      parsedMenu: parsedWithHours,
      baseOpeningHours: RESTAURANT_CONFIG.openingHours,
      now: satFourThirtyAmCairo,
    }).open,
    false
  );

  const parsedForceOpenAr = parseSheetMenuResponse({
    hours: { weekdays: '12:00-01:00', weekend: '12:00-03:00' },
    forceOpen: 'نعم',
    open: false,
    menu: [{ id: '1', name: 'سماش برجر', price: 200, cat: 'برجر', on: true }],
  });
  assert.ok(parsedForceOpenAr);
  assert.equal(parsedForceOpenAr.forceOpen, true);
  assert.equal(
    computeRestaurantOpenFromSheet({
      parsedMenu: parsedForceOpenAr,
      baseOpeningHours: RESTAURANT_CONFIG.openingHours,
      now: satFourThirtyAmCairo,
    }).open,
    true
  );

  assert.equal(parseSheetHours({ weekdays: 'bad', weekend: 'worse' }), null);
});

test('parseSheetPrepMinutes only accepts real positive sheet numbers and returns null when missing or empty', () => {
  assert.equal(parseSheetPrepMinutes(undefined), null);
  assert.equal(parseSheetPrepMinutes(null), null);
  assert.equal(parseSheetPrepMinutes(''), null);
  assert.equal(parseSheetPrepMinutes('   '), null);
  assert.equal(parseSheetPrepMinutes(0), null);
  assert.equal(parseSheetPrepMinutes(-10), null);
  assert.equal(parseSheetPrepMinutes('غير محدد'), null);
  assert.equal(parseSheetPrepMinutes(false), null);

  assert.equal(parseSheetPrepMinutes(25), 25);
  assert.equal(parseSheetPrepMinutes('30'), 30);
  assert.equal(parseSheetPrepMinutes('٢٠'), 20);

  const missingPrep = parseSheetMenuResponse({
    menu: [{ id: '1', name: 'سماش برجر', price: 200, cat: 'برجر', on: true }],
  });
  assert.ok(missingPrep);
  assert.equal(missingPrep.prepMinutes, null);

  const emptyPrep = parseSheetMenuResponse({
    settings: { 'الوقت المتوقع للتحضير (دقيقة)': '' },
    menu: [{ id: '1', name: 'سماش برجر', price: 200, cat: 'برجر', on: true }],
  });
  assert.ok(emptyPrep);
  assert.equal(emptyPrep.prepMinutes, null);

  const validSettingsPrep = parseSheetMenuResponse({
    settings: { 'الوقت المتوقع للتحضير (دقيقة)': '25' },
    menu: [{ id: '1', name: 'سماش برجر', price: 200, cat: 'برجر', on: true }],
  });
  assert.ok(validSettingsPrep);
  assert.equal(validSettingsPrep.prepMinutes, 25);

  const validTopLevelPrep = parseSheetMenuResponse({
    'الوقت المتوقع للتحضير (دقيقة)': 18,
    menu: [{ id: '1', name: 'سماش برجر', price: 200, cat: 'برجر', on: true }],
  });
  assert.ok(validTopLevelPrep);
  assert.equal(validTopLevelPrep.prepMinutes, 18);
});


