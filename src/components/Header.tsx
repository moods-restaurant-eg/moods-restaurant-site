import { ShoppingBag, Globe } from 'lucide-react';
import type { Language } from '../config/restaurantConfig';
import { getCopy } from '../config/translations';

interface HeaderProps {
  lang: Language;
  onToggleLang: () => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function Header({
  lang,
  onToggleLang,
  cartCount,
  onOpenCart,
}: HeaderProps) {
  const copy = getCopy(lang);

  return (
    <header className="bg-[#1B1B1F] text-[#FFF6E9] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#FFF6E9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B700] rounded"
        >
          MOODS
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary Navigation'}
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#FFF6E9]/85"
        >
          <a
            href="#menu"
            className="hover:text-[#F5B700] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            {copy.nav.menu}
          </a>
          <a
            href="#features"
            className="hover:text-[#F5B700] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            {copy.nav.features}
          </a>
          <a
            href="#reviews"
            className="hover:text-[#F5B700] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            {copy.nav.reviews}
          </a>
          <a
            href="#gallery"
            className="hover:text-[#F5B700] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            {copy.nav.gallery}
          </a>
          <a
            href="#location"
            className="hover:text-[#F5B700] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            {copy.nav.location}
          </a>
        </nav>

        {/* Zone 3: AR/EN toggle + Primary Cart CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={copy.nav.langSwitchAria}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-[#FFF6E9] hover:text-[#F5B700] hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B700]"
          >
            <Globe className="w-4 h-4" aria-hidden="true" />
            <span>{copy.nav.langSwitch}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            data-testid="header-cart-button"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#DF3E20] hover:bg-[#C93216] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B700]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>{copy.nav.cart}</span>
            <span
              data-testid="header-cart-count"
              className="tabular-nums bg-[#1B1B1F]/25 px-1.5 py-0.5 rounded-md text-xs font-extrabold"
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
