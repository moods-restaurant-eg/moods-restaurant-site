import { MapPin, Clock, Phone, ExternalLink } from 'lucide-react';
import { RESTAURANT_CONFIG, type Language } from '../config/restaurantConfig';
import { getCopy } from '../config/translations';

interface LocationFooterProps {
  lang: Language;
}

export function LocationFooter({ lang }: LocationFooterProps) {
  const copy = getCopy(lang);
  const { lat, lng } = RESTAURANT_CONFIG.coordinates;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${lat},${lng}&hl=${lang}&z=16&output=embed`;
  const mapOpenUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  return (
    <>
      {/* Location & Opening Hours Section */}
      <section
        id="location"
        aria-labelledby="location-heading"
        className="bg-[#1B1B1F] text-[#FFF6E9] py-14 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <h2
              id="location-heading"
              className="font-display text-3xl sm:text-4xl font-extrabold text-[#FFF6E9] mb-2"
            >
              {copy.location.sectionTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#FFF6E9]/75">
              {copy.location.sectionSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Info Cards */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              <div className="bg-[#25252B] rounded-2xl p-6 border border-white/10 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#FF5A3C]/15 text-[#FF5A3C] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#F5B700] mb-1">
                      {copy.location.addressLabel}
                    </h3>
                    <p className="text-sm sm:text-base text-[#FFF6E9]">
                      {lang === 'ar'
                        ? RESTAURANT_CONFIG.addressAr
                        : RESTAURANT_CONFIG.addressEn}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 pt-4 border-t border-white/10">
                  <div className="w-11 h-11 rounded-xl bg-[#F5B700]/15 text-[#F5B700] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg font-bold text-[#F5B700]">
                      {copy.location.hoursLabel}
                    </h3>
                    <p className="text-sm text-[#FFF6E9]/90">
                      {lang === 'ar'
                        ? RESTAURANT_CONFIG.hours.weekdaysAr
                        : RESTAURANT_CONFIG.hours.weekdaysEn}
                    </p>
                    <p className="text-sm text-[#FFF6E9]/90">
                      {lang === 'ar'
                        ? RESTAURANT_CONFIG.hours.weekendAr
                        : RESTAURANT_CONFIG.hours.weekendEn}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 pt-4 border-t border-white/10">
                  <div className="w-11 h-11 rounded-xl bg-[#FF5A3C]/15 text-[#FF5A3C] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#F5B700] mb-1">
                      {copy.location.phoneLabel}
                    </h3>
                    <a
                      href={RESTAURANT_CONFIG.phoneHref}
                      dir="ltr"
                      className="inline-block text-lg font-extrabold tabular-nums text-[#FFF6E9] hover:text-[#FF5A3C] transition-colors"
                    >
                      {RESTAURANT_CONFIG.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={RESTAURANT_CONFIG.phoneHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#FF5A3C] hover:bg-[#E04326] text-white font-bold text-sm transition-colors"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.location.callNow}</span>
                </a>
                <a
                  href={mapOpenUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#F5B700] hover:bg-[#e0a800] text-[#1B1B1F] font-bold text-sm transition-colors"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.location.openInMaps}</span>
                </a>
              </div>
            </div>

            {/* Embedded Google Maps */}
            <div className="lg:col-span-7 min-h-[320px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-white/15 bg-[#25252B]">
              <iframe
                title={copy.location.mapTitle}
                src={mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[320px] sm:min-h-[380px] border-0"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#141418] text-[#FFF6E9]/80 border-t border-white/10 pb-20 md:pb-8 pt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-start">
            <span className="font-display text-2xl font-extrabold text-[#FFF6E9] block">
              MOODS Restaurant &amp; Cafe
            </span>
            <p className="text-xs text-[#FFF6E9]/65 mt-1">
              {copy.footer.tagline}
            </p>
          </div>

          <div className="flex items-center gap-5 text-sm font-semibold">
            <a
              href={RESTAURANT_CONFIG.socialLinks.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F5B700] transition-colors"
            >
              {copy.footer.facebook}
            </a>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <a
              href={RESTAURANT_CONFIG.socialLinks.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F5B700] transition-colors"
            >
              {copy.footer.instagram}
            </a>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <a
              href={RESTAURANT_CONFIG.phoneHref}
              dir="ltr"
              className="tabular-nums hover:text-[#FF5A3C] transition-colors"
            >
              {RESTAURANT_CONFIG.phoneDisplay}
            </a>
          </div>

          <p className="text-xs text-[#FFF6E9]/55 text-center md:text-end">
            © {new Date().getFullYear()} MOODS Restaurant &amp; Cafe —{' '}
            {copy.footer.rights}
          </p>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-5 pt-4 border-t border-white/10 text-center">
          <p
            data-testid="footer-illustrative-notice"
            className="text-xs text-[#FFF6E9]/60"
          >
            {copy.footer.illustrativeNotice}
          </p>
        </div>
      </footer>
    </>
  );
}
