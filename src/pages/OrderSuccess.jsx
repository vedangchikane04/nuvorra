import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  Package,
  Calendar,
  MapPin,
  CreditCard,
  ArrowRight,
  ShoppingBag,
  Download,
  Printer,
  Share2,
  Copy,
  Truck,
  Clock,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatINR, formatOrderDateTime } from '../utils/pricing';
import { IMAGE_FALLBACK } from '../components/ProductCard';

export default function OrderSuccess() {
  const navigate = useNavigate();
  const lastOrder = useStore((state) => state.lastOrder);
  const resetAfterOrder = useStore((state) => state.resetAfterOrder);
  const showToast = useStore((state) => state.showToast);

  const [downloaded, setDownloaded] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const pdfModuleRef = useRef(null);

  // Preload PDF generator in the background on mount so clicking Download is instant
  useEffect(() => {
    let active = true;
    import('../utils/receiptPdf')
      .then((mod) => {
        if (active) pdfModuleRef.current = mod;
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleContinueShopping = () => {
    resetAfterOrder();
    navigate('/');
  };

  if (!lastOrder || !lastOrder.orderId || !Array.isArray(lastOrder.items)) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="bg-surface border border-stone rounded-3xl p-10 shadow-subtle space-y-4">
          <div className="w-14 h-14 rounded-full bg-ivory border border-stone flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6 text-muted" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-medium text-charcoal">
            No completed order found
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            This confirmation page displays details from a completed checkout.
            Explore our collection to place an order.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-charcoal text-ivory text-sm font-medium hover:bg-charcoal-soft transition-colors"
            >
              <span>Continue shopping</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const {
    orderId,
    createdAt,
    estimatedDelivery,
    deliverySlot,
    paymentLabel,
    isCod,
    shippingAddress,
    items,
    appliedCouponCode,
    totals,
  } = lastOrder;

  const formattedDate = formatOrderDateTime(createdAt);
  const deliveryDateLabel = deliverySlot?.dateLabel || estimatedDelivery;

  const handleCopyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(orderId);
      setCopiedId(true);
      showToast(`Copied Order ID ${orderId}.`, 'info');
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      showToast('Could not copy order ID.', 'error');
    }
  };

  const handleDownloadReceipt = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const mod = pdfModuleRef.current || (await import('../utils/receiptPdf'));
      pdfModuleRef.current = mod;
      await mod.downloadOrderReceiptPdf(lastOrder);
      setDownloaded(true);
      showToast(`Receipt downloaded (${orderId}.pdf).`, 'info');
      window.setTimeout(() => setDownloaded(false), 2000);
    } catch {
      showToast('Could not generate receipt PDF. Try Print instead.', 'error');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const handleShareReceipt = async () => {
    const summaryText = `NUVORRA Order Confirmed (${orderId})\n${totals.itemCount} item${totals.itemCount === 1 ? '' : 's'} · ${isCod ? 'Due on delivery' : 'Total'}: ${formatINR(totals.payableAmount)}\nEstimated delivery: ${deliveryDateLabel}${deliverySlot?.windowLabel ? ` (${deliverySlot.windowLabel})` : ''}\nPayment: ${paymentLabel}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `NUVORRA Order ${orderId}`,
          text: summaryText,
        });
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
        showToast('Receipt summary copied to clipboard.', 'info');
        return;
      }
    } catch {
      // fall through
    }

    const helper = document.createElement('textarea');
    helper.value = summaryText;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(helper);
    showToast(
      ok ? 'Receipt summary copied to clipboard.' : 'Could not share receipt.',
      ok ? 'info' : 'error'
    );
  };

  const steps = [
    {
      label: 'Order Placed',
      detail: formattedDate,
      icon: Check,
      status: 'done',
    },
    {
      label: 'Packed & Curated',
      detail: 'Preparing your edit',
      icon: Package,
      status: 'current',
    },
    {
      label: 'Dispatched',
      detail: 'Tracking soon',
      icon: Truck,
      status: 'upcoming',
    },
    {
      label: 'Estimated Delivery',
      detail: deliveryDateLabel,
      icon: Calendar,
      status: 'upcoming',
    },
  ];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
        {/* LEFT COLUMN (Main Order Confirmation & Items) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Executive Confirmation Hero Card */}
          <section className="bg-surface border border-stone rounded-3xl overflow-hidden shadow-subtle print:border-0 print:shadow-none">
            <div className="h-1.5 bg-gradient-to-r from-charcoal via-sage to-bronze print:hidden" />

            <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="w-14 h-14 rounded-2xl bg-sage-tint border border-sage/40 flex items-center justify-center shrink-0 animate-scale-check">
                  <Check
                    className="w-7 h-7 text-sage-dark"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </div>

                <div className="space-y-1.5 min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sage-dark">
                    Order Confirmed
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-medium text-charcoal leading-tight">
                    Thank you, {shippingAddress.fullName}
                  </h1>
                  <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-lg">
                    Your order has been received and is now being prepared for
                    dispatch. A receipt is ready to download below.
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-ivory border border-stone text-xs text-charcoal">
                      <span className="text-muted">Order ID</span>
                      <strong className="tracking-wider font-semibold tabular-nums">
                        {orderId}
                      </strong>
                      <button
                        type="button"
                        onClick={handleCopyOrderId}
                        aria-label={`Copy order ID ${orderId}`}
                        className="text-muted hover:text-charcoal transition-colors cursor-pointer print:hidden"
                      >
                        {copiedId ? (
                          <Check className="w-3.5 h-3.5 text-sage-dark" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </span>

                    <span className="text-xs text-muted tabular-nums">
                      Placed {formattedDate}
                    </span>
                  </div>
                </div>
              </div>

              {/* Compact Receipt Utility Bar */}
              <div className="flex flex-wrap md:flex-col items-stretch gap-2 shrink-0 print:hidden">
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  disabled={downloadingPdf}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-stone bg-ivory/70 text-xs font-medium text-charcoal hover:border-charcoal/40 hover:bg-ivory disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {downloadingPdf ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Downloading…</span>
                    </>
                  ) : downloaded ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-sage-dark" aria-hidden="true" />
                      <span>Downloaded</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download receipt</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrintReceipt}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full border border-stone bg-surface text-xs font-medium text-charcoal hover:border-charcoal/40 transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Print</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShareReceipt}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full border border-stone bg-surface text-xs font-medium text-charcoal hover:border-charcoal/40 transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Order Status Timeline */}
            <div className="border-t border-stone bg-ivory/50 px-6 sm:px-8 py-5 print:bg-white">
              <ol className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
                {steps.map((step, idx) => {
                  const Icon = step.icon;
                  const isDone = step.status === 'done';
                  const isCurrent = step.status === 'current';
                  return (
                    <li key={step.label} className="flex items-start gap-2.5">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                          isDone
                            ? 'bg-charcoal text-ivory border-charcoal'
                            : isCurrent
                              ? 'bg-bronze-tint text-bronze-dark border-bronze/40'
                              : 'bg-surface text-muted border-stone'
                        }`}
                        aria-hidden="true"
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-semibold ${
                            isDone || isCurrent ? 'text-charcoal' : 'text-muted'
                          }`}
                        >
                          {idx + 1}. {step.label}
                        </p>
                        <p className="text-[11px] text-muted leading-snug mt-0.5 truncate">
                          {step.detail}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          {/* Items Purchased Card */}
          <section className="bg-surface border border-stone rounded-3xl overflow-hidden shadow-subtle print:shadow-none">
            <div className="px-6 py-4 border-b border-stone flex items-baseline justify-between">
              <h2 className="font-display text-2xl font-medium text-charcoal">
                Items in your order
              </h2>
              <span className="text-xs text-muted tabular-nums">
                {totals.itemCount} unit{totals.itemCount === 1 ? '' : 's'} ·{' '}
                {items.length} line{items.length === 1 ? '' : 's'}
              </span>
            </div>

            <ul className="divide-y divide-stone/80">
              {items.map((item) => {
                const linePrice = item.price * item.quantity;
                const lineMrp = item.mrp * item.quantity;
                return (
                  <li
                    key={`${item.productId}-${item.variantId}`}
                    className="p-5 sm:p-6 flex items-center gap-4 sm:gap-5"
                  >
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-stone-light border border-stone/70 shrink-0">
                      <img
                        src={item.image}
                        alt={`${item.brand} ${item.name}`}
                        width={80}
                        height={80}
                        onError={(e) => {
                          e.currentTarget.src = IMAGE_FALLBACK;
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                        {item.brand}
                      </p>
                      <h3 className="text-sm sm:text-base font-medium text-charcoal truncate mt-0.5">
                        {item.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-ivory border border-stone text-charcoal">
                          {item.variantLabel}
                        </span>
                        <span className="text-xs text-muted tabular-nums">
                          Qty {item.quantity} · {formatINR(item.price)} each
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-base sm:text-lg font-semibold text-charcoal tabular-nums">
                        {formatINR(linePrice)}
                      </p>
                      {lineMrp > linePrice && (
                        <p className="text-xs text-muted line-through tabular-nums">
                          {formatINR(lineMrp)}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        {/* RIGHT COLUMN (Payment Receipt & Delivery Details) */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
          {/* Payment Summary Card */}
          <section className="bg-surface border border-stone rounded-3xl p-6 shadow-subtle space-y-5 print:shadow-none">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-stone">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-bronze" aria-hidden="true" />
                  {isCod ? 'Payable on Delivery' : 'Payment Receipt'}
                </p>
                <p className="text-3xl font-semibold text-charcoal tabular-nums mt-1">
                  {formatINR(totals.payableAmount)}
                </p>
                <p className="text-xs text-muted mt-1">{paymentLabel}</p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider shrink-0 border ${
                  isCod
                    ? 'bg-bronze-tint text-bronze-dark border-bronze/30'
                    : 'bg-sage-tint text-sage-dark border-sage/30'
                }`}
              >
                {isCod ? 'COD Pending' : 'Paid'}
              </span>
            </div>

            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between text-charcoal/85">
                <dt>Total MRP</dt>
                <dd className="tabular-nums font-medium">
                  {formatINR(totals.totalMrp)}
                </dd>
              </div>
              <div className="flex justify-between text-sage-dark">
                <dt>Product discount</dt>
                <dd className="tabular-nums font-medium">
                  -{formatINR(totals.productDiscount)}
                </dd>
              </div>
              {totals.couponDiscount > 0 && (
                <div className="flex justify-between text-sage-dark">
                  <dt>Coupon ({appliedCouponCode})</dt>
                  <dd className="tabular-nums font-medium">
                    -{formatINR(totals.couponDiscount)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between text-charcoal/85">
                <dt>Delivery fee</dt>
                <dd className="tabular-nums font-medium">
                  {totals.isFreeDelivery ? (
                    <span className="text-sage-dark font-semibold">FREE</span>
                  ) : (
                    formatINR(totals.deliveryFee)
                  )}
                </dd>
              </div>
              <div className="border-t border-stone pt-3 flex justify-between text-base font-semibold text-charcoal">
                <dt>{isCod ? 'Due on delivery' : 'Total paid'}</dt>
                <dd className="tabular-nums">{formatINR(totals.payableAmount)}</dd>
              </div>
            </dl>

            {totals.totalSavings > 0 && (
              <div className="text-xs font-medium text-sage-dark bg-sage-tint/85 border border-sage/25 rounded-xl px-3.5 py-2.5">
                <span>
                  Total savings of{' '}
                  <strong className="tabular-nums">
                    {formatINR(totals.totalSavings)}
                  </strong>{' '}
                  on this order.
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleContinueShopping}
              className="w-full py-3.5 px-6 rounded-full bg-charcoal text-ivory text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-charcoal-soft active:scale-[0.99] transition-all cursor-pointer print:hidden"
            >
              <span>Continue shopping</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </section>

          {/* Delivery & Address Card */}
          <section className="bg-surface border border-stone rounded-3xl p-6 shadow-subtle space-y-4 print:shadow-none">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal flex items-center gap-2">
              <MapPin className="w-4 h-4 text-bronze" aria-hidden="true" />
              <span>Delivery Details</span>
            </h2>

            <div className="rounded-2xl bg-ivory/75 border border-stone/80 p-3.5 space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Scheduled Arrival
              </p>
              <p className="text-sm font-semibold text-sage-dark">
                {deliveryDateLabel}
              </p>
              {deliverySlot?.windowLabel && (
                <p className="text-xs text-muted inline-flex items-center gap-1.5">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  <span>{deliverySlot.windowLabel}</span>
                </p>
              )}
            </div>

            <div className="text-xs sm:text-[13px] text-charcoal/90 leading-relaxed space-y-0.5">
              <p className="font-semibold text-charcoal">
                {shippingAddress.fullName}
              </p>
              <p>{shippingAddress.street}</p>
              <p>{shippingAddress.locality}</p>
              <p>
                {shippingAddress.city}, {shippingAddress.state} –{' '}
                {shippingAddress.pinCode}
              </p>
              <p className="text-muted pt-1.5 tabular-nums">
                +91 {shippingAddress.phone} · {shippingAddress.email}
              </p>
            </div>
          </section>

          <p className="flex items-start gap-2 text-[11px] text-muted px-2 print:hidden">
            <ShieldCheck className="w-3.5 h-3.5 text-sage-dark shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Clicking <strong>Continue shopping</strong> clears your bag and
              coupon while keeping your saved wishlist, masked cards, and last
              used payment preference intact.
            </span>
          </p>
        </aside>
      </div>
    </div>
  );
}
