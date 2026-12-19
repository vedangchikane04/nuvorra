import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  ShieldCheck,
  Smartphone,
  CreditCard,
  Landmark,
  Banknote,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertCircle,
  Lock,
  ShoppingBag,
  Calendar,
  Clock,
  Trash2,
  Check,
} from 'lucide-react';
import {
  useStore,
  useCartTotals,
  MOCK_SAVED_ADDRESS,
  EMPTY_ADDRESS,
} from '../store/useStore';
import {
  formatINR,
  validateIndianPhone,
  normalizeIndianPhone,
  validateEmail,
  validatePinCode,
  validateUpiId,
  formatCardNumber,
  stripCardNumber,
  detectCardBrand,
  luhnCheck,
  formatExpiry,
  validateExpiry,
  validateCvv,
  generateOrderId,
  getEstimatedDeliveryDate,
  COD_MAX_AMOUNT,
} from '../utils/pricing';
import PriceSummary from '../components/PriceSummary';
import { IMAGE_FALLBACK } from '../components/ProductCard';
import CustomSelect from '../components/CustomSelect';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const UPI_APPS = [
  { id: 'gpay', label: 'Google Pay', handle: '@okaxis' },
  { id: 'phonepe', label: 'PhonePe', handle: '@ybl' },
  { id: 'paytm', label: 'Paytm', handle: '@paytm' },
];

const POPULAR_BANKS = [
  { id: 'hdfc', name: 'HDFC Bank' },
  { id: 'icici', name: 'ICICI Bank' },
  { id: 'sbi', name: 'State Bank of India' },
  { id: 'axis', name: 'Axis Bank' },
];

const ALL_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'IDFC FIRST Bank',
  'IndusInd Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'Canara Bank',
  'Federal Bank',
  'Yes Bank',
];

const TIME_WINDOWS = [
  { id: 'morning', label: 'Morning', range: '9:00 AM – 12:00 PM' },
  { id: 'afternoon', label: 'Afternoon', range: '12:00 PM – 4:00 PM' },
  { id: 'evening', label: 'Evening', range: '5:00 PM – 8:00 PM' },
];

function getUpcomingDeliveryDates(count = 3) {
  const dates = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 2);
  while (dates.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() === 0) continue; // skip Sundays
    const iso = cursor.toISOString().slice(0, 10);
    dates.push({
      id: iso,
      weekday: cursor.toLocaleDateString('en-IN', { weekday: 'short' }),
      dayMonth: cursor.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      fullLabel: cursor.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    });
  }
  return dates;
}

const ADDRESS_FIELD_ORDER = [
  { key: 'fullName', id: 'addr-name' },
  { key: 'phone', id: 'addr-phone' },
  { key: 'email', id: 'addr-email' },
  { key: 'street', id: 'addr-street' },
  { key: 'locality', id: 'addr-locality' },
  { key: 'city', id: 'addr-city' },
  { key: 'state', id: 'addr-state' },
  { key: 'pinCode', id: 'addr-pin' },
];

