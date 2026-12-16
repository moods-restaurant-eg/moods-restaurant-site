import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  RESTAURANT_CONFIG,
  type Language,
  type MenuCategory,
  type MenuItem,
  type OrderType,
} from './config/restaurantConfig';
import { getCopy } from './config/translations';
import {
  addItemToCart,
  calculateCartTotals,
  computeRestaurantOpenFromSheet,
  fetchMenuFromScript,
  getNextOpeningMessage,
  removeCartItem,
  resolveDeliveryZone,
  updateCartItemNote,
  updateCartItemQuantity,
  type ActiveOrder,
  type CartItem,
  type DeliveryZone,
  type OpeningHoursConfig,
  type PickedLocation,
} from './utils/orderLogic';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OrderTypeSection } from './components/OrderTypeSection';
import { MenuSection } from './components/MenuSection';
import { CartDrawer } from './components/CartDrawer';
import { OrderStatusTracker } from './components/OrderStatusTracker';
import { FeaturesSection } from './components/FeaturesSection';
import { ReviewsCarousel } from './components/ReviewsCarousel';
import { GallerySection } from './components/GallerySection';
import { LocationFooter } from './components/LocationFooter';
import { MobileStickyBar } from './components/MobileStickyBar';
import { readCachedMenu, writeCachedMenu } from './utils/menuCache';

const OPEN_STATUS_POLL_MS = 300_000;

