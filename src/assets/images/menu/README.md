# Menu photos (illustrative AI images)

These are illustrative AI photos for menu items that have no real photo. A real photo uploaded
from the owner panel (the sheet's photo cell) always overrides them.

## Naming convention

- File: `src/assets/images/menu/<stem>.webp` - 700px wide, WebP quality 78 (~23-40 KB each).
- Stem counter: reserved per item, zero-padded to 3 digits. `a001`..`a004` are the first four;
  `f021`..`f205` are reserved for the 185 remaining items in prompt-list order (item 1 = `f021`).
  Do not overwrite a stem; a stem is reserved for its item even while the image is still pending.
- Next free stem after this list: **f206**.
- Map: `src/utils/menuPhotos.ts` - key is the exact menu-sheet name; parenthetical size suffixes
  (`(Single)`, `(Double)`, `(Triple)`) are stripped at lookup so one photo covers all sizes.
- Prompt library: `tools/menu-photos/prompts.json` - key is the exact menu-sheet name.

## Shared style string (prepend to every prompt)

`Photorealistic food photograph, single dish alone centered in frame, no side dishes, no fries, no drink, no cutlery clutter, no text, no logos, no branding, soft daylight, light neutral background, appetizing restaurant menu photo`

## Status

- Published: **205 names** — every planned item now has an illustrative photo.
  The last 28 (f038-f041, f118-f120, f129-f137, f147-f152, f198-f205) landed 17 Dec 2026.
- Pending: **28 names** (image generation stopped at the daily limit of 210 images/day).
- Categories excluded by design: إضافات / اضافات / صوصات (add-ons and sauces) keep neutral name blocks.

## Published names

- `a001.webp` - كرواسون تركي تشيز
- `a002.webp` - كرواسون تشيز لافر
- `a003.webp` - كرواسون سموكي هوكي
- `a004.webp` - كرواسون نوتيلا
- `f005.webp` - الافونجي
- `f006.webp` - ايطاليان موزريلا
- `f007.webp` - بسطرمة رول
- `f008.webp` - مودز سموكي
- `f009.webp` - ميرولا
- `f010.webp` - كروك مودز
- `f011.webp` - فرنش توست تركي تشيز
- `f012.webp` - فرنش توست تشيكن تشيز
- `f013.webp` - فرنش توست تشيز لافر
- `f014.webp` - فرنش توست ميكس سموكد
- `f015.webp` - راب رول تشيزي اومليت
- `f016.webp` - راب رول كاليفورنيا اومليت
- `f017.webp` - Classic
- `f018.webp` - Boom Mozzarella
- `f019.webp` - Moods Fire
- `f020.webp` - Chicken Ranchy
- `f022.webp` - Chicken Turkey
- `f023.webp` - Grilly
- `f024.webp` - Grilled Cordon Bleu
- `f025.webp` - Moods Chicken Burger
- `f026.webp` - Cheese Burger
- `f027.webp` - Mozzarella Burger
- `f028.webp` - Smoke House
- `f029.webp` - Moods Burger
- `f030.webp` - Spicy Burger
- `f031.webp` - Jousy Lousy Burger
- `f032.webp` - Twister
- `f033.webp` - Fajita Chicken
- `f034.webp` - Roll Potatoes
- `f035.webp` - Burger Wrap
- `f036.webp` - Moods Tako Roll
- `f037.webp` - Vega Shrimp Fajita
- `f042.webp` - Mini Burger
- `f043.webp` - Double Mini Burger
- `f044.webp` - Coach Meal 2 Pieces
- `f045.webp` - Coach Meal 3 Pieces
- `f046.webp` - Snack Box
- `f047.webp` - Dinner Box
- `f048.webp` - Couple Box
- `f049.webp` - Boom Box
- `f050.webp` - Mini Family
- `f051.webp` - Family
- `f052.webp` - Big Family
- `f053.webp` - Moods Mix
- `f054.webp` - Crispy Strips
- `f055.webp` - Jumpo Crespy Strips
- `f056.webp` - Family Crespy Strips
- `f057.webp` - بطاطس صغير
- `f058.webp` - بطاطس كبير
- `f059.webp` - مكس فرايز
- `f060.webp` - Rizo
- `f061.webp` - Fajita Rizo
- `f062.webp` - Shrimp Rizo
- `f063.webp` - جريلد تشيكن باربيكو
- `f064.webp` - جريلد تشيكن رانش
- `f065.webp` - فتة فرايد
- `f066.webp` - ديناميت فرايد
- `f067.webp` - تشيز كيك نوتيلا - اوريو
- `f068.webp` - تشيز كيك شوكولات - كراميل - فراولة - توت أزرق
- `f069.webp` - طاجن نوتيلا
- `f070.webp` - براونيز
- `f071.webp` - قشطوطة
- `f072.webp` - سينابون
- `f073.webp` - وافل
- `f074.webp` - وافل فروت شوكولت
- `f075.webp` - فادج
- `f076.webp` - طاجن لوتس
- `f077.webp` - روتا فواكه
- `f078.webp` - ديسباسيتو
- `f079.webp` - مولتن كيك
- `f080.webp` - تشيز كيك لوتس
- `f081.webp` - طاجن لوتس نوتيلا
- `f082.webp` - وافل شوكولاتة
- `f083.webp` - ريد فيلفيت
- `f084.webp` - روتا شوكليت
- `f085.webp` - ليمون
- `f086.webp` - ليمون نعناع
- `f087.webp` - برتقال
- `f088.webp` - موز باللبن
- `f089.webp` - جوافة
- `f090.webp` - جوافة نعناع
- `f091.webp` - مانجو
- `f092.webp` - فراولة
- `f093.webp` - فراولة موز
- `f094.webp` - بطيخ
- `f095.webp` - بطيخ ريحان
- `f096.webp` - كيوي
- `f097.webp` - أفوكادو
- `f098.webp` - اسبرسو سنجل
- `f099.webp` - اسبرسو دبل
- `f100.webp` - امريكانو
- `f101.webp` - ميكاتو سنجل
- `f102.webp` - ميكاتو دبل
- `f103.webp` - نسكافيه
- `f104.webp` - موكا
- `f105.webp` - موكا كراميل لاتيه
- `f106.webp` - موكا نعناع
- `f107.webp` - كابتشينو
- `f108.webp` - لاتيه
- `f109.webp` - لاتيه جوز هند قرفة
- `f110.webp` - لاتيه فلفل
- `f111.webp` - لاتيه كراميل قرفة
- `f112.webp` - لاتيه لوتس
- `f113.webp` - كافندر لاتيه
- `f114.webp` - مانشا لاتيه
- `f115.webp` - سبانش لاتيه
- `f116.webp` - قهوة تركي سنجل
- `f117.webp` - قهوة تركي دبل
- `f121.webp` - شاي كرك
- `f122.webp` - أعشاب
- `f123.webp` - هوت سيدر
- `f124.webp` - اناناس سيدر
- `f125.webp` - سحلب
- `f126.webp` - سحلب فواكه
- `f127.webp` - سحلب لوتس
- `f128.webp` - سحلب مكسرات
- `f132.webp` - هوت شوكليت
- `f136.webp` - برتقال بالجزر
- `f138.webp` - مودز باور
- `f139.webp` - ماكس باور
- `f140.webp` - زبادي عسل
- `f141.webp` - زبادي نعناع
- `f142.webp` - زبادي فراولة
- `f143.webp` - زبادي توت ازرق
- `f144.webp` - زبادي مانجو
- `f145.webp` - زبادي موز عسل
- `f146.webp` - مانجو موز
- `f153.webp` - فراوله موز
- `f154.webp` - بطيخ نعناع
- `f155.webp` - خوخ
- `f156.webp` - كوكتيل مادنس
- `f157.webp` - كيوي موز
- `f158.webp` - بانكولادا
- `f159.webp` - بلو كوكتيل
- `f160.webp` - ايس لاتيه
- `f161.webp` - ايس سبانش لاتيه
- `f162.webp` - ايس لاتيه نكهات
- `f163.webp` - فرابيه كلاسيك
- `f164.webp` - فرابيه كراميل
- `f165.webp` - فرابيه موكا
- `f166.webp` - فرابيه نوتيلا
- `f167.webp` - فرابيه لوتس
- `f168.webp` - فرابيه شوكولاته بندق
- `f169.webp` - فرابيه اوريو
- `f170.webp` - فرابيه مانشا
- `f171.webp` - فانيليا
- `f172.webp` - شوكولاته
- `f173.webp` - كوكيز كريمه
- `f174.webp` - موز وزبده فول سوداني
- `f175.webp` - افوكادو شوكولاته نعناع
- `f176.webp` - تشيز كيك
- `f177.webp` - اوريو
- `f178.webp` - لوتس
- `f179.webp` - نوتيلا اسبرسو
- `f180.webp` - ميكا
- `f181.webp` - موز عين جمل
- `f182.webp` - ثري كولرز
- `f183.webp` - فراوله باشون
- `f184.webp` - رمان موهيتو
- `f185.webp` - بلو موهيتو
- `f186.webp` - صن شاين
- `f187.webp` - موهيتو
- `f188.webp` - بطيخ صن ست
- `f189.webp` - كيوي بنش
- `f190.webp` - صن رايز
- `f191.webp` - توست
- `f192.webp` - ريدبول
- `f193.webp` - سيرو
- `f194.webp` - في كولا
- `f195.webp` - ماكسي كوك
- `f196.webp` - موسي
- `f197.webp` - مياه معدنية

## Pending names (stem already reserved)

- `f038.webp` - Casadella Grilled Chicken
- `f039.webp` - Ranchy Crunchy Shrimp
- `f040.webp` - Kids Strips
- `f041.webp` - Mini Classic
- `f118.webp` - قهوة فرنساوي
- `f119.webp` - قهوة
- `f120.webp` - شاي
- `f129.webp` - كولد اند فلو
- `f130.webp` - برتقال - جريب - قرفة - ليمون - عسل
- `f131.webp` - هوت شوكلت بلاك اند وايت
- `f133.webp` - هوت شوكليت نعناع
- `f134.webp` - B 12
- `f135.webp` - اوميجا 3
- `f137.webp` - بلح باللبن
- `f147.webp` - مانجو ريحان
- `f148.webp` - منت مانجو باشون
- `f149.webp` - مانجوخوخ
- `f150.webp` - مانجو كيوي
- `f151.webp` - فراوله
- `f152.webp` - ميكس بيري
- `f198.webp` - 1 سكوب
- `f199.webp` - 2 سكوب
- `f200.webp` - 3 سكوب
- `f201.webp` - Icecream Alaska
- `f202.webp` - Icecream Red-Sea
- `f203.webp` - Icecream Moods
- `f204.webp` - Ice Oreo
- `f205.webp` - Icecream Colors
