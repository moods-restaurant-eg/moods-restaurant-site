// Illustrative AI-generated photos for menu items that have no real photo.
// Only used when the sheet's photo cell is empty; a real uploaded photo always wins.
// Names match the menu sheet exactly (parenthetical sizes like "(Single)" are ignored).
const GENERATED_PHOTOS: Record<string, string> = {
  'كرواسون تركي تشيز': '/src/assets/images/menu/a001.webp',
  'كرواسون تشيز لافر': '/src/assets/images/menu/a002.webp',
  'كرواسون سموكي هوكي': '/src/assets/images/menu/a003.webp',
  'كرواسون نوتيلا': '/src/assets/images/menu/a004.webp',
  'الافروجي': '/src/assets/images/menu/f005.webp',
  'ايطاليان موزريلا': '/src/assets/images/menu/f006.webp',
  'بسطرمة رول': '/src/assets/images/menu/f007.webp',
  'مودز سموكي': '/src/assets/images/menu/f008.webp',
  'ميرولا': '/src/assets/images/menu/f009.webp',
  'كروك مودز': '/src/assets/images/menu/f010.webp',
  'فرنش توست تركي تشيز': '/src/assets/images/menu/f011.webp',
  'فرنش توست تشيكن تشيز': '/src/assets/images/menu/f012.webp',
  'فرنش توست تشيز لافر': '/src/assets/images/menu/f013.webp',
  'فرنش توست ميكس سموكد': '/src/assets/images/menu/f014.webp',
  'راب رول تشيزي اومليت': '/src/assets/images/menu/f015.webp',
  'راب رول كاليفورنيا اومليت': '/src/assets/images/menu/f016.webp',
  'Classic': '/src/assets/images/menu/f017.webp',
  'Boom Mozzarella': '/src/assets/images/menu/f018.webp',
  'Moods Fire': '/src/assets/images/menu/f019.webp',
  'Chicken Ranchy': '/src/assets/images/menu/f020.webp',
};

const normalizeName = (name: string): string =>
  name.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();

export function generatedMenuPhoto(name: string): string {
  if (!name) return '';
  return GENERATED_PHOTOS[normalizeName(name)] ?? '';
}
