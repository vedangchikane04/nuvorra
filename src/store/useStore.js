import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getProductById } from '../data/products';
import { findCouponByCode } from '../data/coupons';
import { calculateTotals, evaluateCoupon } from '../utils/pricing';

export const MOCK_SAVED_ADDRESS = {
  fullName: 'Aarav Kulkarni',
  phone: '9820456789',
  email: 'aarav.kulkarni@example.in',
  street: '14B, Rosewood Court, 12th Main Road',
  locality: 'Indiranagar',
  city: 'Bengaluru',
  state: 'Karnataka',
  pinCode: '560038',
};

export const MOCK_SAVED_CARDS = [
  {
    id: 'demo-visa-1111',
    brand: 'Visa',
    last4: '1111',
    holderName: 'Aarav Kulkarni',
    isDemo: true,
  },
  {
    id: 'demo-mc-4444',
    brand: 'Mastercard',
    last4: '4444',
    holderName: 'Aarav Kulkarni',
    isDemo: true,
  },
];

export const EMPTY_ADDRESS = {
  fullName: '',
  phone: '',
  email: '',
  street: '',
  locality: '',
  city: '',
  state: '',
  pinCode: '',
};

/**
 * Resolve each persisted bag entry against the current catalogue so prices,
 * MRP, variant metadata, and stock remain consistent after any refresh.
 */
function buildBagItem(product, variant, quantity) {
  const maxStock = Math.max(0, variant.stock);
  return {
    productId: product.id,
    variantId: variant.id,
    brand: product.brand,
    name: product.name,
    category: product.category,
    image: product.image,
    price: product.price,
    mrp: product.mrp,
    variantLabel: variant.label,
    variantColor: variant.color,
    stock: maxStock,
    quantity: Math.min(Math.max(1, quantity), maxStock),
  };
}

