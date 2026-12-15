import { Phone, ShoppingBag } from 'lucide-react';
import { RESTAURANT_CONFIG, type Language } from '../config/restaurantConfig';
import { getCopy } from '../config/translations';

interface MobileStickyBarProps {
  lang: Language;
  itemCount: number;
  total: number;
  onOpenCart: () => void;
}

export function MobileStickyBar({
  lang,
  itemCount,
  total,
  onOpenCart,
}: MobileStickyBarProps) {
  const copy = getCopy(lang);

  return (
    <div
      data-testid="mobile-sticky-bar"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[#1B1B1F]/95 backdrop-blur-md border-t border-white/15 px-3 flex items-center gap-2.5"
    >
      <button
        type="button"
        onClick={onOpenCart}
        data-testid="mobile-cart-button"
        className="flex-1 h-11 rounded-xl bg-[#DF3E20] hover:bg-[#C93216] text-white px-4 flex items-center justify-between gap-2 font-bold text-sm cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{copy.mobileBar.viewCart}</span>
          <span className="tabular-nums bg-[#1B1B1F]/25 px-1.5 py-0.5 rounded text-xs">
            {itemCount}
          </span>
        </span>
        <span className="tabular-nums text-xs sm:text-sm font-extrabold">
          {total} {copy.menu.currency}
        </span>
      </button>

      <a
        href={RESTAURANT_CONFIG.phoneHref}
        className="h-11 px-4 rounded-xl bg-[#F5B700] hover:bg-[#e0a800] text-[#1B1B1F] font-bold text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
      >
        <Phone className="w-4 h-4" aria-hidden="true" />
        <span>{copy.mobileBar.callUs}</span>
      </a>
    </div>
  );
}
