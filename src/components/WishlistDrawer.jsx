import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, Heart, Trash2, Plus, ArrowRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getProductById } from '../data/products';
import { formatINR } from '../utils/pricing';
import { IMAGE_FALLBACK } from './ProductCard';
import VariantSelector from './VariantSelector';

export default function WishlistDrawer() {
  const wishlist = useStore((state) => state.wishlist);
  const wishlistOpen = useStore((state) => state.wishlistOpen);
  const setWishlistOpen = useStore((state) => state.setWishlistOpen);
  const toggleWishlist = useStore((state) => state.toggleWishlist);
  const clearWishlist = useStore((state) => state.clearWishlist);
  const addItem = useStore((state) => state.addItem);
  const showToast = useStore((state) => state.showToast);

  const location = useLocation();
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    setWishlistOpen(false);
  }, [location.pathname, setWishlistOpen]);

  useEffect(() => {
    if (!wishlistOpen || selectedProduct) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') setWishlistOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [wishlistOpen, selectedProduct, setWishlistOpen]);

  const savedProducts = wishlist
    .map((id) => getProductById(id))
    .filter(Boolean);

  const handleConfirmAdd = (variantId, quantity) => {
    if (!selectedProduct) return { ok: false, message: 'No product selected.' };
    const result = addItem(selectedProduct.id, variantId, quantity);
    if (result.ok) {
      showToast(result.message, 'success');
    }
    return result;
  };

  return (
    <>
      {wishlistOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wishlist-drawer-title"
        >
          {/* Backdrop */}
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            aria-label="Close wishlist"
            className="absolute inset-0 bg-charcoal/50 cursor-default"
          />

          {/* Slide-over panel */}
          <aside className="relative z-10 w-full max-w-md h-full bg-surface border-l border-stone shadow-panel flex flex-col animate-fade-up">
            {/* Header */}
            <div className="px-5 py-4 border-b border-stone flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Heart className="w-4 h-4 text-bronze fill-bronze" aria-hidden="true" />
                <h2
                  id="wishlist-drawer-title"
                  className="font-display text-2xl font-medium text-charcoal"
                >
                  Saved Items
                </h2>
                <span className="text-xs text-muted tabular-nums">
                  ({savedProducts.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                aria-label="Close wishlist drawer"
                className="w-9 h-9 rounded-full bg-ivory border border-stone flex items-center justify-center text-charcoal hover:bg-stone-light transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {savedProducts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4 py-12">
                  <div className="w-12 h-12 rounded-full bg-ivory border border-stone flex items-center justify-center mb-4">
                    <Heart className="w-5 h-5 text-muted" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-medium text-charcoal">
                    Your wishlist is empty
                  </h3>
                  <p className="text-xs sm:text-sm text-muted mt-2 max-w-xs leading-relaxed">
                    Tap the heart on any essential to save favourites for later.
                    They stay safely stored across visits.
                  </p>
                  <Link
                    to="/#catalogue"
                    onClick={() => setWishlistOpen(false)}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-charcoal text-ivory text-xs sm:text-sm font-medium hover:bg-charcoal-soft transition-colors"
                  >
                    <span>Explore collection</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3.5">
                  {savedProducts.map((product) => (
                    <li
                      key={product.id}
                      className="flex gap-3.5 p-3 rounded-2xl bg-ivory/60 border border-stone"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="w-20 h-20 rounded-xl overflow-hidden bg-stone-light border border-stone/70 shrink-0 cursor-pointer"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          width={80}
                          height={80}
                          onError={(e) => {
                            e.currentTarget.src = IMAGE_FALLBACK;
                          }}
                          className="w-full h-full object-cover"
                        />
                      </button>

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.14em] text-muted truncate">
                              {product.brand}
                            </p>
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="text-left text-sm font-medium text-charcoal hover:text-bronze-dark line-clamp-1 cursor-pointer"
                            >
                              {product.name}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const res = toggleWishlist(product.id);
                              if (res.ok) showToast(res.message, 'info');
                            }}
                            aria-label={`Remove ${product.name} from wishlist`}
                            className="p-1.5 rounded-lg text-muted hover:text-[#9E3A2F] transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-sm font-semibold text-charcoal tabular-nums">
                              {formatINR(product.price)}
                            </span>
                            <span className="text-[11px] text-muted line-through tabular-nums">
                              {formatINR(product.mrp)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-charcoal text-ivory text-[11px] font-medium hover:bg-charcoal-soft transition-colors cursor-pointer shrink-0"
                          >
                            <Plus className="w-3 h-3" aria-hidden="true" />
                            <span>Add to bag</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {savedProducts.length > 0 && (
              <div className="px-5 py-4 border-t border-stone bg-ivory/60 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    clearWishlist();
                    showToast('Wishlist cleared.', 'info');
                  }}
                  className="text-xs font-medium text-muted hover:text-[#9E3A2F] transition-colors cursor-pointer"
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={() => setWishlistOpen(false)}
                  className="px-5 py-2 rounded-full border border-stone bg-surface text-xs font-medium text-charcoal hover:border-charcoal/40 transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Variant Selector launched from wishlist */}
      {selectedProduct && (
        <VariantSelector
          product={selectedProduct}
          mode="add"
          onClose={() => setSelectedProduct(null)}
          onConfirm={handleConfirmAdd}
        />
      )}
    </>
  );
}
