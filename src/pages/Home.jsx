import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowRight,
} from 'lucide-react';
import { PRODUCTS, CATEGORIES } from '../data/products';
import { useStore } from '../store/useStore';
import ProductCard from '../components/ProductCard';
import VariantSelector from '../components/VariantSelector';
import CustomSelect from '../components/CustomSelect';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount-desc', label: 'Highest Discount' },
];

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const addItem = useStore((state) => state.addItem);
  const showToast = useStore((state) => state.showToast);

  const selectedCategory = searchParams.get('category') || 'All';
  const searchQuery = searchParams.get('q') || '';
  const sortBy = searchParams.get('sort') || 'featured';

  const [activeProduct, setActiveProduct] = useState(null);
  const [isFiltering, setIsFiltering] = useState(false);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setIsFiltering(true);
    const timer = window.setTimeout(() => setIsFiltering(false), 160);
    return () => window.clearTimeout(timer);
  }, [selectedCategory, sortBy]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || value === 'featured') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
      );
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'discount-desc') {
      sorted.sort((a, b) => b.discountPercent - a.discountPercent);
    } else {
      sorted.sort(
        (a, b) => Number(Boolean(b.metadata?.featured)) - Number(Boolean(a.metadata?.featured))
      );
    }
    return sorted;
  }, [selectedCategory, searchQuery, sortBy]);

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    searchQuery.trim() !== '' ||
    sortBy !== 'featured';

  const handleConfirmAdd = (variantId, quantity) => {
    if (!activeProduct) return { ok: false, message: 'No product selected.' };
    const result = addItem(activeProduct.id, variantId, quantity);
    if (result.ok) {
      showToast(result.message, 'success');
    }
    return result;
  };

  return (
    <div className="pb-16 sm:pb-24">
      {/* Editorial Hero */}
      <section className="w-full px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10 sm:pb-14">
        <div className="bg-surface border border-stone rounded-3xl overflow-hidden shadow-subtle grid grid-cols-1 lg:grid-cols-12">
          {/* Copy column */}
          <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-center gap-5 order-2 lg:order-1">
            <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-bronze-dark">
              <span className="w-6 h-[1px] bg-bronze" aria-hidden="true" />
              Curated Everyday Edit
            </span>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[56px] font-medium leading-[1.06] text-charcoal tracking-tight">
              The Art of{' '}
              <span className="italic font-normal text-charcoal/90">
                Everyday.
              </span>
            </h1>

            <p className="text-sm sm:text-[15px] leading-relaxed text-muted max-w-md">
              Quietly refined audio, carry, desk objects, and living essentials
              thoughtfully chosen for calm routines and lasting Indian craft.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#catalogue"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-charcoal text-ivory text-sm font-medium hover:bg-charcoal-soft active:scale-[0.99] transition-all"
              >
                <span>Shop collection</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <Link
                to="/coupons"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-stone text-charcoal text-sm font-medium hover:border-charcoal/40 hover:bg-ivory transition-colors"
              >
                View offers
              </Link>
            </div>
          </div>

          {/* Editorial photograph */}
          <div className="lg:col-span-7 relative bg-stone-light aspect-[16/10] lg:aspect-auto lg:min-h-[430px] overflow-hidden order-1 lg:order-2">
            <img
              src="/images/hero-editorial.webp"
              alt="NUVORRA editorial still life featuring matte charcoal headphones, stoneware ceramic carafe, linen journal, and warm bronze lamp"
              width={1600}
              height={900}
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Symmetrical editorial value strip */}
        <div className="mt-6 sm:mt-8 border-y border-stone grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone">
          <div className="py-4 sm:py-5 sm:pr-6 flex sm:flex-col items-baseline sm:items-start justify-between gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bronze-dark">
              Delivery
            </span>
            <p className="text-xs sm:text-[13px] text-charcoal/85">
              Complimentary on orders above <strong className="font-semibold text-charcoal">₹999</strong>
            </p>
          </div>
          <div className="py-4 sm:py-5 sm:px-6 flex sm:flex-col items-baseline sm:items-start justify-between gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bronze-dark">
              Collection
            </span>
            <p className="text-xs sm:text-[13px] text-charcoal/85">
              Up to <strong className="font-semibold text-charcoal">35% off</strong> across 16 curated objects
            </p>
          </div>
          <div className="py-4 sm:py-5 sm:pl-6 flex sm:flex-col items-baseline sm:items-start justify-between gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bronze-dark">
              Payment
            </span>
            <p className="text-xs sm:text-[13px] text-charcoal/85">
              Cash on delivery under <strong className="font-semibold text-charcoal">₹5,000</strong>
            </p>
          </div>
        </div>
      </section>

      {/* Catalogue section */}
      <section
        id="catalogue"
        className="w-full px-4 sm:px-6 lg:px-8 scroll-mt-28"
      >
        {/* Heading + count */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 border-b border-stone">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
              The Collection
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-charcoal mt-1">
              {selectedCategory === 'All' ? 'All Essentials' : selectedCategory}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-muted tabular-nums">
            Showing <strong className="text-charcoal font-medium">{filteredProducts.length}</strong> of{' '}
            {PRODUCTS.length} objects
          </p>
        </div>

        {/* Filter & Sort toolbar */}
        <div className="py-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
            {/* Category filter chips */}
            <div
              role="tablist"
              aria-label="Filter by category"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 lg:mx-0 lg:px-0 lg:pb-0"
            >
              {CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => updateParam('category', category)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-[13px] whitespace-nowrap border transition-all cursor-pointer ${isSelected
                        ? 'bg-charcoal text-ivory border-charcoal font-medium'
                        : 'bg-surface text-charcoal border-stone hover:border-charcoal/40'
                      }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Search + Sort controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <div className="relative flex-1 sm:w-56">
                <label htmlFor="catalogue-search" className="sr-only">
                  Search catalogue
                </label>
                <Search
                  className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="catalogue-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => updateParam('q', e.target.value)}
                  placeholder="Search by brand or item..."
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-[13px] bg-surface border border-stone rounded-full text-charcoal placeholder:text-muted/80 focus:border-charcoal focus:outline-none"
                />
              </div>

              <CustomSelect
                id="sort-select"
                value={sortBy}
                onChange={(val) => updateParam('sort', val)}
                options={SORT_OPTIONS}
                icon={SlidersHorizontal}
                variant="pill"
                ariaLabel="Sort products"
                className="w-full sm:w-52"
              />
            </div>
          </div>

          {/* Active filter summary + Clear action */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted">Active:</span>
              {selectedCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => updateParam('category', 'All')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-light text-charcoal hover:bg-stone transition-colors cursor-pointer"
                >
                  {selectedCategory}
                  <X className="w-3 h-3" />
                </button>
              )}
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => updateParam('q', '')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-light text-charcoal hover:bg-stone transition-colors cursor-pointer"
                >
                  “{searchQuery.trim()}”
                  <X className="w-3 h-3" />
                </button>
              )}
              {sortBy !== 'featured' && (
                <button
                  type="button"
                  onClick={() => updateParam('sort', 'featured')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-light text-charcoal hover:bg-stone transition-colors cursor-pointer"
                >
                  {SORT_OPTIONS.find((o) => o.value === sortBy)?.label}
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-bronze-dark font-medium underline underline-offset-4 hover:text-charcoal ml-1 cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Loading skeleton state */}
        {isFiltering ? (
          <div
            aria-label="Updating catalogue"
            className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6 pt-2"
          >
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-surface border border-stone/80 rounded-2xl overflow-hidden"
              >
                <div className="aspect-square skeleton-shimmer" />
                <div className="p-4 space-y-2.5">
                  <div className="h-3 w-16 rounded skeleton-shimmer" />
                  <div className="h-4 w-4/5 rounded skeleton-shimmer" />
                  <div className="h-4 w-1/2 rounded skeleton-shimmer mt-3" />
                  <div className="h-9 w-full rounded-full skeleton-shimmer mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          /* Empty search result state */
          <div className="bg-surface border border-stone rounded-3xl px-6 py-16 text-center max-w-lg mx-auto my-8">
            <div className="w-12 h-12 rounded-full bg-ivory border border-stone flex items-center justify-center mx-auto mb-4">
              <Search className="w-5 h-5 text-muted" aria-hidden="true" />
            </div>
            <h3 className="font-display text-2xl font-medium text-charcoal">
              No matching essentials found
            </h3>
            <p className="text-sm text-muted mt-2 max-w-sm mx-auto leading-relaxed">
              We couldn’t find products matching your current search or filters.
              Try a broader term or explore the full edit.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-6 px-6 py-2.5 rounded-full bg-charcoal text-ivory text-sm font-medium hover:bg-charcoal-soft transition-colors cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          /* Product Grid */
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6 pt-2">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={setActiveProduct}
                priority={index < 4}
              />
            ))}
          </div>
        )}
      </section>

      {/* Variant Selector Modal */}
      {activeProduct && (
        <VariantSelector
          product={activeProduct}
          mode="add"
          onClose={() => setActiveProduct(null)}
          onConfirm={handleConfirmAdd}
        />
      )}
    </div>
  );
}