export const useStore = create(
  persist(
    (set, get) => ({
      items: [],
      appliedCouponCode: null,
      shippingAddress: { ...EMPTY_ADDRESS },
      useSavedAddress: false,
      preferredPaymentMethod: 'upi',
      lastUsedPaymentMethod: null,
      savedCards: [...MOCK_SAVED_CARDS],
      selectedDeliverySlot: null,
      lastOrder: null,
      toast: null,
      wishlist: [],
      wishlistOpen: false,

      showToast: (message, tone = 'success', action = null) => {
        set({
          toast: {
            id: Date.now(),
            message,
            tone,
            action,
          },
        });
      },

      clearToast: () => set({ toast: null }),

      addItem: (productId, variantId, quantity = 1) => {
        const product = getProductById(productId);
        if (!product) {
          return { ok: false, message: 'Product could not be found.' };
        }
        const variant = product.variants.find((v) => v.id === variantId);
        if (!variant) {
          return { ok: false, message: 'Please select a valid variant.' };
        }
        if (variant.stock <= 0) {
          return { ok: false, message: 'Selected variant is out of stock.' };
        }

        const currentItems = get().items;
        const existingIndex = currentItems.findIndex(
          (item) => item.productId === productId && item.variantId === variantId
        );

        let nextItems;
        if (existingIndex >= 0) {
          const existing = currentItems[existingIndex];
          const nextQty = existing.quantity + quantity;
          if (nextQty > variant.stock) {
            return {
              ok: false,
              message: `Only ${variant.stock} unit${variant.stock > 1 ? 's' : ''} available in ${variant.label}.`,
            };
          }
          nextItems = currentItems.map((item, idx) =>
            idx === existingIndex ? buildBagItem(product, variant, nextQty) : item
          );
        } else {
          nextItems = [...currentItems, buildBagItem(product, variant, quantity)];
        }

        set({ items: nextItems });
        return {
          ok: true,
          message: `Added ${product.name} (${variant.label}) to your bag.`,
        };
      },

      updateQuantity: (productId, variantId, nextQuantity) => {
        const product = getProductById(productId);
        if (!product) return { ok: false, message: 'Product unavailable.' };
        const variant = product.variants.find((v) => v.id === variantId);
        if (!variant) return { ok: false, message: 'Variant unavailable.' };

        const clampedMin = Math.max(1, Number(nextQuantity) || 1);
        if (clampedMin > variant.stock) {
          return {
            ok: false,
            message: `Maximum ${variant.stock} unit${variant.stock > 1 ? 's' : ''} in stock for ${variant.label}.`,
          };
        }

        set({
          items: get().items.map((item) =>
            item.productId === productId && item.variantId === variantId
              ? buildBagItem(product, variant, clampedMin)
              : item
          ),
        });
        return { ok: true };
      },

      changeVariant: (productId, currentVariantId, newVariantId) => {
        if (currentVariantId === newVariantId) {
          return { ok: true, message: 'Variant unchanged.' };
        }
        const product = getProductById(productId);
        if (!product) return { ok: false, message: 'Product not found.' };
        const newVariant = product.variants.find((v) => v.id === newVariantId);
        if (!newVariant || newVariant.stock <= 0) {
          return { ok: false, message: 'Selected variant is out of stock.' };
        }

        const currentItems = get().items;
        const source = currentItems.find(
          (item) =>
            item.productId === productId && item.variantId === currentVariantId
        );
        if (!source) return { ok: false, message: 'Item not found in bag.' };

        const targetIndex = currentItems.findIndex(
          (item) =>
            item.productId === productId && item.variantId === newVariantId
        );

        let nextItems;
        if (targetIndex >= 0) {
          const mergedQty = Math.min(
            newVariant.stock,
            currentItems[targetIndex].quantity + source.quantity
          );
          nextItems = currentItems
            .filter(
              (item) =>
                !(
                  item.productId === productId &&
                  item.variantId === currentVariantId
                )
            )
            .map((item) =>
              item.productId === productId && item.variantId === newVariantId
                ? buildBagItem(product, newVariant, mergedQty)
                : item
            );
        } else {
          nextItems = currentItems.map((item) =>
            item.productId === productId && item.variantId === currentVariantId
              ? buildBagItem(product, newVariant, source.quantity)
              : item
          );
        }

        set({ items: nextItems });
        return {
          ok: true,
          message: `Updated ${product.name} to ${newVariant.label}.`,
        };
      },

      removeItem: (productId, variantId) => {
        const nextItems = get().items.filter(
          (item) =>
            !(item.productId === productId && item.variantId === variantId)
        );
        set({ items: nextItems });
      },

      restoreItem: (snapshot) => {
        if (!snapshot?.productId || !snapshot?.variantId) return { ok: false };
        const product = getProductById(snapshot.productId);
        if (!product) return { ok: false };
        const variant = product.variants.find((v) => v.id === snapshot.variantId);
        if (!variant || variant.stock <= 0) return { ok: false };

        const currentItems = get().items;
        const existingIndex = currentItems.findIndex(
          (item) =>
            item.productId === snapshot.productId &&
            item.variantId === snapshot.variantId
        );

        let nextItems;
        if (existingIndex >= 0) {
          const mergedQty = Math.min(
            variant.stock,
            currentItems[existingIndex].quantity + (snapshot.quantity || 1)
          );
          nextItems = currentItems.map((item, idx) =>
            idx === existingIndex ? buildBagItem(product, variant, mergedQty) : item
          );
        } else {
          nextItems = [
            ...currentItems,
            buildBagItem(product, variant, snapshot.quantity || 1),
          ];
        }
        set({ items: nextItems });
        return { ok: true, message: `Restored ${product.name} to your bag.` };
      },

      moveToWishlist: (productId, variantId) => {
        const product = getProductById(productId);
        if (!product) return { ok: false };
        const currentItems = get().items;
        const item = currentItems.find(
          (entry) => entry.productId === productId && entry.variantId === variantId
        );
        if (!item) return { ok: false };

        const nextItems = currentItems.filter(
          (entry) =>
            !(entry.productId === productId && entry.variantId === variantId)
        );
        const currentWishlist = get().wishlist;
        const alreadySaved = currentWishlist.includes(productId);
        const nextWishlist = alreadySaved
          ? currentWishlist
          : [productId, ...currentWishlist];

        set({ items: nextItems, wishlist: nextWishlist });
        return {
          ok: true,
          snapshot: item,
          alreadySaved,
          message: alreadySaved
            ? `Removed ${product.name} (already in wishlist).`
            : `Moved ${product.name} to wishlist.`,
        };
      },

      applyCoupon: (rawCode) => {
        const coupon = findCouponByCode(rawCode);
        if (!coupon) {
          return {
            ok: false,
            message: 'Invalid coupon code. Please check and try again.',
          };
        }

        const totals = calculateTotals(get().items, null);
        const evaluation = evaluateCoupon(coupon, totals.merchandiseSubtotal);
        if (!evaluation.available) {
          return {
            ok: false,
            message: evaluation.reason,
          };
        }

        const previous = get().appliedCouponCode;
        set({ appliedCouponCode: coupon.code });
        return {
          ok: true,
          replaced: Boolean(previous && previous !== coupon.code),
          coupon,
          discount: evaluation.discount,
          message:
            previous && previous !== coupon.code
              ? `${coupon.code} replaced ${previous} on your bag.`
              : `${coupon.code} applied to your bag.`,
        };
      },

      removeCoupon: () => set({ appliedCouponCode: null }),

      setShippingAddress: (address, isSaved = false) =>
        set({
          shippingAddress: { ...EMPTY_ADDRESS, ...address },
          useSavedAddress: isSaved,
        }),

      setPreferredPaymentMethod: (method) =>
        set({ preferredPaymentMethod: method }),

      setSelectedDeliverySlot: (slot) =>
        set({ selectedDeliverySlot: slot }),

      /**
       * Store ONLY masked non-sensitive card metadata (brand + last 4 + holderName).
       * Full card numbers, expiry dates, and CVVs are NEVER accepted or stored.
       */
      addMaskedCard: ({ brand, last4, holderName }) => {
        const cleanLast4 = String(last4 || '').replace(/\D/g, '').slice(-4);
        if (cleanLast4.length !== 4) return;
        const cleanBrand = brand || 'Card';
        const cleanName = String(holderName || '').trim().slice(0, 60);
        const current = get().savedCards;
        const duplicate = current.some(
          (c) => c.last4 === cleanLast4 && c.brand === cleanBrand
        );
        if (duplicate) return;
        set({
          savedCards: [
            {
              id: `card-${cleanBrand.toLowerCase()}-${cleanLast4}-${Date.now()}`,
              brand: cleanBrand,
              last4: cleanLast4,
              holderName: cleanName || 'Saved Card',
              isDemo: false,
            },
            ...current,
          ].slice(0, 5),
        });
      },

      removeSavedCard: (cardId) =>
        set({
          savedCards: get().savedCards.filter((card) => card.id !== cardId),
        }),

      /**
       * Store only non-sensitive completed mock order snapshot.
       * Card numbers, CVV, expiry, and UPI PINs are never passed or stored.
       */
      completeOrder: (orderRecord) => {
        set({
          lastOrder: orderRecord,
          lastUsedPaymentMethod: orderRecord.paymentMethod,
          preferredPaymentMethod: orderRecord.paymentMethod,
        });
      },

      resetAfterOrder: () => {
        // Keep lastUsedPaymentMethod, preferredPaymentMethod, and masked savedCards intact.
        set({
          items: [],
          appliedCouponCode: null,
          shippingAddress: { ...EMPTY_ADDRESS },
          useSavedAddress: false,
          selectedDeliverySlot: null,
        });
      },

      clearLastOrder: () => set({ lastOrder: null }),

      toggleWishlist: (productId) => {
        const product = getProductById(productId);
        if (!product) return { ok: false, added: false };
        const current = get().wishlist;
        const exists = current.includes(productId);
        const next = exists
          ? current.filter((id) => id !== productId)
          : [productId, ...current];
        set({ wishlist: next });
        return {
          ok: true,
          added: !exists,
          message: exists
            ? `Removed ${product.name} from wishlist.`
            : `Saved ${product.name} to wishlist.`,
        };
      },

      clearWishlist: () => set({ wishlist: [] }),

      setWishlistOpen: (open) => set({ wishlistOpen: Boolean(open) }),
    }),
    {
      name: 'nuvorra-store-v1',
      storage: createJSONStorage(() => localStorage),
      // Explicitly persist ONLY non-sensitive shopping state.
      partialize: (state) => ({
        items: state.items,
        appliedCouponCode: state.appliedCouponCode,
        shippingAddress: state.shippingAddress,
        useSavedAddress: state.useSavedAddress,
        preferredPaymentMethod: state.preferredPaymentMethod,
        lastUsedPaymentMethod: state.lastUsedPaymentMethod,
        savedCards: state.savedCards,
        lastOrder: state.lastOrder,
        wishlist: state.wishlist,
      }),
      // Re-sync persisted items with authoritative catalogue pricing & stock on hydrate.
      merge: (persistedState, currentState) => {
        const persisted = persistedState || {};
        const syncedItems = Array.isArray(persisted.items)
          ? persisted.items
              .map((entry) => {
                const product = getProductById(entry.productId);
                if (!product) return null;
                const variant = product.variants.find(
                  (v) => v.id === entry.variantId
                );
                if (!variant || variant.stock <= 0) return null;
                return buildBagItem(product, variant, entry.quantity || 1);
              })
              .filter(Boolean)
          : [];

        const validCoupon = persisted.appliedCouponCode
          ? findCouponByCode(persisted.appliedCouponCode)?.code || null
          : null;

        return {
          ...currentState,
          items: syncedItems,
          appliedCouponCode: validCoupon,
          shippingAddress: persisted.shippingAddress
            ? { ...EMPTY_ADDRESS, ...persisted.shippingAddress }
            : { ...EMPTY_ADDRESS },
          useSavedAddress: Boolean(persisted.useSavedAddress),
          preferredPaymentMethod: ['upi', 'card', 'netbanking', 'cod'].includes(
            persisted.preferredPaymentMethod
          )
            ? persisted.preferredPaymentMethod
            : 'upi',
          lastUsedPaymentMethod: ['upi', 'card', 'netbanking', 'cod'].includes(
            persisted.lastUsedPaymentMethod
          )
            ? persisted.lastUsedPaymentMethod
            : null,
          // Strictly sanitize any persisted saved cards to masked metadata ONLY.
          savedCards: Array.isArray(persisted.savedCards)
            ? persisted.savedCards
                .filter(
                  (c) =>
                    c &&
                    typeof c.id === 'string' &&
                    /^\d{4}$/.test(String(c.last4 || ''))
                )
                .map((c) => ({
                  id: c.id,
                  brand: String(c.brand || 'Card'),
                  last4: String(c.last4),
                  holderName: String(c.holderName || 'Saved Card').slice(0, 60),
                  isDemo: Boolean(c.isDemo),
                }))
            : [...MOCK_SAVED_CARDS],
          lastOrder: persisted.lastOrder || null,
          wishlist: Array.isArray(persisted.wishlist)
            ? [...new Set(persisted.wishlist)].filter((id) =>
                Boolean(getProductById(id))
              )
            : [],
        };
      },
    }
  )
);

export function useCartTotals() {
  const items = useStore((state) => state.items);
  const appliedCouponCode = useStore((state) => state.appliedCouponCode);
  const appliedCoupon = appliedCouponCode
    ? findCouponByCode(appliedCouponCode)
    : null;
  const totals = calculateTotals(items, appliedCoupon);
  return { items, appliedCoupon, totals };
}
