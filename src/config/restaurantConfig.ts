/**
 * ============================================================================
 *  MOODS Restaurant & Cafe — CENTRAL EDITABLE CONFIGURATION
 *  إعدادات مطعم وكافيه موودز (قابلة للتعديل بسهولة من مكان واحد)
 * ============================================================================
 *  لتعديل الأسعار أو الأصناف أو رقم الواتساب أو مصاريف التوصيل:
 *  عدّل القيم الموجودة في هذا الملف فقط ثم احفظ التغييرات.
 *
 *  Non-developer guide:
 *  1. Change `whatsappNumber` below to your restaurant WhatsApp number
 *     in international format WITHOUT `+` or spaces (e.g. "201012345678").
 *  2. Change `deliveryFeeEgp` to update the delivery fee across the cart.
 *  3. Edit `menuItems` array to add, remove, or re-price any dish or drink.
 * ============================================================================
 */

export type Language = 'ar' | 'en';

export type OrderType = 'delivery' | 'takeaway' | 'dine-in';

export type MenuCategoryId = string;

export interface MenuCategory {
  id: MenuCategoryId;
  labelAr: string;
  labelEn: string;
}

export interface MenuItem {
  id: string;
  category: MenuCategoryId;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  price: number; // Price in EGP
  image: string;
  badgeAr?: string;
  badgeEn?: string;
}

export interface ReviewItem {
  id: string;
  authorAr: string;
  authorEn: string;
  visitTypeAr: string;
  visitTypeEn: string;
  rating: number;
  textAr: string;
  textEn: string;
  dateAr: string;
  dateEn: string;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  altAr: string;
  altEn: string;
  captionAr: string;
  captionEn: string;
  tall?: boolean;
}

// Local high-resolution generated assets (zero external network dependency)
export const MOODS_IMAGES = {
  heroFeast: '/src/assets/images/hero_moods_feast_1797279371724.jpg',
  mainGrill: '/src/assets/images/dish_main_grill_1797279372301.jpg',
  smashBurger: '/src/assets/images/dish_smash_burger_1797279372558.jpg',
  artisanPizza: '/src/assets/images/dish_artisan_pizza_1797279372671.jpg',
  dessertDrinks: '/src/assets/images/dish_dessert_drinks_1797279373067.jpg',
  cafeInterior: '/src/assets/images/cafe_interior_moods_1797279373397.jpg',
} as const;

