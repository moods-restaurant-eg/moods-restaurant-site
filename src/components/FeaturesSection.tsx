import { Layers, Baby, Zap, Utensils } from 'lucide-react';
import type { Language } from '../config/restaurantConfig';
import { getCopy } from '../config/translations';

interface FeaturesSectionProps {
  lang: Language;
}

const ICONS = [Layers, Baby, Zap, Utensils];

export function FeaturesSection({ lang }: FeaturesSectionProps) {
  const copy = getCopy(lang);

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="bg-[#1B1B1F] text-[#FFF6E9] py-14 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2
            id="features-heading"
            className="font-display text-3xl sm:text-4xl font-extrabold text-[#FFF6E9] mb-2"
          >
            {copy.features.sectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#FFF6E9]/75">
            {copy.features.sectionSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {copy.features.cards.map((card, index) => {
            const Icon = ICONS[index % ICONS.length];
            return (
              <div
                key={card.id}
                className="bg-[#25252B] rounded-2xl p-6 border border-white/10 hover:border-[#F5B700]/45 transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="w-12 h-12 rounded-xl bg-[#FF5A3C]/15 text-[#FF5A3C] flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#FFF6E9] mb-2">
                  {card.title}
                </h3>
                <p className="text-sm text-[#FFF6E9]/75 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
