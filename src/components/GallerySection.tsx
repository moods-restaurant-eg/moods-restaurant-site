import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, Info } from 'lucide-react';
import { GALLERY_PHOTOS, MOODS_IMAGES, type Language } from '../config/restaurantConfig';
import { getCopy } from '../config/translations';
import { SafeImage } from './SafeImage';

interface GallerySectionProps {
  lang: Language;
}

export function GallerySection({ lang }: GallerySectionProps) {
  const copy = getCopy(lang);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % GALLERY_PHOTOS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex]);

  const activePhoto =
    selectedIndex !== null ? GALLERY_PHOTOS[selectedIndex] : null;

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="bg-[#FFF6E9] py-14 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2
            id="gallery-heading"
            className="font-display text-3xl sm:text-4xl font-extrabold text-[#1B1B1F] mb-2"
          >
            {copy.gallery.sectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#1B1B1F]/75">
            {copy.gallery.sectionSubtitle}
          </p>
          <p
            data-testid="gallery-illustrative-notice"
            className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs text-[#1B1B1F]/70 bg-white/80 border border-[#1B1B1F]/10 rounded-xl px-3.5 py-2"
          >
            <Info className="w-3.5 h-3.5 text-[#DF3E20] shrink-0" aria-hidden="true" />
            <span>{copy.gallery.illustrativeNotice}</span>
          </p>
        </div>

        {/* Responsive Masonry Grid */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {GALLERY_PHOTOS.map((photo, index) => {
            const alt = lang === 'ar' ? photo.altAr : photo.altEn;
            const caption = lang === 'ar' ? photo.captionAr : photo.captionEn;
            return (
              <button
                key={photo.id}
                type="button"
                data-testid={`gallery-photo-${index}`}
                onClick={() => setSelectedIndex(index)}
                className="group relative w-full block break-inside-avoid rounded-2xl overflow-hidden bg-[#1B1B1F] shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A3C]"
              >
                <SafeImage
                  src={photo.src}
                  alt={alt}
                  width={400}
                  height={photo.tall ? 460 : 300}
                  loading="lazy"
                  className={`w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03] ${
                    photo.tall ? 'aspect-[4/4.6]' : 'aspect-[4/3]'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-85 group-hover:opacity-100 transition-opacity"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 flex items-center justify-between gap-2 text-[#FFF6E9]">
                  <span className="text-sm font-bold leading-snug">
                    {caption}
                  </span>
                  <ZoomIn
                    className="w-4 h-4 text-[#F5B700] shrink-0"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accessible Lightbox Modal */}
      {activePhoto && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            lang === 'ar' ? activePhoto.captionAr : activePhoto.captionEn
          }
          data-testid="gallery-lightbox"
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-[#1B1B1F] rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label={copy.gallery.closeLightbox}
              data-testid="lightbox-close-button"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-xl bg-black/60 hover:bg-[#FF5A3C] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <SafeImage
              src={activePhoto.src}
              alt={lang === 'ar' ? activePhoto.altAr : activePhoto.altEn}
              width={activePhoto.src === MOODS_IMAGES.heroFeast ? 1376 : 1200}
              height={activePhoto.src === MOODS_IMAGES.heroFeast ? 768 : 896}
              loading="eager"
              className="w-full max-h-[75vh] object-contain bg-black"
            />

            <div className="p-4 flex items-center justify-between gap-4 text-[#FFF6E9]">
              <p className="text-sm sm:text-base font-bold">
                {lang === 'ar' ? activePhoto.captionAr : activePhoto.captionEn}
              </p>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex(
                      (selectedIndex - 1 + GALLERY_PHOTOS.length) %
                        GALLERY_PHOTOS.length
                    )
                  }
                  aria-label={copy.gallery.prevPhoto}
                  className="w-10 h-10 rounded-xl bg-white/10 hover:bg-[#FF5A3C] text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  {lang === 'ar' ? (
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex(
                      (selectedIndex + 1) % GALLERY_PHOTOS.length
                    )
                  }
                  aria-label={copy.gallery.nextPhoto}
                  className="w-10 h-10 rounded-xl bg-white/10 hover:bg-[#FF5A3C] text-white flex items-center justify-center transition-colors cursor-pointer"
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
      )}
    </section>
  );
}
