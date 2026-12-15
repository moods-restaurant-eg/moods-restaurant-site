import { Star, ExternalLink } from 'lucide-react';
import { RESTAURANT_CONFIG, type Language } from '../config/restaurantConfig';
import { getCopy } from '../config/translations';

interface ReviewsCarouselProps {
  lang: Language;
}

export function ReviewsCarousel({ lang }: ReviewsCarouselProps) {
  const copy = getCopy(lang);

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="bg-[#FFF6E9] py-14 sm:py-20 border-b border-[#1B1B1F]/10"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2
            id="reviews-heading"
            className="font-display text-3xl sm:text-4xl font-extrabold text-[#1B1B1F] mb-2"
          >
            {copy.reviews.sectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#1B1B1F]/75">
            {copy.reviews.sectionSubtitle}
          </p>
        </div>

        <div
          data-testid="google-reviews-card"
          className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-[#1B1B1F]/10 text-center space-y-5"
        >
          <div className="flex flex-col items-center gap-2">
            <div
              dir="ltr"
              className="flex items-center gap-1 text-[#F5B700]"
              aria-label={`${RESTAURANT_CONFIG.googleRating} / 5`}
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-6 h-6 ${
                    i < 4
                      ? 'fill-[#F5B700] text-[#F5B700]'
                      : 'text-[#F5B700]/45'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#1B1B1F] tabular-nums">
              <span dir="ltr" className="inline-block">
                {RESTAURANT_CONFIG.googleRating} / 5
              </span>{' '}
              <span className="text-base sm:text-lg font-bold text-[#1B1B1F]/65">
                ({RESTAURANT_CONFIG.googleReviewCount}{' '}
                {lang === 'ar' ? 'تقييم' : 'reviews'})
              </span>
            </p>
          </div>

          <p className="text-base sm:text-lg text-[#1B1B1F]/85 leading-relaxed max-w-xl mx-auto">
            {copy.reviews.googleSummary}
          </p>

          <div>
            <a
              href={RESTAURANT_CONFIG.googleMapsReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="google-maps-reviews-link"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#DF3E20] hover:bg-[#C93216] text-white font-bold text-sm sm:text-base transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B1B1F]"
            >
              <span>{copy.reviews.ctaGoogleMaps}</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>

          <p className="text-xs sm:text-sm text-[#1B1B1F]/60 pt-2 border-t border-[#1B1B1F]/8 max-w-md mx-auto">
            {copy.reviews.comingSoonNote}
          </p>
        </div>
      </div>
    </section>
  );
}
