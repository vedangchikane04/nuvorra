export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 49;
export const COD_MAX_AMOUNT = 5000;

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(amount) {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return inrFormatter.format(safe);
}

export function getDiscountPercent(price, mrp) {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function isCouponExpired(coupon, now = new Date()) {
  if (!coupon?.expiryDate) return false;
  const [year, month, day] = coupon.expiryDate.split('-').map(Number);
  const expiryEnd = new Date(year, month - 1, day, 23, 59, 59, 999);
  return now.getTime() > expiryEnd.getTime();
}

export function formatCouponExpiry(dateStr) {
  if (!dateStr) return 'Limited time';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function calculateCouponDiscount(coupon, eligibleSubtotal) {
  if (!coupon || eligibleSubtotal <= 0) return 0;
  if (isCouponExpired(coupon)) return 0;
  if (eligibleSubtotal < (coupon.minOrderValue || 0)) return 0;

  let discount = 0;
  if (coupon.type === 'flat') {
    discount = coupon.value;
  } else if (coupon.type === 'percentage') {
    discount = Math.round((eligibleSubtotal * coupon.value) / 100);
    if (typeof coupon.maxDiscount === 'number' && coupon.maxDiscount > 0) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  }

  return Math.max(0, Math.min(discount, eligibleSubtotal));
}

export function evaluateCoupon(coupon, eligibleSubtotal, now = new Date()) {
  if (!coupon) {
    return {
      available: false,
      reason: 'This offer is not applicable to your current order.',
      discount: 0,
      amountNeeded: 0,
      isExpired: false,
    };
  }

  if (isCouponExpired(coupon, now)) {
    return {
      available: false,
      reason: 'This coupon has expired.',
      discount: 0,
      amountNeeded: 0,
      isExpired: true,
    };
  }

  if (eligibleSubtotal <= 0) {
    return {
      available: false,
      reason: 'Add items to your bag to unlock this offer.',
      discount: 0,
      amountNeeded: coupon.minOrderValue || 0,
      isExpired: false,
    };
  }

  const minOrder = coupon.minOrderValue || 0;
  if (eligibleSubtotal < minOrder) {
    const needed = minOrder - eligibleSubtotal;
    return {
      available: false,
      reason: `Add ${formatINR(needed)} more to unlock.`,
      discount: 0,
      amountNeeded: needed,
      isExpired: false,
    };
  }

  return {
    available: true,
    reason: null,
    discount: calculateCouponDiscount(coupon, eligibleSubtotal),
    amountNeeded: 0,
    isExpired: false,
  };
}

/**
 * Single source of truth for all cart, coupon, delivery, and checkout totals.
 * Rules:
 * - Eligible merchandise subtotal = sum(sellingPrice * quantity).
 * - Coupon discount applies strictly to eligible merchandise subtotal (never delivery).
 * - Free delivery strictly above ₹999 (merchandise subtotal > 999 => ₹0; <= 999 => ₹49).
 * - COD is available strictly below ₹5,000 final payable amount.
 */
export function calculateTotals(items, appliedCoupon, now = new Date()) {
  const safeItems = Array.isArray(items) ? items : [];

  let itemCount = 0;
  let totalMrp = 0;
  let merchandiseSubtotal = 0;

  for (const item of safeItems) {
    const qty = Math.max(0, Number(item.quantity) || 0);
    itemCount += qty;
    totalMrp += (Number(item.mrp) || 0) * qty;
    merchandiseSubtotal += (Number(item.price) || 0) * qty;
  }

  const productDiscount = Math.max(0, totalMrp - merchandiseSubtotal);

  let couponDiscount = 0;
  let couponEvaluation = null;

  if (appliedCoupon) {
    couponEvaluation = evaluateCoupon(appliedCoupon, merchandiseSubtotal, now);
    couponDiscount = couponEvaluation.available ? couponEvaluation.discount : 0;
  }

  const afterCouponSubtotal = Math.max(0, merchandiseSubtotal - couponDiscount);

  const isFreeDelivery =
    merchandiseSubtotal > 0 && merchandiseSubtotal > FREE_DELIVERY_THRESHOLD;
  const deliveryFee =
    merchandiseSubtotal === 0
      ? 0
      : isFreeDelivery
        ? 0
        : STANDARD_DELIVERY_FEE;
  const amountForFreeDelivery =
    merchandiseSubtotal > 0 && !isFreeDelivery
      ? FREE_DELIVERY_THRESHOLD + 1 - merchandiseSubtotal
      : 0;

  const payableAmount = afterCouponSubtotal + deliveryFee;
  const totalSavings = productDiscount + couponDiscount;
  const isCodAvailable = payableAmount > 0 && payableAmount < COD_MAX_AMOUNT;

  return {
    itemCount,
    lineCount: safeItems.length,
    totalMrp,
    merchandiseSubtotal,
    productDiscount,
    couponDiscount,
    couponEvaluation,
    afterCouponSubtotal,
    deliveryFee,
    isFreeDelivery,
    amountForFreeDelivery,
    payableAmount,
    totalSavings,
    isCodAvailable,
  };
}

export function normalizeIndianPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

export function validateIndianPhone(phone) {
  const normalized = normalizeIndianPhone(phone);
  return /^[6-9]\d{9}$/.test(normalized);
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

export function validatePinCode(pin) {
  return /^[1-9]\d{5}$/.test(String(pin || '').trim());
}

export function validateUpiId(upiId) {
  return /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z][a-zA-Z0-9]{1,31}$/.test(
    String(upiId || '').trim()
  );
}

export function stripCardNumber(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 16);
}

export function formatCardNumber(value) {
  const digits = stripCardNumber(value);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function detectCardBrand(value) {
  const digits = stripCardNumber(value);
  if (!digits) return null;
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return 'Mastercard';
  }
  if (/^(60|65|81|82|508|353|356)/.test(digits)) return 'RuPay';
  return null;
}

export function luhnCheck(value) {
  const digits = stripCardNumber(value);
  if (digits.length < 13 || digits.length > 16) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function formatExpiry(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function validateExpiry(mmYy) {
  const match = /^(\d{2})\/(\d{2})$/.exec(String(mmYy || '').trim());
  if (!match) return { valid: false, message: 'Enter expiry in MM/YY format.' };
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) {
    return { valid: false, message: 'Expiry month must be between 01 and 12.' };
  }
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { valid: false, message: 'This card has expired.' };
  }
  return { valid: true, message: '' };
}

export function validateCvv(cvv) {
  return /^\d{3,4}$/.test(String(cvv || '').trim());
}

export function generateOrderId() {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `NVR-${year}-${rand}`;
}

export function formatOrderDateTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function getEstimatedDeliveryDate(fromDate = new Date(), businessDays = 4) {
  const date = new Date(fromDate);
  let added = 0;
  while (added < businessDays) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0) added++;
  }
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
