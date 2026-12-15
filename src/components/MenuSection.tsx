import { useEffect, useRef, useState } from 'react';
import {
  Search,
  X,
  Plus,
  Minus,
  MessageSquarePlus,
  Utensils,
  Info,
  ChevronDown,
} from 'lucide-react';
import {
  type Language,
  type MenuCategory,
  type MenuCategoryId,
  type MenuItem,
} from '../config/restaurantConfig';
import { getCopy } from '../config/translations';
import { filterMenuItems, type CartItem } from '../utils/orderLogic';
import { SafeImage } from './SafeImage';

interface MenuSectionProps {
  lang: Language;
  menuItems: MenuItem[];
  categories: MenuCategory[];
  isLoadingMenu: boolean;
  isUsingFallbackMenu: boolean;
  isRestaurantOpen: boolean;
  nextOpenText: string;
  cart: CartItem[];
  onAddToCart: (item: MenuItem, note?: string) => void;
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onUpdateNote: (itemId: string, note: string) => void;
}

export function MenuSection({
  lang,
  menuItems,
  categories,
  isLoadingMenu,
  isUsingFallbackMenu,
  isRestaurantOpen,
  nextOpenText,
  cart,
  onAddToCart,
  onUpdateQuantity,
  onUpdateNote,
}: MenuSectionProps) {
  const copy = getCopy(lang);
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId>(
    categories[0]?.id ?? 'offers'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  // Keep active category valid whenever sheet categories load
  useEffect(() => {
    if (
      categories.length > 0 &&
      !categories.some((cat) => cat.id === activeCategory)
    ) {
      setActiveCategory(categories[0].id);
    }
  }, [categories, activeCategory]);

  // On mobile/smaller screens, ensure an expanded card stays clear of the bottom sticky bar
  useEffect(() => {
    if (!expandedItemId) return;
    const cardEl = cardRefs.current[expandedItemId];
    if (!cardEl) return;

    const frame = window.requestAnimationFrame(() => {
      const rect = cardEl.getBoundingClientRect();
      const bottomClearance = window.innerWidth < 768 ? 92 : 24;
      const overflowBottom =
        rect.bottom - (window.innerHeight - bottomClearance);
      const maxScrollWithoutHidingTop = Math.max(0, rect.top - 16);
      const scrollAmount = Math.min(overflowBottom, maxScrollWithoutHidingTop);
      if (scrollAmount > 0) {
        window.scrollBy({
          top: scrollAmount,
          behavior: 'smooth',
        });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [expandedItemId]);

  const visibleItems = filterMenuItems(menuItems, activeCategory, searchQuery);
  const isSearching = searchQuery.trim().length > 0;

  const getCartEntry = (itemId: string) =>
    cart.find((entry) => entry.item.id === itemId);

  const handleToggleNote = (itemId: string, existingNote: string) => {
    if (openNoteId === itemId) {
      setOpenNoteId(null);
      return;
    }
    setDraftNotes((prev) => ({
      ...prev,
      [itemId]: prev[itemId] ?? existingNote,
    }));
    setOpenNoteId(itemId);
  };

  const handleSaveNote = (item: MenuItem) => {
    const noteText = (draftNotes[item.id] ?? '').trim();
    const existing = getCartEntry(item.id);
    if (existing) {
      onUpdateNote(item.id, noteText);
    } else if (noteText) {
      onAddToCart(item, noteText);
    }
    setOpenNoteId(null);
  };

  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className="bg-[#FFF6E9] pt-12 pb-24 sm:py-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Heading & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-5">
          <div>
            <h2
              id="menu-heading"
              className="font-display text-3xl sm:text-4xl font-extrabold text-[#1B1B1F] mb-1.5"
            >
              {copy.menu.sectionTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#1B1B1F]/75">
              {copy.menu.sectionSubtitle}
            </p>
          </div>

          <div className="relative w-full lg:w-96">
            <label htmlFor="menu-search" className="sr-only">
              {copy.menu.searchPlaceholder}
            </label>
            <Search
              className={`w-5 h-5 text-[#1B1B1F]/50 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                lang === 'ar' ? 'right-3.5' : 'left-3.5'
              }`}
              aria-hidden="true"
            />
            <input
              id="menu-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.menu.searchPlaceholder}
              className={`w-full bg-white text-[#1B1B1F] placeholder:text-[#1B1B1F]/45 border border-[#1B1B1F]/15 rounded-xl py-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A3C] ${
                lang === 'ar' ? 'pr-11 pl-10' : 'pl-11 pr-10'
              }`}
            />
            {isSearching && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={copy.menu.searchClear}
                className={`absolute top-1/2 -translate-y-1/2 p-1 text-[#1B1B1F]/60 hover:text-[#1B1B1F] cursor-pointer ${
                  lang === 'ar' ? 'left-2.5' : 'right-2.5'
                }`}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {!isRestaurantOpen && (
          <div
            role="alert"
            data-testid="menu-closed-notice"
            className="mb-4 flex items-center gap-2 text-xs sm:text-sm font-bold text-[#9F240D] bg-[#DF3E20]/12 border border-[#DF3E20]/30 rounded-xl px-4 py-3"
          >
            <Info className="w-4 h-4 text-[#DF3E20] shrink-0" aria-hidden="true" />
            <span>
              {copy.closedBanner} — {nextOpenText}
            </span>
          </div>
        )}

        {(isLoadingMenu || isUsingFallbackMenu) && (
          <div
            data-testid="menu-status-notice"
            className="mb-5 flex items-center gap-2 text-xs sm:text-sm text-[#1B1B1F]/75 bg-white/80 border border-[#1B1B1F]/10 rounded-xl px-4 py-2.5"
          >
            <Info className="w-4 h-4 text-[#DF3E20] shrink-0" aria-hidden="true" />
            <span>
              {isLoadingMenu
                ? copy.menu.loadingMenu
                : copy.menu.fallbackNotice}
            </span>
          </div>
        )}
      </div>

      {/* Sticky Category Tabs */}
      <div className="sticky top-0 z-30 bg-[#FFF6E9]/95 backdrop-blur-md border-y border-[#1B1B1F]/10 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div
            role="tablist"
            aria-label={copy.menu.sectionTitle}
            className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2.5"
          >
            {categories.map((category) => {
              const isActive = !isSearching && activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  data-testid={`category-tab-${category.id}`}
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory(category.id);
                    setExpandedItemId(null);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A3C] ${
                    isActive
                      ? 'bg-[#1B1B1F] text-[#F5B700] shadow-sm'
                      : 'bg-white text-[#1B1B1F]/80 hover:text-[#1B1B1F] hover:bg-white/80 border border-[#1B1B1F]/10'
                  }`}
                >
                  {lang === 'ar' ? category.labelAr : category.labelEn}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Menu Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {isSearching && (
          <div className="flex items-center justify-between mb-5 text-sm text-[#1B1B1F]/75">
            <span>
              {copy.menu.searchResultsCount}:{' '}
              <strong className="tabular-nums text-[#1B1B1F]">
                {visibleItems.length}
              </strong>
            </span>
          </div>
        )}

        {visibleItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#1B1B1F]/10 p-10 text-center max-w-lg mx-auto">
            <Utensils
              className="w-10 h-10 text-[#FF5A3C] mx-auto mb-3"
              aria-hidden="true"
            />
            <h3 className="font-display text-xl font-bold text-[#1B1B1F] mb-1">
              {copy.menu.emptyTitle}
            </h3>
            <p className="text-sm text-[#1B1B1F]/70 mb-5">
              {copy.menu.emptySubtitle}
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-5 py-2.5 rounded-xl bg-[#1B1B1F] text-[#FFF6E9] text-sm font-bold hover:bg-[#25252B] transition-colors cursor-pointer"
            >
              {copy.menu.resetSearch}
            </button>
          </div>
        ) : (
          <div
            data-testid="menu-items-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start"
          >
            {visibleItems.map((item) => {
              const isExpanded = expandedItemId === item.id;
              const cartEntry = getCartEntry(item.id);
              const qty = cartEntry?.quantity ?? 0;
              const currentNote = cartEntry?.note ?? draftNotes[item.id] ?? '';
              const isNoteOpen = openNoteId === item.id;
              const itemName = lang === 'ar' ? item.nameAr : item.nameEn;
              const itemDesc =
                lang === 'ar' ? item.descriptionAr : item.descriptionEn;
              const badgeText = lang === 'ar' ? item.badgeAr : item.badgeEn;

              const handleToggleCard = () => {
                setExpandedItemId((prev) =>
                  prev === item.id ? null : item.id
                );
              };

              return (
                <article
                  key={item.id}
                  ref={(el) => {
                    cardRefs.current[item.id] = el;
                  }}
                  data-testid={`menu-card-${item.id}`}
                  data-expanded={isExpanded ? 'true' : 'false'}
                  className={`bg-white rounded-2xl overflow-hidden border transition-all duration-200 flex flex-col scroll-mb-24 ${
                    isExpanded
                      ? '-translate-y-1.5 shadow-xl border-[#FF5A3C]/45 ring-2 ring-[#FF5A3C]/20 mb-6 md:mb-0'
                      : 'shadow-sm hover:shadow-md border-[#1B1B1F]/8 hover:-translate-y-0.5'
                  }`}
                >
                  {/* Full closed-card clickable trigger (image + title + chevron) */}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`menu-card-details-${item.id}`}
                    data-testid={`menu-card-toggle-${item.id}`}
                    onClick={handleToggleCard}
                    className="w-full text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF5A3C]"
                  >
                    {/* 4:3 Dish Photography */}
                    <div className="relative aspect-[4/3] bg-[#1B1B1F]/5 overflow-hidden">
                      <SafeImage
                        src={item.image}
                        alt={
                          lang === 'ar'
                            ? `صورة توضيحية: ${itemName}`
                            : `Illustrative photo: ${itemName}`
                        }
                        fallbackTitle={itemName}
                        width={400}
                        height={300}
                        loading="lazy"
                        className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
                      />
                    </div>

                    {/* Dish Name & Chevron */}
                    <div className="px-5 py-4 flex items-center justify-between gap-3">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#1B1B1F] leading-snug">
                        {itemName}
                      </h3>
                      <ChevronDown
                        aria-hidden="true"
                        className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                          isExpanded
                            ? 'rotate-180 text-[#DF3E20]'
                            : 'text-[#1B1B1F]/55'
                        }`}
                      />
                    </div>
                  </button>

                  {/* Expanded Card Content: Description/Ingredients, Note, Price, Add */}
                  {isExpanded && (
                    <div
                      id={`menu-card-details-${item.id}`}
                      data-testid={`menu-card-details-${item.id}`}
                      onClick={(e) => {
                        if (
                          !(e.target as HTMLElement).closest(
                            'button, input, a, label'
                          )
                        ) {
                          handleToggleCard();
                        }
                      }}
                      className="px-5 pb-5 pt-1 flex-1 flex flex-col border-t border-[#1B1B1F]/8 cursor-pointer"
                    >
                      {badgeText && (
                        <p className="text-xs font-bold text-[#E04326] mt-2 mb-1">
                          {badgeText}
                        </p>
                      )}

                      <p className="text-sm text-[#1B1B1F]/75 leading-relaxed mt-1.5 mb-4">
                        {itemDesc}
                      </p>

                      {/* Optional Item Note Disclosure */}
                      <div className="mb-3">
                        <button
                          type="button"
                          onClick={() => handleToggleNote(item.id, currentNote)}
                          className="inline-flex items-center gap-1.5 min-h-[36px] py-1 text-xs font-semibold text-[#1B1B1F]/70 hover:text-[#E04326] transition-colors cursor-pointer"
                        >
                          <MessageSquarePlus
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                          <span>
                            {currentNote
                              ? `${copy.cart.itemNoteLabel}: ${currentNote}`
                              : copy.menu.addNote}
                          </span>
                        </button>

                        {isNoteOpen && (
                          <div className="mt-2 flex items-center gap-2">
                            <input
                              type="text"
                              value={draftNotes[item.id] ?? ''}
                              onChange={(e) =>
                                setDraftNotes((prev) => ({
                                  ...prev,
                                  [item.id]: e.target.value,
                                }))
                              }
                              placeholder={copy.menu.notePlaceholder}
                              aria-label={`${copy.menu.addNote} - ${itemName}`}
                              className="flex-1 min-h-[40px] text-xs bg-[#FFF6E9] border border-[#1B1B1F]/15 rounded-lg px-3 py-2 text-[#1B1B1F] focus:outline-none focus:ring-2 focus:ring-[#FF5A3C]"
                            />
                            <button
                              type="button"
                              disabled={!isRestaurantOpen}
                              onClick={() => handleSaveNote(item)}
                              className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#1B1B1F] text-[#FFF6E9] text-xs font-bold hover:bg-[#25252B] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
                            >
                              {copy.menu.saveNote}
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Price & Add / Stepper Row */}
                      <div className="pt-3 border-t border-[#1B1B1F]/10 flex items-center justify-between gap-3">
                        <div className="tabular-nums">
                          <span className="text-xl font-extrabold text-[#1B1B1F]">
                            {item.price}
                          </span>{' '}
                          <span className="text-xs font-bold text-[#1B1B1F]/70">
                            {copy.menu.currency}
                          </span>
                        </div>

                        {qty === 0 ? (
                          <button
                            type="button"
                            disabled={!isRestaurantOpen}
                            onClick={() =>
                              onAddToCart(item, draftNotes[item.id] ?? '')
                            }
                            data-testid={`add-item-${item.id}`}
                            aria-label={`${copy.menu.add} ${itemName}`}
                            title={!isRestaurantOpen ? nextOpenText : undefined}
                            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#DF3E20] hover:bg-[#C93216] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B1B1F]"
                          >
                            <Plus className="w-4 h-4" aria-hidden="true" />
                            <span>{copy.menu.add}</span>
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1 bg-[#1B1B1F] text-[#FFF6E9] rounded-xl p-1">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.id, -1)}
                              aria-label={
                                lang === 'ar'
                                  ? `تقليل كمية ${itemName}`
                                  : `Decrease quantity of ${itemName}`
                              }
                              className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
                            >
                              <Minus className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <span
                              data-testid={`item-qty-${item.id}`}
                              className="w-7 text-center text-sm font-extrabold tabular-nums text-[#F5B700]"
                            >
                              {qty}
                            </span>
                            <button
                              type="button"
                              disabled={!isRestaurantOpen}
                              onClick={() => onUpdateQuantity(item.id, 1)}
                              aria-label={
                                lang === 'ar'
                                  ? `زيادة كمية ${itemName}`
                                  : `Increase quantity of ${itemName}`
                              }
                              className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                              <Plus className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