function validateAddressFields(addr) {
  const errors = {};
  if (!addr.fullName?.trim() || addr.fullName.trim().length < 2) {
    errors.fullName = 'Enter the recipient’s full name.';
  }
  if (!validateIndianPhone(addr.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (!validateEmail(addr.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!addr.street?.trim() || addr.street.trim().length < 5) {
    errors.street = 'Enter house/building number and street.';
  }
  if (!addr.locality?.trim()) {
    errors.locality = 'Enter area or locality.';
  }
  if (!addr.city?.trim()) {
    errors.city = 'Enter city.';
  }
  if (!addr.state?.trim()) {
    errors.state = 'Select state.';
  }
  if (!validatePinCode(addr.pinCode)) {
    errors.pinCode = 'Enter a valid 6-digit PIN code.';
  }
  return errors;
}

export default function Checkout() {
  const navigate = useNavigate();
  const { items, appliedCoupon, totals } = useCartTotals();
  const storedAddress = useStore((state) => state.shippingAddress);
  const storedUseSaved = useStore((state) => state.useSavedAddress);
  const storedMethod = useStore((state) => state.preferredPaymentMethod);
  const lastUsedPaymentMethod = useStore(
    (state) => state.lastUsedPaymentMethod
  );
  const savedCards = useStore((state) => state.savedCards);
  const addMaskedCard = useStore((state) => state.addMaskedCard);
  const removeSavedCard = useStore((state) => state.removeSavedCard);
  const setShippingAddress = useStore((state) => state.setShippingAddress);
  const setPreferredPaymentMethod = useStore(
    (state) => state.setPreferredPaymentMethod
  );
  const removeCoupon = useStore((state) => state.removeCoupon);
  const completeOrder = useStore((state) => state.completeOrder);
  const showToast = useStore((state) => state.showToast);

  // Delivery dates computed once per mount
  const deliveryDates = useMemo(() => getUpcomingDeliveryDates(3), []);
  const [selectedDateId, setSelectedDateId] = useState(
    () => deliveryDates[0]?.id || ''
  );
  const [selectedWindowId, setSelectedWindowId] = useState(TIME_WINDOWS[0].id);

  // Non-sensitive address state
  const [addressMode, setAddressMode] = useState(
    storedUseSaved ? 'saved' : 'custom'
  );
  const [address, setAddress] = useState(
    storedUseSaved
      ? { ...MOCK_SAVED_ADDRESS }
      : { ...EMPTY_ADDRESS, ...storedAddress }
  );
  const [touchedAddress, setTouchedAddress] = useState({});

  // Mobile expandable summary toggle
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  // Remember last used / preferred payment method across orders & refreshes
  const initialMethod =
    storedMethod === 'cod' && !totals.isCodAvailable ? 'upi' : storedMethod;
  const [paymentMethod, setPaymentMethod] = useState(initialMethod);
  const [upiApp, setUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('');
  const [upiTouched, setUpiTouched] = useState(false);

  // Masked saved card selection vs new card form
  const [selectedSavedCardId, setSelectedSavedCardId] = useState(
    savedCards[0]?.id || 'new'
  );
  const [savedCardCvv, setSavedCardCvv] = useState('');
  const [savedCardCvvTouched, setSavedCardCvvTouched] = useState(false);
  const [saveCardForLater, setSaveCardForLater] = useState(false);

  // Strictly temporary new-card state — NEVER persisted to Zustand or localStorage.
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardTouched, setCardTouched] = useState({});

  const [selectedBank, setSelectedBank] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState(0);
  const [paymentFailure, setPaymentFailure] = useState(null);
  const processingRef = useRef(false);

  // Keep saved card selection valid if cards are removed
  useEffect(() => {
    if (
      selectedSavedCardId !== 'new' &&
      !savedCards.some((card) => card.id === selectedSavedCardId)
    ) {
      setSelectedSavedCardId(savedCards[0]?.id || 'new');
      setSavedCardCvv('');
      setSavedCardCvvTouched(false);
    }
  }, [savedCards, selectedSavedCardId]);

  // Smooth step label progression during simulated payment processing
  useEffect(() => {
    if (!isProcessing) {
      setProcessingStage(0);
      return;
    }
    const t1 = window.setTimeout(() => setProcessingStage(1), 400);
    const t2 = window.setTimeout(() => setProcessingStage(2), 820);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [isProcessing]);

  // Clear ALL sensitive fields on unmount
  useEffect(() => {
    return () => {
      setCardName('');
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setSavedCardCvv('');
      setUpiId('');
    };
  }, []);

  // Automatically switch off COD if payable reaches ₹5,000 or more
  useEffect(() => {
    if (paymentMethod === 'cod' && !totals.isCodAvailable) {
      setPaymentMethod('upi');
      setPreferredPaymentMethod('upi');
    }
  }, [paymentMethod, totals.isCodAvailable, setPreferredPaymentMethod]);

  const addressErrors = useMemo(() => validateAddressFields(address), [address]);
  const isAddressValid = Object.keys(addressErrors).length === 0;

  const detectedBrand = useMemo(() => detectCardBrand(cardNumber), [cardNumber]);
  const activeSavedCard =
    selectedSavedCardId !== 'new'
      ? savedCards.find((card) => card.id === selectedSavedCardId) || null
      : null;

  const cardErrors = useMemo(() => {
    const errs = {};
    if (!cardName.trim() || cardName.trim().length < 2) {
      errs.name = 'Enter name as printed on the card.';
    }
    const digits = stripCardNumber(cardNumber);
    if (digits.length < 13 || digits.length > 16) {
      errs.number = 'Enter a valid 13–16 digit card number.';
    } else if (!luhnCheck(digits)) {
      errs.number = 'Card number appears invalid. Check digits and try again.';
    }
    const expCheck = validateExpiry(cardExpiry);
    if (!expCheck.valid) {
      errs.expiry = expCheck.message;
    }
    if (!validateCvv(cardCvv)) {
      errs.cvv = 'Enter a 3 or 4 digit CVV.';
    }
    return errs;
  }, [cardName, cardNumber, cardExpiry, cardCvv]);

  const isUpiValid = Boolean(upiApp) || validateUpiId(upiId);
  const isUpiInputInvalid =
    upiId.trim().length > 0 && !validateUpiId(upiId);

  const isPaymentValid = useMemo(() => {
    if (paymentMethod === 'upi') {
      if (upiId.trim().length > 0) return validateUpiId(upiId);
      return Boolean(upiApp);
    }
    if (paymentMethod === 'card') {
      if (activeSavedCard) {
        return validateCvv(savedCardCvv);
      }
      return Object.keys(cardErrors).length === 0;
    }
    if (paymentMethod === 'netbanking') {
      return Boolean(selectedBank);
    }
    if (paymentMethod === 'cod') {
      return totals.isCodAvailable;
    }
    return false;
  }, [
    paymentMethod,
    upiId,
    upiApp,
    activeSavedCard,
    savedCardCvv,
    cardErrors,
    selectedBank,
    totals.isCodAvailable,
  ]);

  const canPay =
    items.length > 0 && isAddressValid && isPaymentValid && !isProcessing;

  const handleSelectSavedAddress = () => {
    setAddressMode('saved');
    setAddress({ ...MOCK_SAVED_ADDRESS });
    setShippingAddress({ ...MOCK_SAVED_ADDRESS }, true);
    setTouchedAddress({});
  };

  const handleSelectCustomAddress = () => {
    setAddressMode('custom');
    const draft = storedUseSaved ? { ...EMPTY_ADDRESS } : { ...address };
    setAddress(draft);
    setShippingAddress(draft, false);
  };

  const handleAddressChange = (field, value) => {
    const next = { ...address, [field]: value };
    setAddress(next);
    setShippingAddress(next, false);
    if (addressMode === 'saved') setAddressMode('custom');
  };

  const handlePaymentSelect = (method) => {
    if (method === 'cod' && !totals.isCodAvailable) return;
    setPaymentMethod(method);
    setPreferredPaymentMethod(method);
  };

  // Arrow-key navigation inside payment method radiogroup
  const handleRadioKeyDown = (e, currentMethod) => {
    const availableMethods = ['upi', 'card', 'netbanking'];
    if (totals.isCodAvailable) availableMethods.push('cod');
    const idx = availableMethods.indexOf(currentMethod);
    if (idx === -1) return;

    let nextIdx = -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % availableMethods.length;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + availableMethods.length) % availableMethods.length;
    }
    if (nextIdx >= 0) {
      e.preventDefault();
      const nextMethod = availableMethods[nextIdx];
      handlePaymentSelect(nextMethod);
      document.getElementById(`pay-radio-${nextMethod}`)?.focus();
    }
  };

  const clearSensitivePaymentFields = () => {
    setCardName('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setSavedCardCvv('');
    setSavedCardCvvTouched(false);
    setCardTouched({});
    setUpiId('');
    setUpiTouched(false);
  };

  const buildSafePaymentLabel = () => {
    if (paymentMethod === 'upi') {
      const appObj = UPI_APPS.find((a) => a.id === upiApp);
      if (upiId.trim()) {
        const [user, handle] = upiId.trim().split('@');
        const masked = user.length > 3 ? `${user.slice(0, 2)}***` : '***';
        return `UPI · ${masked}@${handle}`;
      }
      return `UPI · ${appObj ? appObj.label : 'App'}`;
    }
    if (paymentMethod === 'card') {
      if (activeSavedCard) {
        return `${activeSavedCard.brand} ending in ${activeSavedCard.last4}`;
      }
      const last4 = stripCardNumber(cardNumber).slice(-4);
      const brandLabel = detectedBrand || 'Card';
      return `${brandLabel} ending in ${last4}`;
    }
    if (paymentMethod === 'netbanking') {
      return `Net Banking · ${selectedBank}`;
    }
    return 'Cash on Delivery';
  };

  const focusFirstInvalidField = () => {
    if (!isAddressValid) {
      const firstBad = ADDRESS_FIELD_ORDER.find(
        (field) => addressErrors[field.key]
      );
      if (firstBad) {
        document.getElementById(firstBad.id)?.focus();
      }
      return;
    }
    if (paymentMethod === 'upi' && isUpiInputInvalid) {
      document.getElementById('upi-id-input')?.focus();
    } else if (paymentMethod === 'card') {
      if (activeSavedCard && !validateCvv(savedCardCvv)) {
        document.getElementById('saved-card-cvv')?.focus();
      } else if (cardErrors.name) {
        document.getElementById('card-name')?.focus();
      } else if (cardErrors.number) {
        document.getElementById('card-number')?.focus();
      } else if (cardErrors.expiry) {
        document.getElementById('card-expiry')?.focus();
      } else if (cardErrors.cvv) {
        document.getElementById('card-cvv')?.focus();
      }
    } else if (paymentMethod === 'netbanking' && !selectedBank) {
      document.getElementById('bank-select')?.focus();
    }
  };

  const handlePay = () => {
    if (!isAddressValid) {
      setTouchedAddress({
        fullName: true,
        phone: true,
        email: true,
        street: true,
        locality: true,
        city: true,
        state: true,
        pinCode: true,
      });
      focusFirstInvalidField();
      return;
    }
    if (!isPaymentValid) {
      if (paymentMethod === 'card') {
        if (activeSavedCard) {
          setSavedCardCvvTouched(true);
        } else {
          setCardTouched({ name: true, number: true, expiry: true, cvv: true });
        }
      }
      if (paymentMethod === 'upi') {
        setUpiTouched(true);
      }
      focusFirstInvalidField();
      return;
    }
    if (processingRef.current) return;

    processingRef.current = true;
    setIsProcessing(true);

    // Optionally save ONLY masked metadata (brand + last4 + holderName)
    const shouldSimulateUpiFailure =
      paymentMethod === 'upi' && upiId.trim().toLowerCase() === 'fail@upi';
    const shouldSimulateCardFailure =
      paymentMethod === 'card' &&
      ((activeSavedCard && savedCardCvv === '000') ||
        (!activeSavedCard && cardCvv === '000'));

    if (shouldSimulateUpiFailure || shouldSimulateCardFailure) {
      const failureReason = shouldSimulateUpiFailure
        ? `Your bank declined the UPI request for ${upiId.trim()}. Please verify your UPI ID or try another method.`
        : 'The issuing bank declined the card authorization. Please check your card details or try another method.';

      window.setTimeout(() => {
        processingRef.current = false;
        setIsProcessing(false);
        if (shouldSimulateCardFailure) {
          setCardCvv('');
          setSavedCardCvv('');
        }
        setPaymentFailure({
          method: paymentMethod,
          reason: failureReason,
          amount: totals.payableAmount,
        });
      }, 1150);
      return;
    }

    if (paymentMethod === 'card' && !activeSavedCard && saveCardForLater) {
      addMaskedCard({
        brand: detectedBrand || 'Card',
        last4: stripCardNumber(cardNumber).slice(-4),
        holderName: cardName.trim(),
      });
    }

    const pickedDate = deliveryDates.find((d) => d.id === selectedDateId);
    const pickedWindow = TIME_WINDOWS.find((w) => w.id === selectedWindowId);

    const safePaymentLabel = buildSafePaymentLabel();
    const orderTimestamp = new Date();
    const orderRecord = {
      orderId: generateOrderId(),
      createdAt: orderTimestamp.toISOString(),
      estimatedDelivery:
        pickedDate?.fullLabel || getEstimatedDeliveryDate(orderTimestamp, 4),
      deliverySlot:
        pickedDate && pickedWindow
          ? {
              dateLabel: pickedDate.fullLabel,
              windowLabel: `${pickedWindow.label} (${pickedWindow.range})`,
            }
          : null,
      paymentMethod,
      paymentLabel: safePaymentLabel,
      isCod: paymentMethod === 'cod',
      shippingAddress: {
        ...address,
        phone: normalizeIndianPhone(address.phone),
      },
      items: items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        brand: item.brand,
        name: item.name,
        image: item.image,
        variantLabel: item.variantLabel,
        price: item.price,
        mrp: item.mrp,
        quantity: item.quantity,
      })),
      appliedCouponCode:
        appliedCoupon && totals.couponDiscount > 0 ? appliedCoupon.code : null,
      totals: {
        itemCount: totals.itemCount,
        totalMrp: totals.totalMrp,
        productDiscount: totals.productDiscount,
        couponDiscount: totals.couponDiscount,
        deliveryFee: totals.deliveryFee,
        isFreeDelivery: totals.isFreeDelivery,
        payableAmount: totals.payableAmount,
        totalSavings: totals.totalSavings,
      },
    };

    window.setTimeout(() => {
      completeOrder(orderRecord);
      clearSensitivePaymentFields();
      processingRef.current = false;
      setIsProcessing(false);
      navigate('/order-success', { replace: true });
    }, 1250);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handlePay();
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="bg-surface border border-stone rounded-3xl p-10 shadow-subtle">
          <div className="w-14 h-14 rounded-full bg-ivory border border-stone flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="w-6 h-6 text-muted" />
          </div>
          <h1 className="font-display text-3xl font-medium text-charcoal">
            Nothing to check out yet
          </h1>
          <p className="text-sm text-muted mt-2.5">
            Add at least one item to your shopping bag before proceeding to checkout.
          </p>
          <Link
            to="/#catalogue"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-charcoal text-ivory text-sm font-medium hover:bg-charcoal-soft transition-colors"
          >
            <span>Explore collection</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 border-b border-stone">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
            Secure Checkout
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-charcoal mt-1">
            Checkout &amp; Payment
          </h1>
        </div>
        <Link
          to="/bag"
          className="inline-flex items-center gap-1.5 text-sm text-charcoal hover:text-bronze-dark transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to bag</span>
        </Link>
      </div>

      {/* Privacy & security notice */}
      <div className="mt-5 flex items-start gap-2.5 bg-sage-tint/80 border border-sage/30 rounded-xl px-4 py-3 text-xs text-sage-dark">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong>Private &amp; secure checkout.</strong> Full card numbers,
          expiry dates, and CVVs are never saved in your browser or shared
          externally.
        </p>
      </div>

      {/* Mobile expandable order summary */}
      <div className="lg:hidden mt-5 bg-surface border border-stone rounded-2xl overflow-hidden shadow-subtle">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((prev) => !prev)}
          aria-expanded={mobileSummaryOpen}
          className="w-full px-4 py-3.5 flex items-center justify-between text-sm text-charcoal cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            {mobileSummaryOpen ? (
              <ChevronUp className="w-4 h-4 text-muted" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted" />
            )}
            <span>
              {mobileSummaryOpen ? 'Hide' : 'Show'} order summary ({totals.itemCount}{' '}
              item{totals.itemCount === 1 ? '' : 's'})
            </span>
          </span>
          <span className="font-semibold tabular-nums">
            {formatINR(totals.payableAmount)}
          </span>
        </button>

        {mobileSummaryOpen && (
          <div className="px-4 pb-4 border-t border-stone pt-3 space-y-3">
            <ul className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId}`}
                  className="flex items-center gap-3 text-xs"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    width={44}
                    height={44}
                    onError={(e) => {
                      e.currentTarget.src = IMAGE_FALLBACK;
                    }}
                    className="w-11 h-11 rounded-lg object-cover bg-stone-light border border-stone/60 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-charcoal truncate">{item.name}</p>
                    <p className="text-muted">
                      {item.variantLabel} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium tabular-nums shrink-0">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="border-t border-stone pt-3 text-xs space-y-1.5">
              <div className="flex justify-between text-muted">
                <span>Total MRP</span>
                <span className="tabular-nums">{formatINR(totals.totalMrp)}</span>
              </div>
              <div className="flex justify-between text-sage-dark">
                <span>Product discount</span>
                <span className="tabular-nums">-{formatINR(totals.productDiscount)}</span>
              </div>
              {totals.couponDiscount > 0 && (
                <div className="flex justify-between text-sage-dark">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span className="tabular-nums">-{formatINR(totals.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>Delivery</span>
                <span>{totals.isFreeDelivery ? 'FREE' : formatINR(totals.deliveryFee)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main keyboard-friendly checkout form */}
      <form
        noValidate
        onSubmit={handleFormSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 mt-7 items-start"
      >
        {/* Left: Address + Delivery Slot + Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Delivery Address */}
          <section
            aria-labelledby="address-heading"
            className="bg-surface border border-stone rounded-2xl p-5 sm:p-6 shadow-subtle space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-stone">
              <h2
                id="address-heading"
                className="font-display text-2xl font-medium text-charcoal flex items-center gap-2.5"
              >
                <MapPin className="w-5 h-5 text-bronze" aria-hidden="true" />
                <span>1. Delivery Address</span>
              </h2>
            </div>

            {/* Saved mock address vs Add/Edit toggle */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleSelectSavedAddress}
                aria-pressed={addressMode === 'saved'}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  addressMode === 'saved'
                    ? 'border-charcoal bg-ivory ring-1 ring-charcoal/15'
                    : 'border-stone bg-surface hover:border-charcoal/40'
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                  Saved address
                </p>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  {MOCK_SAVED_ADDRESS.fullName}, {MOCK_SAVED_ADDRESS.locality},{' '}
                  {MOCK_SAVED_ADDRESS.city} – {MOCK_SAVED_ADDRESS.pinCode}
                </p>
              </button>

              <button
                type="button"
                onClick={handleSelectCustomAddress}
                aria-pressed={addressMode === 'custom'}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  addressMode === 'custom'
                    ? 'border-charcoal bg-ivory ring-1 ring-charcoal/15'
                    : 'border-stone bg-surface hover:border-charcoal/40'
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                  Add / edit address
                </p>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Enter a custom delivery address anywhere in India.
                </p>
              </button>
            </div>

            {/* Address fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="sm:col-span-2">
                <label
                  htmlFor="addr-name"
                  className="block text-xs font-medium text-charcoal mb-1.5"
                >
                  Full name *
                </label>
                <input
                  id="addr-name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  value={address.fullName}
                  onChange={(e) => handleAddressChange('fullName', e.target.value)}
                  onBlur={() => setTouchedAddress((t) => ({ ...t, fullName: true }))}
                  placeholder="e.g. Aarav Kulkarni"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/50 border border-stone text-sm text-charcoal focus:bg-surface focus:border-charcoal focus:outline-none"
                />
                {touchedAddress.fullName && addressErrors.fullName && (
                  <p className="text-xs text-[#9E3A2F] mt-1">{addressErrors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="addr-phone"
                  className="block text-xs font-medium text-charcoal mb-1.5"
                >
                  Mobile number *
                </label>
                <input
                  id="addr-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  enterKeyHint="next"
                  value={address.phone}
                  onChange={(e) => handleAddressChange('phone', e.target.value)}
                  onBlur={() => setTouchedAddress((t) => ({ ...t, phone: true }))}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/50 border border-stone text-sm text-charcoal focus:bg-surface focus:border-charcoal focus:outline-none"
                />
                {touchedAddress.phone && addressErrors.phone && (
                  <p className="text-xs text-[#9E3A2F] mt-1">{addressErrors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="addr-email"
                  className="block text-xs font-medium text-charcoal mb-1.5"
                >
                  Email address *
                </label>
                <input
                  id="addr-email"
                  type="email"
                  autoComplete="email"
                  enterKeyHint="next"
                  value={address.email}
                  onChange={(e) => handleAddressChange('email', e.target.value)}
                  onBlur={() => setTouchedAddress((t) => ({ ...t, email: true }))}
                  placeholder="name@example.in"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/50 border border-stone text-sm text-charcoal focus:bg-surface focus:border-charcoal focus:outline-none"
                />
                {touchedAddress.email && addressErrors.email && (
                  <p className="text-xs text-[#9E3A2F] mt-1">{addressErrors.email}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="addr-street"
                  className="block text-xs font-medium text-charcoal mb-1.5"
                >
                  House / building &amp; street *
                </label>
                <input
                  id="addr-street"
                  type="text"
                  autoComplete="street-address"
                  enterKeyHint="next"
                  value={address.street}
                  onChange={(e) => handleAddressChange('street', e.target.value)}
                  onBlur={() => setTouchedAddress((t) => ({ ...t, street: true }))}
                  placeholder="Flat, building name, road"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/50 border border-stone text-sm text-charcoal focus:bg-surface focus:border-charcoal focus:outline-none"
                />
                {touchedAddress.street && addressErrors.street && (
                  <p className="text-xs text-[#9E3A2F] mt-1">{addressErrors.street}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="addr-locality"
                  className="block text-xs font-medium text-charcoal mb-1.5"
                >
                  Area / locality *
                </label>
                <input
                  id="addr-locality"
                  type="text"
                  enterKeyHint="next"
                  value={address.locality}
                  onChange={(e) => handleAddressChange('locality', e.target.value)}
                  onBlur={() => setTouchedAddress((t) => ({ ...t, locality: true }))}
                  placeholder="e.g. Indiranagar"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/50 border border-stone text-sm text-charcoal focus:bg-surface focus:border-charcoal focus:outline-none"
                />
                {touchedAddress.locality && addressErrors.locality && (
                  <p className="text-xs text-[#9E3A2F] mt-1">{addressErrors.locality}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="addr-city"
                  className="block text-xs font-medium text-charcoal mb-1.5"
                >
                  City *
                </label>
                <input
                  id="addr-city"
                  type="text"
                  autoComplete="address-level2"
                  enterKeyHint="next"
                  value={address.city}
                  onChange={(e) => handleAddressChange('city', e.target.value)}
                  onBlur={() => setTouchedAddress((t) => ({ ...t, city: true }))}
                  placeholder="e.g. Bengaluru"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/50 border border-stone text-sm text-charcoal focus:bg-surface focus:border-charcoal focus:outline-none"
                />
                {touchedAddress.city && addressErrors.city && (
                  <p className="text-xs text-[#9E3A2F] mt-1">{addressErrors.city}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="addr-state"
                  className="block text-xs font-medium text-charcoal mb-1.5"
                >
                  State *
                </label>
                <CustomSelect
                  id="addr-state"
                  value={address.state}
                  onChange={(val) => handleAddressChange('state', val)}
                  onBlur={() => setTouchedAddress((t) => ({ ...t, state: true }))}
                  options={INDIAN_STATES}
                  placeholder="Select state"
                  ariaLabel="State"
                />
                {touchedAddress.state && addressErrors.state && (
                  <p className="text-xs text-[#9E3A2F] mt-1">{addressErrors.state}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="addr-pin"
                  className="block text-xs font-medium text-charcoal mb-1.5"
                >
                  PIN code *
                </label>
                <input
                  id="addr-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="postal-code"
                  enterKeyHint="next"
                  value={address.pinCode}
                  onChange={(e) =>
                    handleAddressChange(
                      'pinCode',
                      e.target.value.replace(/\D/g, '').slice(0, 6)
                    )
                  }
                  onBlur={() => setTouchedAddress((t) => ({ ...t, pinCode: true }))}
                  placeholder="6-digit PIN"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/50 border border-stone text-sm text-charcoal focus:bg-surface focus:border-charcoal focus:outline-none tabular-nums"
                />
                {touchedAddress.pinCode && addressErrors.pinCode && (
                  <p className="text-xs text-[#9E3A2F] mt-1">{addressErrors.pinCode}</p>
                )}
              </div>
            </div>
          </section>

          {/* Step 2: Delivery Slot Picker */}
          <section
            aria-labelledby="slot-heading"
            className="bg-surface border border-stone rounded-2xl p-5 sm:p-6 shadow-subtle space-y-5"
          >
            <div className="pb-3.5 border-b border-stone">
              <h2
                id="slot-heading"
                className="font-display text-2xl font-medium text-charcoal flex items-center gap-2.5"
              >
                <Calendar className="w-5 h-5 text-bronze" aria-hidden="true" />
                <span>2. Preferred Delivery Slot</span>
              </h2>
              <p className="text-xs text-muted mt-1">
                Choose a complimentary day and time window for dispatch.
              </p>
            </div>

            <div className="space-y-4">
              {/* Day picker */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-charcoal">Select date</p>
                <div className="grid grid-cols-3 gap-2.5">
                  {deliveryDates.map((date) => {
                    const active = selectedDateId === date.id;
                    return (
                      <button
                        key={date.id}
                        type="button"
                        onClick={() => setSelectedDateId(date.id)}
                        aria-pressed={active}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                          active
                            ? 'bg-charcoal text-ivory border-charcoal'
                            : 'bg-ivory/45 text-charcoal border-stone hover:border-charcoal/40'
                        }`}
                      >
                        <span
                          className={`block text-[10px] uppercase tracking-[0.14em] ${
                            active ? 'text-bronze' : 'text-muted'
                          }`}
                        >
                          {date.weekday}
                        </span>
                        <span className="block text-sm font-semibold mt-0.5 tabular-nums">
                          {date.dayMonth}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time window picker */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-charcoal flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
                  <span>Select time window</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {TIME_WINDOWS.map((win) => {
                    const active = selectedWindowId === win.id;
                    return (
                      <button
                        key={win.id}
                        type="button"
                        onClick={() => setSelectedWindowId(win.id)}
                        aria-pressed={active}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-ivory border-charcoal ring-1 ring-charcoal/15'
                            : 'bg-surface border-stone hover:border-charcoal/40'
                        }`}
                      >
                        <span className="flex items-center justify-between text-xs font-semibold text-charcoal">
                          {win.label}
                          {active && (
                            <Check className="w-3.5 h-3.5 text-bronze-dark" />
                          )}
                        </span>
                        <span className="block text-[11px] text-muted mt-0.5 tabular-nums">
                          {win.range}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Step 3: Payment Method */}
          <section
            aria-labelledby="payment-heading"
            className="bg-surface border border-stone rounded-2xl p-5 sm:p-6 shadow-subtle space-y-4"
          >
            <div className="pb-3.5 border-b border-stone">
              <h2
                id="payment-heading"
                className="font-display text-2xl font-medium text-charcoal flex items-center gap-2.5"
              >
                <Lock className="w-5 h-5 text-bronze" aria-hidden="true" />
                <span>3. Payment Method</span>
              </h2>
              <p className="text-xs text-muted mt-1">
                Choose your preferred payment method below.
              </p>
              <p className="text-[11px] text-bronze-dark bg-bronze-tint/70 border border-bronze/25 rounded-lg px-3 py-1.5 mt-2.5 inline-block">
                Note: Use UPI ID <code className="font-semibold text-charcoal">fail@upi</code> or card CVV{' '}
                <code className="font-semibold text-charcoal">000</code> to trigger a payment failure and retry flow.
              </p>
            </div>

            <div className="space-y-3" role="radiogroup" aria-label="Choose payment method">
              {/* A. UPI */}
              <div
                className={`border rounded-2xl overflow-hidden transition-colors ${
                  paymentMethod === 'upi' ? 'border-charcoal bg-ivory/35' : 'border-stone'
                }`}
              >
                <button
                  id="pay-radio-upi"
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === 'upi'}
                  onClick={() => handlePaymentSelect('upi')}
                  onKeyDown={(e) => handleRadioKeyDown(e, 'upi')}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        paymentMethod === 'upi' ? 'border-charcoal' : 'border-muted/60'
                      }`}
                    >
                      {paymentMethod === 'upi' && (
                        <span className="w-2 h-2 rounded-full bg-charcoal" />
                      )}
                    </span>
                    <Smartphone className="w-4 h-4 text-charcoal" aria-hidden="true" />
                    <span className="text-sm font-medium text-charcoal">UPI</span>
                    {lastUsedPaymentMethod === 'upi' && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider bg-sage-tint text-sage-dark border border-sage/30">
                        Last used
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] text-muted">
                    GPay · PhonePe · Paytm
                  </span>
                </button>

                {paymentMethod === 'upi' && (
                  <div className="px-4 pb-4 pt-1 border-t border-stone/70 space-y-4">
                    <div className="grid grid-cols-3 gap-2 pt-3">
                      {UPI_APPS.map((app) => {
                        const active = upiApp === app.id && !upiId.trim();
                        return (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => {
                              setUpiApp(app.id);
                              setUpiId('');
                              setUpiTouched(false);
                            }}
                            aria-pressed={active}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                              active
                                ? 'bg-charcoal text-ivory border-charcoal'
                                : 'bg-surface text-charcoal border-stone hover:border-charcoal/40'
                            }`}
                          >
                            {app.label}
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <label
                        htmlFor="upi-id-input"
                        className="block text-xs font-medium text-charcoal mb-1.5"
                      >
                        Or enter UPI ID manually
                      </label>
                      <input
                        id="upi-id-input"
                        type="text"
                        enterKeyHint="done"
                        value={upiId}
                        onChange={(e) => {
                          setUpiId(e.target.value);
                          setUpiTouched(true);
                        }}
                        placeholder="yourname@okaxis"
                        autoComplete="off"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-stone text-sm text-charcoal focus:border-charcoal focus:outline-none"
                      />
                      {(upiTouched || upiId.trim()) && isUpiInputInvalid && (
                        <p className="text-xs text-[#9E3A2F] mt-1">
                          Enter a valid UPI ID (e.g. aarav@okaxis).
                        </p>
                      )}
                      {!isUpiValid && (
                        <p className="text-xs text-[#9E3A2F] mt-1">
                          Select a UPI app or enter a valid UPI ID.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* B. Card (with Masked Saved Cards) */}
              <div
                className={`border rounded-2xl overflow-hidden transition-colors ${
                  paymentMethod === 'card' ? 'border-charcoal bg-ivory/35' : 'border-stone'
                }`}
              >
                <button
                  id="pay-radio-card"
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === 'card'}
                  onClick={() => handlePaymentSelect('card')}
                  onKeyDown={(e) => handleRadioKeyDown(e, 'card')}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        paymentMethod === 'card' ? 'border-charcoal' : 'border-muted/60'
                      }`}
                    >
                      {paymentMethod === 'card' && (
                        <span className="w-2 h-2 rounded-full bg-charcoal" />
                      )}
                    </span>
                    <CreditCard className="w-4 h-4 text-charcoal" aria-hidden="true" />
                    <span className="text-sm font-medium text-charcoal">
                      Credit / Debit Card
                    </span>
                    {lastUsedPaymentMethod === 'card' && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider bg-sage-tint text-sage-dark border border-sage/30">
                        Last used
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] text-muted">
                    Visa · Mastercard · RuPay
                  </span>
                </button>

                {paymentMethod === 'card' && (
                  <div className="px-4 pb-4 pt-3 border-t border-stone/70 space-y-4">
                    {/* Masked saved cards list */}
                    {savedCards.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                          Saved masked cards
                        </p>
                        <div className="space-y-2">
                          {savedCards.map((card) => {
                            const selected = selectedSavedCardId === card.id;
                            return (
                              <div
                                key={card.id}
                                className={`rounded-xl border p-3 transition-colors ${
                                  selected
                                    ? 'bg-surface border-charcoal'
                                    : 'bg-surface/70 border-stone hover:border-charcoal/40'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedSavedCardId(card.id);
                                      setSavedCardCvv('');
                                      setSavedCardCvvTouched(false);
                                    }}
                                    aria-pressed={selected}
                                    className="flex-1 flex items-center gap-3 text-left cursor-pointer"
                                  >
                                    <span className="px-2 py-0.5 rounded bg-charcoal text-ivory text-[10px] font-semibold uppercase tracking-wider shrink-0">
                                      {card.brand}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="text-xs sm:text-[13px] font-medium text-charcoal tabular-nums">
                                        •••• •••• •••• {card.last4}
                                      </p>
                                      <p className="text-[11px] text-muted truncate">
                                        {card.holderName}
                                      </p>
                                    </div>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      removeSavedCard(card.id);
                                      showToast(`Removed ${card.brand} ending in ${card.last4}.`, 'info');
                                    }}
                                    aria-label={`Remove saved ${card.brand} ending in ${card.last4}`}
                                    className="p-1.5 rounded-lg text-muted hover:text-[#9E3A2F] transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                {selected && (
                                  <div className="mt-3 pt-3 border-t border-stone/70 max-w-[160px]">
                                    <label
                                      htmlFor="saved-card-cvv"
                                      className="block text-[11px] font-medium text-charcoal mb-1"
                                    >
                                      Enter CVV to confirm
                                    </label>
                                    <input
                                      id="saved-card-cvv"
                                      type="password"
                                      inputMode="numeric"
                                      autoComplete="off"
                                      enterKeyHint="done"
                                      value={savedCardCvv}
                                      onChange={(e) =>
                                        setSavedCardCvv(
                                          e.target.value.replace(/\D/g, '').slice(0, 4)
                                        )
                                      }
                                      onBlur={() => setSavedCardCvvTouched(true)}
                                      placeholder="•••"
                                      maxLength={4}
                                      className="w-full px-3 py-2 rounded-lg bg-ivory/60 border border-stone text-sm text-charcoal tabular-nums focus:bg-surface focus:border-charcoal focus:outline-none"
                                    />
                                    {savedCardCvvTouched && !validateCvv(savedCardCvv) && (
                                      <p className="text-[11px] text-[#9E3A2F] mt-1">
                                        Enter a 3–4 digit CVV.
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedSavedCardId('new')}
                          className={`text-xs font-medium underline underline-offset-4 cursor-pointer pt-1 ${
                            selectedSavedCardId === 'new'
                              ? 'text-charcoal'
                              : 'text-bronze-dark hover:text-charcoal'
                          }`}
                        >
                          + Use a new card
                        </button>
                      </div>
                    )}

                    {/* New card entry */}
                    {selectedSavedCardId === 'new' && (
                      <div className="space-y-3.5 pt-1">
                        <div>
                          <label
                            htmlFor="card-name"
                            className="block text-xs font-medium text-charcoal mb-1.5"
                          >
                            Cardholder name
                          </label>
                          <input
                            id="card-name"
                            type="text"
                            autoComplete="off"
                            enterKeyHint="next"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            onBlur={() => setCardTouched((t) => ({ ...t, name: true }))}
                            placeholder="Name on card"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-stone text-sm text-charcoal focus:border-charcoal focus:outline-none"
                          />
                          {cardTouched.name && cardErrors.name && (
                            <p className="text-xs text-[#9E3A2F] mt-1">{cardErrors.name}</p>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label
                              htmlFor="card-number"
                              className="text-xs font-medium text-charcoal"
                            >
                              Card number
                            </label>
                            {detectedBrand && (
                              <span className="px-2 py-0.5 rounded bg-charcoal text-ivory text-[10px] font-semibold tracking-wider uppercase">
                                {detectedBrand}
                              </span>
                            )}
                          </div>
                          <input
                            id="card-number"
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            enterKeyHint="next"
                            value={cardNumber}
                            onChange={(e) =>
                              setCardNumber(formatCardNumber(e.target.value))
                            }
                            onBlur={() => setCardTouched((t) => ({ ...t, number: true }))}
                            placeholder="0000 0000 0000 0000"
                            maxLength={19}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-stone text-sm text-charcoal tracking-wider tabular-nums focus:border-charcoal focus:outline-none"
                          />
                          {cardTouched.number && cardErrors.number && (
                            <p className="text-xs text-[#9E3A2F] mt-1">{cardErrors.number}</p>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor="card-expiry"
                              className="block text-xs font-medium text-charcoal mb-1.5"
                            >
                              Expiry (MM/YY)
                            </label>
                            <input
                              id="card-expiry"
                              type="text"
                              inputMode="numeric"
                              autoComplete="off"
                              enterKeyHint="next"
                              value={cardExpiry}
                              onChange={(e) =>
                                setCardExpiry(formatExpiry(e.target.value))
                              }
                              onBlur={() => setCardTouched((t) => ({ ...t, expiry: true }))}
                              placeholder="MM/YY"
                              maxLength={5}
                              className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-stone text-sm text-charcoal tabular-nums focus:border-charcoal focus:outline-none"
                            />
                            {cardTouched.expiry && cardErrors.expiry && (
                              <p className="text-xs text-[#9E3A2F] mt-1">{cardErrors.expiry}</p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="card-cvv"
                              className="block text-xs font-medium text-charcoal mb-1.5"
                            >
                              CVV
                            </label>
                            <input
                              id="card-cvv"
                              type="password"
                              inputMode="numeric"
                              autoComplete="off"
                              enterKeyHint="done"
                              value={cardCvv}
                              onChange={(e) =>
                                setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                              }
                              onBlur={() => setCardTouched((t) => ({ ...t, cvv: true }))}
                              placeholder="•••"
                              maxLength={4}
                              className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-stone text-sm text-charcoal tabular-nums focus:border-charcoal focus:outline-none"
                            />
                            {cardTouched.cvv && cardErrors.cvv && (
                              <p className="text-xs text-[#9E3A2F] mt-1">{cardErrors.cvv}</p>
                            )}
                          </div>
                        </div>

                        <label className="flex items-start gap-2.5 text-xs text-muted cursor-pointer pt-1">
                          <input
                            type="checkbox"
                            checked={saveCardForLater}
                            onChange={(e) => setSaveCardForLater(e.target.checked)}
                            className="mt-0.5 rounded border-stone"
                          />
                          <span>
                            Save card for faster checkout (stores brand &amp; last 4 digits only).
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* C. Net Banking */}
              <div
                className={`border rounded-2xl overflow-hidden transition-colors ${
                  paymentMethod === 'netbanking'
                    ? 'border-charcoal bg-ivory/35'
                    : 'border-stone'
                }`}
              >
                <button
                  id="pay-radio-netbanking"
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === 'netbanking'}
                  onClick={() => handlePaymentSelect('netbanking')}
                  onKeyDown={(e) => handleRadioKeyDown(e, 'netbanking')}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        paymentMethod === 'netbanking'
                          ? 'border-charcoal'
                          : 'border-muted/60'
                      }`}
                    >
                      {paymentMethod === 'netbanking' && (
                        <span className="w-2 h-2 rounded-full bg-charcoal" />
                      )}
                    </span>
                    <Landmark className="w-4 h-4 text-charcoal" aria-hidden="true" />
                    <span className="text-sm font-medium text-charcoal">
                      Net Banking
                    </span>
                    {lastUsedPaymentMethod === 'netbanking' && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider bg-sage-tint text-sage-dark border border-sage/30">
                        Last used
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] text-muted">
                    Major Indian banks
                  </span>
                </button>

                {paymentMethod === 'netbanking' && (
                  <div className="px-4 pb-4 pt-3 border-t border-stone/70 space-y-3.5">
                    <div className="grid grid-cols-2 gap-2">
                      {POPULAR_BANKS.map((bank) => {
                        const active = selectedBank === bank.name;
                        return (
                          <button
                            key={bank.id}
                            type="button"
                            onClick={() => setSelectedBank(bank.name)}
                            aria-pressed={active}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-medium text-left transition-all cursor-pointer ${
                              active
                                ? 'bg-charcoal text-ivory border-charcoal'
                                : 'bg-surface text-charcoal border-stone hover:border-charcoal/40'
                            }`}
                          >
                            {bank.name}
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <label
                        htmlFor="bank-select"
                        className="block text-xs font-medium text-charcoal mb-1.5"
                      >
                        Or choose from all banks
                      </label>
                      <CustomSelect
                        id="bank-select"
                        value={selectedBank}
                        onChange={(val) => setSelectedBank(val)}
                        options={ALL_BANKS}
                        placeholder="Select your bank"
                        ariaLabel="Select your bank"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* D. Cash on Delivery */}
              <div
                className={`border rounded-2xl overflow-hidden transition-colors ${
                  !totals.isCodAvailable
                    ? 'border-stone bg-ivory/60 opacity-85'
                    : paymentMethod === 'cod'
                      ? 'border-charcoal bg-ivory/35'
                      : 'border-stone'
                }`}
              >
                <button
                  id="pay-radio-cod"
                  type="button"
                  role="radio"
                  disabled={!totals.isCodAvailable}
                  aria-checked={paymentMethod === 'cod'}
                  onClick={() => handlePaymentSelect('cod')}
                  onKeyDown={(e) => handleRadioKeyDown(e, 'cod')}
                  className={`w-full p-4 flex items-center justify-between gap-3 text-left ${
                    totals.isCodAvailable ? 'cursor-pointer' : 'cursor-not-allowed'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        paymentMethod === 'cod' ? 'border-charcoal' : 'border-muted/60'
                      }`}
                    >
                      {paymentMethod === 'cod' && (
                        <span className="w-2 h-2 rounded-full bg-charcoal" />
                      )}
                    </span>
                    <Banknote
                      className={`w-4 h-4 ${
                        totals.isCodAvailable ? 'text-charcoal' : 'text-muted'
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`text-sm font-medium ${
                        totals.isCodAvailable ? 'text-charcoal' : 'text-muted'
                      }`}
                    >
                      Cash on Delivery
                    </span>
                    {lastUsedPaymentMethod === 'cod' && totals.isCodAvailable && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider bg-sage-tint text-sage-dark border border-sage/30">
                        Last used
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] text-muted">
                    {totals.isCodAvailable
                      ? 'Eligible'
                      : `Orders under ${formatINR(COD_MAX_AMOUNT)}`}
                  </span>
                </button>

                {!totals.isCodAvailable && (
                  <p className="px-4 pb-3.5 text-xs text-bronze-dark flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Cash on delivery is available only for orders below{' '}
                      {formatINR(COD_MAX_AMOUNT)}. Your current total is{' '}
                      {formatINR(totals.payableAmount)}.
                    </span>
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Mobile Pay CTA */}
          <div className="lg:hidden space-y-2">
            <button
              type="submit"
              disabled={!canPay}
              className="w-full py-4 px-6 rounded-full bg-charcoal text-ivory text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-charcoal-soft disabled:bg-stone disabled:text-muted disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing payment…</span>
                </>
              ) : paymentMethod === 'cod' ? (
                <span>Place COD order · {formatINR(totals.payableAmount)}</span>
              ) : (
                <span>Pay {formatINR(totals.payableAmount)}</span>
              )}
            </button>
            {!canPay && !isProcessing && (
              <div className="text-[11px] text-center space-y-1.5 pt-0.5">
                <p className="text-bronze-dark font-medium">
                  {!isAddressValid
                    ? 'Complete your delivery address (Step 1) to enable payment.'
                    : 'Complete your selected payment method details.'}
                </p>
                {!isAddressValid && (
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectSavedAddress();
                      showToast('Filled saved delivery address.', 'info');
                    }}
                    className="text-charcoal font-medium underline underline-offset-4 hover:text-bronze-dark cursor-pointer"
                  >
                    Use saved address
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Desktop Sticky Order Summary */}
        <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28 space-y-4">
          <PriceSummary
            totals={totals}
            appliedCoupon={appliedCoupon}
            onRemoveCoupon={() => {
              removeCoupon();
              showToast('Coupon removed.', 'info');
            }}
            title="Order Summary"
          >
            {/* Compact items list */}
            <div className="border-t border-stone pt-4 space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Items in order
              </p>
              <ul className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li
                    key={`${item.productId}-${item.variantId}`}
                    className="flex items-center gap-3 text-xs"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      width={48}
                      height={48}
                      onError={(e) => {
                        e.currentTarget.src = IMAGE_FALLBACK;
                      }}
                      className="w-12 h-12 rounded-lg object-cover bg-stone-light border border-stone/60 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-charcoal truncate">
                        {item.name}
                      </p>
                      <p className="text-muted mt-0.5">
                        {item.variantLabel} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-medium text-charcoal tabular-nums shrink-0">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="submit"
                disabled={!canPay}
                className="w-full py-3.5 px-6 rounded-full bg-charcoal text-ivory text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-charcoal-soft active:scale-[0.99] disabled:bg-stone disabled:text-muted disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing payment…</span>
                  </>
                ) : paymentMethod === 'cod' ? (
                  <span>Place COD order · {formatINR(totals.payableAmount)}</span>
                ) : (
                  <span>Pay {formatINR(totals.payableAmount)}</span>
                )}
              </button>

              {!canPay && !isProcessing && (
                <div className="text-[11px] text-center space-y-1.5 pt-0.5">
                  <p className="text-bronze-dark font-medium">
                    {!isAddressValid
                      ? 'Complete your delivery address (Step 1) to enable payment.'
                      : 'Complete your selected payment method details.'}
                  </p>
                  {!isAddressValid && (
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectSavedAddress();
                        showToast('Filled saved delivery address.', 'info');
                      }}
                      className="text-charcoal font-medium underline underline-offset-4 hover:text-bronze-dark cursor-pointer"
                    >
                      Use saved address
                    </button>
                  )}
                </div>
              )}
            </div>
          </PriceSummary>
        </div>
      </form>

      {/* Payment Failure Modal with Retry */}
      {paymentFailure && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/55 flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="payment-failed-title"
        >
          <div className="bg-surface border border-stone rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-panel space-y-5 animate-fade-up">
            <div className="w-14 h-14 rounded-full bg-[#FDF2F0] border border-[#F2CFC9] flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7 text-[#9E3A2F]" aria-hidden="true" />
            </div>

            <div className="text-center space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9E3A2F]">
                Payment Declined
              </p>
              <h2
                id="payment-failed-title"
                className="font-display text-3xl font-medium text-charcoal"
              >
                Payment could not be completed
              </h2>
              <p className="text-xs sm:text-sm text-muted leading-relaxed">
                {paymentFailure.reason}
              </p>
              <p className="text-xs text-charcoal/85 pt-1">
                Your bag, applied coupon, and delivery details are safely preserved.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  const failedMethod = paymentFailure.method;
                  setPaymentFailure(null);
                  if (failedMethod === 'upi') {
                    window.setTimeout(() => {
                      document.getElementById('upi-id-input')?.focus();
                    }, 40);
                  } else if (failedMethod === 'card') {
                    window.setTimeout(() => {
                      document
                        .getElementById(activeSavedCard ? 'saved-card-cvv' : 'card-cvv')
                        ?.focus();
                    }, 40);
                  }
                }}
                className="w-full py-3 px-5 rounded-full bg-charcoal text-ivory text-sm font-medium hover:bg-charcoal-soft transition-colors cursor-pointer"
              >
                Edit details &amp; retry
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentFailure(null);
                  handlePay();
                }}
                className="w-full py-2.5 px-5 rounded-full border border-stone bg-ivory text-charcoal text-xs sm:text-sm font-medium hover:border-charcoal/40 transition-colors cursor-pointer"
              >
                Retry payment · {formatINR(paymentFailure.amount)}
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextMethod =
                    paymentFailure.method === 'upi' ? 'card' : 'upi';
                  setPaymentFailure(null);
                  handlePaymentSelect(nextMethod);
                  window.setTimeout(() => {
                    document.getElementById(`pay-radio-${nextMethod}`)?.focus();
                  }, 40);
                }}
                className="w-full py-2 text-xs font-medium text-bronze-dark underline underline-offset-4 hover:text-charcoal cursor-pointer"
              >
                Try a different payment method
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Processing Modal Overlay — GPU-composited, zero blur lag */}
      {isProcessing && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/55 flex items-center justify-center p-4"
          role="status"
          aria-live="assertive"
        >
          <div className="bg-surface border border-stone rounded-3xl p-7 sm:p-8 max-w-sm w-full text-center shadow-panel space-y-5 animate-fade-up">
            {/* Hairline CSS ring spinner + centered lock */}
            <div className="relative w-14 h-14 mx-auto flex items-center justify-center">
              <div
                className="absolute inset-0 rounded-full border-2 border-stone border-t-bronze animate-ring-spin"
                aria-hidden="true"
              />
              <Lock className="w-4 h-4 text-charcoal" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">
                NUVORRA · Secure Checkout
              </p>
              <h2 className="font-display text-2xl sm:text-[26px] font-medium text-charcoal leading-tight">
                {processingStage === 0
                  ? 'Securing details…'
                  : processingStage === 1
                    ? paymentMethod === 'cod'
                      ? 'Verifying COD eligibility…'
                      : 'Authorizing payment…'
                    : 'Confirming your order…'}
              </h2>
              <p className="text-xs text-muted tabular-nums">
                {formatINR(totals.payableAmount)} ·{' '}
                {paymentMethod === 'cod'
                  ? 'Cash on Delivery'
                  : paymentMethod === 'upi'
                    ? 'UPI'
                    : paymentMethod === 'netbanking'
                      ? 'Net Banking'
                      : 'Card'}
              </p>
            </div>

            {/* Smooth GPU-only scaleX progress bar */}
            <div className="w-full h-1 rounded-full bg-stone-light overflow-hidden">
              <div className="h-full w-full bg-bronze rounded-full animate-progress-sweep" />
            </div>

            <p className="text-[11px] text-muted">
              Please do not refresh or close this window.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