export default function App() {
  // Cart, order ID, and delivery coordinates live strictly in memory (no localStorage)
  const [lang, setLang] = useState<Language>('ar');
  const [orderType, setOrderType] = useState<OrderType>('delivery');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeOrder, setActiveOrder] = useState<ActiveOrder | null>(null);

  // Dynamic menu, delivery fee, and open status loaded from Google Apps Script
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [categories, setCategories] = useState<MenuCategory[]>(MENU_CATEGORIES);
  const [deliveryFeeEgp, setDeliveryFeeEgp] = useState<number>(
    RESTAURANT_CONFIG.deliveryFeeEgp
  );
  const [minOrderEgp, setMinOrderEgp] = useState<number>(
    RESTAURANT_CONFIG.minOrderEgp
  );
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>([]);
  const [sheetPrepMinutes, setSheetPrepMinutes] = useState<number | null>(null);
  const [effectiveOpeningHours, setEffectiveOpeningHours] =
    useState<OpeningHoursConfig>(RESTAURANT_CONFIG.openingHours);
  const [isRestaurantOpen, setIsRestaurantOpen] = useState<boolean>(() =>
    computeRestaurantOpenFromSheet({
      parsedMenu: null,
      baseOpeningHours: RESTAURANT_CONFIG.openingHours,
    }).open
  );
  const [statusCheckedAt, setStatusCheckedAt] = useState<number>(() =>
    Date.now()
  );
  const [isLoadingMenu, setIsLoadingMenu] = useState<boolean>(true);
  const [isUsingFallbackMenu, setIsUsingFallbackMenu] = useState<boolean>(false);

  // Delivery location picker state (synced with CartDrawer checkout)
  const [pickedLocation, setPickedLocation] = useState<PickedLocation | null>(
    null
  );
  const [addressText, setAddressText] = useState<string>('');

  const copy = getCopy(lang);
  const nextOpenText = getNextOpeningMessage(
    effectiveOpeningHours,
    lang,
    new Date(statusCheckedAt)
  );

  // Sync HTML lang and RTL/LTR direction whenever language switches
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Fetch menu, categories, deliveryFee, and open status on mount and re-check every 60 seconds
  useEffect(() => {
    let active = true;

    const refreshFromScript = (isInitialLoad: boolean) => {
      if (isInitialLoad) {
        setIsLoadingMenu(true);
      }

      fetchMenuFromScript(RESTAURANT_CONFIG.SCRIPT_URL)
        .then((parsed) => {
          if (!active) return;
          setMenuItems(parsed.menu);
          setCategories(parsed.categories);
          setDeliveryZones(parsed.zones);
          const firstActiveZone = parsed.zones.find((z) => z.active);
          if (parsed.deliveryFee !== null) {
            setDeliveryFeeEgp(parsed.deliveryFee);
          } else if (firstActiveZone) {
            setDeliveryFeeEgp(firstActiveZone.fee);
          } else {
            setDeliveryFeeEgp(RESTAURANT_CONFIG.deliveryFeeEgp);
          }
          setMinOrderEgp(parsed.minOrder ?? RESTAURANT_CONFIG.minOrderEgp);
          setSheetPrepMinutes(parsed.prepMinutes);
          const openStatus = computeRestaurantOpenFromSheet({
            parsedMenu: parsed,
            baseOpeningHours: RESTAURANT_CONFIG.openingHours,
          });
          setEffectiveOpeningHours(openStatus.effectiveOpeningHours);
          setIsRestaurantOpen(openStatus.open);
          setStatusCheckedAt(Date.now());
          setIsUsingFallbackMenu(false);
          writeCachedMenu(parsed);
          // Drop cart lines whose item no longer exists on the server menu, so a
          // cached menu can never leave a removed dish sitting in the cart.
          setCart((prev) => {
            const live = new Set(parsed.menu.map((m) => m.id));
            const next = prev.filter((line) => live.has(line.item.id));
            return next.length === prev.length ? prev : next;
          });
        })
        .catch(() => {
          if (!active) return;
          if (isInitialLoad) {
            setMenuItems(MENU_ITEMS);
            setCategories(MENU_CATEGORIES);
            setDeliveryFeeEgp(RESTAURANT_CONFIG.deliveryFeeEgp);
            setMinOrderEgp(RESTAURANT_CONFIG.minOrderEgp);
            setDeliveryZones([]);
            setSheetPrepMinutes(null);
            setIsUsingFallbackMenu(true);
          }
          const fallbackStatus = computeRestaurantOpenFromSheet({
            parsedMenu: null,
            baseOpeningHours: RESTAURANT_CONFIG.openingHours,
          });
          setEffectiveOpeningHours(fallbackStatus.effectiveOpeningHours);
          setIsRestaurantOpen(fallbackStatus.open);
          setStatusCheckedAt(Date.now());
        })
        .finally(() => {
          if (active && isInitialLoad) {
            setIsLoadingMenu(false);
          }
        });
    };

    // Paint the last menu the server sent us straight away, then refresh it in
    // the background. On a slow connection this is the difference between a
    // four second wait and an instant menu.
    const cachedMenu = readCachedMenu();
    if (cachedMenu) {
      setMenuItems(cachedMenu.menu);
      setCategories(cachedMenu.categories);
      setDeliveryZones(cachedMenu.zones);
      const cachedActiveZone = cachedMenu.zones.find((z) => z.active);
      if (cachedMenu.deliveryFee !== null) {
        setDeliveryFeeEgp(cachedMenu.deliveryFee);
      } else if (cachedActiveZone) {
        setDeliveryFeeEgp(cachedActiveZone.fee);
      }
      setMinOrderEgp(cachedMenu.minOrder ?? RESTAURANT_CONFIG.minOrderEgp);
      setSheetPrepMinutes(cachedMenu.prepMinutes);
      const cachedStatus = computeRestaurantOpenFromSheet({
        parsedMenu: cachedMenu,
        baseOpeningHours: RESTAURANT_CONFIG.openingHours,
      });
      setEffectiveOpeningHours(cachedStatus.effectiveOpeningHours);
      setIsRestaurantOpen(cachedStatus.open);
      setIsUsingFallbackMenu(false);
      setIsLoadingMenu(false);
    }

    refreshFromScript(true);
    const pollTimer = window.setInterval(
      () => refreshFromScript(false),
      OPEN_STATUS_POLL_MS
    );

    return () => {
      active = false;
      window.clearInterval(pollTimer);
    };
  }, []);

  const zoneResolution =
    orderType === 'delivery'
      ? resolveDeliveryZone({
          pickedLocation,
          restaurantLocation: RESTAURANT_CONFIG.restaurantLocation,
          zones: deliveryZones,
          fallbackFeeEgp: deliveryFeeEgp,
        })
      : { matchedZone: null, outsideZones: false };
  const activeDeliveryFee =
    orderType === 'delivery'
      ? !pickedLocation || zoneResolution.outsideZones
        ? 0
        : zoneResolution.matchedZone
          ? zoneResolution.matchedZone.fee
          : deliveryFeeEgp
      : 0;

  const totals = calculateCartTotals(cart, orderType, activeDeliveryFee);

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const handleAddToCart = (item: MenuItem, note?: string) => {
    if (!isRestaurantOpen) return;
    setCart((prev) => addItemToCart(prev, item, note));
  };

  const handleUpdateQuantity = (itemId: string, delta: number) => {
    if (delta > 0 && !isRestaurantOpen) return;
    setCart((prev) => updateCartItemQuantity(prev, itemId, delta));
  };

  const handleUpdateNote = (itemId: string, note: string) => {
    setCart((prev) => updateCartItemNote(prev, itemId, note));
  };

  const handleRemoveItem = (itemId: string) => {
    setCart((prev) => removeCartItem(prev, itemId));
  };

  const handleOrderSubmitted = (order: ActiveOrder) => {
    setActiveOrder(order);
    setCart([]);
    setIsCartOpen(false);

    window.requestAnimationFrame(() => {
      document
        .getElementById('order-tracker')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col bg-[#FFF6E9] text-[#1B1B1F]"
    >
      {/* Closed Restaurant Banner: calm single-line status + next action */}
      {!isRestaurantOpen && (
        <div
          role="alert"
          data-testid="restaurant-closed-banner"
          className="sticky top-0 z-40 bg-[#1B1B1F] text-[#FFF6E9] border-b border-white/10 px-4 py-2 text-center text-xs sm:text-sm font-medium flex items-center justify-center gap-3 shadow-xs"
        >
          <span className="inline-block w-2 h-2 rounded-full bg-[#DF3E20] shrink-0" aria-hidden="true" />
          <span>
            {copy.closedBanner} · {nextOpenText}
          </span>
          <span aria-hidden="true" className="text-white/30 hidden sm:inline">|</span>
          <a
            href="#menu"
            className="text-[#DF3E20] hover:underline font-bold text-xs shrink-0"
          >
            {lang === 'ar' ? 'تصفح المنيو' : 'Browse Menu'}
          </a>
        </div>
      )}

      <Header
        lang={lang}
        onToggleLang={handleToggleLang}
        cartCount={totals.itemCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        {/* 1. Hero */}
        <HeroSection lang={lang} />

        {/* 2. Order Type Selector */}
        <OrderTypeSection
          lang={lang}
          orderType={orderType}
          minOrderEgp={minOrderEgp}
          onSelectOrderType={setOrderType}
        />

        {/* 3. Menu */}
        <MenuSection
          lang={lang}
          menuItems={menuItems}
          categories={categories}
          isLoadingMenu={isLoadingMenu}
          isUsingFallbackMenu={isUsingFallbackMenu}
          isRestaurantOpen={isRestaurantOpen}
          nextOpenText={nextOpenText}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
          onUpdateNote={handleUpdateNote}
        />

        {/* 5. Order Status Tracker (shown right after submitting an order) */}
        {activeOrder && (
          <OrderStatusTracker
            lang={lang}
            activeOrder={activeOrder}
            prepMinutes={sheetPrepMinutes}
            onStartNewOrder={() => {
              setActiveOrder(null);
              document
                .getElementById('menu')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        )}

        {/* 6. Features */}
        <FeaturesSection lang={lang} />

        {/* 7. Customer Reviews Carousel */}
        <ReviewsCarousel lang={lang} />

        {/* 8. Gallery */}
        <GallerySection lang={lang} />
      </main>

      {/* 9. Location & Hours + 10. Footer */}
      <LocationFooter lang={lang} />

      {/* Mobile Sticky Bottom Bar */}
      <MobileStickyBar
        lang={lang}
        itemCount={totals.itemCount}
        total={totals.total}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* 4. Smart Cart Slide-in Drawer */}
      <CartDrawer
        lang={lang}
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        orderType={orderType}
        deliveryFeeEgp={deliveryFeeEgp}
        minOrderEgp={minOrderEgp}
        zones={deliveryZones}
        isRestaurantOpen={isRestaurantOpen}
        nextOpenText={nextOpenText}
        onUpdateOpenStatus={(open, updatedHours) => {
          if (updatedHours) {
            setEffectiveOpeningHours(updatedHours);
          }
          setIsRestaurantOpen(open);
          setStatusCheckedAt(Date.now());
        }}
        pickedLocation={pickedLocation}
        onChangeLocation={setPickedLocation}
        addressText={addressText}
        onChangeAddressText={setAddressText}
        onSelectOrderType={setOrderType}
        onUpdateQuantity={handleUpdateQuantity}
        onUpdateNote={handleUpdateNote}
        onRemoveItem={handleRemoveItem}
        onOrderSubmitted={handleOrderSubmitted}
      />
    </div>
  );
}
