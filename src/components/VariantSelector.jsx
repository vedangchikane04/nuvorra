import { useState, useEffect } from 'react';
import { X, Check, Minus, Plus, AlertCircle, Heart } from 'lucide-react';
import { formatINR } from '../utils/pricing';
import { ProductMediaSlider } from './ProductCard';
import { useStore } from '../store/useStore';

export default function VariantSelector({
  product,
  mode = 'add',
  initialVariantId = null,
  onClose,
  onConfirm,
}) {
  const [selectedVariantId, setSelectedVariantId] = useState(
    initialVariantId || ''
  );
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');

  const isSaved = useStore((state) =>
    product ? state.wishlist.includes(product.id) : false
  );
  const toggleWishlist = useStore((state) => state.toggleWishlist);
  const showToast = useStore((state) => state.showToast);

  useEffect(() => {
    setSelectedVariantId(initialVariantId || '');
    setQuantity(1);
    setError('');
  }, [product, initialVariantId]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const selectedVariant = product.variants.find(
    (v) => v.id === selectedVariantId
  );
  const maxStock = selectedVariant ? selectedVariant.stock : 1;

  const handleVariantPick = (variant) => {
    if (variant.stock <= 0) return;
    setSelectedVariantId(variant.id);
    setQuantity((q) => Math.min(q, variant.stock));
    setError('');
  };

  const handleSubmit = () => {
    if (!selectedVariant) {
      setError(`Please select a ${product.variantLabel.toLowerCase()} to continue.`);
      return;
    }
    if (selectedVariant.stock <= 0) {
      setError('This variant is currently out of stock.');
      return;
    }
    const result = onConfirm(selectedVariant.id, quantity);
    if (result && result.ok === false) {
      setError(result.message);
      return;
    }
    onClose();
  };

  const metadataEntries = Object.entries(product.metadata || {}).filter(
    ([key]) => key !== 'featured'
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variant-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close variant selection"
        className="absolute inset-0 bg-charcoal/50 cursor-default"
      />

      {/* Panel */}
      <div className="relative z-10 w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-surface border border-stone rounded-t-3xl sm:rounded-3xl shadow-panel animate-fade-up">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-ivory/90 border border-stone flex items-center justify-center text-charcoal hover:bg-stone-light transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-12">
          {/* Slideable Product Gallery */}
          <div className="sm:col-span-5 bg-stone-light aspect-[4/3] sm:aspect-auto sm:min-h-[380px] relative overflow-hidden flex">
            <ProductMediaSlider
              product={product}
              priority
              showHoverZoom={false}
              className="h-full w-full"
              badgeClassName="top-4 left-4"
            />
          </div>

          {/* Selection content */}
          <div className="sm:col-span-7 p-5 sm:p-7 flex flex-col gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                {product.brand} · {product.category}
              </p>
              <h2
                id="variant-modal-title"
                className="font-display text-2xl sm:text-[28px] font-medium leading-tight text-charcoal mt-1"
              >
                {product.name}
              </h2>

              <div className="flex items-baseline gap-2.5 mt-2.5">
                <span className="text-xl font-semibold text-charcoal tabular-nums">
                  {formatINR(product.price)}
                </span>
                <span className="text-sm text-muted line-through tabular-nums">
                  {formatINR(product.mrp)}
                </span>
                <span className="text-xs font-medium text-bronze-dark">
                  Save {formatINR(product.mrp - product.price)}
                </span>
              </div>
            </div>

            {mode === 'add' && (
              <p className="text-xs sm:text-[13px] leading-relaxed text-muted">
                {product.description}
              </p>
            )}

            {/* Variant options */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-charcoal">
                  Select {product.variantLabel}
                </span>
                {selectedVariant ? (
                  <span className="text-xs text-sage-dark font-medium">
                    {selectedVariant.stock <= 5
                      ? `Only ${selectedVariant.stock} left`
                      : 'In stock'}
                  </span>
                ) : (
                  <span className="text-xs text-bronze-dark">Required</span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const isSelected = variant.id === selectedVariantId;
                  const outOfStock = variant.stock <= 0;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={outOfStock}
                      aria-pressed={isSelected}
                      onClick={() => handleVariantPick(variant)}
                      className={`px-3 py-2 rounded-xl border text-xs sm:text-[13px] flex items-center gap-2 transition-all ${
                        outOfStock
                          ? 'border-stone bg-ivory/60 text-muted/70 cursor-not-allowed line-through'
                          : isSelected
                            ? 'border-charcoal bg-charcoal text-ivory font-medium cursor-pointer'
                            : 'border-stone bg-surface text-charcoal hover:border-charcoal/50 cursor-pointer'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0 flex items-center justify-center"
                        style={{ backgroundColor: variant.color }}
                        aria-hidden="true"
                      >
                        {isSelected && (
                          <Check className="w-2.5 h-2.5 text-white drop-shadow" />
                        )}
                      </span>
                      <span>{variant.label}</span>
                      {outOfStock && (
                        <span className="no-underline text-[10px] uppercase tracking-wider text-muted ml-0.5">
                          (Out)
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity (only in add mode) */}
            {mode === 'add' && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-charcoal">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-stone rounded-full bg-ivory/60">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-charcoal hover:bg-stone-light disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-medium tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={!selectedVariant || quantity >= maxStock}
                    onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-charcoal hover:bg-stone-light disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Metadata chips */}
            {mode === 'add' && metadataEntries.length > 0 && (
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-stone/80">
                {metadataEntries.slice(0, 3).map(([key, value]) => (
                  <div key={key} className="text-left">
                    <p className="text-[10px] uppercase tracking-wider text-muted capitalize">
                      {key.replace(/([A-Z])/g, ' $1')}
                    </p>
                    <p className="text-xs font-medium text-charcoal mt-0.5 truncate">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="flex items-center gap-1.5 text-xs text-[#9E3A2F] bg-[#FDF2F0] border border-[#F2CFC9] px-3 py-2 rounded-lg"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{error}</span>
              </p>
            )}

            <div className="flex items-center gap-2 mt-auto">
              <button
                type="button"
                onClick={handleSubmit}
                className="flex-1 py-3.5 px-5 rounded-full bg-charcoal text-ivory text-sm font-medium hover:bg-charcoal-soft active:scale-[0.99] transition-all cursor-pointer"
              >
                {mode === 'edit'
                  ? 'Update variant'
                  : selectedVariant
                    ? `Add to bag · ${formatINR(product.price * quantity)}`
                    : 'Select a variant to add'}
              </button>
              {mode === 'add' && (
                <button
                  type="button"
                  onClick={() => {
                    const res = toggleWishlist(product.id);
                    if (res.ok) showToast(res.message, 'info');
                  }}
                  aria-pressed={isSaved}
                  aria-label={
                    isSaved
                      ? `Remove ${product.name} from wishlist`
                      : `Save ${product.name} to wishlist`
                  }
                  className={`w-12 h-12 rounded-full border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                    isSaved
                      ? 'bg-bronze-tint border-bronze/40 text-bronze'
                      : 'bg-ivory border-stone text-charcoal hover:border-charcoal/40'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${isSaved ? 'fill-bronze' : ''}`}
                    strokeWidth={1.9}
                  />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
