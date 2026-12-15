# Menu photos (illustrative AI images)

These are illustrative AI photos for menu items that have no real photo. A real photo uploaded
from the owner panel (the sheet's photo cell) always overrides them.

## Naming convention

- File: `src/assets/images/menu/<stem>.webp` - 700px wide, WebP quality 78 (~35-40 KB each).
- Stem counter: the item's 1-based index in the prompt list, zero-padded to 3 digits (`f021`, `f022`, ...).
  The first four were generated in an earlier batch and are named `a001`..`a004`.
- Next free stem: **f021**.
- Map: `src/utils/menuPhotos.ts` - key is the exact menu-sheet name; parenthetical size suffixes
  (`(Single)`, `(Double)`, `(Triple)`) are stripped at lookup so one photo covers all sizes.
- Do not overwrite a stem; always take the next free number.

## Shared style string (prepend to every prompt)

`Photorealistic food photograph, single dish alone centered in frame, no side dishes, no fries, no drink, no cutlery clutter, no text, no logos, no branding, soft daylight, light neutral background, appetizing, glossy, shallow depth of field, professional studio lighting, warm cream surface with a soft floor shadow`

## Items that already have a generated photo (20 names, 28 menu rows)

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

## Not done yet

All other categories (burgers, pizza, grills, wraps, chicken meals, strips, kids, healthy, rizo,
fattah, potatoes, desserts, fresh juices, hot drinks, power drinks, yogurt, smoothies, iced coffee,
milkshakes, boba, soft drinks, ice cream). Add-ons and sauces stay as neutral name blocks by design.
