import { useState, useRef } from 'react';
import { Plus, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { formatINR } from '../utils/pricing';
import { useStore } from '../store/useStore';

export const IMAGE_FALLBACK =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"><rect width="800" height="800" fill="#EFECE5"/><text x="400" y="395" text-anchor="middle" font-family="Georgia,serif" font-size="38" letter-spacing="8" fill="#87917D">NUVORRA</text><text x="400" y="435" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#777970">Image unavailable</text></svg>`
  );

function formatMetaLabel(key) {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
}

export function ProductMediaSlider({
  product,
  priority = false,
  onOpenProduct = null,
  className = 'aspect-square',
  badgeClassName = 'top-3 left-3',
  showHoverZoom = true,
}) {
  const [imgSrc, setImgSrc] = useState(product.image);
  const [activeSlide, setActiveSlide] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const isSaved = useStore((state) => state.wishlist.includes(product.id));
  const toggleWishlist = useStore((state) => state.toggleWishlist);
  const showToast = useStore((state) => state.showToast);

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleWishlist(product.id);
    if (res.ok) {
      showToast(res.message, 'info');
    }
  };

  const pointerStartX = useRef(null);
  const movedDistance = useRef(0);
  const slideCount = 3;

  const metaEntries = Object.entries(product.metadata || {}).filter(
    ([key]) => key !== 'featured'
  );
  const detailFocus = product.detailFocus || '50% 50%';
  const inStockVariants = product.variants.filter((v) => v.stock > 0).length;

  const goToSlide = (nextIdx, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const clamped = ((nextIdx % slideCount) + slideCount) % slideCount;
    setActiveSlide(clamped);
    setDragOffset(0);
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('button[data-slider-control="true"]')) return;
    pointerStartX.current = e.clientX;
    movedDistance.current = 0;
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    movedDistance.current = Math.max(movedDistance.current, Math.abs(dx));

    // Gentle resistance at edges
    if (
      (activeSlide === 0 && dx > 0) ||
      (activeSlide === slideCount - 1 && dx < 0)
    ) {
      setDragOffset(dx * 0.28);
    } else {
      setDragOffset(dx);
    }
  };

  const finishDrag = (e) => {
    if (!isDragging || pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    e.currentTarget.releasePointerCapture?.(e.pointerId);

    const threshold = 42;
    if (dx <= -threshold && activeSlide < slideCount - 1) {
      setActiveSlide((s) => s + 1);
    } else if (dx >= threshold && activeSlide > 0) {
      setActiveSlide((s) => s - 1);
    }

    pointerStartX.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  const handleContainerClick = (e) => {
    if (e.target.closest('button[data-slider-control="true"]')) return;
    if (movedDistance.current > 8) {
      movedDistance.current = 0;
      return;
    }
    onOpenProduct?.(product);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      goToSlide(activeSlide + 1, e);
    } else if (e.key === 'ArrowLeft') {
      goToSlide(activeSlide - 1, e);
    } else if ((e.key === 'Enter' || e.key === ' ') && onOpenProduct) {
      e.preventDefault();
      onOpenProduct(product);
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`${product.name} gallery`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onClick={handleContainerClick}
      className={`group/slider relative w-full overflow-hidden bg-stone-light select-none touch-pan-y cursor-grab active:cursor-grabbing ${className}`}
    >
      {/* Sliding track */}
      <div
        className={`flex h-full w-full ${
          isDragging ? '' : 'transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]'
        }`}
        style={{
          transform: `translate3d(calc(-${activeSlide * 100}% + ${dragOffset}px), 0, 0)`,
        }}
      >
        {/* Slide 1: Primary Studio Shot */}
        <div className="w-full h-full shrink-0 relative overflow-hidden">
          <img
            src={imgSrc}
            alt={`${product.brand} ${product.name}`}
            width={800}
            height={800}
            draggable={false}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            onError={() => setImgSrc(IMAGE_FALLBACK)}
            className={`w-full h-full object-cover pointer-events-none ${
              showHoverZoom
                ? 'transition-transform duration-500 ease-out group-hover/slider:scale-[1.03]'
                : ''
            }`}
          />
        </div>

        {/* Slide 2: Close-Up Craft Detail + Key Highlights */}
        <div className="w-full h-full shrink-0 relative overflow-hidden bg-stone-light">
          <img
            src={imgSrc}
            alt={`${product.name} close-up craftsmanship detail`}
            width={800}
            height={800}
            draggable={false}
            loading="lazy"
            decoding="async"
            onError={() => setImgSrc(IMAGE_FALLBACK)}
            style={{
              transformOrigin: detailFocus,
              transform: 'scale(1.85)',
            }}
            className="w-full h-full object-cover pointer-events-none brightness-[0.97] contrast-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/10 to-transparent pointer-events-none" />
          <div className="absolute bottom-8 left-3 right-3 sm:bottom-9 sm:left-4 sm:right-4 space-y-1.5 pointer-events-none">
            <span className="inline-block text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory/85">
              Detail &amp; Finish
            </span>
            <div className="flex flex-wrap gap-1.5">
              {metaEntries.slice(0, 2).map(([key, value]) => (
                <span
                  key={key}
                  className="px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium bg-ivory/95 text-charcoal"
                >
                  {value}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Slide 3: Editorial Specs & Variant Overview */}
        <div className="w-full h-full shrink-0 bg-ivory p-3 sm:p-5 flex flex-col justify-between text-left border-l border-stone/60 overflow-hidden">
          <div className="space-y-1 sm:space-y-1.5 min-h-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-bronze-dark">
                At a Glance
              </span>
              <span className="text-[9px] sm:text-[10px] font-medium text-sage-dark whitespace-nowrap">
                {inStockVariants}/{product.variants.length} in stock
              </span>
            </div>
            <p className="font-display text-sm sm:text-xl font-medium leading-tight text-charcoal line-clamp-2">
              {product.name}
            </p>
            <p className="hidden sm:block text-[11px] sm:text-xs leading-relaxed text-muted line-clamp-3">
              {product.description}
            </p>
          </div>

          <div className="space-y-1.5 sm:space-y-2 pb-5 sm:pb-6">
            {metaEntries.length > 0 && (
              <dl className="divide-y divide-stone border-y border-stone/90">
                {metaEntries.slice(0, 3).map(([key, value]) => (
                  <div
                    key={key}
                    className="py-1 sm:py-1.5 flex items-center justify-between gap-2 text-[9.5px] sm:text-[11px]"
                  >
                    <dt className="text-muted capitalize truncate">
                      {formatMetaLabel(key)}
                    </dt>
                    <dd className="font-medium text-charcoal text-right truncate">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {/* Variants mini legend */}
            <div className="hidden sm:flex flex-wrap items-center gap-1.5">
              {product.variants.map((variant) => (
                <span
                  key={variant.id}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] border bg-surface ${
                    variant.stock > 0
                      ? 'border-stone text-charcoal'
                      : 'border-stone/60 text-muted/70 line-through opacity-75'
                  }`}
                >
                  <span
                    style={{ backgroundColor: variant.color }}
                    className="w-2 h-2 rounded-full border border-black/15 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate max-w-[78px]">
                    {variant.label.split(' / ')[0]}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Discount badge on Slide 1 */}
      {product.discountPercent > 0 && activeSlide === 0 && (
        <span
          className={`absolute px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase bg-ivory/95 text-charcoal border border-stone/80 pointer-events-none ${badgeClassName}`}
        >
          {product.discountPercent}% off
        </span>
      )}

      {/* Slide label on Slide 2 */}
      {activeSlide === 1 && (
        <span
          className={`absolute px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-charcoal/85 text-ivory pointer-events-none ${badgeClassName}`}
        >
          Close-up
        </span>
      )}

      {/* Wishlist toggle button */}
      {onOpenProduct && (
        <button
          type="button"
          data-slider-control="true"
          onClick={handleToggleWishlist}
          aria-pressed={isSaved}
          aria-label={
            isSaved
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`absolute top-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center shadow-subtle transition-all cursor-pointer active:scale-95 ${
            isSaved
              ? 'bg-surface border-bronze/40 text-bronze'
              : 'bg-ivory/92 border-stone/80 text-charcoal/75 hover:bg-surface hover:text-charcoal'
          }`}
        >
          <Heart
            className={`w-4 h-4 transition-transform ${isSaved ? 'fill-bronze scale-105' : ''}`}
            strokeWidth={1.9}
          />
        </button>
      )}

      {/* Left / Right Arrows (visible on hover or when browsing slides > 0) */}
      <button
        type="button"
        data-slider-control="true"
        onClick={(e) => goToSlide(activeSlide - 1, e)}
        disabled={activeSlide === 0}
        aria-label={`Previous view of ${product.name}`}
        className={`hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-surface/92 border border-stone/90 text-charcoal items-center justify-center shadow-subtle hover:bg-surface hover:border-charcoal/40 disabled:opacity-0 disabled:pointer-events-none transition-all cursor-pointer ${
          activeSlide > 0
            ? 'opacity-95'
            : 'opacity-0 group-hover/slider:opacity-90'
        }`}
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <button
        type="button"
        data-slider-control="true"
        onClick={(e) => goToSlide(activeSlide + 1, e)}
        disabled={activeSlide === slideCount - 1}
        aria-label={`Next view of ${product.name}`}
        className={`hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-surface/92 border border-stone/90 text-charcoal items-center justify-center shadow-subtle hover:bg-surface hover:border-charcoal/40 disabled:opacity-0 disabled:pointer-events-none transition-all cursor-pointer ${
          activeSlide > 0
            ? 'opacity-95'
            : 'opacity-0 group-hover/slider:opacity-90'
        }`}
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Slide indicator dots */}
      <div
        className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-charcoal/45"
        role="tablist"
        aria-label="Product slide indicators"
      >
        {['Studio view', 'Close-up detail', 'Quick specs'].map((label, idx) => {
          const isCurrent = idx === activeSlide;
          return (
            <button
              key={label}
              type="button"
              data-slider-control="true"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`${label} for ${product.name}`}
              onClick={(e) => goToSlide(idx, e)}
              className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                isCurrent ? 'w-4 bg-ivory' : 'w-1.5 bg-ivory/55 hover:bg-ivory/85'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function ProductCard({ product, onSelectProduct, priority = false }) {
  const inStockCount = product.variants.filter((v) => v.stock > 0).length;

  return (
    <article className="group bg-surface border border-stone rounded-2xl overflow-hidden flex flex-col shadow-subtle hover:border-charcoal/30 transition-colors duration-200">
      {/* Interactive swipeable / slideable product gallery */}
      <ProductMediaSlider
        product={product}
        priority={priority}
        onOpenProduct={onSelectProduct}
      />

      {/* Details area */}
      <div className="p-3.5 sm:p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.14em] text-muted truncate">
            {product.brand}
          </span>
          {/* Subtle variant dots */}
          <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
            {product.variants.slice(0, 3).map((variant) => (
              <span
                key={variant.id}
                style={{ backgroundColor: variant.color }}
                className={`w-2.5 h-2.5 rounded-full border border-charcoal/15 ${
                  variant.stock <= 0 ? 'opacity-35' : ''
                }`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="text-left cursor-pointer group/title"
        >
          <h3 className="text-[14px] sm:text-[15px] font-medium leading-snug text-charcoal line-clamp-2 group-hover/title:text-bronze-dark transition-colors">
            {product.name}
          </h3>
        </button>

        <p className="hidden sm:block text-xs text-muted mt-1.5 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        <div className="mt-auto pt-3 sm:pt-4 space-y-3">
          {/* Pricing row */}
          <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
            <span className="text-[15px] sm:text-[17px] font-semibold text-charcoal tabular-nums">
              {formatINR(product.price)}
            </span>
            <span className="text-xs text-muted line-through tabular-nums">
              {formatINR(product.mrp)}
            </span>
            <span className="text-[11px] font-medium text-bronze-dark">
              ({product.discountPercent}% off)
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            disabled={inStockCount === 0}
            className="w-full py-2.5 px-3 rounded-full bg-charcoal text-ivory text-xs sm:text-[13px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-charcoal-soft active:scale-[0.99] disabled:bg-stone disabled:text-muted disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{inStockCount === 0 ? 'Sold out' : 'Add to bag'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
