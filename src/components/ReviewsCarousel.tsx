import { useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';
import { CUSTOMER_REVIEWS, type Language } from '../config/restaurantConfig';
import { getCopy } from '../config/translations';

interface ReviewsCarouselProps {
  lang: Language;
}

export function ReviewsCarousel({ lang }: ReviewsCarouselProps) {
  const copy = getCopy(lang);
  const [activeIndex, setActiveIndex] = useState(0);

  const total = CUSTOMER_REVIEWS.length;
  const activeReview = CUSTOMER_REVIEWS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="bg-[#FFF6E9] py-14 sm:py-20 border-b border-[#1B1B1F]/10"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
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

        <div className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-[#1B1B1F]/10 relative">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div
              className="flex items-center gap-1 text-[#F5B700]"
              aria-label={`${activeReview.rating} / 5`}
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${
                    i < activeReview.rating
                      ? 'fill-[#F5B700] text-[#F5B700]'
                      : 'text-[#1B1B1F]/20'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>

            <Quote
              className="w-8 h-8 text-[#FF5A3C]/25 shrink-0"
              aria-hidden="true"
            />
          </div>

          <blockquote
            data-testid="active-review-text"
            className="text-lg sm:text-xl text-[#1B1B1F] font-medium leading-relaxed mb-6 min-h-[5.5rem]"
          >
            “{lang === 'ar' ? activeReview.textAr : activeReview.textEn}”
          </blockquote>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-[#1B1B1F]/10">
            <div>
              <p className="font-display text-lg font-bold text-[#1B1B1F]">
                {lang === 'ar' ? activeReview.authorAr : activeReview.authorEn}
              </p>
              <p className="text-xs text-[#1B1B1F]/65">
                {lang === 'ar'
                  ? `${activeReview.visitTypeAr} · ${activeReview.dateAr}`
                  : `${activeReview.visitTypeEn} · ${activeReview.dateEn}`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                {CUSTOMER_REVIEWS.map((rev, idx) => (
                  <button
                    key={rev.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={
                      lang === 'ar'
                        ? `عرض تقييم ${rev.authorAr}`
                        : `View review by ${rev.authorEn}`
                    }
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      idx === activeIndex
                        ? 'w-7 bg-[#FF5A3C]'
                        : 'w-2.5 bg-[#1B1B1F]/20 hover:bg-[#1B1B1F]/40'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label={copy.reviews.prev}
                  data-testid="review-prev-button"
                  className="w-10 h-10 rounded-xl bg-[#FFF6E9] hover:bg-[#1B1B1F] text-[#1B1B1F] hover:text-[#FFF6E9] border border-[#1B1B1F]/10 flex items-center justify-center transition-colors cursor-pointer"
                >
                  {lang === 'ar' ? (
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={copy.reviews.next}
                  data-testid="review-next-button"
                  className="w-10 h-10 rounded-xl bg-[#FFF6E9] hover:bg-[#1B1B1F] text-[#1B1B1F] hover:text-[#FFF6E9] border border-[#1B1B1F]/10 flex items-center justify-center transition-colors cursor-pointer"
                >
                  {lang === 'ar' ? (
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
