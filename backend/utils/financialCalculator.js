/**
 * Configurable Indian marketplace financial calculator (server-side authoritative).
 */
export const DEFAULT_GST_RATE = Number(process.env.DEFAULT_GST_RATE || 0.18);
export const FREE_SHIPPING_THRESHOLD = Number(process.env.FREE_SHIPPING_THRESHOLD || 999);
export const STANDARD_SHIPPING_FEE = Number(process.env.STANDARD_SHIPPING_FEE || 99);
export const DEFAULT_COMMISSION_RATE = Number(process.env.PLATFORM_COMMISSION_RATE || 0.08);

export const roundINR = (amount) => Math.round((Number(amount) + Number.EPSILON) * 100) / 100;

export const getEffectiveUnitPrice = (product) => {
  if (
    product.discountedPrice != null &&
    product.discountedPrice > 0 &&
    product.discountedPrice < product.price
  ) {
    return roundINR(product.discountedPrice);
  }
  return roundINR(product.price);
};

export const calculateCheckoutTotals = ({
  subtotal = 0,
  discount = 0,
  gstRate = DEFAULT_GST_RATE,
  commissionRate = DEFAULT_COMMISSION_RATE
}) => {
  const safeSubtotal = Math.max(0, roundINR(subtotal));
  const safeDiscount = Math.min(safeSubtotal, Math.max(0, roundINR(discount)));
  const taxableAmount = roundINR(safeSubtotal - safeDiscount);
  const tax = roundINR(taxableAmount * gstRate);
  const shipping = taxableAmount === 0 || taxableAmount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = roundINR(taxableAmount + tax + shipping);
  const platformCommission = roundINR(taxableAmount * commissionRate);
  const sellerNetAmount = roundINR(taxableAmount - platformCommission);

  return {
    subtotal: safeSubtotal,
    discount: safeDiscount,
    taxableAmount,
    gstRate,
    tax,
    shipping,
    total,
    platformCommission,
    sellerNetAmount
  };
};
