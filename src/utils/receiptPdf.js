import { formatOrderDateTime } from './pricing';

const COLORS = {
  ivory: [246, 243, 236],
  stone: [231, 226, 216],
  stoneLight: [239, 236, 229],
  charcoal: [32, 34, 31],
  muted: [102, 104, 95],
  sage: [135, 145, 125],
  sageDark: [92, 101, 83],
  sageTint: [238, 241, 235],
  bronze: [173, 128, 92],
  bronzeTint: [245, 236, 228],
  bronzeDark: [139, 99, 66],
  white: [255, 255, 255],
};

// Standard PDF Helvetica lacks the ₹ glyph, so format INR grouping with "Rs."
function formatPdfINR(amount) {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(safe)}`;
}

export async function downloadOrderReceiptPdf(order) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageW = doc.internal.pageSize.getWidth(); // 210
  const pageH = doc.internal.pageSize.getHeight(); // 297
  const margin = 16;
  const contentW = pageW - margin * 2;
  let y = 0;

  // Top editorial accent stripe (Charcoal -> Sage -> Bronze)
  const stripeW = pageW / 3;
  doc.setFillColor(...COLORS.charcoal);
  doc.rect(0, 0, stripeW, 2.2, 'F');
  doc.setFillColor(...COLORS.sage);
  doc.rect(stripeW, 0, stripeW, 2.2, 'F');
  doc.setFillColor(...COLORS.bronze);
  doc.rect(stripeW * 2, 0, stripeW + 1, 2.2, 'F');

  y = 18;

  // Brand wordmark + tagline
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...COLORS.charcoal);
  doc.text('N U V O R R A', margin, y);

  doc.setFont('times', 'italic');
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.muted);
  doc.text('The Art of Everyday.', margin, y + 6);

  // Right-aligned receipt header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.bronzeDark);
  doc.text('ORDER RECEIPT', pageW - margin, y - 3, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.charcoal);
  doc.text(order.orderId, pageW - margin, y + 2.5, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.muted);
  doc.text(`Placed ${formatOrderDateTime(order.createdAt)}`, pageW - margin, y + 7.5, {
    align: 'right',
  });

  y += 14;
  doc.setDrawColor(...COLORS.stone);
  doc.setLineWidth(0.35);
  doc.line(margin, y, pageW - margin, y);
  y += 8;

  // Metadata card (Delivering To | Payment & Delivery)
  const cardH = 38;
  doc.setFillColor(...COLORS.ivory);
  doc.setDrawColor(...COLORS.stone);
  doc.roundedRect(margin, y, contentW, cardH, 3, 3, 'FD');

  const colMid = margin + contentW * 0.54;
  doc.line(colMid, y + 4, colMid, y + cardH - 4);

  // Left: Delivering to
  let ly = y + 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.bronzeDark);
  doc.text('DELIVERING TO', margin + 6, ly);

  ly += 5.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.charcoal);
  doc.text(order.shippingAddress.fullName || '', margin + 6, ly);

  ly += 4.8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.charcoal);
  const addrLines = doc.splitTextToSize(
    `${order.shippingAddress.street}, ${order.shippingAddress.locality}`,
    contentW * 0.5 - 10
  );
  doc.text(addrLines.slice(0, 2), margin + 6, ly);
  ly += addrLines.slice(0, 2).length * 4.2;

  doc.text(
    `${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pinCode}`,
    margin + 6,
    ly
  );
  ly += 4.8;
  doc.setTextColor(...COLORS.muted);
  doc.text(
    `+91 ${order.shippingAddress.phone}  |  ${order.shippingAddress.email}`,
    margin + 6,
    ly
  );

  // Right: Payment & Delivery
  let ry = y + 7;
  const rx = colMid + 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.bronzeDark);
  doc.text('PAYMENT & SCHEDULE', rx, ry);

  // Status badge pill
  const statusLabel = order.isCod ? 'COD PENDING' : 'PAID';
  const badgeColor = order.isCod ? COLORS.bronzeTint : COLORS.sageTint;
  const badgeTextColor = order.isCod ? COLORS.bronzeDark : COLORS.sageDark;
  doc.setFillColor(...badgeColor);
  doc.roundedRect(pageW - margin - 26, ry - 3.6, 20, 5.2, 2.5, 2.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(...badgeTextColor);
  doc.text(statusLabel, pageW - margin - 16, ry, { align: 'center' });

  ry += 5.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...COLORS.charcoal);
  doc.text(order.paymentLabel || 'Card / UPI', rx, ry);

  ry += 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...COLORS.muted);
  doc.text('ESTIMATED DELIVERY', rx, ry);

  ry += 4.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.sageDark);
  doc.text(order.deliverySlot?.dateLabel || order.estimatedDelivery, rx, ry);

  if (order.deliverySlot?.windowLabel) {
    ry += 4.2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);
    doc.text(order.deliverySlot.windowLabel, rx, ry);
  }

  y += cardH + 10;

  // Section heading
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.charcoal);
  doc.text(`Order Items (${order.totals.itemCount})`, margin, y);
  y += 4;

  // Table column X positions
  const colItem = margin + 4;
  const colVariant = margin + 88;
  const colQty = margin + 126;
  const colUnit = margin + 144;
  const colTotal = pageW - margin - 4;

  const drawTableHeader = () => {
    doc.setFillColor(...COLORS.stoneLight);
    doc.rect(margin, y, contentW, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.muted);
    doc.text('ITEM', colItem, y + 5.2);
    doc.text('VARIANT', colVariant, y + 5.2);
    doc.text('QTY', colQty, y + 5.2, { align: 'center' });
    doc.text('UNIT', colUnit, y + 5.2, { align: 'right' });
    doc.text('AMOUNT', colTotal, y + 5.2, { align: 'right' });
    y += 8;
  };

  drawTableHeader();

  for (const item of order.items) {
    if (y > pageH - 65) {
      doc.addPage();
      y = 20;
      drawTableHeader();
    }

    const rowH = 14;
    doc.setDrawColor(...COLORS.stone);
    doc.setLineWidth(0.2);
    doc.line(margin, y + rowH, pageW - margin, y + rowH);

    // Brand + Product Name
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(...COLORS.muted);
    doc.text(String(item.brand || '').toUpperCase(), colItem, y + 5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.charcoal);
    const trimmedName = doc.splitTextToSize(item.name || '', 78)[0];
    doc.text(trimmedName, colItem, y + 9.8);

    // Variant
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);
    const trimmedVariant = doc.splitTextToSize(item.variantLabel || '', 34)[0];
    doc.text(trimmedVariant, colVariant, y + 8);

    // Qty
    doc.setTextColor(...COLORS.charcoal);
    doc.text(String(item.quantity), colQty, y + 8, { align: 'center' });

    // Unit
    doc.setTextColor(...COLORS.muted);
    doc.text(formatPdfINR(item.price), colUnit, y + 8, { align: 'right' });

    // Amount
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLORS.charcoal);
    doc.text(formatPdfINR(item.price * item.quantity), colTotal, y + 8, {
      align: 'right',
    });

    y += rowH;
  }

  y += 8;

  // Ensure summary block fits cleanly on current page
  if (y > pageH - 68) {
    doc.addPage();
    y = 24;
  }

  // Right-aligned Price Summary Box
  const sumW = 86;
  const sumX = pageW - margin - sumW;
  const hasCoupon = order.totals.couponDiscount > 0;
  const hasSavings = order.totals.totalSavings > 0;
  const sumH = 40 + (hasCoupon ? 6.5 : 0) + (hasSavings ? 11 : 0);

  doc.setFillColor(...COLORS.white);
  doc.setDrawColor(...COLORS.stone);
  doc.setLineWidth(0.3);
  doc.roundedRect(sumX, y, sumW, sumH, 3, 3, 'FD');

  let sy = y + 8;
  const drawSumRow = (label, value, color = COLORS.charcoal, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 10.5 : 8.8);
    doc.setTextColor(...color);
    doc.text(label, sumX + 5.5, sy);
    doc.text(value, sumX + sumW - 5.5, sy, { align: 'right' });
    sy += bold ? 8 : 6.2;
  };

  drawSumRow('Total MRP', formatPdfINR(order.totals.totalMrp), COLORS.muted);
  drawSumRow(
    'Product discount',
    `-${formatPdfINR(order.totals.productDiscount)}`,
    COLORS.sageDark
  );
  if (hasCoupon) {
    drawSumRow(
      `Coupon (${order.appliedCouponCode})`,
      `-${formatPdfINR(order.totals.couponDiscount)}`,
      COLORS.sageDark
    );
  }
  drawSumRow(
    'Delivery fee',
    order.totals.isFreeDelivery ? 'FREE' : formatPdfINR(order.totals.deliveryFee),
    order.totals.isFreeDelivery ? COLORS.sageDark : COLORS.charcoal
  );

  doc.setDrawColor(...COLORS.stone);
  doc.line(sumX + 5.5, sy - 2.5, sumX + sumW - 5.5, sy - 2.5);
  sy += 3;

  drawSumRow(
    order.isCod ? 'Due on delivery' : 'Total paid',
    formatPdfINR(order.totals.payableAmount),
    COLORS.charcoal,
    true
  );

  if (hasSavings) {
    doc.setFillColor(...COLORS.sageTint);
    doc.roundedRect(sumX + 5, sy - 2, sumW - 10, 7.5, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...COLORS.sageDark);
    doc.text(
      `Total savings: ${formatPdfINR(order.totals.totalSavings)}`,
      sumX + sumW / 2,
      sy + 3,
      { align: 'center' }
    );
  }

  // Footer
  const footY = pageH - 20;
  doc.setDrawColor(...COLORS.stone);
  doc.setLineWidth(0.25);
  doc.line(margin, footY, pageW - margin, footY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(...COLORS.muted);
  doc.text(
    'Thank you for shopping with NUVORRA — The Art of Everyday.',
    margin,
    footY + 6
  );

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.charcoal);
  doc.text('Made with care by Vedang Chikane', pageW - margin, footY + 6, {
    align: 'right',
  });

  doc.save(`NUVORRA-Receipt-${order.orderId}.pdf`);
}