export const RESTAURANT_CONFIG = {
  // ✅ 0. رابط Google Apps Script Web App (لتحميل المنيو وإرسال الطلبات وتتبع الحالة)
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzqy7-kkAnWEpBvUWG-wF1o5JHga9PkW37370IdlzgoZZu3rRr0idCkk68KAF3nUuNZxg/exec',

  brandName: 'MOODS',
  brandNameAr: 'موودز',

  // ✅ 1. رقم الواتساب الاحتياطي لتأكيد الطلبات (بدون + أو مسافات، مثال: 201012345678)
  whatsappNumber: '20XXXXXXXXXX',

  // ✅ 2. رسوم التوصيل والحد الأدنى الافتراضيان بالجنيه المصري (fallback فقط عند تعذر قراءة الباك إند)
  deliveryFeeEgp: 25,
  minOrderEgp: 0,

  // ✅ 3. رقم التليفون للاتصال المباشر
  phoneDisplay: '096-3339997',
  phoneHref: 'tel:0963339997',

  // ✅ 4. العنوان، بيانات المطعم الكاملة، ونطاق التوصيل
  addressAr: 'شارع 23 يوليو، قنا',
  addressEn: '23 July Street, Qena, Upper Egypt',
  coordinates: {
    lat: 26.1583517,
    lng: 32.7126691,
  },
  // بيانات الموقع الكاملة المعاد استخدامها من الإعدادات أعلاه للخريطة ونطاق التوصيل
  restaurantLocation: {
    nameAr: 'MOODS Restaurant & Cafe (موودز)',
    nameEn: 'MOODS Restaurant & Cafe',
    streetAr: 'شارع 23 يوليو، قنا',
    streetEn: '23 July Street, Qena, Upper Egypt',
    cityAr: 'قنا',
    cityEn: 'Qena',
    lat: 26.1583517,
    lng: 32.7126691,
    phone: '096-3339997',
  },
  // ⚠️ هام لصاحب المطعم: يرجى تأكيد أو تعديل أقصى مسافة للتوصيل بالكيلومتر حسب منطقة الخدمة الفعلية
  // IMPORTANT (Owner must confirm): Maximum delivery radius in kilometers from the restaurant
  deliveryRadiusKm: 5,

  // ✅ 5. مواعيد العمل التفصيلية حسب كل يوم (بتوقيت القاهرة) مع إمكانية الفتح أو الإغلاق اليدوي
  hours: {
    weekdaysAr: 'السبت – الأربعاء: 10:00 صباحاً – 2:00 بعد منتصف الليل',
    weekdaysEn: 'Saturday – Wednesday: 10:00 AM – 2:00 AM',
    weekendAr: 'الخميس والجمعة: 10:00 صباحاً – 3:00 بعد منتصف الليل',
    weekendEn: 'Thursday & Friday: 10:00 AM – 3:00 AM',
  },
  openingHours: {
    timezone: 'Africa/Cairo',
    // 'auto' = تلقائي حسب الجدول | 'open' = فتح إجباري | 'closed' = إغلاق إجباري
    manualOverride: 'auto' as 'auto' | 'open' | 'closed',
    schedule: {
      saturday: { open: '10:00', close: '02:00', labelAr: 'السبت', labelEn: 'Saturday' },
      sunday: { open: '10:00', close: '02:00', labelAr: 'الأحد', labelEn: 'Sunday' },
      monday: { open: '10:00', close: '02:00', labelAr: 'الإثنين', labelEn: 'Monday' },
      tuesday: { open: '10:00', close: '02:00', labelAr: 'الثلاثاء', labelEn: 'Tuesday' },
      wednesday: { open: '10:00', close: '02:00', labelAr: 'الأربعاء', labelEn: 'Wednesday' },
      thursday: { open: '10:00', close: '03:00', labelAr: 'الخميس', labelEn: 'Thursday' },
      friday: { open: '10:00', close: '03:00', labelAr: 'الجمعة', labelEn: 'Friday' },
    },
  },

  // ✅ 6. تقييم خرائط جوجل الظاهر في الهيرو
  googleRating: '4.2',
  googleReviewCount: '+1300',

  // ✅ 6. روابط السوشيال ميديا (استبدل الروابط بروابط صفحات المطعم الفعلية)
  socialLinks: {
    facebook: 'https://www.facebook.com/',
    instagram: 'https://www.instagram.com/',
  },

  // ✅ 7. إعدادات متتبع حالة الطلب (توضيح المدة التقديرية وتوقيت الانتقال التلقائي في الوضع التجريبي)
  // HOW TO CONNECT TO A REAL BACKEND LATER:
  // Replace `useDemoSimulation: true` with an API polling call in `OrderStatusTracker.tsx`
  // (e.g., fetch(`/api/orders/${order.orderNumber}`)) or Firebase Firestore `onSnapshot` listener
  // that reads the live `statusStep` (0 = Received, 1 = Preparing, 2 = Out/Ready) updated by the cashier.
  orderTracking: {
    useDemoSimulation: true,
    stepDelayMs: 6000, // Demo progression interval per step (6 seconds)
    estimatedMinutes: {
      delivery: '30 – 45',
      takeaway: '15 – 20',
      'dine-in': '15 – 25',
    },
  },
} as const;

export const MENU_CATEGORIES: MenuCategory[] = [
  { id: 'offers', labelAr: 'عروض', labelEn: 'Offers' },
  { id: 'mains', labelAr: 'وجبات رئيسية', labelEn: 'Main Dishes' },
  { id: 'burgers', labelAr: 'برجر وساندوتشات', labelEn: 'Burgers & Sandwiches' },
  { id: 'pizza', labelAr: 'بيتزا ومعجنات', labelEn: 'Pizza & Pastries' },
  { id: 'appetizers', labelAr: 'مقبلات', labelEn: 'Appetizers' },
  { id: 'desserts', labelAr: 'حلويات', labelEn: 'Desserts' },
  { id: 'drinks', labelAr: 'مشروبات ساخنة وباردة', labelEn: 'Hot & Cold Drinks' },
];

/**
 * ✅ 8. قائمة الطعام الكاملة (7 أقسام × 6 أصناف = 42 صنف)
 * يمكنك تعديل أي اسم أو وصف أو سعر بالجنيه بسهولة من هنا.
 */
