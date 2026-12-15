import { ArrowDown, MapPin } from 'lucide-react';
import { MOODS_IMAGES, type Language } from '../config/restaurantConfig';
import { getCopy } from '../config/translations';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  lang: Language;
}

export function HeroSection({ lang }: HeroSectionProps) {
  const copy = getCopy(lang);

  return (
    <section
      id="top"
      className="relative bg-[#1B1B1F] text-[#FFF6E9] overflow-hidden"
    >
      {/* Full-bleed atmospheric background photograph */}
      <div className="absolute inset-0">
        <SafeImage
          src={MOODS_IMAGES.heroFeast}
          alt={
            lang === 'ar'
              ? 'صورة توضيحية لطبق فيليه ستيك مشوي بصوص الفلفل الأسود'
              : 'Illustrative photo of a grilled beef fillet steak with peppercorn sauce'
          }
          width={1376}
          height={768}
          loading="eager"
          fetchPriority="high"
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${
            lang === 'ar'
              ? 'bg-gradient-to-l from-[#1B1B1F]/95 via-[#1B1B1F]/70 to-[#1B1B1F]/30'
              : 'bg-gradient-to-r from-[#1B1B1F]/95 via-[#1B1B1F]/70 to-[#1B1B1F]/30'
          }`}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1B1B1F] to-transparent"
        />
      </div>

      {/* Hero content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 lg:py-28">
        <div className="max-w-2xl animate-fade-up">
          {/* Google rating badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#1B1B1F]/80 border border-[#F5B700]/40 text-[#F5B700] text-xs sm:text-sm font-bold mb-5 backdrop-blur-sm">
            <span>{copy.hero.badge}</span>
          </div>

          <p className="font-display text-lg sm:text-xl font-bold text-[#FF5A3C] tracking-wide mb-2">
            {lang === 'ar' ? 'MOODS · موودز قنا' : 'MOODS Restaurant & Cafe'}
          </p>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.18] text-[#FFF6E9] mb-5">
            {copy.hero.headline}
          </h1>

          <p className="text-base sm:text-lg text-[#FFF6E9]/90 leading-relaxed mb-8 max-w-xl">
            {copy.hero.subtext}
          </p>

          {/* Primary & secondary CTAs */}
          <div className="flex flex-wrap items-center gap-3.5 mb-8">
            <a
              href="#order-type"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#DF3E20] hover:bg-[#C93216] text-white font-bold text-base transition-transform duration-150 hover:-translate-y-0.5 shadow-lg shadow-[#FF5A3C]/25 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B700]"
            >
              <span>{copy.hero.ctaOrder}</span>
            </a>

            <a
              href="#menu"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FFF6E9]/10 hover:bg-[#FFF6E9]/20 border border-[#FFF6E9]/35 text-[#FFF6E9] font-bold text-base transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B700]"
            >
              <span>{copy.hero.ctaMenu}</span>
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#FFF6E9]/80">
            <MapPin className="w-4 h-4 text-[#F5B700] shrink-0" aria-hidden="true" />
            <span>{copy.hero.locationLine}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
