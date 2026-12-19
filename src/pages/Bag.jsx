import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  Tag,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  X,
  Heart,
} from 'lucide-react';
import { useStore, useCartTotals } from '../store/useStore';
import { getProductById } from '../data/products';
import { COUPONS } from '../data/coupons';
import { formatINR, evaluateCoupon } from '../utils/pricing';
import PriceSummary from '../components/PriceSummary';
import VariantSelector from '../components/VariantSelector';
import { IMAGE_FALLBACK } from '../components/ProductCard';

export default function Bag() {
  const { items, appliedCoupon, totals } = useCartTotals();
  const updateQuantity = useStore((state) => state.updateQuantity);
  const removeItem = useStore((state) => state.removeItem);
  const restoreItem = useStore((state) => state.restoreItem);
  const moveToWishlist = useStore((state) => state.moveToWishlist);
  const toggleWishlist = useStore((state) => state.toggleWishlist);
  const changeVariant = useStore((state) => state.changeVariant);
  const removeCoupon = useStore((state) => state.removeCoupon);
  const showToast = useStore((state) => state.showToast);

  const [editingItem, setEditingItem] = useState(null);

  const availableCouponCount = COUPONS.filter(
    (c) => evaluateCoupon(c, totals.merchandiseSubtotal).available
  ).length;

  const handleQtyChange = (item, delta) => {
    const nextQty = item.quantity + delta;
    if (nextQty < 1) return;
    const res = updateQuantity(item.productId, item.variantId, nextQty);
    if (!res.ok) {
      showToast(res.message, 'error');
    }
  };

  const handleRemove = (item) => {
    const snapshot = { ...item };
    removeItem(item.productId, item.variantId);
    showToast(`Removed ${item.name}.`, 'info', {
      label: 'Undo',
      onClick: () => {
        const res = restoreItem(snapshot);
        if (res.ok) {
          showToast(res.message, 'info');
        }
      },
    });
  };

  const handleMoveToWishlist = (item) => {
    const res = moveToWishlist(item.productId, item.variantId);
    if (!res.ok) return;
    showToast(res.message, 'info', {
      label: 'Undo',
      onClick: () => {
        const restored = restoreItem(res.snapshot);
        if (!res.alreadySaved) {
          toggleWishlist(item.productId);
        }
        if (restored.ok) {
          showToast(restored.message, 'info');
        }
      },
    });
  };

  const handleConfirmVariantChange = (newVariantId) => {
    if (!editingItem) return { ok: false, message: 'No item selected.' };
    const res = changeVariant(
      editingItem.productId,
      editingItem.variantId,
      newVariantId
    );
    if (res.ok) {
      showToast(res.message, 'success');
    }
    return res;
  };

  const editingProduct = editingItem
    ? getProductById(editingItem.productId)
    : null;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 border-b border-stone">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
            Review Selection
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-charcoal mt-1">
            Shopping Bag
          </h1>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-charcoal hover:text-bronze-dark transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Continue shopping</span>
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bg-surface border border-stone rounded-3xl px-6 py-16 sm:py-20 text-center max-w-xl mx-auto my-12 shadow-subtle">
          <div className="w-14 h-14 rounded-full bg-ivory border border-stone flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="w-6 h-6 text-muted" aria-hidden="true" />
          </div>
          <h2 className="font-display text-3xl font-medium text-charcoal">
            Your bag is quietly empty
          </h2>
          <p className="text-sm text-muted mt-2.5 max-w-sm mx-auto leading-relaxed">
            Explore curated audio, everyday carry, desk essentials, and home
            accents crafted for thoughtful daily living.
          </p>
          <Link
            to="/#catalogue"
            className="mt-7 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-charcoal text-ivory text-sm font-medium hover:bg-charcoal-soft transition-colors"
          >
            <span>Explore collection</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 mt-8 items-start">
          {/* Bag items + coupon panel */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const lineMrp = item.mrp * item.quantity;
              const linePrice = item.price * item.quantity;
              const atMaxStock = item.quantity >= item.stock;
              return (
                <article
                  key={`${item.productId}-${item.variantId}`}
                  className="bg-surface border border-stone rounded-2xl p-4 sm:p-5 shadow-subtle flex gap-4 sm:gap-5"
                >
                  {/* Thumbnail */}
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-stone-light overflow-hidden shrink-0 border border-stone/60">
                    <img
                      src={item.image}
                      alt={`${item.brand} ${item.name}`}
                      width={120}
                      height={120}
                      onError={(e) => {
                        e.currentTarget.src = IMAGE_FALLBACK;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                          {item.brand}
                        </p>
                        <h2 className="text-sm sm:text-base font-medium text-charcoal leading-snug mt-0.5 truncate">
                          {item.name}
                        </h2>

                        {/* Selected variant + change trigger */}
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-ivory border border-stone text-charcoal">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/15"
                              style={{ backgroundColor: item.variantColor }}
                              aria-hidden="true"
                            />
                            {item.variantLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingItem(item)}
                            className="text-xs font-medium text-bronze-dark underline underline-offset-4 hover:text-charcoal cursor-pointer"
                          >
                            Change variant
                          </button>
                        </div>
                      </div>

                      {/* Price column */}
                      <div className="sm:text-right shrink-0">
                        <p className="text-base sm:text-lg font-semibold text-charcoal tabular-nums">
                          {formatINR(linePrice)}
                        </p>
                        <p className="text-xs text-muted tabular-nums">
                          {formatINR(item.price)} each
                          {lineMrp > linePrice && (
                            <span className="line-through ml-1.5">
                              {formatINR(lineMrp)}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Controls row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone/70">
                      <div className="flex items-center gap-3">
                        <div
                          className="inline-flex items-center border border-stone rounded-full bg-ivory/60"
                          role="group"
                          aria-label={`Quantity for ${item.name}`}
                        >
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item, -1)}
                            disabled={item.quantity <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-charcoal hover:bg-stone-light disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span
                            className="w-8 text-center text-xs sm:text-sm font-medium tabular-nums"
                            aria-live="polite"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item, 1)}
                            disabled={atMaxStock}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-charcoal hover:bg-stone-light disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {atMaxStock && (
                          <span className="text-[11px] text-bronze-dark">
                            Max stock ({item.stock})
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 sm:gap-2">
                        <button
                          type="button"
                          onClick={() => handleMoveToWishlist(item)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-bronze-dark transition-colors cursor-pointer py-1 px-2 rounded-lg"
                        >
                          <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Move to wishlist</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(item)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-[#9E3A2F] transition-colors cursor-pointer py-1 px-2 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Coupon entry link card */}
            <div className="bg-surface border border-stone rounded-2xl p-4 sm:p-5 shadow-subtle">
              {appliedCoupon ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-sage-tint border border-sage/30 flex items-center justify-center shrink-0">
                      <Tag className="w-4 h-4 text-sage-dark" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-charcoal">
                        <span className="uppercase tracking-wider">
                          {appliedCoupon.code}
                        </span>{' '}
                        applied
                      </p>
                      <p className="text-xs text-muted mt-0.5">
                        {totals.couponDiscount > 0
                          ? `Saving ${formatINR(totals.couponDiscount)} on your merchandise subtotal.`
                          : totals.couponEvaluation?.reason}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <Link
                      to="/coupons"
                      className="text-xs font-medium text-charcoal underline underline-offset-4 hover:text-bronze-dark"
                    >
                      Change
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        showToast('Coupon removed from your bag.', 'info');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#9E3A2F] hover:underline cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  to="/coupons"
                  className="flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-bronze-tint border border-bronze/30 flex items-center justify-center shrink-0">
                      <Tag className="w-4 h-4 text-bronze-dark" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-charcoal group-hover:text-bronze-dark transition-colors">
                        Apply a coupon code
                      </p>
                      <p className="text-xs text-muted mt-0.5">
                        {availableCouponCount > 0
                          ? `${availableCouponCount} offer${availableCouponCount === 1 ? '' : 's'} unlocked for your current bag`
                          : 'View available coupons & unlock thresholds'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className="w-5 h-5 text-muted group-hover:text-charcoal group-hover:translate-x-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </Link>
              )}
            </div>
          </div>

          {/* Sticky Summary Sidebar */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
            <PriceSummary
              totals={totals}
              appliedCoupon={appliedCoupon}
              onRemoveCoupon={() => {
                removeCoupon();
                showToast('Coupon removed from your bag.', 'info');
              }}
            >
              <div className="space-y-2.5 pt-1">
                <Link
                  to="/checkout"
                  className="w-full py-3.5 px-5 rounded-full bg-charcoal text-ivory text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-charcoal-soft active:scale-[0.99] transition-all"
                >
                  <span>Proceed to checkout</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/#catalogue"
                  className="w-full py-2.5 px-5 rounded-full border border-stone text-charcoal text-xs sm:text-sm font-medium inline-flex items-center justify-center hover:bg-ivory transition-colors"
                >
                  Continue shopping
                </Link>
              </div>
            </PriceSummary>
          </div>
        </div>
      )}

      {/* Change Variant Modal */}
      {editingProduct && editingItem && (
        <VariantSelector
          product={editingProduct}
          mode="edit"
          initialVariantId={editingItem.variantId}
          onClose={() => setEditingItem(null)}
          onConfirm={handleConfirmVariantChange}
        />
      )}
    </div>
  );
}