export const MENU_ITEMS: MenuItem[] = [
  // ─── 1. عروض (Offers) ───────────────────────────────────────────────────────
  {
    id: 'offer-moods-duo',
    category: 'offers',
    nameAr: 'كومبو موودز الثنائي',
    nameEn: 'MOODS Duo Combo',
    descriptionAr: '2 سماش برجر دبل + بطاطس مقرمشة كبيرة + 2 مشروب غازي أو موهيتو',
    descriptionEn: '2 Double Smash Burgers + large crispy fries + 2 soft drinks or mojitos',
    price: 420,
    image: MOODS_IMAGES.smashBurger,
    badgeAr: 'الأكثر طلباً',
    badgeEn: 'Best Seller',
  },
  {
    id: 'offer-family-feast',
    category: 'offers',
    nameAr: 'بوكس العيلة واللمة',
    nameEn: 'Family Gathering Box',
    descriptionAr: '2 بيتزا لارج (مارجريتا + بيبروني) + 6 قطع تشيكن وينجز + لتر بيبسي',
    descriptionEn: '2 Large Pizzas (Margherita & Pepperoni) + 6 chicken wings + 1L Pepsi',
    price: 590,
    image: MOODS_IMAGES.artisanPizza,
    badgeAr: 'وفر 120 ج.م',
    badgeEn: 'Save 120 EGP',
  },
  {
    id: 'offer-grill-mix',
    category: 'offers',
    nameAr: 'عرض المشويات لشخصين',
    nameEn: 'Couple Grill Platter',
    descriptionAr: 'صدور دجاج مشوية + شرائح ستيك + أرز بسمتي بالزعفران + 2 شوربة كريمة',
    descriptionEn: 'Grilled herb chicken + beef steak medallions + saffron rice + 2 cream soups',
    price: 540,
    image: MOODS_IMAGES.mainGrill,
  },
  {
    id: 'offer-pizza-snack',
    category: 'offers',
    nameAr: 'عرض البيتزا والمقبلات',
    nameEn: 'Pizza & Fries Deal',
    descriptionAr: 'أي بيتزا وسط من اختيارك + بطاطس بالجبنة الشيدر + 2 كوكاكولا',
    descriptionEn: 'Any medium pizza + cheddar cheese fries + 2 Coca-Colas',
    price: 310,
    image: MOODS_IMAGES.artisanPizza,
  },
  {
    id: 'offer-sweet-mood',
    category: 'offers',
    nameAr: 'كومبو الموود الحلو',
    nameEn: 'Sweet Mood Duo',
    descriptionAr: 'وافل نوتيلا بالآيس كريم + مولتن كيك + 2 آيس كراميل لاتيه',
    descriptionEn: 'Nutella gelato waffle + molten lava cake + 2 iced caramel lattes',
    price: 330,
    image: MOODS_IMAGES.dessertDrinks,
  },
  {
    id: 'offer-kids-happy',
    category: 'offers',
    nameAr: 'وجبة أطفال موودز',
    nameEn: 'MOODS Kids Meal',
    descriptionAr: 'ميني تشيكن برجر أو 4 قطع ناجتس + بطاطس + عصير مانجو فريش',
    descriptionEn: 'Mini chicken burger or 4 nuggets + fries + fresh mango juice',
    price: 165,
    image: MOODS_IMAGES.smashBurger,
  },

  // ─── 2. وجبات رئيسية (Main Dishes) ──────────────────────────────────────────
  {
    id: 'main-herb-chicken',
    category: 'mains',
    nameAr: 'دجاج مشوي بالأعشاب والزعفران',
    nameEn: 'Herb Grilled Chicken & Saffron Rice',
    descriptionAr: 'صدور دجاج متبلة بالأعشاب الطازجة مع أرز بالزعفران وخضار سوتيه وصوص الفطر',
    descriptionEn: 'Herb-marinated chicken breast served with saffron rice, grilled veggies & mushroom sauce',
    price: 265,
    image: MOODS_IMAGES.mainGrill,
    badgeAr: 'اختيار الشيف',
    badgeEn: 'Chef Pick',
  },
  {
    id: 'main-beef-pepper',
    category: 'mains',
    nameAr: 'فيليه ستيك بصوص الفلفل الأسود',
    nameEn: 'Peppercorn Beef Fillet',
    descriptionAr: 'شرائح لحم فيليه طرية مشوية على الجريل مع صوص الفلفل الكريمي وبطاطس بيوريه',
    descriptionEn: 'Tender grilled beef fillet medallions with creamy peppercorn sauce and mashed potatoes',
    price: 385,
    image: MOODS_IMAGES.heroFeast,
  },
  {
    id: 'main-chicken-pane',
    category: 'mains',
    nameAr: 'تشكن كوردون بلو موودز',
    nameEn: 'MOODS Chicken Cordon Bleu',
    descriptionAr: 'دجاج مقرمش محشو تركي مدخن وجبنة موتزاريلا ذائبة مع مكرونة وايت صوص',
    descriptionEn: 'Crispy chicken stuffed with smoked turkey & mozzarella, served with creamy pasta',
    price: 275,
    image: MOODS_IMAGES.mainGrill,
  },
  {
    id: 'main-fajita-platter',
    category: 'mains',
    nameAr: 'فاهيتا دجاج سيزلنج',
    nameEn: 'Sizzling Chicken Fajita',
    descriptionAr: 'شرائح دجاج مع فلفل ألوان وبصل مشوي، تورتيلا، جواكامولي وساور كريم',
    descriptionEn: 'Sizzling chicken strips with bell peppers, onions, warm tortillas, and dips',
    price: 255,
    image: MOODS_IMAGES.mainGrill,
  },
  {
    id: 'main-mixed-grill',
    category: 'mains',
    nameAr: 'طبق موودز ميكس جريل',
    nameEn: 'MOODS Mixed Grill Platter',
    descriptionAr: 'تشكيلة شيش طاووق، كفتة مشوية، وريش ضاني مع أرز شرقي وسلطة طحينة',
    descriptionEn: 'Charcoal-grilled shish tawook, kofta, and lamb chops with spiced rice and tahini',
    price: 410,
    image: MOODS_IMAGES.mainGrill,
  },
  {
    id: 'main-alfredo-pasta',
    category: 'mains',
    nameAr: 'بيني ألفريدو بالدجاج والمشروم',
    nameEn: 'Chicken Mushroom Alfredo Pasta',
    descriptionAr: 'مكرونة بيني بالصوص الأبيض الغني، قطع دجاج مشوي، مشروم فريش وجبنة بارميزان',
    descriptionEn: 'Penne pasta tossed in rich cream sauce, grilled chicken, fresh mushrooms & parmesan',
    price: 230,
    image: MOODS_IMAGES.mainGrill,
  },

  // ─── 3. برجر وساندوتشات (Burgers & Sandwiches) ──────────────────────────────
  {
    id: 'burger-double-smash',
    category: 'burgers',
    nameAr: 'دبل سماش تشيز برجر',
    nameEn: 'Double Smash Cheeseburger',
    descriptionAr: 'قطعتان لحم بقري طازج مع شيدر معتق، بصل مكرمل، خس وصوص موودز في خبز بريوش',
    descriptionEn: 'Two smashed beef patties, aged cheddar, caramelized onions, lettuce & MOODS sauce',
    price: 215,
    image: MOODS_IMAGES.smashBurger,
    badgeAr: 'الأكثر مبيعاً',
    badgeEn: 'Top Rated',
  },
  {
    id: 'burger-mushroom-swiss',
    category: 'burgers',
    nameAr: 'مشروم سويس برجر',
    nameEn: 'Mushroom Swiss Burger',
    descriptionAr: 'برجر لحم مشوي على الفحم مغطى بجبنة سويسرية ذائبة وصوص مشروم ديمي جلاس',
    descriptionEn: 'Flame-grilled beef patty topped with melted Swiss cheese and sautéed mushrooms',
    price: 225,
    image: MOODS_IMAGES.smashBurger,
  },
  {
    id: 'burger-crispy-chicken',
    category: 'burgers',
    nameAr: 'كرانشي تشيكن رول سبايسي',
    nameEn: 'Spicy Crispy Chicken Burger',
    descriptionAr: 'صدر دجاج مقلي مقرمش بتتبيلة موودز الحارة مع كول سلو وصوص رانتش',
    descriptionEn: 'Crispy fried chicken breast in spicy seasoning, coleslaw, and house ranch sauce',
    price: 185,
    image: MOODS_IMAGES.smashBurger,
  },
  {
    id: 'sandwich-philly-steak',
    category: 'burgers',
    nameAr: 'فيللي تشيز ستيك ساندوتش',
    nameEn: 'Philly Cheesesteak Sandwich',
    descriptionAr: 'شرائح ريب آي مشوية مع فلفل ألوان وبصل مكرمل وغرقانة صوص شيدر ساخن',
    descriptionEn: 'Sliced ribeye steak with grilled peppers, onions, and warm cheddar cheese sauce',
    price: 235,
    image: MOODS_IMAGES.smashBurger,
  },
  {
    id: 'sandwich-club-moods',
    category: 'burgers',
    nameAr: 'كلوب ساندوتش موودز',
    nameEn: 'MOODS Club Sandwich',
    descriptionAr: 'توست محمص بثلاث طبقات مع دجاج مشوي، تركي مدخن، بيض، جبنة وبطاطس',
    descriptionEn: 'Triple-decker toasted club with grilled chicken, smoked turkey, cheddar & fries',
    price: 175,
    image: MOODS_IMAGES.smashBurger,
  },
  {
    id: 'sandwich-zinger-wrap',
    category: 'burgers',
    nameAr: 'تورتيلا زنجر مقرمش',
    nameEn: 'Crispy Zinger Tortilla Wrap',
    descriptionAr: 'استربس دجاج مقرمش، جبنة شيدر، هالبينو وصوص ثومية في خبز تورتيلا محمص',
    descriptionEn: 'Crispy chicken strips, cheddar, jalapeños, and garlic mayo in toasted tortilla',
    price: 165,
    image: MOODS_IMAGES.smashBurger,
  },

  // ─── 4. بيتزا ومعجنات (Pizza & Pastries) ───────────────────────────────────
  {
    id: 'pizza-pepperoni',
    category: 'pizza',
    nameAr: 'بيتزا بيبروني على الحطب',
    nameEn: 'Stone-Oven Pepperoni Pizza',
    descriptionAr: 'عجينة إيطالية هشة مع صلصة طماطم سان مارزانو، موتزاريلا فاخرة وبيبروني مقرمش',
    descriptionEn: 'Hand-stretched dough with rich tomato sauce, fresh mozzarella & crispy pepperoni',
    price: 220,
    image: MOODS_IMAGES.artisanPizza,
    badgeAr: 'طازجة من الفرن',
    badgeEn: 'Oven Fresh',
  },
  {
    id: 'pizza-margherita',
    category: 'pizza',
    nameAr: 'بيتزا مارجريتا نابولي',
    nameEn: 'Neapolitan Margherita Pizza',
    descriptionAr: 'صلصة طماطم إيطالية، جبنة موتزاريلا طازجة، أوراق ريحان وزيت زيتون بكر',
    descriptionEn: 'San Marzano tomato base, buffalo mozzarella, fresh sweet basil & olive oil',
    price: 175,
    image: MOODS_IMAGES.artisanPizza,
  },
  {
    id: 'pizza-chicken-ranch',
    category: 'pizza',
    nameAr: 'بيتزا تشيكن رانش',
    nameEn: 'Chicken Ranch Pizza',
    descriptionAr: 'قطع دجاج مشوي، فلفل ألوان، زيتون أسود، موتزاريلا وصوص رانش أصلي',
    descriptionEn: 'Grilled chicken, bell peppers, black olives, mozzarella & creamy ranch drizzle',
    price: 235,
    image: MOODS_IMAGES.artisanPizza,
  },
  {
    id: 'pizza-four-cheese',
    category: 'pizza',
    nameAr: 'بيتزا كواترو فورماجيو',
    nameEn: 'Four Cheese Pizza',
    descriptionAr: 'مزيج 4 أجبان: موتزاريلا، شيدر أحمر، ريكفور وبارميزان مع رشة زعتر بري',
    descriptionEn: 'Blend of mozzarella, aged cheddar, blue cheese, and parmesan with oregano',
    price: 230,
    image: MOODS_IMAGES.artisanPizza,
  },
  {
    id: 'pizza-seafood-supreme',
    category: 'pizza',
    nameAr: 'بيتزا سي فود سوبريم',
    nameEn: 'Seafood Supreme Pizza',
    descriptionAr: 'جمبري، كاليماري، كابوريا، فلفل ألوان وجبنة موتزاريلا مع لمسة ثوم وليمون',
    descriptionEn: 'Shrimp, calamari, crab sticks, peppers & mozzarella with lemon herb finish',
    price: 275,
    image: MOODS_IMAGES.artisanPizza,
  },
  {
    id: 'pastry-calzone',
    category: 'pizza',
    nameAr: 'كالزوني دجاج باربكيو',
    nameEn: 'BBQ Chicken Calzone',
    descriptionAr: 'فطيرة إيطالية مخبوزة محشوة دجاج باربكيو، موتزاريلا وفلفل حلو',
    descriptionEn: 'Folded stone-baked pastry stuffed with BBQ chicken, mozzarella & sweet peppers',
    price: 195,
    image: MOODS_IMAGES.artisanPizza,
  },

  // ─── 5. مقبلات (Appetizers) ─────────────────────────────────────────────────
  {
    id: 'app-cheddar-fries',
    category: 'appetizers',
    nameAr: 'بطاطس شيدر وهالبينو',
    nameEn: 'Loaded Cheddar Jalapeño Fries',
    descriptionAr: 'بطاطس مقرمشة مغطاة بصوص الجبنة الشيدر الساخن وشرائح الهالبينو والبيكون البقري',
    descriptionEn: 'Crispy golden fries topped with warm cheddar sauce, jalapeños & beef bacon',
    price: 115,
    image: MOODS_IMAGES.smashBurger,
  },
  {
    id: 'app-buffalo-wings',
    category: 'appetizers',
    nameAr: 'تشيكن وينجز بافلو أو باربكيو',
    nameEn: 'Buffalo or BBQ Chicken Wings',
    descriptionAr: '8 قطع أجنحة دجاج مقرمشة مغطاة بصوص البافلو الحار أو الباربكيو مع صوص رانش',
    descriptionEn: '8 crispy wings glazed in spicy buffalo or smoky BBQ sauce with ranch dip',
    price: 155,
    image: MOODS_IMAGES.mainGrill,
    badgeAr: 'مقرمشة',
    badgeEn: 'Crispy',
  },
  {
    id: 'app-mozzarella-sticks',
    category: 'appetizers',
    nameAr: 'أصابع موتزاريلا مقرمشة',
    nameEn: 'Crispy Mozzarella Sticks',
    descriptionAr: '6 أصابع جبنة موتزاريلا ذهبية تُقدم ساخنة مع صوص المارينارا الإيطالي',
    descriptionEn: '6 golden breaded mozzarella sticks served hot with marinara dipping sauce',
    price: 120,
    image: MOODS_IMAGES.artisanPizza,
  },
  {
    id: 'app-chicken-tenders',
    category: 'appetizers',
    nameAr: 'تشيكن تندرز هاني مسترد',
    nameEn: 'Honey Mustard Chicken Tenders',
    descriptionAr: 'شرائح صدور دجاج مقرمشة مع بطاطس وصوص العسل بالمستردة',
    descriptionEn: 'Crispy chicken tenders served with seasoned fries and honey mustard dip',
    price: 150,
    image: MOODS_IMAGES.smashBurger,
  },
  {
    id: 'app-onion-rings',
    category: 'appetizers',
    nameAr: 'حلقات بصل مقرمشة',
    nameEn: 'Golden Onion Rings',
    descriptionAr: 'حلقات بصل مغلفة بالبقسماط المتبل تُقدم مع صوص باربكيو مدخن',
    descriptionEn: 'Crunchy beer-battered-style onion rings served with smoky BBQ sauce',
    price: 90,
    image: MOODS_IMAGES.smashBurger,
  },
  {
    id: 'app-caesar-salad',
    category: 'appetizers',
    nameAr: 'سلطة سيزر بالدجاج المشوي',
    nameEn: 'Grilled Chicken Caesar Salad',
    descriptionAr: 'خس كابوتشي طازج، خبز كروتون محمص، جبنة بارميزان وصوص سيزر كريمي',
    descriptionEn: 'Crisp romaine lettuce, garlic croutons, parmesan shavings & house Caesar dressing',
    price: 165,
    image: MOODS_IMAGES.mainGrill,
  },

  // ─── 6. حلويات (Desserts) ───────────────────────────────────────────────────
  {
    id: 'dessert-belgian-waffle',
    category: 'desserts',
    nameAr: 'وافل بلجيكي بالشوكولاتة والآيس كريم',
    nameEn: 'Belgian Chocolate Gelato Waffle',
    descriptionAr: 'وافل ساخن مقرمش مغطى بشوكولاتة بلجيكية ذائبة وبولة آيس كريم فانيليا وفراولة',
    descriptionEn: 'Warm crisp waffle drizzled with melted Belgian chocolate, vanilla gelato & berries',
    price: 145,
    image: MOODS_IMAGES.dessertDrinks,
    badgeAr: 'الأشهر في الكافيه',
    badgeEn: 'Cafe Favorite',
  },
  {
    id: 'dessert-molten-cake',
    category: 'desserts',
    nameAr: 'مولتن كيك شوكولاتة ساخنة',
    nameEn: 'Warm Chocolate Molten Cake',
    descriptionAr: 'كيك شوكولاتة غني بقلب شوكولاتة سائل يُقدم مع بولة آيس كريم فانيليا',
    descriptionEn: 'Rich dark chocolate lava cake served warm with a scoop of vanilla ice cream',
    price: 150,
    image: MOODS_IMAGES.dessertDrinks,
  },
  {
    id: 'dessert-lotus-crepe',
    category: 'desserts',
    nameAr: 'كريب لوتس ونوتيلا',
    nameEn: 'Lotus & Nutella Crepe',
    descriptionAr: 'كريب فرنسي ناعم محشو ومغطى بزبدة اللوتس والنوتيلا وبسكويت لوتس مطحون',
    descriptionEn: 'Delicate French crepe loaded with Lotus Biscoff spread, Nutella & biscuit crumble',
    price: 140,
    image: MOODS_IMAGES.dessertDrinks,
  },
  {
    id: 'dessert-san-sebastian',
    category: 'desserts',
    nameAr: 'تشيز كيك سان سيباستيان',
    nameEn: 'San Sebastian Cheesecake',
    descriptionAr: 'تشيز كيك محروقة على الطريقة الإسبانية بقوام كريمي مع صوص شوكولاتة دافئ',
    descriptionEn: 'Creamy Basque burnt cheesecake topped with warm melted chocolate pour-over',
    price: 165,
    image: MOODS_IMAGES.dessertDrinks,
  },
  {
    id: 'dessert-cinnabon-roll',
    category: 'desserts',
    nameAr: 'سينابون رول بالكراميل والبيكان',
    nameEn: 'Caramel Pecan Cinnamon Roll',
    descriptionAr: 'رول قرفة طازج ومغطى بكريمة الجبنة اللذيذة وصوص الكراميل المملح',
    descriptionEn: 'Freshly baked cinnamon roll topped with cream cheese frosting & salted caramel',
    price: 125,
    image: MOODS_IMAGES.dessertDrinks,
  },
  {
    id: 'dessert-brownie-skillet',
    category: 'desserts',
    nameAr: 'طاجن براونيز ساخن بالآيس كريم',
    nameEn: 'Hot Fudge Brownie Skillet',
    descriptionAr: 'براونيز شوكولاتة فادج دافئة في طاجن ساخن مع آيس كريم وصوص كراميل',
    descriptionEn: 'Warm fudgy chocolate brownie skillet topped with vanilla gelato and caramel',
    price: 155,
    image: MOODS_IMAGES.dessertDrinks,
  },

  // ─── 7. مشروبات ساخنة وباردة (Hot & Cold Drinks) ─────────────────────────────
  {
    id: 'drink-iced-caramel-latte',
    category: 'drinks',
    nameAr: 'آيس كراميل لاتيه موودز',
    nameEn: 'MOODS Iced Caramel Latte',
    descriptionAr: 'إسبريسو محمص طازج مع حليب مثلج، كريمة مخفوقة وصوص كراميل غني',
    descriptionEn: 'Fresh espresso over chilled milk, whipped cream & rich caramel drizzle',
    price: 95,
    image: MOODS_IMAGES.dessertDrinks,
    badgeAr: 'منعش',
    badgeEn: 'Refreshing',
  },
  {
    id: 'drink-strawberry-mojito',
    category: 'drinks',
    nameAr: 'موهيتو فراولة ونعناع',
    nameEn: 'Strawberry Mint Mojito',
    descriptionAr: 'فراولة طازجة مع أوراق النعناع، ليمون فريش، ثلج مجروش وصودا فوارة',
    descriptionEn: 'Crushed fresh strawberries, mint leaves, zesty lime, ice & sparkling soda',
    price: 85,
    image: MOODS_IMAGES.dessertDrinks,
  },
  {
    id: 'drink-spanish-latte',
    category: 'drinks',
    nameAr: 'سبانيش لاتيه (ساخن / مثلج)',
    nameEn: 'Spanish Latte (Hot / Iced)',
    descriptionAr: 'دبل شوت إسبريسو متوازن مع الحليب المكثف المحلى والفوم الناعم',
    descriptionEn: 'Balanced double espresso shot with sweetened condensed milk and silky foam',
    price: 90,
    image: MOODS_IMAGES.dessertDrinks,
  },
  {
    id: 'drink-oreo-milkshake',
    category: 'drinks',
    nameAr: 'ميلك شيك أوريو فادج',
    nameEn: 'Oreo Fudge Milkshake',
    descriptionAr: 'آيس كريم فانيليا مضروب مع بسكويت أوريو وصوص شوكولاتة وكريمة',
    descriptionEn: 'Thick vanilla ice cream shake blended with Oreo cookies and chocolate fudge',
    price: 105,
    image: MOODS_IMAGES.dessertDrinks,
  },
  {
    id: 'drink-mango-smoothie',
    category: 'drinks',
    nameAr: 'سموزي مانجو قناوي فريش',
    nameEn: 'Fresh Qena Mango Smoothie',
    descriptionAr: 'مانجو طبيعي 100% مثلج بدون إضافات صناعية — طعم الصعيد الأصلي',
    descriptionEn: '100% natural iced local Qena mango smoothie — pure fresh flavor',
    price: 80,
    image: MOODS_IMAGES.dessertDrinks,
  },
  {
    id: 'drink-turkish-cappuccino',
    category: 'drinks',
    nameAr: 'كابتشينو إيطالي / قهوة تركي موودز',
    nameEn: 'Italian Cappuccino / Turkish Coffee',
    descriptionAr: 'إسبريسو غني مع رغوة حليب كريمية أو قهوة تركي محمصة على الرمل',
    descriptionEn: 'Rich espresso with velvety microfoam or aromatic dark-roast Turkish coffee',
    price: 65,
    image: MOODS_IMAGES.dessertDrinks,
  },
];

