export const COUPONS = [
  {
    code: 'WELCOME15',
    title: '15% Off First Edit',
    description:
      'Save 15% on everyday essentials up to ₹450 when your bag reaches ₹999.',
    type: 'percentage',
    value: 15,
    maxDiscount: 450,
    minOrderValue: 999,
    expiryDate: '2027-03-31',
    tag: 'Most Popular',
    terms: [
      'Valid on a minimum eligible merchandise subtotal of ₹999.',
      'Maximum discount is capped at ₹450 per order.',
      'Discount applies to merchandise only and never to delivery fees.',
      'Cannot be combined with any other coupon code.',
    ],
  },
  {
    code: 'NUVORRA200',
    title: 'Flat ₹200 Off',
    description:
      'Enjoy a direct ₹200 saving on curated orders of ₹1,499 and above.',
    type: 'flat',
    value: 200,
    maxDiscount: null,
    minOrderValue: 1499,
    expiryDate: '2027-06-30',
    tag: 'Flat Saving',
    terms: [
      'Minimum eligible merchandise value of ₹1,499 required.',
      'Flat ₹200 credit deducted before delivery charges.',
      'Applicable across all four NUVORRA categories.',
      'Single coupon allowed per order.',
    ],
  },
  {
    code: 'EVERYDAY10',
    title: '10% Off Your Order',
    description:
      'Take 10% off up to ₹600 across Audio, Carry, Desk & Lifestyle orders over ₹1,999.',
    type: 'percentage',
    value: 10,
    maxDiscount: 600,
    minOrderValue: 1999,
    expiryDate: '2027-05-31',
    tag: 'Capped 10%',
    terms: [
      'Valid when eligible merchandise subtotal is ₹1,999 or higher.',
      'Maximum discount capped at ₹600.',
      'Cannot be stacked with another active offer.',
      'Valid through 31 May 2027.',
    ],
  },
  {
    code: 'CURATED500',
    title: 'Flat ₹500 Off',
    description:
      'A flat ₹500 credit for larger baskets of ₹4,500 or more.',
    type: 'flat',
    value: 500,
    maxDiscount: null,
    minOrderValue: 4500,
    expiryDate: '2027-04-30',
    tag: 'Best Value',
    terms: [
      'Minimum eligible merchandise subtotal of ₹4,500 required.',
      'Flat ₹500 discount applies solely to product subtotal.',
      'COD remains subject to the ₹5,000 final payable cap.',
      'Valid through 30 April 2027.',
    ],
  },
  {
    code: 'ATELIER12',
    title: '12% Off Luxe Edit',
    description:
      'Uncapped 12% savings on elevated essentials with a minimum bag value of ₹6,000.',
    type: 'percentage',
    value: 12,
    maxDiscount: null,
    minOrderValue: 6000,
    expiryDate: '2027-02-28',
    tag: 'No Cap',
    terms: [
      'Minimum eligible merchandise subtotal of ₹6,000 required.',
      'No maximum discount cap applies to this privilege.',
      'Discount does not apply to delivery charges.',
      'Valid through 28 February 2027.',
    ],
  },
  {
    code: 'AUTUMN250',
    title: 'Flat ₹250 Seasonal Credit',
    description:
      'Previous autumn collection privilege valid on orders above ₹1,200.',
    type: 'flat',
    value: 250,
    maxDiscount: null,
    minOrderValue: 1200,
    expiryDate: '2026-10-31',
    tag: 'Expired',
    terms: [
      'This seasonal promotion ended on 31 October 2026.',
      'Previously valid on orders above ₹1,200.',
      'No longer eligible for redemption.',
    ],
  },
];

export function findCouponByCode(code) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) return null;
  return COUPONS.find((coupon) => coupon.code.toUpperCase() === normalized) || null;
}
