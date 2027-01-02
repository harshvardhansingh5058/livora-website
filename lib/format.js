/**
 * Format a numeric value in Indian Rupee style, e.g. Rs. 2,500
 */
export function formatPrice(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num < 0) {
    return 'Rs. 0';
  }

  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);

  return `Rs. ${formatted}`;
}

/**
 * Compute display price, original struck price (if discounted), and discount percentage.
 */
export function getProductPricing(product) {
  const actual = Number(product?.actual_price) || 0;
  const sale = Number(product?.sale_price) || 0;
  const hasDiscount = actual > 0 && sale > 0 && sale < actual;

  const displayPrice = sale > 0 ? sale : actual;
  const originalPrice = hasDiscount ? actual : null;
  const discountPercent =
    Number(product?.discount_percent) > 0
      ? Number(product.discount_percent)
      : hasDiscount
        ? Math.round(((actual - sale) / actual) * 100)
        : 0;

  return {
    displayPrice,
    originalPrice,
    discountPercent,
    hasDiscount,
  };
}

/**
 * Derive user-facing stock status from backend product.stock / product.in_stock.
 */
export function getProductStockStatus(product) {
  const hasNumericStock =
    typeof product?.stock === 'number' && Number.isFinite(product.stock);
  const stockCount = hasNumericStock ? Math.max(0, product.stock) : null;
  const isOutOfStock =
    product?.in_stock === false || (stockCount !== null && stockCount <= 0);

  if (isOutOfStock) {
    return {
      label: 'Out of Stock',
      tone: 'out',
      isOutOfStock: true,
      stockCount: 0,
    };
  }

  if (stockCount !== null && stockCount >= 1 && stockCount <= 5) {
    return {
      label: `Only ${stockCount} left`,
      tone: 'low',
      isOutOfStock: false,
      stockCount,
    };
  }

  return {
    label: 'In Stock',
    tone: 'in',
    isOutOfStock: false,
    stockCount,
  };
}