export const CUSTOMER_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    authorAr: 'أحمد محمود',
    authorEn: 'Ahmed Mahmoud',
    visitTypeAr: 'طلب عائلي — الدور الثاني',
    visitTypeEn: 'Family Dinner — 2nd Floor',
    rating: 5,
    textAr: 'أحسن مكان في قنا للعائلات! الدور التاني هادي ومريح جداً، والأولاد انبسطوا في ركن الألعاب وإحنا طلبنا سماش برجر وبيتزا بيبروني كانوا سخنين وطعمهم ممتاز.',
    textEn: 'Best family spot in Qena! The second floor is quiet and super cozy, the kids loved the play area while we enjoyed hot Smash Burgers and Pepperoni Pizza.',
    dateAr: 'منذ يومين',
    dateEn: '2 days ago',
  },
  {
    id: 'rev-2',
    authorAr: 'سارة عبد الرحمن',
    authorEn: 'Sara Abdelrahman',
    visitTypeAr: 'طلب توصيل أونلاين',
    visitTypeEn: 'Online Delivery Order',
    rating: 5,
    textAr: 'التوصيل وصل في نص ساعة لشارع المحطة والأكل مغلف كويس وسخن. فكرة الطلب من المنيو وإرساله على الواتساب وفرت وقت كتير بدل انتظار التليفون.',
    textEn: 'Delivery arrived in 30 minutes well-packed and hot. Ordering straight from the menu via WhatsApp saved us so much waiting time on the phone.',
    dateAr: 'منذ أسبوع',
    dateEn: '1 week ago',
  },
  {
    id: 'rev-3',
    authorAr: 'كريم حسان',
    authorEn: 'Kareem Hassan',
    visitTypeAr: 'قعدة كافيه — أصدقاء',
    visitTypeEn: 'Cafe Hangout — Friends',
    rating: 4,
    textAr: 'الوافل بالشوكولاتة والآيس كراميل لاتيه مستواهم عالي جداً مقارنة بأي كافيه في قنا، والديكور والإضاءة بيدوا موود رايق بالليل.',
    textEn: 'The Belgian chocolate waffle and iced caramel latte are top-notch for Qena, and the lighting gives such a great late-night vibe.',
    dateAr: 'منذ أسبوعين',
    dateEn: '2 weeks ago',
  },
  {
    id: 'rev-4',
    authorAr: 'منى الطاهر',
    authorEn: 'Mona El-Taher',
    visitTypeAr: 'استلام تيك أواي',
    visitTypeEn: 'Takeaway Pickup',
    rating: 5,
    textAr: 'دايماً باطلب تيك أواي وجبة الدجاج المشوي مع الرز بالزعفران قبل ما أروح، الكونتر سريع ومنظم جداً والمكان نضيف في شارع 23 يوليو.',
    textEn: 'I always grab the herb grilled chicken platter as takeaway on my way home. The counter is fast and organized right on 23 July Street.',
    dateAr: 'منذ 3 أسابيع',
    dateEn: '3 weeks ago',
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'gal-1',
    src: MOODS_IMAGES.cafeInterior,
    altAr: 'صورة توضيحية لصالة مطعم وكافيه من الداخل بدورين وإضاءة دافئة',
    altEn: 'Illustrative photo of a two-floor restaurant and cafe interior with warm lighting',
    captionAr: 'جلسات الدورين المريحة في قلب قنا',
    captionEn: 'Two-floor cozy lounge seating in Qena',
    tall: true,
  },
  {
    id: 'gal-2',
    src: MOODS_IMAGES.smashBurger,
    altAr: 'صورة توضيحية لدبل سماش تشيز برجر بجبن الشيدر الذائب وخبز البريوش',
    altEn: 'Illustrative photo of a double smash cheeseburger with melted cheddar on a brioche bun',
    captionAr: 'دبل سماش برجر بصوص موودز الخاص',
    captionEn: 'Double Smash Burger with house sauce',
  },
  {
    id: 'gal-3',
    src: MOODS_IMAGES.artisanPizza,
    altAr: 'صورة توضيحية لبيتزا بيبروني مخبوزة بالجبن والريحان',
    altEn: 'Illustrative photo of freshly baked pepperoni pizza with basil leaves',
    captionAr: 'بيتزا طازجة تخرج من الفرن فوراً',
    captionEn: 'Stone-baked pizza straight from the oven',
    tall: true,
  },
  {
    id: 'gal-4',
    src: MOODS_IMAGES.mainGrill,
    altAr: 'صورة توضيحية لطبق دجاج مشوي بالأعشاب مع أرز بالزعفران',
    altEn: 'Illustrative photo of herb-grilled chicken breast fillets with saffron rice',
    captionAr: 'دجاج مشوي بالأعشاب مع أرز بالزعفران',
    captionEn: 'Herb-grilled chicken & saffron rice',
  },
  {
    id: 'gal-5',
    src: MOODS_IMAGES.dessertDrinks,
    altAr: 'صورة توضيحية لوافل بلجيكي بالشوكولاتة الداكنة وبولة آيس كريم فانيليا',
    altEn: 'Illustrative photo of a Belgian waffle with dark chocolate drizzle and vanilla gelato',
    captionAr: 'وافل بلجيكي بالشوكولاتة والآيس كريم',
    captionEn: 'Belgian Chocolate Gelato Waffle',
  },
  {
    id: 'gal-6',
    src: MOODS_IMAGES.heroFeast,
    altAr: 'صورة توضيحية لطبق فيليه ستيك مشوي بصوص الفلفل الأسود',
    altEn: 'Illustrative photo of a grilled beef fillet steak with peppercorn sauce',
    captionAr: 'فيليه ستيك بصوص الفلفل الأسود',
    captionEn: 'Peppercorn Beef Fillet Steak',
  },
];
