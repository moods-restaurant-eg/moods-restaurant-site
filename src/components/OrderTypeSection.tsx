import { Bike, ShoppingBag, UtensilsCrossed, CheckCircle2 } from 'lucide-react';
import { type Language, type OrderType } from '../config/restaurantConfig';
import { getCopy } from '../config/translations';

interface OrderTypeSectionProps {
  lang: Language;
  orderType: OrderType;
  minOrderEgp: number;
  onSelectOrderType: (type: OrderType) => void;
}

export function OrderTypeSection({
  lang,
  orderType,
  minOrderEgp,
  onSelectOrderType,
}: OrderTypeSectionProps) {
  const copy = getCopy(lang);

  const deliveryMetaParts = [
    `${copy.orderType.deliveryMeta}: ${copy.orderType.deliveryByZoneValue}`,
  ];
  if (minOrderEgp > 0) {
    deliveryMetaParts.push(
      `${copy.orderType.minOrderMeta}: ${minOrderEgp} ${copy.menu.currency}`
    );
  }

  const cards: Array<{
    type: OrderType;
    title: string;
    desc: string;
    meta: string;
    hint?: string;
    Icon: typeof Bike;
  }> = [
    {
      type: 'delivery',
      title: copy.orderType.deliveryTitle,
      desc: copy.orderType.deliveryDesc,
      meta: deliveryMetaParts.join(' · '),
      hint: copy.orderType.deliveryFeeHint,
      Icon: Bike,
    },
    {
      type: 'takeaway',
      title: copy.orderType.takeawayTitle,
      desc: copy.orderType.takeawayDesc,
      meta: copy.orderType.takeawayMeta,
      Icon: ShoppingBag,
    },
    {
      type: 'dine-in',
      title: copy.orderType.dineInTitle,
      desc: copy.orderType.dineInDesc,
      meta: copy.orderType.dineInMeta,
      Icon: UtensilsCrossed,
    },
  ];

  return (
    <section
      id="order-type"
      aria-labelledby="order-type-heading"
      className="bg-[#FFF6E9] py-12 sm:py-16 border-b border-[#1B1B1F]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2
            id="order-type-heading"
            className="font-display text-2xl sm:text-4xl font-extrabold text-[#1B1B1F] mb-2"
          >
            {copy.orderType.sectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#1B1B1F]/75">
            {copy.orderType.sectionSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {cards.map(({ type, title, desc, meta, hint, Icon }) => {
            const isSelected = orderType === type;
            return (
              <button
                key={type}
                type="button"
                aria-pressed={isSelected}
                data-testid={`order-type-${type}`}
                onClick={() => onSelectOrderType(type)}
                className={`group text-start rounded-2xl p-6 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF3E20] ${
                  isSelected
                    ? 'bg-[#1B1B1F] text-[#FFF6E9] shadow-md ring-2 ring-[#DF3E20] -translate-y-0.5'
                    : 'bg-white text-[#1B1B1F] shadow-xs hover:shadow-sm border border-[#1B1B1F]/8 hover:-translate-y-0.5'
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[#DF3E20] text-white'
                        : 'bg-[#FFF6E9] text-[#DF3E20] group-hover:bg-[#DF3E20] group-hover:text-white'
                    }`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>

                  {isSelected && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DF3E20] whitespace-nowrap">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>{copy.orderType.selectedLabel}</span>
                    </span>
                  )}
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold mb-1.5">
                  {title}
                </h3>
                <p
                  className={`text-sm leading-relaxed mb-3 ${
                    isSelected ? 'text-[#FFF6E9]/85' : 'text-[#1B1B1F]/70'
                  }`}
                >
                  {desc}
                </p>
                <p
                  className={`text-xs font-bold tabular-nums ${
                    isSelected ? 'text-[#DF3E20]' : 'text-[#1B1B1F]/80'
                  }`}
                >
                  {meta}
                </p>
                {hint && (
                  <p
                    className={`text-[11px] mt-1 leading-snug ${
                      isSelected ? 'text-[#FFF6E9]/70' : 'text-[#1B1B1F]/60'
                    }`}
                  >
                    {hint}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
