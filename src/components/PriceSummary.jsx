import { Truck, Tag, X } from 'lucide-react';
import {
  formatINR,
  FREE_DELIVERY_THRESHOLD,
} from '../utils/pricing';

export default function PriceSummary({
  totals,
  appliedCoupon,
  onRemoveCoupon,
  showDeliveryBanner = true,
  title = 'Order Summary',
  children,
}) {
  const progressPercent = Math.min(
    100,
    Math.round((totals.merchandiseSubtotal / (FREE_DELIVERY_THRESHOLD + 1)) * 100)
  );

  return (
    <section
      aria-label={title}
      className="bg-surface border border-stone rounded-2xl p-5 sm:p-6 shadow-subtle space-y-5"
    >
      <div className="flex items-baseline justify-between border-b border-stone pb-3.5">
        <h2 className="font-display text-2xl font-medium text-charcoal">
          {title}
        </h2>
        <span className="text-xs text-muted tabular-nums">
          {totals.itemCount} item{totals.itemCount === 1 ? '' : 's'}
        </span>
      </div>

      {/* Free delivery threshold banner */}
      {showDeliveryBanner && totals.merchandiseSubtotal > 0 && (
        <div
          className={`rounded-xl p-3.5 border text-xs space-y-2 ${
            totals.isFreeDelivery
              ? 'bg-sage-tint border-sage/30 text-sage-dark'
              : 'bg-bronze-tint border-bronze/30 text-bronze-dark'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {totals.isFreeDelivery
                ? 'You have unlocked complimentary delivery.'
                : `Add ${formatINR(totals.amountForFreeDelivery)} more for free delivery.`}
            </span>
          </div>
          {!totals.isFreeDelivery && (
            <div className="w-full h-1.5 rounded-full bg-surface/90 overflow-hidden">
              <div
                className="h-full bg-bronze rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Breakdown lines */}
      <dl className="space-y-3 text-sm">
        <div className="flex items-center justify-between text-charcoal/85">
          <dt>Total MRP</dt>
          <dd className="tabular-nums font-medium">{formatINR(totals.totalMrp)}</dd>
        </div>

        <div className="flex items-center justify-between text-sage-dark">
          <dt>Product discount</dt>
          <dd className="tabular-nums font-medium">
            -{formatINR(totals.productDiscount)}
          </dd>
        </div>

        <div className="flex items-center justify-between">
          <dt className="flex items-center gap-1.5 text-charcoal/85">
            <span>Coupon discount</span>
            {appliedCoupon && totals.couponDiscount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-sage-tint text-sage-dark border border-sage/30">
                <Tag className="w-2.5 h-2.5" aria-hidden="true" />
                {appliedCoupon.code}
                {onRemoveCoupon && (
                  <button
                    type="button"
                    onClick={onRemoveCoupon}
                    aria-label={`Remove coupon ${appliedCoupon.code}`}
                    className="ml-0.5 hover:text-charcoal cursor-pointer"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </span>
            )}
          </dt>
          <dd
            className={`tabular-nums font-medium ${
              totals.couponDiscount > 0 ? 'text-sage-dark' : 'text-muted'
            }`}
          >
            {totals.couponDiscount > 0
              ? `-${formatINR(totals.couponDiscount)}`
              : formatINR(0)}
          </dd>
        </div>

        <div className="flex items-center justify-between text-charcoal/85">
          <dt>Delivery fee</dt>
          <dd className="tabular-nums font-medium">
            {totals.merchandiseSubtotal === 0 ? (
              formatINR(0)
            ) : totals.isFreeDelivery ? (
              <span className="text-sage-dark font-semibold">FREE</span>
            ) : (
              formatINR(totals.deliveryFee)
            )}
          </dd>
        </div>

        {appliedCoupon &&
          totals.couponEvaluation &&
          !totals.couponEvaluation.available && (
            <p className="text-xs text-bronze-dark bg-bronze-tint border border-bronze/25 rounded-lg px-3 py-2">
              {appliedCoupon.code}: {totals.couponEvaluation.reason}
            </p>
          )}

        <div className="border-t border-stone pt-3.5 flex items-baseline justify-between">
          <dt className="text-base font-semibold text-charcoal">
            Total payable
          </dt>
          <dd className="text-xl font-semibold text-charcoal tabular-nums">
            {formatINR(totals.payableAmount)}
          </dd>
        </div>
      </dl>

      {totals.totalSavings > 0 && (
        <div className="text-xs font-medium text-sage-dark bg-sage-tint/80 border border-sage/20 rounded-xl px-3.5 py-2.5">
          <span>
            You are saving <strong className="tabular-nums">{formatINR(totals.totalSavings)}</strong> on this order.
          </span>
        </div>
      )}

      {children}
    </section>
  );
}
