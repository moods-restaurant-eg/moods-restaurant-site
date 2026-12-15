import { ShoppingBag } from 'lucide-react';
import { type Language } from '../config/restaurantConfig';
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
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[#1B1B1F]/95 backdrop-blur-md border-t border-white/10 px-4 flex items-center justify-center"
    >
      <button
        type="button"
        onClick={onOpenCart}
        data-testid="mobile-cart-button"
        className="w-full h-11 rounded-xl bg-[#DF3E20] hover:bg-[#C93216] text-white px-5 flex items-center justify-between gap-3 font-bold text-sm cursor-pointer shadow-md transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
          <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{copy.mobileBar.viewCart}</span>
          <span className="tabular-nums bg-black/20 px-2 py-0.5 rounded-full text-xs font-extrabold">
            {itemCount}
          </span>
        </span>
        <span className="tabular-nums text-sm font-extrabold">
          {total} {copy.menu.currency}
        </span>
      </button>
    </div>
  );
}
