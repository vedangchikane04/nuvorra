import { useState, useMemo, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Tag,
  ArrowLeft,
  Check,
  AlertCircle,
  Lock,
  Calendar,
  X,
  Copy,
  ChevronDown,
} from 'lucide-react';
import { COUPONS } from '../data/coupons';
import { useStore, useCartTotals } from '../store/useStore';
import {
  evaluateCoupon,
  formatCouponExpiry,
  formatINR,
} from '../utils/pricing';

function CouponBadge({ coupon }) {
  if (coupon.type === 'flat') {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-bronze-tint text-bronze-dark border border-bronze/25">
        Flat {formatINR(coupon.value)} off
      </span>
    );
  }
  return (
    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-sage-tint text-sage-dark border border-sage/30">
      {coupon.value}% off
      {coupon.maxDiscount ? ` · Max ${formatINR(coupon.maxDiscount)}` : ' · No cap'}
    </span>
  );
}

export default function Coupons() {
  const navigate = useNavigate();
  const { appliedCoupon, totals } = useCartTotals();
  const applyCoupon = useStore((state) => state.applyCoupon);
  const removeCoupon = useStore((state) => state.removeCoupon);
  const showToast = useStore((state) => state.showToast);

  const [manualCode, setManualCode] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);
  const [expandedTerms, setExpandedTerms] = useState({});
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const { availableCoupons, unavailableCoupons, bestOfferCode } = useMemo(() => {
    const avail = [];
    const unavail = [];
    for (const coupon of COUPONS) {
      const evalResult = evaluateCoupon(coupon, totals.merchandiseSubtotal);
      const entry = { coupon, evalResult };
      if (evalResult.available) avail.push(entry);
      else unavail.push(entry);
    }

    // Sort available coupons so the biggest rupee saving appears first
    avail.sort((a, b) => b.evalResult.discount - a.evalResult.discount);
    const bestCode =
      avail.length > 0 && avail[0].evalResult.discount > 0
        ? avail[0].coupon.code
        : null;

    return {
      availableCoupons: avail,
      unavailableCoupons: unavail,
      bestOfferCode: bestCode,
    };
  }, [totals.merchandiseSubtotal]);

  const handleApplyCode = (code) => {
    const trimmed = String(code || '').trim();
    if (!trimmed) {
      setFeedback({ type: 'error', text: 'Please enter a coupon code.' });
      return;
    }
    const result = applyCoupon(trimmed);
    if (!result.ok) {
      setFeedback({ type: 'error', text: result.message });
      return;
    }
    setFeedback({ type: 'success', text: result.message });
    showToast(result.message, 'success');
    navigate('/bag');
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    handleApplyCode(manualCode);
  };

  const handleCopyCode = async (code) => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const helper = document.createElement('textarea');
        helper.value = code;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        copied = document.execCommand('copy');
        document.body.removeChild(helper);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setCopiedCode(code);
      showToast(`Copied ${code} to clipboard.`, 'info');
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedCode(null), 1800);
    } else {
      showToast(`Could not copy ${code}.`, 'error');
    }
  };

  const toggleTerms = (code) => {
    setExpandedTerms((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
            Privileges &amp; Credits
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-charcoal mt-1">
            Coupons &amp; Offers
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1.5">
            Eligible merchandise subtotal:{' '}
            <strong className="text-charcoal font-semibold tabular-nums">
              {formatINR(totals.merchandiseSubtotal)}
            </strong>
            <span className="ml-1.5 text-muted">
              (Discounts apply strictly to merchandise, never delivery.)
            </span>
          </p>
        </div>

        <Link
          to={totals.itemCount > 0 ? '/bag' : '/#catalogue'}
          className="inline-flex items-center gap-1.5 text-sm text-charcoal hover:text-bronze-dark transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{totals.itemCount > 0 ? 'Back to bag' : 'Browse essentials'}</span>
        </Link>
      </div>

      {/* Manual coupon code entry */}
      <section
        aria-label="Enter coupon code"
        className="mt-7 bg-surface border border-stone rounded-2xl p-5 sm:p-6 shadow-subtle"
      >
        <form onSubmit={handleManualSubmit} className="space-y-3">
          <label
            htmlFor="manual-coupon-input"
            className="block text-xs font-semibold uppercase tracking-[0.14em] text-charcoal"
          >
            Have a coupon code?
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Tag
                className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="manual-coupon-input"
                type="text"
                value={manualCode}
                onChange={(e) => {
                  setManualCode(e.target.value);
                  if (feedback) setFeedback(null);
                }}
                placeholder="Enter code (e.g. WELCOME15)"
                autoComplete="off"
                className="w-full pl-10 pr-4 py-3 rounded-full bg-ivory/60 border border-stone text-sm uppercase tracking-wider text-charcoal placeholder:normal-case placeholder:tracking-normal placeholder:text-muted/80 focus:border-charcoal focus:bg-surface focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-7 py-3 rounded-full bg-charcoal text-ivory text-sm font-medium hover:bg-charcoal-soft active:scale-[0.99] transition-all cursor-pointer shrink-0"
            >
              Apply code
            </button>
          </div>

          {feedback && (
            <p
              role="alert"
              className={`flex items-center gap-2 text-xs px-3.5 py-2.5 rounded-xl border ${
                feedback.type === 'error'
                  ? 'text-[#9E3A2F] bg-[#FDF2F0] border-[#F2CFC9]'
                  : 'text-sage-dark bg-sage-tint border-sage/30'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <Check className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </p>
          )}
        </form>

        {/* Active coupon strip */}
        {appliedCoupon && (
          <div className="mt-4 pt-4 border-t border-stone flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-charcoal/85">
              Currently applied:{' '}
              <strong className="uppercase tracking-wider text-charcoal">
                {appliedCoupon.code}
              </strong>
              {totals.couponDiscount > 0 && (
                <span className="text-sage-dark font-medium ml-1.5">
                  (-{formatINR(totals.couponDiscount)})
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={() => {
                removeCoupon();
                showToast('Coupon removed.', 'info');
              }}
              className="inline-flex items-center gap-1 text-[#9E3A2F] font-medium hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Remove coupon
            </button>
          </div>
        )}
      </section>

      {/* Available Coupons */}
      <section className="mt-10 space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-charcoal">
            Available for your bag
          </h2>
          <span className="text-xs text-muted tabular-nums">
            {availableCoupons.length} available
          </span>
        </div>

        {availableCoupons.length === 0 ? (
          <div className="bg-surface border border-stone rounded-2xl p-6 text-center text-sm text-muted">
            {totals.itemCount === 0
              ? 'Add essentials to your bag to unlock applicable coupons below.'
              : 'No coupons meet your current bag total yet. Check the unlock requirements below.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableCoupons.map(({ coupon, evalResult }) => {
              const isApplied = appliedCoupon?.code === coupon.code;
              const isBestOffer = coupon.code === bestOfferCode;
              const isCopied = copiedCode === coupon.code;
              const isTermsOpen = Boolean(expandedTerms[coupon.code]);
              const termsId = `terms-${coupon.code}`;

              return (
                <article
                  key={coupon.code}
                  className={`bg-surface border rounded-2xl p-5 shadow-subtle flex flex-col justify-between gap-4 transition-colors ${
                    isApplied
                      ? 'border-sage ring-1 ring-sage/30'
                      : isBestOffer
                        ? 'border-bronze/60 ring-1 ring-bronze/20'
                        : 'border-stone'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Best Offer callout */}
                    {isBestOffer && (
                      <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.14em] bg-bronze text-ivory">
                        <span>Best offer</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5">
                        <span className="px-3 py-1 rounded-lg border border-dashed border-charcoal/35 bg-ivory text-xs font-semibold tracking-[0.14em] text-charcoal">
                          {coupon.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(coupon.code)}
                          aria-label={`Copy coupon code ${coupon.code}`}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                            isCopied
                              ? 'bg-sage-tint border-sage/35 text-sage-dark'
                              : 'bg-surface border-stone text-muted hover:text-charcoal hover:border-charcoal/40'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <CouponBadge coupon={coupon} />
                    </div>

                    <div>
                      <h3 className="text-base font-medium text-charcoal">
                        {coupon.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-muted mt-1 leading-relaxed">
                        {coupon.description}
                      </p>
                    </div>

                    {/* Expand / Collapse Terms */}
                    {Array.isArray(coupon.terms) && coupon.terms.length > 0 && (
                      <div>
                        <button
                          type="button"
                          onClick={() => toggleTerms(coupon.code)}
                          aria-expanded={isTermsOpen}
                          aria-controls={termsId}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-charcoal transition-colors cursor-pointer"
                        >
                          <span>{isTermsOpen ? 'Hide terms' : 'Terms & conditions'}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              isTermsOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {isTermsOpen && (
                          <ul
                            id={termsId}
                            className="mt-2 pt-2 border-t border-stone/70 space-y-1 text-[11px] text-muted list-disc pl-4 leading-relaxed"
                          >
                            {coupon.terms.map((term, i) => (
                              <li key={i}>{term}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-stone/80 flex items-center justify-between gap-3">
                    <div className="space-y-0.5 text-[11px] text-muted">
                      <p className="text-sage-dark font-semibold tabular-nums">
                        Saves {formatINR(evalResult.discount)} on this order
                      </p>
                      <p className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" aria-hidden="true" />
                        Valid till {formatCouponExpiry(coupon.expiryDate)}
                      </p>
                    </div>

                    {isApplied ? (
                      <span className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-sage-tint text-sage-dark text-xs font-semibold border border-sage/30 shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        Applied
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleApplyCode(coupon.code)}
                        className="px-4 py-2 rounded-full bg-charcoal text-ivory text-xs font-medium hover:bg-charcoal-soft active:scale-[0.99] transition-all cursor-pointer shrink-0"
                      >
                        {appliedCoupon ? 'Switch coupon' : 'Apply coupon'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Unavailable Coupons */}
      <section className="mt-10 space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-charcoal/85">
            Unavailable coupons
          </h2>
          <span className="text-xs text-muted tabular-nums">
            {unavailableCoupons.length} locked
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {unavailableCoupons.map(({ coupon, evalResult }) => {
            const isCopied = copiedCode === coupon.code;
            const isTermsOpen = Boolean(expandedTerms[coupon.code]);
            const termsId = `terms-${coupon.code}`;

            return (
              <article
                key={coupon.code}
                className="bg-ivory/75 border border-stone rounded-2xl p-5 flex flex-col justify-between gap-4 opacity-90"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5">
                      <span className="px-3 py-1 rounded-lg border border-dashed border-muted/40 bg-surface/60 text-xs font-semibold tracking-[0.14em] text-muted">
                        {coupon.code}
                      </span>
                      {!evalResult.isExpired && (
                        <button
                          type="button"
                          onClick={() => handleCopyCode(coupon.code)}
                          aria-label={`Copy coupon code ${coupon.code}`}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                            isCopied
                              ? 'bg-sage-tint border-sage/35 text-sage-dark'
                              : 'bg-surface/80 border-stone text-muted hover:text-charcoal hover:border-charcoal/30'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-stone-light text-muted">
                      <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                      {evalResult.isExpired
                        ? 'Expired'
                        : `Min ${formatINR(coupon.minOrderValue)}`}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-medium text-charcoal/80">
                      {coupon.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-muted mt-1 leading-relaxed">
                      {coupon.description}
                    </p>
                  </div>

                  {/* Expand / Collapse Terms */}
                  {Array.isArray(coupon.terms) && coupon.terms.length > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={() => toggleTerms(coupon.code)}
                        aria-expanded={isTermsOpen}
                        aria-controls={termsId}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-charcoal transition-colors cursor-pointer"
                      >
                        <span>{isTermsOpen ? 'Hide terms' : 'Terms & conditions'}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            isTermsOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isTermsOpen && (
                        <ul
                          id={termsId}
                          className="mt-2 pt-2 border-t border-stone/70 space-y-1 text-[11px] text-muted list-disc pl-4 leading-relaxed"
                        >
                          {coupon.terms.map((term, i) => (
                            <li key={i}>{term}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-stone/80 flex items-center justify-between gap-3">
                  <div className="space-y-0.5 text-[11px]">
                    <p
                      className={`font-medium ${
                        evalResult.isExpired ? 'text-[#9E3A2F]' : 'text-bronze-dark'
                      }`}
                    >
                      {evalResult.reason}
                    </p>
                    <p className="text-muted inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" aria-hidden="true" />
                      {evalResult.isExpired ? 'Expired on' : 'Valid till'}{' '}
                      {formatCouponExpiry(coupon.expiryDate)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled
                    className="px-4 py-2 rounded-full bg-stone text-muted text-xs font-medium cursor-not-allowed shrink-0"
                  >
                    Apply
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
